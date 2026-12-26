/* Test des duels, statistiques et classements de la section Examen CMFC (/cmfc/duel/, /cmfc/statistiques/, cmfc/suivi.js) : deux
   navigateurs, l'émulateur Firebase et un faux service d'authentification (rien ne sort de la machine). D'abord avec les règles sans
   la section « cmfc » (pas encore collées dans la console), puis avec capitales/duel/regles.json.
   Demande Java et l'émulateur (npx firebase-tools setup:emulators:database), puis : node tests/cmfc-duel.test.mjs */
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import net from "node:net";
import path from "node:path";
import { lireBanque } from "../outils/cmfc/lire-banque.mjs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DOSSIER_EMU = path.join(os.homedir(), ".cache", "firebase", "emulators");
const jar = fs.existsSync(DOSSIER_EMU) && fs.readdirSync(DOSSIER_EMU).filter(f => /^firebase-database-emulator-.*\.jar$/.test(f)).sort().pop();
if (!jar) { console.log("Duel CMFC : émulateur Firebase absent (npx firebase-tools setup:emulators:database) : test sauté."); process.exit(0); }

const portLibre = () => new Promise(ok => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });
const PORT_EMU = await portLibre();
const emu = spawn("java", ["-jar", path.join(DOSSIER_EMU, jar), "--host", "127.0.0.1", "--port", String(PORT_EMU)], { stdio: "ignore" });
const BASE_EMU = `http://127.0.0.1:${PORT_EMU}`, NS = "ns=demo-duel";
for (let k = 0; k < 80; k++) { try { if ((await fetch(`${BASE_EMU}/.json?${NS}`)).status) break; } catch (e) { /* pas encore prêt */ } await new Promise(r => setTimeout(r, 250)); }
const REGLES = JSON.parse(fs.readFileSync(path.join(RACINE, "capitales/duel/regles.json"), "utf8"));
const poserRegles = r => fetch(`${BASE_EMU}/.settings/rules.json?${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" }, body: JSON.stringify(r) });
// D'abord les règles d'avant (sans « cmfc »), comme dans la console tant que les nouvelles n'y sont pas collées.
const SANS = JSON.parse(JSON.stringify(REGLES)); delete SANS.rules.cmfc;
const charge = await poserRegles(SANS);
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

/* ---------- Navigateurs ---------- */
const nav = await chromium.launch(), erreurs = [], BANQUE = lireBanque(RACINE), PAR = new Map(BANQUE.eclair.map(q => [q.id, q]));
const [largeur, hauteur] = (process.env.VUE || "390x844").split("x").map(Number);
async function appareil(nom) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: hauteur }, colorScheme: process.env.SOMBRE ? "dark" : "light", bypassCSP: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", e => erreurs.push(`${nom} : ${e}`));
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR_/.test(m.text())) erreurs.push(`${nom} : ${m.text()}`); });
  p.on("dialog", d => d.accept());
  // Une navigation encore en cours (la page se recharge après la connexion) interrompt la suivante : on attend, puis on recommence.
  const aller = p.goto.bind(p);
  p.goto = async (u, o) => { for (let k = 0; ; k++) try { return await aller(u, o); } catch (e) { if (k > 3 || !/interrupted|ERR_ABORTED/.test(String(e))) throw e; await p.waitForLoadState("load").catch(() => {}); } };
  return { ctx, p };
}
const capture = (p, nom, pleine = false) => process.env.CAPTURES ? p.screenshot({ path: path.join(process.env.CAPTURES, nom + ".png"), fullPage: pleine }) : null;
const texteDe = (p, s) => p.textContent(s).then(t => t.replace(/\s+/g, " ").trim());
const DUEL = SITE + "/cmfc/duel/" + EMU, STATS = SITE + "/cmfc/statistiques/" + EMU;
const profilBase = (uid, pseudo, avatar) => proprio("PATCH", "", { [`pseudos/${pseudo.toLowerCase()}`]: uid, [`joueurs/${uid}/pseudo`]: pseudo, [`joueurs/${uid}/cle`]: pseudo.toLowerCase(), [`joueurs/${uid}/avatar`]: avatar });
async function connecter(p, sub) {
  await p.evaluate(s => sessionStorage.setItem("morand-emu-sub", s), sub);
  await p.click("[data-compte=connecter]");
  await p.waitForFunction(() => window.MorandCompte && MorandCompte.session() && MorandCompte.session().profil, null, { timeout: 15000 });
}
const invite = (p, nom, av) => p.evaluate(([nom, av]) => { localStorage.setItem("morand-duel-invite", JSON.stringify({ nom, av })); document.dispatchEvent(new CustomEvent("morand-compte")); }, [nom, av]);
// Attend la question n (1, 2, …), puis touche le bon choix ou un mauvais ; null : ne répond pas.
const question = (p, n) => p.waitForFunction(n => new RegExp("^Question " + n + " /").test(document.querySelector("#du-rang").textContent) && !document.querySelector("#du-scene").hidden && document.querySelector("#du-corr").hidden && document.querySelector("#du-choix .cm-option:not(:disabled)"), n, { timeout: 40000 });
async function repondre(p, code, n, juste) {
  await question(p, n);
  const P = await lireBase(`duels/${code}/partie`), q = P.q[n - 1];
  await p.click(`#du-choix .cm-option[data-k="${juste ? q.b : (q.b + 1) % 4}"]`);
  return q;
}
const correction = (p, n) => p.waitForFunction(n => new RegExp("^Question " + n + " /").test(document.querySelector("#du-rang").textContent) && !document.querySelector("#du-corr").hidden && !document.querySelector("#du-scene").hidden, n, { timeout: 40000 });

