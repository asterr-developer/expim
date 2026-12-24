import { PHP, loadPHPRuntime } from '@php-wasm/universal';
import * as loader from './node_modules/@php-wasm/web-8-3/asyncify/php_8_3.js';

const dbPath = '/expim/var/expim.sqlite';
const request = (operation) =>
  new Promise((resolve, reject) => {
    operation.onsuccess = () => resolve(operation.result);
    operation.onerror = () => reject(operation.error);
  });
async function start() {
  const storage = indexedDB.open('expim-pages-ledger', 1);
  storage.onupgradeneeded = () => storage.result.createObjectStore('files');
  const db = await request(storage);
  const php = new PHP(await loadPHPRuntime(loader));
  const files = await (await fetch('./files.json')).json();
  for (const folder of ['', 'src', 'database', 'database/queries', 'public', 'var'])
    php.mkdir('/expim/' + folder);
  for (const [name, text] of Object.entries(files)) php.writeFile('/expim/' + name, text);
  // Only an in-memory SAPI is used here. No HTTP listener is exposed.
  php.writeFile(
    '/expim/public/demo.php',
    "<?php $_SERVER['REMOTE_ADDR']='127.0.0.1'; $_SERVER['HTTP_HOST']='localhost'; require __DIR__.'/index.php';",
  );
  return { php, db };
}
let engine;
async function run({ path, opts }) {
  const { php, db } = await (engine ??= start());
  const snapshot = await request(db.transaction('files').objectStore('files').get('ledger'));
  if (snapshot) php.writeFile(dbPath, snapshot);
  else if (php.fileExists(dbPath)) php.unlink(dbPath);
  const result = await php.run({
    scriptPath: '/expim/public/demo.php',
    relativeUri: path,
    method: opts.method || 'GET',
    headers: opts.headers || {},
    body: opts.body,
  });
  if (!result.text.startsWith('{')) throw new Error(result.errors || result.text.slice(0, 200));
  const data = JSON.parse(result.text);
  if (result.httpStatusCode < 300 && (!snapshot || (opts.method === 'POST' && path !== '/api/preview'))) {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(php.readFileAsBuffer(dbPath), 'ledger');
    await new Promise((ok, fail) => {
      tx.oncomplete = ok;
      tx.onabort = () => fail(tx.error);
    });
  }
  return { status: result.httpStatusCode, data };
}
self.onmessage = async ({ data }) => {
  try {
    const reply = await navigator.locks.request('expim-pages-db', () => run(data));
    postMessage({ id: data.id, ...reply });
  } catch (e) {
    console.error(e);
    engine = null;
    postMessage({
      id: data.id,
      status: 503,
      data: { error: 'Не удалось запустить демо. Проверьте соединение и доступ браузера к хранилищу сайта.' },
    });
  }
};
