# -*- coding: utf-8 -*-
"""Données du tableau « Individualiser le traitement de la douleur » (adulte, douleur aiguë ou chronique non cancéreuse), version 2026.
Méthode du tableau d'Eric Teboul M.D. (mai 2017, antidépresseurs) appliquée à la douleur : le type de douleur vient en tête.
Une seule source pour la page web, le guide PDF et l'outil : colonnes, lignes, cotes, justification de chaque ligne, renvois,
références et associations (co-analgésie). Molécules commercialisées au Canada; statut RAMQ précisé pour chacune."""

# ---------------------------------------------------------------- colonnes
# bloc : non = non-opioïdes; adj = co-analgésiques (adjuvants); opi = opioïdes.
COLS = [
    dict(id="acet",    dci="Acétaminophène",        marque="Tylenol®",           fn_dci="a", fn_marque="",  bloc="non"),
    dict(id="ibu",     dci="Ibuprofène",            marque="Advil®, Motrin®",    fn_dci="b", fn_marque="",  bloc="non"),
    dict(id="napro",   dci="Naproxène",             marque="Naprosyn®",          fn_dci="b", fn_marque="",  bloc="non"),
    dict(id="cele",    dci="Célécoxib",             marque="Celebrex®",          fn_dci="c", fn_marque="",  bloc="non"),
    dict(id="diclot",  dci="Diclofénac topique",    marque="Pennsaid®, Voltaren Emulgel®", fn_dci="d", fn_marque="k", bloc="non"),
    dict(id="dulox",   dci="Duloxétine",            marque="(générique)",        fn_dci="",  fn_marque="",  bloc="adj"),
    dict(id="venla",   dci="Venlafaxine XR",        marque="Effexor XR®",        fn_dci="",  fn_marque="",  bloc="adj"),
    dict(id="ami",     dci="Amitriptyline",         marque="(générique)",        fn_dci="e", fn_marque="",  bloc="adj"),
    dict(id="nortri",  dci="Nortriptyline",         marque="Aventyl®",           fn_dci="e", fn_marque="",  bloc="adj"),
    dict(id="gaba",    dci="Gabapentine",           marque="Neurontin®",         fn_dci="f", fn_marque="",  bloc="adj"),
    dict(id="prega",   dci="Prégabaline",           marque="Lyrica®",            fn_dci="f", fn_marque="",  bloc="adj"),
    dict(id="carba",   dci="Carbamazépine",         marque="Tegretol®",          fn_dci="g", fn_marque="",  bloc="adj"),
    dict(id="cyclo",   dci="Cyclobenzaprine",       marque="Flexeril®",          fn_dci="h", fn_marque="",  bloc="adj"),
    dict(id="codeine", dci="Codéine (± acétaminophène)", marque="Codeine Contin®, génériques", fn_dci="j", fn_marque="", bloc="opi"),
    dict(id="trama",   dci="Tramadol (± acétaminophène)", marque="Zytram XL®, génériques", fn_dci="j", fn_marque="k", bloc="opi"),
    dict(id="tapen",   dci="Tapentadol",            marque="Nucynta® IR",        fn_dci="",  fn_marque="k", bloc="opi"),
    dict(id="morph",   dci="Morphine",              marque="Statex®",            fn_dci="",  fn_marque="",  bloc="opi"),
    dict(id="hydromo", dci="Hydromorphone",         marque="Dilaudid®",          fn_dci="",  fn_marque="",  bloc="opi"),
    dict(id="oxy",     dci="Oxycodone",             marque="Supeudol®",          fn_dci="",  fn_marque="",  bloc="opi"),
    dict(id="bupre",   dci="Buprénorphine transdermique", marque="BuTrans®",     fn_dci="l", fn_marque="k", bloc="opi"),
]
IDS = [c["id"] for c in COLS]
NOM = {c["id"]: c["dci"] for c in COLS}
BLOCS = {"non": "Non-opioïdes", "adj": "Co-analgésiques (adjuvants)", "opi": "Opioïdes"}
OPIOIDES = [c["id"] for c in COLS if c["bloc"] == "opi"]
AINS = ("ibu", "napro", "cele")

# ---------------------------------------------------------------- renvois (légende)
RENVOIS = [
    ("a", "Acétaminophène : au plus 4 g/j chez l'adulte, toutes sources confondues, y compris les associations codéine-acétaminophène et "
          "tramadol-acétaminophène; prudence (dose plus faible) en cas d'alcoolisme chronique, de malnutrition ou de maladie hépatique grave "
          "(monographie). Peut s'associer à tous les autres analgésiques du tableau (co-analgésie)."),
    ("b", "AINS : plus faible dose efficace, durée la plus courte. Jamais deux AINS ensemble, y compris un AINS topique avec un AINS oral "
          "(contre-indiqué selon les monographies de Pennsaid® et de Voltaren Emulgel®). L'ibuprofène peut nuire à l'effet antiplaquettaire "
          "de l'AAS à faible dose (monographie). Contre-indiqués au 3e trimestre de la grossesse, en cas d'ulcère ou de saignement digestif "
          "actif, de ClCr < 30 ml/min et dans le contexte d'un pontage coronarien."),
    ("c", "Célécoxib : contre-indiqué en cas d'allergie aux sulfamides; ne pas dépasser 200 mg/j en présence d'une maladie cardiovasculaire "
          "ou de facteurs de risque; douleur aiguë : au plus 7 jours (monographie)."),
    ("d", "Diclofénac topique : Pennsaid® (solution à 1,5 %, sur ordonnance) pour la gonarthrose, au plus 3 mois; Voltaren Emulgel® (gel à "
          "1,16 % ou 2,32 %, en vente libre) pour une blessure aiguë localisée, au plus 7 jours sans avis médical (monographies)."),
    ("e", "Tricycliques : doses analgésiques plus faibles qu'en dépression — débuter à 10 à 25 mg au coucher, habituellement 25 à 75 mg, "
          "jusqu'à 150 mg/j; risque de mort subite d'origine cardiaque au-delà de 100 mg/j (NeuPSIG 2025). La nortriptyline est moins "
          "anticholinergique et moins sédative que l'amitriptyline. Indication canadienne : dépression seulement (usage hors indication)."),
    ("f", "Gabapentinoïdes : ajuster la dose à la clairance de la créatinine; l'association à un opioïde augmente le risque de décès lié aux "
          "opioïdes (Gomes 2017, 2018); potentiel de mésusage (Evoy 2017). Ne pas cesser brusquement. Gabapentine : indication canadienne "
          "limitée à l'épilepsie (usage hors indication pour la douleur)."),
    ("g", "Carbamazépine : névralgie du trijumeau seulement (pas à titre préventif en rémission). Envisager le génotypage HLA-B*1502 "
          "(ascendance asiatique) et HLA-A*3101 avant de l'amorcer (réactions cutanées graves); FSC et bilan hépatique; inducteur "
          "enzymatique puissant (nombreuses interactions) (monographie)."),
    ("h", "Cyclobenzaprine : en complément du repos et de la physiothérapie, au plus 2 à 3 semaines (monographie); sédation, effets "
          "anticholinergiques."),
    ("i", "Opioïdes : douleur aiguë — libération immédiate, plus faible dose efficace, quantité limitée à la durée prévue de la douleur "
          "(souvent 3 jours ou moins; au plus 7 jours selon les monographies); douleur chronique — essai seulement après optimisation des "
          "non-opioïdes, moins de 50 mg d'équivalent morphine par jour de préférence et moins de 90 (Busse 2017). Remettre de la naloxone."),
    ("j", "Codéine et tramadol : promédicaments activés par le CYP2D6 — effet variable, toxicité chez les métaboliseurs ultrarapides (la "
          "codéine leur est contre-indiquée), effet réduit avec un inhibiteur du CYP2D6 (monographies)."),
    ("k", "Non inscrit à la Liste des médicaments de la RAMQ selon les avis de l'INESSS (tramadol, tapentadol, buprénorphine transdermique, "
          "diclofénac topique; Voltaren Emulgel® est en vente libre) : coût à la charge du patient ou de son assureur privé. Vérifier la "
          "Liste en vigueur."),
    ("l", "Buprénorphine transdermique : un timbre tous les 7 jours; au plus 20 µg/h (allongement du QT); contre-indiquée en douleur aiguë, "
          "périopératoire ou de courte durée (monographie)."),
]

