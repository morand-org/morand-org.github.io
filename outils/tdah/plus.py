"""Suivi du TDAH : entrevue HEADS (13 à 17 ans), mesures concrètes à la maison, à l'école, aux études et au travail, feuille et lettres.
Importé par data.py. Mesures : tableaux 4.2 à 4.4 des lignes directrices CADDRA 4.1 (chapitre 4) et outil de l'INESSS (2024)."""

SOURCES = {
    "scp_conf": ("SCP, confidentialité", "Société canadienne de pédiatrie. Confidentialité et protection de la vie privée lors des services de santé aux adolescents.", "https://cps.ca/fr/documents/position/les-considerations-en-matiere-de-confidentialite-et-de-protection-de-la-vie-privee-lors-de-la-prestation-des-services-de-sante-aux-adolescents"),
    "scp_sexe": ("SCP, santé sexuelle", "Société canadienne de pédiatrie. L'évaluation complète de la santé sexuelle à l'adolescence.", "https://cps.ca/fr/documents/position/levaluation-complete-de-la-sante-sexuelle-a-ladolescence"),
    "scp_suic": ("SCP, suicide", "Société canadienne de pédiatrie. L'idéation et les comportements suicidaires.", "https://cps.ca/fr/documents/position/ideation-et-les-comportements-suicidaires"),
    "scp_vap": ("SCP, vapotage", "Société canadienne de pédiatrie. La protection des enfants et des adolescents contre les risques du vapotage.", "https://cps.ca/fr/documents/position/la-protection-des-enfants-et-des-adolescents-contre-les-risques-du-vapotage"),
    "scp_tca": ("SCP, troubles alimentaires", "Société canadienne de pédiatrie. Les troubles des conduites alimentaires.", "https://cps.ca/fr/documents/position/troubles-des-conduites-alimentaires"),
    "scp_ecran": ("SCP, écrans", "Société canadienne de pédiatrie. Les médias numériques.", "https://cps.ca/fr/documents/position/les-medias-numeriques"),
    "pabp_ado": ("PABP 2019, santé mentale des ados", "FMPE, module PABP, vol. 27 (11), août 2019. Santé mentale chez les adolescents : dépression et suicide.", "https://trouvetaclinique.ca/guides/fmpe/pabp-sante-mentale-ados.pdf"),
    "dpj": ("Québec.ca, signalement au DPJ", "Gouvernement du Québec. Obligation de faire un signalement au directeur de la protection de la jeunesse.", "https://www.quebec.ca/famille-et-soutien-aux-personnes/enfance/protection-de-la-jeunesse/faire-un-signalement-au-dpj/obligation-de-signaler"),
    "sc26": ("Santé Canada 2026", "Santé Canada. Résumé de l'examen de l'innocuité : stimulants du système nerveux central pour le TDAH et perte de poids avant 6 ans, 2026.", "https://pmps.hpfb-dgpsa.ca/documents-d-examen/ressource/SSR1785851855933"),
}


def c(niveau, texte, *src, libre=False):
    """Conduite d'un élément. libre : à faire, mais sans bloquer le traitement du TDAH."""
    d = dict(niveau=niveau, texte=texte, src=list(src))
    if libre:
        d["libre"] = 1
    return d


