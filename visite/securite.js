/* Filet de sécurité commun aux guides de visite v2 (appelé par diagnostic.js) : il relit chaque choix et chaque ligne de conduite selon le patient.
   - écarte un médicament nommé dans les allergies (texte libre compris), un AINS contre-indiqué, une dose d'adulte avant 12 ans, un médicament contre-indiqué pendant la grossesse ;
   - retire l'AINS d'une phrase qui offre aussi l'acétaminophène, avec le motif ;
   - ajoute une mise en garde sous le choix (interactions, 65 ans et plus, allaitement) et, au besoin, le suivi dans la note.
   Il ne remplace pas les règles propres à chaque guide (D.interdit), qui passent d'abord. */
(function (r) {
  "use strict";
  const N = typeof module === "object" && module.exports, MED = N ? require("./medicaments.js") : r.MEDIC, I = "https://www.inesss.qc.ca/fileadmin/doc/INESSS/";
  const SRC = {
    zwarf: ["INESSS, protocole médical national, warfarine", "juill. 2019", I + "Ordonnances_collectives/Anticoagulotherapie/INESSS_Protocole_medical_national_Warfarine.pdf"],
    zbeers: ["American Geriatrics Society, critères de Beers", "2023", "https://assets.noviams.com/novi-file-uploads/mpa/pdfs-and-documents/AGS-2023-BEERS-Pocket-PRINTABLE-fa8c3d60.pdf"],
    zlyme: ["INESSS, maladie de Lyme, adulte", "", I + "Rapports/Biologie_medicale/Lyme_Diag-traitement/Guide_Lyme-adulte_web_FR.pdf"],
    zanti: ["Guide « Antibiotiques » (INESSS et monographies)", "", "https://morand.org/antibiotiques/"],
    zfluco: ["Monographie, fluconazole (Diflucan)", "", "https://pdf.hres.ca/dpd_pm/00085459.PDF"],
    zstat: ["Monographie, rosuvastatine (Crestor)", "", "https://pdf.hres.ca/dpd_pm/00085771.PDF"],
    zfina: ["Monographie, finastéride (Proscar)", "", "https://pdf.hres.ca/dpd_pm/00073712.PDF"],
    zdoxy: ["Monographie, doxycycline (Doxycin)", "", "https://pdf.hres.ca/dpd_pm/00086395.PDF"],
    ziso: ["Monographie, isotrétinoïne (Accutane)", "", "https://pdf.hres.ca/dpd_pm/00081681.PDF"],
    zmtx: ["Monographie, méthotrexate", "", "https://pdf.hres.ca/dpd_pm/00082063.PDF"],
    zwar2: ["Monographie, warfarine (Taro-Warfarin)", "", "https://pdf.hres.ca/dpd_pm/00084195.PDF"],
    zmiso: ["Monographie, misoprostol", "", "https://pdf.hres.ca/dpd_pm/00074575.PDF"],
    zvalp: ["Monographie, valproate (Epival)", "", "https://pdf.hres.ca/dpd_pm/00084579.PDF"],
    zcand: ["Monographie, candésartan et hydrochlorothiazide (Atacand Plus)", "", "https://pdf.hres.ca/dpd_pm/00076288.PDF"],
    zic: ["FMPE, insuffisance cardiaque", "2019", "https://trouvetaclinique.ca/guides/fmpe/pabp-insuffisance-cardiaque.pdf"],
    zdcg: ["Diabète Canada, ch. 36", "2018", "https://www.diabetes.ca/health-care-providers/clinical-practice-guidelines/chapter-36"],
    zmed: ["Merck Manual, problèmes liés aux médicaments chez l'aîné", "", "https://www.merckmanuals.com/professional/geriatrics/pharmacologic-therapy-in-older-adults/medication-related-problems-in-older-adults"],
    zibu: ["Monographie, ibuprofène et méthocarbamol (Motrin)", "", "https://pdf.hres.ca/dpd_pm/00083640.PDF"]
  };
  const net = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2019`]/g, "'").toLowerCase();
  const AINS = "\\bains\\b|ibuprof|naprox|diclof|indomet|ketorolac|celecox|meloxic|ketoprof", AAS = "\\baas\\b|\\basa\\b|aspirine|acetylsalicyl";
  /* familles : mots de l'allergie, mots du médicament proposé, nom affiché */
  const FAM = [["(?:" + AINS + "|" + AAS + "|anti-?inflam)", "(?:" + AINS + "|" + AAS + ")", "AINS ou aspirine"], ["penicil|amoxicil|clavulin|cloxacil|ampicil|piperacil", "penicil|amoxicil|cloxacil|ampicil|piperacil", "pénicilline"], ["cephalosp|cefalex|cephalex|keflex|cef[a-z]{3,}", "\\bcef[a-z]{3,}|cephalex", "céphalosporine"], ["macrolide|clarithro|azithro|erythro|biaxin|zithromax", "clarithro|azithro|erythromy", "macrolide"], ["quinolone|[a-z]+floxacin|cipro\\b|levaquin|avelox", "floxacin", "quinolone"], ["tetracycl|doxycycl|minocycl", "tetracycl|doxycycl|minocycl", "tétracycline"], ["sulfa\\b|sulfamid|sulfameth|septra|bactrim|tmp-?smx", "sulfameth|sulfasalaz|sulfacetam|tmp-?smx", "sulfamide"], ["nitrofur|macrobid", "nitrofur", "nitrofurantoïne"], ["metronid|flagyl", "metronid", "métronidazole"], ["clindamy|dalacin", "clindamy", "clindamycine"]].map(x => [new RegExp(x[0]), new RegExp(x[1], "g"), x[2]]);
  const NEG = /(?:evit|pas d|jamais|sans |cess|arret|suspend|retir|revoir|\bsi l|au lieu|apres |interaction|allergi|diminu|espac|plutot que|contre-indi|echec|intoleran|remplac|guide |risque|reference|chercher|declencheur|signaler|sevrage|inhibiteur)[^.;:]{0,60}$/;
  /* médicament réellement proposé : nommé dans le texte, hors d'une consigne d'arrêt ou d'évitement */
  const CAUSE = /^(?:declencheur|revoir|cause|signaler|medicament)/, TOPI = /topique|creme|\bgel\b|emulgel|gouttes|ophtalm|shampooing|nettoyant|poudre|vaginal/;
  const propose = (t, re) => { if (CAUSE.test(t) || /a signaler/.test(t)) return ""; for (const m of t.matchAll(re)) if (!NEG.test(t.slice(0, m.index)) && !/^[^.;:]{0,30}(?:a eviter|a cesser|contre-indiq)/.test(t.slice(m.index + m[0].length))) return m[0]; return ""; };
  const G = t => new RegExp(t, "g"), RA = G(AINS), RS = G(AAS);
  function allergies(s) {
    const t = net([s.allx, s.alu].filter(Boolean).join(", ")); if (!t.trim()) return { fam: [], ids: [] };
    const seg = t.split(/[,;\n]| et /).filter(x => x.trim() && !/^\s*(?:aucune?|nil|nka|nkda|non|0)\s*[.)]?\s*$|aucune|\bnil\b|\bnkda?\b|pas d|non allerg|(?<!in)toler/.test(x)).join(" , "), fam = FAM.filter(f => f[0].test(seg));
    return { fam, ids: MED.trouver(seg).map(x => x.id), seg };
  }
  /* raisons d'éviter un AINS, hors allergie : lues dans les signes présents (libellés des cases) et les médicaments */
  function ains(s, H, COD) {
    const L = [...H.t].map(k => COD[k] && COD[k].k ? COD[k].l : ""), a = re => L.some(l => re.test(l)), rx = (s.rx || []).some(m => m.def.cl.some(c => ["warfarine", "acoag", "aod"].includes(c)));
    return [[H.enc || a(/^Enceinte/), "grossesse"], [a(/^(?:Maladie (?:du rein|rénale)|Insuffisance rénale)/) || s.dfg != null && s.dfg < 30, "maladie du rein"], [a(/^(?:Ulcère (?:gastr|duod|ou saign)|Saignement (?:digestif|majeur ou ulc))/), "ulcère"], [a(/^Insuffisance cardiaque/), "insuffisance cardiaque"], [rx, "anticoagulant"]].filter(x => x[0]).map(x => x[1]);
  }
  /* contexte du patient, calculé une fois par conduite */
  function contexte(s, H, COD) { const al = allergies(s), rx = s.rx || [], w = c => rx.filter(m => m.def.cl.some(x => c.split(" ").includes(x)) || c.split(" ").includes(m.id)); return { s, H, al, alA: al.fam.some(f => f[2] === "AINS ou aspirine"), ai: ains(s, H, COD), w, enc: H.enc || [...H.t].some(k => COD[k] && COD[k].k && /^Enceinte/.test(COD[k].l)), alla: H.alla || [...H.t].some(k => COD[k] && COD[k].k && /^Allaite\b/.test(COD[k].l)) }; }
  const motifA = c => (c.alA ? ["allergie"] : []).concat(c.ai).slice(0, 2).join(", ");
  /* retire l'AINS d'une phrase qui offre une autre option ; null si l'AINS était la seule proposition */
  function sansAins(t, c) {
    const m = motifA(c); if (!m) return t; const n = net(t), sys = !/topique|\bgel\b|emulgel|ophtalm/.test(n); if (!propose(n, RA) || !sys && !c.alA || /pas d'ains/.test(n)) return t;
    const u = t.replace(/, ibuprofène 600 mg PO une heure avant/, "").replace(/si AINS et acétaminophène échouent/, "si l'acétaminophène échoue").replace(/(acétaminophène)((?: \([^)]*\))?) (?:ou|et) (?:un |l')?(?:ibuprofène|AINS)/i, "$1$2").replace(/(?:ibuprofène|AINS) (?:ou|et) (acétaminophène)/i, (x, y) => /^[A-Z]/.test(x) ? "Acétaminophène" : y).replace(/^(Exercice régulier) et AINS\b/, "$1");
    if (u === t || propose(net(u), RA)) return null; return u.replace(/\.$/, "") + (/une heure avant/.test(t) ? "" : " ; pas d'AINS (" + m + ")");
  }
  const GR = [[/fluconaz(?!.*(?:creme|topique))/, "zfluco", "Grossesse : à éviter, sauf infection grave"], [/statine\b/, "zstat", "Grossesse : non recommandée"], [/finasteride|dutasteride/, "zfina"], [/doxycycl|minocycl|(?:^|[^a-z])tetracycl/, "zdoxy", "Grossesse : à éviter"], [/isotretinoine/, "ziso"], [/methotrexate/, "zmtx"], [/warfarine/, "zwar2"], [/misoprostol/, "zmiso", "Grossesse : à ne pas utiliser"], [/valpro/, "zvalp", "Grossesse : à éviter"], [/\b(?:rami|perindo|lisino|enala|quina|fosino|trandola)pril/, "zdcg"], [/(?:cande|valsa|irbe|losa|telmi|olme)sartan/, "zcand"]];
  const DOSE = /\d[\d ,.]*(?:a \d[\d ,.]*)?\s*(?:mg|g|mcg|unites)\b/, VOIE = /\b(?:po|sc|im|iv|sl|bid|tid|qid|die|hs|prn|par jour|intranasal|sous la langue|a croquer|timbre)\b/;
  const INT = [
    [/fluconaz(?!.*dose unique)|itraconaz|clarithro|erythromy|(?:cipro|levo|moxi)floxacin(?!.*gouttes)/, "warfarine", "Avec la warfarine : le RNI augmente ; le contrôler 4 à 5 jours après le début.", "zwarf", "RNI 4 à 5 jours après le début (warfarine)"],
    [/(?:metronidazole|sulfameth|tmp-?smx)(?!.*(?:gel|creme|topique))/, "warfarine", "Avec la warfarine : réduire sa dose dès le début et contrôler le RNI 4 à 5 jours après.", "zwarf", "warfarine à réduire dès le début, RNI 4 à 5 jours après"],
    [/tramadol/, "warfarine", "Avec la warfarine : RNI et risque de saignement augmentés ; RNI 4 à 5 jours après le début.", "zwarf", "RNI 4 à 5 jours après le début (warfarine)"],
    [/acetaminophene.*(?:\b1 g\b|1000 mg|[34] g)/, "warfarine", "Avec la warfarine : le RNI peut monter à plus de 2 g d'acétaminophène par jour.", "zwarf"],
    [/clarithro|azithro|erythromy/, "amiodarone antipsy atc citalopram escitalopram", "Allongement du QT possible avec : ", "zanti", "", 1], [/clarithro|azithro|erythromy/, "colchicine digoxine dabigatran edoxaban", "Interaction avec : ", "zanti", "", 1], [/clarithro|erythromy/, "simvastatine valproate phenytoine", "Interaction avec : ", "zanti", "", 1],
    [/sulfameth|tmp-?smx/, "ieca ara arni arm", "Risque d'hyperkaliémie avec : ", "zanti", "", 1], [/sulfameth|tmp-?smx/, "sulfonyluree digoxine memantine", "Interaction avec : ", "zanti", "", 1], [/doxycycl|(?:^|[^a-z])tetracycl/, "fer calcium", "Espacer les prises de : ", "zanti", "", 1]
  ];
  const AINE = [[/hydroxyz|dimenhydr|diphenhydr|doxylam/, "65 ans et plus : à éviter (chutes, confusion, effets anticholinergiques)."], [/amitript|nortript|imipram/, "65 ans et plus : à éviter (effets anticholinergiques, sédation, hypotension orthostatique)."], [/\b(?:loraz|diaz|clonaz|oxaz|temaz|alpraz)epam|alprazolam|zopiclone|zolpidem/, "65 ans et plus : à éviter (chutes, fractures, confusion)."], [/metoclopr/, "65 ans et plus : à éviter, sauf gastroparésie (dyskinésie tardive)."], [/cyclobenz/, "65 ans et plus : à éviter (sédation, chutes)."], [new RegExp(AINS), "65 ans et plus : pas d'usage prolongé sans protection gastrique."]];
  /* choix : { non: {t, s} } s'il est écarté, sinon { l, d, note, av: [[texte, source]], nt } ; adulte = même choix calculé à 40 ans, sans poids */
  function choix(c, x, f, D, adulte) {
    const s = x.s, note = c.note || c.l + (c.d ? " : " + c.d : ""), lab = net(c.l + " : " + (c.note || "")), t = net(c.l + " : " + (c.note || "") + " : " + (c.d || "")), urg = /^(?:transfert|9-?1|hopital|urgence|garder|maintenir|cesser|arret|revoir|retirer|eviter|reference|consultation|demande)/.test(net(c.l)), o = { l: c.l, d: c.d, note: c.note, av: [] };
    if (urg) return o;
    for (const g of x.al.fam) if (propose(t, g[1])) { if (g[2] === "AINS ou aspirine") { const l = sansAins(c.l, x), n = c.note ? sansAins(c.note, x) : undefined; if (l && l !== c.l && n !== null) { Object.assign(o, { l, note: n, d: c.d && propose(net(c.d), RA) ? "" : c.d }); continue; } } return { non: { t: "Allergie inscrite : " + g[2] + (s.allx || s.alu ? " (" + String(s.allx || s.alu).trim().slice(0, 60) + ")" : ""), s: "" } }; }
    const id = x.al.ids.find(i => MED.trouver(c.l + " " + (c.note || "")).some(y => y.id === i && !NEG.test(net(c.l + " " + (c.note || "")).slice(0, y.i)))); if (id) return { non: { t: "Allergie inscrite : " + MED.P[id].n, s: "" } };
    if (x.ai.length && propose(t, RA) && !/topique|\bgel\b|emulgel/.test(t)) { const l = sansAins(c.l, x), n = c.note ? sansAins(c.note, x) : undefined; if (l === null || n === null || l === c.l && !(n && n !== c.note)) { if (!x.alA) return { non: { t: "AINS à éviter : " + x.ai.slice(0, 2).join(", "), s: x.ai[0] === "anticoagulant" ? "zwarf" : x.ai[0] === "insuffisance cardiaque" ? "zic" : "zibu" } }; } else Object.assign(o, { l, note: n, d: c.d && propose(net(c.d), RA) ? "" : c.d }); }
    if (x.enc && f.id !== "ppa") { const g = !TOPI.test(t) && GR.find(y => propose(lab, G(y[0].source))); if (g) return { non: { t: g[2] || "Contre-indiqué pendant la grossesse", s: g[1] || "" } }; }
    if (x.alla) { if (propose(lab, /isotretinoine/g)) return { non: { t: "Contre-indiqué pendant l'allaitement", s: "ziso" } }; if (propose(lab, /doxycycl|minocycl|(?:^|[^a-z])tetracycl/g)) { if (/semaines|mois/.test(t)) return { non: { t: "Allaitement : tétracycline acceptable à court terme seulement", s: "zlyme" } }; o.av.push(["Allaitement : acceptable à court terme, après discussion éclairée.", "zlyme"]); } }
    const dose = net(note), med = DOSE.test(dose) && VOIE.test(dose) && MED.trouver(note).length > 0;
    if (D.adulte && s.age != null && s.age < 18 && med) return { non: { t: "Guide bâti pour l'adulte : dose non validée avant 18 ans", s: "" } };
    if (s.age != null && s.age < 12 && med && !c.enf && adulte && adulte.has(note)) return { non: { t: "Dose d'adulte : vérifier la dose de l'enfant", s: "" } };
    INT.forEach(([re, cl, tx, src, nt, nom]) => { const m = x.w(cl); if (m.length && !TOPI.test(t) && propose(src === "zwarf" && /dose unique/.test(t) ? t : lab, G(re.source))) { o.av.push([tx + (nom ? m.map(y => y.def.n).join(", ") + "." : ""), src]); if (nt) o.nt = nt; } });
    if (s.age >= 65 && f.id !== "pal") AINE.forEach(([re, tx]) => { if (propose(net(o.note || o.l), G(re.source)) && !TOPI.test(t) && !/une heure avant/.test(t)) o.av.push([tx, "zbeers"]); });
    if (x.ai.includes("insuffisance cardiaque") && propose(lab, /verapamil|diltiazem|nifedipine|felodipine/g)) return { non: { t: "Insuffisance cardiaque : à éviter", s: "zic" } };
    if (x.ai.includes("maladie du rein") && propose(lab, /gabapentin/g)) { o.av.push(["Maladie du rein : dose à ajuster, éliminé par le rein.", "zmed"]); o.nt = "dose à ajuster selon la fonction rénale"; }
    if (x.enc && propose(lab, /colchicine/g)) o.av.push(["Grossesse : innocuité non vérifiée ici ; consulter une référence avant de prescrire.", ""]);
    return o;
  }
  /* ligne de conseil : texte corrigé, ou "" si elle ne tient plus */
  function ligne(t, x) { if (!motifA(x)) return t; const u = sansAins(t, x); if (u === null) return ""; return x.alA && propose(net(u), RS) && !/urgence|transfert|guide/i.test(u) ? "" : u; }
  /* guides à cartes (HTA, diabète, MPOC…) : retire les cartes et les choix qui contiennent un médicament inscrit dans les allergies, et les range avec les écartés.
     Classe entière écartée seulement quand l'INESSS l'écrit : IECA et ARA (protocole 628002, p. 5), sulfonylurées (protocole des antidiabétiques, p. 9). */
  const morceaux = t => net(t).replace(/\bhctz\b/g, "hydrochlorothiazide").split(/\s*(?:\/|,| et | ou |\()\s*/).map(x => x.trim()).filter(x => x.length > 3);
  function filtrer(x, txt, src) {
    const al = allergies({ allx: txt }); if (!al.seg || !x) return x;
    const cl = c => al.ids.some(i => MED.P[i].cl.includes(c)), comp = new Set(al.ids.flatMap(i => morceaux(MED.P[i].n))), brut = (al.seg.match(/[a-z]{7,}/g) || []), dit = String(txt).trim().slice(0, 60), a = re => re.test(al.seg);
    const ieca = cl("ieca") || a(/\bieca\b|inhibiteurs? de l'eca/), ara = cl("ara") || a(/\bara\b/), angio = al.seg.split(" , ").some(z => /angi[oœ]|gonfl|\boedeme|œdeme/.test(z) && (/\bieca\b|\bara\b/.test(z) || MED.trouver(z).some(y => MED.P[y.id].cl.some(k => k === "ieca" || k === "ara")))), su = cl("sulfonyluree") || a(/sulfonyluree/), RAS = src && src.pmn && /628002/.test(src.pmn[0]), DB = src && src.pmn && /628004/.test(src.pmn[0]);
    const mot = t => { const n = net(t), ids = MED.trouver(t).filter(y => !NEG.test(n.slice(0, y.i))).map(y => MED.P[y.id]), f = al.fam.find(g => propose(n, g[1])); const m = ids.flatMap(p => morceaux(p.n)).concat(ids.length ? [] : morceaux(t)).find(y => comp.has(y) || brut.some(z => y.split(" ").includes(z)));
      if (m || f) return { n: "ci", t: "Allergie ou intolérance inscrite : " + dit + "." };
      const c = k => ids.some(p => p.cl.includes(k)) || k === "ieca" && /\bieca\b/.test(n) && !/(?:avec|sous|sans) l?'? ?(?:ieca|un ieca)/.test(n) && !(!angio && /\bara\b/.test(n)) || k === "ara" && /\bara\b/.test(n) && !(!angio && /\bieca\b/.test(n)); if (((ieca || ara) && angio && (c("ieca") || c("ara")))) return { n: "ci", t: "Angiœdème inscrit avec un IECA ou un ARA : les deux classes sont contre-indiquées" + (RAS ? "." : " (INESSS, protocole 628002, p. 5)."), s: RAS ? "pmn#5" : undefined };
      if (ieca && c("ieca") || ara && c("ara")) return { n: "ci", t: "Réaction inscrite à un " + (ieca && c("ieca") ? "IECA" : "ARA") + " : " + dit + ".", s: RAS ? "pmn#5" : undefined };
      if (DB && su && c("sulfonyluree")) return { n: "ci", t: "Allergie inscrite à une sulfonylurée.", s: "pmn#9" }; return null; };
    const ec = []; (x.options || []).forEach(g => { g.cartes = g.cartes.filter(c => { const m = mot(c.t); if (m) ec.push({ t: c.t, m: [m] }); else if (DB && a(/sulfamid|\bsulfas?\b/) && MED.trouver(c.t).some(y => MED.P[y.id].cl.includes("sulfonyluree"))) c.m = [{ n: "prec", t: "Allergie aux sulfamides inscrite : précaution.", s: "pmn#9" }].concat(c.m || []); return !m; }); });
    (x.etapes || []).forEach(e => { if (e.choix) e.choix = e.choix.filter(c => { if (/^(?:cesser|arret|eviter|suspend|diminu|reduire|sevr|verifi|dos|revoir|analyse|bilan)/.test(net(c.l))) return true; const q = c.note || c.l, m = mot(/^remplac/i.test(q) && / par /.test(q) ? q.split(/ par /).pop() : q); if (m) ec.push({ t: c.l, m: [m] }); return !m; }); });
    if (ec.length) { const vus = new Set((x.ecartes || []).map(e => e.t)); const G = new Map(); ec.filter(e => !vus.has(e.t) && vus.add(e.t)).forEach(e => { const k = e.m[0].t; if (!G.has(k)) G.set(k, { t: [], m: e.m }); G.get(k).t.push(e.t); });
      x.ecartes = [...G.values()].map(e => ({ t: e.t.length > 4 ? e.t.slice(0, 3).join(", ") + " et " + (e.t.length - 3) + " autres" : e.t.join(", "), m: e.m })).concat(x.ecartes || []); x.etapes = (x.etapes || []).filter(e => !e.choix || e.choix.length || e.d); x.options = (x.options || []).filter(g => g.cartes.length); } return x;
  }
  const M = { SRC, contexte, choix, ligne, allergies, filtrer }; if (N) module.exports = M; else r.SECUR = M;
})(typeof self !== "undefined" ? self : globalThis);
