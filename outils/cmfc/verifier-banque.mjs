/* Vérification de la banque de questions CMFC (registre, sources, questions).
     node outils/cmfc/verifier-banque.mjs           vérifie et affiche la couverture
   Aucune dépendance. Le texte des citations a déjà été vérifié contre les documents téléchargés
   au moment de construire sources/sources.json ; ce script vérifie la cohérence entre les fichiers. */
import fs from "node:fs";
import path from "node:path";

const DOSSIER = path.dirname(new URL(import.meta.url).pathname);
const lire = f => JSON.parse(fs.readFileSync(path.join(DOSSIER, f), "utf8"));
const jsonDe = d => fs.readdirSync(path.join(DOSSIER, d)).filter(f => f.endsWith(".json")).sort();

let reussis = 0, echecs = 0;
function verifier(nom, condition, detail) {
  if (condition) reussis++;
  else { echecs++; console.error(`ÉCHEC : ${nom}${detail !== undefined ? ` (${typeof detail === "string" ? detail : JSON.stringify(detail)})` : ""}`); }
}
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CADRATIN = /—/;

// Registre : objectifs officiels par sujet
const objectifs = new Map(); // id -> rang du sujet
const parSujet = new Map();  // rang -> { titre, ids }
for (const f of jsonDe("registre").filter(f => f !== "sujets.json")) {
  const r = lire(`registre/${f}`);
  const rang = r.sujet.rang;
  verifier(`registre/${f} : le nom du fichier commence par le rang`, f.startsWith(String(rang).padStart(3, "0") + "-"), rang);
  const ids = [];
  for (const o of r.objectifs) {
    verifier(`registre/${f} : identifiant unique ${o.id}`, !objectifs.has(o.id));
    verifier(`registre/${f} : ${o.id} suit le rang du sujet`, o.id.startsWith(`KE-${String(rang).padStart(3, "0")}-`));
    objectifs.set(o.id, rang); ids.push(o.id);
  }
  parSujet.set(rang, { titre: r.sujet.titre, ids });
}

