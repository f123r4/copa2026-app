import { useState } from "react";
import { T } from "./estilo.js";
import { entrarComEmail, criarConta, recuperarSenha, entrarComGoogle, nuvemConfigurada } from "../adaptadores/nuvem.js";

export default function Entrar() {
  const [modo, setModo] = useState("entrar"); // entrar | criar
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [carregando, setCarregando] = useState(false);
  const ok = nuvemConfigurada();

  const executar = async fn => {
    setErro(""); setAviso(""); setCarregando(true);
    try { await fn(); } catch (e) { setErro(e.message); } finally { setCarregando(false); }
  };

  const enviar = () => {
    if (!email || !senha) { setErro("Preencha e-mail e senha."); return; }
    executar(() => (modo === "entrar" ? entrarComEmail(email, senha) : criarConta(email, senha)));
  };

  const esqueci = () => {
    if (!email) { setErro("Digite seu e-mail acima para receber o link de recuperação."); return; }
    executar(async () => {
      await recuperarSenha(email);
      setAviso("Enviado! Verifique seu e-mail para redefinir a senha.");
    });
  };

  const campo = {
    width: "100%", padding: "12px", fontSize: 15, border: `1px solid ${T.line}`,
    borderRadius: 8, marginBottom: 8, fontFamily: "inherit", background: "#fff",
  };

  return (
    <main style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="cartao" style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 44, marginBottom: 4 }}>⚽</div>
          <h1 className="cond" style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 800, color: T.pitch }}>
            MEU ÁLBUM · COPA 2026
          </h1>
        </div>

        {!ok ? (
          <p style={{ fontSize: 14, color: T.cinza, lineHeight: 1.6 }}>
            <b>Falta configurar o Firebase.</b> Abra <code>src/firebase-config.js</code> e
            siga as instruções (criar projeto, colar a config, habilitar os métodos de
            login e publicar as regras do <code>firestore.rules</code>).
          </p>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, margin: "4px 0 14px" }}>
              {[["entrar", "Entrar"], ["criar", "Criar conta"]].map(([v, r]) => (
                <button key={v} className="chip" onClick={() => { setModo(v); setErro(""); setAviso(""); }}
                  style={{ flex: 1, padding: "8px 0", background: modo === v ? T.pitch : "#fff", color: modo === v ? "#fff" : T.ink, border: `1px solid ${T.line}` }}>
                  {r}
                </button>
              ))}
            </div>

            <input style={campo} type="email" placeholder="seu e-mail" value={email}
              onChange={e => setEmail(e.target.value)} autoComplete="email" inputMode="email" />
            <input style={campo} type="password" placeholder={modo === "criar" ? "crie uma senha (mín. 6)" : "sua senha"}
              value={senha} onChange={e => setSenha(e.target.value)}
              autoComplete={modo === "criar" ? "new-password" : "current-password"}
              onKeyDown={e => e.key === "Enter" && enviar()} />

            <button className="botaolargo" onClick={enviar} disabled={carregando}
              style={{ background: T.pitch, color: "#fff" }}>
              {carregando ? "Aguarde…" : modo === "entrar" ? "Entrar" : "Criar conta"}
            </button>

            {modo === "entrar" && (
              <button onClick={esqueci} disabled={carregando}
                style={{ border: "none", background: "none", color: T.cinza, fontSize: 13, marginTop: 10, cursor: "pointer", width: "100%", textDecoration: "underline" }}>
                Esqueci minha senha
              </button>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "14px 0" }}>
              <div style={{ flex: 1, height: 1, background: T.line }} />
              <span style={{ fontSize: 12, color: T.cinza }}>ou</span>
              <div style={{ flex: 1, height: 1, background: T.line }} />
            </div>
            <button className="botaolargo" onClick={() => executar(entrarComGoogle)} disabled={carregando}
              style={{ background: "#fff", color: T.ink, border: `1px solid ${T.line}` }}>
              Entrar com Google
            </button>

            {erro && <p style={{ color: T.red, fontSize: 13, marginTop: 10, textAlign: "center" }}>{erro}</p>}
            {aviso && <p style={{ color: T.green, fontSize: 13, marginTop: 10, textAlign: "center" }}>{aviso}</p>}
            <p style={{ fontSize: 12, color: T.cinza, marginTop: 14, textAlign: "center", lineHeight: 1.5 }}>
              Sua coleção fica na sua conta, acessível só por você, em qualquer aparelho.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
