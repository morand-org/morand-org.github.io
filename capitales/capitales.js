/* Morand : quiz des capitales du monde (page cachée). Trois modes : pratique libre, contre-la-montre (2, 5 ou 10 min, au choix dans les réglages), série sans faute.
   Réponse en choix multiples ou tapée (dès 2 lettres, des propositions : capitales et grandes villes, sans le pays ; en
   toucher une répond). L'illustration du truc mnémotechnique accompagne chaque question ; le texte du truc
   (ce que l'image raconte) vient avec la réponse. Indices à la demande : deux mauvais choix retirés (choix multiples) ou
   première lettre (réponse tapée) ; trois par partie (illimités en pratique libre). Le fait connu s'affiche après la réponse (aux drapeaux, aussi ce que représente le drapeau, sous celui-ci). Après la réponse, chaque mauvais choix indique son pays. Données : /capitales/pays.json (produit par outils/capitales/pays.py).
   Quiz des drapeaux (même moteur, sujet « drapeau ») : un drapeau, quatre pays au choix parmi des drapeaux semblables
   (outils/capitales/drapeaux.mjs), jamais deux drapeaux jumeaux ensemble ; indices : retirer 2 choix, la capitale ; records à part.
   Quiz « Drapeaux et capitales » (sujet « drapcap ») : un drapeau, on nomme la capitale (choix multiples ou réponse tapée). Mauvais
   choix : les leurres imposés (« toujours » : Verchères pour le Canada), 1 ou 2 grandes villes du pays, puis les capitales des pays aux drapeaux semblables (jamais celle d'un drapeau jumeau);
   indices : retirer 2 choix ou première lettre, le pays ; le truc mnémotechnique (et son illustration) vient avec la réponse. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const MODES = { libre: "Pratique libre", chrono: "Contre-la-montre", serie: "Série sans faute" };
  const SORTES = { moitie: "Retirer 2 choix", lettre: "Première lettre", capitale: "Capitale", pays: "Pays" };
  const SUJETS = ["capitale", "drapeau", "drapcap"];   // capitale d'un pays nommé ; pays d'un drapeau ; capitale d'un drapeau
  const NOMS_QUIZ = { capitale: "capitales", drapeau: "drapeaux", drapcap: "drapeaux et capitales" };
  const drap = p => p ? `<img class="cp-mini-drapeau" src="${esc(p.drapeau)}" alt="" width="24" height="18">` : "";
  const parNom = n => PAYS.find(x => x.pays === n);
  const JETONS = 3;   // indices de chaque sorte par partie (contre-la-montre, série sans faute)

  /* ---------- Records (stockage local, facultatif) ---------- */
  const CLE = "morand-capitales-v1";
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || { records: {} }; } catch (e) { return { records: {} }; } };
  // maj et « morand-capitales-ecrit » : pour le compte facultatif (compte/compte.js), qui envoie le progrès à la base après une pause.
  const ecrire = m => { m.maj = Date.now(); try { localStorage.setItem(CLE, JSON.stringify(m)); } catch (e) { /* navigation privée */ } document.dispatchEvent(new CustomEvent("morand-capitales-ecrit")); };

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
  const ETOILES = "__etoiles", FAIBLES = "__faibles";
  const listeSpeciale = v => v === ETOILES || v === FAIBLES;
  function paysDeListe(v, s) {
    const m = memoire();
    if (v === ETOILES) return PAYS.filter(p => m.etoiles[s].includes(p.pays));
    if (v === FAIBLES) return PAYS.filter(p => m.cotes[s][p.pays] !== undefined && m.cotes[s][p.pays] <= 1);
    return PAYS.filter(p => !v || p.continent === v);
  }

  /* ---------- État ---------- */
  let PAYS = [], partie = null, chronoId = null, attente = null;
  const reglage = () => ({ reponse: ($("input[name=cp-reponse]:checked") || {}).value || "choix", continent: $("#cp-continent").value });
  const cleRecord = (mode, r, duree, sujet) => sujet === "drapeau" ? ["drapeau", mode, r.continent || "tous", duree || ""].join("|")
    : sujet === "drapcap" ? ["drapcap", mode, r.reponse, r.continent || "tous", duree || ""].join("|")
    : [mode, r.reponse, r.continent || "tous", duree || ""].join("|");

  fetch("/capitales/pays.json", { cache: "no-cache" }).then(x => { if (!x.ok) throw new Error(x.status); return x.json(); }).then(d => {
    PAYS = d; preparerNoms();
    const n = {}; for (const p of PAYS) n[p.continent] = (n[p.continent] || 0) + 1;
    $("#cp-continent").innerHTML = `<option value="">Tous les pays (${PAYS.length})</option>` + Object.keys(n).sort((a, b) => a.localeCompare(b, "fr")).map(c => `<option value="${esc(c)}">${esc(c)} (${n[c]})</option>`).join("")
      + `<option value="${ETOILES}"></option><option value="${FAIBLES}"></option>`;
    afficherRecords();
  }).catch(() => { $("#cp-chargement").textContent = "Les pays n'ont pas pu être chargés. Rechargez la page."; });

  function afficherRecords() {
    // Listes personnelles : leurs nombres (capitales · drapeaux) et le bilan de chaque quiz.
    const m = memoire(), nb = (v, s) => paysDeListe(v, s).length;
    const oe = $(`#cp-continent option[value="${ETOILES}"]`), of = $(`#cp-continent option[value="${FAIBLES}"]`);
    const compte = v => SUJETS.map(s => `${NOMS_QUIZ[s]} ${nb(v, s)}`).join(" · ");
    if (oe) oe.textContent = `★ Mes étoiles (${compte(ETOILES)})`;
    if (of) of.textContent = `À retravailler (${compte(FAIBLES)})`;
    for (const s of SUJETS) {
      const el = $(`[data-bilan=${s}]`); if (!el) continue;
      const vus = Object.values(m.cotes[s]), maitrise = vus.filter(c => c >= 3).length, faibles = vus.filter(c => c <= 1).length;
      el.querySelector("span").textContent = vus.length || m.etoiles[s].length ? `${maitrise} maîtrisé${maitrise > 1 ? "s" : ""} · ${faibles} à retravailler · ${m.etoiles[s].length} ★` : "";
      el.hidden = !(vus.length || m.etoiles[s].length);
      // « Remettre à zéro » (en-tête de la carte) seulement s'il y a quelque chose à effacer ; jauge : pays maîtrisés sur 195.
      const raz = $(`[data-raz=${s}]`); if (raz) raz.hidden = el.hidden;
      const jauge = $(`[data-jauge=${s}] i`); if (jauge) jauge.style.setProperty("--maitrise", `${Math.min(100, Math.round(maitrise / PAYS.length * 1000) / 10)}%`);
    }
    // Une ligne par quiz : contre-la-montre (de la durée choisie), série et total de la pratique (selon la réponse et la liste de pays choisies).
    const r = reglage(), rec = lire().records, d = dureeChrono();
    for (const q of SUJETS) {
      const v = (mode, d) => rec[cleRecord(mode, r, d, q)], c = v("chrono", d), se = v("serie"), l = v("libre");
      const t = [c !== undefined ? `${d / 60} min : ${c}` : "", se !== undefined ? `série : ${se} de suite` : "", l ? `pratique : ${l} réussi${l > 1 ? "s" : ""}` : ""].filter(Boolean);
      $(`[data-record=${q}]`).textContent = t.length ? "Records · " + t.join(" · ") : "";
    }
  }
  $("#cp-continent").addEventListener("change", afficherRecords);
  $$("input[name=cp-reponse]").forEach(x => x.addEventListener("change", afficherRecords));
  // Durée du contre-la-montre (2, 5 ou 10 min) : le bouton du milieu de chaque quiz l'affiche et la prend.
  function dureeChrono() { return Number(($("input[name=cp-duree]:checked") || {}).value) || 120; }
  $$("input[name=cp-duree]").forEach(x => x.addEventListener("change", () => {
    const d = dureeChrono();
    $$("[data-mode=chrono]").forEach(b => { b.dataset.duree = d; b.textContent = `${d / 60} min`; });
    afficherRecords();
  }));

  /* ---------- Démarrer ---------- */
  $$("[data-mode]").forEach(b => b.addEventListener("click", () => demarrer(b.dataset.mode, Number(b.dataset.duree) || 0, b.dataset.sujet || "capitale")));
  function demarrer(mode, duree, sujet) {
    if (!PAYS.length) return;
    const r = reglage(), liste = paysDeListe(r.continent, sujet);
    if (!liste.length) { $("#cp-chargement").textContent = r.continent === ETOILES ? "Aucune étoile pour ce quiz : touchez ☆ pendant une partie pour en ajouter." : "Rien à retravailler pour ce quiz pour l'instant."; return; }
    $("#cp-chargement").textContent = "";
    if (sujet === "drapeau") r.reponse = "choix";   // les drapeaux se jouent en choix multiples
    partie = { mode, duree, sujet, reglage: r, liste, paquet: melanger(liste), i: -1, recents: [], debut: 0, bonnes: 0, repondues: 0, serie: 0, erreurs: [],
      jetons: { moitie: JETONS, lettre: JETONS, capitale: JETONS, pays: JETONS }, fin: 0, finie: false, courant: null, revele: {}, repondu: false };
    $("#cp-accueil").hidden = true; $("#cp-fin").hidden = true; $("#cp-partie").hidden = false;
    document.body.classList.add("cp-en-jeu");
    $("#cp-choix").hidden = r.reponse !== "choix"; $("#cp-form").hidden = r.reponse !== "tape";
    $("#cp-chrono").hidden = mode !== "chrono";
    $("[data-indice=lettre]").hidden = r.reponse === "choix";   // en choix multiples, la première lettre donnerait la réponse
    $("[data-indice=moitie]").hidden = r.reponse !== "choix";
    $("[data-indice=capitale]").hidden = sujet !== "drapeau";
    $("[data-indice=pays]").hidden = sujet !== "drapcap";
    $("#cp-question").textContent = sujet === "drapeau" ? "Quel est ce pays ?" : "Quelle est la capitale de ce pays ?";
    $("#cp-partie").classList.toggle("cp-sujet-drapeau", sujet !== "capitale");
    if (mode === "chrono") { partie.fin = Date.now() + duree * 1000; tic(); chronoId = setInterval(tic, 250); }
    suivante();
  }
  function tic() {
    if (!partie || partie.mode !== "chrono") return;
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
    else {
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
    if (partie.sujet !== "capitale") $("#cp-pays").innerHTML = `<img class="cp-drapeau" src="${esc(p.drapeau)}" alt="Drapeau à reconnaître" width="320" height="240">`;
    else $("#cp-pays").textContent = p.pays;
    $("#cp-sens").textContent = ""; $("#cp-sens").hidden = true;   // le sens du drapeau ne vient qu'avec la réponse
    $("#cp-indices").innerHTML = "";
    $("#cp-retour").hidden = true;
    majEtat(); majIndices();
    if (partie.reglage.reponse === "choix") proposerChoix(p);
    else { const q = $("#cp-q"); q.value = ""; fermerListe(); q.disabled = false; $("#cp-valider").disabled = false; $("#cp-passer").disabled = false; q.focus({ preventScroll: true }); }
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
  // Chaque question commence au même endroit : le haut de la partie, juste sous l'en-tête du site.
  function enHaut() { const s = $("#cp-partie"); window.scrollTo({ top: Math.max(0, s.getBoundingClientRect().top + window.scrollY - 8), behavior: "instant" }); }
  function majEtat() {
    const t = partie.mode === "libre" ? `${partie.bonnes} / ${partie.repondues} réussis`
      : partie.mode === "serie" ? `Série : ${partie.serie} · pays ${partie.i + 1} sur ${partie.paquet.length}` : `${partie.bonnes} bonne${partie.bonnes > 1 ? "s" : ""} réponse${partie.bonnes > 1 ? "s" : ""}`;
    $("#cp-etat").textContent = `${MODES[partie.mode]} · ${t}`;
  }
  function proposerChoix(p) {
    if (partie.sujet === "drapeau") return choixDrapeau(p);
    const bon = new Set(formes(p));
    const voisin = c => { const n = normaliser(c); return [...bon].some(f => f === n || f.includes(n) || n.includes(f)); };
    const prendre = l => melanger(l.filter(x => x !== p).map(x => x.capitales[0])).filter((c, k, a) => !voisin(c) && a.indexOf(c) === k);
    // Plus difficile : 1 ou 2 grandes villes du pays qui ne sont pas la capitale (Toronto, Montréal pour le Canada), puis des capitales voisines.
    const villes = melanger((p.villes || []).filter(c => !voisin(c))).slice(0, Math.random() < 0.5 ? 1 : 2);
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
    const options = melanger([p.pays, ...leurres]);
    $("#cp-choix").innerHTML = options.map((c, k) => `<button type="button" class="cp-option" data-c="${esc(c)}" data-pays="${esc(c)}"><span class="cp-touche" aria-hidden="true">${k + 1}</span><span class="cp-option-nom">${esc(c)}</span></button>`).join("");
    $$("#cp-choix .cp-option").forEach(b => b.addEventListener("click", () => repondre(b.dataset.c, b)));
  }
  const estBon = (p, c) => partie.sujet === "drapeau" ? c === p.pays : formes(p).includes(normaliser(c));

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
    if (j.ok) { partie.bonnes++; partie.serie++; } else partie.erreurs.push({ pays: p.pays, capitales: p.capitales, donne: reponse });
    noterReponse(sujetQuiz(), p.pays, j.ok, Object.values(partie.revele).some(Boolean), Date.now() - partie.debut > LENT);
    // Retour visuel.
    if (partie.reglage.reponse === "choix") $$("#cp-choix .cp-option").forEach(b => {
      b.disabled = true; if (estBon(p, b.dataset.c)) b.classList.add("cp-bon"); else if (b === bouton) b.classList.add("cp-faux");
      // Mauvais choix : on dit de quel pays c'est (capitale d'un autre pays, ou grande ville du même pays) ; aux drapeaux, on montre son drapeau.
      if (partie.sujet === "drapeau") { if (!b.classList.contains("cp-bon")) b.querySelector(".cp-option-nom").insertAdjacentHTML("afterbegin", drap(parNom(b.dataset.c))); }
      else if (!b.classList.contains("cp-bon") && b.dataset.pays) b.querySelector(".cp-option-nom").insertAdjacentHTML("beforeend", ` <span class="cp-option-pays">(${partie.sujet === "drapcap" ? drap(parNom(b.dataset.pays)) + " " : ""}${esc(b.dataset.pays)})</span>`);
    });
    else { fermerListe(); $("#cp-q").disabled = true; $("#cp-valider").disabled = true; $("#cp-passer").disabled = true; }
    const bonne = p.capitales.length > 1 ? p.capitales.join(", ") : p.capitales[0];
    $("#cp-verdict").textContent = j.ok ? (j.exact ? "Bonne réponse !" : `Bonne réponse ! (on écrit : ${p.capitales.find(c => distance(normaliser(c), normaliser(reponse)) <= 2) || p.capitales[0]})`) : reponse.trim() ? "Ce n'est pas ça." : "Passé.";
    $("#cp-verdict").className = "cp-verdict " + (j.ok ? "cp-ok" : "cp-non");
    $("#cp-bonne").innerHTML = partie.sujet === "drapeau" ? `${drap(p)} <b>${esc(p.pays)}</b> · capitale : ${esc(bonne)}` : `${drap(p)} ${esc(p.pays)} : <b>${esc(bonne)}</b>`;
    $("#cp-note").textContent = p.note; $("#cp-note").hidden = !p.note;
    // Quiz des drapeaux : sous le drapeau, ce qu'il montre et ce qu'il représente, en une phrase.
    if (partie.sujet !== "capitale" && p.sens) { $("#cp-sens").textContent = p.sens; $("#cp-sens").hidden = false; }
    $("#cp-fait").textContent = p.fait;
    // Le texte du truc (ce que l'illustration, déjà affichée, raconte) vient avec la réponse, en légende sous l'image.
    const img = $("#cp-illus img"), truc = `<b>Truc mnémotechnique :</b> ${esc(p.memo)}`;
    if (img) { img.alt = ""; $("#cp-illus").insertAdjacentHTML("beforeend", `<figcaption class="cp-illus-texte">${truc}</figcaption>`); }
    $("#cp-truc").hidden = partie.sujet === "drapeau" || !!img;
    // D'après le drapeau, l'illustration du truc n'est pas montrée avec la question (elle trahirait le pays) : elle vient avec son texte.
    $("#cp-truc").innerHTML = img ? "" : (partie.sujet === "drapcap" && p.image ? `<img class="cp-truc-img" src="${esc(p.image)}" alt="" width="960" height="644" decoding="async">` : "") + `<p>${truc}</p>`;
    ficheePays(p);
    $("#cp-retour").hidden = false;
    majEtat(); majIndices();
    if (partie.mode === "serie" && !j.ok) { $("#cp-suivante").textContent = "Voir le résultat"; $("#cp-suivante").focus({ preventScroll: true }); return; }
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

  /* ---------- Fin ---------- */
  $("#cp-terminer").addEventListener("click", () => terminer());
  function terminer(tout) {
    if (!partie || partie.finie) return;
    partie.finie = true; clearInterval(chronoId); clearTimeout(attente);
    const m = lire(), r = partie.reglage, cle = cleRecord(partie.mode, r, partie.duree, partie.sujet), perso = listeSpeciale(r.continent);
    let titre, score, record = "";
    if (partie.mode === "chrono") {
      titre = Date.now() >= partie.fin - 500 ? "Temps écoulé !" : "Partie arrêtée"; score = `${partie.bonnes} bonne${partie.bonnes > 1 ? "s" : ""} réponse${partie.bonnes > 1 ? "s" : ""} sur ${partie.repondues} en ${partie.duree / 60} min`;
      if (m.records[cle] === undefined || partie.bonnes > m.records[cle]) { if (m.records[cle] !== undefined || partie.bonnes) record = "Nouveau record !"; m.records[cle] = partie.bonnes; }
      else record = `Record : ${m.records[cle]}`;
    } else if (partie.mode === "serie") {
      titre = tout ? "Sans faute : tous les pays !" : "Fin de la série"; score = `${partie.serie} ${partie.sujet === "drapeau" ? "drapeau" + (partie.serie > 1 ? "x" : "") : "capitale" + (partie.serie > 1 ? "s" : "")} de suite`;
      if (m.records[cle] === undefined || partie.serie > m.records[cle]) { if (partie.serie) record = "Nouveau record !"; m.records[cle] = partie.serie; }
      else record = `Record : ${m.records[cle]}`;
    } else {
      titre = "Fin de la pratique"; score = `${partie.bonnes} réussi${partie.bonnes > 1 ? "s" : ""} sur ${partie.repondues}`;
      m.records[cle] = (m.records[cle] || 0) + partie.bonnes;
    }
    if (perso) record = "Liste personnelle : pas de record.";
    if (!perso) ecrire(m);
    $("#cp-partie").hidden = true; $("#cp-fin").hidden = false; window.scrollTo({ top: 0, behavior: "instant" });
    $("#cp-fin-titre").textContent = titre; $("#cp-fin-score").textContent = score; $("#cp-fin-record").textContent = record;
    // Classement (compte facultatif) : contre-la-montre et séries avec tous les pays.
    if (window.MorandCompte) MorandCompte.finDePartie($("#cp-fin-classement"), perso ? "" : cle, partie.mode === "chrono" ? partie.bonnes : partie.serie);
    const err = partie.erreurs;
    $("#cp-erreurs").innerHTML = err.length ? `<h3>À revoir <small>touchez ☆ pour qu'un pays revienne plus souvent</small></h3><ul>${err.map(x => { const on = etoile(sujetQuiz(), x.pays);
      return `<li><span><button type="button" class="cp-etoile cp-etoile-mini${on ? " cp-etoile-on" : ""}" data-etoile="${esc(x.pays)}" aria-pressed="${on}" aria-label="${on ? "Retirer des étoiles" : "Ajouter aux étoiles"} : ${esc(x.pays)}">${on ? "★" : "☆"}</button>${drap(parNom(x.pays))} ${esc(x.pays)}</span><b>${esc(x.capitales.join(", "))}</b></li>`; }).join("")}</ul>` : "";
    $$("#cp-erreurs [data-etoile]").forEach(b => b.addEventListener("click", () => {
      const on = basculerEtoile(sujetQuiz(), b.dataset.etoile);
      b.textContent = on ? "★" : "☆"; b.classList.toggle("cp-etoile-on", on); b.setAttribute("aria-pressed", String(on));
    }));
    $("#cp-fin-titre").focus();
  }
  // Bilan : remettre à zéro les étoiles et la maîtrise d'un quiz.
  $$("[data-raz]").forEach(b => b.addEventListener("click", () => {
    const s = b.dataset.raz;
    if (!confirm(`Effacer les étoiles et la maîtrise du quiz des ${NOMS_QUIZ[s]} ?`)) return;
    const m = memoire(); m.etoiles[s] = []; m.cotes[s] = {}; ecrire(m); afficherRecords();
  }));
  $("#cp-rejouer").addEventListener("click", () => partie && demarrer(partie.mode, partie.duree, partie.sujet));
  // Bouton « ‹ Capitales » en haut de l'écran pendant une partie : la partie en cours se termine comme avec « Terminer »
  // (records gardés), puis retour direct à l'accueil.
  $("#cp-vers-accueil").addEventListener("click", () => {
    if ($("#cp-partie").hidden && $("#cp-fin").hidden) return;
    if (partie && !partie.finie) terminer();
    $("#cp-accueil-btn").click(); window.scrollTo({ top: 0, behavior: "instant" });
  });
  // Progrès arrivé d'un autre appareil (compte facultatif) : records et jauges à jour.
  document.addEventListener("morand-compte-synchro", () => { if (!$("#cp-accueil").hidden) afficherRecords(); });
  $("#cp-accueil-btn").addEventListener("click", () => { partie = null; document.body.classList.remove("cp-en-jeu"); $("#cp-fin").hidden = true; $("#cp-partie").hidden = true; $("#cp-accueil").hidden = false; afficherRecords(); });
})();
