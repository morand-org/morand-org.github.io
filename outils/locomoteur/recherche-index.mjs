/* MSK Morand : index des fiches pour la recherche de l'accueil (morand/recherche.js).
   Usage : node outils/locomoteur/recherche-index.mjs   (à relancer après fiches-hy.mjs ou fiches-patients.mjs)
   Lit ce qui est publié :
     - fiches résumées (pathologie) : locomoteur/<région>/fiches/<fiche>/index.html (pages de redirection exclues) ;
     - fiches patients : locomoteur/fiches-patients.js (titre médical, lien du PDF) et, pour les mots du patient,
       le sous-titre de outils/locomoteur/fiches-patients/textes-v2/<région>.json.
   Écrit locomoteur/recherche.json : { fiches: [{t, s, u, w}], patients: [{t, s, u, w}] } (w : mots cherchables). */
import fs from "node:fs";
import path from "node:path";

const ICI = path.dirname(new URL(import.meta.url).pathname), RACINE = path.resolve(ICI, "../..");
const REGIONS = { cervical: "Cervical", dorsal: "Dorsal", epaule: "Épaule", coude: "Coude", poignet: "Poignet et main", lombaire: "Lombaire",
  hanche: "Hanche et bassin", genou: "Genou", cheville: "Cheville et jambe", pied: "Pied" };
// Synonymes courants (mots du patient, abréviations, noms anglais) ajoutés aux fiches dont le titre correspond.
const ALIAS = [
  [/épicondylite latérale/i, "tennis elbow"], [/épicondylite médiale/i, "golfer golf elbow epitrochleite"], [/croisé antérieur/i, "LCA"],
  [/croisé postérieur/i, "LCP"], [/collatéral médial|collatéral interne/i, "LCM"], [/capsulite/i, "épaule gelée frozen shoulder"],
  [/coiffe des rotateurs/i, "coiffe rotateurs supra-épineux tendinite épaule"], [/tendinopathie rotulienne/i, "jumper's knee genou du sauteur"],
  [/fémoro-patellaire/i, "SFP douleur antérieure genou rotule"], [/bandelette ilio-tibiale/i, "BIT essuie-glace coureur"],
  [/hernie discale|radiculopathie lombaire/i, "sciatique cruralgie"], [/entorse cervicale|coup de fouet/i, "coup du lapin whiplash"],
  [/canal carpien/i, "CTS engourdissement main"], [/fasciite plantaire/i, "épine calcanéenne talon"], [/stress tibial/i, "périostite shin splints"],
  [/kyste poplité|baker/i, "kyste de Baker"], [/acromio-claviculaire/i, "AC"], [/ulnaire du pouce/i, "pouce du skieur gamekeeper"],
  [/gonarthrose|arthrose du genou/i, "arthrose genou"], [/coxarthrose|arthrose de la hanche/i, "arthrose hanche"],
];
const alias = t => ALIAS.filter(([re]) => re.test(t)).map(([, m]) => m).join(" ");
const decode = t => t.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

// Fiches résumées : une page par fiche.
const fiches = [];
for (const r of Object.keys(REGIONS)) {
  const dossier = path.join(RACINE, "locomoteur", r, "fiches");
  if (!fs.existsSync(dossier)) continue;
  for (const f of fs.readdirSync(dossier).sort()) {
    const page = path.join(dossier, f, "index.html");
    if (!fs.existsSync(page)) continue;
    const h = fs.readFileSync(page, "utf8");
    if (/http-equiv="refresh"/i.test(h)) continue;   // ancienne adresse redirigée
    const titre = decode((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]+>/g, "");
    const code = ((h.match(/<title>((?:Co|Ch|Pi|[A-Z])\d+(?:[–-]\d+)?)\s/) || [])[1]) || "";
    const tags = decode((h.match(/class="hy-tags">([^<]*)</) || [])[1] || "");
    if (!titre) throw new Error(`${page} : titre introuvable`);
    fiches.push({ t: titre, s: `${REGIONS[r]}${code ? " · " + code : ""}`, u: `/locomoteur/${r}/fiches/${f}/`, w: `${titre} ${tags} ${alias(titre + " " + tags)} ${REGIONS[r]} ${code} fiche resumee pathologie msk` });
  }
}

// Fiches synthèse de médecine sportive (fiches-synthese.mjs) : une page par fiche, plus les annexes de chaque région.
for (const r of Object.keys(REGIONS)) {
  const dossier = path.join(RACINE, "locomoteur", r, "synthese");
  if (!fs.existsSync(dossier)) continue;
  for (const f of fs.readdirSync(dossier).sort()) {
    const page = path.join(dossier, f, "index.html");
    if (!fs.existsSync(page)) continue;
    const h = fs.readFileSync(page, "utf8"), titre = decode((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]+>/g, "");
    const nom = decode((h.match(/class="hy-tags">([^<·]*)/) || [])[1] || REGIONS[r]);
    fiches.push({ t: f === "annexes" ? `Annexes : ${nom}` : titre, s: `Synthèse · ${nom}`, u: `/locomoteur/${r}/synthese/${f}/`,
      w: `${titre} ${alias(titre)} ${nom} synthese complete medecine sportive ${f === "annexes" ? "annexes ottawa drapeaux rouges differentiel" : ""}` });
  }
}

// Fiches patients : le titre médical (fiches-patients.js) et le sous-titre en mots simples (textes-v2).
const js = fs.readFileSync(path.join(RACINE, "locomoteur/fiches-patients.js"), "utf8");
const FP = JSON.parse(js.slice(js.indexOf("fichesPatients = ") + "fichesPatients = ".length, js.lastIndexOf("; })();")));
const sous = {};
for (const r of Object.keys(FP)) {
  const t = path.join(ICI, "fiches-patients/textes-v2", r + ".json");
  if (fs.existsSync(t)) for (const x of JSON.parse(fs.readFileSync(t, "utf8"))) sous[x.cle] = x.sous_titre || "";
}
const patients = [];
for (const [r, liste] of Object.entries(FP)) for (const [id, x] of Object.entries(liste)) {
  const st = sous[`${r}/${id}`] || "";
  patients.push({ t: x.titre, s: [REGIONS[r] || r, st].filter(Boolean).join(" · "), u: x.u, w: `${x.titre} ${st} ${alias(x.titre + " " + st)} ${REGIONS[r] || r} fiche patient exercices` });
}

fs.writeFileSync(path.join(RACINE, "locomoteur/recherche.json"), JSON.stringify({ fiches, patients }) + "\n");
console.log(`locomoteur/recherche.json : ${fiches.length} fiches résumées, ${patients.length} fiches patients`);
