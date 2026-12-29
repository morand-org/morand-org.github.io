# -*- coding: utf-8 -*-
"""Données de l'outil « Suivi de grossesse » : une checklist par âge gestationnel pour les résidents en médecine familiale.

Source unique des pages /grossesse/ (index.html et donnees.js, produits par page.py), du guide PDF (guide.py) et de l'export
pour vérification (verification.py). Chaque élément cite ses sources (clés de SOURCES).

Principes
- Sources québécoises d'abord : protocole et ordonnances collectives de suivi de grossesse à faible risque du CISSS des
  Laurentides (révisés en 2026), fiches Périnatalité du Guide des bonnes pratiques en prévention clinique (MSSS), Programme
  québécois de dépistage prénatal, PIQ et Québec.ca. Puis la SOGC, Diabète Canada, le GÉCSSP et Santé Canada.
- Âges gestationnels en semaines; 13 6/7 sem s'écrit S(13, 6). Les bornes sont incluses.
- Conditions (« si ») : {"un": [...], "tous": [...], "aucun": [...]} sur les cases du profil et les indicateurs dérivés
  (DERIVES), calculés dans grossesse/grossesse.js.
"""

ANNEE = 2026
MAJ = "décembre 2026"


def S(sem, j=0):
    """Âge gestationnel en semaines décimales (13 6/7 sem = S(13, 6))."""
    return round(sem + j / 7, 4)


GBPPC_PERI = "https://www.msss.gouv.qc.ca/aide-decision-app/conclusion.php?situation=pc-adulte&oa=perinatalite"
LAUR = "https://www.santelaurentides.gouv.qc.ca/fileadmin/internet/cisss_laurentides/"

# clé : (libellé court, référence complète, URL)
SOURCES = {
    "pm107": ("CISSS des Laurentides, PM-CISSS-107 (2026)",
              "CISSS des Laurentides. Suivi conjoint de la grossesse à faible risque. Protocole médical PM-CISSS-107, révisé le "
              "16 mars 2026.",
              LAUR + "A_propos_de_nous/Documentation/Ordonnances_et_protocoles/CISSS_des_Laurentides/"
              "pm-cisss-107_suivi_conjoint_de_grossesse____faible_risque__2026-03-16_.pdf"),
    "oc155": ("CISSS des Laurentides, OC-CISSS-155 (2026)",
              "CISSS des Laurentides. Initier des mesures diagnostiques lors du 1er trimestre de grossesse à faible risque. "
              "Ordonnance collective OC-CISSS-155, révisée le 16 mars 2026 (addenda mai 2026).",
              LAUR + "A_propos_de_nous/Documentation/Ordonnances_et_protocoles/CISSS_des_Laurentides/"
              "oc-cisss-155_mesures_diagnostiques-_suivi_de_grossesse_1er_trimestre____faible_risque.pdf"),
    "oc154": ("CISSS des Laurentides, OC-CISSS-154 (2026)",
              "CISSS des Laurentides. Initier des mesures diagnostiques lors du 2e trimestre de grossesse à faible risque. "
              "Ordonnance collective OC-CISSS-154, révisée le 16 mars 2026.",
              LAUR + "A_propos_de_nous/Documentation/Ordonnances_et_protocoles/CISSS_des_Laurentides/"
              "oc-cisss-154_mesures_diagnostiques-_suivi_de_grossesse_2e_trimestre____faible_risque.pdf"),
    "oc160": ("CISSS des Laurentides, OC-CISSS-160",
              "CISSS des Laurentides. Initier des mesures diagnostiques pour une usagère présentant un saignement vaginal du "
              "premier trimestre (grossesse de moins de 14 semaines). Ordonnance collective OC-CISSS-160 (révision prévue en 2029).",
              LAUR + "Espace_medecins/Accueil_clinique/OC-CISSS-160_Saignement_1er_trimestre_VF.pdf"),
    "gbppc_itss": ("MSSS, GBPPC : ITSS durant la grossesse",
                   "Ministère de la Santé et des Services sociaux. Guide des bonnes pratiques en prévention clinique, "
                   "Périnatalité : Infections transmissibles sexuellement et par le sang (ITSS) durant la grossesse.", GBPPC_PERI),
    "gbppc_af": ("MSSS, GBPPC : acide folique et multivitamines",
                 "Ministère de la Santé et des Services sociaux. Guide des bonnes pratiques en prévention clinique, "
                 "Périnatalité : Acide folique et multivitamines en périnatalité.", GBPPC_PERI),
    "gbppc_ob": ("MSSS, GBPPC : obésité en périnatalité",
                 "Ministère de la Santé et des Services sociaux. Guide des bonnes pratiques en prévention clinique, "
                 "Périnatalité : Obésité en périnatalité.", GBPPC_PERI),
    "inesss_tab": ("INESSS, cessation tabagique (oct. 2026)",
                   "INESSS. Interventions de cessation tabagique (y compris le vapotage), outil clinique. 2 décembre 2025, révisé le "
                   "28 octobre 2026.",
                   "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Medicaments/Outil_Cessation_tabagique_INESSS.pdf"),
    "gbppc_tab": ("MSSS, GBPPC : tabagisme et vapotage",
                  "Ministère de la Santé et des Services sociaux. Guide des bonnes pratiques en prévention clinique, "
                  "Périnatalité : Tabagisme et vapotage en périnatalité.", GBPPC_PERI),
    "gbppc_imm": ("MSSS, GBPPC : immunisation en périnatalité",
                  "Ministère de la Santé et des Services sociaux. Guide des bonnes pratiques en prévention clinique, "
                  "Périnatalité : Immunisation en périnatalité (renvoie au PIQ).", GBPPC_PERI),
    "pqdp": ("Québec.ca, Programme québécois de dépistage prénatal",
             "Gouvernement du Québec. Programme québécois de dépistage prénatal (trisomies 21, 18 et 13) : déroulement, "
             "test biochimique, clarté nucale et TGPNI.",
             "https://www.quebec.ca/sante/conseils-et-prevention/depistage-et-offre-de-tests-de-porteur/"
             "programme-quebecois-de-depistage-prenatal"),
    "vacc_gross": ("Québec.ca, Vaccination pendant la grossesse",
                   "Gouvernement du Québec. Vaccination pendant la grossesse : coqueluche (26 à 32 sem), grippe, COVID-19. "
                   "Mise à jour du 13 septembre 2024.",
                   "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/grossesse"),
    "vrs": ("Québec.ca, VRS : adultes et bébés",
            "Gouvernement du Québec. Immunisation contre les infections par le VRS : vaccin payant pour les personnes enceintes "
            "de 32 à 36 semaines; nirsevimab gratuit pour les bébés admissibles (campagne 2026-2027).",
            "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/immunisation-contre-infections-virus-respiratoire-"
            "syncytial-vrs/adultes"),
    "piq": ("MSSS, Protocole d'immunisation du Québec",
            "Ministère de la Santé et des Services sociaux. Protocole d'immunisation du Québec (PIQ), conduites en lien avec la "
            "grossesse et l'allaitement.",
            "https://www.msss.gouv.qc.ca/professionnels/vaccination/protocole-d-immunisation-du-quebec-piq/"),
    "varig": ("ASPC, recommandations sur les VarIg",
              "Agence de la santé publique du Canada (CCNI). Mise à jour des recommandations relatives à l'utilisation des "
              "immunoglobulines antivaricelleuses (VarIg) pour la prévention de la varicelle chez les patients à risque.",
              "https://www.canada.ca/fr/sante-publique/services/publications/vie-saine/mise-jour-recommandations-relatives-"
              "utilisation-immunoglobulines-antivaricelleuses-varig-pour-prevention-varicelle-chez-patients-risque.html"),
    "inspq_syph": ("INSPQ, dépistage de la syphilis en grossesse (2024)",
                   "Institut national de santé publique du Québec. Pertinence de l'ajout d'un dépistage systématique de la syphilis "
                   "en cours de grossesse. Recommandations intérimaires, 2024.",
                   "https://www.inspq.qc.ca/publications/3469"),
    "dc2018": ("Diabète Canada 2018, ch. 36",
               "Diabète Canada. Lignes directrices de pratique clinique 2018, chapitre 36 : Diabète et grossesse. "
               "Can J Diabetes 2018;42(Suppl 1):S255-S282.",
               "https://www.diabetes.ca/health-care-providers/clinical-practice-guidelines/chapter-36"),
    "sogc426": ("SOGC no 426 (2022), HTA de la grossesse",
                "Magee LA et al. Guideline No. 426: Hypertensive Disorders of Pregnancy: Diagnosis, Prediction, Prevention, and "
                "Management. J Obstet Gynaecol Can 2022;44(5):547-571.",
                "https://doi.org/10.1016/j.jogc.2022.03.002"),
    "hc2020": ("Hypertension Canada (2020)",
               "Rabi DM, McBrien KA, Sapir-Pichhadze R, et al. Hypertension Canada's 2020 Comprehensive Guidelines for the Prevention, "
               "Diagnosis, Risk Assessment, and Treatment of Hypertension in Adults and Children. Can J Cardiol 2020;36(5):596-624 "
               "(grossesse : p. 619-621).",
               "https://doi.org/10.1016/j.cjca.2020.02.086"),
    "tfp349": ("CMFC, Outils pour la pratique no 349 (2023)",
               "Collège des médecins de famille du Canada. Outils pour la pratique no 349 : Un comprimé d'AAS par jour quand la "
               "grossesse est en cours? 2 octobre 2023.",
               "https://cfpclearn.ca/wp-content/uploads/2023/09/TFP-349-ASA-Pregnancy_FRE-FV_modified-PDF-for-CFPCLearn.pdf"),
    "sogc469": ("SOGC no 469 (2026), carence en fer et anémie",
                "Chen I et al. No. 469 Iron Deficiency and Iron Deficiency Anemia in Obstetrics and Gynaecology. "
                "J Obstet Gynaecol Can 2026;48(8):103428.",
                "https://gemoq.ca/wp-content/uploads/2026/07/Anemie-chez-la-femme-SOGC-2026.pdf"),
    "sogc467": ("SOGC no 467 (2026), progestérone et prématurité",
                "Jain V et al. Technical Update No. 467: Progesterone for Previous Spontaneous Preterm Birth. "
                "J Obstet Gynaecol Can 2026;48(5):103272.",
                "https://doi.org/10.1016/j.jogc.2026.103272"),
    "sogc448": ("SOGC no 448 (2024), allo-immunisation Rh D",
                "Guideline No. 448: Prevention of Rh D Alloimmunization. J Obstet Gynaecol Can, avril 2024 (remplace le no 133).",
                "https://delphi.sogc.org/wp-content/uploads/2025/02/gui448CPG2404E.pdf"),
    "sogc298": ("SOGC no 298 (2013), streptocoque du groupe B",
                "Money D, Allen VM. The Prevention of Early-Onset Neonatal Group B Streptococcal Disease. SOGC Clinical Practice "
                "Guideline No. 298. J Obstet Gynaecol Can 2013;35(10):939-948.",
                "https://pubmed.ncbi.nlm.nih.gov/24165063/"),
    "sogc452": ("SOGC no 452 (2024), cholestase gravidique",
                "Guideline No. 452: Diagnosis and Management of Intrahepatic Cholestasis of Pregnancy. J Obstet Gynaecol Can "
                "2024;46(8):102618.",
                "https://doi.org/10.1016/j.jogc.2024.102618"),
    "sogc442": ("SOGC (2023), restriction de croissance fœtale",
                "Kingdom J et al. Guideline No. 442: Fetal Growth Restriction: Screening, Diagnosis, and Management in Singleton "
                "Pregnancies. J Obstet Gynaecol Can 2023;45(10):102154.",
                "https://doi.org/10.1016/j.jogc.2023.05.022"),
    "sogc432": ("SOGC no 432a (2023), induction du travail",
                "Guideline No. 432a: Cervical Ripening and Induction of Labour – General Information. J Obstet Gynaecol Can 2023;45(1):35-44.",
                "https://doi.org/10.1016/j.jogc.2022.11.005"),
    "aspc_ch3": ("ASPC, Soins à la mère et au nouveau-né, ch. 3 (2019)",
                 "Agence de la santé publique du Canada. Les soins à la mère et au nouveau-né dans une perspective familiale : lignes "
                 "directrices nationales. Chapitre 3 : Les soins pendant la grossesse. 2019 (p. 3-60 et 3-65).",
                 "https://publications.gc.ca/collections/collection_2020/aspc-phac/HP15-30-3-2019-fra.pdf"),
    "sogc384": ("SOGC no 384 (2019), présentation du siège",
                "Kotaska A, Menticoglou S. Guideline No. 384: Management of Breech Presentation at Term. J Obstet Gynaecol Can "
                "2019;41(8):1193-1205.",
                "https://doi.org/10.1016/j.jogc.2018.12.018"),
    "sogc382": ("SOGC no 382 (2019), essai de travail après césarienne",
                "Dy J et al. Guideline No. 382: Trial of Labour After Caesarean. J Obstet Gynaecol Can 2019;41(7):992-1011.",
                "https://doi.org/10.1016/j.jogc.2018.11.008"),
    "sogc339": ("SOGC no 339 (2016), nausées et vomissements",
                "Campbell K et al. The Management of Nausea and Vomiting of Pregnancy. SOGC Clinical Practice Guideline No. 339. "
                "J Obstet Gynaecol Can 2016;38(12):1127-1137.",
                "https://doi.org/10.1016/j.jogc.2016.08.009"),
    "sogc320": ("SOGC no 320 (2015), vulvovaginite",
                "van Schalkwyk J, Yudin MH. Vulvovaginitis: Screening for and Management of Trichomoniasis, Vulvovaginal "
                "Candidiasis, and Bacterial Vaginosis. SOGC Clinical Practice Guideline No. 320. J Obstet Gynaecol Can "
                "2015;37(3):266-274.",
                "https://doi.org/10.1016/S1701-2163(15)30316-9"),
    "hc_ains": ("Santé Canada (2021), AINS dès 20 sem",
                "Santé Canada. Mise à jour de l'étiquetage sur la prise d'anti-inflammatoires non stéroïdiens (AINS) à partir de "
                "la 20e semaine de grossesse et les risques de lésions rénales pour le fœtus. Avis RA-75763, 8 juin 2021.",
                "https://recalls-rappels.canada.ca/fr/avis-rappel/mise-jour-etiquetage-sur-prise-anti-inflammatoires-non-"
                "steroidiens-ains-partir-20e"),
    "gecssp_dep": ("GÉCSSP (2022), dépression périnatale",
                   "Groupe d'étude canadien sur les soins de santé préventifs. Dépistage de la dépression pendant la grossesse et "
                   "la période postnatale. CMAJ 2022;194(28):E981-E989. Résumé à l'intention des cliniciens.",
                   "https://canadiantaskforce.ca/wp-content/uploads/2022/07/PPP-Dep_Clinician-Summary_FR_v2_FINAL-1.pdf"),
    "ata2026": ("ATA 2026, thyroïde et grossesse",
                "Korevaar TIM et al. American Thyroid Association 2026 Guidelines for Thyroid Disease in Preconception, Pregnancy, and "
                "Postpartum. Thyroid 2026;36(5):481-544. Résumé de l'ATA, novembre 2026.",
                "https://www.thyroid.org/patient-thyroid-information/ct-for-patients/november-2026/vol-19-issue-11-p-3-4/"),
    "pabp_thy": ("PABP 2021, thyroïde et grossesse",
                 "Fondation pour l'éducation médicale continue. Dysfonctionnement thyroïdien pendant la grossesse et chez l'adulte en "
                 "général. Module PABP, vol. 29 (12), novembre 2021.",
                 "https://trouvetaclinique.ca/guides/fmpe/pabp-thyroide.pdf"),
    "hc_poids": ("Santé Canada, gain de poids pendant la grossesse",
                 "Santé Canada. Lignes directrices sur le gain de poids pendant la grossesse à l'intention des professionnels "
                 "(recommandations de l'Institute of Medicine, 2009).",
                 "https://www.canada.ca/fr/sante-canada/services/aliments-nutrition/saine-alimentation/poids-sante/"
                 "lignes-directrices-pendant-grossesse-professionnels-gain-poids.html"),
    "iu_slsj": ("CIUSSS du Saguenay–Lac-Saint-Jean (2024), IU",
                "CIUSSS du Saguenay–Lac-Saint-Jean. Guide d'antibiothérapie : infection urinaire chez l'adulte, décembre 2024.",
                "https://santesaglac.gouv.qc.ca/medias/2025/06/Guide-antibiotherapie-infection-urinaire-adulte.pdf"),
    "cnesst": ("CNESST, Pour une maternité sans danger",
               "Commission des normes, de l'équité, de la santé et de la sécurité du travail. Programme Pour une maternité sans "
               "danger (retrait préventif et affectation de la travailleuse enceinte ou qui allaite).",
               "https://www.cnesst.gouv.qc.ca/fr/prevention-securite/milieu-travail-sain/programme-pour-une-maternite-sans-danger"),
    "mieux_vivre": ("INSPQ, Mieux vivre avec notre enfant",
                    "Institut national de santé publique du Québec. Mieux vivre avec notre enfant de la grossesse à deux ans "
                    "(guide remis aux parents).",
                    "https://www.inspq.qc.ca/mieux-vivre"),
    "ramq": ("RAMQ, médicaments couverts",
             "Régie de l'assurance maladie du Québec. Savoir si un médicament est couvert (consulté en décembre 2026).",
             "https://www.ramq.gouv.qc.ca/fr/citoyens/assurance-medicaments/savoir-si-medicament-est-couvert"),
}

