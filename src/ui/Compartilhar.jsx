import { useMemo, useState } from "react";
import { resumo, serializar } from "../core/troca.js";
import { bandeira } from "./bandeiras.js";
import { T } from "./estilo.js";

export default function Compartilhar({ colecao, avisar }) {
  const r = useMemo(() => resumo(colecao), [colecao]);
  const [gerando, setGerando] = useState(false);

  const compartilharImagem = async () => {
    setGerando(true);
    try {
      const blob = await gerarCartao(r);
      const file = new File([blob], "album-copa2026.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: "Meu Álbum · Copa 2026" });
      } else {
        // desktop sem Web Share: baixa o PNG para anexar onde quiser
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = "album-copa2026.png"; a.click();
        URL.revokeObjectURL(url);
        avisar("Imagem baixada — envie pelo app que preferir.");
      }
    } catch (e) {
      if (e?.name !== "AbortError") avisar("Não consegui gerar a imagem.");
    } finally {
      setGerando(false);
    }
  };

  const compartilharTexto = async () => {
    const texto = serializar(colecao);
    try {
      if (navigator.share) await navigator.share({ text: texto });
      else { await navigator.clipboard.writeText(texto); avisar("Texto copiado!"); }
    } catch (e) {
      if (e?.name !== "AbortError") avisar("Não consegui compartilhar.");
    }
  };

  return (
    <main style={{ padding: "14px 14px 90px", maxWidth: 560, margin: "0 auto" }}>
      <Painel titulo="FIGURINHAS FALTANDO" total={r.st.faltantes} itens={r.faltando} cor={T.red}
        vazio="nenhuma — álbum completo! 🎉" />
      <Painel titulo="FIGURINHAS REPETIDAS" total={r.st.repetidas} itens={r.repetidas} cor={T.green}
        vazio="nenhuma repetida no momento." />

      <div className="cartao">
        <h2 className="cond" style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: T.pitch }}>
          COMPARTILHAR ÁLBUM
        </h2>
        <p style={{ fontSize: 13, color: T.cinza, margin: "0 0 10px" }}>
          A imagem abre o menu do celular (WhatsApp, Instagram, Facebook…).
          O texto é a lista de sempre, que o app dos amigos consegue ler.
        </p>
        <button className="botaolargo" onClick={compartilharImagem} disabled={gerando}
          style={{ background: T.pitch, color: "#fff", opacity: gerando ? .6 : 1 }}>
          {gerando ? "Gerando imagem…" : "📤 Compartilhar como imagem"}
        </button>
        <button className="botaolargo" onClick={compartilharTexto}
          style={{ marginTop: 8, background: T.gold, color: "#3d2e00" }}>
          Compartilhar como texto
        </button>
      </div>
    </main>
  );
}

function Painel({ titulo, total, itens, cor, vazio }) {
  return (
    <div className="cartao" style={{ marginBottom: 12 }}>
      <h2 className="cond" style={{ margin: "0 0 10px", fontSize: 18, fontWeight: 800, color: cor }}>
        {titulo} ({total})
      </h2>
      {itens.length === 0
        ? <p style={{ fontSize: 13, color: T.cinza, margin: 0 }}>{vazio}</p>
        : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {itens.map(({ code, itens: nums }) => (
              <span key={code} style={{
                background: T.paper, border: `1px solid ${T.line}`, borderRadius: 8,
                padding: "5px 9px", fontSize: 13, lineHeight: 1.4,
              }}>
                {bandeira(code)} <b>{code}</b> {nums}
              </span>
            ))}
          </div>
        )}
    </div>
  );
}

// ── cartão PNG (1080px de largura, altura conforme o conteúdo) ──
const W = 1080, M = 40, PADP = 28, RAIO = 24;
const CHIP_H = 58, CHIP_PAD = 16, GAP = 12;
const FONTE_CHIP = '600 27px Barlow, system-ui, sans-serif';

