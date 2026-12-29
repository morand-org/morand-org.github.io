/* Suivi de grossesse : lit la visite (âge gestationnel, questions, examen, antécédents), dresse la checklist à partir de
   donnees.js (produit par outils/grossesse/page.py à partir de outils/grossesse/data.py), donne la conduite des réponses anormales
   et rédige une note très brève à copier au dossier. Rien n'est transmis ni conservé. */
(() => {
  "use strict";
  const G = window.GROSSESSE;
  const form = document.getElementById("profil");
  if (!G || !form) return;
  const $ = id => document.getElementById(id);
  const sortie = $("sortie"), etat = $("etat"), sur = $("sur"), voir = $("voir"), compte = $("compte"), resultats = $("resultats");
  const JOUR = 86400000, EPS = 1e-6, FIN = G.fin;
  const ORDRE = ["urgence", "jour", "48h", "traiter", "note"];
  const TYPES = Object.fromEntries(G.types);
  const Q = Object.fromEntries(G.questions.map(q => [q.id, q]));

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = window.MARQUES.nommer(String(txt));
    return n;
  }

  /* ------------------------------------------------------------ dates et âge gestationnel */
  const aMidi = d => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
  function lireDate(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null;
  }
  const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const plusJours = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const ecartJours = (a, b) => Math.round((a - b) / JOUR);
  // « 28 3/7 sem » (ou « 28 sem »).
  function fmtAG(j) {
    const s = Math.floor(j / 7), r = j % 7;
    return s + (r ? " " + r + "/7" : "") + " sem";
  }
  // Borne d'une fenêtre en semaines décimales → « 13 6/7 ».
  function fmtBorne(x) {
    const s = Math.floor(x + EPS), r = Math.round((x - s) * 7);
    return s + (r ? " " + r + "/7" : "");
  }

  /* ------------------------------------------------------------ formulaire */
  const valeur = nom => { const i = form.querySelector('input[name="' + nom + '"]:checked'); return i ? i.value : ""; };
  function nombre(id) {
    const v = $(id).value;
    if (v === "" || v == null) return null;
    const n = parseFloat(String(v).replace(",", "."));
    return isFinite(n) ? n : null;
  }
  let typeChoisi = false;

  // Âge gestationnel en jours, et DPA, selon le mode choisi.
  function lireAG() {
    const mode = valeur("mode") || "ag", auj = aMidi(new Date());
    if (mode === "ag") {
      const s = nombre("sem"), j = nombre("jours");
      if (s == null) return null;
      if (s < 0 || s !== Math.floor(s) || (j != null && (j < 0 || j > 6 || j !== Math.floor(j)))) return { erreur: "Vérifiez l'âge gestationnel (semaines entières, jours de 0 à 6)." };
      const jours = s * 7 + (j || 0);
      return { jours, dpa: plusJours(auj, 280 - jours), selon: "" };
    }
    const d = lireDate($(mode).value);
    if (!d) return null;
    const jours = mode === "dpa" ? 280 - ecartJours(d, auj) : ecartJours(auj, d);
    return { jours, dpa: mode === "dpa" ? d : plusJours(d, 280), selon: mode === "dpa" ? "" : "selon la DDM" };
  }

  function typeCourant(ag) {
    if (!typeChoisi && ag && !ag.erreur && ag.jours >= 0 && ag.jours <= FIN * 7) {
      const auto = ag.jours < 14 * 7 ? "init" : "suivi", r = form.querySelector('input[name="type"][value="' + auto + '"]');
      if (r && !r.checked) r.checked = true;
    }
    return valeur("type");
  }

  const pourType = (n, type) => !n.dataset.types || n.dataset.types.split(" ").includes(type || "suivi");

  function synchroniser() {
    const ag = lireAG(), type = typeCourant(ag), mode = valeur("mode") || "ag";
    const sem = ag && !ag.erreur ? ag.jours / 7 : null;
    form.querySelectorAll("[data-types]").forEach(n => {
      if (n.classList.contains("q")) return;
      n.hidden = !pourType(n, type);
    });
    form.querySelectorAll(".champs[data-mode]").forEach(c => { c.hidden = c.dataset.mode !== mode; });
    form.querySelectorAll(".q").forEach(q => {
      const d = +q.dataset.debut, f = +q.dataset.fin;
      let vis = pourType(q, type);
      if (vis && type !== "pp") vis = sem == null ? d === 0 : sem + EPS >= d && sem <= f + EPS;
      q.hidden = !vis;
    });
    form.querySelectorAll(".pas-pp").forEach(n => { n.hidden = type === "pp"; });
    form.querySelector(".pres").hidden = type === "pp" || sem == null || sem < 34;
    form.querySelectorAll(".detail-crit").forEach(d => {
      const c = form.querySelector('input[name="c"][value="' + d.dataset.pour + '"]');
      d.hidden = !c || !c.checked || !!c.closest("fieldset[hidden]");
    });
    // Ligne sous les champs : AG calculé et DPA.
    const calc = $("ag-calc");
    calc.textContent = "";
    calc.classList.remove("err");
    if (ag && ag.erreur) { calc.textContent = ag.erreur; calc.classList.add("err"); }
    else if (ag && (ag.jours < 0 || ag.jours > FIN * 7)) { calc.textContent = "Âge gestationnel hors limites (0 à " + FIN + " sem) : vérifiez la date."; calc.classList.add("err"); }
    else if (ag) calc.textContent = (mode === "ag" ? "DPA " + iso(ag.dpa) : fmtAG(ag.jours) + (mode === "ddm" ? " · DPA " + iso(ag.dpa) : "")) + " (aujourd'hui " + iso(aMidi(new Date())) + ")";
    // Compteurs des légendes.
    form.querySelectorAll("fieldset.grp").forEach(g => {
      const nb = g.querySelector("legend .nb");
      if (!nb) return;
      let t = "";
      if (g.id === "grp-g") t = type === "pp" ? "post-partum" : sem != null && ag.jours >= 0 && ag.jours <= FIN * 7 ? fmtAG(ag.jours) : "";
      else if (g.id === "grp-q") {
        const vis = [...g.querySelectorAll(".q")].filter(q => !q.hidden);
        const rep = vis.filter(q => q.querySelector("input:checked")).length;
        t = vis.length ? rep + " / " + vis.length : "";
      } else if (g.id === "grp-ex") {
        const n = ["tas", "poids", "hu", "bcf"].filter(id => nombre(id) != null && !$(id).closest("[hidden]")).length;
        t = n ? n + (n > 1 ? " mesures" : " mesure") : "";
      } else {
        const n = g.querySelectorAll('input[name="c"]:checked').length;
        t = n ? n + (n > 1 ? " cochées" : " cochée") : "";
      }
      nb.textContent = t;
      nb.classList.toggle("actif", !!t);
    });
    return { ag, type, sem };
  }

  // Mémos (« i ») : ouvrent la précision sans cocher la case.
  form.addEventListener("click", e => {
    const b = e.target.closest(".info-i");
    if (b) {
      e.preventDefault();
      const memo = b.nextElementSibling, ouvert = b.getAttribute("aria-expanded") === "true";
      if (memo) memo.hidden = ouvert;
      b.setAttribute("aria-expanded", String(!ouvert));
      return;
    }
    if (e.target.id === "normal") {
      form.querySelectorAll(".q").forEach(q => {
        if (q.hidden || q.querySelector("input:checked")) return;
        const r = q.querySelector("input");
        if (r) r.checked = true;
      });
      afficher();
    }
  });

  function lire(s) {
    const { ag, type, sem } = s;
    const visible = n => !n.closest("[hidden]");
    const cases = [...form.querySelectorAll('input[name="c"]:checked')].filter(visible).map(i => i.value);
    const det = {};
    Object.keys(G.courtOpt).forEach(nom => {
      const i = form.querySelector('input[name="' + nom + '"]:checked');
      if (i && visible(i)) det[nom] = i.value;
    });
    const rep = {};
    form.querySelectorAll(".q").forEach(q => {
      if (q.hidden) return;
      const i = q.querySelector("input:checked");
      if (i) rep[q.dataset.q] = i.value;
    });
    const coches = nom => [...form.querySelectorAll('input[name="' + nom + '"]:checked')].filter(visible).map(i => i.value);
    const ex = {};
    const garde = (id, mn, mx) => { const v = nombre(id); return v != null && v >= mn && v <= mx && visible($(id)) ? v : null; };
    ex.tas = garde("tas", 50, 260); ex.tad = garde("tad", 30, 170);
    ex.poids = garde("poids", 30, 250); ex.hu = garde("hu", 5, 50); ex.bcf = garde("bcf", 0, 240);
    const pr = form.querySelector('input[name="pres"]:checked');
    ex.pres = pr && visible(pr) ? pr.value : "";
    const ent = (id, mn, mx) => { const v = nombre(id); return v != null && v >= mn && v <= mx && v === Math.floor(v) ? v : null; };
    return {
      ag, type, sem, cases, det, rep, inc: coches("inc"), exp: coches("exp"), ex,
      age: ent("age", 12, 60), g: ent("g", 1, 20), p: ent("p", 0, 20), a: ent("a", 0, 20),
      imc: (v => v != null && v >= 12 && v <= 80 ? v : null)(nombre("imc"))
    };
  }

  /* ------------------------------------------------------------ indicateurs dérivés (voir DERIVES dans data.py) */
  function contexte(p) {
    const f = new Set(p.cases), has = x => f.has(x);
    if (p.age != null && p.age >= 35) f.add("age35");
    if (p.age != null && p.age >= 40) f.add("age40");
    if (p.imc != null) {
      if (p.imc < 18.5) f.add("imc_bas");
      else if (p.imc < 25) { /* poids santé */ }
      else if (p.imc < 30) f.add("imc25");
      if (p.imc >= 30) f.add("imc30");
      if (p.imc >= 35) f.add("imc35");
      if (p.imc >= 40) f.add("imc40");
    }
    if (p.p === 0 || (p.g === 1 && p.p == null)) f.add("nullipare");
    const eleves = ["atcd_pe", "hta_chr", "db_pre", "nephro_ai", "multiple"].filter(has).length;
    const moderes = ["nullipare", "age35", "imc30", "fam_pe", "fiv"].filter(has).length;
    if (eleves >= 1 || moderes >= 2) f.add("pe_risque");
    if (["atcd_dg", "imc30", "dg_autres"].some(has)) f.add("dg_precoce");
    if ((has("atn") && p.det.atn_niv === "eleve") || has("imc30")) f.add("atn_eleve");
    else if (has("atn") || has("db_pre")) f.add("atn_moyen");
    if (["age40", "multiple", "atcd_t21"].some(has)) f.add("tgpni");
    if (["age40", "imc40", "db_pre", "hta_chr", "nephro_ai", "multiple", "fiv", "atcd_obst", "atcd_dg", "maladie", "substances"].some(has)) f.add("a_risque");
    const mois = new Date().getMonth();
    if (mois >= 9 || mois <= 3) f.add("saison_grippe");
    return f;
  }

  function tester(si, f) {
    if (!si) return true;
    if (si.tous && !si.tous.every(x => f.has(x))) return false;
    if (si.un && !si.un.some(x => f.has(x))) return false;
    if (si.aucun && si.aucun.some(x => f.has(x))) return false;
    return true;
  }
  const vide = c => !c || (!c.un && !c.tous && !c.aucun);
  const dansFenetre = (x, sem) => sem + EPS >= x.debut && sem <= x.fin + EPS;

  // Élément applicable au profil, avec sa variante (première qui s'applique).
  function resoudre(it, f) {
    if (!tester(it.si, f)) return null;
    if (!vide(it.sauf) && tester(it.sauf, f)) return null;
    const v = (it.variantes || []).find(v => tester(v.si, f));
    return v ? Object.assign({}, it, { titre: v.titre || it.titre, texte: v.texte || it.texte, note: v.note || it.note }) : it;
  }

  function intervalle(sem) {
    const v = G.visites.find(([a, b]) => sem + EPS >= a && sem < b);
    return v ? v[2] : 1;
  }

  function evaluer(p, f) {
    const faire = [], bientot = [], alertes = [];
    const pp = p.type === "pp", sem = p.sem;
    const rv = pp ? null : intervalle(sem);
    G.items.forEach(it => {
      if (!it.types.includes(p.type)) return;
      if (!pp && !dansFenetre(it, sem)) return;
      const r = resoudre(it, f);
      if (r) faire.push(r);
    });
    if (!pp) {
      const limite = sem + rv + 4;
      G.items.forEach(it => {
        if (it.bientot === false || !it.types.includes("suivi") || it.debut <= sem + EPS || it.debut > limite + EPS) return;
        const r = resoudre(it, f);
        if (r) bientot.push(r);
      });
      bientot.sort((a, b) => a.debut - b.debut);
    }
    // Réponses anormales.
    Object.entries(p.rep).forEach(([qid, v]) => {
      const q = Q[qid], o = q.opts.find(o => o[0] === v);
      if (!o || !o[3]) return;
      (q.conduites[v] || []).filter(c => pp || dansFenetre(c, sem)).forEach(c =>
        alertes.push({ quoi: q.lib + " : " + o[1].toLowerCase(), niveau: c.niveau, texte: c.texte, src: c.src, lien: c.lien }));
    });
    // Examen.
    const ex = p.ex, E = (cle, quoi) => alertes.push(Object.assign({ quoi }, G.examen[cle]));
    if (ex.tas != null || ex.tad != null) {
      const ta = "TA " + (ex.tas != null ? ex.tas : "?") + "/" + (ex.tad != null ? ex.tad : "?");
      if ((ex.tas || 0) >= 160 || (ex.tad || 0) >= 110) E("ta_severe", ta);
      else if ((ex.tas || 0) >= 140 || (ex.tad || 0) >= 90) E(pp ? "ta_pp" : sem >= 20 ? "ta_20plus" : "ta_moins20", ta);
    }
    if (!pp) {
      if (ex.bcf != null && (ex.bcf < 110 || ex.bcf > 160)) E("bcf", ex.bcf === 0 ? "BCF non entendu" : "BCF " + ex.bcf + "/min");
      if (f.has("imc40") && sem >= 24) E("hu_imc", "IMC ≥ 40");
      else if (ex.hu != null && sem >= 24 && sem < 37) {
        const d = ex.hu - sem;
        if (d <= -3) E("hu_bas", "HU " + ex.hu + " cm à " + fmtAG(p.ag.jours));
        else if (d >= 3) E("hu_haut", "HU " + ex.hu + " cm à " + fmtAG(p.ag.jours));
      }
      if (ex.pres === "non" && sem >= 36) E("presentation", "Présentation non céphalique");
    }
    alertes.sort((a, b) => ORDRE.indexOf(a.niveau) - ORDRE.indexOf(b.niveau));
    const plaintes = [...G.inconforts.filter(x => p.inc.includes(x[0])), ...G.expositions.filter(x => p.exp.includes(x[0]))];
    return { faire, bientot, alertes, plaintes, rv };
  }

  /* ------------------------------------------------------------ affichage */
  const ouverts = new Set(), faits = new Set();
  let toutOuvert = false, dernier = null;

  function sources(src, lien) {
    const s = el("p", "src");
    s.append(el("span", "src-t", src.length > 1 ? "Sources" : "Source"));
    src.forEach((k, i) => {
      const [court, url] = G.sources[k];
      if (i) s.append(document.createTextNode(" · "));
      const a = el("a", null, court);
      a.href = url; a.rel = "noopener";
      s.append(a);
    });
    if (lien) {
      const a = el("a", "outil-lien", lien[1] + " →");
      a.href = lien[0];
      s.append(document.createTextNode(" "), a);
    }
    return s;
  }

  function fenetre(it) {
    if (it.debut > 0 && it.fin < FIN) return fmtBorne(it.debut) + " à " + fmtBorne(it.fin) + " sem";
    if (it.fin < FIN) return "Jusqu'à " + fmtBorne(it.fin) + " sem";
    return it.debut > 0 ? "Dès " + fmtBorne(it.debut) + " sem" : "";
  }

  function itemFaire(it, pp) {
    const li = el("li", "item chk" + (faits.has(it.id) ? " fait" : ""));
    const lab = el("label", "coche"), cb = el("input");
    cb.type = "checkbox"; cb.dataset.id = it.id; cb.checked = faits.has(it.id);
    lab.append(cb, el("span", "cache", "Fait : " + it.titre));
    const d = el("details"), s = el("summary"), cle = "f:" + it.id;
    d.open = toutOuvert || ouverts.has(cle);
    d.dataset.cle = cle;
    s.append(el("span", "ti", it.titre));
    const w = pp ? "" : fenetre(it);
    if (w) s.append(el("span", "meta", w));
    const det = el("div", "det");
    det.append(el("p", null, it.texte), sources(it.src, it.lien));
    d.append(s, det);
    li.append(lab, d);
    return li;
  }

  function itemBientot(it) {
    const li = el("li", "item"), d = el("details"), s = el("summary"), cle = "b:" + it.id;
    d.open = toutOuvert || ouverts.has(cle);
    d.dataset.cle = cle;
    const t = el("span", "it-tete");
    t.append(el("span", "quand", "Dès " + fmtBorne(it.debut) + " sem"));
    s.append(t, el("span", "ti", it.titre));
    const det = el("div", "det");
    det.append(el("p", null, it.texte), sources(it.src, it.lien));
    d.append(s, det);
    li.append(d);
    return li;
  }

  function carteAlerte(a) {
    const c = el("li", "alerte n-" + a.niveau);
    c.append(el("p", "niv", G.niveaux[a.niveau]), el("p", "quoi", a.quoi), el("p", "txt", a.texte), sources(a.src, a.lien));
    return c;
  }

  function cartePlainte(x) {
    const c = el("li", "alerte n-plainte");
    c.append(el("p", "quoi", x[1]), el("p", "txt", x[3]), sources(x[4]));
    return c;
  }

  function bloc(cls, titre, n, sous) {
    const s = el("section", "bloc " + cls), h = el("h3");
    h.append(document.createTextNode(titre + " "));
    if (n != null) h.append(el("span", "nb-b", String(n)));
    s.append(h);
    if (sous) s.append(el("p", "intro-b", sous));
    return s;
  }

  function afficher() {
    const s = synchroniser(), p = lire(s);
    sortie.textContent = "";
    dernier = null;
    const pp = p.type === "pp";
    if (!pp) {
      let msg = "";
      if (!p.ag) msg = "Entrez l'âge gestationnel (ou la DPA, ou la DDM) pour obtenir la checklist.";
      else if (p.ag.erreur) msg = p.ag.erreur;
      else if (p.ag.jours < 0 || p.ag.jours > FIN * 7) msg = "L'âge gestationnel calculé est hors limites (0 à " + FIN + " sem) : vérifiez la date.";
      if (msg) {
        sur.textContent = "";
        sortie.append(el("p", "vide", msg));
        majBarre(null);
        return;
      }
    }
    const f = contexte(p), res = evaluer(p, f);
    dernier = { p, f, res };
    sur.textContent = pp ? "Post-partum" : fmtAG(p.ag.jours) + " · " + TYPES[p.type];

    const resume = el("p", "resume");
    if (pp) resume.textContent = "Visite post-partum, vers 6 semaines après l'accouchement.";
    else {
      const prochain = p.ag.jours + res.rv * 7;
      resume.textContent = "DPA " + iso(p.ag.dpa) + (p.ag.selon ? " (" + p.ag.selon + ")" : "") + " · prochain rendez-vous dans "
        + res.rv + " sem" + (prochain <= FIN * 7 ? ", vers " + fmtAG(prochain) : "");
    }
    sortie.append(resume);

    const outils = el("div", "barre-bilan");
    const copier = el("button", "copier", "Copier la note");
    copier.type = "button"; copier.id = "copier";
    const tout = el("button", "tout", toutOuvert ? "Masquer les détails" : "Afficher les détails");
    tout.type = "button"; tout.id = "tout"; tout.setAttribute("aria-pressed", String(toutOuvert));
    outils.append(copier, tout);
    sortie.append(outils);

    if (res.alertes.length) {
      const b = bloc("conduite", "Conduite", res.alertes.length, "Réponses et mesures anormales, de la plus urgente à la moins urgente.");
      const ul = el("ul", "alertes");
      res.alertes.forEach(a => ul.append(carteAlerte(a)));
      b.append(ul);
      sortie.append(b);
    }

    const fa = bloc("faire", "À faire à cette visite", res.faire.length, "Cochez ce qui est fait : la note le reprend. Un élément reste affiché tant que sa fenêtre est ouverte; passez ce qui est déjà fait.");
    G.cats.forEach(([cat, lib]) => {
      const l = res.faire.filter(it => it.cat === cat);
      if (!l.length) return;
      fa.append(el("h4", "st-g", lib));
      const ul = el("ul", "items");
      l.forEach(it => ul.append(itemFaire(it, pp)));
      fa.append(ul);
    });
    sortie.append(fa);

    if (res.plaintes.length) {
      const b = bloc("plaintes", "Plaintes et expositions", res.plaintes.length);
      const ul = el("ul", "alertes");
      res.plaintes.forEach(x => ul.append(cartePlainte(x)));
      b.append(ul);
      sortie.append(b);
    }

    if (res.bientot.length) {
      const b = bloc("prevoir", "À prévoir", res.bientot.length, "Ce qui commence d'ici la prochaine visite et le mois suivant.");
      const ul = el("ul", "items");
      res.bientot.forEach(it => ul.append(itemBientot(it)));
      b.append(ul);
      sortie.append(b);
    }

    const nb = el("section", "bloc note-bloc"), h = el("h3", null, "Note au dossier");
    const ta = el("textarea", "note-texte");
    ta.id = "note-texte"; ta.readOnly = true; ta.value = note(dernier).split("\n").map(window.MARQUES.nommer).join("\n");
    ta.rows = Math.min(9, ta.value.split("\n").length + 1);
    ta.setAttribute("aria-label", "Note au dossier");
    const c2 = el("button", "copier", "Copier la note");
    c2.type = "button"; c2.id = "copier-bas";
    nb.append(h, ta, c2);
    sortie.append(nb);

    etat.textContent = "Checklist mise à jour : " + res.faire.length + " à faire, " + res.alertes.length + " conduite" + (res.alertes.length > 1 ? "s" : "") + ".";
    majBarre(res);
  }

  /* ------------------------------------------------------------ note au dossier (très brève) */
  const phrase = l => l.length ? l.join(", ") + "." : "";
  const maj1 = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;

  function note(d) {
    const { p, res } = d, L = [];
    const pp = p.type === "pp";
    L.push(pp ? "Visite post-partum." : (p.type === "init" ? "1re visite de grossesse" : "Suivi de grossesse") + " : " + fmtAG(p.ag.jours)
      + " (DPA " + iso(p.ag.dpa) + (p.ag.selon ? ", " + p.ag.selon : "") + ").");
    const id = [];
    if (p.age != null) id.push(p.age + " ans");
    if (p.g != null || p.p != null || p.a != null) {
      // G1 : P et A valent forcément 0.
      const z = v => v != null ? v : p.g === 1 ? 0 : "?";
      id.push("G" + (p.g != null ? p.g : "?") + "P" + z(p.p) + "A" + z(p.a));
    }
    if (p.imc != null) id.push("IMC " + String(p.imc).replace(".", ","));
    if (id.length) L[0] += " " + id.join(", ") + ".";
    const prof = p.cases.map(c => G.court[c] + (c === "atn" && p.det.atn_niv ? " " + G.courtOpt.atn_niv[p.det.atn_niv] : ""));
    if (prof.length) L.push("ATCD/FR : " + prof.join(", ") + ".");
    const sx = G.questions.filter(q => p.rep[q.id]).map(q => q.opts.find(o => o[0] === p.rep[q.id])[2]);
    const pl = res.plaintes.map(x => x[2]);
    const ligneSx = [maj1(phrase(sx)), maj1(phrase(pl))].filter(Boolean).join(" ");
    if (ligneSx) L.push(ligneSx);
    const ex = p.ex, e = [];
    if (ex.tas != null || ex.tad != null) e.push("TA " + (ex.tas != null ? ex.tas : "?") + "/" + (ex.tad != null ? ex.tad : "?"));
    if (ex.poids != null) e.push("pds " + String(ex.poids).replace(".", ",") + " kg");
    if (ex.hu != null) e.push("HU " + ex.hu + " cm");
    if (ex.bcf != null) e.push(ex.bcf === 0 ? "BCF non entendu" : "BCF " + ex.bcf);
    if (ex.pres) e.push(ex.pres === "ceph" ? "présentation céphalique" : "présentation non céphalique");
    if (e.length) L.push(phrase(e));
    const fait = res.faire.filter(it => faits.has(it.id)).map(it => it.note);
    if (fait.length) L.push("Fait : " + phrase(fait));
    if (!pp) L.push("RV " + res.rv + " sem.");
    return L.join("\n");
  }

  function copierNote(bouton) {
    if (!dernier) return;
    const texte = note(dernier).split("\n").map(window.MARQUES.nommer).join("\n"), lib = bouton.textContent;
    const ok = () => { bouton.textContent = "Note copiée ✓"; etat.textContent = "Note copiée dans le presse-papiers."; setTimeout(() => { bouton.textContent = lib; }, 2200); };
    const repli = () => {
      const ta = $("note-texte");
      if (!ta) return;
      ta.value = texte;
      ta.focus(); ta.select();
      let reussi = false;
      try { reussi = document.execCommand("copy"); } catch (e) { reussi = false; }
      if (reussi) ok();
      else { bouton.textContent = "Sélectionnez la note"; etat.textContent = "Copie impossible : la note est sélectionnée plus bas."; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, repli);
    else repli();
  }

  function majNote() {
    const ta = $("note-texte");
    if (ta && dernier) { ta.value = note(dernier).split("\n").map(window.MARQUES.nommer).join("\n"); ta.rows = Math.min(9, ta.value.split("\n").length + 1); }
  }

  sortie.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "copier" || b.id === "copier-bas") copierNote(b);
    if (b.id === "tout") {
      toutOuvert = !toutOuvert;
      if (!toutOuvert) ouverts.clear();
      sortie.querySelectorAll(".items details").forEach(d => { d.open = toutOuvert; });
      b.textContent = toutOuvert ? "Masquer les détails" : "Afficher les détails";
      b.setAttribute("aria-pressed", String(toutOuvert));
    }
  });
  sortie.addEventListener("change", e => {
    const cb = e.target;
    if (!cb.dataset || !cb.dataset.id) return;
    if (cb.checked) faits.add(cb.dataset.id); else faits.delete(cb.dataset.id);
    cb.closest(".item").classList.toggle("fait", cb.checked);
    majNote();
    majBarre(dernier && dernier.res);
  });
  sortie.addEventListener("toggle", e => {
    const d = e.target;
    if (!d.dataset || !d.dataset.cle) return;
    if (d.open) ouverts.add(d.dataset.cle); else ouverts.delete(d.dataset.cle);
  }, true);

  /* ------------------------------------------------------------ barre « Voir la checklist » (cellulaire et tablette) */
  let resultatsVisibles = false, aResultat = false;
  function majBarre(res) {
    aResultat = !!res;
    if (res) {
      const n = res.faire.filter(it => faits.has(it.id)).length, parts = [n + " / " + res.faire.length + " faits"];
      if (res.alertes.length) parts.push(res.alertes.length + " conduite" + (res.alertes.length > 1 ? "s" : ""));
      compte.textContent = parts.join(" · ");
    } else compte.textContent = "";
    voir.hidden = !aResultat || resultatsVisibles;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(e => { resultatsVisibles = e[0].isIntersecting; voir.hidden = !aResultat || resultatsVisibles; }).observe(resultats);
  }

  // Les champs numériques sont suivis par « input » : les relire au « change » referait le bilan pendant le clic qui suit, et le clic serait perdu.
  form.addEventListener("change", e => {
    if (e.target.type === "number" || e.target.type === "date") return;
    if (e.target.name === "type") typeChoisi = true;
    afficher();
  });
  form.addEventListener("input", e => { if (e.target.type === "number" || e.target.type === "date") afficher(); });
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("reset", () => setTimeout(() => {
    form.querySelectorAll(".info-i").forEach(b => { b.setAttribute("aria-expanded", "false"); if (b.nextElementSibling) b.nextElementSibling.hidden = true; });
    ouverts.clear(); faits.clear(); toutOuvert = false; typeChoisi = false;
    afficher();
  }, 0));
  afficher();
})();
