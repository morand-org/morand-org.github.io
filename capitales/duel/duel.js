/* Morand : duel des capitales et des drapeaux, sur deux appareils (page cachée).
   Un appareil crée la partie (l'hôte, « a ») et reçoit un code de 4 lettres ; l'autre (« b ») l'entre, ou ouvre le lien
   /capitales/duel/#CODE. L'hôte choisit le quiz (capitales, drapeaux, drapeaux et capitales) et 10, 20 ou 30 questions, tire
   les questions et leurs 4 choix (mêmes pièges qu'au quiz seul, capitales.js : grandes villes du pays, capitales voisines,
   drapeaux semblables, jamais un drapeau jumeau), puis arbitre chaque question.
   Base : Firebase Realtime Database (adresse dans config.js ; règles dans regles.json), sous duels/CODE :
     cree, etat (salon | jeu | fin), reglages {sujet, n}, joueurs {a, b} : {id, nom, la (false : a quitté), vu (dernier signe)},
     partie {id, sujet, n, q : [{p : pays, o : 4 choix, b : rang du bon}]}, manche {i, t0}, clics {« id-i » : {a, b : {c, ms}}},
     res {« id-i » : {g : a | b | ""}}, finT.
   Chaque question s'affiche sur les deux appareils à t0 (heure du serveur, estimée sur chaque appareil). Un seul clic par
   joueur et par question ; ms : temps de réaction mesuré sur l'appareil même, depuis l'affichage de la question (un réseau lent
   ne désavantage pas). L'hôte tranche quand les deux ont cliqué, GRACE ms après la première bonne réponse reçue (le temps qu'un
   clic plus rapide encore en route arrive) ou au bout de LIMITE : le point va à la bonne réponse la plus rapide. La question
   suivante vient PAUSE ms plus tard. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const LIMITE = 10000, GRACE = 450, PAUSE = 1600, PAUSE_VIDE = 2400, DEPART = 3000, VIEILLE = 864e5;
  const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ";   // ni I ni O (confondus avec 1 et 0) ; même règle que regles.json
  const NOMBRES = [10, 20, 30];
  const SUJETS = {
    capitale: { nom: "Capitales", consigne: "Quelle est la capitale ?" },
    drapeau: { nom: "Drapeaux", consigne: "Quel est ce pays ?" },
    drapcap: { nom: "Drapeaux et capitales", consigne: "Quelle capitale pour ce drapeau ?" }
  };
  const autre = r => r === "a" ? "b" : "a";
  const secondes = ms => (ms / 1000).toLocaleString("fr-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " s";
  const drap = p => p && p.drapeau ? `<img class="cp-mini-drapeau" src="${esc(p.drapeau)}" alt="" width="24" height="18">` : "";

  /* ---------- Appareil : identifiant, nom, derniers réglages (stockage local) ; partie en cours (onglet) ---------- */
  const CLE = "morand-duel-v1", SESSION = "morand-duel-session";
  const lireLocal = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
  const local = lireLocal();
  const ecrireLocal = () => { try { localStorage.setItem(CLE, JSON.stringify(local)); } catch (e) { /* navigation privée */ } };
  if (!local.id) { local.id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); ecrireLocal(); }
  const MOI = local.id;

  /* ---------- Pays et choix de réponse (comme capitales.js) ---------- */
  let PAYS = [], PARNOM = new Map();
  const parNom = n => PARNOM.get(n);
  const normaliser = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[ʻ’'`´]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/^(la|le|les|l) /, "").replace(/\bste\b/g, "sainte").replace(/\bst\b/g, "saint");
  const formes = p => [...p.capitales, ...(p.aussi || [])].map(normaliser);
  const paysPrets = fetch("/capitales/pays.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => { PAYS = d; PARNOM = new Map(d.map(p => [p.pays, p])); });

  function question(p, sujet) {
    const bonne = sujet === "drapeau" ? p.pays : p.capitales[0];
    const o = melanger([bonne, ...(sujet === "drapeau" ? leurresDrapeau(p) : leurresCapitale(p, sujet))]);
    return { p: p.pays, o, b: o.indexOf(bonne) };
  }
  // Drapeaux : trois pays aux drapeaux semblables (au hasard parmi les plus proches), jamais un jumeau.
  function leurresDrapeau(p) {
    const jum = p.jumeaux || [], l = melanger((p.semblables || []).filter(n => !jum.includes(n)).slice(0, 6)).slice(0, 3);
    for (const x of melanger(PAYS)) { if (l.length >= 3) break; if (x.pays !== p.pays && !l.includes(x.pays) && !jum.includes(x.pays)) l.push(x.pays); }
    return l;
  }
  // Capitales : 1 ou 2 grandes villes du pays, puis (d'après le drapeau) les capitales des drapeaux semblables, puis des capitales du même continent.
  function leurresCapitale(p, sujet) {
    const bon = new Set(formes(p));
    const voisin = c => { const n = normaliser(c); return [...bon].some(f => f === n || f.includes(n) || n.includes(f)); };
    const prendre = l => melanger(l.filter(x => x !== p).map(x => x.capitales[0])).filter((c, k, a) => !voisin(c) && a.indexOf(c) === k);
    let l = melanger((p.villes || []).filter(c => !voisin(c))).slice(0, Math.random() < 0.5 ? 1 : 2);
    if (sujet === "drapcap") {
      const jum = p.jumeaux || [], semblables = (p.semblables || []).filter(n => !jum.includes(n)).slice(0, 6).map(parNom).filter(Boolean);
      l = l.concat(prendre(semblables).filter(c => !l.includes(c))).slice(0, 3);
    }
    const jumelles = new Set((p.jumeaux || []).map(n => (parNom(n) || { capitales: [] }).capitales[0]));
    l = l.concat(prendre(PAYS.filter(x => x.continent === p.continent)).filter(c => !l.includes(c) && !jumelles.has(c)));
    if (l.length < 3) l = l.concat(prendre(PAYS).filter(c => !l.includes(c) && !jumelles.has(c)));
    return l.slice(0, 3);
  }
  const reponse = (q, sujet) => { const p = parNom(q.p) || { pays: q.p, capitales: [q.o[q.b]] };
    return sujet === "drapeau" ? `${drap(p)} <b>${esc(p.pays)}</b> · capitale : ${esc(p.capitales.join(", "))}` : `${drap(p)} ${esc(p.pays)} : <b>${esc(p.capitales.join(", "))}</b>`; };

  /* ---------- Accueil ---------- */
  const champNom = $("#dl-nom"), champCode = $("#dl-code");
  champNom.value = local.nom || "";
  const nomOu = defaut => { const n = champNom.value.trim().replace(/\s+/g, " ").slice(0, 16); local.nom = n; ecrireLocal(); return n || defaut; };
  const erreur = t => { $("#dl-erreur").textContent = t; };
  const occupe = b => { $("#dl-creer").disabled = b; $("#dl-rejoindre").disabled = b; };
  $("#dl-form-nom").addEventListener("submit", e => { e.preventDefault(); champNom.blur(); });
  champCode.addEventListener("input", () => { champCode.value = champCode.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); });
  const duLien = decodeURIComponent(location.hash.slice(1)).toUpperCase();
  if (/^[A-Z]{4}$/.test(duLien)) champCode.value = duLien;

  /* ---------- État ---------- */
  let code = null, role = null, salle = null, flux = null, tour = null, rendreId = null, vueFin = "", arbMin = null, battementId = null, premiers = 0;
  let connecte = false, ouvertUneFois = false, recu = false;

  /* ---------- Firebase, sans bibliothèque : API REST (fetch) et flux en direct (EventSource) ----------
     Aucun script d'une autre entreprise sur le site (README, Règles) : la page parle à la base directement. Les écritures sont des
     POST simples (corps texte, méthode dans x-http-method-override) : pas de requête préalable du navigateur, un seul aller-retour par clic.
     Heure du serveur : chaque écriture de présence renvoie l'heure du serveur ({".sv": "timestamp"}) ; l'écart avec l'horloge de
     l'appareil est pris sur l'aller-retour le plus court. Présence : « vu » rafraîchi toutes les BATTEMENT ms ; hors ligne après HORS_LIGNE. */
  const emu = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && new URLSearchParams(location.search).get("emulateur");   // tests : émulateur local
  const BASE = emu ? "http://" + emu : String(window.DUEL_BASE || "").trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[a-z0-9.:-]+$/i.test(BASE)) { $("#dl-config").hidden = false; occupe(true); return; }
  const BATTEMENT = 4000, HORS_LIGNE = 12000, SV = { ".sv": "timestamp" };
  const adresse = (chemin, params = {}) => {
    const u = new URL(`${BASE}/${chemin}.json`);
    if (emu) u.searchParams.set("ns", "demo-duel");
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    return u.href;
  };
  async function requete(methode, chemin, corps, { params = {}, garder = false } = {}) {
    const r = methode === "GET" ? await fetch(adresse(chemin, params), { cache: "no-store" })
      : await fetch(adresse(chemin, { ...params, "x-http-method-override": methode }), { method: "POST", body: corps === undefined ? "" : JSON.stringify(corps), keepalive: garder, cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  let decalage = 0, meilleur = Infinity;
  const maintenant = () => Date.now() + decalage;
  // Écriture qui renvoie l'heure du serveur (champ « vu » ou « cree ») : met à jour l'écart d'horloge.
  async function horodater(methode, chemin, corps, champ) {
    const t1 = Date.now(), r = await requete(methode, chemin, corps), t2 = Date.now();
    const s = r && (champ.split("/").reduce((o, k) => o && o[k], r));
    meilleur *= 1.02;   // un vieil échantillon finit par céder la place
    if (typeof s === "number" && t2 - t1 <= meilleur) { meilleur = t2 - t1; decalage = s - (t1 + t2) / 2; }
    return r;
  }
  const enLigneJ = x => !!x && x.la !== false && maintenant() - (x.vu || 0) < HORS_LIGNE;

  // Arbre local de la partie : chaque événement « put » remplace une branche, « patch » en remplace plusieurs.
  function poser(racine, chemin, val) {
    const k = chemin.split("/").filter(Boolean);
    if (!k.length) return val;
    if (!racine || typeof racine !== "object") racine = {};
    let n = racine;
    for (let i = 0; i < k.length - 1; i++) { if (!n[k[i]] || typeof n[k[i]] !== "object") n[k[i]] = {}; n = n[k[i]]; }
    if (val === null) delete n[k[k.length - 1]]; else n[k[k.length - 1]] = val;
    return racine;
  }
  // Écriture dans la partie, appliquée tout de suite ici (l'écho du serveur la confirme) ; en cas d'échec, on relit tout.
  function modifierSalle(maj, siEchec) {
    if (!code) return;
    for (const [k, v] of Object.entries(maj)) salle = poser(salle, k, JSON.parse(JSON.stringify(v)));
    requete("PATCH", "duels/" + code, maj).catch(() => { if (siEchec) siEchec(); if (code) ecouter(code); });
    rendre(); arbitrer();
  }

  function ecouter(c) {
    if (flux) flux.close();
    flux = new EventSource(adresse("duels/" + c));
    flux.onopen = () => { connecte = ouvertUneFois = true; majReseau(); };
    flux.onerror = () => { connecte = false; majReseau(); };   // EventSource se reconnecte seul ; le serveur renvoie alors toute la partie
    const recevoir = fusion => e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (!m || typeof m.path !== "string" || flux === null) return;
      if (fusion) for (const [k, v] of Object.entries(m.data || {})) salle = poser(salle, m.path + "/" + k, v);
      else salle = poser(salle, m.path, m.data);
      connecte = true; recu = true; rendre(); arbitrer();
    };
    flux.addEventListener("put", recevoir(false));
    flux.addEventListener("patch", recevoir(true));
    flux.addEventListener("cancel", () => { quitter(); erreur("La partie n'est plus accessible."); });
  }

  $("#dl-creer").addEventListener("click", async () => {
    erreur(""); occupe(true);
    try {
      await paysPrets;
      let c = null;
      for (let k = 0; k < 8 && !c; k++) {
        const essai = Array.from({ length: 4 }, () => LETTRES[Math.floor(Math.random() * LETTRES.length)]).join("");
        const v = await requete("GET", "duels/" + essai);
        if (!v || maintenant() - (v.cree || 0) > VIEILLE) c = essai;
      }
      if (!c) throw new Error("aucun code libre");
      const reglages = { sujet: SUJETS[local.sujet] ? local.sujet : "drapcap", n: NOMBRES.includes(local.n) ? local.n : 10 };
      await horodater("PUT", "duels/" + c, { cree: SV, etat: "salon", reglages, joueurs: { a: { id: MOI, nom: nomOu("Joueur 1"), la: true, vu: SV } } }, "cree");
      nettoyer();
      await entrer(c, "a");
    } catch (e) { erreur("La partie n'a pas pu être créée. Vérifiez la connexion et réessayez."); }
    occupe(false);
  });

  $("#dl-form-code").addEventListener("submit", async e => {
    e.preventDefault(); erreur("");
    const c = champCode.value.toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) { erreur("Le code a 4 lettres."); champCode.focus(); return; }
    occupe(true);
    try {
      await paysPrets;
      const v = await requete("GET", "duels/" + c), j = v && v.joueurs;
      if (!j || !j.a) erreur("Aucune partie avec ce code.");
      else if (j.a.id === MOI) await entrer(c, "a");
      // L'autre place est prise si son joueur s'est montré depuis moins de HORS_LIGNE (comparé au dernier signe de l'hôte : même horloge).
      else if (j.b && j.b.id !== MOI && j.b.la !== false && Math.abs((j.a.vu || 0) - (j.b.vu || 0)) < HORS_LIGNE) erreur("Cette partie a déjà deux joueurs.");
      else { await horodater("PUT", `duels/${c}/joueurs/b`, { id: MOI, nom: nomOu("Joueur 2"), la: true, vu: SV }, "vu"); await entrer(c, "b"); }
    } catch (e) { erreur("Impossible de rejoindre la partie. Vérifiez la connexion et réessayez."); }
    occupe(false);
  });

  // Les parties de plus d'un jour sont effacées (10 à la fois) quand on en crée une (regles.json permet cette seule lecture de la liste).
  function nettoyer() {
    requete("GET", "duels", undefined, { params: { orderBy: '"cree"', endAt: String(Math.round(maintenant() - VIEILLE)), limitToFirst: "10" } })
      .then(v => { for (const k of Object.keys(v || {})) if (/^[A-HJ-NP-Z]{4}$/.test(k) && k !== code) requete("DELETE", "duels/" + k).catch(() => {}); }).catch(() => {});
  }

  async function entrer(c, r) {
    await paysPrets;
    code = c; role = r; salle = null; recu = false; tranches.clear();
    try { sessionStorage.setItem(SESSION, JSON.stringify({ code: c, role: r })); } catch (e) { /* rien */ }
    history.replaceState(null, "", location.pathname + location.search + "#" + c);
    ecouter(c);
    clearInterval(battementId); premiers = 3;
    battement(); battementId = setInterval(battement, BATTEMENT);
  }

  // Présence et heure du serveur ; les trois premiers battements, rapprochés, affinent l'écart d'horloge avant la partie.
  function battement() {
    if (!code) return;
    const c = code, r = role;
    horodater("PATCH", `duels/${c}/joueurs/${r}`, { la: true, vu: SV }, "vu")
      .then(() => { if (code === c && premiers-- > 0) setTimeout(battement, 250); }).catch(() => {});
  }
  // Toutes les 2 s : qui est encore là (un joueur sans battement depuis HORS_LIGNE est hors ligne).
  setInterval(() => { if (code && recu && salle) rendre(); }, 2000);
  window.addEventListener("pagehide", () => { if (code) requete("PATCH", `duels/${code}/joueurs/${role}`, { la: false }, { garder: true }).catch(() => {}); });
  window.addEventListener("pageshow", e => { if (e.persisted && code) battement(); });

  function quitter() {
    if (code) requete("PATCH", `duels/${code}/joueurs/${role}`, { la: false }, { garder: true }).catch(() => {});
    if (flux) flux.close();
    flux = null; clearInterval(battementId); connecte = ouvertUneFois = false;
    code = role = salle = null; recu = false; finTour(); clearTimeout(rendreId); clearTimeout(arbMin);
    try { sessionStorage.removeItem(SESSION); } catch (e) { /* rien */ }
    history.replaceState(null, "", location.pathname + location.search);
    afficher("accueil"); majReseau();
  }
  $("#dl-quitter-salon").addEventListener("click", quitter);
  $("#dl-quitter-fin").addEventListener("click", quitter);
  $("#dl-arreter").addEventListener("click", () => {
    if (role === "a") { if (confirm("Arrêter la partie ? Les deux joueurs reviennent au salon.")) modifierSalle({ etat: "salon" }); }
    else if (confirm("Quitter la partie ?")) quitter();
  });

  /* ---------- Affichage ---------- */
  let verrou = null;   // l'écran reste allumé pendant le duel
  async function eveil(on) {
    try {
      if (on && !verrou && navigator.wakeLock && document.visibilityState === "visible") { verrou = await navigator.wakeLock.request("screen"); verrou.addEventListener("release", () => { verrou = null; }); }
      else if (!on && verrou) { verrou.release(); verrou = null; }
    } catch (e) { verrou = null; }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && code) eveil(true); });

  function afficher(vue) {
    for (const v of ["accueil", "salon", "partie", "fin"]) $("#dl-" + v).hidden = v !== vue;
    const jeu = vue === "partie" || vue === "fin";
    if (jeu !== document.body.classList.contains("dl-en-jeu")) { document.body.classList.toggle("dl-en-jeu", jeu); window.scrollTo({ top: 0, behavior: "instant" }); }
    eveil(vue !== "accueil");
  }

  function majReseau() {
    const el = $("#dl-reseau"), lui = salle && salle.joueurs && salle.joueurs[autre(role)];
    const t = !code ? "" : !connecte && ouvertUneFois ? "Connexion perdue : reconnexion…"
      : lui && !enLigneJ(lui) && salle.etat !== "salon" ? `${lui.nom} est hors ligne.` : "";
    el.textContent = t; el.hidden = !t;
  }

  function rendre() {
    clearTimeout(rendreId);
    if (!code) return afficher("accueil");
    const j = salle && salle.joueurs;
    if (!salle || !salle.etat || !j || !j.a) { quitter(); erreur("Cette partie n'existe plus."); return; }
    if (!j[role] || j[role].id !== MOI) { quitter(); erreur("Un autre appareil a pris votre place dans cette partie."); return; }
    majReseau();
    if (salle.etat === "salon") { finTour(); vueFin = ""; afficher("salon"); return rendreSalon(); }
    if (!salle.partie || !salle.partie.q) return;
    // La dernière réponse reste affichée PAUSE ms avant le bilan.
    if (salle.etat === "jeu" || maintenant() < (salle.finT || 0)) {
      vueFin = ""; afficher("partie"); rendrePartie();
      if (salle.etat === "fin") rendreId = setTimeout(rendre, salle.finT - maintenant() + 20);
      return;
    }
    finTour(); afficher("fin"); rendreFin();
  }

  /* ---------- Salon ---------- */
  function rendreSalon() {
    const j = salle.joueurs, reg = salle.reglages || {};
    $("#dl-code-affiche").textContent = code;
    const ligne = r => {
      const x = j[r], la = enLigneJ(x);
      if (!x) return `<li class="dl-vide"><span class="dl-pastille" aria-hidden="true"></span>En attente d'un adversaire…</li>`;
      return `<li><span class="dl-pastille${la ? " dl-la" : ""}" aria-hidden="true"></span><span>${esc(x.nom)}${r === role ? " <small>(vous)</small>" : ""}${r === "a" ? " <small>· a créé la partie</small>" : ""}${la ? "" : " <small>· hors ligne</small>"}</span></li>`;
    };
    $("#dl-joueurs").innerHTML = ligne("a") + ligne("b");
    $$("input[name=dl-sujet]").forEach(x => { x.checked = x.value === reg.sujet; x.disabled = role !== "a"; });
    $$("input[name=dl-n]").forEach(x => { x.checked = Number(x.value) === reg.n; x.disabled = role !== "a"; });
    const pret = enLigneJ(j.a) && enLigneJ(j.b);
    $("#dl-commencer").hidden = role !== "a"; $("#dl-commencer").disabled = !pret;
    $("#dl-attente").textContent = role === "a" ? (pret ? "" : j.b ? `${j.b.nom} est hors ligne.` : "Donnez le code (ou le lien) à votre adversaire.")
      : `${j.a.nom} choisit le quiz et lance la partie…`;
  }
  $$("input[name=dl-sujet], input[name=dl-n]").forEach(x => x.addEventListener("change", () => {
    if (role !== "a" || !code) return;
    const sujet = ($("input[name=dl-sujet]:checked") || {}).value, n = Number(($("input[name=dl-n]:checked") || {}).value);
    if (!SUJETS[sujet] || !NOMBRES.includes(n)) return;
    local.sujet = sujet; local.n = n; ecrireLocal();
    modifierSalle({ reglages: { sujet, n } });
  }));

  // L'hôte tire les questions et les envoie toutes d'un coup ; la première s'affiche dans DEPART ms (3, 2, 1).
  function commencer() {
    if (role !== "a" || !salle || !PAYS.length) return;
    const reg = salle.reglages || {}, sujet = SUJETS[reg.sujet] ? reg.sujet : "drapcap", n = NOMBRES.includes(reg.n) ? reg.n : 10;
    const q = melanger(PAYS).slice(0, n).map(p => question(p, sujet));
    const id = ((salle.partie && salle.partie.id) || 0) + 1;
    modifierSalle({ etat: "jeu", partie: { id, sujet, n, q }, manche: { i: 0, t0: Math.round(maintenant() + DEPART) }, clics: null, res: null, finT: null });
  }
  $("#dl-commencer").addEventListener("click", commencer);
  $("#dl-revanche").addEventListener("click", commencer);
  $("#dl-reglages").addEventListener("click", () => { if (role === "a") modifierSalle({ etat: "salon" }); });

  /* ---------- Partie ---------- */
  const cleDe = (P, i) => P.id + "-" + i;
  function points() {
    const P = salle.partie, t = { a: 0, b: 0 }, pre = P.id + "-";
    for (const [k, v] of Object.entries(salle.res || {})) if (k.startsWith(pre) && v && v.g in t) t[v.g]++;
    return t;
  }
  const nomDe = r => r === role ? "Vous" : ((salle.joueurs || {})[r] || {}).nom || "Adversaire";

  function rendrePartie() {
    const P = salle.partie, m = salle.manche; if (!m || !P.q[m.i]) return;
    // L'hôte envoie le résultat et la question suivante d'un coup : pendant la pause, la question tranchée reste affichée
    // avec sa réponse ; la suivante se prépare 100 ms avant son t0.
    let i = m.i;
    const avant = m.t0 - maintenant();
    if (i > 0 && avant > 120) { i--; rendreId = setTimeout(rendre, avant - 100); }
    const cle = cleDe(P, i), q = P.q[i], res = (salle.res || {})[cle], clics = (salle.clics || {})[cle] || {}, pts = points();
    $("#dl-nom-moi").textContent = (salle.joueurs[role] || {}).nom || "Vous";
    $("#dl-nom-lui").textContent = nomDe(autre(role));
    $("#dl-pts-moi").textContent = pts[role]; $("#dl-pts-lui").textContent = pts[autre(role)];
    $("#dl-rang").textContent = `${i + 1} / ${P.n}`;
    $("#dl-a-clique").hidden = !clics[autre(role)] || !!res;
    if (!tour || tour.cle !== cle) preparer(cle, i, i === m.i ? m.t0 : 0, q, P.sujet, clics[role]);
    if (res && !tour.fini) conclure(res, q, clics, P.sujet);
  }

  function finTour() { if (tour) tour.ids.forEach(clearTimeout); tour = null; }

  // Nouvelle question : prête mais masquée jusqu'à t0 (les drapeaux sont déjà chargés), puis affichée en même temps sur les deux appareils.
  function preparer(cle, i, t0, q, sujet, dejaClic) {
    finTour();
    const p = parNom(q.p) || { pays: q.p, drapeau: "" };
    tour = { cle, i, t0, revele: false, debut: 0, clic: dejaClic ? dejaClic.c : null, fini: false, ids: [] };
    $("#dl-consigne").textContent = SUJETS[sujet].consigne;
    $("#dl-question").innerHTML = sujet === "capitale" ? esc(p.pays) : `<img class="cp-drapeau dl-drapeau" src="${esc(p.drapeau)}" alt="Drapeau à reconnaître" width="320" height="240">`;
    $("#dl-choix").innerHTML = q.o.map((c, k) => `<button type="button" class="cp-option" data-k="${k}" disabled><span class="cp-touche" aria-hidden="true">${k + 1}</span><span class="cp-option-nom">${esc(c)}</span></button>`).join("");
    // Au toucher (pointerdown) plutôt qu'au relâchement : la course se joue au centième. Le clavier passe par « click ».
    $$("#dl-choix .cp-option").forEach(b => {
      const k = Number(b.dataset.k);
      b.addEventListener("pointerdown", e => { if (e.button === 0) { e.preventDefault(); repondre(k); } });
      b.addEventListener("click", () => repondre(k));
    });
    $("#dl-verdict").textContent = ""; $("#dl-verdict").className = "dl-verdict"; $("#dl-bonne").innerHTML = "";
    const barre = $("#dl-barre"); barre.className = "";
    $(".dl-scene").classList.add("dl-cache");
    // Drapeaux de la partie : tous préchargés dès la première question.
    if (i === 0 && sujet !== "capitale") for (const x of salle.partie.q) { const d = (parNom(x.p) || {}).drapeau; if (d) new Image().src = d; }
    const voile = $("#dl-voile");
    const compte = () => { const s = Math.ceil((t0 - maintenant()) / 1000); voile.textContent = i === 0 && s > 0 ? String(s) : ""; };
    compte();
    const reste = t0 - maintenant();
    if (reste > 0) { if (i === 0) tour.ids.push(setInterval(compte, 100)); tour.ids.push(setTimeout(reveler, reste)); }
    else reveler();
  }

  function reveler() {
    if (!tour || tour.revele) return;
    tour.ids.forEach(clearTimeout); tour.ids = [];
    tour.revele = true; tour.debut = performance.now();
    $("#dl-voile").textContent = "";
    $(".dl-scene").classList.remove("dl-cache");
    $$("#dl-choix .cp-option").forEach(b => { b.disabled = tour.clic !== null; if (Number(b.dataset.k) === tour.clic) b.classList.add("dl-choisi"); });
    // Barre du temps qui reste (rattrape le retard si la question s'affiche après t0, au retour sur la page).
    const barre = $("#dl-barre"), retard = Math.max(0, maintenant() - tour.t0);
    barre.className = ""; void barre.offsetWidth;
    barre.style.animationDuration = LIMITE + "ms"; barre.style.animationDelay = -Math.min(retard, LIMITE) + "ms";
    barre.className = "dl-court";
    tour.ids.push(setTimeout(() => { if (tour && !tour.fini && tour.clic === null) $$("#dl-choix .cp-option").forEach(b => { b.disabled = true; }); }, LIMITE));
  }

  function repondre(k) {
    if (!tour || !tour.revele || tour.fini || tour.clic !== null || !salle || !salle.partie) return;
    const ms = Math.round(performance.now() - tour.debut);
    if (ms > LIMITE) return;
    tour.clic = k;
    const ok = k === salle.partie.q[tour.i].b;
    $$("#dl-choix .cp-option").forEach(b => { b.disabled = true; if (Number(b.dataset.k) === k) b.classList.add(ok ? "cp-bon" : "cp-faux", "dl-choisi"); });
    $("#dl-verdict").textContent = ok ? `Bonne réponse en ${secondes(ms)}…` : "Raté : plus d'essai pour cette question.";
    $("#dl-verdict").className = "dl-verdict " + (ok ? "cp-ok" : "cp-non");
    modifierSalle({ [`clics/${tour.cle}/${role}`]: { c: k, ms } });
  }

  function conclure(res, q, clics, sujet) {
    if (!tour.revele) reveler();
    tour.fini = true; tour.ids.forEach(clearTimeout); tour.ids = [];
    $("#dl-barre").classList.add("dl-arret");
    $$("#dl-choix .cp-option").forEach(b => {
      const k = Number(b.dataset.k), qui = ["a", "b"].filter(r => clics[r] && clics[r].c === k);
      b.disabled = true;
      if (k === q.b) b.classList.add("cp-bon"); else if (qui.length) b.classList.add("cp-faux");
      if (qui.length) b.querySelector(".cp-option-nom").insertAdjacentHTML("beforeend",
        qui.map(r => ` <span class="dl-qui${r === role ? " dl-qui-moi" : ""}">${esc(nomDe(r))} · ${secondes(clics[r].ms)}</span>`).join(""));
    });
    const v = $("#dl-verdict");
    if (res.g === role) { v.textContent = "Point pour vous !"; v.className = "dl-verdict cp-ok"; }
    else if (res.g) { v.textContent = `Point pour ${nomDe(res.g)}`; v.className = "dl-verdict cp-non"; }
    else { v.textContent = "Personne n'a le point"; v.className = "dl-verdict"; }
    $("#dl-bonne").innerHTML = reponse(q, sujet);
  }

  /* ---------- Arbitrage (hôte seulement) ---------- */
  const tranches = new Set(), premiereBonne = {};
  function arbitrer() {
    clearTimeout(arbMin);
    if (role !== "a" || !salle || salle.etat !== "jeu" || !salle.partie || !salle.manche) return;
    const P = salle.partie, m = salle.manche, cle = cleDe(P, m.i), q = P.q[m.i];
    if (!q || (salle.res || {})[cle] || tranches.has(cle)) return;
    const clics = (salle.clics || {})[cle] || {}, t = maintenant();
    const bons = ["a", "b"].filter(r => clics[r] && clics[r].c === q.b && clics[r].ms <= LIMITE);
    if (bons.length && !premiereBonne[cle]) premiereBonne[cle] = t;
    const fin = Math.min(m.t0 + LIMITE + GRACE, premiereBonne[cle] ? premiereBonne[cle] + GRACE : Infinity);
    if ((clics.a && clics.b) || t >= fin) return trancher(cle, m.i, clics, bons);
    arbMin = setTimeout(arbitrer, fin - t + 5);
  }
  function trancher(cle, i, clics, bons) {
    tranches.add(cle);
    const g = bons.sort((x, y) => clics[x].ms - clics[y].ms)[0] || "", P = salle.partie, pause = g ? PAUSE : PAUSE_VIDE;
    const maj = { ["res/" + cle]: { g } };
    if (i + 1 < P.n) maj.manche = { i: i + 1, t0: Math.round(maintenant() + pause) };
    else { maj.etat = "fin"; maj.finT = Math.round(maintenant() + pause); }
    modifierSalle(maj, () => tranches.delete(cle));
  }

  /* ---------- Fin ---------- */
  function rendreFin() {
    const P = salle.partie, j = salle.joueurs, pts = points(), moi = pts[role], lui = pts[autre(role)], nl = nomDe(autre(role));
    $("#dl-fin-titre").textContent = moi > lui ? "Victoire !" : moi < lui ? `${nl} gagne` : "Égalité !";
    $("#dl-fin-score").textContent = `${moi} à ${lui}`;
    // Temps moyen des points gagnés, de chaque côté.
    const moyennes = ["a", "b"].map(r => {
      const t = P.q.map((x, i) => ((salle.res || {})[cleDe(P, i)] || {}).g === r ? (((salle.clics || {})[cleDe(P, i)] || {})[r] || {}).ms : null).filter(x => x != null);
      return t.length ? `${nomDe(r)} : ${secondes(t.reduce((a, b) => a + b, 0) / t.length)} en moyenne` : "";
    }).filter(Boolean);
    $("#dl-fin-temps").textContent = `${SUJETS[P.sujet].nom} · ${P.n} questions` + (moyennes.length ? ` · ${moyennes.join(" · ")}` : "");
    $("#dl-recap").innerHTML = `<ul>${P.q.map((x, i) => {
      const p = parNom(x.p) || { pays: x.p, capitales: [x.o[x.b]] }, g = ((salle.res || {})[cleDe(P, i)] || {}).g;
      return `<li><span>${drap(p)} ${esc(p.pays)}</span><b>${esc(P.sujet === "drapeau" ? p.capitales[0] : p.capitales.join(", "))}</b><span class="dl-gagnant${g === role ? " dl-moi-gagne" : ""}">${g ? esc(nomDe(g)) : "—"}</span></li>`;
    }).join("")}</ul>`;
    $("#dl-fin-hote").hidden = role !== "a";
    $("#dl-revanche").disabled = !enLigneJ(j.b);
    $("#dl-fin-invite").textContent = role === "a" ? (enLigneJ(j.b) ? "" : `${nl} est hors ligne.`) : `${j.a.nom} peut lancer la revanche…`;
    if (vueFin !== code + P.id) { vueFin = code + P.id; $("#dl-fin-titre").focus({ preventScroll: true }); }
  }

  /* ---------- Clavier : 1 à 4 ---------- */
  document.addEventListener("keydown", e => {
    if ($("#dl-partie").hidden || e.altKey || e.ctrlKey || e.metaKey || !/^[1-4]$/.test(e.key)) return;
    repondre(Number(e.key) - 1);
  });

  /* ---------- Reprise après un rechargement (même onglet) ---------- */
  let reprise = null;
  try { reprise = JSON.parse(sessionStorage.getItem(SESSION)); } catch (e) { /* rien */ }
  if (reprise && /^[A-Z]{4}$/.test(reprise.code) && (reprise.role === "a" || reprise.role === "b") && (!duLien || duLien === reprise.code)) entrer(reprise.code, reprise.role);
})();
