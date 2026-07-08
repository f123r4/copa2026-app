// parser.js — motor de interpretação (spec v1.0)
// Função pura: parse(texto, { origem }) → { ops, avisos }
// origem: 'texto' (padrão) · 'voz' · 'ocr'
//
// Semântica (spec §5/§6):
//   número solto           → ensure (c = max(c,1))
//   NxQ                    → set c = 1+Q (define, não soma)
//   duplicado na entrada   → texto: set c = ocorrências · ocr: set c = ocorrências+1
//                            voz: colapsa para ensure (sem repetida fantasma)
//   completo [menos ...]   → ensure em todos, com exceções
//   falta ...              → ensure em todos MENOS os citados
//   prefixo remover/tirar  → números soltos viram dec

import { secao, resolverSecao, sugerirSecao, semAcento } from "./catalogo.js";

const NUMEROS_EXTENSO = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12,
  treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16,
  dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20,
};

const KW_REMOVER = new Set(["remover", "tirar", "remove", "tira"]);
const KW_COMPLETO = new Set(["completo", "completa", "fechado", "fechada"]);
const KW_MENOS = new Set(["menos", "exceto", "sem"]);
const KW_FALTA = new Set(["falta", "faltam", "faltando"]);
const KW_ATE = new Set(["a", "ate", "-"]);

// ── Normalização (spec §3) ──
export function normalizar(texto) {
  let t = semAcento(String(texto).toLowerCase());
  // separadores → espaço; hífen entre números vira " - " (token de intervalo)
  t = t.replace(/(\d)\s*-\s*(\d)/g, "$1 - $2");
  t = t.replace(/[,;]/g, " ");
  // ruído comum de OCR junto a dígitos: O→0, l/I→1
  t = t.replace(/(?<=\d)[oO](?=\d|\b)/g, "0").replace(/\b[oO](?=\d)/g, "0");
  t = t.replace(/(?<=\d)[lI](?=\d|\b)/g, "1").replace(/\b[lI](?=\d)/g, "1");
  // números por extenso → dígitos
  t = t.replace(/\b([a-z]+)\b/g, w => (NUMEROS_EXTENSO[w] != null ? NUMEROS_EXTENSO[w] : w));
  // "7 x 3" → "7x3"
  t = t.replace(/(\d)\s*x\s*(\d)/g, "$1x$2");
  return t.replace(/[ \t]+/g, " ").trim();
}

const ehNumero = tok => /^\d+$/.test(tok);
const ehNxQ = tok => /^\d+x\d+$/.test(tok);

// tenta resolver seção olhando 1 a 3 tokens à frente ("costa do marfim")
function lerSecao(tokens, i) {
  for (let len = Math.min(3, tokens.length - i); len >= 1; len--) {
    const cand = tokens.slice(i, i + len).join(" ");
    const code = resolverSecao(cand);
    if (code) return { code, consumidos: len };
  }
  return null;
}

/**
 * parse(texto, { origem }) → {
 *   ops:    [{ code, n, kind: 'ensure'|'set'|'dec', value? }]
 *   avisos: [string]
 * }
 */
