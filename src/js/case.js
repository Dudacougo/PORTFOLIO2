// Comportamentos só do case: carrossel de telas e vídeos que tocam na tela.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------- Carrossel de telas (wireframes e estados) ----------
function initCarousels() {
  document.querySelectorAll('[data-carousel]').forEach((root) => {
    const slides = [...root.querySelectorAll('.telas__slide')];
    const prev = root.querySelector('[data-carousel-prev]');
    const next = root.querySelector('[data-carousel-next]');
    const count = root.querySelector('[data-carousel-count]');
    const title = root.querySelector('[data-carousel-title]');
    const hint = root.querySelector('[data-scroll-hint]');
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
initVideos();
initFicha();