try {
  verifier("Règles d'avant chargées", charge.status === 200);
  await profilBase("g-alice", "Alice", "aviatrice"); await profilBase("g-bruno", "Bruno", "guide");

  /* 1. Règles pas encore publiées : le duel marche, les classements se disent « bientôt », rien ne casse. */
  const A = await appareil("Alice"), a = A.p;
  await a.goto(STATS); await a.waitForSelector("#st-moi:not([hidden])");
  await a.waitForSelector("#st-ferme:not([hidden])");
  verifier("Statistiques, règles pas publiées : classements « bientôt », statistiques vides affichées", await a.isHidden("#st-classement") && /Aucune réponse/.test(await texteDe(a, "#st-jours-note")) && /Aucun duel/.test(await texteDe(a, "#st-duels-note")));
  await connecter(a, "alice"); await a.goto(STATS); await a.waitForSelector("#st-ferme:not([hidden])");
  verifier("Statistiques, règles pas publiées, connectée : le même compte que Géographie, et la synchronisation à venir est dite", /Alice/.test(await texteDe(a, "[data-compte-pastille]")));

  await a.goto(DUEL); await a.waitForSelector("#du-accueil:not([hidden])");
  verifier("Duel : l'identité vient du compte (pseudo et portrait)", await texteDe(a, "#du-moi-nom") === "Alice" && /aviatrice/.test(await a.getAttribute("#du-moi-portrait img", "src")));
  await capture(a, "duel-1-accueil");
  await a.click("#du-creer"); await a.waitForSelector("#du-salon:not([hidden])", { timeout: 10000 });
  const code = await texteDe(a, "#du-code-affiche");
  verifier("Duel : code de 4 lettres dans l'adresse", /^[A-HJ-NP-Z]{4}$/.test(code) && a.url().endsWith("#" + code), code);
  verifier("Duel, salon : tous les sujets de la banque et « Tous les sujets »", await a.locator("#du-sujet option").count() === BANQUE.sujets.filter(s => BANQUE.eclair.some(q => q.sujet === s.id)).length + 1);

  const B = await appareil("Bruno"), b = B.p;
  await b.goto(DUEL + "#" + code); await b.waitForSelector("#du-moi-nom:not(:empty)"); await invite(b, "Bob <b>x</b>", "navigateur");
  verifier("Duel : le lien remplit le code", await b.inputValue("#du-code") === code);
  await b.click("#du-rejoindre"); await b.waitForSelector("#du-salon:not([hidden])", { timeout: 10000 });
  await a.waitForFunction(() => !document.querySelector("#du-commencer").disabled);
  verifier("Duel, salon : le nom de l'adversaire est affiché comme du texte", /Bob <b>x<\/b>/.test(await texteDe(a, "#du-joueurs")) && await a.locator("#du-joueurs b").count() === 0);
  verifier("Duel, salon : l'adversaire voit les réglages sans pouvoir les changer ni lancer", await b.isDisabled("#du-sujet") && await b.isHidden("#du-commencer"));
  const T = await appareil("Tiers"); await T.p.goto(DUEL + "#" + code); await T.p.click("#du-rejoindre"); await T.p.waitForFunction(() => document.querySelector("#du-erreur").textContent);
  verifier("Duel : un troisième appareil est refusé", /déjà deux joueurs/.test(await texteDe(T.p, "#du-erreur")));
  // Codes d'un duel de Géographie refusés ici, et l'inverse.
  await proprio("PUT", "duels/ZZZZ", { cree: Date.now(), etat: "salon", joueurs: { a: { id: "z", nom: "Z", la: true, vu: Date.now() } } });
  await T.p.fill("#du-code", "ZZZZ"); await T.p.click("#du-rejoindre"); await T.p.waitForFunction(() => /Géographie/.test(document.querySelector("#du-erreur").textContent));
  await T.p.goto(SITE + "/capitales/duel/" + EMU + "#" + code); await T.p.click("#dl-rejoindre"); await T.p.waitForFunction(() => /Examen CMFC/.test(document.querySelector("#dl-erreur").textContent));
  verifier("Duel : les codes de Géographie et du CMFC ne se mêlent pas", true); await T.ctx.close();

  // Un seul sujet, 5 questions.
  const SUJET = BANQUE.sujets.find(s => s.id === "049") || BANQUE.sujets[0];
  await a.selectOption("#du-sujet", SUJET.id); await a.click('label:has(input[name=du-n][value="5"])');
  await b.waitForFunction(id => document.querySelector("#du-sujet").value === id && document.querySelector('input[name=du-n][value="5"]').checked, SUJET.id);
  verifier("Duel, salon : l'adversaire voit le sujet et le nombre choisis", true);
  await capture(a, "duel-2-salon");
  await a.click("#du-commencer"); await b.waitForSelector("#du-decompte:not([hidden])");
  await capture(b, "duel-3-decompte");
  const P = await lireBase(`duels/${code}/partie`);
  verifier("Duel : 5 questions différentes du sujet choisi, bon choix à la bonne place après le mélange", P.q.length === 5 && new Set(P.q.map(q => q.id)).size === 5
    && P.q.every(q => { const o = PAR.get(q.id); return o.sujet === SUJET.id && q.o[q.b] === o.choix[o.bonnes[0]] && q.o.slice().sort().join() === o.choix.slice().sort().join(); }), P.q.map(q => q.id));
  verifier("Duel : 20 secondes par question", P.limite === 20000);

  await question(a, 1); await question(b, 1); await capture(a, "duel-4-question");
  await repondre(a, code, 1, true); await b.waitForFunction(() => /a répondu/.test(document.querySelector("#du-autre").textContent));
  verifier("Duel : l'adversaire voit qu'Alice a répondu, pas ce qu'elle a répondu", await b.isHidden("#du-corr"));
  verifier("Duel : après sa réponse, les choix sont figés", await a.locator("#du-choix .cm-option:not(:disabled)").count() === 0);
  await repondre(b, code, 1, false); await correction(a, 1); await correction(b, 1);
  const c1 = await a.evaluate(() => ({ v: document.querySelector("#du-verdict").textContent, x: document.querySelector("#du-explication").textContent, moi: Number(document.querySelector("#du-pts-moi").textContent), lui: Number(document.querySelector("#du-pts-lui").textContent), bonne: document.querySelectorAll("#du-choix .cm-bonne").length, mauvaise: document.querySelector("#du-choix .cm-mauvaise").textContent }));
  verifier("Duel, correction : 11 à 20 points pour la bonne réponse, 0 pour l'autre, l'explication et le choix de chacun", c1.moi >= 11 && c1.moi <= 20 && c1.lui === 0 && c1.bonne === 1 && c1.x.length > 20 && /Bob/.test(c1.mauvaise) && /Bonne réponse/.test(c1.v), c1);
  await capture(a, "duel-5-correction"); await capture(b, "duel-5b-correction");
  const t0 = Date.now(); await a.click("#du-suivante");
  verifier("Duel, correction : « Question suivante » attend l'autre joueur", /En attente de/.test(await texteDe(a, "#du-suite-etat")));
  await b.click("#du-suivante"); await question(a, 2); verifier("Duel : les deux prêts, la suite vient aussitôt", Date.now() - t0 < 6000, Date.now() - t0);

  // Question 2 : Alice recharge sa page ; elle reprend. Bruno ne répond pas : l'hôte tranche au bout des 20 secondes.
  await a.reload(); await question(a, 2); verifier("Duel : la partie reprend après un rechargement", true);
  await repondre(a, code, 2, true); await correction(b, 2);
  const r2 = (await lireBase(`duels/${code}/res`))[`${P.id}-1`];
  verifier("Duel : sans réponse au bout du temps, 0 point", r2.a >= 11 && r2.b === 0 && /Pas de réponse/.test(await texteDe(b, "#du-verdict")), r2);
  for (const n of [3, 4, 5]) {
    await a.click("#du-suivante"); await b.click("#du-suivante");
    await Promise.all([repondre(a, code, n, true), repondre(b, code, n, n > 3)]); await Promise.all([correction(a, n), correction(b, n)]);
  }
  verifier("Duel : la dernière correction mène au résultat", await texteDe(a, "#du-suivante") === "Voir le résultat");
  await a.click("#du-suivante"); await b.click("#du-suivante");
  await a.waitForSelector("#du-fin:not([hidden])"); await b.waitForSelector("#du-fin:not([hidden])");
  const res = await lireBase(`duels/${code}/res`), tot = r => Object.values(res).reduce((s, x) => s + x[r], 0);
  verifier("Duel, fin : gagnante, score et récapitulatif avec explications", await texteDe(a, "#du-fin-titre") === "Victoire !" && await texteDe(b, "#du-fin-titre") === "Alice gagne" && await texteDe(a, "#du-fin-score") === `${tot("a")} à ${tot("b")}`
    && await a.locator("#du-recap li").count() === 5 && /vous : 5 sur 5/.test(await texteDe(a, "#du-fin-detail")) && /vous : 2 sur 5/.test(await texteDe(b, "#du-fin-detail")), [tot("a"), tot("b"), await texteDe(a, "#du-fin-detail")]);
  verifier("Duel, fin, règles pas publiées : pas de ligne de classement", await a.isHidden("#du-fin-classement"));
  await capture(a, "duel-6-fin", true);
  const garde = await a.evaluate(() => { const m = CmfcSuivi.lire(); return { d: Object.values(m.duels), j: Object.values(m.jours), n: Object.keys(m.jeux).length, rep: Object.keys(m.rep).length }; });
  verifier("Duel, fin : résultat et réponses au progrès, sans toucher au calendrier de révision", garde.d.length === 1 && garde.d[0].r === "v" && garde.j[0].join() === "5,5" && garde.n === 5 && garde.rep === 0, garde);
  await a.reload(); await a.waitForSelector("#du-fin:not([hidden])");
  verifier("Duel, fin : rechargée, la partie ne compte pas deux fois", (await a.evaluate(() => Object.values(CmfcSuivi.lire().duels).length + Object.values(CmfcSuivi.lire().jours)[0][0])) === 6);

  /* 2. Règles publiées (collées dans la console) : règles, synchronisation, classements. */
  verifier("Règles : les nouvelles se chargent dans l'émulateur", (await poserRegles(REGLES)).status === 200);
  const SV = { ".sv": "timestamp" }, req = async (m, chemin, corps, uid) => (await fetch(`${BASE_EMU}/${chemin}.json?${NS}${uid ? "&auth=" + jetonDe(uid) : ""}`, { method: m, body: corps === undefined ? undefined : JSON.stringify(corps) })).status;
  const regle = async (nom, accepte, promesse) => { const s = await promesse; verifier(`Règles CMFC : ${nom}`, (s === 200) === accepte, `statut ${s}`); };
  const L = (s, p = "Bruno", av = "guide") => ({ s, p, a: av, t: SV }), C = e => `cmfc/classement/${e}/g-bruno`, U = "g-bruno";
  await regle("écrire son progrès", true, req("PUT", "cmfc/progres/g-bruno", { d: "{}", t: SV }, U));
  await regle("lire le progrès d'un autre", false, req("GET", "cmfc/progres/g-bruno", undefined, "g-alice"));
  await regle("lire un progrès sans compte", false, req("GET", "cmfc/progres/g-bruno"));
  await regle("classement lisible sans compte", true, req("GET", "cmfc/classement/serie"));
  await regle("écrire sans compte", false, req("PUT", C("serie"), L(3)));
  await regle("écrire le score d'un autre", false, req("PUT", C("serie"), L(3), "g-alice"));
  await regle("pseudo d'un autre", false, req("PUT", C("serie"), L(3, "Alice"), U));
  await regle("épreuve inconnue", false, req("PUT", C("chrono-60"), L(3), U));
  await regle("contre-la-montre 2 min : 121 réponses", false, req("PUT", C("chrono-120"), L(121), U));
  await regle("contre-la-montre 5 min : 40 réponses", true, req("PUT", C("chrono-300"), L(40), U));
  await regle("score en baisse", false, req("PUT", C("chrono-300"), L(30), U));
  await regle("score en hausse", true, req("PUT", C("chrono-300"), L(41), U));
  await regle("défi du jour", true, req("PUT", C("defi-20261220"), L(9), U));
  await regle("défi du jour : un seul essai", false, req("PUT", C("defi-20261220"), L(10), U));
  await regle("défi du jour éclair : plus de 60 points", false, req("PUT", C("eclair-20261220"), L(61), U));
  await regle("duel : deux victoires d'entrée", false, req("PUT", C("duel-victoires"), L(2), U));
  await regle("duel : première victoire", true, req("PUT", C("duel-victoires"), L(1), U));
  await regle("duel : une autre moins de 20 s après", false, req("PUT", C("duel-victoires"), L(2), U));
  await regle("champ en trop", false, req("PUT", C("serie"), { ...L(3), x: 1 }, U));
  await proprio("PUT", "bannis/g-bruno", true);
  await regle("un joueur retiré n'écrit plus", false, req("PUT", C("serie"), L(3), U));
  await regle("un joueur retiré peut encore effacer", true, req("DELETE", C("chrono-300"), undefined, U)); await proprio("PUT", "bannis/g-bruno", null);

  // Alice : ce qui s'est fait avant la publication entre au classement ; un autre appareil retrouve tout.
  await a.click("#du-quitter-fin"); await a.waitForSelector("#du-accueil:not([hidden])");
  await a.evaluate(j => { const m = CmfcSuivi.lire(); m.records = { "chrono|120|tous": 12, "chrono|120|049": 30, "serie||tous": 7 }; m.defi[j] = { ids: ["C-1"], scores: [1, 2, 0], fini: true, serie: 1 };
    for (let k = 1; k < 20; k += 2) m.jours[CmfcSuivi.plusJours(j, -k)] = [5 + 3 * k, 4 + 2 * k]; CmfcSuivi.ecrire(m); }, await a.evaluate(() => CmfcSuivi.aujourdhui()));
  await a.goto(STATS + "#chrono-120"); await a.waitForSelector("#st-tableau .mc-c-moi", { timeout: 15000 });
  const cl = await lireBase("cmfc/classement"), j8 = (await a.evaluate(() => CmfcSuivi.aujourdhui())).replace(/-/g, "");
  verifier("Classements : records de tous les sujets, défi et victoire d'avant la publication, seulement", cl["chrono-120"]["g-alice"].s === 12 && cl.serie["g-alice"].s === 7 && cl["defi-" + j8]["g-alice"].s === 3 && cl["duel-victoires"]["g-alice"].s === 1 && cl.serie["g-alice"].p === "Alice", Object.keys(cl));
  verifier("Statistiques : la page montre la réussite, le duel et la ligne d'Alice", /Alice \(vous\)/.test(await texteDe(a, "#st-tableau")) && /1 duel : 1 victoire/.test(await texteDe(a, "#st-duels-note")) && /12 ?réussies/.test(await texteDe(a, "#st-tableau")) && await a.isHidden("#st-ferme"), await texteDe(a, "#st-tableau"));
  verifier("Statistiques : une colonne par jour, 30 jours, lisible au clavier", await a.locator(".st-jour").count() === 30 && /réponse/.test(await a.getAttribute(".st-jour:last-child", "aria-label")));
  await capture(a, "stats", true);
  const A2 = await appareil("Alice, 2e appareil"), a2 = A2.p;
  await a2.goto(STATS); await a2.waitForSelector("#st-moi:not([hidden])");
  // Deux réponses au même sujet déjà faites ici : elles s'ajoutent, rien n'est perdu.
  await a2.evaluate(() => { const m = CmfcSuivi.lire(); m.rep["Q-001-001"] = { n: 6, ok: 2, boite: 1, prochaine: CmfcSuivi.aujourdhui(), vu: CmfcSuivi.aujourdhui(), dernier: 0 }; CmfcSuivi.ecrire(m); });
  await connecter(a2, "alice"); await a2.goto(STATS); await a2.waitForFunction(() => /1 duel/.test(document.querySelector("#st-duels-note").textContent), null, { timeout: 15000 });
  verifier("Synchronisation : le deuxième appareil réunit les deux progrès", await a2.evaluate(() => { const m = CmfcSuivi.lire(); return m.records["chrono|120|tous"] === 12 && m.rep["Q-001-001"].n === 6 && Object.keys(m.duels).length === 1; }));
  verifier("Statistiques : un sujet peu réussi est proposé à la révision", /#reviser-001$/.test(await a2.getAttribute("#st-revoir a:last-child", "href")));
  await a2.click("#st-revoir a:last-child"); await a2.waitForSelector("#cm-reglage:not([hidden])");
  verifier("« Réviser » ouvre la révision de ce sujet", await a2.inputValue("#cm-sujet") === "001");
  await a2.click("#cm-vers-accueil").catch(() => {}); await a2.goto(SITE + "/cmfc/" + EMU); await a2.waitForSelector("#cm-stats-etat:not(:empty)"); await capture(a2, "accueil", true);
  verifier("Accueil CMFC : compte, duel et statistiques", /Alice/.test(await texteDe(a2, "[data-compte-pastille]")) && await texteDe(a2, "#cm-duel-etat") === "1 duel · 1 victoire" && /aujourd'hui · 100/.test(await texteDe(a2, "#cm-stats-etat")), await texteDe(a2, "#cm-stats-etat"));
  await A2.ctx.close();

  // Duel sur tous les sujets, règles publiées : sujets tous différents, revanche, et une victoire de plus au classement plus tard.
  await a.goto(DUEL); await a.click("#du-creer"); await a.waitForSelector("#du-salon:not([hidden])");
  const code2 = await texteDe(a, "#du-code-affiche"); await a.selectOption("#du-sujet", ""); await a.click('label:has(input[name=du-n][value="10"])');
  await b.click("#du-quitter-fin"); await b.fill("#du-code", code2); await b.click("#du-rejoindre"); await a.waitForFunction(() => !document.querySelector("#du-commencer").disabled); await a.click("#du-commencer");
  await question(a, 1); const P2 = await lireBase(`duels/${code2}/partie`);
  verifier("Duel, tous les sujets : 10 questions de 10 sujets différents", P2.q.length === 10 && new Set(P2.q.map(q => q.s)).size === 10, P2.q.map(q => q.s));
  // Alice (hôte) disparaît : Bruno tranche à sa place et peut continuer.
  await A.ctx.setOffline(true); await repondre(b, code2, 1, true); await correction(b, 1);
  verifier("Duel : l'hôte hors ligne, l'adversaire prend le relais", (await lireBase(`duels/${code2}/res`))[`${P2.id}-0`].b >= 11);
  await A.ctx.setOffline(false);
  await b.click("#du-arreter"); await b.waitForSelector("#du-accueil:not([hidden])");
  verifier("Duel : quitter ramène à l'accueil sans compter la partie", await b.evaluate(() => Object.keys(CmfcSuivi.lire().duels).length) === 1);

  // Supprimer le compte efface aussi la section CMFC.
  await a.goto(SITE + "/capitales/compte/" + EMU); await a.waitForSelector("#mc-moi:not([hidden])");
  await a.click(".mc-zone summary"); await a.click("#mc-supprimer"); for (let k = 0; k < 60 && (await lireBase("joueurs/g-alice")); k++) await attendre(200);
  await attendre(500); const fin = await lireBase("cmfc");
  verifier("Compte supprimé : progrès et classements CMFC effacés avec lui", !(fin.progres || {})["g-alice"] && !JSON.stringify(fin.classement || {}).includes("g-alice"), JSON.stringify(fin.classement));
  verifier("Aucune erreur dans les pages", !erreurs.length, erreurs);
} catch (e) {
  echecs++; console.error("ÉCHEC : exception", e, erreurs);
  if (process.env.CAPTURES) for (const [i, c] of nav.contexts().entries()) for (const p of c.pages()) await p.screenshot({ path: path.join(process.env.CAPTURES, `erreur-${i}.png`) }).catch(() => {});
} finally {
  await nav.close(); serveur.close(); auth.close(); emu.kill();
}
console.log(`Duel et comptes CMFC : ${reussis} vérifications réussies, ${echecs} échec${echecs > 1 ? "s" : ""}.`);
process.exit(echecs ? 1 : 0);
