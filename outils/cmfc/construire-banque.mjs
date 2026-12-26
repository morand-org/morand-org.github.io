// Construit cmfc/banque/ (la banque lue par les pages /cmfc/ : index.json et un fichier par sujet) à partir du registre, des sources et des questions.
//   node outils/cmfc/construire-banque.mjs              écrit cmfc/banque/
//   node outils/cmfc/construire-banque.mjs --verifier   vérifie seulement que cmfc/banque/ est à jour (code 1 sinon)
// Vérifier d'abord la banque elle-même : node outils/cmfc/verifier-banque.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { empreinte } from "./empreinte.mjs";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const RACINE = path.resolve(ICI, "..", "..");
const SORTIE = path.join(RACINE, "cmfc", "banque");
const lireJSON = f => JSON.parse(fs.readFileSync(f, "utf8"));

// Domaine de chaque sujet (icône de la page). Un sujet absent de cette table arrête la construction.
const DOMAINES = { "009": "respi", "011": "cardio", "042": "cardio", "059": "cardio", "064": "respi", "018": "neuro", "019": "mentale", "023": "endo", "029": "cardio", "045": "perinat", "049": "cardio", "068": "infect", "077": "geriatrie", "090": "palliatif", "093": "mentale",
  "033": "pediatrie", "041": "respi", "043": "infect", "070": "pediatrie", "089": "pediatrie",
  "004": "infect", "054": "respi", "055": "infect", "056": "infect", "080": "respi",
  "013": "prevention", "038": "prevention", "065": "femme", "014": "femme", "057": "femme", "069": "femme", "086": "femme", "102": "femme", "073": "msk", "083": "homme",
  "003": "sang", "047": "foie", "048": "cardio", "060": "rein", "095": "endo",
  "005": "mentale", "012": "neuro", "028": "msk", "058": "mentale", "101": "mentale",
  "021": "foie", "024": "foie", "026": "foie", "030": "foie", "085": "foie",
  "001": "neuro", "015": "neuro", "037": "neuro", "075": "neuro", "078": "neuro",
  "002": "respi", "020": "infect", "034": "respi", "035": "infect", "072": "neuro", "074": "respi", "008": "msk", "027": "msk", "044": "msk", "061": "msk", "062": "msk", "097": "msk",
  "010": "prevention", "079": "endo", "040": "mentale", "071": "endo", "046": "prevention", "063": "geriatrie", "081": "geriatrie",
  "031": "rein", "032": "prevention", "036": "respi", "053": "infect", "084": "cardio", "094": "sang", "096": "respi",
  "051": "infect", "067": "infect", "050": "prevention", "007": "mentale", "052": "msk", "025": "neuro",
  "017": "mentale", "087": "mentale", "091": "mentale", "092": "mentale", "098": "mentale", "099": "mentale", "100": "mentale", "082": "femme", "088": "homme", "103": "mentale", "104": "mentale", "105": "mentale", "006": "pediatrie", "016": "mentale", "022": "mentale", "039": "geriatrie", "066": "palliatif", "076": "mentale" };
const ORDRE_LIENS = ["fr", "texte_integral", "article", "pdf"];

const sujetsOfficiels = lireJSON(path.join(ICI, "registre", "sujets.json")).sujets;
const titreDe = rang => (sujetsOfficiels.find(s => s.rang === rang) || {}).titre;
const pages = lireJSON(path.join(ICI, "sources", "sources.json"));

// Objectifs : texte exact du CMFC (élément, puis sous-élément s'il y en a un).
const objectifs = {}, notes = {};
for (const f of fs.readdirSync(path.join(ICI, "registre")).filter(f => /^\d{3}-.+\.json$/.test(f)).sort()) {
  const r = lireJSON(path.join(ICI, "registre", f)), id = f.slice(0, 3);
  if ((r.notes_officielles || []).length) notes[id] = r.notes_officielles;
  for (const o of r.objectifs) {
    objectifs[o.id] = { element: o.texte_element, ...(o.texte_sous_element ? { sous: o.texte_sous_element } : {}),
      phases: (o.phases || []).map(p => p.libelle), habiletes: (o.habiletes || []).map(h => h.libelle) };
  }
}

// Sources et extraits (seulement ceux qu'une question cite).
const sources = {}, extraits = {};
const toutesSources = new Map(pages.sources.map(s => [s.id, s]));
const extraitVers = new Map();
for (const s of pages.sources) for (const e of s.extraits) extraitVers.set(e.id, { source: s.id, lieu: e.lieu, citation: e.citation });

// Plan directeur des SAMP du CMFC (juin 2026) : milieux de soins et phases de la rencontre clinique, avec leur poids.
const MILIEUX = { bureau: { nom: "Bureau ou clinique", poids: 55 }, hopital: { nom: "Hôpital", poids: 15 },
  urgence: { nom: "Urgence", poids: 15 }, domicile: { nom: "Domicile ou soins de longue durée", poids: 15 } };