# ------------------------------------------------------------------ catégories de la checklist
CATS = [("eval", "Évaluation"), ("labo", "Analyses"), ("echo", "Échographie"), ("vacc", "Vaccins"),
        ("rx", "Médicaments"), ("ens", "Enseignement et ressources"), ("ref", "Orientation")]

TYPES = [("init", "1re visite", "Prise en charge : bilan initial et datation"),
         ("suivi", "Suivi", "Visite de suivi prénatal"),
         ("pp", "Post-partum", "Visite post-partum (vers 6 semaines)")]

# ------------------------------------------------------------------ profil (facultatif, replié par défaut)
# (id, libellé, mémo, options)  — options : {"detail": {...}} pour une précision à choix
PROFIL = [
    ("II", "Grossesse et antécédents obstétricaux", "g", [
        ("rh_neg", "Rh négatif", "Rh D négatif non sensibilisée : WinRho à 28 sem et après tout événement à risque.", {}),
        ("multiple", "Grossesse gémellaire", "Accès direct au TGPNI; facteur de risque élevé de prééclampsie; suivi en obstétrique.", {}),
        ("fiv", "Grossesse obtenue par FIV", "", {}),
        ("atcd_pe", "Antécédent de prééclampsie", "", {}),
        ("atcd_dg", "Antécédent de diabète gestationnel", "", {}),
        ("atcd_obst", "Autre antécédent obstétrical important",
         "Accouchement avant 34 sem, décollement placentaire, mort fœtale in utero, RCIU à terme (< 2500 g), grossesse "
         "ectopique, HELLP ou prééclampsie sévère.", {}),
        ("cesar", "Antécédent de césarienne", "", {}),
        ("atcd_t21", "Grossesse antérieure avec trisomie 21, 18 ou 13", "", {}),
        ("fam_pe", "Mère ou sœur ayant fait une prééclampsie", "", {}),
    ]),
    ("III", "Santé de la patiente", "g", [
        ("hta_chr", "Hypertension chronique", "", {}),
        ("db_pre", "Diabète de type 1 ou 2", "", {}),
        ("nephro_ai", "Néphropathie, lupus ou syndrome des antiphospholipides", "", {}),
        ("hypothyroidie", "Hypothyroïdie traitée (lévothyroxine)", "", {}),
        ("dg_autres", "Autre facteur de risque de diabète",
         "Prédiabète; origine autochtone, africaine, asiatique, sud-asiatique ou hispanique; SOPK ou acanthosis nigricans; "
         "corticostéroïdes oraux; bébé antérieur de 4 kg ou plus.", {}),
        ("maladie", "Autre maladie chronique ou médication chronique",
         "Épilepsie, maladie inflammatoire de l'intestin, chirurgie bariatrique, cardiopathie, VIH ou hépatite, maladie "
         "rhumatologique traitée, trouble de santé mentale sévère, etc. (sauf hypothyroïdie traitée).", {}),
        ("humeur_atcd", "Antécédent de dépression ou d'anxiété, ou antidépresseur", "", {}),
    ]),
    ("IV", "Habitudes et dépistages ciblés", "g", [
        ("tabac", "Tabac ou vapotage", "", {}),
        ("substances", "Alcool ou drogues (consommation régulière)", "", {}),
        ("itss", "Facteurs de risque d'ITSS",
         "Nouveau partenaire ou plusieurs partenaires, partenaire avec une ITSS ou à risque, antécédent d'ITSS, drogues "
         "injectables ou inhalées, travail du sexe, incarcération.", {}),
        ("hemoglob", "Origine à risque d'hémoglobinopathie",
         "Afrique, Amérique latine, Asie méridionale, bassin méditerranéen, Caraïbes, Moyen-Orient.", {}),
        ("atn", "Risque accru d'anomalie du tube neural", "Change la dose d'acide folique jusqu'à 12 sem.",
         {"detail": {"nom": "atn_niv", "legende": "Niveau de risque (fiche du MSSS)", "options": [
             ("moyen", "Moyen : diabète, malabsorption ou dérivation gastrique, méthotrexate, anticonvulsivant, "
                       "sulfasalazine, trouble lié à l'alcool, autre anomalie sensible à l'acide folique"),
             ("eleve", "Élevé : ATN chez la patiente, un parent du 1er degré ou une grossesse antérieure")]}}),
        ("enfants", "Contact étroit avec de jeunes enfants (travail ou maison)",
         "Sérologie parvovirus B19 si l'immunité n'est pas connue; hygiène des mains (CMV).", {}),
    ]),
]

