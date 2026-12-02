// Separador em curva: o ponto lima percorre a curva acompanhando a rolagem.
// Entra pela ponta esquerda quando a curva aparece embaixo da tela e chega
// ao centro (topo da ∩ ou fundo da ∪) quando a curva sobe até 1/4 da tela.
// Rolando de volta, ele volta pela curva. Com movimento reduzido, fica parado no centro.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// A curva do SVG: M0 64 C320 0 960 0 1280 64 (viewBox 1280 × 72)
const point = (t) => {
  const mt = 1 - t;
  const x = 3 * mt * mt * t * 320 + 3 * mt * t * t * 960 + t * t * t * 1280;
  const y = mt * mt * mt * 64 + t * t * t * 64;
  return { x: x / 1280, y: y / 72 };
};

export function initSeparators() {
  const items = [...document.querySelectorAll('[data-separator]')].map((el) => ({
    el,
    dot: el.querySelector('.separator__dot'),
    flipped: el.classList.contains('separator--up'),
    t: 0.5,       // posição atual
    target: 0.5,  // posição desejada
  }));
  if (!items.length || reduceMotion.matches) return;

  const measure = () => {
    const vh = window.innerHeight;
    items.forEach((item) => {
      const top = item.el.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (vh - top) / (vh * 0.75)));
      item.target = 0.5 * progress; // 0 = ponta esquerda, 0.5 = centro
    });
  };

  const draw = (item) => {
    const p = point(item.t);
    item.dot.style.left = `${p.x * 100}%`;
    item.dot.style.top = `${(item.flipped ? 1 - p.y : p.y) * 100}%`;
  };

  measure();
  items.forEach((item) => { item.t = item.target; draw(item); });

  // Suaviza o movimento: o ponto "persegue" a posição da rolagem
  let running = false;
  const loop = () => {
    let moving = false;
    items.forEach((item) => {
      const diff = item.target - item.t;
      if (Math.abs(diff) > 0.0005) { item.t += diff * 0.12; moving = true; draw(item); }
    });
    if (moving) requestAnimationFrame(loop); else running = false;
  };
  const kick = () => { measure(); if (!running) { running = true; requestAnimationFrame(loop); } };

  window.addEventListener('scroll', kick, { passive: true });
  window.addEventListener('resize', kick);
}
