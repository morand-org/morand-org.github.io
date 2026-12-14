/* Test des comptes facultatifs des Capitales (/capitales/compte/, /capitales/classement/, compte/compte.js) : règles de la base
   (capitales/duel/regles.json) sur l'émulateur Firebase Realtime Database, puis plusieurs navigateurs qui se connectent par un faux
   service d'authentification (rien ne sort de la machine, pas de Google) : profil, pseudo unique, classement, synchro d'un appareil
   à l'autre, fin de partie, duel, retrait par un admin, suppression du compte.
   Demande Java et l'émulateur (npx firebase-tools setup:emulators:database), puis : node tests/compte.test.mjs
   Sans l'émulateur, le test le dit et s'arrête sans échec. */
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DOSSIER_EMU = path.join(os.homedir(), ".cache", "firebase", "emulators");
const jar = fs.existsSync(DOSSIER_EMU) && fs.readdirSync(DOSSIER_EMU).filter(f => /^firebase-database-emulator-.*\.jar$/.test(f)).sort().pop();
if (!jar) { console.log("Comptes : émulateur Firebase absent (npx firebase-tools setup:emulators:database) : test sauté."); process.exit(0); }

const portLibre = () => new Promise(ok => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });
const PORT_EMU = await portLibre();
const emu = spawn("java", ["-jar", path.join(DOSSIER_EMU, jar), "--host", "127.0.0.1", "--port", String(PORT_EMU)], { stdio: "ignore" });
const BASE_EMU = `http://127.0.0.1:${PORT_EMU}`, NS = "ns=demo-duel";
for (let k = 0; k < 80; k++) { try { if ((await fetch(`${BASE_EMU}/.json?${NS}`)).status) break; } catch (e) { /* pas encore prêt */ } await new Promise(r => setTimeout(r, 250)); }
const charge = await fetch(`${BASE_EMU}/.settings/rules.json?${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" }, body: fs.readFileSync(path.join(RACINE, "capitales/duel/regles.json")) });
const proprio = (m, chemin, v) => fetch(`${BASE_EMU}/${chemin}.json?${NS}`, { method: m, headers: { Authorization: "Bearer owner" }, body: v === undefined ? undefined : JSON.stringify(v) });
const lireBase = async chemin => (await proprio("GET", chemin)).json();

// Jetons non signés : l'émulateur les accepte (auth.uid = sub), comme le ferait Firebase avec de vrais jetons.
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
const jetonDe = (uid, fournisseur = "google.com") => `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: uid, user_id: uid, aud: "demo-duel", iss: "https://securetoken.google.com/demo-duel",
  iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 3600, firebase: { sign_in_provider: fournisseur } })}.`;

// Faux service d'authentification : signInWithIdp, compte anonyme (signUp ; « anonymeFerme » : pas encore activé dans la console),
// renouvellement, suppression.
const supprimes = [];
let anonymes = 0, anonymeFerme = false;
const auth = http.createServer((req, res) => {
  const entete = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
  if (req.method === "OPTIONS") { res.writeHead(204, entete); res.end(); return; }
  let corps = ""; req.on("data", d => corps += d); req.on("end", () => {
    const u = new URL(req.url, "http://x"), json = (code, o) => { res.writeHead(code, { ...entete, "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
    if (u.searchParams.get("key") !== "cle-de-test") return json(400, { error: { message: "API_KEY_INVALID" } });
    if (u.pathname.endsWith("/accounts:signInWithIdp")) {
      const b = JSON.parse(corps), idt = JSON.parse(new URLSearchParams(b.postBody).get("id_token")), uid = "g-" + idt.sub;
      return json(200, { localId: uid, idToken: jetonDe(uid), refreshToken: "r-" + uid, expiresIn: "3600" });
    }
    if (u.pathname.endsWith("/accounts:signUp")) {
      if (anonymeFerme) return json(400, { error: { message: "ADMIN_ONLY_OPERATION" } });
      const uid = "a-" + (++anonymes);
      return json(200, { localId: uid, idToken: jetonDe(uid, "anonymous"), refreshToken: "r-" + uid, expiresIn: "3600" });
    }
    if (u.pathname.endsWith("/token")) { const uid = new URLSearchParams(corps).get("refresh_token").slice(2); return json(200, { id_token: jetonDe(uid), refresh_token: "r-" + uid, expires_in: "3600" }); }
    if (u.pathname.endsWith("/accounts:delete")) { const t = JSON.parse(corps).idToken; supprimes.push(JSON.parse(Buffer.from(t.split(".")[1], "base64url")).user_id); return json(200, {}); }
    json(404, { error: { message: "inconnu" } });
  });
});
await new Promise(r => auth.listen(0, "127.0.0.1", r));
const PORT_AUTH = auth.address().port;

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg" };
const serveur = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const f = path.join(RACINE, p);
  if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("introuvable"); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => serveur.listen(0, "127.0.0.1", r));
const SITE = `http://127.0.0.1:${serveur.address().port}`, EMU = `?emulateur=127.0.0.1:${PORT_EMU}&emulateur-auth=127.0.0.1:${PORT_AUTH}`;

