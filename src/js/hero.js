// Hero: grid no fundo (o quadrado sob o mouse acende em lima e apaga devagar),
// altura em múltiplos do quadrado, ímã na bolinha e nas etiquetas e a mexidinha das etiquetas.
import { grade, reduz } from './grade.js';

export function initHero() {
  const h = document.querySelector('[data-hero]');
  if (!h) return;
  const cv = h.querySelector('canvas');
  const x = cv.getContext('2d');
  let g = grade(), W = 0, H = 0, grain = null, raf = 0, last = 0, hot = '';
  const lit = new Map();

  // granulado do próprio canvas (mesma textura dos separadores)
  const gc = document.createElement('canvas');
  gc.width = gc.height = 160;
  {
    const q = gc.getContext('2d'), im = q.createImageData(160, 160);
    for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = 32; im.data[i + 3] = Math.random() * 11; }
    q.putImageData(im, 0, 0);
  }

  // altura: múltiplo do quadrado; no desktop ocupa a tela abaixo do menu
  function altura() {
    h.style.height = '';
    h.style.minHeight = '0';
    const nat = h.offsetHeight;
    const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0;
    const alvo = window.innerWidth >= 1024 ? Math.max(nat, window.innerHeight - hdr) : nat;
    h.style.height = Math.ceil(alvo / g.c - 0.01) * g.c + 'px';
  }

  function size() {
    g = grade();
    document.documentElement.style.setProperty('--c', g.c + 'px');
    document.documentElement.style.setProperty('--sx', g.sx + 'px');
    altura();
    const d = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    grain = x.createPattern(gc, 'repeat');
    draw();
    h.dispatchEvent(new Event('hx:size'));
  }

  function draw() {
    x.fillStyle = '#fff';
    x.fillRect(0, 0, W, H);
    for (const [key, v] of lit) {
      const [a, b] = key.split(',').map(Number);
      x.fillStyle = 'rgba(247,253,225,' + Math.max(0, v).toFixed(3) + ')';
      x.fillRect(g.sx + a * g.c, b * g.c, g.c, g.c);
    }
    x.strokeStyle = '#e9e9e9';
    x.lineWidth = 1;
    x.beginPath();
    for (let X = g.sx; X < W; X += g.c) { if (X < 1) continue; const u = Math.round(X) + 0.5; x.moveTo(u, 0); x.lineTo(u, H); }
    for (let Y = 0; Y < H; Y += g.c) { const u = Math.round(Y) + 0.5; x.moveTo(0, u); x.lineTo(W, u); }
    x.stroke();
    x.fillStyle = grain;
    x.fillRect(0, 0, W, H);
  }

  function loop(now) {
    const dt = Math.min(60, now - (last || now));
    last = now;
    for (const [k, v] of lit) { const n = k === hot ? 1 : v - dt / 1600; if (n <= 0) lit.delete(k); else lit.set(k, n); }
    draw();
    raf = lit.size > (hot && lit.has(hot) ? 1 : 0) ? requestAnimationFrame(loop) : 0;
    if (!raf) last = 0;
  }
  function heat(px, py) {
    const r = cv.getBoundingClientRect(), X = px - r.left, Y = py - r.top;
    hot = Y > 0 && Y < H && X > 0 && X < W ? Math.floor((X - g.sx) / g.c) + ',' + Math.floor(Y / g.c) : '';
    if (hot) lit.set(hot, 1);
    if (!raf) raf = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', size);
  document.fonts.ready.then(size);
  size();
  if (reduz.matches) return;

  // ímã: a bolinha e as etiquetas são puxadas pelo mouse e voltam como mola
  const P = [['.hx__bola', 260, 28], ['.etq--lima', 280, 20], ['.etq--azul', 280, 20]]
    .map(([q, R, max]) => ({ el: h.querySelector(q), R, max, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }));
  let mr = 0;
  function tick() {
    let on = false;
    for (const p of P) {
      p.vx = (p.vx + (p.tx - p.x) * 0.09) * 0.8;
      p.vy = (p.vy + (p.ty - p.y) * 0.09) * 0.8;
      p.x += p.vx; p.y += p.vy;
      const go = Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y) > 0.05;
      if (!go) { p.x = p.tx; p.y = p.ty; p.vx = p.vy = 0; }
      p.el.style.translate = p.x.toFixed(2) + 'px ' + p.y.toFixed(2) + 'px';
      on = on || go;
    }
    mr = on ? requestAnimationFrame(tick) : 0;
  }
  const go = () => { if (!mr) mr = requestAnimationFrame(tick); };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    heat(e.clientX, e.clientY);
    for (const p of P) {
      if (!p.el.offsetParent) continue;
      const b = p.el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2 - p.x), dy = e.clientY - (b.top + b.height / 2 - p.y), d = Math.hypot(dx, dy);
      if (d < p.R && d > 1) { const k = Math.min(p.max, d * 0.5, (1 - d / p.R) * p.max * 2); p.tx = (dx / d) * k; p.ty = (dy / d) * k; }
      else p.tx = p.ty = 0;
    }
    go();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    hot = '';
    for (const p of P) p.tx = p.ty = 0;
    go();
    if (!raf) raf = requestAnimationFrame(loop);
  });

  // etiquetas: mexidinha ao encostar, girando a partir da setinha
  h.querySelectorAll('.etq').forEach((el, i) => {
    let a = null;
    el.addEventListener('pointerenter', () => {
      if (a && a.playState === 'running') return;
      const s = i ? -1 : 1;
      a = el.animate([0, -4, 3, -2, 1, 0].map((d) => ({ rotate: d * s + 'deg' })), { duration: 620, easing: 'cubic-bezier(.37,0,.63,1)' });
    });
  });
}
