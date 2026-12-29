# -*- coding: utf-8 -*-
"""Données du tableau « Individualiser la contraception », version 2026.
Méthode du tableau d'Eric Teboul M.D. (mai 2017, antidépresseurs) appliquée à la contraception réversible : les méthodes en colonnes,
les préférences et les antécédents de la patiente en lignes. Les contre-indications reprennent les catégories des critères
d'admissibilité médicale (Protocole de contraception du Québec, INSPQ 2024, annexe VI; U.S. MEC 2024, tableau K1) et les monographies
canadiennes. Hors du cadre : contraception d'urgence, méthodes barrières, méthodes naturelles et stérilisation.
Une seule source pour la page web, le guide PDF et l'outil : colonnes, lignes, cotes, justification de chaque ligne, renvois et
références. Produits commercialisés au Canada (base de données sur les produits pharmaceutiques de Santé Canada, décembre 2026);
statut RAMQ précisé pour chacun."""

# ---------------------------------------------------------------- colonnes
# bloc : ldar = longue durée (DIU et implant); prog = progestatif seul (injection, pilules);
#        nono = contraceptifs hormonaux combinés non oraux (timbre, anneau); coc = pilules combinées.
COLS = [
    dict(id="cuivre",  dci="DIU au cuivre",            marque="Liberté®, Flexi-T®",     fn_dci="a", fn_marque="h", bloc="ldar"),
    dict(id="lng52",   dci="DIU-LNG 52 mg",            marque="Mirena®",                fn_dci="b", fn_marque="",  bloc="ldar"),
    dict(id="lng195",  dci="DIU-LNG 19,5 mg",          marque="Kyleena®",               fn_dci="b", fn_marque="",  bloc="ldar"),
    dict(id="implant", dci="Implant (étonogestrel)",   marque="Nexplanon®",             fn_dci="c", fn_marque="",  bloc="ldar"),
    dict(id="dmpa",    dci="Médroxyprogestérone inj.", marque="Depo-Provera®",          fn_dci="d", fn_marque="",  bloc="prog"),
    dict(id="nore",    dci="Noréthindrone 0,35 mg",    marque="Movisse®",               fn_dci="e", fn_marque="",  bloc="prog"),
    dict(id="drsp4",   dci="Drospirénone 4 mg",        marque="Slynd®",                 fn_dci="e", fn_marque="",  bloc="prog"),
    dict(id="timbre",  dci="Timbre (norelgestromine)", marque="Evra®",                  fn_dci="f", fn_marque="",  bloc="nono"),
    dict(id="anneau",  dci="Anneau (étonogestrel)",    marque="NuvaRing®, Haloette®",   fn_dci="f", fn_marque="",  bloc="nono"),
    dict(id="lng20",   dci="Lévonorgestrel / EE 20",   marque="Alesse®",                fn_dci="g", fn_marque="",  bloc="coc"),
    dict(id="lng30",   dci="Lévonorgestrel / EE 30",   marque="Min-Ovral®, Seasonale®", fn_dci="g", fn_marque="",  bloc="coc"),
    dict(id="ngm",     dci="Norgestimate / EE 35",     marque="Tri-Cira® (triphasique)", fn_dci="g", fn_marque="", bloc="coc"),
    dict(id="dsg",     dci="Désogestrel / EE 30",      marque="Marvelon®",              fn_dci="g", fn_marque="",  bloc="coc"),
    dict(id="drsp30",  dci="Drospirénone / EE 30",     marque="Yasmin®",                fn_dci="g", fn_marque="",  bloc="coc"),
    dict(id="drsp20",  dci="Drospirénone / EE 20",     marque="Yaz® (24/4)",            fn_dci="g", fn_marque="",  bloc="coc"),
    dict(id="e4",      dci="Drospirénone / estétrol",  marque="Nextstellis®",           fn_dci="g", fn_marque="",  bloc="coc"),
]
IDS = [c["id"] for c in COLS]
NOM = {c["id"]: c["dci"] for c in COLS}
BLOCS = {"ldar": "Longue durée (DIU, implant)", "prog": "Progestatif seul", "nono": "Combinés non oraux", "coc": "Pilules combinées"}
DIU = ("cuivre", "lng52", "lng195")
DIU_LNG = ("lng52", "lng195")
LDAR = DIU + ("implant",)
POP = ("nore", "drsp4")                       # pilules à progestatif seul
PROG = DIU_LNG + ("implant", "dmpa") + POP    # méthodes à progestatif seul (DIU hormonaux compris)
COC = ("lng20", "lng30", "ngm", "dsg", "drsp30", "drsp20", "e4")
CHC = ("timbre", "anneau") + COC              # contraceptifs hormonaux combinés
COC_LNG = ("lng20", "lng30", "ngm")           # lévonorgestrel et norgestimate : risque relatif de TEV le plus faible (de Bastos 2014)
DRSP = ("drsp4", "drsp30", "drsp20", "e4")
HORM = PROG + CHC
QUOT = POP + COC                              # prise quotidienne
# Statut RAMQ : non inscrits à la Liste des médicaments (le DIU au cuivre est un instrument médical, non remboursé).
NON_INSCRITS = ("cuivre",)

# Efficacité : pourcentage de grossesses la 1re année, usage courant et usage parfait (Trussell 2011), et rang d'efficacité
# (1 : moins de 1 %; 2 : injection; 3 : méthodes à prendre ou à changer soi-même). Sert à départager les ex æquo dans l'outil.
EFFICACITE = {
    "cuivre": (0.8, 0.6, 1), "lng52": (0.2, 0.2, 1), "lng195": (0.2, 0.2, 1), "implant": (0.05, 0.05, 1), "dmpa": (6, 0.2, 2),
    **{i: (9, 0.3, 3) for i in POP + CHC},
}
assert set(EFFICACITE) == set(IDS)