# ---------------------------------------------------------------- lignes
# Cotation : "O", "OO", "X", "XX", éventuellement suivie de lettres de renvoi ("XX b"), ou un renvoi seul ("a").
GROUPES = []


def groupe(titre, lignes):
    GROUPES.append(dict(titre=titre, lignes=lignes))


def L(id, libelle, c, just, refs):
    return dict(id=id, libelle=libelle, c=c, just=just, refs=refs)


def opi(v, **autres):
    """Même cote pour les 7 opioïdes, plus d'autres cases."""
    return {**{k: v for k in OPIOIDES}, **autres}


def ains(v, **autres):
    return {**{k: v for k in AINS}, **autres}


groupe("DOULEUR AIGUË (MOINS DE 3 MOIS)", [
    L("aigue_msk", "entorse, foulure, contusion ou autre blessure musculosquelettique aiguë (hors lombalgie)",
      opi("X", diclot="OO d", ibu="O", napro="O", cele="O", acet="O", bupre="XX l"),
      "ACP/AAFP 2020 (blessures musculosquelettiques aiguës, hors lombalgie) : AINS topique, avec ou sans menthol, en 1re intention "
      "(recommandation forte, certitude modérée) : OO; AINS oral ou acétaminophène (recommandation conditionnelle) : O; recommandation "
      "conditionnelle contre les opioïdes, y compris le tramadol, sauf blessure grave ou intolérance aux traitements de 1re intention : X. Au "
      "Canada, le diclofénac en gel (Voltaren Emulgel®, vente libre) est indiqué pour les blessures aiguës localisées et le célécoxib pour la "
      "douleur aiguë des traumatismes musculosquelettiques (au plus 7 jours). Buprénorphine transdermique : contre-indiquée en douleur aiguë "
      "(monographie), d'où XX.",
      ["qaseem2020", "mono_emulgel", "mono_celebrex", "mono_butrans"]),
    L("lomb_aigue", "lombalgie aiguë ou subaiguë (moins de 12 semaines), sans signe d'alarme",
      opi("X", ibu="OO", napro="OO", cele="O", cyclo="O h", acet="X", gaba="X", prega="X", bupre="XX l"),
      "ACP 2017 : traitements non pharmacologiques d'abord (chaleur superficielle, massage, acupuncture, manipulation vertébrale); si un "
      "médicament est souhaité, AINS ou relaxant musculaire (recommandation forte, données de qualité modérée) : AINS OO. Cyclobenzaprine : O "
      "seulement, car la méta-analyse de Cashin 2021 ne trouve qu'une réduction faible, non cliniquement importante, de la douleur à 2 semaines "
      "ou moins (certitude très faible), avec plus d'effets indésirables (RR 1,6); au plus 2 à 3 semaines (monographie). Acétaminophène : "
      "inefficace dans la lombalgie aiguë (essai PACE, Williams 2014) et dans la lombalgie en général (Machado 2015) : X. Opioïdes : l'essai "
      "OPAL (Jones 2023) ne montre aucun avantage de l'oxycodone sur le placebo dans la lombalgie et la cervicalgie aiguës, avec plus "
      "d'effets indésirables : X. Gabapentinoïdes : inefficaces dans la lombalgie, plus d'effets indésirables (Enke 2018) : X. "
      "Buprénorphine transdermique : contre-indiquée en douleur aiguë.",
      ["qaseem2017", "cashin2021", "williams2014", "machado2015", "jones2023", "enke2018", "mono_cyclobenzaprine", "mono_butrans"]),
    L("dentaire", "douleur dentaire aiguë ou après une extraction",
      dict(ibu="OO", napro="OO", acet="O a", cele="O", codeine="X j", bupre="XX l"),
      "ADA 2024 : un AINS seul (p. ex. ibuprofène 400 mg ou naproxène sodique 440 mg) ou associé à l'acétaminophène (p. ex. 500 mg) en 1re "
      "intention (recommandation conditionnelle, certitude faible) : OO; acétaminophène seul à dose complète (1000 mg) si les AINS sont "
      "contre-indiqués : O. Opioïdes réservés à l'échec de cette association ou à la contre-indication des AINS, à la plus faible dose, au "
      "plus petit nombre de comprimés et pour une durée qui dépasse rarement 3 jours; éviter les ordonnances « au cas où » : cases vides "
      "(l'ADA cite l'oxycodone 5 mg associée à l'acétaminophène). Codéine : effet faible et variable selon le CYP2D6 (renvoi j), absente "
      "des exemples de l'ADA : X. Célécoxib : indiqué au Canada pour la douleur après une extraction dentaire (monographie) : O. "
      "Buprénorphine transdermique : contre-indiquée en douleur aiguë.",
      ["ada2024", "mono_celebrex", "mono_emtec", "mono_butrans"]),
    L("postop", "douleur postopératoire après le congé",
      dict(acet="OO a", ibu="OO", napro="OO", cele="O c", codeine="X j", gaba="X", prega="X", bupre="XX l"),
      "Chou 2016 (APS, ASRA et ASA) : analgésie multimodale; acétaminophène et AINS chez les patients sans contre-indication (recommandation "
      "forte, données de qualité élevée) : OO, de préférence associés. Opioïdes : pour une douleur intense que ces agents ne soulagent pas, par "
      "voie orale, à libération immédiate, en quantité limitée à la durée prévue de la douleur (CDC 2022) : cases vides. Gabapentinoïdes : la "
      "méta-analyse de Verret 2020 (281 essais) ne montre ni effet analgésique cliniquement significatif ni prévention de la douleur "
      "chronique, mais plus d'étourdissements et de troubles visuels : X (Chou 2016 suggérait de les envisager). Célécoxib : indiqué au "
      "Canada pour la douleur postopératoire orthopédique; tous les AINS sont contre-indiqués dans le contexte d'un pontage coronarien "
      "(monographies) : O. Codéine : X (renvoi j). Buprénorphine transdermique : contre-indiquée en douleur aiguë et périopératoire.",
      ["chou2016", "cdc2022", "verret2020", "mono_celebrex", "mono_butrans"]),
])

