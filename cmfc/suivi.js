/* Examen CMFC (Morand) : progrès, comptes et classements, partagés par /cmfc/, /cmfc/duel/ et /cmfc/statistiques/.
   Progrès sur l'appareil : localStorage « morand-cmfc-v2 » : rep (calendrier de révision, par question), defi et defiE (défis du
   jour), nouvelles, records, et, depuis le 22 déc. 2026 : jours { AAAA-MM-JJ : [réponses, réussies] }, jeux { question : [réponses,
   réussies] } (contre-la-montre, série et duels, qui ne changent pas le calendrier) et duels { partie : { r : "v" | "d" | "n", moi,
   lui, avec, sujet, n, j } }.
   examen : l'examen blanc en cours ou en pause { t : début (ms), ids, rep { question : [choix] }, marq, reste (s), i } ; examens : ceux
   qui sont finis { t, j, pts, max, sec, ph { phase : [points, sur] }, mi { milieu : [points, sur] }, et, pour le dernier, ids et rep }.
   lus { "sujet#section" : date (ms), négative si la marque est retirée } : sections lues du guide de lecture (/cmfc/guide/).
   ecoute { sujet : [seconde, date (ms)] } : où l'écoute de chaque sujet s'est arrêtée (0 : écouté jusqu'au bout). Pendant la lecture, elle est
   d'abord notée dans « morand-cmfc-ecoute » (cmfc/guide/ecoute.js : pos, quand, vitesse) ; la plus récente des deux l'emporte.
   but { d : date de l'examen (AAAA-MM-JJ, vide si aucune), t : quand elle a été inscrite (ms) }.
   Comptes : les mêmes que Géographie (capitales/compte/compte.js : connexion Google, pseudo, portrait). Base Firebase :
     cmfc/progres/{uid} : { d : ce progrès (JSON), t }, lisible par son propriétaire seulement ;
     cmfc/classement/{épreuve}/{uid} : { s, p : pseudo, a : portrait, t } ; épreuves : chrono-120, chrono-300, serie (tous les
     sujets), defi-AAAAMMJJ (vignettes), eclair-AAAAMMJJ, duel-victoires.
   Règles : section « cmfc » de capitales/duel/regles.json. Tant qu'elles ne sont pas publiées dans la console Firebase, la base
   refuse ces chemins : tout reste sur l'appareil et les classements se disent « bientôt ouverts » ; rien d'autre ne change. */