# ---------------------------------------------------------------- renvois (légende)
RENVOIS = [
    ("a", "DIU au cuivre : seule méthode du tableau sans hormone; efficace 3 à 10 ans selon le modèle (5 ans pour la plupart). Règles "
          "souvent plus abondantes et plus douloureuses, surtout la 1re année. Insertion possible à tout moment si la grossesse est exclue; "
          "efficace dès l'insertion. Contre-indiqué en présence d'une cavité utérine déformée, d'une ITS ou d'une infection pelvienne en "
          "cours (à l'insertion) et d'un saignement vaginal inexpliqué (INSPQ 2024)."),
    ("b", "DIU au lévonorgestrel (DIU-LNG) : 52 mg (Mirena®), contraception jusqu'à 8 ans et ménorragie idiopathique jusqu'à 5 ans; "
          "19,5 mg (Kyleena®), contraception jusqu'à 5 ans, dispositif plus petit. Action surtout locale; saignements irréguliers les 3 à 6 "
          "premiers mois, puis règles moins abondantes ou absentes (aménorrhée à 1 an : environ 16 % avec 52 mg, 12 % avec 19,5 mg; "
          "monographies). Mêmes contre-indications locales que le DIU au cuivre."),
    ("c", "Implant à l'étonogestrel (Nexplanon®) : sous la peau du bras, 3 ans; méthode la plus efficace (0,05 % de grossesses la 1re "
          "année). Saignements imprévisibles (aménorrhée chez 1 femme sur 5, saignements fréquents ou prolongés chez 1 sur 5 : 1re cause de "
          "retrait). Indication canadienne à partir de 18 ans (monographie), mais catégorie 1 chez l'adolescente (U.S. MEC 2024). "
          "Efficacité possiblement moindre avec le temps chez la femme en surpoids et avec un inducteur enzymatique. Contre-indiqué par "
          "la monographie canadienne en cas de thrombose actuelle ou antérieure, de tumeur ou de maladie hépatique active et de cancer du "
          "sein actuel ou antérieur."),
    ("d", "Acétate de médroxyprogestérone (Depo-Provera®) : 150 mg IM toutes les 12 semaines (10 à 13 semaines, jamais plus de 13). "
          "Perte de densité minérale osseuse, pas toujours réversible : mise en garde encadrée, à réserver au long cours (plus de 2 ans) aux "
          "situations où les autres méthodes ne conviennent pas. Aménorrhée chez 55 % des femmes à 12 mois; gain de poids moyen d'environ "
          "2,5 kg la 1re année; retour de la fertilité retardé (en moyenne 9 à 10 mois après la dernière injection). Méningiome rapporté "
          "avec l'usage prolongé : cesser s'il est diagnostiqué, prudence en cas d'antécédent (monographie 2026). La monographie "
          "canadienne, plus stricte que les critères américains, la contre-indique en cas d'antécédent de TEV, d'AVC ou de coronaropathie, "
          "de thrombophilie, d'HTA ≥ 160/100, de diabète avec atteinte vasculaire, de migraine avec aura, de tabagisme de plus de 15 "
          "cigarettes par jour après 35 ans et de maladie ou de tumeur hépatique."),
    ("e", "Pilules à progestatif seul : noréthindrone 0,35 mg en continu, à la même heure chaque jour (retard de plus de 3 heures = "
          "oubli : méthode d'appoint 48 heures); drospirénone 4 mg (Slynd®), 24 comprimés actifs et 4 inactifs, un retard de moins de 24 "
          "heures n'exige pas de méthode d'appoint (monographies). Sans œstrogène : utilisables quand les contraceptifs combinés sont "
          "contre-indiqués. Drospirénone : contre-indiquée en insuffisance rénale ou surrénalienne et en maladie hépatique."),
    ("f", "Contraceptifs hormonaux combinés non oraux : timbre (Evra®, 1 par semaine pendant 3 semaines) et anneau vaginal (NuvaRing®, "
          "Haloette®, 3 semaines par cycle), utilisables aussi en continu. Mêmes contre-indications que les pilules combinées (renvoi g). "
          "Timbre : efficacité moindre à partir de 90 kg (monographie); exposition aux œstrogènes plus élevée qu'avec une pilule à 35 µg."),
    ("g", "Pilules combinées (contraceptifs oraux combinés, COC) : contre-indiquées (catégorie 4) chez la fumeuse de 35 ans ou plus (15 "
          "cigarettes ou plus par jour), en cas de migraine avec aura, d'HTA ≥ 160/100, d'antécédent de TEV, de thrombophilie, de "
          "cardiopathie ischémique ou d'AVC, dans les 21 premiers jours du post-partum et en cas de cancer du sein. Risque de TEV : le plus "
          "faible avec le lévonorgestrel et une faible dose d'éthinylestradiol (EE; de Bastos 2014); risque relatif de 1,5 à 3 avec la "
          "drospirénone ou le désogestrel selon les monographies, données plus rassurantes selon l'INSPQ 2024. Toutes les pilules "
          "monophasiques peuvent être prises en schéma prolongé ou continu (Edelman 2014); pas le triphasique."),
    ("h", "Non remboursé par la RAMQ : le DIU au cuivre est un instrument médical (environ 70 à 200 $ pour 3 à 10 ans; gratuit s'il est "
          "inséré lors d'une interruption de grossesse; FQPN 2026). Toutes les méthodes hormonales du tableau sont inscrites à la Liste des "
          "médicaments de la RAMQ (au moins une version) : vérifier la Liste en vigueur et la couverture de l'assureur privé."),
]

