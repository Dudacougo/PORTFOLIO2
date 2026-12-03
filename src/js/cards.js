// Cards de projeto:
// · com mouse, o cursor vira a setinha com cápsula ("Concluído" ou "Em desenvolvimento");
// · no celular, os dois cards viram um baralho (arrastar ou usar as setas).
import { reduz } from './grade.js';

const CONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.05 10.966a5 2.5 0 0 1-8.1 0"/><path d="m16.923 14.049 4.48 2.04a1 1 0 0 1 .001 1.831l-8.574 3.9a2 2 0 0 1-1.66 0l-8.574-3.91a1 1 0 0 1 0-1.83l4.484-2.04"/><path d="M16.949 14.14a5 2.5 0 1 1-9.9 0L10.063 3.5a2 2 0 0 1 3.874 0z"/><path d="M9.194 6.57a5 2.5 0 0 0 5.61 0"/></svg>';
const TEXTO = { lima: 'Concluído', azul: CONE + 'Em desenvolvimento' };

function cursor() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const z = document.createElement('div');
  z.className = 'cz';
  z.setAttribute('aria-hidden', 'true');
  z.innerHTML = '<div class="cz__b"><svg class="cz__p" viewBox="0 0 32 32"><use href="#i-seta"/></svg><span class="cz__t"></span></div>';
  document.body.append(z);
  const T = z.querySelector('.cz__t');
  let w = 0;
  document.documentElement.classList.add('cz-on');
  const mv = (e) => {
    if (e.pointerType !== 'mouse') return;
    z.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    z.classList.toggle('esq', e.clientX + w + 36 > document.documentElement.clientWidth);
    z.classList.toggle('cima', e.clientY + 96 > window.innerHeight);
  };
  document.querySelectorAll('[data-cz]').forEach((c) => {
    const k = c.dataset.cz;
    c.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      T.innerHTML = TEXTO[k];
      z.classList.remove('cz--lima', 'cz--azul');
      z.classList.add('cz--' + k, 'on');
      w = T.offsetWidth;
      mv(e);
    });
    c.addEventListener('pointermove', mv);
    c.addEventListener('pointerleave', () => z.classList.remove('on'));
  });
}

// Baralho (só no celular): o card da frente sai para o lado e o próximo sobe.
// Serve para os projetos da Home e para as 5 frentes do case.
function baralho(root) {
  const L = root.querySelector('[data-deck-list]') || root.querySelector('.cs__l');
  const C = [...L.querySelectorAll(':scope > [data-deck-item], :scope > .cc')];
  const nav = root.querySelector('.pj__nav') || root.nextElementSibling;
  const N = nav.querySelector('.pj__n b');
  const [bp, bn] = nav.querySelectorAll('.pj__b');
  const mq = window.matchMedia('(max-width: 767.98px)');
  let i = 0;
  nav.style.setProperty('--n', C.length);

  const pos = () => {
    C.forEach((c, k) => {
      const p = (k - i + C.length) % C.length;
      if (mq.matches) { c.dataset.pos = p; c.inert = p > 0; }
      else { delete c.dataset.pos; c.inert = false; }
    });
    // o card de trás aparece só como uma beirada da altura do da frente
    if (mq.matches) root.style.setProperty('--h-frente', C[i].offsetHeight + 'px');
  };
  const ui = () => { N.textContent = '0' + (i + 1); nav.style.setProperty('--k', i); pos(); };
  const troca = (d) => {
    const f = C[i];
    f.classList.add('sai');
    f.style.transform = `translateX(${(d > 0 ? -1 : 1) * 120}%) rotate(${d > 0 ? -8 : 8}deg)`;
    setTimeout(() => {
      i = (i + d + C.length) % C.length;
      f.classList.remove('sai');
      f.classList.add('arr');
      f.style.transform = '';
      ui();
      requestAnimationFrame(() => requestAnimationFrame(() => f.classList.remove('arr')));
    }, reduz.matches ? 0 : 300);
  };
  bp.addEventListener('click', () => troca(-1));
  bn.addEventListener('click', () => troca(1));

  // arrastar o card da frente
  let x0 = null, y0 = 0, dx = 0, mov = false;
  L.addEventListener('pointerdown', (e) => {
    if (!mq.matches || !C[i].contains(e.target)) return;
    x0 = e.clientX; y0 = e.clientY; dx = 0; mov = false;
    C[i].classList.add('arr');
  });
  window.addEventListener('pointermove', (e) => {
    if (x0 === null) return;
    dx = e.clientX - x0;
    // só decide a direção depois de 10 px: um tremidinho vertical no começo não cancela o arrasto
    if (!mov) {
      const dy = e.clientY - y0;
      if (Math.hypot(dx, dy) < 10) return;
      if (Math.abs(dy) > Math.abs(dx)) { x0 = null; C[i].classList.remove('arr'); return; }
      mov = true;
    }
    if (mov) C[i].style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`;
  });
  const solta = () => {
    if (x0 === null) return;
    const f = C[i];
    x0 = null;
    f.classList.remove('arr');
    if (Math.abs(dx) > 80) troca(dx < 0 ? 1 : -1);
    else f.style.transform = '';
  };
  window.addEventListener('pointerup', solta);
  window.addEventListener('pointercancel', solta);
  L.addEventListener('dragstart', (e) => e.preventDefault());
  // depois de arrastar, o clique não abre o projeto
  L.addEventListener('click', (e) => { if (mov) { e.preventDefault(); e.stopPropagation(); mov = false; } }, true);
  mq.addEventListener('change', ui);
  window.addEventListener('resize', pos);
  document.fonts.ready.then(pos);
  L.querySelectorAll('img').forEach((im) => im.addEventListener('load', pos));
  ui();
}

export function initCards() {
  cursor();
  document.querySelectorAll('[data-deck]').forEach(baralho);
}
