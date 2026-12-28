/* Vérifie les données du guide des antibiotiques.
   node verifier.cjs            : structure (molécules, sources, groupes) pour tous les profils
   node verifier.cjs <dossier>  : en plus, cherche chaque molécule, dose et fréquence dans le texte des guides (<source>.txt) */
const fs = require("fs"), path = require("path");
const X = require("../../antibiotiques/donnees.js"), R = require("../../antibiotiques/raisons.js");
const dir = process.argv[2], err = new Set(), doute = new Map();
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\u00a0\u202f\u2009]/g, " ").replace(/,/g, ".").replace(/\s+/g, " ");
const cache = {};
const milliers = t => t + " " + t.replace(/(\d) (\d{3})(?!\d)/g, "$1$2");
const lire = s => cache[s] !== undefined ? cache[s] : (cache[s] = fs.existsSync(path.join(dir, s + ".txt")) ? milliers(norm(fs.readFileSync(path.join(dir, s + ".txt"), "utf8")).replace(/tmp-smx/g, "trimethoprime").replace(/1 a 2. comprimes ds/g, "160/800 mg").replace(/divise en 2 doses/g, "bid").replace(/divise en 3 doses/g, "tid")) : "");
const cle = { penv: "penicilline v", amoxclav: "clavulanate", clarithroxl: "clarithromycine xl", ciproxl: "ciprofloxacine xl", nitro: "nitrofurantoine", nitroma: "nitrofurantoine", tmpsmx: "sulfamethoxazole", tmp: "trimethoprime", fosfo: "fosfomycine", peng: "benzathine", pengiv: "penicilline g", piptazo: "tazobactam", cefurox: "cefuroxime", ipp: "ipp", bismuth: "bismuth", clindav: "clindamycine", metrov: "metronidazole", cipronem: "ciprofloxacine", erythro: "erythromycine", fusid: "fusidique", polyg: "polymyxine" };
cle.tmpsmx = "trimethoprime"; const nom = m => cle[m] || norm(X.M[m].n);
function chercher(src, m, vals, f) {
  const t = src.map(lire).join(" "); if (!t.trim()) return "source absente";
  let i = -1, trouve = false;
  while ((i = t.indexOf(nom(m), i + 1)) >= 0) {
    const w = t.slice(Math.max(0, i - 500), i + 600);
    const vu = v => new RegExp("(^|[^0-9.])" + String(v).replace(".", "\\.") + "([^0-9]|$)").test(w) || (v >= 1000 && new RegExp("(^|[^0-9.])" + v / 1000 + " ?g\\b").test(w));
    if (vals.every(vu) && (!f || w.includes(f.toLowerCase()) || f === "DIE")) { trouve = true; break; }
  }
  return trouve ? "" : "introuvable";
}
const P0 = { v: null, c: new Set(), t: new Set(), md: new Set(), r: new Set(), age: 40, enf: false, kg: null, cl: null, g: "", al: false };
const profils = [{}, { age: 5, enf: true, kg: 18 }, { age: 1, enf: true, kg: 10 }, { age: 15, enf: true, kg: 55 }, { age: null }, { g: "t1" }, { g: "t3" }, { al: true }, { age: 80, cl: 25 }, { r: new Set(["mac"]) }, { t: new Set(["imm", "db", "card"]) }];
let n = 0, doses = 0;
for (const r of R) {
  if (!X || !r.s.every(s => X.SRC[s])) err.add(r.id + " : source inconnue");
  const vs = r.vars ? r.vars.map(v => v[0]) : [null], cs = [[]].concat((r.c || []).map(c => [c[0]]), [(r.c || []).map(c => c[0])]);
  for (const pr of profils) for (const v of vs) for (const c of cs) {
    n++; let o; const p = Object.assign({}, P0, pr, { v, c: new Set(c) });
    try { o = r.f(p); } catch (e) { err.add(r.id + "/" + v + " : " + e.message); continue; }
    if (o.s && !X.SRC[o.s]) err.add(r.id + " : source " + o.s);
    if (!o.g) { err.add(r.id + " : pas de groupes"); continue; }
    if (!o.g.length && !(o.b || []).length) err.add(r.id + "/" + v + " : rien à afficher");
    for (const g of o.g) { if (!g.opts.length) err.add(r.id + "/" + v + " : groupe vide " + g.t);
      for (const q of g.opts) for (const k of q.comp) {
        if (!X.M[k.m]) { err.add(r.id + " : molécule " + k.m); continue; }
        for (const h of k.ph) {
          if (h.texte) continue;
          if (!X.FR[h.f]) err.add(r.id + " : fréquence " + h.f);
          const co = X.M[k.m].co; if (h.mg && co && !co.some(c => Number.isInteger(h.mg / c))) err.add(r.id + " : " + k.m + " " + h.mg + " mg sans comprimé");
          doses++;
          if (!dir) continue;
          const vals = h.mg ? [h.mg === 3000 && k.m === "fosfo" ? 3 : h.mg] : [].concat(h.kgj || h.kg);
          const src = [o.s || r.s[0]].concat(r.s), res = o.s === "clm" ? "" : chercher(src, k.m, vals, X.FR[h.f] && /^(BID|TID|QID)$/.test(h.f) ? h.f : null);
          if (res) doute.set([r.id, v, k.m, vals.join("-"), h.f, src[0]].join(" | "), res);
        } } }
  }
}
console.log(R.length + " raisons, " + n + " profils, " + doses + " doses lues");
err.forEach(e => console.log("ERREUR " + e));
doute.forEach((v, k) => console.log("À VÉRIFIER " + k + " : " + v));
process.exit(err.size ? 1 : 0);