# ---------------------------------------------------------------- lignes
# Cotation : "O", "OO", "X", "XX", éventuellement suivie de lettres de renvoi ("XX"), ou un renvoi seul ("c").
# Catégories des critères d'admissibilité médicale (CAM) : 4 -> XX; 3 -> X (−3 dans l'outil); 2 -> X (−1) lorsqu'elle traduit un
# risque propre à la situation, case vide lorsqu'elle ne reflète qu'une incertitude théorique; 1 -> case vide ou avantage.
# Une contre-indication de la monographie canadienne donne XX même si la catégorie est plus basse (p. ex. injection et antécédent de TEV).
GROUPES = []


def groupe(titre, lignes):
    GROUPES.append(dict(titre=titre, lignes=lignes))


def L(id, libelle, c, just, refs):
    c = {m: v for m, v in c.items() if v}
    inconnues = [m for m in c if m not in IDS]
    assert not inconnues, (id, inconnues)
    return dict(id=id, libelle=libelle, c=c, just=just, refs=refs)


def tous(ids, v, **autres):
    """Même cote pour un groupe de méthodes, plus d'autres cases."""
    return {**{k: v for k in ids}, **autres}


groupe("PRÉFÉRENCES DE LA PATIENTE", [
    L("longue", "oublie souvent ses comprimés ou préfère ne pas y penser chaque jour",
      tous(LDAR, "OO", dmpa="O", timbre="O", anneau="O", **{k: "X" for k in QUOT}),
      "L'efficacité des pilules dépend de leur prise : 9 % de grossesses la 1re année en usage courant, contre 0,3 % en usage parfait "
      "(Trussell 2011). Les méthodes de longue durée (DIU, implant) ne demandent rien après l'insertion : OO. Injection toutes les 12 "
      "semaines, anneau mensuel, timbre hebdomadaire : O. Pilules quotidiennes : X; noréthindrone : fenêtre de 3 heures seulement "
      "(monographie) : X (−3). Le consensus canadien et l'INSPQ recommandent de présenter d'abord les méthodes de longue durée, "
      "adolescentes et nullipares comprises.",
      ["trussell2011", "black2015a", "inspq2024", "mono_movisse"]),
    L("efficacite", "veut l'efficacité la plus élevée (grossesse à éviter absolument, p. ex. médicament tératogène)",
      tous(LDAR, "OO", dmpa="O", **{k: "X" for k in POP + CHC}),
      "Grossesses la 1re année en usage courant (Trussell 2011) : implant 0,05 %, DIU-LNG 0,2 %, DIU au cuivre 0,8 % : OO; injection 6 % : "
      "O; pilules, timbre et anneau 9 % : X; noréthindrone (fenêtre de 3 heures) : X (−3). Avec un médicament tératogène (isotrétinoïne, "
      "certains antiépileptiques), préférer une méthode de longue durée ou associer deux méthodes.",
      ["trussell2011", "black2015a", "inspq2024"]),
    L("sanshormone", "préfère une méthode sans hormone",
      tous(HORM, "X", cuivre="OO"),
      "Le DIU au cuivre est la seule méthode sans hormone du tableau (les méthodes barrières et naturelles ne sont pas cotées) : OO. "
      "DIU-LNG : action surtout locale, concentrations plasmatiques faibles (monographies) : X (−1). Autres méthodes hormonales : X.",
      ["black2016a", "mono_mirena", "mono_kyleena", "inspq2024"]),
    L("regles", "souhaite des règles moins fréquentes ou absentes",
      tous(COC, "O", lng52="OO", dmpa="OO", lng195="O", timbre="O", anneau="O", ngm="", cuivre="X", nore="X"),
      "Aménorrhée : injection 55 % à 12 mois et 68 % à 24 mois (monographie) : OO; DIU-LNG 52 mg : règles peu fréquentes chez 57 % et "
      "aménorrhée chez 16 % à la fin de la 1re année (monographie) : OO; DIU-LNG 19,5 mg : aménorrhée chez 12 % à 1 an : O. Pilules "
      "monophasiques, timbre et anneau en schéma prolongé ou continu : moins de jours de saignement, sans perte d'efficacité ni "
      "d'innocuité (Edelman 2014; INSPQ 2024) : O; le triphasique ne se prête pas au schéma continu (case vide). Implant : aménorrhée "
      "chez 1 femme sur 5, mais saignements imprévisibles (case vide). DIU au cuivre : règles plus abondantes et plus longues : X. "
      "Noréthindrone : saignements irréguliers fréquents : X (−1).",
      ["mono_depo", "mono_mirena", "mono_kyleena", "mono_nexplanon", "edelman2014", "inspq2024"]),
    L("irreg", "tolère mal les saignements irréguliers ou imprévisibles",
      tous(("lng30", "ngm", "dsg", "drsp30", "drsp20"), "O", timbre="O", anneau="O", implant="X c", dmpa="X", nore="X", drsp4="X",
           lng52="X", lng195="X"),
      "Implant : saignements imprévisibles, 1re cause de retrait (monographie) : X. Noréthindrone : saignements irréguliers fréquents : X. "
      "DIU-LNG (3 à 6 premiers mois), injection (premiers mois, puis aménorrhée) et drospirénone 4 mg (saignements non prévus qui "
      "diminuent avec le temps; monographies) : X (−1). Pilules combinées à 30 ou 35 µg d'EE, schéma 24/4, timbre et anneau : bon contrôle "
      "du cycle : O. Pilules à 20 µg d'EE (21/7) : plus de saignements intercurrents qu'au-delà de 20 µg (Gallo 2013; case vide). "
      "Estétrol : données de comparaison insuffisantes (case vide).",
      ["mono_nexplanon", "mono_depo", "mono_slynd", "mono_mirena", "mono_kyleena", "gallo2013", "black2017"]),
    L("retour", "souhaite une grossesse dans l'année suivant l'arrêt",
      dict(dmpa="X d"),
      "Injection : retour de la fertilité retardé, en moyenne 9 à 10 mois après la dernière injection, parfois davantage (monographie) : "
      "X (−3). Les autres méthodes permettent une grossesse dès le retrait ou l'arrêt (cases vides).",
      ["mono_depo", "black2016b"]),
    L("poids", "craint un gain de poids",
      dict(dmpa="X d"),
      "Injection : gain de poids moyen d'environ 2,5 kg la 1re année, plus marqué chez l'adolescente obèse (monographie; Lopez 2016) : X. "
      "Pilules combinées, timbre et anneau : aucun effet important sur le poids démontré (Gallo 2014); autres méthodes à progestatif seul : "
      "gain limité, peu différent de celui des non-utilisatrices (Lopez 2016) (cases vides).",
      ["mono_depo", "lopez2016", "gallo2014"]),
    L("pasdiu", "ne veut pas de dispositif intra-utérin (DIU)",
      tous(DIU, "X"),
      "Préférence de la patiente : les DIU reculent (−3) sans être écartés, pour rester visibles si les autres méthodes ne conviennent "
      "pas. L'implant s'insère sous la peau du bras, sans examen gynécologique (case vide).",
      ["inspq2024"]),
    L("ramq", "préfère une méthode couverte par la RAMQ",
      dict(cuivre="X h"),
      "Toutes les méthodes hormonales du tableau sont inscrites à la Liste des médicaments de la RAMQ (au moins une version; avis de "
      "l'INESSS pour Kyleena, Nexplanon, Depo-Provera, Slynd et Nextstellis). Le DIU au cuivre n'est pas remboursé (environ 70 à 200 $ "
      "pour 3 à 10 ans; gratuit s'il est inséré lors d'une interruption de grossesse; FQPN 2026) : X (−1). Vérifier la Liste en vigueur et "
      "la couverture de l'assureur privé.",
      ["fqpn2026", "inesss_kyleena", "inesss_nexplanon", "inesss_depo", "inesss_slynd", "inesss_nextstellis"]),
])

