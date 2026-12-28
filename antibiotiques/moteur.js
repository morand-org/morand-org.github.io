/* Antibiotiques courants : moteur. Applique au patient les allergies, contre-indications, interactions et ajustements,
   puis classe les options à l'intérieur du rang donné par l'INESSS. Sans interface : lu aussi par les tests. */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique(require("./donnees.js"), require("./raisons.js")); else racine.ATB_MOTEUR = fabrique(racine.ATB, racine.ATB_RAISONS);
})(typeof self !== "undefined" ? self : this, function (X, RAISONS) {
  "use strict";
  const { SRC, M, FR, REGLES, PENALL, REIN, REIN_OK } = X;
  const BETA = ["pen", "sim", "dif", "carba"], RANG = { ok: 0, prec: 1, nec: 2, ci: 3 };
  const vise = (r, m) => r.m.includes(m) || r.m.includes("@" + M[m].cl);
  const nb = x => String(Math.round(x * 100) / 100).replace(".", ",");
  const AUTR = {
    cef: { cl: ["sim", "dif"], t: "Allergie aux céphalosporines.", s: "pmn-mpoc" }, mac: { cl: ["mac"], t: "Allergie aux macrolides.", s: "pmn-mpoc" }, tet: { cl: ["tet"], t: "Allergie aux tétracyclines.", s: "pmn-itss" },
    fq: { cl: ["fq", "fqt"], t: "Allergie ou réaction sérieuse aux fluoroquinolones.", s: "urinaire-pmn" }, sul: { cl: ["sul"], t: "Allergie aux sulfamides.", s: "urinaire-pmn" }, nit: { cl: ["nit"], t: "Allergie au métronidazole.", s: "pmn-vag" },
    nif: { cl: ["nif"], t: "Allergie à la nitrofurantoïne.", s: "urinaire-pmn" }, lin: { cl: ["lin"], t: "Allergie à la clindamycine.", s: "pmn-vag" }, ami: { cl: ["ami"], t: "Allergie aux aminosides.", s: "pmn-itss" },
  };
  const REC = { pen: ["pen"], cef: ["sim", "dif"], mac: ["mac"], tet: ["tet"], fq: ["fq"], sul: ["sul"] };
  const coche = (p, k) => p.t.has(k) || p.md.has(k);

  function rein(c, p) {
    if (p.cl == null || p.cl >= 100) return null;
    const h = c.ph.length === 1 ? c.ph[0] : {}, cles = Object.keys(REIN).filter(k => k.split("|")[0] === c.m);
    const r = (h.mg && REIN[c.m + "|" + h.mg + "|" + h.f]) || (h.mg && REIN[c.m + "|" + h.mg]) || REIN[c.m + "|*"];
    if (r) {
      const l = r.l.find(x => p.cl < x[0]);
      if (!l) return null;
      if (l[1] === "CI") return { ci: true, t: l[2], s: r.s };
      return { dose: l[1], t: l[2] || "", s: r.s };
    }
    if (h.texte && h.j == null) return null;
    if (REIN_OK[c.m] || ["top", "mact", "fqt", "ipp", "bis"].includes(M[c.m].cl) || p.cl >= 60) return null;
    return { t: cles.length ? "Aucun barème pour cette dose précise : à vérifier." : "Aucun barème dans les sources lues : à vérifier.", s: "" };
  }

  /* État d'une option pour ce patient : ok, prec (descend), nec (dernier choix), ci (écartée), avec les motifs. */
  function juger(o, p, r) {
    let niv = "ok"; const motifs = [];
    const ajout = (n, t, s) => { if (RANG[n] > RANG[niv]) niv = n; if (!motifs.some(x => x.t === t)) motifs.push({ n, t, s }); };
    for (const c of o.comp) {
      const cl = M[c.m].cl, al = PENALL[p.pen];
      if (al && BETA.includes(cl)) { const x = al[cl]; if (x) ajout(x[0], x[1], "allergie"); else if (cl !== "pen" && p.pen !== "non" && p.pen !== "rns") ajout("ok", "Peut être donnée sans précaution malgré l'allergie à la pénicilline.", "allergie"); }
      for (const a of p.aut) if (AUTR[a].cl.includes(cl)) ajout("ci", AUTR[a].t, AUTR[a].s);
      for (const g of REGLES) if (vise(g, c.m) && (g.k ? coche(p, g.k) : g.q(p))) ajout(g.niv === "info" ? "ok" : g.niv === "ci" && o.rel ? "prec" : g.niv, o.rel && g.niv === "ci" ? "Contre-indication relative en dose unique." : g.t, o.rel && g.niv === "ci" ? "lyme-ppe" : g.s);
      if ((c.m === "clarithro" || c.m === "clarithroxl") && p.t.has("foie") && p.cl != null && p.cl < 60) ajout("ci", "Contre-indiquée : insuffisance hépatique grave et insuffisance rénale.", "pmn-mpoc");
      for (const k of p.r) if (REC[k].includes(cl)) {
        if (k === "fq") ajout("prec", "Fluoroquinolone dans les 3 derniers mois : préférer une autre classe.", "urinaire");
        else if (r.r3m === true && !p.enf) ajout("prec", "Classe reçue dans les 3 derniers mois : préférer une autre classe.", r.s[0]);
        else if (r.r3m === "pac" && p.v === "echec" && !p.enf) ajout("prec", "Échec : choisir une classe différente.", "pac-ad");
      }
      const re = rein(c, p); if (re && re.ci) ajout("ci", re.t, re.s);
    }
    return { niv, motifs };
  }

  function evaluer(r, p) {
    const o = r.f(p), ecartes = [], g = [];
    (o.g || []).forEach((x, i) => {
      const opts = [];
      x.opts.forEach(q => { const e = Object.assign({ o: q }, juger(q, p, r)); if (e.niv === "ci") { if (!ecartes.some(y => cleOpt(y.o) === cleOpt(q))) ecartes.push(e); } else opts.push(e); });
      opts.sort((a, b) => RANG[a.niv] - RANG[b.niv]);
      if (opts.length) g.push({ t: x.t, k: x.k || "", rang: x.rang, pourquoi: x.pourquoi || "", note: x.note || "", ouvert: x.ouvert, opts, i, mieux: Math.min(...opts.map(e => RANG[e.niv])) });
    });
    const tard = x => x.k === "iv" ? 9 : x.k === "der" ? 5 : x.mieux;
    const propre = g.some(x => (x.k === "" || x.k === "non") && x.mieux === 0);
    if (!propre) g.sort((a, b) => tard(a) - tard(b) || a.i - b.i);
    g.forEach((x, i) => { x.replie = propre && x.k !== "" && x.k !== "non" && !x.ouvert || (!propre && i > 0 && (x.k === "iv" || x.k === "der") && g[0].k !== x.k); });
    return { b: o.b || [], g, ecartes, s: o.s || r.s[0], fin: o.fin || [], deplace: !propre && g.length > 0 && g[0].i > 0 };
  }
  const cleOpt = o => o.comp.map(c => c.m + c.ph.map(h => h.texte || (h.mg || h.kgj || h.kg) + h.f).join("/")).join("+");

  /* ---------------------------------------------------------------- posologie */
  const taux = h => h.kgj || h.kg;
  function doseMg(h, p, borne) {
    if (h.mg) return h.mg;
    let t = taux(h); if (Array.isArray(t)) { if (borne == null) return null; t = t[borne]; }
    if (p.kg == null) return null;
    const d = h.kgj ? t * p.kg / FR[h.f] : t * p.kg;
    return Math.min(h.max, d);
  }
  const mgTxt = (m, mg) => M[m].aff && M[m].aff[mg] ? M[m].aff[mg] + " mg" : M[m].sachet ? "3 g" : nb(Math.round(mg)) + " mg";
  const HR = { q48h: "aux 48 heures", q36h: "aux 36 heures" };
  const jours = j => j === 1 ? "1 jour" : j + " jours";
  function dosage(c, p) {
    const re = rein(c, p), aj = re && re.dose;
    return c.ph.map(h0 => {
      const h = aj ? Object.assign({}, h0, aj) : h0;
      if (h.texte) return h.texte;
      const v = h.voie || "PO";
      if (h.mg) return mgTxt(c.m, h.mg) + " " + v + " " + (h.j === 1 && h.f === "DIE" ? "une dose" : HR[h.f] || h.f);
      const t = taux(h), base = (Array.isArray(t) ? t.map(nb).join(" à ") : nb(t)) + (h.kgj ? " mg/kg/jour " + v + (h.f === "DIE" ? " DIE" : " divisé " + h.f) : " mg/kg " + v + " " + (h.j === 1 ? "une dose" : h.f));
      return base;
    });
  }
  function duree(o) { return o.d || (() => { const c = o.comp[0], j = c.ph.reduce((s, h) => s + (h.j || 0), 0); return j ? jours(j) : ""; })(); }

  /* Formats offerts : comprimés (dose exacte) et suspensions. */
  function formats(c, p, borne) {
    const m = M[c.m], l = [], re = rein(c, p), ph = re && re.dose ? c.ph.map(h => Object.assign({}, h, re.dose)) : c.ph;
    if (ph.some(h => h.texte || h.voie)) return l;
    const d = ph.map(h => doseMg(h, p, borne)); if (d.some(x => x == null)) return l;
    if (m.co) { const k = m.co.find(x => d.every(y => Math.abs(y / x - Math.round(y / x)) < 1e-9)); if (k) l.push({ co: k, n: d.map(y => y / k), ph, d }); }
    if (m.sachet) l.push({ sachet: true, n: d.map(() => 1), ph, d });
    if (m.su && (p.enf || p.t.has("dysph"))) for (const s of m.su) l.push({ su: s, ml: d.map(y => Math.round(y / s * 50) / 10), ph, d });
    if (!l.some(x => x.su) || !p.enf) return l;
    return l.filter(x => x.su).concat(l.filter(x => !x.su));
  }
  const nomF = (f, m) => f.su ? (M[m].tmp ? "40/200" : m === "amoxclav" ? (f.su === 200 ? "200/28,5" : "400/57") : f.su) + " mg/5 ml" : f.sachet ? "sachet" : "co ou caps de " + (M[m].aff && M[m].aff[f.co] ? M[m].aff[f.co] : f.co) + " mg";
  function ligne(c, p, j, fi, borne, dtxt) {
    const m = M[c.m], fs = formats(c, p, borne), f = fs[Math.min(fi || 0, fs.length - 1)], plus = c.ph.length > 1;
    const total = c.ph.reduce((s, h) => s + (h.j || 0), 0);
    const jj = h => plus || j == null ? h.j : j, dur = h => h.f === "DIE" && jj(h) === 1 ? "" : jj(h) ? " pendant " + jours(jj(h)) : dtxt ? " " + dtxt : "";
    if (!f) {
      const re = rein(c, p), t = dosage(c, p), corps = t.map((x, i) => x + (c.ph[i].texte ? (j ? " pendant " + jours(j) : "") : dur(c.ph[i]))).join(", puis ");
      const h = c.ph[0], mg = !h.texte && !h.mg ? doseMg(h, p, borne) : null;
      return m.n + " " + (mg != null && !plus ? nb(Math.round(mg)) + " mg " + (h.voie || "PO") + " " + (h.j === 1 ? "une dose" : h.f) + dur(h) : corps) + (re && !re.dose && re.t && !re.ci ? " (rein : " + re.t + ")" : "") + ".";
    }
    let q = 0;
    const parts = f.ph.map((h, i) => {
      const n = f.su ? f.ml[i] : f.n[i], fois = h.qte && (j == null || j === h.j) ? h.qte : FR[h.f] * (jj(h) || 0); q += n * fois;
      const une = h.f === "DIE" && jj(h) === 1;
      const quoi = f.su ? nb(n) + " ml (" + nb(Math.round(f.d[i])) + " mg)" : f.sachet ? "1 sachet de 3 g" : mgTxt(c.m, f.d[i]) + (n !== 1 ? " (" + nb(n) + " x " + (m.aff && m.aff[f.co] ? m.aff[f.co] : f.co) + " mg)" : "");
      return quoi + " PO " + (une ? "une dose" : h.f === "q48h" ? "aux 48 heures" : h.f === "q36h" ? "aux 36 heures" : h.f) + (h.qte && (j == null || j === h.j) ? ", " + h.qte + " doses" : dur(h));
    });
    const nom = m.n + (f.su ? " " + nomF(f, c.m) : "");
    const re = rein(c, p), av = re && !re.dose && re.t && !re.ci && re.s && !REIN_OK[c.m] ? " (à ajuster selon le rein : " + re.t.replace(/\.$/, "") + ")" : "";
    return nom + " : ".slice(f.su ? 0 : 3) + (f.su ? "" : " ") + parts.join(", puis ") + av + "." + (q ? " Quantité : " + (f.su ? Math.ceil(q) + " ml" : Math.ceil(q) + (f.sachet ? " sachet" + (q > 1 ? "s" : "") : "")) + "." : "");
  }
  /* Molécules que la raison peut proposer, pour n'afficher que les questions utiles. */
  function molecules(r, p) {
    const s = new Set();
    for (const v of r.vars ? r.vars.map(x => x[0]) : [null]) for (const c of [new Set(), new Set((r.c || []).map(x => x[0]))]) try { r.f(Object.assign({}, p, { v, c })).g.forEach(g => g.opts.forEach(o => o.comp.forEach(k => s.add(k.m)))); } catch (e) { /* variante sans objet */ }
    return s;
  }
  function utiles(r, p) {
    const ms = molecules(r, p), k = new Set(r.k || []);
    REGLES.forEach(g => { if (g.k && [...ms].some(m => vise(g, m))) k.add(g.k); });
    return { k, ms };
  }
  const cockcroft = (age, kg, cr, f) => age && kg && cr ? Math.round((140 - age) * kg * 1.2 / cr * (f ? 0.85 : 1)) : null;
  const vide = () => ({ v: null, c: new Set(), t: new Set(), md: new Set(), r: new Set(), aut: new Set(), pen: "", age: null, enf: false, kg: null, cl: null, g: "", al: false });
  return { evaluer, doseMg, dosage, duree, formats, nomF, ligne, rein, utiles, cockcroft, vide, cleOpt, nb, RAISONS, SRC, taux };
});
