# -*- coding: utf-8 -*-
"""Données du tableau « Individualiser le traitement d'un trouble anxieux » (sans dépression), version 2026.
Méthode du tableau d'Eric Teboul M.D. (mai 2017, antidépresseurs) appliquée aux troubles anxieux.
Une seule source pour la page web, le guide PDF et l'outil : colonnes, lignes, cotes, justification de chaque ligne,
renvois et références. Les lignes communes avec le tableau des antidépresseurs en reprennent les cotes."""

# ---------------------------------------------------------------- colonnes
# bloc : ad = antidépresseurs; anx = autres anxiolytiques de fond; situ = appoint ou usage ciblé; bzd = benzodiazépines (court terme).
COLS = [
    dict(id="escit",  dci="Escitalopram",   marque="Cipralex®",     fn_dci="",  fn_marque="",  bloc="ad"),
    dict(id="sert",   dci="Sertraline",     marque="Zoloft®",       fn_dci="a", fn_marque="",  bloc="ad"),
    dict(id="parox",  dci="Paroxétine",     marque="Paxil® (CR)",   fn_dci="",  fn_marque="",  bloc="ad"),
    dict(id="fluox",  dci="Fluoxétine",     marque="Prozac®",       fn_dci="",  fn_marque="e", bloc="ad"),
    dict(id="fluvox", dci="Fluvoxamine",    marque="Luvox®",        fn_dci="",  fn_marque="",  bloc="ad"),
    dict(id="cit",    dci="Citalopram",     marque="Celexa®",       fn_dci="f", fn_marque="",  bloc="ad"),
    dict(id="venla",  dci="Venlafaxine XR", marque="Effexor XR®",   fn_dci="",  fn_marque="",  bloc="ad"),
    dict(id="dulox",  dci="Duloxétine",     marque="Cymbalta®",     fn_dci="a", fn_marque="e", bloc="ad"),
    dict(id="vort",   dci="Vortioxétine",   marque="Trintellix®",   fn_dci="f", fn_marque="",  bloc="ad"),
    dict(id="mirt",   dci="Mirtazapine",    marque="Remeron®",      fn_dci="f", fn_marque="",  bloc="ad"),
    dict(id="clomi",  dci="Clomipramine",   marque="Anafranil®",    fn_dci="",  fn_marque="",  bloc="ad"),
    dict(id="prega",  dci="Prégabaline",    marque="Lyrica®",       fn_dci="f", fn_marque="",  bloc="anx"),
    dict(id="buspi",  dci="Buspirone",      marque="(générique)",   fn_dci="",  fn_marque="",  bloc="anx"),
    dict(id="hydrox", dci="Hydroxyzine",    marque="Atarax®",       fn_dci="",  fn_marque="",  bloc="anx"),
    dict(id="quet",   dci="Quétiapine XR",  marque="Seroquel XR®",  fn_dci="f", fn_marque="",  bloc="anx"),
    dict(id="propra", dci="Propranolol",    marque="(générique)",   fn_dci="f", fn_marque="h", bloc="situ"),
    dict(id="prazo",  dci="Prazosine",      marque="(générique)",   fn_dci="f", fn_marque="i", bloc="situ"),
    dict(id="arip",   dci="Aripiprazole",   marque="Abilify®",      fn_dci="f", fn_marque="j", bloc="situ"),
    dict(id="alpra",  dci="Alprazolam",     marque="Xanax®",        fn_dci="",  fn_marque="",  bloc="bzd"),
    dict(id="broma",  dci="Bromazépam",     marque="(générique)",   fn_dci="",  fn_marque="",  bloc="bzd"),
    dict(id="clona",  dci="Clonazépam",     marque="Rivotril®",     fn_dci="f", fn_marque="",  bloc="bzd"),
    dict(id="diaz",   dci="Diazépam",       marque="Valium®",       fn_dci="",  fn_marque="",  bloc="bzd"),
    dict(id="lora",   dci="Lorazépam",      marque="Ativan®",       fn_dci="",  fn_marque="",  bloc="bzd"),
    dict(id="oxaz",   dci="Oxazépam",       marque="(générique)",   fn_dci="",  fn_marque="",  bloc="bzd"),
]
IDS = [c["id"] for c in COLS]
NOM = {c["id"]: c["dci"] for c in COLS}
BLOCS = {"ad": "Antidépresseurs", "anx": "Autres anxiolytiques de fond", "situ": "Appoint ou usage ciblé", "bzd": "Benzodiazépines (court terme)"}

# ---------------------------------------------------------------- renvois (légende)
RENVOIS = [
    ("a", "prendre avec de la nourriture (meilleure absorption de la sertraline; moins de nausées avec la duloxétine)"),
    ("b", "Citalopram et escitalopram : allongement du QT dose-dépendant; contre-indiqués en présence d'un allongement connu de l'intervalle QT "
          "ou d'un syndrome du QT long congénital (monographies canadiennes). Ne pas excéder citalopram 40 mg et escitalopram 20 mg par jour "
          "[citalopram 20 mg et escitalopram 10 mg après 65 ans, en insuffisance hépatique, chez les métaboliseurs lents du CYP2C19 ou avec un "
          "inhibiteur du 2C19]. TOC : l'escitalopram à dose élevée (jusqu'à 40 mg) est une option de 2e intention avec ECG, pas le citalopram "
          "(CANMAT/ICOCS 2025)."),
    ("c", "Santé Canada (23 oct. 2008) : décès par surdosage aigu de venlafaxine à libération prolongée; toxicité en surdose supérieure à celle des "
          "ISRS (Hawton 2010)"),
    ("d", "aux doses de 150 à 225 mg par jour"),
    ("e", "marque retirée du marché canadien en 2024 (Prozac® et Cymbalta®) : génériques seulement"),
    ("f", "aucune indication de trouble anxieux au Canada pour cette molécule (citalopram, vortioxétine, mirtazapine : dépression; prégabaline : "
          "douleur neuropathique et fibromyalgie; quétiapine XR : dépression, schizophrénie, trouble bipolaire; clonazépam : épilepsie) : usage "
          "hors indication appuyé par les lignes directrices citées"),
    ("g", "Benzodiazépines : court terme, en doses régulières plutôt qu'au besoin, le temps qu'un traitement de fond agisse ou lors d'une crise "
          "(Katzman 2014); première ordonnance d'au plus une semaine, sans renouvellement automatique (monographies). Mises en garde encadrées : "
          "abus, mésusage, dépendance, sevrage potentiellement grave, association aux opioïdes. Toujours diminuer graduellement."),
    ("h", "Propranolol : 10 à 40 mg, 30 à 60 minutes avant la situation de performance (parler en public, examen, scène); faire un essai avant le "
          "jour J. Hors indication; contre-indiqué en cas d'asthme, de bradycardie ou de bloc auriculoventriculaire."),
    ("i", "Prazosine : au coucher, 1 mg au départ puis augmentée graduellement (habituellement 3 à 15 mg) pour les cauchemars liés au TSPT. Hors "
          "indication; hypotension orthostatique et syncope de première dose (se lever lentement)."),
    ("j", "Aripiprazole : en potentialisation d'un ISRS (TOC surtout), pas en monothérapie; la rispéridone (0,5 à 2 mg/j) est une option de même "
          "rang dans le TOC (CANMAT/ICOCS 2025)."),
    ("k", "données insuffisantes sur l'innocuité pendant la grossesse ou l'allaitement (CANMAT 2024) : préférer un agent mieux documenté"),
]

