<?php
declare(strict_types=1);

/** This demo is served only to this machine, never through a public host or proxy. */
final class LocalRequest
{
    /** Normalize an HTTP Host field, not a URL; keep the port in the identity. */
    public static function authority(string $value, int $defaultPort = 80): ?string
    {
        if (!preg_match('/\A(localhost|127\.0\.0\.1|\[::1\])(?::([1-9][0-9]{0,4}))?\z/i', $value, $m)) return null;
        $port = isset($m[2]) ? (int)$m[2] : $defaultPort;
        return $port >= 1 && $port <= 65535 ? strtolower($m[1]) . ':' . $port : null;
    }

    public static function local(array $server): bool
    {
        return in_array($server['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1', '::ffff:127.0.0.1'], true)
            && self::authority($server['HTTP_HOST'] ?? '') !== null;
    }

    /** CLI / non-browser clients may omit Origin. Browser writes must be same-origin. */
    public static function sameOrigin(array $server): bool
    {
        if (!isset($server['HTTP_ORIGIN'])) return true;
        $https = !empty($server['HTTPS']) && strtolower((string)$server['HTTPS']) !== 'off';
        $scheme = $https ? 'https' : 'http';
        $port = $https ? 443 : 80;
        $origin = $server['HTTP_ORIGIN'];
        if (!is_string($origin) || !str_starts_with($origin, $scheme . '://')) return false;
        $source = self::authority(substr($origin, strlen($scheme) + 3), $port);
        return $source !== null && $source === self::authority($server['HTTP_HOST'] ?? '', $port);
    }

    public static function enforce(array $server): void
    {
        if (self::local($server)) return;
        http_response_code(403);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        echo '{"error":"Доступ разрешён только с этого компьютера по локальному адресу."}';
        exit;
    }
}
