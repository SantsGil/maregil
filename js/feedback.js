/* =============================================================================
   feedback.js: formulário de feedback com Netlify Forms
   Envio assíncrono (sem recarregar a página nem a animação), campo isca contra
   robôs, limite de 600 caracteres, botão bloqueado durante o envio e retorno
   anunciado para leitores de tela. Nada do que é digitado vira HTML.
   ============================================================================= */
import { rastreia } from './utils.js';

export function initFeedback() {
  const form = document.getElementById('feedbackForm');
  if (!form) return;
  const msg = document.getElementById('fbMensagem');
  const conta = document.getElementById('fbConta');
  const erro = document.getElementById('fbErro');
  const enviar = document.getElementById('fbEnviar');
  const status = document.getElementById('fbStatus');
  const limite = Number(msg.getAttribute('maxlength')) || 600;

  const atualizaConta = () => { conta.textContent = `${msg.value.length} de ${limite} caracteres`; };
  msg.addEventListener('input', () => {
    atualizaConta();
    if (msg.value.trim()) { msg.removeAttribute('aria-invalid'); erro.textContent = ''; }
  });
  atualizaConta();

  function avisa(texto, tipo) {
    status.dataset.tipo = tipo;
    status.textContent = '';
    setTimeout(() => { status.textContent = texto; }, 40);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!msg.value.trim()) {
      msg.setAttribute('aria-invalid', 'true');
      erro.textContent = 'Escreva uma mensagem antes de enviar.';
      msg.focus();
      return;
    }
    const dados = new FormData(form);
    /* robô preencheu a isca: finge que deu certo e não envia */
    if (dados.get('bot-field')) { form.reset(); atualizaConta(); avisa('Obrigado! Seu feedback foi enviado.', 'ok'); return; }
    enviar.disabled = true;
    enviar.textContent = 'Enviando...';
    try {
      const resposta = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(dados).toString(),
      });
      if (!resposta.ok) throw new Error('status ' + resposta.status);
      rastreia('feedback_submit', { rating: Number(dados.get('nota')) || 0 });
      form.reset();
      atualizaConta();
      avisa('Obrigado! Seu feedback foi enviado.', 'ok');
    } catch (falha) {
      avisa('Não foi possível enviar agora. Tente de novo em instantes ou use o e-mail do rodapé.', 'erro');
    } finally {
      enviar.disabled = false;
      enviar.textContent = 'Enviar feedback';
    }
  });
}
