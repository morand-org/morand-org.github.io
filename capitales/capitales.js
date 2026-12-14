/* Morand, Géographie (page cachée, /capitales/) : l'accueil range les jeux par catégorie (chaque jour, quiz, cartes, à deux) ; chaque jeu
   s'ouvre sur son propre écran de réglages (mode, durée, réponse, pays), gardés sur l'appareil (« morand-capitales-reglages »).
   Quiz des capitales du monde. Trois modes : pratique libre, contre-la-montre (2, 5 ou 10 min), série sans faute.
   Réponse en choix multiples ou tapée (dès 2 lettres, des propositions : capitales et grandes villes, sans le pays ; en
   toucher une répond). L'illustration du truc mnémotechnique accompagne chaque question ; le texte du truc
   (ce que l'image raconte) vient avec la réponse. Indices à la demande : deux mauvais choix retirés (choix multiples) ou
   première lettre (réponse tapée) ; trois par partie (illimités en pratique libre). Le fait connu s'affiche après la réponse (aux drapeaux, aussi ce que représente le drapeau, sous celui-ci). Après la réponse, chaque mauvais choix indique son pays. Données : /capitales/pays.json (produit par outils/capitales/pays.py).
   Quiz des drapeaux (même moteur, sujet « drapeau ») : un drapeau, quatre pays au choix parmi des drapeaux semblables
   (outils/capitales/drapeaux.mjs), jamais deux drapeaux jumeaux ensemble ; indices : retirer 2 choix, la capitale ; records à part.
   Quiz « Drapeaux et capitales » (sujet « drapcap ») : un drapeau, on nomme la capitale (choix multiples ou réponse tapée). Mauvais
   choix : les leurres imposés (« toujours » : Verchères pour le Canada), 1 ou 2 grandes villes du pays, puis les capitales des pays aux drapeaux semblables (jamais celle d'un drapeau jumeau);
   indices : retirer 2 choix ou première lettre, le pays ; le truc mnémotechnique (et son illustration) vient avec la réponse.
   Quiz « Silhouettes » (sujet « silhouette ») : la forme d'un pays (/capitales/silhouettes.json, outils/capitales/silhouettes.mjs,
   chargé à la première partie), quatre pays au choix, de préférence du même continent et de forme allongée semblable ;
   indices : retirer 2 choix, la capitale. Les pays sans silhouette lisible (poussière d'îles) n'y sont pas.
   Défi du jour : voir plus bas (« Défi du jour »). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  let hasard = Math.random;   // Défi du jour : remplacé par un hasard réglé sur la date (mêmes questions et mêmes choix pour tous)
  const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MODES = { libre: "Pratique libre", chrono: "Contre-la-montre", serie: "Série sans faute", defi: "Défi du jour" };
  const SORTES = { moitie: "Retirer 2 choix", lettre: "Première lettre", capitale: "Capitale", pays: "Pays" };
  const SUJETS = ["capitale", "drapeau", "drapcap", "silhouette"];   // capitale d'un pays nommé ; pays d'un drapeau ; capitale d'un drapeau ; pays d'une forme
  const NOMS_QUIZ = { capitale: "capitales", drapeau: "drapeaux", drapcap: "drapeaux et capitales", silhouette: "silhouettes" };
  const PAR_PAYS = new Set(["drapeau", "silhouette"]);   // quiz où l'on nomme le pays (choix multiples seulement)
  const drap = p => p ? `<img class="cp-mini-drapeau" src="${esc(p.drapeau)}" alt="" width="24" height="18">` : "";
  const parNom = n => PAYS.find(x => x.pays === n);
  const JETONS = 3;   // indices de chaque sorte par partie (contre-la-montre, série sans faute)

  /* ---------- Records (stockage local, facultatif) ---------- */
  const CLE = "morand-capitales-v1";
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || { records: {} }; } catch (e) { return { records: {} }; } };
  // maj et « morand-capitales-ecrit » : pour le compte facultatif (compte/compte.js), qui envoie le progrès à la base après une pause.
  // La pratique n'a pas de record : les anciens totaux de pratique (clé dont le mode est « libre ») sont retirés à l'écriture.
  const sansPratique = m => { for (const k of Object.keys(m.records || {})) { const s = k.split("|"); if (s[0] === "libre" || s[1] === "libre") delete m.records[k]; } return m; };
  const ecrire = m => { sansPratique(m); m.maj = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) { /* navigation privée */ } document.dispatchEvent(new CustomEvent("morand-capitales-ecrit")); };

  /* ---------- Comparaison des réponses tapées ---------- */
  const normaliser = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[ʻ’'`´]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/^(la|le|les|l) /, "").replace(/\bste\b/g, "sainte").replace(/\bst\b/g, "saint");
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const formes = p => [...p.capitales, ...p.aussi].map(normaliser);
  // Capitale (ou autre graphie) de chaque pays : une réponse qui est exactement la capitale d'un autre pays n'est jamais
  // « presque juste » (Kingston pour Kingstown, Praha pour Praia, Panama pour Manama).
  let AILLEURS = null;
  const capitaleAilleurs = (p, r) => {
    if (!AILLEURS) { AILLEURS = new Map(); for (const q of PAYS) for (const f of formes(q)) AILLEURS.set(f, (AILLEURS.get(f) || []).concat(q.pays)); }
    return (AILLEURS.get(r) || []).some(n => n !== p.pays);
  };
  function juger(p, reponse) {
    const r = normaliser(reponse); if (!r) return { ok: false };
    for (const f of formes(p)) if (f === r) return { ok: true, exact: true };
    if (capitaleAilleurs(p, r)) return { ok: false };
    for (const f of formes(p)) { const tol = f.length >= 9 ? 2 : f.length >= 5 ? 1 : 0; if (tol && distance(f, r) <= tol) return { ok: true, exact: false }; }
    return { ok: false };
  }

  /* ---------- Étoiles et maîtrise (stockage local) ----------
     Étoiles : pays choisis à la main, par quiz (capitale, drapeau). Cote de maîtrise 0 à 4 par pays et par quiz (boîtes de
     Leitner) : bonne réponse rapide sans indice +1 ; avec un indice, rien ne bouge ; réponse lente (> LENT) −1 ; erreur ou
     « Passer » → 0. En pratique libre, le tirage est pondéré (cote 0–1 ×3 ; 2 ×2 ; 3–4 ×0,5 ; jamais vu ×1 ; étoile : au moins ×4). */
  const LENT = 8000, RECENTS = 5;
  const memoire = () => {
    const m = lire(); m.etoiles = m.etoiles || {}; m.cotes = m.cotes || {};
    for (const s of SUJETS) { m.etoiles[s] = m.etoiles[s] || []; m.cotes[s] = m.cotes[s] || {}; }
    return m;
  };
  const etoile = (s, n) => memoire().etoiles[s].includes(n);
  function basculerEtoile(s, n) {
    const m = memoire(), l = m.etoiles[s], i = l.indexOf(n);
    if (i < 0) l.push(n); else l.splice(i, 1);
    ecrire(m); return i < 0;
  }
  const cote = (s, n) => memoire().cotes[s][n];
  function noterReponse(s, n, ok, aide, lent) {
    const m = memoire(), c = m.cotes[s][n];
    m.cotes[s][n] = !ok ? 0 : aide ? (c === undefined ? 1 : c) : lent ? Math.max(0, (c === undefined ? 1 : c) - 1) : Math.min(4, (c === undefined ? 1 : c) + 1);
    ecrire(m);
  }
  // Une étoile garde son effet même quand le pays est maîtrisé : au moins ×4.
  const poids = (s, n, m) => { const c = m.cotes[s][n], base = c === undefined ? 1 : c <= 1 ? 3 : c === 2 ? 2 : 0.5; return m.etoiles[s].includes(n) ? 4 * Math.max(1, base) : base; };
  const ETOILES = "__etoiles", FAIBLES = "__faibles", DIFFICILES = "__difficiles";
  const listeSpeciale = v => v === ETOILES || v === FAIBLES;
  // Les 50 plus difficiles : les 50 pays les moins peuplés hors d'Europe, la même liste que le duel peut retirer.
  // Une liste fixe : ses records restent sur l'appareil, comme ceux d'un continent (pas de classement).
  let difficiles = null;
  function lesDifficiles() {
    const pop = p => (p.infos || {}).population || 0;
    if (!difficiles && PAYS.length) difficiles = new Set(PAYS.filter(p => p.continent !== "Europe")
      .sort((a, b) => pop(a) - pop(b) || a.pays.localeCompare(b.pays, "fr")).slice(0, 50).map(p => p.pays));
    return difficiles || new Set();
  }
  function paysDeListe(v, s) {
    const m = memoire();
    if (v === ETOILES) return PAYS.filter(p => m.etoiles[s].includes(p.pays));
    if (v === FAIBLES) return PAYS.filter(p => m.cotes[s][p.pays] !== undefined && m.cotes[s][p.pays] <= 1 && jouable(p, s));
    if (v === DIFFICILES) { const d = lesDifficiles(); return PAYS.filter(p => d.has(p.pays) && jouable(p, s)); }
    return PAYS.filter(p => (!v || p.continent === v) && jouable(p, s));
  }
  // Silhouettes : seulement les pays qui en ont une (chargées à la première partie).
  const jouable = (p, s) => s !== "silhouette" || !FORMES || !!p.forme;
  function chargerFormes() {
    if (FORMES) return Promise.resolve(FORMES);
    return fetch("/capitales/silhouettes.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => { FORMES = d.pays; for (const p of PAYS) p.forme = FORMES[p.pays] || null; return FORMES; });
  }
  const silhouette = f => `<svg class="cp-silhouette" viewBox="-3 -3 ${f.w + 6} ${f.h + 6}" role="img" aria-label="Silhouette du pays à reconnaître"><path d="${esc(f.d)}"/></svg>`;

  /* ---------- État ---------- */
  let PAYS = [], partie = null, chronoId = null, attente = null, jeu = null;
  let FORMES = null;   // silhouettes des pays, chargées à la première partie du quiz Silhouettes
  const totalDe = s => s === "silhouette" && FORMES ? PAYS.filter(p => p.forme).length : PAYS.length;
  const valeurDe = n => ($(`input[name=${n}]:checked`) || {}).value;
  const cleRecord = (mode, r, duree, sujet) => PAR_PAYS.has(sujet) ? [sujet, mode, r.continent || "tous", duree || ""].join("|")
    : sujet === "drapcap" ? ["drapcap", mode, r.reponse, r.continent || "tous", duree || ""].join("|")
    : [mode, r.reponse, r.continent || "tous", duree || ""].join("|");

  fetch("/capitales/pays.json", { cache: "no-cache" }).then(x => { if (!x.ok) throw new Error(x.status); return x.json(); }).then(d => {
    PAYS = d; preparerNoms();
    afficherRecords();
    if (location.hash === "#defi") ouvrirDefi();
    defiAuClassement();
  }).catch(() => { $("#cp-chargement").textContent = "Les pays n'ont pas pu être chargés. Rechargez la page."; });

  /* ---------- Réglages de chaque jeu : son écran à lui, gardés sur l'appareil ---------- */
  const MODES_QUIZ = [["libre", "Pratique"], ["chrono", "Contre-la-montre"], ["serie", "Série"]];
  const AIDE_QUIZ = ["<b>Pratique</b> : sans fin ; les pays à retravailler reviennent plus souvent.", "<b>Contre-la-montre</b> : le plus de bonnes réponses dans le temps choisi.",
    "<b>Série</b> : jusqu'à la première erreur."];
  const JEUX = {
    capitale: { tuile: "capitale", tag: "Capitales", titre: "Quelle est la capitale ?", modes: MODES_QUIZ, aide: AIDE_QUIZ, reponse: true },
    drapeau: { tuile: "drapeaux", tag: "Drapeaux", titre: "Quel est ce pays ?", modes: MODES_QUIZ, aide: AIDE_QUIZ, reponse: false },
    drapcap: { tuile: "drapcap", tag: "Drapeaux et capitales", titre: "Quelle capitale pour ce drapeau ?", modes: MODES_QUIZ, aide: AIDE_QUIZ, reponse: true },
    silhouette: { tuile: "silhouette", tag: "Silhouettes", titre: "Quel pays a cette forme ?", modes: MODES_QUIZ, aide: AIDE_QUIZ, reponse: false },
    defi: { tuile: "defi", tag: "Capitales et drapeaux", titre: "Défi du jour", modes: [], aide: [], reponse: false, defi: true },
    carte: { tuile: "epingle", tag: "Carte · bêta", titre: "Épingle sur la carte", modes: [["libre", "Pratique"], ["jouer", "10 capitales"], ["serie", "Série"]], reponse: false,
      aide: ["<b>Pratique</b> : épinglez des capitales, sans fin.", "<b>10 capitales</b> : plus l'épingle est proche, plus elle rapporte.",
        "<b>Série</b> : touchez le pays de chaque capitale, jusqu'à la première erreur."] },
  };
  const CLE_REGLAGES = "morand-capitales-reglages";
  const lireReglages = () => { try { return JSON.parse(localStorage.getItem(CLE_REGLAGES)) || {}; } catch (e) { return {}; } };
  const reglagesDe = j => Object.assign({ mode: "libre", duree: 120, reponse: "choix", continent: "" }, lireReglages()[j] || {});
  function garderReglages(j, r) { const t = lireReglages(); t[j] = r; try { localStorage.setItem(CLE_REGLAGES, JSON.stringify(t)); } catch (e) { /* navigation privée */ } }
  const pc = (n, sur) => `${Math.min(100, Math.round(n / Math.max(1, sur) * 1000) / 10)}%`;
  // Records d'un quiz pour des réglages : contre-la-montre (de la durée choisie) et série ; la pratique n'en a pas.
  function texteRecords(q, r) {
    const rec = lire().records, d = Number(r.duree) || 120, v = (mode, du) => rec[cleRecord(mode, r, du, q)], c = v("chrono", d), se = v("serie");
    const t = [c !== undefined ? `${d / 60} min : ${c}` : "", se !== undefined ? `série : ${se} de suite` : ""].filter(Boolean);
    return t.length ? "Records · " + t.join(" · ") : "";
  }
  // Accueil : jauge de maîtrise (pays maîtrisés sur 195) et records de chaque quiz, selon ses derniers réglages ; état de la Palette du jour.
  function afficherRecords() {
    if (PAYS.length) {
      const m = memoire();
      for (const s of SUJETS) {
        const maitrise = Object.values(m.cotes[s]).filter(c => c >= 3).length, jauge = $(`[data-jauge=${s}] i`);
        if (jauge) jauge.style.setProperty("--maitrise", pc(maitrise, totalDe(s)));
        const el = $(`[data-record=${s}]`); if (el) el.textContent = texteRecords(s, reglagesDe(s));
      }
    }
    afficherPalette(); afficherDefi();
    if (jeu && !$("#cp-reglage").hidden) majReglage();
  }
  function afficherPalette() {
    const el = $("#cp-palette-etat"); if (!el) return;
    let d = null; try { d = (JSON.parse(localStorage.getItem("morand-palette-v1")) || {}).dernier; } catch (e) { /* rien */ }
    const auj = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date());   // AAAA-MM-JJ, heure de l'Est
    el.textContent = d && d.jour === auj ? (d.gagne ? `Aujourd'hui : trouvé en ${d.essais} essai${d.essais > 1 ? "s" : ""} ✓` : "Aujourd'hui : pas trouvé") : "";
  }
  function remplirPays(j, valeur) {
    const n = {}, base = PAYS.filter(p => jouable(p, j)); for (const p of base) n[p.continent] = (n[p.continent] || 0) + 1;
    const nd = paysDeListe(DIFFICILES, j).length;
    let h = `<option value="">Tous les pays (${base.length || 195})</option>` + Object.keys(n).sort((a, b) => a.localeCompare(b, "fr")).map(c => `<option value="${esc(c)}">${esc(c)} (${n[c]})</option>`).join("")
      + `<option value="${DIFFICILES}">${nd === 50 ? "Les 50 plus difficiles" : `Les plus difficiles (${nd})`}</option>`;
    if (j !== "carte") h += `<option value="${ETOILES}">★ Mes étoiles (${paysDeListe(ETOILES, j).length})</option><option value="${FAIBLES}">À retravailler (${paysDeListe(FAIBLES, j).length})</option>`;
    const sel = $("#cp-continent"); sel.innerHTML = h;
    sel.value = [...sel.options].some(o => o.value === valeur) ? valeur : "";
  }
  const cocher = (n, v) => { const x = $(`input[name=${n}][value="${v}"]`) || $(`input[name=${n}]`); if (x) x.checked = true; };
  $$("[data-jeu]").forEach(b => b.addEventListener("click", () => ouvrirReglages(b.dataset.jeu)));
  document.addEventListener("cp-reglages", e => ouvrirReglages(e.detail));   // « Changer les réglages » à la fin d'une partie sur la carte
  function ouvrirReglages(j) {
    if (!JEUX[j]) return;
    jeu = j; partie = null;
    const J = JEUX[j], r = reglagesDe(j);
    $("#cp-reglage-embleme").innerHTML = ($(`.cp-tuile-${J.tuile} .cp-embleme`) || {}).innerHTML || "";
    $("#cp-reglage-tag").textContent = J.tag; $("#cp-reglage-titre").textContent = J.titre;
    $("#cp-r-mode").innerHTML = "<legend>Mode</legend>" + J.modes.map(([v, t]) => `<label><input type="radio" name="cp-mode" value="${v}"><span>${t}</span></label>`).join("");
    $$("input[name=cp-mode]").forEach(x => x.addEventListener("change", majReglage));
    cocher("cp-mode", r.mode); cocher("cp-duree", r.duree); cocher("cp-reponse", r.reponse);
    $("#cp-modes-aide").innerHTML = J.aide.map(t => `<p>${t}</p>`).join("");
    if (!J.defi) remplirPays(j, r.continent);
    $("#cp-r-reponse").hidden = !J.reponse;
    $("#cp-reglage-message").textContent = "";
    if (j === "silhouette" && !FORMES) chargerFormes().then(() => { if (jeu === "silhouette") { remplirPays(j, $("#cp-continent").value || r.continent); majReglage(); } }).catch(() => {});
    $("#cp-accueil").hidden = true; $("#cp-partie").hidden = true; $("#cp-fin").hidden = true; $("#cp-reglage").hidden = false;
    document.body.classList.add("cp-en-jeu"); window.scrollTo({ top: 0, behavior: "instant" });
    majReglage(); $("#cp-reglage-titre").focus({ preventScroll: true });
  }
  function majReglage() {
    if (!jeu) return;
    const J = JEUX[jeu], mode = valeurDe("cp-mode") || "libre";
    $(".cp-lignes").hidden = !!J.defi;
    if (J.defi) {
      $("#cp-reglage-jauge").hidden = true; $("#cp-reglage-bilan").hidden = true; $("#cp-raz").hidden = true; $("#cp-maitrise-p").hidden = true; $("#cp-reglage-message").textContent = "";
      $("#cp-reglage-record").textContent = `${N_DEFI} questions · un seul essai · seul le temps de réflexion compte`; return;
    }
    const r = { mode, duree: Number(valeurDe("cp-duree")) || 120, reponse: J.reponse ? valeurDe("cp-reponse") || "choix" : "choix", continent: $("#cp-continent").value };
    garderReglages(jeu, r);
    $("#cp-r-duree").hidden = mode !== "chrono";
    $("#cp-reglage-message").textContent = "";
    const carte = jeu === "carte";
    $("#cp-reglage-jauge").hidden = carte;
    if (carte) {
      $("#cp-reglage-record").textContent = window.MorandCarte ? MorandCarte.recordTexte() : "";
      $("#cp-reglage-bilan").hidden = true; $("#cp-raz").hidden = true; $("#cp-maitrise-p").hidden = true; return;
    }
    const m = memoire(), vus = Object.values(m.cotes[jeu]), maitrise = vus.filter(c => c >= 3).length, faibles = vus.filter(c => c <= 1).length, et = m.etoiles[jeu].length;
    $("#cp-reglage-jauge i").style.setProperty("--maitrise", pc(maitrise, totalDe(jeu)));
    $("#cp-reglage-record").textContent = texteRecords(jeu, r);
    const bilan = vus.length || et;
    $("#cp-reglage-bilan").textContent = bilan ? `${maitrise} maîtrisé${maitrise > 1 ? "s" : ""} · ${faibles} à retravailler · ${et} ★` : "";
    $("#cp-reglage-bilan").hidden = !bilan; $("#cp-raz").hidden = !bilan; $("#cp-maitrise-p").hidden = !vus.length;
  }
  // Carte de maîtrise du quiz (carte.js) : chaque pays selon sa cote ; « Retour au quiz » rouvre cet écran.
  $("#cp-maitrise-voir").addEventListener("click", () => {
    if (SUJETS.includes(jeu)) document.dispatchEvent(new CustomEvent("cp-maitrise", { detail: { sujet: jeu, nom: NOMS_QUIZ[jeu], total: totalDe(jeu) } }));
  });
  $$("input[name=cp-duree], input[name=cp-reponse]").forEach(x => x.addEventListener("change", majReglage));
  $("#cp-continent").addEventListener("change", majReglage);
  $("#cp-commencer").addEventListener("click", () => {
    if (!jeu) return;
    if (jeu === "defi") return demarrerDefi();
    majReglage();
    const r = reglagesDe(jeu);
    if (jeu === "carte") { document.dispatchEvent(new CustomEvent("cp-carte-demarrer", { detail: r.mode })); return; }
    const j = jeu, go = () => demarrer(r.mode, r.mode === "chrono" ? r.duree : 0, j, { reponse: r.reponse, continent: r.continent });
    if (j === "silhouette") chargerFormes().then(go, () => { $("#cp-reglage-message").textContent = "Les silhouettes n'ont pas pu être chargées. Réessayez."; });
    else go();
  });
  // Retour à l'accueil (bouton « ‹ Géographie »).
  function versAccueil() {
    partie = null; jeu = null; clearInterval(chronoId); clearTimeout(attente);
    document.body.classList.remove("cp-en-jeu");
    $("#cp-fin").hidden = true; $("#cp-partie").hidden = true; $("#cp-reglage").hidden = true; $("#cp-accueil").hidden = false;
    afficherRecords(); window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------- Démarrer ---------- */
  function demarrer(mode, duree, sujet, reglageJeu, defi) {
    if (!PAYS.length) return;
    const r = Object.assign({}, reglageJeu), liste = defi ? defi.questions.map(q => q.p) : paysDeListe(r.continent, sujet);
    if (!liste.length) { $("#cp-reglage-message").textContent = r.continent === ETOILES ? "Aucune étoile pour ce quiz : touchez ☆ pendant une partie pour en ajouter." : "Rien à retravailler pour ce quiz pour l'instant."; return; }
    $("#cp-reglage-message").textContent = "";
    if (PAR_PAYS.has(sujet)) r.reponse = "choix";   // drapeaux et silhouettes : choix multiples
    partie = { mode, duree, sujet, reglage: r, liste, paquet: defi ? liste : melanger(liste), i: -1, recents: [], debut: 0, bonnes: 0, repondues: 0, serie: 0, erreurs: [],
      jetons: { moitie: JETONS, lettre: JETONS, capitale: JETONS, pays: JETONS }, fin: 0, finie: false, courant: null, revele: {}, repondu: false,
      defi: defi || null, temps: 0, reps: [] };
    $("#cp-accueil").hidden = true; $("#cp-reglage").hidden = true; $("#cp-fin").hidden = true; $("#cp-partie").hidden = false;
    $("#cp-partie").dataset.mode = mode;
    document.body.classList.add("cp-en-jeu");
    $("#cp-choix").hidden = r.reponse !== "choix"; $("#cp-form").hidden = r.reponse !== "tape";
    $("#cp-chrono").hidden = mode !== "chrono" && mode !== "defi";
    $("#cp-chrono").classList.remove("cp-urgent");
    poserSujet(sujet);
    if (mode === "chrono") { partie.fin = Date.now() + duree * 1000; tic(); chronoId = setInterval(tic, 250); }
    if (mode === "defi") { tic(); chronoId = setInterval(tic, 250); }
    suivante();
  }
  // Question, indices offerts et présentation selon le quiz (au Défi du jour, le quiz change à chaque question ; pas d'indice).
  function poserSujet(sujet) {
    const r = partie.reglage, defi = partie.mode === "defi";
    $("[data-indice=lettre]").hidden = defi || r.reponse === "choix";   // en choix multiples, la première lettre donnerait la réponse
    $("[data-indice=moitie]").hidden = defi || r.reponse !== "choix";
    $("[data-indice=capitale]").hidden = defi || !PAR_PAYS.has(sujet);
    $("[data-indice=pays]").hidden = defi || sujet !== "drapcap";
    $(".cp-indices-btns").hidden = defi;
    $("#cp-question").textContent = PAR_PAYS.has(sujet) ? "Quel est ce pays ?" : "Quelle est la capitale de ce pays ?";
    $("#cp-partie").classList.toggle("cp-sujet-drapeau", sujet === "drapeau" || sujet === "drapcap");
    $("#cp-partie").classList.toggle("cp-sujet-silhouette", sujet === "silhouette");
  }
  const minSec = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  function tic() {
    if (!partie) return;
    // Défi du jour : temps de réflexion cumulé (lire la réponse et la fiche ne compte pas).
    if (partie.mode === "defi") { $("#cp-chrono").textContent = minSec(partie.temps + (partie.courant && !partie.repondu && !partie.finie ? Date.now() - partie.debut : 0)); return; }
    if (partie.mode !== "chrono") return;
    const reste = Math.max(0, Math.ceil((partie.fin - Date.now()) / 1000));
    $("#cp-chrono").textContent = `${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, "0")}`;
    $("#cp-chrono").classList.toggle("cp-urgent", reste <= 10);
    if (reste <= 0) terminer();
  }

  /* ---------- Question ---------- */
  function suivante() {
    clearTimeout(attente);
    if (!partie || partie.finie) return;
    partie.i++;
    let p;
    if (partie.mode === "libre") { p = partie.prochain || tirer(); partie.prochain = tirer(); }   // pratique libre : les étoiles et les pays fragiles reviennent plus souvent
    else if (partie.mode === "defi") {
      if (partie.i >= partie.defi.questions.length) return terminer(true);
      const q = partie.defi.questions[partie.i]; p = q.p; partie.sujet = q.sujet; poserSujet(q.sujet);
    } else {
      if (partie.i >= partie.paquet.length) {
        if (partie.mode === "serie") return terminer(true);
        partie.paquet = melanger(partie.liste); partie.i = 0;
      }
      p = partie.paquet[partie.i];
    }
    // Illustration du truc : celle de la question (sans son texte), et celle de la question suivante préchargée.
    const illus = $("#cp-illus"), avec = partie.sujet === "capitale" && !!p.image;
    illus.innerHTML = avec ? `<img class="cp-truc-img" src="${esc(p.image)}" alt="Illustration du truc mnémotechnique (son texte vient avec la réponse)" width="960" height="644" decoding="async">` : "";
    illus.hidden = !avec;
    const apres = partie.mode === "libre" ? partie.prochain : partie.paquet[partie.i + 1];
    if (partie.sujet === "capitale" && apres && apres.image) new Image().src = apres.image;
    partie.courant = p; partie.debut = Date.now(); majEtoile(); partie.revele = {}; partie.repondu = false;
    if (partie.sujet === "silhouette") $("#cp-pays").innerHTML = silhouette(p.forme);
    else if (partie.sujet !== "capitale") $("#cp-pays").innerHTML = `<img class="cp-drapeau" src="${esc(p.drapeau)}" alt="Drapeau à reconnaître" width="320" height="240">`;
    else $("#cp-pays").textContent = p.pays;
    $("#cp-sens").textContent = ""; $("#cp-sens").hidden = true;   // le sens du drapeau ne vient qu'avec la réponse
    $("#cp-indices").innerHTML = "";
    $("#cp-retour").hidden = true;
    majEtat(); majIndices();
    if (partie.mode === "defi") hasard = graine(`defi|${partie.defi.date}|${partie.i}`);
    if (partie.reglage.reponse === "choix") { proposerChoix(p); hasard = Math.random; }
    else { const q = $("#cp-q"); q.value = ""; fermerListe(); q.disabled = false; $("#cp-passer").disabled = false; q.focus({ preventScroll: true }); }
    enHaut();
  }
  // Tirage pondéré, sans reprendre un des derniers pays vus (s'il y a assez de pays).
  function tirer() {
    const s = sujetQuiz(), m = memoire(), recents = new Set(partie.recents);
    const cand = partie.liste.filter(p => !recents.has(p.pays) || partie.liste.length <= RECENTS);
    const w = cand.map(p => poids(s, p.pays, m)), total = w.reduce((a, b) => a + b, 0);
    let x = Math.random() * total, k = 0;
    while (k < cand.length - 1 && (x -= w[k]) > 0) k++;
    const p = cand[k];
    partie.recents.push(p.pays); if (partie.recents.length > Math.min(RECENTS, partie.liste.length - 1)) partie.recents.shift();
    return p;
  }
  const sujetQuiz = () => partie ? partie.sujet : "capitale";
  // Étoile de la question en cours (en haut à droite de la partie).
  function majEtoile() {
    const b = $("#cp-etoile"), on = !!partie && !!partie.courant && etoile(sujetQuiz(), partie.courant.pays);
    b.textContent = on ? "★" : "☆"; b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", on ? "Retirer des étoiles" : "Ajouter aux étoiles (revient plus souvent en pratique)");
    b.classList.toggle("cp-etoile-on", on);
  }
  $("#cp-etoile").addEventListener("click", () => { if (partie && partie.courant) { basculerEtoile(sujetQuiz(), partie.courant.pays); majEtoile(); } });
  // Chaque question commence au même endroit : le haut de la partie, juste sous l'en-tête du site. Sur téléphone, l'en-tête
  // s'efface pendant la partie : tout en haut, la barre « ‹ Géographie » · « Terminer », et la question tient dans l'écran.
  const TELEPHONE = matchMedia("(max-width: 560px)");
  function enHaut() {
    const s = $("#cp-partie");
    window.scrollTo({ top: TELEPHONE.matches ? 0 : Math.max(0, s.getBoundingClientRect().top + window.scrollY - 8), behavior: "instant" });
    ajuster();
  }
  // Téléphone : l'image de la question (illustration, drapeau ou silhouette) prend la place qui reste au-dessus des réponses,
  // sans descendre sous 64 px ; le reste (titre, choix, indices) garde sa taille. Après la réponse, l'image ne bouge plus.
  function ajuster() {
    const s = $("#cp-partie");
    if (partie && partie.repondu) return;
    s.style.removeProperty("--cp-media");
    if (!TELEPHONE.matches || s.hidden || !partie) return;
    const m = s.querySelector("#cp-illus:not([hidden]) .cp-truc-img, #cp-pays .cp-drapeau, #cp-pays .cp-silhouette");
    const trop = s.getBoundingClientRect().bottom + 8 - window.innerHeight;
    if (m && trop > 0) s.style.setProperty("--cp-media", Math.max(64, Math.floor(m.getBoundingClientRect().height - trop)) + "px");
  }
  window.addEventListener("resize", ajuster);
  if (document.fonts) document.fonts.ready.then(ajuster);
  function majEtat() {
    const t = partie.mode === "libre" ? `${partie.bonnes} / ${partie.repondues} réussis`
      : partie.mode === "serie" ? `Série : ${partie.serie} · pays ${partie.i + 1} sur ${partie.paquet.length}`
      : partie.mode === "defi" ? `question ${Math.min(partie.i + 1, partie.paquet.length)} sur ${partie.paquet.length}`
      : `${partie.bonnes} bonne${partie.bonnes > 1 ? "s" : ""} réponse${partie.bonnes > 1 ? "s" : ""}`;
    $("#cp-etat").textContent = `${MODES[partie.mode]} · ${t}`;
  }
  function proposerChoix(p) {
    if (partie.sujet === "drapeau") return choixDrapeau(p);
    if (partie.sujet === "silhouette") return choixSilhouette(p);
    const bon = new Set(formes(p));
    const voisin = c => { const n = normaliser(c); return [...bon].some(f => f === n || f.includes(n) || n.includes(f)); };
    const prendre = l => melanger(l.filter(x => x !== p).map(x => x.capitales[0])).filter((c, k, a) => !voisin(c) && a.indexOf(c) === k);
    // Plus difficile : 1 ou 2 grandes villes du pays qui ne sont pas la capitale (Toronto, Montréal pour le Canada), puis des capitales voisines.
    const villes = melanger((p.villes || []).filter(c => !voisin(c))).slice(0, hasard() < 0.5 ? 1 : 2);
    // Leurres imposés (Verchères pour le Canada) : toujours parmi les choix.
    let leurres = (p.toujours || []).concat(villes);
    // D'après le drapeau : d'abord les capitales des drapeaux semblables (jamais celle d'un drapeau jumeau, impossible à départager).
    if (partie.sujet === "drapcap") {
      const jum = p.jumeaux || [], semblables = (p.semblables || []).filter(n => !jum.includes(n)).slice(0, 6).map(parNom).filter(Boolean);
      leurres = leurres.concat(prendre(semblables).filter(c => !leurres.includes(c))).slice(0, 3);
    }
    const jumelles = new Set((p.jumeaux || []).map(n => (parNom(n) || { capitales: [] }).capitales[0]));
    leurres = leurres.concat(prendre(PAYS.filter(x => x.continent === p.continent)).filter(c => !leurres.includes(c) && !jumelles.has(c)));
    if (leurres.length < 3) leurres = leurres.concat(prendre(PAYS).filter(c => !leurres.includes(c) && !jumelles.has(c)));
    const options = melanger([p.capitales[0], ...leurres.slice(0, 3)]);
    const ou = c => c === p.capitales[0] ? p.pays : (PAYS.find(x => x.capitales[0] === c) || PAYS.find(x => [...(x.villes || []), ...(x.toujours || [])].includes(c)) || {}).pays || "";
    $("#cp-choix").innerHTML = options.map((c, k) => `<button type="button" class="cp-option" data-c="${esc(c)}" data-pays="${esc(ou(c))}"><span class="cp-touche" aria-hidden="true">${k + 1}</span><span class="cp-option-nom">${esc(c)}</span></button>`).join("");
    $$("#cp-choix .cp-option").forEach(b => b.addEventListener("click", () => repondre(b.dataset.c, b)));
  }

  // Drapeaux : la bonne réponse et trois pays aux drapeaux semblables (pris au hasard parmi les plus proches).
  // Jamais un drapeau jumeau (Monaco et Indonésie : impossibles à départager) parmi les choix.
  function choixDrapeau(p) {
    const jum = p.jumeaux || [];
    const leurres = melanger((p.semblables || []).filter(n => !jum.includes(n)).slice(0, 6)).slice(0, 3);
    for (const x of melanger(PAYS)) { if (leurres.length >= 3) break; if (x.pays !== p.pays && !leurres.includes(x.pays) && !jum.includes(x.pays)) leurres.push(x.pays); }
    choixPays(p, leurres);
  }
  // Silhouettes : trois pays du même continent à la forme la plus semblable (allongement), pris au hasard parmi les six plus proches.
  function choixSilhouette(p) {
    const allonge = f => Math.log(f.w / f.h), a = allonge(p.forme), cand = PAYS.filter(x => x !== p && x.forme);
    const proches = cand.filter(x => x.continent === p.continent).sort((u, v) => Math.abs(allonge(u.forme) - a) - Math.abs(allonge(v.forme) - a)).slice(0, 6);
    const leurres = melanger(proches).slice(0, 3).map(x => x.pays);
    for (const x of melanger(cand)) { if (leurres.length >= 3) break; if (!leurres.includes(x.pays)) leurres.push(x.pays); }
    choixPays(p, leurres);
  }
  function choixPays(p, leurres) {
    const options = melanger([p.pays, ...leurres]);
    $("#cp-choix").innerHTML = options.map((c, k) => `<button type="button" class="cp-option" data-c="${esc(c)}" data-pays="${esc(c)}"><span class="cp-touche" aria-hidden="true">${k + 1}</span><span class="cp-option-nom">${esc(c)}</span></button>`).join("");
    $$("#cp-choix .cp-option").forEach(b => b.addEventListener("click", () => repondre(b.dataset.c, b)));
  }
  const estBon = (p, c) => PAR_PAYS.has(partie.sujet) ? c === p.pays : formes(p).includes(normaliser(c));

  /* ---------- Indices ---------- */
  const illimite = () => partie.mode === "libre";
  function majIndices() {
    for (const s of Object.keys(SORTES)) {
      const b = $(`[data-indice=${s}]`), deja = !!partie.revele[s], plus = illimite(s) || partie.jetons[s] > 0;
      b.disabled = deja || !plus || partie.repondu;
      const n = partie.jetons[s];
      $(`[data-reste=${s}]`).textContent = illimite(s) ? "" : n > 1 ? `· ${n} restants` : n === 1 ? "· 1 restant" : "· épuisé";
    }
  }
  function texteIndice(p, s) {
    if (s === "capitale") return p.capitales.join(", ");
    if (s === "pays") return p.pays;
    const c = p.capitales[0], lettres = c.replace(/[^\p{L}]/gu, "").length;
    return `${p.capitales.length > 1 ? "Une des réponses commence" : "Commence"} par « ${c[0].toUpperCase()} » (${lettres} lettres).`;
  }
  $$("[data-indice]").forEach(b => b.addEventListener("click", () => {
    const s = b.dataset.indice; if (!partie || partie.repondu || partie.revele[s]) return;
    if (!illimite(s)) { if (partie.jetons[s] <= 0) return; partie.jetons[s]--; }
    partie.revele[s] = true;
    if (s === "moitie") {   // retirer 2 des 3 mauvais choix, au hasard
      melanger($$("#cp-choix .cp-option").filter(o => !estBon(partie.courant, o.dataset.c))).slice(0, 2)
        .forEach(o => { o.disabled = true; o.classList.add("cp-retire"); o.setAttribute("aria-label", `${o.dataset.c} (retiré)`); });
      majIndices(); return;
    }
    $("#cp-indices").insertAdjacentHTML("beforeend", `<li class="ml-indice"><b>${esc(SORTES[s])} :</b> ${esc(texteIndice(partie.courant, s))}</li>`);
    majIndices();
  }));

  /* ---------- Fiche du pays (après la réponse) ---------- */
  const habitants = (n, an) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("fr-CA", { maximumFractionDigits: n >= 1e8 ? 0 : 1 })} millions`
    : n >= 1e4 ? `${Math.round(n / 1e3).toLocaleString("fr-CA")} 000` : n.toLocaleString("fr-CA")) + ` (${an})`;
  function ficheePays(p) {
    const i = p.infos || {}, dl = $("#cp-fiche");
    const lignes = [["Population", i.population ? habitants(i.population, i.annee) : ""], ["Langues", i.langues], ["Religion", i.religion],
      ["Indépendance", i.independance], ["Reconnu pour", i.reconnu]].filter(([, v]) => v);
    dl.innerHTML = lignes.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    dl.hidden = lignes.length < 2;
  }

  /* ---------- Réponse tapée : propositions dès 2 lettres ----------
     Capitales des 195 pays et grandes villes qui ne sont pas des capitales (les mêmes pièges qu'en choix multiples), sans le
     pays. On cherche au début d'un mot du nom affiché (« pa » : Paris, La Paz…) ; une autre graphie tapée en entier (Kabul,
     London) reste acceptée à la validation. Jusqu'à 8 propositions (la liste défile). Toucher une proposition répond ; au
     clavier, flèches puis Entrée. */
  const cle = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[ʻ’'`´]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  let NOMS = [], propositions = [], actif = -1;
  function preparerNoms() {
    const m = new Map();
    for (const p of PAYS) for (const n of [...p.capitales, ...(p.villes || []), ...(p.toujours || [])]) if (!m.has(cle(n))) m.set(cle(n), { n, f: cle(n) });
    NOMS = [...m.values()];
  }
  const liste = $("#cp-liste"), champ = $("#cp-q");
  function fermerListe() { liste.hidden = true; liste.textContent = ""; propositions = []; actif = -1; champ.setAttribute("aria-expanded", "false"); champ.removeAttribute("aria-activedescendant"); }
  function choisir(i) { const n = propositions[i].n; champ.value = n; fermerListe(); repondre(n); }
  function surligner(i) {
    actif = i;
    [...liste.children].forEach((li, k) => li.setAttribute("aria-selected", k === i ? "true" : "false"));
    if (i >= 0) { champ.setAttribute("aria-activedescendant", `cp-opt-${i}`); liste.children[i].scrollIntoView({ block: "nearest" }); }
  }
  champ.addEventListener("input", () => {
    // Réponse juste, tapée en entier : validée aussitôt, sans Entrée (Entrée sert à donner une réponse fausse ou approximative).
    if (partie && !partie.repondu && !partie.finie && partie.reglage.reponse === "tape" && champ.value.trim()) {
      const j = juger(partie.courant, champ.value);
      if (j.ok && j.exact) { fermerListe(); return repondre(champ.value); }
    }
    const q = cle(champ.value);
    if (q.length < 2 || !partie || partie.repondu) return fermerListe();
    const debut = f => f.startsWith(q), mot = f => (" " + f).includes(" " + q);
    propositions = NOMS.filter(x => mot(x.f))
      .sort((a, b) => (debut(a.f) ? 0 : 1) - (debut(b.f) ? 0 : 1) || a.n.localeCompare(b.n, "fr")).slice(0, 8);
    liste.textContent = "";
    if (!propositions.length) return fermerListe();
    propositions.forEach((x, i) => {
      const li = document.createElement("li"); li.className = "ml-option"; li.id = `cp-opt-${i}`; li.textContent = x.n;
      li.setAttribute("role", "option"); li.setAttribute("aria-selected", "false");
      li.addEventListener("mousedown", ev => { ev.preventDefault(); choisir(i); });
      liste.appendChild(li);
    });
    // Sous le champ (l'illustration reste visible) ; au-dessus seulement si le clavier du téléphone, ouvert, la cacherait.
    const v = window.visualViewport, clavier = !!v && v.height < innerHeight - 120, r = champ.getBoundingClientRect();
    const bas = v ? v.offsetTop + v.height : innerHeight, besoin = Math.min(240, propositions.length * 44 + 12);
    liste.classList.toggle("cp-liste-haut", clavier && bas - r.bottom < besoin && r.top - (v ? v.offsetTop : 0) > besoin);
    liste.hidden = false; champ.setAttribute("aria-expanded", "true"); actif = -1;
  });
  champ.addEventListener("keydown", e => {
    if (liste.hidden) return;
    if (e.key === "ArrowDown") { e.preventDefault(); surligner(Math.min(propositions.length - 1, actif + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); surligner(Math.max(0, actif - 1)); }
    else if (e.key === "Escape") { e.preventDefault(); fermerListe(); }
  });
  champ.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== champ) fermerListe(); }, 150));

  /* ---------- Réponse ---------- */
  $("#cp-form").addEventListener("submit", e => {
    e.preventDefault(); if (!partie || partie.repondu) return;
    if (!$("#cp-liste").hidden && actif >= 0) return choisir(actif);
    if (!$("#cp-q").value.trim()) { $("#cp-q").focus({ preventScroll: true }); return; }   // Entrée sur un champ vide : rien (« Passer » sert à passer)
    repondre($("#cp-q").value);
  });
  $("#cp-passer").addEventListener("click", () => { if (partie && !partie.repondu) repondre(""); });
  function repondre(reponse, bouton) {
    if (!partie || partie.repondu || partie.finie) return;
    const p = partie.courant;
    const j = partie.reglage.reponse === "choix" ? { ok: estBon(p, reponse), exact: true } : juger(p, reponse);
    partie.repondu = true; partie.repondues++;
    if (j.ok) { partie.bonnes++; partie.serie++; } else partie.erreurs.push({ pays: p.pays, capitales: p.capitales, donne: reponse, sujet: partie.sujet });
    if (partie.mode === "defi") {
      partie.temps += Date.now() - partie.debut; partie.reps.push(j.ok ? 1 : 0); tic();
      garderDefi(partie.defi.date, { reps: partie.reps, sec: secondes(partie.temps), fini: false });
    }
    noterReponse(sujetQuiz(), p.pays, j.ok, Object.values(partie.revele).some(Boolean), Date.now() - partie.debut > LENT);
    // Retour visuel.
    if (partie.reglage.reponse === "choix") $$("#cp-choix .cp-option").forEach(b => {
      b.disabled = true; if (estBon(p, b.dataset.c)) b.classList.add("cp-bon"); else if (b === bouton) b.classList.add("cp-faux");
      // Mauvais choix : on dit de quel pays c'est (capitale d'un autre pays, ou grande ville du même pays) ; aux drapeaux, on montre son drapeau.
      if (PAR_PAYS.has(partie.sujet)) { if (!b.classList.contains("cp-bon")) b.querySelector(".cp-option-nom").insertAdjacentHTML("afterbegin", drap(parNom(b.dataset.c))); }
      else if (!b.classList.contains("cp-bon") && b.dataset.pays) b.querySelector(".cp-option-nom").insertAdjacentHTML("beforeend", ` <span class="cp-option-pays">(${partie.sujet === "drapcap" ? drap(parNom(b.dataset.pays)) + " " : ""}${esc(b.dataset.pays)})</span>`);
    });
    else { fermerListe(); $("#cp-q").disabled = true; $("#cp-passer").disabled = true; }
    const bonne = p.capitales.length > 1 ? p.capitales.join(", ") : p.capitales[0];
    $("#cp-verdict").textContent = j.ok ? (j.exact ? "Bonne réponse !" : `Bonne réponse ! (on écrit : ${p.capitales.find(c => distance(normaliser(c), normaliser(reponse)) <= 2) || p.capitales[0]})`) : reponse.trim() ? "Ce n'est pas ça." : "Passé.";
    $("#cp-verdict").className = "cp-verdict " + (j.ok ? "cp-ok" : "cp-non");
    $("#cp-bonne").innerHTML = PAR_PAYS.has(partie.sujet) ? `${drap(p)} <b>${esc(p.pays)}</b> · capitale : ${esc(bonne)}` : `${drap(p)} ${esc(p.pays)} : <b>${esc(bonne)}</b>`;
    $("#cp-note").textContent = p.note; $("#cp-note").hidden = !p.note;
    // Quiz des drapeaux : sous le drapeau, ce qu'il montre et ce qu'il représente, en une phrase. Sur téléphone, le verdict monte
    // du bas de l'écran et couvrirait ce qui est sous l'image : cette phrase, et le truc mnémotechnique, vont dans le verdict.
    const tel = TELEPHONE.matches;
    if (tel) $("#cp-retour").insertBefore($("#cp-sens"), $("#cp-note")); else $("#cp-pays").after($("#cp-sens"));
    if ((partie.sujet === "drapeau" || partie.sujet === "drapcap") && p.sens) { $("#cp-sens").textContent = p.sens; $("#cp-sens").hidden = false; }
    $("#cp-fait").textContent = p.fait;
    // Le texte du truc (ce que l'illustration, déjà affichée, raconte) vient avec la réponse, en légende sous l'image.
    const img = $("#cp-illus img"), truc = `<b>Truc mnémotechnique :</b> ${esc(p.memo)}`, legende = !!img && !tel;
    if (img) img.alt = "";
    if (legende) $("#cp-illus").insertAdjacentHTML("beforeend", `<figcaption class="cp-illus-texte">${truc}</figcaption>`);
    $("#cp-truc").hidden = PAR_PAYS.has(partie.sujet) || legende;
    // D'après le drapeau, l'illustration du truc n'est pas montrée avec la question (elle trahirait le pays) : elle vient avec son texte.
    $("#cp-truc").innerHTML = legende ? "" : (partie.sujet === "drapcap" && p.image ? `<img class="cp-truc-img" src="${esc(p.image)}" alt="" width="960" height="644" decoding="async">` : "") + `<p>${truc}</p>`;
    ficheePays(p);
    $("#cp-retour").hidden = false;
    majEtat(); majIndices();
    if ((partie.mode === "serie" && !j.ok) || (partie.mode === "defi" && partie.i + 1 >= partie.paquet.length)) { $("#cp-suivante").textContent = "Voir le résultat"; $("#cp-suivante").focus({ preventScroll: true }); return; }
    $("#cp-suivante").textContent = "Question suivante";
    if (partie.mode === "chrono") attente = setTimeout(suivante, j.ok ? 700 : 1800);
    else $("#cp-suivante").focus({ preventScroll: true });   // le bouton reste collé au bas de l'écran : pas besoin de défiler
  }
  $("#cp-suivante").addEventListener("click", () => {
    if (!partie) return;
    if (partie.mode === "serie" && partie.erreurs.length) return terminer();
    suivante();
  });

  /* ---------- Clavier ---------- */
  document.addEventListener("keydown", e => {
    if (!partie || partie.finie || $("#cp-partie").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if (partie.repondu && e.key === "Enter") { e.preventDefault(); $("#cp-suivante").click(); return; }
    if (!partie.repondu && partie.reglage.reponse === "choix" && /^[1-4]$/.test(e.key)) { const b = $$("#cp-choix .cp-option")[Number(e.key) - 1]; if (b) b.click(); }
  });

  /* ---------- Défi du jour ----------
     10 questions par jour, les mêmes pour tous (date de l'Est) : capitales, drapeaux, capitales d'après le drapeau et, depuis le
     14 décembre 2026, deux silhouettes, mélangés,
     des pays les plus peuplés (les plus connus) aux moins peuplés ; choix multiples, sans indice ; un seul essai (quitter, ou
     recharger la page, termine le défi). Le temps compté est le temps de réflexion (de la question à la réponse). Résultat gardé
     ici (« morand-defi-v1 ») ; classement du jour avec un compte (épreuve « defi-AAAAMMJJ » : bonnes réponses × 100 000 −
     secondes) ; partage en émojis. */
  const CLE_DEFI = "morand-defi-v1", N_DEFI = 10;
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function dateEst(d = new Date()) { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(d).replace(/-/g, ""); }
  function dateLongue(d) { const j = Number(d.slice(6)); return `${j === 1 ? "1er" : j} ${MOIS[Number(d.slice(4, 6)) - 1]} ${d.slice(0, 4)}`; }
  // Hasard réglé sur un texte (mulberry32 sur un hachage FNV-1a) : le même sur tous les appareils.
  function graine(t) {
    let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  function questionsDuJour(date) {
    const r = graine(`defi|${date}`), avant = hasard; hasard = r;
    const ordre = PAYS.slice().sort((a, b) => ((b.infos || {}).population || 0) - ((a.infos || {}).population || 0) || a.pays.localeCompare(b.pays, "fr"));
    const sujets = melanger(avecSilhouettes(date) ? ["capitale", "capitale", "capitale", "drapeau", "drapeau", "drapeau", "drapcap", "drapcap", "silhouette", "silhouette"]
      : ["capitale", "capitale", "capitale", "capitale", "drapeau", "drapeau", "drapeau", "drapcap", "drapcap", "drapcap"]);
    // Rangs de population où l'on pioche, question par question : de plus en plus difficile.
    const paliers = [[0, 40], [0, 50], [0, 60], [20, 80], [30, 100], [40, 120], [60, 140], [80, 160], [100, 195], [120, 195]];
    const pris = new Set(), q = [];
    paliers.forEach(([a, b], i) => {
      const n = Math.min(b, ordre.length), s = sujets[i]; let p, k = 0;
      do p = ordre[a + Math.floor(r() * (n - a))]; while ((pris.has(p.pays) || (s === "silhouette" && !p.forme)) && ++k < 50);
      pris.add(p.pays); q.push({ p, sujet: s === "silhouette" && !p.forme ? "drapeau" : s });   // (un pays sans silhouette : son drapeau)
    });
    hasard = avant;
    return q;
  }
  // Les silhouettes (chargées avant le tirage) entrent au défi le 14 décembre 2026 : un défi déjà commencé la veille ne change pas.
  const avecSilhouettes = date => date >= "20261214";
  function lireDefis() { try { return JSON.parse(localStorage.getItem(CLE_DEFI)) || {}; } catch (e) { return {}; } }
  function garderDefi(date, v) {
    const d = lireDefis(); d[date] = Object.assign(d[date] || {}, v);
    const garder = new Set(Object.keys(d).sort().slice(-60)); for (const k of Object.keys(d)) if (!garder.has(k)) delete d[k];
    try { localStorage.setItem(CLE_DEFI, JSON.stringify(d)); } catch (e) { /* navigation privée */ }
  }
  // Un défi laissé en cours (page fermée ou rechargée) est terminé tel quel.
  { const d = lireDefis(); if (Object.values(d).some(e => !e.fini)) { for (const e of Object.values(d)) e.fini = true; try { localStorage.setItem(CLE_DEFI, JSON.stringify(d)); } catch (e) { /* rien */ } } }
  /* Série de jours : les jours où le défi a été joué (« jours » du progrès, AAAAMMJJ, les 400 derniers, donc gardés sur le compte
     avec le reste). Elle compte les jours d'affilée jusqu'à aujourd'hui ; tant que le défi du jour n'est pas joué, celle d'hier
     tient (flamme éteinte) jusqu'à minuit, heure de Montréal. */
  const veille = d => new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6) - 1)).toISOString().slice(0, 10).replace(/-/g, "");
  function marquerJours(dates) {
    const m = lire(), j = new Set(m.jours || []), n = j.size;
    for (const d of dates) if (/^\d{8}$/.test(d)) j.add(d);
    if (j.size === n) return;
    m.jours = [...j].sort().slice(-400); ecrire(m);
  }
  marquerJours(Object.keys(lireDefis()));   // les défis joués avant l'arrivée de la série
  function serieJours() {
    const j = new Set(lire().jours || []), auj = dateEst(); let d = j.has(auj) ? auj : veille(auj), n = 0;
    while (j.has(d)) { n++; d = veille(d); }
    return { n, faite: j.has(auj) };
  }
  const FLAMME = '<svg class="cp-flamme" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    + '<path class="cp-flamme-dehors" d="M12 2c.8 3.2-.8 5.1-2.4 6.9C7.8 10.9 6 12.9 6 15.8 6 19.2 8.7 22 12 22s6-2.6 6-6c0-2.7-1.3-4.7-2.7-6.2-.3 1.5-1 2.6-2.1 3.2.4-3.6 0-7.8-1.2-11z"/>'
    + '<path class="cp-flamme-dedans" d="M12.2 13.6c-.2 1.5-1.2 2.3-1.9 3.2-.5.6-.7 1.2-.7 1.9 0 1.3 1.1 2.3 2.4 2.3 1.4 0 2.4-1 2.4-2.4 0-1.3-.6-2.2-1.3-2.9-.2.7-.5 1.1-1 1.4.3-1.2.4-2.3.1-3.5z"/></svg>';
  function afficherSerie(el, vive) {
    if (!el) return;
    const { n, faite } = serieJours();
    el.hidden = !n; if (!n) return;
    el.classList.toggle("cp-serie-a-garder", !faite); el.classList.toggle("cp-serie-vive", !!vive);
    el.innerHTML = `${FLAMME}<span><b>${n}</b> jour${n > 1 ? "s" : ""} de suite</span>` + (faite ? "" : `<span class="cp-lecteur"> : jouez le défi aujourd'hui pour la garder</span>`);
    el.title = faite ? "" : "Jouez le défi aujourd'hui pour garder la série";
  }
  const secondes = ms => Math.min(99999, Math.max(0, Math.round(ms / 1000)));
  const tempsLong = s => s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s` : `${s} s`;
  const bonnesDe = e => (e.reps || []).filter(x => x === 1).length;
  const casesDe = e => Array.from({ length: N_DEFI }, (_, k) => (e.reps || [])[k] === 1 ? "bon" : (e.reps || [])[k] === 0 ? "faux" : "vide");
  function afficherDefi() {
    const el = $("#cp-defi-etat"), b = $("#cp-defi-go"); if (!el) return;
    const e = lireDefis()[dateEst()];
    el.textContent = e ? `Aujourd'hui : ${bonnesDe(e)}/${N_DEFI} · ${tempsLong(e.sec || 0)}` : "";
    afficherSerie($("#cp-defi-serie"));
    b.textContent = e ? "Résultat" : "Jouer";
    b.setAttribute("aria-label", e ? "Voir le résultat du défi du jour" : "Jouer : défi du jour");
  }
  function ouvrirDefi() {
    if (!PAYS.length) return;
    if (lireDefis()[dateEst()]) return resultatDefi();
    ouvrirReglages("defi");
  }
  $("#cp-defi-go").addEventListener("click", ouvrirDefi);
  function demarrerDefi() {
    const date = dateEst();
    if (lireDefis()[date]) return resultatDefi();
    const go = () => {
      if (lireDefis()[date]) return resultatDefi();
      const questions = questionsDuJour(date);
      garderDefi(date, { reps: [], sec: 0, fini: false }); marquerJours([date]);
      demarrer("defi", 0, questions[0].sujet, { reponse: "choix", continent: "" }, { date, questions });
    };
    if (!avecSilhouettes(date)) return go();
    chargerFormes().then(go, () => { $("#cp-reglage-message").textContent = "Le défi n'a pas pu être chargé. Réessayez."; });
  }
  // Résultat d'un défi déjà joué (depuis l'accueil).
  function resultatDefi() {
    const date = dateEst(), e = lireDefis()[date]; if (!e) return;
    jeu = "defi"; partie = null; clearInterval(chronoId);
    $("#cp-accueil").hidden = true; $("#cp-reglage").hidden = true; $("#cp-partie").hidden = true; $("#cp-fin").hidden = false;
    document.body.classList.add("cp-en-jeu"); window.scrollTo({ top: 0, behavior: "instant" });
    $("#cp-fin-titre").textContent = "Défi du jour"; $("#cp-fin-score").textContent = `${bonnesDe(e)} / ${N_DEFI} · ${tempsLong(e.sec || 0)}`;
    $("#cp-fin-record").textContent = ""; $("#cp-fin-classement").hidden = true; $("#cp-erreurs").innerHTML = "";
    $("#cp-rejouer").hidden = true; $("#cp-accueil-btn").hidden = true; $("#cp-defi-fin").hidden = false;
    finDefi(date); $("#cp-fin-titre").focus();
  }
  let defiAffiche = "", demainId = null, envoiDefi = null;
  function finDefi(date) {
    defiAffiche = date;
    const e = lireDefis()[date] || {}, b = bonnesDe(e);
    $("#cp-defi-cases").innerHTML = casesDe(e).map(c => `<span class="cp-case cp-case-${c}"></span>`).join("");
    $("#cp-defi-cases").setAttribute("aria-label", `${b} bonne${b > 1 ? "s" : ""} réponse${b > 1 ? "s" : ""} sur ${N_DEFI}`);
    afficherSerie($("#cp-defi-serie-fin"), true);
    $("#cp-defi-copie").textContent = "";
    clearInterval(demainId);
    const demain = () => {
      if ($("#cp-defi-fin").hidden || $("#cp-fin").hidden) return clearInterval(demainId);
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date()).map(x => [x.type, x.value]));
      const reste = Math.max(60, 86400 - (Number(p.hour) * 3600 + Number(p.minute) * 60 + Number(p.second)));
      $("#cp-defi-demain").textContent = `Prochain défi dans ${Math.floor(reste / 3600)} h ${String(Math.floor(reste % 3600 / 60)).padStart(2, "0")}`;
    };
    demain(); demainId = setInterval(demain, 30000);
    classementDefi(date);
  }
  function texteDefi(date) {
    const e = lireDefis()[date] || {}, cases = casesDe(e).map(c => c === "bon" ? "🟩" : c === "faux" ? "🟥" : "⬜").join("");
    const { n } = serieJours(), serie = date === dateEst() && n >= 2 ? `\n🔥 ${n} jours de suite` : "";
    return `Défi du jour · Morand · ${dateLongue(date)}\n${bonnesDe(e)}/${N_DEFI} · ${tempsLong(e.sec || 0)}\n${cases}${serie}\nhttps://www.morand.org/capitales/#defi`;
  }
  // Partager : la feuille de partage du téléphone, sinon le presse-papiers.
  $("#cp-defi-partager").addEventListener("click", async () => {
    const t = texteDefi(defiAffiche || dateEst()), z = $("#cp-defi-copie");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ text: t }); return; } catch (err) { if (err && err.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(t); z.textContent = "Résultat copié : collez-le dans un message."; }
    catch (err) { z.textContent = t; }
  });
  // Classement du jour (compte facultatif) : le résultat y entre une fois, puis les 10 premiers.
  async function classementDefi(date) {
    const C = window.MorandCompte, z = $("#cp-defi-classement");
    if (!C || !C.disponible) { z.hidden = true; return; }
    z.hidden = false; const e = `defi-${date}`, ol = $("#cp-defi-top");
    $("#cp-defi-voir").href = `/capitales/classement/#${e}`;
    await envoyerDefi(date, true);
    if (defiAffiche !== date) return;
    ol.innerHTML = `<li class="mc-attente">Chargement…</li>`;
    try {
      const l = (await C.lireClassement(e, 10)).slice(0, 10), moi = (C.session() || {}).uid;
      if (defiAffiche !== date) return;
      ol.innerHTML = l.length ? l.map(j => {
        const rang = 1 + l.filter(x => x.s > j.s).length, a = C.affiche(e, j.s), c = j.uid === moi;
        return `<li class="mc-ligne mc-r${rang}${c ? " mc-c-moi" : ""}"><span class="mc-rang">${rang}</span>${C.avatar(j.a, "petit")}`
          + `<span class="mc-nom">${C.esc(j.p || "?")}${c ? " (vous)" : ""}</span><span class="mc-score">${C.esc(a.v)}<small>${C.esc(a.u)}</small></span></li>`;
      }).join("") : `<li class="mc-attente">Personne encore aujourd'hui.</li>`;
    } catch (err) { ol.innerHTML = `<li class="mc-attente">Le classement n'a pas pu être chargé.</li>`; }
  }
  function envoyerDefi(date, afficher) {
    const C = window.MorandCompte, z = $("#cp-defi-envoi"), e = lireDefis()[date];
    if (!C || !C.disponible || !e || !e.fini) return Promise.resolve();
    const dire = (html, texte) => { if (!afficher) return; z.hidden = !html && !texte; if (html) z.innerHTML = html; else z.textContent = texte || ""; };
    const s = C.session();
    if (!s) return Promise.resolve(dire(`<span>Entrez au classement du jour :</span> ${C.boutonGoogle("Se connecter avec Google")}`));
    if (!s.profil || !s.profil.avatar) return Promise.resolve(dire(`<a href="/capitales/compte/">Choisissez un pseudo</a> pour entrer au classement.`));
    if (s.banni) return Promise.resolve(dire("", ""));
    const score = bonnesDe(e) * 100000 - (e.sec || 0);
    if (score <= 0) return Promise.resolve(dire("", "Aucune bonne réponse : pas de classement aujourd'hui."));
    if (envoiDefi) return envoiDefi;
    dire("", "Classement…");
    envoiDefi = C.soumettre(`defi-${date}`, score).then(r => {
      if (r) { garderDefi(date, { envoye: true }); dire("", `${r.rang === 1 ? "1er" : r.rang + "e"} sur ${r.total} au classement du jour.`); }
      else dire("", "Le classement n'a pas pu être joint.");
    }).finally(() => { envoiDefi = null; });
    return envoiDefi;
  }
  // Connexion faite après le défi (ou dans un autre onglet) : le résultat du jour entre au classement.
  function defiAuClassement() {
    const d = dateEst(), e = lireDefis()[d];
    if (!e || !e.fini || e.envoye || (partie && partie.mode === "defi" && !partie.finie)) return;
    if (!$("#cp-defi-fin").hidden && !$("#cp-fin").hidden) classementDefi(d); else envoyerDefi(d, false);
  }
  document.addEventListener("morand-compte", defiAuClassement);

  /* ---------- Fin ---------- */
  $("#cp-terminer").addEventListener("click", () => terminer());
  function terminer(tout) {
    if (!partie || partie.finie) return;
    partie.finie = true; clearInterval(chronoId); clearTimeout(attente);
    const m = lire(), r = partie.reglage, cle = cleRecord(partie.mode, r, partie.duree, partie.sujet), perso = listeSpeciale(r.continent), defi = partie.mode === "defi";
    let titre, score, record = "";
    if (defi) {
      const sec = secondes(partie.temps);
      garderDefi(partie.defi.date, { reps: partie.reps, sec, fini: true });
      titre = "Défi du jour"; score = `${partie.bonnes} / ${partie.paquet.length} · ${tempsLong(sec)}`;
    } else if (partie.mode === "chrono") {
      titre = Date.now() >= partie.fin - 500 ? "Temps écoulé !" : "Partie arrêtée"; score = `${partie.bonnes} bonne${partie.bonnes > 1 ? "s" : ""} réponse${partie.bonnes > 1 ? "s" : ""} sur ${partie.repondues} en ${partie.duree / 60} min`;
      if (m.records[cle] === undefined || partie.bonnes > m.records[cle]) { if (m.records[cle] !== undefined || partie.bonnes) record = "Nouveau record !"; m.records[cle] = partie.bonnes; }
      else record = `Record : ${m.records[cle]}`;
    } else if (partie.mode === "serie") {
      titre = tout ? "Sans faute : tous les pays !" : "Fin de la série"; score = `${partie.serie} ${partie.sujet === "drapeau" ? "drapeau" + (partie.serie > 1 ? "x" : "") : partie.sujet === "silhouette" ? "pays" : "capitale" + (partie.serie > 1 ? "s" : "")} de suite`;
      if (m.records[cle] === undefined || partie.serie > m.records[cle]) { if (partie.serie) record = "Nouveau record !"; m.records[cle] = partie.serie; }
      else record = `Record : ${m.records[cle]}`;
    } else {
      titre = "Fin de la pratique"; score = `${partie.bonnes} réussi${partie.bonnes > 1 ? "s" : ""} sur ${partie.repondues}`;   // pas de record en pratique
    }
    if (perso && !defi) record = "Liste personnelle : pas de record.";
    if (!perso && !defi) ecrire(m);
    $("#cp-partie").hidden = true; $("#cp-fin").hidden = false; window.scrollTo({ top: 0, behavior: "instant" });
    $("#cp-fin-titre").textContent = titre; $("#cp-fin-score").textContent = score; $("#cp-fin-record").textContent = record;
    $("#cp-rejouer").hidden = defi; $("#cp-accueil-btn").hidden = defi; $("#cp-defi-fin").hidden = !defi;
    // Classement (compte facultatif) : contre-la-montre et séries avec tous les pays ; Défi du jour : classement du jour.
    if (defi) { $("#cp-fin-classement").hidden = true; finDefi(partie.defi.date); }
    else if (window.MorandCompte) MorandCompte.finDePartie($("#cp-fin-classement"), perso ? "" : cle, partie.mode === "chrono" ? partie.bonnes : partie.serie);
    const err = partie.erreurs;
    $("#cp-erreurs").innerHTML = err.length ? `<h3>À revoir <small>touchez ☆ pour qu'un pays revienne plus souvent</small></h3><ul>${err.map(x => { const s = x.sujet || sujetQuiz(), on = etoile(s, x.pays);
      return `<li><span><button type="button" class="cp-etoile cp-etoile-mini${on ? " cp-etoile-on" : ""}" data-etoile="${esc(x.pays)}" data-sujet="${esc(s)}" aria-pressed="${on}" aria-label="${on ? "Retirer des étoiles" : "Ajouter aux étoiles"} : ${esc(x.pays)}">${on ? "★" : "☆"}</button>${drap(parNom(x.pays))} ${esc(x.pays)}</span><b>${esc(x.capitales.join(", "))}</b></li>`; }).join("")}</ul>` : "";
    $$("#cp-erreurs [data-etoile]").forEach(b => b.addEventListener("click", () => {
      const on = basculerEtoile(b.dataset.sujet || sujetQuiz(), b.dataset.etoile);
      b.textContent = on ? "★" : "☆"; b.classList.toggle("cp-etoile-on", on); b.setAttribute("aria-pressed", String(on));
    }));
    $("#cp-fin-titre").focus();
  }
  // Bilan : remettre à zéro les étoiles et la maîtrise d'un quiz.
  $("#cp-raz").addEventListener("click", () => {
    const s = jeu; if (!s || !NOMS_QUIZ[s]) return;
    if (!confirm(`Effacer les étoiles et la maîtrise du quiz des ${NOMS_QUIZ[s]} ?`)) return;
    const m = memoire(); m.etoiles[s] = []; m.cotes[s] = {}; ecrire(m); remplirPays(s, $("#cp-continent").value); majReglage();
  });
  $("#cp-rejouer").addEventListener("click", () => partie && demarrer(partie.mode, partie.duree, partie.sujet, partie.reglage));
  // Bouton « ‹ Géographie » en haut de l'écran (réglages, partie, fin) : la partie en cours se termine comme avec « Terminer »
  // (records gardés), puis retour direct à l'accueil.
  $("#cp-vers-accueil").addEventListener("click", () => {
    if ($("#cp-partie").hidden && $("#cp-fin").hidden && $("#cp-reglage").hidden) return;
    if (partie && !partie.finie) terminer();
    versAccueil();
  });
  // Progrès arrivé d'un autre appareil (compte facultatif) : records et jauges à jour.
  document.addEventListener("morand-compte-synchro", () => { if (!$("#cp-accueil").hidden || !$("#cp-reglage").hidden) afficherRecords(); afficherDefi(); });
  // « Changer les réglages » (fin de partie) : l'écran de réglages du même quiz.
  $("#cp-accueil-btn").addEventListener("click", () => { const s = partie ? partie.sujet : jeu; if (s) ouvrirReglages(s); else versAccueil(); });
})();
