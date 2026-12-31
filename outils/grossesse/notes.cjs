/* Notes inventées pour la lecture (grossesse/note.js) : [note, attendu]. Aucune vraie patiente. Lancer : node outils/grossesse/notes.cjs */
const N = [
  ["Femme de 31 ans, G2P1A0, 28 3/7 sem\nRC : suivi de grossesse\nRx : Synthroid 75 mcg die, multivitamine\nATCD : hypothyroïdie, césarienne 2022\nAllergies : aucune\nHMA : bébé bouge bien. Pas de PL, PS ni CU. Pas de céphalée ni de trouble visuel. Pas de prurit. Reflux après les repas. Humeur bonne.\nEP : TA 112/68, poids 74 kg, HU 28 cm, BCF 145",
    { type: "suivi", nb: "sem=28 jours=3 age=31 g=2 p=1 a=0 tas=112 tad=68 poids=74 hu=28 bcf=145", q: "mf=ok pl=non ps=non cu=non pe=non prurit=non humeur=ok", c: "hypothyroidie cesar !hta_chr !maladie", inc: "reflux !cephalee", rx: "levothyroxine" }],
  ["F 37 ans G1P0A0, 9+2 sem. 1re visite de grossesse. IMC 33. Prend candesartan 8 mg pour HTA et sertraline 50 mg pour TAG. Nausées légères, pas de saignement. Fume 10 cigarettes par jour. Mère : prééclampsie. TA 138/86.",
    { type: "init", nb: "sem=9 jours=2 age=37 g=1 p=0 imc=33 tas=138", q: "novo=leg ps=non", c: "hta_chr humeur_atcd tabac fam_pe !atcd_pe", rx: "candesartan sertraline" }],
  ["Visite post-partum 6 semaines, accouchement vaginal le 12 novembre. 29 ans. DG à l'insuline. Allaitement exclusif, crevasses. Lochies terminées. Humeur stable. Contraception à discuter. TA 118/72",
    { type: "pp", nb: "age=29 tas=118 !sem", q: "pp_saign=non pp_allait_q=pb humeur=ok !pl", c: "pp_dg pp_allait !pp_hta" }],
  ["28 ans, G3P1A1, DPA 2027-03-14\nSuivi. Diminution des mouvements depuis hier. Contractions aux 10 minutes. Pas de perte de liquide. Pas de fièvre. Contact varicelle il y a 3 jours, non immune.\nTA 150/96, présentation en siège",
    { mode: "dpa", type: "suivi", q: "mf=bas cu=oui pl=non fievre=non", exp: "x_varicelle", nb: "tas=150 tad=96 g=3", pres: "non" }],
  ["Femme 26 ans\nEnceinte de 16 semaines, G1P0\nRx : Épival 500 mg BID, acide folique\nATCD : épilepsie\nHDV : ne fume pas, pas d'alcool\nHMA : pas de saignement, nausées résolues, dysurie depuis 2 jours, pertes vaginales blanches et prurit vulvaire\nTA 104/62",
    { type: "", nb: "sem=16 !jours age=26", c: "maladie atn !tabac !substances", q: "ps=non uri=oui vag=oui novo=non", rx: "acidevalproique" }],
  ["G4T2P1A0V3, 35 sem, 33 ans. Suivi. Rh négatif. Jumeaux. Ferritine basse. Lombalgie. Pas de CU, bon MF. Céphalalgies absentes. TA 126/80, HU 37, tête en bas.",
    { nb: "sem=35 g=4 p=3 a=0 hu=37", c: "rh_neg multiple", inc: "fer dos", q: "cu=non mf=ok", pres: "ceph" }]
];
function verifier(A) {
  const E = [], liste = (x, l, quoi, n) => (x || "").split(" ").filter(Boolean).forEach(k => { const non = k[0] === "!", c = non ? k.slice(1) : k; if (l.includes(c) === non) E.push("note " + n + " : " + quoi + " " + k); });
  N.forEach(([t, a], i) => { const o = A.lire(t), n = i + 1, dit = (q, x, y) => { if (y !== undefined && x !== y) E.push("note " + n + " : " + q + " « " + x + " » au lieu de « " + y + " »"); };
    dit("type", o.type, a.type); dit("mode", o.mode, a.mode); dit("présentation", o.pres, a.pres); const paires = x => Object.keys(x).flatMap(k => [k, k + "=" + x[k]]);
    liste(a.nb, paires(o.nb), "mesure", n); liste(a.q, paires(o.q), "réponse", n); liste(a.c, o.c, "profil", n); liste(a.inc, o.inc, "plainte", n); liste(a.exp, o.exp, "exposition", n); liste(a.rx, o.rx.map(x => x.id), "médicament", n); });
  const M = require("../../visite/medicaments.js"), C = new Set(M.L.flatMap(m => m.cl)); A.REGLES.forEach(g => { (g.m || []).forEach(k => { if (!M.P[k]) E.push("médicament inconnu : " + k); }); (g.cl || []).forEach(k => { if (!C.has(k)) E.push("classe inconnue : " + k); }); });
  return E;
}
module.exports = { N, verifier };
if (require.main === module) { const e = verifier(require("../../grossesse/note.js")); console.log(e.length ? e.join("\n") : N.length + " notes lues sans erreur"); process.exit(e.length ? 1 : 0); }