PROFIL_PP = ("II", "Pendant cette grossesse et l'accouchement", "pp", [
    ("pp_dg", "Diabète gestationnel", "", {}),
    ("pp_hta", "HTA gestationnelle ou prééclampsie", "", {}),
    ("pp_chol", "Cholestase gravidique", "", {}),
    ("pp_cesar", "Césarienne", "", {}),
    ("pp_rub", "Non immune à la rubéole", "", {}),
    ("pp_var", "Non immune à la varicelle", "", {}),
    ("pp_thyro", "Hypothyroïdie traitée (lévothyroxine)", "", {}),
    ("pp_allait", "Allaitement", "", {}),
])

# Mots courts de la note pour les éléments du profil (« ATCD : … »)
COURT = {
    "rh_neg": "Rh nég.", "multiple": "gémellaire", "fiv": "FIV", "atcd_pe": "ATCD PE", "atcd_dg": "ATCD DG",
    "atcd_obst": "ATCD obstétrical", "cesar": "ATCD césarienne", "atcd_t21": "ATCD trisomie", "fam_pe": "ATCD fam. PE",
    "hta_chr": "HTA chronique", "db_pre": "diabète", "nephro_ai": "néphropathie/lupus/SAPL", "hypothyroidie": "hypothyroïdie",
    "dg_autres": "FR diabète", "maladie": "maladie chronique", "humeur_atcd": "ATCD dépression/anxiété", "tabac": "tabac",
    "substances": "alcool/drogues", "itss": "FR ITSS", "hemoglob": "origine à risque d'hémoglobinopathie", "atn": "risque ATN",
    "enfants": "contact jeunes enfants",
    "pp_thyro": "hypothyroïdie", "pp_dg": "DG", "pp_hta": "HTA gest./PE", "pp_chol": "cholestase", "pp_cesar": "césarienne", "pp_rub": "non immune rubéole",
    "pp_var": "non immune varicelle", "pp_allait": "allaite",
}
COURT_OPT = {"atn_niv": {"moyen": "moyen", "eleve": "élevé"}}

# Indicateurs calculés dans grossesse.js (clé : explication, pour le guide et la vérification)
DERIVES = {
    "age35": "35 ans ou plus (âge saisi)",
    "age40": "40 ans ou plus (âge saisi; le PQDP et l'OC parlent de l'âge à l'accouchement)",
    "imc_bas": "IMC prégrossesse < 18,5",
    "imc25": "IMC prégrossesse de 25 à 29,9",
    "imc30": "IMC prégrossesse ≥ 30",
    "imc35": "IMC prégrossesse ≥ 35",
    "imc40": "IMC prégrossesse ≥ 40",
    "nullipare": "P = 0 (parité saisie)",
    "pe_risque": "Risque accru de prééclampsie : 1 facteur élevé (ATCD de prééclampsie, HTA chronique, diabète de type 1 ou 2, "
                 "néphropathie, lupus ou SAPL, grossesse gémellaire) ou au moins 2 facteurs modérés (nulliparité, 35 ans ou plus, "
                 "IMC ≥ 30, mère ou sœur avec prééclampsie, FIV)",
    "dg_precoce": "Dépistage précoce du diabète (HbA1c) : ATCD de DG, IMC ≥ 30 ou autre facteur de risque de diabète",
    "atn_moyen": "Risque moyen d'ATN (précision cochée)",
    "atn_eleve": "Risque élevé d'ATN (précision cochée, ou IMC ≥ 30)",
    "tgpni": "TGPNI d'emblée : 40 ans ou plus, grossesse gémellaire ou grossesse antérieure avec trisomie",
    "a_risque": "Grossesse à risque (à voir par le médecin avant 16 sem selon l'OC) : 40 ans ou plus, IMC ≥ 40, diabète, HTA "
                "chronique, néphropathie ou lupus, gémellaire, FIV, ATCD obstétrical important, ATCD de DG, maladie chronique, "
                "alcool ou drogues",
    "saison_grippe": "Visite d'octobre à avril (saison grippale)",
}


def C(un=None, tous=None, aucun=None):
    d = {}
    if un:
        d["un"] = un
    if tous:
        d["tous"] = tous
    if aucun:
        d["aucun"] = aucun
    return d


def I(id, cat, types, debut, fin, titre, note, texte, src, si=None, **kw):
    d = dict(id=id, cat=cat, types=types, debut=debut, fin=fin, titre=titre, note=note, texte=texte, src=src, si=si or {})
    d.update(kw)
    return d


TOUT = ("init", "suivi")
FIN = 43  # au-delà du terme

