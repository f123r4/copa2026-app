// troca.js — serialização, cruzamento e backup (Arquitetura §6/§7)
// O texto FALTAM/REPETIDAS é o contrato público do app: circula em grupos
// de WhatsApp e serve de backup completo (codifica 100% do estado).
//
// Formato:
//   ⚽ Álbum Copa 2026 — 612/980 (62%)
//   FALTAM (368):
//   BRA: 3 7 12-15
//   REPETIDAS (41):
//   ARG: 5 9x2
//
// Regras do contrato: uma seção por linha ("CODIGO: itens"); intervalos
// "a-b" para compactar; repetidas com sufixo xQ quando Q>1; linhas
// desconhecidas são ignoradas com aviso — nunca quebram a leitura.

import { SECOES, secao } from "./catalogo.js";
import { chave, novaColecao, estatisticas } from "./colecao.js";

// ── util: compactar [1,2,3,7,9,10] → "1-3 7 9-10" ──
function compactar(nums) {
  if (!nums.length) return "";
  const out = [];
  let ini = nums[0], fim = nums[0];
  for (let i = 1; i <= nums.length; i++) {
    if (i < nums.length && nums[i] === fim + 1) { fim = nums[i]; continue; }
    out.push(ini === fim ? String(ini) : fim === ini + 1 ? `${ini} ${fim}` : `${ini}-${fim}`);
    if (i < nums.length) { ini = nums[i]; fim = nums[i]; }
  }
  return out.join(" ");
}

// ── serialização ──
export function serializar(colecao, { titulo = "⚽ Álbum Copa 2026" } = {}) {
  const st = estatisticas(colecao);
  const faltam = [], reps = [];
  for (const s of SECOES) {
    const f = [], r = [];
    for (let n = 1; n <= s.tam; n++) {
      const c = colecao.counts[chave(s.code, n)] || 0;
      if (c === 0) f.push(n);
      if (c >= 2) r.push(c === 2 ? String(n) : `${n}x${c - 1}`);
    }
    if (f.length) faltam.push(`${s.code}: ${compactar(f)}`);
    if (r.length) reps.push(`${s.code}: ${r.join(" ")}`);
  }
  return [
    `${titulo} — ${st.coladas}/${st.total} (${st.pct}%)`,
    `FALTAM (${st.faltantes}):`,
    faltam.length ? faltam.join("\n") : "nenhuma 🎉",
    `REPETIDAS (${st.repetidas}):`,
    reps.length ? reps.join("\n") : "nenhuma",
  ].join("\n");
}

// ── resumo estruturado (mesma varredura de serializar, para a UI visual) ──
// Retorna { st, faltando: [{code, itens}], repetidas: [{code, itens}] },
// com itens já compactados ("3 7 12-15" / "5 9x2").
export function resumo(colecao) {
  const st = estatisticas(colecao);
  const faltando = [], repetidas = [];
  for (const s of SECOES) {
    const f = [], r = [];
    for (let n = 1; n <= s.tam; n++) {
      const c = colecao.counts[chave(s.code, n)] || 0;
      if (c === 0) f.push(n);
      if (c >= 2) r.push(c === 2 ? String(n) : `${n}x${c - 1}`);
    }
    if (f.length) faltando.push({ code: s.code, itens: compactar(f) });
    if (r.length) repetidas.push({ code: s.code, itens: r.join(" ") });
  }
  return { st, faltando, repetidas };
}

