# -*- coding: utf-8 -*-
"""Échelle fine et précisions du comparateur de la contraception (voir outils/comparateur_commun.py).
Le tableau garde ses symboles; ces valeurs ne servent qu'au classement de l'outil d'aide à la décision.
Correspondance avec les critères d'admissibilité médicale (CAM) : catégorie 4 -> XX (écarte); 3 -> −3; 2 -> −1."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data

CHC, COC, COC_LNG, POP, PROG, DIU, DIU_LNG, QUOT, DRSP, HORM = (data.CHC, data.COC, data.COC_LNG, data.POP, data.PROG, data.DIU,
                                                                data.DIU_LNG, data.QUOT, data.DRSP, data.HORM)
CAT2_PROG = DIU_LNG + ("implant",) + POP      # catégorie 2 des méthodes à progestatif seul (sauf l'injection)


def tous(ids, v):
    return {m: v for m in ids}


FIN = {
    "longue": {"nore": -3},
    "efficacite": {"nore": -3},
    "sanshormone": tous(DIU_LNG, -1),
    "regles": {"nore": -1},
    "irreg": {"dmpa": -1, "drsp4": -1, "lng52": -1, "lng195": -1},
    "retour": {"dmpa": -3},
    # Préférence ferme : les DIU reculent nettement sans être écartés.
    "pasdiu": tous(DIU, -3),
    "ramq": {"cuivre": -1},
    # +3 : bénéfice recherché, avec une indication canadienne pour ce problème.
    "menorragie": {"lng52": 3},
    "dysmenorrhee": {"cuivre": -1},
    "acne": {**tous(("lng20", "ngm", "drsp30", "drsp20"), 3), **tous(("lng52", "lng195", "implant", "dmpa", "nore"), -1)},
    "ado": {"dmpa": -1},
    "plus40": {**tous(CHC, -1), "dmpa": -1},
    "pp": {**tous(DIU, -1), "dmpa": -1},
    "allaite": tous(CHC, -1),
    # Obésité et antécédent familial : −1 avec le lévonorgestrel ou le norgestimate (risque relatif de TEV le plus faible).
    "imc30": {**tous(COC_LNG, -1), "timbre": -3},
    "tevfam": tous(COC_LNG, -1),
    "hta": tous(CAT2_PROG, -1),
    "cv": tous(DIU_LNG + POP, -1),
    "tev": tous(DIU_LNG + POP, -1),
    "thrombophilie": tous(CAT2_PROG, -1),
    "chirurgie": {"dmpa": -1},
    "valvulo": {"dmpa": -1},
    "diabete": tous(CAT2_PROG, -1),
    "rein": {**tous(DIU_LNG + ("implant", "nore"), -1), "dmpa": -3},
    "drepano": {"dmpa": -1, "cuivre": -1},
    "bariatrique": tous(QUOT, -3),
    "cholestase": tous(PROG, -1),
    "inducteur": {**tous(CHC + POP, -3), "implant": -1},
    "lamotrigine": tous(CHC, -3),
    "tirzepatide": tous(QUOT, -1),
    "potassium": tous(DRSP, -1),
}

RISQUE_TEV = ("césarienne, IMC ≥ 30, tabac, prééclampsie, hémorragie ou transfusion, immobilité, 35 ans ou plus, antécédent de TEV ou "
              "thrombophilie")

QUESTIONS = {
    "pp": dict(texte="Depuis combien de temps ?", options=[
        dict(id="moins21", libelle="moins de 21 jours"),
        dict(id="risque", libelle=f"21 à 42 jours, et allaite ou a un autre facteur de risque de TEV ({RISQUE_TEV})",
             c=tous(CHC, -3),
             note="De 21 à 42 jours avec l'allaitement ou un autre facteur de risque de TEV : contraceptifs combinés, catégorie 3."),
        dict(id="sans", libelle="21 à 42 jours, n'allaite pas et sans autre facteur de risque de TEV",
             c={**tous(CHC, -1), "dmpa": 0},
             note="De 21 à 42 jours, sans allaitement ni autre facteur de risque : contraceptifs combinés, catégorie 2."),
    ]),
    "tabac": dict(texte="Âge et consommation", options=[
        dict(id="fort", libelle="35 ans ou plus, 15 cigarettes ou plus par jour"),
        dict(id="faible", libelle="35 ans ou plus, moins de 15 cigarettes par jour", c={"lng20": -3, "lng30": -3, "e4": -3, "dmpa": 0},
             note="35 ans ou plus, moins de 15 cigarettes par jour : contraceptifs combinés, catégorie 3; Tri-Cira, Marvelon, Yasmin, "
                  "Yaz, Evra, NuvaRing et Haloette restent contre-indiqués par leur monographie (tabac après 35 ans)."),
        dict(id="jeune", libelle="moins de 35 ans", c={**tous(CHC, -1), "dmpa": 0},
             note="Moins de 35 ans : contraceptifs combinés, catégorie 2."),
    ]),
    "hta": dict(texte="Quelle hypertension ?", options=[
        dict(id="grave", libelle="≥ 160/100 mm Hg ou atteinte vasculaire"),
        dict(id="controlee", libelle="contrôlée, ou 140-159/90-99 mm Hg",
             c={**tous(CHC, -3), "dmpa": -1, **tous(CAT2_PROG, 0)},
             note="HTA contrôlée ou de 140-159/90-99 : contraceptifs combinés, catégorie 3; injection, catégorie 2; autres, catégorie 1."),
    ]),
    "cv": dict(texte="Quelle situation ?", options=[
        dict(id="maladie", libelle="cardiopathie ischémique ou AVC"),
        dict(id="facteurs", libelle="plusieurs facteurs de risque, sans maladie établie", c={"implant": -1},
             note="Plusieurs facteurs de risque sans maladie établie : implant, catégorie 2; contraceptifs combinés (catégorie 3 ou 4) et "
                  "injection restent contre-indiqués par la plupart des monographies (facteurs de risque multiples ou graves)."),
    ]),
    "migraine": dict(texte="Quelle migraine ?", options=[
        dict(id="aura", libelle="avec aura"),
        dict(id="sansaura", libelle="sans aura (migraine menstruelle comprise)", c={**tous(CHC, -1), "dmpa": 0},
             note="Migraine sans aura : contraceptifs combinés, catégorie 2; un schéma continu peut réduire la migraine menstruelle."),
    ]),
    "sein": dict(texte="Quand ?", options=[
        dict(id="actuel", libelle="cancer actuel ou depuis moins de 5 ans"),
        dict(id="ancien", libelle="sans récidive depuis plus de 5 ans", c=tous(tuple(m for m in HORM if m != "implant"), -3),
             note="Sans récidive depuis plus de 5 ans : méthodes hormonales, catégorie 3 (avis de l'oncologue); implant toujours "
                  "contre-indiqué par sa monographie."),
    ]),
    "inducteur": dict(texte="Quel inducteur ?", options=[
        dict(id="fort", libelle="anticonvulsivant inducteur ou rifampicine"),
        dict(id="millepertuis", libelle="millepertuis", c={**tous(CHC + POP, -1), "implant": -1, **tous(DIU, 0), "dmpa": 0},
             note="Millepertuis : implant, pilules et contraceptifs combinés, catégorie 2."),
    ]),
}