# ------------------------------------------------------------------ checklist
ITEMS = [
    # ---------------- 1re visite (prise en charge), quel que soit l'âge gestationnel
    I("anamnese", "eval", ["init"], 0, FIN, "Anamnèse complète",
      "anamnèse",
      "Antécédents médicaux, chirurgicaux, obstétricaux (G P A, complications), familiaux et génétiques (y compris le "
      "partenaire); médicaments et produits naturels; tabac, alcool, drogues; contexte psychosocial, violence; travail.",
      ["pm107"]),
    I("datation", "eval", ["init"], 0, FIN, "Dater la grossesse : DPA",
      "DPA",
      "DPA selon la DDM (règle de Naegele : DDM + 280 jours), à confirmer par l'échographie du 1er trimestre. Échographie de "
      "datation entre 7 et 9 sem si la DDM est inconnue ou après des fausses couches multiples; de localisation vers 6-7 sem "
      "si antécédent de grossesse ectopique.",
      ["oc155", "pqdp"]),
    I("examen_init", "eval", ["init"], 0, FIN, "Examen initial : TA, poids, taille, IMC prégrossesse",
      "TA, pds, IMC",
      "TA, poids, taille et IMC prégrossesse (sert au gain de poids visé, à l'acide folique et au risque de prééclampsie et de "
      "diabète). Cœur fœtal au Doppler à partir d'environ 10 à 12 sem. Examen gynécologique si un prélèvement est dû.",
      ["pm107", "gbppc_ob"]),
    I("bilan_sang", "labo", ["init"], 0, FIN, "Bilan prénatal sanguin (entre 10 et 14 sem)",
      "req. bilan prénatal",
      "FSC, ferritine, groupe sanguin et Rh, recherche d'anticorps, glucose aléatoire, créatinine, TSH, AgHBs et anti-HBs, "
      "syphilis, VIH (counseling prétest). Groupe et anticorps : pas avant 8 sem (SOGC 2024). Ferritine pour toutes, dès le "
      "1er trimestre (SOGC 2026).",
      ["oc155", "gbppc_itss", "sogc448", "sogc469"]),
    I("hep_c", "labo", ["init"], 0, FIN, "Anti-VHC",
      "anti-VHC",
      "Le MSSS (GBPPC) demande d'offrir systématiquement le dépistage de l'hépatite C à la 1re visite, avec chlamydia, "
      "gonorrhée, syphilis, VIH et hépatite B. Certaines ordonnances régionales le ciblent encore selon les facteurs de risque.",
      ["gbppc_itss", "oc155"]),
    I("urine", "labo", ["init"], 0, FIN, "Analyse et culture d'urine",
      "A/C urine",
      "Dépistage de la bactériurie asymptomatique : en grossesse, on la traite (seule situation avec la chirurgie urologique), "
      "selon l'antibiogramme.",
      ["oc155", "iu_slsj"]),
    I("taan", "labo", ["init"], 0, FIN, "Chlamydia et gonorrhée (TAAN)",
      "TAAN CT/NG",
      "TAAN sur sécrétions vaginales, à l'examen ou par autoprélèvement; urinaire si le TAAN vaginal est impossible.",
      ["oc155", "gbppc_itss"]),
    I("immunites", "labo", ["init"], 0, FIN, "Rubéole et varicelle, si l'immunité n'est pas documentée",
      "sérologies rubéole/varicelle",
      "Anticorps contre la rubéole sans preuve vaccinale ni sérologie antérieure; varicelle (IgG) sans antécédent, vaccin ni "
      "sérologie. Non immune : éviter les contacts, vacciner en post-partum (vaccins vivants contre-indiqués en grossesse).",
      ["oc155", "piq"]),
    I("cytologie", "labo", ["init"], 0, FIN, "Dépistage du cancer du col, s'il est dû",
      "dépistage col",
      "Selon le programme québécois (test VPH); se faire pendant la grossesse si le dépistage est dû.",
      ["oc155"]),
    I("electro", "labo", ["init"], 0, FIN, "Électrophorèse de l'hémoglobine",
      "électrophorèse Hb",
      "Si elle n'a jamais été faite. Si la patiente est porteuse, offrir le test au partenaire et une consultation en génétique.",
      ["oc155"], si=C(un=["hemoglob"])),
    I("hba1c", "labo", ["init"], 0, S(19, 6), "HbA1c (dépistage précoce du diabète)",
      "HbA1c",
      "Avant 20 sem chez les patientes à risque élevé de diabète de type 2. HbA1c ≥ 6,5 % : diabète préexistant (clinique du "
      "diabète). Si le dépistage précoce est négatif, refaire le dépistage à 24-28 sem.",
      ["dc2018", "oc155"], si=C(un=["dg_precoce", "db_pre"]),
      variantes=[dict(si=C(un=["db_pre"]), titre="HbA1c et suivi du diabète préexistant",
                      texte="Diabète de type 1 ou 2 : HbA1c, créatinine et rapport albumine/créatinine, examen de la rétine; "
                            "référer tôt à la clinique du diabète ou en obstétrique (cible et insuline gérées en équipe).")]),
    I("bilan_pe", "labo", ["init"], 0, S(19, 6), "Bilan de base : ALT, créatinine, rapport protéines/créatinine",
      "bilan de base PE",
      "Valeurs de référence en cas d'antécédent de prééclampsie sévère, d'HTA gestationnelle ou chronique, ou de néphropathie.",
      ["oc155"], si=C(un=["atcd_pe", "hta_chr", "nephro_ai"])),
    I("anti_tpo", "labo", ["init"], 0, S(19, 6), "Anti-TPO",
      "anti-TPO",
      "Antécédent d'hypothyroïdie chronique ou gestationnelle, ou 40 ans ou plus à l'accouchement.",
      ["oc155"], si=C(un=["hypothyroidie", "age40"])),
    I("parvo", "labo", ["init"], 0, S(19, 6), "Sérologie parvovirus B19 (IgG, IgM)",
      "sérologie parvovirus",
      "Contacts étroits avec des enfants d'âge préscolaire et immunité non documentée.",
      ["oc155", "pm107"], si=C(un=["enfants"])),
    I("levothyroxine", "rx", TOUT, 0, S(19, 6), "Lévothyroxine : augmenter la dose, TSH aux 4 sem",
      "↑ lévothyroxine, TSH 4 sem",
      "Dès la grossesse confirmée : 2 doses de plus par semaine (25 à 30 %); le besoin monte souvent d'environ 50 % à 20 sem. TSH aux 4 sem "
      "jusqu'à environ 20 sem, puis à 24-28 sem; viser une TSH dans l'intervalle de référence (moins de 2,5 mUI/L possible, pour "
      "garder une marge). Liothyronine ou thyroïde desséchée : passer à la lévothyroxine seule.",
      ["ata2026", "pabp_thy", "oc154"], si=C(un=["hypothyroidie"])),
    I("fer", "rx", ["init"], 0, FIN, "Fer : 30 à 60 mg élémentaire par jour au total",
      "fer 30-60 mg élém./j",
      "Avec celui de la multivitamine (16 à 35 mg), viser 30 à 60 mg de fer élémentaire par jour pour toutes (recommandation "
      "conditionnelle). Ferritine < 50 µg/L avec Hb ≥ 110 : 60 mg/j. Hb < 110 : 100 mg/j, contrôle après 4 sem. Prendre le fer à "
      "4 heures de la multivitamine, à jeun de préférence; un jour sur deux si mal toléré.",
      ["sogc469"], bientot=False),
    I("acide_folique", "rx", ["init"], 0, FIN, "Acide folique : multivitamine 0,4 à 1 mg/j",
      "AF 0,4-1 mg + multivit.",
      "Multivitamine avec 0,4 à 1 mg d'acide folique, 2,6 µg de B12 et 16 à 20 mg de fer, toute la grossesse et l'allaitement. "
      "Ne pas dépasser 1 mg/j après 12 sem. Nausées : cesser temporairement la multivitamine contenant du fer, garder "
      "l'acide folique seul.",
      ["gbppc_af", "pm107"],
      variantes=[
          dict(si=C(un=["atn_eleve"]), titre="Acide folique : 4 mg/j jusqu'à 12 sem (risque élevé)",
               note="AF 4 mg jusqu'à 12 sem",
               texte="Risque élevé (ATN personnelle, familiale ou grossesse antérieure; IMC ≥ 30) : 4 mg/j au total jusqu'à "
                     "12 sem (multivitamine à 1 mg + 3 comprimés de 1 mg, ou multivitamine à 5 mg), puis multivitamine à "
                     "0,4-1 mg jusqu'à la fin de l'allaitement."),
          dict(si=C(un=["atn_moyen"]), titre="Acide folique : 1 mg/j jusqu'à 12 sem (risque moyen)",
               note="AF 1 mg jusqu'à 12 sem",
               texte="Risque moyen : multivitamine à 1 mg (ou 1,1 mg) jusqu'à 12 sem, puis 0,4 à 1 mg jusqu'à la fin de "
                     "l'allaitement.")]),
    I("aas", "rx", TOUT, S(11), S(19, 6), "AAS 162 mg au coucher, de 12-16 sem à 36 sem",
      "AAS 162 mg HS",
      "Risque accru de prééclampsie : AAS 162 mg (2 × 81 mg) au coucher, à commencer idéalement entre 12 et 16 sem (bénéfice "
      "moindre après 16 sem) et à cesser à 36 sem. Calcium ≥ 500 mg/j si l'apport alimentaire est < 900 mg/j. "
      "L'AAS à faible dose n'est pas visé par la mise en garde sur les AINS.",
      ["sogc426", "tfp349", "hc_ains"], si=C(un=["pe_risque"])),
    I("pqdp", "labo", TOUT, 0, S(13, 6), "Dépistage prénatal des trisomies : informer, test entre 10 et 13 6/7 sem",
      "dépistage prénatal discuté",
      "Programme volontaire et gratuit (trisomies 21, 18, 13) : informer et soutenir la décision, faire signer le formulaire. "
      "Test biochimique au 1er trimestre (10 à 13 6/7 sem), avec la clarté nucale si offerte. Probabilité ≥ 1/300 : TGPNI ou "
      "test diagnostique.",
      ["pqdp", "oc155"],
      variantes=[dict(si=C(un=["tgpni"]), titre="Dépistage prénatal : TGPNI d'emblée",
                      note="TGPNI discuté",
                      texte="TGPNI offert d'emblée (40 ans ou plus à l'accouchement, jumeaux, grossesse antérieure avec "
                            "trisomie) : dès 10 sem (12 sem pour des jumeaux). Résultats en 5 à 10 jours ouvrables; un "
                            "résultat positif se confirme par un test diagnostique.")]),
    I("echo_t1", "echo", TOUT, 0, S(13, 6), "Échographie du 1er trimestre (11 à 13 6/7 sem)",
      "req. écho T1",
      "Confirme l'âge gestationnel et le nombre de fœtus; clarté nucale si la patiente participe au dépistage prénatal (pas "
      "offerte partout dans le réseau public).",
      ["pqdp", "oc155"]),
    I("vacc_grippe", "vacc", TOUT, 0, FIN, "Vaccin contre la grippe, si pas reçu cette saison",
      "vaccin grippe",
      "Gratuit, à chaque grossesse, en saison grippale, généralement à 13 sem ou plus; dès que possible si maladie chronique.",
      ["vacc_gross", "piq"], si=C(un=["saison_grippe"]), bientot=False),
    I("vacc_covid", "vacc", ["init"], 0, FIN, "Vaccin contre la COVID-19",
      "vaccin COVID",
      "Une dose recommandée et gratuite pendant la grossesse.",
      ["vacc_gross", "piq", "gbppc_imm"]),
    I("conseils", "ens", ["init"], 0, FIN, "Conseils de début de grossesse",
      "conseils début de grossesse",
      "Aucun alcool; arrêt du tabac, du vapotage et du cannabis; aliments à éviter (listériose, mercure, toxoplasmose); "
      "activité physique; médicaments et produits naturels; signes qui doivent amener à consulter. Remettre Mieux vivre avec "
      "notre enfant.",
      ["pm107", "mieux_vivre"]),
    I("poids", "ens", ["init"], 0, FIN, "Gain de poids visé : 11,5 à 16 kg",
      "gain visé 11,5-16 kg",
      "Selon l'IMC prégrossesse (Santé Canada) : < 18,5 → 12,5 à 18 kg; 18,5 à 24,9 → 11,5 à 16 kg; 25 à 29,9 → 7 à 11,5 kg; "
      "≥ 30 → 5 à 9 kg.",
      ["hc_poids", "gbppc_ob"],
      variantes=[dict(si=C(un=["imc_bas"]), titre="Gain de poids visé : 12,5 à 18 kg", note="gain visé 12,5-18 kg"),
                 dict(si=C(un=["imc30"]), titre="Gain de poids visé : 5 à 9 kg", note="gain visé 5-9 kg",
                      texte="IMC ≥ 30 : 5 à 9 kg (Santé Canada). Interventions plus intensives sur les habitudes de vie; "
                            "risques accrus de diabète gestationnel, d'HTA, de thromboembolie, d'anxiété et de dépression."),
                 dict(si=C(un=["imc25"]), titre="Gain de poids visé : 7 à 11,5 kg", note="gain visé 7-11,5 kg")]),
    I("ressources", "ens", ["init"], 0, FIN, "Ressources : Ma grossesse, services périnataux, cours prénataux",
      "ressources périnatales",
      "Inscription au service Ma grossesse si aucun suivi n'est planifié; services intégrés en périnatalité et pour la petite "
      "enfance (SIPPE) et programme OLO selon l'admissibilité; cours prénataux; dentiste.",
      ["gbppc_tab", "pm107"]),
    I("travail", "ens", ["init"], 0, FIN, "Travail : programme Pour une maternité sans danger",
      "PMSD discuté",
      "Si son travail comporte des dangers pour elle ou le fœtus, la travailleuse consulte un médecin, qui peut remplir le "
      "certificat de retrait préventif et d'affectation (CNESST).",
      ["cnesst"]),
    I("rx_cesser", "rx", ["init"], 0, FIN, "Revoir les médicaments : cesser IECA, ARA, statine et fibrate",
      "médicaments revus",
      "IECA et ARA : à cesser dès que la grossesse est connue (atteinte rénale et retard de croissance du fœtus). Statines et fibrates : non "
      "recommandés en grossesse. Diabète de type 2 : metformine ou glyburide poursuivi jusqu'au début de l'insuline.",
      ["dc2018"], si=C(un=["hta_chr", "db_pre", "nephro_ai"])),
    I("hta_tx", "rx", TOUT, 0, FIN, "HTA chronique : traiter si TA ≥ 140/90, viser une diastolique de 85",
      "traitement de l'HTA revu",
      "Une seule molécule d'abord : labétalol, méthyldopa, nifédipine à longue action, ou un autre bêta-bloquant, soit acébutolol, "
      "métoprolol, pindolol ou propranolol. Cible non atteinte : ajouter une autre classe; en 2e ligne, clonidine, hydralazine ou "
      "diurétique thiazidique. IECA et ARA contre-indiqués.",
      ["hc2020"], si=C(un=["hta_chr"])),
    I("tabac_tx", "rx", TOUT, 0, FIN, "Tabac ou vapotage : counseling, TRN à courte action",
      "counseling tabac",
      "Conseiller l'arrêt à tout trimestre; accompagnement d'abord, gratuit (Québec sans tabac), 4 rencontres ou plus. S'il ne suffit "
      "pas : TRN à courte action (gomme, pastille), remboursée; varénicline, bupropion et cytisine déconseillés en grossesse et en allaitement.",
      ["gbppc_tab", "inesss_tab"], si=C(un=["tabac"]), bientot=False),
    I("a_risque", "ref", ["init"], 0, FIN, "Grossesse à risque : discuter du suivi (obstétrique, GARE, diabète)",
      "suivi à risque discuté",
      "Selon l'OC, la patiente doit être vue par le médecin avant 16 sem. Diabète, IMC ≥ 40 ou ATCD de diabète gestationnel : "
      "référer dès le début à la clinique du diabète ou à la clinique de grossesse à risque élevé (GARE). Gémellaire, "
      "maladie chronique, HTA chronique : discuter d'un suivi conjoint ou d'une référence en obstétrique.",
      ["oc155", "pm107"], si=C(un=["a_risque"])),
    I("humeur_suivi", "ref", ["init"], 0, FIN, "Antécédent de dépression ou d'anxiété : plan de suivi",
      "plan santé mentale",
      "Questionner l'humeur à chaque visite; poursuivre un antidépresseur efficace plutôt que de le cesser brusquement "
      "(décision partagée); prévoir le soutien en post-partum.",
      ["gecssp_dep"], si=C(un=["humeur_atcd"]), lien=["/antidepresseurs/choix/", "Outil Antidépresseurs"]),

    # ---------------- visites de suivi, selon l'âge gestationnel
    I("biochimie_t2", "labo", TOUT, 14, S(19, 6), "Dépistage prénatal : test du 2e trimestre si rien au 1er",
      "dépistage prénatal T2",
      "Si le test biochimique n'a pas été fait au 1er trimestre : prise de sang entre 14 et 19 sem (résultats plus tardifs).",
      ["pqdp"], bientot=False),
    I("req_echo_t2", "echo", TOUT, 14, S(17, 6), "Demander l'échographie du 2e trimestre",
      "req. écho T2",
      "Échographie morphologique à faire vers 20 sem (entre 18 et 22 sem); inscrire la DPA sur la requête.",
      ["oc154", "pm107"]),
    I("echo_t2", "echo", TOUT, 18, S(22, 6), "Échographie morphologique (18 à 22 sem)",
      "écho T2 revue",
      "Vérifier qu'elle est faite et revoir le rapport : morphologie, placenta (prævia à recontrôler vers 32 sem), liquide, "
      "croissance.",
      ["oc154", "pm107"]),
    I("req_t2", "labo", TOUT, 20, S(23, 6), "Remettre les requêtes du bilan de 24-28 sem",
      "req. bilan 24-28 sem",
      "HGO 50 g, FSC, ferritine, groupe Rh et recherche d'anticorps (± TSH, ITSS selon le profil), à faire entre 24 et 28 sem.",
      ["oc154", "pm107"]),
    I("hgo", "labo", TOUT, 24, S(28, 6), "HGO 50 g (1 h, non à jeun)",
      "HGO 50 g",
      "Dépistage du diabète gestationnel. < 7,8 mmol/L : normal. 7,8 à 11,0 : HGOP 75 g (diabète gestationnel si une valeur "
      "≥ seuil : à jeun 5,3, 1 h 10,6, 2 h 9,0 mmol/L). ≥ 11,1 : diabète gestationnel, clinique du diabète.",
      ["oc154", "dc2018"], sauf=C(un=["db_pre"])),
    I("fsc_t2", "labo", TOUT, 24, S(28, 6), "FSC, ferritine, groupe Rh et recherche d'anticorps",
      "FSC, ferritine, RAI",
      "Hb < 110 ou ferritine < 50 µg/L : voir « Carence en fer ou anémie » dans les plaintes. Recherche d'anticorps avant le WinRho si "
      "Rh négatif.",
      ["oc154", "sogc448", "sogc469"]),
    I("fsc_t3", "labo", TOUT, 32, S(36, 6), "FSC et ferritine avant l'accouchement",
      "FSC, ferritine T3",
      "À refaire avant l'accouchement; surtout, entre 32 et 36 sem, si une césarienne est prévue, si on craint un saignement ou si une "
      "carence a été traitée.",
      ["sogc469"], bientot=False),
    I("col_tv", "echo", TOUT, 16, 24, "ATCD d'accouchement prématuré spontané : longueur du col",
      "écho TV du col",
      "Mesure par voie vaginale entre 16 et 24 sem. Col de 25 mm ou moins : progestérone, en obstétrique. Col de longueur normale : "
      "l'antécédent seul ne justifie plus la progestérone (SOGC 2026).",
      ["sogc467"], si=C(un=["atcd_obst"])),
    I("tsh_t2", "labo", TOUT, 24, S(28, 6), "TSH (lévothyroxine)",
      "TSH",
      "Patiente sous lévothyroxine ou TSH anormale au 1er trimestre.",
      ["oc154", "ata2026"], si=C(un=["hypothyroidie"])),
    I("itss_28", "labo", TOUT, 24, S(28, 6), "Réévaluer les facteurs de risque d'ITSS",
      "FR ITSS réévalués",
      "Au moins une fois vers 28 sem. Facteurs présents : syphilis, VIH, chlamydia et gonorrhée (± hépatites) vers 28 sem "
      "et à l'accouchement. Au Québec, la reprise de la syphilis n'est pas systématique (INSPQ 2024).",
      ["oc154", "gbppc_itss", "inspq_syph"],
      variantes=[dict(si=C(un=["itss"]), titre="ITSS : refaire le dépistage vers 28 sem", note="dépistage ITSS 28 sem",
                      texte="Facteurs de risque présents : syphilis, VIH, chlamydia et gonorrhée (± hépatites B et C) vers "
                            "28 sem, puis à l'accouchement.")]),
    I("mf_ens", "ens", TOUT, 24, S(27, 6), "Enseigner le décompte des mouvements fœtaux",
      "enseignement MF",
      "Dès 26 sem : si les mouvements semblent diminués, compter en position couchée sur le côté; moins de 6 mouvements en "
      "2 h : se présenter à l'unité des naissances.",
      ["pm107"]),
    I("dcat", "vacc", TOUT, 26, 32, "Vaccin dcaT (coqueluche)",
      "dcaT",
      "À chaque grossesse, idéalement entre 26 et 32 sem, quels que soient les vaccins antérieurs. Gratuit.",
      ["vacc_gross", "piq"]),
    I("winrho", "rx", TOUT, 27, S(28, 6), "WinRho 300 µg IM à 28 sem",
      "WinRho 300 µg",
      "Rh négatif non sensibilisée, groupe fœtal inconnu ou Rh positif : 300 µg à 28 sem, après la recherche d'anticorps. "
      "Aussi dans les 72 h après un saignement, un trauma abdominal, une version ou un acte invasif, et après l'accouchement si "
      "le bébé est Rh positif.",
      ["sogc448", "oc154"], si=C(un=["rh_neg"])),
    I("signes_tpt", "ens", TOUT, 28, S(33, 6), "Signes de travail prématuré et de prééclampsie",
      "enseignement TPT/PE",
      "Consulter à l'unité des naissances pour des contractions régulières plus d'une heure, une perte de liquide, un "
      "saignement, des mouvements diminués, ou une céphalée intense, des troubles visuels ou une douleur épigastrique.",
      ["pm107"]),
    I("vrs", "vacc", TOUT, 30, 36, "Vaccin contre le VRS (32 à 36 sem) : payant",
      "VRS discuté",
      "Vaccin offert entre 32 et 36 sem pour protéger le bébé, mais payant au Québec. Le bébé admissible reçoit gratuitement "
      "le nirsevimab (anticorps monoclonal) pendant la saison du VRS.",
      ["vrs"]),
    I("avac", "ens", TOUT, 30, 36, "Mode d'accouchement après césarienne : AVAC ou césarienne itérative",
      "AVAC discuté",
      "Revoir le protocole opératoire (type d'incision), le nombre de césariennes et l'intervalle; décision partagée sur l'essai "
      "de travail avant 36 sem.",
      ["sogc382"], si=C(un=["cesar"])),
    I("plan_naiss", "ens", TOUT, 32, 36, "Préparer la naissance : allaitement, contraception, retour à domicile",
      "préparation naissance",
      "Allaitement, plan de naissance, quand se présenter à l'unité des naissances, contraception post-partum, siège d'auto.",
      ["pm107", "mieux_vivre"]),
    I("sgb", "labo", TOUT, 35, S(37, 6), "Culture du streptocoque du groupe B (35 à 37 sem)",
      "SGB",
      "Prélèvement vaginal puis anorectal; valide 5 sem. Inutile si bactériurie à SGB pendant la grossesse ou enfant antérieur "
      "atteint : antibioprophylaxie d'emblée en travail.",
      ["sogc298"]),
    I("presentation", "eval", TOUT, 35, S(37, 6), "Présentation fœtale",
      "présentation",
      "Manœuvres de Léopold ± échographie au chevet. Siège confirmé : orienter en obstétrique pour la version céphalique "
      "externe (habituellement vers 37 sem) et le mode d'accouchement.",
      ["sogc384"]),
    I("aas_stop", "rx", TOUT, 35, S(36, 6), "Cesser l'AAS à 36 sem",
      "AAS cessé",
      "Arrêt de l'AAS à faible dose à 36 sem.",
      ["sogc426", "tfp349"], si=C(un=["pe_risque"])),
    I("terme", "ens", TOUT, 36, S(40, 6), "Signes de travail et consignes de terme",
      "consignes de terme",
      "Contractions régulières aux 5 min depuis 1 h (ou selon la distance), perte de liquide, saignement, mouvements diminués : "
      "unité des naissances.",
      ["pm107"]),
    I("moment_acc", "ref", TOUT, 32, FIN, "Moment de l'accouchement : à fixer avec l'obstétrique",
      "moment de l'accouchement discuté",
      "La règle de 41 sem ne s'applique pas. Jumeaux : le moment dépend de la chorionicité; sans complication, l'induction est indiquée dès "
      "38 sem. Diabète de type 1 ou 2 sans complication : induction à envisager entre 38 et 39 sem; surveillance fœtale dès 30 à 32 sem, "
      "chaque semaine dès 34 à 36 sem.",
      ["aspc_ch3", "dc2018"], si=C(un=["multiple", "db_pre"])),
    I("induction", "ref", TOUT, 39, S(40, 6), "Discuter de l'induction à 41 sem",
      "induction 41 sem discutée",
      "Offrir l'induction à partir de 41 sem et planifier la date; l'induction de routine à 39 sem n'est pas recommandée.",
      ["sogc432"], sauf=C(un=["multiple", "db_pre"]),
      variantes=[dict(si=C(un=["age40"]), titre="40 ans ou plus : induction possible dès 39 sem", note="induction discutée",
                      texte="À 40 ans ou plus, l'induction peut être offerte à 39 sem. Sinon, l'offrir à partir de 41 sem et planifier la date.")]),
    I("post_terme", "ref", TOUT, 41, FIN, "41 sem ou plus : induction et surveillance fœtale",
      "induction planifiée",
      "Induction offerte (planifier avant 42 sem); surveillance fœtale (TNS ± liquide amniotique) en attendant, selon le "
      "protocole du centre.",
      ["sogc432"], sauf=C(un=["multiple", "db_pre"])),

    # ---------------- post-partum (vers 6 semaines)
    I("pp_eval", "eval", ["pp"], 0, 0, "Récupération : saignements, périnée ou plaie, continence, douleur",
      "récup. OK",
      "Lochies, cicatrisation (périnée, césarienne), continence urinaire et anale, douleur, reprise des relations sexuelles; "
      "TA et poids.",
      ["pm107"]),
    I("pp_humeur", "eval", ["pp"], 0, 0, "Humeur, anxiété, sommeil, soutien",
      "humeur évaluée",
      "Questionner l'humeur et l'anxiété dans le cadre des soins habituels; le GÉCSSP déconseille le dépistage systématique "
      "par questionnaire (EPDS), sans retirer l'attention aux symptômes. Idées suicidaires ou psychose : urgence.",
      ["gecssp_dep"]),
    I("pp_contra", "rx", ["pp"], 0, 0, "Contraception",
      "contraception",
      "Choisir la méthode selon l'allaitement et le délai depuis l'accouchement (voir l'outil Contraception).",
      ["pm107"], lien=["/contraception/choix/", "Outil Contraception"]),
    I("pp_af", "rx", ["pp"], 0, 0, "Acide folique 0,4 mg et multivitamine pendant l'allaitement",
      "multivit. AF",
      "Tant que dure l'allaitement (4 à 6 sem post-partum sans allaitement).",
      ["gbppc_af"], si=C(un=["pp_allait"])),
    I("pp_allait_s", "ens", ["pp"], 0, 0, "Soutien à l'allaitement",
      "allaitement",
      "Prise du sein, douleur, production; ressources communautaires; la vaccination et la plupart des médicaments sont "
      "compatibles.",
      ["mieux_vivre"], si=C(un=["pp_allait"])),
    I("pp_hgop", "labo", ["pp"], 0, 0, "HGOP 75 g entre 6 sem et 6 mois post-partum",
      "req. HGOP 75 g",
      "Après un diabète gestationnel; puis dépistage du diabète périodique (risque élevé de diabète de type 2).",
      ["dc2018"], si=C(un=["pp_dg"])),
    I("pp_ta", "eval", ["pp"], 0, 0, "TA et risque cardiovasculaire après HTA gestationnelle ou prééclampsie",
      "TA, suivi CV",
      "Contrôler la TA (sevrage des antihypertenseurs); risque cardiovasculaire accru à long terme : TA, lipides et glycémie au "
      "suivi périodique.",
      ["sogc426"], si=C(un=["pp_hta"])),
    I("pp_chol_s", "labo", ["pp"], 0, 0, "Cholestase : prurit résolu?",
      "prurit résolu",
      "Confirmer la disparition du prurit à 6 sem; s'il persiste, refaire acides biliaires et transaminases. Récidive de 70 à "
      "90 % aux grossesses suivantes; contraception progestative seule à privilégier.",
      ["sogc452"], si=C(un=["pp_chol"])),
    I("pp_fer", "labo", ["pp"], 0, 0, "FSC et ferritine vers 6 sem si carence en fer ou anémie",
      "FSC, ferritine",
      "Si une anémie ferriprive a été trouvée pendant la grossesse ou après l'accouchement : confirmer la correction. Hb < 100 g/L en "
      "post-partum : envisager le fer IV. La ferritine n'est pas fiable juste après l'accouchement.",
      ["sogc469"], bientot=False),
    I("pp_levo", "rx", ["pp"], 0, 0, "Lévothyroxine : reprendre la dose d'avant la grossesse, TSH 6 sem après",
      "↓ lévothyroxine, TSH 6 sem",
      "Après l'accouchement, revenir à la dose d'avant la grossesse; vérifier la fonction thyroïdienne après 6 semaines.",
      ["ata2026"], si=C(un=["pp_thyro"])),
    I("pp_rro", "vacc", ["pp"], 0, 0, "Vaccin RRO (non immune à la rubéole)",
      "RRO",
      "Avant le congé ou au post-partum; compatible avec l'allaitement.",
      ["piq"], si=C(un=["pp_rub"])),
    I("pp_var_v", "vacc", ["pp"], 0, 0, "Vaccin contre la varicelle, 2 doses (non immune)",
      "vaccin varicelle",
      "Deux doses en post-partum; délai de 5 mois si des VarIg ont été données pendant la grossesse.",
      ["piq", "varig"], si=C(un=["pp_var"])),
    I("pp_col", "labo", ["pp"], 0, 0, "Dépistage du col et vaccins à jour",
      "col, vaccins",
      "Dépistage du col s'il est dû; mise à jour des vaccins.",
      ["oc155", "piq"]),
]

