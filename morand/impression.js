/* Morand : à l'impression, les parties repliées (<details>, par exemple « Légende et renvois » sous les tableaux 2026)
   s'impriment ouvertes, puis se referment. */
(() => {
  let ouverts = [];
  addEventListener("beforeprint", () => { ouverts = [...document.querySelectorAll("details:not([open])")]; ouverts.forEach(d => { d.open = true; }); });
  addEventListener("afterprint", () => { ouverts.forEach(d => { d.open = false; }); ouverts = []; });
})();
