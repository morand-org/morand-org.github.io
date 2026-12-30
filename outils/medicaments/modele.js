/* Produit par outils/medicaments/verifier.py à partir de liste.txt : ne pas modifier à la main. Catalogue commun des guides : classe, nom générique, noms commerciaux
   (vérifiés dans la base de Santé Canada). MEDIC.chercher(q) pour la recherche, MEDIC.trouver(texte) pour lire une note. */
(function (r) {
  "use strict";
  const L = /*LISTE*/[].map(x => ({ id: x[1].normalize("NFD").replace(/[^A-Za-z0-9]+/g, "").toLowerCase(), cl: x[0].split(" "), n: x[1], m: x[2], a: x[3] })), P = Object.fromEntries(L.map(x => [x.id, x]));
  const net = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2019`]/g, "'").toLowerCase(), ech = t => t.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  const nom = x => x.n.charAt(0).toUpperCase() + x.n.slice(1) + (x.m.length ? " (" + x.m[0] + ")" : "");
  const N = {}; L.forEach(x => [x.n, ...x.a, ...x.m].forEach(t => { const k = net(t); if (!N[k]) N[k] = x.id; }));
  /* « Trelegy » pour « Trelegy Ellipta » : le nom du dispositif est facultatif */
  L.forEach(x => x.m.forEach(t => { const k = net(t).replace(/ (ellipta|aerosphere|breezhaler|respimat|genuair|turbuhaler)$/, ""); if (!N[k]) N[k] = x.id; }));
  const RE = new RegExp("(^|[^a-z0-9])(" + Object.keys(N).sort((a, b) => b.length - a.length).map(k => ech(k).replace(/ /g, "[ -]")).join("|") + ")(?![a-z0-9])", "g");
  function chercher(q, classes) { const k = net(q).trim(); if (k.length < 2) return []; const s = x => { const t = [x.n, ...x.m, ...x.a].map(net); return t.some(y => y.startsWith(k)) ? 0 : t.some(y => y.includes(k)) ? 1 : 9; };
    return L.map(x => [s(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || (classes || []).some(c => b[1].cl.includes(c)) - (classes || []).some(c => a[1].cl.includes(c)) || a[1].n.localeCompare(b[1].n, "fr")).slice(0, 8).map(x => x[1]); }
  /* médicaments nommés dans un texte, avec la dose qui suit ; position gardée pour juger la négation */
  function trouver(texte) { const t = net(texte), o = []; for (const m of t.matchAll(RE)) { const i = m.index + m[1].length, f = i + m[2].length, d = t.slice(f, f + 46).match(/^[^.;\n,]{0,14}?(\d+(?:[.,]\d+)?(?:\/\d+(?:[.,]\d+)?)?)\s*(mg|mcg|ug|µg|g|unites?|u|%)(?![a-z])/); o.push({ id: N[m[2].replace(/-/g, " ")] || N[m[2]], i, f, mot: m[2], dose: d ? d[1].replace(".", ",") + " " + (d[2] === "ug" || d[2] === "µg" ? "mcg" : /^u/.test(d[2]) ? "unités" : d[2]) : "", n: d ? parseFloat(d[1].replace(",", ".")) : null }); } return o.filter(x => x.id); }
  const M = { L, P, nom, net, chercher, trouver, de: c => L.filter(x => x.cl.includes(c)) };
  if (typeof module === "object" && module.exports) module.exports = M; else r.MEDIC = M;
})(typeof window !== "undefined" ? window : globalThis);
