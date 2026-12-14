/* Morand, Capitales : comptes facultatifs. Connexion Google, pseudo et avatar, progrès gardé d'un appareil à l'autre, classement.
   Aucun script d'une autre entreprise sur le site (README) : tout passe par les API REST, sans bibliothèque.
   Connexion : redirection vers Google (OpenID Connect, réponse « id_token », portée « openid » seulement : le site ne reçoit ni
   nom ni courriel), retour sur /capitales/compte/ (état et nonce vérifiés), puis Firebase Authentication (accounts:signInWithIdp)
   donne un jeton d'une heure et un jeton de renouvellement, gardés dans ce navigateur (localStorage « morand-compte-v1 »).
   Base : la même que le duel (adresse dans /capitales/duel/config.js, règles dans /capitales/duel/regles.json) :
     joueurs/{uid}      { pseudo, cle (pseudo en minuscules), avatar (un des 15 portraits), scores { épreuve : meilleur } }  privé
     pseudos/{cle}      uid (un pseudo appartient à un seul joueur)
     progres/{uid}      { d : le stockage local des Capitales (« morand-capitales-v1 », en JSON), t }               privé
     classement/{épreuve}/{uid}   { s : score, p : pseudo, a : avatar, t }      public ; bornes et hausses seulement (règles)
     admins/{uid}, bannis/{uid}   un admin (ajouté à la main dans la console) retire un joueur du classement ; un banni n'y revient pas
   Invité du duel (sans compte) : à la fin d'un premier duel, un compte anonyme de Firebase (accounts:signUp), gardé dans ce
   navigateur (« morand-compte-invite »), réserve son nom au hasard comme un pseudo : ses victoires et ses points de duel entrent
   au classement sous ce nom, comme ceux d'un compte. Il n'a ni progrès gardé ni autre classement.
   Synchro du progrès : à l'ouverture d'une page (connecté), le plus récent des deux gagne (champ « maj »), sauf les records,
   dont on garde le meilleur ; à la première connexion d'un appareil, on réunit tout (étoiles, maîtrise). Chaque écriture locale
   (événement « morand-capitales-ecrit », envoyé par capitales.js et carte.js) part vers la base après une courte pause.
   Tests : ?emulateur=hôte:port (base) et ?emulateur-auth=hôte:port (faux service d'authentification), gardés pour l'onglet. */
