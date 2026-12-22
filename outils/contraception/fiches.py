# -*- coding: utf-8 -*-
"""Fiches des méthodes du guide de la contraception.
Sources : monographies canadiennes (lues en décembre 2026), Protocole de contraception du Québec (INSPQ 2024, dont l'outil en cas
d'oubli, annexe X), U.S. MEC 2024, consensus canadien sur la contraception (SOGC 2015-2017), Trussell 2011 (efficacité), avis de
l'INESSS et FQPN (couverture RAMQ). Chaque fiche précise le statut RAMQ et la place de la méthode."""

INSCRIT = "inscrit à la Liste des médicaments de la RAMQ (vérifier la Liste en vigueur)"
EFF_PILULE = "9 % de grossesses la 1re année en usage courant, 0,3 % en usage parfait (Trussell 2011)"
DEBUT_COMBINE = ("le 1er jour des règles (aucune méthode d'appoint) ou n'importe quel jour si une grossesse est raisonnablement exclue "
                 "(« démarrage rapide ») avec une méthode d'appoint pendant 7 jours")
OUBLI_COC = ("retard de moins de 24 heures : prendre le comprimé oublié dès que possible et continuer. Un comprimé ou plus oublié en "
             "1re semaine : méthode d'appoint 7 jours et contraception d'urgence au besoin. En 2e ou 3e semaine : finir les comprimés "
             "actifs et commencer le paquet suivant sans comprimés inactifs; méthode d'appoint 7 jours si 3 comprimés ou plus (INSPQ "
             "2024, annexe X)")
CI_CHC = ("catégorie 4 ou contre-indication des monographies : tabac après 35 ans (15 cigarettes ou plus par jour; toute consommation "
          "pour la plupart des produits), migraine avec aura, HTA ≥ 160/100 ou atteinte "
          "vasculaire, antécédent de TEV, thrombophilie ou lupus avec anticorps antiphospholipides, chirurgie "
          "majeure avec immobilisation, cardiopathie ischémique, AVC, valvulopathie compliquée, diabète avec atteinte vasculaire, "
          "maladie hépatique active ou tumeur du foie, cancer du sein, drépanocytose, moins de 21 jours après l'accouchement, ictère "
          "cholestatique antérieur, pancréatite avec hypertriglycéridémie grave, saignement vaginal inexpliqué")
SURV_CHC = ("TEV (douleur ou enflure d'une jambe, dyspnée, douleur thoracique), céphalée inhabituelle ou aura, pression artérielle au "
            "départ puis annuellement; nausées, tension mammaire et saignements intercurrents les 3 premiers mois, souvent passagers")
ARRET_CHC = "aucun sevrage; fertilité rapidement rétablie. Cesser au moins 4 semaines avant une chirurgie majeure avec immobilisation"
RAMQ_PIL = INSCRIT + " (au moins une version générique)"

