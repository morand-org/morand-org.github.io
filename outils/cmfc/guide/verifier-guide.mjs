// Vérifie les textes du guide de lecture CMFC (sujets/*.md). Usage : node outils/cmfc/guide/verifier-guide.mjs [NNN…]
import { lire, textes, resoudre, objectifs, sources, sujetsEcrits, texteDe, SUJETS, idDe } from "./format.mjs";
const O = objectifs(), { S, E } = sources(), choix = process.argv.slice(2).filter(a => /^\d{3}$/.test(a));
const err = [], avis = []; let nCit = 0, nNombres = 0, nMots = 0;
const MOTS = { un: 1, une: 1, one: 1, single: 1, deux: 2, two: 2, twice: 2, double: 2, dual: 2, both: 2, trois: 3, three: 3, quatre: 4, four: 4, cinq: 5, five: 5, six: 6, sept: 7, seven: 7, huit: 8, eight: 8, neuf: 9, nine: 9, dix: 10, ten: 10, onze: 11, eleven: 11, douze: 12, twelve: 12, quinze: 15, fifteen: 15, vingt: 20, twenty: 20, trente: 30, thirty: 30, quarante: 40, forty: 40, cinquante: 50, fifty: 50, soixante: 60, sixty: 60, cent: 100, hundred: 100, weekly: 1, daily: 1, monthly: 1, quarter: 25, half: 50, moitié: 50, third: 33 };
const plat = t => t.replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, "$1").replace(/(\d),(?=\d{3}(?!\d))/g, "$1").replace(/(\d),(\d)/g, "$1.$2").replace(/·/g, ".");
const nombresDe = t => new Set((plat(t).match(/\d+(?:\.\d+)?/g) || []).map(x => String(Number(x))));
const enLettres = t => { const r = new Set(); for (const m of t.toLowerCase().match(/[a-zà-ü]+/g) || []) if (MOTS[m]) r.add(String(MOTS[m])); return r; };
// Nombres d'un passage, tels quels et sans interprétation des virgules de milliers.
const nombresSource = t0 => { const t = t0.replace(/9-1-1/g, "911"); return new Set([...nombresDe(t), ...(t.replace(/,/g, ".").match(/\d+(?:\.\d+)?/g) || []).map(x => String(Number(x))), ...(t.match(/\d+/g) || []).map(x => String(Number(x))), ...enLettres(t)]); };
const INTERDITS = [[/—|–/, "tiret cadratin ou demi-cadratin"], [/\s-\s/, "trait d'union utilisé comme tiret"], [/\bpatiente? (diabétique|alcoolique|toxicomane|obèse)/i, "étiquette de personne"], [/  /, "deux espaces"], [/\betc\b/, "« etc. »"], [/\b(il est important de|il convient de|à noter que|notons que)\b/i, "remplissage"], [/!\s|!$/, "point d'exclamation"]];
for (const id of choix.length ? choix : sujetsEcrits()) {
  const s = lire(id, texteDe(id), err), T = textes(s), info = SUJETS.find(x => idDe(x.rang) === id);
  const e = (n, m) => err.push(`${id}, ligne ${n + 1} : ${m}`);
  if (!info) err.push(`${id} : sujet inconnu`);
  if (!/^20\d\d-\d\d-\d\d$/.test(s.date)) err.push(`${id} : @date manquante`);
  if (!s.chapeau) err.push(`${id} : @chapeau manquant`);
  if (new Set(s.sections.map(x => x.ancre)).size !== s.sections.length) err.push(`${id} : ancre en double`);
  if (s.sections.length < 5) err.push(`${id} : seulement ${s.sections.length} sections`);
  // Objectifs : tous traités, aucun d'un autre sujet
  const vus = new Set(s.sections.flatMap(x => x.objectifs));
  for (const [k, o] of O) if (o.sujet === id && !vus.has(k)) err.push(`${id} : objectif ${k} dans aucune section`);
  for (const k of vus) if (!O.has(k) || O.get(k).sujet !== id) err.push(`${id} : objectif ${k} inconnu ou d'un autre sujet`);
  for (const x of s.sections) if (!x.blocs.length) err.push(`${id} : section ${x.ancre} vide`);
  for (const [q, a] of Object.entries(s.renvois)) if (!s.sections.some(x => x.ancre === a)) err.push(`${id} : @renvoi ${q} vers une section absente (${a})`);
  // Citations et nombres
  let mots = 0;
  for (const x of T) {
    mots += (x.t.match(/[\p{L}\d][\p{L}\d'’.,/-]*/gu) || []).length;
    for (const [re, nom] of INTERDITS) if (re.test(x.t)) e(x.n, `${nom} : « ${x.t.slice(0, 80)} »`);
    if ((x.t.match(/\*\*/g) || []).length % 2) e(x.n, "gras non fermé");
    if (/\[|\]/.test(x.t.replace(/\{[^}]*\}/g, ""))) e(x.n, `crochet dans le texte : « ${x.t.slice(0, 80)} »`);
    if (x.exige && !x.c) { e(x.n, `sans passage cité : « ${x.t.slice(0, 90)} »`); continue; }
    if (!x.c && !(x.heritage && x.heritage.c)) { if (x.entete && !x.heritage) continue; }
    if (x.liaison) { if (/\d/.test(x.t.replace(/\{\d{3}[^|}]*\|/g, ""))) e(x.n, "phrase de liaison avec un nombre"); if (x.t.length > 170) e(x.n, "phrase de liaison trop longue"); continue; }
    const ids = [...(x.c || []), ...((x.heritage && x.heritage.c) || [])], src = new Set([...(x.nb || []), ...((x.heritage && x.heritage.nb) || [])].map(v => String(Number(v))));
    for (const c of ids) {
      const r = resoudre(c, id, E, O); if (!r) { e(x.n, `passage introuvable : ${c}`); continue; }
      nCit++; if (r.type === "passage" && !S.has(r.e.source)) e(x.n, `source introuvable : ${r.e.source}`);
      for (const v of nombresSource(r.type === "passage" ? r.e.citation.join(" ") + " " + r.e.lieu : r.o.texte_element + " " + (r.o.texte_sous_element || ""))) src.add(v);
    }
    if (x.entete && !ids.length) continue;
    for (const v of nombresDe(x.t.replace(/\*\*/g, "").replace(/\{[^}]*\}/g, "").replace(/\b(CHADS|CHA2DS|HbA|B|D|T|H|C|FEV|VEMS|SARS-CoV-|GLP-|SGLT|COX-|IgG|CD|P|Q|A|G|F|PM)[-_]?\d+\w*/g, ""))) { nNombres++; if (!src.has(v)) e(x.n, `nombre ${v} absent des passages cités : « ${x.t.slice(0, 100)} »`); }
  }
  nMots += mots; if (mots < 1800 || mots > 4600) avis.push(`${id} : ${mots} mots`);
  if (!s.blocs.some(b => b.type === "boite" && b.genre === "retenir")) err.push(`${id} : l'encadré « retenir » doit précéder la première section`);
  const ancres = s.sections.map(x => x.ancre); for (const a of ancres) if (ancres.indexOf(a) !== ancres.lastIndexOf(a) || ["cibles-cmfc", "liste-sources"].includes(a) || /^s\d+$/.test(a)) err.push(`${id} : ancre « ${a} » en double ou réservée`);
  for (const g of ["retenir", "piege"]) if (!JSON.stringify(s).includes(`"genre":"${g}"`)) err.push(`${id} : aucun encadré « ${g} »`);
  // Passages préparés pour ce sujet mais jamais cités
  const cites = new Set(T.flatMap(x => [...(x.c || []), ...((x.heritage && x.heritage.c) || [])]));
  const libres = [...E.keys()].filter(k => k.startsWith(id + ":") && !cites.has(k.slice(4))); if (libres.length) avis.push(`${id} : passages non cités : ${libres.map(k => k.slice(4)).join(", ")}`);
  console.log(`${id} ${info ? info.titre : ""} : ${mots} mots, ${s.sections.length} sections, ${cites.size} passages`);
}
avis.forEach(a => console.log("Avis :", a)); err.forEach(x => console.log("ÉCHEC", x));
console.log(`Guide : ${nMots} mots, ${nCit} citations et ${nNombres} nombres comparés, ${err.length} échec(s).`);
process.exit(err.length ? 1 : 0);
