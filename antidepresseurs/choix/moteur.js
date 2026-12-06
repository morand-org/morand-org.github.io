/* Moteur commun des outils d'aide à la décision (antidépresseurs, anxiété, douleur), chargé avant choix.js.
   - Échelle fine : le tableau garde ses symboles (OO, O, X, XX); le comparateur leur donne une valeur de +3 à −3
     (OO +2 ou +3, O +1, X −1, −2 ou −3; XX écarte la molécule). Valeurs et précisions : outils/<sujet>/comparateur.py.
   - Précisions facultatives sous certaines caractéristiques cochées (ex. quel substrat du CYP2D6); « non précisé » = cote du tableau.
   - Options avancées : chaque caractéristique cochée peut être secondaire (×½), importante (×1) ou essentielle (×2).
   - Raisons dépliables : niveau, justification de la ligne et sources.
   Rien n'est conservé ni transmis. */
(function () {
  "use strict";
  const DEFAUT = { OO: 2, O: 1, X: -2 };
  const NIVEAUX = { 3: "avantage majeur", 2: "avantage net", 1: "avantage", 0: "neutre", "-1": "prudence ou ajustement de dose",
    "-2": "désavantage", "-3": "désavantage majeur" };
  const POIDS = [["0.5", "secondaire", "×½"], ["1", "importante", "×1"], ["2", "essentielle", "×2"]];
  const NOM_POIDS = { 0.5: "secondaire", 1: "importante", 2: "essentielle" };

  function el(tag, cls, texte) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texte !== undefined) e.textContent = texte;
    return e;
  }
  /* +3, −1,5, 0 : signe typographique et virgule décimale. */
  function nombre(p) {
    const a = Math.abs(p), t = Number.isInteger(a) ? String(a) : a.toFixed(1).replace(".", ",");
    return (p > 0 ? "+" : p < 0 ? "−" : "") + t;
  }
  const coteDe = f => (f >= 2 ? "OO" : f === 1 ? "O" : f < 0 ? "X" : "");

  function creer(D, form, supplementaires) {
    const LIGNES = Object.fromEntries([...D.lignes, ...(supplementaires || [])].map(l => [l.id, l]));
    const REFS = D.refs || {};

    /* ------------------------------------------------------------ interface : bascule, précisions, importance */
    const bascule = el("label", "avance-bascule");
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.id = "avance"; cb.setAttribute("role", "switch");
    const txt = el("span", "avance-txt");
    txt.append(el("b", null, "Options avancées"), el("span", null, " : régler l'importance de chaque caractéristique cochée"));
    bascule.append(txt, cb);
    const premier = form.querySelector("fieldset.grp");
    if (premier) premier.before(bascule);

    const blocs = [];
    function pilules(nom, legende, choix, cls) {
      const fs = el("fieldset", cls);
      fs.append(el("legend", null, legende));
      choix.forEach(([v, t, defaut]) => {
        const l = el("label", "opt"), i = document.createElement("input");
        i.type = "radio"; i.name = nom; i.value = v; i.checked = i.defaultChecked = !!defaut;
        l.append(i, el("span", null, t));
        fs.append(l);
      });
      return fs;
    }
    form.querySelectorAll('input[name="c"]').forEach(input => {
      const id = input.value, l = LIGNES[id], label = input.closest(".crit");
      if (!l || !label) return;
      const boite = el("div", "detail-crit");
      let prec = null;
      if (l.q) {
        prec = pilules("q-" + id, l.q.texte, [["", "non précisé (cote du tableau)", true], ...l.q.options.map(o => [o.id, o.libelle])], "prec-crit");
        boite.append(prec);
      }
      const poids = pilules("p-" + id, "Importance", POIDS.map(([v, t, x]) => [v, t + " " + x, v === "1"]), "poids-crit");
      boite.append(poids);
      label.after(boite);
      blocs.push({ input, boite, prec, poids });
    });
    function synchroniser() {
      const av = cb.checked;
      form.classList.toggle("avance", av);
      blocs.forEach(b => {
        b.poids.hidden = !av;
        b.boite.hidden = !b.input.checked || (!b.prec && !av);
      });
    }
    form.addEventListener("change", synchroniser);
    // Mémos du formulaire (« affiche aussi… ») : masqués derrière un « i » cliquable.
    form.addEventListener("click", e => {
      const b = e.target.closest(".info-i");
      if (!b) return;
      e.preventDefault();
      const memo = b.nextElementSibling, ouvert = b.getAttribute("aria-expanded") === "true";
      if (memo) memo.hidden = ouvert;
      b.setAttribute("aria-expanded", String(!ouvert));
    });
    form.addEventListener("reset", () => setTimeout(() => {
      form.querySelectorAll(".info-i").forEach(b => { b.setAttribute("aria-expanded", "false"); if (b.nextElementSibling) b.nextElementSibling.hidden = true; });
      synchroniser();
    }, 0));
    synchroniser();

    /* ------------------------------------------------------------ lecture de l'état */
    function precision(id) {
      const l = LIGNES[id];
      if (!l || !l.q) return null;
      const i = form.querySelector('input[name="q-' + id + '"]:checked');
      return i && i.value ? l.q.options.find(o => o.id === i.value) || null : null;
    }
    function poids(id) {
      if (!cb.checked) return 1;
      const i = form.querySelector('input[name="p-' + id + '"]:checked');
      return i ? Number(i.value) : 1;
    }

    /* Case d'une ligne pour une molécule, compte tenu de la précision : {cote, f, renvois, precision, note, poids}.
       cote : "OO", "O", "X", "XX" ou "" (neutre); f : valeur fine (absente si XX ou neutre). */
    function cellule(id, mol) {
      const l = LIGNES[id];
      if (!l) return null;
      const c = l.c[mol] || { cote: "", renvois: [] };
      let cote = c.cote || "", f = cote && cote !== "XX" ? (c.f !== undefined ? c.f : DEFAUT[cote]) : undefined, note = "";
      const o = precision(id);
      if (o) {
        if (o.c && Object.prototype.hasOwnProperty.call(o.c, mol)) {
          const v = o.c[mol];
          if (v === "XX") { cote = "XX"; f = undefined; } else { cote = coteDe(v); f = v || undefined; }
        }
        if (cote) note = (o.notes && o.notes[mol]) || o.note || "";
      }
      return { cote, f, renvois: c.renvois || [], precision: o ? o.libelle : "", note, poids: poids(id) };
    }

    /* Suffixe d'une caractéristique retenue : précision et importance (options avancées). */
    function detail(id) {
      const o = precision(id), p = poids(id), t = [];
      if (o) t.push(o.libelle);
      if (cb.checked && p !== 1) t.push(NOM_POIDS[p]);
      return t.length ? " (" + t.join("; ") + ")" : "";
    }

    /* Raison affichée sur une fiche. x : {id, cote, lib, p, f, poids, precision} ou, pour les essais, {cote, lib, p}.
       Les raisons tirées d'une ligne du tableau se déplient : niveau, justification et sources. */
    function raison(x, special) {
      const li = el("li");
      const tete = [el("span", "cote" + (special ? " c-essai" : ""), x.cote), el("span", "lib", x.lib), el("span", "pt", nombre(x.p))];
      const l = x.id && LIGNES[x.id];
      if (!l || !l.just) { li.append(...tete); return li; }
      li.className = "deplie";
      const d = el("details", "r"), s = el("summary");
      s.append(...tete);
      d.append(s);
      const ex = el("div", "expl");
      const niv = el("p", "niv");
      niv.append(el("b", null, (NIVEAUX[x.f] || "") + " (" + nombre(x.f) + ")"));
      if (x.poids && x.poids !== 1) niv.append(" · caractéristique " + NOM_POIDS[x.poids] + " (" + POIDS.find(p => Number(p[0]) === x.poids)[2] + ") : " + nombre(x.p));
      if (x.precision) niv.append(" · précisé : " + x.precision);
      ex.append(niv, el("p", "just", l.just));
      const refs = (l.refs || []).filter(k => REFS[k]);
      if (refs.length) {
        ex.append(el("p", "st-src", refs.length > 1 ? "Sources" : "Source"));
        const u = el("ol", "srcs");
        refs.forEach(k => u.append(el("li", null, REFS[k])));
        ex.append(u);
      }
      d.append(ex);
      li.append(d);
      return li;
    }

    /* Ajustements propres au patient : âge, foie, rein (fiche) et notes des précisions choisies. */
    function ajustements(m, ids) {
      const f = m.fiche || {}, a = [];
      if (ids.includes("plus65") && f.ages) a.push(f.ages);
      if (ids.includes("foie") && f.ih) a.push(f.ih);
      if (ids.includes("rein") && f.ir) a.push(f.ir);
      ids.forEach(id => { const c = cellule(id, m.id); if (c && c.note && !a.includes(c.note)) a.push(c.note); });
      return a;
    }

    /* Pointage d'une molécule sur les lignes retenues. Retourne {pts, nX, nOO, pour, contre, ecart, renvois}.
       ignorer : lignes sans effet pour cette molécule; libelle(id) : texte de la raison. */
    function pointer(m, ids, libelle, ignorer) {
      const r = { pts: 0, nX: 0, nOO: 0, pour: [], contre: [], ecart: [], ecartIds: [], renvois: [] };
      for (const id of ids) {
        if (ignorer && ignorer.includes(id)) continue;
        const c = cellule(id, m.id);
        if (!c) continue;
        r.renvois.push(...c.renvois);
        const lib = libelle(id) + (c.precision ? " — " + c.precision : "");
        if (c.cote === "XX") { r.ecart.push(lib); r.ecartIds.push(id); continue; }
        if (!c.cote || !c.f) continue;
        const p = c.f * c.poids;
        r.pts += p;
        if (c.f < 0) r.nX++;
        if (c.f >= 2) r.nOO++;
        (p > 0 ? r.pour : r.contre).push({ id, cote: c.cote, lib, p, f: c.f, poids: c.poids, precision: c.precision });
      }
      return r;
    }

    return { cellule, precision, poids, detail, raison, ajustements, pointer, nombre, avance: () => cb.checked };
  }

  window.Moteur = { creer, nombre, NIVEAUX };
})();