FICHES = {
"cuivre": dict(
    classe="dispositif intra-utérin non hormonal",
    formes="DIU de cuivre de différentes tailles (Liberté®, Flexi-T®, Mona Lisa® et autres); 3 à 10 ans selon le modèle",
    indications="contraception (instrument médical)",
    efficacite="0,8 % de grossesses la 1re année en usage courant, 0,6 % en usage parfait (Trussell 2011)",
    duree="3 à 10 ans selon le modèle (5 ans pour la plupart)",
    debut="à tout moment du cycle si une grossesse est raisonnablement exclue; efficace dès l'insertion; post-partum : dans les 10 minutes "
          "suivant la délivrance ou à partir de 4 semaines",
    oubli="aucun oubli possible; vérifier les fils après les règles; consulter si les fils ne sont plus perçus",
    saignements="règles plus abondantes, plus longues et plus douloureuses, surtout la 1re année (AINS pendant les règles)",
    retour="immédiat après le retrait",
    ci="catégorie 4 à l'insertion : cavité utérine déformée, ITS ou infection pelvienne en cours, saignement vaginal inexpliqué, "
       "infection puerpérale ou avortement septique récent",
    surveillance="douleur ou saignements les premiers jours; expulsion (2 à 10 %), perforation (environ 1 pour 1000); en cas de "
                 "grossesse, exclure une grossesse ectopique",
    arret="retrait à tout moment; méthode de relais si aucune grossesse n'est souhaitée",
    ramq="non remboursé par la RAMQ (instrument médical) : environ 70 à 200 $ pour 3 à 10 ans; gratuit s'il est inséré lors d'une "
         "interruption de grossesse (FQPN 2026; renvoi h)",
    place="1er choix si la patiente préfère une méthode sans hormone ou si les hormones sont contre-indiquées (cancer du sein); "
          "économique sur plusieurs années",
    refs=["black2016a", "trussell2011", "usmec2024", "inspq2024", "fqpn2026"]),
"lng52": dict(
    classe="dispositif intra-utérin hormonal (lévonorgestrel 52 mg)",
    formes="système intra-utérin, libération initiale d'environ 20 µg par 24 heures (Mirena®)",
    indications="contraception jusqu'à 8 ans; ménorragie idiopathique, après une évaluation appropriée, jusqu'à 5 ans",
    efficacite="0,2 % de grossesses la 1re année (Trussell 2011); indice de Pearl 0,11 dans les essais (monographie)",
    duree="8 ans pour la contraception; 5 ans pour la ménorragie",
    debut="dans les 7 jours suivant le début des règles (aucune méthode d'appoint); sinon à tout moment si une grossesse est exclue, "
          "avec une méthode d'appoint pendant 7 jours",
    oubli="aucun oubli possible; vérifier les fils après les règles",
    saignements="saignements irréguliers les 3 à 6 premiers mois, puis règles peu fréquentes (57 %) ou absentes (16 %) à la fin de la "
                "1re année (monographie)",
    retour="rapide après le retrait",
    ci="mêmes contre-indications locales que le DIU au cuivre (catégorie 4 à l'insertion); cancer du sein ou autre néoplasie "
       "progestodépendante; maladie hépatique active ou tumeur du foie; endocardite bactérienne; dysplasie du col (monographie)",
    surveillance="kystes ovariens fonctionnels, acné, céphalées, tension mammaire, sautes d'humeur; expulsion, perforation; grossesse "
                 "ectopique si grossesse",
    arret="retrait à tout moment; un nouveau DIU peut être inséré immédiatement",
    ramq=INSCRIT,
    place="méthode de 1re intention; 1er choix si les règles sont abondantes ou si une aménorrhée est souhaitée (seul DIU indiqué au "
          "Canada pour la ménorragie)",
    refs=["mono_mirena", "black2016a", "bofill2020", "trussell2011", "usmec2024"]),
"lng195": dict(
    classe="dispositif intra-utérin hormonal (lévonorgestrel 19,5 mg)",
    formes="système intra-utérin plus petit que celui de Mirena® (Kyleena®)",
    indications="contraception jusqu'à 5 ans",
    efficacite="indice de Pearl 0,16 à 1 an et 0,29 à 5 ans (monographie)",
    duree="5 ans",
    debut="dans les 7 jours suivant le début des règles (aucune méthode d'appoint); sinon à tout moment si une grossesse est exclue, "
          "avec une méthode d'appoint pendant 7 jours",
    oubli="aucun oubli possible; vérifier les fils après les règles",
    saignements="saignements irréguliers les premiers mois, puis règles moins abondantes; aménorrhée chez environ 12 % à la fin de la "
                "1re année (monographie)",
    retour="rapide après le retrait",
    ci="mêmes contre-indications locales que le DIU au cuivre (catégorie 4 à l'insertion); cancer du sein ou autre néoplasie "
       "progestodépendante; maladie hépatique active ou tumeur du foie; endocardite bactérienne; dysplasie du col (monographie)",
    surveillance="kystes ovariens, acné, céphalées, douleurs abdominales; expulsion, perforation; grossesse ectopique si grossesse",
    arret="retrait à tout moment; un nouveau DIU peut être inséré immédiatement",
    ramq=INSCRIT + " depuis le 24 mai 2018",
    place="méthode de 1re intention; dispositif plus petit, souvent choisi chez la nullipare; règles plus fréquentes qu'avec le DIU à 52 mg",
    refs=["mono_kyleena", "black2016a", "inesss_kyleena", "usmec2024"]),
"implant": dict(
    classe="implant sous-cutané à progestatif seul (étonogestrel 68 mg)",
    formes="bâtonnet souple de 4 cm, inséré sous la peau de la face interne du bras non dominant (Nexplanon®)",
    indications="prévention de la grossesse jusqu'à 3 ans (femmes de 18 ans et plus selon la monographie)",
    efficacite="0,05 % de grossesses la 1re année (Trussell 2011) : méthode la plus efficace",
    duree="3 ans",
    debut="du 1er au 5e jour des règles (aucune méthode d'appoint); sinon à tout moment si une grossesse est exclue, avec une méthode "
          "d'appoint pendant 7 jours; immédiatement après un accouchement ou une interruption de grossesse",
    oubli="aucun oubli possible; noter la date de retrait prévue",
    saignements="imprévisibles : aménorrhée chez 1 femme sur 5, saignements peu fréquents chez 1 sur 3, fréquents ou prolongés chez 1 sur 5 "
                "(1re cause de retrait; monographie)",
    retour="rapide : étonogestrel indétectable dans la semaine suivant le retrait",
    ci="thrombose ou maladie thromboembolique actuelle ou antérieure; tumeur du foie ou maladie hépatique active; saignement génital "
       "inexpliqué; cancer du sein ou autre cancer sensible aux progestatifs, actuel ou antérieur (monographie)",
    surveillance="saignements, acné, céphalées, prise de poids, sautes d'humeur; complications d'insertion ou de retrait (implant non "
                 "palpable : imagerie); efficacité réduite par les inducteurs enzymatiques",
    arret="retrait par incision de 2 mm à tout moment; un nouvel implant peut être inséré au même endroit",
    ramq=INSCRIT + " (avis de l'INESSS, octobre 2020)",
    place="méthode la plus efficace; 1er choix si l'efficacité prime ou en post-partum; moins indiquée si les saignements imprévisibles "
          "sont mal tolérés",
    refs=["mono_nexplanon", "black2016b", "trussell2011", "inesss_nexplanon", "usmec2024"]),
"dmpa": dict(
    classe="injection à progestatif seul (acétate de médroxyprogestérone retard)",
    formes="suspension 150 mg/mL, fiole ou seringue préremplie (Depo-Provera®); injection intramusculaire",
    indications="prévention de la grossesse; traitement de l'endométriose",
    efficacite="6 % de grossesses la 1re année en usage courant, 0,2 % en usage parfait (Trussell 2011)",
    duree="12 semaines (10 à 13 semaines selon la monographie); au-delà de 14 semaines, test de grossesse et méthode d'appoint (INSPQ 2024)",
    debut="dans les 5 à 7 premiers jours des règles (aucune méthode d'appoint); sinon à tout moment si une grossesse est exclue, avec une "
          "méthode d'appoint pendant 7 jours",
    oubli="injection en retard : jusqu'à 14 semaines, injecter; au-delà, exclure une grossesse et suivre l'outil en cas d'oubli (INSPQ "
          "2024, annexe X)",
    saignements="irréguliers au début, puis aménorrhée chez 55 % à 12 mois et 68 % à 24 mois (monographie)",
    retour="retardé : en moyenne 9 à 10 mois après la dernière injection, parfois davantage",
    ci="selon la monographie canadienne : cancer du sein, antécédent de TEV ou de thrombophlébite, AVC, infarctus ou coronaropathie, "
       "facteurs de risque de thrombose multiples ou graves (HTA ≥ 160/100, thrombophilie, dyslipoprotéinémie grave, plus de 15 "
       "cigarettes par jour après 35 ans, diabète avec atteinte vasculaire), migraine avec aura, maladie ou tumeur hépatique, saignement "
       "vaginal inexpliqué",
    surveillance="perte de densité minérale osseuse (mise en garde encadrée : au-delà de 2 ans, seulement si les autres méthodes ne "
                 "conviennent pas; calcium et vitamine D), gain de poids (environ 2,5 kg la 1re année), céphalées, sautes d'humeur; méningiome "
                 "rapporté avec l'usage prolongé (cesser les injections s'il est diagnostiqué; prudence en cas d'antécédent)",
    arret="cesser les injections; prévoir le retour retardé de la fertilité et une méthode de relais dès la date prévue de l'injection",
    ramq=INSCRIT + " (fiole depuis au moins 1996; seringue préremplie, avis de l'INESSS de mai 2022)",
    place="option efficace sans œstrogène et sans prise quotidienne, utile avec un inducteur enzymatique ou si une aménorrhée est "
          "souhaitée; moins indiquée chez l'adolescente, si une grossesse est prévue dans l'année ou si le gain de poids inquiète",
    refs=["mono_depo", "black2016b", "trussell2011", "inesss_depo", "inspq2024"]),
"nore": dict(
    classe="pilule à progestatif seul (noréthindrone 0,35 mg)",
    formes="comprimés de 0,35 mg, 28 comprimés actifs par plaquette (Movisse® et génériques)",
    indications="contraception orale",
    efficacite=EFF_PILULE + "; efficacité très dépendante de la régularité de la prise",
    duree="un comprimé par jour, à la même heure, sans interruption entre les plaquettes",
    debut="n'importe quel jour si une grossesse est exclue; méthode d'appoint pendant 48 heures (aucune si commencée le 1er jour des "
          "règles)",
    oubli="retard de plus de 3 heures = oubli : prendre le comprimé dès que possible, continuer et utiliser une méthode d'appoint pendant "
          "48 heures; contraception d'urgence au besoin (monographie)",
    saignements="irréguliers fréquents (spotting, saignements intercurrents), parfois aménorrhée",
    retour="immédiat",
    ci="cancer du sein actuel ou soupçonné; maladie hépatique active ou tumeur du foie; saignement vaginal inexpliqué; grossesse "
       "ectopique antérieure (monographie)",
    surveillance="saignements irréguliers, céphalées, tension mammaire, kystes ovariens fonctionnels; efficacité réduite par les "
                 "inducteurs enzymatiques et la chirurgie bariatrique malabsorptive",
    arret="aucun sevrage",
    ramq=RAMQ_PIL,
    place="option sans œstrogène quand les contraceptifs combinés sont contre-indiqués ou pendant l'allaitement, si la prise est très "
          "régulière; drospirénone 4 mg plus permissive en cas de retard",
    refs=["mono_movisse", "black2016b", "trussell2011", "inspq2024"]),
"drsp4": dict(
    classe="pilule à progestatif seul (drospirénone 4 mg)",
    formes="24 comprimés actifs de 4 mg et 4 comprimés inactifs (Slynd®)",
    indications="prévention de la grossesse, adolescentes comprises",
    efficacite=EFF_PILULE + " (valeur des pilules en général)",
    duree="un comprimé par jour, schéma 24/4",
    debut="le 1er jour des règles (aucune méthode d'appoint); sinon méthode d'appoint pendant 7 jours",
    oubli="retard de moins de 24 heures : prendre le comprimé, aucune méthode d'appoint; 24 heures ou plus : prendre le dernier comprimé "
          "oublié et une méthode d'appoint pendant 7 jours (monographie; INSPQ 2024, annexe X)",
    saignements="saignements non prévus, qui diminuent avec le temps; aménorrhée possible",
    retour="immédiat",
    ci="insuffisance rénale, insuffisance surrénalienne, tumeur ou atteinte hépatique, saignement vaginal inexpliqué, cancer sensible "
       "aux progestatifs (monographie)",
    surveillance="kaliémie pendant le 1er cycle avec un médicament qui élève la kaliémie; saignements irréguliers, acné, céphalées",
    arret="aucun sevrage",
    ramq=INSCRIT + " depuis le 6 juillet 2023 (avis de l'INESSS, mai 2023)",
    place="pilule sans œstrogène plus tolérante aux retards que la noréthindrone; option quand les contraceptifs combinés sont "
          "contre-indiqués",
    refs=["mono_slynd", "inesss_slynd", "inspq2024", "black2016b"]),
"timbre": dict(
    classe="contraceptif hormonal combiné transdermique (norelgestromine et éthinylestradiol)",
    formes="timbre libérant environ 200 µg de norelgestromine et 35 µg d'éthinylestradiol par 24 heures (Evra®)",
    indications="prévention de la grossesse",
    efficacite=EFF_PILULE + "; efficacité moindre à partir de 90 kg (monographie)",
    duree="un timbre par semaine pendant 3 semaines, puis 7 jours sans timbre (ou en continu)",
    debut=DEBUT_COMBINE,
    oubli="détachement ou retard de changement de moins de 24 heures : remettre ou remplacer le timbre; 24 heures ou plus en 1re semaine : "
          "nouveau timbre et méthode d'appoint 7 jours (INSPQ 2024, annexe X)",
    saignements="bon contrôle du cycle; saignements de retrait pendant la semaine sans timbre",
    retour="rapide",
    ci=CI_CHC,
    surveillance=SURV_CHC + "; réaction cutanée au site d'application; exposition aux œstrogènes plus élevée qu'avec une pilule à 35 µg",
    arret=ARRET_CHC,
    ramq=INSCRIT,
    place="option si la prise quotidienne pose problème et qu'un contraceptif combiné convient; éviter à partir de 90 kg",
    refs=["mono_evra", "black2017", "inspq2024", "usmec2024"]),
"anneau": dict(
    classe="contraceptif hormonal combiné vaginal (étonogestrel et éthinylestradiol)",
    formes="anneau libérant 120 µg d'étonogestrel et 15 µg d'éthinylestradiol par jour (NuvaRing®, Haloette®)",
    indications="contraception",
    efficacite=EFF_PILULE,
    duree="un anneau pendant 3 semaines, puis 7 jours sans anneau (ou un anneau par mois en continu)",
    debut=DEBUT_COMBINE,
    oubli="anneau retiré 3 heures ou moins : le rincer et le réinsérer; plus de 3 heures en 1re semaine : réinsérer et méthode d'appoint 7 "
          "jours (INSPQ 2024, annexe X)",
    saignements="très bon contrôle du cycle",
    retour="rapide",
    ci=CI_CHC,
    surveillance=SURV_CHC + "; pertes vaginales, inconfort, expulsion de l'anneau",
    arret=ARRET_CHC,
    ramq=INSCRIT,
    place="option si la prise quotidienne pose problème et qu'un contraceptif combiné convient; faible dose d'œstrogène",
    refs=["mono_nuvaring", "black2017", "inspq2024", "usmec2024"]),
"lng20": dict(
    classe="pilule combinée monophasique (lévonorgestrel, 2e génération; faible dose d'EE)",
    formes="lévonorgestrel 0,10 mg et éthinylestradiol 20 µg, 21 comprimés actifs (Alesse® 21 et 28, et génériques)",
    indications="contraception; acné modérée chez la femme de plus de 14 ans qui désire une contraception orale",
    efficacite=EFF_PILULE,
    duree="21 comprimés actifs puis 7 jours sans hormone, ou en schéma prolongé ou continu",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="saignements intercurrents un peu plus fréquents qu'avec 30 µg d'EE (Gallo 2013), surtout les premiers mois",
    retour="rapide",
    ci=CI_CHC,
    surveillance=SURV_CHC,
    arret=ARRET_CHC,
    ramq=RAMQ_PIL,
    place="pilule de 1er choix : lévonorgestrel et faible dose d'EE, risque de TEV parmi les plus faibles (de Bastos 2014); indiquée "
          "dans l'acné",
    refs=["mono_alesse", "debastos2014", "gallo2013", "black2017", "inspq2024"]),
"lng30": dict(
    classe="pilule combinée monophasique (lévonorgestrel, 2e génération)",
    formes="lévonorgestrel 0,15 mg et éthinylestradiol 30 µg : 21 comprimés actifs (Min-Ovral® 21 et 28, et génériques) ou schéma "
           "prolongé de 91 jours, 84 comprimés actifs et 7 inactifs (Seasonale®)",
    indications="contraception",
    efficacite=EFF_PILULE,
    duree="21 comprimés actifs puis 7 jours sans hormone; Seasonale® : 4 saignements de retrait par année; schéma continu possible",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="bon contrôle du cycle; en schéma prolongé, saignements intercurrents les premiers mois",
    retour="rapide",
    ci=CI_CHC,
    surveillance=SURV_CHC,
    arret=ARRET_CHC,
    ramq=RAMQ_PIL,
    place="pilule de 1er choix (lévonorgestrel : risque de TEV le plus faible, de Bastos 2014); Seasonale® si un schéma prolongé est "
          "souhaité",
    refs=["mono_minovral", "mono_seasonale", "debastos2014", "black2017", "inspq2024"]),
"ngm": dict(
    classe="pilule combinée triphasique (norgestimate, 3e génération)",
    formes="norgestimate 0,180, 0,215 et 0,250 mg et éthinylestradiol 35 µg, 21 comprimés actifs (Tri-Cira® 21 et 28, Tri-Jordyna® et "
           "autres)",
    indications="contraception; acné modérée chez la femme de 15 ans ou plus qui désire une contraception orale",
    efficacite=EFF_PILULE,
    duree="21 comprimés actifs puis 7 jours sans hormone; ne se prête pas au schéma continu (triphasique)",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="bon contrôle du cycle en schéma cyclique",
    retour="rapide",
    ci=CI_CHC,
    surveillance=SURV_CHC,
    arret=ARRET_CHC,
    ramq=RAMQ_PIL,
    place="option si l'acné domine et qu'un schéma cyclique convient; risque de TEV proche de celui du lévonorgestrel (de Bastos 2014)",
    refs=["mono_tricira", "debastos2014", "arowojolu2012", "black2017"]),
"dsg": dict(
    classe="pilule combinée monophasique (désogestrel, 3e génération)",
    formes="désogestrel 0,15 mg et éthinylestradiol 30 µg, 21 comprimés actifs (Marvelon® 21 et 28, et génériques)",
    indications="contraception",
    efficacite=EFF_PILULE,
    duree="21 comprimés actifs puis 7 jours sans hormone, ou en schéma prolongé ou continu",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="bon contrôle du cycle",
    retour="rapide",
    ci=CI_CHC,
    surveillance=SURV_CHC + "; risque relatif de TEV plus élevé qu'avec le lévonorgestrel (de Bastos 2014)",
    arret=ARRET_CHC,
    ramq=RAMQ_PIL,
    place="2e choix (progestatif peu androgénique, utile si l'acné persiste sous lévonorgestrel); risque relatif de TEV plus élevé",
    refs=["mono_marvelon", "debastos2014", "black2017"]),
"drsp30": dict(
    classe="pilule combinée monophasique (drospirénone, 4e génération; effet antiandrogénique et antiminéralocorticoïde)",
    formes="drospirénone 3 mg et éthinylestradiol 30 µg, 21 comprimés actifs (Yasmin® 21 et 28, et génériques)",
    indications="contraception; acné modérée chez la femme de 16 ans ou plus qui désire une contraception orale",
    efficacite=EFF_PILULE,
    duree="21 comprimés actifs puis 7 jours sans hormone, ou en schéma prolongé ou continu",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="bon contrôle du cycle",
    retour="rapide",
    ci=CI_CHC + "; insuffisance rénale ou surrénalienne, maladie hépatique (monographie)",
    surveillance=SURV_CHC + "; kaliémie pendant le 1er cycle avec un IECA, un ARA, la spironolactone ou un AINS au long cours; risque de TEV "
                            "1,5 à 3 fois celui du lévonorgestrel selon la monographie (données plus rassurantes selon l'INSPQ 2024)",
    arret=ARRET_CHC,
    ramq=RAMQ_PIL,
    place="2e choix, ou 1er si l'acné ou l'hirsutisme domine; éviter en insuffisance rénale",
    refs=["mono_yasmin", "debastos2014", "arowojolu2012", "inspq2024", "black2017"]),
"drsp20": dict(
    classe="pilule combinée monophasique (drospirénone, 4e génération; faible dose d'EE, schéma 24/4)",
    formes="drospirénone 3 mg et éthinylestradiol 20 µg, 24 comprimés actifs et 4 inactifs (Yaz® et génériques)",
    indications="contraception; acné modérée chez la femme de 14 ans ou plus qui désire une contraception orale",
    efficacite=EFF_PILULE,
    duree="24 comprimés actifs puis 4 comprimés inactifs (intervalle sans hormone plus court); schéma continu possible",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="bon contrôle du cycle; saignements de retrait plus courts",
    retour="rapide",
    ci=CI_CHC + "; insuffisance rénale ou surrénalienne, maladie hépatique (monographie)",
    surveillance=SURV_CHC + "; kaliémie pendant le 1er cycle avec un médicament qui élève la kaliémie; risque de TEV 1,5 à 3 fois celui "
                            "du lévonorgestrel selon la monographie",
    arret=ARRET_CHC,
    ramq=RAMQ_PIL,
    place="option si l'acné, le syndrome prémenstruel ou le trouble dysphorique prémenstruel domine (Ma 2023; sans indication "
          "canadienne pour ce trouble)",
    refs=["mono_yaz", "ma2023", "debastos2014", "arowojolu2012"]),
"e4": dict(
    classe="pilule combinée (drospirénone et estétrol, œstrogène d'origine fœtale)",
    formes="drospirénone 3 mg et estétrol monohydraté 15 mg, 24 comprimés actifs et 4 inactifs (Nextstellis®)",
    indications="prévention de la grossesse",
    efficacite=EFF_PILULE + " (valeur des pilules en général)",
    duree="24 comprimés actifs puis 4 comprimés inactifs",
    debut=DEBUT_COMBINE,
    oubli=OUBLI_COC,
    saignements="saignements de retrait réguliers chez la plupart des utilisatrices; saignements intercurrents possibles",
    retour="rapide",
    ci=CI_CHC + "; insuffisance rénale modérée ou grave, insuffisance surrénalienne (monographie)",
    surveillance=SURV_CHC + "; kaliémie avec un médicament qui élève la kaliémie; effet plus faible sur le foie et la coagulation "
                            "attendu, sans données sur le risque de TEV réel (mêmes mises en garde que les autres contraceptifs combinés)",
    arret=ARRET_CHC,
    ramq=INSCRIT + " depuis le 14 août 2025, à condition d'une atténuation du fardeau économique (avis de l'INESSS, mai 2024)",
    place="option récente, sans avantage clinique démontré sur les pilules de 1er choix; mêmes contre-indications",
    refs=["mono_nextstellis", "inesss_nextstellis", "black2017"]),
}

