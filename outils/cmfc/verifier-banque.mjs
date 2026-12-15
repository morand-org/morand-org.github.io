/* Vérification de la banque de questions CMFC (registre, sources, cas et questions).
     node outils/cmfc/verifier-banque.mjs           vérifie et affiche la couverture
   Aucune dépendance. Le texte des citations a déjà été vérifié contre les documents téléchargés
   au moment de construire sources/sources.json ; ce script vérifie la cohérence entre les fichiers
   et les règles des Lignes directrices pour la rédaction des SAMP du CMFC (2026) :
   - un cas : une vignette de 300 mots au plus, de deux à cinq questions, de cinq à dix réponses ;
   - QCM : quatre ou cinq choix, une seule bonne réponse, « Choisissez-en UN(E). » ;
   - menu : de deux à cinq bonnes réponses, au moins deux distracteurs par bonne réponse,
     le nombre demandé écrit dans la question (« Choisissez-en TROIS. ») ;
   - question formulée de façon positive, choix sans descripteur absolu ni vague,
     bonne réponse ni nettement plus longue ni nettement plus courte que les autres. */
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

// Plan directeur des SAMP (CMFC, 2026) : phases de la rencontre clinique et milieux de soins.
const PHASES = ["anamnese", "diagnostic", "prise_en_charge", "prevention"];
const MILIEUX = ["bureau", "hopital", "urgence", "domicile"];
const NOMBRES = { 2: "DEUX", 3: "TROIS", 4: "QUATRE", 5: "CINQ" };
// Descripteurs absolus ou vagues interdits dans les choix ; « tous les 3 mois » (une fréquence) reste permis.
const ABSOLU = /(?<![\p{L}])(toujours|jamais|aucun|aucune|complètement|rarement|souvent|(?:tous|toutes)(?!\s+les\s+(?:\d|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze|quinze|jours|semaines|mois|ans|heures)))(?![\p{L}])/iu;
// Question formulée par la négative (dans la phrase interrogative seulement : la mise en situation peut décrire un signe absent).
const NEGATIF = /(?<![\p{L}])(sauf|excepté|à l['’]exception|n['’]est pas|ne sont pas|ne doit pas|ne faut pas|n['’]est jamais)(?![\p{L}])/iu;
const longueurMoyenne = l => l.reduce((a, c) => a + c.length, 0) / l.length;
const ecartAcceptable = (bonne, autres) => Math.abs(bonne - autres) <= Math.max(14, 0.3 * autres);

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

// Une question
const couvertParQuestion = new Set();
const idsQuestions = new Set();
let nbQuestions = 0, nbRelues = 0, nbQcm = 0, bonneLaPlusLongue = 0, bonneLaPlusCourte = 0;
const compteMilieux = Object.fromEntries(MILIEUX.map(m => [m, 0])), comptePhases = Object.fromEntries(PHASES.map(p => [p, 0]));

function verifierQuestion(n, x, rang, pref) {
  nbQuestions++;
  verifier(`${n} : identifiant unique`, !idsQuestions.has(x.id)); idsQuestions.add(x.id);
  verifier(`${n} : identifiant Q-${pref}-NNN`, new RegExp(`^Q-${pref}-\\d{3}$`).test(x.id));
  verifier(`${n} : format qcm ou menu`, x.format === "qcm" || x.format === "menu", x.format);
  verifier(`${n} : phase du plan directeur`, PHASES.includes(x.phase), x.phase);
  if (PHASES.includes(x.phase)) comptePhases[x.phase]++;
  verifier(`${n} : énoncé`, typeof x.enonce === "string" && x.enonce.length > 20);
  verifier(`${n} : au moins un objectif`, Array.isArray(x.objectifs) && x.objectifs.length > 0);
  for (const o of x.objectifs || []) {
    verifier(`${n} : objectif ${o} au registre`, objectifs.has(o));
    verifier(`${n} : objectif ${o} du même sujet`, objectifs.get(o) === rang);
    couvertParQuestion.add(o);
  }
  const choix = x.choix || [], nc = choix.length, bonnes = x.bonnes || [];
  verifier(`${n} : choix sans doublon`, new Set(choix).size === nc);
  verifier(`${n} : bonnes réponses valides`, bonnes.length > 0 && bonnes.every(i => Number.isInteger(i) && i >= 0 && i < nc) && new Set(bonnes).size === bonnes.length, bonnes);
  // La phrase interrogative et la consigne
  const enonce = x.enonce || "", question = (enonce.match(/[^.?!]*\?/g) || []).pop() || "";
  verifier(`${n} : l'énoncé pose une question`, question.length > 0);
  verifier(`${n} : question formulée de façon positive`, !NEGATIF.test(question), (question.match(NEGATIF) || [])[0]);
  if (x.format === "qcm") {
    nbQcm++;
    verifier(`${n} : QCM de 4 ou 5 choix`, nc >= 4 && nc <= 5, nc);
    verifier(`${n} : QCM à une seule bonne réponse`, bonnes.length === 1, bonnes);
    verifier(`${n} : QCM sans « a_choisir »`, x.a_choisir === undefined);
    verifier(`${n} : consigne « Choisissez-en UN. » ou « UNE. »`, /\?\s+Choisissez-en UNE?\.$/.test(enonce), enonce.slice(-40));
    const L = choix.map(c => c.length), b = L[bonnes[0]], autres = L.filter((_, i) => i !== bonnes[0]);
    verifier(`${n} : bonne réponse de longueur semblable aux autres`, ecartAcceptable(b, longueurMoyenne(choix.filter((_, i) => i !== bonnes[0]))), { bonne: b, autres });
    if (b > Math.max(...autres)) bonneLaPlusLongue++;
    if (b < Math.min(...autres)) bonneLaPlusCourte++;
  } else {
    verifier(`${n} : menu de deux à cinq bonnes réponses`, bonnes.length >= 2 && bonnes.length <= 5, bonnes.length);
    verifier(`${n} : « a_choisir » égal au nombre de bonnes réponses`, x.a_choisir === bonnes.length, [x.a_choisir, bonnes.length]);
    verifier(`${n} : au moins deux distracteurs par bonne réponse`, nc - bonnes.length >= 2 * bonnes.length, `${nc - bonnes.length} distracteurs pour ${bonnes.length}`);
    verifier(`${n} : consigne « Choisissez-en ${NOMBRES[x.a_choisir]}. »`, enonce.endsWith(`? Choisissez-en ${NOMBRES[x.a_choisir]}.`), enonce.slice(-40));
    const lb = longueurMoyenne(bonnes.map(i => choix[i])), la = longueurMoyenne(choix.filter((_, i) => !bonnes.includes(i)));
    verifier(`${n} : bonnes réponses de longueur semblable aux distracteurs`, ecartAcceptable(lb, la), { bonnes: Math.round(lb), distracteurs: Math.round(la) });
  }
  choix.forEach((c, i) => {
    verifier(`${n} : choix ${i} sans descripteur absolu ni vague`, !ABSOLU.test(c), (c.match(ABSOLU) || [])[0] + " | " + c);
    verifier(`${n} : choix ${i} sans point final (choix homogènes)`, !/\.$/.test(c), c);
  });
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

// Cas
const idsCas = new Set();
let nbCas = 0;
for (const f of jsonDe("questions")) {
  const d = lire(`questions/${f}`);
  const rang = d.sujet.rang, pref = String(rang).padStart(3, "0");
  verifier(`questions/${f} : le sujet existe dans le registre`, parSujet.has(rang), rang);
  verifier(`questions/${f} : le nom du fichier commence par le rang`, f.startsWith(pref + "-"));
  verifier(`questions/${f} : au moins un cas`, Array.isArray(d.cas) && d.cas.length > 0);
  verifier(`questions/${f} : aucune question hors des cas`, d.questions === undefined);
  for (const c of d.cas || []) {
    const n = `questions/${f} : ${c.id}`;
    nbCas++;
    verifier(`${n} : identifiant unique`, !idsCas.has(c.id)); idsCas.add(c.id);
    verifier(`${n} : identifiant C-${pref}-NN`, new RegExp(`^C-${pref}-\\d{2}$`).test(c.id));
    verifier(`${n} : milieu de soins du plan directeur`, MILIEUX.includes(c.milieu), c.milieu);
    if (MILIEUX.includes(c.milieu)) compteMilieux[c.milieu]++;
    const mots = (c.vignette || "").split(/\s+/).filter(Boolean).length;
    verifier(`${n} : vignette de 300 mots au plus`, mots >= 15 && mots <= 300, mots);
    verifier(`${n} : vignette sans tiret cadratin ni double espace`, !CADRATIN.test(c.vignette || "") && !/ {2}/.test(c.vignette || ""));
    const qs = c.questions || [];
    verifier(`${n} : de deux à cinq questions`, qs.length >= 2 && qs.length <= 5, qs.length);
    const reponses = qs.reduce((a, q) => a + (q.format === "menu" ? q.a_choisir || 0 : 1), 0);
    verifier(`${n} : de cinq à dix réponses`, reponses >= 5 && reponses <= 10, reponses);
    for (const x of qs) verifierQuestion(`${n} : ${x.id}`, x, rang, pref);
  }
}
// Indice de longueur dans l'ensemble de la banque : la bonne réponse ne doit pas être, le plus souvent, la plus longue (ou la plus courte).
verifier("banque : bonne réponse la plus longue dans au plus 35 % des QCM", bonneLaPlusLongue <= 0.35 * nbQcm, `${bonneLaPlusLongue} / ${nbQcm}`);
verifier("banque : bonne réponse la plus courte dans au plus 35 % des QCM", bonneLaPlusCourte <= 0.35 * nbQcm, `${bonneLaPlusCourte} / ${nbQcm}`);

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
const pct = (n, t) => `${t ? Math.round(n / t * 100) : 0} %`;
console.log(`Milieux (plan : bureau 55, hôpital 15, urgence 15, domicile 15) : ${MILIEUX.map(m => `${m} ${pct(compteMilieux[m], nbCas)}`).join(", ")}`);
console.log(`Phases (plan : anamnèse 20, diagnostic 35, prise en charge 30, prévention 15) : ${PHASES.map(p => `${p} ${pct(comptePhases[p], nbQuestions)}`).join(", ")}`);
console.log(`Bonne réponse la plus longue : ${bonneLaPlusLongue} / ${nbQcm} QCM ; la plus courte : ${bonneLaPlusCourte} / ${nbQcm}.`);
console.log(`${nbCas} cas, ${nbQuestions} questions (${nbRelues} relues), ${extraits.size} extraits vérifiés, ${aVerifier.size} sources à vérifier.`);
console.log(`${reussis} vérifications réussies, ${echecs} échec(s).`);
process.exit(echecs ? 1 : 0);
