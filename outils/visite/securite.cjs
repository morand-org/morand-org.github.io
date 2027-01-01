/* Essais du filet de sécurité commun (visite/securite.js) sur les vrais guides : node outils/visite/securite.cjs. Patients inventés. */
const path = require("path"), W = path.join(__dirname, "../.."), MED = require(W + "/visite/medicaments.js"), S = (...x) => new Set(x);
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
console.log(ko ? ko + " échec(s)" : n + " attentes vérifiées, aucune erreur"); process.exitCode = ko ? 1 : 0;
