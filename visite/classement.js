/* Classement des médicaments d'un comparateur du site (insomnie, migraine, douleur, contraception) à l'intérieur d'un guide de visite : mêmes tableaux,
   mêmes cotes que /<guide>/choix/ (OO +2, O +1, X −2, XX écarté, ou la valeur fine de la case). La visite fournit les lignes du tableau qui s'appliquent. */
(function (r) {
  "use strict";
  const VAL = { OO: 2, O: 1, X: -2 }, val = c => typeof c === "number" ? c : c === "XX" ? "XX" : VAL[c] || 0, maj = t => t.charAt(0).toUpperCase() + t.slice(1), bas = t => /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  const court = t => t.replace(/\s*\(.*?\)/g, "").replace(/^prend (un |une )?/, "").replace(/;.*$/, "").trim();
  /* cote d'une case, selon la précision choisie */
  const cel = (l, id, q) => { const o = q && l.q && l.q.options.find(x => x.id === q); if (o && o.c && o.c[id] != null) return { v: val(o.c[id]), p: o.libelle }; const c = l.c[id]; if (!c) return null; return { v: c.f != null ? c.f : val(c.cote), p: o ? o.libelle : "" }; };
  const marque = m => (m.marque || "").replace(/®|™/g, "").replace(/\s*\(.*?\)/g, "").split(/[,;/]/)[0].trim(), dci = m => maj(m.dci.replace(/\s*\(.*?\)/g, "")), nom = m => dci(m) + (marque(m) ? " (" + marque(m) + ")" : "");
  /* D : tableau ; o.lignes : [[ligne, précision, libellé]] ; o.rx : molécules déjà prises ; o.essais : [{id, rep, court}] ; o.garde(m) ; o.non(m) → motifs d'exclusion ; o.src : clé de la source */
  function classer(D, o) {
    const LI = Object.fromEntries(D.lignes.map(l => [l.id, l])), out = [], ec = [];
    D.molecules.forEach(m => {
      if (o.garde && !o.garde(m) || (o.rx || []).includes(m.id)) return; let n = 0; const mo = [], non = (o.non && o.non(m) || []).slice(), pg = o.src + "#" + (m.page || 1);
      o.lignes.forEach(([k, q, t]) => { if (!LI[k]) throw Error("ligne inconnue : " + k); const c = cel(LI[k], m.id, q); if (!c) return; const lib = maj(t || court(c.p || LI[k].libelle)); if (c.v === "XX") return non.push({ n: "ci", t: lib, s: pg }); if (!c.v) return; n += c.v; mo.push({ n: c.v > 0 ? "ok" : "att", t: lib + (c.v > 0 ? " : favorable" : " : défavorable"), p: Math.abs(c.v) }); });
      (o.essais || []).filter(x => x.id === m.id).forEach(e => { if (e.rep === "nul") (e.court ? mo : non).push({ n: "att", t: e.court ? "Essai trop court ou dose insuffisante : ne compte pas" : "Déjà essayé sans succès" }); else if (e.rep === "eff") non.push({ n: "ci", t: "Mal toléré auparavant" }); else if (e.rep === "bon") { n += 2; mo.unshift({ n: "ok", t: "Bonne réponse antérieure", p: 5 }); } else if (e.rep === "par") mo.push({ n: "info", t: "Réponse partielle antérieure" }); });
      if (o.ajuste) { const a = o.ajuste(m); if (a) { n += a.v; mo.push({ n: a.v > 0 ? "ok" : "att", t: a.t, p: Math.abs(a.v) }); } }
      if (non.length) { const v = new Set(); ec.push({ t: nom(m), m: non.filter(x => !v.has(x.t) && v.add(x.t)) }); return; }
      out.push({ m, n, mo: mo.sort((x, y) => (y.p || 0) - (x.p || 0)).slice(0, 6) });
    });
    out.sort((x, y) => y.n - x.n); return { out, ec };
  }
  const ranger = l => { let g = 0, d = null; return l.map(x => { if (x.n !== d) { g++; d = x.n; } return String(g); }); };
  const prop = t => t.replace(/\s*;\s*/g, " ; ").replace(/ — /g, " : ").replace(/ ?\(?renvoi [a-z]\)?/g, "").replace(/;\s*\)/g, ")").replace(/\s+\)/g, ")").trim();
  /* carte de VISITE. c : { src, cle, verbe, H {vieux, ih, ir}, dose(m) → {d, note}, champs, sans } */
  function carte(x, rang, c) {
    const m = x.m, f = m.fiche, H = c.H || {}, l = [], q = c.dose ? c.dose(m) : null, y = (t, k) => { if (f[k] && !(c.sans || []).includes(k) && !/^aucun(e)?( ajustement)?( habituel| attendu)?$/.test(f[k])) l.push([t, prop(f[k])]); };
    y("Ajuster", "titration"); y("Dose habituelle", "habituelle"); y("Maximum", "max"); if (H.vieux) y("65 ans et plus", "ages"); if (H.ih) y("Foie", "ih"); if (H.ir) y("Rein", "ir"); y("Prise", "prise"); y("Éviter ou prudence", "ci"); y("Surveiller", "surveillance"); y("Arrêt", "arret");
    const d = q ? [].concat(q.d) : [bas(prop(f.depart))]; if (q && q.l) l.unshift(...q.l);
    return { k: c.cle + "-" + m.id, t: nom(m), rang, niv: x.n < 0 ? "att" : "ok", sous: [m.famille === "ADRO" ? "antagoniste de l'orexine" : m.famille, m.ramq === true || m.ramq === "O" ? "inscrit à la liste de la RAMQ" : m.ramq === false || m.ramq === "N" ? "non inscrit à la liste de la RAMQ" : ""].filter(Boolean).join(" · "), l, doses: d, lbl: c.lbl || "Dose de départ", m: x.mo.map(({ n, t }) => ({ n, t })), s: [c.src + "#" + (m.page || 1), ...(q && q.s ? [].concat(q.s) : [])], verbe: c.verbe || "Débuter ", x: c.x || c.cle, fin: q && q.fin != null ? q.fin : c.fin || "" };
  }
  /* groupe d'options : les n premières, le reste replié */
  function groupe(t, d, res, c, n) { const l = c.filtre ? res.out.filter(c.filtre) : res.out, rg = ranger(l), k = l.map((x, i) => carte(x, rg[i], c)), g = []; n = n || 4; if (k.length) g.push({ t, d, cartes: k.slice(0, n), replie: c.replie }); if (k.length > n) g.push({ t: "Autres options (" + (k.length - n) + ")", cartes: k.slice(n), replie: true }); return g; }
  const API = { classer, carte, groupe, ranger, cel, nom, dci, marque, maj, bas, prop }; r.CLASSEMENT = API; if (typeof module === "object" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
