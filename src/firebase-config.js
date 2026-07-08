// firebase-config.js — COLE AQUI a configuração do SEU projeto Firebase.
//
// Como obter (5 minutos, gratuito):
// 1. https://console.firebase.google.com → "Adicionar projeto" (ex.: copa2026)
//    — pode desativar o Google Analytics na criação.
// 2. No projeto: ícone </> (app Web) → registrar app → copie o objeto
//    firebaseConfig mostrado e substitua o de baixo.
// 3. Menu "Authentication" → "Sign-in method" → habilite "Email/Password"
//    (e "Google", se quiser manter o botão como alternativa).
// 4. Menu "Firestore Database" → "Criar banco de dados" → modo produção.
// 5. Aba "Regras" do Firestore → cole o conteúdo do arquivo firestore.rules
//    deste projeto → Publicar. (Sem isso, ninguém lê nem escreve nada.)
// 6. Depois do deploy na Vercel: Authentication → Settings → Authorized
//    domains → adicione o domínio *.vercel.app do seu app.
//
// Estes valores NÃO são segredos (são identificadores públicos do cliente);
// a proteção real são as regras do Firestore + o login.

export const firebaseConfig = {
  apiKey: "AIzaSyAH8VDT4iKGvNYIJntNaqbENBpdZzTu6t4",
  authDomain: "copa2026-filipe.firebaseapp.com",
  projectId: "copa2026-filipe",
  storageBucket: "copa2026-filipe.firebasestorage.app",
  messagingSenderId: "743850038651",
  appId: "1:743850038651:web:05f8db27ef08a2935f19de",
};

export const configurado = () => firebaseConfig.apiKey !== "COLE_AQUI";