# Entrevue HEADS : (id, thème, [(id, libellé, conduite ou None)], aide)
HEADS = [
    ("maison", "Maison et famille", [
        ("conf", "Conflits importants", None), ("sep", "Séparation, deuil ou changement récent", None), ("seul", "Aucun adulte de confiance", None), ("fug", "Fugue ou vit hors du foyer", None),
        ("viol", "Violence, négligence ou exploitation", c("jour", "Signaler sans délai au DPJ, même sous le secret professionnel. Ne pas promettre le secret. Le DPJ répond en tout temps.", "dpj", "scp_conf", libre=True))]),
    ("ecole", "École ou emploi", [
        ("abs", "Absences ou risque de décrochage", None), ("notes", "Baisse des résultats", None),
        ("intim", "Intimidation ou cyberintimidation", c("traiter", "Facteur de stress lié au risque suicidaire : demander les idées suicidaires. Avec l'accord du jeune, impliquer un adulte et l'école.", "scp_suic")),
        ("rien", "Ni école ni emploi", None), ("trav", "Travaille beaucoup d'heures", None)]),
    ("alim", "Alimentation", [
        ("repas", "Repas sautés", None), ("image", "Inquiet de son poids ou de son image", c("traiter", "Dépister un trouble alimentaire (SCOFF chez le plus âgé). Demander la prise de stimulants ou d'autres produits pour maigrir.", "scp_tca")),
        ("tca", "Restriction, vomissements ou laxatifs", c("48h", "Trouble alimentaire à évaluer avant de monter un stimulant : SCOFF, poids, courbe, TA et FC couché puis debout, analyses. FC de jour sous 50/min ou TA systolique sous 90 : signes de malnutrition.", "scp_tca", "ld", libre=True)),
        ("caf", "Boissons énergisantes ou beaucoup de caféine", c("traiter", "Limiter la caféine : cela réduit parfois les effets indésirables du stimulant.", "ld"))]),
    ("act", "Activités et écrans", [
        ("isol", "Peu d'amis, isolement", None), ("sed", "Peu d'activité physique", None),
        ("ecran", "Écrans tard le soir", c("traiter", "Sortir les écrans de la chambre : ils réduisent la durée et la qualité du sommeil.", "scp_ecran")), ("jeu", "Jeux vidéo ou d'argent qui nuisent", None)]),
    ("drog", "Drogues, tabac et vapotage", [
        ("vap", "Vapotage ou tabac", c("traiter", "Demander la fréquence et le contenu (nicotine, cannabis). Proposer un plan d'arrêt et un suivi.", "scp_vap")), ("alc", "Alcool", None), ("can", "Cannabis", None),
        ("med", "Autres drogues ou médicaments d'autrui", c("traiter", "Dépistage structuré (S2BI ou CRAFFT). Inscrire la gravité dans « Alcool, cannabis ou autres drogues » : elle change le choix du médicament.", "scp_vap", "ld")),
        ("solo", "Consomme seul ou pour se sentir mieux", c("traiter", "Signe d'un usage à risque au CRAFFT : préciser la fréquence et les conséquences.", "scp_vap")),
        ("auto", "En auto avec un conducteur affaibli", c("traiter", "Question du CRAFFT : convenir d'un plan de retour sûr avec un adulte de confiance.", "scp_vap"))]),
    ("sexe", "Sexualité et genre", [
        ("actif", "Actif sexuellement", c("traiter", "Offrir le dépistage des ITS chaque année, le condom et une contraception. Test de grossesse si les dernières règles datent de plus de 4 semaines.", "scp_sexe")),
        ("sans", "Relations non protégées", c("traiter", "Test de grossesse et dépistage des ITS selon le délai, puis contraception. Le TDAH augmente le risque de grossesse non planifiée et d'ITS.", "scp_sexe", "ld")),
        ("force", "Contrainte, exploitation ou grand écart d'âge", c("jour", "Évaluer la sécurité. Abus ou exploitation soupçonnés : signaler sans délai au DPJ. Âge du consentement : 16 ans, sauf écart de moins de 2 ans (12 et 13 ans) ou de moins de 5 ans (14 et 15 ans).", "scp_sexe", "dpj", libre=True)),
        ("sext", "Sextos sous pression", None), ("genre", "Questions sur l'orientation ou le genre", None)]),
    ("suic", "Suicide et humeur", [
        ("trist", "Tristesse ou perte d'intérêt", c("traiter", "Évaluer une dépression et le risque suicidaire.", "pabp_ado", "ld")), ("anx", "Anxiété marquée", None),
        ("auto", "Automutilation", c("jour", "Demander l'intention : soulager une douleur ou mourir. Chercher une tentative passée, un plan et l'accès aux moyens. Établir un plan de sécurité.", "scp_suic")),
        ("tent", "Tentative de suicide passée", c("jour", "Parmi les principaux facteurs de risque de suicide : évaluer le risque actuel aujourd'hui.", "scp_suic")),
        ("moy", "Armes ou médicaments accessibles", c("traiter", "Limiter l'accès aux moyens à la maison : retirer ou verrouiller les armes et les médicaments.", "pabp_ado", "scp_suic"))]),
    ("secu", "Sécurité", [
        ("amour", "Violence dans une relation amoureuse", c("jour", "Évaluer la sécurité et offrir du soutien. Si la sécurité ou le développement est compromis : signaler au DPJ.", "scp_sexe", "dpj", libre=True)),
        ("ceint", "Sans ceinture ou sans casque", None), ("vit", "Vitesse ou conduite risquée", None), ("web", "Contact inquiétant en ligne", None), ("just", "Démêlés avec la justice", None)]),
    ("force", "Forces et soutien", [
        ("adulte", "Adulte de confiance", None), ("projet", "Activité ou projet motivant", None), ("amis", "Bons amis", None), ("aide", "Demande de l'aide au besoin", None)]),
]
HEADS_AIDE = ("Rencontrez le jeune seul une partie de la visite et expliquez les limites de la confidentialité. Au Québec, dès 14 ans, il consent à ses soins et à l'accès à son dossier.", ["scp_conf", "pabp_ado"])

