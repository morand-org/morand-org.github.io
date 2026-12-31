/* Passerelle entre un guide de visite et le guide des antibiotiques (/antibiotiques/) : mêmes raisons, mêmes doses, mêmes règles. Rien n'est recopié ici ;
   une correction dans antibiotiques/ se répercute dans chaque guide qui l'emploie.
   ANTIBIO.champs()             questions sur les allergies et les antibiotiques récents, à placer dans un groupe « Allergies » (sec: "ALL")
   ANTIBIO.lire(o)              complète la lecture d'une note collée (type d'allergie, antibiotique des 3 derniers mois)
   ANTIBIO.options(raison, variante, s, { cas, terrain, titre, cle })   groupes de cartes, options écartées, messages et suivi, au format des guides v2 */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports, E = N ? require("../antibiotiques/moteur.js") : r.ATB_MOTEUR, X = N ? require("../antibiotiques/donnees.js") : r.ATB, NT = N ? require("../antibiotiques/note.js") : r.ATB_NOTE;
  const PEN = { non: "pn_non", rns: "pn_rns", rs: "pn_rs", rts: "pn_rts", ifa: "pn_ifa", imo: "pn_imo", ana: "pn_ana", choc: "pn_choc", org: "pn_org" }, INV = Object.fromEntries(Object.entries(PEN).map(([a, b]) => [b, a]));
  const DIT = { pn_non: "pénicilline, allergie peu probable", pn_rns: "pénicilline, éruption retardée non sévère", pn_rs: "pénicilline, réaction retardée sévère", pn_rts: "pénicilline, SJS/TEN, DRESS ou AGEP", pn_ifa: "pénicilline, réaction cutanée immédiate ancienne", pn_imo: "pénicilline, réaction cutanée immédiate récente", pn_ana: "pénicilline, anaphylaxie", pn_choc: "pénicilline, choc avec intubation ou arrêt cardiaque", pn_org: "pénicilline, cytopénie, hépatite ou néphrite" };
  const AUT = Object.entries(X.AUTRES), REC = Object.entries(X.RECENTS), bas = t => /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  const champs = si => [
    { k: "alpen", t: "pil", l: "Allergie à une pénicilline", nn: 1, si, o: X.ALLERGIES.filter(x => x[0]).map(([k, t]) => [PEN[k], t, DIT[PEN[k]]]) },
    { k: "alaut", t: "multi", l: "Autre classe", a: "Allergie à une autre classe", nn: 1, sansneg: 1, si, lire: () => null, o: AUT.map(([k, t]) => ["ax_" + k, t]) },
    { k: "atb3", t: "multi", l: "Antibiotique reçu dans les 3 derniers mois", nn: 1, sansneg: 1, sec: "RX", si, lire: () => null, o: REC.map(([k, t]) => ["ar_" + k, t]) }
  ];
  function lire(o) {
    const n = NT.lire(o.brut); ["alpen", "alaut", "atb3"].forEach(k => { delete o.v[k]; delete o.ex[k]; });
    if (n.pen) { o.v.alpen = PEN[n.pen]; o.ex.alpen = n.ex.pen; } if (n.aut.size) { o.v.alaut = new Set([...n.aut].map(k => "ax_" + k)); o.ex.alaut = n.ex["aut|" + [...n.aut][0]]; } if (n.r.size) { o.v.atb3 = new Set([...n.r].map(k => "ar_" + k)); o.ex.atb3 = n.ex["r|" + [...n.r][0]]; }
    return n;
  }
  /* patient du guide → patient du moteur ; terrain : codes du guide → pastilles de /antibiotiques/ */
  function patient(s, v, cas, terrain) {
    const p = E.vide(), a = s.age; p.v = v; p.age = a == null ? null : a; p.enf = a != null && a < 18; p.kg = s.poids || null; p.cl = s.dfg != null ? s.dfg : null; p.al = s.gross === "alla"; p.g = s.gross === "enc" ? "t2" : { enc1: "t1", enc2: "t2", enc3: "t3" }[s.gross] || "";
    (cas || []).forEach(c => p.c.add(c)); p.pen = INV[s.alpen] || ""; (s.alaut || []).forEach(k => p.aut.add(k.slice(3))); (s.atb3 || []).forEach(k => p.r.add(k.slice(3)));
    Object.entries(terrain || {}).forEach(([k, l]) => { if (l) p.t.add(k); }); (s.rx || []).forEach(m => NT.classes(m.id).forEach(k => p.md.add(k))); return p;
  }
  const nom = o => o.nom || o.comp.map(c => X.M[c.m].n).join(" + "), src = k => X.SRC[k] && (X.SRC[k].u || X.SRC[k].hors) ? "i_" + k : undefined;
  function options(id, v, s, { cas, terrain, titre, cle } = {}) {
    const R = E.RAISONS.find(x => x.id === id), p = patient(s, v, cas, terrain), ev = E.evaluer(R, p), ky = cle || "atb", manque = p.enf && !p.kg;
    const opts = ev.g.filter(g => g.k !== "non").map((g, i) => ({ t: (titre && i === 0 ? titre + " : " : "") + (titre && i === 0 ? bas(g.t) : g.t), replie: g.replie, d: [g.opts.length > 1 ? (g.rang === "ordre" ? "Ordre du guide." : "À égalité.") + (g.pourquoi ? " " + g.pourquoi : "") : "", g.note].filter(Boolean).join(" "), cartes: g.opts.map((e, j) => {
      const o = e.o, d = o.d && !/unique|avant/.test(o.d) ? "pendant " + o.d : "", notes = {}, doses = [];
      const nf = o.comp.length === 1 ? Math.max(1, Math.min(2, E.formats(o.comp[0], p, null).length)) : 1;
      for (let f = 0; f < nf; f++) { const l = o.comp.map(c => E.ligne(c, p, null, f, 0, d).replace(/\.$/, "")), q = l.map((x, k) => o.comp.length > 1 ? x.replace(/\. Quantité.*$/, "") : x.replace(/\. Quantité.*$/, "").replace(X.M[o.comp[k].m].n + " ", "")).join(" + "); if (!doses.includes(q)) { doses.push(q); notes[q] = l.join(". Avec : "); } }
      const re = o.comp.map(c => E.rein(c, p)).filter(x => x && !x.ci), L = [["Durée", E.duree(o)]].filter(x => x[1]); re.forEach(x => L.push(["Rein", x.dose ? "dose ajustée à la clairance" + (x.t ? " (" + x.t + ")" : "") : x.t]));
      return { k: ky + "-" + id + "-" + E.cleOpt(o), t: nom(o), rang: g.rang === "ordre" && g.opts.length > 1 ? j + 1 + "." : "", niv: e.niv === "nec" ? "att" : e.niv === "prec" ? "att" : "ok", doses, notes, lbl: manque && /mg\/kg/.test(doses[0]) ? "Dose, poids à inscrire" : "Ordonnance", l: L, m: (o.n ? [{ n: "info", t: o.n }] : []).concat(e.motifs.map(m => ({ n: m.n === "ok" ? "info" : m.n === "prec" ? "att" : m.n, t: m.t, s: src(m.s) }))), x: ky, verbe: "", s: src(ev.s) };
    }) }));
    return { options: opts, ecartes: ev.ecartes.map(e => ({ t: nom(e.o), m: e.motifs.filter(m => m.n === "ci").map(m => ({ n: "ci", t: m.t, s: src(m.s) })) })).filter((e, i, l) => l.findIndex(y => y.t === e.t) === i), b: ev.b.map(b => ({ n: b.n, t: b.t, s: src(ev.s) })), fin: ev.fin, s: src(ev.s), deplace: ev.deplace };
  }
  const SRC = Object.fromEntries(Object.entries(X.SRC).filter(([, x]) => x.u || x.hors && x.t).map(([k, x]) => ["i_" + k, [(x.hors ? "" : "INESSS, ") + bas(x.t), x.d || "", x.u || ""]]));
  const A = { SRC, champs, lire, options, patient, DIT }; if (N) module.exports = A; else r.ANTIBIO = A;
})(typeof window !== "undefined" ? window : globalThis);
