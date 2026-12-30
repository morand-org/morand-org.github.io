/* Guide de visite HTA. Base : Hypertension Canada 2025 (soins primaires); doses, paliers, labos et suivi : protocole 628002 de l'INESSS (août 2026);
   particularités par comorbidité : tableau d'Hypertension Canada 2020, non repris en 2025. Toute conduite porte sa source. */
(function () {
  "use strict";
  const I = "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Ordonnances_collectives/Hypertension_arterielle/", H = "https://hypertension.ca/wp-content/uploads/";
  const SRC = {
    hc25: ["Hypertension Canada, soins primaires", "2025", H + "2025/06/Ligne-Directrice-CMAJ.pdf"],
    an1: ["Hypertension Canada, annexe 1", "2025", H + "2025/07/FR-Annexe-1.pdf"],
    an2: ["Hypertension Canada, annexe 2", "2025", H + "2025/07/FR-Annexe-2.pdf"],
    pmn: ["INESSS, protocole 628002", "août 2026", I + "INESSS-Protocole_medical_national.pdf"],
    aide: ["INESSS, aide-mémoire", "août 2026", I + "Outil_Hypertension_arterielle_INESSS_vf.pdf"],
    ent: ["Monographie d'Entresto", "févr. 2026", "https://pdf.hres.ca/dpd_pm/00084080.PDF"],
    hc20: ["Hypertension Canada, points saillants", "2020", H + "2023/05/2020-Guidelines-Highlights.pdf"],
  };
  /* c : classes; d : paliers; mx : dose maximale du protocole. Combinaisons : x = [composantes de départ, maximum]. */
  const M = [], A = (g, v, l, c, d, o) => M.push(Object.assign({ g, v, l, c, d: d.map(x => /mg/.test(x) ? x : x + " mg DIE") }, o));
  const RA = "ara", IE = "ieca", TH = "th", BC = "bcc", SP = "spiro";
  A("Combinaison : ARA et diurétique", "irb-h", "Irbésartan/HCTZ", [RA, TH], ["150/12,5", "300/12,5", "300/25"], { dep: ["150/12,5"], hc: 1, n: "Ligne de 2025 : un demi-comprimé de 300/25 mg." });
  A("Combinaison : ARA et diurétique", "tel-h", "Telmisartan/HCTZ", [RA, TH], ["80/12,5", "80/25"], { dep: ["80/12,5"], hc: 2 });
  A("Combinaison : ARA et diurétique", "olm-h", "Olmésartan/HCTZ", [RA, TH], ["20/12,5", "40/12,5", "40/25"], { dep: ["20/12,5"], hc: 2 });
  A("Combinaison : ARA et diurétique", "can-h", "Candésartan/HCTZ", [RA, TH], ["16/12,5", "32/12,5", "32/25"], { dep: ["16/12,5"], hc: 2 });
  A("Combinaison : ARA et diurétique", "los-h", "Losartan/HCTZ", [RA, TH], ["50/12,5", "100/12,5", "100/25"], { dep: ["50/12,5"] });
  A("Combinaison : ARA et diurétique", "val-h", "Valsartan/HCTZ", [RA, TH], ["80/12,5", "160/12,5", "160/25", "320/12,5", "320/25"], { dep: ["80/12,5"] });
  A("Combinaison : ARA et diurétique", "azi-c", "Azilsartan/chlorthalidone", [RA, TH], ["40/12,5", "40/25"], { dep: ["40/12,5"], nr: 1 });
  A("Combinaison : IECA et diurétique", "lis-h", "Lisinopril/HCTZ", [IE, TH], ["10/12,5", "20/12,5", "20/25", "40/25"], { dep: ["10/12,5"], hc: 2 });
  A("Combinaison : IECA et diurétique", "per-i", "Périndopril/indapamide", [IE, TH], ["2/0,625", "4/1,25", "8/2,5"], { dep: ["2/0,625"], hc: 2 });
  A("Combinaison : IECA et diurétique", "cil-h", "Cilazapril/HCTZ", [IE, TH], ["5/12,5", "10/25"], { dep: ["5/12,5"] });
  A("Combinaison : IECA et diurétique", "ena-h", "Énalapril/HCTZ", [IE, TH], ["5/12,5", "10/25"], { dep: ["5/12,5"] });
  A("Combinaison : IECA et diurétique", "qui-h", "Quinapril/HCTZ", [IE, TH], ["10/12,5", "20/12,5", "20/25", "40/25"], { dep: ["10/12,5"] });
  A("Combinaison : IECA et diurétique", "ram-h", "Ramipril/HCTZ", [IE, TH], ["2,5/12,5", "5/12,5", "5/25", "10/12,5", "10/25"], { dep: ["2,5/12,5"] });
  A("Combinaison avec BCC", "tel-a", "Telmisartan/amlodipine", [RA, BC], ["40/5", "40/10", "80/5", "80/10"], { dep: ["40/5"], hc: 2 });
  A("Combinaison avec BCC", "per-a", "Périndopril arginine/amlodipine", [IE, BC], ["3,5/2,5", "7/5", "14/10"], { dep: ["3,5/2,5"], nr: 1 });
  A("IECA", "ben", "Bénazépril", [IE], ["5", "10", "20", "40"], { dep: ["5", "10"] });
  A("IECA", "cap", "Captopril", [IE], ["25 mg DIE", "25 mg BID", "50 mg BID"], { dep: ["25 mg DIE"] });
  A("IECA", "cil", "Cilazapril", [IE], ["2,5", "5", "10"], { dep: ["2,5", "5"] });
  A("IECA", "ena", "Énalapril", [IE], ["5", "10", "20", "40"], { dep: ["5", "10"] });
  A("IECA", "fos", "Fosinopril", [IE], ["10", "20", "40"], { dep: ["10", "20"] });
  A("IECA", "lis", "Lisinopril", [IE], ["10", "20", "40"], { dep: ["10", "20"] });
  A("IECA", "per", "Périndopril", [IE], ["2", "4", "8"], { dep: ["2", "4"] });
  A("IECA", "qui", "Quinapril", [IE], ["10", "20", "40"], { dep: ["10", "20"] });
  A("IECA", "ram", "Ramipril", [IE], ["2,5", "5", "10", "20"], { dep: ["2,5", "5"] });
  A("IECA", "tra", "Trandolapril", [IE], ["1", "2", "4"], { dep: ["1", "2"] });
  A("ARA", "azi", "Azilsartan", [RA], ["40", "80"], { dep: ["40"], nr: 1 });
  A("ARA", "can", "Candésartan", [RA], ["8", "16", "32"], { dep: ["8", "16"] });
  A("ARA", "irb", "Irbésartan", [RA], ["75", "150", "300"], { dep: ["75", "150"] });
  A("ARA", "los", "Losartan", [RA], ["25", "50", "100"], { dep: ["25", "50"] });
  A("ARA", "olm", "Olmésartan", [RA], ["20", "40"], { dep: ["20"] });
  A("ARA", "tel", "Telmisartan", [RA], ["40", "80"], { dep: ["40"] });
  A("ARA", "val", "Valsartan", [RA], ["80", "160", "320"], { dep: ["80", "160"] });
  A("Diurétique thiazidique ou apparenté", "chl", "Chlorthalidone", [TH], ["12,5", "25"], { dep: ["12,5"], la: 1 });
  A("Diurétique thiazidique ou apparenté", "ind", "Indapamide", [TH], ["1,25", "2,5"], { dep: ["1,25"], la: 1 });
  A("Diurétique thiazidique ou apparenté", "hct", "Hydrochlorothiazide", [TH], ["12,5", "25"], { dep: ["12,5"] });
  A("BCC dihydropyridinique", "aml", "Amlodipine", [BC], ["2,5", "5", "10"], { dep: ["2,5", "5"], hc: 1 });
  A("BCC dihydropyridinique", "fel", "Félodipine à libération prolongée", [BC], ["2,5", "5", "10"], { dep: ["2,5", "5"] });
  A("BCC dihydropyridinique", "nif", "Nifédipine à libération prolongée", [BC], ["30", "60", "120"], { dep: ["30", "60"] });
  A("Autres", "spi", "Spironolactone", [SP], ["12,5", "25", "50"], { dep: ["12,5", "25"] });
  A("Autres", "bb", "Bêta-bloquant", ["bb"], [], {});
  A("Autres", "aut", "Autre antihypertenseur", ["autre"], [], {});
  const par = Object.fromEntries(M.map(m => [m.v, m]));
  const NOMC = { ara: "ARA", ieca: "IECA", th: "diurétique thiazidique ou apparenté", bcc: "BCC dihydropyridinique", spiro: "spironolactone" };
  /* Double chaque composante sans dépasser le maximum (protocole, 3.2.1 à 3.2.4). */
  const dec = x => x.split(" ")[0].split("/").map(y => parseFloat(y.replace(",", "."))), fr = l => l.map(x => String(x).replace(".", ",")).join("/");
  function double(m) { const def = par[m.v]; if (!m.d || !def.d.length) return null; const mx = def.d[def.d.length - 1]; if (m.d === mx) return null; if (m.v === "cap") return def.d[def.d.indexOf(m.d) + 1]; const M2 = dec(mx); return fr(dec(m.d).map((x, i) => Math.min(x * 2, M2[i]))) + " mg DIE"; }
  /* Page du protocole de l'INESSS où figurent la dose et l'ajustement de chaque produit. */
  const pg = d => d.c.length > 1 ? (d.c.includes(BC) ? ["pmn#5", "pmn#8"] : ["pmn#5"]) : d.c[0] === TH ? ["pmn#7"] : d.c[0] === BC ? ["pmn#8"] : d.c[0] === SP ? ["pmn#9"] : d.c[0] === RA || ["Lisinopril", "Périndopril", "Quinapril", "Ramipril", "Trandolapril"].includes(d.l) ? ["pmn#6"] : ["pmn#5"];
  const pgs = l => [...new Set(l.flatMap(m => pg(m.def)))];
  const auMax = m => { const d = par[m.v].d; return d.length > 0 && m.d === d[d.length - 1]; };

  const G = [
    { id: "pt", t: "Patient", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans" },
      { k: "gros", t: "pil", l: "Grossesse, allaitement ou projet de grossesse", o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "ctx", t: "txt", l: "Contexte", ex: "p. ex. découverte à la pharmacie" },
    ] },
    { id: "pa", t: "Pression artérielle", ch: [
      { k: "ta", t: "ta", l: "Au bureau" },
      { k: "tb", t: "ta", l: "Hors bureau (moyenne)" },
      { k: "hb", t: "pil", l: "Mesure hors bureau", o: [["mapa", "MAPA, moyenne diurne"], ["auto", "Automesures, 7 jours"], ["non", "Pas encore faite"], ["imp", "Impossible"]] },
      { k: "rep", t: "pil", l: "TA standardisée à une 2e visite", types: "diag", si: s => s.hb === "imp", o: [["haut", "130/80 ou plus"], ["bas", "Sous 130/80"], ["non", "Pas encore faite"]] },
      { k: "urg", t: "multi", l: "Symptômes", seul: ["0"], o: [["0", "Aucun", "aucun symptôme d'urgence"], ["neuro", "Déficit neurologique focal"], ["conf", "Confusion soudaine"], ["dtx", "Douleur rétrosternale"], ["dysp", "Dyspnée soudaine"]] },
    ] },
    { id: "risque", t: "Risque et comorbidités", ch: [
      { k: "atcd", t: "multi", l: "Antécédents", seul: ["0"], o: [["0", "Aucun"], ["coro", "Maladie coronarienne"], ["ang", "Angine stable"], ["im", "Infarctus récent"], ["ic", "Insuffisance cardiaque"], ["avc", "AVC ou ICT"], ["map", "Maladie artérielle périphérique"], ["fa", "Fibrillation auriculaire"], ["aaa", "Anévrisme"], ["hvg", "Hypertrophie ventriculaire gauche", "HVG"], ["db", "Diabète"], ["irc", "Insuffisance rénale chronique", "IRC"]] },
      { k: "autr", t: "multi", l: "À considérer pour le choix", o: [["goutte", "Goutte"], ["qt", "Risque de QT long"], ["ste", "Sténose des artères rénales"], ["angio", "Angiœdème sous IECA ou ARA"], ["toux", "Toux sous IECA"], ["addi", "Maladie d'Addison"], ["hypo", "Risque élevé d'hypotension symptomatique"], ["frag", "Fragilité ou risque de chute"], ["hto", "Hypotension orthostatique"]] },
      { k: "frs", t: "nb", l: "Framingham à 10 ans", u: "%" },
      { k: "sec", t: "multi", l: "Indices d'HTA secondaire", seul: ["0"], o: [["0", "Aucun"], ["aggr", "Aggravation soudaine inexpliquée"], ["hk", "Hypokaliémie"], ["surr", "Nodule surrénalien"], ["souf", "Souffle abdominal"], ["ira", "Insuffisance rénale aiguë après un antihypertenseur"], ["sev", "HTA sévère ou maligne"], ["jeune", "HTA à un jeune âge"]] },
    ] },
    { id: "med", t: "Traitement", ch: [
      { k: "tx", t: "meds", l: "Antihypertenseurs actuels", types: "ajust suivi", liste: M, n: "Actuel" },
      { k: "obs", t: "q", l: "Observance", types: "ajust suivi", o: [["ok", "Bonne", "bonne"], ["non", "Irrégulière"]] },
      { k: "delai", t: "q", l: "Dernier changement", types: "ajust", o: [["ok", "3 semaines ou plus", "il y a 3 semaines ou plus"], ["tot", "Moins de 3 semaines", "il y a moins de 3 semaines"]] },
      { k: "six", t: "q", l: "Ajustement depuis plus de 6 mois", types: "ajust", o: [["non", "Non"], ["oui", "Oui"]] },
      { k: "c2", t: "q", l: "Cible atteinte aussi à la visite précédente", types: "suivi", o: [["oui", "Oui"], ["non", "Non"]] },
      { k: "eff", t: "multi", l: "Effets indésirables", types: "ajust suivi", seul: ["0"], o: [["0", "Aucun"], ["toux", "Toux"], ["ang", "Angiœdème"], ["oed", "Œdème des membres inférieurs"], ["etour", "Étourdissements ou hypotension"], ["hto", "Hypotension orthostatique symptomatique"], ["deshy", "Vomissements ou diarrhées importantes"], ["gyn", "Gynécomastie ou mastalgie"], ["sex", "Dysfonction sexuelle"], ["ceph", "Céphalées ou bouffées vasomotrices"]] },
      { k: "co", t: "multi", l: "Autres médicaments et substances", seul: ["0"], o: [["0", "Aucun de ceux-ci", ""], ["ains", "AINS ou coxib"], ["deco", "Décongestionnant"], ["coc", "Contraceptif combiné"], ["ad", "IMAO, tricyclique ou IRSN"], ["ap", "Antipsychotique"], ["stim", "Stimulant du TDAH"], ["cyclo", "Cyclosporine ou tacrolimus"], ["cort", "Corticostéroïde"], ["lith", "Lithium"], ["digo", "Digoxine"], ["k", "Potassium, substitut de sel, triméthoprime ou épargneur de potassium"], ["sac", "Sacubitril/valsartan"], ["sglt", "Inhibiteur du SGLT2"], ["cyp", "Inhibiteur du CYP3A4, pamplemousse"], ["herb", "Réglisse, ginseng, éphédra ou autre produit naturel"], ["drog", "Cocaïne, amphétamines, MDMA ou kétamine"], ["alc", "Alcool, 3 consommations ou plus par jour"]] },
    ] },
    { id: "labo", t: "Analyses", ch: [
      { k: "dfg", t: "nb", l: "DFGe", u: "ml/min/1,73 m²" },
      { k: "rac", t: "nb", l: "RAC urinaire", u: "mg/mmol" },
      { k: "kk", t: "nb", l: "Potassium", u: "mmol/L" },
      { k: "cr0", t: "nb", l: "Créatinine de base", u: "µmol/L", types: "ajust suivi" },
      { k: "cr1", t: "nb", l: "Créatinine actuelle", u: "µmol/L", types: "ajust suivi" },
      { k: "ions", t: "q", l: "Ions et créatinine, 10 à 14 jours après le dernier changement", types: "ajust", n: "Ions et créatinine de contrôle", o: [["ok", "Normaux"], ["kh", "Potassium élevé"], ["an", "Autre anomalie"], ["non", "Pas encore faits"]] },
      { k: "lab1", t: "q", l: "Ions et créatinine dans la dernière année", types: "suivi", o: [["ok", "Faits"], ["non", "À faire"]] },
      { k: "lab5", t: "q", l: "Bilan lipidique dans les 5 dernières années", types: "suivi", o: [["ok", "Fait"], ["non", "À faire"]] },
    ] },
  ];

  function calc(s, h) {
    const al = [], res = [], et = [], op = [], ec = [], su = [], a = s.atcd, u = s.autr, co = s.co, ajoute = (n, t, src) => al.push({ n, t, s: src });
    const st = s.tbs || s.tas, dt = s.tbs ? s.tbd : s.tad, tx = s.tx, cl = new Set(tx.flatMap(m => m.def.c)), dg = s.type === "diag";
    /* --- urgences et limites */
    const sy = [...s.urg].some(x => x !== "0"), sev = (s.tas > 180) || (s.tad > 110) || (s.tbs > 180) || (s.tbd > 110);
    if (sev && sy) { ajoute("stop", "Urgence hypertensive possible : diriger vers l'urgence immédiatement.", "pmn#1");
      et.push({ t: "Prochaine étape", choix: [{ k: "urg", l: "Transfert à l'urgence", d: "TA supérieure à 180/110 avec symptômes.", note: "Transfert à l'urgence : urgence hypertensive possible", s: "pmn#1" }] });
      return { alertes: al, resume: res, etapes: et, options: op, ecartes: ec, suivi: su, etat: "urgence", risque: "", hr: [], med: false, ok: false, st }; }
    if (sev) ajoute("att", "TA supérieure à 180/110 : rechercher une atteinte d'organe cible (déficit neurologique, confusion, douleur rétrosternale, dyspnée).", "pmn#1");
    if (s.gros === "oui") ajoute("stop", "Éviter ou cesser IECA, ARA et spironolactone. Ce guide ne s'applique ni à la grossesse, ni à l'allaitement, ni au projet de grossesse.", ["hc25#8", "pmn#9"]);
    if (s.dfg != null && s.dfg < 30) ajoute("att", "DFGe sous 30 : hors du protocole de l'INESSS. Spironolactone contre-indiquée.", ["pmn#1", "pmn#9"]);
    if (s.eff.has("ang")) ajoute("stop", "Angiœdème : cesser l'IECA ou l'ARA. La classe est ensuite contre-indiquée.", "pmn#5");
    if (cl.has(RA) && cl.has(IE)) ajoute("stop", "IECA et ARA ensemble : association contre-indiquée.", ["pmn#5", "hc25#9"]);
    if (co.has("sac") && cl.has(IE)) ajoute("stop", "Sacubitril et IECA : risque d'angiœdème. Laisser au moins 36 heures entre les deux.", "pmn#14");
    if (co.has("sac") && cl.has(RA)) ajoute("stop", "Sacubitril/valsartan contient déjà un ARA : ne pas l'associer à un autre ARA.", "ent#6");
    if (s.gros === "oui" && [IE, RA, SP].some(c => cl.has(c))) et.push({ t: "Prochaine étape", choix: [{ k: "grs", l: "Cesser l'IECA, l'ARA ou la spironolactone", d: "Grossesse, allaitement ou projet de grossesse.", s: ["hc25#8", "pmn#9"] }] });
    const cr = s.cr0 && s.cr1 ? Math.round((s.cr1 / s.cr0 - 1) * 100) : null;
    if (cr != null && cr > 30) ajoute("att", "Créatinine en hausse de " + cr + " % (plus de 30 %)" + (cl.has(IE) || cl.has(RA) ? " : revoir la dose ou interrompre l'IECA ou l'ARA, selon le cas." : " : à réévaluer avant tout ajustement."), ["pmn#5", "pmn#11"]);
    /* IECA, ARA (et diurétiques en déshydratation) : aucune hausse de dose tant que le problème n'est pas réglé. */
    const crh = cr != null && cr > 30, figeRA = crh || s.ions === "kh" || s.eff.has("ang") || s.eff.has("deshy") || (cl.has(RA) && cl.has(IE)) || (co.has("sac") && (cl.has(IE) || cl.has(RA)));
    const fige = m => (figeRA && (m.def.c.includes(IE) || m.def.c.includes(RA))) || ((crh || s.eff.has("deshy")) && (m.def.c.includes(TH) || m.def.c.includes(SP)));
    if (s.eff.has("gyn") && cl.has(SP)) ajoute("att", "Gynécomastie ou mastalgie : effet connu de la spironolactone.", ["hc25#9", "pmn#9"]);
    if (s.eff.has("sex") && (cl.has(TH) || cl.has(SP))) ajoute("info", "Dysfonction sexuelle : effet connu " + [cl.has(TH) && "des diurétiques thiazidiques", cl.has(SP) && "de la spironolactone"].filter(Boolean).join(" et ") + ".", [cl.has(TH) && "pmn#7", cl.has(SP) && "pmn#9"].filter(Boolean));
    if (s.eff.has("ceph") && [BC, IE, RA].some(c => cl.has(c))) ajoute("info", cl.has(BC) ? "Céphalées ou bouffées vasomotrices : effets connus des BCC." : "Céphalées : effet connu des IECA et des ARA.", cl.has(BC) ? "pmn#8" : "pmn#5");
    if (s.eff.has("deshy") && [RA, IE, TH, SP].some(c => cl.has(c))) ajoute("att", "Déshydratation : cesser temporairement IECA, ARA, diurétique et spironolactone.", ["pmn#5", "pmn#7", "pmn#9"]);
    if (s.ions === "kh") ajoute("att", "Potassium élevé : si combinaison avec l'amlodipine, augmenter seulement l'amlodipine. Hyperkaliémie persistante : envisager un avis spécialisé.", ["pmn#5", "pmn#9"]);
    if (co.has("lith") && (cl.has(IE) || cl.has(RA) || cl.has(TH))) ajoute("att", "Lithium : lithémie augmentée par l'IECA, l'ARA ou le thiazidique, risque de toxicité.", "pmn#14");

    /* --- risque */
    const irc = a.has("irc") || (s.dfg != null && s.dfg < 60) || (s.rac != null && s.rac >= 3), hr = [];
    if (["coro", "ang", "im"].some(k => a.has(k))) hr.push("maladie coronarienne"); if (a.has("ic")) hr.push("insuffisance cardiaque"); if (a.has("avc")) hr.push("maladie vasculaire cérébrale"); if (a.has("map")) hr.push("maladie artérielle périphérique");
    if (a.has("fa")) hr.push("fibrillation auriculaire"); if (a.has("aaa")) hr.push("anévrisme"); if (a.has("db")) hr.push("diabète"); if (irc) hr.push(a.has("irc") || s.dfg != null && s.dfg < 60 ? "maladie rénale chronique" : "albuminurie"); if (s.age != null && s.age >= 75) hr.push("75 ans ou plus"); if (s.frs != null && s.frs >= 20) hr.push("Framingham de 20 % ou plus");
    const risque = hr.length ? "eleve" : (s.frs != null && s.frs < 20) || (a.has("0") && s.frs != null) ? "bas" : "";
    /* --- diagnostic */
    const haut = (x, y) => (x != null && x >= 130) || (y != null && y >= 80); let etat = "";
    if (dg) {
      const bur = s.tas != null && haut(s.tas, s.tad), hors = s.tbs != null && haut(s.tbs, s.tbd);
      if (s.tbs != null) etat = hors ? (s.tas != null && !bur ? "masquee" : "hta") : bur ? "blouse" : "non";
      else if (s.tas != null) etat = !bur ? "non" : s.hb === "imp" ? (s.rep === "haut" ? "hta" : s.rep === "bas" ? "doute" : "repeter") : "confirmer";
      const D = { hta: ["HTA confirmée", "130/80 ou plus, " + (s.tbs != null ? "confirmée hors bureau." : "confirmée à une 2e visite, faute de mesure hors bureau.")], masquee: ["HTA masquée", "Normale au bureau, 130/80 ou plus hors bureau. Suivre avec les automesures."], blouse: ["HTA de la blouse blanche", "Hors bureau sous 130/80 : mesurer la TA chaque année ou à l'occasion."], non: ["Pas d'HTA à cette mesure", "Mesurer la TA chaque année ou à l'occasion. Mesurer hors bureau si une HTA masquée est soupçonnée."], confirmer: ["HTA à confirmer", "TA élevée au bureau : confirmer hors du bureau."], repeter: ["HTA à confirmer", "Mesure hors bureau impossible : refaire une mesure standardisée à une autre visite."], doute: ["HTA non confirmée", "Mesures au bureau discordantes : mesurer la TA chaque année ou à l'occasion."] }[etat];
      if (D) res.push({ t: "Diagnostic", v: D[0], d: D[1], s: etat === "masquee" ? ["hc25#11", "pmn#4"] : "hc25#11" });
      if (etat === "confirmer") et.push({ t: "Prochaine étape", choix: [
        { k: "mapa", l: "MAPA", d: "Mesures toutes les 20 à 30 minutes, jour et nuit. Retenir la moyenne diurne.", s: ["hc25#5", "hc25#11"], x: "hb" },
        { k: "auto", l: "Automesures pendant 7 jours", d: "Deux mesures matin et soir, avec un tensiomètre validé.", note: "Automesures de la TA matin et soir pendant 7 jours, tensiomètre validé", s: "hc25#5", x: "hb" }] });
      if (etat === "repeter") et.push({ t: "Prochaine étape", choix: [{ k: "rep", l: "Nouvelle mesure standardisée à une autre visite", d: "Repos de 1 à 5 minutes, 3 mesures à 1 minute d'intervalle, moyenne.", s: ["hc25#4", "hc25#5"] }] });
    }
    const hta = dg ? etat === "hta" || etat === "masquee" : true;
    /* --- risque et cible */
    if (hta && (st != null || !dg) && s.gros !== "oui") {
      if (risque) res.push({ t: "Risque cardiovasculaire", v: risque === "eleve" ? "Élevé" : "Non élevé", d: hr.length ? hr.join(", ").replace(/^./, c => c.toUpperCase()) + "." : "Framingham sous 20 % et aucune condition à risque élevé.", s: ["hc25#6"].concat(a.has("fa") || a.has("aaa") ? ["aide#1"] : []) });
      else if (dg) res.push({ t: "Risque cardiovasculaire", v: "À préciser", d: "Aucune condition à risque élevé cochée : calculer le score de Framingham.", s: "hc25#6" });
      const ex = ["frag", "hto"].some(k => u.has(k)) || s.eff.has("hto"); res.push({ t: "Cible", v: "TA systolique sous 130", d: ex ? "Fragilité, chute ou hypotension orthostatique : viser la systolique la plus basse raisonnablement possible, cas par cas." : "Aucune cible diastolique. Plus haute au besoin selon la tolérance, la fragilité et les objectifs de soins.", s: "hc25#7" });
    }
    if (hta && ["coro", "ang", "im"].some(k => a.has(k)) && dt != null && dt <= 60) ajoute("att", "Maladie coronarienne et diastolique de 60 ou moins : prudence en abaissant la systolique, surtout avec une HVG.", "hc20#12");
    if ([...s.sec].some(x => x !== "0") && hta) ajoute("att", "Indice d'HTA secondaire : envisager une référence en spécialité.", "hc25#12");
    const agg = [["ains", "AINS"], ["deco", "décongestionnant"], ["coc", "contraceptif combiné"], ["ad", "antidépresseur"], ["ap", "antipsychotique"], ["stim", "stimulant"], ["cyclo", "cyclosporine ou tacrolimus"], ["herb", "produit naturel"], ["drog", "drogue"]].filter(x => co.has(x[0])).map(x => x[1]);
    if (agg.length && hta) ajoute("info", "Peut modifier la TA : " + agg.join(", ") + ". Revoir l'indication.", "pmn#13");

    /* --- traitement */
    const med = hta && st != null && (st >= 140 || (dt != null && dt >= 90) || (st >= 130 && risque === "eleve")), ok = st != null && st < 130, exclu = s.gros === "oui" || (s.dfg != null && s.dfg < 30), choixSpiro = [];
    const mot = (d) => { const m = [];
      if (d.c.includes(IE) || d.c.includes(RA)) {
        if (u.has("angio") || s.eff.has("ang")) m.push({ n: "ci", t: "Antécédent d'angiœdème.", s: "pmn#5" });
        if (d.c.includes(IE) && co.has("sac")) m.push({ n: "ci", t: "Sacubitril/valsartan en cours.", s: "pmn#14" });
        if (d.c.includes(RA) && co.has("sac")) m.push({ n: "ci", t: "Sacubitril/valsartan en cours : contient déjà un ARA.", s: "ent#6" });
        if (d.c.includes(IE) && (u.has("toux") || s.eff.has("toux"))) m.push({ n: "prec", t: "Toux sous IECA : ARA si l'IECA n'est pas toléré.", s: "hc20#12" });
        if (u.has("ste")) m.push({ n: "prec", t: "Prudence si sténose bilatérale, ou unilatérale sur un rein unique.", s: "pmn#5" });
        if (s.ions === "kh") m.push({ n: "prec", t: "Potassium élevé : attention à l'hyperkaliémie.", s: "pmn#5" }); else if (co.has("k") || irc || a.has("ic") || a.has("db")) m.push({ n: "prec", t: "Surveiller le potassium.", s: "pmn#5" });
        if (co.has("ains")) m.push({ n: "prec", t: "AINS : effet diminué, créatinine augmentée.", s: "pmn#14" }); if (co.has("lith")) m.push({ n: "prec", t: "Lithium : risque de toxicité.", s: "pmn#14" }); }
      if (d.c.includes(TH)) {
        if (u.has("goutte")) m.push({ n: "prec", t: "Goutte : surveiller l'acide urique et les symptômes.", s: "pmn#7" }); if (u.has("qt")) m.push({ n: "prec", t: "Risque de QT long.", s: "pmn#7" });
        if (co.has("digo")) m.push({ n: "prec", t: "Digoxine : toxicité si trouble électrolytique.", s: "pmn#14" }); if (co.has("sglt")) m.push({ n: "prec", t: "Inhibiteur du SGLT2 : déshydratation, hypotension.", s: "pmn#14" }); if (co.has("cort")) m.push({ n: "prec", t: "Corticostéroïde : hypokaliémie.", s: "pmn#14" });
        if (co.has("lith") && !d.c.includes(IE) && !d.c.includes(RA)) m.push({ n: "prec", t: "Lithium : risque de toxicité.", s: "pmn#14" }); if (co.has("ains") && !d.c.includes(IE) && !d.c.includes(RA)) m.push({ n: "prec", t: "AINS : effet diminué, créatinine augmentée.", s: "pmn#14" });
        if (s.sec.has("hk")) m.push({ n: "prec", t: "Éviter l'hypokaliémie sous diurétique.", s: "hc20#12" }); }
      if (d.c.includes(BC)) { if (co.has("cyp")) m.push({ n: "prec", t: "Inhibiteur du CYP3A4 ou pamplemousse : effet augmenté.", s: ["pmn#8", "pmn#14"] }); if (d.v === "nif" && a.has("ic")) m.push({ n: "prec", t: "Prudence si FEVG sous 40 %.", s: "pmn#8" }); if (s.eff.has("oed")) m.push({ n: "prec", t: "Œdème sous BCC déjà rapporté.", s: "pmn#8" }); }
      if (a.has("avc") && d.c.includes(IE) && d.c.includes(TH)) m.push({ n: "ok", t: "IECA et diurétique : combinaison initiale après un AVC ou une ICT.", s: "hc20#12" });
      if (["coro", "ang"].some(k => a.has(k)) && d.c.includes(IE) && d.c.includes(BC)) m.push({ n: "ok", t: "IECA et BCC : préféré si maladie coronarienne à haut risque.", s: "hc20#12" });
      if (a.has("db") && d.c.length === 2 && d.c.includes(BC)) m.push({ n: "ok", t: "Diabète : BCC préféré au thiazidique avec un IECA ou un ARA.", s: "hc20#12" });
      if (d.nr) m.push({ n: "prec", t: "Non remboursé par le régime public.", s: "pmn#6" }); return m; };
    const carte = (v, o) => { const d = par[v], m = mot(d); if (m.some(x => x.n === "ci")) { ec.push({ t: d.l, m: m.filter(x => x.n === "ci") }); return null; } const mx = d.d[d.d.length - 1];
      return Object.assign({ k: v, t: d.l, sous: d.c.map(c => NOMC[c]).join(" et ").replace(/^./, c => c.toUpperCase()), doses: d.dep.map(x => /mg/.test(x) ? x : x + " mg DIE"), l: [["Maximum", mx]].concat(d.n ? [["Comprimé", d.n]] : []), m, x: "med" }, o, o && o.s ? { s: [].concat(o.s).filter(x => x !== "pmn#5").concat(pg(d)) } : null); };
    const cartes = (l, o) => l.map(v => carte(v, o)).filter(Boolean), li = f => M.filter(f).map(m => m.v);
    if (hta && !exclu && med && !tx.length) {
      op.push({ t: "1. Combinaison proposée par Hypertension Canada", d: "Deux classes d'emblée, à faible dose, en un seul comprimé.", cartes: cartes(["irb-h"], { s: "hc25#12" }) });
      op.push({ t: "Autres combinaisons acceptables", d: "Liste d'Hypertension Canada, sans ordre de préférence.", cartes: cartes(li(m => m.hc === 2), { s: ["hc25#13", "pmn#5"] }) });
      op.push({ t: "Combinaisons offertes au Québec, hors de cette liste", d: "Doses de départ de l'INESSS.", replie: true, cartes: cartes(li(m => m.c.length === 2 && !m.hc), { s: "pmn#5" }) });
      const seul = u.has("hypo") || u.has("frag") || u.has("hto"); [IE, RA, TH, BC].forEach(c => op.push({ t: "Un seul médicament : " + NOMC[c], d: (seul ? "Raisonnable ici" : "Raisonnable seulement") + " si le risque d'hypotension symptomatique est élevé.", replie: !seul, cartes: cartes(li(m => m.c.length === 1 && m.c[0] === c), { s: ["hc25#12", "pmn#5"] }) }));
    } else if (dg && hta && st != null && !med && !exclu) et.push({ t: "Traitement", d: st < 130 ? "Systolique sous 130 et diastolique de 80 à 89 : saines habitudes de vie. Les données sont limitées pour un médicament; décision partagée." : risque === "bas" ? "Systolique de 130 à 139 sans risque élevé : saines habitudes de vie seulement." : "Systolique de 130 à 139 : médicament seulement si le risque est élevé. Préciser le risque.", s: st < 130 ? "an2" : ["hc25#7", "hc25#12"] });

    /* --- ajustement */
    if (!dg && !tx.length && st != null) ajoute("info", "Inscrire les antihypertenseurs actuels pour voir la prochaine étape.");
    if (!dg && tx.length && st != null && !exclu) {
      const base = [IE, RA].some(c => cl.has(c)) || co.has("sac") ? 1 : 0, manque = [!base && "ra", !cl.has(TH) && TH, !cl.has(BC) && BC].filter(Boolean), trois = !manque.length;
      const n = new Set(tx.filter(m => m.def.d.length).flatMap(m => m.def.c.map(c => c === RA ? IE : c))).size, monte = tx.filter((m, i) => tx.findIndex(o => o.v === m.v) === i && double(m)), sansDose = tx.filter(m => m.def.d.length && !m.d), choix = [];
      /* Une liste par classe, dans l'ordre de l'algorithme d'Hypertension Canada 2025; avec un diabète, le BCC passe avant le diurétique (2020). */
      const ajoutGroupes = (t, d, replie) => ["ra"].concat(a.has("db") ? [BC, TH] : [TH, BC]).filter(c => manque.includes(c)).forEach(c => (c === "ra" ? [IE, RA] : [c]).forEach(k => op.push({ t: t + " : " + NOMC[k], d, replie, cartes: ajoutCartes([k]) })));
      const phrase = m => m.def.l + " " + m.d + " à " + double(m);
      if (!ok) {
        res.unshift({ t: "TA", v: "Cible non atteinte", d: "Systolique de " + st + (s.tbs ? " hors bureau." : " au bureau.") + " Décider sur une moyenne de plusieurs mesures.", s: "pmn#4" });
        const bl = []; if (s.delai === "tot") bl.push("Dernier changement il y a moins de 3 semaines : l'effet n'est pas encore maximal."); if (s.ions === "non" && [IE, RA, TH, SP].some(c => cl.has(c))) bl.push("Ions et créatinine requis avant tout ajustement."); if (s.obs === "non") bl.push("Observance irrégulière : à corriger d'abord."); if (sansDose.length) bl.push("Inscrire la dose : " + sansDose.map(m => m.def.l).join(", ") + ".");
        if (bl.length) et.push({ t: "Avant d'ajuster", d: bl.join(" "), s: "pmn#3", choix: [].concat(s.ions === "non" ? [{ k: "ions", l: "Ions et créatinine", note: "Ions et créatinine maintenant", s: "pmn#3" }] : [], s.obs === "non" ? [{ k: "obs", l: "Moyens d'observance", d: "Pilulier, alarmes, changement du moment de la prise.", note: "Observance : pilulier, alarme ou moment de prise à revoir", s: "pmn#10" }] : []) });
        const pasBcc = s.ions === "kh" || s.eff.has("oed"), et1 = [];
        if (crh && (cl.has(IE) || cl.has(RA))) et1.push({ k: "crr", l: "Revoir la dose de l'IECA ou de l'ARA, ou l'interrompre", d: "Créatinine en hausse de plus de 30 %. Vérifier déshydratation et AINS.", note: "Dose de l'IECA ou de l'ARA à revoir ou à interrompre (créatinine en hausse de " + cr + " %)", s: ["pmn#5", "pmn#11", "pmn#14"] });
        if (n <= 1 && (monte.length <= 1 || figeRA) && !cl.has(SP)) {
          ajoutGroupes("Ajouter une 2e classe", "En monothérapie, ajouter une classe avant de doubler la dose.", false);
          if (monte.length && !fige(monte[0])) et1.push({ k: "dbl", l: "Doubler la dose", d: phrase(monte[0]) + ". Après l'ajout d'une 2e classe, selon l'INESSS.", note: "Augmenter " + bas(phrase(monte[0])), s: pgs([monte[0]]) });
        } else if (monte.length) {
          const l = monte.filter(m => m.def.v !== "spi" && !fige(m));
          if (l.length && !pasBcc) et1.push({ k: "dbl", l: l.length > 1 || l[0].def.c.length > 1 ? "Doubler simultanément chaque composante" : "Doubler la dose", d: l.map(phrase).join(" ; ") + ".", note: "Augmenter " + l.map(m => bas(phrase(m))).join(" et "), s: pgs(l) });
          if (pasBcc) { const seul = s.ions === "kh" ? l.filter(m => m.def.v === "aml") : l.filter(m => !m.def.c.includes(BC)); seul.forEach(m => et1.push({ k: "dbl-" + m.v, l: "Augmenter seulement : " + bas(m.def.l), d: phrase(m) + ".", note: "Augmenter " + bas(phrase(m)), s: pgs([m]) }));
            if (!crh && !s.eff.has("ang") && !s.eff.has("deshy")) tx.filter(m => m.v === "tel-a" || m.v === "per-a").forEach(m => { const p = dec(m.d || "0/0"), mx = dec(par[m.v].d[par[m.v].d.length - 1]), q = s.ions === "kh" ? [p[0], Math.min(p[1] * 2, mx[1])] : [Math.min(p[0] * 2, mx[0]), p[1]]; if (m.d && q.join() !== p.join()) { const e = par[m.v].d.includes(fr(q) + " mg DIE"); et1.push({ k: "part-" + m.v, l: s.ions === "kh" ? "Augmenter seulement l'amlodipine" : "Augmenter seulement " + (m.v === "tel-a" ? "le telmisartan" : "le périndopril"), d: m.d + " à " + fr(q) + " mg DIE" + (e ? "." : " : pas de comprimé combiné à cette teneur, prescrire séparément."), note: m.def.l + " : augmenter à " + fr(q) + " mg DIE", s: "pmn#5" }); } }); }
          tx.filter(m => m.v === "spi" && double(m)).forEach(m => { if (s.ions !== "kh" && !fige(m)) et1.push({ k: "dbl-spi", l: "Doubler la spironolactone", d: phrase(m) + ".", note: "Augmenter " + bas(phrase(m)), s: "pmn#9" }); });
        }
        if (n >= 2 && manque.length) ajoutGroupes("Ajouter une 3e classe", monte.length ? "Quand les 2 premières sont à la dose maximale tolérée." : "Les 2 premières classes sont à leur maximum : c'est l'étape suivante.", monte.length > 0);
        if (trois && !cl.has(SP)) {
          const m = [], kh = s.kk != null && s.kk >= 4.6; if (kh || s.ions === "kh") m.push({ n: "ci", t: "Potassium de 4,6 mmol/L ou plus : ne pas débuter.", s: "pmn#9" }); if (u.has("addi")) m.push({ n: "ci", t: "Maladie d'Addison.", s: "pmn#9" });
          if (m.length) ec.push({ t: "Spironolactone", m }); else { const w = []; if (irc) w.push({ n: "prec", t: "IRC : hyperkaliémie plus fréquente.", s: "hc25#9" }); if (co.has("k")) w.push({ n: "prec", t: "Autre source de potassium.", s: "pmn#14" }); if (s.kk == null) w.push({ n: "prec", t: "Vérifier d'abord le potassium : sous 4,6 mmol/L pour débuter.", s: "pmn#9" }); w.push({ n: "ok", t: "Gynécomastie possible chez l'homme.", s: "hc25#9" });
            op.push({ t: "Ajouter la spironolactone", d: "Si la TA reste au-dessus de la cible avec 3 classes à la dose maximale tolérée. Mesurer d'abord l'aldostérone et la rénine.", replie: monte.length > 0, cartes: [{ k: "spi", t: "Spironolactone", sous: "Antagoniste des récepteurs de l'aldostérone", doses: ["12,5 mg DIE", "25 mg DIE"], l: [["Maximum", "50 mg DIE"], ["Contrôle", "Potassium 2 à 4 semaines après le début et chaque changement"]], m: w, s: ["hc25#9", "pmn#9"], x: "med" }] }); }
          et1.push({ k: "renine", l: "Aldostérone et rénine", d: "HTA résistante : dépister l'hyperaldostéronisme primaire, idéalement avant la spironolactone.", note: "Aldostérone et rénine", s: "hc25#9" });
        }
        if (trois && (!monte.length || s.six === "oui") || cl.has(SP) || s.six === "oui") et1.push({ k: "ref", l: "Référence en HTA", d: s.six === "oui" ? "Cible non atteinte après 6 mois d'ajustement." : "HTA résistante.", note: "Référence en spécialité pour l'HTA", s: ["hc25#12", "pmn#11"] });
        if (et1.length) et.push({ t: "Prochaine étape", choix: et1 });
      } else res.unshift({ t: "TA", v: "Cible atteinte", d: "Systolique de " + st + (s.tbs ? " hors bureau." : " au bureau."), s: "hc25#7" });
      const ef = []; if (s.eff.has("etour") || s.eff.has("hto")) ef.push({ k: "recul", l: "Revenir au palier précédent", d: "Hypotension ou intolérance après une augmentation.", s: "pmn#4" }); if (s.eff.has("toux") && cl.has(IE) && !cl.has(RA) && !co.has("sac") && !s.eff.has("ang") && !u.has("angio")) ef.push({ k: "ara", l: "Remplacer l'IECA par un ARA", d: "Toux sous IECA.", s: "hc20#12" }); if (s.eff.has("deshy")) ef.push({ k: "pause", l: "Cesser temporairement IECA, ARA, diurétique ou spironolactone", d: "Jusqu'à la fin de la déshydratation.", note: "Pause temporaire des antihypertenseurs à risque rénal (déshydratation)", s: "pmn#5" });
      const cs = [], ang = s.eff.has("ang");
      if (ang && (cl.has(IE) || cl.has(RA))) cs.push({ k: "cang", l: "Cesser l'IECA ou l'ARA", d: "Angiœdème : classe contre-indiquée par la suite.", note: "Cesser l'IECA ou l'ARA : angiœdème, classe contre-indiquée", s: "pmn#5" });
      else { if (co.has("sac") && cl.has(IE)) cs.push({ k: "csie", l: "Cesser l'IECA", d: "Sacubitril/valsartan en cours : au moins 36 heures entre les deux.", note: "Cesser l'IECA (sacubitril/valsartan en cours)", s: "pmn#14" }); if (co.has("sac") && cl.has(RA)) cs.push({ k: "csra", l: "Cesser l'autre ARA", d: "Le sacubitril/valsartan en contient déjà un.", note: "Cesser l'ARA ajouté au sacubitril/valsartan", s: "ent#6" });
        if (!co.has("sac") && cl.has(IE) && cl.has(RA)) cs.push({ k: "cie", l: "Cesser l'IECA", d: "Garder l'ARA seul.", s: ["pmn#5", "hc25#9"], x: "iera" }, { k: "cra", l: "Cesser l'ARA", d: "Garder l'IECA seul.", s: ["pmn#5", "hc25#9"], x: "iera" }); }
      if (cs.length) et.unshift({ t: "Médicament à cesser", choix: cs });
      if (ef.length) et.push({ t: "Effets indésirables", choix: ef });
    }
    function ajoutCartes(mq) { let l = []; if (mq.includes(BC)) l = l.concat(["aml", "fel", "nif"].map(v => carte(v, v === "aml" ? { s: ["hc25#12", "pmn#8"], sous: "BCC dihydropyridinique, proposé par Hypertension Canada", doses: ["5 mg DIE", "2,5 mg DIE"] } : { s: "pmn#8" }))); if (mq.includes(TH)) l = l.concat(["chl", "ind", "hct"].map(v => carte(v, v === "hct" ? { s: "pmn#7" } : { s: ["hc25#12", "pmn#7"], sous: "Diurétique de type thiazidique, à privilégier en comprimé distinct" }))); [IE, RA].filter(c => mq.includes(c)).forEach(c => { l = l.concat(li(m => m.c.length === 1 && m.c[0] === c).map(v => carte(v, { s: "pmn#5" }))); }); return l.filter(Boolean).map(c => Object.assign(c, { verbe: "Ajouter " })); }

    /* --- comorbidités : bêta-bloquant et particularités */
    if (hta && !exclu) {
      const p = []; if (a.has("ang") || a.has("im") || a.has("ic")) p.push(["Bêta-bloquant indiqué en plus du traitement de l'HTA (insuffisance cardiaque, angine ou après un infarctus).", "hc25#8"]); if (a.has("fa")) p.push(["Bêta-bloquant : indiqué s'il faut maîtriser la fréquence ou le rythme.", "hc25#8"]);
      if (a.has("coro") || a.has("ang")) p.push(["Maladie coronarienne : IECA ou ARA d'abord. Angine stable : bêta-bloquant ou BCC. Éviter la nifédipine à courte action.", "hc20#12"]); if (a.has("im")) p.push(["Infarctus récent : bêta-bloquant et IECA (ARA si l'IECA n'est pas toléré).", "hc20#12"]);
      if (a.has("ic")) p.push(["Insuffisance cardiaque : IECA (ou ARA) et bêta-bloquant d'abord; suivre la ligne directrice de l'insuffisance cardiaque.", "hc20#12"]); if (a.has("db")) p.push(["Diabète avec albuminurie, maladie rénale, maladie cardiovasculaire ou facteur de risque : IECA ou ARA d'abord, BCC ensuite.", "hc20#12"]);
      if (irc && !a.has("db")) p.push(["Maladie rénale avec protéinurie, sans diabète : IECA d'abord (ARA si non toléré), diurétique en ajout.", "hc20#12"]); if (a.has("avc")) p.push(["AVC ou ICT ancien : IECA et diurétique d'abord.", "hc20#12"]); if (a.has("hvg")) p.push(["HVG : ne pas utiliser l'hydralazine ni le minoxidil.", "hc20#12"]); if (a.has("map")) p.push(["Maladie artérielle périphérique sévère : éviter les bêta-bloquants.", "hc20#12"]);
      if (p.length) su.push({ t: "Selon les comorbidités", l: p });
    }
    /* --- bilan, habitudes de vie, RV */
    if (hta && (st != null || !dg)) {
      const b = []; if (dg) b.push({ k: "bilan", l: "Bilan initial", d: "Sodium, potassium, créatinine; analyse d'urine et RAC; HbA1c ou glycémie à jeun; bilan lipidique; ECG.", note: "Bilan initial : ions, créatinine (DFGe), analyse d'urine, RAC, HbA1c ou glycémie à jeun, bilan lipidique, ECG", s: "an1#1" });
      if (!exclu && med && dg) b.push({ k: "k0", l: "Ions et créatinine avant de commencer", d: "Résultats de 3 mois ou moins acceptés.", s: "pmn#3" }); if (!exclu && (med && dg || s.type === "ajust")) b.push({ k: "k14", l: "Ions et créatinine dans 10 à 14 jours", d: "Après le début ou l'augmentation d'un IECA, d'un ARA, d'un diurétique ou de la spironolactone.", note: "Ions et créatinine dans 10 à 14 jours", s: "pmn#3" });
      if (s.lab1 === "non") b.push({ k: "an", l: "Ions et créatinine, contrôle annuel", s: "pmn#3" }); if (s.lab5 === "non") b.push({ k: "lip", l: "Bilan lipidique", d: "Tous les 5 ans.", s: "pmn#3" }); if (s.type === "suivi" && !a.has("db")) b.push({ k: "glyc", l: "Glycémie à jeun ou HbA1c", d: "Selon FINDRISC (15 à 20 : aux 5 ans; plus de 20 : chaque année) ou CANRISK (33 à 42 : aux 5 ans; plus de 42 : chaque année).", s: "pmn#3" });
      if (b.length) et.push({ t: "Analyses", fin: 1, choix: b });
      if (!exclu && s.age != null && s.age <= 55 && (cl.has(IE) || cl.has(RA) || med)) et.push({ t: "Enseignement", fin: 1, choix: [{ k: "tera", l: "Risque pour le fœtus des IECA et des ARA", d: "À expliquer à toute personne en âge de procréer avant de choisir. Les cesser en cas de grossesse ou de projet de grossesse.", note: "Risque tératogène des IECA et des ARA expliqué", s: "hc25#8" }] });
      et.push({ t: "Habitudes de vie", fin: 1, replie: 1, choix: [
        { k: "sel", l: "Moins de sel", d: "Moins de 2 g de sodium par jour; surtout les aliments transformés.", note: "Sodium sous 2 g par jour, moins d'aliments transformés", s: "hc25#6" }, { k: "pota", l: "Plus de fruits et de légumes", d: irc || co.has("k") || cl.has(RA) || cl.has(IE) || cl.has(SP) ? "Riche en potassium : surveiller le potassium (maladie rénale, IECA, ARA ou spironolactone)." : "Alimentation riche en potassium.", note: "Plus de fruits et de légumes", s: "hc25#6" },
        { k: "act", l: "Activité physique", d: "150 à 300 minutes d'activité aérobique modérée par semaine.", note: "Activité aérobique modérée, 150 à 300 minutes par semaine", s: "hc25#6" }, { k: "pds", l: "Perte de poids", d: "Si obésité.", note: "Perte de poids", s: "hc25#6" }, { k: "alc", l: "Moins d'alcool", d: "Baisse de la TA surtout à partir de 3 consommations par jour.", note: "Réduire l'alcool", s: "hc25#6" }, { k: "tab", l: "Arrêt tabagique", s: "hc25#6" }, { k: "som", l: "Sommeil de 7 à 9 heures", d: "Penser à l'apnée du sommeil (STOP-Bang).", note: "Sommeil de 7 à 9 heures; apnée à évaluer au besoin", s: ["pmn#2", "aide#1"] }] });
      const rv = []; if (dg && !med && st != null && st < 140) rv.push({ k: "rv36", l: "RV dans 3 à 6 mois", d: "Habitudes de vie seules : réévaluer la TA et le risque, puis aux 6 à 12 mois.", s: ["hc25#7", "hc25#12"], x: "rv" });
      else if (s.gros === "oui") { /* hors du guide : aucun intervalle proposé */ } else if (st != null && !ok) rv.push({ k: "rv34", l: "RV dans 3 à 4 semaines", d: "INESSS : jusqu'à la cible, à atteindre en 3 à 6 mois.", s: "pmn#11", x: "rv" }, { k: "rv13", l: "RV dans 1 à 3 mois", d: "Hypertension Canada : jusqu'à la cible.", s: "hc25#12", x: "rv" });
      else if (ok) rv.push({ k: "rv612", l: "RV dans 6 à 12 mois", d: "Quand la cible est atteinte à 2 suivis consécutifs.", s: ["hc25#12", "pmn#11"], x: "rv" }, ...(s.c2 !== "oui" ? [{ k: "rv34", l: "RV dans 3 à 4 semaines", d: "Confirmer la cible à un 2e suivi.", s: "pmn#11", x: "rv" }] : []));
      if (rv.length) et.push({ t: "Prochain rendez-vous", fin: 1, choix: rv });
      if ([...s.sec].some(x => x !== "0")) et.push({ t: "Référence", fin: 1, choix: [{ k: "ref2", l: "Référence en spécialité", d: "HTA secondaire à éliminer.", note: "Référence en spécialité : HTA secondaire à éliminer", s: "hc25#12" }] });
    }
    if (!dg && !st && tx.length) ajoute("info", "Inscrivez la TA pour voir la prochaine étape.");
    return { alertes: al, resume: res, etapes: et, options: op, ecartes: [...new Map(ec.map(x => [x.t, x])).values()], suivi: su, etat, risque, hr, med, ok, st };
  }
  const bas = t => t.charAt(0).toLowerCase() + t.slice(1);
  function note(s, r) {
    const l = [], D = { hta: "HTA confirmée", masquee: "HTA masquée", blouse: "HTA de la blouse blanche", non: "TA normale", confirmer: "TA élevée au bureau, à confirmer hors bureau", urgence: "TA très élevée avec symptômes", repeter: "TA élevée au bureau, à confirmer à une 2e visite", doute: "HTA non confirmée" };
    if (s.type === "diag") { if (D[r.etat]) l.push(D[r.etat]); } else if (r.st != null) l.push(s.gros === "oui" || r.etat === "urgence" ? "HTA" : r.ok ? "HTA, cible atteinte" : "HTA, cible non atteinte");
    if (r.resume.some(x => x.t === "Risque cardiovasculaire")) { if (r.risque === "eleve") l.push("Risque cardiovasculaire élevé : " + r.hr.join(", ")); else if (r.risque) l.push("Risque cardiovasculaire non élevé"); }
    if (r.resume.some(x => x.t === "Cible")) { l.push("Cible : " + (r.resume.find(x => x.t === "Cible").d.startsWith("Fragilité") ? "TA systolique la plus basse raisonnablement possible" : "TA systolique sous 130")); }
    r.alertes.filter(a => a.n === "stop").forEach(a => l.push(a.t)); return { impression: l };
  }
  const C = { nom: "HTA", src: SRC, types: [["diag", "Diagnostic"], ["ajust", "Ajustement"], ["suivi", "Suivi"]], groupes: G, calc, note, attente: "Inscrivez d'abord la TA." };
  if (typeof window !== "undefined" && window.VISITE) window.VISITE(window.NIVEAU2 ? window.NIVEAU2(C, window.NIVEAU2_D) : C); if (typeof module !== "undefined") module.exports = Object.assign(C, { M, double, NOMS: M.map(m => m.l) });
})();
