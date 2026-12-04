import { LIST_NUMBER } from './model.js';

const key = `ti3062-${LIST_NUMBER}:prestamos:v1`;
const store = 'proyectos';
let connection;

function database() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(key, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(store);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return connection;
}

export async function readProject() {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction(store).objectStore(store).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function readLegacyProject() {
  const previous = localStorage.getItem(key);
  return previous ? JSON.parse(previous) : undefined;
}

export async function writeProject(project, revision) {
  const db = await database();
  const record = { revision: crypto.randomUUID(), project };
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(store, 'readwrite');
    const target = transaction.objectStore(store);
    const request = target.get(key);
    transaction.oncomplete = () => resolve(record.revision);
    transaction.onabort = () => reject(transaction.error || new Error('El proyecto cambió en otra pestaña. Carga la versión guardada.'));
    request.onsuccess = () => {
      if (request.result?.revision !== revision) transaction.abort();
      else target.put(record, key);
    };
  });
}
