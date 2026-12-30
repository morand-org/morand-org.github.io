/* Moteur du bilan périodique : indicateurs dérivés du profil (voir DERIVES dans outils/bilan/data.py) et règles applicables. Sert à /bilan/ et à
   /periodique/. Règles : donnees.js. */
(function (r) {
  "use strict";
  const PREVOIR_ANS = 10;
  function contexte(p) {
    const f = new Set(p.cases), a = p.age, F = p.sexe === "F", H = p.sexe === "H", has = x => f.has(x);
    if (F) f.add("F");
    if (H) f.add("H");
    if (F && !has("hysterectomie") && !has("jamais_actif")) f.add("col");
    if (has("fam_ccr")) {
      const n = p.det.ccr_niv;
      f.add(n === "leger1" || n === "leger2" ? "ccr_leger" : n === "modere" ? "ccr_modere" : n === "genetique" ? "ccr_genet" : "ccr_np");
    }
    if (has("fam_sein") && p.det.sein_niv === "fort") f.add("sein_fort");
    if (has("db2") || has("irc") || has("chronique")) f.add("pneumo_eleve");
    if (a >= 65 || ["db2", "irc", "chronique", "immuno", "pneumo_te", "mcv", "rpa", "chsld", "sante"].some(has)) f.add("vacc_gratuit");
    if (has("mcv") || (has("dyslip") && p.det.lip_niv === "secondaire")) f.add("statine_sec");
    else if (has("dyslip")) f.add("statine_prim");
    if (has("db2") && p.det.db_metf === "metformine") f.add("metformine");
    if (has("hypothyro") && p.det.thy_niv === "ajust") f.add("thyro_ajust");
    const naissance = new Date().getFullYear() - a;
    f.add(naissance >= 1980 ? "ne_1980" : naissance >= 1970 ? "ne_1970" : "ne_avant");
    if (naissance >= 1950 && naissance <= 1969) f.add("boomer");
    if ((F && a >= 40 && a <= 64) || (H && a >= 40 && a <= 69)) f.add("dmo_tot");
    if (H && !has("fam_prostate") && a >= 40 && (a < 55 || a > 69 || has("esperance"))) f.add("aps_hors");
    if (has("fracture") && !has("osteo") && a >= 50 && ((F && a < 65) || (H && a < 70))) f.add("frax_fracture");
    if (a >= 21 && a <= 45 && !has("immuno") && !(has("harsah") && a <= 26)) f.add("vph_temp");
    if (F && (a >= 65 || has("fam_aaa"))) f.add("aaa_f");
    return { f, age: a, sexe: p.sexe, ccrDebut: p.ccrAge ? Math.min(40, p.ccrAge - 10) : 40 };
  }

  // true : la règle s'applique; {debut} : seule la borne d'âge minimale manque; false : ne s'applique pas.
  function tester(si, c) {
    if (si.sexe && si.sexe !== c.sexe) return false;
    if (si.tous && !si.tous.every(x => c.f.has(x))) return false;
    if (si.un && !si.un.some(x => c.f.has(x))) return false;
    if (si.aucun && si.aucun.some(x => c.f.has(x))) return false;
    if (si.age) {
      const min = si.age[0] === "ccr_debut" ? c.ccrDebut : si.age[0], max = si.age[1];
      if (max != null && c.age > max) return false;
      if (min != null && c.age < min) return { debut: min };
    }
    return true;
  }

  function evaluer(c, B) {
    const faire = [], non = [];
    let prevoir = [];
    B.regles.forEach(r => {
      const t = tester(r.si, c);
      if (t === true) (r.statut === "non" ? non : faire).push(r);
      else if (t && r.statut === "faire" && r.prevoir && t.debut - c.age <= PREVOIR_ANS) prevoir.push({ r, debut: t.debut });
    });
    const faits = new Set(faire.map(r => r.id));
    prevoir = prevoir.filter(p => !(p.r.pas_si || []).some(x => faits.has(x))).sort((a, b) => a.debut - b.debut);
    return { faire, prevoir, non };
  }

  const ajouts = (r, c) => (r.ajouts || []).filter(([cond]) => tester(cond, c) === true).map(([, t]) => t);
  const M = { contexte, tester, evaluer, ajouts, PREVOIR_ANS };
  if (typeof module === "object" && module.exports) module.exports = M; else r.BILAN_MOTEUR = M;
})(typeof window !== "undefined" ? window : globalThis);
