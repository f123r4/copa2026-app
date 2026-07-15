// catalogo.js — dado estático do Álbum Panini FIFA World Cup 2026
// 999 figurinhas: S26 (1) + FWC (13, sendo 9-13 as seleções clássicas)
// + FM (11) + CC (14, página extra Coca-Cola) + 48 seleções × 20
// Por seleção: nº1 escudo metalizado, nº2–19 jogadores, nº20 foto do time

export const SECOES = [
  { code: "S26", nome: "SOMOS26", tam: 1, foilTodas: true, grupo: "★" },
  { code: "FWC", nome: "FWC — Copa, sedes e seleções clássicas", tam: 13, foilTodas: true, grupo: "★" },
  { code: "FM", nome: "FIFA Museum", tam: 11, foilTodas: false, grupo: "★" },
  { code: "CC", nome: "Coca-Cola (página extra)", tam: 14, foilTodas: false, grupo: "★" },
  // Grupo A–L, ordem do álbum
  { code: "MEX", nome: "México", tam: 20, grupo: "A" },
  { code: "RSA", nome: "África do Sul", tam: 20, grupo: "A" },
  { code: "KOR", nome: "Coreia do Sul", tam: 20, grupo: "A" },
  { code: "CZE", nome: "Tchéquia", tam: 20, grupo: "A" },
  { code: "CAN", nome: "Canadá", tam: 20, grupo: "B" },
  { code: "BIH", nome: "Bósnia e Herzegovina", tam: 20, grupo: "B" },
  { code: "QAT", nome: "Catar", tam: 20, grupo: "B" },
  { code: "SUI", nome: "Suíça", tam: 20, grupo: "B" },
  { code: "BRA", nome: "Brasil", tam: 20, grupo: "C" },
  { code: "MAR", nome: "Marrocos", tam: 20, grupo: "C" },
  { code: "HAI", nome: "Haiti", tam: 20, grupo: "C" },
  { code: "SCO", nome: "Escócia", tam: 20, grupo: "C" },
  { code: "USA", nome: "Estados Unidos", tam: 20, grupo: "D" },
  { code: "PAR", nome: "Paraguai", tam: 20, grupo: "D" },
  { code: "AUS", nome: "Austrália", tam: 20, grupo: "D" },
  { code: "TUR", nome: "Turquia", tam: 20, grupo: "D" },
  { code: "GER", nome: "Alemanha", tam: 20, grupo: "E" },
  { code: "CUW", nome: "Curaçao", tam: 20, grupo: "E" },
  { code: "CIV", nome: "Costa do Marfim", tam: 20, grupo: "E" },
  { code: "ECU", nome: "Equador", tam: 20, grupo: "E" },
  { code: "NED", nome: "Países Baixos", tam: 20, grupo: "F" },
  { code: "JPN", nome: "Japão", tam: 20, grupo: "F" },
  { code: "SWE", nome: "Suécia", tam: 20, grupo: "F" },
  { code: "TUN", nome: "Tunísia", tam: 20, grupo: "F" },
  { code: "BEL", nome: "Bélgica", tam: 20, grupo: "G" },
  { code: "EGY", nome: "Egito", tam: 20, grupo: "G" },
  { code: "IRN", nome: "Irã", tam: 20, grupo: "G" },
  { code: "NZL", nome: "Nova Zelândia", tam: 20, grupo: "G" },
  { code: "ESP", nome: "Espanha", tam: 20, grupo: "H" },
  { code: "CPV", nome: "Cabo Verde", tam: 20, grupo: "H" },
  { code: "KSA", nome: "Arábia Saudita", tam: 20, grupo: "H" },
  { code: "URU", nome: "Uruguai", tam: 20, grupo: "H" },
  { code: "FRA", nome: "França", tam: 20, grupo: "I" },
  { code: "SEN", nome: "Senegal", tam: 20, grupo: "I" },
  { code: "IRQ", nome: "Iraque", tam: 20, grupo: "I" },
  { code: "NOR", nome: "Noruega", tam: 20, grupo: "I" },
  { code: "ARG", nome: "Argentina", tam: 20, grupo: "J" },
  { code: "ALG", nome: "Argélia", tam: 20, grupo: "J" },
  { code: "AUT", nome: "Áustria", tam: 20, grupo: "J" },
  { code: "JOR", nome: "Jordânia", tam: 20, grupo: "J" },
  { code: "POR", nome: "Portugal", tam: 20, grupo: "K" },
  { code: "COD", nome: "RD Congo", tam: 20, grupo: "K" },
  { code: "UZB", nome: "Uzbequistão", tam: 20, grupo: "K" },
  { code: "COL", nome: "Colômbia", tam: 20, grupo: "K" },
  { code: "ENG", nome: "Inglaterra", tam: 20, grupo: "L" },
  { code: "CRO", nome: "Croácia", tam: 20, grupo: "L" },
  { code: "GHA", nome: "Gana", tam: 20, grupo: "L" },
  { code: "PAN", nome: "Panamá", tam: 20, grupo: "L" },
];

