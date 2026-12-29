# -*- coding: utf-8 -*-
"""Échelle fine et précisions du comparateur des analgésiques (voir outils/comparateur_commun.py).
Le tableau garde ses symboles; ces valeurs ne servent qu'au classement de l'outil d'aide à la décision."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data

OPIOIDES = ("codeine", "trama", "tapen", "morph", "hydromo", "oxy", "bupre")

FIN = {
    # +3 : traite aussi la comorbidité, avec une indication canadienne (dépression).
    "depression": {"dulox": 3},
    # −3 : risque grave sans contre-indication formelle (surdose d'opioïdes, de venlafaxine).
    "surdose": {"codeine": -3, "trama": -3, "tapen": -3, "hydromo": -3, "oxy": -3, "venla": -3},
    # −1 : prudence ou simple ajustement de dose.
    "hta": {"dulox": -1},
    "cyp3a4": {"bupre": -1},
    "foie": {"venla": -1},
    "rein": {"gaba": -1, "prega": -1, "venla": -1, "oxy": -1, "diclot": -1},
}

QUESTIONS = {
    "rein": dict(texte="Préciser la fonction rénale", options=[
        dict(id="grave", libelle="DFGe < 30 ml/min ou dialyse"),
        dict(id="moderee", libelle="DFGe 30 à 59 ml/min",
             c={"ibu": -2, "napro": -2, "cele": -2, "diclot": -1, "dulox": 0, "trama": 0, "tapen": 0, "codeine": -1, "oxy": -1,
                "gaba": -1, "prega": -1, "venla": -1},
             note="DFGe 30 à 59 : ajuster les gabapentinoïdes et la venlafaxine selon la clairance (fiches); AINS : cure courte au "
                  "besoin, créatinine et potassium à surveiller."),
    ]),
    "tus": dict(texte="Le trouble est-il actif ?", options=[
        dict(id="actif", libelle="trouble actif"),
        dict(id="remission", libelle="en rémission, ou traitement par agonistes opioïdes stable",
             c={m: -3 for m in OPIOIDES},
             note="Antécédent de trouble lié aux substances : opioïde seulement si aucune autre option, avec entente de traitement, "
                  "petites quantités et coordination avec le prescripteur du traitement par agonistes. Douleur chronique : on suggère de ne pas "
                  "proposer d'essai d'opioïde (recommandation conditionnelle, ligne directrice canadienne 2025)."),
    ]),
    "glaucome": dict(texte="Quelle situation ?", options=[
        dict(id="nonmaitrise", libelle="glaucome à angle fermé non maîtrisé", c={"dulox": "XX", "ami": -3, "nortri": -3, "cyclo": -3},
             note="Glaucome à angle fermé non maîtrisé : avis ophtalmologique avant tout agent anticholinergique ou qui dilate la pupille."),
        dict(id="maitrise", libelle="glaucome maîtrisé ou traité (iridotomie)", c={"ami": -1, "nortri": -1, "cyclo": -1, "dulox": -1}),
        dict(id="urinaire", libelle="rétention urinaire ou hypertrophie de la prostate seulement", c={"dulox": -1},
             note="Rétention urinaire : les opioïdes peuvent aussi l'aggraver."),
    ]),
    "anticoag": dict(texte="Quel médicament ?", options=[
        dict(id="warf", libelle="warfarine",
             note="Warfarine : l'acétaminophène pris régulièrement (plus de 2 g/j) peut augmenter le RNI; surveiller."),
        dict(id="aod", libelle="anticoagulant oral direct (apixaban, rivaroxaban, dabigatran, édoxaban)"),
        dict(id="antiplaq", libelle="antiplaquettaire seulement (AAS à faible dose, clopidogrel)", c={"dulox": -1, "venla": -1},
             note="AAS : l'ibuprofène et le naproxène gênent son effet antiplaquettaire; prendre l'AAS au moins 30 minutes avant."),
    ]),
}
