# -*- coding: utf-8 -*-
"""Échelle fine et précisions du comparateur de la migraine (voir outils/comparateur_commun.py).
Le tableau garde ses symboles; ces valeurs ne servent qu'au classement de l'outil d'aide à la décision."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data

AINS, TRIP, MAB, PSN, BB = data.AINS, data.TRIP, data.MAB, data.PSN, data.BB


def tous(ids, v):
    return {m: v for m in ids}


FIN = {
    # +3 : choix de 1re ligne de la migraine qui traite aussi la comorbidité, avec une indication canadienne pour celle-ci.
    "hta": {"cande": 3, "propra": 3, "venla": -1, **tous(AINS, -1), "epti": -1, "frema": -1, "galca": -1},
    "depression": {"venla": 3, **tous(BB, -1), "mema": -1},
    "anxiete": {"venla": 3},
    "epilepsie": {"topi": 3, "ami": -1, "nortri": -1, "mema": -1},
    # −1 : prudence, ajustement de dose ou désavantage léger; −3 : désavantage majeur sans contre-indication formelle.
    "nausees": {"ibu": -1, "napro": -1, "acet": -1, "sumanap": -1},
    "rapide": {"nara": -1, "frova": -1},
    "surconso": {"ibu": -1, "napro": -1, "diclo": -1, "acet": -1},
    "naturel": {"topi": -1, "valpro": -1, "leve": -1, "flun": -1, "pizo": -1},
    "ramq": tous(PSN, -1),
    "plus65": {"almo": -1, "frova": -1, **tous(AINS, -1), "domp": -1, "ami": -3, "nortri": -3, "topi": -1},
    "grossesse": {"cande": -3, "onabot": -1, "ubro": -1, "rime": -1},
    "cv": {"diclo": -3, "napro": -1, "ami": -3, "venla": -1, "epti": -1, "frema": -1, "galca": -1},
    "raynaud": {"epti": -1, "frema": -1, "galca": -1, "metop": -1, **tous(TRIP, -1)},
    "asthme": {"metop": -1},
    "diabete": {"metop": -1},
    "obesite": {"nortri": -1, **tous(BB, -1)},
    "bipolaire": {"ami": -3, "nortri": -3, "venla": -3},
    "insomnie": {"venla": -1},
    "cognition": {"leve": -1, "ami": -1, "nortri": -1},
    "constipation": {"ere": -3, "epti": -1, "frema": -1, "galca": -1, "ubro": -1, "rime": -1, "nortri": -1},
    "glaucome": {"pizo": -1},
    "rein": {"nara": -3, "ubro": -1, "rime": -1, "ato": -1, "cande": -1, "lisino": -1, "nado": -1, "topi": -1, "leve": -1,
             "mema": -1, "mg": -3, "metoc": -1, "domp": -1},
    "foie": {"riza": -1, "zolmi": -1, "almo": -1, "rime": -3, "ato": -3, "ubro": -1, "acet": -1, "metoc": -1, "nortri": -1,
             "venla": -1, "topi": -1, "flun": -1, "propra": -1},
    "qt": {"venla": -1},
    "cyp3a4": {"rime": -3, "ato": -1, "almo": -1, "vera": -1},
    "imao": {"almo": -1},
}

QUESTIONS = {
    "echec_triptan": dict(texte="Quel triptan a échoué ?", options=[
        dict(id=m, libelle=data.NOM[m].lower(), c={m: "XX"},
             note="Triptan inefficace à dose adéquate et pris tôt sur 3 crises : essayer un autre triptan, une autre forme ou "
                  "l'association avec un AINS (INESSS).") for m in TRIP]),
    "cv": dict(texte="Quelle situation ?", options=[
        dict(id="etablie", libelle="maladie établie (cardiopathie ischémique, AVC ou AIT, maladie vasculaire périphérique)"),
        dict(id="hta_nm", libelle="hypertension non maîtrisée seulement",
             c={"ami": -1, "nortri": -1, "venla": -3, "diclo": -2, "napro": -2, "epti": -2, "frema": -2, "galca": -2},
             note="Hypertension non maîtrisée : la maîtriser d'abord (triptans contre-indiqués tant qu'elle ne l'est pas); un "
                  "antihypertenseur de la prophylaxie peut traiter les deux."),
        dict(id="risque", libelle="facteurs de risque seulement (sans maladie établie, tension maîtrisée)",
             c={**tous(TRIP, -1), "sumanap": -1, "ibu": -1, "napro": -1, "diclo": -2, "ami": -1, "nortri": -1, "venla": 0,
                "epti": 0, "frema": 0, "galca": 0, "ere": 0, "propra": 0, "metop": 0, "nado": 0, "cande": 0, "lisino": 0, "vera": 0,
                "ubro": 0, "rime": 0, "acet": 0},
             notes={m: "Facteurs de risque cardiovasculaire sans maladie établie : triptan possible après évaluation du risque "
                       "(monographies); envisager la 1re dose sous supervision." for m in (*TRIP, "sumanap")}),
    ]),
    "asthme": dict(texte="Quelle situation ?", options=[
        dict(id="asthme", libelle="asthme ou bronchospasme"),
        dict(id="aas", libelle="asthme déclenché par l'AAS ou un AINS", c={**tous(AINS, "XX"), "sumanap": "XX"},
             note="Asthme déclenché par l'AAS ou un AINS : tous les AINS sont contre-indiqués, y compris l'association "
                  "naproxène-sumatriptan (monographies)."),
    ]),
    "rein": dict(texte="Préciser la fonction rénale", options=[
        dict(id="grave", libelle="DFGe < 30 ml/min ou dialyse"),
        dict(id="moderee", libelle="DFGe 30 à 59 ml/min",
             c={**tous(AINS, -2), "sumanap": -2, "nara": -1, "mg": -1, "ubro": 0, "rime": 0, "ato": 0, "cande": 0, "lisino": 0,
                "nado": -1, "topi": -1, "leve": -1, "mema": 0, "metoc": 0, "domp": 0},
             note="DFGe 30 à 59 : topiramate à demi-dose si ClCr < 70 ml/min, nadolol et lévétiracétam selon la clairance (fiches); "
                  "AINS en usage ponctuel seulement."),
    ]),
    "digestif": dict(texte="Quelle situation ?", options=[
        dict(id="actif", libelle="ulcère ou saignement digestif actif",
             c={**tous(AINS, "XX"), "sumanap": "XX"},
             note="Ulcère ou saignement actif : AINS contre-indiqués (monographies)."),
        dict(id="atcd", libelle="antécédent d'ulcère ou de saignement"),
        dict(id="warf", libelle="warfarine", c={**tous(AINS, -3), "sumanap": -3, "coq10": -1},
             notes={"coq10": "Coenzyme Q10 avec la warfarine : effet anticoagulant possiblement réduit; surveiller le RIN."},
             note="Warfarine : un AINS augmente le risque de saignement; préférer un triptan seul ou l'acétaminophène (RIN si "
                  "plus de 2 g/j régulièrement)."),
        dict(id="aod", libelle="anticoagulant oral direct (apixaban, rivaroxaban, dabigatran, édoxaban)",
             c={**tous(AINS, -3), "sumanap": -3}),
        dict(id="antiplaq", libelle="antiplaquettaire seulement (AAS à faible dose, clopidogrel)",
             c={**tous(AINS, -1), "sumanap": -1},
             note="AAS à faible dose : l'ibuprofène et le naproxène gênent son effet antiplaquettaire; prendre l'AAS au moins "
                  "30 minutes avant."),
    ]),
}
