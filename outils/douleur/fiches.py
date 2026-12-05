# -*- coding: utf-8 -*-
"""Fiches posologiques du guide douleur (adulte, douleur aiguë ou chronique non cancéreuse; doses quotidiennes sauf mention).
Sources : monographies canadiennes (lues en décembre 2026), NeuPSIG 2025, Busse 2017, CDC 2022, avis de l'INESSS (couverture RAMQ).
Chaque fiche précise le statut RAMQ et la place de la molécule en co-analgésie."""

IMAO = "IMAO (y compris linézolide et bleu de méthylène IV) : contre-indiqué en association; attendre 14 jours après l'arrêt d'un IMAO"
SNC = ("benzodiazépines, gabapentinoïdes, alcool et autres dépresseurs du SNC : sédation profonde, dépression respiratoire, décès "
       "(mise en garde encadrée)")
OPI_CI = ("dépression respiratoire importante, asthme aigu ou grave, occlusion intestinale (y compris iléus paralytique), abdomen aigu, "
          "alcoolisme aigu, delirium tremens, troubles convulsifs, hypertension intracrânienne ou traumatisme crânien, IMAO (dans les "
          "14 jours), grossesse, travail et allaitement (monographie)")
OPI_SURV = ("constipation (laxatif d'emblée), nausées, somnolence, dépression respiratoire (surtout au début et après une hausse), "
            "tolérance, dépendance, mésusage; remettre de la naloxone; réévaluer douleur et fonction à chaque renouvellement")
OPI_ARRET = ("après un usage régulier, diminuer graduellement pour éviter le sevrage : environ 10 % par semaine après quelques semaines à "
             "quelques mois d'usage, environ 10 % par mois (ou plus lentement) après des années (CDC 2022); usage de quelques jours : arrêt "
             "simple")
AINS_CI = ("contre-indiqué : 3e trimestre de la grossesse, ulcère ou saignement digestif actif, maladie inflammatoire de l'intestin "
           "active, ClCr < 30 ml/min ou insuffisance rénale qui s'aggrave, insuffisance hépatique grave, insuffisance cardiaque grave, "
           "pontage coronarien (période périopératoire), asthme ou urticaire provoqués par l'AAS ou un autre AINS, hyperkaliémie; jamais "
           "avec un autre AINS (y compris topique)")
AINS_SURV = ("dyspepsie, saignement digestif (IPP si risque), créatinine et kaliémie (surtout avec IECA/ARA, diurétique ou chez l'âgé), "
             "tension artérielle, œdème")
INSCRIT = "inscrit à la Liste des médicaments de la RAMQ (selon les avis de l'INESSS; vérifier la Liste en vigueur)"