let reussis = 0, echecs = 0;
function verifier(nom, condition, detail) {
  if (condition) reussis++;
  else { echecs++; console.error(`ÉCHEC : ${nom}${detail !== undefined ? ` (${typeof detail === "string" ? detail : JSON.stringify(detail)})` : ""}`); }
}
const attendre = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 1. Règles de la base ---------- */
verifier("Règles : chargées dans l'émulateur", charge.status === 200, await charge.text());
const SV = { ".sv": "timestamp" };
async function req(m, chemin, corps, uid) {
  const r = await fetch(`${BASE_EMU}/${chemin}.json?${NS}${uid ? "&auth=" + jetonDe(uid) : ""}`, { method: m, body: corps === undefined ? undefined : JSON.stringify(corps) });
  return r.status;
}
const regle = async (nom, accepte, promesse) => { const s = await promesse; verifier(`Règles : ${nom}`, (s === 200) === accepte, `statut ${s}`); };
const profil = (uid, pseudo, av = "curieux") => ({ [`pseudos/${pseudo.toLowerCase()}`]: uid, [`joueurs/${uid}/pseudo`]: pseudo, [`joueurs/${uid}/cle`]: pseudo.toLowerCase(), [`joueurs/${uid}/avatar`]: av });
const score = (e, uid, s, pseudo, av = "curieux") => ({ [`classement/${e}/${uid}`]: { s, p: pseudo, a: av, t: SV }, [`joueurs/${uid}/scores/${e}`]: s });
await regle("sans compte, la racine est fermée", false, req("GET", ""));
await regle("le duel reste ouvert", true, req("PUT", "duels/ABCD", { cree: 1 }));
await regle("créer son profil", true, req("PATCH", "", profil("u1", "Alice"), "u1"));
await regle("pseudo trop court", false, req("PATCH", "", profil("u2", "Al"), "u2"));
await regle("pseudo déjà pris (casse différente)", false, req("PATCH", "", profil("u2", "alice"), "u2"));
await regle("clé de pseudo incohérente", false, req("PATCH", "", { "pseudos/bob": "u2", "joueurs/u2/pseudo": "Bob", "joueurs/u2/cle": "robert", "joueurs/u2/avatar": "guide" }, "u2"));
await regle("pseudo sans réservation", false, req("PATCH", "", { "joueurs/u2/pseudo": "Bob", "joueurs/u2/cle": "bob", "joueurs/u2/avatar": "guide" }, "u2"));
await regle("écrire le profil d'un autre", false, req("PATCH", "", profil("u1", "Mallory"), "u2"));
await regle("champ inconnu dans un profil", false, req("PATCH", "", { "joueurs/u1/courriel": "x" }, "u1"));
await regle("un deuxième joueur se crée", true, req("PATCH", "", profil("u2", "Bob", "guide"), "u2"));
await regle("lire son profil", true, req("GET", "joueurs/u1", undefined, "u1"));
await regle("lire le profil d'un autre", false, req("GET", "joueurs/u1", undefined, "u2"));
await regle("voler le pseudo d'un autre", false, req("PUT", "pseudos/alice", "u2", "u2"));
await regle("effacer le pseudo d'un autre", false, req("DELETE", "pseudos/alice", undefined, "u2"));
await regle("se renommer (l'ancien pseudo est libéré)", true, req("PATCH", "", { ...profil("u1", "Alicia"), "pseudos/alice": null }, "u1"));
await regle("reprendre un pseudo libéré", true, req("PATCH", "", { ...profil("u2", "Alice", "guide"), "pseudos/bob": null }, "u2"));
await regle("écrire son progrès", true, req("PUT", "progres/u1", { d: "{}", t: SV }, "u1"));
await regle("lire le progrès d'un autre", false, req("GET", "progres/u1", undefined, "u2"));
await regle("progrès trop gros", false, req("PUT", "progres/u1", { d: "x".repeat(500001), t: SV }, "u1"));
await regle("score valide", true, req("PATCH", "", score("chrono-capitale-choix-120", "u1", 40, "Alicia"), "u1"));
await regle("classement lisible sans compte, trié", true, fetch(`${BASE_EMU}/classement/chrono-capitale-choix-120.json?${NS}&orderBy=%22s%22&limitToLast=50`).then(r => r.status));
await regle("score en baisse", false, req("PATCH", "", score("chrono-capitale-choix-120", "u1", 30, "Alicia"), "u1"));
await regle("score en hausse", true, req("PATCH", "", score("chrono-capitale-choix-120", "u1", 55, "Alicia"), "u1"));
await regle("plus d'une bonne réponse par seconde (121 en 2 min)", false, req("PATCH", "", score("chrono-capitale-choix-120", "u1", 121, "Alicia"), "u1"));
await regle("série de 196 (plus que de pays)", false, req("PATCH", "", score("serie-carte", "u1", 196, "Alicia"), "u1"));
await regle("série de 195", true, req("PATCH", "", score("serie-carte", "u1", 195, "Alicia"), "u1"));
await regle("score à virgule", false, req("PATCH", "", score("serie-drapeau", "u1", 12.5, "Alicia"), "u1"));
await regle("épreuve inconnue", false, req("PATCH", "", score("chrono-capitale-choix-60", "u1", 5, "Alicia"), "u1"));
await regle("pseudo d'un autre sur son score", false, req("PATCH", "", score("serie-drapeau", "u1", 12, "Bob"), "u1"));
await regle("portrait qui n'est pas le sien", false, req("PATCH", "", score("serie-drapeau", "u1", 12, "Alicia", "guide"), "u1"));
await regle("écrire le score d'un autre", false, req("PATCH", "", { "classement/serie-drapeau/u2": { s: 12, p: "Alice", a: "guide", t: SV } }, "u1"));
await regle("score sans compte", false, req("PUT", "classement/serie-drapeau/u9", { s: 12, p: "X", a: "guide", t: SV }));
await regle("effacer le score d'un autre", false, req("DELETE", "classement/chrono-capitale-choix-120/u1", undefined, "u2"));
await regle("champ en trop dans un score", false, req("PUT", "classement/serie-drapeau/u1", { s: 12, p: "Alicia", a: "curieux", t: SV, x: 1 }, "u1"));
await regle("pseudo et portrait mis à jour au classement", true, req("PATCH", "classement/chrono-capitale-choix-120/u1", { p: "Alicia", a: "curieux" }, "u1"));
await regle("duel : première victoire", true, req("PATCH", "", { ...score("duel-victoires", "u1", 1, "Alicia"), ...score("duel-points", "u1", 120, "Alicia") }, "u1"));
await regle("duel : deuxième moins de 20 s après", false, req("PATCH", "", score("duel-victoires", "u1", 2, "Alicia"), "u1"));
await proprio("PATCH", "classement/duel-victoires/u1", { t: Date.now() - 30000 }); await proprio("PATCH", "classement/duel-points/u1", { t: Date.now() - 30000 });
await regle("duel : deux victoires d'un coup", false, req("PATCH", "", score("duel-victoires", "u1", 3, "Alicia"), "u1"));
await regle("duel : plus de 600 points d'un coup", false, req("PATCH", "", score("duel-points", "u1", 721, "Alicia"), "u1"));
await regle("duel : partie suivante", true, req("PATCH", "", { ...score("duel-victoires", "u1", 2, "Alicia"), ...score("duel-points", "u1", 400, "Alicia") }, "u1"));
await regle("duel : deux victoires d'entrée", false, req("PATCH", "", score("duel-victoires", "u2", 2, "Alice", "guide"), "u2"));
// Bilan public des duels (duelistes) : une partie par écriture, 20 s d'écart ; ses victoires suivent celles du classement.
const fiche = (v, d, n, sc, sm, m) => ({ v, d, n, sc, sm, m, t: SV });
const vieillirBilan = uid => proprio("PATCH", `duelistes/${uid}`, { t: Date.now() - 30000 });
const bilanU1 = (nom, accepte, f) => regle(`bilan : ${nom}`, accepte, req("PUT", "duelistes/u1", f, "u1"));
await bilanU1("victoires différentes du classement", false, fiche(3, 0, 0, 3, 3, 0));
await bilanU1("série inventée au départ", false, fiche(2, 0, 0, 5, 5, 0));
await bilanU1("fiche de départ (les victoires d'avant, d'affilée)", true, fiche(2, 0, 0, 2, 2, 0));
await regle("bilan : lisible sans compte", true, fetch(`${BASE_EMU}/duelistes.json?${NS}`).then(r => r.status));
await regle("bilan : écrire celui d'un autre", false, req("PUT", "duelistes/u1", fiche(2, 1, 0, 0, 2, 0), "u2"));
await regle("bilan : sans profil", false, req("PUT", "duelistes/u9", fiche(0, 1, 0, 0, 0, 0), "u9"));
await bilanU1("défaite moins de 20 s après", false, fiche(2, 1, 0, 0, 2, 0));
await vieillirBilan("u1");
await bilanU1("deux défaites d'un coup", false, fiche(2, 2, 0, 0, 2, 0));
await bilanU1("défaite et nulle d'un coup", false, fiche(2, 1, 1, 0, 2, 0));
await bilanU1("défaite qui garde la série", false, fiche(2, 1, 0, 2, 2, 0));
await bilanU1("meilleure série effacée", false, fiche(2, 1, 0, 0, 1, 0));
await bilanU1("meilleure partie de plus de 600 points", false, fiche(2, 1, 0, 0, 2, 601));
await bilanU1("champ en trop", false, { ...fiche(2, 1, 0, 0, 2, 0), x: 1 });
await bilanU1("défaite", true, fiche(2, 1, 0, 0, 2, 350));
await vieillirBilan("u1");
await bilanU1("meilleure partie en baisse", false, fiche(2, 1, 1, 0, 2, 300));
await bilanU1("victoire sans le classement", false, fiche(3, 1, 0, 1, 2, 350));
await proprio("PATCH", "classement/duel-victoires/u1", { t: Date.now() - 30000 });
await regle("bilan : victoire et classement dans la même écriture", true, req("PATCH", "", { ...score("duel-victoires", "u1", 3, "Alicia"), "duelistes/u1": fiche(3, 1, 0, 1, 2, 420) }, "u1"));
await vieillirBilan("u1");
await bilanU1("nulle", true, fiche(3, 1, 1, 0, 2, 420));
// Victoires ajoutées à la main au classement (console) : elles prolongent la série en cours.
await proprio("PATCH", "", { "classement/duel-victoires/u1/s": 6, "classement/duel-victoires/u1/t": Date.now() - 30000, "joueurs/u1/scores/duel-victoires": 6 }); await vieillirBilan("u1");
await regle("bilan : victoires ajoutées à la main, série gonflée", false, req("PATCH", "", { ...score("duel-victoires", "u1", 7, "Alicia"), "duelistes/u1": fiche(7, 1, 1, 5, 5, 420) }, "u1"));
await regle("bilan : victoires ajoutées à la main, la série les compte", true, req("PATCH", "", { ...score("duel-victoires", "u1", 7, "Alicia"), "duelistes/u1": fiche(7, 1, 1, 4, 4, 420) }, "u1"));
await proprio("PUT", "admins/u2", true);
await regle("lire son statut d'admin", true, req("GET", "admins/u2", undefined, "u2"));
await regle("lire le statut d'admin d'un autre", false, req("GET", "admins/u2", undefined, "u1"));
await regle("se nommer admin", false, req("PUT", "admins/u1", true, "u1"));
await regle("un joueur ne peut pas bannir", false, req("PUT", "bannis/u2", true, "u1"));
await regle("l'admin retire un joueur", true, req("PATCH", "", { "bannis/u1": true, "classement/chrono-capitale-choix-120/u1": null, "classement/serie-carte/u1": null, "duelistes/u1": null }, "u2"));
await regle("bilan : un joueur retiré ne le réécrit pas", false, req("PUT", "duelistes/u1", fiche(7, 2, 1, 0, 4, 420), "u1"));
await regle("l'admin ne peut pas écrire un score à la place d'un autre", false, req("PUT", "classement/serie-drapeau/u1", { s: 1, p: "Alicia", a: "curieux", t: SV }, "u2"));
await regle("un joueur retiré ne revient pas au classement", false, req("PATCH", "", score("serie-carte", "u1", 10, "Alicia"), "u1"));
const toutU1 = { "joueurs/u1": null, "progres/u1": null, "pseudos/alicia": null, "duelistes/u1": null };
for (const e of ["chrono-capitale-choix-120", "chrono-drapeau-300", "serie-carte", "serie-drapeau", "duel-victoires", "duel-points"]) toutU1[`classement/${e}/u1`] = null;
await regle("supprimer tout son compte d'un coup (même retiré)", true, req("PATCH", "", toutU1, "u1"));
await proprio("PUT", "", null);   // base vide pour la suite

