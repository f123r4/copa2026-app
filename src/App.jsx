import { useEffect, useMemo, useRef, useState } from "react";
import { novaColecao, aplicar, estatisticas } from "./core/colecao.js";
import { observarUsuario, observarColecao, salvarNaNuvem, sair, nuvemConfigurada } from "./adaptadores/nuvem.js";
import { carregarColecao } from "./adaptadores/storage.js"; // só para migrar dados antigos
import { T, CSS_GLOBAL } from "./ui/estilo.js";
import Entrar from "./ui/Entrar.jsx";
import Album from "./ui/Album.jsx";
import Adicionar from "./ui/Adicionar.jsx";
import Troca from "./ui/Troca.jsx";
import Compartilhar from "./ui/Compartilhar.jsx";

export default function App() {
  const [usuario, setUsuario] = useState(undefined); // undefined = verificando
  const [colecao, setColecao] = useState(novaColecao());
  const [pronto, setPronto] = useState(false);
  const [aba, setAba] = useState("album");
  const [modoCorrigir, setModoCorrigir] = useState(false);
  const [toast, setToast] = useState("");
  const timerSalvar = useRef(null);
  const timerToast = useRef(null);
  const uidRef = useRef(null);

  // ── autenticação ──
  useEffect(() => {
    if (!nuvemConfigurada()) { setUsuario(null); return; }
    return observarUsuario(setUsuario);
  }, []);

  // ── assinatura do documento na nuvem ──
  useEffect(() => {
    if (!usuario) { setPronto(false); return; }
    uidRef.current = usuario.uid;
    setPronto(false);
    const parar = observarColecao(usuario.uid, async remota => {
      if (remota?.counts) {
        setColecao(remota);
      } else if (!pronto) {
        // primeira vez desta conta: migra dados locais antigos, se houver
        const antiga = await carregarColecao();
        if (antiga?.counts && Object.keys(antiga.counts).length) {
          setColecao(antiga);
          salvarNaNuvem(usuario.uid, antiga).catch(() => {});
          avisar("Coleção local migrada para sua conta!");
        } else {
          setColecao(novaColecao());
        }
      }
      setPronto(true);
    });
    return parar;
  }, [usuario?.uid]);

  // ── gravação com debounce (Firestore; cache do SDK cobre quedas de rede) ──
  useEffect(() => {
    if (!pronto || !uidRef.current) return;
    clearTimeout(timerSalvar.current);
    timerSalvar.current = setTimeout(() => {
      salvarNaNuvem(uidRef.current, colecao)
        .catch(() => avisar("Sem conexão — vou salvar quando a rede voltar."));
    }, 500);
    return () => clearTimeout(timerSalvar.current);
  }, [colecao, pronto]);

  const avisar = msg => {
    setToast(msg);
    clearTimeout(timerToast.current);
    timerToast.current = setTimeout(() => setToast(""), 2200);
  };

  const tocar = (code, n) => {
    setColecao(prev => {
      const k = `${code}-${n}`;
      const atual = prev.counts[k] || 0;
      const novo = modoCorrigir ? Math.max(0, atual - 1) : atual + 1;
      const counts = { ...prev.counts };
      if (novo === 0) delete counts[k]; else counts[k] = novo;
      return { ...prev, counts, updatedAt: new Date().toISOString() };
    });
  };

  const aplicarOps = ops => setColecao(prev => aplicar(prev, ops).colecao);
  const st = useMemo(() => estatisticas(colecao), [colecao]);

  // ── telas de espera e login ──
  if (usuario === undefined) {
    return (
      <div style={{ minHeight: "100vh", background: T.paper, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <style>{CSS_GLOBAL}</style>
        <p style={{ color: T.cinza }}>Verificando login…</p>
      </div>
    );
  }
  if (!usuario) {
    return (
      <div style={{ minHeight: "100vh", background: T.paper }}>
        <style>{CSS_GLOBAL}</style>
        <Entrar />
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: T.paper }}>
      <style>{CSS_GLOBAL}</style>

      <header style={{ position: "sticky", top: 0, zIndex: 20, background: `linear-gradient(180deg, ${T.pitchDeep}, ${T.pitch})`, color: T.paper, padding: "14px 16px 12px", boxShadow: "0 2px 10px rgba(0,0,0,.25)" }}>
        <div className="cond" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: ".04em" }}>MEU ÁLBUM · COPA 2026</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: T.goldSoft }}>{st.pct}%</div>
            <button onClick={() => sair()} title={`Sair (${usuario.nome || ""})`}
              style={{ border: "none", background: "rgba(255,255,255,.14)", color: T.paper, borderRadius: 999, padding: "4px 10px", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>
              sair
            </button>
          </div>
        </div>
        <div style={{ height: 8, background: "rgba(255,255,255,.15)", borderRadius: 4, margin: "8px 0 6px", overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${st.pct}%`, background: `linear-gradient(90deg, ${T.gold}, ${T.goldSoft})`, borderRadius: 4, transition: "width .3s" }} />
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 13 }}>
          <span><b>{st.coladas}</b>/{st.total} coladas</span>
          <span style={{ opacity: .85 }}>faltam <b>{st.faltantes}</b></span>
          <span style={{ color: "#FFB4A8" }}>repetidas <b>{st.repetidas}</b></span>
        </div>
      </header>

      {!pronto && <p style={{ textAlign: "center", color: T.cinza, padding: 24 }}>Carregando sua coleção…</p>}
      {pronto && aba === "album" && (
        <Album colecao={colecao} aoTocar={tocar} modoCorrigir={modoCorrigir} setModoCorrigir={setModoCorrigir} />
      )}
      {pronto && aba === "adicionar" && (
        <Adicionar colecao={colecao} aoAplicar={aplicarOps} avisar={avisar} />
      )}
      {pronto && aba === "troca" && (
        <Troca colecao={colecao} aoRestaurar={c => setColecao({ ...c, updatedAt: new Date().toISOString() })} avisar={avisar} />
      )}
      {pronto && aba === "resumo" && (
        <Compartilhar colecao={colecao} avisar={avisar} />
      )}

      {toast && (
        <div role="status" style={{ position: "fixed", bottom: 74, left: "50%", transform: "translateX(-50%)", background: T.ink, color: T.paper, padding: "10px 18px", borderRadius: 999, zIndex: 50, fontWeight: 600, fontSize: 14, maxWidth: "88vw" }}>
          {toast}
        </div>
      )}

      <nav style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 30, background: "#fff", borderTop: `1px solid ${T.line}`, display: "flex", paddingBottom: "env(safe-area-inset-bottom)" }}>
        {[["album", "📖", "Álbum"], ["adicionar", "➕", "Adicionar"], ["troca", "🤝", "Troca"], ["resumo", "📤", "Resumo"]].map(([id, icone, rotulo]) => (
          <button key={id} onClick={() => setAba(id)}
            style={{ flex: 1, padding: "10px 0 8px", border: "none", background: "transparent", cursor: "pointer", color: aba === id ? T.pitch : "#8a8471", fontWeight: aba === id ? 800 : 600, fontSize: 12 }}>
            <div style={{ fontSize: 20 }}>{icone}</div>
            {rotulo}
          </button>
        ))}
      </nav>
    </div>
  );
}
