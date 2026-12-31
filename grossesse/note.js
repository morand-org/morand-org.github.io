/* Grossesse : lecture d'une note collée, par règles et dans le navigateur (visite/lecture.js), et effet des médicaments en grossesse, chacun avec sa source.
   Ce qui n'est pas écrit reste vide. */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports, LX = N ? require("../visite/lecture.js") : r.LECTURE, MED = N ? require("../visite/medicaments.js") : r.MEDIC, net = LX.net;
  const PM = (nom, n, p) => ["Santé Canada, monographie : " + nom, "https://pdf.hres.ca/dpd_pm/" + n + ".PDF#page=" + p];
  /* m : médicaments ; cl : classes ; de, a : semaines ; n : à éviter (1) ou information (0) ; s : clé de donnees.js ou monographie */
  const REGLES = [
    { cl: ["ieca", "ara", "arni"], n: 1, t: "Cesser dès que la grossesse est connue : atteinte rénale et retard de croissance du fœtus.", s: ["dc2018", "hc2020"], p: "cesser" },
    { cl: ["statine"], n: 1, t: "Cesser : non recommandée en grossesse.", s: ["dc2018", PM("Crestor", "00085771", 11)], p: "cesser" },
    { m: ["fenofibrate"], n: 1, t: "Cesser : fibrate non recommandé en grossesse.", s: ["dc2018"], p: "cesser" },
    { m: ["labetalol", "nifedipine", "metoprolol", "propranolol"], n: 0, t: "HTA : option de 1re ligne en grossesse.", s: ["hc2020"] },
    { m: ["clonidine", "hydralazine", "hydrochlorothiazide", "chlorthalidone", "indapamide"], n: 0, t: "HTA : option de 2e ligne en grossesse.", s: ["hc2020"] },
    { m: ["metformine", "glyburide"], n: 0, t: "Diabète de type 2 : poursuivre jusqu'au début de l'insuline.", s: ["dc2018"] },
    { m: ["empagliflozine"], n: 1, t: "Ne pas utiliser en grossesse : cesser.", s: [PM("Jardiance", "00081256", 13)], p: "cesser" },
    { m: ["semaglutide"], n: 1, t: "Ne pas utiliser en grossesse : cesser.", s: [PM("Ozempic", "00085314", 13)], p: "cesser" },
    { m: ["sitagliptine"], n: 1, t: "Non recommandée en grossesse.", s: [PM("Januvia", "00074500", 9)], p: "revoir" },
    { m: ["levothyroxine"], a: 19.86, n: 0, t: "Dès la grossesse confirmée : 2 doses de plus par semaine ; TSH aux 4 sem jusqu'à environ 20 sem.", s: ["ata2026", "pabp_thy"], p: "augmenter de 2 doses par semaine, TSH aux 4 sem" },
    { m: ["levothyroxine"], de: 19.87, n: 0, t: "Poursuivre ; TSH à 24-28 sem, viser l'intervalle de référence.", s: ["ata2026", "pabp_thy"], p: "poursuivre, TSH à 24-28 sem" },
    { cl: ["ains"], a: 19.99, n: 1, t: "Prudence avant 20 sem ; à éviter dès 20 sem.", s: [PM("ibuprofène", "00083640", 14), "hc_ains"], p: "éviter dès 20 sem" },
    { cl: ["ains"], de: 20, n: 1, t: "À éviter dès 20 sem ; 3e trimestre : fermeture prématurée du canal artériel.", s: ["hc_ains", PM("ibuprofène", "00083640", 14)], p: "cesser" },
    { cl: ["asa"], n: 0, t: "Faible dose : non visée par la mise en garde sur les AINS dès 20 sem.", s: ["hc_ains"] },
    { cl: ["isrs", "irsn", "mirtazapine", "vortioxetine"], n: 0, t: "Efficace : le poursuivre plutôt que de le cesser brusquement ; décision partagée.", s: ["gecssp_dep"], p: "poursuivre, décision partagée" },
    { m: ["bupropion"], n: 1, t: "Déconseillé pour cesser de fumer en grossesse. Pour une dépression : décision partagée, sans arrêt brusque.", s: ["gbppc_tab", "gecssp_dep"], p: "revoir l'indication" },
    { cl: ["varenicline"], n: 1, t: "Déconseillée en grossesse et en allaitement.", s: ["gbppc_tab"], p: "cesser" },
    { cl: ["nicotine"], n: 0, t: "Accompagnement d'abord ; s'il ne suffit pas, TRN à courte action (gomme, pastille).", s: ["gbppc_tab", "inesss_tab"] },
    { m: ["methotrexate"], n: 1, t: "Contre-indiqué en grossesse (psoriasis, polyarthrite rhumatoïde).", s: [PM("méthotrexate", "00082063", 15)], p: "cesser" },
    { m: ["acidevalproique"], n: 1, t: "Contre-indiqué pour un trouble bipolaire ; en épilepsie, seulement s'il n'y a pas d'autre option convenable.", s: [PM("Epival", "00084579", 6)], p: "avis spécialisé pour une autre option" },
    { m: ["topiramate"], n: 1, t: "Peut nuire au fœtus (fentes orales). Épilepsie : ne pas cesser d'un coup.", s: [PM("Topamax", "00081153", 19)], p: "revoir l'indication" },
    { m: ["carbamazepine"], n: 1, t: "Augmente le risque de malformations, dont le spina-bifida. Épilepsie : ne pas interrompre un traitement efficace.", s: [PM("Tegretol", "00085662", 19)], p: "avis spécialisé" },
    { m: ["phenytoine"], n: 1, t: "Risque accru de malformations : seulement si le bienfait dépasse le risque.", s: [PM("Dilantin", "00086493", 13)], p: "avis spécialisé" },
    { m: ["isotretinoine"], n: 1, t: "Contre-indiquée, tératogène : cesser immédiatement.", s: [PM("Accutane", "00081681", 5)], p: "cesser" },
    { m: ["warfarine"], n: 1, t: "Contre-indiquée : embryopathie et hémorragie fœtale.", s: [PM("warfarine", "00084195", 17)], p: "changer d'anticoagulant" },
    { m: ["doxycycline"], n: 1, t: "Ne pas donner en grossesse, sauf si le bienfait dépasse le risque.", s: [PM("Doxycin", "00086395", 9)], p: "changer d'antibiotique" },
    { m: ["lithium"], n: 1, t: "À éviter s'il peut être remplacé ; si possible, le retirer au moins au 1er trimestre. Poursuivi : suivre la lithiémie de près.", s: [PM("Lithane", "00067512", 11)], p: "avis en psychiatrie" },
    { m: ["fluconazole"], n: 1, t: "À éviter, sauf infection fongique grave.", s: [PM("Diflucan", "00085459", 12)], p: "cesser" },
    { m: ["mycophenolate"], n: 1, t: "Contre-indiqué, tératogène.", s: [PM("CellCept", "00083512", 14)], p: "avis spécialisé" },
    { m: ["finasteride"], n: 1, t: "Contre-indiqué : anomalies génitales du fœtus masculin.", s: [PM("Proscar", "00073712", 8)], p: "cesser" }
  ];
  const vise = (g, id) => { const d = MED.P[id]; return (g.m || []).includes(id) || (g.cl || []).some(c => d.cl.includes(c)); };
  const effets = (id, sem) => REGLES.filter(g => vise(g, id) && (sem == null || (g.de == null || sem >= g.de) && (g.a == null || sem <= g.a)));
  /* cases du profil que le médicament coche (libellés du profil : « ou antidépresseur », « méthotrexate, anticonvulsivant, sulfasalazine », etc.) */
  const cases = id => { const d = MED.P[id]; if (!d) return []; const a = c => d.cl.includes(c); return [].concat(id === "levothyroxine" ? "hypothyroidie" : [], ["isrs", "irsn", "atc", "bupropion", "mirtazapine", "vortioxetine"].some(a) ? "humeur_atcd" : [], a("nicotine") || a("varenicline") ? "tabac" : [], ["methotrexate", "sulfasalazine", "acidevalproique", "topiramate", "carbamazepine", "phenytoine", "phenobarbital"].includes(id) ? "atn" : []); };

  /* questions : [réponse, termes] ; « ! » : c'est la négation qui donne cette réponse */
  const QU = {
    mf: [["pas", "(mf|mouvements (foetaux|du bebe)) (pas encore|non) percus?|ne sent pas encore (le bebe|bouger)"], ["bas", "(mf|mouvements (foetaux|du bebe)) (diminues?|moins|en baisse|reduits?)|(diminution|baisse) des (mf|mouvements)|bouge moins"], ["ok", "bbbb|bon mf|(mf|mouvements (foetaux|du bebe))( :)? ?(bons?|presents?|normaux|n|\\+|ok|sp|percus)|bebe bouge( bien)?|bouge bien"]],
    pl: [["non", "!pl|rpm|pertes? (de liquide|liquidiennes?)|(ecoulement|perte) (de )?liquide"], ["oui", "pl|pertes? (de liquide|liquidiennes?)|(ecoulement|perte) (de )?liquide|rupture des membranes"]],
    ps: [["non", "!ps|saignements?|pertes? (de sang|sanguines?)|metrorragies?|spotting"], ["oui", "ps|saignements?|pertes? (de sang|sanguines?)|metrorragies?|spotting"]],
    cu: [["non", "!cu|contractions?( uterines?)?"], ["oui", "cu|contractions?( uterines?)?"]],
    novo: [["non", "(novo|nausees?|vomissements?)( et vomissements?)? (resolue?s?|disparue?s?|cessee?s?|terminee?s?)"], ["non", "!novo|nausees?|vomissements?|n\\/v"], ["fort", "(novo|nausees?|vomissements?)[^.;,]{0,24}(importante?s?|severes?|incoercibles?|perte de poids|deshydrat\\w*)|hyperemese"], ["leg", "novo|nausees?|vomissements?|n\\/v"]],
    pe: [["non", "!cephalees?|troubles? visuels?|phosphenes?|scotomes?|douleurs? epigastriques?|barre epigastrique|(sx|symptomes?) (de )?(pe|preeclampsie|hta)|oedeme soudain"], ["oui", "troubles? visuels?|phosphenes?|scotomes?|douleurs? epigastriques?|barre epigastrique|oedeme soudain|cephalees? (severes?|intenses?|persistantes?)"]],
    dlr: [["non", "!(dlr|douleurs?) (abdo\\w*|pelvien\\w*)|crampes( abdominales)?"], ["oui", "(dlr|douleurs?) (abdo\\w*|pelvien\\w*)|crampes abdominales"]],
    uri: [["non", "!(sx|symptomes?) (urinaires?|mictionnels?)|brulures? mictionnelles?|dysurie|pollakiurie|sbau"], ["oui", "(sx|symptomes?) urinaires?|brulures? mictionnelles?|dysurie|pollakiurie|sbau"]],
    prurit: [["non", "!prurit(?! vulv)|demangeaisons?"], ["oui", "prurit(?! vulv)|demangeaisons?"]],
    fievre: [["non", "!fievre|febrile"], ["non", "afebrile"], ["oui", "fievre|febrile"]],
    vag: [["non", "!leucorrhees?( anormales?)?|pertes? vaginales?( anormales?)?|prurit vulvaire"], ["oui", "leucorrhees? (anormales?|malodorantes?|blanches?|verdatres?)|pertes? vaginales? (anormales?|malodorantes?)|prurit vulvaire"]],
    humeur: [["pb", "humeur (triste|basse|depressive|labile)|triste(sse)?|anxieuse|anxiete (importante|augmentee|en hausse)|pleure (souvent|beaucoup)|idees? (suicidaires?|noires?)"], ["ok", "humeur (bonne|stable|ok|n|normale|euthymique|sp)|bon moral|moral bon|euthymique|bonne humeur"], ["ok", "!(humeur triste|tristesse|anxiete|idees? (suicidaires?|noires?))"]],
    pp_saign: [["oui", "saignements? (abondants?|importants?|malodorants?)|lochies (abondantes?|malodorantes?)"], ["non", "lochies (n|normales?|minimes?|legeres?|terminees?)|!saignements?"]],
    pp_allait_q: [["na", "n'allaite pas|allaitement cesse|formule seulement|preparation(s)? commerciale(s)? seulement"], ["pb", "(difficultes?|douleurs?) (d'allaitement|a l'allaitement|a allaiter)|crevasses|mastite|allaitement difficile"], ["ok", "allaitement (exclusif|va bien|ok|bien|mixte)|allaite( bien| exclusivement)?"]]
  };
  const INC = { fer: "carence en fer|anemie( ferriprive)?|ferritine (basse|abaissee)", reflux: "rgo|reflux|pyrosis|brulures? d'estomac", constip: "constipation|constipee", hemorr: "hemorroides?", crampes: "crampes? (aux |des )?(jambes|mollets|mi)", dos: "lombalgies?|(mal|douleur) (de|au) dos|douleurs? ligamentaires?", cephalee: "cephalees?|maux de tete" };
  const EXPO = { x_varicelle: "contact[^.;,]{0,20}varicelle", x_parvo: "contact[^.;,]{0,20}(parvo\\w*|5e maladie|cinquieme maladie)", x_rubeole: "contact[^.;,]{0,20}rubeole" };
  const CAS = { rh_neg: "rh ?(d )?(-|neg\\w*)|(a|b|ab|o) ?(-|neg\\w*)(?= |$|,|\\.)", multiple: "gemellaire|jumeaux|jumelles", fiv: "fiv|fecondation in vitro", atcd_dg: "(atcd|antecedents?) (de )?(dg|diabete gestationnel)|dg (lors|a la|en) [^.;,]{0,20}(grossesse|\\d{4})", atcd_pe: "(atcd|antecedents?) (de )?(pe|preeclampsie)|preeclampsie (lors|a la|en) [^.;,]{0,20}(grossesse|\\d{4})", cesar: "cesariennes?|atcd c\\/?s", atcd_t21: "(atcd|grossesse anterieure)[^.;,]{0,20}(trisomie|t21)", atcd_obst: "rciu|decollement placentaire|mfiu|mort foetale|grossesse ectopique|geu|hellp|accouchement (premature|preterme)", hta_chr: "hta( chronique)?", db_pre: "db ?[12]|diabete (de )?type [12]|dt[12]", nephro_ai: "nephropathie|lupus|led|sapl|syndrome des antiphospholipides|irc", hypothyroidie: "hypothyroidie", dg_autres: "prediabete|sopk|acanthosis", maladie: "epilep\\w*|mii|crohn|colite ulcereuse|rcuh|chirurgie bariatrique|bypass gastrique|sleeve|cardiopathie|vih|hepatite [bc]|polyarthrite|pr\\b|trouble bipolaire|mab|schizophrenie", humeur_atcd: "depression|tdm|tag|trouble (anxieux|panique)|anxiete", tabac: "(fume|tabac|tabagisme|cigarettes?|vapo\\w*)( actif| active)?", substances: "(cannabis|alcool|roh|cocaine|drogues?)( [^.;,]{0,14}(die|quotidien\\w*|par (jour|semaine)|regulier\\w*))?", itss: "nouveau partenaire|plusieurs partenaires|(atcd|antecedents?) (d')?(itss|chlamydia|gonorrhee|syphilis)", enfants: "(garderie|educatrice|cpe|enseignante au primaire)" };
  const CASPP = { pp_dg: "dg|diabete gestationnel", pp_hta: "hta gestationnelle|preeclampsie|pe\\b", pp_chol: "cholestase", pp_cesar: "cesarienne|c\\/s", pp_rub: "non immune? [^.;,]{0,10}rubeole|rubeole (neg\\w*|non immune?)", pp_var: "non immune? [^.;,]{0,24}varicelle|varicelle (neg\\w*|non immune?)", pp_thyro: "hypothyroidie", pp_allait: "allaite( bien| exclusivement)?|allaitement (exclusif|mixte|va bien|ok)" };
  const MOIS = ["janv", "fev", "mars", "avr", "mai", "juin", "juil", "aout", "sept", "oct", "nov", "dec"];
  function date(t, re) { let m = t.match(new RegExp("(?:^|[^a-z])(?:" + re + ")[^\\d\\n.;]{0,12}(20\\d{2})-(\\d{1,2})-(\\d{1,2})")); const z = x => String(x).padStart(2, "0"); if (m) return [m[1] + "-" + z(m[2]) + "-" + z(m[3]), m[0]]; m = t.match(new RegExp("(?:^|[^a-z])(?:" + re + ")[^\\d\\n.;]{0,12}(\\d{1,2})(?:er)? (janv|fev|mars|avr|mai|juin|juil|aout|sept|oct|nov|dec)[a-z.]* (20\\d{2})")); return m ? [m[3] + "-" + z(MOIS.indexOf(m[2]) + 1) + "-" + z(m[1]), m[0]] : null; }

  function lire(note0) {
    let ctx = null; const o = LX.lire(note0, { groupes: [{ ch: [["age"], ["poids"], ["imc"]].map(([k]) => ({ k, t: "nb", l: k })).concat({ k: "ta", t: "ta", l: "TA" }) }], apresLecture: (_, c) => { ctx = c; } });
    const T = ctx.texte, ex = {}, n = x => parseFloat(String(x).replace(",", ".")), out = { texte: o.texte, ex, avis: [], q: {}, c: [], det: {}, inc: [], exp: [], nb: {}, rx: [], mode: "", type: "", pres: "" }, pris = (k, x) => { ex[k] = x || ""; }, a = (re, sec, hors) => ctx.cherche(re, sec, hors), HMA = "id rc hma hdv att";
    /* âge gestationnel */
    const pp = /post-?partum|post ?natal|(visite|suivi|controle) (pp|6 sem\w*)(?![a-z])|accouche(e|ment) (il y a|le |par |vaginal)|a accouche/.test(T) && !/post-?partum anterieur/.test(T);
    let m = T.match(/(?:^|[^\d,.])(\d{1,2})\s?(?:\+|sem\w*\s?(?:et|\+)?\s?|sa\s?\+?\s?|\s)([0-6])(?:\s?\/\s?7|\s?j(?:ours?)?(?![a-z]))\s?(?:sem\w*|sa)?/) || T.match(/(?:^|[^\d,.])(\d{1,2})\s?\+\s?([0-6])(?![\d.,\/])/); if (m && !(+m[1] >= 2 && +m[1] <= 43)) m = null;
    const m2 = m ? null : T.match(/(?:enceinte (?:de )?|grossesse (?:de |a )?|suivi (?:de grossesse )?(?:a |de )?|ag ?:? ?|g\d+ ?[pt]\d+[^.;\n]{0,14}? |visite (?:de |a )?)(\d{1,2}) ?(?:sem(?:aines?)?|sa)(?![a-z])/) || T.match(/(?:^|[^\d,.\-])(\d{1,2}) ?(?:sem(?:aines?)?|sa) (?:de grossesse|d'amenorrhee|enceinte)/);
    if (!pp) { const dpa = date(T, "dpa"), ddm = date(T, "ddm"); if (m) { out.mode = "ag"; out.nb.sem = +m[1]; out.nb.jours = +m[2]; pris("ag", m[0].trim()); } else if (m2 && +m2[1] >= 2 && +m2[1] <= 43) { out.mode = "ag"; out.nb.sem = +m2[1]; pris("ag", m2[0].trim()); } else if (dpa) { out.mode = "dpa"; out.dpa = dpa[0]; pris("ag", dpa[1].trim()); } else if (ddm) { out.mode = "ddm"; out.ddm = ddm[0]; pris("ag", ddm[1].trim()); } }
    out.type = pp ? "pp" : /(1re|premiere|1ere) visite|debut de (suivi|grossesse)|prise en charge/.test(T) ? "init" : /suivi/.test(T) ? "suivi" : ""; if (out.type) pris("type", "");
    if (o.v.age != null) { out.nb.age = Math.floor(n(o.v.age)); pris("age", o.ex.age); }
    if (o.v.imc != null) { out.nb.imc = n(o.v.imc); pris("imc", o.ex.imc); } if (o.v.poids != null) { out.nb.poids = n(o.v.poids); pris("poids", o.ex.poids); } if (o.v.tas) { out.nb.tas = n(o.v.tas); out.nb.tad = n(o.v.tad); pris("ta", o.ex.ta); }
    let g = T.match(/(?:^|[^a-z0-9])g ?(\d{1,2}) ?t ?(\d{1,2}) ?p ?(\d{1,2}) ?a ?(\d{1,2})/); if (g) { out.nb.g = +g[1]; out.nb.p = +g[2] + +g[3]; out.nb.a = +g[4]; } else { g = T.match(/(?:^|[^a-z0-9])g ?(\d{1,2}) ?,? ?p ?(\d{1,2})(?: ?,? ?a ?(\d{1,2}))?/); if (g) { out.nb.g = +g[1]; out.nb.p = +g[2]; if (g[3] != null) out.nb.a = +g[3]; } } if (g) pris("gpa", g[0].trim());
    const mh = T.match(/(?:^|[^a-z])hu ?:? ?(\d{2}(?:[.,]\d)?)(?: ?cm)?/), mb = T.match(/(?:bcf|coeur foetal|fcf)[^\d\n.;]{0,16}(\d{2,3})/); if (!pp) { if (mh) { out.nb.hu = Math.round(n(mh[1])); pris("hu", mh[0].trim()); } if (mb) { out.nb.bcf = +mb[1]; pris("bcf", mb[0]); }
      if (a("(presentation )?(siege|transverse|non cephalique)|presentation (du |de )?siege", "ep hma bilan").pos.length) { out.pres = "non"; pris("pres", "siège"); } else if (a("cephalique|tete en bas", "ep hma bilan").pos.length) { out.pres = "ceph"; pris("pres", "céphalique"); } }

    /* médicaments */
    o.meds.forEach(x => { if (x.fini) return; out.rx.push({ id: x.id, dose: x.dose || "" }); cases(x.id).forEach(k => { const c = pp ? k === "hypothyroidie" ? "pp_thyro" : "" : k; if (c && !out.c.includes(c)) { out.c.push(c); if (c === "atn") out.det.atn_niv = "moyen"; pris("c|" + c, x.ex); } }); });
    const nomme = (...c) => out.rx.some(x => c.some(k => MED.P[x.id].cl.includes(k)));

    /* questions de la visite */
    Object.keys(QU).forEach(k => { if (/^pp_/.test(k) !== pp && k !== "humeur") return; for (const [v, re] of QU[k]) { const neg = re[0] === "!", q = a(neg ? re.slice(1) : re, HMA), l = neg ? q.neg : q.pos; if (l.length) { out.q[k] = v; pris("q|" + k, l[0]); return; } } });
    if (!pp) { Object.keys(INC).forEach(k => { const q = a(INC[k], k === "fer" ? HMA + " bilan atcd" : HMA); if (q.pos.length && !(k === "cephalee" && out.q.pe === "oui")) { out.inc.push(k); pris("inc|" + k, q.pos[0]); } }); Object.keys(EXPO).forEach(k => { const q = a(EXPO[k], HMA); if (q.pos.length) { out.exp.push(k); pris("exp|" + k, q.pos[0]); } }); }

    /* profil */
    const L = pp ? CASPP : CAS; Object.keys(L).forEach(k => { if (out.c.includes(k)) return; const sec = k === "tabac" || k === "substances" ? "hdv id atcd hma rc" : k === "rh_neg" ? "bilan atcd id hma" : k === "enfants" ? "id hdv" : /^pp_/.test(k) ? "id atcd hma rc bilan" : "id atcd"; const q = a(L[k], sec); let l = q.pos;
      if (k === "tabac") l = l.filter(x => !/(ex-|ancien|cesse|arrete|jamais)/.test(net(x))); if (k === "substances") l = l.filter(x => /die|quotidien|par (jour|semaine)|regulier/.test(net(x))); if (k === "hta_chr") l = l.filter(x => !/gestationnelle/.test(net(x))); if (k === "pp_hta" && !l.length) l = a("hta", "id hma rc").pos;
      if (l.length) { out.c.push(k); pris("c|" + k, l[0]); } });
    if (!pp) { const f = T.match(/(?:mere|soeur)[^.;\n]{0,40}(?:pe(?![a-z])|preeclampsie)/); if (f) { out.c.push("fam_pe"); pris("c|fam_pe", f[0]); }
      if (nomme("insuline", "metformine", "sulfonyluree", "sglt2", "glp1", "dpp4") && !out.c.includes("db_pre")) out.avis.push("Antidiabétique lu : cocher « Diabète de type 1 ou 2 » s'il précède la grossesse.");
      if (nomme("ieca", "ara", "thiazide", "bccdhp") && !out.c.includes("hta_chr")) out.avis.push("Antihypertenseur lu : cocher « Hypertension chronique » si c'est le cas."); }
    else if (out.c.includes("pp_allait") && out.q.pp_allait_q === "na") out.c = out.c.filter(k => k !== "pp_allait");
    /* phrases sans titre : l'âge et la parité vont à l'identification, le motif à la raison de consultation, la famille aux antécédents */
    const X = out.texte, h = [], vers = (k, t) => { X[k] = (X[k] || []).concat(t.replace(/[.;\s]+$/, "")); };
    (X.HMA || []).forEach(l => { const garde = []; l.split(/(?<=[.;])\s+(?=[A-ZÀ-ÖØ-Ý0-9])/).forEach(p => { const m = net(p).trim();
      if (/^(\d{2} ans|g ?\d|enceinte de)/.test(m) && p.length < 90) vers("ID", p); else if (/^((1re|premiere) visite|visite|suivi)/.test(m) && p.length < 90) vers("RC", p); else if (/^(mere|pere|soeur|frere|atcd familia)/.test(m)) vers("ATCD", "Familiaux : " + p.charAt(0).toLowerCase() + p.slice(1).replace(/^([a-zà-ÿ]+)\s*:\s*/i, "$1, ")); else garde.push(p); }); if (garde.length) h.push(garde.join(" ").replace(/\.$/, "")); });
    if (h.length) X.HMA = h; else delete X.HMA; if (X.ID && X.ID.length > 1) X.ID = [X.ID.map((x, i) => i && !/^G\d/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x).join(", ")]; if (X.RC && X.RC.length > 1) X.RC = [X.RC.join(", ")];
    if (!pp && !out.mode) out.avis.push("Âge gestationnel non trouvé : à inscrire.");
    return out;
  }
  const X = { lire, effets, cases, net, REGLES }; if (N) module.exports = X; else r.GRO_NOTE = X;
})(typeof window !== "undefined" ? window : globalThis);
