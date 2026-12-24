import {demoFetch} from './client.js';
export async function api(path, opts = {}) {
  let res;
  try {
    res = await demoFetch(path, { cache: 'no-store', ...opts });
  } catch {
    throw new Error('Не удалось загрузить демо. Обновите страницу и проверьте соединение.');
  }
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error('Сервер вернул ответ, который не удалось прочитать.');
  }
  if (!res.ok) {
    const e = new Error(data.error || 'Не удалось выполнить запрос.');
    e.fields = data.fields || {};
    e.status = res.status;
    throw e;
  }
  return data;
}
export const post = (path, b, key) =>
  api(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify(b),
  });
