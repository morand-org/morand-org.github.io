# -*- coding: utf-8 -*-
"""Exporte les données de l'outil « Suivi de grossesse » en Markdown, pour vérification par un outil externe (p. ex. OpenEvidence).

Usage : python3 outils/grossesse/verification.py <dossier de sortie> [taille d'une partie]
Écrit verification-grossesse.md (tout) et verification-grossesse-partie-01.md, -02.md, etc. : chaque partie reprend la consigne et le
contexte, puis autant d'éléments entiers qu'il en tient (OpenEvidence tronque vers 20 000 caractères; 17 000 par défaut)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data, guide

SORTIE = sys.argv[1] if len(sys.argv) > 1 else "."
PARTIE = int(sys.argv[2]) if len(sys.argv) > 2 else 17000
os.makedirs(SORTIE, exist_ok=True)

CONSIGNE = """Consigne suggérée (à coller avec chaque partie) :

> Tu es un vérificateur clinique. Voici une partie des données d'un outil d'aide à la décision pour le suivi de grossesse à faible
> risque en médecine familiale au Québec (Canada), destiné surtout aux résidents, à jour en décembre 2026. Pour chaque élément :
> (1) la fenêtre d'âge gestationnel et la population visée sont-elles conformes à la source québécoise citée (protocole et
> ordonnances collectives du CISSS des Laurentides 2026, fiches Périnatalité du MSSS, Programme québécois de dépistage prénatal,
> PIQ) ou, à défaut, à la directive canadienne citée (SOGC, Diabète Canada, GÉCSSP, Santé Canada)? (2) les seuils, doses et
> conduites sont-ils exacts et à jour, et le degré d'urgence est-il approprié? (3) la source citée appuie-t-elle l'élément?
> (4) manque-t-il un élément ou une conduite importante? Signale seulement les erreurs, les omissions importantes et les données
> périmées, en citant ta source."""

CONTEXTE = (
    "Contexte : l'utilisateur entre l'âge gestationnel (AG; ou la DPA, ou la DDM) et le type de visite (1re visite, suivi, post-partum). "
    "La checklist affiche les éléments dont la fenêtre d'AG contient l'AG du jour (bornes incluses; « 13 6/7 » = 13 semaines et 6 jours) "
    "et dont la condition est remplie; l'outil ne sait pas ce qui a déjà été fait. « À prévoir » : éléments qui commencent d'ici la "
    "prochaine visite et le mois suivant. Rendez-vous aux 4 sem jusqu'à 30 sem, aux 2 sem jusqu'à 36 sem, puis chaque semaine. "
    "Une réponse anormale aux questions de la visite, ou une mesure anormale de l'examen, affiche la conduite selon l'AG, avec un degré "
    "d'urgence : " + "; ".join(data.NIVEAUX.values()) + ". Hiérarchie des sources : documents québécois d'abord, puis SOGC et autres "
    "lignes directrices canadiennes.")

NOMS = {**guide.CASES, **guide.DER_LIB}
DEFS = data.DERIVES


def cond(c):
    out = []
    for k, lib in (("tous", "toutes ces conditions"), ("un", "au moins une de ces conditions"), ("aucun", "aucune de ces conditions")):
        if c.get(k):
            out.append(lib + " : " + "; ".join("« " + NOMS[x] + " »" + (" (" + DEFS[x] + ")" if x in DEFS else "") for x in c[k]))
    return " — ".join(out)


def srcs(lst):
    return " | ".join(data.SOURCES[s][1] + " " + data.SOURCES[s][2] for s in lst)


def element(i):
    types = {"init": "1re visite", "suivi": "suivi", "pp": "post-partum"}
    L = [f"### {i['titre']}",
         f"- Visites : {', '.join(types[t] for t in i['types'])}; fenêtre : {guide.fenetre(i)}",
         f"- Pour qui : {cond(i['si']) or 'toutes les patientes'}"]
    if i.get("sauf"):
        L.append(f"- Sauf si : {cond(i['sauf'])}")
    L.append(f"- Détails : {i['texte']}")
    for v in i.get("variantes", []):
        L.append(f"- Variante si {cond(v['si'])} : {v.get('titre', i['titre'])}" + (f". {v['texte']}" if v.get("texte") else ""))
    L.append(f"- Mot dans la note quand c'est fait : {i['note']}")
    L.append("- Sources : " + srcs(i["src"]))
    return "\n".join(L)


def question(q):
    quand = "post-partum" if q["types"] == ["pp"] else (f"dès {guide.borne(q['debut'])} sem" if q["debut"] else "toute la grossesse")
    L = [f"### Question : {q['lib']} ({quand})",
         "- Réponses (forme abrégée dans la note) : " + "; ".join(f"{o[1]} → « {o[2]} »" + (" [anormale]" if o[3] else "") for o in q["opts"])]
    for v, lst in q["conduites"].items():
        o = next(o for o in q["opts"] if o[0] == v)
        for c in lst:
            ag = "post-partum" if q["types"] == ["pp"] else f"{guide.borne(c['debut'])} à {guide.borne(c['fin'])} sem"
            L.append(f"- Si « {o[1]} », {ag} → {data.NIVEAUX[c['niveau']]} : {c['texte']} (sources : {srcs(c['src'])})")
    return "\n".join(L)


def examen(k, x):
    return f"### Examen : {guide.EX_QUAND[k]}\n- {data.NIVEAUX[x['niveau']]} : {x['texte']}\n- Sources : {srcs(x['src'])}"


def plainte(x, type_):
    return f"### {type_} : {x[1]}\n- Conduite : {x[3]}\n- Mot dans la note : {x[2]}\n- Sources : {srcs(x[4])}"


unites = []
for titre, f in guide.PERIODES:
    unites += [("Checklist — " + titre, element(i)) for i in data.ITEMS if f(i)]
unites += [("Questions de la visite et conduites", question(q)) for q in data.QUESTIONS]
unites += [("Examen : seuils d'alerte", examen(k, x)) for k, x in data.EXAMEN.items()]
unites += [("Plaintes courantes et expositions", plainte(x, "Plainte")) for x in data.INCONFORTS]
unites += [("Plaintes courantes et expositions", plainte(x, "Exposition")) for x in data.EXPOSITIONS]

TITRE = "Suivi de grossesse en médecine familiale (Québec, 2026)"
with open(os.path.join(SORTIE, "verification-grossesse.md"), "w", encoding="utf-8") as f:
    f.write(f"# Données à vérifier — {TITRE}\n\n{len(data.ITEMS)} éléments, {len(data.QUESTIONS)} questions, {len(data.SOURCES)} sources."
            f"\n\n{CONSIGNE}\n\n{CONTEXTE}\n\n")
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
    nom = os.path.join(SORTIE, f"verification-grossesse-partie-{p:02d}.md")
    with open(nom, "w", encoding="utf-8") as f:
        f.write(f"{CONSIGNE}\n\n# {TITRE} — partie {p}/{len(parties)}\n\nVérifie tous les éléments de cette partie.\n\n{CONTEXTE}\n\n")
        section = None
        for s, t in g:
            if s != section:
                f.write(f"## {s}\n\n"); section = s
            f.write(t + "\n\n")
    print(os.path.basename(nom), len(open(nom, encoding="utf-8").read()), "caractères")
