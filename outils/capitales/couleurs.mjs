/* Morand : couleurs des drapeaux, pour le jeu Palette (capitales/couleurs/).
   Usage : node outils/capitales/couleurs.mjs
   Dessine chaque drapeau du quiz (capitales/drapeaux/<code>.svg) en 480 × 360 dans Chromium, sans lissage des bords, puis
   regroupe les teintes très proches (ΔE < 18) ; une couleur qui couvre moins de 1,5 % du drapeau (contours, petits détails
   d'un blason) rejoint la couleur restante la plus proche. Chaque part est arrondie au pour cent (total : 100).
   Écrit capitales/couleurs/donnees.json : pour chaque pays, ses couleurs (code hexadécimal, part en %), l'ordre des
   drapeaux du jour (mélangé une fois pour toutes) et les pays dont le camembert est indiscernable (comptés justes). */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(path.join(path.dirname(new URL(import.meta.url).pathname), "../../tests/"));
const { chromium } = require("playwright");

const ICI = path.dirname(new URL(import.meta.url).pathname), RACINE = path.resolve(ICI, "../..");
const L = 480, H = 360, SEUIL_FUSION = 18, SEUIL_PETIT = 0.015;
const pays = JSON.parse(fs.readFileSync(path.join(RACINE, "capitales/pays.json"), "utf8"));

// sRGB → CIELAB (D65)
const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
function lab([r, g, b]) {
  const R = lin(r), G = lin(g), B = lin(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const hex = ([r, g, b]) => "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");

const nav = await chromium.launch(), page = await nav.newPage({ viewport: { width: L, height: H } });
const sortie = [];
for (const p of pays) {
  const code = p.drapeau.match(/\/([a-z]{2})\.svg$/)[1];
  let svg = fs.readFileSync(path.join(RACINE, "capitales/drapeaux", code + ".svg"), "utf8");
  // Sans lissage : chaque pixel prend une vraie couleur du drapeau (pas de mélange aux bords des bandes).
  svg = svg.replace(/<svg\b([^>]*)>/, `<svg$1><style>*{shape-rendering:crispEdges}</style>`);
  await page.setContent(`<style>html,body{margin:0}</style><img style="display:block;width:${L}px;height:${H}px" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`);
  await page.waitForFunction(() => document.images[0].complete && document.images[0].naturalWidth > 0);
  const px = await page.evaluate(([l, h]) => {
    const im = document.images[0], cv = document.createElement("canvas"); cv.width = l; cv.height = h;
    const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0, l, h);
    const d = cx.getImageData(0, 0, l, h).data, n = {};
    for (let i = 0; i < d.length; i += 4) { const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]; n[k] = (n[k] || 0) + 1; }
    return n;
  }, [L, H]);
  const total = L * H;
  // 1) teintes très proches regroupées (la plus fréquente donne la couleur du groupe)
  const exactes = Object.entries(px).map(([k, n]) => ({ rgb: [(k >> 16) & 255, (k >> 8) & 255, k & 255], n })).sort((a, b) => b.n - a.n);
  let groupes = [];
  for (const e of exactes) {
    const l = lab(e.rgb), g = groupes.find(x => dE(x.lab, l) < SEUIL_FUSION);
    if (g) g.n += e.n; else groupes.push({ rgb: e.rgb, lab: l, n: e.n });
  }
  // 2) les petites couleurs (< 0,6 %) rejoignent la plus proche des couleurs restantes, de la plus petite à la plus grande
  groupes.sort((a, b) => b.n - a.n);
  for (let i = groupes.length - 1; i > 0; i--) {
    const g = groupes[i]; if (g.n / total >= SEUIL_PETIT) continue;
    let m = 0, d = Infinity; for (let j = 0; j < i; j++) { const x = dE(groupes[j].lab, g.lab); if (x < d) { d = x; m = j; } }
    groupes[m].n += g.n; groupes.splice(i, 1);
  }
  // 3) parts en % entiers (plus forts restes), total 100
  const brut = groupes.map(g => g.n / total * 100), ent = brut.map(Math.floor);
  let reste = 100 - ent.reduce((a, b) => a + b, 0);
  brut.map((v, i) => [v - ent[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (reste > 0) { ent[i]++; reste--; } });
  const couleurs = groupes.map((g, i) => [hex(g.rgb), ent[i]]).filter(c => c[1] > 0).sort((a, b) => b[1] - a[1]);
  sortie.push({ pays: p.pays, code, couleurs });
}
await nav.close();

// Camemberts indiscernables : mêmes couleurs (ΔE < 15) aux mêmes parts (± 2 %). Nommer l'un compte juste pour l'autre.
const memePie = (a, b) => a.couleurs.length === b.couleurs.length && a.couleurs.every(([h, v]) => b.couleurs.some(([h2, v2]) => Math.abs(v - v2) <= 2 && dE(lab(rgbDe(h)), lab(rgbDe(h2))) < 15));
function rgbDe(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
for (const a of sortie) a.pareils = sortie.filter(b => b !== a && memePie(a, b)).map(b => b.pays);

// Ordre des drapeaux du jour : mélangé une fois (graine fixe), pour que chaque jour donne le même drapeau à tout le monde.
let graine = 20261213;
const hasard = () => { graine = (graine * 1103515245 + 12345) % 2147483648; return graine / 2147483648; };
const ordre = sortie.map((_, i) => i);
for (let i = ordre.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [ordre[i], ordre[j]] = [ordre[j], ordre[i]]; }

fs.writeFileSync(path.join(RACINE, "capitales/couleurs/donnees.json"), JSON.stringify({
  _source: "Parts mesurées sur les drapeaux de flag-icons (licence MIT) par outils/capitales/couleurs.mjs",
  debut: "2026-12-13", ordre, drapeaux: sortie }) + "\n");
const voir = n => { const x = sortie.find(s => s.pays === n); return `${n} ${x.couleurs.map(c => c.join(" ")).join(", ")}${x.pareils.length ? " = " + x.pareils.join("/") : ""}`; };
console.log(sortie.length, "drapeaux ;", ["Guyana", "France", "Japon", "Brésil", "Mexique", "Espagne", "Canada", "États-Unis", "Russie", "Paraguay"].map(voir).join("\n"));
console.log("Nombre de couleurs :", JSON.stringify(sortie.reduce((m, s) => (m[s.couleurs.length] = (m[s.couleurs.length] || 0) + 1, m), {})));
console.log("Pareils :", sortie.filter(s => s.pareils.length).map(s => s.pays + "=" + s.pareils.join("/")).join(", "));
