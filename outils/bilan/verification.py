# -*- coding: utf-8 -*-
"""Exporte les règles du bilan périodique en Markdown, pour vérification par un outil externe (p. ex. OpenEvidence).

Usage : python3 outils/bilan/verification.py <dossier de sortie> [taille d'une partie]
Écrit verification-bilan.md (tout) et verification-bilan-partie-01.md, -02.md, etc. : chaque partie reprend la consigne et le contexte,
puis autant de règles entières qu'il en tient (OpenEvidence tronque vers 20 000 caractères; 17 000 par défaut)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

SORTIE = sys.argv[1] if len(sys.argv) > 1 else "."
PARTIE = int(sys.argv[2]) if len(sys.argv) > 2 else 17000
os.makedirs(SORTIE, exist_ok=True)

CONSIGNE = """Consigne suggérée (à coller avec chaque partie) :

> Tu es un vérificateur clinique. Voici une partie des règles d'un outil d'aide à la décision pour le bilan périodique (examen
> médical périodique) de l'adulte de 18 ans et plus, destiné aux médecins de famille du Québec (Canada), à jour en décembre 2026.
> Pour chaque règle : (1) la population visée (âges, sexe, facteurs de risque) et la fréquence sont-elles conformes à la source
> québécoise citée (Guide des bonnes pratiques en prévention clinique du MSSS, PIQ, programmes de dépistage) ou, à défaut, à la
> ligne directrice canadienne citée? (2) les détails (seuils, tests, gratuité des vaccins à l'automne 2026) sont-ils exacts et à
> jour? (3) la source citée appuie-t-elle la règle? (4) manque-t-il une recommandation importante pour ce thème? Signale seulement
> les erreurs, les omissions importantes et les données périmées, en citant ta source."""

CONTEXTE = (
    "Contexte : l'outil affiche trois listes. « À faire ou à offrir » : règles dont toutes les conditions sont remplies (si ce n'est pas "
    "déjà à jour; l'outil ne connaît pas la date des derniers tests). « À prévoir » : règles dont seul l'âge minimal manque, s'il sera "
    "atteint dans 10 ans ou moins. « Non recommandé » : tests à éviter pour ce profil. Bornes d'âge incluses. Hiérarchie des sources : "
    "fiches du GBPPC du MSSS (2023-2026) et programmes québécois d'abord, puis PIQ, puis lignes directrices canadiennes (Diabète "
    "Canada, Hypertension Canada 2025, SCC 2021, KDIGO 2024) et, pour l'hypothyroïdie, l'ATA 2014. Le guide du CMQ sur l'examen médical "
    "périodique (2014) n'est pas retenu, car il n'a pas été mis à jour.")

CASES = {c[0]: c[1] for _, _, items in data.PROFIL for c in items}
NOMS = {**CASES, **data.DERIVES}


def cond(si):
    out = []
    if si.get("sexe"):
        out.append("sexe : " + ("femme" if si["sexe"] == "F" else "homme"))
    if si.get("age"):
        a, b = si["age"]
        a = "40 ans, ou 10 ans avant le plus jeune cas s'il est plus précoce" if a == "ccr_debut" else f"{a} ans"
        out.append(f"âge : de {a}" + (f" à {b} ans" if b is not None else " et plus"))
    for k, lib in (("tous", "toutes ces conditions"), ("un", "au moins une de ces conditions"), ("aucun", "aucune de ces conditions")):
        if si.get(k):
            out.append(lib + " : " + "; ".join(f"« {NOMS[x]} »" for x in si[k]))
    return " — ".join(out) or "tout adulte"


def regle(r):
    L = [f"### {r['theme']} — {r['titre']}" + (" (NON RECOMMANDÉ)" if r["statut"] == "non" else ""),
         f"- Population visée : {r['pop']}",
         f"- Condition appliquée par l'outil : {cond(r['si'])}"]
    if r["freq"]:
        L.append(f"- Fréquence : {r['freq']}")
    if r.get("dp"):
        L.append("- Décision partagée : oui")
    if r.get("cout"):
        L.append(f"- Coût pour la personne : {r['cout']}")
    if r.get("prevoir"):
        L.append(f"- Affichée dans « À prévoir » sous le libellé : {r['prevoir']}")
    L.append(f"- Détails : {r['texte']}")
    for c, t in r.get("ajouts", []):
        L.append(f"- Ajout si {cond(c)} : {t}")
    L.append("- Sources : " + " | ".join(data.SOURCES[s][1] + " " + data.SOURCES[s][2] for s in r["src"]))
    return "\n".join(L)


SECTIONS = [("Dépistage", [r for r in data.REGLES if r["statut"] == "faire" and r["groupe"] == "depistage"]),
            ("Vaccination (PIQ)", [r for r in data.REGLES if r["statut"] == "faire" and r["groupe"] == "vaccin"])]
SECTIONS += [(f"Suivi : {lib}", [r for r in data.REGLES if r["statut"] == "faire" and r.get("maladie") == m])
             for m, lib in data.MALADIES.items()]
SECTIONS.append(("Non recommandé", [r for r in data.REGLES if r["statut"] == "non"]))
unites = [(s, regle(r)) for s, rs in SECTIONS for r in rs]

TITRE = "Bilan périodique de l'adulte (Québec, 2026)"
with open(os.path.join(SORTIE, "verification-bilan.md"), "w", encoding="utf-8") as f:
    f.write(f"# Données à vérifier — {TITRE}\n\n{len(unites)} règles, {len(data.SOURCES)} sources.\n\n{CONSIGNE}\n\n{CONTEXTE}\n\n")
    section = None
    for s, t in unites:
        if s != section:
            f.write(f"## {s}\n\n"); section = s
        f.write(t + "\n\n")

tete = len(CONSIGNE) + len(CONTEXTE) + 300
parties, courant = [], []
for u in unites:
    if courant and tete + sum(len(t) + 40 for _, t in courant) + len(u[1]) > PARTIE:
        parties.append(courant); courant = []
    courant.append(u)
parties.append(courant)
for p, g in enumerate(parties, 1):
    nom = os.path.join(SORTIE, f"verification-bilan-partie-{p:02d}.md")
    with open(nom, "w", encoding="utf-8") as f:
        f.write(f"{CONSIGNE}\n\n# {TITRE} — partie {p}/{len(parties)}\n\nVérifie toutes les règles de cette partie.\n\n{CONTEXTE}\n\n")
        section = None
        for s, t in g:
            if s != section:
                f.write(f"## {s}\n\n"); section = s
            f.write(t + "\n\n")
    print(os.path.basename(nom), len(open(nom, encoding="utf-8").read()), "caractères")