(function () {
  "use strict";
  const CLE = "morand-compte-v1", CLE_INVITE = "morand-compte-invite", CLE_JEU = "morand-capitales-v1", CLE_DUELS = "morand-compte-duels", CLE_OAUTH = "morand-compte-oauth";
  const SV = { ".sv": "timestamp" };

  /* ---------- Avatars : 15 portraits (avatars/{id}.webp, ronds de 240 px) ---------- */
  const PORTRAITS = { exploratrice: "L'exploratrice", erudit: "L'érudit", globetrotteur: "Le globe-trotteur", aviatrice: "L'aviatrice",
    navigateur: "Le navigateur", etudiante: "L'étudiante", guide: "Le guide", conservatrice: "La conservatrice", archeologue: "L'archéologue",
    aventuriere: "L'aventurière", athlete: "L'athlète voyageur", cartographe: "Le cartographe baroudeur", curieux: "L'aventurier curieux",
    explorateur: "L'explorateur des terres", medecin: "Le médecin voyageur" };
  const avatarValide = a => typeof a === "string" && Object.prototype.hasOwnProperty.call(PORTRAITS, a);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // Sans portrait (pas encore choisi) : une boussole dorée.
  const SANS = '<svg viewBox="0 0 24 24" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z"/><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4"/></svg>';
  function avatar(a, taille = "moyen") {
    if (!avatarValide(a)) return `<span class="mc-avatar mc-sans mc-${taille}" aria-hidden="true">${SANS}</span>`;
    return `<img class="mc-avatar mc-${taille}" src="/capitales/compte/avatars/${a}.webp" alt="" width="240" height="240" decoding="async">`;
  }

  /* ---------- Épreuves du classement ---------- */
  const QUIZ = { capitale: "Capitales", drapeau: "Drapeaux", drapcap: "Drapeaux et capitales", silhouette: "Silhouettes", carte: "Épingle sur la carte" };
  const EPREUVES = [];
  for (const q of ["capitale", "drapcap"]) for (const r of ["choix", "tape"]) { for (const d of [120, 300, 600]) EPREUVES.push(`chrono-${q}-${r}-${d}`); EPREUVES.push(`serie-${q}-${r}`); }
  for (const q of ["drapeau", "silhouette"]) for (const d of [120, 300, 600]) EPREUVES.push(`chrono-${q}-${d}`);
  EPREUVES.push("serie-drapeau", "serie-silhouette", "serie-carte", "duel-victoires", "duel-points");
  // Épreuves du jour (une partie par jour) : « palette-AAAAMMJJ » et « defi-AAAAMMJJ » (date de l'Est).
  // Score : (7 − essais) × 100 000 − secondes (Palette) ; bonnes réponses × 100 000 − secondes (Défi du jour).
  const DU_JOUR = /^(palette|defi)-(20\d\d)(\d\d)(\d\d)$/;
  const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function decoderJour(e, s) { const n = Math.ceil(s / 100000), sec = n * 100000 - s; return e.startsWith("palette") ? { essais: 7 - n, sec } : { bonnes: n, sec }; }
  const temps = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}` : s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}` : `${s} s`;
  // Jours récents (épreuves du jour à effacer quand on retire un joueur ou supprime un compte).
  function joursRecents(n = 62) {
    const l = new Set();
    for (let k = -1; k < n; k++) { const c = new Date(Date.now() - k * 864e5).toISOString().slice(0, 10).replace(/-/g, ""); l.add(`palette-${c}`); l.add(`defi-${c}`); }
    return [...l];
  }
  // Clé de record des Capitales (capitales.js : cleRecord ; carte.js : cleSerie) → épreuve du classement (tous les pays seulement).
  function epreuve(k) {
    let m;
    if ((m = /^(chrono|serie)\|(choix|tape)\|tous\|(\d*)$/.exec(k))) return m[1] === "chrono" ? `chrono-capitale-${m[2]}-${m[3]}` : `serie-capitale-${m[2]}`;
    if ((m = /^(drapeau|silhouette)\|(chrono|serie)\|tous\|(\d*)$/.exec(k))) return m[2] === "chrono" ? `chrono-${m[1]}-${m[3]}` : `serie-${m[1]}`;
    if ((m = /^drapcap\|(chrono|serie)\|(choix|tape)\|tous\|(\d*)$/.exec(k))) return m[1] === "chrono" ? `chrono-drapcap-${m[2]}-${m[3]}` : `serie-drapcap-${m[2]}`;
    if (k === "carte-serie|tous") return "serie-carte";
    return null;
  }
  const valide = e => EPREUVES.includes(e) || DU_JOUR.test(e) ? e : null;
  function nomEpreuve(e) {
    const j = DU_JOUR.exec(e);
    if (j) return `${j[1] === "palette" ? "Palette" : "Défi du jour"} · ${Number(j[4]) === 1 ? "1er" : Number(j[4])} ${MOIS[Number(j[3]) - 1]} ${j[2]}`;
    const p = e.split("-");
    if (p[0] === "duel") return p[1] === "victoires" ? "Duels : victoires" : "Duels : points marqués";
    const quiz = QUIZ[p[1]], rep = p[2] === "choix" ? " · choix multiples" : p[2] === "tape" ? " · réponse tapée" : "";
    return p[0] === "chrono" ? `${quiz}${rep} · ${Number(p[p.length - 1]) / 60} min` : `${quiz}${rep} · série`;
  }
  // Score lisible : v (en gros) et u (le reste) ; unite : les deux ensemble.
  function affiche(e, s) {
    if (DU_JOUR.test(e)) {
      const d = decoderJour(e, s);
      return e.startsWith("palette") ? { v: `${d.essais}/6`, u: `essai${d.essais > 1 ? "s" : ""} · ${temps(d.sec)}` } : { v: `${d.bonnes}/10`, u: temps(d.sec) };
    }
    const u = e.startsWith("duel-victoires") ? `victoire${s > 1 ? "s" : ""}` : e.startsWith("duel-points") ? `point${s > 1 ? "s" : ""}`
      : e === "serie-carte" || e === "serie-silhouette" ? "pays de suite" : e.startsWith("serie") ? "de suite" : `bonne${s > 1 ? "s" : ""} réponse${s > 1 ? "s" : ""}`;
    return { v: String(s), u };
  }
  const unite = (e, s) => { const a = affiche(e, s); return DU_JOUR.test(e) ? `${a.v} · ${a.u}` : `${a.v} ${a.u}`; };

  /* ---------- Configuration (et émulateurs pendant les tests) ---------- */
  const enLocal = /^(127\.0\.0\.1|localhost)$/.test(location.hostname), q = new URLSearchParams(location.search);
  try {
    if (enLocal && q.get("emulateur")) sessionStorage.setItem("morand-emu-base", q.get("emulateur"));
    if (enLocal && q.get("emulateur-auth")) sessionStorage.setItem("morand-emu-auth", q.get("emulateur-auth"));
  } catch (e) { /* stockage indisponible */ }
  const lireSs = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const EMU = enLocal ? { base: lireSs("morand-emu-base"), auth: lireSs("morand-emu-auth") } : {};
  const BASE = EMU.base ? "http://" + EMU.base : String(window.DUEL_BASE || "").trim().replace(/\/+$/, "");
  const CLE_API = EMU.auth ? "cle-de-test" : String(window.CAPITALES_CLE || "").trim();
  const GOOGLE = String(window.CAPITALES_GOOGLE || "").trim();
  const IDT = EMU.auth ? `http://${EMU.auth}/identitytoolkit.googleapis.com/v1` : "https://identitytoolkit.googleapis.com/v1";
  const STK = EMU.auth ? `http://${EMU.auth}/securetoken.googleapis.com/v1` : "https://securetoken.googleapis.com/v1";
  const disponible = /^https?:\/\/[a-z0-9.:-]+$/i.test(BASE) && !!CLE_API && (!!GOOGLE || !!EMU.auth);
  const RETOUR = location.origin + "/capitales/compte/";

  /* ---------- Session (ce navigateur) ---------- */
  const lireJson = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const ecrireJson = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
  // Deux sessions possibles : le compte Google et, sans compte, l'invité du duel (événements « morand-compte », « morand-invite »).
  const COMPTE = { cle: CLE, evt: "morand-compte" }, INVITE = { cle: CLE_INVITE, evt: "morand-invite" };
  const lireS = q => lireJson(q.cle, null);
  function poserS(q, s) { ecrireJson(q.cle, s); document.dispatchEvent(new CustomEvent(q.evt)); }
  const session = () => lireS(COMPTE), invite = () => lireS(INVITE);
  function poserSession(s) { poserS(COMPTE, s); }
  const alea = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
  const charge = jwt => { try { return JSON.parse(decodeURIComponent(escape(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return null; } };

  // Jeton d'une heure, renouvelé une minute avant la fin (une seule demande à la fois).
  const enCours = new Map();
  async function jeton(q = COMPTE) {
    const s = lireS(q); if (!s) return null;
    if (s.expire - Date.now() > 60000) return s.jeton;
    if (!enCours.has(q)) enCours.set(q, (async () => {
      const r = await fetch(`${STK}/token?key=${encodeURIComponent(CLE_API)}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: s.renouv }) });
      if (!r.ok) { if (r.status === 400 || r.status === 401 || r.status === 403) poserS(q, null); throw new Error("Session expirée : reconnectez-vous."); }
      const d = await r.json(), n = lireS(q); if (!n) return null;
      n.jeton = d.id_token; n.renouv = d.refresh_token; n.expire = Date.now() + Number(d.expires_in) * 1000; ecrireJson(q.cle, n);
      return n.jeton;
    })().finally(() => { enCours.delete(q); }));
    return enCours.get(q);
  }

  /* ---------- Base : API REST (POST simple + x-http-method-override, comme le duel : pas de requête préalable) ---------- */
  function adresse(chemin, params) {
    const u = new URL(`${BASE}/${chemin ? chemin.split("/").map(encodeURIComponent).join("/") : ""}.json`);
    if (EMU.base) u.searchParams.set("ns", "demo-duel");
    for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
    return u.href;
  }
  async function base(methode, chemin, corps, { params = {}, anonyme = false, garder = false, qui = COMPTE } = {}) {
    const p = { ...params };
    if (!anonyme) { const t = await jeton(qui); if (t) p.auth = t; }
    const r = methode === "GET" ? await fetch(adresse(chemin, p), { cache: "no-store" })
      : await fetch(adresse(chemin, { ...p, "x-http-method-override": methode }), { method: "POST", body: JSON.stringify(corps === undefined ? null : corps), cache: "no-store", keepalive: garder });
    if (!r.ok) { const e = new Error(r.status === 401 || r.status === 403 ? "refusé" : "réseau " + r.status); e.status = r.status; throw e; }
    return r.json();
  }

  /* ---------- Connexion ---------- */
  function connecter(retour) {
    if (!disponible) return;
    const etat = alea(), nonce = alea();
    try { sessionStorage.setItem(CLE_OAUTH, JSON.stringify({ etat, nonce, retour: retour || location.pathname })); } catch (e) { /* rien */ }
    if (EMU.auth) {   // tests : pas de Google ; le faux service accepte un jeton JSON non signé
      const sub = lireSs("morand-emu-sub") || "test-" + alea().slice(0, 8);
      location.assign(RETOUR + "#" + new URLSearchParams({ id_token: JSON.stringify({ sub }), state: etat }));
      return;
    }
    location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: GOOGLE, redirect_uri: RETOUR,
      response_type: "id_token", scope: "openid", nonce, state: etat, prompt: "select_account" }));
  }
  // Retour de Google sur /capitales/compte/ : null s'il n'y a rien à traiter, sinon { retour, nouveau }.
  async function retourGoogle() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (!h.has("id_token") && !h.has("error")) return null;
    history.replaceState(null, "", location.pathname + location.search);
    let att = null; try { att = JSON.parse(sessionStorage.getItem(CLE_OAUTH)); sessionStorage.removeItem(CLE_OAUTH); } catch (e) { /* rien */ }
    if (h.get("error")) throw new Error(h.get("error") === "access_denied" ? "Connexion annulée." : "Google n'a pas pu vous connecter. Réessayez.");
    if (!att || h.get("state") !== att.etat) throw new Error("Ce lien de connexion a expiré : recommencez.");
    const idt = h.get("id_token");
    if (!EMU.auth) {
      const c = charge(idt);
      if (!c || c.nonce !== att.nonce || c.aud !== GOOGLE || c.exp * 1000 < Date.now()) throw new Error("La réponse de Google n'est pas valide : recommencez.");
    }
    const r = await fetch(`${IDT}/accounts:signInWithIdp?key=${encodeURIComponent(CLE_API)}`, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ postBody: new URLSearchParams({ id_token: idt, providerId: "google.com" }).toString(), requestUri: RETOUR, returnSecureToken: true }) });
    if (!r.ok) throw new Error(`La connexion a échoué (${r.status}). Réessayez.`);
    const d = await r.json();
    poserSession({ uid: d.localId, jeton: d.idToken, renouv: d.refreshToken, expire: Date.now() + Number(d.expiresIn) * 1000, profil: null });
    await chargerProfil();
    await synchroniser(true);
    await rattraper();
    return { retour: att.retour, nouveau: !(session() || {}).profil };
  }
  function deconnecter() {
    const m = lireJson(CLE_JEU, null); if (m) { delete m.synchro; ecrireJson(CLE_JEU, m); }   // la prochaine connexion réunira tout
    ecrireJson(CLE_DUELS, null); poserSession(null);
  }

  /* ---------- Profil : pseudo (unique) et avatar ---------- */
  const PSEUDO = /^[0-9A-Za-zÀ-ÖØ-öø-ÿ _-]{3,16}$/;
  async function chargerProfil() {
    const s = session(); if (!s) return null;
    const [p, adm, ban] = await Promise.all([base("GET", "joueurs/" + s.uid), base("GET", "admins/" + s.uid).catch(() => null), base("GET", "bannis/" + s.uid).catch(() => null)]);
    const n = session(); if (!n) return null;
    n.profil = p && p.pseudo ? { pseudo: p.pseudo, avatar: avatarValide(p.avatar) ? p.avatar : null, scores: p.scores || {} } : null;
    n.admin = adm === true; n.banni = ban === true; poserSession(n);
    return n.profil;
  }
  const erreur = (code, texte) => Object.assign(new Error(texte), { code });
  async function enregistrerProfil(pseudo, av, qui = COMPTE) {
    const s = lireS(qui); if (!s) throw erreur("session", "Connectez-vous d'abord.");
    pseudo = String(pseudo || "").trim().replace(/\s+/g, " ");
    if (!PSEUDO.test(pseudo)) throw erreur("invalide", "Pseudo : 3 à 16 caractères (lettres, chiffres, espace, trait d'union ou _).");
    if (!avatarValide(av)) throw erreur("portrait", "Choisissez un portrait.");
    const cle = pseudo.toLowerCase(), ancien = s.profil, nouveau = !ancien;
    let pris;
    try { pris = await base("GET", "pseudos/" + cle, undefined, { qui }); } catch (e) { throw erreur("reseau", "Pas de réseau : réessayez."); }
    if (pris && pris !== s.uid) throw erreur("pris", "Ce pseudo est déjà pris : choisissez-en un autre.");
    const maj = { [`pseudos/${cle}`]: s.uid, [`joueurs/${s.uid}/pseudo`]: pseudo, [`joueurs/${s.uid}/cle`]: cle, [`joueurs/${s.uid}/avatar`]: av };
    if (ancien && ancien.pseudo.toLowerCase() !== cle) maj[`pseudos/${ancien.pseudo.toLowerCase()}`] = null;
    try { await base("PATCH", "", maj, { qui }); } catch (e) { throw e.status ? erreur("refus", "Ce pseudo n'a pas pu être enregistré : essayez-en un autre.") : erreur("reseau", "Pas de réseau : réessayez."); }
    const n = lireS(qui); n.profil = { pseudo, avatar: av, scores: (ancien && ancien.scores) || {} }; poserS(qui, n);
    // Le classement garde pseudo et avatar avec chaque score : on les met à jour (une épreuve à la fois ; un score retiré reste retiré).
    if (!nouveau && !n.banni) await Promise.all(Object.keys(n.profil.scores).filter(valide).map(e => base("PATCH", `classement/${e}/${s.uid}`, { p: pseudo, a: av }, { qui }).catch(() => null)));
    if (nouveau && qui === COMPTE) await rattraper();
    return n.profil;
  }
  /* Invité du duel : compte anonyme de Firebase, ouvert une fois dans ce navigateur, et son nom au hasard réservé comme un pseudo
     (déjà pris : un autre, tiré par autreNom). Renvoie la session de l'invité avec son profil, ou null (connexion anonyme pas
     activée dans Firebase, réseau). */
  async function assurerInvite({ nom, av, autreNom } = {}) {
    if (!disponible || (EMU.base && !EMU.auth)) return null;   // tests : une base d'essai sans faux service d'authentification n'appelle jamais Google
    let g = invite();
    if (g && g.profil && g.profil.avatar) return g;
    if (!g) {
      const r = await fetch(`${IDT}/accounts:signUp?key=${encodeURIComponent(CLE_API)}`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ returnSecureToken: true }) });
      if (!r.ok) return null;
      const d = await r.json();
      poserS(INVITE, { uid: d.localId, jeton: d.idToken, renouv: d.refreshToken, expire: Date.now() + Number(d.expiresIn) * 1000, profil: null });
    }
    const ids = Object.keys(PORTRAITS);
    if (!avatarValide(av)) av = ids[Math.floor(Math.random() * ids.length)];
    for (let i = 0, essai = nom; i < 6; i++, essai = typeof autreNom === "function" ? autreNom() : "") {
      try { await enregistrerProfil(essai, av, INVITE); return invite(); }
      catch (e) { if (!["invalide", "pris", "refus"].includes(e.code)) return null; }
    }
    return null;
  }
  // Invité : un autre nom (et portrait), que ses lignes du classement suivent.
  const renommerInvite = (pseudo, av) => enregistrerProfil(pseudo, av, INVITE);

  /* ---------- Classement ---------- */
  async function lireClassement(e, n = 50) {
    const d = await base("GET", "classement/" + e, undefined, { anonyme: true, params: { orderBy: '"s"', limitToLast: String(n) } });
    return Object.entries(d || {}).map(([uid, x]) => ({ uid, ...x })).sort((a, b) => b.s - a.s || (a.t || 0) - (b.t || 0));
  }
  // Rang (ex æquo compris) et nombre de joueurs pour un score.
  async function rang(e, score) {
    const [devant, tous] = await Promise.all([
      base("GET", "classement/" + e, undefined, { anonyme: true, params: { orderBy: '"s"', startAt: String(score + 1) } }),
      base("GET", "classement/" + e, undefined, { anonyme: true, params: { shallow: "true" } })]);
    return { rang: Object.keys(devant || {}).length + 1, total: Object.keys(tous || {}).length };
  }
  // Envoie un score, gardé seulement s'il bat le meilleur ; renvoie le meilleur (ou null : pas connecté, pas de pseudo, retiré, refus).
  async function envoyer(e, score) {
    const s = session(); if (!disponible || !s || !s.profil || !s.profil.avatar || s.banni || !valide(e) || !(score > 0)) return null;
    const actuel = await base("GET", `classement/${e}/${s.uid}`);
    let meilleur = actuel ? actuel.s : 0;
    if (score > meilleur) {
      await base("PATCH", "", { [`classement/${e}/${s.uid}`]: { s: score, p: s.profil.pseudo, a: s.profil.avatar, t: SV }, [`joueurs/${s.uid}/scores/${e}`]: score });
      meilleur = score;
    }
    const n = session(); if (n && n.profil && n.profil.scores[e] !== meilleur) { n.profil.scores[e] = meilleur; poserSession(n); }
    return meilleur;
  }
  // Fin de partie : envoie le score, puis donne le rang du meilleur score du joueur.
  async function soumettre(e, score) {
    try {
      const meilleur = await envoyer(e, score);
      return meilleur ? { ...(await rang(e, meilleur)), meilleur, epreuve: e } : null;
    } catch (err) { return null; }
  }
  // Records de cet appareil (tous les pays) plus hauts que ceux du classement : faits sans être connecté, ou hors ligne.
  async function rattraper() {
    const s = session(); if (!s || !s.profil || s.banni) return;
    const meilleurs = {};
    for (const [k, v] of Object.entries(lireJson(CLE_JEU, {}).records || {})) { const e = epreuve(k); if (e && typeof v === "number" && v > 0) meilleurs[e] = Math.max(meilleurs[e] || 0, v); }
    for (const [e, v] of Object.entries(meilleurs)) if (v > (s.profil.scores[e] || 0)) await envoyer(e, v).catch(() => null);
  }
  // Ligne « classement » sous le score de fin d'une partie des Capitales (el : un élément vide, caché au départ).
  async function finDePartie(el, cleRecord, score) {
    if (!el) return;
    el.hidden = true; el.textContent = "";
    const e = epreuve(cleRecord), s = session();
    if (!disponible || !e) return;
    el.hidden = false;
    const lien = `<a href="/capitales/classement/#${e}">Voir le classement</a>`;
    if (!s) { el.innerHTML = `<span>Entrez au classement :</span> ${boutonGoogle("Se connecter avec Google")}`; return; }
    if (!s.profil || !s.profil.avatar) { el.innerHTML = `<a href="/capitales/compte/">Choisissez un pseudo</a> pour entrer au classement.`; return; }
    if (s.banni) { el.innerHTML = lien; return; }
    el.textContent = "Classement…";
    const r = await soumettre(e, score);
    if (!r) { el.innerHTML = `Le classement n'a pas pu être joint. ${lien}`; return; }
    const place = `<b>${r.rang === 1 ? "1<sup>er</sup>" : r.rang + "<sup>e</sup>"}</b> sur ${r.total}`;
    el.innerHTML = (score >= r.meilleur ? `${place} au classement · ` : `Votre meilleur (${r.meilleur}) : ${place} au classement · `) + lien;
  }
  /* Fin d'un duel (une seule fois par partie, même après un rechargement) : +1 victoire si gagné, points marqués ajoutés.
     Le résultat attend sur l'appareil (« morand-compte-duels-attente », par compte) jusqu'à ce que la base l'accepte : elle prend
     au plus +1 victoire et +300 points par envoi (+600 dans les règles récentes), un envoi toutes les 20 s par classement.
     Victoire et points partent séparément : des points refusés ne font plus perdre la victoire. Le reste repart 21 s plus tard
     (page ouverte) ou à la prochaine visite. */
  const CLE_ATTENTE = "morand-compte-duels-attente", PAS_POINTS = 300, ECART_DUELS = 21000;
  async function duel({ id, victoire, points, invite: inv }) {
    if (!disponible || !id) return;
    const vus = lireJson(CLE_DUELS, []); if (vus.includes(id)) return;
    ecrireJson(CLE_DUELS, vus.concat(id).slice(-40));
    let s = session();
    if (!s && inv) s = await assurerInvite(inv).catch(() => null);   // sans compte : l'invité du duel, sous son nom au hasard
    if (!s || !s.profil) return;
    const f = lireJson(CLE_ATTENTE, {}), a = f[s.uid] || { v: 0, p: 0 };
    a.v = (a.v || 0) + (victoire ? 1 : 0); a.p = (a.p || 0) + Math.max(0, Math.min(600, Math.round(Number(points) || 0)));
    if (a.v || a.p) { f[s.uid] = a; ecrireJson(CLE_ATTENTE, f); }
    return envoyerDuels();
  }
  let envoiDuels = null, relanceDuels = null, echecsDuels = 0;
  function envoyerDuels() {
    if (envoiDuels) return envoiDuels;
    clearTimeout(relanceDuels);
    envoiDuels = (async () => {
      if (!disponible) return;
      let avance = false, reste = false;
      for (const qui of [COMPTE, INVITE]) {   // le compte, puis l'invité du duel (un résultat attend sous l'identifiant qui l'a gagné)
        const s = lireS(qui); if (!s || !s.profil || !s.profil.avatar || s.banni) continue;
        const a = lireJson(CLE_ATTENTE, {})[s.uid]; if (!a || !(a.v > 0 || a.p > 0)) continue;
        for (const [e, pas] of [["duel-victoires", Math.min(1, a.v || 0)], ["duel-points", Math.min(PAS_POINTS, a.p || 0)]]) {
          if (!(pas > 0)) continue;
          try {
            const x = await base("GET", `classement/${e}/${s.uid}`, undefined, { qui }), total = (x ? x.s : 0) + pas;
            await base("PATCH", "", { [`classement/${e}/${s.uid}`]: { s: total, p: s.profil.pseudo, a: s.profil.avatar, t: SV }, [`joueurs/${s.uid}/scores/${e}`]: total }, { qui });
            const f = lireJson(CLE_ATTENTE, {}), b = f[s.uid] || { v: 0, p: 0 };
            if (e === "duel-victoires") b.v = Math.max(0, (b.v || 0) - pas); else b.p = Math.max(0, (b.p || 0) - pas);
            if (b.v || b.p) f[s.uid] = b; else delete f[s.uid];
            ecrireJson(CLE_ATTENTE, f);
            const n = lireS(qui); if (n && n.uid === s.uid && n.profil) { n.profil.scores = { ...(n.profil.scores || {}), [e]: total }; poserS(qui, n); }
            avance = true;
          } catch (err) { /* trop tôt (20 s), règles ou réseau : on réessaiera */ }
        }
        const r = lireJson(CLE_ATTENTE, {})[s.uid]; if (r && (r.v > 0 || r.p > 0)) reste = true;
      }
      echecsDuels = avance ? 0 : echecsDuels + 1;
      if (reste && echecsDuels < 20) relanceDuels = setTimeout(envoyerDuels, ECART_DUELS);
    })().finally(() => { envoiDuels = null; });
    return envoiDuels;
  }
  // Admin : retire un joueur de tout le classement et l'empêche d'y revenir.
  async function retirer(uid) {
    const maj = { [`bannis/${uid}`]: true };
    for (const e of EPREUVES.concat(joursRecents())) maj[`classement/${e}/${uid}`] = null;
    await base("PATCH", "", maj);
  }

  /* ---------- Progrès : stockage local des Capitales ↔ base ---------- */
  function fusionner(ici, loin, toutReunir) {
    const recent = (loin.maj || 0) > (ici.maj || 0) ? loin : ici, autre = recent === loin ? ici : loin;
    const m = JSON.parse(JSON.stringify(recent));
    m.records = { ...(m.records || {}) };
    for (const [k, v] of Object.entries(autre.records || {})) if (typeof v === "number" && !(m.records[k] >= v)) m.records[k] = v;
    for (const k of Object.keys(m.records)) { const s = k.split("|"); if (s[0] === "libre" || s[1] === "libre") delete m.records[k]; }   // la pratique n'a pas de record
    if (toutReunir) {
      m.etoiles = m.etoiles || {}; m.cotes = m.cotes || {};
      for (const [s, l] of Object.entries(autre.etoiles || {})) m.etoiles[s] = [...new Set([...(m.etoiles[s] || []), ...l])];
      for (const [s, c] of Object.entries(autre.cotes || {})) m.cotes[s] = { ...c, ...(m.cotes[s] || {}) };
    }
    // Jours du défi joués (série de jours) : ceux des deux côtés.
    m.jours = [...new Set([...(ici.jours || []), ...(loin.jours || [])].filter(d => /^\d{8}$/.test(d)))].sort().slice(-400);
    m.maj = Math.max(ici.maj || 0, loin.maj || 0);
    return m;
  }
  let synchroFaite = false;
  async function synchroniser(premiere) {
    const s = session(); if (!disponible || !s) return;
    try {
      const loin = await base("GET", "progres/" + s.uid), ici = lireJson(CLE_JEU, { records: {} });
      let m = ici;
      if (loin && loin.d) { try { m = fusionner(ici, JSON.parse(loin.d), premiere || !ici.synchro); } catch (e) { m = ici; } }
      m.synchro = true;
      ecrireJson(CLE_JEU, m);
      if (!loin || loin.d !== JSON.stringify(m)) await envoyerProgres(m);
      synchroFaite = true;
      document.dispatchEvent(new CustomEvent("morand-compte-synchro"));
    } catch (e) { /* hors ligne : on réessaiera à la prochaine page */ }
  }
  const envoyerProgres = (m, garder) => { const s = session(); return s ? base("PUT", "progres/" + s.uid, { d: JSON.stringify(m), t: SV }, { garder }) : null; };
  let minuterie = null;
  document.addEventListener("morand-capitales-ecrit", () => {
    if (!disponible || !session()) return;
    clearTimeout(minuterie);
    minuterie = setTimeout(() => { minuterie = null; const m = lireJson(CLE_JEU, null); if (m) { m.synchro = true; ecrireJson(CLE_JEU, m); envoyerProgres(m).catch(() => {}); } }, 1200);
  });
  addEventListener("pagehide", () => {
    if (!minuterie) return;
    clearTimeout(minuterie); minuterie = null;
    const m = lireJson(CLE_JEU, null); if (m && session() && session().expire > Date.now()) envoyerProgres(m, true).catch(() => {});
  });

  /* ---------- Suppression du compte ---------- */
  async function supprimer() {
    const s = session(); if (!s) return;
    const maj = { [`joueurs/${s.uid}`]: null, [`progres/${s.uid}`]: null };
    if (s.profil) maj[`pseudos/${s.profil.pseudo.toLowerCase()}`] = null;
    const loin = await base("GET", `joueurs/${s.uid}/scores`).catch(() => null);
    for (const e of new Set(EPREUVES.concat(joursRecents(), Object.keys(loin || {}), Object.keys((s.profil && s.profil.scores) || {})))) if (valide(e)) maj[`classement/${e}/${s.uid}`] = null;
    await base("PATCH", "", maj);
    const t = await jeton();
    const r = await fetch(`${IDT}/accounts:delete?key=${encodeURIComponent(CLE_API)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: t }) });
    if (!r.ok) throw new Error(`Vos données sont effacées, mais le compte n'a pas pu être fermé (${r.status}). Réessayez.`);
    const f = lireJson(CLE_ATTENTE, {}); delete f[s.uid]; ecrireJson(CLE_ATTENTE, f);   // résultats de duel en attente : oubliés
    deconnecter();
  }

  /* ---------- Pastille de compte (accueil, classement) : [data-compte-pastille] ---------- */
  const LOGO_G = '<svg class="mc-g" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const boutonGoogle = (texte = "Se connecter avec Google") => `<button type="button" class="mc-google" data-compte="connecter">${LOGO_G}<span>${texte}</span></button>`;
  function pastilles() {
    const s = session();
    for (const z of document.querySelectorAll("[data-compte-zone]")) z.hidden = !disponible;
    for (const el of document.querySelectorAll("[data-compte-pastille]")) {
      el.hidden = !disponible;
      if (!disponible) continue;
      el.innerHTML = !s ? `${boutonGoogle("Se connecter")}<span class="mc-facultatif">facultatif · pour le classement</span>`
        : s.profil ? `<a class="mc-moi" href="/capitales/compte/">${avatar(s.profil.avatar, "petit")}<span>${esc(s.profil.pseudo)}</span></a>`
        : `<a class="mc-moi" href="/capitales/compte/">${avatar(null, "petit")}<span>Choisir un pseudo</span></a>`;
    }
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-compte=connecter]"); if (b) { e.preventDefault(); connecter(); } });
  document.addEventListener("morand-compte", pastilles);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pastilles); else pastilles();

  // À l'ouverture d'une page (connecté, hors page du compte qui s'en charge) : profil à jour et progrès synchronisé.
  if (disponible && session() && location.pathname !== "/capitales/compte/") chargerProfil().catch(() => {}).then(() => synchroniser(false)).then(rattraper).catch(() => {}).then(envoyerDuels);
  else if (disponible && !session() && invite()) envoyerDuels();

  window.MorandCompte = {
    disponible, session, invite, assurerInvite, renommerInvite, connecter, retourGoogle, deconnecter, chargerProfil, enregistrerProfil, supprimer, synchroniser,
    soumettre, finDePartie, duel, envoyerDuels, retirer, lireClassement, rang, epreuve, nomEpreuve, unite, affiche, decoderJour, DU_JOUR, EPREUVES, QUIZ, PORTRAITS,
    avatar, avatarValide, boutonGoogle, esc, get synchroFaite() { return synchroFaite; }
  };
})();
