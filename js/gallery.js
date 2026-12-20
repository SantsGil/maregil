/* =============================================================================
   gallery.js: álbuns de Fotografias (data/albuns.json), páginas de cada tema,
   fotos da TETO e o Lightbox de zoom (com foco preso enquanto estiver aberto)
   A grade carrega as miniaturas (thumbs/); a versão grande (full/) só é baixada
   quando a pessoa abre a foto.
   ============================================================================= */
import { h, $, $$, pad, animOff, scrollBehavior, prendeFoco, rastreia } from './utils.js';

/* ---------------- Lightbox ---------------- */
let lista = [], indice = 0, ultimoFoco = null;
const lb = () => document.getElementById('photoLightbox');

function desenhaLightbox() {
  const atual = lista[indice];
  if (!atual) return;
  /* a imagem só existe depois da primeira abertura (o HTML não carrega <img> sem endereço) */
  let img = document.getElementById('lbImg');
  if (!img) { img = h('img', { id: 'lbImg', alt: '', decoding: 'async' }); $('.lightbox-stage', lb()).append(img); }
  img.src = atual.src;
  img.alt = atual.alt;
  if (atual.width) { img.width = atual.width; img.height = atual.height; }
  document.getElementById('lbMeta').textContent = atual.tema;
  document.getElementById('lbTitle').textContent = atual.title;
  document.getElementById('lbDesc').textContent = atual.credito ? `${atual.alt} Foto: ${atual.credito}.` : atual.alt;
  const nav = document.getElementById('lbNav');
  nav.hidden = lista.length < 2;
  if (lista.length > 1) document.getElementById('lbCount').textContent = pad(indice + 1) + ' / ' + pad(lista.length);
}

export function openLightbox(itens, inicio, gatilho) {
  lista = itens;
  indice = inicio || 0;
  ultimoFoco = gatilho || document.activeElement;
  desenhaLightbox();
  lb().hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('lbClose').focus();
  rastreia('photo_zoom', { album_id: itens[indice] && itens[indice].album, photo_id: itens[indice] && itens[indice].id });
}

function fechaLightbox() {
  if (lb().hidden) return;
  lb().hidden = true;
  document.body.style.overflow = '';
  const img = document.getElementById('lbImg');
  if (img) img.removeAttribute('src');
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
}

function passa(delta) {
  if (lista.length < 2) return;
  indice = (indice + delta + lista.length) % lista.length;
  desenhaLightbox();
}

function initLightbox() {
  const caixa = lb();
  document.getElementById('lbClose').addEventListener('click', fechaLightbox);
  caixa.addEventListener('click', (e) => { if (e.target === caixa) fechaLightbox(); });
  document.getElementById('lbPrev').addEventListener('click', () => passa(-1));
  document.getElementById('lbNext').addEventListener('click', () => passa(1));
  document.addEventListener('keydown', (e) => {
    if (caixa.hidden) return;
    if (e.key === 'Escape') fechaLightbox();
    else if (e.key === 'ArrowLeft') passa(-1);
    else if (e.key === 'ArrowRight') passa(1);
    else prendeFoco(caixa, e);
  });
}

/* foto do JSON -> item do Lightbox */
const itemLightbox = (foto, album) => ({
  id: foto.id, album: album.id, src: foto.full, alt: foto.alt || '', width: foto.width, height: foto.height,
  title: foto.legenda || album.titulo, tema: album.secao === 'atuacao' ? 'TETO Brasil · Construção Emergencial' : album.titulo,
  credito: foto.autoral === false ? foto.credito : null,
});

/* miniatura com as duas versões: o navegador escolhe pela largura ocupada e pela densidade da tela */
function miniatura(foto, { lazy = true, sizes = '(max-width: 640px) 92vw, (max-width: 1100px) 45vw, 30vw' } = {}) {
  return h('img', {
    src: foto.thumb, width: foto.thumb_width, height: foto.thumb_height, alt: foto.alt || '',
    srcset: foto.full !== foto.thumb ? `${foto.thumb} ${foto.thumb_width}w, ${foto.full} ${foto.width}w` : null,
    sizes, loading: lazy ? 'lazy' : null, decoding: 'async', 'data-foto': foto.ref,
  });
}

