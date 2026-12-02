// Faixa contornada do footer: rola sem parar para a esquerda,
// acelera quando a página rola e fica lenta com o mouse em cima.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initFaixa() {
  document.querySelectorAll('[data-faixa]').forEach((faixa) => {
    const track = faixa.querySelector('.faixa__track');
    if (!track || reduceMotion.matches || !track.animate) return;

    // A trilha tem dois grupos iguais: andar a largura de um grupo dá a volta sem emenda.
    const animation = track.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }],
      { duration: 40000, iterations: Infinity }
    );

    let hover = false;
    let boost = 0;
    let lastY = window.scrollY;

    const apply = () => {
      const base = hover ? 0.3 : 1;
      animation.playbackRate = base + boost;
    };

    window.addEventListener('scroll', () => {
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      boost = Math.min(4, boost + delta / 60);
      apply();
    }, { passive: true });

    // O impulso da rolagem vai sumindo aos poucos
    const decay = () => {
      if (boost > 0.01) { boost *= 0.92; apply(); }
      else if (boost !== 0) { boost = 0; apply(); }
      requestAnimationFrame(decay);
    };
    requestAnimationFrame(decay);

    faixa.addEventListener('pointerenter', () => { hover = true; apply(); });
    faixa.addEventListener('pointerleave', () => { hover = false; apply(); });

    // Pausa quando a faixa não está na tela (economiza bateria)
    new IntersectionObserver(([entry]) => {
      entry.isIntersecting ? animation.play() : animation.pause();
    }).observe(faixa);
  });
}
