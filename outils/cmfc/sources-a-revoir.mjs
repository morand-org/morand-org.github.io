/* Liste les sources du CMFC (banque et guide de lecture) vérifiées il y a plus d'un an : à relire contre le document, puis redater.
   node outils/cmfc/sources-a-revoir.mjs [rapport.md] [--tout] [--jour=AAAA-MM-JJ]
   --tout : toutes les sources, de la plus anciennement vérifiée à la plus récente. Ne modifie jamais les données. */
import fs from "node:fs";
import path from "node:path";
const ICI = path.dirname(new URL(import.meta.url).pathname), lire = f => JSON.parse(fs.readFileSync(f, "utf8")), args = process.argv.slice(2);
const jour = (args.find(a => a.startsWith("--jour=")) || "").slice(7) || new Date().toISOString().slice(0, 10), tout = args.includes("--tout"), rapport = args.find(a => !a.startsWith("--"));
const limite = `${Number(jour.slice(0, 4)) - 1}${jour.slice(4)}`, S = new Map();
const ajouter = (s, ou) => { const x = S.get(s.id) || { id: s.id, titre: s.titre_fr || s.titre, organisme: s.organisme, annee: s.annee, date: "", ou: new Set() }; const d = s.verification?.date || ""; if (d > x.date) x.date = d; x.ou.add(ou); S.set(s.id, x); };
lire(path.join(ICI, "sources", "sources.json")).sources.forEach(s => ajouter(s, "banque"));
const EX = path.join(ICI, "guide", "extraits");
for (const f of fs.readdirSync(EX).filter(f => f.endsWith(".json")).sort()) (lire(path.join(EX, f)).sources || []).forEach(s => ajouter(s, `guide ${f.slice(0, 3)}`));
const l = [...S.values()].filter(x => tout || x.date <= limite).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)), n = l.filter(x => x.date <= limite).length;
const texte = `${n} source${n > 1 ? "s" : ""} sur ${S.size} vérifiée${n > 1 ? "s" : ""} il y a plus d'un an (avant le ${limite}).\n${l.length ? `\nPour chacune : chercher une édition plus récente, comparer les passages cités, corriger au besoin les questions et le guide, puis changer \`verification.date\`.\n\n${l.map(x => `- ${x.date || "sans date"} · \`${x.id}\` ${x.titre} (${x.organisme}, ${x.annee}) : ${[...x.ou].join(", ")}`).join("\n")}\n` : ""}`;
if (rapport) fs.writeFileSync(rapport, texte.length > 60000 ? texte.slice(0, 60000) + "\n…\n" : texte);
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `anciennes=${n}\n`);
console.log(tout || !rapport ? texte : texte.split("\n")[0]);
