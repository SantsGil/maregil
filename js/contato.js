/* =============================================================================
   contato.js: e-mail, telefone e WhatsApp protegidos contra coleta automática
   O HTML não traz os dados em texto puro (robôs que leem o HTML não encontram o
   endereço nem o número). Aqui eles são montados para quem está navegando.
   Para trocar: gere o valor com btoa('seu-dado'.split('').reverse().join('')).
   ============================================================================= */
import { $$, rastreia } from './utils.js';

const DADOS = {
  email: 'bW9jLmxpYW1nQGduZXNvdG5hc2xpZw==',
  telefone: 'MTk1OTk0MDg5MTI1NQ==', // com DDI 55 e DDD 21
};
const revela = (codigo) => atob(codigo).split('').reverse().join('');

function telefoneVisivel(numero) {
  const local = numero.replace(/^55/, '');
  return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
}

export function initContato() {
  const email = revela(DADOS.email);
  const fone = revela(DADOS.telefone);
  $$('[data-contato]').forEach((el) => {
    const tipo = el.getAttribute('data-contato');
    if (tipo === 'email') {
      const assunto = el.getAttribute('data-assunto');
      el.textContent = email;
      if (el.tagName === 'A') el.href = 'mailto:' + email + (assunto ? '?subject=' + encodeURIComponent(assunto) : '');
    } else if (tipo === 'telefone') {
      el.textContent = telefoneVisivel(fone);
      if (el.tagName === 'A') el.href = 'tel:+' + fone;
    } else if (tipo === 'whatsapp') {
      el.href = 'https://wa.me/' + fone;
    }
    if (el.tagName === 'A') el.addEventListener('click', () => rastreia('contact_click', { channel: tipo }));
  });
}
