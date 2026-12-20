/* =============================================================================
   telemetry.js: métricas de uso SOMENTE após consentimento explícito (LGPD)
   Preencha os IDs abaixo depois de criar as contas (passo 5.1 do plano):
     GA4_ID:     Google Analytics 4 > Administrador > Fluxos de dados > ID da métrica (G-XXXXXXX)
     CLARITY_ID: Microsoft Clarity > Settings > Overview > Project ID
   Com os dois vazios, nada é carregado e o aviso de privacidade não aparece.
   ============================================================================= */
export const GA4_ID = '';
export const CLARITY_ID = '';

export const telemetriaConfigurada = () => Boolean(GA4_ID || CLARITY_ID);
let ativa = false;

function injeta(src) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.append(s);
}

/* espera a abertura terminar e o navegador ficar ocioso, para não pesar na animação do celular */
function quandoLivre(fn) {
  const corre = () => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1500));
  const b = document.body;
  if (!b.classList.contains('intro-active') && !b.classList.contains('art-travel')) { corre(); return; }
  const obs = new MutationObserver(() => {
    if (!b.classList.contains('intro-active') && !b.classList.contains('art-travel')) { obs.disconnect(); corre(); }
  });
  obs.observe(b, { attributes: true, attributeFilter: ['class'] });
}

export function enableTelemetry() {
  if (ativa || !telemetriaConfigurada()) return;
  ativa = true;
  try {
    if (GA4_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
      window.gtag('js', new Date());
      window.gtag('config', GA4_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    }
    if (CLARITY_ID) {
      window.clarity = window.clarity || function clarity() { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('consent');
    }
  } catch (e) { /* bloqueador ou erro: o site segue normal */ }
  quandoLivre(() => {
    if (GA4_ID) injeta('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID));
    if (CLARITY_ID) injeta('https://www.clarity.ms/tag/' + encodeURIComponent(CLARITY_ID));
  });
}

/* evento personalizado; nunca quebra o site, mesmo com bloqueador de anúncios */
export function trackEvent(nome, params = {}) {
  if (!ativa) return;
  try {
    if (typeof window.gtag === 'function') window.gtag('event', nome, params);
    if (typeof window.clarity === 'function') window.clarity('event', nome);
  } catch (e) { /* ignora */ }
}

/* revogação: apaga os cookies das ferramentas neste domínio e nos domínios pai */
export function limpaCookies() {
  const nomes = document.cookie.split(';').map((c) => c.split('=')[0].trim())
    .filter((n) => /^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID|ANONCHK|SM)/.test(n));
  const partes = location.hostname.split('.');
  const dominios = partes.map((_, i) => partes.slice(i).join('.')).filter((d) => d.includes('.'));
  nomes.forEach((n) => {
    document.cookie = `${n}=; Max-Age=0; path=/`;
    dominios.forEach((d) => { document.cookie = `${n}=; Max-Age=0; path=/; domain=.${d}`; });
  });
}

/* os módulos avisam o que aconteceu com rastreia(); aqui vira evento, se houver aceite */
document.addEventListener('gil:evento', (e) => trackEvent(e.detail.evento, e.detail.params));