groupe("DOULEUR CHRONIQUE (3 MOIS OU PLUS)", [
    L("arthrose", "arthrose (genou, hanche ou main)",
      opi("X", diclot="OO d", ibu="OO", napro="OO", cele="OO c", dulox="O", trama=""),
      "ACR 2019 : AINS oraux (recommandation forte; agent oral de choix) et AINS topiques pour le genou (forte; conditionnelle pour la main) : "
      "OO; duloxétine (conditionnelle) : O; acétaminophène (conditionnelle, effet très faible) — l'OARSI 2019 le déconseille "
      "(conditionnellement) et Machado 2015 ne trouve qu'un bénéfice minime, non cliniquement important : case vide; tramadol : "
      "conditionnelle pour selon l'ACR (préféré aux autres opioïdes), contre selon l'OARSI : case vide; autres opioïdes : conditionnelle contre "
      "(ACR) et forte contre (OARSI) : X. OARSI 2019 : AINS topiques de 1re intention dans la gonarthrose; inhibiteur de la COX-2, ou AINS "
      "non sélectif avec IPP, en présence de comorbidité digestive; pas d'AINS oral en présence de comorbidité cardiovasculaire ou de "
      "fragilité (voir ces lignes). Pennsaid® est indiqué pour la gonarthrose (au plus 3 mois) et la duloxétine pour la douleur chronique de "
      "la gonarthrose. Infiltration intra-articulaire de corticostéroïde (genou, hanche) : recommandation forte de l'ACR, hors tableau.",
      ["acr2019", "oarsi2019", "machado2015", "mono_pennsaid", "mono_apodulox"]),
    L("lomb_chron", "lombalgie chronique (12 semaines ou plus) sans radiculopathie",
      dict(ibu="OO", napro="OO", cele="O", dulox="O", trama="O k", acet="X", gaba="X", prega="X"),
      "ACP 2017 : traitements non pharmacologiques d'abord (exercice, réadaptation multidisciplinaire, TCC, etc.); si un médicament est "
      "souhaité, AINS en 1re intention : OO; tramadol ou duloxétine en 2e intention (recommandation faible, données de qualité modérée) : O; "
      "opioïdes seulement après échec de ces options, si les bénéfices l'emportent sur les risques : cases vides (3e intention). "
      "Acétaminophène : inefficace dans la lombalgie (Machado 2015) : X. Gabapentinoïdes : inefficaces, plus d'effets indésirables (Enke "
      "2018) : X. Tricycliques : bénéfice non démontré dans la lombalgie chronique (ACP 2017) : cases vides. La duloxétine est indiquée au "
      "Canada pour la lombalgie chronique (Skljarevski 2010). Tramadol : non inscrit à la RAMQ (renvoi k).",
      ["qaseem2017", "machado2015", "enke2018", "skljarevski2010", "mono_apodulox"]),
    L("radic", "radiculopathie lombaire (sciatique)",
      ains("O", gaba="X", prega="X"),
      "Peu de médicaments ont fait leurs preuves dans la sciatique. AINS : effet faible, données de faible qualité (Rasmussen-Barr 2016) : O. "
      "Prégabaline : aucun avantage sur le placebo dans la sciatique aiguë ou chronique, plus d'effets indésirables (essai PRECISE, Mathieson "
      "2017); anticonvulsivants inefficaces dans la radiculopathie lombaire (Enke 2018) : X. Duloxétine, tricycliques et opioïdes : données "
      "insuffisantes (cases vides). Rechercher les signes d'alarme (déficit neurologique progressif, syndrome de la queue de cheval); "
      "infiltration épidurale ou avis chirurgical selon l'évolution.",
      ["rasmussen2016", "mathieson2017", "enke2018"]),
    L("neuro", "douleur neuropathique périphérique (neuropathie diabétique, névralgie post-zostérienne, etc.)",
      dict(gaba="OO f", prega="OO f", dulox="OO", venla="OO", ami="OO e", nortri="OO e"),
      "NeuPSIG 2025 (revue systématique, méta-analyse et recommandations GRADE) : 1re intention, recommandation forte — ligands α2δ "
      "(gabapentine 1200 à 3600 mg/j en 3 prises; prégabaline 150 à 600 mg/j en 2 prises), IRSN (duloxétine 60 à 120 mg/j; venlafaxine 150 à "
      "225 mg/j) et tricycliques (25 à 150 mg/j) : OO. 2e intention (recommandation faible, douleur périphérique localisée) : timbres de "
      "lidocaïne à 5 %, timbres de capsaïcine à 8 % et crème de capsaïcine (hors tableau). 3e intention (recommandation faible) : toxine "
      "botulique A, stimulation magnétique transcrânienne répétitive et opioïdes (moins de 120 mg d'équivalent morphine par jour; tramadol "
      "200 à 400 mg/j) : cases vides. Nombre de sujets à traiter : tricycliques 4,6; IRSN 7,4; ligands α2δ 8,9; opioïdes 5,9. "
      "Recommandations contre : cannabinoïdes, valproate, lévétiracétam, mexilétine. Tricycliques non recommandés chez la personne âgée "
      "(ligne ≥ 65 ans). Indications canadiennes : prégabaline (neuropathie diabétique, névralgie post-zostérienne, lésion médullaire), "
      "duloxétine (neuropathie diabétique); gabapentine, venlafaxine et tricycliques : hors indication. Société canadienne de la douleur "
      "(Moulin 2014) : mêmes agents en 1re intention.",
      ["neupsig2025", "moulin2014", "mono_lyrica", "mono_apodulox", "mono_neurontin"]),
    L("nt", "névralgie du trijumeau",
      dict(carba="OO g", gaba="O f", prega="O f"),
      "EAN 2019 : carbamazépine (200 à 1200 mg/j) ou oxcarbazépine (300 à 1800 mg/j) en 1re intention pour le traitement prolongé : OO (au "
      "Canada, seule la carbamazépine a cette indication; l'oxcarbazépine, offerte pour l'épilepsie, est hors tableau). Lamotrigine, "
      "gabapentine, toxine botulique A, prégabaline, baclofène et phénytoïne, seuls ou en association, en cas d'échec ou d'intolérance : "
      "gabapentine et prégabaline O. NeuPSIG 2025 maintient la carbamazépine et l'oxcarbazépine en 1re intention dans la névralgie du "
      "trijumeau. IRM recommandée; avis chirurgical si la douleur n'est pas maîtrisée. Carbamazépine : pas de traitement préventif en période "
      "de rémission; tenter de réduire la dose au moins tous les 3 mois (monographie).",
      ["ean2019", "neupsig2025", "mono_tegretol"]),
    L("fibro", "fibromyalgie ou autre douleur chronique diffuse primaire",
      ains("X", ami="OO e", dulox="OO", prega="OO f", cyclo="O h", trama="O k", tapen="XX", morph="XX", hydromo="XX", oxy="XX",
           bupre="XX"),
      "EULAR 2017 : l'exercice est la seule recommandation forte; les médicaments ne font l'objet que de recommandations faibles, pour la "
      "douleur intense ou les troubles du sommeil — amitriptyline à faible dose, duloxétine (ou milnacipran), prégabaline, cyclobenzaprine et "
      "tramadol; recommandation faible contre les AINS : X; recommandation forte contre les opioïdes forts (et les corticostéroïdes) : XX. "
      "Lignes directrices canadiennes 2012 (Fitzcharles 2013) : médicaments en complément de l'autogestion et de l'activité physique, à "
      "faibles doses au départ. Amitriptyline, duloxétine et prégabaline : OO (duloxétine et prégabaline indiquées au Canada pour la "
      "fibromyalgie); cyclobenzaprine (indication canadienne limitée à 2 ou 3 semaines pour les spasmes aigus) et tramadol (opioïde; non "
      "inscrit à la RAMQ) : O.",
      ["eular2017", "fitzcharles2013", "mono_apodulox", "mono_lyrica", "mono_cyclobenzaprine"]),
])

