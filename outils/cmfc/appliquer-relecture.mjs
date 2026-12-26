// Reporte dans les questions un fichier de relecture téléchargé depuis /cmfc/relecture/.
//   node outils/cmfc/appliquer-relecture.mjs fichier.json             montre ce qui serait fait
//   node outils/cmfc/appliquer-relecture.mjs fichier.json --ecrire    marque « relue » les questions approuvées
// Une question modifiée depuis sa relecture (empreinte différente) est laissée de côté. Les corrections proposées sont seulement affichées :
// elles se font à la main, avec leur source. Aucun nom n'est inscrit dans le dépôt (public) : la signature est « médecin ».
import fs from "node:fs";
import path from "node:path";
import { empreinte } from "./empreinte.mjs";
const ICI = path.dirname(new URL(import.meta.url).pathname), [fichier] = process.argv.slice(2).filter(a => !a.startsWith("--")), ecrire = process.argv.includes("--ecrire");
if (!fichier) { console.error("Fichier de relecture manquant."); process.exit(1); }
const d = JSON.parse(fs.readFileSync(fichier, "utf8")), R = new Map(Object.entries(d.questions || {}));
if (d.format !== "morand-cmfc-relecture-1") { console.error("Ce fichier n'est pas une relecture du CMFC."); process.exit(1); }
let approuvees = 0; const corrections = [], modifiees = [], vues = new Set();
for (const dossier of ["questions", "eclair"]) for (const f of fs.readdirSync(path.join(ICI, dossier)).filter(f => f.endsWith(".json")).sort()) {
  const p = path.join(ICI, dossier, f), brut = fs.readFileSync(p, "utf8"), x = JSON.parse(brut); let change = false;
  for (const [q, v] of x.cas ? x.cas.flatMap(c => c.questions.map(q => [q, c.vignette])) : x.questions.map(q => [q, ""])) {
    const r = R.get(q.id); if (!r) continue; vues.add(q.id);
    const e = empreinte(q, v); if (r.e !== e) { modifiees.push(q.id); continue; }
    if (r.v === "non") { corrections.push(`${q.id} (${r.j}) : ${String(r.note || "sans précision").replace(/\s+/g, " ")}`); continue; }
    if (r.v !== "oui" || !/^\d{4}-\d{2}-\d{2}$/.test(r.j)) continue;
    q.statut.relue = { date: r.j, par: "médecin", empreinte: e }; approuvees++; change = true;
  }
  if (change && ecrire) fs.writeFileSync(p, JSON.stringify(x, null, /\n( +)/.exec(brut)?.[1].length || 1) + (brut.endsWith("\n") ? "\n" : ""));
}
console.log(`${approuvees} question(s) approuvée(s)${ecrire ? " et marquée(s) « relue »" : " (rien d'écrit : ajouter --ecrire)"}.`);
if (corrections.length) console.log(`\nÀ corriger (${corrections.length}) :\n- ${corrections.join("\n- ")}`);
if (modifiees.length) console.log(`\nModifiées depuis la relecture, à relire de nouveau : ${modifiees.join(", ")}`);
const inconnues = [...R.keys()].filter(k => !vues.has(k)); if (inconnues.length) console.log(`\nQuestions retirées depuis : ${inconnues.join(", ")}`);
if (approuvees && ecrire) console.log("\nEnsuite : node outils/cmfc/verifier-banque.mjs, puis node outils/cmfc/construire-banque.mjs");
