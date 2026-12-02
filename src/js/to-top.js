// Botão flutuante "Voltar ao topo": aparece depois da primeira dobra,
// rola até o topo e devolve o foco para o início do conteúdo.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initToTop() {
  const button = document.querySelector('[data-to-top]');
  if (!button) return;

  const update = () => button.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.9);
  update();
  window.addEventListener('scroll', update, { passive: true });

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    const main = document.querySelector('main');
    main?.focus({ preventScroll: true });
  });
}