# Mesures concrètes : (groupe, titre, âges, sources, aide, [(id, libellé court pour la note, phrase pour la feuille ou la lettre, essentiel)])
MESURES = [
    ("maison", "À la maison", ["petit", "enfant", "ado"], ["ld", "inesss", "scp_ecran"], "Conseils aux parents", [
        ("m_cons", "Une consigne à la fois", "Établissez un contact visuel, puis donnez une ou deux consignes claires. Demandez à votre enfant de les répéter.", 1),
        ("m_rout", "Routines fixes", "Gardez les mêmes heures pour le lever, les devoirs et le coucher.", 1),
        ("m_renf", "Renforcement immédiat", "Félicitez le bon comportement tout de suite. Une petite récompense immédiate aide plus qu'une grosse récompense lointaine.", 1),
        ("m_quand", "« Quand… ensuite »", "Dites « quand tes devoirs seront faits, tu pourras jouer » plutôt que de menacer.", 0),
        ("m_lim", "Limites claires, même discours", "Fixez peu de règles, claires et réalistes. Tous les adultes de la maison appliquent les mêmes conséquences.", 1),
        ("m_calme", "Garder un ton calme", "Évitez de crier ou d'argumenter. Prenez une pause et respirez avant de répondre.", 0),
        ("m_choix", "Deux ou trois choix au plus", "Quand vous offrez un choix, limitez-le à deux ou trois options.", 0),
        ("m_rapp", "Rappels visuels", "Affichez les règles, les listes et le calendrier bien en vue, avec des couleurs.", 0),
        ("m_min", "Minuterie et agenda", "Utilisez une minuterie pour les devoirs, les tâches et le temps d'écran.", 0),
        ("m_dev", "Devoirs au calme, par étapes", "Choisissez un endroit calme pour les devoirs. Divisez le travail en petites étapes, avec des pauses pour bouger.", 1),
        ("m_sac", "Place fixe et sac prêt la veille", "Donnez une place fixe à chaque chose et préparez le sac d'école la veille.", 0),
        ("m_som", "Coucher régulier, écrans hors de la chambre", "Gardez une heure de coucher régulière et sortez les écrans de la chambre.", 1),
        ("m_boug", "Activité physique régulière", "Prévoyez de l'activité physique régulière.", 1),
        ("m_fam", "Temps agréable en famille", "Réservez des moments agréables ensemble, sans reproches.", 0),
        ("m_prog", "Programme pour les parents", "Un programme d'entraînement aux habiletés parentales donne des outils éprouvés. Demandez à votre CLSC ce qui est offert.", 1)]),
    ("ecole", "À l'école", ["enfant", "ado"], ["ld"], "Mesures suggérées dans la lettre", [
        ("e_place", "Place près de l'enseignant", "Place assise près de l'enseignant, loin des distractions.", 1),
        ("e_cons", "Consignes courtes, répétées", "Consignes claires et courtes, une fois l'attention obtenue, que l'élève répète dans ses mots.", 1),
        ("e_etap", "Travail divisé en étapes", "Tâches divisées en petites étapes avant de commencer.", 1),
        ("e_char", "Charge de travail réduite", "Moins d'exercices pour une même notion, par exemple 5 questions au lieu de 10.", 0),
        ("e_boug", "Permission de bouger", "Permission de bouger ou de sortir brièvement de la classe.", 1),
        ("e_retro", "Rétroaction fréquente et positive", "Rétroaction immédiate, fréquente et précise, plus souvent positive que négative.", 1),
        ("e_visu", "Rappels visuels", "Rappels visuels ou liste sur le bureau, surtout pendant les transitions.", 0),
        ("e_agen", "Agenda et sac vérifiés", "Aide pour inscrire les devoirs à l'agenda et préparer le matériel à rapporter.", 1),
        ("e_calm", "Coin calme", "Accès à un endroit tranquille pour travailler ou se calmer.", 0),
        ("e_voisin", "Voisin attentif", "Place à côté d'un élève attentif.", 0),
        ("e_temps", "Temps supplémentaire aux examens", "Temps supplémentaire aux examens, par exemple une fois et demie le temps prévu.", 1),
        ("e_local", "Examens dans un local calme", "Examens dans un local tranquille, avec bouchons ou écouteurs contre le bruit au besoin.", 1),
        ("e_note", "Aide à la prise de notes", "Aide à la prise de notes ou technologie d'assistance.", 0),
        ("e_tut", "Tuteur ou personne-ressource", "Tuteur ou personne-ressource pour l'organisation et la gestion du temps.", 0)]),
    ("etudes", "Au cégep ou à l'université", ["ado", "adulte"], ["ld"], "Mesures suggérées dans la lettre", [
        ("s_temps", "Temps supplémentaire aux examens", "Temps supplémentaire aux examens.", 1),
        ("s_local", "Examens dans un local isolé", "Examens dans un local isolé et calme.", 1),
        ("s_notes", "Preneur de notes", "Services d'un preneur de notes dans les cours qui l'exigent.", 0),
        ("s_copie", "Notes de cours d'avance", "Notes de cours et diapositives remises d'avance.", 1),
        ("s_enreg", "Enregistrement des cours", "Enregistrement des cours, si l'établissement le permet.", 0),
        ("s_place", "Place réservée à l'avant", "Place réservée près du professeur, loin des distractions.", 0),
        ("s_delai", "Délais pour les travaux", "Délai supplémentaire quand plusieurs travaux sont à remettre en même temps.", 0),
        ("s_plan", "Aide à la planification", "Accompagnement pour diviser les travaux, planifier les échéances et suivre les progrès.", 1),
        ("s_char", "Charge de cours allégée", "Charge de cours allégée.", 0)]),
    ("travail", "Au travail", ["adulte"], ["ld"], "Mesures suggérées dans la lettre", [
        ("t_renc", "Rencontres régulières avec le supérieur", "Rencontres courtes et régulières avec le supérieur pour revoir les priorités.", 1),
        ("t_buts", "Objectifs et priorités fixés ensemble", "Objectifs précis et ordre de priorité fixés ensemble, avec vérification des progrès.", 1),
        ("t_calme", "Espace dégagé, peu de distractions", "Espace de travail dégagé, avec le moins de distractions possible.", 1),
        ("t_outil", "Outils de gestion du temps", "Utilisation d'un planificateur, de rappels ou d'une application d'organisation.", 0)]),
    ("perso", "Organisation au quotidien", ["ado", "adulte"], ["ld", "inesss", "scp_ecran"], "Conseils à la personne", [
        ("q_agen", "Un seul agenda, avec rappels", "Gardez un seul agenda, avec des rappels sur le téléphone.", 1),
        ("q_etap", "Tâches divisées, avec échéances", "Divisez les gros travaux en petites tâches et donnez une échéance à chacune.", 1),
        ("q_place", "Place fixe pour les objets", "Donnez une place fixe aux clés, au téléphone et au portefeuille.", 0),
        ("q_list", "Listes bien en vue", "Placez vos listes et rappels bien en vue, avec des couleurs pour les priorités.", 0),
        ("q_calme", "Endroit calme, pauses prévues", "Travaillez dans un endroit calme et prévoyez des pauses pour bouger.", 1),
        ("q_ecran", "Minuterie pour les écrans", "Limitez le temps d'écran avec une minuterie ou une application.", 0),
        ("q_som", "Sommeil régulier", "Gardez des heures de sommeil régulières et sortez les écrans de la chambre.", 1),
        ("q_boug", "Activité physique régulière", "Bougez régulièrement.", 1),
        ("q_tcc", "TCC ou accompagnement TDAH", "La thérapie cognitivo-comportementale ou un accompagnement en TDAH aide à s'organiser, en plus du médicament.", 0)]),
]

