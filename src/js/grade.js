// Grid de quadrados do design VF.
// Desktop e tablet: 16 quadrados na largura do conteúdo (80 px em 1280).
// Celular (< 768): 5 quadrados na largura da tela (78 px em 390).
// O grid continua igual em toda a página: hero, separadores e fundo das cápsulas.
export function grade() {
  const W = document.documentElement.clientWidth;
  if (W < 768) return { W, c: W / 5, sx: 0, left: 0, w0: W, k0: 0, n: 5, mobile: true };
  const pad = Math.max(24, Math.min(80, W * 0.0556));
  const w0 = Math.min(1280, W - 2 * pad);
  const left = (W - w0) / 2;
  const c = w0 / 16;
  const k0 = Math.ceil(left / c) - 1;          // coluna da margem esquerda
  const sx = left - (k0 + 1) * c;              // onde começa a primeira coluna (≤ 0)
  const n = Math.ceil((W - sx) / c);
  return { W, c, sx, left, w0, k0, n, mobile: false };
}

// Desenhos do Figma: "x,y,cor x,y,cor ..." → mapa "coluna,linha" → cor
export function desenho(txt, lado) {
  const m = new Map();
  txt.trim().split(/\s+/).forEach((t) => {
    const [x, y, cor] = t.split(',');
    m.set(Math.round(x / lado) + ',' + Math.round(y / lado), cor);
  });
  return m;
}

// Coluna do código → coluna do Figma (o desktop do Figma tem 18 colunas de 80,
// a primeira é a margem esquerda; em telas maiores o desenho se repete)
export const colunaFigma = (g, k) => (g.mobile ? k : (((k - g.k0) % 18) + 18) % 18);

export const reduz = window.matchMedia('(prefers-reduced-motion: reduce)');

