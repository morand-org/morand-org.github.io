# -*- coding: utf-8 -*-
"""Échelle fine et précisions des comparateurs (antidépresseurs, anxiété, douleur).

Le tableau garde ses symboles (OO, O, X, XX, fidèles au tableau d'Eric Teboul). Le comparateur leur donne une valeur plus fine :
    OO  = +2, ou +3 (avantage majeur : 1re intention qui traite aussi la comorbidité, avec une indication canadienne)
    O   = +1
    X   = −2, ou −1 (prudence ou simple ajustement de dose), ou −3 (désavantage majeur, sans contre-indication)
    XX  = molécule écartée
Chaque outil décrit dans son comparateur.py :
    FIN       = {ligne: {molécule: valeur}}  — seulement les valeurs qui diffèrent de OO +2, O +1, X −2;
    QUESTIONS = {ligne: dict(texte=..., options=[dict(id=..., libelle=..., c={molécule: valeur ou "XX"}, note=..., notes={...})])}
                — précisions facultatives, offertes quand la ligne est cochée; « non précisé » garde la cote du tableau.
Ce module vérifie que la valeur fine concorde avec le symbole du tableau et ajoute aux lignes du comparateur la justification,
les références, les valeurs fines et les précisions."""
import sys

DEFAUT = {"OO": 2, "O": 1, "X": -2}
PERMIS = {"OO": (2, 3), "O": (1,), "X": (-1, -2, -3)}
NIVEAUX = {3: "avantage majeur", 2: "avantage net", 1: "avantage", 0: "neutre", -1: "prudence ou ajustement de dose", -2: "désavantage",
           -3: "désavantage majeur"}


def cote(v):
    t = (v or "").split()
    return t[0] if t and t[0] in ("O", "OO", "X", "XX") else ""


def _lignes_brutes(data):
    return {l["id"]: l for g in data.GROUPES for l in g["lignes"]}


def valider(data, FIN, QUESTIONS):
    """Arrête la génération si une valeur fine ou une précision est incohérente avec le tableau."""
    brutes, ids, err = _lignes_brutes(data), set(data.IDS), []
    for lid, d in FIN.items():
        if lid not in brutes:
            err.append(f"FIN : ligne inconnue {lid}"); continue
        for m, f in d.items():
            s = cote(brutes[lid]["c"].get(m, ""))
            if m not in ids:
                err.append(f"FIN {lid} : molécule inconnue {m}")
            elif s not in PERMIS:
                err.append(f"FIN {lid}/{m} : case « {s or 'vide'} », aucune valeur fine possible")
            elif f not in PERMIS[s]:
                err.append(f"FIN {lid}/{m} : {f} incompatible avec {s} (permis : {PERMIS[s]})")
            elif f == DEFAUT[s]:
                err.append(f"FIN {lid}/{m} : {f} est déjà la valeur par défaut de {s}")
    for lid, q in QUESTIONS.items():
        if lid not in brutes:
            err.append(f"QUESTIONS : ligne inconnue {lid}"); continue
        vus = set()
        if not q.get("texte") or not q.get("options"):
            err.append(f"QUESTIONS {lid} : texte et options requis")
        for o in q.get("options", []):
            if o["id"] in vus or not o["id"]:
                err.append(f"QUESTIONS {lid} : option {o['id']!r} en double ou vide")
            vus.add(o["id"])
            for m, v in o.get("c", {}).items():
                if m not in ids:
                    err.append(f"QUESTIONS {lid}/{o['id']} : molécule inconnue {m}")
                if v != "XX" and v not in range(-3, 4):
                    err.append(f"QUESTIONS {lid}/{o['id']}/{m} : valeur {v!r} hors de l'échelle")
            for m in o.get("notes", {}):
                if m not in ids:
                    err.append(f"QUESTIONS {lid}/{o['id']} : note pour une molécule inconnue {m}")
    if err:
        sys.exit("Comparateur incohérent :\n  " + "\n  ".join(err))


def enrichir(lignes, data, REFS, FIN, QUESTIONS):
    """Ajoute à chaque ligne du comparateur : just (justification), refs (clés), f (valeur fine) dans les cases et q (précisions).
    Retourne le dictionnaire des citations utilisées {clé: citation}."""
    valider(data, FIN, QUESTIONS)
    brutes, cles = _lignes_brutes(data), []
    for l in lignes:
        b = brutes.get(l["id"])
        if not b:
            continue
        l["just"] = b["just"]
        l["refs"] = [k for k in b["refs"] if k in REFS]
        cles += l["refs"]
        for m, f in FIN.get(l["id"], {}).items():
            l["c"][m]["f"] = f
        if l["id"] in QUESTIONS:
            q = QUESTIONS[l["id"]]
            l["q"] = {"texte": q["texte"], "options": [{k: o[k] for k in ("id", "libelle", "c", "note", "notes") if k in o} for o in q["options"]]}
    return {k: REFS[k][1] for k in dict.fromkeys(cles)}


def valeur(c, lid, m, FIN):
    """Valeur fine d'une case du tableau ('XX', None si vide, sinon un entier)."""
    s = cote(c)
    if s == "XX":
        return "XX"
    if not s:
        return None
    return FIN.get(lid, {}).get(m, DEFAUT[s])


def x_vers(row_c, valeur_x, sauf=()):
    """Toutes les cases X d'une ligne ramenées à une même valeur (ex. AAS à faible dose : −1)."""
    return {m: valeur_x for m, v in row_c.items() if cote(v) == "X" and m not in sauf}
