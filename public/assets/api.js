export async function api(path, opts = {}) {
  let res;
  try {
    res = await fetch(path, { cache: 'no-store', ...opts });
  } catch {
    throw new Error('Нет связи с локальным сервером. Проверьте соединение и повторите попытку.');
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