# ---------------------------------------------------------------- lignes
# Cotation : "O", "OO", "X", "XX", éventuellement suivie de lettres de renvoi ("XX b"), ou un renvoi seul ("b").
GROUPES = []

def groupe(titre, lignes):
    GROUPES.append(dict(titre=titre, lignes=lignes))

def L(id, libelle, c, just, refs):
    return dict(id=id, libelle=libelle, c=c, just=just, refs=refs)

BZD = ("alpra", "broma", "clona", "diaz", "lora", "oxaz")
def bzd(v, **autres):
    """Même cote pour les 6 benzodiazépines, plus d'autres cases."""
    return {**{k: v for k in BZD}, **autres}

# Troubles anxieux : une de ces lignes doit être cochée dans l'outil avant le classement.
TROUBLES = ["tag", "panique", "tas", "tspt", "toc"]

groupe("TROUBLE ANXIEUX ET BUT DU TRAITEMENT", [
    L("tag", "trouble d'anxiété généralisée (TAG) ou anxiété non spécifiée",
      dict(escit="OO", sert="OO", parox="OO", venla="OO", dulox="OO", prega="OO", buspi="O", hydrox="O", quet="O",
           alpra="O", broma="O", diaz="O", lora="O", propra="X"),
      "Katzman 2014 (TAG) : 1re intention — duloxétine, escitalopram, paroxétine, prégabaline, sertraline, venlafaxine XR (niveau 1; "
      "l'agomélatine, aussi de 1re intention, n'est pas offerte au Canada); 2e intention — alprazolam, bromazépam, diazépam et lorazépam "
      "(court terme), buspirone (efficacité limitée en pratique; Chessick 2006), hydroxyzine (peu d'expérience; Guaiana 2010), quétiapine "
      "XR (réservée lorsque les antidépresseurs et les benzodiazépines ne conviennent pas, à cause des effets métaboliques); 3e intention — "
      "citalopram, fluoxétine, mirtazapine (cases vides). Vortioxétine : 2e intention selon Katzman 2014, sur deux essais contradictoires "
      "(niveau 1, données contradictoires), mais effet non significatif dans la méta-analyse en réseau de Slee 2019 et dans la revue "
      "Cochrane de 2025 (Kopcalic 2025) : case vide. Propranolol : non recommandé (niveau 2, négatif). La méta-analyse en réseau de "
      "Slee 2019 classe la duloxétine, la prégabaline, la venlafaxine et l'escitalopram parmi les agents efficaces et bien acceptés; la "
      "quétiapine est efficace mais moins bien tolérée; le WFSBP 2023 la place en 3e intention (effets métaboliques), d'où O seulement. "
      "Anxiété non spécifiée (sous le seuil du TAG, ou mixte) : aucune donnée propre; les cotes du TAG servent de repère, après la "
      "psychothérapie (TCC). Indications canadiennes pour le TAG : escitalopram, paroxétine, venlafaxine XR, duloxétine, alprazolam, "
      "buspirone (court terme) et, pour l'anxiété, hydroxyzine, bromazépam, diazépam, lorazépam et oxazépam; prégabaline, sertraline et "
      "quétiapine XR : hors indication.",
      ["katzman2014", "slee2019", "kopcalic2025", "wfsbp2023", "chessick2006", "guaiana2010", "mono_cipralex", "mono_duloxetine", "mono_lyrica", "mono_buspirone", "mono_atarax", "mono_xanax"]),
    L("panique", "trouble panique (avec ou sans agoraphobie)",
      dict(escit="OO", sert="OO", parox="OO", fluox="OO", fluvox="OO", cit="OO", venla="OO", mirt="O", clomi="O",
           alpra="O", clona="O", diaz="O", lora="O", buspi="X", propra="X"),
      "Katzman 2014 (trouble panique) : 1re intention — citalopram, escitalopram, fluoxétine, fluvoxamine, paroxétine, sertraline, venlafaxine XR "
      "(niveau 1, sauf l'escitalopram, niveau 2); 2e intention — alprazolam, clonazépam, diazépam et lorazépam (utiles au début d'un ISRS pour "
      "hâter la réponse, ou en crise), clomipramine, mirtazapine; 3e intention — duloxétine, quétiapine (cases vides). Non recommandés : buspirone "
      "(niveau 1, négatif) et propranolol (niveau 2, négatif). Débuter l'antidépresseur à demi-dose (sensibilité à l'activation initiale). "
      "Indications canadiennes : paroxétine, sertraline, venlafaxine XR, alprazolam; le clonazépam n'est indiqué que pour l'épilepsie.",
      ["katzman2014", "goddard2001", "mono_paxil", "mono_zoloft", "mono_effexor", "mono_xanax", "mono_rivotril"]),
    L("tas", "anxiété sociale (phobie sociale) généralisée",
      dict(escit="OO", sert="OO", parox="OO", fluvox="OO", venla="OO", prega="OO", cit="O", alpra="O", broma="O", clona="O",
           buspi="X", propra="X", quet="X"),
      "Katzman 2014 (anxiété sociale) : 1re intention — escitalopram, fluvoxamine, paroxétine, prégabaline (à 600 mg/j seulement), sertraline, "
      "venlafaxine XR; 2e intention — alprazolam, bromazépam, clonazépam, citalopram (gabapentine et phénelzine, hors tableau); 3e intention — "
      "clomipramine, duloxétine, fluoxétine, mirtazapine (cases vides). Non recommandés : aténolol (niveau 1, négatif), propranolol (niveau 2, négatif), buspirone "
      "(niveau 1, négatif) et quétiapine (niveau 2, négatif). Le propranolol garde une place dans l'anxiété de performance ponctuelle (ligne "
      "suivante). Indications canadiennes : paroxétine, venlafaxine XR.",
      ["katzman2014", "mono_paxil", "mono_effexor"]),
    L("performance", "anxiété de performance ponctuelle (parler en public, examen, scène)",
      dict(propra="O h"),
      "Katzman 2014 : les bêtabloquants ne sont pas efficaces dans l'anxiété sociale généralisée, mais on les utilise avec succès en "
      "pratique pour les situations de performance. La méta-analyse de Steenen 2016 ne trouve pas de preuve solide d'efficacité du "
      "propranolol dans les troubles anxieux, et celle d'Archer 2025 aucun bénéfice contre placebo ni contre benzodiazépines dans "
      "l'anxiété sociale ou le trouble panique; le bénéfice porte surtout sur les symptômes physiques (tremblements, palpitations), d'où O "
      "seulement. Dose d'essai avant la situation (renvoi h). Les benzodiazépines au besoin altèrent la vigilance et la performance : "
      "cases laissées vides. Si l'anxiété dépasse les situations de performance, traiter l'anxiété sociale (ligne précédente) et proposer "
      "une TCC.",
      ["katzman2014", "steenen2016", "archer2025", "mono_propranolol"]),
    L("tspt", "trouble de stress post-traumatique (TSPT)",
      bzd("XX", parox="OO", sert="OO", venla="OO", fluox="O", cit="X", vort="X", arip="X"),
      "VA/DoD 2023 : paroxétine, sertraline et venlafaxine — recommandation forte (OO); la fluoxétine, de 1re intention selon Katzman "
      "2014, n'a montré aucun bénéfice sur le TSPT évalué par le clinicien dans le seul essai retenu par la revue du VA/DoD 2023 (données "
      "insuffisantes) : O. Fluvoxamine et mirtazapine : 2e intention selon Katzman 2014, mais appuyées seulement par des essais "
      "ouverts, un essai contre la réboxétine sans placebo (fluvoxamine) et un petit essai pilote contre placebo (mirtazapine, "
      "Davidson 2003; niveau 2), et absentes des traitements recommandés par le VA/DoD 2023 : cases vides. Non recommandés : citalopram (Katzman 2014, niveau "
      "2 négatif), vortioxétine et antipsychotiques en potentialisation comme l'aripiprazole (VA/DoD 2023, recommandation faible contre). "
      "Benzodiazépines : recommandation forte contre (VA/DoD 2023; non recommandés selon Katzman 2014 pour l'alprazolam et le clonazépam) "
      "— sans effet sur les symptômes centraux, elles nuisent aux psychothérapies axées sur le trauma, et leur prise précoce après un "
      "trauma est associée à plus de TSPT (Guina 2015), d'où XX. Prazosine : recommandation faible contre pour l'ensemble des symptômes "
      "(VA/DoD 2023; Raskind 2018), voir la ligne des cauchemars. Les psychothérapies axées sur le trauma (thérapie des processus "
      "cognitifs, exposition prolongée, EMDR) sont à privilégier. Indication canadienne : paroxétine.",
      ["vadod2023", "katzman2014", "davidson2003", "guina2015", "raskind2018", "mono_paxil"]),
    L("cauchemars", "cauchemars liés à un TSPT",
      dict(prazo="O i"),
      "VA/DoD 2023 : prazosine — recommandation faible pour les cauchemars liés au TSPT (et faible contre pour l'ensemble du TSPT). "
      "Katzman 2014 : efficace sur les cauchemars et la qualité du sommeil (niveau 1). Le plus grand essai (Raskind 2018, 304 vétérans) "
      "n'a toutefois montré aucun avantage sur le placebo; deux méta-analyses ultérieures confirment un effet modéré sur les cauchemars "
      "(Reist 2021; Mendes 2025), d'où O. Hors indication au Canada; hypotension orthostatique et syncope de première dose (renvoi i). Non "
      "recommandée pendant la grossesse (CANMAT 2024).",
      ["vadod2023", "katzman2014", "raskind2018", "reist2021", "mendes2025", "canmat2024"]),
    L("toc", "trouble obsessionnel-compulsif (TOC)",
      dict(escit="OO", sert="OO", parox="OO", fluox="OO", fluvox="OO", cit="OO", clomi="O", venla="O", mirt="O", clona="X"),
      "CANMAT/ICOCS 2025 : les six ISRS en 1re intention (niveau 1, efficacité comparable : choisir selon les effets indésirables). Une "
      "méta-analyse en réseau récente (Cohen 2026) ne trouve toutefois pas le citalopram supérieur au placebo chez l'adulte; la "
      "clomipramine y est la plus efficace, mais la moins bien tolérée; paroxétine en 2e intention après 65 ans (effets "
      "anticholinergiques; voir la ligne ≥ 65 ans). Clomipramine : 2e intention (parmi les plus efficaces, mais moins bien tolérée; 100 à "
      "250 mg/j). Venlafaxine XR et mirtazapine : 2e intention selon Katzman 2014 (niveau 2); la venlafaxine n'a pas d'essai contre "
      "placebo et n'est pas de 1re intention selon CANMAT/ICOCS 2025. Clonazépam : non recommandé, seul ou en potentialisation (Katzman "
      "2014, niveau 2 négatif); les autres benzodiazépines n'ont pas de données dans le TOC. Les doses efficaces sont souvent plus élevées "
      "que dans les autres troubles, et la réponse s'évalue après 12 semaines à la dose maximale tolérée. Indications canadiennes : "
      "escitalopram, sertraline, paroxétine, fluoxétine, fluvoxamine, clomipramine.",
      ["canmat_toc2025", "cohen2026", "katzman2014", "mono_anafranil", "mono_luvox", "mono_cipralex"]),
    L("potentialisation", "réponse partielle à un ISRS ou IRSN à dose optimale (potentialisation)",
      dict(arip="OO j", quet="O", prega="O"),
      "TOC : aripiprazole et rispéridone (niveau 1) en potentialisation de 1re intention (CANMAT/ICOCS 2025; Katzman 2014); quétiapine en 2e "
      "intention (Katzman 2014). Environ un tiers des patients résistants répond à l'ajout d'un antipsychotique (Bloch 2006). TAG : prégabaline "
      "en potentialisation de 2e intention (Katzman 2014, niveau 2); quétiapine et aripiprazole en 3e intention. TSPT : antipsychotiques en "
      "potentialisation non recommandés (VA/DoD 2023; ligne TSPT). Avant de potentialiser : vérifier l'observance, la dose et la durée (TOC : "
      "12 semaines à la dose maximale tolérée) et associer une psychothérapie (TCC, exposition avec prévention de la réponse).",
      ["canmat_toc2025", "katzman2014", "bloch2006", "vadod2023"]),
    L("rapide", "soulagement rapide requis (en attendant l'effet de l'antidépresseur)",
      bzd("O", prega="O", hydrox="O", buspi="X"),
      "Les ISRS et IRSN agissent en 2 à 6 semaines. Benzodiazépines : effet en quelques heures; utiles au début d'un ISRS pour hâter la réponse "
      "(trouble panique, niveau 1 : Goddard 2001; Pollack 2003), à doses régulières, pour quelques semaines, puis diminuées graduellement "
      "(Katzman 2014; renvoi g). Prégabaline : effet anxiolytique dès la 1re semaine dans le TAG (Katzman 2014). Hydroxyzine : effet rapide, "
      "option à court terme (Guaiana 2010). Buspirone : délai de 2 à 4 semaines, inefficace au besoin (Chessick 2006). Aucune de ces options "
      "ne remplace le traitement de fond.",
      ["katzman2014", "goddard2001", "pollack2003", "guaiana2010", "chessick2006"]),
])

