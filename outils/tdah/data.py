# -*- coding: utf-8 -*-
"""Contenu de l'outil « Suivi du TDAH » (/tdah/) : critères, questions et conduites, checklist, profil, médicaments et règles de choix.
Doses et intentions : tableau CADDRA de mai 2026, comparé aux monographies de Santé Canada. Conduites : lignes directrices CADDRA 4.1,
outil de l'INESSS (2024), modules PABP. Après un changement : sh outils/tdah/construire.sh, puis les tests (scénario tdah)."""

import plus

MAJ = "Décembre 2026"
LD = "https://adhdlearn.caddra.ca/wp-content/uploads/2022/08/Canadian-ADHD-Practice-Guidelines-French-4.1_Final_6_1_21.pdf"
INESSS = "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/ServicesSociaux/INESSS_TDAH_Outil_Prise_en_charge.pdf"
HC = "https://pdf.hres.ca/dpd_pm/%s.PDF"

# clé : (nom court, référence complète, lien)
SOURCES = {
    "tab": ("CADDRA, tableau des médicaments (mai 2026)", "CADDRA. Guide pour les traitements pharmacologiques du TDAH au Canada, mai 2026.", "https://www.caddra.ca/"),
    "ld": ("CADDRA, lignes directrices 4.1", "CADDRA. Lignes directrices canadiennes sur le TDAH, édition 4.1, 2020.", LD),
    "inesss": ("INESSS 2024", "INESSS. Outil d'aide à la prise en charge : TDAH, jeunes de moins de 18 ans et transition vers la vie adulte, novembre 2024.", INESSS),
    "pabpa": ("PABP, adulte (2023)", "Fondation pour l'apprentissage médical. Module PABP « Le TDAH chez l'adulte », vol. 31 (2), février 2023.", "https://fmpe.org/"),
    "pabpe": ("PABP, enfant (2020)", "Fondation pour l'apprentissage médical. Module PABP « Le TDAH chez les enfants », vol. 28 (14), novembre 2020.", "https://fmpe.org/"),
    "gxr26": ("INESSS, guanfacine (mai 2026)", "INESSS. Avis au ministre : guanfacine en monothérapie pour le TDAH, mai 2026.",
              "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Inscription_medicaments/Avis_au_ministre/Juin_2026/Avis_20260504/Guanfacine_EA_2026_05.pdf"),
    "gxrd": ("INESSS, guanfacine (décision du 25 juin 2026)", "INESSS. Guanfacine, versions génériques (TDAH) : avis de mai 2026 et décision de la ministre du 25 juin 2026.",
             "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/guanfacine-versions-generiques-7813.html"),
    "atxd": ("INESSS, atomoxétine (décision du 25 juin 2026)", "INESSS. Atomoxétine, versions génériques (TDAH) : avis de mai 2026 et décision de la ministre du 25 juin 2026.",
             "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/atomoxetine-versions-generiques-tdah-8150.html"),
    "quid": ("INESSS, Quillivant ER (décision du 25 juin 2026)", "INESSS. Quillivant ER (TDAH) : décision de la ministre du 25 juin 2026.", "https://www.inesss.qc.ca/thematiques/medicaments/medicaments-evaluation-aux-fins-dinscription/extrait-davis-au-ministre/quillivant-er-tdah-8149.html"),
    "ine26": ("INESSS, avis de juin 2026", "INESSS. Avis à la ministre, médicaments innovateurs, 3 juin 2026 (inscription des psychostimulants à longue action, p. 146).",
              "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Inscription_medicaments/Avis_au_ministre/Juin_2026/Avis_20260504/Avis_%C3%A0_la_ministre_-__M%C3%A9dicaments_innovateurs_-_3_juin_2026.pdf"),
    "ined26": ("INESSS, avis de décembre 2026", "INESSS. Avis à la ministre, transmission du 2 novembre 2026 (dextroamphétamine en comprimés de 5 mg, p. 80).",
               "https://www.inesss.qc.ca/fileadmin/doc/INESSS/Inscription_medicaments/Avis_au_ministre/D%C3%A9cembre_2026/Avis_20261102/Avis_%C3%A0_la_ministre_-_M%C3%A9dicaments_innovateurs_et_multisources_-_Transmission_du_2_novembre_2026.pdf"),
    "ramq19": ("CADDRA Québec 2019 (couverture)", "CADDRA et Université Laval. Tableau des médicaments du TDAH au Québec, septembre 2019 (codes et couverture).",
               "https://www.cliniquefocus.com/wp-content/uploads/2020/12/caddra_fr_quebec_september2019.pdf"),
    "ramq24": ("Trousse québécoise 2024 (couverture)", "Association des pharmaciens en santé mentale du Québec. TDAH : boîte à outils, 2024.",
               "https://appsq.org/wp-content/uploads/2024/06/TDAH-boite-a-outil.pdf"),
    "hta": ("Hypertension Canada 2020", "Hypertension Canada. Lignes directrices 2020, adultes et enfants.",
            "https://guidelines.hypertension.ca/wp-content/uploads/2022/09/Hypertension-Canada-2020-Comprehensive-Guidelines-for-Prevention-Diagnosis-Risk-Assessment-and-Treatment-of-Hypertension-in-Adults-and-Children.pdf"),
    "m_add": ("Monographie, Adderall XR", "Santé Canada. Monographie d'Adderall XR, 12 septembre 2025.", HC % "00081719"),
    "m_dya": ("Monographie, Dyanavel XR", "Santé Canada. Monographie de Dyanavel XR, 20 octobre 2026.", HC % "00086449"),
    "m_con26": ("Monographie, Concerta (juin 2026)", "Santé Canada. Monographie de Concerta, juin 2026.", HC % "00085021"),
    "m_vyv26": ("Monographie, Vyvanse (nov. 2026)", "Santé Canada. Monographie de Vyvanse, 30 novembre 2026.", HC % "00086836"),
    "m_vyv": ("Monographie, lisdexamfétamine", "Santé Canada. Monographie d'Apo-Lisdexamfetamine.", HC % "00084950"),
    "m_dex": ("Monographie, Dexedrine", "Santé Canada. Monographie de Dexedrine et Dexedrine Spansule.", HC % "00083629"),
    "m_bip": ("Monographie, Biphentin", "Santé Canada. Monographie de Biphentin, 15 juillet 2026.", HC % "00085367"),
    "m_con": ("Monographie, méthylphénidate ER-C", "Santé Canada. Monographie de Teva-Methylphenidate ER-C (générique de Concerta).", HC % "00054413"),
    "m_foq": ("Monographie, Foquest", "Santé Canada. Monographie de Foquest.", HC % "00072557"),
    "m_jor": ("Monographie, Jornay PM", "Santé Canada. Monographie de Jornay PM, 14 janvier 2026.", HC % "00083170"),
    "m_qui": ("Monographie, Quillivant ER", "Santé Canada. Monographie de Quillivant ER, 11 février 2026.", HC % "00083471"),
    "m_atx": ("Monographie, atomoxétine", "Santé Canada. Monographie de Teva-Atomoxetine.", HC % "00052053"),
    "m_gxr": ("Monographie, Intuniv XR", "Santé Canada. Monographie d'Intuniv XR, 14 octobre 2025.", HC % "00082036"),
}

TYPES = [("eval", "Évaluation"), ("ajust", "Ajustement"), ("suivi", "Suivi stable")]
AGES = [("petit", "Moins de 6 ans"), ("enfant", "6 à 12 ans"), ("ado", "13 à 17 ans"), ("adulte", "18 ans et plus")]
NIVEAUX = {"urgence": "Urgence, sans délai", "jour": "Évaluation le jour même", "48h": "Avant de poursuivre", "traiter": "Traiter et suivre", "note": "À noter"}

# ---------------------------------------------------------------- critères (libellés courts, paraphrasés)
INATT = [("i1", "Fautes d'inattention, détails manqués"), ("i2", "Attention difficile à soutenir"), ("i3", "Semble ne pas écouter"),
         ("i4", "Consignes et tâches non terminées"), ("i5", "Organisation difficile"), ("i6", "Évite l'effort mental soutenu"),
         ("i7", "Perd ses objets"), ("i8", "Facilement distrait"), ("i9", "Oublis au quotidien")]
