/* Cas de la visite périodique : données communes transmises aux guides, suivis courts, dates des derniers examens. Patients inventés. */
const MED = require("../../../visite/medicaments.js");
module.exports = C => {
  const SY = Object.fromEntries(C.PB.map(x => [x[0], x[2]])), A = new Date(2026, 11, 30);
  const rx = l => l.split(" ; ").filter(Boolean).map(x => { const [m, dep, rep] = x.split("|"), i = m.indexOf(" "), id = i < 0 ? m : m.slice(0, i); if (!MED.P[id]) throw Error("médicament " + id); return { id, dose: i < 0 ? "" : m.slice(i + 1), dep: dep || "", rep: rep || "", def: MED.P[id] }; });
  /* pt("sf 68", "hta db", "ramipril 10 mg DIE", {champs}) ; les ensembles s'écrivent en liste */
  const pt = (qui, pb, meds, o = {}) => { const [sexe, age] = qui.split(" "), s = { type: "emp", sexe, age: +age, rx: rx(meds || ""), auj: A, dates: {} }; pb.split(" ").filter(Boolean).forEach(k => { if (!SY[k]) throw Error(k); const f = "pb" + SY[k]; (s[f] = s[f] || new Set()).add("p_" + k); }); Object.entries(o).forEach(([k, v]) => { s[k] = Array.isArray(v) ? new Set(v) : v; }); return s; };
  const D = (o, d) => Object.assign({}, o, { dates: d });
  return [
    ["HTA non maîtrisée, TA partagée", pt("sf 68", "hta", "ramipril 10 mg DIE ; amlodipine 5 mg DIE", { tas: 148, tad: 82, dfg: 68, kal: 4.4 }), "HTA → Cible non atteinte (att)", "HTA, cible non atteinte", "Ramipril 10 mg DIE à 20 mg DIE", "!TA à inscrire"],
    ["HTA sans TA", pt("sf 68", "hta", ""), "HTA → TA à inscrire"],
    ["diabète et HTA : TA et statine sans doublon", pt("sf 68", "hta db dys", "metformine 500 mg BID ; rosuvastatine 10 mg DIE", { tas: 148, tad: 82, a1c: 7.8, ldl: 2.6, dfg: 68 }), "Diabète de type 2 → Cible non atteinte", "Dyslipidémie → C-LDL 2,6 mmol/L (att)", "!TA à traiter", "!Intensifier la statine, ou", "!Inscrire la dose : metformine", "!FINDRISC"],
    ["diabète seul : statine proposée", pt("sh 60", "db", "metformine 500 mg BID", { a1c: 6.8, ldl: 3.1, dfg: 80 }), "Protection cardiovasculaire", "Statine : Indiquée"],
    ["hypothyroïdie équilibrée", pt("sf 50", "thy", "levothyroxine 75 mcg DIE", { tsh: 2.1 }), "Hypothyroïdie, bien équilibrée", "TSH dans 12 mois"],
    ["hypothyroïdie, TSH haute et prise irrégulière", pt("sf 50", "thy", "levothyroxine 75 mcg DIE", { tsh: 9, obs: "oirr", obsq: ["q_thy"] }), "Hypothyroïdie → TSH 9", "!Même dose"],
    ["FA anticoagulée, dose d'apixaban", pt("sh 72", "fa ic", "apixaban 5 mg BID ; bisoprolol 5 mg DIE", { fc: 66, pds: 82, creat: 130, dfg: 48 }), "Fibrillation auriculaire anticoagulée", "Dose vérifiée : 5 mg BID", "Clairance (Cockcroft-Gault) : 53"],
    ["FA, apixaban à réduire", pt("sf 84", "fa", "apixaban 5 mg BID", { pds: 52, creat: 90, dfg: 50 }), "2,5 mg BID"],
    ["FA sans anticoagulant à 72 ans", pt("sh 72", "fa", ""), "CHADS-65"],
    ["goutte au-dessus de la cible", pt("sh 60", "gou", "allopurinol 100 mg DIE", { urat: 480 }), "Urate au-dessus de la cible", "Augmenter allopurinol"],
    ["MPOC à préciser", pt("sh 70", "mpo", "tiotropium"), "MPOC"],
    ["dépression sous sertraline, réponse partielle", pt("sf 40", "dep", "sertraline 100 mg DIE|a4|par", { hum_phq: 12, hum_phq0: 18 }), "Anxiété et dépression", "PHQ-9", "Sertraline (Zoloft) 100 mg DIE : réponse partielle", "!probable"],
    ["idées suicidaires avec plan", pt("sf 40", "dep", "sertraline 100 mg DIE|a4|par", { hum_sui: ["hum_idsu", "hum_plan"] }), "Idées suicidaires avec plan"],
    ["douleur thoracique récente", pt("sh 62", "hta", "", { plt: ["s_dth"], dthm: "dt12" }), "ECG tout de suite"],
    ["douleur thoracique ancienne", pt("sh 62", "", "", { plt: ["s_dth"], dthm: "dtn" }), "Douleur thoracique : préciser", "!ECG tout de suite"],
    ["dépistage, femme de 55 ans", pt("sf 55", ""), "Mammographie de dépistage (PQDCS) → à dater", "RSOSi → à dater", "Test VPH de dépistage → à dater", "Shingrix"],
    ["dates : dû, à jour, à prévoir", D(pt("sf 55", ""), { sein: "2024-05", ccr_moyen: "2025-06", col_vph: "2022-02" }), "Mammographie de dépistage (PQDCS) → Dû", "RSOSi → À jour jusqu'en juin 2027", "Test VPH de dépistage → À prévoir en février 2027", "Dû, date du dernier : mammographie"],
    ["date en année seulement", D(pt("sf 55", ""), { sein: "2024", col_vph: "2023" }), "Mammographie de dépistage (PQDCS) → Dû", "Test VPH de dépistage → À jour"],
    ["vaccin fait une seule fois", D(pt("sf 72", ""), { v_dt: "2010", v_grippe: "2026-10", v_covid: "2025-11" }), "Rappel dT → Fait", "Vaccin contre la grippe → Fait cette saison", "Vaccin contre la COVID-19 → Dû"],
    ["grippe de l'hiver dernier", D(pt("sf 72", ""), { v_grippe: "2026-01" }), "Vaccin contre la grippe → Dû"],
    ["hystérectomie : pas de VPH", pt("sf 55", "", "", { cond: ["c_hysterectomie"] }), "!Test VPH de dépistage →"],
    ["fumeur de 60 ans, 20 ans de tabac", pt("sh 60", "", "", { tab: "tact", t20: "t20o" }), "Tomodensitométrie thoracique", "Arrêt tabagique"],
    ["jeune sans problème", pt("sh 25", ""), "TAAN chlamydia", "!RSOSi"],
    ["analyses datées : rien à refaire", pt("sf 68", "db irc", "metformine 500 mg BID", { a1c: 6.9, dfg: 50, rac: 1.2, dlab: "décembre 2026" }), "DFGe, RAC et potassium → À jour", "HbA1c → À jour", "!DFGe et RAC → "],
    ["activité, alcool", pt("sf 45", "", "", { act: 60, alc: 8 }), "Bouger davantage", "Boire moins d'alcool"],
    ["contraception combinée et HTA", pt("sf 36", "hta con", "", { con_met: "coc", tas: 150, tad: 95 }), "Contraception", "HTA"],
    ["maladie coronarienne : seuil de prévention secondaire", pt("sh 66", "cor dys", "atorvastatine 80 mg DIE", { ldl: 2.0 }), "prévention secondaire", "1,8"],
    ["triptan et maladie coronarienne", pt("sf 58", "mig cor", "sumatriptan 100 mg PRN"), "riptan"],
    ["cinq médicaments", pt("sf 75", "hta", "ramipril 10 mg ; amlodipine 5 mg ; metformine 500 mg ; pantoprazole 40 mg ; quetiapine 25 mg", { tas: 125, tad: 70 }), "5 médicaments"],
    ["ostéoporose", pt("sf 72", "ost", "alendronate 70 mg par semaine", { ost_dur: 6 }), "Ostéoporose"],
    ["obésité sans IMC", pt("sf 45", "obe", ""), "Obésité"],
    ["plaintes numérotées dans l'impression", pt("sf 45", "thy", "", { plt: ["s_fat", "s_cep"], tsh: 2 }), "Fatigue, à préciser", "Céphalées, à préciser"]
  ];
};
