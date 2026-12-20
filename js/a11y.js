/* =============================================================================
   a11y.js: tamanho do texto, alto contraste, pausa de animações e cor de fundo
   As escolhas ficam salvas no navegador e são reaplicadas na próxima visita.
   ============================================================================= */
import { root, reducedMotion, store, load, say, emite, rastreia, $$ } from './utils.js';

const TAMANHOS = [100, 112.5, 125, 150];
const TEMAS = { agua: 'Água', caatinga: 'Caatinga', terra: 'Terra', palha: 'Palha' };
/* cor da barra do navegador no celular, igual ao fundo de cada tema */
const COR_BARRA = { agua: '#16364B', caatinga: '#2B3615', terra: '#3F1F0F', palha: '#EDE7D9' };

let tamanho = 0;

export function aplicaAnimacao(pausada, anunciar) {
  const btn = document.getElementById('animBtn');
  root.classList.toggle('no-anim', pausada);
  if (btn) btn.setAttribute('aria-pressed', pausada ? 'true' : 'false');
  store('anim', pausada ? 1 : 0);
  if (anunciar) say(pausada ? 'Animações pausadas' : 'Animações ativadas');
  emite('gil:animacao', { pausada });
}

export function aplicaTema(chave, anunciar) {
  if (!TEMAS[chave]) chave = 'agua';
  const b = document.body;
  b.classList.remove('theme-agua', 'theme-caatinga', 'theme-terra', 'theme-palha');
  b.classList.add('theme-' + chave);
  b.setAttribute('data-tema', chave);
  $$('.theme-btn').forEach((btn) => btn.setAttribute('aria-pressed', btn.getAttribute('data-theme') === chave ? 'true' : 'false'));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', root.getAttribute('data-contraste') === 'alto' ? '#000000' : COR_BARRA[chave]);
  try { localStorage.setItem('gil-tema', chave); } catch (e) { /* sem armazenamento */ }
  if (anunciar) {
    say('Cor de fundo: ' + TEMAS[chave] + '.');
    rastreia('theme_change', { theme: chave });
  }
}

export function initA11y() {
  const menos = document.getElementById('fontDown'), mais = document.getElementById('fontUp');
  const contraste = document.getElementById('contrastBtn'), anim = document.getElementById('animBtn');

  function aplicaTamanho(anunciar) {
    root.style.fontSize = TAMANHOS[tamanho] + '%';
    menos.disabled = tamanho === 0;
    mais.disabled = tamanho === TAMANHOS.length - 1;
    store('size', tamanho);
    if (anunciar) say('Tamanho do texto: ' + TAMANHOS[tamanho] + '%');
  }
  function aplicaContraste(ligado, anunciar) {
    if (ligado) root.setAttribute('data-contraste', 'alto'); else root.removeAttribute('data-contraste');
    contraste.setAttribute('aria-pressed', ligado ? 'true' : 'false');
    store('contrast', ligado ? 1 : 0);
    aplicaTema(document.body.getAttribute('data-tema'), false); // a barra do navegador acompanha o contraste
    if (anunciar) say(ligado ? 'Alto contraste ativado' : 'Alto contraste desativado');
  }

  menos.addEventListener('click', () => { if (tamanho > 0) { tamanho--; aplicaTamanho(true); } });
  mais.addEventListener('click', () => { if (tamanho < TAMANHOS.length - 1) { tamanho++; aplicaTamanho(true); } });
  contraste.addEventListener('click', () => aplicaContraste(contraste.getAttribute('aria-pressed') !== 'true', true));
  anim.addEventListener('click', () => aplicaAnimacao(anim.getAttribute('aria-pressed') !== 'true', true));
  $$('.theme-btn').forEach((btn) => btn.addEventListener('click', () => aplicaTema(btn.getAttribute('data-theme'), true)));

  /* restaura as preferências salvas */
  const salvo = parseInt(load('size'), 10);
  if (!isNaN(salvo) && salvo >= 0 && salvo < TAMANHOS.length) tamanho = salvo;
  aplicaTamanho(false);
  aplicaContraste(load('contrast') === '1', false);
  const animSalva = load('anim');
  aplicaAnimacao(animSalva === null ? reducedMotion : animSalva === '1', false);
  aplicaTema(document.body.getAttribute('data-tema') || 'agua', false);
}
