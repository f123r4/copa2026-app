# Meu Álbum · Copa 2026 — Vercel + Firebase

App pessoal de controle de figurinhas do Álbum Panini Copa 2026 (999 figurinhas:
as 980 oficiais + seleções clássicas FWC 9-13 + página Coca-Cola CC 1-14).
Coleção armazenada no **Firestore** (conta Google do dono); o cache local do
SDK segura quedas de rede e sobe as escritas pendentes quando a conexão volta.

## Configurar (uma vez, ~10 minutos)

**1. Firebase** — siga as instruções no topo de `src/firebase-config.js`:
criar projeto → registrar app Web → colar a config no arquivo → habilitar
login Google → criar Firestore → publicar as regras de `firestore.rules`.

**2. Vercel** — duas opções:
- *Com GitHub:* suba este projeto num repositório e importe em vercel.com/new
  (framework: Vite — detectado sozinho; build `npm run build`, saída `dist`).
- *Sem GitHub:* `npm i -g vercel` e rode `vercel` na pasta do projeto.

**3. Autorizar o domínio** — no console do Firebase: Authentication →
Settings → Authorized domains → adicione o domínio `*.vercel.app` gerado.

No celular: abra o link → "Adicionar à tela inicial". Login com Google e pronto:
a mesma coleção em qualquer aparelho.

## Estrutura
```
src/core/         módulos validados (35 testes) — catálogo, parser, coleção, troca
src/adaptadores/  nuvem.js (Auth + Firestore) · storage.js (só migração de dados antigos)
src/ui/           Entrar · Álbum · Adicionar · Troca · Confirmação
firestore.rules   regras de segurança (cada uid acessa só o próprio documento)
dist/             build pronto (recompile com sua config: npm run build)
```

## Comandos
```
npm install
npm run dev      # desenvolvimento local
npm run build    # gera dist/ para publicar
```

## Segurança e privacidade
- Documento único `colecoes/{uid}`; as regras negam qualquer outro acesso.
- A config do Firebase no código não é segredo; a proteção é regra + login.
- Nenhum analytics no app; uso observável pelo painel da Vercel.

## Roadmap
Fase 4 (ditado contínuo) e Fase 5 (OCR do verso) plugam no mesmo parser —
ver Arquitetura Geral v1.1 (§11 descreve o modelo de sincronização).
