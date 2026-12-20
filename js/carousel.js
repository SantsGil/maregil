/* =============================================================================
   carousel.js: carrossel de projetos (data/projetos.json), filtros,
   modal de detalhes técnicos, toque, teclado e rotação automática
   ============================================================================= */
import { h, $, $$, pad, animOff, prendeFoco, rastreia } from './utils.js';
import { aplicaAnimacao } from './a11y.js';
import { openLightbox, fotoPorRef, itemLightbox } from './gallery.js';

export function initCarousel(projetos, albuns) {
  const trilho = document.getElementById('carouselTrack');
  const pontos = document.getElementById('carouselDots');
  const contador = document.getElementById('slideCounter');
  const palco = document.getElementById('carouselStage');
  const btnAuto = document.getElementById('autoplayBtn');
  const status = document.getElementById('galStatus');
  const filtros = $$('.filter-btn');
  if (!trilho) return;

  if (!projetos) {
    trilho.replaceChildren(h('p', { class: 'dados-erro', role: 'status' },
      'Não foi possível carregar os projetos agora. Recarregue a página para tentar de novo.'));
    return;
  }

  /* projeto do JSON -> slide (a foto, quando houver, vem de data/albuns.json pelo campo "ref") */
  const slides = projetos.map((p) => {
    const ref = p.foto_ref ? fotoPorRef(albuns, p.foto_ref) : null;
    return { ...p, foto: ref ? ref.foto : null, fotoAlbum: ref ? ref.album : null };
  });
  let atuais = slides.slice(), atual = 0, pausado = true, timer = null;

  function midia(s) {
    if (s.foto) {
      return h('img', { src: s.foto.full, width: s.foto.width, height: s.foto.height, alt: s.foto_alt || s.titulo,
        loading: 'lazy', decoding: 'async' });
    }
    return h('img', { class: 'slide-art', src: s.arte, alt: '', width: 560, height: 360, loading: 'lazy', decoding: 'async' });
  }

  function desenha() {
    trilho.replaceChildren();
    pontos.replaceChildren();
    atuais.forEach((s, i) => {
      const slide = h('article', { class: 'slide', 'aria-roledescription': 'slide', 'aria-label': `${i + 1} de ${atuais.length}: ${s.titulo}` },
        h('div', { class: 'slide-media' }, midia(s), h('span', { class: 'slide-badge' }, s.selo)),
        h('div', { class: 'slide-body' },
          h('div', {},
            h('div', { class: 'slide-meta' }, s.meta),
            h('h3', {}, s.titulo),
            h('p', {}, s.descricao),
            h('ul', { class: 'slide-tags' }, s.tags.map((t) => h('li', {}, t)))),
          h('div', { class: 'slide-foot' },
            h('button', { type: 'button', class: 'detail-trigger', 'data-slide-id': s.id }, 'Ver detalhes técnicos'),
            s.url ? h('a', { class: 'slide-ext-btn', href: s.url, target: '_blank', rel: 'noopener noreferrer' },
              s.url_rotulo || 'Acessar projeto', h('span', { class: 'sr-only' }, ` ${s.titulo} (abre em nova aba)`), ' ',
              h('span', { 'aria-hidden': 'true' }, '↗')) : null)));
      trilho.append(slide);
      const ponto = h('button', { type: 'button', 'aria-label': `Ir para o slide ${i + 1}: ${s.titulo}`, title: 'Slide ' + (i + 1) });
      ponto.addEventListener('click', () => { vai(i); reinicia(); });
      pontos.append(ponto);
    });
    atual = 0;
    posiciona();
  }

  function posiciona() {
    trilho.style.transform = `translateX(-${atual * 100}%)`;
    contador.textContent = pad(atual + 1) + ' / ' + pad(atuais.length);
    $$('button', pontos).forEach((p, i) => p.setAttribute('aria-current', i === atual ? 'true' : 'false'));
    Array.from(trilho.children).forEach((sl, i) => {
      const on = i === atual;
      sl.inert = !on;
      if (on) sl.removeAttribute('aria-hidden'); else sl.setAttribute('aria-hidden', 'true');
    });
  }
  function vai(i) {
    if (!atuais.length) return;
    atual = (i + atuais.length) % atuais.length;
    posiciona();
  }
  function inicia() {
    clearInterval(timer);
    if (pausado || atuais.length <= 1) return;
    timer = setInterval(() => vai(atual + 1), 6000);
  }
  function reinicia() { clearInterval(timer); inicia(); }
  function sincronizaBtn() {
    btnAuto.textContent = pausado ? 'Ativar rotação automática' : 'Pausar rotação automática';
    trilho.setAttribute('aria-live', pausado ? 'polite' : 'off');
  }

  document.getElementById('prevSlide').addEventListener('click', () => { vai(atual - 1); reinicia(); });
  document.getElementById('nextSlide').addEventListener('click', () => { vai(atual + 1); reinicia(); });
  btnAuto.addEventListener('click', () => {
    if (pausado && animOff()) aplicaAnimacao(false, true);
    pausado = !pausado;
    sincronizaBtn();
    if (pausado) clearInterval(timer); else inicia();
  });
  /* "Pausar animações" também para a rotação automática */
  document.addEventListener('gil:animacao', (e) => {
    if (e.detail.pausada) { pausado = true; clearInterval(timer); sincronizaBtn(); }
  });

  /* filtro Fotografia: todas as fotos dos álbuns em ordem aleatória */
  function fotosAleatorias() {
    const itens = [];
    (albuns || []).filter((a) => a.secao === 'fotografias').forEach((album) => {
      album.fotos.forEach((f) => {
        const titulo = f.legenda || 'Registro fotográfico';
        itens.push({
          id: 'rnd-' + f.id, categoria: 'foto', selo: 'FOTOGRAFIA · ORDEM ALEATÓRIA', meta: 'ARQUIVO VISUAL // ' + album.titulo.toUpperCase(),
          titulo, descricao: f.alt, tags: ['Fotografia', album.titulo, 'Arquivo Visual'],
          destaques: ['Tema da série: ' + album.titulo + '.', 'Descrição acessível: ' + f.alt,
            'Clique novamente em "Fotografia" para embaralhar a ordem das fotos.'],
          foto: f, fotoAlbum: album, foto_alt: f.alt,
        });
      });
    });
    for (let i = itens.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [itens[i], itens[j]] = [itens[j], itens[i]];
    }
    return itens;
  }

  filtros.forEach((btn) => btn.addEventListener('click', () => {
    const f = btn.getAttribute('data-filter');
    filtros.forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
    atuais = f === 'foto' ? fotosAleatorias() : (f === 'todos' ? slides.slice() : slides.filter((s) => s.categoria === f));
    desenha();
    status.textContent = f === 'foto'
      ? `Filtro Fotografia: ${atuais.length} fotos em ordem aleatória`
      : `Filtro ${btn.textContent}: ${atuais.length} ${atuais.length === 1 ? 'projeto' : 'projetos'}`;
    reinicia();
  }));

  /* zoom ao clicar na foto do slide */
  trilho.addEventListener('click', (e) => {
    const img = e.target.closest('.slide-media img:not(.slide-art)');
    if (!img) return;
    const s = atuais[atual];
    if (s && s.foto) {
      const item = itemLightbox(s.foto, s.fotoAlbum);
      openLightbox([{ ...item, title: s.titulo, tema: s.meta }], 0, img);
    }
  });

  /* toque (arrastar para os lados) e setas do teclado */
  let x0 = 0;
  palco.addEventListener('touchstart', (e) => { x0 = e.changedTouches[0].clientX; }, { passive: true });
  palco.addEventListener('touchend', (e) => {
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 45) { vai(d < 0 ? atual + 1 : atual - 1); reinicia(); }
  }, { passive: true });
  palco.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { vai(atual + 1); reinicia(); }
    if (e.key === 'ArrowLeft') { vai(atual - 1); reinicia(); }
  });

  /* modal de detalhes técnicos */
  const modal = document.getElementById('modalBackdrop');
  const fechar = document.getElementById('modalClose');
  const acoes = document.getElementById('modalActions');
  let gatilho = null;
  function fundoInerte(on) {
    Array.from(document.body.children).forEach((el) => {
      if (el === modal || el.tagName === 'SCRIPT') return;
      el.inert = on;
    });
  }
  trilho.addEventListener('click', (e) => {
    const btn = e.target.closest('.detail-trigger');
    if (!btn) return;
    const item = atuais.find((x) => x.id === btn.getAttribute('data-slide-id')) || slides.find((x) => x.id === btn.getAttribute('data-slide-id'));
    if (!item) return;
    gatilho = btn;
    document.getElementById('modalMeta').textContent = item.selo + ' · ' + item.meta;
    document.getElementById('modalTitle').textContent = item.titulo;
    document.getElementById('modalDesc').textContent = item.descricao;
    document.getElementById('modalHighlights').replaceChildren(...item.destaques.map((d) => h('li', {}, d)));
    document.getElementById('modalTags').replaceChildren(...item.tags.map((t) => h('li', {}, t)));
    if (item.url) {
      acoes.replaceChildren(h('a', { class: 'slide-ext-btn', href: item.url, target: '_blank', rel: 'noopener noreferrer' },
        `${item.url_rotulo || 'Acessar site'} (${item.url.replace(/^https?:\/\//, '')})`,
        h('span', { class: 'sr-only' }, ' (abre em nova aba)'), ' ', h('span', { 'aria-hidden': 'true' }, '↗')));
      acoes.hidden = false;
    } else {
      acoes.replaceChildren();
      acoes.hidden = true;
    }
    modal.hidden = false;
    fundoInerte(true);
    clearInterval(timer);
    fechar.focus();
    rastreia('project_click', { project_name: item.id, destination: 'detalhes' });
  });
  function fechaModal() {
    modal.hidden = true;
    fundoInerte(false);
    inicia();
    if (gatilho) gatilho.focus();
  }
  fechar.addEventListener('click', fechaModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) fechaModal(); });
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') fechaModal(); else prendeFoco(modal, e);
  });
  trilho.addEventListener('click', (e) => {
    const a = e.target.closest('.slide-ext-btn');
    if (a) rastreia('project_click', { project_name: a.closest('.slide')?.querySelector('h3')?.textContent || '', destination: a.href });
  });

  desenha();
  sincronizaBtn();
  inicia();
}
