import { pula } from './grade.js';

// Navegação: um único indicador lima desliza até o link da seção atual.
// Na Home, o link muda sozinho conforme a rolagem (Início, Projetos, Sobre)
// e também na hora do clique.
// O celular costuma devolver a página na última posição (por exemplo, em Projetos).
// Sem "#" no endereço, o site abre sempre no topo.
// O Safari também guarda o "#projetos" no endereço da aba; ao recarregar, voltava
// para Projetos. A Home sempre abre na hero, a não ser quando a pessoa vem do
// case pelo link "Projetos" (aí o # é de propósito).
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const vemDeOutraPagina = (() => {
  try { const r = new URL(document.referrer); return r.origin === location.origin && r.pathname !== location.pathname; }
  catch { return false; }
})();
const abreNoTopo = () => {
  if (location.hash && !vemDeOutraPagina) history.replaceState(null, '', location.pathname + location.search);
  if (!location.hash) pula(0);
};
abreNoTopo();
window.addEventListener('pageshow', (e) => { if (e.persisted && !location.hash) pula(0); });

export function initNav() {
  const island = document.querySelector('[data-nav]');
  if (!island) return;
  const indicator = island.querySelector('.nav-indicator');
  const links = [...island.querySelectorAll('.nav-link')];
  const drawerLinks = [...document.querySelectorAll('.drawer__link[data-section], .tela nav a[data-section]')];

  const place = (link, animate = true) => {
    if (!link) { island.style.setProperty('--ind-o', 0); return; }
    if (!animate) indicator.style.transition = 'none';
    island.style.setProperty('--ind-x', `${link.offsetLeft}px`);
    island.style.setProperty('--ind-w', `${link.offsetWidth}px`);
    island.style.setProperty('--ind-o', 1);
    if (!animate) { indicator.getBoundingClientRect(); indicator.style.transition = ''; }
  };

  const setCurrent = (section) => {
    [...links, ...drawerLinks].forEach((a) => {
      if (!a.dataset.section) return;
      if (a.dataset.section === section) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    place(links.find((a) => a.getAttribute('aria-current')));
  };

  place(links.find((a) => a.getAttribute('aria-current')), false);
  window.addEventListener('resize', () => place(links.find((a) => a.getAttribute('aria-current')), false));
  document.fonts?.ready.then(() => place(links.find((a) => a.getAttribute('aria-current')), false));

  // Só a Home tem seções com âncora
  const sections = links
    .map((a) => a.dataset.section && document.getElementById(a.dataset.section))
    .filter(Boolean);
  if (!sections.length) return;

  // Clique: marca na hora e rola até a seção sem colocar "#projetos" no endereço.
  // Assim, quem copia e compartilha o link abre o site no topo.
  [...links, ...drawerLinks].forEach((a) =>
    a.addEventListener('click', (e) => {
      const alvo = a.dataset.section && document.getElementById(a.dataset.section);
      if (!alvo) return;
      e.preventDefault();
      setCurrent(a.dataset.section);
      trava(400);
      alvo.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    })
  );

  // Depois do clique, o lima fica no link clicado até a rolagem terminar
  // (sem isso, ele voltava para as seções do caminho e só chegava no fim).
  let travado = false, tm = 0;
  const trava = (ms) => { travado = true; clearTimeout(tm); tm = setTimeout(() => { travado = false; onScroll(); }, ms); };

  // Rolagem: a seção atual é a última cujo topo já passou de 40% da tela
  let ticking = false;
  const onScroll = () => {
    if (travado) { trava(150); return; }
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const line = window.innerHeight * 0.4;
      let current = sections[0].id;
      // a seção também conta quando chegou onde o clique a deixa (topo + scroll-margin + scroll-padding),
      // senão, em telas baixas, o lima voltava para a seção anterior
      sections.forEach((s) => { const m = (parseFloat(getComputedStyle(s).scrollMarginTop) || 0) + (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 8; if (s.getBoundingClientRect().top <= Math.max(line, m)) current = s.id; });
      // no fim da página, o footer conta como "Sobre"
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1].id;
      if (!links.find((a) => a.dataset.section === current)?.hasAttribute('aria-current')) setCurrent(current);
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
