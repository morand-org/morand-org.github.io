/* Test du duel des capitales (/capitales/duel/) : deux navigateurs jouent l'un contre l'autre, reliés par l'émulateur
   Firebase Realtime Database (rien ne sort de la machine). Demande Java et l'émulateur, téléchargé une fois par :
     npx firebase-tools setup:emulators:database
   puis :
     node tests/duel.test.mjs
   Sans l'émulateur, le test le dit et s'arrête sans échec. Les règles de la base sont celles du site (capitales/duel/regles.json). */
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
if (!jar) { console.log("Duel : émulateur Firebase absent (npx firebase-tools setup:emulators:database) : test sauté."); process.exit(0); }

const portLibre = () => new Promise(ok => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => ok(p)); }); });
const PORT_EMU = await portLibre();
const emu = spawn("java", ["-jar", path.join(DOSSIER_EMU, jar), "--host", "127.0.0.1", "--port", String(PORT_EMU)], { stdio: "ignore" });
const BASE_EMU = `http://127.0.0.1:${PORT_EMU}`, NS = "?ns=demo-duel";
for (let k = 0; k < 60; k++) { try { if ((await fetch(`${BASE_EMU}/.json${NS}`)).status) break; } catch (e) { /* pas encore prêt */ } await new Promise(r => setTimeout(r, 250)); }
await fetch(`${BASE_EMU}/.settings/rules.json${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" }, body: fs.readFileSync(path.join(RACINE, "capitales/duel/regles.json")) });
const lireBase = async chemin => (await fetch(`${BASE_EMU}/${chemin}.json${NS}`, { headers: { Authorization: "Bearer owner" } })).json();
// Classement des duels : 6 joueurs, dont un portrait inconnu et un pseudo piégé (écrits directement, sans les règles).
const TOP = { u1: ["Mira", 7, "explorateur"], u2: ["Zoé", 5, "aviatrice"], u3: ["Hugo", 5, "guide"], u4: ["Lina", 3, "etudiante"], u5: ["<b>Tom</b>", 2, "../../x"], u6: ["Paul", 1, "erudit"] };
await fetch(`${BASE_EMU}/classement/duel-victoires.json${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" },
  body: JSON.stringify(Object.fromEntries(Object.entries(TOP).map(([u, [p, s, a]], k) => [u, { p, s, a, t: 1000 + k }]))) });

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg" };
const serveur = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const f = path.join(RACINE, p);
  if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("introuvable"); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => serveur.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${serveur.address().port}`, PAGE = `/capitales/duel/?emulateur=127.0.0.1:${PORT_EMU}`;

let reussis = 0, echecs = 0;
function verifier(nom, condition, detail) {
  if (condition) reussis++;
  else { echecs++; console.error(`ÉCHEC : ${nom}${detail !== undefined ? ` (${typeof detail === "string" ? detail : JSON.stringify(detail)})` : ""}`); }
}
const attendre = ms => new Promise(r => setTimeout(r, ms));
// CAPTURES=dossier : captures d'écran aux moments clés (SOMBRE=1 pour le mode sombre ; VUE=375x553 pour un petit téléphone).
const capture = (p, nom) => process.env.CAPTURES ? p.screenshot({ path: path.join(process.env.CAPTURES, nom + ".png") }) : null;

// La CSP de la page n'autorise que Firebase en ligne : l'émulateur local passe par bypassCSP.
async function joueur(nav, hash = "") {
  const [largeur, hauteur] = (process.env.VUE || "390x844").split("x").map(Number);
  const ctx = await nav.newContext({ viewport: { width: largeur, height: hauteur }, colorScheme: process.env.SOMBRE ? "dark" : "light", bypassCSP: true, serviceWorkers: "block", hasTouch: true });
  const p = await ctx.newPage(), erreurs = [];
  p.on("pageerror", e => erreurs.push(String(e)));
  // Les requêtes perdues pendant la coupure de réseau simulée ne sont pas des erreurs de la page.
  p.on("console", m => { if (m.type() === "error" && !/Failed to load resource|net::ERR_/.test(m.text())) erreurs.push(m.text()); });
  await p.goto(BASE + PAGE + hash);
  // Heure d'affichage de chaque question (la scène perd la classe dl-cache), pour comparer les deux appareils.
  await p.evaluate(() => {
    window.__vus = {};
    const s = document.querySelector(".dl-scene");
    new MutationObserver(() => { if (!s.classList.contains("dl-cache")) window.__vus[document.querySelector("#dl-rang").textContent] = Date.now(); }).observe(s, { attributes: true, attributeFilter: ["class"] });
  });
  return { ctx, p, erreurs };
}

const nav = await chromium.launch();
try {
  const A = await joueur(nav), a = A.p;
  // Sans compte : un nom amusant et un portrait tirés au hasard, gardés sur l'appareil ; « Un autre nom » en tire d'autres.
  const ident = () => a.evaluate(() => ({ nom: document.querySelector("#dl-moi-nom").textContent, img: (document.querySelector("#dl-moi-portrait img") || { getAttribute: () => "" }).getAttribute("src"),
    bas: document.querySelector("#dl-moi-bas").textContent, champ: !!document.querySelector("#dl-nom, #dl-portraits"), garde: JSON.parse(localStorage.getItem("morand-duel-invite") || "{}").nom }));
  const id0 = await ident();
  let id1 = id0;
  for (let k = 0; k < 4 && id1.nom === id0.nom; k++) { await a.click("#dl-autre-nom"); id1 = await ident(); }
  verifier("Duel, accueil sans compte : nom tiré au hasard (16 caractères au plus) et portrait au hasard, sans champ ni choix de portrait",
    /^\S+ \S.{0,14}$/.test(id0.nom) && id0.nom.length <= 16 && /\/capitales\/compte\/avatars\/[a-z]+\.webp$/.test(id0.img) && !id0.champ && id0.garde === id0.nom && /^Un autre nom · Se connecter$/.test(id0.bas), id0);
  verifier("Duel, accueil sans compte : « Un autre nom » en tire un autre, gardé sur l'appareil", id1.nom !== id0.nom && id1.garde === id1.nom && id1.nom.length <= 16, { id0, id1 });
  // Pour la suite : Alice, portrait de l'aviatrice (identité d'invité posée dans l'onglet).
  const poser = (p, nom, av) => p.evaluate(([nom, av]) => { localStorage.setItem("morand-duel-invite", JSON.stringify({ nom, av })); document.dispatchEvent(new CustomEvent("morand-compte")); }, [nom, av]);
  await poser(a, "Alice", "aviatrice");
  await a.waitForSelector("#dl-top-accueil:not([hidden])", { timeout: 10000 });
  const top0 = await a.evaluate(() => { const e = document.querySelector("#dl-top-accueil"); return { lignes: [...e.querySelectorAll(".dl-top-ligne")].map(l => [l.querySelector(".mc-rang").textContent,
    l.querySelector(".dl-top-nom").textContent, l.querySelector(".dl-top-score").textContent, (l.querySelector("img.mc-avatar") || { getAttribute: () => "boussole" }).getAttribute("src")]),
    boussole: !!e.querySelector(".dl-top-ligne:nth-child(5) .mc-sans"), lien: !!e.querySelector("a[href='/capitales/classement/#duel-victoires']"), connexion: /Se connecter/.test(e.textContent), pirate: !!e.querySelector("b") }; });
  verifier("Duel, accueil : les 5 meilleurs duellistes avec leur portrait, ex æquo compris", top0.lignes.length === 5 && top0.lignes.map(l => l[0]).join() === "1,2,2,4,5"
    && top0.lignes[0][1] === "Mira" && top0.lignes[0][2] === "7 victoires" && /explorateur/.test(top0.lignes[0][3]) && /aviatrice/.test(top0.lignes[1][3]) && /etudiante/.test(top0.lignes[3][3]), top0);
  verifier("Duel, accueil : portrait inconnu en boussole et pseudo affiché tel quel", top0.boussole && top0.lignes[4][1] === "<b>Tom</b>" && !top0.pirate, top0.lignes[4]);
  verifier("Duel, accueil : lien vers le classement complet, sans invitation à se connecter (un invité y entre de lui-même)", top0.lien && !top0.connexion, top0);
  const idA = await ident();
  verifier("Duel, accueil : l'identité posée s'affiche (Alice, aviatrice)", idA.nom === "Alice" && /aviatrice\.webp$/.test(idA.img), idA);
  await a.click("#dl-creer");
  await a.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  const code = (await a.textContent("#dl-code-affiche")).trim();
  verifier("Duel : la partie créée a un code de 4 lettres sans I ni O, dans l'adresse", /^[A-HJ-NP-Z]{4}$/.test(code) && a.url().endsWith("#" + code), { code, url: a.url() });
  // Le réglage choisi se voit (fond doré, texte foncé) ; « Partager le lien » copie l'adresse de la partie (sans feuille de partage).
  const choisi = await a.evaluate(() => { const s = document.querySelector("#dl-sujet input:checked + span"), n = document.querySelector("#dl-nombre input:checked + span"), cs = x => getComputedStyle(x);
    return { sujet: s && cs(s).backgroundColor, nombre: n && cs(n).backgroundColor, texte: s && cs(s).color, autre: cs(document.querySelector("#dl-sujet input:not(:checked) + span")).backgroundColor }; });
  const fond = c => c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c);
  verifier("Duel, salon : le quiz et le nombre de questions choisis se voient (fond doré, texte foncé)", fond(choisi.sujet) && fond(choisi.nombre) && !fond(choisi.autre) && choisi.texte === "rgb(26, 24, 21)", choisi);
  await a.evaluate(() => { window.__copie = null; Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: t => { window.__copie = t; return Promise.resolve(); } }, configurable: true }); });
  await a.click("#dl-partager"); await a.waitForFunction(() => window.__copie);
  const partage = await a.evaluate(() => ({ lien: window.__copie, note: document.querySelector("#dl-copie").textContent }));
  verifier("Duel, salon : « Partager le lien » copie l'adresse de la partie", partage.lien.endsWith(`/capitales/duel/#${code}`) && /copié/.test(partage.note), partage);

  // Le lien partagé remplit le code ; l'invité rejoint.
  const B = await joueur(nav, "#" + code), b = B.p;
  verifier("Duel : le lien /capitales/duel/#CODE remplit le code", await b.inputValue("#dl-code") === code);
  await poser(b, "Bruno", "navigateur");
  await b.click("#dl-rejoindre");
  await b.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  await a.waitForFunction(() => document.querySelectorAll("#dl-joueurs .dl-la").length === 2);
  const salonA = await a.evaluate(() => ({ joueurs: document.querySelector("#dl-joueurs").textContent, commencer: !document.querySelector("#dl-commencer").disabled }));
  const salonB = await b.evaluate(() => ({ joueurs: document.querySelector("#dl-joueurs").textContent, cache: document.querySelector("#dl-commencer").hidden,
    figes: [...document.querySelectorAll("#dl-salon input")].every(x => x.disabled), attente: document.querySelector("#dl-attente").textContent }));
  verifier("Duel, salon : les deux joueurs en ligne ; l'hôte peut commencer", /Alice/.test(salonA.joueurs) && /Bruno/.test(salonA.joueurs) && salonA.commencer, salonA);
  verifier("Duel, salon : l'invité voit les réglages sans pouvoir les changer ni lancer", salonB.cache && salonB.figes && /Alice/.test(salonB.attente), salonB);
  const joueursBase = await lireBase(`duels/${code}/joueurs`);
  const srcSalon = await a.evaluate(() => [...document.querySelectorAll("#dl-joueurs img.mc-avatar")].map(i => i.getAttribute("src")));
  verifier("Duel, salon : chaque joueur avec le portrait qu'il a choisi", joueursBase.a.av === "aviatrice" && joueursBase.b.av === "navigateur"
    && srcSalon.length === 2 && /aviatrice/.test(srcSalon[0]) && /navigateur/.test(srcSalon[1]), { joueursBase, srcSalon });

  // À deux, une place reste libre ; un troisième appareil entre (« c »), un quatrième est refusé ; le troisième repart.
  verifier("Duel, salon : à deux, une place libre pour un 3e joueur", /Place libre pour un 3e joueur/.test(salonA.joueurs), salonA.joueurs);
  const C = await joueur(nav, "#" + code);
  await poser(C.p, "Chloé", "medecin");
  await C.p.click("#dl-rejoindre"); await C.p.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  await a.waitForFunction(() => document.querySelectorAll("#dl-joueurs .dl-la").length === 3);
  const salon3 = await a.evaluate(() => ({ texte: document.querySelector("#dl-joueurs").textContent, portraits: document.querySelectorAll("#dl-joueurs img.mc-avatar").length }));
  verifier("Duel : un troisième appareil entre au salon (place « c »), avec son nom et son portrait", (await lireBase(`duels/${code}/joueurs/c`)).nom === "Chloé"
    && /Chloé/.test(salon3.texte) && !/Place libre/.test(salon3.texte) && salon3.portraits === 3, salon3);
  const Q = await joueur(nav, "#" + code);
  await Q.p.click("#dl-rejoindre"); await Q.p.waitForFunction(() => document.querySelector("#dl-erreur").textContent);
  verifier("Duel : un quatrième appareil est refusé", /déjà trois joueurs/.test(await Q.p.textContent("#dl-erreur")));
  await Q.ctx.close();
  await C.p.click("#dl-quitter-salon");
  await a.waitForFunction(() => document.querySelectorAll("#dl-joueurs .dl-la").length === 2);
  verifier("Duel : le troisième repart, l'hôte le voit hors ligne", /Chloé · hors ligne/.test(await a.textContent("#dl-joueurs")));
  await C.ctx.close();
  // Un code inconnu.
  const D = await joueur(nav, "#ZZZZ");
  await D.p.click("#dl-rejoindre"); await D.p.waitForFunction(() => document.querySelector("#dl-erreur").textContent);
  verifier("Duel : code inconnu", /Aucune partie/.test(await D.p.textContent("#dl-erreur")));
  await D.ctx.close();

  // Réglages : drapeaux et capitales, 10 questions ; l'invité les voit changer.
  await a.click("#dl-sujet label:has(input[value=capitale])");
  await attendre(450);   // fin du fondu (0,2 s) et retour de la base
  const vu = await a.evaluate(() => getComputedStyle(document.querySelector("#dl-sujet input[value=capitale] + span")).backgroundColor);
  verifier("Duel, salon : un clic sur « Capitales » le sélectionne visiblement", !/rgba\(0, 0, 0, 0\)/.test(vu), vu);
  await a.click("#dl-sujet label:has(input[value=drapcap])");
  await a.click("#dl-nombre label:has(input[value='10'])");
  const tous = await a.evaluate(() => document.querySelector("input[name=dl-pays][value=tous]").checked);
  await a.click("#dl-pays label:has(input[value=facile])");
  await b.waitForFunction(() => document.querySelector("input[name=dl-sujet][value=drapcap]").checked && document.querySelector("input[name=dl-n][value='10']").checked
    && document.querySelector("input[name=dl-pays][value=facile]").checked);
  verifier("Duel, salon : les réglages de l'hôte arrivent chez l'invité", true);
  // Les 50 plus difficiles : les moins peuplés hors d'Europe (même calcul que la page).
  const PAYS = JSON.parse(fs.readFileSync(path.join(RACINE, "capitales/pays.json"), "utf8")), pop = p => (p.infos || {}).population || 0;
  const DIFFICILES = PAYS.filter(p => p.continent !== "Europe").sort((x, y) => pop(x) - pop(y) || x.pays.localeCompare(y.pays, "fr")).slice(0, 50).map(p => p.pays);
  const liste = (await b.textContent("#dl-difficiles")).split(", ");
  verifier("Duel, salon : « Tous les pays » par défaut ; le « i » liste les 50 pays que retire « Sans les 50 plus difficiles »",
    tous && liste.length === 50 && DIFFICILES.every(n => liste.includes(n)) && liste.includes("Tuvalu") && !liste.includes("Monaco"), { tous, liste });
  await capture(a, "0-salon-hote"); await capture(b, "0-salon-invite");

  await a.click("#dl-commencer");
  await Promise.all([a, b].map(p => p.waitForSelector("#dl-partie:not([hidden])")));
  const decompte = await b.evaluate(() => [document.querySelector("#dl-voile").textContent, !document.querySelector("#dl-decompte").hidden, document.querySelector("#dl-decompte-duel").textContent,
    [...document.querySelectorAll("#dl-decompte-duel .mc-avatar")].map(i => i.getAttribute("src"))]);
  await attendre(300); await capture(b, "1-decompte");
  verifier("Duel : décompte 3, 2, 1 dans la rose des vents avant la première question", /^[123]$/.test(decompte[0].trim()) && decompte[1] && decompte[2] === "Vous contre Alice", decompte);
  verifier("Duel, décompte : les deux portraits face à face (le vôtre à gauche)", decompte[3].length === 2 && /navigateur/.test(decompte[3][0]) && /aviatrice/.test(decompte[3][1]), decompte[3]);
  const partie = (await lireBase(`duels/${code}/partie`));
  verifier("Duel : 10 questions de 4 choix différents, une seule bonne", partie.q.length === 10 && partie.q.every(q => q.o.length === 4 && new Set(q.o).size === 4 && q.b >= 0 && q.b < 4), partie.q.slice(0, 2));
  const sur = await b.textContent("#dl-decompte-sur");
  verifier("Duel, sans les 50 plus difficiles : aucune question sur l'un d'eux, et le décompte le rappelle",
    partie.facile === true && partie.q.every(q => !DIFFICILES.includes(q.p)) && /sans\s+les\s+50\s+plus\s+difficiles/.test(sur), { facile: partie.facile, pays: partie.q.map(q => q.p), sur });

  // Une question : attendre qu'elle soit affichée chez les deux, jouer, attendre le verdict.
  const visible = (p, i, ms = 15000) => p.waitForFunction(i => document.querySelector("#dl-rang").textContent === `${i + 1} / 10` && !document.querySelector(".dl-scene").classList.contains("dl-cache")
    && [...document.querySelectorAll("#dl-choix .cp-option")].some(x => !x.disabled), i, { timeout: ms });
  const toucher = (p, k) => p.locator("#dl-choix .cp-option").nth(k).click();
  const faux = q => (q.b + 1) % 4;
  const verdict = (p, i) => p.waitForFunction(i => document.querySelector("#dl-rang").textContent === `${i + 1} / 10` && document.querySelector("#dl-bonne").textContent, i, { timeout: 15000 });
  const scores = async () => Promise.all([a, b].map(p => p.evaluate(() => [document.querySelector("#dl-pts-moi").textContent, document.querySelector("#dl-pts-lui").textContent].map(Number))));
  // Barème : 5 s par question ; une bonne réponse vaut 10 points, plus 1 par demi-seconde restante (20 en moins d'une demi-seconde, 11 dans la dernière) ; une mauvaise, 0.
  const valeur = ms => ms < 5000 ? 20 - Math.floor(ms / 500) : 0;
  const plan = [
    ["A tout de suite, B après 1,2 s : A marque plus", async q => { await toucher(a, q.b); await attendre(1200); await toucher(b, q.b); }, r => r.a === 20 && r.b >= 11 && r.b <= 19],
    ["B d'abord, A ensuite : les deux marquent", async q => {
      const haut = () => a.evaluate(() => [...document.querySelectorAll("#dl-choix .cp-option")].map(x => Math.round(x.getBoundingClientRect().top)).join());
      const avant = await haut(); await toucher(b, q.b); await attendre(250);
      const signal = await a.evaluate(() => !document.querySelector("#dl-a-clique").hidden), apres = await haut();
      verifier("Duel : « a répondu » s'affiche chez l'autre sans déplacer les choix", signal && avant === apres, { signal, avant, apres });
      await toucher(a, q.b); }, r => r.a > 0 && r.b > 0],
    ["A se trompe (bloqué, 0 point), B trouve", async q => { await toucher(a, faux(q)); await attendre(150);
      const bloque = await a.evaluate(() => [...document.querySelectorAll("#dl-choix .cp-option")].every(x => x.disabled));
      verifier("Duel : après un mauvais choix, plus d'essai", bloque); await toucher(b, q.b); }, r => r.a === 0 && r.b > 0],
    ["les deux se trompent : personne ne marque", async q => { await toucher(a, faux(q)); await toucher(b, (q.b + 2) % 4); }, r => r.a === 0 && r.b === 0],
    ["A trouve, B ne touche rien : seul A marque", async q => { await toucher(a, q.b); }, r => r.a > 0 && r.b === 0],
    ["personne ne touche : fin au bout de 5 s", async () => {}, r => r.a === 0 && r.b === 0],
    ["B trouve, A se trompe ensuite", async q => { await toucher(b, q.b); await attendre(100); await toucher(a, faux(q)); }, r => r.a === 0 && r.b > 0],
    ["A répond après 2,1 s : 16 points au plus", async q => {
      await attendre(2100);
      const mise = await a.textContent("#dl-mise");
      const allumes = await a.evaluate(() => document.querySelectorAll("#dl-crans i.dl-on").length);
      await capture(a, "2-question");
      verifier("Duel : les points en jeu baissent d'un par demi-seconde (texte ; crans : les demi-secondes restantes)", /^vaut 1[1-6] pts$/.test(mise) && allumes === Number(mise.match(/\d+/)[0]) - 10, { mise, allumes });
      await toucher(a, q.b); await toucher(b, q.b); }, r => r.a >= 11 && r.a <= 16 && r.b >= 11],
  ];
  const attendu = { a: 0, b: 0 }, ecarts = [];
  for (let i = 0; i < 10; i++) {
    await Promise.all([visible(a, i), visible(b, i)]);
    const q = partie.q[i], [nom, jouer, prevu] = plan[i] || ["les deux trouvent vite", async q => { await toucher(a, q.b); await attendre(60); await toucher(b, q.b); }, r => r.a > 0 && r.b > 0];
    if (i === 1) {   // même question, mêmes choix dans le même ordre chez les deux
      const vus = await Promise.all([a, b].map(p => p.evaluate(() => [document.querySelector("#dl-question img")?.getAttribute("src"), [...document.querySelectorAll("#dl-choix .cp-option-nom")].map(x => x.textContent)])));
      verifier("Duel : même drapeau et mêmes choix, dans le même ordre, sur les deux appareils", JSON.stringify(vus[0]) === JSON.stringify(vus[1]), vus);
    }
    await jouer(q);
    await Promise.all([verdict(a, i), verdict(b, i)]);
    const res = await lireBase(`duels/${code}/res/${partie.id}-${i}`), clics = (await lireBase(`duels/${code}/clics/${partie.id}-${i}`)) || {};
    const selon = r => clics[r] && clics[r].c === q.b ? valeur(clics[r].ms) : 0;
    verifier(`Duel, question ${i + 1} (${nom})`, res && prevu(res) && res.a === selon("a") && res.b === selon("b"), { res, clics });
    if (res) { attendu.a += res.a; attendu.b += res.b; }
    const [sa, sb] = await scores();
    verifier(`Duel, question ${i + 1} : même score des deux côtés`, sa[0] === attendu.a && sa[1] === attendu.b && sb[0] === attendu.b && sb[1] === attendu.a, { sa, sb, attendu });
    if (i === 0) {
      const v = await Promise.all([a, b].map(p => p.evaluate(() => [document.querySelector("#dl-verdict").textContent, [...document.querySelectorAll(".dl-qui")].map(x => x.textContent)])));
      verifier("Duel : verdict de la manche et points de chacun sur la bonne réponse", /^Manche pour vous : \+20 contre \+1[1-9]$/.test(v[0][0]) && /^Manche pour Alice : \+20 contre \+1[1-9]$/.test(v[1][0])
        && v[0][1].length === 2 && v[0][1].some(t => /^Vous · \+20 · \d+,\d\d s$/.test(t)) && v[0][1].some(t => /^Bruno · \+1[1-9] · \d+,\d\d s$/.test(t)), v);
      const ecr = await Promise.all([a, b].map(p => p.evaluate(() => { const e = document.querySelector("#dl-manche"), src = s => { const i = e.querySelector(s); return i ? i.getAttribute("src") : ""; };
        return [e.hidden, e.className, (e.querySelector(".dl-ecran-titre") || {}).textContent, (e.querySelector(".dl-sceau b") || {}).textContent, src(".dl-sceau img"), src(".dl-passe img")]; })));
      await attendre(500); await capture(a, "3-manche-gagnee"); await capture(b, "4-manche-perdue");
      verifier("Duel : écran de la manche, sceau « +20 » chez le gagnant, rafale « Alice passe devant vous » chez l'autre",
        !ecr[0][0] && /dl-gagne/.test(ecr[0][1]) && ecr[0][2] === "Manche gagnée" && ecr[0][3] === "+20" && !ecr[1][0] && /dl-perd/.test(ecr[1][1]) && ecr[1][2] === "Alice passe devant vous", ecr);
      verifier("Duel, manche : votre portrait dans le sceau, celui d'Alice dans la rafale chez l'autre", /aviatrice/.test(ecr[0][4]) && /aviatrice/.test(ecr[1][5]) && !ecr[1][4], ecr);
      await b.waitForFunction(() => !document.querySelector("#dl-intro").hidden && document.querySelector("#dl-intro-n").textContent === "2" && document.querySelector("#dl-manche").hidden, null, { timeout: 5000 });
      verifier("Duel : « Question 2 » s'annonce avant la question suivante", true);
    }
  }
  const tableau = await Promise.all([a, b].map(p => p.evaluate(() => ["#dl-av-moi", "#dl-av-lui"].map(s => { const i = document.querySelector(s + " img"); return i ? i.getAttribute("src") : ""; }))));
  verifier("Duel, scores : un petit portrait à côté de chaque nom", /aviatrice/.test(tableau[0][0]) && /navigateur/.test(tableau[0][1]) && /navigateur/.test(tableau[1][0]) && /aviatrice/.test(tableau[1][1]), tableau);
  const vusA = await a.evaluate(() => window.__vus), vusB = await b.evaluate(() => window.__vus);
  for (const k of Object.keys(vusA)) ecarts.push(Math.abs(vusA[k] - (vusB[k] ?? Infinity)));
  verifier("Duel : chaque question s'affiche en même temps sur les deux appareils (moins de 120 ms d'écart)", ecarts.length === 10 && Math.max(...ecarts) < 120, ecarts);

  // Fin : bilan ; les deux joueurs peuvent demander la revanche, seul l'hôte change le quiz.
  await Promise.all([a, b].map(p => p.waitForSelector("#dl-fin:not([hidden])", { timeout: 10000 })));
  await attendre(400); await capture(a, "6-fin");
  const finA = await a.evaluate(() => ({ titre: document.querySelector("#dl-fin-titre").textContent, score: document.querySelector("#dl-fin-score").textContent, lignes: document.querySelectorAll("#dl-recap li").length, hote: !document.querySelector("#dl-fin-hote").hidden, reglages: !document.querySelector("#dl-reglages").hidden }));
  const finB = await b.evaluate(() => ({ titre: document.querySelector("#dl-fin-titre").textContent, score: document.querySelector("#dl-fin-score").textContent, hote: !document.querySelector("#dl-fin-hote").hidden, reglages: !document.querySelector("#dl-reglages").hidden }));
  const titres = attendu.a > attendu.b ? ["Victoire !", "Alice gagne"] : attendu.a < attendu.b ? ["Bruno gagne", "Victoire !"] : ["Égalité !", "Égalité !"];
  verifier("Duel, fin : titre, score en points et récapitulatif des 10 questions", finA.score === `${attendu.a} à ${attendu.b}` && finB.score === `${attendu.b} à ${attendu.a}` && finA.lignes === 10
    && finA.titre === titres[0] && finB.titre === titres[1], { finA, finB, attendu });
  verifier("Duel, fin : « Revanche » des deux côtés ; « Changer le quiz » pour l'hôte seulement", finA.hote && finB.hote && finA.reglages && !finB.reglages, { finA, finB });
  await Promise.all([a, b].map(p => p.waitForSelector("#dl-top-fin:not([hidden])", { timeout: 10000 })));
  verifier("Duel, fin : les meilleurs duellistes sous le récapitulatif", (await Promise.all([a, b].map(p => p.locator("#dl-top-fin .dl-top-ligne img.mc-avatar").count()))).every(n => n === 4));
  const finPortraits = await Promise.all([a, b].map(p => p.evaluate(() => [...document.querySelectorAll("#dl-fin-portraits img")].map(i => i.getAttribute("src")))));
  const vainqueurs = attendu.a > attendu.b ? ["aviatrice"] : attendu.a < attendu.b ? ["navigateur"] : ["aviatrice", "navigateur"];
  verifier("Duel, fin : le portrait du vainqueur en grand (les deux en cas d'égalité)", finPortraits.every((l, k) => l.length === vainqueurs.length
    && (k === 0 ? vainqueurs : vainqueurs.slice().reverse()).every((v, n) => l[n].includes(v))), { finPortraits, vainqueurs });
  verifier("Duel : pas de débordement horizontal", !(await a.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));

  // Revanche : demandée par l'hôte seul, rien ne part ; l'invité la voit et l'accepte, puis elle part des deux côtés.
  const etatRevanche = p => p.evaluate(() => ({ fin: !document.querySelector("#dl-fin").hidden, bouton: document.querySelector("#dl-revanche").textContent,
    off: document.querySelector("#dl-revanche").disabled, offerte: document.querySelector("#dl-revanche").classList.contains("dl-revanche-offerte"), texte: document.querySelector("#dl-fin-invite").textContent }));
  await a.click("#dl-revanche"); await attendre(1500);
  const rv1 = { a: await etatRevanche(a), b: await etatRevanche(b), id: (await lireBase(`duels/${code}/partie`)).id };
  verifier("Duel, revanche demandée par l'hôte seul : la partie ne repart pas ; l'hôte attend l'invité, qui voit la demande",
    rv1.id === partie.id && rv1.a.fin && rv1.b.fin && rv1.a.off && rv1.a.bouton === "Revanche demandée" && rv1.a.texte === "En attente de Bruno…"
    && !rv1.b.off && rv1.b.offerte && rv1.b.bouton === "Accepter la revanche" && rv1.b.texte === "Alice veut une revanche !", rv1);
  // Nouvelle partie, score remis à zéro ; l'invité recharge la page en pleine partie et reprend sa place.
  await b.click("#dl-revanche");
  await visible(a, 0);
  await b.reload();
  await b.waitForSelector("#dl-partie:not([hidden])", { timeout: 10000 });
  const p2 = await lireBase(`duels/${code}/partie`);
  verifier("Duel, revanche : nouvelle partie, score à 0", p2.id === partie.id + 1 && (await a.textContent("#dl-pts-moi")) === "0", p2.id);
  await visible(b, 0);
  await toucher(b, p2.q[0].b);
  await verdict(a, 0);
  verifier("Duel : après un rechargement, l'invité reprend la partie et marque", (await lireBase(`duels/${code}/res/${p2.id}-0`)).b > 0);
  // Le blocage vu en vrai : l'hôte perd le réseau en pleine partie. L'invité tranche à sa place, la partie avance ;
  // revenu en ligne, l'hôte la rattrape.
  await visible(b, 1);
  await A.ctx.setOffline(true);
  await toucher(b, p2.q[1].b);
  const relais = await visible(b, 2, 30000).then(() => true, () => false);
  const r1 = await lireBase(`duels/${code}/res/${p2.id}-1`);
  verifier("Duel : l'hôte sans réseau, l'invité tranche à sa place et la partie continue", relais && r1 && r1.b > 0 && r1.a === 0 && r1.t > 0, { relais, r1 });
  await A.ctx.setOffline(false);
  const rang = p => p.evaluate(() => Number(document.querySelector("#dl-rang").textContent.split(" / ")[0]));
  const rattrape = await a.waitForFunction(() => Number(document.querySelector("#dl-rang").textContent.split(" / ")[0]) >= 3, null, { timeout: 30000 }).then(() => true, () => false);
  await attendre(300);
  const [s2a, s2b] = await scores();
  verifier("Duel : revenu en ligne, l'hôte rattrape la partie, même score des deux côtés", rattrape && s2a[0] === s2b[1] && s2a[1] === s2b[0] && s2b[0] > 0, { rattrape, s2a, s2b });
  // Une vieille écriture livrée en retard par le réseau (départ de la partie, premier résultat, ancienne « manche ») : rien ne recule.
  const avantRejeu = [await rang(a), await rang(b)], r0 = await lireBase(`duels/${code}/res/${p2.id}-0`);
  await fetch(`${BASE_EMU}/duels/${code}.json${NS}`, { method: "PATCH", headers: { Authorization: "Bearer owner" },
    body: JSON.stringify({ etat: "jeu", partie: p2, [`res/${p2.id}-0`]: r0, manche: { i: 0, t0: Date.now() - 60000 } }) });
  await attendre(2500);
  const apresRejeu = [await rang(a), await rang(b)];
  verifier("Duel : une vieille écriture rejouée par le réseau ne fait pas reculer la partie", apresRejeu.every((x, k) => x >= avantRejeu[k]) && (await lireBase(`duels/${code}/res/${p2.id}-1`)) !== null, { avantRejeu, apresRejeu });
  // Un portrait inconnu écrit dans la base (que tout joueur peut écrire) devient une boussole, jamais une autre image ou du code.
  await fetch(`${BASE_EMU}/duels/${code}/joueurs/b/av.json${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" }, body: JSON.stringify('"><img src=x onerror="window.__pirate=1">') });
  await a.waitForFunction(() => document.querySelector("#dl-av-lui .mc-sans"), null, { timeout: 5000 }).catch(() => {});
  const pirate = await a.evaluate(() => ({ boussole: !!document.querySelector("#dl-av-lui .mc-sans"), img: !!document.querySelector("#dl-av-lui img"), pirate: !!window.__pirate }));
  verifier("Duel : un portrait inconnu de l'adversaire s'affiche en boussole", pirate.boussole && !pirate.img && !pirate.pirate, pirate);
  // L'invité perd le réseau (téléphone en veille) : hors ligne chez l'hôte après 12 s sans signe, puis de retour.
  await B.ctx.setOffline(true);
  await a.waitForFunction(() => /Bruno est hors ligne/.test(document.querySelector("#dl-reseau").textContent), null, { timeout: 20000 });
  verifier("Duel : l'invité sans réseau passe hors ligne chez l'hôte", true);
  await B.ctx.setOffline(false);
  await a.waitForFunction(() => document.querySelector("#dl-reseau").hidden, null, { timeout: 15000 }).catch(() => {});
  verifier("Duel : l'invité revient en ligne quand le réseau revient", await a.evaluate(() => document.querySelector("#dl-reseau").hidden));
  // L'invité quitte : l'hôte le voit hors ligne.
  b.once("dialog", d => d.accept());
  await b.click("#dl-arreter");
  await a.waitForFunction(() => !document.querySelector("#dl-reseau").hidden, null, { timeout: 5000 });
  verifier("Duel : l'hôte voit que l'invité est parti", /Bruno est hors ligne/.test(await a.textContent("#dl-reseau")));
  // L'hôte arrête : retour au salon.
  a.once("dialog", d => d.accept());
  await a.click("#dl-arreter");
  await a.waitForSelector("#dl-salon:not([hidden])");
  verifier("Duel : l'hôte arrête la partie, retour au salon (Commencer désactivé sans adversaire)", await a.isDisabled("#dl-commencer"));

  for (const [n, x] of [["hôte", A], ["invité", B]]) verifier(`Duel : aucune erreur de script (${n})`, !x.erreurs.length, x.erreurs);
  await A.ctx.close(); await B.ctx.close();

  // Ménage : une partie de plus d'un jour est effacée quand on en crée une.
  await fetch(`${BASE_EMU}/duels/QWER.json${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" }, body: JSON.stringify({ cree: Date.now() - 2 * 864e5, etat: "salon", joueurs: { a: { id: "x", nom: "Vieux", la: false } } }) });
  await fetch(`${BASE_EMU}/classement.json${NS}`, { method: "DELETE", headers: { Authorization: "Bearer owner" } });
  const E = await joueur(nav);
  await E.p.waitForSelector("#dl-top-accueil:not([hidden])", { timeout: 10000 });
  verifier("Duel, accueil : classement des duels vide", /Personne encore/.test(await E.p.textContent("#dl-top-accueil")));
  await E.p.click("#dl-creer"); await E.p.waitForSelector("#dl-salon:not([hidden])"); await attendre(500);
  verifier("Duel : les parties de plus d'un jour sont effacées", (await lireBase("duels/QWER")) === null);
  await E.ctx.close();

  /* ---------- Duel sur la carte : Carla (hôte) et Denis ----------
     10 s par question ; l'épingle vaut (10 + 1 par seconde restante) × e^(−d / 1 492,7 km). */
  const CARTE = JSON.parse(fs.readFileSync(path.join(RACINE, "capitales/carte.json"), "utf8"));
  const kmT = (x, y) => { const r = Math.PI / 180, dLa = (y[0] - x[0]) * r, dLo = (y[1] - x[1]) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(x[0] * r) * Math.cos(y[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h))); };
  const capT = pays => { const [, la, lo] = CARTE.capitales[pays][0]; return [la, lo]; };
  const ptsC = (k, pays) => !k || !Array.isArray(k.c) || !(k.ms >= 0 && k.ms < 10000) ? 0 : Math.round((10 + Math.ceil((10000 - k.ms) / 1000)) * Math.exp(-kmT(k.c, capT(pays)) / 1492.7));
  // Toucher la carte en [lat, lon], dans la vue actuelle.
  const planter = async (p, [la, lo]) => {
    const [x, y] = await p.evaluate(([la, lo, L, H]) => { const svg = document.querySelector("#dl-svg"), pt = svg.createSVGPoint();
      pt.x = (lo + 180) / 360 * L; pt.y = (90 - la) / 180 * H; const e = pt.matrixTransform(svg.getScreenCTM()); return [e.x, e.y]; }, [la, lo, CARTE.largeur, CARTE.hauteur]);
    await p.mouse.click(x, y);
  };
  const loin = ([, lo]) => lo > 0 ? [-30, -100] : [-30, 120];   // en plein Pacifique ou en Australie : à plus de 7 000 km
  const Cj = await joueur(nav), c = Cj.p;
  await poser(c, "Carla", "cartographe");
  await c.click("#dl-creer"); await c.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  const codeC = (await c.textContent("#dl-code-affiche")).trim();
  await c.click("#dl-sujet label:has(input[value=carte])");
  await c.click("#dl-nombre label:has(input[value='10'])");
  await attendre(500);
  // Une page d'avant (version 2) ne sait pas jouer sur la carte : l'hôte attend qu'elle recharge.
  await fetch(`${BASE_EMU}/duels/${codeC}/joueurs/b.json${NS}`, { method: "PUT", headers: { Authorization: "Bearer owner" },
    body: JSON.stringify({ id: "vieux", nom: "Victor", la: true, vu: { ".sv": "timestamp" }, v: 2 }) });
  await c.waitForFunction(() => /Victor/.test(document.querySelector("#dl-joueurs").textContent), null, { timeout: 5000 });
  const vieux = await c.evaluate(() => ({ off: document.querySelector("#dl-commencer").disabled, texte: document.querySelector("#dl-attente").textContent }));
  verifier("Duel sur la carte : face à une page d'avant, « Commencer » attend qu'elle recharge", vieux.off && vieux.texte === "Victor doit recharger sa page pour jouer sur la carte.", vieux);
  await fetch(`${BASE_EMU}/duels/${codeC}/joueurs/b.json${NS}`, { method: "DELETE", headers: { Authorization: "Bearer owner" } });
  const Dj = await joueur(nav, "#" + codeC), d = Dj.p;
  await poser(d, "Denis", "navigateur");
  await d.click("#dl-rejoindre"); await d.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  await d.waitForFunction(() => document.querySelector("input[name=dl-sujet][value=carte]").checked);
  await c.waitForFunction(() => !document.querySelector("#dl-commencer").disabled, null, { timeout: 10000 });
  await c.click("#dl-commencer");
  let pc = null;
  for (let k = 0; k < 50 && !(pc && pc.q); k++) { pc = await lireBase(`duels/${codeC}/partie`); if (!(pc && pc.q)) await attendre(100); }
  verifier("Duel sur la carte : 10 questions (un pays chacune), 10 s chacune", pc && pc.sujet === "carte" && pc.limite === 10000 && pc.q.length === 10 && pc.q.every(q => CARTE.capitales[q.p] && !q.o),
    pc && { sujet: pc.sujet, limite: pc.limite, q: pc.q.slice(0, 2) });
  const surCarte = await d.evaluate(() => [document.querySelector("#dl-decompte-sur").textContent, document.querySelector("#dl-decompte-note").textContent]);
  verifier("Duel sur la carte : le décompte annonce l'épingle et son barème", /^Épingle sur la carte · 10\squestions$/.test(surCarte[0]) && /Jusqu'à 20 points par épingle/.test(surCarte[1]), surCarte);
  const visibleC = (p, i) => p.waitForFunction(i => document.querySelector("#dl-rang").textContent === `${i + 1} / 10` && !document.querySelector(".dl-scene").classList.contains("dl-cache")
    && document.querySelector("#dl-svg").getAttribute("viewBox") && !document.querySelector("#dl-calque .dl-epingle"), i, { timeout: 25000 });
  const totalC = { c: 0, d: 0 };
  for (let i = 0; i < 10; i++) {
    await Promise.all([visibleC(c, i), visibleC(d, i)]);
    const q = pc.q[i], cap = capT(q.p);
    if (i === 0) {
      const vu = await c.evaluate(() => ({ question: document.querySelector("#dl-question").textContent, choix: !document.querySelector("#dl-choix").hidden, carte: !document.querySelector("#dl-carte").hidden,
        terres: document.querySelectorAll("#dl-svg .cp-terre").length, mise: document.querySelector("#dl-mise").textContent }));
      await capture(c, "7-carte-question");
      verifier("Duel sur la carte : la capitale et son pays, la carte à la place des choix, les points en jeu (« jusqu'à »)",
        vu.question === CARTE.capitales[q.p][0][0] + q.p && !vu.choix && vu.carte && vu.terres > 190 && /^jusqu'à 20 pts$/.test(vu.mise), vu);
      await planter(c, cap); await attendre(1200); await planter(d, loin(cap));
    } else if (i === 1) {   // Denis ne plante pas ; Carla à 2° de la capitale
      await planter(c, [cap[0] + 2, cap[1] + 2]);
    } else if (i === 2) {   // personne ne plante
    } else if (i === 3) {   // un seul essai : un 2e toucher ne déplace pas l'épingle
      await planter(c, cap); await attendre(150); await planter(c, loin(cap)); await planter(d, cap);
    } else if (i === 4) {   // zoom, puis le monde entier, puis l'épingle
      const avant = await c.evaluate(() => Number(document.querySelector("#dl-svg").getAttribute("viewBox").split(" ")[2]));
      await c.click("#dl-zoom-plus"); await attendre(100);
      const apres = await c.evaluate(() => Number(document.querySelector("#dl-svg").getAttribute("viewBox").split(" ")[2]));
      verifier("Duel sur la carte : le bouton + zoome", apres < avant * 0.7, { avant, apres });
      await c.click("#dl-zoom-tout"); await attendre(100);
      await planter(c, cap); await planter(d, cap);
    } else { await planter(c, cap); await planter(d, cap); }
    await Promise.all([verdict(c, i), verdict(d, i)]);
    const res = await lireBase(`duels/${codeC}/res/${pc.id}-${i}`), clics = (await lireBase(`duels/${codeC}/clics/${pc.id}-${i}`)) || {};
    const prevu = [r => r.a >= 15 && r.b <= 2, r => r.a >= 10 && r.b === 0, r => r.a === 0 && r.b === 0, r => r.a >= 15 && r.b >= 15][Math.min(i, 3)];
    verifier(`Duel sur la carte, question ${i + 1} : points selon la distance et la vitesse`, res && res.a === ptsC(clics.a, q.p) && res.b === ptsC(clics.b, q.p) && prevu(res), { res, clics, cap });
    if (res) { totalC.c += res.a; totalC.d += res.b; }
    if (i === 3) verifier("Duel sur la carte : un seul essai (le 2e toucher ne déplace pas l'épingle)", clics.a && kmT(clics.a.c, cap) < 300, clics.a);
    if (i === 0) {
      const vu = await c.evaluate(() => ({ epingles: [...document.querySelectorAll("#dl-calque .dl-epingle")].map(g => [g.getAttribute("class"), (g.querySelector("image") || { getAttribute: () => "" }).getAttribute("href")]),
        capitale: document.querySelectorAll("#dl-calque .cp-capitale").length, traits: document.querySelectorAll("#dl-calque .cp-trait").length, verdict: document.querySelector("#dl-verdict").textContent,
        revele: document.querySelectorAll("#dl-svg .cp-terre.cp-revele").length }));
      await attendre(300); await capture(c, "8-carte-epingles");
      verifier("Duel sur la carte : les deux épingles (avec les portraits), la capitale et les traits ; verdict de la manche",
        vu.epingles.length === 2 && vu.epingles.some(([k, h]) => /dl-epingle-moi/.test(k) && /cartographe/.test(h)) && vu.epingles.some(([k, h]) => /dl-epingle-lui/.test(k) && /navigateur/.test(h))
        && vu.capitale === 1 && vu.traits === 2 && /^Manche pour vous : \+\d+ contre \+\d$/.test(vu.verdict), vu);
      await c.waitForFunction(() => !document.querySelector("#dl-manche").hidden, null, { timeout: 4000 }).catch(() => {});
      const ecran = await c.evaluate(() => { const k = document.querySelector("#dl-calque .cp-capitale");
        return { cache: document.querySelector("#dl-manche").hidden, titre: (document.querySelector("#dl-manche .dl-ecran-titre") || {}).textContent, lignes: (document.querySelector("#dl-manche .dl-lignes") || {}).textContent,
          capitale: !!k && k.classList.contains("cp-apparait") && !k.classList.contains("cp-cache"),
          traits: [...document.querySelectorAll("#dl-calque .cp-trait")].map(t => !!k && Math.hypot(t.x2.baseVal.value - k.cx.baseVal.value, t.y2.baseVal.value - k.cy.baseVal.value) < 0.01) }; });
      await attendre(500); await capture(c, "9-carte-manche");
      verifier("Duel sur la carte : les traits ont filé jusqu'à la capitale, apparue au bout", ecran.capitale && ecran.traits.length === 2 && ecran.traits.every(Boolean), ecran);
      verifier("Duel sur la carte : puis l'écran de la manche, avec la précision et la distance de chaque épingle", !ecran.cache && ecran.titre === "Manche gagnée"
        && /Vous · (Dans le mille|Tout près|Proche|Loin) : [\d\s ]+ km · \+\d+ en/.test(ecran.lignes) && /Denis · (Dans le mille|Tout près|Proche|Loin) : [\d\s ]+ km · \+\d/.test(ecran.lignes), ecran);
    }
    const [sc, sd] = await Promise.all([c, d].map(p => p.evaluate(() => [document.querySelector("#dl-pts-moi").textContent, document.querySelector("#dl-pts-lui").textContent].map(Number))));
    verifier(`Duel sur la carte, question ${i + 1} : même score des deux côtés`, sc[0] === totalC.c && sc[1] === totalC.d && sd[0] === totalC.d && sd[1] === totalC.c, { sc, sd, totalC });
  }
  await Promise.all([c, d].map(p => p.waitForSelector("#dl-fin:not([hidden])", { timeout: 15000 })));
  await attendre(400); await capture(c, "10-carte-fin");
  const finC = await c.evaluate(() => ({ temps: document.querySelector("#dl-fin-temps").textContent, score: document.querySelector("#dl-fin-score").textContent, lignes: [...document.querySelectorAll("#dl-recap li b")].map(b => b.textContent) }));
  verifier("Duel sur la carte, fin : score, distance moyenne de chacun, et la capitale de chaque question",
    finC.score === `${totalC.c} à ${totalC.d}` && /^Épingle sur la carte · 10\squestions · Vous : \d+ épingles, à [\d\s ]+ km en moyenne · Denis : \d+ épingles, à [\d\s ]+ km en moyenne$/.test(finC.temps)
    && finC.lignes.length === 10 && finC.lignes.every((t, k) => t === CARTE.capitales[pc.q[k].p][0][0]), finC);
  verifier("Duel sur la carte : pas de débordement horizontal", !(await c.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)));
  for (const [n, x] of [["Carla", Cj], ["Denis", Dj]]) verifier(`Duel sur la carte : aucune erreur de script (${n})`, !x.erreurs.length, x.erreurs);
  await Cj.ctx.close(); await Dj.ctx.close();

  /* ---------- Duel à trois : Alma (hôte), Basile, puis Cyrielle ----------
     Cyrielle arrive pendant une partie à deux : elle attend au salon et joue la suivante. Au classement, seule la 1re place gagne. */
  const A3 = await joueur(nav), a3 = A3.p;
  await poser(a3, "Alma", "aviatrice");
  await a3.click("#dl-creer"); await a3.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  const code3 = (await a3.textContent("#dl-code-affiche")).trim();
  await a3.click("#dl-sujet label:has(input[value=capitale])");
  await a3.click("#dl-nombre label:has(input[value='10'])");
  await a3.click("#dl-pays label:has(input[value=tous])");
  const B3 = await joueur(nav, "#" + code3), b3 = B3.p;
  await poser(b3, "Basile", "navigateur");
  await b3.click("#dl-rejoindre"); await b3.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  await a3.waitForFunction(() => !document.querySelector("#dl-commencer").disabled, null, { timeout: 10000 });
  await a3.click("#dl-commencer");
  await Promise.all([a3, b3].map(p => p.waitForSelector("#dl-partie:not([hidden])")));
  const C3 = await joueur(nav, "#" + code3), c3 = C3.p;
  await poser(c3, "Cyrielle", "medecin");
  await c3.click("#dl-rejoindre"); await c3.waitForSelector("#dl-salon:not([hidden])", { timeout: 10000 });
  await c3.waitForFunction(() => /partie est en cours/.test(document.querySelector("#dl-attente").textContent), null, { timeout: 5000 }).catch(() => {});
  const pDeux = await lireBase(`duels/${code3}/partie`);
  const deux = await a3.evaluate(() => document.querySelector("#dl-camp-lui2").hidden && !document.querySelector("#dl-tableau").classList.contains("dl-trois"));
  verifier("Duel à trois : arrivée pendant une partie à deux, Cyrielle attend au salon (« vous jouerez la suivante ») ; la partie continue à deux",
    JSON.stringify(pDeux.j) === '["a","b"]' && deux && /partie est en cours : vous jouerez la suivante/.test(await c3.textContent("#dl-attente")) && await c3.isHidden("#dl-partie"), { j: pDeux.j, deux });
  a3.once("dialog", d => d.accept());
  await a3.click("#dl-arreter");
  await a3.waitForSelector("#dl-salon:not([hidden])");
  await a3.waitForFunction(() => document.querySelectorAll("#dl-joueurs .dl-la").length === 3 && !document.querySelector("#dl-commencer").disabled, null, { timeout: 10000 });
  await capture(a3, "11-trois-salon");
  // Les résultats envoyés au classement, vus de chaque appareil.
  for (const p of [a3, b3, c3]) await p.evaluate(() => { window.__duels = []; const f = window.MorandCompte.duel; window.MorandCompte.duel = o => { window.__duels.push(JSON.parse(JSON.stringify(o))); return f(o); }; });
  await a3.click("#dl-commencer");
  await Promise.all([a3, b3, c3].map(p => p.waitForSelector("#dl-partie:not([hidden])")));
  const dec3 = await b3.evaluate(() => [document.querySelector("#dl-decompte-duel").textContent, document.querySelectorAll("#dl-decompte-duel .mc-avatar").length]);
  await attendre(400); await capture(b3, "12-trois-decompte");
  let p3 = null;
  for (let k = 0; k < 50 && !(p3 && p3.q && p3.id !== pDeux.id); k++) { p3 = await lireBase(`duels/${code3}/partie`); if (!(p3 && p3.q && p3.id !== pDeux.id)) await attendre(100); }
  verifier("Duel à trois : la partie compte les trois joueurs ; décompte « Vous contre Alma et Cyrielle », trois portraits", JSON.stringify(p3.j) === '["a","b","c"]'
    && dec3[0] === "Vous contre Alma et Cyrielle" && dec3[1] === 3, { j: p3.j, dec3 });
  const plan3 = [
    async q => { await toucher(a3, q.b); await attendre(1200); await toucher(b3, q.b); await toucher(c3, faux(q)); },                          // Alma, puis Basile ; Cyrielle se trompe
    async q => { await toucher(c3, q.b); await attendre(800); await toucher(b3, q.b); await attendre(800); await toucher(a3, q.b); },        // Cyrielle, Basile, Alma
    async () => {},                                                                                                                          // personne
    async q => { await Promise.all([toucher(b3, q.b), toucher(c3, q.b)]); await toucher(a3, faux(q)); },                                     // Basile et Cyrielle ensemble
  ];
  const reste3 = i => async q => { await toucher(a3, q.b); await attendre(800); await toucher(b3, i % 2 ? faux(q) : q.b); await toucher(c3, faux(q)); };
  const prevu3 = [r => r.a === 20 && r.b >= 11 && r.b <= 19 && r.c === 0, r => r.c > r.b && r.b > r.a && r.a > 0, r => !r.a && !r.b && !r.c, r => r.b > 0 && r.c > 0 && !r.a];
  const total3 = { a: 0, b: 0, c: 0 }, res3 = [];
  const vue3 = p => p.evaluate(() => ["moi", "lui", "lui2"].map(k => Number(document.querySelector("#dl-pts-" + k).textContent)));
  const manche3 = p => p.evaluate(() => ({ cache: document.querySelector("#dl-manche").hidden, titre: (document.querySelector("#dl-manche .dl-ecran-titre") || {}).textContent, verdict: document.querySelector("#dl-verdict").textContent,
    lignes: [...document.querySelectorAll("#dl-manche .dl-podium-manche li")].map(l => [l.querySelector("b").textContent, l.querySelector("span").textContent, l.querySelector("em").textContent, !!l.querySelector("img.mc-avatar")]) }));
  for (let i = 0; i < 10; i++) {
    await Promise.all([a3, b3, c3].map(p => visible(p, i)));
    const q = p3.q[i];
    if (i === 0) {
      const t = await a3.evaluate(() => ({ trois: document.querySelector("#dl-tableau").classList.contains("dl-trois"), lui2: !document.querySelector("#dl-camp-lui2").hidden,
        noms: ["moi", "lui", "lui2"].map(k => document.querySelector("#dl-nom-" + k).textContent), avs: [...document.querySelectorAll("#dl-tableau img.mc-avatar")].map(i => i.getAttribute("src")),
        deborde: document.documentElement.scrollWidth > innerWidth + 1 }));
      const tc = await c3.evaluate(() => ["lui", "lui2"].map(k => document.querySelector("#dl-nom-" + k).textContent));
      await capture(a3, "13-trois-question");
      verifier("Duel à trois : trois scores en haut (vous, puis vos deux adversaires, avec leur portrait), sans débordement", t.trois && t.lui2 && t.noms.join() === "Alma,Basile,Cyrielle"
        && t.avs.length === 3 && /medecin/.test(t.avs[2]) && tc.join() === "Alma,Basile" && !t.deborde, { t, tc });
    }
    await (plan3[i] || reste3(i))(q);
    await Promise.all([a3, b3, c3].map(p => verdict(p, i)));
    const res = (await lireBase(`duels/${code3}/res/${p3.id}-${i}`)) || {}, clics = (await lireBase(`duels/${code3}/clics/${p3.id}-${i}`)) || {};
    const pt = r => clics[r] && clics[r].c === q.b ? valeur(clics[r].ms) : 0;
    verifier(`Duel à trois, question ${i + 1} : les points des trois joueurs`, ["a", "b", "c"].every(r => res[r] === pt(r)) && (prevu3[i] || (r => r.a > r.c && r.c === 0))(res), { res, clics });
    res3.push(res); for (const r of ["a", "b", "c"]) total3[r] += Number(res[r]) || 0;
    if (i === 0 || i === 3) {
      await Promise.all([a3, b3, c3].map(p => p.waitForFunction(() => !document.querySelector("#dl-manche").hidden, null, { timeout: 4000 }).catch(() => {})));
      const [ma, mb, mc] = await Promise.all([a3, b3, c3].map(manche3));
      if (i === 0) {
        await attendre(500); await capture(a3, "14-trois-manche"); await capture(c3, "14-trois-manche-perdue");
        verifier("Duel à trois : mini-podium de la question (rang, portrait, nom, points et temps)", !ma.cache && ma.titre === "Manche gagnée" && ma.lignes.length === 3
          && ma.lignes.map(l => l[0] + l[1]).join() === "1Vous,2Basile,–Cyrielle" && ma.lignes.every(l => l[3]) && /^\+20 en /.test(ma.lignes[0][2]) && ma.lignes[2][2] === "mauvaise réponse", ma);
        verifier("Duel à trois : verdict du gagnant, avec les points des deux autres", new RegExp(`^Manche pour vous : \\+20 \\(Basile \\+${res.b}, Cyrielle \\+0\\)$`).test(ma.verdict), ma.verdict);
        verifier("Duel à trois : chez le dernier, « Alma passe devant vous »", mc.titre === "Alma passe devant vous" && mc.lignes.map(l => l[1]).join() === "Alma,Basile,Vous"
          && mc.verdict === "Manche pour Alma : +20 (vous +0)", mc);
      } else if (res.b === res.c) {
        await capture(a3, "15-trois-egalite");
        verifier("Duel à trois : ex æquo en tête, « Basile et Cyrielle passent devant vous » ; « Égalité en tête » pour eux", ma.titre === "Basile et Cyrielle passent devant vous"
          && ma.verdict === `Manche pour Basile et Cyrielle : +${res.b} (vous +0)` && mb.titre === "Égalité en tête" && mb.verdict === `Égalité en tête : +${res.b}`
          && mb.lignes.map(l => l[0]).join() === "1,1,–", { ma, mb });
      }
    }
    if (i === 2) verifier("Duel à trois : personne ne marque", (await a3.textContent("#dl-verdict")) === "Personne ne marque");
    const [va, vb, vc] = await Promise.all([a3, b3, c3].map(vue3));
    verifier(`Duel à trois, question ${i + 1} : même score sur les trois appareils`, va.join() === [total3.a, total3.b, total3.c].join() && vb.join() === [total3.b, total3.a, total3.c].join()
      && vc.join() === [total3.c, total3.a, total3.b].join(), { va, vb, vc, total3 });
  }
  await Promise.all([a3, b3, c3].map(p => p.waitForSelector("#dl-fin:not([hidden])", { timeout: 15000 })));
  await attendre(1000); await capture(a3, "16-trois-fin"); await capture(c3, "16-trois-fin-3e");
  const fin3 = p => p.evaluate(() => ({ titre: document.querySelector("#dl-fin-titre").textContent, score: document.querySelector("#dl-fin-score").textContent,
    marches: [...document.querySelectorAll("#dl-fin-portraits.dl-podium .dl-marche")].map(m => [(m.className.match(/dl-m\d/) || [""])[0], m.querySelector("span").textContent, Number(m.querySelector("b").textContent), !!m.querySelector("img.mc-avatar")]),
    recap: [...document.querySelectorAll("#dl-recap .dl-gagnant")].map(x => x.textContent), temps: document.querySelector("#dl-fin-temps").textContent, duels: window.__duels,
    deborde: document.documentElement.scrollWidth > innerWidth + 1 }));
  const [fa, fb, fc] = await Promise.all([a3, b3, c3].map(fin3));
  const ordre3 = total3.a > total3.b && total3.b > total3.c;
  verifier("Duel à trois, fin : Alma 1re, Basile 2e, Cyrielle 3e (barème de la partie)", ordre3, total3);
  verifier("Duel à trois, fin : titres et places (« Victoire ! », « Alma gagne »)", fa.titre === "Victoire !" && fb.titre === "Alma gagne" && fc.titre === "Alma gagne"
    && fa.score === `1re place · ${total3.a} points` && fb.score === `2e place · ${total3.b} points` && fc.score === `3e place · ${total3.c} point${total3.c > 1 ? "s" : ""}`, { fa: [fa.titre, fa.score], fb: [fb.titre, fb.score], fc: [fc.titre, fc.score] });
  verifier("Duel à trois, fin : podium (argent, or, bronze) avec portraits, noms et points", JSON.stringify(fa.marches) === JSON.stringify([["dl-m2", "Basile", total3.b, true], ["dl-m1", "Vous", total3.a, true], ["dl-m3", "Cyrielle", total3.c, true]])
    && JSON.stringify(fc.marches.map(m => m[1])) === '["Basile","Alma","Vous"]', { a: fa.marches, c: fc.marches });
  verifier("Duel à trois, fin : récapitulatif avec les points des trois à chaque question, et les moyennes de chacun", fa.recap.length === 10 && fa.recap.every((t, k) => t === `${res3[k].a} · ${res3[k].b} · ${res3[k].c}`)
    && fc.recap[0] === `${res3[0].c} · ${res3[0].a} · ${res3[0].b}` && /· Vous : \d+ bonnes réponses, .* · Basile : \d+ bonnes réponses, .* · Cyrielle : \d+ bonnes réponses/.test(fa.temps), { recap: fa.recap, temps: fa.temps });
  verifier("Duel à trois, classement : la 1re place seule est une victoire ; les autres, une défaite ; chacun ses points",
    fa.duels.length === 1 && fa.duels[0].victoire === true && fa.duels[0].nul === false && fa.duels[0].points === total3.a
    && [[fb, total3.b], [fc, total3.c]].every(([f, n]) => f.duels.length === 1 && f.duels[0].victoire === false && f.duels[0].nul === false && f.duels[0].points === n), { a: fa.duels, b: fb.duels, c: fc.duels });
  verifier("Duel à trois, fin : pas de débordement horizontal", !fa.deborde && !fc.deborde);
  // Revanche : elle part quand les trois l'ont demandée.
  const rv3 = p => p.evaluate(() => ({ bouton: document.querySelector("#dl-revanche").textContent, off: document.querySelector("#dl-revanche").disabled, texte: document.querySelector("#dl-fin-invite").textContent }));
  await a3.click("#dl-revanche"); await attendre(1200);
  const r31 = { a: await rv3(a3), c: await rv3(c3) };
  verifier("Duel à trois, revanche demandée par l'hôte : il attend les deux autres, qui voient la demande", r31.a.off && r31.a.texte === "En attente de Basile et Cyrielle…"
    && r31.c.bouton === "Accepter la revanche" && r31.c.texte === "Alma veut une revanche !", r31);
  await b3.click("#dl-revanche"); await attendre(1200);
  const r32 = { a: await rv3(a3), c: await rv3(c3), id: (await lireBase(`duels/${code3}/partie`)).id };
  verifier("Duel à trois, revanche : à deux demandes sur trois, rien ne part ; le 3e voit les deux", r32.id === p3.id && r32.a.texte === "En attente de Cyrielle…"
    && r32.c.texte === "Alma et Basile veulent une revanche !", r32);
  await c3.click("#dl-revanche");
  await Promise.all([a3, b3, c3].map(p => p.waitForSelector("#dl-partie:not([hidden])", { timeout: 10000 })));
  const p4 = await lireBase(`duels/${code3}/partie`);
  verifier("Duel à trois, revanche : acceptée par les trois, elle repart à trois", p4.id !== p3.id && JSON.stringify(p4.j) === '["a","b","c"]', { id: p4.id, j: p4.j });
  for (const [n, x] of [["Alma", A3], ["Basile", B3], ["Cyrielle", C3]]) verifier(`Duel à trois : aucune erreur de script (${n})`, !x.erreurs.length, x.erreurs);
  await A3.ctx.close(); await B3.ctx.close(); await C3.ctx.close();
} finally {
  await nav.close(); serveur.close(); emu.kill();
}
console.log(`Duel : ${reussis} vérifications réussies, ${echecs} échec${echecs > 1 ? "s" : ""}.`);
process.exit(echecs ? 1 : 0);
