/* Examen CMFC (Morand). Banque : /cmfc/banque/ (outils/cmfc/construire-banque.mjs), un index
   léger puis un fichier par sujet, chargé quand une question du sujet arrive (CmfcSuivi.chargerBanque).
   Deux formats, au choix en haut de la page (choix du propriétaire, 17 déc. 2026) :
   - Vignettes CMFC : questions en cas cliniques, comme les SAMP (une vignette, puis 2 à 5 questions). Pointage du CMFC :
     1 point par bonne réponse choisie (un menu « choisissez-en trois » vaut 3 points). Défi du jour et révision espacée.
   - Questions éclair : une phrase, quatre choix courts, une correction brève. Défi du jour, révision espacée,
     contre-la-montre et série sans faute ; ces deux derniers ne changent pas le calendrier de révision.
   - Examen blanc : 10 cas en 1 heure, sans correction avant la fin (choix du propriétaire, 22 déc. 2026).
   Avant les questions, le guide de lecture (/cmfc/guide/) : l'outil principal, en tête de l'accueil (demande du propriétaire, 24 déc. 2026).
   La maîtrise d'un sujet compte les deux formats.
   Progrès gardé sur l'appareil, et sur le compte (les mêmes comptes que Géographie) : cmfc/suivi.js (CmfcSuivi). */
