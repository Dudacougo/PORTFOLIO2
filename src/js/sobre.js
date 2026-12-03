// Foto do Sobre: no computador a escadinha de quadrados sobe com o mouse (CSS :hover).
// Em telas de toque não existe hover, então ela sobe sozinha quando a foto aparece
// na tela e desce quando sai, para tocar de novo na próxima passada.
export function initSobre() {
  const f = document.querySelector('.so__foto');
  if (!f || window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  new IntersectionObserver(([e]) => f.classList.toggle('on', e.isIntersecting), { threshold: 0.6 }).observe(f);
}