const PHASES = { anamnese: { nom: "Anamnèse et examen", poids: 20 }, diagnostic: { nom: "Diagnostic et investigation", poids: 35 },
  prise_en_charge: { nom: "Prise en charge et suivi", poids: 30 }, prevention: { nom: "Prévention et promotion", poids: 15 } };

// Chaque fichier de questions contient des cas (vignette suivie de 2 à 5 questions).
// Ce qu'un énoncé apprend de nouveau sur le cas (tout sauf la question finale et la consigne) : la page le rappelle sous la vignette
// aux questions suivantes du cas, surtout quand une question revient seule en révision.
const infoDe = enonce => {
  const phrases = enonce.replace(/\s*Choisissez-en [A-ZÉ]+\.\s*$/u, "").split(/(?<=[.?!])\s+(?=[A-ZÀ-ÖØ-Þ])/u);
  if (!/\?$/.test(phrases[phrases.length - 1])) throw new Error(`Énoncé sans question finale : ${enonce}`);
  return phrases.slice(0, -1).join(" ");
};
const questions = [], sujets = [], cas = {}, eclair = [];
// Sources et extraits cités par une question (cas ou éclair) : seuls ceux-là vont dans la banque.
function citer(q) {
  for (const s of q.sources) {
    const e = extraitVers.get(s.extrait);
    if (!e) throw new Error(`${q.id} : extrait inconnu ${s.extrait}`);
    extraits[s.extrait] = e;
    if (!sources[e.source]) {
      const src = toutesSources.get(e.source), liens = src.liens || {};
      const cle = ORDRE_LIENS.find(k => liens[k]) || Object.keys(liens)[0];
      sources[e.source] = { titre: src.titre_fr || src.titre, organisme: src.organisme, reference: src.reference, annee: src.annee, rang: src.rang,
        type: src.type, ...(src.source_regionale ? { regionale: true } : {}), statut: src.statut, lien: liens[cle], ...(src.verification?.date ? { verif: src.verification.date } : {}) };
    }
  }
}
for (const f of fs.readdirSync(path.join(ICI, "questions")).filter(f => f.endsWith(".json")).sort()) {
  const d = lireJSON(path.join(ICI, "questions", f)), id = f.slice(0, 3);
  if (!DOMAINES[id]) throw new Error(`Domaine manquant pour le sujet ${id} (DOMAINES)`);
  if (!titreDe(Number(id))) throw new Error(`Sujet ${id} absent du registre`);
  if (!Array.isArray(d.cas)) throw new Error(`${f} : la banque est en cas (clé « cas »)`);
  const qs = d.cas.flatMap(c => c.questions.map(q => ({ ...q, cas: c.id })));
  sujets.push({ id, titre: titreDe(Number(id)), domaine: DOMAINES[id], cas: d.cas.length, questions: qs.length, ...(notes[id] ? { notes: notes[id] } : {}) });
  for (const c of d.cas) {
    if (!MILIEUX[c.milieu]) throw new Error(`${c.id} : milieu inconnu ${c.milieu}`);
    cas[c.id] = { sujet: id, milieu: c.milieu, vignette: c.vignette, questions: c.questions.map(q => q.id) };
  }
  for (const q of qs) {
    if (!PHASES[q.phase]) throw new Error(`${q.id} : phase inconnue ${q.phase}`);
    for (const o of q.objectifs) if (!objectifs[o]) throw new Error(`${q.id} : objectif inconnu ${o}`);
    citer(q);
    const info = infoDe(q.enonce);
    questions.push({ id: q.id, sujet: id, cas: q.cas, phase: q.phase, format: q.format, enonce: q.enonce, ...(info ? { info } : {}), choix: q.choix, bonnes: q.bonnes,
      ...(q.a_choisir ? { a_choisir: q.a_choisir } : {}), explication: q.explication, pourquoi_pas: q.pourquoi_pas || {},
      ...(q.perle ? { perle: q.perle } : {}), ...(q.nuance_qc ? { nuance_qc: q.nuance_qc } : {}),
      objectifs: q.objectifs, sources: q.sources, verifiee: q.statut.source_verifiee ? q.statut.source_verifiee.date : null,
      relue: q.statut.relue ? q.statut.relue.date || true : null });
  }
}

