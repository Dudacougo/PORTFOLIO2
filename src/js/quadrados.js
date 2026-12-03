// Quadrados coloridos do design VF, com os desenhos exatos do Figma.
// · Separadores (hero → cápsulas e cápsulas → footer): os quadrados crescem com a rolagem;
//   depois, um por vez escorrega para um espaço vazio ao lado (12 passos e desfaz).
//   Cada rodada dura até 5 s e só recomeça quando a pessoa rola; para com o mouse em cima.
// · Fundo das cápsulas: quadrados nas margens que aparecem ao entrar na tela.
// Com "reduzir movimento", tudo fica parado no desenho do Figma.
import { grade, desenho, colunaFigma, reduz } from './grade.js';

const FIGMA = {
  heroD: desenho('80,0,#f7fde1 320,0,#eef1ff 400,0,#f0fcc3 480,0,#f7fde1 560,0,#d9f76a 800,0,#a9b9ff 960,0,#eef1ff 1360,0,#f7fde1 160,80,#dde3ff 240,80,#a9b9ff 480,80,#d9f76a 720,80,#d9f76a 800,80,#f7fde1 960,80,#eef1ff 1280,80,#a9b9ff 0,160,#eef1ff 160,160,#a9b9ff 240,160,#f7fde1 480,160,#eef1ff 560,160,#f7fde1 720,160,#f0fcc3 880,160,#d9f76a 960,160,#f0fcc3 1040,160,#f7fde1 1120,160,#dde3ff 1200,160,#f7fde1 1280,160,#f7fde1 1360,160,#dde3ff', 80),
  // quadrados que sobem para dentro da hero (2 linhas acima do separador)
  altoD: desenho('160,800,#a9b9ff 320,800,#f7fde1 400,800,#f0fcc3 800,800,#a9b9ff 880,800,#f7fde1 1120,800,#f0fcc3 1280,800,#f7fde1 320,720,#a9b9ff 1200,720,#d9f76a', 80),
  heroM: desenho('312,0,#f0fcc3 0,78,#f7fde1 234,78,#eef1ff 312,78,#f0fcc3 78,156,#dde3ff 156,156,#a9b9ff 312,156,#d9f76a 0,234,#eef1ff 78,234,#a9b9ff 156,234,#f7fde1', 78),
  footD: desenho('400,0,#f0fcc3 720,0,#20211f 0,80,#f0fcc3 80,80,#20211f 160,80,#20211f 240,80,#20211f 320,80,#20211f 480,80,#a9b9ff 800,80,#20211f 960,80,#20211f 1040,80,#20211f 1120,80,#a9b9ff 1200,80,#20211f 1280,80,#20211f 0,160,#f0fcc3 80,160,#a9b9ff 160,160,#20211f 240,160,#20211f 320,160,#20211f 400,160,#20211f 480,160,#20211f 560,160,#20211f 640,160,#20211f 720,160,#20211f 800,160,#a9b9ff 880,160,#20211f 960,160,#d9f76a 1040,160,#20211f 1120,160,#dde3ff 1200,160,#f0fcc3 1280,160,#20211f 1360,160,#f0fcc3', 80),
  footM: desenho('156,0,#f0fcc3 312,0,#20211f 0,78,#f0fcc3 78,78,#20211f 234,78,#20211f 312,78,#20211f 0,156,#20211f 78,156,#dde3ff 156,156,#20211f 234,156,#20211f 312,156,#20211f', 78),
};
// Fundo: [lado (0 = margem esquerda, 1 = direita), linha, cor]
const FUNDO_D = [[0, 1, '#f0fcc3'], [0, 2, '#eef1ff'], [1, 3, '#dde3ff'], [1, 4, '#f7fde1'], [0, 7, '#dde3ff'], [1, 9, '#d9f76a'], [0, 11, '#f7fde1'], [1, 13, '#eef1ff'], [0, 15, '#a9b9ff'], [1, 17, '#f0fcc3'], [0, 20, '#f7fde1'], [1, 21, '#dde3ff'], [1, 24, '#eef1ff'], [0, 25, '#f0fcc3'], [0, 28, '#dde3ff'], [1, 29, '#f7fde1']];
const FUNDO_M = [[0, 0, '#f0fcc3'], [0, 1, '#eef1ff'], [1, 2, '#dde3ff'], [1, 3, '#f7fde1'], [0, 6, '#dde3ff'], [1, 8, '#d9f76a'], [0, 10, '#f7fde1'], [1, 12, '#eef1ff'], [0, 14, '#a9b9ff'], [1, 16, '#f0fcc3'], [0, 19, '#f7fde1'], [1, 20, '#dde3ff']];

const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const suave = (u) => u * u * (3 - 2 * u);