# Types de douleur : une de ces lignes doit être cochée dans l'outil avant le classement.
TYPES_AIGUS = ["aigue_msk", "lomb_aigue", "dentaire", "postop"]
TYPES_CHRONIQUES = ["arthrose", "lomb_chron", "radic", "neuro", "nt", "fibro"]
TYPES = TYPES_AIGUS + TYPES_CHRONIQUES

groupe("CO-ANALGÉSIE (AJOUT À UN TRAITEMENT EN COURS)", [
    L("co_acet", "déjà sous acétaminophène à dose optimale, soulagement insuffisant",
      dict(ibu="OO", napro="OO", cele="O", diclot="O", codeine="a", trama="a"),
      "Acétaminophène et AINS agissent par des mécanismes différents et s'additionnent : l'ADA 2024 place l'association AINS-acétaminophène "
      "en 1re intention pour la douleur dentaire et Chou 2016 les associe dans l'analgésie multimodale postopératoire. Ajouter d'abord un "
      "AINS, oral ou topique selon le siège : OO (célécoxib et AINS topique : O); un opioïde ne s'ajoute qu'après échec de cette association. "
      "Les associations codéine-acétaminophène et tramadol-acétaminophène contiennent déjà de l'acétaminophène : compter le total quotidien "
      "(au plus 4 g; renvoi a).",
      ["ada2024", "chou2016", "mono_tylenol"]),
    L("co_ains", "déjà sous AINS oral, soulagement insuffisant",
      ains("XX b", acet="OO a", diclot="XX b"),
      "Ne jamais associer deux AINS, ni un AINS topique avec un AINS oral (contre-indiqué selon les monographies de Pennsaid® et de Voltaren "
      "Emulgel®) : XX. Ajouter l'acétaminophène à heures fixes (ADA 2024; Chou 2016) : OO. Si la douleur est neuropathique ou diffuse, "
      "l'AINS n'est pas le bon traitement de fond : voir les lignes de type de douleur.",
      ["mono_pennsaid", "mono_emulgel", "ada2024", "chou2016"]),
    L("co_opioide", "déjà sous opioïde (épargne d'opioïdes recherchée)",
      opi("X", acet="OO a", ibu="O", napro="O", cele="O", diclot="O", gaba="X f", prega="X f", cyclo="X"),
      "CDC 2022 : maximiser les traitements non opioïdes et les associer aux opioïdes plutôt que d'augmenter la dose d'opioïde. "
      "Acétaminophène : OO (aucune interaction; compter l'acétaminophène déjà contenu dans les associations). AINS oral ou topique : O, selon "
      "le profil. Gabapentinoïdes : l'association à un opioïde augmente le risque de décès lié aux opioïdes (gabapentine : Gomes 2017; "
      "prégabaline : Gomes 2018), risque que NeuPSIG 2025 souligne surtout avec la prégabaline : X (si l'association est nécessaire, faibles "
      "doses et surveillance de la sédation). Cyclobenzaprine : dépression additive du SNC : X. Ajouter un 2e opioïde augmente la dose totale "
      "en équivalent morphine et le risque de surdose (CDC 2022; Busse 2017) : X.",
      ["cdc2022", "busse2017", "gomes2017", "gomes2018", "neupsig2025"]),
    L("co_neuro", "douleur neuropathique : réponse partielle à un premier agent (association)",
      dict(gaba="O f", prega="O f", dulox="O", ami="O e", nortri="O e"),
      "Après une réponse partielle à un agent de 1re intention bien toléré, ajouter un agent d'une autre classe plutôt que de le remplacer. "
      "L'essai OPTION-DM (Tesfaye 2022) montre que l'ajout d'un 2e agent (amitriptyline + prégabaline, prégabaline + amitriptyline ou "
      "duloxétine + prégabaline) soulage davantage les patients qui répondent partiellement à la monothérapie, avec une efficacité "
      "comparable d'une séquence à l'autre. Associer un ligand α2δ à un antidépresseur (IRSN ou tricyclique); éviter d'associer deux agents "
      "de la même classe, ou un IRSN et un tricyclique (syndrome sérotoninergique; la duloxétine inhibe le CYP2D6 et augmente les "
      "concentrations des tricycliques). La Société canadienne de la douleur (Moulin 2014) propose aussi l'association quand la monothérapie "
      "ne suffit pas.",
      ["tesfaye2022", "moulin2014", "neupsig2025"]),
])

