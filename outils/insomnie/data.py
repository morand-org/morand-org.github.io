# -*- coding: utf-8 -*-
"""Données du tableau « Individualiser le traitement de l'insomnie » (adulte, traitement médicamenteux), version 2026.
Méthode du tableau d'Eric Teboul M.D. (mai 2017, antidépresseurs) appliquée à l'insomnie : le type d'insomnie et la durée prévue du
traitement viennent en tête. La thérapie cognitivo-comportementale de l'insomnie (TCC-I) reste le traitement de 1re intention; le
tableau ne cote que les médicaments, pour les cas où un médicament est jugé nécessaire.
Une seule source pour la page web, le guide PDF et l'outil : colonnes, lignes, cotes, justification de chaque ligne, renvois et
références. Molécules commercialisées au Canada (base de données sur les produits pharmaceutiques de Santé Canada, décembre 2026);
statut RAMQ précisé pour chacune."""

# ---------------------------------------------------------------- colonnes
# bloc : ind = indiqués pour l'insomnie (antagonistes des récepteurs de l'orexine, doxépine à faible dose, hypnotiques Z);
#        bzd = benzodiazépines (court terme); hors = hors indication, selon la comorbidité; mvl = vente libre.
COLS = [
    dict(id="lembo", dci="Lemborexant",            marque="Dayvigo®",            fn_dci="a", fn_marque="h", bloc="ind"),
    dict(id="dari",  dci="Daridorexant",           marque="Quviviq®",            fn_dci="a", fn_marque="h", bloc="ind"),
    dict(id="doxe",  dci="Doxépine (faible dose)", marque="Silenor®",            fn_dci="b", fn_marque="h", bloc="ind"),
    dict(id="zopi",  dci="Zopiclone",              marque="Imovane®",            fn_dci="c", fn_marque="h", bloc="ind"),
    dict(id="eszo",  dci="Eszopiclone",            marque="Lunesta®",            fn_dci="c", fn_marque="h", bloc="ind"),
    dict(id="zolp",  dci="Zolpidem",               marque="Sublinox®", fn_dci="c", fn_marque="h", bloc="ind"),
    dict(id="tema",  dci="Témazépam",              marque="Restoril®",           fn_dci="d", fn_marque="",  bloc="bzd"),
    dict(id="lora",  dci="Lorazépam",              marque="Ativan®",             fn_dci="d", fn_marque="e", bloc="bzd"),
    dict(id="oxaz",  dci="Oxazépam",               marque="(générique)",         fn_dci="d", fn_marque="e", bloc="bzd"),
    dict(id="trazo", dci="Trazodone",              marque="(générique)", fn_dci="e", fn_marque="", bloc="hors"),
    dict(id="mirta", dci="Mirtazapine",            marque="Remeron®",            fn_dci="e", fn_marque="",  bloc="hors"),
    dict(id="quet",  dci="Quétiapine",             marque="Seroquel®",           fn_dci="e", fn_marque="",  bloc="hors"),
    dict(id="gaba",  dci="Gabapentine",            marque="Neurontin®",          fn_dci="e", fn_marque="",  bloc="hors"),
    dict(id="mela",  dci="Mélatonine",             marque="produit naturel",     fn_dci="f", fn_marque="h", bloc="mvl"),
    dict(id="antih", dci="Diphenhydramine, doxylamine", marque="Nytol®, Unisom®", fn_dci="g", fn_marque="h", bloc="mvl"),
]
IDS = [c["id"] for c in COLS]
NOM = {c["id"]: c["dci"] for c in COLS}
BLOCS = {"ind": "Indiqués pour l'insomnie", "bzd": "Benzodiazépines (court terme)", "hors": "Hors indication, selon la comorbidité",
         "mvl": "Vente libre"}
ADRO = ("lembo", "dari")
Z = ("zopi", "eszo", "zolp")
BZD = ("tema", "lora", "oxaz")
BZRA = Z + BZD          # agonistes des récepteurs des benzodiazépines (hypnotiques Z et benzodiazépines)
HORS = ("trazo", "mirta", "quet", "gaba")
# Statut RAMQ : non inscrits à la Liste des médicaments (vente libre comprise).
NON_INSCRITS = ("lembo", "dari", "doxe", "zopi", "eszo", "zolp", "mela", "antih")

