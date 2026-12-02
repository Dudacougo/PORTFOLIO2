// Entradas ao rolar: blocos com .reveal aparecem com fade + subida curta,
// e os grifos lima (.grifo) crescem da esquerda quando chegam a 75% da tela.
export function initReveal() {
  const targets = document.querySelectorAll('.reveal, .grifo');
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -25% 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}
