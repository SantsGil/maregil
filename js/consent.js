/* =============================================================================
   consent.js: consentimento LGPD (opt-in real) e modal Privacidade & Cookies
   - nada de métricas antes da escolha; "Aceitar métricas" e "Apenas essenciais"
     têm o mesmo peso visual;
   - a escolha fica em localStorage ('maregil_consent_v1') com data e versão;
   - sinais de privacidade do navegador (GPC ou Do Not Track) já valem como
     "Apenas essenciais";
   - revogar apaga os cookies das ferramentas e recarrega a página sem elas.
   ============================================================================= */
import { $$, prendeFoco, say } from './utils.js';
import { telemetriaConfigurada, limpaCookies } from './telemetry.js';

const CHAVE = 'maregil_consent_v1';
const VERSAO = 1;
let ultimoFoco = null;

export function estadoConsentimento() {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE));
    return v && v.versao === VERSAO ? v : null;
  } catch (e) { return null; }
}
function grava(status, origem) {
  const v = { status, versao: VERSAO, data: new Date().toISOString(), origem };
  try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
  return v;
}
const sinalPrivacidade = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';

function descreve() {
  const st = document.getElementById('privStatus');
  const ferr = document.getElementById('privFerramentas');
  const v = estadoConsentimento();
  if (ferr) ferr.textContent = telemetriaConfigurada() ? '' : 'No momento, nenhuma ferramenta de métricas está ativa neste site.';
  if (st) {
    st.textContent = !v ? 'Você ainda não fez sua escolha.'
      : v.status === 'accepted' ? 'Sua escolha atual: métricas aceitas.'
        : v.origem === 'sinal-do-navegador' ? 'Sua escolha atual: apenas essenciais, seguindo o sinal de privacidade do seu navegador.'
          : 'Sua escolha atual: apenas essenciais.';
  }
  ['privAceitar', 'consentAceitar'].forEach((id) => { const b = document.getElementById(id); if (b) b.setAttribute('aria-pressed', v && v.status === 'accepted' ? 'true' : 'false'); });
  ['privEssenciais', 'consentEssenciais'].forEach((id) => { const b = document.getElementById(id); if (b) b.setAttribute('aria-pressed', v && v.status === 'rejected' ? 'true' : 'false'); });
}

export function openPrivacyModal() {
  const modal = document.getElementById('privacidadeModal');
  if (!modal) return;
  ultimoFoco = document.activeElement;
  descreve();
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('privFechar').focus();
}
function fechaModal() {
  const modal = document.getElementById('privacidadeModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
}

export function initConsent(onAccepted) {
  const banner = document.getElementById('consentBanner');
  const modal = document.getElementById('privacidadeModal');
  const estado = estadoConsentimento();

  function aceita() {
    grava('accepted', 'escolha');
    if (banner) banner.hidden = true;
    descreve();
    say('Métricas aceitas. Obrigado!');
    onAccepted();
  }
  function essenciais() {
    const antes = estadoConsentimento();
    grava('rejected', 'escolha');
    if (banner) banner.hidden = true;
    descreve();
    if (antes && antes.status === 'accepted') {
      /* revogação: as ferramentas já carregadas só saem recarregando a página */
      limpaCookies();
      say('Métricas desativadas. A página será recarregada.');
      setTimeout(() => location.reload(), 900);
    } else {
      say('Combinado: apenas o essencial.');
    }
  }

  ['consentAceitar', 'privAceitar'].forEach((id) => { const b = document.getElementById(id); if (b) b.addEventListener('click', aceita); });
  ['consentEssenciais', 'privEssenciais'].forEach((id) => { const b = document.getElementById(id); if (b) b.addEventListener('click', essenciais); });
  $$('[data-abre-privacidade]').forEach((b) => b.addEventListener('click', openPrivacyModal));
  if (modal) {
    document.getElementById('privFechar').addEventListener('click', fechaModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) fechaModal(); });
    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') fechaModal(); else prendeFoco(modal, e);
    });
  }

  if (estado && estado.status === 'accepted') onAccepted();
  else if (!estado && telemetriaConfigurada()) {
    if (sinalPrivacidade()) grava('rejected', 'sinal-do-navegador');
    else if (banner) banner.hidden = false; // o CSS esconde o aviso durante a abertura e no modo "Ver só arte"
  }
  descreve();
}
