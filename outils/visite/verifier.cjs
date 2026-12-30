/* Vérifie chaque guide de visite sans navigateur : sources connues, clés uniques, aucun texte vide ou « undefined », et des milliers de profils tirés
   au hasard (toujours les mêmes) sans erreur.   node outils/visite/verifier.cjs [guide]  — cas cliniques attendus : outils/visite/cas/<guide>.cjs */
const fs = require("fs"), path = require("path"), R = path.join(__dirname, "../..");
const P = Object.keys(JSON.parse(fs.readFileSync(path.join(__dirname, "pages.json"), "utf8"))).filter(k => !process.argv[2] || k === process.argv[2]);
let echecs = 0; const err = (g, m) => { if (echecs++ < 40) console.log("ÉCHEC", g, m); };
const vide = (C, type) => { const s = { type: type || (C.types ? C.types[0][0] : "") }; C.groupes.forEach(g => g.ch.forEach(c => { s[c.k] = c.t === "multi" ? new Set() : c.t === "meds" || c.t === "rx" ? [] : c.t === "nb" ? null : ""; if (c.t === "ta") { s[c.k + "s"] = null; s[c.k + "d"] = null; } })); if (C.v2) { s.abs = new Set(); s.sn = new Set(); s.neg = new Set(); s.rxa = (k, cl) => (s[k] || []).filter(m => !cl || cl.split(" ").some(x => m.def.cl.includes(x))); } return s; };
const MED = require("../../visite/medicaments.js"), IDS = Object.keys(MED.P);
/* visite périodique : les suivis de chaque problème se vérifient comme une seule réponse */
const plat = r => { if (!r.problemes) return r; const o = Object.assign({}, r); ["alertes", "resume", "impact", "etapes", "options", "ecartes", "suivi"].forEach(k => { o[k] = (r[k] || []).concat(...r.problemes.map(p => p.r[k] || [])); }); return o; };
exports.vide = vide; exports.plat = plat;
for (const g of P) {
  const C = require(path.join(R, g, g + ".js")), src = new Set(Object.keys(C.src)); let g0 = 7; const h = () => (g0 = (g0 * 16807) % 2147483647) / 2147483647, de = l => l[Math.floor(h() * l.length)];
  const vu = new Set(), utile = new Set();
  const okS = (s, ou) => (Array.isArray(s) ? s : [s]).filter(Boolean).forEach(x => { const [k, n] = String(x).split("#"); if (!src.has(k)) err(g, "source inconnue « " + x + " » : " + ou); utile.add(k); if (n && !/^\d+$/.test(n)) err(g, "page " + x); });
  const okT = (t, ou) => { if (t == null || t === "") return; if (/undefined|NaN|\[object|null|—|  /.test(t)) err(g, "texte « " + t + " » : " + ou); };
  const ks = C.groupes.flatMap(x => x.ch.map(c => c.k)); if (new Set(ks).size !== ks.length) err(g, "champ en double");
  if (C.F) C.F.forEach(f => { okS(f.s, f.n); if (f.k) { okS(f.k.s, f.id); f.k.l.forEach(x => Array.isArray(x) && okS(x[1], f.id)); } okS(f.als, f.id); okT(f.n, f.id); okT(f.d, f.id); (f.x || []).forEach(x => { okT(x[0], f.id); okT(x[1], f.id); }); (f.sv || []).forEach(x => { okT(x[0], f.id); okS(x[1], f.id); }); }); /* fiches du guide des éruptions */
  if (C.etudes) Object.values(C.etudes).flat().forEach(x => { okT(x[0], "étude"); okS(x[1], x[0]); });
  let conduites = 0; const sansSource = new Set(), contra = new Set();
  for (let i = 0; i < 12000; i++) {
    const s = vide(C, C.types ? de(C.types)[0] : ""), dens = h();
    const m = (x, s) => (!x.types || x.types.split(" ").includes(s.type)) && (!x.si || !!x.si(s));
    C.groupes.forEach(gr => { if (!m(gr, s)) return; gr.ch.forEach(c => { if (!m(c, s) || h() > dens) return; const os = c.o && c.o.filter(o => !o[3] || o[3](s));
      if (c.t === "nb") { const [a, b] = c.b || (/(age)/.test(c.k) ? [18, 95] : [1, 150]); s[c.k] = Math.round((a + h() * (b - a)) * 10) / 10; } else if (c.t === "ta") { s[c.k + "s"] = 90 + Math.floor(h() * 120); s[c.k + "d"] = 50 + Math.floor(h() * 70); }
      else if (c.t === "multi") os.forEach(o => { if (!(c.seul || []).includes(o[0]) && h() < .18) s[c.k].add(o[0]); }); else if (c.t === "meds") for (let j = 0; j < 1 + Math.floor(h() * 3); j++) { const d = de(c.liste); s[c.k].push({ v: d.v, d: d.d && d.d.length && h() < .9 ? de(d.d) : "", r: c.motifs ? de(c.motifs)[0] : "", def: d }); }
      else if (c.t === "rx") { const cl = (c.cib || []).flatMap(x => x[0].split(" ")), deps = (c.deps || [["d1"], ["d2"], ["d3"], ["d4"]]).map(x => x[0]).concat(""), reps = (c.reps || [["bon"], ["par"], ["nul"], ["eff"]]).map(x => x[0]).concat(""); for (let j = 0; j < Math.floor(h() * 3); j++) { const l = h() < .7 && cl.length ? MED.de(de(cl)).map(x => x.id) : IDS, id = l.length ? de(l) : de(IDS); s[c.k].push({ id, dose: "", dep: de(deps), rep: de(reps) || "", def: MED.P[id] }); } }
      else if (c.t !== "txt" && os.length) s[c.k] = de(os)[0]; }); });
    if (C.v2) C.groupes.forEach(gr => { if (!gr.neg || !m(gr, s) || h() < .4) return; s.neg.add(gr.id); gr.ch.forEach(c => { if (c.t === "multi" && m(c, s) && !c.sansneg) c.o.forEach(o => { if (!s[c.k].has(o[0]) && !(c.seul || []).includes(o[0])) s.abs.add(o[0]); }); }); });
    if (C.tirage) C.tirage(s, h);
    let r; try { r = C.calc(s, { nb: x => String(Math.round(x * 100) / 100).replace(".", ",") }) || {}; if (r.prev) r.prev.lignes.forEach(y => { okT(y.note, y.id); okT(y.st.t, y.id); okS(y.s, y.id); if (!y.s.length) sansSource.add(y.note); if (!y.note) err(g, "sans texte pour la note : " + y.id); vu.add(y.note); }); r = plat(r); (r.problemes || []).forEach(p => { okT(p.etat, "état de " + p.t); okT(p.t, "problème"); }); } catch (e) { err(g, e.stack.split("\n").slice(0, 3).join(" ")); continue; }
    (r.alertes || []).forEach(a => { okT(a.t, "alerte"); okS(a.s, a.t); if (!a.t) err(g, "alerte vide"); if (!a.s && a.n !== "info") sansSource.add(a.t); });
    (r.resume || []).forEach(x => { okT(x.v, x.t); okT(x.d, x.t); (x.l || []).forEach(l => okT(l, x.t)); okS(x.s, x.t); });
    (r.impact || []).forEach(x => { okT(x.t, "impact"); okT(x.d, "impact"); okS(x.s, x.d); }); const kl = new Set(); (r.lignes || []).forEach(x => x.l.forEach(l => { okT(l.t, x.th); okS(l.s, l.t); if (kl.has(l.k)) err(g, "ligne en double « " + l.k + " »"); kl.add(l.k); if (!l.s && !/___/.test(l.t) && !l.libre) sansSource.add(l.t); }));
    const cles = new Set(); const cle = k => { if (cles.has(k)) err(g, "clé en double « " + k + " »"); cles.add(k); };
    (r.etapes || []).forEach(e => { okT(e.d, e.t); okS(e.s, e.t); (e.choix || []).forEach(c => { conduites++; cle(c.k); okT(c.l, c.k); okT(c.d, c.l); okT(c.note, c.l); okS(c.s, c.l); vu.add(c.l); if (!c.s && !e.s) sansSource.add(c.l); }); });
    (r.options || []).forEach(o => { okT(o.d, o.t); o.cartes.forEach(c => { conduites++; okT(c.t, "carte"); if (!Array.isArray(c.doses)) err(g, "doses de " + c.t); c.doses.forEach(d => { okT(d, c.t); cle(c.k + "|" + d); }); (c.l || []).forEach(x => okT(x[0] + x[1], c.t)); (c.m || []).forEach(x => { okT(x.t, c.t); okS(x.s, x.t); }); okS(c.s, c.t); if (!c.s) sansSource.add(c.t); vu.add(c.t); }); });
    (r.ecartes || []).forEach(e => { okT(e.t, "écarté"); e.m.forEach(x => { okT(x.t, e.t); okS(x.s, x.t); }); });
    (r.suivi || []).forEach(x => x.l.forEach(i => { okT(Array.isArray(i) ? i[0] : i, x.t); if (Array.isArray(i)) okS(i[1], i[0]); else sansSource.add(i); }));
    /* contradictions : un médicament écarté ou contre-indiqué ne doit être ni proposé, ni augmenté, ni poursuivi */
    const bas = t => String(t || "").toLowerCase(), hausse = (r.etapes || []).flatMap(e => (e.choix || []).filter(c => /^(augmenter|doubler|ajouter|débuter|poursuivre|reprendre|intensifier|passer à|remplacer .* par)/.test(bas(c.note || c.l)) || /^Augmenter/.test(e.t)).map(c => bas(c.note || c.l).replace(/^(remplacer|passer) .*?(?=par|à)/, "")));
    const mot = (n, t) => new RegExp("(^|[^a-zà-ÿ/])" + n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![a-zà-ÿ/])").test(t), offert = new Set((r.options || []).flatMap(o => o.cartes.map(c => bas(c.t))));
    (r.ecartes || []).forEach(e => { if (offert.has(bas(e.t))) contra.add(e.t + " à la fois écarté et offert"); hausse.forEach(x => { if (mot(bas(e.t), x)) contra.add(e.t + " écarté (" + e.m[0].t + ") et « " + x + " »"); }); });
    C.groupes.flatMap(x => x.ch).filter(c => c.t === "meds").forEach(c => s[c.k].forEach(m => (r.alertes || []).forEach(a => { const n = bas(m.def.l); if ((/contre-indiqu/i.test(a.t) && mot(n, bas(a.t)) || mot(n, bas(a.t).split("cesser ")[1] || "")) && hausse.some(x => mot(n, x))) contra.add(m.def.l + " : alerte « " + a.t + " » et hausse"); })));
    (r.problemes ? r.problemes.map(p => p.r) : [r]).forEach(r => { const arret = (r.alertes || []).find(a => a.n === "stop"); if (arret) (r.etapes || []).forEach(e => (e.choix || []).forEach(c => { if (/^(poursuivre|maintenir) le (même )?traitement$/i.test(c.l)) contra.add("« " + arret.t + " » et « " + c.l + " »"); })); });
    try { const n = C.note ? C.note(s, r, {}) : {}; (n.impression || []).concat(n.plan || []).forEach(t => typeof t === "string" ? okT(t, "note") : [t.t, ...t.l].forEach(y => okT(y, "note"))); if (C.composer) Object.values(C.composer(s, { nb: String, ligneRx: (c, m) => m.def.n, c: {}, lu: () => "" })).forEach(l => l.filter(Boolean).forEach(y => okT(y, "note"))); if (C.utiles) C.utiles(s, r, [...s.abs], new Set()).forEach(k => { if (C.np && !C.np[k]) err(g, "négatif sans formulation « " + k + " »"); }); } catch (e) { err(g, "note : " + e.stack.split("\n").slice(0, 3).join(" ")); }
  }
  [...contra].slice(0, 25).forEach(x => err(g, "contradiction : " + x));
  if (sansSource.size) err(g, "sans source : " + [...sansSource].slice(0, 12).join(" | "));
  const f = path.join(__dirname, "cas", g + ".cjs"); let n = 0;
  if (fs.existsSync(f)) for (const [nom, x, ...att] of require(f)(C)) {
    const s = Object.assign(vide(C, x.type), x), r0 = C.calc(s, { nb: x => String(Math.round(x * 100) / 100).replace(".", ",") }), r = plat(r0), t = [...(r0.problemes || []).map(p => p.t + " → " + p.etat + (p.niv ? " (" + p.niv + ")" : "")), ...(r0.prev ? r0.prev.lignes.map(y => y.note + " → " + (y.st.t || "à dater")) : []), ...(r0.prev ? r0.prev.non.map(y => "Non recommandé : " + y.titre) : []), ...(r.alertes || []).map(a => a.t), ...(r.rang || []).map((x, i) => "rang " + (i + 1) + " : " + x), ...(r.resume || []).map(a => a.t + " : " + [a.v || "", a.d || ""].concat(a.l || []).join(" ")), ...(r.etapes || []).flatMap(e => [e.t + " : " + (e.d || "")].concat((e.choix || []).map(c => c.l + " : " + (c.d || "")))), ...(r.options || []).flatMap(o => [o.t, o.d || ""].concat(o.cartes.map(c => o.t + " > " + c.t + " " + c.doses.join("|") + " " + (c.l || []).map(x => x[0] + " : " + x[1]).join(" ") + " " + (c.m || []).map(m => m.t).join(" ")))), ...(r.ecartes || []).map(e => "Écarté " + e.t + " : " + e.m.map(m => m.t).join(" ")), ...(r.suivi || []).flatMap(x => x.l.map(i => x.t + " : " + (Array.isArray(i) ? i[0] : i))), ...(C.note(s, r, {}).impression || []).flatMap(x => typeof x === "string" ? x : [x.t, ...x.l]), ...(r.lignes || []).flatMap(x => x.l.map(l => x.th + " : " + l.t)), ...(r.impact || []).map(x => x.t + " : " + x.d)].join("\n");
    att.forEach(a => { n++; const non = a[0] === "!", v = non ? a.slice(1) : a; if (t.includes(v) === non) err(g, "cas « " + nom + " » : " + (non ? "ne devrait pas contenir" : "devrait contenir") + " « " + v + " »"); });
  }
  const inutile = [...src].filter(k => !utile.has(k)); if (inutile.length) console.log(g, "sources jamais citées :", inutile.join(", "));
  console.log(g + " : 12000 profils, " + vu.size + " conduites distinctes, " + n + " attentes cliniques");
}
if (require.main === module) { console.log(echecs ? echecs + " échec(s)" : "Aucune erreur"); process.exit(echecs ? 1 : 0); }
