import { useState } from "react";
import { SECOES, ehFoil } from "../core/catalogo.js";
import { chave, estatisticasSecao } from "../core/colecao.js";
import { T } from "./estilo.js";
import { bandeira } from "./bandeiras.js";

const GRUPOS = ["★", ..."ABCDEFGHIJKL".split("")];

export default function Album({ colecao, aoTocar, modoCorrigir, setModoCorrigir }) {
  const [abertos, setAbertos] = useState({ BRA: true });
  const [filtro, setFiltro] = useState("todas"); // todas | faltantes | repetidas

  const visivel = (code, n) => {
    const c = colecao.counts[chave(code, n)] || 0;
    if (filtro === "faltantes") return c === 0;
    if (filtro === "repetidas") return c >= 2;
    return true;
  };

  return (
    <main style={{ padding: "12px 12px 90px", maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        {[["todas", "Todas"], ["faltantes", "Só faltantes"], ["repetidas", "Só repetidas"]].map(([v, r]) => (
          <button key={v} className="chip" onClick={() => setFiltro(v)}
            style={{ background: filtro === v ? T.pitch : "#fff", color: filtro === v ? "#fff" : T.ink, border: `1px solid ${T.line}` }}>
            {r}
          </button>
        ))}
        <button className="chip" onClick={() => setModoCorrigir(m => !m)} aria-pressed={modoCorrigir}
          style={{ marginLeft: "auto", background: modoCorrigir ? T.red : "#fff", color: modoCorrigir ? "#fff" : T.ink, border: `1px solid ${T.line}` }}>
          {modoCorrigir ? "− removendo" : "− corrigir"}
        </button>
      </div>
      <p style={{ fontSize: 13, color: T.cinza, margin: "0 2px 12px" }}>
        Toque marca; toques extras somam repetidas. Douradas = metalizadas.
      </p>

      {GRUPOS.map(g => (
        <section key={g} style={{ marginBottom: 18 }}>
          <h2 className="cond" style={{ fontSize: 15, fontWeight: 800, letterSpacing: ".12em", color: T.pitch, borderBottom: `2px solid ${T.pitch}`, paddingBottom: 4, margin: "0 0 8px" }}>
            {g === "★" ? "ESPECIAIS DO ÁLBUM" : `GRUPO ${g}`}
          </h2>
          {SECOES.filter(s => s.grupo === g).map(sec => {
            const st = estatisticasSecao(colecao, sec.code);
            const aberto = !!abertos[sec.code];
            const numeros = Array.from({ length: sec.tam }, (_, i) => i + 1).filter(n => visivel(sec.code, n));
            if (filtro !== "todas" && numeros.length === 0) return null;
            return (
              <div key={sec.code} style={{ background: "#fff", borderRadius: 12, border: `1px solid ${T.line}`, marginBottom: 8, overflow: "hidden" }}>
                <button onClick={() => setAbertos(o => ({ ...o, [sec.code]: !o[sec.code] }))}
                  aria-expanded={aberto}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "transparent", border: "none", cursor: "pointer", textAlign: "left" }}>
                  <span aria-hidden style={{ fontSize: 18 }}>{bandeira(sec.code)}</span>
                  <span className="cond" style={{ fontWeight: 800, fontSize: 17, color: st.completa ? T.green : T.ink }}>
                    {st.completa ? "✓ " : ""}{sec.code}
                  </span>
                  <span style={{ fontSize: 14, color: "#57523f", flex: 1 }}>{sec.nome}</span>
                  {st.repetidas > 0 && <span style={{ fontSize: 12, color: T.red, fontWeight: 700 }}>{st.repetidas} rep</span>}
                  <span className="cond" style={{ fontWeight: 800, fontSize: 15, color: st.completa ? T.green : "#8a8471" }}>{st.coladas}/{sec.tam}</span>
                  <span aria-hidden style={{ color: "#8a8471" }}>{aberto ? "▾" : "▸"}</span>
                </button>
                {aberto && (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, padding: "0 12px 12px" }}>
                    {numeros.map(n => {
                      const c = colecao.counts[chave(sec.code, n)] || 0;
                      const foil = ehFoil(sec.code, n);
                      const cls = c === 0 ? (foil ? "cell foilmiss" : "cell miss") : (foil ? "cell foilhave" : "cell have");
                      return (
                        <button key={n} className={cls} onClick={() => aoTocar(sec.code, n)}
                          aria-label={`${sec.code} ${n}: ${c === 0 ? "não tenho" : c === 1 ? "tenho" : `tenho + ${c - 1} repetidas`}`}>
                          {n}
                          {c >= 2 && <span className="badge">+{c - 1}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </main>
  );
}