/* ---------- 2. Navigateurs ---------- */
const nav = await chromium.launch();
const erreurs = [];
async function appareil(nom) {
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, colorScheme: process.env.SOMBRE ? "dark" : "light", bypassCSP: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", e => erreurs.push(`${nom} : ${e}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) erreurs.push(`${nom} : ${m.text()}`); });
  p.on("dialog", d => d.accept());
  return { ctx, p };
}
// Connexion par le bouton Google (faux service : le « sub » vient de sessionStorage).
async function connecter(p, sub) {
  await p.evaluate(s => sessionStorage.setItem("morand-emu-sub", s), sub);
  await p.click("[data-compte=connecter]");
  await p.waitForURL(/\/capitales\//, { timeout: 10000 });
}
const RECORDS = { "chrono|choix|tous|120": 42, "drapeau|serie|tous|": 17, "chrono|choix|Europe|120": 30, "libre|choix|tous|": 12 };

try {
  // Comptes fermés (clé et ID client vides dans config.js) : rien ne s'affiche.
  const Z = await appareil("fermé");
  await Z.ctx.route("**/capitales/duel/config.js", r => r.fulfill({ contentType: "text/javascript", body: 'window.DUEL_BASE = ""; window.CAPITALES_CLE = ""; window.CAPITALES_GOOGLE = "";' }));
  await Z.p.goto(SITE + "/capitales/");
  await Z.p.waitForFunction(() => window.MorandCompte);
  verifier("Comptes fermés : pas de barre de compte sur l'accueil", await Z.p.evaluate(() => document.querySelector("[data-compte-zone]").hidden && !MorandCompte.disponible));
  await Z.p.goto(SITE + "/capitales/compte/");
  verifier("Comptes fermés : la page du compte le dit", await Z.p.isVisible("#mc-ferme"));
  await Z.ctx.close();

  // Alice : records déjà faits sur son téléphone, puis connexion depuis l'accueil.
  const A = await appareil("Alice"), a = A.p;
  await a.goto(SITE + "/capitales/" + EMU);
  await a.evaluate(r => localStorage.setItem("morand-capitales-v1", JSON.stringify({ records: r, etoiles: { capitale: ["France"] }, cotes: {}, maj: 1000 })), RECORDS);
  await a.reload();
  await a.waitForSelector("[data-compte-zone]:not([hidden]) [data-compte=connecter]");
  verifier("Accueil : bouton « Se connecter » et lien Classement", await a.isVisible(".mc-lien-classement") && /facultatif/.test(await a.textContent("[data-compte-pastille]")));
  await connecter(a, "alice");
  await a.waitForSelector("#mc-profil:not([hidden])");
  verifier("Première connexion : on arrive au choix du pseudo et du portrait (15 portraits)", await a.locator(".mc-portrait").count() === 15);
  await a.fill("#mc-pseudo", "Alice"); await a.click("#mc-enregistrer");
  await a.waitForFunction(() => /portrait/.test(document.querySelector("#mc-message").textContent));
  verifier("Profil : un portrait est obligatoire", true);
  await a.fill("#mc-pseudo", "Al"); await a.click(".mc-portrait:has(input[value=aviatrice])"); await a.click("#mc-enregistrer");
  await a.waitForFunction(() => /3 à 16/.test(document.querySelector("#mc-message").textContent));
  verifier("Profil : pseudo trop court refusé", true);
  await a.fill("#mc-pseudo", "Alice"); await a.click("#mc-enregistrer");
  await a.waitForSelector("#mc-moi:not([hidden])");
  await a.waitForFunction(() => [...document.querySelectorAll("#mc-scores [data-rang]")].every(x => /sur/.test(x.textContent)));
  const vueA = await a.evaluate(() => ({ pseudo: document.querySelector("#mc-moi-pseudo").textContent, img: document.querySelector("#mc-moi-avatar img").getAttribute("src"),
    scores: [...document.querySelectorAll("#mc-scores li")].map(li => li.textContent.replace(/\s+/g, " ").trim()), reprendre: document.querySelector("a.mc-bouton[href='/capitales/']") !== null }));
  verifier("Profil créé : pseudo, portrait, records de l'appareil au classement (tous les pays seulement)", vueA.pseudo === "Alice" && /aviatrice\.webp$/.test(vueA.img)
    && vueA.scores.length === 2 && vueA.scores.some(t => /Capitales · choix multiples · 2 min.*42 bonnes réponses.*1er sur 1/.test(t)) && vueA.scores.some(t => /Drapeaux · série.*17 de suite/.test(t)), vueA);
  verifier("Profil créé : lien pour reprendre où l'on était", vueA.reprendre);
  const baseA = await lireBase("");
  const uidA = "g-alice";
  verifier("Base : profil, pseudo réservé, scores et progrès d'Alice", baseA.joueurs[uidA].pseudo === "Alice" && baseA.pseudos.alice === uidA
    && baseA.classement["chrono-capitale-choix-120"][uidA].s === 42 && baseA.classement["serie-drapeau"][uidA].s === 17 && /"France"/.test(baseA.progres[uidA].d), Object.keys(baseA));
  verifier("Base : pas de nom, pas de courriel", !/courriel|email|@/.test(JSON.stringify(baseA.joueurs)));

  await a.goto(SITE + "/capitales/");
  await a.waitForSelector(".mc-moi");
  verifier("Accueil : pastille avec le portrait et le pseudo", /Alice/.test(await a.textContent(".mc-moi")) && await a.locator(".mc-moi img.mc-avatar").count() === 1);

  // Bob : pseudo déjà pris, puis un autre ; un meilleur score.
  const B = await appareil("Bob"), b = B.p;
  await b.goto(SITE + "/capitales/compte/" + EMU);
  await b.waitForSelector("#mc-dehors:not([hidden]) [data-compte=connecter]");
  verifier("Page du compte : explique le compte facultatif avant la connexion", /ni votre nom, ni votre courriel/.test(await b.textContent("#mc-dehors")));
  await b.evaluate(() => localStorage.setItem("morand-capitales-v1", JSON.stringify({ records: { "chrono|choix|tous|120": 50 }, maj: 1000 })));
  await connecter(b, "bob");
  await b.waitForSelector("#mc-profil:not([hidden])");
  await b.fill("#mc-pseudo", "ALICE"); await b.click(".mc-portrait:has(input[value=guide])"); await b.click("#mc-enregistrer");
  await b.waitForFunction(() => /déjà pris/.test(document.querySelector("#mc-message").textContent));
  verifier("Profil : un pseudo déjà pris (casse différente) est refusé", true);
  await b.fill("#mc-pseudo", "Bob"); await b.click("#mc-enregistrer");
  await b.waitForSelector("#mc-moi:not([hidden])");

  // Classement
  await a.goto(SITE + "/capitales/classement/#chrono-capitale-choix-120");
  await a.waitForSelector(".mc-ligne");
  const cl = await a.evaluate(() => [...document.querySelectorAll(".mc-ligne")].map(l => [l.querySelector(".mc-rang").textContent, l.querySelector(".mc-nom").textContent, l.querySelector(".mc-score").textContent, l.classList.contains("mc-c-moi"), !!l.querySelector("img.mc-avatar")]));
  verifier("Classement : Bob 1er (50), Alice 2e (42, en surbrillance), avec portraits", JSON.stringify(cl) === JSON.stringify([["1", "Bob", "50bonnes réponses", false, true], ["2", "Alice (vous)", "42bonnes réponses", true, true]]), cl);
  await a.click("#mc-type label:has(input[value=serie])");
  await a.selectOption("#mc-quiz", "drapeau");
  await a.waitForFunction(() => location.hash === "#serie-drapeau" && document.querySelector(".mc-ligne .mc-nom") && /Drapeaux · série/.test(document.querySelector("#mc-epreuve").textContent));
  verifier("Classement : changer d'épreuve met l'adresse à jour (#serie-drapeau)", /Alice/.test(await a.textContent(".mc-ligne .mc-nom")));
  await a.selectOption("#mc-quiz", "carte");
  await a.waitForFunction(() => /Personne encore/.test(document.querySelector("#mc-tableau").textContent));
  verifier("Classement : épreuve vide", true);

  // Deuxième appareil d'Alice : le progrès arrive, puis repart.
  const A2 = await appareil("Alice, tablette"), a2 = A2.p;
  await a2.goto(SITE + "/capitales/compte/" + EMU);
  await a2.waitForSelector("[data-compte=connecter]");
  await connecter(a2, "alice");
  await a2.waitForSelector("#mc-moi:not([hidden])");
  const recu = await a2.evaluate(() => JSON.parse(localStorage.getItem("morand-capitales-v1")));
  verifier("Synchro : le deuxième appareil reçoit records et étoiles", recu.records["chrono|choix|tous|120"] === 42 && recu.records["chrono|choix|Europe|120"] === 30 && recu.etoiles.capitale.includes("France"), recu);
  await a2.goto(SITE + "/capitales/");
  await a2.waitForSelector(".mc-moi");
  await a2.evaluate(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1")); m.records["chrono|tape|tous|300"] = 25; m.maj = Date.now();
    localStorage.setItem("morand-capitales-v1", JSON.stringify(m)); document.dispatchEvent(new CustomEvent("morand-capitales-ecrit")); });
  await attendre(1800);
  await a.goto(SITE + "/capitales/");
  await a.waitForFunction(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1")); return m.records["chrono|tape|tous|300"] === 25; }, null, { timeout: 8000 });
  verifier("Synchro : un record fait sur la tablette arrive sur le téléphone", true);
  let c300 = null;
  for (let k = 0; k < 25 && !c300; k++) { c300 = await lireBase(`classement/chrono-capitale-tape-300/${uidA}`); if (!c300) await attendre(200); }
  verifier("Synchro : ce record entre aussi au classement", c300 && c300.s === 25, c300);

  // Fin de partie : série des capitales, une bonne réponse puis une erreur (lancée depuis l'écran de réglages du quiz).
  const serieCapitales = async pg => { await pg.click("[data-jeu=capitale]"); await pg.check("input[name=cp-mode][value=serie]", { force: true });
    await pg.check("input[name=cp-reponse][value=choix]", { force: true }); await pg.selectOption("#cp-continent", ""); await pg.click("#cp-commencer"); };
  await serieCapitales(a);
  await a.waitForSelector("#cp-choix .cp-option");
  const bonne = await a.evaluate(async () => (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === document.querySelector("#cp-pays").textContent).capitales[0]);
  const pays1 = await a.textContent("#cp-pays");
  await a.click(`#cp-choix .cp-option[data-c="${bonne}"]`);
  await a.click("#cp-suivante");
  await a.waitForFunction(p => document.querySelector("#cp-pays").textContent !== p && [...document.querySelectorAll("#cp-choix .cp-option")].some(o => !o.disabled), pays1);
  const mauvaise = await a.evaluate(async () => { const p = (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === document.querySelector("#cp-pays").textContent);
    return [...document.querySelectorAll("#cp-choix .cp-option")].map(o => o.dataset.c).find(c => !p.capitales.includes(c)); });
  await a.click(`#cp-choix .cp-option[data-c="${mauvaise}"]`);
  await a.click("#cp-suivante");
  await a.waitForFunction(() => /au classement/.test(document.querySelector("#cp-fin-classement").textContent), null, { timeout: 8000 });
  verifier("Fin de partie : rang au classement et lien", /1er sur 1 au classement/.test(await a.textContent("#cp-fin-classement")) && await a.locator("#cp-fin-classement a[href='/capitales/classement/#serie-capitale-choix']").count() === 1, await a.textContent("#cp-fin-classement"));

  // Jeux du jour : une seule partie par jour au classement (Palette, Défi du jour); Silhouettes au contre-la-montre et en série.
  const jourA = await a.evaluate(() => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto" }).format(new Date()).replace(/-/g, ""));
  const du = await a.evaluate(async j => {
    const C = MorandCompte, r = {};
    r.palette = !!(await C.soumettre(`palette-${j}`, 4 * 100000 - 75));      // trouvé en 3 essais, en 1 min 15
    r.palette2 = !!(await C.soumettre(`palette-${j}`, 5 * 100000 - 10));     // un autre essai le même jour : refusé
    r.defi = !!(await C.soumettre(`defi-${j}`, 8 * 100000 - 64));            // 8 sur 10 en 1 min 04
    r.defiTrop = !!(await C.soumettre("defi-20261201", 1000001));             // impossible : refusé
    r.sil = !!(await C.soumettre("chrono-silhouette-120", 17));
    r.silTrop = !!(await C.soumettre("chrono-silhouette-300", 301));          // plus de bonnes réponses que de secondes : refusé
    r.silSerie = !!(await C.soumettre("serie-silhouette", 12));
    r.affiche = [C.affiche(`palette-${j}`, 4 * 100000 - 75), C.affiche(`defi-${j}`, 8 * 100000 - 64)];
    r.noms = [C.nomEpreuve(`palette-${j}`), C.nomEpreuve(`defi-${j}`), C.nomEpreuve("chrono-silhouette-120"), C.nomEpreuve("serie-silhouette")];
    return r;
  }, jourA);
  const clJour = await lireBase("classement");
  verifier("Jeux du jour : Palette et Défi du jour entrent au classement du jour, une seule fois par jour; scores impossibles refusés",
    du.palette && !du.palette2 && du.defi && !du.defiTrop && clJour[`palette-${jourA}`]["g-alice"].s === 399925 && clJour[`defi-${jourA}`]["g-alice"].s === 799936 && !clJour["defi-20261201"], { du, cl: Object.keys(clJour) });
  verifier("Jeux du jour : scores lisibles (3/6 essais · 1 min 15; 8/10 · 1 min 04) et noms des épreuves",
    JSON.stringify(du.affiche) === JSON.stringify([{ v: "3/6", u: "essais · 1 min 15" }, { v: "8/10", u: "1 min 04" }])
    && du.noms[0].startsWith("Palette · ") && du.noms[1].startsWith("Défi du jour · ") && du.noms[2] === "Silhouettes · 2 min" && du.noms[3] === "Silhouettes · série", du);
  verifier("Silhouettes : contre-la-montre et série au classement (bornes respectées)", du.sil && !du.silTrop && du.silSerie && clJour["chrono-silhouette-120"]["g-alice"].s === 17 && clJour["serie-silhouette"]["g-alice"].s === 12, du);

  // Fin de partie sans compte : invitation à se connecter.
  const N = await appareil("anonyme"), n = N.p;
  await n.goto(SITE + "/capitales/" + EMU);
  await n.waitForSelector("[data-jeu=capitale]");
  await serieCapitales(n);
  await n.waitForSelector("#cp-choix .cp-option");
  const faux = await n.evaluate(async () => { const p = (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === document.querySelector("#cp-pays").textContent);
    return [...document.querySelectorAll("#cp-choix .cp-option")].map(o => o.dataset.c).find(c => !p.capitales.includes(c)); });
  await n.click(`#cp-choix .cp-option[data-c="${faux}"]`); await n.click("#cp-suivante");
  await n.waitForSelector("#cp-fin-classement:not([hidden]) [data-compte=connecter]");
  verifier("Fin de partie sans compte : « Entrez au classement » avec le bouton Google", /Entrez au classement/.test(await n.textContent("#cp-fin-classement")));
  await N.ctx.close();

  // Duel : victoires et points, une seule fois par partie.
  await b.goto(SITE + "/capitales/duel/" + EMU);
  await b.waitForFunction(() => window.MorandCompte && MorandCompte.session() && MorandCompte.session().profil);
  // Avec un compte : le pseudo et le portrait du profil, fixes (ils se changent dans Mon compte) ; ni champ de nom ni choix de portrait.
  const idDuel = await b.evaluate(() => ({ profil: MorandCompte.session().profil.avatar, nom: document.querySelector("#dl-moi-nom").textContent,
    img: (document.querySelector("#dl-moi-portrait img") || { getAttribute: () => "" }).getAttribute("src"), bas: document.querySelector("#dl-moi-bas").textContent,
    lien: (document.querySelector("#dl-moi-bas a") || {}).getAttribute?.("href"), champ: !!document.querySelector("#dl-nom, #dl-portraits, #dl-autre-nom") }));
  verifier("Duel : avec un compte, le pseudo et le portrait du profil, sans champ de nom ni choix de portrait (à changer dans Mon compte)",
    idDuel.nom === "Bob" && idDuel.profil && idDuel.img.endsWith(`/avatars/${idDuel.profil}.webp`) && idDuel.bas === "Modifier dans Mon compte" && idDuel.lien === "/capitales/compte/" && !idDuel.champ, idDuel);
  await b.evaluate(() => MorandCompte.duel({ id: "TEST-1-1", victoire: true, points: 87 }));
  await b.evaluate(() => MorandCompte.duel({ id: "TEST-1-1", victoire: true, points: 87 }));
  const dv = await lireBase("classement/duel-victoires/g-bob"), dp = await lireBase("classement/duel-points/g-bob");
  verifier("Duel : une victoire et 87 points au classement, comptés une seule fois", dv && dv.s === 1 && dp && dp.s === 87, { dv, dp });
  const f1 = await lireBase("duelistes/g-bob");
  verifier("Bilan : ouvert avec la première victoire (1 partie, série de 1, meilleure partie 87)", f1 && f1.v === 1 && f1.d === 0 && f1.n === 0 && f1.sc === 1 && f1.sm === 1 && f1.m === 87, f1);
  // Une partie de 30 questions (569 points) : la victoire compte tout de suite ; les points partent par tranches de 300 au plus,
  // le reste attend sur l'appareil (la base n'accepte qu'un envoi toutes les 20 s) et repart ensuite.
  // Plus de 20 s après le dernier envoi (le bilan public aussi, quand une partie y entre).
  const vieillir = async (...e) => { for (const x of e) await proprio("PATCH", `classement/${x}/g-bob`, { t: Date.now() - 30000 });
    if (e.includes("duel-victoires") && await lireBase("duelistes/g-bob")) await proprio("PATCH", "duelistes/g-bob", { t: Date.now() - 30000 }); };
  const attente = () => b.evaluate(() => JSON.parse(localStorage.getItem("morand-compte-duels-attente") || "{}"));
  await vieillir("duel-victoires", "duel-points");
  await b.evaluate(() => MorandCompte.duel({ id: "TEST-1-2", victoire: true, points: 569 }));
  const d2 = { v: (await lireBase("classement/duel-victoires/g-bob")).s, p: (await lireBase("classement/duel-points/g-bob")).s, miroir: await lireBase("joueurs/g-bob/scores/duel-victoires"), attente: await attente() };
  await b.evaluate(() => MorandCompte.envoyerDuels());   // moins de 20 s après : refusé, le reste attend toujours
  d2.tropTot = (await lireBase("classement/duel-points/g-bob")).s;
  await vieillir("duel-points");
  await b.evaluate(() => MorandCompte.envoyerDuels());
  d2.ensuite = { p: (await lireBase("classement/duel-points/g-bob")).s, attente: await attente() };
  verifier("Duel de 569 points : victoire comptée tout de suite, points par tranches de 300 (387 puis 656), le reste gardé sur l'appareil jusqu'à son envoi",
    d2.v === 2 && d2.miroir === 2 && d2.p === 387 && d2.attente["g-bob"] && d2.attente["g-bob"].p === 269 && !d2.attente["g-bob"].v && d2.tropTot === 387
    && d2.ensuite.p === 656 && !d2.ensuite.attente["g-bob"], d2);
  // Points refusés (envoi trop rapproché) : la victoire passe quand même ; les points suivent plus tard.
  await vieillir("duel-victoires");
  await b.evaluate(() => MorandCompte.duel({ id: "TEST-1-3", victoire: true, points: 50 }));
  const d3 = { v: (await lireBase("classement/duel-victoires/g-bob")).s, p: (await lireBase("classement/duel-points/g-bob")).s, attente: (await attente())["g-bob"] };
  await vieillir("duel-points"); await b.evaluate(() => MorandCompte.envoyerDuels());
  d3.ensuite = (await lireBase("classement/duel-points/g-bob")).s;
  verifier("Duel : des points refusés ne font plus perdre la victoire (envoyés à part, puis plus tard)",
    d3.v === 3 && d3.p === 656 && d3.attente && d3.attente.p === 50 && d3.ensuite === 706, d3);

  // Invité du duel (sans compte) : à la fin d'un premier duel, un compte anonyme réserve son nom au hasard et l'inscrit au classement.
  const G = await appareil("invité"), g = G.p;
  await proprio("PATCH", "", profil("u-autre", "Gnou matinal"));   // le nom de l'invité est déjà pris par un autre joueur
  await g.goto(SITE + "/capitales/duel/" + EMU);
  await g.evaluate(() => localStorage.setItem("morand-duel-invite", JSON.stringify({ nom: "Gnou matinal", av: "guide" })));
  await g.reload();
  await g.waitForFunction(() => document.querySelector("#dl-moi-nom").textContent === "Gnou matinal");
  verifier("Invité : son nom au hasard, gardé sur l'appareil", (await g.textContent("#dl-moi-bas")) === "Un autre nom · Se connecter");
  const invDuel = (id, victoire, points) => g.evaluate(([id, victoire, points]) =>
    MorandCompte.duel({ id, victoire, points, invite: { nom: "Gnou matinal", av: "guide", autreNom: () => "Lynx futé" } }), [id, victoire, points]);
  anonymeFerme = true;
  await invDuel("INV-0", true, 50);
  const ferme = { session: await g.evaluate(() => MorandCompte.invite()), v: await lireBase("classement/duel-victoires"), anonymes };
  verifier("Invité : connexion anonyme pas encore activée, rien ne casse et rien n'entre au classement",
    ferme.session === null && !Object.keys(ferme.v || {}).some(u => u.startsWith("a-")) && (await g.textContent("#dl-moi-nom")) === "Gnou matinal", ferme);
  anonymeFerme = false;
  await invDuel("INV-1", true, 120);
  await invDuel("INV-1", true, 120);   // la même partie : comptée une seule fois
  const inv = await g.evaluate(() => MorandCompte.invite()), u = inv && inv.uid;
  const iv = await lireBase(""), cv = (iv.classement["duel-victoires"] || {})[u], cp = (iv.classement["duel-points"] || {})[u];
  verifier("Invité : compte anonyme et nom réservé (pris : un autre nom)", /^a-\d+$/.test(u || "") && inv.profil.pseudo === "Lynx futé" && iv.pseudos["lynx futé"] === u
    && iv.pseudos["gnou matinal"] === "u-autre" && iv.joueurs[u].avatar === "guide", { inv, pseudos: iv.pseudos });
  verifier("Invité : victoire et points au classement sous ce nom, une seule fois par partie",
    cv && cv.s === 1 && cv.p === "Lynx futé" && cv.a === "guide" && cp && cp.s === 120, { cv, cp });
  await g.waitForFunction(() => document.querySelector("#dl-moi-nom").textContent === "Lynx futé");
  verifier("Invité : la page du duel montre le nom réservé, gardé sur l'appareil",
    (await g.evaluate(() => JSON.parse(localStorage.getItem("morand-duel-invite")).nom)) === "Lynx futé");
  await g.reload();
  await g.waitForSelector("#dl-top-accueil:not([hidden])");
  const topInv = await g.evaluate(() => { const e = document.querySelector("#dl-top-accueil"), m = e.querySelector(".dl-top-moi");
    return { moi: m ? m.textContent : "", vous: (e.querySelector(".dl-top-vous") || {}).textContent || "" }; });
  verifier("Invité : surligné parmi les meilleurs duellistes (ou son rang)", /Lynx futé \(vous\)/.test(topInv.moi) || /^Vous : /.test(topInv.vous), topInv);
  // « Un autre nom » : le nouveau nom est réservé, l'ancien libéré, et les lignes du classement le suivent.
  await g.click("#dl-autre-nom");
  await g.waitForFunction(() => document.querySelector("#dl-moi-nom").textContent !== "Lynx futé" && !document.querySelector("#dl-autre-nom").disabled);
  const nomNeuf = await g.textContent("#dl-moi-nom"), inv2 = await g.evaluate(() => MorandCompte.invite()), iv2 = await lireBase("");
  verifier("Invité : « Un autre nom » renomme ses lignes du classement",
    inv2.uid === u && inv2.profil.pseudo === nomNeuf && iv2.pseudos[nomNeuf.toLowerCase()] === u && !iv2.pseudos["lynx futé"]
    && iv2.classement["duel-victoires"][u].p === nomNeuf && iv2.classement["duel-points"][u].a === inv2.profil.avatar && iv2.classement["duel-points"][u].s === 120,
    { nomNeuf, profil: inv2.profil, v: iv2.classement["duel-victoires"][u] });
  // Partie suivante (plus de 20 s après) : les points s'ajoutent, sans nouveau compte.
  await proprio("PATCH", `classement/duel-victoires/${u}`, { t: Date.now() - 30000 }); await proprio("PATCH", `classement/duel-points/${u}`, { t: Date.now() - 30000 });
  await proprio("PATCH", `duelistes/${u}`, { t: Date.now() - 30000 });
  await g.evaluate(nom => MorandCompte.duel({ id: "INV-2", victoire: false, points: 80, invite: { nom, av: "guide" } }), nomNeuf);
  verifier("Invité : partie suivante ajoutée au même nom", (await lireBase(`classement/duel-points/${u}`)).s === 200
    && (await lireBase(`classement/duel-victoires/${u}`)).s === 1 && anonymes === 1, { anonymes });
  const fInv = await lireBase(`duelistes/${u}`);
  verifier("Invité : sa défaite entre dans son bilan (1 victoire, 1 défaite)", fInv && fInv.v === 1 && fInv.d === 1 && fInv.sc === 0 && fInv.sm === 1, fInv);
  await g.goto(SITE + "/capitales/classement/#duel-points");
  await g.waitForSelector(".mc-c-moi");
  verifier("Invité : sa ligne surlignée dans le classement", (await g.textContent(".mc-c-moi .mc-nom")) === `${nomNeuf} (vous)`);
  // Avec un compte, la fin d'un duel crédite le compte, jamais un invité.
  await vieillir("duel-victoires");
  await b.evaluate(() => MorandCompte.duel({ id: "TEST-1-4", victoire: false, points: 0, invite: { nom: "Pirate", av: "guide" } }));
  verifier("Duel avec un compte : pas d'invité créé", (await b.evaluate(() => MorandCompte.invite())) === null && !(await lireBase("pseudos/pirate")) && anonymes === 1);
  // Une défaite, puis une nulle : le bilan de Bob (3 victoires d'affilée, puis la série coupée).
  const f4 = await lireBase("duelistes/g-bob");
  await vieillir("duel-victoires", "duel-points");
  await b.evaluate(() => MorandCompte.duel({ id: "TEST-1-5", victoire: false, nul: true, points: 200 }));
  const f5 = await lireBase("duelistes/g-bob"), p5 = (await lireBase("classement/duel-points/g-bob")).s;
  verifier("Bilan : une défaite puis une nulle (3 victoires, 1 défaite, 1 nulle ; série en cours 0, meilleure 3, meilleure partie 569)",
    f4 && f4.d === 1 && f4.sc === 0 && f4.sm === 3 && f5 && f5.v === 3 && f5.d === 1 && f5.n === 1 && f5.sc === 0 && f5.sm === 3 && f5.m === 569 && p5 === 906, { f4, f5, p5 });
  // Classement des duels : « N parties · X % » sous chaque joueur ; toucher une ligne ouvre son profil.
  await b.goto(SITE + "/capitales/classement/#duel-victoires");
  await b.waitForFunction(() => document.querySelectorAll(".mc-ligne .mc-bilan-ligne").length >= 2);
  const lignesDuel = await b.evaluate(() => [...document.querySelectorAll(".mc-ligne")].map(l => [l.querySelector(".mc-nom").textContent, (l.querySelector(".mc-bilan-ligne") || {}).textContent || ""]));
  verifier("Classement des duels : « 5 parties · 60 % » sous Bob, « 2 parties · 50 % » sous l'invité",
    lignesDuel.some(([n, t]) => n === "Bob (vous)" && t === "5 parties · 60 %") && lignesDuel.some(([n, t]) => n === nomNeuf && t === "2 parties · 50 %"), lignesDuel);
  if (process.env.CAPTURES) await b.screenshot({ path: path.join(process.env.CAPTURES, "classement-duels.png"), fullPage: true });
  await b.click(".mc-c-moi .mc-score");
  await b.waitForSelector("#mc-profil-dlg[open] .mc-pourcent");
  const pro = await b.evaluate(() => ({ nom: document.querySelector("#mc-profil-nom").textContent, img: !!document.querySelector("#mc-profil-av img"),
    pct: document.querySelector("#mc-profil-bilan .mc-pourcent").getAttribute("aria-label"),
    stats: Object.fromEntries([...document.querySelectorAll("#mc-profil-bilan .mc-stat")].map(x => [x.querySelector("dt").textContent, x.querySelector("dd").textContent])) }));
  verifier("Profil d'un joueur : portrait, pseudo et bilan complet des duels", pro.nom === "Bob" && pro.img && pro.pct === "60 % de victoires" && pro.stats.Parties === "5"
    && pro.stats.Victoires === "3" && pro.stats["Défaites"] === "1" && pro.stats.Nulles === "1" && pro.stats.Points === "906181 par partie"
    && pro.stats["Meilleure partie"] === "569points" && pro.stats["Série en cours"] === "0" && pro.stats["Meilleure série"] === "3victoires", pro);
  if (process.env.CAPTURES) await b.screenshot({ path: path.join(process.env.CAPTURES, "profil-duel.png") });
  await b.keyboard.press("Escape");
  await b.waitForFunction(() => !document.querySelector("#mc-profil-dlg").open);
  await b.goto(SITE + "/capitales/classement/#duel-points");
  await b.waitForFunction(() => document.querySelectorAll(".mc-ligne .mc-bilan-ligne").length >= 2);
  await b.click(`.mc-nom[data-nom="${nomNeuf}"]`);
  await b.waitForSelector("#mc-profil-dlg[open] .mc-pourcent");
  const proInv = { nom: await b.textContent("#mc-profil-nom"), pct: await b.getAttribute("#mc-profil-bilan .mc-pourcent", "aria-label"),
    ligne: await b.evaluate(() => document.querySelector(".mc-c-moi .mc-bilan-ligne").textContent) };
  await b.mouse.click(4, 4);   // hors de la fiche : elle se ferme
  await b.waitForFunction(() => !document.querySelector("#mc-profil-dlg").open);
  verifier("Profil de l'invité depuis l'onglet des points (50 %), fermé en touchant à côté", proInv.nom === nomNeuf && proInv.pct === "50 % de victoires" && proInv.ligne === "5 parties · 60 %", proInv);
  await b.goto(SITE + "/capitales/compte/");
  await b.waitForSelector("#mc-bilan .mc-pourcent");
  verifier("Mon compte : « Mes duels » avec le bilan", (await b.getAttribute("#mc-bilan .mc-pourcent", "aria-label")) === "60 % de victoires"
    && (await b.locator("#mc-bilan .mc-stat").count()) === 8);
  if (process.env.CAPTURES) await b.screenshot({ path: path.join(process.env.CAPTURES, "compte-duels.png"), fullPage: true });
  await G.ctx.close();

  // Admin : Bob retire Alice.
  await proprio("PUT", "admins/g-bob", true);
  await b.goto(SITE + "/capitales/classement/#chrono-capitale-choix-120");
  await b.waitForSelector(".mc-retirer");
  verifier("Admin : « Retirer du classement » sur les autres seulement", await b.locator(".mc-retirer").count() === 1);
  await b.click(".mc-retirer");
  await b.waitForFunction(() => document.querySelectorAll(".mc-ligne").length === 1);
  const apres = await lireBase("");
  verifier("Admin : Alice retirée de toutes les épreuves et bannie", apres.bannis["g-alice"] === true && Object.values(apres.classement).every(x => !x["g-alice"]), apres.bannis);
  await a.goto(SITE + "/capitales/compte/");
  await a.waitForSelector("#mc-moi:not([hidden])");
  verifier("Joueur retiré : sa page le dit", /retiré du classement/.test(await a.textContent("#mc-moi-statut")));

  // Modifier pseudo et portrait : le classement suit (résultats du jour compris).
  await b.evaluate(async j => { await MorandCompte.soumettre(`defi-${j}`, 3 * 100000 - 20); await MorandCompte.soumettre("palette-20260801", 200000 - 30); }, jourA);
  await b.goto(SITE + "/capitales/compte/");
  await b.waitForSelector("#mc-moi:not([hidden])");
  await b.click("#mc-modifier"); await b.fill("#mc-pseudo", "Bobby"); await b.click(".mc-portrait:has(input[value=navigateur])"); await b.click("#mc-enregistrer");
  await b.waitForFunction(() => document.querySelector("#mc-moi-pseudo").textContent === "Bobby");
  const bobby = await lireBase("");
  verifier("Profil modifié : pseudo libéré, classement à jour", !bobby.pseudos.bob && bobby.pseudos.bobby === "g-bob" && bobby.classement["chrono-capitale-choix-120"]["g-bob"].p === "Bobby"
    && bobby.classement["duel-points"]["g-bob"].a === "navigateur" && bobby.classement[`defi-${jourA}`]["g-bob"].p === "Bobby" && bobby.classement[`defi-${jourA}`]["g-bob"].s === 299980, bobby.pseudos);

  // Suppression du compte de Bob.
  await b.click(".mc-zone summary"); await b.click("#mc-supprimer");
  await b.waitForSelector("#mc-dehors:not([hidden])");
  const fin = await lireBase("");
  verifier("Suppression : profil, pseudo, scores et progrès effacés ; compte fermé", !(fin.joueurs || {})["g-bob"] && !(fin.pseudos || {}).bobby && !(fin.progres || {})["g-bob"]
    && Object.values(fin.classement || {}).every(x => !x["g-bob"]) && !(fin.duelistes || {})["g-bob"] && supprimes.includes("g-bob"), { supprimes });
  verifier("Suppression : le progrès reste sur l'appareil", (await b.evaluate(() => JSON.parse(localStorage.getItem("morand-capitales-v1")).records["chrono|choix|tous|120"])) === 50);

  // Déconnexion
  await a2.goto(SITE + "/capitales/compte/");
  await a2.waitForSelector("#mc-moi:not([hidden])");
  await a2.click(".mc-zone summary"); await a2.click("#mc-deconnecter");
  await a2.waitForSelector("#mc-dehors:not([hidden])");
  verifier("Déconnexion : plus de session dans ce navigateur", await a2.evaluate(() => localStorage.getItem("morand-compte-v1") === null));

  // Règles d'avant le bilan public (pas encore republiées) : la victoire compte, la défaite attend ; une fois publiées, elle part.
  const regles = fs.readFileSync(path.join(RACINE, "capitales/duel/regles.json"), "utf8"), anciennes = JSON.parse(regles); delete anciennes.rules.duelistes;
  const poserRegles = corps => fetch(`${BASE_EMU}/.settings/rules.json?${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" }, body: corps });
  await poserRegles(JSON.stringify(anciennes));
  const D = await appareil("Dora"), dd = D.p;
  await dd.goto(SITE + "/capitales/compte/" + EMU); await dd.waitForSelector("[data-compte=connecter]"); await connecter(dd, "dora");
  await dd.waitForSelector("#mc-profil:not([hidden])"); await dd.fill("#mc-pseudo", "Dora"); await dd.click(".mc-portrait:has(input[value=guide])"); await dd.click("#mc-enregistrer");
  await dd.waitForSelector("#mc-moi:not([hidden])");
  await dd.evaluate(() => MorandCompte.duel({ id: "D-1", victoire: true, points: 100 }));
  await proprio("PATCH", "classement/duel-victoires/g-dora", { t: Date.now() - 30000 });
  await dd.evaluate(() => MorandCompte.duel({ id: "D-2", victoire: false, points: 0 }));
  const vieux = { v: await lireBase("classement/duel-victoires/g-dora"), f: await lireBase("duelistes/g-dora"),
    attente: (await dd.evaluate(() => JSON.parse(localStorage.getItem("morand-compte-duels-attente") || "{}")))["g-dora"] };
  verifier("Règles d'avant le bilan : la victoire compte, la défaite attend sur l'appareil",
    vieux.v && vieux.v.s === 1 && vieux.f === null && vieux.attente && vieux.attente.r.length === 1 && vieux.attente.r[0].r === "d", vieux);
  await poserRegles(regles);
  await dd.reload();
  let fD = null; for (let k = 0; k < 40 && !fD; k++) { await attendre(250); fD = await lireBase("duelistes/g-dora"); }
  verifier("Règles publiées : la défaite en attente part et ouvre le bilan (la victoire d'avant comprise)",
    fD && fD.v === 1 && fD.d === 1 && fD.n === 0 && fD.sc === 0 && fD.sm === 1 && fD.m === 0, fD);
  // Sans fiche et sans rien en attente : la première visite ouvre le bilan avec les victoires d'avant, d'affilée.
  await proprio("DELETE", "duelistes/g-dora");
  await dd.reload();
  let fA = null; for (let k = 0; k < 40 && !fA; k++) { await attendre(250); fA = await lireBase("duelistes/g-dora"); }
  verifier("Bilan amorcé à la visite : 1 victoire, série de 1", fA && fA.v === 1 && fA.d === 0 && fA.n === 0 && fA.sc === 1 && fA.sm === 1, fA);
  await D.ctx.close();

  verifier("Pages : aucune erreur dans la console", erreurs.length === 0, erreurs);
  if (process.env.CAPTURES) {
    const C = await appareil("captures"), c = C.p;
    await c.goto(SITE + "/capitales/compte/" + EMU); await c.waitForSelector("[data-compte=connecter]"); await connecter(c, "camille");
    await c.waitForSelector("#mc-profil:not([hidden])"); await c.click(".mc-portrait:has(input[value=exploratrice])"); await c.fill("#mc-pseudo", "Camille");
    await c.screenshot({ path: path.join(process.env.CAPTURES, "compte-profil.png"), fullPage: true });
    await c.click("#mc-enregistrer"); await c.waitForSelector("#mc-moi:not([hidden])");
    await c.screenshot({ path: path.join(process.env.CAPTURES, "compte-moi.png"), fullPage: true });
    const autres = [["Théo", "athlete", 71], ["Maëlle", "aviatrice", 64], ["Jules", "cartographe", 58], ["Nora", "conservatrice", 58], ["Léon", "erudit", 44], ["Inès", "etudiante", 39]];
    for (const [i, [p, av, sc]] of autres.entries()) await proprio("PUT", `classement/chrono-capitale-choix-120/x${i}`, { s: sc, p, a: av, t: Date.now() - i * 1000 });
    await c.evaluate(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1") || "{}"); m.records = { ...(m.records || {}), "chrono|choix|tous|120": 52 }; localStorage.setItem("morand-capitales-v1", JSON.stringify(m)); });
    await c.goto(SITE + "/capitales/"); await c.waitForFunction(async () => true); await attendre(1500);
    await c.goto(SITE + "/capitales/classement/#chrono-capitale-choix-120"); await c.waitForSelector(".mc-ligne"); await attendre(500);
    await c.screenshot({ path: path.join(process.env.CAPTURES, "classement.png"), fullPage: true });
    await c.goto(SITE + "/capitales/"); await c.waitForSelector(".mc-moi"); await attendre(300);
    await c.screenshot({ path: path.join(process.env.CAPTURES, "accueil-compte.png") });
  }
} catch (e) {
  echecs++; console.error("ÉCHEC : exception", e);
} finally {
  await nav.close(); serveur.close(); auth.close(); emu.kill();
}
console.log(`Comptes : ${reussis} vérifications réussies, ${echecs} échec${echecs > 1 ? "s" : ""}.`);
process.exit(echecs ? 1 : 0);
