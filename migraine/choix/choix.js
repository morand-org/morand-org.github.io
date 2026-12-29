/* Outil d'aide à la décision : plan de traitement de la migraine chez l'adulte (tableaux 2026, fondés sur l'outil de l'INESSS).
   Crise : top 3 (AINS, acétaminophène, triptans, naproxène-sumatriptan; gépants après échec de 2 triptans ou si les triptans sont
   écartés; antiémétique en appoint). Prophylaxie (si cochée) : top 3 de 1re ligne, 2e ligne après échec de 2 classes, produits de santé
   naturels à part. Plan suggéré et interactions à l'intérieur du plan. Données : donnees.js (généré par outils/migraine/choix.py).
   Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const D = window.MIG;
  const form = document.getElementById("profil");
  if (!D || !form || !window.Moteur) return;

  const E = D.essais;
  const M = window.Moteur.creer(D, form);   // échelle fine, précisions, importance, raisons dépliables
  const sortie = document.getElementById("sortie"), etat = document.getElementById("etat");
  const voir = document.getElementById("voir"), compte = document.getElementById("compte"), resultats = document.getElementById("resultats");
  const listeEssais = document.getElementById("liste-essais"), ajouter = document.getElementById("ajouter-essai");
  const LIGNES = Object.fromEntries(D.lignes.map(l => [l.id, l]));
  const MOL = Object.fromEntries(window.MARQUES.molecules(D.molecules).map(m => [m.id, m]));
  const EFFETS = Object.fromEntries(E.effets.map(x => [x.id, x]));
  const ORDRE = D.molecules.map(m => m.id);
  const ISSUES = [["inefficace", "Inefficace"], ["effets", "Effets indésirables"], ["bonne", "Bonne réponse"]];
  const GROUPES_ESSAI = [["Crise", m => m.tab === "crise"], ["Prophylaxie", m => m.tab === "proph"]];
  const TRIPTANS = D.molecules.filter(m => m.famille === "triptan").map(m => m.id);
  const AINS = D.molecules.filter(m => m.famille === "AINS").map(m => m.id);

  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte !== undefined) e.textContent = window.MARQUES.nommer(texte);
    return e;
  }
  const signe = p => window.Moteur.nombre(p);
  const ROMAINS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV"];
  const romain = n => ROMAINS[n] || String(n);
  const voirTop = document.getElementById("voir-top");
  const groupes = [...form.querySelectorAll("fieldset.grp:not(.essais)")], nbEssais = form.querySelector(".essais .nb");
  const points = p => signe(p) + (Math.abs(p) > 1 ? " points" : " point");
  const cochees = () => [...form.querySelectorAll('input[name="c"]:checked')].map(i => i.value);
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
    for (const [t, filtre] of GROUPES_ESSAI) {
      const g = document.createElement("optgroup"); g.label = t;
      D.molecules.filter(filtre).forEach(m => g.append(new Option(m.dci, m.id)));
      sel.append(g);
    }
    champ.append(el("span", "champ-lib", "Molécule"), sel);

    const issue = el("fieldset", "e-issue");
    issue.append(el("legend", null, "Issue"));
    ISSUES.forEach(([v, t]) => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "radio"; i.name = "issue-" + n; i.value = v; l.append(i, el("span", null, t)); issue.append(l); });

    const adeq = el("label", "e-adeq"), ca = document.createElement("input");
    ca.type = "checkbox"; ca.checked = true; ca.className = "e-adequat";
    adeq.append(ca, el("span", null, "Dose et durée adéquates (crise : pris dès le début de la céphalée, à dose adéquate, sur au moins 3 crises; prophylaxie : 2 à 3 mois à dose cible, 3 à 6 mois pour un anticorps, 2 ou 3 cycles pour l'onabotulinumtoxinA)"));
    adeq.hidden = true;

    const effets = el("fieldset", "e-effets");
    effets.append(el("legend", null, "Effets indésirables"));
    E.effets.forEach(x => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "checkbox"; i.value = x.id; i.className = "e-effet"; l.append(i, el("span", null, x.libelle)); effets.append(l); });
    effets.hidden = true;

    b.addEventListener("change", () => { const v = issueDe(b); adeq.hidden = v !== "inefficace"; effets.hidden = v !== "effets"; });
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
    const A = { exclu: {}, bonus: {}, notes: {}, derives: {}, messages: [] };
    const echecsTrip = new Set(), classes = new Set();
    essais.forEach(e => {
      const m = MOL[e.mol], nom = minuscule(m.dci);
      if (e.issue === "inefficace") {
        if (!e.adequat) {
          A.messages.push("Essai de " + nom + " non concluant (dose, moment de la prise ou durée insuffisants) : optimiser avant de conclure à un échec.");
          pousser(A.notes, e.mol, "Essai antérieur non concluant : peut être repris à dose adéquate, pris dès le début de la céphalée (crise) ou à dose cible assez longtemps (prophylaxie).");
          return;
        }
        pousser(A.exclu, e.mol, "inefficace lors d'un essai antérieur adéquat");
        if (m.famille === "triptan") echecsTrip.add(e.mol);
        if (m.famille === "AINS") pousser(A.derives, "echec_ains", "échec de " + nom);
        if (D.classesProph.includes(m.famille)) classes.add(m.famille);
      } else if (e.issue === "effets") {
        const libs = e.effets.map(x => EFFETS[x].libelle);
        pousser(A.exclu, e.mol, "mal toléré lors d'un essai antérieur" + (libs.length ? " (" + libs.join(", ") + ")" : ""));
        if (D.classesProph.includes(m.famille)) classes.add(m.famille);
        for (const x of e.effets) {
          const ef = EFFETS[x];
          if (ef.ligne) pousser(A.derives, ef.ligne, ef.libelle + " sous " + nom);
        }
      } else if (e.issue === "bonne") {
        A.bonus[e.mol] = 2;
      }
    });
    if (echecsTrip.size >= 2) pousser(A.derives, "echec_2trip", "échec de " + liste([...echecsTrip].map(id => minuscule(MOL[id].dci))));
    else if (echecsTrip.size === 1) pousser(A.derives, "echec_triptan", "échec de " + minuscule(MOL[[...echecsTrip][0]].dci));
    // Critère RAMQ de la 2e ligne : 2 classes, dont un antihypertenseur, un antidépresseur ou un anticonvulsivant.
    if (classes.size >= 2 && [...classes].some(c => c !== "autre classe")) pousser(A.derives, "echec2", "échec ou intolérance : " + liste([...classes]));
    return A;
  }

  /* ---------------------------------------------------------------- pointage */
  function evaluer(m, ids, A, origine) {
    const P = M.pointer(m, ids, id => LIGNES[id].libelle + (origine[id] ? " (" + origine[id] + ")" : ""));
    const r = { m, pts: P.pts, nX: P.nX, nOO: P.nOO, pour: P.pour, contre: P.contre, ecart: P.ecart, notes: new Set([...m.renvois, ...P.renvois]),
      notesEssai: A.notes[m.id] || [] };
    if (A.exclu[m.id]) r.ecart.push(...A.exclu[m.id]);
    if (A.bonus[m.id]) { r.pts += A.bonus[m.id]; r.pour.push({ cote: "essai", lib: "bonne réponse lors d'un essai antérieur", p: A.bonus[m.id] }); }
    r.pour.sort((a, b) => b.p - a.p);
    return r;
  }
  const egal = (a, b) => a.pts === b.pts && a.nX === b.nX && a.nOO === b.nOO && a.m.ramq === b.m.ramq;
  const comparer = (a, b) => (b.pts - a.pts) || (a.nX - b.nX) || (b.nOO - a.nOO) || ((b.m.ramq ? 1 : 0) - (a.m.ramq ? 1 : 0)) ||
    (ORDRE.indexOf(a.m.id) - ORDRE.indexOf(b.m.id));
  function classer(l) {
    l.sort(comparer);
    l.forEach((r, k) => { r.rang = k && egal(r, l[k - 1]) ? l[k - 1].rang : k + 1; });
    l.forEach((r, k) => { r.exaequo = (k > 0 && egal(r, l[k - 1])) || (k < l.length - 1 && egal(r, l[k + 1])); });
    const ref = Math.max(1, l.length ? l[0].pts : 1);
    l.forEach(r => { r.ref = ref; });
    return l;
  }
  const raison = x => M.raison(x, x.cote === "essai");

  /* Niveau de l'INESSS pour la prophylaxie (types cochés). */
  function niveaux(m, types) {
    if (m.tab !== "proph") return "";
    const NIV = { OO: "devrait être considéré", O: "pourrait être considéré", "": "peu ou pas de données" };
    const NOM = { proph_epi: "épisodique", proph_chro: "chronique" };
    return types.map(t => NOM[t] + " : " + (NIV[cote(t, m.id)] || NIV[""])).join(" · ");
  }

  /* Fiche d'une molécule : raisons, posologie, RAMQ, associations, ajustements, mises en garde, lien vers le guide. */
  function carte(r, ids, types, avecRang) {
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
    const jauge = el("div", "jauge"), barre = el("span");
    jauge.setAttribute("aria-hidden", "true");
    barre.style.width = (r.pts > 0 ? Math.max(4, Math.round(100 * r.pts / Math.max(1, r.ref || r.pts))) : 0) + "%";
    jauge.append(barre);
    a.append(tete, jauge);

    const corps = el("div", "corps");
    const info = el("p", "info");
    info.append(el("b", null, f.classe), " · " + m.blocNom + " · " + (m.ramq ? "RAMQ : inscrit" : "RAMQ : non inscrit"));
    const nv = niveaux(m, types);
    if (nv) info.append(" · INESSS, " + nv);
    corps.append(info);
    if (!m.ramq) corps.append(el("p", "note-r", "Couverture : " + f.ramq));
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
    corps.append(el("p", "prise", "Associations : " + f.association));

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

  /* Liste courte (rang, nom, points) pour les molécules qui suivent le top. */
  function suite(l, debut, titre) {
    if (l.length <= debut) return null;
    const p = el("p", "exaequo");
    p.append(el("b", null, titre + " : "), l.slice(debut).map(r => r.m.dci + " (" + points(r.pts) + (r.m.ramq ? "" : ", non inscrit RAMQ") + ")").join(", ") + ".");
    return p;
  }

  /* Section de résultats : titre, introduction, fiches du top, suite. */
  function section(titre, intro, l, n, ids, types) {
    const s = el("section", "section-r");
    s.append(el("h3", null, titre));
    if (intro) s.append(el("p", "intro-r", intro));
    if (!l.length) { s.append(el("p", "vide", "Aucune molécule retenue après les exclusions (voir plus bas).")); return s; }
    l.slice(0, n).forEach(r => s.append(carte(r, ids, types, true)));
    const x = suite(l, n, "Ensuite");
    if (x) s.append(x);
    return s;
  }

  /* Plan suggéré : crise (± AINS ± antiémétique), Rx d'entretien, produits de santé naturels, interactions dans le plan. */
  function plan(P, ids) {
    const s = el("section", "plan");
    s.append(el("h3", null, "Plan suggéré"));
    const ol = el("ol");
    const items = [];
    const ligne = (titre, texte, sous) => {
      const li = el("li"); li.append(el("b", "pl-t", titre), " " + texte);
      if (sous) li.append(el("span", "pl-s", sous));
      ol.append(li);
    };
    if (P.crise) {
      const c = P.crise.m, parts = [c.dci + " " + c.plan];
      items.push(c.id);
      if (P.ains) { parts.push("+ " + minuscule(P.ains.m.dci) + " " + P.ains.m.plan); items.push(P.ains.m.id); }
      if (P.antiem) { parts.push("+ " + minuscule(P.antiem.m.dci) + " " + P.antiem.m.plan + " si nausées"); items.push(P.antiem.m.id); }
      ligne("Crise :", parts.join(" "), "Dès le début de la céphalée; 2e dose seulement en cas de réponse partielle ou de récidive. Moins de 10 jours de triptan (15 d'analgésique simple) par mois." + (P.gepantsAPart && /triptan/.test(c.famille) ? " Si échec de 2 triptans et de l'association triptan-AINS : gépant (option 3, non inscrit RAMQ)." : ""));
    } else {
      ligne("Crise :", "aucune option non écartée; voir les molécules écartées et envisager un avis en milieu spécialisé.");
    }
    if (P.proph) {
      if (P.entretien) {
        const m = P.entretien.m, anticorps = m.famille === "anticorps anti-CGRP", toxine = m.famille === "toxine botulinique";
        items.push(m.id);
        ligne("Rx d'entretien :", m.dci + " — départ : " + m.fiche.depart + (m.fiche.titration && m.fiche.titration !== "aucune" ? "; " + m.fiche.titration : ""),
          "Réévaluer avec le calendrier de la migraine après " + (anticorps ? "3 à 6 mois" : toxine ? "2 ou 3 cycles" : "2 à 3 mois à dose cible") + "; viser une baisse d'environ 50 % des jours de migraine; poursuivre environ 12 mois si efficace." + (m.ramq ? "" : " Non inscrit RAMQ."));
      } else {
        ligne("Rx d'entretien :", "aucune option de 1re ligne non écartée pour ce type de migraine; voir la 2e ligne et les produits de santé naturels.");
      }
    }
    if (P.psn.length) {
      P.psn.forEach(r => items.push(r.m.id));
      ligne("Produits de santé naturels :", P.psn.map(r => minuscule(r.m.dci) + " " + r.m.plan).join(" + "),
        (P.proph ? "En complément du Rx d'entretien, ou seuls si la personne préfère éviter un médicament. " : "Option si une prophylaxie est souhaitée sans médicament prescrit. ") +
        "Riboflavine, magnésium et coenzyme Q10 peuvent être pris ensemble (effet modeste d'un produit combiné, Gaul 2015); non inscrits RAMQ, choisir un produit avec un NPN.");
    }
    s.append(ol);
    // Interactions et précautions à l'intérieur du plan.
    const vues = [];
    D.combinaisons.forEach(c => {
      const a = c.a.some(x => items.includes(x)), b = c.b.some(x => items.includes(x));
      if (a && b) vues.push(c.texte);
    });
    if (vues.length) {
      s.append(el("p", "st", "À vérifier dans ce plan"));
      const u = el("ul", "inter"); vues.forEach(t => u.append(el("li", null, t))); s.append(u);
    }
    if (ids.includes("surconso")) s.append(el("p", "pl-s", "Traitement de crise pris 10 jours ou plus par mois : surveiller la céphalée médicamenteuse; prévoir assez de traitement pour bien traiter les crises et optimiser la prophylaxie."));
    return s;
  }

  /* Écartées : regroupées quand les raisons sont les mêmes. */
  function sectionEcartees(l) {
    const s = el("section", "ecartees");
    s.append(el("h3", null, "Écartées (cote XX ou essai antérieur)"));
    const u = el("ul"), grp = new Map();
    l.forEach(r => { const k = r.ecart.join("; "); if (!grp.has(k)) grp.set(k, []); grp.get(k).push(r.m.dci); });
    grp.forEach((noms, raisons) => { const li = el("li"); li.append(el("b", null, noms.join(", ")), " — " + raisons); u.append(li); });
    s.append(u);
    return s;
  }

  function bilanEssais(A, essais, ajoutees) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "Essais antérieurs (" + essais.length + ")"));
    const u = el("ul");
    for (const id of ajoutees) if (A.derives[id]) u.append(el("li", null, A.derives[id].join("; ") + " → ligne « " + LIGNES[id].libelle + " » appliquée."));
    Object.keys(A.bonus).forEach(id => u.append(el("li", null, "Bonne réponse antérieure à " + minuscule(MOL[id].dci) + " : +2 points.")));
    A.messages.forEach(t => u.append(el("li", null, t)));
    if (u.children.length) s.append(u);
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
    if (!ids.length && !essais.length) {
      sortie.append(el("p", "vide", "Cochez ce qui décrit les crises du patient (section I ou II) pour obtenir le plan."));
      etat.textContent = "";
      afficherBouton();
      return;
    }

    // Lignes ajoutées par les essais (échecs, effets indésirables).
    const A = analyser(essais), origine = {};
    const ajoutees = Object.keys(A.derives).filter(id => !ids.includes(id));
    ajoutees.forEach(id => { origine[id] = "d'après les essais : " + A.derives[id].join("; "); });
    const eff = [...ids, ...ajoutees];
    const types = D.typesProph.filter(t => eff.includes(t));

    const ret = el("p", "retenues");
    ret.append(el("b", null, "Caractéristiques retenues (" + eff.length + ") : "),
      eff.map(id => LIGNES[id].libelle + M.detail(id) + (origine[id] ? " (d'après les essais)" : "")).join(" · "));
    if (eff.length) sortie.append(ret);
    if (essais.length) sortie.append(bilanEssais(A, essais, ajoutees));

    const tous = D.molecules.map(m => evaluer(m, eff, A, origine));
    const ecartees = tous.filter(r => r.ecart.length);
    const ok = r => !r.ecart.length;

    // ------------------------------------------------ crise
    const tripOk = tous.filter(r => TRIPTANS.includes(r.m.id) && ok(r));
    const option3 = eff.includes("echec_2trip") || !tripOk.length;
    const crise = classer(tous.filter(r => r.m.section === "crise" && ok(r) && (option3 || r.m.famille !== "gépant de crise")));
    const gepantsAPart = !option3 && tous.some(r => r.m.famille === "gépant de crise" && ok(r));
    const antiem = classer(tous.filter(r => r.m.section === "antiem" && ok(r)));

    // ------------------------------------------------ prophylaxie
    const proph = types.length > 0;
    const p1 = proph ? classer(tous.filter(r => r.m.section === "proph" && ok(r) && types.some(t => favorable(t, r.m.id)))) : [];
    const p1Hors = proph ? tous.filter(r => r.m.section === "proph" && ok(r) && !types.some(t => favorable(t, r.m.id))) : [];
    const deuxieme = eff.includes("echec2");
    const p2 = proph || deuxieme ? classer(tous.filter(r => r.m.section === "p2" && ok(r) && (!types.length || types.some(t => favorable(t, r.m.id))))) : [];
    const psn = classer(tous.filter(r => r.m.section === "psn" && ok(r)));

    // ------------------------------------------------ plan
    const premier = crise[0];
    const P = { crise: premier, proph: proph || deuxieme, psn: [], gepantsAPart };
    const napro = tous.find(r => r.m.id === "napro");
    const veutAins = ["severe", "echec_triptan", "longue"].some(id => eff.includes(id));
    if (premier && (TRIPTANS.includes(premier.m.id)) && veutAins && napro && ok(napro) && napro.pts >= 0) P.ains = napro;
    if (eff.includes("nausees") && antiem.length) P.antiem = antiem[0];
    P.entretien = (deuxieme && p2[0]) || p1[0] || null;
    const psnPlan = psn.filter(r => r.pts >= 0 && (r.m.id !== "melat" || eff.includes("insomnie")));
    if (P.proph || eff.includes("naturel")) {
      P.psn = psnPlan.slice(0, P.proph ? 2 : 3);
      const melat = psnPlan.find(r => r.m.id === "melat");
      if (melat && !P.psn.includes(melat)) P.psn.push(melat);   // insomnie : mélatonine au coucher
    }

    sortie.append(plan(P, eff));

    // ------------------------------------------------ sections détaillées
    const introCrise = option3
      ? "Option 3 de l'INESSS ouverte (échec de 2 triptans et de l'association, ou triptans écartés) : les gépants entrent dans le classement."
      : "AINS ou triptan en 1re ligne (triptan à privilégier si les crises sont sévères); autre triptan, autre forme ou association triptan-AINS en cas de réponse partielle (INESSS).";
    sortie.append(section("Traitement de la crise", introCrise, crise, 3, eff, types));
    if (gepantsAPart) sortie.lastChild.append(el("p", "exaequo", "Gépants (ubrogépant, rimégépant) : option 3, après l'échec de 2 triptans et de l'association triptan-AINS ou si les triptans et les AINS sont contre-indiqués; non inscrits à la RAMQ."));
    if (eff.includes("nausees") && antiem.length) {
      const s = el("section", "section-r");
      s.append(el("h3", null, "Antiémétique en appoint"));
      s.append(el("p", "intro-r", "En soutien au traitement de la crise en présence de nausées ou de vomissements, pas comme traitement de la crise (INESSS)."));
      s.append(carte(antiem[0], eff, types, false));
      const x = suite(antiem, 1, "Autre option");
      if (x) s.append(x);
      sortie.append(s);
    }

    if (proph) {
      const chro = types.includes("proph_chro") && !types.includes("proph_epi");
      sortie.append(section("Rx d'entretien : 1re ligne", "Les données ne permettent pas de hiérarchiser les options de 1re ligne : les comorbidités, les effets indésirables, les interactions et les préférences départagent (INESSS). Débuter à faible dose et augmenter graduellement.", p1, 3, eff, types));
      if (p1Hors.length) {
        const p = el("p", "exaequo");
        p.append(el("b", null, (chro ? "Peu ou pas de données en migraine chronique" : "Non classés (peu ou pas de données pour ce type)") + " : "), p1Hors.map(r => r.m.dci).join(", ") + (chro ? ". Selon la Société canadienne des céphalées, ils peuvent être tentés." : "."));
        sortie.lastChild.append(p);
      }
    } else if (eff.includes("surconso")) {
      sortie.append(el("p", "exaequo", "Traitement de crise pris 10 jours ou plus par mois : une prophylaxie est indiquée. Cochez le type de migraine (section III) pour l'afficher."));
    }
    if (proph || deuxieme) {
      if (deuxieme) {
        sortie.append(section("2e ligne", "Échec, intolérance ou contre-indication à 2 prophylaxies de classes différentes : anticorps monoclonal ou atogépant (médicaments d'exception RAMQ, sauf l'érénumab); en migraine chronique, aussi l'onabotulinumtoxinA (non inscrite). Pas deux médicaments ciblant le CGRP en même temps.", p2, 3, eff, types));
      } else if (p2.length) {
        const p = el("p", "exaequo");
        p.append(el("b", null, "2e ligne, après l'échec de 2 prophylaxies de classes différentes (critère RAMQ) : "), p2.map(r => r.m.dci + (r.m.ramq ? "" : " (non inscrit)")).join(", ") + ".");
        sortie.append(p);
      }
    }
    if (proph || eff.includes("naturel")) {
      const chro = types.includes("proph_chro") && !types.includes("proph_epi");
      sortie.append(section("Produits de santé naturels", "Généralement bien tolérés; utiles chez la personne sensible aux effets indésirables ou qui préfère éviter un médicament des autres classes (INESSS). Non inscrits à la RAMQ." + (chro ? " Peu ou pas de données en migraine chronique." : ""), psn, 2, eff, types));
    }
    if (ecartees.length) sortie.append(sectionEcartees(ecartees));

    voirTop.textContent = premier ? premier.m.dci + (P.entretien ? " · " + P.entretien.m.dci : "") : "";
    etat.textContent = "Plan mis à jour : " + [premier && "crise, " + premier.m.dci, P.entretien && "entretien, " + P.entretien.m.dci].filter(Boolean).join("; ") + ".";
    afficherBouton();
  }

  /* Bouton flottant « Voir le plan » : seulement si quelque chose est saisi et que les résultats ne sont pas à l'écran. */
  let resultatsVisibles = false;
  function afficherBouton() { voir.hidden = !(cochees().length || lireEssais().length) || resultatsVisibles; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(e => { resultatsVisibles = e[0].isIntersecting; afficherBouton(); }).observe(resultats);
  }

  ajouter.addEventListener("click", () => { const b = blocEssai(); listeEssais.append(b); numeroter(); b.querySelector("select").focus(); });
  form.addEventListener("change", () => maj());
  form.addEventListener("reset", () => setTimeout(() => { listeEssais.replaceChildren(); maj(); }, 0));
  form.addEventListener("submit", e => e.preventDefault());
  maj();
})();
