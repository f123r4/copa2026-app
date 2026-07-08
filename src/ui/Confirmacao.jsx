import { T } from "./estilo.js";
import { secao } from "../core/catalogo.js";
import { bandeira } from "./bandeiras.js";

// mudancas: [{ code, n, antes, depois }] · avisos: [string]
export default function Confirmacao({ mudancas, avisos, aoConfirmar, aoEditar, aoCancelar }) {
  const porSecao = new Map();
  let escreve = 0;
  for (const m of mudancas) {
    if (!porSecao.has(m.code)) porSecao.set(m.code, []);
    porSecao.get(m.code).push(m);
    if (m.antes !== m.depois) escreve++;
  }

  const rotulo = m => {
    if (m.antes === m.depois) return `${m.n} (já tinha — sem mudança)`;
    if (m.antes === 0 && m.depois === 1) return `${m.n} (novo)`;
    if (m.depois > 1) return `${m.n} (tenho + ${m.depois - 1} repetida${m.depois > 2 ? "s" : ""})`;
    if (m.depois < m.antes) return `${m.n} (${m.antes} → ${m.depois})`;
    return `${m.n} (${m.antes} → ${m.depois})`;
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Confirmar alterações"
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 40, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div style={{ background: "#fff", width: "100%", maxWidth: 560, maxHeight: "80vh", borderRadius: "16px 16px 0 0", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "14px 16px 8px" }}>
          <h2 className="cond" style={{ margin: 0, fontSize: 20, fontWeight: 800, color: T.pitch }}>
            VOU APLICAR {escreve > 0 ? `(${escreve} mudança${escreve > 1 ? "s" : ""})` : "(nada muda)"}
          </h2>
        </div>
        <div style={{ overflowY: "auto", padding: "0 16px", flex: 1 }}>
          {[...porSecao.entries()].map(([code, ms]) => (
            <p key={code} style={{ fontSize: 14, margin: "6px 0" }}>
              <span aria-hidden>{bandeira(code)} </span>
              <b className="cond" style={{ fontSize: 16 }}>{code}</b>
              <span style={{ color: T.cinza }}> {secao(code)?.nome}</span><br />
              {ms.map(rotulo).join(" · ")}
            </p>
          ))}
          {mudancas.length === 0 && <p style={{ color: T.cinza, fontSize: 14 }}>Nada foi reconhecido para aplicar.</p>}
          {avisos.length > 0 && (
            <div style={{ background: "#FFF6E9", border: `1px solid ${T.goldSoft}`, borderRadius: 8, padding: 10, margin: "10px 0", fontSize: 13 }}>
              <b>Avisos:</b>
              {avisos.map((a, i) => <div key={i}>• {a}</div>)}
            </div>
          )}
        </div>
        <div style={{ display: "flex", gap: 8, padding: 16 }}>
          <button className="botaolargo" onClick={aoCancelar} style={{ background: "#eee", color: T.ink, flex: 1 }}>Cancelar</button>
          {aoEditar && <button className="botaolargo" onClick={aoEditar} style={{ background: T.goldSoft, color: "#3d2e00", flex: 1 }}>Editar</button>}
          <button className="botaolargo" onClick={aoConfirmar} disabled={escreve === 0}
            style={{ background: escreve === 0 ? "#ccc" : T.pitch, color: "#fff", flex: 1.4 }}>Confirmar</button>
        </div>
      </div>
    </div>
  );
}
