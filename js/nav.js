/* =============================================================================
   nav.js: cabeçalho (menu no nome, atalhos eMAG, painel de Ajustes, "Ver só arte"),
   controles da abertura, seção atual no menu, revelação das seções e voltar ao topo
   ============================================================================= */
import { $, $$, animOff, contrastOn, scrollBehavior, say, emite, rastreia } from './utils.js';

function initAbertura(intro) {
  const pular = document.getElementById('btnSkipIntro');
  const rever = document.getElementById('btnReplayIntro');
  if (!intro) return;
  const ativa = () => document.body.classList.contains('intro-active');
  if (pular) pular.addEventListener('click', () => { intro.finish(false); rastreia('intro_action', { action: 'skip' }); });
  document.addEventListener('keydown', (e) => {
    if (!ativa() || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
    intro.finish(false);
  }, true);
  window.addEventListener('wheel', () => { if (ativa()) intro.finish(false); }, { passive: true });
  window.addEventListener('touchmove', () => { if (ativa()) intro.finish(false); }, { passive: true });
  if (rever) rever.addEventListener('click', () => {
    if (animOff() || contrastOn()) {
      say('A abertura fica desligada enquanto as animações estão pausadas ou o alto contraste está ativo.');
      return;
    }
    intro.start();
    rastreia('intro_action', { action: 'replay' });
    if (pular) setTimeout(() => pular.focus({ preventScroll: true }), 50);
  });
}

function initSoArte() {
  const btn = document.getElementById('btnArtOnly');
  const rotulo = document.getElementById('artOnlyLabel');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const on = document.body.classList.toggle('art-only-mode');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    /* conteúdo esmaecido sai do alcance do teclado e do leitor de tela */
    ['main', '.footer', '.up'].forEach((q) => { const el = $(q); if (el) el.inert = on; });
    if (rotulo) rotulo.textContent = on ? 'Mostrar conteúdo' : 'Ver só arte';
    say(on ? 'Conteúdo esmaecido. Modo só arte ativado.' : 'Conteúdo visível novamente.');
  });
}

function initPainelAjustes() {
  const btn = document.getElementById('btnA11y');
  const painel = document.getElementById('a11yPanel');
  if (!btn || !painel) return;
  function abre(aberto, focaBotao) {
    painel.hidden = !aberto;
    btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    if (aberto) { const primeiro = $('button', painel); if (primeiro) primeiro.focus(); }
    else if (focaBotao) btn.focus();
  }
  btn.addEventListener('click', () => abre(painel.hidden, false));
  $$('a, [data-fecha-ajustes]', painel).forEach((a) => a.addEventListener('click', () => abre(false, false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) abre(false, true); });
  document.addEventListener('pointerdown', (e) => {
    if (!painel.hidden && !painel.contains(e.target) && !btn.contains(e.target)) abre(false, false);
  });
}

