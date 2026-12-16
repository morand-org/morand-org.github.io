// Construit la planche de style CMFC (maquette autonome, polices intégrées) :
//   node outils/cmfc/direction-artistique/guilloche.cjs > /tmp/guilloche.svg
//   node outils/cmfc/direction-artistique/construire-planche.cjs /tmp/guilloche.svg /tmp/planche-style-cmfc.html
const fs = require("fs"), path = require("path");
const racine = path.join(__dirname, "..", "..", "..");
const [guilloche, sortie] = process.argv.slice(2);
const sujets = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "registre", "sujets.json"), "utf8")).sujets.map(s => s.titre);
if (sujets.length !== 105) throw new Error("sujets : " + sujets.length);
const h = fs.readFileSync(path.join(__dirname, "planche-gabarit.html"), "utf8")
  .replace("{{INTER}}", fs.readFileSync(path.join(racine, "morand", "inter.woff2")).toString("base64"))
  .replace("{{NEWSREADER}}", fs.readFileSync(path.join(racine, "morand", "newsreader.woff2")).toString("base64"))
  .split("{{GUILLOCHE}}").join(fs.readFileSync(guilloche).toString("base64"))
  .replace("{{SUJETS}}", JSON.stringify(sujets));
fs.writeFileSync(sortie, h);
console.log("planche :", sortie, Math.round(h.length / 1024) + " Ko");
