/* =============================================================================
   main.js: ponto de entrada (carregado com type="module")
   Ordem: preferências de acessibilidade, arte, navegação e cursor primeiro (não
   dependem de dados); depois o conteúdo vindo de data/*.json.
   ============================================================================= */
import { initA11y } from './a11y.js';
import { initCosmicHelix } from './cosmic-helix.js';
import { initNav } from './nav.js';
import { initCursor } from './cursor.js';
import { initGallery } from './gallery.js';
import { initCarousel } from './carousel.js';
import { initTrajetoria } from './trajetoria.js';
import { initUniverso } from './universo.js';
import { initContato } from './contato.js';
import { initConsent } from './consent.js';
import { enableTelemetry } from './telemetry.js';
import { initFeedback } from './feedback.js';

/* os três arquivos começam a baixar já, em paralelo; um erro em um não impede os outros */
function carrega(nome) {
  return fetch(`data/${nome}.json`, { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(`${r.status} em data/${nome}.json`); return r.json(); })
    .catch((erro) => { console.warn('Dados indisponíveis:', erro.message); return null; });
}
const dados = Promise.all([carrega('albuns'), carrega('projetos'), carrega('trajetoria')]);

/* um módulo com problema não derruba os outros */
function tenta(nome, fn) {
  try { return fn(); } catch (erro) { console.error(`Falha ao iniciar ${nome}:`, erro); return null; }
}

tenta('acessibilidade', initA11y);
const intro = tenta('arte', initCosmicHelix);
tenta('navegação', () => initNav(intro));
tenta('cursor', initCursor);
tenta('universo', initUniverso);
tenta('contato', initContato);
tenta('consentimento', () => initConsent(enableTelemetry));
tenta('feedback', initFeedback);

const [albuns, projetos, trajetoria] = await dados;
tenta('galeria', () => initGallery(albuns));
tenta('carrossel', () => initCarousel(projetos, albuns));
tenta('trajetória', () => initTrajetoria(trajetoria));
document.documentElement.classList.add('dados-prontos');