function initMenuNome() {
  const nav = document.getElementById('brandNav');
  const btn = document.getElementById('brandMenuBtn');
  const menu = document.getElementById('brandMenu');
  if (!nav || !btn || !menu) return;
  let fixo = false, timer = 0;
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  function abre(aberto, focaBotao) {
    clearTimeout(timer);
    nav.classList.toggle('is-open', aberto);
    btn.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    if (!aberto) { fixo = false; if (focaBotao) btn.focus(); }
  }
  nav.addEventListener('mouseenter', () => { if (hover.matches) abre(true, false); });
  nav.addEventListener('mouseleave', () => {
    if (!hover.matches || fixo) return;
    timer = setTimeout(() => abre(false, false), 220);
  });
  btn.addEventListener('click', () => {
    const aberto = nav.classList.contains('is-open');
    if (aberto && (fixo || !hover.matches)) { abre(false, false); return; }
    fixo = true; abre(true, false);
    const atual = $('.nav-pill.active', menu) || $('.nav-pill', menu);
    if (atual && !hover.matches) atual.focus({ preventScroll: true });
  });
  $$('.nav-pill', menu).forEach((a) => a.addEventListener('click', () => { abre(false, false); a.blur(); }));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) abre(false, nav.contains(document.activeElement));
  });
  document.addEventListener('pointerdown', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) abre(false, false); });
  nav.addEventListener('focusout', (e) => {
    if (!nav.contains(e.relatedTarget) && nav.classList.contains('is-open') && document.hasFocus()) abre(false, false);
  });

  /* Atalhos do padrão eMAG: Alt + 1 conteúdo, Alt + 2 menu, Alt + 4 rodapé */
  document.addEventListener('keydown', (ev) => {
    if (!ev.altKey || ev.metaKey) return;
    const alvo = { Digit1: 'conteudo', Numpad1: 'conteudo', Digit2: 'menu', Numpad2: 'menu', Digit4: 'fim', Numpad4: 'fim' }[ev.code];
    if (!alvo) return;
    ev.preventDefault();
    if (alvo === 'menu') { btn.focus(); return; }
    const el = document.getElementById(alvo);
    if (!el) return;
    el.scrollIntoView({ behavior: scrollBehavior() });
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, '', '#' + alvo);
  });
  const pularMenu = document.getElementById('skipMenu');
  if (pularMenu) pularMenu.addEventListener('click', (ev) => { ev.preventDefault(); btn.focus(); });

  /* o nome mostra a seção em que a pessoa está */
  const caixa = $('.brand-current', nav);
  const num = document.getElementById('brandCurrentNum');
  const nome = document.getElementById('brandCurrentName');
  let ultimo = 'inicio';
  document.addEventListener('gil:secao', (ev) => {
    const id = ev.detail;
    const link = id && id !== ultimo ? $(`.nav-pill[data-section="${id}"]`, menu) : null;
    if (!link) return;
    ultimo = id;
    if (num) num.textContent = link.getAttribute('data-num');
    if (nome) nome.textContent = link.getAttribute('data-name');
    if (caixa) { caixa.classList.remove('tick'); void caixa.offsetWidth; caixa.classList.add('tick'); }
  });
}

/* seção atual, revelação ao rolar e botão de voltar ao topo */
function initRolagem() {
  const links = $$('.nav-pill');
  const ids = ['inicio', 'sobre', 'galeria', 'fotografias', 'competencias', 'atuacao', 'autobiografia', 'acessibilidade', 'feedback'];
  const vistas = new Set();
  function ativa(id) {
    links.forEach((a) => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    emite('gil:secao', id);
    if (!vistas.has(id)) { vistas.add(id); rastreia('section_view', { section_id: id }); }
  }
  const up = document.getElementById('up');
  if ('IntersectionObserver' in window) {
    const espiao = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) ativa(en.target.id); }),
      { rootMargin: '-32% 0px -55% 0px' });
    ids.forEach((id) => { const el = document.getElementById(id); if (el) espiao.observe(el); });
    const revela = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); revela.unobserve(en.target); }
    }), { threshold: 0, rootMargin: '0px 0px 12% 0px' }); // dispara um pouco antes de a seção entrar na tela
    $$('.reveal').forEach((el) => revela.observe(el));
    const topo = new IntersectionObserver((en) => up.classList.toggle('show', !en[0].isIntersecting), { threshold: 0.1 });
    topo.observe(document.getElementById('inicio'));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }
  up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));
}

/* ondulação ao clicar nos botões */
function initOndulacao() {
  document.addEventListener('pointerdown', (e) => {
    if (animOff()) return;
    const el = e.target.closest('.tabs button, .tree button, .socials a, .up, .filter-btn, .ctrl-btn, .detail-trigger, .slide-ext-btn, .cyber-btn, .series-back-btn');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const tam = Math.max(r.width, r.height) * 2.4;
    const onda = document.createElement('span');
    onda.className = 'ripple';
    onda.style.width = onda.style.height = tam + 'px';
    onda.style.left = (e.clientX - r.left) + 'px';
    onda.style.top = (e.clientY - r.top) + 'px';
    el.appendChild(onda);
    onda.addEventListener('animationend', () => onda.remove());
  });
}

/* clique no Sankofa (link para o vídeo sobre Nêgo Bispo) */
function initSankofa() {
  const link = document.getElementById('artLinkCore');
  if (!link) return;
  link.addEventListener('click', () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    rastreia('sankofa_click', { from_scroll_pct: total > 0 ? Math.round((scrollY / total) * 100) : 0 });
  });
}

export function initNav(intro) {
  initAbertura(intro);
  initSankofa();
  initSoArte();
  initPainelAjustes();
  initMenuNome();
  initRolagem();
  initOndulacao();
}
