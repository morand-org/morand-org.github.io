// Version audio des sujets : outils/cmfc/guide/audio.json, un sujet par clé : { duree, debuts (s, une par section), octets, empreinte (enregistrement), texte (empreinte du sujet lu) }.
// Un sujet absent n'a pas de bouton « Écouter ». Un texte modifié depuis l'enregistrement est signalé dans la page.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
export const FICHIER = path.join(path.dirname(fileURLToPath(import.meta.url)), "audio.json");
export const AUDIO = fs.existsSync(FICHIER) ? JSON.parse(fs.readFileSync(FICHIER, "utf8")) : {};
// Seul ce qui est lu compte : ni la date, ni les renvois, ni les passages cités.
export const empreinteTexte = t => crypto.createHash("sha256").update(t.replace(/^@(date|renvoi).*$/gm, "").replace(/\s*\[[^\[\]\n]*\](?=\s*(?:\||$))/gm, "").replace(/\s+/g, " ").trim()).digest("hex").slice(0, 16);
