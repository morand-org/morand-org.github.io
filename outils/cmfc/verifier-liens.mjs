/* Visite les liens externes des sources du CMFC (banque et guide de lecture) et écrit un rapport des pages introuvables.
   node outils/cmfc/verifier-liens.mjs [rapport.md]
   Seules les réponses 404 et 410, confirmées une deuxième fois, sont des liens brisés. Un site qui refuse les robots (403, 429),
   répond mal ou ne répond pas est seulement compté : on ne peut pas conclure. Ne modifie jamais les données. */
import fs from "node:fs";
import path from "node:path";
const ICI = path.dirname(new URL(import.meta.url).pathname), lire = f => JSON.parse(fs.readFileSync(f, "utf8"));
const liens = new Map(), ajouter = (s, ou) => { for (const u of Object.values(s.liens || {})) if (/^https?:/.test(u)) { const l = liens.get(u) || { titre: s.titre, id: s.id, ou: new Set() }; l.ou.add(ou); liens.set(u, l); } };
lire(path.join(ICI, "sources", "sources.json")).sources.forEach(s => ajouter(s, "banque de questions"));
const EX = path.join(ICI, "guide", "extraits");
for (const f of fs.readdirSync(EX).filter(f => f.endsWith(".json")).sort()) (lire(path.join(EX, f)).sources || []).forEach(s => ajouter(s, `guide, sujet ${f.slice(0, 3)}`));

const statut = async u => {
  for (const method of ["HEAD", "GET"]) try {
    const r = await fetch(u, { method, redirect: "follow", signal: AbortSignal.timeout(25000), headers: { "User-Agent": "verificateur-de-liens/1.0" } });
    if (r.body) await r.body.cancel().catch(() => {});
    if (r.ok || method === "GET") return r.status;
  } catch (e) { if (method === "GET") return 0; }
};
const parHote = new Map(); for (const u of liens.keys()) { const h = new URL(u).host; if (!parHote.has(h)) parHote.set(h, []); parHote.get(h).push(u); }
const brises = [], incertains = []; let bons = 0; const files = [...parHote.values()];
// Douze sites à la fois, une seule page à la fois par site.
await Promise.all(Array.from({ length: 12 }, async () => {
  for (let l; l = files.shift();) for (const u of l) {
    let c = await statut(u); if (c === 404 || c === 410) { await new Promise(r => setTimeout(r, 3000)); c = await statut(u); }
    if (c === 404 || c === 410) brises.push(u); else if (c >= 200 && c < 400) bons++; else incertains.push([u, c]);
    await new Promise(r => setTimeout(r, 300));
  }
}));
const n = brises.length;
const rapport = [`${liens.size} liens visités : ${bons} répondent, ${n} introuvable${n > 1 ? "s" : ""}, ${incertains.length} impossible${incertains.length > 1 ? "s" : ""} à vérifier par un robot.`, "",
  ...(n ? ["## Liens à remplacer", "", ...brises.sort().map(u => { const l = liens.get(u); return `- **${l.titre}** (\`${l.id}\`, ${[...l.ou].join(" ; ")})\n  ${u}`; }), ""] : []),
  "Les liens se corrigent dans `outils/cmfc/sources/sources.json` et `outils/cmfc/guide/extraits/`, puis les pages se reconstruisent."].join("\n");
if (process.argv[2]) fs.writeFileSync(process.argv[2], rapport + "\n");
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `problemes=${n}\n`);
console.log(rapport);