/* ---------------- Álbuns de Fotografias ---------------- */
function desenhaAlbuns(albuns, secao) {
  const ancora = $('noscript', secao) || $('#galIntro', secao);
  albuns.forEach((album) => {
    const grade = h('ul', { class: 'gal-grid', role: 'list' });
    const itens = album.fotos.map((f) => itemLightbox(f, album));
    album.fotos.forEach((foto, i) => {
      /* um botão de verdade cobre a foto (em vez de dar papel de botão à <figure>) */
      const btn = h('button', { type: 'button', class: 'figura-abrir', 'aria-label': 'Ampliar foto: ' + (foto.legenda || album.titulo) });
      btn.addEventListener('click', () => openLightbox(itens, i, btn));
      grade.append(h('li', {}, h('figure', {}, miniatura(foto), foto.legenda ? h('figcaption', {}, foto.legenda) : null,
        foto.autoral === false && foto.credito ? h('small', { class: 'gal-credito' }, 'Foto: ' + foto.credito) : null, btn)));
    });
    const grupo = h('div', {
      class: 'gal-group', 'data-slug': album.id, 'data-desc': album.descricao,
      'data-url': album.url || null, 'data-url-label': album.url_rotulo || null,
    }, h('h3', {}, album.titulo), grade);
    ancora.before(grupo);
  });
}

