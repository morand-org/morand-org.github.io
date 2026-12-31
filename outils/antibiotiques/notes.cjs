/* Notes inventées : raison, situation et profil attendus de la lecture (antibiotiques/note.js). [note, attendu] */
const s = x => [...x].sort().join(" ");
module.exports = [
  ["ID: Garçon de 3 ans, 15 kg\nRC: otalgie droite\nAllergies: aucune\nHMA: Fièvre à 38,4 depuis hier. Pas d'otorrhée.\nE/P: Tympan D bombant, non perforé.\nImpression: OMA droite\nPlan: amoxicilline", { r: "oma", v: "ns", age: 3, kg: 15, rx: "" }],
  ["Femme de 72 ans\nRC : dysurie\nRx : warfarine 4 mg die, ramipril 10 mg die\nATCD : FA, HTA, DB2\nAllergie : pénicilline (urticaire il y a 20 ans, immédiate)\nHMA : dysurie depuis 2 jours. Pas de fièvre.\nImpression : infection urinaire basse", { r: "cystite", pen: "ifa", md: "ieca warf", t: "card db" }],
  ["F 45 ans. Congestion nasale et douleur faciale depuis 12 jours. Fumeuse. Allergie : amoxicilline. Imp : sinusite modérée.", { r: "sinus", v: "mod", pen: "rns", t: "tabac", avis: 1 }],
  ["Homme de 68 ans, MPOC, ex-fumeur\nRx: Trelegy, simvastatine 20 mg\nHMA: Expectorations purulentes depuis 3 jours. A reçu azithromycine il y a 1 mois.\nDx : EAMPOC", { r: "eampoc", md: "statine", rec: "mac", t: "pulm" }],
  ["Homme de 24 ans. Écoulement urétral depuis 3 jours. Pas d'allergie. Imp : urétrite, chlamydia et gonorrhée à éliminer", { r: "cervicite", pen: "" }],
  ["Femme de 30 ans, enceinte de 20 semaines. Mordue par son chat à la main droite ce matin. Pas de rougeur ni pus. Allergie aux sulfas.", { r: "morsure", v: "chat", g: "t2", aut: "sul" }],
  ["Garçon 8 ans 26 kg, mal de gorge et fièvre depuis 2 jours. Pas de toux. Pas d'allergie", { r: "", propos: "pharyngite", kg: 26 }],
  ["H 55 ans\nRx: Celexa 20 mg, insuline Lantus\nHMA: Rougeur de la jambe G depuis 3 jours. Pas d'ATCD de SARM.\nImpression: 1- Cellulite jambe G", { r: "cellulite", v: null, md: "hypo qtm sero" }],
  ["Femme de 22 ans, asymptomatique. Dépistage : chlamydia positive, gonorrhée négative. Allaite.", { r: "chlamydia", al: true }],
  ["Homme 40 ans. Piqûre de tique à la cuisse, tique attachée plus de 24 h, retirée hier. Pas d'érythème migrant.", { r: "ppe" }],
  ["Homme de 80 ans. ATCD : IC, MPOC. Toux et fièvre depuis 4 jours. Vaccin contre le pneumocoque reçu. Impression : pneumonie. Allergie : pénicilline, anaphylaxie en 1990", { r: "pac", pen: "ana", t: "card pulm" }],
  ["Femme 65 ans, contact avec sa petite-fille qui a la grippe. Mal de gorge. Vaccinée contre influenza. Allergies : NKDA", { r: "", pen: "" }]
];
module.exports.verifier = A => module.exports.map(([n, x]) => { const o = A.lire(n), id = o.raisons[0] || "", y = { r: id, v: id ? o.sit(id) : null, age: o.age, kg: o.kg, pen: o.pen, md: s(o.md), t: s(o.t), rec: s(o.r), aut: s(o.aut), g: o.g, al: o.al, propos: o.propos.join(" "), avis: o.avis.length, rx: o.rx.map(z => z.id).join(" ") }; const l = Object.keys(x).filter(k => x[k] !== y[k]).map(k => k + " : « " + y[k] + " » au lieu de « " + x[k] + " »"); return l.length ? n.slice(0, 50) + " → " + l.join(", ") : ""; }).filter(Boolean);
