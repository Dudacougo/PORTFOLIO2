// Ponto de entrada: liga cada comportamento da página.
// Cada arquivo cuida de uma coisa só, para ficar fácil de achar e editar.
import { initHeader } from './header.js';
import { initNav } from './nav.js';
import { initCursor } from './cursor.js';
import { initLangMenu } from './lang-menu.js';
import { initDrawer } from './drawer.js';
import { initReveal } from './reveal.js';
import { initSeparators } from './separators.js';
import { initFaixa } from './faixa.js';
import { initToTop } from './to-top.js';
import { initReadMore } from './read-more.js';

initHeader();
initNav();
initCursor();
initLangMenu();
initDrawer();
initReveal();
initSeparators();
initFaixa();
initToTop();
initReadMore();
