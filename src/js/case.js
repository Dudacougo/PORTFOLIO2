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
    let x0 = null, y0 = 0, dx = 0, mov = false;
    const tx = (v, solto) => { root.classList.toggle('solto', !!solto); root.style.setProperty('--tx', v + 'px'); };
    root.style.touchAction = 'pan-y';
    root.addEventListener('pointerdown', (e) => {
      if (!mq.matches || e.target.closest('button, .telas__arrows, .telas__count, .telas__bar')) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; mov = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (!mov) {
        const dy = e.clientY - y0;
        if (Math.hypot(dx, dy) < 10) return;
        if (Math.abs(dy) > Math.abs(dx)) { x0 = null; return; }
        mov = true;
      }
      // nas pontas (primeira/última tela) o card resiste ao arrasto
      const fim = (dx > 0 && index === 0) || (dx < 0 && index === slides.length - 1);
      if (mov) tx(fim ? dx / 4 : dx);
    });
    const solta = () => {
      if (x0 === null) return;
      x0 = null;
      const d = dx < 0 ? 1 : -1;
      const pode = mov && Math.abs(dx) > 60 && slides[index + d];
      if (!pode) { tx(0, true); return; }
      tx(-d * root.offsetWidth * 1.1, true); // o card sai pelo lado
      setTimeout(() => { tx(0); show(index + d); }, reduceMotion.matches ? 0 : 260);
    };
    window.addEventListener('pointerup', solta);
    window.addEventListener('pointercancel', solta);
    // depois de arrastar, o toque não vira clique nos botões do seletor
    root.addEventListener('click', (e) => { if (mov) { e.stopPropagation(); e.preventDefault(); mov = false; } }, true);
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

initCarousels();
initSeletores();
initVideos();
initFicha();
