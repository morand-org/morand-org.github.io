# -*- coding: utf-8 -*-
"""Bilan périodique de l'adulte (Québec, 2026) : profil du patient, règles et sources.

Source de vérité de l'outil /bilan/ (donnees.js, produit par page.py), du guide PDF (guide.py) et de l'export de vérification
(verification.py). Ne pas modifier les fichiers produits à la main.

Une règle s'affiche quand sa condition « si » est remplie :
  age    [min, max]  bornes incluses; max None = sans limite; min peut être "ccr_debut" (âge de début calculé, risque modéré);
  sexe   "F" ou "H";
  tous   indicateurs tous vrais;  un  au moins un vrai;  aucun  aucun vrai.
Les indicateurs sont les cases du profil (PROFIL) et les indicateurs dérivés (DERIVES), calculés par bilan.js.
statut  "faire" (à faire ou à offrir aujourd'hui, si ce n'est pas à jour) ou "non" (non recommandé pour ce profil).
prevoir  texte court : si seule la borne d'âge minimale manque et qu'elle sera atteinte dans 10 ans ou moins, la règle passe
         dans « À prévoir » avec l'âge de début (sauf si une règle de pas_si est déjà à faire).
ajouts  phrases ajoutées au détail quand leur propre condition est remplie.
dp      décision partagée;  cout  "gratuit" ou "payant" (vaccins).
pop     population visée, en clair (guide PDF et export de vérification)."""

ANNEE = 2026
MAJ = "décembre 2026"

# --------------------------------------------------------------------------------------------------------- sources
# court : mention affichée sous chaque règle; cit : référence complète (guide, export); url : lien.
GBPPC_URL = "https://www.msss.gouv.qc.ca/aide-decision-app/conclusion.php?situation=pc-adulte&oa=adultes"
SOURCES = {
    "gbppc_hta": ("MSSS, GBPPC : hypertension (2023)",
                  "Ministère de la Santé et des Services sociaux (MSSS). Guide des bonnes pratiques en prévention clinique — "
                  "Hypertension artérielle chez les adultes. Mise à jour du 11 septembre 2023.", GBPPC_URL),
    "gbppc_dyslip": ("MSSS, GBPPC : dyslipidémie et statines (2024)",
                     "MSSS. Guide des bonnes pratiques en prévention clinique — Dyslipidémie et statines chez les adultes "
                     "(d'après l'algorithme de l'INESSS). Mise à jour du 3 octobre 2024.", GBPPC_URL),
    "cfp_ordonnances": ("Médecin de famille canadien, prescriptions inappropriées (2026)",
                        "McDonald EG, Gagnon ME, Jorgenson DJ, et al. Screening for potentially inappropriate prescribing in primary "
                        "care: Canadian guideline. Can Fam Physician 2026;72(3):173-178.",
                        "https://doi.org/10.46747/cfp.7203173"),
    "cfp_statines": ("Médecin de famille canadien, statines après 65 ans (2026)",
                     "Thompson W, Barry AR, McCarthy LM, et al. Deprescribing statins for adults 65 years of age and older: "
                     "evidence-based clinical practice guideline. Can Fam Physician 2026;72(9):534-545.",
                     "https://doi.org/10.46747/cfp.7209534"),
    "gbppc_db": ("MSSS, GBPPC : diabète de type 2 (2024)",
                 "MSSS. Guide des bonnes pratiques en prévention clinique — Diabète de type 2 chez les adultes : dépistage et "
                 "prévention. Mise à jour du 13 décembre 2024.", GBPPC_URL),
    "gbppc_obesite": ("MSSS, GBPPC : obésité (2025)",
                      "MSSS. Guide des bonnes pratiques en prévention clinique — Obésité chez les adultes. Mise à jour du "
                      "8 septembre 2025.", GBPPC_URL),
    "gbppc_itss": ("MSSS, GBPPC : ITSS (2025)",
                   "MSSS. Guide des bonnes pratiques en prévention clinique — Infections transmissibles sexuellement et par le "
                   "sang chez les adultes. Mise à jour du 7 janvier 2025.", GBPPC_URL),
    "gbppc_imm": ("MSSS, GBPPC : immunisation (2025)",
                  "MSSS. Guide des bonnes pratiques en prévention clinique — Immunisation chez les adultes. Mise à jour du "
                  "30 avril 2025.", GBPPC_URL),
    "gbppc_poumon": ("MSSS, GBPPC : cancer du poumon (2025)",
                     "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage du cancer du poumon. Mise à jour du "
                     "24 septembre 2025.", GBPPC_URL),
    "gbppc_ccr": ("MSSS, GBPPC : cancer colorectal (2026)",
                  "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage du cancer colorectal. Mise à jour du "
                  "28 avril 2026.", GBPPC_URL),
    "gbppc_sein": ("MSSS, GBPPC : cancer du sein (2026)",
                   "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage du cancer du sein. Mise à jour du "
                   "26 janvier 2026.", GBPPC_URL),
    "gbppc_fract": ("MSSS, GBPPC : fractures de fragilisation (2025)",
                    "MSSS. Guide des bonnes pratiques en prévention clinique — Fractures de fragilisation : dépistage du risque "
                    "et prévention. Mise à jour du 24 septembre 2025.", GBPPC_URL),
    "gbppc_col_vph": ("MSSS, GBPPC : col de l'utérus, test VPH (2025)",
                      "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage du cancer du col de l'utérus par "
                      "test VPH. Mise à jour du 22 juillet 2025.", GBPPC_URL),
    "gbppc_col_pap": ("MSSS, GBPPC : col de l'utérus, test Pap (2025)",
                      "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage du cancer du col de l'utérus par "
                      "test Pap. Mise à jour du 22 juillet 2025.", GBPPC_URL),
    "qc_col": ("Québec.ca : test VPH selon les régions (2026)",
               "Gouvernement du Québec. Information sur le dépistage du cancer du col de l'utérus — disponibilité des tests selon "
               "les régions. Mise à jour du 3 novembre 2026.",
               "https://www.quebec.ca/sante/conseils-et-prevention/depistage-et-offre-de-tests-de-porteur/depistage-du-cancer-du-col-uterus/information-depistage-cancer-col-uterus"),
    "gbppc_aaa": ("MSSS, GBPPC : anévrisme de l'aorte (2025)",
                  "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage de l'anévrisme de l'aorte abdominale. "
                  "Mise à jour du 18 septembre 2025.", GBPPC_URL),
    "gbppc_prostate": ("MSSS, GBPPC : cancer de la prostate (2025)",
                       "MSSS. Guide des bonnes pratiques en prévention clinique — Dépistage du cancer de la prostate. Mise à jour "
                       "du 5 mars 2025.", GBPPC_URL),
    "qc_poumon": ("Québec.ca : dépistage du cancer du poumon",
                  "Gouvernement du Québec. Dépistage du cancer du poumon — Information pour les professionnels de la santé "
                  "(critères d'admissibilité, PLCOm2012norace, formulaire AH-791_DT_9630).",
                  "https://www.quebec.ca/sante/conseils-et-prevention/depistage-et-offre-de-tests-de-porteur/depistage-cancer-poumon"),
    "pqdcs": ("Québec.ca : PQDCS (2026)",
              "Gouvernement du Québec. Programme québécois de dépistage du cancer du sein — Information pour les professionnels "
              "de la santé. Mise à jour du 14 avril 2026.",
              "https://www.quebec.ca/sante/conseils-et-prevention/depistage-et-offre-de-tests-de-porteur/programme-quebecois-de-depistage-du-cancer-du-sein/professionnels-programme-quebecois-depistage-cancer-sein/professionnels-a-propos-pqdcs"),
    "inesss_sein": ("INESSS (2025) : sein, 40 à 49 ans",
                    "Institut national d'excellence en santé et en services sociaux (INESSS). Enjeux, considérations et "
                    "modalités de mise en œuvre entourant l'accès au dépistage du cancer du sein chez les femmes âgées entre 40 "
                    "et 49 ans au Québec. Septembre 2025.", "https://www.inesss.qc.ca"),
    "inesss_aps": ("INESSS : dosage de l'APS",
                   "INESSS. Utilisation du dosage de l'antigène prostatique spécifique (APS) pour le dépistage du cancer de la "
                   "prostate au Québec (avis; recommandations p. 92-93).", "https://www.inesss.qc.ca"),
    "inspq_col": ("INSPQ (2011) : lignes directrices, col utérin",
                  "Institut national de santé publique du Québec (INSPQ). Lignes directrices sur le dépistage du cancer du col "
                  "utérin au Québec. 2011.", "https://www.inspq.qc.ca"),
    "ccn_itss": ("Comité consultatif national sur les ITSS (2026)",
                 "National Advisory Committee on Sexually Transmitted and Blood-Borne Infections (NAC-STBBI). Statement: Chlamydia and "
                 "gonorrhea screening recommendations for non-pregnant adults and adolescents. Can Commun Dis Rep 2026;52(4).",
                 "https://doi.org/10.14745/ccdr.v52i04a07"),
    "guide_itss": ("MSSS : Guide québécois de dépistage des ITSS",
                   "MSSS. Guide québécois de dépistage des infections transmissibles sexuellement et par le sang (mise à jour "
                   "2019; section 8.4 et tableau 3).", "https://publications.msss.gouv.qc.ca/msss/document-000090/"),
    "inspq_vhc": ("INSPQ : hépatite C chez les baby-boomers",
                  "INSPQ. Espace ITSS — Foire aux questions : indications de dépistage (hépatite C chez les baby-boomers sans "
                  "facteur de risque : non recommandé au Québec).",
                  "https://www.inspq.qc.ca/espace-itss/foire-aux-questions/indications-de-depistage"),
    "piq": ("MSSS : Protocole d'immunisation du Québec (PIQ)",
            "MSSS. Protocole d'immunisation du Québec (PIQ), en vigueur.", "https://www.msss.gouv.qc.ca/professionnels/vaccination/protocole-d-immunisation-du-quebec-piq/"),
    "qc_dt": ("Québec.ca : vaccin dT (2026)",
              "Gouvernement du Québec. Vaccin combiné contre la diphtérie et le tétanos (dT). Mise à jour du 30 janvier 2026.",
              "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/vaccin-diphterie-et-tetanos"),
    "qc_rougeole": ("Québec.ca et INSPQ : protection contre la rougeole",
                    "Gouvernement du Québec. Rougeole (personnes considérées comme protégées selon l'année de naissance); INSPQ, "
                    "Guide d'intervention santé-voyage : rougeole.", "https://www.quebec.ca/rougeole"),
    "qc_grippe": ("Québec.ca : vaccination contre la grippe (2026)",
                  "Gouvernement du Québec. Vaccination contre la grippe. Mise à jour du 23 octobre 2026.",
                  "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/vaccination-contre-la-grippe"),
    "qc_covid": ("Québec.ca : vaccin contre la COVID-19 (2026)",
                 "Gouvernement du Québec. Vaccin contre la COVID-19 — automne-hiver 2026-2027. Mise à jour du 13 octobre 2026.",
                 "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/vaccin-contre-la-covid-19"),
    "msss_pneumo": ("MSSS (avril 2026) : programme pneumocoque",
                    "MSSS. Programme de vaccination des enfants et des adultes contre les infections invasives à pneumocoque — "
                    "Questions et réponses à l'intention des professionnels de la santé. Avril 2026.",
                    "https://publications.msss.gouv.qc.ca/msss/fichiers/2026/26-278-03W.pdf"),
    "qc_zona": ("Québec.ca : vaccination contre le zona (2026)",
                "Gouvernement du Québec. Vaccination contre le zona (mise à jour du 2 février 2026) et Zona — information pour "
                "les professionnels (24 février 2026).",
                "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/programme-vaccination-contre-zona"),
    "qc_vrs": ("Québec.ca : VRS chez les adultes (2026)",
               "Gouvernement du Québec. Vaccination contre le virus respiratoire syncytial (VRS) chez les adultes, campagne "
               "2026-2027.",
               "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/immunisation-contre-infections-virus-respiratoire-syncytial-vrs/adultes"),
    "qc_vph": ("Québec.ca : programme VPH, admissibilité",
               "Gouvernement du Québec. Programme de vaccination contre les infections par les VPH — admissibilité. Mise à jour "
               "du 12 mai 2025.",
               "https://www.quebec.ca/sante/conseils-et-prevention/vaccination/programme-de-vaccination-contre-les-infections-par-les-vph/admissibilite"),
    "dc_glyc": ("Diabète Canada (2018) : cibles et suivi glycémique",
                "Diabetes Canada Clinical Practice Guidelines Expert Committee. 2018 Clinical Practice Guidelines — Targets for "
                "Glycemic Control (chap. 8) et Monitoring Glycemic Control (chap. 9). Can J Diabetes 2018;42(Suppl 1).",
                "https://guidelines.diabetes.ca/cpg"),
    "dc_rein": ("Diabète Canada (2025) : IRC",
                "Diabetes Canada. Clinical Practice Guidelines — Chronic Kidney Disease in Diabetes (chap. 29, mise à jour de "
                "2025). Can J Diabetes 2025;49(Suppl 2).", "https://guidelines.diabetes.ca/cpg/chapter-29-2025-update"),
    "dc_oeil": ("Diabète Canada (2018) : rétinopathie",
                "Diabetes Canada. 2018 Clinical Practice Guidelines — Retinopathy (chap. 30).",
                "https://guidelines.diabetes.ca/cpg/chapter30"),
    "dc_pieds": ("Diabète Canada (2018) : neuropathie et pieds",
                 "Diabetes Canada. 2018 Clinical Practice Guidelines — Neuropathy (chap. 31) et Foot Care (chap. 32).",
                 "https://guidelines.diabetes.ca/cpg/chapter32"),
    "dc_cv": ("Diabète Canada (2018) : protection CV, lipides, ECG",
              "Diabetes Canada. 2018 Clinical Practice Guidelines — Cardiovascular Protection (chap. 23), Screening for the "
              "Presence of Cardiovascular Disease (chap. 24) et Dyslipidemia (chap. 25).",
              "https://guidelines.diabetes.ca/cpg/chapter23"),
    "dc_metf": ("Diabète Canada (2018) : effets de la metformine",
                "Diabetes Canada. 2018 Clinical Practice Guidelines — Pharmacologic Glycemic Management of Type 2 Diabetes in Adults "
                "(chap. 13; carence en vitamine B12 sous metformine).", "https://guidelines.diabetes.ca/cpg/chapter13"),
    "dc_foie": ("Diabète Canada (2025) : foie",
                "Diabetes Canada. Clinical Practice Guidelines — stéatose hépatique associée à une dysfonction métabolique chez la "
                "personne diabétique (chap. 42, 2025).", "https://guidelines.diabetes.ca/cpg/chapter42"),
    "htc2025": ("Hypertension Canada (2025)",
                "Goupil R, Tsuyuki RT, Santesso N, et al. Hypertension Canada guideline for the diagnosis and treatment of "
                "hypertension in adults in primary care. CMAJ 2025;197(20):E549-64.",
                "https://www.cmaj.ca/content/197/20/E549"),
    "htc2020": ("Hypertension Canada (2020)",
                "Rabi DM, McBrien KA, Sapir-Pichhadze R, et al. Hypertension Canada's 2020 comprehensive guidelines for the "
                "prevention, diagnosis, risk assessment, and treatment of hypertension in adults and children. Can J Cardiol "
                "2020;36(5):596-624.", "https://doi.org/10.1016/j.cjca.2020.02.086"),
    "ccs2021": ("SCC (2021) : dyslipidémie",
                "Pearson GJ, Thanassoulis G, Anderson TJ, et al. 2021 Canadian Cardiovascular Society Guidelines for the "
                "Management of Dyslipidemia for the Prevention of Cardiovascular Disease in Adults. Can J Cardiol "
                "2021;37(8):1129-50.", "https://doi.org/10.1016/j.cjca.2021.03.016"),
    "ata2014": ("ATA (2014) : hypothyroïdie",
                "Jonklaas J, Bianco AC, Bauer AJ, et al. Guidelines for the treatment of hypothyroidism: prepared by the "
                "American Thyroid Association task force on thyroid hormone replacement. Thyroid 2014;24(12):1670-751.",
                "https://doi.org/10.1089/thy.2014.0028"),
    "gecssp_thy": ("GÉCSSP (2019) : dysfonction thyroïdienne",
                   "Groupe d'étude canadien sur les soins de santé préventifs. Recommendation on screening adults for "
                   "asymptomatic thyroid dysfunction in primary care. CMAJ 2019;191(46):E1274-80.",
                   "https://doi.org/10.1503/cmaj.190395"),
    "gecssp_poumon": ("GÉCSSP (2016) : cancer du poumon",
                      "Groupe d'étude canadien sur les soins de santé préventifs. Recommendations on screening for lung "
                      "cancer. CMAJ 2016;188(6):425-32.", "https://doi.org/10.1503/cmaj.151421"),
    "ostcan2023": ("Ostéoporose Canada (2023)",
                   "Morin SN, Feldman S, Funnell L, et al. Clinical practice guideline for management of osteoporosis and "
                   "fracture prevention in Canada: 2023 update. CMAJ 2023;195(39):E1333-48.",
                   "https://doi.org/10.1503/cmaj.221647"),
    "kdigo2024": ("KDIGO (2024) : IRC",
                  "Kidney Disease: Improving Global Outcomes (KDIGO) CKD Work Group. KDIGO 2024 Clinical Practice Guideline for "
                  "the Evaluation and Management of Chronic Kidney Disease. Kidney Int 2024;105(4S):S117-314.",
                  "https://doi.org/10.1016/j.kint.2023.10.018"),
    "cas_cmfc": ("Choisir avec soin : médecine familiale",
                 "Choisir avec soin Canada — Collège des médecins de famille du Canada. Recommandations en médecine familiale "
                 "(examens et analyses de routine chez l'adulte asymptomatique, ECG de dépistage).",
                 "https://choisiravecsoin.org/recommandation/medecine-familiale/"),
    "cas_endo": ("Choisir avec soin : endocrinologie",
                 "Choisir avec soin Canada — Société canadienne d'endocrinologie et de métabolisme (T3 pour ajuster la "
                 "lévothyroxine).", "https://choisiravecsoin.org/recommandation/endocrinologie-et-metabolisme/"),
}

