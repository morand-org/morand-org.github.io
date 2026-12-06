# -*- coding: utf-8 -*-
"""Échelle fine et précisions du comparateur de l'insomnie (voir outils/comparateur_commun.py).
Le tableau garde ses symboles; ces valeurs ne servent qu'au classement de l'outil d'aide à la décision."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data

ADRO, Z, BZD, BZRA = data.ADRO, data.Z, data.BZD, data.BZRA


def tous(ids, v):
    return {m: v for m in ids}


FIN = {
    "long": {"doxe": -1},
    # −3 : désavantage majeur sans contre-indication formelle (Beers 2023, mises en garde encadrées); −1 : prudence ou ajustement de dose.
    "plus65": {**tous(BZRA, -3), "trazo": -1, "gaba": -1},
    "chutes": {**tous(BZRA, -3), "lembo": -1, "dari": -1, "trazo": -1, "quet": -1, "gaba": -1, "mirta": -1},
    "conduite": {"lembo": -1},
    "substances": {**tous(BZRA, -3), "gaba": -1, "quet": -1},
    "ramq": tous(data.NON_INSCRITS, -1),
    "poids": {"gaba": -1},
    "grossesse": {"tema": -3},
    # +3 : traite aussi la comorbidité, avec une indication canadienne pour celle-ci.
    "depression": {"mirta": 3},
    "apnee": {"lora": -3, "oxaz": -3, "doxe": -3, "gaba": -1},
    "complexes": {"lembo": -1, "dari": -1, "tema": -1},
    "tnc": tous(BZRA, -3),
    "foie": {"eszo": -1, "lembo": -3, "dari": -3, "doxe": -1, "trazo": -1, "mirta": -1, "quet": -1, "antih": -1},
    "rein": {"eszo": -1, "mirta": -1},
    "glaucome": {"quet": -1},
    "qt": {"mirta": -1, "antih": -1},
    "psychose": {"trazo": -1, "mirta": -1},
    "cyp3a4": {"eszo": -1, "zopi": -1, "zolp": -1},
    "inducteur": {"lembo": -3, "dari": -3, "zopi": -1, "eszo": -1, "zolp": -1, "trazo": -1},
    "opioides": {**tous(BZD, -3), "lembo": -1, "dari": -1, "doxe": -1, "trazo": -1, "mirta": -1, "quet": -1, "antih": -1},
}

QUESTIONS = {
    "apnee": dict(texte="Quelle situation ?", options=[
        dict(id="grave", libelle="apnée importante non traitée ou insuffisance respiratoire grave"),
        dict(id="traitee", libelle="apnée légère, ou traitée efficacement (ventilation en pression positive)",
             c={"zopi": -2, "eszo": -2, "zolp": -2, "doxe": -1, "lembo": 0, "dari": 0},
             note="Apnée légère ou traitée : les contre-indications des hypnotiques Z visent l'apnée importante; le témazépam reste "
                  "contre-indiqué dans le syndrome d'apnée du sommeil (monographies)."),
        dict(id="mpoc", libelle="MPOC grave sans apnée", c={"dari": -1, "lembo": 0},
             notes={"dari": "MPOC grave (VEMS < 40 %) : daridorexant non étudié, prudence (monographie)."}),
    ]),
    "foie": dict(texte="Préciser l'insuffisance hépatique", options=[
        dict(id="grave", libelle="grave (Child-Pugh C)"),
        dict(id="moderee", libelle="modérée (Child-Pugh B)",
             c={"zopi": -1, "zolp": -1, "eszo": 0, "lembo": -1, "dari": -1, "doxe": -1},
             notes={"lembo": "Insuffisance hépatique modérée : lemborexant au plus 5 mg (monographie).",
                    "dari": "Insuffisance hépatique modérée : daridorexant 25 mg (monographie).",
                    "zopi": "Insuffisance hépatique légère à modérée : zopiclone 3,75 mg.",
                    "zolp": "Insuffisance hépatique : zolpidem 5 mg (monographie)."}),
    ]),
    "cyp3a4": dict(texte="Quel inhibiteur du CYP3A4 ?", options=[
        dict(id="puissant", libelle="puissant (clarithromycine, kétoconazole, itraconazole, ritonavir)"),
        dict(id="modere", libelle="modéré (diltiazem, vérapamil, érythromycine, fluconazole)",
             c={"dari": -1, "lembo": "XX", "quet": -1, "trazo": -1},
             notes={"dari": "Inhibiteur modéré du CYP3A4 : daridorexant 25 mg (monographie).",
                    "lembo": "Lemborexant : à éviter avec un inhibiteur modéré ou puissant du CYP3A (monographie)."}),
        dict(id="faible", libelle="faible (p. ex. cimétidine)",
             c={"lembo": -1, "dari": 0, "eszo": 0, "zopi": 0, "zolp": 0, "quet": 0, "trazo": 0},
             notes={"lembo": "Inhibiteur faible du CYP3A : lemborexant au plus 5 mg (monographie)."}),
    ]),
}
