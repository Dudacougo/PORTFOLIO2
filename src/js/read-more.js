// "Ler mais" do case: o card começa recolhido e abre com animação de altura.
// Ao fechar, a página volta suavemente para o topo do card.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initReadMore() {
  document.querySelectorAll('[data-read-more]').forEach((root) => {
    const content = root.querySelector('[data-read-more-content]');
    const buttons = root.querySelectorAll('[data-read-more-toggle]');
    if (!content || !buttons.length) return;

    const collapsedHeight = () => parseFloat(getComputedStyle(root).getPropertyValue('--collapsed')) || 560;

    const setState = (expanded) => {
      root.classList.toggle('is-expanded', expanded);
      buttons.forEach((b) => b.setAttribute('aria-expanded', String(expanded)));
      // O conteúdo escondido fica fora da ordem do Tab
      content.toggleAttribute('inert', false);
      root.querySelectorAll('[data-read-more-hidden]').forEach((el) => el.toggleAttribute('inert', !expanded));
    };

    const animate = (from, to, done) => {
      if (reduceMotion.matches) { done(); return; }
      content.style.maxHeight = `${from}px`;
      content.getBoundingClientRect();
      content.style.transition = 'max-height 600ms cubic-bezier(.2,.7,.2,1)';
      content.style.maxHeight = `${to}px`;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        content.style.transition = '';
        done();
      };
      content.addEventListener('transitionend', (e) => e.propertyName === 'max-height' && finish(), { once: true });
      setTimeout(finish, 700); // garantia, caso o navegador não dispare o evento
    };

    buttons.forEach((button) =>
      button.addEventListener('click', () => {
        const expanded = root.classList.contains('is-expanded');
        if (!expanded) {
          setState(true);
          animate(collapsedHeight(), content.scrollHeight, () => { content.style.maxHeight = 'none'; });
        } else {
          animate(content.scrollHeight, collapsedHeight(), () => {
            content.style.maxHeight = '';
            setState(false);
          });
          root.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
          root.querySelector('[data-read-more-toggle]')?.focus({ preventScroll: true });
        }
      })
    );

    setState(false);
  });
}
