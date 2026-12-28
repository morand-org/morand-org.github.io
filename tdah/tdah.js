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
  let choix = null, impression = "", rv = "", toutOuvert = false, dernier = null;

  /* ------------------------------------------------------------ doses */
  const listeDoses = m => m.doses.map(x => Array.isArray(x) ? { v: x[0], t: x[1] } : { v: x, t: fr(x) + " mg" + (m.moment ? " " + m.moment : " par jour") });
  // Dose maximale pour l'âge (et le poids, pour l'atomoxétine).
  function maxDose(m, p) {
    if (m.id === "atx" && p.poids != null) return Math.min(100, 1.4 * p.poids);
    if (m.id === "vyvanse" && p.prof.has("rein")) return 50;
    return m.max[p.age];
  }
  // Paliers de l'atomoxétine : par poids jusqu'à 70 kg chez le jeune, fixes chez l'adulte ou au-delà de 70 kg. null : le poids manque.
  function paliersAtx(p) {
    if (p.age === "adulte" || (p.poids != null && p.poids > 70)) return [40, 60, 80, 100];
    if (p.poids == null) return null;
    const l = D.atxPaliers.find(([a, b]) => p.poids >= a && p.poids < b);
    return l ? l[2] : [];
  }
  function dosesPossibles(m, p) {
    if (m.id === "atx" && !p.prof.has("foie")) {
      const l = paliersAtx(p);
      if (l) return listeDoses(m).filter(d => l.includes(d.v) && d.v <= maxDose(m, p) + 1e-6);
    }
    return listeDoses(m).filter(d => d.v <= maxDose(m, p) + 1e-6);
  }
  function doseDepart(m, p) {
    const l = dosesPossibles(m, p);
    if (!l.length) return null;
    if (m.id === "atx") return paliersAtx(p) && !p.prof.has("foie") ? l[0] : null;
    return l.find(d => d.v >= m.depart[p.age]) || l[0];
  }
  function palierSuivant(m, v, p) {
    const l = dosesPossibles(m, p).filter(d => d.v > v);
    if (!l.length) return null;
    if (m.id === "atx") return paliersAtx(p) && !p.prof.has("foie") ? l[0] : null;
    const [bas, haut] = m.palier, dans = l.filter(d => d.v - v >= bas - 1e-6 && d.v - v <= haut + 1e-6);
    return dans[0] || l.filter(d => d.v - v <= haut + 1e-6).pop() || l[0];
  }
  function palierPrecedent(m, v, p) {
    const l = dosesPossibles(m, p).filter(d => d.v < v);
    if (!l.length) return null;
    // Palier fixe (18 mg pour Concerta) : redescendre d'autant. Sinon, la dose juste en dessous.
    const fixe = m.palier[0] === m.palier[1] && m.id !== "atx" ? l.find(d => v - d.v <= m.palier[1] + 1e-6) : null;
    return fixe || l[l.length - 1];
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
    // Traitement actuel : les doses du médicament choisi.
    const m = M[$("act").value], zone = $("zone-dose"), sel = $("act-dose");
    zone.hidden = !m;
    if (m && sel.dataset.med !== m.id) {
      sel.textContent = "";
      sel.append(new Option("Choisir", ""));
      listeDoses(m).forEach(d => sel.append(new Option(d.t, String(d.v))));
      sel.dataset.med = m.id;
    } else if (!m) { sel.textContent = ""; sel.dataset.med = ""; }
    // Numéros des sections visibles et compteurs.
    let no = 0;
    form.querySelectorAll("fieldset.grp").forEach(g => {
      if (g.hidden) return;
      g.querySelector(".no").textContent = ROMAINS[no++] + ".";
      const nb = g.querySelector("legend .nb"), n = g.querySelectorAll('input[type="checkbox"]:checked').length;
      let txt = n ? n + (n > 1 ? " cochés" : " coché") : "";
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
    const essais = {};
    Object.keys(CLASSE).forEach(k => { const v = valeur("e_" + k); if (v && v !== "jam") essais[k] = v; });
    const act = $("act"), med = visible(act) ? act.value : "", dose = med ? parseFloat($("act-dose").value) : NaN, ans = nombre("ans");
    return { type, age, ans, dsm, inatt: n("i"), hyper: n("h"), seuil: age === "adulte" || (ans != null && ans >= 17) ? 5 : 6, ech, rep, eff: coches("eff"), prof: new Set(coches("c")), essais,
      act: med, actDose: isFinite(dose) ? dose : null, duree: valeur("duree"), avale: valeur("avale"), assur: valeur("assur"),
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
    const l = [], classe = p.act ? M[p.act].classe : "", jeune = p.age !== "adulte";
    Object.entries(p.rep).forEach(([id, v]) => {
      const q = Q[id], o = q.opts.find(o => o[0] === v), liste = (q.conduites[v] || []).filter(c => !c.ages || c.ages.includes(p.age));
      const propres = liste.filter(c => c.meds && c.meds.includes(classe)), communes = liste.filter(c => !c.meds);
      // Une conduite propre au médicament en cours remplace la conduite commune ; sans médicament connu, seule la commune s'affiche.
      (propres.length && id !== "obs" ? propres : propres.concat(communes)).concat(!communes.length && !classe ? liste.slice(0, 1) : [])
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
      else if (p.act === "gxr" && p.tas != null && s < 90) E("ta_basse", ta);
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
    const prof = new Set(p.prof), essais = Object.assign({}, p.essais);
    if (p.rep.psy === "oui") prof.add("psych");
    if (p.rep.cons === "prob") prof.add("tus");
    if (p.rep.gros === "oui") prof.add("gross");
    if (p.rep.tic === "oui") prof.add("tics");
    if (p.rep.som === "ins") prof.add("insom");
    if (p.rep.obs === "oubli") prof.add("inobs");
    const rate = k => essais[k] === "ech" || essais[k] === "into", lesDeux = rate("mph") && rate("amp");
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
      const es = essais[m.classe];
      if (es === "eff") plus(4, "Déjà efficace : " + CLASSE[m.classe] + ".", ["ld"]);
      if (es === "ech") { o.essaye = true; plus(-6, "Déjà essayé sans effet à dose optimale : " + CLASSE[m.classe] + ".", ["ld"]); }
      if (es === "into") { o.essaye = true; plus(-5, "Déjà mal toléré : " + CLASSE[m.classe] + ". Une autre libération peut convenir selon l'effet en cause.", ["ld"]); }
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
    const m = M[p.act], v = p.actDose, rep = p.rep.rep, lim = p.rep.ei === "lim", up = palierSuivant(m, v, p), down = palierPrecedent(m, v, p), max = maxDose(m, p);
    const E = (titre, texte, src, dose, verbe) => ({ titre, texte, src, dose, verbe, m });
    const retrait = m.id === "gxr" ? " Ne pas cesser la guanfacine d'un coup." : "";
    if (arret(p, cond)) return E("Régler l'urgence d'abord", "Aucun changement de dose à la hausse avant l'évaluation indiquée plus haut." + retrait, ["ld"]);
    const exclu = opts.find(o => o.m.id === m.id).exclu.filter(x => !x.avale);
    if (exclu.length) return E("Revoir le traitement actuel", m.nom + " est à éviter chez ce patient. " + exclu.map(x => x.t).join(" ") + (m.id === "gxr" ? " Réduire de 1 mg au plus aux 3 à 7 jours." : ""), exclu.flatMap(x => x.src).filter((x, i, l) => l.indexOf(x) === i));
    if (v > max + 1e-6) return E("Dose au-delà du maximum", "Maximum pour l'âge : " + m.maxTxt[p.age] + ". Revenir sous ce seuil ou demander un avis spécialisé.", ["tab", "ld"], down, "Réduire à");
    if (lim && (rep === "part" || rep === "nul" || rep === "perdu")) return E("Changer d'agent", "Réponse insuffisante et effets limitants : " + (stimulant(m.classe) ? "essayer l'autre classe de stimulants ou une autre libération." : "revoir les options plus bas.") + retrait, ["ld"], down, "En attendant, réduire à");
    if (lim) return E("Réduire la dose", "Bonne réponse, mais effets limitants : revenir au palier précédent, changer l'heure de prise ou la libération.", ["ld"], down, "Réduire à");
    if (rep === "part" || rep === "nul" || rep === "perdu") {
      const fr1 = freins(p, cond);
      if (fr1.length) return E("Attendre avant d'augmenter", "À régler d'abord : " + fr1.join(", ") + ". Voir la conduite plus haut." + retrait, ["ld"]);
      if (rep === "perdu") return E("Chercher la cause avant d'augmenter", "Observance, sommeil, humeur, consommation, stresseur, changement de générique. Si rien n'explique la perte d'effet, monter d'un palier.", ["ld"], up, "Si rien ne l'explique, monter à");
      if (up) return E("Monter au palier suivant", "Paliers : " + m.palierTxt + ". Maximum : " + m.maxTxt[p.age] + "." + (m.id === "atx" ? " Juger l'effet complet après 6 à 8 semaines." : ""), ["tab", "ld"], up, "Monter à");
      if (m.id === "atx" && !paliersAtx(p)) return E("Entrer le poids", "Le palier de l'atomoxétine dépend du poids.", ["m_atx"]);
      return E("Dose maximale atteinte", stimulant(m.classe) ? "Revoir le diagnostic, l'observance et les comorbidités, puis essayer l'autre classe de stimulants. Après les deux classes : atomoxétine, ou guanfacine en appoint (6 à 17 ans)."
        : "Revoir le diagnostic, l'observance et les comorbidités, puis changer d'agent. Avis spécialisé si les symptômes persistent.", ["ld", "inesss"]);
    }
    if (rep === "bon") return E("Garder la même dose", "La dose est optimale quand un palier de plus n'apporte rien. Revoir le besoin du traitement chaque année.", ["ld", "inesss"], { v, t: listeDoses(m).find(d => d.v === v).t }, "Poursuivre");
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
    const m = o.m, li = el("li", "item med" + (choix && choix.id === m.id ? " choisi" : "") + (o.groupe === "ecarte" ? " ecarte" : "")), d = deplie(el("details"), "m:" + m.id), s = el("summary");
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
      const b = el("button", "retenir", choix && choix.id === m.id ? "Retenu ✓" : "Retenir");
      b.type = "button"; b.dataset.med = m.id; b.setAttribute("aria-pressed", String(!!(choix && choix.id === m.id)));
      b.setAttribute("aria-label", (choix && choix.id === m.id ? "Retirer " : "Retenir ") + m.nom);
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

  function blocPlan(p) {
    const m = M[choix.id], b = bloc("retenu", "Médicament retenu"), c = el("div", "plan-c"), lab = el("label", "champ large"), sel = el("select"), l = dosesPossibles(m, p);
    sel.id = "plan-dose";
    if (!l.some(d => d.v === choix.dose)) { const dep = doseDepart(m, p); choix.dose = dep ? dep.v : null; }
    if (choix.dose == null) sel.append(new Option("Dose à préciser", ""));
    l.forEach(d => sel.append(new Option(d.t, String(d.v), false, d.v === choix.dose)));
    lab.append(el("span", null, "Dose"), sel);
    const x = el("button", "tout", "Retirer");
    x.type = "button"; x.id = "retirer";
    c.append(el("p", "plan-n", m.nom), lab, x);
    b.append(c, el("p", "aide-l", "Départ : " + m.departTxt + ". Maximum : " + m.maxTxt[p.age] + "."));
    return b;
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
    const actif = document.activeElement, garde = actif && sortie.contains(actif) ? (actif.id ? "#" + actif.id : ["med", "imp", "rv", "id", "etape"].map(k => actif.dataset[k] != null ? "[data-" + k + '="' + actif.dataset[k] + '"]' : "").join("")) : "";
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
    if (choix && (opts.find(o => o.m.id === choix.id) || {}).groupe === "ecarte") choix = null;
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
    if (et) {
      const b = bloc("etape", "Prochaine étape"), c = el("div", "etape-c");
      c.append(el("p", "etape-t", et.titre), el("p", "txt", et.texte));
      if (et.dose) {
        const on = choix && choix.id === et.m.id && choix.dose === et.dose.v, x = el("button", "retenir" + (on ? " on" : ""), (on ? "Retenu : " : et.verbe + " ") + et.m.nom + " " + et.dose.t);
        x.type = "button"; x.dataset.etape = String(et.dose.v); x.setAttribute("aria-pressed", String(!!on));
        c.append(x);
      }
      c.append(sources(et.src)); b.append(c); sortie.append(b);
    } else if (p.type !== "eval") {
      const manque = !p.act ? "le traitement actuel" : p.actDose == null ? "la dose actuelle" : "la réponse au traitement";
      sortie.append(el("p", "vide", "Indiquez " + manque + " pour obtenir la prochaine étape."));
    }
    if (choix) sortie.append(blocPlan(p));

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
    const es = Object.entries(p.essais).map(([k, v]) => CLASSE[k] + " " + { eff: "efficace", ech: "inefficace à dose optimale", into: k === "mph" ? "mal toléré" : "mal tolérée" }[v]);
    if (es.length) L.push("Essais antérieurs : " + es.join(", ") + ".");
    if (p.act) { const m = M[p.act], d = listeDoses(m).find(x => x.v === p.actDose); L.push("Tx actuel : " + m.nom + (d ? " " + d.t : "") + "."); }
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
    const plan = [];
    if (choix) {
      const m = M[choix.id], d = listeDoses(m).find(x => x.v === choix.dose), t = m.nom + (d ? " " + d.t : ", dose à préciser");
      const meme = p.act === choix.id && p.actDose != null && choix.dose != null;
      plan.push(meme ? (choix.dose > p.actDose ? "augmenter " + t.replace(m.nom, m.nom + " à") : choix.dose < p.actDose ? "réduire " + t.replace(m.nom, m.nom + " à") : "poursuivre " + t) : "débuter " + t);
    }
    if (rv) plan.push("RV " + rv);
    else if (faits.has("rv_e") && p.type !== "suivi") plan.push("RV 2 à 4 sem");
    if (plan.length) L.push("Plan : " + plan.join(" ; ") + ".");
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
    if (b.id === "retirer") choix = null;
    else if (b.dataset.med) {
      if (choix && choix.id === b.dataset.med) choix = null;
      else { const m = M[b.dataset.med], d = p.act === m.id && p.actDose != null ? { v: p.actDose } : doseDepart(m, p); choix = { id: m.id, dose: d ? d.v : null }; }
    } else if (b.dataset.etape) {
      const v = +b.dataset.etape;
      choix = choix && choix.id === p.act && choix.dose === v ? null : { id: p.act, dose: v };
    } else if (b.dataset.imp) impression = impression === b.dataset.imp ? "" : b.dataset.imp;
    else if (b.dataset.rv) rv = rv === b.dataset.rv ? "" : b.dataset.rv;
    else return;
    afficher();
  });
  sortie.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "plan-dose" && choix) { choix.dose = t.value === "" ? null : +t.value; return afficher(); }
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
    if (e.target.closest("#normal")) {
      form.querySelectorAll(".q[data-q]").forEach(q => { if (!q.hidden && !q.querySelector("input:checked")) q.querySelector("input").checked = true; });
      afficher();
    }
  });
  // Les champs à taper sont suivis par « input » : les relire au « change » referait le bilan pendant le clic qui suit, et le clic serait perdu.
  const tape = i => i.type === "number" || i.type === "text";
  form.addEventListener("change", e => { if (!tape(e.target)) afficher(e.target); });
  form.addEventListener("input", e => { if (tape(e.target)) afficher(e.target); });
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("reset", () => setTimeout(() => {
    form.querySelectorAll(".info-i").forEach(b => { b.setAttribute("aria-expanded", "false"); b.nextElementSibling.hidden = true; });
    faits.clear(); ouverts.clear(); choix = null; impression = rv = ""; toutOuvert = false;
    afficher();
  }, 0));
  afficher();
})();