HYPER = [("h1", "Remue les mains ou les pieds, se tortille"), ("h2", "Se lève quand il faut rester assis"),
         ("h3", "Court ou grimpe partout (ado, adulte : agitation intérieure)"), ("h4", "Difficulté à se tenir tranquille dans les loisirs"),
         ("h5", "Toujours en action, « monté sur un ressort »"), ("h6", "Parle trop"), ("h7", "Répond avant la fin de la question"),
         ("h8", "Difficulté à attendre son tour"), ("h9", "Interrompt ou s'impose")]
AUTRES_CRIT = [("cr_debut", "Symptômes présents avant 12 ans", "Critère B : plusieurs symptômes avant 12 ans. Chez l'adulte, chercher les bulletins et le témoignage d'un proche.", "début avant 12 ans"),
               ("cr_duree", "Présents depuis au moins 6 mois", "Critère A : à un degré qui ne correspond pas au niveau de développement.", "≥ 6 mois"),
               ("cr_ctx", "Dans au moins 2 milieux", "Critère C : maison, école ou travail, loisirs, relations.", "≥ 2 milieux"),
               ("cr_fct", "Nuisent au fonctionnement", "Critère D : répercussions claires sur la vie sociale, scolaire ou professionnelle.", "atteinte du fonctionnement"),
               ("cr_autre", "Pas mieux expliqués par une autre cause", "Critère E : trouble anxieux, de l'humeur ou psychotique, intoxication, sommeil, thyroïde, audition, vision, médicament.", "autres causes écartées")]
ECHELLES = [("asrs", "ASRS (18 ans et plus)", "p. ex. 5/6", ["adulte"]), ("snap", "SNAP-IV", "p. ex. parent 2,1", ["enfant", "ado"]), ("wfirs", "WFIRS", "p. ex. 1,2", ["enfant", "ado", "adulte"])]
LIENS_ECHELLES = [("ASRS (Harvard et OMS)", "https://www.hcp.med.harvard.edu/ncs/asrs.php", "adulte"), ("SNAP-IV et WFIRS (trousse CADDRA, connexion requise)", "https://adhdlearn.caddra.ca/toolkit/", "enfant ado"), ("WFIRS (trousse CADDRA, connexion requise)", "https://adhdlearn.caddra.ca/toolkit/", "adulte")]


# ---------------------------------------------------------------- questions et conduites
SOURCES.update(plus.SOURCES)
HEADS, HEADS_AIDE, MESURES, DOCS, RESSOURCES = plus.HEADS, plus.HEADS_AIDE, plus.MESURES, plus.DOCS, plus.RESSOURCES


def c(niveau, texte, *src, ages=None, meds=None):
    d = {"niveau": niveau, "texte": texte, "src": list(src)}
    if ages:
        d["ages"] = ages
    if meds:
        d["meds"] = meds
    return d