groupe("PROFIL CLINIQUE ET PRÉFÉRENCES", [
    L("ramq", "coût couvert par le régime public d'assurance médicaments (RAMQ)",
      dict(acet="O", ibu="O", napro="O", cele="O", diclot="X k", dulox="O", venla="O", ami="O", nortri="O", gaba="O", prega="O", carba="O",
           cyclo="O", codeine="O", trama="X k", tapen="X k", morph="O", hydromo="O", oxy="O", bupre="X k"),
      "Selon les avis de l'INESSS au ministre : non inscrits — diclofénac topique (Pennsaid®, refus pour motif de prix, 2004; Voltaren "
      "Emulgel® est en vente libre), tramadol (Tramacet®, refus pour motif de prix, 2007; Tridural®, Ralivia® et Zytram XL®, refus pour "
      "motif de valeur thérapeutique, 2008), tapentadol (refus en 2011 et 2012; forme à libération prolongée : décision du ministre de ne "
      "pas l'inscrire, 13 décembre 2018) et buprénorphine transdermique (BuTrans®, refus en 2011 et 2012). Inscrits en versions génériques : "
      "célécoxib (décisions d'inscription de 2015 à 2022), prégabaline (2016 à 2021), cyclobenzaprine (2011 à 2020), duloxétine et "
      "venlafaxine (tableau des antidépresseurs); les autres molécules sont inscrites depuis longtemps. La Liste des médicaments de la RAMQ "
      "n'a pas pu être consultée directement : vérifier la Liste en vigueur, notamment pour les formes à libération prolongée des opioïdes "
      "et les médicaments d'exception (renvoi k).",
      ["inesss_pennsaid", "inesss_tramacet", "inesss_tridural", "inesss_nucynta", "inesss_butrans", "inesss_celecoxib",
       "inesss_pregabaline", "inesss_cyclobenzaprine"]),
    L("plus65", "âge ≥ 65 ans (chutes, troubles cognitifs, fonction rénale)",
      ains("X b", acet="OO a", diclot="O", ami="XX e", nortri="XX e", cyclo="XX", gaba="X f", prega="X f", trama="X", carba="X"),
      "Critères de Beers 2023 : éviter l'usage prolongé des AINS oraux, sauf si les autres options ont échoué et qu'un gastroprotecteur peut "
      "être pris (saignement digestif, insuffisance rénale, insuffisance cardiaque) : X; éviter les relaxants musculaires comme la "
      "cyclobenzaprine et les tricycliques fortement anticholinergiques, dont l'amitriptyline et la nortriptyline (confusion, chutes, "
      "rétention urinaire) : XX; prudence avec le tramadol et la carbamazépine (hyponatrémie, SIADH) : X; éviter d'associer opioïdes et "
      "gabapentinoïdes. NeuPSIG 2025 : tricycliques non recommandés chez la personne âgée. Acétaminophène : aucune réduction de dose "
      "nécessaire chez la personne âgée; la monographie cite l'American Geriatrics Society, qui en fait le 1er choix pour la douleur "
      "musculosquelettique légère à modérée : OO. AINS topique : faible exposition systémique : O. Gabapentinoïdes : étourdissements, "
      "somnolence, chutes; ajuster à la fonction rénale : X. Opioïdes : débuter à faible dose et augmenter lentement (monographies) : cases "
      "vides.",
      ["beers2023", "neupsig2025", "mono_tylenol", "mono_lyrica", "mono_neurontin"]),
    L("tus", "trouble lié à l'usage d'opioïdes ou d'une autre substance (actif)",
      opi("XX", gaba="X f", prega="X f"),
      "Busse 2017 : en présence d'un trouble actif lié à l'usage de substances, recommandation forte contre l'amorce d'un opioïde : XX; "
      "optimiser les non-opioïdes et traiter le trouble (traitement par agonistes opioïdes, buprénorphine-naloxone ou méthadone, s'il s'agit "
      "d'un trouble lié aux opioïdes; CDC 2022). La monographie de BuTrans® le contre-indique chez les patients dépendants aux opioïdes et "
      "en cas d'alcoolisme. Gabapentinoïdes : potentiel de mésusage, surtout chez les personnes ayant un trouble lié aux opioïdes (Evoy "
      "2017) : X. Antécédent de trouble (en rémission) : Busse 2017 suggère de poursuivre les non-opioïdes plutôt que d'essayer un opioïde "
      "(recommandation faible).",
      ["busse2017", "cdc2022", "evoy2017", "mono_butrans"]),
    L("vigilance", "doit rester vigilant (conduite automobile, machines, travail en hauteur)",
      opi("X", gaba="X", prega="X", ami="X", nortri="X", cyclo="X", carba="X"),
      "Somnolence et étourdissements fréquents en début de traitement et à chaque hausse de dose avec les opioïdes, les gabapentinoïdes, les "
      "tricycliques, la cyclobenzaprine et la carbamazépine : prudence pour la conduite et les tâches dangereuses (monographies). "
      "Acétaminophène, AINS et AINS topique n'altèrent pas la vigilance.",
      ["mono_supeudol", "mono_lyrica", "mono_neurontin", "mono_amitriptyline", "mono_cyclobenzaprine", "mono_tegretol"]),
    L("insomnie", "insomnie associée (agent sédatif au coucher souhaité)",
      dict(ami="O e", nortri="O e", prega="O", gaba="O"),
      "Les tricycliques et les gabapentinoïdes, sédatifs, se prennent au coucher et améliorent souvent le sommeil; EULAR 2017 réserve les "
      "médicaments de la fibromyalgie à la douleur intense ou aux troubles du sommeil. Somnolence fréquente avec la prégabaline et la "
      "gabapentine (monographies). Les opioïdes et la cyclobenzaprine ne sont pas des somnifères (cases vides).",
      ["eular2017", "mono_lyrica", "mono_neurontin", "mono_amitriptyline"]),
    L("depression", "dépression ou trouble anxieux associé",
      dict(dulox="OO", venla="OO", prega="O", ami="O e", nortri="O e"),
      "La duloxétine et la venlafaxine traitent à la fois la douleur et la dépression ou le TAG (indications canadiennes) : OO. Prégabaline : "
      "1re intention dans le TAG (Katzman 2014) : O. Tricycliques : indiqués pour la dépression, mais à des doses supérieures aux doses "
      "analgésiques et toxiques en surdose (ligne suivante) : O. Voir les outils antidépresseurs et anxiété. La dépression et l'anxiété "
      "augmentent le risque de surdose et d'usage problématique des opioïdes (CDC 2022).",
      ["mono_apodulox", "mono_effexor", "katzman2014", "cdc2022"]),
    L("surdose", "à risque d'une tentative de suicide par surdose de médicaments",
      opi("X", morph="XX", ami="XX", nortri="XX", acet="X a", venla="X", carba="X", gaba="X", prega="X"),
      "Tricycliques : parmi les médicaments les plus toxiques en surdose (arythmies, convulsions, coma; Hawton 2010) : XX. Opioïdes : "
      "dépression respiratoire mortelle, risque majoré par l'alcool, les benzodiazépines et les gabapentinoïdes (mises en garde encadrées; "
      "CDC 2022) : X; la monographie de Statex® contre-indique la morphine en cas d'instabilité émotionnelle ou d'idées suicidaires : XX. "
      "Remettre de petites quantités et de la naloxone. Acétaminophène : hépatotoxicité en surdose, d'abord silencieuse (monographie) : X. "
      "Venlafaxine : plus toxique que les ISRS (Hawton 2010) : X. Carbamazépine : convulsions, coma, arythmies (monographie) : X. "
      "Gabapentinoïdes : peu létaux seuls, dangereux avec les opioïdes (Gomes 2017, 2018) : X.",
      ["hawton2010", "cdc2022", "mono_statex", "mono_tylenol", "mono_tegretol", "gomes2017", "gomes2018"]),
])

