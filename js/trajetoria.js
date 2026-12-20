/* =============================================================================
   trajetoria.js: Competências e Formação (abas) e Trajetória (lista com detalhes),
   montadas a partir de data/trajetoria.json
   ============================================================================= */
import { h, $$, icone, textoRico } from './utils.js';

function erro(alvo, texto) {
  if (alvo) alvo.replaceChildren(h('li', { class: 'dados-erro', role: 'status' }, texto));
}

/* Abas de Competências / Formação (setas, Home e End) */
function initAbas() {
  const abas = $$('.tabs [role=tab]');
  function seleciona(aba) {
    abas.forEach((x) => {
      const on = x === aba;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    aba.focus();
  }
  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => seleciona(aba));
    aba.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        seleciona(abas[(i + (e.key === 'ArrowRight' ? 1 : abas.length - 1)) % abas.length]);
      }
      if (e.key === 'Home') { e.preventDefault(); seleciona(abas[0]); }
      if (e.key === 'End') { e.preventDefault(); seleciona(abas[abas.length - 1]); }
    });
  });
}

function desenhaCompetencias(lista) {
  const ul = document.getElementById('listaCompetencias');
  if (!lista) return erro(ul, 'Não foi possível carregar as competências agora.');
  ul.replaceChildren(...lista.map((c) => h('li', {}, icone(c.icone), h('strong', {}, c.titulo), h('span', {}, c.descricao))));
}

function desenhaFormacao(lista) {
  const ul = document.getElementById('listaFormacao');
  if (!lista) return erro(ul, 'Não foi possível carregar a formação agora.');
  ul.replaceChildren(...lista.map((f) => h('li', {}, h('span', { class: 'when' }, f.quando),
    h('div', {}, h('h3', {}, f.curso), h('p', {}, f.descricao)))));
}

/* Trajetória: lista vertical (setas para cima e para baixo) e painel de detalhes */
function desenhaExperiencias(itens) {
  const arvore = document.getElementById('tree');
  const detalhe = document.getElementById('detail');
  if (!itens) {
    detalhe.replaceChildren(h('p', { class: 'dados-erro', role: 'status' }, 'Não foi possível carregar a trajetória agora.'));
    return;
  }
  const botoes = itens.map((it, i) => {
    const b = h('button', { type: 'button', role: 'tab', id: 'f' + i, 'aria-controls': 'detail' },
      icone('raio'), h('span', {}, it.nome, h('span', { class: 'kind' }, it.tipo)));
    b.addEventListener('click', () => mostra(i));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowDown' ? 1 : itens.length - 1)) % itens.length;
        mostra(n); botoes[n].focus();
      }
      if (e.key === 'Home') { e.preventDefault(); mostra(0); botoes[0].focus(); }
      if (e.key === 'End') { e.preventDefault(); mostra(itens.length - 1); botoes[itens.length - 1].focus(); }
    });
    return b;
  });
  arvore.replaceChildren(...botoes);
  function mostra(i) {
    const it = itens[i];
    botoes.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    detalhe.setAttribute('aria-labelledby', 'f' + i);
    detalhe.replaceChildren(h('h3', {}, it.nome), h('p', { class: 'meta' }, `${it.tipo} · ${it.papel}`),
      h('ul', {}, it.pontos.map((p) => h('li', {}, textoRico(p)))));
  }
  mostra(0);
}

export function initTrajetoria(dados) {
  initAbas();
  desenhaCompetencias(dados && dados.competencias);
  desenhaFormacao(dados && dados.formacao);
  desenhaExperiencias(dados && dados.experiencias);
}