groupe("SYMPTÔMES ET BÉNÉFICES RECHERCHÉS", [
    L("menorragie", "règles abondantes ou anémie ferriprive",
      tous(COC, "O", lng52="OO b", lng195="O", dmpa="O", timbre="O", anneau="O", cuivre="X"),
      "DIU-LNG 52 mg : indication canadienne dans la ménorragie idiopathique (monographie), plus efficace que les autres traitements "
      "médicaux (Bofill Rodriguez 2020) : OO. DIU-LNG 19,5 mg, injection, pilules combinées, timbre et anneau : diminution du flux "
      "(consensus canadien; INSPQ 2024) : O. DIU au cuivre : saignements abondants ou prolongés et anémie ferriprive, catégorie 2 (U.S. "
      "MEC 2024), augmentation des pertes sanguines : X. Rechercher d'abord une cause (fibrome, coagulopathie, grossesse).",
      ["mono_mirena", "bofill2020", "black2017", "usmec2024", "inspq2024"]),
    L("dysmenorrhee", "dysménorrhée importante ou endométriose",
      tous(CHC, "O", lng52="O", lng195="O", implant="O", dmpa="O", cuivre="X"),
      "Les contraceptifs hormonaux (pilule combinée, de préférence en continu, DIU-LNG, implant, injection) sont un traitement de 1re "
      "intention de la dysménorrhée primaire avec les AINS (SOGC 2017) et soulagent la douleur de l'endométriose (consensus canadien; "
      "indication canadienne de l'injection dans l'endométriose, monographie) : O. DIU au cuivre : catégorie 2 en cas de dysménorrhée grave ou d'endométriose (U.S. MEC 2024), règles plus douloureuses : X (−1). "
      "Pilules à progestatif seul : données insuffisantes (cases vides).",
      ["burnett2017", "black2017", "black2016a", "black2016b", "usmec2024", "edelman2014", "mono_depo"]),
    L("acne", "acné ou hirsutisme",
      tous(("lng20", "ngm", "drsp30", "drsp20"), "OO", lng30="O", dsg="O", e4="O", timbre="O", anneau="O", lng52="X", lng195="X",
           implant="X", dmpa="X", nore="X"),
      "Toutes les pilules combinées diminuent les lésions d'acné, avec peu de différences entre les progestatifs (Arowojolu 2012); "
      "indication canadienne dans l'acné modérée : Alesse® (plus de 14 ans), Tri-Cira® (15 ans ou plus), Yasmin® (16 ans ou plus) et Yaz® "
      "(14 ans ou plus) (monographies) : OO. Autres pilules combinées, timbre et anneau (hausse de la SHBG) : O. Méthodes à progestatif "
      "seul : acné possible ou aggravée (monographies; moins de 10 % des utilisatrices de pilule à progestatif seul, INSPQ 2024) : X (−1). "
      "Drospirénone 4 mg : données insuffisantes (case vide).",
      ["arowojolu2012", "mono_alesse", "mono_tricira", "mono_yasmin", "mono_yaz", "mono_nexplanon", "mono_depo", "inspq2024"]),
    L("spm", "syndrome prémenstruel important ou trouble dysphorique prémenstruel",
      dict(drsp20="O"),
      "Drospirénone 3 mg et EE 20 µg en schéma 24/4 : amélioration des symptômes du trouble dysphorique prémenstruel par rapport au "
      "placebo, données de faible certitude, effet placebo important (Ma 2023) : O (sans indication canadienne pour ce trouble). Autres "
      "pilules, dont drospirénone et EE 30 µg en 21/7 : données insuffisantes (cases vides); le schéma continu, qui supprime la semaine "
      "sans hormone, peut aider (INSPQ 2024). Un ISRS reste le traitement de 1re intention du trouble dysphorique prémenstruel.",
      ["ma2023", "mono_yaz", "inspq2024"]),
])