# ---------------------------------------------------------------- renvois (légende)
RENVOIS = [
    ("a", "Antagonistes des récepteurs de l'orexine (ADRO) : lemborexant 5 mg (jusqu'à 10 mg), daridorexant 50 mg (25 mg en insuffisance "
          "hépatique modérée ou avec un inhibiteur modéré du CYP3A4), immédiatement ou dans les 30 minutes avant le coucher, avec au moins "
          "7 heures avant le réveil prévu (monographies). Efficaces sur l'endormissement et le maintien du sommeil, études jusqu'à 12 mois, "
          "sans dépendance ni insomnie de rebond observées; seuls hypnotiques recommandés au-delà de 4 semaines (European Insomnia Guideline "
          "2023; Le Médecin du Québec 2024). Contre-indiqués dans la narcolepsie; interactions par le CYP3A4; paralysie du sommeil, "
          "hallucinations hypnagogiques et cauchemars possibles."),
    ("b", "Doxépine à faible dose (Silenor® 3 et 6 mg, et générique) : insomnie de maintien seulement (réveils nocturnes, réveil précoce); "
          "6 mg, 3 mg au départ chez la personne âgée, au plus 6 mg; dans les 30 minutes avant le coucher et pas dans les 3 heures suivant "
          "un repas. Contre-indiquée avec un IMAO (14 jours), en cas de glaucome à angle fermé non traité ou de rétention urinaire grave "
          "(monographie). À ces doses, effet antihistaminique sans effet anticholinergique notable; acceptable après 65 ans jusqu'à 6 mg/j "
          "(Beers 2023). Ne pas confondre avec les capsules antidépressives (10 mg et plus)."),
    ("c", "Hypnotiques Z (zopiclone, eszopiclone, zolpidem) : usage de courte durée, habituellement 7 à 10 jours selon les monographies, au "
          "plus 4 semaines (European Insomnia Guideline 2023). Mise en garde encadrée : abus, mésusage, dépendance et sevrage; risque accru "
          "avec les opioïdes et l'alcool. Contre-indiqués après des comportements complexes du sommeil (conduite automobile ou autre "
          "activité sans être réveillé) sous un hypnotique, dans la myasthénie, l'insuffisance respiratoire grave ou l'apnée du sommeil "
          "importante et l'insuffisance hépatique grave (zopiclone, zolpidem). Somnolence le lendemain : zolpidem 5 mg chez la femme, "
          "zopiclone 3,75 mg au départ, eszopiclone 1 mg au départ."),
    ("d", "Benzodiazépines : courte durée seulement (témazépam : 7 à 10 jours, réévaluation complète au-delà de 2 à 3 semaines; "
          "monographie); dépendance, tolérance, insomnie de rebond, chutes, troubles cognitifs et somnolence le lendemain. Mise en garde "
          "encadrée : abus, sevrage potentiellement grave, association aux opioïdes. Toujours diminuer graduellement (Pottie 2018). "
          "Lorazépam, oxazépam et témazépam, sans métabolite actif (glucuronidation), sont à préférer si une benzodiazépine est jugée "
          "inévitable; éviter le flurazépam et le nitrazépam (longue demi-vie)."),
    ("e", "Hors indication pour l'insomnie : trazodone, mirtazapine, quétiapine, gabapentine, lorazépam et oxazépam n'ont pas d'indication "
          "canadienne pour l'insomnie. Antidépresseurs sédatifs : données peu nombreuses et de faible qualité (Everitt 2018); antipsychotiques : "
          "non recommandés (European Insomnia Guideline 2023). À réserver à une comorbidité qu'ils traitent aussi (dépression, douleur, "
          "syndrome des jambes sans repos, trouble psychotique)."),
    ("f", "Mélatonine : produit de santé naturel en vente libre (choisir un produit portant un NPN). Effet faible sur l'insomnie chronique "
          "(non recommandée par l'European Insomnia Guideline 2023 et l'AASM 2017); utile dans le syndrome de retard de phase : 1 à 3 mg, 1 à "
          "2 heures avant le coucher, avec la lumière vive le matin (Le Médecin du Québec 2024)."),
    ("g", "Antihistaminiques H1 sédatifs en vente libre (diphenhydramine, doxylamine) : non recommandés pour l'insomnie (European Insomnia "
          "Guideline 2023; AASM 2017); tolérance après quelques jours, effets anticholinergiques, somnolence le lendemain; à éviter après "
          "65 ans (Beers 2023, recommandation forte). Vérifier les produits combinés (analgésique « nuit »)."),
    ("h", "Non inscrit à la Liste des médicaments de la RAMQ : coût à la charge du patient ou de son assureur privé. Lemborexant et "
          "daridorexant : refus d'inscription recommandé par l'INESSS (juin 2025), décision du ministre suspendue (juillet 2025). Doxépine "
          "à faible dose, zopiclone, eszopiclone et zolpidem : non couverts (fiche RUSHGQ des hypnosédatifs, janvier 2026). Mélatonine et "
          "antihistaminiques : vente libre. Vérifier la Liste en vigueur."),
]

# ---------------------------------------------------------------- lignes
# Cotation : "O", "OO", "X", "XX", éventuellement suivie de lettres de renvoi ("XX c"), ou un renvoi seul ("c").
GROUPES = []


def groupe(titre, lignes):
    GROUPES.append(dict(titre=titre, lignes=lignes))


