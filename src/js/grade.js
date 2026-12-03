// Grid de quadrados do design VF.
// Desktop e tablet: 16 quadrados na largura do conteúdo (80 px em 1280).
// Celular (< 768): 5 quadrados na largura da tela (78 px em 390).
// O grid continua igual em toda a página: hero, separadores e fundo das cápsulas.
export function grade() {
  const W = document.documentElement.clientWidth;
  if (W < 768) return { W, c: W / 5, sx: 0, left: 0, w0: W, k0: 0, n: 5, mobile: true };
  const pad = Math.max(24, Math.min(80, W * 0.0556));
  const w0 = Math.min(1280, W - 2 * pad);
  const left = (W - w0) / 2;
  const c = w0 / 16;
  const k0 = Math.ceil(left / c) - 1;          // coluna da margem esquerda
  const sx = left - (k0 + 1) * c;              // onde começa a primeira coluna (≤ 0)
  const n = Math.ceil((W - sx) / c);
  return { W, c, sx, left, w0, k0, n, mobile: false };
}

// Desenhos do Figma: "x,y,cor x,y,cor ..." → mapa "coluna,linha" → cor
export function desenho(txt, lado) {
  const m = new Map();
  txt.trim().split(/\s+/).forEach((t) => {
    const [x, y, cor] = t.split(',');
    m.set(Math.round(x / lado) + ',' + Math.round(y / lado), cor);
  });
  return m;
}

// Coluna do código → coluna do Figma (o desktop do Figma tem 18 colunas de 80,
// a primeira é a margem esquerda; em telas maiores o desenho se repete)
export const colunaFigma = (g, k) => (g.mobile ? k : (((k - g.k0) % 18) + 18) % 18);

export const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');


// Arrastar para o lado (baralhos e telas do celular).
// No toque usa eventos de toque: assim que o gesto é claramente lateral, a rolagem
// da página é travada (preventDefault) e o card segue o dedo. Isso evita que o
// Safari do iPhone "roube" o gesto e cancele o arrasto no meio.
// No mouse usa pointer events. Gesto vertical é devolvido para a rolagem normal.
export function gesto(el, { pode, move, fim }) {
  let x0 = null, y0 = 0, dx = 0, lado = null;
  const ini = (x, y, t) => {
    if (!pode(t)) return;
    x0 = x; y0 = y; dx = 0; lado = null;
  };
  const anda = (x, y, e) => {
    if (x0 === null) return;
    dx = x - x0;
    const dy = y - y0;
    if (lado === null) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      lado = Math.abs(dx) > Math.abs(dy);
      if (!lado) { x0 = null; fim(0, false); return; }
    }
    if (e.cancelable) e.preventDefault();
    move(dx);
  };
  const solta = () => {
    if (x0 === null) return;
    x0 = null;
    fim(dx, lado === true);
  };
  el.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) ini(e.touches[0].clientX, e.touches[0].clientY, e.target);
    else solta();
  }, { passive: true });
  el.addEventListener('touchmove', (e) => anda(e.touches[0].clientX, e.touches[0].clientY, e), { passive: false });
  el.addEventListener('touchend', solta);
  el.addEventListener('touchcancel', solta);
  el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') ini(e.clientX, e.clientY, e.target); });
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') anda(e.clientX, e.clientY, e); });
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') solta(); });
  el.addEventListener('dragstart', (e) => e.preventDefault());
}

// Rola a página na hora, sem animação, em qualquer navegador.
// (O site usa scroll-behavior: smooth; o valor "instant" não existe em todo Safari
// e dava erro no iPhone. Aqui o suave é desligado só durante o pulo.)
export function pula(y) {
  const h = document.documentElement, antes = h.style.scrollBehavior;
  h.style.scrollBehavior = 'auto';
  window.scrollTo(0, y);
  h.style.scrollBehavior = antes;
}
