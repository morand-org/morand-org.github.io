/* Examen CMFC (Morand) : défi du jour et révision espacée. Banque : /cmfc/banque.json (outils/cmfc/construire-banque.mjs).
   Questions en cas cliniques, comme les SAMP : une vignette, puis 2 à 5 questions. Pointage du CMFC : 1 point par bonne réponse
   choisie (un menu « choisissez-en trois » vaut 3 points).
   Progrès gardés sur l'appareil seulement (localStorage « morand-cmfc-v2 ») ; aucun compte pour l'instant. */
(() => {
  "use strict";
  const CLE = "morand-cmfc-v2";   // v1 : questions isolées, numérotées autrement
  const INTERVALLES = [1, 3, 7, 14, 30];   // jours avant le retour, selon la boîte (0 : manquée ; 1 à 4 : réussie 1 à 4 fois de suite)
  const MAITRISEE = 5;                     // réussie au retour de 30 jours : maîtrisée, ne revient plus d'elle-même
  const NOUVELLES_PAR_JOUR = 10;
  const TAILLE_DEFI = 10;                  // questions, en cas entiers de sujets différents
  const RANGS = { 1: "recommandation canadienne officielle", 2: "société médicale canadienne", 3: "organisme national", 4: "guide provincial, régional ou institutionnel", 5: "synthèse", 6: "étude" };
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."];

  const $ = s => document.querySelector(s);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const SVG = "http://www.w3.org/2000/svg";
  const icone = (id, cls) => { const s = document.createElementNS(SVG, "svg"); s.setAttribute("viewBox", id.startsWith("cm-e-") ? "0 0 64 64" : "0 0 24 24");
    s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); if (cls) s.setAttribute("class", cls);
    const u = document.createElementNS(SVG, "use"); u.setAttribute("href", "#" + id); s.append(u); return s; };
  const pourcent = (pts, max) => `${Math.round(pts / max * 100)}\u00a0%`;
  const points = (pts, max) => `${pts} / ${max} point${max > 1 ? "s" : ""}`;
  const dateLisible = j => { const [a, m, d] = j.split("-").map(Number); return `${d} ${MOIS[m - 1]} ${a}`; };

  // Jour de l'Est (comme le défi de Géographie), et calendrier en jours entiers.
  const aujourdhui = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date());
  const plusJours = (j, n) => { const d = new Date(j + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  const vide = () => ({ rep: {}, defi: {}, nouvelles: { jour: "", n: 0 } });
  const lire = () => { try { const m = JSON.parse(localStorage.getItem(CLE)); if (m && typeof m === "object") return Object.assign(vide(), m); } catch (e) { /* illisible */ } return vide(); };
  const ecrire = m => { m.maj = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) { /* navigation privée */ } };

  // Hasard reproductible : le défi du jour est le même pour tous, dans le même ordre.
  const graine = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const hasard = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const melanger = (t, r = Math.random) => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let B = null, Q = new Map(), S = new Map(), partie = null;

  /* ---------- Calendrier de révision ---------- */
  // Réussie quand elle était due (ou nouvelle) : elle monte d'une boîte. Réussie avant son retour : rien ne change.
  // Manquée (ou réussie en partie) : retour le lendemain, boîte 0.
  function noter(m, q, pts) {
    const jour = aujourdhui(), r = m.rep[q.id] || { n: 0, ok: 0, boite: 0, due: null };
    const nouvelle = !m.rep[q.id], due = nouvelle || (r.due && r.due <= jour);
    r.n++; r.vu = jour; r.dernier = pts;
    if (pts === maxDe(q)) { r.ok++; if (due) { r.boite = Math.min(MAITRISEE, r.boite + 1); r.due = r.boite >= MAITRISEE ? null : plusJours(jour, INTERVALLES[r.boite]); } }
    else { r.boite = 0; r.due = plusJours(jour, INTERVALLES[0]); }
    m.rep[q.id] = r;
  }
  // Les questions dues reviennent une à une, chacune avec sa vignette ; celles d'un même cas gardent leur ordre.
  // Les nouvelles arrivent par cas entiers, dans l'ordre du cas, jusqu'à 10 par jour (le dernier cas peut être coupé : la suite viendra).
  function aReviser(m, sujet) {
    const jour = aujourdhui(), qs = B.questions.filter(q => !sujet || q.sujet === sujet);
    const rangCas = new Map(melanger(Object.keys(B.cas)).map((c, i) => [c, i]));
    const dues = qs.filter(q => m.rep[q.id] && m.rep[q.id].due && m.rep[q.id].due <= jour)
      .sort((a, b) => m.rep[a.id].due.localeCompare(m.rep[b.id].due) || rangCas.get(a.cas) - rangCas.get(b.cas) || a.id.localeCompare(b.id));
    const deja = m.nouvelles.jour === jour ? m.nouvelles.n : 0, place = Math.max(0, NOUVELLES_PAR_JOUR - deja);
    const neuves = new Set(qs.filter(q => !m.rep[q.id]).map(q => q.id));
    const parCas = [...rangCas.keys()].map(c => B.cas[c].questions.filter(id => neuves.has(id))).filter(l => l.length);
    const prises = [];
    for (const l of parCas) if (prises.length + l.length <= place) prises.push(...l);
    for (const l of parCas) for (const id of l) if (prises.length < place && !prises.includes(id)) prises.push(id);
    const nouvelles = parCas.flat().filter(id => prises.includes(id)).map(id => Q.get(id));
    return { dues, nouvelles };
  }

  /* ---------- Défi du jour ---------- */
  // Des cas entiers, de sujets différents, tirés au hasard du jour, qui font 10 questions en tout (à défaut, le total le plus proche).
  // Les questions d'un cas gardent leur ordre, comme à l'examen.
  function questionsDuDefi(jour) {
    const r = hasard(graine("cmfc-defi-" + jour)), taille = c => B.cas[c].questions.length;
    const parSujet = melanger(B.sujets.map(s => melanger(Object.keys(B.cas).filter(c => B.cas[c].sujet === s.id), r)), r);
    const ecart = l => Math.abs(TAILLE_DEFI - l.reduce((a, c) => a + taille(c), 0));
    let proche = [];
    const chercher = (i, pris, n) => {
      if (n === TAILLE_DEFI) return pris;
      if (ecart(pris) < ecart(proche)) proche = pris;
      if (i >= parSujet.length || n > TAILLE_DEFI) return null;
      for (const c of parSujet[i]) { const t = chercher(i + 1, [...pris, c], n + taille(c)); if (t) return t; }
      return chercher(i + 1, pris, n);
    };
    return (chercher(0, [], 0) || proche).flatMap(c => B.cas[c].questions);
  }
  function serieDefi(m) {
    let j = aujourdhui(), n = 0; const faitAuj = !!(m.defi[j] && m.defi[j].fini);
    if (!faitAuj) j = plusJours(j, -1);
    while (m.defi[j] && m.defi[j].fini) { n++; j = plusJours(j, -1); }
    return { n, faitAuj };
  }
  const maxDe = q => q.format === "menu" ? q.a_choisir : 1;
  const somme = t => t.reduce((a, x) => a + (x || 0), 0);
  const maxDes = ids => somme(ids.map(id => maxDe(Q.get(id))));

  /* ---------- Accueil ---------- */
  function majAccueil() {
    const m = lire(), jour = aujourdhui(), d = m.defi[jour];
    $("#cm-defi-etat").textContent = d && d.fini ? `Fait aujourd'hui : ${points(somme(d.scores), maxDes(d.ids))}` : d ? `En cours : ${d.scores.filter(s => s !== null).length} / ${d.ids.length} questions` : "Nouveau défi aujourd'hui";
    $("#cm-defi-go").textContent = d && d.fini ? "Voir" : d ? "Reprendre" : "Jouer";
    const se = serieDefi(m), p = $("#cm-defi-serie");
    p.hidden = !se.n; p.replaceChildren();
    if (se.n) { p.classList.toggle("cp-serie-a-garder", !se.faitAuj); p.append(flamme(), el("span", "", "Série : "), el("b", "", `${se.n} jour${se.n > 1 ? "s" : ""}`)); }
    const r = aReviser(m, "");
    $("#cm-revision-etat").textContent = r.dues.length || r.nouvelles.length ? [r.dues.length ? `${r.dues.length} à revoir` : "", r.nouvelles.length ? `${r.nouvelles.length} nouvelle${r.nouvelles.length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ") : "Rien à revoir aujourd'hui";
    const liste = $("#cm-sujets"); liste.replaceChildren();
    for (const s of B.sujets) {
      const qs = B.questions.filter(q => q.sujet === s.id), vues = qs.filter(q => m.rep[q.id]).length;
      const dues = qs.filter(q => m.rep[q.id] && m.rep[q.id].due && m.rep[q.id].due <= jour).length;
      const maitrise = qs.reduce((a, q) => a + (m.rep[q.id] ? m.rep[q.id].boite : 0), 0) / (MAITRISEE * qs.length);
      const li = el("li", "cm-sujet-l"), j = el("div", "cp-jauge"), i = el("i");
      j.setAttribute("aria-hidden", "true"); i.style.setProperty("--maitrise", Math.round(maitrise * 100) + "%"); j.append(i);
      li.append(icone("cm-i-" + s.domaine, "cm-ico"), el("h3", "", s.titre), el("p", "cm-sujet-etat", `${vues} / ${qs.length} vues${dues ? ` · ${dues} à revoir` : ""}`), j);
      liste.append(li);
    }
    $("#cm-sujets-note").textContent = `${B.total_sujets - B.sujets.length} autres sujets à venir.`;
  }
  function flamme() {
    const s = document.createElementNS(SVG, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "cp-flamme"); s.setAttribute("aria-hidden", "true");
    const a = document.createElementNS(SVG, "path"); a.setAttribute("class", "cp-flamme-dehors"); a.setAttribute("d", "M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-3 1.6-5 3-6.5.3 2 1.2 3.2 2.5 3.8C11 8 10.5 5 12 2z");
    const b = document.createElementNS(SVG, "path"); b.setAttribute("class", "cp-flamme-dedans"); b.setAttribute("d", "M12 12c.6 2 3 3 3 5.6a3 3 0 0 1-6 0c0-1.6.8-2.6 1.6-3.4.2 1 .7 1.6 1.4 1.9-.3-1.5-.4-2.8 0-4.1z");
    s.append(a, b); return s;
  }

  /* ---------- Écrans ---------- */
  const ECRANS = ["#cm-accueil", "#cm-reglage", "#cm-partie", "#cm-fin"];
  function montrer(id) {
    for (const e of ECRANS) $(e).hidden = e !== id;
    document.body.classList.toggle("cp-en-jeu", id !== "#cm-accueil");
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function accueil() { partie = null; majAccueil(); montrer("#cm-accueil"); }

  function ouvrirRevision() {
    const sel = $("#cm-sujet");
    if (sel.options.length === 1) for (const s of B.sujets) { const o = el("option", "", s.titre); o.value = s.id; sel.append(o); }
    majReglage(); montrer("#cm-reglage"); $("#cm-reglage-titre").focus();
  }
  function majReglage() {
    const r = aReviser(lire(), $("#cm-sujet").value), n = r.dues.length + r.nouvelles.length;
    $("#cm-reglage-compte").textContent = n ? `Aujourd'hui : ${r.dues.length} à revoir, ${r.nouvelles.length} nouvelle${r.nouvelles.length > 1 ? "s" : ""}` : "Rien à revoir aujourd'hui pour ce choix. Revenez demain.";
    $("#cm-commencer").disabled = !n;
  }

  function demarrerDefi() {
    const m = lire(), jour = aujourdhui();
    if (!m.defi[jour]) { const ids = questionsDuDefi(jour); m.defi[jour] = { ids, scores: ids.map(() => null), fini: false }; ecrire(m); }
    const d = m.defi[jour];
    if (d.fini) return finDefi(jour);
    partie = { mode: "defi", jour, ids: d.ids, cas: [...new Set(d.ids.map(id => Q.get(id).cas))], i: d.scores.findIndex(s => s === null), scores: d.scores.slice(), choisi: [] };
    poser();
  }
  function demarrerRevision() {
    const sujet = $("#cm-sujet").value, r = aReviser(lire(), sujet);
    partie = { mode: "revision", sujet, ids: [...r.dues, ...r.nouvelles].map(q => q.id), nouvelles: new Set(r.nouvelles.map(q => q.id)), i: 0, scores: [], choisi: [] };
    if (!partie.ids.length) return majReglage();
    poser();
  }

  /* ---------- Question ---------- */
  function poser() {
    const q = Q.get(partie.ids[partie.i]);
    // Ordre des choix : mêlé (dans la banque, la bonne réponse est souvent la première) ; au défi, le même pour tous.
    partie.ordre = melanger(q.choix.map((_, k) => k), partie.mode === "defi" ? hasard(graine(partie.jour + q.id)) : Math.random);
    partie.choisi = []; partie.repondu = false;
    const n = partie.ids.length;
    $("#cm-partie").dataset.question = q.id;
    $("#cm-etat").textContent = `${partie.mode === "defi" ? "Défi du jour" : "Révision"} · ${partie.i + 1} / ${n}`;
    $("#cm-progres").style.setProperty("--avance", Math.round(partie.i / n * 100) + "%");
    const st = $("#cm-statut-q"); st.textContent = q.relue ? "Relue" : "Non relue"; st.classList.toggle("cm-relue", !!q.relue);
    const s = S.get(q.sujet), suj = $("#cm-sujet-q"); suj.replaceChildren(icone("cm-i-" + s.domaine, "cm-ico"), el("span", "", s.titre));
    // Le cas : sa vignette et ce que les questions précédentes du cas ont appris (utile quand une question revient seule).
    const c = B.cas[q.cas], rang = c.questions.indexOf(q.id), precedente = partie.i > 0 ? Q.get(partie.ids[partie.i - 1]) : null;
    const memeCas = !!precedente && precedente.cas === q.cas;
    $("#cm-cas").dataset.cas = q.cas;
    $("#cm-cas-tete").textContent = [partie.mode === "defi" ? `Cas ${partie.cas.indexOf(q.cas) + 1} sur ${partie.cas.length}` : "Cas clinique",
      B.milieux[c.milieu].nom, `question ${rang + 1} sur ${c.questions.length}`].join(" · ");
    $("#cm-vignette").textContent = c.vignette;
    const infos = c.questions.slice(0, rang).map(id => Q.get(id).info).filter(Boolean), ul = $("#cm-cas-suite-liste");
    ul.replaceChildren(...infos.map(t => el("li", "", t))); $("#cm-cas-suite").hidden = !infos.length;
    $("#cm-enonce").textContent = q.enonce;
    const menu = q.format === "menu", ol = $("#cm-choix");
    ol.classList.toggle("cm-menu", menu); ol.replaceChildren();
    partie.ordre.forEach((k, pos) => {
      const b = el("button", "cm-option"); b.type = "button"; b.dataset.k = k;
      if (menu) b.setAttribute("aria-pressed", "false");
      b.append(el("span", "cm-n", String(pos + 1)), el("span", "cm-t", q.choix[k]));
      b.addEventListener("click", () => menu ? basculer(b, q) : repondre(q, [k]));
      const li = el("li"); li.append(b); ol.append(li);
    });
    majConsigne(q);
    $("#cm-valider-p").hidden = !menu; $("#cm-valider").disabled = true;
    $("#cm-corr").hidden = true; $("#cm-terminer").hidden = false;
    montrer("#cm-partie"); $("#cm-enonce").focus({ preventScroll: true });
    // Même cas que la question précédente : on amène l'énoncé dans l'écran (téléphone), la vignette reste juste au-dessus.
    if (memeCas) { const haut = $("#cm-enonce").getBoundingClientRect().top; if (haut > innerHeight * 0.55) window.scrollBy({ top: haut - innerHeight * 0.25, behavior: "instant" }); }
  }
  // L'énoncé porte déjà la consigne (« Choisissez-en TROIS. ») : ici, seulement le compte des choix.
  function majConsigne(q) {
    const c = $("#cm-consigne"); c.replaceChildren();
    if (q.format !== "menu") return;
    c.append(document.createTextNode("Vos choix"), el("span", "", `${partie.choisi.length} / ${q.a_choisir}`));
  }
  function basculer(b, q) {
    if (partie.repondu) return;
    const k = Number(b.dataset.k), i = partie.choisi.indexOf(k);
    if (i >= 0) partie.choisi.splice(i, 1);
    else if (partie.choisi.length < q.a_choisir) partie.choisi.push(k);
    else return;
    b.setAttribute("aria-pressed", String(partie.choisi.includes(k)));
    majConsigne(q); $("#cm-valider").disabled = partie.choisi.length !== q.a_choisir;
  }

  // Pointage du CMFC : 1 point par bonne réponse choisie, 0 par mauvaise. QCM : 1 ou 0 ; menu de trois : 0 à 3.
  function repondre(q, choisis) {
    if (partie.repondu) return;
    partie.repondu = true; partie.choisi = choisis;
    const pts = choisis.filter(k => q.bonnes.includes(k)).length;
    partie.scores[partie.i] = pts;
    const m = lire(); noter(m, q, pts);
    if (partie.mode === "defi") { const d = m.defi[partie.jour]; d.scores[partie.i] = pts; d.fini = d.scores.every(s => s !== null); }
    else if (partie.nouvelles.has(q.id)) { const jour = aujourdhui(); m.nouvelles = { jour, n: (m.nouvelles.jour === jour ? m.nouvelles.n : 0) + 1 }; }
    ecrire(m);
    corriger(q, pts);
  }

  function corriger(q, pts) {
    const menu = q.format === "menu", pos = k => partie.ordre.indexOf(k) + 1, max = maxDe(q), tout = pts === max;
    for (const b of document.querySelectorAll("#cm-choix .cm-option")) {
      const k = Number(b.dataset.k), bonne = q.bonnes.includes(k), pris = partie.choisi.includes(k);
      b.disabled = true;
      if (bonne && pris) { b.classList.add("cm-bonne"); b.append(marque("cm-i-ok", menu ? "Bon choix" : "Votre choix")); }
      else if (bonne) { b.classList.add(menu ? "cm-oubliee" : "cm-bonne"); b.append(marque("cm-i-ok", "Bonne réponse")); }
      else if (pris) { b.classList.add("cm-mauvaise"); b.append(marque("cm-i-non", "Votre choix")); }
    }
    $("#cm-valider-p").hidden = true;
    const v = $("#cm-verdict"); v.className = "cm-verdict " + (tout ? "cm-v-ok" : pts > 0 ? "cm-v-partiel" : "cm-v-non");
    v.replaceChildren(icone(tout ? "cm-i-ok" : "cm-i-non"), el("span", "", menu ? `${pts} point${pts > 1 ? "s" : ""} sur ${max}${tout ? ". Bravo." : "."}` : tout ? "Bonne réponse." : "Pas tout à fait."));
    const c = $("#cm-corr-corps"); c.replaceChildren();
    if (!tout) {
      const rep = el("p", "cm-rep", q.bonnes.length > 1 ? "Bonnes réponses : " : "Bonne réponse : ");
      rep.append(el("b", "", q.bonnes.slice().sort((a, b) => pos(a) - pos(b)).map(k => `${pos(k)}. ${q.choix[k]}`).join(" ; ")));
      c.append(rep);
    }
    c.append(el("h3", "", "Explication"), el("p", "", q.explication));
    // Une ligne par raison : les choix qui ont la même raison sont regroupés (fréquent aux menus).
    const autres = Object.keys(q.pourquoi_pas).map(Number).sort((a, b) => pos(a) - pos(b)), raisons = new Map();
    for (const k of autres) { const t = q.pourquoi_pas[k]; if (!raisons.has(t)) raisons.set(t, []); raisons.get(t).push(k); }
    if (raisons.size) {
      const ul = el("ul", "cm-pourquoi");
      for (const [t, ks] of raisons) { const li = el("li"), ns = el("span", "cm-ns"); ns.append(...ks.map(k => el("span", "cm-n", String(pos(k))))); li.append(ns, el("span", "", t)); ul.append(li); }
      c.append(el("h3", "", "Pourquoi pas les autres"), ul);
    }
    if (q.perle) { const d = el("div", "cm-boite"), t = el("div"); t.append(el("b", "", "Perle de sécurité. "), document.createTextNode(q.perle)); d.append(icone("cm-i-perle"), t); c.append(d); }
    if (q.nuance_qc) { const d = el("div", "cm-boite cm-qc"), t = el("div"); t.append(el("b", "", "Au Québec. "), document.createTextNode(q.nuance_qc)); d.append(t); c.append(d); }
    const s = S.get(q.sujet);
    for (const id of q.objectifs) {
      const o = B.objectifs[id], d = el("div", "cm-cle");
      d.append(el("p", "cm-cle-tag", `Élément clé du CMFC · ${s.titre}`), el("p", "cm-cle-texte", o.element));
      if (o.sous) d.append(el("p", "cm-cle-sous", o.sous));
      d.append(el("small", "", B.attribution));
      c.append(d);
    }
    c.append(el("h3", "", q.sources.length > 1 ? "Sources" : "Source"), sources(q));
    const st = el("p", "cm-statuts");
    if (q.verifiee) st.append(el("span", "cm-statut cm-oui", `✓ Vérifiée contre ses sources · ${dateLisible(q.verifiee)}`));
    st.append(q.relue ? el("span", "cm-statut cm-oui", "✓ Relue par un médecin") : el("span", "cm-statut cm-non", "Relue par un médecin : pas encore"));
    c.append(st);
    $("#cm-suivante").textContent = partie.i + 1 < partie.ids.length ? "Question suivante" : "Voir le résultat";
    $("#cm-corr").hidden = false; $("#cm-verdict").focus({ preventScroll: true });
    // La correction commence plus bas que l'écran (téléphone) : on la monte au tiers de la hauteur, les choix marqués restent juste au-dessus.
    const haut = v.getBoundingClientRect().top;
    if (haut > innerHeight * 0.6) window.scrollBy({ top: haut - innerHeight * 0.3, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  function marque(id, texte) { const s = el("span", "cm-marque"); s.append(icone(id), el("span", "", texte)); return s; }
  // Une fiche par source ; ses passages cités, repliés, dans la langue du document.
  function sources(q) {
    const ul = el("ul", "cm-sources"), parSource = new Map();
    for (const r of q.sources) { const e = B.extraits[r.extrait]; if (!parSource.has(e.source)) parSource.set(e.source, { role: r.role, extraits: [] }); const g = parSource.get(e.source); g.extraits.push(e); if (r.role === "principale") g.role = "principale"; }
    for (const [id, g] of [...parSource].sort((a, b) => (a[1].role === "principale" ? 0 : 1) - (b[1].role === "principale" ? 0 : 1))) {
      const src = B.sources[id], li = el("li", "cm-source"), t = el("div");
      t.append(el("p", "cm-source-role", g.role === "principale" ? "Source principale" : "Source complémentaire"), el("span", "cm-source-titre", src.titre));
      const meta = el("p"); const rang = el("span", "cm-rang" + (src.regionale ? " cm-regionale" : ""), `Rang ${src.rang}${src.regionale ? " · source régionale" : ""}`);
      rang.title = RANGS[src.rang] || ""; meta.append(rang, document.createTextNode(`${src.organisme} · ${src.annee}`)); t.append(meta);
      const det = el("details"); det.append(el("summary", "", g.extraits.length > 1 ? `Passages cités (${g.extraits.length})` : "Passage cité"));
      for (const e of g.extraits) { det.append(el("p", "", e.lieu)); for (const c of e.citation) det.append(el("blockquote", "", `« ${c} »`)); }
      t.append(det);
      if (src.lien) { const p = el("p"), a = el("a", "", "Ouvrir le document"); a.href = src.lien; a.target = "_blank"; a.rel = "noopener"; p.append(a); t.append(p); }
      li.append(icone("cm-i-livre"), t); ul.append(li);
    }
    return ul;
  }

  function suivante() {
    if (partie.i + 1 < partie.ids.length) { partie.i++; return poser(); }
    if (partie.mode === "defi") return finDefi(partie.jour);
    finRevision();
  }
  function terminer() {
    if (!partie) return accueil();
    if (partie.mode === "defi") return accueil();   // le défi reprend où il était
    finRevision();
  }

  /* ---------- Fin ---------- */
  const etat = (pts, max) => pts === max ? "ok" : pts > 0 ? "partiel" : "non";
  function cases(ids, scores) {
    const p = $("#cm-fin-cases"), faites = ids.map((id, i) => [Q.get(id), scores[i]]).filter(([, s]) => s !== undefined && s !== null);
    p.replaceChildren(); p.hidden = !faites.length;
    for (const [q, s] of faites) p.append(el("span", "cp-case " + { ok: "cp-case-bon", partiel: "cp-case-partiel", non: "cp-case-faux" }[etat(s, maxDe(q))]));
    p.setAttribute("aria-label", faites.map(([q, s], i) => `Question ${i + 1} : ${{ ok: "réussie", partiel: "en partie", non: "manquée" }[etat(s, maxDe(q))]}`).join(", "));
  }
  // Une ligne par cas (sujet, milieu, début de la vignette), puis une par question (sa question, sans la consigne) avec ses points.
  const question = q => q.enonce.replace(/\s*Choisissez-en [A-ZÉ]+\.\s*$/u, "").replace(/^.*[.!]\s+(?=[A-ZÀ-ÖØ-Þ][^.!]*\?$)/u, "");
  const debut = (t, n) => t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "").replace(/[\s,;:]+$/u, "") + "…";
  function listeFin(ids, scores) {
    const ol = $("#cm-fin-liste"); ol.replaceChildren(); let cas = null;
    ids.forEach((id, i) => { const q = Q.get(id), s = scores[i]; if (s === undefined || s === null) return;
      if (q.cas !== cas) { cas = q.cas; const c = B.cas[cas], li = el("li", "cm-f-cas");
        li.append(el("b", "", `${S.get(q.sujet).titre} · ${B.milieux[c.milieu].nom}`), el("span", "", debut(c.vignette, 90))); ol.append(li); }
      const e = etat(s, maxDe(q)), li = el("li", "cm-f-q cm-f-" + e);
      li.append(icone(e === "ok" ? "cm-i-ok" : "cm-i-non"), el("span", "", debut(question(q), 90)), el("small", "", `${s} / ${maxDe(q)}`));
      ol.append(li); });
  }
  function finDefi(jour) {
    const m = lire(), d = m.defi[jour], se = serieDefi(m);
    $("#cm-fin-titre").textContent = "Défi du jour terminé";
    const pts = somme(d.scores), max = maxDes(d.ids);
    $("#cm-fin-score").textContent = `${points(pts, max)} · ${pourcent(pts, max)}`;
    cases(d.ids, d.scores);
    const p = $("#cm-fin-serie"); p.replaceChildren(); p.hidden = !se.n;
    if (se.n) p.append(flamme(), el("span", "", "Série : "), el("b", "", `${se.n} jour${se.n > 1 ? "s" : ""}`));
    $("#cm-fin-suite").textContent = "Prochain défi demain";
    listeFin(d.ids, d.scores);
    partie = null; montrer("#cm-fin"); $("#cm-fin-titre").focus();
  }
  function finRevision() {
    const faites = partie.ids.filter((_, i) => partie.scores[i] !== undefined), r = aReviser(lire(), partie.sujet);
    const pts = somme(partie.scores), max = maxDes(faites), reussies = faites.filter(id => partie.scores[partie.ids.indexOf(id)] === maxDe(Q.get(id))).length;
    $("#cm-fin-titre").textContent = faites.length ? "Révision terminée" : "Révision interrompue";
    $("#cm-fin-score").textContent = faites.length ? `${points(pts, max)} · ${reussies} question${reussies > 1 ? "s" : ""} réussie${reussies > 1 ? "s" : ""} sur ${faites.length}` : "";
    cases(partie.ids, partie.scores);
    $("#cm-fin-serie").hidden = true;
    $("#cm-fin-suite").textContent = r.dues.length + r.nouvelles.length ? `Encore aujourd'hui : ${r.dues.length + r.nouvelles.length} question${r.dues.length + r.nouvelles.length > 1 ? "s" : ""}` : "Les questions manquées reviendront demain";
    listeFin(partie.ids, partie.scores);
    partie = null; montrer("#cm-fin"); $("#cm-fin-titre").focus();
  }

  /* ---------- Clavier : 1 à 9 pour choisir, Entrée pour valider ou passer à la suite ---------- */
  document.addEventListener("keydown", e => {
    if (!partie || $("#cm-partie").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^[1-9]$/.test(e.key) && !partie.repondu) { const b = document.querySelectorAll("#cm-choix .cm-option")[Number(e.key) - 1]; if (b) { e.preventDefault(); b.click(); } }
    else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLAnchorElement) && !(e.target instanceof HTMLElement && e.target.closest("summary"))) {
      if (partie.repondu) { e.preventDefault(); suivante(); } else if (!$("#cm-valider").disabled) { e.preventDefault(); $("#cm-valider").click(); } }
  });

  /* ---------- Démarrage ---------- */
  $("#cm-defi-go").addEventListener("click", demarrerDefi);
  $("#cm-revision-go").addEventListener("click", ouvrirRevision);
  $("#cm-sujet").addEventListener("change", majReglage);
  $("#cm-commencer").addEventListener("click", demarrerRevision);
  $("#cm-valider").addEventListener("click", () => { const q = Q.get(partie.ids[partie.i]); if (partie.choisi.length === q.a_choisir) repondre(q, partie.choisi.slice()); });
  $("#cm-suivante").addEventListener("click", suivante);
  $("#cm-terminer").addEventListener("click", terminer);
  $("#cm-fin-accueil").addEventListener("click", accueil);
  $("#cm-vers-accueil").addEventListener("click", () => partie && partie.mode === "revision" && partie.scores.length ? finRevision() : accueil());

  fetch("/cmfc/banque.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(b => {
    B = b; Q = new Map(b.questions.map(q => [q.id, q])); S = new Map(b.sujets.map(s => [s.id, s]));
    $("#cm-avis-sujets").textContent = `${b.sujets.length} sujets`;
    $("#cm-avis-questions").textContent = `${Object.keys(b.cas).length} cas cliniques, ${b.questions.length} questions`;
    $("#cm-chargement").textContent = "";
    $("#cm-defi-go").disabled = false; $("#cm-revision-go").disabled = false;
    majAccueil();
  }).catch(() => { $("#cm-chargement").textContent = "Les questions n'ont pas pu être chargées. Vérifiez la connexion, puis rechargez la page."; });
})();