def L(id, libelle, c, just, refs):
    inconnues = [m for m in c if m not in IDS]
    assert not inconnues, (id, inconnues)
    return dict(id=id, libelle=libelle, c=c, just=just, refs=refs)


def tous(ids, v, **autres):
    """Même cote pour un groupe de molécules, plus d'autres cases."""
    return {**{k: v for k in ids}, **autres}


# Types d'insomnie : une de ces lignes doit être cochée dans l'outil avant le classement.
TYPES = ["endormissement", "maintien", "circadien"]

groupe("TYPE D'INSOMNIE ET DURÉE DU TRAITEMENT", [
    L("endormissement", "difficulté à s'endormir (insomnie d'endormissement)",
      tous(ADRO, "OO a", zopi="OO c", eszo="OO c", zolp="OO c", tema="O d", lora="O d", antih="X g"),
      "Lemborexant et daridorexant : efficaces sur l'endormissement et le maintien du sommeil (monographies : indication « difficultés "
      "d'endormissement ou de maintien du sommeil »); recommandés par l'European Insomnia Guideline 2023 (jusqu'à 3 mois, recommandation "
      "forte) et préférés au Québec pour tout âge (Le Médecin du Québec 2024) : OO. Hypnotiques Z : efficaces à court terme (recommandation "
      "faible pour l'eszopiclone et le zolpidem dans l'insomnie d'endormissement, AASM 2017; recommandation forte pour un traitement de 4 "
      "semaines ou moins, European Insomnia Guideline 2023) : OO. Témazépam (AASM 2017, recommandation faible) et lorazépam : efficaces, mais "
      "plus de dépendance, de chutes et de somnolence le lendemain : O. Oxazépam : absorption lente, peu utile pour l'endormissement (case "
      "vide). Doxépine à faible dose : aucun effet sur le délai d'endormissement (indication : maintien du sommeil seulement; case vide). "
      "Mélatonine : non recommandée dans l'insomnie chronique (AASM 2017, European 2023), sauf retard de phase (ligne suivante). "
      "Antihistaminiques : non recommandés (AASM 2017; European 2023) : X. La méta-analyse en réseau de De Crescenzo 2022 place "
      "l'eszopiclone et le lemborexant parmi les meilleurs compromis efficacité-acceptabilité.",
      ["riemann2023", "sateia2017", "dangvu2024", "decrescenzo2022", "mono_dayvigo", "mono_quviviq", "mono_imovane", "mono_lunesta",
       "mono_sublinox", "mono_restoril"]),
    L("maintien", "réveils nocturnes ou réveil précoce (insomnie de maintien)",
      tous(ADRO, "OO a", doxe="OO b", eszo="OO c", zopi="O c", zolp="O c", tema="O d", lora="O d", oxaz="O d", antih="X g"),
      "ADRO : effet sur le temps d'éveil après l'endormissement (lemborexant −25 min, daridorexant −18 min par rapport au placebo, d'après "
      "la fiche RUSHGQ 2026) : OO. Doxépine 3 à 6 mg : seule molécule indiquée au Canada pour le maintien du sommeil seulement (recommandation faible, "
      "AASM 2017; options du Québec chez la personne âgée, Le Médecin du Québec 2024) : OO. Eszopiclone : demi-vie d'environ 6 heures, "
      "recommandation faible pour le maintien du sommeil (AASM 2017) : OO. Zopiclone et zolpidem : indiqués pour les réveils nocturnes, mais "
      "demi-vie plus courte (zolpidem : environ 2,5 heures) : O. Benzodiazépines : O (même réserves que pour l'endormissement). "
      "Antihistaminiques : non recommandés : X.",
      ["sateia2017", "riemann2023", "dangvu2024", "rushgq2026", "mono_silenor", "mono_dayvigo", "mono_quviviq", "mono_lunesta",
       "mono_imovane", "mono_sublinox"]),
    L("circadien", "endormissement et réveil tardifs (syndrome de retard de phase du sommeil)",
      dict(mela="OO f"),
      "Un trouble du rythme circadien doit être recherché avant de traiter une insomnie : le syndrome de retard de phase se traite par la "
      "mélatonine (1 à 3 mg, 1 à 2 heures avant le coucher) et la lumière vive le matin (Le Médecin du Québec 2024; recommandation faible "
      "pour la mélatonine à heure fixe, AASM 2015) : OO. Les hypnotiques ne corrigent pas le décalage de phase (cases vides).",
      ["dangvu2024", "auger2015"]),
    L("court", "traitement de courte durée prévu (4 semaines ou moins)",
      tous(ADRO, "O a", doxe="O b", zopi="O c", eszo="O c", zolp="O c", tema="O d", lora="O d", oxaz="O d"),
      "European Insomnia Guideline 2023 : les hypnotiques Z et les benzodiazépines sont efficaces à court terme (4 semaines ou moins, "
      "recommandation forte), comme les ADRO (jusqu'à 3 mois) et les antidépresseurs sédatifs à faible dose (court terme); au Québec, "
      "pour un traitement de moins de 4 semaines avant 65 ans : ADRO, benzodiazépines, hypnotiques Z ou doxépine (Le Médecin du Québec "
      "2024) : O pour chacun. Prévoir l'arrêt dès le départ.",
      ["riemann2023", "dangvu2024"]),
    L("long", "traitement de plus de 4 semaines jugé nécessaire (insomnie chronique)",
      tous(ADRO, "OO a", doxe="X b", zopi="X c", eszo="X c", zolp="X c", tema="X d", lora="X d", oxaz="X d", antih="X g"),
      "Seuls les ADRO sont recommandés pour un traitement de plus d'un mois (European Insomnia Guideline 2023 : jusqu'à 3 mois, plus "
      "longtemps au cas par cas; Le Médecin du Québec 2024) : efficacité maintenue sans tolérance ni rebond sur 12 mois (lemborexant, "
      "SUNRISE 2, Kärppä 2020; daridorexant, prolongation de Kunz 2023) : OO. Hypnotiques Z et benzodiazépines : usage prolongé non "
      "recommandé (tolérance, dépendance, chutes, troubles cognitifs; Pottie 2018; monographies) : X. Doxépine à faible dose : études de 4 "
      "semaines (adulte) à 3 mois (personne âgée; monographie), traitement prolongé non recommandé par l'European Insomnia Guideline : X "
      "(−1). Réévaluer périodiquement l'efficacité, les effets indésirables et la pertinence de poursuivre.",
      ["riemann2023", "dangvu2024", "karppa2020", "kunz2023", "pottie2018", "mono_silenor"]),
    L("sevrage", "prend un hypnotique Z ou une benzodiazépine depuis plus de 4 semaines (sevrage souhaité)",
      tous(BZRA, "X d", zopi="X c", eszo="X c", zolp="X c", lembo="O a", dari="O a"),
      "Pottie 2018 (ligne directrice canadienne de déprescription) : chez l'adulte qui prend un hypnotique Z ou une benzodiazépine depuis "
      "plus de 4 semaines pour l'insomnie, proposer une diminution lente (recommandation forte après 65 ans, faible de 18 à 64 ans), par "
      "paliers d'environ 25 % toutes les 2 semaines, avec la TCC-I : ne pas poursuivre ni ajouter un autre agoniste des récepteurs des "
      "benzodiazépines : X. ADRO : non apparentés aux benzodiazépines (pas de tolérance croisée); ils peuvent être amorcés pendant la "
      "diminution lorsqu'un hypnotique reste nécessaire (exemple de la fiche du CIUSSS du Nord-de-l'Île-de-Montréal, 2026) : O (données "
      "limitées).",
      ["pottie2018", "ciusssnim2026", "riemann2023"]),
])

