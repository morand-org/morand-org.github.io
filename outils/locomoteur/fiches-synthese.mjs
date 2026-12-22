/* MSK Morand : fiches synthèse de médecine sportive (pour le médecin). Source : les fiches Word du Dr Morand, rédigées avec
   OpenEvidence et archivées en Markdown dans outils/locomoteur/sources/medecine-sportive/ (10 fiches par région).
   Produit, dans le gabarit des fiches résumées (fiches-hy.css) :
     locomoteur/<région>/synthese/index.html            la région : public cible, sélection des 10 pathologies, abréviations, liste
     locomoteur/<région>/synthese/<n>-<slug>/index.html une page par fiche (physiopathologie … pronostic et retour au sport)
     locomoteur/<région>/synthese/annexes/index.html    les annexes de la région (règles d'Ottawa, différentiel, drapeaux rouges…)
     locomoteur/synthese/index.html                     les régions (page « Fiches synthèse »)
     outils/locomoteur/synthese-liens.json              fiche résumée ↔ fiche synthèse (lien « Synthèse complète » dans fiches-hy.mjs)
   et met à jour la carte de l'accueil MSK (entre <!-- fiches-synthese --> et <!-- /fiches-synthese -->).
   Markdown → HTML par pandoc ; attributs de style retirés (CSP) ; termes québécois appliqués au texte.
     node outils/locomoteur/fiches-synthese.mjs   (puis node outils/locomoteur/fiches-hy.mjs et recherche-index.mjs) */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { quebeciser } from "./termes-quebec.mjs";
import { canonique } from "../canonique.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname), RACINE = path.resolve(ICI, "../..");
const SOURCES = path.join(ICI, "sources/medecine-sportive");
const ecrire = (f, t) => { fs.mkdirSync(path.dirname(path.join(RACINE, f)), { recursive: true }); fs.writeFileSync(path.join(RACINE, f), canonique(f, t)); };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sansAccents = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
const slug = t => sansAccents(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60).replace(/-$/, "");

// Région du site ← fichier source ; régions des fiches résumées où chercher la fiche correspondante.
const REGIONS = [
  { region: "epaule", nom: "Épaule", fichier: "fiches-epaule-medecine-sportive.md", hy: ["epaule"] },
  { region: "coude", nom: "Coude", fichier: "fiches-coude-medecine-sportive.md", hy: ["coude"] },
  { region: "poignet", nom: "Poignet et main", fichier: "fiches-poignet-main-medecine-sportive.md", hy: ["poignet"] },
  { region: "lombaire", nom: "Rachis lombaire et sacro-iliaque", fichier: "fiches-lombaire-sacro-iliaque-medecine-sportive.md", hy: ["lombaire"] },
  { region: "hanche", nom: "Hanche et bassin", fichier: "fiches-hanche-medecine-sportive.md", hy: ["hanche"] },
  { region: "genou", nom: "Genou", fichier: "fiches-medecine-sportive-genou.md", hy: ["genou"] },
  { region: "cheville", nom: "Cheville et pied", fichier: "fiches-cheville-pied-medecine-sportive.md", hy: ["cheville", "pied"] },
];

// Markdown → HTML (pandoc), sans style en ligne, termes québécois dans le texte seulement (jamais dans les balises).
const versHtml = md => execFileSync("pandoc", ["-f", "gfm", "-t", "html", "--wrap=none"], { input: md, encoding: "utf8" })
  .replace(/<colgroup>[\s\S]*?<\/colgroup>\s*/g, "").replace(/\sstyle="[^"]*"/g, "").replace(/\sid="[^"]*"/g, "")
  .replace(/>([^<]+)</g, (m, t) => `>${quebeciser(t)}<`)
  .replace(/<table>/g, '<div class="sy-table" tabindex="0" role="region" aria-label="Tableau"><table>').replace(/<\/table>/g, "</table></div>");
const texte = h => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
const decoupe = (md, niveau) => {   // « # Titre » (niveau 1) ou « ## Titre » (niveau 2) → [{ titre, corps }], avec ce qui précède le premier titre
  const re = new RegExp(`^${"#".repeat(niveau)} (.+)$`, "gm"), parts = [], titres = [...md.matchAll(re)];
  parts.push({ titre: null, corps: md.slice(0, titres.length ? titres[0].index : md.length) });
  titres.forEach((m, i) => parts.push({ titre: m[1].trim(), corps: md.slice(m.index + m[0].length, i + 1 < titres.length ? titres[i + 1].index : md.length) }));
  return parts;
};
const propre = t => quebeciser(t.replace(/\\/g, "").replace(/\*\*/g, "").trim());

