/* Guide de visite du diabète de type 2 (adulte). Choix des classes : Diabète Canada, mise à jour 2024; doses, paliers, analyses et ajustement de l'insuline :
   protocole 628004 de l'INESSS (août 2024); doses et codes de la RAMQ de 2026 : tableau de Diabète Québec (mars 2026). Toute conduite porte sa source. */
(function () {
  "use strict";
  const D = "https://www.diabetes.ca/for-professionals/full-guidelines/chapter-", dc = (n, t, a) => ["Diabète Canada, " + t, a || "2018", D + n];
  const SRC = {
    dc24: dc("13-2024-update", "traitement du type 2", "2024"),
    pmn: ["INESSS, protocole 628004", "août 2024", "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Ordonnances_collectives/Diabete/INESSS_Protocole-ajustement-antidiabetiques.pdf"],
    mou: ["Monographie de Mounjaro", "juin 2026", "https://pdf.hres.ca/dpd_pm/00085122.PDF"],
    noian: ["Santé Canada, sémaglutide et vision", "novembre 2026", "https://pmps.hpfb-dgpsa.ca/documents-d-examen/ressource/SSR1795630406073"],
    asp: ["Santé Canada, GLP-1 et anesthésie", "mars 2026", "https://pmps.hpfb-dgpsa.ca/documents-d-examen/ressource/SSR1773942015728"],
    dq26: ["Diabète Québec, tableau", "mars 2026", "https://www.diabete.qc.ca/wp-content/uploads/2024/05/DQ26-TableauMedicaments-FR-web_mars2026.pdf"],
    dx: dc(3, "diagnostic"), cib: dc(8, "cibles"), gly: dc(9, "surveillance"), hypo: dc(14, "hypoglycémie"), urg: dc(15, "urgences"), vac: dc(19, "vaccins"), cv: dc(23, "protection cardiovasculaire"),
    lip: dc(25, "lipides"), hta: dc(26, "hypertension"), ic: dc(28, "insuffisance cardiaque"), rein: dc(29, "rein"), yeux: dc(30, "rétinopathie"), neu: dc(31, "neuropathie"), pied: dc(32, "pieds"), gros: dc(36, "grossesse"), aine: dc(37, "aînés"),
  };
  /* c : classes; d : [dose, total par jour ou par semaine]; dep : doses de départ; nx : paliers fixes (dose suivante exacte); pal : palier; r : RAMQ {s : seul, m : + metformine, u : + sulfonylurée, x : texte}. */
  const M = [], A = (g, v, l, c, d, o) => M.push(Object.assign({ g, v, l, c, dt: d, d: d.map(x => x[0]), dep: [] }, o));
  const ME = "met", SU = "su", GL = "gli", GP = "glp", GI = "gip", SG = "sglt", DP = "dpp", TZ = "tzd", AC = "aca", BA = "bas", BO = "bol", PX = "pre";
  A("Metformine", "met", "Metformine", [ME], [["250 mg BID", 500], ["500 mg DIE", 500], ["500 mg BID", 1000], ["500 mg TID", 1500], ["850 mg BID", 1700], ["1000 mg BID", 2000], ["850 mg TID", 2550]], { dep: ["250 mg BID", "500 mg BID"], mx: 2550, but: 2000, pal: "de 250 à 500 mg aux 1 à 2 semaines", s: ["pmn#8", "dc24"], r: { x: "Couverte" } });
  A("Metformine", "metlp", "Metformine à libération prolongée", [ME], [["500 mg DIE", 500], ["1000 mg DIE", 1000], ["1500 mg DIE", 1500], ["2000 mg DIE", 2000]], { dep: ["500 mg DIE", "1000 mg DIE"], mx: 2000, nx: 1, pal: "aux 1 à 2 semaines, au souper", s: "pmn#8", r: { x: "Non couverte; assurance privée" } });
  A("Agoniste du GLP-1", "dula", "Dulaglutide", [GP], [["0,75 mg SC par semaine", 0.75], ["1,5 mg SC par semaine", 1.5], ["3 mg SC par semaine", 3], ["4,5 mg SC par semaine", 4.5]], { dep: ["0,75 mg SC par semaine"], mx: 4.5, nx: 1, pal: "après 4 semaines", s: ["pmn#12", "dc24"], r: { x: "Médicament d'exception : cible non atteinte avec la metformine, IMC de plus de 30, iDPP-4 inefficace, contre-indiqué ou non toléré" } });
  A("Agoniste du GLP-1", "sema", "Sémaglutide SC", [GP], [["0,25 mg SC par semaine", 0.25], ["0,5 mg SC par semaine", 0.5], ["1 mg SC par semaine", 1], ["2 mg SC par semaine", 2]], { dep: ["0,25 mg SC par semaine"], mx: 2, nx: 1, pal: "après 4 semaines", s: ["pmn#12", "dc24"], r: { x: "Médicament d'exception : avec la metformine, si une sulfonylurée est contre-indiquée, non tolérée ou inefficace; versions génériques inscrites aussi (juin 2026)" } });
  A("Agoniste du GLP-1", "lira", "Liraglutide", [GP], [["0,6 mg SC DIE", 0.6], ["1,2 mg SC DIE", 1.2], ["1,8 mg SC DIE", 1.8]], { dep: ["0,6 mg SC DIE"], mx: 1.8, nx: 1, pal: "aux 1 à 2 semaines", s: "pmn#12", r: { x: "Médicament d'exception" } });
  A("Agoniste du GLP-1", "semapo", "Sémaglutide PO", [GP], [["1,5 mg DIE", 1], ["4 mg DIE", 2], ["9 mg DIE", 3]], { dep: ["1,5 mg DIE"], mx: 3, nx: 1, pal: "après 30 jours", s: ["dq26", "pmn#12"], pr: "Le matin à jeun, avec 120 ml d'eau au plus, 30 minutes avant tout repas ou autre médicament. Ancienne formule : 3, 7 et 14 mg.", r: { x: "Médicament d'exception : avec la metformine, si une sulfonylurée est contre-indiquée, non tolérée ou inefficace" } });
  A("Agoniste du GIP et du GLP-1", "tirz", "Tirzépatide", [GI], [["2,5 mg SC par semaine", 2.5], ["5 mg SC par semaine", 5], ["7,5 mg SC par semaine", 7.5], ["10 mg SC par semaine", 10], ["12,5 mg SC par semaine", 12.5], ["15 mg SC par semaine", 15]], { dep: ["2,5 mg SC par semaine"], mx: 15, nx: 1, pal: "aux 4 semaines", s: ["dq26", "dc24"], r: { x: "Non couvert; assurance privée" } });
  A("Inhibiteur du SGLT2", "empa", "Empagliflozine", [SG], [["10 mg DIE", 10], ["25 mg DIE", 25]], { dep: ["10 mg DIE", "25 mg DIE"], mx: 25, nx: 1, pal: "après 4 semaines", s: "pmn#13", r: { s: "EN167", m: "EN148", cv: "EN179" } });
  A("Inhibiteur du SGLT2", "dapa", "Dapagliflozine", [SG], [["5 mg DIE", 5], ["10 mg DIE", 10]], { dep: ["5 mg DIE", "10 mg DIE"], mx: 10, nx: 1, pal: "après 4 semaines", s: "pmn#13", r: { m: "EN148", u: "EN149" } });
  A("Inhibiteur du SGLT2", "cana", "Canagliflozine", [SG], [["100 mg DIE", 100], ["300 mg DIE", 300]], { dep: ["100 mg DIE", "300 mg DIE"], mx: 300, nx: 1, pal: "après 4 semaines", s: "pmn#13", r: { s: "EN167", m: "EN148", u: "EN149" } });
  A("Inhibiteur de la DPP-4", "lina", "Linagliptine", [DP], [["5 mg DIE", 5]], { dep: ["5 mg DIE"], mx: 5, s: "pmn#14", r: { s: "EN167", m: "EN148" } });
  A("Inhibiteur de la DPP-4", "sita", "Sitagliptine", [DP], [["25 mg DIE", 25], ["50 mg DIE", 50], ["100 mg DIE", 100]], { dep: ["100 mg DIE"], mx: 100, s: "pmn#14", r: { s: "EN167", m: "EN148" } });
  A("Inhibiteur de la DPP-4", "alo", "Alogliptine", [DP], [["6,25 mg DIE", 6.25], ["12,5 mg DIE", 12.5], ["25 mg DIE", 25]], { dep: ["25 mg DIE"], mx: 25, s: "pmn#14", r: { s: "EN167", m: "EN148", u: "EN149" } });
  A("Inhibiteur de la DPP-4", "saxa", "Saxagliptine", [DP], [["2,5 mg DIE", 2.5], ["5 mg DIE", 5]], { dep: ["5 mg DIE"], mx: 5, s: "pmn#14", r: { m: "EN148", u: "EN149" } });
  A("Sulfonylurée", "glilp", "Gliclazide à libération prolongée", [SU], [["30 mg DIE", 30], ["60 mg DIE", 60], ["90 mg DIE", 90], ["120 mg DIE", 120]], { dep: ["30 mg DIE"], mx: 120, nx: 1, pal: "aux 1 à 2 semaines", s: "pmn#9", r: { x: "Couvert" } });
  A("Sulfonylurée", "glic", "Gliclazide", [SU], [["40 mg BID", 80], ["80 mg BID", 160], ["120 mg BID", 240], ["160 mg BID", 320]], { dep: ["40 mg BID", "80 mg BID"], mx: 320, nx: 1, pal: "aux 1 à 2 semaines", s: "pmn#9", r: { x: "Couvert" } });
  A("Sulfonylurée", "glim", "Glimépiride", [SU], ["0,5", "1", "2", "3", "4", "6", "8"].map(x => [x + " mg DIE", parseFloat(x.replace(",", "."))]), { dep: ["0,5 mg DIE", "1 mg DIE"], mx: 8, pal: "de 0,5 à 1 mg aux 1 à 2 semaines", s: "pmn#9", r: { x: "EN23" } });
  A("Sulfonylurée", "glyb", "Glyburide", [SU], [["1,25 mg DIE", 1.25], ["2,5 mg DIE", 2.5], ["5 mg DIE", 5], ["5 mg BID", 10], ["10 mg BID", 20]], { dep: ["1,25 mg DIE", "2,5 mg DIE"], mx: 20, pal: "de 1,25 à 2,5 mg aux 1 à 2 semaines", s: "pmn#9", r: { x: "Couvert" } });
  A("Méglitinide", "repa", "Répaglinide", [GL], [["0,5 mg TID", 1.5], ["1 mg TID", 3], ["2 mg TID", 6], ["4 mg TID", 12]], { dep: ["0,5 mg TID", "1 mg TID"], mx: 12, nx: 1, pal: "chaque semaine, avant les repas", s: "pmn#10", r: { x: "Couvert" } });
  A("Autres", "pio", "Pioglitazone", [TZ], [["15 mg DIE", 15], ["30 mg DIE", 30], ["45 mg DIE", 45]], { dep: ["15 mg DIE"], mx: 45, nx: 1, pal: "aux 8 à 12 semaines", s: ["pmn#15", "pmn#25"], r: { x: "Médicament d'exception" } });
  A("Autres", "acar", "Acarbose", [AC], [["25 mg DIE", 25], ["25 mg TID", 75], ["50 mg TID", 150], ["100 mg TID", 300]], { dep: ["25 mg DIE", "25 mg TID"], mx: 300, pal: "de 25 mg aux 2 à 4 semaines", s: "pmn#16", r: { x: "Couvert" } });
  A("Combinaison", "c-em", "Empagliflozine/metformine", [SG, ME], []); A("Combinaison", "c-da", "Dapagliflozine/metformine", [SG, ME], []); A("Combinaison", "c-ca", "Canagliflozine/metformine", [SG, ME], []); A("Combinaison", "c-si", "Sitagliptine/metformine", [DP, ME], []);
  A("Combinaison", "c-li", "Linagliptine/metformine", [DP, ME], []); A("Combinaison", "c-al", "Alogliptine/metformine", [DP, ME], []); A("Combinaison", "c-sa", "Saxagliptine/metformine", [DP, ME], []);
  const IN = (v, l, c, x, o) => A(c === BA ? "Insuline basale" : c === BO ? "Insuline prandiale" : "Insuline prémélangée", v, l, [c], [], Object.assign({ r: { x } }, o));
  IN("deg", "Insuline dégludec", BA, "Couverte", { tit: "2 unités aux 3 à 4 jours, ou 4 unités une fois par semaine", lg: 1, nuit: 1 }); IN("g300", "Insuline glargine 300 unités/ml", BA, "Couverte", { tit: "1 unité par jour", lg: 1, nuit: 1 }); IN("g100", "Insuline glargine", BA, "Basaglar et Semglee couverts; Lantus selon le plan privé", { tit: "1 unité par jour", lg: 1 });
  IN("ico", "Insuline icodec", BA, "Non couverte; assurance privée", { hebdo: 1 }); IN("det", "Insuline détémir", BA, "Couverte en 2024 selon l'INESSS", { lg: 1 }); IN("nph", "Insuline NPH", BA, "Couverte", { tit: "1 unité par jour" });
  IN("asp", "Insuline asparte", BO, "Trurapi et Kirsty couverts; NovoRapid selon le plan privé"); IN("lis", "Insuline lispro", BO, "Admelog couvert; Humalog selon le plan privé"); IN("glu", "Insuline glulisine", BO, "Couverte"); IN("reg", "Insuline régulière", BO, "Couverte"); IN("pre", "Insuline prémélangée", PX, "");
  const par = Object.fromEntries(M.map(m => [m.v, m]));
  const NOMC = { met: "metformine", su: "sulfonylurée", gli: "méglitinide", glp: "agoniste du GLP-1", gip: "agoniste du GIP et du GLP-1", sglt: "inhibiteur du SGLT2", dpp: "inhibiteur de la DPP-4", tzd: "thiazolidinédione", aca: "inhibiteur de l'alpha-glucosidase", bas: "insuline basale", bol: "insuline prandiale", pre: "insuline prémélangée" };
  const maj = t => t.charAt(0).toUpperCase() + t.slice(1), bas = t => t.charAt(0).toLowerCase() + t.slice(1), fr = x => String(Math.round(x * 100) / 100).replace(".", ",");
  const art = d => { const t = bas(d.l), g = d.g === "Combinaison" ? "la combinaison " : /^[aeéiou]/.test(t) ? "l'" : /^(met|pio|cana|dapa|sita|lina|saxa|insuline)/.test(t) ? "la " : "le "; return g + t; };
  const total = m => { const x = m.def.dt.find(y => y[0] === m.d); return x ? x[1] : null; };

  /* Rein : dose maximale et introduction selon le DFGe (Diabète Canada 2024, tableau 2; INESSS). ci : ne pas débuter; stop : cesser. */
  function rein(v, f) {
    const t = (mx, txt) => ({ mx, txt }), non = (txt, stop) => ({ ci: txt, stop }); if (f == null) return {};
    switch (v) {
      case "met": case "metlp": return f < 15 ? non("DFGe sous 15.", 1) : f < 30 ? Object.assign(non("DFGe sous 30 : ne pas introduire."), t(500, "500 mg par jour")) : f < 45 ? t(1000, "1000 mg par jour") : {};
      case "saxa": return f < 15 ? non("DFGe sous 15.", 1) : f < 45 ? t(2.5, "2,5 mg DIE") : {};
      case "sita": return f < 30 ? t(25, "25 mg DIE") : f < 45 ? t(50, "50 mg DIE") : {};
      case "alo": return f < 30 ? t(6.25, "6,25 mg DIE") : f < 60 ? t(12.5, "12,5 mg DIE") : {};
      case "cana": return f < 30 ? Object.assign(non("DFGe sous 30 : ne pas introduire."), t(100, "100 mg DIE")) : f < 60 ? t(100, "100 mg DIE") : {};
      case "dapa": return f < 25 ? non("DFGe sous 25 : ne pas introduire.") : {};
      case "empa": return f < 20 ? non("DFGe sous 20 : ne pas introduire.") : f < 30 ? t(10, "10 mg DIE") : {};
      case "sema": case "semapo": case "lira": return f < 15 ? non("DFGe sous 15.", 1) : {};
      case "glyb": return f < 30 ? non("DFGe sous 30.", 1) : f < 60 ? { evit: 1 } : {};
      case "glic": case "glilp": case "glim": return f < 15 ? non("DFGe sous 15 : à éviter.", 1) : {};
      case "acar": return f < 25 ? non("DFGe sous 25.", 1) : {};
      default: return {};
    }
  }
  const srcRein = v => ["dc24"].concat(par[v].s || []);

  const T2 = "ajust suivi", OUI = [["oui", "Oui"], ["non", "Non"]];
  const G = [
    { id: "pt", t: "Patient", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans" }, { k: "duree", t: "nb", l: "Diabète depuis", u: "ans", types: T2 }, { k: "pds", t: "nb", l: "Poids", u: "kg" }, { k: "tail", t: "nb", l: "Taille", u: "cm" },
      { k: "gros", t: "pil", l: "Grossesse", o: [["non", "Non"], ["proj", "Projet, ou possible sans contraception fiable"], ["oui", "Grossesse ou allaitement"]] },
      { k: "ctx", t: "txt", l: "Contexte", ex: "p. ex. contrôle après 3 mois de metformine" },
    ] },
    { id: "sy", t: "Symptômes", ch: [
      { k: "sym", t: "multi", l: "", a: "Symptômes", n: "Symptômes", seul: ["0"], o: [["0", "Aucun", "aucun symptôme d'hyperglycémie"], ["poly", "Soif, polyurie"], ["vis", "Vision embrouillée"], ["fat", "Fatigue"], ["ppi", "Perte de poids involontaire"], ["vom", "Vomissements ou douleur abdominale"], ["cet", "Cétones"], ["deshy", "Déshydratation"], ["conf", "Confusion ou respiration de Kussmaul"]] },
    ] },
    { id: "dx", t: "Résultats", types: "diag", ch: [
      { k: "gaj", t: "nb", l: "Glycémie à jeun", u: "mmol/L" }, { k: "hbd", t: "nb", l: "HbA1c", u: "%" }, { k: "hgo", t: "nb", l: "2 h après 75 g de glucose", u: "mmol/L" }, { k: "ale", t: "nb", l: "Glycémie aléatoire", u: "mmol/L" },
      { k: "rep", t: "pil", l: "Test répété un autre jour", o: [["pos", "Encore dans la zone du diabète"], ["neg", "Sous le seuil"], ["pas", "Pas encore fait"]] },
      { k: "t1", t: "multi", l: "Indices de type 1", seul: ["0"], o: [["0", "Aucun"], ["jeune", "Jeune"], ["mince", "Mince"], ["cet", "Cétonurie ou cétonémie"]] },
    ] },
    { id: "comor", t: "Comorbidités", ch: [
      { k: "atcd", t: "multi", l: "Cœur, rein et complications", seul: ["0"], o: [["0", "Aucune"], ["mcv", "Maladie cardiovasculaire athérosclérotique"], ["ic", "Insuffisance cardiaque"], ["irc", "Maladie rénale chronique"], ["ret", "Rétinopathie"], ["neu", "Neuropathie"], ["ulc", "Ulcère du pied ou ischémie critique"], ["hta", "Hypertension"], ["fr", "Tabagisme ou dyslipidémie"]] },
      { k: "autr", t: "multi", l: "À considérer pour le choix", seul: ["0"], o: [["0", "Aucun de ceux-ci", ""], ["panc", "Pancréatite ou lithiase biliaire"], ["cmt", "Carcinome médullaire de la thyroïde ou NEM2, patient ou famille"], ["gast", "Gastroparésie"], ["acd", "Antécédent d'acidocétose"], ["ves", "Cancer de la vessie"], ["hem", "Hématurie non investiguée"], ["hep", "Insuffisance hépatique grave"], ["mii", "Maladie inflammatoire de l'intestin"], ["ost", "Ostéoporose"], ["alc", "Abus d'alcool"], ["keto", "Régime cétogène ou jeûne"]] },
      { k: "cprof", t: "multi", l: "Profil pour la cible", seul: ["0"], o: [["0", "Aucun de ceux-ci", ""], ["hg", "Hypoglycémie grave ou non ressentie"], ["frag", "Fragilité ou perte d'autonomie"], ["esp", "Espérance de vie de moins de 10 ans"], ["avan", "Complications avancées ou comorbidités multiples"], ["fdv", "Fin de vie"]] },
      { k: "prio", t: "multi", l: "Priorités du patient", o: [["pds", "Perte de poids"], ["hypo", "Éviter les hypoglycémies"], ["cout", "Coût"]] },
      { k: "co", t: "multi", l: "Autres médicaments", seul: ["0"], o: [["0", "Aucun de ceux-ci", ""], ["clop", "Clopidogrel"], ["gem", "Gemfibrozil"], ["cort", "Corticostéroïde"], ["diu", "Diurétique de l'anse"], ["lev", "Lévothyroxine"], ["bb", "Bêta-bloquant"], ["cyp", "Inhibiteur du CYP3A4"], ["cor", "Contraceptif oral"]] },
    ] },
    { id: "med", t: "Traitement", types: T2, ch: [
      { k: "tx", t: "meds", l: "Antidiabétiques actuels", liste: M, n: "Actuel" },
      { k: "ub", t: "nb", l: "Insuline basale", u: "unités par jour", si: s => s.tx.some(m => m.def.c.includes(BA) && !m.def.hebdo) },
      { k: "obs", t: "q", l: "Observance", o: [["ok", "Bonne", "bonne"], ["non", "Irrégulière"]] },
      { k: "six", t: "q", l: "Ajustement depuis plus de 6 mois", types: "ajust", o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "eff", t: "multi", l: "Effets indésirables", seul: ["0"], o: [["0", "Aucun"], ["hypo", "Hypoglycémies"], ["nuit", "Hypoglycémie la nuit"], ["gi", "Nausées, vomissements ou diarrhée"], ["myc", "Mycose génitale"], ["vol", "Hypotension"], ["oed", "Œdème ou dyspnée"], ["pp", "Prise de poids de 5 % ou plus"]] },
    ] },
    { id: "gly", t: "Glycémies", types: T2, i: "Moyennes des 3 à 7 derniers jours, en mmol/L.", si: s => s.tx.some(m => m.def.c.some(c => [BA, BO, PX].includes(c))), ch: [
      { k: "g1", t: "nb", l: "Nuit ou avant le déjeuner" }, { k: "g2", t: "nb", l: "Avant le dîner" }, { k: "g3", t: "nb", l: "Après le dîner" }, { k: "g4", t: "nb", l: "Avant le souper" }, { k: "g5", t: "nb", l: "Au coucher" },
    ] },
    { id: "labo", t: "Analyses et TA", ch: [
      { k: "hba", t: "nb", l: "HbA1c", u: "%", types: T2 }, { k: "dfg", t: "nb", l: "DFGe", u: "ml/min/1,73 m²" }, { k: "rac", t: "nb", l: "RAC urinaire", u: "mg/mmol" }, { k: "ldl", t: "nb", l: "C-LDL", u: "mmol/L" }, { k: "ta", t: "ta", l: "TA" },
      { k: "cib", t: "pil", l: "Cible d'HbA1c", o: [["65", "6,5 % ou moins"], ["70", "7,0 % ou moins"], ["85", "7,1 à 8,5 %"]], i: "Sans choix de votre part, la page suit le profil." },
      { k: "faux", t: "pil", l: "Anémie, hémoglobinopathie, transfusion ou autre facteur qui fausse l'HbA1c", n: "Facteur qui fausse l'HbA1c", o: [["non", "Non"], ["oui", "Oui"]] },
    ] },
    { id: "prot", t: "Protection et dépistage", nt: "Protection et dépistage", normal: "Tout fait", types: T2, ch: [
      { k: "sta", t: "q", l: "Statine", o: [["oui", "En cours"], ["non", "Non"]] }, { k: "raas", t: "q", l: "IECA ou ARA", o: [["oui", "En cours"], ["non", "Non"]] },
      { k: "ryeux", t: "q", l: "Examen des yeux dans la dernière année", o: [["ok", "Fait"], ["non", "À faire"]] }, { k: "rpied", t: "q", l: "Examen des pieds et monofilament dans la dernière année", o: [["ok", "Fait"], ["non", "À faire"]] },
      { k: "rrein", t: "q", l: "DFGe et RAC dans la dernière année", o: [["ok", "Faits"], ["non", "À faire"]] }, { k: "rlip", t: "q", l: "Bilan lipidique à jour", o: [["ok", "Fait"], ["non", "À faire"]] },
      { k: "rb12", t: "q", l: "Vitamine B12 sous metformine", o: [["ok", "À jour"], ["non", "À considérer"]], si: s => s.tx.some(m => m.def.c.includes(ME)) }, { k: "rvac", t: "q", l: "Vaccins contre la grippe et le pneumocoque", o: [["ok", "À jour"], ["non", "À faire"]] },
    ] },
  ];

  function calc(s) {
    const al = [], res = [], et = [], op = [], ec = [], su = [], a = s.atcd, u = s.autr, p = s.cprof, co = s.co, e = s.eff, tx = s.tx, txu = tx.filter((m, i) => tx.findIndex(o => o.v === m.v) === i), dg = s.type === "diag", f = s.dfg, ajoute = (n, t, src) => al.push({ n, t, s: src });
    const cl = new Set(tx.flatMap(m => m.def.c)), ins = [BA, BO, PX].some(c => cl.has(c)), secr = cl.has(SU) || cl.has(GL), hba = dg ? s.hbd : s.hba;
    const irc = a.has("irc") || (f != null && f < 60) || (s.rac != null && s.rac >= 2), micro = irc || a.has("ret") || a.has("neu"), gros = s.gros === "oui";
    const imc = s.pds && s.tail ? s.pds / Math.pow(s.tail / 100, 2) : null;
    /* --- urgences et limites */
    const vom = s.sym.has("vom"), decomp = s.sym.has("cet") || s.sym.has("ppi") || s.t1.has("cet"), hyper = s.sym.has("poly") || s.sym.has("vis") || decomp;
    if (s.sym.has("conf") || s.sym.has("cet") || s.t1.has("cet") || (vom && (s.sym.has("poly") || s.sym.has("deshy") || cl.has(SG)))) ajoute("stop", "Acidocétose ou syndrome hyperosmolaire possible : évaluation urgente, avec glycémie, électrolytes, trou anionique, cétones et créatinine." + (cl.has(SG) ? " Une glycémie normale ne l'exclut pas sous inhibiteur du SGLT2." : ""), ["urg", "pmn#23"]);
    if (gros) ajoute("stop", "Grossesse ou allaitement : hors de ce guide. Agonistes du GLP-1, tirzépatide, inhibiteurs du SGLT2 et de la DPP-4 contre-indiqués.", ["pmn#1", "pmn#11", "pmn#13", "pmn#14"]);
    else if (s.gros === "proj") ajoute("att", "Projet de grossesse ou contraception non fiable : éviter ou cesser les incrétines et les inhibiteurs du SGLT2. Statine, IECA et ARA : contraception fiable requise.", ["dc24", "cv"]);
    if (a.has("ulc")) { if (cl.has(SG)) ajoute("att", "Ulcère ou ischémie critique : cesser l'inhibiteur du SGLT2 jusqu'à la résolution.", "pmn#13"); }
    if (cl.has(DP) && (cl.has(GP) || cl.has(GI))) ajoute("att", "Inhibiteur de la DPP-4 et agoniste du GLP-1 : cesser l'inhibiteur de la DPP-4.", ["pmn#6", "dc24"]);
    if (cl.has(SU) && cl.has(GL)) ajoute("att", "Sulfonylurée et méglitinide : ne pas combiner.", "dc24");
    if (cl.has(TZ) && (a.has("ic") || e.has("oed"))) ajoute("stop", a.has("ic") ? "Pioglitazone contre-indiquée en insuffisance cardiaque." : "Œdème ou dyspnée sous pioglitazone : suspendre et réévaluer.", ["pmn#15", "ic"]);
    if (cl.has(TZ) && (u.has("ves") || u.has("hem"))) ajoute("stop", "Pioglitazone contre-indiquée : cancer de la vessie ou hématurie non investiguée.", "pmn#15");
    if (a.has("ic") && tx.some(m => m.v === "saxa" || m.v === "c-sa")) ajoute("att", "Saxagliptine : prudence en insuffisance cardiaque.", ["pmn#14", "ic"]);
    if (cl.has(GL) && co.has("clop")) ajoute("stop", "Répaglinide et clopidogrel : association contre-indiquée.", "pmn#10"); if (cl.has(GL) && co.has("gem")) ajoute("stop", "Répaglinide et gemfibrozil : association contre-indiquée.", "pmn#10");
    if ((cl.has(GP) || cl.has(GI)) && u.has("cmt")) ajoute("stop", "Agoniste du GLP-1 contre-indiqué : carcinome médullaire de la thyroïde ou NEM2.", "pmn#11");
    if (cl.has(GI) && co.has("cor")) ajoute("att", "Tirzépatide et contraceptif oral : passer à une méthode non orale, ou ajouter une méthode barrière 4 semaines après le début et après chaque hausse de dose.", "mou#12");
    if (cl.has(ME) && u.has("hep")) ajoute("stop", "Metformine contre-indiquée : insuffisance hépatique grave.", "pmn#8");
    if (cl.has(SG) && (vom || s.sym.has("deshy") || e.has("vol"))) ajoute("att", "Vomissements, déshydratation ou hypotension : cesser l'inhibiteur du SGLT2, puis le reprendre une fois l'état stable.", "pmn#13");
    if (cl.has(ME) && s.sym.has("deshy")) ajoute("att", "Déshydratation : risque d'acidose lactique sous metformine.", "pmn#8");
    if (p.has("hg") && (secr || ins)) ajoute("att", "Hypoglycémie grave ou non ressentie : relever la cible et revoir le sécrétagogue ou l'insuline.", ["pmn#4", "pmn#5"]);
    if (f != null && f < 30) ajoute("att", "DFGe sous 30 : référence en néphrologie.", "rein"); else if (s.rac != null && s.rac > 60) ajoute("att", "RAC de plus de 60 mg/mmol : référence en néphrologie si persistant.", "rein");
    if (irc && !a.has("irc") && ((f != null && f < 60) || (s.rac != null && s.rac >= 2))) ajoute("info", "Maladie rénale à confirmer : anomalie à au moins 2 mesures sur 3 en 3 mois.", "rein");
    if (s.faux === "oui") ajoute("info", "HbA1c peu fiable ici : se fier aux glycémies.", ["pmn#24", "dx"]);
    if (co.has("cort")) ajoute("info", "Corticostéroïde : hausse de la glycémie.", "pmn#24"); if (co.has("bb") && (ins || secr)) ajoute("info", "Bêta-bloquant : les signes d'hypoglycémie peuvent être masqués.", "pmn#17");
    if (tx.some(m => m.v === "semapo") && co.has("lev")) ajoute("info", "Sémaglutide PO et lévothyroxine : surveiller la TSH.", ["pmn#3", "pmn#11"]);

    /* --- diagnostic */
    let etat = "";
    if (dg) {
      const pos = [s.gaj != null && s.gaj >= 7 && "glycémie à jeun de " + fr(s.gaj), s.hbd != null && s.hbd >= 6.5 && s.faux !== "oui" && "HbA1c de " + fr(s.hbd) + " %", s.hgo != null && s.hgo >= 11.1 && "2 h après le glucose, " + fr(s.hgo), s.ale != null && s.ale >= 11.1 && "glycémie aléatoire de " + fr(s.ale)].filter(Boolean);
      const pre = [s.gaj != null && s.gaj >= 6.1 && s.gaj < 7 && "glycémie à jeun de " + fr(s.gaj), s.hgo != null && s.hgo >= 7.8 && s.hgo < 11.1 && "2 h après le glucose, " + fr(s.hgo), s.hbd != null && s.hbd >= 6 && s.hbd < 6.5 && s.faux !== "oui" && "HbA1c de " + fr(s.hbd) + " %"].filter(Boolean), qq = [s.gaj, s.hbd, s.hgo, s.ale].some(x => x != null);
      if (pos.length) etat = pos.length > 1 || hyper || s.rep === "pos" ? "db" : s.rep === "neg" ? "disc" : "repeter"; else if (pre.length) etat = "pre"; else if (qq) etat = "non";
      const Z = { db: ["Diabète confirmé", maj(pos.join("; ")) + ". " + (pos.length > 1 ? "Deux tests différents dans la zone du diabète." : hyper ? "Hyperglycémie symptomatique : un seul test suffit." : "Résultat confirmé un autre jour.")], repeter: ["Diabète à confirmer", maj(pos.join("; ")) + ". Sans symptômes d'hyperglycémie, un 2e test est requis."], disc: ["Résultats discordants", maj(pos.join("; ")) + ", puis un résultat sous le seuil."], pre: ["Prédiabète", maj(pre.join("; ")) + "."], non: ["Pas de diabète", "Résultats sous les seuils du prédiabète."] }[etat];
      if (Z) res.push({ t: "Diagnostic", v: Z[0], d: Z[1], s: "dx" });
      if (etat === "repeter" || etat === "disc") et.push({ t: "Prochaine étape", choix: [{ k: "rep", l: etat === "disc" ? "Répéter le test au-dessus du seuil" : "Répéter un test un autre jour", d: s.ale != null && s.ale >= 11.1 && pos.length === 1 ? "Après une glycémie aléatoire, confirmer par un autre test : HbA1c, glycémie à jeun ou HGOP." : "De préférence le même test, sans tarder.", note: "Test de confirmation : " + (s.ale != null && s.ale >= 11.1 && pos.length === 1 ? "HbA1c ou glycémie à jeun" : "même test, un autre jour"), s: "dx" }] });
      if (etat === "db" && [...s.t1].some(x => x !== "0")) ajoute("att", "Type 1 possible : ne pas retarder le traitement pour confirmer le diagnostic. L'HbA1c ne sert pas au diagnostic du type 1. Ce guide vise le type 2.", "dx");
    }
    const db = dg ? etat === "db" : true;
    /* --- cible */
    const fdv = p.has("fdv"), rel = ["hg", "frag", "esp", "avan"].some(k => p.has(k)), cb = fdv ? "" : s.cib || (rel ? "85" : "70"), mx = { 65: 6.5, 70: 7, 85: 8.5 }[cb];
    if (db && (dg || hba != null || s.cib || rel || fdv)) res.push({ t: "Cible", v: fdv ? "Aucune cible d'HbA1c" : cb === "85" ? "HbA1c de 7,1 à 8,5 %" : cb === "65" ? "HbA1c de 6,5 % ou moins" : "HbA1c de 7,0 % ou moins",
      d: fdv ? "Fin de vie : traiter pour éviter les symptômes d'hypoglycémie et d'hyperglycémie." : cb === "85" ? "À jeun et avant les repas : 5 à 10 mmol/L; 2 h après : 6 à 14 mmol/L." : "À jeun et avant les repas : 4 à 7 mmol/L; 2 h après : 5 à 10 mmol/L." + (cb === "70" && !a.has("mcv") && !secr && !ins ? " 6,5 % ou moins : possible si diagnostic récent, espérance de vie de 10 à 15 ans ou plus et faible risque d'hypoglycémie." : ""), s: ["pmn#4", "cib"] });
    const ecart = mx != null && hba != null ? Math.round((hba - mx) * 10) / 10 : null, haut = ecart != null && ecart > 0, trop = !dg && hba != null && (secr || ins) && !fdv && (hba < 6.5 || (cb === "85" && hba < 7.1));
    if (!dg && ecart != null) res.unshift({ t: "HbA1c", v: haut ? "Au-dessus de la cible" : trop ? "Sous la cible, avec risque d'hypoglycémie" : "Cible atteinte", d: fr(hba) + " %" + (haut ? ", soit " + fr(ecart) + " % de trop." : "."), s: "pmn#4" });

    /* --- motifs et cartes */
    const rq = d => { const r = d.r || {}; if (r.x) return r.x; const l = []; if (r.m) l.push(r.m + " avec la metformine, si une sulfonylurée est contre-indiquée, non tolérée ou inefficace"); if (r.u && (cl.has(SU) || !cl.has(ME))) l.push(r.u + " avec une sulfonylurée, si la metformine est contre-indiquée, non tolérée ou inefficace"); if (r.cv && a.has("mcv")) l.push(r.cv + " : maladie coronarienne ou vasculaire, HbA1c de 7 % ou plus, avec un autre antidiabétique"); if (r.s) l.push(r.s + " si metformine et sulfonylurée sont contre-indiquées ou non tolérées"); return l.join("; "); };
    const mot = d => { const m = [], c = d.c[0], r = rein(d.v, f), P = (n, t, src) => m.push({ n, t, s: src });
      if (r.ci) P("ci", r.ci, srcRein(d.v));
      if (gros && c !== ME && ![BA, BO].includes(c)) P("ci", "Grossesse ou allaitement.", "pmn#1");
      if (c === ME) { if (u.has("hep")) P("ci", "Insuffisance hépatique grave.", "pmn#8"); if (u.has("alc")) P("prec", "Abus d'alcool : risque d'acidose lactique.", "pmn#8"); if (a.has("ic")) P("prec", "Prudence si l'insuffisance cardiaque est instable ou décompensée.", "pmn#8"); if (d.v === "metlp") P("ok", "Si la forme ordinaire est mal tolérée.", "pmn#8"); }
      if (c === GI && co.has("cor")) P("prec", "Contraceptif oral : méthode non orale, ou barrière ajoutée 4 semaines après le début et après chaque hausse.", "mou#12");
      if (c === GP || c === GI) { if (u.has("cmt")) P("ci", "Carcinome médullaire de la thyroïde ou NEM2.", "pmn#11"); if (s.gros === "proj") P("ci", "Projet de grossesse ou contraception non fiable.", "dc24"); if (u.has("panc")) P("prec", "Risque de pancréatite : cesser si symptômes.", "pmn#11"); if (u.has("gast")) P("prec", "Gastroparésie.", "pmn#11"); if (a.has("ret") && (d.v === "sema" || d.v === "semapo")) P("prec", "Rétinopathie : suivi en ophtalmologie et hausse graduelle.", "pmn#11"); if (f != null && f < 15) P("prec", "DFGe sous 15 : données limitées.", "dc24"); if (e.has("gi")) P("prec", "Symptômes digestifs actuels.", "pmn#11"); if (d.v === "sema" || d.v === "semapo") P("prec", "Perte de vision soudaine (neuropathie optique ischémique, très rare) : évaluation urgente en ophtalmologie; cesser si confirmée.", "noian"); if (d.v === "semapo" && co.has("lev")) P("prec", "Lévothyroxine : surveiller la TSH.", "pmn#11"); if (cl.has(DP)) P("prec", "Cesser l'inhibiteur de la DPP-4.", "pmn#6"); }
      if (c === SG) { if (a.has("ulc")) P("ci", "Ulcère du pied ou ischémie critique : ne pas introduire.", "pmn#13"); if (d.v === "dapa" && u.has("ves")) P("prec", "Cancer de la vessie : contre-indiquée si actif, prudence si ancien.", "pmn#13"); if (s.gros === "proj") P("ci", "Projet de grossesse ou contraception non fiable.", "dc24"); if (u.has("acd") || u.has("keto") || u.has("alc")) P("prec", "Risque d'acidocétose, même avec une glycémie normale.", "pmn#13"); if (co.has("diu") || e.has("vol")) P("prec", "Déplétion volémique : revoir le diurétique et la TA.", "pmn#13"); if (e.has("myc")) P("prec", "Mycose génitale actuelle.", "pmn#13"); if (f != null && f < 45) P("prec", "DFGe sous 45 : peu d'effet sur la glycémie, protection conservée.", "pmn#13"); if (f != null && f < 60 && r.txt) P("prec", "DFGe de " + fr(f) + " : maximum de " + r.txt + ".", srcRein(d.v)); }
      if (c === DP) { if (cl.has(GP) || cl.has(GI)) P("ci", "Agoniste du GLP-1 en cours.", ["pmn#6", "dc24"]); if (u.has("panc")) P("prec", "Pancréatite.", "pmn#14"); if (d.v === "saxa" && a.has("ic")) P("prec", "Insuffisance cardiaque.", "pmn#14"); if (d.v === "saxa" && co.has("cyp")) P("prec", "Inhibiteur du CYP3A4 : effet augmenté.", "pmn#14"); if (r.txt) P("prec", "Dose selon le DFGe : " + r.txt + ".", srcRein(d.v)); }
      if (c === SU || c === GL) { if (c === SU && u.has("hep")) P("ci", "Insuffisance hépatique grave.", "pmn#9"); if (cl.has(SU) && c === GL || cl.has(GL) && c === SU) P("ci", "Ne pas combiner sulfonylurée et méglitinide.", "dc24"); P("prec", "Hypoglycémie et prise de poids.", "dc24"); if (d.v === "glyb" && (r.evit || (s.age != null && s.age >= 65))) P("prec", r.evit ? "DFGe sous 60 : à éviter." : "Aîné : gliclazide ou glimépiride plutôt que glyburide.", r.evit ? "dc24" : "aine"); if (c === GL && co.has("clop")) P("ci", "Clopidogrel en cours.", "pmn#10"); if (c === GL && co.has("gem")) P("ci", "Gemfibrozil en cours.", "pmn#10"); if (c === GL && u.has("hep")) P("ci", "Insuffisance hépatique grave.", "pmn#10"); if (s.age != null && s.age >= 65 && c === SU) P("prec", "Aîné : débuter à la moitié de la dose habituelle.", "aine"); if (f != null && f < 30 && !r.ci) P("prec", "DFGe sous 30 : réduire la dose au besoin.", "dc24"); }
      if (c === TZ) { if (a.has("ic")) P("ci", "Insuffisance cardiaque.", "pmn#15"); if (u.has("ves")) P("ci", "Cancer de la vessie.", "pmn#15"); if (u.has("hem")) P("ci", "Hématurie non investiguée.", "pmn#15"); if (u.has("hep")) P("ci", "Insuffisance hépatique grave.", "pmn#15"); if (u.has("ost")) P("prec", "Ostéoporose : risque de fracture.", "pmn#15"); if (ins) P("prec", "Avec l'insuline : risque d'insuffisance cardiaque.", ["pmn#15", "pmn#17"]); if (f != null && f < 60) P("prec", "DFGe sous 60 : rétention liquidienne.", "pmn#15"); if (a.has("mcv")) P("prec", "Maladie cardiovasculaire athérosclérotique.", "pmn#15"); if (co.has("gem")) P("prec", "Gemfibrozil : concentration augmentée.", "pmn#15"); }
      if (c === AC) { if (u.has("mii")) P("ci", "Maladie inflammatoire de l'intestin.", "pmn#16"); if (u.has("hep")) P("ci", "Insuffisance hépatique grave.", "pmn#16"); }
      if ([GP, GI, SG, DP].includes(c) && (secr || ins)) P("prec", "Avec " + (secr && ins ? "l'insuline et le sécrétagogue" : ins ? "l'insuline" : "le sécrétagogue") + " : réduire la dose au besoin pour éviter l'hypoglycémie.", { glp: "pmn#11", gip: "dc24", sglt: "pmn#13", dpp: "pmn#14" }[c]);
      if (c === BA) { if (cl.has(TZ)) P("prec", "Avec la pioglitazone : risque d'insuffisance cardiaque.", "pmn#17"); if (d.nuit) P("ok", "Moins d'hypoglycémies la nuit.", "dc24"); if (d.v === "nph") P("prec", "Analogue à longue action préféré, pour moins d'hypoglycémies.", s.age != null && s.age >= 65 ? ["dc24", "aine"] : "dc24"); }
      if (c === BO && secr) P("prec", "Cesser la sulfonylurée ou le méglitinide dès 2 injections prandiales par jour (INESSS), ou dès la première (Diabète Canada).", ["pmn#6", "dc24"]);
      return m; };
    const carte = (v, o) => { const d = par[v], m = mot(d), r = rein(v, f), ci = m.filter(x => x.n === "ci"); if (ci.length) { ec.push({ t: d.l, m: ci }); return null; }
      let doses = d.dep.slice(); if (r.mx != null) { doses = doses.filter(x => d.dt.find(y => y[0] === x)[1] <= r.mx); if (!doses.length) doses = d.dt.filter(y => y[1] === r.mx).map(y => y[0]); }
      const l = []; if (d.dt.length > 1) l.push(["Maximum", r.txt || (d.v === "met" ? "2550 mg par jour; cible habituelle de 2000 mg" : d.dt[d.dt.length - 1][0])]); if (d.pal && d.dt.length > 1 && !(r.mx != null && d.dt.find(y => y[0] === doses[0])[1] >= r.mx)) l.push(["Palier", d.nx ? "dose suivante " + d.pal : "hausse " + d.pal]); if (d.pr) l.push(["Prise", d.pr]); const q = rq(d); if (q) l.push(["RAMQ", q]);
      return Object.assign({ k: v, t: d.l, sous: maj(NOMC[d.c[0]]), doses, l, m, s: [].concat(d.s || [], "dq26").filter((x, i, y) => y.indexOf(x) === i), x: "c-" + d.c[0] }, o); };
    const cartes = (l, o) => l.map(v => carte(v, typeof o === "function" ? o(v) : o)).filter(Boolean);
    const insB = o => ["deg", "g300", "g100", "det", "nph", "ico"].map(v => { const d = par[v], m = mot(d), l = [["Titrage", d.hebdo ? "20 unités à la fois, selon la glycémie à jeun" : "aux 3 à 7 jours : 10 %, ou 1 à 2 unités, jusqu'à la cible à jeun" + (d.tit ? "; Diabète Québec : " + d.tit : "")]]; if (d.r.x) l.push(["RAMQ", d.r.x]);
      return Object.assign({ k: v, t: d.l, sous: d.hebdo ? "Insuline basale, une fois par semaine" : v === "nph" ? "Insuline basale, durée intermédiaire" : "Insuline basale, longue action", doses: d.hebdo ? ["70 unités SC par semaine"] : ["4 unités SC DIE", "10 unités SC DIE"], l, m, s: d.hebdo ? "dq26" : ["pmn#17", "pmn#19", "dq26"], x: "c-bas" }, o); });
    const insP = () => { const q = s.ub ? Math.max(1, Math.round(s.ub * 0.1)) : null, ds = ["2 unités SC au repas principal", "4 unités SC au repas principal"]; if (q && q !== 2 && q !== 4) ds.push(q + (q > 1 ? " unités" : " unité") + " SC au repas principal"); return ["asp", "lis", "glu"].map(v => ({ k: v, t: par[v].l, sous: "Insuline prandiale, action rapide", doses: ds, l: [["Départ", "2 à 4 unités, ou 10 % de la dose basale, au repas principal ou au déjeuner"], ["Ensuite", "ajouter les autres repas au besoin"], ["RAMQ", par[v].r.x]], m: mot(par[v]), s: ["pmn#17", "dc24", "dq26"], x: "c-bol" })); };

    /* --- choix d'une classe */
    const glpOn = cl.has(GP) || cl.has(GI), sgOn = cl.has(SG), cardio = a.has("mcv") || a.has("ic") || irc, prio = s.prio;
    const POUR = v => { const l = [], q = (t, src) => l.push({ n: "ok", t, s: src || "dc24" }); if (a.has("mcv")) { if (["dula", "lira", "sema"].includes(v)) q("Maladie cardiovasculaire : moins d'événements majeurs."); if (["empa", "cana"].includes(v)) q("Maladie cardiovasculaire : moins d'événements majeurs."); } if (a.has("ic") && ["empa", "dapa"].includes(v)) q("Insuffisance cardiaque : moins d'hospitalisations et de décès cardiovasculaires."); if (irc && ["empa", "dapa", "cana"].includes(v)) q("Maladie rénale : ralentit la progression."); if (irc && v === "sema") q("Maladie rénale : à considérer, protection rénale démontrée."); return l; };
    const cardioCartes = () => { const w = []; const pls = v => { if (!w.includes(v)) w.push(v); };
      if (a.has("ic") && !sgOn) ["empa", "dapa"].forEach(pls); if (irc && !sgOn) ["empa", "dapa", "cana"].forEach(pls); if (a.has("mcv")) { if (!glpOn) ["dula", "lira", "sema"].forEach(pls); if (!sgOn) ["empa", "cana"].forEach(pls); } if (irc && !glpOn) pls("sema");
      const sc = v => POUR(v).filter(m => !/à considérer/.test(m.t)).length; return w.map((v, i) => [v, sc(v), i]).sort((x, y) => y[1] - x[1] || x[2] - y[2]).map(x => x[0]); };
    const ajoutPour = v => ({ m: POUR(v).concat(mot(par[v]).filter(x => x.n !== "ci")) });
    const autresClasses = (dejaVus, titre) => {
      const G2 = [["pds", "Priorité : perte de poids", "Du plus au moins efficace : tirzépatide, agoniste du GLP-1, puis inhibiteur du SGLT2.", ["tirz", "sema", "dula", "lira", "semapo", "empa", "dapa", "cana"]], ["hypo", "Priorité : éviter les hypoglycémies", "Incrétine, inhibiteur du SGLT2 ou thiazolidinédione.", ["lina", "sita", "alo", "saxa", "sema", "dula", "lira", "semapo", "tirz", "empa", "dapa", "cana", "pio"]], ["cout", "Priorité : coût", "Sulfonylurée : la moins chère, avec un risque d'hypoglycémie et de prise de poids.", ["glilp", "glic", "glim", "glyb"]]];
      const libre = v => !par[v].c.some(c => cl.has(c)) && !(glpOn && [GP, GI].includes(par[v].c[0])) && !dejaVus.has(v), prend = l => l.filter(libre).map(v => { dejaVus.add(v); return v; }); let mis = 0;
      G2.filter(g => prio.has(g[0])).forEach(g => { const l = cartes(prend(g[3]), ajoutPour); if (l.length) { op.push({ t: g[1], d: g[2], cartes: l, replie: cardio && !mis && op.length > 1 }); mis++; } });
      const RESTE = [["Incrétines : agonistes du GLP-1 et tirzépatide", ["sema", "dula", "lira", "semapo", "tirz"]], ["Inhibiteurs du SGLT2", ["empa", "dapa", "cana"]], ["Inhibiteurs de la DPP-4", ["lina", "sita", "alo", "saxa"]], ["Sulfonylurées et méglitinide", ["glilp", "glic", "glim", "glyb", "repa"]], ["Autres classes", ["pio", "acar"]]];
      RESTE.forEach(g => { const l = cartes(prend(g[1]), ajoutPour); if (l.length) op.push({ t: g[0], d: titre + (cardio || prio.size ? "" : " Sans priorité ni comorbidité, aucune classe n'est préférée."), replie: true, cartes: l }); }); };

    /* --- premier traitement */
    const naif = !tx.length, etapeMed = db && !gros && !fdv;
    if (etapeMed && dg || etapeMed && naif && hba != null) {
      const vus = new Set(), fort = ecart != null && ecart >= 1.5;
      if (hyper) { op.push({ t: "1. Insuline, avec ou sans metformine", d: "Hyperglycémie symptomatique ou décompensation métabolique : insuline d'emblée, à réévaluer une fois la glycémie stable.", cartes: insB() }); }
      const c0 = cartes(["met", "metlp"]); if (c0.length) op.push({ t: (hyper ? "2. " : "1. ") + "Metformine", d: hyper ? "En association avec l'insuline." : ecart != null && ecart <= 0 ? "HbA1c dans la cible : habitudes de vie d'abord, metformine si la cible n'est pas maintenue." : fort ? "HbA1c à 1,5 % ou plus au-dessus de la cible : metformine et un 2e agent d'emblée." : "Habitudes de vie seules pendant 2 à 3 mois, puis metformine si la cible n'est pas atteinte; ou metformine d'emblée.", cartes: c0.map(c => Object.assign(c, { s: ["pmn#1"].concat(c.s) })) });
      if (cardio) { const l = cartes(cardioCartes().filter(v => (vus.add(v), 1)), ajoutPour); if (l.length) op.push({ t: "Protection cardiaque et rénale", d: "Indiquée quel que soit l'HbA1c. Un agoniste du GLP-1 et un inhibiteur du SGLT2 peuvent être combinés.", cartes: l }); }
      if (fort && !hyper) autresClasses(vus, "2e agent à ajouter à la metformine.");
    }
    if (dg && etat === "pre") et.push({ t: "Prochaine étape", choix: [{ k: "hv", l: "Alimentation, activité physique et perte de poids", d: "Le prédiabète augmente le risque de diabète et le risque cardiovasculaire.", note: "Habitudes de vie : alimentation, activité physique et perte de poids", s: "dx" }] });

    /* --- ajustement */
    if (!dg && tx.length && !gros) {
      const suivante = m => { const d = m.def, i = d.d.indexOf(m.d), r = rein(m.v, f), lim = r.mx != null ? r.mx : d.but || d.mx, t = total(m); if (!d.pal || t == null || t >= lim || r.stop) return null; if (d.nx) { const n = d.dt[i + 1]; return n && n[1] <= lim ? { l: d.l + " : " + n[0], d: "De " + m.d + " à " + n[0] + ", " + d.pal + ".", n: "Augmenter " + art(d) + " de " + m.d + " à " + n[0] } : null; }
        return { l: d.l + " : hausse " + d.pal, d: "Dose actuelle : " + m.d + ". Maximum : " + (r.txt || (d.v === "met" ? "2550 mg par jour, cible habituelle de 2000 mg" : d.dt[d.dt.length - 1][0])) + ".", n: "Augmenter " + art(d) + " " + d.pal }; };
      /* rein et contre-indications */
      const rn = []; txu.forEach(m => { const r = rein(m.v, f), t = total(m); if (r.stop) rn.push({ k: "stop-" + m.v, l: "Cesser " + art(m.def), d: r.ci, note: "Cesser " + art(m.def), s: srcRein(m.v) }); else if (r.mx != null && t != null && t > r.mx) rn.push({ k: "red-" + m.v, l: "Réduire " + art(m.def) + " à " + r.txt, d: "Maximum pour un DFGe de " + fr(f) + ". Dose actuelle : " + m.d + ".", note: "Réduire " + art(m.def) + " à " + r.txt + " (DFGe de " + fr(f) + ")", s: srcRein(m.v) }); else if (r.evit) rn.push({ k: "evit-" + m.v, l: "Remplacer le glyburide", d: "À éviter si le DFGe est sous 60 : gliclazide, ou une classe sans hypoglycémie.", note: "Remplacer le glyburide (DFGe sous 60)", s: ["dc24", "aine"] }); });
      if (tx.some(m => m.def.g === "Combinaison" && m.def.c.includes(ME)) && f != null && f < 45) rn.push({ k: "red-cmb", l: "Revoir la metformine de la combinaison", d: f < 15 ? "Contre-indiquée sous 15." : "Maximum de " + (f < 30 ? "500" : "1000") + " mg par jour pour un DFGe de " + fr(f) + ".", note: "Revoir la dose de metformine de la combinaison selon le DFGe", s: ["dc24", "pmn#8"] });
      if (rn.length) et.push({ t: "Selon la fonction rénale", choix: rn });
      /* contre-indication d'un médicament en cours : le cesser, jamais l'augmenter */
      const cid = new Map(); tx.forEach(m => { const c = mot(m.def).filter(x => x.n === "ci" && !/^Ne pas combiner|^DFGe/.test(x.t)); if (c.length && !cid.has(m.v)) cid.set(m.v, c); });
      const ces = [...cid].filter(([v]) => !rn.some(x => x.k === "stop-" + v)).map(([v, c]) => ({ k: "ces-" + v, l: "Cesser " + art(par[v]), d: c.map(x => x.t).join(" "), note: "Cesser " + art(par[v]), s: c.flatMap(x => x.s) }));
      if (ces.length) et.push({ t: "Médicament à cesser", choix: ces });
      /* hypoglycémies et surtraitement */
      const hy = []; if (e.has("hypo") || e.has("nuit") || trop || p.has("hg")) { if (secr) txu.filter(m => m.def.c.some(c => c === SU || c === GL)).forEach(m => hy.push({ k: "bs-" + m.v, l: "Réduire " + art(m.def), d: "Revenir au palier précédent.", note: "Réduire " + art(m.def), s: ["pmn#5", "pmn#6"], x: "h-" + m.v }, { k: "cs-" + m.v, l: "Cesser " + art(m.def), d: "Ou le remplacer par une classe à faible risque d'hypoglycémie.", note: "Cesser " + art(m.def), s: "pmn#5", x: "h-" + m.v })); if (ins && !["g1", "g2", "g3", "g4", "g5"].some(k => s[k] != null)) hy.push({ k: "bi", l: "Réduire l'insuline responsable", d: "De 10 %, ou de 2 à 4 unités. Inscrire les glycémies pour savoir laquelle.", note: "Réduire l'insuline responsable de 10 %, ou de 2 à 4 unités", s: "pmn#19" }); if (cl.has(BA) && e.has("nuit") && !tx.some(m => m.def.nuit)) hy.push({ k: "chb", l: "Changer pour l'insuline dégludec ou l'insuline glargine 300 unités/ml", d: "Moins d'hypoglycémies la nuit. Même dose; réduire de 20 % si l'insuline actuelle est prise BID.", note: "Changer l'insuline basale pour la dégludec ou la glargine 300 unités/ml", s: ["dc24", "dq26"] }); hy.push({ k: "gluc", l: "Glucagon et enseignement à l'entourage", d: "Si risque d'hypoglycémie grave.", note: "Glucagon prescrit et enseigné à l'entourage", s: "hypo" }); }
      if (hy.length) et.push({ t: "Corriger d'abord les hypoglycémies", choix: hy });
      /* effets indésirables */
      const ef = []; if (e.has("gi")) { txu.filter(m => m.v === "met" && !cid.has("met")).forEach(() => ef.push({ k: "mlp", l: "Passer à la metformine à libération prolongée", d: "Ou revenir au palier précédent, puis hausse plus lente.", s: "pmn#8" })); if (glpOn) ef.push({ k: "gbas", l: "Réduire l'agoniste du GLP-1 au palier précédent", d: "Ou arrêt d'une semaine, puis reprise plus lente.", s: "pmn#12" }); } if (e.has("pp")) ef.push({ k: "pdsx", l: "Privilégier une classe qui réduit le poids", d: "Tirzépatide, agoniste du GLP-1 ou inhibiteur du SGLT2.", note: "Prise de poids : privilégier une classe qui réduit le poids", s: ["pmn#5", "dc24"] }); if (e.has("myc") && sgOn) ef.push({ k: "myco", l: "Traiter la mycose et revoir l'inhibiteur du SGLT2", s: "pmn#13" });
      if (ef.length) et.push({ t: "Effets indésirables", choix: ef });
      /* insuline selon les glycémies */
      const lo = cb === "85" ? 5 : 4, hi = cb === "85" ? 10 : 7, MO = [["g1", "Nuit ou avant le déjeuner", "l'insuline basale du souper ou du coucher", "basale"], ["g2", "Avant le dîner", "l'insuline prandiale du déjeuner", "prandiale du déjeuner"], ["g3", "Après le dîner", "l'insuline prandiale du dîner", "prandiale du dîner"], ["g4", "Avant le souper", "l'insuline basale du déjeuner ou la prandiale du dîner", "basale du déjeuner ou prandiale du dîner"], ["g5", "Au coucher", "l'insuline prandiale du souper", "prandiale du souper"]];
      const bl = tx.some(m => m.def.hebdo), bs = MO.filter(x => s[x[0]] != null && s[x[0]] < lo), ha = MO.filter(x => s[x[0]] != null && s[x[0]] > hi), it = [], px = cl.has(PX), prand = cl.has(BO) || px, un = n => n + (n > 1 ? " unités" : " unité");
      const dose = (x, sens) => { if (x[0] !== "g1" || !s.ub) return ""; const q = Math.max(1, Math.round(s.ub * 0.1)); return " : " + un(s.ub) + " à " + un(Math.max(1, s.ub + sens * q)); };
      if (ins && !fdv) {
        bs.forEach(x => it.push({ k: "i-" + x[0], l: "Réduire " + (px ? "l'insuline prémélangée responsable" : prand || x[0] === "g1" ? x[2] : "l'insuline basale") + " de 10 %", d: x[1] + ", " + fr(s[x[0]]) + " mmol/L. Ou de 2 à 4 unités." + dose(x, -1).replace(" : ", " Dose : ") + (dose(x, -1) ? "." : ""), note: "Réduire " + (px ? "l'insuline prémélangée" : prand || x[0] === "g1" ? x[2] : "l'insuline basale") + " de 10 %" + dose(x, -1), s: "pmn#19" }));
        const jeun = ha.find(x => x[0] === "g1"); if (!bs.length) (jeun ? [jeun] : ha).forEach(x => { if (x[0] === "g1" && e.has("nuit")) return; if (x[0] !== "g1" && !prand) return; if (x[0] === "g1" && bl) return it.push({ k: "i-ico", l: "Augmenter l'insuline icodec de 20 unités", d: "À jeun, " + fr(s.g1) + " mmol/L.", note: "Augmenter l'insuline icodec de 20 unités par semaine", s: "dq26" }); it.push({ k: "i-" + x[0], l: "Augmenter " + (px ? "l'insuline prémélangée responsable" : x[2]) + " de 10 %", d: x[1] + ", " + fr(s[x[0]]) + " mmol/L. Ou de " + (s[x[0]] >= 10 ? "2 à 4 unités" : "1 à 2 unités") + "." + dose(x, 1).replace(" : ", " Dose : ") + (dose(x, 1) ? "." : "") + " Réévaluer aux 3 à 7 jours.", note: "Augmenter " + (px ? "l'insuline prémélangée" : x[2]) + " de 10 %" + dose(x, 1) + ", à réévaluer aux 3 à 7 jours", s: "pmn#19" }); });
        if (it.length) et.push({ t: "Ajuster l'insuline", d: bs.length ? "Corriger d'abord les hypoglycémies." : jeun ? "Corriger d'abord la glycémie à jeun, puis les autres moments." : "", choix: it });
      }
      if (haut && !trop) {
        const av = []; if (s.obs === "non") av.push("observance irrégulière"); if (co.has("cort")) av.push("corticostéroïde");
        et.push({ t: "Avant d'intensifier", d: "Vérifier l'observance, l'alimentation, l'activité physique, le coût, une infection, une ischémie et les nouveaux médicaments." + (av.length ? " Ici : " + av.join(", ") + "." : ""), choix: s.obs === "non" ? [{ k: "obs", l: "Revoir l'observance", note: "Observance à revoir avant d'intensifier", s: ["pmn#2", "dc24"] }] : [{ k: "cause", l: "Causes d'hyperglycémie vérifiées", note: "Causes d'hyperglycémie vérifiées (observance, alimentation, infection, ischémie, médicaments)", s: "dc24" }] });
        const sd = tx.filter(m => m.def.dt.length && !m.d); const up = txu.map(m => [m, suivante(m)]).filter(x => x[1] && !cid.has(x[0].v)).sort((x, y) => (x[0].def.c.some(c => c === SU || c === GL) ? 1 : 0) - (y[0].def.c.some(c => c === SU || c === GL) ? 1 : 0)).filter(x => !(hy.length && x[0].def.c.some(c => c === SU || c === GL)) && !(e.has("gi") && x[0].def.c.some(c => [ME, GP, GI].includes(c))));
        if (sd.length) ajoute("info", "Inscrire la dose : " + sd.map(m => bas(m.def.l)).join(", ") + ".");
        if (up.length) et.push({ t: "Augmenter une dose", d: "Un seul agent à la fois." + (ins || secr ? " Commencer par celui qui cause le moins d'hypoglycémies." : ""), choix: up.map(([m, x]) => ({ k: "up-" + m.v, l: x.l, d: x.d, note: x.n, s: m.def.s, x: "up" })) });
      }
      const vus = new Set();
      if (cardio && !fdv) { const l = cartes(cardioCartes().filter(v => (vus.add(v), 1)), ajoutPour); if (l.length) op.push({ t: "Protection cardiaque et rénale à ajouter", d: "Indiquée quel que soit l'HbA1c." + (haut ? "" : secr || ins ? " Cible déjà atteinte : réduire ou cesser le sécrétagogue ou l'insuline au besoin." : ""), cartes: l }); }
      if (haut && !fdv && !trop) {
        if (hyper) op.unshift({ t: "Insuline basale", d: "Hyperglycémie symptomatique ou décompensation métabolique.", cartes: cl.has(BA) ? [] : insB() });
        if (!cl.has(ME)) { const l = cartes(["met", "metlp"]); if (l.length) op.push({ t: "Metformine", d: "Pas dans le traitement actuel.", cartes: l }); }
        autresClasses(vus, "À ajouter au traitement.");
        if (cl.has(BA) && !prand) op.push({ t: "Insuline prandiale", d: glpOn ? "Si l'agoniste du GLP-1 est déjà à la dose optimale." : "Si un agoniste du GLP-1 ne peut pas être ajouté.", replie: !glpOn, cartes: insP() });
        if (!ins && !hyper) op.push({ t: "Insuline basale", d: "Si les autres classes ne suffisent pas ou ne conviennent pas. Garder l'incrétine et l'inhibiteur du SGLT2.", replie: true, cartes: insB() });
      }
    } else if (!dg && !tx.length && hba == null) ajoute("info", "Inscrivez le traitement actuel et l'HbA1c pour voir la prochaine étape.");
    if (!dg && !gros && tx.length && hba == null) ajoute("info", "Inscrivez l'HbA1c pour voir la prochaine étape.");

    if (gros) et.push({ t: "Grossesse ou allaitement", choix: [{ k: "refg", l: "Référence à une équipe de diabète et grossesse", d: "Suivi par une équipe interdisciplinaire spécialisée.", note: "Référence sans délai à une équipe de diabète et grossesse", s: "gros" }] });
    if (fdv && (secr || ins)) et.push({ t: "Fin de vie", choix: [{ k: "alleg", l: "Alléger le traitement", d: "Réduire ou cesser ce qui cause des hypoglycémies.", note: "Alléger le traitement antidiabétique (fin de vie)", s: ["pmn#4", "pmn#5"] }] });
    /* --- protection vasculaire */
    if (db && !gros && !fdv) {
      const pr = [], stIn = a.has("mcv") || (s.age != null && (s.age >= 40 || (s.age > 30 && s.duree != null && s.duree > 15))) || micro, facteur = a.has("hta") || a.has("fr") || (s.rac != null && s.rac >= 2), raIn = a.has("mcv") || micro || (s.age != null && s.age >= 55 && facteur);
      const pq = [a.has("mcv") && "maladie cardiovasculaire", s.age != null && s.age >= 40 && "40 ans ou plus", micro && "complication microvasculaire"].filter(Boolean).join(", ");
      if (stIn && s.sta !== "oui") pr.push({ k: "sta", l: "Statine", d: "Indiquée : " + (pq || "plus de 30 ans et diabète depuis plus de 15 ans") + "." + (s.gros === "proj" ? " Contraception fiable requise." : ""), note: "Débuter une statine", s: "cv" });
      if (s.ldl != null && s.ldl >= 2 && s.sta === "oui") pr.push({ k: "ldl", l: "Intensifier la statine, ou ajouter l'ézétimibe", d: "C-LDL de " + fr(s.ldl) + " : viser moins de 2,0 mmol/L ou une baisse de 50 %.", note: "Intensifier l'hypolipémiant (C-LDL de " + fr(s.ldl) + ")", s: "lip" });
      if (raIn && s.raas !== "oui") pr.push({ k: "raas", l: "IECA ou ARA", d: "Indiqué : " + [a.has("mcv") && "maladie cardiovasculaire", micro && "complication microvasculaire", !a.has("mcv") && !micro && "55 ans ou plus avec facteur de risque"].filter(Boolean).join(", ") + ". Créatinine et potassium 1 à 2 semaines après.", note: "Débuter un IECA ou un ARA; créatinine et potassium dans 1 à 2 semaines", s: ["cv", "rein"] });
      if (s.tas != null && (s.tas >= 130 || (s.tad != null && s.tad >= 80))) pr.push({ k: "ta", l: "TA à traiter : viser moins de 130/80", d: "TA de " + s.tas + (s.tad ? "/" + s.tad : "") + ". IECA ou ARA d'abord; voir le guide de l'hypertension.", note: "TA à " + s.tas + (s.tad ? "/" + s.tad : "") + " : cible de moins de 130/80", s: "hta" });
      if (a.has("mcv")) pr.push({ k: "aas", l: "AAS 81 mg DIE", d: "Prévention secondaire. Clopidogrel 75 mg DIE si intolérance. Pas en prévention primaire systématique.", note: "AAS 81 mg DIE", s: "cv" });
      if (pr.length) et.push({ t: "Protection cardiovasculaire", fin: 1, choix: pr });
      /* analyses et dépistage */
      const de = [], N = k => dg || s[k] === "non";
      if (dg && hba == null) de.push({ k: "hb0", l: "HbA1c", d: "Valeur de départ.", s: "pmn#3" });
      if (N("rrein")) de.push({ k: "rrein", l: "DFGe et RAC", d: dg ? "Au diagnostic, puis chaque année." : "Chaque année; plus souvent si maladie rénale.", s: ["rein", "pmn#3"] }); if (N("rlip")) de.push({ k: "rlip", l: "Bilan lipidique", d: "Au diagnostic, puis aux 1 à 3 ans; 3 à 6 mois après un changement.", s: "lip" });
      if (N("ryeux")) de.push({ k: "ryeux", l: "Examen de la vue pour la rétinopathie", d: "Au diagnostic, puis aux 1 à 2 ans si aucune rétinopathie.", note: "Référence en optométrie : dépistage de la rétinopathie", s: "yeux" }); if (N("rpied")) de.push({ k: "rpied", l: "Examen des pieds et monofilament de 10 g", d: "Au diagnostic, puis chaque année; plus souvent si risque élevé.", s: ["pied", "neu"] });
      if (s.rb12 === "non") de.push({ k: "rb12", l: "Vitamine B12", d: "Metformine à long terme, anémie ou neuropathie. Justifier la demande.", s: "pmn#3" }); if (N("rvac")) de.push({ k: "rvac", l: "Vaccins contre la grippe et le pneumocoque", s: "vac" });
      if (a.has("ulc")) de.unshift({ k: "ulc", l: "Équipe spécialisée en soins du pied", d: "Ulcère : prise en charge interdisciplinaire sans délai.", note: "Référence : équipe spécialisée en soins du pied (ulcère)", s: "pied" }); if ((f != null && f < 30) || (s.rac != null && s.rac > 60)) de.unshift({ k: "neph", l: "Référence en néphrologie", s: "rein" });
      if (!dg && s.six === "oui" && haut) de.unshift({ k: "ref", l: "Réévaluation ou avis spécialisé", d: "Cible non atteinte après 6 mois d'ajustement.", note: "Cible non atteinte après 6 mois : réévaluation ou avis spécialisé", s: "pmn#21" });
      if (de.length) et.push({ t: "Analyses et dépistage", fin: 1, choix: de });
      const en = [{ k: "hv2", l: "Habitudes de vie", d: "Alimentation, activité physique, poids, tabac et alcool, à chaque visite.", note: "Habitudes de vie revues : alimentation, activité physique, poids, tabac et alcool", s: ["pmn#1", "pmn#20"] }, { k: "mal", l: "Plan pour les journées de maladie", d: "En cas de vomissements ou de diarrhée : pause de la metformine, de l'inhibiteur du SGLT2, de la sulfonylurée, de l'IECA ou de l'ARA, du diurétique et des AINS.", note: "Plan pour les journées de maladie remis (médicaments à interrompre, hydratation, glycémies)", s: ["rein", "pmn#20"] }, { k: "pie2", l: "Soin et inspection des pieds", s: "pmn#20" }];
      if (secr || ins || (dg && hyper)) en.push({ k: "hyp2", l: "Hypoglycémie : reconnaître et traiter", d: "Glycémie avant de conduire, bracelet ou carte.", note: "Enseignement : hypoglycémie, conduite automobile, bracelet", s: ["hypo", "pmn#20"] }); if (ins) en.push({ k: "auto", l: "Glycémies à la maison", d: prandOn() ? "Au moins 3 fois par jour si plus d'une injection par jour." : "Au moins une fois par jour, à jeun.", note: "Autosurveillance : " + (prandOn() ? "au moins 3 fois par jour" : "au moins une fois par jour, à jeun"), s: "gly" }); if (s.gros === "proj") en.push({ k: "contr", l: "Contraception fiable ou planification de la grossesse", s: ["cv", "pmn#20"] });
      if (tx.some(m => m.def.v === "sema" || m.def.v === "semapo")) en.push({ k: "vue", l: "Sémaglutide : consulter en urgence si la vision baisse soudainement", d: "Neuropathie optique ischémique, très rare. Cesser le sémaglutide si elle est confirmée.", note: "Enseignement : consulter en urgence si baisse soudaine de la vision (sémaglutide)", s: "noian" });
      if (cl.has(GP) || cl.has(GI)) en.push({ k: "anes", l: "Aviser avant une anesthésie générale ou une sédation profonde", d: "La vidange de l'estomac est ralentie : risque d'aspiration, même à jeun.", note: "Enseignement : aviser l'équipe avant une anesthésie ou une sédation (agoniste du GLP-1)", s: "asp" });
      et.push({ t: "Enseignement", fin: 1, replie: 1, choix: en });
      const rv = !dg && ecart != null && !haut ? [{ k: "rv6", l: "HbA1c et RV dans 6 mois", d: "Cible atteinte et traitement stable.", s: ["pmn#3", "gly"], x: "rv" }, { k: "rv3", l: "HbA1c et RV dans 3 mois", d: "Si le traitement change.", s: "gly", x: "rv" }] : [{ k: "rv3", l: "HbA1c et RV dans 3 mois", d: "Tant que la cible n'est pas atteinte; viser 3 à 6 mois.", s: ["pmn#3", "pmn#6"], x: "rv" }];
      if (dg || ecart != null) et.push({ t: "Prochain rendez-vous", fin: 1, choix: rv });
    }
    function prandOn() { return cl.has(BO) || cl.has(PX); }
    if (imc != null) res.push({ t: "IMC", v: fr(Math.round(imc * 10) / 10) + " kg/m²" });
    return { alertes: al, resume: res, etapes: et, options: op.filter(g => g.cartes.length), ecartes: [...new Map(ec.map(x => [x.t, x])).values()], suivi: su, etat, haut, ecart, trop, cb, fdv, hba };
  }
  function note(s, r) {
    const l = [], Z = { db: "Diabète, critères diagnostiques remplis", repeter: "Diabète possible, à confirmer par un 2e test", disc: "Résultats discordants, test à répéter", pre: "Prédiabète", non: "Pas de diabète ni de prédiabète selon ces résultats" };
    if (s.type === "diag") { if (Z[r.etat]) l.push(Z[r.etat]); } else if (r.ecart != null) l.push("Diabète de type 2, " + (r.haut ? "cible non atteinte" : r.trop ? "HbA1c sous la cible avec risque d'hypoglycémie" : "cible atteinte")); else l.push("Diabète de type 2");
    const c = r.resume.find(x => x.t === "Cible"); if (c) l.push("Cible : " + bas(c.v).replace("hbA1c", "HbA1c"));
    r.alertes.filter(a => a.n === "stop").forEach(a => l.push(a.t)); return { impression: l };
  }
  const C = { nom: "Diabète", src: SRC, types: [["diag", "Diagnostic"], ["ajust", "Ajustement"], ["suivi", "Suivi"]], groupes: G, calc, note, attente: "Inscrivez d'abord une glycémie ou l'HbA1c." };
  if (typeof window !== "undefined" && window.VISITE) window.VISITE(C); if (typeof module !== "undefined") module.exports = Object.assign(C, { M, rein, NOMS: M.map(m => m.l) });
})();
