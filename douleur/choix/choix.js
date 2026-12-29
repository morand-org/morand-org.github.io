/* Outil d'aide à la décision : top 5 des non-opioïdes et co-analgésiques selon le type de douleur (aiguë ou chronique), le
   traitement en cours (co-analgésie) et le profil du patient adulte (tableau 2026); opioïdes à part; statut RAMQ de chaque molécule.
   Données : donnees.js (généré par outils/douleur/choix.py). Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const D = window.DOU;
  const form = document.getElementById("profil");
  if (!D || !form || !window.Moteur) return;

  const E = D.essais;
  const M = window.Moteur.creer(D, form);   // échelle fine, précisions, importance, raisons dépliables
  const sortie = document.getElementById("sortie"), etat = document.getElementById("etat");
  const voir = document.getElementById("voir"), compte = document.getElementById("compte"), resultats = document.getElementById("resultats");
  const listeEssais = document.getElementById("liste-essais"), ajouter = document.getElementById("ajouter-essai");
  const LIGNES = Object.fromEntries(D.lignes.map(l => [l.id, l]));
  const MOL = Object.fromEntries(window.MARQUES.molecules(D.molecules).map(m => [m.id, m]));
  const AUTRES = Object.fromEntries(window.MARQUES.molecules(E.autres).map(a => [a.id, a]));
  const EFFETS = Object.fromEntries(E.effets.map(x => [x.id, x]));
  const TYPES = D.types.map(t => t.id), NOM_TYPE = Object.fromEntries(D.types.map(t => [t.id, t.nom]));
  const ORDRE = D.molecules.map(m => m.id);
  const ISSUES = [["inefficace", "Inefficace"], ["partielle", "Réponse partielle"], ["effets", "Effets indésirables"], ["bonne", "Bonne réponse"]];
  const BLOCS = [["non", "Non-opioïdes"], ["adj", "Co-analgésiques"], ["opi", "Opioïdes"]];
  const NB_OPI = 3;   // fiches détaillées affichées pour les opioïdes; les autres sont listés

  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte !== undefined) e.textContent = window.MARQUES.nommer(texte);
    return e;
  }
  const signe = p => window.Moteur.nombre(p);
  const ROMAINS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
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
    adeq.append(ca, el("span", null, "Dose et durée adéquates (dose efficace, à heures fixes, assez longtemps : quelques jours en douleur aiguë; 2 à 4 semaines à dose cible pour un agent de la douleur neuropathique)"));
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
    const A = { exclu: {}, bonus: {}, notes: {}, derives: {}, echecs: new Set(), messages: [] };
    essais.forEach((e, k) => {
      const nom = nomMol(e.mol), fam = famille(e.mol);
      if (e.issue === "inefficace" || e.issue === "partielle") {
        if (!e.adequat) {
          A.messages.push("Essai de " + minuscule(nom) + " non concluant (dose ou durée insuffisante) : optimiser la dose et la régularité des prises avant de conclure à un échec.");
          pousser(A.notes, e.mol, "Essai antérieur non concluant (dose ou durée insuffisante) : peut être repris à dose efficace.");
          return;
        }
        A.echecs.add(AUTRES[e.mol] ? e.mol + "#" + k : e.mol);   // « Autre » : un échec par essai
        if (e.issue === "inefficace") pousser(A.exclu, e.mol, "inefficace lors d'un essai antérieur à dose et durée adéquates");
        else {
          pousser(A.notes, e.mol, "Réponse partielle lors d'un essai antérieur : si c'est le traitement actuel, le poursuivre à dose optimale et lui associer un agent d'un autre mécanisme plutôt que de le remplacer.");
          const ligne = D.partielle[fam];
          if (ligne) pousser(A.derives, ligne, "réponse partielle à " + minuscule(nom));
        }
      } else if (e.issue === "effets") {
        const libs = e.effets.map(x => EFFETS[x].libelle);
        pousser(A.exclu, e.mol, "mal toléré lors d'un essai antérieur" + (libs.length ? " (" + libs.join(", ") + ")" : ""));
        for (const x of e.effets) {
          const ef = EFFETS[x];
          if (ef.ligne) pousser(A.derives, ef.ligne, ef.libelle + " sous " + minuscule(nom));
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
    const P = M.pointer(m, ids, id => LIGNES[id].libelle + (origine[id] ? " (" + origine[id] + ")" : ""));
    const r = { m, pts: P.pts, nX: P.nX, nOO: P.nOO, pour: P.pour, contre: P.contre, ecart: P.ecart, notes: new Set([...m.renvois, ...P.renvois]),
      notesEssai: A.notes[m.id] || [] };
    if (A.exclu[m.id]) r.ecart.push(...A.exclu[m.id]);
    if (m.section === "opi" && ids.includes("surdose_opi") && ids.some(i => D.chroniques.includes(i))) r.ecart.push("antécédent de surdose d'opioïde : recommandation forte contre l'essai en douleur chronique (2025)");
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
    return l;
  }

  const raison = x => M.raison(x, x.cote === "essai");

  /* Rang de la molécule pour chaque type de douleur coché (OO : 1re intention, O : 2e intention). */
  function intentions(m, types) {
    const RANG = { OO: "1re intention", O: "2e intention", X: "non recommandé", XX: "à éviter", "": "3e intention ou données insuffisantes" };
    return types.map(t => NOM_TYPE[t] + " : " + RANG[cote(t, m.id)]).join(" · ");
  }

  /* Fiche d'une molécule : raisons, posologie, RAMQ, co-analgésie, ajustements, mises en garde, lien vers le guide. */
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
    // Jauge : le pointage comparé à celui de la première molécule (référence r.ref).
    const jauge = el("div", "jauge"), barre = el("span");
    jauge.setAttribute("aria-hidden", "true");
    barre.style.width = (r.pts > 0 ? Math.max(4, Math.round(100 * r.pts / Math.max(1, r.ref || r.pts))) : 0) + "%";
    jauge.append(barre);
    a.append(tete, jauge);

    const corps = el("div", "corps");
    const info = el("p", "info");
    info.append(el("b", null, f.classe), " · " + m.blocNom + " · " + (m.ramq ? "RAMQ : inscrit" : "RAMQ : non inscrit"));
    const it = intentions(m, types);
    if (it) info.append(" · " + it);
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
    corps.append(el("p", "prise", "Co-analgésie : " + f.coanalgesie));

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

  /* Co-analgésie : associations utiles pour chaque type coché, et traitement en cours. */
  function sectionCoanalgesie(types, ids) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "Co-analgésie : associations utiles"));
    const u = el("ul");
    types.forEach(t => { if (D.coanalgesie[t]) { const li = el("li"); li.append(el("b", null, NOM_TYPE[t][0].toUpperCase() + NOM_TYPE[t].slice(1) + " : "), D.coanalgesie[t]); u.append(li); } });
    Object.keys(D.enCours).forEach(id => { if (ids.includes(id)) u.append(el("li", null, D.enCours[id].message)); });
    u.append(el("li", null, "Jamais deux AINS ensemble (y compris un AINS topique avec un AINS oral); compter l'acétaminophène contenu dans les associations (au plus 4 g/j). Avec un opioïde : éviter d'ajouter un gabapentinoïde ou une benzodiazépine."));
    s.append(u);
    return s;
  }

  /* Bilan des essais antérieurs, au-dessus du classement. */
  function bilanEssais(A, essais, ajoutees) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "Essais antérieurs (" + essais.length + ")"));
    const u = el("ul");
    if (A.nEchecs >= 2) u.append(el("li", null, A.nEchecs + " échecs à dose et durée adéquates : revoir le diagnostic (type de douleur, signaux d'alarme), l'observance et les facteurs psychosociaux; privilégier les associations (co-analgésie) et le traitement non pharmacologique; envisager une évaluation en clinique de la douleur."));
    for (const id of ajoutees) if (A.derives[id]) u.append(el("li", null, A.derives[id].join("; ") + " → ligne « " + LIGNES[id].libelle + " » appliquée."));
    Object.keys(A.bonus).forEach(id => u.append(el("li", null, "Bonne réponse antérieure à " + minuscule(nomMol(id)) + " : +2 points.")));
    A.messages.forEach(t => u.append(el("li", null, t)));
    if (A.horsTableau) u.append(el("li", null, "Molécules hors tableau : elles comptent dans le nombre d'échecs et leurs effets indésirables appliquent les lignes correspondantes, sans autre effet sur le classement."));
    if (u.children.length) s.append(u);
    return s;
  }

  /* Écartées : regroupées quand les raisons sont les mêmes (p. ex. les opioïdes dans l'épilepsie). */
  function sectionEcartees(l) {
    const s = el("section", "ecartees");
    s.append(el("h3", null, "Écartées (cote XX ou essai antérieur)"));
    const u = el("ul"), groupes = new Map();
    l.forEach(r => { const k = r.ecart.join("; "); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(r.m.dci); });
    groupes.forEach((noms, raisons) => { const li = el("li"); li.append(el("b", null, noms.join(", ")), " — " + raisons); u.append(li); });
    s.append(u);
    return s;
  }

  /* Opioïdes : à part, après les non-opioïdes; fiches détaillées pour les premiers, liste pour les autres. */
  function sectionOpioides(l, ids, types) {
    const s = el("section", "section-r");
    s.append(el("h3", null, "Opioïdes : seulement si les non-opioïdes ne suffisent pas"));
    let intro = "Douleur aiguë : libération immédiate, plus faible dose efficace, 3 jours ou moins le plus souvent (au plus 7). Douleur chronique : essai seulement après optimisation des non-opioïdes, à cesser sans amélioration importante après 2 mois; éviter plus de 80 mg d'équivalent morphine par jour (ligne directrice canadienne 2025). Remettre de la naloxone (renvoi i).";
    const nonRec = types.filter(t => D.molecules.filter(m => m.section === "opi").every(m => ["X", "XX"].includes(cote(t, m.id))));
    if (nonRec.length) intro = "Non recommandés pour " + liste(nonRec.map(t => NOM_TYPE[t])) + " selon les lignes directrices. " + intro;
    if (ids.includes("co_opioide")) intro = "Patient déjà sous opioïde : ajouter un 2e opioïde n'est pas recommandé; optimiser plutôt les non-opioïdes (épargne d'opioïdes). Si la douleur persiste ou en présence d'effets indésirables : rotation vers un autre opioïde. À dose stable au long cours : proposer une réduction graduelle, sans l'imposer, et refaire l'offre tous les 6 à 12 mois (2025). " + intro;
    s.append(el("p", "intro-r", intro));
    const ref = Math.max(1, ...l.map(r => r.pts));
    classer(l);
    l.slice(0, NB_OPI).forEach(r => { r.ref = ref; s.append(carte(r, ids, types, false)); });
    if (l.length > NB_OPI) {
      const p = el("p", "exaequo");
      p.append(el("b", null, "Autres opioïdes non écartés : "), l.slice(NB_OPI).map(r => r.m.dci + " (" + points(r.pts) + (r.m.ramq ? "" : ", non inscrit RAMQ") + ")").join(", ") + ".");
      s.append(p);
    }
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
    const types = TYPES.filter(t => ids.includes(t));
    if (!types.length) {
      sortie.append(el("p", "vide", ids.length || essais.length
        ? "Cochez aussi le type de douleur du patient (section I ou II) : le classement en dépend."
        : "Cochez le type de douleur du patient (section I ou II) pour obtenir le classement."));
      etat.textContent = "";
      afficherBouton();
      return;
    }

    // Lignes ajoutées par les essais : effets indésirables rapportés, co-analgésie après une réponse partielle.
    const A = analyser(essais), origine = {};
    const ajoutees = Object.keys(A.derives).filter(id => !ids.includes(id));
    ajoutees.forEach(id => { origine[id] = "d'après les essais : " + A.derives[id].join("; "); });
    const eff = [...ids, ...ajoutees];
    const enCours = new Set(Object.keys(D.enCours).filter(id => eff.includes(id)).flatMap(id => D.enCours[id].ids));

    const ret = el("p", "retenues");
    ret.append(el("b", null, "Caractéristiques retenues (" + eff.length + ") : "),
      eff.map(id => LIGNES[id].libelle + M.detail(id) + (origine[id] ? " (d'après les essais)" : "")).join(" · "));
    sortie.append(ret);
    sortie.append(sectionCoanalgesie(types, eff));
    if (essais.length) sortie.append(bilanEssais(A, essais, ajoutees));

    const tous = D.molecules.filter(m => !enCours.has(m.id)).map(m => evaluer(m, eff, A, origine));
    const ecartees = tous.filter(r => r.ecart.length);
    const fond = tous.filter(r => r.m.section === "principal" && !r.ecart.length);
    // Top 5 : non-opioïdes et co-analgésiques favorables (O ou OO) à chacun des types cochés; sinon, à au moins un.
    let retenus = fond.filter(r => types.every(t => favorable(t, r.m.id))), partiel = false;
    if (!retenus.length) { retenus = fond.filter(r => types.some(t => favorable(t, r.m.id))); partiel = true; }
    const principaux = classer(retenus);
    const top = principaux.slice(0, 5), reste = principaux.slice(5);
    const ref = Math.max(1, principaux.length ? principaux[0].pts : 1);
    principaux.forEach(r => { r.ref = ref; });
    voirTop.textContent = top.length ? top.slice(0, 2).map(r => r.m.dci).join(", ") + (top.length > 2 ? "…" : "") : "";
    const nomsTypes = liste(types.map(t => NOM_TYPE[t]));

    if (!top.length) {
      sortie.append(el("p", "vide", "Aucun non-opioïde ni co-analgésique favorable n'est retenu pour " + nomsTypes + " après les exclusions (voir plus bas)."));
    } else {
      if (partiel) sortie.append(el("p", "exaequo", "Aucune molécule n'est favorable à la fois pour " + nomsTypes + " : sont classées celles qui sont favorables à au moins un de ces types de douleur."));
      else if (top.length < 5) sortie.append(el("p", "exaequo", "Seulement " + top.length + " molécule(s) favorable(s) pour " + nomsTypes + " reste(nt) après les exclusions."));
      const neg = r => r.pts < 0 && top[0].pts >= 0 ? el("p", "exaequo", "Pointage négatif : plus d'inconvénients que d'avantages pour les caractéristiques cochées.") : null; let vu = false;
      top.forEach(r => { const n = !vu && neg(r); if (n) { vu = true; sortie.append(n); } sortie.append(carte(r, eff, types, true)); });
      const memes = reste.filter(r => egal(r, top[top.length - 1]));
      if (memes.length) {
        const p = el("p", "exaequo");
        p.append(el("b", null, "Ex æquo avec le rang " + top[top.length - 1].rang + " : "), memes.map(r => r.m.dci).join(", ") + ".");
        sortie.append(p);
      }
      if (principaux.length > 1 && principaux.every(r => egal(r, principaux[0]))) {
        sortie.append(el("p", "exaequo", "Les caractéristiques cochées ne départagent pas ces molécules."));
      }
    }
    const nonClasses = fond.filter(r => !retenus.includes(r));
    if (nonClasses.length) {
      const p = el("p", "exaequo");
      p.append(el("b", null, "Non classés (ni O ni OO pour " + (partiel ? "les types cochés" : nomsTypes) + ") : "), nonClasses.map(r => r.m.dci).join(", ") + ".");
      sortie.append(p);
    }

    const opi = tous.filter(r => r.m.section === "opi" && !r.ecart.length);
    if (opi.length) sortie.append(sectionOpioides(opi, eff, types));
    if (ecartees.length) sortie.append(sectionEcartees(ecartees));

    if (principaux.length > top.length) {
      const d = el("details", "complet");
      d.append(el("summary", null, "Classement complet des " + principaux.length + " non-opioïdes et co-analgésiques retenus"));
      const ol = el("ol");
      principaux.forEach(r => {
        const li = el("li");
        li.append(el("span", "rg", romain(r.rang) + "."), " " + r.m.dci + " — " + points(r.pts) + (r.nX ? " · " + r.nX + " X" : "") + (r.nOO ? " · " + r.nOO + " OO" : "") + (r.m.ramq ? "" : " · non inscrit RAMQ"));
        ol.append(li);
      });
      d.append(ol);
      sortie.append(d);
    }

    etat.textContent = top.length ? "Top 5 mis à jour : " + (top[0].pts < 0 ? top : top.filter(r => r.pts >= 0)).map(r => r.m.dci).join(", ") + "." : "Aucune molécule retenue.";
    afficherBouton();
  }

  /* Bouton flottant « Voir le classement » : seulement si quelque chose est saisi et que les résultats ne sont pas à l'écran. */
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
