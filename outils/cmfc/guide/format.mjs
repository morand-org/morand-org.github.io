// Lecture de sujets/NNN.md (format décrit dans README.md) : partagée par construire-guide.mjs et verifier-guide.mjs.
import fs from "node:fs";
import path from "node:path";
export const ICI = path.dirname(new URL(import.meta.url).pathname);
export const RACINE = path.resolve(ICI, "..", "..", "..");
export const lireJSON = f => JSON.parse(fs.readFileSync(f, "utf8"));
export const SUJETS = lireJSON(path.join(ICI, "..", "registre", "sujets.json")).sujets;
export const idDe = rang => String(rang).padStart(3, "0");
export const slugDe = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/['’]/g, "-").replace(/\([^)]*\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function objectifs() {
  const o = new Map(), d = path.join(ICI, "..", "registre");
  for (const f of fs.readdirSync(d).filter(f => /^\d{3}-.+\.json$/.test(f)).sort())
    for (const x of lireJSON(path.join(d, f)).objectifs) o.set(x.id, { ...x, sujet: f.slice(0, 3) });
  return o;
}
// Sources et passages : ceux des questions (../sources/sources.json), puis ceux du guide (extraits/NNN.json).
export function sources() {
  const S = new Map(), E = new Map();
  const ajouter = (srcs, ext, sujet) => {
    for (const s of srcs) { if (S.has(s.id)) throw new Error(`Source en double : ${s.id} (${sujet})`); S.set(s.id, s); }
    for (const e of ext) { const c = sujet ? `${sujet}:${e.id}` : e.id; if (E.has(c)) throw new Error(`Passage en double : ${c}`); E.set(c, e); }
  };
  for (const s of lireJSON(path.join(ICI, "..", "sources", "sources.json")).sources) ajouter([s], s.extraits.map(e => ({ ...e, source: s.id })));
  const d = path.join(ICI, "extraits");
  for (const f of fs.readdirSync(d).filter(f => /^\d{3}\.json$/.test(f)).sort()) { const x = lireJSON(path.join(d, f)); ajouter(x.sources, x.extraits, f.slice(0, 3)); }
  return { S, E };
}
// [a, b; nb=3,6] à la fin d'un bloc
const RE_CITE = /\s*\[([A-Za-z0-9=][^\[\]]*)\]\s*$/;
function citer(t, ou, erreurs) {
  const m = RE_CITE.exec(t); if (!m) return { t: t.trim(), c: null, nb: [] };
  if (m[1].trim() === "=") return { t: t.slice(0, m.index).trim(), c: [], nb: [], liaison: true };
  const [ids, nb] = m[1].split(";"), n = nb && /nb=([\d.,\s/]+)/.exec(nb);
  if (nb && !n) erreurs.push(`${ou} : « ${nb.trim()} » illisible`);
  return { t: t.slice(0, m.index).trim(), c: ids.split(",").map(x => x.trim()).filter(Boolean), nb: n ? n[1].split(/[\s,]+/).filter(Boolean) : [] };
}
export function lire(id, texte, erreurs = []) {
  const s = { id, date: "", renvois: {}, chapeau: null, blocs: [], sections: [] };
  const lignes = texte.replace(/\r/g, "").split("\n"); let cible = s.blocs, sec = null, boite = null, table = null, liste = null;
  const err = (n, m) => erreurs.push(`${id}, ligne ${n + 1} : ${m}`), pousser = b => { (boite ? boite.blocs : cible).push(b); };
  lignes.forEach((l0, n) => {
    const l = l0.trimEnd(), ou = `${id}, ligne ${n + 1}`; let m;
    if (!l.trim()) { table = liste = null; return; }
    if (!/^\s*(- |\d+\. )/.test(l)) liste = null;
    if (!/^\|/.test(l)) table = null;
    if (m = /^@date (\S+)$/.exec(l)) return void (s.date = m[1]);
    if (m = /^@renvoi (\S+) ([a-z0-9-]+)$/.exec(l)) return void (s.renvois[m[1]] = m[2]);
    if (m = /^@chapeau (.+)$/.exec(l)) return void (s.chapeau = citer(m[1], ou, erreurs));
    if (m = /^## (.+)$/.exec(l)) {
      if (boite) { err(n, "encadré non fermé"); boite = null; }
      const [a, t, o = ""] = m[1].split("|").map(x => x.trim());
      if (!/^[a-z0-9-]+$/.test(a) || !t) return err(n, "section : « ## ancre | Titre | objectifs »");
      sec = { ancre: a, titre: t, objectifs: o.split(/\s+/).filter(Boolean), blocs: [], ligne: n + 1 }; s.sections.push(sec); cible = sec.blocs; return;
    }
    if (m = /^### (.+)$/.exec(l)) return pousser({ type: "h3", t: m[1].trim(), n });
    if (m = /^!(retenir|piege|alarme|quebec)$/.exec(l)) { if (boite) err(n, "encadré dans un encadré"); const b = { type: "boite", genre: m[1], blocs: [], n }; pousser(b); boite = b; return; }
    if (m = /^!algo (.+)$/.exec(l)) { const b = { type: "algo", titre: m[1].trim(), blocs: [], n }; pousser(b); boite = b; return; }
    if (l === "!fin") { if (!boite) err(n, "« !fin » sans encadré"); boite = null; return; }
    if (/^!/.test(l)) return err(n, `« ${l.slice(0, 20)} » inconnu`);
    if (boite && boite.type === "algo") {
      if (!(m = /^([?.>]) (.+)$/.exec(l))) return err(n, "schéma : « ? », « > » ou « . »");
      const c = citer(m[2], ou, erreurs), i = m[1] === ">" ? c.t.indexOf(" : ") : -1;
      if (m[1] === ">" && i < 0) err(n, "« > réponse : conduite »");
      boite.blocs.push({ type: { "?": "question", ".": "etape", ">": "branche" }[m[1]], ...c, n, ...(i >= 0 ? { rep: c.t.slice(0, i).trim(), t: c.t.slice(i + 3).trim() } : {}) }); return;
    }
    if (m = /^\|\| (.+)$/.exec(l)) { const c = citer(m[1], ou, erreurs); table = { type: "table", titre: c.t, c: c.c, nb: c.nb, lignes: [], n }; pousser(table); return; }
    if (/^\|/.test(l)) {
      if (!table) return err(n, "ligne de tableau sans « || Titre »");
      const k = l.replace(/^\|\s?/, "").replace(/\s*\|$/, "").split(" | ").map(x => ({ ...citer(x, ou, erreurs), n }));
      if (table.lignes.length && k.length !== table.lignes[0].length) err(n, `${k.length} cellules au lieu de ${table.lignes[0].length}`);
      table.lignes.push(k); return;
    }
    if (m = /^(\s*)(- |\d+\. )(.+)$/.exec(l)) {
      const niv = m[1].length >= 2 ? 1 : 0, ord = m[2] !== "- ", x = { ...citer(m[3], ou, erreurs), n, sous: [] };
      if (!liste || (niv === 0 && liste.ord !== ord)) { liste = { type: "liste", ord, items: [], n }; pousser(liste); }
      if (niv && liste.items.length) liste.items[liste.items.length - 1].sous.push(x); else liste.items.push(x);
      return;
    }
    pousser({ type: "p", ...citer(l, ou, erreurs), n });
  });
  if (boite) erreurs.push(`${id} : encadré non fermé à la fin`);
  return s;
}
// Tous les textes cités d'un sujet : { t, c, nb, liaison, n, ou, heritage }
export function textes(s) {
  const r = [], voir = (b, ou) => {
    if (b.type === "liste") b.items.forEach(i => { r.push({ ...i, ou, exige: !i.sous.length }); i.sous.forEach(j => r.push({ ...j, ou, exige: true })); });
    else if (b.type === "table") b.lignes.forEach((l, k) => l.forEach((x, j) => r.push({ ...x, ou, heritage: b, exige: k > 0 && j > 0 && !(b.c && b.c.length), entete: k === 0 || j === 0 })));
    else if (b.type === "boite") b.blocs.forEach(x => voir(x, ou));
    else if (b.type === "algo") { r.push({ t: b.titre, n: b.n, ou, entete: true }); b.blocs.forEach(x => r.push({ ...x, t: (x.rep ? x.rep + " : " : "") + x.t, ou, exige: x.type !== "question" })); }
    else if (b.type === "p") r.push({ ...b, ou, exige: true });
    else if (b.type === "h3") r.push({ t: b.t, n: b.n, ou, entete: true });
  };
  if (s.chapeau) r.push({ ...s.chapeau, ou: "", n: 0, exige: true });
  s.blocs.forEach(b => voir(b, "")); s.sections.forEach(x => { r.push({ t: x.titre, n: x.ligne, ou: x.ancre, entete: true }); x.blocs.forEach(b => voir(b, x.ancre)); });
  return r;
}
// Un identifiant du texte : passage du sujet, puis passage des questions (« SRC- » sous-entendu), puis objectif du CMFC.
export function resoudre(c, sujet, E, O) {
  if (E.has(`${sujet}:${c}`)) return { type: "passage", cle: `${sujet}:${c}`, e: E.get(`${sujet}:${c}`) };
  if (/^\d{3}:/.test(c) && E.has(c)) return { type: "passage", cle: c, e: E.get(c) };
  if (E.has("SRC-" + c)) return { type: "passage", cle: "SRC-" + c, e: E.get("SRC-" + c) };
  if (O.has(c)) return { type: "objectif", cle: c, o: O.get(c) };
  return null;
}
export const sujetsEcrits = () => fs.readdirSync(path.join(ICI, "sujets")).filter(f => /^\d{3}\.md$/.test(f)).sort().map(f => f.slice(0, 3));
export const texteDe = id => fs.readFileSync(path.join(ICI, "sujets", id + ".md"), "utf8");