# --------------------------------------------------------------------------------------------------------- profil
# Section I (âge, sexe) est construite à part par page.py. Chaque case : (id, libellé, mémo « i » ou None, options).
# options : sexe ("F" ou "H" : la case n'apparaît que pour ce sexe) et detail (précision sous la case cochée).
PROFIL = [
    ("II", "Antécédents familiaux", [
        ("fam_ccr", "Cancer colorectal (ou adénome avancé) dans la famille", "précisez le degré de parenté : il fixe le test et l'âge de début", {
            "detail": {"nom": "ccr_niv", "legende": "Degré de parenté", "options": [
                ("leger1", "1 parent du 1er degré atteint à 60 ans ou plus"),
                ("leger2", "Parents du 2e ou du 3e degré seulement"),
                ("modere", "1 parent du 1er degré avant 60 ans, 2 du 1er degré, ou 1er et 2e degré du même côté"),
                ("genetique", "Plus important, ou syndrome génétique connu (Lynch, polypose)"),
            ], "nombre": {"nom": "ccr_age", "libelle": "Âge du plus jeune cas (facultatif)", "si": "modere"}}}),
        ("fam_sein", "Cancer du sein ou de l'ovaire dans la famille", None, {
            "detail": {"nom": "sein_niv", "legende": "Précision", "options": [
                ("un", "1 parent du 1er degré atteint d'un cancer du sein"),
                ("fort", "Plusieurs cas, cas avant 50 ans, cancer de l'ovaire ou du sein chez un homme, ou mutation BRCA connue"),
            ]}}),
        ("fam_prostate", "Risque élevé de cancer de la prostate : père ou frère atteint, ou ascendance africaine", None, {"sexe": "H"}),
        ("fam_cv", "Maladie cardiovasculaire précoce chez un parent du 1er degré (homme avant 55 ans, femme avant 65 ans)", None, {}),
        ("fam_hf", "Hypercholestérolémie familiale connue dans la famille", None, {}),
        ("fam_diabete", "Diabète chez un parent, un frère, une sœur ou un enfant", "ajoute 5 points au FINDRISC", {}),
        ("fam_hanche", "Fracture de la hanche chez un parent", "facteur du FRAX", {}),
        ("fam_aaa", "Anévrisme de l'aorte abdominale chez un parent du 1er degré", None, {}),
    ]),
    ("III", "Habitudes et milieu de vie", [
        ("tabac_actuel", "Fume actuellement", None, {}),
        ("tabac_20", "Fume ou a fumé pendant 20 ans ou plus (continus ou non)", "critère du dépistage du cancer du poumon (55 à 74 ans)", {}),
        ("jamais_actif", "N'a jamais eu d'activité sexuelle (aucun contact génital)", "retire le dépistage du col et des ITSS", {}),
        ("itss_fr", "Facteur de risque d'ITSS : nouveau partenaire ou plus d'un, ITSS récente, travail du sexe, partenaire à risque", None, {}),
        ("harsah", "Homme ayant des relations sexuelles avec des hommes (HARSAH)", None, {"sexe": "H"}),
        ("drogues", "Drogues par injection ou par inhalation", None, {}),
        ("sante", "Travailleur de la santé", None, {}),
        ("rpa", "Vit en résidence privée pour aînés (RPA)", None, {}),
        ("chsld", "Vit en CHSLD ou en ressource intermédiaire (RI-SAPA)", None, {}),
    ]),
    ("IV", "Maladies chroniques suivies", [
        ("db2", "Diabète de type 2", None, {
            "detail": {"nom": "db_metf", "legende": "Traitement", "case": ("metformine", "Prend de la metformine")}}),
        ("hta", "Hypertension artérielle", None, {}),
        ("dyslip", "Dyslipidémie traitée par une statine", None, {
            "detail": {"nom": "lip_niv", "legende": "Indication", "options": [
                ("primaire", "Prévention primaire"),
                ("secondaire", "Maladie cardiovasculaire établie"),
            ]}}),
        ("hypothyro", "Hypothyroïdie traitée par la lévothyroxine", None, {
            "detail": {"nom": "thy_niv", "legende": "Dose", "options": [
                ("stable", "Dose stable"),
                ("ajust", "Début ou changement de dose récent"),
            ]}}),
        ("irc", "Insuffisance rénale chronique (DFGe < 60 ou albuminurie)", None, {}),
        ("mcv", "Maladie cardiovasculaire établie (coronarienne, AVC ou ICT, artères périphériques)", None, {}),
    ]),
    ("V", "Autres conditions et antécédents personnels", [
        ("immuno", "Immunodépression (dont VIH et traitement immunosuppresseur)", None, {}),
        ("pneumo_te", "Asplénie, cirrhose, dialyse ou syndrome néphrotique, implant cochléaire, fuite de LCR ou itinérance",
         "risque très élevé d'infection à pneumocoque", {}),
        ("chronique", "Autre maladie chronique : cœur, poumon (MPOC, asthme suivi), foie ou alcoolisme, trouble neurologique ou cognitif, obésité morbide",
         "grippe, COVID-19 et pneumocoque", {}),
        ("osteo", "Ostéoporose diagnostiquée ou médicament pour prévenir les fractures", "suivi plutôt que dépistage", {}),
        ("fracture", "Fracture de fragilisation après 40 ans", None, {}),
        ("chutes", "Chute dans la dernière année, instabilité ou peur de tomber", None, {}),
        ("perso_ccr", "Antécédent personnel de cancer colorectal, de polypes ou de maladie inflammatoire de l'intestin", None, {}),
        ("perso_sein", "Antécédent personnel de cancer du sein", None, {"sexe": "F"}),
        ("hysterectomie", "Hystérectomie totale (col retiré) pour une cause bénigne", None, {"sexe": "F"}),
        ("esperance", "Espérance de vie de moins de 10 ans ou santé très fragile", "retire la plupart des dépistages de cancer", {}),
    ]),
]

