<?php
declare(strict_types=1);

final class Database
{
    private const VERSION = 2;

    public static function connect(?string $path = null): PDO
    {
        $default = dirname(__DIR__) . '/var/expim.sqlite';
        $path ??= (getenv('EXPIM_DB') ?: $default);
        if ($path === '') {
            throw new InvalidArgumentException('Пустой путь к базе данных.');
        }
        if ($path !== ':memory:' && !is_dir($dir = dirname($path))) {
            // Create only our own direct var/ or an explicit SQLite file's direct parent.
            // No recursive tree creation. Recheck after mkdir for concurrent first starts.
            if (!is_dir(dirname($dir)) || (!@mkdir($dir, 0700) && !is_dir($dir))) {
                throw new RuntimeException('Не удалось создать каталог БД.');
            }
        }
        $db = new PDO('sqlite:' . $path);
        self::initialize($db);
        return $db;
    }

    /** For isolated tests pass a new SQLite PDO and false to skip demonstration data. */
    public static function initialize(PDO $db, bool $withSeed = true): void
    {
        $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        $db->exec('PRAGMA foreign_keys = ON');
        $db->exec('PRAGMA busy_timeout = 5000');
        $version = static fn (): int => (int) $db->query('PRAGMA user_version')->fetchColumn();
        if ($version() === self::VERSION) {
            return;
        }

        // Recheck under the write lock: two first requests must not seed twice.
        $db->exec('BEGIN IMMEDIATE');
        try {
            $current = $version();
            if (!in_array($current, [0,1,self::VERSION], true)) {
                throw new RuntimeException('Неизвестная версия схемы SQLite: ' . $current);
            }
            if ($current === 0) {
                $count = (int) $db->query("SELECT COUNT(*) FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'")->fetchColumn();
                if ($count !== 0) {
                    throw new RuntimeException('Нельзя инициализировать непустую базу без версии EXPIM.');
                }
                $files = $withSeed ? ['schema.sql', 'seed.sql'] : ['schema.sql'];
                foreach ($files as $file) {
                    $sql = file_get_contents(dirname(__DIR__) . '/database/' . $file);
                    if ($sql === false) {
                        throw new RuntimeException('Не найден файл инициализации ' . $file);
                    }
                    $db->exec($sql);
                }
            }
            if ($current < 2) {
                $db->exec('CREATE TABLE ledger_epoch (id INTEGER PRIMARY KEY CHECK(id=1), n INTEGER NOT NULL CHECK(n>=0)) STRICT');
                $db->exec('INSERT INTO ledger_epoch(id,n) VALUES (1,0)');
                $db->exec('PRAGMA user_version = ' . self::VERSION);
            }
            $db->exec('COMMIT');
        } catch (Throwable $e) {
            $db->exec('ROLLBACK');
            throw $e;
        }
    }
}