groupe("ÂGE, POST-PARTUM ET ALLAITEMENT", [
    L("ado", "moins de 18 ans",
      dict(dmpa="X d", implant="c"),
      "Injection : catégorie 2 avant 18 ans (U.S. MEC 2024) et perte de densité minérale osseuse pendant l'acquisition du pic de masse "
      "osseuse (mise en garde encadrée; monographie) : X (−1). DIU : catégorie 2 avant 20 ans (risque d'expulsion un peu plus élevé), "
      "mais méthode de 1re intention chez l'adolescente selon le consensus canadien (cases vides). Implant : catégorie 1, mais indication "
      "canadienne à partir de 18 ans (monographie; renvoi c). Pilules, timbre et anneau : catégorie 1.",
      ["usmec2024", "mono_depo", "mono_nexplanon", "black2016a"]),
    L("plus40", "40 ans ou plus",
      tous(CHC, "X", dmpa="X"),
      "Contraceptifs hormonaux combinés : catégorie 2 à partir de 40 ans, le risque cardiovasculaire augmentant avec l'âge : X (−1). "
      "Injection : catégorie 2 après 45 ans (densité osseuse) : X (−1). Une contraception reste nécessaire jusqu'à la ménopause; les "
      "autres facteurs de risque (tabac, HTA, migraine) pèsent plus lourd à cet âge (U.S. MEC 2024; INSPQ 2024).",
      ["usmec2024", "inspq2024"]),
    L("pp", "a accouché il y a moins de 6 semaines",
      tous(CHC, "XX", **{k: "X" for k in DIU}, dmpa="X"),
      "Contraceptifs combinés : catégorie 4 avant 21 jours (risque de TEV du post-partum), catégorie 3 de 21 à 42 jours en présence d'un "
      "autre facteur de risque de TEV ou de l'allaitement, catégorie 2 sinon : XX (précision dans l'outil). DIU : catégorie 2 de 10 "
      "minutes à 4 semaines après l'accouchement (insertion immédiate après la délivrance ou à partir de 4 semaines) : X (−1). "
      "Injection : catégorie 2 avant 21 jours : X (−1). Implant et pilules à progestatif seul : utilisables immédiatement (cases vides).",
      ["usmec2024", "inspq2024"]),
    L("allaite", "allaite",
      tous(CHC, "X"),
      "Après 6 semaines, contraceptifs combinés : catégorie 2 (les œstrogènes pourraient réduire la production de lait) : X (−1); avant 6 "
      "semaines, voir la ligne précédente. Méthodes à progestatif seul et DIU : sans effet sur l'allaitement (catégorie 1 à partir de 30 "
      "jours; cases vides) (U.S. MEC 2024; INSPQ 2024).",
      ["usmec2024", "inspq2024"]),
])

