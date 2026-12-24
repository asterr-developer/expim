import { build } from 'esbuild';
import {
  readFileSync as read,
  writeFileSync as write,
  cpSync as copy,
  mkdirSync as mkdir,
  readdirSync as ls,
} from 'node:fs';
process.chdir(import.meta.dirname);
const out = 'dist/';
mkdir(out, { recursive: true });
const runtime = 'node_modules/@php-wasm/web-8-3/asyncify/';
const wasm = ls(runtime).find((x) => x.startsWith('8_'));
copy(runtime + wasm, out + wasm, { recursive: true });
const paths = [
  'public/index.php',
  ...ls('../src').map((n) => 'src/' + n),
  'database/schema.sql',
  'database/seed.sql',
  ...ls('../database/queries').map((n) => 'database/queries/' + n),
];
write(out + 'files.json', JSON.stringify(Object.fromEntries(paths.map((f) => [f, read('../' + f, 'utf8')]))));
await build({
  entryPoints: ['worker.js'],
  bundle: true,
  external: ['events', 'worker_threads', 'node:*', 'fs', 'path', 'crypto', 'url', 'module'],
  format: 'esm',
  outfile: out + 'worker.js',
  legalComments: 'eof',
});

copy('../public/assets', out + 'assets', { recursive: true });
copy('client.js', out + 'assets/client.js');
copy('../EXPIM.pdf', out + 'EXPIM.pdf');
copy('node_modules/@php-wasm/web-8-3/LICENSE', out + 'LICENSE-PHP-WASM.txt');
const change = (f, fn) => write(out + f, fn(read(out + f, 'utf8')));
change(
  'assets/api.js',
  (s) =>
    "import {demoFetch} from './client.js';\n" +
    s
      .replace('await fetch(', 'await demoFetch(')
      .replace(
        'Нет связи с локальным сервером. Проверьте соединение и повторите попытку.',
        'Не удалось загрузить демо. Обновите страницу и проверьте соединение.',
      ),
);
change('assets/views.js', (s) => s.replaceAll('/assets/', './assets/'));
change('assets/dashboard.js', (s) =>
  s
    .replaceAll('\r\n', '\n')
    .replace('Загружаем отчёт за', 'Загружаем демо и отчёт за')
    .replace(
      "period(s.from, s.to) +\n          '…</p>'",
      "period(s.from, s.to) +\n          '…<br>Первый запуск загружает PHP и SQLite (18 МБ). Данные сохраняются только в вашем браузере.</p>'",
    ),
);
write(
  out + 'index.html',
  read('../public/dashboard.html', 'utf8')
    .replaceAll('/assets/', './assets/')
    .replace('Рабочая область', 'Демо · в браузере')
    .replace(
      '<span>Управленческий учёт</span>',
      '<span>Демо · данные в браузере</span> <a href="./EXPIM.pdf">Обзор PDF</a> <a href="https://github.com/asterr-developer/expim">GitHub</a>',
    ),
);
write(out + '.nojekyll', '');
