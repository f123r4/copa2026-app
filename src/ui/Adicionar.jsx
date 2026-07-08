import { useState } from "react";
import { parse } from "../core/parser.js";
import { aplicar } from "../core/colecao.js";
import { T } from "./estilo.js";
import Confirmacao from "./Confirmacao.jsx";

export default function Adicionar({ colecao, aoAplicar, avisar }) {
  const [texto, setTexto] = useState("");
  const [pendente, setPendente] = useState(null); // { ops, avisos, mudancas }

  const interpretar = () => {
    if (!texto.trim()) return;
    const { ops, avisos } = parse(texto, { origem: "texto" });
    const { mudancas } = aplicar(colecao, ops); // dry-run: só para o diff
    setPendente({ ops, avisos, mudancas });
  };

  const confirmar = () => {
    aoAplicar(pendente.ops);
    const n = pendente.mudancas.filter(m => m.antes !== m.depois).length;
    avisar(`${n} figurinha${n === 1 ? "" : "s"} atualizada${n === 1 ? "" : "s"}!`);
    setPendente(null);
    setTexto("");
  };

  return (
    <main style={{ padding: "14px 14px 90px", maxWidth: 560, margin: "0 auto" }}>
      <div className="cartao">
        <h2 className="cond" style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: T.pitch }}>
          ADICIONAR EM LOTE
        </h2>
        <p style={{ fontSize: 13, color: T.cinza, margin: "0 0 10px" }}>
          Digite ou <b>use o microfone do teclado</b> para ditar. Nada é gravado sem a sua confirmação.
        </p>
        <textarea className="areatexto" rows={5} value={texto} onChange={e => setTexto(e.target.value)}
          placeholder={"Exemplos:\nBRA 3 7 12\nalemanha completo menos 5 9\nARG 7x2 (repetidas)\nremover BRA 7"} />
        <button className="botaolargo" onClick={interpretar}
          style={{ marginTop: 10, background: T.pitch, color: "#fff" }}>
          Interpretar
        </button>
      </div>

      <div className="cartao" style={{ marginTop: 12 }}>
        <h3 className="cond" style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 800, color: T.pitch }}>O QUE O APP ENTENDE</h3>
        <p style={{ fontSize: 13, color: T.cinza, margin: 0, lineHeight: 1.6 }}>
          Números soltos ("BRA 3 7"), intervalos ("3 a 8"), seleção completa com exceções
          ("brasil completo menos 5 9"), o inverso ("POR falta 1 20"), repetidas explícitas
          ("7x2" = tenho + 2 repetidas) e remoção ("remover BRA 7"). Nomes em português
          funcionam: holanda, eua, coreia, costa do marfim…
        </p>
      </div>

      <div className="cartao" style={{ marginTop: 12, borderStyle: "dashed" }}>
        <h3 className="cond" style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800, color: T.cinza }}>EM BREVE</h3>
        <p style={{ fontSize: 13, color: T.cinza, margin: 0 }}>
          🎙️ Ditado contínuo dentro do app · 📷 Foto do verso das repetidas (OCR no aparelho).
          Enquanto isso, o ditado do teclado do celular já preenche o campo acima.
        </p>
      </div>

      {pendente && (
        <Confirmacao
          mudancas={pendente.mudancas}
          avisos={pendente.avisos}
          aoConfirmar={confirmar}
          aoEditar={() => setPendente(null)}
          aoCancelar={() => { setPendente(null); setTexto(""); }}
        />
      )}
    </main>
  );
}
