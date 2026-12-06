# -*- coding: utf-8 -*-
"""Échelle fine et précisions du comparateur des traitements de l'anxiété (voir outils/comparateur_commun.py).
Le tableau garde ses symboles; ces valeurs ne servent qu'au classement de l'outil d'aide à la décision."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data
from comparateur_commun import x_vers

_C = {l["id"]: l["c"] for g in data.GROUPES for l in g["lignes"]}

FIN = {
    # +3 : 1re intention qui traite aussi la comorbidité, avec une indication canadienne.
    "douleur": {"dulox": 3, "prega": 3},                   # indiquées : douleur neuropathique et fibromyalgie
    "migraine": {"propra": 3},                             # indiqué : prévention de la migraine
    # −3 : désavantages marqués (XX avant la revue de décembre 2026, ou à éviter selon Beers), sans contre-indication.
    "poids": {"parox": -3, "mirt": -3, "quet": -3},
    "oubli": {"parox": -3, "venla": -3},
    "surdose": {"cit": -3, "venla": -3, "alpra": -3},
    "cyp2d6": {"parox": -3, "fluox": -3},
    "polypharmacie": {"parox": -3, "fluox": -3, "fluvox": -3},
    "enceinte": {"parox": -3},
    "plus65": {"parox": -3},
    # −1 : prudence ou simple ajustement de dose.
    "hta": {"dulox": -1},
    "cyp3a4": {"quet": -1, "arip": -1, "buspi": -1, "clona": -1, "diaz": -1},
    "foie": {"venla": -1, "quet": -1, "hydrox": -1},
    "rein": {"escit": -1, "parox": -1, "cit": -1, "venla": -1, "mirt": -1, "prega": -1, "hydrox": -1},
}

BZD_SAUF_OXAZ = ("alpra", "broma", "clona", "diaz", "lora")

QUESTIONS = {
    "alcool": dict(texte="Quelle substance ?", options=[
        dict(id="alcool", libelle="alcool"),
        dict(id="autre", libelle="autre substance seulement (opioïdes, cannabis, stimulants…)",
             c={"dulox": 0, "escit": 0, "mirt": 0, "buspi": 0},
             note="Trouble lié à une autre substance que l'alcool : benzodiazépines toujours à éviter; prégabaline : mésusage surtout en "
                  "cas de trouble lié aux opioïdes."),
    ]),
    "cyp2d6": dict(texte="Quel substrat du CYP2D6 ?", options=[
        dict(id="tamox", libelle="tamoxifène",
             c={"parox": "XX", "fluox": "XX", "sert": -2, "dulox": -2, "clomi": -2, "fluvox": -1},
             note="Tamoxifène : préférer un agent qui inhibe peu le CYP2D6 (venlafaxine, mirtazapine; citalopram ou escitalopram)."),
        dict(id="opio", libelle="codéine ou tramadol",
             c={"parox": -3, "fluox": -3, "sert": -2, "dulox": -2, "clomi": -2, "fluvox": -1},
             note="Codéine, tramadol : analgésie réduite par l'inhibition du CYP2D6; tramadol : syndrome sérotoninergique et convulsions "
                  "possibles avec un ISRS ou un IRSN."),
        dict(id="autre", libelle="autre substrat (métoprolol, antipsychotique…)",
             c={"parox": -2, "fluox": -2, "sert": -1, "dulox": -1, "clomi": -1, "fluvox": -1},
             note="Autre substrat du CYP2D6 : réduire sa dose au besoin et surveiller ses effets (ex. bradycardie sous métoprolol)."),
    ]),
    "saignement": dict(texte="Quel médicament ?", options=[
        dict(id="warf", libelle="warfarine", c={"fluox": -3, "fluvox": -3},
             note="Warfarine : RNI au début, aux changements de dose et à l'arrêt (fluoxétine et fluvoxamine : inhibition du CYP2C9)."),
        dict(id="aod", libelle="anticoagulant oral direct (apixaban, rivaroxaban, dabigatran, édoxaban)",
             note="Anticoagulant oral direct : risque de saignement majeur semblable d'un ISRS à l'autre (Rahman 2024)."),
        dict(id="clopi", libelle="clopidogrel", c={"fluox": -3, "fluvox": -3},
             note="Clopidogrel : risque hémorragique additif; surveiller les signes de saignement.",
             notes={"fluox": "Clopidogrel : la fluoxétine réduit son activation (CYP2C19; Bykov 2017).",
                    "fluvox": "Clopidogrel : la fluvoxamine réduit son activation (CYP2C19; Bykov 2017)."}),
        dict(id="aas", libelle="AAS à faible dose seulement", c=x_vers(_C["saignement"], -1),
             note="AAS à faible dose : hausse modeste du risque digestif; IPP si d'autres facteurs de risque."),
        dict(id="ains", libelle="AINS", note="AINS : risque digestif nettement accru; ajouter un IPP ou éviter l'association."),
    ]),
    "qt": dict(texte="Préciser la situation", options=[
        dict(id="long", libelle="QT long connu ou syndrome du QT long congénital",
             note="QT long : éviter les autres agents qui allongent le QT; ECG et électrolytes (K, Mg)."),
        dict(id="rx", libelle="prend un médicament qui allonge le QT (QT de base normal)", c={"cit": -3, "escit": -3},
             note="Médicament qui allonge le QT : ECG de départ et de suivi, corriger K et Mg, respecter les doses maximales (renvoi b); "
                  "l'hydroxyzine reste contre-indiquée."),
    ]),
    "glaucome": dict(texte="Le glaucome est-il maîtrisé ?", options=[
        dict(id="non", libelle="non maîtrisé, ou angle étroit non traité"),
        dict(id="oui", libelle="maîtrisé, traité par iridotomie, ou à angle ouvert",
             c={**{m: -1 for m in BZD_SAUF_OXAZ}, "clomi": -1, "dulox": -1, "hydrox": -1, "parox": -1},
             note="Glaucome maîtrisé : examen ophtalmologique en cas de doute sur l'angle; l'oxazépam reste contre-indiqué (tout antécédent "
                  "de glaucome, monographie)."),
    ]),
}
