/* Anxiété et dépression : le traitement. Classement tiré des tableaux des deux comparateurs du site (antidepresseurs/choix/donnees.js et
   anxiete/choix/donnees.js, mêmes cotes) ; doses, paliers et délais du protocole national de l'INESSS (2024) ; ajout ou substitution selon CANMAT 2023. */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports; if (N) { const g = globalThis; g.window = g.window || g; require("../antidepresseurs/choix/donnees.js"); require("../anxiete/choix/donnees.js"); if (g.window !== g) { g.AD = g.window.AD; g.ANX = g.window.ANX; } }
  const X = N ? require("./sources.js") : r.CLES;
  /* INESSS, annexe V. a : départ réduit si … ; m : maximum réduit si … ; p : palier ; w : semaines entre deux changements */
  const PMN = {
    cit: { d: "20", a: ["10", "vieux ih c19"], ax: "5 à 10", min: 20, max: 40, m: [20, "vieux ih c19"], p: [10, 20], w: "1 semaine", s: "pmn#12" },
    escit: { d: "10", a: ["5", "vieux ih c19"], ax: "5 à 10", min: 10, max: 20, m: [10, "vieux ih c19"], p: [5, 10], w: "1 semaine", s: "pmn#12" },
    fluox: { d: "20", a: ["10", "vieux ih ir"], min: 20, max: 60, m: [20, "ih"], p: [10, 20], w: "2 semaines", s: "pmn#12" },
    fluvox: { d: "50", a: ["25", "anx vieux ih ir"], min: 100, max: 300, p: [25, 50], w: "1 semaine", h: "HS", s: "pmn#12" },
    parox: { d: "20", a: ["10", "anx vieux ih ir"], min: 20, max: 50, m: [40, "vieux ih ir"], mp: 60, p: [10, 10], w: "1 à 2 semaines", s: "pmn#12" },
    sert: { d: "50", a: ["25", "anx vieux ih"], min: 50, max: 200, p: [25, 50], w: "1 à 2 semaines", wx: "2 semaines", s: "pmn#12" },
    desv: { d: "50", min: 50, max: 100, m: [50, "ir"], p: [50, 50], w: "2 semaines", s: "pmn#13" },
    dulox: { d: "30", min: 60, max: 120, p: [30, 30], w: "1 à 2 semaines", s: "pmn#13" },
    levo: { d: "20", min: 40, max: 120, p: [20, 40], w: "2 jours", s: "pmn#13" },
    venla: { d: "37,5 à 75", a: ["37,5", "anx ih ir"], min: 75, max: 225, p: [37.5, 75], w: "4 à 7 jours", wx: "1 semaine", s: "pmn#13" },
    vort: { d: "10", a: ["5", "vieux d6"], min: 10, max: 20, m: [10, "vieux d6"], p: [5, 10], w: "1 à 2 semaines", s: "pmn#14" },
    bup: { d: "150", min: 150, max: 300, p: [150, 150], w: "1 semaine", f: "XL ", s: "pmn#14" },
    mirt: { d: "15", a: ["7,5", "vieux"], min: 15, max: 45, p: [15, 15], w: "1 à 2 semaines", h: "HS", s: "pmn#15" },
    vila: { d: "10", min: 20, max: 40, m: [20, "c34"], p: [10, 20], w: "1 semaine", s: "pmn#15" },
    quet: { d: "50", min: 150, max: 300, p: [50, 50], w: "1 semaine", h: "en soirée", f: "XR ", s: "pmn#16" }
  };
  /* moins de 18 ans : doses de la Société canadienne de pédiatrie et du module sur la santé mentale des adolescents */
  const PED = { fluox: ["10", "10 à 40 mg/j", X("019.a-fluox-dose 005.m-dose")], escit: ["5", "5 à 20 mg/j", X("005.m-dose")], sert: ["25", "25 à 200 mg/j", X("005.m-dose")] };
  const nb = x => String(Math.round(x * 10) / 10).replace(".", ","), maj = t => t.charAt(0).toUpperCase() + t.slice(1);
  /* catalogue des médicaments → molécule des comparateurs */
  const ID = { sertraline: "sert", citalopram: "cit", escitalopram: "escit", fluoxetine: "fluox", fluvoxamine: "fluvox", paroxetine: "parox", venlafaxine: "venla", desvenlafaxine: "desv", duloxetine: "dulox", levomilnacipran: "levo", bupropion: "bup", mirtazapine: "mirt", vortioxetine: "vort", vilazodone: "vila", quetiapine: "quet", aripiprazole: "arip", brexpiprazole: "brex", esketamine: "esk", clomipramine: "clomi", pregabaline: "prega", buspirone: "buspi", hydroxyzine: "hydrox", propranolol: "propra", prazosine: "prazo", alprazolam: "alpra", bromazepam: "broma", clonazepam: "clona", diazepam: "diaz", lorazepam: "lora", oxazepam: "oxaz" };
  const FOND = "isrs irsn vortioxetine vilazodone bupropion mirtazapine atc imao", ANXD = ["tag", "panique", "tas", "tspt", "toc", "agora"], a = (m, c) => m.def.cl.some(k => c.split(" ").includes(k));
  const dci = m => maj(m.dci.replace(/ XR| XL| SR/, "")), marque = m => (m.marque || "").replace(/®/g, "").replace(/\s*\(.*\)/, "").split(/[,;/]/)[0].replace(/\bXR\b|\bXL\b/, "").trim(), nom = (m, id) => dci(m) + (PMN[id] && PMN[id].f ? " " + PMN[id].f.trim() : "") + (marque(m) ? " (" + marque(m) + ")" : "");
  const bas = t => /^[A-ZÀ-Ý]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

  /* dose quotidienne en mg à partir de « 50 mg BID » */
  function jour(t) { const x = (t || "").replace(",", ".").match(/(\d+(?:\.\d+)?)\s*(?:mg)?/i); if (!x) return null; const f = /\b(bid|2 ?fois|2 ?x)\b/i.test(t) ? 2 : /\b(tid|3 ?fois|3 ?x)\b/i.test(t) ? 3 : /\bqid\b/i.test(t) ? 4 : 1; return +x[1] * f; }

  /* ce que la visite apprend au classement : ligne du comparateur → [précision, libellé] */
  function caracs(s, H) {
    const t = H.t, rx = s.rx || [], L = [], y = (id, q) => L.push([id, q]), de = c => rx.some(m => a(m, c));
    if (t.has("fati") || t.has("hyps")) y("asthenie"); if (t.has("inso")) { y("sedatif"); y("insomnie"); } if (t.has("conc")) y("cognitif"); if (["idsu", "plan", "tent"].some(k => t.has(k))) y("surdose");
    if (t.has("epoi") || t.has("aobe")) y("poids"); if (t.has("esex")) y("sexuel"); if (t.has("tabq")) y("tabac"); if (t.has("oout")) y("oubli"); if (t.has("alex")) y("alcool", "alcool"); else if (t.has("subs")) y("alcool", "autre"); if (t.has("cond")) y("conduite");
    if (t.has("atdh")) y("tdah"); if (t.has("atca")) y("boulimie"); if (t.has("ediv")) y("nausees"); if (t.has("etre")) y("tremblements"); if (t.has("adia")) y("diabete"); if (t.has("amig")) { y("cephalees"); y("migraine"); } if (t.has("adne")) { y("neuropathie"); y("douleur"); } if (t.has("adms")) { y("msk"); y("douleur"); } if (t.has("acol")) y("colon");
    if (t.has("aqt")) y("qt", "long"); else if (de("antiaryt amiodarone macrolide quinolone")) y("qt", "rx"); if (t.has("acor")) y("coronarien"); if (t.has("ahta") || s.tas >= 140 || s.tad >= 90) y("hta"); if (t.has("ahep")) y("foie"); if (t.has("arei")) y("rein"); if (t.has("amen")) y("menopause"); if (t.has("aconv")) y("epilepsie"); if (t.has("agla")) y("glaucome", "oui"); if (t.has("apro")) y("prostate"); if (t.has("aapn")) y("respiratoire"); if (t.has("aast")) y("asthme");
    if (de("tamoxifene")) y("cyp2d6", "tamox"); else if (rx.some(m => ["codeine", "codeine-acetaminophene"].includes(m.id) || a(m, "tramadol"))) y("cyp2d6", "opio"); else if (rx.some(m => ["metoprolol", "risperidone", "atomoxetine"].includes(m.id))) y("cyp2d6", "autre");
    if (de("opioide tramadol")) y("opioides"); if (rx.length >= 5) y("polypharmacie"); const sg = de("warfarine acoag") ? "warf" : de("aod") ? "aod" : de("antiplaq") ? "clopi" : de("asa") ? "aas" : de("ains") ? "ains" : ""; if (sg || t.has("asai")) y("saignement", sg);
    if (H.e) y("moins18"); if (H.vieux) y("plus65"); if (H.enc || s.gross === "gpro") y("enceinte"); if (H.alla) y("allaite"); if (t.has("postp") && !H.enc) y("postpartum"); return L;
  }
  const VAL = { OO: 2, O: 1, X: -2 }, val = c => typeof c === "number" ? c : c === "XX" ? "XX" : VAL[c] || 0;
  const cel = (l, id, q) => { const o = q && l.q && l.q.options.find(x => x.id === q); if (o && o.c && o.c[id] != null) return { v: val(o.c[id]), p: o.libelle }; const c = l.c[id]; if (!c) return o ? { v: 0 } : null; return { v: c.f != null ? c.f : val(c.cote), p: o ? o.libelle : "" }; };
  const court = t => t.replace(/\s*\(.*?\)/g, "").replace(/^prend (un |une )?/, "");

  /* classement : D comparateur, conds lignes du diagnostic, mode init | change | ajout */
  function classer(D, src, conds, s, H, mode) {
    const LI = Object.fromEntries(D.lignes.map(l => [l.id, l])), C = conds.map(k => [k]).concat(caracs(s, H)).filter(c => LI[c[0]]), t = H.t;
    const rx = (s.rx || []).map(m => ID[m.id]).filter(Boolean), ess = (s.essais || []).map(m => ({ id: ID[m.id], rep: m.rep, dep: m.dep })).filter(x => x.id), rates = ess.filter(x => x.rep === "nul" && x.dep !== "e4"), fam = {}; rates.forEach(x => { const m = D.molecules.find(y => y.id === x.id); if (m) fam[m.famille] = (fam[m.famille] || 0) + 1; });
    const out = [], ec = [], imao = (s.rx || []).some(m => a(m, "imao"));
    D.molecules.forEach(m => {
      const sec = m.section, c0 = conds.map(k => cel(LI[k] || { c: {} }, m.id)); if (H.e && !PED[m.id]) return; if (mode === "ajout" ? !conds.some(k => cel(LI[k], m.id)) || rx.includes(m.id) : sec !== "principal" || rx.includes(m.id)) return;
      if (mode !== "ajout" && D === r.ANX && ["quet", "hydrox", "buspi"].includes(m.id) && !conds.some(k => cel(LI[k], m.id))) return; if (mode !== "ajout" && D === r.ANX && conds.length && c0.every(c => !c || c.v === 0)) return;
      let n = 0; const mo = [], non = []; C.forEach(([k, q]) => { const c = cel(LI[k], m.id, q); if (!c) return; const lib = maj(court(c.p || LI[k].libelle)); if (c.v === "XX") return non.push({ n: "ci", t: lib, s: src + "#" + PG(D, m) }); if (!c.v) return; n += c.v; mo.push({ n: c.v > 0 ? "ok" : "att", t: lib + (c.v > 0 ? " : favorable" : " : défavorable"), p: Math.abs(c.v) }); });
      const e = ess.find(x => x.id === m.id); if (e) { if (e.rep === "nul") (e.dep === "e4" ? mo : non).push({ n: "att", t: e.dep === "e4" ? "Déjà essayée moins de 4 semaines : essai inadéquat" : "Déjà essayée sans succès" }); else if (e.rep === "eff") non.push({ n: "ci", t: "Mal tolérée auparavant" }); else if (e.rep === "bon") { n += 2; mo.unshift({ n: "ok", t: "Bonne réponse antérieure", p: 5 }); } else if (e.rep === "par") mo.push({ n: "info", t: "Réponse partielle antérieure" }); }
      if ((fam[m.famille] || 0) >= 2) { n -= 1; mo.push({ n: "att", t: "Deux échecs dans la même classe", p: 1 }); }
      if (m.id === "bup" && (t.has("alse") || t.has("aconv") || t.has("atca"))) non.push({ n: "ci", t: t.has("alse") ? "Sevrage récent d'alcool ou de benzodiazépine" : t.has("aconv") ? "Convulsions" : "Boulimie ou anorexie", s: "pmn#14" });
      if (imao && PMN[m.id] && m.id !== "quet") non.push({ n: "ci", t: "IMAO en cours : attendre au moins 14 jours après l'arrêt", s: "pmn#12" }); if (m.id === "esk" && rates.length < 2) return;
      if (non.length) { const v = new Set(); ec.push({ t: nom(m, m.id), m: non.filter(x => !v.has(x.t) && v.add(x.t)) }); return; }
      out.push({ m, n, mo: mo.sort((x, y) => (y.p || 0) - (x.p || 0)).slice(0, 6) });
    });
    out.sort((x, y) => y.n - x.n); return { out, ec };
  }
  const PG = (D, m) => D === r.AD ? m.page : m.page || 18;
  function limites(s, H) { const rx = s.rx || [], t = H.t; return { vieux: H.vieux, ih: t.has("ahep"), ir: t.has("arei"), c19: rx.some(m => ["omeprazole", "esomeprazole"].includes(m.id)), d6: rx.some(m => ["bupropion", "fluoxetine", "paroxetine"].includes(m.id)), c34: rx.some(m => ["clarithromycine", "itraconazole"].includes(m.id)), anx: ANXD.some(k => (s.dxl || []).includes(k)) || t.has("detr") }; }
  const si = (l, L) => l.split(" ").some(k => L[k]), POUR = { vieux: "65 ans et plus", ih: "maladie du foie", ir: "maladie du rein", c19: "oméprazole ou ésoméprazole", d6: "bupropion, fluoxétine ou paroxétine en cours", c34: "inhibiteur puissant du CYP3A4", anx: "trouble anxieux" }, qui = (l, L) => l.split(" ").filter(k => L[k]).map(k => POUR[k]).join(", ");
  const maxi = (p, L, pan) => { const b = p.m && si(p.m[1], L); return b ? p.m[0] : pan && p.mp ? p.mp : p.max; };

  function carte(D, src, x, i, s, H, mode, cle) {
    const m = x.m, f = m.fiche, p = mode === "ajout" ? null : PMN[m.id], L = limites(s, H), l = [], sr = [src + "#" + PG(D, m)]; let d;
    if (H.e) { const q = PED[m.id]; d = [q[0] + " mg die"]; l.push(["Intervalle", q[1]], ["Surveiller", "idées suicidaires à chaque visite, surtout le premier mois"]); sr.unshift(...q[2]); }
    else if (p) { const red = p.a && si(p.a[1], L), ax = !red && L.anx && p.ax; d = [red ? p.a[0] : ax ? p.ax : p.d]; d = d.map(y => p.f ? y : y).map(y => y + " mg " + (p.h || "die")); const pan = (s.dxl || []).includes("panique"), mx = maxi(p, L, pan); if (red) l.push(["Départ réduit", qui(p.a[1], L)]); l.push(["Ajuster", "par " + (p.p[0] === p.p[1] ? nb(p.p[0]) : nb(p.p[0]) + " à " + nb(p.p[1])) + " mg, au moins " + (L.anx && p.wx || p.w) + " entre deux changements"], ["Intervalle", (p.min > mx ? "" : nb(p.min) + " à ") + nb(mx) + " mg/j" + (mx < p.max ? " (maximum réduit : " + qui(p.m[1], L) + ")" : "")]); sr.unshift(p.s); }
    else { d = [bas(f.depart)]; if (f.titration) l.push(["Ajuster", f.titration]); if (f.habituelle) l.push(["Dose habituelle", f.habituelle]); if (f.max) l.push(["Maximum", f.max]); }
    if (H.vieux && f.ages && !p) l.push(["65 ans et plus", f.ages]); if (H.t.has("ahep") && f.ih) l.push(["Foie", f.ih.replace(/^IH : /, "")]); if (H.t.has("arei") && f.ir) l.push(["Rein", f.ir.replace(/^IR : /, "")]); if (f.prise) l.push(["Prise", f.prise]); if (f.surveillance) l.push(["Surveiller", f.surveillance]); if (mode === "ajout" && f.ci) l.push(["Interactions", f.ci]);
    l.forEach(y => { y[1] = y[1].replace(/ — /g, " : ").replace("opioïdes (dépression respiratoire, sédation profonde, décès) : limiter", "opioïdes (dépression respiratoire, sédation profonde, décès), limiter").replace("ClCr : 30", "ClCr, 30"); });
    const bzd = m.famille === "benzodiazépine", sous = [m.famille, m.ramq ? m.ramq === "O" ? "inscrit à la liste de la RAMQ" : "non inscrit à la liste de la RAMQ, à vérifier" : ""].filter(Boolean).join(" · ");
    return { k: cle + "-" + m.id, t: nom(m, m.id), rang: i, niv: x.n < 0 ? "att" : "ok", sous, l, doses: d, lbl: mode === "ajout" ? "Dose de départ, en ajout" : "Dose de départ", m: x.mo.map(({ n, t }) => ({ n, t })), s: sr, verbe: mode === "ajout" ? "Ajouter " : mode === "change" ? "Remplacer par " : "Débuter ", x: cle, fin: H.e ? "Avec une psychothérapie, suivi rapproché" : p && !bzd ? "Augmenter par " + (p.p[0] === p.p[1] ? nb(p.p[0]) : nb(p.p[0]) + " à " + nb(p.p[1])) + " mg à intervalles d'au moins " + (L.anx && p.wx || p.w) + " selon la réponse et la tolérance" : bzd ? "Courte durée, le temps qu'un traitement de fond agisse" : "" };
  }
  /* rangs à égalité : même chiffre */
  const ranger = l => { let g = 0, d = null; return l.map(x => { if (x.n !== d) { g++; d = x.n; } return String(g); }); };
  function groupe(t, d, D, src, conds, s, H, mode, cle, garder, plis) { const { out, ec } = classer(D, src, conds, s, H, mode), l = garder ? out.filter(garder) : out, rg = ranger(l), c = l.map((x, i) => carte(D, src, x, rg[i], s, H, mode, cle)), n = plis || 4; const g = []; if (c.length) g.push({ t, d, cartes: c.slice(0, n) }); if (c.length > n) g.push({ t: "Autres options (" + (c.length - n) + ")", cartes: c.slice(n), replie: true }); return { g, ec }; }

  /* diagnostics retenus → comparateur et lignes */
  function contexte(s) { const d = s.dxl || [], dep = d.some(k => ["tdm", "tdp"].includes(k)), ax = ["tag", "panique", "tas", "tspt", "toc"].filter(k => d.includes(k)); return { dep, ax, D: dep ? r.AD : ax.length ? r.ANX : null, src: dep ? "ad" : "anx", conds: ax }; }

  /* antidépresseur en cours : ce que l'INESSS prévoit selon la durée et la réponse */
  const RB = { rem: "rémission", par: "réponse partielle", nul: "peu ou pas de réponse", eff: "mal toléré" };
  function actuels(s, H) {
    const c = contexte(s), out = { etapes: [], options: [], ecartes: [], lignes: [], fond: null, ajout: false, change: false }; if (!c.D || H.t.has("bipo")) return out;
    const fond = (s.rx || []).filter(m => a(m, FOND) && !(m.id === "amitriptyline" && !m.rep)); if (!fond.length) return out; const m = fond.find(x => x.rep) || fond[0], id = ID[m.id], p = PMN[id], L = limites(s, H), nm = bas(M(m)), cur = jour(m.dose), pan = (s.dxl || []).includes("panique"), mx = p ? maxi(p, L, pan) : null, y = m.rep, sem = m.dep; out.fond = m;
    const ch = [], src = p ? [p.s, "pmn#4"] : ["pmn#17", "pmn#4"], sup = [], sous = p && cur != null && cur < p.min && !(p.a && si(p.a[1], L) && !["fluvox", "sert"].includes(id)), auMax = p && cur != null && cur >= mx, h = " " + (p && p.h || "die"), x = "actuel";
    const hausse = (note) => { if (!p || cur == null || auMax) return false; const v = [...new Set([p.p[0], p.p[1]].map(q => Math.min(mx, cur + q)).filter(q => q > cur))]; v.forEach(q => ch.push({ k: "act-h" + q, l: "Augmenter à " + nb(q) + " mg" + h, d: note || "", s: src, x, note: "Augmenter " + nm + " de " + nb(cur) + " à " + nb(q) + " mg" + h })); return v.length; };
    const meme = d => ch.push({ k: "act-m", l: "Poursuivre à la même dose", d, s: "pmn#5", x, note: "Poursuivre " + nm + (m.dose ? " " + m.dose : "") });
    const tr = c.ax.length && !c.dep, toc = c.ax.includes("toc") && !c.dep; let t = "", d = "";
    if (cur != null && p && cur > mx) out.alerte = { n: "att", t: maj(nm) + " à " + nb(cur) + " mg/j dépasse le maximum de l'INESSS (" + nb(mx) + " mg/j" + (mx < p.max ? " : " + qui(p.m[1], L) : "") + ").", s: p.s };
    if (p && cur != null && cur > mx) { t = "dose au-dessus du maximum de l'INESSS"; d = mx < p.max ? "Maximum de " + nb(mx) + " mg/j : " + qui(p.m[1], L) + "." : "Maximum de " + nb(mx) + " mg/j."; ch.push({ k: "act-b", l: "Diminuer à " + nb(mx) + " mg" + h, d: "", s: src, x, note: "Diminuer " + nm + " de " + nb(cur) + " à " + nb(mx) + " mg" + h + ", dose maximale" + (mx < p.max ? " (" + qui(p.m[1], L) + ")" : "") }); if (y === "rem") out.arret = true; else out.change = true; }
    else if (y === "eff") { t = "Effets indésirables : à décider avec la personne"; d = "Selon leur nature, leur gravité et leur durée : beaucoup sont transitoires."; ch.push({ k: "act-m", l: "Maintenir la dose, effet jugé transitoire", s: "pmn#4", x, note: "Poursuivre " + nm + (m.dose ? " " + m.dose : "") + ", effet indésirable jugé transitoire" }); if (p && cur != null && cur - p.p[0] > 0) ch.push({ k: "act-b", l: "Diminuer à " + nb(cur - p.p[0]) + " mg" + h, d: "Plus petit palier.", s: src, x, note: "Diminuer " + nm + " de " + nb(cur) + " à " + nb(cur - p.p[0]) + " mg" + h }); out.change = true; }
    else if (y === "rem") { t = "Rémission : maintenir"; meme("Même dose que pendant la phase aiguë."); out.arret = true; }
    else if (sous && sem !== "a1") { t = "Dose sous l'intervalle thérapeutique"; d = "Minimum de " + nb(p.min) + " mg/j" + (L.anx || L.vieux || L.ih || L.ir ? " ; utiliser le plus petit palier" : "") + "."; hausse("Atteindre d'abord la dose minimale."); if (y === "par") meme("Si la réponse suffit et que la tolérance limite la hausse."); }
    else if (sem === "a1") { t = "Moins de 2 semaines à cette dose"; d = "Trop tôt pour juger : l'effet peut commencer vers 2 semaines et prendre jusqu'à 8 semaines."; meme(""); if (sous) hausse("Pour atteindre la dose minimale, si le délai entre deux changements est respecté."); }
    else if (sem === "a2") { t = "2 à 4 semaines"; d = "Un effet n'est pas toujours attendu à ce stade."; meme(""); if (y === "nul" && (s.phq >= 20 || !c.dep && H.t.has("detr"))) hausse("Symptômes sévères sans amélioration : ne pas trop retarder la hausse."); }
    else if (sem === "a3" && y === "par") { t = "4 à 8 semaines, réponse partielle"; meme("Un délai supplémentaire peut suffire."); const moy = p ? (p.min + mx) / 2 : 0; if (p && ["fluvox", "sert", "venla"].includes(id) ? cur != null && cur < moy : tr) hausse(p && ["fluvox", "sert", "venla"].includes(id) ? "La moyenne de l'intervalle n'est pas atteinte." : "Bénéfice possible, mais incertain."); if (tr) out.ajout = true; }
    else if (sem === "a4" && y === "par") { t = "8 à 12 semaines, réponse partielle"; d = "Trois voies, à choisir avec la personne."; meme(""); hausse("Bénéfice possible, mais incertain ; plus d'effets indésirables."); out.ajout = true; }
    else if (y === "nul" || y === "par") { t = (sem === "a3" ? "4 à 8 semaines, " : sem === "a4" ? "8 à 12 semaines, " : sem === "a5" ? "Plus de 12 semaines, " : "") + (y === "nul" ? "peu ou pas de réponse" : "sans rémission"); d = "Revoir d'abord l'observance, le diagnostic, les comorbidités et les substances. Ensuite : psychothérapie, substitution ou ajout."; if (toc && sem !== "a5") d = "TOC : un essai adéquat dure 12 semaines à la dose maximale tolérée. " + d; hausse("Si la dose n'est pas encore optimale."); out.change = y === "nul"; out.ajout = y === "par"; if (y === "nul") out.second = true; }
    else { t = maj(nm); d = "Préciser la réponse, la durée et la dose pour obtenir la prochaine étape."; }
    const sr = toc ? ["pmn#5", "anx#18"] : ["pmn#5", X("GEN.CANMAT-echec")].flat(); out.etapes.push({ t: maj(nm) + (m.dose ? " " + m.dose : "") + " : " + bas(t), d, s: y ? sr : undefined, choix: ch }); if (t === maj(nm)) out.etapes[0].t = maj(nm);
    if (t && y === "par" && ["a4", "a5"].includes(sem) || y === "par" && out.ajout) out.dit = "CANMAT 2023 : une réponse partielle bien tolérée oriente vers un ajout ; l'absence de réponse ou l'intolérance, vers un changement.";
    if (out.change || out.second) out.change = true; return out;
  }
  const M = m => { const n = r.MEDIC || (N && require("../visite/medicaments.js")); return n.nom(m.def); };

  function traiter(s, H, x) {
    const c = contexte(s), o = { etapes: [], options: [], ecartes: [], alertes: [], fond: null }; if (!c.D) return o; const act = actuels(s, H); Object.assign(o, { fond: act.fond, ajout: act.ajout, change: act.change, arret: act.arret, dit: act.dit }); if (act.alerte) o.alertes.push(act.alerte); o.etapes.push(...act.etapes);
    const pousser = q => { o.options.push(...q.g); q.ec.forEach(e => o.ecartes.some(z => z.t === e.t) || o.ecartes.push(e)); };
    const dd = (c.dep ? "Classement du comparateur des antidépresseurs (CANMAT 2023), selon le profil coché." : "Classement du comparateur de l'anxiété (Katzman 2014, VA/DoD 2023, CANMAT/ICOCS 2025), selon le profil coché.") + " Même chiffre : à égalité.";
    const ajout = plis => { const k = c.dep ? ["resistante"] : c.ax.includes("tspt") && c.ax.length === 1 ? [] : ["potentialisation"]; if (k.length) { const g = q => c.dep || (q.m.id === "prega" ? c.ax.includes("tag") : c.ax.includes("toc") || q.m.id === "quet" && c.ax.includes("tag")); const z = groupe("Ajouter un médicament", (act.dit ? act.dit + " " : "") + (H.t.has("inso") || H.t.has("aapn") ? "Écarter d'abord une apnée du sommeil. " : "") + "Même chiffre : à égalité.", c.D, c.src, k, s, H, "ajout", "aj", g); if (plis) z.g.forEach(q => { q.replie = true; }); pousser(z); } };
    const change = plis => { const z = groupe("Changer de médicament", dd, c.D, c.src, c.conds, s, H, "change", "ch", q => q.m.famille !== "benzodiazépine" && !["hydrox", "quet"].includes(q.m.id)); if (plis) z.g.forEach(q => { q.replie = true; }); pousser(z); };
    if (act.fond) { const y = act.fond.rep; if (y === "nul" || y === "eff" || y === "par") { if (act.ajout && !act.change) { ajout(); if (act.fond.dep !== "a3") change(true); } else if (act.change) { change(); if (y === "nul") ajout(true); } }
      if (act.change && o.options.length && a(act.fond, FOND)) { const flu = act.fond.id === "fluoxetine"; o.etapes.push({ t: "Comment faire le changement", d: "Si un autre médicament est retenu plus bas.", choix: flu ? [{ k: "chg-f", l: "Cesser la fluoxétine, attendre 4 à 7 jours, puis débuter le suivant", d: "Sa longue demi-vie évite la diminution graduelle, mais l'inhibition du CYP2D6 dure des semaines.", s: [...X("019.b-switch"), "ad#22"], x: "chg", note: "Cesser la fluoxétine, attendre 4 à 7 jours, puis débuter le nouveau médicament" }] : [{ k: "chg-x", l: "Chevauchement : diminuer le premier pendant qu'on augmente le second", d: "Méthode habituelle.", s: ["ad#22", ...X("019.c-switch")], x: "chg", note: "Changement par chevauchement : diminution graduelle " + de(bas(M(act.fond))) + " pendant l'augmentation du nouveau médicament" }, { k: "chg-v", l: "Cesser graduellement le premier, puis débuter le second", d: "Si le changement n'est pas urgent ou s'il y a déjà eu des symptômes d'arrêt.", s: "ad#22", x: "chg", note: "Cesser graduellement " + bas(M(act.fond)) + ", puis débuter le nouveau médicament" }] }); } }
    else { const lig = x && x.leger; const z = groupe(lig ? "Médicament, si la psychothérapie ne suffit pas ou n'est pas accessible" : "Médicament de fond", dd, c.D, c.src, c.conds, s, H, "init", "in", q => q.m.famille !== "benzodiazépine"); if (lig) z.g.forEach(q => { q.replie = true; }); pousser(z); }
    if (c.ax.length && !H.e && !H.vieux) { const li = r.ANX.lignes.find(l => l.id === (c.ax.includes("tspt") ? "tspt" : c.ax.includes("toc") ? "toc" : c.ax[0])); if (!c.ax.includes("tspt") && !c.ax.includes("toc") && li) { const D2 = { lignes: r.ANX.lignes, molecules: r.ANX.molecules.filter(m => m.section === "bzd").map(m => Object.assign({}, m, { section: "principal" })) }; const q = classer(D2, "anx", [li.id, "rapide"].filter(k => r.ANX.lignes.some(l => l.id === k)), s, H, "init"); const bad = H.t.has("alex") || H.t.has("subs") || H.t.has("aapn") || (s.rx || []).some(m => a(m, "opioide tramadol")); if (!bad && !(s.rx || []).some(m => a(m, "benzo"))) { const rg = ranger(q.out), l = q.out.filter(z => z.n > 0).map((z, i) => carte(r.ANX, "anx", z, rg[i], s, H, "ajout", "bz")).map(z => Object.assign(z, { lbl: "Dose de départ", fin: "Courte durée, le temps que le traitement de fond agisse" })); if (l.length) o.options.push({ t: "Soulagement rapide, à court terme", d: "Seulement si les symptômes sont sévères, le temps que le traitement de fond agisse. Première ordonnance d'une semaine au plus.", cartes: l, replie: true }); } } }
    if (H.t.has("soas") && !H.e) { const m = r.ANX.molecules.find(z => z.id === "propra"); if (m && !H.t.has("aast")) o.options.push({ t: "Anxiété de performance, au besoin", cartes: [carte(r.ANX, "anx", { m, n: 1, mo: [] }, "", s, H, "ajout", "pe")].map(z => Object.assign(z, { verbe: "Débuter ", lbl: "Dose" })), replie: true }); }
    if (c.ax.includes("tspt") && H.t.has("cauc") && !H.e) { const m = r.ANX.molecules.find(z => z.id === "prazo"); if (m && !(s.rx || []).some(z => z.id === "prazosine")) o.options.push({ t: "Cauchemars du TSPT", cartes: [carte(r.ANX, "anx", { m, n: 1, mo: [] }, "", s, H, "ajout", "ca")], replie: true }); }
    return o;
  }
  const de = t => (/^[aeiouyhéèê]/i.test(t) ? "de l'" : "de ") + t;
  const T = { PMN, ID, FOND, jour, caracs, classer, contexte, actuels, traiter, limites, maxi, RB, a }; r.HUMTX = T; if (N) module.exports = T;
})(typeof window !== "undefined" ? window : globalThis);