// Fiches résumées publiées (pour le lien réciproque) : titres et adresses, depuis l'index de recherche.
const HY = fs.existsSync(path.join(RACINE, "locomoteur/recherche.json")) ? JSON.parse(fs.readFileSync(path.join(RACINE, "locomoteur/recherche.json"), "utf8")).fiches.filter(x => !x.u.includes("/synthese/")) : [];
const VIDES = new Set("de du des la le les l d et ou a au aux en un une avec sans sur chez ses son sa par pour incluant".split(" "));
const mots = t => new Set(sansAccents(t).toLowerCase().replace(/\([^)]*\)/g, " ").split(/[^a-z0-9]+/).filter(w => w.length > 1 && !VIDES.has(w)).map(w => w.replace(/s$/, "")));
const proximite = (a, b) => { const A = mots(a), B = mots(b); let n = 0; for (const w of A) if (B.has(w)) n++; return A.size && B.size ? 2 * n / (A.size + B.size) : 0; };

// Appariements vérifiés à la main (« région:n° de fiche » → débuts d'adresse des fiches résumées, la première étant la principale) :
// ils remplacent l'appariement automatique, qui se trompe ou ne trouve pas (ex. hernie discale lombaire ≠ hernie thoracique D17).
const MANUELS = {
  "epaule:1": ["/locomoteur/epaule/fiches/e1-"], "coude:5": ["/locomoteur/coude/fiches/co4-"], "coude:7": ["/locomoteur/coude/fiches/co7-"],
  "hanche:2": ["/locomoteur/hanche/fiches/h3-"], "hanche:3": ["/locomoteur/hanche/fiches/h13-", "/locomoteur/hanche/fiches/h12-"],
  "genou:10": ["/locomoteur/genou/fiches/g2-"], "lombaire:4": ["/locomoteur/lombaire/fiches/l8-"],
  "cheville:1": ["/locomoteur/cheville/fiches/ch1-", "/locomoteur/cheville/fiches/ch2-"], "cheville:3": ["/locomoteur/cheville/fiches/ch3-", "/locomoteur/cheville/fiches/ch4-"],
  "cheville:6": ["/locomoteur/pied/fiches/pi17-", "/locomoteur/pied/fiches/pi16-"],
};

const tete = (titre, description) => `<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(titre)} | MSK Morand</title>
<!-- Produit par node outils/locomoteur/fiches-synthese.mjs. -->
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#fdfcf8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="preload" href="/morand/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/crds/crds.css">
<link rel="stylesheet" href="/locomoteur/locomoteur.css">
<link rel="stylesheet" href="/locomoteur/fiches-hy.css">
</head>
<body class="hy">
<header class="cr-tete">
  <a class="cr-marque" href="/">Morand</a>
  <nav class="cr-onglets" aria-label="Outils Morand">
    <a href="/wealth/">Wealth</a>
    <a href="/guides/">Guide</a>
    <a href="/map/">Map</a>
    <a href="/crds/">CRDS</a>
    <a href="/codes/">Codes</a>
    <a href="/locomoteur/" aria-current="page">MSK</a>
  </nav>
</header>
<main class="hy-page">
`;
const pied = `</main>
<footer class="cr-pied"><a href="/confidentialite/">Confidentialité</a><span>MMXXVI</span></footer>
</body>
</html>
`;
const fil = (...etapes) => `  <nav class="hy-fil" aria-label="Fil d'Ariane"><a href="/locomoteur/">MSK Morand</a>${etapes.map(([n, u]) => `<span aria-hidden="true">›</span>${u ? `<a href="${u}">${esc(n)}</a>` : `<span>${esc(n)}</span>`}`).join("")}</nav>\n`;
const MENTION = `<p class="sy-mention">Fiche pour le médecin, rédigée avec OpenEvidence pour le Dr Morand (médecin du sport et médecin de famille ; sportifs adolescents et adultes). Les références sont citées dans le texte.</p>`;