groupe("PROFIL DU PATIENT ET PRÉFÉRENCES", [
    L("plus65", "âge ≥ 65 ans",
      tous(ADRO, "OO a", doxe="OO b", zopi="X c", eszo="X c", zolp="X c", tema="X d", lora="X d", oxaz="X d", antih="XX g",
           trazo="X e", quet="X e", gaba="X e"),
      "Critères de Beers 2023 : éviter les benzodiazépines et les hypnotiques Z (chutes, fractures, accidents de la route, troubles "
      "cognitifs; recommandation forte) : X (−3); éviter les antihistaminiques de 1re génération (effets anticholinergiques, confusion; "
      "recommandation forte) : XX; la doxépine est acceptable jusqu'à 6 mg/j. Au Québec, après 65 ans : ADRO ou doxépine à faible dose (Le "
      "Médecin du Québec 2024) : OO; ni dose réduite ni ajustement requis pour les ADRO (monographies). Trazodone (hypotension "
      "orthostatique, chutes) et gabapentine (étourdissements, chutes) : X (−1). Quétiapine : non recommandée pour l'insomnie, effets "
      "métaboliques et extrapyramidaux, mortalité accrue en présence de démence : X.",
      ["beers2023", "dangvu2024", "mono_dayvigo", "mono_quviviq", "mono_silenor", "pottie2018"]),
    L("chutes", "risque de chute, fragilité ou trouble de l'équilibre",
      tous(BZRA, "X d", zopi="X c", eszo="X c", zolp="X c", lembo="X a", dari="X a", antih="X g", trazo="X e", quet="X e", gaba="X e",
           mirta="X e"),
      "Benzodiazépines et hypnotiques Z : chutes et fractures (Beers 2023; monographies, section « chutes et fractures ») : X (−3). ADRO : "
      "instabilité posturale mesurée 4 heures après la dose lors d'un réveil nocturne (lemborexant 5 et 10 mg chez les 55 ans et plus; "
      "daridorexant 25 et 50 mg chez l'adulte; monographies) : X (−1). Trazodone, quétiapine, mirtazapine et "
      "gabapentine : hypotension orthostatique, sédation ou étourdissements (monographies) : X (−1). Antihistaminiques : X. Doxépine 3 à "
      "6 mg : case vide.",
      ["beers2023", "mono_dayvigo", "mono_quviviq", "mono_imovane", "mono_sublinox", "mono_restoril"]),
    L("conduite", "conduit ou exige une pleine vigilance tôt le matin (somnolence le lendemain)",
      tous(BZRA, "X d", zopi="X c", eszo="X c", zolp="X c", lembo="X a", antih="X g", trazo="X e", mirta="X e", quet="X e"),
      "Zopiclone 7,5 mg, eszopiclone 2 à 3 mg et zolpidem 10 mg : concentrations matinales suffisantes pour altérer la conduite chez "
      "certains (monographies : doses de départ réduites, zolpidem 5 mg chez la femme) : X. Benzodiazépines : somnolence résiduelle, surtout "
      "à longue demi-vie : X. Lemborexant : pas d'altération significative de la conduite 9 heures après la dose en moyenne, mais conduite "
      "altérée chez certains sujets à 10 mg (monographie) : X (−1). Daridorexant : mise en "
      "garde générale (case vide). Mirtazapine, quétiapine, trazodone et antihistaminiques : sédation diurne fréquente : X. Ne prendre "
      "l'hypnotique que si 7 à 8 heures de sommeil sont possibles.",
      ["mono_imovane", "mono_lunesta", "mono_sublinox", "mono_restoril", "mono_dayvigo", "mono_quviviq", "rushgq2026"]),
    L("substances", "consommation abusive d'alcool ou trouble lié à l'usage de substances (actuel ou passé)",
      tous(BZRA, "X d", zopi="X c", eszo="X c", zolp="X c", gaba="X e", quet="X e", lembo="O a", dari="O a", doxe="O b", trazo="O e"),
      "Benzodiazépines et hypnotiques Z : mise en garde encadrée (abus, mésusage, dépendance, surdose mortelle avec l'alcool ou les "
      "opioïdes; monographies) : X (−3). Gabapentine (mésusage, surtout en présence d'un trouble lié aux opioïdes; Evoy 2017) et quétiapine "
      "(mésusage signalé) : X (−1). ADRO : aucun usage non médical ni dépendance physique dans les essais de 12 mois; chez les usagers "
      "récréatifs de sédatifs, appréciation supérieure au placebo (lemborexant 10 mg comparable au zolpidem 30 mg; daridorexant 50 mg "
      "inférieur au zolpidem 30 mg; monographies) : O. Doxépine à faible dose et trazodone : pas de potentiel d'abus connu : O. "
      "Dans tous les cas, éviter l'alcool avec un hypnotique.",
      ["mono_imovane", "mono_restoril", "mono_dayvigo", "mono_quviviq", "evoy2017", "riemann2023"]),
    L("ramq", "pas d'assurance privée : préfère un médicament couvert par la RAMQ",
      tous(NON_INSCRITS, "X h"),
      "Inscrits à la Liste des médicaments de la RAMQ : témazépam, lorazépam, oxazépam, trazodone, mirtazapine, quétiapine et gabapentine "
      "(fiche RUSHGQ 2026). Non inscrits : lemborexant et daridorexant (refus d'inscription recommandé par l'INESSS en juin 2025; décision "
      "du ministre suspendue en juillet 2025), doxépine à faible dose, "
      "zopiclone, eszopiclone et zolpidem; mélatonine et antihistaminiques en vente libre : X (−1). Prix indicatifs par comprimé (2026) : "
      "zopiclone 7,5 mg 0,48 $, zolpidem 10 mg 1,23 $, doxépine 6 mg 1,33 $, eszopiclone 3 mg 1,49 $, lemborexant 1,82 $, daridorexant "
      "2,44 $ (CIUSSS du Nord-de-l'Île-de-Montréal, 2026).",
      ["inesss_dayvigo", "inesss_quviviq", "rushgq2026", "ciusssnim2026"]),
    L("poids", "doit éviter un gain de poids (obésité, diabète, syndrome métabolique)",
      dict(mirta="X e", quet="X e", gaba="X e"),
      "Mirtazapine et quétiapine : gain de poids et effets métaboliques fréquents (monographies; fiche RUSHGQ 2026) : X. Gabapentine : "
      "gain de poids possible (monographie) : X (−1). Les ADRO, la doxépine à faible dose et les hypnotiques Z n'ont pas d'effet pondéral "
      "notable (cases vides).",
      ["mono_remeron", "mono_seroquel", "mono_neurontin", "rushgq2026"]),
    L("grossesse", "grossesse ou projet de grossesse",
      tous(ADRO, "X a", zopi="X c", eszo="X c", zolp="X c", tema="X d", lora="X d", oxaz="X d", mela="X f"),
      "TCC-I d'abord. Benzodiazépines et hypnotiques Z : non recommandés pendant la grossesse (témazépam : malformations suggérées au 1er "
      "trimestre, dépression néonatale en fin de grossesse; monographies) : X (−3 pour le témazépam). ADRO et mélatonine : données "
      "insuffisantes (registre de grossesse pour le daridorexant) : X. Doxylamine : données rassurantes contre les nausées de grossesse, mais "
      "non recommandée pour l'insomnie (case vide).",
      ["mono_restoril", "mono_imovane", "mono_quviviq", "mono_dayvigo"]),
])

