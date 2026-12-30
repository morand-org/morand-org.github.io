/* Guide de visite : asthme, dès 1 an. Base : outil de l'INESSS (septembre 2023, révisé en décembre 2023). Posologies : BC Guidelines (2023). Exacerbation : INESSS, Société canadienne de pédiatrie (2021) et GINA (2026).
   Toute conduite porte sa source. */
(function () {
  "use strict";
  const U = "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Usage_optimal/", B = "https://www2.gov.bc.ca/assets/gov/health/practitioner-pro/bc-guidelines/";
  const SRC = {
    tab: ["INESSS, cessation tabagique", "oct. 2026", "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Medicaments/Outil_Cessation_tabagique_INESSS.pdf"],
    bda: ["Santé Canada, base de données", "nov. 2026", "https://health-products.canada.ca/dpd-bdpp/info?lang=fra&code=92309"],
    out: ["INESSS, asthme", "déc. 2023", U + "Asthme_Outil_prise_en_charge_VF.pdf"],
    rap: ["INESSS, asthme, rapport en soutien", "sept. 2023", U + "INESSS_Asthme_GN.pdf"],
    med: ["BC Guidelines, asthme, tableau des médicaments", "juill. 2023", B + "asthma_appendix_c.pdf"],
    bc: ["BC Guidelines, asthme", "juill. 2023", B + "asthma_final.pdf"],
    sct: ["Société canadienne de thoracologie, asthme", "2021", "https://cts-sct.ca/wp-content/uploads/2022/01/Corrected-Ver_2021_CTS_CPG-DiagnosisManagement_Asthma.pdf"],
    apq: ["APPSQ, boîte à outils sur l'asthme", "févr. 2025", "https://appsq.org/wp-content/uploads/2025/03/Asthme-boite-a-outil-a-copier-Google-Documents.pdf"],
    scp: ["Société canadienne de pédiatrie, exacerbation", "oct. 2021", "https://cps.ca/en/documents/position/managing-an-acute-asthma-exacerbation"],
    sc1: ["Société canadienne de pédiatrie, algorithme", "oct. 2021", "https://cps.ca/uploads/documents/Figure_1._Clinical_pathways_for_asthma_exacerbation_.pdf"],
    sc2: ["Société canadienne de pédiatrie, doses", "oct. 2021", "https://cps.ca/uploads/documents/Table_2._Medications_and_dosages_for_acute_asthma_treatments_by_health_care_providers_in_children_older_than_1_year_.docx_.pdf"],
    gin: ["GINA", "mai 2026", "https://ginasthma.org/wp-content/uploads/2026/05/GINA-2026-Strategy-Report-WMS.pdf"],
    rmo: ["INESSS, décision sur le montélukast", "nov. 2026", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription.html"],
    brz: ["Monographie de Breztri", "nov. 2026", "https://pdf.hres.ca/dpd_pm/00086835.PDF"], brd: ["Santé Canada, Breztri 160/14,4/5", "déc. 2026", "https://health-products.canada.ca/dpd-bdpp/info?lang=fra&code=107547"],
    ene: ["INESSS, Enerzair", "décision du 2 juill. 2025", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/enerzair-breezhaler-asthme-7309.html"],
    enm: ["Monographie d'Enerzair", "Santé Canada", "https://pdf.hres.ca/dpd_pm/00063748.PDF"],
    ate: ["Monographie d'Atectura", "nov. 2021", "https://pdf.hres.ca/dpd_pm/00063537.PDF"],
  };
  const DI = { p: "Poudre sèche", a: "Aérosol-doseur", b: "Bruine légère", c: "Comprimé" }, REG = "Régulière", EXC = "Médicament d'exception, code RE41";
  /* Dose quotidienne maximale (mcg) des catégories faible et moyenne : INESSS, annexe 1. p : 5 ans et moins ; e : 6 à 11 ans ; a : 12 ans et plus. */
  const T = { fp: { p: [199, 250], e: [200, 400], a: [250, 500] }, bud: { e: [400, 800], a: [400, 800] }, cic: { p: [100, 200], e: [200, 400], a: [200, 400] }, ff: { a: [100, 199] }, mom: { e: [100, 399], a: [200, 400] }, bec: { p: [100, 200], e: [200, 400], a: [200, 500] }, ate: { a: [80, 160] } };
  const M = [], A = (g, v, l, o, d) => M.push(Object.assign({ g, v, l, d: Object.keys(d), q: d, c: "" }, o));
  A("Secours", "salb", "Salbutamol, aérosol-doseur", { c: "baca", f: "a", min: 1, r: REG, s: "med#1" }, { "100 mcg, 1 à 2 inhalations au besoin": 0 });
  A("Secours", "terb", "Terbutaline", { c: "baca", f: "p", min: 6, r: REG, s: "med#1" }, { "500 mcg, 1 inhalation au besoin": 0 });
  A("CSI-formotérol", "budf", "Budésonide/formotérol", { c: "form", f: "p", min: 6, r: "Médicament d'exception, code RE41 ou RE479", s: "out#7" }, { "200/6 mcg, 1 à 2 inhalations au besoin": 2, "200/6 mcg, 1 inhalation BID et 1 inhalation au besoin": 3, "200/6 mcg, 2 inhalations BID et 1 inhalation au besoin": 4, "100/6 mcg, 1 inhalation DIE et 1 inhalation au besoin": 3, "100/6 mcg, 1 inhalation BID et 1 inhalation au besoin": 4 });
  A("CSI", "fph", "Propionate de fluticasone, aérosol-doseur", { c: "csi", m: "fp", f: "a", min: 1, r: REG, s: "med#4" }, { "50 mcg BID": 100, "100 mcg BID": 200, "125 mcg BID": 250, "250 mcg BID": 500, "500 mcg BID": 1000 });
  A("CSI", "fpd", "Propionate de fluticasone, poudre sèche", { c: "csi", m: "fp", f: "p", min: 6, r: REG, s: "med#4" }, { "100 mcg BID": 200, "200 mcg BID": 400, "250 mcg BID": 500, "500 mcg BID": 1000 });
  A("CSI", "bud", "Budésonide", { c: "csi", m: "bud", f: "p", min: 6, r: REG, s: "med#2" }, { "100 mcg BID": 200, "200 mcg BID": 400, "400 mcg BID": 800, "800 mcg BID": 1600 });
  A("CSI", "cic", "Ciclésonide", { c: "csi", m: "cic", f: "a", min: 1, r: REG, s: "med#3" }, { "100 mcg DIE": 100, "200 mcg DIE": 200, "400 mcg DIE": 400, "400 mcg BID": 800 });
  A("CSI", "ffu", "Furoate de fluticasone", { c: "csi", m: "ff", f: "p", min: 12, r: REG, s: "med#3" }, { "100 mcg DIE": 100, "200 mcg DIE": 200 });
  A("CSI", "mom", "Furoate de mométasone", { c: "csi", m: "mom", f: "p", min: 6, fin: 1, r: "Régulière pour 200 et 400 mcg; 100 mcg non couvert", s: "med#4" }, { "100 mcg DIE": 100, "200 mcg DIE": 200, "400 mcg DIE": 400, "400 mcg BID": 800 });
  A("CSI", "bec", "Béclométhasone", { c: "csi", m: "bec", f: "a", min: 1, r: REG, s: "med#2" }, { "50 mcg BID": 100, "100 mcg BID": 200, "200 mcg BID": 400, "400 mcg BID": 800 });
  A("CSI + BALA", "flsd", "Fluticasone/salmétérol, poudre sèche", { c: "csi bala", m: "fp", f: "p", min: 6, r: EXC, s: "med#6" }, { "100/50 mcg, 1 inhalation BID": 200, "250/50 mcg, 1 inhalation BID": 500, "500/50 mcg, 1 inhalation BID": 1000 });
  A("CSI + BALA", "flsa", "Fluticasone/salmétérol, aérosol-doseur", { c: "csi bala", m: "fp", f: "a", min: 12, r: EXC, s: "med#6" }, { "125/25 mcg, 2 inhalations BID": 500, "250/25 mcg, 2 inhalations BID": 1000 });
  A("CSI + BALA", "flvi", "Fluticasone/vilantérol", { c: "csi bala", m: "ff", f: "p", min: 18, r: EXC, s: "med#6" }, { "100/25 mcg, 1 inhalation DIE": 100, "200/25 mcg, 1 inhalation DIE": 200 });
  A("CSI + BALA", "moin", "Mométasone/indacatérol", { c: "csi bala", m: "ate", f: "p", min: 12, r: EXC, s: "ate#5" }, { "80/150 mcg, 1 capsule DIE": 80, "160/150 mcg, 1 capsule DIE": 160, "320/150 mcg, 1 capsule DIE": 320 });
  A("CSI + BALA", "mofo", "Mométasone/formotérol", { c: "csi bala", m: "mom", f: "a", min: 12, r: EXC, s: "med#7" }, { "100/5 mcg, 2 inhalations BID": 400, "200/5 mcg, 2 inhalations BID": 800 });
  A("Ajouts", "mont", "Montélukast", { c: "arlt", f: "c", min: 2, r: "Inscrit, section régulière", s: ["med#9", "rmo"] }, { "4 mg DIE": 0, "5 mg DIE": 0, "10 mg DIE": 0 });
  A("Ajouts", "salm", "Salmétérol", { c: "bala", f: "p", min: 6, r: REG, s: "apq#58" }, { "50 mcg, 1 inhalation BID": 0 });
  A("Ajouts", "tior", "Tiotropium, bruine légère", { c: "amla", f: "b", min: 18, r: REG, s: "med#7" }, { "2,5 mcg, 2 inhalations DIE": 0 });
  A("CSI + BALA + AMLA", "mgi", "Mométasone/glycopyrronium/indacatérol", { c: "csi bala amla", f: "p", min: 18, r: "Médicament d'exception", s: ["enm#5", "enm#4", "ene"] }, { "150/50/160 mcg, 1 capsule à inhaler DIE": 0 });
  const par = Object.fromEntries(M.map(m => [m.v, m])), a = (d, k) => d.c.split(" ").includes(k), grp = s => s.age == null ? null : s.age < 6 ? "p" : s.age < 12 ? "e" : "a";
  const cat = (m, q, g) => { const t = T[m] && T[m][g]; return !t ? 3 : q <= t[0] ? 1 : q <= t[1] ? 2 : 3; }, CA = ["", "faible", "moyenne", "haute"];

  const EV = "eval", SU = "suivi", EX = "exac", ON = [["non", "Non"], ["oui", "Oui"]], six = s => s.age != null && s.age >= 6, petit = s => s.age != null && s.age < 6 && s.age >= 1, mineur = s => s.age != null && s.age < 18 && s.age >= 1;
  const G = [
    { id: "g-pat", t: "Patient", nt: "Patient", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans", b: [0, 110], n: "Âge", i: "0 : moins de 1 an." },
      { k: "kg", t: "nb", l: "Poids", u: "kg", b: [5, 200], pas: 0.1, n: "Poids", types: EX, si: mineur },
      { k: "gro", t: "pil", l: "Grossesse ou allaitement", n: "Grossesse ou allaitement", si: s => s.age != null && s.age >= 12 && s.age < 56, o: [["non", "Non"], ["gro", "Grossesse"], ["all", "Allaitement"]] },
      { k: "tab", t: "pil", l: "Tabac, cannabis ou vapotage", n: "Tabac, cannabis ou vapotage", o: [["non", "Aucune exposition", "aucune exposition"], ["pas", "Exposition passive", "exposition passive"], ["act", "Usage actif", "usage actif"]] }] },
    { id: "g-sx", t: "Symptômes", nt: "Symptômes", types: EV, ch: [
      { k: "sx", t: "multi", l: "Symptômes", n: "Symptômes", seul: ["0"], o: [["0", "Aucun", "aucun"], ["sif", "Respiration sifflante"], ["ess", "Essoufflement ou difficulté respiratoire"], ["opp", "Oppression thoracique"], ["tou", "Toux"], ["exp", "Expectorations"]] },
      { k: "var", t: "multi", l: "Présentation", n: "Présentation", seul: ["0"], o: [["0", "Aucun de ces traits", "aucun trait typique"], ["var", "Variables dans le temps"], ["nui", "Pires la nuit ou au lever"], ["dec", "Effort, rire, air froid, irritants, allergènes", "déclenchés par l'effort, le rire, l'air froid, les irritants ou les allergènes"], ["vir", "Pires avec une infection virale"]] },
      { k: "frq", t: "pil", l: "Fréquence", n: "Fréquence", o: [["r", "Moins de 2 fois par mois"], ["m", "2 fois par mois ou plus"], ["j", "La plupart des jours"]] },
      { k: "rev1", t: "pil", l: "Réveil par l'asthme 1 fois par semaine ou plus", n: "Réveil par l'asthme 1 fois par semaine ou plus", o: ON },
      { k: "epi", t: "pil", l: "Épisodes de sifflement ou exacerbations non sévères, 12 mois", n: "Épisodes de sifflement ou exacerbations non sévères dans la dernière année", si: petit, o: [["0", "Moins de 3"], ["3", "3 ou plus"]] }] },
    { id: "g-spi", t: "Confirmation", nt: "Confirmation", types: EV, ch: [
      { k: "obs", t: "pil", l: "VEMS/CVF abaissé avant bronchodilatateur", n: "VEMS/CVF abaissé", si: six, o: ON, i: "Sous la limite inférieure normale. À défaut : sous 0,80 de 6 à 17 ans, sous 0,75 chez l'adulte." },
      { k: "rev", t: "pil", l: "Réversibilité", n: "Réversibilité", si: six, o: ON, i: "VEMS en hausse de 12 % ou plus, et de 200 ml ou plus chez l'adulte, après bronchodilatateur ou 4 semaines de traitement. DEP en hausse de 20 % ou plus : adulte seulement." },
      { k: "pro", t: "pil", l: "Test de provocation", n: "Test de provocation", si: six, o: [["neg", "Négatif"], ["pos", "Positif"]] },
      { k: "obp", t: "pil", l: "Obstruction constatée", n: "Obstruction constatée", si: petit, o: [["non", "Non"], ["pro", "Par un professionnel", "par un professionnel"], ["par", "Récit convaincant des parents", "récit convaincant des parents"]] },
      { k: "ess", t: "pil", l: "Réponse convaincante à l'essai de traitement", n: "Réponse convaincante à l'essai de traitement", si: petit, o: ON }] },
    { id: "g-ctl", t: "Maîtrise, 4 dernières semaines", nt: "Maîtrise dans les 4 dernières semaines", types: SU, normal: "Tout est maîtrisé", ch: [
      { k: "cj", t: "q", l: "Symptômes le jour", n: "Symptômes le jour", o: [["0", "2 jours par semaine ou moins"], ["1", "Plus de 2 jours par semaine"]] },
      { k: "cn", t: "q", l: "Symptômes la nuit", n: "Symptômes la nuit", o: [["0", "Moins d'une nuit par semaine, légers"], ["1", "1 nuit ou plus, ou non légers"]] },
      { k: "ca", t: "q", l: "Activité physique", n: "Activité physique", o: [["0", "Normale"], ["1", "Limitée"]] },
      { k: "ce", t: "q", l: "Exacerbations", n: "Exacerbations", o: [["0", "Aucune, ou non sévères et peu fréquentes"], ["1", "Sévères ou fréquentes"]] },
      { k: "cw", t: "q", l: "Absence du travail ou de l'école", n: "Absence du travail ou de l'école", o: [["0", "Aucune"], ["1", "Au moins une"]] },
      { k: "cs", t: "q", l: "Médicament de secours", n: "Médicament de secours", o: [["0", "2 doses par semaine ou moins"], ["1", "Plus de 2 doses par semaine"]] },
      { k: "cv", t: "pil", l: "VEMS ou DEP à 90 % ou plus du meilleur résultat", n: "VEMS ou DEP à 90 % ou plus du meilleur résultat", si: six, o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "dur", t: "pil", l: "Bien maîtrisé et sans exacerbation depuis", n: "Bien maîtrisé et sans exacerbation depuis", si: s => ["cj", "cn", "ca", "ce", "cw", "cs"].every(k => s[k] === "0"), o: [["c", "Moins de 3 mois"], ["l", "3 à 6 mois ou plus"]], i: "Y compris la période de l'année où les symptômes sont les plus présents." }] },
    { id: "g-ris", t: "Risque d'exacerbation, 12 derniers mois", nt: "Risque d'exacerbation, 12 derniers mois", ch: [
      { k: "sev", t: "pil", l: "Exacerbation sévère", n: "Exacerbation sévère", o: ON, i: "Corticostéroïde systémique, urgence ou hospitalisation." },
      { k: "fre", t: "pil", l: "Hospitalisation, soins intensifs ou exacerbations fréquentes", n: "Hospitalisation, soins intensifs ou exacerbations fréquentes", si: s => s.sev === "oui", o: [["non", "Non"], ["hos", "Hospitalisation"], ["usi", "Soins intensifs"], ["plu", "Exacerbations fréquentes"]] },
      { k: "bac", t: "pil", l: "Inhalateurs de BACA par année", n: "Inhalateurs de BACA par année", o: [["0", "0 à 2"], ["3", "3 à 12"], ["13", "Plus de 1 par mois"]] },
      { k: "fac", t: "multi", l: "Autres facteurs", n: "Autres facteurs", types: "eval suivi", seul: ["0"], o: [["0", "Aucun", "aucun"], ["vem", "VEMS abaissé"], ["all", "Exposition à un allergène ou à un irritant"], ["eos", "Éosinophiles de 0,3 x 10⁹/L ou plus"]], i: "VEMS abaissé : sous 60 % dès 12 ans; sous 60 à 80 % avant 12 ans." }] },
    { id: "g-dec", t: "Déclencheurs et comorbidités", nt: "Déclencheurs et comorbidités", types: "eval suivi", ch: [
      { k: "dec", t: "multi", l: "Déclencheurs", n: "Déclencheurs", seul: ["0"], o: [["0", "Aucun", "aucun"], ["eff", "Effort"], ["sai", "Allergène purement saisonnier"], ["aut", "Autre allergène"], ["tra", "Milieu de travail"], ["ain", "AINS ou aspirine", "AINS ou aspirine"], ["bet", "Bêtabloqueur"], ["inf", "Infections respiratoires"]] },
      { k: "com", t: "multi", l: "Comorbidités", n: "Comorbidités", seul: ["0"], o: [["0", "Aucune", "aucune"], ["rhi", "Rhinite, rhinosinusite ou polypes"], ["rgo", "Reflux gastro-œsophagien"], ["obe", "Obésité"], ["apn", "Apnée du sommeil"], ["psy", "Anxiété ou dépression"], ["mpo", "MPOC", "MPOC"], ["car", "Maladie coronarienne, arythmie ou HTA", "maladie coronarienne, arythmie ou HTA"]] }] },
    { id: "g-tx", t: "Traitement actuel", nt: "Traitement actuel", types: "suivi exac", ch: [
      { k: "tx", t: "meds", l: "Médicaments", liste: M, n: "Actuel", plus: "Ajouter un médicament" },
      { k: "dte", t: "pil", l: "Traitement d'entretien pris depuis 3 mois ou plus", n: "Traitement d'entretien pris depuis 3 mois ou plus", types: SU, o: ON },
      { k: "adh", t: "q", l: "Prise régulière", n: "Prise régulière", o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "tec", t: "q", l: "Technique d'inhalation adéquate, démontrée", n: "Technique d'inhalation adéquate", o: [["oui", "Oui"], ["non", "Non"]] }] },
    { id: "g-pre", t: "Préférence", nt: "Préférence", types: "eval suivi", si: s => s.age != null && s.age >= 12, ch: [
      { k: "pre", t: "pil", l: "Ce qui convient le mieux", n: "Préférence", o: [["a", "Un seul inhalateur, faible adhésion au CSI prévue"], ["b", "Bonne adhésion au CSI, ou inhalateur autre que poudre"]] }] },
    { id: "g-ep", t: "Exacerbation actuelle", nt: "Exacerbation actuelle", types: EX, ch: [
      { k: "vit", t: "multi", l: "Menace vitale", n: "Menace vitale", seul: ["0"], o: [["0", "Aucun signe", "aucun signe"], ["som", "Somnolence, confusion ou épuisement"], ["sil", "Silence auscultatoire"], ["cya", "Cyanose"]] },
      { k: "par", t: "pil", l: "Parole", n: "Parole", o: [["co", "Phrases complètes"], ["ph", "Phrases courtes"], ["mo", "Quelques mots"], ["im", "Ne peut ni parler ni boire", "ne peut ni parler ni boire"]] },
      { k: "mus", t: "q", l: "Muscles accessoires ou tirage", n: "Muscles accessoires ou tirage", o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "fr", t: "nb", l: "FR", u: "/ min", b: [5, 90], n: "FR" }, { k: "fc", t: "nb", l: "FC", u: "/ min", b: [30, 240], n: "FC" }, { k: "sat", t: "nb", l: "SpO₂", u: "%", b: [50, 100], n: "SpO₂" },
      { k: "dep", t: "nb", l: "DEP ou VEMS", u: "% prédit ou du meilleur", b: [5, 150], n: "DEP ou VEMS", si: six },
      { k: "pram", t: "nb", l: "PRAM", u: "/ 12", b: [0, 12], n: "PRAM", si: mineur, i: "SpO₂ : 95 et plus 0, 92 à 94 1, sous 92 2. Tirage sus-sternal : 2. Scalènes : 2. Entrée d'air : normale 0, réduite aux bases 1, à l'apex et aux bases 2, minime ou absente 3. Sifflements : absents 0, expiratoires 1, inspiratoires 2, audibles sans stéthoscope ou thorax silencieux 3." },
      { k: "cso", t: "multi", l: "Évolution", n: "Évolution", seul: ["0"], o: [["0", "Aucun de ces éléments", "ni persistance ni détérioration rapide"], ["per", "Symptômes persistants après 2 à 3 jours de traitement intensifié"], ["det", "Détérioration rapide"]] },
      { k: "rep", t: "pil", l: "Réponse au BACA après 1 heure", n: "Réponse au BACA après 1 heure", o: [["bon", "Améliorée"], ["ins", "Insuffisante"], ["agg", "Aggravation"]] },
      { k: "inf", t: "pil", l: "Pneumonie soupçonnée", n: "Pneumonie soupçonnée", o: ON }] },
    { id: "g-aut", t: "Autre", nt: "Autre", ch: [{ k: "aut", t: "txt", l: "Autre", n: "Autre" }] },
  ];

  function calc(s, { nb }) {
    const al = [], res = [], et = [], op = [], ec = [], su = [], ajoute = (n, t, x) => al.push({ n, t, s: x });
    const vrai = x => [...(x || [])].filter(y => y !== "0"), has = (k, v) => !!s[k] && s[k].has(v), tx = s.tx || [], ev = s.type === EV, sv = s.type === SU, ex = s.type === EX, g = grp(s);
    const pneu = (d, x) => ({ k: "spec", l: "Consultation en médecine spécialisée", d, note: "Consultation en médecine spécialisée (asthme)", s: x || "out#10" }), motifs = [];
    if (s.age == null) return { alertes: al, resume: res, etapes: et, options: op, ecartes: ec, suivi: su };
    if (s.age < 1) { ajoute("att", "Moins de 1 an : consultation en médecine spécialisée. Aucun traitement n'est proposé ici.", "out#10"); et.push({ t: "Avis", choix: [pneu("Enfant de moins de 1 an.")] }); return { alertes: al, resume: res, etapes: et, options: op, ecartes: ec, suivi: su, bebe: 1 }; }

    /* --- risque */
    const fr = []; if (s.sev === "oui") fr.push("exacerbation sévère dans l'année"); if (s.bac === "3" || s.bac === "13") fr.push("plus de 2 inhalateurs de BACA par année"); if (s.tab === "act" || s.tab === "pas") fr.push("tabac, cannabis ou vapotage"); if (has("fac", "vem")) fr.push("VEMS abaissé"); if (has("fac", "all")) fr.push("allergène ou irritant"); if (has("fac", "eos")) fr.push("éosinophiles élevés");
    const maj = t => t.charAt(0).toUpperCase() + t.slice(1);
    if (s.bac === "13") ajoute("att", "Plus de 1 inhalateur de BACA par mois : risque de mortalité accru.", "out#5");
    if (has("dec", "bet")) ajoute("att", "Bêtabloqueur : déclencheur possible, à réévaluer.", "out#3"); if (has("dec", "ain")) ajoute("att", "AINS ou aspirine : déclencheur possible, à éviter.", ["out#3", "bc#5"]);
    if (tx.some(m => m.v === "mom")) ajoute("info", "Mométasone inhalée seule : vente cessée au Canada en 2026. Prévoir un autre CSI.", "bda");
    if (has("dec", "tra")) motifs.push("asthme lié au travail");

    /* --- cartes */
    const carte = (v, dd, suf, x, m, o) => { const d = par[v], q = (m || []).slice(); o = o || {};
      if (d.f === "a") q.push({ n: "ok", t: s.age < 4 ? "Avec chambre d'espacement et masque." : "Avec chambre d'espacement et embout buccal.", s: "out#8" });
      if (g === "p" && ((v === "bec" && s.age < 5) || v === "cic" || dd.some(y => d.q[y] === 250 && v === "fph"))) q.push({ n: "prec", t: v === "fph" ? "125 mcg BID : dépasse le maximum approuvé de 1 à 4 ans, 200 mcg par jour." : "Non approuvé par Santé Canada à cet âge.", s: "out#11" });
      if (g === "e" && ["bec", "bud", "cic", "mom"].includes(v) && dd.some(y => cat(d.m, d.q[y], g) > 1)) q.push({ n: "prec", t: "Dose moyenne non approuvée par Santé Canada à cet âge.", s: "out#11" });
      if (g === "e" && v === "budf") q.push({ n: "prec", t: "Approuvé par Santé Canada à partir de 12 ans.", s: "out#12" });
      if (/bala|baca|form/.test(d.c) && has("com", "car")) q.push({ n: "prec", t: "Maladie cardiovasculaire : prudence.", s: /baca/.test(d.c) ? "med#1" : "med#5" });
      if (v === "mont") { q.push({ n: "prec", t: "Troubles du sommeil ou de l'humeur, rarement idées suicidaires, surtout les 2 premières semaines.", s: "out#5" }); if (has("com", "psy")) q.push({ n: "prec", t: "Anxiété ou dépression : en tenir compte.", s: "out#5" }); }
      const l = [["Forme", DI[d.f]], ["RAMQ", d.r]].concat(v === "mgi" ? [["Paiement", "Asthme mal maîtrisé malgré un BALA et un CSI à dose moyenne ou élevée, avec au moins 1 exacerbation dans l'année; ou trithérapie inhalée depuis plus d'un an"]] : []), cov = d.r.startsWith("Médic") || d.r.startsWith("À vér"), S0 = [].concat(d.s);
      if (d.m && d.m !== "ate") S0.push("out#11"); S0.push({ csi: "apq#56", "csi bala": "apq#65", form: "apq#65", baca: "apq#60", bala: "apq#58", amla: "apq#59", arlt: "apq#62" }[d.c] || "enm#5"); if (v === "budf") S0.push("rap#52");
      return Object.assign({ k: v + suf, t: d.l, sous: o.sous || (d.g === "Ajouts" ? "" : d.g), doses: dd, l, m: q, s: [...new Set(S0)], x, fin: cov ? "RAMQ : " + (d.r.split("code ")[1] || "couverture") + (d.r.startsWith("À") ? " à vérifier" : ", indication de paiement à vérifier") : undefined }, o.x || {}); };
    const csi = (c, suf, cl) => M.filter(d => d.c === (cl || "csi") && d.min <= s.age && !d.fin).map(d => { const dd = d.d.filter(y => cat(d.m, d.q[y], g) === c); return dd.length ? carte(d.v, dd, suf, "ent") : null; }).filter(Boolean);
    const mont = suf => s.age < 2 || cl("arlt") ? [] : [carte("mont", [s.age < 6 ? "4 mg DIE" : s.age < 15 ? "5 mg DIE" : "10 mg DIE"], suf, "arlt")], salm = suf => [carte("salm", par.salm.d, suf, "bala", [{ n: "prec", t: "Jamais sans CSI.", s: "out#5" }])];
    const F = par.budf.d, form = (i, suf) => [carte("budf", [F[i]], suf, "ent", i === 0 ? [{ n: "ok", t: "Aucun BACA en plus : ce médicament le remplace.", s: "out#12" }] : [{ n: "ok", t: "Même inhalateur pour l'entretien et le secours, maximum 8 inhalations par jour.", s: "out#12" }])];
    const SO = " Sans ordre de préférence.", vus = new Set();
    const bacas = () => { if (vus.has("sec")) return; vus.add("sec"); op.push({ t: "Secours : BACA au besoin", replie: true, d: g === "a" ? "Avec les options sans formotérol. Un CSI à chaque recours est possible." : "Sauf avec le budésonide/formotérol.", cartes: ["salb", "terb"].filter(v => par[v].min <= s.age).map(v => carte(v, par[v].d, "sec", "sec")) }); };
    const prnCsi = { k: "csib", l: "CSI à chaque recours au BACA", d: "1 faible dose de CSI après chaque 200 mcg de salbutamol. Non approuvé par Santé Canada.", note: "CSI à faible dose à chaque recours au BACA (1 faible dose après chaque 200 mcg de salbutamol)", s: "out#12" };
    /* Options du palier n (INESSS, page 7). h : préfixe du titre. */
    function palier(n, h) {
      const P = (t, d, cartes, replie) => ({ t: h + t, d, cartes, replie }), z = "p" + n;
      if (g === "a") {
        const oA = n <= 2 ? P("option A, CSI-formotérol au besoin", "À privilégier si une faible adhésion au CSI est prévue.", form(0, z)) : n === 3 ? P("option A, CSI-formotérol à faible dose", "Entretien et secours. À privilégier si une faible adhésion au CSI est prévue.", form(1, z)) : P("option A, CSI-formotérol à dose moyenne", "Entretien et secours. À privilégier si une faible adhésion au CSI est prévue.", form(2, z));
        const oB = n <= 2 ? P("option B, CSI à faible dose tous les jours", "À privilégier si l'adhésion est bonne ou si un autre inhalateur qu'une poudre est souhaité." + SO, csi(1, z)) : P("option B, CSI à dose " + CA[n - 2] + " + BALA", "À privilégier si l'adhésion est bonne ou si un autre inhalateur qu'une poudre est souhaité." + SO, csi(n - 2, z, "csi bala"));
        op.push(...(s.pre === "b" ? [oB, oA] : [oA, oB])); bacas();
        if (n === 2) op.push(P("autre option, montélukast seul", "Traitement d'entretien alternatif.", mont(z), true));
        if (n === 3) op.push(P("autre option, CSI à dose moyenne", "Seul, ou à faible dose avec le montélukast." + SO, csi(2, z), true), P("ajout de montélukast à un CSI", "Avec un CSI à faible dose.", mont(z), true));
        if (n === 4) op.push(P("ajout de montélukast", "Avec un CSI à dose moyenne, ou avec un CSI à faible dose et un BALA.", mont(z), true));
        if (n === 1) et.push({ t: "Aussi possible au palier 1", fin: 1, choix: [prnCsi] });
      } else if (g === "e") {
        if (n === 1) { bacas(); op[op.length - 1].replie = false; op[op.length - 1].t = h + "BACA au besoin"; op.push(P("autre option, CSI à faible dose tous les jours", "Traitement d'entretien alternatif." + SO, csi(1, z), true)); et.push({ t: "Aussi possible au palier 1", fin: 1, choix: [prnCsi] }); return; }
        if (n === 2) { op.push(P("CSI à faible dose tous les jours", "Traitement privilégié." + SO, csi(1, z))); bacas(); op.push(P("autre option, montélukast seul", "Traitement d'entretien alternatif.", mont(z), true)); }
        if (n === 3) { op.push(P("CSI à dose moyenne tous les jours", "Traitement privilégié." + SO, csi(2, z))); bacas(); op.push(P("autre option, CSI-formotérol à très faible dose", "Entretien et secours, sans BACA.", form(3, z), true), P("autre option, CSI à faible dose + BALA", "Un seul inhalateur.", csi(1, z, "csi bala"), true), P("ajout de montélukast", "Avec un CSI à faible dose.", mont(z), true)); }
        if (n === 4) { op.push(P("CSI à dose moyenne", "Traitement privilégié : avec un BALA, ci-dessous." + SO, csi(2, z)), P("BALA à ajouter au CSI", "Même type de dispositif si possible.", salm(z))); bacas(); op.push(P("autre option, CSI-formotérol à faible dose", "Entretien et secours, sans BACA.", form(4, z), true), P("ajout de montélukast", "Avec un CSI à dose moyenne.", mont(z), true)); }
      } else {
        if (n === 1) { bacas(); op[op.length - 1].replie = false; op[op.length - 1].t = h + "BACA au besoin"; return; }
        op.push(P("CSI à dose " + CA[n - 1] + " tous les jours", "Traitement privilégié." + SO, csi(n - 1, z))); bacas(); if (s.age >= 2) op.push(P(n === 2 ? "autre option, montélukast seul" : "ajout de montélukast", n === 2 ? "Traitement d'entretien alternatif." : "Avec un CSI à faible dose.", mont(z), true));
      }
    }

    /* --- traitement actuel */
    let ci = 0, inconnu = false; tx.forEach(m => { if (a(m.def, "csi")) { if (!m.d) inconnu = true; else ci = Math.max(ci, cat(m.def.m, m.def.q[m.d], g)); } if (m.v === "budf" && !m.d) inconnu = true; });
    const cl = k => tx.some(m => a(m.def, k)), Fm = tx.find(m => m.v === "budf"), prn = Fm && Fm.d === F[0], mart = Fm && Fm.d && !prn, aCsi = tx.some(m => a(m.def, "csi") || a(m.def, "form"));
    let P0 = null; if (tx.length && !inconnu) { const b = cl("bala"), l = cl("arlt");
      if (cl("amla") || ci === 3) P0 = 5; else if (mart) P0 = g === "a" && Fm.d.startsWith("100") ? 3 : Fm.def.q[Fm.d]; else if (g === "a") P0 = (ci === 2 && (b || l)) || (ci === 1 && b && l) ? 4 : ci === 2 || (ci === 1 && (b || l)) ? 3 : ci || l || prn ? 2 : 0; else if (g === "e") P0 = ci === 2 && (b || l) ? 4 : ci === 2 || (ci === 1 && (b || l)) ? 3 : ci || l ? 2 : 1; else P0 = ci === 2 && l ? 4 : ci === 2 || (ci === 1 && l) ? 3 : ci || l ? 2 : 1; }
    if (tx.length) {
      if (cl("bala") && !aCsi) { ajoute("stop", "BALA sans CSI : à ne jamais utiliser seul.", "out#5"); et.push({ t: "BALA sans CSI", choix: tx.filter(m => a(m.def, "bala")).filter((m, i, l) => l.findIndex(o => o.v === m.v) === i).map(m => ({ k: "cbala-" + m.v, l: "Ne pas laisser le " + m.def.l.toLowerCase() + " seul", d: "Ajouter un CSI, de préférence dans le même inhalateur, ou le cesser.", note: maj(m.def.l) + " : ne pas poursuivre sans CSI", s: ["out#5", "out#8"] })) }); }
      if (Fm && cl("baca")) ajoute("att", "Budésonide/formotérol comme secours : cesser le BACA.", "out#12");
      if (prn && (cl("csi") || cl("bala"))) ajoute("att", "Budésonide/formotérol au besoin : seulement si l'entretien est aussi le budésonide/formotérol.", "out#12");
      if (g === "e" && prn) ajoute("att", "Budésonide/formotérol au besoin seul : non recommandé avant 12 ans.", "out#12");
      if (g === "a" && cl("baca") && !aCsi) ajoute("att", "BACA sans CSI : à éviter dès 12 ans.", "out#5");
      if (inconnu) ajoute("info", "Précisez la dose pour situer le palier actuel.", "out#7");
    }

    /* --- évaluation */
    if (ev) {
      const sx = vrai(s.sx).length > 0, va = vrai(s.var).length > 0; let conf = null;
      if (sx) res.push({ t: "Tableau clinique", v: va ? "Compatible avec l'asthme" : "Peu typique", d: va ? "Au moins 1 symptôme et une présentation compatible." : "Symptômes sans variabilité ni déclencheur inscrits.", s: ["out#1", "out#2"] });
      if (g !== "p") {
        const po = s.pro === "pos", re = s.rev === "oui";
        if (po || (re && s.obs === "oui")) { conf = true; res.push({ t: "Confirmation", v: "Asthme confirmé", d: po ? "Hyperréactivité démontrée." : "Obstruction réversible.", s: "out#2" }); }
        else if (re) res.push({ t: "Confirmation", v: "En faveur de l'asthme", d: "Réversibilité démontrée" + (s.obs === "non" ? ", sans VEMS/CVF abaissé." : ". Préciser le VEMS/CVF."), s: "out#2" });
        else if (s.pro === "neg" && s.obs === "non") { conf = false; res.push({ t: "Confirmation", v: "Asthme peu probable", d: "Ni obstruction ni hyperréactivité.", l: ["Réévaluer le traitement et le diagnostic."], s: ["out#3", "bc#4"] }); }
        else if (s.obs || s.rev || s.pro) res.push({ t: "Confirmation", v: "Non confirmé", d: s.obs === "oui" && s.rev === "non" ? "Obstruction sans réversibilité : penser aussi à une MPOC ou à une autre cause." : "Une spirométrie normale n'exclut pas l'asthme.", s: s.obs === "oui" && s.rev === "non" ? ["out#2", "out#3"] : "bc#3" });
        const c = []; if (sx && !(s.obs && s.rev) && !po) c.push({ k: "spiro", l: "Spirométrie avant et après bronchodilatateur", d: "Méthode privilégiée. Le traitement peut commencer avant le résultat.", s: ["out#2", "out#3"] }); if (sx && s.rev === "non" && !s.pro) c.push({ k: "prov", l: "Test de provocation", d: "Méthacholine, effort, mannitol ou hyperpnée." + (s.age < 8 ? " Méthacholine : généralement impossible avant 8 ans." : ""), s: s.age < 8 ? ["out#2", "bc#4"] : "out#2" });
        if (conf === false) c.push({ k: "autdx", l: "Rechercher une autre cause", d: g === "a" ? "MPOC, insuffisance cardiaque, dysfonction laryngée, bronchiectasies, embolie pulmonaire." : "Dysfonction laryngée, corps étranger, fibrose kystique, bronchiectasies, reflux.", s: "out#3" }); if (c.length) et.push({ t: "Diagnostic", choix: c });
      } else if (s.obp || s.ess) {
        const o = s.obp === "pro" || s.obp === "par"; conf = o && s.ess === "oui" ? true : s.ess === "non" ? false : null;
        res.push({ t: "Confirmation", v: conf ? "Asthme confirmé" : conf === false ? "Non confirmé" : "À compléter", d: conf ? "Obstruction constatée et réponse au traitement." : conf === false ? "Pas de réponse convaincante à l'essai de traitement." : "Il faut une obstruction constatée et une réponse au traitement.", s: "out#2" });
        if (conf === false) et.push({ t: "Diagnostic", choix: [{ k: "autdx", l: "Rechercher une autre cause", d: "Corps étranger, bronchiolite, fibrose kystique, anomalie des voies respiratoires, dyskinésie ciliaire, déficit immunitaire.", s: "out#3" }] });
      }
      if (g === "p" && sx && conf == null) et.push({ t: "Essai de traitement", choix: [{ k: "essai", l: "Essai de CSI à dose moyenne tous les jours, au moins 3 mois", d: "Hors exacerbation, avec un BACA au besoin.", note: "Essai thérapeutique : CSI à dose moyenne DIE pendant au moins 3 mois, BACA au besoin", s: "out#2" }] });
      if (conf === false) motifs.push("diagnostic incertain");
      if (fr.length) res.push({ t: "Risque d'exacerbation sévère", v: "Élevé", d: maj(fr.join(", ")) + ".", s: "out#4" });
      if (sx && conf !== false) {
        let n = 0; const fq = s.frq, nuit = s.rev1 === "oui";
        if (g === "p") { if (fq === "j" || nuit || s.sev === "oui") n = 3; else if (fq === "m" || fr.length || s.epi === "3") n = 2; else if (fq === "r") n = 1; } else if (fq === "j" || nuit) n = 3; else if (fq === "m" || fr.length) n = 2; else if (fq === "r") n = 1;
        if (n) { if (g !== "p" || conf) res.push({ t: "Amorce du traitement", v: "Palier " + n, d: n === 3 ? "Symptômes la plupart des jours, réveil hebdomadaire" + (g === "p" ? " ou exacerbation sévère." : ".") : n === 2 ? "Symptômes 2 fois par mois ou plus" + (g === "p" ? ", 3 épisodes ou plus" : "") + ", ou facteur de risque." : "Symptômes rares, sans facteur de risque.", l: n === 3 ? ["Un palier plus élevé peut être nécessaire si les symptômes sont presque quotidiens ou si la fonction respiratoire est faible."] : [], s: "out#6" });
          if (g === "p" && conf == null) { op.push({ t: "Pour l'essai : CSI à dose moyenne", d: "Au moins 3 mois." + SO, cartes: csi(2, "ess") }); bacas(); } else palier(n, "Palier " + n + " : "); }
        else ajoute("info", "Inscrivez la fréquence des symptômes pour situer le palier.", "out#6");
      }
    }

    /* --- suivi */
    let ctl = null;
    if (sv) {
      const K = { cj: "symptômes le jour", cn: "symptômes la nuit", ca: "activité limitée", ce: "exacerbations", cw: "absences", cs: "recours au médicament de secours" }, mal = Object.keys(K).filter(k => s[k] === "1").map(k => K[k]); if (s.cv === "non") mal.push("VEMS ou DEP sous 90 %");
      const tout = Object.keys(K).every(k => s[k] === "0"); ctl = mal.length ? false : tout ? true : null;
      if (ctl != null) res.push({ t: "Maîtrise", v: ctl ? "Maîtrisé" : "Non maîtrisé", d: ctl ? "Tous les critères inscrits sont satisfaits." : maj(mal.join(", ")) + ".", s: "out#4" });
      if (ctl === false) fr.unshift("asthme non maîtrisé"); if (fr.length) res.push({ t: "Risque d'exacerbation sévère", v: "Élevé", d: maj(fr.join(", ")) + ".", s: "out#4" });
      if (P0 != null) res.push({ t: "Traitement actuel", v: !aCsi && cl("bala") ? "BALA sans CSI" : P0 === 0 ? "BACA sans CSI" : prn && P0 === 2 ? "Paliers 1 et 2" : "Palier " + P0, d: ci ? "CSI à dose " + CA[ci] + "." : "", s: "out#7" });
      const surplus = s.bac === "3" || s.bac === "13" || s.cs === "1", hausse = ctl === false || s.sev === "oui" || surplus, q = [];
      if (hausse && (s.adh === "non" || s.tec === "non")) { const c = []; if (s.adh === "non") c.push({ k: "adhe", l: "Revoir l'adhésion au traitement", d: "Avant de changer de palier.", s: "out#8" }); if (s.tec === "non") c.push({ k: "tech", l: "Enseigner la technique d'inhalation", d: "Par une personne qualifiée.", s: ["out#8", "out#10"] }, { k: "disp", l: "Revoir le choix du dispositif", d: s.age < 4 ? "Aérosol-doseur avec chambre d'espacement et masque." : s.age < 6 ? "Aérosol-doseur avec chambre d'espacement et embout buccal." : "Poudre sèche, ou aérosol-doseur avec chambre d'espacement.", s: "out#8" }); et.push({ t: "Avant de changer de palier", choix: c }); q.push(1); }
      const dc = vrai(s.dec).length + vrai(s.com).filter(x => x !== "car").length; if (hausse && (dc || s.tab === "act" || s.tab === "pas")) et.push({ t: "Déclencheurs et comorbidités", choix: [{ k: "decl", l: "Traiter les déclencheurs et les comorbidités", d: "À faire avant de changer de palier.", s: ["out#3", "out#8"] }] });
      if (hausse && P0 != null && !q.length) {
        const max = g === "p" ? 3 : 4, n = P0 + 1;
        if (s.dte === "non" && s.sev !== "oui" && P0 >= 2) { et.push({ t: "Traitement récent", choix: [{ k: "att3", l: "Poursuivre, puis réévaluer après 3 mois de prise", d: "Le manque de maîtrise se juge après au moins 3 mois d'entretien bien pris.", note: "Poursuivre le même traitement, réévaluer après 3 mois de prise", s: "out#8", x: "ent" }] }); }
        else { if (s.adh !== "oui" || s.tec !== "oui") ajoute("info", "Vérifier l'adhésion et la technique avant de changer de palier.", "out#8"); if (P0 >= 2 && s.dte !== "oui" && s.sev !== "oui") ajoute("info", "Le manque de maîtrise se juge après au moins 3 mois d'entretien.", "out#8");
          if (n > max) { motifs.push(P0 >= 5 ? "asthme non maîtrisé malgré un traitement de palier 5" : "asthme non maîtrisé au palier " + P0); if (g === "a" && s.age >= 18 && !cl("amla")) op.push({ t: "Palier 5 : AMLA à ajouter", d: "En attendant l'évaluation spécialisée, avec le CSI et le BALA.", cartes: [carte("tior", par.tior.d, "p5", "amla"), carte("mgi", par.mgi.d, "p5", "ent", [{ n: "ok", t: "Un seul inhalateur : remplace le CSI et le BALA.", s: "enm#4" }, { n: "prec", t: "Adulte avec au moins 1 exacerbation dans l'année malgré un BALA et un CSI à dose moyenne ou élevée.", s: ["enm#4", "ene"] }])] }); if (g === "a" && !cl("amla")) ajoute("info", "Budésonide/glycopyrronium/formotérol : le format 160/14,4/5 mcg est autorisé dans l'asthme dès 12 ans depuis octobre 2026, mais pas encore commercialisé. Le format de la MPOC (160/7,2/5 mcg) n'est pas indiqué dans l'asthme.", ["brz#5", "brd"]); }
          else { const c = Math.max(n, g === "a" ? 2 : 1); if (P0 > 0) et.push({ t: "Avant le palier suivant", replie: true, choix: [{ k: "mpal", l: "Essayer une autre option du même palier", d: "Autre inhalateur ou autre traitement du palier " + P0 + ".", s: "out#8", x: "ent" }] }); palier(c, "Palier " + c + " : "); } }
      } else if (hausse && !tx.length) { if (s.cj || s.cn || s.cs) { const n = ctl === false ? 2 : 1; palier(n, "Palier " + n + " : "); ajoute("info", "Aucun traitement inscrit : palier d'amorce proposé.", "out#6"); } }
      if (ctl && !hausse) {
        const c = [{ k: "main", l: "Maintenir le traitement", note: "Poursuivre le même traitement", d: "Traitement minimal qui garde la maîtrise.", s: "out#5", x: "ent" }];
        if (s.dur === "l" && P0 != null && P0 >= 2 && !prn) {
          if (s.gro === "gro") ajoute("info", "Grossesse : éviter de réduire le traitement.", "out#8");
          else { const b = P0 - 1; c.push({ k: "desc", l: "Envisager le palier inférieur", d: "À éviter pendant une infection respiratoire, ou avant ou pendant un voyage." + (fr.length ? " Facteur de risque présent : en tenir compte." : ""), note: "Réduction au palier inférieur, avec consignes écrites pour reprendre la dose antérieure en cas de perte de maîtrise", s: "out#8" }); if (P0 >= 5) motifs.push("asthme traité au palier 5"); else { const avant = op.length; palier(b, "Palier " + b + " : "); op.slice(avant).forEach(o => { o.replie = true; }); } } }
        et.push({ t: "Asthme maîtrisé", choix: c });
      }
      if (cl("arlt")) ajoute("info", "Montélukast : demander le sommeil, l'humeur et les idées suicidaires.", "out#5");
      if (s.sev === "oui" && (s.fre === "usi" || s.fre === "plu")) motifs.push(s.fre === "usi" ? "exacerbation avec soins intensifs" : "exacerbations fréquentes"); if (P0 === 5 && !motifs.some(m => /palier 5/.test(m))) motifs.push("asthme traité au palier 5");
    }
    if (!ex) {
      if (has("dec", "eff") && (Fm || (ev && g === "a"))) su.push({ t: "Effort", l: [["Le budésonide/formotérol peut servir à prévenir ou à soulager les symptômes de l'effort.", "out#12"]] });
      if (has("dec", "sai")) et.push({ t: "Asthme purement saisonnier", choix: [{ k: "sais", l: "CSI pendant la saison des allergènes", d: "Début avec la saison, arrêt 4 semaines après la fin de l'exposition.", note: "CSI dès le début de la saison des allergènes, à cesser 4 semaines après la fin de l'exposition, selon le plan d'action écrit", s: "out#5" }] });
      if (s.gro === "gro" || s.gro === "all") ajoute("ok", (s.gro === "gro" ? "Grossesse" : "Allaitement") + " : BACA, CSI et BALA sécuritaires, à utiliser sans réserve.", "out#5");
      if (motifs.length) et.push({ t: "Avis", choix: [pneu("Motif : " + motifs.join(", ") + ".", has("dec", "tra") && motifs.length === 1 ? ["out#5", "out#10"] : "out#10")] });
    }

    /* --- exacerbation */
    let gv = "";
    if (ex) {
      const p = s.pram, vit = vrai(s.vit).length > 0, G0 = [], pt = g === "p";
      const SX = pt ? 40 : 30, G1 = [];
      if (s.par === "im") G0.push("ne peut ni parler ni boire"); if (s.par === "mo") G0.push("parle par mots"); if (s.fr != null && s.fr > SX) G0.push("FR de plus de " + SX); if (s.sat != null && s.sat < 92) G0.push("SpO₂ sous 92 %"); if (s.dep != null && s.dep < 50) G0.push("DEP ou VEMS sous 50 %"); if (p != null && p >= 8) G0.push("PRAM de 8 ou plus");
      if (s.par === "ph") G1.push("parle par phrases courtes"); if (s.mus === "oui") G1.push("muscles accessoires"); if (s.sat != null && s.sat < 94) G1.push("SpO₂ de 92 ou 93 %"); if (s.dep != null && s.dep <= 70) G1.push("DEP ou VEMS de 50 à 70 %");
      const vu = s.par || s.mus || s.fr != null || s.sat != null || s.dep != null || p != null || (s.vit && s.vit.size), net = s.par === "co" && s.mus === "non" && s.sat != null;
      gv = vit ? "vit" : G0.length ? "sev" : p != null ? (p >= 4 ? "mod" : "leg") : G1.length ? "mod" : net ? "leg" : vu ? "lm" : "";
      const N = { vit: "Menace vitale", sev: "Sévère", mod: "Modérée", leg: "Légère", lm: "Légère à modérée" }, GF = pt ? "gin#222" : "gin#182", src = p != null ? ["scp", GF] : GF;
      if (gv) res.push({ t: "Gravité", v: N[gv], d: gv === "vit" || gv === "sev" ? maj(G0.concat(vit ? ["signe de menace vitale"] : []).join(", ")) + "." : p != null ? "PRAM de " + nb(p) + "." : gv === "mod" ? maj(G1.join(", ")) + "." : gv === "leg" ? "Aucun critère modéré ou sévère." : "Aucun critère modéré ou sévère inscrit; parole, muscles accessoires et SpO₂ à préciser.", s: src });
      if (gv) {
        const grave = gv === "vit" || gv === "sev", agg = s.rep === "agg" || (s.rep === "ins"), rapide = s.kg != null && mineur(s);
        if (grave) ajoute("stop", "Transfert immédiat vers l'urgence. En attendant : BACA, ipratropium, oxygène et corticostéroïde.", GF); else if (agg) ajoute("stop", "Réponse insuffisante au traitement : transfert vers l'urgence.", GF); if (grave) ajoute("att", "Si anaphylaxie associée : épinéphrine d'abord, puis le bronchodilatateur.", GF);
        if (s.gro === "gro") ajoute("att", "Grossesse : traiter l'exacerbation sans hésiter (BACA, oxygène au besoin, corticostéroïde oral tôt) pour éviter l'hypoxie fœtale.", "gin#137");
        const im = []; if (grave || agg) im.push({ k: "urg", l: "Transfert vers l'urgence", d: "Poursuivre le traitement pendant l'attente.", s: GF });
        const o2 = pt ? "92 % ou plus" : "92 à 95 %"; if (s.sat != null && s.sat < 92) im.push({ k: "o2", l: "Oxygène", d: "Viser une SpO₂ de " + o2 + ".", note: "Oxygène, cible de SpO₂ de " + o2, s: mineur(s) ? ["sc1", GF] : GF }); if (im.length) et.push({ t: "D'abord", choix: im });
        const bouf = mineur(s) ? (s.kg == null ? "5 inhalations (moins de 20 kg) ou 10 inhalations (20 kg ou plus)" : s.kg < 20 ? "5 inhalations" : "10 inhalations") : gv === "leg" ? "4 inhalations" : grave ? "6 à 10 inhalations" : "4 à 6 inhalations", fq = !mineur(s) ? (gv === "leg" ? "à répéter 1 fois au besoin après 30 à 60 minutes" : "aux 20 à 30 minutes au besoin" + (grave ? "" : ", jusqu'à 3 fois")) : gv === "lm" ? "aux 20 minutes, jusqu'à 3 fois" : gv === "leg" ? "aux 30 à 60 minutes, 1 à 2 fois" : gv === "mod" ? "aux 30 minutes, 2 à 3 fois" : "aux 20 minutes, 3 fois";
        const cb = [{ k: "salbu", t: "Salbutamol, aérosol-doseur", sous: "Au bureau", doses: ["100 mcg, " + bouf + ", " + fq], l: [], m: [{ n: "ok", t: "Avec chambre d'espacement, une inhalation à la fois; agiter l'inhalateur avant chacune.", s: mineur(s) ? ["scp", GF] : GF }], s: mineur(s) ? (gv === "lm" ? ["sc2", GF] : ["sc2", "sc1"]) : GF, x: "salbu", verbe: "Donner ", lbl: "Dose" }]; if (gv === "leg" && g === "a") cb.push({ k: "bfb", t: "Budésonide/formotérol, poudre", sous: "Au lieu du salbutamol, si l'exacerbation est légère", doses: ["200/6 mcg, 2 inhalations, à répéter 1 fois au besoin après 30 à 60 minutes"], l: [], m: [], s: GF, x: "salbu", verbe: "Donner ", lbl: "Dose" });
        if (grave || (p != null && p >= 6) || (!mineur(s) && gv === "mod")) cb.push({ k: "iprau", t: "Ipratropium, aérosol-doseur", sous: "Avec le salbutamol", doses: [mineur(s) ? "20 mcg, 4 inhalations, 3 doses" + (rapide && s.kg >= 30 ? " (jusqu'à 8 par dose dès 30 kg)" : "") : "20 mcg, 4 inhalations avec chaque dose de salbutamol, jusqu'à 3 fois" + (grave ? "" : ", si nécessaire")], l: [], m: [], s: mineur(s) ? ["sc2", "sc1"] : GF, x: "iprau", verbe: "Donner ", lbl: "Dose" }); op.push({ t: "Bronchodilatateur, au bureau", d: "Réévaluer après 1 heure au plus.", cartes: cb });
        const crit = has("cso", "per") || has("cso", "det") || (s.dep != null && s.dep < 60), indic = grave || gv === "mod" || crit || agg;
        const kgm = (x, y, mx, my) => { const d = u => nb(Math.round(u)); return s.kg == null ? "" : " : " + (Math.min(mx, x * s.kg).toFixed(0) === Math.min(my, y * s.kg).toFixed(0) ? d(Math.min(my, y * s.kg)) : d(Math.min(mx, x * s.kg)) + " à " + d(Math.min(my, y * s.kg))) + " mg"; };
        const cc = mineur(s) ? [{ k: "predn", t: "Prednisone ou prednisolone", sous: "Corticostéroïde oral", doses: ["1 à 2 mg/kg DIE, maximum 50 mg" + kgm(1, 2, 50, 50) + (g === "a" ? ", pendant 5 jours" : ", pendant 3 à 5 jours")], l: [], m: [], s: g === "a" ? ["sc2", "out#9"] : ["sc2", "out#9"], x: "cso", lbl: "Dose" }, { k: "dexa", t: "Dexaméthasone", sous: "Corticostéroïde oral, 1 à 2 doses", doses: ["0,3 à 0,6 mg/kg, maximum 10 à 16 mg" + kgm(0.3, 0.6, 16, 16)], l: [], m: [{ n: "ok", t: "Moins de vomissements que la prednisone. Ne pas utiliser l'élixir commercial, riche en alcool.", s: "sc2" }], s: ["sc2", "scp"], x: "cso", lbl: "Dose" }] : [{ k: "predn", t: "Prednisone", sous: "Corticostéroïde oral", doses: ["30 mg DIE le matin, 5 à 7 jours", "40 mg DIE le matin, 5 à 7 jours", "50 mg DIE le matin, 5 à 7 jours"], l: [["Dose", "30 à 50 mg selon l'INESSS"]], m: [], s: "out#9", x: "cso", lbl: "Dose" }];
        op.push({ t: "Corticostéroïde oral", replie: !indic, d: indic ? (mineur(s) && (grave || gv === "mod") ? "Indiqué : exacerbation modérée ou sévère. À donner dès que possible." : "Indiqué : exacerbation modérée ou sévère, détérioration rapide, DEP ou VEMS sous 60 %, ou persistance après 2 à 3 jours.") : gv === "leg" ? "Bénéfice non démontré si l'exacerbation est légère, à considérer selon l'histoire." : "Si l'exacerbation est modérée, en détérioration rapide ou persistante après 2 à 3 jours.", cartes: cc });
        /* zone jaune, selon le traitement d'entretien */
        const zj = []; if (!grave) {
          if (g === "a") {
            if (prn) zj.push({ k: "zfp", l: "Augmenter la fréquence du budésonide/formotérol", d: "Maximum 6 inhalations par occasion et 8 par jour.", s: "out#9" });
            else if (mart) zj.push({ k: "zfm", l: "Augmenter le budésonide/formotérol, 7 à 14 jours", d: "Doses au besoin ou d'entretien, jusqu'à 8 inhalations par jour en tout.", note: "Augmenter le budésonide/formotérol jusqu'à 8 inhalations par jour au total, pendant 7 à 14 jours", s: "out#9" });
            else if (ci) { if (s.age >= 16) zj.push({ k: "zq", l: "Quadrupler la dose de CSI, 7 à 14 jours", d: (s.sev === "oui" ? "Exacerbation sévère dans l'année : premier choix de la Société canadienne de thoracologie." : "La Société canadienne de thoracologie le réserve aux personnes avec une exacerbation sévère dans l'année.") + (cl("bala") ? " Association CSI + BALA : inhalateur à dose de CSI plus élevée, ou CSI en ajout." : ""), note: "Quadrupler la dose de CSI pendant 7 à 14 jours", s: ["out#9", "sct#10"], x: "cso" }); else ajoute("info", "De 12 à 15 ans : ne pas augmenter la dose de CSI.", "out#9"); }
            else if (!inconnu) zj.push({ k: "zr", l: "Remplacer le BACA par le budésonide/formotérol au besoin", d: "200/6 mcg, 1 à 2 inhalations au besoin.", note: "Remplacer le BACA par budésonide/formotérol 200/6 mcg, 1 à 2 inhalations au besoin", s: ["out#9", "out#7"], x: "zj" }, { k: "zc", l: "Introduire un CSI tous les jours", d: "Choix et dose dans l'onglet Suivi.", s: "out#9", x: "zj" });
          } else { if (mart) zj.push({ k: "zfe", l: "Ajouter des doses au besoin de budésonide/formotérol", d: "Jusqu'à 8 inhalations par jour en tout.", s: "out#9" }); else if (ci || cl("arlt")) ajoute("info", "Avant 12 ans : ne pas augmenter la dose de CSI.", "out#9"); else if (!inconnu) zj.push({ k: "zc", l: "Envisager un CSI tous les jours", d: "Choix et dose dans l'onglet Suivi.", s: "out#9" }); }
        } if (zj.length) et.push({ t: "Traitement d'entretien, zone jaune", fin: 1, choix: zj });
        if (s.inf === "non") ajoute("info", "Pas d'antibiotique d'emblée sans signe d'infection pulmonaire.", "gin#183"); else if (s.inf === "oui") et.push({ t: "Pneumonie soupçonnée", choix: [{ k: "rxp", l: "Radiographie pulmonaire", d: mineur(s) ? "Rarement utile dans une exacerbation typique." : "Un antibiotique demande une preuve solide d'infection pulmonaire.", s: mineur(s) ? "scp" : "gin#183" }] });
        const f = []; if (s.adh === "non") f.push({ k: "adhe", l: "Revoir l'adhésion au traitement", s: "out#8" }); if (s.tec === "non") f.push({ k: "tech", l: "Enseigner la technique d'inhalation", s: "out#10" }); f.push({ k: "revp", l: "Réviser le palier de traitement", d: "Une exacerbation indique un échec du traitement.", s: ["out#8", "out#9"] }); if (s.fre === "usi" || s.fre === "plu") f.push(pneu("Motif : " + (s.fre === "usi" ? "soins intensifs." : "exacerbations fréquentes.")));
        et.push({ t: "Avant le départ", fin: 1, choix: f });
        et.push({ t: "Prochain rendez-vous", fin: 1, choix: [{ k: "rv1", l: "RV dans " + (pt ? "1 à 3" : mineur(s) ? "2 à 5" : "2 à 7") + " jours", s: GF, x: "rv" }, { k: "rv4", l: "RV dans les 4 semaines", d: "Après une hospitalisation ou une visite à l'urgence.", s: mineur(s) ? ["out#10", "scp"] : ["out#10", "bc#15"], x: "rv" }] });
        su.push({ t: "Départ possible si", l: mineur(s) ? [["SpO₂ de 92 % ou plus à l'air ambiant.", "scp"], ["PRAM de 3 ou moins, 1 à 2 heures après le dernier bronchodilatateur.", "scp"], ["BACA prévu aux 4 heures ou moins souvent.", "scp"]] : [["Critères d'une exacerbation légère depuis 1 à 2 heures après la dernière dose de salbutamol.", GF], ["SpO₂ de 92 % ou plus à l'air ambiant.", GF], ["DEP en hausse, à plus de 70 % du meilleur résultat.", GF], ["Ressources suffisantes à la maison.", GF]] }, { t: "À retenir", l: [["Dès 4 à 5 courts traitements de corticostéroïde oral au cours d'une vie : ostéoporose, maladie cardiovasculaire, cataractes, diabète.", "out#5"]] });
      }
    }

    /* --- mesures et rendez-vous */
    const actif = ex ? gv : ev ? vrai(s.sx).length : ctl != null || tx.length;
    if (actif) {
      const c = [{ k: "pae", l: "Plan d'action écrit", d: "À revoir " + (mineur(s) ? "tous les 6 à 12 mois" : "au moins une fois par an") + " et à chaque changement important.", s: "out#9" }]; if (s.tab === "act" || s.tab === "pas") c.push({ k: "tabac", l: s.tab === "act" ? "Soutien à l'arrêt du tabac, du cannabis ou du vapotage" : "Réduire l'exposition à la fumée", d: s.tab === "act" ? (mineur(s) ? "Avant 18 ans : accompagnement d'abord, sans médicament." : "Tabac ou vapotage de nicotine : accompagnement et pharmacothérapie ensemble. Les plus efficaces : varénicline, ou timbre et nicotine à courte action.") : "", s: s.tab === "act" ? ["out#10", mineur(s) ? "tab#3" : "tab#5"] : "out#10" });
      c.push({ k: "educ", l: "Suivi éducatif sur l'asthme", d: "Adhésion, technique, déclencheurs, usage du plan d'action.", s: "out#10" }, { k: "vac", l: "Vaccination contre les infections respiratoires", d: "Selon le calendrier en vigueur.", s: "out#10" }, { k: "decl2", l: "Limiter les déclencheurs et les irritants", s: "out#10" }); if (!et.some(x => (x.choix || []).some(y => y.k === "tech"))) c.push({ k: "tech", l: "Valider la technique d'inhalation", s: "out#10" });
      et.push({ t: "Mesures pour tous", fin: 1, replie: true, choix: c });
      if (!ex) {
        const chg = ev || ctl === false || op.length || et.some(x => x.choix.some(y => y.k === "adhe" || y.k === "tech" && x.t !== "Mesures pour tous")), rv = []; if (s.gro === "gro") rv.push({ k: "rvg", l: "RV dans 4 à 6 semaines", d: "Grossesse.", s: "out#10", x: "rv" }); if (s.fre === "hos" || s.fre === "usi") rv.push({ k: "rvh", l: "RV dans les 4 semaines suivant l'hospitalisation", s: "out#10", x: "rv" }); if (chg) rv.push({ k: "rv3", l: "RV dans 1 à 3 mois", d: "Après l'amorce ou un ajustement.", s: "out#10", x: "rv" }); if (s.gro !== "gro" && ctl !== false) rv.push({ k: "rv12", l: "RV dans 3 à 12 mois", d: "Si l'asthme est stable.", s: "out#10", x: "rv" });
        if (g !== "p") rv.push({ k: "spis", l: ev ? "Spirométrie de contrôle dans 3 à 6 mois" : "Spirométrie de contrôle", d: ev ? "Après l'amorce, puis au moins une fois par année." : "Au moins une fois par année.", s: "out#10" }); et.push({ t: "Prochain rendez-vous", fin: 1, choix: rv });
        su.push({ t: "À retenir", l: [[g === "a" ? "Un CSI dès le début du traitement réduit le risque d'exacerbation." : "BACA seul : acceptable seulement au palier 1 avant 12 ans.", "out#5"], ["Un seul type de dispositif par personne, si possible.", "out#8"]] });
      }
    }
    const kv = new Set(); et.forEach(x => { x.choix = x.choix.filter(c => !kv.has(c.k) && kv.add(c.k)); });
    if (s.type === SU && tx.length && ctl == null && s.sev !== "oui" && !op.length) ajoute("info", "Répondez à tous les critères de maîtrise pour voir la prochaine étape.", "out#3");
    return { alertes: al, resume: res, etapes: et.filter(x => x.choix.length), options: op.filter(o => o.cartes.length), ecartes: ec, suivi: su, ctl, P0, gv, fr };
  }

  function note(s, r) {
    const l = [], v = t => (r.resume.find(x => x.t === t) || {}).v;
    if (r.bebe) l.push("Asthme possible chez un enfant de moins de 1 an");
    else if (s.type === EV) { const c = v("Confirmation"), p = v("Amorce du traitement"); if (c || v("Tableau clinique")) l.push((c === "Asthme confirmé" ? "Asthme confirmé" : c === "Asthme peu probable" ? "Asthme peu probable" : "Asthme soupçonné, à confirmer") + (p ? ", amorce au " + p.toLowerCase() : s.age < 6 && c !== "Asthme peu probable" && c !== "Non confirmé" ? ", essai thérapeutique" : "") + (r.fr && r.fr.length ? ", risque d'exacerbation sévère élevé" : "")); }
    else if (s.type === SU) { if (r.ctl != null) l.push("Asthme " + (r.ctl ? "maîtrisé" : "non maîtrisé") + (r.P0 ? ", traitement de palier " + r.P0 : "") + (r.fr.length ? ", risque d'exacerbation sévère élevé" : "")); }
    else if (r.gv) l.push("Exacerbation d'asthme " + { vit: "avec menace vitale", sev: "sévère", mod: "modérée", leg: "légère", lm: "légère à modérée" }[r.gv]);
    return { impression: l };
  }
  const C = { nom: "Asthme", src: SRC, types: [[EV, "Évaluation"], [SU, "Suivi"], [EX, "Exacerbation"]], groupes: G, calc, note, attente: "Inscrivez d'abord l'âge et les symptômes." };
  if (typeof window !== "undefined" && window.VISITE) window.VISITE(window.NIVEAU2 ? window.NIVEAU2(C, window.NIVEAU2_D) : C); if (typeof module !== "undefined") module.exports = Object.assign(C, { M, NOMS: M.map(m => m.l) });
})();