const liens = {}, resume = [];
for (const R of REGIONS) {
  const md = fs.readFileSync(path.join(SOURCES, R.fichier), "utf8");
  const blocs = decoupe(md, 1);
  const intro = blocs[0].corps, fiches = [], annexes = [];
  for (const b of blocs.slice(1)) {
    const m = b.titre.match(/^FICHE\s+(\d+)\s*[–-]\s*(.+)$/i);
    if (m) fiches.push({ n: Number(m[1]), titre: propre(m[2]), corps: b.corps });
    else if (/^ANNEXE/i.test(b.titre)) annexes.push({ titre: propre(b.titre.replace(/^ANNEXE\s+([A-Z])\s*[–-]\s*/i, "$1. ")), corps: b.corps });
    else throw new Error(`${R.fichier} : titre inattendu « ${b.titre} »`);
  }
  if (fiches.length !== 10) throw new Error(`${R.fichier} : ${fiches.length} fiches au lieu de 10`);
  const base = `/locomoteur/${R.region}/synthese/`;
  // Retire les pages d'anciennes fiches (titre changé).
  const dossier = path.join(RACINE, `locomoteur/${R.region}/synthese`);
  fiches.forEach(f => { f.slug = `${f.n}-${slug(f.titre)}`; f.u = `${base}${f.slug}/`; });
  if (fs.existsSync(dossier)) for (const d of fs.readdirSync(dossier, { withFileTypes: true }))
    if (d.isDirectory() && d.name !== "annexes" && !fiches.some(f => f.slug === d.name)) fs.rmSync(path.join(dossier, d.name), { recursive: true });

  // Fiche résumée correspondante (même région, titre le plus proche).
  for (const f of fiches) {
    const manuel = MANUELS[`${R.region}:${f.n}`];
    let lies;
    if (manuel) lies = manuel.map(p => { const x = HY.find(h => h.u.startsWith(p)); if (!x) throw new Error(`Appariement manuel introuvable : ${p}`); return x; });
    else { const cand = HY.filter(x => R.hy.some(r => x.u.startsWith(`/locomoteur/${r}/fiches/`))).map(x => [x, proximite(f.titre, x.t)]).sort((a, b) => b[1] - a[1])[0];
      lies = cand && cand[1] >= 0.5 ? [cand[0]] : []; }
    if (lies.length) f.hy = lies[0];
    for (const x of lies) (liens[x.u] = liens[x.u] || []).push({ u: f.u, t: f.titre });
  }

  fiches.forEach((f, i) => {
    const sections = decoupe(f.corps, 2);
    const avant = sections[0].corps.trim() ? `    <div class="sy-section sy-avant">${versHtml(sections[0].corps)}</div>\n` : "";
    const corps = sections.slice(1).map(s => `    <section class="sy-section"><h2>${esc(propre(s.titre))}</h2>\n${versHtml(s.corps)}    </section>`).join("\n");
    const prec = fiches[i - 1], suiv = fiches[i + 1];
    ecrire(`locomoteur/${R.region}/synthese/${f.slug}/index.html`, tete(`${f.titre} : synthèse`, `Fiche synthèse de médecine sportive (${R.nom}) : ${f.titre}. Physiopathologie, épidémiologie, présentation, anamnèse et examen (Se, Sp, RV), différentiel, investigations, traitement, pronostic et retour au sport.`)
      + fil(["Fiches synthèse", "/locomoteur/synthese/"], [R.nom, base], [`Fiche ${f.n}`])
      + `  <article class="hy-fiche sy-fiche">
    <header class="hy-tete"><p class="hy-no">Fiche synthèse ${f.n}</p><p class="hy-tags">${esc(R.nom)} · médecine sportive</p></header>
    <h1 class="hy-titre">${esc(f.titre)}</h1>
${avant}${corps}
    ${MENTION}
  </article>
  <p class="hy-actions">${f.hy ? `<a class="lo-bouton" href="${f.hy.u}">Fiche résumée</a>` : ""}${annexes.length ? `<a class="lo-lien" href="${base}annexes/">Annexes de la région</a>` : ""}<a class="lo-lien" href="${base}">Toutes les fiches synthèse</a></p>
  <nav class="hy-suite" aria-label="Fiches voisines">${prec ? `<a href="${prec.u}" rel="prev"><span>${prec.n}</span> ${esc(prec.titre)}</a>` : "<span></span>"}${suiv ? `<a href="${suiv.u}" rel="next"><span>${suiv.n}</span> ${esc(suiv.titre)}</a>` : "<span></span>"}</nav>
` + pied);
  });

  if (annexes.length) ecrire(`locomoteur/${R.region}/synthese/annexes/index.html`, tete(`${R.nom} : annexes des fiches synthèse`, `Annexes des fiches synthèse de médecine sportive, ${R.nom.toLocaleLowerCase("fr-CA")} : ${annexes.map(a => a.titre.replace(/^[A-Z]\. /, "")).join(", ")}.`)
    + fil(["Fiches synthèse", "/locomoteur/synthese/"], [R.nom, base], ["Annexes"])
    + `  <article class="hy-fiche sy-fiche">
    <header class="hy-tete"><p class="hy-no">Annexes</p><p class="hy-tags">${esc(R.nom)} · médecine sportive</p></header>
    <h1 class="hy-titre">Annexes</h1>
${annexes.map(a => `    <section class="sy-section"><h2>${esc(a.titre)}</h2>\n${versHtml(a.corps)}    </section>`).join("\n")}
    ${MENTION}
  </article>
  <p class="hy-actions"><a class="lo-lien" href="${base}">Toutes les fiches synthèse</a></p>
` + pied);

  ecrire(`locomoteur/${R.region}/synthese/index.html`, tete(`${R.nom} : fiches synthèse`, `Fiches synthèse de médecine sportive, ${R.nom.toLocaleLowerCase("fr-CA")} : les 10 pathologies les plus fréquentes chez le sportif, pour le médecin.`)
    + fil(["Fiches synthèse", "/locomoteur/synthese/"], [R.nom])
    + `  <section class="cr-intro hy-intro">
    <h1>${esc(R.nom)}</h1>
    <p class="cr-devise">Fiches synthèse de médecine sportive</p>
  </section>
  <ol class="sy-liste">
${fiches.map(f => `    <li><a href="${f.u}"><span class="sy-no">${f.n}</span><span class="sy-titre">${esc(f.titre)}</span></a></li>`).join("\n")}
${annexes.length ? `    <li><a href="${base}annexes/"><span class="sy-no">+</span><span class="sy-titre">Annexes : ${esc(annexes.map(a => a.titre.replace(/^[A-Z]\. /, "")).join(" ; "))}</span></a></li>\n` : ""}  </ol>
  <details class="cr-sources sy-intro-source"><summary><h2>Public, sélection et abréviations</h2></summary>
${versHtml(intro)}  </details>
` + pied);
  resume.push({ ...R, n: fiches.length, lies: fiches.filter(f => f.hy).length, annexes: annexes.length, fiches });
}

