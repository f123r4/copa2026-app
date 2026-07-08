// adaptadores/storage.js — IndexedDB mínimo (chave-valor), sem dependências.
// Tudo local ao aparelho. Nenhum dado sai daqui.

const DB = "copa2026";
const STORE = "kv";
const CHAVE_COLECAO = "colecao";

function abrir() {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => res(req.result);
    req.onerror = () => rej(req.error);
  });
}

async function op(modo, fn) {
  const db = await abrir();
  try {
    return await new Promise((res, rej) => {
      const tx = db.transaction(STORE, modo);
      const st = tx.objectStore(STORE);
      const r = fn(st);
      tx.oncomplete = () => res(r.result);
      tx.onerror = () => rej(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function carregarColecao() {
  try {
    const v = await op("readonly", st => st.get(CHAVE_COLECAO));
    return v || null;
  } catch (e) {
    console.error("storage: falha ao carregar", e);
    return null;
  }
}

export async function salvarColecao(colecao) {
  try {
    await op("readwrite", st => st.put(colecao, CHAVE_COLECAO));
    return true;
  } catch (e) {
    console.error("storage: falha ao salvar", e);
    return false;
  }
}

/** Pede ao navegador para não apagar os dados (importante no iOS). */
export async function pedirPersistencia() {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch { /* indiferente */ }
  return false;
}