function separador(el, tipo) {
  const hero = tipo === 'hero';
  const doCase = tipo === 'case';
  let g, C = [], G = new Map(), p = 0, last = 0, hover = false, prox = 0, passos = [], volta = false, rolou = true, fim = 0, linhas = 3;

  function build() {
    g = grade();
    linhas = hero && g.mobile ? 4 : 3;
    el.style.setProperty('--rows', linhas);
    el.textContent = '';
    C = []; G = new Map(); passos = []; volta = false;
    if (doCase && g.mobile) { el.textContent = ''; C = []; G = new Map(); return; }
    const mapa = hero || doCase ? (g.mobile ? FIGMA.heroM : FIGMA.heroD) : (g.mobile ? FIGMA.footM : FIGMA.footD);
    const de = hero && !g.mobile ? -2 : 0;
    const top = el.getBoundingClientRect().top;
    const evita = hero ? [...document.querySelectorAll('.hx .btn, .hx__n > span, .etq span, .hx__selo')].map((e) => e.getBoundingClientRect()) : [];
    for (let r = de; r < linhas; r++) {
      for (let k = 0; k < g.n; k++) {
        const f = colunaFigma(g, k);
        let cor = r < 0 ? FIGMA.altoD.get(f + ',' + (r + 11)) : mapa.get(f + ',' + r);
        if (!cor) cor = '';
        const l = g.sx + k * g.c, t = top + r * g.c;
        if (r < 0) {
          if (!cor) continue;
          if (evita.some((b) => b.right + 16 > l && b.left - 16 < l + g.c && b.bottom + 16 > t && b.top - 16 < t + g.c)) continue;
        }
        const i = document.createElement('i');
        i.style.cssText = `left:${l}px;top:${r * g.c}px;background:${cor || 'transparent'}`;
        el.append(i);
        const q = { i, k, r, cor, t: hero || doCase ? Math.min(0.74, (k / g.n) * 0.5 + (2 - r) * 0.08 + rnd(k, r) * 0.12) : (linhas - 1 - r) * 0.22 + rnd(k, r) * 0.2 };
        C.push(q);
        G.set(k + ',' + r, q);
      }
    }
    pinta();
  }

  function pinta() {
    const janela = hero || doCase ? 0.24 : 0.34;
    for (const q of C) {
      const u = q.cor ? Math.max(0, Math.min(1, (p - q.t) / janela)) : 1;
      q.i.style.transform = `scale(${suave(u).toFixed(3)})`;
    }
  }

  // só escorrega dentro do separador; no do footer, a linha de baixo fica parada
  const livre = (q) => q && q.r >= 0 && (hero || doCase || q.r < linhas - 1);
  function desliza() {
    let a, b;
    if (volta) {
      const s = passos.pop();
      a = G.get(s[1]); b = G.get(s[0]);
      if (!passos.length) volta = false;
    } else {
      const L = [], u = passos[passos.length - 1];
      for (const q of C) {
        if (!q.cor || !livre(q)) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const z = G.get(q.k + dx + ',' + (q.r + dy));
          if (livre(z) && !z.cor && !(u && u[1] === q.k + ',' + q.r)) L.push([q, z]);
        }
      }
      if (!L.length) return;
      [a, b] = L[Math.floor(Math.random() * L.length)];
      passos.push([a.k + ',' + a.r, b.k + ',' + b.r]);
      if (passos.length >= 12) volta = true;
    }
    a.i.style.zIndex = 2;
    const an = a.i.animate([{ translate: '0 0' }, { translate: `${(b.k - a.k) * g.c}px ${(b.r - a.r) * g.c}px` }], { duration: 560, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' });
    an.finished.then(() => {
      an.cancel();
      a.i.style.zIndex = '';
      b.cor = a.cor; b.i.style.background = a.cor;
      [a.t, b.t] = [b.t, a.t];
      a.cor = ''; a.i.style.background = 'transparent';
      pinta();
    }).catch(() => {});
  }

  function loop(now) {
    const dt = Math.min(50, now - (last || now));
    last = now;
    const r = el.getBoundingClientRect(), vh = window.innerHeight;
    const alvo = hero || doCase ? Math.max(0, Math.min(1, (vh * 0.96 - r.top) / (vh * 0.62))) : Math.max(0, Math.min(1, (vh * 0.98 - r.top) / (vh * 0.5)));
    const antes = p;
    p += (alvo - p) * (1 - Math.exp(-dt / 110));
    if (Math.abs(alvo - p) < 0.0005) p = alvo;
    if (antes !== p) pinta();
    const vis = p > 0.85 && r.bottom > 0 && r.top < vh;
    if (vis && rolou && now >= fim) { fim = now + 5000; prox = now; }
    rolou = !vis;
    if (!vis) fim = 0;
    if (vis && !hover && now > prox && now < fim - 600) { prox = now + 760; desliza(); }
    requestAnimationFrame(loop);
  }

  window.addEventListener('scroll', () => { rolou = true; }, { passive: true });
  el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') hover = true; });
  el.addEventListener('pointerleave', () => { hover = false; });
  if (reduz.matches) p = 1;
  return { build, start: () => { if (!reduz.matches) requestAnimationFrame(loop); } };
}

function fundo(pg) {
  const F = pg.querySelector('.pg__f');
  const io = new IntersectionObserver((E) => E.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)), { threshold: 0.2 });
  let g = grade();

  const doCase = pg.dataset.fundo === 'case';
  const sep = pg.querySelector('[data-case-sep]');
  // Case: o separador cai numa linha do grid, 80 px (1 quadrado) abaixo da ficha
  function posicionaSeparador() {
    if (!sep) return;
    sep.style.marginTop = '';
    if (g.mobile) return;
    const topo = pg.getBoundingClientRect().top;
    const y = sep.previousElementSibling.getBoundingClientRect().bottom - topo;
    const alvo = Math.round((y + g.c) / g.c) * g.c;
    sep.style.marginTop = alvo - y - parseFloat(getComputedStyle(pg.querySelector('.pg__c')).rowGap) + 'px';
  }
  function linhasDoFundo() {
    if (!doCase) return g.mobile ? FUNDO_M : FUNDO_D;
    const total = Math.ceil(pg.offsetHeight / g.c) + 1, L = [];
    const repete = (lista, periodo, de, ate, desloca) => {
      for (let base = de; base < ate; base += periodo) for (const [lado, r, cor] of lista) {
        const y = base + r + desloca;
        if (r < periodo && y >= de && y < ate) L.push([lado, y, cor]);
      }
    };
    if (g.mobile) { repete(FUNDO_M, 32, 0, total, 9); return L; }
    // desktop: o topo começa 1 linha abaixo; depois do separador o desenho recomeça
    const s0 = Math.round((sep.getBoundingClientRect().top - pg.getBoundingClientRect().top) / g.c);
    repete(FUNDO_D, 24, 0, s0, 1);
    repete(FUNDO_D, 24, s0 + 3, total, 0);
    return L;
  }

  // espaço de baixo: o fundo termina numa linha do grid
  function base() {
    const h = pg.querySelector('.pg__c').offsetHeight + parseFloat(getComputedStyle(pg).paddingTop);
    const folga = g.mobile ? 24 : 40;
    pg.style.setProperty('--pb', Math.ceil((h + folga) / g.c - 0.01) * g.c - h + 'px');
  }
  // o "Ler mais" muda a altura das cápsulas: refaz o fundo só quando a altura
  // para de mudar (refazer a cada quadro da animação pesava no celular)
  let espera = 0;
  new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(build, 150); }).observe(pg.querySelector('.pg__c'));
  let chave = '';

  function build() {
    g = grade();
    document.documentElement.style.setProperty('--vw', g.W + 'px');
    posicionaSeparador();
    base();
    const lista = linhasDoFundo(), nova = g.c + '|' + g.left + '|' + lista.join(';');
    if (nova === chave) return;   // nada mudou: não recria (evita piscar)
    chave = nova;
    F.querySelectorAll('.q').forEach((i) => { io.unobserve(i); i.remove(); });
    for (const [lado, r, cor] of lista) {
      const i = document.createElement('i');
      i.className = 'q';
      const l = g.mobile ? (lado ? 4 * g.c : 0) : (lado ? g.left + g.w0 : g.left - g.c);
      i.style.cssText = `left:${l}px;top:${r * g.c}px;background:${cor}`;
      F.append(i);
      io.observe(i);
    }
  }

  // o quadrado sob o mouse acende em lima (fora das cápsulas)
  let lk = '';
  pg.addEventListener('pointermove', (e) => {
    if (reduz.matches || e.pointerType === 'touch' || e.target.closest('.box')) return;
    const r = pg.getBoundingClientRect();
    const a = Math.floor((e.clientX - r.left - g.sx) / g.c), b = Math.floor((e.clientY - r.top) / g.c);
    if (a + ',' + b === lk) return;
    lk = a + ',' + b;
    const i = document.createElement('i');
    i.style.cssText = `left:${g.sx + a * g.c}px;top:${b * g.c}px;background:#f7fde1`;
    F.prepend(i);
    i.animate([{ opacity: 1 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 1600 }).onfinish = () => i.remove();
  });
  return { build };
}

export function initQuadrados() {
  const S = [...document.querySelectorAll('[data-qsep]')].map((el) => separador(el, el.dataset.qsep));
  const pg = document.querySelector('[data-pg]');
  const B = pg ? fundo(pg) : null;
  // ordem: primeiro o fundo (muda a altura), depois os separadores (medem a posição)
  const tudo = () => { B?.build(); S.forEach((s) => s.build()); };
  const hero = document.querySelector('[data-hero]');
  if (hero) hero.addEventListener('hx:size', tudo);
  else window.addEventListener('resize', () => { const g = grade(); document.documentElement.style.setProperty('--c', g.c + 'px'); document.documentElement.style.setProperty('--sx', g.sx + 'px'); tudo(); });
  if (!hero) { const g = grade(); document.documentElement.style.setProperty('--c', g.c + 'px'); document.documentElement.style.setProperty('--sx', g.sx + 'px'); }
  tudo();
  document.fonts.ready.then(tudo);
  S.forEach((s) => s.start());
}