export function parse(texto, { origem = "texto" } = {}) {
  const avisos = [];
  // itens acumulados: chave "CODE-n" → { code, n, ocorrencias, setValor|null, dec }
  const itens = new Map();
  const linhas = origem === "texto" ? String(texto).split(/\n/) : [String(texto)];

  let modoRemover = false;
  let secaoAtual = null; // voz: herda entre fragmentos; texto: reinicia por linha

  const registrar = (code, n, tipo, valor = null) => {
    const s = secao(code);
    if (n < 1 || n > s.tam) {
      avisos.push(`"${code} ${n}" ignorado (essa secao vai de 1 a ${s.tam})`);
      return;
    }
    const k = `${code}-${n}`;
    const it = itens.get(k) || { code, n, ocorrencias: 0, setValor: null, dec: false };
    if (tipo === "num") it.ocorrencias += 1;
    else if (tipo === "set") it.setValor = valor; // NxQ define; último vence
    else if (tipo === "dec") it.dec = true;
    itens.set(k, it);
  };

  for (const linhaBruta of linhas) {
    if (origem === "texto") secaoAtual = null; // herança não cruza linha (spec §6)
    const tokens = normalizar(linhaBruta).split(" ").filter(Boolean);
    let i = 0;

    // prefixo global de remoção no início da entrada
    if (i < tokens.length && KW_REMOVER.has(tokens[i])) { modoRemover = true; i++; }

    while (i < tokens.length) {
      const tok = tokens[i];

      // 1) NxQ
      if (ehNxQ(tok)) {
        const [n, q] = tok.split("x").map(Number);
        if (!secaoAtual) { avisos.push(`numeros sem selecao: ${tok}`); i++; continue; }
        if (modoRemover) { avisos.push(`"${tok}" ignorado (modo remover aceita apenas numeros soltos)`); i++; continue; }
        registrar(secaoAtual, n, "set", 1 + q);
        i++; continue;
      }

      // 2) número (possivelmente início de intervalo "3 a 8")
      if (ehNumero(tok)) {
        if (!secaoAtual) {
          // agrupa a sequência de números órfãos num único aviso
          const orfaos = [];
          while (i < tokens.length && (ehNumero(tokens[i]) || KW_ATE.has(tokens[i]) || tokens[i] === "e"))
            { if (ehNumero(tokens[i])) orfaos.push(tokens[i]); i++; }
          avisos.push(`numeros sem selecao: ${orfaos.join(", ")}`);
          continue;
        }
        const ini = Number(tok);
        if (i + 2 < tokens.length && KW_ATE.has(tokens[i + 1]) && ehNumero(tokens[i + 2])) {
          const fim = Number(tokens[i + 2]);
          if (fim < ini) avisos.push(`intervalo invertido "${ini} a ${fim}" ignorado`);
          else for (let n = ini; n <= fim; n++) registrar(secaoAtual, n, modoRemover ? "dec" : "num");
          i += 3; continue;
        }
        registrar(secaoAtual, ini, modoRemover ? "dec" : "num");
        i++; continue;
      }

      // 3) conector "e" entre itens — descartável
      if (tok === "e") { i++; continue; }

      // 4) comandos que exigem seção vigente
      if (KW_COMPLETO.has(tok)) {
        if (!secaoAtual) { avisos.push(`"completo" sem selecao antes`); i++; continue; }
        if (modoRemover) { avisos.push(`"completo" ignorado no modo remover`); i++; continue; }
        i++;
        const excecoes = new Set();
        if (i < tokens.length && KW_MENOS.has(tokens[i])) {
          i++;
          while (i < tokens.length && (ehNumero(tokens[i]) || tokens[i] === "e")) {
            if (ehNumero(tokens[i])) excecoes.add(Number(tokens[i]));
            i++;
          }
        }
        const s = secao(secaoAtual);
        for (let n = 1; n <= s.tam; n++) if (!excecoes.has(n)) registrar(secaoAtual, n, "num");
        continue;
      }

      if (KW_FALTA.has(tok)) {
        if (!secaoAtual) { avisos.push(`"falta" sem selecao antes`); i++; continue; }
        if (modoRemover) { avisos.push(`"falta" ignorado no modo remover`); i++; continue; }
        i++;
        const faltantes = new Set();
        while (i < tokens.length && (ehNumero(tokens[i]) || tokens[i] === "e")) {
          if (ehNumero(tokens[i])) faltantes.add(Number(tokens[i]));
          i++;
        }
        const s = secao(secaoAtual);
        for (let n = 1; n <= s.tam; n++) if (!faltantes.has(n)) registrar(secaoAtual, n, "num");
        continue;
      }

      // 5) tentativa de seção (1–3 palavras)
      const sec = lerSecao(tokens, i);
      if (sec) { secaoAtual = sec.code; i += sec.consumidos; continue; }

      // 6) palavra desconhecida
      if (origem === "voz") { i++; continue; } // ruído de fala: ignora e mantém herança
      // texto/ocr: vira "seção inválida" — quebra herança e captura números seguintes
      const invalida = tok;
      const capturados = [];
      i++;
      while (i < tokens.length && (ehNumero(tokens[i]) || ehNxQ(tokens[i]) || tokens[i] === "e"))
        { if (tokens[i] !== "e") capturados.push(tokens[i]); i++; }
      const sug = sugerirSecao(invalida);
      avisos.push(
        `"${invalida}" nao e uma selecao` +
        (sug ? ` — quis dizer ${sug.apelido.toUpperCase()} (${sug.code})?` : "") +
        (capturados.length ? ` (ignorados: ${capturados.join(", ")})` : "")
      );
      secaoAtual = null;
    }
  }

  // ── consolidação → operações ──
  const ops = [];
  for (const it of itens.values()) {
    if (it.dec) { ops.push({ code: it.code, n: it.n, kind: "dec" }); continue; }
    if (it.setValor != null) { ops.push({ code: it.code, n: it.n, kind: "set", value: it.setValor }); continue; }
    if (it.ocorrencias >= 1) {
      if (origem === "ocr") {
        // cada verso fotografado é uma repetida na mão: c = 1 + ocorrências
        ops.push({ code: it.code, n: it.n, kind: "set", value: 1 + it.ocorrencias });
      } else if (origem === "texto" && it.ocorrencias > 1) {
        // duplicata digitada é intencional: "7 7" → c = 2
        ops.push({ code: it.code, n: it.n, kind: "set", value: it.ocorrencias });
      } else {
        // voz (sempre) e texto sem duplicata: garante ≥ 1, sem repetida fantasma
        ops.push({ code: it.code, n: it.n, kind: "ensure" });
      }
    }
  }
  // ordem estável: por seção na ordem do catálogo, depois número
  ops.sort((a, b) => (a.code === b.code ? a.n - b.n : a.code.localeCompare(b.code)));
  return { ops, avisos };
}
