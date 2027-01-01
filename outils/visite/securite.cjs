/* Essais du filet de sécurité commun (visite/securite.js) sur les vrais guides : node outils/visite/securite.cjs. Patients inventés. */
const fsx = require("fs"), path = require("path"), W = path.join(__dirname, "../.."), MED = require(W + "/visite/medicaments.js"), S = (...x) => new Set(x);
const G = {}, guide = g => G[g] = G[g] || require(path.join(W, g, g + ".js"));
const vide = C => { const s = { type: "eval", abs: S() }; C.groupes.forEach(g => g.ch.forEach(c => { if (c.t === "multi") s[c.k] = S(); else if (c.t === "rx" || c.t === "meds") s[c.k] = []; else if (c.t === "nb") s[c.k] = null; else s[c.k] = ""; })); s.dxl = s.dxl || []; return s; };
const rx = id => { if (!MED.P[id]) throw Error("médicament " + id); return { id, dose: "", dep: "", rep: "", def: MED.P[id] }; };
function voir(g, dx, o) {
  const C = guide(g), s = Object.assign(vide(C), o); if (o.rx) s.rx = o.rx.map(rx); if (o.code) { o.code.split(" ").forEach(k => { if (!C.COD[k]) throw Error(g + " : code " + k); const c = C.COD[k].k; if (s[c] instanceof Set) s[c].add(k); else s[c] = k; }); delete s.code; }
  s.dxl = [dx]; s.dx = dx; const r = C.calc(s, { nb: String }), ch = (r.etapes || []).flatMap(e => e.choix || []);
  return { offert: ch.map(c => c.note || c.l).join("\n"), ecarte: (r.ecartes || []).map(e => e.t + " : " + e.m[0].t).join("\n"), garde: ch.flatMap(c => (c.av || []).map(a => a[0])).join("\n"), lignes: (r.lignes || []).flatMap(t => t.l.map(x => x.t)).join("\n") };
}
/* [nom, guide, diagnostic, patient, zone, doit contenir ("!" : ne doit pas contenir)] */
const A = { age: 45, sexe: "sf" }, E = { age: 7, poids: 24 }, V = { age: 78 };
const CAS = [
  ["allergie aux AINS : aucun AINS offert", "cephalee", "ten", { ...A, allx: "AINS (angiœdème)" }, "offert", "!Ibuprofène", "!Naproxène", "Acétaminophène"],
  ["allergie aux AINS : motif affiché", "cephalee", "ten", { ...A, allx: "AINS (angiœdème)" }, "ecarte", "Allergie inscrite : AINS ou aspirine"],
  ["aucune allergie : AINS offert", "cephalee", "ten", { ...A, allx: "Aucune connue" }, "offert", "Ibuprofène"],
  ["céphalée avant 18 ans : aucune dose d'adulte", "cephalee", "ten", { ...E }, "offert", "!mg PO"],
  ["vérapamil et insuffisance cardiaque", "toux", "hyp", { ...V, code: "arei" }, "garde", "dose à ajuster"],
  ["gabapentine, 7 ans", "toux", "hyp", { ...E }, "offert", "!Gabapentine"],
  ["pénicilline : amoxicilline-clavulanate écartée", "toux", "bbp", { ...E, allx: "pénicilline" }, "offert", "!Amoxicilline-clavulanate"],
  ["IPP d'adulte à 7 ans", "reflux", "bar", { ...E }, "offert", "!Pantoprazole 40 mg"],
  ["warfarine et ciprofloxacine : suivi du RNI dans la note", "urinaire", "prs", { age: 60, sexe: "sh", rx: ["warfarine"] }, "offert", "RNI 4 à 5 jours après le début (warfarine)"],
  ["citalopram déjà pris : pas de 2e antidépresseur", "abdomen", "sci", { ...A, rx: ["citalopram"] }, "offert", "!Citalopram", "!Amitriptyline"],
  ["amitriptyline à 78 ans : mise en garde", "abdomen", "sci", { ...V, sexe: "sh" }, "garde", "65 ans et plus : à éviter"],
  ["grossesse : aucune contraception d'urgence", "contraception-visite", "cou", { ...A, gross: "enc" }, "offert", "!Ulipristal", "!Lévonorgestrel", "!Stérilet"],
  ["grossesse : pas d'AINS", "rash", "nou", { ...A, gross: "enc" }, "offert", "!AINS"],
  ["allaitement : isotrétinoïne écartée", "rash", "acne", { ...A, gross: "alla" }, "ecarte", "Contre-indiqué pendant l'allaitement"],
  ["prévention de l'herpès à 7 ans", "rash", "em", { ...E }, "offert", "!Acyclovir en prévention"],
  ["fièvre, insuffisance cardiaque : acétaminophène seul", "fievre", "vfs", { ...V, code: "aicc" }, "offert", "Acétaminophène", "!Ibuprofène"],
  ["fièvre, ulcère : acétaminophène seul", "fievre", "vfs", { ...V, code: "aulc" }, "offert", "Acétaminophène", "!Ibuprofène"],
  ["saignement et insuffisance cardiaque : pas d'AINS", "saignement", "fib", { ...A, code: "aicc" }, "offert", "!Naproxène", "!buprofène"],
  ["mébendazole à 7 ans : même dose que l'adulte, permise", "selles", "oxy", { ...E }, "offert", "Mébendazole 100 mg"],
  ["phrase corrigée, pas effacée", "toux", "rhu", { ...A, allx: "ibuprofène" }, "lignes", "Acétaminophène au besoin ; pas d'AINS (allergie)"]
];
CAS[4][0] = "gabapentine et maladie du rein : dose à ajuster";
CAS.push(["vérapamil et insuffisance cardiaque", "cephalee", "clu", { ...A, code: "aicc" }, "offert", "!Vérapamil"]);
let n = 0, ko = 0; CAS.forEach(([nom, g, dx, o, z, ...att]) => { const r = voir(g, dx, o); att.forEach(a => { n++; const non = a[0] === "!", v = non ? a.slice(1) : a; if (r[z].includes(v) === non) { ko++; console.log("ÉCHEC « " + nom + " » : " + (non ? "contient" : "sans") + " « " + v + " » dans " + z + "\n" + r[z].slice(0, 400)); } }); });
/* note d'une seule plainte : des pistes et des urgences à écarter, jamais une page vide */
const LX = require(W + "/visite/lecture.js");
[["toux", "Femme de 81 ans\nRC : toux sèche depuis 4 mois", "Toux causée par un IECA", "Toux par reflux gastro-œsophagien"], ["thorax", "Homme de 55 ans\nRC : DRS depuis 2 jours", "Syndrome coronarien aigu", "Dissection de l'aorte", "Embolie pulmonaire"], ["vertige", "Homme de 60 ans\nRC : vertige depuis ce matin", "AVC ou AIT de la circulation postérieure", "Névrite vestibulaire"], ["humeur", "Femme de 33 ans\nRC : anxiété depuis 4 mois", "Trouble d'anxiété généralisée", "Trouble panique"], ["fievre", "Garçon de 3 ans\nRC : fièvre depuis 2 jours", "Méningite", "Fièvre sans foyer, infection virale probable"], ["cephalee", "Femme de 30 ans\nRC : céphalée depuis 2 jours", "Hémorragie sous-arachnoïdienne"]].forEach(([g, note, ...att]) => {
  const C = guide(g), s = vide(C), o = LX.lire(note, C); Object.entries(o.v).forEach(([k, v]) => { s[k] = typeof v === "string" && /^[\d.,]+$/.test(v) ? +v.replace(",", ".") : v; }); s.abs = new Set(o.abs); s.rx = []; s.dxl = []; s.dx = "";
  const p = C.calc(s, { nb: String }).dx.pistes, noms = [...p.urg, ...p.l].map(x => x.n); att.forEach(a => { n++; if (!noms.includes(a)) { ko++; console.log("ÉCHEC plainte seule, " + g + " : sans « " + a + " »\n" + noms.join(" ; ")); } });
});
/* guides à cartes et visite complète : une allergie inscrite retire le médicament (et la classe quand l'INESSS l'écrit) */
const N2 = require(W + "/visite/niveau2.js"), SX = require(W + "/visite/securite.js");
[["hta", { type: "diag", tas: 152, tad: 94, tbs: 148, tbd: 92 }, "ramipril (angiœdème)", ["Amlodipine", "Indapamide"], ["Irbésartan", "Ramipril", "Périndopril"]], ["hta", { type: "diag", tas: 152, tad: 94, tbs: 148, tbd: 92 }, "Coversyl : toux", ["Irbésartan/HCTZ"], ["Périndopril", "Ramipril"]],
  ["hta", { type: "diag", tas: 152, tad: 94, tbs: 148, tbd: 92 }, "hydrochlorothiazide", ["Telmisartan/amlodipine"], ["Irbésartan/HCTZ", "Hydrochlorothiazide"]], ["hta", { type: "diag", tas: 152, tad: 94, tbs: 148, tbd: 92 }, "tolère bien le ramipril", ["Ramipril"], []],
  ["diabete", { type: "diag", hba: 8.4, hb2: 8.2 }, "intolérance à la metformine", [], ["Metformine"]]].forEach(([g, rep, al, oui, non]) => {
  const b = require(W + "/" + g + "/" + g + ".js"), C = N2(b, require(W + "/" + g + "/plus.js")), s = Object.assign(vide(C), { abs: new Set(), sn: new Set(), neg: new Set() }, rep, { alg: "aoui", algx: al }); C.groupes.forEach(x => x.ch.forEach(c => { if (c.t === "meds" || c.t === "rx") s[c.k] = s[c.k] && s[c.k].length ? s[c.k] : []; }));
  const r = C.calc(s, { nb: String }), vus = (r.options || []).flatMap(o => o.cartes.map(c => c.t)).concat((r.etapes || []).flatMap(e => (e.choix || []).map(c => c.l))).join(" ; ");
  oui.forEach(a => { n++; if (!vus.includes(a)) { ko++; console.log("ÉCHEC " + g + ", « " + al + " » : devrait offrir " + a + "\n" + vus.slice(0, 400)); } }); non.forEach(a => { n++; if (vus.includes(a)) { ko++; console.log("ÉCHEC " + g + ", « " + al + " » : offre encore " + a + "\n" + vus.slice(0, 400)); } });
});
/* lecture d'une note : entourage, négation, « œ », grossesse et dates sans rapport. [guide, phrase, champ, valeur attendue ("" : rien de coché)] */
const niv = g => { const b = require(W + "/" + g + "/" + g + ".js"); return N2(b, require(W + "/" + g + "/plus.js")); };
[["hta", "Sœur avec diabète", "atcd", ""], ["hta", "Conjoint fumeur", "h_tab", ""], ["hta", "pas fumeuse", "h_tab", "tnon"], ["hta", "fumeuse", "h_tab", "tact"], ["hta", "ne fume plus", "h_tab", "tex"], ["hta", "enceinte de 12 semaines", "gros", "gros_oui"], ["hta", "pas enceinte", "gros", ""], ["hta", "projet de grossesse", "gros", "gros_oui"], ["hta", "ramipril augmenté il y a 6 semaines", "delai", "delai_ok"], ["hta", "Opérée il y a 3 semaines", "delai", ""], ["hta", "œdème des chevilles", "eff", "eff_oed"],
  ["diabete", "veut tomber enceinte", "gros", "gros_proj"], ["asthme", "pas enceinte", "gro", ""], ["asthme", "enceinte de 12 semaines", "gro", "gro_gro"], ["asthme", "pas exposée à la fumée secondaire", "tab", ""], ["menopause", "Travaille de nuit", "qv", ""], ["menopause", "Dernier rendez-vous il y a 3 mois", "cyc", ""],
  ["toux", "RDV il y a 2 mois, toux depuis 2 jours", "dur", "du1"], ["fatigue", "Marche 30 minutes par jour", "atcd", ""], ["humeur", "N'a jamais fumé", "psyt", ""], ["thorax", "douleur, sœur avec HTA", "atcd", ""]].forEach(([g, t, k, v]) => {
  const C = fsx.existsSync(W + "/" + g + "/plus.js") ? niv(g) : guide(g), o = LX.lire("Femme de 50 ans\nHMA :\n- " + t, C).v[k], x = o == null ? "" : typeof o === "string" ? o : [...o].join(" "); n++; if (x !== v) { ko++; console.log("ÉCHEC lecture, " + g + " « " + t + " » : " + k + " = « " + x + " », attendu « " + v + " »"); } });
{ const o = LX.lire("Femme de 50 ans\nHMA :\n- Sœur malade, œdème des chevilles", guide("toux")); n++; if (!/Sœur malade, œdème/.test(JSON.stringify(o.texte))) { ko++; console.log("ÉCHEC : « œ » perdu dans la note", JSON.stringify(o.texte)); } }
console.log(ko ? ko + " échec(s)" : n + " attentes vérifiées, aucune erreur"); process.exitCode = ko ? 1 : 0;