# Documents à copier ou à imprimer : (id, titre, âges, groupes repris)
DOCS = [("feuille", "Feuille de conseils", ["petit", "enfant", "ado", "adulte"], ["maison", "perso"]), ("ecole", "Lettre pour l'école", ["enfant", "ado"], ["ecole"]),
        ("etudes", "Lettre pour le cégep ou l'université", ["ado", "adulte"], ["etudes"]), ("travail", "Lettre pour l'employeur", ["adulte"], ["travail"])]
# Ressources de la feuille : (texte, âges)
RESSOURCES = [
    ("École : demandez une rencontre pour un plan d'intervention.", ["enfant", "ado"]),
    ("CLSC ou Info-Social 811 : soutien psychosocial, en tout temps au 811.", ["petit", "enfant", "ado", "adulte"]),
    ("Associations PANDA, pour les familles : associationpanda.qc.ca", ["petit", "enfant", "ado"]),
    ("Tel-jeunes, volet parents : teljeunes.com/fr/parents", ["petit", "enfant", "ado"]),
    ("CADDAC, adaptations aux études et au travail : caddac.ca/fr", ["ado", "adulte"]),
    ("Québec.ca : cherchez « TDAH ».", ["petit", "enfant", "ado", "adulte"]),
    ("Idées suicidaires : 9-8-8 ou 1 866 APPELLE. Danger immédiat : 911.", ["petit", "enfant", "ado", "adulte"])]
