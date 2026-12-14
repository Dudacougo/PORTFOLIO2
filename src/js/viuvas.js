// Evita viúvas (palavra sozinha na última linha) em todo o site:
// as últimas palavras curtas de cada bloco ficam presas por espaços que não
// quebram. Não muda o texto, só onde a linha pode quebrar. Funciona mesmo
// quando o final está em negrito ("em <strong>4 telas</strong>.").
// (os títulos h1 ficam de fora: as quebras deles são definidas no CSS)
const ALVOS = 'p, li, td, dd, figcaption, blockquote, h2, h3, h4, .dado, li > div > strong:first-child';
const NBSP = ' ';

function prende(el) {
  const nos = [];
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) nos.push(w.currentNode);
  let cauda = 0, presos = 0, comecou = false;
  // anda do fim para o começo, letra por letra, atravessando os pedaços de texto
  for (let k = nos.length - 1; k >= 0; k--) {
    let s = nos[k].nodeValue;
    for (let i = s.length - 1; i >= 0; i--) {
      if (!comecou) { if (/\s/.test(s[i])) continue; comecou = true; }
      if (s[i] === ' ') {
        // final de umas 10 letras basta; nunca mais de 16, para a linha de cima não ficar curta
        if (cauda > 16) return;
        s = s.slice(0, i) + NBSP + s.slice(i + 1);
        nos[k].nodeValue = s;
        if (++presos === 2 || cauda >= 10) return;
      }
      cauda++;
    }
  }
}

export function initViuvas() {
  document.querySelectorAll(ALVOS).forEach((el) => {
    if (el.closest('nav, button, .btn, [aria-hidden="true"], [data-sem-viuva]') || el.querySelector('.linha-cel')) return; // quebra já definida
    prende(el);
  });
}