# ------------------------------------------------------------------ questions de la visite
# niveaux de conduite
NIVEAUX = {
    "urgence": "Unité des naissances ou urgence, sans délai",
    "jour": "Évaluation le jour même",
    "48h": "Revoir dans les 48 h",
    "traiter": "Traiter et suivre",
    "note": "À noter",
}

# opts : (valeur, libellé du bouton, texte de la note, anormal?)
# conduites : {valeur: [ {debut, fin, niveau, texte, src} ]}
QUESTIONS = [
    dict(id="mf", lib="Mouvements fœtaux", debut=18, fin=FIN, types=["init", "suivi"],
         opts=[("ok", "Bougent bien", "BBBB", False), ("bas", "Diminués", "MF diminués", True),
               ("pas", "Pas encore perçus", "MF pas encore perçus", False)],
         conduites={"bas": [
             dict(debut=26, fin=FIN, niveau="urgence",
                  texte="Moins de 6 mouvements en 2 h (couchée sur le côté) : unité des naissances le jour même (TNS, "
                        "échographie au besoin). Ne pas attendre la prochaine visite.",
                  src=["pm107"]),
             dict(debut=18, fin=S(25, 6), niveau="jour",
                  texte="Avant 26 sem, la perception est variable : écouter le cœur fœtal au Doppler; échographie si doute ou "
                        "si le cœur fœtal est absent ou anormal.",
                  src=["pm107"])]}),
    dict(id="pl", lib="Pertes liquidiennes", debut=14, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de PL", False), ("oui", "Oui", "PL rapportées", True)],
         conduites={"oui": [dict(debut=14, fin=FIN, niveau="urgence",
                                 texte="Suspicion de rupture des membranes : unité des naissances sans délai (examen au "
                                       "spéculum stérile, pas de toucher vaginal). Avant 37 sem : rupture prématurée.",
                                 src=["pm107"])]}),
    dict(id="ps", lib="Pertes sanguines", debut=0, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de PS", False), ("oui", "Oui", "PS rapportées", True)],
         conduites={"oui": [
             dict(debut=0, fin=S(19, 6), niveau="jour",
                  texte="Évaluer la quantité et la douleur. FSC, groupe et Rh, β-hCG quantitative le jour même; échographie "
                        "(β-hCG ≥ 1500 U/L) ou β-hCG à 48 h; éliminer une grossesse ectopique si la grossesse intra-utérine "
                        "n'est pas confirmée. Urgence si douleur constante > 2 h sans grossesse intra-utérine confirmée, "
                        "gros caillots, 2 serviettes trempées à l'heure, étourdissements ou instabilité. Rh négatif : "
                        "WinRho dans les 72 h (300 µg dès 12 sem; entre 8 et 12 sem, 120 µg selon les protocoles locaux, "
                        "alors que la SOGC 2024 suggère de s'en abstenir; aucun avant 8 sem).",
                  src=["oc160", "pm107", "sogc448"]),
             dict(debut=20, fin=FIN, niveau="urgence",
                  texte="Tout saignement à 20 sem ou plus : unité des naissances sans délai, sans conduire. Pas de toucher "
                        "vaginal avant d'avoir exclu un placenta prævia. Rh négatif : WinRho dans les 72 h (Kleihauer selon "
                        "le centre).",
                  src=["pm107", "sogc448"])]}),
    dict(id="cu", lib="Contractions", debut=20, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de CU", False), ("oui", "Oui", "CU rapportées", True)],
         conduites={"oui": [
             dict(debut=20, fin=S(36, 6), niveau="urgence",
                  texte="Avant 37 sem, contractions régulières plus d'une heure (avec ou sans douleur), pression pelvienne, "
                        "lombalgie ou crampes rythmées, changement des pertes : menace de travail prématuré, unité des "
                        "naissances.",
                  src=["pm107"]),
             dict(debut=37, fin=FIN, niveau="traiter",
                  texte="À terme : contractions irrégulières sans autre signe = faux travail possible. Consignes : se présenter "
                        "si contractions régulières aux 5 min depuis 1 h, perte de liquide, saignement ou mouvements diminués.",
                  src=["pm107"])]}),
    dict(id="novo", lib="Nausées et vomissements", debut=0, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de NoVo", False), ("leg", "Légers", "NoVo légers", True),
               ("fort", "Importants", "NoVo importants", True)],
         conduites={
             "leg": [dict(debut=0, fin=FIN, niveau="traiter",
                          texte="Petits repas fréquents, éviter les odeurs et l'estomac vide; cesser la multivitamine avec fer "
                                "(garder l'acide folique). Doxylamine-pyridoxine (Diclectin et génériques, couverts par la "
                                "RAMQ) en 1re intention, au coucher puis jusqu'à 4 comprimés par jour.",
                          src=["sogc339", "pm107", "ramq"])],
             "fort": [dict(debut=0, fin=FIN, niveau="48h",
                           texte="Rechercher la déshydratation (incapable de garder les liquides, perte de poids > 5 %, "
                                 "cétonurie) : hydratation IV et thiamine à l'urgence s'il y a lieu (hyperémèse). Sinon "
                                 "ajouter ou remplacer : dimenhydrinate, métoclopramide, ondansétron (couvert par la RAMQ). "
                                 "Revoir dans les 48 h si vomissements répétés malgré la médication.",
                           src=["sogc339", "pm107", "ramq"])]}),
    dict(id="pe", lib="Céphalée, troubles visuels, douleur épigastrique, œdème soudain", debut=20, fin=FIN,
         types=["init", "suivi"],
         opts=[("non", "Non", "pas de sx PE", False), ("oui", "Oui", "sx PE rapportés", True)],
         conduites={"oui": [dict(debut=20, fin=FIN, niveau="urgence",
                                 texte="Mesurer la TA. À 20 sem ou plus, symptômes de prééclampsie : unité des naissances le "
                                       "jour même (FSC, créatinine, ALT/AST, rapport protéines/créatinine, surveillance "
                                       "fœtale). TA ≥ 160/110, céphalée intense et soudaine ou troubles visuels : sans délai.",
                                 src=["pm107", "sogc426"])]}),
    dict(id="dlr", lib="Douleur abdominale ou pelvienne", debut=0, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de dlr abdo", False), ("oui", "Oui", "dlr abdo", True)],
         conduites={"oui": [
             dict(debut=0, fin=S(19, 6), niveau="jour",
                  texte="Éliminer une grossesse ectopique tant que la grossesse intra-utérine n'est pas confirmée (β-hCG, "
                        "échographie); urgence si douleur constante > 2 h, étourdissements ou instabilité. Penser aussi à "
                        "l'infection urinaire et à l'appendicite.",
                  src=["oc160", "pm107"]),
             dict(debut=20, fin=FIN, niveau="urgence",
                  texte="Douleur constante ou intense : décollement placentaire, travail, prééclampsie (douleur épigastrique ou "
                        "à l'hypochondre droit), pyélonéphrite, appendicite → unité des naissances. Douleur ligamentaire "
                        "brève et positionnelle : rassurer.",
                  src=["pm107"])]}),
    dict(id="uri", lib="Brûlures mictionnelles ou pollakiurie", debut=0, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de sx urinaires", False), ("oui", "Oui", "sx urinaires", True)],
         conduites={"oui": [dict(debut=0, fin=FIN, niveau="48h",
                                 texte="Analyse et culture d'urine avant l'antibiotique; traiter la cystite selon "
                                       "l'antibiogramme et le trimestre (avec le pharmacien); culture de contrôle après le "
                                       "traitement. Fièvre, frissons ou douleur au flanc : pyélonéphrite, à l'hôpital.",
                                 src=["pm107", "iu_slsj"], lien=["/antibiotiques/", "Outil Antibiotiques"])]}),
    dict(id="prurit", lib="Démangeaisons (paumes, plantes)", debut=20, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de prurit", False), ("oui", "Oui", "prurit", True)],
         conduites={"oui": [dict(debut=20, fin=FIN, niveau="48h",
                                 texte="Prurit sans éruption, surtout aux paumes et aux plantes, en fin de 2e ou au 3e trimestre : "
                                       "acides biliaires non à jeun, ALT, AST, GGT, bilirubine. Cholestase si acides biliaires "
                                       "> 19 µmol/L : acide ursodésoxycholique 10 à 15 mg/kg/j en 2 ou 3 doses, acides "
                                       "biliaires aux 2 à 4 sem, accouchement selon le pic (20-39 : 39 sem; 40-69 : 38 sem; "
                                       "70-99 : 36 à 37 sem; ≥ 100 : 36 sem). Référer en obstétrique.",
                                 src=["sogc452"])]}),
    dict(id="fievre", lib="Fièvre (≥ 38 °C)", debut=0, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "afébrile", False), ("oui", "Oui", "fièvre", True)],
         conduites={"oui": [dict(debut=0, fin=FIN, niveau="48h",
                                 texte="Chercher la cause (pyélonéphrite, grippe, COVID-19, chorioamnionite); acétaminophène. "
                                       "Consultation médicale dans les 48 h si ≥ 38,5 °C, ou 38 à 38,4 °C plus de 24 h; unité "
                                       "des naissances à 20 sem ou plus avec douleur utérine, perte de liquide ou contractions.",
                                 src=["pm107"])]}),
    dict(id="vag", lib="Pertes vaginales anormales ou prurit vulvaire", debut=0, fin=FIN, types=["init", "suivi"],
         opts=[("non", "Non", "pas de leucorrhée anormale", False), ("oui", "Oui", "leucorrhée anormale", True)],
         conduites={"oui": [dict(debut=0, fin=FIN, niveau="traiter",
                                 texte="Examen et prélèvements (pH, examen microscopique, TAAN CT/NG). L'ordonnance "
                                       "collective nationale ne s'applique pas en grossesse : prescription médicale. Candidose : "
                                       "azolé intravaginal 7 jours (plutôt que le fluconazole oral). Vaginose symptomatique : "
                                       "métronidazole oral (500 mg 2 f.p.j. × 7 j). Trichomonase : métronidazole et traiter le "
                                       "partenaire.",
                                 src=["sogc320", "pm107"])]}),
    dict(id="humeur", lib="Humeur et anxiété", debut=0, fin=FIN, types=["init", "suivi", "pp"],
         opts=[("ok", "Bien", "humeur OK", False), ("pb", "Préoccupations", "humeur à surveiller", True)],
         conduites={"pb": [dict(debut=0, fin=FIN, niveau="traiter",
                                texte="Évaluer les symptômes dépressifs et anxieux, le sommeil, le soutien et la violence. Idées "
                                      "suicidaires ou symptômes psychotiques : urgence. Sinon : soutien, psychothérapie, "
                                      "± antidépresseur (ne pas cesser brusquement un ISRS efficace); revoir rapidement.",
                                src=["gecssp_dep"], lien=["/antidepresseurs/choix/", "Outil Antidépresseurs"])]}),
    # questions propres au post-partum
    dict(id="pp_saign", lib="Saignements abondants ou malodorants", debut=0, fin=0, types=["pp"],
         opts=[("non", "Non", "lochies N", False), ("oui", "Oui", "saignements anormaux", True)],
         conduites={"oui": [dict(debut=0, fin=0, niveau="jour",
                                 texte="Hémorragie tardive ou endométrite possible : examen, FSC, β-hCG si doute, échographie; "
                                       "fièvre ou douleur utérine : antibiotique. Saignement abondant : urgence.",
                                 src=["pm107"])]}),
    dict(id="pp_allait_q", lib="Allaitement", debut=0, fin=0, types=["pp"],
         opts=[("ok", "Va bien", "allaitement OK", False), ("pb", "Difficultés", "difficultés d'allaitement", True),
               ("na", "N'allaite pas", "n'allaite pas", False)],
         conduites={"pb": [dict(debut=0, fin=0, niveau="traiter",
                                texte="Observer une tétée; douleur, crevasses, engorgement, mastite (fièvre, sein rouge) : "
                                      "traiter et diriger vers une consultante en lactation ou un groupe d'entraide.",
                                src=["mieux_vivre"])]}),
]

