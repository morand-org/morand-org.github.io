/* Antibiotiques courants : données et règles, sans interface (lues par antibiotiques.js et par les tests, dans Node).
   Chaque dose vient du guide de l'INESSS nommé par `s`; ce qui vient d'ailleurs porte `hors: true` dans SRC.
   Vérifié par outils/antibiotiques/verifier.cjs (chaque molécule et chaque dose cherchées dans le texte du guide). */
(function (racine, fabrique) {
  const ATB = fabrique();
  if (typeof module === "object" && module.exports) module.exports = ATB; else racine.ATB = ATB;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const B = "https://www.inesss.qc.ca/fileadmin/doc/";
  const PM = "https://pdf.hres.ca/dpd_pm/";
  const SRC = {
    allergie: { t: "Allergie présumée aux pénicillines", d: "nov. 2025", u: B + "INESSS/Rapports/Medicaments/Outil_allergies_penicillines_vfinale.pdf" },
    oma: { t: "Otite moyenne aiguë chez l'enfant", d: "2016, révisé 2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide-Otite-Enfant.pdf" },
    pharyngite: { t: "Pharyngite-amygdalite", d: "2016, révisé 2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide-PharyngiteAmygdalite.pdf" },
    "sinus-ad": { t: "Rhinosinusite aiguë chez l'adulte", d: "2016, révisé 2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide-Rhinosinusite-Adulte.pdf" },
    "sinus-enf": { t: "Rhinosinusite aiguë chez l'enfant", d: "2016, révisé 2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide-Rhinosinusite-Enfant.pdf" },
    bronchite: { t: "Bronchite aiguë", d: "sept. 2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide_BronchiteAigue.pdf" },
    "pac-ad": { t: "Pneumonie acquise en communauté, adulte", d: "2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide_Pneumo_Web.pdf" },
    "pac-enf": { t: "Pneumonie acquise en communauté, enfant", d: "2016, révisé 2017", u: B + "CDM/UsageOptimal/Guides-serieI/Guide-Pneumonie-Enfant.pdf" },
    mpoc: { t: "Exacerbation aiguë de la MPOC", d: "avril 2026", u: B + "CDM/UsageOptimal/Guides-serieI/INESSS_GUO_EAMPOC.pdf" },
    "pmn-mpoc": { t: "Protocole médical national, EAMPOC", d: "nov. 2025", u: B + "INESSS/Ordonnances_collectives/EAMPOC/INESSS_Protocole_medical_national_EAMPOC_Final.pdf" },
    urinaire: { t: "Infection urinaire, 14 ans et plus", d: "2024", u: B + "CDM/UsageOptimal/Guides-serieI/Guide_InfectionUrinaire.pdf" },
    "urinaire-pmn": { t: "Protocole médical national, infection urinaire", d: "avril 2026", u: B + "INESSS/Ordonnances_collectives/Infection_urinaire/INESSS_Infection_urinaire_PMN.pdf" },
    "cellulite-ad": { t: "Cellulite infectieuse chez l'adulte", d: "nov. 2026", u: B + "INESSS/Outils/GUO/Cellulite/INESSS-GUO_Cellulite_Adulte.pdf" },
    "cellulite-enf": { t: "Cellulite infectieuse chez l'enfant", d: "nov. 2026", u: B + "INESSS/Outils/GUO/Cellulite/INESSS-GUO_Cellulite_Enfant.pdf" },
    "plaie-trauma": { t: "Soins de plaie traumatique", d: "oct. 2026", u: B + "INESSS/Rapports/Usage_optimal/Soins_de_plaie_traumatique_VF.pdf" },
    pied: { t: "Infection du pied diabétique chez l'adulte", d: "déc. 2025", u: B + "INESSS/Rapports/Usage_optimal/GUO_pied_diabetique_INESSS_VF.pdf" },
    "itss-algo": { t: "Algorithme de traitement des ITSS", d: "nov. 2026", u: B + "INESSS/Outils/Guides_ITSS/INESSS-Algorithme-traitement-ITSS.pdf" },
    lgv: { t: "MSSS, lymphogranulomatose vénérienne", d: "2019", u: "https://publications.msss.gouv.qc.ca/msss/fichiers/2017/17-328-01W.pdf", hors: true },
    "itss-synd": { t: "ITSS, approche syndromique", d: "déc. 2024", u: B + "INESSS/Outils/Guides_ITSS/Guide_ITSS-Syndromes.pdf" },
    "itss-ctng": { t: "Chlamydia et gonorrhée", d: "nov. 2026", u: B + "INESSS/Outils/Guides_ITSS/Guide_ITSS-Chlamydia_gonorrhoeae.pdf" },
    "itss-syph": { t: "Syphilis", d: "févr. 2025", u: B + "INESSS/Outils/Guides_ITSS/ITSS_Syphilis_WEB_FR.pdf" },
    "itss-mg": { t: "Mycoplasma genitalium", d: "janv. 2025", u: B + "INESSS/Rapports/Usage_optimal/Guide_ITSS_Mycoplasma_genitalium.pdf" },
    "itss-tv": { t: "Trichomonas vaginalis", d: "janv. 2025", u: B + "INESSS/Rapports/Usage_optimal/Guide_ITSS_Trichomonas_vaginalis_INESSS.pdf" },
    "pmn-itss": { t: "Protocole médical national, chlamydia et gonorrhée", d: "nov. 2026", u: B + "INESSS/Ordonnances_collectives/Chlam-Gono/INESSS_Protocole_national_ITSS.pdf" },
    "pmn-vag": { t: "Protocole médical national, pertes vaginales", d: "janv. 2025", u: B + "INESSS/Ordonnances_collectives/Vaginite/INESSS_Protocole_medical_national_pertes-vaginales-inhabituelles_Final.pdf" },
    "pmn-warf": { t: "Protocole médical national, warfarine", d: "", u: B + "INESSS/Ordonnances_collectives/Anticoagulotherapie/INESSS_Protocole_medical_national_Warfarine.pdf" },
    herpes: { t: "Herpès génital", d: "", u: B + "INESSS/Outils/Guides_ITSS/INESSS_GUIDE_ITSS_Herpes_genital_GUO.pdf" },
    divert: { t: "Antibiothérapie de la diverticulite", d: "août 2024", u: B + "INESSS/Rapports/Usage_optimal/Aide-Memoire_Diverticulite.pdf" },
    iia: { t: "Infections intra-abdominales chez l'adulte", d: "août 2024", u: B + "INESSS/Rapports/Usage_optimal/GUO_IIA.pdf" },
    cdiff: { t: "Diarrhée ou colite à C. difficile", d: "mars 2025", u: B + "INESSS/Rapports/Traitement/Guide_Cdifficile_FINAL.pdf" },
    hpylori: { t: "Infection à H. pylori", d: "", u: B + "INESSS/Rapports/Biologie_medicale/GUO_H_Pylori_INESSS.pdf" },
    "lyme-ad": { t: "Maladie de Lyme chez l'adulte", d: "mars 2021", u: B + "INESSS/Rapports/Biologie_medicale/Lyme_Diag-traitement/Guide_Lyme-adulte_web_FR.pdf" },
    "lyme-enf": { t: "Maladie de Lyme chez l'enfant", d: "mars 2021", u: B + "INESSS/Rapports/Biologie_medicale/Lyme_Diag-traitement/Guide_Lyme-enfant_web_FR.pdf" },
    "lyme-ppe": { t: "Prophylaxie de la maladie de Lyme", d: "", u: B + "INESSS/Rapports/Biologie_medicale/Lyme_PPE/Outil_aide_decision_PPE.pdf" },
    blepharite: { t: "Blépharites", d: "", u: B + "INESSS/Outils/GUO/Blepharites/Guide_Blepharite_web_FR_VF.pdf" },
    endocardite: { t: "Prophylaxie de l'endocardite infectieuse", d: "oct. 2025", u: B + "INESSS/Outils/Guides_antibio_II/endocardite_web_FR.pdf" },
    zona: { t: "Zona ophtalmique", d: "", u: B + "INESSS/Outils/GUO/Zona/Guide_ZonaOphtalmique_web_FR_VF.pdf" },
    influenza: { t: "Influenza, enfant et adulte", d: "févr. 2025", u: B + "INESSS/Rapports/Usage_optimal/Guide_Influenza_enfant_adulte_web_FR_01.pdf" },
    "cdc-vb": { hors: true, t: "CDC, vaginose bactérienne", d: "2021", u: "https://www.cdc.gov/std/treatment-guidelines/bv.htm" },
    "bd-clindav": { hors: true, t: "Santé Canada, base de données", d: "juin 2026", u: "https://health-products.canada.ca/dpd-bdpp/info?lang=fra&code=15942" },
    "m-pylera": { hors: true, t: "Monographie, Pylera", d: "", u: PM + "00076786.PDF" },
    clm: { hors: true, t: "Guide d'antibiothérapie, Hôpital Charles-Le Moyne, 7e éd.", d: "mai 2023" },
    "m-amox": { hors: true, t: "Monographie, amoxicilline", d: "nov. 2025", u: PM + "00082396.PDF" },
    "m-cephalexine": { hors: true, t: "Monographie, céphalexine", d: "", u: PM + "00070030.PDF" },
    "m-cloxa": { hors: true, t: "Monographie, cloxacilline", d: "", u: PM + "00062244.PDF" },
    "m-cefadro": { hors: true, t: "Monographie, céfadroxil", d: "", u: PM + "00074670.PDF" },
    "m-levo": { hors: true, t: "Monographie, lévofloxacine", d: "", u: PM + "00081735.PDF" },
    "m-moxi": { hors: true, t: "Monographie, moxifloxacine", d: "", u: PM + "00067523.PDF" },
    "m-cipro": { hors: true, t: "Monographie, ciprofloxacine", d: "", u: PM + "00086206.PDF" },
    "m-clinda": { hors: true, t: "Monographie, clindamycine", d: "", u: PM + "00075287.PDF" },
    "m-flagyl": { hors: true, t: "Monographie, métronidazole", d: "", u: PM + "00080486.PDF" },
    "m-valacy": { hors: true, t: "Monographie, valacyclovir", d: "", u: PM + "00086522.PDF" },
    "m-famci": { hors: true, t: "Monographie, famciclovir", d: "", u: PM + "00055187.PDF" },
    "m-ertap": { hors: true, t: "Monographie, ertapénem", d: "juin 2022", u: PM + "00066189.PDF" },
    "m-linez": { hors: true, t: "Monographie, linézolide", d: "févr. 2018", u: PM + "00044395.PDF" },
    "m-acyclo": { hors: true, t: "Monographie, acyclovir", d: "", u: PM + "00086026.PDF" },
  };

  /* Molécules. cl : classe (pen, sim, dif = céphalosporine identique ou similaire, différente). co : comprimés ou capsules (mg);
     su : suspensions (mg par 5 ml), formats commercialisés selon la Base de données sur les produits pharmaceutiques, déc. 2026. */
  const M = {
    amox: { n: "Amoxicilline", cl: "pen", co: [500, 250], su: [250, 125] },
    amoxclav: { n: "Amoxicilline-clavulanate", cl: "pen", co: [875, 500], su: [400, 200], aff: { 875: "875/125", 500: "500/125" }, sx: " (7:1)" },
    penv: { n: "Pénicilline V", cl: "pen", co: [300] },
    cloxa: { n: "Cloxacilline", cl: "pen", co: [500, 250], su: [125] },
    peng: { n: "Benzathine pénicilline G", cl: "pen" },
    pengiv: { n: "Pénicilline G", cl: "pen" },
    ampi: { n: "Ampicilline", cl: "pen" },
    piptazo: { n: "Pipéracilline-tazobactam", cl: "pen" },
    cephalexine: { n: "Céphalexine", cl: "sim", co: [500, 250], su: [250, 125] },
    cefadroxil: { n: "Céfadroxil", cl: "sim", co: [500] },
    cefprozil: { n: "Cefprozil", cl: "sim", co: [500, 250], su: [250, 125] },
    cefurox: { n: "Céfuroxime axétil", cl: "dif", co: [500, 250], su: [125] },
    cefixime: { n: "Céfixime", cl: "dif", co: [400], su: [100] },
    cefazoline: { n: "Céfazoline", cl: "dif" },
    ceftriaxone: { n: "Ceftriaxone", cl: "dif" },
    ertapenem: { n: "Ertapénem", cl: "carba" },
    clarithro: { n: "Clarithromycine", cl: "mac", co: [500, 250], su: [250, 125] },
    clarithroxl: { n: "Clarithromycine XL", cl: "mac", co: [500] },
    azithro: { n: "Azithromycine", cl: "mac", co: [250], su: [200, 100] },
    doxy: { n: "Doxycycline", cl: "tet", co: [100] },
    tetra: { n: "Tétracycline", cl: "tet", co: [250] },
    tmpsmx: { n: "Triméthoprime-sulfaméthoxazole", cl: "sul", co: [160, 80], su: [40], aff: { 160: "160/800", 80: "80/400", 320: "320/1600", 40: "40/200" }, tmp: true },
    tmp: { n: "Triméthoprime", cl: "tmp", co: [100] },
    nitro: { n: "Nitrofurantoïne, monohydrate et macrocristaux", cl: "nif", co: [100] },
    nitroma: { n: "Nitrofurantoïne, macrocristaux seuls", cl: "nif", co: [50] },
    fosfo: { n: "Fosfomycine trométhamine", cl: "fos", sachet: 3000 },
    cipro: { n: "Ciprofloxacine", cl: "fq", co: [750, 500, 250] },
    ciproxl: { n: "Ciprofloxacine XL", cl: "fq", co: [500, 1000] },
    levo: { n: "Lévofloxacine", cl: "fq", co: [750, 500, 250] },
    moxi: { n: "Moxifloxacine", cl: "fq", co: [400] },
    clinda: { n: "Clindamycine", cl: "lin", co: [300, 150], su: [75] },
    metro: { n: "Métronidazole", cl: "nit", co: [500, 250] },
    vanco: { n: "Vancomycine", cl: "gly", co: [125, 250] },
    fidaxo: { n: "Fidaxomicine", cl: "mcl", co: [200] },
    genta: { n: "Gentamicine", cl: "ami" },
    linez: { n: "Linézolide", cl: "oxa" },
    bismuth: { n: "Sous-salicylate de bismuth", cl: "bis" },
    ipp: { n: "IPP, dose standard", cl: "ipp" },
    clindav: { n: "Clindamycine, crème vaginale 2 %", cl: "lin" },
    metrov: { n: "Métronidazole, gel vaginal 0,75 %", cl: "nit" },
    cipronem: { n: "Ciprofloxacine, gouttes otiques, avec ou sans corticostéroïde", cl: "fqt" },
    erythro: { n: "Érythromycine 0,5 %, onguent ophtalmique", cl: "mact" },
    fusid: { n: "Acide fusidique 1 %, ophtalmique", cl: "top" },
    polyg: { n: "Polymyxine B et gramicidine, ophtalmique", cl: "top" },
    valacy: { n: "Valacyclovir", cl: "av", co: [1000, 500] },
    acyclo: { n: "Acyclovir", cl: "av", co: [800, 400, 200] },
    famci: { n: "Famciclovir", cl: "av", co: [500, 250, 125] },
    oselt: { n: "Oseltamivir", cl: "av", co: [75, 45, 30], su: [30] },
    zana: { n: "Zanamivir", cl: "av" },
  };
  const FR = { DIE: 1, BID: 2, TID: 3, QID: 4, "5 fois par jour": 5, "DIE HS": 1, q8h: 3, q6h: 4, q12h: 2, q48h: 0.5, q36h: 2 / 3, "3 fois/semaine": 3 / 7 };

  /* Phases : A = dose fixe (mg); K = mg/kg/jour à diviser; D = mg/kg par dose. Le maximum est par dose. */
  const A = (mg, f, j, x) => Object.assign({ mg, f, j }, x);
  const K = (kgj, f, max, j, x) => Object.assign({ kgj, f, max, j }, x);
  const D = (kg, f, max, j, x) => Object.assign({ kg, f, max, j }, x);
  const T = (texte, j) => ({ texte, j });
  /* Option : un ou plusieurs médicaments. d : durée (fenêtre); n : précision du guide. */
  const O = (m, ph, x) => Object.assign({ comp: [{ m, ph: Array.isArray(ph) ? ph : [ph] }] }, x);
  const C = (l, x) => Object.assign({ comp: l.map(([m, ph, v]) => ({ m, ph: Array.isArray(ph) ? ph : [ph], voie: v })) }, x);
  const Z5 = [A(500, "DIE", 1), A(250, "DIE", 4)];
  const Z5K = [D(10, "DIE", 500, 1), D(5, "DIE", 250, 4)];
  const G = (t, opts, x) => Object.assign({ t, opts: opts.filter(Boolean), rang: "egal" }, x);
  const ORDRE = { rang: "ordre" };
  const ALPHA = { rang: "egal", pourquoi: "L'INESSS les inscrit par ordre alphabétique." };
  const EGAL = { rang: "egal", pourquoi: "Aucune préférence écrite dans le guide." };
  const URI = { rang: "ordre", pourquoi: "L'INESSS les énumère selon l'efficacité, le risque d'effets indésirables et le coût." };
  const ALL = { k: "all" }, SEC = { k: "sec" }, DER = { k: "der" }, IV = { k: "iv" };
  const mix = (...a) => Object.assign({}, ...a);

  /* Terrain et médicaments : libellés des pastilles. */
  const TERRAIN = {
    foie: "Insuffisance hépatique sévère", ictmac: "Ictère ou hépatite sous macrolide", ictclav: "Atteinte hépatique sous amox-clav", mono: "Mononucléose",
    qt: "QT long", ary: "Arythmie ventriculaire ou trouble électrolytique", mcas: "Maladie coronarienne", mya: "Myasthénie grave", ane: "Anévrisme aortique ou risque", tendon: "Tendinopathie, polyarthrite rhumatoïde", epi: "Épilepsie ou trouble du SNC",
    g6pd: "Déficit en G6PD", fol: "Carence en folate, anémie mégaloblastique", k: "Hyperkaliémie", porph: "Porphyrie", mii: "Colite, MII ou C. difficile antérieur", oeso: "Trouble de l'œsophage", dysph: "Dysphagie",
    fruc: "Intolérance au fructose", pcu: "Phénylcétonurie", sang: "Dyscrasie sanguine",
    imm: "Immunosuppression", db: "Diabète", dbnc: "Diabète mal contrôlé (HbA1c ≥ 8,5 %)", card: "Maladie cardiaque", pulm: "Maladie pulmonaire chronique", asp: "Asplénie ou hépatopathie avancée", tabac: "Tabagisme",
  };
  const MEDIC = {
    warf: "Warfarine", aod: "Dabigatran ou édoxaban", ieca: "IECA, ARA ou épargneur de potassium", hypo: "Sulfonylurée, répaglinide ou insuline", mtx: "Méthotrexate", aza: "Azathioprine ou mercaptopurine",
    statine: "Simvastatine ou lovastatine", colch: "Colchicine", digox: "Digoxine", qtm: "Médicament qui allonge le QT", cyp: "Substrat du CYP3A4 (midazolam, alprazolam, quétiapine, sildénafil, vérapamil…)", ergot: "Dérivé de l'ergot", cni: "Cyclosporine ou tacrolimus",
    phenyt: "Phénytoïne, carbamazépine ou barbiturique", valpro: "Valproate", tizan: "Tizanidine", psy: "Clozapine, olanzapine, clomipramine ou duloxétine", park: "Rasagiline ou ropinirole", csot: "Corticostéroïde PO", cations: "Fer, calcium, magnésium, zinc ou antiacide",
    lith: "Lithium", disulf: "Disulfirame", alcool: "Alcool régulier", retin: "Rétinoïde PO", allop: "Allopurinol", proben: "Probénécide", prok: "Métoclopramide ou dompéridone", meman: "Mémantine",
    sero: "ISRS, tricyclique, triptan, mépéridine ou buspirone", imao: "IMAO (moins de 2 semaines)",
  };
  const ALLERGIES = [
    ["", "Aucune"],
    ["non", "Peu probable (effet digestif, famille, réexposé sans réaction)"],
    ["rns", "Retardée, éruption de moins de 7 jours"],
    ["rs", "Retardée sévère, 7 jours ou plus, desquamation"],
    ["rts", "SJS/TEN, DRESS ou AGEP"],
    ["ifa", "Immédiate, cutanée, il y a plus de 5 ans ou dans l'enfance"],
    ["imo", "Immédiate, cutanée, 5 ans ou moins et après 12 ans"],
    ["ana", "Anaphylaxie sans choc ni intubation"],
    ["choc", "Choc avec intubation ou arrêt cardiaque"],
    ["org", "Cytopénie, hépatite ou néphrite"],
  ];
  const AUTRES = { cef: "Céphalosporines", mac: "Macrolides", tet: "Tétracyclines", fq: "Fluoroquinolones", sul: "Sulfamides", nit: "Métronidazole", nif: "Nitrofurantoïne", lin: "Clindamycine", ami: "Aminosides" };
  const RECENTS = { pen: "Pénicilline", cef: "Céphalosporine", mac: "Macrolide", tet: "Tétracycline", fq: "Fluoroquinolone", sul: "TMP-SMX" };

  /* Bêta-lactamines selon l'histoire d'allergie (INESSS, 3 nov. 2025, p. 3 à 5). niv : ok, prec (avec précautions), nec (seulement si nécessaire), ci. */
  const surv = "surveillance rapprochée d'une récidive";
  const PENALL = {
    non: { pen: ["ok", "Allergie peu probable : toute bêta-lactamine, sans précaution."] },
    rns: { pen: ["ok", "Risque faible : pénicillines et céphalosporines sans précaution."] },
    rs: { pen: ["nec", "Réaction retardée sévère : pénicilline seulement si nécessaire, " + surv + "."] },
    rts: { pen: ["ci", "SJS/TEN, DRESS ou AGEP : pénicillines à éviter."], sim: ["nec", "Céphalosporine identique ou similaire : seulement si nécessaire, " + surv + "."], dif: ["prec", "Céphalosporine différente : avec précautions, " + surv + "."], carba: ["prec", "Carbapénème : avec précautions après une réaction très sévère."] },
    ifa: { pen: ["prec", "Pénicilline : test de provocation en 1 étape, surveillance de 60 minutes."] },
    imo: { pen: ["prec", "Pénicilline : test de provocation en 2 étapes, surveillance de 60 minutes."] },
    ana: { pen: ["nec", "Pénicilline : seulement si nécessaire, test de provocation en 3 étapes ou désensibilisation."], sim: ["prec", "Céphalosporine identique ou similaire : test de provocation en 1 étape, surveillance de 60 minutes."] },
    choc: { pen: ["ci", "Choc avec intubation ou arrêt cardiaque : pénicillines à éviter."], sim: ["nec", "Céphalosporine identique ou similaire : seulement si nécessaire, test de provocation en 3 étapes."], dif: ["prec", "Céphalosporine différente : test de provocation en 2 étapes, surveillance de 60 minutes."], carba: ["prec", "Carbapénème : avec précautions après une réaction très sévère."] },
    org: { pen: ["nec", "Selon le risque et le bénéfice, avec un suivi biologique étroit."], sim: ["nec", "Selon le risque et le bénéfice, avec un suivi biologique étroit."] },
  };

  /* Contre-indications (ci), précautions et interactions qui font descendre l'option (prec), rappels (info).
     m : molécules ou @classe; k : pastille; q : autre condition. */
  const FQ = "@fq";
  const REGLES = [
    { m: ["amox", "amoxclav"], k: "allop", niv: "info", t: "Interaction avec l'allopurinol.", s: "pmn-mpoc" },
    { m: ["amox", "amoxclav"], k: "mtx", niv: "prec", t: "Interaction avec le méthotrexate en chimiothérapie.", s: "pmn-mpoc" },
    { m: ["amoxclav"], k: "ictclav", niv: "ci", t: "Contre-indiqué : atteinte hépatique antérieure sous amox-clav.", s: "pmn-mpoc" },
    { m: ["amoxclav"], k: "mono", niv: "ci", t: "Contre-indiqué : mononucléose.", s: "pmn-mpoc" },
    { m: ["amoxclav"], k: "foie", niv: "prec", t: "Prudence : dysfonction hépatique.", s: "pmn-mpoc" },
    { m: ["amoxclav"], k: "pcu", niv: "prec", t: "Prudence : phénylcétonurie.", s: "pmn-mpoc" },
    { m: ["amoxclav"], k: "proben", niv: "info", t: "Interaction avec le probénécide.", s: "pmn-mpoc" },
    { m: ["doxy", "tetra"], q: p => p.g, niv: "ci", t: "Contre-indiquée pendant la grossesse.", s: "pmn-itss" },
    { m: ["doxy"], k: "mya", niv: "ci", t: "Contre-indiquée : myasthénie grave.", s: "pmn-itss" },
    { m: ["doxy"], k: "oeso", niv: "prec", t: "Prudence : anomalie de l'œsophage.", s: "pmn-itss" },
    { m: ["doxy"], k: "cations", niv: "info", t: "Interaction avec le fer, le calcium et les antiacides : espacer les prises.", s: "pmn-itss" },
    { m: ["doxy"], k: "phenyt", niv: "prec", t: "Interaction avec la phénytoïne, la carbamazépine et les barbituriques.", s: "pmn-itss" },
    { m: ["doxy"], k: "retin", niv: "prec", t: "Interaction avec les rétinoïdes.", s: "pmn-itss" },
    { m: ["azithro", "clarithro", "clarithroxl"], k: "ictmac", niv: "ci", t: "Contre-indiqué : ictère ou hépatotoxicité antérieure sous macrolide.", s: "pmn-mpoc" },
    { m: ["azithro"], k: "foie", niv: "prec", t: "Prudence : insuffisance hépatique sévère.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "foie", niv: "prec", t: "Contre-indiquée si une insuffisance rénale s'ajoute à l'insuffisance hépatique grave.", s: "pmn-mpoc" },
    { m: ["azithro"], k: "mya", niv: "prec", t: "Prudence : myasthénie grave.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "mya", niv: "prec", t: "Prudence : myasthénie grave.", s: "pmn-mpoc" },
    { m: ["azithro"], k: "qt", niv: "prec", t: "Prudence : risque d'allongement du QT.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "qt", niv: "ci", t: "Contre-indiquée : QT long.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "mcas", niv: "prec", t: "Prudence : maladie coronarienne.", s: "pmn-mpoc" },
    { m: ["azithro", "clarithro", "clarithroxl"], k: "qtm", niv: "prec", t: "Interaction avec un médicament qui allonge le QT.", s: "pmn-mpoc" },
    { m: ["azithro", "clarithro", "clarithroxl"], k: "colch", niv: "prec", t: "Interaction avec la colchicine.", s: "pmn-mpoc" },
    { m: ["azithro", "clarithro", "clarithroxl"], k: "digox", niv: "prec", t: "Interaction avec la digoxine.", s: "pmn-mpoc" },
    { m: ["azithro", "clarithro", "clarithroxl"], k: "aod", niv: "prec", t: "Interaction avec le dabigatran et l'édoxaban.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "ergot", niv: "prec", t: "Interaction avec les dérivés de l'ergot.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "statine", niv: "prec", t: "Interaction avec la simvastatine et la lovastatine.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "cyp", niv: "prec", t: "Interaction par le CYP3A4.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "cni", niv: "ci", t: "Ne pas associer à la cyclosporine ni au tacrolimus (CYP3A4).", s: "hpylori" },
    { m: ["clarithro", "clarithroxl"], k: "phenyt", niv: "prec", t: "Interaction avec la phénytoïne.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "valpro", niv: "prec", t: "Interaction avec le valproate.", s: "pmn-mpoc" },
    { m: ["clarithro", "clarithroxl"], k: "warf", niv: "prec", t: "Augmente le RNI : le contrôler 4 à 5 jours après le début.", s: "pmn-warf" },
    { m: ["tmpsmx"], k: "fol", niv: "ci", t: "Contre-indiqué : anémie mégaloblastique par carence en folate.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "porph", niv: "ci", t: "Contre-indiqué : porphyrie.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "g6pd", niv: "prec", t: "Prudence : déficit en G6PD.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "k", niv: "prec", t: "Prudence : hyperkaliémie.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "foie", niv: "prec", t: "Prudence : insuffisance hépatique sévère (Child-Pugh C).", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "sang", niv: "prec", t: "Prudence : myélosuppression.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], q: p => p.g, niv: "prec", t: "Prudence pendant la grossesse, surtout aux 1er et 3e trimestres.", s: "pmn-mpoc" },
    { m: ["tmpsmx"], q: p => p.al, niv: "prec", t: "Contre-indiqué si le nourrisson allaité est malade, prématuré ou atteint d'un déficit en G6PD ou d'hyperbilirubinémie.", s: "pmn-mpoc" },
    { m: ["tmpsmx"], k: "warf", niv: "prec", t: "Augmente le RNI : réduire la warfarine dès le début et contrôler le RNI 4 à 5 jours après.", s: "pmn-warf" },
    { m: ["tmpsmx"], k: "ieca", niv: "prec", t: "Risque d'hyperkaliémie avec un IECA, un ARA ou un épargneur de potassium.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "hypo", niv: "prec", t: "Interaction avec les sulfonylurées et le répaglinide.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "digox", niv: "prec", t: "Interaction avec la digoxine.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "meman", niv: "prec", t: "Interaction avec la mémantine.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "mtx", niv: "prec", t: "Interaction avec le méthotrexate.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "aza", niv: "prec", t: "Interaction avec l'azathioprine et la mercaptopurine.", s: "urinaire-pmn" },
    { m: ["tmpsmx"], k: "phenyt", niv: "prec", t: "Interaction avec la phénytoïne.", s: "urinaire-pmn" },
    { m: [FQ, "@dif", "amoxclav", "clinda"], k: "mii", niv: "prec", t: "Fait partie des antibiotiques associés à un risque plus élevé de C. difficile.", s: "cdiff" },
    { m: ["azithro", "clarithro", "clarithroxl"], k: "ary", niv: "prec", t: "Prudence : arythmie ventriculaire ou trouble électrolytique.", s: "pmn-mpoc" },
    { m: [FQ], k: "ary", niv: "prec", t: "Prudence : risque d'allongement du QT.", s: "urinaire-pmn" },
    { m: [FQ], k: "mya", niv: "prec", t: "Prudence : myasthénie grave.", s: "urinaire-pmn" },
    { m: [FQ], k: "foie", niv: "prec", t: "Prudence : insuffisance hépatique sévère.", s: "urinaire-pmn" },
    { m: [FQ], k: "ane", niv: "prec", t: "Prudence : risque d'anévrisme ou de dissection aortique.", s: "urinaire-pmn" },
    { m: [FQ], k: "qt", niv: "prec", t: "Prudence : allongement du QT.", s: "urinaire-pmn" },
    { m: [FQ], k: "qtm", niv: "prec", t: "Interaction avec un médicament qui allonge le QT.", s: "urinaire-pmn" },
    { m: [FQ], k: "tendon", niv: "prec", t: "Prudence : risque de tendinopathie.", s: "urinaire-pmn" },
    { m: [FQ], k: "csot", niv: "prec", t: "Risque de tendinopathie accru avec un corticostéroïde.", s: "urinaire-pmn" },
    { m: [FQ], q: p => p.age > 60, niv: "info", t: "Après 60 ans, le risque de tendinopathie augmente.", s: "urinaire-pmn" },
    { m: [FQ], k: "epi", niv: "prec", t: "Prudence : épilepsie ou trouble du SNC.", s: "urinaire-pmn" },
    { m: [FQ], k: "warf", niv: "prec", t: "Augmente le RNI : le contrôler 4 à 5 jours après le début.", s: "pmn-warf" },
    { m: [FQ], k: "cations", niv: "info", t: "Interaction avec le fer, le calcium, le magnésium, le zinc et les antiacides : espacer les prises.", s: "urinaire-pmn" },
    { m: [FQ], k: "hypo", niv: "prec", t: "Hypoglycémie ou hyperglycémie possible avec un hypoglycémiant : surveiller la glycémie.", s: "m-moxi" },
    { m: [FQ], q: p => p.enf, niv: "prec", t: "Mise en garde sur l'usage des fluoroquinolones avant 18 ans.", s: "itss-mg" },
    { m: [FQ], q: p => p.g || p.al, niv: "prec", t: "Prudence pendant la grossesse et l'allaitement.", s: "pmn-mpoc" },
    { m: ["ciproxl"], k: "dysph", niv: "prec", t: "Le comprimé XL ne peut être ni coupé, ni croqué, ni écrasé.", s: "urinaire-pmn" },
    { m: ["cipro", "ciproxl"], k: "tizan", niv: "prec", t: "Interaction avec la tizanidine.", s: "urinaire-pmn" },
    { m: ["cipro", "ciproxl"], k: "psy", niv: "prec", t: "Interaction avec la clozapine, l'olanzapine, la clomipramine et la duloxétine.", s: "urinaire-pmn" },
    { m: ["cipro", "ciproxl"], k: "park", niv: "prec", t: "Interaction avec la rasagiline et le ropinirole.", s: "urinaire-pmn" },
    { m: ["levo"], k: "proben", niv: "info", t: "Interaction avec le probénécide.", s: "urinaire-pmn" },
    { m: ["@nif"], k: "g6pd", niv: "prec", t: "Prudence : déficit en G6PD.", s: "urinaire-pmn" },
    { m: ["@nif"], q: p => p.al, niv: "info", t: "Contre-indiquée si le nourrisson allaité a un déficit en G6PD.", s: "urinaire-pmn" },
    { m: ["@nif"], k: "proben", niv: "prec", t: "Interaction avec le probénécide.", s: "urinaire-pmn" },
    { m: ["fosfo"], k: "fruc", niv: "prec", t: "Prudence : intolérance au fructose.", s: "urinaire-pmn" },
    { m: ["fosfo"], k: "prok", niv: "prec", t: "Interaction avec le métoclopramide et la dompéridone.", s: "urinaire-pmn" },
    { m: ["fosfo"], k: "proben", niv: "prec", t: "Interaction avec le probénécide.", s: "urinaire-pmn" },
    { m: ["metro"], q: p => p.g === "t1", niv: "prec", t: "À éviter surtout au 1er trimestre.", s: "pmn-vag" },
    { m: ["metro"], k: "sang", niv: "prec", t: "Prudence : dyscrasie sanguine.", s: "pmn-vag" },
    { m: ["metro"], k: "foie", niv: "prec", t: "Prudence : insuffisance hépatique sévère.", s: "pmn-vag" },
    { m: ["metro"], k: "epi", niv: "prec", t: "Prudence : trouble du SNC.", s: "pmn-vag" },
    { m: ["metro"], k: "alcool", niv: "prec", t: "Éviter l'alcool pendant le traitement et 24 heures après.", s: "pmn-vag" },
    { m: ["metro"], k: "phenyt", niv: "prec", t: "Interaction avec les anticonvulsivants.", s: "pmn-vag" },
    { m: ["metro"], k: "warf", niv: "prec", t: "Augmente le RNI : réduire la warfarine dès le début et contrôler le RNI 4 à 5 jours après.", s: "pmn-warf" },
    { m: ["metro"], k: "lith", niv: "prec", t: "Risque d'intoxication au lithium : suivre la lithémie et la créatinine.", s: "m-flagyl" },
    { m: ["metro"], k: "disulf", niv: "ci", t: "Ne pas associer au disulfirame (psychose, confusion).", s: "m-flagyl" },
    { m: ["metro"], k: "qtm", niv: "prec", t: "Allongement du QT rapporté avec un médicament qui allonge le QT.", s: "m-flagyl" },
    { m: ["clinda"], k: "mii", niv: "prec", t: "Prudence : colite, MII ou colite antérieure sous antibiotique.", s: "m-clinda" },
    { m: ["clindav"], q: () => true, niv: "info", t: "Vente cessée au Canada : derniers lots valides jusqu'en novembre 2027. Vérifier la disponibilité.", s: "bd-clindav" },
    { m: ["clindav"], k: "mii", niv: "ci", t: "Contre-indiquée : MII ou colite antérieure sous antibiotique.", s: "pmn-vag" },
    { m: ["ertapenem"], k: "valpro", niv: "prec", t: "Fait chuter le valproate : association généralement déconseillée, risque de convulsions.", s: "m-ertap" },
    { m: ["ertapenem"], k: "epi", niv: "prec", t: "Prudence : convulsions rapportées, surtout avec un trouble du SNC ou une insuffisance rénale.", s: "m-ertap" },
    { m: ["linez"], k: "imao", niv: "ci", t: "Ne pas associer à un IMAO, ni dans les 2 semaines qui suivent son arrêt.", s: "m-linez" },
    { m: ["linez"], k: "sero", niv: "prec", t: "Risque de syndrome sérotoninergique : seulement sous surveillance étroite.", s: "m-linez" },
    { m: ["genta"], q: p => p.g, niv: "prec", t: "Prudence pendant la grossesse.", s: "pmn-itss" },
    { m: ["cefprozil", "cefurox"], q: p => p.g, niv: "info", t: "Prudence pendant la grossesse.", s: "pmn-mpoc" },
  ];

  /* Ajustement selon la clairance de la créatinine : [borne supérieure (exclue), nouvelle dose ou texte]. */
  const REIN = {
    "nitro|*": { s: "urinaire-pmn", l: [[40.01, "CI", "Contre-indiquée : clairance de 40 ml/min ou moins."]] },
    "nitroma|*": { s: "urinaire-pmn", l: [[40.01, "CI", "Contre-indiquée : clairance de 40 ml/min ou moins."]] },
    "tmpsmx|*": { s: "urinaire-pmn", l: [[15, "CI", "Contre-indiqué : clairance sous 15 ml/min."]] },
    "tmpsmx|160|BID": { s: "urinaire-pmn", l: [[15, "CI", "Contre-indiqué : clairance sous 15 ml/min."], [30, { mg: 160, f: "DIE" }, "ou 80/400 mg BID"]] },
    "amoxclav|875|BID": { s: "urinaire-pmn", l: [[10, { mg: 500, f: "DIE" }], [30, { mg: 500, f: "BID" }]] },
    "amox|1000|TID": { s: "pmn-mpoc", l: [[10, { mg: 500, f: "BID" }], [30, { mg: 1000, f: "BID" }]] },
    "amox|*": { s: "m-amox", l: [[60, null, "Réduire en proportion de la perte de fonction rénale : dose à vérifier."]] },
    "cefadroxil|500|BID": { s: "urinaire-pmn", l: [[10, { mg: 500, f: "q36h" }], [25, { mg: 500, f: "DIE" }]] },
    "cefadroxil|*": { s: "m-cefadro", l: [[10, null, "1 g une fois, puis 500 mg aux 36 heures."], [25, null, "1 g une fois, puis 500 mg aux 24 heures."], [50, null, "1 g une fois, puis 500 mg aux 12 heures."]] },
    "cefixime|400|DIE": { s: "urinaire-pmn", l: [[20, { mg: 200, f: "DIE" }], [40, { mg: 300, f: "DIE" }]] },
    "cefprozil|500|BID": { s: "pmn-mpoc", l: [[30, { mg: 250, f: "BID" }]] },
    "cefurox|500|BID": { s: "pmn-mpoc", l: [[10, { mg: 250, f: "DIE" }], [30, { mg: 250, f: "BID" }]] },
    "cephalexine|*": { s: "m-cephalexine", l: [[30, null, "Prudence en insuffisance rénale marquée : dose réduite, à vérifier."]] },
    "cloxa|*": { s: "m-cloxa", l: [[30, null, "Prudence en insuffisance rénale : toxicité neurologique à fortes concentrations."]] },
    "cipro|250|BID": { s: "urinaire-pmn", l: [[30, { mg: 250, f: "DIE" }]] },
    "cipro|500|BID": { s: "urinaire-pmn", l: [[30, { mg: 500, f: "DIE" }, "ou 250 mg BID"]] },
    "cipro|750|BID": { s: "m-cipro", l: [[31, null, "Maximum de 500 mg par jour."], [61, null, "Maximum de 1000 mg par jour."]] },
    "ciproxl|500|DIE": { s: "urinaire-pmn", l: [[30, null, "Remplacer par ciprofloxacine 250 mg DIE."]] },
    "ciproxl|1000|DIE": { s: "urinaire-pmn", l: [[30, { mg: 500, f: "DIE" }]] },
    "levo|250|DIE": { s: "urinaire-pmn", l: [[20, { mg: 250, f: "q48h" }]] },
    "levo|500|DIE": { s: "urinaire-pmn", l: [[20, null, "500 mg une fois, puis 250 mg aux 48 heures."], [50, null, "500 mg une fois, puis 250 mg DIE."]] },
    "levo|750|DIE": { s: "m-levo", l: [[20, null, "750 mg une fois, puis 500 mg aux 48 heures."], [50, null, "750 mg aux 48 heures."]] },
    "clarithro|500|BID": { s: "pmn-mpoc", l: [[30, { mg: 500, f: "DIE" }], [60, null, "250 à 500 mg BID."]] },
    "clarithroxl|*": { s: "pmn-mpoc", l: [[30, "CI", "Contre-indiquée en insuffisance rénale : utiliser la forme régulière."]] },
    "azithro|*": { s: "pmn-mpoc", l: [[10, null, "Prudence : clairance sous 10 ml/min."]] },
    "metro|*": { s: "m-flagyl", l: [[30, null, "Dose inchangée; surveiller la toxicité en insuffisance rénale sévère sans hémodialyse."]] },
    "valacy|1000|TID": { s: "m-valacy", l: [[10, { mg: 500, f: "DIE" }], [30, { mg: 1000, f: "DIE" }], [50, { mg: 1000, f: "BID" }]] },
    "valacy|1000|BID": { s: "m-valacy", l: [[10, { mg: 500, f: "DIE" }], [30, { mg: 1000, f: "DIE" }]] },
    "valacy|500|BID": { s: "m-valacy", l: [[30, { mg: 500, f: "DIE" }]] },
    "valacy|1000|DIE": { s: "m-valacy", l: [[30, { mg: 500, f: "DIE" }]] },
    "valacy|500|DIE": { s: "m-valacy", l: [[30, { mg: 500, f: "q48h" }]] },
    "famci|500|TID": { s: "m-famci", l: [[20, { mg: 250, f: "DIE" }], [40, { mg: 500, f: "DIE" }], [60, { mg: 500, f: "BID" }]] },
    "famci|250|BID": { s: "m-famci", l: [[20, { mg: 125, f: "DIE" }], [40, { mg: 125, f: "BID" }]] },
    "famci|*": { s: "m-famci", l: [[60, null, "Réduire la dose : à vérifier selon la monographie."]] },
    "acyclo|800|5 fois par jour": { s: "m-acyclo", l: [[10, { mg: 800, f: "BID" }], [25, { mg: 800, f: "TID" }]] },
    "acyclo|200|5 fois par jour": { s: "m-acyclo", l: [[10, { mg: 200, f: "BID" }]] },
    "acyclo|*": { s: "m-acyclo", l: [[25, null, "Réduire la dose : à vérifier selon la monographie."]] },
    "oselt|75|BID": { s: "influenza", l: [[10.01, null, "75 mg une seule fois, avec l'avis d'un spécialiste."], [30.01, { mg: 30, f: "DIE" }], [60.01, { mg: 30, f: "BID" }]] },
    "oselt|75|DIE": { s: "influenza", l: [[10.01, null, "Avis d'un spécialiste."], [30.01, { mg: 30, f: "q48h" }], [60.01, { mg: 30, f: "DIE" }]] },
  };
  /* Aucun ajustement, selon les sources lues. */
  const REIN_OK = { doxy: "pmn-mpoc", moxi: "m-moxi", clinda: "m-clinda", fosfo: "urinaire-pmn", azithro: "pmn-mpoc", metro: "m-flagyl" };

  return { SRC, M, FR, A, K, D, T, O, C, Z5, Z5K, G, ORDRE, ALPHA, EGAL, URI, ALL, SEC, DER, IV, mix, TERRAIN, MEDIC, ALLERGIES, AUTRES, RECENTS, PENALL, REGLES, REIN, REIN_OK };
});