# Libellés courts des cases et des précisions, pour la note à copier au dossier.
COURT = {
    "fam_ccr": "ATCD familial de cancer colorectal", "fam_sein": "ATCD familial de cancer du sein ou de l'ovaire",
    "fam_prostate": "risque élevé de cancer de la prostate", "fam_cv": "ATCD familial de MCV précoce",
    "fam_hf": "hypercholestérolémie familiale dans la famille", "fam_diabete": "ATCD familial de diabète",
    "fam_hanche": "fracture de la hanche chez un parent", "fam_aaa": "ATCD familial d'AAA",
    "tabac_actuel": "fume", "tabac_20": "tabagisme de 20 ans ou plus", "jamais_actif": "aucune activité sexuelle antérieure",
    "itss_fr": "facteur de risque d'ITSS", "harsah": "HARSAH", "drogues": "drogues par injection ou inhalation",
    "sante": "travailleur de la santé", "rpa": "vit en RPA", "chsld": "vit en CHSLD ou en RI",
    "db2": "diabète de type 2", "hta": "hypertension", "dyslip": "dyslipidémie sous statine",
    "hypothyro": "hypothyroïdie sous lévothyroxine", "irc": "IRC", "mcv": "maladie cardiovasculaire établie",
    "immuno": "immunodépression", "pneumo_te": "risque très élevé d'infection à pneumocoque", "chronique": "autre maladie chronique",
    "osteo": "ostéoporose", "fracture": "fracture de fragilisation", "chutes": "chute ou peur de tomber",
    "perso_ccr": "ATCD personnel de CCR, de polypes ou de MII", "perso_sein": "ATCD personnel de cancer du sein",
    "hysterectomie": "hystérectomie totale", "esperance": "espérance de vie de moins de 10 ans",
}
COURT_OPT = {
    "ccr_niv": {"leger1": "1er degré à 60 ans ou plus", "leger2": "2e ou 3e degré seulement", "modere": "risque modéré",
                "genetique": "risque génétique"},
    "sein_niv": {"un": "1 parent du 1er degré", "fort": "risque élevé"},
    "db_metf": {"metformine": "metformine"},
    "lip_niv": {"primaire": "prévention primaire", "secondaire": "prévention secondaire"},
    "thy_niv": {"stable": "dose stable", "ajust": "dose récemment modifiée"},
}

# Indicateurs dérivés, calculés par bilan.js (à garder en accord avec la fonction derives() de bilan.js).
DERIVES = {
    "F": "sexe féminin à la naissance", "H": "sexe masculin à la naissance",
    "col": "femme, sans hystérectomie totale, ayant déjà eu une activité sexuelle",
    "ccr_leger": "antécédent familial de CCR : 1er degré à 60 ans ou plus, ou 2e-3e degré seulement",
    "ccr_modere": "antécédent familial de CCR : risque modérément accru",
    "ccr_genet": "antécédent familial de CCR plus important ou syndrome génétique",
    "ccr_np": "antécédent familial de CCR coché sans précision",
    "sein_fort": "antécédent familial de cancer du sein ou de l'ovaire à risque élevé",
    "pneumo_eleve": "diabète, IRC ou autre maladie chronique (risque élevé d'infection à pneumocoque)",
    "vacc_gratuit": "65 ans et plus, maladie chronique (diabète, IRC, cœur, poumon, foie…), immunodépression, CHSLD, RI ou RPA, travailleur de la santé",
    "statine_prim": "statine en prévention primaire", "statine_sec": "statine en prévention secondaire (ou MCV établie)",
    "metformine": "prend de la metformine", "thyro_ajust": "lévothyroxine débutée ou ajustée récemment",
    "ne_1980": "né en 1980 ou après", "ne_1970": "né de 1970 à 1979", "ne_avant": "né avant 1970",
    "boomer": "né de 1950 à 1969", "dmo_tot": "femme de 40 à 64 ans ou homme de 40 à 69 ans",
    "aps_hors": "homme de 40 ans et plus hors de 55 à 69 ans (ou espérance de vie courte), sans risque élevé",
    "frax_fracture": "fracture de fragilisation à 50 ans ou plus, hors des âges cibles du FRAX",
    "vph_temp": "21 à 45 ans, sans immunodépression, hors HARSAH de 26 ans et moins",
    "aaa_f": "femme de 65 ans et plus, ou femme avec un antécédent familial d'AAA",
}

GROUPES = [("depistage", "Dépistage"), ("vaccin", "Vaccins (PIQ)"), ("suivi", "Suivi des maladies chroniques")]
MALADIES = {"db2": "Diabète de type 2", "hta": "Hypertension artérielle", "dyslip": "Dyslipidémie (statine)",
            "hypothyro": "Hypothyroïdie", "irc": "Insuffisance rénale chronique"}


FRACTURE_TX = ("Fracture de fragilisation antérieure : Ostéoporose Canada (2023) recommande un traitement après une fracture de la hanche "
               "ou d'une vertèbre, ou après 2 fractures ou plus, chez les 50 ans et plus.")


def R(id, groupe, theme, titre, freq, texte, src, si, pop, statut="faire", **kw):
    r = {"id": id, "groupe": groupe, "theme": theme, "titre": titre, "freq": freq, "texte": texte, "src": src, "si": si,
         "pop": pop, "statut": statut}
    r.update(kw)
    return r


