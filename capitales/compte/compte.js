/* Morand, Capitales : comptes facultatifs. Connexion Google, pseudo et avatar, progrès gardé d'un appareil à l'autre, classement.
   Aucun script d'une autre entreprise sur le site (README) : tout passe par les API REST, sans bibliothèque.
   Connexion : redirection vers Google (OpenID Connect, réponse « id_token », portée « openid » seulement : le site ne reçoit ni
   nom ni courriel), retour sur /capitales/compte/ (état et nonce vérifiés), puis Firebase Authentication (accounts:signInWithIdp)
   donne un jeton d'une heure et un jeton de renouvellement, gardés dans ce navigateur (localStorage « morand-compte-v1 »).
   Base : la même que le duel (adresse dans /capitales/duel/config.js, règles dans /capitales/duel/regles.json) :
     joueurs/{uid}      { pseudo, cle (pseudo en minuscules), avatar « icône-couleur », scores { épreuve : meilleur } }  public
     pseudos/{cle}      uid (un pseudo appartient à un seul joueur)
     progres/{uid}      { d : le stockage local des Capitales (« morand-capitales-v1 », en JSON), t }               privé
     classement/{épreuve}/{uid}   { s : score, p : pseudo, a : avatar, t }      public ; bornes et hausses seulement (règles)
     admins/{uid}, bannis/{uid}   un admin (ajouté à la main dans la console) retire un joueur du classement
   Synchro du progrès : à l'ouverture d'une page (connecté), le plus récent des deux gagne (champ « maj »), sauf les records,
   dont on garde le meilleur ; à la première connexion d'un appareil, on réunit tout (étoiles, maîtrise). Chaque écriture locale
   (événement « morand-capitales-ecrit », envoyé par capitales.js et carte.js) part vers la base après une courte pause.
   Tests : ?emulateur=hôte:port (base) et ?emulateur-auth=hôte:port (faux service d'authentification), gardés pour l'onglet. */