(function () {
  "use strict";
  const CLE = "morand-cmfc-v2", MC = window.MorandCompte || null, SV = { ".sv": "timestamp" }, PERMANENTES = ["chrono-120", "chrono-300", "serie", "duel-victoires"];
  const DU_JOUR = /^(defi|eclair)-(20\d{2})(\d{2})(\d{2})$/;
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  const aujourdhui = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date());
  const plusJours = (j, n) => { const d = new Date(j + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  /* ---------- Progrès sur l'appareil ---------- */
  const vide = () => ({ rep: {}, defi: {}, defiE: {}, nouvelles: { jour: "", n: 0 }, nouvellesE: { jour: "", n: 0 }, records: {}, format: "cas", jours: {}, jeux: {}, duels: {}, examen: null, examens: [], lus: {}, but: { d: "", t: 0 }, ecoute: {} });
  const lire = () => { try { const m = JSON.parse(localStorage.getItem(CLE)); if (m && typeof m === "object") return Object.assign(vide(), m); } catch (e) { /* illisible */ } return vide(); };
  const garder = m => { try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) { /* navigation privée */ } };
  const ecrire = m => { m.maj = Date.now(); garder(m); };
  // Une réponse de plus aujourd'hui ; jeu : l'identifiant de la question, en contre-la-montre, en série ou en duel.
  function compter(m, reussie, jeu) {
    const j = aujourdhui(), a = m.jours[j] || [0, 0];
    m.jours[j] = [a[0] + 1, a[1] + (reussie ? 1 : 0)];
    if (jeu) { const b = m.jeux[jeu] || [0, 0]; m.jeux[jeu] = [b[0] + 1, b[1] + (reussie ? 1 : 0)]; }
  }

  /* ---------- Écoute du guide ---------- */
  const plusRecente = (a, b) => { const r = { ...(a || {}) }; for (const [k, v] of Object.entries(b || {})) if (Array.isArray(v) && !(r[k] && r[k][1] >= v[1])) r[k] = v; return r; };
  // Où chaque écoute s'est arrêtée : le progrès (partagé avec le compte) et ce que le lecteur vient de noter sur l'appareil.
  function ecoutes(m) {
    let e = {}; try { e = JSON.parse(localStorage.getItem("morand-cmfc-ecoute")) || {}; } catch (x) { /* illisible */ }
    const q = e.quand || {}, ici = {}; for (const k of new Set([...Object.keys(e.pos || {}), ...Object.keys(q)])) ici[k] = [(e.pos || {})[k] || 0, q[k] || 1];
    return plusRecente((m || lire()).ecoute, ici);
  }
  const garderEcoute = () => { const m = lire(); m.ecoute = ecoutes(m); ecrire(m); pousser(); };
  // La dernière écoute en cours : [sujet, seconde], ou null.
  function derniereEcoute() { const l = Object.entries(ecoutes()).filter(x => x[1][0] > 5).sort((a, b) => b[1][1] - a[1][1])[0]; return l ? { sujet: l[0], t: l[1][0] } : null; }

  /* ---------- Réunion de deux appareils ---------- */
  const plusGrand = (a, b) => { const r = { ...(a || {}) }; for (const [k, v] of Object.entries(b || {})) if (!(r[k] >= v)) r[k] = v; return r; };
  const plusDeReponses = (a, b) => { const r = { ...(a || {}) }; for (const [k, v] of Object.entries(b || {})) if (Array.isArray(v) && (!r[k] || v[0] > r[k][0])) r[k] = v; return r; };
  function defis(a, b) {   // un défi fini l'emporte ; sinon, le plus avancé
    const avance = d => (d.fini ? 1e6 : 0) + (d.scores || []).filter(s => s !== null).length, r = { ...(a || {}) };
    for (const [j, d] of Object.entries(b || {})) if (d && (!r[j] || avance(d) > avance(r[j]))) r[j] = d;
    return r;
  }
  // Examens blancs faits : les 20 derniers ; seul le plus récent garde ses questions et ses réponses, pour revoir la correction.
  const rangerExamens = l => [...new Map(l.slice().reverse().map(x => [x.t, x])).values()].sort((a, b) => a.t - b.t).slice(-20)
    .map((x, i, t) => { if (i === t.length - 1) return x; const { ids, rep, ...reste } = x; return reste; });
  const compteur = (a, b) => !a || (b && b.jour > a.jour) ? b : !b || a.jour > b.jour ? a : { jour: a.jour, n: Math.max(a.n, b.n) };
  function reunir(ici, loin) {
    const m = Object.assign(vide(), loin, ici), l = Object.assign(vide(), loin);
    m.rep = { ...l.rep };
    for (const [id, r] of Object.entries(ici.rep || {})) { const x = m.rep[id]; if (!x || r.n > x.n || (r.n === x.n && (r.vu || "") >= (x.vu || ""))) m.rep[id] = r; }
    m.defi = defis(ici.defi, l.defi); m.defiE = defis(ici.defiE, l.defiE);
    m.nouvelles = compteur(ici.nouvelles, l.nouvelles); m.nouvellesE = compteur(ici.nouvellesE, l.nouvellesE);
    m.records = plusGrand(ici.records, l.records);
    m.jours = plusDeReponses(ici.jours, l.jours); m.jeux = plusDeReponses(ici.jeux, l.jeux);
    m.duels = { ...l.duels, ...(ici.duels || {}) };
    m.lus = { ...l.lus }; for (const [k, v] of Object.entries(ici.lus || {})) if (!(Math.abs(m.lus[k] || 0) > Math.abs(v))) m.lus[k] = v;   // guide : la dernière marque l'emporte
    m.but = ((ici.but || {}).t || 0) >= ((l.but || {}).t || 0) ? ici.but || { d: "", t: 0 } : l.but;   // date de l'examen : la dernière inscrite
    m.ecoute = plusRecente(l.ecoute, ici.ecoute);
    m.examen = ici.examen || null;   // un examen blanc en pause se reprend sur l'appareil où il a commencé
    m.examens = rangerExamens([...(ici.examens || []), ...(l.examens || [])]);
    m.maj = Math.max(ici.maj || 0, l.maj || 0);
    return m;
  }

  /* ---------- Compte et synchronisation ---------- */
  let ouvert = null;   // les règles publiées connaissent-elles « cmfc » ? null : pas encore su
  const refus = e => e && (e.status === 401 || e.status === 403);
  const session = () => MC && MC.disponible ? MC.session() : null;
  let enCours = null, derniere = "", minuterie = null;
  function synchroniser() {
    if (!session()) return Promise.resolve(false);
    if (enCours) return enCours;
    enCours = (async () => {
      try {
        const uid = session().uid, loin = await MC.requete("GET", "cmfc/progres/" + uid);
        ouvert = true;
        let m = lire(); m.ecoute = ecoutes(m);   // relu après l'attente du réseau : une réponse donnée entre-temps n'est pas perdue
        if (loin && loin.d) { let x = null; try { x = JSON.parse(loin.d); } catch (e) { /* illisible : on garde le progrès d'ici */ } if (x) { m = reunir(m, x); garder(m); } }
        const d = JSON.stringify(m);
        if (!loin || loin.d !== d) await MC.requete("PUT", "cmfc/progres/" + uid, { d, t: SV });
        derniere = d;
        document.dispatchEvent(new CustomEvent("morand-cmfc-synchro"));
        await rattraper();
        document.dispatchEvent(new CustomEvent("morand-cmfc-classements"));   // scores envoyés : la page des classements se relit
        return true;
      } catch (e) { if (refus(e)) ouvert = false; return false; }
    })().finally(() => { enCours = null; });
    return enCours;
  }
  // Après une partie : envoyé un peu plus tard, d'un seul coup.
  function pousser() { if (!session() || ouvert === false) return; clearTimeout(minuterie); minuterie = setTimeout(synchroniser, 1200); }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && session() && ouvert && localStorage.getItem(CLE) !== derniere) synchroniser(); });

  /* ---------- Classements ---------- */
  // Peut-on lire les classements ? Vrai, faux (règles pas encore publiées), ou une erreur de réseau.
  async function classementsOuverts() {
    if (!MC || !MC.disponible) return false;
    if (ouvert === null) try { await MC.requete("GET", "cmfc/classement/serie", undefined, { anonyme: true, params: { shallow: "true" } }); ouvert = true; }
    catch (e) { if (!refus(e)) throw e; ouvert = false; }
    return ouvert;
  }
  const peutEcrire = () => { const s = session(); return s && s.profil && s.profil.avatar && !s.banni ? s : null; };
  const ligne = (s, score) => ({ s: score, p: s.profil.pseudo, a: s.profil.avatar, t: SV });
  // Gardé seulement s'il bat le précédent ; renvoie le meilleur score (null : pas de compte, pas de pseudo, refus).
  async function envoyer(e, score) {
    const s = peutEcrire(); if (!s || !(score > 0)) return null;
    const ancien = await MC.requete("GET", `cmfc/classement/${e}/${s.uid}`), moi = s.profil;
    if (!ancien || score > ancien.s && !DU_JOUR.test(e)) { await MC.requete("PUT", `cmfc/classement/${e}/${s.uid}`, ligne(s, score)); return score; }
    if (ancien.p !== moi.pseudo || ancien.a !== moi.avatar) await MC.requete("PATCH", `cmfc/classement/${e}/${s.uid}`, { p: moi.pseudo, a: moi.avatar });   // pseudo ou portrait changé
    return ancien.s;
  }
  async function rang(e, score) {
    const lireC = params => MC.requete("GET", "cmfc/classement/" + e, undefined, { anonyme: true, params });
    const [devant, tous] = await Promise.all([lireC({ orderBy: '"s"', startAt: String(score + 1) }), lireC({ shallow: "true" })]);
    return { rang: Object.keys(devant || {}).length + 1, total: Object.keys(tous || {}).length };
  }
  async function classement(e, n = 50) {
    const d = await MC.requete("GET", "cmfc/classement/" + e, undefined, { anonyme: true, params: { orderBy: '"s"', limitToLast: String(n) } });
    return Object.entries(d || {}).map(([uid, x]) => ({ uid, ...x })).sort((a, b) => b.s - a.s || (a.t || 0) - (b.t || 0));
  }
  const victoires = m => Object.values(m.duels).filter(d => d.r === "v").length;
  const pointsDefi = d => d && d.fini ? d.scores.reduce((a, x) => a + (x || 0), 0) : 0;
  // Ce que l'appareil a de mieux que les classements (fait hors ligne, ou avant la connexion). Victoires en duel : une par écriture,
  // 21 s d'écart (règles de la base) ; le reste part ensuite, tant qu'une page de la section est ouverte.
  let suite = null;
  async function rattraper() {
    if (!peutEcrire()) return;
    const m = lire(), jour = aujourdhui(), hier = plusJours(jour, -1), envois = { "chrono-120": m.records["chrono|120|tous"], "chrono-300": m.records["chrono|300|tous"], serie: m.records["serie||tous"] };
    for (const j of [jour, hier]) { envois["defi-" + j.replace(/-/g, "")] = pointsDefi(m.defi[j]); envois["eclair-" + j.replace(/-/g, "")] = pointsDefi(m.defiE[j]); }
    for (const [e, s] of Object.entries(envois)) if (s > 0) await envoyer(e, s).catch(() => null);
    const s = peutEcrire(), V = victoires(m); if (!s || !V) return;
    try {
      const x = await MC.requete("GET", `cmfc/classement/duel-victoires/${s.uid}`), v = x ? x.s : 0;
      if (V > v) await MC.requete("PUT", `cmfc/classement/duel-victoires/${s.uid}`, ligne(s, v + 1));
      else await envoyer("duel-victoires", v);
      clearTimeout(suite); if (V > v + 1) suite = setTimeout(rattraper, 21000);
    } catch (e) { if (!refus(e)) return; clearTimeout(suite); suite = setTimeout(rattraper, 21000); }
  }
  /* Ligne « classement » à la fin d'une partie (el : un paragraphe vide). Rien tant que les classements ne sont pas ouverts. */
  async function finDePartie(el, e, score) {
    el.hidden = true; el.replaceChildren();
    if (!e || !MC || !MC.disponible) return;
    const n = el.dataset.n = String(Math.random()), lien = `<a href="/cmfc/statistiques/#${e}">Voir le classement</a>`;
    let html = "";
    try {
      if (!session()) { if (!(await classementsOuverts())) return; html = `<span>Entrez au classement :</span> ${MC.boutonGoogle("Se connecter avec Google")}`; }
      else {
        if (enCours) await enCours;
        if (!(await classementsOuverts())) return;
        if (!peutEcrire()) html = session().banni ? lien : `<a href="/capitales/compte/">Choisissez un pseudo</a> pour entrer au classement.`;
        else { const meilleur = await envoyer(e, score); if (meilleur) { const r = await rang(e, meilleur); html = `<b>${r.rang}<sup>${r.rang === 1 ? "er" : "e"}</sup></b> sur ${r.total} au classement${score < meilleur ? ` avec votre meilleur (${meilleur})` : ""} · ${lien}`; } else html = lien; }
      }
    } catch (err) { return; }
    if (el.dataset.n !== n) return;
    el.innerHTML = html; el.hidden = false;
  }

  function nomEpreuve(e) {
    const j = DU_JOUR.exec(e);
    if (j) return `${j[1] === "defi" ? "Défi du jour, vignettes" : "Défi du jour, éclair"} · ${Number(j[4]) === 1 ? "1er" : Number(j[4])} ${MOIS[Number(j[3]) - 1]} ${j[2]}`;
    return { "chrono-120": "Contre-la-montre · 2 min", "chrono-300": "Contre-la-montre · 5 min", serie: "Série sans faute", "duel-victoires": "Duels : victoires" }[e] || "";
  }
  const unite = (e, s) => (DU_JOUR.test(e) ? "point" : e === "duel-victoires" ? "victoire" : e === "serie" ? "de suite" : "réussie") + (e !== "serie" && s > 1 ? "s" : "");

  /* ---------- Duels ---------- */
  // Fin d'un duel, une seule fois par partie (même après un rechargement).
  function duelFini({ id, issue, moi, lui, avec, sujet, reponses }) {
    const m = lire(); if (m.duels[id]) return false;
    m.duels[id] = { r: issue, moi, lui, avec: String(avec || "").slice(0, 16), sujet: sujet || "", n: reponses.length, j: aujourdhui() };
    for (const [q, ok] of reponses) compter(m, ok, q);
    ecrire(m); pousser();
    return true;
  }

  /* ---------- Signaler une erreur ---------- */
  // Courriel prérempli, à l'adresse publique déjà affichée dans le Guide : numéro de la question, sujet, énoncé, et la place pour écrire.
  function lienErreur(id, sujet, enonce) {
    const corps = `Question : ${id}\nSujet : ${sujet}\nÉnoncé : ${enonce}\n\nCe qui semble inexact :\n\n\nSource, si vous en avez une :\n`;
    return `mailto:contact@trouvetaclinique.ca?subject=${encodeURIComponent(`Morand, examen CMFC : question ${id}`)}&body=${encodeURIComponent(corps)}`;
  }

  /* ---------- Banque (/cmfc/banque/) : un index léger, puis un fichier par sujet, chargé au besoin ---------- */
  // chargerBanque() : { B, Q, pret(sujet), charger([sujets]) }. Avant « charger », une question n'a que son sujet, sa phase, son format et son cas.
  let banque = null;
  const chercher = async (u, essais = 2) => { try { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return await r.json(); } catch (e) { if (essais > 1) return chercher(u, essais - 1); throw e; } };
  const chargerBanque = () => banque || (banque = chercher("/cmfc/banque/index.json").then(B => {
    Object.assign(B, { objectifs: {}, sources: {}, extraits: {} });
    const Q = new Map([...B.questions, ...B.eclair].map(q => [q.id, q])), prets = new Set(), encours = new Map();
    const un = s => prets.has(s) ? null : encours.get(s) || encours.set(s, chercher(`/cmfc/banque/${s}.json?v=${B.version}`).then(p => {
      for (const q of p.questions) if (Q.has(q.id)) Object.assign(Q.get(q.id), q);
      for (const [k, v] of Object.entries(p.cas)) if (B.cas[k]) B.cas[k].vignette = v;
      for (const k of ["objectifs", "sources", "extraits"]) Object.assign(B[k], p[k]);
      prets.add(s);
    }).finally(() => encours.delete(s))).get(s);
    return { B, Q, pret: s => prets.has(s), charger: l => Promise.all([...new Set(l)].map(un)) };
  }).catch(e => { banque = null; throw e; }));

  /* ---------- Guide de lecture (/cmfc/guide/) ---------- */
  // renvois.json : la section du guide qui répond à chaque question, construite par outils/cmfc/guide/construire-guide.mjs.
  let renvois = null;
  const chargerRenvois = () => renvois || (renvois = fetch("/cmfc/guide/renvois.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(() => { renvois = null; return { sujets: {}, q: {} }; }));
  function sectionDe(R, id) {
    const su = R.sujets[id.split("-")[1]], x = su && su.sections[R.q[id]];
    return x ? { cle: id.split("-")[1] + "#" + x[0], sujet: su.titre, titre: x[1], lien: `/cmfc/guide/${su.slug}/#${x[0]}` } : null;
  }
  const lireSection = async id => sectionDe(await chargerRenvois(), id);
  // Sections des questions manquées ([[id, nombre d'erreurs]]), les plus manquées d'abord : [{ cle, sujet, titre, lien, n }].
  async function sectionsManquees(l, max = 5) {
    const R = await chargerRenvois(), t = new Map();
    for (const [id, n] of l) { const x = n > 0 && sectionDe(R, id); if (x) { if (!t.has(x.cle)) t.set(x.cle, { ...x, n: 0 }); t.get(x.cle).n += n; } }
    return [...t.values()].sort((a, b) => b.n - a.n).slice(0, max);
  }
  // Selon tout le progrès : une question réussie la dernière fois ne compte plus.
  const sectionsFaibles = (m, max) => sectionsManquees([...Object.entries(m.rep).filter(([, r]) => r.ok < r.n && r.boite < 2).map(([id]) => [id, 1]), ...Object.entries(m.jeux).filter(([id, [n, ok]]) => !m.rep[id] && ok < n).map(([id]) => [id, 1])], max);
  // Liste « À relire » à la fin d'une partie (bloc : un élément avec un titre et une liste).
  async function aRelire(bloc, l) {
    const n = bloc.dataset.n = String(Math.random()); bloc.hidden = true;
    const r = await sectionsManquees(l); if (bloc.dataset.n === n) remplirRelire(bloc, r);
  }
  function remplirRelire(bloc, r) {
    bloc.querySelector("ul").replaceChildren(...r.map(x => { const li = document.createElement("li"), a = document.createElement("a"), s = document.createElement("small"); a.href = x.lien; a.textContent = `${x.sujet} : ${x.titre}`; s.textContent = `${x.n} manquée${x.n > 1 ? "s" : ""}`; li.append(a, s); return li; }));
    bloc.hidden = !r.length;
  }
  // Où en est la lecture : les sujets écrits, dans l'ordre officiel ({ id, titre, min, n, lues, lien vers la première section non lue }), et ce qui vient
  // ensuite : le dernier sujet ouvert s'il n'est pas fini, sinon le suivant dans l'ordre.
  // Part lue d'un sujet, en % : jamais 0 si une section est lue, jamais 100 s'il en reste une.
  const partLue = (lues, n) => !lues ? 0 : lues >= n ? 100 : Math.min(99, Math.max(1, Math.round(100 * lues / n)));
  // Petite barre de lecture (page du guide, page CMFC) : <span class="cm-jauge"><span><i></i></span><b>38 %</b></span>
  function jauge(e, lues, n) {
    const p = partLue(lues, n); if (!e.firstChild) { const t = document.createElement("span"), b = document.createElement("b"); t.append(document.createElement("i")); e.classList.add("cm-jauge"); e.append(t, b); }
    e.style.setProperty("--p", p + "%"); e.classList.toggle("cm-jauge-0", !p); e.classList.toggle("cm-jauge-fin", p === 100); e.lastChild.textContent = p + "\u00a0%"; e.title = `${lues} section${lues > 1 ? "s" : ""} lue${lues > 1 ? "s" : ""} sur ${n}`; return e;
  }
  function lecture(m, R) {
    const sujets = Object.entries(R.sujets).sort(([a], [b]) => a.localeCompare(b)).map(([id, s]) => {
      const dates = s.sections.map(x => m.lus[id + "#" + x[0]] || 0), i = dates.findIndex(d => !(d > 0)), lues = dates.filter(d => d > 0).length;
      return { id, titre: s.titre, min: s.min, son: s.son || 0, n: s.sections.length, lues, vu: Math.max(0, ...dates), page: `/cmfc/guide/${s.slug}/`, lien: `/cmfc/guide/${s.slug}/${lues && i >= 0 ? "#" + s.sections[i][0] : ""}` };
    });
    const k = sujets.reduce((a, x, i) => x.vu > (a < 0 ? 0 : sujets[a].vu) ? i : a, -1), ordre = k < 0 ? sujets : [...sujets.slice(k), ...sujets.slice(0, k)];
    return { sujets, suite: ordre.filter(x => x.lues < x.n), lues: sujets.reduce((a, x) => a + x.lues, 0), total: sujets.reduce((a, x) => a + x.n, 0), finis: sujets.filter(x => x.lues === x.n).length };
  }
  function marquerLu(sujet, ancre, oui) { const m = lire(); m.lus[sujet + "#" + ancre] = oui ? Date.now() : -Date.now(); ecrire(m); pousser(); }

  if (session()) setTimeout(synchroniser, 0);
  window.CmfcSuivi = { CLE, PERMANENTES, DU_JOUR, aujourdhui, plusJours, vide, lire, ecrire, compter, reunir, synchroniser, pousser, classementsOuverts, classement, rang, finDePartie, nomEpreuve, unite,
    victoires, chargerBanque, chargerRenvois, sectionDe, lireSection, sectionsManquees, sectionsFaibles, aRelire, remplirRelire, lecture, partLue, jauge, marquerLu, ecoutes, garderEcoute, derniereEcoute, duelFini, rangerExamens, lienErreur, session, compte: MC, get ouvert() { return ouvert; } };
})();