REGLES = [
    # ================================================================================================ dépistage
    R("ta", "depistage", "Pression artérielle", "Mesurer la pression artérielle", "à chaque visite qui s'y prête",
      "MPAC-OS (mesure automatisée en clinique, patient seul) de préférence. Hypertension probable si ≥ 135/85 mmHg en "
      "MPAC-OS, ≥ 140/90 mmHg avec une autre mesure automatisée, ou ≥ 130/80 mmHg chez la personne diabétique; ≥ 180/110 mmHg "
      "pose le diagnostic. Sinon, confirmer par MAPA (jour ≥ 135/85 ou 24 h ≥ 130/80) ou par mesures à domicile (≥ 135/85). "
      "Hypertension Canada (2025) définit maintenant l'hypertension à ≥ 130/80 mmHg, mesurée de façon standardisée.",
      ["gbppc_hta", "htc2025"], {"aucun": ["hta", "db2"]}, "Tout adulte sans diagnostic d'hypertension (diabète : voir son suivi)"),
    R("poids", "depistage", "Poids", "Poids, taille et IMC; tour de taille si IMC de 25 à 34,9",
      "aux visites qui s'y prêtent, si la personne accepte d'en parler",
      "Demander d'abord la permission de discuter des enjeux liés au poids. Obésité abdominale si tour de taille ≥ 88 cm "
      "(femme) ou ≥ 102 cm (homme). IMC > 25 : rechercher les complications (hypertension, diabète, dyslipidémie, stéatose, "
      "apnée du sommeil, arthrose).", ["gbppc_obesite"], {}, "Tout adulte"),
    R("lipides", "depistage", "Risque cardiovasculaire", "Risque cardiovasculaire global et bilan lipidique",
      "bilan lipidique aux 5 ans, ou si l'état clinique change",
      "Calculatrice du MSSS et de l'INESSS (Framingham), avec la pression artérielle et un bilan lipidique non à jeun; refaire "
      "le bilan si le dernier date de plus de 5 ans ou si l'état clinique a changé (créatinine, glycémie ou HbA1c, TSH et ALT "
      "selon le contexte seulement). Statine à dose fixe modérée, en décision partagée, si risque ≥ 20 %, ou de 10 à 19,9 % "
      "avec LDL ≥ 3,5 mmol/L ou non-HDL ≥ 4,2 mmol/L; risque < 10 % : pas de médicament, refaire le calcul aux 5 ans. "
      "LDL ≥ 5,0 mmol/L : rechercher une hypercholestérolémie familiale. La Société canadienne de cardiologie (2021) recommande "
      "aussi de doser la Lp(a) une fois dans la vie (risque accru si ≥ 50 mg/dL ou ≥ 100 nmol/L).",
      ["gbppc_dyslip", "ccs2021"], {"age": [40, 75], "aucun": ["dyslip", "mcv", "db2"]}, "40 à 75 ans, sans statine ni maladie cardiovasculaire établie (diabète : voir son suivi)",
      dp=True, prevoir="Risque cardiovasculaire global et bilan lipidique",
      ajouts=[({"un": ["fam_cv", "fam_hf"]}, "Antécédent familial de maladie précoce ou d'hypercholestérolémie familiale : la Lp(a) est particulièrement utile.")]),
    R("lipides_jeune", "depistage", "Risque cardiovasculaire", "Risque cardiovasculaire : évaluation individualisée",
      "bilan lipidique selon le jugement",
      "Avant 40 ans, la calculatrice ne s'applique pas : évaluer le risque de façon individualisée en présence d'au moins un "
      "facteur de risque (tabac, hypertension, antécédent familial de maladie cardiovasculaire précoce, hypercholestérolémie "
      "familiale, IRC), avec un bilan lipidique non à jeun. LDL ≥ 5,0 mmol/L : rechercher une hypercholestérolémie familiale; "
      "la SCC (2021) recommande aussi la Lp(a) une fois dans la vie.",
      ["gbppc_dyslip", "ccs2021"], {"age": [18, 39], "un": ["tabac_actuel", "hta", "fam_cv", "fam_hf", "irc"], "aucun": ["dyslip", "mcv", "db2"]},
      "18 à 39 ans avec au moins un facteur de risque cardiovasculaire"),
    R("lipides_75", "depistage", "Risque cardiovasculaire", "Risque cardiovasculaire : évaluation individualisée",
      "selon l'état de santé",
      "Après 75 ans, la calculatrice ne s'applique pas : décider avec la personne selon son état de santé et ses préférences.",
      ["gbppc_dyslip"], {"age": [76, None], "aucun": ["dyslip", "mcv", "db2", "esperance"]}, "Plus de 75 ans, sans statine"),
    R("diabete", "depistage", "Diabète de type 2", "Dépistage du diabète de type 2 (FINDRISC)",
      "FINDRISC aux 3 à 5 ans; HbA1c selon le score",
      "Si la personne le souhaite, questionnaire FINDRISC : 0 à 14 points, pas de prise de sang (refaire le questionnaire aux "
      "3 à 5 ans); 15 à 20 points, HbA1c aux 5 ans; 21 points et plus, HbA1c aux 12 mois. HbA1c de 6,1 à 6,4 % : prédiabète, "
      "à investiguer; ≥ 6,5 % : diabète probable, à confirmer par un 2e test un autre jour. Diabète Canada propose plutôt un "
      "dépistage aux 3 ans dès 40 ans.", ["gbppc_db"], {"aucun": ["db2", "esperance"]}, "Tout adulte sans diabète ni prédiabète connu", dp=True,
      ajouts=[({"tous": ["fam_diabete"]}, "Antécédent familial : 5 points au FINDRISC (parent, frère, sœur ou enfant), 3 points (grand-parent, oncle, tante, cousin).")]),
    # Cancer colorectal
    R("ccr_moyen", "depistage", "Cancer colorectal", "RSOSi aux 2 ans", "aux 2 ans",
      "Risque moyen. Test immunochimique de recherche de sang occulte dans les selles (RSOSi) aux 2 ans, après une décision "
      "partagée (outil d'aide à la décision du MSSS). Test positif : coloscopie diagnostique (formulaire AH-702, indication IN5).",
      ["gbppc_ccr"], {"age": [50, 74], "aucun": ["fam_ccr", "perso_ccr", "esperance"]}, "50 à 74 ans, risque moyen",
      dp=True, prevoir="RSOSi aux 2 ans (risque moyen)"),
    R("ccr_leger", "depistage", "Cancer colorectal", "RSOSi aux 2 ans, dès 40 ans", "aux 2 ans",
      "Risque légèrement accru : un parent du 1er degré atteint à 60 ans ou plus (ou adénome avancé documenté), ou des parents "
      "du 2e ou du 3e degré seulement. RSOSi aux 2 ans dès 40 ans, après une décision partagée; test positif : coloscopie "
      "diagnostique (AH-702, IN5).", ["gbppc_ccr"], {"age": [40, 74], "tous": ["ccr_leger"], "aucun": ["perso_ccr", "esperance"]},
      "40 à 74 ans, antécédent familial léger", dp=True, prevoir="RSOSi aux 2 ans (antécédent familial léger)"),
    R("ccr_modere", "depistage", "Cancer colorectal", "Coloscopie aux 5 ans", "aux 5 ans",
      "Risque modérément accru : un parent du 1er degré atteint avant 60 ans, deux parents du 1er degré, ou un parent du "
      "1er et un du 2e degré du même côté de la famille. Coloscopie de dépistage aux 5 ans (AH-702, indication IN8), dès "
      "40 ans ou 10 ans avant l'âge du plus jeune cas s'il est plus précoce.", ["gbppc_ccr"],
      {"age": ["ccr_debut", 74], "tous": ["ccr_modere"], "aucun": ["perso_ccr", "esperance"]},
      "Dès 40 ans (ou 10 ans avant le plus jeune cas) jusqu'à 74 ans, antécédent familial modéré", dp=True,
      prevoir="Coloscopie aux 5 ans (antécédent familial modéré)"),
    R("ccr_genet", "depistage", "Cancer colorectal", "Orienter en conseil génétique", "à orienter",
      "Antécédents familiaux plus importants que le risque modérément accru, ou syndrome génétique connu (Lynch, polypose) : "
      "conseil génétique; ces personnes ne relèvent pas du dépistage habituel.", ["gbppc_ccr"],
      {"tous": ["ccr_genet"], "aucun": ["perso_ccr"]}, "Antécédent familial plus important ou syndrome génétique"),
    R("ccr_np", "depistage", "Cancer colorectal", "Préciser l'antécédent familial de cancer colorectal", "à préciser",
      "Le degré de parenté et l'âge au diagnostic fixent le test (RSOSi ou coloscopie) et l'âge de début (40 ou 50 ans, ou plus "
      "tôt).", ["gbppc_ccr"], {"tous": ["ccr_np"], "aucun": ["perso_ccr"]}, "Antécédent familial coché sans précision"),
    R("ccr_perso", "depistage", "Cancer colorectal", "Suivi en spécialité, pas de dépistage", "selon la spécialité",
      "Antécédent personnel de cancer colorectal, de polypes ou de maladie inflammatoire de l'intestin : surveillance en "
      "spécialité, hors du dépistage. Inviter la personne à aviser sa famille du risque.", ["gbppc_ccr"],
      {"tous": ["perso_ccr"]}, "Antécédent personnel de CCR, de polypes ou de MII"),
    # Cancer du sein
    R("sein", "depistage", "Cancer du sein", "Mammographie aux 2 ans (PQDCS)", "aux 2 ans",
      "La lettre d'invitation du PQDCS tient lieu d'ordonnance. Si la dernière mammographie date de plus de 2 ans, en chercher "
      "la raison et discuter des avantages, des inconvénients et des limites du dépistage. Refus du programme : mammographie "
      "sur ordonnance individuelle, aux 2 ans jusqu'à 74 ans.", ["gbppc_sein", "pqdcs"],
      {"sexe": "F", "age": [50, 74], "aucun": ["perso_sein", "esperance"]}, "Femmes de 50 à 74 ans", dp=True,
      prevoir="Mammographie aux 2 ans (PQDCS)",
      ajouts=[({"tous": ["fam_sein"]}, "Antécédent familial : il augmente la pertinence du dépistage, et un suivi particulier peut être recommandé même après un résultat normal.")]),
    R("sein_40", "depistage", "Cancer du sein", "Mammographie : en discuter selon le risque", "sur ordonnance individuelle",
      "Avant 50 ans, hors PQDCS : discuter du dépistage selon le risque personnel; une mammographie peut être prescrite par un "
      "médecin ou une IPS. L'INESSS (2025) recommande d'intégrer progressivement les femmes de 45 à 49 ans au PQDCS; en octobre "
      "2026, le MSSS disait vouloir d'abord améliorer le programme.", ["gbppc_sein", "inesss_sein"],
      {"sexe": "F", "age": [40, 49], "aucun": ["perso_sein"]}, "Femmes de 40 à 49 ans", dp=True,
      ajouts=[({"tous": ["fam_sein"]}, "Antécédent familial : la mammographie sur ordonnance devient plus pertinente.")]),
    R("sein_fort", "depistage", "Cancer du sein", "Évaluer le risque familial; conseil génétique si critères", "à orienter",
      "Plusieurs cas, cas avant 50 ans, cancer de l'ovaire ou du sein chez un homme, ou mutation BRCA connue dans la famille : "
      "estimer le risque et orienter en génétique selon les critères. Un risque élevé justifie un suivi particulier, plus "
      "précoce, en dehors du PQDCS.", ["gbppc_sein", "pqdcs"], {"tous": ["sein_fort"], "aucun": ["perso_sein"]},
      "Antécédent familial de cancer du sein ou de l'ovaire à risque élevé"),
    R("sein_perso", "depistage", "Cancer du sein", "Suivi oncologique, hors PQDCS", "selon l'équipe traitante",
      "Le PQDCS vise les personnes sans antécédent personnel de cancer du sein.", ["gbppc_sein"],
      {"sexe": "F", "tous": ["perso_sein"]}, "Antécédent personnel de cancer du sein"),
    # Col de l'utérus
    R("col_vph", "depistage", "Col de l'utérus", "Test VPH aux 5 ans", "aux 5 ans si négatif",
      "Premier test 3 ans après le dernier Pap négatif, puis aux 5 ans jusqu'à 65 ans s'il est négatif. VPH 16 ou 18 : "
      "colposcopie; autre génotype : selon la cytologie réflexe. Offert dans toutes les régions sauf Montréal (novembre 2026), "
      "où le Pap se fait aux 2 à 3 ans selon le laboratoire. Saignements ou symptômes : dépister, mais investiguer sans attendre le résultat.",
      ["gbppc_col_vph", "qc_col", "gbppc_col_pap"], {"age": [25, 65], "tous": ["col"]},
      "Personnes de 25 à 65 ans ayant un col, ayant déjà eu une activité sexuelle", dp=True, prevoir="Test VPH aux 5 ans",
      ajouts=[({"tous": ["immuno"]}, "Immunodépression : premier test VPH 1 an après le dernier Pap négatif.")]),
    R("col_pap", "depistage", "Col de l'utérus", "Pap aux 2 à 3 ans, seulement là où le test VPH n'est pas déployé",
      "aux 2 à 3 ans",
      "Le dépistage par test VPH commence à 25 ans. Là où il n'est pas encore offert (Montréal, en novembre 2026), le Pap reste "
      "indiqué dès 21 ans, aux 2 à 3 ans.", ["gbppc_col_pap", "qc_col"], {"age": [21, 24], "tous": ["col"]},
      "Personnes de 21 à 24 ans ayant un col, région sans test VPH"),
    # Poumon
    R("poumon", "depistage", "Cancer du poumon", "Tomodensitométrie à faible dose, chaque année", "chaque année",
      "Fume ou a fumé pendant au moins 20 ans (continus ou non). Discuter avec l'outil d'aide à la décision, puis remplir le "
      "formulaire AH-791_DT_9630 : le centre de coordination régional (CCSR) vérifie l'admissibilité (risque PLCOm2012norace "
      "≥ 2 % sur 6 ans, bon état de santé, pas de tomodensitométrie thoracique depuis 12 mois) et le consentement. La personne "
      "peut aussi s'adresser elle-même au CCSR. Fumeur actuel ou ayant cessé depuis moins de 6 mois : le CCSR offre un soutien à "
      "l'arrêt.", ["gbppc_poumon", "qc_poumon"], {"age": [55, 74], "tous": ["tabac_20"], "aucun": ["esperance"]},
      "55 à 74 ans ayant fumé 20 ans ou plus", dp=True, prevoir="Dépistage du cancer du poumon (TDM à faible dose)"),
    # AAA
    R("aaa", "depistage", "Anévrisme de l'aorte abdominale", "Échographie abdominale, une seule fois", "une fois",
      "Recommandation faible : décider avec la personne. Le tabagisme (actuel ou passé) et un antécédent familial d'AAA "
      "augmentent le risque d'anévrisme; l'hypertension, le diabète et la MPOC augmentent celui d'une réparation.",
      ["gbppc_aaa"], {"sexe": "H", "age": [65, 80], "aucun": ["esperance"]}, "Hommes de 65 à 80 ans", dp=True,
      prevoir="Échographie de l'aorte abdominale, une fois"),
    # Fractures
    R("frax_f", "depistage", "Fractures de fragilisation", "Risque de fracture : FRAX sans DMO d'abord", "aux 3 à 5 ans",
      "Outil d'aide à la décision du MSSS (FRAX canadien) : risque de fracture majeure à 10 ans < 10 % faible, de 10 à 19,9 % "
      "moyen, ≥ 20 % élevé. Si le risque le justifie (p. ex. ≥ 10 %) et que la personne envisage un médicament : "
      "ostéodensitométrie du col fémoral (pas si la dernière date de moins de 3 ans), puis FRAX avec DMO. Sans médicament : "
      "refaire le FRAX dans 3 ans (risque ≥ 10 %) ou 5 ans (< 10 %). Calcium et vitamine D surtout par l'alimentation : les "
      "suppléments seuls ne préviennent pas les fractures.", ["gbppc_fract", "ostcan2023"],
      {"sexe": "F", "age": [65, 90], "aucun": ["osteo"]}, "Femmes de 65 à 90 ans sans ostéoporose connue ni traitement",
      dp=True, prevoir="Risque de fracture (FRAX)",
      ajouts=[({"tous": ["fam_hanche"]}, "Fracture de la hanche chez un parent : facteur inclus dans le FRAX."),
              ({"tous": ["fracture"]}, FRACTURE_TX)]),
    R("frax_h", "depistage", "Fractures de fragilisation", "Risque de fracture : selon le jugement clinique", "à discuter",
      "Preuves très faibles chez l'homme de 70 ans et plus : le GÉCSSP recommande de ne pas dépister, le protocole médical "
      "national de l'INESSS de dépister. Si l'on dépiste : FRAX sans DMO d'abord, comme chez la femme.", ["gbppc_fract", "ostcan2023"],
      {"sexe": "H", "age": [70, None], "aucun": ["osteo"]}, "Hommes de 70 ans et plus",
      ajouts=[({"tous": ["fam_hanche"]}, "Fracture de la hanche chez un parent : facteur inclus dans le FRAX."),
              ({"tous": ["fracture"]}, FRACTURE_TX)]),
    R("frax_fracture", "depistage", "Fractures de fragilisation", "Fracture de fragilisation : évaluer le risque maintenant",
      "maintenant",
      "Une fracture récente (moins de 2 ans) n'est pas captée par les âges cibles : évaluer le risque (FRAX, ostéodensitométrie) "
      "selon le jugement clinique. Ostéoporose Canada (2023) recommande un traitement après une fracture de fragilisation de la "
      "hanche ou d'une vertèbre chez les 50 ans et plus.", ["gbppc_fract", "ostcan2023"], {"tous": ["frax_fracture"]},
      "50 ans et plus avec une fracture de fragilisation, hors des âges cibles"),
    R("osteo_suivi", "depistage", "Fractures de fragilisation", "Ostéoporose connue : suivi plutôt que dépistage",
      "selon le traitement",
      "Alendronate ou risédronate en 1er choix (acide zolédronique ou dénosumab sinon). Congé thérapeutique généralement après "
      "5 ans de bisphosphonate; ostéodensitométrie de contrôle possible 3 ans après l'arrêt, puis FRAX avec DMO.",
      ["gbppc_fract"], {"tous": ["osteo"]}, "Ostéoporose diagnostiquée ou traitée"),
    R("chutes", "depistage", "Fractures de fragilisation", "Évaluer le risque de chute", "maintenant",
      "Chute dans la dernière année, instabilité debout ou à la marche, ou peur de tomber : évaluer le risque (p. ex. en "
      "physiothérapie). Risque élevé : programme PIED (65 ans et plus, à domicile) ou Viactive (50 ans et plus).",
      ["gbppc_fract"], {"age": [50, None], "tous": ["chutes"]}, "50 ans et plus ayant chuté ou craignant de tomber"),
    # Prostate
    R("aps", "depistage", "Cancer de la prostate", "APS seulement sur demande, après une décision éclairée",
      "pas de dépistage systématique",
      "Ne pas offrir de dépistage systématique. Doser l'APS seulement si l'homme le demande après avoir reçu l'information sur "
      "les avantages et les risques (outil de l'INESSS), et s'il a une espérance de vie de plus de 10 ans.",
      ["gbppc_prostate", "inesss_aps"], {"sexe": "H", "age": [55, 69], "aucun": ["esperance", "fam_prostate"]},
      "Hommes de 55 à 69 ans sans risque élevé", dp=True),
    R("aps_fam", "depistage", "Cancer de la prostate", "APS : risque élevé, décision individualisée", "à discuter",
      "Un père ou un frère atteint (ou une ascendance africaine) place l'homme hors de la population cible de la fiche du MSSS, "
      "qui vise les hommes sans risque élevé : la décision est individualisée et peut commencer plus tôt (voir l'avis de "
      "l'INESSS).", ["gbppc_prostate", "inesss_aps"], {"sexe": "H", "age": [40, 74], "tous": ["fam_prostate"], "aucun": ["esperance"]},
      "Hommes à risque élevé", dp=True),
    # médication
    R("ordonnances", "depistage", "Médication", "Révision structurée des ordonnances", "selon la situation clinique",
      "Dès 65 ans, revoir les médicaments avec une méthode structurée ou des critères explicites, par le prescripteur ou le "
      "pharmacien, pour repérer ceux qui ne conviennent plus (recommandation forte, ligne directrice canadienne, 2026).",
      ["cfp_ordonnances"], {"age": [65, None]}, "65 ans et plus, si la personne prend des médicaments", dp=True),
    # ITSS
    R("itss", "depistage", "ITSS", "Facteurs de risque d'ITSS", "au moins 1 fois par année",
      "Évaluer les facteurs de risque (nouveau partenaire ou plus d'un, ITSS antérieure, HARSAH, travail du sexe, drogues par "
      "injection ou inhalation, partenaire à risque) et dépister selon le Guide québécois de dépistage des ITSS (tableau 3). "
      "Counseling préventif, avis aux partenaires, vaccins indiqués (VPH, hépatites A et B).", ["gbppc_itss", "guide_itss", "ccn_itss"],
      {"aucun": ["jamais_actif"]}, "Tout adulte ayant déjà eu une activité sexuelle",
      ajouts=[({"age": [26, 29]}, "De 26 à 29 ans, sexuellement actif : le Comité consultatif national sur les ITSS (2026) suggère de dépister "
                "aussi la chlamydia et la gonorrhée une fois par année, même sans autre facteur de risque.")]),
    R("itss_25", "depistage", "ITSS", "Chlamydia et gonorrhée (TAAN)", "au moins 1 fois par année",
      "Personne de 25 ans et moins sexuellement active : dépister la chlamydia et la gonorrhée (test d'amplification des acides "
      "nucléiques) au moins une fois par année, et répéter 3 à 6 mois après le traitement d'une infection.",
      ["guide_itss"], {"age": [18, 25], "aucun": ["jamais_actif"]}, "25 ans et moins, sexuellement actifs"),
    R("itss_fr", "depistage", "ITSS", "Dépistage selon les facteurs de risque", "au moins 1 fois par année",
      "Chlamydia, gonorrhée, syphilis et VIH; hépatites B et C selon les facteurs (drogues par injection ou inhalation, "
      "partenaire infecté, région endémique). HARSAH : tous les sites exposés; hépatite C si VIH ou prophylaxie préexposition. "
      "Évaluer l'indication d'une prophylaxie préexposition au VIH.", ["guide_itss"],
      {"un": ["itss_fr", "harsah", "drogues"]}, "Personnes ayant un facteur de risque d'ITSS"),
    # ================================================================================================ vaccins
    R("v_base", "vaccin", "Vaccination de base", "Vaccination de base à jour", "à vérifier",
      "Amorcer ou compléter la vaccination de base si elle est incomplète ou ne peut pas être prouvée (diphtérie-tétanos, "
      "rougeole-rubéole-oreillons, varicelle, poliomyélite), selon le PIQ.", ["piq", "gbppc_imm", "qc_rougeole"], {},
      "Tout adulte", cout="gratuit",
      ajouts=[({"tous": ["ne_1980"]}, "Né en 1980 ou après : 2 doses de vaccin contre la rougeole (RRO) documentées."),
              ({"tous": ["ne_1970"], "aucun": ["sante"]}, "Né de 1970 à 1979 : 1 dose de RRO suffit (2 doses avant un voyage hors du Canada)."),
              ({"tous": ["ne_1970", "sante"]}, "Né de 1970 à 1979, travailleur de la santé : 2 doses de RRO."),
              ({"tous": ["ne_avant"]}, "Né avant 1970 : considéré comme protégé contre la rougeole.")]),
    R("v_dt", "vaccin", "Diphtérie-tétanos", "Rappel dT unique à 50 ans (s'il n'a pas été reçu)", "une fois",
      "Une seule dose de rappel à 50 ans si la vaccination de base est complète : les rappels aux 10 ans ne sont plus "
      "recommandés. Plaie souillée : rappel plus tôt selon le PIQ. Le dcaT peut remplacer le dT.", ["qc_dt", "piq"],
      {"age": [50, None]}, "Adultes de 50 ans et plus", cout="gratuit", prevoir="Rappel dT unique"),
    R("v_grippe", "vaccin", "Grippe", "Vaccin contre la grippe", "chaque automne",
      "Gratuit à 65 ans et plus, en présence de certaines maladies chroniques (dont le diabète et les maladies cardiaques, "
      "pulmonaires, rénales ou hépatiques, le cancer et l'immunodépression), pour les résidents de CHSLD, de RI ou de RPA, les "
      "proches de personnes à risque et le personnel de la santé.", ["qc_grippe"], {"tous": ["vacc_gratuit"]},
      "65 ans et plus, maladie chronique, milieu de vie à risque, travailleur de la santé", cout="gratuit"),
    R("v_covid", "vaccin", "COVID-19", "Vaccin contre la COVID-19 (automne-hiver 2026-2027)", "1 dose cet automne",
      "Gratuit à 65 ans et plus, pour les personnes immunodéprimées, dialysées ou vivant avec certaines maladies chroniques, les "
      "résidents de CHSLD, de RI ou de RPA et le personnel de la santé. Sinon, offert moyennant des frais dès 12 ans.",
      ["qc_covid"], {"tous": ["vacc_gratuit"]}, "Mêmes groupes que la grippe", cout="gratuit"),
    R("v_pneumo_te", "vaccin", "Pneumocoque", "Pneumocoque : Pneu-C-20, 1 dose", "une fois, sans rappel",
      "Risque très élevé d'infection invasive (asplénie, immunodépression, cirrhose, insuffisance rénale terminale ou syndrome "
      "néphrotique, implant cochléaire, fuite de LCR, itinérance, drogues dures avec détérioration de l'état de santé) : "
      "Pneu-C-20 dès 18 ans.", ["msss_pneumo", "piq"], {"un": ["pneumo_te", "immuno"]},
      "18 ans et plus à risque très élevé", cout="gratuit"),
    R("v_pneumo_65", "vaccin", "Pneumocoque", "Pneumocoque : Pneu-C-21, 1 dose", "une fois, sans rappel",
      "Gratuit à 65 ans et plus (depuis le 3 novembre 2025), sauf si la personne a déjà reçu le Pneu-P à 65 ans ou plus, ou le "
      "Pneu-C-20 ou le Pneu-C-21 à tout âge. Nunavik et Terres-Cries-de-la-Baie-James : Pneu-C-20.", ["msss_pneumo", "piq"],
      {"age": [65, None], "aucun": ["pneumo_te", "immuno"]}, "65 ans et plus", cout="gratuit", prevoir="Pneumocoque : Pneu-C-21",
      pas_si=["v_pneumo_50"]),
    R("v_pneumo_50", "vaccin", "Pneumocoque", "Pneumocoque : Pneu-C-21, 1 dose", "une fois, sans rappel",
      "Risque élevé de 50 à 64 ans (diabète, IRC non terminale, maladie cardiaque ou pulmonaire, asthme suivi, maladie du foie "
      "ou alcoolisme, trouble qui gêne l'évacuation des sécrétions) : gratuit, sauf si la personne a déjà reçu le Pneu-P de 50 à "
      "64 ans ou le Pneu-C-20 ou le Pneu-C-21 à tout âge.", ["msss_pneumo", "piq"],
      {"age": [50, 64], "tous": ["pneumo_eleve"], "aucun": ["pneumo_te", "immuno"]}, "50 à 64 ans à risque élevé",
      cout="gratuit", prevoir="Pneumocoque : Pneu-C-21 (risque élevé)"),
    R("v_zona_immuno", "vaccin", "Zona", "Zona : Shingrix, 2 doses", "2 doses",
      "Gratuit dès 18 ans chez la personne immunodéprimée.", ["qc_zona", "piq"], {"tous": ["immuno"]},
      "18 ans et plus, immunodéprimés", cout="gratuit"),
    R("v_zona_71", "vaccin", "Zona", "Zona : Shingrix, 2 doses", "2 doses, à 2 à 12 mois d'intervalle",
      "Gratuit à 71 ans et plus (depuis le 1er février 2026), même après un zona. Pas de remboursement d'un vaccin payé.",
      ["qc_zona"], {"age": [71, None], "aucun": ["immuno"]}, "71 ans et plus", cout="gratuit", prevoir="Zona : Shingrix (gratuit)"),
    R("v_zona_50", "vaccin", "Zona", "Zona : Shingrix, 2 doses", "2 doses, à 2 à 12 mois d'intervalle",
      "Recommandé dès 50 ans, mais aux frais de la personne avant 71 ans.", ["qc_zona"],
      {"age": [50, 70], "aucun": ["immuno"]}, "50 à 70 ans", cout="payant", prevoir="Zona : Shingrix (recommandé, payant)"),
    R("v_vrs_75", "vaccin", "VRS", "VRS : 1 dose", "une seule fois, à l'automne",
      "Gratuit pour les 75 ans et plus en 2026-2027 (programme fédéral temporaire pour la communauté et les RPA de catégorie 1 "
      "ou 2; programme québécois pour les RPA de catégorie 3 ou 4). Une personne qui a déjà reçu une dose n'en a pas besoin "
      "d'une autre.", ["qc_vrs"], {"age": [75, None]}, "75 ans et plus", cout="gratuit", prevoir="VRS : 1 dose (gratuit)"),
    R("v_vrs_chsld", "vaccin", "VRS", "VRS : 1 dose", "une seule fois, à l'automne",
      "Gratuit dès 60 ans pour les résidents de CHSLD (ou maison des aînés) et de RI-SAPA.", ["qc_vrs"],
      {"age": [60, 74], "tous": ["chsld"]}, "60 ans et plus en CHSLD ou RI-SAPA", cout="gratuit"),
    R("v_vrs_payant", "vaccin", "VRS", "VRS : 1 dose, à considérer", "une fois",
      "Offert moyennant des frais dès 60 ans, et dès 18 ans en présence d'une condition qui augmente le risque de "
      "complications (maladie pulmonaire ou cardiaque importante, greffe). Gratuit à partir de 75 ans.", ["qc_vrs"],
      {"age": [60, 74], "un": ["chronique", "mcv", "immuno"], "aucun": ["chsld"]},
      "60 à 74 ans avec une maladie à risque", cout="payant",
      ajouts=[({"tous": ["immuno"]}, "Gratuit après une greffe de cellules souches ou une thérapie CAR-T dans les 2 dernières années, ou une greffe pulmonaire.")]),
    R("v_vrs_greffe", "vaccin", "VRS", "VRS : 1 dose, si greffe ou thérapie CAR-T", "une fois",
      "Gratuit dès 18 ans après une greffe de cellules souches hématopoïétiques ou une thérapie CAR-T dans les 2 dernières "
      "années, ou après une greffe pulmonaire. Payant pour les autres greffes d'organe et les autres conditions à risque.",
      ["qc_vrs"], {"age": [18, 59], "tous": ["immuno"], "aucun": ["chsld"]}, "18 à 59 ans, immunodéprimés"),
    R("v_vph_jeune", "vaccin", "VPH", "VPH, s'il n'a pas été reçu", "selon le PIQ",
      "Gratuit jusqu'à 20 ans; le nombre de doses dépend de l'âge et de l'état immunitaire (PIQ).", ["qc_vph", "piq"],
      {"age": [18, 20]}, "18 à 20 ans", cout="gratuit"),
    R("v_vph_harsah", "vaccin", "VPH", "VPH, s'il n'a pas été reçu", "selon le PIQ",
      "Gratuit pour les hommes de 26 ans et moins qui ont ou prévoient avoir des relations sexuelles avec des hommes.",
      ["qc_vph"], {"sexe": "H", "age": [21, 26], "tous": ["harsah"], "aucun": ["immuno"]}, "HARSAH de 21 à 26 ans", cout="gratuit"),
    R("v_vph_immuno", "vaccin", "VPH", "VPH, s'il n'a pas été reçu", "doses additionnelles selon le PIQ",
      "Gratuit de 21 à 45 ans en cas d'immunodépression ou d'infection par le VIH.", ["qc_vph", "piq"],
      {"age": [21, 45], "tous": ["immuno"]}, "21 à 45 ans immunodéprimés ou vivant avec le VIH", cout="gratuit"),
    R("v_vph_temp", "vaccin", "VPH", "VPH : à offrir (gratuité temporaire selon les stocks)", "selon le PIQ",
      "Depuis octobre 2024, une mesure temporaire offre gratuitement un vaccin contre les VPH aux adultes de 21 à 45 ans non "
      "vaccinés, jusqu'à épuisement des stocks; vérifier qu'elle est toujours offerte, sinon le vaccin est payant. Le bénéfice "
      "est maximal avant le début de l'activité sexuelle, mais demeure réel chez l'adulte.", ["qc_vph"],
      {"tous": ["vph_temp"]}, "21 à 45 ans (gratuité temporaire)", cout="gratuit"),
    R("v_hep", "vaccin", "Hépatites A et B", "Hépatites A et B, selon le statut vaccinal", "selon le PIQ",
      "Gratuit pour les personnes à risque selon le PIQ (p. ex. HARSAH, drogues par injection ou inhalation, partenaires "
      "multiples, ITSS récente).", ["piq", "gbppc_itss"], {"un": ["itss_fr", "harsah", "drogues"]},
      "Personnes ayant un facteur de risque d'ITSS", cout="gratuit",
      ajouts=[({"tous": ["harsah"]}, "HARSAH : vaccin contre la mpox selon les critères du PIQ.")]),
    # ================================================================================================ suivi
    R("db_a1c", "suivi", "Diabète de type 2", "HbA1c", "aux 3 mois; au moins aux 6 mois si stable à la cible",
      "Cible ≤ 7,0 % pour la plupart des personnes, à individualiser (plus souple chez la personne âgée fragile ou à risque "
      "d'hypoglycémie). Au moins aux 3 mois si la cible n'est pas atteinte ou si le traitement change.", ["dc_glyc"],
      {"tous": ["db2"]}, "Diabète de type 2", maladie="db2"),
    R("db_ta", "suivi", "Diabète de type 2", "Pression artérielle", "à chaque visite",
      "Cible < 130/80 mmHg chez la plupart des personnes diabétiques. Sans hypertension connue : une pression ≥ 130/80 mmHg suggère une hypertension (seuil du MSSS chez la personne diabétique).", ["dc_cv", "htc2025", "gbppc_hta"], {"tous": ["db2"]},
      "Diabète de type 2", maladie="db2"),
    R("db_rein", "suivi", "Diabète de type 2", "DFGe et RAC (rapport albumine/créatinine urinaire)", "chaque année",
      "Dès le diagnostic, puis chaque année. Reporter le test en présence d'une cause transitoire d'albuminurie ou de baisse "
      "du DFGe (infection, fièvre, exercice intense, insuffisance cardiaque décompensée); confirmer une albuminurie sur 2 des "
      "3 échantillons en 3 mois, sauf si le RAC est ≥ 20 mg/mmol. Référence en néphrologie : RAC ≥ 20 mg/mmol ou DFGe < 30.", ["dc_rein"], {"tous": ["db2"]}, "Diabète de type 2", maladie="db2"),
    R("db_oeil", "suivi", "Diabète de type 2", "Examen de la rétine", "aux 1 à 2 ans",
      "Dès le diagnostic, puis aux 1 à 2 ans en l'absence de rétinopathie, par un optométriste ou un ophtalmologiste (photographie "
      "du fond d'œil ou examen avec dilatation).", ["dc_oeil"], {"tous": ["db2"]}, "Diabète de type 2", maladie="db2"),
    R("db_pieds", "suivi", "Diabète de type 2", "Examen des pieds", "au moins 1 fois par année",
      "Neuropathie (monofilament de 10 g et diapason de 128 Hz au dos du gros orteil), peau, callosités, déformations, pouls et "
      "chaussures; plus souvent si le risque est élevé.", ["dc_pieds"], {"tous": ["db2"]}, "Diabète de type 2", maladie="db2"),
    R("db_lip", "suivi", "Diabète de type 2", "Statine et bilan lipidique", "bilan aux 1 à 3 ans sans traitement",
      "Statine recommandée dès 40 ans, ou avant 40 ans si le diabète dure depuis plus de 15 ans (et âge > 30 ans), en présence de "
      "complications microvasculaires ou d'autres facteurs de risque. Sans traitement hypolipémiant : bilan lipidique aux 1 à "
      "3 ans selon le risque.", ["dc_cv"], {"tous": ["db2"], "aucun": ["dyslip"]}, "Diabète de type 2 sans statine", maladie="db2"),
    R("db_ecg", "suivi", "Diabète de type 2", "ECG au repos", "aux 3 à 5 ans, si critères",
      "ECG de base, puis aux 3 à 5 ans si âge > 40 ans, diabète depuis plus de 15 ans (et âge > 30 ans), atteinte d'organe cible "
      "ou au moins un facteur de risque cardiovasculaire (tabac, hypertension, antécédent familial précoce, IRC, obésité, "
      "dysfonction érectile).", ["dc_cv"], {"tous": ["db2"]}, "Diabète de type 2", maladie="db2"),
    R("db_foie", "suivi", "Diabète de type 2", "AST, ALT et plaquettes (FIB-4)", "aux 1 à 2 ans si le risque est faible",
      "À considérer aussi en cas de prédiabète, même si les enzymes sont normales : dépiste la fibrose avancée du foie. FIB-4 < 1,3 : "
      "risque faible; de 1,3 à 2,67 : élastographie; ≥ 2,67 : hépatologie. Le guide du diabète calcule le FIB-4.",
      ["dc_foie"], {"tous": ["db2"]}, "Diabète de type 2", maladie="db2"),
    R("db_b12", "suivi", "Diabète de type 2", "Vitamine B12", "périodiquement",
      "La metformine double environ le risque de carence : doser la B12 périodiquement, et en présence de neuropathie.",
      ["dc_metf"], {"tous": ["db2", "metformine"]}, "Diabète traité par la metformine", maladie="db2"),
    R("hta_ta", "suivi", "Hypertension artérielle", "Pression artérielle", "aux 1 à 3 mois jusqu'à la cible, puis aux 6 à 12 mois",
      "Cible systolique < 130 mmHg (mesures standardisées) si le traitement est bien toléré; mesures à domicile utiles pour "
      "confirmer et suivre. Traitement initial : association à faible dose de 2 classes (IECA ou ARA, diurétique thiazidique ou "
      "apparenté, BCC dihydropyridine), idéalement en un seul comprimé.", ["htc2025"], {"tous": ["hta"]},
      "Hypertension artérielle", maladie="hta"),
    R("hta_lab", "suivi", "Hypertension artérielle", "Créatinine (DFGe) et potassium",
      "après un début ou un ajustement, puis selon la situation clinique",
      "Potassium et créatinine 1 à 2 semaines après le début ou l'ajustement d'un IECA ou d'un ARA (Diabète Canada), 2 à "
      "4 semaines après la spironolactone (Hypertension Canada), à surveiller surtout en cas d'IRC. Bilan initial s'il n'a pas "
      "été fait : électrolytes, créatinine, analyse d'urine, glycémie à jeun ou HbA1c, bilan lipidique et ECG; à refaire selon "
      "la situation clinique.", ["htc2025", "htc2020", "dc_rein"], {"tous": ["hta"]}, "Hypertension artérielle", maladie="hta"),
    R("lip_prim", "suivi", "Dyslipidémie", "Pas de bilan lipidique de contrôle; revoir l'adhésion et la tolérance",
      "à chaque renouvellement",
      "Approche du MSSS et de l'INESSS (statine à dose fixe modérée en prévention primaire) : ne pas répéter le bilan lipidique "
      "une fois la statine prescrite. ALT et CK seulement en présence de symptômes. La SCC (2021) propose plutôt un bilan après "
      "le début du traitement lorsqu'on vise une réponse.", ["gbppc_dyslip", "ccs2021", "cfp_statines"], {"tous": ["statine_prim"]},
      "Statine en prévention primaire", maladie="dyslip",
      ajouts=[({"age": [65, None]}, "Dès 65 ans : poursuivre la statine, sauf en fin de vie, où l'arrêt est suggéré. En discuter selon l'autonomie, "
                "la cognition, la fragilité, l'espérance de vie et les préférences (ligne directrice canadienne, 2026).")]),
    R("lip_sec", "suivi", "Dyslipidémie", "Bilan lipidique après le début ou un ajustement", "après chaque ajustement",
      "Maladie cardiovasculaire athérosclérotique : statine à forte intensité; si le LDL reste ≥ 1,8 mmol/L (ou non-HDL "
      "≥ 2,4 mmol/L, apoB ≥ 0,7 g/L) à la dose maximale tolérée, ajouter l'ézétimibe ou un inhibiteur de PCSK9. ALT et CK "
      "seulement en présence de symptômes.", ["ccs2021", "cfp_statines"], {"tous": ["statine_sec"]}, "Statine en prévention secondaire",
      maladie="dyslip",
      ajouts=[({"age": [65, None]}, "Dès 65 ans : poursuivre la statine, sauf en fin de vie, où l'arrêt est suggéré. En discuter selon l'autonomie, "
                "la cognition, la fragilité, l'espérance de vie et les préférences (ligne directrice canadienne, 2026).")]),
    R("thy_ajust", "suivi", "Hypothyroïdie", "TSH 6 à 8 semaines après le changement", "6 à 8 semaines après chaque changement",
      "Après le début, un changement de dose ou de marque de lévothyroxine : TSH 6 à 8 semaines plus tard, jusqu'à une valeur "
      "stable dans la cible; ensuite aux 6 mois, puis aux 12 mois.", ["ata2014"], {"tous": ["thyro_ajust"]},
      "Hypothyroïdie, dose récemment modifiée", maladie="hypothyro"),
    R("thy_stable", "suivi", "Hypothyroïdie", "TSH", "aux 6 mois, puis aux 12 mois",
      "Dose stable : TSH aux 6 mois, puis aux 12 mois; plus tôt en cas de symptômes, de changement de poids important, d'un "
      "nouveau médicament qui modifie l'absorption (fer, calcium) ou d'un projet de grossesse.", ["ata2014"],
      {"tous": ["hypothyro"], "aucun": ["thyro_ajust"]}, "Hypothyroïdie, dose stable", maladie="hypothyro"),
    R("irc", "suivi", "Insuffisance rénale chronique", "DFGe, RAC et potassium", "au moins 1 fois par année, plus souvent selon le stade",
      "Fréquence selon le DFGe et l'albuminurie (KDIGO 2024). Ajuster les doses des médicaments au DFGe. Cible de pression "
      "systolique < 130 mmHg (Hypertension Canada).", ["kdigo2024", "htc2025"], {"tous": ["irc"]},
      "Insuffisance rénale chronique", maladie="irc"),
    # ================================================================================================ non recommandé
    R("n_routine", "depistage", "Analyses de routine", "Prises de sang ou examens « de routine » sans indication", "",
      "Chez l'adulte asymptomatique sans facteur de risque, l'examen médical périodique ne comprend pas de bilan sanguin ni "
      "d'examens de routine : seulement ceux que le profil justifie.", ["cas_cmfc"], {}, "Tout adulte", statut="non"),
    R("n_ecg", "depistage", "ECG", "ECG de dépistage chez l'adulte asymptomatique à faible risque", "",
      "Pas d'ECG de dépistage sans symptôme ni facteur de risque cardiovasculaire important.", ["cas_cmfc"],
      {"aucun": ["db2", "hta", "mcv", "irc"]}, "Adultes asymptomatiques à faible risque", statut="non"),
    R("n_tsh", "depistage", "Thyroïde", "TSH de dépistage chez l'adulte asymptomatique", "",
      "Le GÉCSSP recommande de ne pas dépister la dysfonction thyroïdienne chez l'adulte asymptomatique (hors grossesse).",
      ["gecssp_thy"], {"aucun": ["hypothyro"]}, "Adultes asymptomatiques", statut="non"),
    R("n_t3", "suivi", "Hypothyroïdie", "T3 (totale ou libre) pour ajuster la lévothyroxine", "",
      "La TSH suffit pour ajuster la dose dans l'hypothyroïdie primaire.", ["cas_endo"], {"tous": ["hypothyro"]},
      "Hypothyroïdie traitée", statut="non"),
    R("n_ccr_jeune", "depistage", "Cancer colorectal", "Dépistage du cancer colorectal avant 50 ans (risque moyen)", "",
      "Sans antécédent familial ni personnel, le dépistage commence à 50 ans.", ["gbppc_ccr"],
      {"age": [40, 49], "aucun": ["fam_ccr", "perso_ccr"]}, "40 à 49 ans, risque moyen", statut="non"),
    R("n_ccr_75", "depistage", "Cancer colorectal", "Dépistage du cancer colorectal après 74 ans", "",
      "La population cible s'arrête à 74 ans.", ["gbppc_ccr"], {"age": [75, None], "aucun": ["perso_ccr"]}, "75 ans et plus",
      statut="non"),
    R("n_sein_75", "depistage", "Cancer du sein", "Mammographie systématique après 74 ans", "",
      "Le PQDCS n'invite plus après 74 ans; une mammographie reste possible sur ordonnance, selon l'état de santé et les "
      "préférences.", ["gbppc_sein"], {"sexe": "F", "age": [75, None], "aucun": ["perso_sein"]}, "Femmes de 75 ans et plus",
      statut="non"),
    R("n_col_jeune", "depistage", "Col de l'utérus", "Dépistage du cancer du col avant 21 ans", "",
      "Le test Pap commence à 21 ans (région sans test VPH) et le test VPH à 25 ans.", ["gbppc_col_pap", "gbppc_col_vph"],
      {"sexe": "F", "age": [18, 20]}, "Moins de 21 ans", statut="non"),
    R("n_col_65", "depistage", "Col de l'utérus", "Dépistage du cancer du col après 65 ans", "",
      "La population cible s'arrête à 65 ans.", ["gbppc_col_vph"], {"sexe": "F", "age": [66, None], "aucun": ["hysterectomie"]},
      "Plus de 65 ans", statut="non"),
    R("n_col_hyst", "depistage", "Col de l'utérus", "Dépistage du col après une hystérectomie totale pour une cause bénigne", "",
      "Sans col, le dépistage n'est plus indiqué (sauf antécédent de lésion de haut grade ou de cancer du col).",
      ["inspq_col"], {"sexe": "F", "tous": ["hysterectomie"]}, "Hystérectomie totale pour une cause bénigne", statut="non"),
    R("n_col_jamais", "depistage", "Col de l'utérus", "Dépistage du col sans activité sexuelle antérieure", "",
      "L'activité sexuelle (tout contact génital) est un critère d'inclusion; une personne qui préfère ne pas le préciser reste "
      "admissible.", ["gbppc_col_vph"], {"sexe": "F", "tous": ["jamais_actif"], "age": [21, 65]}, "Jamais active sexuellement",
      statut="non"),
    R("n_poumon_rx", "depistage", "Cancer du poumon", "Radiographie pulmonaire pour dépister le cancer du poumon", "",
      "Le dépistage se fait par tomodensitométrie à faible dose, jamais par radiographie.", ["gecssp_poumon"],
      {"un": ["tabac_20", "tabac_actuel"]}, "Fumeurs et anciens fumeurs", statut="non"),
    R("n_poumon_75", "depistage", "Cancer du poumon", "Dépistage du cancer du poumon après 74 ans", "",
      "La population cible s'arrête à 74 ans.", ["gbppc_poumon"], {"age": [75, None], "tous": ["tabac_20"]},
      "75 ans et plus", statut="non"),
    R("n_aaa_f", "depistage", "Anévrisme de l'aorte abdominale", "Dépistage de l'anévrisme de l'aorte chez la femme", "",
      "Recommandation forte : ne pas dépister les femmes, quel que soit l'âge.", ["gbppc_aaa"], {"tous": ["aaa_f"]},
      "Femmes", statut="non"),
    R("n_aaa_80", "depistage", "Anévrisme de l'aorte abdominale", "Dépistage de l'anévrisme de l'aorte après 80 ans", "",
      "Recommandation faible contre le dépistage après 80 ans.", ["gbppc_aaa"], {"sexe": "H", "age": [81, None]},
      "Hommes de plus de 80 ans", statut="non"),
    R("n_dmo", "depistage", "Fractures de fragilisation", "Ostéodensitométrie ou FRAX de dépistage à cet âge", "",
      "Ne pas dépister les femmes de 40 à 64 ans ni les hommes de 40 à 69 ans (sauf fracture de fragilisation ou autre facteur "
      "important, selon le jugement clinique).", ["gbppc_fract"], {"tous": ["dmo_tot"], "aucun": ["osteo", "fracture"]},
      "Femmes de 40 à 64 ans, hommes de 40 à 69 ans", statut="non"),
    R("n_aps", "depistage", "Cancer de la prostate", "APS pour dépister le cancer de la prostate", "",
      "En dehors de 55 à 69 ans (ou avec une espérance de vie de 10 ans ou moins), et sans risque élevé, le dosage de l'APS "
      "pour dépister n'est pas recommandé.", ["gbppc_prostate"], {"tous": ["aps_hors"]}, "Hommes hors de 55 à 69 ans",
      statut="non"),
    R("n_vhc", "depistage", "ITSS", "Dépistage de l'hépatite C chez les baby-boomers sans facteur de risque", "",
      "Au Québec, la naissance de 1950 à 1969 ne justifie pas à elle seule le dépistage de l'hépatite C.", ["inspq_vhc"],
      {"tous": ["boomer"], "aucun": ["drogues", "itss_fr"]}, "Nés de 1950 à 1969 sans facteur de risque", statut="non"),
    R("n_cancers", "depistage", "Cancers", "Dépistage des cancers avec une espérance de vie de moins de 10 ans", "",
      "Le bénéfice n'apparaît qu'après plusieurs années : la fiche de la prostate en fait une condition explicite, et le "
      "dépistage du poumon exige un bon état de santé général. Décider avec la personne pour le côlon et le sein.",
      ["gbppc_prostate", "gbppc_poumon"], {"tous": ["esperance"]}, "Espérance de vie de moins de 10 ans", statut="non"),
    R("n_pneumo", "vaccin", "Pneumocoque", "Pneumocoque de 18 à 49 ans pour un risque élevé", "",
      "Depuis novembre 2025, ce n'est plus recommandé ni gratuit (sauf au Nunavik et dans les Terres-Cries-de-la-Baie-James); "
      "le vaccin devient gratuit à 50 ans.", ["msss_pneumo"],
      {"age": [18, 49], "tous": ["pneumo_eleve"], "aucun": ["pneumo_te", "immuno"]}, "18 à 49 ans à risque élevé", statut="non"),
]