FICHES = {
# ---------------------------------------------------------------- non-opioïdes
"acet": dict(
    classe="analgésique et antipyrétique non opioïde",
    formes="comprimés 325, 500 mg; comprimés à libération prolongée 650 mg (Tylenol® Arthrite); solution orale; suppositoires",
    indications="douleur légère à modérée, fièvre",
    depart="500 à 1000 mg toutes les 4 à 6 heures au besoin; 650 à 1300 mg toutes les 8 heures (libération prolongée)",
    titration="aucune; prise à heures fixes plutôt qu'au besoin si la douleur est continue",
    habituelle="2 à 4 g/j",
    max="4 g/j toutes sources confondues (renvoi a); plus faible en cas d'alcoolisme chronique, de malnutrition ou de jeûne",
    ages="âgé : aucun ajustement nécessaire; 1er choix de l'American Geriatrics Society pour la douleur musculosquelettique légère à "
         "modérée (cité dans la monographie)",
    ih="IH : maladie hépatique chronique stable — utilisable sous surveillance, dose plus faible; contre-indiqué en IH grave ou active",
    ir="IR : aucun ajustement nécessaire",
    prise="avec ou sans nourriture; ne pas croquer la forme à libération prolongée",
    ci="hypersensibilité; IH grave. Warfarine : l'usage régulier de plus de 2 g/j peut élever le RIN",
    surveillance="hépatotoxicité en cas de surdose ou d'alcoolisme; comptabiliser les associations (codéine, tramadol) et les produits en "
                 "vente libre",
    arret="aucune précaution particulière",
    ramq=INSCRIT + " pour les formes orales courantes; aussi en vente libre",
    coanalgesie="s'associe à tous les autres analgésiques du tableau (AINS, adjuvants, opioïdes); association acétaminophène + AINS "
                "supérieure à chacun seul en douleur aiguë (dentaire, postopératoire)",
    refs=["mono_tylenol", "ada2024", "chou2016", "beers2023"]),
"ibu": dict(
    classe="AINS non sélectif (dérivé propionique)",
    formes="comprimés 200, 300, 400, 600 mg (200 mg en vente libre); suspension orale",
    indications="douleur légère à modérée, dysménorrhée, arthrose, polyarthrite rhumatoïde, fièvre",
    depart="200 à 400 mg toutes les 4 à 6 heures (vente libre); sur ordonnance, 400 mg toutes les 6 à 8 heures",
    titration="selon la réponse, en restant à la plus faible dose efficace",
    habituelle="1200 à 1600 mg/j en 3 ou 4 prises",
    max="1200 mg/j en vente libre; 2400 mg/j sur ordonnance (jusqu'à 3200 mg/j en rhumatologie, sous surveillance)",
    ages="âgé ou fragile : débuter à la dose la plus faible, durée la plus courte; IPP si usage prolongé (Beers 2023)",
    ih="IH : prudence; contre-indiqué en IH grave",
    ir="IR : éviter en IR modérée; contre-indiqué si ClCr < 30 ml/min",
    prise="avec de la nourriture ou du lait; prendre l'AAS à faible dose au moins 30 minutes avant ou 8 heures après l'ibuprofène",
    ci=AINS_CI + ". Interactions : AAS à faible dose (perte de l'effet antiplaquettaire), anticoagulants, ISRS/IRSN (saignement), "
                 "IECA/ARA + diurétique (« triple whammy »), lithium, méthotrexate",
    surveillance=AINS_SURV,
    arret="aucune précaution particulière",
    ramq=INSCRIT + " (comprimés sur ordonnance); aussi en vente libre",
    coanalgesie="avec l'acétaminophène (douleur aiguë, dentaire, postopératoire); avec un opioïde pour réduire la dose d'opioïde; jamais "
                "avec un autre AINS ni un AINS topique",
    refs=["mono_ibuprofene", "ada2024", "cnt2013", "lanza2009", "lapi2013"]),
"napro": dict(
    classe="AINS non sélectif (dérivé propionique)",
    formes="comprimés 250, 375, 500 mg; comprimés à libération entérique; naproxène sodique 220 mg (Aleve®, vente libre) et 275, 550 mg",
    indications="douleur légère à modérée, dysménorrhée, arthrose, polyarthrite rhumatoïde, spondylarthrite, goutte aiguë",
    depart="250 mg 3 fois par jour ou 375 mg 2 fois par jour; dysménorrhée et douleur aiguë : 500 mg, puis 250 mg toutes les 6 à 8 heures",
    titration="jusqu'à 500 mg 2 fois par jour selon la réponse",
    habituelle="500 à 1000 mg/j en 2 prises",
    max="1000 mg/j en usage prolongé (pas de gain au-delà); 1250 mg le 1er jour en douleur aiguë; 1500 mg/j pour de courtes périodes",
    ages="âgé : plus faible dose efficace; IPP si usage prolongé (Beers 2023)",
    ih="IH : réduire la dose; contre-indiqué en IH grave",
    ir="IR : éviter en IR modérée; contre-indiqué si ClCr < 30 ml/min",
    prise="avec de la nourriture",
    ci=AINS_CI + ". Interactions : anticoagulants, ISRS/IRSN, IECA/ARA + diurétique, lithium, méthotrexate",
    surveillance=AINS_SURV + "; profil cardiovasculaire plutôt neutre parmi les AINS (CNT 2013)",
    arret="aucune précaution particulière",
    ramq=INSCRIT + "; naproxène sodique 220 mg en vente libre",
    coanalgesie="comme l'ibuprofène : avec l'acétaminophène ou un opioïde; jamais avec un autre AINS",
    refs=["mono_naprosyn", "cnt2013", "lanza2009", "ada2024"]),
"cele": dict(
    classe="AINS inhibiteur sélectif de la COX-2",
    formes="capsules 100, 200 mg (génériques)",
    indications="arthrose, polyarthrite rhumatoïde, spondylarthrite ankylosante, douleur aiguë (≤ 7 jours), dysménorrhée",
    depart="arthrose : 200 mg une fois par jour (ou 100 mg 2 fois); douleur aiguë : 400 mg le 1er jour, puis 200 mg/j",
    titration="aucune en arthrose (pas de gain au-delà de 200 mg/j)",
    habituelle="200 mg/j",
    max="200 mg/j en arthrose et si maladie ou facteurs de risque cardiovasculaires; 400 mg/j en polyarthrite rhumatoïde et en douleur "
        "aiguë (au plus 7 jours) (renvoi c)",
    ages="âgé : débuter à la dose la plus faible; moins de toxicité digestive que les AINS non sélectifs",
    ih="IH modérée : réduire la dose de 50 %; contre-indiqué en IH grave",
    ir="IR : contre-indiqué si ClCr < 30 ml/min",
    prise="avec ou sans nourriture",
    ci=AINS_CI + "; allergie aux sulfamides. Métaboliseur lent du CYP2C9 : la moitié de la dose (au plus 100 mg/j en arthrose). "
                 "Fluconazole : réduire la dose",
    surveillance=AINS_SURV + "; risque cardiovasculaire analogue à celui des AINS non sélectifs à forte dose (CNT 2013)",
    arret="aucune précaution particulière",
    ramq=INSCRIT + " (célécoxibs génériques, décisions d'inscription de 2015 à 2022)",
    coanalgesie="avec l'acétaminophène (postopératoire); avec un IPP si risque digestif élevé (célécoxib + IPP : option la plus sûre pour "
                "le tube digestif, Lanza 2009); jamais avec un autre AINS",
    refs=["mono_celebrex", "cnt2013", "lanza2009", "inesss_celecoxib"]),
"diclot": dict(
    classe="AINS topique",
    formes="Pennsaid® : solution topique à 1,5 % (sur ordonnance); Voltaren Emulgel® : gel à 1,16 % et à 2,32 % (vente libre)",
    indications="Pennsaid® : gonarthrose symptomatique; Voltaren Emulgel® : douleur d'une blessure localisée (entorse, foulure, "
                "contusion), arthrose légère",
    depart="Pennsaid® : 40 gouttes 4 fois par jour ou 50 gouttes 3 fois par jour sur chaque genou atteint; Emulgel® 1,16 % : 3 à 4 "
           "applications par jour (2,32 % : 2 par jour)",
    titration="aucune",
    habituelle="dose de départ",
    max="Pennsaid® : 4 applications par jour par genou, au plus 3 mois; Emulgel® : au plus 7 jours sans avis médical (renvoi d)",
    ages="âgé : option privilégiée (faible exposition systémique), notamment pour le genou et la main",
    ih="IH : faible exposition systémique; prudence en IH grave",
    ir="IR : faible exposition systémique; prudence",
    prise="sur une peau intacte et propre; laisser sécher; se laver les mains; éviter douche et bain dans les 30 minutes (Pennsaid®)",
    ci="asthme, urticaire ou rhinite provoqués par l'AAS ou un autre AINS; 3e trimestre de la grossesse; peau lésée; jamais avec un AINS "
       "oral (contre-indiqué selon les monographies)",
    surveillance="irritation cutanée locale (sécheresse, rougeur); photosensibilité possible (éviter le soleil sur la zone traitée)",
    arret="aucune précaution particulière",
    ramq="non inscrit à la Liste de la RAMQ (Pennsaid® : refus pour motif de prix, INESSS 2004; Voltaren Emulgel® en vente libre) : à la "
         "charge du patient ou de son assureur privé (renvoi k)",
    coanalgesie="avec l'acétaminophène; avec un opioïde ou un adjuvant au besoin; jamais avec un AINS oral",
    refs=["mono_pennsaid", "mono_emulgel", "inesss_pennsaid", "acr2019", "oarsi2019", "qaseem2020"]),
# ---------------------------------------------------------------- co-analgésiques (adjuvants)
"dulox": dict(
    classe="IRSN",
    formes="capsules à libération retardée 30, 60 mg (génériques; Cymbalta® retiré du marché canadien)",
    indications="dépression, TAG, douleur neuropathique diabétique, fibromyalgie, douleur chronique lombaire, douleur arthrosique du genou",
    depart="30 mg une fois par jour pendant 1 à 2 semaines (meilleure tolérance digestive)",
    titration="→ 60 mg après 1 à 2 semaines",
    habituelle="60 mg/j",
    max="60 mg/j (aucun gain démontré au-delà, moins bien toléré); jusqu'à 120 mg/j possible en neuropathie diabétique (monographie)",
    ages="âgé : 30 mg au départ; hyponatrémie, chutes",
    ih="IH : contre-indiqué (toute insuffisance hépatique)",
    ir="IR : contre-indiqué si ClCr < 30 ml/min",
    prise="une fois par jour, avec ou sans nourriture; ne pas ouvrir ni croquer la capsule",
    ci=IMAO + "; inhibiteurs puissants du CYP1A2 (fluvoxamine, ciprofloxacine); thioridazine; consommation importante d'alcool. "
              "Inhibiteur modéré du CYP2D6. Tramadol, triptans : syndrome sérotoninergique",
    surveillance="nausées (transitoires), sécheresse buccale, somnolence, constipation, sudation; tension artérielle; saignement avec AINS "
                 "ou anticoagulant; hyponatrémie",
    arret="diminuer graduellement sur au moins 2 semaines (symptômes d'arrêt)",
    ramq=INSCRIT + " (génériques; voir le tableau des antidépresseurs)",
    coanalgesie="douleur neuropathique : ajout de prégabaline ou de gabapentine si réponse partielle (OPTION-DM); avec un AINS ou "
                "l'acétaminophène en arthrose et en lombalgie; prudence avec le tramadol et le tapentadol (sérotonine)",
    refs=["mono_apodulox", "neupsig2025", "tesfaye2022", "skljarevski2010", "acr2019"]),
"venla": dict(
    classe="IRSN",
    formes="capsules à libération prolongée 37,5, 75, 150 mg (Effexor XR® et génériques)",
    indications="dépression, TAG, anxiété sociale, trouble panique (aucune indication canadienne en douleur : usage hors indication)",
    depart="37,5 mg une fois par jour pendant 4 à 7 jours",
    titration="→ 75 mg, puis paliers de 75 mg toutes les 1 à 2 semaines",
    habituelle="150 à 225 mg/j (l'effet analgésique demande souvent ≥ 150 mg/j)",
    max="225 mg/j",
    ages="âgé : 37,5 mg au départ; tension artérielle, hyponatrémie",
    ih="IH : réduire la dose de 50 % (IH légère à modérée); plus encore en IH grave",
    ir="IR : réduire la dose de 25 à 50 %; 50 % en dialyse",
    prise="une fois par jour, avec de la nourriture; ne pas croquer",
    ci=IMAO + ". Tramadol, triptans : syndrome sérotoninergique",
    surveillance="nausées, sudation, tension artérielle (hausse dose-dépendante), insomnie, dysfonction sexuelle; saignement avec AINS; "
                 "toxicité en surdose plus élevée que les ISRS",
    arret="diminuer lentement (symptômes d'arrêt fréquents et marqués)",
    ramq=INSCRIT + " (génériques)",
    coanalgesie="douleur neuropathique : alternative à la duloxétine, ajout d'un ligand α2δ si réponse partielle",
    refs=["mono_effexor", "neupsig2025", "finnerup2015", "moulin2014"]),
"ami": dict(
    classe="antidépresseur tricyclique (amine tertiaire)",
    formes="comprimés 10, 25, 50, 75 mg (génériques)",
    indications="dépression (aucune indication canadienne en douleur : usage hors indication)",
    depart="10 mg au coucher (5 à 10 mg chez la personne âgée ou fragile)",
    titration="+10 à 25 mg toutes les 1 à 2 semaines selon l'effet et la tolérance",
    habituelle="25 à 75 mg au coucher",
    max="150 mg/j; prudence au-delà de 100 mg/j (mort subite d'origine cardiaque, NeuPSIG 2025) (renvoi e)",
    ages="âgé : à éviter (anticholinergique, chutes, confusion; Beers 2023; NeuPSIG 2025)",
    ih="IH : réduire la dose; contre-indiqué en IH grave",
    ir="IR : prudence; aucun ajustement précis",
    prise="au coucher (sédation)",
    ci=IMAO + "; infarctus récent, insuffisance cardiaque aiguë, troubles de conduction; IH grave. Inhibiteurs du CYP2D6 (fluoxétine, "
              "paroxétine, bupropion) : hausse des taux. QT",
    surveillance="ECG si > 50 ans, maladie cardiaque ou dose > 100 mg/j; sécheresse buccale, constipation, rétention urinaire, "
                 "somnolence, gain de poids, hypotension orthostatique; létal en surdose (prescrire de petites quantités si risque "
                 "suicidaire)",
    arret="diminuer graduellement sur 2 à 4 semaines (rebond cholinergique)",
    ramq=INSCRIT + " (génériques)",
    coanalgesie="douleur neuropathique : ajout de prégabaline si réponse partielle (OPTION-DM); fibromyalgie : faible dose au coucher; "
                "prudence avec le tramadol (sérotonine, convulsions)",
    refs=["mono_amitriptyline", "neupsig2025", "tesfaye2022", "beers2023", "eular2017"]),
"nortri": dict(
    classe="antidépresseur tricyclique (amine secondaire)",
    formes="capsules 10, 25 mg (Aventyl® et génériques)",
    indications="dépression (aucune indication canadienne en douleur : usage hors indication)",
    depart="10 mg au coucher (5 à 10 mg chez la personne âgée ou fragile)",
    titration="+10 à 25 mg toutes les 1 à 2 semaines",
    habituelle="25 à 75 mg au coucher",
    max="150 mg/j; prudence au-delà de 100 mg/j (renvoi e)",
    ages="âgé : moins anticholinergique et moins hypotenseur que l'amitriptyline, mais toujours à éviter (Beers 2023)",
    ih="IH : réduire la dose",
    ir="IR : prudence",
    prise="au coucher",
    ci=IMAO + "; phase de récupération d'un infarctus. Inhibiteurs du CYP2D6 : hausse des taux. QT",
    surveillance="comme l'amitriptyline, effets anticholinergiques moindres; ECG selon le risque; létal en surdose",
    arret="diminuer graduellement sur 2 à 4 semaines",
    ramq=INSCRIT,
    coanalgesie="alternative mieux tolérée à l'amitriptyline; ajout d'un ligand α2δ si réponse partielle",
    refs=["mono_aventyl", "neupsig2025", "moulin2014", "beers2023"]),
"gaba": dict(
    classe="anticonvulsivant, ligand α2δ (gabapentinoïde)",
    formes="capsules 100, 300, 400 mg; comprimés 600, 800 mg (génériques)",
    indications="épilepsie (aucune indication canadienne en douleur : usage hors indication)",
    depart="100 à 300 mg au coucher (âgé ou IR : 100 mg)",
    titration="+100 à 300 mg tous les 1 à 7 jours, en 3 prises",
    habituelle="1200 à 2400 mg/j en 3 prises",
    max="3600 mg/j, selon la clairance de la créatinine (renvoi f)",
    ages="âgé : débuter à 100 mg; étourdissements, chutes; ajuster à la fonction rénale",
    ih="IH : aucun ajustement (non métabolisée)",
    ir="IR (ClCr, ml/min) : ≥ 60 : 900 à 3600 mg/j en 3 prises; 30 à 59 : 400 à 1400 mg/j en 2 prises; 15 à 29 : 200 à 700 mg/j en 1 "
       "prise; < 15 : 100 à 300 mg/j; dose supplémentaire après l'hémodialyse",
    prise="3 fois par jour, avec ou sans nourriture; espacer de 2 heures d'un antiacide",
    ci="opioïdes : risque accru de décès lié aux opioïdes (Gomes 2017); autres dépresseurs du SNC",
    surveillance="somnolence, étourdissements, ataxie, œdème périphérique, gain de poids; mésusage (surtout si trouble lié aux "
                 "substances; Evoy 2017); idées suicidaires (anticonvulsivants)",
    arret="diminuer sur au moins 1 semaine (convulsions, sevrage)",
    ramq=INSCRIT,
    coanalgesie="douleur neuropathique : ajout d'un IRSN ou d'un tricyclique si réponse partielle; névralgie du trijumeau : ajout à la "
                "carbamazépine; avec un opioïde : réduire les doses et surveiller la sédation (renvoi f)",
    refs=["mono_neurontin", "neupsig2025", "gomes2017", "evoy2017", "moulin2014"]),
"prega": dict(
    classe="anticonvulsivant, ligand α2δ (gabapentinoïde)",
    formes="capsules 25, 50, 75, 150, 225, 300 mg (Lyrica® et génériques)",
    indications="douleur neuropathique (neuropathie diabétique, névralgie post-herpétique, lésion médullaire), fibromyalgie",
    depart="75 mg 2 fois par jour (25 à 50 mg au coucher si âgé ou fragile)",
    titration="→ 150 mg 2 fois par jour après 1 semaine; → 300 mg 2 fois par jour après 2 à 3 semaines si nécessaire",
    habituelle="150 à 300 mg/j (fibromyalgie : 300 à 450 mg/j)",
    max="600 mg/j (450 mg/j en fibromyalgie), selon la clairance de la créatinine (renvoi f)",
    ages="âgé : faibles doses; étourdissements, chutes, confusion; ajuster à la fonction rénale",
    ih="IH : aucun ajustement",
    ir="IR (ClCr, ml/min) : 30 à 60 : 75 à 300 mg/j; 15 à 30 : 25 à 150 mg/j; < 15 : 25 à 75 mg/j; dose supplémentaire après "
       "l'hémodialyse",
    prise="2 fois par jour (ou 3), avec ou sans nourriture",
    ci="opioïdes : risque accru de décès lié aux opioïdes (Gomes 2018); autres dépresseurs du SNC",
    surveillance="étourdissements, somnolence, œdème, gain de poids, vision trouble; mésusage (Evoy 2017); idées suicidaires",
    arret="diminuer sur au moins 1 semaine",
    ramq=INSCRIT + " (prégabalines génériques, décisions d'inscription de 2016 à 2021)",
    coanalgesie="douleur neuropathique : ajout de duloxétine ou d'amitriptyline si réponse partielle (OPTION-DM); avec un opioïde : "
                "réduire les doses et surveiller la sédation",
    refs=["mono_lyrica", "neupsig2025", "tesfaye2022", "gomes2018", "evoy2017", "inesss_pregabaline"]),
"carba": dict(
    classe="anticonvulsivant (bloqueur des canaux sodiques)",
    formes="comprimés 200 mg; comprimés croquables 100, 200 mg; comprimés à libération contrôlée 200, 400 mg (Tegretol® CR); suspension",
    indications="épilepsie, manie aiguë, névralgie du trijumeau",
    depart="100 mg 2 fois par jour (névralgie du trijumeau)",
    titration="+200 mg/j au plus, selon la douleur",
    habituelle="200 à 800 mg/j en 2 à 4 prises (ou 2 prises en libération contrôlée)",
    max="1200 mg/j; tenter de réduire la dose tous les 3 mois au plus (rémissions spontanées)",
    ages="âgé : hyponatrémie, confusion, ataxie; doses plus faibles",
    ih="IH : contre-indiqué en cas d'antécédents de maladie hépatique",
    ir="IR : prudence",
    prise="avec de la nourriture",
    ci="dépression médullaire, bloc AV, porphyrie, IMAO, hypersensibilité aux tricycliques, itraconazole et voriconazole. Inducteur "
       "puissant (CYP3A4 et autres) : baisse des taux de nombreux médicaments (contraceptifs hormonaux, anticoagulants oraux directs, "
       "warfarine, certains opioïdes); HLA-B*1502 et HLA-A*3101 (renvoi g)",
    surveillance="FSC, bilan hépatique, sodium au départ puis périodiquement; éruptions cutanées graves (SJS/NET, DRESS) surtout les "
                 "premiers mois; somnolence, étourdissements, diplopie",
    arret="diminuer graduellement",
    ramq=INSCRIT,
    coanalgesie="névralgie du trijumeau : ajout de gabapentine, de prégabaline, de lamotrigine ou de baclofène si réponse partielle (EAN "
                "2019); attention aux interactions avec les autres analgésiques métabolisés par le CYP3A4",
    refs=["mono_tegretol", "ean2019"]),
"cyclo": dict(
    classe="relaxant musculaire à action centrale (structure tricyclique)",
    formes="comprimés 10 mg (génériques; Flexeril®)",
    indications="spasme musculaire associé à une affection musculosquelettique aiguë et douloureuse, en complément du repos et de la "
                "physiothérapie",
    depart="5 à 10 mg au coucher ou 3 fois par jour",
    titration="selon l'effet et la sédation",
    habituelle="20 à 40 mg/j en 2 à 4 prises",
    max="60 mg/j; au plus 2 à 3 semaines (renvoi h)",
    ages="âgé : à éviter (anticholinergique, sédation, chutes; Beers 2023)",
    ih="IH : non recommandé en IH modérée à grave; 5 mg au départ en IH légère",
    ir="IR : prudence",
    prise="avec ou sans nourriture; au coucher si sédation",
    ci=IMAO + "; phase aiguë après un infarctus, arythmies, bloc ou troubles de conduction, insuffisance cardiaque, hyperthyroïdie. "
              "Tramadol, IRSN, ISRS : syndrome sérotoninergique",
    surveillance="somnolence, sécheresse buccale, étourdissements; conduite automobile",
    arret="aucune précaution particulière après un usage court",
    ramq=INSCRIT + " (génériques, décisions d'inscription de 2011 à 2020)",
    coanalgesie="lombalgie aiguë avec spasme : avec un AINS, quelques jours (bénéfice faible à court terme, Cashin 2021); éviter avec les "
                "opioïdes et autres sédatifs",
    refs=["mono_cyclobenzaprine", "cashin2021", "qaseem2017", "beers2023", "inesss_cyclobenzaprine"]),
# ---------------------------------------------------------------- opioïdes
"codeine": dict(
    classe="opioïde faible (promédicament activé en morphine par le CYP2D6)",
    formes="comprimés acétaminophène 300 mg + codéine 15, 30 ou 60 mg (Tylenol® no 2, 3, 4; Emtec-30®); codéine 15, 30 mg; Codeine "
           "Contin® (libération contrôlée) 50, 100, 150, 200 mg; association 8 mg + acétaminophène en vente libre (derrière le comptoir)",
    indications="douleur légère à modérée (aiguë); Codeine Contin® : douleur chronique assez intense pour un traitement continu",
    depart="acétaminophène 300 mg + codéine 30 mg : 1 à 2 comprimés toutes les 4 à 6 heures au besoin",
    titration="aucune en douleur aiguë; Codeine Contin® : 50 mg toutes les 12 heures, ajustement après 2 jours ou plus",
    habituelle="30 à 60 mg toutes les 4 à 6 heures; Codeine Contin® : 50 à 300 mg toutes les 12 heures",
    max="360 mg/j de codéine (12 comprimés d'Emtec-30®, soit 54 mg d'équivalent morphine) et 4 g/j d'acétaminophène; Codeine Contin® : "
        "600 mg/j (90 mg d'équivalent morphine). Douleur aiguë : au plus 7 jours (renvoi i)",
    ages="âgé : réduire la dose; constipation, confusion",
    ih="IH : prudence, dose plus faible",
    ir="IR : réduire la dose (métabolites actifs); à éviter en IR grave",
    prise="avec de la nourriture si nausées",
    ci=OPI_CI + "; métaboliseurs ultrarapides du CYP2D6; moins de 18 ans après une amygdalectomie ou une adénoïdectomie. " + SNC +
       ". Inhibiteurs du CYP2D6 (fluoxétine, paroxétine, bupropion) : effet analgésique réduit",
    surveillance=OPI_SURV + "; effet imprévisible (CYP2D6, renvoi j)",
    arret=OPI_ARRET,
    ramq=INSCRIT + " (associations acétaminophène-codéine, codéine, Codeine Contin®); formulation en vente libre non couverte",
    coanalgesie="déjà associée à l'acétaminophène (compter l'acétaminophène total); douleur dentaire : inférieure à l'association "
                "ibuprofène + acétaminophène (ADA 2024)",
    refs=["mono_emtec", "mono_codeinecontin", "ada2024", "cdc2022", "busse2017"]),
"trama": dict(
    classe="opioïde faible à double action (agoniste μ et inhibiteur de la recapture de la sérotonine et de la noradrénaline)",
    formes="comprimés tramadol 37,5 mg + acétaminophène 325 mg (Tramacet® et génériques); tramadol 50 mg (Ultram®); libération "
           "prolongée : Zytram XL® 75 à 400 mg, Durela®, Ralivia®, Tridural®",
    indications="douleur modérée à modérément grave (aiguë : association avec l'acétaminophène; chronique : formes à libération "
                "prolongée)",
    depart="tramadol-acétaminophène : 1 à 2 comprimés toutes les 4 à 6 heures au besoin; Zytram XL® : 150 mg une fois par jour",
    titration="Zytram XL® : hausses graduelles (comprimés de 75 et 100 mg), espacées d'environ 7 jours",
    habituelle="tramadol-acétaminophène : 4 à 8 comprimés/j; Zytram XL® : 150 à 300 mg/j",
    max="tramadol-acétaminophène : 8 comprimés/j (300 mg de tramadol), au plus 7 jours en douleur aiguë; Zytram XL® : 400 mg/j",
    ages="âgé : débuter au bas de l'intervalle; prudence accrue après 75 ans (monographies); hyponatrémie, convulsions, confusion "
         "(Beers 2023)",
    ih="IH grave (Child-Pugh C) : contre-indiqué (Tramacet® et Zytram XL®); IH légère à modérée : Zytram XL® 150 mg/j au départ, "
       "hausses prudentes",
    ir="IR grave (ClCr < 30 ml/min) : contre-indiqué (Tramacet® et Zytram XL®); IR légère à modérée : Zytram XL® 150 mg/j au départ",
    prise="avec ou sans nourriture; ne pas croquer les formes à libération prolongée",
    ci=OPI_CI + "; métaboliseurs ultrarapides du CYP2D6. " + SNC + ". ISRS, IRSN, tricycliques, triptans, cyclobenzaprine : syndrome "
       "sérotoninergique et baisse du seuil convulsif",
    surveillance=OPI_SURV + "; convulsions, hypoglycémie, hyponatrémie; effet variable (CYP2D6, renvoi j)",
    arret=OPI_ARRET,
    ramq="non inscrit à la Liste de la RAMQ (Tramacet® : refus pour motif de prix, INESSS 2007; Tridural®, Ralivia® et Zytram XL® : refus "
         "pour motif de valeur thérapeutique, 2008) : à la charge du patient ou de son assureur privé (renvoi k)",
    coanalgesie="déjà associé à l'acétaminophène dans Tramacet® (compter l'acétaminophène total); avec un AINS au besoin; éviter avec un "
                "IRSN, un ISRS ou un tricyclique",
    refs=["mono_tramacet", "mono_zytram", "inesss_tramacet", "inesss_tridural", "beers2023", "busse2017"]),
"tapen": dict(
    classe="opioïde fort à double action (agoniste μ et inhibiteur de la recapture de la noradrénaline)",
    formes="comprimés à libération immédiate 50, 75, 100 mg (Nucynta® IR); libération prolongée 50 à 250 mg (Nucynta® ER)",
    indications="douleur aiguë modérée à grave (IR); douleur chronique assez intense pour un traitement continu (ER)",
    depart="50 à 100 mg toutes les 4 à 6 heures au besoin (IR)",
    titration="selon la douleur",
    habituelle="50 à 100 mg toutes les 4 à 6 heures",
    max="700 mg le 1er jour, puis 600 mg/j (300 mg de tapentadol ≈ 90 mg d'équivalent morphine); douleur aiguë : au plus 7 jours",
    ages="âgé : débuter à la dose la plus faible",
    ih="IH légère : aucun ajustement; IH modérée : 50 mg au départ, au plus toutes les 8 heures (3 doses/24 h); contre-indiqué en IH "
       "grave",
    ir="IR : contre-indiqué si ClCr < 30 ml/min",
    prise="avec ou sans nourriture",
    ci=OPI_CI + ". " + SNC + ". ISRS, IRSN, tricycliques, triptans : syndrome sérotoninergique",
    surveillance=OPI_SURV + "; convulsions; un peu moins de constipation que les agonistes μ purs",
    arret=OPI_ARRET,
    ramq="non inscrit à la Liste de la RAMQ (refus d'inscription, INESSS 2011 et 2012; forme à libération prolongée : décision du ministre "
         "de ne pas l'inscrire, 13 décembre 2018) : à la charge du patient ou de son assureur privé (renvoi k)",
    coanalgesie="avec l'acétaminophène ou un AINS; éviter avec un IRSN ou un tricyclique",
    refs=["mono_nucynta", "inesss_nucynta", "cdc2022", "busse2017"]),
"morph": dict(
    classe="opioïde fort (agoniste μ)",
    formes="comprimés à libération immédiate 5, 10, 20, 30 mg et solution orale (Statex® et génériques); libération prolongée (M-Eslon®, "
           "MS Contin®, Kadian®); injectable",
    indications="douleur assez intense pour nécessiter un opioïde fort",
    depart="5 à 10 mg toutes les 4 heures au besoin (naïf aux opioïdes; la moitié si ≥ 50 ans ou IR)",
    titration="selon la douleur; douleur chronique : hausses lentes, réévaluer avant de dépasser 50 mg d'équivalent morphine par jour",
    habituelle="10 à 30 mg toutes les 4 heures (libération immédiate)",
    max="aucun plafond pharmacologique; douleur chronique : < 50 mg/j de préférence et < 90 mg/j (Busse 2017); douleur aiguë : 3 jours ou "
        "moins, au plus 7 (renvoi i)",
    ages="âgé : débuter à la moitié de la dose; constipation, confusion, chutes",
    ih="IH : réduire la dose et espacer",
    ir="IR : à éviter en IR modérée à grave (accumulation de métabolites actifs, morphine-6-glucuronide et morphine-3-glucuronide)",
    prise="avec ou sans nourriture",
    ci=OPI_CI.replace("grossesse, travail et allaitement", "travail et accouchement") + ". " + SNC,
    surveillance=OPI_SURV,
    arret=OPI_ARRET,
    ramq=INSCRIT,
    coanalgesie="toujours avec un non-opioïde (acétaminophène, AINS) pour réduire la dose d'opioïde; éviter d'ajouter un gabapentinoïde ou "
                "une benzodiazépine",
    refs=["mono_statex", "busse2017", "cdc2022"]),
"hydromo": dict(
    classe="opioïde fort (agoniste μ)",
    formes="comprimés 1, 2, 4, 8 mg et solution orale (Dilaudid® et génériques); libération prolongée (Hydromorph Contin®); injectable",
    indications="douleur assez intense pour nécessiter un opioïde fort",
    depart="2 à 4 mg toutes les 4 à 6 heures au besoin selon la monographie; 1 à 2 mg chez la personne naïve aux opioïdes, âgée ou "
           "fragile (pratique courante)",
    titration="selon la douleur; douleur chronique : réévaluer avant de dépasser 10 mg/j (≈ 50 mg d'équivalent morphine)",
    habituelle="2 à 4 mg toutes les 4 à 6 heures",
    max="aucun plafond pharmacologique; douleur chronique : < 90 mg d'équivalent morphine par jour (18 mg d'hydromorphone, facteur ×5) "
        "(Busse 2017); douleur aiguë : 3 jours ou moins, au plus 7",
    ages="âgé : débuter à faible dose (0,5 à 1 mg)",
    ih="IH : débuter à 25 à 50 % de la dose habituelle selon le degré d'atteinte; autre analgésique recommandé en IH grave",
    ir="IR : 50 % de la dose en IR modérée, 25 % en IR grave; souvent préférée à la morphine en IR",
    prise="avec ou sans nourriture",
    ci=OPI_CI + ". " + SNC,
    surveillance=OPI_SURV + "; puissance élevée : erreurs de conversion (5 fois la morphine)",
    arret=OPI_ARRET,
    ramq=INSCRIT,
    coanalgesie="avec un non-opioïde pour réduire la dose; éviter d'ajouter un gabapentinoïde ou une benzodiazépine",
    refs=["mono_dilaudid", "busse2017", "cdc2022"]),
"oxy": dict(
    classe="opioïde fort (agoniste μ)",
    formes="comprimés à libération immédiate 5, 10, 20 mg (Supeudol® et génériques); associations oxycodone + acétaminophène (Percocet®); "
           "libération contrôlée (OxyNEO®); oxycodone + naloxone (Targin®)",
    indications="douleur assez intense pour nécessiter un opioïde",
    depart="5 ou 10 mg toutes les 6 heures au besoin (naïf aux opioïdes; 5 mg si âgé ou fragile)",
    titration="selon la douleur; douleur chronique : réévaluer avant de dépasser 30 à 35 mg/j (≈ 50 mg d'équivalent morphine)",
    habituelle="5 à 10 mg toutes les 4 à 6 heures",
    max="aucun plafond pharmacologique; douleur chronique : < 90 mg d'équivalent morphine par jour (60 mg d'oxycodone, facteur ×1,5) "
        "(Busse 2017); douleur aiguë : 3 jours ou moins, au plus 7",
    ages="âgé : débuter à faible dose",
    ih="IH (tout degré) : débuter au tiers ou à la moitié de la dose habituelle",
    ir="IR (tout degré) : débuter au tiers ou à la moitié de la dose habituelle",
    prise="avec ou sans nourriture",
    ci=OPI_CI + ". " + SNC + ". Inhibiteurs du CYP3A4 (clarithromycine, azolés, ritonavir) : hausse des taux; inducteurs (carbamazépine, "
                             "rifampicine) : baisse",
    surveillance=OPI_SURV,
    arret=OPI_ARRET,
    ramq=INSCRIT + " (libération immédiate; vérifier la Liste pour les formes à libération contrôlée et Targin®)",
    coanalgesie="avec un non-opioïde pour réduire la dose (Percocet® : compter l'acétaminophène total); éviter d'ajouter un gabapentinoïde",
    refs=["mono_supeudol", "busse2017", "cdc2022"]),
"bupre": dict(
    classe="opioïde (agoniste partiel μ), voie transdermique",
    formes="timbres 5, 10, 15, 20 µg/h, changés tous les 7 jours (BuTrans®)",
    indications="douleur chronique modérée assez intense pour un traitement continu, chez l'adulte; pas en douleur aiguë",
    depart="5 µg/h (naïf aux opioïdes ou < 30 mg d'équivalent morphine par jour); 10 µg/h si 30 à 80 mg",
    titration="ajuster au plus tôt après 3 jours (habituellement après 7 jours), par paliers de 5 à 10 µg/h",
    habituelle="5 à 20 µg/h",
    max="20 µg/h (allongement du QT au-delà) (renvoi l)",
    ages="âgé : aucun ajustement nécessaire; profil intéressant (pas d'accumulation rénale)",
    ih="IH : contre-indiqué en IH grave; prudence en IH modérée",
    ir="IR : aucun ajustement nécessaire",
    prise="sur une peau saine et peu poilue (haut du bras, thorax, dos); changer de site, attendre 3 à 4 semaines avant de réutiliser un "
          "site; éviter la chaleur externe (bouillotte, sauna)",
    ci=OPI_CI + "; douleur aiguë, périopératoire ou de courte durée; QT long. " + SNC + ". Inhibiteurs du CYP3A4 : hausse des taux",
    surveillance=OPI_SURV + "; réactions cutanées au site; ECG si facteurs de risque d'allongement du QT",
    arret=OPI_ARRET,
    ramq="non inscrit à la Liste de la RAMQ (BuTrans® : refus d'inscription, INESSS 2011 et 2012) : à la charge du patient ou de son "
         "assureur privé (renvoi k)",
    coanalgesie="avec l'acétaminophène ou un AINS; éviter d'ajouter un gabapentinoïde ou une benzodiazépine",
    refs=["mono_butrans", "inesss_butrans", "busse2017"]),
}