// Sources : extraits vérifiés
const S = lire("sources/sources.json");
const extraits = new Map(); // id -> { source, objectifs }
const aVerifier = new Set((S.a_verifier || []).map(a => a.id));
for (const src of S.sources) {
  verifier(`sources : ${src.id} n'est pas à la fois vérifiée et à vérifier`, !aVerifier.has(src.id));
  verifier(`sources : ${src.id} a un titre, un organisme et un lien`, src.titre && src.organisme && Object.values(src.liens || {}).some(u => /^https:\/\//.test(u)));
  verifier(`sources : ${src.id} a un rang de 1 à 6`, Number.isInteger(src.rang) && src.rang >= 1 && src.rang <= 6, src.rang);
  verifier(`sources : ${src.id} a une date de vérification`, DATE.test(src.verification?.date || ""), src.verification);
  for (const e of src.extraits) {
    verifier(`sources : identifiant unique ${e.id}`, !extraits.has(e.id));
    verifier(`sources : ${e.id} a au moins une citation`, Array.isArray(e.citation) && e.citation.length > 0);
    for (const o of e.objectifs) verifier(`sources : ${e.id} renvoie à un objectif du registre (${o})`, objectifs.has(o));
    verifier(`sources : ${e.id} sans tiret cadratin hors citation`, !CADRATIN.test(e.lieu + (e.note || "")));
    extraits.set(e.id, { source: src.id, objectifs: e.objectifs });
  }
}

// Questions
const couvertParQuestion = new Set();
const idsQuestions = new Set();
let nbQuestions = 0, nbRelues = 0;
for (const f of jsonDe("questions")) {
  const q = lire(`questions/${f}`);
  const rang = q.sujet.rang, pref = String(rang).padStart(3, "0");
  verifier(`questions/${f} : le sujet existe dans le registre`, parSujet.has(rang), rang);
  verifier(`questions/${f} : le nom du fichier commence par le rang`, f.startsWith(pref + "-"));
  for (const x of q.questions) {
    const n = `questions/${f} : ${x.id}`;
    nbQuestions++;
    verifier(`${n} : identifiant unique`, !idsQuestions.has(x.id)); idsQuestions.add(x.id);
    verifier(`${n} : identifiant suit le rang du sujet`, x.id.startsWith(`Q-${pref}-`));
    verifier(`${n} : format qcm ou menu`, x.format === "qcm" || x.format === "menu", x.format);
    verifier(`${n} : énoncé`, typeof x.enonce === "string" && x.enonce.length > 20);
    verifier(`${n} : au moins un objectif`, Array.isArray(x.objectifs) && x.objectifs.length > 0);
    for (const o of x.objectifs || []) {
      verifier(`${n} : objectif ${o} au registre`, objectifs.has(o));
      verifier(`${n} : objectif ${o} du même sujet`, objectifs.get(o) === rang);
      couvertParQuestion.add(o);
    }
    const nc = (x.choix || []).length;
    verifier(`${n} : choix sans doublon`, new Set(x.choix).size === nc);
    const bonnes = x.bonnes || [];
    verifier(`${n} : bonnes réponses valides`, bonnes.length > 0 && bonnes.every(i => Number.isInteger(i) && i >= 0 && i < nc) && new Set(bonnes).size === bonnes.length, bonnes);
    if (x.format === "qcm") {
      verifier(`${n} : QCM de 4 ou 5 choix`, nc >= 4 && nc <= 5, nc);
      verifier(`${n} : QCM à une seule bonne réponse`, bonnes.length === 1, bonnes);
      verifier(`${n} : QCM sans « a_choisir »`, x.a_choisir === undefined);
    } else {
      verifier(`${n} : menu à au moins 6 choix`, nc >= 6, nc);
      verifier(`${n} : « a_choisir » égal au nombre de bonnes réponses`, x.a_choisir === bonnes.length, [x.a_choisir, bonnes.length]);
      verifier(`${n} : le menu garde des distracteurs`, nc - bonnes.length >= 2, nc - bonnes.length);
    }
    const pp = x.pourquoi_pas || {};
    for (const k of Object.keys(pp)) {
      const i = Number(k);
      verifier(`${n} : « pourquoi_pas » ${k} est un choix`, Number.isInteger(i) && i >= 0 && i < nc);
      verifier(`${n} : « pourquoi_pas » ${k} n'est pas une bonne réponse`, !bonnes.includes(i));
    }
    for (let i = 0; i < nc; i++) if (!bonnes.includes(i))
      verifier(`${n} : le choix ${i} (faux) est expliqué`, typeof pp[i] === "string" && pp[i].length > 0);
    verifier(`${n} : explication`, typeof x.explication === "string" && x.explication.length > 40);
    const srcs = x.sources || [];
    verifier(`${n} : au moins une source principale`, srcs.some(s => s.role === "principale"));
    for (const s of srcs) {
      verifier(`${n} : extrait ${s.extrait} dans sources.json`, extraits.has(s.extrait));
      verifier(`${n} : rôle de ${s.extrait}`, s.role === "principale" || s.role === "complementaire", s.role);
    }
    const objPrincipaux = new Set(srcs.filter(s => s.role === "principale").flatMap(s => extraits.get(s.extrait)?.objectifs || []));
    verifier(`${n} : une source principale porte sur un objectif de la question`, (x.objectifs || []).some(o => objPrincipaux.has(o)));
    const st = x.statut || {};
    verifier(`${n} : source vérifiée datée et signée`, DATE.test(st.source_verifiee?.date || "") && !!st.source_verifiee?.par, st.source_verifiee);
    verifier(`${n} : relecture nulle ou datée et signée`, st.relue === null || (DATE.test(st.relue?.date || "") && !!st.relue?.par), st.relue);
    if (st.relue) nbRelues++;
    const texte = JSON.stringify([x.enonce, x.choix, x.explication, x.pourquoi_pas, x.perle, x.nuance_qc]);
    verifier(`${n} : sans tiret cadratin`, !CADRATIN.test(texte));
    verifier(`${n} : sans double espace`, !/ {2}/.test(texte));
  }
}

// Couverture (information, pas un échec)
const couvertParSource = new Set([...extraits.values()].flatMap(e => e.objectifs));
console.log("Couverture des objectifs officiels :");
for (const [rang, { titre, ids }] of [...parSujet].sort((a, b) => a[0] - b[0])) {
  const sansSource = ids.filter(o => !couvertParSource.has(o));
  const sansQuestion = ids.filter(o => !couvertParQuestion.has(o));
  console.log(`  ${String(rang).padStart(3, "0")} ${titre} : ${ids.length - sansSource.length}/${ids.length} avec source, ${ids.length - sansQuestion.length}/${ids.length} avec question`
    + (sansSource.length ? `\n      sans source : ${sansSource.join(", ")}` : "")
    + (sansQuestion.length && sansQuestion.length < ids.length ? `\n      sans question : ${sansQuestion.join(", ")}` : ""));
}
console.log(`${nbQuestions} questions (${nbRelues} relues), ${extraits.size} extraits vérifiés, ${aVerifier.size} sources à vérifier.`);
console.log(`${reussis} vérifications réussies, ${echecs} échec(s).`);
process.exit(echecs ? 1 : 0);
