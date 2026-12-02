// Cursor próprio (bolinha lima) e aurora que acompanha o mouse.
// Só em computador com mouse; em telas de toque fica o cursor normal.
// Com movimento reduzido, a bolinha segue o mouse sem atraso e a aurora fica parada.
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initCursor() {
  if (!finePointer.matches) return;

  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  // O selo copia o botão Primary 48: texto à esquerda + bolinha com ícone à direita
  cursor.innerHTML = '<span class="cursor__dot"></span><span class="cursor__label"><span class="cursor__text"></span><span class="cursor__icon"></span></span>';
  document.body.appendChild(cursor);
  document.documentElement.classList.add('has-cursor');
  const label = cursor.querySelector('.cursor__text');

  let x = -100, y = -100, cx = x, cy = y;
  let mx = 0, my = 0, ax = 0, ay = 0; // aurora: -1 a 1
  let visible = false;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    mx = x / window.innerWidth * 2 - 1;
    my = y / window.innerHeight * 2 - 1;
    if (!visible) { visible = true; cx = x; cy = y; cursor.classList.add('is-visible'); }

    // Muda o cursor conforme o que está embaixo dele
    const target = e.target instanceof Element ? e.target : null;
    const tag = target?.closest('[data-cursor]');
    const interactive = target?.closest('a, button, [role="button"], summary, label, .mock-screen');
    if (tag) {
      label.textContent = tag.dataset.cursor;
      cursor.dataset.mode = tag.dataset.cursorStyle || 'tag';
    } else if (interactive) {
      cursor.dataset.mode = 'hover';
    } else {
      cursor.dataset.mode = '';
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => { visible = false; cursor.classList.remove('is-visible'); });
  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));

  const root = document.documentElement;
  const tick = () => {
    const ease = reduceMotion.matches ? 1 : 0.22;
    cx += (x - cx) * ease;
    cy += (y - cy) * ease;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;

    if (!reduceMotion.matches) {
      ax += (mx - ax) * 0.04;
      ay += (my - ay) * 0.04;
      root.style.setProperty('--aurora-x', ax.toFixed(4));
      root.style.setProperty('--aurora-y', ay.toFixed(4));
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
