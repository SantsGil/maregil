/* =============================================================================
   cursor.js: temática do cursor (Future, RGB animado e Padrão do sistema)
   O cursor RGB é desenhado em SVG aqui mesmo, com a cor girando pelo arco-íris:
   substitui os 36 quadros PNG em Base64 (138 KB) da versão antiga.
   ============================================================================= */
import { root, animOff, say, $$ } from './utils.js';

const CONTORNO = '#0B0B0B';
/* formas 32 x 32: {d} é o desenho, [x, y] é o ponto ativo do cursor */
const FORMAS = {
  normal: [3, 2, (c) => `<path d="M3 2v22l6-6 4.5 10 4-1.8-4.5-9.8H21z" fill="${c}" stroke="${CONTORNO}" stroke-width="1.6" stroke-linejoin="round"/>`],
  link: [3, 2, (c, c2) => `<path d="M3 2v22l6-6 4.5 10 4-1.8-4.5-9.8H21z" fill="${c}" stroke="${CONTORNO}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="25" r="5" fill="${c2}" stroke="${CONTORNO}" stroke-width="1.4"/>`],
  text: [16, 16, (c) => `<path d="M11 4h10M11 28h10M16 4v24" stroke="${CONTORNO}" stroke-width="4.4" stroke-linecap="round"/><path d="M11 4h10M11 28h10M16 4v24" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`],
  mira: [16, 16, (c, c2, sinal) => `<circle cx="16" cy="16" r="10" fill="none" stroke="${CONTORNO}" stroke-width="4.2"/><circle cx="16" cy="16" r="10" fill="none" stroke="${c}" stroke-width="2"/><path d="${sinal}" stroke="${c2}" stroke-width="2.4" stroke-linecap="round"/>`],
  mover: [16, 16, (c) => `<path d="M16 2l5 6h-3.5v6.5H24V11l6 5-6 5v-3.5h-6.5V24H21l-5 6-5-6h3.5v-6.5H8V21l-6-5 6-5v3.5h6.5V8H11z" fill="${c}" stroke="${CONTORNO}" stroke-width="1.4" stroke-linejoin="round"/>`],
  proibido: [16, 16, (c) => `<circle cx="16" cy="16" r="11" fill="none" stroke="${CONTORNO}" stroke-width="5"/><circle cx="16" cy="16" r="11" fill="none" stroke="${c}" stroke-width="2.6"/><path d="M8.5 23.5l15-15" stroke="${CONTORNO}" stroke-width="5"/><path d="M8.5 23.5l15-15" stroke="${c}" stroke-width="2.6"/>`],
  ajuda: [3, 2, (c, c2) => `<path d="M3 2v22l6-6 4.5 10 4-1.8-4.5-9.8H21z" fill="${c}" stroke="${CONTORNO}" stroke-width="1.6" stroke-linejoin="round"/><text x="22" y="30" font-family="monospace" font-size="13" font-weight="700" fill="${c2}" stroke="${CONTORNO}" stroke-width=".8">?</text>`],
};
/* variável CSS -> [forma, cursor padrão de reserva, sinal da mira] */
const VARIAVEIS = {
  '--cur-normal': ['normal', 'default'], '--cur-link': ['link', 'pointer'], '--cur-text': ['text', 'text'],
  '--cur-zoom-in': ['mira', 'zoom-in', 'M11.5 16h9M16 11.5v9'], '--cur-zoom-out': ['mira', 'zoom-out', 'M11.5 16h9'],
  '--cur-left': ['mover', 'pointer'], '--cur-right': ['mover', 'pointer'], '--cur-up': ['mover', 'pointer'],
  '--cur-not-allowed': ['proibido', 'not-allowed'], '--cur-help': ['ajuda', 'help'], '--cur-move': ['mover', 'move'],
};

function quadro(matiz) {
  const c = `hsl(${matiz} 100% 58%)`, c2 = `hsl(${(matiz + 140) % 360} 100% 62%)`;
  for (const [variavel, [forma, reserva, sinal]] of Object.entries(VARIAVEIS)) {
    const [x, y, desenho] = FORMAS[forma];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${desenho(c, c2, sinal)}</svg>`;
    root.style.setProperty(variavel, `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}, ${reserva}`);
  }
}

export function initCursor() {
  const botoes = $$('.cursor-opt');
  let tema = 'future', raf = null, ultimo = 0, matiz = 0;
  const limpa = () => Object.keys(VARIAVEIS).forEach((v) => root.style.removeProperty(v));
  const para = () => { if (raf !== null) { cancelAnimationFrame(raf); raf = null; } };
  function passo(agora) {
    if (!(typeof agora === 'number' && isFinite(agora))) agora = performance.now();
    if (tema !== 'rgb') { para(); return; }
    if (animOff()) { quadro(0); para(); return; }
    if (agora - ultimo >= 50) { ultimo = agora; matiz = (matiz + 10) % 360; quadro(matiz); }
    raf = requestAnimationFrame(passo);
  }
  function aplica(novo, anunciar) {
    if (!['future', 'rgb', 'sistema'].includes(novo)) novo = 'future';
    tema = novo;
    root.setAttribute('data-cursor', novo);
    botoes.forEach((b) => b.setAttribute('aria-pressed', b.getAttribute('data-cursor-opt') === novo ? 'true' : 'false'));
    try { localStorage.setItem('gil-cursor-theme', novo); } catch (e) { /* sem armazenamento */ }
    para();
    if (novo === 'rgb') { quadro(0); if (!animOff()) { ultimo = performance.now(); raf = requestAnimationFrame(passo); } }
    else limpa();
    if (anunciar) say('Temática do cursor: ' + { future: 'Future Cursor', rgb: 'RGB Animado', sistema: 'Padrão do sistema' }[novo]);
  }
  botoes.forEach((b) => b.addEventListener('click', () => aplica(b.getAttribute('data-cursor-opt'), true)));
  document.addEventListener('gil:animacao', (e) => {
    if (tema !== 'rgb') return;
    if (e.detail.pausada) { para(); quadro(0); }
    else if (raf === null) { ultimo = performance.now(); raf = requestAnimationFrame(passo); }
  });
  let salvo = null;
  try { salvo = localStorage.getItem('gil-cursor-theme'); } catch (e) { /* sem armazenamento */ }
  aplica(salvo || 'future', false);
}