(() => {
  "use strict";
  const SU = window.CmfcSuivi, { lire, ecrire, aujourdhui, plusJours } = SU;   // progrès (localStorage « morand-cmfc-v2 »), dates de l'Est, compte et classements
  const INTERVALLES = [1, 3, 7, 14, 30];   // jours avant le retour, selon la boîte (0 : manquée ; 1 à 4 : réussie 1 à 4 fois de suite)
  const MAITRISEE = 5;                     // réussie au retour de 30 jours : maîtrisée, ne revient plus d'elle-même
  const NOUVELLES = { cas: 10, eclair: 20 };   // questions jamais vues ajoutées à la révision, par jour
  const TAILLE_DEFI = 10;                  // questions : en cas entiers de sujets différents, ou 10 questions éclair de sujets variés
  const PAUSE = { bonne: 450, mauvaise: 1500 };   // contre-la-montre : temps d'affichage de la réponse avant la question suivante (ms)
  const RANGS = { 1: "recommandation canadienne officielle", 2: "société médicale canadienne", 3: "organisme national", 4: "guide provincial, régional ou institutionnel", 5: "synthèse", 6: "étude" };
  const MOIS_LONGS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juill.", "août", "sept.", "oct.", "nov.", "déc."];

  const $ = s => document.querySelector(s);
  // Espace insécable avant « ? », « : », « ; », « ! », « % » et dans les guillemets : jamais un signe seul au début d'une ligne.
  const typo = t => String(t).replace(/ (?=[?!:;%»])/g, "\u00a0").replace(/« /g, "«\u00a0");
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = typo(txt); return e; };
  const SVG = "http://www.w3.org/2000/svg";
  const icone = (id, cls) => { const s = document.createElementNS(SVG, "svg"); s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false"); if (cls) s.setAttribute("class", cls);
    const u = document.createElementNS(SVG, "use"); u.setAttribute("href", "#" + id); s.append(u); return s; };
  const pourcent = (pts, max) => `${Math.round(pts / max * 100)}\u00a0%`;
  const points = (pts, max) => `${pts} / ${max} point${max > 1 ? "s" : ""}`;
  const pluriel = (n, mots) => `${n} ${n > 1 ? mots.replace(/(\S+)/g, "$1s") : mots}`;   // « 2 bonnes réponses »
  const dateLisible = j => { const [a, m, d] = j.split("-").map(Number); return `${d} ${MOIS[m - 1]} ${a}`; };
  const moisLisible = j => { const [a, m] = j.split("-").map(Number); return `${MOIS[m - 1]} ${a}`; };
  const minutes = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const defis = (m, f) => f === "eclair" ? m.defiE : m.defi;
  const cleNouvelles = f => f === "eclair" ? "nouvellesE" : "nouvelles";

  // Hasard reproductible : le défi du jour est le même pour tous, dans le même ordre.
  const graine = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const hasard = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const melanger = (t, r = Math.random) => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let charger = null, pret = null;   // textes des questions, par sujet
  let B = null, Q = new Map(), S = new Map(), partie = null, R = { sujets: {}, q: {} }, L = null, format = "cas", reglage = "revision", chronoId = null, attente = null;
  const pool = (f, sujet) => (f === "eclair" ? B.eclair : B.questions).filter(q => !sujet || q.sujet === sujet);

  /* ---------- Calendrier de révision ---------- */
  // Réussie quand elle était due (ou nouvelle) : elle monte d'une boîte. Réussie avant son retour : rien ne change.
  // Manquée (ou réussie en partie) : retour le lendemain, boîte 0.
  function noter(m, q, pts) {
    const jour = aujourdhui(), r = m.rep[q.id] || { n: 0, ok: 0, boite: 0, due: null };
    const nouvelle = !m.rep[q.id], due = nouvelle || (r.due && r.due <= jour);
    r.n++; r.vu = jour; r.dernier = pts;
    if (pts === maxDe(q)) { r.ok++; if (due) { r.boite = Math.min(MAITRISEE, r.boite + 1); r.due = r.boite >= MAITRISEE ? null : plusJours(jour, INTERVALLES[r.boite]); } }
    else { r.boite = 0; r.due = plusJours(jour, INTERVALLES[0]); }
    m.rep[q.id] = r; SU.compter(m, pts === maxDe(q));
  }
  // Les questions dues reviennent une à une (une question en cas, avec sa vignette ; celles d'un même cas gardent leur ordre).
  // Nouvelles en cas : par cas entiers, dans l'ordre du cas, jusqu'à 10 par jour (le dernier cas peut être coupé : la suite viendra).
  // Nouvelles éclair : jusqu'à 20 par jour, mêlées.
  function aReviser(m, sujet, f) {
    const jour = aujourdhui(), qs = pool(f, sujet), nv = m[cleNouvelles(f)];
    const deja = nv.jour === jour ? nv.n : 0, place = Math.max(0, NOUVELLES[f] - deja);
    if (f === "eclair") {
      const dues = melanger(qs.filter(q => m.rep[q.id] && m.rep[q.id].due && m.rep[q.id].due <= jour)).sort((a, b) => m.rep[a.id].due.localeCompare(m.rep[b.id].due));
      return { dues, nouvelles: melanger(qs.filter(q => !m.rep[q.id])).slice(0, place) };
    }
    const rangCas = new Map(melanger(Object.keys(B.cas)).map((c, i) => [c, i]));
    const dues = qs.filter(q => m.rep[q.id] && m.rep[q.id].due && m.rep[q.id].due <= jour)
      .sort((a, b) => m.rep[a.id].due.localeCompare(m.rep[b.id].due) || rangCas.get(a.cas) - rangCas.get(b.cas) || a.id.localeCompare(b.id));
    const neuves = new Set(qs.filter(q => !m.rep[q.id]).map(q => q.id));
    const parCas = [...rangCas.keys()].map(c => B.cas[c].questions.filter(id => neuves.has(id))).filter(l => l.length);
    const prises = [];
    for (const l of parCas) if (prises.length + l.length <= place) prises.push(...l);
    for (const l of parCas) for (const id of l) if (prises.length < place && !prises.includes(id)) prises.push(id);
    const nouvelles = parCas.flat().filter(id => prises.includes(id)).map(id => Q.get(id));
    return { dues, nouvelles };
  }

  /* ---------- Défi du jour ---------- */
  // En cas : des cas entiers, de sujets différents, tirés au hasard du jour, qui font 10 questions en tout (à défaut, le total le plus proche).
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
  // Éclair : 10 questions, une par sujet tant qu'il y a des sujets, tirées au hasard du jour.
  function questionsDuDefiEclair(jour) {
    const r = hasard(graine("cmfc-eclair-" + jour));
    const tas = melanger(B.sujets.filter(s => s.eclair).map(s => melanger(B.eclair.filter(q => q.sujet === s.id), r)), r), ids = [];
    while (ids.length < TAILLE_DEFI && tas.some(t => t.length)) for (const t of tas) if (t.length && ids.length < TAILLE_DEFI) ids.push(t.shift().id);
    return ids;
  }
  function serieDefi(m, f) {
    const d = defis(m, f); let j = aujourdhui(), n = 0; const faitAuj = !!(d[j] && d[j].fini);
    if (!faitAuj) j = plusJours(j, -1);
    while (d[j] && d[j].fini) { n++; j = plusJours(j, -1); }
    return { n, faitAuj };
  }
  const maxDe = q => q && q.format === "menu" ? q.a_choisir : 1;
  const somme = t => t.reduce((a, x) => a + (x || 0), 0);
  const maxDes = ids => somme(ids.map(id => maxDe(Q.get(id))));
  // Records du contre-la-montre (par durée) et de la série, pour tous les sujets ou un seul.
  const cleRecord = (mode, duree, sujet) => [mode, duree || "", sujet || "tous"].join("|");

  /* ---------- Accueil ---------- */
  // Les 105 sujets en huit domaines, pour l'affichage seulement (l'icône d'une question suit « domaine », dans la banque).
  const DOMAINES = [
    ["Cardiovasculaire et métabolique", ["001", "011", "023", "029", "042", "048", "049", "059", "060", "071", "078", "084", "094", "095"]],
    ["Respiratoire, ORL et infections", ["002", "004", "009", "034", "036", "041", "043", "051", "053", "054", "064", "067", "068", "072", "074", "080", "096"]],
    ["Digestif, urinaire et hématologie", ["003", "010", "021", "024", "026", "030", "031", "047", "056", "079", "083", "085"]],
    ["Locomoteur, peau et neurologie", ["008", "012", "015", "020", "025", "027", "028", "032", "035", "037", "044", "061", "062", "073", "075", "097"]],
    ["Santé mentale", ["005", "013", "017", "019", "022", "058", "087", "091", "092", "093", "098", "099", "100", "101"]],
    ["Santé reproductive et sexuelle", ["014", "045", "055", "057", "065", "069", "082", "086", "088", "102", "103", "104"]],
    ["Enfants et personnes âgées", ["007", "018", "033", "052", "070", "077", "089"]],
    ["Relation, prévention et pratique", ["006", "016", "038", "039", "040", "046", "050", "063", "066", "076", "081", "090", "105"]]
  ];
  let filtre = "tous";
  const sansAccent = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").trim();
  const filtrage = () => filtre !== "tous" || !!sansAccent($("#cm-cherche").value);
  // Recherche et filtre : les domaines où il reste un sujet s'ouvrent ; sans filtre, chacun reprend son état.
  function filtrerSujets() {
    const q = sansAccent($("#cm-cherche").value), actif = filtrage(); let total = 0;
    for (const d of $("#cm-sujets").children) {
      let n = 0;
      for (const li of d.querySelectorAll(".cm-sujet-l")) {
        const garde = li.dataset.cherche.includes(q) && (filtre === "tous" || li.dataset.etat === (filtre === "neufs" ? "neuf" : "revoir"));
        li.hidden = !garde; if (garde) n++;
      }
      d.hidden = !n; d.open = actif || d.dataset.ouvert === "1"; d.querySelector(".cm-domaine-nb").textContent = pluriel(n, "sujet"); total += n;
    }
    for (const b of document.querySelectorAll(".cm-filtres button")) b.setAttribute("aria-pressed", String(b.dataset.filtre === filtre));
    $("#cm-sujets-vide").textContent = total ? "" : filtre === "revoir" && !q ? "Rien à revoir aujourd'hui." : "Aucun sujet ne correspond. Essayez un autre mot ou le filtre « Tous ».";
  }
  const reviserSujet = id => { ouvrirReglage("revision"); $("#cm-sujet").value = id; majReglage(); };
  // Le guide d'abord : où reprendre, les prochains sujets, les sections à relire selon les erreurs.
  function majGuide(m) {
    L = SU.lecture(m, R); const [x] = L.suite, go = $("#cm-guide-go"), nb = L.sujets.length;
    $("#cm-guide-etat").textContent = !nb ? "" : L.lues ? typo(`${L.lues} section${L.lues > 1 ? "s" : ""} lue${L.lues > 1 ? "s" : ""} sur ${L.total}${L.finis ? ` · ${pluriel(L.finis, "sujet")} au complet` : ""}`) : nb < B.total_sujets ? `${nb} sujets sur ${B.total_sujets} en ligne` : "";
    $("#cm-guide-piste").hidden = !L.lues; $("#cm-guide-piste i").style.setProperty("--p", 100 * L.lues / (L.total || 1) + "%");
    go.href = x ? x.lien : "/cmfc/guide/"; go.textContent = !x ? "Relire le guide" : x.lues ? "Reprendre la lecture" : L.lues ? "Sujet suivant" : "Commencer la lecture";
    if (x) go.setAttribute("aria-label", `${go.textContent} : ${x.titre}`); else go.removeAttribute("aria-label");
    document.querySelector(".cm-guide-table").hidden = !x;
    $("#cm-guide-suite").replaceChildren(...L.suite.slice(0, 5).map(s => { const li = el("li"), a = el("a"); a.href = s.lien; a.append(el("b", "", String(Number(s.id))), el("span", "", s.titre), el("small", "", s.lues ? `${s.lues} / ${s.n} lues` : s.son ? `${s.min} min · audio ${s.son} min` : `${s.min} min`)); li.append(a); return li; }));
    // Le même sujet à écouter ; pour qui a déjà commencé, tout est repris en haut de la page.
    const son = $("#cm-guide-son"); son.hidden = !x || !x.son; if (x) { son.href = x.page + "#ecouter"; son.lastElementChild.textContent = `${x.son} min`; son.setAttribute("aria-label", `Écouter : ${x.titre}, ${x.son} minutes`); }
    majReprise(); majRebours(m);
    SU.sectionsFaibles(m, 99).then(l => { const p = $("#cm-guide-relire"); p.hidden = !l.length; p.querySelector("a").textContent = l.length === 1 ? "1 section à relire selon vos erreurs" : `${l.length} sections à relire selon vos erreurs`; });
  }
  // En haut, pour qui revient : la section où la lecture s'est arrêtée, l'écoute en cours, la progression.
  function majReprise() {
    const [x] = L.suite, e = ecoute(), y = e && L.sujets.find(s => s.id === e.sujet && s.son), r = $("#cm-reprise"), go = $("#cm-reprise-go"), son = $("#cm-reprise-son");
    r.hidden = !(L.lues || y); $("#cm-guide-go").classList.toggle("cm-guide-plein", r.hidden); if (r.hidden) return;
    const c = !x ? null : R.sujets[x.id].sections.findIndex(s => x.lien.endsWith("#" + s[0]));
    go.href = x ? x.lien : "/cmfc/guide/"; go.textContent = !x ? "Relire le guide" : typo(x.lues ? `Continuer : ${x.titre}, section ${c + 1}` : L.lues ? `Sujet suivant : ${x.titre}` : `Lire : ${x.titre}`);
    son.hidden = !y; if (y) { son.href = y.page + "#ecouter"; son.textContent = typo(`Reprendre l'écoute : ${y.titre}, ${minutes(e.t)}`); }
    $("#cm-reprise-piste").style.setProperty("--p", 100 * L.lues / (L.total || 1) + "%");
    $("#cm-reprise-etat").textContent = typo(`${pluriel(L.finis, "sujet")} au complet sur ${L.sujets.length} · ${SU.partLue(L.lues, L.total)} % du guide`);
  }
  // Écoute la plus récente, gardée sur l'appareil par cmfc/guide/ecoute.js.
  function ecoute() { try { const m = JSON.parse(localStorage.getItem("morand-cmfc-ecoute")) || {}, t = m.pos && m.pos[m.dernier]; return t > 5 ? { sujet: m.dernier, t } : null; } catch (e) { return null; } }
  // Date de l'examen : jours restants, et sujets du guide à lire par semaine pour finir à temps.
  function majRebours(m) {
    const d = m.but.d, t = $("#cm-rebours-t"), b = $("#cm-rebours-b"), jours = d ? Math.round((Date.parse(d + "T12:00:00Z") - Date.parse(aujourdhui() + "T12:00:00Z")) / 864e5) : 0, reste = L.sujets.length - L.finis;
    t.hidden = !d; b.textContent = d ? "Modifier la date" : "Inscrire la date de mon examen"; $("#cm-rebours-x").hidden = !d; $("#cm-rebours-d").value = d; $("#cm-rebours-d").min = aujourdhui();
    if (!d) return;
    const [an, mo, jo] = d.split("-").map(Number), date = `le ${jo === 1 ? "1er" : jo} ${MOIS_LONGS[mo - 1]} ${an}`, rythme = Math.ceil(reste / Math.max(1, jours / 7));
    t.replaceChildren(...(jours < 0 ? [el("span", "", `Votre examen était ${date}.`)] : !jours ? [el("b", "", "C'est aujourd'hui."), el("span", "", "Bon examen !")]
      : [el("b", "", jours === 1 ? "Examen demain" : `Examen dans ${jours} jours`), el("span", "", jours === 1 || !reste ? `${date}${reste ? "" : " · guide lu au complet"}` : jours < 7 ? `${date} · il reste ${pluriel(reste, "sujet")} à lire` : `${date} · ${pluriel(rythme, "sujet")} par semaine pour finir le guide`)]));
  }
  function ouvrirRebours(oui) { $("#cm-rebours-f").hidden = !oui; $("#cm-rebours-b").setAttribute("aria-expanded", String(oui)); if (oui) $("#cm-rebours-d").focus(); }
  function noterDate(d) { const m = lire(); m.but = { d, t: Date.now() }; ecrire(m); SU.pousser(); majRebours(m); ouvrirRebours(false); $("#cm-rebours-b").focus(); }
  function majAccueil() {
    const m = lire(), jour = aujourdhui(), d = defis(m, format)[jour], eclair = format === "eclair";
    majGuide(m); const lus = new Map(L.sujets.map(x => [x.id, x]));
    document.querySelector(`input[name="cm-format"][value="${format}"]`).checked = true;
    $("#cm-format-aide").textContent = eclair ? "Une phrase, quatre choix courts, une correction brève." : "Cas cliniques au format des SAMP : une vignette, puis de deux à cinq questions.";
    $("#cm-defi-tag").textContent = eclair ? "10 questions éclair · les mêmes pour tous" : "10 questions en cas · les mêmes pour tous";
    $("#cm-revision-tag").textContent = eclair ? "Répétition espacée · éclair" : "Répétition espacée";
    $("#cm-defi-etat").textContent = d && d.fini ? `Fait aujourd'hui : ${points(somme(d.scores), maxDes(d.ids))}` : d ? `En cours : ${d.scores.filter(s => s !== null).length} / ${d.ids.length} questions` : "Nouveau défi aujourd'hui";
    $("#cm-defi-go").textContent = d && d.fini ? "Voir" : d ? "Reprendre" : "Jouer";
    const se = serieDefi(m, format), p = $("#cm-defi-serie");
    p.hidden = !se.n; p.replaceChildren();
    if (se.n) { p.classList.toggle("cp-serie-a-garder", !se.faitAuj); p.append(flamme(), el("span", "", "Série : "), el("b", "", pluriel(se.n, "jour"))); }
    const r = aReviser(m, "", format);
    $("#cm-revision-etat").textContent = r.dues.length || r.nouvelles.length ? [r.dues.length ? `${r.dues.length} à revoir` : "", r.nouvelles.length ? pluriel(r.nouvelles.length, "nouvelle") : ""].filter(Boolean).join(" · ") : "Rien à revoir aujourd'hui";
    // L'examen blanc (vignettes) ou les jeux contre la montre (éclair), puis le duel et les statistiques, puis les sujets.
    $("#cm-section-montre").hidden = !eclair; $("#cm-section-examen").hidden = eclair;
    const ex = examenEnCours(m), dernier = m.examens[m.examens.length - 1];
    $("#cm-examen-etat").textContent = ex ? `En pause : ${Object.keys(ex.rep).length} / ${ex.ids.length} réponses · reste ${minutes(ex.reste)}` : dernier ? `Dernier : ${points(dernier.pts, dernier.max)} · ${pourcent(dernier.pts, dernier.max)}` : "Correction et bilan à la fin";
    $("#cm-examen-go").textContent = ex ? "Reprendre" : "Commencer"; $("#cm-examen-go").setAttribute("aria-label", `${ex ? "Reprendre" : "Commencer"} : examen blanc`);
    const v = SU.victoires(m), nd = Object.keys(m.duels).length;
    $("#cm-duel-etat").textContent = nd ? `${pluriel(nd, "duel")} · ${pluriel(v, "victoire")}` : "";
    const rj = m.jours[jour];
    $("#cm-stats-etat").textContent = rj ? `${pluriel(rj[0], "question")} aujourd'hui · ${pourcent(rj[1], rj[0])} de réussite` : "";
    if (eclair) {
      const rec = (mode, du) => m.records[cleRecord(mode, du, "")];
      const c2 = rec("chrono", 120), c5 = rec("chrono", 300), se2 = rec("serie");
      $("#cm-chrono-etat").textContent = c2 || c5 ? `Records : ${[c2 ? `${c2} en 2 min` : "", c5 ? `${c5} en 5 min` : ""].filter(Boolean).join(" · ")}` : "2 ou 5 minutes";
      $("#cm-serie-etat").textContent = se2 ? `Record : ${pluriel(se2, "bonne réponse")} de suite` : "Jusqu'à la première erreur";
    }
    // Les sujets, par domaine (repliés, sauf le premier) ; un domaine ouvert le reste quand l'accueil se met à jour.
    const liste = $("#cm-sujets"), avant = new Map([...liste.children].map(d => [d.dataset.domaine, d.dataset.ouvert === "1"]));
    const ranges = new Set(DOMAINES.flatMap(d => d[1])), reste = B.sujets.filter(s => !ranges.has(s.id)).map(s => s.id);
    liste.replaceChildren();
    for (const [nom, ids] of reste.length ? [...DOMAINES, ["Autres sujets", reste]] : DOMAINES) {
      const boite = el("details", "cm-domaine"), tete = el("summary"), ul = el("ul");
      boite.dataset.domaine = nom; boite.dataset.ouvert = (avant.has(nom) ? avant.get(nom) : !liste.children.length) ? "1" : "";
      tete.append(el("span", "cm-domaine-nom", nom), el("span", "cm-domaine-nb"));
      tete.addEventListener("click", () => { if (!filtrage()) boite.dataset.ouvert = boite.open ? "" : "1"; });
      for (const s of ids.map(id => S.get(id)).filter(Boolean).sort((a, b) => a.titre.localeCompare(b.titre, "fr"))) {
        const enCas = B.questions.filter(q => q.sujet === s.id), ecl = B.eclair.filter(q => q.sujet === s.id), qs = [...enCas, ...ecl];
        const vues = l => l.filter(q => m.rep[q.id]).length;
        const dues = qs.filter(q => m.rep[q.id] && m.rep[q.id].due && m.rep[q.id].due <= jour).length;
        // Le titre mène au guide ; le bouton, aux questions du sujet.
        const li = el("li", "cm-sujet-l"), h = el("h3"), g = lus.get(s.id), nom = el(g ? "a" : "span", "", s.titre), go = el("button", "cm-sujet-go"), e = el("p", "cm-sujet-etat"), nv = vues(qs);
        if (g) nom.href = g.page; else li.classList.add("cm-sans-guide");
        go.textContent = nv ? `${nv} / ${qs.length} questions` : `${qs.length} questions`;
        const etat = [enCas.length ? `${vues(enCas)} / ${enCas.length} en cas` : "", ecl.length ? `${vues(ecl)} / ${ecl.length} éclair` : ""].filter(Boolean).join(" · ");
        li.dataset.cherche = sansAccent(s.titre); li.dataset.etat = dues ? "revoir" : nv || g && g.lues ? "vu" : "neuf";
        go.type = "button"; e.id = "cm-etat-" + s.id; nom.setAttribute("aria-describedby", e.id); go.title = etat; go.setAttribute("aria-label", `S'exercer : ${s.titre}, ${etat}`); go.addEventListener("click", () => reviserSujet(s.id));
        e.append(document.createTextNode(!g ? "Guide à venir" : g.lues === g.n ? "Guide lu" : g.lues ? `${g.lues} / ${g.n} sections lues` : typo(g.son ? `${g.min} min · audio ${g.son} min` : `${g.min} min de lecture`))); if (dues) e.append(document.createTextNode(" · "), el("b", "", `${dues} à revoir`));
        h.append(nom); li.append(h, e, ...(g ? [SU.jauge(el("span"), g.lues, g.n)] : []), go); ul.append(li);
      }
      boite.append(tete, ul); liste.append(boite);
    }
    filtrerSujets();
    const avenir = B.total_sujets - B.sujets.length; $("#cm-sujets-note").textContent = avenir ? `${pluriel(avenir, "autre sujet")} à venir.` : "";
  }
  function flamme() {
    const s = document.createElementNS(SVG, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "cp-flamme"); s.setAttribute("aria-hidden", "true");
    const a = document.createElementNS(SVG, "path"); a.setAttribute("class", "cp-flamme-dehors"); a.setAttribute("d", "M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-3 1.6-5 3-6.5.3 2 1.2 3.2 2.5 3.8C11 8 10.5 5 12 2z");
    const b = document.createElementNS(SVG, "path"); b.setAttribute("class", "cp-flamme-dedans"); b.setAttribute("d", "M12 12c.6 2 3 3 3 5.6a3 3 0 0 1-6 0c0-1.6.8-2.6 1.6-3.4.2 1 .7 1.6 1.4 1.9-.3-1.5-.4-2.8 0-4.1z");
    s.append(a, b); return s;
  }
  function changerFormat(f) { format = f; const m = lire(); m.format = f; ecrire(m); majAccueil(); }

  /* ---------- Écrans ---------- */
  const ECRANS = ["#cm-accueil", "#cm-reglage", "#cm-partie", "#cm-plan", "#cm-fin"];
  function montrer(id) {
    for (const e of ECRANS) $(e).hidden = e !== id;
    if (id !== "#cm-fin") $("#cm-fin-guide").hidden = true;   // montré seulement à la fin d'une révision
    document.body.classList.toggle("cp-en-jeu", id !== "#cm-accueil");
    document.body.classList.toggle("cm-en-question", id === "#cm-partie");   // plein écran : la page ne défile plus
    $("#cm-terminer").hidden = id !== "#cm-partie";
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function arreter() { clearInterval(chronoId); clearTimeout(attente); chronoId = attente = null; $("#cm-chrono").hidden = true; }
  function accueil() { garderExamen(); arreter(); partie = null; majAccueil(); montrer("#cm-accueil"); SU.pousser(); }

  // Réglage : révision (sujet), contre-la-montre (durée, sujet) ou série (sujet).
  const REGLAGES = {
    revision: { embleme: "revision", titre: "Révision du jour" },
    chrono: { embleme: "chrono", titre: "Contre-la-montre", tag: "Questions éclair" },
    serie: { embleme: "serie", titre: "Série sans faute", tag: "Questions éclair" },
    examen: { embleme: "examen", titre: "Examen blanc", tag: "10 cas · 1 heure" },
  };
  function ouvrirReglage(mode) {
    reglage = mode; const R = REGLAGES[mode], sel = $("#cm-sujet");
    if (sel.options.length === 1) for (const s of B.sujets) { const o = el("option", "", s.titre); o.value = s.id; sel.append(o); }
    $("#cm-reglage-embleme").dataset.grav = R.embleme;
    $("#cm-reglage-tag").textContent = R.tag || (format === "eclair" ? "Répétition espacée · éclair" : "Répétition espacée");
    $("#cm-reglage-titre").textContent = R.titre;
    $("#cm-r-duree").hidden = mode !== "chrono"; $("#cm-r-sujet").hidden = mode === "examen";
    majReglage(); montrer("#cm-reglage"); $("#cm-reglage-titre").focus();
  }
  const valeurDuree = () => Number((document.querySelector('input[name="cm-duree"]:checked') || {}).value) || 120;
  function majReglage() {
    $("#cm-ex-autres").hidden = true; $("#cm-commencer").textContent = "Commencer";
    if (reglage === "examen") return majReglageExamen();
    const sel = $("#cm-sujet"), m = lire(), b = $("#cm-reglage-bilan"), f = reglage === "revision" ? format : "eclair";
    // Un sujet sans question dans le format choisi n'est pas proposé.
    for (const o of sel.options) if (o.value) o.hidden = o.disabled = !pool(f, o.value).length;
    if (sel.selectedOptions[0] && sel.selectedOptions[0].disabled) sel.value = "";
    const sujet = sel.value;
    if (reglage === "revision") {
      const r = aReviser(m, sujet, format), n = r.dues.length + r.nouvelles.length;
      $("#cm-reglage-compte").textContent = n ? `Aujourd'hui : ${r.dues.length} à revoir, ${pluriel(r.nouvelles.length, "nouvelle")}` : "Rien à revoir aujourd'hui pour ce choix. Revenez demain.";
      b.textContent = format === "eclair"
        ? "Une question manquée revient le lendemain. Réussie, elle revient dans 3, 7, 14, puis 30 jours ; ensuite, elle est maîtrisée. Les questions éclair jamais vues s'ajoutent par 20 par jour."
        : "Une question manquée revient le lendemain, seule, avec la vignette de son cas. Réussie, elle revient dans 3, 7, 14, puis 30 jours ; ensuite, elle est maîtrisée. Une question à menu n'est réussie que si toutes les réponses choisies sont bonnes. Les questions jamais vues s'ajoutent par 10 par jour, cas par cas.";
      $("#cm-commencer").disabled = !n;
      return;
    }
    const rec = m.records[cleRecord(reglage, reglage === "chrono" ? valeurDuree() : 0, sujet)];
    $("#cm-reglage-compte").textContent = rec ? `Record : ${pluriel(rec, "bonne réponse")}${reglage === "serie" ? " de suite" : ""}` : "Aucun record pour ce choix";
    b.textContent = reglage === "chrono"
      ? "Le plus de bonnes réponses possible avant la fin du temps. La bonne réponse s'affiche un instant après chaque choix ; les questions manquées sont reprises à la fin, avec leur correction. Ce mode ne change pas le calendrier de révision."
      : "Des questions éclair jusqu'à la première erreur, corrigée à la fin. Ce mode ne change pas le calendrier de révision.";
    $("#cm-commencer").disabled = !pool("eclair", sujet).length;
  }

  function demarrerDefi() {
    const m = lire(), jour = aujourdhui(), d0 = defis(m, format);
    if (!d0[jour]) { const ids = format === "eclair" ? questionsDuDefiEclair(jour) : questionsDuDefi(jour); d0[jour] = { ids, scores: ids.map(() => null), fini: false }; ecrire(m); }
    const d = d0[jour];
    if (d.fini) return finDefi(jour, format);
    partie = { mode: "defi", format, jour, ids: d.ids, cas: [...new Set(d.ids.map(id => Q.get(id).cas).filter(Boolean))], i: d.scores.findIndex(s => s === null), scores: d.scores.slice(), choisi: [] };
    poser();
  }
  // Depuis le guide : toutes les questions rattachées à une section, les éclair d'abord, puis celles en cas. Elles suivent le calendrier de révision.
  function exercerSection(sujet, ancre) {
    const su = R.sujets[sujet], k = su ? su.sections.findIndex(x => x[0] === ancre) : -1, l = f => pool(f, sujet).filter(q => R.q[q.id] === k);
    const ids = k < 0 ? [] : [...melanger(l("eclair")), ...l("cas").sort((a, b) => a.id.localeCompare(b.id))].map(q => q.id);
    if (!ids.length) return reviserSujet(S.has(sujet) ? sujet : "");
    partie = { mode: "revision", format: "eclair", sujet, section: { titre: su.sections[k][1], lien: `/cmfc/guide/${su.slug}/#${ancre}` }, ids, nouvelles: new Set(), i: 0, scores: [], choisi: [] };
    poser();
  }
  function demarrer() {
    if (reglage === "examen") return demarrerExamen();
    const sujet = $("#cm-sujet").value;
    if (reglage === "revision") {
      const r = aReviser(lire(), sujet, format);
      partie = { mode: "revision", format, sujet, ids: [...r.dues, ...r.nouvelles].map(q => q.id), nouvelles: new Set(r.nouvelles.map(q => q.id)), i: 0, scores: [], choisi: [] };
      if (!partie.ids.length) return majReglage();
      return poser();
    }
    const ids = melanger(pool("eclair", sujet)).map(q => q.id);
    if (!ids.length) return;
    partie = { mode: reglage, format: "eclair", sujet, ids, n: ids.length, i: 0, scores: [], choisi: [], bonnes: 0, duree: reglage === "chrono" ? valeurDuree() : 0 };
    if (reglage === "chrono") {
      partie.fin = performance.now() + partie.duree * 1000;
      majChrono(); chronoId = setInterval(majChrono, 200);
    }
    poser();
  }
  // Le temps du contre-la-montre ; à zéro, la partie finit, même au milieu d'une question.
  function majChrono() {
    if (!partie || partie.mode !== "chrono" || partie.attente) return;
    const ms = Math.max(0, partie.fin - performance.now()), reste = Math.ceil(ms / 1000), c = $("#cm-chrono");
    c.hidden = false; c.textContent = minutes(reste); c.classList.toggle("cm-urgent", reste <= 10);
    $("#cm-progres").style.setProperty("--avance", Math.round((1 - ms / (partie.duree * 1000)) * 100) + "%");
    if (ms <= 0) finJeu();
  }

  /* ---------- Plein écran : la question tient dans l'écran, sans défiler ----------
     Texte et espaces rapetissent par crans, seulement si c'est nécessaire. Quand un long cas ne tient toujours pas (petit téléphone),
     il se lit d'abord seul (« Voir les choix »), puis se replie au-dessus des choix (« Relire le cas »). */
  const CRANS = [[1, 1], [0.97, 0.75], [0.94, 0.5], [0.92, 0.25], [0.9, 0]];   // taille du texte, taille des espaces
  function serrer() {
    const P = $("#cm-partie"), z = $("#cm-zone");
    for (const [t, e] of CRANS) {
      P.style.setProperty("--cm-t", t); P.style.setProperty("--cm-e", e);
      if (z.scrollHeight <= z.clientHeight) return true;
    }
    return false;
  }
  function vue(v) {
    const P = $("#cm-partie"), cas = v === "cas", q = Q.get(partie.ids[partie.i]);
    partie.vue = v;
    P.classList.toggle("cm-vue-cas", cas); P.classList.toggle("cm-vue-choix", v === "choix"); P.classList.remove("cm-court");
    $("#cm-voir-p").hidden = !cas; $("#cm-relire").hidden = v !== "choix";
    $("#cm-valider-p").hidden = cas || q.format !== "menu" || partie.repondu;
    $("#cm-zone").scrollTop = 0;
    let tient = serrer();
    if (!tient && v) { P.classList.add("cm-court"); tient = serrer(); }   // le cas seul sans sa question, ou les choix sans la suite du cas
    P.classList.toggle("cm-deborde", !tient);
    return tient;
  }
  function ajuster() {
    if (!partie || $("#cm-partie").hidden) return;
    const v = partie.vue;
    if (vue("") || Q.get(partie.ids[partie.i]).format === "eclair") return;
    vue(partie.repondu ? "choix" : v || (partie.memeCas ? "choix" : "cas"));
    // Même cas, mais la suite du cas (une information nouvelle) n'a pas trouvé place au-dessus des choix : on commence par le cas.
    if (!v && partie.vue === "choix" && !partie.repondu && $("#cm-partie").classList.contains("cm-court") && !$("#cm-cas-suite").hidden) vue("cas");
  }

  /* ---------- Question ---------- */
  const NOMS = { defi: { cas: "Défi du jour", eclair: "Défi éclair" }, revision: { cas: "Révision", eclair: "Révision éclair" } };
  const rapide = () => partie.mode === "chrono" || partie.mode === "serie";
  const enExamen = () => !!partie && partie.mode === "examen";
  const etiquette = () => enExamen() ? `Examen · ${partie.i + 1} / ${partie.ids.length}` : partie.mode === "chrono" ? `Contre-la-montre · ${pluriel(partie.bonnes, "bonne réponse")}`
    : partie.mode === "serie" ? `Série sans faute · ${partie.bonnes}`
    : partie.section ? `Section du guide · ${partie.i + 1} / ${partie.ids.length}`
    : `${NOMS[partie.mode][partie.format]} · ${partie.i + 1} / ${partie.ids.length}`;
  // Les textes d'un sujet se chargent quand une de ses questions arrive ; les trois suivantes se préparent d'avance.
  const sujetsDe = ids => [...new Set(ids.map(id => Q.get(id).sujet))];
  function avecTextes(ids, suite) {
    const l = sujetsDe(ids), p = partie, t0 = performance.now(); if (l.every(pret)) return suite();
    if (p) p.attente = true;   // les horloges s'arrêtent, les clics sont ignorés
    charger(l).then(() => { if (partie !== p) return; if (p) { p.attente = false; if (p.fin) p.fin += performance.now() - t0; } suite(); },
      () => { if (partie !== p) return; if (p) p.attente = false; accueil(); $("#cm-chargement").textContent = "Les questions n'ont pas pu être chargées. Vérifiez la connexion, puis réessayez."; $("#cm-chargement").scrollIntoView({ block: "center" }); });
  }
  function poser() {
    avecTextes([partie.ids[partie.i]], poserQuestion);
    if (partie) charger(sujetsDe(partie.ids.slice(partie.i + 1, partie.i + 4))).catch(() => {});
  }
  function poserQuestion() {
    $("#cm-chargement").textContent = "";
    const q = Q.get(partie.ids[partie.i]), eclair = q.format === "eclair";
    // Ordre des choix : mêlé (dans la banque, la bonne réponse est souvent la première) ; au défi, le même pour tous.
    partie.ordre = melanger(q.choix.map((_, k) => k), partie.mode === "defi" ? hasard(graine(partie.jour + q.id)) : enExamen() ? hasard(graine(partie.ex.t + q.id)) : Math.random);
    partie.choisi = []; partie.repondu = false; partie.vue = ""; partie.memeCas = false;
    $("#cm-partie").dataset.question = q.id;
    $("#cm-partie").classList.toggle("cm-p-eclair", eclair); $("#cm-partie").classList.remove("cm-corrigee", "cm-repliee");
    $("#cm-etat").textContent = etiquette();
    if (enExamen()) partie.choisi = (partie.ex.rep[q.id] || []).slice();
    if (partie.mode !== "chrono") $("#cm-progres").style.setProperty("--avance", partie.mode === "serie" ? "0%" : Math.round(partie.i / partie.ids.length * 100) + "%");
    const st = $("#cm-statut-q"); st.textContent = q.relue ? "Relue" : ""; st.classList.toggle("cm-relue", !!q.relue);
    const s = S.get(q.sujet), suj = $("#cm-sujet-q"); suj.replaceChildren(icone("cm-i-" + s.domaine, "cm-ico"), el("span", "", s.titre));
    // Le cas : sa vignette et ce que les questions précédentes du cas ont appris (utile quand une question revient seule).
    $("#cm-cas").hidden = eclair;
    if (!eclair) {
      const c = B.cas[q.cas], rang = c.questions.indexOf(q.id), precedente = partie.i > 0 ? Q.get(partie.ids[partie.i - 1]) : null;
      partie.memeCas = enExamen() ? partie.casVu === q.cas : !!precedente && precedente.cas === q.cas;
      partie.casVu = q.cas;
      $("#cm-cas").dataset.cas = q.cas;
      $("#cm-cas-tete").textContent = [partie.mode === "defi" || enExamen() ? `Cas ${partie.cas.indexOf(q.cas) + 1} sur ${partie.cas.length}` : "Cas clinique",
        B.milieux[c.milieu].nom, `question ${rang + 1} sur ${c.questions.length}`].join(" · ");
      $("#cm-vignette").textContent = typo(c.vignette);
      const infos = c.questions.slice(0, rang).map(id => Q.get(id).info).filter(Boolean), ul = $("#cm-cas-suite-liste");
      ul.replaceChildren(...infos.map(t => el("li", "", t))); $("#cm-cas-suite").hidden = !infos.length;
    }
    // « Choisissez-en UNE. » reste sur une seule ligne.
    const [, dit, consigne] = q.enonce.match(/^([\s\S]*?)(Choisissez-en [A-ZÉ]+\.)?$/u);
    $("#cm-enonce").replaceChildren(typo(dit), ...(consigne ? [el("span", "cm-insecable", consigne)] : []));
    const menu = q.format === "menu", ol = $("#cm-choix");
    ol.classList.toggle("cm-menu", menu); ol.replaceChildren();
    partie.ordre.forEach((k, pos) => {
      const b = el("button", "cm-option"); b.type = "button"; b.dataset.k = k;
      if (menu || enExamen()) b.setAttribute("aria-pressed", String(partie.choisi.includes(k)));
      b.append(el("span", "cm-n", String(pos + 1)), el("span", "cm-t", q.choix[k]));
      b.addEventListener("click", () => enExamen() && !menu ? choisirUn(q, k) : menu ? basculer(b, q) : repondre(q, [k]));
      const li = el("li"); li.append(b); ol.append(li);
    });
    majConsigne(q);
    $("#cm-valider-p").hidden = !menu; $("#cm-valider").disabled = true; $("#cm-valider").hidden = enExamen();
    $("#cm-partie").classList.toggle("cm-examen", enExamen()); $("#cm-ex-nav").hidden = !enExamen(); if (enExamen()) majNavExamen(q);
    $("#cm-corr").hidden = true; $("#cm-terminer").hidden = false;
    $("#cm-terminer").textContent = enExamen() ? "Pause" : rapide() ? "Arrêter" : "Terminer";
    if ($("#cm-partie").hidden) montrer("#cm-partie");
    ajuster();
    $("#cm-enonce").focus({ preventScroll: true });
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
    if (enExamen()) noterChoix(q);
  }

  // Pointage du CMFC : 1 point par bonne réponse choisie, 0 par mauvaise. QCM et éclair : 1 ou 0 ; menu de trois : 0 à 3.
  function repondre(q, choisis) {
    if (partie.repondu) return;
    partie.repondu = true; partie.choisi = choisis;
    const pts = choisis.filter(k => q.bonnes.includes(k)).length;
    partie.scores[partie.i] = pts;
    if (rapide()) { const m = lire(); SU.compter(m, pts > 0, q.id); ecrire(m); return jeuRapide(q, pts); }
    const m = lire(); noter(m, q, pts);
    if (partie.mode === "defi") { const d = defis(m, partie.format)[partie.jour]; d.scores[partie.i] = pts; d.fini = d.scores.every(s => s !== null); }
    else if (partie.nouvelles.has(q.id)) { const jour = aujourdhui(), k = cleNouvelles(partie.format); m[k] = { jour, n: (m[k].jour === jour ? m[k].n : 0) + 1 }; }
    ecrire(m);
    corriger(q, pts);
  }
  // Contre-la-montre : la réponse s'affiche un instant, puis la question suivante. Série : on continue tant que c'est juste ;
  // la première erreur est corrigée en entier, puis la partie finit.
  function jeuRapide(q, pts) {
    marquer(q);
    if (pts) partie.bonnes++;
    $("#cm-etat").textContent = etiquette();
    if (partie.mode === "serie" && !pts) { partie.erreur = q.id; return corriger(q, pts); }
    attente = setTimeout(suivante, pts ? PAUSE.bonne : PAUSE.mauvaise);
  }
  function marquer(q) {
    const menu = q.format === "menu";
    for (const b of document.querySelectorAll("#cm-choix .cm-option")) {
      if (b.disabled) continue;
      const k = Number(b.dataset.k), bonne = q.bonnes.includes(k), pris = partie.choisi.includes(k);
      b.disabled = true;
      if (bonne && pris) { b.classList.add("cm-bonne"); b.append(marque("cm-i-ok", menu ? "Bon choix" : "Votre choix")); }
      else if (bonne) { b.classList.add(menu ? "cm-oubliee" : "cm-bonne"); b.append(marque("cm-i-ok", "Bonne réponse")); }
      else if (pris) { b.classList.add("cm-mauvaise"); b.append(marque("cm-i-non", "Votre choix")); }
    }
  }

  function corriger(q, pts) {
    const menu = q.format === "menu", pos = k => partie.ordre.indexOf(k) + 1, max = maxDe(q), tout = pts === max;
    marquer(q);
    $("#cm-valider-p").hidden = true;
    const v = $("#cm-verdict"); v.className = "cm-verdict " + (tout ? "cm-v-ok" : pts > 0 ? "cm-v-partiel" : "cm-v-non");
    v.replaceChildren(icone(tout ? "cm-i-ok" : "cm-i-non"), el("span", "", menu ? `${pts} point${pts > 1 ? "s" : ""} sur ${max}${tout ? ". Bravo." : "."}` : tout ? "Bonne réponse." : "Pas tout à fait."));
    const c = $("#cm-corr-corps"); c.replaceChildren();
    if (!tout) {
      const rep = el("p", "cm-rep", q.bonnes.length > 1 ? "Bonnes réponses : " : "Bonne réponse : ");
      rep.append(el("b", "", q.bonnes.slice().sort((a, b) => pos(a) - pos(b)).map(k => `${q.choix[k]} (choix\u00a0${pos(k)})`).join(" ; ")));
      c.append(rep);
    }
    c.append(...correction(q, pos));
    $("#cm-suivante").textContent = partie.mode === "serie" || partie.i + 1 >= partie.ids.length ? "Voir le résultat" : "Question suivante";
    // Ordinateur : la correction à droite de la question. Téléphone et tablette : un panneau au bas de l'écran, qui se replie (« Mes choix »).
    $("#cm-partie").classList.add("cm-corrigee"); replier(false);
    $("#cm-corr").hidden = false; $("#cm-terminer").hidden = partie.mode === "serie";
    c.scrollTop = 0; ajuster();
    $("#cm-verdict").focus({ preventScroll: true });
  }
  function replier(oui) {
    $("#cm-partie").classList.toggle("cm-repliee", oui);
    const b = $("#cm-replier"); b.textContent = oui ? "Explication" : "Mes choix"; b.setAttribute("aria-label", oui ? "Montrer l'explication" : "Revoir la question et mes choix");
  }
  // Explication, pourquoi pas les autres (en cas), perle, nuance québécoise, élément clé du CMFC, sources, statuts.
  function correction(q, pos) {
    const t = [el("h3", "", "Explication"), el("p", "", q.explication)];
    // Une ligne par raison : les choix qui ont la même raison sont regroupés (fréquent aux menus).
    const pp = q.pourquoi_pas || {}, raisons = new Map();
    for (const k of Object.keys(pp).map(Number).sort((a, b) => pos(a) - pos(b))) { const r = pp[k]; if (!raisons.has(r)) raisons.set(r, []); raisons.get(r).push(k); }
    if (raisons.size) {
      const ul = el("ul", "cm-pourquoi");
      for (const [r, ks] of raisons) { const li = el("li"), ns = el("span", "cm-ns"); ns.append(...ks.map(k => el("span", "cm-n", String(pos(k))))); li.append(ns, el("span", "", r)); ul.append(li); }
      t.push(el("h3", "", "Pourquoi pas les autres"), ul);
    }
    if (q.perle) { const d = el("div", "cm-boite"), x = el("div"); x.append(el("b", "", "Perle de sécurité. "), document.createTextNode(typo(q.perle))); d.append(icone("cm-i-perle"), x); t.push(d); }
    if (q.nuance_qc) { const d = el("div", "cm-boite cm-qc"), x = el("div"); x.append(el("b", "", "Au Québec. "), document.createTextNode(typo(q.nuance_qc))); d.append(x); t.push(d); }
    const s = S.get(q.sujet);
    for (const id of q.objectifs) {
      const o = B.objectifs[id], d = el("div", "cm-cle");
      const puces = (t, c) => { const [tete, ...l] = t.split(/•|(?<=[:;.)]) - /).map(y => y.trim()); if (tete) d.append(el("p", c, tete)); if (l.length) { const u = el("ul", c + " cm-cle-puces"); for (const y of l) if (y) u.append(el("li", "", y)); d.append(u); } };
      d.append(el("p", "cm-cle-tag", `Élément clé du CMFC · ${s.titre}`)); puces(o.element, "cm-cle-texte");
      if (o.sous) puces(o.sous, "cm-cle-sous");
      d.append(el("small", "", B.attribution));
      t.push(d);
    }
    // Guide de lecture : la section qui traite de la question (rien tant que le sujet n'est pas écrit).
    const g = el("p", "cm-guide-lien"); g.hidden = true; t.push(g);
    SU.lireSection(q.id).then(x => { if (!x) return; const a = el("a", "", `${x.sujet} : ${x.titre}`); a.href = x.lien; a.target = "_blank"; a.rel = "noopener"; g.append(el("b", "", "À relire dans le guide"), a); g.hidden = false; });
    t.push(el("h3", "", q.sources.length > 1 ? "Sources" : "Source"), sources(q));
    const st = el("p", "cm-statuts");
    if (q.verifiee) st.append(el("span", "cm-statut cm-oui", `✓ Vérifiée contre ses sources · ${dateLisible(q.verifiee)}`));
    if (q.relue) st.append(el("span", "cm-statut cm-oui", "✓ Relue par un médecin"));
    t.push(st);
    const e = el("p", "cm-signaler"), a = el("a", "", "Signaler une erreur"); a.href = SU.lienErreur(q.id, s.titre, q.enonce); e.append(a, el("span", "", `question ${q.id}`)); t.push(e);
    return t;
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
      rang.title = RANGS[src.rang] || ""; meta.append(rang, document.createTextNode(typo(`${src.organisme} · ${src.annee}${src.verif ? ` · vérifiée en ${moisLisible(src.verif)}` : ""}`))); t.append(meta);
      const det = el("details"); det.append(el("summary", "", g.extraits.length > 1 ? `Passages cités (${g.extraits.length})` : "Passage cité"));
      for (const e of g.extraits) { det.append(el("p", "", e.lieu)); for (const c of e.citation) det.append(el("blockquote", "", `« ${c} »`)); }
      t.append(det);
      if (src.lien) { const p = el("p"), a = el("a", "", "Ouvrir le document"); a.href = src.lien; a.target = "_blank"; a.rel = "noopener"; p.append(a); t.append(p); }
      li.append(icone("cm-i-livre"), t); ul.append(li);
    }
    return ul;
  }

  function suivante() {
    clearTimeout(attente); attente = null;
    if (!partie || partie.attente) return;
    if (rapide()) {
      if (partie.mode === "serie" && partie.erreur) return finJeu();
      // Contre-la-montre : quand toutes les questions sont passées, on recommence dans un autre ordre. Série : toutes réussies, c'est fini.
      if (partie.i + 1 >= partie.ids.length) { if (partie.mode === "serie") return finJeu(); partie.ids.push(...melanger(partie.ids.slice(0, partie.n))); }
      partie.i++; return poser();
    }
    if (partie.i + 1 < partie.ids.length) { partie.i++; return poser(); }
    if (partie.mode === "defi") return finDefi(partie.jour, partie.format);
    finRevision();
  }
  function terminer() {
    if (!partie) return accueil();
    if (partie.mode === "defi" || enExamen()) return accueil();   // le défi et l'examen blanc reprennent où ils étaient
    if (rapide()) return finJeu();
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
  // En cas : une ligne par cas (sujet, milieu, début de la vignette), puis une par question (sa question, sans la consigne) avec ses points.
  // Éclair : une ligne par question, avec son sujet.
  const question = q => q.enonce.replace(/\s*Choisissez-en [A-ZÉ]+\.\s*$/u, "").replace(/^.*[.!]\s+(?=[A-ZÀ-ÖØ-Þ][^.!]*\?$)/u, "");
  const debut = (t, n) => t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "").replace(/[\s,;:]+$/u, "") + "…";
  function listeFin(ids, scores) {
    const ol = $("#cm-fin-liste"); ol.replaceChildren(); let cas = null;
    $("#cm-fin-reprise").hidden = $("#cm-fin-bilan").hidden = true;
    SU.aRelire($("#cm-fin-relire"), ids.map((id, i) => [id, scores[i] !== undefined && scores[i] !== null && scores[i] < maxDe(Q.get(id)) ? 1 : 0]));
    ids.forEach((id, i) => { const q = Q.get(id), s = scores[i]; if (s === undefined || s === null) return;
      if (q.cas && q.cas !== cas) { cas = q.cas; const c = B.cas[cas], li = el("li", "cm-f-cas");
        li.append(el("b", "", `${S.get(q.sujet).titre} · ${B.milieux[c.milieu].nom}`), el("span", "", debut(c.vignette, 90))); ol.append(li); }
      const e = etat(s, maxDe(q)), li = el("li", "cm-f-q cm-f-" + e), t = el("span", "", debut(question(q), 90));
      if (!q.cas) t.prepend(el("b", "cm-f-sujet", S.get(q.sujet).titre));
      li.append(icone(e === "ok" ? "cm-i-ok" : "cm-i-non"), t, el("small", "", `${s} / ${maxDe(q)}`));
      ol.append(li); });
  }
  const finDefi = (jour, f) => avecTextes(defis(lire(), f)[jour].ids, () => bilanDefi(jour, f));   // repris un autre moment : ses premières questions ne sont pas chargées
  function bilanDefi(jour, f) {
    arreter();
    const m = lire(), d = defis(m, f)[jour], se = serieDefi(m, f);
    $("#cm-fin-titre").textContent = f === "eclair" ? "Défi éclair terminé" : "Défi du jour terminé";
    const pts = somme(d.scores), max = maxDes(d.ids);
    $("#cm-fin-score").textContent = `${points(pts, max)} · ${pourcent(pts, max)}`;
    cases(d.ids, d.scores);
    const p = $("#cm-fin-serie"); p.replaceChildren(); p.hidden = !se.n;
    if (se.n) p.append(flamme(), el("span", "", "Série : "), el("b", "", pluriel(se.n, "jour")));
    $("#cm-fin-suite").textContent = "Prochain défi demain";
    SU.finDePartie($("#cm-fin-classement"), `${f === "eclair" ? "eclair" : "defi"}-${jour.replace(/-/g, "")}`, pts); SU.pousser();
    listeFin(d.ids, d.scores);
    partie = null; montrer("#cm-fin"); $("#cm-fin-titre").focus();
  }
  function finRevision() {
    arreter();
    const sec = partie.section, guide = R.sujets[partie.sujet], faites = partie.ids.filter((_, i) => partie.scores[i] !== undefined), r = aReviser(lire(), partie.sujet, partie.format);
    const pts = somme(partie.scores), max = maxDes(faites), reussies = faites.filter(id => partie.scores[partie.ids.indexOf(id)] === maxDe(Q.get(id))).length;
    $("#cm-fin-titre").textContent = !faites.length ? "Révision interrompue" : sec ? sec.titre : "Révision terminée";
    $("#cm-fin-guide").hidden = !guide; if (guide) { $("#cm-fin-guide").href = sec ? sec.lien : `/cmfc/guide/${guide.slug}/`; $("#cm-fin-guide").textContent = sec ? "Retour à la section" : "Lire ce sujet dans le guide"; }
    $("#cm-fin-score").textContent = faites.length ? `${points(pts, max)} · ${reussies} question${reussies > 1 ? "s" : ""} réussie${reussies > 1 ? "s" : ""} sur ${faites.length}` : "";
    cases(partie.ids, partie.scores);
    $("#cm-fin-serie").hidden = true; SU.finDePartie($("#cm-fin-classement"), ""); SU.pousser();
    const reste = r.dues.length + r.nouvelles.length;
    $("#cm-fin-suite").textContent = sec ? partie.scores.some((x, i) => x !== undefined && x < maxDe(Q.get(partie.ids[i]))) ? "Les questions manquées reviendront demain dans la révision du jour" : "" : reste ? `Encore aujourd'hui : ${pluriel(reste, "question")}` : "Les questions manquées reviendront demain";
    listeFin(partie.ids, partie.scores);
    partie = null; montrer("#cm-fin"); $("#cm-fin-titre").focus();
  }
  // Contre-la-montre et série : score, record (pour ce réglage), et les questions manquées avec leur correction.
  function finJeu() {
    if (!partie) return;
    arreter();
    const g = partie, m = lire(), cle = cleRecord(g.mode, g.duree, g.sujet), ancien = m.records[cle] || 0, record = g.bonnes > ancien;
    if (record) { m.records[cle] = g.bonnes; ecrire(m); }
    // Au classement : tous les sujets seulement.
    SU.finDePartie($("#cm-fin-classement"), g.sujet || !g.bonnes ? "" : g.mode === "chrono" ? "chrono-" + g.duree : "serie", g.bonnes); SU.pousser();
    const faites = g.ids.map((id, i) => [id, g.scores[i]]).filter(([, s]) => s !== undefined);
    const parfaite = g.mode === "serie" && !g.erreur && faites.length === g.n;
    $("#cm-fin-titre").textContent = g.mode === "chrono" ? (performance.now() >= g.fin ? "Temps écoulé" : "Contre-la-montre arrêté") : parfaite ? "Série parfaite" : "Série terminée";
    $("#cm-fin-score").textContent = g.mode === "chrono" ? `${pluriel(g.bonnes, "bonne réponse")} sur ${faites.length} en ${minutes(Math.min(g.duree, Math.round((performance.now() - g.fin) / 1000) + g.duree))}` : `${pluriel(g.bonnes, "bonne réponse")} de suite`;
    $("#cm-fin-cases").hidden = true;
    const p = $("#cm-fin-serie"); p.replaceChildren();
    if (record) p.append(el("b", "", "Nouveau record"));
    else if (ancien) p.append(el("span", "", `Record : ${pluriel(ancien, "bonne réponse")}`));
    p.hidden = !record && !ancien;
    $("#cm-fin-suite").textContent = "";
    SU.aRelire($("#cm-fin-relire"), faites.map(([id, s]) => [id, s ? 0 : 1]));
    // Contre-la-montre : les questions manquées, avec la bonne réponse et la correction repliée.
    const manquees = g.mode === "chrono" ? faites.filter(([, s]) => !s).map(([id]) => Q.get(id)) : [], ol = $("#cm-fin-liste"); ol.replaceChildren();
    $("#cm-fin-reprise").hidden = !manquees.length; $("#cm-fin-reprise").textContent = "Questions manquées"; $("#cm-fin-bilan").hidden = true;
    for (const q of manquees) {
      const li = el("li", "cm-f-reprise"), d = el("details"), s = el("summary");
      s.append(el("b", "cm-f-sujet", S.get(q.sujet).titre), el("span", "", q.enonce), el("span", "cm-f-rep", `Bonne réponse : ${q.choix[q.bonnes[0]]}`));
      d.append(s, ...correction(q, k => k + 1)); li.append(d); ol.append(li);
    }
    partie = null; montrer("#cm-fin"); $("#cm-fin-titre").focus();
  }

  /* ---------- Examen blanc (choix du propriétaire, 22 déc. 2026 : 10 cas en 1 heure) ----------
     Aucune correction avant la fin ; on peut passer, marquer, revenir et changer une réponse. Quitter met en pause : le temps qui reste
     et les réponses sont gardés sur l'appareil. À zéro, l'examen se termine. Une réponse donnée compte ensuite dans la révision. */
  const CAS_EXAMEN = 10, DUREE_EXAMEN = 3600;
  const examenEnCours = m => m.examen && Array.isArray(m.examen.ids) && m.examen.ids.every(id => Q.has(id)) ? m.examen : null;   // une question retirée depuis : on recommence
  const pointsDe = (q, choisis) => (choisis || []).filter(k => q.bonnes.includes(k)).length;

  // Dix cas de sujets différents : milieux selon le plan (5,5 au bureau, 1,5 ailleurs : deux des quatre arrondis vers le haut, au hasard),
  // puis, parmi 300 tirages, celui dont les phases s'écartent le moins du plan, en préférant les cas pas encore vus.
  function tirerExamen(m) {
    const M = Object.entries(B.milieux), nb = {}, vu = c => B.cas[c].questions.some(id => m.rep[id]) ? 1 : 0;
    for (const [k, x] of M) nb[k] = Math.floor(x.poids * CAS_EXAMEN / 100);
    for (const [k] of melanger(M)) if (somme(Object.values(nb)) < CAS_EXAMEN) nb[k]++;
    let mieux = null, ecartMieux = Infinity;
    for (let n = 0; n < 300; n++) {
      const sujets = new Set(), pris = [];
      for (const [k] of melanger(M)) {   // le milieu le moins fourni n'est pas toujours servi en dernier
        let reste = nb[k];
        for (const c of melanger(Object.keys(B.cas).filter(c => B.cas[c].milieu === k)).sort((a, b) => vu(a) - vu(b))) { if (!reste) break; if (sujets.has(B.cas[c].sujet)) continue; sujets.add(B.cas[c].sujet); pris.push(c); reste--; }
      }
      const qs = pris.flatMap(c => B.cas[c].questions).map(id => Q.get(id));
      const ecart = somme(Object.entries(B.phases).map(([k, x]) => Math.abs(100 * qs.filter(q => q.phase === k).length / qs.length - x.poids)));
      if (pris.length === CAS_EXAMEN && ecart < ecartMieux) { mieux = pris; ecartMieux = ecart; }
    }
    return melanger(mieux || []).flatMap(c => B.cas[c].questions);
  }
  function majReglageExamen() {
    const m = lire(), l = m.examens, d = l[l.length - 1], ex = examenEnCours(m);
    $("#cm-reglage-compte").textContent = ex ? `En pause : ${Object.keys(ex.rep).length} / ${ex.ids.length} réponses · reste ${minutes(ex.reste)}` : d ? `Dernier : ${points(d.pts, d.max)} · ${pourcent(d.pts, d.max)}` : "";
    $("#cm-reglage-bilan").textContent = "Dix cas de sujets différents, répartis comme au plan directeur du CMFC, soit environ 40 questions. Aucune correction avant la fin. Vous pouvez passer une question, la marquer et y revenir ; quitter met l'examen en pause. À la fin : votre score, le bilan par phase et par milieu, et toute la correction. Les questions manquées entrent dans votre révision.";
    $("#cm-commencer").disabled = false; $("#cm-commencer").textContent = ex ? "Reprendre" : "Commencer";
    $("#cm-ex-nouveau").hidden = !ex; $("#cm-ex-dernier").hidden = !(d && d.ids && d.ids.every(id => Q.has(id)));
    $("#cm-ex-autres").hidden = $("#cm-ex-nouveau").hidden && $("#cm-ex-dernier").hidden;
  }
  function demarrerExamen() {
    const m = lire(); let ex = examenEnCours(m);
    if (!ex) { ex = { t: Date.now(), ids: tirerExamen(m), rep: {}, marq: [], reste: DUREE_EXAMEN, i: 0 }; if (!ex.ids.length) return; m.examen = ex; ecrire(m); }
    partie = { mode: "examen", format: "cas", ex, ids: ex.ids, cas: [...new Set(ex.ids.map(id => Q.get(id).cas))], i: ex.i, scores: [], choisi: [], fin: performance.now() + ex.reste * 1000, garde: 0 };
    avecTextes(ex.ids, () => { majTempsExamen(); chronoId = setInterval(majTempsExamen, 250); poser(); });   // tout l'examen d'avance : l'heure ne part qu'ensuite
  }
  function majTempsExamen() {
    if (!enExamen() || partie.attente) return;
    const reste = Math.max(0, Math.ceil((partie.fin - performance.now()) / 1000));
    for (const c of [$("#cm-chrono"), $("#cm-plan-chrono")]) { c.hidden = false; c.textContent = minutes(reste); c.classList.toggle("cm-urgent", reste <= 300); }
    partie.ex.reste = reste;
    if (!reste) return finExamen(true);
    if (++partie.garde % 40 === 0) garderExamen();   // aux 10 secondes, au cas où la page se fermerait
  }
  function garderExamen() { if (!enExamen()) return; const m = lire(); partie.ex.i = partie.i; m.examen = partie.ex; ecrire(m); }
  function noterChoix(q) {
    if (partie.choisi.length) partie.ex.rep[q.id] = partie.choisi.slice(); else delete partie.ex.rep[q.id];
    garderExamen(); majNavExamen(q);
  }
  function choisirUn(q, k) {
    partie.choisi = [k];
    for (const b of document.querySelectorAll("#cm-choix .cm-option")) b.setAttribute("aria-pressed", String(Number(b.dataset.k) === k));
    noterChoix(q);
  }
  function majNavExamen(q) {
    const marq = partie.ex.marq.includes(q.id), b = $("#cm-ex-marquer");
    b.setAttribute("aria-pressed", String(marq)); b.textContent = marq ? "Marquée" : "Marquer";
    $("#cm-ex-avant").disabled = partie.i === 0; $("#cm-ex-apres").textContent = partie.i + 1 < partie.ids.length ? "Suivante" : "Terminer";
    $("#cm-progres").style.setProperty("--avance", Math.round(100 * Object.keys(partie.ex.rep).length / partie.ids.length) + "%");
  }
  function marquerQuestion() {
    const id = partie.ids[partie.i], l = partie.ex.marq, k = l.indexOf(id);
    if (k >= 0) l.splice(k, 1); else l.push(id);
    garderExamen(); majNavExamen(Q.get(id));
  }
  function allerExamen(i) {
    if (i < 0 || partie.attente) return;
    if (i >= partie.ids.length) return ouvrirPlan();
    partie.i = i; garderExamen(); poser();
  }
  const complete = (q, ex) => (ex.rep[q.id] || []).length === (q.format === "menu" ? q.a_choisir : 1);
  function ouvrirPlan() {
    const ex = partie.ex, vides = ex.ids.filter(id => !ex.rep[id]).length, partielles = ex.ids.filter(id => ex.rep[id] && !complete(Q.get(id), ex)).length;
    garderExamen();
    $("#cm-plan-etat").textContent = [vides ? `${pluriel(vides, "question")} sans réponse` : "Toutes les questions ont une réponse", partielles ? `${pluriel(partielles, "menu")} à compléter` : "", ex.marq.length ? pluriel(ex.marq.length, "marquée") : ""].filter(Boolean).join(" · ");
    $("#cm-plan-cas").replaceChildren(...partie.cas.map((c, n) => {
      const li = el("li"), d = el("div", "cm-plan-q"); li.append(el("span", "", `Cas ${n + 1}`), d);
      for (const id of B.cas[c].questions) { const i = ex.ids.indexOf(id), q = Q.get(id), b = el("button", "cm-pl", String(i + 1)), fait = complete(q, ex), marq = ex.marq.includes(id); b.type = "button";
        b.classList.toggle("cm-pl-fait", fait); b.classList.toggle("cm-pl-demi", !fait && !!ex.rep[id]); b.classList.toggle("cm-pl-marq", marq);
        b.setAttribute("aria-label", `Question ${i + 1} : ${fait ? "répondue" : ex.rep[id] ? "à compléter" : "sans réponse"}${marq ? ", marquée" : ""}`);
        b.addEventListener("click", () => { partie.casVu = null; allerExamen(i); }); d.append(b); }
      return li;
    }));
    montrer("#cm-plan"); $("#cm-plan-titre").focus({ preventScroll: true });
  }
  function finExamen(ecoule) {
    if (!enExamen()) return;
    arreter();
    const ex = partie.ex, m = lire(), res = { t: ex.t, j: aujourdhui(), pts: 0, max: 0, sec: DUREE_EXAMEN - ex.reste, ph: {}, mi: {}, ids: ex.ids, rep: ex.rep };
    for (const id of ex.ids) {
      const q = Q.get(id), pts = pointsDe(q, ex.rep[id]), max = maxDe(q);
      res.pts += pts; res.max += max;
      for (const [o, k] of [[res.ph, q.phase], [res.mi, B.cas[q.cas].milieu]]) { const x = o[k] || [0, 0]; o[k] = [x[0] + pts, x[1] + max]; }
      if (ex.rep[id]) noter(m, q, pts);
    }
    m.examen = null; m.examens = SU.rangerExamens([...m.examens, res]); ecrire(m); SU.pousser();
    montrerExamen(res, ecoule);
  }
  // Fin de l'examen (ou dernier examen revu) : score, bilan par phase et par milieu, puis chaque cas avec toute sa correction, repliée.
  function montrerExamen(r, ecoule) {
    partie = null; SU.finDePartie($("#cm-fin-classement"), "");
    $("#cm-fin-titre").textContent = ecoule === undefined ? "Dernier examen blanc" : ecoule ? "Temps écoulé" : "Examen blanc terminé";
    $("#cm-fin-score").textContent = `${points(r.pts, r.max)} · ${pourcent(r.pts, r.max)}`;
    $("#cm-fin-cases").hidden = $("#cm-fin-serie").hidden = true;
    const vides = r.ids.filter(id => !r.rep[id]).length;
    $("#cm-fin-suite").textContent = [ecoule === undefined ? `Le ${dateLisible(r.j)}` : "", `${pluriel(r.ids.length, "question")} en ${minutes(r.sec)}`, vides ? `${vides} sans réponse` : ""].filter(Boolean).join(" · ");
    SU.aRelire($("#cm-fin-relire"), r.ids.map(id => [id, pointsDe(Q.get(id), r.rep[id]) < maxDe(Q.get(id)) ? 1 : 0]));
    const bilan = $("#cm-fin-bilan"); bilan.hidden = false; bilan.replaceChildren();
    for (const [titre, def, val] of [["Par phase", B.phases, r.ph], ["Par milieu", B.milieux, r.mi]]) {
      const d = el("div"), ul = el("ul", "cm-barres"); d.append(el("h3", "", titre), ul);
      for (const [k, x] of Object.entries(def)) { const v = val[k]; if (!v) continue; const li = el("li"), p = el("span", "cm-piste"), i = el("i"); i.style.setProperty("--p", Math.round(100 * v[0] / v[1]) + "%"); p.append(i); li.append(el("span", "", x.nom), el("b", "", `${v[0]} / ${v[1]}`), p); ul.append(li); }
      bilan.append(d);
    }
    $("#cm-fin-reprise").hidden = false; $("#cm-fin-reprise").textContent = "Correction, cas par cas";
    const ol = $("#cm-fin-liste"); ol.replaceChildren(); let cas = null;
    r.ids.forEach(id => {
      const q = Q.get(id), choisis = r.rep[id] || [], pts = pointsDe(q, choisis), e = etat(pts, maxDe(q));
      if (q.cas !== cas) { cas = q.cas; const c = B.cas[cas], ici = r.ids.filter(x => Q.get(x).cas === cas), li = el("li", "cm-f-cas");
        const tete = el("b", "", `${S.get(q.sujet).titre} · ${B.milieux[c.milieu].nom}`); tete.append(el("small", "", `${somme(ici.map(x => pointsDe(Q.get(x), r.rep[x])))} / ${maxDes(ici)}`));
        li.append(tete, el("span", "cm-f-vignette", c.vignette)); ol.append(li); }
      const li = el("li", "cm-f-reprise cm-f-" + e), d = el("details"), s = el("summary"), t = el("span", "cm-f-ligne");
      t.append(icone(e === "ok" ? "cm-i-ok" : "cm-i-non"), el("span", "", q.enonce), el("small", "", choisis.length ? `${pts} / ${maxDe(q)}` : `0 / ${maxDe(q)}, sans réponse`));
      s.append(t); d.append(s); li.append(d); ol.append(li);
      // La correction n'est construite qu'à l'ouverture (une quarantaine de questions).
      d.addEventListener("toggle", () => { if (!d.open || d.childElementCount > 1) return;
        const ordre = melanger(q.choix.map((_, k) => k), hasard(graine(r.t + q.id))), l = el("ol", "cm-f-choix");
        for (const [n, k] of ordre.entries()) { const bon = q.bonnes.includes(k), pris = choisis.includes(k), x = el("li", bon ? "cm-bon" : pris ? "cm-faux" : ""); x.append(el("span", "cm-n", String(n + 1)), el("span", "", q.choix[k]), el("small", "", bon ? pris ? "Votre choix, juste" : "Bonne réponse" : pris ? "Votre choix" : "")); l.append(x); }
        d.append(l, ...correction(q, k => ordre.indexOf(k) + 1)); });
    });
    montrer("#cm-fin"); $("#cm-fin-titre").focus();
  }

  /* ---------- Clavier : 1 à 9 pour choisir, Entrée pour valider ou passer à la suite ---------- */
  document.addEventListener("keydown", e => {
    if (!partie || $("#cm-partie").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^[1-9]$/.test(e.key) && !partie.repondu) { const b = document.querySelectorAll("#cm-choix .cm-option")[Number(e.key) - 1]; if (b) { e.preventDefault(); b.click(); } }
    else if (enExamen() && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); allerExamen(partie.i + (e.key === "ArrowRight" ? 1 : -1)); }
    else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLAnchorElement) && !(e.target instanceof HTMLElement && e.target.closest("summary"))) {
      if (enExamen()) { e.preventDefault(); if (partie.vue === "cas") vue("choix"); else allerExamen(partie.i + 1); }
      else if (partie.repondu) { if (!$("#cm-corr").hidden) { e.preventDefault(); suivante(); } } else if (!$("#cm-valider").disabled) { e.preventDefault(); $("#cm-valider").click(); } }
  });

  /* ---------- Démarrage ---------- */
  $("#cm-defi-go").addEventListener("click", demarrerDefi);
  $("#cm-revision-go").addEventListener("click", () => reviserSujet(""));   // tous les sujets, comme le compte de la carte
  $("#cm-chrono-go").addEventListener("click", () => ouvrirReglage("chrono"));
  $("#cm-serie-go").addEventListener("click", () => ouvrirReglage("serie"));
  $("#cm-examen-go").addEventListener("click", () => examenEnCours(lire()) ? demarrerExamen() : ouvrirReglage("examen"));
  $("#cm-ex-nouveau").addEventListener("click", () => { const m = lire(); m.examen = null; ecrire(m); demarrerExamen(); });
  $("#cm-ex-dernier").addEventListener("click", () => { const l = lire().examens, d = l[l.length - 1]; avecTextes(d.ids, () => montrerExamen(d)); });
  $("#cm-ex-avant").addEventListener("click", () => allerExamen(partie.i - 1));
  $("#cm-ex-apres").addEventListener("click", () => allerExamen(partie.i + 1));
  $("#cm-ex-marquer").addEventListener("click", marquerQuestion);
  $("#cm-ex-liste").addEventListener("click", ouvrirPlan);
  $("#cm-plan-retour").addEventListener("click", () => poser());
  $("#cm-plan-finir").addEventListener("click", () => finExamen(false));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") garderExamen(); });
  addEventListener("pagehide", garderExamen);
  for (const i of document.querySelectorAll('input[name="cm-format"]')) i.addEventListener("change", () => changerFormat(i.value));
  for (const i of document.querySelectorAll('input[name="cm-duree"]')) i.addEventListener("change", majReglage);
  $("#cm-sujet").addEventListener("change", majReglage);
  $("#cm-rebours-b").addEventListener("click", () => ouvrirRebours($("#cm-rebours-f").hidden));
  $("#cm-rebours-f").addEventListener("submit", e => { e.preventDefault(); if (L) noterDate($("#cm-rebours-d").value); });
  $("#cm-rebours-x").addEventListener("click", () => noterDate(""));
  addEventListener("pageshow", e => { if (e.persisted && B && !$("#cm-accueil").hidden) majAccueil(); });   // retour du guide : la reprise est à jour
  $("#cm-cherche").addEventListener("input", filtrerSujets);
  for (const b of document.querySelectorAll(".cm-filtres button")) b.addEventListener("click", () => { filtre = b.dataset.filtre; filtrerSujets(); });
  $("#cm-commencer").addEventListener("click", demarrer);
  $("#cm-valider").addEventListener("click", () => { const q = Q.get(partie.ids[partie.i]); if (partie.choisi.length === q.a_choisir) repondre(q, partie.choisi.slice()); });
  $("#cm-suivante").addEventListener("click", suivante);
  $("#cm-replier").addEventListener("click", () => replier(!$("#cm-partie").classList.contains("cm-repliee")));
  $("#cm-voir").addEventListener("click", () => { vue("choix"); $("#cm-enonce").focus({ preventScroll: true }); });
  $("#cm-relire").addEventListener("click", () => { vue("cas"); $("#cm-voir").focus({ preventScroll: true }); });
  addEventListener("resize", ajuster);
  if (document.fonts) document.fonts.ready.then(ajuster);
  $("#cm-terminer").addEventListener("click", terminer);
  $("#cm-fin-accueil").addEventListener("click", accueil);
  $("#cm-vers-accueil").addEventListener("click", () => partie && partie.mode === "revision" && partie.scores.length ? finRevision() : partie && rapide() ? finJeu() : accueil());

  // Progrès d'un autre appareil réuni à celui-ci : l'accueil se met à jour.
  document.addEventListener("morand-cmfc-synchro", () => { if (B && !$("#cm-accueil").hidden) majAccueil(); });

  Promise.all([SU.chargerBanque(), SU.chargerRenvois()]).then(([bq, rv]) => {
    const b = bq.B; R = rv; ({ B, Q, pret, charger } = bq); S = new Map(b.sujets.map(s => [s.id, s]));
    format = lire().format === "eclair" && b.eclair.length ? "eclair" : "cas";
    $("#cm-avis-sujets").textContent = `${b.sujets.length} sujets`;
    $("#cm-avis-questions").textContent = `${Object.keys(b.cas).length} cas cliniques, ${b.questions.length} questions${b.eclair.length ? ` et ${b.eclair.length} questions éclair` : ""}`;
    $("#cm-chargement").textContent = "";
    for (const id of ["#cm-defi-go", "#cm-examen-go", "#cm-revision-go", "#cm-chrono-go", "#cm-serie-go"]) $(id).disabled = false;
    for (const i of document.querySelectorAll('input[name="cm-format"]')) i.disabled = !b.eclair.length && i.value === "eclair";
    majAccueil();
    // Depuis les statistiques : « Réviser » un sujet (/cmfc/#reviser-049).
    const h = /^#reviser-(.+)$/.exec(location.hash);
    if (h && S.has(decodeURIComponent(h[1]))) { history.replaceState(null, "", location.pathname + location.search); reviserSujet(decodeURIComponent(h[1])); }
    // Depuis une section du guide : ses questions (/cmfc/#section-049-confirmer).
    const x = /^#section-(\d{3})-([a-z0-9-]+)$/.exec(location.hash);
    if (x) { history.replaceState(null, "", location.pathname + location.search); exercerSection(x[1], x[2]); }
  }).catch(() => { $("#cm-chargement").textContent = "Les questions n'ont pas pu être chargées. Vérifiez la connexion, puis rechargez la page."; });
})();
