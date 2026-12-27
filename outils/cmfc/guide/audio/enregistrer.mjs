// Ajoute à ../audio.json les enregistrements décrits par le audio.json de produire.py, avec l'empreinte du texte actuel de chaque sujet.
//   node outils/cmfc/guide/audio/enregistrer.mjs <audio.json de la production>
// À lancer sur le texte qui a servi à la production. Ensuite : node outils/cmfc/guide/construire-guide.mjs
import fs from "node:fs";
import { AUDIO, FICHIER, empreinteTexte } from "../audio.mjs";
import { texteDe } from "../format.mjs";
const n = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
for (const [id, x] of Object.entries(n)) AUDIO[id] = { duree: x.duree, debuts: x.debuts, octets: x.octets, empreinte: x.empreinte, texte: empreinteTexte(texteDe(id)) };
fs.writeFileSync(FICHIER, "{\n" + Object.entries(AUDIO).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
console.log(`audio.json : ${Object.keys(AUDIO).length} sujet(s).`);
