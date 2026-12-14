import { gesto } from './grade.js';
// Comportamentos só do case: carrossel de telas e vídeos que tocam na tela.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Seletor (Celular/Computador, Fundação/Componentes) ----------
// No celular mostra uma coisa por vez; o valor vai para data-v de quem tem data-seg-scope.
function initSeletores() {
  document.querySelectorAll('[data-seg]').forEach((seg) => {
    const scope = seg.closest('[data-seg-scope]');
    const bts = [...seg.querySelectorAll('button')];
    bts.forEach((b) => b.addEventListener('click', () => {
      scope.dataset.v = b.dataset.v;
      bts.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      scope.dispatchEvent(new CustomEvent('seg:troca'));
    }));
  });
}

// ---------- Carrossel de telas (wireframes e estados) ----------
function initCarousels() {
  document.querySelectorAll('[data-carousel]').forEach((root) => {
    const slides = [...root.querySelectorAll('.telas__slide')];
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    const count = root.querySelector('[data-carousel-count]');
    const title = root.querySelector('[data-carousel-title]');
    const hint = root.querySelector('[data-scroll-hint]');
    const num = root.querySelector('[data-carousel-n]'); // bolinha com o número (celular)
    root.style.setProperty('--n', slides.length);
    const total = String(slides.length).padStart(2, '0');
    let index = 0;

    // O selo "Role dentro das telas" só aparece se a tela for mais alta que a moldura
    const updateHint = () => {
      if (!hint) return;
      // compara a proporção da imagem com a da moldura (funciona mesmo antes de carregar)
      const screens = slides[index].querySelectorAll('.mock-screen');
      hint.hidden = ![...screens].some((s) => {
        const img = s.querySelector('img');
        if (!img || !img.naturalWidth || !s.clientWidth) return false;
        return img.naturalHeight / img.naturalWidth > (s.clientHeight / s.clientWidth) * 1.05;
      });
    };

    const show = (i) => {
      index = Math.max(0, Math.min(slides.length - 1, i));
      slides.forEach((s, n) => { s.hidden = n !== index; });
      count.textContent = `${String(index + 1).padStart(2, '0')} / ${total}`;
      title.textContent = slides[index].dataset.title;
      if (num) num.textContent = String(index + 1).padStart(2, '0');
      root.style.setProperty('--k', index); // barrinha de progresso
      prev.disabled = index === 0;
      next.disabled = index === slides.length - 1;
      slides[index].querySelectorAll('.mock-screen').forEach((s) => { s.scrollTop = 0; });
      updateHint();
    };

    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    root.addEventListener('keydown', (e) => {
      if (e.target.closest('.mock-screen')) return;
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    root.querySelectorAll('img').forEach((img) => img.addEventListener('load', updateHint));
    root.addEventListener('seg:troca', updateHint);

    // No celular dá para trocar de tela deslizando o card inteiro para o lado.
    // O card é feito de várias partes (fundo, título, seletor, tela, dica);
    // todas andam juntas pela variável --tx.
    const mq = window.matchMedia('(max-width: 767.98px)');
    const area = root.querySelector('.telas__slides');
    const tx = (v, solto) => { root.classList.toggle('solto', !!solto); root.style.setProperty('--tx', v + 'px'); };
    let arrastou = false;
    gesto(root, {
      pode: (t) => mq.matches && !t.closest('button, .telas__arrows, .telas__count, .telas__bar'),
      move: (dx) => {
        // nas pontas (primeira/última tela) o card resiste ao arrasto
        const fim = (dx > 0 && index === 0) || (dx < 0 && index === slides.length - 1);
        tx(fim ? dx / 4 : dx);
      },
      fim: (dx, lado) => {
        arrastou = lado;
        const d = dx < 0 ? 1 : -1;
        if (!lado || Math.abs(dx) <= 60 || !slides[index + d]) { tx(0, true); return; }
        tx(-d * root.offsetWidth * 1.1, true); // o card sai pelo lado
        setTimeout(() => { tx(0); show(index + d); }, reduceMotion.matches ? 0 : 260);
      },
    });
    // depois de arrastar, o toque não vira clique nos botões do seletor
    root.addEventListener('click', (e) => { if (arrastou) { e.stopPropagation(); e.preventDefault(); arrastou = false; } }, true);
    area.addEventListener('dragstart', (e) => e.preventDefault());
    show(0);
  });
}

// ---------- Vídeos: tocam só quando aparecem na tela ----------
function initVideos() {
  const videos = document.querySelectorAll('video[data-autoplay]');
  if (reduceMotion.matches) {
    videos.forEach((v) => { v.controls = true; v.preload = 'metadata'; });
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        if (target.preload === 'none') target.preload = 'auto';
        target.play().catch(() => { target.controls = true; });
      } else {
        target.pause();
      }
    });
  }, { threshold: 0.25 });
  videos.forEach((v) => observer.observe(v));
}

// ---------- Ficha do projeto: no celular, abre e fecha ----------
function initFicha() {
  const b = document.querySelector('[data-ficha]');
  if (!b) return;
  b.addEventListener('click', () => {
    const aberta = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(aberta));
    b.querySelector('.visually-hidden').textContent = aberta ? 'Fechar ficha do projeto' : 'Abrir ficha do projeto';
  });
}

// ---------- Trilhos do Teste de usabilidade: no celular, cartões que deslizam ----------
// Contador, barra e setas seguem a rolagem; no desktop o trilho é uma lista comum.
function initTrilhos() {
  const mq = window.matchMedia('(max-width: 767.98px)');
  document.querySelectorAll('[data-trilho]').forEach((el) => {
    const box = el.parentElement;
    const n = el.children.length;
    const out = box.querySelector('[data-trilho-n]');
    const bar = box.querySelector('.pj__bar');
    const passo = () => el.children[1].offsetLeft - el.children[0].offsetLeft;
    const atual = () => (el.scrollLeft >= el.scrollWidth - el.clientWidth - 2 ? n - 1 : Math.round(el.scrollLeft / passo()));
    let alvo = 0; // destino das setas (não perde cliques durante a rolagem suave)
    // Achados: o trilho acompanha a altura do cartão atual, sem sobra embaixo
    const altura = (i) => {
      if (!('trilhoAltura' in el.dataset)) return;
      const cs = getComputedStyle(el); // a caixa conta o respiro de cima e de baixo (sombra)
      const extra = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
      el.style.height = mq.matches ? `${el.children[i].offsetHeight + extra}px` : '';
    };
    const pinta = () => {
      const i = atual();
      out.textContent = String(i + 1).padStart(2, '0');
      bar.style.setProperty('--k', i);
      altura(i);
    };
    el.addEventListener('scroll', pinta, { passive: true });
    el.addEventListener('scrollend', () => { alvo = atual(); });
    box.querySelectorAll('.pj__b').forEach((b) => b.addEventListener('click', () => {
      alvo = Math.max(0, Math.min(n - 1, alvo + Number(b.dataset.d)));
      el.scrollTo({ left: alvo * passo(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }));
    mq.addEventListener('change', () => altura(atual()));
    // refaz a altura quando um card muda de tamanho (fonte carregando, giro da tela)
    if ('trilhoAltura' in el.dataset && 'ResizeObserver' in window) {
      const ro = new ResizeObserver(() => altura(atual()));
      [...el.children].forEach((c) => ro.observe(c));
    }
    altura(0);
  });
}

initCarousels();
initSeletores();
initTrilhos();
initVideos();
initFicha();