groupe("PROFIL CLINIQUE ET PRÉFÉRENCES", [
    L("insomnie", "insomnie marquée (molécule sédative souhaitée)",
      dict(mirt="OO", quet="OO", fluvox="O", clomi="O", hydrox="O", prega="O"),
      "Repris du tableau des antidépresseurs : mirtazapine et quétiapine XR, les plus sédatives, et fluvoxamine (CANMAT 2023; Alberti 2015). "
      "Clomipramine et hydroxyzine : sédation (monographies). Prégabaline : somnolence fréquente, amélioration du sommeil dans le TAG "
      "(monographie). Benzodiazépines : sédatives, mais leur usage prolongé pour dormir est à éviter (Pottie 2018) : cases laissées vides.",
      ["canmat2023", "alberti2015", "mono_anafranil", "mono_atarax", "mono_lyrica", "pottie2018"]),
    L("surdose", "si pt à risque d'une tentative de suicide par surdose Rx",
      bzd("X", escit="O", sert="O", parox="O", fluox="O", fluvox="O", cit="X b", venla="X c", mirt="X", quet="X", clomi="XX",
          prega="X", hydrox="X", propra="X"),
      "Repris du tableau des antidépresseurs : les ISRS sont les moins toxiques, sauf le citalopram (QT, convulsions); venlafaxine (renvoi "
      "c) et mirtazapine plus toxiques (Hawton 2010; Nelson et Spyker 2017); quétiapine : sédation, hypotension, QT. Citalopram et "
      "venlafaxine : X, comme dans le tableau des antidépresseurs (désavantage marqué, sans contre-indication). Clomipramine : les "
      "tricycliques sont parmi les antidépresseurs les plus toxiques en surdose (arythmies, convulsions, coma; Hawton 2010; monographie), "
      "d'où XX. Propranolol : bradycardie, hypotension et convulsions en surdose. Hydroxyzine : allongement du QT, torsades de pointes et "
      "convulsions (monographie). Benzodiazépines et prégabaline : peu létales seules, mais dangereuses avec l'alcool ou les opioïdes "
      "(mises en garde encadrées); l'alprazolam est plus toxique que les autres benzodiazépines (Isbister 2004). Remettre de petites "
      "quantités à la fois.",
      ["hawton2010", "nelson2017", "mono_anafranil", "mono_atarax", "mono_xanax", "mono_lyrica", "isbister2004", "mono_seroquel"]),
    L("poids", "ne tolérerait pas le gain pondéral",
      dict(parox="X", fluox="O", fluvox="O", vort="O", mirt="X", clomi="X", prega="X", quet="X", arip="X"),
      "Repris du tableau des antidépresseurs (CANMAT 2023; Serretti et Mandelli 2010) : paroxétine et mirtazapine défavorables; quétiapine "
      "et aripiprazole (antipsychotiques) — les XX de la paroxétine, de la mirtazapine et de la quétiapine deviennent X (désavantage "
      "marqué, sans contre-indication); fluoxétine, fluvoxamine et vortioxétine favorables. Clomipramine : appétit et gain de poids "
      "(monographie). Prégabaline : gain de poids et œdème périphérique dose-dépendants (monographie). Buspirone, hydroxyzine et "
      "benzodiazépines : sans effet notable sur le poids.",
      ["canmat2023", "serretti2010", "mono_lyrica", "mono_anafranil", "mono_seroquel", "mono_abilify"]),
    L("sexuel", "ne tolérerait pas des troubles sexuels",
      dict(escit="X", sert="X", parox="X", fluox="X", fluvox="X", cit="X", venla="X", dulox="X", clomi="X", vort="O", mirt="O"),
      "Repris du tableau des antidépresseurs (Serretti et Chiesa 2009; CANMAT 2023) : dysfonction sexuelle plus fréquente qu'avec le "
      "placebo avec les ISRS et les IRSN; taux proches du placebo avec la mirtazapine et la vortioxétine (vortioxétine : effet "
      "dose-dépendant, seule la dose de 5 mg est non inférieure au placebo; Jacobsen 2016). Clomipramine : troubles de la libido et de "
      "l'éjaculation (monographie). Prégabaline, buspirone, hydroxyzine, benzodiazépines : peu de données comparatives (cases vides).",
      ["serretti2009", "canmat2023", "mono_anafranil", "jacobsen2016"]),
    L("oubli", "oublie souvent des doses (risque de symptômes d'arrêt)",
      dict(parox="X", fluox="O", venla="X", vort="O", mirt="O", clomi="X", prega="X", alpra="X", clona="O", diaz="O", lora="X", oxaz="X"),
      "Repris du tableau des antidépresseurs (CANMAT 2023; Henssler 2024; Kalfas 2025) : risque élevé de symptômes d'arrêt avec la "
      "paroxétine et la venlafaxine (demi-vie courte; X : désavantage, pas une contre-indication), faible avec la fluoxétine, la "
      "vortioxétine (demi-vie d'environ 66 heures; la monographie signale tout de même des symptômes possibles après un arrêt brusque) et "
      "la mirtazapine. Clomipramine : symptômes d'arrêt brusque (monographie). Prégabaline : insomnie, nausées, céphalées, anxiété et "
      "convulsions possibles après un arrêt brusque; arrêt graduel sur au moins une semaine (monographie). Benzodiazépines à demi-vie "
      "courte ou intermédiaire (alprazolam, lorazépam, oxazépam) : rebond et sevrage entre les doses ou à l'oubli (monographies); à "
      "demi-vie longue (clonazépam, diazépam) : moins de rebond, d'où O.",
      ["canmat2023", "henssler2024", "kalfas2025", "mono_trintellix", "mono_anafranil", "mono_lyrica", "mono_xanax", "mono_ativan", "mono_valium", "mono_rivotril"]),
    L("alcool", "consommation abusive d'alcool ou trouble lié aux substances",
      bzd("XX", escit="O", mirt="O", buspi="O", prega="X", dulox="XX"),
      "Benzodiazépines : à éviter en cas de trouble lié à l'alcool ou à une autre substance (abus, dépendance, dépression respiratoire "
      "additive; mises en garde encadrées des monographies; Katzman 2014), d'où XX — l'oxazépam et le diazépam restent indiqués pour "
      "traiter un sevrage d'alcool encadré, une autre situation. Prégabaline : mésusage et abus rapportés, surtout chez les personnes qui "
      "ont un trouble lié aux opioïdes (Evoy 2017). Buspirone : potentiel d'abus minimal selon ses données précliniques (monographie; voir "
      "la ligne opioïdes); a réduit l'anxiété et la consommation chez des buveurs anxieux dans un ECR (Kranzler 1994). Duloxétine : en cas "
      "de consommation importante d'alcool, à n'utiliser que dans des circonstances exceptionnelles (atteintes hépatiques graves, dont des "
      "insuffisances hépatiques mortelles; monographie canadienne), d'où XX; aucune restriction propre aux autres substances (le "
      "comparateur permet de préciser). Repris du tableau des antidépresseurs : données favorables mais limitées pour l'escitalopram et la "
      "mirtazapine (Muhonen 2008; Yoon 2006); sertraline : bénéfice chez les buveurs à début tardif, aucun à début précoce (Pettinati "
      "2000); seule, sans effet sur la consommation, mais utile avec la naltrexone (Pettinati 2010) : case vide.",
      ["katzman2014", "mono_xanax", "mono_ativan", "evoy2017", "kranzler1994", "mono_buspirone", "mono_duloxetine", "muhonen2008", "yoon2006", "pettinati2000", "pettinati2010"]),
    L("conduite", "conduit un véhicule ou fait un travail exigeant de la vigilance",
      bzd("X", mirt="X", quet="X", clomi="X", prega="X", hydrox="X"),
      "Benzodiazépines : risque d'accident de la route accru (méta-analyse, Rapoport 2009), surtout en début de traitement, à doses élevées et "
      "avec l'alcool. Sédation et étourdissements : prégabaline, hydroxyzine, mirtazapine, quétiapine, clomipramine (monographies). ISRS, IRSN, "
      "vortioxétine et buspirone : peu d'effet sur la vigilance aux doses habituelles (cases vides). Conseiller de ne pas conduire tant que "
      "l'effet du médicament n'est pas connu.",
      ["rapoport2009", "mono_lyrica", "mono_atarax", "mono_remeron", "mono_seroquel", "mono_anafranil"]),
])

