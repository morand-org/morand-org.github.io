/* Morand : drapeaux du quiz des capitales.
   Usage : node outils/capitales/drapeaux.mjs <dossier flag-icons/package>
   Copie les 195 drapeaux (flag-icons, licence MIT) dans capitales/drapeaux/<code>.svg, les dessine en petit dans Chromium
   pour mesurer la part de chaque couleur, et écrit outils/capitales/drapeaux.json : pour chaque pays, son code et les
   drapeaux qui lui ressemblent le plus (couleurs semblables, sosies connus, même continent), qui servent de leurres. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ICI = path.dirname(new URL(import.meta.url).pathname), RACINE = path.resolve(ICI, "../..");
const SOURCE = process.argv[2];
if (!SOURCE) { console.error("Usage : node outils/capitales/drapeaux.mjs <dossier flag-icons/package>"); process.exit(1); }

const ISO = {
"Afghanistan": "af", "Afrique du Sud": "za", "Albanie": "al", "Algérie": "dz", "Allemagne": "de", "Andorre": "ad", "Angola": "ao", "Antigua-et-Barbuda": "ag",
"Arabie saoudite": "sa", "Argentine": "ar", "Arménie": "am", "Australie": "au", "Autriche": "at", "Azerbaïdjan": "az", "Bahamas": "bs", "Bahreïn": "bh",
"Bangladesh": "bd", "Barbade": "bb", "Belgique": "be", "Belize": "bz", "Bhoutan": "bt", "Birmanie (Myanmar)": "mm", "Biélorussie": "by", "Bolivie": "bo",
"Bosnie-Herzégovine": "ba", "Botswana": "bw", "Brunei": "bn", "Brésil": "br", "Bulgarie": "bg", "Burkina Faso": "bf", "Burundi": "bi", "Bénin": "bj",
"Cambodge": "kh", "Cameroun": "cm", "Canada": "ca", "Cap-Vert": "cv", "Centrafrique": "cf", "Chili": "cl", "Chine": "cn", "Chypre": "cy",
"Colombie": "co", "Comores": "km", "Congo": "cg", "Corée du Nord": "kp", "Corée du Sud": "kr", "Costa Rica": "cr", "Croatie": "hr", "Cuba": "cu",
"Côte d'Ivoire": "ci", "Danemark": "dk", "Djibouti": "dj", "Dominique": "dm", "Espagne": "es", "Estonie": "ee", "Eswatini": "sz", "Fidji": "fj",
"Finlande": "fi", "France": "fr", "Gabon": "ga", "Gambie": "gm", "Ghana": "gh", "Grenade": "gd", "Grèce": "gr", "Guatemala": "gt",
"Guinée": "gn", "Guinée équatoriale": "gq", "Guinée-Bissau": "gw", "Guyana": "gy", "Géorgie": "ge", "Haïti": "ht", "Honduras": "hn", "Hongrie": "hu",
"Inde": "in", "Indonésie": "id", "Irak": "iq", "Iran": "ir", "Irlande": "ie", "Islande": "is", "Israël": "il", "Italie": "it",
"Jamaïque": "jm", "Japon": "jp", "Jordanie": "jo", "Kazakhstan": "kz", "Kenya": "ke", "Kirghizistan": "kg", "Kiribati": "ki", "Koweït": "kw",
"Laos": "la", "Lesotho": "ls", "Lettonie": "lv", "Liban": "lb", "Liberia": "lr", "Libye": "ly", "Liechtenstein": "li", "Lituanie": "lt",
"Luxembourg": "lu", "Macédoine du Nord": "mk", "Madagascar": "mg", "Malaisie": "my", "Malawi": "mw", "Maldives": "mv", "Mali": "ml", "Malte": "mt",
"Maroc": "ma", "Maurice": "mu", "Mauritanie": "mr", "Mexique": "mx", "Micronésie": "fm", "Moldavie": "md", "Monaco": "mc", "Mongolie": "mn",
"Monténégro": "me", "Mozambique": "mz", "Namibie": "na", "Nauru": "nr", "Nicaragua": "ni", "Niger": "ne", "Nigeria": "ng", "Norvège": "no",
"Nouvelle-Zélande": "nz", "Népal": "np", "Oman": "om", "Ouganda": "ug", "Ouzbékistan": "uz", "Pakistan": "pk", "Palaos": "pw", "Palestine": "ps",
"Panama": "pa", "Papouasie-Nouvelle-Guinée": "pg", "Paraguay": "py", "Pays-Bas": "nl", "Philippines": "ph", "Pologne": "pl", "Portugal": "pt", "Pérou": "pe",
"Qatar": "qa", "Roumanie": "ro", "Royaume-Uni": "gb", "Russie": "ru", "Rwanda": "rw", "République dominicaine": "do", "République démocratique du Congo": "cd", "Saint-Kitts-et-Nevis": "kn",
"Saint-Marin": "sm", "Saint-Vincent-et-les-Grenadines": "vc", "Sainte-Lucie": "lc", "Salvador": "sv", "Samoa": "ws", "Sao Tomé-et-Principe": "st", "Serbie": "rs", "Seychelles": "sc",
"Sierra Leone": "sl", "Singapour": "sg", "Slovaquie": "sk", "Slovénie": "si", "Somalie": "so", "Soudan": "sd", "Soudan du Sud": "ss", "Sri Lanka": "lk",
"Suisse": "ch", "Suriname": "sr", "Suède": "se", "Syrie": "sy", "Sénégal": "sn", "Tadjikistan": "tj", "Tanzanie": "tz", "Tchad": "td",
"Tchéquie": "cz", "Thaïlande": "th", "Timor oriental": "tl", "Togo": "tg", "Tonga": "to", "Trinité-et-Tobago": "tt", "Tunisie": "tn", "Turkménistan": "tm",
"Turquie": "tr", "Tuvalu": "tv", "Ukraine": "ua", "Uruguay": "uy", "Vanuatu": "vu", "Vatican": "va", "Venezuela": "ve", "Viêt Nam": "vn",
"Yémen": "ye", "Zambie": "zm", "Zimbabwe": "zw", "Égypte": "eg", "Émirats arabes unis": "ae", "Équateur": "ec", "Érythrée": "er", "États-Unis": "us",
"Éthiopie": "et", "Îles Marshall": "mh", "Îles Salomon": "sb",
};
// Sosies connus : drapeaux qu'on confond souvent (toujours proposés ensemble quand c'est possible). Les jumeaux, impossibles à
// départager (Monaco et Indonésie, Tchad et Roumanie), sont ensuite retirés des semblables l'un de l'autre par pays.py.
const SOSIES = [
  ["Tchad", "Roumanie", "Andorre", "Moldavie"], ["Indonésie", "Monaco", "Pologne", "Singapour"], ["Irlande", "Côte d'Ivoire", "Italie"],
  ["Australie", "Nouvelle-Zélande", "Fidji", "Tuvalu"], ["Pays-Bas", "Luxembourg", "France", "Croatie"], ["Russie", "Slovaquie", "Slovénie", "Serbie"],
  ["Mali", "Sénégal", "Guinée", "Cameroun"], ["Colombie", "Équateur", "Venezuela"], ["Honduras", "Nicaragua", "Salvador", "Argentine"],
  ["Norvège", "Islande", "Danemark", "Finlande", "Suède"], ["Égypte", "Irak", "Syrie", "Yémen"], ["Jordanie", "Palestine", "Soudan", "Émirats arabes unis", "Koweït"],
  ["Ghana", "Bolivie", "Lituanie", "Guinée-Bissau"], ["Liberia", "Malaisie", "États-Unis"], ["Chili", "Cuba"], ["Bangladesh", "Japon", "Palaos"],
  ["Hongrie", "Italie", "Bulgarie", "Iran", "Tadjikistan"], ["Turquie", "Tunisie"], ["Autriche", "Lettonie", "Liban"], ["Belgique", "Allemagne"],
  ["Thaïlande", "Costa Rica"], ["Haïti", "Liechtenstein"], ["Zambie", "Zimbabwe"], ["Gabon", "Sierra Leone"], ["Inde", "Niger"],
  ["Grèce", "Uruguay"], ["Bénin", "Guinée-Bissau"], ["Somalie", "Micronésie"], ["Ukraine", "Kazakhstan"], ["Arménie", "Colombie"],
];
const PALETTE = { rouge: [200, 16, 46], blanc: [255, 255, 255], marine: [0, 40, 104], bleu: [0, 114, 206], ciel: [117, 170, 219],
  vert: [0, 122, 61], jaune: [252, 209, 22], orange: [255, 130, 0], noir: [0, 0, 0], bordeaux: [128, 24, 48] };
const NOMS = Object.keys(PALETTE);
const proche = (r, g, b) => NOMS.reduce((m, n) => { const [R, G, B] = PALETTE[n], d = (r - R) ** 2 + (g - G) ** 2 + (b - B) ** 2; return d < m[1] ? [n, d] : m; }, ["", 1e9])[0];

const pays = JSON.parse(fs.readFileSync(path.join(RACINE, "capitales/pays.json"), "utf8"));
const continent = Object.fromEntries(pays.map(p => [p.pays, p.continent]));
fs.mkdirSync(path.join(RACINE, "capitales/drapeaux"), { recursive: true });
for (const [n, c] of Object.entries(ISO)) {
  const svg = fs.readFileSync(path.join(SOURCE, "flags/4x3", c + ".svg"), "utf8");
  if (/<script|on\w+=|href="(?!#)/i.test(svg)) throw new Error(`${n} : SVG inattendu (script ou lien externe)`);
  fs.writeFileSync(path.join(RACINE, "capitales/drapeaux", c + ".svg"), svg);
}
fs.copyFileSync(path.join(SOURCE, "LICENSE"), path.join(RACINE, "capitales/drapeaux/LICENSE-flag-icons.txt"));

// Part de chaque couleur, mesurée sur le drapeau dessiné en 64 × 48.
const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 64, height: 48 } });
const hist = {};
for (const [n, c] of Object.entries(ISO)) {
  const svg = fs.readFileSync(path.join(RACINE, "capitales/drapeaux", c + ".svg"), "utf8");
  await page.setContent(`<style>html,body{margin:0}</style><img style="display:block;width:64px;height:48px" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`);
  await page.waitForFunction(() => document.images[0].complete);
  hist[n] = await page.evaluate(async () => {
    const im = document.images[0], cv = document.createElement("canvas"); cv.width = 64; cv.height = 48;
    const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, 64, 48); return Array.from(cx.getImageData(0, 0, 64, 48).data);
  }).then(px => { const h = Object.fromEntries(NOMS.map(k => [k, 0])); for (let i = 0; i < px.length; i += 4) h[proche(px[i], px[i + 1], px[i + 2])]++; return NOMS.map(k => h[k] / (px.length / 4)); });
}
await b.close();

const cos = (a, c) => { let s = 0, na = 0, nc = 0; for (let i = 0; i < a.length; i++) { s += a[i] * c[i]; na += a[i] ** 2; nc += c[i] ** 2; } return s / Math.sqrt(na * nc); };
const groupe = n => new Set(SOSIES.filter(g => g.includes(n)).flat());
const sortie = {};
for (const n of Object.keys(ISO)) {
  const g = groupe(n);
  const notes = Object.keys(ISO).filter(m => m !== n).map(m => [m, cos(hist[n], hist[m]) + (g.has(m) ? 0.6 : 0) + (continent[m] === continent[n] ? 0.08 : 0)]);
  notes.sort((x, y) => y[1] - x[1]);
  sortie[n] = { code: ISO[n], semblables: notes.slice(0, 8).map(x => x[0]) };
}
fs.writeFileSync(path.join(ICI, "drapeaux.json"), JSON.stringify({ _source: "flag-icons 7.6.0 (licence MIT), https://github.com/lipis/flag-icons", pays: sortie }, null, 0) + "\n");
console.log(Object.keys(sortie).length, "drapeaux ; exemples :", ["Tchad", "Indonésie", "Canada", "Japon", "Brésil"].map(n => `${n} → ${sortie[n].semblables.slice(0, 3).join(", ")}`).join(" | "));