# ------------------------------------------------------------------ inconforts et expositions (cases à cocher)
# (id, libellé, mot de la note, texte, sources)
INCONFORTS = [
    ("fer", "Carence en fer ou anémie (Hb < 110 ou ferritine < 50)", "carence en fer",
     "Ferritine < 50 µg/L avec Hb ≥ 110 : 60 mg de fer élémentaire par jour (sulfate ferreux : 64 mg par comprimé). Hb < 110 et ferritine "
     "< 50 : 100 mg/j; FSC et ferritine après 4 sem. Fer IV après le 1er trimestre si Hb < 100, réponse insuffisante ou "
     "intolérance. Ferritine ≥ 50 avec Hb < 110 : chercher une autre cause (avis en médecine interne ou en hématologie).", ["sogc469"]),
    ("reflux", "Reflux, brûlures d'estomac", "reflux",
     "Petits repas, éviter de se coucher après le repas, surélever la tête du lit. Antiacide (carbonate de calcium) ou "
     "alginate; famotidine ou IPP si insuffisant.", ["mieux_vivre"]),
    ("constip", "Constipation", "constipation",
     "Fibres, eau, activité physique; psyllium; PEG 3350 (médicament d'exception à la RAMQ) ou lactulose si insuffisant. "
     "Le fer l'aggrave.", ["mieux_vivre", "ramq"]),
    ("hemorr", "Hémorroïdes", "hémorroïdes",
     "Traiter la constipation; bains de siège; crème ou onguent hémorroïdaire de courte durée.", ["mieux_vivre"]),
    ("crampes", "Crampes aux jambes", "crampes MI",
     "Étirements des mollets, hydratation, activité physique. Un mollet unilatéral enflé, rouge ou douloureux n'est pas une "
     "crampe : éliminer une thrombose (consultation dans les 48 h).", ["pm107", "mieux_vivre"]),
    ("dos", "Lombalgie ou douleur ligamentaire", "lombalgie",
     "Posture, exercices, physiothérapie, ceinture de grossesse; acétaminophène. Pas d'AINS à partir de 20 sem. Douleur "
     "lombaire rythmique avant 37 sem : penser au travail prématuré.", ["hc_ains", "pm107"]),
    ("cephalee", "Céphalée ou douleur (hors prééclampsie)", "céphalée",
     "Acétaminophène; éviter les AINS à partir de 20 sem (contre-indiqués dès 28 sem; l'AAS à faible dose n'est pas visé). "
     "À 20 sem ou plus, mesurer la TA et éliminer une prééclampsie.", ["hc_ains", "pm107"]),
]
EXPOSITIONS = [
    ("x_varicelle", "Contact avec la varicelle (non immune ou immunité inconnue)", "contact varicelle",
     "Vérifier l'immunité (sérologie urgente si inconnue). Non immune : VarIg idéalement dans les 96 h, jusqu'à 10 jours "
     "après le contact; consultation médicale le plus tôt possible. Vacciner en post-partum (2 doses, 5 mois après les VarIg).",
     ["varig", "pm107"]),
    ("x_parvo", "Contact avec la 5e maladie (parvovirus B19)", "contact parvovirus",
     "Sérologie IgG et IgM. Infection récente : risque surtout avant 20 sem; échographies répétées pour dépister l'anémie "
     "fœtale (anasarque), en obstétrique.", ["pm107", "oc155"]),
    ("x_rubeole", "Contact avec la rubéole (non immune)", "contact rubéole",
     "Consultation médicale : sérologie, et conseil selon l'âge gestationnel. Le vaccin est contre-indiqué pendant la "
     "grossesse : vacciner en post-partum.", ["pm107", "piq"]),
]

