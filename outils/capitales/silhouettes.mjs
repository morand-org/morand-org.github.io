/* Morand : silhouettes des pays, pour le quiz « Silhouettes » (capitales/).
   Usage : npm pack world-atlas@2.0.2 && tar xzf world-atlas-2.0.2.tgz
           node outils/capitales/silhouettes.mjs package/countries-10m.json
   Contours : Natural Earth 1:10m (domaine public, paquet npm world-atlas 2.0.2) ; codes des pays : outils/capitales/carte.py.
   Chaque pays est projeté autour de sa latitude moyenne (longitudes × cos(latitude) : la forme reste juste loin de l'équateur),
   recollé s'il chevauche l'antiméridien (Russie, Fidji), puis on ne garde que ses terres proches : les parties lointaines
   (Guyane et Réunion pour la France, Galápagos, île de Pâques, Svalbard…) le rendraient méconnaissable. Une partie est gardée
   si elle est à moins de 40 % de la taille du pays (au moins 2,5°), ou si elle pèse au moins 10 % de la partie principale sans
   être plus loin que la taille du pays (Alaska, Bornéo malaisien). Tracés simplifiés (Douglas-Peucker), cadrés dans 0..100.
   Un pays dont la silhouette remplit moins de 1 % de son cadre (poussière d'îles : Tuvalu, Maldives, Kiribati… ; tracé
   dégénéré : Vatican) n'en a pas : le quiz le laisse de côté.
   Écrit capitales/silhouettes.json : { pays : { d (tracé SVG), w, h } }. */
import fs from "node:fs";
import path from "node:path";

const ICI = path.dirname(new URL(import.meta.url).pathname), RACINE = path.resolve(ICI, "../..");
const topo = JSON.parse(fs.readFileSync(process.argv[2] || "package/countries-10m.json", "utf8"));
const ISO = Object.fromEntries([...fs.readFileSync(path.join(ICI, "carte.py"), "utf8").matchAll(/"([^"]+)": "(\d{3})"/g)].map(m => [m[2], m[1]]));
const pays = JSON.parse(fs.readFileSync(path.join(RACINE, "capitales/pays.json"), "utf8")).map(p => p.pays);
// Exceptions : terres lointaines gardées par la règle générale mais absentes des silhouettes usuelles.
const ECARTER = { "Norvège": ([, la]) => la > 74, "États-Unis": ([lo, la]) => la < 24 && lo < -150 };

// TopoJSON : arcs décodés (positions quantifiées, en différences) → longitude, latitude.
const [sx, sy] = topo.transform.scale, [tx, ty] = topo.transform.translate;
const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [x * sx + tx, y * sy + ty]; }); });
const arc = i => i >= 0 ? arcs[i] : arcs[~i].slice().reverse();
const anneau = l => { const pts = []; l.forEach((i, k) => { const a = arc(i); pts.push(...(k ? a.slice(1) : a)); }); return pts; };
const polygones = g => g.type === "Polygon" ? [g.arcs.map(anneau)] : g.type === "MultiPolygon" ? g.arcs.map(p => p.map(anneau)) : [];

const aire = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return s / 2; };
const boite = pts => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
const ecartBoites = (u, v) => Math.hypot(Math.max(0, u[0] - v[2], v[0] - u[2]), Math.max(0, u[1] - v[3], v[1] - u[3]));
// Douglas-Peucker (itératif)
function simplifier(pts, tol) {
  if (pts.length < 5) return pts;
  const garde = new Uint8Array(pts.length); garde[0] = garde[pts.length - 1] = 1;
  const pile = [[0, pts.length - 1]];
  while (pile.length) {
    const [i, j] = pile.pop(); let m = -1, dm = 0;
    const [x1, y1] = pts[i], [x2, y2] = pts[j], dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy);
    // Anneau fermé (premier point = dernier) : distance au point de départ.
    for (let k = i + 1; k < j; k++) { const d = l < 1e-9 ? Math.hypot(pts[k][0] - x1, pts[k][1] - y1) : Math.abs(dy * pts[k][0] - dx * pts[k][1] + x2 * y1 - y2 * x1) / l; if (d > dm) { dm = d; m = k; } }
    if (dm > tol && m > 0) { garde[m] = 1; pile.push([i, m], [m, j]); }
  }
  return pts.filter((_, k) => garde[k]);
}