groupe("INTERACTIONS MÉDICAMENTEUSES", [
    L("opioides", "prend un opioïde",
      bzd("XX", prega="X", buspi="X"),
      "Benzodiazépines : mise en garde encadrée des monographies canadiennes — l'association aux opioïdes peut causer une sédation profonde, une "
      "dépression respiratoire, le coma et la mort; la réserver aux patients sans autre option, aux doses et durées minimales, d'où XX. "
      "Prégabaline : mise en garde encadrée semblable (monographie de Lyrica, 2024 : limiter doses et durée) et risque de décès lié aux opioïdes "
      "augmenté (Gomes 2018), d'où X. Buspirone : la monographie générique de 2026 reprend la même mise en garde encadrée que celle des benzodiazépines (opioïdes, abus, sevrage), alors que ses données précliniques indiquent un potentiel d'abus minimal : X par prudence. Avec les ISRS et IRSN, le tramadol et la méthadone exposent au syndrome sérotoninergique (méthadone : "
      "QT aussi); codéine et tramadol : voir la ligne CYP2D6.",
      ["mono_ativan", "mono_xanax", "mono_lyrica", "gomes2018", "mono_buspirone"]),
    L("cyp2d6", "prend un substrat du CYP2D6 (codéine, tramadol, tamoxifène)",
      dict(sert="X", parox="X", fluox="X", fluvox="X", venla="O", dulox="X", mirt="O", clomi="X"),
      "Repris du tableau des antidépresseurs (CANMAT 2023; Kelly 2010) : inhibiteurs puissants du CYP2D6 — fluoxétine, paroxétine (X : "
      "désavantage marqué, sans contre-indication; à éviter avec le tamoxifène, ce que le comparateur permet de préciser); modérés — "
      "duloxétine, sertraline (dose-dépendant); la fluvoxamine inhibe surtout les CYP1A2 et 2C19; venlafaxine et mirtazapine l'inhibent "
      "peu. Clomipramine : métabolisée par le CYP2D6, qu'elle inhibe aussi (monographie). Codéine et tramadol : moins d'analgésie; "
      "tamoxifène : moins de métabolite actif (surmortalité par cancer du sein avec la paroxétine dans Kelly 2010, non retrouvée dans "
      "Donneyong 2016 ni Haque 2016). Aripiprazole et propranolol sont des substrats du 2D6 (aripiprazole : moitié de la dose avec la "
      "fluoxétine ou la paroxétine; monographie).",
      ["canmat2023", "kelly2010", "donneyong2016", "haque2016", "mono_anafranil", "mono_abilify"]),
    L("cyp3a4", "prend un inhibiteur puissant du CYP3A4 (clarithromycine, ritonavir)",
      dict(alpra="XX", hydrox="XX", quet="X", arip="X", buspi="X", clona="X", diaz="X", lora="O", oxaz="O", prega="O"),
      "Alprazolam : contre-indiqué avec le kétoconazole et l'itraconazole (monographie de Xanax); hydroxyzine : contre-indiquée avec les "
      "inhibiteurs du CYP3A4/5 (monographie d'Atarax, risque d'allongement du QT), d'où XX. Quétiapine : réduire la dose au sixième; "
      "aripiprazole : à la moitié (monographies; repris du tableau des antidépresseurs). Buspirone : concentrations multipliées par 6 avec "
      "l'érythromycine et par 19 avec l'itraconazole (Kivistö 1997), d'où 2,5 mg une ou deux fois par jour au départ; clonazépam et "
      "diazépam : métabolisés par le CYP3A4, réduire la dose (monographies). Bromazépam : l'itraconazole ne change pas son exposition, "
      "mais la fluvoxamine l'augmente (CYP1A2; monographie). Lorazépam et oxazépam (glucuronidation) et prégabaline (élimination rénale, "
      "sans métabolisme hépatique) échappent à ces interactions, d'où O.",
      ["mono_xanax", "mono_atarax", "mono_seroquel", "mono_abilify", "mono_buspirone", "kivisto1997", "mono_rivotril", "mono_valium", "mono_bromazepam", "mono_ativan", "mono_oxazepam", "mono_lyrica"]),
    L("saignement", "prend un anticoagulant, un antiplaquettaire ou un AINS",
      dict(escit="X", sert="X", parox="X", fluox="X", fluvox="X", cit="X", venla="X", dulox="X", vort="X", mirt="O", clomi="X", prega="O",
           buspi="O"),
      "Repris du tableau des antidépresseurs (CANMAT 2023; Laporte 2017; Quinn 2014) : les agents qui inhibent le recaptage de la "
      "sérotonine augmentent le risque hémorragique, surtout digestif avec un AINS (un IPP l'atténue); fluoxétine et fluvoxamine inhibent "
      "en plus le CYP2C9 (hausse du RNI sous warfarine; argument qui ne vaut ni pour les anticoagulants oraux directs ni pour les AINS), "
      "sans excès démontré de saignements majeurs par rapport aux autres ISRS (Dong 2017; Rahman 2024) : X comme les autres. Clopidogrel : "
      "fluvoxamine et fluoxétine réduisent son activation (CYP2C19; Bykov 2017). Clomipramine : inhibiteur puissant du recaptage de la "
      "sérotonine, même risque (X). Mirtazapine, prégabaline et buspirone n'inhibent pas le recaptage de la sérotonine : options de "
      "rechange (O). Benzodiazépines et hydroxyzine : sans effet connu sur l'hémostase (cases vides).",
      ["canmat2023", "laporte2017", "quinn2014", "dong2017", "rahman2024", "bykov2017", "mono_lyrica", "mono_buspirone"]),
    L("polypharmacie", "prend plusieurs médicaments",
      dict(escit="O", parox="X", fluox="X", fluvox="X", cit="O", dulox="X", vort="O", mirt="O", clomi="X", prega="O", buspi="X",
           hydrox="X", quet="X", arip="X", alpra="X", lora="O", oxaz="O"),
      "Repris du tableau des antidépresseurs (CANMAT 2023, tableau 3.5) : interactions favorables avec l'escitalopram, le citalopram "
      "(attention au QT), la mirtazapine et la vortioxétine; défavorables avec la fluoxétine, la fluvoxamine et la paroxétine (X : "
      "interactions nombreuses à vérifier une à une, sans contre-indication générale). Clomipramine : interactions multiples (CYP, QT, "
      "effets anticholinergiques et sérotoninergiques; monographie). Hydroxyzine : contre-indiquée avec les agents qui allongent le QT et "
      "les inhibiteurs du CYP3A4 (monographie). Alprazolam et buspirone : substrats du CYP3A4 (monographies). Prégabaline (élimination "
      "rénale), lorazépam et oxazépam (glucuronidation) : peu d'interactions pharmacocinétiques, mais dépression additive du SNC avec les "
      "autres sédatifs.",
      ["canmat2023", "mono_anafranil", "mono_atarax", "mono_xanax", "mono_buspirone", "mono_lyrica", "mono_ativan", "mono_oxazepam"]),
])