T3 = ["eval", "ajust", "suivi"]
TS = ["ajust", "suivi"]
A3 = ["enfant", "ado", "adulte"]
STIM = ["amp", "mph"]
# opts : (valeur, libellé, mot de la note, anormal)
QUESTIONS = [
    dict(id="rep", types=TS, ages=A3, lib="Réponse au traitement", opts=[("bon", "Bonne", "bonne réponse au tx", 0), ("part", "Partielle", "réponse partielle", 1), ("nul", "Nulle", "aucune réponse", 1), ("perdu", "Effet perdu", "perte d'effet", 1)],
         conduites={
             "part": [c("traiter", "Revoir l'observance, l'heure de prise et les objectifs, puis monter au palier suivant si le médicament est toléré.", "ld")],
             "nul": [c("traiter", "Monter jusqu'à la dose optimale ou au maximum toléré. Sans effet : passer à l'autre classe de stimulants avant la 2e intention. Revoir aussi le diagnostic et les comorbidités.", "ld")],
             "perdu": [c("traiter", "Chercher une nouvelle condition, une mauvaise observance ou un changement de générique. Dose auparavant efficace : une pause du stimulant est conseillée plutôt qu'une hausse.", "ld")]}),
    dict(id="ei", types=TS, ages=A3, lib="Effets indésirables", opts=[("non", "Aucun", "pas d'EI", 0), ("leg", "Tolérables", "EI tolérables", 0), ("lim", "Limitants", "EI limitants", 1)],
         conduites={"lim": [c("traiter", "Effets plus que légers ou à risque : passer à une autre classe. Effets légers ou liés à la libération : même molécule, autre libération. La dose peut aussi être réduite.", "ld")]}),
    dict(id="fct", types=T3, ages=A3, lib="Fonctionnement (école, travail, relations)", opts=[("bon", "Bon", "fonctionnement bon", 0), ("diff", "Difficile", "fonctionnement atteint", 1)],
         conduites={"diff": [c("traiter", "Préciser un ou deux objectifs mesurables. Enfant et adolescent : entraînement aux habiletés parentales, mesures à l'école, plan d'intervention.", "ld", "inesss", ages=["enfant", "ado"]),
                             c("traiter", "Préciser un ou deux objectifs mesurables. Psychoéducation, TCC en appoint, mesures d'adaptation au travail ou aux études.", "ld", "pabpa", ages=["adulte"])]}),
    dict(id="duree", types=TS, ages=A3, lib="Durée de l'effet", opts=[("ok", "Suffisante", "durée suffisante", 0), ("court", "Trop courte", "effet trop court", 1), ("long", "Trop longue", "effet trop long", 1)],
         conduites={
             "court": [c("traiter", "Choisir une libération plus longue, ou ajouter en fin de journée une petite dose à courte action de la même molécule. La dose totale reste sous le maximum.", "ld", meds=STIM)],
             "long": [c("traiter", "Prendre le médicament plus tôt le matin ou choisir une libération plus courte.", "ld", meds=STIM)]}),
    dict(id="obs", types=TS, ages=A3, lib="Prise du médicament", opts=[("bon", "Régulière", "bonne observance", 0), ("oubli", "Oublis", "oublis", 1)],
         conduites={"oubli": [c("48h", "Guanfacine : 2 doses consécutives oubliées ou plus, reprendre la titration. Oublis fréquents : choisir un autre agent, à cause du risque d'hypertension de rebond.", "m_gxr", "ld", meds=["gxr"]),
                              c("traiter", "Associer la prise à une routine, impliquer un proche, simplifier à une prise par jour.", "ld")]}),
    dict(id="app", types=TS, ages=A3, lib="Appétit", opts=[("bon", "Normal", "appétit normal", 0), ("bas", "Diminué", "appétit diminué", 1), ("perte", "Perte de poids", "perte de poids", 1)],
         conduites={
             "bas": [c("traiter", "Prendre le médicament pendant ou après le déjeuner. Repas nourrissant le soir et collations quand l'effet s'estompe.", "ld")],
             "perte": [c("48h", "Mesurer le poids et la taille, tracer la courbe. Réduire la dose, changer d'agent ou envisager un congé du psychostimulant si la croissance est compromise. Aucun congé avec l'atomoxétine ou la guanfacine.", "ld", "inesss", ages=["enfant", "ado"]),
                       c("traiter", "Suivre le poids, chercher une autre cause et un trouble alimentaire. Réduire la dose ou changer d'agent.", "ld", ages=["adulte"])]}),
    dict(id="som", types=T3, ages=A3, lib="Sommeil", opts=[("bon", "Bon", "sommeil bon", 0), ("ins", "Insomnie", "insomnie", 1), ("somn", "Somnolence", "somnolence", 1), ("ronf", "Ronflements", "ronflements", 1)],
         conduites={
             "ins": [c("traiter", "Hygiène du sommeil. Sous stimulant : prise plus tôt, libération plus courte ou autre agent. Vérifier si l'insomnie précédait le traitement.", "ld")],
             "somn": [c("traiter", "Guanfacine : fréquente au début et aux changements de dose. Elle se prend le matin ou le soir ; la fractionner réduit parfois les effets indésirables. Prudence au volant.", "ld", "m_gxr", meds=["gxr"]),
                      c("traiter", "Chercher un trouble du sommeil, une apnée ou un médicament sédatif.", "ld")],
             "ronf": [c("traiter", "Chercher une apnée du sommeil : elle peut imiter ou aggraver le TDAH.", "ld")]}),
    dict(id="hum", types=TS, ages=A3, lib="Humeur sous traitement", opts=[("ok", "Stable", "humeur stable", 0), ("reb", "Irritable en fin d'effet", "rebond en fin de journée", 1), ("plat", "Éteint, trop concentré", "émoussement", 1), ("trist", "Triste ou anxieux", "tristesse ou anxiété", 1)],
         conduites={
             "reb": [c("traiter", "Effet de rebond : libération plus longue, ou petite dose à courte action avant la fin de l'effet. Offrir une collation.", "ld", meds=STIM), c("traiter", "Situer l'irritabilité par rapport à la prise et chercher une autre cause.", "ld", meds=["atx", "gxr"])],
             "plat": [c("traiter", "Apathie sous traitement : signe possible d'une dose trop élevée. Si le malaise survient quand l'effet diminue, penser plutôt au sevrage de fin de dose.", "ld")],
             "trist": [c("traiter", "Évaluer un trouble anxieux ou dépressif et le risque suicidaire. Traiter d'abord le trouble le plus invalidant.", "ld")]}),
    dict(id="tic", types=TS, ages=A3, lib="Tics", opts=[("non", "Aucun", "pas de tics", 0), ("oui", "Nouveaux ou accrus", "tics nouveaux ou accrus", 1)],
         conduites={"oui": [c("traiter", "Les tics fluctuent : observer d'abord s'ils sont légers. Aggravés par un stimulant : l'atomoxétine peut être envisagée ; la guanfacine est prometteuse.", "ld")]}),
    dict(id="card", types=T3, ages=A3, lib="Syncope, douleur thoracique ou dyspnée à l'effort, palpitations", opts=[("non", "Non", "pas de sx cardiaques", 0), ("oui", "Oui", "sx cardiaques", 1)],
         conduites={"oui": [c("jour", "Ne pas commencer ni augmenter. Suspendre le stimulant ou l'atomoxétine et évaluer rapidement : examen, ECG, avis en cardiologie. Symptômes actifs ou instabilité : urgence.", "ld", "m_con"),
                            c("jour", "Guanfacine : chercher une hypotension ou une bradycardie. Ne pas cesser d'un coup.", "ld", "m_gxr", meds=["gxr"])]}),
    dict(id="fam", types=["eval"], ages=A3, lib="Mort subite ou cardiopathie héréditaire dans la famille", opts=[("non", "Non", "pas d'ATCD fam. de mort subite", 0), ("oui", "Oui", "ATCD fam. de mort subite", 1)],
         conduites={"oui": [c("48h", "Évaluation cardiaque avant tout médicament : ECG et avis en cardiologie ou en pédiatrie selon le cas.", "ld", "inesss")]}),
    dict(id="suic", types=T3, ages=A3, lib="Idées suicidaires ou violentes", opts=[("non", "Non", "pas d'idées suicidaires", 0), ("pas", "Oui, sans plan", "idées suicidaires sans plan", 1), ("plan", "Oui, avec plan", "idées suicidaires avec plan", 1)],
         conduites={
             "pas": [c("jour", "Évaluer le risque et établir un plan de sécurité avec un proche. Cette situation passe avant le TDAH. Atomoxétine : revoir le traitement sans délai.", "ld", "m_atx")],
             "plan": [c("urgence", "Ne pas laisser la personne seule. Évaluation en urgence. Ligne 1 866 APPELLE ou 9-8-8.", "ld")]}),
    dict(id="psy", types=T3, ages=A3, lib="Hallucinations, idées délirantes ou manie", opts=[("non", "Non", "pas de sx psychotiques ni maniaques", 0), ("oui", "Oui", "sx psychotiques ou maniaques", 1)],
         conduites={"oui": [c("jour", "Cesser le stimulant. Évaluation psychiatrique rapide : traiter la psychose ou la manie avant le TDAH.", "ld", "pabpa")]}),
    dict(id="cons", types=T3, ages=["ado", "adulte"], lib="Alcool, cannabis ou autres drogues", opts=[("non", "Non", "pas de consommation à risque", 0), ("leg", "Usage occasionnel", "consommation occasionnelle", 0), ("prob", "Usage problématique", "consommation problématique", 1)],
         conduites={"prob": [c("48h", "Trouble grave : le traiter d'abord. Sinon, traiter les deux en même temps. Préférer une longue action ou un non-stimulant, éviter la courte action, prescrire de petites quantités.", "ld", "pabpa")]}),
    dict(id="det", types=TS, ages=["ado", "adulte"], lib="Perte, partage ou renouvellement hâtif", opts=[("non", "Non", "pas de détournement", 0), ("oui", "Oui", "détournement soupçonné", 1)],
         conduites={"oui": [c("48h", "En parler ouvertement. Entente de traitement, ordonnances à intervalles courts, passage à une longue action ou à un non-stimulant.", "ld", "pabpa")]}),
    dict(id="cond", types=T3, ages=["ado", "adulte"], lib="Conduite automobile", opts=[("non", "Ne conduit pas", "ne conduit pas", 0), ("ok", "Sécuritaire", "conduite sécuritaire", 0), ("risq", "Accidents ou infractions", "conduite à risque", 1)],
         conduites={"risq": [c("traiter", "Le TDAH non traité augmente le risque d'accident. Couvrir les heures de conduite, y compris le soir. Pas de cellulaire, d'alcool ni de drogue. Le signalement à la SAAQ relève du jugement du médecin.", "ld")]}),
    dict(id="fcj", types=TS, ages=A3, lib="TA et FC sous traitement", opts=[("ok", "Attendues", "TA et FC attendues", 0), ("haute", "Trop élevées", "TA ou FC trop élevée", 1), ("basse", "Trop basses", "TA ou FC trop basse", 1)],
         conduites={
             "haute": [c("48h", "Comparer aux valeurs d'avant le traitement et, sous stimulant, avant et après une dose le même jour. Chercher la caféine, un décongestionnant ou un autre sympathomimétique. Effet qui pose un risque : passer à une autre classe.", "ld")],
             "basse": [c("48h", "Guanfacine : chercher des étourdissements, une syncope ou une déshydratation. Ne pas cesser d'un coup : 1 mg au plus aux 3 à 7 jours.", "ld", "m_gxr", meds=["gxr"]),
                       c("48h", "La guanfacine abaisse la TA et la FC : prudence avant de la commencer.", "ld", "m_gxr")]}),
    dict(id="gros", types=T3, ages=["ado", "adulte"], lib="Grossesse en cours, projet ou contraception absente", opts=[("so", "Sans objet", "", 0), ("non", "Non", "pas de projet de grossesse", 0), ("oui", "Oui", "grossesse ou projet", 1)],
         conduites={"oui": [c("48h", "Soupeser avec la personne les bienfaits du traitement et les risques pour le fœtus. Mesures non pharmacologiques d'abord si le fonctionnement le permet. Allaitement : méthylphénidate préféré.", "pabpa", "ld")]}),
]

EFFETS = [
    ("gi", "Nausées ou douleurs abdominales", "nausées ou douleurs abdominales", "Prendre avec de la nourriture. Atomoxétine : fréquent au début, monter plus lentement.", ["ld", "m_atx"]),
    ("cep", "Céphalées", "céphalées", "Souvent passager : s'atténue parfois en quelques jours ou semaines à dose stable.", ["ld"]),
    ("bou", "Bouche sèche", "bouche sèche", "Effet fréquent des trois classes. S'atténue parfois à dose stable.", ["ld"]),
    ("etour", "Étourdissements au lever", "étourdissements au lever", "Mesurer la TA couché et debout. Guanfacine : hydratation, montée plus lente ou dose réduite.", ["ld", "m_gxr"]),
    ("ray", "Doigts froids ou qui changent de couleur", "Raynaud", "Phénomène de Raynaud possible sous stimulant ou atomoxétine : examiner les doigts, réduire la dose ou changer d'agent.", ["ld"]),
    ("pri", "Érection prolongée ou douloureuse", "priapisme", "Plus de 4 heures : urgence. Cesser le stimulant ou l'atomoxétine.", ["ld"]),
    ("uri", "Difficulté à uriner", "rétention urinaire", "Atomoxétine : réduire la dose ou cesser. Rétention complète : urgence.", ["ld", "m_atx"]),
    ("ict", "Jaunisse, urines foncées, prurit", "sx hépatiques", "Atomoxétine : cesser et mesurer les enzymes hépatiques le jour même.", ["ld", "m_atx"]),
    ("sex", "Baisse de la libido ou troubles sexuels", "baisse de la libido ou troubles sexuels", "Surtout sous atomoxétine. Effet trop incommodant : essayer une autre classe.", ["ld", "m_atx", "inesss"], ["ado", "adulte"]),
]

