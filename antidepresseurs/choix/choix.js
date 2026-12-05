/* Outil d'aide à la décision : top 5 des antidépresseurs selon le profil du patient (tableau 2026) et ses essais antérieurs.
   Données : donnees.js (généré par outils/antidepresseurs/choix.py). Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const AD = window.AD;
  const form = document.getElementById("profil");
  if (!AD || !form) return;

  const POINTS = { OO: 2, O: 1, X: -2 };
  const E = AD.essais;
  const sortie = document.getElementById("sortie"), etat = document.getElementById("etat");
  const voir = document.getElementById("voir"), compte = document.getElementById("compte"), resultats = document.getElementById("resultats");
  const listeEssais = document.getElementById("liste-essais"), ajouter = document.getElementById("ajouter-essai");
  const LIGNES = Object.fromEntries([...AD.lignes, ...E.lignes].map(l => [l.id, l]));
  const MOL = Object.fromEntries(AD.molecules.map(m => [m.id, m]));
  const AUTRES = Object.fromEntries(E.autres.map(a => [a.id, a]));
  const EFFETS = Object.fromEntries(E.effets.map(x => [x.id, x]));
  const ORDRE = AD.molecules.map(m => m.id);
  const EXCLUSIFS = { moins18: "plus65", plus65: "moins18" };
  const ISSUES = [["inefficace", "Inefficace"], ["partielle", "Réponse partielle"], ["effets", "Effets indésirables"], ["bonne", "Bonne réponse"]];

  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }
  const signe = p => (p > 0 ? "+" + p : p < 0 ? "−" + Math.abs(p) : "0");
  const ROMAINS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  const romain = n => ROMAINS[n] || String(n);
  const voirTop = document.getElementById("voir-top");
  const groupes = [...form.querySelectorAll("fieldset.grp:not(.essais)")], nbEssais = form.querySelector(".essais .nb");
  const points = p => signe(p) + (Math.abs(p) > 1 ? " points" : " point");
  const cochees = () => [...form.querySelectorAll('input[name="c"]:checked')].map(i => i.value);
  const nomMol = id => (MOL[id] || AUTRES[id]).dci;
  const famille = id => (MOL[id] || AUTRES[id]).famille;
  const minuscule = t => (t.length > 1 && t[1] === t[1].toLowerCase() ? t[0].toLowerCase() + t.slice(1) : t);   // « IMAO » reste en capitales
  const pousser = (o, k, v) => { (o[k] = o[k] || []).push(v); };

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
    for (const [t, liste] of [["Antidépresseurs du tableau", AD.molecules.filter(m => m.section === "principal")],
      ["Appoint et traitements spécifiques", AD.molecules.filter(m => m.section !== "principal")], ["Autres", E.autres]]) {
      const g = document.createElement("optgroup"); g.label = t;
      liste.forEach(m => g.append(new Option(m.dci, m.id)));
      sel.append(g);
    }
    champ.append(el("span", "champ-lib", "Molécule"), sel);

    const issue = el("fieldset", "e-issue");
    issue.append(el("legend", null, "Issue"));
    ISSUES.forEach(([v, t]) => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "radio"; i.name = "issue-" + n; i.value = v; l.append(i, el("span", null, t)); issue.append(l); });

    const adeq = el("label", "e-adeq"), ca = document.createElement("input");
    ca.type = "checkbox"; ca.checked = true; ca.className = "e-adequat";
    adeq.append(ca, el("span", null, "Dose et durée adéquates (dose efficace pendant au moins 4 à 6 semaines)"));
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
    const A = { exclu: {}, bonus: {}, notes: {}, derives: {}, echecs: new Set(), parFamille: {}, messages: [], alertes: [] };
    essais.forEach((e, k) => {
      const nom = nomMol(e.mol), fam = famille(e.mol);
      if (e.issue === "inefficace" || e.issue === "partielle") {
        if (!e.adequat) {
          A.messages.push("Essai de " + minuscule(nom) + " non concluant (dose ou durée insuffisante) : optimiser la dose et la durée avant de conclure à un échec.");
          pousser(A.notes, e.mol, "Essai antérieur non concluant (dose ou durée insuffisante) : peut être repris à dose efficace.");
          return;
        }
        if (!E.nonAntidepresseurs.includes(fam)) A.echecs.add(AUTRES[e.mol] ? e.mol + "#" + k : e.mol);   // « Autre », « tricyclique » : un échec par essai
        if (MOL[e.mol]) (A.parFamille[fam] = A.parFamille[fam] || new Set()).add(e.mol);
        if (e.issue === "inefficace") pousser(A.exclu, e.mol, "inefficace lors d'un essai antérieur à dose et durée adéquates");
        else pousser(A.notes, e.mol, "Réponse partielle lors d'un essai antérieur : si c'est le traitement actuel, optimiser la dose ou potentialiser plutôt que le reprendre seul (CANMAT 2023).");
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
    A.penalisees = Object.entries(A.parFamille).filter(([f, s]) => s.size >= 2 && !E.nonAntidepresseurs.includes(f)).map(([f]) => f);
    A.horsTableau = essais.some(e => AUTRES[e.mol] && e.issue !== "bonne");
    return A;
  }

  /* ---------------------------------------------------------------- pointage */
  function evaluer(m, ids, A, origine) {
    const r = { m, pts: 0, nX: 0, nOO: 0, pour: [], contre: [], ecart: [], notes: new Set(m.renvois), notesEssai: A.notes[m.id] || [] };
    for (const id of ids) {
      const l = LIGNES[id], c = l && l.c[m.id];
      if (!c) continue;
      const lib = l.libelle + (origine[id] ? " (" + origine[id] + ")" : "");
      c.renvois.forEach(x => r.notes.add(x));
      if (c.cote === "XX") { r.ecart.push(lib); continue; }
      if (!c.cote) continue;
      const p = POINTS[c.cote];
      r.pts += p;
      if (c.cote === "X") r.nX++;
      if (c.cote === "OO") r.nOO++;
      (p > 0 ? r.pour : r.contre).push({ cote: c.cote, lib, p });
    }
    if (A.exclu[m.id]) r.ecart.push(...A.exclu[m.id]);
    if (A.bonus[m.id]) { r.pts += A.bonus[m.id]; r.pour.push({ cote: "essai", lib: "bonne réponse lors d'un essai antérieur (CANMAT 2023)", p: A.bonus[m.id] }); }
    if (A.penalisees.includes(m.famille) && !A.parFamille[m.famille].has(m.id)) {
      r.pts -= 1; r.contre.push({ cote: "classe", lib: "2 échecs antérieurs avec des " + m.famille + " : changer de classe (avis d'experts, Papakostas 2008)", p: -1 });
    }
    r.pour.sort((a, b) => b.p - a.p);
    return r;
  }
  const egal = (a, b) => a.pts === b.pts && a.nX === b.nX && a.nOO === b.nOO;
  const comparer = (a, b) => (b.pts - a.pts) || (a.nX - b.nX) || (b.nOO - a.nOO) || (ORDRE.indexOf(a.m.id) - ORDRE.indexOf(b.m.id));
  function classer(liste) {
    liste.sort(comparer);
    liste.forEach((r, k) => { r.rang = k && egal(r, liste[k - 1]) ? liste[k - 1].rang : k + 1; });
    liste.forEach((r, k) => { r.exaequo = (k > 0 && egal(r, liste[k - 1])) || (k < liste.length - 1 && egal(r, liste[k + 1])); });
    return liste;
  }

  function raison(x) {
    const li = el("li");
    li.append(el("span", "cote" + (x.cote === "essai" || x.cote === "classe" ? " c-essai" : ""), x.cote), el("span", "lib", x.lib), el("span", "pt", signe(x.p)));
    return li;
  }

  /* Fiche d'une molécule : raisons, posologie, ajustements, mises en garde, lien vers le guide. */
  function carte(r, ids, avecRang) {
    const m = r.m, f = m.fiche;
    const a = el("article", "carte" + (m.nouveau ? " nouveau" : ""));
    const tete = el("div", "tete-carte");
    if (avecRang) {
      const rg = el("span", "rang", romain(r.rang) + ".");
      rg.title = r.exaequo ? "Rang " + r.rang + " (ex æquo)" : "Rang " + r.rang;
      tete.append(rg);
    }
    const nom = el("div", "nom"), h3 = el("h3");
    h3.append(m.dci);
    if (avecRang && r.exaequo) h3.append(" ", el("span", "eq", "ex æquo"));
    nom.append(h3, el("span", "mq", m.marque));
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
    info.append(el("b", null, f.classe));
    if (m.section === "principal") info.append(" · 1re intention (CANMAT 2023)");
    info.append(" · RAMQ : ", m.ramq === "O" ? "inscrit à la Liste" : el("span", "non", "non inscrit"), " (vérifier la Liste en vigueur)");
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

    const ajust = [];
    if (ids.includes("plus65") && f.ages) ajust.push(f.ages);
    if (ids.includes("foie") && f.ih) ajust.push(f.ih);
    if (ids.includes("rein") && f.ir) ajust.push(f.ir);
    if (ajust.length) {
      corps.append(el("p", "st", "Ajustements pour ce patient"));
      const u = el("ul", "ajust"); ajust.forEach(t => u.append(el("li", null, t))); corps.append(u);
    }
    corps.append(el("p", "prise", "Administration : " + f.prise));

    const notes = [...r.notes].filter(x => AD.renvois[x]).sort();
    if (notes.length) {
      const u = el("ul", "notes");
      notes.forEach(x => { const li = el("li"); li.append(el("b", null, x), " " + AD.renvois[x]); u.append(li); });
      corps.append(u);
    }

    const det = el("details");
    det.append(el("summary", null, "Contre-indications, interactions, surveillance et arrêt"));
    for (const [t, v] of [["Présentations", f.formes], ["Indications au Canada", f.indications], ["Contre-indications et interactions", f.ci],
      ["Effets et surveillance", f.surveillance], ["Arrêt", f.arret]]) {
      const p = el("p"); p.append(el("b", null, t + " : "), v); det.append(p);
    }
    corps.append(det);

    const lien = el("a", "fiche", "Fiche complète dans le guide PDF" + (m.page ? " (p. " + m.page + ")" : ""));
    lien.href = AD.pdf + (m.page ? "#page=" + m.page : "");
    lien.type = "application/pdf";
    corps.append(lien);
    a.append(corps);
    return a;
  }

  function sectionRestreinte(titre, intro, liste, ids) {
    const s = el("section", "section-r");
    s.append(el("h3", null, titre), el("p", "intro-r", intro));
    const ref = Math.max(1, ...liste.map(r => r.pts));
    classer(liste).forEach(r => { r.ref = ref; s.append(carte(r, ids, false)); });
    return s;
  }

  /* Bilan des essais antérieurs, au-dessus du classement. */
  function bilanEssais(A, essais, ajoutees) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "Essais antérieurs (" + essais.length + ")"));
    A.alertes.forEach(t => s.append(el("p", "alerte", t)));
    const u = el("ul");
    if (A.nEchecs === 1) u.append(el("li", null, "1 échec à dose et durée adéquates : les options d'appoint sont affichées. Après une réponse partielle, la potentialisation est préférée; après une absence de réponse, changer d'antidépresseur est aussi raisonnable (CANMAT 2023)."));
    if (A.nEchecs >= 2) u.append(el("li", null, A.nEchecs + " échecs à dose et durée adéquates : dépression difficile à traiter. Les options d'appoint et l'eskétamine sont affichées (CANMAT 2023; monographie de Spravato)."));
    A.penalisees.forEach(f => u.append(el("li", null, "2 échecs avec des " + f + " : les autres " + f + " perdent 1 point (petit avantage au changement de classe, Papakostas 2008).")));
    for (const id of ajoutees) if (A.derives[id]) u.append(el("li", null, A.derives[id].join("; ") + " → ligne « " + LIGNES[id].libelle + " » appliquée."));
    Object.keys(A.bonus).forEach(id => u.append(el("li", null, "Bonne réponse antérieure à " + minuscule(nomMol(id)) + " : +2 points (CANMAT 2023).")));
    A.messages.forEach(t => u.append(el("li", null, t)));
    if (A.horsTableau) u.append(el("li", null, "Molécules hors tableau : elles comptent dans le nombre d'échecs et leurs effets indésirables appliquent les lignes correspondantes, sans autre effet sur le classement."));
    if (u.children.length) s.append(u);
    return s;
  }

  function maj() {
    const ids = cochees(), essais = lireEssais();
    const n = ids.length + essais.length;
    const parties = [];
    if (ids.length) parties.push(ids.length + (ids.length > 1 ? " caractéristiques" : " caractéristique"));
    if (essais.length) parties.push(essais.length + (essais.length > 1 ? " essais" : " essai"));
    compte.textContent = parties.join(" · ");
    voirTop.textContent = "";
    // Nombre de cases cochées par section.
    groupes.forEach(g => { const k = g.querySelectorAll('input[name="c"]:checked').length, nb = g.querySelector(".nb");
      nb.textContent = k ? k + (k > 1 ? " cochées" : " cochée") : ""; nb.classList.toggle("actif", k > 0); });
    nbEssais.textContent = essais.length ? essais.length + (essais.length > 1 ? " essais" : " essai") : "facultatif";
    nbEssais.classList.toggle("actif", essais.length > 0);
    sortie.replaceChildren();
    if (!n) {
      sortie.append(el("p", "vide", "Cochez au moins une caractéristique du patient ou décrivez un essai antérieur pour obtenir le classement."));
      etat.textContent = "";
      afficherBouton();
      return;
    }

    // Lignes ajoutées par les essais : effets indésirables rapportés, et « réponse partielle ou dépression résistante » après un échec.
    const A = analyser(essais), origine = {};
    const ajoutees = Object.keys(A.derives).filter(id => !ids.includes(id));
    ajoutees.forEach(id => { origine[id] = "d'après les essais : " + A.derives[id].join("; "); });
    if (A.nEchecs >= 1 && !ids.includes("resistante")) {
      ajoutees.push("resistante");
      origine.resistante = "d'après les essais : " + A.nEchecs + (A.nEchecs > 1 ? " échecs" : " échec");
    }
    const eff = [...ids, ...ajoutees];

    const ret = el("p", "retenues");
    ret.append(el("b", null, "Caractéristiques retenues (" + eff.length + ") : "),
      eff.length ? eff.map(id => LIGNES[id].libelle + (origine[id] ? " (d'après les essais)" : "")).join(" · ") : "aucune");
    sortie.append(ret);
    if (essais.length) sortie.append(bilanEssais(A, essais, ajoutees));

    // Agents d'usage restreint : selon les lignes; l'eskétamine exige 2 échecs (ou la case cochée, ou un épisode grave).
    const admissible = m => {
      if (m.section === "principal") return true;
      if (m.id === "esk") return ids.includes("urgent") || ids.includes("resistante") || A.nEchecs >= 2 || !!A.bonus.esk;
      return m.conditions.some(c => eff.includes(c)) || (m.section === "appoint" && !!A.bonus[m.id]);
    };
    const tous = AD.molecules.map(m => evaluer(m, eff, A, origine));
    const ecartees = tous.filter(r => r.ecart.length && admissible(r.m));
    const principaux = classer(tous.filter(r => r.m.section === "principal" && !r.ecart.length));
    const top = principaux.slice(0, 5), reste = principaux.slice(5);
    const ref = Math.max(1, principaux.length ? principaux[0].pts : 1);
    principaux.forEach(r => { r.ref = ref; });
    voirTop.textContent = top.length ? top.slice(0, 2).map(r => r.m.dci).join(", ") + (top.length > 2 ? "…" : "") : "";

    if (!top.length) {
      sortie.append(el("p", "vide", "Toutes les molécules de 1re intention sont écartées (voir plus bas)."));
    } else {
      if (top.length < 5) sortie.append(el("p", "exaequo", "Seulement " + top.length + " molécule(s) de 1re intention restent après les exclusions."));
      top.forEach(r => sortie.append(carte(r, eff, true)));
      const memes = reste.filter(r => egal(r, top[top.length - 1]));
      if (memes.length) {
        const p = el("p", "exaequo");
        p.append(el("b", null, "Ex æquo avec le rang " + top[top.length - 1].rang + " : "), memes.map(r => r.m.dci).join(", ") + ".");
        sortie.append(p);
      }
      if (principaux.length > 1 && principaux.every(r => egal(r, principaux[0]))) {
        sortie.append(el("p", "exaequo", "Les caractéristiques cochées ne départagent pas les molécules de 1re intention."));
      }
    }

    const appoint = tous.filter(r => r.m.section === "appoint" && !r.ecart.length && admissible(r.m));
    if (appoint.length) {
      sortie.append(sectionRestreinte("Options d'appoint ou après échec d'un antidépresseur",
        "Proposées selon les caractéristiques cochées ou les essais antérieurs (réponse partielle, dépression résistante, épisode grave). Classées selon les mêmes points.", appoint, eff));
    }
    const pp = tous.filter(r => r.m.section === "postpartum" && !r.ecart.length && admissible(r.m));
    if (pp.length) {
      sortie.append(sectionRestreinte("Dépression du post-partum : traitement spécifique",
        "Proposée parce que la dépression du post-partum est cochée. Les antidépresseurs du top 5 demeurent des options.", pp, eff));
    }

    if (ecartees.length) {
      const s = el("section", "ecartees");
      s.append(el("h3", null, "Écartées (cote XX ou essai antérieur)"));
      const u = el("ul");
      ecartees.forEach(r => { const li = el("li"); li.append(el("b", null, r.m.dci), " — " + r.ecart.join("; ")); u.append(li); });
      s.append(u);
      sortie.append(s);
    }

    if (principaux.length > top.length) {
      const d = el("details", "complet");
      d.append(el("summary", null, "Classement complet des " + principaux.length + " molécules de 1re intention retenues"));
      const ol = el("ol");
      principaux.forEach(r => {
        const li = el("li");
        li.append(el("span", "rg", romain(r.rang) + "."), " " + r.m.dci + " — " + points(r.pts) + (r.nX ? " · " + r.nX + " X" : "") + (r.nOO ? " · " + r.nOO + " OO" : ""));
        ol.append(li);
      });
      d.append(ol);
      sortie.append(d);
    }

    etat.textContent = top.length ? "Top 5 mis à jour : " + top.map(r => r.m.dci).join(", ") + "." : "Aucune molécule de 1re intention retenue.";
    afficherBouton();
  }

  /* Bouton flottant « Voir le top 5 » : seulement si quelque chose est saisi et que les résultats ne sont pas à l'écran. */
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