groupe("COMORBIDITÉ MÉDICALE", [
    L("respiratoire", "apnée du sommeil ou insuffisance respiratoire grave",
      dict(alpra="XX", broma="XX", clona="XX", diaz="XX", lora="X", oxaz="X", prega="X", propra="X"),
      "Alprazolam, bromazépam, clonazépam et diazépam : contre-indiqués en cas d'insuffisance respiratoire grave ou de syndrome d'apnée du "
      "sommeil (monographies), d'où XX; lorazépam et oxazépam (non contre-indiqués) : dépression respiratoire possible, prudence (X). "
      "Prégabaline : dépression respiratoire grave plus probable si la fonction respiratoire est compromise, chez la personne âgée ou avec "
      "d'autres dépresseurs du SNC (monographie). Propranolol (bêtabloquant non sélectif) : bronchospasme possible en MPOC (voir aussi la "
      "ligne asthme). ISRS et buspirone : sans effet respiratoire.",
      ["mono_xanax", "mono_bromazepam", "mono_rivotril", "mono_valium", "mono_ativan", "mono_lyrica", "mono_propranolol"]),
    L("asthme", "asthme ou bronchospasme",
      dict(propra="XX"),
      "Propranolol : bêtabloquant non sélectif, contre-indiqué en cas d'asthme ou de bronchospasme (monographie). Hydroxyzine : contre-indiquée "
      "seulement chez l'asthmatique qui a déjà eu une réaction bronchopulmonaire grave à un antihistaminique (monographie). Les autres "
      "molécules ne posent pas de problème particulier.",
      ["mono_propranolol", "mono_atarax"]),
    L("qt", "intervalle QT long; prend agents qui prolongent l'int. QT",
      dict(escit="XX b", cit="XX b", hydrox="XX", fluox="X", venla="X", mirt="X", quet="X", clomi="X", dulox="O", vort="O"),
      "Repris du tableau des antidépresseurs (monographies; Funk et Bostwick 2013; Beach 2014) : citalopram et escitalopram contre-indiqués en "
      "cas d'allongement connu du QT; mises en garde pour la fluoxétine, la venlafaxine, la mirtazapine et la quétiapine; pas d'allongement "
      "significatif avec la duloxétine et la vortioxétine. Hydroxyzine : contre-indiquée en cas d'allongement du QT ou de torsades, d'arythmie, "
      "de bradycardie importante, d'hypokaliémie ou d'hypomagnésémie, et avec les autres agents qui allongent le QT (monographie d'Atarax, "
      "2022), d'où XX. Clomipramine : troubles de la conduction et arythmies (mise en garde encadrée; monographie).",
      ["mono_celexa", "mono_cipralex", "funk2013", "beach2014", "mono_atarax", "mono_anafranil", "mono_trintellix", "mono_seroquel"]),
    L("coronarien", "maladie coronarienne (post-infarctus) ou insuffisance cardiaque",
      dict(sert="OO", escit="O b", cit="O b", fluox="O", mirt="O", venla="X", clomi="XX", hydrox="X", prega="X"),
      "Repris du tableau des antidépresseurs : sertraline (SADHART, SADHART-CHF), citalopram (CREATE), escitalopram (EsDEPACS, MOOD-HF), "
      "mirtazapine (MIND-IT); venlafaxine : hausse de la fréquence cardiaque et de la pression. Clomipramine : contre-indiquée en phase de "
      "récupération d'un infarctus et en insuffisance cardiaque aiguë (monographie), d'où XX. Hydroxyzine : contre-indiquée en cas d'arythmie ou "
      "de bradycardie importante (monographie). Prégabaline : œdème périphérique et cas d'insuffisance cardiaque rapportés, prudence en "
      "insuffisance cardiaque (monographie).",
      ["sadhart2002", "sadhartchf2010", "create2007", "esdepacs2018", "moodhf2016", "mindit2007", "mono_anafranil", "mono_atarax",
       "mono_lyrica"]),
    L("hta", "hypertension artérielle non contrôlée",
      dict(escit="O", sert="O", fluox="O", cit="O", venla="X", dulox="X", vort="O", mirt="O", propra="O", prazo="O"),
      "Repris du tableau des antidépresseurs : venlafaxine — hausse dose-dépendante et soutenue de la pression (X); ISRS, mirtazapine et "
      "vortioxétine n'élèvent pas la pression (O). Duloxétine : hausse moyenne minime, mais crises hypertensives rapportées; prudence en "
      "cas d'HTA non maîtrisée (monographie canadienne) : X. Propranolol et prazosine sont des antihypertenseurs (O), avec un risque "
      "d'hypotension s'ils s'ajoutent à un traitement déjà efficace.",
      ["mono_effexor", "mono_duloxetine", "inesss2024", "mono_propranolol", "mono_prazosine"]),
    L("foie", "maladie du foie ou insuffisance hépatique",
      dict(escit="O", sert="X", parox="X", fluox="X", fluvox="X", cit="O", venla="X", dulox="XX", clomi="XX", prega="O", buspi="XX",
           hydrox="X", quet="X", alpra="XX", broma="XX", clona="XX", diaz="XX", lora="O", oxaz="O"),
      "Repris du tableau des antidépresseurs (CANMAT 2023; Voican 2014; INESSS 2024) : duloxétine contre-indiquée; fluoxétine, sertraline, "
      "fluvoxamine et paroxétine non recommandées en insuffisance modérée ou grave; citalopram et escitalopram à doses réduites (renvoi "
      "b); venlafaxine : dose réduite de 50 % (monographie), d'où X. Contre-indiqués selon les monographies : clomipramine (atteinte "
      "hépatique), buspirone (insuffisance hépatique grave), alprazolam, bromazépam, clonazépam et diazépam (insuffisance hépatique grave; "
      "encéphalopathie), d'où XX. Lorazépam et oxazépam : glucuronidation, sans métabolite actif, les benzodiazépines à privilégier si "
      "l'une est nécessaire (O; prudence en cirrhose décompensée). Prégabaline : sans métabolisme hépatique (O). Hydroxyzine : réduire la "
      "dose quotidienne du tiers, éviter si l'atteinte est grave (monographie).",
      ["mono_duloxetine", "canmat2023", "voican2014", "inesss2024", "mono_anafranil", "mono_buspirone", "mono_xanax", "mono_bromazepam", "mono_rivotril", "mono_valium", "mono_ativan", "mono_oxazepam", "mono_atarax", "mono_effexor"]),
    L("rein", "insuffisance rénale sévère (ClCr < 30 ml/min)",
      dict(escit="X", parox="X", cit="X", venla="X", mirt="X", prega="X", hydrox="X", dulox="XX", clomi="XX", buspi="XX"),
      "Repris du tableau des antidépresseurs (INESSS 2024; monographies) : duloxétine contre-indiquée; ajustements pour la venlafaxine, la "
      "paroxétine, la mirtazapine, le citalopram et l'escitalopram; sertraline sans ajustement (Nagler 2012). Contre-indiquées selon les "
      "monographies : buspirone (insuffisance rénale grave) et clomipramine (atteinte rénale), d'où XX. Prégabaline : élimination rénale, dose "
      "selon la ClCr (30 à 60 ml/min : 75 à 300 mg/j; 15 à 30 : 25 à 150 mg/j; moins de 15 : 25 à 75 mg/j; monographie). Hydroxyzine : "
      "réduire de 50 % en insuffisance modérée ou grave (monographie). Lorazépam et oxazépam : pas d'ajustement habituel.",
      ["mono_duloxetine", "inesss2024", "nagler2012", "mono_buspirone", "mono_anafranil", "mono_lyrica", "mono_atarax"]),
    L("epilepsie", "épilepsie ou risque de convulsions",
      dict(escit="O", sert="O", cit="O", clona="O", clomi="X"),
      "Repris du tableau des antidépresseurs (ILAE, Mula 2022 : les ISRS sont le traitement pharmacologique de 1re intention de la dépression "
      "chez l'adulte épileptique). Clomipramine : abaisse le seuil convulsif de façon dose-dépendante (mise en garde encadrée; monographie). "
      "Clonazépam : anticonvulsivant (sa seule indication canadienne); l'arrêt brusque de toute benzodiazépine, ou de la prégabaline, peut "
      "toutefois provoquer des convulsions.",
      ["mula2022", "mono_anafranil", "mono_rivotril", "mono_lyrica"]),
    L("glaucome", "glaucome à angle fermé",
      bzd("XX", clomi="XX", dulox="XX", hydrox="X", parox="X"),
      "Contre-indiqués selon les monographies : les six benzodiazépines du tableau (glaucome à angle fermé — aigu pour l'alprazolam et le "
      "lorazépam, tout antécédent de glaucome pour l'oxazépam) la clomipramine (effet atropinique) et la duloxétine (à éviter en cas de "
      "glaucome à angle fermé non maîtrisé : mydriase; monographie canadienne), d'où XX — le comparateur permet de préciser un glaucome "
      "maîtrisé. Hydroxyzine et paroxétine : effets anticholinergiques (Beers 2023). Les ISRS et IRSN peuvent dilater la pupille et "
      "déclencher une crise chez les personnes dont l'angle est étroit (monographies) : examen ophtalmologique en cas de doute. Un "
      "glaucome à angle ouvert traité n'est pas une contre-indication.",
      ["mono_xanax", "mono_ativan", "mono_bromazepam", "mono_rivotril", "mono_valium", "mono_oxazepam", "mono_anafranil", "mono_duloxetine", "beers2023"]),
    L("prostate", "hypertrophie de la prostate ou rétention urinaire",
      dict(clomi="X", hydrox="X", parox="X", prazo="O"),
      "Effets anticholinergiques : clomipramine (mise en garde encadrée : rétention urinaire, surtout avec une hypertrophie de la prostate; "
      "monographie), hydroxyzine, paroxétine (Beers 2023). Prazosine : alpha-bloquant, qui relâche le col vésical (O).",
      ["mono_anafranil", "beers2023", "mono_prazosine"]),
    L("douleur", "douleur neuropathique ou fibromyalgie",
      dict(dulox="OO", prega="OO", venla="O d"),
      "Duloxétine et prégabaline : 1re intention en douleur neuropathique (NeuPSIG, Soliman 2025; Moulin 2014) et indiquées au Canada pour la douleur "
      "neuropathique et la fibromyalgie (monographies; Fitzcharles 2013). Venlafaxine : efficace à 150–225 mg/j (Rowbotham 2004; renvoi d). "
      "Repris en partie du tableau des antidépresseurs.",
      ["neupsig2025", "moulin2014", "fitzcharles2013", "rowbotham2004", "mono_lyrica", "mono_duloxetine"]),
    L("migraine", "céphalées chroniques (migraine, céphalée de tension)",
      dict(propra="OO", venla="O", dulox="O", mirt="O"),
      "Propranolol : recommandation forte de la Société canadienne des céphalées pour la prévention de la migraine (preuve de qualité élevée; "
      "Pringsheim 2012), d'où OO. Repris du tableau des antidépresseurs : venlafaxine (Pringsheim 2012), mirtazapine (céphalée de tension; "
      "Bendtsen 2004), duloxétine (études ouvertes; Volpe 2008; Young 2013); les ISRS ne font pas mieux que le placebo (Banzi 2015).",
      ["pringsheim2012", "banzi2015", "bendtsen2004", "volpe2008", "young2013"]),
    L("diabete", "diabète",
      dict(escit="O", sert="O", fluox="O", cit="O", dulox="O", parox="X", fluvox="X", mirt="X", quet="X", arip="X", clomi="X", propra="X"),
      "Repris du tableau des antidépresseurs (Lustman 2006; Diabète Canada, Robinson 2018) : ISRS acceptables; paroxétine et mirtazapine (gain "
      "de poids), fluvoxamine (CYP2C9 et sulfonylurées), antipsychotiques (hyperglycémie, dyslipidémie) défavorables; duloxétine : traite aussi "
      "la neuropathie diabétique. Clomipramine : appétit et gain de poids (monographie). Propranolol : peut masquer les signes d'hypoglycémie "
      "(tachycardie, tremblements) chez le patient traité par insuline ou sulfonylurée (monographie). Prégabaline : gain de poids et œdème à "
      "surveiller (case vide).",
      ["lustman2006", "robinson2018", "canmat2023", "mono_seroquel", "mono_abilify", "mono_anafranil", "mono_propranolol", "mono_lyrica"]),
])