groupe("COMORBIDITÉS", [
    L("depression", "dépression majeure associée",
      dict(mirta="OO e", trazo="O e", quet="X e"),
      "En présence d'une dépression, traiter les deux : un antidépresseur sédatif peut améliorer le sommeil et l'humeur; la mirtazapine "
      "(indication canadienne : dépression; 2e intention pour les troubles du sommeil selon CANMAT 2023) : OO; la trazodone à faible dose, "
      "ajoutée à un antidépresseur, améliore le sommeil (données limitées; Everitt 2018) : O. Quétiapine : réservée à la dépression résistante "
      "ou bipolaire, pas pour l'insomnie (European Insomnia Guideline 2023) : X. Tous les hypnotiques : prudence, aggravation de la "
      "dépression et idées suicidaires signalées (monographies). Voir aussi l'outil des antidépresseurs.",
      ["canmat2023", "everitt2018", "riemann2023", "mono_remeron", "mono_quviviq"]),
    L("douleur", "douleur chronique neuropathique ou fibromyalgie qui perturbe le sommeil",
      dict(gaba="OO e", trazo="O e"),
      "Gabapentinoïdes : 1re intention dans la douleur neuropathique et améliorent le sommeil des patients douloureux (NeuPSIG 2025; fiche "
      "RUSHGQ 2026) : OO pour la gabapentine (hors indication; voir l'outil de la douleur pour la prégabaline, l'amitriptyline, la "
      "nortriptyline et la duloxétine). Trazodone : option selon la comorbidité (fiche RUSHGQ 2026; données limitées) : O. Les antidépresseurs "
      "tricycliques ne sont plus recommandés pour l'insomnie seule (RUSHGQ 2026).",
      ["neupsig2025", "rushgq2026", "ciusssnim2026"]),
    L("sjsr", "syndrome des jambes sans repos (impatiences)",
      dict(gaba="OO e", mirta="X e", quet="X e", antih="X g"),
      "AASM 2025 : gabapentine, prégabaline (recommandation forte) et fer intraveineux si la ferritine est basse; corriger d'abord ce qui "
      "aggrave le syndrome (antihistaminiques sédatifs, antidépresseurs sérotoninergiques, antipsychotiques) : gabapentine OO; mirtazapine "
      "(induction ou aggravation fréquente), quétiapine et antihistaminiques : X. Doser la ferritine.",
      ["winkelman2025", "rushgq2026"]),
    L("apnee", "apnée obstructive du sommeil (non traitée) ou insuffisance respiratoire grave",
      dict(zopi="XX c", eszo="XX c", zolp="XX c", tema="XX d", lora="X d", oxaz="X d", doxe="X b", gaba="X e", lembo="O a",
           dari="O a"),
      "Traiter l'apnée (ventilation en pression positive) en même temps que l'insomnie (Le Médecin du Québec 2024). Contre-indiqués en cas "
      "d'apnée du sommeil importante ou d'insuffisance respiratoire grave : zopiclone, eszopiclone, zolpidem; témazépam (syndrome d'apnée du "
      "sommeil) : XX (monographies). Lorazépam et oxazépam : dépression respiratoire : X (−3). Doxépine : non recommandée en apnée grave "
      "(monographie) : X (−3). Gabapentine : dépression respiratoire possible avec des facteurs de risque : X (−1). ADRO : pas "
      "d'augmentation de l'indice d'apnées-hypopnées ni de désaturation dans l'apnée légère à modérée (et la MPOC modérée pour le "
      "daridorexant); données limitées dans l'apnée grave (monographies; Kushida 2025; Boof 2021) : O.",
      ["dangvu2024", "mono_imovane", "mono_lunesta", "mono_sublinox", "mono_restoril", "mono_silenor", "mono_quviviq", "mono_dayvigo",
       "kushida2025", "boof2021"]),
    L("narcolepsie", "narcolepsie",
      tous(ADRO, "XX a"),
      "Lemborexant et daridorexant : contre-indiqués dans la narcolepsie (perte des neurones à orexine; monographies) : XX.",
      ["mono_dayvigo", "mono_quviviq"]),
    L("myasthenie", "myasthénie grave",
      tous(Z, "XX c", tema="XX d", lora="XX d", oxaz="XX d"),
      "Hypnotiques Z et benzodiazépines : contre-indiqués dans la myasthénie grave (relâchement musculaire; monographies) : XX.",
      ["mono_imovane", "mono_lunesta", "mono_sublinox", "mono_restoril", "mono_ativan", "mono_oxazepam"]),
    L("complexes", "antécédent de comportements complexes du sommeil (somnambulisme)",
      dict(zopi="XX c", eszo="XX c", zolp="XX c", lembo="X a", dari="X a", tema="X d"),
      "Zopiclone, eszopiclone et zolpidem : contre-indiqués après des comportements complexes du sommeil sous un hypnotique (zolpidem : "
      "aussi en cas d'antécédent personnel ou familial de somnambulisme; monographies) : XX. ADRO et benzodiazépines : comportements "
      "complexes signalés, cesser le traitement s'ils surviennent (monographies) : X (−1).",
      ["mono_imovane", "mono_lunesta", "mono_sublinox", "mono_dayvigo", "mono_quviviq"]),
    L("tnc", "trouble neurocognitif (démence)",
      dict(zopi="X c", eszo="X c", zolp="X c", tema="X d", lora="X d", oxaz="X d", antih="XX g", quet="XX e", trazo="O e", lembo="O a"),
      "Benzodiazépines et hypnotiques Z : confusion, chutes et déclin cognitif (Beers 2023) : X (−3). Antihistaminiques : effets "
      "anticholinergiques à éviter dans la démence (Beers 2023) : XX. Quétiapine : mortalité accrue chez la personne âgée atteinte de "
      "démence (mise en garde encadrée) : XX. Trazodone 50 mg : pourrait améliorer le sommeil dans la maladie d'Alzheimer (données de faible "
      "certitude; McCleery 2020) : O. Lemborexant : seul hypnotique étudié dans cette population (rythme veille-sommeil irrégulier de la "
      "maladie d'Alzheimer, données préliminaires; Le Médecin du Québec 2024) : O. Mélatonine : pas d'effet démontré dans la maladie "
      "d'Alzheimer (McCleery 2020; case vide).",
      ["beers2023", "mono_seroquel", "mccleery2020", "dangvu2024"]),
    L("foie", "insuffisance hépatique grave",
      dict(zopi="XX c", zolp="XX c", eszo="X c", lembo="X a", dari="X a", doxe="X b", tema="O d", lora="O d", oxaz="O d",
           trazo="X e", mirta="X e", quet="X e", antih="X g"),
      "Zopiclone et zolpidem : contre-indiqués en insuffisance hépatique grave (monographies) : XX. Eszopiclone : au plus 2 mg (contre-indiquée "
      "chez la personne âgée en insuffisance hépatique grave) : X (−1). Lemborexant et daridorexant : non recommandés en insuffisance grave "
      "(monographies) : X (−3). Doxépine : débuter à 3 mg : X (−1). Lorazépam, oxazépam et témazépam : glucuronidation sans métabolite actif, "
      "benzodiazépines à préférer en insuffisance hépatique (prudence : encéphalopathie) : O. Trazodone, mirtazapine, quétiapine et "
      "antihistaminiques : métabolisme hépatique, doses réduites : X (−1).",
      ["mono_imovane", "mono_sublinox", "mono_lunesta", "mono_dayvigo", "mono_quviviq", "mono_silenor", "mono_ativan", "mono_oxazepam"]),
    L("rein", "insuffisance rénale (DFGe < 30 ml/min)",
      dict(gaba="X e", eszo="X c", mirta="X e"),
      "Gabapentine : dose selon la clairance de la créatinine (monographie) : X. Eszopiclone : au plus 2 mg en insuffisance rénale grave "
      "(monographie) : X (−1). Mirtazapine : clairance réduite (monographie) : X (−1). ADRO : aucun ajustement, y compris en insuffisance "
      "grave (monographies; cases vides).",
      ["mono_neurontin", "mono_lunesta", "mono_remeron", "mono_quviviq", "mono_dayvigo"]),
    L("glaucome", "glaucome à angle fermé non traité ou rétention urinaire grave",
      dict(doxe="XX b", antih="XX g", quet="X e", lora="X d", oxaz="X d"),
      "Doxépine : contre-indiquée en cas de glaucome à angle fermé non traité ou de rétention urinaire grave (monographie) : XX. "
      "Antihistaminiques : effets anticholinergiques, à ne pas utiliser en présence de glaucome ou de rétention urinaire (étiquetage) : XX. "
      "Lorazépam (glaucome à angle fermé aigu) et oxazépam (antécédent de glaucome) : contre-indications de leur monographie : X. "
      "Quétiapine : effets anticholinergiques : X (−1).",
      ["mono_silenor", "mono_ativan", "mono_oxazepam", "mono_seroquel"]),
    L("qt", "QT long ou médicament qui allonge le QT",
      dict(quet="X e", trazo="X e", mirta="X e", antih="X g"),
      "Quétiapine et trazodone : allongement du QT (monographies; fiche RUSHGQ 2026) : X. Mirtazapine : allongement du QT signalé en "
      "surdose ou avec d'autres agents (monographie) : X (−1). Diphenhydramine : allongement du QT à forte dose : X (−1). Daridorexant : "
      "pas d'allongement du QT à 4 fois la dose (monographie; case vide).",
      ["mono_seroquel", "mono_trazodone", "mono_remeron", "mono_quviviq", "rushgq2026"]),
    L("psychose", "trouble psychotique ou bipolaire",
      dict(quet="O e", trazo="X e", mirta="X e"),
      "Quétiapine : en 3e ligne pour l'insomnie, seulement chez le patient qui a déjà une indication d'antipsychotique (trouble psychotique "
      "ou bipolaire; fiche RUSHGQ 2026) : O. Antidépresseurs sédatifs (trazodone, mirtazapine) : risque de virage hypomaniaque dans le "
      "trouble bipolaire : X (−1).",
      ["rushgq2026", "ciusssnim2026", "mono_seroquel"]),
])

