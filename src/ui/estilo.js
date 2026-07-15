// ui/estilo.js — tokens de design (mesma identidade do protótipo)
export const T = {
  pitch: "#0B3D25",
  pitchDeep: "#072A19",
  paper: "#F5F1E6",
  line: "#D8D2C0",
  ink: "#20211C",
  gold: "#C9A227",
  goldSoft: "#F0DFA6",
  red: "#CE3B2C",
  green: "#1E7A46",
  cinza: "#6d675a",
};

export const CSS_GLOBAL = `
  @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;600;700&display=swap');
  * { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
  html, body { margin: 0; background: ${T.paper}; }
  body { font-family: 'Barlow', system-ui, sans-serif; color: ${T.ink}; }
  .cond { font-family: 'Barlow Condensed', 'Arial Narrow', sans-serif; }
  button { font-family: inherit; }
  .cell { width: 100%; aspect-ratio: 1; border-radius: 6px; display: flex; align-items: center;
          justify-content: center; font-weight: 800; font-size: 15px; position: relative;
          cursor: pointer; user-select: none; transition: transform .06s ease; border: none; }
  .cell:active { transform: scale(.9); }
  .cell:focus-visible { outline: 3px solid ${T.gold}; outline-offset: 2px; }
  .miss { background: transparent; color: #9a937e; border: 2px dashed ${T.line}; }
  .have { background: ${T.green}; color: #fff; box-shadow: inset 0 -2px 0 rgba(0,0,0,.18); }
  .foilhave { background: linear-gradient(135deg, #E8CE72, ${T.gold} 55%, #A87F14); color: #3d2e00; }
  .foilmiss { border: 2px dashed ${T.goldSoft}; color: #b39a49; background: transparent; }
  .badge { position: absolute; top: -6px; right: -6px; background: ${T.red}; color: #fff;
           font-size: 10px; min-width: 18px; height: 18px; border-radius: 9px; display: flex;
           align-items: center; justify-content: center; padding: 0 4px; font-weight: 800;
           box-shadow: 0 1px 2px rgba(0,0,0,.3); }
  .chip { border: none; padding: 6px 12px; border-radius: 999px; font-weight: 800; cursor: pointer; font-size: 13px; }
  .campobusca { width: 100%; font-family: inherit; font-size: 15px; padding: 10px 36px 10px 14px;
                border: 1px solid ${T.line}; border-radius: 999px; background: #fff; color: ${T.ink}; }
  .campobusca:focus-visible { outline: 3px solid ${T.gold}; outline-offset: 1px; }
  .campobusca::-webkit-search-cancel-button { display: none; }
  .cartao { background: #fff; border: 1px solid ${T.line}; border-radius: 12px; padding: 14px; }
  .areatexto { width: 100%; font-size: 13px; font-family: ui-monospace, monospace;
               border: 1px solid ${T.line}; border-radius: 8px; padding: 8px; resize: vertical; }
  .botaolargo { width: 100%; padding: 12px; border: none; border-radius: 999px;
                font-weight: 800; font-size: 15px; cursor: pointer; }
  @media (prefers-reduced-motion: reduce) { .cell { transition: none; } }
`;
