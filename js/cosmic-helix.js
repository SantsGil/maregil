/* =============================================================================
   cosmic-helix.js: engine Canvas 2D da hélice cósmica afro-brasileira
   Abertura (Ignição Solar, Ciclo Ouroboros, Espiral e travessia até o texto),
   coreografia pela rolagem e link do Sankofa para o vídeo sobre Nêgo Bispo.
   Pausa sozinha quando a aba fica inativa (visibilitychange), com animações
   pausadas, movimento reduzido ou alto contraste; ouvintes de rolagem e toque passivos.
   ============================================================================= */
export function initCosmicHelix() {
  var canvas = document.getElementById('cosmicHelixCanvas');
  if(!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var root = document.documentElement;
  var W = window.innerWidth, H = window.innerHeight;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var linkCore = document.getElementById('artLinkCore');
  var progressBars = [document.getElementById('sideScrollBar'), document.getElementById('menuScrollBar')];

  var anim = {
    time: 0, targetScroll: 0, scroll: 0, hero: 0, heroTarget: 0,
    mouseX: 0, mouseY: 0, coreHover: false, corePulse: 0,
    introActive: false, introStart: 0, introDuration: 7200, introProgress: 1,
    latch: 0, away: false, idle: false, lastScroll: 0, voySwitched: false,
    voyActive: false, voyStart: 0, voyDuration: 2800,
    spaceBlend: 0, currentUnfold: 0, currentPitch: 1.5, place: 1
  };

  /* Paletas astrofísicas adaptadas aos quatro fundos */
  var THEMES = {
    agua: {
      bgOuter: '#060D14', bgInner: '#122B3D', isLight: false,
      nebulaA: '112, 168, 214', nebulaB: '214, 134, 68', waveColor: '116, 174, 208', spineColor: '238, 202, 134',
      jetColorA: '126, 182, 224', jetColorB: '218, 138, 76', coreInner: '#101C26', coreOuter: '#050A0F',
      ringColor: 'rgba(240, 204, 132, 0.92)', adinkraColors: ['#F2D69B', '#A6D1EE', '#DF956B', '#EDE9DF'],
      linePalette: [[236, 194, 118], [124, 184, 224], [212, 118, 74]]
    },
    caatinga: {
      bgOuter: '#141A0B', bgInner: '#293317', isLight: false,
      nebulaA: '146, 178, 128', nebulaB: '218, 154, 78', waveColor: '174, 194, 142', spineColor: '238, 204, 128',
      jetColorA: '226, 178, 104', jetColorB: '148, 176, 132', coreInner: '#19210E', coreOuter: '#0B0F06',
      ringColor: 'rgba(238, 224, 188, 0.9)', adinkraColors: ['#F0D28C', '#DDE6CE', '#D68E60', '#F4EFE4'],
      linePalette: [[238, 198, 114], [156, 194, 152], [208, 122, 74]]
    },
    terra: {
      bgOuter: '#1A0D07', bgInner: '#3A1D10', isLight: false,
      nebulaA: '218, 132, 74', nebulaB: '132, 162, 194', waveColor: '198, 154, 120', spineColor: '242, 198, 118',
      jetColorA: '234, 154, 86', jetColorB: '144, 174, 204', coreInner: '#211008', coreOuter: '#0E0603',
      ringColor: 'rgba(244, 200, 122, 0.94)', adinkraColors: ['#F4D28E', '#E8E0D4', '#A8C4DC', '#DF8E60'],
      linePalette: [[242, 196, 112], [158, 188, 214], [214, 118, 72]]
    },
    palha: {
      bgOuter: '#E5DEC9', bgInner: '#F5F0E5', isLight: true,
      nebulaA: '164, 114, 62', nebulaB: '48, 92, 118', waveColor: '72, 92, 108', spineColor: '148, 86, 40',
      jetColorA: '44, 88, 116', jetColorB: '168, 92, 46', coreInner: '#241D17', coreOuter: '#120E0A',
      ringColor: 'rgba(156, 82, 36, 0.92)', adinkraColors: ['#8F4A24', '#265874', '#4B6444', '#6E5238'],
      linePalette: [[176, 116, 42], [38, 92, 122], [158, 72, 44]]
    }
  };
  var themeKey = 'agua';
  function readTheme(){ var k = document.body.getAttribute('data-tema'); themeKey = THEMES[k] ? k : 'agua'; }
  function TH(){ return THEMES[themeKey]; }
  function animOff(){ return root.classList.contains('no-anim'); }
  function contrastOn(){ return root.getAttribute('data-contraste') === 'alto'; }

  /* Constelações */
  var SPIRAL_ADINKRA_STARS = Array.from({ length: 96 }, function(_, i){ return {
    arm: i % 3, frac: 0.06 + ((i * 0.6180339) % 0.88), angleJitter: ((i * 1.7) % 1 - 0.5) * 0.36,
    orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.09 + (i % 5) * 0.03), radialJitter: 6 + (i % 7) * 3.8,
    yJitter: ((i % 9) - 4) * 3.6, twinklePhase: i * 0.73, baseSize: 3.1 + (i % 4) * 0.65,
    rot: (i * 0.9) % (Math.PI * 2), alpha: 0.52 + (i % 5) * 0.08, type: i % 2 === 0 ? 'aya' : 'odo' }; });
  var ORBIT_SATELLITES = Array.from({ length: 14 }, function(_, i){ return {
    phase: (i / 14) * Math.PI * 2, speed: (i % 2 === 0 ? 1 : -1) * (0.4 + (i % 4) * 0.16),
    orbitRadius: 15 + (i % 5) * 8.2, tilt: (i * 0.65) % Math.PI, baseSize: 3.3 + (i % 3) * 0.7,
    alpha: 0.65 + (i % 4) * 0.07, type: i % 2 === 0 ? 'aya' : 'odo' }; });
  var BG_ADINKRA_STARS = Array.from({ length: 48 }, function(_, i){ return {
    x: ((i * 0.381966) % 1), y: ((i * 0.754877) % 1), parallax: 0.06 + (i % 5) * 0.04,
    twinklePhase: i * 1.13, baseSize: 3.0 + (i % 4) * 0.55, rot: (i * 0.52) % (Math.PI * 2),
    alpha: 0.28 + (i % 4) * 0.07, type: i % 2 === 0 ? 'odo' : 'aya' }; });
  var NASA_SPACE_STARS = Array.from({ length: 130 }, function(_, i){ return {
    x: ((i * 0.754877666) % 1), y: ((i * 0.56984029) % 1), r: 0.4 + (i % 5) * 0.28, twinkle: i * 1.37,
    warmth: i % 4 === 0 ? '255, 226, 178' : (i % 3 === 0 ? '186, 218, 255' : '244, 242, 238'),
    alpha: 0.2 + (i % 5) * 0.13 }; });
  var OUROBOROS_HEAD_FRAGMENTS = Array.from({ length: 18 }, function(_, i){ return {
    phase: (i / 18) * Math.PI * 2 + (i % 3) * 0.35, speed: (i % 2 === 0 ? 1 : -1) * (0.9 + (i % 5) * 0.32),
    orbitRadius: 8 + (i % 6) * 4.2, tiltX: ((i * 0.71) % Math.PI) - Math.PI * 0.5,
    tiltZ: ((i * 1.13) % Math.PI) - Math.PI * 0.5, twinkleSpeed: 2.6 + (i % 4) * 1.15,
    twinklePhase: i * 1.47, size: 0.75 + (i % 4) * 0.42, isSparkle: i % 2 === 0 }; });

  /* Utilitários */
  function lerp(a, b, t){ return a + (b - a) * t; }
  /* valor inválido (NaN) vira 0, para nunca chegar ao desenho */
  function clamp01(v){ return v > 0 ? (v < 1 ? v : 1) : 0; }
  function easeOutCubic(t){ return 1 - Math.pow(1 - clamp01(t), 3); }
  function easeInOutCubic(t){ var x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function smoothstep(e0, e1, x){ var t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }
  function sampleTriColor(t){
    var pal = TH().linePalette, u = ((t % 1) + 1) % 1, scaled = u * 3;
    var idx = Math.floor(scaled) % 3, next = (idx + 1) % 3, f = scaled - Math.floor(scaled);
    return 'rgb(' + Math.round(lerp(pal[idx][0], pal[next][0], f)) + ', ' + Math.round(lerp(pal[idx][1], pal[next][1], f)) + ', ' + Math.round(lerp(pal[idx][2], pal[next][2], f)) + ')';
  }
  function project3D(x, y, z, cam){
    var cosY = Math.cos(cam.yaw), sinY = Math.sin(cam.yaw);
    var x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
    var cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
    var y2 = y * cosP - z1 * sinP, z2 = y * sinP + z1 * cosP;
    var cosR = Math.cos(cam.roll), sinR = Math.sin(cam.roll);
    var x3 = x1 * cosR - y2 * sinR, y3 = x1 * sinR + y2 * cosR;
    var depth = Math.max(80, cam.fov + cam.camZ + z2), scale = (cam.fov / depth) * cam.zoom;
    return { x: cam.cx + x3 * scale, y: cam.cy + y3 * scale, z: z2, scale: scale };
  }

  /* Glifos Adinkra: Sankofa colorido, Aya e Odo */
  function drawSankofaBirdGlyph(size){
    var s = size / 100;
    ctx.save(); ctx.scale(s, s);
    ctx.fillStyle = '#151210'; ctx.strokeStyle = 'rgba(244, 214, 146, 0.72)';
    ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, 26); ctx.bezierCurveTo(-34, 24, -44, -2, -32, -26); ctx.bezierCurveTo(-22, -44, 2, -42, 6, -24);
    ctx.bezierCurveTo(8, -16, 4, -8, 1, -4); ctx.lineTo(-4, -12); ctx.bezierCurveTo(-6, -24, -20, -24, -22, -10);
    ctx.bezierCurveTo(-24, 4, -8, 8, 8, 4); ctx.bezierCurveTo(18, 2, 26, -10, 34, -24);
    ctx.lineTo(38, -22); ctx.lineTo(28, -4); ctx.lineTo(42, -12); ctx.lineTo(44, -7); ctx.lineTo(30, 4);
    ctx.lineTo(44, 4); ctx.lineTo(43, 10); ctx.lineTo(28, 12); ctx.bezierCurveTo(24, 22, 14, 27, -2, 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillRect(-5, 25, 4.5, 13); ctx.fillRect(5, 25, 4.5, 13);
    ctx.beginPath(); ctx.arc(0, -1, 5.2, 0, Math.PI * 2); ctx.fillStyle = '#F2C14E'; ctx.fill();
    ctx.strokeStyle = '#151210'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(-5, -28, 3.1, 0, Math.PI * 2); ctx.fillStyle = '#F5C443'; ctx.fill();
    [{ x: -30, y: -4, color: '#D93B2B' }, { x: -26, y: 4, color: '#EE8B26' }, { x: -20, y: 11, color: '#58A832' }, { x: -13, y: 16, color: '#7D3B7A' }].forEach(function(st){
      ctx.beginPath(); ctx.strokeStyle = st.color; ctx.lineWidth = 4.2;
      ctx.moveTo(st.x - 4, st.y - 2); ctx.lineTo(st.x + 5, st.y + 4); ctx.stroke();
    });
    ctx.fillStyle = '#D93B2B'; ctx.beginPath(); ctx.moveTo(-6, 10); ctx.quadraticCurveTo(10, 6, 22, 11);
    ctx.quadraticCurveTo(20, 22, 2, 22); ctx.quadraticCurveTo(-8, 19, -6, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#151210'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(-2, 13); ctx.lineTo(15, 13); ctx.moveTo(0, 17.5); ctx.lineTo(13, 17.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(24, 2, 3.2, 0, Math.PI * 2); ctx.fillStyle = '#EE8B26'; ctx.fill();
    ctx.restore();
  }
  function drawAyaGlyph(color, size){
    var s = size / 10;
    ctx.save(); ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = 1.45; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(0, 4.5); ctx.stroke();
    [-4.5, -2.0, 0.5, 2.8].forEach(function(y, idx){ var w = 2.2 + idx * 0.75; ctx.beginPath(); ctx.moveTo(-w, y - 0.6); ctx.lineTo(w, y - 0.6); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(-2.1, 5.2, 1.8, 0, Math.PI * 2); ctx.arc(2.1, 5.2, 1.8, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function drawOdoGlyph(color, size){
    var s = size / 10;
    ctx.save(); ctx.scale(s, s); ctx.strokeStyle = color; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.arc(0, -4.8, 1.7, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -3.4); ctx.lineTo(0, 5.8); ctx.moveTo(0, -3.4);
    ctx.bezierCurveTo(-5.2, -2.5, -5.2, 2.5, 0, 5.8); ctx.bezierCurveTo(5.2, 2.5, 5.2, -2.5, 0, -3.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(-3.6, 3.8, 1.4, 0.2, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(3.6, 3.8, 1.4, -Math.PI * 0.6, Math.PI * 0.8); ctx.stroke();
    ctx.restore();
  }

  /* Efeitos espaciais da abertura */
  function drawNasaSolarFlare(cx, cy, intensity, radius, t){
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * (1.2 + intensity * 0.8));
    glow.addColorStop(0, 'rgba(255, 252, 240, ' + (0.95 * intensity).toFixed(3) + ')');
    glow.addColorStop(0.18, 'rgba(252, 218, 148, ' + (0.68 * intensity).toFixed(3) + ')');
    glow.addColorStop(0.45, 'rgba(218, 134, 68, ' + (0.24 * intensity).toFixed(3) + ')');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, radius * 2.1, 0, Math.PI * 2); ctx.fill();
    var spikeLen = radius * (1.45 + intensity * 0.9);
    [0, Math.PI * 0.5, Math.PI * 0.25 + t * 0.04, Math.PI * 0.75 + t * 0.04].forEach(function(ang, idx){
      var len = idx < 2 ? spikeLen : spikeLen * 0.45, dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
      var grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
      grad.addColorStop(0, 'rgba(255, 232, 180, 0)');
      grad.addColorStop(0.5, 'rgba(255, 248, 228, ' + ((idx < 2 ? 0.65 : 0.3) * intensity).toFixed(3) + ')');
      grad.addColorStop(1, 'rgba(255, 232, 180, 0)');
      ctx.strokeStyle = grad; ctx.lineWidth = idx < 2 ? 1.6 : 1.0;
      ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
    });
    ctx.restore();
  }
  function drawCosmicNebula(th, s, t){
    if(th.isLight) return;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    var driftX = Math.sin(t * 0.12) * W * 0.04, driftY = Math.cos(t * 0.1) * H * 0.03;
    var g1 = ctx.createRadialGradient(W * 0.34 + driftX, H * 0.38 + driftY, 0, W * 0.34 + driftX, H * 0.38 + driftY, Math.max(W, H) * 0.48);
    g1.addColorStop(0, 'rgba(' + th.nebulaA + ', 0.11)'); g1.addColorStop(0.5, 'rgba(' + th.nebulaA + ', 0.04)'); g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    var g2 = ctx.createRadialGradient(W * 0.68 - driftX, H * 0.62 - driftY, 0, W * 0.68 - driftX, H * 0.62 - driftY, Math.max(W, H) * 0.46);
    g2.addColorStop(0, 'rgba(' + th.nebulaB + ', ' + (0.09 + s * 0.04) + ')'); g2.addColorStop(0.5, 'rgba(' + th.nebulaB + ', 0.03)'); g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  function drawNasaSpaceDust(spaceAlpha, t){
    if(spaceAlpha <= 0.01) return;
    for(var i = 0; i < NASA_SPACE_STARS.length; i++){
      var st = NASA_SPACE_STARS[i], flicker = 0.65 + 0.35 * Math.sin(t * 1.4 + st.twinkle);
      ctx.fillStyle = 'rgba(' + st.warmth + ', ' + (st.alpha * flicker * spaceAlpha).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2); ctx.fill();
    }
  }

  /* Geometria da hélice (simétrica, sem cone) */
  function getSpiralArmPoint(arm, frac, t, s){
    var armOffset = (arm / 3) * Math.PI * 2, turns = lerp(1.15, 2.85, s);
    var ang = armOffset + frac * Math.PI * 2 * turns - t * 0.2;
    var symCurve = Math.abs(frac - 0.5) * 2;
    var radius = lerp(44 + frac * 148, (92 + arm * 14) + symCurve * symCurve * 34, s);
    var y = (frac - 0.5) * 340 * s + Math.sin(ang * 2 - t * 0.75) * (6 * (1 - s * 0.25));
    return { x: Math.cos(ang) * radius, y: y, z: Math.sin(ang) * radius, ang: ang };
  }

  /* Ouroboros: linha única que fecha o ciclo e se abre em espiral */
  function drawOuroborosRing(cam, t, s, visibility, arcFrac){
    if(visibility <= 0.01) return;
    var th = TH(), steps = 150, arcSpan = Math.PI * 1.92 * Math.max(0.04, arcFrac == null ? 1 : arcFrac), headAngle = t * 0.42, radius = lerp(138, 126, s);
    var pts = [];
    for(var i = 0; i <= steps; i++){
      var frac = i / steps, ang = headAngle - (1 - frac) * arcSpan;
      var p = project3D(Math.cos(ang) * radius, (frac - 0.5) * 140 * s, Math.sin(ang) * radius, cam);
      p.frac = frac; pts.push(p);
    }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if(!th.isLight){
      ctx.globalCompositeOperation = 'lighter';
      for(i = 0; i < steps; i += 2){
        var a = pts[i], b = pts[Math.min(steps, i + 2)], taper = Math.pow(a.frac, 0.55);
        ctx.beginPath(); ctx.strokeStyle = sampleTriColor(a.frac * 0.95 - t * 0.05);
        ctx.globalAlpha = (0.04 + taper * 0.14) * visibility;
        ctx.lineWidth = Math.max(2.6, 5.4 * Math.min(1.2, a.scale));
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    for(i = 0; i < steps; i++){
      var p0 = pts[i], p1 = pts[i + 1], tp = Math.pow(p0.frac, 0.65);
      ctx.beginPath(); ctx.strokeStyle = sampleTriColor(p0.frac * 0.95 - t * 0.05);
      ctx.globalAlpha = ((th.isLight ? 0.25 : 0.16) + tp * (th.isLight ? 0.68 : 0.78)) * visibility;
      ctx.lineWidth = Math.max(0.6, (0.7 + tp * 1.9) * Math.min(1.25, p0.scale));
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    }
    var head = pts[steps];
    var head3D = { x: Math.cos(headAngle) * radius, y: 0.5 * 140 * s, z: Math.sin(headAngle) * radius };
    var headR = Math.max(2.6, 4.6 * Math.min(1.2, head.scale));
    var hg = ctx.createRadialGradient(head.x, head.y, 0.4, head.x, head.y, headR * 3.2);
    hg.addColorStop(0, 'rgba(255, 252, 240, ' + (0.98 * visibility).toFixed(3) + ')');
    hg.addColorStop(0.32, 'rgba(' + th.spineColor + ', ' + (0.62 * visibility).toFixed(3) + ')');
    hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hg; ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(head.x, head.y, headR * 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = th.isLight ? 'rgba(' + th.spineColor + ', ' + (0.95 * visibility).toFixed(3) + ')' : 'rgba(255, 253, 245, ' + (0.98 * visibility).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(head.x, head.y, Math.max(1.5, headR * 0.48), 0, Math.PI * 2); ctx.fill();
    var spike = headR * (2.1 + 0.35 * Math.sin(t * 3.2));
    ctx.strokeStyle = th.isLight ? 'rgba(' + th.spineColor + ', ' + (0.55 * visibility).toFixed(3) + ')' : 'rgba(255, 246, 220, ' + (0.68 * visibility).toFixed(3) + ')';
    ctx.lineWidth = Math.max(0.7, 0.95 * Math.min(1.2, head.scale));
    ctx.beginPath(); ctx.moveTo(head.x - spike, head.y); ctx.lineTo(head.x + spike, head.y);
    ctx.moveTo(head.x, head.y - spike); ctx.lineTo(head.x, head.y + spike); ctx.stroke();
    for(i = 0; i < OUROBOROS_HEAD_FRAGMENTS.length; i++){
      var fr = OUROBOROS_HEAD_FRAGMENTS[i], an = fr.phase + t * fr.speed;
      var lx = Math.cos(an) * fr.orbitRadius, lz = Math.sin(an) * fr.orbitRadius;
      var ly1 = -lz * Math.sin(fr.tiltX), lz1 = lz * Math.cos(fr.tiltX);
      var fx = lx * Math.cos(fr.tiltZ) - ly1 * Math.sin(fr.tiltZ), fy = lx * Math.sin(fr.tiltZ) + ly1 * Math.cos(fr.tiltZ);
      var fp = project3D(head3D.x + fx, head3D.y + fy, head3D.z + lz1, cam);
      var tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * fr.twinkleSpeed + fr.twinklePhase), 2);
      var fRad = Math.max(0.65, fr.size * Math.min(1.2, fp.scale * 0.95));
      var fA = tw * visibility * (th.isLight ? 0.85 : 0.95);
      var fC = i % 3 === 0 ? (th.isLight ? 'rgb(' + th.spineColor + ')' : '#FFFDF5') : sampleTriColor(i / OUROBOROS_HEAD_FRAGMENTS.length + t * 0.06);
      ctx.globalAlpha = fA; ctx.fillStyle = fC;
      ctx.beginPath(); ctx.arc(fp.x, fp.y, fRad, 0, Math.PI * 2); ctx.fill();
      if(fr.isSparkle && tw > 0.45){
        var sl = fRad * (2.6 + tw * 2.2);
        ctx.strokeStyle = fC; ctx.lineWidth = Math.max(0.45, fRad * 0.52); ctx.globalAlpha = fA * 0.85;
        ctx.beginPath(); ctx.moveTo(fp.x - sl, fp.y); ctx.lineTo(fp.x + sl, fp.y);
        ctx.moveTo(fp.x, fp.y - sl); ctx.lineTo(fp.x, fp.y + sl); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* Campo gravitacional ondulado */
  function drawForestWaveField(cam, t, s, visibility){
    if(visibility <= 0.01) return;
    var th = TH(), rings = [78, 124, 174], segs = 72;
    ctx.save();
    if(!th.isLight) ctx.globalCompositeOperation = 'lighter';
    rings.forEach(function(baseR, rIdx){
      ctx.beginPath();
      for(var i = 0; i <= segs; i++){
        var ang = (i / segs) * Math.PI * 2, ripple = Math.sin(ang * 3 - t * 1.1 + rIdx) * (5 + s * 6);
        var p = project3D(Math.cos(ang) * baseR, ripple, Math.sin(ang) * baseR, cam);
        if(i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = 'rgba(' + th.waveColor + ', ' + ((0.10 + rIdx * 0.035) * visibility).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.55, (0.95 - rIdx * 0.15) * Math.min(1.2, cam.zoom));
      ctx.stroke();
    });
    for(var k = 0; k < 18; k++){
      var a = (k / 18) * Math.PI * 2 + t * 0.04;
      var pIn = project3D(Math.cos(a) * rings[0], Math.sin(a * 3 - t * 1.1) * (5 + s * 6), Math.sin(a) * rings[0], cam);
      var pOut = project3D(Math.cos(a) * rings[2], Math.sin(a * 3 - t * 1.1 + 2) * (5 + s * 6), Math.sin(a) * rings[2], cam);
      ctx.beginPath(); ctx.strokeStyle = 'rgba(' + th.waveColor + ', ' + (0.075 * visibility).toFixed(3) + ')';
      ctx.lineWidth = 0.6; ctx.moveTo(pIn.x, pIn.y); ctx.lineTo(pOut.x, pOut.y); ctx.stroke();
    }
    ctx.restore();
  }

  /* Braços espirais em linha contínua tricolor */
  function drawGalaxySpiralLines(cam, t, s, visibility){
    if(visibility <= 0.01) return;
    var th = TH(), steps = 110;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if(!th.isLight) ctx.globalCompositeOperation = 'lighter';
    for(var arm = 0; arm < 3; arm++){
      var pts = [];
      for(var i = 0; i <= steps; i++){
        var frac = i / steps, pt = getSpiralArmPoint(arm, frac, t, s), p = project3D(pt.x, pt.y, pt.z, cam);
        p.frac = frac; pts.push(p);
      }
      for(i = 0; i < steps; i++){
        var p0 = pts[i], p1 = pts[i + 1], env = Math.sin(p0.frac * Math.PI);
        ctx.beginPath(); ctx.strokeStyle = sampleTriColor(p0.frac * 0.85 + arm * 0.33 - t * 0.05);
        ctx.globalAlpha = ((th.isLight ? 0.14 : 0.12) + env * (th.isLight ? 0.45 : 0.56)) * visibility;
        ctx.lineWidth = Math.max(0.55, (0.65 + env * 1.25) * Math.min(1.2, p0.scale));
        ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* Núcleo, jatos e Sankofa (o Sankofa leva ao vídeo sobre Nêgo Bispo) */
  function placeLink(el, x, y, d){
    if(!el) return;
    el.style.width = el.style.height = d.toFixed(1) + 'px';
    el.style.transform = 'translate3d(' + (x - d / 2).toFixed(1) + 'px,' + (y - d / 2).toFixed(1) + 'px,0)';
    var up = y > H * 0.66, end = x + 130 > W;
    if(el._up !== up){ el.classList.toggle('tip-up', up); el._up = up; }
    if(el._end !== end){ el.classList.toggle('tip-end', end); el._end = end; }
  }
  function drawGalacticCoreAndJets(cam, t, s, visibility, ga){
    ga = ga == null ? 1 : ga;
    var th = TH(), cp = project3D(0, 0, 0, cam);
    var coreR = Math.max(22, Math.min(48, 30 * cp.scale * (anim.coreHover ? 1.1 : 1) * (1 + anim.corePulse * 0.18)));
    ctx.save(); ctx.globalAlpha = ga;
    if(visibility > 0.02){
      var jh = 155 + s * 65, top = project3D(0, -jh, 0, cam), bot = project3D(0, jh, 0, cam);
      ctx.save();
      if(!th.isLight) ctx.globalCompositeOperation = 'screen';
      [[top, th.jetColorA], [bot, th.jetColorB]].forEach(function(j){
        var g = ctx.createLinearGradient(cp.x, cp.y, j[0].x, j[0].y);
        g.addColorStop(0, 'rgba(' + j[1] + ', ' + (0.42 * visibility).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(' + j[1] + ', ' + (0.16 * visibility).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(' + j[1] + ', 0)');
        ctx.strokeStyle = g; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(4, coreR * 0.52);
        ctx.beginPath(); ctx.moveTo(cp.x, cp.y); ctx.lineTo(j[0].x, j[0].y); ctx.stroke();
        ctx.lineWidth = Math.max(1.2, coreR * 0.14); ctx.stroke();
      });
      ctx.restore();
    }
    var halo = ctx.createRadialGradient(cp.x, cp.y, coreR * 0.72, cp.x, cp.y, coreR * (2.05 + (anim.coreHover ? 0.35 : 0)));
    halo.addColorStop(0, th.ringColor);
    halo.addColorStop(0.45, 'rgba(' + th.spineColor + ', ' + (anim.coreHover ? 0.34 : 0.18) + ')');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cp.x, cp.y, coreR * 2.4, 0, Math.PI * 2); ctx.fill();
    var cg = ctx.createRadialGradient(cp.x, cp.y, coreR * 0.1, cp.x, cp.y, coreR);
    cg.addColorStop(0, th.coreInner); cg.addColorStop(1, th.coreOuter);
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cp.x, cp.y, coreR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = th.ringColor; ctx.lineWidth = anim.coreHover ? 2.2 : 1.4;
    ctx.beginPath(); ctx.arc(cp.x, cp.y, coreR, 0, Math.PI * 2); ctx.stroke();
    /* anel discreto que pulsa: indica que o Sankofa leva a uma referência */
    var pulse = (t * 0.6) % 1;
    ctx.globalAlpha = ga * (anim.coreHover ? 0.85 : 0.4) * (1 - pulse);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cp.x, cp.y, coreR * (1.15 + pulse * 0.6), 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = ga;
    ctx.save(); ctx.translate(cp.x, cp.y); drawSankofaBirdGlyph(coreR * 1.42); ctx.restore();
    placeLink(linkCore, cp.x, cp.y, Math.max(54, Math.round(coreR * 2.35)));
    ctx.restore();
  }

  function drawSpiralAdinkraStars(cam, t, s, visibility){
    if(visibility <= 0.01) return;
    var th = TH(), grow = lerp(0.9, 1.38, s);
    for(var i = 0; i < SPIRAL_ADINKRA_STARS.length; i++){
      var st = SPIRAL_ADINKRA_STARS[i], b = getSpiralArmPoint(st.arm, st.frac, t, s);
      var ja = b.ang + st.angleJitter + t * st.orbitSpeed;
      var p = project3D(b.x + Math.cos(ja) * st.radialJitter, b.y + st.yJitter * (0.35 + s * 0.65), b.z + Math.sin(ja) * st.radialJitter, cam);
      var tw = 0.62 + 0.38 * Math.sin(t * 2.0 + st.twinklePhase);
      var size = Math.min(8.6, Math.max(2.9, st.baseSize * grow * Math.min(1.08, p.scale * 0.9)));
      var col = th.adinkraColors[i % th.adinkraColors.length];
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(st.rot + t * 0.1);
      ctx.globalAlpha = st.alpha * tw * visibility;
      if(st.type === 'aya') drawAyaGlyph(col, size); else drawOdoGlyph(col, size);
      ctx.restore();
    }
  }

  function drawHelicalOrbit(cam, t, s, visibility){
    if(visibility <= 0.01) return;
    var th = TH(), steps = 180, helixR = 9 + s * 5.5, coils = 15;
    var headAngle = t * 0.28 + s * Math.PI * 2.1, trailArc = lerp(Math.PI * 1.75, Math.PI * 3.1, s);
    var spine = [], helix = [], head3D = { x: 0, y: 0, z: 0 };
    for(var i = 0; i <= steps; i++){
      var frac = i / steps, mainAng = headAngle - (1 - frac) * trailArc;
      var orbitR = lerp(162, 128 + Math.sin(frac * Math.PI) * 14, s);
      var waveY = (frac - 0.5) * 350 * s + Math.sin(mainAng * 2 - t * 0.8) * (7 * (1 - s * 0.3));
      var sx = Math.cos(mainAng) * orbitR, sz = Math.sin(mainAng) * orbitR;
      if(i === steps) head3D = { x: sx, y: waveY, z: sz };
      var sp = project3D(sx, waveY, sz, cam); sp.frac = frac; spine.push(sp);
      var ca = frac * Math.PI * 2 * coils - t * 1.65, lr = helixR * (0.2 + 0.8 * Math.sin(frac * Math.PI));
      var hp = project3D(sx + Math.cos(mainAng) * Math.cos(ca) * lr, waveY + Math.sin(ca) * lr, sz + Math.sin(mainAng) * Math.cos(ca) * lr, cam);
      hp.frac = frac; helix.push(hp);
    }
    ctx.save(); ctx.lineCap = 'round';
    if(!th.isLight) ctx.globalCompositeOperation = 'lighter';
    for(i = 0; i < steps; i++){
      var a = spine[i], b = spine[i + 1];
      ctx.beginPath(); ctx.strokeStyle = 'rgba(' + th.spineColor + ', ' + ((0.08 + a.frac * 0.34) * visibility).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.6, 1.05 * a.scale); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for(i = 0; i < steps; i++){
      var c = helix[i], d = helix[i + 1];
      ctx.beginPath(); ctx.strokeStyle = sampleTriColor(c.frac * 1.25 - t * 0.09);
      ctx.globalAlpha = (0.2 + c.frac * 0.62) * visibility;
      ctx.lineWidth = Math.max(0.7, 1.4 * c.scale * (0.45 + c.frac * 0.55));
      ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    }
    ctx.restore();
    var head = spine[steps], sunR = Math.max(3.6, 7.2 * head.scale);
    var sg = ctx.createRadialGradient(head.x, head.y, 0.8, head.x, head.y, sunR * 2.8);
    sg.addColorStop(0, 'rgba(255, 252, 240, ' + visibility.toFixed(3) + ')');
    sg.addColorStop(0.28, 'rgba(246, 212, 138, ' + (0.82 * visibility).toFixed(3) + ')');
    sg.addColorStop(0.6, 'rgba(214, 134, 68, ' + (0.24 * visibility).toFixed(3) + ')');
    sg.addColorStop(1, 'rgba(214, 134, 68, 0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(head.x, head.y, sunR * 2.8, 0, Math.PI * 2); ctx.fill();
    var grow = lerp(0.92, 1.38, s);
    for(i = 0; i < ORBIT_SATELLITES.length; i++){
      var sat = ORBIT_SATELLITES[i], an = sat.phase + t * sat.speed;
      var q = project3D(head3D.x + Math.cos(an) * sat.orbitRadius, head3D.y + Math.sin(an + sat.tilt) * sat.orbitRadius * 0.45, head3D.z + Math.sin(an) * sat.orbitRadius, cam);
      var size = Math.min(8.0, Math.max(3.0, sat.baseSize * grow * Math.min(1.08, q.scale * 0.9)));
      var col = th.adinkraColors[(i + 1) % th.adinkraColors.length];
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(an * 0.35); ctx.globalAlpha = sat.alpha * visibility;
      if(sat.type === 'aya') drawAyaGlyph(col, size); else drawOdoGlyph(col, size);
      ctx.restore();
    }
  }

  function drawAdinkraStarfield(s, t, visibility){
    if(visibility <= 0.01) return;
    var th = TH(), grow = lerp(0.9, 1.35, s);
    for(var i = 0; i < BG_ADINKRA_STARS.length; i++){
      var st = BG_ADINKRA_STARS[i], sy = ((st.y - s * st.parallax) % 1 + 1) % 1;
      var tw = 0.58 + 0.42 * Math.sin(t * 1.6 + st.twinklePhase);
      var col = th.adinkraColors[(i + 2) % th.adinkraColors.length];
      ctx.save(); ctx.translate(st.x * W, sy * H); ctx.rotate(st.rot);
      ctx.globalAlpha = (th.isLight ? st.alpha * 1.2 : st.alpha) * tw * visibility;
      if(st.type === 'aya') drawAyaGlyph(col, Math.min(7.0, st.baseSize * grow)); else drawOdoGlyph(col, Math.min(7.0, st.baseSize * grow));
      ctx.restore();
    }
  }

  /* ---------- Linha guia: o ciclo vira uma linha que leva a arte do centro até o seu lugar ---------- */
  function drawGuideLine(a, b, v, t){
    var uH = easeInOutCubic(smoothstep(0.08, 0.80, v)), uT = easeInOutCubic(smoothstep(0.30, 0.97, v));
    if(uH - uT < 0.003) return;
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.sqrt(dx * dx + dy * dy);
    if(L < 30) return;
    var th = TH(), nx = -dy / L, ny = dx / L, bend = Math.min(L * 0.32, H * 0.28);
    var p1x = a.x + dx * 0.3 + nx * bend, p1y = a.y + dy * 0.3 + ny * bend;
    var p2x = a.x + dx * 0.7 - nx * bend, p2y = a.y + dy * 0.7 - ny * bend;
    var n = 96, pts = [], i;
    for(i = 0; i <= n; i++){
      var u = lerp(uT, uH, i / n), m = 1 - u;
      pts.push({ u: u, k: i / n,
        x: m * m * m * a.x + 3 * m * m * u * p1x + 3 * m * u * u * p2x + u * u * u * b.x,
        y: m * m * m * a.y + 3 * m * m * u * p1y + 3 * m * u * u * p2y + u * u * u * b.y });
    }
    for(i = 0; i <= n; i++){
      var pa = pts[Math.max(0, i - 1)], pb = pts[Math.min(n, i + 1)], tx = pb.x - pa.x, ty = pb.y - pa.y, tl = Math.sqrt(tx * tx + ty * ty) || 1;
      pts[i].nx = -ty / tl; pts[i].ny = tx / tl;
    }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if(!th.isLight) ctx.globalCompositeOperation = 'lighter';
    var seg, k, env;
    if(!th.isLight){
      for(i = 0; i < n; i += 2){
        seg = pts[i]; k = seg.k; env = Math.pow(k, 0.6);
        ctx.beginPath(); ctx.strokeStyle = sampleTriColor(k * 0.9 - t * 0.05);
        ctx.globalAlpha = 0.05 + env * 0.16; ctx.lineWidth = 3 + env * 5;
        ctx.moveTo(seg.x, seg.y); ctx.lineTo(pts[Math.min(n, i + 2)].x, pts[Math.min(n, i + 2)].y); ctx.stroke();
      }
    }
    for(i = 0; i < n; i++){
      seg = pts[i]; k = seg.k; env = Math.pow(k, 0.65);
      ctx.beginPath(); ctx.strokeStyle = sampleTriColor(k * 0.9 - t * 0.05);
      ctx.globalAlpha = (th.isLight ? 0.22 : 0.16) + env * (th.isLight ? 0.68 : 0.78);
      ctx.lineWidth = 0.8 + env * 2.6;
      ctx.moveTo(seg.x, seg.y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y); ctx.stroke();
    }
    /* duas fitas helicoidais envolvem a linha: o ciclo e a espiral caminhando juntos */
    for(var strand = 0; strand < 2; strand++){
      var prev = null;
      for(i = 0; i <= n; i++){
        seg = pts[i]; k = seg.k;
        var amp = 3 + 9 * Math.sin(Math.PI * Math.min(1, k * 1.08));
        var off = amp * Math.sin(seg.u * L / 15 - t * 5 + strand * Math.PI);
        var q = { x: seg.x + seg.nx * off, y: seg.y + seg.ny * off };
        if(prev){
          ctx.beginPath(); ctx.strokeStyle = sampleTriColor(k * 1.2 + strand * 0.33 - t * 0.08);
          ctx.globalAlpha = (0.12 + k * 0.55) * (th.isLight ? 0.9 : 1); ctx.lineWidth = 0.6 + k * 0.9;
          ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        prev = q;
      }
    }
    var hd = pts[n], hr = 4.2;
    var hg = ctx.createRadialGradient(hd.x, hd.y, 0.4, hd.x, hd.y, hr * 3.4);
    hg.addColorStop(0, th.isLight ? 'rgba(' + th.spineColor + ', 0.95)' : 'rgba(255, 252, 240, 0.98)');
    hg.addColorStop(0.35, 'rgba(' + th.spineColor + ', 0.6)');
    hg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.globalAlpha = 1; ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(hd.x, hd.y, hr * 3.4, 0, Math.PI * 2); ctx.fill();
    var sp = hr * (2.2 + 0.4 * Math.sin(t * 3.2));
    ctx.strokeStyle = th.isLight ? 'rgba(' + th.spineColor + ', 0.6)' : 'rgba(255, 246, 220, 0.7)'; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(hd.x - sp, hd.y); ctx.lineTo(hd.x + sp, hd.y); ctx.moveTo(hd.x, hd.y - sp); ctx.lineTo(hd.x, hd.y + sp); ctx.stroke();
    ctx.restore();
  }

  /* ---------- Abertura ---------- */
  var tipTimer = 0;
  function startVoyage(){
    if(animOff() || contrastOn()){ endVoyage(false); return; }
    anim.voyActive = true; anim.voyStart = 0; anim.place = 0; anim.voySwitched = false;
    document.body.classList.add('art-travel');
  }
  function endVoyage(showTip){
    anim.voyActive = false; anim.place = 1;
    anim.lastScroll = performance.now();
    document.body.classList.remove('art-travel', 'intro-active');
    if(showTip && linkCore){
      /* ao chegar, o Sankofa mostra por alguns segundos que leva ao vídeo */
      linkCore.classList.add('tip-show'); clearTimeout(tipTimer);
      tipTimer = setTimeout(function(){ linkCore.classList.remove('tip-show'); }, 4200);
    }
  }
  function startIntro(){
    endVoyage(false);
    anim.introActive = true; anim.introStart = 0; anim.introProgress = 0;
    anim.spaceBlend = 1; anim.currentUnfold = 0; anim.currentPitch = 1.5; anim.place = 0;
    anim.latch = 0; anim.away = false; anim.idle = false;
    document.body.classList.add('intro-active');
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateScrollTarget(); anim.scroll = anim.targetScroll;
    sync();
  }
  function finishIntro(instant){
    if(!anim.introActive && !document.body.classList.contains('intro-active')) return;
    var wasActive = anim.introActive;
    anim.introActive = false; anim.introProgress = 1;
    /* o texto do topo volta quando o ciclo já virou linha e saiu do centro (ver travessia) */
    if(instant || !wasActive || animOff()){ document.body.classList.remove('intro-active'); }
    if(instant){ anim.spaceBlend = 0; endVoyage(false); }
    else if(wasActive) startVoyage();
    requestDraw();
  }
  window.gilIntro = { start: startIntro, finish: finishIntro, active: function(){ return anim.introActive; } };

  var lastBar = '', textRight = 0;
  function frame(now, still){
    if(contrastOn()) return;
    if(!still){
      anim.time += 0.010;
      anim.scroll += (anim.targetScroll - anim.scroll) * 0.045;
      anim.hero += (anim.heroTarget - anim.hero) * 0.08;
      anim.corePulse *= 0.88; if(anim.corePulse < 0.005) anim.corePulse = 0;
    } else {
      anim.scroll = anim.targetScroll; anim.hero = anim.heroTarget;
    }
    var flare = 0, helixAlpha = 1, targetUnfold = 0, targetPitch = 1.5, introZoom = 1, introYaw = 0;
    if(anim.introActive && !still){
      /* abertura: começa no círculo (com a ignição solar) e se abre em espiral */
      if(!anim.introStart) anim.introStart = now;
      var p = clamp01((now - anim.introStart) / anim.introDuration);
      anim.introProgress = p;
      flare = easeOutCubic(smoothstep(0.0, 0.14, p)) * (1 - smoothstep(0.18, 0.46, p));
      helixAlpha = smoothstep(0.04, 0.20, p);
      introZoom = lerp(0.60, 1.0, easeOutCubic(smoothstep(0.04, 0.30, p)));
      var toSpiral = easeInOutCubic(smoothstep(0.30, 0.74, p));
      targetUnfold = toSpiral * 0.94; targetPitch = lerp(1.50, 0.26, toSpiral);
      introYaw = toSpiral * 1.15;
      anim.spaceBlend = 1 - smoothstep(0.72, 1.0, p);
      if(p >= 1){ anim.introActive = false; anim.spaceBlend = 0; startVoyage();
        document.dispatchEvent(new CustomEvent('gil:evento', { detail: { evento: 'intro_action', params: { action: 'completed' } } })); }
    } else {
      anim.spaceBlend = still ? 0 : anim.spaceBlend + (0 - anim.spaceBlend) * 0.06;
      if(anim.spaceBlend < 0.004) anim.spaceBlend = 0;
      /* parada no topo por 5 s: o círculo se abre devagar em espiral */
      var atTop = !anim.away && window.scrollY < window.innerHeight * 0.15;
      if(!still && atTop && !anim.voyActive && anim.latch < 1 && now - anim.lastScroll > 5000){ anim.latch = 1; anim.idle = true; }
      /* a espiral alcançada fica guardada: só volta ao círculo quando a pessoa retorna ao topo */
      targetUnfold = anim.latch; targetPitch = lerp(1.50, 0.26, anim.latch);
    }

    /* travessia: a espiral do centro se recolhe numa linha que leva a arte até o lado do texto, onde se fecha em ciclo */
    var G = 1, arcFrac = 1, voyV = -1, contract = 0, freeze = false;
    if(anim.introActive){ anim.place = 0; }
    else if(anim.voyActive && !still){
      if(!anim.voyStart) anim.voyStart = now;
      voyV = clamp01((now - anim.voyStart) / anim.voyDuration);
      if(voyV < 0.5){
        anim.place = 0; freeze = true;
        G = 1 - smoothstep(0.10, 0.40, voyV);
        contract = easeInOutCubic(smoothstep(0.0, 0.40, voyV));
      } else {
        if(!anim.voySwitched){ anim.voySwitched = true; anim.currentUnfold = targetUnfold; anim.currentPitch = targetPitch; }
        anim.place = 1;
        G = smoothstep(0.66, 0.97, voyV);
        arcFrac = lerp(0.05, 1, easeOutCubic(smoothstep(0.6, 1, voyV)));
      }
      if(voyV >= 0.4 && document.body.classList.contains('intro-active')) document.body.classList.remove('intro-active');
      if(voyV >= 1){ endVoyage(true); voyV = -1; G = 1; arcFrac = 1; }
    } else {
      if(anim.voyActive) endVoyage(false);
      anim.place = 1;
    }

    var follow = still ? 1 : freeze ? 0 : anim.introActive ? 0.095 : anim.idle ? 0.012 : 0.045;
    anim.currentUnfold += (targetUnfold - anim.currentUnfold) * follow;
    anim.currentPitch += (targetPitch - anim.currentPitch) * follow;
    if(anim.idle && Math.abs(anim.currentUnfold - targetUnfold) < 0.01) anim.idle = false;

    var th = TH();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    var bg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.06, W * 0.5, H * 0.5, Math.max(W, H) * 0.78);
    bg.addColorStop(0, th.bgInner); bg.addColorStop(1, th.bgOuter);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawCosmicNebula(th, anim.scroll, anim.time);
    if(!th.isLight) drawNasaSpaceDust(0.55 + anim.spaceBlend * 0.45, anim.time);
    if(anim.spaceBlend > 0.005){
      ctx.save(); ctx.globalAlpha = anim.spaceBlend;
      var sgr = ctx.createRadialGradient(W * 0.5, H * 0.5, 0, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
      sgr.addColorStop(0, '#0B0C10'); sgr.addColorStop(0.55, '#040507'); sgr.addColorStop(1, '#010102');
      ctx.fillStyle = sgr; ctx.fillRect(0, 0, W, H); ctx.restore();
      drawNasaSpaceDust(anim.spaceBlend, anim.time);
    }

    var s = anim.scroll, unfold = anim.currentUnfold;
    var ouro = 1 - smoothstep(0.08, 0.46, unfold), spiral = smoothstep(0.08, 0.50, unfold);
    drawAdinkraStarfield(s, anim.time, spiral * helixAlpha);
    var isMobile = W < 640;
    var baseScale = isMobile ? Math.min(W * 1.15, H * 0.76) / 560 : Math.min(W, H * 1.25) / 680;
    var zoomFactor = lerp(isMobile ? 0.76 : 0.80, isMobile ? 1.24 : 1.42, s) * introZoom;
    var zoomCenter = zoomFactor * Math.max(0.68, baseScale);
    var shift = (anim.introActive || isMobile) ? 0 : Math.sin(s * Math.PI * 2.5) * (W * 0.07);
    /* no início da página, a arte ocupa o espaço livre ao lado do texto (99.7 = raio do ciclo com zoom 1) */
    var freeRight = W - 40, freeW = freeRight - textRight, heroCx, heroCy, zoomHero;
    if(!isMobile && freeW > 300){
      heroCx = (textRight + freeRight) / 2; heroCy = H * 0.52;
      zoomHero = Math.min(freeW * 0.28, H * 0.25) / 99.7;
    } else {
      /* telas estreitas: canto inferior direito, ao lado do aviso de rolagem e fora do texto */
      heroCx = isMobile ? W * lerp(0.77, 0.71, anim.currentUnfold) : W * 0.5; heroCy = H * (isMobile ? 0.87 : 0.8);
      zoomHero = Math.min(W * 0.15, H * 0.08) / 99.7;
    }
    var mx = (isMobile || !finePointer) ? 0 : anim.mouseX, my = (isMobile || !finePointer) ? 0 : anim.mouseY;
    var settledCx = lerp(heroCx, W * 0.5 + shift, anim.hero), settledCy = lerp(heroCy, H * 0.5, anim.hero);
    function makeCam(pl, u, pitch, k){
      return {
        cx: lerp(W * 0.5, settledCx, pl) + mx * 16,
        cy: lerp(H * 0.5, settledCy, pl) + my * 12,
        fov: 560, camZ: lerp(215, 95, u),
        /* ao lado do texto a espiral fica um pouco menor que o círculo, para caber no espaço livre */
        zoom: lerp(zoomCenter, zoomHero * introZoom * lerp(1, 0.82, u), pl * (1 - anim.hero)) * k,
        pitch: pitch + my * 0.06,
        yaw: anim.time * 0.06 + introYaw + s * 1.9 + mx * 0.12,
        roll: lerp(0.0, 0.14, u)
      };
    }
    var cam = makeCam(anim.place, unfold, anim.currentPitch, anim.place < 0.5 ? 1 - 0.55 * contract : 1);
    var gAll = G * helixAlpha;
    drawOuroborosRing(cam, anim.time, unfold, ouro * gAll, arcFrac);
    drawForestWaveField(cam, anim.time, unfold, spiral * gAll);
    drawGalaxySpiralLines(cam, anim.time, unfold, spiral * gAll);
    drawSpiralAdinkraStars(cam, anim.time, unfold, spiral * gAll);
    drawHelicalOrbit(cam, anim.time, unfold, spiral * gAll);
    if(gAll > 0.004) drawGalacticCoreAndJets(cam, anim.time, unfold, spiral, gAll);
    if(voyV >= 0){
      /* a linha sai do núcleo da espiral e chega à cabeça do ciclo no destino */
      var uD = targetUnfold, ringR = lerp(138, 126, uD), ha = anim.time * 0.42;
      var c0 = makeCam(0, unfold, anim.currentPitch, 1 - 0.55 * contract), c1 = makeCam(1, uD, lerp(1.50, 0.26, uD), 1);
      drawGuideLine(project3D(0, 0, 0, c0),
                    project3D(Math.cos(ha) * ringR, 70 * uD, Math.sin(ha) * ringR, c1), voyV, anim.time);
    }
    if(flare > 0.01) drawNasaSolarFlare(cam.cx, cam.cy, flare, Math.min(W, H) * 0.28, anim.time);

    var bar = (s * 100).toFixed(1) + '%';
    if(bar !== lastBar){ progressBars.forEach(function(b){ if(b) b.style.width = bar; }); lastBar = bar; }
  }

  /* ---------- Laço (pausa sozinho quando as animações estão desligadas) ---------- */
  var running = false, loopId = 0, pending = 0, warned = false;
  /* alguns ambientes (como a página publicada) chamam o quadro sem o horário: usa o relógio da página */
  function clock(now){ return (typeof now === 'number' && isFinite(now)) ? now : performance.now(); }
  /* um quadro com problema não pode parar a arte: registra uma vez e segue para o próximo */
  function safeFrame(now, still){
    try { frame(clock(now), still); }
    catch(err){
      if(!warned){ warned = true; if(window.console) console.warn('Arte do fundo: quadro ignorado', err); }
      try { ctx.setTransform(Math.min(window.devicePixelRatio || 1, 2), 0, 0, Math.min(window.devicePixelRatio || 1, 2), 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } catch(e2){}
    }
  }
  function loop(now){ if(!running) return; loopId = requestAnimationFrame(loop); safeFrame(now, false); }
  function requestDraw(){
    if(running || pending) return;
    pending = requestAnimationFrame(function(now){ pending = 0; safeFrame(now, true); });
  }
  function sync(){
    var should = !animOff() && !contrastOn() && !document.hidden;
    if(should && !running){ running = true; loopId = requestAnimationFrame(loop); }
    else if(!should && running){ running = false; cancelAnimationFrame(loopId); }
    if(!should){ if(anim.introActive) finishIntro(true); requestDraw(); }
  }
  function measureHero(){ var el = document.querySelector('.hero-inner'); textRight = el ? el.getBoundingClientRect().right : 0; }
  function resize(){
    measureHero();
    W = Math.max(320, Math.round(canvas.clientWidth || window.innerWidth));
    H = Math.max(320, Math.round(canvas.clientHeight || window.innerHeight));
    /* celular: até 1,5 pixel por ponto (quase igual à vista e bem mais leve por quadro) */
    var dpr = Math.min(window.devicePixelRatio || 1, W < 640 ? 1.5 : 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    requestDraw();
  }
  /* quanto da espiral a rolagem pede: cresce ao descer e fica completa perto do fim */
  function formOf(sc){ return smoothstep(0.0, 0.75, sc); }
  function trackScroll(){
    var y = window.scrollY, vh = window.innerHeight || 1;
    anim.lastScroll = performance.now();
    if(y > vh * 0.3) anim.away = true;
    if(anim.away && y < vh * 0.15){
      /* voltou ao topo: a espiral retorna ao círculo e o relógio dos 5 s recomeça */
      anim.away = false; anim.idle = false; anim.latch = formOf(anim.targetScroll);
    } else {
      anim.latch = Math.max(anim.latch, formOf(anim.targetScroll));
    }
    requestDraw();
  }
  function updateScrollTarget(){
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    anim.targetScroll = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
    var h = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)));
    anim.heroTarget = h * h * (3 - 2 * h);
    requestDraw();
  }

  window.addEventListener('resize', resize, { passive: true });
  if(window.visualViewport) window.visualViewport.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', function(){
    updateScrollTarget();
    trackScroll();
    if(anim.introActive && window.scrollY > 40) finishIntro(false);
  }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  if(finePointer){
    window.addEventListener('mousemove', function(e){
      if(animOff()) return;
      anim.mouseX = (e.clientX / Math.max(1, W) - 0.5) * 2;
      anim.mouseY = (e.clientY / Math.max(1, H) - 0.5) * 2;
    }, { passive: true });
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class', 'data-contraste'] });
  new MutationObserver(function(){ readTheme(); requestDraw(); }).observe(document.body, { attributes: true, attributeFilter: ['data-tema'] });
  if(linkCore){
    var on = function(){ anim.coreHover = true; requestDraw(); }, off = function(){ anim.coreHover = false; requestDraw(); };
    linkCore.addEventListener('mouseenter', on); linkCore.addEventListener('mouseleave', off);
    linkCore.addEventListener('focus', on); linkCore.addEventListener('blur', off);
    linkCore.addEventListener('click', function(){ anim.corePulse = 1; });
  }

  readTheme();
  resize();
  updateScrollTarget();
  anim.scroll = anim.targetScroll; anim.hero = anim.heroTarget;
  anim.away = window.scrollY > window.innerHeight * 0.3;
  anim.latch = formOf(anim.targetScroll); anim.currentUnfold = anim.latch; anim.currentPitch = lerp(1.50, 0.26, anim.latch);
  anim.lastScroll = performance.now();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ measureHero(); requestDraw(); });
  /* a abertura roda ao chegar no topo da página, com animações ligadas */
  var hashOk = !location.hash || location.hash === '#inicio' || location.hash === '#topo';
  if(!animOff() && !contrastOn() && hashOk && window.scrollY < 40) startIntro();
  else document.body.classList.remove('intro-active');
  sync();
  return window.gilIntro || null;
}
