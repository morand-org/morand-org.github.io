/* Bilan périodique de l'adulte : lit le profil, évalue les règles de donnees.js (produit par outils/bilan/page.py à partir de
   outils/bilan/data.py) et affiche trois listes (à faire ou à offrir, à prévoir, non recommandé), plus une note à copier au dossier.
   Rien n'est transmis ni conservé. */
(() => {
  "use strict";
  const B = window.BILAN;
  const form = document.getElementById("profil");
  if (!B || !form) return;
  const sortie = document.getElementById("sortie"), etat = document.getElementById("etat"), sur = document.getElementById("sur");
  const voir = document.getElementById("voir"), compte = document.getElementById("compte"), resultats = document.getElementById("resultats");
  const champAge = document.getElementById("age");
  const PREVOIR_ANS = 10;

  function el(tag, cls, txt) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = window.MARQUES.nommer(String(txt));
    return n;
  }

  /* ------------------------------------------------------------ formulaire */
  const valeur = nom => { const i = form.querySelector('input[name="' + nom + '"]:checked'); return i ? i.value : ""; };
  const sexeCourant = () => valeur("sexe");
  const horsSexe = (n, sexe) => !!(sexe && n.dataset.sexe && n.dataset.sexe !== sexe);

  function synchroniser() {
    const sexe = sexeCourant();
    form.querySelectorAll(".crit[data-sexe]").forEach(l => { l.hidden = horsSexe(l, sexe); });
    form.querySelectorAll(".detail-crit").forEach(d => {
      const c = form.querySelector('input[name="c"][value="' + d.dataset.pour + '"]');
      d.hidden = !c || !c.checked || horsSexe(d, sexe);
      d.querySelectorAll(".nombre").forEach(n => {
        const r = d.querySelector('input[type="radio"]:checked');
        n.hidden = !r || r.value !== n.dataset.si;
      });
    });
    form.querySelectorAll("fieldset.grp").forEach(g => {
      const nb = g.querySelector("legend .nb");
      if (!nb) return;
      let t = "";
      if (g.id === "grp-base") {
        const a = parseInt(champAge.value, 10);
        t = [sexe === "F" ? "femme" : sexe === "H" ? "homme" : "", a > 0 ? a + " ans" : ""].filter(Boolean).join(" · ");
      } else {
        const n = [...g.querySelectorAll('input[name="c"]:checked')].filter(i => !i.closest(".crit").hidden).length;
        t = n ? n + (n > 1 ? " cochées" : " cochée") : "";
      }
      nb.textContent = t;
      nb.classList.toggle("actif", !!t);
    });
  }

  // Mémos (« i ») : ouvrent la précision sans cocher la case.
  form.addEventListener("click", e => {
    const b = e.target.closest(".info-i");
    if (!b) return;
    e.preventDefault();
    const memo = b.nextElementSibling, ouvert = b.getAttribute("aria-expanded") === "true";
    if (memo) memo.hidden = ouvert;
    b.setAttribute("aria-expanded", String(!ouvert));
  });

  function lire() {
    const sexe = sexeCourant();
    const age = parseInt(champAge.value, 10);
    const cases = [...form.querySelectorAll('input[name="c"]:checked')].filter(i => !horsSexe(i.closest(".crit"), sexe)).map(i => i.value);
    const det = {};
    Object.keys(B.courtOpt).forEach(nom => {
      const pour = form.querySelector('.detail-crit [name="' + nom + '"]');
      const boite = pour && pour.closest(".detail-crit");
      if (boite && boite.hidden) return;
      const v = [...form.querySelectorAll('input[name="' + nom + '"]:checked')].map(i => i.value);
      if (v.length) det[nom] = v[0];
    });
    const plusJeune = parseInt((form.querySelector('input[name="ccr_age"]') || {}).value, 10);
    return { age, sexe, cases, det, ccrAge: det.ccr_niv === "modere" && plusJeune > 0 ? plusJeune : null };
  }

  /* ------------------------------------------------------------ indicateurs dérivés (voir DERIVES dans data.py) */
  function contexte(p) {
    const f = new Set(p.cases), a = p.age, F = p.sexe === "F", H = p.sexe === "H", has = x => f.has(x);
    if (F) f.add("F");
    if (H) f.add("H");
    if (F && !has("hysterectomie") && !has("jamais_actif")) f.add("col");
    if (has("fam_ccr")) {
      const n = p.det.ccr_niv;
      f.add(n === "leger1" || n === "leger2" ? "ccr_leger" : n === "modere" ? "ccr_modere" : n === "genetique" ? "ccr_genet" : "ccr_np");
    }
    if (has("fam_sein") && p.det.sein_niv === "fort") f.add("sein_fort");
    if (has("db2") || has("irc") || has("chronique")) f.add("pneumo_eleve");
    if (a >= 65 || ["db2", "irc", "chronique", "immuno", "pneumo_te", "mcv", "rpa", "chsld", "sante"].some(has)) f.add("vacc_gratuit");
    if (has("mcv") || (has("dyslip") && p.det.lip_niv === "secondaire")) f.add("statine_sec");
    else if (has("dyslip")) f.add("statine_prim");
    if (has("db2") && p.det.db_metf === "metformine") f.add("metformine");
    if (has("hypothyro") && p.det.thy_niv === "ajust") f.add("thyro_ajust");
    const naissance = new Date().getFullYear() - a;
    f.add(naissance >= 1980 ? "ne_1980" : naissance >= 1970 ? "ne_1970" : "ne_avant");
    if (naissance >= 1950 && naissance <= 1969) f.add("boomer");
    if ((F && a >= 40 && a <= 64) || (H && a >= 40 && a <= 69)) f.add("dmo_tot");
    if (H && !has("fam_prostate") && a >= 40 && (a < 55 || a > 69 || has("esperance"))) f.add("aps_hors");
    if (has("fracture") && !has("osteo") && a >= 50 && ((F && a < 65) || (H && a < 70))) f.add("frax_fracture");
    if (a >= 21 && a <= 45 && !has("immuno") && !(has("harsah") && a <= 26)) f.add("vph_temp");
    if (F && (a >= 65 || has("fam_aaa"))) f.add("aaa_f");
    return { f, age: a, sexe: p.sexe, ccrDebut: p.ccrAge ? Math.min(40, p.ccrAge - 10) : 40 };
  }

  // true : la règle s'applique; {debut} : seule la borne d'âge minimale manque; false : ne s'applique pas.
  function tester(si, c) {
    if (si.sexe && si.sexe !== c.sexe) return false;
    if (si.tous && !si.tous.every(x => c.f.has(x))) return false;
    if (si.un && !si.un.some(x => c.f.has(x))) return false;
    if (si.aucun && si.aucun.some(x => c.f.has(x))) return false;
    if (si.age) {
      const min = si.age[0] === "ccr_debut" ? c.ccrDebut : si.age[0], max = si.age[1];
      if (max != null && c.age > max) return false;
      if (min != null && c.age < min) return { debut: min };
    }
    return true;
  }

  function evaluer(c) {
    const faire = [], non = [];
    let prevoir = [];
    B.regles.forEach(r => {
      const t = tester(r.si, c);
      if (t === true) (r.statut === "non" ? non : faire).push(r);
      else if (t && r.statut === "faire" && r.prevoir && t.debut - c.age <= PREVOIR_ANS) prevoir.push({ r, debut: t.debut });
    });
    const faits = new Set(faire.map(r => r.id));
    prevoir = prevoir.filter(p => !(p.r.pas_si || []).some(x => faits.has(x))).sort((a, b) => a.debut - b.debut);
    return { faire, prevoir, non };
  }

  const ajouts = (r, c) => (r.ajouts || []).filter(([cond]) => tester(cond, c) === true).map(([, t]) => t);
  const avecTheme = r => r.titre.toLowerCase().includes(r.theme.toLowerCase()) ? "" : r.theme;
  // Fréquence affichée seulement si le titre ne la contient pas déjà (« RSOSi aux 2 ans », « aux 2 ans »).
  const freqUtile = r => r.freq && !r.titre.toLowerCase().includes(r.freq.toLowerCase()) ? r.freq : "";

  /* ------------------------------------------------------------ affichage */
  const ouverts = new Set();
  let toutOuvert = false, noteNon = false, dernier = null;

  function tags(r) {
    const s = el("span", "tags");
    if (r.dp) s.append(el("span", "tag dp", "Décision partagée"));
    if (r.cout === "gratuit") s.append(el("span", "tag gratuit", "Gratuit"));
    if (r.cout === "payant") s.append(el("span", "tag payant", "Payant"));
    return s;
  }

  function detail(r, c, avecFreq) {
    const d = el("div", "det");
    if (avecFreq && r.freq) {
      const p = el("p", "fq-det");
      p.append(el("b", null, "Fréquence : "), document.createTextNode(r.freq));
      d.append(p);
    }
    d.append(el("p", null, r.texte));
    ajouts(r, c).forEach(t => d.append(el("p", "aj", t)));
    const s = el("p", "src");
    s.append(el("span", "src-t", r.src.length > 1 ? "Sources" : "Source"));
    r.src.forEach((k, i) => {
      const [court, url] = B.sources[k];
      if (i) s.append(document.createTextNode(" · "));
      const a = el("a", null, court);
      a.href = url; a.rel = "noopener";
      s.append(a);
    });
    if (r.lien) {
      const a = el("a", "outil-lien", r.lien[1] + " →");
      a.href = r.lien[0];
      s.append(document.createTextNode(" "), a);
    }
    d.append(s);
    return d;
  }

  function item(r, c, mode, debut) {
    const li = el("li", "item " + mode), d = el("details"), s = el("summary");
    const cle = mode + ":" + r.id;
    d.open = toutOuvert || ouverts.has(cle);
    d.dataset.cle = cle;
    const tete = el("span", "it-tete");
    if (mode === "prevoir") tete.append(el("span", "quand", "À " + debut + " ans"));
    const th = mode === "prevoir" ? r.theme : avecTheme(r);
    if (th && r.groupe !== "suivi") tete.append(el("span", "th", th));
    s.append(tete);
    s.append(el("span", "ti", mode === "prevoir" ? r.prevoir : r.titre));
    if (mode !== "non") {
      const m = el("span", "meta");
      if (mode === "faire" && freqUtile(r)) m.append(el("span", "fq", freqUtile(r)));
      m.append(tags(r));
      if (m.childNodes.length && (m.textContent || "").trim()) s.append(m);
    }
    d.append(s, detail(r, c, mode === "prevoir"));
    li.append(d);
    return li;
  }

  function liste(regles, c, mode) {
    const ul = el("ul", "items");
    regles.forEach(x => ul.append(mode === "prevoir" ? item(x.r, c, mode, x.debut) : item(x, c, mode)));
    return ul;
  }

  function bloc(cls, titre, n, sous) {
    const s = el("section", "bloc " + cls), h = el("h3");
    h.append(document.createTextNode(titre + " "), el("span", "nb-b", String(n)));
    s.append(h);
    if (sous) s.append(el("p", "intro-b", sous));
    return s;
  }

  function parGroupe(regles) {
    const out = [];
    B.groupes.forEach(([g, lib]) => {
      if (g === "suivi") {
        Object.keys(B.maladies).forEach(m => {
          const l = regles.filter(r => r.groupe === "suivi" && r.maladie === m);
          if (l.length) out.push(["Suivi : " + B.maladies[m].charAt(0).toLowerCase() + B.maladies[m].slice(1), l, g]);
        });
        const autres = regles.filter(r => r.groupe === "suivi" && !r.maladie);
        if (autres.length) out.push([lib, autres, g]);
      } else {
        const l = regles.filter(r => r.groupe === g);
        if (l.length) out.push([lib, l, g]);
      }
    });
    return out;
  }

  function afficher() {
    synchroniser();
    const p = lire();
    sortie.textContent = "";
    dernier = null;
    if (!(p.age > 0) || !p.sexe) {
      sur.textContent = "";
      sortie.append(el("p", "vide", !(p.age > 0) && !p.sexe ? "Entrez l'âge et le sexe du patient pour obtenir le bilan."
        : !(p.age > 0) ? "Entrez l'âge du patient pour obtenir le bilan." : "Choisissez le sexe du patient pour obtenir le bilan."));
      majBarre(null);
      return;
    }
    if (p.age < 18 || p.age > 110) {
      sur.textContent = "";
      sortie.append(el("p", "vide", p.age < 18 ? "Cet outil vise les adultes de 18 ans et plus (examen médical périodique de l'adulte)."
        : "Vérifiez l'âge entré."));
      majBarre(null);
      return;
    }
    const c = contexte(p), res = evaluer(c);
    dernier = { p, c, res };
    sur.textContent = (p.sexe === "F" ? "Femme" : "Homme") + " · " + p.age + " ans";

    const outils = el("div", "barre-bilan");
    const copier = el("button", "copier", "Copier la note");
    copier.type = "button"; copier.id = "copier";
    const tout = el("button", "tout", toutOuvert ? "Masquer les détails" : "Afficher les détails");
    tout.type = "button"; tout.id = "tout"; tout.setAttribute("aria-pressed", String(toutOuvert));
    outils.append(copier, tout);
    sortie.append(outils);

    const f = bloc("faire", "À faire ou à offrir", res.faire.length, "Ce que le profil justifie aujourd'hui, si ce n'est pas déjà à jour.");
    parGroupe(res.faire).forEach(([lib, l, g]) => { f.append(el("h4", "st-g " + g, lib)); f.append(liste(l, c, "faire")); });
    sortie.append(f);

    if (res.prevoir.length) {
      const pr = bloc("prevoir", "À prévoir", res.prevoir.length, "Dans les " + PREVOIR_ANS + " prochaines années.");
      pr.append(liste(res.prevoir, c, "prevoir"));
      sortie.append(pr);
    }
    if (res.non.length) {
      const n = bloc("non", "Non recommandé", res.non.length, "À éviter pour ce profil.");
      n.append(liste(res.non, c, "non"));
      sortie.append(n);
    }

    const nd = el("details", "note-dossier");
    nd.open = ouverts.has("note");
    nd.dataset.cle = "note";
    nd.append(el("summary", null, "Aperçu de la note au dossier"));
    const opt = el("label", "note-opt"), cb = el("input");
    cb.type = "checkbox"; cb.id = "note-non"; cb.checked = noteNon;
    opt.append(cb, el("span", null, "Inclure les éléments non recommandés"));
    const ta = el("textarea", "note-texte");
    ta.id = "note-texte"; ta.readOnly = true; ta.rows = 12; ta.value = note(dernier).split("\n").map(window.MARQUES.nommer).join("\n");
    ta.setAttribute("aria-label", "Note au dossier");
    nd.append(opt, ta);
    sortie.append(nd);

    etat.textContent = "Bilan mis à jour : " + res.faire.length + " à faire ou à offrir, " + res.prevoir.length + " à prévoir, "
      + res.non.length + " non recommandés.";
    majBarre(res);
  }

  /* ------------------------------------------------------------ note au dossier */
  function note(d) {
    const { p, c, res } = d, L = [];
    L.push("Bilan périodique : " + (p.sexe === "F" ? "femme" : "homme") + " de " + p.age + " ans");
    const prof = p.cases.map(id => {
      let t = B.court[id];
      const precs = Object.entries(p.det).filter(([nom]) => {
        const n = form.querySelector('.detail-crit[data-pour="' + id + '"] [name="' + nom + '"]');
        return !!n;
      }).map(([nom, v]) => B.courtOpt[nom][v]);
      if (id === "fam_ccr" && p.ccrAge) precs.push("plus jeune cas à " + p.ccrAge + " ans");
      if (precs.length) t += " (" + precs.join(", ") + ")";
      return t;
    });
    if (prof.length) L.push("Profil : " + prof.join("; "));
    const ligne = (r, debut) => {
      const th = avecTheme(r), quoi = (debut ? "À " + debut + " ans : " : "") + (debut ? r.prevoir : (th && r.groupe !== "suivi" ? th + " : " : "") + r.titre);
      const plus = [];
      if (!debut && freqUtile(r)) plus.push(freqUtile(r));
      if (r.dp) plus.push("décision partagée");
      if (r.cout === "payant") plus.push("payant");
      L.push("- " + quoi + (plus.length ? " — " + plus.join("; ") : ""));
      if (!debut) ajouts(r, c).forEach(t => L.push("    " + t));
    };
    L.push("", "À faire ou à offrir (si non à jour)");
    parGroupe(res.faire).forEach(([lib, l]) => { L.push(lib); l.forEach(r => ligne(r)); });
    if (res.prevoir.length) { L.push("", "À prévoir"); res.prevoir.forEach(x => ligne(x.r, x.debut)); }
    if (noteNon && res.non.length) { L.push("", "Non recommandé"); res.non.forEach(r => L.push("- " + r.titre)); }
    L.push("", "Selon le GBPPC du MSSS, le PIQ et les lignes directrices canadiennes (outil Morand, bilan périodique, " + B.maj + ").");
    return L.join("\n");
  }

  function copierNote(bouton) {
    if (!dernier) return;
    const texte = note(dernier).split("\n").map(window.MARQUES.nommer).join("\n");
    const ok = () => { bouton.textContent = "Note copiée ✓"; etat.textContent = "Note copiée dans le presse-papiers."; setTimeout(() => { bouton.textContent = "Copier la note"; }, 2200); };
    const repli = () => {
      const ta = document.getElementById("note-texte"), nd = ta && ta.closest("details");
      if (!ta) return;
      if (nd) nd.open = true;
      ta.value = texte;
      ta.focus(); ta.select();
      let reussi = false;
      try { reussi = document.execCommand("copy"); } catch (e) { reussi = false; }
      if (reussi) ok();
      else { bouton.textContent = "Sélectionnez la note ci-dessous"; etat.textContent = "Copie impossible : la note est sélectionnée plus bas."; }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texte).then(ok, repli);
    else repli();
  }

  sortie.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "copier") copierNote(b);
    if (b.id === "tout") {
      toutOuvert = !toutOuvert;
      if (!toutOuvert) [...ouverts].forEach(k => { if (k !== "note") ouverts.delete(k); });
      sortie.querySelectorAll(".items details").forEach(d => { d.open = toutOuvert; });
      b.textContent = toutOuvert ? "Masquer les détails" : "Afficher les détails";
      b.setAttribute("aria-pressed", String(toutOuvert));
    }
  });
  sortie.addEventListener("change", e => {
    if (e.target.id === "note-non") {
      noteNon = e.target.checked;
      const ta = document.getElementById("note-texte");
      if (ta && dernier) ta.value = note(dernier).split("\n").map(window.MARQUES.nommer).join("\n");
    }
  });
  sortie.addEventListener("toggle", e => {
    const d = e.target;
    if (!d.dataset || !d.dataset.cle) return;
    if (d.open) ouverts.add(d.dataset.cle); else ouverts.delete(d.dataset.cle);
  }, true);

  /* ------------------------------------------------------------ barre « Voir le bilan » (cellulaire et tablette) */
  let resultatsVisibles = false, aResultat = false;
  function majBarre(res) {
    aResultat = !!res;
    if (res) {
      const parts = [res.faire.length + " à faire"];
      if (res.prevoir.length) parts.push(res.prevoir.length + " à prévoir");
      if (res.non.length) parts.push(res.non.length + " à éviter");
      compte.textContent = parts.join(" · ");
    } else compte.textContent = "";
    voir.hidden = !aResultat || resultatsVisibles;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(e => { resultatsVisibles = e[0].isIntersecting; voir.hidden = !aResultat || resultatsVisibles; }).observe(resultats);
  }

  // Les champs numériques sont suivis par « input » : les relire au « change » referait le bilan pendant le clic qui suit, et le clic serait perdu.
  form.addEventListener("change", e => { if (e.target.type !== "number") afficher(); });
  form.addEventListener("input", e => { if (e.target.type === "number") afficher(); });
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("reset", () => setTimeout(() => {
    form.querySelectorAll(".info-i").forEach(b => { b.setAttribute("aria-expanded", "false"); if (b.nextElementSibling) b.nextElementSibling.hidden = true; });
    ouverts.clear(); toutOuvert = false;
    afficher();
  }, 0));
  afficher();
})();
