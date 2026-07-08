// colecao.js — estado da coleção e aplicação de operações
// counts: dicionário esparso { "BRA-7": 2 } — ausente = 0
// c = 0 não tenho · c = 1 colada · c ≥ 2 colada + (c−1) repetidas

import { SECOES, TOTAL, secao } from "./catalogo.js";

export const chave = (code, n) => `${code}-${n}`;

export const novaColecao = () => ({
  schemaVersion: 1,
  albumId: "panini-fwc-2026",
  updatedAt: null,
  counts: {},
});

/**
 * Aplica operações vindas do parser. Nunca muta a entrada.
 * op: { code, n, kind: 'ensure' | 'set' | 'dec', value? }
 * Retorna { colecao, mudancas: [{ code, n, antes, depois }] } — itens sem
 * mudança de estado entram no diff (transparência) mas não geram escrita.
 */
export function aplicar(colecao, ops, agora = new Date().toISOString()) {
  const counts = { ...colecao.counts };
  const mudancas = [];
  for (const op of ops) {
    const k = chave(op.code, op.n);
    const antes = counts[k] || 0;
    let depois = antes;
    if (op.kind === "ensure") depois = Math.max(antes, 1);
    else if (op.kind === "set") depois = Math.max(0, op.value | 0);
    else if (op.kind === "dec") depois = Math.max(0, antes - 1);
    mudancas.push({ code: op.code, n: op.n, antes, depois });
    if (depois === antes) continue;
    if (depois === 0) delete counts[k];
    else counts[k] = depois;
  }
  const houveEscrita = mudancas.some(m => m.antes !== m.depois);
  return {
    colecao: {
      ...colecao,
      counts,
      updatedAt: houveEscrita ? agora : colecao.updatedAt,
    },
    mudancas,
  };
}

export function estatisticas(colecao) {
  let coladas = 0, repetidas = 0;
  for (const s of SECOES) {
    for (let n = 1; n <= s.tam; n++) {
      const c = colecao.counts[chave(s.code, n)] || 0;
      if (c >= 1) coladas++;
      if (c >= 2) repetidas += c - 1;
    }
  }
  return {
    coladas,
    repetidas,
    faltantes: TOTAL - coladas,
    total: TOTAL,
    pct: Math.round((coladas / TOTAL) * 100),
  };
}

export function estatisticasSecao(colecao, code) {
  const s = secao(code);
  if (!s) return null;
  let coladas = 0, repetidas = 0;
  const faltam = [], reps = [];
  for (let n = 1; n <= s.tam; n++) {
    const c = colecao.counts[chave(code, n)] || 0;
    if (c >= 1) coladas++; else faltam.push(n);
    if (c >= 2) { repetidas += c - 1; reps.push({ n, extra: c - 1 }); }
  }
  return { coladas, repetidas, tam: s.tam, faltam, reps, completa: coladas === s.tam };
}