# Récapitulatif : départ; paliers / délai; dose habituelle; maximum.
RECAP = {
    "acet": ("500–1000 mg q4–6h", "—", "2–4 g", "4 g (renvoi a)"),
    "ibu": ("200–400 mg q4–6h", "selon la réponse", "1200–1600 mg", "1200 (VL); 2400 mg"),
    "napro": ("250 TID / 375 BID", "→ 500 mg BID", "500–1000 mg", "1000 mg (1250 j1)"),
    "cele": ("200 mg (aigu 400 j1)", "—", "200 mg", "200 mg (aigu 400, ≤ 7 j)"),
    "diclot": ("40 gtt QID / 3–4 appl.", "—", "dose de départ", "≤ 3 mois / ≤ 7 j"),
    "dulox": ("30 mg", "→ 60 mg / 1–2 sem", "60 mg", "60 mg (120 DPN)"),
    "venla": ("37,5 mg × 4–7 j", "75 mg / 1–2 sem", "150–225 mg", "225 mg"),
    "ami": ("10 mg HS", "10–25 mg / 1–2 sem", "25–75 mg", "150 mg (prudence > 100)"),
    "nortri": ("10 mg HS", "10–25 mg / 1–2 sem", "25–75 mg", "150 mg (prudence > 100)"),
    "gaba": ("100–300 mg HS", "100–300 mg / 1–7 j", "1200–2400 mg", "3600 mg (selon ClCr)"),
    "prega": ("75 mg BID", "→ 300 mg/j / 1 sem", "150–300 mg", "600 mg (selon ClCr)"),
    "carba": ("100 mg BID", "+200 mg/j", "200–800 mg", "1200 mg"),
    "cyclo": ("5–10 mg HS–TID", "selon l'effet", "20–40 mg", "60 mg (≤ 2–3 sem)"),
    "codeine": ("30–60 mg q4–6h", "—", "120–240 mg", "360 mg (54 ÉM)"),
    "trama": ("37,5–75 mg q4–6h; XL 150", "XL 75–100 mg / ~7 j", "150–300 mg", "300 (assoc.); XL 400 mg"),
    "tapen": ("50–100 mg q4–6h", "selon la douleur", "200–400 mg", "600 mg (700 j1)"),
    "morph": ("5–10 mg q4h", "lente", "selon la douleur", "< 50–90 ÉM/j (chronique)"),
    "hydromo": ("2–4 mg q4–6h (1–2)", "lente", "selon la douleur", "< 18 mg/j (90 ÉM)"),
    "oxy": ("5–10 mg q6h", "lente", "selon la douleur", "< 60 mg/j (90 ÉM)"),
    "bupre": ("5 µg/h", "5–10 µg/h / ≥ 3–7 j", "5–20 µg/h", "20 µg/h (QT)"),
}
