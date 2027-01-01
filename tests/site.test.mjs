/* Tests du site Morand (accueil, Guide, Map, CRDS, Codes, confidentialité), dans Chromium (Playwright).
     node tests/site.test.mjs            tous les scénarios
     SCENARIOS=crds,codes node tests/site.test.mjs
   Le test sert le dépôt lui-même sur un port libre ; les appels vers d'autres sites (tuiles de la carte) sont bloqués.
   Aucune donnée personnelle : seulement les pages et les données publiées. */
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { lireBanque } from "../outils/cmfc/lire-banque.mjs";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright");

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".mp3": "audio/mpeg", ".pdf": "application/pdf" };
const serveur = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname); if (p.endsWith("/")) p += "index.html";
  const f = path.join(RACINE, p);
  if (!f.startsWith(RACINE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end("introuvable"); return; }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => serveur.listen(0, "127.0.0.1", r));
const BASE = `http://127.0.0.1:${serveur.address().port}`;

let reussis = 0, echecs = 0;
function verifier(nom, condition, detail) {
  if (condition) reussis++;
  else { echecs++; console.error(`ÉCHEC : ${nom}${detail !== undefined ? ` (${typeof detail === "string" ? detail : JSON.stringify(detail)})` : ""}`); }
}
const lire = f => fs.readFileSync(path.join(RACINE, f), "utf8");
// Les 50 plus difficiles : les 50 pays les moins peuplés hors d'Europe (quiz, Épingle et duel).
const DIFFICILES = (() => { const pop = x => (x.infos || {}).population || 0;
  return new Set(JSON.parse(lire("capitales/pays.json")).filter(x => x.continent !== "Europe")
    .sort((a, b) => pop(a) - pop(b) || a.pays.localeCompare(b.pays, "fr")).slice(0, 50).map(x => x.pays)); })();
const VISITES = JSON.parse(fs.readFileSync(path.join(RACINE, "outils/visite/pages.json"), "utf8"));
const SEUL = process.env.GUIDE || ""; /* GUIDE=reflux SCENARIOS=visite,notesguides : un seul guide, pour l'essai */
const PAGES = [...Object.keys(VISITES).map(k => `/${k}/`), "/", "/guides/", "/guides/ressources-communautaires/", "/map/", "/crds/", "/codes/", "/confidentialite/", "/merci/", "/locomoteur/", "/locomoteur/genou/", "/entrainement/", "/locomoteur/donnees/", "/locomoteur/morandle/", "/capitales/", "/cmfc/", "/cmfc/duel/", "/cmfc/statistiques/", "/capitales/duel/", "/capitales/compte/", "/capitales/classement/", "/antidepresseurs/", "/antidepresseurs/choix/", "/anxiete/", "/anxiete/choix/", "/douleur/", "/douleur/choix/", "/migraine/", "/migraine/choix/", "/insomnie/", "/insomnie/choix/", "/contraception/", "/contraception/choix/", "/guides/aide-decision/", "/bilan/", "/grossesse/", "/tdah/", "/antibiotiques/", "/lumisigouin/"];
const OUTILS = ["/guides/", "/guides/ressources-communautaires/", "/map/", "/crds/", "/codes/"];
const TRONQUE = /<\s*\d+[a-zA-Z]{0,3}>/;

const MARQUES = createRequire(import.meta.url)("../assets/marques.js"), donneesOutil = f => { const s = fs.readFileSync(new URL(".." + f, import.meta.url), "utf8"); return JSON.parse(s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1)); };
function nomsCourts(chemin) {
  const c = chemin.split(/[?#]/)[0]; if (c === "/tdah/") return donneesOutil("/tdah/donnees.js").meds.map(m => [m.nom, m.court]);
  if (!/^\/(antidepresseurs|anxiete|insomnie|migraine|douleur|contraception)\/choix\/$/.test(c)) return [];
  const d = donneesOutil(c + "donnees.js"), l = d.molecules.concat((d.essais || {}).autres || []), brut = l.map(m => m.dci); return MARQUES.molecules(l).map((m, i) => [m.dci, brut[i]]).filter(x => x[0] !== x[1]).flatMap(x => x[1].includes(", ") ? [x, x.map(t => t.split(", ").pop())] : [x]);   // listes séparées par des virgules
}
const sansNoms = t => Object.values(MARQUES.T).reduce((t, q) => t.split(" (" + q + ")").join(""), t);   // retire tous les noms commerciaux de la table
const sansMarque = (t, l) => l.slice().sort((a, b) => b[0].length - a[0].length).reduce((t, [n, c]) => { const e = x => JSON.stringify(x).slice(1, -1), b = x => x.charAt(0).toLowerCase() + x.slice(1); return t.split(e(n)).join(e(c)).split(e(b(n))).join(e(b(c))); }, t);
async function ouvrir(nav, chemin, { largeur = 390, hauteur = 844, sombre = false, stockage = null, userAgent, horloge = null, installer = false } = {}) {
  const ctx = await nav.newContext({ viewport: { width: largeur, height: hauteur }, serviceWorkers: "block", colorScheme: sombre ? "dark" : "light", ...(userAgent ? { userAgent, isMobile: true, hasTouch: true } : {}) });
  await ctx.addInitScript(s => { try { sessionStorage.setItem("morand.ouverture", "1"); if (s) for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } catch (e) { /* stockage indisponible */ } }, stockage);
  await ctx.route("**/*", r => r.request().url().startsWith(BASE) ? r.continue() : r.abort());
  const p = await ctx.newPage(), erreurs = [];
  // CMFC : la page met des espaces insécables (« ? », « : »…) que la banque n'a pas ; les textes lus sont comparés sans cette différence.
  if (chemin === "/cmfc/") for (const m of ["evaluate", "textContent", "$$eval"]) { const f = p[m].bind(p);
    p[m] = async (...a) => { const v = await f(...a); return v === undefined || v === null ? v : JSON.parse(JSON.stringify(v).replace(/\u00a0/g, " ")); }; }
  // Outils d'aide à la décision : « Sertraline (Zoloft) » à l'écran ; les scénarios raisonnent sur le nom court, l'affichage est vérifié à part (scénario marques).
  const courts = nomsCourts(chemin); if (courts.length) for (const m of ["evaluate", "textContent", "inputValue"]) { const f = p[m].bind(p); p[m] = async (...a) => { const v = await f(...a); return v == null ? v : JSON.parse(sansMarque(JSON.stringify(v), courts)); }; }
  if (horloge && installer) await p.clock.install({ time: new Date(horloge) });   // horloge factice : Date, performance.now et minuteries (runFor, fastForward)
  else if (horloge) await p.clock.setFixedTime(new Date(horloge));   // heure figée (Date seulement ; les minuteries tournent)
  // Les appels bloqués vers d'autres sites (fond de carte) ne comptent pas comme des erreurs de la page.
  const dehors = t => /Failed to fetch|Failed to load resource|ERR_FAILED|net::|AJAXError/.test(t);
  p.on("pageerror", e => { if (!dehors(String(e))) erreurs.push(String(e)); });
  p.on("console", m => { if (m.type() === "error" && !dehors(m.text())) erreurs.push(m.text()); });
  const rep = await p.goto(BASE + chemin); await p.waitForTimeout(700);
  return { ctx, p, erreurs, statut: rep.status() };
}
const deborde = p => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const donneesAD = () => JSON.parse(lire("antidepresseurs/choix/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.AD = /, "").replace(/;\s*$/, ""));
const donneesANX = () => JSON.parse(lire("anxiete/choix/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.ANX = /, "").replace(/;\s*$/, ""));
const donneesDOU = () => JSON.parse(lire("douleur/choix/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.DOU = /, "").replace(/;\s*$/, ""));
const donneesMIG = () => JSON.parse(lire("migraine/choix/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.MIG = /, "").replace(/;\s*$/, ""));
const donneesINS = () => JSON.parse(lire("insomnie/choix/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.INS = /, "").replace(/;\s*$/, ""));
const donneesCON = () => JSON.parse(lire("contraception/choix/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.CON = /, "").replace(/;\s*$/, ""));

/* 1. Chaque page s'ouvre, sans erreur de script, sans défilement horizontal, à trois largeurs. */
async function pages(nav) {
  for (const largeur of [320, 390, 1280]) for (const u of PAGES) {
    const { ctx, p, erreurs, statut } = await ouvrir(nav, u, { largeur, hauteur: largeur > 1000 ? 800 : 700 });
    verifier(`${u} à ${largeur} px : la page s'ouvre`, statut === 200, statut);
    verifier(`${u} à ${largeur} px : aucune erreur de script`, erreurs.length === 0, erreurs);
    verifier(`${u} à ${largeur} px : pas de défilement horizontal`, !(await deborde(p)));
    // Pages de texte : une seule colonne, le titre au-dessus des paragraphes (pas côte à côte).
    if (u === "/confidentialite/") verifier(`${u} à ${largeur} px : une seule colonne de texte`, await p.evaluate(() => {
      const h = document.querySelector("main h1").getBoundingClientRect(), t = document.querySelector("main p").getBoundingClientRect();
      return t.top >= h.bottom && t.width > 250; }));
    await ctx.close();
  }
}

/* 2. Navigation : les six outils sur une ligne, l'outil courant marqué, sans chevaucher « Morand ». */
async function navigation(nav) {
  const ATTENDU = { "/guides/": "Guide", "/guides/ressources-communautaires/": "Guide", "/map/": "Map", "/crds/": "CRDS", "/codes/": "Codes" };
  for (const largeur of [320, 390, 1280]) for (const u of OUTILS) {
    const { ctx, p } = await ouvrir(nav, u, { largeur });
    const r = await p.evaluate(() => { const n = document.querySelector("nav[aria-label='Outils Morand']"); if (!n) return null;
      const a = [...n.querySelectorAll("a")], b = a.map(x => x.getBoundingClientRect()), m = n.parentElement.querySelector("a").getBoundingClientRect();
      return { noms: a.map(x => x.textContent.trim()), liens: a.map(x => x.getAttribute("href")), courant: (n.querySelector("[aria-current='page']") || {}).textContent,
        uneLigne: Math.abs(b[0].top - b[b.length - 1].top) < 2, dansEcran: b[b.length - 1].right <= innerWidth + 1, chevauche: m.right > b[0].left - 2 }; });
    verifier(`${u} à ${largeur} px : six outils dans l'en-tête`, r && r.noms.join() === "Wealth,Guide,Map,CRDS,Codes,MSK" && r.liens.join() === "/wealth/,/guides/,/map/,/crds/,/codes/,/locomoteur/", r);
    verifier(`${u} à ${largeur} px : onglets sur une ligne, dans l'écran, sans toucher « Morand »`, r && r.uneLigne && r.dansEcran && !r.chevauche, r);
    verifier(`${u} à ${largeur} px : l'outil courant est marqué`, r && r.courant === ATTENDU[u], r && r.courant);
    await ctx.close();
  }
}

/* 3. Mots collés : dans un conteneur en flex, une espace au début d'un élément disparaît (« GUIDESCLINIQUES »). */
async function motsColles(nav) {
  for (const largeur of [390, 1280]) for (const u of PAGES) {
    const { ctx, p } = await ouvrir(nav, u, { largeur });
    const colles = await p.evaluate(() => { const out = new Set();
      for (const e of document.querySelectorAll("body *")) { const cs = getComputedStyle(e); if (!/flex|grid/.test(cs.display) || !e.getClientRects().length) continue;
        const enfants = [...e.childNodes].filter(n => n.nodeType === 1 ? getComputedStyle(n).display !== "none" && n.getClientRects().length : n.textContent.trim());
        for (let i = 1; i < enfants.length; i++) { const a = enfants[i - 1], k = enfants[i]; if (k.nodeType !== 1) continue; const ks = getComputedStyle(k);
          if (/^\s+\S/.test(k.textContent) && /\S$/.test(a.textContent) && !parseFloat(cs.columnGap) && !parseFloat(ks.marginLeft) && ks.whiteSpace !== "pre" && /^inline/.test(ks.display) === false && ks.display !== "block" && ks.display !== "flex" && ks.display !== "grid") continue;
          if (/^\s+\S/.test(k.textContent) && /\S$/.test(a.textContent) && cs.flexDirection !== "column" && !parseFloat(cs.columnGap) && !parseFloat(ks.marginLeft) && ks.whiteSpace !== "pre" && k.tagName === "SPAN")
            out.add(e.textContent.replace(/\s+/g, " ").trim().slice(0, 60)); } }
      return [...out]; });
    verifier(`${u} à ${largeur} px : aucun mot collé`, colles.length === 0, colles);
    await ctx.close();
  }
}

/* 4. Accueil : six outils qui tiennent dans l'écran ; la recherche unique trouve dans chaque outil. */
async function accueil(nav) {
  for (const [largeur, hauteur] of [[390, 844], [320, 568], [1280, 720]]) {
    const { ctx, p } = await ouvrir(nav, "/", { largeur, hauteur });
    const r = await p.evaluate(() => ({ outils: [...document.querySelectorAll("#outils a")].map(a => a.getAttribute("href")), bas: document.querySelector(".pied").getBoundingClientRect().bottom, titre: document.querySelector("h1").textContent }));
    verifier(`accueil ${largeur}×${hauteur} : six outils`, r.outils.join() === "/wealth/,/guides/,/map/,/crds/,/codes/,/locomoteur/", r.outils);
    verifier(`accueil ${largeur}×${hauteur} : tout tient dans l'écran`, r.bas <= hauteur + 1, Math.round(r.bas));
    // La barre de recherche : un bouton « Chercher » dans le champ, et l'exemple tient en entier à côté du bouton.
    const b = await p.evaluate(() => { const i = document.getElementById("rg-q"), bt = document.querySelector(".rg-bouton"), ri = i.getBoundingClientRect(), rb = bt.getBoundingClientRect();
      const cs = getComputedStyle(i), ps = getComputedStyle(i, "::placeholder"), c = document.createElement("canvas").getContext("2d"); c.font = `${ps.fontWeight} ${ps.fontSize} Inter`;
      return { texte: bt.textContent, dedans: rb.left > ri.left && rb.right <= ri.right && rb.top >= ri.top && rb.bottom <= ri.bottom, haut: rb.height,
        place: ri.width - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), /* clientWidth d'un champ de recherche vaut 200 dans Chromium */ exemple: Math.ceil(c.measureText(i.placeholder).width), titre: document.querySelector("h1").getBoundingClientRect().top, tete: document.querySelector(".tete").getBoundingClientRect().bottom }; });
    verifier(`accueil ${largeur}×${hauteur} : bouton « Chercher » dans le champ`, b.texte === "Chercher" && b.dedans && b.haut >= 34, b);
    verifier(`accueil ${largeur}×${hauteur} : l'exemple de recherche n'est pas coupé`, b.exemple <= b.place, b);
    verifier(`accueil ${largeur}×${hauteur} : le titre ne passe pas sous l'en-tête`, b.titre >= b.tete, b);
    // Ordinateur : « Installer l'app » centré sur la première ligne du titre, aligné à droite sur le filet de l'en-tête.
    if (largeur >= 1000) {
      const i = await p.evaluate(() => { document.getElementById("installer-ligne").hidden = false;
        const bt = document.getElementById("installer").getBoundingClientRect(), h1 = document.querySelector("h1"), rg = document.createRange();
        rg.setStart(h1.firstChild, 0); rg.setEnd(h1.firstChild, h1.firstChild.length); const l1 = rg.getBoundingClientRect(), f = document.querySelector(".tete").getBoundingClientRect();
        return { ecart: Math.abs((bt.top + bt.bottom) / 2 - (l1.top + l1.bottom) / 2), droite: Math.abs(bt.right - f.right), bas: document.querySelector(".pied").getBoundingClientRect().bottom }; });
      verifier(`accueil ${largeur}×${hauteur} : « Installer l'app » centré sur « Six outils », aligné à droite`, i.ecart <= 2 && i.droite <= 1 && i.bas <= hauteur + 1, i);
    }
    await ctx.close();
  }
  const { ctx, p, erreurs } = await ouvrir(nav, "/");
  const chercher = async t => { await p.fill("#rg-q", t); await p.waitForTimeout(t ? 900 : 250); return p.evaluate(() => ({ groupes: [...document.querySelectorAll(".rg-groupe h2")].map(h => h.childNodes[1].textContent),
    etat: document.getElementById("rg-etat").textContent, outils: !!document.getElementById("outils").offsetParent, liens: [...document.querySelectorAll(".rg-groupe li a")].map(a => a.getAttribute("href")) })); };
  const tvp = await chercher("TVP");
  verifier("recherche de l'accueil : « TVP » trouve l'accueil clinique, le CRDS et les guides", ["Accueil clinique", "CRDS", "Guides cliniques"].every(g => tvp.groupes.includes(g)) && !tvp.outils, tvp.groupes);
  verifier("recherche de l'accueil : les liens mènent aux outils, avec la recherche", tvp.liens.some(l => l.startsWith("/crds/?q=")), tvp.liens.slice(0, 3));
  const code = await chercher("15804");
  verifier("recherche de l'accueil : un code d'acte mène à Codes Morand", code.groupes.join() === "Codes" && code.liens[0] === "/codes/?q=15804", code);
  // Outils d'aide à la décision : trouvés par sujet, molécule, marque ou vaccin, en tête des résultats.
  const sert = await chercher("sertraline"), vrs = await chercher("vaccin VRS"), inso = await chercher("insomnie");
  verifier("recherche de l'accueil : « sertraline », « vaccin VRS » et « insomnie » mènent aux outils d'aide à la décision, en tête des résultats",
    [sert, vrs, inso].every(x => x.groupes[0] === "Aide à la décision") && sert.liens.includes("/antidepresseurs/choix/") && sert.liens.includes("/anxiete/choix/")
    && vrs.liens.includes("/bilan/") && vrs.liens.includes("/grossesse/") && inso.liens[0] === "/insomnie/choix/", [sert, vrs, inso].map(x => [x.groupes[0], x.liens.slice(0, 2)]));
  const rien = await chercher("zzzzq");
  verifier("recherche de l'accueil : aucun résultat, c'est dit", rien.groupes.length === 0 && rien.etat.startsWith("Aucun résultat"), rien.etat);
  // Le bouton « Chercher » lance la recherche ; champ vide, il place le curseur dans le champ.
  await p.fill("#rg-q", "syncope"); await p.click(".rg-bouton"); await p.waitForTimeout(900);
  const bouton = await p.evaluate(() => ({ groupes: document.querySelectorAll(".rg-groupe").length, url: location.pathname + location.search }));
  verifier("recherche de l'accueil : le bouton « Chercher » lance la recherche, sans quitter la page", bouton.groupes > 0 && bouton.url === "/", bouton);
  await p.fill("#rg-q", ""); await p.waitForTimeout(250); await p.click(".rg-bouton");
  verifier("recherche de l'accueil : bouton sur un champ vide, le curseur va dans le champ", await p.evaluate(() => document.activeElement.id === "rg-q"));
  const vide = await chercher("");
  verifier("recherche de l'accueil : champ vidé, les outils reviennent", vide.outils && vide.groupes.length === 0);
  verifier("recherche de l'accueil : aucune erreur", erreurs.length === 0, erreurs);
  await ctx.close();
  // Safari sur iPhone : « Installer l'app » est affiché (plus haut) ; le pied (« Confidentialité », « MMXXVI ») reste dans l'écran, sans défilement.
  // Hauteurs visibles de Safari, barre d'adresse déployée : iPhone SE (1re gén.), SE (2e et 3e gén.), 13 mini, 15.
  const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  for (const [largeur, hauteur] of [[320, 568], [375, 553], [375, 629], [393, 659]]) {
    const o = await ouvrir(nav, "/", { largeur, hauteur, userAgent: IPHONE });
    const r = await o.p.evaluate(() => { const pied = document.querySelector(".pied").getBoundingClientRect(), liste = document.getElementById("outils").getBoundingClientRect();
      return { installer: !document.getElementById("installer-ligne").hidden, piedBas: Math.round(pied.bottom), piedHaut: Math.round(pied.top), listeBas: Math.round(liste.bottom), defile: document.documentElement.scrollHeight - innerHeight }; });
    verifier(`accueil, Safari sur iPhone ${largeur}×${hauteur} : « Installer l'app » affiché, pied entier dans l'écran, rien ne chevauche, pas de défilement`, r.installer && r.piedBas <= hauteur && r.listeBas <= r.piedHaut + 1 && r.defile <= 1, r);
    await o.ctx.close();
  }
  // Clin d'œil : « MMXXVI », au pied, n'est pas un lien ; au survol, seul le curseur change (doré) ; un clic ouvre les remerciements.
  for (const [largeur, hauteur] of [[390, 844], [1280, 720]]) {
    const o = await ouvrir(nav, "/", { largeur, hauteur });
    const a = await o.p.evaluate(() => { const e = document.querySelector(".pied-annee"), cs = getComputedStyle(e), r = e.getBoundingClientRect();
      return { texte: e.textContent, lien: !!e.closest("a"), curseur: cs.cursor, couleur: cs.color, voisin: getComputedStyle(document.querySelector(".pied")).color, haut: r.height }; });
    verifier(`accueil ${largeur} px : « MMXXVI » discret (pas un lien, même couleur que le pied)`, a.texte === "MMXXVI" && !a.lien && a.couleur === a.voisin, a);
    verifier(`accueil ${largeur} px : curseur en étoile dorée sur « MMXXVI », pas la main`, a.curseur.includes("curseur-etoile.svg") && !a.curseur.includes("pointer"), a.curseur);
    verifier(`accueil ${largeur} px : « MMXXVI » assez grand pour le doigt`, a.haut >= 38, a.haut);
    await o.p.click(".pied-annee"); await o.p.waitForURL("**/merci/"); await o.p.waitForTimeout(3400);
    const m = await o.p.evaluate(() => { const img = document.querySelector(".merci-portrait");
      return { titre: document.querySelector("h1").textContent, portrait: img.complete && img.naturalWidth > 0, visible: getComputedStyle(document.querySelector(".merci-plaque")).opacity }; });
    verifier(`accueil ${largeur} px : un clic sur « MMXXVI » ouvre les remerciements, portrait chargé`, m.titre === "Dr Philippe Morand" && m.portrait, m);
    verifier(`remerciements ${largeur} px : tout le texte finit par apparaître`, +m.visible === 1, m.visible);
    const pluie = await o.p.evaluate(() => { const c = document.querySelector(".merci-pluie"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++;
      const r = c.getBoundingClientRect(); return { points: n, plein: r.width === innerWidth || r.width === document.documentElement.clientWidth, clics: getComputedStyle(c).pointerEvents }; });
    verifier(`remerciements ${largeur} px : la pluie d'étoiles dorées tombe sur toute la page, sans bloquer les clics`, pluie.points > 50 && pluie.plein && pluie.clics === "none", pluie);
    // Musique : le fichier se charge ; elle joue déjà, ou le bouton invite à la lancer ; le bouton la coupe et la relance.
    const son = () => o.p.evaluate(() => { const a = document.querySelector(".merci-audio"), b = document.querySelector(".merci-son");
      return { duree: Math.round(a.duration), pret: a.readyState, joue: !a.paused, bouton: !b.hidden, classe: b.className, etiquette: b.getAttribute("aria-label") }; });
    const s0 = await son();
    verifier(`remerciements ${largeur} px : la musique se charge (2 min 57 s) et joue, ou le bouton invite à la lancer`, s0.duree === 177 && s0.pret >= 1 && s0.bouton && (s0.joue || s0.classe.includes("invite")), s0);
    if (!s0.joue) await o.p.click(".merci-son");
    await o.p.waitForTimeout(400); const s1 = await son();
    await o.p.click(".merci-son"); await o.p.waitForTimeout(300); const s2 = await son();
    verifier(`remerciements ${largeur} px : le bouton doré coupe la musique`, s1.joue && s1.etiquette === "Couper la musique" && !s2.joue && s2.etiquette === "Jouer la musique", { s1, s2 });
    verifier(`remerciements ${largeur} px : aucune erreur`, o.erreurs.length === 0, o.erreurs);
    await o.ctx.close();
  }
}

/* 5. CRDS : recherche, onglets, accueil clinique de Pierre-Boucher, favoris et recherches récentes. */
async function crds(nav) {
  const D = JSON.parse(lire("crds/crds_data.json")), PB = D.accueil_clinique.pierre_boucher;
  const { ctx, p, erreurs } = await ouvrir(nav, "/crds/");
  const etat = () => p.evaluate(() => ({ etat: document.getElementById("cr-etat").textContent, tuiles: document.querySelectorAll(".cr-spec").length, panneau: document.querySelectorAll(".cr-ac-panneau").length,
    cartes: document.querySelectorAll(".cr-carte").length, ac: [...document.querySelectorAll(".cr-carte-ac h3")].map(h => h.textContent), onglets: [...document.querySelectorAll(".cr-vue")].map(b => b.textContent + (b.getAttribute("aria-selected") === "true" ? "*" : "")) }));
  // TPP : les seuils de l'ordonnance (Wells ≥ 2) ; la phrase du portail sur les scores de 1 ou 2 n'est pas reprise.
  const tpp = JSON.stringify(PB.protocoles.find(x => x.id === "pb-tpp") || null);
  verifier("Accueil clinique, TPP : la phrase du portail « scores de Wells de 1 ou 2 » n'est pas affichée ; les seuils de l'ordonnance, oui",
    tpp !== "null" && !/Wells de 1 ou 2, un doppler/.test(tpp) && /Wells ≥ 2/.test(tpp), tpp.slice(0, 200));
  let e = await etat();
  verifier("CRDS : au départ, les spécialités", e.tuiles === D.formulaires.length && e.panneau === 0 && e.onglets.join() === "CRDS*,Accueil clinique,Favoris", e);
  await p.click('.cr-vue[data-v="accueil"]'); await p.waitForTimeout(200); e = await etat();
  verifier("CRDS : l'onglet Accueil clinique montre le panneau et ses protocoles", e.panneau === 1 && e.tuiles === 0 && (await p.locator(".cr-ac-panneau .cr-ac-puce").count()) === PB.protocoles.length, e);
  verifier("CRDS : sous les coordonnées, seul « Comment référer » reste, replié", await p.evaluate(() => { const d = [...document.querySelectorAll(".cr-ac-panneau > details")]; return d.length === 1 && !d[0].open && d[0].querySelector("summary").textContent === "Comment référer"; }));
  await p.fill("#cr-q", "TVP"); await p.waitForTimeout(300); e = await etat();
  verifier("CRDS : « TVP » trouve le protocole de l'accueil clinique d'abord, puis le CRDS", e.ac.join() === "Thrombophlébite profonde (TPP)" && e.cartes >= 2, e);
  // Chaque protocole se trouve par son nom ; aucun seuil coupé hors des notes repliées.
  let manquants = [], coupes = 0;
  for (const pr of PB.protocoles) { await p.fill("#cr-q", pr.nom); await p.waitForTimeout(120);
    const r = await p.evaluate(nom => { const c = [...document.querySelectorAll(".cr-carte-ac")].find(x => x.querySelector("h3").textContent === nom); if (!c) return null; const k = c.cloneNode(true); k.querySelectorAll(".cr-protocole").forEach(x => x.remove()); return k.textContent; }, pr.nom);
    if (r == null) manquants.push(pr.nom); else if (TRONQUE.test(r)) coupes++; }
  verifier("CRDS : les protocoles de Pierre-Boucher se trouvent tous par leur nom", manquants.length === 0, manquants);
  verifier("CRDS : aucun seuil coupé après « < » dans l'essentiel d'une fiche", coupes === 0, coupes);
  // Favoris et recherches récentes : gardés sur l'appareil.
  await p.fill("#cr-q", "TVP"); await p.waitForTimeout(300);
  await p.click(".cr-carte-ac .cr-fav"); await p.waitForTimeout(1700);
  await p.fill("#cr-q", ""); await p.waitForTimeout(250); await p.click('.cr-vue[data-v="favoris"]'); await p.waitForTimeout(200); e = await etat();
  verifier("CRDS : la fiche étoilée est dans les favoris", e.cartes === 1 && e.onglets.includes("Favoris (1)*"), e);
  verifier("CRDS : la recherche est proposée dans les récentes", (await p.locator(".cr-recent").allTextContents()).join().startsWith("TVP"));
  await p.reload(); await p.waitForTimeout(700); e = await etat();
  verifier("CRDS : les favoris survivent au rechargement", e.onglets.includes("Favoris (1)"), e.onglets);
  await p.goto(BASE + "/crds/?q=cardiologie"); await p.waitForTimeout(700); e = await etat();
  verifier("CRDS : un lien avec ?q= lance la recherche", e.cartes > 3, e.etat);
  // Chaque fiche : « spécialité · catégorie » en surtitre et le formulaire en bas (comme le 14 novembre).
  await p.fill("#cr-q", "ORL adulte et enfant"); await p.waitForTimeout(300);
  const sur = await p.evaluate(() => [...document.querySelectorAll(".cr-carte:not(.cr-carte-ac)")].map(c => ({ sur: c.querySelector(".cr-sur").textContent, pied: c.querySelector(".cr-source").textContent })));
  await p.fill("#cr-q", "Ophtalmologie adulte et enfant"); await p.waitForTimeout(300);
  const oph = await p.evaluate(() => [...document.querySelectorAll(".cr-carte:not(.cr-carte-ac) .cr-sur")].map(x => x.textContent));
  verifier("CRDS : la catégorie qui répète la spécialité n'est pas écrite en double", oph.length > 0 && !oph.some(t => /· Ophtalmologie$/.test(t)) && oph.includes("Ophtalmologie adulte et enfant"), [...new Set(oph)]);
  verifier("CRDS : chaque fiche porte « spécialité · catégorie » et son formulaire en bas", sur.length > 0 && sur.every(o => /^ORL adulte et enfant · \S/.test(o.sur) && /^AH-748 · rév\. .+Formulaire du MSSS$/.test(o.pied)) && !(await p.locator(".cr-groupe").count()), sur.slice(0, 2));
  // Titres : le problème seul ; le libellé complet du formulaire dans les critères.
  const fiche = async q => { await p.fill("#cr-q", q); await p.waitForTimeout(300);
    return p.evaluate(() => { const c = document.querySelector(".cr-carte:not(.cr-carte-ac)"); return { titre: c.querySelector("h3").textContent, criteres: [...c.querySelectorAll(".cr-bloc li")].map(l => l.textContent) }; }); };
  let fi = await fiche("Otites à répétition");
  verifier("CRDS : « Otites » en titre ; « depuis + 3 mois » seulement dans les critères", fi.titre === "Otites" && fi.criteres.some(x => x.includes("Otites à répétition ou séreuse persistante (depuis + 3 mois)")), fi);
  fi = await fiche("conjonctivite");
  verifier("CRDS : plusieurs priorités, le libellé complet en tête des critères", fi.titre === "Conjonctivite" && fi.criteres[0] === "Conjonctivite réfractaire au traitement depuis plus de 2 semaines", fi);
  verifier("CRDS : chaque titre court reprend le début ou les mots du libellé complet", D.problemes.every(x => x.titre && x.titre.length <= x.probleme.length), D.problemes.filter(x => !x.titre || x.titre.length > x.probleme.length).map(x => x.id));
  // Fiche de l'accueil clinique : notes techniques retirées ; contre-indications générales et sources repliées.
  await p.fill("#cr-q", "Thrombophlébite profonde (TPP)"); await p.waitForTimeout(300);
  const f = await p.evaluate(() => { const c = document.querySelector(".cr-carte-ac"); const t = c.textContent;
    return { ecarts: /Écarts relevés/.test(t), omises: /coupées? après le signe/.test(t), gen: !!c.querySelector("details.cr-ci-repli:not([open]) .cr-ci-gen"),
      src: !!c.querySelector("details.cr-sources-ac:not([open]) .cr-source"), srcVisible: [...c.querySelectorAll(".cr-source")].some(x => x.checkVisibility()) }; });
  verifier("Accueil clinique : ni « Écarts relevés » ni lignes omises ; générales et sources repliées", !f.ecarts && !f.omises && f.gen && f.src && !f.srcVisible, f);
  await p.fill("#cr-q", ""); await p.click('.cr-vue[data-v="accueil"]'); await p.waitForTimeout(200);
  verifier("Accueil clinique : la définition tient en une ligne", (await p.textContent(".cr-ac-panneau > .cr-ac-texte")) === "Prise en charge en 24 à 72 h, selon un protocole.");
  verifier("CRDS : plus de phrase sous le titre ; « Sources et limites » sans la liste des 26 formulaires", await p.evaluate(() => !document.querySelector(".cr-intro .cr-lead") && !document.getElementById("cr-formulaires") && /DMÉ ou de SAFIR/.test(document.querySelector(".cr-sources").textContent)));
  verifier("CRDS : aucune erreur", erreurs.length === 0, erreurs);
  await ctx.close();
  // Données : rien de coupé hors des notes d'écarts, aucun nom retiré, des sources partout.
  const sansEcarts = JSON.stringify({ ...PB, acces: { ...PB.acces, ecart_contre_indications: "" }, protocoles: PB.protocoles.map(x => ({ ...x, detail: { ...x.detail, ecarts: [] } })) });
  verifier("données de l'accueil clinique : aucun seuil coupé hors des notes d'écarts", !TRONQUE.test(sansEcarts));
  verifier("données de l'accueil clinique : aucune mention « nom retiré »", !/retir[ée]s? —|\[(nom|noms|cellulaire)/.test(JSON.stringify(PB)));
  verifier("données du CRDS : identifiants uniques", new Set(D.problemes.map(x => x.id)).size === D.problemes.length);
}

/* 6. Codes Morand : répertoire, groupes, codes de vulnérabilité, lien avec ?q=. */
async function codes(nav) {
  const D = JSON.parse(lire("codes/codes_data.json"));
  const { ctx, p, erreurs } = await ouvrir(nav, "/codes/");
  const etat = () => p.evaluate(() => ({ etat: document.getElementById("co-etat").textContent, titres: [...document.querySelectorAll(".co-titre")].map(x => x.textContent), cartes: [...document.querySelectorAll(".co-carte h2")].map(x => x.textContent) }));
  let e = await etat();
  verifier("Codes : au départ, les plus fréquents", e.titres.length === D.frequents.length && e.cartes.join() === "Les plus fréquents", e.etat);
  const chercher = async t => { await p.fill("#co-q", t); await p.waitForTimeout(250); return etat(); };
  e = await chercher("15804"); verifier("Codes : un code trouve son acte", e.titres.length === 1 && e.titres[0].startsWith("Suivi"), e);
  e = await chercher("stérilet"); verifier("Codes : un mot trouve ses actes, sans égard aux accents", e.titres.length >= 2 && e.titres.every(t => /stérilet/i.test(t)), e.titres);
  e = await chercher("FA"); verifier("Codes : « FA » trouve la fibrillation auriculaire, pas « forfait »", e.titres.length > 0 && e.titres.some(t => /Fibrillation auriculaire/.test(t)) && !e.titres.some(t => /^Forfait/.test(t)), e.titres);
  e = await chercher("cnesst"); verifier("Codes : les formulaires de la CNESST", e.titres.length === D.actes.filter(a => /^CNESST/.test(a.n)).length, e.etat);
  e = await chercher("zzzzq"); verifier("Codes : aucun résultat, c'est dit", e.titres.length === 0 && (await p.locator(".cr-vide").count()) === 1);
  await p.fill("#co-q", ""); await p.click('.co-vues [data-vue="vulnerabilite"]'); await p.waitForTimeout(200); e = await etat();
  verifier("Codes : les codes de vulnérabilité", e.titres.length === D.vulnerabilite.length, e.etat);
  await p.click('.co-vues [data-vue="actes"]'); await p.click('[data-v="tous"]'); await p.waitForTimeout(200); e = await etat();
  verifier("Codes : tous les actes, par groupe", e.titres.length === D.actes.length && e.cartes.length === D.groupes.length, e.etat);
  verifier("Codes : montants en dollars, deux décimales", (await p.locator(".co-valeur").first().textContent()).match(/^\d[\d\s]*,\d{2}(\s\/\s[\d\s]+,\d{2})?\s\$$/) !== null, await p.locator(".co-valeur").first().textContent());
  await p.goto(BASE + "/codes/?q=pessaire"); await p.waitForTimeout(600); e = await etat();
  verifier("Codes : un lien avec ?q= lance la recherche", e.titres.length === 1 && /pessaire/i.test(e.titres[0]), e);
  // Exactitude : les vérifications qui étaient dans les tests de Wealth, quand le répertoire y était affiché.
  const rangees = () => p.evaluate(() => [...document.querySelectorAll(".co-rangee")].map(r => ({ titre: r.querySelector(".co-titre").textContent, sous: (r.querySelector(".co-sous") || {}).textContent || "",
    valeur: ((r.querySelector(".co-valeur") || {}).textContent || "").replace(/\s/g, " "), detail: ((r.querySelector(".co-valeur-sous") || {}).textContent || "").replace(/\s/g, " "),
    code: (r.querySelector(".co-code") || {}).textContent || "", grise: r.classList.contains("co-non") })));
  await p.goto(BASE + "/codes/"); await p.waitForTimeout(600);
  // Réglages (mode, palier) : un seul prix ; au départ, mixte, moins de 500. À l'acte : colonne « En cabinet » du manuel.
  const regler = async (...t) => { for (const x of t) await p.click(`.co-segment button:text-is("${x}")`); await p.waitForTimeout(150); };
  await chercher("15804"); let r = await rangees();
  verifier("Codes : 15804 cherché, son code et son palier (500 et plus), au mixte : 23,49 $", r.length === 1 && r[0].valeur === "23,49 $" && r[0].sous.startsWith("15804"), r);
  await chercher("15803"); r = await rangees();
  verifier("Codes : 15803, moins de 500, au mixte : 20,50 $", r[0].valeur === "20,50 $" && r[0].sous.startsWith("15803"), r);
  verifier("Codes : plus de choix cabinet / établissement ; trois modes", (await p.locator(".co-segment button").allTextContents()).join() === "À l'acte,Mixte,Horaire,Moins de 500,500 et plus");
  await regler("À l'acte"); r = await rangees();
  verifier("Codes : à l'acte, 15803 : 42,85 $ (colonne « En cabinet » du manuel)", r[0].valeur === "42,85 $", r);
  await regler("Horaire"); r = await rangees();
  verifier("Codes : au taux horaire, une visite est « Compris dans l'heure »", r[0].valeur === "Compris dans l'heure" && r[0].grise, r);
  await chercher("15169"); r = await rangees();
  verifier("Codes : au taux horaire, le forfait de responsabilité se paie en plus : 8,25 $", r[0].valeur === "8,25 $", r);
  await chercher("09926"); r = await rangees();
  verifier("Codes : au taux horaire, un formulaire de la CNESST se paie : 27,57 $", r[0].valeur === "27,57 $", r);
  await chercher("01240"); r = await rangees();
  verifier("Codes : au taux horaire, un acte sans règle confirmée : « À confirmer »", r[0].valeur === "À confirmer" && r[0].grise, r);
  await regler("À l'acte", "500 et plus"); await chercher("suivi, patient non vulnérable de moins"); r = await rangees();
  verifier("Codes : 500 et plus à l'acte, sans chercher de code : 15804 à 49,15 $", r[0].valeur === "49,15 $" && r[0].sous.startsWith("15804"), r);
  await chercher("42094"); r = await rangees();
  verifier("Codes : la base du mixte, à l'acte : « Mixte seulement », en gris", r[0].valeur === "Mixte seulement" && r[0].grise, r);
  await chercher("08848"); r = await rangees();
  verifier("Codes : un tarif en cabinet introuvable au manuel : « À confirmer », pas un montant deviné", r[0].valeur === "À confirmer" && r[0].grise, r);
  await p.reload(); await p.waitForTimeout(700);
  const garde = await p.evaluate(() => [...document.querySelectorAll('.co-segment button[aria-pressed="true"]')].map(b => b.textContent).join());
  verifier("Codes : les réglages restent sur l'appareil", garde === "À l'acte,500 et plus", garde);
  await chercher("08875"); r = await rangees();
  verifier("Codes : le forfait GMF (08875), 9,35 $", r.length === 1 && r[0].titre.startsWith("Forfait de prise en charge et de suivi de la clientèle en GMF") && r[0].valeur === "9,35 $", r);
  // Détail : tous les prix, élément de contexte, codes liés, règles du manuel repliées, lien vers le manuel.
  await chercher("15803"); await p.click(".co-ligne"); await p.waitForTimeout(200);
  const det = await p.evaluate(() => { const d = document.querySelector(".co-detail:not([hidden])"); return d && { texte: d.textContent, lies: [...d.querySelectorAll("button.co-lie")].map(b => b.textContent),
    regles: !!d.querySelector("details.co-manuel:not([open])"), lien: (d.querySelector(".co-source a") || {}).href || "" }; });
  verifier("Codes : le détail de 15803 donne l'acte en cabinet et en établissement, le mixte et l'horaire", det && det.texte.includes("À l'acte, en cabinet : 42,85 $ (moins de 500) · 49,15 $ (500 et plus)")
    && det.texte.includes("À l'acte, en établissement : 32,25 $ (moins de 500) · 36,95 $ (500 et plus)") && det.texte.includes("Mixte (63,58 % du tarif en établissement) : 20,50 $ (moins de 500) · 23,49 $ (500 et plus)")
    && det.texte.includes("Horaire : compris dans l'heure"), det && det.texte.slice(0, 400));
  verifier("Codes : le détail recopie l'élément de contexte du manuel et lie la section du manuel", det.texte.includes("Médecin appartenant au même groupe que le médecin traitant") && det.regles && /manuel-remuneration-acte#\d+$/.test(det.lien), det.lien);
  await p.click('button.co-lie:text-is("15823")'); await p.waitForTimeout(250); r = await rangees();
  verifier("Codes : un code lié se touche et s'affiche", (await p.inputValue("#co-q")) === "15823" && r.length === 1 && r[0].sous.startsWith("15823") && det.lies.includes("15823"), r);
  await regler("Mixte", "Moins de 500"); await p.fill("#co-q", ""); await p.waitForTimeout(200);
  e = await chercher("cryochirurgie"); verifier("Codes : « cryochirurgie » trouve 6 actes", e.titres.length === 6, e.titres);
  e = await chercher("STERILET"); verifier("Codes : « STERILET » trouve les actes du stérilet, sans accents ni majuscules ; le curseur reste dans le champ",
    e.titres.length === 3 && e.titres.every(t => /stérilet/i.test(t)) && await p.evaluate(() => document.activeElement.id === "co-q"), e.titres);
  await p.fill("#co-q", ""); await p.click('[data-v="formulaires"]'); await p.waitForTimeout(200); r = await rangees();
  const nCnesst = D.actes.filter(a => /^CNESST/.test(a.n)).length;
  verifier("Codes : « Formulaires et suppléments » commence par le forfait GMF ; les 42 formulaires de la CNESST à la fin",
    nCnesst === 42 && r[0].titre.startsWith("Forfait de prise en charge") && r.slice(-42).every(x => x.titre.startsWith("CNESST")) && !r.slice(0, -42).some(x => x.titre.startsWith("CNESST")), { n: r.length, premier: r[0].titre });
  await p.fill("#co-q", "19914"); await p.waitForTimeout(250); e = await etat();
  verifier("Codes : 19914 cherché dans « Formulaires » mène au demi-per diem, avec un avis", (await p.locator(".co-avis").textContent()).includes("autres groupes") && e.titres.some(t => t.startsWith("Demi-per diem")), e.titres);
  await p.fill("#co-q", ""); await p.click('[data-v="non"]'); await p.waitForTimeout(200); r = await rangees();
  verifier("Codes : les actes non facturables à part sont marqués « Compris », en gris", r.length === D.actes.filter(a => !a.p).length && r.length > 0 && r.every(x => x.valeur === "Compris" && x.grise), r.length);
  await p.click('[data-v="tous"]'); await p.waitForTimeout(200); r = await rangees();
  verifier("Codes : le répertoire s'ouvre sur le forfait horaire ; chaque acte payé a un montant", r.length === D.actes.length && r[0].titre.startsWith("Forfait horaire") && r.filter(x => !x.grise).every(x => /\d,\d{2}( \/ [\d ]+,\d{2})? \$$/.test(x.valeur) || x.valeur === "— $"), r.find(x => !x.grise && !/\$$/.test(x.valeur)));
  // Codes de vulnérabilité : 20 catégories, la 14 fermée ; la source et sa limite sont dites.
  await p.setViewportSize({ width: 320, height: 700 });
  await p.click('.co-vues [data-vue="vulnerabilite"]'); await p.waitForTimeout(200); r = await rangees(); e = await etat();
  verifier("Vulnérabilité : 20 codes de 01 à 20, le 14 fermé et grisé, c'est dit", r.length === 20 && r[0].code === "01" && r[19].code === "20" && r.filter(x => x.grise).map(x => x.code).join() === "14"
    && e.etat === "20 catégories, dont 1 fermée" && r[13].titre.includes("Fermé le 30 juin 2019"), { etat: e.etat, grises: r.filter(x => x.grise).map(x => x.code) });
  const note = await p.textContent("#co-note-vulnerabilite");
  verifier("Vulnérabilité : source et limite indiquées", /FMOQ \(2017\)/.test(note) && /infolettre 171/.test(note) && /source manquante/.test(note), note);
  await p.fill("#co-q", "diabete"); await p.waitForTimeout(250); r = await rangees();
  verifier("Vulnérabilité : « diabete » sans accent trouve le code 05", r.map(x => x.code).join() === "05", r.map(x => x.code));
  await p.fill("#co-q", "FA"); await p.waitForTimeout(250); r = await rangees();
  verifier("Vulnérabilité : « FA » trouve seulement les codes 13 et 14", r.map(x => x.code).join() === "13,14", r.map(x => x.code));
  await p.fill("#co-q", "zzzzq"); await p.waitForTimeout(250);
  verifier("Vulnérabilité : aucun résultat, c'est dit ; rien ne déborde à 320 px", (await p.locator(".cr-vide").count()) === 1 && await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await p.fill("#co-q", ""); await p.click('.co-vues [data-vue="actes"]'); await p.click('[data-v="tous"]'); await p.waitForTimeout(200);
  verifier("Codes : tous les actes à 320 px, rien ne déborde", await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  verifier("Codes : aucune erreur", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* 7. Guide : recherche, ajouts propres à Morand, fiches du CRDS dans les résultats. */
async function guide(nav) {
  const { ctx, p, erreurs } = await ouvrir(nav, "/guides/", { largeur: 1280, hauteur: 900 });
  await p.fill('input[type="search"]', "SDRC"); await p.waitForTimeout(900);
  const titres = await p.evaluate(() => [...document.querySelectorAll(".guides-resource")].filter(li => li.offsetParent && !li.hidden).map(li => li.dataset.title));
  verifier("Guide : « SDRC » trouve l'article ajouté du Médecin du Québec", titres.some(t => /à l’aide docteur/.test(t)), titres);
  await p.fill('input[type="search"]', "TVP"); await p.waitForTimeout(900);
  verifier("Guide : les fiches du CRDS suivent les résultats des guides", (await p.locator("#gm-crds li").count()) > 0);
  verifier("Guide : les pastilles de sujets ne s'affichent plus (la liste des sujets suffit)", await p.evaluate(() => { const n = document.querySelector(".guides-pastilles"); return !n || getComputedStyle(n).display === "none"; }));
  // Noms d'analyses et sujets ajoutés le 23 déc. 2026 : ces recherches ne donnaient aucun guide.
  for (const [q, motif] of [["kaliémie", /Hyperkaliémie/], ["natrémie", /Hyponatrémie/], ["calcémie", /Hypercalcémie/], ["MGUS", /Électrophorèse/], ["deuil", /^Deuil/], ["hépatite C", /^Hépatite C/], ["pantoloc", /pompe à protons/]]) {
    await p.fill('input[type="search"]', q); await p.waitForTimeout(700);
    const t = await p.evaluate(() => [...document.querySelectorAll(".guides-resource")].filter(li => li.offsetParent && !li.hidden).map(li => li.dataset.title));
    verifier(`Guide : « ${q} » trouve un guide`, t.some(x => motif.test(x)), t.slice(0, 5));
  }
  verifier("Guide : aucune erreur", erreurs.length === 0, erreurs);
  await ctx.close();
  const d = JSON.parse(lire("guides/donnees.json")), page = lire("guides/index.html");
  verifier("Guide : le sujet « Analyses de laboratoire » a ses 12 fiches", d.filter(x => x.cat === "Analyses de laboratoire").length === 12 && page.includes(">Analyses de laboratoire</h2>"));
  verifier("Guide : la reconstruction garde les liens corrigés sur Morand (hygiène nasale, Rebâtir)",
    ["guides/donnees.json", "guides/index.html", "guides/ressources-communautaires/index.html"].every(f => !/getmedia\/f8ae8adc|\/\/rebatir\.ca/.test(lire(f))));
  verifier("Guide : le nombre affiché est celui du catalogue", page.includes(`>${d.filter(x => x.format).length} ressources dans le catalogue<`));
  verifier("Guide : aucun doublon d'adresse dans le catalogue", new Set(d.map(x => x.url)).size === d.length);
}

/* 7 bis. MSK Morand (prototype caché) : l'accueil de l'outil, puis un cas complet de genou, du questionnaire à la note.
   Fille de 15 ans, douleur antérieure graduelle, pire aux escaliers et assise : le syndrome fémoro-patellaire passe en tête. */
async function locomoteur(nav) {
  {
    const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/", { largeur: 390 });
    // Accueil : le bouton et le schéma du corps (zones des 9 régions, avec leur côté), sans tuiles de régions.
    const z = await p.evaluate(() => ({ titre: document.querySelector("h1").textContent, tuiles: document.querySelectorAll(".lo-region").length,
      bouton: document.querySelector(".lo-demarrer a").getAttribute("href"), zones: [...document.querySelectorAll(".lo-planche a")].map(a => a.getAttribute("href")) }));
    const regionsZones = [...new Set(z.zones.flatMap(h => new URL(h, BASE).searchParams.get("plainte").split(",")))];
    verifier("MSK Morand : accueil avec le bouton et le schéma du corps (9 régions cliquables, sans tuiles)",
      z.titre === "MSK Morand" && z.tuiles === 0 && z.bouton === "/locomoteur/consultation/" && regionsZones.length === 9 && z.zones.includes("/locomoteur/consultation/?plainte=genou&cote=D") && !(await deborde(p)), { ...z, regionsZones });
    verifier("MSK Morand : accueil sans erreur", erreurs.length === 0, erreurs);
    await p.click('.lo-planche a[href="/locomoteur/consultation/?plainte=genou&cote=D"]'); await p.waitForSelector('[data-q="genou:cote"]');
    const d = await p.evaluate(() => ({ url: location.pathname, plaintes: [...document.querySelectorAll(".lo-puce[aria-pressed=true][data-region]")].map(b => b.dataset.region),
      cote: document.querySelector('[data-q="genou:cote"][aria-pressed="true"]')?.textContent }));
    verifier("MSK Morand : une zone du schéma ouvre la consultation avec la plainte et son côté (genou droit)", d.url === "/locomoteur/consultation/" && d.plaintes.join() === "genou" && /^Droit/.test(d.cote || ""), d);
    // Cuisse et jambe : la zone ouvre les deux plaintes voisines, du même côté (lien de l'accueil, puis clic dans l'atlas).
    await p.goto(`${BASE}/locomoteur/consultation/?plainte=genou,cheville&cote=G`, { waitUntil: "networkidle" }); await p.waitForSelector('[data-q="cheville:cote"]');
    const jambe = await p.evaluate(() => ({ plaintes: [...document.querySelectorAll(".lo-puce[aria-pressed=true][data-region]")].map(b => b.dataset.region).sort().join(),
      cotes: ["genou", "cheville"].map(r => document.querySelector(`[data-q="${r}:cote"][aria-pressed="true"]`)?.dataset.v).join(),
      zones: document.querySelectorAll('.lo-zone[data-zone="hanche,genou"], .lo-zone[data-zone="genou,cheville"]').length }));
    await p.click('.lo-zone[data-zone="hanche,genou"][data-cote="G"] >> nth=0'); await p.waitForSelector('[data-q="hanche:cote"]'); await p.waitForTimeout(200);
    const cuisse = await p.evaluate(() => ({ plaintes: [...document.querySelectorAll(".lo-puce[aria-pressed=true][data-region]")].map(b => b.dataset.region).sort().join(),
      cote: document.querySelector('[data-q="hanche:cote"][aria-pressed="true"]')?.dataset.v }));
    verifier("MSK Morand : zones cuisse et jambe (8) ; la jambe gauche ouvre genou et cheville à gauche ; la cuisse gauche ajoute la hanche à gauche",
      z.zones.some(h => h.includes("plainte=hanche,genou")) && jambe.zones === 8 && jambe.plaintes === "cheville,genou" && jambe.cotes === "G,G" && cuisse.plaintes === "cheville,genou,hanche" && cuisse.cote === "G", { jambe, cuisse });
    await ctx.close();
    const r = { liens: regionsZones.map(x => `/locomoteur/${x}/`) };
    // Chaque région ouverte : la page se charge sans erreur, calcule, rédige la note et ne déborde pas à 390 px.
    for (const lien of r.liens.filter(l => l !== "/locomoteur/genou/")) {
      const { ctx: c2, p: p2, erreurs: e2 } = await ouvrir(nav, lien, { largeur: 390 });
      const clic = async (q, v) => (await p2.locator(`select[data-q="${q}"]`).count()) ? p2.selectOption(`select[data-q="${q}"]`, v) : p2.click(`button[data-q="${q}"][data-v="${v}"]`);
      const reg = lien.split("/")[2]; await p2.waitForSelector('[data-q="sexe"]');
      await clic("sexe", "M"); await p2.fill("#c-age", "40"); await clic(`${reg}:apparition`, "graduel"); await clic(`${reg}:duree`, "gt3m");
      for (const s of await p2.locator(".lo-bloc-depliable:not([open]) > summary").all()) { if (await s.isVisible()) await s.click(); }
      for (const b of await p2.locator("button[data-normal]").all()) { if (await b.isVisible()) await b.click(); }
      await p2.waitForTimeout(150);
      const x = await p2.evaluate(() => ({ dx: document.querySelectorAll(".lo-dx .lo-dx-item").length, note: document.querySelector("#lo-note").value,
        deborde: document.documentElement.scrollWidth > innerWidth + 1, conduite: document.querySelector("#lo-conduite").textContent.length }));
      verifier(`MSK ${lien} : diagnostics, conduite et note sans erreur ni débordement`, x.dx >= 5 && x.note.startsWith("IDENTIFICATION :") && x.conduite > 50 && !x.deborde && e2.length === 0, { ...x, note: x.note.slice(0, 80), e2 });
      await c2.close();
    }
  }
  for (const largeur of [390, 1280]) {
    const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/genou/", { largeur, hauteur: largeur > 1000 ? 900 : 844 });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
    // Clé d'une réponse : commune (« age ») ou propre à la plainte (« genou:cote »).
    const k = async q => ((await p.locator(`[data-q="genou:${q}"]`).count()) ? `genou:${q}` : q);
    // Ouvre au besoin la partie dépliable qui contient la question, puis répond.
    const clic = async (q, v) => {
      const c = await k(q);
      await p.evaluate(c2 => { for (const d of document.querySelectorAll(`[data-q="${c2}"]`)) { const x = d.closest("details"); if (x && !x.open) x.open = true; } }, c);
      return (await p.locator(`select[data-q="${c}"]`).count()) ? p.selectOption(`select[data-q="${c}"]`, v) : p.click(`button[data-q="${c}"][data-v="${v}"]`);
    };
    await p.waitForSelector('[data-q="sexe"]');
    await clic("sexe", "F"); await p.fill("#c-age", "15"); await clic("cote", "G"); await p.fill("#c-accompagne", "sa mère");
    verifier(`Genou ${largeur} px : avec l'âge et le sexe seulement, les probabilités de départ sont annoncées`, /départ \(femme, 15 ans\)/.test(await p.textContent("#lo-res-etat")));
    verifier(`Genou ${largeur} px : adolescente, la hanche est à examiner`, (await p.textContent(".lo-alertes")).includes("Examiner la hanche"));
    await clic("duree", "s6_12"); await clic("apparition", "graduel"); await p.click('button[data-q="genou:localisation"][data-m="anterieure"]');
    await clic("escaliers", "oui"); await clic("assis", "oui"); await clic("derobade", "non"); await clic("enflure", "non"); await clic("fievre", "non");
    verifier(`Genou ${largeur} px : le mécanisme ne s'affiche qu'après un traumatisme`, await p.locator('[data-qid="genou-mecanisme"]').isHidden());
    verifier(`Genou ${largeur} px : en-tête, intro et pied de page des outils Morand`, await p.evaluate(() => !!document.querySelector(".cr-tete .cr-onglets a[aria-current='page'][href='/locomoteur/']")
      && !!document.querySelector(".cr-intro .cr-nom") && document.querySelector(".cr-pied").textContent.includes("MMXXVI")));
    verifier(`Genou ${largeur} px : les questions du calcul ont un trait doré, les autres non`, await p.evaluate(() =>
      document.querySelector('[data-qid="genou-lachman"]').classList.contains("lo-q-calcul") && !document.querySelector('[data-qid="genou-ex_oedeme"]').classList.contains("lo-q-calcul")));
    await p.click('button[data-q="sport"][data-m="danse"]'); await p.click('button[data-q="sport"][data-m="pivot"]');
    verifier(`Genou ${largeur} px : plusieurs activités physiques à la fois`, (await p.locator('button[data-q="sport"][aria-pressed="true"]').count()) === 2);
    verifier(`Genou ${largeur} px : pas de dominance au genou`, (await p.locator('[data-qid="lateralite"]').count()) === 0);
    // Examen : chaque partie se déplie ; « Tout normal » remplit la palpation, sauf les points facultatifs.
    verifier(`Genou ${largeur} px : les parties de l'examen sont fermées tant qu'on n'y a pas répondu`, !(await p.locator('[data-bloc="genou-examen-3"]').evaluate(e => e.open)));
    await p.click('[data-bloc="genou-examen-3"] > summary'); await p.click('[data-bloc="genou-examen-3"] button[data-normal]');
    verifier(`Genou ${largeur} px : « Tout normal » remplit la palpation, sauf les points facultatifs`,
      (await p.getAttribute('button[data-q="genou:p_rotule"][data-v="non"]', "aria-pressed")) === "true" && (await p.getAttribute('button[data-q="genou:p_facettes"][data-v="non"]', "aria-pressed")) === "false");
    await clic("p_facettes", "oui");
    await clic("flot", "negatif"); await clic("lachman", "normal"); await clic("squat_bi", "ant"); await clic("hanche_ri", "normale");
    await p.click('button[data-q="plan_enseignement"]');
    await p.waitForTimeout(150);
    const r = await p.evaluate(() => ({ tete: document.querySelector(".lo-dx .lo-dx-nom").textContent, cat: document.querySelector(".lo-dx .lo-dx-cat").textContent,
      groupe: document.querySelector(".lo-dx-groupe").textContent, cles: !!document.querySelector(".lo-dx-cles"), note: document.querySelector("#lo-note").value }));
    verifier(`Genou ${largeur} px : syndrome fémoro-patellaire en tête, très probable, à considérer en premier, avec ses éléments clés`,
      r.tete === "Syndrome fémoro-patellaire" && r.cat === "Très probable" && r.groupe === "À considérer en premier" && r.cles, r);
    verifier(`Genou ${largeur} px : la note suit le format clinique (identification, HMA, examen, impression, plan)`,
      r.note.startsWith("IDENTIFICATION :\n- Fille de 15 ans, rencontrée avec sa mère") && r.note.includes("\nRAISON DE CONSULTATION :\nDouleur au genou G")
      && /\nHMA :\n/.test(r.note) && r.note.includes("\nGENOU :\nCôté atteint : gauche\n") && r.note.includes("- Palpation : rotule indolore ; facettes rotuliennes douloureuses")
      && r.note.includes("- LCA : Lachman normal et indolore") && r.note.includes("1- Douleur au genou G subaiguë, non traumatique")
      && r.note.includes("- Syndrome fémoro-patellaire très prob") && r.note.includes("\nPLAN :\n- Enseignement et conseils") && !/%/.test(r.note), r.note.slice(0, 400));
    // Une réponse « N/A » ne compte pas ; un second clic efface la réponse.
    const avant = await p.textContent("#lo-res-etat");
    await clic("marche", "?"); await p.waitForTimeout(80);
    verifier(`Genou ${largeur} px : « N/A » ne compte pas`, (await p.textContent("#lo-res-etat")) === avant, [avant, await p.textContent("#lo-res-etat")]);
    // Traumatisme récent : la règle d'Ottawa demande la radiographie au premier critère.
    await clic("apparition", "subit_trauma"); await clic("duree", "lt7"); await clic("p_perone", "oui"); await p.waitForTimeout(80);
    verifier(`Genou ${largeur} px : règle d'Ottawa positive, radiographie indiquée`, (await p.textContent(".lo-alertes")).includes("Radiographie du genou indiquée"));
    // La fiche du diagnostic s'ouvre ; une suggestion de conduite s'ajoute au plan.
    await p.click(".lo-dx .lo-dx-item summary"); const fiche = p.locator(".lo-dx button[data-fiche]").first();
    if (await fiche.count()) { await fiche.click(); await p.waitForTimeout(300); verifier(`Genou ${largeur} px : la fiche s'ouvre`, (await p.textContent("#lo-fiche h2")).length > 5); await p.click("#lo-fiche .lo-fiche-fermer"); }
    await p.click("#t-conduite"); await p.locator(".lo-plus").first().click(); await p.waitForTimeout(100);
    verifier(`Genou ${largeur} px : « + Plan » ajoute la suggestion au plan`, (await p.inputValue('[data-q="plan_ajouts"]')).length > 10);
    // Copier la note, puis les questions pour OpenEvidence.
    await p.click("#t-note"); await p.click("#lo-copier"); await p.waitForTimeout(150);
    verifier(`Genou ${largeur} px : la note est copiée`, (await p.evaluate(() => navigator.clipboard.readText())).startsWith("IDENTIFICATION :"));
    await p.click("#sources > summary"); await p.waitForTimeout(100);
    verifier(`Genou ${largeur} px : « Sources et limites » s'ouvre, sans bulles de navigation ni bouton OpenEvidence`,
      await p.evaluate(() => document.getElementById("sources").open && !document.querySelector("#lo-nav a") && !document.getElementById("lo-consigne")));
    await p.selectOption("#lo-src-dx", "genou|lca"); await p.waitForTimeout(100);
    verifier(`Genou ${largeur} px : le tableau des sources montre les poids et les combinaisons du diagnostic choisi`, (await p.locator("#lo-table tbody tr").count()) > 20
      && (await p.textContent("#lo-table")).includes("Combinaison : Décary") && (await p.textContent("#lo-table")).includes("Sokal"));
    // Bouton « i » : pourquoi, effet sur le calcul, source et vidéo ; « Équivoque » ne compte pas.
    await p.click('button[data-info="genou|lachman"]'); await p.waitForTimeout(80);
    const info = await p.textContent("#i-genou-lachman");
    verifier(`Genou ${largeur} px : le « i » du Lachman donne l'effet sur le calcul, la source et la vidéo`, info.includes("Effet sur le calcul") && info.includes("Sokal") && info.includes("Physiotutors"), info.slice(0, 200));
    verifier(`Genou ${largeur} px : les tests ont une réponse « Équivoque »`, (await p.locator('button[data-q="genou:lachman"][data-v="equivoque"]').count()) === 1);
    // Deuxième plainte : la cheville s'ajoute, avec son anamnèse, son examen, son DDx et une 2ᵉ impression dans la note.
    await p.click('button[data-region="cheville"]'); await p.waitForSelector('[data-q="cheville:cote"]');
    await p.click('button[data-q="cheville:cote"][data-v="D"]'); await p.click('button[data-q="cheville:apparition"][data-v="graduel"]'); await p.waitForTimeout(150);
    const m = await p.evaluate(() => ({ regions: [...document.querySelectorAll(".lo-dx-region")].map(x => x.dataset.region), note: document.querySelector("#lo-note").value,
      age: document.querySelector("#c-age").value }));
    verifier(`Genou ${largeur} px : une 2ᵉ plainte (cheville) garde l'identification et ajoute son DDx et sa 2ᵉ impression`, m.regions.join() === "genou,cheville" && m.age === "15"
      && m.note.includes("2- Douleur à la cheville D") && m.note.includes("GENOU G :") && m.note.includes("CHEVILLE D :"), { ...m, note: m.note.slice(-400) });
    // Sauvegarde : identifiant sans nom, liste, puis réouverture.
    await p.click("#lo-patients-ouvrir"); await p.fill("#lo-etiquette", "AB-1"); await p.click('#lo-patients-form button[type="submit"]'); await p.waitForTimeout(100);
    verifier(`Genou ${largeur} px : le patient est sauvegardé dans ce navigateur`, (await p.textContent("#lo-patients-liste")).includes("AB-1"));
    await p.click("#lo-patients .lo-fiche-fermer");
    p.once("dialog", dlg => dlg.accept()); await p.click("#lo-nouveau"); await p.waitForTimeout(100);
    verifier(`Genou ${largeur} px : « Nouveau patient » efface tout`, (await p.locator('#lo-form button[data-q][aria-pressed="true"]').count()) === 0 && (await p.inputValue("#c-age")) === "");
    await p.click("#lo-patients-ouvrir"); await p.click('#lo-patients-liste button[data-ouvrir]'); await p.waitForSelector('[data-q="cheville:cote"]'); await p.waitForTimeout(150);
    verifier(`Genou ${largeur} px : le patient sauvegardé se rouvre avec ses deux plaintes`, (await p.inputValue("#c-age")) === "15"
      && (await p.getAttribute('button[data-q="cheville:cote"][data-v="D"]', "aria-pressed")) === "true");
    await p.evaluate(() => localStorage.clear());
    verifier(`Genou ${largeur} px : aucune erreur`, erreurs.length === 0, erreurs);
    await ctx.close();
  }
  {
    /* Épaule : « Graduel » précisé (sans trauma ni faux mouvement) ; règle de définition de la capsulite : une rotation externe
       passive complète et indolore annule ce qui plaide pour elle (raideur racontée, limitations actives). */
    const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/epaule/", { largeur: 390 });
    const g = await p.evaluate(() => document.querySelector('button[data-q="epaule:apparition"][data-v="graduel"]')?.textContent.trim());
    const r = await p.evaluate(() => {
      const LO = window.Locomoteur, d = LO.donnees.epaule;
      const forte = { age: "55", sexe: "F", duree: "s6_12", diabete: "oui", moment: "constante", apparition: "insidieux", raideur_prog: "oui", nocturne: "oui", couche_epaule: "oui", bras_leve: "oui" };
      const cap = rep => LO.calculer(d, rep).diagnostics.find(x => x.x.id === "capsulite").p;
      const res = LO.calculer(d, { ...forte, apparition: "graduel", habillage_matin: "oui", prom_re: "complete", arom_ri: "lim_douleur", arom_ri_deg: "L3", prom_abd: "lim_raideur", prom_abd_deg: "90" });
      return { complete: cap({ ...forte, prom_re: "complete" }), actives: cap({ ...forte, prom_re: "complete", arom_elev: "lim_douleur", arom_re: "lim_douleur" }),
        raideur: cap({ ...forte, prom_re: "lim_raideur" }), note: LO.rediger(d, res) };
    });
    verifier("Épaule : bouton « Graduel » inchangé ; « sans trauma ni faux mouvement » seulement dans la note", g === "Graduel" && /début graduel sans trauma ni faux mouvement/i.test(r.note), { g });
    verifier("Épaule : rotation externe passive complète et indolore, capsulite peu probable même avec une histoire typique et des limitations actives ; limitée par raideur, très probable",
      r.complete < .2 && r.actives < .2 && r.raideur > .8, { complete: r.complete, actives: r.actives, raideur: r.raideur });
    verifier("Épaule : habillage du matin, rotation interne active (niveau du pouce) et abduction passive dans la note",
      r.note.includes("difficulté à s'habiller le matin") && r.note.includes("rotation interne limitée (pouce à L3) avec douleur") && r.note.includes("abduction limitée à ~90°, raideur"), { note: r.note.slice(0, 1500) });
    const up = await p.evaluate(() => { const LO = window.Locomoteur, d = LO.donnees.epaule, q = d.parQ.uppercut, b = { age: "45", sexe: "M" };
      const bic = rep => LO.calculer(d, rep).diagnostics.find(x => x.x.id === "biceps").p;
      return { existe: !!q, g: q && q.effets[0].g, base: bic(b), pos: bic({ ...b, uppercut: "oui" }), neg: bic({ ...b, uppercut: "non" }) }; });
    verifier("Épaule : Uppercut (long biceps), dans le groupe des tests du biceps ; positif fait monter, négatif fait baisser",
      up.existe && up.g === "biceps-ex" && up.pos > up.base && up.neg < up.base, up);
    const hy = await p.evaluate(() => { const LO = window.Locomoteur, d = LO.donnees.epaule, pr = rep => LO.calculer(d, rep).diagnostics.find(x => x.x.id === "ppr").p;
      const base = { age: "70", sexe: "F", cote: "B", raideur_ceintures: "oui", raideur: "plus30", crp_vs: "oui" };
      return { jerk: !!d.parQ.jerk, kim: !!d.parQ.kim, haut: pr({ ...base, raideur45: "oui", hanches_ppr: "oui", fr_ccp_neg: "oui", autres_articulations: "non" }),
        bas: pr({ ...base, raideur45: "non", hanches_ppr: "oui", fr_ccp_neg: "non", autres_articulations: "oui" }) }; });
    verifier("Épaule : Jerk et Kim ajoutés ; score EULAR/ACR de la polymyalgia (4 ou plus : probable ; moins de 4 : peu probable)", hy.jerk && hy.kim && hy.haut > .5 && hy.bas < .2, hy);
    verifier("Épaule : aucune erreur", erreurs.length === 0, erreurs);
    // Amplitudes ajoutées dans les autres régions (surtout passives ; pas de rotations actives à la hanche), présentes et dans la note.
    const n = { cervical: ["arom_flexion", "arom_inclinaison"], coude: ["prom_flexion", "prom_extension", "prom_pronation", "prom_supination"],
      poignet: ["prom_flexion", "prom_extension", "prom_dev_rad", "prom_dev_uln"], lombaire: ["arom_inclinaison", "arom_rotation"], hanche: ["prom_flexion", "prom_extension"],
      cheville: ["prom_df", "prom_fp"], pied: ["prom_mtp1_flex"] }, amp = [];
    const tests = { poignet: ["ext_mc1", "add_mc1", "synergie_ecu"], hanche: ["hec", "piri_actif", "piri_assis", "compression_pelvienne", "thomas"],
      genou: ["apprehension_inv", "tilt", "quad_actif"], lombaire: ["p_symphyse", "trendelenburg_mod"], cheville: ["cait", "liu"] }, hyTests = [];
    for (const [reg, ids] of Object.entries(n)) {
      await p.goto(`${BASE}/locomoteur/${reg}/`, { waitUntil: "networkidle" });
      amp.push(await p.evaluate(([reg, ids]) => { const LO = window.Locomoteur, d = LO.donnees[reg];
        return [reg, ids.every(id => d.parQ[id] && d.parQ[id].effets.length === 0), LO.rediger(d, LO.calculer(d, Object.fromEntries(ids.map(id => [id, "lim_douleur"])))).includes(" limitée"),
          !Object.keys(d.parQ).some(k => reg === "hanche" && /^arom_(re|ri)$/.test(k)) && (reg !== "hanche" || (!!d.parQ.thomas && /Thomas modifié positif/.test(LO.rediger(d, LO.calculer(d, { thomas: "genou" })))))]; }, [reg, ids]));
      if (tests[reg]) hyTests.push(await p.evaluate(([reg, ids]) => { const LO = window.Locomoteur, d = LO.donnees[reg];
        const pitt = reg !== "genou" || ["Règle de Pittsburgh négative", "Radiographie du genou indiquée (règle de Pittsburgh)"].every((t, i) =>
          LO.calculer(d, { age: i ? "60" : "30", apparition: "subit_trauma", duree: "lt7", mecanisme: "direct", ott_4pas: "non" }).alertes.some(a => a.titre === t));
        return [reg, ids.filter(id => !d.parQ[id]), pitt, !d.parQ.pelvic_comp]; }, [reg, tests[reg]]));
    }
    verifier("Amplitudes ajoutées (cervical, coude, poignet, lombaire, hanche, cheville, pied) : présentes, sans poids, dans la note ; pas de rotations actives à la hanche ; test de Thomas",
      amp.length === 7 && amp.every(([, ok, note, sansRot]) => ok && note && sansRot) && erreurs.length === 0, { amp, erreurs });
    await p.goto(`${BASE}/locomoteur/genou/`, { waitUntil: "networkidle" });
    hyTests.push(await p.evaluate(ids => { const LO = window.Locomoteur, d = LO.donnees.genou;
      const pitt = ["Règle de Pittsburgh négative", "Radiographie du genou indiquée (règle de Pittsburgh)"].every((t, i) =>
        LO.calculer(d, { age: i ? "60" : "30", apparition: "subit_trauma", duree: "lt7", mecanisme: "direct", ott_4pas: "non" }).alertes.some(a => a.titre === t));
      return ["genou", ids.filter(id => !d.parQ[id]), pitt, true]; }, tests.genou));
    verifier("Tests high yield ajoutés (poignet, hanche, genou, lombaire, cheville) présents ; règle de Pittsburgh ; ancienne compression du nerf cutané retirée",
      hyTests.length === 5 && hyTests.every(([, manquants, pitt, retire]) => !manquants.length && pitt && retire), hyTests);
    await ctx.close();
  }
}

/* 8. Mode sombre : les textes restent lisibles (contraste d'au moins 3 pour 1) sur chaque page. */
/* Antidépresseurs : l'outil d'aide à la décision classe selon les cotes du tableau 2026 et leur valeur fine (OO +2 ou +3, O +1,
   X −1 à −3, XX écartée; outils/antidepresseurs/comparateur.py). */
const PTS = { OO: 2, O: 1, X: -2 };
const fine = c => (c.f !== undefined ? c.f : PTS[c.cote]);
async function antidepresseurs(nav) {
  const AD = donneesAD(), ligne = id => AD.lignes.find(l => l.id === id);
  const attendu = ids => AD.molecules.filter(m => m.section === "principal").map(m => {
    let pts = 0, nX = 0, nOO = 0, xx = false;
    for (const id of ids) { const c = ligne(id).c[m.id]; if (!c || !c.cote) continue; if (c.cote === "XX") xx = true; else { const f = fine(c); pts += f; nX += f < 0; nOO += f >= 2; } }
    return { dci: m.dci, pts, nX, nOO, xx }; }).filter(r => !r.xx).sort((a, b) => b.pts - a.pts || a.nX - b.nX || b.nOO - a.nOO);
  const { ctx, p, erreurs } = await ouvrir(nav, "/antidepresseurs/choix/", { largeur: 390 });
  const etat = () => p.evaluate(() => ({
    top: [...document.querySelectorAll("#sortie > .carte")].map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent,
      poso: a.querySelectorAll(".poso dt").length, pdf: a.querySelector("a.fiche").getAttribute("href"), ajust: a.querySelectorAll(".ajust li").length })),
    appoint: [...document.querySelectorAll(".section-r .carte h3")].map(h => h.firstChild.textContent.trim()),
    ecartees: [...document.querySelectorAll(".ecartees li b")].map(b => b.textContent), vide: !!document.querySelector("#sortie .vide"),
    voir: !document.getElementById("voir").hidden, deborde: document.documentElement.scrollWidth > innerWidth + 1 }));
  const cocher = async ids => { await p.click("button[type=reset]"); for (const id of ids) await p.check(`input[value="${id}"]`); await p.waitForTimeout(150); return etat(); };
  let e = await etat();
  verifier("Antidépresseurs, outil : au départ, rien n'est classé", e.vide && e.top.length === 0, e);
  const memo = () => p.evaluate(() => { const b = document.querySelector('input[value="urgent"]').closest(".crit").querySelector(".info-i");
    return { cache: b.nextElementSibling.hidden, coche: document.querySelector('input[value="urgent"]').checked, texte: b.nextElementSibling.textContent }; });
  const m0 = await memo();
  await p.click('input[value="urgent"] >> xpath=ancestor::label//button[contains(@class,"info-i")]'); await p.waitForTimeout(80);
  const m1 = await memo();
  verifier("Antidépresseurs, formulaire : le mémo « affiche aussi… » est masqué derrière un « i »; le « i » l'ouvre sans cocher la case",
    m0.cache && !m1.cache && !m1.coche && /eskétamine/.test(m1.texte), { m0, m1 });
  for (const ids of [["tag", "sexuel", "boulimie", "plus65"], ["cyp2d6", "saignement", "qt", "ramq"], ["asthenie", "tdah", "tabac", "diabete", "moins18"]]) {
    e = await cocher(ids);
    const att = attendu(ids);
    verifier(`Antidépresseurs, outil (${ids.join(", ")}) : le top 5 suit les cotes du tableau`, e.top.length === 5 && e.top.map(x => x.dci).join() === att.slice(0, 5).map(x => x.dci).join(), { page: e.top.map(x => x.dci + " " + x.pts), attendu: att.slice(0, 5).map(x => x.dci + " " + x.pts) });
    verifier(`Antidépresseurs, outil (${ids.join(", ")}) : chaque molécule écartée a une cote XX`, e.ecartees.length === AD.molecules.filter(m => m.section === "principal").length - att.length, e.ecartees);
    verifier(`Antidépresseurs, outil (${ids.join(", ")}) : chaque fiche a sa posologie et le lien vers sa page du guide`, e.top.every(x => x.poso === 4 && /guide-antidepresseurs-2026\.pdf#page=\d+$/.test(x.pdf)) && !e.deborde, e.top);
  }
  e = await cocher(["tag", "sexuel", "boulimie", "plus65"]);
  verifier("Antidépresseurs, outil : bupropion écarté (boulimie), vortioxétine en tête, ajustements de la personne âgée affichés", e.ecartees.includes("Bupropion") && e.top[0].dci === "Vortioxétine" && e.top[0].pts === "+3 points" && e.top.every(x => x.ajust >= 1), e);
  verifier("Antidépresseurs, outil : pas d'agent d'appoint sans réponse partielle, dépression résistante, épisode grave ni post-partum", e.appoint.length === 0, e.appoint);
  e = await cocher(["resistante"]);
  verifier("Antidépresseurs, outil : réponse partielle → quétiapine XR, aripiprazole, brexpiprazole et eskétamine proposés à part", ["Quétiapine XR", "Aripiprazole", "Brexpiprazole", "Eskétamine"].every(n => e.appoint.includes(n)) && !e.appoint.includes("Zuranolone") && e.top.every(x => !e.appoint.includes(x.dci)), e.appoint);
  e = await cocher(["resistante", "poids", "postpartum"]);
  verifier("Antidépresseurs, outil : gain pondéral → quétiapine XR pénalisée (désavantage majeur, −3) mais proposée; zuranolone proposée (post-partum)",
    !e.ecartees.includes("Quétiapine XR") && e.appoint.includes("Quétiapine XR") && e.appoint.indexOf("Quétiapine XR") > e.appoint.indexOf("Aripiprazole") && e.appoint.includes("Zuranolone"), e);
  e = await cocher(["resistante", "hta"]);
  verifier("Antidépresseurs, outil : HTA non contrôlée → eskétamine écartée (XX), les autres options d'appoint restent", e.ecartees.includes("Eskétamine") && !e.appoint.includes("Eskétamine") && e.appoint.includes("Aripiprazole"), e);
  e = await cocher(["tabac"]);
  verifier("Antidépresseurs, outil : échelle fine → bupropion +3 (arrêt tabagique : avantage majeur)", e.top[0].dci === "Bupropion" && e.top[0].pts === "+3 points", e.top);

  // Précisions : une fois la ligne cochée, « non précisé » garde la cote du tableau.
  const ouvert = id => p.evaluate(i => { const b = document.querySelector(`input[name="c"][value="${i}"]`).closest(".crit").nextElementSibling;
    return !!b && b.classList.contains("detail-crit") && !b.hidden; }, id);
  verifier("Antidépresseurs, précisions : rien n'est affiché sous une ligne non cochée", !(await ouvert("cyp2d6")) && !(await ouvert("sexuel")));
  e = await cocher(["sexuel", "cyp2d6"]);
  verifier("Antidépresseurs, précisions : la question apparaît sous la ligne cochée qui en a une, pas sous les autres", await ouvert("cyp2d6") && !(await ouvert("sexuel")));
  verifier("Antidépresseurs, précisions : substrat non précisé → paroxétine, fluoxétine et bupropion pénalisés mais pas écartés", !["Paroxétine", "Fluoxétine", "Bupropion"].some(n => e.ecartees.includes(n)), e.ecartees);
  await p.check('input[name="q-cyp2d6"][value="tamox"]'); await p.waitForTimeout(120); e = await etat();
  const ret = await p.evaluate(() => document.querySelector(".retenues").textContent);
  verifier("Antidépresseurs, précisions : tamoxifène → paroxétine, fluoxétine et bupropion écartés; la précision figure dans les caractéristiques retenues",
    ["Paroxétine", "Fluoxétine", "Bupropion"].every(n => e.ecartees.includes(n)) && /CYP2D6[^·]*\(tamoxifène\)/.test(ret), { ecartees: e.ecartees, ret });
  const avecCase = e.top.filter(x => { const m = AD.molecules.find(y => y.dci === x.dci); return (ligne("cyp2d6").c[m.id] || {}).cote; });
  verifier("Antidépresseurs, précisions : la note du tamoxifène s'ajoute aux ajustements des fiches concernées par la ligne", avecCase.length >= 2 && avecCase.every(x => x.ajust >= 1), e.top);
  e = await cocher(["qt"]);
  verifier("Antidépresseurs, précisions : QT non précisé → citalopram et escitalopram écartés (XX)", ["Citalopram", "Escitalopram"].every(n => e.ecartees.includes(n)), e.ecartees);
  await p.check('input[name="q-qt"][value="rx"]'); await p.waitForTimeout(120); e = await etat();
  const complet = await p.evaluate(() => [...document.querySelectorAll(".complet li")].map(li => li.textContent));
  verifier("Antidépresseurs, précisions : médicament qui allonge le QT (QT normal) → citalopram et escitalopram gardés, à −3",
    !e.ecartees.includes("Citalopram") && complet.some(t => /Citalopram — −3 points/.test(t)) && complet.some(t => /Escitalopram — −3 points/.test(t)), { ecartees: e.ecartees, complet });

  // Options avancées : importance de chaque caractéristique (secondaire ×½, importante ×1, essentielle ×2).
  e = await cocher(["sexuel"]);
  const poidsVisible = () => p.evaluate(() => { const f = document.querySelector('input[name="p-sexuel"]').closest("fieldset"); return !f.hidden && !f.closest(".detail-crit").hidden; });
  verifier("Antidépresseurs, options avancées : l'importance est masquée par défaut", !(await poidsVisible()) && e.top[0].dci === "Bupropion" && e.top[0].pts === "+2 points", e.top);
  await p.check("#avance"); await p.waitForTimeout(80);
  await p.check('input[name="p-sexuel"][value="2"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Antidépresseurs, options avancées : caractéristique essentielle → points doublés (bupropion +4)", await poidsVisible() && e.top[0].pts === "+4 points", e.top);
  await p.check('input[name="p-sexuel"][value="0.5"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Antidépresseurs, options avancées : caractéristique secondaire → points réduits de moitié (bupropion +1)", e.top[0].pts === "+1 point", e.top);
  await p.check('input[value="tabac"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Antidépresseurs, options avancées : les autres caractéristiques gardent leur importance (bupropion +3 + 1 = +4)", e.top[0].dci === "Bupropion" && e.top[0].pts === "+4 points", e.top);
  await p.click("button[type=reset]"); await p.waitForTimeout(150);
  verifier("Antidépresseurs, options avancées : « Tout décocher » referme les options avancées", !(await p.isChecked("#avance")));

  // Raisons dépliables : niveau, justification et sources de la ligne.
  e = await cocher(["sexuel", "cyp2d6"]);
  const expl = await p.evaluate(() => { const d = document.querySelector("#sortie > .carte details.r");
    if (!d) return null; d.open = true; const x = d.querySelector(".expl");
    return { niv: x.querySelector(".niv").textContent, just: x.querySelector(".just").textContent.length, srcs: x.querySelectorAll(".srcs li").length }; });
  verifier("Antidépresseurs, raisons : chaque raison se déplie (niveau, justification, sources)", !!expl && /\((\+|−)\d\)/.test(expl.niv) && expl.just > 80 && expl.srcs >= 1, expl);
  await p.check('input[value="moins18"]'); await p.check('input[value="plus65"]');
  verifier("Antidépresseurs, outil : « < 18 ans » et « ≥ 65 ans » s'excluent", await p.isChecked('input[value="plus65"]') && !(await p.isChecked('input[value="moins18"]')));
  e = await cocher(["asthenie"]);
  verifier("Antidépresseurs, outil : sur cellulaire, un bouton mène au top 5 quand il n'est pas à l'écran", e.voir);
  await p.click("#voir"); await p.waitForTimeout(400); e = await etat();
  verifier("Antidépresseurs, outil : le bouton disparaît une fois le top 5 à l'écran", !e.voir);
  await p.click("button[type=reset]"); await p.waitForTimeout(150); e = await etat();
  verifier("Antidépresseurs, outil : « Tout décocher » vide le classement", e.vide && e.top.length === 0);

  // Essais antérieurs : molécule, issue, dose et durée adéquates, effets indésirables.
  const essai = async (mol, issue, { adequat = true, effets = [] } = {}) => {
    await p.click("#ajouter-essai"); const b = p.locator(".essai").last();
    await b.locator("select").selectOption(mol); await b.locator(`.e-issue input[value="${issue}"]`).check();
    if (!adequat) await b.locator(".e-adequat").uncheck();
    for (const x of effets) await b.locator(`.e-effet[value="${x}"]`).check();
    await p.waitForTimeout(100);
    return { ...(await etat()), ...(await p.evaluate(() => ({ bilan: (document.querySelector(".bilan-essais") || {}).textContent || "", alerte: !!document.querySelector(".bilan-essais .alerte"),
      complet: [...document.querySelectorAll(".complet li")].map(li => li.textContent), retenues: (document.querySelector(".retenues") || {}).textContent || "" }))) };
  };
  const coteEscit = (ligne("resistante").c.escit || {}).cote, ptsEscit = (PTS[coteEscit] || 0) - 1;
  e = await essai("sert", "inefficace");
  verifier("Antidépresseurs, essais antérieurs : sertraline inefficace à dose adéquate → écartée, options d'appoint proposées, pas encore l'eskétamine",
    e.ecartees.includes("Sertraline") && !e.top.some(x => x.dci === "Sertraline") && e.appoint.includes("Aripiprazole") && !e.appoint.includes("Eskétamine") && /1 échec/.test(e.bilan), e);
  e = await essai("cit", "inefficace");
  verifier("Antidépresseurs, essais antérieurs : 2 échecs d'ISRS → eskétamine proposée et les autres ISRS perdent 1 point",
    e.appoint.includes("Eskétamine") && /2 échecs avec des ISRS/.test(e.bilan) && e.complet.some(t => t.includes("Escitalopram — " + (ptsEscit < 0 ? "−" + -ptsEscit : ptsEscit > 0 ? "+" + ptsEscit : "0") + " point")), { bilan: e.bilan, complet: e.complet });
  e = await cocher([]);
  verifier("Antidépresseurs, essais antérieurs : « Tout décocher » retire aussi les essais", e.vide && await p.locator(".essai").count() === 0);
  e = await essai("parox", "effets", { effets: ["sexuel"] });
  const attSexuel = attendu(["sexuel"]).filter(x => x.dci !== "Paroxétine").slice(0, 5).map(x => x.dci);
  verifier("Antidépresseurs, essais antérieurs : dysfonction sexuelle sous paroxétine → paroxétine écartée et ligne « troubles sexuels » appliquée",
    e.ecartees.includes("Paroxétine") && /troubles sexuels \(d'après les essais\)/.test(e.retenues) && e.top.map(x => x.dci).join() === attSexuel.join(), { page: e.top.map(x => x.dci), attendu: attSexuel });
  e = await cocher([]); e = await essai("escit", "bonne");
  verifier("Antidépresseurs, essais antérieurs : bonne réponse antérieure → +2 points", e.top[0].dci === "Escitalopram" && e.top[0].pts === "+2 points", e.top);
  e = await cocher([]); e = await essai("sert", "inefficace", { adequat: false });
  verifier("Antidépresseurs, essais antérieurs : essai trop court ou à dose insuffisante → pas un échec (ni exclusion ni appoint)",
    !e.ecartees.includes("Sertraline") && e.appoint.length === 0 && /non concluant/.test(e.bilan), e);
  e = await essai("fluox", "effets", { effets: ["virage"] });
  verifier("Antidépresseurs, essais antérieurs : virage hypomaniaque → alerte (trouble bipolaire)", e.alerte && /bipolaire/.test(e.bilan));
  await p.locator(".essai .retirer").first().click(); await p.locator(".essai .retirer").first().click(); await p.waitForTimeout(100); e = await etat();
  verifier("Antidépresseurs, essais antérieurs : « Retirer » enlève l'essai", e.vide && await p.locator(".essai").count() === 0);
  verifier("Antidépresseurs, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Anxiété sans dépression : traitements de fond favorables (O ou OO) à chaque trouble coché, classés comme pour les antidépresseurs;
   agents d'usage ciblé selon leur ligne; benzodiazépines à part (court terme), écartées dans le TSPT. */
async function anxiete(nav) {
  const D = donneesANX(), ligne = id => D.lignes.find(l => l.id === id), TROUBLES = D.troubles.map(t => t.id);
  const coteDe = (id, m) => ((ligne(id).c[m] || {}).cote || "");
  const fav = (id, m) => ["O", "OO"].includes(coteDe(id, m));
  const attendu = ids => {
    const tr = ids.filter(id => TROUBLES.includes(id));
    const fond = D.molecules.filter(m => m.section === "principal").map(m => {
      let pts = 0, nX = 0, nOO = 0, xx = false;
      for (const id of ids) { if (m.ignorer.includes(id)) continue; const c = ligne(id).c[m.id] || {}; if (!c.cote) continue;
        if (c.cote === "XX") xx = true; else { const f = fine(c); pts += f; nX += f < 0; nOO += f >= 2; } }
      return { id: m.id, dci: m.dci, pts, nX, nOO, xx }; }).filter(r => !r.xx);
    let r = fond.filter(x => tr.every(t => fav(t, x.id)));
    if (!r.length) r = fond.filter(x => tr.some(t => fav(t, x.id)));
    return r.sort((a, b) => b.pts - a.pts || a.nX - b.nX || b.nOO - a.nOO);
  };
  const { ctx, p, erreurs } = await ouvrir(nav, "/anxiete/choix/", { largeur: 390 });
  const etat = () => p.evaluate(() => ({
    top: [...document.querySelectorAll("#sortie > .carte")].map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent,
      poso: a.querySelectorAll(".poso dt").length, pdf: a.querySelector("a.fiche").getAttribute("href"), ajust: a.querySelectorAll(".ajust li").length, info: a.querySelector(".info").textContent })),
    sections: Object.fromEntries([...document.querySelectorAll(".section-r")].map(s => [s.querySelector("h3").textContent, [...s.querySelectorAll(".carte h3")].map(h => h.firstChild.textContent.trim())])),
    ecartees: [...document.querySelectorAll(".ecartees li b")].flatMap(b => b.textContent.split(", ")), vide: !!document.querySelector("#sortie .vide"),
    bilan: (document.querySelector(".bilan-essais") || {}).textContent || "", alerte: !!document.querySelector(".bilan-essais .alerte"),
    retenues: (document.querySelector(".retenues") || {}).textContent || "", deborde: document.documentElement.scrollWidth > innerWidth + 1 }));
  const cocher = async ids => { await p.click("button[type=reset]"); await p.waitForTimeout(50); for (const id of ids) await p.check(`input[value="${id}"]`); await p.waitForTimeout(150); return etat(); };
  const BZD = "Benzodiazépines : court terme seulement", CIBLE = "Usage ciblé";
  let e = await etat();
  verifier("Anxiété, outil : au départ, rien n'est classé", e.vide && e.top.length === 0, e);
  e = await cocher(["sexuel", "plus65"]);
  verifier("Anxiété, outil : sans trouble anxieux coché, rien n'est classé", e.vide && e.top.length === 0, e);
  for (const ids of [["tag", "sexuel", "plus65"], ["panique", "insomnie", "alcool"], ["toc", "tspt", "poids"], ["tas", "foie", "cyp2d6"]]) {
    e = await cocher(ids);
    const att = attendu(ids);
    verifier(`Anxiété, outil (${ids.join(", ")}) : le top 5 suit les cotes du tableau, parmi les traitements de fond favorables à chaque trouble coché`,
      e.top.length === Math.min(5, att.length) && e.top.map(x => x.dci).join() === att.slice(0, 5).map(x => x.dci).join(), { page: e.top.map(x => x.dci + " " + x.pts), attendu: att.slice(0, 5).map(x => x.dci + " " + x.pts) });
    const xxFond = D.molecules.filter(m => m.section === "principal" && ids.some(id => coteDe(id, m.id) === "XX")).map(m => m.dci);
    verifier(`Anxiété, outil (${ids.join(", ")}) : chaque traitement de fond coté XX est écarté`, xxFond.every(n => e.ecartees.includes(n)) && !e.top.some(x => xxFond.includes(x.dci)), { xxFond, ecartees: e.ecartees });
    verifier(`Anxiété, outil (${ids.join(", ")}) : chaque fiche a sa posologie, son rang par trouble et le lien vers sa page du guide`,
      e.top.every(x => x.poso === 4 && /guide-anxiete-2026\.pdf#page=\d+$/.test(x.pdf) && /intention/.test(x.info)) && !e.deborde, e.top);
  }
  e = await cocher(["tag", "plus65"]);
  verifier("Anxiété, outil : personne âgée → ajustements affichés; clomipramine, hydroxyzine, alprazolam, bromazépam et diazépam écartés",
    e.top.every(x => x.ajust >= 1) && ["Clomipramine", "Hydroxyzine", "Alprazolam", "Bromazépam", "Diazépam"].every(n => e.ecartees.includes(n)), e);
  e = await cocher(["tag"]);
  verifier("Anxiété, outil : TAG → benzodiazépines à part (alprazolam, bromazépam, diazépam, lorazépam), pas d'agent d'usage ciblé",
    (e.sections[BZD] || []).sort().join() === "Alprazolam,Bromazépam,Diazépam,Lorazépam" && !e.sections[CIBLE], e.sections);
  e = await cocher(["tas"]);
  verifier("Anxiété, outil : anxiété sociale sans anxiété de performance → pas de propranolol", !(e.sections[CIBLE] || []).includes("Propranolol"), e.sections);
  e = await cocher(["tas", "performance"]);
  verifier("Anxiété, outil : anxiété de performance → propranolol proposé à part (pas dans le top 5)", (e.sections[CIBLE] || []).includes("Propranolol") && !e.top.some(x => x.dci === "Propranolol"), e.sections);
  e = await cocher(["tspt"]);
  verifier("Anxiété, outil : TSPT → les six benzodiazépines sont écartées et aucune n'est proposée",
    ["Alprazolam", "Bromazépam", "Clonazépam", "Diazépam", "Lorazépam", "Oxazépam"].every(n => e.ecartees.includes(n)) && !e.sections[BZD], e);
  e = await cocher(["tspt", "cauchemars"]);
  verifier("Anxiété, outil : cauchemars liés au TSPT → prazosine proposée", (e.sections[CIBLE] || []).join() === "Prazosine", e.sections);
  e = await cocher(["toc", "potentialisation"]);
  verifier("Anxiété, outil : réponse partielle à un ISRS (TOC) → aripiprazole proposé", (e.sections[CIBLE] || []).includes("Aripiprazole"), e.sections);
  await p.check('input[value="moins18"]'); await p.check('input[value="plus65"]');
  verifier("Anxiété, outil : « < 18 ans » et « ≥ 65 ans » s'excluent", await p.isChecked('input[value="plus65"]') && !(await p.isChecked('input[value="moins18"]')));

  const essai = async (mol, issue, { adequat = true, effets = [] } = {}) => {
    await p.click("#ajouter-essai"); const b = p.locator(".essai").last();
    await b.locator("select").selectOption(mol); await b.locator(`.e-issue input[value="${issue}"]`).check();
    if (!adequat) await b.locator(".e-adequat").uncheck();
    for (const x of effets) await b.locator(`.e-effet[value="${x}"]`).check();
    await p.waitForTimeout(100);
    return etat();
  };
  e = await cocher(["toc"]); e = await essai("sert", "partielle");
  verifier("Anxiété, essais antérieurs : réponse partielle à la sertraline → ligne « potentialisation » appliquée et aripiprazole proposé",
    /Réponse partielle à sertraline/.test(e.bilan) && /potentialisation\) \(d'après les essais\)/.test(e.retenues) && (e.sections[CIBLE] || []).includes("Aripiprazole"), e);
  e = await essai("parox", "effets", { effets: ["poids"] });
  verifier("Anxiété, essais antérieurs : gain de poids sous paroxétine → paroxétine écartée et ligne « gain pondéral » appliquée",
    e.ecartees.includes("Paroxétine") && /gain pondéral \(d'après les essais\)/.test(e.retenues) && !e.ecartees.includes("Mirtazapine"), e);
  e = await cocher([]);
  verifier("Anxiété, essais antérieurs : « Tout décocher » retire aussi les essais", e.vide && await p.locator(".essai").count() === 0);
  e = await cocher(["tag", "alcool"]);
  verifier("Anxiété, précisions : alcool non précisé → duloxétine et benzodiazépines écartées", ["Duloxétine", "Alprazolam"].every(n => e.ecartees.includes(n)), e.ecartees);
  await p.check('input[name="q-alcool"][value="autre"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Anxiété, précisions : autre substance que l'alcool → duloxétine gardée, benzodiazépines toujours écartées",
    !e.ecartees.includes("Duloxétine") && e.ecartees.includes("Alprazolam") && e.top.some(x => x.dci === "Duloxétine"), e);
  e = await cocher(["tag", "douleur"]);
  verifier("Anxiété, échelle fine : douleur neuropathique → duloxétine et prégabaline +5 (TAG +2, comorbidité traitée +3)",
    e.top.slice(0, 2).map(x => x.dci).sort().join() === "Duloxétine,Prégabaline" && e.top.slice(0, 2).every(x => x.pts === "+5 points"), e.top);
  e = await cocher(["tag"]); e = await essai("escit", "bonne");
  verifier("Anxiété, essais antérieurs : bonne réponse antérieure → +2 points", e.top[0].dci === "Escitalopram" && e.top[0].pts === "+4 points", e.top);
  e = await essai("venla", "inefficace", { adequat: false });
  verifier("Anxiété, essais antérieurs : essai trop court ou à dose insuffisante → pas un échec", !e.ecartees.includes("Venlafaxine XR") && /non concluant/.test(e.bilan), e);
  e = await essai("sert", "effets", { effets: ["virage"] });
  verifier("Anxiété, essais antérieurs : virage hypomaniaque → alerte (trouble bipolaire)", e.alerte && /bipolaire/.test(e.bilan));
  verifier("Anxiété, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}


/* Capitales : une carte par quiz (Pratique · 2 min · Série); l'illustration du truc accompagne chaque question, son texte vient avec
   la réponse (en légende sous l'image); plus d'indice « truc mnémotechnique ». */
async function capitales(nav) {
  const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/", { largeur: 390 });
  const planche = await p.evaluate(() => ({ groupes: [...document.querySelectorAll("#cp-accueil h2")].map(h => h.textContent).join(),
    tuiles: [...document.querySelectorAll("#cp-accueil .cp-mode")].map(e => (e.className.match(/cp-tuile-\w+/) || ["?"])[0]).join(),
    jauges: document.querySelectorAll(".cp-mode-quiz .cp-jauge i").length, gravures: [...document.querySelectorAll("#cp-accueil .cp-embleme .ge-grav")].map(e => getComputedStyle(e).maskImage).filter(x => /gravures\//.test(x)).length,
    boutons: [...document.querySelectorAll("#cp-accueil .cp-carte-go .lo-bouton")].map(b => b.textContent.trim()).join(),
    reglagesEnHaut: !!document.querySelector("#cp-accueil #cp-continent, #cp-accueil input[name=cp-duree], #cp-accueil input[name=cp-reponse]") }));
  verifier("Géographie, accueil : le défi et le duel en vedette, puis les autres jeux ; une gravure par jeu, une jauge par quiz, un seul bouton par jeu, aucun réglage en haut",
    planche.groupes === "En vedette,Les jeux" && planche.jauges === 4 && planche.gravures === 9 && !planche.reglagesEnHaut
    && planche.tuiles === "cp-tuile-defi,cp-tuile-duel,cp-tuile-capitale,cp-tuile-drapeaux,cp-tuile-drapcap,cp-tuile-silhouette,cp-tuile-epingle,cp-tuile-atlas,cp-tuile-palette"
    && planche.boutons === "Jouer,Lancer un duel,Jouer,Jouer,Jouer,Jouer,Jouer,Explorer,Jouer", planche);
  // Réglages propres à chaque jeu, sur son écran à lui.
  const ecran = async jeu => { await p.click(`[data-jeu=${jeu}]`); await p.waitForTimeout(250);
    return p.evaluate(() => ({ titre: document.querySelector("#cp-reglage-titre").textContent, modes: [...document.querySelectorAll("#cp-r-mode label")].map(l => l.textContent.trim()).join(),
      duree: !document.querySelector("#cp-r-duree").hidden, reponse: !document.querySelector("#cp-r-reponse").hidden, pays: document.querySelector("#cp-continent").options[0].textContent,
      raz: !document.querySelector("#cp-raz").hidden })); };
  const ec = { capitale: await ecran("capitale") };
  await p.check("input[name=cp-mode][value=chrono]", { force: true }); await p.waitForTimeout(60);
  ec.chronoDuree = !(await p.$eval("#cp-r-duree", e => e.hidden));
  await p.check("input[name=cp-mode][value=libre]", { force: true });
  await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
  ec.drapeau = await ecran("drapeau"); await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
  ec.silhouette = await ecran("silhouette"); await p.waitForTimeout(500); ec.silhouettePays = await p.$eval("#cp-continent", s => s.options[0].textContent);
  await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
  verifier("Géographie, réglages : chaque quiz a son écran (Pratique · Contre-la-montre · Série; la durée seulement en contre-la-montre; réponse tapée pour les capitales, pas pour les drapeaux ni les silhouettes)",
    ec.capitale.titre === "Quelle est la capitale ?" && ec.capitale.modes === "Pratique,Contre-la-montre,Série" && !ec.capitale.duree && ec.chronoDuree && ec.capitale.reponse
    && ec.capitale.pays === "Tous les pays (195)" && !ec.capitale.raz && ec.drapeau.titre === "Quel est ce pays ?" && !ec.drapeau.reponse
    && ec.silhouette.titre === "Quel pays a cette forme ?" && !ec.silhouette.reponse && ec.silhouettePays === "Tous les pays (187)", ec);
  // Lance un jeu depuis l'accueil, avec ses réglages.
  const jouer = async (jeu, r = {}) => {
    if (!(await p.isVisible("#cp-accueil"))) { await p.click("#cp-vers-accueil"); await p.waitForTimeout(150); }
    await p.click(`[data-jeu=${jeu}]`); await p.waitForTimeout(200);
    await p.check(`input[name=cp-mode][value=${r.mode || "libre"}]`, { force: true });
    if (r.duree) await p.check(`input[name=cp-duree][value="${r.duree}"]`, { force: true });
    if (r.reponse) await p.check(`input[name=cp-reponse][value=${r.reponse}]`, { force: true });
    if (r.continent !== undefined) await p.selectOption("#cp-continent", r.continent);
    await p.click("#cp-commencer"); await p.waitForTimeout(300);
  };
  await jouer("capitale", { mode: "libre", reponse: "choix", continent: "" });
  const q = await p.evaluate(() => ({ img: !!document.querySelector("#cp-illus:not([hidden]) img.cp-truc-img"), legende: !!document.querySelector(".cp-illus-texte"),
    memo: !!document.querySelector("[data-indice=memo]"), indices: [...document.querySelectorAll("[data-indice]")].filter(b => !b.hidden).map(b => b.textContent.trim()) }));
  verifier("Capitales, question : l'illustration du truc est affichée d'emblée, sans son texte; plus d'indice « truc mnémotechnique »",
    q.img && !q.legende && !q.memo && q.indices.join() === "Retirer 2 choix", q);
  await p.click(".cp-option"); await p.waitForTimeout(200);
  const r = await p.evaluate(async () => { const pays = (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === document.querySelector("#cp-pays").textContent);
    const t = document.querySelector("#cp-truc");
    return { legende: (document.querySelector(".cp-illus-texte") || {}).textContent || "", memo: pays.memo, retour: t.hidden ? "" : t.textContent, alt: document.querySelector("#cp-illus img").alt,
      sens: document.querySelector("#cp-sens").hidden }; });
  verifier("Capitales, réponse (téléphone) : le texte du truc vient dans le verdict, qui monte du bas de l'écran (pas en légende sous l'illustration, que le verdict couvrirait); pas de sens de drapeau",
    !r.legende && r.retour === "Truc mnémotechnique : " + r.memo && r.alt === "" && r.sens, r);
  await p.click("#cp-suivante"); await p.waitForTimeout(200);
  verifier("Capitales, question suivante : nouvelle illustration, sans légende", await p.evaluate(() => !!document.querySelector("#cp-illus img") && !document.querySelector(".cp-illus-texte")));
  // Contre-la-montre : la durée vient de l'écran du quiz et reste propre à ce quiz.
  await jouer("capitale", { mode: "chrono", duree: 600 });
  const chrono10 = await p.textContent("#cp-chrono"); await p.click("#cp-terminer"); await p.waitForTimeout(150);
  const fin10 = await p.textContent("#cp-fin-score");
  await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
  await p.click("[data-jeu=drapeau]"); await p.waitForTimeout(200); await p.check("input[name=cp-mode][value=chrono]", { force: true }); await p.waitForTimeout(60);
  const dureeDrapeau = await p.$eval("input[name=cp-duree]:checked", i => i.value);
  verifier("Capitales, contre-la-montre : la durée se choisit sur l'écran du quiz (10 min) et la partie la prend; les drapeaux gardent la leur (2 min)",
    /^(10:00|9:5\d)$/.test(chrono10) && / en 10 min$/.test(fin10) && dureeDrapeau === "120", { chrono10, fin10, dureeDrapeau });
  await p.click("#cp-commencer"); await p.waitForTimeout(300);
  verifier("Drapeaux : chrono de 2 min, sans illustration de truc; le sens du drapeau reste caché avant la réponse",
    await p.evaluate(() => document.querySelector("#cp-chrono").textContent === "2:00" && document.querySelector("#cp-illus").hidden && document.querySelector("#cp-sens").hidden));
  await p.click(".cp-option"); await p.waitForTimeout(150);
  const sd = await p.evaluate(async () => { const nom = document.querySelector("#cp-bonne b").textContent, pays = (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === nom);
    const s = document.querySelector("#cp-sens"), d = document.querySelector("#cp-pays .cp-drapeau").getBoundingClientRect(), r = s.getBoundingClientRect();
    return { nom, texte: s.textContent, attendu: pays.sens, visible: !s.hidden, dessous: r.top >= d.bottom, deborde: document.documentElement.scrollWidth > innerWidth + 1 }; });
  verifier("Drapeaux, réponse : sous le drapeau, une courte phrase sur ce qu'il montre et ce qu'il représente",
    sd.visible && sd.texte === sd.attendu && sd.texte.length > 30 && sd.dessous && !sd.deborde, sd);
  // Réponse tapée : propositions dès 2 lettres (capitales et grandes villes, sans le pays); toucher la bonne répond.
  await jouer("capitale", { mode: "libre", reponse: "tape" });
  const cap = await p.evaluate(async () => (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === document.querySelector("#cp-pays").textContent).capitales[0]);
  await p.type("#cp-q", cap.slice(0, 1)); await p.waitForTimeout(80);
  const une = await p.$eval("#cp-liste", l => l.hidden);
  let items = [];
  for (let n = 2; n <= cap.length; n++) { await p.fill("#cp-q", ""); await p.type("#cp-q", cap.slice(0, n)); await p.waitForTimeout(60);
    items = await p.$$eval("#cp-liste li", l => l.map(li => li.textContent)); if (items.includes(cap)) break; }
  const prop = await p.evaluate(() => ({ visible: !document.querySelector("#cp-liste").hidden, n: document.querySelectorAll("#cp-liste li").length, combobox: document.querySelector("#cp-q").getAttribute("aria-expanded") }));
  verifier("Capitales, réponse tapée : rien après 1 lettre; dès 2 lettres, au plus 8 propositions (combobox), dont la bonne capitale",
    une && prop.visible && prop.n <= 8 && prop.combobox === "true" && items.includes(cap), { cap, items, prop });
  await p.click(`#cp-opt-${items.indexOf(cap)}`); await p.waitForTimeout(150);
  verifier("Capitales, réponse tapée : toucher la bonne proposition répond (bonne réponse) et ferme la liste",
    await p.evaluate(() => document.querySelector("#cp-verdict").textContent.startsWith("Bonne réponse") && document.querySelector("#cp-liste").hidden));

  // La capitale d'un autre pays n'est jamais acceptée comme faute de frappe (Kingston, Jamaïque, pour Kingstown); une vraie faute, oui.
  await p.click("#cp-terminer");
  await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1") || "{}"); m.etoiles = { ...(m.etoiles || {}), capitale: ["Saint-Vincent-et-les-Grenadines"] }; localStorage.setItem("morand-capitales-v1", JSON.stringify(m)); });
  await jouer("capitale", { mode: "libre", reponse: "tape", continent: "__etoiles" });
  const voisine = { pays: await p.textContent("#cp-pays") };
  await p.fill("#cp-q", "Kingston"); await p.press("#cp-q", "Enter"); await p.waitForTimeout(100); voisine.kingston = await p.textContent("#cp-verdict");
  await p.click("#cp-suivante"); await p.waitForTimeout(100);
  await p.fill("#cp-q", "Kingstwon"); await p.press("#cp-q", "Enter"); await p.waitForTimeout(100); voisine.faute = await p.textContent("#cp-verdict");
  verifier("Capitales, réponse tapée : « Kingston » (Jamaïque) n'est pas accepté pour Kingstown, mais une faute de frappe (« Kingstwon ») l'est",
    voisine.pays.includes("Saint-Vincent") && !voisine.kingston.startsWith("Bonne réponse") && voisine.faute.startsWith("Bonne réponse"), voisine);
  await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1")); m.etoiles.capitale = []; localStorage.setItem("morand-capitales-v1", JSON.stringify(m)); });

  // Les 50 plus difficiles (les moins peuplés hors d'Europe, comme dans le duel) : une liste du choix des pays de chaque jeu.
  const dif = { options: {}, vus: [] };
  for (const j of ["capitale", "drapeau", "drapcap", "silhouette", "carte"]) {
    if (await p.isVisible("#cp-partie")) { await p.click("#cp-terminer"); await p.waitForTimeout(150); }
    if (!(await p.isVisible("#cp-accueil"))) { await p.click("#cp-vers-accueil"); await p.waitForTimeout(150); }
    await p.click(`[data-jeu=${j}]`); await p.waitForTimeout(j === "silhouette" ? 600 : 200);
    dif.options[j] = await p.$eval("#cp-continent", s => (s.querySelector("option[value=__difficiles]") || {}).textContent || "");
  }
  await jouer("capitale", { mode: "libre", reponse: "choix", continent: "__difficiles" });
  for (let k = 0; k < 6; k++) {
    dif.vus.push(await p.textContent("#cp-pays"));
    await p.click(".cp-option"); await p.waitForTimeout(150);
    if (await p.isVisible("#cp-suivante")) { await p.click("#cp-suivante"); await p.waitForTimeout(150); }
  }
  await p.click("#cp-terminer"); await p.waitForTimeout(150);
  verifier("Géographie, « Les 50 plus difficiles » : une liste du choix des pays de chaque quiz et de l'Épingle; une partie ne demande que ces pays",
    ["capitale", "drapeau", "drapcap", "carte"].every(j => dif.options[j] === "Les 50 plus difficiles") && /^Les (50 )?plus difficiles/.test(dif.options.silhouette)
    && dif.vus.length === 6 && dif.vus.every(n => DIFFICILES.has(n)), dif);

  // Drapeaux et capitales : le drapeau seul, on nomme la capitale.
  await jouer("drapcap", { mode: "libre", reponse: "choix", continent: "" });
  const PAYS = JSON.parse(lire("capitales/pays.json")), parDrapeau = src => PAYS.find(x => src.endsWith(x.drapeau));
  const questions = [];
  for (let k = 0; k < 10; k++) {
    const e = await p.evaluate(() => ({ question: document.querySelector("#cp-question").textContent, drapeau: (document.querySelector("#cp-pays img.cp-drapeau") || {}).src || "",
      nomCache: !document.querySelector("#cp-pays").textContent.trim(), illus: !document.querySelector("#cp-illus").hidden,
      indices: [...document.querySelectorAll("[data-indice]")].filter(b => !b.hidden).map(b => b.firstChild.textContent.trim()),
      options: [...document.querySelectorAll("#cp-choix .cp-option")].map(b => b.dataset.c) }));
    const pays = parDrapeau(e.drapeau);
    if (k === 0) { await p.click("[data-indice=pays]"); await p.waitForTimeout(60); e.indicePays = await p.textContent("#cp-indices"); }
    await p.click(`#cp-choix .cp-option[data-c="${pays.capitales[0]}"]`); await p.waitForTimeout(80);
    Object.assign(e, await p.evaluate(() => ({ verdict: document.querySelector("#cp-verdict").textContent, sens: !document.querySelector("#cp-sens").hidden,
      truc: !document.querySelector("#cp-truc").hidden && /Truc mnémotechnique/.test(document.querySelector("#cp-truc").textContent),
      paysDesLeurres: [...document.querySelectorAll("#cp-choix .cp-option:not(.cp-bon) .cp-option-pays")].map(s => !!s.querySelector("img.cp-mini-drapeau")) })));
    const proches = new Set([...(pays.villes || []), ...pays.semblables.filter(n => !pays.jumeaux.includes(n)).map(n => PAYS.find(x => x.pays === n).capitales[0])]);
    const jumelles = pays.jumeaux.map(n => PAYS.find(x => x.pays === n).capitales[0]);
    e.ok = !!pays && e.question === "Quelle est la capitale de ce pays ?" && e.nomCache && !e.illus && e.indices.join() === "Retirer 2 choix,Pays"
      && e.options.length === 4 && new Set(e.options).size === 4 && e.options.filter(c => c === pays.capitales[0]).length === 1
      && e.options.some(c => proches.has(c)) && !e.options.some(c => jumelles.includes(c))
      && e.verdict === "Bonne réponse !" && e.sens && e.truc && e.paysDesLeurres.length === 3 && e.paysDesLeurres.every(Boolean)
      && (k > 0 || e.indicePays.includes(pays.pays));
    questions.push({ pays: pays && pays.pays, ...e });
    await p.click("#cp-suivante"); await p.waitForTimeout(80);
  }
  verifier("Capitales, drapeaux et capitales : le drapeau seul; 4 capitales dont une bonne et au moins un piège (drapeau semblable ou grande ville), jamais celle d'un jumeau; indice « Pays »; après la réponse, le sens du drapeau, le truc et le pays de chaque mauvais choix",
    questions.every(q => q.ok), questions.filter(q => !q.ok));
  await jouer("drapcap", { mode: "libre", reponse: "tape" });
  const t = parDrapeau(await p.$eval("#cp-pays img.cp-drapeau", i => i.src));
  const tape = { form: await p.isVisible("#cp-form"), indices: await p.$$eval("[data-indice]", l => l.filter(b => !b.hidden).map(b => b.firstChild.textContent.trim()).join()) };
  await p.fill("#cp-q", t.capitales[0]); await p.waitForTimeout(100);   // juste et en entier : validée sans Entrée
  tape.verdict = await p.textContent("#cp-verdict"); tape.valider = await p.$("#cp-valider");
  verifier("Capitales, drapeaux et capitales : en réponse tapée, la capitale tapée est acceptée (indices : première lettre, pays)",
    tape.form && tape.indices === "Première lettre,Pays" && tape.verdict.startsWith("Bonne réponse"), { pays: t.pays, ...tape });
  verifier("Capitales, réponse tapée : la bonne réponse tapée en entier est validée sans Entrée ; plus de bouton « Valider »",
    tape.verdict.startsWith("Bonne réponse") && !tape.valider, { verdict: tape.verdict });
  await p.click("#cp-terminer"); await p.waitForTimeout(100);
  // Pratique : pas de record (clé dont le mode est « libre »), ni dans la mémoire ni dans le texte des records.
  const recs = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1")); return Object.keys(m.records).filter(k => k.startsWith("drapcap|") || k.split("|").slice(0, 2).includes("libre")).concat(Object.keys(m.cotes.drapcap || {}).length ? ["cotes"] : []); });

  // Silhouettes : la forme du pays; on retrouve le pays d'après le tracé.
  await jouer("silhouette", { mode: "libre", continent: "" }); await p.waitForTimeout(400);
  const SIL = JSON.parse(lire("capitales/silhouettes.json")).pays, sil = [];
  for (let k = 0; k < 6; k++) {
    const e = await p.evaluate(() => ({ q: document.querySelector("#cp-question").textContent, d: (document.querySelector("#cp-pays svg.cp-silhouette path") || { getAttribute: () => "" }).getAttribute("d"),
      options: [...document.querySelectorAll("#cp-choix .cp-option")].map(b => b.dataset.c), indices: [...document.querySelectorAll("[data-indice]")].filter(b => !b.hidden).map(b => b.firstChild.textContent.trim()).join() }));
    const nom = Object.keys(SIL).find(n => SIL[n].d === e.d);
    if (nom) { await p.click(`#cp-choix .cp-option[data-c="${nom}"]`); await p.waitForTimeout(80); }
    const v = { nom, q: e.q, options: e.options, indices: e.indices, verdict: await p.textContent("#cp-verdict"), bonne: await p.textContent("#cp-bonne b").catch(() => "") };
    v.ok = !!nom && v.q === "Quel est ce pays ?" && v.options.length === 4 && new Set(v.options).size === 4 && v.options.includes(nom) && v.indices === "Retirer 2 choix,Capitale" && v.verdict === "Bonne réponse !" && v.bonne === nom;
    sil.push(v);
    await p.click("#cp-suivante"); await p.waitForTimeout(80);
  }
  verifier("Silhouettes : la forme d'un pays, 4 pays au choix dont le bon (sans doublon); indices « Retirer 2 choix » et « Capitale »", sil.every(x => x.ok), sil.filter(x => !x.ok));
  await p.click("#cp-terminer"); await p.waitForTimeout(100);
  // Carte de maîtrise : depuis l'écran d'un quiz, chaque pays selon sa cote ; la fiche dit son état ; « Retour au quiz ».
  await p.evaluate(() => { const m = JSON.parse(localStorage.getItem("morand-capitales-v1") || "{}"); m.cotes = { ...(m.cotes || {}), capitale: { Canada: 4, France: 2, "Brésil": 0 } };
    localStorage.setItem("morand-capitales-v1", JSON.stringify(m)); });
  if (!(await p.isVisible("#cp-accueil"))) { await p.click("#cp-vers-accueil"); await p.waitForTimeout(150); }
  await p.click("[data-jeu=capitale]"); await p.waitForTimeout(200);
  const mt = { bouton: await p.isVisible("#cp-maitrise-voir") };
  await p.click("#cp-maitrise-voir"); await p.waitForSelector("#cp-carte-jeu:not([hidden])"); await p.waitForTimeout(400);
  Object.assign(mt, await p.evaluate(() => ({ titre: document.querySelector("#cp-carte-pays").textContent, etat: document.querySelector("#cp-carte-etat").textContent,
    legende: document.querySelector("#cp-maitrise-legende").textContent, legendeVue: !!document.querySelector("#cp-maitrise-legende").offsetParent,
    classes: ["Canada", "France", "Brésil", "Japon"].map(n => (document.querySelector(`#cp-svg .cp-terre[data-pays="${n}"]`) || { getAttribute: () => "?" }).getAttribute("class")),
    point: (document.querySelector('#cp-svg .cp-point[data-pays="Canada"]') || { getAttribute: () => "?" }).getAttribute("class") })));
  await p.selectOption("#cp-atlas-choix", "Brésil"); await p.waitForTimeout(250);
  mt.fiche = await p.textContent("#cp-atlas-contenu .cp-atlas-maitrise").catch(() => "");
  await p.click("#cp-atlas-quitter"); await p.waitForTimeout(250);
  mt.retour = await p.evaluate(() => ({ reglage: !document.querySelector("#cp-reglage").hidden, titre: document.querySelector("#cp-reglage-titre").textContent,
    carte: document.querySelector("#cp-carte-jeu").hidden, restes: document.querySelectorAll("#cp-svg .cp-m-or, #cp-svg .cp-m-pale, #cp-svg .cp-m-rouille").length }));
  await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
  await p.click("#cp-atlas-ouvrir"); await p.waitForSelector("#cp-carte-jeu:not([hidden])"); await p.waitForTimeout(300);
  mt.atlas = await p.evaluate(() => ({ titre: document.querySelector("#cp-carte-pays").textContent, legende: !!document.querySelector("#cp-maitrise-legende").offsetParent,
    restes: document.querySelectorAll("#cp-svg .cp-m-or, #cp-svg .cp-m-pale, #cp-svg .cp-m-rouille").length, quitter: document.querySelector("#cp-atlas-quitter").textContent }));
  await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
  await p.click("[data-jeu=capitale]"); await p.waitForTimeout(200);
  verifier("Géographie, carte de maîtrise : depuis l'écran d'un quiz, chaque pays selon sa cote (or, or pâle, rouille, crème), une légende chiffrée, l'état dans la fiche ; « Retour au quiz » ; l'atlas reste sans couleurs",
    mt.bouton && mt.titre === "Carte de maîtrise" && mt.etat === "Quiz des capitales" && mt.legendeVue && mt.legende === "Maîtrisés · 1En cours · 1À retravailler · 1Jamais vus · 192"
    && /cp-m-or/.test(mt.classes[0]) && /cp-m-pale/.test(mt.classes[1]) && /cp-m-rouille/.test(mt.classes[2]) && !/cp-m-/.test(mt.classes[3]) && /cp-m-or/.test(mt.point)
    && mt.fiche === "À retravailler · quiz des capitales" && mt.retour.reglage && mt.retour.titre === "Quelle est la capitale ?" && mt.retour.carte && mt.retour.restes === 0
    && mt.atlas.titre === "Atlas des capitales" && !mt.atlas.legende && mt.atlas.restes === 0 && mt.atlas.quitter === "Retour à l'accueil", mt);
  // Bouton « ‹ Géographie » : seulement en jeu; ramène à l'accueil depuis la fin de partie, l'écran de réglages, une question ou l'atlas.
  const retour = async () => { await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
    return p.evaluate(() => !document.querySelector("#cp-accueil").hidden && !document.body.classList.contains("cp-en-jeu") && ["#cp-reglage", "#cp-partie", "#cp-fin", "#cp-carte-jeu", "#cp-carte-fin"].every(s => document.querySelector(s).hidden)); };
  const vu = [await p.isVisible("#cp-vers-accueil"), await retour(), await p.isVisible("#cp-vers-accueil")];
  await p.click("[data-jeu=drapcap]"); await p.waitForTimeout(200); vu.push(!(await p.$eval("#cp-raz", b => b.hidden))); vu.push(await retour());
  await jouer("capitale", { mode: "serie", reponse: "choix", continent: "" }); vu.push(await retour());
  await p.click("#cp-atlas-ouvrir"); await p.waitForSelector("#cp-carte-jeu:not([hidden])"); vu.push(await retour());
  verifier("Géographie : en jeu, « ‹ Géographie » ramène à l'accueil (fin de partie, réglages, question, atlas) et disparaît ensuite; « Remettre à zéro » apparaît sur l'écran d'un quiz déjà joué",
    vu.join() === "true,true,false,true,true,true,true", vu);
  verifier("Capitales, drapeaux et capitales : maîtrise à part (drapcap) ; la pratique n'a pas de record", recs.includes("cotes") && !recs.some(k => k.split("|").slice(0, 2).includes("libre"))
    && !(await p.evaluate(() => document.body.textContent)).includes("pratique :"), recs);
  verifier("Capitales : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
  await capitalesCarte(nav);
}

/* Défi du jour : 10 questions (capitales, drapeaux, capitales d'après le drapeau), les mêmes pour tous le même jour, un seul essai. */
async function defi(nav) {
  const horloge = "2026-12-20T15:00:00-05:00", PAYS = JSON.parse(lire("capitales/pays.json")), FORMES = JSON.parse(lire("capitales/silhouettes.json")).pays, vus = [];
  const serieDe = (p, s) => p.evaluate(s => { const e = document.querySelector(s); return { cache: e.hidden, texte: e.textContent, garder: e.classList.contains("cp-serie-a-garder") }; }, s);
  for (const largeur of [390, 1280]) {
    // Sur le 2e appareil, le défi d'hier et d'avant-hier a été joué : une série de 2 jours, à garder aujourd'hui.
    const stockage = largeur > 600 ? { "morand-capitales-v1": JSON.stringify({ records: {}, jours: ["20261218", "20261219"] }) } : null;
    const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/", { largeur, horloge, sombre: largeur > 600, stockage });
    const avant = { bouton: await p.textContent("#cp-defi-go"), serie: await serieDe(p, "#cp-defi-serie") };
    await p.click("#cp-defi-go"); await p.waitForTimeout(200);
    avant.intro = await p.evaluate(() => ({ titre: document.querySelector("#cp-reglage-titre").textContent, lignes: document.querySelector(".cp-lignes").hidden }));
    await p.click("#cp-commencer"); await p.waitForTimeout(300);
    const qs = [];
    for (let k = 0; k < 10; k++) {
      const e = await p.evaluate(() => ({ etat: document.querySelector("#cp-etat").textContent, q: document.querySelector("#cp-question").textContent, nom: document.querySelector("#cp-pays").textContent,
        drapeau: (document.querySelector("#cp-pays img.cp-drapeau") || {}).src || "", options: [...document.querySelectorAll("#cp-choix .cp-option")].map(b => b.dataset.c),
        forme: (document.querySelector("#cp-pays .cp-silhouette path") || { getAttribute: () => "" }).getAttribute("d"),
        indices: getComputedStyle(document.querySelector(".cp-indices-btns")).display }));
      const pays = e.drapeau ? PAYS.find(x => e.drapeau.endsWith(x.drapeau)) : e.forme ? PAYS.find(x => FORMES[x.pays] && FORMES[x.pays].d === e.forme) : PAYS.find(x => x.pays === e.nom);
      const bonne = !pays ? "" : e.q === "Quel est ce pays ?" ? pays.pays : pays.capitales[0];
      const choix = k === 3 || k === 7 ? e.options.find(c => c !== bonne) : bonne;   // deux erreurs voulues
      await p.click(`#cp-choix .cp-option[data-c="${choix}"]`); await p.waitForTimeout(80);
      qs.push({ ...e, pays: pays && pays.pays, bonne, suite: await p.textContent("#cp-suivante") });
      await p.click("#cp-suivante"); await p.waitForTimeout(100);
    }
    await p.waitForTimeout(200);
    const fin = await p.evaluate(() => ({ titre: document.querySelector("#cp-fin-titre").textContent, score: document.querySelector("#cp-fin-score").textContent,
      cases: [...document.querySelectorAll("#cp-defi-cases .cp-case")].map(c => c.className.replace("cp-case cp-case-", "")).join(),
      rejouer: document.querySelector("#cp-rejouer").hidden, demain: document.querySelector("#cp-defi-demain").textContent }));
    fin.serie = await serieDe(p, "#cp-defi-serie-fin");
    await p.evaluate(() => { navigator.clipboard.writeText = t => { window.__copie = t; return Promise.resolve(); }; });
    await p.click("#cp-defi-partager"); await p.waitForTimeout(100);
    fin.copie = await p.evaluate(() => window.__copie || "");
    await p.click("#cp-vers-accueil"); await p.waitForTimeout(150);
    fin.tuile = [await p.textContent("#cp-defi-go"), await p.textContent("#cp-defi-etat")];
    fin.serieTuile = await serieDe(p, "#cp-defi-serie");
    await p.reload(); await p.waitForTimeout(700);
    fin.apres = await p.textContent("#cp-defi-go");
    await p.click("#cp-defi-go"); await p.waitForTimeout(200);
    fin.rouvert = (await p.isVisible("#cp-fin")) ? await p.textContent("#cp-fin-score") : "";
    fin.deborde = await deborde(p);
    vus.push({ largeur, avant, qs, fin, erreurs });
    await ctx.close();
  }
  const [a, b] = vus, sujets = new Set(a.qs.map(q => q.q + (q.drapeau ? " (drapeau)" : q.forme ? " (silhouette)" : "")));
  verifier("Défi du jour : un écran d'accueil sans réglages, puis 10 questions de quatre sortes (capitale, drapeau, capitale d'après le drapeau, deux silhouettes), sans indice, la bonne réponse parmi 4 choix",
    a.avant.bouton === "Jouer" && a.avant.intro.titre === "Défi du jour" && a.avant.intro.lignes && sujets.size === 4 && a.qs.filter(q => q.forme).length === 2
    && a.qs.every((q, k) => q.pays && q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.bonne) && q.indices === "none" && q.etat === `Défi du jour · question ${k + 1} sur 10`)
    && a.qs[8].suite === "Question suivante" && a.qs[9].suite === "Voir le résultat", { avant: a.avant, sujets: [...sujets], qs: a.qs });
  verifier("Défi du jour : les mêmes questions et les mêmes choix, dans le même ordre, sur un autre appareil le même jour",
    JSON.stringify(a.qs.map(q => [q.pays, q.q, q.options])) === JSON.stringify(b.qs.map(q => [q.pays, q.q, q.options])), { a: a.qs.map(q => q.options.join("/")), b: b.qs.map(q => q.options.join("/")) });
  verifier("Défi du jour : résultat 8/10, une case par question, partage en émojis; un seul essai (« Résultat » ensuite, même après rechargement)",
    vus.every(({ fin }) => fin.titre === "Défi du jour" && /^8 \/ 10 · \d+ s$/.test(fin.score) && fin.cases === "bon,bon,bon,faux,bon,bon,bon,faux,bon,bon" && fin.rejouer
      && fin.copie.split("\n")[2] === "🟩🟩🟩🟥🟩🟩🟩🟥🟩🟩" && fin.copie.includes("20 décembre 2026") && fin.copie.endsWith("https://www.morand.org/capitales/#defi")
      && fin.tuile[0] === "Résultat" && fin.tuile[1].startsWith("Aujourd'hui : 8/10") && fin.apres === "Résultat" && /^8 \/ 10/.test(fin.rouvert)
      && /^Prochain défi dans \d+ h \d\d$/.test(fin.demain) && !fin.deborde), vus.map(v => v.fin));
  verifier("Défi du jour : série de jours (flamme) ; un premier défi, 1 jour ; avec hier et avant-hier joués, « 2 jours de suite » éteinte avant, puis « 3 jours de suite », aussi dans le partage",
    a.avant.serie.cache && a.fin.serie.texte === "1 jour de suite" && !a.fin.serie.garder && !a.fin.copie.includes("🔥") && a.fin.serieTuile.texte === "1 jour de suite"
    && !b.avant.serie.cache && b.avant.serie.texte.startsWith("2 jours de suite") && b.avant.serie.garder
    && b.fin.serie.texte === "3 jours de suite" && !b.fin.serie.garder && b.fin.copie.split("\n")[3] === "🔥 3 jours de suite" && b.fin.serieTuile.texte === "3 jours de suite",
    vus.map(v => ({ avant: v.avant.serie, fin: v.fin.serie, tuile: v.fin.serieTuile, copie: v.fin.copie })));
  verifier("Défi du jour : aucune erreur de script", vus.every(v => !v.erreurs.length), vus.map(v => v.erreurs));
}

/* Palette : le drapeau du jour en couleurs (camembert), six essais, ressemblance en %, un indice après chaque essai manqué. */
async function palette(nav) {
  const D = JSON.parse(lire("capitales/couleurs/donnees.json")), horloge = "2026-12-20T15:00:00-05:00", n = 8;   // 13 décembre 2026 : n° 1
  const cible = D.drapeaux[D.ordre[(n - 1) % D.ordre.length]];
  const autres = D.drapeaux.filter(d => d.pays !== cible.pays && !cible.pareils.includes(d.pays) && !d.pareils.includes(cible.pays));
  const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/couleurs/", { largeur: 390, horloge });
  const etat = () => p.evaluate(() => ({ numero: document.querySelector("#pa-numero").textContent, compte: document.querySelector("#pa-compte").textContent,
    parts: document.querySelectorAll("#pa-camembert .pa-part").length,
    indices: [...document.querySelectorAll("#pa-indices li")].map(li => li.getAttribute("aria-label")), tete: !document.querySelector("#pa-tete-essais").hidden,
    essais: [...document.querySelectorAll("#pa-essais li")].map(li => li.getAttribute("aria-label")), fin: !document.querySelector("#pa-fin").hidden }));
  const deviner = async nom => { await p.fill("#pa-q", nom); await p.waitForTimeout(60); await p.press("#pa-q", "Enter"); await p.waitForTimeout(150); };
  const e0 = await etat();
  await deviner(autres[0].pays); const e1 = await etat();
  await deviner(autres[1].pays); const e2 = await etat();
  const pc = l => l.map(t => Number((t.match(/: (\d+) %/) || [])[1]));
  verifier("Palette : le drapeau n° 8 le 20 décembre 2026, un camembert d'autant de parts que de couleurs; un essai manqué donne sa ressemblance (moins de 100 %) et un indice (continent, puis population)",
    e0.numero.startsWith("Palette n° 8 · ") && e0.compte === "Essai 1 sur 6" && e0.parts === cible.couleurs.length && !e0.indices.length && !e0.tete && !e0.essais.length
    && e1.essais.length === 1 && pc(e1.essais)[0] < 100 && e1.tete && e1.indices.length === 1 && e1.indices[0].startsWith("Continent : ")
    && e2.indices.length === 2 && e2.indices[1].startsWith("Population : ") && e2.compte === "Essai 3 sur 6" && pc(e2.essais)[0] >= pc(e2.essais)[1], { cible: cible.pays, e0, e1, e2 });
  await deviner(cible.pays);
  const g = await p.evaluate(() => ({ verdict: document.querySelector("#pa-verdict").textContent, reponse: document.querySelector("#pa-reponse").textContent,
    form: document.querySelector("#pa-form").hidden, stats: !document.querySelector("#pa-stats").hidden, indices: document.querySelectorAll("#pa-indices li").length,
    haut: (document.querySelector("#pa-essais li") || {}).getAttribute?.("aria-label") || "" }));
  await p.evaluate(() => { navigator.clipboard.writeText = t => { window.__copie = t; return Promise.resolve(); }; });
  await p.click("#pa-partager"); await p.waitForTimeout(100);
  g.copie = await p.evaluate(() => window.__copie || "");
  await p.reload(); await p.waitForTimeout(700);
  g.apres = await p.evaluate(() => !document.querySelector("#pa-fin").hidden && document.querySelector("#pa-verdict").textContent);
  verifier("Palette : le bon pays donne 100 % et termine la partie (3 essais), le drapeau et sa capitale, toutes les indications, le partage en carrés; la partie reste finie après rechargement",
    g.verdict === "Trouvé en 3 essais !" && g.reponse.startsWith(`${cible.pays} · capitale : `) && g.form && g.stats && g.indices === 4 && g.haut === `${cible.pays} : 100 %, bonne réponse`
    && /^Palette n° 8 : 3\/6\n[🟩🟨🟧🟥]{2}🟩\nhttps:\/\/www\.morand\.org\/capitales\/couleurs\/$/u.test(g.copie) && g.apres === "Trouvé en 3 essais !", g);
  // L'accueil de Géographie montre le résultat du jour sur la tuile Palette.
  await p.goto(BASE + "/capitales/"); await p.waitForTimeout(700);
  const tuile = await p.textContent("#cp-palette-etat");
  verifier("Palette : la tuile de l'accueil montre le résultat du jour", tuile === "Aujourd'hui : trouvé en 3 essais ✓", tuile);
  verifier("Palette : aucune erreur de script, rien ne déborde", erreurs.length === 0 && !(await deborde(p)), erreurs);
  await ctx.close();
}

/* Capitales, carte : Pratique (sans fin, indices illimités) · 10 capitales · Série (toucher le pays de la capitale demandée, jusqu'à la première erreur). */
/* CMFC, plein écran (demande du propriétaire, 22 déc. 2026) : la page ne défile jamais pendant une partie. La question et ses choix
   tiennent dans l'écran (un long cas se lit d'abord seul, puis « Voir les choix ») ; après la réponse, « Question suivante » est
   dans l'écran sans défiler. Les menus de 9 choix et plus peuvent défiler dans leur liste sur un petit téléphone. */
async function cmfcEcran(nav) {
  await Promise.all([[375, 667], [390, 664], [1280, 720]].flatMap(([largeur, hauteur]) => ["cas", "eclair"].map(async format => {
    const { ctx, p, erreurs } = await ouvrir(nav, "/cmfc/", { largeur, hauteur });
    if (format === "eclair") await p.check('input[name="cm-format"][value="eclair"]', { force: true });
    await p.click("#cm-defi-go"); await p.waitForTimeout(150);
    const ecarts = []; let n = 0, deuxTemps = 0;
    const etat = quoi => p.evaluate(q => { const vu = e => { if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth; };
      const d = document.documentElement, z = document.querySelector("#cm-zone"), choix = [...document.querySelectorAll("#cm-choix .cm-option")];
      return { quoi: q, id: document.querySelector("#cm-partie").dataset.question, page: d.scrollHeight <= innerHeight && d.scrollWidth <= innerWidth && scrollY === 0, nb: choix.length, choix: choix.every(vu), zone: z.scrollHeight <= z.clientHeight + 1,
        enonce: vu(document.querySelector("#cm-enonce")), voir: vu(document.querySelector("#cm-voir")), valider: vu(document.querySelector("#cm-valider")), suivante: vu(document.querySelector("#cm-suivante")), signeSeul: / [?!:;%»]|« /.test(["#cm-vignette", "#cm-enonce", "#cm-choix", "#cm-corr-corps"].map(s => document.querySelector(s).textContent).join("\n")), verdict: vu(document.querySelector("#cm-verdict")) }; }, quoi);
    while (await p.isVisible("#cm-partie") && n < 12) {
      n++;
      if (await p.isVisible("#cm-voir")) { deuxTemps++; const e = await etat("cas"); if (!(e.page && e.zone && e.voir)) ecarts.push(e); await p.click("#cm-voir"); }
      const e = await etat("choix"); if (!(e.page && e.enonce && !e.signeSeul && (e.nb >= 9 || (e.choix && e.zone)))) ecarts.push(e);
      for (let k = 0; k < e.nb && await p.isHidden("#cm-corr"); k++) { await p.click(`#cm-choix .cm-option >> nth=${k}`);
        if (await p.isVisible("#cm-valider") && await p.isEnabled("#cm-valider")) { const v = await etat("valider"); if (!v.valider) ecarts.push(v); await p.click("#cm-valider"); } }
      await p.waitForTimeout(260);   // le panneau monte
      const c = await etat("correction"); if (!(c.page && c.suivante && c.verdict && !c.signeSeul)) ecarts.push(c);
      if (n === 1 && largeur < 1000) { await p.click("#cm-replier"); const m = await etat("mes choix"); if (!(m.suivante && m.nb && await p.isHidden("#cm-corr-corps"))) ecarts.push(m); }
      await p.click("#cm-suivante"); await p.waitForTimeout(40);
    }
    verifier(`CMFC, plein écran ${largeur} × ${hauteur} (${format === "cas" ? "vignettes" : "éclair"}) : 10 questions sans faire défiler la page, choix et « Question suivante » dans l'écran`,
      n === 10 && !ecarts.length && !erreurs.length && await p.isVisible("#cm-fin") && await p.evaluate(() => !document.body.classList.contains("cm-en-question")), { n, deuxTemps, ecarts: ecarts.slice(0, 3), erreurs });
    await ctx.close();
  })));
}

/* Téléphone (iPhone SE dans Safari, 375 × 553) : chaque jeu tient dans l'écran, sans défiler. Pendant une partie, l'en-tête du site
   s'efface ; « ‹ Géographie » et « Terminer » partagent la barre du haut ; après une réponse, « Question suivante » est dans l'écran. */
async function telephone(nav) {
  const SE = { largeur: 375, hauteur: 553 };
  const barre = p => p.evaluate(() => { const r = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.getBoundingClientRect() : null; };
    const g = r("#cp-vers-accueil"), t = r("#cp-terminer") || r("#cp-carte-terminer");
    return { entete: getComputedStyle(document.querySelector(".cr-tete")).display, sy: scrollY, H: innerHeight, haut: g && t && g.top >= 0 && g.bottom <= 60 && Math.abs(g.top - t.top) <= 1 }; });
  for (const [jeu, mode] of [["capitale", "libre"], ["drapcap", "serie"], ["silhouette", "libre"]]) {
    const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/", SE);
    await p.click(`[data-jeu=${jeu}]`); await p.waitForTimeout(200);
    await p.check(`input[name=cp-mode][value=${mode}]`, { force: true }); await p.click("#cp-commencer"); await p.waitForTimeout(500);
    const avant = { ...(await barre(p)), bas: await p.evaluate(() => Math.max(...[...document.querySelectorAll("#cp-choix .cp-option")].map(b => b.getBoundingClientRect().bottom))) };
    await p.click("#cp-choix .cp-option >> nth=0"); await p.waitForTimeout(400);
    const apres = await p.evaluate(() => { const b = document.querySelector("#cp-suivante").getBoundingClientRect(), t = document.querySelector("#cp-truc");
      return { suivante: b.top >= 0 && b.bottom <= innerHeight, truc: !t.hidden && /Truc mnémotechnique/.test(t.textContent), legende: !!document.querySelector(".cp-illus-texte") }; });
    verifier(`Téléphone (375 × 553), quiz ${jeu} (${mode}) : en-tête du site effacé, « ‹ Géographie » et « Terminer » en haut, les 4 réponses dans l'écran ; après la réponse, « Question suivante » dans l'écran${jeu === "capitale" ? " et le truc mnémotechnique dans le verdict" : ""}`,
      avant.entete === "none" && avant.sy === 0 && avant.haut && avant.bas <= avant.H && apres.suivante && (jeu !== "capitale" || (apres.truc && !apres.legende)) && !erreurs.length, { avant, apres, erreurs });
    await ctx.close();
  }
  {
    const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/", SE);
    await p.click("[data-jeu=carte]"); await p.waitForTimeout(200); await p.click("#cp-commencer"); await p.waitForTimeout(500);
    const b = await barre(p), v = await p.evaluate(() => document.querySelector("#cp-carte-valider").getBoundingClientRect().bottom);
    verifier("Téléphone (375 × 553), épingle sur la carte : la carte remplit l'écran, « Valider mon épingle » dans l'écran, « Terminer » en haut", b.entete === "none" && b.haut && v <= b.H && !erreurs.length, { b, v, erreurs });
    await ctx.close();
  }
  {
    const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/", { largeur: 1280, hauteur: 800 });
    await p.click("[data-jeu=capitale]"); await p.waitForTimeout(200);
    await p.check("input[name=cp-mode][value=libre]", { force: true }); await p.click("#cp-commencer"); await p.waitForTimeout(400);
    await p.click("#cp-choix .cp-option >> nth=0"); await p.waitForTimeout(300);
    const r = await p.evaluate(async () => { const pays = (await (await fetch("/capitales/pays.json")).json()).find(x => x.pays === document.querySelector("#cp-pays").textContent);
      return { entete: getComputedStyle(document.querySelector(".cr-tete")).display, legende: (document.querySelector(".cp-illus-texte") || {}).textContent || "", memo: pays.memo,
        truc: document.querySelector("#cp-truc").hidden, retour: getComputedStyle(document.querySelector("#cp-retour")).position }; });
    verifier("Ordinateur (1280 px) : pendant le quiz, l'en-tête du site reste ; le truc en légende sous l'illustration ; le verdict dans la page (pas en bas de l'écran)",
      r.entete !== "none" && r.legende === "Truc mnémotechnique : " + r.memo && r.truc && r.retour === "static" && !erreurs.length, { r, erreurs });
    await ctx.close();
  }
  {
    const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/couleurs/", SE);
    const r = await p.evaluate(() => ({ entete: getComputedStyle(document.querySelector(".cr-tete")).display, champ: document.querySelector("#pa-q").getBoundingClientRect().bottom, H: innerHeight }));
    verifier("Téléphone (375 × 553), Palette : le camembert et le champ tiennent dans l'écran", r.entete === "none" && r.champ <= r.H && !erreurs.length, { r, erreurs });
    await ctx.close();
  }
}
async function capitalesCarte(nav) {
  const m = await ouvrir(nav, "/capitales/", { largeur: 390 });
  await m.p.click("[data-jeu=carte]"); await m.p.waitForTimeout(200);
  const ecranCarte = await m.p.evaluate(() => ({ modes: [...document.querySelectorAll("#cp-r-mode input")].map(i => i.value + "=" + i.parentElement.textContent.trim()).join(),
    reponse: document.querySelector("#cp-r-reponse").hidden, haut: new Set([...document.querySelectorAll("#cp-r-mode label")].map(l => Math.round(l.getBoundingClientRect().top))).size }));
  verifier("Géographie, carte : son écran de réglages offre Pratique · 10 capitales · Série, sur une même ligne (téléphone), sans réponse tapée",
    ecranCarte.modes === "libre=Pratique,jouer=10 capitales,serie=Série" && ecranCarte.reponse && ecranCarte.haut === 1, ecranCarte);
  await m.ctx.close();

  // Zoom à deux doigts (vrais événements tactiles) : le zoom tient quand les doigts se lèvent, un à un ; ce geste n'ouvre aucune fiche.
  {
    const t = await ouvrir(nav, "/capitales/", { largeur: 390, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" });
    await t.p.click("#cp-atlas-ouvrir"); await t.p.waitForSelector("#cp-carte-jeu:not([hidden])"); await t.p.waitForTimeout(600);
    const vue = () => t.p.evaluate(() => Number(document.querySelector("#cp-svg").getAttribute("viewBox").split(" ")[2]));
    const c = await t.p.evaluate(() => { const b = document.querySelector("#cp-svg").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
    const cdp = await t.ctx.newCDPSession(t.p), touche = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
    const w0 = await vue();
    await touche("touchStart", [[c.x - 30, c.y, 0], [c.x + 30, c.y, 1]]);
    for (let k = 1; k <= 6; k++) await touche("touchMove", [[c.x - 30 - 15 * k, c.y, 0], [c.x + 30 + 15 * k, c.y, 1]]);
    // Chrome livre les mouvements au rythme de l'affichage : on attend deux images pour que le dernier soit appliqué.
    await t.p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    const w1 = await vue();
    await touche("touchEnd", []); await t.p.waitForTimeout(250);
    const w2 = await vue(), fiche = await t.p.evaluate(() => !document.querySelector("#cp-atlas-fiche").hidden);
    // Un doigt se lève avant l'autre, qui glisse encore (le cas qui faisait revenir le zoom) : pointeurs simulés un à un.
    const recul = await t.p.evaluate(([x, y]) => {
      const s = document.querySelector("#cp-svg"), w = () => Number(s.getAttribute("viewBox").split(" ")[2]);
      s.setPointerCapture = () => {};   // pointeurs simulés : rien à capturer
      const ev = (type, id, px, py) => s.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", isPrimary: id === 1, clientX: px, clientY: py, bubbles: true }));
      const a = w(); ev("pointerdown", 1, x - 30, y); ev("pointerdown", 2, x + 30, y);
      for (let k = 1; k <= 4; k++) { ev("pointermove", 1, x - 30 - 10 * k, y); ev("pointermove", 2, x + 30 + 10 * k, y); }
      const b = w(); ev("pointerup", 1, x - 70, y);
      for (let k = 1; k <= 3; k++) ev("pointermove", 2, x + 70 - 8 * k, y + 4 * k);
      const d = w(); ev("pointerup", 2, x + 46, y + 12);
      return { a, b, d, e: w(), fiche: !document.querySelector("#cp-atlas-fiche").hidden };
    }, [c.x, c.y]);
    verifier("Géographie, carte (tactile) : le pincement zoome et le zoom tient quand les doigts se lèvent, même un à un (plus de retour en arrière) ; aucune fiche ouverte",
      w1 < w0 / 3 && Math.abs(w2 - w1) < 0.5 && !fiche && recul.b < recul.a / 1.5 && Math.abs(recul.d - recul.b) < 0.5 && Math.abs(recul.e - recul.b) < 0.5 && !recul.fiche, { w0, w1, w2, fiche, recul });
    await t.ctx.close();
  }

  const { ctx, p, erreurs } = await ouvrir(nav, "/capitales/", { largeur: 1280, hauteur: 800 });
  const large = await p.evaluate(() => { const l = s => Math.round(document.querySelector(s).getBoundingClientRect().width);
    return { defi: l(".cp-tuile-defi"), duel: l(".cp-tuile-duel"), quiz: l(".cp-tuile-capitale"), dernier: l(".cp-tuile-palette"), liste: l(".ge-jeux") }; });
  verifier("Géographie, accueil (1280 px) : le défi et le duel de même largeur ; les jeux sur deux colonnes, le dernier sur toute la largeur",
    large.defi === large.duel && large.quiz < large.liste / 2 && large.dernier === large.liste, large);
  const txt = s => p.evaluate(s => document.querySelector(s).textContent, s);
  const paysDemande = () => p.evaluate(async () => {   // la série nomme la capitale : on retrouve son pays
    const c = await (await fetch("/capitales/carte.json")).json(), cap = document.getElementById("cp-carte-pays").textContent.replace(/^Où se trouve (.*) \?$/, "$1");
    return Object.keys(c.capitales).find(k => c.capitales[k][0][0] === cap);
  });
  // Un point visible (à l'écran) à l'intérieur du pays : { s } ; sinon (trop petit à cette échelle) l'endroit où zoomer : { zoom }.
  // Pays fait d'îles éparses (Kiribati, Micronésie) : on cherche autour d'une de ses côtes, pas au centre de sa boîte (en mer).
  const pointDans = nom => p.evaluate(async nom => {
    const svg = document.getElementById("cp-svg"), q = svg.createSVGPoint(), m = svg.getScreenCTM();
    const ecran = (x, y) => { q.x = x; q.y = y; const r = q.matrixTransform(m); return [r.x, r.y]; };
    const t = document.querySelector(`.cp-terre[data-pays="${CSS.escape(nom)}"]`);
    if (!t) { const c = await (await fetch("/capitales/carte.json")).json(); const [, la, lo] = c.capitales[nom][0]; return { s: ecran((lo + 180) / 360 * c.largeur, (90 - la) / 180 * c.hauteur) }; }
    const chercher = (x0, y0, w, h) => {
      const cx = x0 + w / 2, cy = y0 + h / 2; let mieux = null, d = Infinity;
      for (let i = 1; i < 40; i++) for (let j = 1; j < 40; j++) {
        const x = x0 + w * i / 40, y = y0 + h * j / 40; q.x = x; q.y = y; if (!t.isPointInFill(q)) continue;
        const s = ecran(x, y), e = document.elementFromPoint(s[0], s[1]); if (!e || (e.closest("[data-pays]") || {}).dataset?.pays !== nom) continue;
        if (Math.hypot(x - cx, y - cy) < d) { d = Math.hypot(x - cx, y - cy); mieux = s; }
      }
      return mieux;
    };
    const b = t.getBBox(), u = svg.viewBox.baseVal.width / svg.getBoundingClientRect().width, a = t.getPointAtLength(0);
    const s = chercher(b.x, b.y, b.width, b.height) || chercher(a.x - 40 * u, a.y - 40 * u, 80 * u, 80 * u);
    return s ? { s } : { zoom: ecran(a.x, a.y) };
  }, nom);
  const epingler = async nom => {
    let r = await pointDans(nom);
    for (let z = 0; r.zoom && z < 30; z++) { await p.mouse.move(r.zoom[0], r.zoom[1]); await p.mouse.wheel(0, -100); await p.waitForTimeout(60); r = await pointDans(nom); }
    const s = r.s || r.zoom;   // îles sans surface à cette précision (Nauru, Monaco…) : sur leur contour
    await p.mouse.click(s[0], s[1]); await p.click("#cp-carte-valider"); await p.waitForTimeout(150);
  };

  // Lance le jeu de la carte depuis son écran de réglages (ouvert depuis l'accueil, ou par « Changer les réglages »).
  const carte = async mode => { if (!(await p.isVisible("#cp-reglage"))) { await p.click("[data-jeu=carte]"); await p.waitForTimeout(200); }
    await p.check(`input[name=cp-mode][value=${mode}]`, { force: true }); await p.click("#cp-commencer"); };
  await carte("serie"); await p.waitForTimeout(700);
  const sansIndice = await p.evaluate(() => getComputedStyle(document.querySelector(".cp-carte-indices")).display === "none");
  const vus = [];
  for (let k = 0; k < 2; k++) {
    const question = await txt("#cp-carte-pays"), nom = await paysDemande(); await epingler(nom);
    vus.push({ question, nom, verdict: await txt("#cp-carte-verdict"), etat: await txt("#cp-carte-etat"), suite: await txt("#cp-carte-suivant") });
    await p.click("#cp-carte-suivant"); await p.waitForTimeout(150);
  }
  verifier("Capitales, carte, série : la capitale est demandée (pas le pays), sans indice; toucher son pays compte (2 de suite)",
    sansIndice && vus.every((v, k) => v.nom && v.question !== v.nom && v.verdict === "Bien vu !" && v.etat === `Touchez son pays · série : ${k + 1}` && v.suite === "Capitale suivante"), vus);
  const cible = await paysDemande(), ailleurs = cible === "Australie" ? "Brésil" : "Australie";
  await epingler(ailleurs);
  const rate = { verdict: await txt("#cp-carte-verdict"), bonne: await txt("#cp-carte-bonne"), note: await txt("#cp-carte-note"), suite: await txt("#cp-carte-suivant"),
    or: await p.evaluate(n => { const t = document.querySelector(`.cp-terre[data-pays="${CSS.escape(n)}"]`); return !t || t.classList.contains("cp-or"); }, cible) };
  verifier("Capitales, carte, série : un autre pays arrête la série, montre le bon pays en or et nomme celui touché",
    rate.verdict === "Raté" && rate.bonne.startsWith(`Le bon pays, en or : ${cible} (capitale : `) && rate.note === `Votre épingle est tombée sur : ${ailleurs}.` && rate.suite === "Voir le résultat" && rate.or, { cible, rate });
  await p.click("#cp-carte-suivant"); await p.waitForTimeout(200);
  const fin = { titre: await txt("#cp-carte-fin-titre"), score: await txt("#cp-carte-fin-score"), record: await txt("#cp-carte-fin-record"), manque: await txt("#cp-carte-manches") };
  await p.click("#cp-carte-accueil"); await p.waitForTimeout(150);
  fin.reglages = await txt("#cp-reglage-record");
  verifier("Capitales, carte, série : fin de la série, 2 pays de suite, record gardé et affiché sur l'écran de réglages",
    fin.titre === "Fin de la série" && fin.score === "2 pays de suite" && fin.record === "Nouveau record !" && fin.manque.startsWith("La capitale manquée") && fin.manque.includes(`(${cible})`) && fin.reglages === "Records · série : 2 pays de suite", fin);

  await carte("libre"); await p.waitForTimeout(600);
  const centre = await p.$eval("#cp-svg", e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 3]; });
  let revele = null;
  for (let k = 0; k < 11; k++) {
    if (k < 4) await p.click("#cp-indice-pays");
    await p.mouse.click(centre[0], centre[1]); await p.click("#cp-carte-valider"); await p.waitForTimeout(60);
    if (k === 0) {   // juste après : le trait part de l'épingle ; ensuite, il touche la capitale, qui apparaît
      const etape = () => p.evaluate(() => { const t = document.querySelector("#cp-calque .cp-trait"), c = document.querySelector("#cp-calque .cp-capitale");
        return { verdict: document.querySelector("#cp-carte-verdict").textContent, bonne: document.querySelector("#cp-carte-bonne").textContent,
          arrive: !!t && !!c && Math.hypot(t.x2.baseVal.value - c.cx.baseVal.value, t.y2.baseVal.value - c.cy.baseVal.value) < 0.01,
          cache: !!c && c.classList.contains("cp-cache"), apparait: !!c && c.classList.contains("cp-apparait") }; });
      revele = { avant: await etape() }; await p.waitForTimeout(900); revele.apres = await etape();
    }
    if (k < 10) { await p.click("#cp-carte-suivant"); await p.waitForTimeout(60); }
  }
  const motAttendu = d => d <= 50 ? "Dans le mille" : d <= 300 ? "Tout près" : d <= 1000 ? "Proche" : "Loin";
  const kmVu = Number((/est à ([\d\s\u202f\u00a0]+) km/.exec(revele.apres.bonne) || [, ""])[1].replace(/\D/g, ""));
  verifier("Capitales, carte : un mot selon la distance (Dans le mille, Tout près, Proche, Loin) avec les points ; le trait file de l'épingle à la capitale, qui apparaît au bout",
    revele.apres.verdict === `${motAttendu(kmVu)} · ${(/· (.*)$/.exec(revele.apres.verdict) || [])[1]}` && /^(Dans le mille|Tout près|Proche|Loin) · [\d\s\u202f\u00a0]+ points$/.test(revele.apres.verdict)
    && !revele.avant.arrive && revele.avant.cache && revele.apres.arrive && !revele.apres.cache && revele.apres.apparait, { kmVu, revele });
  const pr = { etat: await txt("#cp-carte-etat"), suite: await txt("#cp-carte-suivant"), indice: await p.$eval("#cp-indice-pays", b => b.disabled ? "désactivé" : b.textContent.trim()) };
  await p.click("#cp-carte-suivant"); await p.waitForTimeout(100);
  pr.indice12 = await p.$eval("#cp-indice-pays", b => b.disabled ? "désactivé" : b.textContent.trim());
  await p.click("#cp-carte-terminer"); await p.waitForTimeout(150);
  Object.assign(pr, { titre: await txt("#cp-carte-fin-titre"), score: await txt("#cp-carte-fin-score"), record: await txt("#cp-carte-fin-record") });
  verifier("Capitales, carte, pratique : au-delà de 10 capitales, indices illimités, sans record",
    /^Pratique libre · 11 épingles · moyenne [\d\s]+ points$/.test(pr.etat) && pr.suite === "Capitale suivante" && pr.indice12 === "Nom du pays"
    && pr.titre === "Pratique terminée" && /^11 épingles · [\d\s]+ points en moyenne$/.test(pr.score) && pr.record === "", pr);
  await p.click("#cp-carte-accueil"); await p.waitForTimeout(200);
  await p.selectOption("#cp-continent", "__difficiles");
  await carte("libre"); await p.waitForTimeout(600);
  const difCarte = [];
  for (let k = 0; k < 4; k++) {
    difCarte.push(await paysDemande());
    await p.mouse.click(centre[0], centre[1]); await p.click("#cp-carte-valider"); await p.waitForTimeout(60);
    await p.click("#cp-carte-suivant"); await p.waitForTimeout(60);
  }
  await p.click("#cp-carte-terminer"); await p.waitForTimeout(150);
  verifier("Capitales, carte : avec « Les 50 plus difficiles », seulement les capitales de ces pays",
    difCarte.length === 4 && difCarte.every(n => DIFFICILES.has(n)), difCarte);
  verifier("Capitales, carte : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}
/* Douleur : non-opioïdes et co-analgésiques favorables (O ou OO) à chaque type de douleur coché, classés comme pour les antidépresseurs
   (RAMQ en dernier départage); opioïdes à part; co-analgésie selon le traitement en cours. */
async function douleur(nav) {
  const D = donneesDOU(), ligne = id => D.lignes.find(l => l.id === id), TYPES = D.types.map(t => t.id);
  const coteDe = (id, m) => ((ligne(id).c[m] || {}).cote || "");
  const fav = (id, m) => ["O", "OO"].includes(coteDe(id, m));
  const ordre = D.molecules.map(m => m.id);
  const attendu = ids => {
    const ty = ids.filter(id => TYPES.includes(id)), enCours = Object.keys(D.enCours).filter(id => ids.includes(id)).flatMap(id => D.enCours[id].ids);
    const fond = D.molecules.filter(m => m.section === "principal" && !enCours.includes(m.id)).map(m => {
      let pts = 0, nX = 0, nOO = 0, xx = false;
      for (const id of ids) { const c = ligne(id).c[m.id] || {}; if (!c.cote) continue; if (c.cote === "XX") xx = true; else { const f = fine(c); pts += f; nX += f < 0; nOO += f >= 2; } }
      return { id: m.id, dci: m.dci, pts, nX, nOO, xx, ramq: m.ramq }; }).filter(r => !r.xx);
    let r = fond.filter(x => ty.every(t => fav(t, x.id)));
    if (!r.length) r = fond.filter(x => ty.some(t => fav(t, x.id)));
    return r.sort((a, b) => b.pts - a.pts || a.nX - b.nX || b.nOO - a.nOO || b.ramq - a.ramq || ordre.indexOf(a.id) - ordre.indexOf(b.id));
  };
  const { ctx, p, erreurs } = await ouvrir(nav, "/douleur/choix/", { largeur: 390 });
  const etat = () => p.evaluate(() => ({
    top: [...document.querySelectorAll("#sortie > .carte")].map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent,
      poso: a.querySelectorAll(".poso dt").length, pdf: a.querySelector("a.fiche").getAttribute("href"), ajust: a.querySelectorAll(".ajust li").length, info: a.querySelector(".info").textContent })),
    opioides: [...document.querySelectorAll(".section-r .carte h3")].map(h => h.firstChild.textContent.trim()), introOpi: (document.querySelector(".section-r .intro-r") || {}).textContent || "",
    ecartees: [...document.querySelectorAll(".ecartees li b")].flatMap(b => b.textContent.split(", ")), vide: !!document.querySelector("#sortie .vide"),
    co: [...document.querySelectorAll(".bilan-essais")].map(s => s.textContent).join(" "),
    retenues: (document.querySelector(".retenues") || {}).textContent || "", deborde: document.documentElement.scrollWidth > innerWidth + 1 }));
  const cocher = async ids => { await p.click("button[type=reset]"); await p.waitForTimeout(50); for (const id of ids) await p.check(`input[value="${id}"]`); await p.waitForTimeout(150); return etat(); };
  const AINS = ["Ibuprofène", "Naproxène", "Célécoxib", "Diclofénac topique"], FORTS = ["Tapentadol", "Morphine", "Hydromorphone", "Oxycodone", "Buprénorphine transdermique"];
  let e = await etat();
  verifier("Douleur, outil : au départ, rien n'est classé", e.vide && e.top.length === 0, e);
  e = await cocher(["rein", "plus65"]);
  verifier("Douleur, outil : sans type de douleur coché, rien n'est classé", e.vide && e.top.length === 0, e);
  for (const ids of [["dentaire"], ["arthrose", "plus65", "gi"], ["neuro", "rein", "depression"], ["lomb_chron", "ramq", "anticoag"], ["aigue_msk", "lomb_aigue", "asthme"]]) {
    e = await cocher(ids);
    const att = attendu(ids);
    verifier(`Douleur, outil (${ids.join(", ")}) : le top 5 suit les cotes du tableau, parmi les non-opioïdes et co-analgésiques favorables à chaque type coché`,
      e.top.length === Math.min(5, att.length) && e.top.map(x => x.dci).join() === att.slice(0, 5).map(x => x.dci).join(), { page: e.top.map(x => x.dci + " " + x.pts), attendu: att.slice(0, 5).map(x => x.dci + " " + x.pts) });
    const xx = D.molecules.filter(m => ids.some(id => coteDe(id, m.id) === "XX")).map(m => m.dci);
    verifier(`Douleur, outil (${ids.join(", ")}) : chaque molécule cotée XX est écartée`, xx.every(n => e.ecartees.includes(n)) && !e.top.some(x => xx.includes(x.dci)) && !e.opioides.some(n => xx.includes(n)), { xx, ecartees: e.ecartees });
    verifier(`Douleur, outil (${ids.join(", ")}) : chaque fiche a sa posologie, son statut RAMQ, son rang par type de douleur et le lien vers sa page du guide; co-analgésie rappelée`,
      e.top.every(x => x.poso === 4 && /guide-douleur-2026\.pdf#page=\d+$/.test(x.pdf) && /intention/.test(x.info) && /RAMQ : (non )?inscrit/.test(x.info))
      && ids.filter(id => TYPES.includes(id)).every(t => sansNoms(e.co).includes(sansNoms(D.coanalgesie[t]))) && !e.deborde, e.top);
  }
  e = await cocher(["dentaire"]);
  verifier("Douleur, outil : douleur dentaire → ibuprofène et naproxène en tête, association avec l'acétaminophène rappelée, opioïdes à part (codéine non proposée en tête)",
    e.top.slice(0, 2).map(x => x.dci).sort().join() === "Ibuprofène,Naproxène" && /acétaminophène 500 mg/.test(e.co) && !e.top.some(x => FORTS.includes(x.dci)) && e.opioides[0] !== "Codéine (± acétaminophène)", e);
  e = await cocher(["lomb_aigue", "co_ains"]);
  verifier("Douleur, outil : déjà sous AINS oral → aucun 2e AINS (y compris topique), tous écartés", AINS.every(n => e.ecartees.includes(n)) && !e.top.some(x => AINS.includes(x.dci)), e);
  e = await cocher(["arthrose", "co_acet"]);
  verifier("Douleur, outil : déjà sous acétaminophène → retiré du classement, message « le poursuivre » et AINS proposés en ajout",
    !e.top.some(x => x.dci === "Acétaminophène") && /Acétaminophène déjà en cours/.test(e.co) && e.top.some(x => x.dci === "Ibuprofène"), e);
  e = await cocher(["neuro", "co_opioide"]);
  verifier("Douleur, outil : déjà sous opioïde → avertissement contre un 2e opioïde; gabapentinoïdes défavorisés (X)",
    /déjà sous opioïde/.test(e.introOpi) && e.top.filter(x => ["Gabapentine", "Prégabaline"].includes(x.dci)).every(x => /^\+?[0-9]/.test(x.pts) && parseInt(x.pts) <= 0), e);
  e = await cocher(["fibro"]);
  verifier("Douleur, outil : fibromyalgie → opioïdes forts écartés (recommandation forte contre)", FORTS.every(n => e.ecartees.includes(n)), e.ecartees);
  e = await cocher(["aigue_msk"]);
  verifier("Douleur, outil : blessure musculosquelettique aiguë → opioïdes « non recommandés »; buprénorphine transdermique écartée",
    /Non recommandés pour blessure musculosquelettique aiguë/.test(e.introOpi) && e.ecartees.includes("Buprénorphine transdermique"), e.introOpi);
  e = await cocher(["lomb_chron", "epilepsie"]);
  verifier("Douleur, outil : épilepsie → tous les opioïdes écartés (contre-indiqués selon les monographies)", D.molecules.filter(m => m.section === "opi").every(m => e.ecartees.includes(m.dci)) && e.opioides.length === 0, e);
  e = await cocher(["arthrose", "plus65"]);
  verifier("Douleur, outil : personne âgée → ajustements affichés; amitriptyline, nortriptyline et cyclobenzaprine écartées",
    e.top.every(x => x.ajust >= 1) && ["Amitriptyline", "Nortriptyline", "Cyclobenzaprine"].every(n => e.ecartees.includes(n)), e);
  e = await cocher(["neuro", "rein"]);
  verifier("Douleur, précisions : insuffisance rénale non précisée → duloxétine écartée (DFGe < 30)", e.ecartees.includes("Duloxétine"), e.ecartees);
  await p.check('input[name="q-rein"][value="moderee"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Douleur, précisions : DFGe 30 à 59 → duloxétine gardée; note d'ajustement rénal sur les fiches",
    !e.ecartees.includes("Duloxétine") && e.top.some(x => x.dci === "Duloxétine") && e.top.every(x => x.ajust >= 1), e);
  e = await cocher(["lomb_chron", "tus"]);
  verifier("Douleur, précisions : trouble lié aux substances non précisé → tous les opioïdes écartés", D.molecules.filter(m => m.section === "opi").every(m => e.ecartees.includes(m.dci)), e.ecartees);
  await p.check('input[name="q-tus"][value="remission"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Douleur, précisions : trouble en rémission → opioïdes non écartés mais pénalisés (−3)", !e.ecartees.includes("Tramadol (± acétaminophène)") && e.opioides.length > 0, e);
  e = await cocher(["arthrose"]);
  const sansRamq = e.top.map(x => x.dci);
  e = await cocher(["arthrose", "ramq"]);
  const avecRamq = e.top.map(x => x.dci);
  verifier("Douleur, outil : à cote égale, la molécule inscrite à la RAMQ passe devant; « coût couvert par la RAMQ » fait reculer le diclofénac topique (non inscrit) derrière la duloxétine",
    sansRamq.indexOf("Diclofénac topique") === 3 && sansRamq.indexOf("Célécoxib") === 2 && avecRamq.indexOf("Diclofénac topique") > avecRamq.indexOf("Duloxétine"), { sansRamq, avecRamq });

  const essai = async (mol, issue, { adequat = true, effets = [] } = {}) => {
    await p.click("#ajouter-essai"); const b = p.locator(".essai").last();
    await b.locator("select").selectOption(mol); await b.locator(`.e-issue input[value="${issue}"]`).check();
    if (!adequat) await b.locator(".e-adequat").uncheck();
    for (const x of effets) await b.locator(`.e-effet[value="${x}"]`).check();
    await p.waitForTimeout(100);
    return etat();
  };
  e = await cocher(["neuro"]); e = await essai("prega", "partielle");
  verifier("Douleur, essais antérieurs : réponse partielle à la prégabaline → ligne d'association (co-analgésie neuropathique) appliquée",
    /réponse partielle à prégabaline/.test(e.co) && /réponse partielle à un premier agent \(association\) \(d'après les essais\)/.test(e.retenues), e);
  e = await essai("ibu", "effets", { effets: ["digestif"] });
  verifier("Douleur, essais antérieurs : saignement digestif sous ibuprofène → ibuprofène écarté et ligne « ulcère ou saignement digestif » appliquée",
    e.ecartees.includes("Ibuprofène") && /saignement digestif \(d'après les essais\)/.test(e.retenues), e);
  e = await cocher([]);
  verifier("Douleur, essais antérieurs : « Tout décocher » retire aussi les essais", e.vide && await p.locator(".essai").count() === 0);
  e = await cocher(["dentaire"]); e = await essai("napro", "bonne");
  verifier("Douleur, essais antérieurs : bonne réponse antérieure → +2 points", e.top[0].dci === "Naproxène" && e.top[0].pts === "+4 points", e.top);
  e = await essai("ibu", "inefficace", { adequat: false });
  verifier("Douleur, essais antérieurs : essai trop court ou à dose insuffisante → pas un échec", !e.ecartees.includes("Ibuprofène") && /non concluant/.test(e.co), e);
  verifier("Douleur, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Insomnie : médicaments favorables (O ou OO) à chaque type d'insomnie coché, classés comme pour la douleur (RAMQ en dernier départage);
   médicaments hors indication à part, seulement si une caractéristique cochée les favorise (comorbidité qu'ils traitent aussi). */
async function insomnie(nav) {
  const D = donneesINS(), ligne = id => D.lignes.find(l => l.id === id), TYPES = D.types.map(t => t.id);
  const coteDe = (id, m) => ((ligne(id).c[m] || {}).cote || "");
  const fav = (id, m) => ["O", "OO"].includes(coteDe(id, m));
  const ordre = D.molecules.map(m => m.id);
  const attendu = ids => {
    const ty = ids.filter(id => TYPES.includes(id));
    const fond = D.molecules.filter(m => m.section === "principal").map(m => {
      let pts = 0, nX = 0, nOO = 0, xx = false;
      for (const id of ids) { const c = ligne(id).c[m.id] || {}; if (!c.cote) continue; if (c.cote === "XX") xx = true; else { const f = fine(c); pts += f; nX += f < 0; nOO += f >= 2; } }
      return { id: m.id, dci: m.dci, pts, nX, nOO, xx, ramq: m.ramq }; }).filter(r => !r.xx);
    let r = fond.filter(x => ty.every(t => fav(t, x.id)));
    if (!r.length) r = fond.filter(x => ty.some(t => fav(t, x.id)));
    return r.sort((a, b) => b.pts - a.pts || a.nX - b.nX || b.nOO - a.nOO || b.ramq - a.ramq || ordre.indexOf(a.id) - ordre.indexOf(b.id));
  };
  const { ctx, p, erreurs } = await ouvrir(nav, "/insomnie/choix/", { largeur: 390 });
  const etat = () => p.evaluate(() => ({
    top: [...document.querySelectorAll("#sortie > .carte")].map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent,
      poso: a.querySelectorAll(".poso dt").length, pdf: a.querySelector("a.fiche").getAttribute("href"), ajust: a.querySelectorAll(".ajust li").length,
      info: a.querySelector(".info").textContent, place: /Place dans le traitement : .{10}/.test(a.textContent) })),
    cible: [...document.querySelectorAll(".section-r .carte")].map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent })),
    ecartees: [...document.querySelectorAll(".ecartees li b")].flatMap(b => b.textContent.split(", ")), vide: !!document.querySelector("#sortie .vide"),
    rappels: [...document.querySelectorAll(".bilan-essais")].map(s => s.textContent).join(" "), texte: document.getElementById("sortie").textContent,
    retenues: (document.querySelector(".retenues") || {}).textContent || "", deborde: document.documentElement.scrollWidth > innerWidth + 1 }));
  const cocher = async ids => { await p.click("button[type=reset]"); await p.waitForTimeout(50); for (const id of ids) await p.check(`input[value="${id}"]`); await p.waitForTimeout(150); return etat(); };
  const ec = (e, n) => (", " + e.ecartees.join(", ") + ",").includes(", " + n + ",");   // « Diphenhydramine, doxylamine » contient une virgule
  const Z = ["Zopiclone", "Eszopiclone", "Zolpidem"], BZD = ["Témazépam", "Lorazépam", "Oxazépam"], HORS = ["Trazodone", "Mirtazapine", "Quétiapine", "Gabapentine"];
  let e = await etat();
  verifier("Insomnie, outil : au départ, rien n'est classé", e.vide && e.top.length === 0, e);
  e = await cocher(["plus65", "foie"]);
  verifier("Insomnie, outil : sans type d'insomnie coché, rien n'est classé", e.vide && e.top.length === 0, e);
  for (const ids of [["endormissement"], ["maintien", "plus65"], ["endormissement", "maintien", "long"], ["maintien", "ramq", "apnee"], ["circadien"], ["endormissement", "circadien", "chutes"]]) {
    e = await cocher(ids);
    const att = attendu(ids);
    verifier(`Insomnie, outil (${ids.join(", ")}) : le top 5 suit les cotes du tableau, parmi les médicaments favorables à chaque type coché`,
      e.top.length === Math.min(5, att.length) && e.top.map(x => x.dci).join() === att.slice(0, 5).map(x => x.dci).join(), { page: e.top.map(x => x.dci + " " + x.pts), attendu: att.slice(0, 5).map(x => x.dci + " " + x.pts) });
    const xx = D.molecules.filter(m => m.section === "principal" && ids.some(id => coteDe(id, m.id) === "XX")).map(m => m.dci);
    verifier(`Insomnie, outil (${ids.join(", ")}) : chaque molécule cotée XX est écartée`, xx.every(n => ec(e, n)) && !e.top.some(x => xx.includes(x.dci)), { xx, ecartees: e.ecartees });
    verifier(`Insomnie, outil (${ids.join(", ")}) : chaque fiche a sa posologie, son statut RAMQ, sa place par type d'insomnie et dans le traitement, et le lien vers sa page du guide; TCC-I rappelée`,
      e.top.every(x => x.poso === 4 && /guide-insomnie-2026\.pdf#page=\d+$/.test(x.pdf) && /choix|non retenu|non recommandé/.test(x.info) && /RAMQ : (non )?inscrit/.test(x.info) && x.place)
      && /TCC-I/.test(e.rappels) && !e.deborde, e.top);
  }
  e = await cocher(["maintien"]);
  verifier("Insomnie, outil : insomnie de maintien → lemborexant, daridorexant, doxépine et eszopiclone (OO) en tête; à cote égale, le témazépam (inscrit à la RAMQ) passe devant la zopiclone",
    e.top.slice(0, 4).map(x => x.dci).join() === "Lemborexant,Daridorexant,Doxépine (faible dose),Eszopiclone" && e.top[4].dci === "Témazépam", e.top);
  verifier("Insomnie, outil : sans comorbidité, aucun médicament hors indication n'est proposé (message explicatif)",
    e.cible.length === 0 && /ne sont proposées que si une comorbidité/.test(e.texte) && !HORS.some(n => ec(e, n)), e);
  e = await cocher(["maintien", "depression"]);
  verifier("Insomnie, outil : dépression → mirtazapine (+3, indication canadienne) puis trazodone proposées à part, hors indication",
    e.cible.map(x => x.dci).join() === "Mirtazapine,Trazodone" && e.cible[0].pts === "+3 points" && !e.top.some(x => HORS.includes(x.dci)), e.cible);
  e = await cocher(["endormissement", "sjsr"]);
  verifier("Insomnie, outil : jambes sans repos → gabapentine proposée à part; diphenhydramine non classée", e.cible.map(x => x.dci).join() === "Gabapentine" && !e.top.some(x => /Diphenhydramine/.test(x.dci)), e);
  e = await cocher(["endormissement", "maintien", "long"]);
  verifier("Insomnie, outil : traitement de plus de 4 semaines → lemborexant et daridorexant en tête, rappel des données à 12 mois",
    e.top.slice(0, 2).map(x => x.dci).join() === "Lemborexant,Daridorexant" && /12 mois/.test(e.rappels), e.top);
  e = await cocher(["circadien"]);
  verifier("Insomnie, outil : retard de phase → mélatonine seule classée", e.top.map(x => x.dci).join() === "Mélatonine", e.top);
  e = await cocher(["maintien", "plus65"]);
  verifier("Insomnie, outil : 65 ans et plus → antihistaminiques écartés (Beers), ajustements affichés, rappel des critères de Beers",
    ec(e, "Diphenhydramine, doxylamine") && e.top.every(x => x.ajust >= 1) && /Beers 2023/.test(e.rappels) && e.top[0].pts === "+4 points", e);
  e = await cocher(["endormissement", "apnee"]);
  verifier("Insomnie, précisions : apnée non précisée → hypnotiques Z et témazépam écartés", [...Z, "Témazépam"].every(n => ec(e, n)), e.ecartees);
  await p.check('input[name="q-apnee"][value="traitee"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Insomnie, précisions : apnée légère ou traitée → hypnotiques Z gardés (pénalisés), témazépam toujours écarté",
    !Z.some(n => ec(e, n)) && ec(e, "Témazépam") && e.top.some(x => Z.includes(x.dci)), e);
  e = await cocher(["endormissement", "cyp3a4"]);
  verifier("Insomnie, précisions : inhibiteur du CYP3A4 non précisé (puissant) → lemborexant et daridorexant écartés", ["Lemborexant", "Daridorexant"].every(n => ec(e, n)), e.ecartees);
  await p.check('input[name="q-cyp3a4"][value="modere"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Insomnie, précisions : inhibiteur modéré → daridorexant gardé (25 mg), lemborexant écarté",
    !ec(e, "Daridorexant") && ec(e, "Lemborexant") && e.top.some(x => x.dci === "Daridorexant" && x.ajust >= 1), e);
  await p.check('input[name="q-cyp3a4"][value="faible"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Insomnie, précisions : inhibiteur faible → lemborexant gardé (−1, au plus 5 mg), classé derrière le daridorexant", !ec(e, "Lemborexant") && e.top[0].dci === "Daridorexant" && /Lemborexant — \+1 point/.test(e.texte), e.top);
  e = await cocher(["maintien", "sevrage"]);
  verifier("Insomnie, outil : sevrage souhaité → rappel de la diminution graduelle (Pottie 2018); hypnotiques Z et benzodiazépines reculent derrière les ADRO",
    /Pottie 2018/.test(e.rappels) && e.top.slice(0, 2).map(x => x.dci).join() === "Lemborexant,Daridorexant", e.top);

  const essai = async (mol, issue, { adequat = true, effets = [] } = {}) => {
    await p.click("#ajouter-essai"); const b = p.locator(".essai").last();
    await b.locator("select").selectOption(mol); await b.locator(`.e-issue input[value="${issue}"]`).check();
    if (!adequat) await b.locator(".e-adequat").uncheck();
    for (const x of effets) await b.locator(`.e-effet[value="${x}"]`).check();
    await p.waitForTimeout(100);
    return etat();
  };
  e = await cocher(["endormissement"]); e = await essai("zopi", "effets", { effets: ["lendemain"] });
  verifier("Insomnie, essais antérieurs : somnolence le lendemain sous zopiclone → zopiclone écartée et ligne « pleine vigilance tôt le matin » appliquée",
    ec(e, "Zopiclone") && /somnolence le lendemain\) \(d'après les essais\)/.test(e.retenues), e);
  e = await cocher([]);
  verifier("Insomnie, essais antérieurs : « Tout décocher » retire aussi les essais", e.vide && await p.locator(".essai").count() === 0);
  e = await cocher(["endormissement"]); e = await essai("zolp", "bonne");
  verifier("Insomnie, essais antérieurs : bonne réponse antérieure → +2 points", e.top[0].dci === "Zolpidem" && e.top[0].pts === "+4 points", e.top);
  e = await essai("lembo", "inefficace", { adequat: false });
  verifier("Insomnie, essais antérieurs : essai mal conduit (dose, durée ou moment) → pas un échec", !ec(e, "Lemborexant") && /non concluant/.test(e.texte), e);
  verifier("Insomnie, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Contraception : méthodes classées selon les cotes du tableau (critères d'admissibilité médicale et monographies canadiennes); à
   pointage égal, la plus efficace en usage courant, puis la couverture RAMQ. Une seule place pour les pilules combinées (la mieux
   classée entre elles; à pointage égal, le lévonorgestrel ou le norgestimate), comparées entre elles dans une section à part. */
async function contraception(nav) {
  const D = donneesCON(), ligne = id => D.lignes.find(l => l.id === id);
  const coteDe = (id, m) => ((ligne(id).c[m] || {}).cote || "");
  const ordre = D.molecules.map(m => m.id);
  const attendu = ids => {
    const v = D.molecules.map(m => {
      let pts = 0, nX = 0, nOO = 0, xx = false;
      for (const id of ids) { const c = ligne(id).c[m.id] || {}; if (!c.cote) continue; if (c.cote === "XX") xx = true; else { const f = fine(c); pts += f; nX += f < 0; nOO += f >= 2; } }
      return { id: m.id, dci: m.dci, pts, nX, nOO, xx, ramq: m.ramq, eff: m.efficacite.rang, tev: m.tev, coc: m.bloc === "coc" }; }).filter(r => !r.xx);
    const cocs = v.filter(r => r.coc).sort((a, b) => b.pts - a.pts || a.nX - b.nX || a.tev - b.tev || b.nOO - a.nOO || ordre.indexOf(a.id) - ordre.indexOf(b.id));
    const met = v.filter(r => !r.coc || r === cocs[0])
      .sort((a, b) => b.pts - a.pts || a.nX - b.nX || a.eff - b.eff || b.nOO - a.nOO || b.ramq - a.ramq || ordre.indexOf(a.id) - ordre.indexOf(b.id));
    return { top: met.slice(0, 5), cocs };
  };
  const { ctx, p, erreurs } = await ouvrir(nav, "/contraception/choix/", { largeur: 390 });
  const etat = () => p.evaluate(() => {
    const pil = document.getElementById("pilule");
    return {
      top: [...document.querySelectorAll("#sortie > .carte")].map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent,
        dl: a.querySelectorAll(".poso dt").length, pdf: a.querySelector("a.fiche").getAttribute("href"), info: a.querySelector(".info").textContent,
        place: /Place : .{10}/.test(a.textContent), represente: /Représente les pilules combinées/.test(a.textContent), ajust: a.querySelectorAll(".ajust li").length })),
      pilules: pil ? [...pil.querySelectorAll("ol li > b")].map(b => b.textContent) : [], ouverte: pil ? pil.tagName === "SECTION" : null,
      schema: pil ? (pil.querySelector(".exaequo b") || {}).textContent || "" : "",
      ecartees: [...document.querySelectorAll(".ecartees li b")].flatMap(b => b.textContent.split(", ")),
      rappels: [...document.querySelectorAll(".bilan-essais")].map(s => s.textContent).join(" "), texte: document.getElementById("sortie").textContent,
      retenues: (document.querySelector(".retenues") || {}).textContent || "", deborde: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const cocher = async ids => { await p.click("button[type=reset]"); await p.waitForTimeout(50); for (const id of ids) await p.check(`input[value="${id}"]`); await p.waitForTimeout(150); return etat(); };
  const preciser = async (id, v) => { await p.check(`input[name="q-${id}"][value="${v}"]`); await p.waitForTimeout(120); return etat(); };
  const nom = id => D.molecules.find(m => m.id === id).dci;
  const COMBINES = D.molecules.filter(m => m.bloc === "coc" || m.bloc === "nono").map(m => m.dci);
  let e = await etat();
  const a0 = attendu([]);
  verifier("Contraception, outil : sans case cochée, classement de départ selon l'efficacité (DIU-LNG, implant, DIU au cuivre, injection); pilules combinées repliées",
    e.top.map(x => x.dci).join() === a0.top.map(x => x.dci).join() && e.top.map(x => x.dci).join() === ["lng52", "lng195", "implant", "cuivre", "dmpa"].map(nom).join()
    && /Classement de départ/.test(e.retenues) && e.ouverte === false && e.pilules.length === 7 && e.pilules[0] === nom("lng20") && /ITS/.test(e.rappels), e);
  for (const ids of [["acne", "regles"], ["tabac"], ["tev", "menorragie"], ["sanshormone", "ramq"], ["pasdiu", "longue", "imc30"], ["migraine", "plus40"],
    ["inducteur", "dysmenorrhee"], ["allaite", "irreg", "poids"], ["spm", "potassium", "tevfam"]]) {
    e = await cocher(ids);
    const att = attendu(ids);
    verifier(`Contraception, outil (${ids.join(", ")}) : le top 5 suit les cotes du tableau, avec une seule pilule combinée`,
      e.top.map(x => x.dci).join() === att.top.map(x => x.dci).join() && e.top.filter(x => D.molecules.find(m => m.dci === x.dci).bloc === "coc").length <= 1,
      { page: e.top.map(x => x.dci + " " + x.pts), attendu: att.top.map(x => x.dci + " " + x.pts) });
    verifier(`Contraception, outil (${ids.join(", ")}) : les pilules combinées admissibles sont classées entre elles`,
      e.pilules.join() === att.cocs.map(x => x.dci).join(), { page: e.pilules, attendu: att.cocs.map(x => x.dci) });
    const xx = D.molecules.filter(m => ids.some(id => coteDe(id, m.id) === "XX")).map(m => m.dci);
    verifier(`Contraception, outil (${ids.join(", ")}) : chaque méthode cotée XX est écartée`, xx.every(n => e.ecartees.includes(n)) && !e.top.some(x => xx.includes(x.dci)), { xx, ecartees: e.ecartees });
    verifier(`Contraception, outil (${ids.join(", ")}) : chaque fiche a son efficacité, sa durée, ses saignements, la fertilité, sa place, son statut RAMQ et le lien vers sa page du guide`,
      e.top.every(x => x.dl === 4 && /guide-contraception-2026\.pdf#page=\d+$/.test(x.pdf) && /de grossesses la 1re année/.test(x.info) && /RAMQ : (inscrit|non remboursé)/.test(x.info) && x.place)
      && !e.deborde, e.top);
  }
  e = await cocher(["acne", "regles"]);
  verifier("Contraception, outil : acné et règles moins fréquentes → lévonorgestrel / EE 20 en tête, représentant des pilules combinées; section des pilules ouverte, schéma continu conseillé",
    e.top[0].dci === nom("lng20") && e.top[0].represente && e.ouverte === true && /Schéma prolongé ou continu conseillé/.test(e.schema), e);
  e = await cocher(["sanshormone"]);
  verifier("Contraception, outil : préfère une méthode sans hormone → DIU au cuivre en tête, non remboursé par la RAMQ", e.top[0].dci === nom("cuivre") && /non remboursé/.test(e.top[0].info), e.top);
  e = await cocher(["tabac"]);
  verifier("Contraception, précisions : tabac non précisé (35 ans ou plus, 15 cigarettes ou plus) → méthodes combinées et injection écartées, aucune pilule combinée",
    COMBINES.every(n => e.ecartees.includes(n)) && e.ecartees.includes(nom("dmpa")) && e.pilules.length === 0 && /Aucune pilule combinée ne convient/.test(e.texte), e);
  e = await preciser("tabac", "faible");
  verifier("Contraception, précisions : 35 ans ou plus, moins de 15 cigarettes → Alesse, Min-Ovral et Nextstellis gardés (−3); les autres restent contre-indiqués par leur monographie",
    e.pilules.slice().sort().join() === ["lng20", "lng30", "e4"].map(nom).sort().join() && ["dsg", "drsp30", "drsp20", "ngm", "timbre", "anneau"].every(i => e.ecartees.includes(nom(i))), e);
  e = await preciser("tabac", "jeune");
  verifier("Contraception, précisions : moins de 35 ans → toutes les méthodes combinées et l'injection gardées", !COMBINES.some(n => e.ecartees.includes(n)) && e.pilules.length === 7 && !e.ecartees.includes(nom("dmpa")), e);
  e = await cocher(["migraine"]);
  verifier("Contraception, précisions : migraine non précisée (avec aura) → méthodes combinées et injection écartées", COMBINES.every(n => e.ecartees.includes(n)) && e.ecartees.includes(nom("dmpa")), e.ecartees);
  e = await preciser("migraine", "sansaura");
  verifier("Contraception, précisions : migraine sans aura → méthodes combinées gardées (−1), schéma continu conseillé", e.pilules.length === 7 && /continu conseillé/.test(e.schema) && /migraine sans aura/.test(e.texte), e);
  e = await cocher(["pp"]);
  verifier("Contraception, outil : accouchement il y a moins de 6 semaines (non précisé : moins de 21 jours) → méthodes combinées écartées; rappel du post-partum",
    COMBINES.every(n => e.ecartees.includes(n)) && /Post-partum : implant/.test(e.rappels), e);
  e = await cocher(["tev"]);
  verifier("Contraception, outil : antécédent de TEV → implant et injection écartés (monographies canadiennes), DIU au cuivre en tête",
    ["implant", "dmpa"].every(i => e.ecartees.includes(nom(i))) && e.top[0].dci === nom("cuivre"), e);
  e = await cocher(["efficacite"]);
  verifier("Contraception, outil : efficacité la plus élevée → les quatre méthodes de longue durée en tête; rappel du médicament tératogène",
    e.top.slice(0, 4).every(x => ["cuivre", "lng52", "lng195", "implant"].map(nom).includes(x.dci)) && /tératogène/.test(e.rappels), e.top);

  const essai = async (mol, issue, effets = []) => {
    await p.click("#ajouter-essai"); const b = p.locator(".essai").last();
    await b.locator("select").selectOption(mol); await b.locator(`.e-issue input[value="${issue}"]`).check();
    for (const x of effets) await b.locator(`.e-effet[value="${x}"]`).check();
    await p.waitForTimeout(100);
    return etat();
  };
  e = await cocher([]); e = await essai("lng20", "effets", ["saignements"]);
  verifier("Contraception, essais : saignements sous Alesse → écartée, ligne « saignements irréguliers » appliquée, conseil de passer à 30 µg",
    e.ecartees.includes(nom("lng20")) && /imprévisibles \(d'après les essais\)/.test(e.retenues) && /moins fréquents avec 30 µg/.test(e.rappels) && e.pilules[0] === nom("lng30"), e);
  e = await cocher([]);
  verifier("Contraception, essais : « Tout décocher » retire aussi les méthodes essayées", /Classement de départ/.test(e.retenues) && await p.locator(".essai").count() === 0);
  e = await essai("implant", "bonne");
  verifier("Contraception, essais : bonne expérience → +2 points, en tête", e.top[0].dci === nom("implant") && e.top[0].pts === "+2 points", e.top);
  e = await cocher([]); e = await essai("lng30", "oublis");
  verifier("Contraception, essais : oublis ou grossesse sous la pilule → ligne « oublie souvent ses comprimés » appliquée", /chaque jour \(d'après les essais\)/.test(e.retenues), e.retenues);
  verifier("Contraception, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Bilan périodique : règles de outils/bilan/data.py (donnees.js); trois listes (à faire, à prévoir, non recommandé), note à copier au
   dossier, source sur chaque ligne. Les cases propres à l'autre sexe sont masquées et ignorées. */
const donneesBIL = () => JSON.parse(lire("bilan/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.BILAN = /, "").replace(/;\s*$/, ""));
async function bilan(nav) {
  const D = donneesBIL();
  const { ctx, p, erreurs } = await ouvrir(nav, "/bilan/", { largeur: 390 });
  const etat = () => p.evaluate(() => {
    const liste = c => [...document.querySelectorAll(".bloc." + c + " .ti")].map(x => x.textContent);
    return { faire: liste("faire"), non: liste("non"),
      prevoir: [...document.querySelectorAll(".bloc.prevoir summary")].map(s => s.querySelector(".quand").textContent + " " + s.querySelector(".ti").textContent),
      groupes: [...document.querySelectorAll(".bloc.faire .st-g")].map(h => h.textContent),
      vide: (document.querySelector("#sortie .vide") || {}).textContent || "", note: (document.getElementById("note-texte") || {}).value || "",
      sources: [...document.querySelectorAll(".item")].every(li => li.querySelectorAll(".src a[href^='https://']").length > 0),
      deborde: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const profil = async (age, sexe, ids = [], precisions = {}) => {
    await p.click("button[type=reset]"); await p.waitForTimeout(50);
    if (age != null) await p.fill("#age", String(age));
    if (sexe) await p.check(`input[name="sexe"][value="${sexe}"]`);
    for (const id of ids) await p.check(`input[name="c"][value="${id}"]`);
    for (const [nom, v] of Object.entries(precisions)) {
      if (nom === "ccr_age") await p.fill('input[name="ccr_age"]', String(v));
      else await p.check(`input[name="${nom}"][value="${v}"]`);
    }
    await p.waitForTimeout(150); return etat();
  };
  const a = (e, t) => e.faire.includes(t), n = (e, t) => e.non.includes(t), pv = (e, t) => e.prevoir.includes(t);
  let e = await etat();
  verifier("Bilan : au départ, l'outil demande l'âge et le sexe", /âge et le sexe/.test(e.vide) && !e.faire.length, e.vide);
  e = await profil(16, "F");
  verifier("Bilan : moins de 18 ans → hors du cadre", /18 ans et plus/.test(e.vide), e.vide);
  e = await profil(56, "F");
  verifier("Bilan, femme de 56 ans : mammographie (PQDCS), RSOSi, test VPH, rappel dT et zona",
    a(e, "Mammographie aux 2 ans (PQDCS)") && a(e, "RSOSi aux 2 ans") && a(e, "Test VPH aux 5 ans") && a(e, "Rappel dT unique à 50 ans (s'il n'a pas été reçu)") && a(e, "Zona : Shingrix, 2 doses"), e.faire);
  verifier("Bilan, femme de 56 ans : FRAX à 65 ans à prévoir; ostéodensitométrie et TSH de dépistage non recommandées; ni AAA ni APS",
    pv(e, "À 65 ans Risque de fracture (FRAX)") && n(e, "Ostéodensitométrie ou FRAX de dépistage à cet âge") && n(e, "TSH de dépistage chez l'adulte asymptomatique")
    && !e.faire.some(t => /Échographie abdominale|APS/.test(t)), e);
  verifier("Bilan : chaque ligne a au moins une source (lien https), sans défilement horizontal à 390 px", e.sources && !e.deborde, e);
  e = await profil(72, "H", ["tabac_20"]);
  verifier("Bilan, homme de 72 ans ayant fumé 20 ans : TDM du poumon, échographie de l'aorte, Pneu-C-21, zona; APS non recommandé; VRS à 75 ans",
    a(e, "Tomodensitométrie à faible dose, chaque année") && a(e, "Échographie abdominale, une seule fois") && a(e, "Pneumocoque : Pneu-C-21, 1 dose")
    && a(e, "Zona : Shingrix, 2 doses") && n(e, "APS pour dépister le cancer de la prostate") && pv(e, "À 75 ans VRS : 1 dose (gratuit)"), e);
  e = await profil(36, "F", ["fam_ccr"], { ccr_niv: "modere" });
  verifier("Bilan, CCR familial modéré à 36 ans, plus jeune cas non précisé : coloscopie à prévoir à 40 ans",
    pv(e, "À 40 ans Coloscopie aux 5 ans (antécédent familial modéré)") && !a(e, "Coloscopie aux 5 ans"), e.prevoir);
  e = await profil(36, "F", ["fam_ccr"], { ccr_niv: "modere", ccr_age: 44 });
  verifier("Bilan, CCR familial modéré, plus jeune cas à 44 ans : coloscopie dès 34 ans, donc maintenant", a(e, "Coloscopie aux 5 ans"), e.faire);
  e = await profil(36, "F", ["fam_ccr"]);
  verifier("Bilan, CCR familial sans précision : l'outil demande de préciser", a(e, "Préciser l'antécédent familial de cancer colorectal"), e.faire);
  e = await profil(58, "H", ["db2", "hta"], { db_metf: "metformine" });
  verifier("Bilan, diabète et hypertension : suivi par maladie (HbA1c, RAC, rétine, B12); pas de FINDRISC ni de pression de dépistage; Pneu-C-21 dès 50 ans, sans rappel à 65 ans",
    e.groupes.join("|") === "Dépistage|Vaccins (PIQ)|Suivi : diabète de type 2|Suivi : hypertension artérielle" && a(e, "HbA1c")
    && a(e, "DFGe et RAC (rapport albumine/créatinine urinaire)") && a(e, "Examen de la rétine") && a(e, "Vitamine B12")
    && !a(e, "Dépistage du diabète de type 2 (FINDRISC)") && !a(e, "Mesurer la pression artérielle") && a(e, "Pneumocoque : Pneu-C-21, 1 dose")
    && !e.prevoir.some(t => /Pneumocoque/.test(t)), e);
  e = await profil(30, "F", ["hysterectomie"]);
  verifier("Bilan, hystérectomie totale : pas de dépistage du col, signalé comme non recommandé",
    !e.faire.some(t => /VPH aux 5 ans|Pap/.test(t)) && n(e, "Dépistage du col après une hystérectomie totale pour une cause bénigne"), e);
  e = await profil(24, "H", ["harsah"]);
  await p.check('input[name="sexe"][value="F"]'); await p.waitForTimeout(150);
  const cache = await p.evaluate(() => document.querySelector('input[value="harsah"]').closest(".crit").hidden);
  e = await etat();
  verifier("Bilan : une case propre à l'autre sexe (HARSAH chez une femme) est masquée et ignorée", cache && !/HARSAH/.test(e.note), { cache, note: e.note.slice(0, 200) });
  e = await profil(56, "F", ["db2"]);
  verifier("Bilan : la note au dossier reprend le profil et les listes", /^Bilan périodique : femme de 56 ans\nProfil : diabète de type 2/.test(e.note)
    && /\nÀ faire ou à offrir \(si non à jour\)\nDépistage\n- /.test(e.note) && /\nSuivi : diabète de type 2\n- HbA1c/.test(e.note) && /\nÀ prévoir\n- À 65 ans/.test(e.note)
    && !/\nNon recommandé\n/.test(e.note), e.note);
  await p.click(".note-dossier > summary"); await p.check("#note-non"); await p.waitForTimeout(100);
  e = await etat();
  verifier("Bilan : l'option ajoute les éléments non recommandés à la note", /\nNon recommandé\n- /.test(e.note), e.note.slice(-400));
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await p.click("#copier"); await p.waitForTimeout(200);
  const copie = await p.evaluate(() => navigator.clipboard.readText());
  verifier("Bilan : « Copier la note » copie la note dans le presse-papiers", copie === e.note && /copiée/.test(await p.locator("#copier").textContent()), copie.slice(0, 80));
  verifier("Bilan, données : chaque source a un lien https et chaque règle cite au moins une source connue",
    Object.values(D.sources).every(s => /^https:\/\//.test(s[1])) && D.regles.every(r => r.src.length && r.src.every(k => D.sources[k])));
  const hub = lire("guides/aide-decision/index.html");
  verifier("Bilan : carte dans l'aide à la décision, avec l'outil et le guide PDF",
    hub.includes('href="/bilan/"') && hub.includes('href="/bilan/guide-bilan-2026.pdf"') && fs.existsSync(path.join(RACINE, "bilan/guide-bilan-2026.pdf")));
  verifier("Bilan, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Suivi de grossesse : checklist par âge gestationnel (outils/grossesse/data.py → donnees.js), conduite des réponses anormales selon
   l'âge gestationnel, note très brève (BBBB, pas de PL…). Les éléments du profil (Rh négatif, risque de prééclampsie) s'ajoutent. */
const rqGro = createRequire(import.meta.url);
const donneesGRO = () => JSON.parse(lire("grossesse/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.GROSSESSE = /, "").replace(/;\s*$/, ""));
async function grossesse(nav) {
  const D = donneesGRO();
  const { ctx, p, erreurs } = await ouvrir(nav, "/grossesse/", { largeur: 390 });
  const etat = () => p.evaluate(() => {
    const liste = c => [...document.querySelectorAll(".bloc." + c + " .ti")].map(x => x.textContent);
    return { faire: liste("faire"), prevoir: liste("prevoir"), sur: document.getElementById("sur").textContent,
      conduites: [...document.querySelectorAll(".bloc.conduite .alerte")].map(a => a.querySelector(".niv").textContent + " | " + a.querySelector(".quoi").textContent + " | " + a.querySelector(".txt").textContent),
      questions: [...document.querySelectorAll(".q:not([hidden])")].map(q => q.dataset.q),
      vide: (document.querySelector("#sortie .vide") || {}).textContent || "", note: (document.getElementById("note-texte") || {}).value || "",
      sources: [...document.querySelectorAll(".item, .alerte")].every(li => li.querySelectorAll(".src a[href^='https://']").length > 0),
      deborde: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const visite = async (sem, jours, { type, ids = [], age, g, pp, imc } = {}) => {
    await p.click("button[type=reset]"); await p.waitForTimeout(50);
    if (type) await p.check(`input[name="type"][value="${type}"]`);
    if (sem != null) await p.fill("#sem", String(sem));
    if (jours != null) await p.fill("#jours", String(jours));
    for (const [id, v] of [["age", age], ["g", g], ["p", pp], ["imc", imc]]) if (v != null) await p.fill("#" + id, String(v));
    for (const id of ids) await p.check(`input[name="c"][value="${id}"]`);
    await p.waitForTimeout(120); return etat();
  };
  const a = (e, t) => e.faire.includes(t);
  let e = await etat();
  verifier("Grossesse : au départ, l'outil demande l'âge gestationnel", /âge gestationnel/.test(e.vide) && !e.faire.length, e.vide);
  e = await visite(9, 2);
  verifier("Grossesse, 9 2/7 sem : 1re visite choisie d'office; bilan prénatal, TAAN, dépistage prénatal, acide folique 0,4-1 mg; pas de mouvements fœtaux ni de contractions",
    e.sur === "9 2/7 sem · 1re visite" && a(e, "Bilan prénatal sanguin (entre 10 et 14 sem)") && a(e, "Chlamydia et gonorrhée (TAAN)")
    && a(e, "Dépistage prénatal des trisomies : informer, test entre 10 et 13 6/7 sem") && a(e, "Acide folique : multivitamine 0,4 à 1 mg/j")
    && !e.questions.includes("mf") && !e.questions.includes("cu") && e.questions.includes("ps") && e.questions.includes("novo"), e);
  verifier("Grossesse : chaque ligne a au moins une source (lien https), sans défilement horizontal à 390 px", e.sources && !e.deborde, e);
  e = await visite(12, 0, { type: "init", age: 37, g: 1, imc: 32, ids: ["atn"] });
  verifier("Grossesse, 12 sem, nullipare de 37 ans avec IMC 32 : AAS 162 mg (risque de prééclampsie), HbA1c, acide folique 4 mg, gain visé 5 à 9 kg",
    a(e, "AAS 162 mg au coucher, de 12-16 sem à 36 sem") && a(e, "HbA1c (dépistage précoce du diabète)")
    && a(e, "Acide folique : 4 mg/j jusqu'à 12 sem (risque élevé)") && a(e, "Gain de poids visé : 5 à 9 kg"), e.faire);
  e = await visite(12, 0, { type: "init", age: 30, g: 2, pp: 1 });
  verifier("Grossesse, 12 sem, multipare de 30 ans sans facteur : ni AAS ni HbA1c", !a(e, "AAS 162 mg au coucher, de 12-16 sem à 36 sem") && !a(e, "HbA1c (dépistage précoce du diabète)"), e.faire);
  e = await visite(27, 4, { ids: ["rh_neg"] });
  verifier("Grossesse, 27 4/7 sem, Rh négatif : suivi choisi d'office; HGO 50 g, FSC et anticorps, dcaT, WinRho; SGB pas encore",
    e.sur === "27 4/7 sem · Suivi" && a(e, "HGO 50 g (1 h, non à jeun)") && a(e, "FSC, ferritine, groupe Rh et recherche d'anticorps") && a(e, "Vaccin dcaT (coqueluche)")
    && a(e, "WinRho 300 µg IM à 28 sem") && !a(e, "Culture du streptocoque du groupe B (35 à 37 sem)") && e.questions.includes("mf") && e.questions.includes("cu"), e);
  e = await visite(27, 4, { ids: ["db_pre"] });
  verifier("Grossesse : pas d'HGO 50 g en cas de diabète préexistant", !a(e, "HGO 50 g (1 h, non à jeun)"), e.faire);
  e = await visite(30, 0);
  await p.click("#normal");
  await p.check('input[name="q_mf"][value="bas"]'); await p.check('input[name="q_novo"][value="leg"]');
  await p.fill("#tas", "118"); await p.fill("#tad", "72"); await p.fill("#hu", "30"); await p.fill("#bcf", "145");
  await p.check('input[name="inc"][value="reflux"]');
  await p.check('.item.chk input[data-id="dcat"]'); await p.waitForTimeout(120);
  e = await etat();
  verifier("Grossesse, 30 sem, mouvements diminués : unité des naissances sans délai; nausées légères : traiter (doxylamine-pyridoxine)",
    e.conduites[0].startsWith("Unité des naissances ou urgence, sans délai | Mouvements fœtaux : diminués") && e.conduites.some(c => /^Traiter et suivre \| Nausées/.test(c) && /Doxylamine-pyridoxine/.test(c)), e.conduites);
  verifier("Grossesse : la note est très brève (AG, symptômes abrégés, examen, fait, RV)",
    /^Suivi de grossesse : 30 sem \(DPA \d{4}-\d\d-\d\d\)\.\nMF diminués, pas de PL, pas de PS, pas de CU, NoVo légers, pas de sx PE, pas de dlr abdo, pas de sx urinaires, pas de prurit, afébrile, pas de leucorrhée anormale, humeur OK\. Reflux\.\nTA 118\/72, HU 30 cm, BCF 145\.\nFait : dcaT\.\nRV 2 sem\.$/.test(e.note), e.note);
  await p.check('input[name="q_mf"][value="ok"]'); await p.waitForTimeout(80);
  e = await etat();
  verifier("Grossesse : « bougent bien » s'écrit BBBB dans la note", /^Suivi de grossesse[^\n]*\nBBBB, pas de PL, pas de PS, pas de CU/.test(e.note), e.note);
  e = await visite(14, 0, { type: "suivi" });
  await p.check('input[name="q_ps"][value="oui"]'); await p.waitForTimeout(80);
  const ps14 = (await etat()).conduites;
  e = await visite(24, 0);
  await p.check('input[name="q_ps"][value="oui"]'); await p.waitForTimeout(80);
  const ps24 = (await etat()).conduites;
  verifier("Grossesse, pertes sanguines : évaluation le jour même avant 20 sem; unité des naissances sans délai à 20 sem ou plus",
    /^Évaluation le jour même \| Pertes sanguines/.test(ps14[0] || "") && /^Unité des naissances ou urgence, sans délai \| Pertes sanguines/.test(ps24[0] || ""), { ps14, ps24 });
  e = await visite(32, 0);
  await p.fill("#tas", "164"); await p.fill("#tad", "100"); await p.waitForTimeout(80);
  e = await etat();
  verifier("Grossesse : TA ≥ 160/110 → HTA sévère, sans délai", /^Unité des naissances ou urgence, sans délai \| TA 164\/100 \| TA ≥ 160\/110/.test(e.conduites[0] || ""), e.conduites);
  await p.check('input[name="mode"][value="dpa"]');
  const dpa = new Date(); dpa.setDate(dpa.getDate() + 280 - (33 * 7 + 2));
  await p.fill("#dpa", dpa.getFullYear() + "-" + String(dpa.getMonth() + 1).padStart(2, "0") + "-" + String(dpa.getDate()).padStart(2, "0"));
  await p.waitForTimeout(80);
  e = await etat();
  verifier("Grossesse : l'âge gestationnel se calcule à partir de la DPA", e.sur.startsWith("33 2/7 sem"), e.sur);
  const tiers = {}; for (const [k, o] of [["jumeaux", { ids: ["multiple"] }], ["ans40", { age: 41 }], ["bas", {}]]) tiers[k] = (await visite(39, 0, { type: "suivi", ...o })).faire;
  const hta1 = (await visite(9, 0, { type: "init", ids: ["hta_chr"] })).faire;
  verifier("Grossesse : jumeaux, moment de l'accouchement avec l'obstétrique plutôt que l'induction à 41 sem; 40 ans ou plus, induction possible dès 39 sem; HTA chronique, IECA et ARA à cesser",
    tiers.jumeaux.includes("Moment de l'accouchement : à fixer avec l'obstétrique") && !tiers.jumeaux.some(t => /41 sem/.test(t)) && tiers.ans40.includes("40 ans ou plus : induction possible dès 39 sem")
    && tiers.bas.includes("Discuter de l'induction à 41 sem") && hta1.some(t => /cesser IECA, ARA/.test(t)), { tiers, hta1 });
  e = await visite(null, null, { type: "pp", ids: ["pp_dg", "pp_allait"] });
  verifier("Grossesse, post-partum après un diabète gestationnel : HGOP 75 g, contraception, acide folique pendant l'allaitement; questions du post-partum",
    e.sur === "Post-partum" && a(e, "HGOP 75 g entre 6 sem et 6 mois post-partum") && a(e, "Contraception") && a(e, "Acide folique 0,4 mg et multivitamine pendant l'allaitement")
    && e.questions.join(",") === "humeur,pp_saign,pp_allait_q" && /^Visite post-partum\./.test(e.note), e);
  await p.fill("#tas", "118"); // Un nombre tapé juste avant le clic : le clic ne doit pas être perdu.
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await p.click("#copier"); await p.waitForTimeout(200);
  const copie = await p.evaluate(() => navigator.clipboard.readText());
  verifier("Grossesse : « Copier la note » copie la note dans le presse-papiers", copie === (await etat()).note && /copiée/.test(await p.locator("#copier").textContent()), copie.slice(0, 80));
  verifier("Grossesse, données : chaque source a un lien https; chaque élément, conduite et plainte cite au moins une source connue",
    Object.values(D.sources).every(s => /^https:\/\//.test(s[1])) && D.items.every(i => i.src.length && i.src.every(k => D.sources[k]))
    && D.questions.every(q => Object.values(q.conduites).flat().every(c => c.src.every(k => D.sources[k])))
    && [...D.inconforts, ...D.expositions].every(x => x[4].every(k => D.sources[k])));
  const hub = lire("guides/aide-decision/index.html");
  verifier("Grossesse : carte dans l'aide à la décision, avec l'outil et le guide PDF",
    hub.includes('href="/grossesse/"') && hub.includes('href="/grossesse/guide-grossesse-2026.pdf"') && fs.existsSync(path.join(RACINE, "grossesse/guide-grossesse-2026.pdf")));
  /* note collée (cas inventés : outils/grossesse/notes.cjs) et médicaments actuels */
  const NG = rqGro("../outils/grossesse/notes.cjs"), luG = NG.verifier(rqGro("../grossesse/note.js"));
  verifier("Grossesse : notes inventées lues sans erreur", luG.length === 0, luG);
  await p.click("#coller summary"); await p.fill("#colle", NG.N[1][0]); await p.click("#lire-note");
  const cl = await p.evaluate(() => ({ sem: document.getElementById("sem").value, hta: document.querySelector('[name="c"][value="hta_chr"]').checked, med: document.querySelector(".bloc.medic").innerText }));
  verifier("Grossesse : la note collée remplit l'âge gestationnel et le profil ; candésartan à cesser, avec sa source", cl.sem === "9" && cl.hta && /Candésartan \(Atacand\) 8 mg\s+Cesser dès que la grossesse est connue/.test(cl.med) && /Diabète Canada/.test(cl.med), cl);
  await p.click('[data-plan="m:candesartan"]'); let ng = await p.inputValue("#note-texte");
  verifier("Grossesse : note complète par sections, conduite ajoutée au plan", /^Identification\n- Femme de 37 ans/.test(ng) && /ATCD pertinents\n- Familiaux : mère, prééclampsie/.test(ng) && /\nImpression\n1- 1re visite, grossesse de 9 2\/7 sem/.test(ng) && /\nPlan\n- Candésartan \(Atacand\) : cesser\n- RV 4 sem$/.test(ng), ng);
  await p.click("#lignes-plan button"); ng = await p.inputValue("#note-texte");
  verifier("Grossesse : une ligne du plan se retire", !/cesser/.test(ng) && (await p.getAttribute('[data-plan="m:candesartan"]', "aria-pressed")) === "false", ng);
  await p.fill("#colle", NG.N[3][0]); await p.click("#lire-note"); ng = await p.inputValue("#note-texte");
  verifier("Grossesse : une nouvelle note remplace la précédente ; évaluation le jour même, rendez-vous à fixer ensuite", !/37 ans|Candésartan/.test(ng) && /MF diminués, CU rapportées, TA 150\/96, contact/.test(ng) && /RV à fixer après l'évaluation$/.test(ng), ng);
  await p.click("button.effacer"); await p.waitForTimeout(60);
  verifier("Grossesse : « Tout effacer » vide la note lue", (await p.locator("#recu").textContent()) === "" && await p.locator("#note-texte").count() === 0, null);
  verifier("Grossesse, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Guides de visite (outils/visite/pages.json) : sources, cas cliniques et profils au hasard sans navigateur, puis chaque page dans le navigateur. */
async function rash(nav) {
  for (const largeur of [390, 1280]) {
    const { ctx, p, erreurs } = await ouvrir(nav, "/rash/", { largeur }), clic = async l => { for (const v of l.split(" ")) await p.locator(`#groupes [data-v="${v}"]`).first().click(); }, noms = () => p.locator("#sortie .rx h3").allTextContents();
    await clic("du42 prur mere plaq tron sapi squa"); const n = await noms();
    verifier(`Éruptions (${largeur} px) : le classement suit les signes cochés, avec les motifs et sans pourcentage`, n[0] === "Pityriasis rosé" && n.length >= 2 && (await p.locator("#sortie .rx-m").first().textContent()).startsWith("Pour : ") && !/\d ?%/.test(await p.locator("#sortie .rx-m").allTextContents().then(x => x.join())), n);
    const duel = p.locator("#sortie .rx-dep [data-v]").first(), v = await duel.getAttribute("data-v"); await duel.click(); verifier(`Éruptions (${largeur} px) : un signe qui départage se coche aussi dans le formulaire`, await p.locator(`#groupes [data-v="${v}"].on`).count() === 1, v); await clic(v);
    verifier(`Éruptions (${largeur} px) : aucune photo chargée avant l'ouverture`, await p.locator("#sortie img").count() === 0);
    await p.locator("#sortie .rx-pli summary", { hasText: "Photos" }).first().click(); await p.locator("#sortie img").first().scrollIntoViewIfNeeded(); await p.waitForFunction(() => { const i = document.querySelector("#sortie img"); return i && i.complete && i.naturalWidth > 200; }, null, { timeout: 5000 }).catch(() => {});
    verifier(`Éruptions (${largeur} px) : photos affichées, avec légende, crédit et lien`, await p.evaluate(() => { const f = [...document.querySelectorAll("#sortie figure")]; return f.length > 0 && document.querySelector("#sortie img").naturalWidth > 200 && f.every(x => x.querySelector("img").alt.length > 5 && /DermNet|CDC/.test(x.textContent) && x.querySelector("a[href^='https://']")); }));
    await clic("lign"); verifier(`Éruptions (${largeur} px) : une section ouverte le reste d'un clic à l'autre`, await p.locator("#sortie .rx-pli[open]").count() === 1); await clic("lign");
    await p.selectOption("#rx-fiche", "gale"); verifier(`Éruptions (${largeur} px) : toute fiche s'ouvre depuis la liste`, await p.locator("#rx-vu h3").textContent() === "Gale"); await p.locator('#rx-vu [data-differentiel="gale"]').click();
    await p.locator('#sortie [data-retenir="pr"]').first().click(); await p.locator("#sortie [data-plan]").first().click(); const note = await p.inputValue("#note");
    verifier(`Éruptions (${largeur} px) : diagnostic, motifs, différentiel et conduite dans la note`, /Impression\n1- Pityriasis rosé, probable : /.test(note) && /- Moins probables : [^\n]*gale/.test(note) && /Plan\nTraitement :\n- /.test(note) && note.includes("\nSuivi :\n- "), note);
    await clic("fiev tach purp"); verifier(`Éruptions (${largeur} px) : un purpura fébrile déclenche l'alerte, même après un diagnostic retenu`, /méningococcémie/i.test(await p.textContent("#sortie")) && !erreurs.length && !await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), erreurs);
    await p.click("#profil .effacer"); await p.waitForTimeout(60); verifier(`Éruptions (${largeur} px) : « Effacer » retire aussi le diagnostic`, await p.locator("#sortie .rx").count() === 0 && !(await p.inputValue("#note")).includes("Pityriasis")); await ctx.close();
  }
}
/* Note collée (patient inventé) : lecture sans envoi, phrases gardées, négatifs, médicaments, plan ligne par ligne. */
async function notecollee(nav) {
  /* une allergie collée avec la note retire le médicament, dans un guide par diagnostic, un guide à cartes et la visite complète */
  for (const [page, note, gestes, absent, present] of [
    ["/cephalee/", "Femme de 40 ans\nAllergies : AINS (angiœdème)\nHMA : céphalée en étau, bilatérale, depuis 2 jours", ["ten"], /ibuprofène \(|naproxène \(/i, /Allergie inscrite : AINS/],
    ["/hta/", "Homme de 62 ans\nRC : suivi HTA\nRx :\n- Amlodipine 5 mg DIE\nAllergies : ramipril (angiœdème)\nEP : TA 158/94", [], /Irbésartan(?! \(Avapro\)[^\n]*autres)[^\n]*DIE|Périndopril[^\n]*mg/, /Angiœdème inscrit avec un IECA ou un ARA|Antécédent d'angiœdème/],
    ["/periodique/", "Homme de 62 ans\nRC : visite périodique\nATCD :\n- HTA\n- Diabète de type 2\nRx :\n- Amlodipine 5 mg DIE\nAllergies : metformine (diarrhée)\nEP : TA 158/94\nBilans : HbA1c 8,4 %, DFGe 78", [], /1\. Metformine/, /Allergie ou intolérance inscrite : Metformine/]]) {
    const { ctx, p, erreurs } = await ouvrir(nav, page, { largeur: 1280 }); if (!await p.locator("#colle").isVisible()) await p.locator(".v-coller summary").click(); await p.fill("#colle", note); await p.click("#lire-note");
    for (const g of gestes) { const b = p.locator(`[data-retenir="${g}"]`).first(); if (await b.count()) await b.click(); } await p.evaluate(() => document.querySelectorAll("details").forEach(d => { d.open = true; }));
    const c = await p.evaluate(() => { const z = document.querySelector("#note").closest("section, aside, div"), q = [...document.querySelectorAll(".ecartees, .carte, .v-prob, .v-etape, .rgr")]; return { offert: q.filter(x => !x.closest(".ecartees") && !x.matches(".ecartees") && !x.querySelector(".ecartees")).map(x => x.innerText).join("\n"), ecarte: [...document.querySelectorAll(".ecartees")].map(x => x.innerText).join("\n") }; });
    verifier(`Allergie collée, ${page} : médicament retiré, motif affiché`, !absent.test(c.offert) && present.test(c.ecarte) && !erreurs.length, { ecarte: c.ecarte.slice(0, 400), trouve: (c.offert.match(absent) || [""])[0], erreurs }); await ctx.close();
  }
  for (const largeur of [390, 1280]) {
    const { ctx, p, erreurs } = await ouvrir(nav, "/rash/", { largeur }), req = []; await p.locator(".v-coller summary").click(); p.on("request", r => req.push(r.url()));
    await p.fill("#colle", "ID : Femme de 34 ans\nRC : Rougeur au ventre\nAttentes : savoir si c'est contagieux\nRx :\n- Ramipril 5 mg die\nATCD :\n- HTA\nAllergies : aucune\nHDV : non fumeuse\nHMA :\n- Plaque prurigineuse depuis 5 jours, premier épisode, sous une boucle de ceinture\n- A essayé clotrimazole x 4 jours sans effet\n- Pas de fièvre\nE/P : plaque érythémateuse à l'abdomen, bien délimitée, vésicules. Pas de squames.");
    await p.click("#lire-note"); const on = v => p.locator(`#groupes [data-v="${v}"].on`).count(), T = `Note collée (${largeur} px)`;
    verifier(`${T} : âge, durée, symptômes, exposition et examen reconnus ; ce qui est nié n'est pas coché`, await p.inputValue("#f-age") === "34" && (await Promise.all(["sf", "du7", "epp", "prur", "ebij", "plaq", "vesi", "tron", "nets"].map(on))).every(x => x === 1) && !await on("fiev") && !await on("squa") && await p.locator('[data-v="fiev"].abs').count() === 1);
    verifier(`${T} : médicament actuel et essai infructueux classés, avec leur effet sur la conduite`, /Ramipril \(Altace\)/.test(await p.textContent('[data-ch="rx"]')) && /Clotrimazole \(Canesten\)/.test(await p.textContent('[data-ch="essais"]')));
    verifier(`${T} : rien n'est envoyé`, !req.some(u => /colle|ventre/i.test(u)), req);
    await p.click('[data-reste="al"]'); await p.click('[data-retenir="contact"]'); let n = await p.inputValue("#note"); const ordre = ["Identification", "Raison de consultation", "Attentes", "Médication pertinente", "ATCD pertinents", "Allergies", "Habitudes de vie", "HMA", "Examen physique", "Impression", "Plan"].map(x => n.indexOf(x + "\n"));
    verifier(`${T} : sections dans l'ordre du médecin, ses phrases gardées, négatifs sur une ligne`, ordre.every((x, i) => x >= 0 && (!i || x > ordre[i - 1])) && n.includes("- Rougeur au ventre") && n.includes("- Non fumeuse") && n.includes("- HTA") && /- Pas de [^\n]*dyspnée[^\n]*purpura[^\n]*\n/.test(n) && /1- Dermatite de contact, probable : bijou/.test(n) && /- Moins probables : /.test(n), n);
    const l = p.locator("#plan-z [data-ligne]").first(), texte = (await l.getAttribute("aria-label")).replace("Retirer du plan : ", ""); await l.click(); n = await p.inputValue("#note"); verifier(`${T} : une ligne du plan se retire de la note`, !n.includes(texte)); await p.locator("#plan-z [data-ligne]").first().click();
    await p.locator("#plan-z [data-perso]").first().click(); await p.locator("#plan-z textarea").fill("Photo au dossier"); await p.locator("#plan-z [data-fin]").click(); verifier(`${T} : une ligne ajoutée à la main va dans la note`, (await p.inputValue("#note")).includes("- Photo au dossier"));
    await p.locator(".v-lus summary").click(); await p.locator('[data-oublie="ebij"]').click(); verifier(`${T} : un élément reconnu se retire d'un clic`, !await on("ebij"));
    await p.fill('[data-rxq="rx"]', "zolo"); await p.press('[data-rxq="rx"]', "Enter"); verifier(`${T} : recherche d'un médicament par nom commercial`, /Sertraline \(Zoloft\)/.test(await p.textContent('[data-ch="rx"]')));
    verifier(`${T} : aucun débordement ni erreur`, !erreurs.length && !await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), erreurs); await ctx.close();
  }
}
/* Anxiété et dépression : note collée (patients inventés), traitement en cours, sécurité, plusieurs diagnostics. */
/* guides mis à niveau (visite/niveau2.js) : notes inventées, collées telles quelles ; ce que la note finale doit contenir ou non : outils/visite/cas/notes.json */
async function notesguides(nav) {
  { const { ctx, p } = await ouvrir(nav, "/guides/aide-decision/", { largeur: 1280 }), v = await p.evaluate(() => { const c = [...document.querySelectorAll(".offerts > .carte")], r = x => x.getBoundingClientRect().width; return { un: c[0].matches(".vedette") && !!c[0].querySelector('h3 a[href="/periodique/"]'), n: c.filter(x => x.matches(".vedette")).length, large: r(c[0]) > r(c[1]) * 1.9 }; });
    verifier("Aide à la décision : la visite complète en tête, seule carte dorée, pleine largeur", v.un && v.n === 1 && v.large, v); await ctx.close(); }
  const L = JSON.parse(lire("outils/visite/cas/notes.json"));
  for (const [g, cas] of Object.entries(L).filter(x => !SEUL || x[0] === SEUL)) for (const [i, c] of cas.entries()) {
    const largeur = i % 2 ? 1280 : 390, { ctx, p, erreurs } = await ouvrir(nav, `/${g}/`, { largeur }), req = [], T = `Note collée, ${g}, ${c.nom} (${largeur} px)`; p.on("request", r => req.push(r.url()));
    await p.locator(".v-coller summary").click(); await p.fill("#colle", c.note); await p.click("#lire-note"); if (c.dx) await p.locator(`[data-retenir="${c.dx}"]`).first().click(); const n = await p.inputValue("#note"), type = await p.evaluate(() => { const x = document.querySelector("#type .on"); return x ? x.textContent.trim() : ""; }); /* sans type de visite : ne pas attendre 30 s */
    verifier(`${T} : type de visite reconnu`, type === c.type, type); c.oui.forEach(x => verifier(`${T} : « ${x.split("\n").pop()} »`, n.includes(x), n)); c.non.forEach(x => verifier(`${T} : sans « ${x.split("\n").pop()} »`, !n.includes(x), n));
    verifier(`${T} : pas de ligne en double, de valeur vide ni de mot parasite`, !/undefined|NaN|\[object|null/.test(n) && (l => new Set(l).size === l.length)(n.split("\n").filter(x => x.startsWith("- ") && !/^- (Aucune?|Nil)$/.test(x))), n);
    const f = p.locator("#sortie details.rx-pli"); if (await f.count()) { await p.evaluate(() => document.querySelectorAll("#sortie details").forEach(d => { d.open = true; })); verifier(`${T} : fiches lisibles, avec leur source`, await p.locator("#sortie article .source-l a").count() > 0 && await f.first().isVisible()); }
    verifier(`${T} : rien n'est envoyé, aucun débordement ni erreur`, !req.some(u => !u.startsWith("data:") && !/\/(rash|acne)\/photos\//.test(u)) && !erreurs.length && !await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), [req, erreurs]); await ctx.close();
  }
}
async function humeur(nav) {
  for (const largeur of [390, 1280]) {
    const { ctx, p, erreurs } = await ouvrir(nav, "/humeur/", { largeur }), T = `Humeur (${largeur} px)`, sortie = () => p.textContent("#sortie"), clic = async l => { for (const v of l.split(" ")) await p.locator(`#groupes [data-v="${v}"]`).first().click(); };
    await p.locator(".v-coller summary").click(); await p.fill("#colle", "Femme 34 ans, migraine. Suivie pour dépression depuis 4 mois. Rx : escitalopram 10 mg die depuis 10 semaines. Tristesse, anhédonie, insomnie, fatigue, difficultés de concentration. Prise de poids de 3 kg. Pas d'idées suicidaires. Mère : dépression. PHQ-9 à 14. TA 118/76."); await p.click("#lire-note");
    verifier(`${T} : âge, score, symptômes et négatifs reconnus ; une prise de poids n'est pas le poids`, await p.inputValue("#f-age") === "34" && await p.inputValue("#f-phq") === "14" && await p.inputValue("#f-poids") === "" && await p.locator('[data-v="idsu"].abs').count() === 1 && await p.locator('#groupes [data-v="fdep"].on').count() === 1);
    verifier(`${T} : la dépression arrive en tête`, (await p.locator("#sortie .rx h3").first().textContent()) === "Trouble dépressif caractérisé"); await p.locator('#sortie [data-retenir="tdm"]').first().click(); let n = await p.inputValue("#note");
    verifier(`${T} : phrases sans titre rangées dans leur section`, n.includes("Identification\n- Femme de 34 ans\n") && /ATCD pertinents\n- Migraine\n/.test(n) && /Médication pertinente\n- Escitalopram \(Cipralex\) 10 mg die depuis 10 semaines\n/.test(n) && /Bilans\n- PHQ-9 à 14\n/.test(n) && /Examen physique\n- TA 118\/76\n/.test(n) && /1- Trouble dépressif caractérisé, gravité modérée \(PHQ-9 : 14\), probable\n/.test(n), n);
    await p.locator('[data-rxf="rx"][data-p="rep"]').selectOption("par"); verifier(`${T} : réponse partielle à 10 semaines : poursuivre, augmenter ou ajouter`, /Augmenter à 20 mg/.test(await sortie()) && /Ajouter un médicament/.test(await sortie()));
    await clic("inqu incn"); await p.locator('#sortie [data-retenir="tag"]').first().click(); n = await p.inputValue("#note"); verifier(`${T} : deux diagnostics retenus dans l'impression`, /\n1- Trouble dépressif/.test(n) && /\n2- Trouble d'anxiété généralisée/.test(n), n);
    await clic("idsu plan"); verifier(`${T} : un plan suicidaire déclenche l'alerte et l'étape de sécurité`, /évaluation urgente aujourd'hui/.test(await sortie()) && /Garde préventive/.test(await sortie()));
    await clic("bman msom"); verifier(`${T} : bipolarité possible : aucun antidépresseur proposé`, /ne pas donner un antidépresseur seul/.test(await sortie()) && !/Ajouter un médicament/.test(await sortie()));
    verifier(`${T} : aucun débordement ni erreur`, !erreurs.length && !await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), erreurs); await ctx.close();
  }
}
async function periodique(nav) {
  for (const largeur of [390, 1280]) {
    const { ctx, p, erreurs } = await ouvrir(nav, "/periodique/", { largeur }), T = `Visite périodique (${largeur} px)`, note = () => p.inputValue("#note"), clic = async l => { for (const v of l.split(" ")) await p.locator(`#groupes [data-v="${v}"]:visible`).first().click(); };
    await clic("sf"); await p.fill("#f-age", "68"); await clic("p_hta p_thy tnon"); await p.fill("#f-tas", "148"); await p.fill("#f-tad", "82"); await p.fill("#f-tsh", "2,1"); await clic("s_fat"); await p.fill("#f-x_fat", "depuis 2 mois, sans facteur déclenchant");
    const n = await note(); verifier(`${T} : un problème par section, même numéro dans l'HMA et l'impression`, /Identification\n- Femme de 68 ans\n/.test(n) && /ATCD pertinents\n- HTA\n- Hypothyroïdie\n/.test(n) && /HMA\n1- Fatigue\n- Depuis 2 mois/.test(n) && /Impression\n1- Fatigue, à préciser\n2- HTA, cible non atteinte\n/.test(n) && /\n3- Hypothyroïdie\n- TSH 2,1/.test(n) && await p.locator("#sortie .v-prob[data-prob='hta']").count() === 1, n);
    await p.locator('[data-reste="pl"]').click(); verifier(`${T} : « Le reste est négatif » tient sur une ligne de la revue des systèmes`, /Revue des systèmes\n- Pas de douleur thoracique, de dyspnée[^\n]* ni [^\n]*\n\n/.test(await note()), await note());
    const prev = p.locator("#sortie .vp-prev"); if (!await prev.evaluate(d => d.open)) await prev.locator("summary").first().click(); await p.fill("#vpd-sein", "2020-05"); await p.press("#vpd-sein", "Tab"); await p.waitForTimeout(60); await p.fill("#vpd-v_dt", "2012"); await p.press("#vpd-v_dt", "Tab"); await p.waitForTimeout(60);
    verifier(`${T} : une mammographie de 2020 est due, un rappel dT de 2012 est fait`, await p.locator(".vp-l.s-du #vpd-sein").count() === 1 && await p.locator(".vp-l.s-bon #vpd-v_dt").count() === 1 && /Dû, date du dernier : mammographie de dépistage \(PQDCS\) \(mai 2020\)/.test(await note()), await note());
    await p.locator('[data-plan="prd_sein"]').click(); verifier(`${T} : l'examen dû passe au plan`, /Plan\n[\s\S]*Mammographie de dépistage \(PQDCS\)/.test(await note()), await note());
    await p.locator("#sortie [data-prob='nouv'] summary").click(); await p.locator('#sortie [data-vpg="/rash/"]').click(); const f = p.frameLocator(".vp-dlg iframe"); await f.locator('#groupes [data-v]:visible').first().waitFor(); verifier(`${T} : le guide complet s'ouvre déjà rempli`, await f.locator("#f-age").inputValue() === "68");
    await f.locator("#colle").evaluate(t => { t.closest("details").open = true; t.value = "Femme de 68 ans\nHMA\n- Plaque annulaire, bordure active, squames, prurit depuis 3 semaines au tronc"; }); await f.locator("#lire-note").click(); await f.locator("#sortie [data-retenir]").first().click(); await p.click(".vp-ok"); const m = await note();
    verifier(`${T} : le problème du guide complet entre dans l'HMA, l'impression et le plan`, /\n2- Éruption cutanée\n- /.test(m) && /Plan\n[\s\S]*Éruption cutanée :\n- /.test(m) && await p.locator(".vp-dlg").count() === 0 && /ajouté à la visite/.test(await p.textContent("#sortie")), m);
    await p.click("#profil .effacer"); await p.waitForTimeout(80); verifier(`${T} : « Effacer » retire aussi les dates et les guides ajoutés`, !/mai 2020|Éruption/.test(await note()));
    verifier(`${T} : aucun débordement ni erreur`, !erreurs.length && !await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), erreurs); await ctx.close();
  }
}
async function visite(nav) {
  let sortie = ""; try { sortie = execFileSync("node", [path.join(RACINE, "outils/visite/verifier.cjs"), ...(SEUL ? [SEUL] : [])], { encoding: "utf8" }); } catch (e) { sortie = String(e.stdout || e); }
  verifier("Guides de visite : sources, cas cliniques et 12000 profils par guide", sortie.trim().endsWith("Aucune erreur") && Object.keys(VISITES).filter(k => !SEUL || k === SEUL).every(k => new RegExp("^" + k + " : 12000 profils, \\d+ conduites distinctes, [1-9]\\d* attentes", "m").test(sortie)), sortie.slice(0, 600));
  let filet = ""; try { filet = execFileSync("node", [path.join(RACINE, "outils/visite/securite.cjs")], { encoding: "utf8" }); } catch (e) { filet = String(e.stdout || e); }
  verifier("Guides de visite : filet de sécurité commun (allergies, enfant, grossesse, interactions)", filet.trim().endsWith("aucune erreur"), filet.slice(0, 600));
  for (const k of Object.keys(VISITES).filter(k => !SEUL || k === SEUL)) {
    const { ctx, p, erreurs } = await ouvrir(nav, `/${k}/`, { largeur: 390 }), n = VISITES[k].titre, casse = [];
    const types = await p.locator("#type .pil").count();
    for (let t = 0; t < Math.max(1, types); t++) {
      if (types) await p.locator("#type .pil").nth(t).click();
      for (const q of await p.locator("#groupes [data-normal]:visible").all()) await q.click();
      const champs = await p.locator("#groupes .v-ch:visible").count();
      for (let i = 0; i < champs; i++) { const c = p.locator("#groupes .v-ch:visible").nth(i); if (!await c.count()) break; if (await c.locator(".pil").count()) await c.locator(".pil").last().click(); else if (await c.locator("input").count()) { const x = await c.locator("input").all(); await x[0].fill(x.length > 1 ? "146" : "62"); if (x.length > 1) await x[1].fill("84"); } }
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) casse.push("déborde " + t); if (/undefined|NaN|\[object|null/.test(await p.textContent("#sortie") + await p.inputValue("#note"))) casse.push("texte " + t);
    }
    /* éruptions et symptômes : la conduite vient du diagnostic retenu ; un diagnostic sans étape à choisir (bilan seulement) laisse la place au suivant */
    if (await p.locator("#sortie [data-retenir]:visible").count() && !await p.locator("#sortie [data-retenir].on").count()) {
      const ids = [...new Set(await p.locator("#sortie [data-retenir]:visible").evaluateAll(l => l.map(x => x.dataset.retenir)))];
      for (const id of ids) { await p.locator(`#sortie [data-retenir="${id}"]`).first().click(); if (await p.locator("#sortie [data-plan]:visible").count()) break; await p.locator(`#sortie [data-retenir="${id}"]`).first().click(); }
      if (!await p.locator("#sortie [data-retenir].on").count()) await p.locator(`#sortie [data-retenir="${ids[0]}"]`).first().click();
    }
    const b = p.locator("#sortie [data-plan]:visible").first(), lib = await b.count() ? await b.getAttribute("data-note") : null; if (lib) await b.click();
    const note = await p.inputValue("#note");
    verifier(`${n} : tous les champs répondent, la conduite cliquée passe au plan de la note, aucun débordement ni erreur`, !casse.length && /Plan\n(.+ :\n)?- /.test(note) && (lib || VISITES[k].v2) && (!lib || note.includes("- " + (VISITES[k].v2 ? MARQUES.nommer(note.split("Plan\n")[1]).includes(MARQUES.nommer(lib)) && MARQUES.nommer(lib) : MARQUES.nommer(lib)))) && !erreurs.length, [casse, lib, erreurs]);
    await p.fill("#note", "retouché"); await p.locator("#groupes .pil:visible").first().click(); const garde = await p.inputValue("#note"); await p.click("#note-refaire");
    verifier(`${n} : une note retouchée à la main n'est pas écrasée, puis se refait sur demande; « Effacer » vide tout`, garde === "retouché" && (await p.inputValue("#note")).length > 10 && await (async () => { await p.click("#profil .effacer"); await p.waitForTimeout(60); return !(await p.locator("#groupes .pil.on").count()) && !(await p.inputValue("#note")).includes("Plan"); })());
    verifier(`${n} : page non indexée, sources ouvertes dans un nouvel onglet`, lire(`${k}/index.html`).includes('content="noindex, nofollow"') && await p.evaluate(() => [...document.querySelectorAll("#sources a")].length > 1 && [...document.querySelectorAll("#sources a")].every(a => a.target === "_blank" && a.rel === "noopener" && a.href.startsWith("https://"))));
    await ctx.close();
  }
}
/* Antibiotiques : structure des données (outils/antibiotiques/verifier.cjs), moteur sur des patients types, puis la page. */
async function antibiotiques(nav) {
  let sortie = ""; try { sortie = execFileSync("node", [path.join(RACINE, "outils/antibiotiques/verifier.cjs")], { encoding: "utf8" }); } catch (e) { sortie = String(e.stdout || e); }
  verifier("Antibiotiques : données cohérentes pour tous les profils", /^37 raisons/.test(sortie) && !/ERREUR/.test(sortie), sortie.slice(0, 400));
  const E = createRequire(import.meta.url)("../antibiotiques/moteur.js"), par = Object.fromEntries(E.RAISONS.map(r => [r.id, r]));
  const ev = (id, x) => { const q = Object.assign(E.vide(), x); q.enf = q.age != null && q.age < 18; const r = E.evaluer(par[id], q); return { r, q, noms: r.g.filter(g => !g.replie).flatMap(g => g.opts.map(o => o.o.comp.map(c => c.m).join("+"))), ec: r.ecartes.flatMap(o => o.o.comp.map(c => c.m)) }; };
  const S = (...a) => new Set(a); let t;
  t = ev("bronchite", { age: 40, v: "court" }); verifier("Antibiotiques : bronchite de moins de 3 semaines, antibiotique non recommandé", t.r.b[0].n === "stop" && t.r.g[0].k === "non", t.r.b);
  t = ev("bronchite", { age: 40, v: "long" }); verifier("Antibiotiques : toux de plus de 3 semaines, quatre options à égalité", t.r.b[0].n === "att" && t.noms.join() === "clarithro,clarithroxl,azithro,doxy" && t.r.g[0].rang === "egal", t.noms);
  t = ev("oma", { age: 3, kg: 15, v: "ns" }); verifier("Antibiotiques : OMA, amoxicilline 90 mg/kg/jour et volume calculé", E.ligne(t.r.g[0].opts[0].o.comp[0], t.q, null, 0, null) === "Amoxicilline 250 mg/5 ml : 13,5 ml (675 mg) PO BID pendant 5 jours. Quantité : 135 ml.", E.ligne(t.r.g[0].opts[0].o.comp[0], t.q, null, 0, null));
  t = ev("oma", { age: 10, kg: 60, v: "ns" }); verifier("Antibiotiques : dose pédiatrique plafonnée au maximum du guide", E.doseMg(t.r.g[0].opts[0].o.comp[0].ph[0], t.q, null) === 2000);
  t = ev("oma", { age: 3, kg: 15, v: "ns", pen: "ana" }); verifier("Antibiotiques : anaphylaxie à la pénicilline, le céfuroxime passe devant et l'amoxicilline descend", t.noms[0] === "cefurox" && t.noms.at(-1) === "amox", t.noms);
  t = ev("pharyngite", { age: 30, v: "pos", pen: "choc" }); verifier("Antibiotiques : choc avec intubation, toute pénicilline écartée", ["penv", "amox"].every(m => t.ec.includes(m)), t.ec);
  t = ev("pharyngite", { age: 30, v: "pos" }); verifier("Antibiotiques : pharyngite, pénicilline V avant amoxicilline", t.noms.join() === "penv,amox" && t.r.g[0].rang === "ordre", t.noms);
  t = ev("cystite", { age: 70, v: "f", cl: 25 }); verifier("Antibiotiques : clairance de 25, nitrofurantoïne écartée et doses ajustées", t.ec.includes("nitro") && t.ec.includes("nitroma") && /300 mg PO DIE/.test(E.dosage(t.r.g[1].opts.find(o => o.o.comp[0].m === "cefixime").o.comp[0], t.q)[0]), t.ec);
  t = ev("cystite", { age: 30, v: "f", g: "t2" }); verifier("Antibiotiques : cystite de la grossesse, source hors INESSS nommée", t.r.s === "clm" && E.SRC.clm.hors && t.noms.join() === "cefadroxil,nitro,fosfo", t.noms);
  t = ev("chlamydia", { age: 25, v: "ct", g: "t1" }); verifier("Antibiotiques : chlamydia et grossesse, azithromycine sans doxycycline", t.noms[0] === "azithro" && !t.noms.includes("doxy"), t.noms);
  t = ev("eampoc", { age: 70, v: "fai", r: S("mac"), md: S("warf") }); verifier("Antibiotiques : macrolide récent et warfarine, les macrolides et le TMP-SMX descendent", t.noms.slice(0, 2).join() === "amox,doxy", t.noms);
  const { ctx, p, erreurs } = await ouvrir(nav, "/antibiotiques/", { largeur: 390 });
  const rq = createRequire(import.meta.url), ecarts = rq("../outils/antibiotiques/notes.cjs").verifier(rq("../antibiotiques/note.js")); verifier("Antibiotiques : douze notes inventées bien lues", !ecarts.length, ecarts);
  const NT = rq("../outils/antibiotiques/notes.cjs"); await p.click("#coller summary"); await p.fill("#colle", NT[1][0]); await p.click("#lire-note"); await p.click("[data-opt]");
  const nt = await p.inputValue("#note-txt"); verifier("Antibiotiques : note collée, patient rempli et note complète", (await p.inputValue("#age")) === "72" && (await p.inputValue("#pen")) === "ifa" && /Identification\n- Femme de 72 ans/.test(nt) && /Médication pertinente\n- Warfarine \(Coumadin\) 4 mg/.test(nt) && /1- Cystite aiguë non compliquée/.test(nt) && /Plan\n- Nitrofurantoïne/.test(nt) && !/Impression : infection/.test(nt), nt);
  verifier("Antibiotiques : effet de chaque médicament nommé", /sulfaméthoxazole \(Septra\) : augmente le RNI/.test(await p.textContent("#liste-rx")), await p.textContent("#liste-rx"));
  await p.click('#liste-rx [data-oter="warfarine"]'); await p.fill("#cherche-rx", "cipralex"); await p.press("#cherche-rx", "Enter"); verifier("Antibiotiques : retrait et recherche d'un médicament", (await p.locator('#medic .on[data-k="warf"]').count()) === 0 && /Escitalopram \(Cipralex\)/.test(await p.textContent("#liste-rx")), await p.textContent("#liste-rx"));
  await p.fill("#colle", NT[9][0]); await p.click("#lire-note"); await p.click('[data-opt="sans"]'); verifier("Antibiotiques : note sans antibiotique", /Pas d'antibiotique/.test(await p.inputValue("#note-txt")) && await p.isHidden("#ordo-rx"), await p.inputValue("#note-txt"));
  await p.click(".effacer"); await p.click("#raison-changer");
  await p.fill("#cherche", "bronchite > 14j"); const l = await p.locator(".res").allTextContents();
  verifier("Antibiotiques : « bronchite > 14j » trouve la bronchite", l.length === 2 && l.every(x => x.startsWith("Bronchite")), l);
  await p.fill("#cherche", "OMA non perforée"); await p.press("#cherche", "Enter"); await p.fill("#age", "3"); await p.fill("#poids", "15"); await p.click("[data-opt]");
  verifier("Antibiotiques : ordonnance et note", (await p.inputValue("#ordo-txt")).startsWith("Amoxicilline (Amoxil) 250 mg/5 ml : 13,5 ml") && /3 ans, 15 kg/.test(await p.inputValue("#note-txt")), await p.inputValue("#note-txt"));
  await p.fill("#jours", "7"); verifier("Antibiotiques : durée modifiable, quantité recalculée", /7 jours\. Quantité : 189 ml/.test(await p.inputValue("#ordo-txt")), await p.inputValue("#ordo-txt"));
  await p.selectOption("#pen", "choc"); verifier("Antibiotiques : une option écartée retire l'ordonnance", await p.isHidden("#ordo") && /Amoxicilline/.test(await p.textContent(".ecartees")));
  let casse = [];
  for (const r of E.RAISONS) { await p.goto(BASE + "/antibiotiques/#" + r.id); for (const b of await p.locator("#var .pil").all()) { await b.click(); if (!(await p.textContent("#sortie")).trim() || /undefined|NaN|null/.test(await p.textContent("#sortie"))) casse.push(r.id); } }
  verifier("Antibiotiques : chaque raison et chaque variante s'affichent", !casse.length, casse);
  verifier("Antibiotiques : aucun débordement à 390 px, aucune erreur, page non indexée", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !erreurs.length && lire("antibiotiques/index.html").includes('content="noindex, nofollow"'), erreurs);
  await ctx.close();
}

/* Suivi du TDAH : critères du DSM-5 selon l'âge, conduites, options de médication classées (outils/tdah/data.py → donnees.js), prochaine
   étape de dose et note. Les doses de départ et maximales sont recopiées ici du tableau CADDRA de mai 2026 : un écart doit faire échouer. */
const donneesTDAH = () => JSON.parse(lire("tdah/donnees.js").replace(/^\/\*[\s\S]*?\*\/\s*window\.TDAH = /, "").replace(/;\s*$/, ""));
async function tdah(nav) {
  const D = donneesTDAH();
  // Tableau CADDRA, mai 2026 : [intention enfant, ado, adulte], maximum en mg par jour [enfant, ado, adulte].
  const CADDRA = { adderall: [[1, 1, 1], [30, 30, 30]], dyanavel: [[1, 2, 1], [20, 20, 20]], vyvanse: [[1, 1, 1], [60, 60, 60]], spansule: [[2, 2, 2], [30, 30, 50]], dexedrine: [[2, 2, 2], [30, 30, 50]],
    biphentin: [[1, 1, 1], [60, 60, 80]], concerta: [[1, 1, 1], [54, 54, 72]], foquest: [[1, 1, 1], [70, 70, 100]], jornay: [[1, 2, 2], [100, 100, 100]], quillivant: [[1, 2, 2], [60, 60, 60]],
    ritalin: [[2, 2, 2], [60, 60, 60]], atx: [[2, 2, 2], [100, 100, 100]], gxr: [[2, 2, 3], [4, 7, 4]] };
  const G = ["enfant", "ado", "adulte"];
  verifier("TDAH, données : intentions et maximums identiques au tableau CADDRA de mai 2026 (13 médicaments, 3 groupes d'âge)",
    D.meds.length === 13 && D.meds.every(m => CADDRA[m.id] && G.every((g, i) => m.intention[g] === CADDRA[m.id][0][i] && m.max[g] === CADDRA[m.id][1][i])), D.meds.filter(m => !CADDRA[m.id]).map(m => m.id));
  verifier("TDAH, données : chaque source a un lien https ; chaque règle, conduite et élément cite une source connue",
    Object.values(D.sources).every(s => /^https:\/\//.test(s[1])) && D.regles.every(r => r.src.length && r.src.every(k => D.sources[k])) && D.items.every(i => i[7].length && i[7].every(k => D.sources[k]))
    && D.questions.every(q => Object.values(q.conduites).flat().every(c => c.src.length && c.src.every(k => D.sources[k]))) && Object.values(D.examen).every(c => c.src.every(k => D.sources[k])));
  const { ctx, p, erreurs } = await ouvrir(nav, "/tdah/", { largeur: 390 });
  const etat = () => p.evaluate(() => {
    const t = (n, s) => (n.querySelector(s) || {}).textContent || "", g = {};
    let c = "";
    document.querySelectorAll(".bloc.options .st-g, .bloc.options .item.med").forEach(n => { if (n.matches(".st-g")) g[c = n.textContent] = []; else g[c].push(n.querySelector(".ti").textContent); });
    return { g, un: g["1re intention"] || [], deux: g["2e intention"] || [], ecarte: g["Écartés pour ce patient"] || [], sur: document.getElementById("sur").textContent, vide: t(document, "#sortie .vide"),
      dsm: t(document, ".dsm-e"), etape: t(document, ".etape-t") + " | " + t(document, ".etape-c .txt"), bouton: t(document, ".etape-c .retenir"), voies: [...document.querySelectorAll(".voie .retenir")].map(b => (t(b.closest(".voie"), ".voie-t") + " > " + b.textContent)), stop: !!document.querySelector(".note-r.stop"),
      conduites: [...document.querySelectorAll(".bloc.conduite .alerte")].map(a => t(a, ".niv") + " | " + t(a, ".quoi") + " | " + t(a, ".txt")), questions: [...document.querySelectorAll(".q[data-q]:not([hidden])")].filter(q => !q.closest("fieldset[hidden]")).map(q => q.dataset.q),
      doses: [...document.querySelectorAll(".plan-c .prises label:first-child option")].map(o => o.textContent), assoc: [...document.querySelectorAll(".bloc.retenu .alerte")].map(a => t(a, ".niv") + " | " + t(a, ".quoi") + " | " + t(a, ".txt")), plan: [...document.querySelectorAll(".plan-c")].map(c => t(c, ".plan-n") + " | " + t(c, ".verbe")), note: (document.getElementById("note-texte") || {}).value || "",
      sources: [...document.querySelectorAll(".item, .alerte")].every(li => li.querySelectorAll(".src a[href^='https://']").length > 0), deborde: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  const visite = async (type, age, { ans, med, dose, meds = med ? [[med, dose]] : [], q = {}, c = [], d = [], essais = {}, champs = {}, radios = {}, normal } = {}) => {
    await p.click("button[type=reset]"); await p.waitForTimeout(40);
    if (type) await p.check(`input[name="type"][value="${type}"]`);
    if (age) await p.check(`input[name="age"][value="${age}"]`);
    if (ans) await p.fill("#ans", String(ans));
    for (const [i, [id, d]] of meds.entries()) {
      if (i) await p.click("#plus-act");
      await p.selectOption("#act-" + i, id);
      for (const [k, v] of Object.entries(typeof d === "object" ? d : d ? { am: d } : {})) await p.selectOption(`#act-${i}-${k}`, String(v));
    }
    if (normal) await p.click("#normal");
    for (const k in q) await p.check(`input[name="q_${k}"][value="${q[k]}"]`);
    for (const k of c) await p.check(`input[name="c"][value="${k}"]`);
    for (const k of d) await p.check(`input[name="d"][value="${k}"]`);
    for (const [i, [id, o]] of Object.entries(essais).entries()) {
      await p.click("#plus-ess"); await p.selectOption("#ess-" + i, id);
      if (o.dose) await p.selectOption(`#ess-${i}-dose`, String(o.dose));
      if (o.nom) await p.fill(`#ess-${i}-nom`, o.nom);
      for (const k of o.res || []) await p.check(`#ess-${i}-${k}`);
    }
    for (const k in radios) await p.check(`input[name="${k}"][value="${radios[k]}"]`);
    for (const k in champs) await p.fill("#" + k, String(champs[k]));
    await p.waitForTimeout(60); return etat();
  };
  const CR = ["cr_debut", "cr_duree", "cr_ctx", "cr_fct", "cr_autre"], I5 = ["i1", "i2", "i4", "i5", "i8"];
  let e = await etat();
  verifier("TDAH : au départ, l'outil demande la visite et l'âge", /type de visite et l'âge/.test(e.vide) && !e.un.length, e.vide);
  e = await visite("eval", null, { ans: 4 });
  verifier("TDAH, 4 ans : aucun médicament ni note, mesures psychosociales d'abord", e.sur === "Moins de 6 ans" && !e.un.length && !e.note && await p.locator(".bloc.petit .alerte").count() === 4 && await p.locator("#doc-feuille").count() === 1, e);
  e = await visite("eval", null, { ans: 9, d: [...I5, ...CR] });
  verifier("TDAH, 9 ans : 5 symptômes d'inattention sous le seuil de 6", /sous le seuil/.test(e.dsm), e.dsm);
  await p.check('input[name="d"][value="i9"]'); e = await etat();
  verifier("TDAH, 9 ans : 6 symptômes et critères B à E → présentation inattentive prédominante", /remplis : présentation inattentive prédominante/.test(e.dsm), e.dsm);
  verifier("TDAH, 6 à 12 ans : 1re intention = les 8 stimulants à longue action approuvés pour l'âge", e.un.slice().sort().join() === "Adderall XR,Biphentin,Concerta,Dyanavel XR,Foquest,Jornay PM,Quillivant ER,Vyvanse" && e.deux.includes("Atomoxétine") && e.deux.includes("Guanfacine XR"), e.g);
  verifier("TDAH : chaque ligne a au moins une source (lien https), sans défilement horizontal à 390 px", e.sources && !e.deborde, e.deborde);
  e = await visite("eval", null, { ans: 17, d: [...I5, ...CR] });
  verifier("TDAH, 17 ans : 5 symptômes suffisent ; Dyanavel, Jornay et Quillivant passent en 2e intention", /remplis/.test(e.dsm) && e.un.slice().sort().join() === "Adderall XR,Biphentin,Concerta,Foquest,Vyvanse" && ["Dyanavel XR", "Jornay PM", "Quillivant ER"].every(x => e.deux.includes(x)), e);
  e = await visite("eval", "adulte");
  verifier("TDAH, adulte : Dyanavel en 1re intention, guanfacine hors indication", e.un.includes("Dyanavel XR") && (e.g["Hors indication, avis spécialisé"] || []).join() === "Guanfacine XR", e.g);
  const STIM = ["Adderall XR", "Biphentin", "Concerta", "Dexedrine Spansule", "Dexedrine, comprimés", "Dyanavel XR", "Foquest", "Jornay PM", "Méthylphénidate à courte action", "Quillivant ER", "Vyvanse"];
  for (const [k, attendus] of [["imao", [...STIM, "Atomoxétine"]], ["glau", [...STIM, "Atomoxétine"]], ["thyr", [...STIM, "Atomoxétine"]], ["pheo", [...STIM, "Atomoxétine"]], ["hta", [...STIM, "Atomoxétine"]], ["cardio", [...STIM, "Atomoxétine"]], ["psych", STIM], ["inobs", ["Guanfacine XR"]]]) {
    e = await visite("eval", "ado", { c: [k] });
    verifier(`TDAH, contre-indication « ${D.court[k]} » : les bons médicaments sont écartés`, e.ecarte.slice().sort().join() === attendus.slice().sort().join(), e.ecarte);
  }
  e = await visite("eval", "adulte", { c: ["tics", "anx"] });
  verifier("TDAH : tics et anxiété n'écartent aucun stimulant (CADDRA)", !e.ecarte.length, e.ecarte);
  e = await visite("eval", "enfant", { radios: { avale: "non" } });
  verifier("TDAH : ne peut avaler un comprimé entier → Concerta, atomoxétine et guanfacine écartés", e.ecarte.slice().sort().join() === "Atomoxétine,Concerta,Guanfacine XR", e.ecarte);
  e = await visite("ajust", "adulte", { essais: { mph: { res: ["manque"] } } });
  verifier("TDAH, échec du méthylphénidate : les amphétamines à longue action restent seules en 1re intention", e.un.slice().sort().join() === "Adderall XR,Dyanavel XR,Vyvanse", e.g);
  // Prochaine étape
  const et = async (o, age = "adulte") => { const x = await visite("ajust", age, Object.assign({ normal: true }, o)); return x; };
  e = await et({ med: "concerta", dose: 36, q: { rep: "part" } });
  verifier("TDAH, Concerta 36 mg, réponse partielle : monter à 54 mg", /^Monter au palier suivant/.test(e.etape) && /Concerta 54 mg/.test(e.bouton), e);
  await p.click(".etape-c .retenir"); await p.click('[data-imp="partiel"]'); await p.click('[data-rv="4 sem"]'); e = await etat();
  verifier("TDAH : la dose retenue s'écrit au plan de la note", /\n\nIMPRESSION\n• TDAH partiellement maîtrisé\n\nPLAN\n• Augmenter Concerta à 54 mg le matin\n• RV 4 sem$/.test(e.note), e.note);
  verifier("TDAH : la liste des doses s'arrête au maximum de l'âge", e.doses[e.doses.length - 1] === "72", e.doses);
  for (const [nom, o, age, titre, bouton] of [
    ["Concerta 54 mg à 10 ans, réponse nulle : maximum atteint", { med: "concerta", dose: 54, q: { rep: "nul" } }, "enfant", /^Dose maximale atteinte/, /^$/],
    ["Concerta 72 mg à 15 ans : dose au-delà du maximum", { med: "concerta", dose: 72 }, "ado", /^Dose au-delà du maximum/, /> 54 mg le matin/],
    ["Vyvanse 30 mg, bonne réponse, effets limitants : la baisse reste offerte", { med: "vyvanse", dose: 30, q: { ei: "lim" } }, "adulte", /^Revoir l'agent \| .*autre classe.*autre libération/, /^Réduire Vyvanse à > 20 mg/],
    ["Vyvanse 30 mg, réponse nulle, effets limitants : autre classe", { med: "vyvanse", dose: 30, q: { ei: "lim", rep: "nul" } }, "adulte", /^Revoir l'agent/, /^Autre classe de stimulants > Concerta 18 mg/],
    ["Dexedrine 15 mg BID chez l'adulte, réponse partielle : palier de 5 mg, prise au choix", { med: "dexedrine", dose: { am: 15, midi: 15 }, q: { rep: "part" } }, "adulte", /^Monter/, /> 15 mg le matin, 20 mg le midi/],
    ["TA 146/92 : pas de palier de plus", { med: "vyvanse", dose: 30, q: { rep: "part" }, champs: { tas: 146, tad: 92 } }, "adulte", /^Attendre avant d'augmenter \| .*TA ou FC élevée/, /^$/],
    ["perte de poids : pas de palier de plus", { med: "vyvanse", dose: 30, q: { rep: "part", app: "perte" } }, "enfant", /^Attendre avant d'augmenter \| .*perte de poids/, /^$/],
    ["symptômes cardiaques : l'urgence d'abord", { med: "vyvanse", dose: 30, q: { rep: "part", card: "oui" } }, "adulte", /^Régler l'urgence d'abord/, /^$/],
    ["traitement actuel contre-indiqué : le revoir, jamais le poursuivre", { med: "vyvanse", dose: 30, c: ["imao"] }, "adulte", /^Revoir le traitement actuel \| .*IMAO/, /^$/],
    ["atomoxétine 25 mg à 40 kg : palier de 40 mg", { med: "atx", dose: 25, q: { rep: "part" }, champs: { poids: 40 } }, "enfant", /^Monter/, /40 mg/],
    ["atomoxétine 25 mg sans poids : demander le poids", { med: "atx", dose: 25, q: { rep: "part" } }, "enfant", /^Entrer le poids/, /^$/],
    ["guanfacine 4 mg à 9 ans : maximum atteint", { med: "gxr", dose: 4, q: { rep: "part" } }, "enfant", /^Dose maximale atteinte/, /^$/],
    ["bonne réponse : garder la dose", { med: "foquest", dose: 45 }, "adulte", /^Garder la même dose/, /Poursuivre Foquest 45 mg/]]) {
    e = await et(o, age);
    verifier("TDAH, " + nom, titre.test(e.etape) && (bouton.test(e.bouton) || e.voies.some(v => bouton.test(v))), [e.etape, e.bouton, e.voies]);
  }
  e = await visite("eval", "adulte", { normal: true, q: { suic: "plan" } });
  verifier("TDAH, idées suicidaires avec plan : urgence en premier, et rien ne se commence", /1 866 APPELLE/.test(e.conduites[0] || "") && e.stop, e.conduites);
  e = await visite("eval", "ado", { champs: { tas: 134, tad: 80 } });
  verifier("TDAH, 13 à 17 ans, TA 134/80 : au-dessus de 130/85, rien ne se commence", /^Avant de poursuivre \| TA 134\/80/.test(e.conduites[0] || "") && e.stop, e.conduites);
  // Aucune option ni dose retenue ne dépasse le maximum, à tous les âges.
  const trop = [];
  for (const g of G) for (const m of D.meds) {
    await visite("eval", g, m.id === "atx" ? { champs: { poids: 40 } } : {});
    await p.click(`.retenir[data-med="${m.id}"]`); await p.waitForTimeout(20);
    const v = await p.evaluate(() => [...document.querySelectorAll(".plan-c select option")].map(o => +o.value));
    if (!v.length || v.some(x => x > (m.id === "atx" ? 56 : CADDRA[m.id][1][G.indexOf(g)]) + 1e-6)) trop.push([g, m.id, v]);
  }
  verifier("TDAH : aucune dose offerte ne dépasse le maximum (13 médicaments, 3 groupes d'âge)", !trop.length, trop);
  // Plusieurs médicaments, une dose par prise, vérification de l'association.
  e = await visite("ajust", "ado", { normal: true, meds: [["concerta", 36], ["ritalin", { pm: 10 }]], q: { rep: "part" } });
  verifier("TDAH, deux médicaments : note, total de la molécule sous le maximum, appoint de courte action reconnu", e.note.includes("MÉDICATION ACTUELLE\n• Concerta 36 mg le matin\n• Méthylphénidate à courte action 10 mg en PM\n") && e.assoc.some(x => /^À noter \| Appoint de courte action/.test(x)) && e.assoc.some(x => /Total de méthylphénidate \| 46 mg\/j, sous le maximum de 60/.test(x)) && /^Maximum atteint avec l'association/.test(e.etape) && !e.bouton, [e.etape, e.note, e.assoc, e.bouton]);
  e = await visite("ajust", "adulte", { normal: true, meds: [["concerta", 54], ["ritalin", { midi: 10, pm: 10 }]] });
  verifier("TDAH, Concerta 54 mg et 20 mg de courte action : total au-delà de 72 mg/j, averti", e.assoc.some(x => /^Avant de poursuivre \| Dose au-delà/.test(x) && /74 mg\/j au total, maximum 72/.test(x)) && /^Dose au-delà du maximum/.test(e.etape), [e.assoc, e.etape]);
  await p.click('[data-poursuivre="concerta"]'); await p.click('[data-cesser="ritalin"]'); await p.click('.retenir[data-med="gxr"]'); e = await etat();
  verifier("TDAH : poursuivre l'un, cesser l'autre, ajouter un troisième ; la note le dit et l'association hors indication est signalée", /\nPLAN\n• Poursuivre Concerta 54 mg le matin\n• Débuter Guanfacine XR 1 mg le matin\n• Cesser Méthylphénidate à courte action$/.test(e.note) && e.assoc.length === 1 && /Guanfacine (\(Intuniv\) )?et stimulant chez l'adulte/.test(e.assoc[0]), [e.note, e.assoc]);
  await p.selectOption("#plan-gxr-am", ""); await p.selectOption("#plan-gxr-soir", "2"); await p.selectOption("#plan-concerta-am", "36"); e = await etat();
  verifier("TDAH : une dose du plan se change prise par prise", e.note.includes("PLAN\n• Réduire Concerta à 36 mg le matin\n• Débuter Guanfacine XR 2 mg le soir\n"), e.note);
  for (const [nom, age, meds, attendu] of [["guanfacine 5 mg en appoint à 15 ans", "ado", [["vyvanse", 40], ["gxr", { soir: 5 }]], /Guanfacine XR : 5 mg\/j au total, maximum 4 mg\/j en appoint/], ["atomoxétine et stimulant", "adulte", [["vyvanse", 40], ["atx", 40]], /Association non approuvée, réservée aux cas complexes/],
    ["deux classes de stimulants", "adulte", [["vyvanse", 40], ["concerta", 36]], /Effets sympathiques additifs/], ["deux longues actions de la même classe", "adulte", [["concerta", 36], ["foquest", 25]], /doublon/], ["Vyvanse et Dexedrine", "adulte", [["vyvanse", 40], ["dexedrine", { pm: 5 }]], /ne s'additionnent pas/]]) {
    e = await visite("suivi", age, { meds }); verifier("TDAH, association signalée avec sa source : " + nom, e.assoc.some(x => attendu.test(x)) && e.sources, e.assoc);
  }
  e = await visite("ajust", "ado", { normal: true, meds: [["vyvanse", 40], ["gxr", { soir: 3 }]], q: { rep: "part" } });
  await p.click('[data-vise="gxr"]'); e = await etat();
  verifier("TDAH : choisir le médicament à ajuster ; la guanfacine en appoint s'arrête à 4 mg et garde sa prise du soir", /4 mg\/j avec les autres/.test(e.etape) && /Guanfacine XR 4 mg le soir/.test(e.bouton), [e.etape, e.bouton]);
  e = await visite("ajust", "adulte", { normal: true, meds: [["ritalin", { am: 20, midi: 10 }]], q: { rep: "part" } });
  verifier("TDAH, prises inégales : chaque prise peut recevoir le palier, sans choix d'office", !e.bouton && ["> 20 mg BID", "> 30 mg le matin, 10 mg le midi", "> 20 mg le matin, 10 mg le midi, 5 mg en PM"].every(x => e.voies.some(v => v.includes(x))) && e.note.includes("20 mg le matin, 10 mg le midi (30 mg/j)"), [e.bouton, e.note]);
  // Essais antérieurs : produit, dose, raison.
  e = await visite("eval", "adulte", { essais: { concerta: { dose: 36, res: ["manque"] }, vyvanse: { dose: 30, res: ["ei", "f-ins", "f-app"] }, autre: { nom: "bupropion 150 mg", res: ["manque"] } } });
  verifier("TDAH, essais antérieurs : dose et raison de l'échec dans la note", e.note.includes("ESSAIS ANTÉRIEURS\n• Concerta 36 mg/j : manque d'effet\n• Vyvanse 30 mg/j : effets secondaires (perte d'appétit ou de poids, insomnie)\n• bupropion 150 mg : manque d'effet"), e.note);
  verifier("TDAH, essais antérieurs : manque d'effet écarte la classe de la 1re intention, effets secondaires seulement le produit", e.un.slice().sort().join() === "Adderall XR,Dyanavel XR" && ["Vyvanse", "Concerta", "Foquest"].every(x => (e.g["Déjà essayés"] || []).includes(x)) && (await p.textContent('.item.med:has([data-med="concerta"]) .motifs')).includes("sous le maximum de 72 mg/j"), e.g);
  await p.click('[data-oter="e0"]'); e = await etat();
  verifier("TDAH : retirer un essai le retire de la note et rend la classe", !e.note.includes("Concerta") && e.un.includes("Concerta") && e.note.includes("Vyvanse 30 mg/j") && !e.deborde, e.note);
  e = await visite("suivi", "enfant");
  verifier("TDAH : pas de question de conduite automobile, de consommation ni de grossesse chez l'enfant", !e.questions.some(q => ["cond", "cons", "gros", "det"].includes(q)) && e.questions.includes("app"), e.questions);
  e = await visite("eval", null, { ans: 9, normal: true, champs: { tas: 104, tad: 62, fc: 84, poids: 28, taille: 133 } });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await p.click("#copier"); await p.waitForTimeout(200);
  const copie = await p.evaluate(() => navigator.clipboard.readText());
  verifier("TDAH : « Copier la note » copie la note (âge, réponses, examen, IMC)", copie === (await etat()).note && /^Évaluation TDAH : 9 ans\n\nATCD PERTINENTS\n• Pas d'ATCD fam\. de mort subite\n\nFONCTIONNEMENT\n• Fonctionnement bon\n\nSANTÉ PHYSIQUE\n• Sommeil bon, pas de sx cardiaques\n[\s\S]*\n\nEXAMEN\n• TA 104\/62, FC 84, poids 28 kg, taille 133 cm, IMC 15,8$/.test(copie), copie);
  // Prochaine étape : chaque changement proposé est un bouton qui s'écrit au plan.
  const voie = async (cle, o, age) => { const x = await visite("ajust", age, Object.assign({ normal: true }, o)), n = p.locator(`[data-voie^="${cle}"]`).first(), t = await n.count() ? await n.textContent() : ""; if (t) { await n.click(); return { t, note: (await etat()).note, avant: x }; } return { t, note: "", avant: x }; };
  let w = await voie("appoint", { med: "vyvanse", dose: 40, q: { duree: "court" } }, "adulte");
  verifier("TDAH, Vyvanse 40 mg, effet trop court : petite dose de la même molécule en PM, écrite au plan", w.t === "2,5 mg en PM" && w.avant.voies.filter(v => /^Ajouter en fin de journée : Dexedrine, comprimés > (2,5|5) mg en PM$/.test(v)).length === 2 && w.note.endsWith("PLAN\n• Poursuivre Vyvanse 40 mg le matin\n• Débuter Dexedrine, comprimés 2,5 mg en PM"), w);
  await p.locator('[data-voie^="appoint"]').first().click(); e = await etat();
  verifier("TDAH : un second clic retire l'appoint du plan", !/PLAN/.test(e.note) && e.note === w.avant.note, e.note);
  w = await voie("longue", { med: "biphentin", dose: 20, q: { rep: "part", duree: "court" } }, "adulte");
  verifier("TDAH, effet trop court et réponse partielle : palier, appoint et libération plus longue offerts ensemble", /^Monter au palier suivant/.test(w.avant.etape) && await p.locator('[data-voie^="appoint"]').count() === 1 && /\n• Débuter (Concerta|Foquest) .*\n• Cesser Biphentin$/.test(w.note), w);
  for (const [nom, o, age] of [["TA élevée", { champs: { tas: 146, tad: 92 } }, "adulte"], ["perte de poids", { q: { app: "perte" } }, "enfant"], ["consommation problématique", { q: { cons: "prob" } }, "ado"]]) {
    w = await voie("appoint", { med: "vyvanse", dose: 40, ...o, q: { duree: "court", ...o.q } }, age); verifier("TDAH, effet trop court avec " + nom + " : aucun appoint de courte action", !w.t, w);
  }
  w = await voie("gxr", { med: "concerta", dose: 54, q: { rep: "part" } }, "enfant");
  verifier("TDAH, Concerta au maximum à 6 à 12 ans : guanfacine en appoint, sans dépasser", /\n• Poursuivre Concerta 54 mg le matin\n• Débuter Guanfacine XR 1 mg le matin$/.test(w.note) && w.avant.voies.includes("Ajouter Guanfacine XR 1 mg > Le soir"), w);
  w = await voie("tot", { med: "foquest", dose: 45, q: { duree: "long" } }, "adulte");
  verifier("TDAH, effet trop long : devancer la prise s'écrit au plan ; une libération plus courte est offerte", /\n• Prendre Foquest plus tôt dans la journée$/.test(w.note) && await p.locator('[data-voie^="courte"]').count() > 2, w);
  e = await visite("ajust", "adulte", { med: "vyvanse", dose: 40, normal: true, q: { rep: "perdu" } });
  verifier("TDAH, effet perdu : une pause plutôt qu'une hausse (CADDRA)", /pause du stimulant plutôt qu'une hausse/.test(e.etape) && e.voies.join() === " > Pause du stimulant" && /Poursuivre Vyvanse 40 mg/.test(e.bouton), [e.etape, e.voies]);
  e = await visite("ajust", "adulte", { med: "vyvanse", dose: 40, normal: true, champs: { fc: 130, poids: 60, poids0: 66 } });
  verifier("TDAH : aucun seuil maison pour la FC ou la perte de poids de l'adulte", !e.conduites.length, e.conduites);
  e = await visite("ajust", "enfant", { med: "concerta", dose: 36, normal: true, q: { fcj: "haute" } });
  verifier("TDAH : TA ou FC jugée trop élevée : guanfacine offerte de 6 à 17 ans, aucune hausse", /^Évaluer la TA et la FC/.test(e.etape) && e.voies.join() === "Agent non stimulant > Guanfacine XR 1 mg le matin (2e intention)", [e.etape, e.voies]);
  // HEADS et section confidentielle (13 à 17 ans).
  e = await visite("suivi", "enfant"); verifier("TDAH : pas d'entrevue HEADS avant 13 ans", !await p.isVisible("#grp-heads") && !await p.locator("#copier-sans").count(), e.sur);
  e = await visite("suivi", "ado", { med: "concerta", dose: 36, normal: true, q: { cons: "leg" }, c: ["tus"] });
  await p.check('input[name="h_maison"][value="viol"]'); await p.check('input[name="h_ecole"][value="ras"]'); await p.check('input[name="h_ecole"][value="intim"]'); await p.fill("#ht-suic", "en deuil."); await p.click("#heads-ras"); await p.waitForTimeout(60); e = await etat();
  const [publique, privee] = e.note.split("HEADS (CONFIDENTIEL)");
  verifier("TDAH, HEADS : violence → signalement au DPJ en premier, sans bloquer le traitement", /DPJ/.test(e.conduites[0] || "") && !/Régler l'urgence/.test(e.etape) && !e.stop, [e.conduites, e.etape]);
  verifier("TDAH, HEADS : « Rien à signaler » s'efface devant un élément coché et ne remplace pas un texte", /• École ou emploi : intimidation ou cyberintimidation\n/.test(privee) && /• Suicide et humeur : en deuil\n/.test(privee) && /• Alimentation : rien à signaler/.test(privee), privee);
  verifier("TDAH, 13 à 17 ans : consommation, grossesse, détournement et idées suicidaires seulement dans la section confidentielle", ["consommation", "idées suicidaires", "détournement", "usage d'une substance", "Violence"].every(x => !publique.toLowerCase().includes(x.toLowerCase())) && /Pas d'idées suicidaires, consommation occasionnelle, pas de détournement/.test(privee) && /trouble de l'usage/.test(privee), e.note);
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  await p.click("#copier-sans"); await p.waitForTimeout(200);
  verifier("TDAH : « Copier sans HEADS » copie la note sans la section confidentielle", (await p.evaluate(() => navigator.clipboard.readText())) === publique.trim(), publique);
  // Mesures, feuille et lettres.
  await p.click('.mes summary:has-text("À l\'école")'); await p.click('[data-ess="ecole"]'); await p.click('.mes summary:has-text("Lettre pour l\'école")');
  let lettre = await p.inputValue("#doc-ecole");
  verifier("TDAH, lettre pour l'école : mesures cochées, sans nommer le TDAH ni le traitement, ni rien de confidentiel", /Place assise près de l'enseignant/.test(lettre) && !/TDAH|hyperactivité|traitement|Concerta|deuil|violence/i.test(lettre) && /un problème de santé qui nuit à son attention/.test(lettre), lettre);
  await p.check('[data-opt="ecole-diag"]'); lettre = await p.inputValue("#doc-ecole");
  await p.fill("#doc-ecole", lettre + "\nAjout"); await p.click('[data-rv="3 mois"]');
  verifier("TDAH, lettre : le diagnostic se nomme au choix, et un texte retouché reste", /\(TDAH\)/.test(lettre) && (await p.inputValue("#doc-ecole")).endsWith("\nAjout"), lettre);
  await p.click('[data-copierdoc="ecole"]'); await p.waitForTimeout(150); e = await etat();
  verifier("TDAH : la lettre copiée et les mesures s'inscrivent au plan", (await p.evaluate(() => navigator.clipboard.readText())).endsWith("Ajout") && /• Mesures à l'école : place près de l'enseignant ;/.test(e.note) && /• Remis : lettre pour l'école\n/.test(e.note) && !e.deborde, e.note);
  await p.click('[data-refaire="ecole"]'); verifier("TDAH : « Refaire » reprend la lettre à partir des cases", !(await p.inputValue("#doc-ecole")).includes("Ajout"), "");
  e = await visite("suivi", "adulte", { med: "vyvanse", dose: 40 });
  verifier("TDAH, adulte : lettres pour les études et l'employeur, pas pour l'école", (await p.locator(".doc-texte").evaluateAll(l => l.map(x => x.id).join())) === "doc-feuille,doc-etudes,doc-travail" && e.sources, "");
  verifier("TDAH, données : HEADS et mesures citent des sources connues, chaque mesure a une phrase", D.heads.every(h => h[2].every(i => !i[2] || i[2].src.every(k => D.sources[k]))) && D.mesures.every(g => g[3].every(k => D.sources[k]) && g[5].every(x => x[2] && x[2].endsWith("."))), "");
  /* note collée et autres médicaments */
  const rqT = createRequire(import.meta.url), NT = rqT("../outils/tdah/notes.cjs"), eT = NT.verifier(rqT("../tdah/note.js")); verifier("TDAH : dix notes inventées bien lues", !eT.length, eT);
  const colleT = async n => { if (!await p.locator("#colle").isVisible()) await p.click("#coller summary"); await p.fill("#colle", NT.N[n][0]); await p.click("#lire-note"); await p.waitForTimeout(80); return etat(); };
  await p.goto(p.url()); e = await colleT(0);
  verifier("TDAH, note collée : visite remplie, conduite proposée, phrases gardées sans doublon", await p.locator('input[name="type"][value="ajust"]').isChecked() && e.voies.some(v => /Dexedrine/.test(v)) && ["RAISON DE CONSULTATION\n• Suivi TDAH\n", "HMA\n• Bonne réponse en AM", "EXAMEN\n• TA 124/78, FC 76, poids 78 kg"].every(x => e.note.includes(x)) && (e.note.match(/124\/78/g) || []).length === 1 && !/RÉPONSE ET FONCTIONNEMENT/.test(e.note) && !e.deborde, e.note);
  e = await colleT(8); { const [pub, conf] = e.note.split("HEADS (CONFIDENTIEL)"); verifier("TDAH, note collée d'un adolescent : cannabis, idées suicidaires et partage seulement au confidentiel", !/cannabis|suicid|partage/i.test(pub) && /cannabis/.test(conf) && /54 kg/.test(pub), e.note); }
  e = await colleT(7); const rxT = await p.locator(".v-rx").innerText(), cocheT = k => p.locator('input[name="c"][value="' + k + '"]').isChecked();
  verifier("TDAH, autres médicaments : effet de chacun avec sa source, cases du profil cochées", /Bradycardie, bloc AV/i.test(rxT) && /n'augmenter qu'après 14 jours/.test(rxT) && /Monographie, Intuniv/.test(rxT) && await cocheT("bblo") && await cocheT("cyp2d6"), rxT);
  await p.fill("#rx-autres .v-cherche", "biaxin"); await p.click("#rx-autres .v-trouve button"); await p.click('[data-oter-rx="metoprolol"]'); e = await etat();
  verifier("TDAH, autres médicaments : ajout par nom commercial écrit à la note, retrait qui décoche le profil", /• Clarithromycine/.test(e.note) && await cocheT("cyp3a4") && !await cocheT("bblo"), e.note);
  verifier("TDAH : aucune erreur de script, page non indexée", erreurs.length === 0 && lire("tdah/index.html").includes('content="noindex, nofollow"'), erreurs);
  await ctx.close();
}

/* Migraine (outil de l'INESSS) : plan de traitement. Crise : AINS, acétaminophène, triptans et naproxène-sumatriptan classés selon les cotes
   (gépants seulement après l'échec de 2 triptans ou si tous les triptans sont écartés); prophylaxie de 1re ligne parmi les molécules favorables
   au type de migraine coché; 2e ligne après l'échec de 2 classes; produits de santé naturels à part; plan suggéré et interactions. */
async function migraine(nav) {
  const D = donneesMIG(), ligne = id => D.lignes.find(l => l.id === id), ordre = D.molecules.map(m => m.id);
  const coteDe = (id, m) => ((ligne(id).c[m] || {}).cote || "");
  const fav = (id, m) => ["O", "OO"].includes(coteDe(id, m));
  const TRIP = D.molecules.filter(m => m.famille === "triptan").map(m => m.id);
  const classer = (ids, filtre) => D.molecules.filter(filtre).map(m => {
    let pts = 0, nX = 0, nOO = 0, xx = false;
    for (const id of ids) { const c = ligne(id).c[m.id] || {}; if (!c.cote) continue; if (c.cote === "XX") xx = true; else { const f = fine(c); pts += f; nX += f < 0; nOO += f >= 2; } }
    return { id: m.id, dci: m.dci, pts, nX, nOO, xx, ramq: m.ramq, m }; }).filter(r => !r.xx)
    .sort((a, b) => b.pts - a.pts || a.nX - b.nX || b.nOO - a.nOO || b.ramq - a.ramq || ordre.indexOf(a.id) - ordre.indexOf(b.id));
  const attendu = ids => {
    const types = D.typesProph.filter(t => ids.includes(t));
    const tripOk = classer(ids, m => TRIP.includes(m.id)).length > 0, option3 = ids.includes("echec_2trip") || !tripOk;
    return { crise: classer(ids, m => m.section === "crise" && (option3 || m.famille !== "gépant de crise")),
      p1: types.length ? classer(ids, m => m.section === "proph" && types.some(t => fav(t, m.id))) : [] };
  };
  const { ctx, p, erreurs } = await ouvrir(nav, "/migraine/choix/", { largeur: 390 });
  const etat = () => p.evaluate(() => {
    const sec = t => [...document.querySelectorAll("#sortie > .section-r")].find(s => s.querySelector("h3").textContent.startsWith(t));
    const cartes = s => (s ? [...s.querySelectorAll(":scope > .carte")] : []).map(a => ({ dci: a.querySelector("h3").firstChild.textContent.trim(), pts: a.querySelector(".pts").textContent,
      poso: a.querySelectorAll(".poso dt").length, pdf: a.querySelector("a.fiche").getAttribute("href"), ajust: a.querySelectorAll(".ajust li").length, info: a.querySelector(".info").textContent }));
    const pl = document.querySelector("#sortie .plan");
    return { crise: cartes(sec("Traitement de la crise")), p1: cartes(sec("Rx d'entretien : 1re ligne")), p2: cartes(sec("2e ligne")), psn: cartes(sec("Produits de santé naturels")),
      antiem: cartes(sec("Antiémétique")), introCrise: ((sec("Traitement de la crise") || document.createElement("p")).querySelector(".intro-r") || {}).textContent || "",
      plan: pl ? [...pl.querySelectorAll(":scope > ol > li")].map(li => li.textContent) : [], inter: pl ? [...pl.querySelectorAll(".inter li")].map(li => li.textContent) : [],
      texte: document.getElementById("sortie").textContent,
      ecartees: [...document.querySelectorAll(".ecartees li b")].flatMap(b => b.textContent.split(", ")), vide: !!document.querySelector("#sortie > .vide"),
      essais: [...document.querySelectorAll(".bilan-essais")].map(s => s.textContent).join(" "),
      retenues: (document.querySelector(".retenues") || {}).textContent || "", deborde: document.documentElement.scrollWidth > innerWidth + 1 }; });
  const cocher = async ids => { await p.click("button[type=reset]"); await p.waitForTimeout(50); for (const id of ids) await p.check(`input[name="c"][value="${id}"]`); await p.waitForTimeout(150); return etat(); };
  const GEPANTS = ["Ubrogépant", "Rimégépant"];
  let e = await etat();
  verifier("Migraine, outil : au départ, rien n'est classé", e.vide && e.crise.length === 0 && e.plan.length === 0, e);
  for (const ids of [["legere"], ["severe", "proph_epi", "hta"], ["severe", "nausees", "proph_chro", "depression"], ["echec_ains", "proph_epi", "plus65", "asthme"], ["rapide", "longue", "proph_epi", "proph_chro", "obesite", "ramq"], ["echec_2trip", "cv", "proph_epi"]]) {
    e = await cocher(ids);
    const att = attendu(ids);
    verifier(`Migraine, outil (${ids.join(", ")}) : le top 3 de la crise suit les cotes du tableau (gépants seulement à l'option 3 de l'INESSS)`,
      e.crise.map(x => x.dci).join() === att.crise.slice(0, 3).map(x => x.dci).join(), { page: e.crise.map(x => x.dci + " " + x.pts), attendu: att.crise.slice(0, 3).map(x => x.dci + " " + x.pts) });
    verifier(`Migraine, outil (${ids.join(", ")}) : le top 3 de la prophylaxie de 1re ligne suit les cotes, parmi les molécules favorables au type de migraine coché`,
      e.p1.map(x => x.dci).join() === att.p1.slice(0, 3).map(x => x.dci).join(), { page: e.p1.map(x => x.dci + " " + x.pts), attendu: att.p1.slice(0, 3).map(x => x.dci + " " + x.pts) });
    const xx = D.molecules.filter(m => ids.some(id => coteDe(id, m.id) === "XX")).map(m => m.dci);
    verifier(`Migraine, outil (${ids.join(", ")}) : chaque molécule cotée XX est écartée`,
      xx.every(n => e.ecartees.includes(n)) && ![...e.crise, ...e.p1, ...e.p2, ...e.psn].some(x => xx.includes(x.dci)), { xx, ecartees: e.ecartees });
    const toutes = [...e.crise, ...e.p1, ...e.p2, ...e.psn, ...e.antiem];
    verifier(`Migraine, outil (${ids.join(", ")}) : plan suggéré (crise en tête, Rx d'entretien si prophylaxie); chaque fiche a sa posologie, son statut RAMQ et le lien vers sa page du guide`,
      e.plan[0].startsWith("Crise : " + att.crise[0].dci) && (!att.p1.length || e.plan.some(t => t.startsWith("Rx d'entretien : " + att.p1[0].dci)))
      && toutes.every(x => x.poso === 4 && /guide-migraine-2026\.pdf#page=\d+$/.test(x.pdf) && /RAMQ : (non )?inscrit/.test(x.info)) && !e.deborde, { plan: e.plan, cartes: toutes.length });
  }
  e = await cocher(["severe"]);
  verifier("Migraine, outil : crises sévères → triptan en tête (INESSS), naproxène ajouté au plan, gépants hors classement (option 3)",
    e.plan[0].startsWith("Crise : Sumatriptan") && /\+ naproxène/.test(e.plan[0]) && !e.crise.some(x => GEPANTS.includes(x.dci)) && /Gépants \(ubrogépant( \(Ubrelvy\))?, rimégépant( \(Nurtec\))?\) : option 3/.test(e.texte), e.plan);
  e = await cocher(["legere", "nausees"]);
  verifier("Migraine, outil : nausées → antiémétique en appoint (fiche à part et ajouté au plan)", e.antiem.length === 1 && /si nausées/.test(e.plan[0]), { plan: e.plan, antiem: e.antiem });
  e = await cocher(["severe", "proph_epi", "depression"]);
  verifier("Migraine, outil : dépression → antidépresseurs en tête (venlafaxine +3 à égalité de points avec l'amitriptyline, plus probante en migraine), flunarizine écartée; antidépresseur + triptan signalé dans le plan",
    e.p1.map(x => x.dci).sort().join() === "Amitriptyline,Nortriptyline,Venlafaxine XR" && e.p1.every(x => x.pts === e.p1[0].pts) && e.ecartees.includes("Flunarizine")
    && e.inter.some(t => /^Antidépresseur \+ triptan : le syndrome sérotoninergique/.test(t)), { p1: e.p1, inter: e.inter });
  e = await cocher(["severe", "proph_epi", "insomnie"]);
  verifier("Migraine, outil : prophylaxie → 2 produits de santé naturels au plan (riboflavine, magnésium ou coenzyme Q10), mélatonine ajoutée en cas d'insomnie; tous non inscrits RAMQ",
    e.plan.some(t => /^Produits de santé naturels : mélatonine .*\+ /.test(t)) && e.psn.length === 2 && e.psn.every(x => /RAMQ : non inscrit/.test(x.info)), { plan: e.plan, psn: e.psn });
  e = await cocher(["naturel"]);
  verifier("Migraine, outil : préférence pour les produits naturels, sans prophylaxie cochée → produits de santé naturels proposés seuls (sans Rx d'entretien)",
    e.plan.some(t => t.startsWith("Produits de santé naturels :")) && !e.plan.some(t => t.startsWith("Rx d'entretien")) && e.psn.length === 2, e.plan);
  e = await cocher(["severe", "proph_chro"]);
  verifier("Migraine, outil : migraine chronique → molécules sans données listées à part; la 2e ligne (anticorps, atogépant, onabotulinumtoxinA) attend l'échec de 2 classes",
    /Peu ou pas de données en migraine chronique/.test(e.texte) && e.p2.length === 0 && /2e ligne, après l'échec de 2 prophylaxies de classes différentes/.test(e.texte) && /OnabotulinumtoxinA/i.test(e.texte), e.p1);
  e = await cocher(["legere", "surconso"]);
  verifier("Migraine, outil : surconsommation de traitement de crise sans type coché → prophylaxie indiquée, rappel de la céphalée médicamenteuse",
    /une prophylaxie est indiquée/.test(e.texte) && /céphalée médicamenteuse/.test(e.texte), e.texte.slice(0, 400));
  e = await cocher(["legere", "asthme"]);
  await p.check('input[name="q-asthme"][value="aas"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Migraine, précisions : asthme déclenché par l'AAS ou un AINS → tous les AINS et le naproxène-sumatriptan écartés",
    ["Ibuprofène", "Naproxène", "Diclofénac potassique", "Naproxène-sumatriptan"].every(n => e.ecartees.includes(n)) && !e.crise.some(x => /^(Ibuprofène|Naproxène|Diclofénac)/.test(x.dci)), e.ecartees);
  e = await cocher(["severe", "echec_triptan"]);
  await p.check('input[name="q-echec_triptan"][value="suma"]'); await p.waitForTimeout(120); e = await etat();
  verifier("Migraine, précisions : triptan inefficace précisé (sumatriptan) → écarté; restent un autre triptan et l'association triptan-AINS (INESSS)",
    e.ecartees.includes("Sumatriptan") && !e.crise.some(x => x.dci === "Sumatriptan") && e.crise.some(x => x.dci === "Naproxène-sumatriptan") && e.crise.some(x => x.dci === "Rizatriptan"), { crise: e.crise.map(x => x.dci), ecartees: e.ecartees });
  e = await cocher(["severe", "cyp3a4"]);
  verifier("Migraine, outil : inhibiteur puissant du CYP3A4 → élétriptan écarté (monographie)", e.ecartees.includes("Élétriptan"), e.ecartees);

  const essai = async (mol, issue, { adequat = true, effets = [] } = {}) => {
    await p.click("#ajouter-essai"); const b = p.locator(".essai").last();
    await b.locator("select").selectOption(mol); await b.locator(`.e-issue input[value="${issue}"]`).check();
    if (!adequat) await b.locator(".e-adequat").uncheck();
    for (const x of effets) await b.locator(`.e-effet[value="${x}"]`).check();
    await p.waitForTimeout(100);
    return etat();
  };
  e = await cocher(["severe"]); e = await essai("suma", "inefficace"); e = await essai("riza", "inefficace");
  verifier("Migraine, essais antérieurs : échec de 2 triptans → ligne « échec de 2 triptans » appliquée, les deux écartés, gépants dans le classement (option 3)",
    /\(d'après les essais\)/.test(e.retenues) && ["Sumatriptan", "Rizatriptan"].every(n => e.ecartees.includes(n)) && /Option 3 de l'INESSS ouverte/.test(e.introCrise), { retenues: e.retenues, intro: e.introCrise });
  e = await cocher(["proph_epi"]); e = await essai("propra", "inefficace"); e = await essai("topi", "effets", { effets: ["cognitif"] });
  verifier("Migraine, essais antérieurs : échec d'un antihypertenseur et d'un anticonvulsivant → critère de 2e ligne appliqué (anticorps, atogépant classés); troubles cognitifs reportés",
    e.p2.length > 0 && /échec ou intolérance : antihypertenseur et anticonvulsivant/.test(e.essais) && /troubles cognitifs ou du langage sous topiramate/.test(e.essais)
    && e.plan.some(t => t.startsWith("Rx d'entretien : " + e.p2[0].dci)), { p2: e.p2.map(x => x.dci), essais: e.essais, plan: e.plan });
  e = await cocher([]);
  verifier("Migraine, essais antérieurs : « Tout décocher » retire aussi les essais", e.vide && await p.locator(".essai").count() === 0);
  e = await cocher(["legere"]); e = await essai("napro", "bonne");
  verifier("Migraine, essais antérieurs : bonne réponse antérieure → +2 points", e.crise[0].dci === "Naproxène" && e.crise[0].pts === "+4 points", e.crise);
  e = await essai("ibu", "inefficace", { adequat: false });
  verifier("Migraine, essais antérieurs : essai mal conduit (dose ou moment de la prise) → pas un échec", !e.ecartees.includes("Ibuprofène") && /non concluant/.test(e.essais), e.essais);
  verifier("Migraine, outil : aucune erreur de script", erreurs.length === 0, erreurs);
  await ctx.close();
}

/* Examen CMFC (prototype caché) : questions en cas cliniques (vignette, puis 2 à 5 questions), pointage du CMFC (1 point par bonne
   réponse choisie). Défi du jour (cas entiers de sujets différents, 10 questions, les mêmes pour tous, choix mêlés, correction à
   chaque question), révision espacée (1, 3, 7, 14, 30 jours ; 10 nouvelles par jour, cas par cas ; sujet facultatif ; une question
   manquée revient seule, avec sa vignette et ce que les questions précédentes du cas ont appris). */
async function cmfc(nav) {
  const B = lireBanque(RACINE), Q = new Map(B.questions.map(q => [q.id, q])), CLE = "morand-cmfc-v2";
  const JOUR = "2026-12-15T15:00:00Z", DEMAIN = "2026-12-16T15:00:00Z";
  const maxDe = q => q.format === "menu" ? q.a_choisir : 1, nbCas = Object.keys(B.cas).length;
  const infosAvant = q => { const c = B.cas[q.cas]; return c.questions.slice(0, c.questions.indexOf(q.id)).map(id => Q.get(id).info).filter(Boolean); };
  const voirChoix = async p => { if (await p.isVisible("#cm-voir")) await p.click("#cm-voir"); };   // long cas : il s'affiche d'abord seul
  // Le cas affiché au-dessus de la question : vignette, milieu, rang dans le cas, et ce que les questions précédentes ont appris.
  const casAffiche = async (p, q) => { const v = await p.evaluate(() => ({ cas: document.querySelector("#cm-cas").dataset.cas, tete: document.querySelector("#cm-cas-tete").textContent,
      vignette: document.querySelector("#cm-vignette").textContent, suiteCachee: document.querySelector("#cm-cas-suite").hidden,
      suite: [...document.querySelectorAll("#cm-cas-suite-liste li")].map(li => li.textContent) }));
    const c = B.cas[q.cas], attendues = infosAvant(q);
    return v.cas === q.cas && v.vignette === c.vignette && v.tete.includes(B.milieux[c.milieu].nom) && v.tete.includes(`question ${c.questions.indexOf(q.id) + 1} sur ${c.questions.length}`)
      && v.suite.join("|") === attendues.join("|") && v.suiteCachee === !attendues.length; };

  const { ctx, p, erreurs } = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: JOUR });
  const a = await p.evaluate(() => ({ cartes: [...document.querySelectorAll("#cm-accueil .cp-mode")].filter(e => e.offsetParent !== null).length, sujets: [...document.querySelectorAll("#cm-sujets h3")].map(h => h.textContent),
    avis: document.querySelector("#cm-avis").textContent, defi: document.querySelector("#cm-defi-etat").textContent, revision: document.querySelector("#cm-revision-etat").textContent,
    robots: document.querySelector('meta[name="robots"]').content }));
  verifier("CMFC, accueil (vignettes) : défi du jour, révision, examen blanc, duel et statistiques ; les sujets de la banque ; avis avec le nombre de cas et de questions, sans mention « non relue » (retirée à la demande du propriétaire, 27 déc. 2026) ; page indexée",
    a.cartes === 5 && a.sujets.slice().sort().join() === B.sujets.map(s => s.titre).sort().join() && a.avis.includes(`${nbCas} cas cliniques, ${B.questions.length} questions`) && !/relu|prototype/i.test(a.avis)
    && a.defi === "Nouveau défi aujourd'hui" && a.revision === "10 nouvelles" && a.robots.startsWith("index,follow") && !erreurs.length, { ...a, erreurs });

  // Défi : bonne réponse aux QCM pairs, mauvaise aux impairs ; menus : une seule bonne réponse choisie (1 point sur 2 à 5).
  await p.click("#cm-defi-go"); await p.waitForTimeout(150);
  const vues = [], attendu = [], maxi = []; let mele = false, corrOk = true, casOk = true;
  for (let i = 0; i < 10; i++) {
    const id = await p.getAttribute("#cm-partie", "data-question"), q = Q.get(id);
    const ordre = await p.$$eval("#cm-choix .cm-option", bs => bs.map(b => Number(b.dataset.k)));
    if (q.format === "qcm" && ordre[0] !== q.bonnes[0]) mele = true;
    if (!(await casAffiche(p, q))) { casOk = false; console.error("  cas affiché :", id); }
    await voirChoix(p);
    vues.push(id); maxi.push(maxDe(q));
    if (q.format === "qcm") { const k = i % 2 === 0 ? q.bonnes[0] : q.choix.findIndex((_, j) => !q.bonnes.includes(j)); attendu.push(i % 2 === 0 ? 1 : 0);
      await p.click(`#cm-choix .cm-option[data-k="${k}"]`); }
    else { const faux = q.choix.map((_, j) => j).filter(j => !q.bonnes.includes(j)).slice(0, q.a_choisir - 1);
      const consigne0 = await p.textContent("#cm-consigne");
      for (const k of [q.bonnes[0], ...faux]) await p.click(`#cm-choix .cm-option[data-k="${k}"]`);
      const consigne = await p.textContent("#cm-consigne");
      if (consigne0 !== `Vos choix0 / ${q.a_choisir}` || consigne !== `Vos choix${q.a_choisir} / ${q.a_choisir}`) { corrOk = false; console.error("  consigne :", id, consigne0, consigne); }
      attendu.push(1); await p.click("#cm-valider"); }
    await p.waitForTimeout(80);
    const c = await p.evaluate(() => ({ verdict: document.querySelector("#cm-verdict").textContent, corps: document.querySelector("#cm-corr-corps").textContent,
      bonnes: document.querySelectorAll("#cm-choix .cm-bonne, #cm-choix .cm-oubliee").length, statut: document.querySelector("#cm-statut-q").textContent }));
    const obj = B.objectifs[q.objectifs[0]], src = B.sources[B.extraits[q.sources[0].extrait].source];
    if (!(c.corps.includes(q.explication) && sansPuces(c.corps).includes(sansPuces(obj.element)) && c.corps.includes(src.titre) && c.corps.includes("Relue par un médecin") === !!q.relue
      && c.bonnes === q.bonnes.length && c.statut === (q.relue ? "Relue" : "") && (q.format === "menu" ? c.verdict === `1 point sur ${q.a_choisir}.` : c.verdict === (attendu[i] ? "Bonne réponse." : "Pas tout à fait."))))
      { corrOk = false; console.error("  correction :", id, c.verdict); }
    await p.click("#cm-suivante"); await p.waitForTimeout(80);
  }
  // Cas entiers, dans leur ordre, de sujets tous différents.
  const groupes = []; for (const id of vues) { const c = Q.get(id).cas; if (!groupes.length || groupes[groupes.length - 1].c !== c) groupes.push({ c, ids: [] }); groupes[groupes.length - 1].ids.push(id); }
  const sujetsDefi = groupes.map(g => B.cas[g.c].sujet);
  verifier("CMFC, défi : 10 questions en cas entiers (dans l'ordre du cas), de sujets tous différents ; choix mêlés",
    new Set(vues).size === 10 && groupes.every(g => g.ids.join() === B.cas[g.c].questions.join()) && new Set(sujetsDefi).size === groupes.length && groupes.length >= 2 && mele,
    { groupes, mele });
  verifier("CMFC, défi : au-dessus de chaque question, la vignette du cas (milieu, rang de la question) et ce que les questions précédentes du cas ont appris", casOk);
  verifier("CMFC, défi : correction à chaque question (verdict en points aux menus, bonne réponse, explication, élément clé du CMFC, source) ; compte des choix", corrOk);
  const fin = await p.evaluate(() => ({ titre: document.querySelector("#cm-fin-titre").textContent, score: document.querySelector("#cm-fin-score").textContent,
    cases: document.querySelectorAll("#cm-fin-cases .cp-case").length, partielles: document.querySelectorAll("#cm-fin-cases .cp-case-partiel").length,
    questions: document.querySelectorAll("#cm-fin-liste li.cm-f-q").length, cas: document.querySelectorAll("#cm-fin-liste li.cm-f-cas").length }));
  const total = attendu.reduce((x, y) => x + y, 0), totalMax = maxi.reduce((x, y) => x + y, 0), menus = vues.filter(id => Q.get(id).format === "menu").length;
  const scoreTexte = `${total} / ${totalMax} points · ${Math.round(total / totalMax * 100)} %`;
  verifier("CMFC, défi : fin avec le score en points du CMFC (un menu de trois vaut 3 points) et en pourcentage ; une case par question ; la liste par cas",
    fin.titre === "Défi du jour terminé" && fin.score === scoreTexte && fin.cases === 10 && fin.partielles === menus && fin.questions === 10 && fin.cas === groupes.length, { ...fin, attendu: scoreTexte });

  // Calendrier : réussie (tous les points) dans 3 jours, boîte 1 ; manquée ou réussie en partie demain, boîte 0.
  const m = await p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);
  const calOk = vues.every((id, i) => { const r = m.rep[id]; return attendu[i] === maxi[i] ? r.boite === 1 && r.due === "2026-12-18" : r.boite === 0 && r.due === "2026-12-16"; });
  verifier("CMFC, révision espacée : réussie, la question revient dans 3 jours ; manquée ou en partie, le lendemain", calOk, Object.fromEntries(vues.map(id => [id, m.rep[id]])));

  // Même jour, autre appareil : le même défi, dans le même ordre, avec les choix dans le même ordre.
  const autre = await ouvrir(nav, "/cmfc/", { largeur: 1280, horloge: JOUR });
  await autre.p.click("#cm-defi-go"); await autre.p.waitForTimeout(100);
  const premier = { id: await autre.p.getAttribute("#cm-partie", "data-question"), ordre: await autre.p.$$eval("#cm-choix .cm-option", bs => bs.map(b => b.dataset.k).join()) };
  await autre.ctx.close();
  const p2 = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: JOUR }); await p2.p.click("#cm-defi-go"); await p2.p.waitForTimeout(100);
  const ordre2 = await p2.p.$$eval("#cm-choix .cm-option", bs => bs.map(b => b.dataset.k).join()); await p2.ctx.close();
  verifier("CMFC, défi : le même pour tous le même jour (questions et ordre des choix)", premier.id === vues[0] && premier.ordre === ordre2, premier);

  // Retour à l'accueil : défi fait (score), série d'un jour ; « Voir » rouvre le résultat sans rejouer.
  await p.click("#cm-fin-accueil"); await p.waitForTimeout(80);
  const ac = await p.evaluate(() => ({ etat: document.querySelector("#cm-defi-etat").textContent, bouton: document.querySelector("#cm-defi-go").textContent,
    serie: document.querySelector("#cm-defi-serie").textContent, vues: Object.fromEntries([...document.querySelectorAll(".cm-sujet-l")].map(li => [li.querySelector("h3").textContent, li.querySelector(".cm-sujet-go").title])) }));
  await p.click("#cm-defi-go"); await p.waitForTimeout(80);
  const revoir = await p.evaluate(() => !document.querySelector("#cm-fin").hidden && document.querySelector("#cm-partie").hidden);
  const vuesParSujet = B.sujets.map(s => vues.filter(id => Q.get(id).sujet === s.id).length);
  verifier("CMFC, défi fait : score en points et série à l'accueil, « Voir » montre le résultat sans rejouer ; chaque sujet compte ses questions vues",
    ac.etat === `Fait aujourd'hui : ${total} / ${totalMax} points` && ac.bouton === "Voir" && ac.serie.includes("1 jour") && revoir
    && B.sujets.every((s, i) => (ac.vues[s.titre] || "").startsWith(`${vuesParSujet[i]} / `)), { ...ac, vuesParSujet });

  // Révision, sujet Méningite : seulement ce sujet, 10 nouvelles, cas par cas dans l'ordre (les questions du défi ne sont pas encore dues).
  await p.click("#cm-fin-accueil"); await p.click("#cm-revision-go"); await p.selectOption("#cm-sujet", "068"); await p.waitForTimeout(50);
  const compte = await p.textContent("#cm-reglage-compte"), nMen = B.questions.filter(q => q.sujet === "068" && !vues.includes(q.id)).length, attenduRev = Math.min(10, nMen);
  await p.click("#cm-commencer"); await p.waitForTimeout(80);
  const sujetsRev = new Set(), rev = []; let n = 0, casRevOk = true;
  while (!(await p.isHidden("#cm-partie")) && n < 30) {
    const q = Q.get(await p.getAttribute("#cm-partie", "data-question")); sujetsRev.add(q.sujet); n++; rev.push(q.id);
    if (!(await casAffiche(p, q))) casRevOk = false;
    await voirChoix(p);
    if (q.format === "qcm") await p.click(`#cm-choix .cm-option[data-k="${q.bonnes[0]}"]`);
    else { for (const k of q.bonnes) await p.click(`#cm-choix .cm-option[data-k="${k}"]`); await p.click("#cm-valider"); }
    await p.waitForTimeout(50); await p.click("#cm-suivante"); await p.waitForTimeout(50);
  }
  const finRev = await p.textContent("#cm-fin-titre");
  const parCas = rev.reduce((t, id) => { const c = Q.get(id).cas; if (!t.length || t[t.length - 1].c !== c) t.push({ c, ids: [] }); t[t.length - 1].ids.push(id); return t; }, []);
  const enOrdre = parCas.every(g => { const l = B.cas[g.c].questions.filter(id => !vues.includes(id)); return g.ids.join() === l.slice(0, g.ids.length).join(); })
    && new Set(parCas.map(g => g.c)).size === parCas.length;
  verifier("CMFC, révision par sujet : seulement le sujet choisi, 10 nouvelles par cas entiers et dans l'ordre du cas, chacune sous sa vignette",
    compte === `Aujourd'hui : 0 à revoir, ${attenduRev} nouvelles` && n === attenduRev && sujetsRev.size === 1 && sujetsRev.has("068") && enOrdre && casRevOk && finRev === "Révision terminée",
    { compte, n, sujets: [...sujetsRev], parCas, casRevOk, finRev });
  const apres = await p.evaluate(c => localStorage.getItem(c), CLE);
  await ctx.close();

  // Le lendemain : les questions manquées au défi sont dues ; la limite de 10 nouvelles repart ; nouveau défi.
  // Une question manquée revient seule, sous la vignette de son cas, avec ce que les questions précédentes du cas avaient appris.
  const lend = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: DEMAIN, stockage: { [CLE]: apres } });
  const manquees = vues.filter((_, i) => attendu[i] < maxi[i]);
  const l = await lend.p.evaluate(() => ({ rev: document.querySelector("#cm-revision-etat").textContent, defi: document.querySelector("#cm-defi-etat").textContent,
    serie: document.querySelector("#cm-defi-serie").textContent, garder: document.querySelector("#cm-defi-serie").classList.contains("cp-serie-a-garder") }));
  verifier("CMFC, le lendemain : les questions manquées sont à revoir, 10 nouvelles, nouveau défi ; la série attend le défi du jour",
    l.rev === `${manquees.length} à revoir · 10 nouvelles` && l.defi === "Nouveau défi aujourd'hui" && l.serie.includes("1 jour") && l.garder && !lend.erreurs.length,
    { ...l, manquees: manquees.length, erreurs: lend.erreurs });
  await lend.p.click("#cm-revision-go"); await lend.p.click("#cm-commencer"); await lend.p.waitForTimeout(80);
  const dues = []; let duesOk = true;
  for (let i = 0; i < manquees.length; i++) {
    const q = Q.get(await lend.p.getAttribute("#cm-partie", "data-question")); dues.push(q.id);
    if (!(await casAffiche(lend.p, q))) duesOk = false;
    await voirChoix(lend.p);
    if (q.format === "qcm") await lend.p.click(`#cm-choix .cm-option[data-k="${q.bonnes[0]}"]`);
    else { for (const k of q.bonnes) await lend.p.click(`#cm-choix .cm-option[data-k="${k}"]`); await lend.p.click("#cm-valider"); }
    await lend.p.waitForTimeout(50); await lend.p.click("#cm-suivante"); await lend.p.waitForTimeout(50);
  }
  const avecSuite = manquees.filter(id => infosAvant(Q.get(id)).length).length;
  verifier("CMFC, révision du lendemain : d'abord les questions manquées, une à une, sous leur vignette, avec la suite du cas déjà apprise",
    dues.slice().sort().join() === manquees.slice().sort().join() && duesOk && !lend.erreurs.length, { dues, manquees, avecSuite, erreurs: lend.erreurs });
  await lend.ctx.close();
}

/* Examen CMFC, questions éclair (une phrase, quatre choix courts). Sélecteur de format, gardé d'une visite à l'autre ; défi éclair
   (10 questions, un sujet après l'autre, les mêmes pour tous, correction brève à chaque question, distinct du défi en cas) ;
   révision éclair (20 nouvelles par jour) ; contre-la-montre (2 ou 5 min, questions manquées reprises à la fin) et série sans faute
   (la première erreur est corrigée en entier) : ces deux modes gardent un record et ne touchent pas au calendrier de révision. */
/* Banque chargée par sujet, et relecture par un médecin (/cmfc/relecture/, sans lien depuis le site). */
async function cmfcRelecture(nav) {
  const B = lireBanque(RACINE), Q = new Map([...B.questions, ...B.eclair].map(q => [q.id, q])), CLE = "morand-cmfc-relecture";
  // L'accueil et les statistiques ne lisent que l'index ; une révision ne charge que ses sujets ; une panne est dite, puis on peut réessayer.
  let { ctx, p, erreurs } = await ouvrir(nav, "/cmfc/", { largeur: 390 }); const lus = [];
  p.on("request", r => { const m = /\/cmfc\/banque\/(\d{3})\.json\?v=([0-9a-f]{12})$/.exec(r.url()); if (m) lus.push(m[1]); });
  const alleger = JSON.stringify(JSON.parse(lire("cmfc/banque/index.json")).questions[0]);
  verifier("CMFC, chargement : l'index ne contient ni énoncé ni réponse, et reste sous 600 Ko", !/enonce|bonnes|choix"/.test(alleger) && fs.statSync(path.join(RACINE, "cmfc/banque/index.json")).size < 600e3, alleger);
  await p.waitForSelector("#cm-revision-go:not([disabled])"); await p.waitForTimeout(200);
  verifier("CMFC, chargement : aucun sujet chargé à l'accueil", !lus.length, lus);
  await ctx.route("**/cmfc/banque/0*.json*", r => r.abort());
  await p.click("#cm-revision-go"); await p.selectOption("#cm-sujet", "001"); await p.click("#cm-commencer");
  await p.waitForFunction(() => /n'ont pas pu être chargées/.test(document.querySelector("#cm-chargement").textContent));
  verifier("CMFC, chargement : connexion perdue, la page le dit et revient à l'accueil", await p.isVisible("#cm-accueil") && await p.isHidden("#cm-partie"));
  await ctx.unroute("**/cmfc/banque/0*.json*"); lus.length = 0;
  await p.click("#cm-revision-go"); await p.selectOption("#cm-sujet", "001"); await p.click("#cm-commencer"); await p.waitForSelector("#cm-partie:not([hidden])");
  const id = await p.getAttribute("#cm-partie", "data-question");
  verifier("CMFC, chargement : une révision ne charge que son sujet, une fois", lus.join() === "001" && await p.textContent("#cm-vignette").then(t => t.replace(/\u00a0/g, " ")) === B.cas[Q.get(id).cas].vignette && await p.textContent("#cm-chargement") === "", { lus, id });
  verifier("CMFC, chargement : aucune erreur de script", !erreurs.length, erreurs); await ctx.close();

  ({ ctx, p, erreurs } = await ouvrir(nav, "/cmfc/relecture/", { largeur: 390 }));
  await p.waitForSelector("#rl-carte:not([hidden])"); await p.waitForSelector("#rl-oui:not([disabled])");
  const cle = async () => /[QE]-\d{3}-\d{3}/.exec(await p.textContent("#rl-meta"))[0], memo = () => p.evaluate(c => JSON.parse(localStorage.getItem(c) || "{}"), CLE);
  const q1 = await cle(), x1 = Q.get(q1);
  verifier("CMFC, relecture : une urgence ou un traitement d'abord ; bonnes réponses, explication et sources montrées", x1.cas && ["urgence", "hopital"].includes(B.cas[x1.cas].milieu)
    && (await p.locator("#rl-choix .rl-bon").count()) === x1.bonnes.length && (await p.locator("#rl-sources li").count()) === x1.sources.length, q1);
  await p.click("#rl-oui"); await p.waitForFunction(i => !document.querySelector("#rl-meta").textContent.includes(i) && !document.querySelector("#rl-oui").disabled, q1);
  const q2 = await cle(); await p.click("#rl-non");
  verifier("CMFC, relecture : « À corriger » demande une note", !(await memo())[q2] && await p.evaluate(() => document.activeElement.id === "rl-note"));
  await p.fill("#rl-note", "Dose à revoir"); await p.click("#rl-non"); await p.waitForFunction(i => !document.querySelector("#rl-meta").textContent.includes(i) && !document.querySelector("#rl-oui").disabled, q2);
  const m = await memo();
  verifier("CMFC, relecture : approbation et correction gardées, avec l'empreinte du texte relu", m[q1].v === "oui" && m[q1].e === x1.empreinte && m[q2].v === "non" && m[q2].note === "Dose à revoir", m);
  const [tel] = await Promise.all([p.waitForEvent("download"), p.click("#rl-telecharger")]), f = await tel.path();
  const outil = execFileSync("node", ["outils/cmfc/appliquer-relecture.mjs", f], { cwd: RACINE, encoding: "utf8" });
  verifier("CMFC, relecture : le fichier téléchargé est lu par l'outil (une approuvée, une à corriger), sans rien écrire", /^1 question/.test(outil) && outil.includes(`${q2} (`) && outil.includes("Dose à revoir") && /rien d'écrit/.test(outil), outil);
  await p.evaluate(c => localStorage.removeItem(c), CLE); await p.reload(); await p.waitForSelector("#rl-oui:not([disabled])");
  await p.setInputFiles("#rl-fichier", { name: "r.json", mimeType: "application/json", buffer: fs.readFileSync(f) }); await p.waitForFunction(() => /2 relectures/.test(document.querySelector("#rl-message").textContent));
  await p.selectOption("#rl-etat", "non"); await p.waitForFunction(i => document.querySelector("#rl-meta").textContent.includes(i), q2);
  verifier("CMFC, relecture : fichier repris sur un autre appareil, et questions « à corriger » retrouvées avec leur note", await p.inputValue("#rl-note") === "Dose à revoir");
  verifier("CMFC, relecture : rien ne déborde, aucune erreur de script", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !erreurs.length, erreurs);
  await ctx.close();
}

/* Examen blanc : 10 cas en 1 heure, selon le plan ; aucune correction avant la fin ; marquer, revenir, pause et reprise ; bilan. */
async function cmfcExamen(nav) {
  const B = lireBanque(RACINE), Q = new Map(B.questions.map(q => [q.id, q])), CLE = "morand-cmfc-v2", maxDe = q => q.format === "menu" ? q.a_choisir : 1;
  const progres = p => p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);
  const { ctx, p, erreurs } = await ouvrir(nav, "/cmfc/", { largeur: 390 });
  // Dix tirages : le plan des milieux est respecté, les sujets sont différents, les phases restent près du plan.
  const ecarts = [];
  let ex = null;
  for (let n = 0; n < 10; n++) {
    await p.click("#cm-examen-go"); await p.click("#cm-commencer"); await p.waitForTimeout(40);
    ex = (await progres(p)).examen;
    const cas = [...new Set(ex.ids.map(id => Q.get(id).cas))], mi = {}, ph = {};
    for (const c of cas) mi[B.cas[c].milieu] = (mi[B.cas[c].milieu] || 0) + 1;
    for (const id of ex.ids) ph[Q.get(id).phase] = (ph[Q.get(id).phase] || 0) + 1;
    const phases = Object.entries(B.phases).every(([k, x]) => Math.abs(100 * (ph[k] || 0) / ex.ids.length - x.poids) <= 6);
    if (cas.length !== 10 || new Set(cas.map(c => B.cas[c].sujet)).size !== 10 || !Object.entries(B.milieux).every(([k, x]) => Math.abs((mi[k] || 0) - x.poids / 10) <= 0.5)
      || !phases || ex.ids.join() !== cas.flatMap(c => B.cas[c].questions).join()) ecarts.push({ mi, ph, n: ex.ids.length });
    if (n < 9) { await p.click("#cm-terminer"); await p.evaluate(c => { const m = JSON.parse(localStorage.getItem(c)); m.examen = null; localStorage.setItem(c, JSON.stringify(m)); }, CLE); }
  }
  verifier("CMFC, examen blanc : 10 cas entiers de sujets différents, milieux et phases au plus près du plan directeur (dix tirages)", !ecarts.length, ecarts);

  // Répondre : QCM pairs justes, impairs faux ; menus : une seule bonne ; la 3e question est passée et marquée. Aucune correction.
  const voir = async () => { if (await p.isVisible("#cm-voir")) await p.click("#cm-voir"); };
  let attendu = 0, sansCorrection = true, sujetCache = true; const total = ex.ids.reduce((a, id) => a + maxDe(Q.get(id)), 0);
  const phAtt = {};
  for (let i = 0; i < ex.ids.length; i++) {
    const q = Q.get(await p.getAttribute("#cm-partie", "data-question")); await voir();
    if (q.id !== ex.ids[i]) ecarts.push(q.id);
    if (await p.isVisible("#cm-corr") || await p.isVisible("#cm-valider")) sansCorrection = false;
    if (await p.isVisible("#cm-sujet-q")) sujetCache = false;
    let pts = 0;
    if (i === 2) await p.click("#cm-ex-marquer");
    else if (q.format === "qcm") { pts = i % 2 ? 0 : 1; const faux = q.choix.findIndex((_, k) => !q.bonnes.includes(k));
      await p.click(`#cm-choix .cm-option[data-k="${faux}"]`); if (pts) await p.click(`#cm-choix .cm-option[data-k="${q.bonnes[0]}"]`); }   // une réponse se change
    else { pts = 1; for (const k of [q.bonnes[0], ...q.choix.map((_, j) => j).filter(j => !q.bonnes.includes(j)).slice(0, q.a_choisir - 1)]) await p.click(`#cm-choix .cm-option[data-k="${k}"]`); }
    attendu += pts; phAtt[q.phase] = [(phAtt[q.phase] || [0, 0])[0] + pts, (phAtt[q.phase] || [0, 0])[1] + maxDe(q)];
    if (i === 5) {   // pause, puis reprise après un rechargement : même question, même réponse, le temps n'a pas filé
      await p.click("#cm-terminer"); const etat = await p.textContent("#cm-examen-etat"), avant = (await progres(p)).examen.reste;
      await p.reload(); await p.waitForTimeout(700); await p.click("#cm-examen-go"); await p.waitForTimeout(60);
      const m = await p.evaluate(() => ({ q: document.querySelector("#cm-partie").dataset.question, choisi: document.querySelectorAll('#cm-choix .cm-option[aria-pressed="true"]').length })), apres = (await progres(p)).examen.reste;
      verifier("CMFC, examen blanc : « Pause » garde la question, les réponses et le temps qui reste, même après un rechargement",
        /^En pause : 5 \/ \d+ réponses · reste (59:|60:00)/.test(etat) && m.q === q.id && m.choisi === maxDe(q) && avant - apres <= 1, { etat, m, avant, apres });
      await voir();
    }
    await p.click("#cm-ex-apres"); await p.waitForTimeout(15);
  }
  verifier("CMFC, examen blanc : aucune correction pendant l'examen, sujet du cas caché, questions dans l'ordre", sansCorrection && sujetCache && !ecarts.length, { sansCorrection, sujetCache, ecarts });
  const plan = await p.evaluate(() => ({ vu: !document.querySelector("#cm-plan").hidden, n: document.querySelectorAll("#cm-plan-cas .cm-pl").length, faits: document.querySelectorAll("#cm-plan-cas .cm-pl-fait").length, marq: [...document.querySelectorAll("#cm-plan-cas .cm-pl-marq")].map(b => b.textContent).join(), etat: document.querySelector("#cm-plan-etat").textContent }));
  verifier("CMFC, examen blanc : « Mes réponses » montre les questions répondues, sautées et marquées", plan.vu && plan.n === ex.ids.length && plan.faits === ex.ids.length - 1 && plan.marq === "3" && plan.etat === "1 question sans réponse · 1 marquée", plan);
  await p.click("#cm-plan-cas .cm-pl >> nth=2"); await p.waitForTimeout(40);
  const retour = await p.getAttribute("#cm-partie", "data-question") === ex.ids[2];
  await p.click("#cm-ex-liste"); await p.click("#cm-plan-finir"); await p.waitForTimeout(150);
  const m = await progres(p), fin = await p.evaluate(() => ({ titre: document.querySelector("#cm-fin-titre").textContent, score: document.querySelector("#cm-fin-score").textContent, barres: document.querySelectorAll("#cm-fin-bilan li").length,
    cas: document.querySelectorAll("#cm-fin-liste .cm-f-cas").length, q: document.querySelectorAll("#cm-fin-liste .cm-f-reprise").length }));
  verifier("CMFC, examen blanc : à la fin, points du CMFC, bilan par phase et par milieu, chaque cas avec ses questions", retour && fin.titre === "Examen blanc terminé" && fin.score === `${attendu} / ${total} points · ${Math.round(100 * attendu / total)} %`
    && fin.barres === 8 && fin.cas === 10 && fin.q === ex.ids.length && Object.entries(phAtt).every(([k, v]) => m.examens[0].ph[k].join() === v.join()), { ...fin, attendu, total, ph: m.examens[0].ph, phAtt });
  verifier("CMFC, examen blanc : les réponses données entrent dans la révision, pas les questions sautées ; l'examen n'est plus en cours", m.examen === null && !m.rep[ex.ids[2]] && Object.keys(m.rep).length === ex.ids.length - 1, Object.keys(m.rep).length);
  await p.click("#cm-fin-liste .cm-f-reprise summary >> nth=0"); await p.waitForTimeout(80);
  const q0 = Q.get(ex.ids[0]), c0 = await p.evaluate(() => { const d = document.querySelector("#cm-fin-liste .cm-f-reprise details"), a = d.querySelector(".cm-signaler a"); return { texte: d.textContent, choix: d.querySelectorAll(".cm-f-choix li").length, bons: d.querySelectorAll(".cm-f-choix .cm-bon").length, lien: decodeURIComponent(a.href) }; });
  verifier("CMFC, examen blanc : la correction s'ouvre (choix, explication) ; « Signaler une erreur » prépare un courriel avec le numéro de la question",
    c0.texte.includes(q0.explication) && c0.choix === q0.choix.length && c0.bons === q0.bonnes.length && c0.lien.startsWith("mailto:contact@trouvetaclinique.ca?") && c0.lien.includes(`Question : ${q0.id}`) && c0.lien.includes(q0.enonce), c0);
  await p.click("#cm-fin-accueil"); await p.click("#cm-examen-go"); await p.click("#cm-ex-dernier"); await p.waitForTimeout(80);
  verifier("CMFC, examen blanc : le dernier examen se revoit", await p.textContent("#cm-fin-titre") === "Dernier examen blanc" && await p.textContent("#cm-fin-score") === fin.score && !erreurs.length, erreurs);
  await p.goto(BASE + "/cmfc/statistiques/"); await p.waitForTimeout(500);
  verifier("CMFC, statistiques : l'examen blanc y figure", (await p.textContent("#st-examens")).includes(`${attendu} / ${total} points`));
  await ctx.close();
  // Le temps s'écoule : l'examen se termine seul.
  const f = await ouvrir(nav, "/cmfc/", { largeur: 1280, hauteur: 720, stockage: { [CLE]: JSON.stringify({ examen: { ...ex, rep: { [ex.ids[0]]: [Q.get(ex.ids[0]).bonnes[0]] }, marq: [], reste: 2, i: 0 } }) } });
  await f.p.click("#cm-examen-go"); await f.p.waitForTimeout(2600);
  verifier("CMFC, examen blanc : à zéro, l'examen se termine et se corrige", await f.p.textContent("#cm-fin-titre") === "Temps écoulé" && (await f.p.textContent("#cm-fin-score")).startsWith(`1 / ${total} points`) && !f.erreurs.length, f.erreurs);
  await f.ctx.close();
}

// Guide de lecture CMFC : accueil, recherche, un sujet (ancres, notes, sections lues), téléphone, et renvois depuis les questions.
async function cmfcGuide(nav) {
  const CLE = "morand-cmfc-v2", R = JSON.parse(lire("cmfc/guide/renvois.json")), B = lireBanque(RACINE), ids = Object.keys(R.sujets), un = R.sujets[ids[0]], u = `/cmfc/guide/${un.slug}/`;
  const { ctx, p, erreurs } = await ouvrir(nav, "/cmfc/guide/", { largeur: 1280 });
  const a = await p.evaluate(() => ({ n: document.querySelectorAll(".gl-sujets li").length, liens: document.querySelectorAll(".gl-sujets a").length, avis: document.querySelector(".gl-avis").textContent }));
  await p.fill("#gl-q", un.sections[0][1]); await p.waitForTimeout(500);
  const re = await p.$$eval("#gl-resultats a", l => l.map(x => x.getAttribute("href")));
  await p.fill("#gl-q", "zzzz"); await p.waitForTimeout(300); const rien = await p.textContent("#gl-aucun");
  await p.fill("#gl-q", ""); await p.waitForTimeout(300);
  verifier("CMFC, guide : 105 sujets dans l'ordre, ceux qui sont écrits en lien, recherche qui mène à la section, avis d'étude", a.n === 105 && a.liens === ids.length && a.avis.includes("ne remplace ni les lignes directrices") && !/relu/.test(a.avis) && re.includes(`${u}#${un.sections[0][0]}`) && rien.includes("Aucune section") && await p.isVisible("#gl-sujets") && !erreurs.length, { ...a, re: re.slice(0, 3), rien, erreurs });
  await p.goto(BASE + u); await p.waitForTimeout(300);
  const s = await p.evaluate(() => ({ doubles: [...document.querySelectorAll("[id]")].map(x => x.id).filter((x, i, t) => t.indexOf(x) !== i), morts: [...document.querySelectorAll('main a[href^="#"]')].filter(x => !document.getElementById(x.hash.slice(1))).length, sec: [...document.querySelectorAll(".gl-section:not(#liste-sources)")].map(x => x.id), sources: document.querySelectorAll("#liste-sources > ol > li").length, notes: Math.max(...[...document.querySelectorAll(".gl-n a")].map(x => Number(x.textContent))) }));
  verifier("CMFC, guide : page d'un sujet, sections de renvois.json, notes vers des sources présentes", !s.morts && !s.doubles.length && s.sec.join() === un.sections.map(x => x[0]).join() && s.sources === s.notes && !erreurs.length, { ...s, erreurs });
  await p.click(`[data-lu="${s.sec[1]}"]`); await p.reload(); await p.waitForTimeout(200);
  const lu = await p.evaluate(() => [document.querySelectorAll('[data-lu][aria-pressed="true"]').length, document.querySelector("[data-lu-total]").textContent]);
  await p.goto(BASE + "/cmfc/guide/"); await p.waitForTimeout(300); const prog = await p.textContent("[data-progres] p"), jauges = await p.evaluate(id => { const j = document.querySelector(`.gl-sujets [data-id="${id}"] .cm-jauge`); return { pc: j.textContent.replace(/\u00a0/g, " "), large: j.querySelector("i").getBoundingClientRect().width > 0, n: document.querySelectorAll(".gl-sujets .cm-jauge").length, zero: document.querySelectorAll(".gl-sujets .cm-jauge-0").length }; }, ids[0]);
  verifier("CMFC, guide : une barre et un pourcentage de lecture par sujet", jauges.pc === `${Math.round(100 / un.sections.length)} %` && jauges.large && jauges.n === ids.length && jauges.zero === ids.length - 1, jauges);
  await p.goto(BASE + u); await p.click(`[data-lu="${s.sec[1]}"]`); const retire = await p.evaluate(k => Object.values(JSON.parse(localStorage.getItem(k)).lus), CLE);
  const fusion = await p.evaluate(() => { const S = window.CmfcSuivi, f = (x, y) => S.reunir({ ...S.vide(), lus: x }, { ...S.vide(), lus: y }).lus; return [f({ a: -5 }, { a: 3 }).a, f({ a: 3 }, { a: -5 }).a, f({}, { b: 2 }).b]; });
  verifier("CMFC, guide : section marquée lue, gardée, comptée à l'accueil, puis retirée ; entre deux appareils, la dernière marque l'emporte", lu[0] === 1 && lu[1].startsWith("1 lue sur") && prog.startsWith("1 section lue") && retire.length === 1 && retire[0] < 0 && fusion.join() === "-5,-5,2", { lu, prog, retire, fusion });
  await ctx.close();
  { const A = JSON.parse(lire("outils/cmfc/guide/audio.json")), id = Object.keys(A)[0], t = await ouvrir(nav, `/cmfc/guide/${R.sujets[id].slug}/`, { largeur: 320 });
    await t.p.route("**/audio/cmfc/*.mp3*", r => r.fulfill({ status: 404, body: "" })); await t.p.click(".gl-ecouter"); await t.p.waitForTimeout(400);
    const m = await t.p.evaluate(() => ({ barre: Boolean(document.querySelector(".ec-barre")), avis: document.querySelector(".ec-avis").textContent, trop: document.documentElement.scrollWidth - innerWidth }));
    await t.p.click(".ec-fermer"); const ferme = await t.p.evaluate(() => !document.querySelector(".ec-barre") && document.activeElement.classList.contains("gl-ecouter"));
    const boutons = ids.filter(k => lire(`cmfc/guide/${R.sujets[k].slug}/index.html`).includes("data-audio=")).length;
    verifier("CMFC, guide : bouton « Écouter » sur chaque sujet enregistré, barre sans débordement à 320 px, message si le fichier manque, fermeture", m.barre && m.avis.includes("pas pu être chargé") && m.trop <= 0 && ferme && boutons === Object.keys(A).length, { ...m, ferme, boutons }); await t.ctx.close(); }
  // Reprise de l'écoute : la seconde exacte, même si le fichier tarde (iPhone) ; gardée à la pause, partagée avec le compte, effacée à la fin.
  { const A = JSON.parse(lire("outils/cmfc/guide/audio.json")), id = Object.keys(A)[0], t = await ouvrir(nav, "/cmfc/guide/", { largeur: 390 }), page = `/cmfc/guide/${R.sujets[id].slug}/`, n = Math.ceil(A[id].duree) * 8000, wav = Buffer.alloc(44 + n, 128);
    wav.write("RIFF", 0); wav.writeUInt32LE(36 + n, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(8000, 28); wav.writeUInt16LE(1, 32); wav.writeUInt16LE(8, 34); wav.write("data", 36); wav.writeUInt32LE(n, 40);
    await t.p.route("**/audio/cmfc/*.mp3*", async r => { await new Promise(f => setTimeout(f, 250)); const m = /bytes=(\d+)-(\d*)/.exec(r.request().headers().range || "bytes=0-"), d = +m[1], f = Math.min(m[2] ? +m[2] : wav.length - 1, wav.length - 1);
      await r.fulfill({ status: 206, headers: { "Content-Type": "audio/wav", "Accept-Ranges": "bytes", "Content-Range": `bytes ${d}-${f}/${wav.length}` }, body: wav.subarray(d, f + 1) }); });
    const pos = () => t.p.evaluate(k => { const x = window.CmfcSuivi.lire().ecoute[k]; return x ? x[0] : null; }, id), bouton = () => t.p.textContent(".gl-ecouter span");
    // Écoute commencée sur un autre appareil : seul le progrès du compte la connaît.
    await t.p.evaluate(k => { const S = window.CmfcSuivi, m = S.lire(); m.ecoute = { [k]: [431, 5] }; S.ecrire(m); }, id); await t.p.reload(); await t.p.waitForTimeout(400);
    const accueil = await t.p.evaluate(() => { const x = document.querySelector("[data-reprendre-son]"); return [x.hidden, x.textContent, x.getAttribute("href")]; });
    await t.p.goto(BASE + page); const avant = await bouton(); await t.p.click(".gl-ecouter"); await t.p.waitForTimeout(1800); const joue = await t.p.textContent(".ec-temps"), ouvert = await bouton();
    await t.p.click(".ec-jouer"); await t.p.waitForTimeout(200); const pause = await pos(), apres = await bouton(); await t.p.click(".ec-saut >> nth=1"); await t.p.click(".ec-fermer"); await t.p.reload(); const relu = await bouton();
    const f = await t.p.evaluate(() => { const S = window.CmfcSuivi, g = (x, y) => S.reunir({ ...S.vide(), ecoute: x }, { ...S.vide(), ecoute: y }).ecoute; return [g({ a: [9, 1] }, { a: [50, 2] }).a[0], g({ a: [0, 3] }, { a: [50, 2] }).a[0], g({}, { b: [7, 1] }).b[0]].join(); });
    const sec = x => { const [m, s] = x.split(":").map(Number); return m * 60 + s; }, dans = (x, a, b) => x >= a && x <= b;
    verifier("CMFC, guide audio : l'écoute reprend à la seconde près, d'une visite et d'un appareil à l'autre", !accueil[0] && accueil[1].includes("7:11") && accueil[2] === page + "#ecouter" && avant === "Reprendre à 7:11" && ouvert === "Pause" && dans(sec(joue.split(" / ")[0]), 431, 435) && dans(pause, 431, 435) && apres.startsWith("Reprendre à 7:1") && dans(sec(relu.replace("Reprendre à ", "")), pause + 13, pause + 18) && f === "50,0,7" && !t.erreurs.length, { accueil, avant, joue, ouvert, pause, apres, relu, f, e: t.erreurs });
    await t.p.evaluate(k => localStorage.setItem("morand-cmfc-ecoute", JSON.stringify({ pos: {}, quand: { [k]: Date.now() } })), id); await t.p.reload(); verifier("CMFC, guide audio : un sujet écouté jusqu'au bout repart du début", await bouton() === "Écouter", await bouton()); await t.ctx.close(); }
  { const t = await ouvrir(nav, "/cmfc/guide/", { largeur: 320 }), trop = [], pages = await t.p.$$eval(".gl-sujets a[href]", l => l.map(x => x.getAttribute("href")));
    for (const h of pages) { await t.p.goto(BASE + h); const d = await t.p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (d > 0) trop.push([h, d]); }
    verifier("CMFC, guide : aucun sujet ne déborde à 320 px", pages.length === ids.length && !trop.length, { n: pages.length, trop }); await t.ctx.close(); }
  for (const largeur of [320, 390]) { const t = await ouvrir(nav, u, { largeur }); const d = await t.p.evaluate(() => document.documentElement.scrollWidth - innerWidth); verifier(`CMFC, guide : aucun débordement à ${largeur} px`, d <= 0 && !t.erreurs.length, { d, e: t.erreurs }); await t.ctx.close(); }
  // Le guide d'abord : carte en tête de la page CMFC, reprise de lecture, puis les questions d'une section et le retour au guide.
  const lus1 = Object.fromEntries(un.sections.slice(0, -1).map(x => [`${ids[0]}#${x[0]}`, 3]));
  const h = await ouvrir(nav, "/cmfc/", { largeur: 1280 }); await h.p.waitForTimeout(500);
  const g0 = await h.p.evaluate(() => { const c = document.querySelector("#cm-accueil .cm-guide"), b = document.querySelector("#cm-defi-go"); return { avant: !!(c && b && c.compareDocumentPosition(b) & 4), go: document.querySelector("#cm-guide-go").getAttribute("href"), txt: document.querySelector("#cm-guide-go").textContent, suite: document.querySelectorAll("#cm-guide-suite a").length,
    sujets: [...document.querySelectorAll(".cm-sujet-l h3 a")].map(x => x.getAttribute("href")) }; });
  const g1 = await h.p.evaluate(([u, k]) => { const S = window.CmfcSuivi, m = S.lire(); m.lus = Object.fromEntries(k.map(x => [x, 3])); S.ecrire(m); return m.lus; }, [u, Object.keys(lus1)]);
  await h.p.reload(); await h.p.waitForTimeout(500); const g2 = await h.p.evaluate(() => ({ go: document.querySelector("#cm-guide-go").getAttribute("href"), txt: document.querySelector("#cm-guide-go").textContent }));
  verifier("CMFC : le guide vient en premier, chaque sujet écrit y mène, et « Reprendre » ouvre la première section non lue", g0.avant && g0.go.startsWith("/cmfc/guide/") && g0.suite === 5 && g0.sujets.length === ids.length && g0.sujets.includes(u) && g2.go === `${u}#${un.sections.at(-1)[0]}` && /Reprendre/.test(g2.txt) && !h.erreurs.length, { ...g0, sujets: g0.sujets.length, g1, g2, e: h.erreurs });
  // En haut de la page : les chiffres, la reprise (lecture et écoute), la date de l'examen ; l'audio dans l'encadré du guide.
  const nbQ = B.questions.length + B.eclair.length, heures = Object.values(JSON.parse(lire("outils/cmfc/guide/audio.json"))).reduce((a, x) => a + x.duree, 0) / 3600, chiffres = [...lire("cmfc/index.html").matchAll(/<li><b>([\d ]+)(?: h)?<\/b>/g)].map(x => Number(x[1].replace(/ /g, "")));
  verifier("CMFC, chiffres en tête : 105 sujets, heures d'audio, questions et sources justes, jamais surestimées", chiffres.length === 4 && chiffres[0] === ids.length && chiffres[1] === Math.floor(heures) && chiffres[2] <= nbQ && nbQ - chiffres[2] < 100 && chiffres[3] <= JSON.parse(lire("outils/cmfc/sources/sources.json")).sources.length, { chiffres, nbQ, heures });
  await h.p.evaluate(s => localStorage.setItem("morand-cmfc-ecoute", JSON.stringify({ pos: { [s]: 431 }, dernier: s })), ids[0]); await h.p.reload(); await h.p.waitForTimeout(500);
  const g3 = await h.p.evaluate(() => { const v = s => document.querySelector(s).offsetParent !== null, a = s => document.querySelector(s); return { vu: v("#cm-reprise"), go: a("#cm-reprise-go").getAttribute("href"), txt: a("#cm-reprise-go").textContent, son: a("#cm-reprise-son").getAttribute("href"), sonT: a("#cm-reprise-son").textContent, guide: a("#cm-guide-son").getAttribute("href"), pleins: document.querySelectorAll(".cm-guide-plein").length }; });
  verifier("CMFC, reprise en haut de la page : la section suivante, l'écoute où elle s'est arrêtée, un seul bouton plein", g3.vu && g3.go === g2.go && g3.txt.includes(un.titre) && g3.son === `${u}#ecouter` && g3.sonT.includes("7:11") && g3.guide.endsWith("#ecouter") && g3.pleins === 1, g3);
  const dans = n => { const d = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" }) + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, dates = [];
  for (const n of [70, 1, 0]) { await h.p.click("#cm-rebours-b"); await h.p.fill("#cm-rebours-d", dans(n)); await h.p.click('#cm-rebours-f button[type="submit"]'); dates.push(await h.p.textContent("#cm-rebours-t")); }
  await h.p.evaluate(d => { const S = window.CmfcSuivi, m = S.lire(); m.but = { d, t: 5 }; S.ecrire(m); }, dans(-3)); await h.p.reload(); await h.p.waitForTimeout(500); dates.push(await h.p.textContent("#cm-rebours-t"));
  const but = await h.p.evaluate(() => { const S = window.CmfcSuivi, a = S.vide(), b = S.vide(); a.but = { d: "2027-01-01", t: 1 }; b.but = { d: "2027-02-02", t: 2 }; return [S.reunir(a, b).but.d, S.reunir(b, a).but.d, S.reunir(S.vide(), b).but.d, S.reunir(b, {}).but.d].join(); });
  await h.p.click("#cm-rebours-b"); await h.p.click("#cm-rebours-x"); const efface = await h.p.evaluate(() => document.querySelector("#cm-rebours-t").hidden && window.CmfcSuivi.lire().but.d === "");
  verifier("CMFC, compte à rebours : jours restants et sujets par semaine, veille, jour même, date passée, effacement ; la dernière date inscrite l'emporte d'un appareil à l'autre", dates[0].includes("Examen dans 70 jours") && /11 sujets par semaine/.test(dates[0]) && dates[1].includes("Examen demain") && dates[2].includes("C'est aujourd'hui.") && dates[3].includes("Votre examen était") && efface && but === "2027-02-02,2027-02-02,2027-02-02,2027-02-02" && !h.erreurs.length, { dates, efface, but, e: h.erreurs });
  const ec = await ouvrir(nav, u + "#ecouter", { largeur: 390 }); await ec.p.waitForTimeout(500);
  const ecv = await ec.p.evaluate(() => ({ barre: !!document.querySelector(".ec-barre"), hash: location.hash })); await ec.ctx.close();
  verifier("CMFC, guide : « Écouter » depuis la page CMFC ouvre le lecteur du sujet", ecv.barre && ecv.hash === "", ecv);
  const anc = un.sections.find((x, i) => Object.values(R.q).some((k, j) => k === i && Object.keys(R.q)[j].slice(2, 5) === ids[0]))[0], rang = un.sections.findIndex(x => x[0] === anc);
  const attendues = Object.entries(R.q).filter(([q, k]) => q.slice(2, 5) === ids[0] && k === rang).length;
  await h.p.goto(BASE + u); await h.p.click(`#${anc} .gl-ex`); await h.p.waitForSelector("#cm-partie:not([hidden])"); await h.p.waitForTimeout(200);
  const sur = await h.p.textContent("#cm-partie .ml-sur"), qs = await h.p.getAttribute("#cm-partie", "data-question"); await h.p.click("#cm-choix [data-k=\"0\"]"); if (await h.p.isVisible("#cm-valider")) await h.p.click("#cm-valider"); await h.p.click("#cm-terminer"); await h.p.waitForTimeout(200);
  const retourG = await h.p.getAttribute("#cm-fin-guide", "href");
  verifier("CMFC, guide : « questions sur cette section » ne pose que celles de la section, et la fin y ramène", R.q[qs] === rang && sur.includes(`1 / ${attendues}`) && retourG === `${u}#${anc}` && !h.erreurs.length, { qs, sur, attendues, retourG, e: h.erreurs });
  await h.ctx.close();
  // Depuis les questions : le lien sous la correction, la liste à la fin et les statistiques mènent à la section de renvois.json.
  const E = B.eclair.filter(q => q.sujet === ids[0]), stock = { [CLE]: JSON.stringify({ format: "eclair", rep: { [E[0].id]: { n: 2, ok: 0, boite: 0, due: "2099-01-01" } } }) }, lien = q => { const x = un.sections[R.q[q]]; return `${u}#${x[0]}`; };
  // (Le stockage de départ est remis à chaque page : les statistiques ne voient que E[0].)
  const q = await ouvrir(nav, `/cmfc/#reviser-${ids[0]}`, { largeur: 1280, stockage: stock }); await q.p.waitForTimeout(500); await q.p.click("#cm-commencer"); await q.p.waitForTimeout(200);
  const posee = await q.p.getAttribute("#cm-partie", "data-question"), Q = E.find(x => x.id === posee), faux = Q && Q.choix.findIndex((_, k) => !Q.bonnes.includes(k));
  await q.p.click(`#cm-choix [data-k="${faux}"]`); if (await q.p.isVisible("#cm-valider")) await q.p.click("#cm-valider"); await q.p.waitForTimeout(300);
  const href = await q.p.getAttribute(".cm-guide-lien a", "href"); await q.p.click("#cm-terminer"); await q.p.waitForTimeout(400);
  const fin = await q.p.$$eval("#cm-fin-relire a", l => l.map(x => x.getAttribute("href")));
  await q.p.goto(BASE + "/cmfc/statistiques/"); await q.p.waitForTimeout(600); const st = await q.p.$$eval("#st-relire a", l => l.map(x => x.getAttribute("href")));
  verifier("CMFC, guide : « À relire » sous la correction, à la fin de la révision et dans les statistiques, vers la bonne section", Q && href === lien(Q.id) && fin.join() === lien(Q.id) && st.join() === lien(E[0].id) && !q.erreurs.length, { q: Q && Q.id, href, fin, st, erreurs: q.erreurs });
  await q.ctx.close();
}

async function cmfcEclair(nav) {
  const B = lireBanque(RACINE), E = new Map(B.eclair.map(q => [q.id, q])), CLE = "morand-cmfc-v2";
  const JOUR = "2026-12-15T15:00:00Z", nSujetsE = new Set(B.eclair.map(q => q.sujet)).size;
  const versEclair = p => p.click('#cm-format label:has(input[value="eclair"])').then(() => p.waitForTimeout(60));
  const fausse = q => q.choix.findIndex((_, j) => !q.bonnes.includes(j));
  verifier("CMFC éclair : la banque contient des questions éclair de format attendu (4 choix, une bonne réponse, sources)",
    B.eclair.length > 0 && B.eclair.every(q => q.format === "eclair" && q.choix.length === 4 && q.bonnes.length === 1 && q.sources.length && q.objectifs.length && !q.cas),
    B.eclair.length);

  const { ctx, p, erreurs } = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: JOUR });
  await versEclair(p);
  const a = await p.evaluate(c => ({ aide: document.querySelector("#cm-format-aide").textContent, tag: document.querySelector("#cm-defi-tag").textContent,
    cartes: [...document.querySelectorAll("#cm-accueil .cp-mode")].filter(e => e.offsetParent !== null).length, domaines: document.querySelectorAll("#cm-sujets .cm-domaine").length,
    chrono: document.querySelector("#cm-chrono-etat").textContent, serie: document.querySelector("#cm-serie-etat").textContent,
    format: JSON.parse(localStorage.getItem(c)).format, hyp: [...document.querySelectorAll(".cm-sujet-l")].find(li => li.querySelector("h3").textContent === "Hypertension").querySelector(".cm-sujet-go").title }), CLE);
  const nHyp = B.questions.filter(q => q.sujet === "049").length, nHypE = B.eclair.filter(q => q.sujet === "049").length;
  verifier("CMFC éclair, accueil : quatre modes (défi, révision, contre-la-montre, série), duel et statistiques, aide du format, choix gardé ; chaque sujet compte ses questions en cas et éclair",
    a.cartes === 6 && a.aide.startsWith("Une phrase, quatre choix courts") && a.tag.startsWith("10 questions éclair") && a.domaines === 8 && a.chrono === "2 ou 5 minutes"
    && a.serie === "Jusqu'à la première erreur" && a.format === "eclair" && a.hyp === `0 / ${nHyp} en cas · 0 / ${nHypE} éclair`, a);

  // Sujets : recherche sans accents, filtre, domaines repliés, et un sujet ouvre sa révision.
  const visibles = () => p.evaluate(() => [...document.querySelectorAll(".cm-sujet-l")].filter(li => li.checkVisibility()).map(li => li.querySelector("h3").textContent));
  const deBase = (await visibles()).length; await p.fill("#cm-cherche", "epistax"); const trouve = await visibles();
  await p.fill("#cm-cherche", "zzz"); const rien = await p.textContent("#cm-sujets-vide"); await p.fill("#cm-cherche", "");
  await p.click('.cm-filtres [data-filtre="neufs"]'); const neufs = (await visibles()).length; await p.click('.cm-filtres [data-filtre="revoir"]'); const revoirS = (await visibles()).length;
  await p.click('.cm-filtres [data-filtre="tous"]'); const retour = (await visibles()).length;
  await p.fill("#cm-cherche", "hypertension"); await p.click(".cm-sujet-l:not([hidden]) button"); const choisiS = await p.inputValue("#cm-sujet"); await p.click("#cm-vers-accueil"); await p.fill("#cm-cherche", "");
  verifier("CMFC, sujets : un domaine ouvert, recherche sans accents, filtres, message si rien, et un sujet ouvre sa révision",
    deBase > 0 && deBase < 105 && retour === deBase && trouve.join() === "Épistaxis" && rien.startsWith("Aucun sujet") && neufs === 105 && revoirS === 0 && choisiS === "049", { deBase, trouve, rien, neufs, revoirS, retour, choisiS });

  // Défi éclair : bonne réponse aux questions paires, mauvaise aux impaires.
  await p.click("#cm-defi-go"); await p.waitForTimeout(120);
  const vues = [], attendu = []; let corrOk = true, mele = false;
  for (let i = 0; i < 10; i++) {
    const id = await p.getAttribute("#cm-partie", "data-question"), q = E.get(id);
    const v = await p.evaluate(() => ({ etat: document.querySelector("#cm-etat").textContent, cas: document.querySelector("#cm-cas").hidden,
      ordre: [...document.querySelectorAll("#cm-choix .cm-option")].map(b => Number(b.dataset.k)), enonce: document.querySelector("#cm-enonce").textContent }));
    if (!q || v.etat !== `Défi éclair · ${i + 1} / 10` || !v.cas || v.ordre.length !== 4 || v.enonce !== q.enonce) { corrOk = false; console.error("  question :", id, v); }
    if (q && v.ordre[0] !== q.bonnes[0]) mele = true;
    vues.push(id); attendu.push(i % 2 === 0 ? 1 : 0);
    await p.click(`#cm-choix .cm-option[data-k="${i % 2 === 0 ? q.bonnes[0] : fausse(q)}"]`); await p.waitForTimeout(80);
    const c = await p.evaluate(() => ({ verdict: document.querySelector("#cm-verdict").textContent, corps: document.querySelector("#cm-corr-corps").textContent,
      bonnes: document.querySelectorAll("#cm-choix .cm-bonne").length }));
    const obj = B.objectifs[q.objectifs[0]], src = B.sources[B.extraits[q.sources[0].extrait].source];
    if (!(c.corps.includes(q.explication) && sansPuces(c.corps).includes(sansPuces(obj.element)) && c.corps.includes(src.titre) && c.corps.includes("Relue par un médecin") === !!q.relue
      && c.bonnes === 1 && c.verdict === (attendu[i] ? "Bonne réponse." : "Pas tout à fait.") && (attendu[i] || c.corps.includes(`Bonne réponse : ${q.choix[q.bonnes[0]]} (choix `))))
      { corrOk = false; console.error("  correction :", id, c.verdict); }
    await p.click("#cm-suivante"); await p.waitForTimeout(80);
  }
  const sujets = vues.map(id => E.get(id).sujet);
  verifier("CMFC éclair, défi : 10 questions éclair différentes, sans vignette, un sujet après l'autre ; choix mêlés",
    new Set(vues).size === 10 && new Set(sujets).size === Math.min(10, nSujetsE) && (nSujetsE < 2 || sujets.every((s, i) => !i || s !== sujets[i - 1])) && mele, { sujets, mele });
  verifier("CMFC éclair, défi : correction à chaque question (verdict, bonne réponse et son numéro, explication, élément clé du CMFC, source)", corrOk);
  const fin = await p.evaluate(() => ({ titre: document.querySelector("#cm-fin-titre").textContent, score: document.querySelector("#cm-fin-score").textContent,
    cases: document.querySelectorAll("#cm-fin-cases .cp-case").length, questions: document.querySelectorAll("#cm-fin-liste li.cm-f-q").length, cas: document.querySelectorAll("#cm-fin-liste li.cm-f-cas").length }));
  verifier("CMFC éclair, défi : fin « Défi éclair terminé », score en points et en pourcentage, une case et une ligne par question, sans cas",
    fin.titre === "Défi éclair terminé" && fin.score === "5 / 10 points · 50 %" && fin.cases === 10 && fin.questions === 10 && fin.cas === 0, fin);
  const m = await p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);
  verifier("CMFC éclair, révision espacée : réussie au défi, la question revient dans 3 jours ; manquée, le lendemain",
    vues.every((id, i) => { const r = m.rep[id]; return attendu[i] ? r.boite === 1 && r.due === "2026-12-18" : r.boite === 0 && r.due === "2026-12-16"; }), Object.fromEntries(vues.map(id => [id, m.rep[id]])));

  // Le défi éclair et le défi en cas sont distincts ; le format choisi revient à la visite suivante.
  await p.click("#cm-fin-accueil"); await p.waitForTimeout(60);
  const etatE = await p.textContent("#cm-defi-etat");
  await p.click('#cm-format label:has(input[value="cas"])'); await p.waitForTimeout(60);
  const etatCas = await p.evaluate(() => ({ defi: document.querySelector("#cm-defi-etat").textContent, montre: document.querySelector("#cm-section-montre").hidden }));
  await versEclair(p);
  const garde = JSON.stringify(await p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE));
  const r2 = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: JOUR, stockage: { [CLE]: garde } });
  const visite = await r2.p.evaluate(() => ({ coche: document.querySelector('input[name="cm-format"]:checked').value, montre: document.querySelector("#cm-section-montre").hidden,
    defi: document.querySelector("#cm-defi-etat").textContent }));
  await r2.ctx.close();
  verifier("CMFC éclair : défi éclair fait (score à l'accueil), défi en cas encore à faire ; le format choisi revient à la visite suivante",
    etatE === "Fait aujourd'hui : 5 / 10 points" && etatCas.defi === "Nouveau défi aujourd'hui" && etatCas.montre && visite.coche === "eclair" && !visite.montre && visite.defi === etatE,
    { etatE, etatCas, visite });

  // Même jour, autre appareil : le même défi éclair, avec les choix dans le même ordre.
  const autre = await ouvrir(nav, "/cmfc/", { largeur: 1280, horloge: JOUR });
  await versEclair(autre.p); await autre.p.click("#cm-defi-go"); await autre.p.waitForTimeout(100);
  const premier = await autre.p.evaluate(() => ({ id: document.querySelector("#cm-partie").dataset.question, ordre: [...document.querySelectorAll("#cm-choix .cm-option")].map(b => b.dataset.k).join() }));
  await autre.ctx.close();
  const encore = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: JOUR });
  await versEclair(encore.p); await encore.p.click("#cm-defi-go"); await encore.p.waitForTimeout(100);
  const ordre2 = await encore.p.$$eval("#cm-choix .cm-option", bs => bs.map(b => b.dataset.k).join()); await encore.ctx.close();
  verifier("CMFC éclair, défi : le même pour tous le même jour (questions et ordre des choix)", premier.id === vues[0] && premier.ordre === ordre2, premier);

  // Révision éclair : les questions du défi ne sont pas dues ; les autres arrivent, jusqu'à 20 nouvelles par jour.
  await p.click("#cm-revision-go"); await p.waitForTimeout(60);
  const nNouv = Math.min(20, B.eclair.length - vues.length), compte = await p.textContent("#cm-reglage-compte"), tagRev = await p.textContent("#cm-reglage-tag");
  await p.click("#cm-commencer"); await p.waitForTimeout(80);
  const rev = []; let revOk = true;
  while (!(await p.isHidden("#cm-partie")) && rev.length < 30) {
    const q = E.get(await p.getAttribute("#cm-partie", "data-question"));
    if (!q || vues.includes(q.id) || !(await p.isHidden("#cm-cas"))) revOk = false;
    rev.push(q && q.id); await p.click(`#cm-choix .cm-option[data-k="${q.bonnes[0]}"]`); await p.waitForTimeout(50); await p.click("#cm-suivante"); await p.waitForTimeout(50);
  }
  const m2 = await p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);
  verifier("CMFC éclair, révision : seulement des questions éclair nouvelles (20 par jour au plus), sans vignette ; compte à part de la révision en cas",
    compte === `Aujourd'hui : 0 à revoir, ${nNouv} nouvelle${nNouv > 1 ? "s" : ""}` && tagRev === "Répétition espacée · éclair" && rev.length === nNouv && new Set(rev).size === nNouv && revOk
    && (await p.textContent("#cm-fin-titre")) === "Révision terminée" && m2.nouvellesE.n === nNouv && m2.nouvellesE.jour === "2026-12-15" && m2.nouvelles.n === 0 && !erreurs.length,
    { compte, tagRev, n: rev.length, nNouv, nouvellesE: m2.nouvellesE, erreurs });
  await ctx.close();

  // Contre-la-montre de 2 minutes, horloge factice : bonne, mauvaise, bonne, puis le temps s'écoule.
  const ch = await ouvrir(nav, "/cmfc/", { largeur: 390, horloge: JOUR, installer: true });
  await versEclair(ch.p); await ch.p.click("#cm-chrono-go"); await ch.p.waitForTimeout(60);
  const reg = await ch.p.evaluate(() => ({ titre: document.querySelector("#cm-reglage-titre").textContent, duree: !document.querySelector("#cm-r-duree").hidden,
    compte: document.querySelector("#cm-reglage-compte").textContent, coche: document.querySelector('input[name="cm-duree"]:checked').value }));
  await ch.p.click("#cm-commencer"); await ch.p.waitForTimeout(60);
  const jouees = [];
  for (const [bonne, pause] of [[true, 600], [false, 1700], [true, 600]]) {
    const q = E.get(await ch.p.getAttribute("#cm-partie", "data-question")); jouees.push(q.id);
    await ch.p.click(`#cm-choix .cm-option[data-k="${bonne ? q.bonnes[0] : fausse(q)}"]`); await ch.p.clock.runFor(pause);
  }
  const enJeu = await ch.p.evaluate(() => ({ etat: document.querySelector("#cm-etat").textContent, chrono: document.querySelector("#cm-chrono").textContent,
    visible: !document.querySelector("#cm-chrono").hidden, corr: document.querySelector("#cm-corr").hidden, bouton: document.querySelector("#cm-terminer").textContent }));
  await ch.p.clock.fastForward("02:01"); await ch.p.waitForTimeout(60);
  const finCh = await ch.p.evaluate(() => ({ titre: document.querySelector("#cm-fin-titre").textContent, score: document.querySelector("#cm-fin-score").textContent,
    record: document.querySelector("#cm-fin-serie").textContent, reprise: !document.querySelector("#cm-fin-reprise").hidden,
    manquees: [...document.querySelectorAll("#cm-fin-liste li.cm-f-reprise")].map(li => li.textContent) }));
  const qm = E.get(jouees[1]);
  verifier("CMFC éclair, contre-la-montre : réglage (2 min par défaut, sans record), chronomètre et compte en jeu, pas de correction entre les questions",
    reg.titre === "Contre-la-montre" && reg.duree && reg.compte === "Aucun record pour ce choix" && reg.coche === "120"
    && enJeu.etat === "Contre-la-montre · 2 bonnes réponses" && enJeu.visible && /^1:5\d$/.test(enJeu.chrono) && enJeu.corr && enJeu.bouton === "Arrêter", { reg, enJeu });
  verifier("CMFC éclair, contre-la-montre : « Temps écoulé », score sur les questions répondues, nouveau record, question manquée reprise avec sa bonne réponse et sa correction",
    finCh.titre === "Temps écoulé" && finCh.score === "2 bonnes réponses sur 3 en 2:00" && finCh.record === "Nouveau record" && finCh.reprise && finCh.manquees.length === 1
    && finCh.manquees[0].includes(qm.enonce) && finCh.manquees[0].includes(`Bonne réponse : ${qm.choix[qm.bonnes[0]]}`) && finCh.manquees[0].includes(qm.explication), finCh);
  await ch.p.click("#cm-fin-accueil"); await ch.p.waitForTimeout(60);
  const recCh = await ch.p.textContent("#cm-chrono-etat");

  // Série sans faute : deux bonnes réponses, puis une erreur, corrigée en entier.
  await ch.p.click("#cm-serie-go"); await ch.p.waitForTimeout(60);
  const regSerie = await ch.p.evaluate(() => ({ titre: document.querySelector("#cm-reglage-titre").textContent, duree: document.querySelector("#cm-r-duree").hidden }));
  await ch.p.click("#cm-commencer"); await ch.p.waitForTimeout(60);
  for (let i = 0; i < 2; i++) { const q = E.get(await ch.p.getAttribute("#cm-partie", "data-question")); jouees.push(q.id); await ch.p.click(`#cm-choix .cm-option[data-k="${q.bonnes[0]}"]`); await ch.p.clock.runFor(600); }
  const qs = E.get(await ch.p.getAttribute("#cm-partie", "data-question")); jouees.push(qs.id);
  await ch.p.click(`#cm-choix .cm-option[data-k="${fausse(qs)}"]`); await ch.p.clock.runFor(2000);
  const err = await ch.p.evaluate(() => ({ corr: !document.querySelector("#cm-corr").hidden, verdict: document.querySelector("#cm-verdict").textContent,
    corps: document.querySelector("#cm-corr-corps").textContent, suivante: document.querySelector("#cm-suivante").textContent, etat: document.querySelector("#cm-etat").textContent }));
  await ch.p.click("#cm-suivante"); await ch.p.waitForTimeout(60);
  const finSe = await ch.p.evaluate(() => ({ titre: document.querySelector("#cm-fin-titre").textContent, score: document.querySelector("#cm-fin-score").textContent, record: document.querySelector("#cm-fin-serie").textContent }));
  await ch.p.click("#cm-fin-accueil"); await ch.p.waitForTimeout(60);
  const recSe = await ch.p.textContent("#cm-serie-etat"), m3 = await ch.p.evaluate(c => JSON.parse(localStorage.getItem(c)), CLE);
  verifier("CMFC éclair, série : sans durée ; on continue tant que c'est juste, la première erreur est corrigée en entier, puis « Série terminée » et le record",
    regSerie.titre === "Série sans faute" && regSerie.duree && err.corr && err.verdict === "Pas tout à fait." && err.corps.includes(qs.explication) && err.suivante === "Voir le résultat"
    && err.etat === "Série sans faute · 2" && finSe.titre === "Série terminée" && finSe.score === "2 bonnes réponses de suite" && finSe.record === "Nouveau record", { regSerie, err, finSe });
  verifier("CMFC éclair : records à l'accueil ; contre-la-montre et série ne touchent pas au calendrier de révision",
    recCh === "Records : 2 en 2 min" && recSe === "Record : 2 bonnes réponses de suite" && jouees.every(id => !m3.rep[id]) && Object.keys(m3.rep).length === 0 && !ch.erreurs.length,
    { recCh, recSe, rep: m3.rep, erreurs: ch.erreurs });
  await ch.ctx.close();
}

async function sombre(nav) {
  for (const u of ["/", "/guides/", "/guides/ressources-communautaires/", "/crds/", "/codes/", "/confidentialite/", "/merci/", "/locomoteur/", "/locomoteur/genou/"]) {
    const { ctx, p } = await ouvrir(nav, u, { sombre: true });
    if (u === "/merci/") await p.waitForTimeout(2600);   // les entrées en fondu
    const r = await p.evaluate(() => { const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
      const fond = e => { while (e) { const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); if (m && (m.length < 4 || +m[3] > .5)) return getComputedStyle(e).backgroundColor; e = e.parentElement; } return "rgb(255,255,255)"; };
      const faibles = [];
      for (const e of document.querySelectorAll("body *")) { if (!e.offsetParent) continue; const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(" "); if (!t || /^\p{Extended_Pictographic}+$/u.test(t)) continue;
        const cs = getComputedStyle(e), b = e.getBoundingClientRect(); if (+cs.opacity < .1 || cs.visibility === "hidden" || b.width < 2 || b.height < 2) continue;
        const a = lum(cs.color), f = lum(fond(e)), c = (Math.max(a, f) + .05) / (Math.min(a, f) + .05); if (c < 3) faibles.push(`${t.slice(0, 24)} (${c.toFixed(1)})`); }
      return { page: getComputedStyle(document.body).backgroundColor, faibles: [...new Set(faibles)].slice(0, 6) }; });
    const m = r.page.match(/\d+/g).map(Number);
    verifier(`${u} en mode sombre : le fond est sombre`, m[0] + m[1] + m[2] < 150, r.page);
    verifier(`${u} en mode sombre : textes lisibles`, r.faibles.length === 0, r.faibles);
    await ctx.close();
  }
}

/* 9. Fichiers : référencement, sécurité du contenu, service worker, plan du site (sans navigateur). */
function fichiers() {
  for (const [f, canon] of [["index.html", "/"], ["guides/index.html", "/guides/"], ["guides/ressources-communautaires/index.html", "/guides/ressources-communautaires/"], ["crds/index.html", "/crds/"], ["codes/index.html", "/codes/"], ["confidentialite/index.html", "/confidentialite/"]]) {
    const h = lire(f);
    verifier(`${f} : adresse canonique sous www.morand.org`, h.includes(`<link rel="canonical" href="https://www.morand.org${canon}">`));
    verifier(`${f} : une description`, /<meta name="description" content="[^"]{50,}">/.test(h));
    let ok = true; for (const [, j] of h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) { try { JSON.parse(j); } catch (e) { ok = false; } }
    verifier(`${f} : données structurées valides`, ok);
  }
  {
    // Toute page de /locomoteur/ ouverte aux moteurs de recherche porte sa propre adresse canonique ; les planches de travail d'outils/ restent hors des moteurs.
    const faux = fs.readdirSync(path.join(RACINE, "locomoteur"), { recursive: true }).filter(f => /(^|[\\/])index\.html$/.test(f)).map(f => `locomoteur/${f.replace(/\\/g, "/")}`)
      .filter(f => { const h = lire(f); return !/name="robots"[^>]*noindex|http-equiv="refresh"/.test(h) && !h.includes(`<link rel="canonical" href="https://www.morand.org/${f.replace(/index\.html$/, "")}">`); });
    const planches = fs.readdirSync(path.join(RACINE, "outils"), { recursive: true }).filter(f => f.endsWith(".html") && !/name="robots" content="noindex/.test(lire(`outils/${f}`)));
    verifier("MSK Morand : adresse canonique sur chaque page indexable ; pages de travail d'outils/ non indexées", !faux.length && !planches.length, { faux: faux.slice(0, 5), planches });
  }
  verifier("map/index.html : adresse canonique laissée à Trouve ta clinique", lire("map/index.html").includes('<link rel="canonical" href="https://trouvetaclinique.ca/monteregie/">'));
  // Pages écrites pour Morand : politique de sécurité stricte, donc ni style en ligne ni script en ligne.
  for (const f of ["index.html", "crds/index.html", "codes/index.html", "confidentialite/index.html", "merci/index.html", "locomoteur/index.html", "locomoteur/genou/index.html", "capitales/index.html", "capitales/compte/index.html", "capitales/classement/index.html", "capitales/duel/index.html", "antidepresseurs/index.html", "antidepresseurs/choix/index.html", "anxiete/index.html", "anxiete/choix/index.html", "douleur/index.html", "douleur/choix/index.html", "migraine/index.html", "migraine/choix/index.html", "insomnie/index.html", "insomnie/choix/index.html", "contraception/index.html", "contraception/choix/index.html", "guides/aide-decision/index.html", "lumisigouin/index.html"]) {
    const h = lire(f);
    verifier(`${f} : politique de sécurité du contenu présente`, /Content-Security-Policy" content="default-src 'self'/.test(h));
    verifier(`${f} : aucun attribut style, aucun script en ligne`, !/\sstyle="/.test(h) && !/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>/.test(h));
    // Scripts, feuilles de style, images et cadres : tous de ce site (les liens <a> vers les sources sont permis).
    const ressources = [...h.matchAll(/<(?:script|img|iframe|source|video|audio|embed|object)\b[^>]*\s(?:src|data)="([^"]+)"|<link\b(?![^>]*rel="canonical")[^>]*\shref="([^"]+)"/g)].map(m => m[1] || m[2]);
    verifier(`${f} : aucune ressource d'un autre site`, ressources.length > 0 && ressources.every(x => x.startsWith("/") && !x.startsWith("//")), ressources.filter(x => !x.startsWith("/")));
  }
  const sw = lire("sw.js"), liste = JSON.parse("[" + sw.match(/const FICHIERS = \[([\s\S]*?)\];/)[1] + "]");
  const absents = liste.filter(u => !fs.existsSync(path.join(RACINE, u.endsWith("/") ? u + "index.html" : u)));
  verifier("service worker : chaque fichier à garder existe", absents.length === 0, absents);
  const plan = [...lire("sitemap.xml").matchAll(/<loc>https:\/\/www\.morand\.org(\/[^<]*)<\/loc>/g)].map(m => m[1]);
  verifier("plan du site : accueil, Guide, ressources, CRDS, Codes, confidentialité et Wealth", ["/", "/wealth/", "/guides/", "/guides/ressources-communautaires/", "/crds/", "/codes/", "/confidentialite/"].every(u => plan.includes(u)) && !plan.includes("/map/"), plan);
  // Jusqu'aux bords (viewport-fit=cover) seulement dans l'app installée : dans Safari (iOS 26), la barre d'adresse flottante couvrirait le pied.
  for (const f of ["index.html", "merci/index.html"]) {
    const h = lire(f);
    verifier(`${f} : pas de « viewport-fit=cover » dans le navigateur ; ajouté par plein-ecran.js dans l'app installée`, !h.includes("viewport-fit=cover") && h.indexOf('<script src="/morand/plein-ecran.js"></script>') > h.indexOf('name="viewport"'));
  }
  verifier("plein-ecran.js : n'ajoute « cover » qu'en mode app installée", /display-mode: standalone/.test(lire("morand/plein-ecran.js")) && /viewport-fit=cover/.test(lire("morand/plein-ecran.js")));
  // Fiches résumées et synthèses du locomoteur : toutes au plan (sauf les « noindex »), aucune adresse en double ni vers un dossier absent.
  const fichesLoco = fs.readdirSync(path.join(RACINE, "locomoteur")).flatMap(r => ["fiches", "synthese"].flatMap(s => {
    const d = path.join(RACINE, "locomoteur", r, s); if (!fs.existsSync(d) || !fs.statSync(d).isDirectory()) return [];
    return fs.readdirSync(d).filter(n => fs.existsSync(path.join(d, n, "index.html"))).map(n => `/locomoteur/${r}/${s}/${n}/`); }));
  const manquent = fichesLoco.filter(u => !plan.includes(u) && !lire(u.slice(1) + "index.html").includes('content="noindex'));
  const caches = fichesLoco.filter(u => plan.includes(u) && lire(u.slice(1) + "index.html").includes('content="noindex'));
  verifier("plan du site : chaque fiche résumée et synthèse du locomoteur (sauf « noindex »), sans doublon ni page absente",
    fichesLoco.length > 300 && !manquent.length && !caches.length && new Set(plan).size === plan.length && plan.every(u => u === "/wealth/" || fs.existsSync(path.join(RACINE, u.slice(1), "index.html"))),
    { total: fichesLoco.length, manquent, caches });
  verifier("remerciements : page cachée (non indexée, absente du plan du site)", lire("merci/index.html").includes('<meta name="robots" content="noindex,nofollow">') && !plan.includes("/merci/"));
  verifier("Lumisigouin : page cachée (non indexée, absente du plan du site et de robots.txt), sans clé de signature", lire("lumisigouin/index.html").includes('<meta name="robots" content="noindex,nofollow">') && !plan.some(u => u.startsWith("/lumisigouin")) && !lire("robots.txt").includes("lumisigouin")
    && !fs.readdirSync(path.join(RACINE, "lumisigouin"), { recursive: true }).some(f => /\.(keystore|jks|properties|zip)$/.test(f)));
  verifier("MSK Morand : pages publiques (indexées, au plan du site et à l'accueil)", ["locomoteur/index.html", "locomoteur/genou/index.html"].every(f => !lire(f).includes("noindex"))
    && plan.includes("/locomoteur/") && plan.includes("/locomoteur/consultation/") && lire("index.html").includes('href="/locomoteur/"'));
  verifier("Quiz et Morandle : pages publiques (indexées, au plan du site, liées du hub MSK et entre elles ; Morandle aussi de l'accueil)",
    ["entrainement/index.html", "locomoteur/morandle/index.html"].every(f => !lire(f).includes("noindex")) && plan.includes("/entrainement/") && plan.includes("/locomoteur/morandle/")
    && lire("locomoteur/index.html").includes('href="/entrainement/"') && ["index.html", "locomoteur/index.html"].every(f => lire(f).includes('href="/locomoteur/morandle/"'))
    && lire("entrainement/index.html").includes('href="/locomoteur/morandle/"') && lire("locomoteur/morandle/index.html").includes('href="/entrainement/"'));
  // Recherche de l'accueil : l'index des fiches MSK couvre toutes les fiches publiées (relancer outils/locomoteur/recherche-index.mjs).
  const rech = JSON.parse(lire("locomoteur/recherche.json"));
  const pagesHY = fs.readdirSync(path.join(RACINE, "locomoteur")).flatMap(r => { const d = path.join(RACINE, "locomoteur", r, "fiches");
    return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d).filter(x => fs.existsSync(path.join(d, x, "index.html")) && !/http-equiv="refresh"/i.test(fs.readFileSync(path.join(d, x, "index.html"), "utf8"))).map(x => `/locomoteur/${r}/fiches/${x}/`) : []; });
  const pdfs = fs.readdirSync(path.join(RACINE, "locomoteur")).flatMap(r => { const d = path.join(RACINE, "locomoteur", r, "patients");
    return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d).filter(x => x.endsWith(".pdf")).map(x => `/locomoteur/${r}/patients/${x}`) : []; });
  verifier("Recherche : l'index couvre toutes les fiches résumées et toutes les fiches patients publiées, sans lien mort",
    pagesHY.length > 200 && pagesHY.every(u => rech.fiches.some(x => x.u === u)) && rech.fiches.filter(x => x.u.includes("/fiches/")).length === pagesHY.length
    && rech.fiches.filter(x => x.u.includes("/synthese/")).length === 77 && rech.fiches.every(x => fs.existsSync(path.join(RACINE, x.u, "index.html")))
    && rech.patients.length >= 129 && rech.patients.every(x => pdfs.includes(x.u)));
  // Fiches synthèse : 70 fiches et 7 pages d'annexes, sans style en ligne (CSP), liées depuis leurs fiches résumées.
  const synth = fs.readdirSync(path.join(RACINE, "locomoteur")).flatMap(r => { const d = path.join(RACINE, "locomoteur", r, "synthese");
    return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d).filter(x => fs.existsSync(path.join(d, x, "index.html"))).map(x => path.join(d, x, "index.html")) : []; });
  const liensSy = JSON.parse(lire("outils/locomoteur/synthese-liens.json"));
  verifier("Fiches synthèse : 70 fiches et 7 annexes, sans style ni script en ligne, et le lien « Synthèse » sur chaque fiche résumée liée",
    synth.length === 77 && synth.every(f => { const h = fs.readFileSync(f, "utf8"); return !/ style="|<script(?! src)/.test(h); })
    && Object.entries(liensSy).every(([u, l]) => l.every(x => fs.readFileSync(path.join(RACINE, u, "index.html"), "utf8").includes(`href="${x.u}"`))));
  const pays = JSON.parse(lire("capitales/pays.json"));
  verifier("Capitales : non indexée, absente du plan du site ; liée seulement par « Géographie », en tête de l'accueil", lire("capitales/index.html").includes('<meta name="robots" content="noindex, nofollow">') && !plan.includes("/capitales/")
    && lire("index.html").split('href="/capitales/"').length === 2 && ["locomoteur/index.html", "entrainement/index.html"].every(f => !lire(f).includes("/capitales/")));
  // Examen CMFC : la page d'entrée est indexée et au plan du site (27 déc. 2026) ; le guide, le duel et les statistiques, non. L'accueil y mène (en-tête et pastille). Banque à jour et cohérente.
  const cm = lire("cmfc/index.html"), pagesSite = fs.readdirSync(RACINE, { recursive: true }).filter(f => f.endsWith(".html") && !/^(cmfc|outils|tests|node_modules)\//.test(f));
  const versCmfc = pagesSite.filter(f => /href="\/cmfc\//.test(fs.readFileSync(path.join(RACINE, f), "utf8")));
  verifier("CMFC : page d'entrée indexée, seule de la section au plan du site, avec image de partage ; seul l'accueil y mène ; sans style ni script en ligne",
    cm.includes('<meta name="robots" content="index,follow') && cm.includes('<link rel="canonical" href="https://www.morand.org/cmfc/">') && cm.includes("/morand/og-cmfc.png") && fs.existsSync(path.join(RACINE, "morand/og-cmfc.png")) && plan.filter(u => u.startsWith("/cmfc/")).join() === "/cmfc/" && versCmfc.join() === "index.html" && !/ style="|<script(?! src)/.test(cm), versCmfc);
  verifier("CMFC : duel et statistiques non indexés, sans style ni script en ligne, avec les comptes de Géographie", ["cmfc/duel/index.html", "cmfc/statistiques/index.html", "cmfc/relecture/index.html", "cmfc/guide/index.html", ...Object.values(JSON.parse(lire("cmfc/guide/renvois.json")).sujets).map(s => `cmfc/guide/${s.slug}/index.html`)].every(f => { const h = lire(f);
    return h.includes('<meta name="robots" content="noindex, nofollow">') && !/ style="|<script(?! src)/.test(h) && h.includes('src="/capitales/compte/compte.js"') && h.includes('src="/cmfc/suivi.js"'); }));
  const cmOutil = args => { try { execFileSync("node", args, { cwd: RACINE, stdio: "pipe" }); return true; } catch (e) { return String(e.stdout || "") + String(e.stderr || ""); } };
  const glPages = Object.values(JSON.parse(lire("cmfc/guide/renvois.json")).sujets).map(s => `cmfc/guide/${s.slug}/index.html`);
  verifier("CMFC, guide : aucun code de lien « {NNN# » resté dans une page, gravure et questions du sujet présentes", glPages.every(f => { const h = lire(f); return !/\{\d{3}#/.test(h) && h.includes('class="cm-grav gl-livres"') && h.includes('class="gl-verif"'); }) && fs.existsSync(path.join(RACINE, "cmfc/gravures/livres.webp")), glPages.filter(f => /\{\d{3}#/.test(lire(f))));
  const glObj = Object.entries(JSON.parse(lire("cmfc/guide/renvois.json")).sujets).filter(([id, s]) => { const h = lire(`cmfc/guide/${s.slug}/index.html`), tete = h.slice(h.indexOf('class="gl-examen"'), h.indexOf("</ol></section>")).replace(/<[^>]+>/g, "").replace(/\s/g, "").replace(/&amp;/g, "&"), sansEsp = t => (t || "").replace(/([:;.)]) - /g, "$1•").replace(/\s/g, ""); // les puces officielles sont en liste : les espaces ne comptent pas
    const f = fs.readdirSync(path.join(RACINE, "outils/cmfc/registre")).find(x => x.startsWith(id + "-")), l = JSON.parse(lire("outils/cmfc/registre/" + f)).objectifs;
    return !l.every(o => tete.includes(sansEsp(o.texte_element)) && tete.includes(sansEsp(o.texte_sous_element))) || (h.match(/class="gl-cible"|class="gl-hors"/g) || []).length !== s.sections.length; }).map(([id]) => id);
  verifier("CMFC, guide : tous les objectifs officiels, mot pour mot, en tête de chaque sujet, et ceux de chaque section à son début", !glObj.length, glObj);
  const glTextes = cmOutil(["outils/cmfc/guide/verifier-guide.mjs"]), glAJour = cmOutil(["outils/cmfc/guide/construire-guide.mjs", "--verifier"]), glPdf = cmOutil(["outils/cmfc/guide/construire-pdf.cjs", "--verifier"]);
  verifier("CMFC, guide : textes conformes à leurs passages cités, pages et PDF à jour", glTextes === true && glAJour === true && glPdf === true, { glTextes, glAJour, glPdf });
  const cmBanque = cmOutil(["outils/cmfc/verifier-banque.mjs"]), cmAJour = cmOutil(["outils/cmfc/construire-banque.mjs", "--verifier"]);
  verifier("CMFC : banque cohérente (outils/cmfc/verifier-banque.mjs) et cmfc/banque/ à jour (construire-banque.mjs)", cmBanque === true && cmAJour === true,
    [cmBanque, cmAJour].filter(x => x !== true).map(x => x.slice(-400)));
  // Tableaux 2026 : sous le tableau, une légende courte (les cotes) reste visible ; la légende complète et les renvois se replient
  // derrière « Légende et renvois » (ouverts dans le guide PDF, et à l'impression par /morand/impression.js).
  for (const t of ["antidepresseurs", "anxiete", "douleur", "migraine", "insomnie", "contraception"]) {
    const h = lire(`${t}/index.html`), leg = (h.match(/<div class="legende" id="ad-legende">[\s\S]*?<\/div>/) || [""])[0];
    const replie = (leg.match(/<details class="l-plus"><summary>Légende et renvois<\/summary>([\s\S]*?)<\/details>/) || ["", ""])[1];
    verifier(`${t} : légende courte visible (OO, O, X, XX, case vide), légende complète et renvois repliés ; ouverts dans le guide PDF et à l'impression`,
      /<p class="l-court"><b>OO<\/b> avantage marqué · <b>O<\/b> avantageux · <b>X<\/b> désavantageux · <b>XX<\/b> contre-indiqué · case vide : neutre<\/p>/.test(leg)
      && /<p class="renvoi">/.test(replie) && !/<p class="renvoi">/.test(leg.replace(replie, "")) && replie.includes("<p>O = ")
      && h.includes('<script src="/morand/impression.js" defer></script>') && lire(`outils/${t}/tableau.py`).includes('<details class=\"l-plus\" open>'));
  }
  verifier("impression.js : à l'impression, les parties repliées s'ouvrent, puis se referment", /beforeprint/.test(lire("morand/impression.js")) && /afterprint/.test(lire("morand/impression.js")));
  // Antidépresseurs : tableau 2026 caché, avec son guide PDF.
  const ad = lire("antidepresseurs/index.html");
  // Le tableau reste caché ; seul l'outil (comparateur) est mis en avant, par une pastille de l'accueil.
  verifier("Antidépresseurs : tableau caché (non indexé, absent du plan du site, lié seulement depuis l'outil et la page « Aide à la décision »)", ad.includes('<meta name="robots" content="noindex, nofollow">') && !plan.some(u => u.startsWith("/antidepresseurs/"))
    && ["index.html", "locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !lire(f).includes('href="/antidepresseurs/"')));
  verifier("Antidépresseurs : tableau signé Philippe Teboul M.D., décembre 2026, 19 molécules et 46 lignes",
    ad.includes('class="t-auteur">Philippe Teboul M.D.<') && ad.includes(">décembre 2026<")
    && (ad.match(/<th scope="col" class="m /g) || []).length === 19 && (ad.match(/<th scope="row" class="lib"/g) || []).length === 46);
  const guidePdf = path.join(RACINE, "antidepresseurs/guide-antidepresseurs-2026.pdf");
  verifier("Antidépresseurs : le guide PDF existe et est lié sous le tableau", ad.includes('href="/antidepresseurs/guide-antidepresseurs-2026.pdf"')
    && fs.existsSync(guidePdf) && fs.readFileSync(guidePdf).subarray(0, 5).toString() === "%PDF-");
  verifier("Antidépresseurs : références numérotées sous le tableau", (ad.match(/<li>/g) || []).length >= 120);
  // Le tableau d'origine d'Eric Teboul (mai 2017) : encadré « Adapté du tableau… » au-dessus des références, première référence, PDF hébergé ici.
  const t2017 = path.join(RACINE, "antidepresseurs/tableau-eric-teboul-mai-2017.pdf"), refsAD = ad.slice(ad.indexOf('class="refs"'));
  verifier("Antidépresseurs : encadré « Adapté du tableau d'Eric Teboul M.D. » avec un lien vers son tableau de mai 2017, au-dessus des références",
    /<aside class="source"[^>]*>[\s\S]*?Adapté du tableau d'Eric Teboul M\.D\.[\s\S]*?href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"[\s\S]*?<\/aside>\s*<section class="refs"/.test(ad)
    && fs.existsSync(t2017) && fs.readFileSync(t2017).subarray(0, 5).toString() === "%PDF-" && fs.readFileSync(t2017).includes("Eric Teboul"));
  verifier("Antidépresseurs : le tableau d'Eric Teboul (mai 2017) est la première référence", /<ol>\s*<li>Teboul E\. Individualiser le traitement par antidépresseur \[tableau\]\. Mai 2017[^<]*— <a href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"/.test(refsAD));
  const choix = lire("antidepresseurs/choix/index.html"), AD = donneesAD();
  verifier("Antidépresseurs, outil : non indexé, lié depuis le tableau, la page « Aide à la décision » du Guide et la pastille « Antidépresseur · le comparateur » de l'accueil", choix.includes('<meta name="robots" content="noindex, nofollow">') && !plan.includes("/antidepresseurs/choix/")
    && ad.includes('href="/antidepresseurs/choix/"') && /class="promo"><a href="\/cmfc\/">[\s\S]*?<\/a><a href="\/locomoteur\/morandle\/">[\s\S]*?<\/a><a href="\/antidepresseurs\/choix\/"><span class="promo-nv">Nouveau<\/span><span class="promo-texte"><strong>Antidépresseur<\/strong><span class="promo-detail"> · le comparateur</.test(lire("index.html"))
    && lire("guides/aide-decision/index.html").includes('href="/antidepresseurs/choix/"')
    && ["locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !lire(f).includes("/antidepresseurs/")));
  // Anxiété sans dépression : tableau 2026 caché, guide PDF et outil, sur le modèle des antidépresseurs.
  const anx = lire("anxiete/index.html"), choixAnx = lire("anxiete/choix/index.html"), ANX = donneesANX();
  verifier("Anxiété : tableau et outil cachés (non indexés, absents du plan du site, non liés de l'accueil, du MSK, du quiz ni des guides)",
    [anx, choixAnx].every(h => h.includes('<meta name="robots" content="noindex, nofollow">')) && !plan.some(u => u.startsWith("/anxiete/"))
    && ["index.html", "locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !/href="\/anxiete\//.test(lire(f))));
  verifier("Anxiété : tableau signé Philippe Teboul M.D., décembre 2026, 24 molécules et 38 lignes",
    anx.includes('class="t-auteur">Philippe Teboul M.D.<') && anx.includes(">décembre 2026<")
    && (anx.match(/<th scope="col" class="m /g) || []).length === 24 && (anx.match(/<th scope="row" class="lib"/g) || []).length === 38);
  const guideAnx = path.join(RACINE, "anxiete/guide-anxiete-2026.pdf");
  verifier("Anxiété : le guide PDF existe et est lié sous le tableau", anx.includes('href="/anxiete/guide-anxiete-2026.pdf"')
    && fs.existsSync(guideAnx) && fs.readFileSync(guideAnx).subarray(0, 5).toString() === "%PDF-");
  verifier("Anxiété : encadré « Méthode du tableau d'Eric Teboul M.D. » (lien vers son tableau de mai 2017), qui est aussi la première référence",
    /<aside class="source"[^>]*>[\s\S]*?Méthode du tableau d'Eric Teboul M\.D\.[\s\S]*?href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"[\s\S]*?<\/aside>\s*<section class="refs"/.test(anx)
    && /<ol>\s*<li>Teboul E\. Individualiser le traitement par antidépresseur \[tableau\]\. Mai 2017/.test(anx.slice(anx.indexOf('class="refs"'))) && (anx.match(/<li>/g) || []).length >= 80);
  verifier("Anxiété, outil : lié depuis son tableau, la page « Aide à la décision » et l'outil des antidépresseurs (et inversement)",
    anx.includes('href="/anxiete/choix/"') && lire("guides/aide-decision/index.html").includes('href="/anxiete/choix/"')
    && choix.includes('href="/anxiete/choix/"') && choixAnx.includes('href="/antidepresseurs/choix/"'));
  verifier("Anxiété, outil : une case par ligne du tableau (38), 24 molécules avec dose de départ, augmentation, dose habituelle et maximale, et page de leur fiche dans le guide",
    ANX.lignes.length === 38 && ANX.lignes.every(l => choixAnx.includes(`value="${l.id}"`)) && ANX.molecules.length === 24
    && ANX.molecules.every(m => ["depart", "titration", "habituelle", "max"].every(k => m.fiche[k].length > 3) && m.page >= 15)
    && ANX.troubles.map(t => t.id).join() === "tag,panique,tas,tspt,toc");
  verifier("Anxiété : chaque fiche précise la couverture RAMQ (outil et guide PDF)",
    ANX.molecules.every(m => /^inscrit à la Liste des médicaments de la RAMQ \(/.test(m.fiche.ramq))
    && lire("anxiete/choix/choix.js").includes('["Couverture RAMQ", f.ramq]') && lire("outils/anxiete/guide.py").includes('("Couverture RAMQ", f["ramq"])'));
  // Douleur aiguë et chronique : tableau 2026 caché, guide PDF et outil, sur le même modèle; statut RAMQ et co-analgésie.
  const dou = lire("douleur/index.html"), choixDou = lire("douleur/choix/index.html"), DOU = donneesDOU();
  verifier("Douleur : tableau et outil cachés (non indexés, absents du plan du site, non liés de l'accueil, du MSK, du quiz ni des guides)",
    [dou, choixDou].every(h => h.includes('<meta name="robots" content="noindex, nofollow">')) && !plan.some(u => u.startsWith("/douleur/"))
    && ["index.html", "locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !/href="\/douleur\//.test(lire(f))));
  verifier("Douleur : tableau signé Philippe Teboul M.D., décembre 2026, 20 molécules en trois blocs et 41 lignes",
    dou.includes('class="t-auteur">Philippe Teboul M.D.<') && dou.includes(">décembre 2026<") && dou.includes(">CO-ANALGÉSIQUES (ADJUVANTS)<")
    && (dou.match(/<th scope="col" class="m /g) || []).length === 20 && (dou.match(/<th scope="row" class="lib"/g) || []).length === 41);
  const guideDou = path.join(RACINE, "douleur/guide-douleur-2026.pdf");
  verifier("Douleur : le guide PDF existe et est lié sous le tableau", dou.includes('href="/douleur/guide-douleur-2026.pdf"')
    && fs.existsSync(guideDou) && fs.readFileSync(guideDou).subarray(0, 5).toString() === "%PDF-");
  verifier("Douleur : encadré « Méthode du tableau d'Eric Teboul M.D. » (lien vers son tableau de mai 2017), qui est aussi la première référence",
    /<aside class="source"[^>]*>[\s\S]*?Méthode du tableau d'Eric Teboul M\.D\.[\s\S]*?href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"[\s\S]*?<\/aside>\s*<section class="refs"/.test(dou)
    && /<ol>\s*<li>Teboul E\. Individualiser le traitement par antidépresseur \[tableau\]\. Mai 2017/.test(dou.slice(dou.indexOf('class="refs"'))) && (dou.match(/<li>/g) || []).length >= 60);
  verifier("Douleur, outil : lié depuis son tableau et la page « Aide à la décision »",
    dou.includes('href="/douleur/choix/"') && lire("guides/aide-decision/index.html").includes('href="/douleur/choix/"') && choixDou.includes('href="/douleur/"'));
  verifier("Douleur, outil : une case par ligne du tableau (41) et 1 ligne propre à l'outil, 20 molécules avec posologie, statut RAMQ, co-analgésie et page de leur fiche dans le guide",
    DOU.lignes.length === 42 && DOU.lignes.find(l => l.id === "surdose_opi").refs.includes("opioides2025") && /80 mg/.test(DOU.renvois.i) && DOU.lignes.every(l => choixDou.includes(`value="${l.id}"`)) && DOU.molecules.length === 20
    && DOU.molecules.every(m => ["depart", "titration", "habituelle", "max", "ramq", "coanalgesie"].every(k => m.fiche[k].length > 3) && m.page >= 15 && typeof m.ramq === "boolean")
    && DOU.types.length === 10 && DOU.types.every(t => DOU.coanalgesie[t.id]));
  verifier("Douleur : non inscrits à la RAMQ (selon l'INESSS) — diclofénac topique, tramadol, tapentadol, buprénorphine transdermique; les autres le sont",
    DOU.molecules.filter(m => !m.ramq).map(m => m.id).join() === "diclot,trama,tapen,bupre" && DOU.molecules.filter(m => !m.ramq).every(m => /non inscrit/.test(m.fiche.ramq)));
  // Migraine (outil de l'INESSS) : deux tableaux (crise, prophylaxie), guide PDF et outil avec plan suggéré, sur le même modèle.
  const mig = lire("migraine/index.html"), choixMig = lire("migraine/choix/index.html"), MIG = donneesMIG();
  verifier("Migraine : tableaux et outil cachés (non indexés, absents du plan du site, non liés de l'accueil, du MSK, du quiz ni des guides)",
    [mig, choixMig].every(h => h.includes('<meta name="robots" content="noindex, nofollow">')) && !plan.some(u => u.startsWith("/migraine/"))
    && ["index.html", "locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !/href="\/migraine\//.test(lire(f))));
  verifier("Migraine : deux tableaux (crise et prophylaxie) signés Philippe Teboul M.D., décembre 2026, 41 molécules et 57 rangées (chaque tableau garde les lignes qui le concernent)",
    (mig.match(/class="t-auteur">Philippe Teboul M\.D\. · décembre 2026</g) || []).length === 2 && (mig.match(/<table/g) || []).length === 2
    && (mig.match(/<th scope="col" class="m /g) || []).length === 41 && (mig.match(/<th scope="row" class="lib"/g) || []).length === 57);
  const guideMig = path.join(RACINE, "migraine/guide-migraine-2026.pdf");
  verifier("Migraine : le guide PDF existe et est lié sous les tableaux", mig.includes('href="/migraine/guide-migraine-2026.pdf"')
    && fs.existsSync(guideMig) && fs.readFileSync(guideMig).subarray(0, 5).toString() === "%PDF-");
  verifier("Migraine : encadré « Méthode du tableau d'Eric Teboul M.D. » qui cite l'outil de l'INESSS; le tableau d'Eric Teboul est la première référence",
    /<aside class="source"[^>]*>[\s\S]*?Méthode du tableau d'Eric Teboul M\.D\.[\s\S]*?INESSS[\s\S]*?href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"[\s\S]*?<\/aside>\s*<section class="refs"/.test(mig)
    && /<ol>\s*<li>Teboul E\. Individualiser le traitement par antidépresseur \[tableau\]\. Mai 2017/.test(mig.slice(mig.indexOf('class="refs"'))) && (mig.match(/<li>/g) || []).length >= 60);
  verifier("Migraine, outil : lié depuis ses tableaux et la page « Aide à la décision »",
    mig.includes('href="/migraine/choix/"') && lire("guides/aide-decision/index.html").includes('href="/migraine/choix/"') && choixMig.includes('href="/migraine/"'));
  verifier("Migraine, outil : une case par ligne (42), 41 molécules avec posologie, statut RAMQ, dose du plan et page de leur fiche dans le guide",
    MIG.lignes.length === 42 && MIG.lignes.every(l => choixMig.includes(`value="${l.id}"`)) && MIG.molecules.length === 41
    && MIG.molecules.every(m => ["depart", "titration", "habituelle", "max", "ramq", "association"].every(k => m.fiche[k].length > 3) && m.plan.length > 3 && m.page >= 20 && typeof m.ramq === "boolean")
    && MIG.typesProph.join() === "proph_epi,proph_chro" && MIG.combinaisons.length >= 8);
  verifier("Migraine : non inscrits à la RAMQ (selon l'INESSS) — frovatriptan, naproxène-sumatriptan, gépants de crise, mémantine, produits de santé naturels, érénumab, onabotulinumtoxinA",
    MIG.molecules.filter(m => !m.ramq).map(m => m.id).join() === "frova,sumanap,ubro,rime,mema,ribo,mg,coq10,melat,ere,onabot" && MIG.molecules.filter(m => !m.ramq).every(m => /non inscrit|n'incluent pas la migraine/.test(m.fiche.ramq)));
  // Insomnie (adulte, médicaments) : tableau 2026 caché, guide PDF et outil, sur le même modèle; statut RAMQ et place dans le traitement.
  const ins = lire("insomnie/index.html"), choixIns = lire("insomnie/choix/index.html"), INS = donneesINS();
  verifier("Insomnie : tableau et outil cachés (non indexés, absents du plan du site, non liés de l'accueil, du MSK, du quiz ni des guides)",
    [ins, choixIns].every(h => h.includes('<meta name="robots" content="noindex, nofollow">')) && !plan.some(u => u.startsWith("/insomnie/"))
    && ["index.html", "locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !/href="\/insomnie\//.test(lire(f))));
  verifier("Insomnie : tableau signé Philippe Teboul M.D., décembre 2026, 15 molécules en quatre blocs et 30 lignes",
    ins.includes('class="t-auteur">Philippe Teboul M.D.<') && ins.includes(">décembre 2026<") && ins.includes(">HORS INDICATION<") && ins.includes(">VENTE LIBRE<")
    && (ins.match(/<th scope="col" class="m /g) || []).length === 15 && (ins.match(/<th scope="row" class="lib"/g) || []).length === 30);
  const guideIns = path.join(RACINE, "insomnie/guide-insomnie-2026.pdf");
  verifier("Insomnie : le guide PDF existe et est lié sous le tableau", ins.includes('href="/insomnie/guide-insomnie-2026.pdf"')
    && fs.existsSync(guideIns) && fs.readFileSync(guideIns).subarray(0, 5).toString() === "%PDF-");
  verifier("Insomnie : encadré « Méthode du tableau d'Eric Teboul M.D. » (lien vers son tableau de mai 2017), qui est aussi la première référence",
    /<aside class="source"[^>]*>[\s\S]*?Méthode du tableau d'Eric Teboul M\.D\.[\s\S]*?href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"[\s\S]*?<\/aside>\s*<section class="refs"/.test(ins)
    && /<ol>\s*<li>Teboul E\. Individualiser le traitement par antidépresseur \[tableau\]\. Mai 2017/.test(ins.slice(ins.indexOf('class="refs"'))) && (ins.match(/<li>/g) || []).length >= 35);
  verifier("Insomnie, outil : lié depuis son tableau et la page « Aide à la décision »",
    ins.includes('href="/insomnie/choix/"') && lire("guides/aide-decision/index.html").includes('href="/insomnie/choix/"') && choixIns.includes('href="/insomnie/"'));
  verifier("Insomnie, outil : une case par ligne du tableau (30), 15 molécules avec posologie, statut RAMQ, place dans le traitement et page de leur fiche dans le guide",
    INS.lignes.length === 30 && INS.lignes.every(l => choixIns.includes(`value="${l.id}"`)) && INS.molecules.length === 15
    && INS.molecules.every(m => ["depart", "titration", "habituelle", "max", "ramq", "place"].every(k => m.fiche[k].length > 3) && m.page >= 15 && typeof m.ramq === "boolean")
    && INS.types.map(t => t.id).join() === "endormissement,maintien,circadien" && INS.molecules.filter(m => m.section === "cible").map(m => m.id).join() === "trazo,mirta,quet,gaba");
  verifier("Insomnie : non inscrits à la RAMQ — lemborexant, daridorexant (refus INESSS), doxépine à faible dose, hypnotiques Z, mélatonine et antihistaminiques; benzodiazépines et hors indication inscrits",
    INS.molecules.filter(m => !m.ramq).map(m => m.id).join() === "lembo,dari,doxe,zopi,eszo,zolp,mela,antih" && INS.molecules.filter(m => !m.ramq).every(m => /non inscrit|vente libre/i.test(m.fiche.ramq)));
  // Contraception : tableau 2026 caché, guide PDF et outil, sur le même modèle; efficacité, statut RAMQ et place de chaque méthode.
  const con = lire("contraception/index.html"), choixCon = lire("contraception/choix/index.html"), CON = donneesCON();
  verifier("Contraception : tableau et outil cachés (non indexés, absents du plan du site, non liés de l'accueil, du MSK, du quiz ni des guides)",
    [con, choixCon].every(h => h.includes('<meta name="robots" content="noindex, nofollow">')) && !plan.some(u => u.startsWith("/contraception/"))
    && ["index.html", "locomoteur/index.html", "entrainement/index.html", "guides/index.html"].every(f => !/href="\/contraception\//.test(lire(f))));
  verifier("Contraception : tableau signé Philippe Teboul M.D., décembre 2026, 16 méthodes en quatre blocs et 39 lignes",
    con.includes('class="t-sig">Philippe Teboul M.D. · décembre 2026<') && [">LONGUE DURÉE<", ">PROGESTATIF SEUL<", ">NON ORAUX<", ">PILULES COMBINÉES<"].every(t => con.includes(t))
    && (con.match(/<th scope="col" class="m /g) || []).length === 16 && (con.match(/<th scope="row" class="lib"/g) || []).length === 39);
  const guideCon = path.join(RACINE, "contraception/guide-contraception-2026.pdf");
  verifier("Contraception : le guide PDF existe et est lié sous le tableau", con.includes('href="/contraception/guide-contraception-2026.pdf"')
    && fs.existsSync(guideCon) && fs.readFileSync(guideCon).subarray(0, 5).toString() === "%PDF-");
  verifier("Contraception : encadré « Méthode du tableau d'Eric Teboul M.D. » (lien vers son tableau de mai 2017), qui est aussi la première référence",
    /<aside class="source"[^>]*>[\s\S]*?Méthode du tableau d'Eric Teboul M\.D\.[\s\S]*?href="\/antidepresseurs\/tableau-eric-teboul-mai-2017\.pdf"[\s\S]*?<\/aside>\s*<section class="refs"/.test(con)
    && /<ol>\s*<li>Teboul E\. Individualiser le traitement par antidépresseur \[tableau\]\. Mai 2017/.test(con.slice(con.indexOf('class="refs"'))) && (con.match(/<li>/g) || []).length >= 40);
  verifier("Contraception, outil : lié depuis son tableau et la page « Aide à la décision »",
    con.includes('href="/contraception/choix/"') && lire("guides/aide-decision/index.html").includes('href="/contraception/choix/"') && choixCon.includes('href="/contraception/"'));
  verifier("Contraception, outil : une case par ligne du tableau (39) et une pour le tirzépatide, 16 méthodes avec efficacité, durée, début, oubli, statut RAMQ, place et page de leur fiche dans le guide",
    CON.lignes.length === 41 && ["tirzepatide", "meningiome"].every(i => CON.lignes.some(l => l.id === i && l.refs.length)) && !/tirz/i.test(con) && CON.lignes.every(l => choixCon.includes(`value="${l.id}"`)) && CON.molecules.length === 16
    && CON.molecules.every(m => ["efficacite", "duree", "debut", "oubli", "ramq", "place"].every(k => m.fiche[k].length > 3) && m.page >= 19 && typeof m.ramq === "boolean"
      && [1, 2, 3].includes(m.efficacite.rang) && m.efficacite.courant > 0)
    && CON.molecules.filter(m => m.bloc === "coc").length === 7 && CON.molecules.filter(m => m.tev === 1).map(m => m.id).join() === "lng20,lng30,ngm");
  verifier("Contraception : seul le DIU au cuivre n'est pas remboursé par la RAMQ; toutes les méthodes hormonales sont inscrites",
    CON.molecules.filter(m => !m.ramq).map(m => m.id).join() === "cuivre" && /non remboursé|n'est pas/i.test(CON.molecules[0].fiche.ramq + CON.renvois.h));
  verifier("Comparateurs : la section « Méthode et limites » est repliable et repliée d'emblée (avis clinique et liens toujours visibles)",
    ["antidepresseurs", "anxiete", "douleur", "migraine", "insomnie", "contraception"].every(o => { const h = lire(`${o}/choix/index.html`), d = h.indexOf('<details class="methode">\n<summary><h2>Méthode et limites</h2></summary>'), f = h.indexOf("</details>", d);
      return d > 0 && (h.match(/<details class="methode"/g) || []).length === 1 && h.lastIndexOf('<p class="sources">') < f && h.indexOf('<p class="liens">') > f && h.indexOf('<p class="avis">') > f; }));
  verifier("Aide à la décision : dix outils et les guides de visite offerts (antidépresseurs, anxiété, douleur, migraine, insomnie, contraception, bilan périodique, suivi de grossesse, suivi du TDAH, antibiotiques), aucun en préparation",
    (lire("guides/aide-decision/index.html").match(/<li class="carte(?: vedette)?">/g) || []).length === 10 + Object.keys(VISITES).length && Object.keys(VISITES).every(k => lire("guides/aide-decision/index.html").includes(`href="/${k}/"`)) && lire("guides/aide-decision/index.html").includes('href="/bilan/"')
    && lire("guides/aide-decision/index.html").includes('href="/grossesse/"') && lire("guides/aide-decision/index.html").includes('href="/tdah/"') && lire("guides/aide-decision/index.html").includes('href="/antibiotiques/"')
    && !lire("guides/aide-decision/index.html").includes("En préparation"));
  {
    // Cartes courtes : chiffre romain (I. à IX.) et domaine, sans icône ; titre et « Ouvrir l'outil » vers le même outil, but en une
    // ligne, deux chiffres, révision ; le détail (description, auteur, tableau, guide PDF) replié derrière le « i ».
    const aideHtml = lire("guides/aide-decision/index.html");
    const cartes = aideHtml.split(/<li class="carte(?: vedette)?">/).slice(1).map(c => c.slice(0, c.indexOf("\n</li>")));
    const lues = cartes.map(c => ({
      outil: (c.match(/<h3><a href="([^"]+)">/) || [])[1], ouvrir: (c.match(/<a class="ouvrir" href="([^"]+)">Ouvrir l'outil/) || [])[1],
      but: ((c.match(/<p class="but">([^<]+)<\/p>/) || [])[1] || ""), chiffres: /<p class="chiffres">[^<·]+ · [^<·]+<\/p>/.test(c),
      no: (c.match(/<div class="haut"><span class="no" aria-hidden="true">([IVX]+)\.<\/span>/) || [])[1], sansIcone: !/<svg|class="ico"/.test(c), domaine: /<span class="domaine">[^<]+<\/span>/.test(c), revision: /<span class="revision">Révision : (?:décembre 2026|(?:janvier|février|mars) 2027)<\/span>/.test(c),
      info: /<details class="info"><summary aria-label="En savoir plus : [^"]+">i<\/summary><div>\n<p>[^<]{80,}<\/p>\n<p class="auteur">Philippe Teboul M\.D\.<\/p>\n<p class="liens">[\s\S]*\.pdf" type="application\/pdf">Guide détaillé \(PDF\)<\/a><\/p>/.test(c)
        // Le TDAH n'a pas de guide maison : son « i » mène aux lignes directrices.
        || (c.includes('href="/tdah/"') && /<details class="info"><summary aria-label="En savoir plus : [^"]+">i<\/summary><div>\n<p>[^<]{80,}<\/p>\n<p class="liens"><a href="https:\/\/[^"]+\.pdf" type="application\/pdf">Lignes directrices CADDRA \(PDF\)<\/a><\/p>/.test(c))
        || (c.includes('href="/antibiotiques/"') && /<div>\n<p>[^<]{80,}<\/p>\n<p class="liens"><a href="https:\/\/www\.inesss\.qc\.ca\/[^"]+\.pdf" type="application\/pdf">/.test(c))
        || (Object.keys(VISITES).some(k => c.includes(`href="/${k}/"`)) && /<div>\n<p>[^<]{80,}<\/p>\n<p class="liens"><a href="https:\/\/[^"]+" type="application\/pdf">/.test(c)) }));
    verifier("Aide à la décision : cartes courtes (chiffre romain sans icône, domaine, titre, but d'une ligne, 2 chiffres, révision, « Ouvrir l'outil »), le détail derrière le « i »",
      lues.length === 10 + Object.keys(VISITES).length && lues[0].no === undefined && lues[0].outil === "/periodique/" && lues.slice(1).map(l => l.no).join() === ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI", "XXXII", "XXXIII", "XXXIV", "XXXV", "XXXVI", "XXXVII", "XXXVIII", "XXXIX", "XL"].slice(0, lues.length - 1).join()
      && lues.every(l => l.outil && l.outil === l.ouvrir && l.but.length <= 75 && l.chiffres && l.sansIcone && l.domaine && l.revision && l.info)
      && aideHtml.includes('<script src="/morand/info.js" defer></script>') && !/class="(?:etat|secondaire|puces|ico)"/.test(aideHtml), lues.filter(l => !(l.outil === l.ouvrir && l.info && l.chiffres && l.sansIcone)));
  }
  // Guide Morand, 3e onglet « Aide à la décision » : page cachée (non indexée, absente du plan du site), atteinte par l'onglet des deux catalogues.
  const aide = lire("guides/aide-decision/index.html"), swGuides = lire("guides/sw.js");
  verifier("Aide à la décision : page cachée (non indexée, absente du plan du site), onglet courant, liée par le 3e onglet des guides et des ressources",
    aide.includes('<meta name="robots" content="noindex, nofollow">') && !plan.includes("/guides/aide-decision/")
    && /<nav class="sous" aria-label="Catalogue">[\s\S]*?<a href="\/guides\/aide-decision\/" aria-current="page"/.test(aide)
    && ["guides/index.html", "guides/ressources-communautaires/index.html"].every(f => /<nav class="gm-sous" aria-label="Catalogue">(?:(?!<\/nav>)[\s\S])*<a href="\/guides\/aide-decision\/" aria-label="Aide à la décision">/.test(lire(f)))
    && lire("outils/construire.mjs").includes("${catalogues}${ONGLET_AIDE}"));
  verifier("Aide à la décision : le service worker des guides lui garde sa propre copie (pas celle de /guides/)",
    /const PAGES = \[[^\]]*'\/guides\/aide-decision\/'[^\]]*\];/.test(swGuides));
  // Les six tableaux 2026 : une ligne discrète ramène au Guide ; elle ne s'imprime pas.
  const TABLEAUX = ["antidepresseurs", "anxiete", "douleur", "migraine", "insomnie", "contraception"];
  verifier("Tableaux 2026 : « Guide Morand › Aide à la décision » au-dessus de chaque tableau, absent à l'impression",
    TABLEAUX.every(t => lire(`${t}/index.html`).includes('<nav class="fil" aria-label="Fil d\'Ariane"><a href="/guides/">Guide Morand</a> › <a href="/guides/aide-decision/">Aide à la décision</a></nav>\n<h1 class="cache">')
      && /@media print \{\s*\.fil \{ display: none; \}/.test(lire(`${t}/${t}.css`))), TABLEAUX.filter(t => !lire(`${t}/index.html`).includes('class="fil"')));
  verifier("Aide à la décision : la feuille de style porte l'empreinte de son contenu (cache des guides)",
    aide.includes(`/guides/aide-decision/aide-decision.css?v=${crypto.createHash("sha256").update(fs.readFileSync(path.join(RACINE, "guides/aide-decision/aide-decision.css"))).digest("hex").slice(0, 10)}"`));
  verifier("Antidépresseurs, outil : une case par ligne du tableau (46), plus le glaucome et la prostate, 19 molécules avec dose de départ, augmentation, dose habituelle et maximale, et page de leur fiche dans le guide",
    AD.lignes.length === 48 && ["glaucome", "prostate"].every(i => AD.lignes.some(l => l.id === i)) && AD.lignes.every(l => choix.includes(`value="${l.id}"`)) && AD.molecules.length === 19
    && AD.molecules.every(m => ["depart", "titration", "habituelle", "max"].every(k => m.fiche[k].length > 3) && m.page >= 20 && ["O", "X"].includes(m.ramq)));
  verifier("Capitales : Verchères toujours parmi les choix pour la capitale du Canada (quiz et duel), jamais une capitale acceptée",
    (pays.find(x => x.pays === "Canada").toujours || []).includes("Verchères") && !pays.some(x => x.capitales.includes("Verchères"))
    && lire("capitales/capitales.js").includes("(p.toujours || []).concat(villes)") && lire("capitales/duel/duel.js").includes("(p.toujours || []).concat("));
  verifier("Capitales : 195 pays uniques, chacun avec capitale, truc et fait", pays.length === 195 && new Set(pays.map(p => p.pays)).size === 195 && pays.every(p => p.capitales.length && p.memo && p.fait && p.continent && Array.isArray(p.villes) && !p.villes.some(v => p.capitales.includes(v))));
  verifier("Capitales : chaque pays a un truc mnémotechnique et une fiche (population, langues, religion, indépendance, reconnu pour)",
    pays.every(p => p.memo && p.infos && p.infos.population > 0 && p.infos.langues && p.infos.religion && p.infos.independance && p.infos.reconnu));
  verifier("Capitales : les 195 pays ont une illustration de truc, et chaque fichier existe (capitales/trucs/)",
    pays.filter(p => p.image).length === 195 && pays.filter(p => p.image).every(p => fs.existsSync(path.join(RACINE, p.image))));
  verifier("Capitales, drapeaux : les 195 pays ont une phrase sur le sens de leur drapeau (courte : 160 caractères au plus)",
    pays.every(p => typeof p.sens === "string" && p.sens.length >= 40 && p.sens.length <= 160 && /[.!]$/.test(p.sens)), pays.filter(p => !p.sens || p.sens.length > 160).map(p => p.pays));
  verifier("Capitales, drapeaux : les 195 pays ont un drapeau qui existe et au moins 3 drapeaux semblables (des pays du quiz)",
    pays.every(p => p.drapeau && fs.existsSync(path.join(RACINE, p.drapeau)) && (p.semblables || []).length >= 3 && p.semblables.every(n => n !== p.pays && pays.some(x => x.pays === n))));
  const P_ = n => pays.find(p => p.pays === n);
  verifier("Capitales, drapeaux : Monaco et l'Indonésie (drapeaux jumeaux) ne sont jamais proposés ensemble; le Tchad et la Roumanie, oui",
    P_("Tchad").semblables.includes("Roumanie") && [["Monaco", "Indonésie"]].every(([a, b]) => P_(a).jumeaux.includes(b) && P_(b).jumeaux.includes(a)
      && !P_(a).semblables.includes(b) && !P_(b).semblables.includes(a))
    && pays.every(p => Array.isArray(p.jumeaux)) && lire("capitales/capitales.js").includes("!jum.includes(x.pays)"));
  const carte = JSON.parse(lire("capitales/carte.json"));
  verifier("Capitales, carte : chaque pays a les coordonnées de toutes ses capitales acceptées, et presque tous un contour",
    pays.every(p => (carte.capitales[p.pays] || []).length === p.capitales.length && carte.capitales[p.pays].every(([n, la, lo]) => p.capitales.includes(n) && Math.abs(la) <= 90 && Math.abs(lo) <= 180))
    && Object.keys(carte.pays).length >= 190);
  verifier("robots.txt : annonce le plan du site", lire("robots.txt").includes("Sitemap: https://www.morand.org/sitemap.xml"));
  const m = JSON.parse(lire("manifest.webmanifest"));
  verifier("manifeste : un raccourci par outil, icônes présentes", m.shortcuts.map(s => s.url).join() === "/wealth/,/guides/,/map/,/crds/,/codes/" && m.shortcuts.every(s => fs.existsSync(path.join(RACINE, s.icons[0].src))), m.shortcuts.map(s => s.url));
  verifier("dépôt : CNAME et .nojekyll", lire("CNAME").trim() === "www.morand.org" && fs.existsSync(path.join(RACINE, ".nojekyll")));
}

/* MSK Morand : fiches high yield (bibliothèque, fiche, lien depuis le calcul). */
async function fichesHY(nav) {
  {
    // Références des fiches : dans une fiche, un lien ne sert qu'à un article (même revue et même année), et aucun lien n'est suivi.
    const partages = [], suivis = [], annee = t => (t.match(/\b(?:19|20)\d\d\b/g) || []).pop() || "";
    for (const f of fs.readdirSync(path.join(RACINE, "outils/locomoteur/fiches-hy")).filter(f => f.endsWith(".json"))) for (const fiche of JSON.parse(lire(`outils/locomoteur/fiches-hy/${f}`))) {
      const vus = new Map();
      for (const r of (fiche.refs || []).filter(r => r.url)) {
        if (/[?&]utm_/.test(r.url)) suivis.push(`${fiche.no} ${r.n}`);
        const cle = r.url.toLowerCase(), avant = vus.get(cle);
        if (avant && annee(avant.texte) !== annee(r.texte)) partages.push(`${fiche.no} ${avant.n} et ${r.n}`);
        else vus.set(cle, r);
      }
    }
    verifier("fiches : aucun lien partagé par deux articles différents, ni marqueur de suivi", !partages.length && !suivis.length, { partages, suivis });
  }
  for (const largeur of [390, 1280]) {
    const { ctx, p, erreurs, statut } = await ouvrir(nav, "/locomoteur/cervical/fiches/", { largeur });
    const n = await p.locator(".hy-carte").count();
    verifier(`fiches ${largeur} : bibliothèque cervicale (26 fiches, sans erreur ni débordement)`, statut === 200 && n === 26 && !erreurs.length && !(await deborde(p)), { statut, n, erreurs });
    await p.click(".hy-carte >> nth=7"); await p.waitForLoadState("load");
    const f = await p.evaluate(() => ({ cases: document.querySelectorAll(".hy-case").length, appels: [...document.querySelectorAll(".hy-appel a")].map(a => a.getAttribute("href")),
      refs: [...document.querySelectorAll(".hy-refs li")].map(li => `#${li.id}`), img: document.querySelector(".hy-planche img").naturalWidth, titre: document.querySelector(".hy-titre").textContent }));
    verifier(`fiches ${largeur} : fiche C8 (8 encadrés, planche, appels reliés aux références)`, f.cases === 8 && f.img > 0 && f.appels.length > 0 && f.appels.every(h => f.refs.includes(h)) && !(await deborde(p)), f);
    await ctx.close();
  }
  {
    // Deux séries dans une région (poignet et main) et renvoi d'une fiche à l'autre (M11 → P11).
    const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/poignet/fiches/", { largeur: 390 });
    const r = await p.evaluate(() => ({ cartes: document.querySelectorAll(".hy-carte").length, series: document.querySelectorAll(".hy-serie").length }));
    verifier("fiches : bibliothèque du poignet et de la main (45 fiches, 2 séries)", r.cartes === 45 && r.series === 2 && !erreurs.length && !(await deborde(p)), { ...r, erreurs });
    await p.click(".hy-carte:has-text('M11')"); await p.waitForLoadState("load");
    const renvoi = await p.evaluate(() => [...document.querySelectorAll(".hy-renvoi a")].map(a => a.getAttribute("href")));
    verifier("fiches : le renvoi M11 mène à la fiche P11", renvoi.some(h => /\/locomoteur\/poignet\/fiches\/p11-/.test(h)), renvoi);
    await ctx.close();
  }
  const { ctx, p } = await ouvrir(nav, "/locomoteur/cervical/");
  const lien = await p.evaluate(() => (window.Locomoteur.fichesHY.cervical || {}).radiculopathie);
  verifier("fiches : le calcul cervical connaît la fiche de la radiculopathie", !!lien && /\/locomoteur\/cervical\/fiches\/c8-/.test(lien.u), lien);
  const inf = await p.evaluate(() => (window.Locomoteur.fichesInfiltration.cervical || {}).arnold);
  const pdf = inf && await p.request.get(new URL(inf.u, p.url()).href);
  verifier("fiches : le calcul cervical connaît la fiche d'infiltration du nerf d'Arnold (PDF servi)", !!inf && pdf.status() === 200 && /pdf/.test(pdf.headers()["content-type"]), inf);
  await ctx.close();
  {
    // Fiches d'infiltration pour le médecin : vue d'ensemble, puis 31 fiches par région.
    const { ctx: c2, p: p2, erreurs, statut } = await ouvrir(nav, "/locomoteur/infiltrations/", { largeur: 390 });
    const n = await p2.locator(".hy-patients a").count();
    verifier("fiches : bibliothèque des infiltrations (32 PDF, sans erreur ni débordement)", statut === 200 && n === 32 && !erreurs.length && !(await deborde(p2)), { statut, n, erreurs });
    await c2.close();
  }
}

/* MSK Morand : importer une note sans IA (analyse, confirmation, remplissage). */
async function importer(nav) {
  const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/consultation/", { largeur: 390 });
  await p.click("#lo-importer-ouvrir");
  await p.fill("#lo-import-texte", "Femme 34 ans, genou droit depuis 3 semaines après un pivot au soccer. Pas de blocage. Lachman positif, McMurray négatif. Pas de fièvre. Au deuxième examen, Lachman négatif.");
  await p.click("#lo-import-analyser"); await p.waitForSelector("#lo-import-appliquer");
  const r = await p.evaluate(() => ({ regions: [...document.querySelectorAll("input[data-region]")].map(i => i.dataset.region),
    lignes: document.querySelectorAll(".lo-importer-liste li").length, conflits: [...document.querySelectorAll(".lo-importer-liste li")].filter(li => /Contradiction/.test(li.textContent)).map(li => li.querySelector("input").checked) }));
  verifier("Importer : la note de genou est reconnue (plainte ajoutée, contradiction décochée)", r.regions.join() === "genou" && r.lignes >= 7 && r.conflits.length > 0 && r.conflits.every(c => !c) && !(await deborde(p)), r);
  await p.click("#lo-import-appliquer"); await p.waitForSelector('[data-q="genou:lachman"]', { state: "attached" });
  const f = await p.evaluate(() => ({ age: document.querySelector('input[data-q="age"]').value, lachman: document.querySelector('[data-q="genou:lachman"][aria-pressed="true"]')?.dataset.v,
    blocage: document.querySelector('[data-q="genou:blocage"][aria-pressed="true"]')?.dataset.v, mcmurray: document.querySelector('[data-q="genou:mcmurray"][aria-pressed="true"]')?.dataset.v || document.querySelector('select[data-q="genou:mcmurray"]')?.value,
    ouvert: document.getElementById("lo-importer").open }));
  verifier("Importer : les éléments cochés remplissent le formulaire (âge, blocage, McMurray) ; le Lachman contradictoire reste vide", f.age === "34" && !f.lachman && f.blocage === "non" && f.mcmurray === "negatif" && !f.ouvert && !erreurs.length, { ...f, erreurs });
  // Une deuxième note ajoute une plainte ; une réponse déjà donnée autrement est décochée.
  await p.click("#lo-importer-ouvrir");
  await p.fill("#lo-import-texte", "Homme 58 ans, épaule gauche depuis 4 mois. Hawkins positif, Neer positif. Coude : amplitudes complètes et indolores.");
  await p.click("#lo-import-analyser"); await p.waitForSelector("#lo-import-appliquer");
  const e = await p.evaluate(() => ({ regions: [...document.querySelectorAll("input[data-region]")].map(i => `${i.dataset.region}${i.disabled ? "" : "+"}${i.checked ? "✓" : ""}`),
    age: [...document.querySelectorAll(".lo-importer-liste li")].filter(li => /Déjà répondu/.test(li.textContent)).map(li => li.querySelector("input").checked) }));
  await p.click("#lo-import-appliquer"); await p.waitForSelector('[data-q="epaule:neer"]', { state: "attached" });
  const neer = await p.evaluate(() => ({ neer: document.querySelector('[data-q="epaule:neer"][aria-pressed="true"]')?.dataset.v, age: document.querySelector('input[data-q="age"]').value,
    plaintes: [...document.querySelectorAll(".lo-puce[aria-pressed=true][data-region]")].map(b => b.dataset.region) }));
  verifier("Importer : une note d'épaule ajoute la plainte (le coude examiné normal reste décoché), sans écraser l'âge déjà inscrit", e.regions.join() === "genou✓,epaule+✓,coude+" && e.age.length && e.age.every(c => !c) && neer.neer === "oui" && neer.age === "34"
    && neer.plaintes.includes("epaule") && neer.plaintes.includes("genou") && !neer.plaintes.includes("coude"), { e, neer });
  await ctx.close();
}

/* Entraînement clinique : modes, points, chrono (horloge simulée), défi quotidien, interruption, mode éditeur. */
async function entrainement(nav) {
  const etatJeu = p => p.evaluate(() => ({ ecran: document.body.dataset.ecran, score: document.querySelector("#en-score").textContent, position: document.querySelector("#en-position").textContent,
    verdict: (document.querySelector(".en-verdict") || {}).textContent || "", bon: !!document.querySelector(".en-retour-bon"), faux: !!document.querySelector(".en-retour-faux") }));
  {
    const { ctx, p, erreurs } = await ouvrir(nav, "/entrainement/", { largeur: 390 });
    const a = await p.evaluate(() => ({ modes: document.querySelectorAll("#en-accueil .en-mode").length, regions: document.querySelectorAll("#en-region option").length,
      titre: document.title, noindex: document.querySelector('meta[name="robots"]').content, total: document.querySelector("#en-region option").textContent }));
    verifier("Entraînement : accueil (5 modes, 9 régions, page indexée)", a.modes === 5 && a.regions === 10 && /^index/.test(a.noindex) && /\d cartes/.test(a.total) && !erreurs.length, { ...a, erreurs });
    // Audit : les cartes retirées ne comptent pas dans le jeu ; une définition s'affiche sous l'énoncé des termes pointus.
    const au = await p.evaluate(async () => {
      const i = await (await fetch("/entrainement/banque/index.json")).json(), c = i.paquets.find(x => x.cle === "msk-cervical");
      const b = await (await fetch(c.fichier)).json();
      return { option: document.querySelector('#en-region option[value="msk-cervical"]').textContent, jouables: c.jouables, retirees: b.cartes.filter(x => x.retrait).length,
        attendues: b.cartes.filter(x => x.statut !== "experimentale" && !x.retrait).length, jugees: b.cartes.filter(x => x.pertinence === undefined).length };
    });
    verifier("Entraînement : audit du rachis cervical (cartes retirées hors du jeu, toutes jugées)", au.retirees > 0 && au.jouables === au.attendues && au.option.includes(`(${au.jouables})`) && au.jugees === 0, au);
    await p.selectOption("#en-region", "msk-cervical"); await p.click('[data-mode="libre"]'); await p.waitForSelector("#en-partie:not([hidden])");
    let def = "";
    for (let i = 0; i < 80 && !def; i++) {
      def = await p.evaluate(() => (document.querySelector("#en-definition").hidden ? "" : document.querySelector("#en-definition").textContent));
      if (!def) { await p.keyboard.press("2"); await p.waitForSelector(".en-verdict"); await p.click("#en-suivante"); }
    }
    verifier("Entraînement : la définition d'un terme pointu s'affiche sous l'énoncé", def.length > 20, def);
    await p.click("#en-quitter"); await p.click("#en-changer"); await p.selectOption("#en-region", "");
    // Entraînement libre : réponse au clavier, rétroaction, explication, références, passage manuel.
    await p.click('button[data-mode="libre"]'); await p.waitForSelector("#en-partie:not([hidden])");
    await p.keyboard.press("1"); await p.waitForSelector(".en-verdict");
    const l = await etatJeu(p);
    const refs = await p.evaluate(() => document.querySelectorAll(".en-refs li").length);
    verifier("Entraînement : la touche 1 répond, la rétroaction donne la réponse attendue et les références", (l.bon || l.faux) && /Réponse|Bonne/.test(l.verdict) && refs > 0 && (l.bon ? +l.score.replace(/\s/g, "") >= 100 : l.score === "0"), { ...l, refs });
    await p.click("#en-suivante"); await p.waitForTimeout(100);
    verifier("Entraînement : « Question suivante » montre la carte 2", /Question 2/.test((await etatJeu(p)).position), await etatJeu(p));
    // Série parfaite : on répond jusqu'à la première erreur, le record est gardé.
    await p.click("#en-quitter"); await p.click("#en-changer"); await p.click('[data-mode="serie"]');
    // Hors contre-la-montre, l'explication reste jusqu'au bouton (ou Entrée) ; le dernier bouton mène au bilan.
    await p.keyboard.press("1"); await p.waitForSelector(".en-verdict"); await p.waitForTimeout(3500);
    const reste = await p.evaluate(() => ({ verdict: !!document.querySelector(".en-verdict"), bouton: !document.querySelector("#en-suivante").hidden, ecran: document.body.dataset.ecran }));
    verifier("Entraînement : hors contre-la-montre, l'explication reste affichée (3,5 s après) jusqu'au bouton", reste.verdict && reste.bouton && reste.ecran === "partie", reste);
    let dernier = await p.textContent("#en-suivante"); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
    for (let i = 1; i < 60 && (await etatJeu(p)).ecran === "partie"; i++) {
      await p.keyboard.press(["1", "2", "3"][i % 3]); await p.waitForSelector("#en-suivante:not([hidden])");
      dernier = await p.textContent("#en-suivante"); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
    }
    verifier("Entraînement : à la fin de la série, le bouton devient « Voir le bilan »", /Voir le bilan/.test(dernier), dernier);
    const sr = await p.evaluate(() => ({ ecran: document.body.dataset.ecran, sur: document.querySelector("#en-res-sur").textContent, rec: JSON.parse(localStorage.getItem("morand-entrainement-v1")).records.serie }));
    verifier("Entraînement : la série parfaite s'arrête à la première erreur et garde le record", sr.ecran === "resultats" && /Série parfaite/.test(sr.sur) && sr.rec && sr.rec.valeur >= 0, sr);
    verifier("Entraînement : résultats sans débordement ni erreur", !(await deborde(p)) && !erreurs.length, erreurs);
    await ctx.close();
  }
  {
    // Contre-la-montre 30 s avec une horloge simulée ; le chrono s'arrête quand l'onglet est caché.
    const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage(), erreurs = []; p.on("pageerror", e => erreurs.push(String(e)));
    await p.clock.install(); await p.goto(`${BASE}/entrainement/`); await p.waitForSelector("#en-accueil:not([hidden])");
    await p.click('[data-duree="30"]'); await p.waitForSelector("#en-partie:not([hidden])");
    await p.clock.runFor(10000);
    const c1 = await p.textContent("#en-chrono");
    await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await p.clock.runFor(15000);
    const pause = await p.textContent("#en-chrono");
    await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
    await p.keyboard.press("2"); await p.clock.runFor(2000);
    await p.clock.runFor(25000);
    const r = await p.evaluate(() => ({ ecran: document.body.dataset.ecran, sur: document.querySelector("#en-res-sur").textContent, q: document.querySelectorAll(".en-stat").length,
      rec: JSON.parse(localStorage.getItem("morand-entrainement-v1")).records["chrono-30"] }));
    verifier("Entraînement : chrono 30 s (20 s restantes après 10 s, en pause onglet caché, fin et record)", c1 === "20 s" && pause === "20 s" && r.ecran === "resultats" && /30 s/.test(r.sur) && r.rec, { c1, pause, ...r, erreurs });
    await ctx.close();
  }
  {
    // Défi quotidien : 10 cartes, résultat du jour gardé une seule fois.
    const { ctx, p } = await ouvrir(nav, "/entrainement/", { largeur: 390 });
    await p.click('[data-mode="defi"]'); await p.waitForSelector("#en-partie:not([hidden])");
    const pos = (await etatJeu(p)).position;
    for (let i = 0; i < 12 && (await etatJeu(p)).ecran === "partie"; i++) {
      await p.keyboard.press("1"); await p.waitForSelector("#en-suivante:not([hidden])"); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
    }
    const d = await p.evaluate(() => ({ ecran: document.body.dataset.ecran, lead: document.querySelector("#en-res-lead").textContent, n: document.querySelector(".en-stat:nth-child(3) .en-stat-val").textContent }));
    await p.click("#en-changer");
    const fait = await p.textContent('[data-record="defi"]');
    verifier("Entraînement : défi quotidien de 10 cartes, résultat du jour enregistré", /Question 1 \/ 10/.test(pos) && d.ecran === "resultats" && /\/ 10/.test(d.n) && /enregistré/.test(d.lead) && /^Fait/.test(fait), { pos, ...d, fait });
    await ctx.close();
  }
  {
    // Mode éditeur (?editeur=1) : décision « Valider » gardée et exportable.
    const { ctx, p, erreurs } = await ouvrir(nav, "/entrainement/?editeur=1", { largeur: 390 });
    const ed = await p.isVisible("#en-editeur");
    await p.click('[data-mode="libre"]'); await p.waitForSelector("#en-partie:not([hidden])"); await p.keyboard.press("2"); await p.waitForSelector(".en-ed-carte");
    await p.click('[data-decider="validee"]');
    const dec = await p.evaluate(() => JSON.parse(localStorage.getItem("morand-entrainement-v1")).editeur);
    const statut = await p.evaluate(() => { document.querySelector("#en-suivante").click(); return true; });
    verifier("Entraînement : mode éditeur (panneau, décision « validée » gardée)", ed && Object.values(dec).some(x => x.statut === "validee") && statut && !erreurs.length, { ed, dec, erreurs });
    await ctx.close();
  }
}

/* Base de données OpenEvidence (page non indexée) : 4 sources chargées, recherche, filtre par région, références reliées. */
async function baseDonnees(nav) {
  const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/donnees/?q=lachman", { largeur: 390 });
  await p.waitForSelector(".bd-carte");
  const r = await p.evaluate(() => ({ compte: document.querySelector("#bd-compte").textContent, cartes: document.querySelectorAll(".bd-carte").length,
    liens: document.querySelectorAll(".bd-refs a[href^='http']").length, sources: document.querySelectorAll(".bd-puce").length, robots: document.querySelector('meta[name="robots"]').content }));
  await p.fill("#bd-q", ""); await p.selectOption("#bd-region", "pied"); await p.waitForTimeout(300);
  const pied = await p.evaluate(() => [...document.querySelectorAll(".bd-carte .bd-meta span:nth-child(2)")].every(s => s.textContent === "Pied") && document.querySelectorAll(".bd-carte").length > 0);
  verifier("Base de données : 4 sources (plus de 1 000 données), recherche « lachman » avec références reliées, filtre par région, page non indexée",
    /sur \d[\s\u202f\u00a0]?\d{3}/.test(r.compte) && r.cartes > 3 && r.liens > 3 && r.sources === 4 && /noindex/.test(r.robots) && pied && !erreurs.length && !(await deborde(p)), { ...r, pied, erreurs });
  await ctx.close();
}

/* MSK Morand : atlas de la douleur (zone touchée → plainte et côté). */
async function atlas(nav) {
  const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/genou/", { largeur: 390 });
  const cote = async r => p.evaluate(r2 => document.querySelector(`[data-q="${r2}:cote"][aria-pressed="true"]`)?.textContent, r);
  await p.click('.lo-zone[data-zone="genou"][data-cote="G"]'); await p.waitForTimeout(200);
  const g = await cote("genou");
  await p.click('.lo-zone[data-zone="genou"][data-cote="D"]'); await p.waitForTimeout(200);
  const deux = await cote("genou");
  await p.click('.lo-zone[data-zone="epaule"][data-cote="D"] >> nth=0'); await p.waitForSelector('[data-q="epaule:cote"]');
  const plaintes = await p.evaluate(() => [...document.querySelectorAll(".lo-puce[aria-pressed=true]")].map(b => b.dataset.region));
  verifier("Atlas : genou gauche, puis les deux ; l'épaule droite ajoute la plainte avec son côté",
    g === "Gauche" && deux === "Les deux" && plaintes.includes("epaule") && (await cote("epaule")) === "Droite" && !erreurs.length && !(await deborde(p)), { g, deux, plaintes, erreurs });
  // Plusieurs zones à la suite : la page ne défile pas, les sections des plaintes s'ouvrent plus bas.
  const zone = s => p.evaluate(s2 => { const z = document.querySelector(s2); z.scrollIntoView({ block: "center" }); return scrollY; }, s);
  const y0 = await zone('.lo-zone[data-zone="hanche"][data-cote="G"]');
  await p.click('.lo-zone[data-zone="hanche"][data-cote="G"]'); await p.waitForSelector("#s-p-hanche");
  await p.click('.lo-zone[data-zone="cheville"][data-cote="G"] >> nth=0'); await p.waitForSelector("#s-p-cheville"); await p.waitForTimeout(200);
  const apres = await p.evaluate(() => ({ y: scrollY, ouvertes: ["hanche", "cheville"].every(r => document.getElementById(`s-p-${r}`).open) }));
  verifier("Atlas : deux zones de suite ajoutent leurs plaintes, sections ouvertes, sans défilement", Math.abs(apres.y - y0) < 4 && apres.ouvertes, { y0, ...apres });
  // Second clic : décoche. Genou « Les deux » → droit décoché → gauche seul ; gauche décoché → plainte retirée ; idem pour la hanche.
  await p.click('.lo-zone[data-zone="genou"][data-cote="D"] >> nth=0'); await p.waitForTimeout(200);
  const gSeul = await cote("genou");
  await p.click('.lo-zone[data-zone="genou"][data-cote="G"] >> nth=0'); await p.waitForTimeout(200);
  await p.click('.lo-zone[data-zone="hanche"][data-cote="G"] >> nth=0'); await p.waitForTimeout(200);
  const reste = await p.evaluate(() => [...document.querySelectorAll(".lo-puce[aria-pressed=true][data-region]")].map(b => b.dataset.region));
  verifier("Atlas : un second clic décoche le côté, puis retire la plainte", gSeul === "Gauche" && !reste.includes("genou") && !reste.includes("hanche") && reste.includes("epaule") && reste.includes("cheville"), { gSeul, reste });
  await ctx.close();
}

/* Morandle : le cas du jour se charge ; six « Passer » finissent la partie, la réponse et la fiche s'affichent ;
   une réponse hors liste est refusée ; une réponse de la bonne région est dorée ; les 12 cas d'archives se jouent sans toucher
   à la série ; une partie de la version 1 (cas n° 1 le 25 novembre) passe au n° 13 ; le mode éditeur liste tous les cas ;
   Morandle est mis en avant à l'accueil et dans le hub MSK. */
async function morandle(nav) {
  // Le 25 novembre 2026 à 10 h, heure de l'Est : le cas n° 13 est paru à 7 h.
  const { ctx, p, erreurs } = await ouvrir(nav, "/locomoteur/morandle/", { largeur: 390, horloge: "2026-11-25T15:00:00Z" });
  await p.waitForSelector(".ml-indice");
  const brut = lire("locomoteur/morandle/donnees.json"), d = JSON.parse(brut);
  const debrouiller = (x, i) => { const b = Buffer.from(x, "base64"), k = `morandle-${i}`; for (let j = 0; j < b.length; j++) b[j] ^= k.charCodeAt(j % k.length) ^ ((j * 131) & 255); return JSON.parse(b.toString("utf8")); };
  const jouables = d.cas.map(debrouiller), numero = +(await p.textContent("#ml-numero")).match(/n° (\d+)/)[1];
  verifier("Morandle : cas brouillés dans donnees.json (aucun indice ni explication lisible), sans pastille « En révision »",
    d.cas.every(x => typeof x === "string") && !/"indices"|consulte|"presentation"/.test(brut) && !(await p.$("#ml-statut")) && jouables.every(x => x.indices.length === 6));
  const c = jouables[(numero - 1) % jouables.length], voisin = d.diagnostics.find(x => x.r === c.r && !c.accepte.includes(x.c));
  const debut = await p.evaluate(() => ({ vus: document.querySelectorAll(".ml-indice:not(.ml-cache)").length, total: document.querySelectorAll(".ml-indice").length, robots: document.querySelector('meta[name="robots"]').content }));
  // Entrée (OK ou Terminé du clavier d'un téléphone) sur un champ vide ferme le clavier sans passer : seul le bouton « Passer » passe.
  await p.focus("#ml-q"); await p.press("#ml-q", "Enter"); await p.waitForTimeout(80);
  const entreeVide = await p.evaluate(() => ({ essais: document.querySelectorAll("#ml-essais li").length, vus: document.querySelectorAll(".ml-indice:not(.ml-cache)").length,
    focus: document.activeElement.id, touche: document.querySelector("#ml-q").getAttribute("enterkeyhint"), aide: document.querySelector("#ml-q").placeholder }));
  verifier("Morandle : Entrée sur un champ vide ne passe pas (le clavier se ferme); la touche du clavier dit « envoyer »",
    entreeVide.essais === 0 && entreeVide.vus === 1 && entreeVide.focus !== "ml-q" && entreeVide.touche === "send" && !/passer/.test(entreeVide.aide), entreeVide);
  await p.fill("#ml-q", "pas un diagnostic"); await p.click("#ml-bouton");
  const refus = await p.textContent("#ml-message");
  await p.fill("#ml-q", voisin.n); await p.click("#ml-bouton");
  const dore = await p.evaluate(() => !!document.querySelector(".ml-essai.ml-region"));
  for (let i = 0; i < 5; i++) { await p.fill("#ml-q", ""); await p.click("#ml-bouton"); }
  const fin = await p.evaluate(() => ({ fini: !document.querySelector("#ml-fin").hidden, verdict: document.querySelector("#ml-verdict").textContent, reponse: document.querySelector("#ml-reponse").textContent,
    fiche: (document.querySelector("#ml-liens a") || {}).getAttribute?.("href") || "", vus: document.querySelectorAll(".ml-indice:not(.ml-cache)").length }));
  verifier("Morandle : 1 indice sur 6 au départ, page indexée", debut.vus === 1 && debut.total === 6 && /^index/.test(debut.robots), debut);
  verifier("Morandle : réponse hors liste refusée, bonne région en doré", /liste/.test(refus) && dore, { refus, dore });
  verifier("Morandle : six essais finissent la partie, réponse et fiche résumée affichées", fin.fini && fin.vus === 6 && fin.reponse.includes(c.nom) && fin.fiche.includes("/fiches/") && !erreurs.length && !(await deborde(p)), { ...fin, erreurs });
  // Archives : 12 cas avant le 25 novembre ; gagner un cas précédent compte dans les statistiques, pas dans la série.
  const arch = await p.evaluate(() => ({ n: document.querySelectorAll("#ml-archives-liste a").length, titre: document.querySelector("#ml-archives summary h2").textContent,
    premier: !!document.querySelector('#ml-archives-liste a[href="?n=1"]') }));
  verifier("Morandle : 12 cas d'archives (n° 1 à 12, 13 au 24 novembre), le cas du 25 novembre est le n° 13", d.archives === 12 && d.debut === "2026-11-13" && numero === 13 && arch.n === 12 && arch.premier && /\(\d+\)/.test(arch.titre)
    && jouables[12].code === "C12", { ...arch, numero, archives: d.archives, debut: d.debut });
  await p.goto(`${BASE}/locomoteur/morandle/?n=1`); await p.waitForSelector(".ml-indice");
  const t1 = await p.textContent("#ml-numero");
  await p.fill("#ml-q", jouables[0].nom); await p.press("#ml-q", "Enter"); await p.waitForSelector("#ml-fin:not([hidden])");
  const st = await p.evaluate(() => JSON.parse(localStorage.getItem("morandle-v2")).stats);
  verifier("Morandle : cas précédent n° 1 jouable ; gagné, il compte dans les statistiques sans changer la série", /n° 1 ·/.test(t1) && /précédent/.test(t1) && st.joues === 2 && st.gagnes === 1 && st.serie === 0, { t1, st });
  await p.goto(`${BASE}/locomoteur/morandle/?editeur=1`); await p.waitForSelector(".ml-ed-cas");
  verifier("Morandle : le mode éditeur liste tous les cas", (await p.evaluate(() => document.querySelectorAll(".ml-ed-cas").length)) === d.cas.length);
  await ctx.close();
  // Bascule à 7 h, heure de l'Est (heure normale en novembre, heure avancée en juillet).
  const noA = async h => { const { ctx, p } = await ouvrir(nav, "/locomoteur/morandle/", { horloge: h }); await p.waitForSelector(".ml-indice"); const t = await p.textContent("#ml-numero"); await ctx.close(); return t; };
  const jours = j => Math.round((Date.UTC(...j.split("-").map((x, i) => i === 1 ? x - 1 : +x)) - Date.UTC(2026, 10, 13)) / 864e5);
  const [a659, a701, e659, e701] = await Promise.all(["2026-11-26T11:59:00Z", "2026-11-26T12:01:00Z", "2027-07-01T10:59:00Z", "2027-07-01T11:01:00Z"].map(noA));
  verifier("Morandle : le nouveau cas paraît à 7 h, heure de l'Est (6 h 59 : cas de la veille ; 7 h 01 : nouveau cas), heure normale et heure avancée",
    /n° 13 · 25 novembre/.test(a659) && /n° 14 · 26 novembre/.test(a701) && new RegExp(`n° ${jours("2027-07-01")} · 30 juin`).test(e659) && new RegExp(`n° ${jours("2027-07-01") + 1} · 1 juillet`).test(e701), { a659, a701, e659, e701 });
  {
    // Version 1 : la partie du cas n° 1 (25 novembre) devient celle du n° 13.
    const v1 = JSON.stringify({ parties: { n1: { essais: [{ t: "faux", c: "X", n: "X" }], fini: true, gagne: false } },
      stats: { joues: 1, gagnes: 0, serie: 0, meilleure: 0, dernier: 0, dist: [0, 0, 0, 0, 0, 0, 1], comptes: [1] } });
    const { ctx, p } = await ouvrir(nav, "/locomoteur/morandle/?n=13", { largeur: 390, stockage: { "morandle-v1": v1 }, horloge: "2026-11-25T15:00:00Z" });
    await p.waitForSelector(".ml-indice");
    const v2 = await p.evaluate(() => ({ m: JSON.parse(localStorage.getItem("morandle-v2")), fini: !document.querySelector("#ml-fin").hidden }));
    verifier("Morandle : une partie de la version 1 (n° 1) est reprise comme n° 13", v2.fini && v2.m.parties.n13 && !v2.m.parties.n1 && v2.m.stats.comptes.join() === "13", v2.m);
    await ctx.close();
  }
  // Mise en avant : en-tête et bandeau « Nouveau » de l'accueil, carte en haut du hub MSK (avant « Démarrer la consultation »).
  const hub = lire("locomoteur/index.html"), acc = lire("index.html");
  verifier("Accueil : « Géographie · Nouveau » et le petit lien « Examen CMFC » (« CMFC » au téléphone) en en-tête ; Morandle mis en avant dans le bandeau et en haut du hub MSK", /<nav class="tete-nav" aria-label="Accès rapide"><a class="tete-lien" href="\/capitales\/">Géographie<span class="tete-nv">Nouveau<\/span><\/a><a class="tete-lien tete-cmfc" href="\/cmfc\/"><span class="tete-long">Examen <\/span>CMFC<\/a><\/nav>/.test(acc)
    && !/Montérégie <\/span>|Édition 2026/.test(acc) && /class="promo"><a href="\/cmfc\/"><span class="promo-nv">Nouveau<\/span>[\s\S]*?le guide à écouter<\/span>[\s\S]*?<\/a><a href="\/locomoteur\/morandle\/"/.test(acc) && hub.indexOf('class="lo-ml" href="/locomoteur/morandle/"') > 0 && hub.indexOf('class="lo-ml"') < hub.indexOf("lo-demarrer"));
  // Trois pastilles : jamais plus larges que l'écran ; sur une seule ligne aux petits écrans (27 déc. 2026). Masquées aux écrans très bas (320 x 568) : l'en-tête garde « CMFC ».
  for (const [l, h, une] of [[320, 640, true], [320, 844, true], [360, 640, true], [360, 740, true], [375, 667, true], [430, 932, false], [768, 1024, true], [1024, 768, true], [1280, 800, true]]) {
    const { ctx, p } = await ouvrir(nav, "/", { largeur: l, hauteur: h });
    const v = await p.evaluate(() => { const r = [...document.querySelectorAll(".promo a")].map(a => a.getBoundingClientRect()); return { n: r.length, lignes: new Set(r.map(x => Math.round(x.top))).size, droite: Math.max(...r.map(x => x.right)), haut: Math.min(...r.map(x => x.height)), ecran: innerWidth }; });
    verifier(`Accueil : les trois pastilles tiennent dans l'écran (${l} x ${h})`, v.n === 3 && v.droite <= v.ecran && v.haut >= 24 && (!une || v.lignes === 1) && !(await deborde(p)), v);
    await ctx.close();
  }
  for (const [l, h] of [[390, 844], [1280, 800]]) {
    const { ctx, p } = await ouvrir(nav, "/", { largeur: l, hauteur: h });
    const vu = await p.evaluate(() => { const r = document.querySelector('.promo a[href="/locomoteur/morandle/"]').getBoundingClientRect(); return { haut: r.top, bas: r.bottom, larg: r.width, ecran: innerHeight }; });
    verifier(`Morandle : bandeau « Nouveau » visible à l'accueil sans défiler (${l} px)`, vu.larg > 150 && vu.bas <= vu.ecran && !(await deborde(p)), vu);
    const ad = await p.evaluate(() => { const a = document.querySelector('.promo a[href="/antidepresseurs/choix/"]'), r = a.getBoundingClientRect(), t = a.querySelector(".promo-texte");
      return { larg: r.width, bas: r.bottom, ecran: innerHeight, entier: t.scrollWidth <= t.clientWidth + 1 }; });
    const tete = await p.evaluate(() => { const v = s => { const e = document.querySelector(s); return e && e.offsetParent ? e.getBoundingClientRect() : null; }, g = v('.tete-lien[href="/capitales/"]'), c = v(".tete-cmfc"), m = v(".marque");
      return { ordre: !!g && !!c && m.right < g.left && g.right < c.left, rubrique: !!v(".rubrique") }; });
    verifier(`En-tête de l'accueil : « Géographie » et « CMFC » visibles à droite du nom${l < 720 ? ", à la place de la rubrique" : ""} (${l} px)`, tete.ordre && tete.rubrique === l >= 720, tete);
    verifier(`Antidépresseurs : pastille « le comparateur » visible à l'accueil sans défiler, texte entier (${l} px)`, ad.larg > 150 && ad.bas <= ad.ecran && ad.entier, ad);
    await ctx.close();
  }
}

// La page présente en liste les objectifs qui contiennent des puces : comparer sans puces ni espaces.
function sansPuces(t) { return t.replace(/•|(?<=[:;.)]) - /g, "").replace(/\s/g, ""); }

/* Lumisigouin (page cachée) : le point final du titre l'ouvre ; aucune lumière sans l'accord ; un toucher l'éteint ; la nuit reste noire. */
async function lumisigouin(nav) {
  for (const [largeur, hauteur] of [[390, 844], [1280, 720]]) {
    const o = await ouvrir(nav, "/", { largeur, hauteur });
    const a = await o.p.evaluate(() => { const e = document.querySelector(".point-final"), cs = getComputedStyle(e), r = e.getBoundingClientRect(), t = document.querySelector("h1");
      return { titre: t.innerText.replace(/\s+/g, " "), lien: !!e.closest("a"), couleur: cs.color === getComputedStyle(t).color, curseur: cs.cursor === getComputedStyle(t).cursor, seul: r.left <= t.querySelector("em").getBoundingClientRect().right + 2 }; });
    verifier(`accueil ${largeur} px : le point final du titre reste discret (pas un lien, même couleur et même curseur que le titre)`, a.titre === "Six outils pour la pratique." && !a.lien && a.couleur && a.seul && a.curseur, a);
    await o.p.click(".point-final"); await o.p.waitForURL("**/lumisigouin/");
    verifier(`accueil ${largeur} px : le point final ouvre Lumisigouin`, await o.p.textContent("h1") === "Lumisigouin");
    await o.ctx.close();
  }
  { const o = await ouvrir(nav, "/lumisigouin/", { largeur: 320, hauteur: 640 });
    const e = await o.p.evaluate(() => { const r = document.createRange(); r.selectNodeContents(document.querySelector("h1")); return document.querySelector("#partager").getBoundingClientRect().left - r.getBoundingClientRect().right; });
    verifier("Lumisigouin à 320 px : le bouton de partage ne touche pas le titre", e >= 4, e); await o.ctx.close(); }
  const { ctx, p, erreurs } = await ouvrir(nav, "/lumisigouin/", { largeur: 390, hauteur: 700 });
  const g = await p.evaluate(() => ({ cartes: document.querySelectorAll("[data-piste]").length, rangees: document.querySelectorAll(".rangee").length, apk: document.querySelector(".telecharger").getAttribute("href"),
    hz: LUMISIGOUIN.filter(t => t.flashs).flatMap(t => t.flashs.filter(Boolean).map(n => n * t.bpm / 60)) }));
  verifier("Lumisigouin : 26 pistes, 5 rubriques", g.cartes === 26 && g.rangees === 5, g);
  verifier("Lumisigouin : de 8 à 14 flashs par seconde, jamais plus", Math.min(...g.hz) >= 7.8 && Math.max(...g.hz) <= 14, [Math.min(...g.hz), Math.max(...g.hz)]);
  verifier("Lumisigouin : l'app se télécharge depuis l'historique du dépôt ; aucun APK dans le site (publication trop longue)", /^https:\/\/github\.com\/morand-org\/morand-org\.github\.io\/raw\/[0-9a-f]{40}\/lumisigouin\/Lumisigouin-[\d.]+\.apk$/.test(g.apk)
    && !fs.readdirSync(path.join(RACINE, "lumisigouin"), { recursive: true }).some(f => f.endsWith(".apk")), g.apk);
  const vu = () => p.evaluate(() => ({ accord: !document.querySelector("#accord").hidden, seance: !document.querySelector("#seance").hidden, pause: !document.querySelector("#pause").hidden, joue: !document.querySelector("#audio").paused,
    t: document.querySelector("#audio").currentTime, eclat: +document.querySelector("#eclat").style.opacity, message: document.querySelector("#message").textContent }));
  // Du départ (3 s) à la dernière mesure : jamais plus d'une période sans flash. Une lampe lente garde le rythme entier le plus rapide.
  const trous = await p.evaluate(() => LUMISIGOUIN.filter(t => t.flashs).filter(t => { const fin = t.mesures * 240 / t.bpm; let vu = 3, pire = 0;
    for (let x = 3; x < fin; x += 0.004) { if (lumisigouinLumiere(t, x).allume) vu = x; pire = Math.max(pire, x - vu); } return pire > 0.13 || lumisigouinLumiere(t, 2.9).allume; }).map(t => t.id));
  verifier("Lumisigouin : la lumière ne s'arrête jamais en cours de piste", !trous.length, trous);
  const lente = await p.evaluate(() => [99, 11].map(m => lumisigouinLumiere(LUMISIGOUIN[0], 300, m).hz)); verifier("Lumisigouin : une lampe lente joue 10 Hz au lieu de 14, pas un flash sur deux", lente[0] >= 12 && lente[1] === 10, lente);
  await p.evaluate(() => { navigator.share = async d => { window.partage = d; }; }); await p.click("#partager"); const lien = await p.evaluate(() => window.partage.url);
  verifier("Lumisigouin : le bouton de partage envoie le lien de la page", lien === "https://www.morand.org/lumisigouin/", lien);
  await p.click('[data-piste="ascension"]'); await p.click("#partager-piste"); const lien2 = await p.evaluate(() => window.partage.url);
  verifier("Lumisigouin : on peut partager une piste précise", lien2 === "https://www.morand.org/lumisigouin/#ascension", lien2);
  await p.click('[data-mode="ecran"]'); await p.click("#lancer");
  let v = await vu(); verifier("Lumisigouin : la lumière demande d'abord l'accord", v.accord && !v.seance && !v.joue && await p.isDisabled("#commencer"), v);
  await p.check("#ok"); await p.click("#commencer"); await p.waitForFunction(() => !document.querySelector("#seance").hidden, null, { timeout: 20000 });
  await p.evaluate(() => { document.querySelector("#audio").currentTime = 60; });
  let max = 0; for (let i = 0; i < 40; i++) { max = Math.max(max, (await vu()).eclat); await p.waitForTimeout(23); }
  v = await vu(); verifier("Lumisigouin, écran : la musique joue et l'écran clignote", v.joue && v.t > 59 && max > 0.3, { ...v, max });
  await p.mouse.click(200, 300); v = await vu(); verifier("Lumisigouin, écran : un toucher éteint la lumière et coupe le son", v.pause && !v.joue && v.eclat === 0, v);
  await p.click("#terminer"); await p.goBack(); await p.waitForTimeout(200);
  verifier("Lumisigouin : « Retour » ferme la scène", await p.isHidden("#scene") && !(await vu()).joue);
  await p.click('[data-piste="abysse"]'); await p.click("#lancer"); await p.waitForFunction(() => !document.querySelector("#audio").paused, null, { timeout: 20000 }); await p.waitForTimeout(400);
  v = await vu(); verifier("Lumisigouin, nuit : la piste joue sans aucune lumière", v.joue && !v.seance && !v.accord && await p.isHidden("#modes"), v);
  verifier("Lumisigouin : aucune erreur", !erreurs.length, erreurs); await ctx.close();
}

/* Nom commercial entre parenthèses après chaque nom générique (demande du propriétaire). */
async function marques(nav) {
  const N = MARQUES.nommer, preuves = Object.keys(JSON.parse(fs.readFileSync(new URL("../outils/marques/preuves.json", import.meta.url), "utf8"))).map(k => k.split("|")[0]);
  verifier("Noms commerciaux : ajoutés une fois, après le générique, sans doublon", N("Débuter amoxicilline-clavulanate 875 mg") === "Débuter amoxicilline-clavulanate (Clavulin) 875 mg" && N("Metformine (Glucophage)") === "Metformine (Glucophage)" && N(N("ramipril/HCTZ")) === "ramipril/HCTZ (Altace HCT)" && N("aminopénicilline") === "aminopénicilline");
  verifier("Noms commerciaux : tous vérifiés dans la base de Santé Canada", Object.values(MARQUES.T).flatMap(x => x.split(" ou ")).every(m => preuves.includes(m)));
  { const { ctx, p, erreurs } = await ouvrir(nav, "/antidepresseurs/choix/"), brut = () => p.locator("form").first().evaluate(b => [...b.innerText].join("\u200b")).then(t => t.replace(/\u200b/g, ""));
    await p.locator('input[name="c"][value="saignement"]').evaluate(i => i.click()); const t = await brut();
    verifier("Noms commerciaux : libellés des cases et précisions des anciens outils", /apixaban \(Eliquis\), rivaroxaban \(Xarelto\)/.test(t) && /CYP1A2 \(ciprofloxacine \(Cipro\)\)/.test(t) && !erreurs.length, erreurs); await ctx.close(); }
  for (const [u, attendu] of [["/antidepresseurs/choix/", "Sertraline (Zoloft)"], ["/anxiete/choix/", "Buspirone (BuSpar)"], ["/insomnie/choix/", "Zopiclone (Imovane)"], ["/migraine/choix/", "Frovatriptan (Frova)"], ["/douleur/choix/", "Naproxène (Naprosyn)"], ["/contraception/choix/", "Lévonorgestrel / EE 20 (Alesse)"], ["/tdah/", "Lisdexamfétamine (Vyvanse)"]]) {
    const { ctx, p, erreurs } = await ouvrir(nav, u); const v = await p.locator("body").evaluate(b => b.textContent + [...b.querySelectorAll("option")].map(o => o.textContent).join("|"));
    verifier("Noms commerciaux affichés : " + u, (v.includes(attendu) || MARQUES.molecules && nomsCourts(u).some(x => x[0] === attendu)) && !erreurs.length, erreurs); await ctx.close();
  }
}
const SCENARIOS = { marques, lumisigouin, pages, morandle, navigation, motsColles, accueil, crds, codes, guide, locomoteur, fichesHY, atlas, importer, entrainement, baseDonnees, capitales, cmfc, cmfcExamen, cmfcRelecture, cmfcGuide, cmfcEclair, cmfcEcran, defi, palette, telephone, antidepresseurs, anxiete, douleur, migraine, insomnie, contraception, bilan, grossesse, tdah, antibiotiques, visite, rash, notecollee, notesguides, humeur, periodique, sombre };
const choisis = (process.env.SCENARIOS || "").split(",").map(s => s.trim()).filter(Boolean);
const nav = await chromium.launch();
try {
  for (const [nom, f] of Object.entries(SCENARIOS)) { if (choisis.length && !choisis.includes(nom)) continue;
    try { await f(nav); } catch (e) { echecs++; console.error(`ÉCHEC : ${nom} : déroulement (${String(e).split("\n")[0]})`); if (process.env.PILE) console.error(e.stack); } }
  if (!choisis.length || choisis.includes("fichiers")) fichiers();
} finally { await nav.close(); serveur.close(); }
console.log(`${reussis} vérifications réussies, ${echecs} échec(s).`);
process.exit(echecs ? 1 : 0);
