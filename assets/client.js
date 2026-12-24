let worker,
  sequence = 0;
const pending = new Map();
export function demoFetch(path, opts) {
  if (!worker) {
    worker = new Worker(new URL('../worker.js', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data: { id, data, status } }) => {
      pending.get(id)?.resolve(Response.json(data, { status }));
      pending.delete(id);
    };
    worker.onerror = () => {
      for (const entry of pending.values()) entry.reject(new Error('Worker failed'));
      pending.clear();
      worker.terminate();
      worker = null;
    };
  }
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    worker.postMessage({ id, path, opts });
  });
}