groupe("INTERACTIONS MÉDICAMENTEUSES", [
    L("serot", "prend un ISRS, un IRSN ou un autre médicament sérotoninergique",
      dict(trama="X", tapen="X", dulox="X", venla="X", ami="X", nortri="X", cyclo="X"),
      "Risque de syndrome sérotoninergique : tramadol et tapentadol, IRSN, tricycliques et cyclobenzaprine (monographies). Plutôt que "
      "d'ajouter un IRSN à un ISRS, envisager de remplacer l'ISRS par la duloxétine ou la venlafaxine (douleur et humeur). La fluoxétine et "
      "la paroxétine inhibent aussi le CYP2D6 (ligne suivante). IMAO : contre-indiqués avec ces agents et avec tous les opioïdes du tableau, "
      "et dans les 14 jours suivant leur arrêt (monographies).",
      ["mono_zytram", "mono_nucynta", "mono_apodulox", "mono_effexor", "mono_cyclobenzaprine"]),
    L("cyp2d6", "prend un inhibiteur puissant du CYP2D6 (fluoxétine, paroxétine, bupropion)",
      dict(codeine="X j", trama="X j", ami="X", nortri="X"),
      "Codéine et tramadol sont activés par le CYP2D6 : un inhibiteur puissant réduit l'analgésie (et augmente la part sérotoninergique du "
      "tramadol) : X (renvoi j). Les tricycliques sont métabolisés par le CYP2D6 : concentrations et toxicité accrues; surveiller ou réduire "
      "la dose (monographies). La duloxétine est elle-même un inhibiteur modéré du CYP2D6.",
      ["mono_emtec", "mono_tramacet", "mono_amitriptyline", "mono_aventyl"]),
    L("cyp3a4", "prend un inhibiteur puissant du CYP3A4 (clarithromycine, kétoconazole, ritonavir)",
      dict(oxy="X", bupre="X", carba="X"),
      "L'oxycodone et la buprénorphine sont métabolisées par le CYP3A4 : un inhibiteur augmente leurs concentrations (dépression "
      "respiratoire) et un inducteur (rifampicine, carbamazépine, millepertuis) les diminue (sevrage) (monographies). Carbamazépine : "
      "concentrations accrues par les inhibiteurs du CYP3A4 (toxicité); contre-indiquée avec l'itraconazole et le voriconazole (monographie). "
      "Morphine, hydromorphone et tapentadol, éliminés surtout par glucuronidation, sont moins touchés.",
      ["mono_supeudol", "mono_butrans", "mono_tegretol"]),
    L("inducteur", "prend un anticoagulant oral direct, un contraceptif hormonal ou un antirétroviral",
      dict(carba="X g"),
      "Inducteur enzymatique puissant, la carbamazépine réduit l'effet des anticoagulants oraux directs, des contraceptifs hormonaux "
      "(grossesse non planifiée) et de nombreux antirétroviraux, ainsi que celui de l'oxycodone et de la buprénorphine (monographie) : X. En "
      "névralgie du trijumeau, la gabapentine ou la prégabaline sont des options sans induction enzymatique.",
      ["mono_tegretol"]),
    L("iec_diur", "prend un IECA ou un ARA et un diurétique",
      ains("X b"),
      "Association AINS + IECA ou ARA + diurétique (« triple association ») : risque accru d'insuffisance rénale aiguë, surtout dans les "
      "premières semaines (Lapi 2013); les monographies des AINS signalent un risque de toxicité rénale accru chez les patients qui prennent "
      "un diurétique. Préférer l'acétaminophène ou un AINS topique; sinon, durée courte et créatinine de contrôle.",
      ["lapi2013", "mono_ibuprofene", "mono_naprosyn"]),
    L("lithium", "prend du lithium ou du méthotrexate",
      ains("X b"),
      "Les AINS diminuent l'élimination rénale du lithium et du méthotrexate (toxicité); surveiller les concentrations ou préférer "
      "l'acétaminophène (monographies).",
      ["mono_naprosyn", "mono_celebrex"]),
    L("qt", "allongement du QT ou médicament qui l'allonge",
      dict(ami="X e", nortri="X e", venla="X", cyclo="X", bupre="X l"),
      "Tricycliques : allongement du QT et arythmies; risque de mort subite d'origine cardiaque au-delà de 100 mg/j (NeuPSIG 2025). "
      "Buprénorphine transdermique : allongement du QT dose-dépendant, d'où le maximum de 20 µg/h (monographie). Venlafaxine : allongement du "
      "QT signalé (monographie). Cyclobenzaprine : contre-indiquée en cas d'arythmie ou de trouble de la conduction (monographie).",
      ["neupsig2025", "mono_butrans", "mono_effexor", "mono_cyclobenzaprine"]),
])