groupe("RISQUE CARDIOVASCULAIRE ET DE THROMBOSE", [
    L("tabac", "fume",
      tous(CHC, "XX", dmpa="XX d"),
      "Contraceptifs combinés : catégorie 4 à 35 ans ou plus avec 15 cigarettes ou plus par jour, 3 sous 15 cigarettes par jour, 2 avant 35 "
      "ans (risque d'infarctus et d'AVC; U.S. MEC 2024; INSPQ 2024) : XX (précision dans l'outil). Les monographies de Tri-Cira®, "
      "Marvelon®, Yasmin®, Yaz®, Evra®, NuvaRing® et Haloette® contre-indiquent le tabac après 35 ans quelle que soit la consommation; "
      "celles d'Alesse®, de Min-Ovral® et de Nextstellis® en font une mise en garde. Injection : catégorie 1, mais contre-indiquée par la "
      "monographie canadienne chez la fumeuse de plus de 35 ans qui fume plus de 15 cigarettes par jour : XX. DIU, implant et pilules à "
      "progestatif seul : catégorie 1 (cases vides). Proposer l'abandon du tabac.",
      ["usmec2024", "inspq2024", "mono_depo", "mono_yasmin", "mono_marvelon", "mono_alesse"]),
    L("imc30", "IMC ≥ 30 ou poids ≥ 90 kg",
      tous(CHC, "X", timbre="X f", implant="c"),
      "Contraceptifs combinés : catégorie 2 (risque de TEV accru par l'obésité) : X; −1 avec le lévonorgestrel ou le norgestimate, −2 avec "
      "les autres progestatifs, dont le risque relatif de TEV est plus élevé (de Bastos 2014; monographies). Timbre : efficacité moindre "
      "à partir de 90 kg (monographie) : X (−3). Implant : catégorie 1; la monographie évoque une efficacité possiblement moindre avec le "
      "temps chez la femme en surpoids (renvoi c). DIU et injection : catégorie 1 chez l'adulte (cases vides).",
      ["usmec2024", "mono_evra", "mono_nexplanon", "debastos2014", "mono_yaz"]),
    L("hta", "hypertension artérielle",
      tous(CHC, "XX", dmpa="XX d", lng52="X", lng195="X", implant="X", nore="X", drsp4="X"),
      "HTA ≥ 160/100 mm Hg ou atteinte vasculaire : contraceptifs combinés, catégorie 4 et contre-indication des monographies : XX; "
      "injection, catégorie 3 et contre-indication de la monographie canadienne (HTA grave) : XX; DIU-LNG, implant et pilules à "
      "progestatif seul, catégorie 2 : X (−1). HTA contrôlée ou de 140-159/90-99 : contraceptifs combinés, catégorie 3; injection, "
      "catégorie 2; autres, catégorie 1 (précision dans l'outil). DIU au cuivre : catégorie 1 (U.S. MEC 2024).",
      ["usmec2024", "inspq2024", "mono_depo", "mono_yasmin"]),
    L("cv", "cardiopathie ischémique, AVC ou plusieurs facteurs de risque cardiovasculaire",
      tous(CHC, "XX", dmpa="XX d", implant="XX c", lng52="X", lng195="X", nore="X", drsp4="X"),
      "Cardiopathie ischémique ou AVC : contraceptifs combinés, catégorie 4 : XX; injection, catégorie 3 et contre-indication de la "
      "monographie (infarctus, coronaropathie, maladie vasculaire cérébrale, facteurs de risque multiples ou graves) : XX; implant, "
      "catégorie 2, mais contre-indiqué par la monographie en cas d'antécédent de thrombose : XX; DIU-LNG et pilules à progestatif seul, "
      "catégorie 2 au début (3 si l'événement survient pendant l'utilisation) : X (−1). Plusieurs facteurs de risque (âge, tabac, diabète, "
      "HTA, dyslipidémie) sans maladie établie : contraceptifs combinés, catégorie 3 ou 4, contre-indiqués par la plupart des monographies "
      "(facteurs de risque multiples ou graves); implant, catégorie 2 (précision dans l'outil). DIU au cuivre : catégorie 1 (U.S. MEC 2024).",
      ["usmec2024", "inspq2024", "mono_depo", "mono_nexplanon", "mono_yasmin"]),
    L("tev", "antécédent de thromboembolie veineuse (TVP, embolie pulmonaire)",
      tous(CHC, "XX", dmpa="XX d", implant="XX c", lng52="X", lng195="X", nore="X", drsp4="X"),
      "Contraceptifs combinés : catégorie 4 si le risque de récidive est élevé, 3 s'il est faible (U.S. MEC 2024), et contre-indication "
      "de toutes les monographies canadiennes (antécédent de TEV) : XX. Injection (catégorie 2 ou 3) et implant (catégorie 2) : "
      "contre-indiqués par leur monographie canadienne en cas d'antécédent de thrombose : XX. DIU-LNG et pilules à progestatif seul : "
      "catégorie 2 : X (−1). DIU au cuivre : catégorie 1.",
      ["usmec2024", "inspq2024", "mono_depo", "mono_nexplanon", "mono_alesse"]),
    L("tevfam", "antécédent familial de TEV (parent du 1er degré)",
      tous(CHC, "X"),
      "Contraceptifs combinés : catégorie 2 (U.S. MEC 2024); l'antécédent familial n'est pas une contre-indication, mais justifie un "
      "counseling éclairé (INSPQ 2024) : X; −1 avec le lévonorgestrel ou le norgestimate, −2 avec le désogestrel, la drospirénone, le timbre "
      "et l'anneau (risque relatif de TEV plus élevé selon de Bastos 2014 et les monographies; données plus rassurantes pour la "
      "drospirénone selon l'INSPQ 2024). Le dépistage systématique d'une thrombophilie n'est pas recommandé.",
      ["usmec2024", "inspq2024", "debastos2014", "mono_yaz", "mono_marvelon"]),
    L("thrombophilie", "thrombophilie connue ou lupus avec anticorps antiphospholipides",
      tous(CHC, "XX", dmpa="XX d", lng52="X", lng195="X", implant="X", nore="X", drsp4="X"),
      "Mutation thrombogène (facteur V Leiden, mutation de la prothrombine, déficit en protéine S, en protéine C ou en antithrombine), "
      "syndrome des antiphospholipides ou lupus avec anticorps antiphospholipides positifs ou inconnus : contraceptifs combinés, catégorie "
      "4 : XX; injection, catégorie 3 et contre-indication de la monographie canadienne : XX; DIU-LNG, implant et pilules à progestatif "
      "seul, catégorie 2 : X (−1); DIU au cuivre, catégorie 1 (U.S. MEC 2024).",
      ["usmec2024", "inspq2024", "mono_depo"]),
    L("chirurgie", "chirurgie majeure avec immobilisation prolongée prévue",
      tous(CHC, "XX", dmpa="X"),
      "Contraceptifs combinés : catégorie 4 (cesser au moins 4 semaines avant une chirurgie avec immobilisation prolongée) : XX. "
      "Injection : catégorie 2 : X (−1). Autres méthodes : catégorie 1 (U.S. MEC 2024).",
      ["usmec2024", "inspq2024"]),
    L("migraine", "migraine",
      tous(CHC, "XX", dmpa="XX d"),
      "Migraine avec aura : contraceptifs combinés, catégorie 4 (risque d'AVC ischémique) : XX; injection, catégorie 1, mais "
      "contre-indiquée par la monographie canadienne (migraine avec aura focale, actuelle ou antérieure) : XX. Migraine sans aura, "
      "migraine menstruelle comprise : contraceptifs combinés, catégorie 2 (précision dans l'outil); un schéma continu peut réduire la "
      "migraine liée à la semaine sans hormone (INSPQ 2024, annexe sur les céphalées). DIU, implant et pilules à progestatif seul : "
      "catégorie 1 (U.S. MEC 2024).",
      ["usmec2024", "inspq2024", "mono_depo"]),
    L("valvulo", "valvulopathie compliquée (HTAP, risque de fibrillation auriculaire, endocardite)",
      tous(CHC, "XX", dmpa="X"),
      "Contraceptifs combinés : catégorie 4 (risque thromboembolique) : XX. Injection : catégorie 2 : X (−1). DIU, implant et pilules à "
      "progestatif seul : catégorie 1 (U.S. MEC 2024).",
      ["usmec2024"]),
])

