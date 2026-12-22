// Liste « question → bonne réponse » d'un ou de plusieurs sujets, à relire avant de publier.
// Usage : node outils/cmfc/lister-reponses.mjs 31 94
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const base = fileURLToPath(new URL("./", import.meta.url));
const rangs = process.argv.slice(2).map((r) => r.padStart(3, "0"));
for (const dossier of ["questions", "eclair"]) {
  for (const nom of readdirSync(base + dossier).filter((n) => rangs.includes(n.slice(0, 3))).sort()) {
    const d = JSON.parse(readFileSync(`${base}${dossier}/${nom}`, "utf8"));
    const questions = d.questions || d.cas.flatMap((c) => c.questions);
    console.log(`## ${dossier}/${nom}`);
    for (const q of questions) {
      console.log(`${q.id} ${q.enonce} → ${q.bonnes.map((i) => q.choix[i].texte ?? q.choix[i]).join(" + ")}`);
    }
  }
}
