// ui/bandeiras.js — emoji de bandeira por código FIFA do catálogo.
// FIFA ≠ ISO 3166 em vários casos (GER→DE, NED→NL...), daí o mapa explícito.
const ISO = {
  MEX: "MX", RSA: "ZA", KOR: "KR", CZE: "CZ", CAN: "CA", BIH: "BA", QAT: "QA",
  SUI: "CH", BRA: "BR", MAR: "MA", HAI: "HT", USA: "US", PAR: "PY", AUS: "AU",
  TUR: "TR", GER: "DE", CUW: "CW", CIV: "CI", ECU: "EC", NED: "NL", JPN: "JP",
  SWE: "SE", TUN: "TN", BEL: "BE", EGY: "EG", IRN: "IR", NZL: "NZ", ESP: "ES",
  CPV: "CV", KSA: "SA", URU: "UY", FRA: "FR", SEN: "SN", IRQ: "IQ", NOR: "NO",
  ARG: "AR", ALG: "DZ", AUT: "AT", JOR: "JO", POR: "PT", COD: "CD", UZB: "UZ",
  COL: "CO", CRO: "HR", GHA: "GH", PAN: "PA",
};

// Escócia e Inglaterra usam sequência de tags (não há ISO de país);
// seções especiais ganham símbolos próprios.
const ESPECIAIS = {
  SCO: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}",
  ENG: "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}",
  S26: "⭐", FWC: "🏆", FM: "🏛️", CC: "🥤",
};

export function bandeira(code) {
  if (ESPECIAIS[code]) return ESPECIAIS[code];
  const iso = ISO[code];
  if (!iso) return "⚽";
  return String.fromCodePoint(...[...iso].map(c => 0x1f1e6 + c.charCodeAt(0) - 65));
}