groupe("AUTRES ANTÉCÉDENTS", [
    L("sein", "cancer du sein actuel ou au cours des 5 dernières années",
      tous(HORM, "XX"),
      "Cancer du sein actuel : toutes les méthodes hormonales, catégorie 4 (contre-indiquées selon les monographies) : XX. Sans récidive "
      "depuis plus de 5 ans : catégorie 3 (précision dans l'outil), mais l'implant reste contre-indiqué par sa monographie (antécédent "
      "personnel de cancer du sein). DIU au cuivre : catégorie 1, méthode de choix (U.S. MEC 2024).",
      ["usmec2024", "mono_mirena", "mono_nexplanon", "mono_depo"]),
    L("uterus", "cavité utérine déformée (fibrome sous-muqueux, malformation)",
      tous(DIU, "XX"),
      "Anomalie congénitale ou acquise qui déforme la cavité utérine de façon incompatible avec l'insertion : DIU, catégorie 4 et "
      "contre-indication des monographies : XX. Autres méthodes : catégorie 1 (U.S. MEC 2024).",
      ["usmec2024", "mono_mirena", "mono_kyleena"]),
    L("its", "ITS ou infection pelvienne en cours (chlamydia, gonorrhée, cervicite purulente)",
      tous(DIU, "XX"),
      "Cervicite purulente, infection à chlamydia ou à gonocoque, ou infection pelvienne en cours : ne pas insérer de DIU (catégorie 4 à "
      "l'insertion; un DIU déjà en place peut rester pendant le traitement, catégorie 2) : XX. Traiter, puis insérer. Les autres méthodes "
      "ne protègent pas des ITS : condom recommandé (U.S. MEC 2024; INSPQ 2024).",
      ["usmec2024", "inspq2024", "mono_mirena"]),
    L("diabete", "diabète avec atteinte vasculaire (rein, rétine, nerfs) ou depuis plus de 20 ans",
      tous(CHC, "XX", dmpa="XX d", lng52="X", lng195="X", implant="X", nore="X", drsp4="X"),
      "Contraceptifs combinés : catégorie 3 ou 4 selon la gravité, et contre-indication des monographies (diabète avec atteinte "
      "vasculaire) : XX. Injection : catégorie 3 et contre-indication de la monographie canadienne : XX. DIU-LNG, implant et pilules à "
      "progestatif seul : catégorie 2 : X (−1). DIU au cuivre : catégorie 1. Diabète sans atteinte vasculaire : catégorie 2 pour toutes "
      "les méthodes hormonales (U.S. MEC 2024).",
      ["usmec2024", "mono_depo", "mono_alesse"]),
    L("foie", "maladie hépatique active ou tumeur du foie (cirrhose décompensée, adénome, cancer)",
      tous(HORM, "XX"),
      "Toutes les monographies canadiennes des méthodes hormonales du tableau contre-indiquent une maladie hépatique active ou une tumeur "
      "du foie, bénigne ou maligne : XX. Les critères américains sont plus nuancés (cirrhose décompensée ou adénome : DIU-LNG, implant et "
      "pilules à progestatif seul, catégorie 2; injection, catégorie 3; contraceptifs combinés, catégorie 4). DIU au cuivre : catégorie 1, "
      "méthode de choix (U.S. MEC 2024).",
      ["usmec2024", "mono_mirena", "mono_kyleena", "mono_nexplanon", "mono_depo", "mono_movisse", "mono_slynd", "mono_alesse"]),
    L("rein", "insuffisance rénale chronique (modérée à grave, syndrome néphrotique ou dialyse)",
      tous(CHC, "XX", drsp4="XX e", dmpa="X", lng52="X", lng195="X", implant="X", nore="X"),
      "Syndrome néphrotique ou dialyse : contraceptifs combinés, catégorie 4 : XX; injection, catégorie 3 : X (−3); DIU-LNG, implant et "
      "pilules à progestatif seul, catégorie 2 : X (−1); pilule à la drospirénone en présence d'hyperkaliémie, catégorie 4 (U.S. MEC "
      "2024). Drospirénone (Slynd®, Yasmin®, Yaz®, Nextstellis®) : contre-indiquée en insuffisance rénale (risque d'hyperkaliémie; "
      "monographies) : XX.",
      ["usmec2024", "mono_slynd", "mono_yaz", "mono_yasmin", "mono_nextstellis"]),
    L("drepano", "drépanocytose",
      tous(CHC, "XX", dmpa="X", cuivre="X"),
      "Contraceptifs combinés : catégorie 4 (risque de TEV de 3,5 à 100 fois plus élevé; INSPQ 2024; U.S. MEC 2024) : XX. Injection : "
      "catégorie 2 ou 3 selon la gravité et le risque de thrombose : X (−1). DIU au cuivre : catégorie 2 (règles plus abondantes, anémie) : "
      "X (−1). DIU-LNG, implant et pilules à progestatif seul : catégorie 1.",
      ["usmec2024", "inspq2024"]),
    L("bariatrique", "chirurgie bariatrique malabsorptive (p. ex. dérivation gastrique Roux-en-Y)",
      tous(QUOT, "X"),
      "Absorption réduite : pilules à progestatif seul et pilules combinées, catégorie 3 : X (−3). Timbre, anneau, injection, implant et "
      "DIU : catégorie 1 (cases vides). Les interventions restrictives (gastrectomie longitudinale, anneau gastrique) sont de catégorie 1 "
      "(U.S. MEC 2024).",
      ["usmec2024"]),
    L("cholestase", "antécédent d'ictère cholestatique ou de pancréatite liée à une hypertriglycéridémie",
      tous(CHC, "XX", **{k: "X" for k in PROG}),
      "Contraceptifs combinés : cholestase antérieure liée à un contraceptif oral, catégorie 3; pancréatite liée à une hypertriglycéridémie, "
      "catégorie 3 (INSPQ 2024); contre-indications des monographies canadiennes (ictère cholestatique ou de grossesse antérieur; "
      "pancréatite associée à une hypertriglycéridémie grave) : XX. Méthodes à progestatif seul : catégorie 2 après une cholestase liée à "
      "un contraceptif oral : X (−1). DIU au cuivre : catégorie 1 (U.S. MEC 2024). Lithiase biliaire symptomatique non opérée : "
      "contraceptifs combinés, catégorie 3.",
      ["usmec2024", "inspq2024", "mono_alesse", "mono_yasmin"]),
])