groupe("SITUATIONS SPÉCIALES", [
    L("moins18", "âge < 18 ans (surveiller : idées suicidaires)",
      bzd("X", sert="OO", escit="O", fluox="O", fluvox="O", parox="X", venla="X", clomi="X", quet="X", arip="X"),
      "Lignes directrices de l'AACAP (Walter 2020) : ISRS recommandés, avec la TCC, pour les troubles anxieux de l'enfant et de "
      "l'adolescent (TAG, anxiété sociale, anxiété de séparation, trouble panique). Sertraline : la mieux étudiée (essai CAMS, Walkup 2008 "
      ": l'association TCC et sertraline est la plus efficace), d'où OO; fluoxétine, fluvoxamine et escitalopram : essais favorables (O). "
      "Paroxétine et venlafaxine : idées et comportements suicidaires (et hostilité pour la venlafaxine) plus fréquents que sous placebo "
      "dans leurs essais pédiatriques (monographies), d'où X; l'AACAP suggère les IRSN comme classe (recommandation faible), mais aucun "
      "n'est indiqué au Canada avant 18 ans. Clomipramine : non recommandée avant 18 ans selon la monographie canadienne (l'étiquette "
      "américaine autorise le TOC dès 10 ans). Benzodiazépines : non recommandées avant 18 ans (monographies), sans preuve d'efficacité "
      "chez l'enfant. Quétiapine et aripiprazole : non autorisés pour ces indications. Mise en garde encadrée des antidépresseurs : idées "
      "et comportements suicidaires avant 25 ans.",
      ["walter2020", "walkup2008", "mono_anafranil", "mono_xanax", "mono_bromazepam", "mono_effexor", "mono_paxil"]),
    L("plus65", "âge ≥ 65 ans (chutes, hyponatrémie, interactions)",
      dict(escit="b", sert="O", parox="X", fluox="X", cit="b", vort="O", clomi="XX", prega="X", hydrox="XX", quet="X", prazo="X", arip="X",
           alpra="XX", broma="XX", clona="XX", diaz="XX", lora="X", oxaz="X"),
      "Critères de Beers 2023 : éviter les benzodiazépines (troubles cognitifs, délirium, chutes, fractures, accidents de la route), les "
      "antihistaminiques de 1re génération comme l'hydroxyzine et les tricycliques comme la clomipramine (effets anticholinergiques); les "
      "monographies canadiennes des benzodiazépines recommandent d'éviter l'usage prolongé chez la personne âgée, d'où XX. Si une "
      "benzodiazépine est indispensable : lorazépam ou oxazépam (sans métabolite actif), à faibles doses et pour peu de temps (X). "
      "Hydroxyzine : à éviter, au plus 50 mg/j (monographie d'Atarax). Prégabaline : étourdissements, somnolence, chutes; ajuster à la "
      "fonction rénale. Prazosine : hypotension orthostatique (Beers 2023). Quétiapine et aripiprazole : antipsychotiques à éviter hors "
      "indications approuvées (Beers 2023; l'anxiété n'en est pas une) : X. Repris du tableau des antidépresseurs : sertraline et "
      "vortioxétine favorables; duloxétine : ECR positif chez la personne âgée déprimée (Raskin 2007), mais les IRSN pourraient augmenter "
      "le risque de chute et d'hyponatrémie (Beers 2023) : case vide; paroxétine (anticholinergique; 2e intention dans le TOC après 65 ans "
      "selon CANMAT/ICOCS 2025) et fluoxétine défavorables; citalopram et escitalopram à doses réduites (renvoi b). Surveiller la natrémie "
      "sous ISRS et IRSN (hyponatrémie : IRSN 7,4 %, ISRS 5,6 %, mirtazapine 1,0 %; Gheysens 2024).",
      ["beers2023", "mono_ativan", "mono_xanax", "mono_atarax", "mono_lyrica", "canmat_toc2025", "raskin2007", "katona2012", "inesss2024",
       "gheysens2024"]),
    L("enceinte", "enceinte ou planifie l'être",
      bzd("X", escit="O", sert="O", cit="O", parox="X", prega="X", quet="X", vort="X k", buspi="X k", hydrox="XX", prazo="X"),
      "CANMAT 2024 (périnatalité) : TAG — escitalopram et sertraline en 1re intention; citalopram, duloxétine, fluoxétine et venlafaxine "
      "en 2e (cases vides); paroxétine (signal de malformations cardiaques dans Reefhuis 2015, non retrouvé dans Huybrechts 2014 : mise en "
      "garde et non contre-indication, d'où X comme dans le tableau des antidépresseurs), prégabaline (possible faible hausse des "
      "malformations majeures; pas d'effet neurodéveloppemental net face aux comparateurs actifs; Dudukina 2023; Richardson 2023), "
      "quétiapine et mirtazapine en 3e intention; TOC — citalopram, escitalopram, fluvoxamine et sertraline en 1re intention, clomipramine "
      "et fluoxétine en 2e; TSPT — sertraline en 1re intention, prazosine non recommandée. Benzodiazépines : usage quotidien non "
      "recommandé pendant la grossesse (prises régulières jusqu'à l'accouchement : détresse respiratoire, somnolence et admission du "
      "nouveau-né en néonatalogie); l'usage occasionnel est moins préoccupant (X). Hydroxyzine : contre-indiquée en début de grossesse "
      "(1er trimestre; monographie), d'où XX. Buspirone et vortioxétine : données insuffisantes (renvoi k). Ne pas cesser brusquement un "
      "traitement efficace.",
      ["canmat2024", "huybrechts2014", "reefhuis2015", "mono_atarax", "dudukina2023", "richardson2023"]),
    L("allaite", "allaite",
      dict(alpra="X", broma="X", clona="X", diaz="X", sert="OO", escit="O", cit="O", fluox="X", prega="X", hydrox="X k", buspi="X",
           vort="X k", prazo="X k", arip="X"),
      "CANMAT 2024 : TAG pendant l'allaitement — escitalopram et sertraline en 1re intention (sertraline, la plus documentée : OO, repris "
      "du tableau des antidépresseurs); citalopram, duloxétine, fluoxétine (demi-vie longue, dose relative au nourrisson plus élevée : X) "
      "et venlafaxine en 2e; lorazépam (sédation du nourrisson), prégabaline, quétiapine, mirtazapine et paroxétine en 3e intention. "
      "Benzodiazépines : sédation du nourrisson possible, surtout avec les agents à demi-vie longue (diazépam, clonazépam) et l'alprazolam "
      "(X). Lorazépam et oxazépam : faibles concentrations dans le lait, sans effet indésirable aux doses usuelles (LactMed); le lorazépam "
      "est la benzodiazépine à privilégier selon la ligne directrice conjointe de 2025 (Brunner 2025) : cases vides, à faibles doses et "
      "peu de temps. Buspirone : dose relative au nourrisson inférieure à 1 % (Krutsch 2024), mais peu de données cliniques : X. Données "
      "insuffisantes : hydroxyzine, vortioxétine, prazosine (renvoi k). Aripiprazole : peut réduire la production de lait (LactMed). "
      "Propranolol : compatible avec l'allaitement (LactMed).",
      ["canmat2024", "lactmed", "brunner2025", "krutsch2024"]),
])

# Renvoi affiché à la fin du libellé d'une ligne (aucun pour ce tableau).
RENVOI_LIBELLE = {}
