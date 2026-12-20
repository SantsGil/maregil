/* =============================================================================
   utils.js: utilitários compartilhados entre os módulos
   ============================================================================= */
export const root = document.documentElement;
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const animOff = () => root.classList.contains('no-anim');
export const contrastOn = () => root.getAttribute('data-contraste') === 'alto';
export const $ = (sel, ctx = document) => ctx.querySelector(sel);
export const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
export const pad = (n) => String(n).padStart(2, '0');
export const scrollBehavior = () => (animOff() ? 'auto' : 'smooth');

/* Preferências de acessibilidade guardadas no navegador (a falta de localStorage nunca quebra o site) */
export function store(k, v) { try { localStorage.setItem('gil-a11y-' + k, String(v)); } catch (e) { /* sem armazenamento */ } }
export function load(k) { try { return localStorage.getItem('gil-a11y-' + k); } catch (e) { return null; } }

/* Mensagem para leitores de tela na região de status do painel de Ajustes */
export function say(texto) {
  const st = document.getElementById('a11yStatus');
  if (!st) return;
  st.textContent = '';
  setTimeout(() => { st.textContent = texto; }, 40);
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'use', 'path', 'circle', 'rect', 'g', 'line', 'polyline', 'polygon', 'ellipse', 'text']);

/**
 * Cria um elemento de forma segura: atributos com setAttribute e filhos como nós de texto.
 * Nunca interpreta HTML, então texto vindo de data/*.json não vira código (prevenção de XSS).
 *   h('a', { href: url, class: 'btn' }, 'Abrir ', h('span', { 'aria-hidden': 'true' }, '↗'))
 */
export function h(tag, attrs, ...filhos) {
  const el = SVG_TAGS.has(tag) ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const f of filhos.flat()) {
    if (f === null || f === undefined || f === false) continue;
    el.append(f instanceof Node ? f : document.createTextNode(String(f)));
  }
  return el;
}

/* Ícone do arquivo de símbolos (assets/icons/competencias.svg) */
export function icone(id, cls) {
  return h('svg', { class: cls, 'aria-hidden': 'true', focusable: 'false' },
    h('use', { href: `assets/icons/competencias.svg#ic-${id}` }));
}

/* Texto com links vindo do JSON: uma string ou { partes: [texto, { href, texto }, ...] } */
export function textoRico(valor) {
  if (typeof valor === 'string') return [valor];
  return (valor.partes || []).map((p) => (typeof p === 'string' ? p : h('a', {
    href: p.href, target: '_blank', rel: 'noopener noreferrer',
  }, p.texto, h('span', { class: 'sr-only' }, ' (abre em nova aba)'))));
}

/* Prende o foco dentro de um diálogo enquanto ele estiver aberto (Tab e Shift + Tab) */
export function prendeFoco(container, evento) {
  if (evento.key !== 'Tab') return;
  const focaveis = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', container)
    .filter((el) => !el.disabled && !el.closest('[hidden]') && el.getClientRects().length);
  if (!focaveis.length) return;
  const primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
  const dentro = container.contains(document.activeElement);
  if (evento.shiftKey && (document.activeElement === primeiro || !dentro)) { evento.preventDefault(); ultimo.focus(); }
  else if (!evento.shiftKey && (document.activeElement === ultimo || !dentro)) { evento.preventDefault(); primeiro.focus(); }
}

/* Eventos internos: os módulos conversam sem depender uns dos outros
   (ex.: a telemetria escuta 'gil:evento' sem que a galeria saiba se ela existe) */
export function emite(nome, detalhe) { document.dispatchEvent(new CustomEvent(nome, { detail: detalhe })); }
export function rastreia(evento, params = {}) { emite('gil:evento', { evento, params }); }