groupe("COMORBIDITÉ MÉDICALE", [
    L("rein", "insuffisance rénale (DFGe < 30 ml/min)",
      ains("XX b", acet="OO a", diclot="X", dulox="XX", trama="XX", tapen="XX", codeine="X", morph="X", oxy="X", gaba="X f", prega="X f",
           venla="X", bupre="O l"),
      "AINS oraux : contre-indiqués si la ClCr est inférieure à 30 ml/min (monographies) : XX; Pennsaid® aussi (X pour le topique, exposition "
      "systémique faible avec le gel). Duloxétine (ClCr < 30), tramadol (ClCr < 30) et tapentadol (ClCr < 30) : contre-indiqués (monographies) : "
      "XX. Codéine et morphine : accumulation de métabolites actifs, doses plus faibles et intervalles plus longs (monographies) : X. "
      "Oxycodone : débuter au tiers ou à la moitié de la dose habituelle (monographie) : X. Hydromorphone : débuter à 25 % (IR grave) ou 50 % "
      "(IR modérée) de la dose habituelle (monographie) : case vide. Buprénorphine transdermique : aucun ajustement en insuffisance rénale "
      "(monographie) : O. Gabapentine et prégabaline : doses selon la ClCr (monographies) : X. Venlafaxine : dose réduite (monographie) : X. "
      "Acétaminophène : aucun ajustement en insuffisance rénale chronique; analgésique non opioïde de choix pour un usage ponctuel "
      "(monographie) : OO.",
      ["mono_ibuprofene", "mono_naprosyn", "mono_celebrex", "mono_pennsaid", "mono_apodulox", "mono_zytram", "mono_nucynta",
       "mono_codeinecontin", "mono_statex", "mono_supeudol", "mono_dilaudid", "mono_butrans", "mono_lyrica", "mono_neurontin",
       "mono_effexor", "mono_tylenol"]),
    L("foie", "insuffisance hépatique ou cirrhose",
      opi("X", acet="O a", ibu="XX b", napro="XX b", cele="XX b", diclot="X", dulox="XX", venla="X", ami="X", nortri="X", gaba="O",
          prega="O", carba="XX", cyclo="X"),
      "AINS oraux : contre-indiqués en insuffisance hépatique importante ou en maladie hépatique active (monographies; célécoxib : dose réduite "
      "de 50 % en insuffisance modérée, contre-indiqué si Child-Pugh > 9), et à éviter dans la cirrhose (insuffisance rénale, saignement) : XX. "
      "Duloxétine (toute maladie hépatique avec insuffisance hépatique) et carbamazépine (maladie hépatique) : contre-indiquées "
      "(monographies) : XX. Venlafaxine (dose réduite d'environ 50 %), tricycliques (amitriptyline contre-indiquée en insuffisance grave) et "
      "cyclobenzaprine (non recommandée en insuffisance modérée ou grave) : X. Opioïdes : doses réduites et titration lente; tramadol et "
      "tapentadol contre-indiqués en insuffisance grave (Child-Pugh C), BuTrans® aussi (monographies) : X. Gabapentine et prégabaline : sans "
      "métabolisme hépatique : O. Acétaminophène : utilisable aux doses recommandées dans la maladie hépatique chronique stable, sous "
      "supervision médicale (monographie) : O, à dose réduite.",
      ["mono_ibuprofene", "mono_naprosyn", "mono_celebrex", "mono_apodulox", "mono_tegretol", "mono_effexor", "mono_amitriptyline",
       "mono_cyclobenzaprine", "mono_zytram", "mono_nucynta", "mono_butrans", "mono_neurontin", "mono_lyrica", "mono_tylenol"]),
    L("gi", "antécédent d'ulcère peptique ou de saignement digestif",
      ains("X b", acet="OO a", diclot="O"),
      "Tous les AINS augmentent les complications digestives hautes (perforation, obstruction, saignement), y compris les coxibs (CNT 2013). "
      "AINS contre-indiqués en présence d'un ulcère ou d'un saignement digestif actif (et, pour l'ibuprofène, d'ulcères récidivants) "
      "(monographies). Antécédent : si un AINS est indispensable, inhibiteur de la COX-2 avec un IPP (Lanza 2009); X pour les trois. "
      "Acétaminophène : n'augmente pas le risque de saignement digestif aux doses recommandées (monographie) : OO. AINS topique : faible "
      "exposition systémique : O. Les IRSN peuvent aussi augmenter le risque de saignement, surtout avec un AINS.",
      ["cnt2013", "lanza2009", "mono_ibuprofene", "mono_naprosyn", "mono_celebrex", "mono_tylenol"]),
    L("anticoag", "prend un anticoagulant ou un antiplaquettaire (y compris l'AAS)",
      ains("X b", acet="O a", diclot="O", dulox="X", venla="X"),
      "AINS : risque de saignement accru avec un anticoagulant ou un antiplaquettaire; l'ibuprofène peut nuire à l'effet antiplaquettaire de "
      "l'AAS à faible dose (monographies) : X. IRSN : risque de saignement accru avec les anticoagulants et les antiplaquettaires "
      "(monographies) : X. Acétaminophène : sans effet sur l'hémostase aux doses recommandées (monographie) : O. AINS topique : O.",
      ["mono_ibuprofene", "mono_naprosyn", "mono_apodulox", "mono_effexor", "mono_tylenol"]),
    L("cv", "maladie cardiovasculaire athérosclérotique (coronarienne, AVC) ou risque cardiovasculaire élevé",
      ains("X b", cele="X c", diclot="O", ami="X e", nortri="X e", cyclo="X"),
      "CNT 2013 (méta-analyse de données individuelles) : les coxibs et le diclofénac à forte dose augmentent d'environ un tiers les "
      "événements vasculaires majeurs, l'ibuprofène à forte dose augmente les événements coronariens majeurs, mais le naproxène à forte dose "
      "n'augmente pas significativement les événements vasculaires. Monographies : chez les patients à risque, envisager d'abord une stratégie "
      "sans AINS; célécoxib > 200 mg/j à éviter; tous contre-indiqués après un pontage coronarien : X (naproxène si un AINS est "
      "indispensable). Tricycliques : contre-indiqués en phase de récupération d'un infarctus (monographies) : X. Cyclobenzaprine : "
      "contre-indiquée après un infarctus récent, en cas d'arythmie ou d'insuffisance cardiaque (monographie) : X.",
      ["cnt2013", "mono_celebrex", "mono_naprosyn", "mono_amitriptyline", "mono_aventyl", "mono_cyclobenzaprine"]),
    L("ic", "insuffisance cardiaque",
      ains("XX b", ami="X e", nortri="X e", cyclo="XX", prega="X"),
      "AINS : rétention sodée et aggravation de l'insuffisance cardiaque; le risque d'insuffisance cardiaque double avec tous les AINS (CNT "
      "2013); contre-indiqués en insuffisance cardiaque grave non maîtrisée (monographies) : XX. Cyclobenzaprine : contre-indiquée en "
      "insuffisance cardiaque (monographie) : XX. Amitriptyline : contre-indiquée en insuffisance cardiaque aiguë (monographie); "
      "tricycliques : X. Prégabaline : œdème périphérique, prudence en insuffisance cardiaque (monographie) : X.",
      ["cnt2013", "mono_naprosyn", "mono_celebrex", "mono_cyclobenzaprine", "mono_amitriptyline", "mono_lyrica"]),
    L("hta", "hypertension artérielle mal maîtrisée",
      ains("X b", venla="X", dulox="X"),
      "AINS : rétention sodée et hausse de la pression artérielle, dose-dépendantes (monographies) : X. Venlafaxine : hausse de la pression "
      "artérielle dose-dépendante (monographie) : X. Duloxétine : hausse moyenne minime, mais crises hypertensives rapportées, surtout en "
      "cas d'HTA préexistante; prudence si l'HTA n'est pas maîtrisée (monographie) : X.",
      ["mono_naprosyn", "mono_celebrex", "mono_effexor", "mono_apodulox"]),
    L("asthme", "asthme, urticaire ou polypes nasaux déclenchés par l'AAS ou un AINS",
      ains("XX b", diclot="XX", acet="O a"),
      "Syndrome d'intolérance à l'AAS : tous les AINS, y compris le célécoxib et les AINS topiques, sont contre-indiqués (réactions "
      "anaphylactoïdes graves; monographies) : XX. Acétaminophène : option de rechange habituelle (monographie) : O.",
      ["mono_ibuprofene", "mono_naprosyn", "mono_celebrex", "mono_pennsaid", "mono_emulgel", "mono_tylenol"]),
    L("resp", "apnée du sommeil, MPOC ou autre atteinte respiratoire",
      opi("X", gaba="X", prega="X"),
      "Opioïdes : dépression respiratoire; contre-indiqués en cas d'asthme aigu ou grave, d'obstruction respiratoire chronique ou de dépression "
      "respiratoire aiguë (monographies) : X. Gabapentinoïdes : dépression respiratoire possible en présence d'une atteinte respiratoire, "
      "surtout avec un opioïde ou un autre dépresseur du SNC (monographies) : X.",
      ["mono_supeudol", "mono_statex", "mono_lyrica", "mono_neurontin"]),
    L("epilepsie", "épilepsie ou antécédent de convulsions",
      opi("XX", ami="X e", nortri="X e", gaba="O f"),
      "Les monographies canadiennes de tous les opioïdes du tableau les contre-indiquent en présence de troubles convulsifs : XX. Le risque "
      "est surtout réel avec le tramadol et le tapentadol, qui abaissent le seuil convulsif; si un opioïde est indispensable (p. ex. après une "
      "chirurgie), en discuter avec le neurologue. Tricycliques : abaissent le seuil convulsif : X. Gabapentine : indiquée en appoint dans "
      "l'épilepsie : O (ne pas la cesser brusquement).",
      ["mono_zytram", "mono_nucynta", "mono_statex", "mono_neurontin", "mono_amitriptyline"]),
    L("glaucome", "glaucome à angle fermé, rétention urinaire ou hypertrophie de la prostate",
      dict(ami="X e", nortri="X e", cyclo="X", dulox="X"),
      "Effets anticholinergiques des tricycliques et de la cyclobenzaprine (crise de glaucome, rétention urinaire; monographies) : X. "
      "Duloxétine : mydriase; à éviter en cas de glaucome à angle fermé non maîtrisé (contre-indications de la monographie canadienne) : X "
      "pour cette ligne mixte, mais le comparateur l'écarte quand ce glaucome est précisé. Les opioïdes peuvent aussi causer une "
      "rétention urinaire.",
      ["mono_amitriptyline", "mono_aventyl", "mono_cyclobenzaprine", "mono_apodulox"]),
])