def verifie():
    """Contrôles de cohérence : identifiants uniques, sources connues, indicateurs connus."""
    ids = [r["id"] for r in REGLES]
    assert len(ids) == len(set(ids)), "identifiant de règle en double"
    cases = {c[0] for _, _, items in PROFIL for c in items}
    connus = cases | set(DERIVES)
    for r in REGLES:
        for s in r["src"]:
            assert s in SOURCES, (r["id"], s)
        conds = [r["si"]] + [a[0] for a in r.get("ajouts", [])]
        for c in conds:
            for k in ("tous", "un", "aucun"):
                for f in c.get(k, []):
                    assert f in connus, (r["id"], f)
        assert r["groupe"] in dict(GROUPES), r["id"]
        assert r["statut"] in ("faire", "non"), r["id"]
        if r["groupe"] == "suivi" and r["statut"] == "faire":
            assert r.get("maladie") in MALADIES, r["id"]
        for x in r.get("pas_si", []):
            assert x in ids, (r["id"], x)
    assert set(COURT) == cases, cases ^ set(COURT)
    details = {o["detail"]["nom"] for _, _, items in PROFIL for c in items for o in [c[3]] if "detail" in o}
    assert set(COURT_OPT) == details, details ^ set(COURT_OPT)
    return True


verifie()
