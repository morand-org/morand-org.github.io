// Construit le guide de lecture CMFC : cmfc/guide/index.html, cmfc/guide/<sujet>/index.html, cmfc/guide/renvois.json (question vers section)
// et cmfc/guide/recherche.json (texte des sections, chargé à la première recherche).
//   node outils/cmfc/guide/construire-guide.mjs              écrit les pages
//   node outils/cmfc/guide/construire-guide.mjs --verifier   vérifie seulement qu'elles sont à jour (code 1 sinon)
import fs from "node:fs";
import path from "node:path";
import { RACINE, SUJETS, idDe, slugDe, lire, textes, resoudre, objectifs, sources, sujetsEcrits, texteDe, lireJSON } from "./format.mjs";
import { lireBanque } from "../lire-banque.mjs";
import { AUDIO, empreinteTexte } from "./audio.mjs";
const verifier = process.argv.includes("--verifier"), SORTIE = path.join(RACINE, "cmfc", "guide");
const O = objectifs(), { S, E } = sources(), ecrits = sujetsEcrits(), erreurs = [];
const G = new Map(ecrits.map(id => [id, lire(id, texteDe(id), erreurs)]));
if (erreurs.length) { console.error(erreurs.join("\n")); process.exit(1); }
const info = SUJETS.map(s => ({ id: idDe(s.rang), rang: s.rang, titre: s.titre, slug: slugDe(s.titre), ecrit: G.has(idDe(s.rang)) }));
if (new Set(info.map(x => x.slug)).size !== info.length) throw new Error("Deux sujets ont la même adresse");
const I = new Map(info.map(x => [x.id, x]));
const h = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const typo = t => t.replace(/\b(p\.) (ex\.)/g, "$1\u00a0$2").replace(/ (?=[?!:;%»])/g, "\u00a0").replace(/« /g, "«\u00a0").replace(/(\d) (?=(?:mg|g|kg|mL|L|mmol|mm|cm|µg|mcg|ans|jours?|mois|semaines?|heures?|minutes?|h|unités|UI|°C|\d{3})(?![\p{L}\d]))/gu, "$1\u00a0");
const joindre = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " et " + l[l.length - 1];
const RANGS = { 1: "Recommandation canadienne officielle", 2: "Société médicale canadienne", 3: "Organisme national ou professionnel", 4: "Source provinciale ou d'établissement", 5: "Synthèse", 6: "Étude primaire" };
const lienDe = s => { const l = s.liens || {}, k = ["fr", "texte_integral", "article", "pdf"].find(x => l[x]) || Object.keys(l)[0]; return k ? l[k] : null; };
const MOIS_DE = j => DATE(j).replace(/^\S+ /, "");
const DATE = j => { const [a, m, d] = j.split("-").map(Number); return `${d === 1 ? "1er" : d} ${["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"][m - 1]} ${a}`; };
const ICONES = { retenir: "À retenir", piege: "Pièges fréquents", alarme: "Signaux d'alarme", quebec: "Au Québec" };
const mots = s => textes(s).reduce((n, x) => n + (x.t.match(/[\p{L}\d][\p{L}\d'’.,/-]*/gu) || []).length, 0);

// Objectifs du CMFC, énoncé officiel mot pour mot, regroupés par élément clé : [{ n, t, lettres, sous: [{ l, t, o }], o: [...] }]
const elements = l => { const m = new Map();
  for (const o of l) { const [, n, a] = o.id.match(/^KE-\d{3}-(\d+)([a-z]*)$/), k = Number(n); if (!m.has(k)) m.set(k, { n: k, t: o.texte_element, o: [], sous: [] }); const x = m.get(k); x.o.push(o); if (o.texte_sous_element) x.sous.push({ l: a, t: o.texte_sous_element, o }); }
  return [...m.values()]; };
// Les puces du document officiel, collées dans la phrase, deviennent une liste ; le texte reste mot pour mot.
const puces = t => { const [tete, ...l] = t.split(/•|(?<=[:;.)]) - /).map(y => y.trim()); return { tete, l: l.filter(Boolean) }; };
const listeOb = (l, fin = "") => `<ul>${l.map((t, k) => `<li><span class="gl-ob-l">•</span><span>${typo(h(t))}${k === l.length - 1 ? fin : ""}</span></li>`).join("")}</ul>`;
const enonce = (x, lien = () => "") => { const p = puces(x.t), fin = x.sous.length ? "" : lien(x.o);
  return `<p class="gl-ob-t">${typo(h(p.tete))}${p.l.length ? "" : fin}</p>${p.l.length ? listeOb(p.l, fin) : ""}${x.sous.length ? `<ul>${x.sous.map(y => { const q = puces(y.t), f = lien([y.o]); return `<li><span class="gl-ob-l">${y.l || "•"}</span>${q.l.length ? `<div>${typo(h(q.tete))}${listeOb(q.l, f)}</div>` : `<span>${typo(h(q.tete))}${f}</span>`}</li>`; }).join("")}</ul>` : ""}`; };
const minutes = s => Math.max(1, Math.round(mots(s) / 200));
const TETE = (titre, desc, css, js) => `<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self' https://*.firebaseio.com https://*.firebasedatabase.app https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; object-src 'none'; base-uri 'none'; form-action 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<title>${h(titre)} | Examen CMFC | Morand</title>
<meta name="description" content="${h(desc)}">
<meta name="theme-color" content="#faf8f2" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="preload" href="/morand/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/crds/crds.css">
<link rel="stylesheet" href="/locomoteur/locomoteur.css">
<link rel="stylesheet" href="/locomoteur/morandle/morandle.css">
<link rel="stylesheet" href="/capitales/capitales.css">
<link rel="stylesheet" href="/cmfc/cmfc.css">
<link rel="stylesheet" href="/cmfc/guide/guide.css">
<script src="/capitales/duel/config.js" defer></script>
<script src="/capitales/compte/compte.js" defer></script>
<script src="/cmfc/suivi.js" defer></script>
<script src="/cmfc/guide/guide.js" defer></script>${css}
</head>
<body class="cp-corps cm-corps gl-corps"${js}>
<header class="cr-tete">
  <a class="cr-marque" href="/">Morand</a>
  <nav class="cr-onglets" aria-label="Outils Morand">
    <a href="/wealth/">Wealth</a>
    <a href="/guides/">Guide</a>
    <a href="/map/">Map</a>
    <a href="/crds/">CRDS</a>
    <a href="/codes/">Codes</a>
    <a href="/locomoteur/">MSK</a>
  </nav>
</header>
`;
const AVIS = `<p class="gl-avis">Texte d'étude comparé à ses sources. Il ne remplace ni les lignes directrices ni le jugement clinique.</p>`;

/* Tableaux à deux colonnes, au téléphone : deux listes côte à côte restent en colonnes (gl-par) ;
   un en-tête qui porte le sens est répété sur chaque ligne (gl-eti). Les autres (« Conduite », « Indices ») se comprennent seuls. */
const LISTES = new Set(["À l'histoire|À l'examen", "Majeurs|Mineurs", "Prolonger|Cesser plus tôt", "Au lieu de|Dites plutôt", "En H|En T", "Cystite|Pyélonéphrite", "Humeur et pensée|Corps", "Symptômes et événements|Troubles associés", "Non modifiables|Modifiables", "Plutôt le cœur|Moins probable, sans l'exclure", "Plus à risque|Conséquences à chercher", "But vague|But précis", "Consensus canadien de 2020|Autres critères du module"]);
const ETIQUETTE = /( si|remonte à|éviter|fenêtre|par année|de plus .*|risque.*|qui|quand|délai|plus de|occasion|moment|période|seuil et sens|pronostic|non abusive|rythme|éviter ou demander un avis|change|perdre|penser à|penser d'abord à|y penser|examen|test|cible|contrôle)$/i;
const genreDeux = (a, b) => { const n = x => x.replace(/\*\*/g, "").replace(/’/g, "'").trim(); return LISTES.has(`${n(a)}|${n(b)}`) ? " gl-par" : ETIQUETTE.test(n(b)) ? " gl-eti" : ""; };

function page(id) {
  const s = G.get(id), t = I.get(id), refs = [], num = new Map(), passages = new Map();
  const note = cle => { const r = resoudre(cle, id, E, O); if (!r) throw new Error(`${id} : ${cle}`);
    const k = r.type === "objectif" ? "CMFC" : r.e.source; if (!num.has(k)) { num.set(k, refs.push(k)); passages.set(k, []); }
    const l = passages.get(k), x = r.type === "objectif" ? r.o : r.e; if (!l.includes(x)) l.push(x); return num.get(k); };
  const notes = c => { if (!c || !c.length) return ""; const n = [...new Set(c.map(note))].sort((a, b) => a - b); return `<sup class="gl-n">${n.map(x => `<a href="#s${x}">${x}</a>`).join(" ")}</sup>`; };
  const en = t0 => typo(h(t0)).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\{(\d{3})(?:#([a-z0-9-]*))?\|([^}]+)\}/g, (_, i, a, x) => {
    const d = I.get(i); if (!d) throw new Error(`${id} : lien vers le sujet ${i}`); if (a && G.has(i) && !G.get(i).sections.some(z => z.ancre === a)) throw new Error(`${id} : lien vers ${i}#${a}`);
    return d.ecrit && i !== id ? `<a href="/cmfc/guide/${d.slug}/${a ? "#" + a : ""}">${x}</a>` : x; });
  const tx = x => en(x.t) + notes(x.c);
  const bloc = b => {
    if (b.type === "h3") return `<h3>${en(b.t)}</h3>`;
    if (b.type === "p") return `<p>${tx(b)}</p>`;
    if (b.type === "liste") { const g = b.ord ? "ol" : "ul"; return `<${g}>${b.items.map(i => `<li>${tx(i)}${i.sous.length ? `<ul>${i.sous.map(j => `<li>${tx(j)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</${g}>`; }
    if (b.type === "table") { const [e, ...l] = b.lignes, n = e.length;
      return `<div class="gl-table" role="region" aria-label="${h(b.titre)}" tabindex="0"><table class="gl-c${n}${n === 2 ? genreDeux(e[0].t, e[1].t) : ""}"><caption>${en(b.titre)}${notes(b.c)}</caption><thead><tr>${e.map(x => `<th scope="col">${tx(x)}</th>`).join("")}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, k) => k ? `<td data-t="${h(e[k].t.replace(/\*\*/g, ""))}">${tx(x)}</td>` : `<th scope="row">${tx(x)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
    if (b.type === "boite") return `<aside class="gl-boite gl-${b.genre}"><p class="gl-boite-t">${ICONES[b.genre]}</p>${b.blocs.map(bloc).join("")}</aside>`;
    if (b.type === "algo") { let r = "", br = []; const fin = () => { if (br.length) r += `<ul class="gl-br">${br.join("")}</ul>`; br = []; };
      for (const x of b.blocs) { if (x.type === "branche") br.push(`<li><b>${en(x.rep)}</b><span>${tx(x)}</span></li>`); else { fin(); r += `<p class="gl-${x.type}">${tx(x)}</p>`; } }
      fin(); return `<figure class="gl-algo"><figcaption>${en(b.titre)}</figcaption>${r}</figure>`; }
    throw new Error(b.type);
  };
  const intro = s.blocs.map(bloc).join("\n"), corps = s.sections.map((x, k) => {
    const el = elements(x.objectifs.map(o => O.get(o)));
    return `<section class="gl-section" id="${x.ancre}" aria-labelledby="t-${x.ancre}">
<div class="gl-section-tete"><h2 id="t-${x.ancre}"><span class="gl-num">${k + 1}</span> ${en(x.titre)}</h2></div>
${el.length ? `<div class="gl-cible"><p class="gl-cible-t">${el.length > 1 ? `Objectifs ${joindre(el.map(y => y.n))}` : `Objectif ${el[0].n}`} du CMFC</p>${el.map(y => `<div class="gl-ob">${enonce(y)}</div>`).join("")}</div>` : `<p class="gl-hors">Complément utile en pratique, sans objectif précis du CMFC.</p>`}
${x.blocs.map(bloc).join("\n")}
<div class="gl-fin"><p class="gl-lu">${nq(id, k) ? `<a class="gl-ex" href="/cmfc/#section-${id}-${x.ancre}">${nq(id, k)} question${nq(id, k) > 1 ? "s" : ""} sur cette section</a>` : ""}<button type="button" class="gl-lu-b" data-lu="${x.ancre}" aria-pressed="false">Marquer comme lue</button></p></div>
</section>`; }).join("\n");
  const biblio = refs.map((k, i) => { const l = passages.get(k);
    if (k === "CMFC") return `<li id="s${i + 1}"><span class="gl-src-t">Objectifs d'évaluation de la compétence en médecine familiale, partie 3</span> <span class="gl-src-m">Collège des médecins de famille du Canada</span></li>`;
    const x = S.get(k), u = lienDe(x), inter = x.regionale === "international" || /international/i.test(x.type || "");
    return `<li id="s${i + 1}"><span class="gl-src-t">${u ? `<a href="${h(u)}" target="_blank" rel="noopener">${typo(h(x.titre))}</a>` : typo(h(x.titre))}</span> <span class="gl-src-m">${typo(h(`${x.organisme} · ${x.annee}${x.reference && !x.reference.includes(x.titre) ? " · " + x.reference : ""}`))}</span>${x.verification?.date ? `<span class="gl-src-m gl-src-verif"> · vérifiée en ${MOIS_DE(x.verification.date)}</span>` : ""}${inter ? ` <span class="gl-inter">International</span>` : ""}<details><summary>${l.length > 1 ? `Passages cités (${l.length})` : "Passage cité"} · ${RANGS[x.rang]}</summary>${l.map(e => `<p>${h(e.lieu)}</p>${e.citation.map(c => `<blockquote>«\u00a0${h(c)}\u00a0»</blockquote>`).join("")}`).join("")}</details></li>`; }).join("\n");
  const av = info[t.rang - 2], ap = info[t.rang], voisin = (x, sens) => x && x.ecrit ? `<a class="gl-${sens}" rel="${sens === "av" ? "prev" : "next"}" href="/cmfc/guide/${x.slug}/"><small>${sens === "av" ? "Sujet précédent" : "Sujet suivant"}</small>${x.rang}. ${h(x.titre)}</a>` : `<span></span>`;
  const obs = elements([...O.values()].filter(o => o.id.slice(3, 6) === id)), ou = l => { const z = s.sections.map((x, k) => [x, k]).filter(([x]) => l.some(o => x.objectifs.includes(o.id))); return z.length ? ` <span class="gl-ob-ou">${z.map(([x, k]) => `<a href="#${x.ancre}">Section ${k + 1}<span class="cache"> : ${en(x.titre)}</span></a>`).join(" ")}</span>` : ""; };
  const lib = (x, c) => [...new Set(x.o.flatMap(o => (o[c] || []).map(y => y.libelle)))].join(", ").replace(/, (.)/g, (_, c1) => ", " + c1.toLowerCase());
  const exige = `<section class="gl-examen" id="cibles-cmfc" aria-labelledby="cibles-cmfc-t"><h2 id="cibles-cmfc-t">Ce que l'examen évalue</h2><p class="gl-examen-aide">${obs.length > 1 ? `Les ${obs.length} objectifs` : "L'objectif"} du CMFC pour ce sujet, avec ${obs.length > 1 ? "leur" : "son"} énoncé officiel.</p><ol>${obs.map(x => `<li><span class="gl-num">${x.n}</span><div class="gl-ob">${enonce(x, ou)}<p class="gl-ob-p">${["phases", "habiletes"].map(c => [c, lib(x, c)]).filter(([, t]) => t).map(([c, t]) => `<span>${{ phases: "Phase", habiletes: "Compétence" }[c]}${t.includes(",") ? "s" : ""} : ${h(t[0].toLowerCase() + t.slice(1))}</span>`).join(" ")}</p></div></li>`).join("")}</ol></section>`;
  const min = minutes(s), pdf = `/cmfc/guide/pdf/${id}-${t.slug}.pdf`, aPdf = fs.existsSync(path.join(RACINE, pdf));
  const son = AUDIO[id], perime = son && son.texte !== empreinteTexte(texteDe(id));
  if (son && son.debuts.length !== s.sections.length) throw new Error(`${id} : ${son.debuts.length} sections dans l'enregistrement, ${s.sections.length} dans le texte. Refaire l'audio ou retirer le sujet de audio.json`);
  return TETE(t.titre, `Guide de lecture pour l'examen de médecine familiale : ${t.titre}.`, son ? `\n<script src="/cmfc/guide/ecoute.js" defer></script>` : "", ` data-sujet="${id}"`) + `<main class="ml-page cp-page cm-page gl-page">
  <nav class="hy-fil ml-fil" aria-label="Fil d'Ariane"><a href="/">Morand</a><span aria-hidden="true">›</span><a href="/cmfc/">Examen CMFC</a><span aria-hidden="true">›</span><a href="/cmfc/guide/">Guide de lecture</a><span aria-hidden="true">›</span><span>${h(t.titre)}</span></nav>
  <header class="cr-intro cm-tete gl-tete"><div class="cm-tete-texte">
    <p class="gl-rang">Sujet ${t.rang} de ${info.length}</p>
    <h1 class="cm-titre">${h(t.titre).replace(/\//g, "/<wbr>")}</h1>
    <p class="gl-chapeau">${tx(s.chapeau)}</p>
    <p class="gl-meta"><span>${min} minutes de lecture</span><span>${obs.length} objectif${obs.length > 1 ? "s" : ""} du CMFC</span><span>${s.sections.length} sections</span><span>${refs.length} sources</span><span>Mis à jour le ${DATE(s.date)}</span></p>
    <p class="gl-actions">${son ? `<button type="button" class="lo-bouton gl-ecouter" data-audio="/audio/cmfc/${id}-${t.slug}.mp3?v=${son.empreinte.slice(0, 8)}" data-duree="${son.duree}" data-debuts="${son.debuts.join(",")}"><span>Écouter</span>&nbsp;<small>${Math.round(son.duree / 60)} min</small></button>` : ""}<a class="lo-bouton" href="/cmfc/#reviser-${id}">S'exercer sur ce sujet</a>${aPdf ? `<a class="lo-bouton" href="${pdf}" download>PDF</a>` : ""}</p>
    ${perime ? `<p class="gl-avis gl-perime">Le texte a changé depuis l'enregistrement audio : en cas d'écart, le texte écrit fait foi.</p>` : ""}${AVIS}
  </div><span class="cm-grav gl-livres" data-grav="livres" aria-hidden="true"></span></header>
  <div class="gl-cadre">
    <details class="gl-plan" open><summary>Dans ce sujet <span class="gl-plan-n" data-lu-total></span></summary><span class="gl-piste" aria-hidden="true"><i data-lu-piste></i></span><nav aria-label="Sections"><ol><li><a href="#cibles-cmfc">Ce que l'examen évalue</a></li>${s.sections.map(x => `<li><a href="#${x.ancre}" data-plan="${x.ancre}">${en(x.titre)}</a></li>`).join("")}<li><a href="#liste-sources">Sources</a></li></ol></nav></details>
    <article class="gl-texte">
${exige}
${intro}
${corps}
<aside class="gl-verif" aria-labelledby="gl-verif-t"><h2 id="gl-verif-t">Vérifiez ce que vous avez retenu</h2><p>${(({ cas, ecl }) => `${ecl} questions éclair et ${cas} questions en cas cliniques sur ce sujet. Chaque erreur ramène à la section à relire.`)(nbQ(id))}</p><p class="gl-actions"><a class="lo-bouton" href="/cmfc/#reviser-${id}">S'exercer sur ce sujet</a></p></aside>
<section class="gl-section gl-sources" id="liste-sources" aria-labelledby="liste-sources-t"><div class="gl-section-tete"><h2 id="liste-sources-t">Sources</h2></div>
<ol>
${biblio}
</ol></section>
<nav class="gl-voisins" aria-label="Autres sujets">${voisin(av, "av")}${voisin(ap, "ap")}</nav>
    </article>
  </div>
</main>
</body>
</html>
`;
}
function accueil() {
  const n = ecrits.length, tot = info.length, total = [...G.values()].reduce((a, s) => a + s.sections.length, 0), aPdf = fs.existsSync(path.join(SORTIE, "pdf", "guide-cmfc-complet.pdf"));
  return TETE("Guide de lecture", "Guide de lecture pour l'examen de médecine familiale du CMFC : les 105 sujets, dans l'ordre officiel, avec leurs sources.", "", ` data-accueil data-total="${total}"`) + `<main class="ml-page cp-page cm-page gl-page gl-accueil">
  <nav class="hy-fil ml-fil" aria-label="Fil d'Ariane"><a href="/">Morand</a><span aria-hidden="true">›</span><a href="/cmfc/">Examen CMFC</a><span aria-hidden="true">›</span><span>Guide de lecture</span></nav>
  <header class="cr-intro cm-tete gl-tete"><div class="cm-tete-texte">
    <h1 class="cm-titre">Guide de <span>lecture</span></h1>
    <p class="gl-chapeau">Les ${tot} sujets de l'examen, dans l'ordre officiel. Chacun part des objectifs du CMFC, énoncés en toutes lettres, et chaque affirmation renvoie à sa source.${Object.keys(AUDIO).length === n ? ` Tout le guide s'écoute aussi : ${Math.round(Object.values(AUDIO).reduce((a, x) => a + x.duree, 0) / 3600)} heures d'audio, un enregistrement par sujet.` : ""}</p>
    ${n < tot ? `<p class="gl-etat"><b>${n} sujet${n > 1 ? "s" : ""} sur ${tot}</b> en ligne ; les autres s'ajoutent au fur et à mesure.</p>` : ""}
    <p class="gl-actions"><a class="lo-bouton gl-plein" data-reprendre href="/cmfc/guide/${I.get(ecrits[0]).slug}/">Commencer la lecture</a><a class="lo-bouton" data-reprendre-son href="/cmfc/guide/" hidden>Reprendre l'écoute</a>${aPdf ? `<a class="lo-bouton" href="/cmfc/guide/pdf/guide-cmfc-complet.pdf" download>PDF complet</a>` : ""}<a class="lo-bouton" href="/cmfc/">Banques de questions</a></p>
    <div class="gl-progres" data-progres hidden><p></p><span class="gl-piste"><i></i></span></div>
    ${AVIS}
  </div><span class="cm-grav gl-livres" data-grav="guide" role="img" aria-label="Gravure de vieux livres reliés, dont un marqué d'un signet vert, avec une loupe et une lampe à huile"></span></header>
  <section class="gl-relire" data-relire hidden aria-labelledby="gl-relire-t"><h2 class="gl-titre-3" id="gl-relire-t">À relire selon vos erreurs</h2><ol></ol></section>
  <section class="cm-section-sujets gl-liste" aria-labelledby="gl-sujets-t">
    <div class="cm-sujets-tete"><h2 class="cm-titre-2" id="gl-sujets-t">Les sujets</h2>
      <div class="cm-cherche"><label for="gl-q">Chercher dans le guide</label><input id="gl-q" type="search" autocomplete="off" placeholder="thrombolyse, dose d'épinéphrine…"></div></div>
    <p class="gl-aucun" id="gl-aucun" role="status" hidden></p><ol class="gl-resultats" id="gl-resultats" hidden></ol>
    <div id="gl-sujets">
      <ol class="gl-sujets">
${info.filter(x => x.ecrit).map(x => { const s = G.get(x.id); return `        <li data-id="${x.id}" data-n="${s.sections.length}"><a href="/cmfc/guide/${x.slug}/"><span class="gl-num">${x.rang}</span><span class="gl-su-t">${h(x.titre)}</span><span class="gl-su-p">${minutes(s)} min${AUDIO[x.id] ? `<span class="gl-su-s"> · audio ${Math.round(AUDIO[x.id].duree / 60)} min</span>` : ""}</span><span class="gl-su-j"></span></a></li>`; }).join("\n")}
      </ol>
${n < tot ? `      <h3 class="gl-titre-3">À venir</h3>
      <ol class="gl-sujets gl-suite">
${info.filter(x => !x.ecrit).map(x => `        <li class="gl-avenir" value="${x.rang}"><span class="gl-num">${x.rang}</span><span class="gl-su-t">${h(x.titre)}</span></li>`).join("\n")}
      </ol>
` : ""}    </div>
  </section>
</main>
</body>
</html>
`;
}

/* ---------- Renvois : chaque question vers la section la plus proche ---------- */
const sac = t => (t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z]{4,}|\d+/g) || []).map(m => m.length > 6 ? m.slice(0, 7) : m.replace(/s$/, ""));
function renvois() {
  const B = lireBanque(RACINE), r = { sujets: {}, q: {} };
  for (const id of ecrits) {
    const s = G.get(id), sec = s.sections.map(x => { const T = textes({ sections: [x], blocs: [] }), w = new Map(); for (const m of sac(T.map(y => y.t).join(" "))) w.set(m, (w.get(m) || 0) + 1); return { x, w, c: new Set(T.flatMap(y => (y.c || []).map(z => (resoudre(z, id, E, O) || {}).cle))) }; });
    const df = new Map(); for (const { w } of sec) for (const m of w.keys()) df.set(m, (df.get(m) || 0) + 1);
    r.sujets[id] = { slug: I.get(id).slug, titre: I.get(id).titre, min: minutes(s), ...(AUDIO[id] ? { son: Math.round(AUDIO[id].duree / 60) } : {}), sections: s.sections.map(x => [x.ancre, x.titre]) };
    for (const q of [...B.questions, ...B.eclair].filter(q => q.sujet === id)) {
      const texte = sac([q.enonce, ...q.bonnes.map(k => q.choix[k]), ...q.bonnes.map(k => q.choix[k]), q.explication].join(" ")), uniq = new Set(texte);
      const note = sec.map(({ x, w, c }) => { let p = 0; for (const m of uniq) if (w.has(m)) p += Math.log(1 + sec.length / df.get(m)) * Math.min(2, 1 + w.get(m) / 6); p = p / Math.sqrt(8 + uniq.size);
        for (const o of q.objectifs) if (x.objectifs.includes(o)) p += 1.6; for (const z of q.sources) if (c.has(z.extrait)) p += 1; return p; });
      const voulu = s.renvois[q.id]; r.q[q.id] = voulu ? s.sections.findIndex(x => x.ancre === voulu) : note.indexOf(Math.max(...note));
    }
  }
  return JSON.stringify(r) + "\n";
}
const recherche = () => JSON.stringify(ecrits.flatMap(id => G.get(id).sections.map(x => [id, x.ancre, x.titre, textes({ sections: [x], blocs: [] }).slice(1).map(y => y.t.replace(/\*\*/g, "").replace(/\{[^|}]*\|([^}]+)\}/g, "$1")).join(" · ")]))) + "\n";

// Questions rattachées à chaque section et à chaque sujet : liens « S'exercer » des pages.
const RV = renvois(), parSection = new Map(), BQ = lireBanque(RACINE);
for (const [q, k] of Object.entries(JSON.parse(RV).q)) { const c = q.split("-")[1] + "#" + k; parSection.set(c, (parSection.get(c) || 0) + 1); }
const nq = (id, k) => parSection.get(id + "#" + k) || 0, nbQ = id => ({ cas: BQ.questions.filter(q => q.sujet === id).length, ecl: BQ.eclair.filter(q => q.sujet === id).length });
const fichiers = new Map([["index.html", accueil()], ["renvois.json", RV], ["recherche.json", recherche()], ...ecrits.map(id => [I.get(id).slug + "/index.html", page(id)])]);
let ecart = 0;
for (const [f, t] of fichiers) { const p = path.join(SORTIE, f), a = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null; if (a === t) continue; ecart++; if (verifier) { console.log("À reconstruire :", f); continue; } fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); }
for (const d of fs.existsSync(SORTIE) ? fs.readdirSync(SORTIE, { withFileTypes: true }) : []) if (d.isDirectory() && d.name !== "pdf" && !fichiers.has(d.name + "/index.html")) { ecart++; console.log("Page sans sujet :", d.name); if (!verifier) fs.rmSync(path.join(SORTIE, d.name), { recursive: true }); }
console.log(`Guide : ${ecrits.length} sujet(s), ${ecart} fichier(s) ${verifier ? "à reconstruire" : "écrit(s)"}.`);
process.exit(verifier && ecart ? 1 : 0);