// ── leitura tolerante de uma lista (minha ou do amigo) ──
// Retorna { faltam: Set<"CODE-n">, repetidas: Map<"CODE-n", extra>,
//           secoesCitadas: Set<code>, avisos: [] }
export function interpretarLista(texto) {
  const faltam = new Set();
  const repetidas = new Map();
  const secoesCitadas = new Set();
  const avisos = [];
  let modo = null; // 'f' | 'r'

  for (const bruta of String(texto).split(/\n/)) {
    const linha = bruta.trim();
    if (!linha) continue;
    if (/REPETID/i.test(linha)) { modo = "r"; continue; }
    if (/FALTA/i.test(linha)) { modo = "f"; continue; }
    // linha de dados: "CODIGO: itens" (aceita vírgulas, espaços extras)
    const m = linha.match(/^([A-Za-z0-9]{2,6})\s*:\s*(.+)$/);
    if (!m) {
      // cabeçalhos, emoji, comentários de WhatsApp: ignora sem alarde,
      // mas linha que parece dados e não casou vira aviso
      if (modo && /\d/.test(linha) && !/FALTA|REPETID|nenhuma/i.test(linha))
        avisos.push(`linha nao reconhecida: "${linha.slice(0, 40)}"`);
      continue;
    }
    if (!modo) { avisos.push(`dados antes de FALTAM/REPETIDAS: "${linha.slice(0, 30)}"`); continue; }
    const code = m[1].toUpperCase();
    const s = secao(code);
    if (!s) { avisos.push(`secao desconhecida "${code}" ignorada`); continue; }
    secoesCitadas.add(code);
    for (const tok of m[2].split(/[\s,;]+/).filter(Boolean)) {
      // intervalo a-b
      const mi = tok.match(/^(\d+)-(\d+)$/);
      if (mi) {
        const [a, b] = [Number(mi[1]), Number(mi[2])];
        for (let n = a; n <= b; n++) valido(s, n) && marcar(code, n, 1);
        continue;
      }
      // NxQ ou número
      const mn = tok.match(/^(\d+)(?:x(\d+))?$/);
      if (!mn) { avisos.push(`item "${tok}" em ${code} ignorado`); continue; }
      const n = Number(mn[1]);
      if (!valido(s, n)) { avisos.push(`${code} ${n} fora do intervalo (1-${s.tam})`); continue; }
      marcar(code, n, mn[2] ? Number(mn[2]) : 1);
    }
  }

  function valido(s, n) { return n >= 1 && n <= s.tam; }
  function marcar(code, n, q) {
    const k = chave(code, n);
    if (modo === "f") faltam.add(k);
    else repetidas.set(k, (repetidas.get(k) || 0) + q);
  }
  return { faltam, repetidas, secoesCitadas, avisos };
}

// ── cruzamento: minha coleção × lista do amigo ──
// dou:    minhas repetidas (c≥2) que estão nas faltantes dele
// recebo: minhas faltantes (c=0) que estão nas repetidas dele
export function cruzar(colecao, textoAmigo) {
  const amigo = interpretarLista(textoAmigo);
  if (amigo.faltam.size === 0 && amigo.repetidas.size === 0) {
    return { erro: "lista vazia ou em formato nao reconhecido", avisos: amigo.avisos };
  }
  const dou = [], recebo = [];
  for (const s of SECOES) {
    for (let n = 1; n <= s.tam; n++) {
      const k = chave(s.code, n);
      const meu = colecao.counts[k] || 0;
      if (meu >= 2 && amigo.faltam.has(k))
        dou.push({ code: s.code, n, minhasExtras: meu - 1 });
      if (meu === 0 && amigo.repetidas.has(k))
        recebo.push({ code: s.code, n, extrasDele: amigo.repetidas.get(k) });
    }
  }
  return { dou, recebo, avisos: amigo.avisos };
}

// texto pronto para enviar com a proposta fechada
export function gerarProposta(cruzamento, { titulo = "🤝 Proposta de troca — Copa 2026" } = {}) {
  if (cruzamento.erro) return null;
  const porSecao = itens => {
    const by = new Map();
    for (const it of itens) {
      if (!by.has(it.code)) by.set(it.code, []);
      by.get(it.code).push(it.n);
    }
    return [...by.entries()].map(([c, ns]) => `${c}: ${compactar(ns)}`).join("\n");
  };
  return [
    titulo,
    `EU TE DOU (${cruzamento.dou.length}):`,
    cruzamento.dou.length ? porSecao(cruzamento.dou) : "nada desta vez",
    `VOCÊ ME DÁ (${cruzamento.recebo.length}):`,
    cruzamento.recebo.length ? porSecao(cruzamento.recebo) : "nada desta vez",
  ].join("\n");
}

// ── backup/restauração ──
// A lista serializada é o backup completo: tudo que NÃO está em FALTAM
// existe (c=1), e REPETIDAS acrescenta extras (c = 1 + Q).
// Exige a palavra FALTAM no texto — sem ela não dá para saber o que existe.
export function restaurar(texto) {
  if (!/FALTA/i.test(texto))
    return { erro: "backup invalido: secao FALTAM ausente", colecao: null, avisos: [] };
  const { faltam, repetidas, avisos } = interpretarLista(texto);
  const col = novaColecao();
  for (const s of SECOES) {
    for (let n = 1; n <= s.tam; n++) {
      const k = chave(s.code, n);
      if (faltam.has(k)) continue;
      col.counts[k] = 1 + (repetidas.get(k) || 0);
    }
  }
  col.updatedAt = new Date().toISOString();
  return { colecao: col, avisos, erro: null };
}