export async function gerarCartao({ st, faltando, repetidas }) {
  try {
    await document.fonts.load('800 44px "Barlow Condensed"');
    await document.fonts.load(FONTE_CHIP);
  } catch { /* segue com a fonte do sistema */ }

  const medidor = document.createElement("canvas").getContext("2d");
  const larguraUtil = W - 2 * M - 2 * PADP;

  // distribui os chips em linhas, truncando texto que não cabe numa linha
  const montar = lista => {
    medidor.font = FONTE_CHIP;
    let x = 0, linha = 0;
    const chips = [];
    for (const { code, itens } of lista) {
      let texto = `${bandeira(code)} ${code} ${itens}`;
      let w = medidor.measureText(texto).width + 2 * CHIP_PAD;
      while (w > larguraUtil && texto.length > 8) {
        texto = texto.slice(0, -2) + "…";
        w = medidor.measureText(texto).width + 2 * CHIP_PAD;
      }
      if (x > 0 && x + w > larguraUtil) { x = 0; linha++; }
      chips.push({ texto, x, linha, w });
      x += w + GAP;
    }
    const altura = lista.length ? (linha + 1) * (CHIP_H + GAP) - GAP : 44;
    return { chips, altura };
  };

  const fal = montar(faltando), rep = montar(repetidas);
  const alturaPainel = corpo => PADP + 52 + corpo + PADP;
  const HEADER = 236, RODAPE = 88, ENTRE = 24;
  const H = HEADER + ENTRE + alturaPainel(fal.altura) + ENTRE + alturaPainel(rep.altura) + RODAPE;

  const cnv = document.createElement("canvas");
  cnv.width = W; cnv.height = H;
  const ctx = cnv.getContext("2d");

  // fundo verde-gramado
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, T.pitchDeep); grad.addColorStop(1, T.pitch);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // ── cabeçalho ──
  ctx.fillStyle = T.paper;
  ctx.font = '800 52px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.textBaseline = "top";
  ctx.fillText("⚽ MEU ÁLBUM · COPA 2026", M, 44);

  ctx.fillStyle = "rgba(255,255,255,.2)";
  arred(ctx, M, 124, W - 2 * M, 16, 8);
  ctx.fill();
  ctx.fillStyle = T.gold;
  arred(ctx, M, 124, Math.max(16, (W - 2 * M) * st.pct / 100), 16, 8);
  ctx.fill();

  ctx.font = '600 30px Barlow, system-ui, sans-serif';
  ctx.fillStyle = T.paper;
  ctx.fillText(`${st.coladas}/${st.total} coladas (${st.pct}%)  ·  faltam ${st.faltantes}  ·  repetidas ${st.repetidas}`, M, 164);

  // ── painéis ──
  let y = HEADER + ENTRE;
  y = painel(ctx, y, `FIGURINHAS FALTANDO (${st.faltantes})`, fal, T.red, "nenhuma — álbum completo! 🎉");
  y += ENTRE;
  painel(ctx, y, `FIGURINHAS REPETIDAS (${st.repetidas})`, rep, T.green, "nenhuma repetida");

  // ── rodapé ──
  ctx.font = '600 26px Barlow, system-ui, sans-serif';
  ctx.fillStyle = "rgba(245,241,230,.75)";
  ctx.textAlign = "center";
  ctx.fillText("copa2026-filipe.vercel.app", W / 2, H - 62);
  ctx.textAlign = "left";

  return new Promise((res, rej) =>
    cnv.toBlob(b => b ? res(b) : rej(new Error("toBlob")), "image/png"));
}

function painel(ctx, y, titulo, { chips, altura }, cor, vazio) {
  const h = PADP + 52 + altura + PADP;
  ctx.fillStyle = "#fff";
  arred(ctx, M, y, W - 2 * M, h, RAIO);
  ctx.fill();

  ctx.fillStyle = cor;
  ctx.font = '800 38px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.fillText(titulo, M + PADP, y + PADP);

  const y0 = y + PADP + 52;
  if (!chips.length) {
    ctx.fillStyle = T.cinza;
    ctx.font = '600 28px Barlow, system-ui, sans-serif';
    ctx.fillText(vazio, M + PADP, y0 + 6);
    return y + h;
  }
  for (const c of chips) {
    const cx = M + PADP + c.x, cy = y0 + c.linha * (CHIP_H + GAP);
    ctx.fillStyle = T.paper;
    arred(ctx, cx, cy, c.w, CHIP_H, 12);
    ctx.fill();
    ctx.strokeStyle = T.line;
    ctx.lineWidth = 2;
    arred(ctx, cx, cy, c.w, CHIP_H, 12);
    ctx.stroke();
    ctx.fillStyle = T.ink;
    ctx.font = FONTE_CHIP;
    ctx.fillText(c.texto, cx + CHIP_PAD, cy + 15);
  }
  return y + h;
}

// roundRect com fallback para navegadores sem ctx.roundRect
function arred(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