groupe("SITUATIONS SPÉCIALES", [
    L("enceinte", "enceinte ou planifie l'être",
      opi("XX", morph="X", acet="OO a", ibu="XX b", napro="XX b", cele="XX b", diclot="XX", gaba="X", prega="X", carba="X g"),
      "AINS : contre-indiqués au 3e trimestre (fermeture prématurée du canal artériel); à partir d'environ 20 semaines, oligoamnios et atteinte "
      "rénale fœtale; Pennsaid® est contre-indiqué pendant toute la grossesse (monographies) : XX. Acétaminophène : analgésique de choix, à la "
      "plus faible dose efficace et pour la durée la plus courte : OO. Opioïdes : les monographies canadiennes (codéine, tramadol, tapentadol, "
      "hydromorphone, oxycodone, buprénorphine) les contre-indiquent pendant la grossesse, le travail et l'accouchement : XX; celle de la "
      "morphine (Statex®) ne le fait pas, mais signale le syndrome de sevrage néonatal après un usage prolongé : X. Prégabaline : données de "
      "neurodéveloppement préoccupantes (CANMAT 2024); gabapentine : données limitées : X. Carbamazépine : tératogène (anomalies du tube "
      "neural; monographie) : X.",
      ["mono_ibuprofene", "mono_naprosyn", "mono_pennsaid", "mono_tylenol", "mono_codeinecontin", "mono_zytram", "mono_nucynta",
       "mono_dilaudid", "mono_supeudol", "mono_butrans", "mono_statex", "canmat2024", "mono_tegretol"]),
    L("allaite", "allaite",
      opi("XX", morph="X", acet="OO a", ibu="OO", napro="XX", cele="XX", diclot="X", prega="X"),
      "Acétaminophène et ibuprofène : analgésiques de choix pendant l'allaitement (faible passage dans le lait; LactMed) : OO. Naproxène et "
      "célécoxib : contre-indiqués pendant l'allaitement selon leurs monographies : XX; Pennsaid® aussi (X pour le topique). Opioïdes : les "
      "monographies canadiennes les contre-indiquent pendant l'allaitement (dépression respiratoire du nourrisson; décès de nourrissons de "
      "mères métabolisatrices ultrarapides sous codéine) : XX; la morphine (Statex®) n'est pas contre-indiquée : X — courte durée, faible "
      "dose, surveiller la somnolence du nourrisson (LactMed). Prégabaline : données limitées : X.",
      ["lactmed", "mono_naprosyn", "mono_celebrex", "mono_pennsaid", "mono_codeinecontin", "mono_emtec", "mono_statex"]),
])

# Renvoi affiché à la fin du libellé d'une ligne.
RENVOI_LIBELLE = {"ramq": "k"}

# ---------------------------------------------------------------- co-analgésie : associations utiles par type de douleur
CO_ANALGESIE = {
    "aigue_msk": ("AINS topique au siège de la blessure; sinon AINS oral et acétaminophène à heures fixes, quelques jours.",
                  ["qaseem2020"]),
    "lomb_aigue": ("AINS en cure courte, avec chaleur superficielle et maintien des activités; relaxant musculaire seulement quelques jours "
                   "si les spasmes dominent.", ["qaseem2017", "cashin2021"]),
    "dentaire": ("Ibuprofène 400 mg (ou naproxène sodique 440 mg) avec acétaminophène 500 mg, à heures fixes; un opioïde seulement si cette "
                 "association échoue, pour 3 jours au plus.", ["ada2024"]),
    "postop": ("Acétaminophène et AINS à heures fixes; opioïde à libération immédiate en appoint pour la douleur intense, en petite quantité.",
               ["chou2016", "cdc2022"]),
    "arthrose": ("AINS topique (genou, main) avec ou sans acétaminophène; AINS oral en cures, avec un IPP si risque digestif; duloxétine si "
                 "la douleur persiste.", ["acr2019", "oarsi2019"]),
    "lomb_chron": ("Exercice et réadaptation d'abord; AINS en cures; duloxétine ou tramadol en 2e intention.", ["qaseem2017"]),
    "radic": ("AINS en cure courte; ne pas ajouter de gabapentinoïde (inefficace).", ["mathieson2017", "enke2018"]),
    "neuro": ("Réponse partielle à un agent : ajouter un agent d'une autre classe (ligand α2δ + IRSN ou tricyclique) plutôt que de remplacer "
              "(OPTION-DM). Douleur localisée : lidocaïne ou capsaïcine topique (NeuPSIG 2025, 2e intention; offre et couverture à vérifier "
              "au Canada).", ["tesfaye2022", "neupsig2025"]),
    "nt": ("Carbamazépine; en cas de réponse partielle, ajout de gabapentine, de prégabaline, de lamotrigine ou de baclofène (EAN 2019).",
           ["ean2019"]),
    "fibro": ("Exercice d'abord; un seul agent à faible dose (amitriptyline au coucher, duloxétine ou prégabaline), puis ajustement selon la "
              "réponse; éviter les opioïdes forts.", ["eular2017", "fitzcharles2013"]),
}

# ---------------------------------------------------------------- ligne directrice canadienne de 2025 sur les opioïdes : outil seulement
# Le tableau et le guide PDF (décembre 2026) citent encore Busse 2017; l'outil applique la version de 2025.
OPI25 = "Ligne directrice canadienne 2025"
RENVOIS_OUTIL = {"i": "Opioïdes : douleur aiguë — libération immédiate, plus faible dose efficace, quantité limitée à la durée prévue de la douleur "
    "(souvent 3 jours ou moins; au plus 7 jours selon les monographies); douleur chronique — essai seulement après optimisation des "
    "non-opioïdes, à cesser sans amélioration importante de la douleur ou de la fonction après 2 mois; éviter plus de 80 mg d'équivalent "
    "morphine par jour (ligne directrice canadienne 2025). Remettre de la naloxone."}
# Ajouté à la justification d'une ligne du tableau; cases modifiées dans l'outil.
OUTIL_MODIFS = {
    "arthrose": (dict(trama="X", venla="X", ami="X", nortri="X", gaba="X", prega="X"),
                 "Mise à jour de l'ACR (septembre 2026) : AINS topique (genou, main) et AINS oral, recommandations fortes, l'AINS topique avant "
                 "l'oral; acétaminophène, duloxétine et capsaïcine topique (genou), conditionnelles; recommandations conditionnelles contre "
                 "les opioïdes (tramadol compris), les autres IRSN, les tricycliques, la prégabaline et la gabapentine : X. Genou avec obésité : "
                 "agoniste du GLP-1 suggéré, avec l'alimentation et l'exercice. Glucosamine, chondroïtine et plasma riche en plaquettes : "
                 "recommandations fortes contre."),
    "tus": ({}, OPI25 + " : recommandation forte contre l'essai d'un opioïde en douleur chronique avec un trouble actif lié à l'usage d'alcool; "
            "suggestion contre l'essai avec tout antécédent de trouble lié à l'usage de substances."),
    "depression": (opi("X"), OPI25 + " : en douleur chronique, on suggère de ne pas proposer d'essai d'opioïde avec un trouble de santé mentale actif "
                   "ou antérieur (recommandation conditionnelle) : X."),
    "co_opioide": ({}, OPI25 + " : si la douleur persiste ou en présence d'effets indésirables, on suggère la rotation vers un autre opioïde; à dose "
                   "stable au long cours, proposer une réduction graduelle et refaire l'offre tous les 6 à 12 mois; jamais de réduction forcée."),
}
OUTIL_SEULEMENT = [
    ("vigilance", L("surdose_opi", "antécédent de surdose d'opioïde", opi("X"),
      OPI25 + " : en douleur chronique, recommandation forte contre l'essai d'un opioïde : opioïdes écartés. Le CDC (2022) compte la surdose "
      "antérieure parmi les facteurs qui augmentent le risque : X en douleur aiguë; remettre de la naloxone.", ["opioides2025", "cdc2022"])),
]
# Doses maximales des opioïdes forts dans l'outil : seuil de 2025 (équivalences des fiches : hydromorphone × 5, oxycodone × 1,5).
FICHES_OUTIL = {i: {"max": "aucun plafond pharmacologique; douleur chronique : éviter plus de 80 mg d'équivalent morphine par jour" + eq +
                           " (ligne directrice canadienne 2025); douleur aiguë : 3 jours ou moins, au plus 7"}
                for i, eq in (("morph", ""), ("hydromo", " (16 mg d'hydromorphone)"), ("oxy", " (environ 53 mg d'oxycodone)"))}