(function () {
  "use strict";
  const CLE = "morand-compte-v1", CLE_JEU = "morand-capitales-v1", CLE_DUELS = "morand-compte-duels", CLE_OAUTH = "morand-compte-oauth";
  const SV = { ".sv": "timestamp" };

  /* ---------- Avatars : 16 icônes dorées × 6 couleurs (« boussole-or ») ---------- */
  const ICONES = {
    boussole: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2.2 4.8-4.8 2.2 2.2-4.8z"/><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.6" ry="8.5"/><path d="M3.5 12h17M5 7.6h14M5 16.4h14"/>',
    voilier: '<path d="M12 3v14"/><path d="M12 4l6.5 11H12"/><path d="M11 7.5l-5 7.5h5"/><path d="M4 18h16l-2.2 3H6.2z"/>',
    phare: '<path d="M9 21l1.2-11h3.6L15 21z"/><path d="M8.5 10h7"/><path d="M10 10V7.2h4V10"/><path d="M12 7.2V5.4"/><path d="M3.5 6.5l4 1.3M20.5 6.5l-4 1.3M4 10.5l3.4-.6M20 10.5l-3.4-.6"/><path d="M6.5 21h11"/>',
    montagne: '<path d="M2.5 19.5l6.5-11 4 6.5 2.6-3.6 6 8.1z"/><path d="M7 11.5l2 1.3 1.6-1.1"/>',
    pyramide: '<path d="M3 19L11 6l8 13z"/><path d="M11 6l2.4 13"/><circle cx="18.5" cy="5.5" r="2"/><path d="M1.8 19h20.4"/>',
    ancre: '<circle cx="12" cy="4.8" r="2"/><path d="M12 6.8V20"/><path d="M8.2 10h7.6"/><path d="M4.5 13.5c.4 3.9 3.4 6.5 7.5 6.5s7.1-2.6 7.5-6.5"/><path d="M3 15l1.5-1.5L6 15M18 15l1.5-1.5L21 15"/>',
    montgolfiere: '<path d="M12 2.8a6.6 6.6 0 0 0-6.6 6.6c0 3.4 3.4 5.9 5 8.1h3.2c1.6-2.2 5-4.7 5-8.1A6.6 6.6 0 0 0 12 2.8z"/><path d="M12 2.8c-1.9 2-2.6 4.5-2.6 6.6s.9 5.1 1 8.1M12 2.8c1.9 2 2.6 4.5 2.6 6.6s-.9 5.1-1 8.1"/><path d="M10.2 19.2h3.6v2.2h-3.6z"/>',
    palmier: '<path d="M12.6 21c.5-4 .3-8-.9-11"/><path d="M11.7 10C9 7.5 5.5 7.6 3.5 9.5M11.7 10c-.5-3.2-3-5.2-6-5.4M11.7 10c2.3-2.8 5.8-3.2 8.3-1.6M11.7 10c1.8 1.2 4.2 3.8 4 6.5"/><path d="M6 21h13"/>',
    tour: '<path d="M12 2.4v3"/><path d="M10.6 5.4h2.8l1.6 8H9z"/><path d="M9 13.4L6.5 21M15 13.4l2.5 7.6"/><path d="M8 17h8"/><path d="M10 21c0-1.7.9-3 2-3s2 1.3 2 3"/>',
    hibou: '<path d="M6 4.5l2.5 2.4h7L18 4.5V14a6 6 0 0 1-12 0z"/><circle cx="9.5" cy="11" r="2"/><circle cx="14.5" cy="11" r="2"/><path d="M11.2 14.2l.8 1.2.8-1.2"/>',
    baleine: '<path d="M3 13.2c0-3 3-5.2 7.5-5.2S18 10 19 12.5l2.5-2.5v5.5h-3c-1 2.5-3.8 4-8 4S3 16.5 3 13.2z"/><circle cx="7.4" cy="12.2" r=".7"/><path d="M10 7.8V6M8.4 4.4c.5.8 1 1.2 1.6 1.6.6-.4 1.1-.8 1.6-1.6"/>',
    renard: '<path d="M4 4l4.5 4h7L20 4l-1 8-7 8-7-8z"/><path d="M9 12.4l1 1M15 12.4l-1 1"/><path d="M11 17h2"/>',
    oiseau: '<path d="M2.8 9c3.6-1.5 6.6-.5 9.2 3 2.6-3.5 5.6-4.5 9.2-3-3 1-5 3-6.1 6L12 18l-3.1-3C7.8 12 5.8 10 2.8 9z"/>',
    longuevue: '<path d="M3.5 14.6l11.6-5.8 2 4-11.6 5.8z"/><path d="M15.1 8.8l3.2-1.6 2 4-3.2 1.6"/><path d="M9.6 15.6L8 21.2M10.6 15.1l3.6 6.1"/>',
    etoile: '<path d="M12 2.4l2 7.6 7.6 2-7.6 2-2 7.6-2-7.6-7.6-2 7.6-2z"/><path d="M12 9.2v5.6M9.2 12h5.6"/>',
  };
  const NOMS_ICONES = { boussole: "Boussole", globe: "Globe", voilier: "Voilier", phare: "Phare", montagne: "Montagne", pyramide: "Pyramide",
    ancre: "Ancre", montgolfiere: "Montgolfière", palmier: "Palmier", tour: "Tour", hibou: "Hibou", baleine: "Baleine", renard: "Renard",
    oiseau: "Oiseau", longuevue: "Longue-vue", etoile: "Étoile" };
  const COULEURS = { or: "Or", vert: "Émeraude", bleu: "Azur", rouge: "Grenat", mauve: "Lavande", gris: "Ardoise" };
  const AVATAR_DEFAUT = "boussole-or";
  const avatarValide = a => typeof a === "string" && /^[a-z]+-[a-z]+$/.test(a) && ICONES[a.split("-")[0]] && COULEURS[a.split("-")[1]];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function avatar(a, taille = "moyen") {
    const [i, c] = (avatarValide(a) ? a : AVATAR_DEFAUT).split("-");
    return `<span class="mc-avatar mc-${c} mc-${taille}" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${ICONES[i]}</svg></span>`;
  }

  /* ---------- Épreuves du classement ---------- */
  const QUIZ = { capitale: "Capitales", drapeau: "Drapeaux", drapcap: "Drapeaux et capitales", carte: "Épingle sur la carte" };
  const EPREUVES = [];
  for (const q of ["capitale", "drapcap"]) for (const r of ["choix", "tape"]) { for (const d of [120, 300, 600]) EPREUVES.push(`chrono-${q}-${r}-${d}`); EPREUVES.push(`serie-${q}-${r}`); }
  for (const d of [120, 300, 600]) EPREUVES.push(`chrono-drapeau-${d}`);
  EPREUVES.push("serie-drapeau", "serie-carte", "duel-victoires", "duel-points");
  // Clé de record des Capitales (capitales.js : cleRecord ; carte.js : cleSerie) → épreuve du classement (tous les pays seulement).
  function epreuve(k) {
    let m;
    if ((m = /^(chrono|serie)\|(choix|tape)\|tous\|(\d*)$/.exec(k))) return m[1] === "chrono" ? `chrono-capitale-${m[2]}-${m[3]}` : `serie-capitale-${m[2]}`;
    if ((m = /^drapeau\|(chrono|serie)\|tous\|(\d*)$/.exec(k))) return m[1] === "chrono" ? `chrono-drapeau-${m[2]}` : "serie-drapeau";
    if ((m = /^drapcap\|(chrono|serie)\|(choix|tape)\|tous\|(\d*)$/.exec(k))) return m[1] === "chrono" ? `chrono-drapcap-${m[2]}-${m[3]}` : `serie-drapcap-${m[2]}`;
    if (k === "carte-serie|tous") return "serie-carte";
    return null;
  }
  const valide = e => EPREUVES.includes(e) ? e : null;
  function nomEpreuve(e) {
    const p = e.split("-");
    if (p[0] === "duel") return p[1] === "victoires" ? "Duels : victoires" : "Duels : points marqués";
    const quiz = QUIZ[p[1]], rep = p[2] === "choix" ? " · choix multiples" : p[2] === "tape" ? " · réponse tapée" : "";
    return p[0] === "chrono" ? `${quiz}${rep} · ${Number(p[p.length - 1]) / 60} min` : `${quiz}${rep} · série`;
  }
  const unite = (e, s) => e.startsWith("duel-victoires") ? `${s} victoire${s > 1 ? "s" : ""}` : e.startsWith("duel-points") ? `${s} point${s > 1 ? "s" : ""}`
    : e === "serie-carte" ? `${s} pays de suite` : e.startsWith("serie") ? `${s} de suite` : `${s} bonne${s > 1 ? "s" : ""} réponse${s > 1 ? "s" : ""}`;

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
  const session = () => lireJson(CLE, null);
  function poserSession(s) { ecrireJson(CLE, s); document.dispatchEvent(new CustomEvent("morand-compte")); }
  const alea = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, "0")).join("");
  const charge = jwt => { try { return JSON.parse(decodeURIComponent(escape(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return null; } };

  // Jeton d'une heure, renouvelé une minute avant la fin (une seule demande à la fois).
  let enCours = null;
  async function jeton() {
    const s = session(); if (!s) return null;
    if (s.expire - Date.now() > 60000) return s.jeton;
    if (!enCours) enCours = (async () => {
      const r = await fetch(`${STK}/token?key=${encodeURIComponent(CLE_API)}`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: s.renouv }) });
      if (!r.ok) { if (r.status === 400 || r.status === 401 || r.status === 403) poserSession(null); throw new Error("Session expirée : reconnectez-vous."); }
      const d = await r.json(), n = session(); if (!n) return null;
      n.jeton = d.id_token; n.renouv = d.refresh_token; n.expire = Date.now() + Number(d.expires_in) * 1000; ecrireJson(CLE, n);
      return n.jeton;
    })().finally(() => { enCours = null; });
    return enCours;
  }

  /* ---------- Base : API REST (POST simple + x-http-method-override, comme le duel : pas de requête préalable) ---------- */
  function adresse(chemin, params) {
    const u = new URL(`${BASE}/${chemin ? chemin.split("/").map(encodeURIComponent).join("/") : ""}.json`);
    if (EMU.base) u.searchParams.set("ns", "demo-duel");
    for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
    return u.href;
  }
  async function base(methode, chemin, corps, { params = {}, anonyme = false, garder = false } = {}) {
    const p = { ...params };
    if (!anonyme) { const t = await jeton(); if (t) p.auth = t; }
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
    const [p, adm] = await Promise.all([base("GET", "joueurs/" + s.uid), base("GET", "admins/" + s.uid).catch(() => null)]);
    const n = session(); if (!n) return null;
    n.profil = p && p.pseudo ? { pseudo: p.pseudo, avatar: avatarValide(p.avatar) ? p.avatar : AVATAR_DEFAUT, scores: p.scores || {} } : null;
    n.admin = adm === true; poserSession(n);
    return n.profil;
  }
  async function enregistrerProfil(pseudo, av) {
    const s = session(); if (!s) throw new Error("Connectez-vous d'abord.");
    pseudo = String(pseudo || "").trim().replace(/\s+/g, " ");
    if (!PSEUDO.test(pseudo)) throw new Error("Pseudo : 3 à 16 caractères (lettres, chiffres, espace, trait d'union ou _).");
    if (!avatarValide(av)) av = AVATAR_DEFAUT;
    const cle = pseudo.toLowerCase(), ancien = s.profil, nouveau = !ancien;
    const pris = await base("GET", "pseudos/" + cle);
    if (pris && pris !== s.uid) throw new Error("Ce pseudo est déjà pris : choisissez-en un autre.");
    const maj = { [`pseudos/${cle}`]: s.uid, [`joueurs/${s.uid}/pseudo`]: pseudo, [`joueurs/${s.uid}/cle`]: cle, [`joueurs/${s.uid}/avatar`]: av };
    if (ancien && ancien.pseudo.toLowerCase() !== cle) maj[`pseudos/${ancien.pseudo.toLowerCase()}`] = null;
    try { await base("PATCH", "", maj); } catch (e) { throw new Error(e.status ? "Ce pseudo n'a pas pu être enregistré : essayez-en un autre." : "Pas de réseau : réessayez."); }
    const n = session(); n.profil = { pseudo, avatar: av, scores: (ancien && ancien.scores) || {} }; poserSession(n);
    // Le classement garde pseudo et avatar avec chaque score : on les met à jour (une épreuve à la fois ; un score retiré reste retiré).
    await Promise.all(Object.keys(n.profil.scores).filter(valide).map(e => base("PATCH", `classement/${e}/${s.uid}`, { p: pseudo, a: av }).catch(() => null)));
    if (nouveau) await envoyerRecords(lireJson(CLE_JEU, {}));
    return n.profil;
  }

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
  // Envoie un score (gardé seulement s'il bat le meilleur) ; renvoie le rang du meilleur, ou null (pas connecté, pas de pseudo, refus).
  async function soumettre(e, score) {
    const s = session(); if (!disponible || !s || !s.profil || !valide(e) || !(score > 0)) return null;
    try {
      const actuel = await base("GET", `classement/${e}/${s.uid}`);
      let meilleur = actuel ? actuel.s : 0;
      if (score > meilleur) {
        await base("PATCH", "", { [`classement/${e}/${s.uid}`]: { s: score, p: s.profil.pseudo, a: s.profil.avatar, t: SV }, [`joueurs/${s.uid}/scores/${e}`]: score });
        meilleur = score; const n = session(); if (n && n.profil) { n.profil.scores[e] = score; poserSession(n); }
      }
      return { ...(await rang(e, meilleur)), meilleur, epreuve: e };
    } catch (err) { return null; }
  }
  // Records déjà faits sur cet appareil (tous les pays) : au classement dès qu'il y a un pseudo.
  async function envoyerRecords(m) {
    const meilleurs = {};
    for (const [k, v] of Object.entries((m && m.records) || {})) { const e = epreuve(k); if (e && typeof v === "number" && v > 0) meilleurs[e] = Math.max(meilleurs[e] || 0, v); }
    for (const [e, v] of Object.entries(meilleurs)) await soumettre(e, v);
  }
  // Fin d'un duel (une seule fois par partie) : +1 victoire si gagné, points marqués ajoutés.
  async function duel({ id, victoire, points }) {
    const s = session(); if (!disponible || !s || !s.profil || !id) return;
    const vus = lireJson(CLE_DUELS, []); if (vus.includes(id)) return;
    ecrireJson(CLE_DUELS, vus.concat(id).slice(-40));
    try {
      const [v, p] = await Promise.all(["duel-victoires", "duel-points"].map(e => base("GET", `classement/${e}/${s.uid}`)));
      const maj = {}, entree = (e, val) => { maj[`classement/${e}/${s.uid}`] = { s: val, p: s.profil.pseudo, a: s.profil.avatar, t: SV }; maj[`joueurs/${s.uid}/scores/${e}`] = val; };
      if (points > 0) entree("duel-points", (p ? p.s : 0) + Math.min(300, Math.round(points)));
      if (victoire) entree("duel-victoires", (v ? v.s : 0) + 1);
      if (Object.keys(maj).length) await base("PATCH", "", maj);
    } catch (e) { /* le classement des duels attendra la prochaine partie */ }
  }
  // Admin : retire un joueur de tout le classement et l'empêche d'y revenir.
  async function retirer(uid) {
    const maj = { [`bannis/${uid}`]: true };
    for (const e of EPREUVES) maj[`classement/${e}/${uid}`] = null;
    await base("PATCH", "", maj);
  }

  /* ---------- Progrès : stockage local des Capitales ↔ base ---------- */
  function fusionner(ici, loin, toutReunir) {
    const recent = (loin.maj || 0) > (ici.maj || 0) ? loin : ici, autre = recent === loin ? ici : loin;
    const m = JSON.parse(JSON.stringify(recent));
    m.records = { ...(m.records || {}) };
    for (const [k, v] of Object.entries(autre.records || {})) if (typeof v === "number" && !(m.records[k] >= v)) m.records[k] = v;
    if (toutReunir) {
      m.etoiles = m.etoiles || {}; m.cotes = m.cotes || {};
      for (const [s, l] of Object.entries(autre.etoiles || {})) m.etoiles[s] = [...new Set([...(m.etoiles[s] || []), ...l])];
      for (const [s, c] of Object.entries(autre.cotes || {})) m.cotes[s] = { ...c, ...(m.cotes[s] || {}) };
    }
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
    for (const e of EPREUVES) maj[`classement/${e}/${s.uid}`] = null;
    await base("PATCH", "", maj);
    const t = await jeton();
    const r = await fetch(`${IDT}/accounts:delete?key=${encodeURIComponent(CLE_API)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: t }) });
    if (!r.ok) throw new Error(`Vos données sont effacées, mais le compte n'a pas pu être fermé (${r.status}). Réessayez.`);
    deconnecter();
  }

  /* ---------- Pastille de compte (accueil, classement) : [data-compte-pastille] ---------- */
  const LOGO_G = '<svg class="mc-g" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const boutonGoogle = (texte = "Se connecter avec Google") => `<button type="button" class="mc-google" data-compte="connecter">${LOGO_G}<span>${texte}</span></button>`;
  function pastilles() {
    const s = session();
    for (const el of document.querySelectorAll("[data-compte-pastille]")) {
      el.hidden = !disponible;
      if (!disponible) continue;
      el.innerHTML = !s ? `${boutonGoogle("Se connecter")}<span class="mc-facultatif">facultatif · pour le classement</span>`
        : s.profil ? `<a class="mc-moi" href="/capitales/compte/">${avatar(s.profil.avatar, "petit")}<span>${esc(s.profil.pseudo)}</span></a>`
        : `<a class="mc-moi" href="/capitales/compte/">${avatar(AVATAR_DEFAUT, "petit")}<span>Choisir un pseudo</span></a>`;
    }
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-compte=connecter]"); if (b) { e.preventDefault(); connecter(); } });
  document.addEventListener("morand-compte", pastilles);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pastilles); else pastilles();

  // À l'ouverture d'une page (connecté, hors page du compte qui s'en charge) : profil à jour et progrès synchronisé.
  if (disponible && session() && location.pathname !== "/capitales/compte/") chargerProfil().catch(() => {}).then(() => synchroniser(false));

  window.MorandCompte = {
    disponible, session, connecter, retourGoogle, deconnecter, chargerProfil, enregistrerProfil, supprimer, synchroniser,
    soumettre, duel, retirer, lireClassement, rang, epreuve, nomEpreuve, unite, EPREUVES, QUIZ, ICONES, NOMS_ICONES, COULEURS,
    AVATAR_DEFAUT, avatar, avatarValide, boutonGoogle, esc, get synchroFaite() { return synchroFaite; }
  };
})();