EXAMEN = {
    "ta_sev": c("jour", "TA ≥ 180/110 : reprendre la mesure et évaluer le jour même. Ne pas donner de stimulant ni d'atomoxétine.", "ld", "hta"),
    "ta_adulte": c("48h", "TA ≥ 140/90 : reprendre la mesure. Ne pas commencer ni augmenter un stimulant ou l'atomoxétine avant l'évaluation. L'hypertension modérée à grave est une contre-indication.", "ld", "hta"),
    "ta_ado": c("48h", "TA > 130/85 (12 à 17 ans) : reprendre la mesure à trois visites et comparer au 95e percentile. Ne pas commencer ni augmenter un stimulant ou l'atomoxétine d'ici là.", "hta", "ld"),
    "ta_enfant": c("48h", "TA > 120/80 (6 à 11 ans) : reprendre la mesure à trois visites et comparer au 95e percentile. Ne pas commencer ni augmenter un stimulant ou l'atomoxétine d'ici là.", "hta", "ld"),
    "poids": c("traiter", "Perte de poids depuis la dernière mesure : revoir l'appétit, l'horaire des repas et la dose. Enfant et adolescent : tracer la courbe de croissance.", "ld", "inesss"),
}

# ---------------------------------------------------------------- profil : (id, libellé, mémo, mot de la note)
PROFIL = [
    ("Comorbidités", [
        ("anx", "Trouble anxieux", "Le TDAH et l'anxiété se traitent en parallèle ; le plus invalidant d'abord.", "trouble anxieux"),
        ("dep", "Dépression modérée à grave", "À traiter avant le TDAH. Une dépression légère n'empêche pas de traiter le TDAH d'abord.", "dépression modérée à grave"),
        ("bip", "Trouble bipolaire", "À stabiliser d'abord, avec un psychiatre.", "trouble bipolaire"),
        ("psych", "Psychose ou manie, actuelle ou passée", "Contre-indication des stimulants selon CADDRA.", "ATCD de psychose ou de manie"),
        ("tus", "Trouble de l'usage d'une substance", "Grave : à traiter avant le TDAH.", "trouble de l'usage d'une substance"),
        ("tics", "Tics ou syndrome de Tourette", "Pas une contre-indication selon CADDRA, contrairement à certaines monographies.", "tics"),
        ("top", "Opposition ou agressivité", "Optimiser d'abord le traitement du TDAH, avec une intervention psychosociale.", "opposition ou agressivité"),
        ("tsa", "Trouble du spectre de l'autisme", "Réponse moins constante, plus d'effets indésirables.", "TSA"),
        ("insom", "Insomnie", "À évaluer avant de choisir la durée d'action.", "insomnie"),
        ("alim", "Trouble alimentaire ou poids faible", "Anorexie et boulimie : à dépister avant un stimulant.", "trouble alimentaire ou poids faible"),
        ("enur", "Énurésie", "", "énurésie"),
        ("epil", "Épilepsie", "", "épilepsie"),
    ]),
    ("Contre-indications et précautions", [
        ("cardio", "Cardiopathie ou arythmie importante", "Structurelle, symptomatique, ou artériosclérose avancée.", "cardiopathie"),
        ("hta", "Hypertension modérée à grave ou non maîtrisée", "", "HTA non maîtrisée"),
        ("qt", "QT long ou médicament qui l'allonge", "", "QT long"),
        ("thyr", "Hyperthyroïdie non traitée", "", "hyperthyroïdie"),
        ("glau", "Glaucome à angle fermé", "", "glaucome à angle fermé"),
        ("pheo", "Phéochromocytome", "", "phéochromocytome"),
        ("rayn", "Raynaud ou vasculopathie périphérique", "", "Raynaud"),
        ("foie", "Insuffisance hépatique", "", "insuffisance hépatique"),
        ("rein", "Insuffisance rénale grave", "DFG sous 30 ml/min/1,73 m².", "insuffisance rénale"),
        ("gross", "Grossesse", "", "grossesse"),
        ("allait", "Allaitement", "", "allaitement"),
        ("inobs", "Prise quotidienne peu fiable", "Risque d'hypertension de rebond avec la guanfacine.", "observance difficile"),
    ]),
    ("Médicaments associés", [
        ("imao", "IMAO dans les 14 derniers jours, ou linézolide", "", "IMAO ou linézolide"),
        ("isrs", "ISRS ou IRSN", "", "ISRS ou IRSN"),
        ("cyp2d6", "Paroxétine, fluoxétine, bupropion ou quinidine", "Inhibiteurs du CYP2D6.", "inhibiteur du CYP2D6"),
        ("atc", "Antidépresseur tricyclique", "", "tricyclique"),
        ("apsy", "Antipsychotique", "", "antipsychotique"),
        ("bblo", "Bêtabloquant ou clonidine", "", "bêtabloquant ou clonidine"),
        ("cyp3a4", "Inhibiteur ou inducteur du CYP3A4", "P. ex. kétoconazole, clarithromycine, carbamazépine, rifampicine, pamplemousse.", "interaction CYP3A4"),
        ("aco", "Warfarine", "", "warfarine"),
        ("aed", "Phénytoïne, phénobarbital, primidone ou acide valproïque", "", "anticonvulsivant"),
    ]),
]

# ---------------------------------------------------------------- médicaments (ordre du tableau CADDRA)
G = ("enfant", "ado", "adulte")
def par(e, a, d):
    return dict(zip(G, (e, a, d)))


