/* Suivi du TDAH : lit la visite (âge, critères, questions, examen, profil), donne la conduite des réponses anormales, classe les
   options de médication à partir de donnees.js (produit par outils/tdah/page.py à partir de outils/tdah/data.py et plus.py), rédige une note
   par thème, une feuille de conseils et des lettres. Rien n'est transmis ni conservé. */
(() => {
  "use strict";
  const D = window.TDAH, form = document.getElementById("profil");
  if (!D || !form) return;
  const $ = id => document.getElementById(id);
  const sortie = $("sortie"), etat = $("etat"), sur = $("sur"), voir = $("voir"), compte = $("compte"), resultats = $("resultats");
  const ORDRE = ["urgence", "jour", "48h", "traiter", "note"], ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"];
  const TYPES = Object.fromEntries(D.types), M = Object.fromEntries(D.meds.map(m => [m.id, m])), Q = Object.fromEntries(D.questions.map(q => [q.id, q]));
  const CLASSE = { mph: "méthylphénidate", amp: "amphétamine", atx: "atomoxétine", gxr: "guanfacine" };
  const stimulant = c => c === "mph" || c === "amp";

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = window.MARQUES.nommer(String(txt));
    return n;
  }
  const fr = n => String(n).replace(".", ",");
  const NOTE = window.TDAH_NOTE, COLLER = window.COLLER;
  let lecture = null, medic = null; /* note collée et ce qu'elle a rempli ; autres médicaments */
  const maj1 = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
  const valeur = nom => { const i = form.querySelector('input[name="' + nom + '"]:checked'); return i && !i.closest("[hidden]") ? i.value : ""; };
  function nombre(id) {
    const i = $(id), v = i.value;
    if (v === "" || i.closest("[hidden]")) return null;
    const n = parseFloat(String(v).replace(",", "."));
    return isFinite(n) && n >= +i.min && n <= +i.max ? n : null;
  }

  /* ------------------------------------------------------------ choix du médecin (repris dans la note) */
  const faits = new Set(), ouverts = new Set();
  // plan : ce qui est retenu [{ id, doses }] ; cesses : médicaments actuels à cesser ; actifs, passes : lignes du formulaire ; aAjuster : médicament visé par la prochaine étape.
  let plan = [], actifs = [{ id: "", doses: {} }], passes = [], aAjuster = "";
  const cesses = new Set();
  let impression = "", rv = "", autrePlan = "", toutOuvert = false, dernier = null;
  // consignes : changements de prise retenus à « Prochaine étape » ; mesures : mesures concrètes cochées ; docs : feuille et lettres (texte retouché, inscrites à la note).
  const consignes = new Map(), mesures = new Set(), docs = {}, reglages = new Set();
  let present = null;
  const doc = id => docs[id] || (docs[id] = { texte: null, note: false });

  /* ------------------------------------------------------------ doses */
  const MOM = D.moments.map(x => x[0]), prises = m => D.prises[m.id] || m.doses;
  const total = d => Math.round(MOM.reduce((n, k) => n + (d[k] || 0), 0) * 10) / 10;
  const pareil = (a, b) => MOM.every(k => (a[k] || 0) === (b[k] || 0));
  // La dose du jour divisée en prises : courte action selon D.repartition, sinon une prise au moment habituel.
  function repartir(m, v) {
    const l = (D.repartition[m.id] || {})[v];
    return l ? Object.fromEntries(l.map((x, i) => [MOM[i], x])) : { [m.moment === "le soir" ? "soir" : "am"]: v };
  }
  // Passer de d à la dose du jour v en gardant les moments de prise du patient. null : aucune répartition simple.
  // « 54 mg le matin », « 10 mg BID », « 20 mg le matin, 10 mg le midi (30 mg/j) ».
  function posologie(d) {
    const ks = MOM.filter(k => d[k]), mg = k => fr(d[k]) + " mg", egal = ks.every(k => d[k] === d[ks[0]]);
    if (!ks.length) return "";
    if (egal && ks.join() === "am,midi") return mg("am") + " BID";
    if (egal && ks.join() === "am,midi,pm") return mg("am") + " TID";
    return ks.map(k => mg(k) + " " + D.moments.find(x => x[0] === k)[2]).join(", ") + (ks.length > 1 ? " (" + fr(total(d)) + " mg/j)" : "");
  }
  // Molécules dont les mg s'additionnent.
  const molecule = m => m.classe === "mph" ? "mph" : m.id === "spansule" || m.id === "dexedrine" ? "dex" : m.id;
  const NOM_MOL = { mph: "méthylphénidate", dex: "dextroamphétamine" };
  // Dose maximale pour l'âge (et le poids, pour l'atomoxétine).
  function maxDose(m, p, avec = []) {
    if (m.id === "gxr" && avec.some(l => stimulant(M[l.id].classe))) return Math.min(4, m.max[p.age]);
    if (m.id === "atx" && p.poids != null) return Math.min(100, 1.4 * p.poids);
    if (m.id === "vyvanse" && p.prof.has("rein")) return 50;
    return m.max[p.age];
  }
  // Maximum du jour pour une molécule : le plus élevé des produits combinés.
  const maxMol = (l, p) => Math.max(...l.map(x => maxDose(M[x.id], p)));
  // Ce qui reste permis à m, compte tenu des autres médicaments.
  function plafond(m, p, avec = []) {
    const freres = avec.filter(l => l.id !== m.id && molecule(M[l.id]) === molecule(m) && total(l.doses));
    return freres.length ? Math.min(maxDose(m, p, avec), maxMol(freres.concat({ id: m.id }), p) - freres.reduce((n, l) => n + total(l.doses), 0)) : maxDose(m, p, avec);
  }
  // Paliers de l'atomoxétine : par poids jusqu'à 70 kg chez le jeune, fixes chez l'adulte ou au-delà de 70 kg. null : le poids manque.
  function paliersAtx(p) {
    if (p.age === "adulte" || (p.poids != null && p.poids > 70)) return [40, 60, 80, 100];
    if (p.poids == null) return null;
    const l = D.atxPaliers.find(([a, b]) => p.poids >= a && p.poids < b);
    return l ? l[2] : [];
  }
  // Doses du jour offertes, jusqu'au plafond.
  function dosesPossibles(m, p, avec) {
    const l = m.id === "atx" && !p.prof.has("foie") ? paliersAtx(p) : null, max = plafond(m, p, avec);
    return m.doses.filter(v => (!l || l.includes(v)) && v <= max + 1e-6);
  }
  function doseDepart(m, p) {
    const l = dosesPossibles(m, p);
    if (!l.length || (m.id === "atx" && (!paliersAtx(p) || p.prof.has("foie")))) return {};
    return repartir(m, m.id === "atx" ? l[0] : l.find(v => v >= m.depart[p.age]) || l[0]);
  }
  // Doses voisines permises par les paliers de CADDRA, à la hausse (1) ou à la baisse (-1). Plusieurs prises : une possibilité par prise, sans choisir pour le clinicien.
  function pas(m, doses, p, avec, sens) {
    const v = total(doses), ks = MOM.filter(k => doses[k]), [bas, haut] = m.palier, max = plafond(m, p, avec) + 1e-6, out = [];
    const mettre = d => { if (total(d) && total(d) <= max && !out.some(x => pareil(x, d))) out.push(d); };
    if (m.id === "atx" && (p.prof.has("foie") || !paliersAtx(p))) return out;
    if (ks.length === 1 && (m.action !== "court" || sens < 0)) {
      const l = dosesPossibles(m, p, avec).filter(x => sens * (x - v) > 1e-6 && prises(m).includes(x)).sort((a, b) => sens * (a - b));
      const e = m.id === "atx" ? [] : l.filter(x => { const d = sens * (x - v); return d >= bas - 1e-6 && d <= haut + 1e-6; });
      (e.length ? e : l.slice(0, 1)).forEach(x => mettre({ [ks[0]]: x }));
      return out;
    }
    const libre = sens > 0 && m.action === "court" && ks.length < (m.id === "ritalin" ? 3 : 2) ? ["am", "midi", "pm"].find(k => !doses[k]) : null;
    [...new Set([bas, haut])].forEach(x => ks.concat(libre || []).forEach(k => {
      const y = Math.round(((doses[k] || 0) + sens * x) * 10) / 10;
      if (y !== 0 && !prises(m).includes(y)) return;
      const d = Object.assign({}, doses); if (y) d[k] = y; else delete d[k];
      mettre(d);
    }));
    return out;
  }

  /* ------------------------------------------------------------ association de médicaments du TDAH */
  // Le traitement après la visite : ce qui est retenu, et les médicaments actuels qui ne sont ni changés ni cessés.
  const regime = p => plan.concat(p.acts.filter(a => !cesses.has(a.id) && !plan.some(l => l.id === a.id)));
  function associations(l, p) {
    const out = [], A = (k, texte) => { const [niveau, titre, t, src] = D.associations[k]; out.push({ niveau, titre, texte: texte || t, src }); }, m = l.map(x => M[x.id]);
    const stim = m.filter(x => stimulant(x.classe)), a = id => m.some(x => x.id === id), groupes = {};
    l.forEach(x => { if (total(x.doses)) (groupes[molecule(M[x.id])] = groupes[molecule(M[x.id])] || []).push(x); });
    Object.entries(groupes).forEach(([k, g]) => {
      const t = g.reduce((n, x) => n + total(x.doses), 0), max = g.length > 1 ? maxMol(g, p) : maxDose(M[g[0].id], p, l), nom = g.length > 1 ? NOM_MOL[k] : M[g[0].id].nom;
      if (t > max + 1e-6) A("max", maj1(nom) + " : " + fr(t) + " mg/j au total, maximum " + fr(Math.round(max * 10) / 10) + " mg/j" + (k === "gxr" && stim.length ? " en appoint d'un stimulant" : "") + ".");
      else if (g.length > 1) out.push({ niveau: "note", titre: "Total de " + nom, texte: fr(t) + " mg/j, sous le maximum de " + fr(max) + " mg/j.", src: ["tab"] });
    });
    ["mph", "amp"].forEach(c => {
      const s = stim.filter(x => x.classe === c), courts = s.filter(x => x.action === "court").length;
      if (s.length > 1) A(courts === 1 && s.length === 2 ? "court" : "memeclasse");
      if (c === "amp" && new Set(s.map(molecule)).size > 1) A("amp");
    });
    if (new Set(stim.map(x => x.classe)).size > 1) A("deuxclasses");
    if (stim.length && a("gxr")) A(p.age === "adulte" ? "gxr_adulte" : "gxr_jeune");
    if (stim.length && a("atx")) A("atx_stim");
    if (a("atx") && a("gxr")) A("atx_gxr");
    return out.sort((x, y) => ORDRE.indexOf(x.niveau) - ORDRE.indexOf(y.niveau));
  }

  /* ------------------------------------------------------------ lignes du formulaire : traitement actuel et essais antérieurs */
  function choisir(id, aria, options, val) {
    const x = el("select"); x.id = id; x.setAttribute("aria-label", aria);
    options.forEach(([v, t, off]) => { const o = new Option(t, String(v), false, String(v) === String(val)); o.disabled = !!off; x.append(o); });
    return x;
  }
  function champ(lib, x, cls) { const l = el("label", "champ " + (cls || "")); l.append(el("span", null, lib), x); return l; }
  function prisesDuJour(base, m, doses, max) {
    const g = el("div", "prises");
    D.moments.forEach(([k, lib]) => g.append(champ(lib, choisir(base + "-" + k, m.nom + ", " + lib.toLowerCase(), [["", "0"]].concat(prises(m).filter(v => v <= max + 1e-6 || v === doses[k]).map(v => [v, fr(v)])), doses[k] || ""))));
    const t = total(doses);
    g.append(el("span", "tot", t ? fr(t) + " mg/j" : "mg"));
    return g;
  }
  function retirer(quoi, i, nom) { const b = el("button", "oter", "Retirer"); b.type = "button"; b.dataset.oter = quoi + i; b.setAttribute("aria-label", "Retirer " + (nom || "cette ligne")); return b; }
  function puce(id, lib, on) { const l = el("label", "opt"), i = el("input"); i.type = "checkbox"; i.id = id; i.checked = on; l.append(i, el("span", null, lib)); return l; }
  const medsLibres = (l, i) => D.meds.map(m => [m.id, m.nom, l.some((x, j) => j !== i && x.id === m.id)]);
  function ecrireLignes() {
    const garde = document.activeElement && form.contains(document.activeElement) ? document.activeElement.id : "", A = $("l-act"), E = $("l-ess");
    A.textContent = ""; E.textContent = "";
    actifs.forEach((x, i) => {
      const b = el("div", "ligne"), m = M[x.id], h = el("div", "ligne-h");
      h.append(champ("Médicament", choisir("act-" + i, "Médicament actuel " + (i + 1), [["", "Aucun ou autre"]].concat(medsLibres(actifs, i)), x.id), "large"));
      if (actifs.length > 1) h.append(retirer("a", i, m && m.nom));
      b.append(h);
      if (m) b.append(prisesDuJour("act-" + i, m, x.doses, Infinity));
      A.append(b);
    });
    passes.forEach((x, i) => {
      const b = el("div", "ligne"), m = M[x.id], h = el("div", "ligne-h"), g = el("div", "puces"), base = "ess-" + i;
      h.append(champ("Médicament", choisir(base, "Essai antérieur " + (i + 1), [["", "Choisir"]].concat(medsLibres(passes, i), D.essaisPlus), x.id), "large"));
      if (m) h.append(champ("Dose atteinte", choisir(base + "-dose", "Dose atteinte, " + m.nom, [["", "Inconnue"]].concat(m.doses.map(v => [v, fr(v) + " mg/j"])), x.dose || "")));
      if (x.id === "autre") { const n = el("input"); n.type = "text"; n.id = base + "-nom"; n.maxLength = 40; n.autocomplete = "off"; n.value = x.nom || ""; h.append(champ("Nom et dose", n)); }
      h.append(retirer("e", i, m && m.nom)); b.append(h);
      if (x.id) {
        g.setAttribute("role", "group"); g.setAttribute("aria-label", "Résultat de l'essai");
        [["manque", "Manque d'effet"], ["ei", "Effets secondaires"], ["bon", "Efficace"]].forEach(([k, t]) => g.append(puce(base + "-" + k, t, !!x[k])));
        b.append(el("p", "sous-t", "Résultat"), g);
        if (x.ei) {
          const f = el("div", "puces"); f.setAttribute("role", "group"); f.setAttribute("aria-label", "Effets secondaires en cause");
          D.essaisEffets.forEach(([k, t]) => f.append(puce(base + "-f-" + k, t, x.effets.includes(k))));
          b.append(el("p", "sous-t", "Effets en cause"), f);
        }
      }
      E.append(b);
    });
    $("plus-act").hidden = !actifs[actifs.length - 1].id || actifs.length > 3;
    $("plus-ess").textContent = passes.length ? "Ajouter un autre essai" : "Ajouter un essai";
    if (garde) { const n = $(garde); if (n && n !== document.activeElement) n.focus({ preventScroll: true }); }
  }
  // Un geste dans une ligne : met à jour actifs ou passes. Vrai si les lignes sont à récrire.
  function majLigne(t) {
    const x = /^(act|ess)-(\d+)(?:-(.+))?$/.exec(t.id || "");
    if (!x) return false;
    const l = (x[1] === "act" ? actifs : passes)[+x[2]], k = x[3];
    if (!l) return false;
    if (!k) { l.id = t.value; l.doses = {}; l.dose = null; }
    else if (x[1] === "act") { if (t.value) l.doses[k] = +t.value; else delete l.doses[k]; }
    else if (k === "nom") { l.nom = t.value; return false; }
    else if (k === "dose") l.dose = t.value ? +t.value : null;
    else if (k.startsWith("f-")) l.effets = t.checked ? l.effets.concat(k.slice(2)) : l.effets.filter(y => y !== k.slice(2));
    else { l[k] = t.checked; if (k === "manque" && t.checked) l.bon = false; if (k === "bon" && t.checked) l.manque = false; }
    return true;
  }

  /* ------------------------------------------------------------ formulaire */
  function synchroniser(cible) {
    // L'âge exact choisit le groupe ; un groupe choisi à la main efface un âge qui ne lui correspond pas.
    const ans = parseFloat($("ans").value), groupe = a => a < 6 ? "petit" : a < 13 ? "enfant" : a < 18 ? "ado" : "adulte";
    if (isFinite(ans) && ans >= 1 && ans <= 110) {
      const coche = form.querySelector('input[name="age"]:checked');
      if (cible && cible.name === "age" && coche && coche.value !== groupe(ans)) $("ans").value = "";
      else form.querySelector('input[name="age"][value="' + groupe(ans) + '"]').checked = true;
    }
    const t = form.querySelector('input[name="type"]:checked'), a = form.querySelector('input[name="age"]:checked');
    const type = t ? t.value : "", age = a ? a.value : "";
    const va = (n, cle, v) => !n.dataset[cle] || (v ? n.dataset[cle].split(" ").includes(v) : cle === "types" ? n.dataset[cle].split(" ").length === 3 : age !== "petit");
    form.querySelectorAll("[data-types], [data-ages]").forEach(n => { n.hidden = !(va(n, "types", type) && va(n, "ages", age)); });
    // Numéros des sections visibles et compteurs.
    let no = 0;
    form.querySelectorAll("fieldset.grp").forEach(g => {
      if (g.hidden) return;
      g.querySelector(".no").textContent = ROMAINS[no++] + ".";
      const nb = g.querySelector("legend .nb"), n = g.querySelectorAll('input[type="checkbox"]:checked').length;
      let txt = n ? n + (n > 1 ? " cochés" : " coché") : "";
      const lignes = g.id === "grp-act" ? actifs : g.id === "grp-ess" ? passes : null;
      if (lignes) { const k = lignes.filter(x => x.id).length; txt = k ? k + (g.id === "grp-act" ? " méd." : k > 1 ? " essais" : " essai") : ""; }
      if (g.id === "grp-q") {
        const vis = [...g.querySelectorAll(".q")].filter(q => !q.hidden);
        txt = vis.filter(q => q.querySelector("input:checked")).length + " / " + vis.length;
      }
      if (g.id === "grp-heads") { const t = [...g.querySelectorAll(".h-t")]; txt = t.filter(x => x.querySelector("input:checked") || x.querySelector(".h-txt").value.trim()).length + " / " + t.length; }
      nb.textContent = txt;
      nb.classList.toggle("actif", !!txt && !/^0 /.test(txt));
    });
    return { type, age };
  }

  function lire({ type, age }) {
    const visible = i => !i.closest("[hidden]"), coches = nom => [...form.querySelectorAll('input[name="' + nom + '"]:checked')].filter(visible).map(i => i.value);
    const rep = {};
    form.querySelectorAll(".q[data-q]").forEach(q => { const i = q.querySelector("input:checked"); if (i && visible(i)) rep[q.dataset.q] = i.value; });
    const texte = id => { const i = $(id); return visible(i) ? i.value.trim().replace(/[.;\s]+$/, "") : ""; };
    const heads = age === "ado" ? D.heads.map(h => ({ id: h[0], titre: h[1], items: h[2].filter(x => coches("h_" + h[0]).includes(x[0])), ras: coches("h_" + h[0]).includes("ras"), txt: texte("ht-" + h[0]) })) : [];
    const dsm = coches("d"), n = x => dsm.filter(d => d[0] === x && /^\w\d$/.test(d)).length, ech = {};
    D.echelles.forEach(([k]) => { const i = $("ech-" + k); if (visible(i) && i.value.trim()) ech[k] = i.value.trim(); });
    const vus = id => !$(id).closest("[hidden]"), acts = vus("l-act") ? actifs.filter(x => x.id).map(x => ({ id: x.id, doses: x.doses })) : [];
    // Le médicament visé par la prochaine étape : le premier, sauf choix contraire.
    const vise = acts.find(x => x.id === aAjuster) || acts[0], ans = nombre("ans");
    return { type, age, ans, dsm, inatt: n("i"), hyper: n("h"), seuil: age === "adulte" || (ans != null && ans >= 17) ? 5 : 6, ech, rep, eff: coches("eff"), prof: new Set(coches("c")),
      passes: vus("l-ess") ? passes.filter(x => x.id) : [], acts, act: vise ? vise.id : "", actDose: vise && total(vise.doses) || null, duree: valeur("duree"), avale: valeur("avale"), assur: valeur("assur"),
      tas: nombre("tas"), tad: nombre("tad"), fc: nombre("fc"), poids: nombre("poids"), poids0: nombre("poids0"), taille: nombre("taille"),
      heads, cadre: age === "ado" ? coches("h_cadre") : [], hist: texte("t-hist"), allergies: texte("t-meds"), rx: medic.liste, xrx: new Set(medic.liste.flatMap(m => NOTE.cases(m.id)).filter(k => /^x_/.test(k))), fin: texte("t-fin"), prec: texte("t-prec") };
  }

  /* ------------------------------------------------------------ critères du DSM-5 */
  function criteres(p) {
    const i = p.inatt >= p.seuil, h = p.hyper >= p.seuil, autres = D.autresCrit.filter(([k]) => p.dsm.includes(k)), manque = D.autresCrit.filter(([k]) => !p.dsm.includes(k));
    const pres = i && h ? "combinée" : i ? "inattentive prédominante" : h ? "hyperactive-impulsive prédominante" : "";
    return { pres, autres, manque, remplis: !!pres && !manque.length, entame: p.dsm.length > 0 };
  }

  /* ------------------------------------------------------------ conduites */
  function conduites(p) {
    const l = [], classes = p.acts.map(a => M[a.id].classe), jeune = p.age !== "adulte";
    Object.entries(p.rep).forEach(([id, v]) => {
      const q = Q[id], o = q.opts.find(o => o[0] === v), liste = (q.conduites[v] || []).filter(c => !c.ages || c.ages.includes(p.age));
      const propres = liste.filter(c => c.meds && c.meds.some(x => classes.includes(x))), communes = liste.filter(c => !c.meds);
      // Une conduite propre au médicament en cours remplace la conduite commune ; sans médicament connu, seule la commune s'affiche.
      (propres.length && id !== "obs" ? propres : propres.concat(communes)).concat(!communes.length && !classes.length ? liste.slice(0, 1) : [])
        .forEach(c => l.push(Object.assign({}, c, { quoi: q.lib + " : " + o[1].toLowerCase() })));
    });
    p.heads.forEach(h => h.items.forEach(([, t, cd]) => { if (cd) l.push(Object.assign({}, cd, { quoi: h.titre + " : " + t.toLowerCase() })); }));
    const E = (cle, quoi) => l.push(Object.assign({ cle }, D.examen[cle], { quoi }));
    if (p.tas != null || p.tad != null) {
      const s = p.tas || 0, d = p.tad || 0, ta = "TA " + (p.tas != null ? p.tas : "?") + "/" + (p.tad != null ? p.tad : "?");
      const petit = p.age === "enfant" && p.ans !== 12;
      if (s >= 180 || d >= 110) E("ta_sev", ta);
      else if (!jeune && (s >= 140 || d >= 90)) E("ta_adulte", ta);
      else if (jeune && !petit && (s > 130 || d > 85)) E("ta_ado", ta);
      else if (petit && (s > 120 || d > 80)) E("ta_enfant", ta);
    }
    if (p.poids != null && p.poids0 != null && jeune && p.poids < p.poids0) E("poids", "Poids : " + fr(p.poids0) + " à " + fr(p.poids) + " kg");
    return l.sort((a, b) => ORDRE.indexOf(a.niveau) - ORDRE.indexOf(b.niveau));
  }
  // Situations qui passent avant tout ajustement de dose.
  const arret = (p, cond) => cond.some(c => !c.libre && (c.niveau === "urgence" || c.niveau === "jour")) || p.eff.includes("pri") || p.eff.includes("ict");
  const aHeads = (p, theme, item) => p.heads.some(h => h.id === theme && h.items.some(x => x[0] === item));
  // Ce qui empêche de monter la dose, à régler d'abord.
  function freins(p, cond) {
    const l = [], examen = cond.some(c => c.cle), g = p.act === "gxr", a = k => cond.some(c => c.cle === k);
    if (examen && !g && ["ta_adulte", "ta_ado", "ta_enfant"].some(a) || !g && p.rep.fcj === "haute") l.push("TA ou FC élevée");
    if (g && p.rep.fcj === "basse") l.push("TA ou FC basse");
    if (p.rep.obs === "oubli") l.push("oublis");
    if (p.rep.app === "perte" || a("poids")) l.push("perte de poids");
    if (aHeads(p, "alim", "tca") && stimulant(M[p.act].classe)) l.push("trouble alimentaire soupçonné");
    if (p.rep.hum === "plat") l.push("émoussement");
    if (p.rep.hum === "trist") l.push("tristesse ou anxiété");
    if (p.rep.tic === "oui" && stimulant(M[p.act].classe)) l.push("tics nouveaux ou accrus");
    if (p.rep.cons === "prob") l.push("consommation problématique");
    if (p.rep.det === "oui") l.push("détournement soupçonné");
    return l;
  }
  // Rien ne se commence avant d'avoir réglé ces situations.
  const attendre = cond => cond.some(c => !c.libre && (c.niveau === "urgence" || c.niveau === "jour") || /^Mort subite/.test(c.quoi) || (c.cle && c.niveau === "48h"));

  /* ------------------------------------------------------------ options de médication */
  // Favorisée par une source pour ce profil, neutre (ou partagée), puis précaution.
  const rang = o => 1 - (o.pour.length ? 1 : 0) + (o.contre.length || o.prud.some(x => x.n < 0) ? 1 : 0);
  function options(p) {
    const prof = new Set([...p.prof, ...p.xrx]), echecs = {};
    if (p.rep.psy === "oui") prof.add("psych");
    if (p.rep.cons === "prob") prof.add("tus");
    if (p.rep.gros === "oui") prof.add("gross");
    if (p.rep.tic === "oui") prof.add("tics");
    if (p.rep.som === "ins") prof.add("insom");
    if (p.rep.obs === "oubli") prof.add("inobs");
    if (aHeads(p, "alim", "tca")) prof.add("alim");
    // Par classe : un manque d'effet l'emporte sur une intolérance, qui l'emporte sur un essai efficace.
    const resultat = x => x.manque ? "ech" : x.ei ? "into" : x.bon ? "eff" : "", RANG = ["", "eff", "into", "ech"];
    p.passes.forEach(x => { const c = CLASSE[x.id] ? x.id : M[x.id] ? M[x.id].classe : ""; if (c && RANG.indexOf(resultat(x)) > RANG.indexOf(echecs[c] || "")) echecs[c] = resultat(x); });
    const rate = k => echecs[k] === "ech" || echecs[k] === "into", lesDeux = rate("mph") && rate("amp");
    return D.meds.map(m => {
      const o = { m, pts: 0, pour: [], contre: [], prud: [], exclu: [], intention: m.intention[p.age] };
      const plus = (n, t, src) => { o.pts += n; (n > 0 ? o.pour : o.contre).push({ t, src: src || [] }); };
      D.regles.forEach(r => {
        if (!prof.has(r.si) || (r.ages && !r.ages.includes(p.age))) return;
        if (!r.sur.some(c => c === "tous" || c === m.classe || c === m.action || c === m.id)) return;
        const x = { t: r.texte, src: r.src, n: r.pts };
        if (r.pts === "X") o.exclu.push(x);
        else { o.pts += r.pts; (r.pts > 0 ? o.pour : r.prud ? o.prud : o.contre).push(x); }
      });
      if (m.id === "atx" && p.age !== "adulte" && p.poids != null && p.poids < 20) o.exclu.push({ t: "Poids sous 20 kg : la plus petite capsule dépasse la dose de départ.", src: ["m_atx"] });
      // Essais antérieurs.
      const es = echecs[m.classe], lui = p.passes.find(x => x.id === m.id), nomEs = p.passes.filter(x => x.id !== m.id && (x.id === m.classe || (M[x.id] && M[x.id].classe === m.classe))).map(x => M[x.id] ? M[x.id].nom : CLASSE[m.classe]).join(", ");
      const dose = lui && lui.dose ? " à " + fr(lui.dose) + " mg/j" : "", quoi = lui && lui.effets.length ? " (" + D.essaisEffets.filter(x => lui.effets.includes(x[0])).map(x => x[2]).join(", ") + ")" : "";
      if (lui && lui.manque) {
        o.essaye = true; plus(-6, "Déjà essayé" + dose + " : manque d'effet" + (lui.ei ? " et effets secondaires" + quoi : "") + ".", ["ld"]);
        if (lui.dose && lui.dose < maxDose(m, p) - 1e-6) o.prud.push({ t: "Essai arrêté à " + fr(lui.dose) + " mg/j, sous le maximum de " + fr(Math.round(maxDose(m, p) * 10) / 10) + " mg/j : la dose optimale a-t-elle été atteinte ?", src: ["ld", "tab"], n: -1 });
      } else if (lui && lui.ei) { o.essaye = true; plus(-5, "Déjà essayé" + dose + " : " + (lui.bon ? "efficace, mais " : "") + "effets secondaires" + quoi + ".", ["ld"]); }
      else if (lui && lui.bon) plus(4, "Déjà efficace" + dose + ".", ["ld"]);
      else if (es === "ech") { o.essaye = true; plus(-6, "Même classe déjà essayée, manque d'effet : " + nomEs + ".", ["ld"]); }
      else if (es === "into") plus(-3, "Même classe déjà mal tolérée : " + nomEs + ". Une autre libération peut convenir selon l'effet en cause.", ["ld"]);
      else if (es === "eff") plus(2, "Même classe déjà efficace : " + nomEs + ".", ["ld"]);
      if (stimulant(m.classe) && !es && rate(m.classe === "mph" ? "amp" : "mph")) plus(3, "Autre classe de stimulants, à essayer avant la 2e intention.", ["ld"]);
      if (!stimulant(m.classe) && lesDeux && !es) plus(3, "Les deux classes de stimulants ont été essayées.", ["ld"]);
      // Préférences.
      const long = m.h0 >= 13 || m.action === "24";
      if (p.duree === "court") { if (m.action === "court") plus(1, "Couvre quelques heures.", ["tab"]); else if (m.action === "24") plus(-1, "Prise quotidienne obligatoire, pas de prise au besoin.", ["ld"]); }
      if (p.duree === "jour") { if (m.action === "long") plus(1, "Couvre la journée (" + m.h + ").", ["tab"]); else if (m.action === "court") plus(-1, "Plusieurs prises par jour.", ["tab"]); }
      if (p.duree === "soir") { if (long) plus(2, "Couvre la soirée (" + m.h + ").", ["tab"]); else plus(-1, "Effet plus court que voulu (" + m.h + ").", ["tab"]); }
      if (p.duree === "24") { if (m.action === "24") plus(3, "Couvre jusqu'à 24 heures.", ["tab", "ld"]); else plus(-1, "Effet plus court que voulu (" + m.h + ").", ["tab"]); }
      if (p.duree === "reveil") { if (m.id === "jornay") plus(2, "Pris le soir, agit au réveil.", ["tab", "m_jor"]); else if (m.action === "24") plus(1, "Couvre le réveil.", ["tab"]); }
      if (p.avale === "non") { if (m.prise === "entier") o.exclu.push({ avale: true, t: "Doit être avalé entier.", src: m.mono ? [m.mono, "tab"] : ["tab"] }); else plus(1, m.prise === "croque" ? "Se croque." : "Peut se prendre sans avaler la capsule ou le comprimé entier.", ["tab"]); }
      if (p.assur === "ramq") { if (m.couv === "non") plus(-3, "Non couvert par le régime public.", m.ramq[1]); else if (m.couv === "?") plus(-1, "Couverture publique à confirmer.", m.ramq[1]); }
      o.prud.sort((a, b) => a.n - b.n);
      o.groupe = o.exclu.length ? "ecarte" : o.essaye ? "essaye" : o.intention === 1 ? "un" : o.intention === 2 ? "deux" : "trois";
      return o;
    }).sort((a, b) => rang(a) - rang(b) || a.intention - b.intention || a.m.nom.localeCompare(b.m.nom, "fr"));
  }

  /* ------------------------------------------------------------ prochaine étape (ajustement et suivi) */
  function etape(p, cond, opts) {
    if (!p.act || p.actDose == null || p.type === "eval") return null;
    const m = M[p.act], ligne = p.acts.find(a => a.id === p.act), avec = p.acts.filter(a => a !== ligne), v = p.actDose, rep = p.rep.rep, lim = p.rep.ei === "lim", max = plafond(m, p, avec);
    const hauts = pas(m, ligne.doses, p, avec, 1);
    const E = (titre, texte, src, dose, verbe) => ({ titre, texte, src, dose, verbe, m }), hausse = hauts.length > 0;
    const combi = max < maxDose(m, p) - 1e-6 || (avec.length && m.id === "gxr"), plaf = combi ? fr(Math.round(max * 10) / 10) + " mg/j avec les autres médicaments" : m.maxTxt[p.age];
    const retrait = p.acts.some(a => a.id === "gxr") ? " Ne pas cesser la guanfacine d'un coup." : "";
    if (arret(p, cond)) return E("Régler l'urgence d'abord", "Aucun changement de dose à la hausse avant l'évaluation indiquée plus haut." + retrait, ["ld"]);
    const exclu = opts.find(o => o.m.id === m.id).exclu.filter(x => !x.avale);
    if (exclu.length) return E("Revoir le traitement actuel", m.nom + " est à éviter chez ce patient. " + exclu.map(x => x.t).join(" ") + (m.id === "gxr" ? " Réduire de 1 mg au plus aux 3 à 7 jours." : ""), exclu.flatMap(x => x.src).filter((x, i, l) => l.indexOf(x) === i));
    if (v > max + 1e-6) return E("Dose au-delà du maximum", "Maximum pour l'âge : " + plaf + ". Revenir sous ce seuil ou demander un avis spécialisé.", ["tab", "ld"]);
    if (lim) return E("Revoir l'agent", "Effets plus que légers ou à risque : autre classe. Effets légers ou liés à la libération : même molécule, autre libération. La dose peut aussi être réduite." + retrait, ["ld"]);
    if (rep === "perdu") return E("Chercher la cause avant d'augmenter", "Nouvelle condition, observance, changement de générique, objectifs du traitement." + (stimulant(m.classe) ? " CADDRA conseille une pause du stimulant plutôt qu'une hausse d'une dose auparavant efficace." : "") + retrait, ["ld"], { doses: ligne.doses, t: posologie(ligne.doses) }, "Poursuivre");
    if (rep === "part" || rep === "nul") {
      const fr1 = freins(p, cond);
      if (fr1.length) return E("Attendre avant d'augmenter", "À régler d'abord : " + fr1.join(", ") + ". Voir la conduite plus haut." + retrait, ["ld"]);
      if (hausse) return Object.assign(E("Monter au palier suivant", "Paliers : " + m.palierTxt + ". Maximum : " + plaf + "." + (m.id === "atx" ? " L'effet maximal peut prendre 6 à 8 semaines." : "") + (hauts.length > 1 ? " Choisir la dose ci-dessous." : ""), ["tab", "ld"], hauts.length === 1 ? { doses: hauts[0], t: posologie(hauts[0]) } : null, "Monter à"), { hausse: true });
      if (m.id === "atx" && !paliersAtx(p)) return E("Entrer le poids", "Le palier de l'atomoxétine dépend du poids.", ["m_atx"]);
      if (combi && v < maxDose(m, p) - 1e-6) return E("Maximum atteint avec l'association", "Pour " + m.nom + " : " + plaf + ". Réduire l'autre médicament avant d'augmenter celui-ci, ou revoir l'association." + retrait, ["tab", "ld"]);
      return E("Dose maximale atteinte", stimulant(m.classe) ? "Revoir le diagnostic, l'observance et les comorbidités, puis essayer l'autre classe de stimulants. Après les deux classes : atomoxétine, ou guanfacine en appoint (6 à 17 ans)."
        : "Revoir le diagnostic, l'observance et les comorbidités, puis changer d'agent. Avis spécialisé si les symptômes persistent.", ["ld", "inesss"]);
    }
    const st = stimulant(m.classe), dur = p.rep.duree, bon = rep === "bon" ? "Bonne réponse, mais " : "", garder = [{ doses: ligne.doses, t: posologie(ligne.doses) }, "Poursuivre"];
    if (p.rep.app === "perte" || cond.some(c => c.cle === "poids") && p.age !== "adulte") return E("Agir sur la perte de poids", bon + (bon ? "perte" : "Perte") + " de poids : " + (p.age === "adulte" ? "envisager une dose réduite ou un autre médicament." : "envisager une dose réduite, un autre médicament ou un congé du psychostimulant. Tracer la courbe."), ["ld", "inesss"], ...garder);
    if (p.rep.hum === "plat") return E("Vérifier si la dose est trop élevée", bon + (bon ? "l'apathie" : "L'apathie") + " peut signaler une dose trop élevée, sauf si elle survient quand l'effet diminue.", ["ld"], ...garder);
    if (p.rep.fcj === "haute" || p.rep.fcj === "basse") return E("Évaluer la TA et la FC", "Voir la conduite plus haut avant de changer la dose.", ["ld"], ...garder);
    if (st && (dur === "court" || p.rep.hum === "reb")) return E("Prolonger l'effet", bon + (dur === "court" ? (bon ? "l'effet" : "L'effet") + " s'estompe trop tôt." : (bon ? "rebond" : "Rebond") + " à la fin de l'effet.") + " Possibilités : appoint de courte action en fin de journée ou libération plus longue.", ["ld"], ...garder);
    if (st && (dur === "long" || p.rep.som === "ins")) return E("Écourter l'effet du soir", bon + (dur === "long" ? (bon ? "l'effet" : "L'effet") + " dure trop longtemps." : (bon ? "l'insomnie" : "L'insomnie") + " persiste.") + " Prendre le médicament le plus tôt possible le matin, ou choisir un agent à durée d'action plus courte.", ["ld"], ...garder);
    if (rep === "bon") return E("Garder la même dose", "La dose est optimale quand un palier de plus n'apporte rien. Revoir le besoin du traitement chaque année.", ["ld", "inesss"], ...garder);
    if (Object.keys(p.rep).some(k => ["tic", "obs", "som", "cons", "det"].includes(k) && ["oui", "oubli", "somn", "prob"].includes(p.rep[k]))) return E("Ajuster la prise ou l'agent", "Préciser la réponse au traitement pour obtenir le palier suivant.", ["ld"], ...garder);
    return null;
  }
  // Autres changements possibles, chacun prêt à inscrire au plan : { cle, t, txt, src, gestes: [{ id, doses, garde }], cesser: [id], consigne }.
  function voies(p, cond, opts, et) {
    if (!et || arret(p, cond)) return [];
    const m = M[p.act], ligne = p.acts.find(a => a.id === p.act), autres = p.acts.filter(a => a !== ligne), st = stimulant(m.classe), r = p.rep, L = [], bloque = attendre(cond), frein = freins(p, cond);
    const actuel = id => p.acts.some(a => a.id === id), permis = o => o.groupe !== "ecarte" && !o.essaye && !actuel(o.m.id), O = id => opts.find(o => o.m.id === id);
    const V = (cle, t, txt, src, x) => { if (!L.some(y => y.cle === cle)) L.push(Object.assign({ cle, t, txt, src, gestes: [], cesser: [] }, x)); };
    // Plusieurs possibilités égales selon la source : un groupe, un bouton chacune.
    const G = (grp, titre, txt, src, l) => l.forEach((x, i) => V(grp + ":" + (x.id || i), x.t, txt, src, Object.assign({ grp, titre }, x)));
    const nomI = o => o.intention === 1 ? "" : o.intention === 2 ? " (2e intention)" : " (hors indication)";
    const passer = (grp, titre, l, txt, src) => G(grp, titre, txt, src, l.map(o => { const d = doseDepart(o.m, p), t = posologie(d); return { id: o.m.id, t: o.m.nom + (t ? " " + t : o.m.id === "atx" ? " (entrer le poids)" : "") + nomI(o), gestes: [{ id: o.m.id, doses: d }], cesser: [m.id], hausse: true }; }));
    const consigne = (cle, t, txt, note, src) => V(cle, t, txt, src, { consigne: note });
    const parIntention = l => l.slice().sort((a, b) => a.intention - b.intention), DEPART = " Repartir à la dose de départ.";
    const appoint = () => {
      const id = m.classe === "amp" ? "dexedrine" : "ritalin", c = M[id], dej = p.acts.find(a => a.id === id), avant = dej && dej.doses.pm || 0, o = O(id), lui = m.id === id;
      if (o.groupe === "ecarte" || (!dej && o.essaye) || frein.length) return;
      const l = (avant ? c.palier.map(x => avant + x) : id === "ritalin" ? [5] : [2.5, 5]).filter((x, i, a) => a.indexOf(x) === i && prises(c).includes(x)).map(x => Object.assign({}, dej && dej.doses, { pm: x })).filter(d => total(d) <= plafond(c, p, p.acts) + 1e-6);
      G("appoint", (avant ? "Augmenter l'appoint : " : "Ajouter en fin de journée : ") + c.nom, "Même molécule, à courte action, qui chevauche la fin de l'effet. " + (avant ? "Palier de CADDRA." : "Dose de départ de CADDRA, y compris en appoint."), ["ld", "tab"],
        l.map(d => ({ id: String(d.pm), t: fr(d.pm) + " mg en PM", gestes: (lui ? [] : [{ id: m.id, doses: ligne.doses, garde: true }]).concat({ id, doses: d }), hausse: true })));
    };
    const memeClasse = f => parIntention(opts.filter(o => permis(o) && o.m.classe === m.classe && f(o.m)));
    const plusLongue = () => passer("longue", "Libération plus longue, même molécule ou classe", memeClasse(x => x.action === "long" && x.h0 + x.h1 > m.h0 + m.h1), "Durées selon le tableau de CADDRA." + DEPART, ["tab", "ld"]);
    const plusCourte = () => passer("courte", "Durée d'action plus courte, même classe", memeClasse(x => x.h0 + x.h1 < m.h0 + m.h1), "Durées selon le tableau de CADDRA." + DEPART, ["tab", "ld"]);
    const baisse = () => G("baisse", "Réduire " + m.nom + " à", "Revoir la réponse dans 2 à 4 semaines.", ["ld"], pas(m, ligne.doses, p, autres, -1).map(d => ({ t: posologie(d), gestes: [{ id: m.id, doses: d }] })));
    const autreClasse = txt => {
      const l = opts.filter(o => permis(o) && o.m.classe !== m.classe && o.m.action !== "court" && o.intention < 3), un = l.filter(o => o.intention === 1);
      passer("autre", st ? "Autre classe de stimulants" : "Autre agent", un.length ? un : parIntention(l), (txt || "Options de la plus haute intention qui reste.") + (m.id === "gxr" ? " Cesser la guanfacine par paliers de 1 mg au plus aux 3 à 7 jours." : "") + DEPART, ["ld", "tab"]);
    };
    const nonStimulants = (txt, f = () => true) => passer("nonstim", "Agent non stimulant", opts.filter(o => permis(o) && !stimulant(o.m.classe) && o.intention < 3 && f(o.m)), txt + DEPART, ["ld", "tab"]);
    const max = et.titre === "Dose maximale atteinte";
    if (et.titre === "Revoir le traitement actuel") autreClasse();
    else if (et.titre === "Dose au-delà du maximum") baisse();
    else {
      if (et.hausse && !et.dose) G("palier", "Monter " + m.nom + " à", "Paliers : " + m.palierTxt + ".", ["tab", "ld"], pas(m, ligne.doses, p, autres, 1).map(d => ({ t: posologie(d), gestes: [{ id: m.id, doses: d }], hausse: true })));
      if (r.rep === "perdu" && st) consigne("pause", "Pause du stimulant", "Conseillée plutôt qu'une hausse d'une dose auparavant efficace ; phénomène peu étudié. De préférence pendant les vacances.", "pause planifiée du stimulant", ["ld"]);
      if (st && (r.duree === "court" || r.hum === "reb")) {
        appoint(); plusLongue();
        if (r.hum === "reb" && m.action === "long" && ligne.doses.am) consigne("diviser", "Diviser la dose du matin", "Deux prises à 20 ou 30 minutes d'intervalle : l'effet s'épuise plus lentement.", "diviser la dose du matin en deux prises, à 20 ou 30 minutes d'intervalle", ["ld"]);
      }
      if (st && (r.duree === "long" || r.som === "ins")) {
        if (ligne.doses.am || m.action === "court") consigne("tot", "Prendre " + m.nom + " plus tôt", "Le plus tôt possible le matin.", "prendre " + m.nom + " plus tôt dans la journée", ["ld"]);
        plusCourte();
      }
      if (st && (r.app === "bas" || r.app === "perte")) consigne("repas", "Maximiser le déjeuner et la soirée", "Manger avant l'effet du médicament et une fois l'effet épuisé ; collation en soirée.", "repas au déjeuner et en soirée, collation en soirée", ["ld", "inesss"]);
      if (r.obs === "oubli") { consigne("routine", "Rappels et alarmes", "Calendrier, rappels et alarmes de téléphone.", "rappels et alarmes pour la prise", ["pabpa"]); if (st && m.action === "court") plusLongue(); }
      if (st && m.action === "court" && (r.cons === "prob" || r.det === "oui")) plusLongue();
      if ((r.cons === "prob" || r.det === "oui") && st) nonStimulants("Aucun risque d'abus connu.");
      if (m.id === "gxr" && r.som === "somn") {
        if (!ligne.doses.soir) V("soir", "Prendre Guanfacine XR " + fr(p.actDose) + " mg le soir", "Elle peut se prendre le matin ou le soir.", ["ld", "m_gxr"], { gestes: [{ id: "gxr", doses: { soir: p.actDose } }] });
        if (p.actDose >= 2) consigne("deuxg", "Fractionner, matin et soir", "Réduit parfois les effets indésirables. Comprimés entiers seulement.", "prendre la guanfacine en deux prises, matin et soir", ["ld"]);
      }
      if (m.id === "atx" && (p.eff.includes("gi") || r.som === "ins" || r.som === "somn" || r.ei === "lim")) consigne("deux", "Prendre l'atomoxétine en deux prises", "Matin et soir : réduit parfois les effets indésirables.", "prendre l'atomoxétine en deux prises, matin et soir", ["ld"]);
      if (r.tic === "oui" && st) nonStimulants("Option quand un stimulant aggrave les tics.");
      if (r.fcj === "haute" && st && p.age !== "adulte") nonStimulants("La guanfacine abaisse la TA et la FC : option si l'élévation est intolérable.", x => x.id === "gxr");
      if (r.ei === "lim") { autreClasse("Effets plus que légers ou à risque."); passer("liberation", "Même classe, autre libération", memeClasse(x => x.id !== m.id && x.action !== "court"), "Effets légers ou liés à la libération." + DEPART, ["ld", "tab"]); }
      if (r.hum === "plat" || r.app === "perte" || r.ei === "lim" || cond.some(c => c.cle === "poids")) baisse();
      if (max && st && p.age !== "adulte" && permis(O("gxr"))) G("gxr", "Ajouter Guanfacine XR 1 mg", "Appoint approuvé de 6 à 17 ans quand la réponse au stimulant est insuffisante. Maximum en appoint : 4 mg/j.", ["ld", "m_gxr", "tab"],
        [["am", "Le matin"], ["soir", "Le soir"]].map(([k, t]) => ({ id: k, t, gestes: [{ id: m.id, doses: ligne.doses, garde: true }, { id: "gxr", doses: { [k]: 1 } }], hausse: true })));
      if (max) autreClasse(st ? "À essayer avant la 2e intention." : "");
      if (r.app === "perte" || cond.some(c => c.cle === "poids")) {
        if (st && p.age !== "adulte") { consigne("conge", "Congé du stimulant pendant les vacances", "Quand la croissance est compromise. Jamais avec l'atomoxétine ou la guanfacine.", "congé du stimulant pendant les vacances scolaires", ["inesss", "ld"]); nonStimulants("Chez l'enfant, un non-stimulant est une option en cas de retard de croissance. L'atomoxétine peut aussi réduire l'appétit et le poids."); }
        else if (r.app === "perte" && r.ei !== "lim") autreClasse("Changer de médicament est une option.");
      }
    }
    const d = et.dose && et.dose.doses;
    return L.filter(v => !(bloque && v.hausse) && !(d && v.gestes.length === 1 && !v.cesser.length && v.gestes[0].id === m.id && pareil(v.gestes[0].doses, d)));
  }
  const enPlan = g => { const l = plan.find(x => x.id === g.id); return !!l && (g.garde || pareil(l.doses, g.doses)); };
  const voieOn = v => v.consigne ? consignes.has(v.cle) : v.gestes.every(enPlan) && v.cesser.every(id => cesses.has(id));
  function defaire(v) {
    if (v.consigne) return void consignes.delete(v.cle);
    plan = plan.filter(l => !v.gestes.some(g => g.id === l.id));
    v.cesser.forEach(id => cesses.delete(id));
  }
  function faire(v, toutes) {
    if (v.consigne) return void consignes.set(v.cle, v.consigne);
    toutes.filter(x => x !== v && !x.consigne && voieOn(x)).forEach(defaire);
    v.gestes.forEach(g => { cesses.delete(g.id); if (enPlan(g)) return; plan = plan.filter(l => l.id !== g.id); plan.push({ id: g.id, doses: Object.assign({}, g.doses) }); });
    v.cesser.forEach(id => { plan = plan.filter(l => l.id !== id); cesses.add(id); });
  }

  /* ------------------------------------------------------------ affichage */
  function sources(src) {
    const s = el("p", "src");
    s.append(el("span", "src-t", src.length > 1 ? "Sources" : "Source"));
    src.forEach((k, i) => {
      const [court, url] = D.sources[k], a = el("a", null, court);
      if (i) s.append(document.createTextNode(" · "));
      a.href = url; a.rel = "noopener";
      s.append(a);
    });
    return s;
  }
  function bloc(cls, titre, n, sous) {
    const s = el("section", "bloc " + cls), h = el("h3");
    h.append(document.createTextNode(titre + " "));
    if (n != null) h.append(el("span", "nb-b", String(n)));
    s.append(h);
    if (sous) s.append(el("p", "intro-b", sous));
    return s;
  }
  function carte(niveau, quoi, texte, src) {
    const c = el("li", "alerte n-" + niveau);
    if (D.niveaux[niveau]) c.append(el("p", "niv", D.niveaux[niveau]));
    c.append(el("p", "quoi", quoi), el("p", "txt", texte), sources(src));
    return c;
  }
  function deplie(d, cle) { d.dataset.cle = cle; d.open = toutOuvert || ouverts.has(cle); return d; }

  function blocCriteres(p) {
    const c = criteres(p), b = bloc("dsm", "Critères du DSM-5");
    const etatC = !c.entame ? "Cochez les symptômes présents." : c.remplis ? "Critères remplis : présentation " + c.pres + "."
      : c.pres ? "Nombre de symptômes atteint ; il reste à confirmer : " + c.manque.map(x => x[1]).join(", ") + "." : "Nombre de symptômes sous le seuil.";
    const g = el("div", "dsm-g");
    [["Inattention", p.inatt], ["Hyperactivité, impulsivité", p.hyper]].forEach(([t, n]) => {
      const x = el("div", "dsm-c" + (n >= p.seuil ? " ok" : "")), piste = el("div", "dsm-p");
      for (let i = 1; i <= 9; i++) piste.append(el("span", (i <= n ? "plein" : "") + (i === p.seuil ? " seuil" : "")));
      x.append(el("span", "dsm-t", t), el("span", "dsm-n", n + " / 9"), piste);
      g.append(x);
    });
    b.append(g, el("p", "dsm-e", etatC), el("p", "aide-l", "Seuil : " + p.seuil + " symptômes sur 9" + (p.age === "ado" && p.ans == null ? " (5 dès 17 ans : entrez l'âge exact)." : ".")), sources(["inesss", "ld"]));
    return b;
  }

  function poso(m, p) {
    const dl = el("dl", "poso"), l = (t, d) => dl.append(el("dt", null, t), el("dd", null, d));
    let dep = m.departTxt;
    const pal = m.id === "atx" && !p.prof.has("foie") ? paliersAtx(p) : null;
    if (m.id === "atx") {
      if (pal && pal.length) dep = pal.filter(x => x <= maxDose(m, p)).map(x => x + " mg").join(", puis ") + " par jour" + (p.age !== "adulte" ? " (pour " + fr(p.poids) + " kg)" : "");
      else if (p.prof.has("foie")) dep += ". Insuffisance hépatique : la moitié de ces doses (Child-Pugh B) ou le quart (Child-Pugh C)";
      else if (p.age !== "adulte") dep += ". Entrez le poids pour obtenir les capsules.";
    }
    l(pal ? "Paliers" : "Départ", dep);
    l(pal ? "Rythme" : "Paliers", pal ? "au moins 7 à 14 jours par palier" : m.palierTxt);
    l("Maximum", m.maxTxt[p.age] + (m.id === "vyvanse" && p.prof.has("rein") ? " ; 50 mg/j si le DFG est de 15 à 30" : ""));
    if (m.id === "gxr" && p.age !== "adulte" && p.poids != null) {
      const g = D.gxrCible.find(([a, b]) => p.poids >= a && p.poids < b);
      if (g) l("Cible seule", (p.age === "enfant" && +g[2].slice(-1) > 4 ? "jusqu'à 4" : g[2]) + " mg/j pour " + fr(p.poids) + " kg");
    }
    l("Durée", m.h);
    l("Prise", m.priseTxt);
    l("RAMQ", m.ramq[0]);
    return dl;
  }

  function carteOption(o, p) {
    const m = o.m, li = el("li", "item med" + (plan.some(l => l.id === m.id) ? " choisi" : "") + (o.groupe === "ecarte" ? " ecarte" : "")), d = deplie(el("details"), "m:" + m.id), s = el("summary");
    s.append(el("span", "ti", m.nom), el("span", "meta", (/génériques/.test(m.dci) ? "Générique offert · " : "") + m.h));
    const premier = o.exclu[0] || o.pour[0];
    if (o.exclu.length) s.append(el("span", "motif non", o.exclu[0].t));
    else if (premier) s.append(el("span", "motif", "+ " + premier.t));
    if (!o.exclu.length && (o.contre.length || o.prud.length)) { const reste = o.contre.length + o.prud.length - 1; s.append(el("span", "motif prud", (o.contre[0] ? "- " + o.contre[0].t : "Prudence : " + o.prud[0].t) + (reste ? " (+ " + reste + (reste > 1 ? " autres points" : " autre point") + " dans les détails)" : ""))); }
    const det = el("div", "det"), ul = el("ul", "motifs");
    [["non", "Écarté", o.exclu], ["oui", "+", o.pour], ["moins", "-", o.contre], ["prud", "!", o.prud]].forEach(([cls, sg, l]) => l.forEach(x => {
      const i = el("li", "mo-" + cls), t = el("div");
      i.append(el("span", "sg", sg));
      t.append(el("span", null, x.t));
      if (x.src.length) t.append(sources(x.src));
      i.append(t); ul.append(i);
    }));
    if (ul.children.length) det.append(ul);
    det.append(poso(m, p), sources(["tab"].concat(m.mono ? [m.mono] : [], m.ramq[1])));
    d.append(s, det);
    li.append(d);
    if (o.groupe !== "ecarte") {
      const b = el("button", "retenir", plan.some(l => l.id === m.id) ? "Retenu ✓" : "Retenir");
      b.type = "button"; b.dataset.med = m.id; b.setAttribute("aria-pressed", String(plan.some(l => l.id === m.id)));
      b.setAttribute("aria-label", (plan.some(l => l.id === m.id) ? "Retirer " : "Retenir ") + m.nom);
      li.append(b);
    }
    return li;
  }

  function blocOptions(p, opts, cond) {
    const eux = opts.filter(o => o.groupe === "un"), b = bloc("options", "Options de médication", null, "Classées selon CADDRA et le profil. À égalité, l'ordre n'a pas de sens clinique.");
    const g = [["un", "1re intention"], ["deux", "2e intention"], ["trois", "Hors indication, avis spécialisé"], ["essaye", "Déjà essayés"], ["ecarte", "Écartés pour ce patient"]];
    if (!eux.length) b.append(el("p", "note-r", "Aucune option de 1re intention ne reste : la 2e intention devient le choix à discuter."));
    if (attendre(cond)) b.append(el("p", "note-r stop", "Ne rien commencer ni augmenter avant d'avoir réglé la conduite plus haut."));
    if (p.type === "eval" && !criteres(p).remplis) b.append(el("p", "note-r", "Confirmer le diagnostic avant de prescrire."));
    g.forEach(([k, t]) => {
      const l = opts.filter(o => o.groupe === k);
      if (!l.length) return;
      b.append(el("h4", "st-g", t));
      const ul = el("ul", "items");
      l.forEach(o => ul.append(carteOption(o, p)));
      b.append(ul);
    });
    const t = el("p", "aide-l", D.troisieme[0]);
    b.append(t, sources(D.troisieme[1]));
    return b;
  }

  function blocPlan(p, opts) {
    const b = bloc("retenu", "Plan de médication", plan.length || null, plan.length ? "Retenez une autre option plus bas pour l'ajouter." : "");
    plan.forEach(l => {
      const m = M[l.id], c = el("div", "plan-c"), h = el("div", "ligne-h"), verbe = action(l, p)[0], x = el("button", "oter", "Retirer");
      x.type = "button"; x.dataset.retirer = m.id; x.setAttribute("aria-label", "Retirer " + m.nom + " du plan");
      h.append(el("p", "plan-n", m.nom), el("span", "verbe", verbe), x);
      c.append(h, prisesDuJour("plan-" + m.id, m, l.doses, maxDose(m, p)), el("p", "aide-l", "Départ : " + m.departTxt + ". Maximum : " + m.maxTxt[p.age] + "."));
      b.append(c);
    });
    p.acts.filter(a => !plan.some(l => l.id === a.id)).forEach(a => {
      const m = M[a.id], c = el("div", "plan-c act"), h = el("div", "ligne-h"), g = el("div", "choix petit"), ecarte = (opts.find(o => o.m.id === a.id) || {}).groupe === "ecarte";
      h.append(el("p", "plan-n", m.nom), el("span", "verbe", "Actuel" + (total(a.doses) ? " : " + posologie(a.doses) : "")));
      g.setAttribute("role", "group"); g.setAttribute("aria-label", m.nom);
      (ecarte ? [] : [["poursuivre", "Poursuivre"]]).concat([["cesser", "Cesser"]]).forEach(([k, t]) => {
        const x = el("button", "pil" + (k === "cesser" && cesses.has(a.id) ? " on" : ""), t); x.type = "button"; x.dataset[k] = a.id; x.setAttribute("aria-pressed", String(k === "cesser" && cesses.has(a.id))); g.append(x);
      });
      c.append(h, g);
      if (a.id === "gxr" && cesses.has("gxr")) c.append(el("p", "aide-l", "Ne jamais cesser d'un coup : 1 mg de moins aux 3 à 7 jours."), sources(["m_gxr"]));
      b.append(c);
    });
    const r = regime(p), l = associations(r, p);
    if (plan.length && r.length > plan.length) b.append(el("p", "note-r", "Compté comme poursuivi : " + r.slice(plan.length).map(x => M[x.id].nom).join(", ") + ". Précisez « Poursuivre » ou « Cesser »."));
    if (l.length) { const ul = el("ul", "alertes"); l.forEach(x => ul.append(carte(x.niveau, x.titre, x.texte, x.src))); b.append(el("h4", "st-g", "Vérification du traitement"), ul); }
    return b;
  }
  // Ce que le plan change : [verbe, phrase de la note].
  function action(l, p) {
    const nom = M[l.id].nom, t = posologie(l.doses), a = p.acts.find(x => x.id === l.id), v = total(l.doses), w = a ? total(a.doses) : 0;
    if (!a) return ["Débuter", "débuter " + nom + (t ? " " + t : ", dose à préciser")];
    if (!v || !w) return ["Poursuivre", "poursuivre " + nom + (t ? " " + t : "")];
    if (v > w) return ["Augmenter", "augmenter " + nom + " à " + t];
    if (v < w) return ["Réduire", "réduire " + nom + " à " + t];
    return pareil(l.doses, a.doses) ? ["Poursuivre", "poursuivre " + nom + " " + t] : ["Répartir", "répartir " + nom + " autrement : " + t];
  }

  const hauteurs = d => d.querySelectorAll(".doc-texte").forEach(t => { t.style.height = "auto"; t.style.height = t.scrollHeight + 4 + "px"; });
  function retablir(garde, haut) {
    hauteurs(sortie);
    if (garde) { const n = sortie.querySelector(garde); if (n) n.focus({ preventScroll: true }); }
    resultats.scrollTop = haut;
  }

  /* ------------------------------------------------------------ mesures concrètes, feuille et lettres */
  function blocMesures(p) {
    const G = D.mesures.filter(g => g[2].includes(p.age)), b = bloc("mesures", "Mesures concrètes et lettres", mesures.size || null, "Ce qui est coché va dans la note et dans le document à remettre."), ul = el("ul", "items");
    G.forEach(([id, titre, , src, aide, items]) => {
      const li = el("li", "item mes"), d = deplie(el("details"), "g:" + id), s = el("summary"), det = el("div", "det"), g = el("div", "puces"), n = items.filter(x => mesures.has(x[0])).length, tous = items.every(x => mesures.has(x[0]));
      s.append(el("span", "ti", titre), el("span", "meta", n ? n + " sur " + items.length : aide));
      const x = el("button", "normal", tous ? "Tout décocher" : "Tout cocher"); x.type = "button"; x.dataset.ess = id;
      g.setAttribute("role", "group"); g.setAttribute("aria-label", titre);
      items.forEach(([k, t, phrase]) => { const l = puce("mes-" + k, t, mesures.has(k)); l.firstChild.dataset.mes = k; l.title = phrase; g.append(l); });
      det.append(x, g, sources(src)); d.append(s, det); li.append(d); ul.append(li);
    });
    b.append(ul, el("h4", "st-g", "À remettre"));
    const u2 = el("ul", "items");
    D.docs.filter(x => x[2].includes(p.age)).forEach(([id, titre]) => {
      const li = el("li", "item mes"), d = deplie(el("details"), "d:" + id), s = el("summary"), det = el("div", "det"), o = doc(id), ta = el("textarea", "note-texte doc-texte"), pied = el("div", "copies");
      s.append(el("span", "ti", titre), el("span", "meta", o.note ? "Inscrite à la note" : "À relire, puis copier ou imprimer"));
      if (id !== "feuille") {
        const g = el("div", "puces"); g.setAttribute("role", "group"); g.setAttribute("aria-label", "Contenu de la lettre");
        [["diag", "Nommer le TDAH"], ["med", "Mentionner le traitement"]].forEach(([k, t]) => { const l = puce(id + "-" + k, t, reglages.has(id + "-" + k)); l.firstChild.dataset.opt = id + "-" + k; g.append(l); });
        det.append(g, el("p", "aide-l", p.age === "adulte" ? "Avec l'accord de la personne seulement." : p.age === "ado" ? "Avec l'accord du jeune dès 14 ans, sinon des parents." : "Avec l'accord des parents seulement."));
      }
      ta.id = "doc-" + id; ta.value = docTexte(id, p); ta.setAttribute("aria-label", titre); 
      [["copierdoc", "Copier", "copier"], ["imprimer", "Imprimer", "copier sec"], ["refaire", "Refaire à partir des cases", "tout"]].forEach(([k, t, c]) => { const x = el("button", c, t); x.type = "button"; x.dataset[k] = id; if (k === "refaire") x.hidden = o.texte == null; pied.append(x); });
      const n = puce("docnote-" + id, "Inscrire à la note", o.note); n.firstChild.dataset.docnote = id;
      det.append(ta, pied, n, sources(id === "feuille" ? ["ld", "inesss"] : ["ld"]));
      d.append(s, det); li.append(d); u2.append(li);
    });
    b.append(u2);
    return b;
  }
  // Mesures d'un groupe : seulement celles que vous cochez.
  const choisies = g => { const l = g[5].filter(x => mesures.has(x[0])); return l.length ? l : [["", "", "[Cochez les mesures voulues plus haut]"]]; };
  function docTexte(id, p) {
    if (doc(id).texte != null) return doc(id).texte;
    const [, , , groupes] = D.docs.find(x => x[0] === id), G = groupes.map(k => D.mesures.find(g => g[0] === k)).filter(g => g[2].includes(p.age)), puces = l => l.map(x => "• " + x).join("\n");
    if (id === "feuille") {
      const T = [p.age === "adulte" ? "CONSEILS POUR S'ORGANISER" : "CONSEILS POUR LA FAMILLE"], coches = G.filter(g => g[5].some(x => mesures.has(x[0])));
      (coches.length ? coches : G).forEach(g => T.push((g[0] === "maison" ? "À la maison" : p.age === "ado" ? "Pour le jeune" : "Au quotidien") + "\n" + puces(choisies(g).map(x => x[2]))));
      const l = p.age === "petit" || !p.type ? [] : regime(p), st = l.some(x => stimulant(M[x.id].classe));
      if (l.length || cesses.size) {
        const t = l.map(x => (M[x.id].nom + " " + posologie(x.doses)).trim() + ".").concat([...cesses].map(k => "Cesser " + M[k].nom + (k === "gxr" ? " par étapes, comme expliqué à la visite." : ".")), [...consignes.values()].map(x => maj1(x) + "."));
        if (st && !consignes.has("repas")) t.push("L'appétit peut baisser le midi : bon déjeuner avant la prise, souper nourrissant et collation en soirée.");
        if (l.some(x => x.id === "gxr")) t.push("Guanfacine : à prendre tous les jours. Ne l'arrêtez jamais d'un coup.");
        t.push("Rangez le médicament sous clé et ne le partagez pas.");
        T.push("Le médicament\n" + puces(t));
        T.push("Consultez sans attendre\n" + puces(["Évanouissement, douleur à la poitrine ou palpitations.", "Idées suicidaires, hallucinations ou changement marqué de l'humeur."]));
      }
      T.push("Où trouver de l'aide\n" + puces(D.ressources.filter(x => x[1].includes(p.age)).map(x => x[0])));
      if (rv && p.age !== "petit") T.push("Prochain rendez-vous : dans " + rv.replace("sem", "semaines") + ".");
      return T.join("\n\n");
    }
    const nommer = reglages.has(id + "-diag"), traite = reglages.has(id + "-med"), eleve = id === "ecole", qui = eleve ? "[Nom de l'élève]" : "[Nom]", mes = puces(choisies(G[0]).map(x => x[2]));
    const accord = !eleve ? "Avec son accord" : p.age === "ado" && p.ans != null && p.ans >= 14 ? "Avec son accord" : p.age === "ado" ? "Avec l'accord [du jeune ou de ses parents]" : "Avec l'accord de ses parents";
    const sante = nommer ? "a un trouble du déficit de l'attention avec ou sans hyperactivité (TDAH)" : "a un problème de santé qui nuit à son attention et à son organisation";
    const T = ["Date : ____________________", { ecole: "À la direction de l'école ____________________", etudes: "Aux services adaptés de ____________________", travail: "À ____________________" }[id],
      "Objet : " + { ecole: "mesures d'aide à l'école", etudes: "mesures d'adaptation aux études", travail: "mesures d'adaptation au travail" }[id] + "\n" + qui + (id === "travail" ? "" : ", date de naissance : ____________________"), "Bonjour,",
      "Je suis " + qui + " en clinique. " + accord + ", je vous écris pour appuyer la mise en place de mesures d'" + (eleve ? "aide" : "adaptation") + ".",
      { ecole: "Cet élève ", etudes: "Cette personne ", travail: "Cette personne " }[id] + sante + "." + (id === "travail" ? " Des adaptations simples l'aident à bien faire son travail." : "")];
    if (traite) T.push(eleve ? "Un traitement est en cours d'ajustement. Vos observations nous aideraient : attention le matin et en après-midi, travail remis, comportement, humeur et appétit au dîner." : "Un traitement est en cours. Les mesures suivantes le complètent.");
    T.push("Mesures suggérées :\n" + mes);
    T.push({ ecole: "Je propose d'en discuter avec la famille et l'élève, dans le cadre d'un plan d'intervention au besoin, puis de revoir ce qui aide après quelques semaines.", etudes: "Je propose d'en discuter avec la personne pour choisir les mesures utiles dans chaque cours, puis de les revoir à chaque session.", travail: "Je propose d'en discuter ensemble, de choisir ce qui est réalisable dans son poste, puis de revoir le tout après quelques semaines." }[id]);
    T.push("Merci de votre collaboration.", "Signature : ____________________\nNom et numéro de permis : ____________________\nTéléphone : ____________________");
    return T.join("\n\n");
  }
  function imprimer(titre, texte) {
    let z = $("imprime");
    if (!z) { z = el("section"); z.id = "imprime"; document.body.append(z); }
    z.textContent = "";
    z.append(el("pre", null, texte)); z.setAttribute("aria-label", titre);
    document.body.classList.add("doc-seul");
    const fin = () => { document.body.classList.remove("doc-seul"); z.textContent = ""; window.removeEventListener("afterprint", fin); };
    window.addEventListener("afterprint", fin);
    window.print();
  }

  function pilules(nom, liste, val, aria) {
    const d = el("div", "choix petit");
    d.setAttribute("role", "group"); d.setAttribute("aria-label", aria);
    liste.forEach(([v, t]) => {
      const b = el("button", "pil" + (v === val ? " on" : ""), t);
      b.type = "button"; b.dataset[nom] = v; b.setAttribute("aria-pressed", String(v === val));
      d.append(b);
    });
    return d;
  }

  function afficher(cible) {
    const p = lire(synchroniser(cible));
    $("n-i").textContent = p.inatt + " / 9"; $("n-h").textContent = p.hyper + " / 9";
    $("n-i").classList.toggle("ok", p.inatt >= p.seuil); $("n-h").classList.toggle("ok", p.hyper >= p.seuil);
    const actif = document.activeElement, garde = actif && sortie.contains(actif) ? (actif.id ? "#" + actif.id : ["med", "imp", "rv", "id", "etape", "retirer", "poursuivre", "cesser", "vise", "voie", "mes", "ess", "opt", "docnote", "copierdoc", "imprimer", "refaire"].map(k => actif.dataset[k] != null ? "[data-" + k + '="' + actif.dataset[k] + '"]' : "").join("")) : "";
    const haut = resultats.scrollTop;
    sortie.textContent = "";
    dernier = null; present = p;
    D.mesures.forEach(g => { if (!g[2].includes(p.age)) g[5].forEach(x => mesures.delete(x[0])); });
    if (present.age !== docs.age) { D.docs.forEach(x => { delete docs[x[0]]; }); docs.age = p.age; }
    if (p.age === "petit") {
      sur.textContent = "Moins de 6 ans";
      const b = bloc("petit", "Avant 6 ans"), ul = el("ul", "alertes");
      D.petit.forEach(([t, x, src]) => ul.append(carte("", t, x, src)));
      b.append(ul); sortie.append(b, blocMesures(p)); retablir(garde, haut); etat.textContent = "Avant 6 ans : mesures psychosociales d'abord.";
      majBarre(null); return;
    }
    if (!p.type || !p.age) {
      sur.textContent = "";
      sortie.append(el("p", "vide", !p.type && !p.age ? "Choisissez le type de visite et l'âge." : p.type ? "Choisissez l'âge." : "Choisissez le type de visite."));
      majBarre(null); return;
    }
    const cond = conduites(p), opts = options(p), et = etape(p, cond, opts), listeA = D.items.filter(i => i[2].includes(p.type) && i[3].includes(p.age));
    plan = plan.filter(l => (opts.find(o => o.m.id === l.id) || {}).groupe !== "ecarte");
    cesses.forEach(id => { if (!p.acts.some(a => a.id === id)) cesses.delete(id); });
    if (!(D.impression[p.type] || []).some(x => x[0] === impression)) impression = "";
    const vs = voies(p, cond, opts, et);
    [...consignes.keys()].forEach(k => { if (!vs.some(v => v.cle === k)) consignes.delete(k); });
    dernier = { p, cond, opts, et, vs, listeA };
    sur.textContent = TYPES[p.type] + " · " + (p.ans != null ? p.ans + " ans" : D.ages.find(a => a[0] === p.age)[1]);

    const outils = el("div", "barre-bilan"), copier = el("button", "copier", "Copier la note"), tout = el("button", "tout", toutOuvert ? "Masquer les détails" : "Afficher les détails");
    copier.type = tout.type = "button"; copier.id = "copier"; tout.id = "tout"; tout.setAttribute("aria-pressed", String(toutOuvert));
    outils.append(copier, tout); sortie.append(outils);

    const effets = D.effets.filter(x => p.eff.includes(x[0]));
    if (cond.length || effets.length) {
      const b = bloc("conduite", "Conduite", cond.length + effets.length, "De la plus urgente à la moins urgente."), ul = el("ul", "alertes");
      const urg = effets.filter(x => x[0] === "pri" || x[0] === "ict");
      urg.forEach(x => ul.append(carte("jour", x[1], x[3], x[4])));
      cond.forEach(c => ul.append(carte(c.niveau, c.quoi, c.texte, c.src)));
      effets.filter(x => !urg.includes(x)).forEach(x => ul.append(carte("traiter", x[1], x[3], x[4])));
      b.append(ul); sortie.append(b);
    }
    if (p.type === "eval") sortie.append(blocCriteres(p));
    const choixVise = () => {
      const g = pilules("vise", p.acts.map(a => [a.id, M[a.id].nom]), p.act, "Médicament à ajuster");
      return [el("p", "sous-t", "Médicament à ajuster"), g];
    };
    if (et) {
      const b = bloc("etape", "Prochaine étape"), c = el("div", "etape-c");
      if (p.acts.length > 1) b.append(...choixVise());
      c.append(el("p", "etape-t", et.titre), el("p", "txt", et.texte));
      if (et.dose) {
        const on = plan.some(l => l.id === et.m.id && pareil(l.doses, et.dose.doses)), x = el("button", "retenir" + (on ? " on" : ""), (on ? "Retenu : " : et.verbe + " ") + et.m.nom + " " + et.dose.t);
        x.type = "button"; x.dataset.etape = et.m.id; x.setAttribute("aria-pressed", String(!!on));
        c.append(x);
      }
      c.append(sources(et.src)); b.append(c);
      if (vs.length) {
        const ul = el("ul", "voies");
        const bouton = v => { const on = voieOn(v), x = el("button", "retenir" + (on ? " on" : ""), (on ? "Retenu : " : "") + v.t); x.type = "button"; x.dataset.voie = v.cle; x.setAttribute("aria-pressed", String(on)); return x; };
        vs.forEach((v, i) => {
          if (v.grp && vs.findIndex(x => x.grp === v.grp) < i) return;
          const li = el("li", "voie");
          if (v.grp) { const g = el("div", "voie-g"); g.setAttribute("role", "group"); g.setAttribute("aria-label", v.titre); vs.filter(x => x.grp === v.grp).forEach(x => g.append(bouton(x))); li.append(el("p", "voie-t", v.titre), g); } else li.append(bouton(v));
          li.append(el("p", "txt", v.txt), sources(v.src)); ul.append(li);
        });
        b.append(el("h4", "st-g", et.dose ? "Autres choix possibles" : "Choix possibles"), ul);
      }
      sortie.append(b);
    } else if (p.type !== "eval") {
      const manque = !p.act ? "le traitement actuel" : p.actDose == null ? "la dose actuelle" + (p.acts.length > 1 ? " de " + M[p.act].nom : "") : "la réponse au traitement";
      sortie.append(el("p", "vide", "Indiquez " + manque + " pour obtenir la prochaine étape."));
    }
    if (plan.length || p.acts.length) sortie.append(blocPlan(p, opts));

    if (p.type === "suivi") {
      const d = deplie(el("details", "options-d"), "opts"), s = el("summary", null, "Voir les options de médication");
      d.append(s, blocOptions(p, opts, cond)); sortie.append(d);
    } else sortie.append(blocOptions(p, opts, cond));

    const fa = bloc("faire", "À faire à cette visite", listeA.length, "Ce qui est coché va dans la note.");
    D.cats.forEach(([cat, lib]) => {
      const l = listeA.filter(i => i[1] === cat);
      if (!l.length) return;
      fa.append(el("h4", "st-g", lib));
      const ul = el("ul", "items");
      l.forEach(i => {
        const li = el("li", "item chk" + (faits.has(i[0]) ? " fait" : "")), lab = el("label", "coche"), cb = el("input"), d = deplie(el("details"), "f:" + i[0]), s = el("summary"), det = el("div", "det");
        cb.type = "checkbox"; cb.dataset.id = i[0]; cb.checked = faits.has(i[0]);
        lab.append(cb, el("span", "cache", "Fait : " + i[4]));
        s.append(el("span", "ti", i[4])); det.append(el("p", null, i[6]), sources(i[7])); d.append(s, det); li.append(lab, d); ul.append(li);
      });
      fa.append(ul);
    });
    sortie.append(fa);

    sortie.append(blocMesures(p));

    const nb = el("section", "bloc note-bloc"), ta = el("textarea", "note-texte"), c2 = el("button", "copier", "Copier la note"), ap = el("input"), pied = el("div", "copies");
    ap.type = "text"; ap.id = "autre-plan"; ap.maxLength = 200; ap.autocomplete = "off"; ap.placeholder = "p. ex. demande en psychologie"; ap.value = autrePlan;
    ta.id = "note-texte"; ta.readOnly = true; ta.setAttribute("aria-label", "Note au dossier");
    c2.type = "button"; c2.id = "copier-bas";
    nb.append(el("h3", null, "Note au dossier"), el("p", "sous-t", "Impression"), pilules("imp", D.impression[p.type], impression, "Impression"), el("p", "sous-t", "Prochain rendez-vous"), pilules("rv", D.rv, rv, "Prochain rendez-vous"), champ("Autre élément du plan", ap, "libre"), ta, pied);
    pied.append(c2);
    if (p.age === "ado") {
      const c3 = el("button", "copier sec", "Copier sans HEADS"); c3.type = "button"; c3.id = "copier-sans"; pied.append(c3);
      nb.append(el("p", "aide-l", "La section HEADS contient les réponses confidentielles : consommation, grossesse, sexualité, détournement, idées suicidaires."));
    }
    sortie.append(nb);
    majNote();
    retablir(garde, haut);
    etat.textContent = "Bilan mis à jour : " + (cond.length + effets.length) + " conduite" + (cond.length + effets.length > 1 ? "s" : "") + ".";
    majBarre(dernier);
  }

  /* ------------------------------------------------------------ note au dossier */
  // Une puce par réponse, normale ou non, regroupées par thème. De 13 à 17 ans, ce qui est confidentiel va dans la section HEADS, à la fin.
  const THEMES = [["Réponse et fonctionnement", ["rep", "fct", "duree", "obs"]], ["Effets indésirables et santé physique", ["ei", "app", "som", "hum", "tic", "fcj", "card"]], ["Santé mentale et sécurité", ["suic", "psy", "det", "cond", "gros"]]];
  const CONF_Q = ["suic", "cons", "det", "gros"], CONF_P = ["tus", "gross", "allait"], CONF_E = ["sex", "pri"];
  const min1 = t => /^[A-ZÉÀ][A-Z]/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  function note({ p, listeA }, sansHeads) {
    const S = [], ado = p.age === "ado", conf = [], qui = p.ans != null ? p.ans + " ans" : { enfant: "6 à 12 ans", ado: "13 à 17 ans", adulte: "adulte" }[p.age];
    const sec = (t, l) => { l = l.filter(Boolean); if (l.length) S.push(t.toUpperCase() + "\n" + l.map(x => "• " + x).join("\n")); };
    const L = lecture, T = L ? L.texte : {}, pareilJ = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    /* Une réponse lue dans la note collée et non modifiée y est déjà écrite. */
    const rep = id => { const v = p.rep[id]; if (!v || (id === "gros" && v === "so") || L && L.q[id] === v) return ""; return Q[id].opts.find(o => o[0] === v)[2]; };
    const suite0 = l => { l = l.filter(Boolean); return l.length ? [maj1(l.map((x, i) => i ? min1(x) : x).join(", "))] : []; };
    /* Phrases collées : chez l'adolescent, ce qui touche la consommation, la sexualité ou les idées suicidaires va dans la section confidentielle. */
    const PRIVE = /suicid|idees? noires?|automutil|scarific|cannabis|alcool|\broh\b|vapo|tabac|\bfum|drogue|consomm|cocaine|sexuel|contracep|sterilet|condom|pilule|enceinte|grossesse|\bitss\b|violen|abus|fugue|detourne/, secrets = [];
    const colle = (k, x0) => (T[k] || []).flatMap(x => ado ? x.split(/(?<=[.;]) (?=[A-ZÀ-Ý])/) : [x]).map(x => (k === "RX" ? COLLER.generique(x) : k === "ID" ? x.replace(/^(homme|femme|[hf])\s?(\d+)\s?(?:ans|a)\b/i, (m, y, n) => (/^h/i.test(y) ? "Homme" : "Femme") + " de " + n + " ans") : x).replace(/^[-•*]\s*/, "").replace(/[.;\s]+$/, "")).filter(x => { if (ado && k !== "ID" && (k === "HDV" || PRIVE.test(NOTE.net(x)))) { secrets.push(x); return false; } return true; }).concat(x0 || []);
    S.push({ eval: "Évaluation TDAH", ajust: "Suivi TDAH, ajustement", suivi: "Suivi TDAH" }[p.type] + " : " + qui);
    const cles = Object.keys(D.court).filter(k => p.prof.has(k)), prive = k => ado && CONF_P.includes(k), parRx = new Set(p.rx.flatMap(m => NOTE.cases(m.id))), dits = k => L && L.c.includes(k), RXP = ["imao", "isrs", "cyp2d6", "atc", "apsy", "bblo", "cyp3a4", "aco", "aed"];
    const prof = cles.filter(k => !prive(k) && !dits(k) && !RXP.includes(k)).map(k => D.court[k]), classes = cles.filter(k => RXP.includes(k) && !parRx.has(k) && !dits(k)).map(k => D.court[k]);
    const contra = m => ado && window.MEDIC.P[m.id].cl.some(c => /^(coc|progestatif|progthm|locest|prep)$/.test(c)), rxPlus = p.rx.filter(m => !(L && m.lu)); rxPlus.filter(contra).forEach(m => secrets.push(medic.nom(m)));
    sec("Identification", colle("ID")); sec("Raison de consultation", colle("RC")); sec("Histoire et attentes", colle("ATT", p.hist ? [p.hist] : []));
    sec("Médication actuelle", colle("RX", p.acts.filter(a => !(L && L.act.some(x => x.id === a.id && pareilJ(x.doses, a.doses)))).map(a => (M[a.id].nom + " " + posologie(a.doses)).trim()).concat(rxPlus.filter(m => !contra(m)).map(medic.nom), classes.length ? ["Aussi : " + classes.join(", ")] : [])));
    sec("Essais antérieurs", p.passes.filter(x => !(L && L.passes.some(y => y.id === x.id && pareilJ(y, x)))).map(x => {
      const nom = x.id === "autre" ? (x.nom || "").trim() || "Autre médicament" : M[x.id] ? M[x.id].nom : maj1(CLASSE[x.id]), f = D.essaisEffets.filter(y => x.effets.includes(y[0])).map(y => y[2]);
      const res = [x.bon ? "efficace" : "", x.manque ? "manque d'effet" : "", x.ei ? "effets secondaires" + (f.length ? " (" + f.join(", ") + ")" : "") : ""].filter(Boolean).join(", ");
      return nom + (x.dose ? " " + fr(x.dose) + " mg/j" : "") + (res ? " : " + res : "");
    }));
    sec("ATCD pertinents", colle("ATCD", suite0(prof).concat(maj1(rep("fam"))))); sec("Allergies", colle("ALL", p.allergies ? [maj1(p.allergies)] : [])); sec("Habitudes de vie", colle("HDV", ado ? [] : [maj1(rep("cons"))]));
    sec("HMA", colle("HMA"));
    if (p.type === "eval" && p.dsm.length) {
      const c = criteres(p), sx = (l, x) => l.filter(([k]) => p.dsm.includes(k)).map(y => min1(y[1])).join(" ; ");
      sec("Critères du DSM-5", ["Inattention : " + p.inatt + "/9" + (p.inatt ? " (" + sx(D.inatt) + ")" : ""), "Hyperactivité et impulsivité : " + p.hyper + "/9" + (p.hyper ? " (" + sx(D.hyper) + ")" : ""),
        c.autres.length && "Autres critères présents : " + c.autres.map(x => x[1]).join(", "), c.manque.length && "À confirmer : " + c.manque.map(x => x[1]).join(", ")]);
    }
    const eff = D.effets.filter(x => p.eff.includes(x[0]) && !(L && L.eff.includes(x[0]))), effP = eff.filter(x => !(ado && CONF_E.includes(x[0]))).map(x => x[2]);
    THEMES.forEach(([t, ids], i) => {
      const vus = ids.filter(id => !(ado && CONF_Q.includes(id)) && rep(id)), an = id => Q[id].opts.find(o => o[0] === p.rep[id])[3];
      /* une puce par anomalie, puis tout ce qui est normal sur une seule ligne */
      const l = vus.filter(an).map(id => maj1(rep(id)) + (id === "duree" && p.rep.duree === "court" && p.fin ? ", s'estompe vers " + p.fin : ""));
      if (i === 0 && p.fin && !(L && L.fin === p.fin) && !l.some(x => x.includes(p.fin))) l.push("L'effet s'estompe vers " + p.fin);
      if (i === 1) l.push(...effP.map(maj1));
      l.push(...suite0(vus.filter(id => !an(id)).map(rep)));
      sec(p.type === "eval" ? ["Fonctionnement", "Santé physique", t][i] : t, l);
    });
    if (p.prec) sec("Précisions", [p.prec]);
    const ex = [], dit = (...k) => L && k.every(x => L.nb[x] === p[x]);
    if ((p.tas != null || p.tad != null) && !dit("tas", "tad")) ex.push("TA " + (p.tas != null ? p.tas : "?") + "/" + (p.tad != null ? p.tad : "?"));
    if (p.fc != null && !dit("fc")) ex.push("FC " + p.fc);
    if (p.poids != null && !(dit("poids") && p.poids0 == null)) { const d = p.poids0 != null ? Math.round((p.poids - p.poids0) * 10) / 10 : null; ex.push("poids " + fr(p.poids) + " kg" + (d != null ? " (" + (d >= 0 ? "+" : "-") + fr(Math.abs(d)) + " kg, " + (d >= 0 ? "+" : "-") + fr(Math.abs(Math.round(d / p.poids0 * 1000) / 10)) + " %)" : "")); }
    if (p.taille != null && !dit("taille")) ex.push("taille " + fr(p.taille) + " cm"); if (p.taille != null && p.poids != null && !/\bimc\b/i.test((T.EP || []).join(" "))) ex.push("IMC " + fr(Math.round(p.poids / (p.taille / 100) ** 2 * 10) / 10));
    sec("Examen", colle("EP", suite0(ex))); sec("Bilans et échelles", colle("BIL", D.echelles.filter(([k]) => p.ech[k] && !(L && L.ech[k] === p.ech[k])).map(([k, t]) => t.replace(/ \(.*/, "") + " : " + p.ech[k])));
    const coche = cats => listeA.filter(i => cats.includes(i[1]) && faits.has(i[0]) && !/^(rv_|surv)/.test(i[0])).map(i => maj1(i[5]));
    sec("Fait à cette visite", coche(["eval", "mesure"]));
    if (impression) {
      const c = criteres(p), t = D.impression[p.type].find(x => x[0] === impression)[1];
      sec("Impression", [p.type === "eval" ? { conf: "TDAH" + (c.pres ? ", présentation " + c.pres : ""), prob: "TDAH probable, évaluation à compléter", non: "TDAH non retenu" }[impression] : "TDAH " + t.toLowerCase()]);
    }
    const suite = plan.map(l => maj1(action(l, p)[1])).concat(p.acts.filter(a => cesses.has(a.id)).map(a => (a.id === "gxr" ? "Cesser graduellement " : "Cesser ") + M[a.id].nom), [...consignes.values()].map(maj1));
    const conseils = coche(["agir", "organiser"]);
    if (conseils.length) suite.push("Conseils : " + conseils.map(min1).join(", "));
    D.mesures.forEach(g => { const l = g[5].filter(x => mesures.has(x[0])).map(x => min1(x[1])); if (l.length && g[2].includes(p.age)) suite.push("Mesures " + { maison: "à la maison", ecole: "à l'école", etudes: "aux études", travail: "au travail", perso: "au quotidien" }[g[0]] + " : " + l.join(" ; ")); });
    const remis = D.docs.filter(x => x[2].includes(p.age) && doc(x[0]).note).map(x => min1(x[1]));
    if (remis.length) suite.push("Remis : " + remis.join(", "));
    if (faits.has("surv")) suite.push("Surveiller : TA, FC, poids, appétit, sommeil et humeur");
    if (autrePlan.trim()) suite.push(maj1(autrePlan.trim().replace(/[.;\s]+$/, "")));
    if (rv) suite.push("RV " + rv);
    else if (faits.has("rv_e") && p.type !== "suivi") suite.push("RV 2 à 4 sem");
    sec("Plan", suite);
    if (ado && !sansHeads) {
      const cadre = [p.cadre.includes("seul") ? "rencontré seul une partie de la visite" : "", p.cadre.includes("conf") ? "confidentialité et limites expliquées" : ""].filter(Boolean).join(", ");
      if (cadre) conf.push(maj1(cadre));
      p.heads.forEach(h => { const l = h.items.map(x => min1(x[1])).concat(h.txt || []); if (l.length || h.ras) conf.push(h.titre + " : " + (l.length ? l.join(" ; ") : "rien à signaler")); });
      conf.push(...secrets, ...suite0(CONF_Q.map(rep)));
      const pr = cles.filter(k => prive(k) && !dits(k)).map(k => D.court[k]), ef = eff.filter(x => CONF_E.includes(x[0])).map(x => x[2]);
      if (pr.length) conf.push("ATCD et profil : " + pr.join(", "));
      if (ef.length) conf.push("Autres effets : " + ef.join(", "));
      sec("HEADS (confidentiel)", conf);
    }
    return S.join("\n\n");
  }
  function majNote() {
    const ta = $("note-texte");
    if (!ta || !dernier) return;
    ta.value = note(dernier);
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + 4 + "px";
  }
  function copier(bouton, texte, idTexte) {
    const lib = bouton.textContent, quoi = idTexte === "note-texte" ? "Note" : "Texte";
    const ok = () => { bouton.textContent = "Copié ✓"; etat.textContent = quoi + " copié dans le presse-papiers."; setTimeout(() => { bouton.textContent = lib; }, 2200); };
    const repli = () => {
      const ta = $(idTexte);
      if (!ta) return;
      if (ta.value !== texte) { const v = ta.value; ta.value = texte; setTimeout(() => { if (ta.isConnected && ta.value === texte) ta.value = v; }, 8000); }
      ta.focus(); ta.select();
      let reussi = false;
      try { reussi = document.execCommand("copy"); } catch (e) { reussi = false; }
      if (reussi) ok(); else { bouton.textContent = "Texte sélectionné"; etat.textContent = "Copie impossible : le texte est sélectionné, copiez-le à la main."; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, repli); else repli();
  }

  /* ------------------------------------------------------------ gestes */
  sortie.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || !present) return;
    const D1 = b.dataset, noterDoc = id => { if (!doc(id).note) { doc(id).note = true; const i = $("docnote-" + id); if (i) i.checked = true; majNote(); } };
    if (D1.copierdoc) { copier(b, $("doc-" + D1.copierdoc).value, "doc-" + D1.copierdoc); return noterDoc(D1.copierdoc); }
    if (D1.imprimer) { imprimer(D.docs.find(x => x[0] === D1.imprimer)[1], $("doc-" + D1.imprimer).value); return noterDoc(D1.imprimer); }
    if (D1.refaire) { doc(D1.refaire).texte = null; return afficher(); }
    if (D1.ess) {
      const l = D.mesures.find(g => g[0] === D1.ess)[5], e1 = l;
      if (e1.every(x => mesures.has(x[0]))) l.forEach(x => mesures.delete(x[0])); else e1.forEach(x => mesures.add(x[0]));
      return afficher();
    }
    if (!dernier) return;
    const p = dernier.p;
    if (b.id === "copier" || b.id === "copier-bas") return copier(b, note(dernier), "note-texte");
    if (b.id === "copier-sans") return copier(b, note(dernier, true), "note-texte");
    if (b.id === "tout") {
      toutOuvert = !toutOuvert;
      if (!toutOuvert) ouverts.clear();
      return afficher();
    }
    const oter = id => { plan = plan.filter(l => l.id !== id); }, actuel = id => p.acts.find(a => a.id === id);
    const mettre = (id, doses) => { const l = plan.find(x => x.id === id); cesses.delete(id); if (l) l.doses = doses; else plan.push({ id, doses }); };
    if (b.dataset.retirer) oter(b.dataset.retirer);
    else if (b.dataset.med) {
      const id = b.dataset.med, a = actuel(id);
      if (plan.some(l => l.id === id)) oter(id); else mettre(id, a && total(a.doses) ? Object.assign({}, a.doses) : doseDepart(M[id], p));
    } else if (b.dataset.etape) {
      const id = b.dataset.etape, d = dernier.et.dose.doses;
      dernier.vs.filter(v => v.cesser.includes(id) && voieOn(v)).forEach(defaire);
      if (plan.some(l => l.id === id && pareil(l.doses, d))) oter(id); else mettre(id, Object.assign({}, d));
    } else if (b.dataset.poursuivre) mettre(b.dataset.poursuivre, Object.assign({}, actuel(b.dataset.poursuivre).doses));
    else if (b.dataset.voie) { const v = dernier.vs.find(x => x.cle === b.dataset.voie); if (voieOn(v)) defaire(v); else faire(v, dernier.vs); }
    else if (b.dataset.cesser) { if (!cesses.delete(b.dataset.cesser)) cesses.add(b.dataset.cesser); }
    else if (b.dataset.vise) aAjuster = b.dataset.vise;
    else if (b.dataset.imp) impression = impression === b.dataset.imp ? "" : b.dataset.imp;
    else if (b.dataset.rv) rv = rv === b.dataset.rv ? "" : b.dataset.rv;
    else return;
    afficher();
  });
  sortie.addEventListener("change", e => {
    const t = e.target;
    const x = /^plan-(.+)-(am|midi|pm|soir)$/.exec(t.id), l = x && plan.find(y => y.id === x[1]);
    if (l) { if (t.value) l.doses[x[2]] = +t.value; else delete l.doses[x[2]]; return afficher(); }
    if (t.dataset.mes) { if (t.checked) mesures.add(t.dataset.mes); else mesures.delete(t.dataset.mes); return afficher(); }
    if (t.dataset.opt) { if (t.checked) reglages.add(t.dataset.opt); else reglages.delete(t.dataset.opt); return afficher(); }
    if (t.dataset.docnote) { doc(t.dataset.docnote).note = t.checked; return majNote(); }
    if (!t.dataset.id) return;
    if (t.checked) faits.add(t.dataset.id); else faits.delete(t.dataset.id);
    t.closest(".item").classList.toggle("fait", t.checked);
    majNote(); majBarre(dernier);
  });
  sortie.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "autre-plan") { autrePlan = t.value; majNote(); }
    else if (/^doc-/.test(t.id)) { const id = t.id.slice(4); doc(id).texte = t.value; sortie.querySelector('[data-refaire="' + id + '"]').hidden = false; }
  });
  sortie.addEventListener("toggle", e => {
    const d = e.target;
    if (!d.dataset || !d.dataset.cle || !d.isConnected) return;
    if (d.open) hauteurs(d);
    if (d.open) ouverts.add(d.dataset.cle); else ouverts.delete(d.dataset.cle);
  }, true);

  /* ------------------------------------------------------------ barre « Voir le bilan » (cellulaire et tablette) */
  let visibles = false, pret = false;
  function majBarre(d) {
    pret = !!d;
    compte.textContent = d ? d.listeA.filter(i => faits.has(i[0])).length + " / " + d.listeA.length + " faits" + (d.cond.length ? " · " + d.cond.length + " conduite" + (d.cond.length > 1 ? "s" : "") : "") : "";
    voir.hidden = !pret || visibles;
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(e => { visibles = e[0].isIntersecting; voir.hidden = !pret || visibles; }).observe(resultats);

  form.addEventListener("click", e => {
    const i = e.target.closest(".info-i");
    if (i) {
      e.preventDefault();
      const o = i.getAttribute("aria-expanded") !== "true";
      i.setAttribute("aria-expanded", String(o)); i.nextElementSibling.hidden = !o;
      return;
    }
    const o = e.target.closest("[data-oter]"), neuf = (q, id) => { ecrireLignes(); afficher(); const n = $(id); if (n) n.focus({ preventScroll: true }); };
    if (o) {
      const q = o.dataset.oter[0], i = +o.dataset.oter.slice(1);
      (q === "a" ? actifs : passes).splice(i, 1);
      return neuf(q, q === "a" ? "act-" + Math.max(0, i - 1) : passes.length ? "ess-" + Math.max(0, i - 1) : "plus-ess");
    }
    if (e.target.id === "plus-act") { actifs.push({ id: "", doses: {} }); return neuf("a", "act-" + (actifs.length - 1)); }
    if (e.target.id === "plus-ess") { passes.push({ id: "", effets: [] }); return neuf("e", "ess-" + (passes.length - 1)); }
    if (e.target.closest("#heads-ras")) {
      form.querySelectorAll(".h-t").forEach(h => { const r = h.querySelector('input[value="ras"]'); if (r && !h.querySelector("input:checked") && !h.querySelector(".h-txt").value.trim()) r.checked = true; });
      afficher();
    }
    if (e.target.closest("#normal")) {
      form.querySelectorAll(".q[data-q]").forEach(q => { if (!q.hidden && !q.querySelector("input:checked")) q.querySelector("input").checked = true; });
      afficher();
    }
  });
  // Les champs à taper sont suivis par « input » : les relire au « change » referait le bilan pendant le clic qui suit, et le clic serait perdu.
  const tape = i => i.type === "number" || i.type === "text";
  form.addEventListener("change", e => {
    const t = e.target;
    if (/^h_/.test(t.name) && t.checked && t.name !== "h_cadre") form.querySelectorAll('input[name="' + t.name + '"]').forEach(i => { if (i !== t && (t.value === "ras" || i.value === "ras")) i.checked = false; });
  });
  form.addEventListener("change", e => { if (tape(e.target)) return; if (majLigne(e.target)) ecrireLignes(); afficher(e.target); });
  form.addEventListener("input", e => { if (!tape(e.target)) return; majLigne(e.target); afficher(e.target); });
  form.addEventListener("submit", e => e.preventDefault());
  function vider() {
    form.querySelectorAll(".info-i").forEach(b => { b.setAttribute("aria-expanded", "false"); b.nextElementSibling.hidden = true; });
    faits.clear(); ouverts.clear(); plan = []; cesses.clear(); actifs = [{ id: "", doses: {} }]; passes = []; aAjuster = ""; impression = rv = autrePlan = ""; consignes.clear(); mesures.clear(); reglages.clear(); D.docs.forEach(x => { delete docs[x[0]]; }); toutOuvert = false;
    lecture = null; medic.vider(); $("recu").replaceChildren();
  }
  form.addEventListener("reset", () => setTimeout(() => { vider(); ecrireLignes(); afficher(); }, 0));

  /* ------------------------------------------------------------ autres médicaments : une interaction cochée au profil ou propre au médicament */
  const caseC = k => form.querySelector('input[name="c"][value="' + k + '"]');
  const SUR = { amp: "amphétamines", mph: "méthylphénidate", atx: "atomoxétine", gxr: "guanfacine", tous: "tous" };
  const cochees = new Set();
  function majCases() {
    const v = new Set(medic.liste.flatMap(m => NOTE.cases(m.id)).filter(k => !/^x_/.test(k)));
    v.forEach(k => { const i = caseC(k); if (i && !i.checked) { i.checked = true; cochees.add(k); } }); cochees.forEach(k => { if (!v.has(k)) { const i = caseC(k); if (i) i.checked = false; cochees.delete(k); } });
  }
  medic = COLLER.medicaments({ boite: $("rx-autres"), change: () => { majCases(); afficher(); }, impact: id => {
    /* une règle du profil peut viser deux médicaments : garder la moitié qui concerne celui-ci */
    const seul = (si, t) => si === "bblo" ? (id === "clonidine" ? "Non recommandée avec la clonidine." : "Bradycardie, bloc AV et rebond : à éviter selon l'INESSS.") : si === "cyp3a4" ? (id === "carbamazepine" ? "Inducteur du CYP3A4 : une dose plus élevée peut être nécessaire." : "Inhibiteur du CYP3A4 : réduire la dose de moitié.") : t;
    const ks = NOTE.cases(id), l = D.regles.filter(r => ks.includes(r.si) && !(r.si === "aed" && r.sur[0] === "mph" && id === "acidevalproique")).map(r => maj1(r.sur.map(s => SUR[s] || s).join(" et ")) + " : " + min1(seul(r.si, r.si === "aed" && r.sur[0] === "gxr" ? (id === "acidevalproique" ? "Peut élever le taux d'acide valproïque." : "Taux de guanfacine réduit.") : r.texte)) + " (" + r.src.map(s => D.sources[s][0]).join(" ; ") + ")");
    return l.length ? l : ["Pas d'interaction traitée dans cette page : vérifier au besoin."];
  } });

  /* ------------------------------------------------------------ note collée */
  const coche = (nom, v) => { const i = form.querySelector('input[name="' + nom + '"][value="' + v + '"]'); if (i) i.checked = true; return !!i; };
  function lireNote() {
    const t = $("colle").value; if (!t.trim()) return $("colle").focus();
    form.querySelectorAll("input").forEach(i => { if (/checkbox|radio/.test(i.type)) i.checked = false; else i.value = ""; }); vider(); cochees.clear();
    const r = NOTE.lire(t), l = [], dire = (k, x) => l.push([x, r.ex[k] || ""]), ado = r.ans >= 13 && r.ans < 18; lecture = r;
    if (r.type) { coche("type", r.type); dire("type", "Visite : " + D.types.find(x => x[0] === r.type)[1]); }
    if (r.ans != null) { $("ans").value = r.ans; dire("ans", "Âge : " + r.ans + " ans"); }
    if (r.act.length) { actifs = r.act.map(x => ({ id: x.id, doses: Object.assign({}, x.doses) })); r.act.forEach(x => { delete x.lu; dire("act|" + x.id, "Traitement actuel : " + (M[x.id].nom + " " + posologie(x.doses)).trim()); }); }
    passes = r.passes.map(x => Object.assign({}, x, { effets: x.effets.slice() })); r.passes.forEach(x => dire("ess|" + x.id, "Essai antérieur : " + (M[x.id] ? M[x.id].nom : maj1(CLASSE[x.id])) + (x.manque ? ", manque d'effet" : x.ei ? ", effets secondaires" : "")));
    Object.keys(r.q).forEach(k => { if (coche("q_" + k, r.q[k])) dire("q|" + k, Q[k].lib + " : " + min1(Q[k].opts.find(o => o[0] === r.q[k])[1])); });
    r.d.forEach(k => { const x = D.inatt.concat(D.hyper, D.autresCrit).find(y => y[0] === k); if (coche("d", k)) dire("d|" + k, "Critère : " + min1(x[1])); });
    r.eff.forEach(k => { if (coche("eff", k)) dire("eff|" + k, D.effets.find(x => x[0] === k)[1]); });
    r.c.forEach(k => { if (coche("c", k)) dire("c|" + k, "Profil : " + D.court[k]); });
    Object.keys(r.nb).forEach(k => { $(k).value = r.nb[k]; }); if (r.nb.tas) dire("ta", "TA : " + r.nb.tas + "/" + r.nb.tad); ["fc", "poids", "poids0", "taille"].forEach(k => { if (r.nb[k] != null) dire(k, NOTE.NOMS[k] + " : " + fr(r.nb[k])); });
    Object.keys(r.ech).forEach(k => { $("ech-" + k).value = r.ech[k]; dire("ech|" + k, D.echelles.find(x => x[0] === k)[1] + " : " + r.ech[k]); }); if (r.fin) { $("t-fin").value = r.fin; dire("fin", "Effet jusque vers " + r.fin); }
    r.rx.forEach(m => { if (medic.ajouter(m.id, m.dose, true)) l.push([maj1(medic.nom(m)), ""]); }); medic.liste.forEach(m => NOTE.cases(m.id).forEach(k => { if (r.c.includes(k)) cochees.add(k); })); medic.peindre();
    COLLER.recu($("recu"), l, r.avis.concat(r.ans == null ? ["Âge non trouvé : à inscrire."] : [], ado && r.texte.HDV ? ["Adolescent : les habitudes de vie de votre note vont dans la section confidentielle."] : []));
    ecrireLignes(); afficher();
  }
  $("lire-note").addEventListener("click", lireNote);
  ecrireLignes();
  afficher();
})();
