/* =============================================================================
   universo.js: painel lateral "Universo Cultural, Gostos & Desejos"
   (abas com setas, Home e End; carrossel de personagens; foco preso; Esc fecha)
   ============================================================================= */
import { $, $$, scrollBehavior, prendeFoco } from './utils.js';

export function initUniverso() {
  const painel = document.getElementById('universoPainel');
  const abrir = document.getElementById('universoAbrir');
  if (!painel || !abrir) return;
  const caixa = $('.universo-caixa', painel);
  const lightbox = document.getElementById('photoLightbox');
  let ultimoFoco = null;

  const deck = document.getElementById('universoDeck');
  const ant = document.getElementById('universoAnt'), prox = document.getElementById('universoProx');
  const cont = document.getElementById('universoCont');
  const passo = () => { const li = deck && $('li', deck); return li ? li.getBoundingClientRect().width + 14 : 280; };
  function atualizaContador() {
    if (!deck) return;
    const total = deck.children.length;
    const fim = deck.scrollLeft + deck.clientWidth >= deck.scrollWidth - 4;
    const i = fim ? total - 1 : Math.min(total - 1, Math.round(deck.scrollLeft / passo()));
    cont.textContent = (i + 1) + ' / ' + total;
    ant.disabled = deck.scrollLeft <= 2;
    prox.disabled = fim;
  }

  function abre() {
    ultimoFoco = document.activeElement;
    painel.hidden = false;
    document.body.classList.add('universo-aberto');
    abrir.setAttribute('aria-expanded', 'true');
    const fechar = $('.universo-fechar', caixa);
    if (fechar) fechar.focus();
    atualizaContador();
  }
  function fecha() {
    painel.hidden = true;
    document.body.classList.remove('universo-aberto');
    abrir.setAttribute('aria-expanded', 'false');
    (ultimoFoco && ultimoFoco.focus ? ultimoFoco : abrir).focus({ preventScroll: true });
  }
  abrir.addEventListener('click', abre);
  $$('[data-universo-fechar]', painel).forEach((el) => el.addEventListener('click', fecha));
  /* fase de captura: com uma foto ampliada aberta, Esc fecha só a foto */
  document.addEventListener('keydown', (e) => {
    if (painel.hidden || (lightbox && !lightbox.hidden)) return;
    if (e.key === 'Escape') { e.preventDefault(); fecha(); return; }
    prendeFoco(caixa, e);
  }, true);

  const abas = $$('[role="tab"]', painel);
  function ativa(aba, foco) {
    abas.forEach((a) => {
      const on = a === aba;
      a.setAttribute('aria-selected', on ? 'true' : 'false');
      a.tabIndex = on ? 0 : -1;
      const p = document.getElementById(a.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
    if (foco) aba.focus();
    aba.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const corpo = $('.universo-corpo', caixa);
    if (corpo) corpo.scrollTop = 0;
    atualizaContador();
  }
  abas.forEach((a, i) => {
    a.addEventListener('click', () => ativa(a, false));
    a.addEventListener('keydown', (e) => {
      const n = { ArrowRight: abas[(i + 1) % abas.length], ArrowLeft: abas[(i - 1 + abas.length) % abas.length],
        Home: abas[0], End: abas[abas.length - 1] }[e.key];
      if (n) { e.preventDefault(); ativa(n, true); }
    });
  });

  if (deck) {
    ant.addEventListener('click', () => deck.scrollBy({ left: -passo(), behavior: scrollBehavior() }));
    prox.addEventListener('click', () => deck.scrollBy({ left: passo(), behavior: scrollBehavior() }));
    let t = 0;
    deck.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(atualizaContador, 80); }, { passive: true });
    window.addEventListener('resize', atualizaContador, { passive: true });
  }

  /* cartões dos personagens inclinam seguindo o cursor */
  if (matchMedia('(hover: hover)').matches) {
    $$('.avatar-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (document.documentElement.classList.contains('no-anim')) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--rx', ((0.5 - py) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--gx', (px * 100).toFixed(0) + '%');
        card.style.setProperty('--gy', (py * 100).toFixed(0) + '%');
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
    });
  }
}