// Page « Fiches synthèse » et carte de l'accueil MSK.
const total = resume.reduce((n, r) => n + r.n, 0);
ecrire("locomoteur/synthese/index.html", tete("Fiches synthèse de médecine sportive", `Fiches synthèse de médecine sportive pour le médecin : ${total} pathologies, par région, avec Se, Sp et RV, traitement et retour au sport.`)
  + fil(["Fiches synthèse"])
  + `  <section class="cr-intro hy-intro">
    <h1>Fiches synthèse</h1>
    <p class="cr-devise">Médecine sportive, pour le médecin</p>
  </section>
  <ol class="lo-regions cr-specs hy-regions">
${resume.map(r => `    <li><a class="cr-spec lo-hy-region" href="/locomoteur/${r.region}/synthese/"><span class="cr-spec-nom">${esc(r.nom)}</span><span class="cr-spec-sous">${r.n} fiches${r.annexes ? " et annexes" : ""}</span></a></li>`).join("\n")}
  </ol>
` + pied);
const hubF = path.join(RACINE, "locomoteur/index.html");
let hub = fs.readFileSync(hubF, "utf8");
const carte = `<!-- fiches-synthese --><li><a class="cr-spec lo-hy-region" href="/locomoteur/synthese/"><span class="cr-spec-nom">Fiches synthèse</span><span class="cr-spec-sous">${total} fiches de médecine sportive</span></a></li><!-- /fiches-synthese -->`;
if (hub.includes("<!-- fiches-synthese -->")) hub = hub.replace(/<!-- fiches-synthese -->[\s\S]*?<!-- \/fiches-synthese -->/, carte);
else if (hub.includes("<!-- /fiches-hy -->")) hub = hub.replace("<!-- /fiches-hy -->", "<!-- /fiches-hy -->\n    " + carte);
else throw new Error("Accueil MSK : marqueur <!-- /fiches-hy --> absent");
fs.writeFileSync(hubF, hub);
fs.writeFileSync(path.join(ICI, "synthese-liens.json"), JSON.stringify(liens, null, 1) + "\n");

for (const r of resume) {
  console.log(`${r.region} : ${r.n} fiches, ${r.lies} liées à une fiche résumée, ${r.annexes} annexes`);
  for (const f of r.fiches) console.log(`   ${String(f.n).padStart(2)}. ${f.titre}  →  ${f.hy ? f.hy.t + " (" + f.hy.s.split(" · ")[1] + ")" : "—"}`);
}