// Plusieurs objets peuvent porter le même code (Australie et îles Ashmore-et-Cartier, Kazakhstan et Baïkonour) : on les réunit.
const parNom = new Map();
for (const g of topo.objects.countries.geometries) { const nom = ISO[g.id]; if (nom) parNom.set(nom, (parNom.get(nom) || []).concat(polygones(g))); }
const sortie = {}, manquants = [], ecartes = [];
for (const [nom, toutes] of parNom) {
  let polys = toutes;
  // Antiméridien : un pays à cheval sur ±180° est recollé (longitudes négatives + 360°).
  const tous = polys.flat(2), [lo0, , lo1] = boite(tous);
  if (lo1 - lo0 > 180) polys = polys.map(p => p.map(r => r.map(([x, y]) => [x < 0 ? x + 360 : x, y])));
  if (ECARTER[nom]) polys = polys.filter(p => !ECARTER[nom](boite(p[0]).slice(0, 2).map((v, k) => (v + boite(p[0])[k + 2]) / 2)));
  // Parties gardées : la principale, puis, de proche en proche, les parties voisines (ou grandes et pas trop loin).
  const infos = polys.map(p => ({ p, b: boite(p[0]), a: Math.abs(aire(p[0])) })).sort((u, v) => v.a - u.a);
  const prin = infos[0], diag = Math.hypot(prin.b[2] - prin.b[0], prin.b[3] - prin.b[1]), proche = Math.max(2.5, 0.4 * diag);
  const gardees = [prin]; let ajout = true;
  while (ajout) {
    ajout = false;
    for (const x of infos) {
      if (gardees.includes(x)) continue;
      const d = Math.min(...gardees.map(y => ecartBoites(x.b, y.b)));
      if (d <= proche || (x.a >= 0.1 * prin.a && ecartBoites(x.b, prin.b) <= diag)) { gardees.push(x); ajout = true; }
    }
  }
  // Projection locale : x = longitude × cos(latitude moyenne), y vers le bas.
  const b = boite(gardees.flatMap(x => x.p[0])), c = Math.cos((b[1] + b[3]) / 2 * Math.PI / 180);
  const proj = gardees.map(x => x.p.map(r => r.map(([lo, la]) => [lo * c, -la])));
  const [x0, y0, x1, y1] = boite(proj.flat(2)), taille = Math.max(x1 - x0, y1 - y0), k = 100 / taille;
  const total = gardees.reduce((s, x) => s + x.a, 0);
  let d = "", plein = 0;
  for (const [p, x] of proj.map((p, i) => [p, gardees[i]])) {
    if (x !== prin && x.a < 0.002 * total && gardees.length > 3) continue;   // îlots minuscules d'un grand pays : invisibles
    p.forEach((r, n) => {
      const pts = simplifier(r.map(([u, v]) => [(u - x0) * k, (v - y0) * k]), 0.3);
      if (pts.length < 4) return;
      plein += (n ? -1 : 1) * Math.abs(aire(pts));
      d += "M" + pts.map(([u, v]) => `${Math.round(u * 10) / 10},${Math.round(v * 10) / 10}`).join("L") + "Z";
    });
  }
  const w = (x1 - x0) * k, h = (y1 - y0) * k;
  // Poussière d'îles (Tuvalu, Maldives, Kiribati…) ou tracé dégénéré (Vatican) : moins de 1 % du cadre rempli, pas de silhouette.
  if (!(plein / (w * h) >= 0.01)) { ecartes.push(nom); continue; }
  sortie[nom] = { d: d.replace(/\.0(?=[,LZ])/g, ""), w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 };
}
for (const n of pays) if (!sortie[n] && !ecartes.includes(n)) manquants.push(n);
const ordonne = Object.fromEntries(pays.filter(n => sortie[n]).map(n => [n, sortie[n]]));
fs.writeFileSync(path.join(RACINE, "capitales/silhouettes.json"), JSON.stringify({ _source: "Natural Earth 1:10m (domaine public), via world-atlas 2.0.2 ; outils/capitales/silhouettes.mjs", pays: ordonne }) + "\n");
console.log(Object.keys(ordonne).length, "silhouettes ;", (fs.statSync(path.join(RACINE, "capitales/silhouettes.json")).size / 1024).toFixed(0), "Ko ; sans silhouette :", ecartes.join(", "), "; manquants :", manquants.join(", ") || "aucun");