export const TOTAL = SECOES.reduce((a, s) => a + s.tam, 0); // 999

const porCodigo = new Map(SECOES.map(s => [s.code, s]));

export const secao = code => porCodigo.get(code) || null;
export const ehFoil = (code, n) => {
  const s = porCodigo.get(code);
  if (!s) return false;
  return s.foilTodas === true || (s.tam === 20 && n === 1);
};

// ── Apelidos (comparados sem acento e sem maiúsculas) ──
const APELIDOS_BASE = {
  MEX: ["mexico"],
  RSA: ["africa do sul", "africadosul"],
  KOR: ["coreia do sul", "coreia"],
  CZE: ["tchequia", "republica tcheca", "chequia"],
  CAN: ["canada"],
  BIH: ["bosnia e herzegovina", "bosnia"],
  QAT: ["catar", "qatar"],
  SUI: ["suica"],
  BRA: ["brasil", "brazil"],
  MAR: ["marrocos"],
  HAI: ["haiti"],
  SCO: ["escocia"],
  USA: ["estados unidos", "eua"],
  PAR: ["paraguai"],
  AUS: ["australia"],
  TUR: ["turquia"],
  GER: ["alemanha"],
  CUW: ["curacao", "curacau"],
  CIV: ["costa do marfim"],
  ECU: ["equador"],
  NED: ["paises baixos", "holanda"],
  JPN: ["japao"],
  SWE: ["suecia"],
  TUN: ["tunisia"],
  BEL: ["belgica"],
  EGY: ["egito"],
  IRN: ["ira", "irã"],
  NZL: ["nova zelandia"],
  ESP: ["espanha"],
  CPV: ["cabo verde"],
  KSA: ["arabia saudita", "arabia"],
  URU: ["uruguai"],
  FRA: ["franca"],
  SEN: ["senegal"],
  IRQ: ["iraque"],
  NOR: ["noruega"],
  ARG: ["argentina"],
  ALG: ["argelia"],
  AUT: ["austria"],
  JOR: ["jordania"],
  POR: ["portugal"],
  COD: ["rd congo", "congo"],
  UZB: ["uzbequistao"],
  COL: ["colombia"],
  ENG: ["inglaterra"],
  CRO: ["croacia"],
  GHA: ["gana", "ghana"],
  PAN: ["panama"],
  S26: ["somos26", "somos 26", "s26"],
  FWC: ["fwc"],
  FM: ["fm", "museum", "museu"],
  CC: ["coca", "coca cola", "cocacola"],
};

// índice apelido→código, incluindo o próprio código FIFA em minúsculas
const indiceApelidos = new Map();
for (const s of SECOES) indiceApelidos.set(s.code.toLowerCase(), s.code);
for (const [code, lista] of Object.entries(APELIDOS_BASE))
  for (const a of lista) indiceApelidos.set(a, code);

export const semAcento = t =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Resolve uma palavra (ou frase de até 3 palavras) para código de seção, ou null. */
export const resolverSecao = texto => {
  const chave = semAcento(String(texto).toLowerCase().trim());
  return indiceApelidos.get(chave) || null;
};

/** Filtro de busca ao digitar: sigla, nome ou apelido contendo o texto. */
export const combinaBusca = (code, texto) => {
  const q = semAcento(String(texto).toLowerCase().trim());
  if (!q) return true;
  const s = porCodigo.get(code);
  if (!s) return false;
  return (
    s.code.toLowerCase().includes(q) ||
    semAcento(s.nome.toLowerCase()).includes(q) ||
    (APELIDOS_BASE[code] || []).some(a => a.includes(q))
  );
};

/** Sugestão por distância de edição ≤ 2 para "quis dizer...?" */
export const sugerirSecao = texto => {
  const alvo = semAcento(String(texto).toLowerCase().trim());
  if (alvo.length < 3) return null;
  let melhor = null, melhorD = 3;
  for (const [apelido, code] of indiceApelidos) {
    const d = levenshtein(alvo, apelido);
    if (d < melhorD) { melhorD = d; melhor = { apelido, code }; }
  }
  return melhorD <= 2 ? melhor : null;
};

function levenshtein(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3; // atalho
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[n];
}

export const APELIDOS = APELIDOS_BASE;