groupe("INTERACTIONS MÉDICAMENTEUSES", [
    L("cyp3a4", "prend un inhibiteur puissant du CYP3A4 (clarithromycine, kétoconazole, itraconazole, ritonavir)",
      dict(dari="XX a", lembo="XX a", eszo="X c", zopi="X c", zolp="X c", quet="X e", trazo="X e"),
      "Daridorexant : contre-indiqué avec un inhibiteur puissant du CYP3A4 (25 mg avec un inhibiteur modéré; monographie) : XX. "
      "Lemborexant : à éviter avec un inhibiteur modéré ou puissant (au plus 5 mg avec un inhibiteur faible; monographie) : XX. Eszopiclone "
      "(au plus 2 mg), zopiclone et zolpidem (doses réduites) : X (−1). Quétiapine (dose réduite au sixième) et trazodone (hausse des "
      "concentrations) : X. Lorazépam, oxazépam et témazépam : glucuronidation, pas d'interaction par le CYP3A4 (cases vides).",
      ["mono_quviviq", "mono_dayvigo", "mono_lunesta", "mono_imovane", "mono_sublinox", "mono_seroquel", "mono_trazodone"]),
    L("inducteur", "prend un inducteur du CYP3A4 (carbamazépine, phénytoïne, rifampicine, millepertuis)",
      dict(lembo="X a", dari="X a", zopi="X c", eszo="X c", zolp="X c", quet="X e", trazo="X e"),
      "Lemborexant et daridorexant : association non recommandée, efficacité réduite (monographies) : X (−3). Hypnotiques Z et trazodone : "
      "exposition réduite : X (−1). Quétiapine : exposition fortement réduite (monographie) : X.",
      ["mono_dayvigo", "mono_quviviq", "mono_imovane", "mono_seroquel"]),
    L("opioides", "prend un opioïde ou un autre dépresseur du SNC",
      tous(BZRA, "X d", zopi="X c", eszo="X c", zolp="X c", gaba="X e", lembo="X a", dari="X a", doxe="X b", trazo="X e", mirta="X e",
           quet="X e", antih="X g"),
      "Benzodiazépines avec un opioïde : sédation profonde, dépression respiratoire, coma et décès (mise en garde encadrée) : X (−3). "
      "Hypnotiques Z et gabapentine (risque accru de décès lié aux opioïdes, Gomes 2017) : X. ADRO, doxépine, trazodone, mirtazapine, "
      "quétiapine et antihistaminiques : effets dépresseurs additifs, ajuster les doses (monographies) : X (−1).",
      ["mono_restoril", "mono_imovane", "gomes2017", "mono_dayvigo", "mono_quviviq", "mono_silenor"]),
    L("imao", "prend un IMAO (phénelzine, tranylcypromine, moclobémide)",
      dict(doxe="XX b", mirta="XX e", trazo="X e"),
      "Doxépine et mirtazapine : contre-indiquées avec un IMAO et dans les 14 jours suivant son arrêt (monographies) : XX. Trazodone : "
      "interaction inconnue, amorcer très prudemment (monographie) : X.",
      ["mono_silenor", "mono_remeron", "mono_trazodone"]),
])

# Renvoi affiché à la fin du libellé d'une ligne.
RENVOI_LIBELLE = {"ramq": "h"}

LIGNES = [l for g in GROUPES for l in g["lignes"]]
assert len({l["id"] for l in LIGNES}) == len(LIGNES)
