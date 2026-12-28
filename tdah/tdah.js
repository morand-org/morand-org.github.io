/* Suivi du TDAH : lit la visite (âge, critères, questions, examen, profil), donne la conduite des réponses anormales, classe les
   options de médication à partir de donnees.js (produit par outils/tdah/page.py à partir de outils/tdah/data.py) et rédige une note à
   copier au dossier. Rien n'est transmis ni conservé. */
(() => {
  "use strict";
  const D = window.TDAH, form = document.getElementById("profil");
  if (!D || !form) return;
  const $ = id => document.getElementById(id);
  const sortie = $("sortie"), etat = $("etat"), sur = $("sur"), voir = $("voir"), compte = $("compte"), resultats = $("resultats");
  const ORDRE = ["urgence", "jour", "48h", "traiter", "note"], ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  const TYPES = Object.fromEntries(D.types), M = Object.fromEntries(D.meds.map(m => [m.id, m])), Q = Object.fromEntries(D.questions.map(q => [q.id, q]));
  const CLASSE = { mph: "méthylphénidate", amp: "amphétamine", atx: "atomoxétine", gxr: "guanfacine" };
  const stimulant = c => c === "mph" || c === "amp";

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  const fr = n => String(n).replace(".", ",");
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
  let impression = "", rv = "", toutOuvert = false, dernier = null;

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
  function ajuster(m, d, v) {
    const t = total(d), ks = MOM.filter(k => d[k]);
    if (v === t) return Object.assign({}, d);
    if ((D.repartition[m.id] || {})[v] && pareil(d, repartir(m, t))) return repartir(m, v);
    if (ks.length === 1) return prises(m).includes(v) ? { [ks[0]]: v } : null;
    for (const k of ks.slice().sort((a, b) => (d[a] - d[b]) * (v > t ? 1 : -1))) {
      const x = Math.round((d[k] + v - t) * 10) / 10;
      if (x === 0 || prises(m).includes(x)) { const n = Object.assign({}, d); if (x) n[k] = x; else delete n[k]; return n; }
    }
    return null;
  }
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
  function palierSuivant(m, v, p, avec) {
    const l = dosesPossibles(m, p, avec).filter(x => x > v);
    if (!l.length) return null;
    if (m.id === "atx") return paliersAtx(p) && !p.prof.has("foie") ? l[0] : null;
    const [bas, haut] = m.palier;
    return l.find(x => x - v >= bas - 1e-6 && x - v <= haut + 1e-6) || l.filter(x => x - v <= haut + 1e-6).pop() || l[0];
  }
  function palierPrecedent(m, v, p, avec) {
    const l = dosesPossibles(m, p, avec).filter(x => x < v);
    if (!l.length) return null;
    // Palier fixe (18 mg pour Concerta) : redescendre d'autant. Sinon, la dose juste en dessous.
    const fixe = m.palier[0] === m.palier[1] && m.id !== "atx" ? l.find(x => v - x <= m.palier[1] + 1e-6) : null;
    return fixe || l[l.length - 1];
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
      nb.textContent = txt;
      nb.classList.toggle("actif", !!txt && !/^0 /.test(txt));
    });
    return { type, age };
  }

  function lire({ type, age }) {
    const visible = i => !i.closest("[hidden]"), coches = nom => [...form.querySelectorAll('input[name="' + nom + '"]:checked')].filter(visible).map(i => i.value);
    const rep = {};
    form.querySelectorAll(".q[data-q]").forEach(q => { const i = q.querySelector("input:checked"); if (i && visible(i)) rep[q.dataset.q] = i.value; });
    const dsm = coches("d"), n = x => dsm.filter(d => d[0] === x && /^\w\d$/.test(d)).length, ech = {};
    D.echelles.forEach(([k]) => { const i = $("ech-" + k); if (visible(i) && i.value.trim()) ech[k] = i.value.trim(); });
    const vus = id => !$(id).closest("[hidden]"), acts = vus("l-act") ? actifs.filter(x => x.id).map(x => ({ id: x.id, doses: x.doses })) : [];
    // Le médicament visé par la prochaine étape : le premier, sauf choix contraire.
    const vise = acts.find(x => x.id === aAjuster) || acts[0], ans = nombre("ans");
    return { type, age, ans, dsm, inatt: n("i"), hyper: n("h"), seuil: age === "adulte" || (ans != null && ans >= 17) ? 5 : 6, ech, rep, eff: coches("eff"), prof: new Set(coches("c")),
      passes: vus("l-ess") ? passes.filter(x => x.id) : [], acts, act: vise ? vise.id : "", actDose: vise && total(vise.doses) || null, duree: valeur("duree"), avale: valeur("avale"), assur: valeur("assur"),
      tas: nombre("tas"), tad: nombre("tad"), fc: nombre("fc"), poids: nombre("poids"), poids0: nombre("poids0"), taille: nombre("taille") };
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
    const E = (cle, quoi) => l.push(Object.assign({ cle }, D.examen[cle], { quoi }));
    if (p.tas != null || p.tad != null) {
      const s = p.tas || 0, d = p.tad || 0, ta = "TA " + (p.tas != null ? p.tas : "?") + "/" + (p.tad != null ? p.tad : "?");
      const petit = p.age === "enfant" && p.ans !== 12;
      if (s >= 180 || d >= 110) E("ta_sev", ta);
      else if (!jeune && (s >= 140 || d >= 90)) E("ta_adulte", ta);
      else if (jeune && !petit && (s > 130 || d > 85)) E("ta_ado", ta);
      else if (petit && (s > 120 || d > 80)) E("ta_enfant", ta);
      else if (p.acts.some(a => a.id === "gxr") && p.tas != null && s < 90) E("ta_basse", ta);
    }
    if (p.fc != null) {
      const [bas, haut] = p.age === "enfant" ? [60, 120] : [50, 100];
      if (p.fc > haut) E("fc_haute", "FC " + p.fc + "/min");
      else if (p.fc < bas) E("fc_basse", "FC " + p.fc + "/min");
    }
    if (p.poids != null && p.poids0 != null && (jeune ? p.poids < p.poids0 : p.poids <= p.poids0 * .95)) E("poids", "Poids : " + fr(p.poids0) + " à " + fr(p.poids) + " kg");
    return l.sort((a, b) => ORDRE.indexOf(a.niveau) - ORDRE.indexOf(b.niveau));
  }
  // Situations qui passent avant tout ajustement de dose.
  const arret = (p, cond) => cond.some(c => c.niveau === "urgence" || c.niveau === "jour") || p.eff.includes("pri") || p.eff.includes("ict");
  // Ce qui empêche de monter la dose, à régler d'abord.
  function freins(p, cond) {
    const l = [], examen = cond.some(c => c.cle), g = p.act === "gxr", a = k => cond.some(c => c.cle === k);
    if (examen && !g && ["ta_adulte", "ta_ado", "ta_enfant", "fc_haute"].some(a)) l.push("TA ou FC élevée");
    if (g && ["ta_basse", "fc_basse"].some(a)) l.push("TA ou FC basse");
    if (p.rep.obs === "oubli") l.push("oublis");
    if (p.rep.app === "perte" || a("poids")) l.push("perte de poids");
    if (p.rep.hum === "plat") l.push("émoussement");
    if (p.rep.hum === "trist") l.push("tristesse ou anxiété");
    if (p.rep.tic === "oui" && stimulant(M[p.act].classe)) l.push("tics nouveaux ou accrus");
    if (p.rep.cons === "prob") l.push("consommation problématique");
    if (p.rep.det === "oui") l.push("détournement soupçonné");
    return l;
  }
  // Rien ne se commence avant d'avoir réglé ces situations.
  const attendre = cond => cond.some(c => c.niveau === "urgence" || c.niveau === "jour" || /^Mort subite/.test(c.quoi) || (c.cle && c.niveau === "48h"));

  /* ------------------------------------------------------------ options de médication */
  function options(p) {
    const prof = new Set(p.prof), echecs = {};
    if (p.rep.psy === "oui") prof.add("psych");
    if (p.rep.cons === "prob") prof.add("tus");
    if (p.rep.gros === "oui") prof.add("gross");
    if (p.rep.tic === "oui") prof.add("tics");
    if (p.rep.som === "ins") prof.add("insom");
    if (p.rep.obs === "oubli") prof.add("inobs");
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
    }).sort((a, b) => b.pts - a.pts || a.intention - b.intention || a.m.nom.localeCompare(b.m.nom, "fr"));
  }

  /* ------------------------------------------------------------ prochaine étape (ajustement et suivi) */
  function etape(p, cond, opts) {
    if (!p.act || p.actDose == null || p.type === "eval") return null;
    const m = M[p.act], ligne = p.acts.find(a => a.id === p.act), avec = p.acts.filter(a => a !== ligne), v = p.actDose, rep = p.rep.rep, lim = p.rep.ei === "lim", max = plafond(m, p, avec);
    const D1 = x => { const d = x == null ? null : ajuster(m, ligne.doses, x); return d ? { doses: d, t: posologie(d) } : null; }, up = D1(palierSuivant(m, v, p, avec)), down = D1(palierPrecedent(m, v, p, avec));
    const E = (titre, texte, src, dose, verbe) => ({ titre, texte, src, dose, verbe, m }), hausse = palierSuivant(m, v, p, avec) != null;
    const combi = max < maxDose(m, p) - 1e-6 || (avec.length && m.id === "gxr"), plaf = combi ? fr(Math.round(max * 10) / 10) + " mg/j avec les autres médicaments" : m.maxTxt[p.age];
    const retrait = p.acts.some(a => a.id === "gxr") ? " Ne pas cesser la guanfacine d'un coup." : "";
    if (arret(p, cond)) return E("Régler l'urgence d'abord", "Aucun changement de dose à la hausse avant l'évaluation indiquée plus haut." + retrait, ["ld"]);
    const exclu = opts.find(o => o.m.id === m.id).exclu.filter(x => !x.avale);
    if (exclu.length) return E("Revoir le traitement actuel", m.nom + " est à éviter chez ce patient. " + exclu.map(x => x.t).join(" ") + (m.id === "gxr" ? " Réduire de 1 mg au plus aux 3 à 7 jours." : ""), exclu.flatMap(x => x.src).filter((x, i, l) => l.indexOf(x) === i));
    if (v > max + 1e-6) return E("Dose au-delà du maximum", "Maximum pour l'âge : " + plaf + ". Revenir sous ce seuil ou demander un avis spécialisé.", ["tab", "ld"], down, "Réduire à");
    if (lim && (rep === "part" || rep === "nul" || rep === "perdu")) return E("Changer d'agent", "Réponse insuffisante et effets limitants : " + (stimulant(m.classe) ? "essayer l'autre classe de stimulants ou une autre libération." : "revoir les options plus bas.") + retrait, ["ld"], down, "En attendant, réduire à");
    if (lim) return E("Réduire la dose", "Bonne réponse, mais effets limitants : revenir au palier précédent, changer l'heure de prise ou la libération.", ["ld"], down, "Réduire à");
    if (rep === "part" || rep === "nul" || rep === "perdu") {
      const fr1 = freins(p, cond);
      if (fr1.length) return E("Attendre avant d'augmenter", "À régler d'abord : " + fr1.join(", ") + ". Voir la conduite plus haut." + retrait, ["ld"]);
      if (rep === "perdu") return E("Chercher la cause avant d'augmenter", "Observance, sommeil, humeur, consommation, stresseur, changement de générique. Si rien n'explique la perte d'effet, monter d'un palier.", ["ld"], up, "Si rien ne l'explique, monter à");
      if (hausse) return E("Monter au palier suivant", "Paliers : " + m.palierTxt + ". Maximum : " + plaf + "." + (m.id === "atx" ? " Juger l'effet complet après 6 à 8 semaines." : ""), ["tab", "ld"], up, "Monter à");
      if (m.id === "atx" && !paliersAtx(p)) return E("Entrer le poids", "Le palier de l'atomoxétine dépend du poids.", ["m_atx"]);
      if (combi && v < maxDose(m, p) - 1e-6) return E("Maximum atteint avec l'association", "Pour " + m.nom + " : " + plaf + ". Réduire l'autre médicament avant d'augmenter celui-ci, ou revoir l'association." + retrait, ["tab", "ld"]);
      return E("Dose maximale atteinte", stimulant(m.classe) ? "Revoir le diagnostic, l'observance et les comorbidités, puis essayer l'autre classe de stimulants. Après les deux classes : atomoxétine, ou guanfacine en appoint (6 à 17 ans)."
        : "Revoir le diagnostic, l'observance et les comorbidités, puis changer d'agent. Avis spécialisé si les symptômes persistent.", ["ld", "inesss"]);
    }
    if (rep === "bon") return E("Garder la même dose", "La dose est optimale quand un palier de plus n'apporte rien. Revoir le besoin du traitement chaque année.", ["ld", "inesss"], D1(v), "Poursuivre");
    return null;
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
    s.append(el("span", "ti", m.nom), el("span", "meta", maj1(m.dci) + " · " + m.h));
    const premier = o.exclu[0] || o.pour[0];
    if (o.exclu.length) s.append(el("span", "motif non", o.exclu[0].t));
    else if (premier) s.append(el("span", "motif", "+ " + premier.t));
    if (!o.exclu.length && (o.contre.length || o.prud.length)) s.append(el("span", "motif prud", (o.contre[0] ? "- " + o.contre[0].t : "Prudence : " + o.prud[0].t)));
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
    const actif = document.activeElement, garde = actif && sortie.contains(actif) ? (actif.id ? "#" + actif.id : ["med", "imp", "rv", "id", "etape", "retirer", "poursuivre", "cesser", "vise"].map(k => actif.dataset[k] != null ? "[data-" + k + '="' + actif.dataset[k] + '"]' : "").join("")) : "";
    const haut = resultats.scrollTop;
    sortie.textContent = "";
    dernier = null;
    if (p.age === "petit") {
      sur.textContent = "Moins de 6 ans";
      const b = bloc("petit", "Avant 6 ans"), ul = el("ul", "alertes");
      D.petit.forEach(([t, x, src]) => ul.append(carte("", t, x, src)));
      b.append(ul); sortie.append(b); etat.textContent = "Avant 6 ans : mesures psychosociales d'abord.";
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
    dernier = { p, cond, opts, et, listeA };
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
      c.append(sources(et.src)); b.append(c); sortie.append(b);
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

    const nb = el("section", "bloc note-bloc"), ta = el("textarea", "note-texte"), c2 = el("button", "copier", "Copier la note");
    ta.id = "note-texte"; ta.readOnly = true; ta.setAttribute("aria-label", "Note au dossier");
    c2.type = "button"; c2.id = "copier-bas";
    nb.append(el("h3", null, "Note au dossier"), el("p", "sous-t", "Impression"), pilules("imp", D.impression[p.type], impression, "Impression"), el("p", "sous-t", "Prochain rendez-vous"), pilules("rv", D.rv, rv, "Prochain rendez-vous"), ta, c2);
    sortie.append(nb);
    majNote();
    if (garde) { const n = sortie.querySelector(garde); if (n) n.focus({ preventScroll: true }); }
    resultats.scrollTop = haut;
    etat.textContent = "Bilan mis à jour : " + (cond.length + effets.length) + " conduite" + (cond.length + effets.length > 1 ? "s" : "") + ".";
    majBarre(dernier);
  }

  /* ------------------------------------------------------------ note au dossier */
  function note({ p, cond, listeA }) {
    const L = [], qui = p.ans != null ? p.ans + " ans" : { enfant: "6 à 12 ans", ado: "13 à 17 ans", adulte: "adulte" }[p.age], phrase = l => maj1(l.join(", ")) + ".";
    L.push({ eval: "Évaluation TDAH", ajust: "Suivi TDAH, ajustement", suivi: "Suivi TDAH" }[p.type] + " : " + qui + ".");
    if (p.type === "eval" && p.dsm.length) {
      const c = criteres(p);
      L.push("DSM-5 : inattention " + p.inatt + "/9, hyperactivité-impulsivité " + p.hyper + "/9" + (c.autres.length ? ", " + c.autres.map(x => x[1]).join(", ") : "") + ".");
    }
    const ech = D.echelles.filter(([k]) => p.ech[k]).map(([k, t]) => t + " " + p.ech[k]);
    if (ech.length) L.push("Échelles : " + ech.join(", ") + ".");
    const prof = Object.keys(D.court).filter(k => p.prof.has(k)).map(k => D.court[k]);
    if (prof.length) L.push("ATCD et profil : " + prof.join(", ") + ".");
    const es = p.passes.map(x => {
      const nom = x.id === "autre" ? (x.nom || "").trim() || "autre médicament" : M[x.id] ? M[x.id].nom : CLASSE[x.id], f = D.essaisEffets.filter(y => x.effets.includes(y[0])).map(y => y[2]);
      const res = [x.bon ? "efficace" : "", x.manque ? "manque d'effet" : "", x.ei ? "effets secondaires" + (f.length ? " (" + f.join(", ") + ")" : "") : ""].filter(Boolean).join(", ");
      return nom + (x.dose ? " " + fr(x.dose) + " mg/j" : "") + (res ? " : " + res : "");
    });
    if (es.length) L.push("Essais antérieurs : " + es.join(" ; ") + ".");
    if (p.acts.length) L.push("Tx actuel : " + p.acts.map(a => (M[a.id].nom + " " + posologie(a.doses)).trim()).join(" ; ") + ".");
    const rep = D.questions.filter(q => p.rep[q.id]).map(q => q.opts.find(o => o[0] === p.rep[q.id])[2]).filter(Boolean).concat(D.effets.filter(x => p.eff.includes(x[0])).map(x => x[2]));
    if (rep.length) L.push(phrase(rep));
    const e = [];
    if (p.tas != null || p.tad != null) e.push("TA " + (p.tas != null ? p.tas : "?") + "/" + (p.tad != null ? p.tad : "?"));
    if (p.fc != null) e.push("FC " + p.fc);
    if (p.poids != null) e.push("poids " + fr(p.poids) + " kg" + (p.poids0 != null ? " (" + (p.poids - p.poids0 >= 0 ? "+" : "-") + fr(Math.abs(Math.round((p.poids - p.poids0) * 10) / 10)) + " kg)" : ""));
    if (p.taille != null) e.push("taille " + fr(p.taille) + " cm");
    if (p.poids != null && p.taille != null) e.push("IMC " + fr(Math.round(p.poids / (p.taille / 100) ** 2 * 10) / 10));
    if (e.length) L.push(phrase(e));
    const fait = listeA.filter(i => faits.has(i[0]) && !/^rv_/.test(i[0])).map(i => i[5]);
    if (fait.length) L.push("Fait : " + fait.join(", ") + ".");
    if (impression) {
      const c = criteres(p), t = D.impression[p.type].find(x => x[0] === impression)[1];
      L.push("Impression : " + (p.type === "eval" ? { conf: "TDAH" + (c.pres ? ", présentation " + c.pres : ""), prob: "TDAH probable, évaluation à compléter", non: "TDAH non retenu" }[impression] : "TDAH " + t.toLowerCase()) + ".");
    }
    const suite = plan.map(l => action(l, p)[1]).concat(p.acts.filter(a => cesses.has(a.id)).map(a => (a.id === "gxr" ? "cesser graduellement " : "cesser ") + M[a.id].nom));
    if (rv) suite.push("RV " + rv);
    else if (faits.has("rv_e") && p.type !== "suivi") suite.push("RV 2 à 4 sem");
    if (suite.length) L.push("Plan : " + suite.join(" ; ") + ".");
    return L.join("\n");
  }
  function majNote() {
    const ta = $("note-texte");
    if (!ta || !dernier) return;
    ta.value = note(dernier);
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + 4 + "px";
  }
  function copierNote(bouton) {
    if (!dernier) return;
    const texte = note(dernier), lib = bouton.textContent;
    const ok = () => { bouton.textContent = "Note copiée ✓"; etat.textContent = "Note copiée dans le presse-papiers."; setTimeout(() => { bouton.textContent = lib; }, 2200); };
    const repli = () => {
      const ta = $("note-texte");
      if (!ta) return;
      ta.focus(); ta.select();
      let reussi = false;
      try { reussi = document.execCommand("copy"); } catch (e) { reussi = false; }
      if (reussi) ok(); else { bouton.textContent = "Sélectionnez la note"; etat.textContent = "Copie impossible : la note est sélectionnée plus bas."; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, repli); else repli();
  }

  /* ------------------------------------------------------------ gestes */
  sortie.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b || !dernier) return;
    const p = dernier.p;
    if (b.id === "copier" || b.id === "copier-bas") return copierNote(b);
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
      if (plan.some(l => l.id === id && pareil(l.doses, d))) oter(id); else mettre(id, Object.assign({}, d));
    } else if (b.dataset.poursuivre) mettre(b.dataset.poursuivre, Object.assign({}, actuel(b.dataset.poursuivre).doses));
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
    if (!t.dataset.id) return;
    if (t.checked) faits.add(t.dataset.id); else faits.delete(t.dataset.id);
    t.closest(".item").classList.toggle("fait", t.checked);
    majNote(); majBarre(dernier);
  });
  sortie.addEventListener("toggle", e => {
    const d = e.target;
    if (!d.dataset || !d.dataset.cle || !d.isConnected) return;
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
    if (e.target.closest("#normal")) {
      form.querySelectorAll(".q[data-q]").forEach(q => { if (!q.hidden && !q.querySelector("input:checked")) q.querySelector("input").checked = true; });
      afficher();
    }
  });
  // Les champs à taper sont suivis par « input » : les relire au « change » referait le bilan pendant le clic qui suit, et le clic serait perdu.
  const tape = i => i.type === "number" || i.type === "text";
  form.addEventListener("change", e => { if (tape(e.target)) return; if (majLigne(e.target)) ecrireLignes(); afficher(e.target); });
  form.addEventListener("input", e => { if (!tape(e.target)) return; majLigne(e.target); afficher(e.target); });
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("reset", () => setTimeout(() => {
    form.querySelectorAll(".info-i").forEach(b => { b.setAttribute("aria-expanded", "false"); b.nextElementSibling.hidden = true; });
    faits.clear(); ouverts.clear(); plan = []; cesses.clear(); actifs = [{ id: "", doses: {} }]; passes = []; aAjuster = ""; impression = rv = ""; toutOuvert = false;
    ecrireLignes();
    afficher();
  }, 0));
  ecrireLignes();
  afficher();
})();
