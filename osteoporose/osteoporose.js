/* Guide de visite : ostéoporose, femmes ménopausées et hommes de 50 ans et plus. Base : lignes directrices d'Ostéoporose Canada (JAMC, octobre 2023).
   Toute conduite porte sa source. */
(function () {
  "use strict";
  const O = "https://osteoporosis.ca/wp-content/uploads/2025/01/Algorithm-", F = "-HIGH-RES-Spacing-scaled-1.pdf", I = "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/", A = "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Inscription_medicaments/Avis_au_ministre/";
  const SRC = {
    tab: ["INESSS, cessation tabagique", "oct. 2026", "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Medicaments/Outil_Cessation_tabagique_INESSS.pdf"],
    oc: ["Ostéoporose Canada, JAMC", "oct. 2023", "https://www.cmaj.ca/content/195/39/E1333"],
    al1: ["Ostéoporose Canada, algorithme d'évaluation", "2023", O + "1-221647-guide-f1_March-22-2024_V1-B" + F],
    al2: ["Ostéoporose Canada, algorithme de traitement", "2023", O + "2-221647-guide-f2_March-22-2024_V1-B" + F],
    ann: ["Ostéoporose Canada, annexe 1", "oct. 2023", "https://www.cmaj.ca/content/195/39/E1333/tab-related-content"],
    car: ["Ostéoporose Canada, CAROC", "", "https://osteoporosis.ca/wp-content/uploads/CAROC.pdf"],
    frx: ["FRAX, Canada", "", "https://www.fraxplus.org/calculation-tool?country=19"],
    pab: ["PABP, ostéoporose", "févr. 2024", "https://trouvetaclinique.ca/guides/fmpe/pabp-osteoporose.pdf"],
    den: ["Monographie de Jubbonti", "Santé Canada", "https://pdf.hres.ca/dpd_pm/00074781.PDF"],
    zol: ["Monographie d'Aclasta", "déc. 2022", "https://pdf.hres.ca/dpd_pm/00068732.PDF"],
    rra: ["INESSS, décision sur le raloxifène", "sept. 2024", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription.html"],
    rde: ["INESSS, dénosumab", "décision du 25 juin 2026", I + "denosumab-versions-biosimilaires-indications-diverses-7702.html"],
    rzo: ["INESSS, acide zolédronique", "décision du 30 juill. 2026", I + "aclasta-et-version-generique-osteoporose-8185.html"],
    rro: ["INESSS, romosozumab", "mai 2021", A + "Juin_2021/Evenity_2021_05.pdf"],
    rte: ["INESSS, tériparatide", "févr. 2020", A + "Mars_2020/Forteo_2020_02.pdf"],
  };
  const M = [], D = (g, v, l, o, d) => M.push(Object.assign({ g, v, l, d }, o)), REG = "Aucune restriction", AV = "À vérifier au répertoire";
  D("Bisphosphonate oral", "ale", "Alendronate", { c: "bpo", r: REG, rs: "rro#3" }, ["70 mg 1 fois par semaine", "10 mg DIE"]);
  D("Bisphosphonate oral", "ris", "Risédronate", { c: "bpo", r: REG, rs: "rro#3" }, ["35 mg 1 fois par semaine", "150 mg 1 fois par mois", "5 mg DIE"]);
  D("Bisphosphonate oral", "rld", "Risédronate à libération retardée", { c: "bpo", r: AV }, ["35 mg 1 fois par semaine"]);
  D("Bisphosphonate IV", "zol", "Acide zolédronique", { c: "bpi", r: "Médicament d'exception : bisphosphonate oral impossible (intolérance grave ou contre-indication), femmes et hommes", rs: "rzo" }, ["5 mg IV 1 fois par an"]);
  D("Inhibiteur du RANKL", "den", "Dénosumab", { c: "den", r: "Versions biosimilaires : section régulière, critères retirés (décision du 25 juin 2026)", rs: "rde" }, ["60 mg SC aux 6 mois"]);
  D("Hormonal", "ral", "Raloxifène", { c: "ral", r: "Inscrit, section régulière", rs: "rra" }, ["60 mg DIE"]);
  D("Hormonal", "hth", "Hormonothérapie de la ménopause", { c: "hth" }, []);
  D("Anabolisant", "ter", "Tériparatide", { c: "ter", r: "Médicament d'exception : femme ménopausée, réponse inadéquate à un antirésorptif, 18 mois au maximum (avis de 2020)", rs: "rte#1" }, ["20 mcg SC DIE"]);
  D("Anabolisant", "rom", "Romosozumab", { c: "rom", r: "Médicament d'exception : femme ménopausée, fracture de fragilisation de la hanche ou de la colonne, 12 mois au maximum (avis de 2021)", rs: "rro#1" }, ["210 mg SC 1 fois par mois"]);
  const par = Object.fromEntries(M.map(m => [m.v, m]));

  const EV = "eval", SU = "suivi", ON = [["non", "Non"], ["oui", "Oui"]], fem = s => s.sexe === "F", a = (s, ...k) => (s.tx || []).some(m => k.includes(m.def.c)), bp = s => a(s, "bpo", "bpi"), fx = s => s.fx && [...s.fx].some(x => x !== "0");
  const G = [
    { id: "g-pat", t: "Patient", nt: "Patient", ch: [
      { k: "age", t: "nb", l: "Âge", u: "ans", b: [18, 110], n: "Âge" },
      { k: "sexe", t: "pil", l: "Sexe à la naissance", n: "Sexe", o: [["F", "Femme"], ["H", "Homme"]] },
      { k: "men", t: "pil", l: "Ménopause", n: "Ménopause", si: s => fem(s) && s.age != null && s.age < 70, o: [["non", "Non ménopausée"], ["rec", "Depuis 10 ans ou moins"], ["anc", "Depuis plus de 10 ans"]] },
      { k: "vaso", t: "pil", l: "Symptômes de ménopause importants à soulager", n: "Symptômes de ménopause importants", si: s => s.men === "rec" || (s.men === "anc" && s.age < 60), o: ON }] },
    { id: "g-fx", t: "Fractures de fragilisation", nt: "Fractures", i: "Après 40 ans, avec un faible traumatisme. Mains, pieds, visage et crâne exclus.", ch: [
      { k: "fx", t: "multi", a: "Fractures de fragilisation", l: "", n: "Fractures de fragilisation", seul: ["0"], o: [["0", "Aucune", "aucune"], ["han", "Hanche"], ["ver", "Vertèbre"], ["poi", "Poignet"], ["hum", "Humérus"], ["bas", "Bassin"], ["aut", "Autre"]] },
      { k: "nfx", t: "pil", l: "Nombre de fractures", n: "Nombre de fractures", si: fx, o: [["1", "1"], ["2", "2 ou plus"]] },
      { k: "nve", t: "pil", l: "Fractures vertébrales", n: "Fractures vertébrales", si: s => s.fx && s.fx.has("ver"), o: [["1", "1"], ["2", "2 ou plus"]] },
      { k: "sev", t: "pil", l: "Fracture vertébrale de moins de 2 ans, avec tassement de plus de 40 %", n: "Fracture vertébrale récente et sévère", si: s => s.fx && s.fx.has("ver"), o: ON },
      { k: "rec", t: "pil", l: "Fracture dans les 2 dernières années", n: "Fracture dans les 2 dernières années", si: fx, o: ON }] },
    { id: "g-ris", t: "Facteurs de risque", nt: "Facteurs de risque", ch: [
      { k: "ris", t: "multi", a: "Facteurs de risque", l: "", n: "", seul: ["0"], o: [["0", "Aucun", "aucun"], ["chu", "2 chutes ou plus en 1 an"], ["gc", "Prednisone, plus de 5 mg/j, plus de 3 mois dans l'année"], ["par", "Fracture de la hanche chez un parent"], ["imc", "IMC sous 20"], ["tab", "Tabagisme actif"], ["alc", "Alcool, 3 consommations ou plus par jour"], ["sec", "Cause secondaire"]] },
      { k: "cau", t: "multi", l: "Cause secondaire", n: "Cause secondaire", si: s => s.ris && s.ris.has("sec"), o: [["mal", "Maladie cœliaque, MII, chirurgie bariatrique ou malabsorption"], ["hpt", "Hyperparathyroïdie"], ["thy", "Hyperthyroïdie"], ["cus", "Syndrome de Cushing"], ["db", "Diabète"], ["hyp", "Ménopause précoce ou hypogonadisme prolongé"], ["ia", "Inhibiteur de l'aromatase ou privation androgénique"], ["ant", "Anticonvulsivant"], ["pr", "Polyarthrite rhumatoïde, lupus ou autre arthrite inflammatoire"], ["irc", "Insuffisance rénale chronique"], ["foi", "Maladie hépatique chronique"], ["mpo", "MPOC"], ["mye", "Myélome ou maladie de la moelle"], ["imm", "Immobilisation prolongée ou maladie neuromusculaire"]] }] },
    { id: "g-sig", t: "Signes de fracture vertébrale", nt: "Examen", types: EV, ch: [
      { k: "sig", t: "multi", a: "Signes de fracture vertébrale", l: "", n: "Signes de fracture vertébrale", seul: ["0"], o: [["0", "Aucun", "aucun"], ["pro", "Perte de taille mesurée de plus de 2 cm"], ["his", "Perte de taille de plus de 6 cm depuis la jeunesse"], ["cot", "Distance côtes-bassin de 2 doigts ou moins"], ["occ", "Distance occiput-mur de plus de 5 cm"]] }] },
    { id: "g-dmo", t: "DMO et risque à 10 ans", nt: "DMO et risque", ch: [
      { k: "ts", t: "nb", neg: 1, l: "Score T le plus bas", b: [-8, 5], pas: 0.1, n: "Score T le plus bas", ex: "-2,5", i: "Colonne lombaire, hanche totale ou col fémoral." },
      { k: "fr", t: "nb", l: "Risque de fracture majeure à 10 ans", u: "%", b: [0, 100], pas: 0.1, n: "Risque de fracture majeure à 10 ans", types: EV, i: "FRAX avec la DMO, de préférence." },
      { k: "car", t: "pil", l: "Ou catégorie CAROC", n: "CAROC", types: EV, si: s => s.fr == null, i: "Fracture de fragilisation après 40 ans ou corticostéroïde systémique prolongé et récent : monter d'une catégorie.", o: [["f", "Faible, moins de 10 %"], ["m", "Modéré, 10 à 20 %"], ["e", "Élevé, plus de 20 %"]] },
      { k: "img", t: "pil", l: "Imagerie de la colonne", n: "Imagerie de la colonne", types: EV, si: s => !(s.fx && s.fx.has("ver")), i: "Fracture trouvée : cochez « Vertèbre » plus haut.", o: [["non", "Non faite"], ["nor", "Sans fracture", "sans fracture vertébrale"]] }] },
    { id: "g-lab", t: "Bilan", nt: "Bilan", ch: [
      { k: "clcr", t: "nb", l: "Clairance de la créatinine", u: "ml/min", b: [3, 200], n: "Clairance de la créatinine" },
      { k: "vd", t: "nb", l: "25-hydroxyvitamine D", u: "nmol/L", b: [5, 400], n: "25-hydroxyvitamine D" },
      { k: "ca", t: "pil", l: "Calcium corrigé", n: "Calcium corrigé", o: [["n", "Normal"], ["b", "Bas"], ["h", "Élevé"]] },
      { k: "pal", t: "pil", l: "Phosphatase alcaline", n: "Phosphatase alcaline", o: [["n", "Normale"], ["h", "Élevée"]] }] },
    { id: "g-ci", t: "Contre-indications et contexte", nt: "Antécédents et contexte", ch: [
      { k: "ci", t: "multi", a: "Contre-indications et contexte", l: "", n: "", seul: ["0"], o: [["0", "Aucun", "aucun"], ["oes", "Anomalie de l'œsophage"], ["deb", "Incapable de rester droit 30 minutes"], ["int", "Intolérance digestive grave à un bisphosphonate oral"], ["bar", "Prise orale difficile : polymédication ou adhésion"], ["ref", "Ni bisphosphonate ni dénosumab possible ou accepté"], ["tev", "Thromboembolie veineuse ou risque élevé"], ["inf", "Infarctus antérieur"], ["mcv", "Autre maladie cardiovasculaire"], ["avc", "AVC antérieur"], ["sei", "Cancer du sein ou autre tumeur hormonodépendante", undefined, fem], ["sai", "Saignement vaginal inexpliqué", undefined, fem], ["hep", "Maladie hépatique active"], ["ost", "Cancer osseux, maladie de Paget ou radiothérapie du squelette"], ["cal", "Lithiase rénale"], ["dent", "Mauvaise santé dentaire ou chirurgie dentaire prévue"]] }] },
    { id: "g-tx", t: "Traitement", nt: "Traitement", types: SU, ch: [
      { k: "tx", t: "meds", l: "Traitement actuel ou dernier traitement", liste: M, n: "Traitement" },
      { k: "etat", t: "pil", l: "État du traitement", n: "État du traitement", si: bp, o: [["cou", "En cours"], ["pau", "Fenêtre thérapeutique", "fenêtre thérapeutique en cours"]] },
      { k: "dur", t: "nb", l: "Durée reçue", u: "ans", b: [0, 40], pas: 0.5, n: "Durée reçue", si: s => a(s, "bpo", "bpi", "ter", "rom", "ral") },
      { k: "dar", t: "nb", l: "Depuis l'arrêt", u: "ans", b: [0, 40], pas: 0.5, n: "Depuis l'arrêt", si: s => bp(s) && s.etat === "pau" },
      { k: "ndo", t: "nb", l: "Doses de dénosumab reçues", b: [1, 60], n: "Doses de dénosumab reçues", si: s => a(s, "den") },
      { k: "der", t: "pil", l: "Dernière dose de dénosumab", n: "Dernière dose de dénosumab", si: s => a(s, "den"), o: [["a", "Moins de 6 mois"], ["b", "6 à 7 mois"], ["c", "Plus de 7 mois"]] },
      { k: "arr", t: "pil", l: "Arrêt du dénosumab envisagé", n: "Arrêt du dénosumab envisagé", si: s => a(s, "den"), o: ON },
      { k: "adh", t: "pil", l: "Traitement pris comme prévu", n: "Traitement pris comme prévu", si: s => s.tx && s.tx.length && s.etat !== "pau", o: [["oui", "Oui"], ["non", "Non"]] }] },
    { id: "g-rep", t: "Réponse et tolérance", nt: "Réponse et tolérance", types: SU, ch: [
      { k: "nfr", t: "pil", l: "Nouvelles fractures sous traitement", n: "Nouvelles fractures sous traitement", o: [["0", "Aucune"], ["1", "1"], ["2", "2 ou plus"]] },
      { k: "vdm", t: "nb", neg: 1, l: "Variation de la DMO", u: "%", b: [-40, 40], pas: 0.1, n: "Variation de la DMO", ex: "-3" },
      { k: "tol", t: "multi", l: "Effets indésirables", n: "Effets indésirables", seul: ["0"], o: [["0", "Aucun", "aucun"], ["gi", "Digestifs"], ["mus", "Douleurs musculosquelettiques"], ["cui", "Douleur à la cuisse ou à l'aine"], ["mac", "Lésion de la bouche ou de la mâchoire"], ["par", "Paresthésies, spasmes ou crampes"]] }] },
  ];

  function calc(s, { nb }) {
    const al = [], res = [], et = [], op = [], ec = [], su = [], ajoute = (n, t, x) => al.push({ n, t, s: x }), has = (k, v) => !!s[k] && s[k].has(v), vrai = x => [...(x || [])].filter(y => y !== "0"), sv = s.type === SU, tx = s.tx || [], F1 = fem(s);
    const vide = { alertes: al, resume: res, etapes: et, options: op, ecartes: ec, suivi: su };
    if (s.age == null) return vide;
    if (s.age < 50 && !(F1 && s.men && s.men !== "non")) { ajoute("att", "Moins de 50 ans" + (F1 ? " sans ménopause" : "") + " : hors des lignes directrices, qui visent la femme ménopausée et l'homme de 50 ans et plus.", "oc"); et.push({ t: "Avis", choix: [{ k: "avis", l: "Avis d'un médecin ayant une expertise en ostéoporose", d: "Rechercher une cause secondaire.", note: "Avis en ostéoporose", s: "oc" }] }); return vide; }
    if (F1 && s.men === "non") ajoute("info", "Les lignes directrices visent la femme ménopausée : à interpréter avec réserve.", "oc");

    const fr = vrai(s.fx), nf = vrai(s.ris).length, hv = has("fx", "han") || has("fx", "ver"), multi = s.nfx === "2" || s.nve === "2" || fr.length > 1, haut = hv || multi, ts = s.ts, r = s.fr, os = ts != null && ts <= -2.5;
    const anab = has("fx", "ver") && (s.sev === "oui" || s.nve === "2") && os, reins = s.clcr != null && s.clcr < 30, lim = s.clcr != null && s.clcr >= 30 && s.clcr < 35, hypo = s.ca === "b";
    const avis = (d, x, l) => ({ k: "avis", l: l || "Avis d'un médecin ayant une expertise en ostéoporose", d, note: "Avis en ostéoporose", s: x || "oc" });

    /* --- indication de traiter */
    let ind = null;
    if (haut || (r != null && r >= 20) || (r == null && s.car === "e") || (s.age >= 70 && os)) ind = "rec"; else if ((r != null && r >= 15) || os) ind = "sug"; else if ((r != null && r < 15) || (r == null && s.car === "f")) ind = "non";
    const motifs = []; if (hv) motifs.push("fracture de la hanche ou d'une vertèbre"); if (multi) motifs.push("2 fractures ou plus"); if (r != null && r >= 15) motifs.push("risque à 10 ans de " + nb(r) + " %"); if (r == null && s.car === "e") motifs.push("risque élevé selon CAROC"); if (os) motifs.push("score T de " + nb(ts) + (s.age >= 70 ? " à 70 ans ou plus" : " avant 70 ans"));
    const M1 = motifs.length ? motifs.join(", ").replace(/^./, c => c.toUpperCase()) + "." : "";

    /* --- options, selon les contre-indications */
    const rn = (d, m) => { const l = [["RAMQ", d.r]]; return { k: d.v, t: d.l, doses: d.d, l: d.r ? l : [], m, s: ["oc", d.rs].filter(Boolean) }; };
    let ouvert = false;
    const options = (saut, intro) => {
      if (ouvert) return; ouvert = true; const hors = k => k === saut || (!!saut && tx.some(m => m.v === k));
      const orale = [], iv = [], dn = [], ft = [];
      if (has("ci", "oes")) orale.push({ n: "ci", t: "Anomalie de l'œsophage.", s: "oc" }); if (has("ci", "deb")) orale.push({ n: "ci", t: "Incapable de rester droit 30 minutes.", s: "oc" }); if (has("ci", "int")) orale.push({ n: "ci", t: "Intolérance digestive grave.", s: "oc" });
      if (reins) { orale.push({ n: "ci", t: "Clairance sous 30 ml/min.", s: ["oc", "pab#10"] }); iv.push({ n: "ci", t: "Clairance sous 35 ml/min.", s: ["oc", "zol#4"] }); } else if (lim) iv.push({ n: "ci", t: "Clairance sous 35 ml/min.", s: ["oc", "zol#4"] });
      if (has("ci", "ref") && !tx.some(m => /^(bp|den)/.test(m.def.c))) [orale, iv, dn].forEach(l => l.unshift({ n: "ci", t: "Non possible ou non accepté.", s: "oc" }));
      if (hypo) { const h = { n: "ci", t: "Hypocalcémie : à corriger d'abord.", s: "oc" }; [orale, iv, dn].forEach(l => l.push(h)); }
      const dent = has("ci", "dent") ? [{ n: "prec", t: "Santé dentaire : traiter toute maladie dentaire avant de débuter.", s: ["oc", "pab#10"] }] : [], vd = s.vd != null && s.vd < 50 ? [{ n: "prec", t: "Vitamine D basse : risque accru d'hypocalcémie. À corriger avant.", s: "oc" }] : [];
      const mo = [...(lim ? [{ n: "prec", t: "Clairance de 30 à 35 ml/min : à la limite de la contre-indication.", s: "oc" }] : []), ...(has("ci", "bar") ? [{ n: "prec", t: "Prise orale difficile : l'acide zolédronique ou le dénosumab peut convenir mieux.", s: "oc" }] : []), ...dent];
      const L = [];
      if (!orale.length) ["ale", "ris", "rld"].filter(k => !hors(k)).forEach(k => L.push(rn(par[k], [...mo, { n: "ok", t: k === "rld" ? "Se prend avec de la nourriture." : "À jeun, avec de l'eau seulement, 30 minutes avant tout aliment ou médicament.", s: ["oc", "pab#10"] }]))); else ec.push({ t: "Bisphosphonates oraux", m: orale });
      if (!hors("zol")) { if (!iv.length) L.push(Object.assign(rn(par.zol, [...vd, ...dent, { n: "ok", t: "Bien hydrater avant; clairance de la créatinine avant chaque dose.", s: ["zol#4", "zol#6"] }]), { fin: "RAMQ : médicament d'exception" })); else ec.push({ t: "Acide zolédronique", m: iv }); }
      if (L.length) op.push({ t: intro || "Première intention : bisphosphonate", d: "La voie orale peut être préférée : couverture, coût et accès à un centre de perfusion. L'alendronate et le risédronate ne sont pas classés entre eux.", cartes: L });
      const barr = orale.length || iv.length || has("ci", "bar") || saut;
      if (!hors("den")) { if (dn.length) ec.push({ t: "Dénosumab", m: dn }); else op.push({ t: orale.length && iv.length ? "Dénosumab" : "Deuxième intention : dénosumab", replie: !barr, d: "Si contre-indication, intolérance importante ou obstacle aux bisphosphonates, et engagement à long terme.", cartes: [rn(par.den, [{ n: "prec", t: "Aucune pause possible : un retard de plus de 1 mois ou un arrêt expose à des fractures vertébrales.", s: "oc" }, ...(reins ? [{ n: "prec", t: "Clairance sous 30 ml/min : hypocalcémie grave possible. Seulement avec un néphrologue ou un spécialiste des os.", s: ["pab#12", "den#9"] }] : []), ...vd, ...dent, { n: "ok", t: "Calcium sérique avant chaque dose.", s: "den#10" }])] }); }
      if (F1 && s.men !== "non") {
        const hci = []; if (has("ci", "tev")) hci.push("thromboembolie veineuse"); if (has("ci", "inf") || has("ci", "mcv")) hci.push("maladie cardiovasculaire"); if (has("ci", "avc")) hci.push("AVC"); const base = hci.slice(); if (has("ci", "sei")) hci.push("tumeur hormonodépendante"); if (has("ci", "hep")) hci.push("maladie hépatique active"); if (has("ci", "sai")) { hci.push("saignement inexpliqué"); base.push("saignement inexpliqué"); }
        if (s.vaso === "oui" && !hors("hth")) { if (hci.length) ec.push({ t: "Hormonothérapie", m: [{ n: "ci", t: hci.join(", ").replace(/^./, c => c.toUpperCase()) + ".", s: "oc" }] }); else ft.push({ k: "hthx", l: "Hormonothérapie de la ménopause", d: "Autre choix que le bisphosphonate avant 60 ans ou dans les 10 ans de la ménopause, si soulager les symptômes est la priorité. Dose équivalente à 0,625 mg d'estrogènes conjugués. Voie et dose : guide Ménopause.", note: "Hormonothérapie de la ménopause, à préciser", s: "oc" }); }
        if (has("ci", "ref") || (reins && has("ci", "bar"))) { if (base.length) ec.push({ t: "Raloxifène", m: [{ n: "ci", t: base.join(", ").replace(/^./, c => c.toUpperCase()) + ".", s: "oc" }] }); else if (!hors("ral")) op.push({ t: "Raloxifène", d: "Plutôt que de ne rien donner, quand les autres traitements sont contre-indiqués, mal tolérés ou refusés.", cartes: [rn(par.ral, [{ n: "prec", t: "Réduit seulement les fractures vertébrales; augmente le risque de thromboembolie.", s: "pab#12" }])] }); }
      }
      if (ft.length) et.push({ t: "Si les symptômes de ménopause dominent", choix: ft });
      if (anab) {
        const tr = [], ro = []; if (s.clcr != null && s.clcr < 30) tr.push("clairance sous 30 ml/min"); if (has("ci", "ost")) tr.push("cancer osseux, maladie de Paget ou radiothérapie du squelette"); if (s.ca === "h") tr.push("hypercalcémie"); if (s.pal === "h") tr.push("phosphatase alcaline élevée inexpliquée"); if (has("ci", "inf")) ro.push("infarctus antérieur"); if (has("ci", "avc")) ro.push("AVC antérieur"); if (hypo) ro.push("hypocalcémie");
        const C = []; [["ter", tr], ["rom", ro]].forEach(([k, m]) => { if (hors(k)) return; if (m.length) ec.push({ t: par[k].l, m: [{ n: "ci", t: m.join(", ").replace(/^./, c => c.toUpperCase()) + ".", s: "oc" }] }); else C.push(Object.assign(rn(par[k], [...(k === "ter" && has("ci", "cal") ? [{ n: "prec", t: "Lithiase rénale : prudence.", s: "oc" }] : []), ...(k === "rom" ? vd : []), { n: "ok", t: "Un antirésorptif doit suivre.", s: "oc" }]), { verbe: "À discuter avec le consultant : ", lbl: "Dose usuelle" })); });
        if (C.length) op.push({ t: "Anabolisant, selon l'avis", replie: true, d: "À décider avec le consultant : tériparatide jusqu'à 24 mois ou romosozumab 12 mois.", cartes: C });
      }
    };
    const mesures = () => {
      const c = [], ca = !F1 && s.age <= 70 ? "1000 mg" : "1200 mg"; if (has("ris", "tab")) c.push({ k: "tab", l: "Soutien à l'arrêt du tabac", d: "Accompagnement et pharmacothérapie ensemble. Les plus efficaces : varénicline, ou timbre et nicotine à courte action.", s: ["pab#9", "tab#5"] }); if (has("ris", "alc")) c.push({ k: "alc", l: "Réduire l'alcool", d: "3 consommations ou plus par jour : facteur de risque de fracture.", s: "al1" });
      if (has("ris", "chu")) c.push({ k: "chu", l: "Évaluer la démarche et l'équilibre", d: "Chutes répétées : domicile, vision, exercices d'équilibre.", s: "pab#9" });
      c.push({ k: "exe", l: "Équilibre et renforcement, 2 fois par semaine ou plus", d: "Dont les abdominaux et les muscles du dos.", note: "Exercices d'équilibre et de renforcement 2 fois par semaine ou plus", s: "oc" });
      if (haut || (r != null && r >= 20) || s.car === "e") c.push({ k: "pro", l: "Exercices enseignés par un professionnel", d: "Risque élevé : modifier les flexions et torsions de la colonne rapides, répétées, chargées ou extrêmes.", s: "oc" });
      c.push({ k: "cal", l: "Calcium : " + ca + " par jour, par l'alimentation", d: "Supplément seulement si l'apport est insuffisant.", note: "Calcium " + ca + " par jour, surtout par l'alimentation", s: "oc" }, { k: "vit", l: "Vitamine D : 400 UI par jour", d: "En plus des aliments. Davantage si le risque de carence est élevé.", note: "Vitamine D 400 UI DIE", s: "oc" });
      et.push({ t: "Mesures pour tous", fin: 1, choix: c });
    };
    const bilan = (l, fort) => { const c = [], rv = has("cau", "mal") || has("cau", "irc") || has("cau", "foi") || has("cau", "ant") || has("cau", "hpt") || has("ris", "gc");
      c.push({ k: "bil", l: "Calcium corrigé, phosphate, créatinine, phosphatase alcaline, TSH", d: "Causes secondaires et limites au traitement.", s: "ann" });
      if (has("fx", "ver")) c.push({ k: "epp", l: "Électrophorèse des protéines sériques", d: "Fracture vertébrale.", s: "ann" });
      if (s.vd == null) c.push({ k: "vit25", l: "25-hydroxyvitamine D", d: rv ? "Risque de carence coché." : "Si risque de carence, ou avant l'acide zolédronique ou le dénosumab.", s: ["ann", "pab#8"] });
      et.push({ t: l, choix: c });
      et.push({ t: "Autres analyses, selon le tableau", replie: true, choix: [{ k: "fsc", l: "FSC", d: "Cancer, malabsorption.", s: "pab#8" }, { k: "pth", l: "PTH", d: "Hyperparathyroïdie.", s: "pab#8" }, { k: "ttg", l: "Anticorps anti-transglutaminase", d: "Maladie cœliaque.", s: "pab#8" }, ...(F1 ? [] : [{ k: "tes", l: "Testostérone totale", d: "Hypogonadisme.", s: "pab#8" }]), { k: "cor", l: "Cortisol urinaire de 24 heures", d: "Syndrome de Cushing.", s: "pab#8" }, { k: "cau24", l: "Calcium urinaire de 24 heures", d: "Fuite rénale ou malabsorption.", s: "pab#8" }] }); };
    if (hypo) { const denCours = tx.some(m => m.def.c === "den"); ajoute("stop", "Calcium corrigé bas : à corriger avant tout bisphosphonate, le dénosumab ou le romosozumab.", "oc");
      et.push({ t: "Calcium à corriger d'abord", choix: [{ k: "hyc", l: denCours && s.arr !== "oui" ? "Corriger l'hypocalcémie, puis donner le dénosumab" : "Corriger l'hypocalcémie avant le traitement", d: denCours && s.arr !== "oui" ? (s.der === "c" ? "Dose en retard de plus de 1 mois : la donner dès que le calcium est corrigé." : "Ne pas dépasser 1 mois de retard.") : "", s: denCours ? ["den#10", "oc"] : "oc" }] }); }
    if (s.ca === "h") ajoute("att", "Calcium corrigé élevé : rechercher une hyperparathyroïdie ou un cancer.", "pab#8");
    if (s.vd != null) { const v = s.vd; if (v < 50 || v > 125) ajoute("att", v < 30 ? "25-hydroxyvitamine D sous 30 nmol/L : risque élevé de carence." : v < 50 ? "25-hydroxyvitamine D de 30 à 49 nmol/L : possiblement insuffisante pour l'os." : "25-hydroxyvitamine D au-dessus de 125 nmol/L : effets indésirables possibles.", "ann"); }
    const expliquer = () => su.push({ t: "À expliquer", l: [...(op.some(g => g.cartes.some(c => c.k === "ale" || c.k === "ris")) || (a(s, "bpo") && s.etat !== "pau") ? [["Bisphosphonate oral : le matin, à jeun, rester droit jusqu'au premier repas.", "pab#10"]] : []), ["Douleur inexpliquée à la cuisse ou à l'aine : consulter.", "oc"], ["Bonne hygiène dentaire; toute lésion de la bouche doit être vue par un dentiste.", ["oc", "pab#10"]]] });

    if (!sv) {
      const dejaV = has("fx", "ver"), sig = vrai(s.sig), inv = [], indD = s.age >= 70 || (s.age >= 65 && (nf || fr.length)) || (s.age >= 50 && (fr.length || nf >= 2)), renseigne = !!(s.fx && s.fx.size) || !!(s.ris && s.ris.size) || ts != null || r != null || !!s.car || sig.length > 0;
      if (!renseigne && s.age < 70) return vide;
      if (ind) res.push({ t: "Traitement", v: ind === "rec" ? "Recommandé" : ind === "sug" ? "Suggéré" : "Non recommandé", d: ind === "non" ? "Risque à 10 ans sous 15 % et score T au-dessus de -2,5." : M1, l: ind === "sug" && s.rec === "oui" ? ["Fracture dans les 2 dernières années : le risque de récidive est à son plus haut, ce qui pèse en faveur du traitement."] : [], s: ["al1", "oc"] });
      if (ind === "non" && ts == null) ajoute("info", "Inscrivez le score T : à -2,5 ou moins, un traitement est suggéré même si le risque est sous 15 %.", "al1");
      if (ts == null && indD) inv.push({ k: "dmo", l: "DMO", d: s.age >= 70 ? "70 ans ou plus." : s.age >= 65 ? "65 ans ou plus et 1 facteur de risque." : fr.length ? "50 à 64 ans et fracture de fragilisation." : "50 à 64 ans et 2 facteurs de risque ou plus.", s: ["al1", "oc"] });
      if (r == null && !haut && (ts != null || indD)) inv.push({ k: "frax", l: "Calculer le risque à 10 ans avec FRAX", d: ts == null ? "Avec le résultat de la DMO." : s.car === "m" ? "CAROC modéré (10 à 20 %) ne distingue pas le seuil de 15 %." : "Outil canadien préféré; CAROC est l'autre choix.", note: "Risque à 10 ans à calculer (FRAX)", s: ["frx", "oc", "car"] });
      if (!dejaV && s.img !== "nor" && (sig.length || (s.age >= 65 && os) || (r != null && r >= 15 && r < 20))) inv.push({ k: "rxc", l: "Radiographie latérale de la colonne", d: (sig.length ? "Signe de fracture vertébrale à l'examen." : s.age >= 65 && os ? "65 ans ou plus et score T de -2,5 ou moins." : "Risque de 15 à 19,9 %.") + " Une fracture trouvée change le choix et la durée du traitement.", s: sig.length ? ["ann", "oc"] : "oc" });
      if (inv.length) et.push({ t: "Préciser le risque", choix: inv });
      if (!indD && !ind && ts == null) res.push({ t: "DMO", v: "Non indiquée pour l'instant", d: s.age < 65 ? "50 à 64 ans : après une fracture de fragilisation, ou avec 2 facteurs de risque." : "65 à 69 ans : avec 1 facteur de risque.", s: ["al1", "oc"] });
      if (r != null && ind !== "rec" && (s.rec === "oui" || has("ris", "chu"))) ajoute("info", "FRAX et CAROC peuvent sous-estimer le risque : " + [s.rec === "oui" && "fracture récente", has("ris", "chu") && "chutes répétées"].filter(Boolean).join(", ") + ".", "oc");
      if (has("ris", "gc")) ajoute("info", "Corticostéroïde systémique : un traitement peut débuter sans attendre la DMO si fracture de fragilisation, femme de 70 ans ou plus, FRAX de 10 % ou plus, ou forte dose prévue plus de 3 mois. Les lignes directrices canadiennes n'encadrent pas les fortes doses.", ["pab#13", "oc"]);
      const traite = ind === "rec" || ind === "sug", av = [];
      if (traite) bilan("Bilan avant de traiter");
      if (anab) av.push("anabolisant à discuter (" + (s.nve === "2" ? "2 fractures vertébrales ou plus" : "fracture vertébrale récente et sévère") + " et score T de -2,5 ou moins)"); if (traite && vrai(s.cau).length) av.push("cause secondaire à prendre en charge"); if (traite && reins) av.push("insuffisance rénale sévère");
      if (av.length) et.push({ t: anab ? "Avis avant de choisir" : "Avis", choix: [avis(av.join("; ").replace(/^./, c => c.toUpperCase()) + ".", anab ? ["oc", "al2"] : "oc")] });
      if (traite) { options(); expliquer(); }
      if (fr.length && s.rec === "oui") et.push({ t: "Fracture récente", choix: [{ k: "fls", l: "Service de liaison en fractures, si offert", d: "Améliore l'évaluation et le début du traitement.", s: "oc" }] });
      mesures();
      const c = []; if (traite) c.push({ k: "dm3", l: "DMO dans 3 ans", d: "Plus tôt si cause secondaire, nouvelle fracture ou nouveau facteur de risque.", note: "Prochaine DMO dans 3 ans", s: ["al1", "oc"], x: "dm" });
      else if (ind === "non" && (r != null || s.car === "f")) { const bas = r != null ? r < 10 : true; c.push({ k: bas ? "dm5" : "dm5b", l: bas ? "DMO dans 5 à 10 ans" : "DMO dans 5 ans", d: (bas ? "Risque sous 10 %." : "Risque de 10 à 15 %.") + " Plus tôt si nouvelle fracture ou nouveau facteur de risque.", note: "Prochaine DMO dans " + (bas ? "5 à 10 ans" : "5 ans"), s: ["al1", "oc"], x: "dm" }); }
      if (c.length) et.push({ t: "Prochaine DMO", fin: 1, choix: c });
    } else {
      if (!tx.length) { ajoute("info", "Choisissez le traitement actuel ou le dernier reçu pour voir la suite.", "al2"); mesures(); return fini(); }
      const cl = new Set(tx.map(m => m.def.c)), bpn = tx.filter(m => /^bp/.test(m.def.c)).length, pause = s.etat === "pau" && bp(s), dur = s.dur, neuf = s.nfr === "1" || s.nfr === "2", perte = s.vdm != null && s.vdm <= -5, mauvais = s.nfr === "2" || perte;
      if (bpn > 1) ajoute("att", "Deux bisphosphonates : à ne pas combiner.", "zol#4");
      /* effets indésirables */
      if (has("tol", "cui")) { ajoute("stop", "Douleur à la cuisse ou à l'aine : fracture fémorale atypique à exclure.", ["oc", "pab#10"]); et.push({ t: "Douleur à la cuisse ou à l'aine", choix: [{ k: "rxf", l: "Radiographies des deux fémurs entiers", d: "Cesser le bisphosphonate ou le dénosumab si une fracture atypique est confirmée; pour le dénosumab, demander un avis sur le relais.", s: ["pab#10", "oc"] }] }); }
      if (has("tol", "mus") && [...cl].some(c => /^bp/.test(c))) ajoute("info", "Douleurs osseuses, articulaires ou musculaires : possibles avec un bisphosphonate, de 1 jour à plusieurs mois après le début; peuvent revenir avec un autre bisphosphonate.", "zol#8");
      if (has("tol", "mac")) { ajoute("att", "Lésion de la bouche : ostéonécrose de la mâchoire à exclure.", "oc"); et.push({ t: "Lésion de la bouche ou de la mâchoire", choix: [{ k: "dens", l: "Évaluation par un dentiste", s: "oc" }] }); }
      if (has("tol", "par")) { ajoute("att", "Paresthésies, spasmes ou crampes : hypocalcémie à exclure.", "den#8"); et.push({ t: "Hypocalcémie possible", choix: [{ k: "cas", l: "Calcium corrigé maintenant", s: ["den#10", "pab#12"] }] }); }
      const orala = cl.has("bpo") && !pause, gi = has("tol", "gi") && orala, adhN = s.adh === "non" && !pause; let change = false;
      if (gi || (adhN && orala)) et.push({ t: gi ? "Intolérance digestive" : "Adhésion", choix: [{ k: "pri", l: "Revoir la façon de prendre le bisphosphonate", d: "Le matin, à jeun, avec de l'eau, 30 minutes avant tout aliment ou médicament, puis rester droit.", s: "pab#10" }, ...(gi ? [{ k: "ipp", l: "Éviter un IPP à long terme pour prévenir ces effets", d: "Risque possible de fracture. Moins de 2 semaines : probablement sûr.", s: "pab#8" }] : [])] });
      else if (adhN) et.push({ t: "Adhésion", choix: [{ k: "adh", l: "Explorer les obstacles à l'adhésion", d: "Effets indésirables, nombre de médicaments, couverture, idées reçues.", s: "oc" }] });

      /* réponse */
      if ((neuf || perte) && !pause) {
        const long = dur == null || dur > 1 || cl.has("den");
        if (mauvais && s.adh === "oui" && long) { res.push({ t: "Réponse", v: "Inadéquate", d: (s.nfr === "2" ? "Plus d'une fracture" : "Perte de DMO de 5 % ou plus") + " malgré un traitement bien pris.", s: "oc" }); change = true; }
        else res.push({ t: "Réponse", v: "À vérifier", d: s.adh === "non" ? "Le traitement n'est pas pris comme prévu : corriger l'adhésion d'abord." : mauvais && !long ? "Traitement de 1 an ou moins : trop tôt pour conclure à un échec." : mauvais ? "Vérifier l'adhésion avant de conclure à un échec." : "Une seule fracture ne prouve pas un échec : cause secondaire, chute ou imprécision de la DMO.", s: "oc" });
        const c = []; if (neuf && s.vdm == null) c.push({ k: "dmo", l: "DMO", d: "Fracture en cours de traitement.", s: "pab#13" }); c.push(avis("Réponse inadéquate ou risque préoccupant.", "oc")); et.push({ t: "Fracture ou perte osseuse sous traitement", d: "Vérifier l'adhésion, les interactions et les causes secondaires avant de changer.", s: ["oc", "pab#13"], choix: c }); bilan("Rechercher une cause secondaire");
      }

      /* durée */
      const persiste = haut || nf > 0, stopClr = !pause && (reins && (cl.has("bpo") || cl.has("bpi")) || lim && cl.has("bpi"));
      const arreter = (nom, d, src) => et.unshift({ t: "Médicament à cesser", choix: [{ k: "ces", l: "Cesser " + nom, d, note: "Cesser " + nom, s: src }] });
      if (pause) {
        if (neuf || (s.dar != null && s.dar >= 3)) { et.push({ t: "Fenêtre thérapeutique à réévaluer", choix: [{ k: "dmo", l: "DMO et risque de fracture", d: neuf ? "Nouvelle fracture : réévaluer sans attendre." : "3 ans après l'arrêt.", s: ["al2", "oc"] }] }); }
        else if (s.dar != null) et.push({ t: "Fenêtre thérapeutique en cours", choix: [{ k: "dmp", l: "DMO et risque de fracture 3 ans après l'arrêt", d: "Plus tôt si fracture de la hanche antérieure, risque élevé, cause secondaire ou nouveau facteur de risque.", s: ["al2", "oc"] }] });
        if (ind) { res.push({ t: "Reprise du traitement", v: ind === "rec" ? "Recommandée" : "Suggérée", d: "Mêmes critères qu'au départ. " + M1, s: "oc" }); if (neuf || (s.dar != null && s.dar >= 3)) options(null, "Reprise : bisphosphonate"); }
      } else if (cl.has("bpo") || cl.has("bpi")) {
        if (dur != null && !change) {
          const c = [];
          if (dur < 3) c.push({ k: "pou", l: "Poursuivre le bisphosphonate", d: persiste ? "Viser 6 ans : fracture ou facteur de risque présent." : "Durée initiale de 3 à 6 ans.", s: ["al2", "oc"], x: "dur" });
          else if (dur < 6 && persiste) c.push({ k: "pou", l: "Poursuivre jusqu'à 6 ans", d: "Fracture de la hanche, vertébrale ou multiple, ou facteur de risque présent.", note: "Poursuivre le bisphosphonate jusqu'à 6 ans", s: ["al2", "oc"], x: "dur" });
          else { c.push({ k: "fen", l: "Fenêtre thérapeutique", d: "Cesser le bisphosphonate. DMO et risque de fracture 3 ans après l'arrêt.", note: "Fenêtre thérapeutique du bisphosphonate; DMO et réévaluation du risque dans 3 ans", s: ["al2", "oc"], x: "dur" }); if (dur < 6) c.push({ k: "pou", l: "Poursuivre jusqu'à 6 ans", d: "La durée initiale va de 3 à 6 ans.", note: "Poursuivre le bisphosphonate jusqu'à 6 ans", s: "oc", x: "dur" }); else if (persiste) c.push({ k: "avd", l: "Prolonger ou changer, avec un avis au besoin", d: "Si le risque de fracture demeure préoccupant après 6 ans.", note: "Avis en ostéoporose : prolonger ou changer le traitement", s: ["al2", "oc"], x: "dur" }); }
          if (stopClr) c.forEach(x => { if (x.k === "pou") { x.l = "Continuer à traiter, avec un autre médicament"; x.d += " Le médicament actuel est contre-indiqué."; x.note = "Poursuivre le traitement de l'ostéoporose avec un autre médicament"; } });
          et.push({ t: "Durée du traitement", choix: c });
          if (dur >= 3 && s.vdm == null && ts == null) et.push({ t: "DMO de contrôle", choix: [{ k: "dmo", l: "DMO", d: "3 ans après le début du traitement.", s: ["al1", "oc"] }] });
        }
        if (cl.has("bpi") && !stopClr) et.push({ t: "Avant la prochaine perfusion", choix: [{ k: "clz", l: "Clairance de la créatinine et calcium", d: "Avant chaque dose. Contre-indiqué sous 35 ml/min.", s: ["zol#6", "zol#5", "pab#10"] }] });
        if (stopClr) { const quoi = reins ? "le bisphosphonate" : "l'acide zolédronique"; ajoute("stop", "Clairance sous " + (reins ? "30" : "35") + " ml/min : " + quoi.replace(/^le /, "").replace(/^l'/, "") + " contre-indiqué.", "oc"); arreter(quoi, "Clairance sous " + (reins ? "30" : "35") + " ml/min. Choisir une option ci-dessous si le traitement reste indiqué.", "oc"); change = true; }
        if (gi) change = true;
        if (change) { const saut = tx.find(m => /^bp/.test(m.def.c)).v; if (gi && !has("ci", "int")) s = Object.assign({}, s, { ci: new Set([...(s.ci || []), "int"]) }); options(saut, "Autre bisphosphonate"); }
      }
      if (cl.has("den")) {
        if (s.der === "c") ajoute("stop", "Plus de 1 mois de retard : risque de perte osseuse rapide et de fractures vertébrales.", "oc"); else if (s.der === "b") ajoute("att", "Dose due : ne pas dépasser 1 mois de retard.", "oc");
        if (s.arr === "oui") {
          const peu = s.ndo != null && s.ndo <= 4; et.push({ t: "Arrêt du dénosumab : relais obligatoire", choix: peu ? [{ k: "rel", l: "Bisphosphonate 6 mois après la dernière dose", d: "Pendant 1 an, puis réévaluer.", note: "Cesser le dénosumab : bisphosphonate 6 mois après la dernière dose, pendant 1 an", s: "oc" }] : [avis("5 doses ou plus" + (s.ndo == null ? " (nombre à préciser)" : "") + " : relais à planifier avant l'arrêt, surtout si fracture vertébrale antérieure.")] }); options("den", "Relais : bisphosphonate"); }
        else {
          const c = []; if (!change && !hypo) c.push({ k: "dos", l: s.der === "c" ? "Donner la dose dès que possible" : s.der === "b" ? "Donner la dose maintenant" : "Poursuivre le dénosumab aux 6 mois, sans pause", d: s.der === "c" || s.der === "b" ? "Prochaine dose 6 mois après cette injection." : "", note: s.der === "c" || s.der === "b" ? "Dénosumab 60 mg SC maintenant, puis aux 6 mois" : "Poursuivre le dénosumab 60 mg SC aux 6 mois", s: ["den#7", "oc"] });
          c.push({ k: "cdn", l: "Calcium et DFGe avant chaque dose", d: "Première dose et risque d'hypocalcémie : calcium aussi dans les 2 semaines suivantes.", s: ["den#10", "pab#12"] }); if (s.ndo != null && s.ndo >= 12) c.push({ k: "rdn", l: "Réévaluer la durée", d: "Après 6 à 10 ans, selon le traitement antérieur et le risque de fracture atypique et d'ostéonécrose. Ne pas cesser sans relais.", note: "Réévaluer la durée du dénosumab", s: "oc" });
          et.push({ t: "Dénosumab", choix: c }); if (reins) ajoute("att", "Clairance sous 30 ml/min : hypocalcémie grave possible. Suivi avec un néphrologue ou un spécialiste des os.", ["pab#12", "den#9"]); if (change) options("den", "Bisphosphonate"); }
      }
      [["ter", 2, "Tériparatide : 24 mois au maximum"], ["rom", 1, "Romosozumab : 12 mois au maximum"]].forEach(([k, d, t]) => { if (!cl.has(k)) return; const f = dur != null && dur >= d; et.push({ t, choix: [{ k: "ant", l: "Antirésorptif dès la fin du traitement", d: "Pour conserver les gains de densité osseuse.", note: "Antirésorptif dès la fin du traitement anabolisant", s: ["al2", "oc"] }] }); if (f) options(k, "Relais : bisphosphonate"); });
      if (cl.has("ral")) { const q = ["tev", "avc", "inf", "mcv"].filter(k => has("ci", k)); if (q.length) ajoute("stop", "Raloxifène contre-indiqué : thromboembolie, AVC ou maladie cardiovasculaire.", "oc"), arreter("le raloxifène", "Choisir une option ci-dessous si le traitement reste indiqué.", "oc"); if (q.length || change) options("ral", "Bisphosphonate"); }
      if (cl.has("hth")) { const q = ["tev", "avc", "inf", "mcv", "sei", "hep", "sai"].filter(k => has("ci", k)); if (q.length) { ajoute("stop", "Contre-indication cochée à l'hormonothérapie.", "oc"); options("hth", "Bisphosphonate"); } else et.push({ t: "Hormonothérapie", choix: [{ k: "hsu", l: "Suivi annuel de l'hormonothérapie", d: "Dose, durée et arrêt : guide Ménopause.", s: "oc" }] }); }
      mesures(); expliquer();
      const f = []; if (!pause && s.arr !== "oui" && (cl.has("den") ? s.ndo == null || s.ndo <= 6 : dur == null || dur < 3) && !cl.has("ter") && !cl.has("rom")) f.push({ k: "dm3", l: "DMO 3 ans après le début du traitement", d: "Plus tôt si cause secondaire, nouvelle fracture ou nouveau facteur de risque.", s: ["al1", "oc"] }); if (f.length) et.push({ t: "Prochaine DMO", fin: 1, choix: f });
      su.push({ t: "À éviter", l: [["Suivre la réponse avec FRAX ou CAROC.", "oc"], ["Doser les marqueurs du remodelage osseux.", "oc"]] });
    }
    return fini();
    function fini() { const vus = new Set(), aff = s.type === SU && has("tol", "cui") && /^b|^den/.test(((s.tx || []).map(m => m.def.c).find(c => /^bp|^den/.test(c))) || "");
      if (aff) { et.forEach(x => { x.choix = x.choix.filter(c => !["pou", "dos"].includes(c.k)); }); op.forEach(g => { g.d = "Seulement une fois la fracture atypique exclue. " + (g.d || ""); }); }
      et.forEach(x => { x.choix = x.choix.filter(c => !vus.has(c.k) && vus.add(c.k)); }); return Object.assign(vide, { etapes: et.filter(x => x.choix.length), ind, os, haut }); }
  }

  function note(s, r) {
    const l = [];
    if (s.type === EV) { if (r.ind === "rec") l.push((r.os ? "Ostéoporose" : "Risque élevé de fracture") + ", traitement recommandé"); else if (r.ind === "sug") l.push(r.os ? "Ostéoporose, traitement suggéré" : "Risque de fracture de 15 à 19,9 %, traitement suggéré"); else if (r.ind === "non") l.push("Risque de fracture sous 15 %, traitement non recommandé"); else if (s.age != null) l.push("Risque de fracture à préciser"); }
    else if ((s.tx || []).length) l.push("Ostéoporose, " + (s.etat === "pau" ? "fenêtre thérapeutique" : "suivi du traitement") + (s.nfr === "1" || s.nfr === "2" ? ", nouvelle fracture" : ""));
    return { impression: l };
  }
  const C = { nom: "Ostéoporose", src: SRC, types: [[EV, "Évaluation"], [SU, "Suivi du traitement"]], groupes: G, calc, note, attente: "Inscrivez d'abord l'âge, les fractures et les facteurs de risque." };
  if (typeof window !== "undefined" && window.VISITE) window.VISITE(window.NIVEAU2 ? window.NIVEAU2(C, window.NIVEAU2_D) : C); if (typeof module !== "undefined") module.exports = Object.assign(C, { M, NOMS: M.map(m => m.l) });
})();