// Questions éclair (eclair/NNN-sujet.json) : une phrase, quatre choix courts, une correction brève. Un sujet peut n'avoir que des questions éclair.
const dossierEclair = path.join(ICI, "eclair");
for (const f of fs.existsSync(dossierEclair) ? fs.readdirSync(dossierEclair).filter(f => f.endsWith(".json")).sort() : []) {
  const d = lireJSON(path.join(dossierEclair, f)), id = f.slice(0, 3);
  if (!DOMAINES[id]) throw new Error(`Domaine manquant pour le sujet ${id} (DOMAINES)`);
  if (!titreDe(Number(id))) throw new Error(`Sujet ${id} absent du registre`);
  let s = sujets.find(x => x.id === id);
  if (!s) { s = { id, titre: titreDe(Number(id)), domaine: DOMAINES[id], cas: 0, questions: 0, ...(notes[id] ? { notes: notes[id] } : {}) }; sujets.push(s); }
  s.eclair = d.questions.length;
  for (const q of d.questions) {
    if (!PHASES[q.phase]) throw new Error(`${q.id} : phase inconnue ${q.phase}`);
    for (const o of q.objectifs) if (!objectifs[o]) throw new Error(`${q.id} : objectif inconnu ${o}`);
    citer(q);
    eclair.push({ id: q.id, sujet: id, phase: q.phase, format: "eclair", enonce: q.enonce, choix: q.choix, bonnes: q.bonnes, explication: q.explication,
      ...(q.nuance_qc ? { nuance_qc: q.nuance_qc } : {}), objectifs: q.objectifs, sources: q.sources,
      verifiee: q.statut.source_verifiee ? q.statut.source_verifiee.date : null, relue: q.statut.relue ? q.statut.relue.date || true : null });
  }
}
sujets.sort((a, b) => a.titre.localeCompare(b.titre, "fr"));

// Un index léger (accueil, statistiques, tirage) et un fichier par sujet, chargé seulement quand on en a besoin (audit du 25 déc. 2026).
const LEGERS = ["id", "sujet", "cas", "phase", "format", "a_choisir", "relue"];
const leger = q => Object.fromEntries(LEGERS.filter(k => q[k] !== undefined).map(k => [k, q[k]]));
const lourd = q => Object.fromEntries(Object.entries(q).filter(([k]) => k === "id" || !LEGERS.includes(k)));
const garder = (o, cles) => Object.fromEntries([...new Set(cles)].map(k => [k, o[k]]));
const parties = Object.fromEntries(sujets.map(s => {
  const qs = [...questions, ...eclair].filter(q => q.sujet === s.id), ex = garder(extraits, qs.flatMap(q => q.sources.map(x => x.extrait)));
  return [s.id, { cas: Object.fromEntries(Object.entries(cas).filter(([, c]) => c.sujet === s.id).map(([k, c]) => [k, c.vignette])), questions: qs.map(q => ({ ...lourd(q), empreinte: empreinte(q, q.cas ? cas[q.cas].vignette : "") })),
    objectifs: garder(objectifs, qs.flatMap(q => q.objectifs)), sources: garder(sources, Object.values(ex).map(e => e.source)), extraits: ex }];
}));
const index = { attribution: "Les objectifs d'évaluation pour la certification en médecine de famille, 2e éd., Collège des médecins de famille du Canada, 2020. Texte reproduit à des fins éducatives.",
  total_sujets: sujetsOfficiels.length, milieux: MILIEUX, phases: PHASES, sujets,
  cas: Object.fromEntries(Object.entries(cas).map(([k, { vignette, ...c }]) => [k, c])), questions: questions.map(leger), eclair: eclair.map(leger) };
const version = crypto.createHash("sha256").update(JSON.stringify([index, parties])).digest("hex").slice(0, 12);
const fichiers = { "index.json": { version, ...index }, ...Object.fromEntries(Object.entries(parties).map(([k, v]) => [`${k}.json`, v])) };

const lu = f => { try { return fs.readFileSync(path.join(SORTIE, f), "utf8"); } catch (e) { return ""; } };
const presents = fs.existsSync(SORTIE) ? fs.readdirSync(SORTIE).filter(f => f.endsWith(".json")) : [], enTrop = presents.filter(f => !fichiers[f]);
const ecrits = Object.entries(fichiers).map(([f, v]) => [f, JSON.stringify(v) + "\n"]), change = ecrits.filter(([f, t]) => lu(f) !== t);
if (process.argv.includes("--verifier")) {
  if (change.length || enTrop.length) { console.error("cmfc/banque/ n'est pas à jour : node outils/cmfc/construire-banque.mjs"); process.exit(1); }
  console.log("cmfc/banque/ est à jour.");
} else {
  fs.mkdirSync(SORTIE, { recursive: true });
  for (const [f, t] of change) fs.writeFileSync(path.join(SORTIE, f), t);
  for (const f of enTrop) fs.unlinkSync(path.join(SORTIE, f));
  const ko = t => Math.round(Buffer.byteLength(t) / 1024);
  console.log(`cmfc/banque/ : ${Object.keys(cas).length} cas, ${questions.length} questions, ${eclair.length} questions éclair, ${sujets.length} sujets, ${Object.keys(sources).length} sources ; index ${ko(ecrits[0][1])} Ko, sujets ${ko(ecrits.slice(1).map(x => x[1]).join(""))} Ko ; ${change.length} fichier(s) écrit(s)`);
}
