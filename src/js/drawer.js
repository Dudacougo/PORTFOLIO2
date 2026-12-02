// Menu do celular (gaveta clara): abre, fecha com Esc ou no véu, e mantém o foco dentro.
export function initDrawer() {
  const drawer = document.querySelector('[data-drawer]');
  const openButton = document.querySelector('[data-menu-open]');
  if (!drawer || !openButton) return;

  const focusables = () =>
    [...drawer.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);

  const open = () => {
    drawer.hidden = false;
    openButton.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    drawer.querySelector('.drawer__panel [data-menu-close]')?.focus();
  };

  const close = () => {
    if (drawer.hidden) return;
    drawer.hidden = true;
    openButton.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    openButton.focus({ preventScroll: true });
  };

  openButton.addEventListener('click', open);
  drawer.querySelectorAll('[data-menu-close]').forEach((el) => el.addEventListener('click', close));

  drawer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
    if (event.key !== 'Tab') return;
    const list = focusables();
    const first = list[0];
    const last = list[list.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  // Se a tela crescer para desktop com o menu aberto, fecha.
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && close());
}
