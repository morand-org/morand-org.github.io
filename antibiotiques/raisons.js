/* Antibiotiques courants : une fonction par raison de consultation. Elle reçoit le patient (p) et rend ce que dit le guide de l'INESSS :
   b = messages (stop : antibiotique non recommandé; att : à ne pas manquer; info), g = groupes d'options, fin = suivi. */
(function (racine, fabrique) {
  if (typeof module === "object" && module.exports) module.exports = fabrique(require("./donnees.js")); else racine.ATB_RAISONS = fabrique(racine.ATB);
})(typeof self !== "undefined" ? self : this, function (X) {
  "use strict";
  const { A, K, D, T, O, C, Z5, Z5K, G, ORDRE, ALPHA, EGAL, URI, ALL, SEC, DER, IV, mix } = X;
  const stop = t => ({ n: "stop", t }), att = t => ({ n: "att", t }), info = t => ({ n: "info", t });
  const a18 = "Le guide de l'INESSS vise l'adulte : aucune dose pédiatrique.";
  const J = (j, d) => ({ j, d });
  const azi = { n: "Émergence de résistance plus fréquente qu'avec la clarithromycine (Vanderkooi)." };
  const f71 = "Formulation 7:1, mieux tolérée.";
  const hors = q => mix(q, {});

  const RAISONS = [];
  const R = x => RAISONS.push(x);

  /* ================================================================= ORL */
  R({ id: "oma", g: "ORL", n: "Otite moyenne aiguë (OMA)", s: ["oma"], mots: "otite oma oreille tympan otalgie", enf: true,
    vars: [["ns", "Non perforée, non sévère"], ["sev", "Sévère (otalgie de plus de 48 h ou fièvre de 39 °C ou plus)"], ["perf", "Perforée"], ["echec", "Échec après 48 à 72 h"], ["tubes", "Tubes avec otorrhée légère"]],
    c: [["atb30", "Antibiotique dans les 30 derniers jours"], ["conj", "Conjonctivite purulente"], ["vom", "Vomissements importants ou prise orale impossible"], ["tc", "Anomalie de la tête et du cou"], ["ec2", "Échec sous amox-clav", ["echec"]]], k: ["imm", "card", "pulm"],
    f(p) {
      if (p.age != null && !p.enf) return { b: [stop("Le guide de l'INESSS vise l'enfant de 3 mois et plus. Aucune dose adulte n'y figure.")], g: [] };
      if (p.v === "tubes") return { g: [G("Traitement topique", [O("cipronem", T("BID dans le conduit auditif, jusqu'à 2 jours sans écoulement"))], ORDRE)] };
      const b = [], sev = p.v === "sev" || p.v === "perf", petit = p.age != null && p.age < 2;
      if (p.age != null && p.age < 0.25) b.push(att("Moins de 3 mois : hors du guide. Consultation urgente si la température atteint 38 °C."));
      const risque = p.t.has("imm") || p.t.has("card") || p.t.has("pulm") || p.c.has("tc");
      if (p.v === "ns" && (p.age == null || p.age >= 0.5) && !risque) b.push(info("Observation de 48 h possible avec l'accord des parents (6 mois et plus, sans facteur de risque)."));
      const d10 = petit || sev || p.v === "echec", d = p.age == null && !sev && p.v !== "echec" ? J(10, "10 jours avant 2 ans; 5 à 7 jours dès 2 ans") : d10 ? J(10, "10 jours") : J(5, "5 à 7 jours");
      const amox = O("amox", K(90, "BID", 2000, d.j), { d: d.d, n: "45 mg/kg/jour divisé TID possible sans facteur de risque de résistance." });
      const clav = O("amoxclav", K(90, "BID", 1500, d.j), { d: d.d, n: f71 });
      const moitie = C([["amox", K(45, "BID", 750, d.j)], ["amoxclav", K(45, "BID", 750, d.j)]], { d: d.d, n: "Combinaison qui diminue les effets indésirables (équivalent 14:1)." });
      const ctx = (t, j) => O("ceftriaxone", D(50, "DIE", 1000, j, { voie: "IM ou IV" }), { d: t });
      const gr = [];
      if (p.v === "echec") {
        if (p.c.has("ec2")) gr.push(G("2e intention, après échec de l'amox-clav", [ctx("3 jours", 3)], ORDRE));
        else gr.push(G("2e intention, après échec de l'amoxicilline", [clav, moitie, ctx("3 jours", 3)], EGAL));
        b.push(info("Vérifier d'abord l'adhésion au traitement."));
      } else {
        if (p.c.has("vom")) gr.push(G("Prise orale impossible", [ctx("1 à 3 jours", 1)], ORDRE));
        if (p.c.has("atb30") || p.c.has("conj")) gr.push(G("1re intention : antibiotique récent ou conjonctivite purulente", [clav, moitie], EGAL));
        else gr.push(G("1re intention", [amox], ORDRE));
      }
      const ce = J(d.j, d.d);
      gr.push(G("Allergie à une pénicilline : céphalosporine", [O("cefurox", K(30, "BID", 500, ce.j), { d: ce.d }), O("cefprozil", K(30, "BID", 500, ce.j), { d: ce.d }), !p.c.has("vom") && p.v !== "echec" && ctx("1 à 3 jours", 1)], mix(EGAL, ALL)));
      gr.push(G("Si aucune bêta-lactamine n'est possible", [O("clarithro", K(15, "BID", 500, ce.j), { d: ce.d }), O("azithro", Z5K, { d: "5 jours" })], mix(EGAL, ALL)));
      return { b, g: gr, fin: ["Soulager la douleur; ni décongestionnant ni antihistaminique.", "Réévaluer sans réponse après 48 à 72 h.", "ORL : échec de la 2e intention, plus de 4 épisodes en 6 mois ou 6 par année, perforation de plus de 6 semaines."] };
    } });

  R({ id: "pharyngite", g: "ORL", n: "Pharyngite à streptocoque du groupe A", s: ["pharyngite"], mots: "angine amygdalite gorge strep sga scarlatine",
    vars: [["pos", "Test rapide ou culture positif"], ["att", "Test non fait ou en attente"]],
    f(p) {
      const b = p.v === "att" ? [stop("Attendre un test rapide ou une culture positifs, sauf symptômes très sévères, scarlatine, complication (abcès, adénite) ou antécédent de rhumatisme articulaire aigu.")] : [];
      const e = p.enf;
      return { b, g: [
        G("1re intention", [
          e ? O("penv", K(50, "BID", 600, 10), { n: "Premier choix : efficacité et innocuité. Protocole national 2025 : 300 mg BID jusqu'à 27 kg, 600 mg BID au-delà." }) : O("penv", A(600, "BID", 10), { n: "Premier choix : efficacité et innocuité." }),
          e ? O("amox", K(50, "BID", 500, 10), { n: "Ou 50 mg/kg DIE (maximum 1000 mg). Semble aussi efficace chez l'enfant." }) : O("amox", A(500, "BID", 10), { n: "Ou 1000 mg DIE." })], mix(ORDRE, { pourquoi: "La pénicilline V demeure le premier choix de l'INESSS." })),
        G("Allergie à une pénicilline : céphalosporine", e ? [O("cephalexine", K(50, "BID", 500, 10))] : [O("cefadroxil", A(1000, "DIE", 10)), O("cephalexine", A(500, "BID", 10))], mix(EGAL, ALL)),
        G("Si aucune bêta-lactamine n'est possible", e ? [O("clarithro", K(15, "BID", 250, 10)), O("azithro", D(12, "DIE", 500, 5))] : [O("clarithro", A(250, "BID", 10)), O("azithro", Z5, { d: "5 jours" }), O("clinda", A(300, "TID", 10))], mix(EGAL, ALL))],
        fin: ["Retour à l'école ou en garderie après 24 h de traitement.", "Débuté dans les 9 jours, le traitement prévient le rhumatisme articulaire aigu.", "Sans réponse après 48 à 72 h : vérifier l'adhésion et revoir le diagnostic."] };
    } });

  R({ id: "sinus", g: "ORL", n: "Rhinosinusite aiguë bactérienne", s: ["sinus-ad", "sinus-enf"], mots: "sinusite sinus",
    vars: [["leg", "Légère, ou moins de 10 jours"], ["mod", "Modérée"], ["imp", "Importante"], ["echec", "Échec de la 1re intention"]],
    c: [["resist", "Risque de résistance : enfant en garderie, tabac, plus de 65 ans", null, "ad"], ["front", "Sinusite frontale ou sphénoïdale", null, "ad"], ["atb30", "Antibiotique dans les 30 derniers jours", null, "enf"]], k: ["imm"], r3m: true,
    f(p) {
      const b = [], g = [];
      if (p.enf) {
        const d = { j: 10, d: "10 à 14 jours, dont 5 après la fin des symptômes" };
        const clav = O("amoxclav", K(90, "BID", 1500, 10), { d: d.d, n: f71 }), moitie = C([["amox", K(45, "BID", 750, 10)], ["amoxclav", K(45, "BID", 750, 10)]], { d: d.d });
        if (p.v === "leg") b.push(info("Confirmer d'abord l'origine bactérienne; la plupart des rhinosinusites sont virales."));
        if (p.v === "echec") g.push(G("2e intention, après échec de l'amoxicilline", [clav, moitie], EGAL)), b.push(info("Échec de l'amox-clav : revoir le diagnostic, chercher une complication, consulter."));
        else if (p.c.has("atb30")) g.push(G("1re intention : antibiotique récent", [clav, moitie], EGAL));
        else g.push(G("1re intention", [O("amox", K(90, "BID", 2000, 10), { d: d.d, n: "45 mg/kg/jour divisé TID possible sans facteur de risque de résistance." })], ORDRE));
        g.push(G("Allergie à une pénicilline : céphalosporine", [O("cefurox", K(30, "BID", 500, 10), { d: d.d }), O("cefprozil", K(30, "BID", 500, 10), { d: d.d })], mix(EGAL, ALL)));
        g.push(G("Si aucune bêta-lactamine n'est possible", [O("clarithro", K(15, "BID", 500, 10), { d: d.d })], mix(ORDRE, ALL)));
        return { b, g, s: "sinus-enf", fin: ["Réévaluer sans réponse après 48 à 72 h."] };
      }
      if (p.v === "leg") b.push(stop("Atteinte légère : traitement de soutien seulement (analgésique, irrigation nasale saline)."));
      if (p.v === "mod") b.push(info("Atteinte modérée : observation de 48 à 72 h possible avant l'antibiotique."));
      const clav = O("amoxclav", A(875, "BID", 7), { n: "Ou 500/125 mg TID. " + f71 });
      const fort = p.c.has("resist") || p.c.has("front") || p.t.has("imm");
      if (p.v === "echec") g.push(G("2e intention", [clav, O("levo", A(500, "DIE", 10)), O("moxi", A(400, "DIE", 5))], ALPHA));
      else g.push(G(fort ? "1re intention : résistance, immunosuppression ou sinusite frontale" : "1re intention", [fort ? clav : O("amox", A(500, "TID", 5))], ORDRE));
      g.push(G("Allergie à une pénicilline : céphalosporine", [O("cefixime", A(400, "DIE", 10)), O("cefurox", A(250, "BID", 7))], mix(EGAL, ALL)));
      g.push(G("Si aucune bêta-lactamine n'est possible", [O("clarithro", A(500, "BID", 7)), O("clarithroxl", A(1000, "DIE", 7)), O("doxy", A(100, "BID", 10)), O("tmpsmx", A(160, "BID", 7), { n: "N'est plus recommandé en traitement empirique; option de remplacement seulement en cas d'allergie." })], mix(EGAL, ALL)));
      return { b, g, s: "sinus-ad", fin: ["L'azithromycine n'a pas d'indication.", "Réévaluer sans amélioration après 72 à 96 h.", "ORL : complication, plus de 3 épisodes par année ou symptômes de plus de 8 semaines."] };
    } });

  /* ================================================================= Poumon */
  R({ id: "bronchite", g: "Poumon", n: "Bronchite aiguë", s: ["bronchite"], mots: "bronchite toux 14 jours",
    vars: [["court", "Toux de 3 semaines ou moins"], ["long", "Toux de plus de 3 semaines"]], c: [["comor", "Comorbidités majeures"]],
    f(p) {
      if (p.enf) return { b: [stop("La plupart des bronchites aiguës sont virales. Le guide de l'INESSS ne donne aucune dose pédiatrique.")], g: [] };
      const ok = p.v === "long" || p.c.has("comor") || p.age >= 75;
      const b = ok ? [att("Antibiotique possible, selon le jugement clinique : comorbidités majeures, toux de plus de 3 semaines ou 75 ans et plus.")] : [stop("Antibiotique non recommandé chez une personne en santé : plus de 90 % des bronchites sont virales et la toux dure souvent 2 à 3 semaines.")];
      if (p.v === "long") b.push(info("Toux de plus de 3 semaines : penser à la coqueluche et réévaluer."));
      return { b, g: [G(ok ? "Si un antibiotique est retenu" : "Si un antibiotique est tout de même retenu", [O("clarithro", A(500, "BID", 5)), O("clarithroxl", A(1000, "DIE", 5)), O("azithro", Z5, mix({ d: "5 jours" }, azi)), O("doxy", A(100, "BID", 7))], mix(EGAL, ok ? {} : { k: "non" }))],
        fin: ["Fièvre ou auscultation anormale : radiographie, voir pneumonie.", "Spécialiste : toux de plus de 6 semaines malgré une thérapie, ou plus de 3 bronchites par année."] };
    } });

  R({ id: "coqueluche", g: "Poumon", n: "Coqueluche suspectée", s: ["bronchite"], mots: "coqueluche pertussis quinte",
    f(p) {
      if (p.enf) return { b: [att("Le guide de l'INESSS ne donne que des doses adultes. Maladie à déclaration obligatoire.")], g: [] };
      return { b: [att("Maladie à déclaration obligatoire (MADO).")], g: [G("Macrolide à proposer", [O("clarithro", A(500, "BID", 7)), O("clarithroxl", A(1000, "DIE", 7)), O("azithro", Z5, mix({ d: "5 jours" }, azi))], EGAL), G("Autre option du guide", [O("tmpsmx", A(160, "BID", 7))], mix(ORDRE, ALL, { si: "mac" }))],
        fin: ["Suspecter si plus d'un facteur : toux coqueluchoïde, toux de plus de 3 semaines, vomissements après la toux, exposition, vaccin absent ou à rappeler."] };
    } });

  R({ id: "pac", g: "Poumon", n: "Pneumonie acquise en communauté", s: ["pac-ad", "pac-enf"], mots: "pneumonie pac poumon",
    vars: [["bac", "1re intention"], ["aty", "Atypique", "enf"], ["vir", "Virale", "enf"], ["echec", "Échec après 72 h"]],
    c: [["comor", "Maladie chronique du cœur, du poumon, du foie ou du rein, ou chimiothérapie", null, "ad"], ["hib", "Non vacciné contre Hib", null, "enf"], ["atb30", "Antibiotique dans les 30 derniers jours", null, "enf"]], k: ["imm", "db", "card", "pulm"], r3m: "pac",
    f(p) {
      if (p.enf) {
        const d = "7 à 10 jours", b = [];
        if (p.v === "vir") return { b: [stop("Pneumonie virale : aucun antibiotique.")], g: [], s: "pac-enf" };
        const mac = [O("clarithro", K(15, "BID", 500, 7), { d }), O("azithro", Z5K, { d: "5 jours" })];
        if (p.v === "aty") return { b, g: [G("1re intention, pneumonie atypique", mac, EGAL)], s: "pac-enf" };
        if (p.v === "echec") b.push(att("Réévaluer l'enfant : complication, adhésion et besoin d'hospitalisation."));
        const large = p.c.has("atb30") || p.c.has("hib");
        return { b, s: "pac-enf", g: [
          G(large ? "1re intention : antibiotique récent ou non vacciné contre Hib" : "1re intention", large ? [O("amoxclav", K(90, "TID", 1000, 7), { d, n: f71 }), C([["amox", K(45, "TID", 500, 7)], ["amoxclav", K(45, "TID", 500, 7)]], { d })] : [O("amox", K(90, "TID", 1000, 7), { d, n: "BID possible si l'adhésion est à risque." })], large ? EGAL : ORDRE),
          G("Allergie à une pénicilline : céphalosporine", [O("cefurox", K(30, "BID", 500, 7), { d }), O("cefprozil", K(30, "BID", 500, 7), { d, n: "Non homologué pour la pneumonie, mais couramment prescrit." })], mix(EGAL, ALL)),
          G("Si aucune bêta-lactamine n'est possible", mac, mix(EGAL, ALL))], fin: ["À l'âge scolaire, un macrolide peut s'ajouter si une pneumonie atypique ne peut être exclue."] };
      }
      const cpx = p.c.has("comor") || ["imm", "db", "card", "pulm"].some(k => p.t.has(k)) || p.r.size > 0 || (p.cl != null && p.cl < 60), g = [], b = [info("Évaluer la sévérité (CRB-65) avant un traitement à la maison.")];
      const z = ["azithro", Z5], duo = (m, ph) => [C([[m, ph], ["clarithro", A(500, "BID", 7)]]), C([[m, ph], ["clarithroxl", A(1000, "DIE", 7)]]), C([[m, ph], z], { d: "7 jours, azithromycine 5 jours" }), C([[m, ph], ["doxy", A(100, "BID", 7)]])];
      const sante = [O("clarithro", A(500, "BID", 7)), O("clarithroxl", A(1000, "DIE", 7)), O("azithro", Z5, mix({ d: "5 jours" }, azi)), O("doxy", A(100, "BID", 7)), O("amox", A(1000, "TID", 7), { n: "Couvre surtout S. pneumoniae, pas les bactéries atypiques." })];
      const bi = duo("amox", A(1000, "TID", 7)).concat(duo("amoxclav", A(875, "BID", 7)));
      const resp = [O("levo", A(500, "DIE", 7), { n: "Ou 750 mg DIE 5 jours." }), O("moxi", A(400, "DIE", 7))];
      const nf = "Fluoroquinolone : seulement si aucun autre traitement n'est possible.";
      if (p.v === "echec") {
        b.push(att("Sans amélioration ou aggravation après 72 h : changer l'antibiotique ou hospitaliser selon la sévérité."));
        if (cpx) g.push(G("2e intention, avec comorbidités", resp, EGAL));
        else g.push(G("2e intention : une classe différente", sante, mix(EGAL, { classe: true })), G("Ou une bithérapie", bi, EGAL)), b.push(info("Après un macrolide, préférer une pénicilline à une tétracycline (résistance croisée)."));
      } else if (cpx) g.push(G("1re intention : comorbidités ou antibiotique depuis moins de 3 mois", bi, EGAL));
      else g.push(G("1re intention, personne en santé", sante, EGAL));
      if (cpx || p.v === "echec") {
        g.push(G("Allergie à une pénicilline : céphalosporine et macrolide ou doxycycline", ["cefurox", "cefadroxil", "cefprozil"].flatMap(m => duo(m, A(500, "BID", 7))), mix(EGAL, ALL)));
        if (p.v !== "echec" || !cpx) g.push(G("Si aucune bêta-lactamine n'est possible", resp, mix(EGAL, ALL, { note: nf })));
      }
      return { b, g, s: "pac-ad", fin: ["La fièvre devrait céder en 3 jours; la toux et la dyspnée, en 4 semaines.", "Radiographie de contrôle à 8 semaines si risque de néoplasie (fumeur ou ex-fumeur d'âge moyen)."] };
    } });

  R({ id: "eampoc", g: "Poumon", n: "Exacerbation aiguë de la MPOC", s: ["mpoc", "pmn-mpoc"], mots: "mpoc eampoc emphysème expectorations purulentes",
    vars: [["leg", "Légère ou non bactérienne"], ["fai", "Modérée ou sévère, risque d'échec faible"], ["ele", "Modérée ou sévère, risque d'échec élevé"], ["echec", "Échec de la 1re intention"]], c: [["pseudo", "P. aeruginosa suspecté"], ["pseudoc", "P. aeruginosa identifié à la culture"], ["elev", "Risque élevé", ["echec"]]], r3m: true,
    f(p) {
      if (p.enf) return { b: [stop(a18)], g: [] };
      const b = [], g = [], d = "5 jours (5 à 7)";
      if (p.v === "leg") return { b: [stop("Antibiotique réservé à l'exacerbation présumée bactérienne, modérée ou sévère. Optimiser les bronchodilatateurs.")], g: [] };
      b.push(info("Risque élevé : 2 épisodes ou plus par an ou une hospitalisation, comorbidité majeure, VEMS sous 50 %, hypoxémie ou hypercapnie."));
      if (p.c.has("pseudoc")) g.push(G("P. aeruginosa identifié", [O("cipro", A(750, "BID", 7), { d: "7 à 10 jours" })], ORDRE));
      const clav = O("amoxclav", A(875, "BID", 5), { d, n: f71 }), lev = O("levo", A(750, "DIE", 5), { d, n: "Si P. aeruginosa est suspecté." });
      if (p.v === "fai") g.push(
        G("1re intention, risque faible", [O("amox", A(1000, "TID", 5), { d }), O("azithro", Z5, mix({ d: "5 jours" }, azi)), O("clarithro", A(500, "BID", 5), { d }), O("clarithroxl", A(1000, "DIE", 5), { d }), O("doxy", A(100, "BID", 5), { d }), O("tmpsmx", A(160, "BID", 5), { d })], ALPHA),
        G("Autres options, risque accru de C. difficile", [O("cefprozil", A(500, "BID", 5), { d, n: "Non homologué pour l'EAMPOC, mais couramment prescrit." }), O("cefurox", A(500, "BID", 5), { d })], ALPHA));
      else if (p.v === "ele") g.push(G("1re intention, risque élevé", p.c.has("pseudo") ? [lev] : [clav, lev], ORDRE));
      else if (p.c.has("elev")) b.push(att("Risque élevé et échec : réévaluation médicale, recherche du pathogène et avis d'un spécialiste au besoin."));
      else g.push(G("2e intention, risque faible", p.c.has("pseudo") ? [lev] : [clav, lev], ORDRE));
      return { b, g, s: "mpoc", fin: ["Changer de classe d'antibiotique d'un épisode à l'autre.", "Corticostéroïde associé selon le guide : prednisone 50 mg DIE 5 jours (25 mg si personne frêle ou à risque)."] };
    } });

  /* ================================================================= Urinaire */
  const uri14 = p => p.age != null && p.age < 14 ? { b: [stop("Le guide de l'INESSS vise les 14 ans et plus.")], g: [] } : null;
  const fqn = "Une autre classe si fluoroquinolone dans les 3 à 6 derniers mois.";
  const clm = p => ({ b: [att("Grossesse : exclue du guide de l'INESSS. Options du guide de l'Hôpital Charles-Le Moyne (hors INESSS).")], s: "clm",
    g: [G("Cystite de la grossesse", [O("cefadroxil", A(500, "BID", 5), { d: "5 à 7 jours" }), O("nitro", A(100, "BID", 5), { d: "5 à 7 jours", n: "À éviter à terme." }), O("fosfo", A(3000, "DIE", 1), { d: "une dose unique" })], EGAL)] });
  R({ id: "cystite", g: "Urinaire", n: "Cystite aiguë", s: ["urinaire", "urinaire-pmn"], mots: "cystite infection urinaire iu dysurie",
    vars: [["f", "Femme, non compliquée"], ["fc", "Femme, compliquée ou à risque"], ["h", "Homme"]], c: [["ech", "Échec de la 1re intention"]], k: ["dbnc", "imm", "dysph"],
    f(p) {
      const x = uri14(p); if (x) return x;
      if (p.g) return clm(p);
      const b = [], g = [], h = p.v === "h", cp = h || p.v === "fc" || p.t.has("dbnc") || p.t.has("imm") || (p.cl != null && p.cl < 30);
      if (!h && p.v === "f" && cp) { b.push(info("Facteur de complication présent (clairance, immunosuppression ou diabète mal contrôlé) : traitée comme une cystite compliquée.")); p.vl = "Femme, compliquée ou à risque"; } else p.vl = null;
      const d7 = "7 jours (7 à 10)";
      const beta = h || cp ? { j: 7, d: d7 } : { j: 5, d: "5 jours (5 à 7)" };
      const bl = [O("amoxclav", A(875, "BID", beta.j), { d: beta.d }), O("cefadroxil", A(500, "BID", beta.j), { d: beta.d }), O("cefixime", A(400, "DIE", beta.j), { d: beta.d }), O("cefurox", A(500, "BID", beta.j), { d: beta.d, n: "Envisagé en cas d'allergie à une pénicilline (données limitées)." })];
      if (h) {
        g.push(G("1re intention", [O("tmpsmx", A(160, "BID", 7), { d: d7 }), O("cipro", A(500, "BID", 7), { d: d7, n: fqn }), O("ciproxl", A(1000, "DIE", 7), { d: d7, n: fqn }), O("levo", A(500, "DIE", 7), { d: d7, n: fqn })], URI),
          G("Alternatives : contre-indication, résistance locale ou antibiogramme", [O("nitro", A(100, "BID", 7), { d: d7 }), O("fosfo", A(3000, "q48h", 6, { qte: 3 }), { d: "3 doses, aux 48 à 72 heures", n: "Selon une opinion d'experts chez l'homme." })].concat(bl), mix(URI, { pourquoi: "Les bêta-lactamines sont en ordre alphabétique." })));
      } else {
        if (!cp) b.push(info("Symptômes légers à modérés et bon état général : traitement différé possible avec l'accord de la personne."));
        const n = cp ? { j: 7, d: d7 } : { j: 5, d: "5 jours" };
        g.push(G("1re intention", [O("nitro", A(100, "BID", n.j), { d: n.d }), O("nitroma", A(50, "QID", n.j), { d: n.d }), O("tmpsmx", A(160, "BID", cp ? 7 : 3), { d: cp ? d7 : "3 jours" }), O("fosfo", cp ? A(3000, "q48h", 6, { qte: 3 }) : A(3000, "DIE", 1), { d: cp ? "3 doses, aux 48 heures" : "une dose unique" })], URI),
          G("Alternatives : contre-indication, résistance locale ou antibiogramme", bl, mix(ALPHA, { pourquoi: "Bêta-lactamines en ordre alphabétique." })),
          G("2e intention : échec, ou contre-indication à toute la 1re intention", [O("cipro", A(250, "BID", cp ? 5 : 3), { d: cp ? "5 jours (5 à 7)" : "3 jours", n: fqn }), O("ciproxl", A(500, "DIE", cp ? 5 : 3), { d: cp ? "5 jours (5 à 7)" : "3 jours", n: fqn }), O("levo", A(250, "DIE", cp ? 5 : 3), { d: cp ? "5 jours (5 à 7)" : "3 jours", n: fqn })], mix(URI, SEC, { ouvert: p.c.has("ech") })));
      }
      return { b, g, s: "urinaire", fin: ["Tenir compte des cultures antérieures et de la résistance locale.", "Récidive dans les 3 mois : vérifier la sensibilité avant de represcrire le même antibiotique."] };
    } });

  R({ id: "pyelo", g: "Urinaire", n: "Pyélonéphrite", s: ["urinaire", "urinaire-pmn"], mots: "pyelonephrite pna fièvre lombaire rein",
    vars: [["f", "Femme"], ["h", "Homme"]],
    f(p) {
      const x = uri14(p); if (x) return x;
      if (p.g) return { b: [stop("Pyélonéphrite de la grossesse : exclue du guide de l'INESSS. Évaluation à l'hôpital, à discuter avec l'obstétrique.")], g: [] };
      const q = p.v === "h" ? { j: 10, d: "10 jours (7 à 14)" } : { j: 7, d: "7 jours (7 à 10)" };
      const bd = { d: "10 jours (10 à 14)" };
      return { b: [att("IV ou IM au départ si facteur de complication, critère de gravité, résistance locale ou prise orale impossible.")], s: "urinaire", g: [
        G("1re intention", [O("tmpsmx", A(160, "BID", 10), { d: "10 jours (7 à 14)" }), O("cipro", A(500, "BID", q.j), { d: q.d, n: fqn }), O("ciproxl", A(1000, "DIE", q.j), { d: q.d, n: fqn }), O("levo", A(500, "DIE", q.j), { d: q.d, n: fqn })], URI),
        G("Alternatives : contre-indication, résistance locale ou antibiogramme", [O("amoxclav", A(875, "BID", 10), bd), O("cefadroxil", A(500, "BID", 10), bd), O("cefixime", A(400, "DIE", 10), bd)], mix(ALPHA, { pourquoi: "Bêta-lactamines en ordre alphabétique." }))], fin: ["Ajuster selon l'antibiogramme."] };
    } });

  R({ id: "ba", g: "Urinaire", n: "Bactériurie asymptomatique", s: ["urinaire"], mots: "bacteriurie culture positive sans symptome",
    f(p) { return p.g ? { b: [att("Grossesse : exclue du guide de l'INESSS. Suivre le protocole de suivi de grossesse.")], g: [] } : { b: [stop("Ne pas traiter, sauf avant une intervention urologique avec traumatisme muqueux anticipé.")], g: [] }; } });

  R({ id: "iuprev", g: "Urinaire", n: "Cystites récidivantes, prévention", s: ["urinaire"], mots: "recidive prophylaxie postcoitale cystites a repetition",
    vars: [["post", "Postcoïtale"], ["cont", "Continue"]],
    f(p) {
      const x = uri14(p); if (x) return x;
      const post = p.v === "post", d = "3 à 6 mois", w = post ? "dans les 2 heures suivant la relation sexuelle" : "DIE ou 3 fois par semaine";
      const o = (m, dose, q, n) => O(m, T(dose + " PO " + (q || w)), { d, n });
      return { b: [info("Seulement si les mesures non antimicrobiennes échouent et sans anomalie anatomique : hydratation, miction postcoïtale, arrêt des spermicides, œstrogènes vaginaux après la ménopause.")], s: "urinaire", g: [
        G("1re intention", [o("nitro", "100 mg"), o("nitroma", "50 à 100 mg"), o("tmpsmx", "40/200 ou 80/400 mg")], URI),
        G("Alternatives : contre-indication ou résistance locale", [o("tmp", "100 mg", post ? w : "DIE"), o("cephalexine", "125 à 250 mg", post ? w : "DIE"), o("fosfo", "3 g", post ? w + ", maximum une fois par 7 jours" : "tous les 7 à 10 jours")], URI)],
        fin: post ? [] : ["Prise au coucher à envisager."] };
    } });

  /* ================================================================= Peau */
  const exclu = p => p.g || p.al ? [att("Grossesse et allaitement : exclus de ce guide de l'INESSS. Choix et doses à vérifier.")] : [];
  const d510 = "5 jours (5 à 10)";
  const clindaPeau = (p, d) => p.enf ? O("clinda", K([30, 40], "TID", 600, 5), { d, n: "Résistance possible; risque de diarrhée." }) : O("clinda", A(300, "QID", 5), { d, n: "Ou 450 mg TID. Résistance possible; risque de diarrhée." });
  const altPeau = (p, d) => p.enf ? [O("doxy", K(4, "BID", 100, 5), { d, n: "Avant 8 ans : au plus 3 semaines, sans effet attendu sur les dents. Couvre peu le streptocoque du groupe A." }), O("tmpsmx", K([8, 12], "BID", 160, 5), { d, n: "Dose en TMP. Couvre peu le streptocoque du groupe A." })]
    : [O("doxy", A(100, "BID", 5), { d, n: "Couvre peu le streptocoque du groupe A." }), O("tmpsmx", A(160, "BID", 5), { d, n: "Couvre peu le streptocoque du groupe A." })];
  const alarme = att("Urgence : douleur disproportionnée, crépitement, nécrose, progression fulminante, atteinte de l'état général, atteinte orbitaire.");
  R({ id: "cellulite", g: "Peau", n: "Cellulite infectieuse", s: ["cellulite-ad", "cellulite-enf"], mots: "cellulite erysipele peau jambe",
    vars: [["leg", "Légère ou modérée"], ["iv", "Modérée, à risque de complications (IV)"], ["sarm", "SARM suspecté ou confirmé"], ["abces", "Abcès drainé"]],
    f(p) {
      const s = p.enf ? "cellulite-enf" : "cellulite-ad", d = d510, b = exclu(p).concat(alarme), g = [];
      if (p.v === "abces") b.push(stop("Un abcès simple drainé ne justifie pas d'antibiotique. À considérer si la cellulite abcédée dépasse 5 cm au total, selon le jugement clinique."));
      if (p.v === "sarm") {
        b.push(info("Justifié après confirmation à la culture, ou en présence de purulence et de facteurs de risque."));
        g.push(G("SARM, voie orale", p.enf ? altPeau(p, d).concat(clindaPeau(p, d)) : [O("clinda", A(300, "TID", 5), { d, n: "300 à 600 mg TID. Résistance possible." }), O("doxy", A(100, "BID", 5), { d, n: "Couvre peu le streptocoque du groupe A." }), O("tmpsmx", A(160, "BID", 5), { d, n: "160/800 à 320/1600 mg BID. Couvre peu le streptocoque du groupe A." })], EGAL));
        g.push(G("Hôpital ou avis", [O("vanco", T("IV, selon l'avis d'un collègue ou d'un pharmacien"))].concat(p.enf ? [] : [O("linez", T("médicament d'exception, selon l'avis d'un collègue expérimenté"))]), mix(EGAL, IV)));
        return { b, g, s, fin: ["Cultiver l'écoulement purulent."] };
      }
      const iv = p.enf ? [O("cefazoline", K([50, 100], "TID", 2000, 5, { voie: "IV" }), { d }), O("ceftriaxone", K([50, 75], "DIE", 2000, 5, { voie: "IV" }), { d, n: "Seulement si la céfazoline est contre-indiquée." })]
        : [O("cefazoline", T("2 g IV TID"), { d }), O("ceftriaxone", T("2 g IV DIE"), { d, n: "Seulement si la céfazoline est contre-indiquée." })];
      const po = p.enf ? [O("cephalexine", K([50, 100], "TID", 1500, 5), { d }), O("cloxa", K([50, 100], "QID", 1500, 5), { d, n: "Suspension peu utilisée : mauvais goût, interaction avec la nourriture." })]
        : [O("cefadroxil", A(500, "BID", 5), { d, n: "500 à 1000 mg BID." }), O("cephalexine", A(500, "QID", 5), { d, n: "500 à 1000 mg QID." }), O("cloxa", A(500, "QID", 5), { d })];
      if (p.v === "iv") g.push(G("Voie intraveineuse au départ", iv, ORDRE));
      g.push(G(p.v === "iv" ? "Relais oral" : p.v === "abces" ? "Si un antibiotique est retenu (S. aureus)" : "1re intention, voie orale", po, mix(ALPHA, p.v === "abces" ? { k: "non" } : {})));
      g.push(G("Allergie à une pénicilline : céphalosporine différente", [p.enf ? O("cefurox", K(30, "BID", 500, 5), { d }) : O("cefurox", A(500, "BID", 5), { d })], mix(ORDRE, ALL)));
      g.push(G("Si aucune bêta-lactamine n'est possible", altPeau(p, d), mix(EGAL, ALL)), G("Si un antibiotique différent est requis", [clindaPeau(p, d)], mix(ORDRE, ALL)));
      if (!p.enf) g.push(G("Dernier recours", [O("levo", A(500, "DIE", 5), { d, n: "500 à 750 mg DIE." }), O("moxi", A(400, "DIE", 5), { d })], mix(EGAL, ALL, DER)));
      if (p.v !== "iv") g.push(G("Infection étendue ou à risque : IV", iv, mix(ORDRE, IV)));
      g.push(G("IV si la céfazoline et la ceftriaxone sont contre-indiquées", [p.enf ? O("clinda", K(40, "TID", 900, 5, { voie: "IV" }), { d }) : O("clinda", T("600 à 900 mg IV TID"), { d }), O("vanco", T("IV, selon l'avis d'un collègue expérimenté ou d'un pharmacien"), { d })], mix(EGAL, IV)));
      return { b, g, s, fin: ["Dessiner le contour et revoir en 24 à 72 h.", "L'œdème et une rougeur accrue dans les 48 premières heures ne prolongent pas le traitement.", "Échec après 72 h : avis spécialisé."] };
    } });

  R({ id: "dentaire", g: "Peau", n: "Cellulite d'origine dentaire", s: ["cellulite-ad", "cellulite-enf"], mots: "dent dentaire abces dentaire odontogene joue",
    vars: [["leg", "1re intention"], ["ext", "Modérée étendue ou échec"]],
    f(p) {
      const e = p.enf, s = e ? "cellulite-enf" : "cellulite-ad", d57 = "5 à 7 jours", b = exclu(p).concat(att("Traiter la dent. Urgence : dysphagie, dyspnée, trismus, œdème sublingual ou de la paupière inférieure."));
      const clav = O("amoxclav", e ? K(45, "BID", 750, 5) : A(875, "BID", 5), { d: d57, n: f71 });
      const un = e ? [O("amox", K([40, 50], "TID", 500, 5), { d: d57 })] : [O("amox", A(500, "TID", 5), { d: "3 à 7 jours" }), O("penv", A(300, "QID", 5), { d: "3 à 7 jours" })];
      return { b, s, g: [p.v === "ext" ? G("Infection étendue ou échec", [clav], ORDRE) : G("1re intention", un, ALPHA),
        p.v !== "ext" && G("Si étendue ou échec", [clav], mix(ORDRE, SEC)),
        G("Allergie à une pénicilline", e ? [O("cephalexine", K([50, 100], "TID", 666, 5), { d: d57, n: "Maximum de 2 g par jour." }), O("azithro", [D([10, 12], "DIE", 500, 1), D([5, 6], "DIE", 250, 4)], { d: "5 jours" }), O("clinda", K([30, 40], "TID", 600, 5), { d: d57 })]
          : [O("cephalexine", A(500, "QID", 5), { d: d57 }), O("azithro", Z5, { d: "2 à 5 jours" }), O("clinda", A(300, "QID", 5), { d: d57, n: "Ou 450 mg TID." })], mix(ORDRE, ALL))].filter(Boolean) };
    } });

  R({ id: "preseptale", g: "Peau", n: "Cellulite préseptale simple", s: ["cellulite-ad", "cellulite-enf"], mots: "periorbitaire paupiere oeil orbite",
    vars: [["sim", "Simple, d'origine sinusale"], ["large", "Couverture plus large requise"]],
    f(p) {
      const e = p.enf, d = "5 à 7 jours (7 à 10 si facteur particulier)", s = e ? "cellulite-enf" : "cellulite-ad";
      const cef = O("cefurox", e ? K(30, "BID", 500, 5) : A(500, "BID", 5), { d }), clav = O("amoxclav", e ? K(90, "TID", 1000, 5) : A(875, "BID", 5), { d, n: f71 });
      return { b: exclu(p).concat(att("Hôpital si proptose, douleur ou limitation des mouvements oculaires, trouble visuel, chémosis ou œil impossible à ouvrir.")), s, g: [
        p.v === "large" ? G("Couverture plus large", [clav, cef], ALPHA) : G("1re intention", [O("amox", e ? K(90, "BID", 2000, 5) : A(1000, "TID", 5), { d, n: "Suivi rapproché requis." })], ORDRE),
        p.v !== "large" && G("Si une couverture plus large est requise", [clav, cef], mix(ALPHA, SEC)),
        G("Allergie à une pénicilline", e ? [cef, O("doxy", K(4, "BID", 100, 5), { d, n: "Avant 8 ans : au plus 3 semaines." })] : [cef, O("doxy", A(100, "BID", 5), { d })], mix(EGAL, ALL)),
        !e && G("Dernier recours", [O("moxi", A(400, "DIE", 5), { d })], mix(ORDRE, ALL, DER))].filter(Boolean) };
    } });

  R({ id: "morsure", g: "Peau", n: "Morsure", s: ["plaie-trauma", "cellulite-ad", "cellulite-enf"], mots: "morsure chat chien humain griffure",
    vars: [["chat", "Chat, sans infection"], ["chien", "Chien ou autre animal domestique, sans infection"], ["hum", "Humaine, sans infection"], ["inf", "Morsure infectée"], ["exo", "Animal non conventionnel"]],
    c: [["prof", "Dommage profond, tendon, os ou articulation"], ["main", "Main, pied, visage ou organes génitaux"], ["tard", "Prise en charge après 12 à 24 h, œdème ou corps étranger"]], k: ["imm", "asp"],
    f(p) {
      const e = p.enf, s = e ? "cellulite-enf" : "cellulite-ad", inf = p.v === "inf", d = inf ? "5 à 7 jours" : "3 à 5 jours", j = inf ? 5 : 3, b = exclu(p);
      if (p.v === "exo") return { b: [att("Animal non conventionnel : avis spécialisé.")], g: [], s: "plaie-trauma" };
      const haut = p.c.size > 0 || p.t.has("imm") || p.t.has("asp");
      if (p.v === "chat") b.push(att("Morsure de chat : antibioprophylaxie recommandée."));
      if (p.v === "chien") b.push(p.c.has("prof") ? att("Dommage profond : antibioprophylaxie recommandée.") : haut ? att("Plaie à haut risque : antibioprophylaxie à envisager.") : stop("Sans critère de haut risque, l'antibioprophylaxie n'est pas recommandée d'emblée."));
      if (p.v === "hum") b.push(haut ? att("Plaie à haut risque : antibioprophylaxie à envisager.") : stop("Sans critère de haut risque, l'antibioprophylaxie n'est pas recommandée d'emblée."));
      b.push(info("Vérifier le tétanos; la rage (animal), l'hépatite B et le VIH (humain)."));
      const non = !inf && p.v !== "chat" && !haut;
      const met = ["metro", A(500, "TID", j)];
      return { b, s, g: [G(inf ? "Traitement" : non ? "Si une prophylaxie est tout de même retenue" : "Prophylaxie", [O("amoxclav", e ? K([45, 60], "TID", 500, j) : A(875, "BID", j), { d, n: f71 })], mix(ORDRE, non ? { k: "non" } : {})),
        G("Allergie à une pénicilline", e ? [C([["doxy", K(4, "BID", 100, j)], ["clinda", K([30, 40], "TID", 600, j)]], { d }), C([["tmpsmx", K([8, 12], "BID", 160, j)], ["clinda", K([30, 40], "TID", 600, j)]], { d })]
          : [C([["doxy", A(100, "BID", j)], met], { d }), C([["doxy", A(100, "BID", j)], ["clinda", A(300, "QID", j)]], { d }), C([["tmpsmx", A(160, "BID", j)], met], { d }), C([["tmpsmx", A(160, "BID", j)], ["clinda", A(300, "QID", j)]], { d })], mix(EGAL, ALL))] };
    } });

  R({ id: "pied", g: "Peau", n: "Pied diabétique infecté", s: ["pied"], mots: "pied diabetique ulcere osteomyelite",
    vars: [["leg", "Légère (érythème de 0,5 à 2 cm)"], ["mod", "Modérée (plus de 2 cm ou tissus profonds)"], ["grave", "Grave (2 critères systémiques ou plus)"], ["sarm", "SARM"], ["pseudo", "P. aeruginosa"]], c: [["ete", "Infection plus étendue", ["leg"]]],
    f(p) {
      if (p.enf) return { b: [stop(a18)], g: [] };
      if (p.v === "grave") return { b: [att("Infection grave : urgence, antibiothérapie IV à l'hôpital.")], g: [] };
      const l = p.v === "leg" && !p.c.has("ete"), d = l ? "5 jours (5 à 7)" : "7 à 10 jours", j = l ? 5 : 7, b = exclu(p).concat(info("Mise en décharge stricte, soins de plaie, glycémie et évaluation vasculaire. Culture seulement si échec, infection sévère ou antibiotique systémique envisagé."));
      const s = "pied";
      if (p.v === "sarm") return { b, s, g: [G("SARM", [O("clinda", A(300, "TID", 7), { d, n: "300 à 600 mg TID." }), O("doxy", A(100, "BID", 7), { d }), O("tmpsmx", A(160, "BID", 7), { d, n: "1 à 2 comprimés DS BID." })], EGAL), G("Médicament d'exception", [O("linez", T("selon l'avis d'un collègue expérimenté"))], mix(ORDRE, IV))] };
      if (p.v === "pseudo") return { b: b.concat(att("Avis d'un collègue expérimenté.")), s, g: [G("P. aeruginosa", [O("cipro", A(750, "BID", 7), { d: "7 à 10 jours" }), O("levo", A(750, "DIE", 7), { d: "7 à 10 jours" })], EGAL)] };
      const clav = O("amoxclav", A(875, "BID", j), { d });
      if (p.v === "leg") return { b, s, g: [G("1re intention", [O("cefadroxil", A(1000, "BID", j), { d }), O("cephalexine", A(500, "QID", j), { d })], ALPHA), G("Si une couverture plus large est requise", [clav], mix(ORDRE, SEC)),
        G("Si contre-indication", [O("cefurox", A(500, "BID", j), { d, n: "À préférer en cas d'allergie à une pénicilline." }), O("doxy", A(100, "BID", j), { d }), O("clinda", A(450, "TID", j), { d, n: "450 à 600 mg TID." })], mix(ORDRE, ALL)),
        G("Dernier recours", [O("levo", A(500, "DIE", 7), { d: "7 à 10 jours", n: "500 à 750 mg DIE. Non encouragé si peu étendue." }), O("moxi", A(400, "DIE", 7), { d: "7 à 10 jours", n: "Non encouragé si peu étendue." })], mix(EGAL, ALL, DER))] };
      const dm = "7 à 10 jours";
      return { b, s, g: [G("1re intention, voie orale", [clav], ORDRE),
        G("Si contre-indication", [O("levo", A(500, "DIE", 7), { d: dm, n: "500 à 750 mg DIE." }), O("moxi", A(400, "DIE", 7), { d: dm }), O("clinda", A(450, "TID", 7), { d: dm, n: "450 à 600 mg TID." })], mix(EGAL, ALL)),
        G("Voie intraveineuse", [O("amoxclav", T("1000/200 mg IV TID ou 2000/200 mg IV BID"), { d: dm }), O("ceftriaxone", T("2 g IV DIE, avec ou sans métronidazole 500 mg TID"), { d: dm }), O("cefazoline", T("2 g IV TID, avec ou sans métronidazole 500 mg TID"), { d: dm }), O("ertapenem", T("1 g IV DIE"), { d: dm })], mix(EGAL, IV))] };
    } });

  R({ id: "plaie", g: "Peau", n: "Plaie traumatique souillée", s: ["plaie-trauma"], mots: "plaie laceration souillee trauma",
    f(p) {
      return { b: exclu(p).concat(info("Plaie non infectée : nettoyer, débrider, vérifier le tétanos. Pour une plaie souillée ou à haut risque, une céphalosporine de 1re génération pourrait être considérée; le guide ne donne ni dose ni durée."), info("Plaie infectée : voir cellulite infectieuse (traitement de 5 à 7 jours).")), g: [] };
    } });

  /* ================================================================= ITSS et gynéco */
  const itss = p => p.age != null && p.age < 14 ? { b: [stop("Les guides de l'INESSS visent les 14 ans et plus.")], g: [] } : null;
  const im500 = O("ceftriaxone", T("500 mg IM, une dose"));
  const cx = ["ceftriaxone", T("500 mg IM, une dose")], cfx = ["cefixime", A(800, "DIE", 1)], az2 = ["azithro", A(2000, "DIE", 1)], gen = ["genta", T("240 mg IM, une dose (2 injections de 3 ml)")];
  const u1 = { d: "une dose unique" }, ppe = { d: "une dose unique", rel: true };
  const rx = info("Inscrire le code K (personne atteinte) ou L (partenaire) pour la gratuité. Chlamydia et gonorrhée : MADO.");
  const allgen = G("Allergie aux céphalosporines", [C([gen, az2], u1)], mix(ORDRE, ALL, { si: "cef" }));
  R({ id: "cervicite", g: "ITSS et gynéco", n: "Cervicite ou urétrite, avant les résultats", s: ["itss-synd", "itss-algo"], mots: "cervicite uretrite ecoulement itss syndromique",
    f(p) {
      const x = itss(p); if (x) return x;
      if (p.g || p.al) return { b: [rx], s: "itss-synd", g: [G("Grossesse ou allaitement", [C([cx, az2], u1), C([cfx, az2], u1)], EGAL), allgen] };
      return { b: [rx], s: "itss-synd", g: [G("1er choix", [C([cx, ["doxy", A(100, "BID", 7)]])], ORDRE), G("2e choix", [C([cx, az2], u1), C([cfx, az2], u1)], mix(EGAL, SEC)), allgen], fin: ["Traiter les partenaires selon le guide."] };
    } });
  R({ id: "chlamydia", g: "ITSS et gynéco", n: "Chlamydia confirmée", s: ["itss-ctng", "itss-algo", "lgv"], mots: "chlamydia trachomatis ct lgv",
    vars: [["ct", "Non compliquée"], ["lgv", "Lymphogranulomatose (LGV)"]],
    f(p) {
      const x = itss(p); if (x) return x;
      if (p.v === "lgv") return p.g ? { b: [rx, att("LGV pendant la grossesse : la doxycycline est contre-indiquée. Consulter un collègue expérimenté.")], s: "lgv", g: [] }
        : { b: p.al ? [rx, att("Allaitement : doxycycline seulement si le traitement dure moins de 21 jours. Consulter un collègue expérimenté.")] : [rx], s: "lgv", g: [G("1er choix", [O("doxy", A(100, "BID", 21))], ORDRE), G("2e choix", [O("azithro", T("1 g PO une fois par semaine pendant 3 semaines"), { d: "3 semaines", n: "Adhésion douteuse ou doxycycline impossible. Probablement efficace, données cliniques limitées." })], mix(ORDRE, SEC))] };
      if (p.g || p.al) return { b: [rx], s: "itss-ctng", g: [G("Grossesse ou allaitement, 1er choix", [O("azithro", A(1000, "DIE", 1), u1)], ORDRE), G("2e choix", [O("amox", A(500, "TID", 7))], mix(ORDRE, SEC))], fin: ["Test de contrôle au moins 3 semaines après le traitement."] };
      return { b: [rx], s: "itss-ctng", g: [G("1er choix", [O("doxy", A(100, "BID", 7))], ORDRE), G("2e choix", [O("azithro", A(1000, "DIE", 1), u1)], mix(ORDRE, SEC))], fin: ["Test de contrôle (TAAN, 3 semaines) si grossesse, symptômes persistants ou adhésion douteuse."] };
    } });
  R({ id: "gono", g: "ITSS et gynéco", n: "Gonorrhée confirmée", s: ["itss-ctng", "itss-algo"], mots: "gonorrhee gonocoque ng neisseria",
    c: [["sens", "Antibiogramme sensible à la ciprofloxacine"], ["ctx", "Chlamydia non exclue"]],
    f(p) {
      const x = itss(p); if (x) return x;
      const b = [rx]; if (p.c.has("ctx")) b.push(att("Ajouter le traitement de la chlamydia."));
      return { b, s: "itss-ctng", g: [G("1er choix", [O("ceftriaxone", T("500 mg IM, une dose"))], ORDRE), G("2e choix", [C([cfx, az2], mix(u1, { n: "Test de contrôle essentiel si infection pharyngée." }))], mix(ORDRE, SEC)),
        p.c.has("sens") && !p.enf && G("Souche sensible seulement", [O("cipro", A(500, "DIE", 1), u1)], ORDRE), allgen].filter(Boolean), fin: ["Test de contrôle dans tous les cas."] };
    } });
  R({ id: "epidid", g: "ITSS et gynéco", n: "Épididymite ou orchi-épididymite", s: ["itss-synd"], mots: "epididymite orchite testicule",
    vars: [["itss", "ITSS probable"], ["gram", "Bacille Gram négatif entérique, sans ITSS"], ["deux", "Les deux possibles"]],
    f(p) {
      const x = itss(p); if (x) return x;
      const g = p.v === "gram" ? [O("levo", A(500, "DIE", 10))] : p.v === "deux" ? [C([cx, ["levo", A(500, "DIE", 10)]])] : [C([cx, ["doxy", A(100, "BID", 14)]])];
      return { b: [att("Éliminer une torsion testiculaire.")].concat(p.v === "gram" ? [] : rx), s: "itss-synd", g: [G("1er choix", g, ORDRE)], fin: p.v === "gram" ? [] : ["Allergie aux céphalosporines : consulter un collègue expérimenté."] };
    } });
  R({ id: "aip", g: "ITSS et gynéco", n: "Atteinte inflammatoire pelvienne", s: ["itss-synd"], mots: "aip salpingite pelvienne",
    f(p) {
      const x = itss(p); if (x) return x;
      if (p.g || p.al) return { b: [att("Grossesse ou allaitement : consulter un collègue expérimenté.")], g: [], s: "itss-synd" };
      return { b: [rx, att("Hôpital si grossesse, abcès tubo-ovarien, atteinte grave, vomissements ou échec du traitement oral.")], s: "itss-synd", g: [G("Traitement ambulatoire", [C([cx, ["doxy", A(100, "BID", 14)], ["metro", A(500, "BID", 14)]])], ORDRE)], fin: ["Revoir en 3 jours."] };
    } });
  R({ id: "rectite", g: "ITSS et gynéco", n: "Rectite", s: ["itss-synd"], mots: "rectite proctite anal",
    f(p) {
      const x = itss(p); if (x) return x;
      if (p.g || p.al) return { b: [att("Grossesse ou allaitement : consulter un collègue expérimenté.")], g: [], s: "itss-synd" };
      return { b: [rx], s: "itss-synd", g: [G("1er choix", [C([cx, ["doxy", A(100, "BID", 7)]])], ORDRE), G("2e choix", [C([cfx, az2, ["doxy", A(100, "BID", 7)]])], mix(ORDRE, SEC)), allgen] };
    } });
  R({ id: "syphilis", g: "ITSS et gynéco", n: "Syphilis", s: ["itss-syph"], mots: "syphilis treponema chancre",
    vars: [["prec", "Primaire, secondaire ou latente précoce"], ["tard", "Latente tardive ou durée inconnue"], ["neuro", "Neurosyphilis"]],
    f(p) {
      const x = itss(p); if (x) return x;
      const b = [info("Maladie à déclaration obligatoire (MADO).")], tard = p.v === "tard";
      if (p.v === "neuro") return { b, s: "itss-syph", g: [G("Hôpital", [O("pengiv", T("18 à 24 millions d'unités par jour IV"), { d: "10 à 14 jours" }), O("ceftriaxone", T("2 g IV DIE"), { d: "10 à 14 jours" })], mix(ORDRE, IV))] };
      const g = [G("1er choix", [O("peng", T("2,4 millions d'unités IM" + (tard ? ", une dose par semaine" : ", une dose")), { d: tard ? "3 semaines" : "une dose unique" })], ORDRE)];
      if (p.g) b.push(att("Grossesse : la pénicilline est le seul traitement. En cas d'allergie, désensibilisation."));
      else g.push(G("Si la pénicilline est impossible", [O("doxy", A(100, "BID", tard ? 28 : 14))], mix(ORDRE, ALL)));
      return { b, s: "itss-syph", g };
    } });
  R({ id: "mg", g: "ITSS et gynéco", n: "Mycoplasma genitalium", s: ["itss-mg"], mots: "mycoplasme genitalium",
    vars: [["sens", "Sensible ou sensibilité inconnue, sans azithromycine récente"], ["res", "Résistance aux macrolides ou azithromycine récente"], ["comp", "AIP ou épididymite"]],
    f(p) {
      const x = itss(p); if (x) return x;
      if (p.g || p.al) return { b: [att("Grossesse ou allaitement : consulter un collègue expérimenté.")], g: [], s: "itss-mg" };
      const n = "Séquentiel. Ne pas répéter la doxycycline si elle a pris fin depuis moins de 14 jours.", dx = ["doxy", A(100, "BID", 7)];
      if (p.v === "comp") return { b: [att("Infection compliquée : consulter un collègue expérimenté.")], s: "itss-mg", g: [G("À inclure dans la combinaison", [O("moxi", A(400, "DIE", 14))], ORDRE)] };
      return { b: [], s: "itss-mg", g: [G("Traitement séquentiel", [p.v === "res" ? C([dx, ["moxi", A(400, "DIE", 7)]], { d: "7 jours, puis 7 jours", n, puis: true }) : C([dx, ["azithro", [A(1000, "DIE", 1), A(500, "DIE", 3)]]], { d: "7 jours, puis 4 jours", n, puis: true })], ORDRE)], fin: ["Résistance aux macrolides et aux fluoroquinolones : consulter.", "Test de contrôle seulement si les symptômes persistent, au moins 3 semaines après."] };
    } });
  R({ id: "tv", g: "ITSS et gynéco", n: "Trichomonas vaginalis", s: ["itss-tv"], mots: "trichomonas trichomonase",
    vars: [["vag", "Vaginite ou cervicite"], ["ure", "Urétrite"]],
    f(p) {
      const x = itss(p); if (x) return x;
      const m7 = O("metro", A(500, "BID", 7)), m2 = O("metro", A(2000, "DIE", 1), u1);
      if (p.g || p.al) return { s: "itss-tv", g: [G("Grossesse ou allaitement", [m7], ORDRE)] };
      return { s: "itss-tv", g: p.v === "ure" ? [G("Traitement", [m7, m2], EGAL)] : [G("1er choix", [m7], ORDRE), G("2e choix", [m2], mix(ORDRE, SEC))], fin: ["Traiter le partenaire le plus récent et les partenaires réguliers.", "Le gel vaginal n'est pas recommandé.", "Allergie : désensibilisation ou avis d'un collègue expérimenté."] };
    } });
  R({ id: "vb", g: "ITSS et gynéco", n: "Vaginose bactérienne", s: ["pmn-vag", "cdc-vb"], mots: "vaginose vb gardnerella pertes vaginales",
    f(p) {
      const x = itss(p); if (x) return x;
      const cl = O("clindav", T("1 applicateur (5 g) intravaginal HS"), { d: "7 jours", n: "Médicament d'exception (RPAM)." }), mg = O("metrov", T("1 applicateur (5 g) intravaginal HS"), { d: "5 jours", n: "Médicament d'exception (RPAM)." }), po = O("metro", A(500, "BID", 7), { n: "2 g en dose unique possible si l'adhésion est à risque." });
      const b = [p.g ? att("Grossesse : traiter même sans symptômes. Éviter le métronidazole au 1er trimestre.") : info("Traiter si la personne a des symptômes.")];
      if (p.al) b.push(att("Allaitement : privilégier la voie intravaginale."));
      const t1 = p.g === "t1"; if (t1) b.push(info("Selon le CDC, le métronidazole pose un faible risque pendant la grossesse."));
      return { b, s: "pmn-vag", g: [G("Options", t1 ? [cl] : [cl, mg, po], EGAL), t1 && G("Si la crème est introuvable (hors INESSS)", [O("clinda", A(300, "BID", 7), { n: "Schéma du CDC, 2021." })], SEC)].filter(Boolean) };
    } });

  /* ================================================================= Digestif */
  R({ id: "divert", g: "Digestif", n: "Diverticulite aiguë", s: ["divert", "iia"], mots: "diverticulite",
    vars: [["nc", "Non compliquée"], ["comp", "Compliquée"]], c: [["fr", "Symptômes de plus de 5 jours, CRP de plus de 150 ou leucocytes de 12 ou plus"], ["age", "Personne âgée avec comorbidités"], ["med", "AINS, corticostéroïde ou opioïde au long cours"]], k: ["imm"],
    f(p) {
      if (p.enf) return { b: [stop(a18)], g: [] };
      const met = ["metro", A(500, "TID", 5)];
      if (p.v === "comp") return { b: [att("Diverticulite compliquée (abcès, perforation, fistule, obstruction, péritonite, sepsis) : hôpital, contrôle de la source et antibiotique IV.")], s: "divert", g: [G("Simple à modérée, IV", [O("amoxclav", T("1 à 2 g IV aux 8 heures")), C([["ceftriaxone", T("2 g IV DIE")], ["metro", T("500 mg IV ou PO aux 8 heures")]])], mix(ORDRE, IV)), G("Grave, IV", [O("piptazo", T("3 g / 0,375 g IV aux 6 heures"))], mix(ORDRE, IV))] };
      const ok = p.c.size > 0 || p.t.has("imm");
      return { b: [ok ? att("Facteur de risque présent : antibiotique oral recommandé.") : stop("Non compliquée et sans facteur de risque : ne pas donner d'antibiotique. Analgésie et suivi téléphonique dans 3 à 5 jours.")], s: "divert", g: [
        G(ok ? "1re intention" : "Seulement en présence d'un facteur de risque", [O("amoxclav", A(875, "BID", 5)), C([["cefurox", A(500, "BID", 5)], met])], mix(EGAL, ok ? {} : { k: "non" })),
        G("Allergie très sévère aux bêta-lactamines", [C([["cipro", A(500, "BID", 5)], met]), O("moxi", A(400, "DIE", 5))], mix(EGAL, ALL))] };
    } });
  R({ id: "cdiff", g: "Digestif", n: "Infection à C. difficile", s: ["cdiff"], mots: "clostridioides difficile diarrhee colite",
    vars: [["un", "Premier épisode"], ["rec1", "1re récidive"], ["rec2", "2e récidive"], ["comp", "Compliquée"]],
    f(p) {
      const van = p.enf ? O("vanco", D(10, "QID", 125, 10), { d: "10 à 14 jours" }) : O("vanco", A(125, "QID", 10)), fid = O("fidaxo", A(200, "BID", 10), { n: "Médicament d'exception, code AI582 : 65 ans et plus, immunosuppression grave, 1re récidive ou allergie à la vancomycine." }), b = [att("Cesser si possible l'antibiotique en cause et les laxatifs; pas d'antipéristaltique avant le traitement."), info("MII : exclue de ce guide. Pas de test de contrôle.")];
      if (p.v === "comp") return { b: [att("Infection compliquée : hôpital.")], s: "cdiff", g: [G("Hôpital", [C([["vanco", T("125 à 500 mg PO QID")], ["metro", T("500 mg IV TID")]], { d: "10 jours" }), C([["fidaxo", T("200 mg PO BID")], ["metro", T("500 mg IV TID")]], { d: "10 jours" })], mix(EGAL, IV))] };
      if (p.enf) return { b: b.concat(info("Atteinte légère à modérée : traiter si l'arrêt de l'antibiotique en cause ne suffit pas.")), s: "cdiff", g: [G("1er choix", [van], ORDRE)], fin: ["Autre option : fidaxomicine, en collaboration avec un spécialiste (non approuvée chez l'enfant)."] };
      if (p.v === "rec1") return { b, s: "cdiff", g: [G("1er choix", [fid], ORDRE), G("2e choix", [van], mix(ORDRE, SEC))] };
      if (p.v === "rec2") return { b, s: "cdiff", g: [G("Options", [O("vanco", T("125 mg PO QID 7 jours, puis BID 7 jours, puis DIE 7 jours, puis tous les 2 jours pendant 7 jours, puis tous les 3 jours pendant 14 jours")), fid], EGAL)], fin: ["Plus de 2 récidives : spécialiste."] };
      return { b, s: "cdiff", g: [G("1re intention", [van, fid], mix(EGAL, { pourquoi: "Selon le contexte clinique et les préférences de la personne." }))], fin: ["Ne pas prolonger au-delà de 10 jours."] };
    } });
  R({ id: "hpylori", g: "Digestif", n: "Infection à H. pylori", s: ["hpylori", "m-pylera"], mots: "helicobacter pylori ulcere dyspepsie",
    vars: [["un", "1re intention"], ["deux", "2e intention, après échec"]], c: [["clar", "Clarithromycine déjà prise"], ["metp", "Métronidazole déjà pris"], ["bis", "Quadrithérapie avec bismuth déjà faite"]],
    f(p) {
      if (p.enf) return { b: [stop(a18)], g: [] };
      const j = 14, ip = ["ipp", T("BID", 14)], met = f => ["metro", A(500, f, j)];
      const qb = C([ip, ["bismuth", A(524, "QID", j)], met("QID"), ["tetra", A(500, "QID", j)]], { d: "14 jours", nom: "Quadrithérapie avec bismuth", n: "Métronidazole TID possible si mal toléré ou si l'adhésion est à risque. Bismuth : langue et selles noires. Tétracycline : photosensibilité. Pylera réunit les trois en une capsule : 3 capsules QID après les repas et HS, 10 jours, avec oméprazole 20 mg BID (monographie, hors INESSS)." });
      const qs = C([ip, ["amox", A(1000, "BID", j)], met("BID"), ["clarithro", A(500, "BID", j)]], { d: "14 jours", nom: "Quadrithérapie sans bismuth", n: p.c.has("clar") ? "Clarithromycine déjà prise : risque de résistance." : "" });
      const tl = C([ip, ["amox", A(1000, "BID", j)], ["levo", A(250, "BID", j)]], { d: "14 jours", nom: "Trithérapie avec lévofloxacine", n: "À privilégier après une exposition au métronidazole." });
      if (p.v === "deux") return { s: "hpylori", b: [], g: [G("2e intention", p.c.has("bis") ? [tl] : p.c.has("metp") ? [tl, qb] : [qb, tl], p.c.has("metp") ? ORDRE : EGAL)], fin: ["Confirmer l'éradication au moins 4 semaines après la fin.", "Nouvel échec : gastroentérologue."] };
      return { s: "hpylori", b: [], g: [G("1re intention", p.c.has("clar") ? [qb, qs] : [qb, qs], mix(EGAL, p.c.has("clar") ? ORDRE : {}))], fin: ["Confirmer l'éradication au moins 4 semaines après la fin."] };
    } });

  /* ================================================================= Lyme */
  const doxK = (p, j, x) => p.enf ? O("doxy", K(4.4, "BID", 100, j), x) : O("doxy", A(100, "BID", j), x);
  const lsrc = p => p.enf ? "lyme-enf" : "lyme-ad";
  const lp = p => p.enf && p.age < 8 ? [info("Avant 8 ans : doxycycline après une discussion éclairée avec les parents.")] : [];
  R({ id: "lyme", g: "Lyme", n: "Maladie de Lyme", s: ["lyme-ad", "lyme-enf"], mots: "lyme erytheme migrant tique",
    vars: [["em", "Érythème migrant isolé"], ["emm", "Érythèmes multiples ou avec symptômes, paralysie faciale, bloc AV du 1er degré léger"], ["art", "Arthrite"], ["sev", "Atteinte du SNC ou cardite grave"]],
    f(p) {
      const s = lsrc(p), e = p.enf, b = lp(p);
      if (p.v === "sev") return { b: [att("Hôpital et avis spécialisé.")], s, g: [G("Voie intraveineuse", [e ? O("ceftriaxone", D([75, 100], "DIE", 2000, 14, { voie: "IV" }), { d: "14 à 21 jours" }) : O("ceftriaxone", T("2 g IV DIE"))], mix(ORDRE, IV))] };
      const art = p.v === "art", j = art ? 28 : p.v === "em" ? 10 : 14, d = art ? "28 jours" : p.v === "em" ? "10 jours (10 à 14)" : "14 jours (14 à 21)";
      const jb = art ? 28 : 14, db = art ? "28 jours" : "14 jours (14 à 21)";
      const am = e ? O("amox", K(50, "TID", 500, jb), { d: db }) : O("amox", A(500, "TID", jb), { d: db }), cf = e ? O("cefurox", K(30, "BID", 500, jb), { d: db }) : O("cefurox", A(500, "BID", jb), { d: db }), dx = doxK(p, j, { d });
      if (art && e && p.age < 8) return { b, s, g: [G("1re intention", [am, cf], EGAL), G("Allergie très sévère", [dx], mix(ORDRE, ALL))] };
      const g = [G("1re intention", [dx], ORDRE), G("Autres options", [am, cf], mix(EGAL, SEC, { ouvert: !!p.g }))];
      if (p.v === "em" && !e) g.push(G("Ni doxycycline ni bêta-lactamine", [O("azithro", A(500, "DIE", 7), { d: "7 à 10 jours" }), O("clarithro", A(500, "BID", 14), { d: "14 à 21 jours" })], mix(EGAL, ALL)));
      if (p.v === "em") b.push(info("Hésitation entre une cellulite et un érythème migrant : le céfuroxime couvre les deux."));
      return { b, g, s };
    } });
  R({ id: "ppe", g: "Lyme", n: "Piqûre de tique, prophylaxie", s: ["lyme-ppe"], mots: "tique piqure ppe prophylaxie lyme",
    c: [["t24", "Tique attachée 24 h ou plus, ou durée incertaine"], ["r72", "Retirée depuis 72 h ou moins"], ["sect", "Piqûre dans un secteur visé"]],
    f(p) {
      const ok = p.c.size === 3, petit = p.age != null && p.age < 12, b = [ok ? att("Les 3 critères sont présents : prophylaxie à proposer, après discussion.") : stop("Prophylaxie seulement si les 3 critères sont présents : 24 h d'attachement, retrait depuis 72 h ou moins, secteur visé.")];
      if (p.g || p.t.has("mya") || p.t.has("oeso") || p.t.has("foie")) b.push(att("Contre-indication relative à la doxycycline en dose unique (grossesse, maladie hépatique active, myasthénie grave mal contrôlée, obstruction de l'œsophage)."));
      return { b, s: "lyme-ppe", g: [G(ok ? "Dose unique" : "Si les critères sont présents", [petit ? O("doxy", D(4.4, "DIE", 200, 1), ppe) : O("doxy", A(200, "DIE", 1), ppe)], mix(ORDRE, ok ? {} : { k: "non" }))], fin: ["Ne pas remplacer la doxycycline par un autre antibiotique.", "Surveiller les symptômes dans les 30 jours."] };
    } });

  /* ================================================================= Œil et prophylaxie */
  R({ id: "blepharite", g: "Œil", n: "Blépharite", s: ["blepharite"], mots: "blepharite paupiere",
    f(p) {
      const b = [info("Mesures d'hygiène d'abord : compresses tièdes et nettoyage des paupières. Antibiotique topique seulement en cas d'échec.")];
      if (p.enf) return { b: b.concat(att("Enfant : consulter en ophtalmologie.")), g: [] };
      return { b, s: "blepharite", g: [G("Après échec des mesures d'hygiène", [O("erythro", T("DIE HS"), { d: "4 semaines" })], ORDRE), G("Alternatives", [O("fusid", T("1 goutte DIE HS"), { d: "4 semaines" }), O("polyg", T("1 goutte DIE HS"), { d: "4 semaines" })], mix(EGAL, SEC))] };
    } });
  R({ id: "endocardite", g: "Prophylaxie", n: "Prophylaxie de l'endocardite, dentaire", s: ["endocardite"], mots: "endocardite dentiste valve prothese",
    vars: [["po", "Voie orale possible"], ["iv", "Voie orale impossible"]],
    f(p) {
      const e = p.enf, w = { d: "une dose, 30 à 60 minutes avant" }, b = [info("Seulement si la condition cardiaque est à haut risque et que la procédure dentaire est visée par le guide.")], s = "endocardite";
      if (p.v === "iv") return { b, s, g: [G("Aucune allergie", [e ? O("ampi", D(50, "DIE", 2000, 1, { voie: "IM ou IV" }), w) : O("ampi", T("2 g IM ou IV"), w)], ORDRE), G("Allergie, ou autre option", e ? [O("cefazoline", D(50, "DIE", 1000, 1, { voie: "IM ou IV" }), w), O("ceftriaxone", D(50, "DIE", 1000, 1, { voie: "IM ou IV" }), w)] : [O("cefazoline", T("1 g IM ou IV"), w), O("ceftriaxone", T("1 g IM ou IV"), w)], mix(EGAL, ALL))] };
      return { b, s, g: [G("1re intention", [O("amox", e ? D(50, "DIE", 2000, 1) : A(2000, "DIE", 1), w)], ORDRE),
        G("Allergie à une pénicilline", e ? [O("cephalexine", D(50, "DIE", 2000, 1), w), O("azithro", D(15, "DIE", 500, 1), w), O("clarithro", D(15, "DIE", 500, 1), w), O("doxy", D(2.2, "DIE", 100, 1), w)] : [O("cephalexine", A(2000, "DIE", 1), w), O("azithro", A(500, "DIE", 1), w), O("clarithro", A(500, "DIE", 1), w), O("doxy", A(100, "DIE", 1), w)], mix(EGAL, ALL))] };
    } });

  /* ================================================================= Antiviraux */
  R({ id: "zona", g: "Antiviraux", n: "Zona ophtalmique", s: ["zona"], mots: "zona ophtalmique herpes zoster",
    f(p) {
      if (p.enf) return { b: [att("Enfant : ophtalmologie et acyclovir IV à l'hôpital.")], g: [] };
      const val = O("valacy", A(1000, "TID", 7)), fam = O("famci", A(500, "TID", 7)), acy = O("acyclo", A(800, "5 fois par jour", 7));
      return { b: [att("Consultation en ophtalmologie.")], s: "zona", g: p.g ? [G("Grossesse, 1re intention", [acy], ORDRE), G("Autres antiviraux", [val, fam], mix(EGAL, SEC))] : [G("Antiviral", [val, fam, acy], EGAL)] };
    } });
  R({ id: "herpes", g: "Antiviraux", n: "Herpès génital", s: ["herpes"], mots: "herpes genital vhs",
    vars: [["un", "Premier épisode"], ["rec", "Récurrence"], ["sup", "Traitement suppressif"]], c: [["neuf", "9 récurrences ou plus par année", ["sup"]], ["vih", "Personne vivant avec le VIH", ["rec", "sup"]]],
    f(p) {
      const x = itss(p); if (x) return x;
      const s = "herpes", gr = p.g || p.al, vih = p.c.has("vih"), cont = { d: p.g ? "dès 36 semaines, jusqu'à l'accouchement" : "en continu" }, b = p.g ? [info("Grossesse : traiter chaque épisode; traitement suppressif dès 36 semaines, jusqu'à l'accouchement.")] : [];
      const opt = l => G("Autres options", l.filter(Boolean), mix(EGAL, SEC));
      if (p.v === "rec") return { b, s, g: [G("1er choix", [O("valacy", A(500, "BID", 3))], ORDRE), opt([!gr && !vih && O("acyclo", A(800, "TID", 2), { n: "Ou 400 mg TID, 5 jours." }), (gr || vih) && O("acyclo", A(400, "TID", 5), vih ? { d: "5 à 10 jours" } : {}), !gr && (vih ? O("famci", A(500, "BID", 5), { d: "5 à 10 jours" }) : O("famci", A(1000, "BID", 1)))])] };
      if (p.v === "sup") return { b, s, g: [G("1er choix", [O("valacy", gr || vih ? A(500, "BID") : A(p.c.has("neuf") ? 1000 : 500, "DIE"), cont)], ORDRE), opt([O("acyclo", A(400, gr ? "TID" : "BID"), cont), !gr && O("famci", A(vih ? 500 : 250, "BID"), cont)])], fin: ["Réévaluer la pertinence du traitement une ou deux fois par année."] };
      return { b, s, g: [G("1er choix", [O("valacy", A(1000, "BID", 10))], ORDRE), opt([O("acyclo", A(200, "5 fois par jour", 5), { d: "5 à 10 jours" }), !gr && O("famci", A(250, "TID", 5), { d: "5 à 10 jours" })])] };
    } });
  R({ id: "influenza", g: "Antiviraux", n: "Influenza", s: ["influenza"], mots: "grippe influenza tamiflu",
    vars: [["tx", "Traitement"], ["pro", "Prophylaxie après contact"]],
    f(p) {
      const pro = p.v === "pro", s = "influenza", j = pro ? 10 : 5, f = pro ? "DIE" : "BID", b = [info("À risque de complications : moins de 2 ans, 75 ans et plus, CHSLD, RPA ou RI, maladie chronique suivie, grossesse dès 13 semaines. Débuter le plus tôt possible, idéalement dans les 48 h.")].concat(p.enf ? info("Chez l'enfant peu malade, l'âge seul ne justifie pas l'antiviral.") : []);
      if (p.age != null && p.age < 1) return { b: b.concat(att("Moins de 1 an : dose à vérifier avec un spécialiste.")), g: [], s };
      let dose = 75;
      if (p.enf) { if (p.kg == null) b.push(att("Inscrire le poids pour obtenir la dose d'oseltamivir.")); else dose = p.kg <= 15 ? 30 : p.kg <= 23 ? 45 : p.kg <= 40 ? 60 : 75; }
      const o = p.enf && p.kg == null ? O("oselt", T("selon le poids : 30, 45, 60 ou 75 mg " + f), { d: j + " jours" }) : O("oselt", A(dose, f, j));
      return { b, s, g: [G("Antiviral", [o, (p.age == null || p.age >= 7) && O("zana", T("10 mg en inhalation " + f), { d: j + " jours", n: "7 ans et plus." })], EGAL)] };
    } });

  return RAISONS;
});
