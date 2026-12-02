// Seletor de idioma: abre e fecha a lista (Português atual, English em breve).
export function initLangMenu() {
  document.querySelectorAll('[data-lang]').forEach((root) => {
    const button = root.querySelector('.lang__button');
    const menu = root.querySelector('.lang__menu');
    if (!button || !menu) return;

    const items = [...menu.querySelectorAll('.lang__item')];

    const open = () => {
      menu.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      items[0]?.focus();
    };
    const close = (returnFocus = false) => {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) button.focus();
    };

    button.addEventListener('click', () => (menu.hidden ? open() : close()));

    // "Português" já é o idioma atual: só fecha a lista.
    items.forEach((item) => {
      item.addEventListener('click', () => {
        if (item.getAttribute('aria-disabled') === 'true') return;
        close(true);
      });
    });

    root.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !menu.hidden) close(true);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (menu.hidden) return;
        event.preventDefault();
        const index = items.indexOf(document.activeElement);
        const next = event.key === 'ArrowDown' ? index + 1 : index - 1;
        items[(next + items.length) % items.length].focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!menu.hidden && !root.contains(event.target)) close();
    });
    root.addEventListener('focusout', (event) => {
      if (!menu.hidden && !root.contains(event.relatedTarget)) close();
    });
  });
}