# Récapitulatif : durée ou fréquence, grossesses la 1re année (usage courant), début (méthode d'appoint), oubli ou retard.
RECAP = {
    "cuivre": ("3 à 10 ans", "0,8 %", "à tout moment (aucune)", "—"),
    "lng52": ("8 ans (ménorragie : 5)", "0,2 %", "j 1-7 (aucune), sinon 7 j", "—"),
    "lng195": ("5 ans", "0,2 %", "j 1-7 (aucune), sinon 7 j", "—"),
    "implant": ("3 ans", "0,05 %", "j 1-5 (aucune), sinon 7 j", "—"),
    "dmpa": ("toutes les 12 sem.", "6 %", "j 1-7 (aucune), sinon 7 j", "> 14 sem. : test, appoint"),
    "nore": ("1 co/j en continu", "9 %", "48 h", "> 3 h : appoint 48 h"),
    "drsp4": ("1 co/j (24/4)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h : appoint 7 j"),
    "timbre": ("1/sem. × 3", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "anneau": ("3 sem./mois", "9 %", "j 1 (aucune), sinon 7 j", "> 3 h en sem. 1 : 7 j"),
    "lng20": ("1 co/j (21/7)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "lng30": ("1 co/j (21/7 ou 84/7)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "ngm": ("1 co/j (21/7)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "dsg": ("1 co/j (21/7)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "drsp30": ("1 co/j (21/7)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "drsp20": ("1 co/j (24/4)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
    "e4": ("1 co/j (24/4)", "9 %", "j 1 (aucune), sinon 7 j", "≥ 24 h en sem. 1 : 7 j"),
}
