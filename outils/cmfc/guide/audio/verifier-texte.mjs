// Compare le texte parlé (textes/NNN.txt) à la page (../sujets/NNN.md), section par section :
// mêmes sections, mêmes nombres dans les deux sens, et liste des mots de la page absents du texte parlé.
import fs from "node:fs"; import path from "node:path";
const ICI = path.dirname(new URL(import.meta.url).pathname), seuls = process.argv.slice(2).filter(a => /^\d{3}$/.test(a));
const lireF = f => fs.readFileSync(path.join(ICI, f), "utf8"), sans = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const MOTS = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, premier: 1, premiere: 1, deuxieme: 2, troisieme: 3, quatrieme: 4, cinquieme: 5, sixieme: 6 };
const nombres = t => new Set((t.replace(/(\d) (?=\d{3}\b)/g, "$1").match(/\d+(?:,\d+)?/g) || []));
const ROM = { I: 1, II: 2, III: 3, IV: 4 };
const net = t => t.replace(/^@(date|renvoi).*$/gm, "").replace(/^\| (I{1,3}|IV),/gm, (_, r) => `| ${ROM[r]},`).replace(/\s*\[[^\[\]\n]*\]/g, "").replace(/\{[^|}]*\|([^}]*)\}/g, "$1").replace(/^\s*\d+\. /gm, "- ").replace(/^@\w+ /gm, "").replace(/^!\w+/gm, "");
const sections = (t, a0) => { const o = { [a0]: "" }; let c = a0; for (const l of t.split("\n")) { const m = /^## ([a-z0-9-]+) \| ([^|]+)/.exec(l); if (m) { c = m[1]; o[c] = o[c] || ""; } else o[c] += l + "\n"; } return o; };
let mal = 0; const dire = m => { mal++; console.log("ÉCHEC " + m); };
for (const f of fs.readdirSync(path.join(ICI, "textes")).filter(f => /^\d{3}\.txt$/.test(f) && (!seuls.length || seuls.includes(f.slice(0, 3)))).sort()) {
  const n = f.slice(0, 3), T = sections(lireF("textes/" + f), "intro"), S = sections(net(lireF(`../sujets/${n}.md`)), "intro");
  if (Object.keys(T).join() !== Object.keys(S).join()) dire(`${n} : sections ${Object.keys(T)} au lieu de ${Object.keys(S)}`);
  for (const a of Object.keys(S)) {
    const t = T[a] || "", p = nombres(S[a]), q = nombres(t), enMots = new Set((sans(t).match(/[a-z]+/g) || []).map(x => MOTS[x]).filter(Boolean).map(String));
    for (const x of p) if (!q.has(x) && !enMots.has(x)) dire(`${n}, ${a} : ${x} est dans la page, pas dans le texte parlé`);
    for (const x of q) if (!p.has(x) && !(a === "intro" && x === String(+n)) && !(x === String(+n) && /C'est la fin du sujet/.test(t))) dire(`${n}, ${a} : ${x} est dans le texte parlé, pas dans la page`);
    const rac = x => sans(x).slice(0, 6), dits = new Set((t.match(/[\p{L}]+/gu) || []).map(rac)), abs = new Set((S[a].match(/[\p{L}]{5,}/gu) || []).filter(x => !dits.has(rac(x))));
    if (abs.size) console.log(`À relire ${n}, ${a} : ${[...abs].join(", ")}`);
    for (const m of t.matchAll(/[—–%<>≥≤+=/×]|\b\d+\.\d|\bmg\b|\bkg\b|\bmm\b/g)) dire(`${n}, ${a} : « ${m[0]} » à écrire en toutes lettres`);
  }
}
console.log(mal ? `${mal} échec(s)` : "Texte parlé : 0 échec"); process.exit(mal ? 1 : 0);
