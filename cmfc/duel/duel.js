/* Examen CMFC (Morand) : duel à deux, chacun sur son appareil, en questions éclair (tous les sujets ou un seul).
   Même base et même principe que le duel de Géographie (capitales/duel/duel.js, où tout est expliqué) : l'hôte (« a ») crée la
   partie et reçoit un code de 4 lettres ; l'adversaire (« b ») l'entre, ou ouvre /cmfc/duel/#CODE. Sous duels/CODE :
     jeu : "cmfc" (chaque duel refuse les codes de l'autre), cree, etat (salon | jeu), reglages { sujet, titre, n },
     joueurs { a, b } : { id, nom, av, la, vu },
     partie { id, titre, n, limite, t0, q : [{ id, s : sujet, e : énoncé, o : 4 choix, b : rang du bon, x : explication }] },
     clics { « id-i » : { a, b : { c : rang du choix, ms } } }, prets { « id-i » : { a, b : true } },
     res { « id-i » : { a, b : points, t : départ de la question suivante, ou du bilan } }, revanche { a, b : id de la partie finie }.
   La question en cours est la première sans résultat : les écritures ne font que s'ajouter et se rejouent sans dommage.
   20 s par question (LIMITE), mesurées sur l'appareil de chacun. Bonne réponse : 10 points, plus 1 par tranche de 2 s qui reste
   (de 20 à 11). L'hôte tranche quand les deux ont répondu, ou au bout du temps ; s'il tarde, l'adversaire le relaie. L'explication reste
   LECTURE ms, ou jusqu'à ce que les deux joueurs touchent « Question suivante ».
   La base est ouverte à qui a le code : tout ce qui en vient est affiché comme du texte (textContent), jamais comme du HTML.
   Fin : le résultat va au progrès du joueur et, avec un compte, au classement des duels (cmfc/suivi.js). */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), SU = window.CmfcSuivi, MC = SU.compte;
  const LIMITE = 20000, MARGE = 700, LECTURE = 25000, DEPART = 3600, VIEILLE = 864e5, RELAIS = 3000, RENVOI = 8000, SILENCE = 12000, BATTEMENT = 4000, HORS_LIGNE = 12000;
  const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ", CODE = /^[A-HJ-NP-Z]{4}$/, NOMBRES = [5, 10, 20], SV = { ".sv": "timestamp" };
  const typo = t => String(t).replace(/ (?=[?!:;%»])/g, "\u00a0").replace(/« /g, "«\u00a0");
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = typo(txt); return e; };
  const texte = (sel, t) => { const e = $(sel), v = typo(t); if (e.textContent !== v) e.textContent = v; };
  const icone = id => { const N = "http://www.w3.org/2000/svg", s = document.createElementNS(N, "svg"), u = document.createElementNS(N, "use"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); u.setAttribute("href", "#" + id); s.append(u); return s; };
  const melanger = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const s = n => n > 1 ? "s" : "";
  const cran = ms => ms >= 0 && ms < LIMITE ? Math.ceil((LIMITE - ms) / (LIMITE / 10)) : 0, valeur = ms => cran(ms) ? 10 + cran(ms) : 0;
  const secondes = ms => (ms / 1000).toLocaleString("fr-CA", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "\u00a0s";

  /* ---------- Appareil et identité : le compte ou, sans compte, le nom et le portrait tirés au hasard du duel de Géographie ---------- */
  const CLE = "morand-cmfc-duel", CLE_INVITE = "morand-duel-invite", SESSION = "morand-cmfc-duel-session";
  const lireJ = (st, k) => { try { return JSON.parse(st().getItem(k)); } catch (e) { return null; } }, ecrireJ = (st, k, v) => { try { if (v === null) st().removeItem(k); else st().setItem(k, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };
  const LS = () => localStorage, SS = () => sessionStorage;
  const local = lireJ(LS, CLE) || {};
  if (!local.id) { local.id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); ecrireJ(LS, CLE, local); }
  const MOI = local.id, auHasard = l => l[Math.floor(Math.random() * l.length)];
  const BETES = ["Orignal", "Castor", "Caribou", "Huard", "Carcajou", "Lama", "Yéti", "Koala", "Toucan", "Morse", "Panda", "Hibou", "Zèbre", "Tatou", "Wombat", "Lynx", "Narval", "Pélican"];
  const TRAITS = ["pressé", "rêveur", "distrait", "têtu", "curieux", "nomade", "intrépide", "bavard", "timide", "futé", "gourmand", "pensif", "audacieux", "matinal"];
  const valide = a => !!MC && MC.avatarValide(a);
  let monNom = "", monPortrait = null;
  function invite(neuf) {
    const g = MC && MC.invite && MC.invite();
    if (g && g.profil) return { nom: g.profil.pseudo, av: g.profil.avatar, fixe: true };
    let x = lireJ(LS, CLE_INVITE);
    if (neuf || !x || typeof x.nom !== "string" || !x.nom) { do x = { nom: `${auHasard(BETES)} ${auHasard(TRAITS)}`, av: MC ? auHasard(Object.keys(MC.PORTRAITS)) : null }; while (x.nom.length > 16); ecrireJ(LS, CLE_INVITE, x); }
    return x;
  }
  // Portrait : MC.avatar n'accepte que les 15 connus (celui de l'adversaire vient de la base).
  function portrait(sel, a, taille) { const e = $(sel), k = valide(a) ? a : ""; if (!MC || e.dataset.av === k) return; e.dataset.av = k; e.innerHTML = MC.avatar(k || null, taille); }
  function identite() {
    const c = MC && MC.session(), p = c && c.profil, x = p ? { nom: p.pseudo, av: p.avatar } : invite();
    monNom = String(x.nom || "").trim().slice(0, 16) || "Joueur"; monPortrait = valide(x.av) ? x.av : null;
    portrait("#du-moi-portrait", monPortrait, "moyen"); texte("#du-moi-nom", monNom);
    const bas = $("#du-moi-bas"); bas.replaceChildren();
    const lien = t => { const a = el("a", "", t); a.href = "/capitales/compte/"; return a; };
    if (p) bas.append(lien("Modifier dans Mon compte"));
    else {
      if (!x.fixe) { const b = el("button", "dl-lien", "Un autre nom"); b.type = "button"; b.addEventListener("click", () => { invite(true); identite(); const n = $("#du-moi-bas button"); if (n) n.focus(); }); bas.append(b, " · "); }
      if (c) bas.append(lien("Choisir un pseudo")); else if (MC && MC.disponible) { const b = el("button", "dl-lien", "Se connecter"); b.type = "button"; b.dataset.compte = "connecter"; bas.append(b); }
    }
  }
  identite(); document.addEventListener("morand-compte", identite); document.addEventListener("morand-invite", identite);

  /* ---------- Banque : seul l'hôte en a besoin (il envoie les questions entières) ; les autres, pour les sujets du salon ---------- */
  let B = null, charger = null;
  const banque = window.CmfcSuivi.chargerBanque().then(({ B: b, charger: c }) => {
    B = b; charger = c; const sel = $("#du-sujet");
    for (const x of b.sujets) if (b.eclair.some(q => q.sujet === x.id)) { const o = el("option", "", x.titre); o.value = x.id; sel.append(o); }
    if (code && salle) rendre();
  });
  banque.catch(() => {});
  const titreDe = id => { const x = B && B.sujets.find(t => t.id === id); return x ? x.titre : ""; };
  // Tous les sujets : une question par sujet, tant qu'il y en a. Un seul sujet : au hasard.
  async function tirer(sujet, n) {
    const toutes = sujet ? melanger(B.eclair.filter(q => q.sujet === sujet)) : (() => { const vus = new Set(), a = melanger(B.eclair), un = a.filter(q => !vus.has(q.sujet) && vus.add(q.sujet)); return un.concat(a.filter(q => !un.includes(q))); })();
    const l = toutes.slice(0, n); await charger(l.map(q => q.sujet));   // les textes : un fichier par sujet tiré
    return l.map(q => { const o = melanger(q.choix.map((_, k) => k)); return { id: q.id, s: titreDe(q.sujet), e: q.enonce, o: o.map(k => q.choix[k]), b: o.indexOf(q.bonnes[0]), x: q.explication }; });
  }

  /* ---------- État et réseau (API REST et flux EventSource de Firebase, comme en Géographie) ---------- */
  let code = null, role = null, salle = null, flux = null, recu = false, connecte = false, ouvertUneFois = false, dernierFlux = 0, battementId = null, finVue = "", revancheLancee = "";
  const emu = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) && new URLSearchParams(location.search).get("emulateur");
  const BASE = emu ? "http://" + emu : String(window.DUEL_BASE || "").trim().replace(/\/+$/, "");
  const erreur = t => texte("#du-erreur", t), occupe = b => { $("#du-creer").disabled = $("#du-rejoindre").disabled = b; };
  if (!/^https?:\/\/[a-z0-9.:-]+$/i.test(BASE)) { $("#du-config").hidden = false; occupe(true); return; }
  const adresse = (chemin, params = {}) => { const u = new URL(`${BASE}/${chemin}.json`); if (emu) u.searchParams.set("ns", "demo-duel"); for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v); return u.href; };
  async function requete(methode, chemin, corps, { params = {}, garder = false, delai = 0 } = {}) {
    const ctl = delai && !garder ? new AbortController() : null, minuterie = ctl && setTimeout(() => ctl.abort(), delai), signal = ctl ? ctl.signal : null;
    try {
      const r = methode === "GET" ? await fetch(adresse(chemin, params), { cache: "no-store", signal })
        : await fetch(adresse(chemin, { ...params, "x-http-method-override": methode }), { method: "POST", body: corps === undefined ? "" : JSON.stringify(corps), keepalive: garder, cache: "no-store", signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(minuterie); }
  }
  let decalage = 0, meilleur = Infinity;
  const maintenant = () => Date.now() + decalage;   // heure du serveur, estimée sur l'aller-retour le plus court
  async function horodater(methode, chemin, corps, champ) {
    const t1 = Date.now(), r = await requete(methode, chemin, corps), t2 = Date.now(), v = r && r[champ];
    meilleur *= 1.02; if (typeof v === "number" && t2 - t1 <= meilleur) { meilleur = t2 - t1; decalage = v - (t1 + t2) / 2; }
    return r;
  }
  const enLigne = j => !!j && j.la !== false && maintenant() - (j.vu || 0) < HORS_LIGNE;
  function poser(racine, chemin, val) {
    const k = chemin.split("/").filter(Boolean); if (!k.length) return val;
    if (!racine || typeof racine !== "object") racine = {};
    let n = racine; for (const x of k.slice(0, -1)) { if (!n[x] || typeof n[x] !== "object") n[x] = {}; n = n[x]; }
    if (val === null) delete n[k[k.length - 1]]; else n[k[k.length - 1]] = val;
    return racine;
  }
  // Écrit dans la partie, appliqué tout de suite ici ; en cas d'échec, on relit tout.
  function modifier(maj, siEchec) {
    if (!code) return;
    for (const [k, v] of Object.entries(maj)) salle = poser(salle, k, JSON.parse(JSON.stringify(v)));
    requete("PATCH", "duels/" + code, maj, { delai: RENVOI }).catch(() => { if (siEchec) siEchec(); if (code) ecouter(code); });
    rendre(); arbitrer();
  }
  function ecouter(c) {
    if (flux) flux.close();
    dernierFlux = Date.now(); connecte = false;
    const f = flux = new EventSource(adresse("duels/" + c));
    f.onopen = () => { dernierFlux = Date.now(); connecte = ouvertUneFois = true; majReseau(); };
    f.onerror = () => { connecte = false; majReseau(); };
    const recevoir = fusion => e => {
      if (flux !== f) return;
      dernierFlux = Date.now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (!m || typeof m.path !== "string") return;
      if (fusion) for (const [k, v] of Object.entries(m.data || {})) salle = poser(salle, m.path + "/" + k, v); else salle = poser(salle, m.path, m.data);
      connecte = recu = true; rendre(); arbitrer();
    };
    f.addEventListener("put", recevoir(false)); f.addEventListener("patch", recevoir(true));
    f.addEventListener("keep-alive", () => { dernierFlux = Date.now(); });
    f.addEventListener("cancel", () => { quitter(); erreur("La partie n'est plus accessible."); });
  }
  const moiJ = () => ({ id: MOI, nom: monNom, av: monPortrait, la: true, vu: SV });
  $("#du-creer").addEventListener("click", async () => {
    erreur(""); occupe(true);
    try {
      await banque;
      let c = null;
      for (let k = 0; k < 8 && !c; k++) { const essai = Array.from({ length: 4 }, () => auHasard([...LETTRES])).join(""), v = await requete("GET", "duels/" + essai); if (!v || maintenant() - (v.cree || 0) > VIEILLE) c = essai; }
      if (!c) throw new Error("aucun code libre");
      const sujet = titreDe(local.sujet) ? local.sujet : "";
      await horodater("PUT", "duels/" + c, { jeu: "cmfc", cree: SV, etat: "salon", reglages: { sujet, titre: titreDe(sujet), n: NOMBRES.includes(local.n) ? local.n : 10 }, joueurs: { a: moiJ() } }, "cree");
      // Ménage : les parties de plus d'un jour, 10 à la fois.
      requete("GET", "duels", undefined, { params: { orderBy: '"cree"', endAt: String(Math.round(maintenant() - VIEILLE)), limitToFirst: "10" } })
        .then(v => { for (const k of Object.keys(v || {})) if (CODE.test(k) && k !== c) requete("DELETE", "duels/" + k).catch(() => {}); }).catch(() => {});
      entrer(c, "a");
    } catch (e) { erreur("La partie n'a pas pu être créée. Vérifiez la connexion et réessayez."); }
    occupe(false);
  });
  const champ = $("#du-code");
  champ.addEventListener("input", () => { champ.value = champ.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); });
  let duLien = ""; try { duLien = decodeURIComponent(location.hash.slice(1)).toUpperCase(); } catch (e) { /* adresse abîmée */ }
  if (CODE.test(duLien)) champ.value = duLien;
  $("#du-form").addEventListener("submit", async e => {
    e.preventDefault(); erreur(""); const c = champ.value.toUpperCase();
    if (!CODE.test(c)) { erreur("Le code a 4 lettres (ni I ni O)."); champ.focus(); return; }
    occupe(true);
    try {
      const v = await requete("GET", "duels/" + c), j = v && v.joueurs;
      if (!j || !j.a) erreur("Aucune partie avec ce code.");
      else if (v.jeu !== "cmfc") erreur("Ce code est celui d'un duel de Géographie : entrez-le sur la page de ce duel.");
      else if (j.a.id === MOI) entrer(c, "a");
      else if (j.b && j.b.id !== MOI && (v.etat === "jeu" || (j.b.la !== false && Math.abs((j.a.vu || 0) - (j.b.vu || 0)) < HORS_LIGNE))) erreur("Cette partie a déjà deux joueurs.");
      else { await horodater("PUT", `duels/${c}/joueurs/b`, moiJ(), "vu"); entrer(c, "b"); }
    } catch (x) { erreur("Impossible de rejoindre la partie. Vérifiez la connexion et réessayez."); }
    occupe(false);
  });
  function entrer(c, r) {
    code = c; role = r; salle = null; recu = false; tranches.clear(); tour = null;
    ecrireJ(SS, SESSION, { code: c, role: r }); history.replaceState(null, "", location.pathname + location.search + "#" + c);
    ecouter(c); clearInterval(battementId); battement(); battementId = setInterval(battement, BATTEMENT); setTimeout(battement, 400); setTimeout(battement, 900);
  }
  function battement() { if (code) horodater("PATCH", `duels/${code}/joueurs/${role}`, { la: true, vu: SV }, "vu").catch(() => {}); }
  // Un flux muet depuis SILENCE ms est coupé sans le dire (réseau mobile) : on le rouvre ; le serveur renvoie toute la partie.
  function veiller() { if (!code) return; if (Date.now() - dernierFlux > SILENCE) ecouter(code); if (recu && salle) { rendre(); arbitrer(); } }
  setInterval(veiller, 2000);
  const reveil = () => { if (!code) return; battement(); if (Date.now() - dernierFlux > BATTEMENT + 1000) ecouter(code); veiller(); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reveil(); });
  const partir = () => requete("PATCH", `duels/${code}/joueurs/${role}`, { la: false }, { garder: true }).catch(() => {});
  addEventListener("pagehide", () => { if (code) partir(); });
  addEventListener("pageshow", e => { if (e.persisted) reveil(); });
  function quitter() {
    if (code) partir();
    if (flux) flux.close();
    flux = null; clearInterval(battementId); connecte = ouvertUneFois = recu = false; code = role = salle = tour = null;
    ecrireJ(SS, SESSION, null); history.replaceState(null, "", location.pathname + location.search); montrer("accueil"); majReseau();
  }
  $("#du-quitter-salon").addEventListener("click", quitter); $("#du-quitter-fin").addEventListener("click", quitter);
  $("#du-arreter").addEventListener("click", () => { if (confirm("Quitter la partie ? Elle ne comptera pas.")) quitter(); });
  $("#du-partager").addEventListener("click", async () => {
    if (!code) return;
    const url = `${location.origin}/cmfc/duel/#${code}`;
    if (navigator.share) try { await navigator.share({ title: "Duel CMFC", text: `Rejoignez mon duel (code ${code}) :`, url }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); texte("#du-copie", "Lien copié !"); setTimeout(() => texte("#du-copie", ""), 4000); } catch (e) { $("#du-copie").textContent = url; }
  });

  /* ---------- Affichage ---------- */
  const VUES = ["accueil", "salon", "partie", "fin"];
  function montrer(v) {
    if ($("#du-" + v).hidden) { for (const x of VUES) $("#du-" + x).hidden = x !== v; scrollTo({ top: 0, behavior: "instant" }); }
    document.body.classList.toggle("du-en-jeu", v === "partie");
  }
  const lui = () => role === "a" ? "b" : "a", J = r => (salle && salle.joueurs && salle.joueurs[r]) || {};
  const nom = r => String(J(r).nom || "Adversaire").slice(0, 16);
  function majReseau() {
    const t = !code ? "" : !connecte && ouvertUneFois ? "Connexion perdue : reconnexion…" : salle && salle.etat === "jeu" && J(lui()).id && !enLigne(J(lui())) ? `${nom(lui())} est hors ligne.` : "";
    texte("#du-reseau", t); $("#du-reseau").hidden = !t;
  }
  const cle = (P, i) => P.id + "-" + i;
  const branche = (n, k) => (salle[n] || {})[k] || {};
  function enCours() {
    const P = salle && salle.partie, R = (salle && salle.res) || {};
    if (!P || !Array.isArray(P.q) || !P.q.length) return null;
    let i = 0; while (i < P.q.length && R[cle(P, i)]) i++;
    return { i, n: P.q.length, t0: i ? Number(R[cle(P, i - 1)].t) || 0 : Number(P.t0) || 0, fini: i >= P.q.length };
  }
  function points() { const P = salle.partie, t = { a: 0, b: 0 }; P.q.forEach((_, i) => { const r = branche("res", cle(P, i)); t.a += Number(r.a) || 0; t.b += Number(r.b) || 0; }); return t; }
  function rendre() {
    if (!code || !recu) return;
    if (!salle || !salle.etat || !J("a").id) { quitter(); return erreur("Cette partie n'existe plus."); }
    if (J(role).id !== MOI) { quitter(); return erreur("Un autre appareil a pris votre place dans cette partie."); }
    majReseau();
    if (salle.etat === "salon") { tour = null; montrer("salon"); return rendreSalon(); }
    const m = enCours(); if (!m) return;
    if (m.fini && maintenant() >= m.t0) { tour = null; montrer("fin"); return rendreFin(); }
    montrer("partie"); rendrePartie(m);
  }

  /* ---------- Salon ---------- */
  function rendreSalon() {
    const reg = salle.reglages || {}, hote = role === "a", b = J("b"), pret = enLigne(J("a")) && enLigne(b), ul = $("#du-joueurs");
    $("#du-code-affiche").textContent = code;
    const sig = JSON.stringify(["a", "b"].map(r => [J(r).id, J(r).nom, J(r).av, enLigne(J(r))]));
    if (ul.dataset.sig !== sig) {
      ul.dataset.sig = sig; ul.replaceChildren();
      for (const r of ["a", "b"]) {
        const li = el("li"), p = el("span", "dl-pastille" + (enLigne(J(r)) ? " dl-la" : "")); li.append(p);
        if (!J(r).id) { li.className = "dl-vide"; li.append("En attente d'un adversaire…"); ul.append(li); continue; }
        if (MC) { const a = el("span"); a.innerHTML = MC.avatar(valide(J(r).av) ? J(r).av : null, "petit"); li.append(a); }
        const t = el("span", "", nom(r)); t.append(el("small", "", (r === role ? " (vous)" : "") + (r === "a" ? " · a créé la partie" : "") + (enLigne(J(r)) ? "" : " · hors ligne"))); li.append(t); ul.append(li);
      }
    }
    const sel = $("#du-sujet"), id = String(reg.sujet || "");
    if (id && ![...sel.options].some(o => o.value === id)) { const o = el("option", "", String(reg.titre || "Un sujet").slice(0, 60)); o.value = id; sel.append(o); }
    sel.value = id; sel.disabled = !hote || !B;
    for (const x of document.querySelectorAll("input[name=du-n]")) { x.checked = Number(x.value) === reg.n; x.disabled = !hote; }
    $("#du-commencer").hidden = !hote; $("#du-commencer").disabled = !pret || !B;
    texte("#du-attente", hote ? (pret ? (B ? "" : "Chargement des questions…") : b.id ? `${nom("b")} est hors ligne.` : "Donnez le code (ou le lien) à votre adversaire.") : `${nom("a")} choisit le sujet et lance la partie…`);
  }
  function reglages() {
    if (role !== "a" || !code) return;
    const sujet = $("#du-sujet").value, n = Number((document.querySelector("input[name=du-n]:checked") || {}).value) || 10;
    local.sujet = sujet; local.n = n; ecrireJ(LS, CLE, local); modifier({ reglages: { sujet, titre: titreDe(sujet), n } });
  }
  $("#du-sujet").addEventListener("change", reglages); for (const x of document.querySelectorAll("input[name=du-n]")) x.addEventListener("change", reglages);
  let tirage = false;
  async function commencer() {
    if (role !== "a" || !salle || !B || tirage || !enLigne(J("b"))) return;
    const reg = salle.reglages || {}, avant = salle.partie, sujet = titreDe(reg.sujet) ? reg.sujet : "", id = ((avant && Number(avant.id)) || 0) + 1;
    let q; const ici = code;
    tirage = true; try { q = await tirer(sujet, NOMBRES.includes(reg.n) ? reg.n : 10); } catch (e) { texte("#du-attente", "Les questions n'ont pas pu être chargées. Vérifiez la connexion et réessayez."); return; } finally { tirage = false; }
    if (code !== ici || role !== "a" || !salle || ((salle.partie && Number(salle.partie.id)) || 0) + 1 !== id) return;
    const maj = { etat: "jeu", partie: { id, titre: titreDe(sujet) || "Tous les sujets", n: q.length, limite: LIMITE, t0: Math.round(maintenant() + DEPART), q }, revanche: null };
    // Restes de la partie précédente effacés un à un : rejouée plus tard par le réseau, cette écriture ne touche pas la nouvelle partie.
    if (avant && Array.isArray(avant.q)) avant.q.forEach((_, i) => { for (const n of ["res", "clics", "prets"]) maj[`${n}/${cle(avant, i)}`] = null; });
    modifier(maj);
  }
  $("#du-commencer").addEventListener("click", commencer);

  /* ---------- Partie ---------- */
  let tour = null;   // question affichée : { cle, i, etape : "decompte" | "question" | "correction", debut, clic }
  function rendrePartie(m) {
    const P = salle.partie, t = maintenant();
    let i = m.i, etape = "question";
    if (t < m.t0) { if (m.i === 0) etape = "decompte"; else { i = m.i - 1; etape = "correction"; } }
    const k = cle(P, i), q = P.q[i], pts = points(), r = lui(), clics = branche("clics", k), res = (salle.res || {})[k];
    texte("#du-rang", `Question ${i + 1} / ${m.n}`);
    portrait("#du-av-moi", J(role).av, "petit"); portrait("#du-av-lui", J(r).av, "petit"); texte("#du-nom-moi", "Vous"); texte("#du-nom-lui", nom(r));
    // Pendant la question, les points déjà gagnés ; à la correction, ceux de cette question compris.
    texte("#du-pts-moi", pts[role]); texte("#du-pts-lui", pts[r]);
    if (!tour || tour.cle !== k || tour.etape !== etape) entrerEtape(k, i, etape, q, m, clics, res);
    texte("#du-autre", etape === "question" && clics[r] ? `${nom(r)} a répondu` : "");
    if (etape === "correction") majSuite(m, k);
    animer();
  }
  function entrerEtape(k, i, etape, q, m, clics, res) {
    const neuve = !tour || tour.cle !== k, P = salle.partie;
    if (neuve || etape === "question" && tour.etape === "decompte") {
      const c = clics[role], retard = maintenant() - m.t0;
      tour = { cle: k, i, etape, clic: c ? c.c : null, ms: c ? c.ms : 0, debut: performance.now() - (etape === "question" && retard > 1500 ? retard : 0) };   // page rechargée en pleine question : le temps passé compte
      texte("#du-sujet-q", q.s || ""); texte("#du-enonce", q.e || "");
      $("#du-choix").replaceChildren(...(q.o || []).map((o, n) => { const li = el("li"), b = el("button", "cm-option"); b.type = "button"; b.dataset.k = n; b.append(el("span", "cm-n", String(n + 1)), el("span", "cm-t", o)); b.addEventListener("click", () => repondre(n)); li.append(b); return li; }));
      $("#du-corr").hidden = true;
    }
    tour.etape = etape;
    $("#du-decompte").hidden = etape !== "decompte"; $("#du-scene").hidden = etape === "decompte";
    if (etape === "decompte") texte("#du-decompte-sujet", `${P.titre} · ${P.n} question${s(P.n)}`);
    if (etape === "question") { marquerChoix(); if (neuve || i === 0) $("#du-enonce").focus({ preventScroll: true }); }
    if (etape === "correction") corriger(q, clics, res);
  }
  const boutons = () => [...document.querySelectorAll("#du-choix .cm-option")];
  function marquerChoix() { for (const b of boutons()) { b.disabled = tour.clic !== null; b.classList.toggle("du-choisi", Number(b.dataset.k) === tour.clic); } }
  function repondre(n) {
    if (!tour || tour.etape !== "question" || tour.clic !== null || !salle || !salle.partie.q[tour.i].o[n]) return;
    const ms = Math.round(performance.now() - tour.debut); if (ms > LIMITE) return;
    tour.clic = n; tour.ms = ms; marquerChoix();
    const c = { [`clics/${tour.cle}/${role}`]: { c: n, ms } };
    modifier(c, () => setTimeout(() => modifier(c), 300));
  }
  function corriger(q, clics, res) {
    const r = lui(), moi = Number(res[role]) || 0, leur = Number(res[r]) || 0, c = clics[role];
    for (const b of boutons()) {
      const n = Number(b.dataset.k), bon = n === q.b, qui = [[role, "Vous"], [r, nom(r)]].filter(([x]) => clics[x] && clics[x].c === n);
      b.disabled = true; b.classList.remove("du-choisi"); b.classList.toggle("cm-bonne", bon); b.classList.toggle("cm-mauvaise", !bon && qui.length > 0);
      for (const x of b.querySelectorAll(".du-qui, .cm-marque")) x.remove();
      for (const [x, t] of qui) b.append(el("span", "du-qui", bon ? `${t} · ${secondes(Number(clics[x].ms) || 0)}` : t));
      if (bon || qui.length) { const m = el("span", "cm-marque"); m.append(icone(bon ? "cm-i-ok" : "cm-i-non"), el("span", "cache", bon ? "Bonne réponse" : "Mauvaise réponse")); b.append(m); }
    }
    const v = $("#du-verdict"); v.className = "du-verdict " + (moi ? "cm-v-ok" : "cm-v-non");
    texte("#du-verdict", `${moi ? `Bonne réponse : +${moi}.` : c ? "Pas tout à fait : +0." : "Pas de réponse : +0."} ${nom(r)} : +${leur}.`);
    texte("#du-explication", q.x || ""); $("#du-signaler").href = SU.lienErreur(q.id, q.s, q.e); $("#du-corr").hidden = false;
    $("#du-suivante").textContent = tour.i + 1 >= salle.partie.q.length ? "Voir le résultat" : "Question suivante";
    $("#du-corr").scrollIntoView({ block: "nearest" });
  }
  function majSuite(m, k) {
    const p = branche("prets", k), moi = !!p[role], b = $("#du-suivante"), reste = Math.max(0, Math.ceil((m.t0 - maintenant()) / 1000));
    b.disabled = moi;
    texte("#du-suite-etat", moi ? `En attente de ${nom(lui())} · ${reste} s` : p[lui()] ? `${nom(lui())} est prêt · suite dans ${reste} s` : `Suite dans ${reste} s`);
  }
  $("#du-suivante").addEventListener("click", () => { if (tour && tour.etape === "correction") modifier({ [`prets/${tour.cle}/${role}`]: true }); });
  // Barre du temps, points en jeu, décompte : dix fois par seconde ; et le passage d'une étape à l'autre quand l'heure arrive.
  function animer() {
    if (!tour || !salle || !salle.partie) return;
    const barre = $("#du-temps"), ms = tour.clic !== null && tour.etape === "question" ? tour.ms : performance.now() - tour.debut;
    barre.classList.toggle("du-arrete", tour.etape !== "question");
    if (tour.etape === "question") {
      const n = cran(ms); barre.style.setProperty("--reste", Math.max(0, 100 - ms / LIMITE * 100) + "%"); barre.classList.toggle("du-urgent", n <= 3);
      texte("#du-mise", tour.clic !== null ? "Réponse envoyée" : n ? `Vaut ${10 + n} points · ${Math.ceil((LIMITE - ms) / 1000)} s` : "Temps écoulé");
      if (!n) for (const b of boutons()) b.disabled = true;
    } else { barre.style.setProperty("--reste", tour.etape === "decompte" ? "100%" : "0%"); texte("#du-mise", ""); }
    if (tour.etape === "decompte") { const r = Number(salle.partie.t0) - maintenant(); texte("#du-decompte-n", r > 2600 ? "3" : r > 1600 ? "2" : r > 600 ? "1" : "Allez !"); }
  }
  setInterval(() => { if (code && tour) { rendre(); } }, 100);

  /* ---------- Arbitrage ---------- */
  const tranches = new Map(); let arbId = null;
  function arbitrer() {
    clearTimeout(arbId);
    if (!role || !salle || salle.etat !== "jeu" || !recu) return;
    const m = enCours(); if (!m) return;
    const P = salle.partie, t = maintenant(), relais = role === "a" ? 0 : RELAIS, plusTard = ms => { arbId = setTimeout(arbitrer, Math.max(20, ms)); };
    if (!connecte || Date.now() - dernierFlux > SILENCE) return plusTard(1000);
    // Correction : les deux joueurs (en ligne) sont prêts : la suite vient tout de suite.
    if (t < m.t0) {
      if (m.i === 0) return plusTard(m.t0 - t);
      const k = cle(P, m.i - 1), p = branche("prets", k), prets = ["a", "b"].every(r => p[r] || (r !== role && !enLigne(J(r))));
      if (prets && m.t0 - t > 900 && (role === "a" || !enLigne(J("a")))) return modifier({ [`res/${k}/t`]: Math.round(t + 500) });
      return m.fini ? undefined : plusTard(m.t0 - t);
    }
    if (m.fini) return;
    const k = cle(P, m.i), envoi = tranches.get(k), clics = branche("clics", k), fin = m.t0 + LIMITE + MARGE + relais;
    if (envoi !== undefined && Date.now() - envoi < RENVOI) return plusTard(RENVOI - (Date.now() - envoi) + 5);
    if (!((clics.a && clics.b && role === "a") || t >= fin)) return plusTard(Math.min(1000, fin - t + 5));
    const pts = r => clics[r] && clics[r].c === P.q[m.i].b ? valeur(Number(clics[r].ms)) : 0;
    tranches.set(k, Date.now());
    modifier({ ["res/" + k]: { a: pts("a"), b: pts("b"), t: Math.round(t + LECTURE) } }, () => tranches.delete(k));
  }

  /* ---------- Fin ---------- */
  function rendreFin() {
    const P = salle.partie, pts = points(), r = lui(), moi = pts[role], leur = pts[r], issue = moi > leur ? "v" : moi < leur ? "d" : "n", id = `${code}-${salle.cree}-${P.id}`;
    texte("#du-fin-titre", issue === "v" ? "Victoire !" : issue === "n" ? "Égalité !" : `${nom(r)} gagne`); texte("#du-fin-score", `${moi} à ${leur}`);
    const bonnes = x => P.q.filter((q, i) => { const c = branche("clics", cle(P, i))[x]; return c && c.c === q.b; }).length;
    if (finVue !== id) {
      finVue = id;
      const ep = $("#du-fin-portraits"); ep.replaceChildren(); if (MC) for (const x of issue === "v" ? [role] : issue === "d" ? [r] : [role, r]) ep.insertAdjacentHTML("beforeend", MC.avatar(valide(J(x).av) ? J(x).av : null, "grand"));
      texte("#du-fin-detail", `${P.titre} · vous : ${bonnes(role)} sur ${P.q.length} · ${nom(r)} : ${bonnes(r)} sur ${P.q.length}`);
      $("#du-recap").replaceChildren(...P.q.map((q, i) => {
        const c = branche("clics", cle(P, i)), ok = !!c[role] && c[role].c === q.b, li = el("li", "cm-f-reprise"), d = el("details"), t = el("summary");
        t.append(el("b", "cm-f-sujet", q.s || ""), el("span", "", q.e || ""), el("span", "cm-f-rep" + (ok ? "" : " du-manquee"), `${ok ? "Réussie" : "Manquée"} · bonne réponse : ${(q.o || [])[q.b] || ""}`));
        d.append(t, el("p", "", q.x || "")); li.append(d); return li;
      }));
      SU.duelFini({ id, issue, moi, lui: leur, avec: nom(r), sujet: P.titre, reponses: P.q.map((q, i) => { const c = branche("clics", cle(P, i))[role]; return [String(q.id), !!c && c.c === q.b]; }) });
      SU.finDePartie($("#du-fin-classement"), "duel-victoires", 0).catch(() => {});
      $("#du-fin-titre").focus({ preventScroll: true });
    }
    const rv = salle.revanche || {}, offert = rv[r] === P.id, demande = rv[role] === P.id, la = enLigne(J(r)), b = $("#du-revanche");
    b.disabled = demande || !la; b.textContent = demande ? "Revanche demandée" : offert ? "Accepter la revanche" : "Revanche"; b.classList.toggle("dl-revanche-offerte", offert && !demande);
    $("#du-reglages").hidden = role !== "a";
    texte("#du-fin-attente", !la ? `${nom(r)} est hors ligne.` : demande ? `En attente de ${nom(r)}…` : offert ? `${nom(r)} veut une revanche !` : "");
    if (role === "a" && demande && offert && la && B && revancheLancee !== id) { revancheLancee = id; commencer(); }
  }
  $("#du-revanche").addEventListener("click", () => { if (salle && salle.partie) modifier({ ["revanche/" + role]: salle.partie.id }); });
  $("#du-reglages").addEventListener("click", () => { if (role === "a") modifier({ etat: "salon", revanche: null }); });

  document.addEventListener("keydown", e => { if ($("#du-partie").hidden || e.altKey || e.ctrlKey || e.metaKey || !/^[1-4]$/.test(e.key)) return; repondre(Number(e.key) - 1); });
  // Reprise après un rechargement, dans le même onglet.
  const reprise = lireJ(SS, SESSION);
  if (reprise && CODE.test(reprise.code) && /^[ab]$/.test(reprise.role) && (!duLien || duLien === reprise.code)) entrer(reprise.code, reprise.role);
})();
