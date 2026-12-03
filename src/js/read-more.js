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
          animate(collapsedHeight(), content.scrollHeight, () => { content.style.maxHeight = 'none'; });
        } else {
          // Fechar: o texto encolhe suave e o botão fica parado no mesmo lugar da tela
          // (a página acompanha o encolhimento quadro a quadro). Sem rolagem suave
          // automática, que travava no Safari do iPhone.
          const alvo = button;
          const y0 = alvo.getBoundingClientRect().top;
          const de = content.scrollHeight, ate = collapsedHeight();
          const fecha = () => { content.style.maxHeight = ''; setState(false); };
          content.style.transition = 'none';
          if (reduceMotion.matches) {
            fecha();
            pula(window.scrollY + alvo.getBoundingClientRect().top - y0);
          } else {
            const t0 = performance.now(), dur = 450;
            const passo = (t) => {
              // se algo falhar no meio, fecha de vez em vez de travar pela metade
              try { anda(t); } catch (err) { content.style.transition = ''; fecha(); }
            };
            const anda = (t) => {
              const k = Math.min(1, (t - t0) / dur);
              const e = 1 - Math.pow(1 - k, 3); // desacelera no fim
              content.style.maxHeight = `${de + (ate - de) * e}px`;
              pula(window.scrollY + alvo.getBoundingClientRect().top - y0);
              if (k < 1) requestAnimationFrame(passo);
              else { content.style.transition = ''; fecha(); pula(window.scrollY + alvo.getBoundingClientRect().top - y0); }
            };
            requestAnimationFrame(passo);
          }
          root.querySelector('[data-read-more-toggle]')?.focus({ preventScroll: true });
        }
      })
    );

    setState(false);
  });
}
