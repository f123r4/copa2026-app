// adaptadores/nuvem.js — Firebase Auth (Google) + Firestore.
// Fonte de verdade: documento colecoes/{uid}. O SDK mantém cache local
// (IndexedDB) automaticamente, então leituras funcionam mesmo sem rede
// e escritas pendentes sobem quando a conexão volta.

import { initializeApp } from "firebase/app";
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, onAuthStateChanged, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import {
  initializeFirestore, persistentLocalCache,
  doc, setDoc, onSnapshot,
} from "firebase/firestore";
import { firebaseConfig, configurado } from "../firebase-config.js";

let auth = null, db = null;

export const nuvemConfigurada = configurado;

function garantir() {
  if (auth) return;
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = initializeFirestore(app, { localCache: persistentLocalCache() });
}

/** Observa login/logout. cb(usuario|null). Retorna unsubscribe. */
export function observarUsuario(cb) {
  garantir();
  getRedirectResult(auth).catch(() => {}); // conclui login por redirect, se houver
  return onAuthStateChanged(auth, u =>
    cb(u ? { uid: u.uid, nome: u.displayName, foto: u.photoURL } : null));
}

export async function entrarComGoogle() {
  garantir();
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    // popups bloqueados (comum em navegador de celular): cai para redirect
    if (e?.code === "auth/popup-blocked" || e?.code === "auth/popup-closed-by-user")
      await signInWithRedirect(auth, provider);
    else throw e;
  }
}

export function sair() {
  garantir();
  return signOut(auth);
}

// ── e-mail e senha ──
const MSG = {
  "auth/invalid-email": "E-mail inválido.",
  "auth/user-not-found": "Não existe conta com este e-mail.",
  "auth/wrong-password": "Senha incorreta.",
  "auth/invalid-credential": "E-mail ou senha incorretos.",
  "auth/email-already-in-use": "Já existe uma conta com este e-mail — use \u201CEntrar\u201D.",
  "auth/weak-password": "Senha muito curta (mínimo 6 caracteres).",
  "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente de novo.",
  "auth/network-request-failed": "Sem conexão. Verifique a internet.",
};
const traduzir = e => MSG[e?.code] || "Não deu certo. Tente novamente.";

export async function entrarComEmail(email, senha) {
  garantir();
  try { await signInWithEmailAndPassword(auth, email.trim(), senha); }
  catch (e) { throw new Error(traduzir(e)); }
}

export async function criarConta(email, senha) {
  garantir();
  try { await createUserWithEmailAndPassword(auth, email.trim(), senha); }
  catch (e) { throw new Error(traduzir(e)); }
}

export async function recuperarSenha(email) {
  garantir();
  try { await sendPasswordResetEmail(auth, email.trim()); }
  catch (e) { throw new Error(traduzir(e)); }
}

/**
 * Observa o documento da coleção do usuário.
 * cb(colecao|null) — chamado no carregamento inicial e a cada mudança
 * vinda de OUTRO aparelho. Escritas locais pendentes são ignoradas
 * (o estado da UI já as reflete), evitando eco.
 */
export function observarColecao(uid, cb) {
  garantir();
  return onSnapshot(doc(db, "colecoes", uid), snap => {
    if (snap.metadata.hasPendingWrites) return;
    cb(snap.exists() ? snap.data() : null);
  }, err => console.error("nuvem: snapshot", err));
}

export async function salvarNaNuvem(uid, colecao) {
  garantir();
  await setDoc(doc(db, "colecoes", uid), colecao);
}
