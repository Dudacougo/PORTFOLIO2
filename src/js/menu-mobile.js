// Menu do celular e do tablet (< 1024):
// · botão de menu: tela cheia em ink, montada com os quadrados do grid (5 colunas);
// · botão PT: gaveta de idiomas que desce do topo, com véu.
// Esc fecha, o Tab fica preso dentro do que está aberto e o resto da página vira inerte.
import { reduz } from './grade.js';

export function initMenuMobile() {
  const top = document.querySelector('[data-mtop]');
  if (!top) return;
  const html = document.documentElement;
  const ham = top.querySelector('[data-m-menu]');
  const ptb = top.querySelector('[data-m-lang]');
  const tela = document.getElementById('m-menu');
  const lg = document.getElementById('m-idioma');
  const fundo = [...document.querySelectorAll('body > main, body > footer, body > .to-top, body > .vf-header, body > .skip-link')];
  let aberto = null;

  // quadrados da tela do menu: ink, com alguns coloridos perto do botão
  function gradeMenu() {
    const c = window.innerWidth / 5, n = Math.ceil(window.innerHeight / c), g = tela.querySelector('.tela__g');
    tela.style.setProperty('--q', c + 'px');
    g.textContent = '';
    const ac = {};
    if (window.innerHeight >= 700) {
      const base = Math.floor((window.innerHeight - 24 - 56 - 16) / c) - 1;
      for (const [r, k, x] of [[0, 4, '#a9b9ff'], [0, 1, '#f0fcc3'], [-1, 3, '#d9f76a'], [-1, 4, '#dde3ff'], [-2, 4, '#f0fcc3'], [0, 2, '#dde3ff']]) {
        if (base + r >= 5 || (k >= 3 && base + r > 4)) ac[base + r + ',' + k] = x;
      }
    }
    for (let r = 0; r < n; r++) for (let k = 0; k < 5; k++) {
      const i = document.createElement('i');
      i.style.cssText = `left:${k * c}px;top:${r * c}px;width:${c + 0.6}px;height:${c + 0.6}px;background:${ac[r + ',' + k] || '#20211f'};transition-delay:${Math.round(((4 - k + r) / (n + 3)) * 220)}ms`;
      g.append(i);
    }
  }
  function gradeIdioma() {
    const c = window.innerWidth / 5, G = lg.querySelector('.lg__g');
    const ac = { '4,0': '#20211f', '4,1': '#d9f76a', '4,2': '#20211f', '4,3': '#dde3ff', '4,4': '#20211f', '5,4': '#a9b9ff' };
    lg.style.setProperty('--q', c + 'px');
    G.textContent = '';
    for (let r = 0; r < 6; r++) for (let k = 0; k < 5; k++) {
      const x = r < 4 ? '#20211f' : ac[r + ',' + k];
      if (!x) continue;
      const i = document.createElement('i');
      i.style.cssText = `left:${k * c}px;top:${r * c}px;width:${c + 0.6}px;height:${c + 0.6}px;background:${x};transition-delay:${Math.round(((4 - k + r) / 9) * 160)}ms`;
      G.append(i);
    }
  }
  const montar = () => { gradeMenu(); gradeIdioma(); };
  montar();
  window.addEventListener('resize', montar);

  const caixa = () => (aberto === 'idioma' ? lg : tela);
  function set(q, foco = true) {
    const era = aberto === 'idioma' ? ptb : ham;
    aberto = q;
    html.classList.toggle('menu-on', q === 'menu');
    html.classList.toggle('lang-on', q === 'idioma');
    ham.setAttribute('aria-expanded', String(q === 'menu'));
    ptb.setAttribute('aria-expanded', String(q === 'idioma'));
    ham.setAttribute('aria-label', q ? 'Fechar' : 'Abrir menu');
    fundo.forEach((x) => { x.inert = !!q; });
    html.style.overflow = q ? 'hidden' : '';
    if (foco) (q ? caixa().querySelector('nav a, button') : era).focus({ preventScroll: true });
  }

  ham.addEventListener('click', () => set(aberto ? null : 'menu'));
  ptb.addEventListener('click', () => set(aberto === 'idioma' ? null : 'idioma'));
  document.querySelector('[data-m-veu]').addEventListener('click', () => set(null));
  lg.querySelector('[aria-current]').addEventListener('click', () => set(null));
  tela.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(null, false)));

  window.addEventListener('keydown', (e) => {
    if (!aberto) return;
    if (e.key === 'Escape') set(null);
    if (e.key === 'Tab') {
      const L = [...top.querySelectorAll('a, button'), ...caixa().querySelectorAll('a, button')].filter((x) => x.offsetParent);
      let i = L.indexOf(document.activeElement);
      i = (i + (e.shiftKey ? -1 : 1) + L.length) % L.length;
      e.preventDefault();
      L[i].focus();
    }
  });
  // ao passar para o desktop, fecha
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches && aberto) set(null, false); });
}
