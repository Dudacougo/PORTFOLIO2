// Separador em curva: o ponto lima percorre a curva com a rolagem
// e para no centro (no topo da ∩ ou no fundo da ∪).
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initSeparators() {
  const separators = [...document.querySelectorAll('[data-separator]')];
  if (!separators.length || reduceMotion.matches) return;

  // A curva do SVG: M0 64 C320 0 960 0 1280 64 (viewBox 1280 × 72).
  const point = (t) => {
    const mt = 1 - t;
    const x = 3 * mt * mt * t * 320 + 3 * mt * t * t * 960 + t * t * t * 1280;
    const y = mt * mt * mt * 64 + t * t * t * 64;
    return { x: x / 1280, y: y / 72 };
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    separators.forEach((sep) => {
      const dot = sep.querySelector('.separator__dot');
      const rect = sep.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > vh + 200) return;
      // 0 quando a curva entra por baixo da tela, 1 quando chega a 55% da altura
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.45)));
      const t = 0.5 * progress; // do canto esquerdo (0) até o centro (0.5)
      const p = point(t);
      const flipped = sep.classList.contains('separator--up');
      dot.style.left = `${p.x * 100}%`;
      dot.style.top = `${(flipped ? 1 - p.y : p.y) * 100}%`;
    });
  };

  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
}