# ------------------------------------------------------------------ examen (seuils appliqués dans grossesse.js)
EXAMEN = {
    "ta_severe": dict(niveau="urgence", texte="TA ≥ 160/110 : HTA sévère, unité des naissances ou urgence sans délai.",
                      src=["sogc426", "pm107"]),
    "ta_20plus": dict(niveau="urgence", texte="TA ≥ 140/90 à 20 sem ou plus : recontrôler, puis unité des naissances (bilan de "
                                              "prééclampsie, surveillance fœtale).", src=["pm107", "sogc426"]),
    "ta_moins20": dict(niveau="48h", texte="TA ≥ 140/90 avant 20 sem : HTA probablement chronique; recontrôler et revoir dans "
                                           "les 48 h (bilan de base, AAS si 12 à 16 sem).", src=["pm107", "sogc426"]),
    "ta_pp": dict(niveau="jour", texte="TA ≥ 140/90 en post-partum : recontrôler. La prééclampsie peut survenir jusqu'à 6 sem "
                                        "après l'accouchement : céphalée, troubles visuels ou douleur épigastrique → évaluation le "
                                        "jour même; sinon traiter l'HTA et la suivre. Allaitement : labétalol, méthyldopa, nifédipine à longue "
                                        "action, énalapril ou captopril.", src=["sogc426", "pm107", "hc2020"]),
    "bcf": dict(niveau="urgence", texte="Cœur fœtal hors de 110 à 160/min, ou absent après 12 sem : évaluation immédiate "
                                        "(échographie, unité des naissances selon l'âge gestationnel). Avant 12 sem, un Doppler "
                                        "négatif est fréquent : échographie.", src=["pm107"]),
    "hu_bas": dict(niveau="48h", texte="Hauteur utérine 3 cm ou plus sous l'âge gestationnel : échographie de croissance "
                                       "(restriction de croissance, oligoamnios, erreur de datation).", src=["sogc442", "pm107"]),
    "hu_haut": dict(niveau="48h", texte="Hauteur utérine 3 cm ou plus au-dessus de l'âge gestationnel : échographie "
                                        "(macrosomie, polyhydramnios, gémellaire, erreur de datation).", src=["sogc442", "pm107"]),
    "hu_imc": dict(niveau="note", texte="IMC ≥ 40 : la hauteur utérine est peu fiable; suivre la croissance à l'échographie.",
                   src=["sogc442"]),
    "presentation": dict(niveau="48h", texte="Présentation non céphalique à 36 sem ou plus : confirmer à l'échographie et orienter "
                                             "en obstétrique pour la version céphalique externe.", src=["sogc384"]),
}

