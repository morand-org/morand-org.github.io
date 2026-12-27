// Plan du site (sitemap.xml) : les pages de Morand référencées par Google, avec la date de leur dernier changement
// (dernier commit du fichier, sinon la date déjà au plan, sinon aujourd'hui). Ajouter ici toute nouvelle page publique : le script réécrit tout le fichier.
// Les fiches résumées et les synthèses du locomoteur s'ajoutent d'elles-mêmes (sauf les pages « noindex »). La carte (/map/) n'y est pas : son adresse
// canonique reste celle de Trouve ta clinique. Wealth est dans son propre dépôt, servi sous /wealth/.
//   node outils/plan-du-site.mjs [dossier du dépôt wealth]
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const WEALTH = process.argv[2] || path.join(RACINE, "../wealth");
const BASE = "https://www.morand.org";
const date = (depot, fichier) => {
  try { return execFileSync("git", ["-C", depot, "log", "-1", "--format=%cs", "--", fichier], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || null; } catch { return null; }
};
const aujourdhui = new Date().toISOString().slice(0, 10);
// Dates déjà au plan : gardées quand le dépôt du fichier est absent (Wealth sans son dépôt à côté).
const ANCIEN = fs.existsSync(path.join(RACINE, "sitemap.xml"))
  ? Object.fromEntries([...fs.readFileSync(path.join(RACINE, "sitemap.xml"), "utf8").matchAll(/<loc>[^<]*?morand\.org(\/[^<]*)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map(m => [m[1], m[2]]))
  : {};
const PAGES = [
  ["/", RACINE, "index.html"],
  ["/wealth/", WEALTH, "index.html"],
  ["/guides/", RACINE, "guides/index.html"],
  ["/guides/ressources-communautaires/", RACINE, "guides/ressources-communautaires/index.html"],
  ["/crds/", RACINE, "crds/crds_data.json"],
  ["/codes/", RACINE, "codes/codes_data.json"],
  ["/cmfc/", RACINE, "cmfc/index.html"],   // la page d'entrée seulement : le guide, le duel et les statistiques restent « noindex » (choix du propriétaire, 27 déc. 2026)
  ["/confidentialite/", RACINE, "confidentialite/index.html"],
  // Médecine sportive (locomoteur) : l'accueil, la consultation, chaque région et ses fiches, synthèses et documents patients.
  ["/locomoteur/", RACINE, "locomoteur/index.html"],
  ["/locomoteur/consultation/", RACINE, "locomoteur/consultation/index.html"],
  ["/locomoteur/cervical/", RACINE, "locomoteur/cervical/index.html"],
  ["/locomoteur/epaule/", RACINE, "locomoteur/epaule/index.html"],
  ["/locomoteur/coude/", RACINE, "locomoteur/coude/index.html"],
  ["/locomoteur/poignet/", RACINE, "locomoteur/poignet/index.html"],
  ["/locomoteur/lombaire/", RACINE, "locomoteur/lombaire/index.html"],
  ["/locomoteur/hanche/", RACINE, "locomoteur/hanche/index.html"],
  ["/locomoteur/genou/", RACINE, "locomoteur/genou/index.html"],
  ["/locomoteur/cheville/", RACINE, "locomoteur/cheville/index.html"],
  ["/locomoteur/pied/", RACINE, "locomoteur/pied/index.html"],
  ["/locomoteur/cervical/fiches/", RACINE, "locomoteur/cervical/fiches/index.html"],
  ["/locomoteur/epaule/fiches/", RACINE, "locomoteur/epaule/fiches/index.html"],
  ["/locomoteur/coude/fiches/", RACINE, "locomoteur/coude/fiches/index.html"],
  ["/locomoteur/poignet/fiches/", RACINE, "locomoteur/poignet/fiches/index.html"],
  ["/locomoteur/lombaire/fiches/", RACINE, "locomoteur/lombaire/fiches/index.html"],
  ["/locomoteur/hanche/fiches/", RACINE, "locomoteur/hanche/fiches/index.html"],
  ["/locomoteur/cervical/patients/", RACINE, "locomoteur/cervical/patients/index.html"],
  ["/locomoteur/epaule/patients/", RACINE, "locomoteur/epaule/patients/index.html"],
  ["/locomoteur/coude/patients/", RACINE, "locomoteur/coude/patients/index.html"],
  ["/locomoteur/poignet/patients/", RACINE, "locomoteur/poignet/patients/index.html"],
  ["/locomoteur/lombaire/patients/", RACINE, "locomoteur/lombaire/patients/index.html"],
  ["/locomoteur/hanche/patients/", RACINE, "locomoteur/hanche/patients/index.html"],
  ["/locomoteur/genou/patients/", RACINE, "locomoteur/genou/patients/index.html"],
  ["/locomoteur/cheville/patients/", RACINE, "locomoteur/cheville/patients/index.html"],
  ["/locomoteur/pied/patients/", RACINE, "locomoteur/pied/patients/index.html"],
  ["/locomoteur/infiltrations/", RACINE, "locomoteur/infiltrations/index.html"],
  ["/locomoteur/fiches/", RACINE, "locomoteur/fiches/index.html"],
  ["/locomoteur/synthese/", RACINE, "locomoteur/synthese/index.html"],
  ["/locomoteur/epaule/synthese/", RACINE, "locomoteur/epaule/synthese/index.html"],
  ["/locomoteur/coude/synthese/", RACINE, "locomoteur/coude/synthese/index.html"],
  ["/locomoteur/poignet/synthese/", RACINE, "locomoteur/poignet/synthese/index.html"],
  ["/locomoteur/lombaire/synthese/", RACINE, "locomoteur/lombaire/synthese/index.html"],
  ["/locomoteur/hanche/synthese/", RACINE, "locomoteur/hanche/synthese/index.html"],
  ["/locomoteur/genou/synthese/", RACINE, "locomoteur/genou/synthese/index.html"],
  ["/locomoteur/cheville/synthese/", RACINE, "locomoteur/cheville/synthese/index.html"],
  ["/locomoteur/patients/", RACINE, "locomoteur/patients/index.html"],
  ["/locomoteur/genou/fiches/", RACINE, "locomoteur/genou/fiches/index.html"],
  ["/locomoteur/cheville/fiches/", RACINE, "locomoteur/cheville/fiches/index.html"],
  ["/locomoteur/pied/fiches/", RACINE, "locomoteur/pied/fiches/index.html"],
  ["/locomoteur/morandle/", RACINE, "locomoteur/morandle/index.html"],
  ["/entrainement/", RACINE, "entrainement/index.html"],
];
// Fiches résumées (/locomoteur/<région>/fiches/<fiche>/) et synthèses (/locomoteur/<région>/synthese/<n>-…/ et annexes/), par région puis par nom.
const LOCO = path.join(RACINE, "locomoteur");
for (const region of fs.readdirSync(LOCO).sort()) {
  for (const sorte of ["fiches", "synthese"]) {
    const dossier = path.join(LOCO, region, sorte);
    if (!fs.existsSync(dossier) || !fs.statSync(dossier).isDirectory()) continue;
    const noms = fs.readdirSync(dossier).filter(n => fs.existsSync(path.join(dossier, n, "index.html")))
      .sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
    for (const n of noms) {
      const f = `locomoteur/${region}/${sorte}/${n}/index.html`;
      if (/<meta name="robots" content="noindex/.test(fs.readFileSync(path.join(RACINE, f), "utf8"))) continue;
      PAGES.push([`/locomoteur/${region}/${sorte}/${n}/`, RACINE, f]);
    }
  }
}
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(([u, d, f]) => `  <url><loc>${BASE}${u}</loc><lastmod>${date(d, f) || ANCIEN[u] || aujourdhui}</lastmod></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(RACINE, "sitemap.xml"), xml);
console.log(`sitemap.xml : ${PAGES.length} pages.`);