groupe("INTERACTIONS MÉDICAMENTEUSES", [
    L("inducteur", "prend un inducteur enzymatique (carbamazépine, phénytoïne, topiramate, rifampicine…)",
      tous(CHC + POP, "X", implant="X c", cuivre="O", lng52="O", lng195="O", dmpa="O"),
      "Anticonvulsivants inducteurs (phénytoïne, carbamazépine, barbituriques, primidone, topiramate, oxcarbazépine) et rifampicine ou "
      "rifabutine : contraceptifs combinés et pilules à progestatif seul, catégorie 3 (efficacité réduite) : X (−3); implant, catégorie 2 : "
      "X (−1); DIU et injection, catégorie 1, à préférer : O. Millepertuis : catégorie 2 pour l'implant, les pilules et les contraceptifs "
      "combinés (précision dans l'outil) (U.S. MEC 2024; INSPQ 2024).",
      ["usmec2024", "inspq2024", "mono_nexplanon"]),
    L("lamotrigine", "prend de la lamotrigine",
      tous(CHC, "X"),
      "Contraceptifs combinés : catégorie 3; les œstrogènes abaissent les concentrations de lamotrigine (risque de crise convulsive) et "
      "la semaine sans hormone les fait remonter : X (−3). Méthodes à progestatif seul et DIU : catégorie 1 (U.S. MEC 2024).",
      ["usmec2024"]),
    L("potassium", "prend un médicament qui élève la kaliémie (IECA, ARA, spironolactone, AINS au long cours)",
      tous(DRSP, "X e"),
      "Drospirénone : effet antiminéralocorticoïde; mesurer la kaliémie pendant le 1er cycle chez la femme qui prend un médicament qui "
      "élève la kaliémie (monographies) : X (−1).",
      ["mono_slynd", "mono_yaz", "mono_yasmin", "mono_nextstellis"]),
])

# Renvoi affiché à la fin du libellé d'une ligne.
RENVOI_LIBELLE = {"ramq": "h"}

# Lignes de l'outil /contraception/choix/ seulement : absentes du tableau et du guide PDF, qui sont signés (à y ajouter avec l'accord du signataire).
# Titre du groupe, ligne avant laquelle s'insérer, ligne. choix.py les insère.
# Fiches de l'outil seulement (le tableau et le guide imprimés ne changent pas) : texte ajouté à la fin du champ.
FICHES_OUTIL = {"anneau": {
    "formes": ". Aussi offert depuis mars 2026 : anneau à la ségestérone et à l'éthinylestradiol (Ringza®), le même anneau pendant 13 cycles, "
              "soit 1 an (monographie de Ringza)",
    "duree": ". Ringza® : 3 semaines en place, 1 semaine de retrait; le laver à l'eau tiède et au savon doux non parfumé",
    "oubli": ". Ringza® : méthode d'appoint pendant 7 jours s'il est retiré plus de 2 heures au total durant les 3 semaines",
    "ci": ". Ringza® : contre-indications des contraceptifs combinés; peu étudié si l'IMC dépasse 29, et non approuvé avant 18 ans. Éviter les "
          "lubrifiants à base d'huile ou de silicone",
    "ramq": ". Ringza® : l'INESSS a recommandé le refus en avril 2026, décision suspendue"}}
OUTIL_SEULEMENT = [("INTERACTIONS MÉDICAMENTEUSES", "potassium", L("tirzepatide", "prend du tirzépatide (Mounjaro, Zepbound) ou de l'orforglipron (Foundayo), ou va en débuter un",
      tous(QUOT, "X"),
      "Contraceptifs oraux : une dose de tirzépatide a réduit la concentration maximale du contraceptif de 55 à 66 %. La monographie "
      "canadienne demande de passer à une méthode non orale, ou d'ajouter une méthode barrière pendant 4 semaines après le début et "
      "après chaque hausse de dose : X (−1). Orforglipron : même consigne, pendant 30 jours (monographie de Foundayo). Méthodes non "
      "orales : non visées (cases vides).",
      ["mono_mounjaro", "mono_foundayo"])),
    ("AUTRES ANTÉCÉDENTS", "foie", L("meningiome", "antécédent de méningiome",
      tous(("implant", "dsg", "anneau", "dmpa"), "X"),
      "Implant à l'étonogestrel, anneau à l'étonogestrel et pilules au désogestrel : l'Agence européenne des médicaments les "
      "contre-indique depuis juillet 2026 en cas de méningiome actuel ou antérieur (rapport de cotes de 1,3 après un an d'usage du "
      "désogestrel seul, soit environ 1 cas de plus pour 67 300 femmes; 2,1 après 7 ans). La monographie canadienne de Nexplanon "
      "(juillet 2026) n'en parle pas encore : X (−1). Injection : prudence en cas d'antécédent (monographie canadienne) : X (−1). "
      "Si un méningiome est diagnostiqué, cesser ces méthodes.",
      ["ema_meningiome2026", "mono_nexplanon", "mono_depo"]))]

LIGNES = [l for g in GROUPES for l in g["lignes"]]
assert len({l["id"] for l in LIGNES}) == len(LIGNES)
