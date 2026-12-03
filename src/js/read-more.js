// "Ler mais" do case: o card começa recolhido e abre com animação de altura.
// Ao fechar, a página volta suavemente para o topo do card.
import { pula } from './grade.js';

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
          animate(collapsedHeight(), content.scrollHeight, () => {
            // se a pessoa já fechou no meio da abertura, não reabre
            if (root.classList.contains('is-expanded')) content.style.maxHeight = 'none';
          });
        } else {
          // Fechar: o texto fecha de uma vez e a página se ajusta UMA vez, no mesmo
          // quadro, para o botão continuar no mesmo lugar da tela. Nada de mexer na
          // rolagem quadro a quadro nem de rolagem suave: as duas travavam no Safari
          // do iPhone. A suavidade fica num esmaecer do texto (só opacidade).
          const y0 = button.getBoundingClientRect().top;
          const de = content.scrollHeight, ate = collapsedHeight();
          const topo = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 80) + 16;
          button.focus({ preventScroll: true });
          // Suave (como uma sanfona): o texto encolhe e o botão sobe junto, SEM mexer
          // na rolagem. Só dá para fazer assim quando o botão continua visível no fim.
          if (!reduceMotion.matches && y0 - (de - ate) >= topo) {
            content.style.transition = 'none';
            content.style.maxHeight = `${de}px`;
            setState(false);
            content.getBoundingClientRect();
            content.style.transition = 'max-height 480ms cubic-bezier(.23,1,.32,1)';
            content.style.maxHeight = `${ate}px`;
            let ok = false;
            const fim = () => { if (ok) return; ok = true; content.style.transition = ''; if (!root.classList.contains('is-expanded')) content.style.maxHeight = ''; };
            content.addEventListener('transitionend', (e) => e.propertyName === 'max-height' && fim(), { once: true });
            setTimeout(fim, 600);
            return;
          }
          content.style.transition = '';
          content.style.maxHeight = '';
          setState(false);
          pula(window.scrollY + button.getBoundingClientRect().top - y0);
          if (!reduceMotion.matches) {
            content.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
          }
        }
      })
    );

    setState(false);
  });
}
