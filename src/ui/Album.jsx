import { useState } from "react";
import { SECOES, ehFoil, secao, combinaBusca } from "../core/catalogo.js";
import { chave, estatisticasSecao } from "../core/colecao.js";
import { T } from "./estilo.js";
import { bandeira } from "./bandeiras.js";

const GRUPOS = ["★", ..."ABCDEFGHIJKL".split("")];

export default function Album({ colecao, aoTocar, aoDefinir }) {
  const [abertos, setAbertos] = useState({ BRA: true });
  const [filtro, setFiltro] = useState("todas"); // todas | faltantes | repetidas
  const [busca, setBusca] = useState("");
  const [painel, setPainel] = useState(null); // { code, n } da figurinha em ajuste

  const buscando = busca.trim() !== "";
  const visivel = (code, n) => {
    const c = colecao.counts[chave(code, n)] || 0;
    if (filtro === "faltantes") return c === 0;
    if (filtro === "repetidas") return c >= 2;
    return true;
  };

  return (
    <main style={{ padding: "12px 12px 90px", maxWidth: 560, margin: "0 auto" }}>
      <div style={{ position: "relative", marginBottom: 10 }}>
        <input type="search" className="campobusca" value={busca}
          onChange={e => setBusca(e.target.value)}
          placeholder="Buscar time — sigla ou nome (ex.: BRA, holanda)"
          aria-label="Buscar seleção por sigla ou nome" />
        {buscando && (
          <button onClick={() => setBusca("")} aria-label="Limpar busca"
            style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", border: "none", background: "transparent", fontSize: 18, color: T.cinza, cursor: "pointer", padding: 4 }}>
            ✕
          </button>
        )}
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        {[["todas", "Todas"], ["faltantes", "Só faltantes"], ["repetidas", "Só repetidas"]].map(([v, r]) => (
          <button key={v} className="chip" onClick={() => setFiltro(v)}
            style={{ background: filtro === v ? T.pitch : "#fff", color: filtro === v ? "#fff" : T.ink, border: `1px solid ${T.line}` }}>
            {r}
          </button>
        ))}
      </div>
      <p style={{ fontSize: 13, color: T.cinza, margin: "0 2px 12px" }}>
        Toque marca a figurinha; toque de novo para ajustar repetidas ou remover. Douradas = metalizadas.
      </p>

      {buscando && !SECOES.some(s => combinaBusca(s.code, busca)) && (
        <p style={{ textAlign: "center", color: T.cinza, fontSize: 14, margin: "24px 0" }}>
          Nenhuma seleção encontrada para “{busca.trim()}”.
        </p>
      )}

      {GRUPOS.map(g => {
        const doGrupo = SECOES.filter(s => s.grupo === g && combinaBusca(s.code, busca));
        if (doGrupo.length === 0) return null;
        return (
        <section key={g} style={{ marginBottom: 18 }}>
          <h2 className="cond" style={{ fontSize: 15, fontWeight: 800, letterSpacing: ".12em", color: T.pitch, borderBottom: `2px solid ${T.pitch}`, paddingBottom: 4, margin: "0 0 8px" }}>
            {g === "★" ? "ESPECIAIS DO ÁLBUM" : `GRUPO ${g}`}
          </h2>
          {doGrupo.map(sec => {
            const st = estatisticasSecao(colecao, sec.code);
            const aberto = buscando || !!abertos[sec.code];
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
                        <button key={n} className={cls}
                          onClick={() => c === 0 ? aoTocar(sec.code, n) : setPainel({ code: sec.code, n })}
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
        );
      })}

      {painel && (
        <PainelAjuste code={painel.code} n={painel.n} colecao={colecao}
          aoDefinir={aoDefinir} aoFechar={() => setPainel(null)} />
      )}
    </main>
  );
}

// painel − n + : ajusta repetidas ou remove a figurinha tocada
function PainelAjuste({ code, n, colecao, aoDefinir, aoFechar }) {
  const c = colecao.counts[chave(code, n)] || 0;
  const menos = () => {
    if (c <= 1) { aoDefinir(code, n, 0); aoFechar(); return; }
    aoDefinir(code, n, c - 1);
  };
  const btn = {
    width: 56, height: 56, borderRadius: "50%", border: `1px solid ${T.line}`,
    background: T.paper, fontSize: 26, fontWeight: 800, cursor: "pointer", color: T.ink,
  };
  return (
    <div role="dialog" aria-modal="true" aria-label={`Ajustar ${code} ${n}`} onClick={aoFechar}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 40, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()}
        style={{ background: "#fff", width: "100%", maxWidth: 560, borderRadius: "16px 16px 0 0", padding: "18px 16px calc(18px + env(safe-area-inset-bottom))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span aria-hidden style={{ fontSize: 22 }}>{bandeira(code)}</span>
          <span className="cond" style={{ fontSize: 20, fontWeight: 800, color: T.pitch }}>{code} {n}</span>
          <span style={{ fontSize: 14, color: T.cinza }}>{secao(code)?.nome}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, margin: "14px 0 4px" }}>
          <button style={btn} onClick={menos} aria-label="uma a menos">−</button>
          <span className="cond" style={{ fontSize: 40, fontWeight: 800, minWidth: 56, textAlign: "center" }}>{c}</span>
          <button style={btn} onClick={() => aoDefinir(code, n, c + 1)} aria-label="uma a mais">+</button>
        </div>
        <p style={{ textAlign: "center", fontSize: 13, color: T.cinza, margin: "0 0 14px" }}>
          {c === 1 ? "tenho, sem repetidas" : `tenho + ${c - 1} repetida${c > 2 ? "s" : ""}`}
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="botaolargo" style={{ background: "#fdecea", color: T.red, flex: 1 }}
            onClick={() => { aoDefinir(code, n, 0); aoFechar(); }}>
            Remover tudo
          </button>
          <button className="botaolargo" style={{ background: T.pitch, color: "#fff", flex: 1.4 }} onClick={aoFechar}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