# Rythme des visites (PM-CISSS-107)
VISITES = [(0, 30, 4), (30, 36, 2), (36, FIN, 1)]


def verifie():
    """Contrôles de cohérence : identifiants uniques, sources connues, conditions sur des indicateurs connus."""
    ids = [i["id"] for i in ITEMS]
    assert len(ids) == len(set(ids)), "identifiant en double"
    cases = {c[0] for _, _, _, items in PROFIL for c in items} | {c[0] for c in PROFIL_PP[3]}
    connus = cases | set(DERIVES)
    cats = dict(CATS)
    for i in ITEMS:
        assert i["cat"] in cats, i["id"]
        assert set(i["types"]) <= {"init", "suivi", "pp"}, i["id"]
        assert 0 <= i["debut"] <= i["fin"] <= FIN, i["id"]
        for s in i["src"]:
            assert s in SOURCES, (i["id"], s)
        conds = [i["si"], i.get("sauf", {})] + [v["si"] for v in i.get("variantes", [])]
        for c in conds:
            for k in ("un", "tous", "aucun"):
                for f in c.get(k, []):
                    assert f in connus, (i["id"], f)
    qids = [q["id"] for q in QUESTIONS]
    assert len(qids) == len(set(qids))
    for q in QUESTIONS:
        vals = [o[0] for o in q["opts"]]
        for v, lst in q["conduites"].items():
            assert v in vals, (q["id"], v)
            for c in lst:
                assert c["niveau"] in NIVEAUX, (q["id"], v)
                for s in c["src"]:
                    assert s in SOURCES, (q["id"], s)
        for o in q["opts"]:
            if o[3]:
                assert o[0] in q["conduites"], (q["id"], o[0])
    for lst in (INCONFORTS, EXPOSITIONS):
        for x in lst:
            for s in x[4]:
                assert s in SOURCES, (x[0], s)
    for k, x in EXAMEN.items():
        assert x["niveau"] in NIVEAUX, k
        for s in x["src"]:
            assert s in SOURCES, (k, s)
    assert set(COURT) == cases, cases ^ set(COURT)
    details = {o["detail"]["nom"] for _, _, _, items in PROFIL for c in items for o in [c[3]] if "detail" in o}
    assert set(COURT_OPT) == details, details ^ set(COURT_OPT)
    return True


verifie()
