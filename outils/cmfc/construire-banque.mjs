// Construit cmfc/banque.json (la banque lue par la page /cmfc/) à partir du registre, des sources et des questions.
//   node outils/cmfc/construire-banque.mjs              écrit cmfc/banque.json
//   node outils/cmfc/construire-banque.mjs --verifier   vérifie seulement que cmfc/banque.json est à jour (code 1 sinon)
// Vérifier d'abord la banque elle-même : node outils/cmfc/verifier-banque.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ICI = path.dirname(new URL(import.meta.url).pathname);
const RACINE = path.resolve(ICI, "..", "..");
const SORTIE = path.join(RACINE, "cmfc", "banque.json");
const lireJSON = f => JSON.parse(fs.readFileSync(f, "utf8"));

// Domaine de chaque sujet (icône de la page). Un sujet absent de cette table arrête la construction.
const DOMAINES = { "029": "cardio", "045": "perinat", "049": "cardio", "068": "infect", "093": "mentale" };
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

const questions = [], sujets = [];
for (const f of fs.readdirSync(path.join(ICI, "questions")).filter(f => f.endsWith(".json")).sort()) {
  const d = lireJSON(path.join(ICI, "questions", f)), id = f.slice(0, 3);
  if (!DOMAINES[id]) throw new Error(`Domaine manquant pour le sujet ${id} (DOMAINES)`);
  if (!titreDe(Number(id))) throw new Error(`Sujet ${id} absent du registre`);
  sujets.push({ id, titre: titreDe(Number(id)), domaine: DOMAINES[id], questions: d.questions.length, ...(notes[id] ? { notes: notes[id] } : {}) });
  for (const q of d.questions) {
    for (const o of q.objectifs) if (!objectifs[o]) throw new Error(`${q.id} : objectif inconnu ${o}`);
    for (const s of q.sources) {
      const e = extraitVers.get(s.extrait);
      if (!e) throw new Error(`${q.id} : extrait inconnu ${s.extrait}`);
      extraits[s.extrait] = e;
      if (!sources[e.source]) {
        const src = toutesSources.get(e.source), liens = src.liens || {};
        const cle = ORDRE_LIENS.find(k => liens[k]) || Object.keys(liens)[0];
        sources[e.source] = { titre: src.titre_fr || src.titre, organisme: src.organisme, reference: src.reference, annee: src.annee, rang: src.rang,
          type: src.type, ...(src.source_regionale ? { regionale: true } : {}), statut: src.statut, lien: liens[cle] };
      }
    }
    questions.push({ id: q.id, sujet: id, format: q.format, enonce: q.enonce, choix: q.choix, bonnes: q.bonnes,
      ...(q.a_choisir ? { a_choisir: q.a_choisir } : {}), explication: q.explication, pourquoi_pas: q.pourquoi_pas || {},
      ...(q.perle ? { perle: q.perle } : {}), ...(q.nuance_qc ? { nuance_qc: q.nuance_qc } : {}),
      objectifs: q.objectifs, sources: q.sources, verifiee: q.statut.source_verifiee ? q.statut.source_verifiee.date : null,
      relue: q.statut.relue ? q.statut.relue.date || true : null });
  }
}

const objectifsCites = Object.fromEntries(Object.entries(objectifs).filter(([k]) => questions.some(q => q.objectifs.includes(k))));
const contenu = { attribution: "Les objectifs d'évaluation pour la certification en médecine de famille, 2e éd., Collège des médecins de famille du Canada, 2020. Texte reproduit à des fins éducatives.",
  total_sujets: sujetsOfficiels.length, sujets, objectifs: objectifsCites, sources, extraits, questions };
const corps = JSON.stringify(contenu);
const banque = JSON.stringify({ version: crypto.createHash("sha256").update(corps).digest("hex").slice(0, 12), ...contenu }) + "\n";

if (process.argv.includes("--verifier")) {
  const actuel = fs.existsSync(SORTIE) ? fs.readFileSync(SORTIE, "utf8") : "";
  if (actuel !== banque) { console.error("cmfc/banque.json n'est pas à jour : node outils/cmfc/construire-banque.mjs"); process.exit(1); }
  console.log("cmfc/banque.json est à jour.");
} else {
  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  fs.writeFileSync(SORTIE, banque);
  console.log(`cmfc/banque.json : ${questions.length} questions, ${sujets.length} sujets, ${Object.keys(sources).length} sources, ${Math.round(banque.length / 1024)} Ko`);
}
