# -*- coding: utf-8 -*-
"""Échelle fine et précisions du comparateur des antidépresseurs (voir outils/comparateur_commun.py).
Le tableau garde ses symboles; ces valeurs ne servent qu'au classement de l'outil d'aide à la décision."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data
from comparateur_commun import x_vers

_C = {l["id"]: l["c"] for g in data.GROUPES for l in g["lignes"]}

FIN = {
    # +3 : 1re intention qui traite aussi la comorbidité, avec une indication canadienne.
    "tabac": {"bup": 3},                                   # Zyban : indiqué pour la cessation tabagique
    "boulimie": {"fluox": 3},                              # seule molécule indiquée au Canada pour la boulimie
    "fibromyalgie": {"dulox": 3},                          # indiquée : fibromyalgie
    "msk": {"dulox": 3},                                   # indiquée : douleur chronique lombaire et arthrosique
    "neuropathie": {"dulox": 3},                           # indiquée : neuropathie diabétique douloureuse
    # −3 : désavantages marqués, cotés XX en 2017 (ou à éviter selon Beers), sans contre-indication.
    "asthenie": {"mirt": -3, "quet": -3},
    "sedatif": {"bup": -3},
    "poids": {"parox": -3, "mirt": -3, "quet": -3},
    "oubli": {"parox": -3, "venla": -3},
    "surdose": {"cit": -3, "venla": -3, "bup": -3},
    "polypharmacie": {"fluox": -3, "fluvox": -3, "parox": -3},
    "cyp2d6": {"fluox": -3, "parox": -3, "bup": -3},
    "enceinte": {"parox": -3},
    "plus65": {"parox": -3},
    # −1 : prudence ou simple ajustement de dose.
    "hta": {"dulox": -1},
    "cyp3a4": {"quet": -1, "levo": -1, "vila": -1, "arip": -1, "brex": -1, "zur": -1},
    "foie": {"venla": -1, "quet": -1, "brex": -1, "esk": -1},
    "rein": {"parox": -1, "cit": -1, "escit": -1, "bup": -1, "mirt": -1, "venla": -1, "desv": -1, "levo": -1, "brex": -1, "zur": -1},
}

QUESTIONS = {
    "cyp2d6": dict(texte="Quel substrat du CYP2D6 ?", options=[
        dict(id="tamox", libelle="tamoxifène", c={"parox": "XX", "fluox": "XX", "bup": "XX", "sert": -2, "dulox": -2, "fluvox": -1},
             note="Tamoxifène : préférer un antidépresseur qui inhibe peu le CYP2D6 (venlafaxine, desvenlafaxine, mirtazapine; "
                  "citalopram ou escitalopram)."),
        dict(id="opio", libelle="codéine ou tramadol", c={"parox": -3, "fluox": -3, "bup": -3, "sert": -2, "dulox": -2, "fluvox": -1},
             note="Codéine, tramadol : analgésie réduite par l'inhibition du CYP2D6; tramadol : syndrome sérotoninergique et convulsions "
                  "possibles avec un ISRS ou un IRSN."),
        dict(id="autre", libelle="autre substrat (métoprolol, antipsychotique, atomoxétine…)",
             c={"parox": -2, "fluox": -2, "bup": -2, "sert": -1, "dulox": -1, "fluvox": -1},
             note="Autre substrat du CYP2D6 : réduire sa dose au besoin et surveiller ses effets (ex. bradycardie sous métoprolol)."),
    ]),
    "saignement": dict(texte="Quel médicament ?", options=[
        dict(id="warf", libelle="warfarine", c={"fluox": -3, "fluvox": -3},
             note="Warfarine : RNI au début, aux changements de dose et à l'arrêt de l'antidépresseur (fluoxétine et fluvoxamine : "
                  "inhibition du CYP2C9)."),
        dict(id="aod", libelle="anticoagulant oral direct (apixaban, rivaroxaban, dabigatran, édoxaban)",
             note="Anticoagulant oral direct : risque de saignement majeur semblable d'un ISRS à l'autre (Rahman 2024); surveiller les "
                  "signes de saignement."),
        dict(id="clopi", libelle="clopidogrel", c={"fluox": -3, "fluvox": -3, "bup": -1},
             note="Clopidogrel : risque hémorragique additif; surveiller les signes de saignement.",
             notes={"fluox": "Clopidogrel : la fluoxétine réduit son activation (CYP2C19; Bykov 2017).",
                    "fluvox": "Clopidogrel : la fluvoxamine réduit son activation (CYP2C19; Bykov 2017).",
                    "bup": "Clopidogrel (inhibiteur du CYP2B6) : concentrations de bupropion augmentées; préférer une dose plus faible."}),
        dict(id="aas", libelle="AAS à faible dose seulement", c=x_vers(_C["saignement"], -1),
             note="AAS à faible dose : hausse modeste du risque digestif; IPP si d'autres facteurs de risque."),
        dict(id="ains", libelle="AINS",
             note="AINS : risque digestif nettement accru; ajouter un IPP ou éviter l'association."),
    ]),
    "qt": dict(texte="Préciser la situation", options=[
        dict(id="long", libelle="QT long connu ou syndrome du QT long congénital",
             note="QT long : éviter les autres agents qui allongent le QT; ECG et électrolytes (K, Mg)."),
        dict(id="rx", libelle="prend un médicament qui allonge le QT (QT de base normal)", c={"cit": -3, "escit": -3},
             note="Médicament qui allonge le QT : ECG de départ et de suivi, corriger K et Mg, respecter les doses maximales (renvoi b)."),
    ]),
    "glaucome": dict(texte="Le glaucome est-il maîtrisé ?", options=[
        dict(id="non", libelle="non maîtrisé, ou angle étroit non traité"),
        dict(id="oui", libelle="maîtrisé, traité par iridotomie, ou à angle ouvert", c={"dulox": -1, "parox": -1},
             note="Glaucome maîtrisé : examen ophtalmologique en cas de doute sur l'angle."),
    ]),
}
