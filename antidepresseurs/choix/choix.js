/* Outil d'aide à la décision : top 5 des antidépresseurs selon le profil du patient (tableau 2026).
   Données : donnees.js (généré par outils/antidepresseurs/choix.py). Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const AD = window.AD;
  const form = document.getElementById("profil");
  if (!AD || !form) return;

  const POINTS = { OO: 2, O: 1, X: -2 };
  const sortie = document.getElementById("sortie"), etat = document.getElementById("etat");
  const voir = document.getElementById("voir"), compte = document.getElementById("compte"), resultats = document.getElementById("resultats");
  const LIGNES = Object.fromEntries(AD.lignes.map(l => [l.id, l]));
  const ORDRE = AD.molecules.map(m => m.id);
  const EXCLUSIFS = { moins18: "plus65", plus65: "moins18" };

  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }
  const signe = p => (p > 0 ? "+" + p : p < 0 ? "−" + Math.abs(p) : "0");
  const points = p => signe(p) + (Math.abs(p) > 1 ? " points" : " point");
  const cochees = () => [...form.querySelectorAll('input[name="c"]:checked')].map(i => i.value);

  /* Pointage d'une molécule pour les caractéristiques cochées. */
  function evaluer(m, ids) {
    const r = { m, pts: 0, nX: 0, nOO: 0, pour: [], contre: [], xx: [], notes: new Set(m.renvois) };
    for (const id of ids) {
      const l = LIGNES[id], c = l && l.c[m.id];
      if (!c) continue;
      c.renvois.forEach(x => r.notes.add(x));
      if (c.cote === "XX") { r.xx.push(l); continue; }
      if (!c.cote) continue;
      const p = POINTS[c.cote];
      r.pts += p;
      if (c.cote === "X") r.nX++;
      if (c.cote === "OO") r.nOO++;
      (p > 0 ? r.pour : r.contre).push({ l, cote: c.cote, p });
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
    li.append(el("span", "cote", x.cote), el("span", "lib", x.l.libelle), el("span", "pt", signe(x.p)));
    return li;
  }

  /* Fiche d'une molécule : raisons, posologie, ajustements, mises en garde, lien vers le guide. */
  function carte(r, ids, avecRang) {
    const m = r.m, f = m.fiche;
    const a = el("article", "carte" + (m.nouveau ? " nouveau" : ""));
    const tete = el("div", "tete-carte");
    if (avecRang) {
      const rg = el("span", "rang", String(r.rang));
      rg.title = r.exaequo ? "Rang " + r.rang + " (ex æquo)" : "Rang " + r.rang;
      tete.append(rg);
    }
    const h3 = el("h3");
    h3.append(m.dci + " ", el("span", "mq", m.marque));
    if (avecRang && r.exaequo) h3.append(" ", el("span", "eq", "ex æquo"));
    tete.append(h3, el("span", "pts" + (r.pts > 0 ? " plus" : r.pts < 0 ? " moins" : ""), points(r.pts)));
    a.append(tete);

    const corps = el("div", "corps");
    const info = el("p", "info");
    info.append(el("b", null, f.classe));
    if (m.section === "principal") info.append(" · 1re intention (CANMAT 2023)");
    info.append(" · RAMQ : ", m.ramq === "O" ? "inscrit à la Liste" : el("span", "non", "non inscrit"), " (vérifier la Liste en vigueur)");
    corps.append(info);
    if (m.note) corps.append(el("p", "note-r", m.note));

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
    s.append(el("h3", null, titre), el("p", "intro", intro));
    classer(liste).forEach(r => s.append(carte(r, ids, false)));
    return s;
  }

  function maj() {
    const ids = cochees();
    compte.textContent = ids.length ? "(" + ids.length + ")" : "";
    sortie.replaceChildren();
    if (!ids.length) {
      sortie.append(el("p", "vide", "Cochez au moins une caractéristique du patient pour obtenir le classement."));
      etat.textContent = "";
      afficherBouton();
      return;
    }
    const ret = el("p", "retenues");
    ret.append(el("b", null, "Caractéristiques retenues (" + ids.length + ") : "), ids.map(id => LIGNES[id].libelle).join(" · "));
    sortie.append(ret);

    const tous = AD.molecules.map(m => evaluer(m, ids));
    const ecartees = tous.filter(r => r.xx.length && (r.m.section === "principal" || r.m.conditions.some(c => ids.includes(c))));
    const principaux = classer(tous.filter(r => r.m.section === "principal" && !r.xx.length));
    const top = principaux.slice(0, 5), reste = principaux.slice(5);

    if (!top.length) {
      sortie.append(el("p", "vide", "Toutes les molécules de 1re intention sont écartées par les caractéristiques cochées (voir plus bas)."));
    } else {
      if (top.length < 5) sortie.append(el("p", "exaequo", "Seulement " + top.length + " molécule(s) de 1re intention restent après les exclusions."));
      top.forEach(r => sortie.append(carte(r, ids, true)));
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

    const appoint = tous.filter(r => r.m.section === "appoint" && !r.xx.length && r.m.conditions.some(c => ids.includes(c)));
    if (appoint.length) {
      sortie.append(sectionRestreinte("Options d'appoint ou après échec d'un antidépresseur",
        "Proposées parce qu'une réponse partielle, une dépression résistante ou un épisode grave est coché. Classées selon les mêmes points.", appoint, ids));
    }
    const pp = tous.filter(r => r.m.section === "postpartum" && !r.xx.length && r.m.conditions.some(c => ids.includes(c)));
    if (pp.length) {
      sortie.append(sectionRestreinte("Dépression du post-partum : traitement spécifique",
        "Proposée parce que la dépression du post-partum est cochée. Les antidépresseurs du top 5 demeurent des options.", pp, ids));
    }

    if (ecartees.length) {
      const s = el("section", "ecartees");
      s.append(el("h3", null, "Écartées (cote XX : fortement désavantageux ou contre-indiqué)"));
      const u = el("ul");
      ecartees.forEach(r => { const li = el("li"); li.append(el("b", null, r.m.dci), " — " + r.xx.map(l => l.libelle).join("; ")); u.append(li); });
      s.append(u);
      sortie.append(s);
    }

    if (principaux.length > top.length) {
      const d = el("details", "complet");
      d.append(el("summary", null, "Classement complet des " + principaux.length + " molécules de 1re intention retenues"));
      const ol = el("ol");
      principaux.forEach(r => {
        const li = el("li");
        li.append(el("span", "rg", r.rang + "."), " " + r.m.dci + " — " + points(r.pts) + (r.nX ? " · " + r.nX + " X" : "") + (r.nOO ? " · " + r.nOO + " OO" : ""));
        ol.append(li);
      });
      d.append(ol);
      sortie.append(d);
    }

    etat.textContent = top.length ? "Top 5 mis à jour : " + top.map(r => r.m.dci).join(", ") + "." : "Aucune molécule de 1re intention retenue.";
    afficherBouton();
  }

  /* Bouton flottant « Voir le top 5 » : seulement si des cases sont cochées et que les résultats ne sont pas à l'écran. */
  let resultatsVisibles = false;
  function afficherBouton() { voir.hidden = !cochees().length || resultatsVisibles; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(e => { resultatsVisibles = e[0].isIntersecting; afficherBouton(); }).observe(resultats);
  }

  form.addEventListener("change", e => {
    const t = e.target;
    if (t.checked && EXCLUSIFS[t.value]) { const autre = form.querySelector('input[value="' + EXCLUSIFS[t.value] + '"]'); if (autre) autre.checked = false; }
    maj();
  });
  form.addEventListener("reset", () => setTimeout(maj, 0));
  form.addEventListener("submit", e => e.preventDefault());
  maj();
})();
