/* Outil d'aide à la décision : top 5 des traitements de fond d'un trouble anxieux (sans dépression) selon le profil du patient
   (tableau 2026) et ses essais antérieurs; agents d'usage ciblé et benzodiazépines à part.
   Données : donnees.js (généré par outils/anxiete/choix.py). Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const D = window.ANX;
  const form = document.getElementById("profil");
  if (!D || !form || !window.Moteur) return;

  const E = D.essais;
  const M = window.Moteur.creer(D, form, E.lignes);   // échelle fine, précisions, importance, raisons dépliables
  const sortie = document.getElementById("sortie"), etat = document.getElementById("etat");
  const voir = document.getElementById("voir"), compte = document.getElementById("compte"), resultats = document.getElementById("resultats");
  const listeEssais = document.getElementById("liste-essais"), ajouter = document.getElementById("ajouter-essai");
  const LIGNES = Object.fromEntries([...D.lignes, ...E.lignes].map(l => [l.id, l]));
  const MOL = Object.fromEntries(window.MARQUES.molecules(D.molecules).map(m => [m.id, m]));
  const AUTRES = Object.fromEntries(window.MARQUES.molecules(E.autres).map(a => [a.id, a]));
  const EFFETS = Object.fromEntries(E.effets.map(x => [x.id, x]));
  const TROUBLES = D.troubles.map(t => t.id), NOM_TROUBLE = Object.fromEntries(D.troubles.map(t => [t.id, t.nom]));
  const ORDRE = D.molecules.map(m => m.id);
  const EXCLUSIFS = { moins18: "plus65", plus65: "moins18" };
  const ISSUES = [["inefficace", "Inefficace"], ["partielle", "Réponse partielle"], ["effets", "Effets indésirables"], ["bonne", "Bonne réponse"]];
  const BLOCS = [["ad", "Antidépresseurs"], ["anx", "Autres anxiolytiques"], ["situ", "Usage ciblé"], ["bzd", "Benzodiazépines"]];

  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte !== undefined) e.textContent = window.MARQUES.nommer(texte);
    return e;
  }
  const signe = p => window.Moteur.nombre(p);
  const ROMAINS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV"];
  const romain = n => ROMAINS[n] || String(n);
  const voirTop = document.getElementById("voir-top");
  const groupes = [...form.querySelectorAll("fieldset.grp:not(.essais)")], nbEssais = form.querySelector(".essais .nb");
  const points = p => signe(p) + (Math.abs(p) > 1 ? " points" : " point");
  const cochees = () => [...form.querySelectorAll('input[name="c"]:checked')].map(i => i.value);
  const nomMol = id => (MOL[id] || AUTRES[id]).dci;
  const famille = id => (MOL[id] || AUTRES[id]).famille;
  const minuscule = t => (t.length > 1 && t[1] === t[1].toLowerCase() ? t[0].toLowerCase() + t.slice(1) : t);
  const pousser = (o, k, v) => { (o[k] = o[k] || []).push(v); };
  const cote = (ligne, id) => ((LIGNES[ligne] && LIGNES[ligne].c[id]) || {}).cote || "";
  const favorable = (ligne, id) => cote(ligne, id) === "O" || cote(ligne, id) === "OO";
  const liste = noms => (noms.length > 1 ? noms.slice(0, -1).join(", ") + " et " + noms[noms.length - 1] : noms.join(""));

  /* ---------------------------------------------------------------- essais antérieurs : saisie */
  let nEssais = 0;
  const issueDe = b => (b.querySelector(".e-issue input:checked") || {}).value || "";

  function blocEssai() {
    const n = ++nEssais, b = el("div", "essai");
    const tete = el("div", "essai-tete"), titre = el("b", "essai-titre", "Essai antérieur");
    const retirer = el("button", "retirer", "Retirer");
    retirer.type = "button";
    retirer.addEventListener("click", () => { b.remove(); numeroter(); maj(); ajouter.focus(); });
    tete.append(titre, retirer);

    const champ = el("label", "champ");
    const sel = el("select", "e-mol");
    sel.append(new Option("— choisir la molécule —", ""));
    for (const [t, l] of [...BLOCS.map(([b, t]) => [t, D.molecules.filter(m => m.bloc === b)]), ["Autres", E.autres]]) {
      const g = document.createElement("optgroup"); g.label = t;
      l.forEach(m => g.append(new Option(m.dci, m.id)));
      sel.append(g);
    }
    champ.append(el("span", "champ-lib", "Molécule"), sel);

    const issue = el("fieldset", "e-issue");
    issue.append(el("legend", null, "Issue"));
    ISSUES.forEach(([v, t]) => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "radio"; i.name = "issue-" + n; i.value = v; l.append(i, el("span", null, t)); issue.append(l); });

    const adeq = el("label", "e-adeq"), ca = document.createElement("input");
    ca.type = "checkbox"; ca.checked = true; ca.className = "e-adequat";
    adeq.append(ca, el("span", null, "Dose et durée adéquates (dose efficace pendant au moins 6 à 8 semaines; TOC : 12 semaines)"));
    adeq.hidden = true;

    const effets = el("fieldset", "e-effets");
    effets.append(el("legend", null, "Effets indésirables"));
    E.effets.forEach(x => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "checkbox"; i.value = x.id; i.className = "e-effet"; l.append(i, el("span", null, x.libelle)); effets.append(l); });
    effets.hidden = true;

    b.addEventListener("change", () => { const v = issueDe(b); adeq.hidden = !(v === "inefficace" || v === "partielle"); effets.hidden = v !== "effets"; });
    b.append(tete, champ, issue, adeq, effets);
    return b;
  }
  function numeroter() {
    [...listeEssais.querySelectorAll(".essai")].forEach((b, k) => {
      b.querySelector(".essai-titre").textContent = "Essai antérieur " + (k + 1);
      b.querySelector(".retirer").setAttribute("aria-label", "Retirer l'essai antérieur " + (k + 1));
    });
  }
  const lireEssais = () => [...listeEssais.querySelectorAll(".essai")].map(b => ({
    mol: b.querySelector(".e-mol").value, issue: issueDe(b), adequat: b.querySelector(".e-adequat").checked,
    effets: [...b.querySelectorAll(".e-effet:checked")].map(i => i.value) })).filter(e => e.mol && e.issue);

  /* ---------------------------------------------------------------- essais antérieurs : ce qu'ils changent */
  function analyser(essais) {
    const A = { exclu: {}, bonus: {}, notes: {}, derives: {}, echecs: new Set(), partielle: [], messages: [], alertes: [] };
    essais.forEach((e, k) => {
      const nom = nomMol(e.mol), fam = famille(e.mol);
      if (e.issue === "inefficace" || e.issue === "partielle") {
        if (!e.adequat) {
          A.messages.push("Essai de " + minuscule(nom) + " non concluant (dose ou durée insuffisante) : optimiser la dose et la durée avant de conclure à un échec.");
          pousser(A.notes, e.mol, "Essai antérieur non concluant (dose ou durée insuffisante) : peut être repris à dose efficace.");
          return;
        }
        if (!E.nonFond.includes(fam)) A.echecs.add(AUTRES[e.mol] ? e.mol + "#" + k : e.mol);   // « Autre », « imipramine » : un échec par essai
        if (e.issue === "inefficace") pousser(A.exclu, e.mol, "inefficace lors d'un essai antérieur à dose et durée adéquates");
        else {
          pousser(A.notes, e.mol, "Réponse partielle lors d'un essai antérieur : si c'est le traitement actuel, optimiser la dose ou potentialiser plutôt que le reprendre seul.");
          if (fam === "ISRS" || fam === "IRSN") A.partielle.push(minuscule(nom));
        }
      } else if (e.issue === "effets") {
        const libs = e.effets.map(x => EFFETS[x].libelle);
        pousser(A.exclu, e.mol, "mal toléré lors d'un essai antérieur" + (libs.length ? " (" + libs.join(", ") + ")" : ""));
        for (const x of e.effets) {
          const ef = EFFETS[x];
          if (ef.ligne) pousser(A.derives, ef.ligne, ef.libelle + " sous " + minuscule(nom));
          if (x === "virage") A.alertes.push("Virage hypomaniaque ou maniaque sous " + minuscule(nom) + " : évaluer un trouble bipolaire. Dans le trouble bipolaire, un antidépresseur en monothérapie est à éviter (CANMAT et ISBD 2018).");
        }
      } else if (e.issue === "bonne") {
        if (MOL[e.mol]) A.bonus[e.mol] = 2;
        else A.messages.push("Bonne réponse antérieure à " + minuscule(nom) + " (hors tableau) : peut être reprise; cette molécule ne figure pas dans le classement.");
      }
    });
    A.nEchecs = A.echecs.size;
    A.horsTableau = essais.some(e => AUTRES[e.mol] && e.issue !== "bonne");
    return A;
  }

  /* ---------------------------------------------------------------- pointage */
  function evaluer(m, ids, A, origine) {
    const P = M.pointer(m, ids, id => LIGNES[id].libelle + (origine[id] ? " (" + origine[id] + ")" : ""), m.ignorer);
    const r = { m, pts: P.pts, nX: P.nX, nOO: P.nOO, pour: P.pour, contre: P.contre, ecart: P.ecart,
      ecartTrouble: P.ecartIds.some(id => TROUBLES.includes(id)), notes: new Set([...m.renvois, ...P.renvois]), notesEssai: A.notes[m.id] || [] };
    if (A.exclu[m.id]) r.ecart.push(...A.exclu[m.id]);
    if (A.bonus[m.id]) { r.pts += A.bonus[m.id]; r.pour.push({ cote: "essai", lib: "bonne réponse lors d'un essai antérieur", p: A.bonus[m.id] }); }
    r.pour.sort((a, b) => b.p - a.p);
    return r;
  }
  const egal = (a, b) => a.pts === b.pts && a.nX === b.nX && a.nOO === b.nOO;
  const comparer = (a, b) => (b.pts - a.pts) || (a.nX - b.nX) || (b.nOO - a.nOO) || (ORDRE.indexOf(a.m.id) - ORDRE.indexOf(b.m.id));
  function classer(l) {
    l.sort(comparer);
    l.forEach((r, k) => { r.rang = k && egal(r, l[k - 1]) ? l[k - 1].rang : k + 1; });
    l.forEach((r, k) => { r.exaequo = (k > 0 && egal(r, l[k - 1])) || (k < l.length - 1 && egal(r, l[k + 1])); });
    return l;
  }

  const raison = x => M.raison(x, x.cote === "essai");

  /* Rang de la molécule pour chaque trouble coché (OO : 1re intention, O : 2e intention). */
  function intentions(m, troubles) {
    if (m.section === "cible") return "";
    const RANG = { OO: "1re intention", O: "2e intention", X: "non recommandé", XX: "à éviter", "": "3e intention ou données insuffisantes" };
    return troubles.map(t => NOM_TROUBLE[t] + " : " + RANG[cote(t, m.id)] + (m.section === "bzd" && favorable(t, m.id) ? " (court terme)" : "")).join(" · ");
  }

  /* Fiche d'une molécule : raisons, posologie, ajustements, mises en garde, lien vers le guide. */
  function carte(r, ids, troubles, avecRang) {
    const m = r.m, f = m.fiche;
    const a = el("article", "carte");
    const tete = el("div", "tete-carte");
    if (avecRang) {
      const rg = el("span", "rang", romain(r.rang) + ".");
      rg.title = r.exaequo ? "Rang " + r.rang + " (ex æquo)" : "Rang " + r.rang;
      tete.append(rg);
    }
    const nom = el("div", "nom"), h3 = el("h3");
    h3.append(m.dci);
    if (avecRang && r.exaequo) h3.append(" ", el("span", "eq", "ex æquo"));
    nom.append(h3); if (m.marque) nom.append(el("span", "mq", m.marque));
    const pt = el("span", "pts" + (r.pts > 0 ? " plus" : r.pts < 0 ? " moins" : ""), signe(r.pts));
    pt.append(el("small", null, Math.abs(r.pts) > 1 ? " points" : " point"));
    tete.append(nom, pt);
    // Jauge : le pointage comparé à celui de la première molécule (référence r.ref).
    const jauge = el("div", "jauge"), barre = el("span");
    jauge.setAttribute("aria-hidden", "true");
    barre.style.width = (r.pts > 0 ? Math.max(4, Math.round(100 * r.pts / Math.max(1, r.ref || r.pts))) : 0) + "%";
    jauge.append(barre);
    a.append(tete, jauge);

    const corps = el("div", "corps");
    const info = el("p", "info");
    info.append(el("b", null, f.classe), " · " + m.blocNom + " · RAMQ : inscrit");
    const it = intentions(m, troubles);
    if (it) info.append(" · " + it);
    corps.append(info);
    if (m.note) corps.append(el("p", "note-r", m.note));
    r.notesEssai.forEach(t => corps.append(el("p", "note-essai", t)));

    if (r.pour.length || r.contre.length) {
      const d = el("div", "raisons");
      if (r.pour.length) {
        d.append(el("p", "st", "Pour ce patient"));
        const u = el("ul", "pour"); r.pour.forEach(x => u.append(raison(x))); d.append(u);
      }
      if (r.contre.length) {
        d.append(el("p", "st", "À surveiller"));
        const u = el("ul", "contre"); r.contre.forEach(x => u.append(raison(x))); d.append(u);
      }
      corps.append(d);
    } else {
      corps.append(el("p", "neutre", "Ni avantage ni désavantage particulier pour les caractéristiques cochées."));
    }

    const dl = el("dl", "poso");
    for (const [t, v] of [["Dose de départ", f.depart], ["Augmentation", f.titration], ["Dose habituelle", f.habituelle], ["Dose maximale", f.max]]) {
      dl.append(el("dt", null, t), el("dd", null, v));
    }
    corps.append(dl);

    const ajust = M.ajustements(m, ids);
    if (ajust.length) {
      corps.append(el("p", "st", "Ajustements pour ce patient"));
      const u = el("ul", "ajust"); ajust.forEach(t => u.append(el("li", null, t))); corps.append(u);
    }
    corps.append(el("p", "prise", "Administration : " + f.prise));

    const notes = [...r.notes].filter(x => D.renvois[x]).sort();
    if (notes.length) {
      const u = el("ul", "notes");
      notes.forEach(x => { const li = el("li"); li.append(el("b", null, x), " " + D.renvois[x]); u.append(li); });
      corps.append(u);
    }

    const det = el("details");
    det.append(el("summary", null, "Contre-indications, interactions, surveillance, arrêt et couverture"));
    for (const [t, v] of [["Présentations", f.formes], ["Indications au Canada", f.indications], ["Contre-indications et interactions", f.ci],
      ["Effets et surveillance", f.surveillance], ["Arrêt", f.arret], ["Couverture RAMQ", f.ramq]]) {
      const p = el("p"); p.append(el("b", null, t + " : "), v); det.append(p);
    }
    corps.append(det);

    const lien = el("a", "fiche", "Fiche complète dans le guide PDF" + (m.page ? " (p. " + m.page + ")" : ""));
    lien.href = D.pdf + (m.page ? "#page=" + m.page : "");
    lien.type = "application/pdf";
    corps.append(lien);
    a.append(corps);
    return a;
  }

  function sectionRestreinte(titre, intro, l, ids, troubles) {
    const s = el("section", "section-r");
    s.append(el("h3", null, titre), el("p", "intro-r", intro));
    const ref = Math.max(1, ...l.map(r => r.pts));
    classer(l).forEach(r => { r.ref = ref; s.append(carte(r, ids, troubles, false)); });
    return s;
  }

  /* Bilan des essais antérieurs, au-dessus du classement. */
  function bilanEssais(A, essais, ajoutees) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "Essais antérieurs (" + essais.length + ")"));
    A.alertes.forEach(t => s.append(el("p", "alerte", t)));
    const u = el("ul");
    if (A.partielle.length) u.append(el("li", null, "Réponse partielle à " + liste(A.partielle) + " : optimiser la dose, puis envisager une potentialisation; la ligne « potentialisation » est appliquée et l'aripiprazole est affiché."));
    if (A.nEchecs >= 2) u.append(el("li", null, A.nEchecs + " échecs de traitement de fond à dose et durée adéquates : revoir le diagnostic, l'observance et les comorbidités (alcool, substances), associer une psychothérapie, puis potentialiser ou changer de classe. TOC : clomipramine ou potentialisation par aripiprazole ou rispéridone (CANMAT/ICOCS 2025)."));
    for (const id of ajoutees) if (A.derives[id]) u.append(el("li", null, A.derives[id].join("; ") + " → ligne « " + LIGNES[id].libelle + " » appliquée."));
    Object.keys(A.bonus).forEach(id => u.append(el("li", null, "Bonne réponse antérieure à " + minuscule(nomMol(id)) + " : +2 points.")));
    A.messages.forEach(t => u.append(el("li", null, t)));
    if (A.horsTableau) u.append(el("li", null, "Molécules hors tableau : elles comptent dans le nombre d'échecs et leurs effets indésirables appliquent les lignes correspondantes, sans autre effet sur le classement."));
    if (u.children.length) s.append(u);
    return s;
  }

  /* Écartées : regroupées quand les raisons sont les mêmes (p. ex. les six benzodiazépines dans le TSPT). */
  function sectionEcartees(l) {
    const s = el("section", "ecartees");
    s.append(el("h3", null, "Écartées (cote XX ou essai antérieur)"));
    const u = el("ul"), groupes = new Map();
    l.forEach(r => { const k = r.ecart.join("; "); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(r.m.dci); });
    groupes.forEach((noms, raisons) => { const li = el("li"); li.append(el("b", null, noms.join(", ")), " — " + raisons); u.append(li); });
    s.append(u);
    return s;
  }

  function maj() {
    const ids = cochees(), essais = lireEssais();
    const parties = [];
    if (ids.length) parties.push(ids.length + (ids.length > 1 ? " caractéristiques" : " caractéristique"));
    if (essais.length) parties.push(essais.length + (essais.length > 1 ? " essais" : " essai"));
    compte.textContent = parties.join(" · ");
    voirTop.textContent = "";
    groupes.forEach(g => { const k = g.querySelectorAll('input[name="c"]:checked').length, nb = g.querySelector(".nb");
      nb.textContent = k ? k + (k > 1 ? " cochées" : " cochée") : ""; nb.classList.toggle("actif", k > 0); });
    nbEssais.textContent = essais.length ? essais.length + (essais.length > 1 ? " essais" : " essai") : "facultatif";
    nbEssais.classList.toggle("actif", essais.length > 0);
    sortie.replaceChildren();
    const troubles = TROUBLES.filter(t => ids.includes(t));
    if (!troubles.length) {
      sortie.append(el("p", "vide", ids.length || essais.length
        ? "Cochez aussi le trouble anxieux du patient (section I) : le classement en dépend."
        : "Cochez le trouble anxieux du patient (section I) pour obtenir le classement."));
      etat.textContent = "";
      afficherBouton();
      return;
    }

    // Lignes ajoutées par les essais : effets indésirables rapportés, et « potentialisation » après une réponse partielle ou 2 échecs.
    const A = analyser(essais), origine = {};
    const ajoutees = Object.keys(A.derives).filter(id => !ids.includes(id));
    ajoutees.forEach(id => { origine[id] = "d'après les essais : " + A.derives[id].join("; "); });
    if ((A.partielle.length || A.nEchecs >= 2) && !ids.includes("potentialisation")) {
      ajoutees.push("potentialisation");
      origine.potentialisation = "d'après les essais : " + (A.partielle.length ? "réponse partielle" : A.nEchecs + " échecs");
    }
    const eff = [...ids, ...ajoutees];

    const ret = el("p", "retenues");
    ret.append(el("b", null, "Caractéristiques retenues (" + eff.length + ") : "),
      eff.map(id => LIGNES[id].libelle + M.detail(id) + (origine[id] ? " (d'après les essais)" : "")).join(" · "));
    sortie.append(ret);
    if (essais.length) sortie.append(bilanEssais(A, essais, ajoutees));

    // Agents ciblés : selon leur ligne; benzodiazépines : si un trouble coché ou le soulagement rapide leur est favorable.
    const admissible = m => {
      if (m.section === "principal") return true;
      if (A.bonus[m.id]) return true;
      if (m.section === "bzd") return m.conditions.some(c => eff.includes(c) && favorable(c, m.id));
      return m.conditions.some(c => eff.includes(c));
    };
    const tous = D.molecules.map(m => evaluer(m, eff, A, origine));
    const ecartees = tous.filter(r => r.ecart.length && (admissible(r.m) || r.ecartTrouble));
    const fond = tous.filter(r => r.m.section === "principal" && !r.ecart.length);
    // Top 5 : traitements de fond favorables (O ou OO) à chacun des troubles cochés; sinon, à au moins un.
    let retenus = fond.filter(r => troubles.every(t => favorable(t, r.m.id))), partiel = false;
    if (!retenus.length) { retenus = fond.filter(r => troubles.some(t => favorable(t, r.m.id))); partiel = true; }
    const principaux = classer(retenus);
    const top = principaux.slice(0, 5), reste = principaux.slice(5);
    const ref = Math.max(1, principaux.length ? principaux[0].pts : 1);
    principaux.forEach(r => { r.ref = ref; });
    voirTop.textContent = top.length ? top.slice(0, 2).map(r => r.m.dci).join(", ") + (top.length > 2 ? "…" : "") : "";
    const nomsTroubles = liste(troubles.map(t => NOM_TROUBLE[t]));

    if (!top.length) {
      sortie.append(el("p", "vide", "Aucun traitement de fond favorable n'est retenu pour " + nomsTroubles + " après les exclusions (voir plus bas)."));
    } else {
      if (partiel) sortie.append(el("p", "exaequo", "Aucun traitement de fond n'est favorable à la fois pour " + nomsTroubles + " : sont classés ceux qui sont favorables à au moins un de ces troubles."));
      else if (top.length < 5) sortie.append(el("p", "exaequo", "Seulement " + top.length + " traitement(s) de fond favorable(s) pour " + nomsTroubles + " restent après les exclusions."));
      const neg = r => r.pts < 0 && top[0].pts >= 0 ? el("p", "exaequo", "Pointage négatif : plus d'inconvénients que d'avantages pour les caractéristiques cochées.") : null; let vu = false;
      top.forEach(r => { const n = !vu && neg(r); if (n) { vu = true; sortie.append(n); } sortie.append(carte(r, eff, troubles, true)); });
      const memes = reste.filter(r => egal(r, top[top.length - 1]));
      if (memes.length) {
        const p = el("p", "exaequo");
        p.append(el("b", null, "Ex æquo avec le rang " + top[top.length - 1].rang + " : "), memes.map(r => r.m.dci).join(", ") + ".");
        sortie.append(p);
      }
      if (principaux.length > 1 && principaux.every(r => egal(r, principaux[0]))) {
        sortie.append(el("p", "exaequo", "Les caractéristiques cochées ne départagent pas ces traitements de fond."));
      }
    }
    const nonClasses = fond.filter(r => !retenus.includes(r));
    if (nonClasses.length) {
      const p = el("p", "exaequo");
      p.append(el("b", null, "Non classés (ni O ni OO pour " + (partiel ? "les troubles cochés" : nomsTroubles) + ") : "), nonClasses.map(r => r.m.dci).join(", ") + ".");
      sortie.append(p);
    }

    const cible = tous.filter(r => r.m.section === "cible" && !r.ecart.length && admissible(r.m));
    if (cible.length) {
      const conds = [...new Set(cible.flatMap(r => r.m.conditions.filter(c => eff.includes(c))))].map(c => "« " + LIGNES[c].libelle + " »");
      sortie.append(sectionRestreinte("Usage ciblé",
        "Proposé" + (cible.length > 1 ? "s" : "") + " parce que " + liste(conds) + (conds.length > 1 ? " sont cochés" : " est coché") +
        ". Classé" + (cible.length > 1 ? "s" : "") + " selon les mêmes points (lignes de trouble exclues pour le propranolol et la prazosine).", cible, eff, troubles));
    }
    const bzd = tous.filter(r => r.m.section === "bzd" && !r.ecart.length && admissible(r.m));
    if (bzd.length) {
      sortie.append(sectionRestreinte("Benzodiazépines : court terme seulement",
        "En appoint de courte durée (premières semaines d'un traitement de fond, symptômes sévères) : au besoin de préférence, à faible dose, 4 semaines au plus, en petites quantités et sans renouvellement systématique; suivi après 2 à 4 semaines (INESSS, octobre 2026). À éviter dans le TSPT et le TOC, avec les opioïdes ou l'alcool, chez la personne âgée ou à risque de chute, et si un suivi étroit n'est pas possible. Arrêt après un usage régulier : diminuer d'environ 25 % toutes les 2 semaines (Pottie 2018).", bzd, eff, troubles));
    }

    if (ecartees.length) sortie.append(sectionEcartees(ecartees));

    if (principaux.length > top.length) {
      const d = el("details", "complet");
      d.append(el("summary", null, "Classement complet des " + principaux.length + " traitements de fond retenus"));
      const ol = el("ol");
      principaux.forEach(r => {
        const li = el("li");
        li.append(el("span", "rg", romain(r.rang) + "."), " " + r.m.dci + " — " + points(r.pts) + (r.nX ? " · " + r.nX + " X" : "") + (r.nOO ? " · " + r.nOO + " OO" : ""));
        ol.append(li);
      });
      d.append(ol);
      sortie.append(d);
    }

    etat.textContent = top.length ? "Top 5 mis à jour : " + (top[0].pts < 0 ? top : top.filter(r => r.pts >= 0)).map(r => r.m.dci).join(", ") + "." : "Aucun traitement de fond retenu.";
    afficherBouton();
  }

  /* Bouton flottant « Voir le classement » : seulement si quelque chose est saisi et que les résultats ne sont pas à l'écran. */
  let resultatsVisibles = false;
  function afficherBouton() { voir.hidden = !(cochees().length || lireEssais().length) || resultatsVisibles; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(e => { resultatsVisibles = e[0].isIntersecting; afficherBouton(); }).observe(resultats);
  }

  ajouter.addEventListener("click", () => { const b = blocEssai(); listeEssais.append(b); numeroter(); b.querySelector("select").focus(); });
  form.addEventListener("change", e => {
    const t = e.target;
    if (t.name === "c" && t.checked && EXCLUSIFS[t.value]) { const autre = form.querySelector('input[name="c"][value="' + EXCLUSIFS[t.value] + '"]'); if (autre) autre.checked = false; }
    maj();
  });
  form.addEventListener("reset", () => setTimeout(() => { listeEssais.replaceChildren(); maj(); }, 0));
  form.addEventListener("submit", e => e.preventDefault());
  maj();
})();
