/* Aplica a cor de fundo salva antes de desenhar a página (evita piscar) */
(function(){ var ok = ['agua','caatinga','terra','palha'], t = 'agua';
  try { var s = localStorage.getItem('gil-tema'); if(ok.indexOf(s) > -1) t = s; } catch(e){}
  document.body.classList.add('theme-' + t); document.body.setAttribute('data-tema', t);
  /* prepara a abertura antes do primeiro desenho, para o texto não piscar */
  var paused = null, contrast = null;
  try { paused = localStorage.getItem('gil-a11y-anim'); contrast = localStorage.getItem('gil-a11y-contrast'); } catch(e){}
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var off = paused === null ? reduce : paused === '1';
  var h = location.hash;
  if(!off && contrast !== '1' && (!h || h === '#inicio' || h === '#topo')){
    document.body.classList.add('intro-active');
    /* segurança: se a arte não carregar, o texto do topo aparece mesmo assim */
    setTimeout(function(){ if(!window.gilIntro) document.body.classList.remove('intro-active'); }, 3000);
  } })();

/* fontes do Google sem bloquear o primeiro desenho (o texto troca de fonte quando ela chegar) */
(function(){ var l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;500;700&display=swap';
  document.head.appendChild(l); })();
