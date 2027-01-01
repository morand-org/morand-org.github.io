/* Guide de visite : ménopause et hormonothérapie. Base : outil de l'INESSS (2024, révisé en février 2026). Traitement non hormonal : Société canadienne de ménopause (2023)
   et monographies de Santé Canada. Toute conduite porte sa source. */
(function () {
  "use strict";
  const I = "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Usage_optimal/Hormonotherapie/", P = "https://pdf.hres.ca/dpd_pm/";
  const SRC = {
    hc25: ["Hypertension Canada, soins primaires", "2025", "https://hypertension.ca/wp-content/uploads/2025/06/Ligne-Directrice-CMAJ.pdf"],
    ine: ["INESSS, outil de prise en charge", "révisé en févr. 2026", I + "INESSS_Hormono_Outil_prise_charge_FRANCAIS_VF.pdf"],
    risq: ["INESSS, bénéfices et risques", "nov. 2024", I + "INESSS_Hormonotherapie_Benefices_risques_VF.pdf"],
    scm: ["Société canadienne de ménopause, guide de poche", "2023", "https://www.canadianmenopausesociety.org/files/publications/French%20Pocket%20Guide%20final.pdf"],
    pad: ["BC Provincial Academic Detailing", "mars 2026", "https://www2.gov.bc.ca/assets/gov/health/practitioner-pro/provincial-academic-detailing-service/bc_pad_2026_medications_for_menopause_handout_update_march_2026.pdf"],
    apc: ["Association des pharmaciens du Canada, pénurie", "nov. 2026", "https://www.pharmacists.ca/cpha-ca/assets/File/cpha-on-the-issues/Menopausal_Hormone_Therapy_Shortage_10-15-2026_EN.pdf"],
    vnl: ["Monographie d'Effexor XR (Santé Canada)", "oct. 2023", "https://pdf.hres.ca/dpd_pm/00073109.PDF"],
    prq: ["Monographie de Pristiq (Santé Canada)", "févr. 2024", "https://pdf.hres.ca/dpd_pm/00074568.PDF"],
    cpx: ["Monographie de Cipralex (Santé Canada)", "sept. 2023", "https://pdf.hres.ca/dpd_pm/00072474.PDF"],
    clx: ["Monographie de Celexa (Santé Canada)", "déc. 2025", "https://pdf.hres.ca/dpd_pm/00082636.PDF"],
    clm: ["Monographie de Jamp Clonidine (Santé Canada)", "janv. 2026", "https://pdf.hres.ca/dpd_pm/00083109.PDF"],
    oxm: ["Monographie de Teva-Oxybutynin (Santé Canada)", "sept. 2021", "https://pdf.hres.ca/dpd_pm/00063049.PDF"],
    veo: ["Monographie de Veozah", "déc. 2024", "https://www.astellas.com/ca/system/files/fezolinetant_pm_dated_dec_2_2024_english.pdf"],
    acp: ["American College of Physicians, bouffées de chaleur", "oct. 2026", "https://www.acpjournals.org/doi/10.7326/ANNALS-26-01205"],
    lyn: ["Monographie de Lynkuet", "août 2026", P + "00085770.PDF"],
    osp: ["Monographie d'Osphena", "Santé Canada", P + "00062157.PDF"],
    intra: ["Monographie d'Intrarosa", "Santé Canada", P + "00072421.PDF"],
    neu: ["Monographie de Neurontin", "Santé Canada", P + "00070569.PDF"],
    bij: ["INESSS, avis sur Bijuva", "inscrit le 4 juill. 2024", "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Inscription_medicaments/Avis_au_ministre/Juin_2024/Bijuva_2024_05.pdf"],
    bim: ["Monographie de Bijuva", "nov. 2024", P + "00077597.PDF"],
    ang: ["Monographie d'Angeliq", "févr. 2016", P + "00034127.PDF"],
    imv: ["INESSS, avis sur Imvexxy", "inscrit le 8 nov. 2023", "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Inscription_medicaments/Avis_au_ministre/Mai_2022/Imvexxy_2022_04.pdf"],
    esg: ["Monographie d'Estrogel", "juill. 2026", P + "00085508.PDF"],
    lyr: ["Monographie de Lyrica", "21 déc. 2026", P + "00087119.PDF"],
    mga: ["Monographie de Mar-Gabapentin", "nov. 2026", P + "00086683.PDF"],
    ons: ["Oncology Nursing Society, bouffées de chaleur", "2020", "https://www.ons.org/sites/default/files/2020-07/July2020_ONF_Hot_Flashes_Guideline_Kaplan.pdf"],
  };
  const EO = "est-po", ET = "est-td", PR = "prog", CO = "combi", AU = "autre", LO = "local", NH = "nonh";
  /* d : [dose, palier] ; palier 0 ultra-faible, 1 faible, 2 standard, 3 élevée (tableau de l'INESSS, page 4). */
  const M = [], A = (g, v, l, c, d, o) => M.push(Object.assign({ g, v, l, c, p: d.map(x => Array.isArray(x) ? x : [x, null]), d: d.map(x => Array.isArray(x) ? x[0] : x) }, o));
  A("Estrogène transdermique", "tim2", "17β-estradiol, timbre 2 fois par semaine", ET, [["25 mcg", 1], ["37,5 mcg", 1], ["50 mcg", 2], ["75 mcg", 2], ["100 mcg", 3]], { r: "Médicament d'exception, code GY34" });
  A("Estrogène transdermique", "tim1", "17β-estradiol, timbre 1 fois par semaine", ET, [["25 mcg", 1], ["50 mcg", 2], ["75 mcg", 2]], { r: "Médicament d'exception, code GY34" });
  A("Estrogène transdermique", "gelp", "17β-estradiol, gel 0,06 % en pompe", ET, [["1 pression DIE", 1], ["2 pressions DIE", 2], ["3 pressions DIE", 3]], { r: "Aucune restriction indiquée par l'INESSS", gel: 1 });
  A("Estrogène transdermique", "gels", "17β-estradiol, gel 0,1 % en sachet", ET, [["0,25 g DIE", 0], ["0,5 g DIE", 1], ["1 g DIE", 2]], { r: "Non remboursé", gel: 1 });
  A("Estrogène oral", "e2", "17β-estradiol, comprimé", EO, [["0,5 mg DIE", 1], ["1 mg DIE", 2], ["2 mg DIE", 3]], { r: "Aucune restriction indiquée par l'INESSS" });
  A("Estrogène oral", "ec", "Estrogènes conjugués, comprimé", EO, [["0,3 mg DIE", 1], ["0,625 mg DIE", 2], ["1,25 mg DIE", 3]], { r: "Non remboursé" });
  A("Progestagène", "pmc", "Progestérone micronisée en continu", PR, ["100 mg HS", "200 mg HS"], { cont: 1, r: "Section régulière" });
  A("Progestagène", "pmy", "Progestérone micronisée cyclique", PR, ["200 mg HS, 14 jours sur 28", "300 mg HS, 14 jours sur 28"], { cyc: 1, r: "Section régulière" });
  A("Progestagène", "ampc", "Acétate de médroxyprogestérone en continu", PR, ["2,5 mg DIE", "5 mg DIE"], { cont: 1, amp: 1, r: "Section régulière" });
  A("Progestagène", "ampy", "Acétate de médroxyprogestérone cyclique", PR, ["5 mg DIE, 14 jours sur 28", "10 mg DIE, 14 jours sur 28"], { cyc: 1, amp: 1, r: "Section régulière" });
  A("Progestagène", "net", "Acétate de noréthindrone", PR, ["5 mg DIE"], { cont: 1 });
  A("Produit combiné", "tc", "17β-estradiol/noréthindrone, timbre combiné", CO, [["50/140 mcg, 2 fois par semaine", 2], ["50/250 mcg, 2 fois par semaine", 2]], { td: 1, r: "Médicament d'exception, code GY35 si la voie orale ne convient pas" });
  A("Produit combiné", "cp", "17β-estradiol/progestérone micronisée, capsule", CO, [["1/100 mg DIE", 2]], { r: "Inscrit (juillet 2024)" });
  A("Produit combiné", "cn", "17β-estradiol/noréthindrone, comprimé", CO, [["0,5/0,1 mg DIE", 1], ["1/0,5 mg DIE", 2]], { r: "À confirmer" });
  A("Produit combiné", "cd", "17β-estradiol/drospirénone", CO, [["1/1 mg DIE", 2]], { r: "À confirmer" });
  A("Autre agent hormonal", "cba", "Bazédoxifène/estrogènes conjugués", AU, ["20/0,45 mg DIE"], { r: "Non remboursé" });
  A("Autre agent hormonal", "tib", "Tibolone", AU, ["2,5 mg DIE"], { r: "Non remboursé" });
  A("Traitement local", "vc", "17β-estradiol, comprimé vaginal", LO, ["4 mcg 2 fois par semaine", "10 mcg 2 fois par semaine"], { el: 1, r: "Section régulière" });
  A("Traitement local", "va", "17β-estradiol, anneau vaginal", LO, ["2 mg aux 90 jours"], { el: 1, r: "Section régulière" });
  A("Traitement local", "vs", "Estrone, crème vaginale", LO, ["0,5 g HS 2 fois par semaine"], { el: 1, r: "Section régulière" });
  A("Traitement local", "vec", "Estrogènes conjugués, crème vaginale", LO, ["0,5 g HS 2 fois par semaine"], { el: 1 });
  A("Traitement local", "pra", "Prastérone, ovule vaginal", LO, ["6,5 mg HS"], { r: "Non remboursé" });
  A("Traitement local", "osp", "Ospémifène", LO, ["60 mg DIE"], { r: "Non remboursé" });
  A("Non hormonal", "ven", "Venlafaxine", NH, ["37,5 mg DIE", "75 mg DIE", "150 mg DIE"]);
  A("Non hormonal", "des", "Desvenlafaxine", NH, ["50 mg aux 2 jours", "50 mg DIE", "100 mg DIE"]);
  A("Non hormonal", "esc", "Escitalopram", NH, ["5 mg DIE", "10 mg DIE", "20 mg DIE"]);
  A("Non hormonal", "cit", "Citalopram", NH, ["10 mg DIE", "20 mg DIE"]);
  A("Non hormonal", "par", "Paroxétine", NH, ["10 mg DIE", "20 mg DIE"]);
  A("Non hormonal", "gab", "Gabapentine", NH, ["300 mg DIE", "300 mg TID"]);
  A("Non hormonal", "pre", "Prégabaline", NH, ["150 mg par jour", "300 mg par jour"]);
  A("Non hormonal", "clo", "Clonidine", NH, ["0,05 mg BID", "0,05 mg TID"]);
  A("Non hormonal", "oxy", "Oxybutynine", NH, ["2,5 mg BID", "5 mg BID"]);
  A("Non hormonal", "fez", "Fézolinétant", NH, ["45 mg DIE"]);
  A("Non hormonal", "eli", "Élinzanétant", NH, ["60 mg HS", "120 mg HS"]);
  const par = Object.fromEntries(M.map(m => [m.v, m])), pal = m => { const x = m.def.p.find(q => q[0] === m.d); return x ? x[1] : null; };
  const bas = t => /^(17β|TSH|FSH|DIU|TA)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);

  const NON = ["0", "Aucun"], EV = "eval", AS = "ajust suivi";
  const G = [
    { id: "g-pat", t: "Patiente", nt: "Patiente", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans", b: [18, 100], n: "Âge" },
      { k: "agem", t: "nb", l: "Âge à la ménopause", u: "ans", b: [18, 65], n: "Âge à la ménopause" },
      { k: "hyst", t: "pil", l: "Utérus", n: "Utérus", o: [["non", "En place", "en place"], ["oui", "Hystérectomie", "hystérectomie"]] },
      { k: "diu", t: "pil", l: "DIU au lévonorgestrel 52 mg", n: "DIU au lévonorgestrel", si: s => s.hyst === "non", o: [["non", "Non", ""], ["oui", "Moins de 5 ans"], ["vieux", "5 ans ou plus"]] },
      { k: "stat", t: "pil", l: "Statut", n: "Statut", types: EV, o: [["pre", "Périménopause précoce", "périménopause précoce"], ["tard", "Périménopause tardive", "périménopause tardive"], ["post", "Postménopause", "postménopause"], ["ind", "Ménopause induite", "ménopause induite"]], i: "Précoce : intervalle entre les cycles sous 60 jours. Tardive : 60 jours ou plus. Postménopause : 12 mois sans menstruations. Induite : ovariectomie ou traitement gonadotoxique." },
      { k: "cyc", t: "pil", l: "Intervalle entre les cycles", n: "Intervalle entre les cycles", types: EV, si: s => s.hyst === "non" && (s.stat === "pre" || s.stat === "tard"), o: [["c", "Moins de 3 mois"], ["l", "3 mois ou plus"]] },
      { k: "amen", t: "pil", l: "Aménorrhée de plus de 3 mois sans contraceptif hormonal, ou symptômes après une hystérectomie", n: "Aménorrhée de plus de 3 mois sans contraceptif hormonal, ou symptômes après une hystérectomie", types: EV, si: s => s.age != null && s.age < 45, o: [["non", "Non"], ["oui", "Oui"]] }] },
    { id: "g-sx", t: "Symptômes", nt: "Symptômes", ch: [
      { k: "sx", t: "multi", l: "Symptômes présents", n: "Symptômes", seul: ["0"], o: [["0", "Aucun", "aucun"], ["svm", "Bouffées de chaleur ou sueurs"], ["som", "Sommeil"], ["hum", "Humeur ou anxiété"], ["cog", "Mémoire ou concentration"], ["art", "Douleurs articulaires ou musculaires"], ["sex", "Libido ou fonction sexuelle"], ["poi", "Gain de poids"], ["gu", "Génito-urinaires"]] },
      { k: "int", t: "pil", l: "Bouffées de chaleur", n: "Intensité des bouffées de chaleur", si: s => s.sx.has("svm"), o: [["leg", "Légères", "légères"], ["mod", "Modérées", "modérées"], ["sev", "Sévères", "sévères"]], i: "Légères : chaleur sans sueur. Modérées : avec sueur. Sévères : avec sueur, et l'activité doit cesser." },
      { k: "gu", t: "multi", l: "Symptômes génito-urinaires", n: "Génito-urinaires", si: s => s.sx.has("gu"), o: [["sec", "Sécheresse ou inconfort"], ["dys", "Dyspareunie"], ["mic", "Dysurie"], ["urg", "Urgence mictionnelle"], ["inc", "Incontinence"], ["ivu", "Infections urinaires récurrentes"]] },
      { k: "qv", t: "pil", l: "Nuisent à la qualité de vie", n: "Nuisent à la qualité de vie", si: s => [...s.sx].some(x => x !== "0"), o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "pref", t: "pil", l: "Préférence", n: "Préférence", types: EV, o: [["thm", "Hormonothérapie"], ["nh", "Sans hormones", "traitement non hormonal"], ["ind", "Indécise", "indécise"]] }] },
    { id: "g-sec", t: "Avant l'hormonothérapie", nt: "Antécédents et facteurs de risque", types: "eval suivi ajust", ch: [
      { k: "sai", t: "q", l: "Saignements vaginaux anormaux ou inexpliqués", n: "Saignements vaginaux anormaux", types: EV, o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "aig", t: "multi", l: "Condition aiguë ou instable", n: "Condition aiguë", seul: ["0"], o: [["0", "Aucune", "aucune"], ["chi", "Chirurgie majeure récente"], ["db", "Diabète débalancé"], ["cv", "Événement cardiovasculaire récent"], ["hta", "HTA non maîtrisée", "HTA non maîtrisée"], ["foie", "Maladie hépatique active"], ["chimio", "Chimiothérapie actuelle ou récente"], ["masse", "Masse mammaire à investiguer"]] },
      { k: "atcd", t: "multi", l: "Antécédents personnels", n: "Antécédents", seul: ["0"], o: [["0", "Aucun", "aucun"], ["sein", "Cancer du sein"], ["ovend", "Cancer de l'ovaire ou de l'endomètre"], ["art", "AVC, infarctus ou maladie cardiovasculaire", "AVC, infarctus ou maladie cardiovasculaire"], ["tev", "Thromboembolie veineuse"], ["mut", "Mutation à haut risque thromboembolique"], ["tg", "Hypertriglycéridémie familiale"], ["por", "Porphyrie cutanée tardive"]] },
      { k: "horm", t: "pil", l: "Hormonothérapie du cancer du sein", n: "Hormonothérapie du cancer du sein", si: s => s.atcd.has("sein"), o: [["non", "Non"], ["tam", "Tamoxifène"], ["ia", "Inhibiteur de l'aromatase"]] },
      { k: "ras", t: "multi", l: "Situations compatibles avec l'hormonothérapie", n: "Aussi", types: EV, o: [["fam", "Cancer du sein dans la famille"], ["ben", "Tumeur mammaire bénigne"], ["brca", "BRCA avec salpingo-ovariectomie préventive", "mutation BRCA avec salpingo-ovariectomie préventive"]] },
      { k: "com", t: "multi", l: "Comorbidités", n: "Comorbidités", seul: ["0"], o: [["0", "Aucune", "aucune"], ["db2", "Diabète de type 2"], ["lip", "Dyslipidémie"], ["hta", "HTA", "HTA"], ["mii", "Maladie inflammatoire de l'intestin"], ["mav", "Migraine avec aura"], ["mig", "Migraine sans aura"], ["tab", "Tabagisme"], ["obe", "IMC de plus de 30", "IMC de plus de 30"], ["mal", "Malabsorption"], ["met", "Syndrome métabolique"], ["bil", "Maladie de la vésicule biliaire"]] }] },
    { id: "g-rx", t: "Médicaments et précautions", nt: "Médicaments et précautions", ch: [
      { k: "med", t: "multi", l: "À vérifier avant de prescrire", n: "Précautions", seul: ["0"], o: [["0", "Rien", ""], ["lev", "Lévothyroxine"], ["ara", "Allergie aux arachides"], ["ct", "Inhibiteur fort du CYP3A4", "inhibiteur fort du CYP3A4"], ["cm", "Inhibiteur modéré du CYP3A4", "inhibiteur modéré du CYP3A4"], ["un", "Inhibiteur modéré ou fort du CYP1A2", "inhibiteur du CYP1A2"], ["cir", "Cirrhose"], ["conv", "Convulsions"], ["ats", "ALT ou AST à 2 fois la normale ou plus, ou bilirubine élevée", "ALT ou AST à 2 fois la normale ou plus, ou bilirubine élevée"]] },
      { k: "dfg", t: "nb", l: "DFGe", u: "ml/min", b: [3, 150], n: "DFGe" }] },
    { id: "g-tx", t: "Traitement actuel", nt: "Traitement actuel", types: AS, ch: [
      { k: "tx", t: "meds", l: "Médicaments pour la ménopause", liste: M, n: "Actuel" },
      { k: "ans", t: "nb", l: "Hormonothérapie depuis", u: "ans", b: [0, 50], n: "Hormonothérapie depuis" },
      { k: "dur", t: "pil", l: "Dose ou produit actuel depuis", n: "Dose ou produit actuel depuis", o: [["c", "Moins de 6 semaines"], ["m", "6 semaines à 3 mois"], ["l", "3 mois ou plus"]] },
      { k: "adh", t: "q", l: "Prise régulière", n: "Prise régulière", o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "tec", t: "q", l: "Technique du gel ou du timbre adéquate", n: "Technique d'application adéquate", si: s => s.tx.some(m => m.def.c === ET || m.def.td), o: [["oui", "Oui"], ["non", "Non"]] }] },
    { id: "g-rep", t: "Réponse et effets", nt: "Réponse et effets indésirables", types: AS, ch: [
      { k: "rep", t: "pil", l: "Soulagement", n: "Soulagement", o: [["ok", "Satisfaisant", "satisfaisant"], ["non", "Insuffisant", "insuffisant"], ["gu", "Insuffisant, seulement génito-urinaire", "insuffisant pour les symptômes génito-urinaires seulement"]] },
      { k: "dep", t: "pil", l: "Symptômes dépressifs persistants", n: "Symptômes dépressifs persistants", o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "ei", t: "multi", l: "Effets indésirables", n: "Effets indésirables", seul: ["0"], o: [["0", "Aucun", "aucun"], ["mas", "Mastalgie"], ["cep", "Céphalées"], ["nau", "Nausées"], ["bal", "Ballonnement"], ["hum", "Changement d'humeur"], ["som", "Somnolence"], ["aur", "Auras migraineuses aggravées"]] },
      { k: "eit", t: "pil", l: "Moment et intensité", n: "Effets : moment et intensité", si: s => [...s.ei].some(x => x !== "0"), o: [["tot", "Premières semaines, légers à modérés", "premières semaines, légers à modérés"], ["per", "Persistants ou intenses", "persistants ou intenses"]] },
      { k: "sg", t: "pil", l: "Saignements imprévus", n: "Saignements imprévus", si: s => s.hyst !== "oui", o: [["non", "Aucun", "aucun"], ["leg", "Légers à modérés", "légers à modérés"], ["abo", "Abondants, persistants, postcoïtaux ou changement soudain", "abondants, persistants, postcoïtaux ou changement soudain"]] },
      { k: "sgm", t: "pil", l: "Hormonothérapie commencée depuis", n: "Saignements : hormonothérapie depuis", si: s => s.hyst !== "oui" && s.sg === "leg", o: [["c", "Moins de 6 mois"], ["l", "6 mois ou plus"]] },
      { k: "e2", t: "nb", l: "Estradiol sérique, si dosé", u: "pmol/L", b: [1, 5000], n: "Estradiol sérique" }] },
    { id: "g-ex", t: "Examen", nt: "Examen", ch: [
      { k: "ta", t: "ta", l: "TA", n: "TA" }, { k: "pds", t: "nb", l: "Poids", u: "kg", b: [30, 250], n: "Poids", pas: 0.1 }, { k: "tai", t: "nb", l: "Taille", u: "cm", b: [120, 210], n: "Taille" },
      { k: "exg", t: "pil", l: "Examen gynécologique", n: "Examen gynécologique", o: [["nf", "Non fait", ""], ["nl", "Normal", "normal"], ["atr", "Atrophie vulvovaginale", "atrophie vulvovaginale"], ["an", "Autre anomalie", "autre anomalie"]], i: "Non requis de routine pour les symptômes génito-urinaires." },
      { k: "aut", t: "txt", l: "Autre", n: "Autre" }] },
  ];

  function calc(s, { nb }) {
    const al = [], res = [], et = [], op = [], ec = [], su = [], ajoute = (n, t, x) => al.push({ n, t, s: x });
    const ev = s.type === "eval", vrai = x => [...x].filter(y => y !== "0"), sx = new Set(vrai(s.sx)), aig = vrai(s.aig), at = vrai(s.atcd), med = s.med, tx = s.tx || [];
    const imc = s.pds && s.tai ? s.pds / Math.pow(s.tai / 100, 2) : null, co = new Set(vrai(s.com)); if (imc != null && imc > 30) co.add("obe");
    const systPat = [...co].filter(k => k !== "bil"), uterus = s.hyst === "non", diuOk = uterus && s.diu === "oui", tot = s.agem != null && s.agem < 45, poi = s.agem != null && s.agem < 40;
    const jeune = s.age != null && s.age < 40, sysSx = [...sx].filter(k => !["gu", "sex"].includes(k)), local = sx.has("gu") && !sysSx.length, syst = sysSx.length > 0 || (sx.has("sex") && !sx.has("gu"));
    const tard = s.age != null && (s.age >= 60 || (s.agem != null && s.age - s.agem > 10));
    const horsAge = poi || (jeune && ev && (s.stat === "post" || s.stat === "ind" || s.amen === "oui"));

    /* --- cartes */
    const estM = d => { const m = []; if (co.size && (d.c === EO || (d.c === CO && !d.td))) m.push({ n: "prec", t: (systPat.length ? "Comorbidité présente : l'INESSS suggère la voie transdermique." : "Maladie de la vésicule biliaire : voie transdermique préférable."), s: systPat.length ? "ine#3" : "scm#21" }); if (co.size && (d.c === ET || d.td)) m.push({ n: "ok", t: "Voie à privilégier avec les comorbidités cochées.", s: systPat.length ? "ine#3" : "scm#21" }); if (co.has("mav")) m.push({ n: "prec", t: "Migraine avec aura : faible dose transdermique et prudence; surveiller les migraines et les signes neurologiques.", s: "pad#7" }); return m; };
    const RQ = d => d.r ? [["RAMQ", d.r]] : [], fq = { tim2: "Changer le timbre 2 fois par semaine", tim1: "Changer le timbre 1 fois par semaine", gelp: "1 pression : 0,75 mg de 17β-estradiol", gels: "1 g de gel : 1 mg de 17β-estradiol" };
    const est = (v, pmin) => { const d = par[v], x = d.p.filter(q => q[1] === pmin).map(q => q[0]).slice(0, 1); return { k: v, t: d.l, sous: d.c === ET ? "Voie transdermique" : "Voie orale", doses: x, l: (fq[v] ? [["Emploi", fq[v]]] : []).concat(v === "gelp" ? [["Enfants", "Couvrir la zone : pas de contact avec la peau d'un enfant. Sinon, laver à l'eau et au savon."]] : [], RQ(d)), m: estM(d), s: v === "gelp" ? ["ine#4", "esg#15"] : "ine#4", x: "est", fin: d.gel ? "Technique : peau propre et sèche, laisser sécher, jamais sur les seins." : "" }; };
    const progs = (sch, haut) => { const o = []; const c = (v, i, m) => { const d = par[v]; o.push({ k: v, t: d.l, sous: d.cyc ? "Estrogène chaque jour, progestagène 14 jours sur 28" : "Chaque jour", doses: [d.d[haut ? 1 : 0]], l: RQ(d), m: m || [], s: ["ine#4", "bij#2"], x: "prog" }); };
      const pm = med.has("ara") ? [{ n: "prec", t: "Allergie aux arachides : certaines préparations contiennent de l'huile d'arachide. Vérifier le produit avec la pharmacie.", s: ["scm#17", "scm#49"] }] : [], am = [{ n: "prec", t: "Pourrait augmenter certains risques, dont le cancer du sein. À considérer si la progestérone micronisée cause des effets ou des saignements imprévus.", s: "ine#4" }];
      if (sch !== "cont") { c("pmy", 0, pm); } if (sch !== "cyc") c("pmc", 0, pm); if (sch !== "cont") c("ampy", 0, am); if (sch !== "cyc") c("ampc", 0, am);
      o.push({ k: "diu", t: "DIU au lévonorgestrel 52 mg", sous: "Si le progestagène systémique n'est pas toléré ou pas souhaité", doses: ["1 dispositif aux 5 ans"], l: [["Statut", "Non homologué pour cet usage"]], m: [], s: ["ine#2", "ine#4"], x: "prog" }); return o; };
    const autres = () => ["cba", "tib"].map(v => ({ k: v, t: par[v].l, sous: "Aucun progestagène à ajouter", doses: par[v].d, l: RQ(par[v]), m: (v === "cba" ? [{ n: "prec", t: "Peu de données à long terme.", s: "ine#4" }] : []).concat(systPat.length ? [{ n: "prec", t: "Voie orale : l'INESSS suggère le 17β-estradiol transdermique avec ces comorbidités.", s: "ine#3" }] : []), s: ["ine#2", "ine#4"], x: "est" }));
    const combis = () => { const dfg = s.dfg, o = []; const c = (v, l, m, src) => { const d = par[v]; o.push({ k: v, t: d.l, sous: d.td ? "Voie transdermique, en continu" : "Voie orale, en continu", doses: d.d, l: [["Estrogène", v === "cn" ? "0,5 mg : dose faible; 1 mg : dose standard" : "Dose standard"]].concat(l, RQ(d)), m: estM(d).concat(m), s: src, x: "est" }); };
      c("tc", [["Emploi", "Changer le timbre 2 fois par semaine"]], [], ["scm#50", "ine#4", "bij#2"]);
      if (co.has("mav")) ec.push({ t: par.cp.l, m: [{ n: "ci", t: "Migraine avec aura.", s: "bim#4" }] }); else c("cp", [["Prise", "Le soir, avec de la nourriture"]], s.age > 65 ? [{ n: "prec", t: "Non recommandé après 65 ans.", s: "bim#4" }] : [], ["bim#5", "ine#4", "bij#1"]);
      c("cn", [], [], ["scm#50", "ine#4"]);
      if (dfg != null && dfg < 30) ec.push({ t: par.cd.l, m: [{ n: "ci", t: "Néphropathie grave.", s: "ang#3" }] }); else c("cd", [], [{ n: "prec", t: "La drospirénone peut élever le potassium : prudence avec un médicament qui l'élève aussi.", s: "ang#18" }], ["scm#50", "ine#4", "ang#22"]);
      return o; };
    const locaux = o => { const sang = ev && s.sai === "oui" || !ev && s.sg === "abo", ia = s.horm === "ia"; const m = []; if (at.includes("sein")) m.push({ n: "prec", t: ia ? "Inhibiteur de l'aromatase : seulement après échec du non hormonal, avec l'oncologie." : "Antécédent de cancer du sein : après échec du non hormonal, avec l'avis de l'oncologie.", s: ["scm#15", "pad#9"] });
      const c = (v, dose, l, mm) => ({ k: v, t: par[v].l, sous: "Traitement local", doses: dose, l: l.concat(RQ(par[v])), m: m.concat(mm || []), s: ["ine#5", "imv#1"], x: "loc" });
      if (sang) { ec.push({ t: "Estrogène vaginal", m: [{ n: "ci", t: "Saignement vaginal inexpliqué : investiguer d'abord.", s: "pad#5" }] }); return []; }
      return [c("vc", ["10 mcg HS 14 jours, puis 2 fois par semaine", "4 mcg HS 14 jours, puis 2 fois par semaine"], [["Emploi", "Dans le premier tiers du vagin, doses d'entretien espacées de 3 ou 4 jours"], ["Produit", "4 mcg : Imvexxy seulement; 10 mcg : Vagifem ou Imvexxy"]]), c("va", ["2 mg, à remplacer aux 90 jours"], [["Emploi", "Dans le tiers supérieur du vagin"]]), c("vs", ["0,5 g HS 2 fois par semaine"], [["Emploi", "Dans le premier tiers du vagin"]], [{ n: "prec", t: "Posologie de l'INESSS, différente de la monographie, qui prévoit un usage cyclique avec un progestagène.", s: ["ine#5", "scm#52"] }])].map(x => Object.assign(x, o)); };
    const locaux2 = () => { const o = [], sang = s.sg === "abo", p = [], q = []; if (sang) { p.push({ n: "ci", t: "Saignement vaginal inexpliqué.", s: "intra#4" }); q.push({ n: "ci", t: "Saignement vaginal inexpliqué.", s: "osp#4" }); }
      if (at.includes("sein") || at.includes("ovend")) q.push({ n: "ci", t: "Cancer estrogénodépendant connu ou soupçonné.", s: "osp#4" }); if (at.includes("tev") || at.includes("art")) q.push({ n: "ci", t: "Antécédent de thromboembolie veineuse ou artérielle.", s: "osp#4" });
      const w = at.includes("sein") ? [{ n: "prec", t: "Non étudiée après un cancer du sein : avis de l'oncologie.", s: "intra#5" }] : [];
      if (p.length) ec.push({ t: "Prastérone", m: p }); else o.push({ k: "pra", t: par.pra.l, sous: "Traitement local", doses: ["6,5 mg HS"], l: RQ(par.pra), m: w, s: "ine#5", x: "loc" });
      if (q.length) ec.push({ t: "Ospémifène", m: q }); else o.push({ k: "osp", t: "Ospémifène", sous: "Voie orale, si l'application locale est difficile", doses: ["60 mg DIE"], l: RQ(par.osp), m: [], s: "ine#5", x: "loc" }); return o; };
    const nonH = () => { const o = [], tam = s.horm === "tam", f = s.dfg; const c = (v, d, l, m, src) => o.push({ k: v, t: par[v].l, sous: "Non hormonal", doses: d, l, m, s: src, x: "nh" }), HM = ["Statut", "Hors monographie pour cet usage"], n = [];
      const cir = med.has("cir"), bas65 = (s.age != null && s.age >= 65) || cir, pq = cir ? "Cirrhose" : "65 ans ou plus", hta = aig.includes("hta"), QT = x => ({ n: "prec", t: "Contre-indiqué si l'intervalle QT est allongé ou en cas de QT long congénital.", s: x });
      c("ven", [cir || (f != null && f <= 70) ? "37,5 mg DIE" : "37,5 mg DIE 1 semaine, puis 75 mg DIE"], [["Maximum", "150 mg DIE"], HM], [].concat(tam ? [{ n: "ok", t: "Non visée par la mise en garde avec le tamoxifène.", s: "ons#6" }] : [], cir ? [{ n: "prec", t: "Cirrhose : réduire la dose quotidienne d'environ 50 %.", s: "vnl#7" }] : [], f != null && f <= 70 ? [{ n: "prec", t: "DFGe de 10 à 70 : réduire la dose quotidienne de 25 à 50 %.", s: "vnl#7" }] : [], hta ? [{ n: "prec", t: "Maîtriser l'HTA avant de débuter.", s: "vnl#11" }] : []), "scm#54");
      c("des", [f != null && f < 30 ? "50 mg aux 2 jours" : "50 mg DIE quelques jours, puis 100 mg DIE"], [HM], [].concat(f != null && f < 30 ? [{ n: "prec", t: "DFGe sous 30 : 50 mg aux 2 jours.", s: "prq#7" }] : [], hta ? [{ n: "prec", t: "HTA non maîtrisée : prudence.", s: "prq#11" }] : []), "scm#54");
      c("esc", [bas65 ? "5 mg DIE" : "10 mg DIE"], [["Maximum", bas65 ? "10 mg DIE" : "20 mg DIE"], HM], [].concat(bas65 ? [{ n: "prec", t: pq + " : débuter à 5 mg, maximum 10 mg DIE.", s: "cpx#7" }] : [], [QT("cpx#4")]), "scm#54");
      c("cit", [bas65 ? "10 mg DIE" : "20 mg DIE"], [["Maximum", "20 mg DIE"], HM], [].concat(bas65 ? [{ n: "prec", t: pq + " : débuter à 10 mg, maximum 20 mg DIE.", s: "clx#8" }] : [], [QT("clx#6")]), "scm#54");
      if (tam) ec.push({ t: "Paroxétine", m: [{ n: "ci", t: "Tamoxifène : inhibition du CYP2D6.", s: "ons#6" }] }); else c("par", ["10 mg DIE"], [["Maximum", "20 mg DIE"], HM], [], "apc#4");
      const cg = src => (s.stat === "pre" || s.stat === "tard") && s.hyst !== "oui" ? [{ n: "prec", t: "Périménopause : contraception efficace pendant le traitement, malformations possibles au 1er trimestre.", s: src }] : [];
      if (f != null && f < 60) c("gab", ["300 mg HS"], [HM], [{ n: "prec", t: f < 15 ? "DFGe sous 15 : réduire encore, en proportion de la clairance." : f < 30 ? "DFGe de 15 à 29 : 200 à 700 mg par jour, en 1 dose." : "DFGe de 30 à 59 : 400 à 1400 mg par jour, en 2 doses.", s: "neu#6" }].concat(cg("mga#11")), "scm#55"); else c("gab", ["300 mg DIE, puis 300 mg TID en 3 à 4 jours", "300 mg HS"], [["Au coucher", "Jusqu'à 600 ou 900 mg, si le sommeil est touché"], HM], cg("mga#11"), "scm#55");
      if (f != null && f < 60) c("pre", [f < 15 ? "25 mg DIE" : f < 30 ? "25 mg DIE à BID" : "75 mg par jour, en 2 ou 3 doses"], [HM], [{ n: "prec", t: "Dose de départ réduite selon le DFGe.", s: "lyr#7" }, { n: "prec", t: "Moins bien évaluée en ménopause.", s: "scm#55" }].concat(cg("lyr#18")), "scm#55"); else c("pre", ["150 mg par jour, en 2 doses"], [["Maximum", "300 mg par jour"], HM], [{ n: "prec", t: "Moins bien évaluée en ménopause.", s: "scm#55" }].concat(cg("lyr#18")), "scm#55");
      c("clo", ["0,05 mg BID"], [["Arrêt", "Progressif"]], [{ n: "prec", t: "Contre-indiquée : maladie du sinus, bloc AV du 2e ou du 3e degré.", s: "clm#4" }, { n: "prec", t: "Les effets indésirables limitent son emploi.", s: "scm#55" }], "scm#55"); c("oxy", ["2,5 mg BID", "5 mg BID"], [HM], [{ n: "prec", t: "Contre-indiquée : rétention urinaire, glaucome à angle fermé non maîtrisé, motilité digestive très réduite.", s: "oxm#4" }], "scm#55");
      const z = []; if (med.has("cir")) z.push({ n: "ci", t: "Cirrhose.", s: "veo#4" }); if (f != null && f < 30) z.push({ n: "ci", t: "DFGe sous 30.", s: "veo#4" }); if (med.has("un")) z.push({ n: "ci", t: "Inhibiteur modéré ou fort du CYP1A2.", s: "veo#4" }); if (med.has("ats")) z.push({ n: "ci", t: "ALT ou AST à 2 fois la normale ou plus, ou bilirubine élevée.", s: "veo#4" }); if (aig.includes("foie") && !z.length) z.push({ n: "ci", t: "Maladie hépatique active : bilan hépatique et stabilisation d'abord.", s: "veo#4" });
      if (z.length) ec.push({ t: "Fézolinétant", m: z }); else c("fez", ["45 mg DIE"], [["Bilan hépatique", "Avant de débuter, chaque mois pendant 3 mois, puis à 6 et 9 mois"], ["RAMQ", "À confirmer"]], at.includes("sein") || at.includes("ovend") ? [{ n: "prec", t: "Cancer estrogénodépendant : non étudié dans cette population. Décision individuelle.", s: "veo#6" }] : [], ["veo#4", "pad#11"]);
      const e = []; if (med.has("ct")) e.push({ n: "ci", t: "Inhibiteur fort du CYP3A4.", s: "lyn#4" }); if (f != null && f < 30) e.push({ n: "ci", t: "DFGe sous 30 : non recommandé.", s: "lyn#5" }); if (med.has("cir")) e.push({ n: "ci", t: "Non recommandé si l'atteinte hépatique est modérée ou sévère : préciser le stade.", s: "lyn#5" });
      if (e.length) ec.push({ t: "Élinzanétant", m: e }); else { const m = []; if (med.has("conv")) m.push({ n: "prec", t: "Antécédent de convulsions : prudence.", s: "lyn#6" }); if (s.horm === "tam" || s.horm === "ia") m.push({ n: "ok", t: "Indiqué pour les bouffées de chaleur causées par l'hormonothérapie du cancer du sein.", s: "lyn#4" }); if (s.age > 65) m.push({ n: "prec", t: "Peu de données après 65 ans : aucune dose recommandée.", s: "lyn#5" }); if (med.has("cm")) m.push({ n: "prec", t: "Inhibiteur modéré du CYP3A4 : 60 mg au lieu de 120 mg.", s: "lyn#4" }); c("eli", [med.has("cm") ? "60 mg HS" : "120 mg HS"], [["À éviter", "Pamplemousse"], ["RAMQ", "À confirmer"]], m, "lyn#4"); }
      /* Rang de l'American College of Physicians (6 octobre 2026) : seule source à en donner un. */
      const RG = { ven: 2, des: 2, esc: 3, par: 3, gab: 3, fez: 3, eli: 3 };
      o.forEach(x => { if (RG[x.k]) { x.l = [["Rang (ACP, É.-U.)", RG[x.k] + "e intention, après l'hormonothérapie"]].concat(x.l); x.s = [].concat(x.s, "acp"); } });
      return o; };

    /* --- arrêts communs */
    const L = { chi: "chirurgie majeure récente", db: "diabète débalancé", cv: "événement cardiovasculaire récent", hta: "HTA non maîtrisée", foie: "maladie hépatique active", chimio: "chimiothérapie", masse: "masse mammaire à investiguer" };
    const sais = ev && s.sai === "oui", differe = sais || aig.length > 0, spec = { k: "spec", l: "Avis d'un médecin spécialiste ou d'un collègue expérimenté", note: "Avis demandé : médecine spécialisée ou collègue expérimenté", s: "ine#3" };
    if (jeune && ev && !horsAge && s.amen !== "non") ajoute("att", "Moins de 40 ans : préciser si les règles ont cessé depuis plus de 3 mois. Si oui, chercher une insuffisance ovarienne prématurée avant de traiter.", "ine#7");
    if (horsAge) ajoute("stop", "Ménopause avant 40 ans : l'insuffisance ovarienne prématurée demande une prise en charge différente, en médecine spécialisée.", "ine#7");
    const sysTx = tx.filter(m => [EO, ET, CO, AU].includes(m.def.c)), estTx = tx.filter(m => [EO, ET].includes(m.def.c)), progTx = tx.filter(m => m.def.c === PR), locTx = tx.filter(m => m.def.c === LO), nhTx = tx.filter(m => m.def.c === NH);
    if (tard && ev && syst) ajoute("att", "Amorce à 60 ans ou plus, ou plus de 10 ans après la ménopause : risque accru de cancer du sein et de l'ovaire, d'AVC et de maladie d'Alzheimer. Contre-indication relative.", ["ine#2", "scm#17"]);
    if (s.tas != null && (s.tas >= 130 || (s.tad != null && s.tad >= 80)) && !aig.includes("hta")) ajoute("info", "TA de " + s.tas + (s.tad ? "/" + s.tad : "") + " : seuil d'hypertension (130/80) atteint. Si l'HTA n'est pas maîtrisée, cocher « HTA non maîtrisée » : la stabiliser avant d'amorcer l'hormonothérapie.", ["ine#3", "hc25"]);
    const os = tot && !poi;

    if (ev) {
      /* --- statut */
      const ST = { pre: ["Périménopause précoce", "Cycles variables, intervalle sous 60 jours."], tard: ["Périménopause tardive", "Intervalle de 60 jours ou plus entre les cycles."], post: ["Postménopause", "Aménorrhée depuis 12 mois ou plus, sans autre cause évidente."], ind: ["Ménopause induite", "Ovariectomie bilatérale ou traitement gonadotoxique."] };
      if (ST[s.stat]) res.push({ t: "Statut", v: ST[s.stat][0], d: ST[s.stat][1], s: "ine#7" });
      if (s.age != null) res.push({ t: "Analyses", v: s.age >= 45 ? "Aucune requise" : s.amen === "oui" ? "FSH et estradiol à envisager" : "Seulement si l'aménorrhée persiste", d: s.age >= 45 ? "À 45 ans ou plus, le statut est clinique." : "Avant 45 ans : à envisager si l'aménorrhée dure plus de 3 mois sans contraceptif hormonal, ou après une hystérectomie.", s: "ine#1" });
      if (s.age != null && s.age < 45 && s.amen === "oui") et.push({ t: "Confirmer le statut", choix: [{ k: "fsh", l: "FSH et estradiol", s: "ine#1" }] });
      if (sais) { et.push({ t: "Saignements à investiguer d'abord", choix: s.stat === "post" ? [{ k: "sang", l: "Examen gynécologique et échographie endovaginale", d: "Biopsie de l'endomètre si l'épaisseur dépasse 4 mm.", s: "scm#27" }] : [{ k: "sang", l: "Examen gynécologique et investigation de l'endomètre", s: "ine#10" }] }); }
      const actif = (syst || local) && !horsAge, nhVoulu = s.pref === "nh";
      if (horsAge) et.push({ t: "Orientation", choix: [{ k: "poi", l: "Référence en médecine spécialisée", d: "Insuffisance ovarienne prématurée à évaluer.", note: "Référence en médecine spécialisée : ménopause avant 40 ans", s: "ine#7" }] });
      if (!sx.size && s.sx.has("0")) ajoute("ok", "Sans symptôme, la ménopause ne demande pas systématiquement de traitement.", "ine#1");
      if (actif && syst) {
        if (differe) ajoute("stop", "Différer l'hormonothérapie systémique jusqu'à l'investigation ou la stabilisation : " + [sais && "saignements inexpliqués"].concat(aig.map(k => L[k])).filter(Boolean).join(", ") + ".", "ine#3");
        if (at.length) { ajoute("att", "Antécédent à risque : traitement non hormonal d'abord. L'hormonothérapie demande un avis et une évaluation approfondie si le non hormonal échoue.", "ine#3"); et.push({ t: "Si le traitement non hormonal échoue", choix: [spec] }); }
        const legSeul = s.int === "leg" && sysSx.every(k => k === "svm"), pre = s.stat === "pre";
        if (s.int === "leg") res.push({ t: "Bouffées de chaleur légères", v: "Habitudes de vie", d: "La Société canadienne de ménopause réserve les médicaments aux bouffées modérées à sévères.", s: "scm#15" });
        else if (s.int) res.push({ t: "Bouffées de chaleur " + (s.int === "mod" ? "modérées" : "sévères"), v: at.length || nhVoulu ? "Traitement non hormonal" : tard && ev ? "Hormonothérapie à discuter" : "Hormonothérapie en premier choix", d: at.length ? "L'antécédent coché écarte l'hormonothérapie en première intention." : tard && ev && !nhVoulu ? "Amorce tardive : contre-indication relative. Peser les risques, ou choisir un traitement non hormonal." : "Le traitement non hormonal vient en second choix.", s: at.length ? "ine#3" : tard && ev && !nhVoulu ? ["ine#2", "scm#16", "scm#17"] : "scm#16" });
        const thm = !differe && !at.length;
        if (thm && pre) {
          et.push({ t: "Périménopause précoce", d: "Aucune donnée scientifique sur l'hormonothérapie à ce stade. Options à envisager si les symptômes nuisent à la qualité de vie.", s: "ine#2", choix: [
            { k: "coc", l: "Contraceptif hormonal", d: "Un contraceptif oral combiné à faible dose est possible en périménopause, sans contre-indication aux estrogènes.", note: "Contraceptif hormonal à envisager", s: ["ine#2", "scm#16"] },
            { k: "pms", l: "Progestérone micronisée seule", d: "Cyclique si les symptômes le sont. L'INESSS ne fixe pas de dose pour cet usage et n'a trouvé aucune étude.", note: "Progestérone micronisée seule, dose à préciser", s: "ine#2" }] });
        } else if (thm) {
          const pmin = tot ? 2 : 1, sch = !uterus ? null : s.cyc === "c" ? "cyc" : s.cyc === "l" || s.stat === "post" || s.stat === "ind" ? "cont" : null, plie = nhVoulu || legSeul;
          const td = ["tim2", "tim1", "gelp", "gels"].map(v => est(v, pmin)), po = [est("e2", pmin)];
          const dt = tot ? "Dose standard possible d'emblée, car la ménopause est survenue avant 45 ans." : "Débuter à faible dose. Les produits sont présentés sans ordre de préférence.";
          if (co.size) { op.push({ t: "1. Estrogène transdermique", d: dt + " Voie suggérée avec les comorbidités cochées.", replie: plie, cartes: td }); op.push({ t: "Estrogène oral", d: "Voie moins indiquée avec les comorbidités cochées.", replie: true, cartes: po }); }
          else op.push({ t: "1. Estrogène", d: dt + " Voie orale ou transdermique.", replie: plie, cartes: po.concat(td) });
          if (uterus && !diuOk) op.push({ t: "2. Progestagène, à combiner à l'estrogène", d: sch === "cyc" ? "Cycles aux moins de 3 mois : schéma cyclique, pour éviter les saignements imprévus." : sch === "cont" ? "Cycles aux 3 mois ou plus, ou absents : schéma continu." : "Préciser l'intervalle entre les cycles : cyclique sous 3 mois, continu à 3 mois ou plus.", replie: plie, cartes: progs(sch, false) });
          if (uterus && !diuOk && sch !== "cyc") op.push({ t: "Estrogène et progestagène en un seul produit", d: "À la place des étapes 1 et 2, en schéma continu seulement. Présenté sans ordre de préférence.", replie: true, cartes: combis() });
          if (uterus && !diuOk) op.push({ t: "Si le progestagène n'est pas toléré ou pas souhaité", d: "Un seul comprimé, à la place de l'estrogène et du progestagène.", replie: true, cartes: autres() });
          if (diuOk) ajoute("ok", "DIU au lévonorgestrel de moins de 5 ans : aucun progestagène à ajouter.", "ine#3");
          if (s.hyst === "oui") ajoute("info", "Hystérectomie : estrogène seul. Un progestagène se discute au cas par cas, par exemple si endométriose.", "ine#3");
          if (!s.hyst) ajoute("att", "Préciser si l'utérus est en place : un progestagène est alors nécessaire avec l'estrogène.", "ine#3");
          if (uterus && s.diu === "vieux") ajoute("att", "DIU de 5 ans ou plus : il ne protège plus l'endomètre de façon démontrée. Le remplacer ou ajouter un progestagène.", "ine#4");
        }
        op.push({ t: "Traitement non hormonal", d: "Pour les bouffées de chaleur. Les sources canadiennes ne donnent pas d'ordre; celui de l'American College of Physicians (octobre 2026) est indiqué sur chaque option.", replie: !(nhVoulu || at.length || differe) || legSeul, cartes: sx.has("svm") ? nonH() : [] });
        if (sx.has("gu")) op.push({ t: "Traitement local, au besoin", d: "Le traitement systémique suffit en général aux symptômes génito-urinaires. Un traitement local peut s'ajouter.", replie: !(at.length || nhVoulu), cartes: locaux({}) });
      }
      if (actif && local) {
        et.push({ t: "Sans ordonnance", d: "Seuls ou avec un traitement local.", choix: [{ k: "hyd", l: "Hydratant vaginal", d: "2 à 3 fois par semaine.", note: "Hydratant vaginal 2 à 3 fois par semaine", s: "pad#5" }, { k: "lub", l: "Lubrifiant", d: "Au besoin, avant l'activité sexuelle.", note: "Lubrifiant au besoin", s: "pad#5" }] });
        if (at.includes("sein")) { ajoute("att", "Symptômes génito-urinaires isolés et cancer du sein : non hormonal d'abord, puis avis avant tout traitement local hormonal.", ["ine#3", "scm#15"]); et.push({ t: "Si le non hormonal échoue", choix: [Object.assign({}, spec, { d: "Avec l'oncologie avant un estrogène vaginal." })] }); }
        op.push({ t: at.includes("sein") ? "Après avis de l'oncologie" : "1. Traitement local", d: "Efficacité semblable entre les produits. Aucun progestagène à ajouter.", replie: at.includes("sein"), cartes: locaux({}) });
      }
      if ((s.stat === "pre" || s.stat === "tard") && s.hyst !== "oui" && !diuOk) et.push({ t: "Contraception", fin: 1, choix: [{ k: "contra", l: "Besoins en contraception discutés", d: "Une grossesse reste possible en périménopause. Aux doses de la ménopause, l'hormonothérapie n'est pas un contraceptif.", note: "Contraception discutée", s: "ine#7" }] });
    } else {
      /* --- ajustement et suivi */
      const actuel = sysTx.length + locTx.length + nhTx.length;
      if (!tx.length) ajoute("info", "Inscrire le traitement actuel pour voir la prochaine étape.");
      if (tx.some(m => m.def.v === "ec" || m.def.v === "vec")) ajoute("att", "Estrogènes conjugués (Premarin), comprimés et crème vaginale : discontinués au Canada. Prévoir un autre produit.", "apc#1");
      const stop = [...aig]; if (sysTx.length && stop.length) { ajoute("stop", "Suspendre l'hormonothérapie systémique le temps d'investiguer ou de stabiliser : " + stop.map(k => L[k]).join(", ") + ".", "ine#6"); et.push({ t: "Suspendre", choix: [{ k: "susp", l: "Suspendre l'hormonothérapie", d: "Une reprise après 2 ou 3 mois compte comme une continuation.", note: "Hormonothérapie systémique suspendue", s: "ine#6", x: "sys" }] }); }
      if (sysTx.length && at.length) { ajoute("stop", "Antécédent qui sort de l'algorithme de l'INESSS : réévaluer la poursuite avec un médecin spécialiste ou un collègue expérimenté.", "ine#3"); et.push({ t: "Réévaluer la poursuite", choix: [spec] }); }
      const grave = sysTx.length && (stop.length || at.length);
      const sansProg = uterus && estTx.length && !progTx.length && !diuOk;
      if (sansProg) { ajoute("stop", "Estrogène systémique sans progestagène chez une femme non hystérectomisée : protéger l'endomètre.", "ine#3"); if (!grave) op.push({ t: "Ajouter un progestagène", d: "Continu si les cycles sont aux 3 mois ou plus ou absents; cyclique sinon.", cartes: progs(null, estTx.some(m => pal(m) === 3)) }); }
      if (!s.hyst && estTx.length && !progTx.length) ajoute("att", "Préciser si l'utérus est en place : un progestagène est alors nécessaire avec l'estrogène.", "ine#3");
      if (uterus && s.diu === "vieux" && estTx.length) ajoute("att", "DIU de 5 ans ou plus : le remplacer ou ajouter un progestagène.", "ine#4");
      if (s.hyst === "oui" && progTx.length) ajoute("info", "Hystérectomie : le progestagène n'est généralement pas nécessaire. Au cas par cas, par exemple si endométriose.", "ine#3");
      if (tx.some(m => m.def.v === "cba") && progTx.length) ajoute("att", "Bazédoxifène/estrogènes conjugués : aucun progestagène ni autre estrogène à ajouter.", "ine#4");

      /* saignements */
      if (uterus || !s.hyst) { if (s.sg === "abo" || (s.sg === "leg" && s.sgm === "l")) { ajoute("stop", s.sg === "abo" ? "Saignements abondants, persistants, postcoïtaux ou changés soudainement : investiguer l'endomètre, même dans les 6 premiers mois." : "Saignements imprévus à 6 mois ou plus de l'amorce : à investiguer.", ["ine#6", "ine#10"]); et.push({ t: "Saignements", choix: [{ k: "endo", l: "Examen gynécologique et investigation de l'endomètre", s: "ine#10" }] }); }
        else if (s.sg === "leg" && s.sgm === "c") { ajoute("ok", "Saignements légers à modérés dans les 6 premiers mois : aucune intervention nécessaire.", "ine#6"); const c = [{ k: "rassg", l: "Rassurer et surveiller", note: "Saignements légers des 6 premiers mois : rassurée, à surveiller", s: "ine#6", x: "sg" }];
          if (progTx.some(m => m.def.cont)) c.push({ k: "vcyc", l: "Passer au schéma cyclique", d: "Option si les cycles reviennent aux moins de 3 mois.", note: "Progestagène : passer au schéma cyclique", s: ["ine#5", "pad#8"], x: "sg" }); et.push({ t: "Saignements", choix: c }); } }

      const t0 = estTx[0] || tx.find(m => m.def.c === CO), p0 = t0 ? pal(t0) : null, choix = [], NOMV = m => m.def.l + (m.d ? " " + m.d : "");
      const palier = (m, k) => { const l = m.def.p.filter(q => q[1] === k).map(q => q[0]); return l[0] || null; }, monter = (m, k) => palier(m, k), dn = m => { const i = m.def.d.indexOf(m.d); return i > 0 ? m.def.d[i - 1] : null; };
      const freine = s.adh === "non" || s.tec === "non", eiN = vrai(s.ei);
      const okRep = s.rep === "ok", nonRep = s.rep === "non" || s.rep === "gu";
      if (nonRep && freine) { ajoute("att", "Corriger d'abord la prise ou la technique avant de changer la dose.", "ine#5"); et.push({ t: "Avant d'ajuster", choix: [].concat(s.adh === "non" ? [{ k: "adh", l: "Moyens pour une prise régulière", note: "Prise régulière du traitement revue", s: "ine#5" }] : [], s.tec === "non" ? [{ k: "tec", l: "Technique d'application enseignée", d: "Même moment chaque jour, peau propre et sèche, sans crème, sans masser; jamais sur les seins, le visage ou les aisselles. Laisser sécher.", note: "Technique d'application revue", s: "ine#8" }] : []) }); }
      if (!grave && t0 && !t0.d) ajoute("info", "Inscrire la dose de l'estrogène pour voir le palier suivant.");

      if (s.rep === "gu" && sysTx.length && !freine && !grave) op.push({ t: "Ajouter un traitement local", d: "Seuls les symptômes génito-urinaires persistent.", cartes: locTx.length ? [] : locaux({ s: ["ine#9", "ine#5"] }) });
      if ((s.rep === "non" || s.rep === "gu") && locTx.length && !freine) {
        if (s.dur && s.dur !== "l") ajoute("info", "Traitement local : attendre 3 mois avant de conclure à un échec.", "ine#9");
        else if (s.dur === "l") { et.push({ t: "Traitement local insuffisant après 3 mois", choix: [{ k: "acau", l: "Chercher une autre cause", d: "Examen gynécologique ou pH vaginal au besoin.", note: "Autre cause des symptômes génito-urinaires à chercher", s: ["ine#9", "ine#8"] }, ...(locTx.some(m => ["pra", "osp"].includes(m.def.v)) ? [{ k: "specl", l: "Consultation en gynécologie ou avis d'un collègue expérimenté", s: "ine#9" }] : [])] }); if (locTx.some(m => m.def.el)) op.push({ t: "Remplacer l'estrogène vaginal", d: "Si aucune autre cause. Un essai de 3 mois.", cartes: locaux2() }); }
      }
      if (s.rep === "non" && t0 && t0.d && !freine && !grave) {
        if (s.dur === "c") ajoute("info", "Attendre au moins 6 à 8 semaines à la même dose avant de conclure.", "ine#5");
        else if (s.dur) {
          const td = t0.def.c === ET || t0.def.td;
          if (p0 != null && p0 < 2) { const v = monter(t0, 2); if (v) choix.push({ k: "mon", l: "Passer à la dose standard", d: NOMV(t0) + " à " + v + ". Réévaluer dans 6 à 8 semaines.", note: "Augmenter " + bas(NOMV(t0)) + " à " + v, s: ["ine#9", "ine#4"], x: "sys" }); }
          else if (p0 === 2 && !td) op.push({ t: "Passer à la voie transdermique", d: "Dose standard orale insuffisante après 6 à 8 semaines.", cartes: ["tim2", "tim1", "gelp", "gels"].map(v => Object.assign(est(v, 2), { s: ["ine#9", "ine#4"], x: "sys", verbe: "Remplacer par" })) });
          else if (p0 === 2 && s.e2 == null) choix.push({ k: "e2", l: "Estradiol sérique", d: "Avant toute dose élevée. À tout moment de la journée.", s: ["ine#8", "ine#9"] }, Object.assign({}, spec, { s: "ine#9" }));
          else if (p0 === 2 && s.e2 < 200) { const v = monter(t0, 3); res.push({ t: "Estradiol sérique", v: nb(s.e2) + " pmol/L", d: "Sous 200 pmol/L : une dose plus élevée peut être envisagée.", s: "ine#8" }); if (v) choix.push({ k: "haut", l: "Passer à la dose élevée", d: NOMV(t0) + " à " + v + ". Au-delà de 400 pmol/L, plus d'effets indésirables. La dose du progestagène peut être augmentée." + (t0.def.v === "gelp" ? " Dépasse le maximum homologué de 2 pressions." : ""), note: "Augmenter " + bas(NOMV(t0)) + " à " + v, s: t0.def.v === "gelp" ? ["ine#8", "ine#4", "pad#8"] : ["ine#8", "ine#4"], x: "sys" }); else choix.push(Object.assign({}, spec, { d: "Aucune dose élevée dans le tableau de l'INESSS pour ce produit.", s: "ine#8" })); }
          else if (p0 === 2) { res.push({ t: "Estradiol sérique", v: nb(s.e2) + " pmol/L", d: "À 200 pmol/L ou plus : chercher une autre cause aux symptômes.", s: "ine#8" }); choix.push({ k: "acs", l: "Chercher une autre cause", note: "Autre cause des symptômes à chercher", s: "ine#8" }, Object.assign({}, spec, { s: "ine#8" })); }
          else if (p0 === 3) choix.push(Object.assign({}, spec, { d: "Dose élevée insuffisante.", s: "ine#9" }));
        }
      }
      /* effets indésirables */
      if (sysTx.length && eiN.length && !grave) {
        const c = [];
        if (s.eit === "tot") c.push({ k: "ras", l: "Rassurer : les effets s'estompent en quelques semaines", note: "Effets légers des premières semaines : rassurée", s: "ine#10", x: "sys" });
        else if (s.eit === "per") {
          const v = t0 && t0.d ? dn(t0) : null, td = t0 && (t0.def.c === ET || t0.def.td);
          if (v) c.push({ k: "bais", l: "Réduire la dose d'estrogène", d: NOMV(t0) + " à " + v + ".", note: "Réduire " + bas(NOMV(t0)) + " à " + v, s: "ine#10", x: "sys" });
          if (t0 && !td) op.push({ t: "Passer à la voie transdermique", d: v ? "Si les effets persistent malgré la réduction de la dose." : "La dose orale ne peut pas être réduite davantage.", replie: !!v, cartes: ["tim2", "tim1", "gelp", "gels"].map(x => Object.assign(est(x, 1), { s: ["ine#10", "ine#4"], x: "sys", verbe: "Remplacer par" })) });
          if (td && !v) { if (s.e2 == null) c.push({ k: "e2", l: "Estradiol sérique", d: "Effets malgré une faible dose transdermique.", s: ["ine#8", "ine#10"] }, Object.assign({}, spec, { s: "ine#10" })); else { res.push({ t: "Estradiol sérique", v: nb(s.e2) + " pmol/L", d: s.e2 > 400 ? "Au-dessus de 400 pmol/L : absorption transdermique possiblement excessive." : "Sous 400 pmol/L : changer de formulation.", s: "ine#8" }); if (s.e2 > 400) c.push({ k: "vpo", l: "Passer à la voie orale", d: co.size ? "Comorbidité présente : la voie transdermique reste suggérée. Un avis est préférable." : "17β-estradiol 0,5 mg DIE.", note: "Remplacer par 17β-estradiol 0,5 mg PO DIE", s: ["ine#8", "ine#4"], x: "sys" }, Object.assign({}, spec, { s: "ine#8" })); else if (t0.def.c === ET) c.push({ k: "form", l: t0.def.gel ? "Remplacer le gel par un timbre" : "Remplacer le timbre par un gel", d: t0.def.gel ? "Timbre de 25 mcg." : "Gel 0,06 %, 1 pression DIE, ou sachet de 0,5 g DIE.", note: t0.def.gel ? "Remplacer le gel par un timbre de 17β-estradiol 25 mcg" : "Remplacer le timbre par un gel de 17β-estradiol à faible dose", s: ["ine#8", "ine#4"], x: "sys" }); } }
          if (!t0) c.push(Object.assign({}, spec, { s: "ine#10" }));
        } else ajoute("info", "Préciser le moment et l'intensité des effets indésirables.");
        if (c.length) et.push({ t: "Effets indésirables", choix: c });
        if (progTx.length && s.eit === "per" && ["mas", "bal", "hum", "som"].some(k => s.ei.has(k))) et.push({ t: "Intolérance possible au progestagène", d: "Options de la Société canadienne de ménopause.", s: "scm#34", choix: [].concat(progTx.some(m => m.def.cyc) ? [{ k: "pcont", l: "Passer au schéma continu", note: "Progestagène : passer au schéma continu", s: "scm#34", x: "pro" }] : [], [{ k: "pchg", l: progTx.some(m => m.def.amp || m.def.v === "net") ? "Passer à la progestérone micronisée" : "Changer de progestagène", d: progTx.some(m => m.def.amp || m.def.v === "net") ? "100 mg HS en continu, ou 200 mg HS 14 jours sur 28." : "Acétate de médroxyprogestérone 2,5 mg DIE en continu, ou 5 mg DIE 14 jours sur 28.", note: progTx.some(m => m.def.amp || m.def.v === "net") ? "Remplacer le progestagène par la progestérone micronisée" : "Remplacer par l'acétate de médroxyprogestérone", s: ["scm#34", "ine#4"], x: "pro" }, { k: "pdiu", l: "DIU au lévonorgestrel 52 mg", d: "Aux 5 ans. Non homologué pour cet usage.", note: "Remplacer le progestagène par un DIU au lévonorgestrel 52 mg", s: ["scm#34", "ine#2"], x: "pro" }, { k: "pvag", l: "Progestérone micronisée par voie vaginale", d: "Hors monographie. La source ne donne pas de dose.", note: "Progestérone micronisée par voie vaginale, dose à préciser", s: "scm#34", x: "pro" }, { k: "pcba", l: "Bazédoxifène/estrogènes conjugués", d: "20/0,45 mg DIE, à la place de l'estrogène et du progestagène. Non remboursé.", note: "Remplacer l'hormonothérapie par bazédoxifène/estrogènes conjugués 20/0,45 mg DIE", s: ["scm#34", "ine#4"], x: "pro" }]) });
        if (s.ei.has("aur")) { ajoute("att", "Auras aggravées : réduire la dose, puis interrompre au besoin.", "scm#34"); et.push({ t: "Auras migraineuses", choix: [{ k: "aura", l: "Interrompre l'hormonothérapie", d: "Si les auras s'aggravent malgré une dose réduite.", note: "Hormonothérapie interrompue : auras aggravées", s: "scm#34", x: "sys" }, { k: "neuro", l: "Avis en neurologie", d: "En cas de doute.", s: "scm#34" }] }); }
      }
      if (s.dep === "oui") et.push({ t: "Symptômes dépressifs persistants", choix: [{ k: "psy", l: "Psychothérapie", s: "ine#5" }, { k: "ad", l: "Antidépresseur à envisager", d: "En ajout ou à la place de l'hormonothérapie.", note: "Antidépresseur à envisager", s: "ine#5" }] });
      /* non hormonal */
      const parTam = s.horm === "tam" && nhTx.some(m => m.def.v === "par");
      if (nhTx.length && (s.rep === "non" && !freine || parTam)) { const c = [], m0 = nhTx[0], nx = { ven: { "37,5 mg DIE": "75 mg DIE", "75 mg DIE": "150 mg DIE" }, des: s.dfg != null && s.dfg < 30 ? {} : { "50 mg DIE": "100 mg DIE" }, esc: (s.age != null && s.age >= 65) || med.has("cir") ? { "5 mg DIE": "10 mg DIE" } : { "5 mg DIE": "10 mg DIE", "10 mg DIE": "20 mg DIE" }, cit: { "10 mg DIE": "20 mg DIE" }, par: { "10 mg DIE": "20 mg DIE" }, gab: { "300 mg DIE": "300 mg TID" }, pre: { "150 mg par jour": "300 mg par jour" }, clo: { "0,05 mg BID": "0,05 mg TID" }, oxy: { "2,5 mg BID": "5 mg BID" } }, v = (nx[m0.def.v] || {})[m0.d];
        const rein = s.dfg != null && s.dfg < 60 && ["gab", "pre"].includes(m0.def.v); if (rein) ajoute("att", "DFGe sous 60 : ne pas augmenter sans ajuster la dose à la clairance.", m0.def.v === "gab" ? "neu#6" : "lyr#7");
        if (parTam) c.push({ k: "parx", l: "Paroxétine à remplacer", d: "Le tamoxifène perd de son effet (CYP2D6).", note: "Paroxétine à remplacer (tamoxifène en cours)", s: "ons#6", x: "nh" }); else if (v && !rein) c.push({ k: "nhm", l: "Augmenter la dose", d: NOMV(m0) + " à " + v + ".", note: "Augmenter " + bas(NOMV(m0)) + " à " + v, s: m0.def.v === "par" ? "apc#4" : ["ven", "des", "esc", "cit"].includes(m0.def.v) ? "scm#54" : "scm#55", x: "nh" }); if (c.length) et.push({ t: parTam ? "Interaction avec le tamoxifène" : "Traitement non hormonal insuffisant", choix: c });
        op.push({ t: "Changer de traitement non hormonal", d: "Les sources canadiennes ne donnent pas d'ordre; celui de l'American College of Physicians (octobre 2026) est indiqué sur chaque option.", replie: c.length > 0 && !parTam, cartes: nonH().filter(x => !nhTx.some(m => m.def.v === x.k)) }); if (at.length) et.push({ t: "Si le non hormonal échoue", choix: [spec] }); }
      if (nhTx.some(m => m.def.v === "fez")) { et.push({ t: "Fézolinétant : bilan hépatique", choix: [{ k: "hepf", l: "ALT, AST, phosphatase alcaline et bilirubine", d: "Chaque mois pendant 3 mois, puis à 6 et 9 mois.", note: "Bilan hépatique (fézolinétant)", s: ["veo#7", "pad#11"] }] }); if (med.has("ats")) ajoute("att", "ALT ou AST élevées sous fézolinétant : cesser au-delà de 5 fois la normale, ou de 3 fois si la bilirubine dépasse 2 fois la normale.", "pad#11"); }
      if (tx.some(m => m.def.v === "par") && s.horm === "tam") ajoute("stop", "Paroxétine et tamoxifène : association contre-indiquée (CYP2D6). La remplacer.", "ons#6");
      if (choix.length) et.push({ t: "Prochaine étape", choix });

      /* satisfaisant, durée et arrêt */
      if (okRep && actuel && !grave && (sansProg || !al.some(x => x.n === "stop"))) { const c = sansProg ? [] : [{ k: "main", l: "Poursuivre le même traitement", note: "Poursuivre le même traitement", s: "ine#5", x: "sys" }], v = t0 && t0.d ? dn(t0) : null; if (v) c.push({ k: "min", l: "Réduire la dose, si possible", d: "Viser la dose minimale efficace : " + v + ".", note: "Réduire " + bas(NOMV(t0)) + " à " + v, s: "ine#5", x: "sys" }); if (c.length) et.unshift({ t: "Traitement efficace", choix: c }); }
      const long = (s.age != null && s.age >= 65) || (s.ans != null && s.ans >= 10);
      if (sysTx.length && long && !grave) { res.push({ t: "Durée", v: "Réévaluer la poursuite", d: "65 ans ou plus, ou 10 ans ou plus de traitement. Aucune durée maximale n'est définie, mais certains risques augmentent avec la durée.", s: "ine#6" });
        et.push({ t: "Durée et arrêt", choix: [{ k: "ess", l: "Essai d'arrêt de 2 à 3 mois", d: "Immédiat ou progressif, aux 5 ans. Reprise rapide possible si les symptômes reviennent et nuisent.", note: "Essai d'arrêt de l'hormonothérapie de 2 à 3 mois", s: "ine#6", x: "sys" }, { k: "cont", l: "Poursuivre : les symptômes persistent et nuisent", note: "Hormonothérapie poursuivie : symptômes persistants à l'arrêt ou à la réduction", s: "ine#6", x: "sys" }] }); }
      else if (sysTx.length && tot && s.age != null && s.age < 52) res.push({ t: "Durée", v: "Poursuivre au moins jusqu'à l'âge naturel de la ménopause", d: "Âge moyen : 52 ans. Réévaluer ensuite.", s: ["ine#6", "ine#7"] });
      if (locTx.length && s.type === "suivi") res.push({ t: "Traitement local", v: "Aussi longtemps que les symptômes gênent", d: "Ils reviennent généralement à l'arrêt.", s: "ine#6" });
    }

    /* --- repères de risque */
    if ((ev && syst && !horsAge && !differe && !at.length && s.stat !== "pre") || (!ev && sysTx.length)) { const l = s.hyst === "oui" ? ["Cancer du sein : aucune différence, ou légère diminution.", "Thromboembolie : pas d'augmentation observée avec le 17β-estradiol seul.", "Vésicule biliaire, voie orale : 10 cas de plus sur 1000 (base : 16)."] : ["Cancer du sein : aucune différence observée sur 8 ans par voie transdermique ou avec la progestérone micronisée; 6 cas de plus sur 1000 par voie orale (base : 22).", "Le risque de cancer du sein augmente avec la durée du traitement.", "Thromboembolie : aucune différence par voie transdermique, 70 % de plus par voie orale."];
      res.push({ t: "Risques à discuter", v: s.hyst === "oui" ? "Estrogène seul" : "Estrogène et progestagène", d: "17β-estradiol comparé à l'absence de traitement. Preuves faibles à très faibles.", l, s: s.hyst === "oui" ? ["risq#14", "risq#15"] : ["risq#6", "risq#9"] }); }

    /* --- plan commun */
    if (os && !horsAge) et.push({ t: "Ménopause avant 45 ans", fin: 1, d: "Facteur de risque de fracture de fragilisation et de maladie cardiovasculaire.", s: "ine#7", choix: [{ k: "osc", l: "Prévention osseuse et cardiovasculaire", note: "Prévention des fractures et des maladies cardiovasculaires", s: "ine#7" }] });
    const hormon = !horsAge && (ev ? syst && !differe && !at.length && s.stat !== "pre" : sysTx.length > 0);
    if (med.has("lev") && hormon) et.push({ t: "Analyses", fin: 1, choix: [{ k: "tsh", l: "TSH dans 6 à 12 semaines", d: "Un estrogène peut diminuer l'effet de la lévothyroxine.", note: "TSH 6 à 12 semaines après le changement d'estrogène", s: "pad#7" }] });
    if (sx.has("svm") || (ev && syst)) et.push({ t: "Habitudes de vie", fin: 1, replie: s.int !== "leg", choix: [{ k: "frais", l: "Vêtements légers et air frais", d: "Climatisation ou ventilation.", note: "Vêtements légers, air frais", s: "scm#15" }, { k: "exo", l: "Exercice régulier", s: "scm#15" }, { k: "alct", l: "Éviter l'alcool et le tabac", s: "scm#15" }, { k: "tcc", l: "Thérapie cognitivo-comportementale", d: "Ou réduction du stress par la pleine conscience.", note: "Thérapie cognitivo-comportementale ou pleine conscience", s: "scm#17" }] });
    if (!horsAge && (sx.size || tx.length)) { const rv = []; if (ev || s.type === "ajust") { rv.push({ k: "rv8", l: "RV dans 6 à 8 semaines", d: "Délai pour juger de l'effet systémique.", s: ["ine#3", "ine#6"], x: "rv" }, { k: "rv3", l: "RV dans 3 mois", d: "Après l'amorce ou un changement; délai pour juger d'un traitement local.", s: "ine#6", x: "rv" }); } if (s.type === "suivi" || s.rep === "ok") rv.push({ k: "rvan", l: "RV dans 1 an", d: "Quand le traitement est stable.", s: "ine#6", x: "rv" }); if (s.type === "suivi") rv.push({ k: "rv3", l: "RV dans 3 mois", d: "Si le traitement change.", s: "ine#6", x: "rv" });
      et.push({ t: "Prochain rendez-vous", fin: 1, choix: rv.filter((x, i) => rv.findIndex(y => y.k === x.k) === i) }); }
    if (hormon) su.push({ t: "À retenir", l: [["Aucune analyse n'est requise avant ou pendant l'hormonothérapie, sauf besoin clinique.", ["ine#6", "ine#8"]], ["Effet sur les bouffées de chaleur : 1 à 4 semaines, jusqu'à 6 à 8 semaines à faible dose. Traitement local : 1 à 3 mois.", "ine#6"], ["Préparations magistrales et implants hormonaux : non recommandés, car non homologués.", "ine#2"], ["Dosages salivaires ou urinaires des hormones : non recommandés.", "ine#8"], ["Une pénurie touche certains timbres : vérifier la disponibilité avec la pharmacie.", "apc#1"]] });
    const vues = new Set(); et.forEach(x => { if (x.choix) x.choix = x.choix.filter(c => !vues.has(c.k) && vues.add(c.k)); });
    if (ev && !s.sx.size && s.age != null && !op.length) ajoute("info", "Cochez les symptômes, ou « Aucun », pour voir les options de traitement.");
    return { alertes: al, resume: res, etapes: et.filter(x => x.choix ? x.choix.length : true), options: op.filter(g => g.cartes.length), ecartes: [...new Map(ec.map(x => [x.t, x])).values()], suivi: su.filter(x => x.l.length), syst, local, horsAge, tot, at, tard };
  }

  function note(s, r) {
    const l = [];
    if (r.horsAge) l.push("Ménopause avant 40 ans, à évaluer en médecine spécialisée");
    else if (s.type === "eval") { const st = { pre: "Périménopause précoce", tard: "Périménopause tardive", post: "Postménopause", ind: "Ménopause induite" }[s.stat] || "Ménopause ou périménopause"; l.push(st + (r.syst ? " symptomatique" : r.local ? ", syndrome génito-urinaire" : "")); if (r.at.length && r.syst) l.push("Antécédent à risque : traitement non hormonal d'abord"); }
    else { l.push("Ménopause traitée" + (s.rep === "ok" ? ", soulagement satisfaisant" : s.rep ? ", soulagement insuffisant" : "")); }
    if (r.tot && !r.horsAge) l.push("Ménopause avant 45 ans");
    r.alertes.filter(a => a.n === "stop" && !/avant 40 ans/.test(a.t)).forEach(a => l.push(a.t.replace(/\.$/, ""))); return { impression: l };
  }
  const C = { nom: "Ménopause", src: SRC, types: [["eval", "Évaluation"], ["ajust", "Ajustement"], ["suivi", "Suivi annuel"]], groupes: G, calc, note, attente: "Inscrivez d'abord l'âge et les symptômes." };
  if (typeof window !== "undefined" && window.VISITE) window.VISITE(window.NIVEAU2 ? window.NIVEAU2(C, window.NIVEAU2_D) : C); if (typeof module !== "undefined") module.exports = Object.assign(C, { M, NOMS: M.map(m => m.l) });
})();
