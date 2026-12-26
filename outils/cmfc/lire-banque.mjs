// Réunit cmfc/banque/ (index.json et un fichier par sujet) en une seule banque, pour les outils et les tests.
import fs from "node:fs";
import path from "node:path";
export function lireBanque(racine) {
  const lire = f => JSON.parse(fs.readFileSync(path.join(racine, "cmfc", "banque", f), "utf8")), B = { ...lire("index.json"), objectifs: {}, sources: {}, extraits: {} };
  const Q = new Map([...B.questions, ...B.eclair].map(q => [q.id, q]));
  for (const s of B.sujets) {
    const p = lire(`${s.id}.json`);
    for (const q of p.questions) Object.assign(Q.get(q.id), q);
    for (const [k, v] of Object.entries(p.cas)) B.cas[k].vignette = v;
    for (const k of ["objectifs", "sources", "extraits"]) Object.assign(B[k], p[k]);
  }
  return B;
}
