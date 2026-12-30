/* Guide de visite : MPOC. Base : guides d'usage optimal de l'INESSS, MPOC (septembre 2026) et exacerbation aiguë (avril 2026). Posologies : BC Guidelines (révisé en janvier 2025).
   Toute conduite porte sa source. */
(function () {
  "use strict";
  const I = "https://www.inesss.qc.ca/fileadmin/doc/", U = I + "INESSS/Rapports/Usage_optimal/";
  const SRC = {
    tab: ["INESSS, cessation tabagique", "oct. 2026", "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Medicaments/Outil_Cessation_tabagique_INESSS.pdf"],
    guo: ["INESSS, MPOC", "sept. 2026", U + "INESSS_MPOC_GUO_FR.pdf"],
    spi: ["INESSS, interprétation de la spirométrie", "sept. 2026", U + "Outil_Spirometrie_MPOC_INESSS_vf.pdf"],
    dis: ["INESSS, choix du dispositif", "révisé en sept. 2025", U + "INESSS_MPOC_Aide_choix_dispositif.pdf"],
    ram: ["INESSS, inhalateurs et RAMQ", "sept. 2025", U + "INESSS_MPOC_Dispositifs_molecules_evalues.pdf"],
    ea: ["INESSS, exacerbation aiguë", "avril 2026", I + "CDM/UsageOptimal/Guides-serieI/INESSS_GUO_EAMPOC.pdf"],
    pmn: ["INESSS, protocole médical national, exacerbation", "nov. 2025", I + "INESSS/Ordonnances_collectives/EAMPOC/INESSS_Protocole_medical_national_EAMPOC_Final.pdf"],
    iu: ["INESSS, protocole médical national, infection urinaire", "avril 2026", I + "INESSS/Ordonnances_collectives/Infection_urinaire/INESSS_Infection_urinaire_PMN.pdf"],
    lev: ["Monographie de la lévofloxacine", "Santé Canada", "https://pdf.hres.ca/dpd_pm/00081735.PDF"],
    bc: ["BC Guidelines, MPOC", "révisé en janv. 2025", "https://www2.gov.bc.ca/assets/gov/health/practitioner-pro/bc-guidelines/copd_guideline_complete.pdf"],
    tre: ["INESSS, Trelegy", "décision du 22 oct. 2026", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/trelegy-ellipta-mpoc-7996.html"],
    bre: ["INESSS, Breztri", "décision du 6 nov. 2025", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/breztri-aerosphere-mpoc-7453.html"],
    tri: ["INESSS, Trimbow", "décision du 17 déc. 2026", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/trimbow-mpoc-7865.html"],
    dup: ["INESSS, dupilumab", "décision du 22 oct. 2026", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/dupixent-mpoc-8220.html"],
    bgf: ["Monographie de Breztri", "nov. 2026", "https://pdf.hres.ca/dpd_pm/00086835.PDF"],
    bgl: ["Monographie de Trimbow", "Santé Canada", "https://pdf.hres.ca/dpd_pm/00080544.PDF"],
    oxe: ["Monographie d'Oxeze", "avril 2018", "https://pdf.hres.ca/dpd_pm/00044980.PDF"],
  };
  /* c : classes ; f : dispositif (p poudre multidose, u poudre en capsule, b bruine légère, a aérosol-doseur) ; r : RAMQ. */
  const DI = { p: "Poudre sèche multidose", u: "Poudre sèche, capsule à insérer", b: "Bruine légère", a: "Aérosol-doseur" };
  const M = [], A = (g, v, l, c, f, d, r, s) => M.push({ g, v, l, c, f, d, r, s });
  const RE = "Régulière", X = k => "Médicament d'exception, code " + k, NC = "Non couvert";
  A("Courte action", "salb", "Salbutamol, aérosol-doseur", "baca", "a", ["100 mcg, 1 à 2 inhalations au besoin"], RE, "bc#17");
  A("Courte action", "sald", "Salbutamol, poudre sèche", "baca", "p", ["200 mcg, 1 inhalation au besoin"], X("RE112 ou RE113"), "bc#17");
  A("Courte action", "terb", "Terbutaline", "baca", "p", ["500 mcg, 1 à 2 inhalations au besoin"], RE, "bc#17");
  A("Courte action", "ipra", "Ipratropium, aérosol-doseur", "amca", "a", ["20 mcg, 2 inhalations TID à QID"], RE, "bc#18");
  A("Courte action", "comb", "Ipratropium/salbutamol", "baca amca", "b", ["20/100 mcg, 1 inhalation QID"], NC, "bc#18");
  A("AMLA", "tior", "Tiotropium, bruine légère", "amla", "b", ["2,5 mcg, 2 inhalations DIE"], RE, "bc#18");
  A("AMLA", "umec", "Uméclidinium", "amla", "p", ["62,5 mcg, 1 inhalation DIE"], RE, "bc#18");
  A("AMLA", "acli", "Aclidinium", "amla", "p", ["400 mcg, 1 inhalation BID"], RE, "bc#19");
  A("AMLA", "tioh", "Tiotropium, capsule à inhaler", "amla", "u", ["18 mcg, 1 capsule DIE"], RE, "bc#18");
  A("AMLA", "glyc", "Glycopyrronium", "amla", "u", ["50 mcg, 1 capsule DIE"], RE, "bc#19");
  A("BALA", "salm", "Salmétérol", "bala", "p", ["50 mcg, 1 inhalation BID"], RE, "bc#19");
  A("BALA", "form", "Formotérol", "bala", "p", ["dose à préciser"], RE, "ram#1");
  A("AMLA + BALA", "umvi", "Uméclidinium/vilantérol", "amla bala", "p", ["62,5/25 mcg, 1 inhalation DIE"], X("RE176"), "bc#20");
  A("AMLA + BALA", "tiol", "Tiotropium/olodatérol", "amla bala", "b", ["2,5/2,5 mcg, 2 inhalations DIE"], X("RE176"), "bc#20");
  A("AMLA + BALA", "glin", "Glycopyrronium/indacatérol", "amla bala", "u", ["1 capsule DIE"], X("RE176"), "bc#19");
  A("AMLA + BALA", "acfo", "Aclidinium/formotérol", "amla bala", "p", ["400/12 mcg, 1 inhalation BID"], NC, "bc#19");
  A("BALA + CSI", "flvi", "Fluticasone/vilantérol", "bala csi", "p", ["100/25 mcg, 1 inhalation DIE"], X("RE172"), "bc#20");
  A("BALA + CSI", "bufo", "Budésonide/formotérol", "bala csi", "p", ["200/6 mcg, 2 inhalations BID"], X("RE172"), "bc#20");
  A("BALA + CSI", "flsa", "Fluticasone/salmétérol, poudre sèche", "bala csi", "p", ["250/50 mcg, 1 inhalation BID", "500/50 mcg, 1 inhalation BID"], X("RE172"), "bc#20");
  A("BALA + CSI", "flsm", "Fluticasone/salmétérol, aérosol-doseur", "bala csi", "a", ["dose à préciser"], X("RE172"), "ram#1");
  A("AMLA + BALA + CSI", "fuv", "Fluticasone/uméclidinium/vilantérol", "amla bala csi", "p", ["100/62,5/25 mcg, 1 inhalation DIE"], X("RE384"), "bc#21");
  A("AMLA + BALA + CSI", "bgf", "Budésonide/glycopyrronium/formotérol", "amla bala csi", "a", ["160/7,2/5 mcg, 2 inhalations BID"], X("RE384"), "bgf#6");
  A("AMLA + BALA + CSI", "bec", "Béclométhasone/glycopyrronium/formotérol", "amla bala csi", "a", ["100/10/6 mcg, 2 inhalations BID"], "Médicament d'exception (décision du 17 déc. 2026), code à confirmer", "bgl#5");
  const par = Object.fromEntries(M.map(m => [m.v, m])), a = (d, k) => d.c.split(" ").includes(k), bas = t => t.charAt(0).toLowerCase() + t.slice(1);

  const DG = "diag", SU = "suivi", EX = "exac", DS = "diag suivi", confirmee = s => { const r = ratio(s); return s.type !== DG || (r != null && r < 0.7); };
  function ratio(s) { return s.rat == null ? null : s.rat > 1.5 ? s.rat / 100 : s.rat; }
  const ON = [["non", "Non"], ["oui", "Oui"]];
  const G = [
    { id: "g-pat", t: "Patient", nt: "Patient", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans", b: [18, 110], n: "Âge" },
      { k: "tab", t: "pil", l: "Tabac", n: "Tabac", o: [["non", "Jamais", "jamais"], ["ex", "Ancien fumeur", "ancien fumeur"], ["act", "Fumeur actuel", "fumeur actuel"]] },
      { k: "pa", t: "nb", l: "Paquets-année", b: [0, 200], n: "Paquets-année", si: s => s.tab === "ex" || s.tab === "act" },
      { k: "ris", t: "multi", l: "Autres facteurs de risque", n: "Autres facteurs de risque", types: DG, seul: ["0"], o: [["0", "Aucun", "aucun"], ["fum", "Autre fumée inhalée (cannabis, chicha)", "autre fumée inhalée"], ["exp", "Particules ou gaz au travail, biomasse, fumée secondaire", "exposition à des particules, à des gaz ou à la fumée secondaire"], ["ast", "Antécédent d'asthme"], ["inf", "Infections respiratoires infantiles ou tuberculose"], ["pre", "Prématurité ou petit poids à la naissance"], ["fam", "MPOC familiale ou maladie génétique"]] }] },
    { id: "g-sx", t: "Symptômes", nt: "Symptômes", types: DS, ch: [
      { k: "sx", t: "multi", l: "Symptômes principaux", n: "Symptômes", types: DG, seul: ["0"], o: [["0", "Aucun", "aucun"], ["dys", "Dyspnée"], ["tou", "Toux depuis 8 semaines ou plus", "toux depuis 8 semaines ou plus"], ["exp", "Expectorations chroniques"]] },
      { k: "mrc", t: "pil", l: "Dyspnée, échelle CRMm", n: "CRMm", o: [["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]], i: "0 : effort vigoureux. 1 : marche rapide ou pente légère. 2 : marche plus lentement que les gens de son âge. 3 : arrêt après 100 mètres ou quelques minutes. 4 : ne peut quitter la maison, ou essoufflé en s'habillant." },
      { k: "cat", t: "nb", l: "Score CAT", u: "/ 40", b: [0, 40], n: "CAT" },
      { k: "dra", t: "multi", l: "À repérer", n: "Aussi", types: DG, seul: ["0"], o: [["0", "Rien", "aucun drapeau rouge"], ["hem", "Hémoptysie"], ["dis", "Symptômes disproportionnés par rapport à l'obstruction"], ["rec", "Infections récurrentes ou prolongées"], ["hep", "Hépatopathie inexpliquée"], ["pro", "Exposition professionnelle sans fumée"], ["ath", "Asthme concomitant soupçonné"]] },
      { k: "evo", t: "multi", l: "Évolution", n: "Évolution", types: SU, seul: ["0"], o: [["0", "Stable", "stable"], ["det", "Détérioration rapide ou effort de plus en plus limité", "détérioration rapide ou effort de plus en plus limité"], ["oed", "Œdème des membres inférieurs", "œdème des membres inférieurs"], ["hyp", "Insuffisance respiratoire ou hypoxémie", "insuffisance respiratoire ou hypoxémie"], ["pol", "Polyglobulie"], ["som", "Trouble du sommeil"], ["ref", "Dyspnée réfractaire"], ["fra", "Fragilité"]] }] },
    { id: "g-spi", t: "Spirométrie", nt: "Spirométrie", types: "diag suivi exac", ch: [
      { k: "rat", t: "nb", l: "VEMS/CVF post", b: [0.1, 100], pas: 0.01, n: "VEMS/CVF postbronchodilatateur", types: DG, ex: "0,62" },
      { k: "vems", t: "nb", l: "VEMS post", u: "% prédit", b: [5, 160], n: "VEMS postbronchodilatateur (% prédit)" },
      { k: "bd", t: "pil", l: "Réponse au bronchodilatateur : 12 % et 200 ml ou plus", n: "Réponse au bronchodilatateur", types: DG, o: [["non", "Non"], ["oui", "Oui, 400 ml ou moins"], ["for", "Oui, plus de 400 ml"]], i: "Sur le VEMS ou la CVF. Plus de 400 ml : VEMS seulement." }] },
    { id: "g-exa", t: "Exacerbations, 12 derniers mois", nt: "Exacerbations dans la dernière année", ch: [
      { k: "exm", t: "pil", l: "Traitées par prednisone ou antibiotique", n: "Exacerbations traitées par prednisone ou antibiotique", si: confirmee, o: [["0", "0"], ["1", "1"], ["2", "2 ou 3"], ["4", "4 ou plus"]] },
      { k: "exh", t: "pil", l: "Hospitalisation pour exacerbation", n: "Hospitalisation pour exacerbation", si: confirmee, o: ON },
      { k: "ex6", t: "pil", l: "Une dans les 6 derniers mois", n: "Exacerbation dans les 6 derniers mois", types: EX, si: s => s.exm === "2" || s.exm === "4", o: ON },
      { k: "exa", t: "pil", l: "Risque déjà élevé par le passé", n: "Risque d'exacerbation élevé par le passé", types: SU, si: s => (s.tx || []).some(m => a(m.def, "csi")), o: ON, i: "2 exacerbations traitées ou plus, ou 1 hospitalisation, dans une même année." }] },
    { id: "g-com", t: "Comorbidités", nt: "Comorbidités", types: DS, ch: [
      { k: "com", t: "multi", l: "Comorbidités qui changent la conduite", n: "Comorbidités", seul: ["0"], si: confirmee, o: [["0", "Aucune", "aucune"], ["ast", "Asthme concomitant", "asthme concomitant"], ["pne", "Pneumonies sévères ou fréquentes"], ["gla", "Glaucome à angle fermé"], ["ret", "Rétention urinaire ou hypertrophie de la prostate"], ["car", "Maladie coronarienne, arythmie ou HTA", "maladie coronarienne, arythmie ou HTA"], ["db", "Diabète"]] },
      { k: "eos", t: "nb", l: "Éosinophiles, si dosés", u: "x 10⁹/L", b: [0, 10], pas: 0.01, n: "Éosinophiles", si: confirmee }] },
    { id: "g-tx", t: "Traitement actuel", nt: "Traitement actuel", types: "suivi exac", ch: [
      { k: "tx", t: "meds", l: "Inhalateurs", liste: M, n: "Actuel", plus: "Ajouter un inhalateur" },
      { k: "obj", t: "pil", l: "Objectifs du traitement atteints", n: "Objectifs du traitement atteints", types: SU, o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "adh", t: "q", l: "Prise régulière", n: "Prise régulière", o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "tec", t: "q", l: "Technique d'inhalation adéquate, démontrée", n: "Technique d'inhalation adéquate", o: [["oui", "Oui"], ["non", "Non"]] }] },
    { id: "g-inh", t: "Capacité d'inhaler", nt: "Capacité d'inhaler", types: DS, ch: [
      { k: "rap", t: "q", l: "Inspire vite et à fond en 2 à 3 secondes", n: "Inspiration rapide et profonde", si: confirmee, o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "len", t: "q", l: "Inspire lentement et à fond pendant 4 à 5 secondes", n: "Inspiration lente et profonde", si: confirmee, o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "etp", t: "q", l: "Suit les étapes, manipule le dispositif et fait une pause", n: "Étapes, manipulation et pause", si: confirmee, o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "coo", t: "q", l: "Inspire et appuie en même temps", n: "Coordination", si: confirmee, o: [["oui", "Oui"], ["non", "Non"]] }] },
    { id: "g-ep", t: "Épisode actuel", nt: "Épisode actuel", types: EX, ch: [
      { k: "dep", t: "pil", l: "Aggravation depuis", n: "Aggravation depuis", o: [["c", "Moins de 48 heures"], ["m", "48 heures à 14 jours"], ["l", "14 jours ou plus"]] },
      { k: "ddy", t: "pil", l: "Dyspnée par rapport à l'habitude", n: "Dyspnée par rapport à l'habitude", o: [["0", "Inchangée", "inchangée"], ["leg", "Légèrement accentuée", "légèrement accentuée"], ["mod", "Modérément à fortement accentuée", "modérément à fortement accentuée"]] },
      { k: "exp", t: "multi", l: "Expectorations et toux", n: "Expectorations et toux", seul: ["0"], o: [["0", "Inchangées", "inchangées"], ["pur", "Devenues purulentes"], ["qte", "Plus abondantes"], ["tou", "Toux nouvelle ou aggravée"]] },
      { k: "fr", t: "nb", l: "FR", u: "/ min", b: [5, 70], n: "FR" }, { k: "fc", t: "nb", l: "FC", u: "/ min", b: [30, 220], n: "FC" }, { k: "sat", t: "nb", l: "SpO₂", u: "%", b: [50, 100], n: "SpO₂" }, { k: "sah", t: "nb", l: "SpO₂ habituelle", u: "%", b: [50, 100], n: "SpO₂ habituelle" },
      { k: "gra", t: "multi", l: "Gravité", n: "Gravité", seul: ["0"], o: [["0", "Aucun signe", "aucun signe de gravité"], ["hop", "État qui demande une hospitalisation"], ["cap", "PaCO₂ de plus de 45 mmHg et pH sous 7,35", "hypercapnie avec acidose"]] },
      { k: "dif", t: "multi", l: "Autre cause soupçonnée", n: "Autre cause soupçonnée", seul: ["0"], o: [["0", "Aucune", "aucune"], ["fie", "Fièvre"], ["pne", "Pneumonie"], ["vir", "Influenza ou COVID-19", "influenza ou COVID-19"], ["ep", "Embolie pulmonaire"], ["ic", "Insuffisance cardiaque ou arythmie"], ["ptx", "Pneumothorax ou épanchement"]] },
      { k: "dxc", t: "q", l: "MPOC déjà confirmée", n: "MPOC déjà confirmée", o: [["oui", "Oui"], ["non", "Non"]] }] },
    { id: "g-ab", t: "Avant de prescrire", nt: "Avant de prescrire", types: EX, ch: [
      { k: "sit", t: "multi", l: "Prednisone : situations particulières", n: "Prednisone, situations particulières", seul: ["0"], o: [["0", "Aucune", "aucune"], ["fre", "Personne frêle ou de petit poids"], ["pol", "5 médicaments ou plus", "5 médicaments ou plus"], ["del", "Antécédent de délirium"], ["psy", "Maladie psychiatrique"], ["db", "Diabète mal contrôlé"]] },
      { k: "cip", t: "multi", l: "Prednisone : contre-indications", n: "Prednisone, contre-indications", seul: ["0"], o: [["0", "Aucune", "aucune"], ["chr", "Corticostéroïde oral pour une maladie chronique"], ["her", "Herpès oculaire, actif ou passé"], ["myc", "Infection fongique systémique"], ["ulc", "Ulcère gastroduodénal, colite ulcéreuse ou diverticulite"], ["all", "Allergie à la prednisone"]] },
      { k: "ele", t: "multi", l: "Risque d'échec ou de complications", n: "Risque d'échec", seul: ["0"], o: [["0", "Aucun autre facteur", "aucun autre facteur"], ["maj", "Comorbidité majeure"], ["hyp", "Hypoxémie ou hypercapnie"], ["res", "Antibiorésistance au traitement de 1re intention", "antibiorésistance au traitement de 1re intention"], ["ech", "Échec de l'antibiotique de 1re intention", "échec de l'antibiotique de 1re intention"], ["pse", "P. aeruginosa soupçonné", "P. aeruginosa soupçonné"]] },
      { k: "cla", t: "multi", l: "Antibiotique dans les 3 derniers mois", n: "Antibiotique dans les 3 derniers mois", seul: ["0"], o: [["0", "Aucun", "aucun"], ["pen", "Pénicilline"], ["mac", "Macrolide"], ["tet", "Tétracycline"], ["sul", "Sulfamidé"], ["cep", "Céphalosporine"], ["qui", "Quinolone"]] },
      { k: "alp", t: "pil", l: "Allergie déclarée à une pénicilline", n: "Allergie déclarée à une pénicilline", o: ON },
      { k: "med", t: "multi", l: "Médicaments et précautions", n: "Précautions", seul: ["0"], o: [["0", "Rien", ""], ["qt", "QT long ou médicament qui l'allonge", "QT long ou médicament qui l'allonge"], ["war", "Warfarine"], ["sta", "Simvastatine ou lovastatine"], ["kal", "IECA, ARA ou diurétique épargneur de potassium", "IECA, ARA ou diurétique épargneur de potassium"], ["fol", "Méthotrexate"], ["myg", "Myasthénie grave"]] },
      { k: "dfg", t: "nb", l: "Clairance ou DFGe", u: "ml/min", b: [3, 150], n: "Clairance ou DFGe" }] },
    { id: "g-aut", t: "Autre", nt: "Autre", ch: [{ k: "aut", t: "txt", l: "Autre", n: "Autre" }] },
  ];

  function calc(s, { nb }) {
    const al = [], res = [], et = [], op = [], ec = [], su = [], ajoute = (n, t, x) => al.push({ n, t, s: x });
    const vrai = x => [...(x || [])].filter(y => y !== "0"), has = (k, v) => !!s[k] && s[k].has(v), tx = s.tx || [], dg = s.type === DG, sv = s.type === SU, ex = s.type === EX;
    const cl = new Set(tx.flatMap(m => m.def.c.split(" "))), r = ratio(s), conf = confirmee(s), v = s.vems, grav = v == null ? "" : v >= 80 ? "légère" : v >= 50 ? "modérée" : v >= 30 ? "sévère" : "très sévère";
    const eleve = s.exh === "oui" || s.exm === "2" || s.exm === "4", risque = eleve || (s.exm && s.exh), sym = s.mrc !== "" || s.cat != null, fort = +s.mrc >= 2 || (s.cat != null && s.cat >= 10), ast = has("com", "ast");
    const pneu = (d, l, x) => ({ k: "pneu", l: l || "Consultation en pneumologie", d, note: "Consultation en pneumologie", s: x || "guo#8" });

    /* --- dispositif selon les capacités (INESSS) */
    let dv = null;
    if (!ex && (s.rap || s.len)) {
      if (s.rap === "oui" && s.etp === "oui") dv = { ok: s.len === "oui" ? "puba" : "pu", t: "Poudre sèche", d: s.len === "oui" ? "Aussi possibles : aérosol-doseur avec chambre d'espacement ou bruine légère." : "" };
      else if (s.rap === "oui" && s.etp === "non") dv = { ok: "ba", t: "Aérosol-doseur avec chambre d'espacement ou bruine légère", d: "" };
      else if (s.rap === "non" && s.len === "oui" && s.coo === "oui" && s.etp === "oui") dv = { ok: "ba", t: "Aérosol-doseur avec chambre d'espacement ou bruine légère", d: "" };
      else if (s.rap === "non" && (s.len === "non" || s.coo === "non" || s.etp === "non")) dv = { ok: "ba", ch: 1, t: "Aérosol-doseur ou bruine légère, avec chambre d'espacement", d: "" };
    }
    const classe = f => f === "u" ? "p" : f, actuels = new Set(tx.filter(m => !/baca|amca/.test(m.def.c)).map(m => classe(m.def.f)));
    const carte = (k, x, m) => { const d = par[k], q = (m || []).slice(), c = d.c;
      if (dv && !dv.ok.includes(d.f) && !(k === "tioh" && s.len === "oui")) q.push({ n: "prec", t: "Dispositif moins adapté aux capacités cochées.", s: "dis#1" });
      if (d.f === "a") q.push({ n: "ok", t: "Avec chambre d'espacement.", s: "dis#1" }); else if (d.f === "b" && dv && dv.ch) q.push({ n: "ok", t: "Avec chambre d'espacement; données limitées, réévaluer l'efficacité.", s: "dis#1" });
      if (k === "tioh") q.push({ n: "ok", t: "Convient à un faible débit inspiratoire : inspiration lente et profonde.", s: "dis#3" });
      if (actuels.size && actuels.has(classe(d.f)) && !tx.some(y => y.v === k)) q.push({ n: "ok", t: "Même type de dispositif que l'inhalateur actuel.", s: "guo#6" });
      if (/amla|amca/.test(c)) { if (has("com", "gla")) q.push({ n: "prec", t: "Glaucome à angle fermé : prudence.", s: "bc#18" }); if (has("com", "ret")) q.push({ n: "prec", t: "Rétention urinaire ou prostate : surveiller.", s: "bc#18" }); }
      if (/bala|baca/.test(c)) { if (has("com", "car")) q.push({ n: "prec", t: "Maladie cardiovasculaire : prudence.", s: /bala/.test(c) ? "bc#19" : "bc#17" }); if (/bala/.test(c) && has("com", "db")) q.push({ n: "prec", t: "Diabète : surveiller la glycémie au début.", s: "bc#19" }); }
      if (/csi/.test(c) && has("com", "pne")) q.push({ n: "prec", t: "Pneumonies sévères ou fréquentes : le CSI augmente le risque.", s: ["guo#5", "bc#20"] }); if (/csi/.test(c)) q.push({ n: "ok", t: "Rincer la bouche après l'inhalation : moins de candidose.", s: "bc#20" });
      const l = [["Dispositif", DI[d.f]], ["RAMQ", d.r]]; if (k === "form") l.unshift(["Dose", "La monographie consultée ne donne pas de dose pour la MPOC"]); if (k === "flsm") l.unshift(["Dose", "Non précisée dans les sources consultées"]); if (d.g === "AMLA + BALA + CSI") l.push(["Paiement", "MPOC modérée ou grave, avec un de ces critères malgré AMLA + BALA : 2 exacerbations ou plus dans l'année, 1 exacerbation avec hospitalisation, ou symptômes mal maîtrisés après 6 mois (nouveau). Aussi : composante asthmatique mal maîtrisée avec BALA + CSI, ou trithérapie déjà en cours"]);
      return { k, t: d.l, sous: d.g, doses: d.d, l, m: q, s: [d.s, ...(k === "bec" ? ["tri"] : [k === "form" ? "oxe" : "ram#1", "ram#1", ...({ fuv: ["tre"], bgf: ["bre", "bc#21"] }[k] || [])])].filter((y, i, z) => z.indexOf(y) === i), x, fin: d.r.startsWith("Médicament d'exc") ? "RAMQ : " + d.r.split("code ")[1] + ", indication de paiement à vérifier" : undefined }; };
    const trie = L => L.map((c, i) => [c, i]).sort((p, q) => (p[0].m.some(m => /moins adapté/.test(m.t)) - q[0].m.some(m => /moins adapté/.test(m.t))) || p[1] - q[1]).map(p => p[0]);
    const lot = (g, m) => trie(M.filter(d => d.g === g && d.v !== "flsm" && !tx.some(y => y.v === d.v)).map(d => carte(d.v, "ent", m))), SO = " Présentés sans ordre de préférence dans la classe.";
    const secours = () => { if (cl.has("baca") || cl.has("amca")) return; op.push({ t: "Au besoin : bronchodilatateur à courte action", replie: true, d: "Pour soulager une dyspnée aiguë.", cartes: trie(["salb", "terb", "sald", "ipra", "comb"].map(k => carte(k, "sec"))) }); };
    const eosT = () => { if (s.eos == null) return; const e = s.eos; res.push({ t: "Éosinophiles", v: nb(e) + " x 10⁹/L", d: e > 0.3 ? "Plus de 0,3 : bonne réponse probable au CSI." : e < 0.1 ? "Moins de 0,1 : bénéfice moins probable du CSI, et risque accru de pneumonie." : "Entre 0,1 et 0,3 : ne tranche pas à lui seul.", s: "bc#5" }); };

    /* --- diagnostic */
    if (dg) {
      const sx = vrai(s.sx), rq = vrai(s.ris), princ = (s.tab === "ex" || s.tab === "act") || rq.includes("fum") || rq.includes("exp"), dr = vrai(s.dra), pq = [];
      const tabLim = s.tab === "non" || (s.pa != null && s.pa < 20);
      if (dr.includes("hem")) { ajoute("stop", "Hémoptysie : exclure un cancer ou une embolie pulmonaire.", "guo#3"); pq.push("hémoptysie"); }
      if (dr.includes("dis")) pq.push("symptômes disproportionnés"); if (dr.includes("rec") && !princ) pq.push("infections récurrentes sans facteur de risque principal");
      if (dr.includes("ath") || (conf && s.bd === "for")) pq.push("asthme concomitant possible"); if (conf && dr.includes("pro") && s.tab === "non") pq.push("exposition professionnelle sans fumée");
      if (conf && s.age != null && s.age < 40 && tabLim) pq.push("moins de 40 ans et tabagisme limité");
      const a1 = dr.includes("hep") || (conf && s.age != null && s.age < 65 && (s.tab === "non" || (s.pa != null && s.pa < 20))); if (a1) pq.push("déficit en alpha-1-antitrypsine possible");
      if (conf && v != null && v < 50) pq.push("obstruction sévère");
      if (sx.length || princ) res.push(sx.length && princ ? { t: "Critères cliniques", v: "MPOC à envisager", d: "Au moins 1 symptôme principal et 1 facteur de risque principal.", s: "guo#2" } : { t: "Critères cliniques", v: "Critères incomplets", d: sx.length ? "Aucun facteur de risque principal : tabac, autre fumée, particules ou gaz." : "Aucun symptôme principal : dyspnée, toux chronique, expectorations chroniques.", s: "guo#2" });
      if (r != null) {
        if (conf) res.push({ t: "Spirométrie", v: "Obstruction persistante : " + nb(Math.round(r * 100) / 100), d: (sx.length && princ ? "MPOC confirmée." : "Compatible avec une MPOC, selon les symptômes et les facteurs de risque.") + (grav ? " Obstruction " + grav + "." : ""), l: s.bd === "oui" || s.bd === "for" ? ["Réponse au bronchodilatateur : MPOC, asthme ou les deux, selon le tableau clinique."] : [], s: ["spi#2", "guo#4"] });
        else res.push({ t: "Spirométrie", v: "MPOC exclue", d: "Ratio postbronchodilatateur de 0,7 ou plus.", l: [s.bd === "oui" || s.bd === "for" ? "Compatible avec un asthme." : "N'exclut pas un asthme."], s: "spi#2" });
      }
      const inv = []; if (r == null && (sx.length || princ)) inv.push({ k: "spiro", l: "Spirométrie avant et après bronchodilatateur", d: "En période de stabilité clinique.", s: "guo#2" });
      if (sx.length && princ) inv.push({ k: "fsc", l: "FSC", s: "guo#3" }, { k: "rxp", l: "Radiographie pulmonaire", s: "guo#3" }, { k: "ecg", l: "ECG", s: "guo#3" });
      if (inv.length) et.push({ t: r == null ? "Confirmer le diagnostic" : "Diagnostics différentiels ou concomitants", choix: inv });
      if (sx.length) et.push({ t: "Autres examens, selon le tableau", replie: true, choix: [{ k: "bnp", l: "BNP ou NT-proBNP", d: "Atteinte cardiaque.", s: "guo#3" }, { k: "ett", l: "Échographie cardiaque", d: "Atteinte cardiaque.", s: "guo#3" }, { k: "meth", l: "Test à la méthacholine", d: "Asthme soupçonné et spirométrie normale.", s: ["guo#3", "spi#3"] }] });
      if (conf) et.push({ t: "Après la confirmation", choix: [{ k: "eosd", l: "Compte d'éosinophiles", d: "Au moins 4 à 6 semaines après un corticostéroïde systémique.", s: "guo#4" }, { k: "a1at", l: "Alpha-1-antitrypsine sanguine", d: "Peut guider le traitement spécialisé.", s: "guo#4" }] });
      if (pq.length) et.push({ t: "Avis", choix: [pneu("Motif : " + pq.join(", ") + ".", null, conf && pq.length === 1 && pq[0] === "obstruction sévère" ? "spi#3" : "guo#3")] });
      if (r != null && !conf && sx.length) et.push({ t: "MPOC exclue", choix: [{ k: "autdx", l: "Rechercher une autre cause", d: "Asthme, insuffisance cardiaque, maladie interstitielle, bronchiectasie, anémie, apnée du sommeil.", s: ["spi#2", "guo#3"] }] });
    }

    /* --- gravité des symptômes et risque */
    if (!ex && conf) {
      if (sym) { const imp = +s.mrc >= 3 || (s.cat != null && s.cat > 20); res.push({ t: "Symptômes", v: imp ? "Importants" : fort ? "Présence significative" : "Légers", d: [s.mrc !== "" ? "CRMm " + s.mrc : "", s.cat != null ? "CAT " + s.cat : ""].filter(Boolean).join(", ") + ".", s: "guo#4" }); }
      if (risque) res.push({ t: "Risque d'exacerbation", v: eleve ? "Élevé" : "Faible", d: eleve ? "2 exacerbations traitées ou plus, ou 1 hospitalisation, dans l'année." : "Moins de 2 exacerbations traitées et aucune hospitalisation dans l'année.", s: "guo#4" });
      if (sv && grav) res.push({ t: "Obstruction", v: grav.charAt(0).toUpperCase() + grav.slice(1), d: "VEMS à " + nb(v) + " % de la valeur prédite.", s: "guo#4" });
      eosT();
    }
    if (dv && conf && !ex) res.push({ t: "Dispositif à envisager", v: dv.t, d: dv.d, s: "dis#1" });

    const groupe = { mono: () => { op.push({ t: "1. AMLA", d: "Préférable au BALA : il préviendrait mieux les exacerbations." + SO, cartes: lot("AMLA") }, { t: "2. BALA", replie: true, d: "L'autre option en monothérapie.", cartes: lot("BALA") }); },
      duo: d => op.push({ t: "AMLA + BALA", d: d + SO, cartes: lot("AMLA + BALA") }), tri: d => op.push({ t: "AMLA + BALA + CSI", d: d + SO, cartes: lot("AMLA + BALA + CSI") }), bcsi: d => op.push({ t: "BALA + CSI", d: d + SO, cartes: lot("BALA + CSI") }) };

    /* --- traitement initial */
    let debute = false; const longue = cl.has("amla") || cl.has("bala") || cl.has("csi");
    const initial = () => { if (!sym && !eleve) return; debute = true;
      if (eleve) { groupe.tri("Risque élevé d'exacerbation." + (sym && !fort ? " Peu de données si les symptômes sont légers." : "")); if (s.eos != null && s.eos < 0.1) groupe.duo("À discuter si le bénéfice attendu du CSI est faible."); }
      else if (ast) groupe.bcsi("Asthme concomitant : préféré à AMLA + BALA.");
      else if (fort) groupe.duo("CRMm de 2 ou plus, ou CAT de 10 ou plus."); else groupe.mono();
      secours(); };
    if (dg && conf) { if (!sym && !eleve) ajoute("info", "Inscrivez le CRMm ou le CAT, puis les exacerbations, pour les options de traitement.", "guo#6"); initial(); }

    /* --- suivi et ajustement */
    if (sv) {
      const n = k => tx.filter(m => a(m.def, k)).length, dou = [["amla", "deux AMLA"], ["bala", "deux BALA"], ["csi", "deux CSI"]].filter(x => n(x[0]) > 1).map(x => x[1]);
      if (dou.length) ajoute("att", "Classe en double : " + dou.join(", ") + ".", ["bc#4", "bc#19"]);
      if (cl.has("csi") && !cl.has("bala") && !cl.has("amla")) ajoute("att", "CSI sans bronchodilatateur à longue action : à toujours combiner.", "guo#5");
      const evo = vrai(s.evo), cs = [], tri = cl.has("amla") && cl.has("bala") && cl.has("csi"), bc = cl.has("bala") && cl.has("csi") && !cl.has("amla"), duo = cl.has("amla") && cl.has("bala") && !cl.has("csi"), mono = !cl.has("csi") && (cl.has("amla") !== cl.has("bala"));
      const pb = s.adh === "non" || s.tec === "non";
      if (tx.length && !longue && (sym || eleve)) { ajoute("att", "Aucun bronchodilatateur à longue action : traitement d'entretien à amorcer.", "guo#5"); initial(); }
      else if (!tx.length && (sym || eleve)) initial();
      else if (longue && !s.obj) ajoute("info", "Cochez si les objectifs du traitement sont atteints pour voir la prochaine étape.", "guo#6");
      else if (longue && s.obj === "oui") et.push({ t: "Objectifs atteints", choix: [{ k: "mainten", l: "Maintenir le traitement", note: "Poursuivre le même traitement", s: "guo#6", x: "ent" }] });
      else if (longue && s.obj === "non") {
        if (pb) { const c = []; if (s.adh === "non") c.push({ k: "adhe", l: "Revoir l'adhésion au traitement", d: "Et aux mesures non pharmacologiques.", s: "guo#6" }); if (s.tec === "non") c.push({ k: "tech", l: "Enseigner la technique d'inhalation", d: "Consignes verbales, puis démonstration par la personne.", s: "dis#2" }, { k: "chdi", l: "Changer de dispositif d'inhalation", d: dv ? dv.t + "." : "Selon les capacités de la personne.", s: "guo#6" }); et.push({ t: "Avant d'intensifier", choix: c }); }
        else {
          if (s.adh !== "oui" || s.tec !== "oui") ajoute("info", "Vérifier l'adhésion et la technique avant d'intensifier.", "guo#6");
          if (eleve && tri) et.push({ t: "Exacerbations malgré la trithérapie", choix: [pneu("Autres options : azithromycine, roflumilast (non couvert par la RAMQ), médicament biologique. Dupilumab : médicament d'exception depuis octobre 2026 (éosinophiles de 0,3 × 10⁹/L ou plus, et 2 exacerbations modérées ou 1 grave dans l'année malgré la trithérapie).", "Discussion avec un spécialiste en pneumologie", ["guo#6", "guo#9", "dup"])] });
          else if (eleve) { debute = true; groupe.tri("Risque élevé d'exacerbation : l'étape suivante, même à partir d'une monothérapie."); }
          else {
            if (mono && !ast) { debute = true; groupe.duo("Dyspnée ou limitation à l'effort malgré un seul bronchodilatateur."); }
            else if (mono && ast) { debute = true; groupe.bcsi("Asthme concomitant : préféré à AMLA + BALA."); }
            else if (bc && !ast) { debute = true; groupe.duo("BALA + CSI n'apporte pas d'avantage sans asthme concomitant."); }
            else if (bc) { debute = true; groupe.tri("Asthme concomitant et dyspnée persistante."); }
            else if (duo) { op.push({ t: "Autre dispositif ou autre molécule", d: "Dyspnée malgré AMLA + BALA." + SO, cartes: lot("AMLA + BALA") }); op.push({ t: "Trithérapie, si la MPOC est invalidante", replie: true, d: "Généralement sans avantage si le risque d'exacerbation est faible, mais pourrait améliorer la qualité de vie.", cartes: lot("AMLA + BALA + CSI") }); debute = true; }
            else if (tri) { op.push({ t: "Autre dispositif ou autre molécule", d: "Dyspnée malgré la trithérapie." + SO, cartes: lot("AMLA + BALA + CSI") }); debute = true; }
          }
          if (fort && !eleve && (duo || tri)) cs.push({ k: "caus", l: "Rechercher une autre cause de dyspnée", d: "Cardiaque, pulmonaire, anémie, apnée du sommeil.", s: ["guo#6", "guo#3"] });
        }
        if (fort) cs.push({ k: "read", l: "Réadaptation pulmonaire", d: "Symptômes ou limitation qui persistent malgré le traitement.", s: "guo#9" });
      }
      if (cl.has("csi") && risque && !eleve && !ast) {
        if (s.exa === "oui") { if (has("com", "pne")) ajoute("att", "Pneumonies et risque élevé par le passé : retrait du CSI déconseillé sans avis en pneumologie.", "guo#5"); else ajoute("info", "Risque élevé par le passé : retrait du CSI déconseillé.", "guo#5"); }
        else if (s.exa === "non") { et.push({ t: "CSI à réévaluer", d: has("com", "pne") ? "Pneumonies et faible risque d'exacerbation." : "Aucune histoire de risque élevé ni d'asthme.", choix: [{ k: "retc", l: "Envisager le retrait du CSI", d: "Garder les bronchodilatateurs à longue action.", note: "Retrait du CSI, bronchodilatateurs à longue action poursuivis", s: ["guo#5", "guo#6"] }] }); if (!op.length) op.push({ t: "Si le CSI est retiré : AMLA + BALA", replie: true, d: "Un seul dispositif." + SO, cartes: lot("AMLA + BALA") }); }
      }
      if (cl.has("amla") && cl.has("bala") && tx.filter(m => /amla|bala/.test(m.def.c)).length > 1 && !dou.length && !op.length) { op.push({ t: "Réunir dans un seul dispositif", replie: true, d: "À privilégier quand une association est nécessaire.", cartes: lot(cl.has("csi") ? "AMLA + BALA + CSI" : "AMLA + BALA") }); }
      if (cs.length) et.push({ t: "Aussi", choix: cs });
      if (!tx.length) { /* secours inclus au besoin */ } else if (debute && !op.some(o => /courte action/.test(o.t))) secours();
      const q = [], MO = { det: "détérioration rapide", oed: "œdème des membres inférieurs", hyp: "insuffisance respiratoire ou hypoxémie", pol: "polyglobulie", som: "trouble du sommeil", ref: "dyspnée réfractaire" }; evo.forEach(k => MO[k] && q.push(MO[k])); if (eleve && s.obj === "non" && tri) q.push("exacerbations malgré la trithérapie");
      const c2 = []; if (evo.includes("det") || (eleve && s.obj === "non")) c2.push({ k: "spir", l: "Répéter la spirométrie", d: "Détérioration rapide, effort plus limité ou exacerbations fréquentes ou sévères.", s: "guo#7" });
      if (evo.some(k => MO[k])) c2.push(pneu("Motif : " + q.join(", ") + ".")); if (evo.includes("fra")) c2.push({ k: "geri", l: "Bilan gériatrique interprofessionnel", s: "guo#8" }); if (evo.includes("ref")) c2.push({ k: "pall", l: "Soins de confort ou palliatifs", d: "Dyspnée réfractaire.", s: "guo#9" });
      if (c2.length) et.push({ t: "Évolution", choix: c2 });
      if (evo.includes("hyp")) ajoute("att", "Oxygénothérapie si PaO₂ au repos de 55 mmHg ou moins, ou de 59 mmHg ou moins avec cœur pulmonaire ou polyglobulie.", "guo#9");
    }

    /* --- exacerbation */
    let gv = "", bact = false;
    if (ex) {
      const hyp = s.sat != null && s.sat < 92, chute = s.sat != null && s.sah != null && s.sah - s.sat > 3, sev = vrai(s.gra).length > 0, mods = []; const pur = has("exp", "pur"), qte = has("exp", "qte"), dys = s.ddy === "leg" || s.ddy === "mod";
      if (s.ddy === "mod") mods.push("dyspnée modérément à fortement accentuée"); if (s.fr != null && s.fr >= 24) mods.push("FR de 24 ou plus"); if (s.fc != null && s.fc >= 95) mods.push("FC de 95 ou plus"); if (hyp) mods.push("SpO₂ sous 92 %"); if (chute) mods.push("SpO₂ en baisse de plus de 3 %");
      const sympt = dys || vrai(s.exp).length > 0; gv = sev ? "sev" : mods.length ? "mod" : sympt ? "leg" : ""; bact = pur && (dys || qte);
      if (s.dep === "c") ajoute("info", "Moins de 48 heures : la définition d'une exacerbation demande 48 heures ou plus.", "ea#1"); if (s.dep === "l") ajoute("att", "14 jours ou plus : hors de la définition d'une exacerbation. Chercher une autre cause.", "ea#1");
      if (gv === "sev") ajoute("stop", "Exacerbation sévère : orientation vers l'hôpital.", ["ea#3", "ea#4"]);
      if (gv) res.push({ t: "Gravité", v: { leg: "Légère", mod: "Modérée", sev: "Sévère" }[gv], d: gv === "mod" ? mods.join(", ").replace(/^./, c => c.toUpperCase()) + "." : gv === "leg" ? "Aucun critère de gravité modérée inscrit." : "Hospitalisation nécessaire, ou hypercapnie avec acidose.", l: ["Les seuils ne remplacent pas le jugement clinique."], s: "ea#3" });
      if (gv && vrai(s.exp).length + (s.exp && s.exp.has("0") ? 1 : 0)) res.push({ t: "Origine", v: bact ? "Bactérienne présumée" : "Bactérienne peu probable", d: bact ? "Purulence, avec dyspnée ou expectorations augmentées." : "Il faut une purulence, avec dyspnée ou expectorations augmentées.", l: has("dif", "fie") ? ["Fièvre : généralement absente si l'origine est bactérienne. Penser à une pneumonie ou à un virus."] : [], s: "ea#2" });
      if (gv) {
        const di = vrai(s.dif), ev = []; if (di.length) { ev.push({ k: "rxe", l: "Radiographie pulmonaire", d: "Autre maladie soupçonnée.", s: "ea#2" }); if (di.includes("vir")) ev.push({ k: "vira", l: "Envisager un antiviral", d: "Selon les recommandations en vigueur, le statut vaccinal, les facteurs de risque et la gravité.", s: "ea#4" }); }
        if (gv === "sev") ev.unshift({ k: "urg", l: "Orienter vers l'hôpital", d: "Selon l'état général, la saturation, la dyspnée, l'autonomie et l'aide à domicile.", s: "ea#7" }); if (ev.length) et.push({ t: "D'abord", choix: ev });
        et.push({ t: "Traitement de base", choix: [{ k: "baca", l: "Augmenter la dose ou la fréquence du bronchodilatateur à courte action", note: "Bronchodilatateur à courte action : dose ou fréquence augmentée", s: ["ea#3", "ea#4"] }, { k: "entr", l: "Poursuivre les inhalateurs à longue action", d: "Les maintenir ou les optimiser.", s: "ea#3" }] });
        if (!cl.has("baca")) op.push({ t: "Aucun BACA inscrit", replie: true, d: "Bronchodilatateur de secours. Doses habituelles.", cartes: trie(["salb", "terb", "sald", "comb"].map(k => carte(k, "sec"))) });
        if (gv !== "leg") { const ci = vrai(s.cip), CI = { chr: "Corticostéroïde oral pour une maladie chronique.", her: "Herpès oculaire.", myc: "Infection fongique systémique.", ulc: "Ulcère gastroduodénal, colite ulcéreuse ou diverticulite.", all: "Allergie à la prednisone." }, si = vrai(s.sit).length > 0;
          if (ci.length) ec.push({ t: "Prednisone", m: ci.map(k => ({ n: "ci", t: CI[k], s: k === "chr" ? "pmn#6" : "pmn#18" })) });
          else { const m = []; if (si) m.push({ n: "ok", t: "Dose réduite : situation particulière cochée.", s: "ea#4" }); if (has("med", "war")) m.push({ n: "prec", t: "Warfarine : RNI 4 à 5 jours après le début.", s: "pmn#18" }); if (has("sit", "db")) m.push({ n: "prec", t: "Diabète : hyperglycémie possible.", s: "pmn#18" });
            op.push({ t: "Corticostéroïde oral", d: "Exacerbation modérée ou sévère, peu importe l'origine.", cartes: [{ k: "pred", t: "Prednisone", sous: "Corticostéroïde oral", doses: [si ? "25 mg DIE pendant 5 jours" : "50 mg DIE pendant 5 jours"], l: [], m, s: "ea#4", x: "pred" }] }); } }
        if (bact && gv !== "leg") {
          const e = vrai(s.ele), haut = s.exh === "oui" || ((s.exm === "2" || s.exm === "4") && s.ex6 === "oui") || e.some(k => ["maj", "hyp", "res"].includes(k)) || (v != null && v < 50) || gv === "sev" || hyp, ech = e.includes("ech"), pse = e.includes("pse"), f = s.dfg, C = vrai(s.cla), alp = s.alp === "oui";
          const vm = [], cAB = (k, t, dose, c, src, m, l) => { const q = (m || []).slice(); if (C.includes(c)) q.push({ n: "prec", t: "Même classe dans les 3 derniers mois : changer de classe.", s: "pmn#7" }); if (alp && (c === "pen" || c === "cep")) q.push({ n: "prec", t: "Allergie déclarée : à garder si aucune autre option ne convient, après l'algorithme de l'INESSS.", s: ["ea#5", "ea#8"] }); if (c === "cep" || c === "qui" || k === "clav") q.push({ n: "prec", t: "Risque plus élevé de C. difficile.", s: "ea#5" }); vm.push({ k, t, sous: { pen: "Pénicilline", mac: "Macrolide", tet: "Tétracycline", sul: "Sulfamidé", cep: "Céphalosporine", qui: "Quinolone" }[c], doses: [dose], l: l || [], m: q, s: src, x: "ab" }); };
          const non = (t, tx2, src) => ec.push({ t, m: [{ n: "ci", t: tx2, s: src }] }), J = " pendant 5 jours", qt = has("med", "qt"), rein = f != null && f, R = (x, src) => ({ n: "ok", t: x, s: src || "pmn#8" });
          const rang = L => L.map((c, i) => [c, i]).sort((p, q) => { const z = c => c.m.some(m => /Même classe|Allergie déclarée/.test(m.t)); return z(p[0]) - z(q[0]) || p[1] - q[1]; }).map(p => p[0]);
          const clav = src => cAB("clav", "Amoxicilline-clavulanate", rein && f < 10 ? "500/125 mg DIE" + J : rein && f < 30 ? "500/125 mg BID" + J : "875/125 mg BID" + J, "pen", rein && f < 30 ? [src, "iu#10"] : src, rein && f < 30 ? [R("Dose réduite selon la fonction rénale. Repère du protocole d'infection urinaire.", "iu#10")] : []);
          const levo = src => cAB("levo", "Lévofloxacine", rein && f < 20 ? "750 mg une fois, puis 500 mg aux 48 heures" : rein && f < 50 ? "750 mg aux 48 heures" : "750 mg DIE" + J, "qui", rein && f < 50 ? [].concat(src, "lev#8") : src, (rein && f < 50 ? [R("Dose ajustée à la fonction rénale. Durée : 5 jours.", "lev#8")] : []).concat(qt ? [{ n: "prec", t: "QT long ou médicament qui l'allonge : à éviter.", s: "lev#11" }] : [], has("med", "myg") ? [{ n: "prec", t: "Myasthénie grave : à éviter.", s: "lev#14" }] : [], has("med", "war") ? [{ n: "prec", t: "Warfarine : surveiller le RNI de près.", s: "lev#25" }] : [], [{ n: "prec", t: "Tendinite ou rupture de tendon : risque accru après 60 ans et avec un corticostéroïde.", s: "lev#14" }]));
          res.push({ t: "Risque d'échec ou de complications", v: haut ? "Élevé" : "Faible", d: haut ? "Au moins un critère de risque élevé." : "Aucun critère de risque élevé inscrit.", l: s.exm === "4" ? ["4 exacerbations ou plus par an : risque accru de P. aeruginosa."] : [], s: "ea#5" });
          const dur = "5 jours, 5 à 7 selon le jugement. ";
          if (ech && haut) { et.push({ t: "Échec et risque élevé", choix: [{ k: "reev", l: "Réévaluation médicale et recherche du pathogène", d: "Consulter un spécialiste au besoin.", s: "ea#6" }] }); }
          else if (ech || haut) { if (pse) levo(ech ? "ea#6" : "ea#5"); else { clav(ech ? "ea#6" : "ea#5"); if (alp) levo(["ea#5", "ea#8"]); } op.push({ t: ech ? "Antibiotique de 2e intention" : "Antibiotique, risque élevé", d: dur + "Changer de classe d'un épisode à l'autre.", cartes: rang(vm) }); if (pse) su.push({ t: "Si P. aeruginosa est identifié", l: [["Ciprofloxacine 750 mg BID, 7 à 10 jours.", "ea#5"]] }); }
          else {
            cAB("amox", "Amoxicilline", rein && f < 10 ? "500 mg BID" + J : rein && f < 30 ? "1000 mg BID" + J : "1000 mg TID" + J, "pen", "pmn#8", rein && f < 30 ? [R("Dose réduite selon la fonction rénale.")] : []);
            cAB("azi", "Azithromycine", "500 mg le jour 1, puis 250 mg DIE des jours 2 à 5", "mac", "pmn#8", [].concat(qt ? [{ n: "prec", t: "QT long ou médicament qui l'allonge : prudence.", s: "pmn#16" }] : [], rein && f < 10 ? [{ n: "prec", t: "Clairance sous 10 : prudence.", s: "pmn#16" }] : [], has("med", "myg") ? [{ n: "prec", t: "Myasthénie grave : prudence.", s: "pmn#16" }] : []));
            if (qt) non("Clarithromycine", "Allongement du QT.", "pmn#17"); else { const m = []; if (has("med", "war")) m.push({ n: "prec", t: "Warfarine : RNI 4 à 5 jours après le début.", s: "pmn#17" }); if (has("med", "sta")) m.push({ n: "prec", t: "Interaction avec la simvastatine ou la lovastatine.", s: "pmn#17" }); if (has("med", "myg")) m.push({ n: "prec", t: "Myasthénie grave : prudence.", s: "pmn#17" });
              if (rein && f < 30) m.push(R("Dose réduite : 500 mg BID si l'infection est plus sévère.")); else if (rein && f <= 60) m.push(R("Dose réduite selon la fonction rénale : 250 à 500 mg BID."));
              cAB("cla", "Clarithromycine", rein && f < 30 ? "500 mg DIE" + J : rein && f <= 60 ? "250 mg BID" + J : "500 mg BID" + J, "mac", "pmn#8", m); if (rein && f <= 60) non("Clarithromycine XL", "Insuffisance rénale.", "pmn#8"); else cAB("clax", "Clarithromycine XL", "1000 mg DIE" + J, "mac", "pmn#8", m); }
            if (has("med", "myg")) non("Doxycycline", "Myasthénie grave.", "pmn#15"); else cAB("dox", "Doxycycline", "100 mg BID" + J, "tet", "pmn#8", []);
            if (rein && f < 15) non("Triméthoprime-sulfaméthoxazole", "Clairance sous 15.", "pmn#8"); else { const m = []; if (has("med", "war")) m.push({ n: "prec", t: "Warfarine : RNI 4 à 5 jours après le début.", s: "pmn#17" }); if (has("med", "kal")) m.push({ n: "prec", t: "Risque d'hyperkaliémie.", s: "pmn#17" }); if (has("med", "fol")) m.push({ n: "prec", t: "Interaction avec le méthotrexate.", s: "pmn#17" }); m.push({ n: "prec", t: "Couvre moins bien S. pneumoniae.", s: "pmn#8" }); if (rein && f <= 30) m.push(R("Dose réduite selon la fonction rénale."));
              cAB("tmp", "Triméthoprime-sulfaméthoxazole", (rein && f <= 30 ? "80/400 mg BID" : "160/800 mg BID") + J, "sul", "pmn#8", m); }
            const t1 = vm.splice(0); cAB("cfz", "Cefprozil", (rein && f < 30 ? "250 mg BID" : "500 mg BID") + J, "cep", "pmn#8", rein && f < 30 ? [R("Dose réduite selon la fonction rénale.")] : [], [["Statut", "Non homologué pour cet usage, mais couramment prescrit"]]); cAB("cfx", "Céfuroxime axétil", (rein && f < 10 ? "250 mg DIE" : rein && f <= 30 ? "250 mg BID" : "500 mg BID") + J, "cep", "pmn#8", rein && f <= 30 ? [R("Dose réduite selon la fonction rénale.")] : []);
            if (pse) { const t2 = vm.splice(0); levo("ea#6"); op.push({ t: "P. aeruginosa soupçonné", d: dur + "Au risque faible, l'INESSS place cette option en 2e intention.", cartes: vm.splice(0) }); vm.push(...t2); }
            op.push({ t: "Antibiotique, risque faible", d: dur + "L'INESSS ne donne pas de préférence.", cartes: rang(t1) }, { t: "Autres options", replie: true, d: "Risque plus élevé de C. difficile.", cartes: rang(vm) });
          }
        } else if (bact) ajoute("info", "Exacerbation légère : pas d'antibiotique ni de prednisone d'emblée.", "ea#3");
        const fin = [{ k: "r48", l: "Réévaluer si aggravation après 48 à 72 heures", note: "Réévaluation médicale si aggravation 48 à 72 heures après le début du traitement", s: "ea#7" }];
        if (s.dxc === "non") fin.push({ k: "spiro", l: "Spirométrie en période de stabilité", d: "Diagnostic de MPOC non confirmé.", s: "ea#7" }); if (s.exm === "4") fin.push(pneu("Plus de 3 exacerbations dans l'année.", null, "ea#7"));
        fin.push({ k: "reve", l: "Revoir le traitement d'entretien en période stable", d: eleve || s.exm === "1" ? "Avec cet épisode, le risque peut devenir élevé : 2 exacerbations traitées ou 1 hospitalisation dans l'année." : "Optimiser l'entretien prévient les prochaines exacerbations.", s: ["ea#3", "ea#7"] });
        et.push({ t: "Suivi", fin: 1, choix: fin });
        su.push({ t: "À expliquer", l: [["Les symptômes peuvent durer de 7 à 10 jours, parfois plus, mais une détérioration n'est pas normale.", "ea#7"], ["Méthylxanthines (théophylline) : usage déconseillé.", "ea#4"]] });
      }
    }

    /* --- mesures et rendez-vous */
    if (conf && (!ex || gv) && (dg || sv || ex) && (!dg || r != null) && (!sv || tx.length || sym || eleve)) {
      const c = []; if (s.tab === "act") c.push({ k: "tabac", l: "Soutien à l'arrêt du tabac", d: "Accompagnement et pharmacothérapie ensemble. Les plus efficaces : varénicline, ou timbre et nicotine à courte action.", s: [ex ? "ea#7" : "guo#9", "tab#5"] }); c.push({ k: "vac", l: "Vaccination à jour", d: "Influenza, pneumocoque, COVID-19 et virus respiratoire syncytial.", note: "Vaccination à vérifier : influenza, pneumocoque, COVID-19, VRS", s: ex ? "ea#7" : "guo#9" }, { k: "plan", l: "Plan d'action écrit", d: "À renouveler au moins aux 2 ans.", s: "guo#9" }, { k: "exer", l: "Activité physique et saines habitudes", s: ex ? "ea#7" : "guo#7" }); if (!et.some(x => (x.choix || []).some(y => y.k === "read"))) c.push({ k: "read", l: "Réadaptation pulmonaire", d: "Si les symptômes persistent malgré le traitement.", s: "guo#9" }); if (!et.some(x => (x.choix || []).some(y => y.k === "tech")) && !ex) c.push({ k: "tech", l: "Enseigner la technique d'inhalation", d: "À revoir à chaque suivi.", s: "dis#2" });
      et.push({ t: "Mesures pour tous", fin: 1, replie: true, choix: c });
      if (!ex) { const rv = []; if (dg || debute || s.obj === "non") rv.push({ k: "rv3", l: "RV dans 1 à 3 mois", d: "Après l'amorce ou un changement. Peut se faire par téléphone ou à la pharmacie.", s: "guo#7", x: "rv" }); rv.push({ k: "rv12", l: "RV dans 6 à 12 mois", d: "Bienfaits et satisfaction, selon la sévérité et les comorbidités.", s: "guo#7", x: "rv" }); et.push({ t: "Prochain rendez-vous", fin: 1, choix: rv });
        su.push({ t: "À retenir", l: [["Un seul type de dispositif par personne, si possible.", "guo#6"], ["Un CSI se combine toujours à un bronchodilatateur à longue action.", "guo#5"], ["Rapporter les inhalateurs vides à la pharmacie.", "guo#7"]].concat(dg ? [["Résultat près du seuil de 0,7 : envisager de répéter le test.", "spi#3"], ["Plus de 80 ans : le ratio fixe surdiagnostique; avant 50 ans, il sous-diagnostique.", "spi#1"]] : []) }); }
    }
    const vues = new Set(); et.forEach(x => { x.choix = x.choix.filter(c => !vues.has(c.k) && vues.add(c.k)); });
    return { alertes: al, resume: res, etapes: et.filter(x => x.choix.length), options: op.filter(g => g.cartes.length), ecartes: ec, suivi: su, conf, r, grav, eleve, risque, sym, fort, gv, bact };
  }

  function note(s, r) {
    const l = [], sevT = r.sym ? ", symptômes " + (r.fort ? "significatifs" : "légers") : "", rq = r.risque ? ", risque d'exacerbation " + (r.eleve ? "élevé" : "faible") : "";
    if (s.type === DG) { if (r.r == null) l.push("MPOC à confirmer"); else if (!r.conf) l.push("Pas de MPOC à la spirométrie"); else l.push("MPOC" + (r.grav ? ", obstruction " + r.grav : "") + sevT + rq); }
    else if (s.type === SU) l.push("MPOC" + (r.grav ? ", obstruction " + r.grav : "") + sevT + rq + (s.obj === "oui" ? ", objectifs atteints" : s.obj === "non" ? ", objectifs non atteints" : ""));
    else if (r.gv) l.push("Exacerbation aiguë de MPOC " + { leg: "légère", mod: "modérée", sev: "sévère" }[r.gv] + (r.bact ? ", bactérienne présumée" : ""));
    return { impression: l };
  }
  const C = { nom: "MPOC", src: SRC, types: [[DG, "Diagnostic"], [SU, "Suivi"], [EX, "Exacerbation"]], groupes: G, calc, note, attente: "Inscrivez d'abord les symptômes et le tabagisme." };
  if (typeof window !== "undefined" && window.VISITE) window.VISITE(window.NIVEAU2 ? window.NIVEAU2(C, window.NIVEAU2_D) : C); if (typeof module !== "undefined") module.exports = Object.assign(C, { M, NOMS: M.map(m => m.l) });
})();
