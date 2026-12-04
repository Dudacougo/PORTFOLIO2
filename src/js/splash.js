// Splash de abertura da Home: a tela abre com a mesma grade da hero, os quadradinhos
// lima e azul acendem numa onda que sai do centro e apagam na mesma ordem. Sobra só
// a grade, igual à da hero, então o véu sai sem corte e o nome sobe.
// Só na primeira visita da sessão (sessionStorage) e nunca para quem prefere menos
// movimento. Quem decide se ela roda é o script do <head> (classe "splash" no <html>),
// para a tela já nascer coberta, sem piscar o site antes.
import { grade } from './grade.js';

const IN = 520, HOLD = 160, OUT = 480, WAVE = 520, FADE = 260; // ms
const CORES = ['#f0fcc3', '#dde3ff', '#f0fcc3', '#dde3ff', '#d9f76a']; // lime-200, blue-200, lime-500

export function initSplash() {
  const html = document.documentElement;
  if (!html.classList.contains('splash')) return;
  const hero = document.querySelector('[data-hero]');
  const fim = () => { html.classList.remove('splash'); hero?.classList.add('is-entrando'); };
  try { sessionStorage.setItem('splash', '1'); } catch (e) { /* modo privado: segue sem guardar */ }
  if (!hero) { fim(); return; }

  const cv = document.createElement('canvas');
  cv.className = 'splash__tela';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);

  const comeca = () => {
    // voltou rolado (recarregou no meio da página): não faz sentido abrir na hero
    if (window.scrollY > 0) { cv.remove(); fim(); return; }
    const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1);
    cv.width = W * d; cv.height = H * d;
    const x = cv.getContext('2d');
    x.setTransform(d, 0, 0, d, 0, 0);

    // mesma grade da hero, alinhada com o topo dela
    const g = grade(), c = g.c, sx = g.sx;
    const sy = ((hero.getBoundingClientRect().top % c) + c) % c - c;
    const cols = Math.ceil((W - sx) / c), rows = Math.ceil((H - sy) / c);
    const cx = cols / 2, cy = rows / 2, maxD = Math.hypot(cx, cy);
    let semente = 7;
    const r = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
    const cel = [];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (r() > 0.42) continue;
      const dist = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / maxD;
      cel.push({ i, j, cor: CORES[Math.floor(r() * CORES.length)], t: dist * WAVE + r() * 90 });
    }

    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const t0 = performance.now(), DUR = WAVE + IN + HOLD + OUT + 90;
    const quadro = (now) => {
      const t = now - t0;
      x.globalAlpha = 1;
      x.fillStyle = '#fff';
      x.fillRect(0, 0, W, H);
      for (const q of cel) {
        const a = Math.min(1, Math.max(0, (t - q.t) / IN));
        const b = Math.min(1, Math.max(0, (t - q.t - IN - HOLD) / OUT));
        const s = ease(a) * (1 - ease(b));
        if (s <= 0) continue;
        const k = c * (0.55 + 0.45 * s);
        x.globalAlpha = s;
        x.fillStyle = q.cor;
        x.fillRect(sx + q.i * c + (c - k) / 2, sy + q.j * c + (c - k) / 2, k, k);
      }
      x.globalAlpha = 1;
      x.strokeStyle = '#e9e9e9';
      x.lineWidth = 1;
      x.beginPath();
      for (let X = sx; X < W; X += c) { if (X < 1) continue; const u = Math.round(X) + 0.5; x.moveTo(u, 0); x.lineTo(u, H); }
      for (let Y = sy; Y < H; Y += c) { if (Y < 1) continue; const u = Math.round(Y) + 0.5; x.moveTo(0, u); x.lineTo(W, u); }
      x.stroke();
      if (t < DUR) { requestAnimationFrame(quadro); return; }
      // só sobrou a grade: o véu some e o conteúdo da hero sobe
      fim();
      cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease-out', fill: 'forwards' }).onfinish = () => cv.remove();
    };
    requestAnimationFrame(quadro);
  };
  // espera as fontes para a hero já estar no tamanho final (o grid depende dela)
  Promise.race([document.fonts.ready, new Promise((ok) => setTimeout(ok, 800))]).then(() => requestAnimationFrame(comeca));
}
