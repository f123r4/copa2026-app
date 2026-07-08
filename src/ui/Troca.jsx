import { useMemo, useState, useRef } from "react";
import { serializar, cruzar, gerarProposta, restaurar } from "../core/troca.js";
import { T } from "./estilo.js";
import { bandeira } from "./bandeiras.js";

export default function Troca({ colecao, aoRestaurar, avisar }) {
  const [textoAmigo, setTextoAmigo] = useState("");
  const [resultado, setResultado] = useState(null);
  const [modoBackup, setModoBackup] = useState(false);
  const [confirmaRestauro, setConfirmaRestauro] = useState(null);
  const refMinha = useRef(null);

  const minhaLista = useMemo(() => serializar(colecao), [colecao]);

  const copiar = (txt, msg) => {
    const feito = () => avisar(msg);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).then(feito).catch(() => fallback());
    } else fallback();
    function fallback() {
      if (refMinha.current) { refMinha.current.select(); document.execCommand("copy"); feito(); }
    }
  };

  const rodarCruzamento = () => setResultado(cruzar(colecao, textoAmigo));

  const pedirRestauro = () => {
    const r = restaurar(textoAmigo);
    if (r.erro) { avisar(r.erro); return; }
    setConfirmaRestauro(r);
  };

  const agrupar = itens => {
    const by = new Map();
    for (const it of itens) {
      if (!by.has(it.code)) by.set(it.code, []);
      by.get(it.code).push(it.n);
    }
    return [...by.entries()];
  };

  return (
    <main style={{ padding: "14px 14px 90px", maxWidth: 560, margin: "0 auto" }}>
      <div className="cartao" style={{ marginBottom: 12 }}>
        <h2 className="cond" style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: T.pitch }}>
          1 · MINHA LISTA
        </h2>
        <p style={{ fontSize: 13, color: T.cinza, margin: "0 0 10px" }}>
          Pronta pro grupo do WhatsApp. Este texto também é o seu <b>backup completo</b> — guarde uma cópia de vez em quando.
        </p>
        <textarea ref={refMinha} className="areatexto" readOnly rows={5} value={minhaLista} />
        <button className="botaolargo" onClick={() => copiar(minhaLista, "Lista copiada! Cole no WhatsApp.")}
          style={{ marginTop: 8, background: T.pitch, color: "#fff" }}>
          Copiar minha lista
        </button>
      </div>

      <div className="cartao">
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <button className="chip" onClick={() => { setModoBackup(false); setResultado(null); }}
            style={{ background: !modoBackup ? T.pitch : "#fff", color: !modoBackup ? "#fff" : T.ink, border: `1px solid ${T.line}` }}>
            Cruzar com amigo
          </button>
          <button className="chip" onClick={() => { setModoBackup(true); setResultado(null); }}
            style={{ background: modoBackup ? T.pitch : "#fff", color: modoBackup ? "#fff" : T.ink, border: `1px solid ${T.line}` }}>
            Restaurar backup
          </button>
        </div>
        <p style={{ fontSize: 13, color: T.cinza, margin: "0 0 10px" }}>
          {modoBackup
            ? "Cole aqui um backup seu (a lista completa) para restaurar a coleção neste aparelho."
            : "Cole a lista que o amigo mandou e veja a troca na hora."}
        </p>
        <textarea className="areatexto" rows={5} value={textoAmigo} onChange={e => setTextoAmigo(e.target.value)}
          placeholder={"FALTAM:\nBRA: 3 7 12-14\nREPETIDAS:\nARG: 5 9x2"} />
        <button className="botaolargo" onClick={modoBackup ? pedirRestauro : rodarCruzamento}
          style={{ marginTop: 8, background: T.gold, color: "#3d2e00" }}>
          {modoBackup ? "Restaurar coleção" : "Ver troca possível"}
        </button>

        {resultado?.erro && <p style={{ color: T.red, fontSize: 13, marginTop: 10 }}>Não consegui ler: {resultado.erro}.</p>}
        {resultado && !resultado.erro && (
          <div style={{ marginTop: 14 }}>
            <div style={{ borderLeft: `4px solid ${T.green}`, paddingLeft: 10, marginBottom: 12 }}>
              <div className="cond" style={{ fontWeight: 800, color: T.green, fontSize: 15 }}>VOCÊ PODE DAR ({resultado.dou.length})</div>
              {resultado.dou.length === 0
                ? <p style={{ fontSize: 13, color: T.cinza, margin: "4px 0" }}>Nenhuma repetida sua está nas faltantes dele.</p>
                : agrupar(resultado.dou).map(([code, ns]) => <p key={code} style={{ fontSize: 14, margin: "4px 0" }}>{bandeira(code)} <b>{code}</b>: {ns.join(", ")}</p>)}
            </div>
            <div style={{ borderLeft: `4px solid ${T.red}`, paddingLeft: 10, marginBottom: 12 }}>
              <div className="cond" style={{ fontWeight: 800, color: T.red, fontSize: 15 }}>ELE PODE TE DAR ({resultado.recebo.length})</div>
              {resultado.recebo.length === 0
                ? <p style={{ fontSize: 13, color: T.cinza, margin: "4px 0" }}>Nenhuma repetida dele está entre as suas faltantes.</p>
                : agrupar(resultado.recebo).map(([code, ns]) => <p key={code} style={{ fontSize: 14, margin: "4px 0" }}>{bandeira(code)} <b>{code}</b>: {ns.join(", ")}</p>)}
            </div>
            {(resultado.dou.length > 0 || resultado.recebo.length > 0) && (
              <button className="botaolargo" onClick={() => copiar(gerarProposta(resultado), "Proposta copiada!")}
                style={{ background: T.green, color: "#fff" }}>
                Copiar proposta de troca
              </button>
            )}
            {resultado.avisos?.length > 0 && (
              <p style={{ fontSize: 12, color: T.cinza, marginTop: 8 }}>Avisos: {resultado.avisos.join(" · ")}</p>
            )}
          </div>
        )}
      </div>

      {confirmaRestauro && (
        <div role="dialog" aria-modal="true"
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 40, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div className="cartao" style={{ maxWidth: 400 }}>
            <h3 className="cond" style={{ margin: "0 0 8px", fontSize: 18, color: T.red }}>SUBSTITUIR COLEÇÃO?</h3>
            <p style={{ fontSize: 14, margin: "0 0 12px" }}>
              O backup colado vai <b>substituir tudo</b> que está marcado neste aparelho.
              Essa ação não pode ser desfeita.
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="botaolargo" style={{ background: "#eee", color: T.ink }} onClick={() => setConfirmaRestauro(null)}>Cancelar</button>
              <button className="botaolargo" style={{ background: T.red, color: "#fff" }}
                onClick={() => { aoRestaurar(confirmaRestauro.colecao); setConfirmaRestauro(null); setTextoAmigo(""); avisar("Coleção restaurada!"); }}>
                Substituir
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
