/* Outil d'aide à la décision : top 5 des méthodes contraceptives selon les préférences et les antécédents de la patiente (tableau
   2026 : critères d'admissibilité médicale et monographies canadiennes); une seule place pour les pilules combinées, comparées entre
   elles dans une section à part avec le schéma conseillé; statut RAMQ. Sans case cochée, classement selon l'efficacité.
   Données : donnees.js (généré par outils/contraception/choix.py). Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const D = window.CON;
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
  const ORDRE = D.molecules.map(m => m.id);
  const NB_COC = D.molecules.filter(m => m.bloc === "coc").length;
  const ISSUES = [["effets", "Effets indésirables"], ["oublis", "Oublis ou grossesse sous la méthode"], ["bonne", "Bonne expérience"]];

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
  const minuscule = t => (t.length > 1 && t[1] === t[1].toLowerCase() ? t[0].toLowerCase() + t.slice(1) : t);
  const pousser = (o, k, v) => { (o[k] = o[k] || []).push(v); };
  const pourcent = v => String(v).replace(".", ",") + " %";
  const combine = id => (MOL[id] && (MOL[id].bloc === "coc" || MOL[id].bloc === "nono")) || id === "autrecoc" || id === "autreanneau";
  const estCoc = r => r.m.bloc === "coc";

  /* ---------------------------------------------------------------- méthodes déjà essayées : saisie */
  let nEssais = 0;
  const issueDe = b => (b.querySelector(".e-issue input:checked") || {}).value || "";

  function blocEssai() {
    const n = ++nEssais, b = el("div", "essai");
    const tete = el("div", "essai-tete"), titre = el("b", "essai-titre", "Méthode essayée");
    const retirer = el("button", "retirer", "Retirer");
    retirer.type = "button";
    retirer.addEventListener("click", () => { b.remove(); numeroter(); maj(); ajouter.focus(); });
    tete.append(titre, retirer);

    const champ = el("label", "champ");
    const sel = el("select", "e-mol");
    sel.append(new Option("— choisir la méthode —", ""));
    for (const [t, l] of [...D.blocs.map(([b, t]) => [t, D.molecules.filter(m => m.bloc === b)]), ["Autres", E.autres]]) {
      const g = document.createElement("optgroup"); g.label = t;
      l.forEach(m => g.append(new Option(m.dci, m.id)));
      sel.append(g);
    }
    champ.append(el("span", "champ-lib", "Méthode"), sel);

    const issue = el("fieldset", "e-issue");
    issue.append(el("legend", null, "Expérience"));
    ISSUES.forEach(([v, t]) => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "radio"; i.name = "issue-" + n; i.value = v; l.append(i, el("span", null, t)); issue.append(l); });

    const effets = el("fieldset", "e-effets");
    effets.append(el("legend", null, "Effets indésirables"));
    E.effets.forEach(x => { const l = el("label", "opt"), i = document.createElement("input"); i.type = "checkbox"; i.value = x.id; i.className = "e-effet"; l.append(i, el("span", null, x.libelle)); effets.append(l); });
    effets.hidden = true;

    b.addEventListener("change", () => { effets.hidden = issueDe(b) !== "effets"; });
    b.append(tete, champ, issue, effets);
    return b;
  }
  function numeroter() {
    [...listeEssais.querySelectorAll(".essai")].forEach((b, k) => {
      b.querySelector(".essai-titre").textContent = "Méthode essayée " + (k + 1);
      b.querySelector(".retirer").setAttribute("aria-label", "Retirer la méthode essayée " + (k + 1));
    });
  }
  const lireEssais = () => [...listeEssais.querySelectorAll(".essai")].map(b => ({
    mol: b.querySelector(".e-mol").value, issue: issueDe(b),
    effets: [...b.querySelectorAll(".e-effet:checked")].map(i => i.value) })).filter(e => e.mol && e.issue);

  /* ---------------------------------------------------------------- méthodes déjà essayées : ce qu'elles changent */
  function analyser(essais) {
    const A = { exclu: {}, bonus: {}, derives: {}, messages: [] };
    essais.forEach(e => {
      const nom = nomMol(e.mol);
      if (e.issue === "effets") {
        const libs = e.effets.map(x => EFFETS[x].libelle);
        pousser(A.exclu, e.mol, "mal tolérée lors d'un essai antérieur" + (libs.length ? " (" + libs.join(", ") + ")" : ""));
        for (const x of e.effets) {
          const ef = EFFETS[x];
          if (ef.ligne) pousser(A.derives, ef.ligne, ef.libelle + " sous " + minuscule(nom));
          const vise = ef.si === "combine" ? combine(e.mol) : (ef.si || []).includes(e.mol);
          if (ef.conseil && vise && !A.messages.includes(ef.conseil)) A.messages.push(ef.conseil);
        }
      } else if (e.issue === "oublis") {
        pousser(A.derives, "longue", "oublis ou grossesse sous " + minuscule(nom));
      } else if (e.issue === "bonne") {
        if (MOL[e.mol]) A.bonus[e.mol] = 2;
        else A.messages.push("Bonne expérience antérieure : " + minuscule(nom) + " (hors tableau) ne figure pas dans le classement.");
      }
    });
    A.horsTableau = essais.some(e => AUTRES[e.mol] && e.issue === "effets");
    return A;
  }

  /* ---------------------------------------------------------------- pointage et classement */
  function evaluer(m, ids, A, origine) {
    const P = M.pointer(m, ids, id => LIGNES[id].libelle + (origine[id] ? " (" + origine[id] + ")" : ""));
    const r = { m, pts: P.pts, nX: P.nX, nOO: P.nOO, pour: P.pour, contre: P.contre, ecart: P.ecart, notes: new Set([...m.renvois, ...P.renvois]),
      essai: !!A.exclu[m.id] };
    if (A.exclu[m.id]) r.ecart.push(...A.exclu[m.id]);
    if (A.bonus[m.id]) { r.pts += A.bonus[m.id]; r.pour.push({ cote: "essai", lib: "bonne expérience lors d'un essai antérieur", p: A.bonus[m.id] }); }
    r.pour.sort((a, b) => b.p - a.p);
    return r;
  }
  const ramq = r => (r.m.ramq ? 1 : 0);
  // Méthodes : à pointage égal, la plus efficace en usage courant (rang 1 : DIU et implant; 2 : injection; 3 : pilules, timbre, anneau).
  const eff = r => r.m.efficacite.rang;
  const egal = (a, b) => a.pts === b.pts && a.nX === b.nX && eff(a) === eff(b) && a.nOO === b.nOO && ramq(a) === ramq(b);
  const comparer = (a, b) => (b.pts - a.pts) || (a.nX - b.nX) || (eff(a) - eff(b)) || (b.nOO - a.nOO) || (ramq(b) - ramq(a)) ||
    (ORDRE.indexOf(a.m.id) - ORDRE.indexOf(b.m.id));
  // Pilules combinées entre elles : à pointage égal, le risque relatif de TEV le plus faible (lévonorgestrel, norgestimate).
  const egalCoc = (a, b) => a.pts === b.pts && a.nX === b.nX && a.m.tev === b.m.tev && a.nOO === b.nOO;
  const comparerCoc = (a, b) => (b.pts - a.pts) || (a.nX - b.nX) || (a.m.tev - b.m.tev) || (b.nOO - a.nOO) ||
    (ORDRE.indexOf(a.m.id) - ORDRE.indexOf(b.m.id));
  /* Trie l et retourne les rangs (Map) et les ex æquo (Set), sans toucher aux objets (une pilule figure dans deux classements). */
  function classer(l, cmp, eq) {
    l.sort(cmp);
    const rang = new Map(), exaequo = new Set();
    l.forEach((r, k) => {
      rang.set(r, k && eq(r, l[k - 1]) ? rang.get(l[k - 1]) : k + 1);
      if ((k > 0 && eq(r, l[k - 1])) || (k < l.length - 1 && eq(r, l[k + 1]))) exaequo.add(r);
    });
    return { l, rang, exaequo };
  }

  const raison = x => M.raison(x, x.cote === "essai");

  /* Fiche d'une méthode : raisons, efficacité, durée, saignements, fertilité, place, puis le détail sur demande. */
  function carte(r, ids, C, ref, note) {
    const m = r.m, f = m.fiche;
    const a = el("article", "carte");
    const tete = el("div", "tete-carte");
    const rg = el("span", "rang", romain(C.rang.get(r)) + ".");
    const ex = C.exaequo.has(r);
    rg.title = ex ? "Rang " + C.rang.get(r) + " (ex æquo)" : "Rang " + C.rang.get(r);
    tete.append(rg);
    const nom = el("div", "nom"), h3 = el("h3");
    h3.append(m.dci);
    if (ex) h3.append(" ", el("span", "eq", "ex æquo"));
    nom.append(h3); if (m.marque) nom.append(el("span", "mq", m.marque));
    const pt = el("span", "pts" + (r.pts > 0 ? " plus" : r.pts < 0 ? " moins" : ""), signe(r.pts));
    pt.append(el("small", null, Math.abs(r.pts) > 1 ? " points" : " point"));
    tete.append(nom, pt);
    // Jauge : le pointage comparé à celui de la première méthode.
    const jauge = el("div", "jauge"), barre = el("span");
    jauge.setAttribute("aria-hidden", "true");
    barre.style.width = (r.pts > 0 ? Math.max(4, Math.round(100 * r.pts / Math.max(1, ref))) : 0) + "%";
    jauge.append(barre);
    a.append(tete, jauge);

    const corps = el("div", "corps");
    const info = el("p", "info");
    info.append(el("b", null, f.classe), " · " + m.blocNom + " · " + pourcent(m.efficacite.courant) + " de grossesses la 1re année · " +
      (m.ramq ? "RAMQ : inscrit" : "RAMQ : non remboursé"));
    corps.append(info);
    if (note) corps.append(note);
    if (!m.ramq) corps.append(el("p", "note-r", "Couverture : " + f.ramq));

    if (r.pour.length || r.contre.length) {
      const d = el("div", "raisons");
      if (r.pour.length) {
        d.append(el("p", "st", "Pour cette patiente"));
        const u = el("ul", "pour"); r.pour.forEach(x => u.append(raison(x))); d.append(u);
      }
      if (r.contre.length) {
        d.append(el("p", "st", "À surveiller"));
        const u = el("ul", "contre"); r.contre.forEach(x => u.append(raison(x))); d.append(u);
      }
      corps.append(d);
    } else if (ids.length) {
      corps.append(el("p", "neutre", "Ni avantage ni désavantage particulier pour les caractéristiques cochées."));
    }

    const dl = el("dl", "poso");
    for (const [t, v] of [["Efficacité", f.efficacite], ["Durée ou rythme", f.duree], ["Saignements", f.saignements], ["Fertilité", f.retour]]) {
      dl.append(el("dt", null, t), el("dd", null, v));
    }
    corps.append(dl);

    const ajust = M.ajustements(m, ids);
    if (ajust.length) {
      corps.append(el("p", "st", "Précisions pour cette patiente"));
      const u = el("ul", "ajust"); ajust.forEach(t => u.append(el("li", null, t))); corps.append(u);
    }
    corps.append(el("p", "prise", "Place : " + f.place));

    const det = el("details");
    det.append(el("summary", null, "Début, oublis, contre-indications, surveillance, arrêt et couverture"));
    for (const [t, v] of [["Présentations", f.formes], ["Indications au Canada", f.indications], ["Début (méthode d'appoint)", f.debut],
      ["Oubli ou retard", f.oubli], ["Contre-indications", f.ci], ["Effets et surveillance", f.surveillance], ["Arrêt", f.arret],
      ["Couverture RAMQ", f.ramq]]) {
      const p = el("p"); p.append(el("b", null, t + " : "), v); det.append(p);
    }
    const notes = [...r.notes].filter(x => D.renvois[x]).sort();
    if (notes.length) {
      const u = el("ul", "notes");
      notes.forEach(x => { const li = el("li"); li.append(el("b", null, x), " " + D.renvois[x]); u.append(li); });
      det.append(u);
    }
    corps.append(det);

    const lien = el("a", "fiche", "Fiche complète dans le guide PDF" + (m.page ? " (p. " + m.page + ")" : ""));
    lien.href = D.pdf + (m.page ? "#page=" + m.page : "");
    lien.type = "application/pdf";
    corps.append(lien);
    a.append(corps);
    return a;
  }

  /* Rappels : ITS et précautions avant de commencer, puis selon les lignes cochées. */
  function sectionRappels(ids) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "À retenir"));
    const u = el("ul");
    D.rappels.forEach(x => { if (!x.ligne || ids.includes(x.ligne)) u.append(el("li", null, x.texte)); });
    s.append(u);
    return s;
  }

  /* Bilan des méthodes déjà essayées, au-dessus du classement. */
  function bilanEssais(A, essais, ajoutees) {
    const s = el("section", "bilan-essais");
    s.append(el("h3", null, "Méthodes déjà essayées (" + essais.length + ")"));
    const u = el("ul");
    for (const id of ajoutees) if (A.derives[id]) u.append(el("li", null, A.derives[id].join("; ") + " → ligne « " + LIGNES[id].libelle + " » appliquée."));
    Object.keys(A.bonus).forEach(id => u.append(el("li", null, "Bonne expérience antérieure : " + minuscule(nomMol(id)) + " +2 points.")));
    A.messages.forEach(t => u.append(el("li", null, t)));
    if (A.horsTableau) u.append(el("li", null, "Méthodes hors tableau : leurs effets indésirables appliquent les lignes correspondantes, sans autre effet sur le classement."));
    if (u.children.length) s.append(u);
    return s;
  }

  /* Écartées : regroupées quand les raisons sont les mêmes (p. ex. toutes les méthodes combinées et la migraine avec aura). */
  function sectionEcartees(l) {
    const s = el("section", "ecartees");
    s.append(el("h3", null, "Écartées (cote XX ou essai antérieur)"));
    const u = el("ul"), grp = new Map();
    l.forEach(r => { const k = r.ecart.join("; "); if (!grp.has(k)) grp.set(k, []); grp.get(k).push(r.m.dci); });
    grp.forEach((noms, raisons) => { const li = el("li"); li.append(el("b", null, noms.join(", ")), " — " + raisons); u.append(li); });
    s.append(u);
    return s;
  }

  /* Schéma de la pilule combinée : prolongé ou continu si une ligne cochée le justifie, sinon au choix. */
  function schema(ids) {
    const motifs = D.continu.filter(id => ids.includes(id));
    const p = el("p", "exaequo");
    if (motifs.length) {
      p.append(el("b", null, "Schéma prolongé ou continu conseillé"),
        " (" + motifs.map(id => (id === "migraine" ? "migraine sans aura" : LIGNES[id].libelle)).join(" · ") + ") : toute pilule monophasique " +
        "peut se prendre sans semaine sans hormone (Seasonale® : 84 comprimés actifs); pas Tri-Cira® (triphasique). Saignements " +
        "intercurrents fréquents les premiers mois : pause de 4 jours possible après au moins 21 comprimés actifs, sans dépasser 7 jours " +
        "sans hormone (INSPQ 2024).");
    } else {
      p.append(el("b", null, "Schéma au choix"),
        " : cyclique (21 ou 24 comprimés actifs, puis la pause) ou prolongé et continu, d'efficacité et d'innocuité semblables, avec moins " +
        "de jours de saignement (Edelman 2014; INSPQ 2024). Le triphasique (Tri-Cira®) ne se prête pas au schéma continu.");
    }
    return p;
  }

  /* Choisir la pilule combinée : les pilules admissibles classées entre elles, le schéma et les pilules écartées. */
  function sectionPilule(C, ecartees, ids, dansTop) {
    const s = el(dansTop ? "section" : "details", dansTop ? "section-r complet" : "complet");
    s.id = "pilule";
    const titre = "Choisir la pilule combinée";
    if (dansTop) s.append(el("h3", null, titre));
    else s.append(el("summary", null, titre + " : " + C.l.length + " pilule" + (C.l.length > 1 ? "s admissibles" : " admissible") + ", classées entre elles"));
    s.append(el("p", "intro-r", "Par défaut, le lévonorgestrel (risque de TEV le plus faible, de Bastos 2014); 20 µg d'éthinylestradiol (EE) si nausées ou " +
      "tension mammaire, 30 µg si saignements intercurrents (Gallo 2013). La meilleure pilule pour cette patiente :"));
    const ol = el("ol", "liste-pilules");
    C.l.forEach(r => {
      const li = el("li");
      li.append(el("span", "rg", romain(C.rang.get(r)) + "."), " ", el("b", null, r.m.dci), (r.m.marque ? " " + r.m.marque : "") + " — " + points(r.pts) +
        (C.exaequo.has(r) ? " (ex æquo)" : ""));
      const pour = r.pour.map(x => x.lib + " (" + signe(x.p) + ")"), contre = r.contre.map(x => x.lib + " (" + signe(x.p) + ")");
      if (pour.length) li.append(" · pour : " + pour.join("; "));
      if (contre.length) li.append(" · à surveiller : " + contre.join("; "));
      if (!r.m.continu) li.append(" · triphasique, pas en schéma continu");
      if (r.m.page) {
        const a = el("a", null, "fiche p. " + r.m.page);
        a.href = D.pdf + "#page=" + r.m.page; a.type = "application/pdf";
        li.append(" · ", a);
      }
      ol.append(li);
    });
    s.append(ol);
    s.append(schema(ids));
    if (ecartees.length) {
      const p = el("p", "exaequo");
      p.append(el("b", null, "Pilules écartées : "), ecartees.map(r => r.m.dci).join(", ") + " (raisons plus bas).");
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
    groupes.forEach(g => { const k = g.querySelectorAll('input[name="c"]:checked').length, nb = g.querySelector(".nb");
      nb.textContent = k ? k + (k > 1 ? " cochées" : " cochée") : ""; nb.classList.toggle("actif", k > 0); });
    nbEssais.textContent = essais.length ? essais.length + (essais.length > 1 ? " essais" : " essai") : "facultatif";
    nbEssais.classList.toggle("actif", essais.length > 0);
    sortie.replaceChildren();

    // Lignes ajoutées par les méthodes déjà essayées : effets indésirables, oublis.
    const A = analyser(essais), origine = {};
    const ajoutees = Object.keys(A.derives).filter(id => !ids.includes(id));
    ajoutees.forEach(id => { origine[id] = "d'après les essais : " + A.derives[id].join("; "); });
    const effectives = [...ids, ...ajoutees];

    const ret = el("p", "retenues");
    if (effectives.length) {
      ret.append(el("b", null, "Caractéristiques retenues (" + effectives.length + ") : "),
        effectives.map(id => LIGNES[id].libelle + M.detail(id) + (origine[id] ? " (d'après les essais)" : "")).join(" · "));
    } else {
      ret.append(el("b", null, "Classement de départ : "), "efficacité en usage courant (Trussell 2011), sans autre critère. " +
        "Cochez les préférences et les antécédents de la patiente pour l'adapter.");
    }
    sortie.append(ret);
    sortie.append(sectionRappels(effectives));
    if (essais.length) sortie.append(bilanEssais(A, essais, ajoutees));

    const tous = D.molecules.map(m => evaluer(m, effectives, A, origine));
    const ecartees = tous.filter(r => r.ecart.length);
    const valides = tous.filter(r => !r.ecart.length);
    // Pilules combinées : une seule place dans le top 5, la mieux classée entre elles.
    const P = classer(valides.filter(estCoc), comparerCoc, egalCoc);
    const C = classer(valides.filter(r => !estCoc(r) || r === P.l[0]), comparer, egal);
    const top = C.l.slice(0, 5), reste = C.l.slice(5);
    const ref = C.l.length ? C.l[0].pts : 1;
    const cocTop = top.find(estCoc);
    voirTop.textContent = top.length ? top.slice(0, 2).map(r => r.m.dci).join(", ") + (top.length > 2 ? "…" : "") : "";

    if (!top.length) {
      sortie.append(el("p", "vide", "Aucune méthode n'est retenue après les exclusions (voir plus bas)."));
    } else {
      if (top.length < 5) sortie.append(el("p", "exaequo", "Seulement " + top.length + " méthode(s) admissible(s) après les exclusions."));
      let vu = false;
      top.forEach(r => {
        let note = null;
        if (r === cocTop) {
          note = el("p", "note-essai");
          const lien = el("a", null, "Choisir la pilule combinée");
          lien.href = "#pilule";
          note.append("Représente les pilules combinées : les " + P.l.length + " pilules admissibles sont comparées plus bas (« ", lien, " »).");
        }
        if (!vu && r.pts < 0 && top[0].pts >= 0) { vu = true; sortie.append(el("p", "exaequo", "Pointage négatif : plus d'inconvénients que d'avantages pour les caractéristiques cochées.")); }
        sortie.append(carte(r, effectives, C, ref, note));
      });
      const dernier = top[top.length - 1];
      const memes = reste.filter(r => egal(r, dernier));
      if (memes.length) {
        const p = el("p", "exaequo");
        p.append(el("b", null, "Ex æquo avec le rang " + C.rang.get(dernier) + " : "), memes.map(r => r.m.dci).join(", ") + ".");
        sortie.append(p);
      }
    }

    const cocEcartees = ecartees.filter(estCoc);
    if (P.l.length) sortie.append(sectionPilule(P, cocEcartees, effectives, !!cocTop));
    else sortie.append(el("p", "exaequo", "Aucune pilule combinée ne convient à cette patiente (voir les méthodes écartées)."));
    if (ecartees.length) sortie.append(sectionEcartees(ecartees));

    if (C.l.length > top.length) {
      const d = el("details", "complet");
      d.append(el("summary", null, "Classement complet des " + C.l.length + " méthodes admissibles" + (P.l.length > 1 ? " (une seule pilule combinée)" : "")));
      const ol = el("ol");
      C.l.forEach(r => {
        const li = el("li");
        li.append(el("span", "rg", romain(C.rang.get(r)) + "."), " " + r.m.dci + " — " + points(r.pts) + (r.nX ? " · " + r.nX + " X" : "") +
          (r.nOO ? " · " + r.nOO + " OO" : "") + " · " + pourcent(r.m.efficacite.courant) + (r.m.ramq ? "" : " · non remboursé RAMQ"));
        ol.append(li);
      });
      d.append(ol);
      sortie.append(d);
    }

    etat.textContent = top.length ? "Top 5 mis à jour : " + (top[0].pts < 0 ? top : top.filter(r => r.pts >= 0)).map(r => r.m.dci).join(", ") + "." : "Aucune méthode retenue.";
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