/* Banners de tema + página própria de cada tema (#fotografias/<tema>) */
function initPaginasTema(albuns) {
  const secao = document.getElementById('fotografias');
  const intro = document.getElementById('galIntro');
  const aviso = document.getElementById('seriesLive');
  const grupos = $$('.gal-group', secao);
  if (!grupos.length) return;
  const tituloBase = document.title;
  const slugs = albuns.map((a) => a.id);
  const apelidos = Object.fromEntries(albuns.filter((a) => a.slug_antigo).map((a) => [a.slug_antigo, a.id]));
  const titulos = albuns.map((a) => a.titulo);

  const banners = h('div', { class: 'series-banners', id: 'seriesBanners', role: 'list' });
  const trilha = h('ol', { class: 'series-crumb', id: 'seriesCrumb' });
  const subbar = h('nav', { class: 'series-subbar', id: 'seriesSubbar', 'aria-label': 'Trilha de navegação das fotografias' },
    h('a', { class: 'series-back-btn', id: 'seriesBackBtn', href: '#fotografias' }, '← Todos os temas'), trilha);
  subbar.hidden = true;
  grupos[0].before(banners, subbar);

  let ativo = -1;
  const links = [];
  albuns.forEach((album, i) => {
    const grupo = grupos[i];
    const total = album.fotos.length;
    const capa = album.fotos.find((f) => f.thumb === album.capa) || album.fotos[0];
    grupo.hidden = true;
    grupo.id = 'tema-' + album.id;

    const a = h('a', {
      class: 'series-banner', href: '#fotografias/' + album.id,
      'aria-label': `Abrir a página do tema ${album.titulo} (${total} fotos)`,
    },
    capa ? miniatura(capa, { sizes: '(max-width: 1240px) 100vw, 1240px' }) : null,
    h('span', { class: 'series-banner-overlay' },
      h('span', { class: 'series-banner-kicker' }, `TEMA ${pad(i + 1)} // ${pad(total)} FOTOS`),
      h('span', { class: 'series-banner-title' }, album.titulo),
      h('span', { class: 'series-banner-cta' }, 'Abrir página ', h('span', { 'aria-hidden': 'true' }, '→'))));
    if (capa) a.querySelector('img').removeAttribute('data-foto');
    a.addEventListener('click', () => rastreia('album_open', { album_id: album.id }));
    banners.append(h('div', { role: 'listitem' }, a));
    links.push(a);

    const h3 = $('h3', grupo);
    h3.tabIndex = -1;
    const desc = h('p', { class: 'series-desc' }, `${album.descricao} ${total} ${total === 1 ? 'foto.' : 'fotos.'}`);
    h3.after(desc);
    if (album.url) {
      desc.after(h('p', { class: 'series-ext-wrap' },
        h('a', { class: 'slide-ext-btn', href: album.url, target: '_blank', rel: 'noopener noreferrer' },
          album.url_rotulo || 'Acessar projeto', h('span', { class: 'sr-only' }, ' (abre em nova aba)'), ' ',
          h('span', { 'aria-hidden': 'true' }, '↗'))));
    }
    const ant = (i + albuns.length - 1) % albuns.length, prox = (i + 1) % albuns.length;
    grupo.append(h('nav', { class: 'series-pager', 'aria-label': 'Outros temas' },
      h('a', { href: '#fotografias/' + slugs[ant] }, h('span', { 'aria-hidden': 'true' }, '←'), ' Tema anterior: ' + titulos[ant]),
      h('a', { href: '#fotografias/' + slugs[prox] }, 'Próximo tema: ' + titulos[prox] + ' ', h('span', { 'aria-hidden': 'true' }, '→'))));
  });

  function mostraTema(i, rolar) {
    ativo = i;
    banners.hidden = true;
    intro.hidden = true;
    subbar.hidden = false;
    grupos.forEach((g, j) => { g.hidden = j !== i; });
    trilha.replaceChildren(h('li', {}, h('a', { href: '#fotografias' }, 'Fotografias')),
      h('li', { 'aria-current': 'page' }, titulos[i]));
    document.title = titulos[i] + ' · Fotografias · Gil Santana';
    aviso.textContent = 'Página do tema ' + titulos[i];
    if (rolar) secao.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    $('h3', grupos[i]).focus({ preventScroll: true });
  }
  function mostraTodos(focaAnterior) {
    const anterior = ativo;
    ativo = -1;
    grupos.forEach((g) => { g.hidden = true; });
    subbar.hidden = true;
    banners.hidden = false;
    intro.hidden = false;
    document.title = tituloBase;
    if (anterior >= 0) {
      aviso.textContent = 'Todos os temas de fotografia';
      if (focaAnterior && links[anterior]) links[anterior].focus({ preventScroll: true });
    }
  }
  function rota() {
    const m = location.hash.match(/^#fotografias\/([a-z0-9-]+)$/);
    const slug = m ? (apelidos[m[1]] || m[1]) : null;
    const i = slug ? slugs.indexOf(slug) : -1;
    if (i > -1) mostraTema(i, true);
    else if (ativo > -1) {
      mostraTodos(true);
      if (location.hash === '#fotografias') secao.scrollIntoView({ behavior: animOff() ? 'auto' : 'smooth', block: 'start' });
    }
  }
  window.addEventListener('hashchange', rota);
  rota();
}

/* ---------------- TETO Brasil (Trajetória) ---------------- */
function desenhaTeto(album) {
  const grade = document.getElementById('tetoGrid');
  if (!grade || !album) return;
  const itens = album.fotos.map((f) => itemLightbox(f, album));
  album.fotos.forEach((foto, i) => {
    const btn = h('button', { type: 'button', class: 'figura-abrir', 'aria-label': 'Ampliar foto da TETO: ' + (foto.legenda || album.titulo) });
    btn.addEventListener('click', () => openLightbox(itens, i, btn));
    grade.append(h('li', {}, h('figure', {}, miniatura(foto), foto.legenda ? h('figcaption', {}, foto.legenda) : null, btn)));
  });
}

/* ---------------- Banner do Universo Cultural ---------------- */
function initBannerUniverso() {
  const banner = document.getElementById('afroBanner');
  const btn = document.getElementById('afroBannerBtn');
  if (!banner || !btn) return;
  btn.addEventListener('click', () => {
    const img = $('img', banner);
    openLightbox([{
      src: img.getAttribute('src'), alt: img.getAttribute('alt') || '', width: img.naturalWidth, height: img.naturalHeight,
      title: 'Afro Samurai · Referência Visual', tema: 'Autobiografia · Universo Cultural',
    }], 0, btn);
  });
}

export function initGallery(albuns) {
  initLightbox();
  initBannerUniverso();
  if (!albuns) return;
  const fotos = albuns.filter((a) => a.secao === 'fotografias');
  desenhaAlbuns(fotos, document.getElementById('fotografias'));
  initPaginasTema(fotos);
  desenhaTeto(albuns.find((a) => a.secao === 'atuacao'));
}

/* fotos por referência (usado pelo carrossel de projetos) */
export function fotoPorRef(albuns, ref) {
  for (const album of albuns || []) {
    const foto = album.fotos.find((f) => f.ref === ref);
    if (foto) return { foto, album };
  }
  return null;
}
export { itemLightbox };