EXC = ("Médicament d'exception pour le TDAH. Code SN280 selon des documents de 2019 et 2024 : à confirmer dans la liste en vigueur.", ["ine26", "ramq19", "ramq24"])
MEDS = [
    dict(id="adderall", nom="Sels mixtes d'amphétamine (Adderall XR)", court="Adderall XR", dci="sels mixtes d'amphétamine", classe="amp", action="long", h="12 h", h0=12, h1=12, moment="le matin",
         intention=par(1, 1, 1), depart=par(5, 5, 5), departTxt="5 à 10 mg le matin", palier=[5, 10], palierTxt="5 à 10 mg aux 7 jours",
         max=par(30, 30, 30), maxTxt=par("30 mg/j", "20 mg/j, jusqu'à 30 mg/j au besoin", "20 mg/j, jusqu'à 30 mg/j au besoin"),
         doses=[5, 10, 15, 20, 25, 30], prise="ouvre", priseTxt="Capsule à avaler, ou à ouvrir et saupoudrer sans croquer les granules.", couv="exc", ramq=EXC, mono="m_add"),
    dict(id="dyanavel", nom="Amphétamine (Dyanavel XR)", court="Dyanavel XR", dci="amphétamine", classe="amp", action="long", h="13 h", h0=13, h1=13, moment="le matin",
         intention=par(1, 2, 1), depart=par(2.5, 2.5, 2.5), departTxt="2,5 ou 5 mg le matin", palier=[2.5, 5], palierTxt="2,5 à 5 mg aux 4 à 7 jours",
         max=par(20, 20, 20), maxTxt=par("20 mg/j", "non établi de 13 à 17 ans (20 mg/j aux autres âges)", "20 mg/j"),
         doses=[2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20], prise="croque", priseTxt="Comprimé à croquer ou à avaler ; celui de 5 mg se coupe en deux.", couv="?",
         ramq=("Commercialisé en 2026. Couverture à confirmer.", ["gxr26"]), mono="m_dya"),
    dict(id="vyvanse", nom="Lisdexamfétamine (Vyvanse)", court="Vyvanse", dci="lisdexamfétamine", classe="amp", action="long", h="13 à 14 h", h0=13, h1=14, moment="le matin",
         intention=par(1, 1, 1), depart=par(20, 20, 20), departTxt="20 à 30 mg le matin", palier=[10, 20], palierTxt="10 à 20 mg aux 7 jours",
         max=par(60, 60, 60), maxTxt=par("60 mg/j", "60 mg/j", "60 mg/j"), doses=[10, 20, 30, 40, 50, 60], prise="ouvre",
         priseTxt="Gélule à avaler, ou contenu dissous dans l'eau, le jus d'orange ou le yogourt. Existe en comprimé à croquer.", couv="exc",
         ramq=("Gélules et génériques : médicament d'exception pour le TDAH, code SN280 selon des documents de 2019 et 2024, à confirmer. Comprimés à croquer : non inscrits, décision en suspens (juin 2026).", ["ine26", "ramq19", "ramq24"]), mono="m_vyv"),
    dict(id="spansule", nom="Dextroamphétamine (Dexedrine Spansule)", court="Dexedrine Spansule", dci="dextroamphétamine", classe="amp", action="moyen", h="6 à 8 h", h0=6, h1=8, moment="le matin",
         intention=par(2, 2, 2), depart=par(10, 10, 10), departTxt="10 mg le matin", palier=[5, 5], palierTxt="5 mg aux 7 jours",
         max=par(30, 30, 50), maxTxt=par("20 à 30 mg/j", "20 à 30 mg/j", "50 mg/j (monographie : rarement plus de 40 mg/j)"),
         doses=[10, 15, 20, 25, 30, 35, 40, 45, 50], prise="ouvre", priseTxt="Capsules de 10 et 15 mg à avaler, ou à ouvrir et saupoudrer sans croquer les granules.", couv="oui",
         ramq=("Couvert selon une trousse québécoise de 2024 : à confirmer dans la liste en vigueur.", ["ramq24"]), mono="m_dex"),
    dict(id="dexedrine", nom="Dextroamphétamine (Dexedrine, comprimés)", court="Dexedrine, comprimés", dci="dextroamphétamine", classe="amp", action="court", h="4 h", h0=4, h1=4, moment="",
         intention=par(2, 2, 2), depart=par(5, 5, 5), departTxt="2,5 à 5 mg, 2 fois par jour", palier=[5, 5], palierTxt="5 mg aux 7 jours",
         max=par(30, 30, 50), maxTxt=par("20 à 30 mg/j", "20 à 30 mg/j", "50 mg/j (monographie : rarement plus de 40 mg/j)"),
         doses=[5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
         prise="ouvre", priseTxt="Comprimé sécable de 5 mg.", couv="oui",
         ramq=("Couvert : comprimé générique de 5 mg inscrit, section régulière (décembre 2026).", ["ined26"]), mono="m_dex"),
    dict(id="biphentin", nom="Méthylphénidate (Biphentin)", court="Biphentin", dci="méthylphénidate", classe="mph", action="long", h="10 à 12 h", h0=10, h1=12, moment="le matin",
         intention=par(1, 1, 1), depart=par(10, 10, 10), departTxt="10 à 20 mg le matin", palier=[10, 10], palierTxt="10 mg aux 7 jours",
         max=par(60, 60, 80), maxTxt=par("60 mg/j", "60 mg/j", "80 mg/j"), doses=[10, 15, 20, 30, 40, 50, 60, 70, 80], prise="ouvre",
         priseTxt="Capsule à avaler, ou à ouvrir et saupoudrer sans croquer les granules.", couv="exc", ramq=EXC, mono="m_bip"),
    dict(id="concerta", nom="Méthylphénidate (Concerta)", court="Concerta", dci="méthylphénidate", classe="mph", action="long", h="12 h", h0=12, h1=12, moment="le matin",
         intention=par(1, 1, 1), depart=par(18, 18, 18), departTxt="18 mg le matin", palier=[18, 18], palierTxt="18 mg aux 7 jours",
         max=par(54, 54, 72), maxTxt=par("54 mg/j", "54 mg/j", "72 mg/j"), doses=[18, 27, 36, 54, 72], prise="entier",
         priseTxt="Comprimé à avaler entier. Les génériques n'ont pas tous le même mode de libération : surveiller la réponse après un changement.", couv="exc", ramq=EXC, mono="m_con"),
    dict(id="foquest", nom="Méthylphénidate (Foquest)", court="Foquest", dci="méthylphénidate", classe="mph", action="long", h="13 à 16 h", h0=13, h1=16, moment="le matin",
         intention=par(1, 1, 1), depart=par(25, 25, 25), departTxt="25 mg le matin", palier=[10, 15], palierTxt="10 à 15 mg, au moins 5 jours par palier",
         max=par(70, 70, 100), maxTxt=par("70 mg/j", "70 mg/j", "100 mg/j"), doses=[25, 35, 45, 55, 70, 85, 100], prise="ouvre",
         priseTxt="Capsule à avaler, ou à ouvrir et saupoudrer.", couv="exc",
         ramq=("Médicament d'exception pour le TDAH. Code à confirmer dans la liste en vigueur.", ["ine26"]), mono="m_foq"),
    dict(id="jornay", nom="Méthylphénidate (Jornay PM)", court="Jornay PM", dci="méthylphénidate", classe="mph", action="long", h="12 h, début 8 à 10 h après la prise", h0=12, h1=12, moment="le soir",
         intention=par(1, 2, 2), depart=par(20, 20, 20), departTxt="20 mg le soir (vers 20 h, entre 18 h 30 et 21 h 30)", palier=[20, 20], palierTxt="20 mg aux 7 jours",
         max=par(100, 100, 100), maxTxt=par("100 mg/j, sans dépasser 3,7 mg/kg/j", "non établi (100 mg/j de 6 à 12 ans)", "non établi (100 mg/j de 6 à 12 ans)"),
         doses=[20, 40, 60, 80, 100], prise="ouvre", priseTxt="Capsule à avaler, ou à ouvrir et saupoudrer. Jamais le matin.", couv="?",
         ramq=("Couverture à confirmer.", ["gxr26"]), mono="m_jor"),
    dict(id="quillivant", nom="Méthylphénidate (Quillivant ER)", court="Quillivant ER", dci="méthylphénidate", classe="mph", action="long", h="8 à 12 h", h0=8, h1=12, moment="le matin",
         intention=par(1, 2, 2), depart=par(20, 20, 20), departTxt="20 mg le matin", palier=[10, 20], palierTxt="10, 15 ou 20 mg aux 7 jours",
         max=par(60, 60, 60), maxTxt=par("60 mg/j", "non établi (60 mg/j de 6 à 12 ans)", "non établi (60 mg/j de 6 à 12 ans)"),
         doses=[20, 30, 40, 50, 60], prise="croque", priseTxt="Comprimé à croquer (8 à 12 h) ou suspension (12 h), non interchangeables.", couv="non",
         ramq=("Non inscrit : décision en suspens (25 juin 2026). Disponibilité au Québec à confirmer.", ["quid"]), mono="m_qui"),
    dict(id="ritalin", nom="Méthylphénidate à courte action (Ritalin)", court="Méthylphénidate à courte action", dci="Ritalin et génériques", classe="mph", action="court", h="3 à 4 h", h0=3, h1=4, moment="",
         intention=par(2, 2, 2), depart=par(10, 10, 10), departTxt="5 mg, 2 à 3 fois par jour", palier=[5, 10], palierTxt="5 à 10 mg/j aux 7 jours",
         max=par(60, 60, 60), maxTxt=par("60 mg/j", "60 mg/j", "60 mg/j"),
         doses=[10, 15, 20, 30, 40, 50, 60],
         prise="ouvre", priseTxt="Comprimé sécable, qui peut être écrasé.", couv="oui",
         ramq=("Couvert selon des documents de 2019 et 2024 : à confirmer dans la liste en vigueur.", ["ramq19", "ramq24"]), mono=None),
    dict(id="atx", nom="Atomoxétine (Strattera)", court="Atomoxétine", dci="Strattera et génériques", classe="atx", action="24", h="jusqu'à 24 h", h0=24, h1=24, moment="",
         intention=par(2, 2, 2), depart=par(None, None, 40), departTxt="0,5 mg/kg/j (plus de 70 kg ou adulte : 40 mg/j)", palier=[0, 0],
         palierTxt="après 7 à 14 jours : 0,8 puis 1,2 mg/kg/j (plus de 70 kg ou adulte : 60 puis 80 mg/j)",
         max=par(100, 100, 100), maxTxt=par("1,4 mg/kg/j ou 100 mg/j, le moindre des deux", "1,4 mg/kg/j ou 100 mg/j, le moindre des deux", "1,4 mg/kg/j ou 100 mg/j, le moindre des deux"),
         doses=[10, 18, 25, 40, 60, 80, 100], prise="entier", priseTxt="Capsule à avaler entière, une fois par jour ou en 2 prises. Effet complet en 6 à 8 semaines. Pas de prise au besoin.", couv="exc",
         ramq=("Médicament d'exception, enfants et adolescents : après un mauvais contrôle avec le méthylphénidate et une amphétamine, ou en cas d'intolérance grave ou de contre-indication. Après 18 ans : seulement si le traitement a été amorcé et remboursé avant cet âge. Capsules de 80 et 100 mg non inscrites.", ["atxd", "gxr26"]), mono="m_atx"),
    dict(id="gxr", nom="Guanfacine XR (Intuniv XR)", court="Guanfacine XR", dci="Intuniv XR et génériques", classe="gxr", action="24", h="jusqu'à 24 h", h0=24, h1=24, moment="",
         intention=par(2, 2, 3), depart=par(1, 1, 1), departTxt="1 mg, matin ou soir", palier=[1, 1], palierTxt="1 mg au plus, au moins 7 jours par palier",
         max=par(4, 7, 4), maxTxt=par("4 mg/j", "7 mg/j seule, 4 mg/j en appoint d'un stimulant", "hors indication après 17 ans : avis spécialisé"),
         doses=[1, 2, 3, 4, 5, 6, 7], prise="entier", priseTxt="Comprimé à avaler entier, sans repas riche en gras ni pamplemousse. Ne jamais cesser d'un coup : 1 mg de moins aux 3 à 7 jours.", couv="exc",
         ramq=("Génériques : médicament d'exception, enfants et adolescents, avec un stimulant ou seule (depuis juin 2026) : après un mauvais contrôle avec le méthylphénidate et une amphétamine, ou en cas d'intolérance grave ou de contre-indication. Après 18 ans : seulement si le traitement a été amorcé et remboursé avant cet âge.", ["gxrd", "gxr26"]), mono="m_gxr"),
]
ATX_PALIERS = [[20, 30, [10, 18, 25]], [30, 45, [18, 25, 40]], [45, 65, [25, 40, 60]], [65, 70.01, [40, 60, 80]]]
# Une dose par moment de la journée. PRISES : doses offertes à chaque prise (à défaut, les doses du jour). REPARTITION : comment se divise la dose du
# jour des comprimés à courte action (matin, midi, PM), selon le tableau CADDRA et les monographies.
MOMENTS = [["am", "Matin", "le matin"], ["midi", "Midi", "le midi"], ["pm", "PM", "en PM"], ["soir", "Soir", "le soir"]]
PRISES = {"dexedrine": [2.5, 5, 7.5, 10, 12.5, 15, 17.5, 20, 22.5, 25], "ritalin": [2.5, 5, 7.5, 10, 15, 20, 25, 30], "concerta": [18, 27, 36, 45, 54, 63, 72], "atx": [10, 18, 25, 35, 36, 40, 50, 60, 80, 100]}
REPARTITION = {"dexedrine": {str(v): [v / 2, v / 2] for v in range(5, 55, 5)},
               "ritalin": {"10": [5, 5], "15": [5, 5, 5], "20": [10, 10], "30": [10, 10, 10], "40": [20, 20], "50": [20, 20, 10], "60": [20, 20, 20]}}
# Essais antérieurs : produits sans précision, et effets secondaires en cause [clé, libellé, note].
ESSAIS_PLUS = [["mph", "Méthylphénidate, produit inconnu"], ["amp", "Amphétamine, produit inconnu"], ["autre", "Autre médicament"]]
ESSAIS_EFFETS = [["app", "Appétit ou poids", "perte d'appétit ou de poids"], ["ins", "Insomnie", "insomnie"], ["irr", "Irritabilité ou rebond", "irritabilité ou rebond"], ["anx", "Anxiété", "anxiété"],
                 ["hum", "Tristesse ou émoussement", "tristesse ou émoussement"], ["tic", "Tics", "tics"], ["cep", "Céphalées", "céphalées"], ["gi", "Digestifs", "troubles digestifs"],
                 ["cv", "Palpitations, TA ou FC", "palpitations, TA ou FC"], ["som", "Somnolence", "somnolence"], ["aut", "Autre effet", "autre effet"]]
# Association de médicaments du TDAH : [niveau, titre, texte, sources]. niveau : note (appuyée), 48h (prudence ou maximum dépassé).
ASSOCIATIONS = {
    "court": ["note", "Appoint de courte action", "Courte action ajoutée à un stimulant prolongé de la même classe : couvre la partie de la journée qui ne l'est pas. Plus de risque de mésusage qu'avec une longue action.", ["ld"]],
    "memeclasse": ["48h", "Deux stimulants de la même classe", "L'appoint décrit par CADDRA est une courte action ajoutée à une longue action. Vérifier qu'il ne s'agit pas d'un doublon.", ["ld"]],
    "deuxclasses": ["48h", "Méthylphénidate et amphétamine ensemble", "Effets sympathiques additifs : surveillance étroite de la TA et de la FC, ou association à éviter. Avis spécialisé à envisager.", ["ld"]],
    "gxr_jeune": ["note", "Guanfacine en appoint d'un stimulant", "Association approuvée de 6 à 17 ans quand la réponse au stimulant est insuffisante. Maximum de la guanfacine en appoint : 4 mg/j.", ["ld", "m_gxr", "tab"]],
    "gxr_adulte": ["48h", "Guanfacine et stimulant chez l'adulte", "Association non approuvée après 17 ans : avis spécialisé.", ["ld", "m_gxr"]],
    "atx_stim": ["48h", "Atomoxétine et stimulant", "Association non approuvée, réservée aux cas complexes et réfractaires. Effets sympathiques additifs : surveiller la TA et la FC.", ["ld"]],
    "atx_gxr": ["48h", "Atomoxétine et guanfacine", "Association non approuvée : seule la guanfacine ajoutée à un stimulant l'est. Avis spécialisé.", ["ld"]],
    "max": ["48h", "Dose au-delà du maximum", "", ["tab", "ld"]],
    "amp": ["note", "Total des amphétamines", "Les mg de ces produits ne s'additionnent pas d'une amphétamine à l'autre : l'outil ne vérifie pas leur total.", ["tab"]],
}
GXR_CIBLE = [[25, 34, "2 à 3"], [34, 41.5, "2 à 4"], [41.5, 49.5, "3 à 5"], [49.5, 58.5, "3 à 6"], [58.5, 999, "4 à 7"]]

# Règles : si (id du profil), cibles (classe, action, id ou « tous »), effet : X écarte, sinon points ; prudence : le motif s'affiche en alerte.
def r(si, cibles, pts, texte, *src, prud=False, ages=None):
    d = {"si": si, "sur": cibles.split(), "pts": pts, "texte": texte, "src": list(src)}
    if prud:
        d["prud"] = 1
    if ages:
        d["ages"] = ages
    return d


REGLES = [
    r("imao", "amp mph atx", "X", "Contre-indiqué avec un IMAO et dans les 14 jours suivants ; éviter avec le linézolide.", "ld"),
    r("glau", "amp mph atx", "X", "Contre-indiqué : glaucome à angle fermé.", "ld"),
    r("thyr", "amp mph atx", "X", "Contre-indiqué : hyperthyroïdie non traitée.", "ld"),
    r("pheo", "amp mph atx", "X", "Contre-indiqué : phéochromocytome.", "ld"),
    r("hta", "amp mph atx", "X", "Contre-indiqué : hypertension modérée à grave. À réévaluer une fois la TA maîtrisée.", "ld"),
    r("hta", "gxr", 1, "N'augmente ni la TA ni la FC. Surveiller l'hypotension et le rebond à l'arrêt.", "ld"),
    r("cardio", "amp mph atx", "X", "Contre-indiqué : maladie cardiovasculaire symptomatique ou anomalie structurelle importante.", "ld"),
    r("cardio", "gxr", 0, "Avis en cardiologie d'abord : risque de bradycardie, d'hypotension et de syncope.", "ld", "m_gxr", prud=True),
    r("psych", "amp mph", "X", "Contre-indiqué : antécédent de psychose ou de manie (CADDRA). Le PABP limite la contre-indication à l'état symptomatique : avis en psychiatrie.", "ld", "pabpa"),
    r("psych", "atx gxr", 0, "Surveiller les symptômes psychotiques ou maniaques ; avis en psychiatrie.", "ld", prud=True),
    r("bip", "tous", 0, "Stabiliser l'humeur d'abord, avec un psychiatre. Ensuite, petite dose et montée lente.", "ld", prud=True),
    r("dep", "tous", 0, "Traiter d'abord la dépression modérée à grave et le risque suicidaire.", "ld", prud=True),
    r("dep", "atx", -1, "Surveiller les idées suicidaires, surtout au début.", "ld", "m_atx", prud=True),
    r("anx", "amp mph", 0, "Montée plus lente. Si l'anxiété augmente, réduire ou cesser et la traiter.", "ld", prud=True),
    r("anx", "biphentin jornay spansule dexedrine", -0.5, "Monographie : contre-indiqué en cas d'anxiété ou de tension. CADDRA ne retient pas cette contre-indication.", "ld", "m_bip", "m_jor", "m_dex", prud=True),
    r("anx", "atx", 1, "N'aggrave pas l'anxiété associée.", "ld", "m_atx"),
    r("anx", "gxr", 1, "Bien tolérée quand une anxiété est associée.", "ld", ages=["enfant", "ado"]),
    r("tus", "court", -4, "Éviter la courte action : risque de mésusage plus élevé.", "ld", "pabpa", prud=True),
    r("tus", "amp mph", 0, "Trouble grave : le traiter d'abord. Petites quantités, surveiller le détournement. Des monographies citent la toxicomanie comme contre-indication.", "ld", "pabpa", "m_foq", prud=True),
    r("tus", "atx", 2, "Pas un stimulant : risque de mésusage faible.", "ld", "gxr26"),
    r("tus", "gxr", 1, "Pas un stimulant : risque de mésusage faible.", "ld", "gxr26"),
    r("tics", "amp mph", 0, "Pas une contre-indication selon CADDRA ; surveiller les tics.", "ld", prud=True),
    r("tics", "biphentin jornay spansule dexedrine", -0.5, "Monographie : contre-indiqué en cas de tics moteurs ou de Tourette.", "m_bip", "m_jor", "m_dex", prud=True),
    r("tics", "atx", 1, "Option si un stimulant aggrave les tics.", "ld", "m_atx"),
    r("tics", "gxr", 1, "Option si un stimulant aggrave les tics.", "ld", ages=["enfant", "ado"]),
    r("top", "gxr", 1, "Option quand l'opposition ou l'agressivité persiste, seule ou en appoint d'un stimulant.", "ld", ages=["enfant", "ado"]),
    r("top", "atx", 1, "Option quand l'opposition persiste malgré un stimulant optimisé.", "ld"),
    r("tsa", "tous", 0, "Petite dose de départ et montée lente : plus d'effets indésirables.", "ld", prud=True),
    r("insom", "vyvanse foquest dyanavel", -1, "Longue durée d'effet : peut retarder l'endormissement.", "ld", "tab"),
    r("insom", "atx", 1, "Option si un stimulant aggrave l'insomnie.", "ld"),
    r("insom", "gxr", 1, "Option si un stimulant aggrave l'insomnie.", "ld", ages=["enfant", "ado"]),
    r("alim", "amp mph atx", -1, "Peut réduire l'appétit et le poids. Anorexie ou boulimie : avis spécialisé avant de commencer.", "ld", prud=True),
    r("enur", "atx", 1, "Parfois utile quand une énurésie est associée.", "ld"),
    r("epil", "amp mph", 0, "Précaution : surveiller les convulsions ; cesser si elles augmentent.", "ld", prud=True),
    r("qt", "gxr", -2, "Généralement non recommandée avec un médicament qui allonge le QT.", "ld", prud=True),
    r("qt", "atx", -2, "Envisager une autre option : prudence en cas de QT long.", "ld", "m_atx", prud=True),
    r("rayn", "amp mph atx", 0, "Peut aggraver un phénomène de Raynaud : examiner les doigts à chaque visite.", "ld", prud=True),
    r("foie", "atx", -1, "Réduire : 50 % de la dose si Child-Pugh B, 25 % si Child-Pugh C.", "m_atx", prud=True),
    r("foie", "gxr", -1, "Précaution : ajuster la dose.", "ld", prud=True),
    r("rein", "vyvanse", 0, "DFG de 15 à 30 : 50 mg/j au maximum.", "m_vyv", prud=True),
    r("rein", "amp mph gxr", 0, "Précaution en insuffisance rénale : monter lentement.", "ld", prud=True),
    r("gross", "tous", 0, "Soupeser les bienfaits et les risques avec la personne. Mesures non pharmacologiques d'abord si possible.", "ld", "pabpa", prud=True),
    r("allait", "mph", 1, "Préféré pendant l'allaitement.", "pabpa"),
    r("allait", "amp atx gxr", 0, "Le méthylphénidate est préféré pendant l'allaitement.", "pabpa", prud=True),
    r("inobs", "gxr", "X", "Contre-indiquée si la prise quotidienne n'est pas fiable : risque d'hypertension de rebond.", "ld"),
    r("isrs", "amp mph", 0, "Surveiller un syndrome sérotoninergique au début et aux changements de dose.", "ld", prud=True),
    r("cyp2d6", "atx", -1, "Taux augmentés : commencer à la dose habituelle, puis n'augmenter qu'après 14 jours si toléré.", "ld", "m_atx", prud=True),
    r("cyp2d6", "amp", 0, "Taux d'amphétamine possiblement augmentés : montée lente.", "ld", "m_dex", prud=True),
    r("atc", "atx", -3, "Généralement non recommandée avec un tricyclique.", "ld", prud=True),
    r("atc", "amp mph", 0, "Surveiller la TA, la FC et les effets du tricyclique.", "ld", prud=True),
    r("apsy", "amp mph", 0, "Antipsychotique et stimulant : avis en médecine spécialisée chez les moins de 18 ans.", "inesss", prud=True, ages=["enfant", "ado"]),
    r("apsy", "gxr", -2, "Généralement non recommandée avec un antipsychotique (QT, sédation).", "ld", prud=True),
    r("bblo", "gxr", -3, "Clonidine : non recommandée. Bêtabloquant : bradycardie, bloc AV et rebond, à éviter selon l'INESSS.", "ld", "inesss", prud=True),
    r("cyp3a4", "gxr", -1, "Inhibiteur puissant ou modéré : réduire la dose de moitié. Inducteur : une dose plus élevée peut être nécessaire.", "m_gxr", prud=True),
    r("aco", "mph", 0, "Suivre l'INR de près au début et à chaque changement de dose.", "ld", prud=True),
    r("aed", "mph", 0, "Peut élever la phénytoïne, le phénobarbital et la primidone : doser au besoin.", "ld", prud=True),
    r("aed", "gxr", 0, "Taux réduits par la phénytoïne, le phénobarbital et la primidone ; peut élever l'acide valproïque.", "ld", prud=True),
    # Médicaments ajoutés par recherche (cases « x_ » posées par tdah/note.js) : tableaux d'interactions des monographies.
    r("x_qt", "gxr", -2, "Généralement non recommandée avec un médicament qui peut allonger le QT.", "m_gxr", prud=True),
    r("x_qt", "atx", 0, "Prudence avec un médicament qui peut allonger le QT.", "m_atx", prud=True),
    r("x_fc", "gxr", -3, "Non recommandée avec un médicament qui ralentit le cœur.", "m_gxr", prud=True),
    r("x_ta", "gxr", 0, "Antihypertenseur : effets additifs, risque d'hypotension et de syncope.", "m_gxr", prud=True),
    r("x_ta", "amp", 0, "Peut réduire l'effet de l'antihypertenseur : suivre la TA.", "m_vyv", prud=True),
    r("x_ta", "atx", 0, "Antihypertenseur : prudence, effet possible sur la TA.", "m_atx", prud=True),
    r("x_press", "mph atx", 0, "Prudence avec un vasopresseur : hausse possible de la TA.", "m_con", "m_atx", prud=True),
    r("x_snc", "gxr", 0, "Sédatif : somnolence additive.", "m_gxr", prud=True),
    r("x_sero", "amp mph", 0, "Risque de syndrome sérotoninergique : en reconnaître les signes.", "m_vyv", "m_con", prud=True),
    r("x_moda", "amp", -3, "Modafinil : association non recommandée, hausse possible de la TA et de la FC.", "m_vyv", prud=True),
    r("x_clon", "mph", 0, "Clonidine : événements graves rapportés, sans lien établi.", "m_con", prud=True),
    r("x_beta2", "atx", 0, "Compatible avec un bronchodilatateur inhalé ; prudence s'il est pris par la bouche ou par voie IV.", "m_atx", prud=True),
]

# ---------------------------------------------------------------- checklist : id, catégorie, visites, âges, titre, mot de la note, détails, sources, condition (« med » : un médicament est retenu ou en cours)
CATS = [("eval", "Évaluer"), ("mesure", "Mesurer"), ("agir", "Offrir et expliquer"), ("organiser", "Organiser")]
ITEMS = [
    ("tiers", "eval", ["eval"], A3, "Obtenir le point de vue d'un proche ou de l'école", "tiers informateur consulté",
     "Parent, enseignant ou conjoint. Revoir les bulletins scolaires : ils appuient le début avant 12 ans.", ["ld", "inesss"]),
    ("dev", "eval", ["eval"], A3, "Revoir le développement et les antécédents", "développement et ATCD revus",
     "Grossesse et naissance, développement, convulsions, commotions, traumatismes, antécédents familiaux de TDAH et de troubles psychiatriques.", ["ld"]),
    ("sante", "eval", ["eval"], A3, "Dépister anxiété, dépression et trouble d'apprentissage", "comorbidités dépistées",
     "PHQ-9 et GAD-7 chez l'adulte et l'adolescent, SCARED chez le jeune. Rencontrer l'adolescent seul une partie de la visite.", ["ld"]),
    ("imite", "eval", ["eval"], A3, "Écarter ce qui imite un TDAH", "dx différentiel revu",
     "Audition, vision, sommeil et apnée, thyroïde, anémie, épilepsie, médicaments, substances. Analyses seulement selon l'histoire et l'examen. EEG, imagerie et tests neuropsychologiques ne posent pas le diagnostic.", ["ld", "inesss"]),
    ("examen", "mesure", ["eval"], A3, "Faire l'examen physique", "E/P fait",
     "Cœur, système nerveux, thyroïde, peau, tics. ECG inutile si l'évaluation est normale ; à demander en présence de symptômes, d'un souffle ou d'un antécédent familial.", ["ld", "inesss"]),
    ("sv", "mesure", T3, A3, "Mesurer la TA et la FC", "TA et FC mesurées",
     "Avant le traitement, à chaque changement de dose et au suivi. Le stimulant et l'atomoxétine les augmentent un peu, la guanfacine les abaisse.", ["ld", "inesss"]),
    ("crois", "mesure", T3, ["enfant", "ado"], "Mesurer le poids et la taille, tracer la courbe", "courbe de croissance à jour",
     "Au départ, puis à chaque suivi, sur la courbe de croissance.", ["ld", "inesss"]),
    ("echelle", "eval", TS, A3, "Reprendre la même échelle qu'au départ", "échelle reprise",
     "Comparer les symptômes et le fonctionnement aux valeurs de départ : ASRS, SNAP-IV, WFIRS. Demander aussi l'avis d'un proche ou de l'école.", ["ld", "pabpa"]),
    ("obj", "agir", ["eval", "ajust"], A3, "Fixer un ou deux objectifs mesurables", "objectifs fixés",
     "Exemples : devoirs remis, retards au travail, crises du matin. Ils servent à juger la réponse.", ["ld", "pabpa"]),
    ("educ", "agir", ["eval"], A3, "Expliquer le TDAH et les traitements", "psychoéducation faite",
     "Forces et difficultés, effet attendu, effets indésirables. Le médicament fait partie d'un plan qui comprend aussi des mesures psychosociales. Les tests pharmacogénomiques ne sont pas recommandés pour choisir le médicament.", ["ld", "inesss"]),
    ("psyj", "agir", ["eval", "ajust"], ["enfant", "ado"], "Offrir les mesures psychosociales", "mesures psychosociales offertes",
     "Entraînement aux habiletés parentales, organisation, mesures à l'école. Voir « Mesures concrètes et lettres » plus bas.", ["ld", "inesss"]),
    ("psya", "agir", ["eval", "ajust"], ["adulte"], "Offrir la TCC et des mesures d'adaptation", "TCC et adaptations discutées",
     "TCC en appoint du médicament, stratégies d'organisation, adaptations au travail ou aux études. Voir « Mesures concrètes et lettres » plus bas.", ["ld", "pabpa"]),
    ("hygiene", "agir", ["eval", "suivi"], A3, "Revoir sommeil, activité physique, alimentation et écrans", "habitudes de vie revues",
     "Utiles pour le fonctionnement et la tolérance, sans remplacer le traitement.", ["ld", "inesss"]),
    ("secur", "agir", T3, ["ado", "adulte"], "Parler de mésusage et rangement sûr", "mésusage discuté",
     "Ne pas partager ni vendre, ranger sous clé, éviter alcool et cannabis. Le risque est plus élevé de 18 à 25 ans.", ["ld", "inesss", "m_dya"]),
    ("route", "agir", ["eval", "suivi"], ["ado", "adulte"], "Parler de conduite automobile", "conduite automobile discutée",
     "Prendre le médicament les jours de conduite, y compris le soir, ranger le cellulaire. Guanfacine : prudence pendant la montée des doses.", ["ld"]),
    ("besoin", "agir", ["suivi"], A3, "Réévaluer le besoin du traitement chaque année", "besoin du tx réévalué",
     "Moments utiles chez le jeune : 11 à 12 ans, 15 à 16 ans, 18 à 25 ans. Si un arrêt est essayé, réévaluer symptômes et fonctionnement. Guanfacine : réduire graduellement.", ["inesss", "ld"]),
    ("trans", "organiser", ["suivi"], ["ado"], "Préparer le passage aux soins adultes", "transition planifiée",
     "Commencer 12 à 24 mois avant le 18e anniversaire. Un médicament efficace avant 18 ans peut être poursuivi, sauf avis contraire.", ["inesss"]),
    ("surv", "organiser", T3, A3, "Prévoir ce qui sera surveillé", "surveiller TA, FC, poids, appétit, sommeil et humeur",
     "TA et FC à chaque changement de dose. Poids, appétit, sommeil et humeur à chaque visite ; taille aussi chez le jeune.", ["ld", "inesss"]),
    ("rv_e", "organiser", ["eval", "ajust"], A3, "Revoir dans 2 à 4 semaines pendant l'ajustement", "RV 2 à 4 sem",
     "Un contact téléphonique entre les visites aide à décider du palier suivant. Atomoxétine : juger l'effet complet après 6 à 8 semaines.", ["ld", "pabpe"]),
    ("rv_s", "organiser", ["suivi"], A3, "Fixer le prochain suivi", "prochain suivi fixé",
     "Aux 6 à 12 mois une fois stable (INESSS) ; aux 3 à 6 mois si la dose vient de changer, s'il y a une comorbidité ou pendant la croissance. Adulte : au moins 1 à 2 fois par an.", ["inesss", "pabpe", "pabpa"]),
]
IMPRESSION = {"eval": [("conf", "TDAH confirmé"), ("prob", "Probable, à compléter"), ("non", "Non retenu")],
              "ajust": [("maitrise", "Bien maîtrisé"), ("partiel", "Partiellement maîtrisé"), ("non_m", "Non maîtrisé")]}
IMPRESSION["suivi"] = IMPRESSION["ajust"]
RV = [("2 sem", "2 sem"), ("4 sem", "4 sem"), ("3 mois", "3 mois"), ("6 mois", "6 mois"), ("12 mois", "12 mois")]
PETIT = [("Mesures psychosociales d'abord", "Entraînement aux habiletés parentales et soutien au milieu de garde. C'est le traitement de première intention avant 6 ans.", ["pabpe", "inesss"]),
         ("Référer si le fonctionnement reste atteint", "Un médicament ne s'envisage qu'en médecine spécialisée, quand les mesures psychosociales n'ont pas suffi.", ["inesss", "ld"]),
         ("Stimulant déjà prescrit : surveiller le poids de près", "Aucun stimulant n'est autorisé au Canada avant 6 ans. Santé Canada (2026) y voit un risque possible de perte de poids plus élevé que chez l'enfant plus vieux, à la même dose. Les monographies de 2026 (Vyvanse, Concerta, Biphentin) demandent de ne pas les utiliser avant 6 ans.", ["sc26", "m_vyv26", "m_con26", "m_bip"]),
         ("Chercher une autre cause", "Audition, vision, langage, sommeil, développement, anxiété, milieu de vie.", ["ld"])]
TROISIEME = ("3e intention : bupropion (Wellbutrin), clonidine (Catapres), imipramine (Tofranil), modafinil (Alertec) et doses au-delà du maximum. À réserver à la médecine spécialisée.", ["ld", "inesss"])
