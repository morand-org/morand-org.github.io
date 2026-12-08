# -*- coding: utf-8 -*-
"""Exporte les données d'un outil d'aide à la décision (colonnes, renvois, lignes et cotes, justifications, références,
fiches posologiques, règles du comparateur) en Markdown, découpé en blocs autonomes à coller dans un outil de vérification
(p. ex. OpenEvidence). Chaque bloc rappelle le contexte et la légende des cotes.

Usage : python3 outils/verification.py <dossier de l'outil> <fichier de sortie> [taille d'un bloc] [taille d'une partie]
Tailles en caractères. Avec une taille de partie, écrit aussi <sortie>-partie-01.md, -02.md, etc. : chaque partie reprend la
consigne et autant de blocs entiers qu'il en tient, pour un outil qui tronque les longs messages (OpenEvidence : environ 20 000;
le rappel du contexte n'y figure qu'une fois).
Exemple : python3 outils/verification.py outils/anxiete /tmp/verification-anxiete.md 6000 17000"""
import os
import sys

DOSSIER = os.path.abspath(sys.argv[1])
SORTIE = sys.argv[2]
TAILLE = int(sys.argv[3]) if len(sys.argv) > 3 else 6000
PARTIE = int(sys.argv[4]) if len(sys.argv) > 4 else 0
OUTIL = os.path.basename(DOSSIER)
sys.path.insert(0, DOSSIER)

import data    # noqa: E402
import fiches  # noqa: E402
import refs    # noqa: E402
try:
    import choix  # noqa: E402
except Exception:  # un outil sans comparateur
    choix = None
try:
    import comparateur  # noqa: E402  (échelle fine et précisions du comparateur)
except Exception:
    comparateur = None
FIN = getattr(comparateur, "FIN", {})
QUESTIONS = getattr(comparateur, "QUESTIONS", {})

TITRES = {
    "antidepresseurs": "Individualiser le traitement par antidépresseur (dépression majeure de l'adulte), version 2026",
    "anxiete": "Individualiser le traitement d'un trouble anxieux sans dépression majeure (adulte), version 2026",
    "douleur": "Individualiser le traitement de la douleur aiguë ou chronique non cancéreuse (adulte), version 2026",
    "migraine": "Plan de traitement de la migraine chez l'adulte (crise et prophylaxie), d'après l'outil clinique de l'INESSS, version 2026",
    "insomnie": "Traiter l'insomnie chez l'adulte (médicaments), version 2026",
    "contraception": "Individualiser la contraception (méthodes réversibles, choix de la pilule combinée), version 2026",
}
CONTRA = OUTIL == "contraception"
MOLECULES = "méthodes" if CONTRA else "molécules"
TITRE = TITRES.get(OUTIL, OUTIL)

LEGENDE = ("OO = 1re intention ou avantage marqué; O = 2e intention ou avantage; case vide = 3e intention, neutre ou données "
           "insuffisantes (en grossesse et en allaitement, des données insuffisantes valent un X); X = désavantage ou « non "
           "recommandé »; XX = contre-indiqué selon la monographie canadienne, recommandation forte contre d'une ligne directrice, "
           "ou risque grave et irréversible (un désavantage, même marqué, est coté X). Le comparateur nuance ces cotes par une "
           "valeur fine : OO +2 ou +3 (avantage majeur), O +1, X −1 (prudence ou ajustement de dose), −2 ou −3 (désavantage "
           "majeur); XX écarte la molécule. Une lettre (a, b, c…) renvoie à la légende des renvois.")
if OUTIL == "migraine":
    LEGENDE += (" Lignes de sévérité des crises et de type de migraine : OO et O reprennent les niveaux de l'outil clinique de "
                "l'INESSS (« devrait être considéré » = OO, « pourrait être considéré » = O, « peu ou pas de données » = case vide).")
if CONTRA:
    LEGENDE = ("Cotes tirées des critères d'admissibilité médicale (CAM : Protocole de contraception du Québec, INSPQ 2024; U.S. MEC "
               "2024) et des monographies canadiennes : catégorie 4 = XX (écarte la méthode); catégorie 3 = X (−3 dans le "
               "comparateur); catégorie 2 = X (−1) lorsqu'elle traduit un risque propre à la situation, case vide lorsqu'elle ne "
               "reflète qu'une incertitude théorique; catégorie 1 = case vide ou avantage. Une contre-indication de la monographie "
               "canadienne donne XX même si la catégorie est plus basse. Lignes de préférences et de bénéfices : OO = avantage marqué "
               "(+2, ou +3 avec une indication canadienne pour ce problème), O = avantage (+1), X = désavantage (−2, ou −1 / −3 "
               "selon la valeur fine indiquée). Une lettre (a, b, c…) renvoie à la légende des renvois.")
CONTEXTE = (f"Contexte : outil « {TITRE} », destiné aux médecins de famille du Québec (Canada). "
            f"{'Méthodes' if CONTRA else 'Molécules'} et indications : monographies de produit canadiennes; couverture : Liste des "
            f"médicaments de la RAMQ. Cotes : {LEGENDE}")

CONSIGNE = """Consigne suggérée (à coller avec chaque bloc) :

> Tu es un vérificateur clinique. Voici une partie des données d'un outil d'aide à la décision pour médecins de famille au
> Québec (Canada), à jour en décembre 2026. Pour chaque ligne ou fiche : (1) les cotes attribuées à chaque molécule
> sont-elles conformes aux lignes directrices et aux monographies canadiennes citées? (2) les affirmations de la
> justification et les doses sont-elles exactes et à jour? (3) les références sont-elles exactes (auteurs, année, revue)
> et appuient-elles l'affirmation? Signale seulement les erreurs, les omissions importantes et les données périmées,
> en citant ta source. Indique aussi si une molécule n'est pas commercialisée au Canada ou n'est pas couverte par la RAMQ."""

CHAMPS = [("classe", "Classe"), ("formes", "Formes offertes au Canada"), ("indications", "Indications canadiennes"),
          ("depart", "Dose de départ"), ("titration", "Titration"), ("habituelle", "Dose habituelle"), ("max", "Dose maximale"),
          ("ages", "Personne âgée"), ("ih", "Insuffisance hépatique"), ("ir", "Insuffisance rénale"), ("prise", "Prise"),
          ("ci", "Contre-indications et interactions"), ("surveillance", "Surveillance"), ("arret", "Arrêt"),
          ("grossesse", "Grossesse et allaitement"), ("ramq", "Couverture RAMQ"), ("coanalgesie", "Co-analgésie"),
          ("efficacite", "Efficacité"), ("duree", "Durée ou rythme"), ("debut", "Début (méthode d'appoint)"),
          ("oubli", "Oubli ou retard"), ("saignements", "Saignements"), ("retour", "Retour de la fertilité"),
          ("place", "Place dans le traitement")]

COTES = [("OO", "OO (1re intention / avantage marqué)"), ("O", "O (2e intention / avantage)"),
         ("X", "X (désavantage / non recommandé)"), ("XX", "XX (contre-indiqué / recommandation forte contre)")]

NOM = {c["id"]: c["dci"] for c in data.COLS}
LIB = {l["id"]: l["libelle"] for g in data.GROUPES for l in g["lignes"]}
lib = lambda ids: ", ".join(f"« {LIB.get(i, i)} »" for i in ids)
BLOCS = getattr(data, "BLOCS", {})


def cellule(v):
    """« XX b » -> ("XX", ["b"]); « b » -> ("", ["b"]); « » -> ("", [])."""
    morceaux = (v or "").split()
    if morceaux and morceaux[0] in ("OO", "O", "X", "XX"):
        return morceaux[0], morceaux[1:]
    return "", morceaux


def citation(k):
    r = refs.REFS.get(k) or getattr(refs, "TOUTES", {}).get(k)
    return r[1] if r else f"(référence « {k} » introuvable)"


NIVEAU = {3: "avantage majeur", 2: "avantage net", 1: "avantage", 0: "neutre", -1: "prudence ou ajustement de dose", -2: "désavantage",
          -3: "désavantage majeur"}
nombre = lambda v: f"+{v}" if v > 0 else (f"−{-v}" if v < 0 else "0")


def ligne(groupe, l):
    c = l["c"]
    out = [f"### {groupe} — « {l['libelle']} »"]
    for cote, titre in COTES:
        noms = []
        for i in data.IDS:
            v, rv = cellule(c.get(i, ""))
            if v == cote:
                noms.append(NOM[i] + (f" (renvoi {', '.join(rv)})" if rv else ""))
        if noms:
            out.append(f"- {titre} : {', '.join(noms)}")
    seuls = [NOM[i] + f" (renvoi {', '.join(cellule(c[i])[1])})" for i in data.IDS if i in c and not cellule(c[i])[0] and cellule(c[i])[1]]
    if seuls:
        out.append(f"- Renvoi sans cote : {', '.join(seuls)}")
    vides = [NOM[i] for i in data.IDS if not cellule(c.get(i, ""))[0]]
    if vides:
        out.append(f"- Case vide : {', '.join(vides)}")
    fin = FIN.get(l["id"], {})
    if fin:
        out.append("- Valeur fine dans le comparateur (autre que OO +2, O +1, X −2) : "
                   + ", ".join(f"{NOM[m]} {nombre(v)} ({NIVEAU[v]})" for m, v in fin.items()))
    q = QUESTIONS.get(l["id"])
    if q:
        out.append(f"- Précision offerte quand la ligne est cochée — « {q['texte']} » (« non précisé » garde les cotes ci-dessus) :")
        for o in q["options"]:
            eff = ", ".join(f"{NOM[m]} {'écartée (XX)' if v == 'XX' else nombre(v)}" for m, v in o.get("c", {}).items())
            note = o.get("note", "")
            notes = "; ".join(f"{NOM[m]} : {t}" for m, t in o.get("notes", {}).items())
            out.append(f"  - {o['libelle']} : {eff or 'cotes du tableau'}" + (f". Note : {note}" if note else "")
                       + (f" Notes propres : {notes}" if notes else ""))
    out.append(f"\nJustification : {l['just']}")
    rr = list(l.get("refs") or [])
    co = getattr(data, "CO_ANALGESIE", {}).get(l["id"])
    if co:   # associations affichées par l'outil pour ce type de douleur
        out.append(f"\nCo-analgésie (associations utiles affichées par l'outil) : {co[0]}")
        rr += [k for k in co[1] if k not in rr]
    if rr:
        out.append("\nRéférences :\n" + "\n".join(f"{n}. {citation(k)}" for n, k in enumerate(rr, 1)))
    return "\n".join(out)


def fiche(i, f):
    out = [f"### {'Fiche de la méthode' if CONTRA else 'Fiche posologique'} — {NOM.get(i, i)}"]
    ordre = [(k, dict(CHAMPS).get(k, k)) for k in f if k != "refs"] if CONTRA else CHAMPS
    for k, lib in ordre:
        if f.get(k):
            out.append(f"- {lib} : {f[k]}")
    for k, v in f.items():
        if k not in dict(CHAMPS) and k != "refs" and isinstance(v, str) and v:
            out.append(f"- {k} : {v}")
    rc = getattr(fiches, "RECAP", {}).get(i)
    if rc:
        quoi = "durée ou rythme; grossesses la 1re année; début; oubli" if CONTRA else "départ; paliers / délai; dose habituelle; maximum"
        out.append(f"- Récapitulatif ({quoi}) : {'; '.join(rc)}")
    if f.get("refs"):
        out.append("\nRéférences :\n" + "\n".join(f"{n}. {citation(k)}" for n, k in enumerate(f["refs"], 1)))
    return "\n".join(out)


def regles():
    """Règles du comparateur, en clair, et données propres au comparateur."""
    out = ["### Règles de calcul du comparateur",
           ("- Chaque caractéristique cochée applique la ligne correspondante du tableau, avec sa valeur fine : OO = +2 points (+3 "
            "pour un bénéfice recherché avec une indication canadienne), O = +1, case vide = 0, X = −2 (−1 pour une catégorie 2 des "
            "CAM, −3 pour une catégorie 3); XX (catégorie 4 ou contre-indication de la monographie canadienne) écarte la méthode "
            "(elle est listée parmi les méthodes écartées, avec la raison). Les valeurs fines figurent sous chaque ligne."
            if CONTRA else
            "- Chaque caractéristique cochée applique la ligne correspondante du tableau, avec sa valeur fine : OO = +2 points (+3 "
           "pour un avantage majeur : 1re intention qui traite aussi la comorbidité, avec une indication canadienne), O = +1, case "
           "vide = 0, X = −2 (−1 pour une simple prudence ou un ajustement de dose, −3 pour un désavantage majeur sans "
           "contre-indication); XX écarte la molécule (elle est listée parmi les molécules écartées, avec la raison). Les valeurs "
           "fines figurent sous chaque ligne."),
           "- Précisions facultatives : sous certaines lignes cochées, l'utilisateur peut préciser la situation (options listées sous "
           "la ligne); « non précisé » garde les cotes du tableau. Les notes des précisions s'ajoutent aux ajustements des fiches.",
           "- Options avancées (facultatives) : chaque caractéristique cochée peut être secondaire (points × ½), importante (× 1, par "
           "défaut) ou essentielle (× 2); un XX écarte la molécule quelle que soit l'importance.",
           ("- Égalité de points : moins de cases défavorables (valeur négative) d'abord, puis la méthode la plus efficace en usage "
            "courant (rang 1 : implant, DIU au lévonorgestrel et au cuivre; rang 2 : injection; rang 3 : pilules, timbre et anneau; "
            "Trussell 2011), puis plus de cases à +2 ou +3, puis la méthode remboursée par la RAMQ, puis l'ordre des colonnes. Sans "
            "case cochée, le classement suit donc l'efficacité." if CONTRA else
            "- Égalité de points : moins de cases défavorables (valeur négative) d'abord, puis plus de cases à +2 ou +3, "
            + ("puis la molécule inscrite à la RAMQ, " if OUTIL in ("douleur", "migraine", "insomnie") else "")
            + "puis l'ordre des colonnes du tableau."),
           ("- Méthodes déjà essayées : des effets indésirables écartent la méthode et appliquent la ligne de l'effet (voir la "
            "correspondance ci-dessous); des oublis ou une grossesse sous la méthode appliquent la ligne « oublie souvent ses "
            "comprimés… »; une bonne expérience donne +2 points." if CONTRA else
            "- Essais antérieurs : un essai inefficace à dose et durée adéquates écarte la molécule; un essai non concluant (dose ou "
            "durée insuffisante) ne l'écarte pas; une intolérance écarte la molécule et applique la ligne de l'effet indésirable "
            "(voir la correspondance ci-dessous); une bonne réponse antérieure donne +2 points.")]
    if OUTIL == "antidepresseurs":
        out += ["- 1 échec : les options d'appoint sont affichées; 2 échecs ou plus : dépression difficile à traiter (options d'appoint "
                "et eskétamine affichées). 2 échecs dans une même famille : les autres molécules de cette famille perdent 1 point "
                "(Papakostas 2008).",
                "- Le top 5 ne retient que les antidépresseurs de la section principale; les agents d'appoint ou restreints sont "
                "présentés à part, selon les conditions ci-dessous."]
        for i, r in choix.RESTREINTES.items():
            out.append(f"- {NOM[i]} : section « {r['section']} », affichée si l'une de ces lignes est cochée : "
                       f"{lib(r['conditions'])}. {r['note']}")
    if OUTIL == "anxiete":
        out += ["- Il faut cocher au moins un trouble anxieux. Le top 5 ne retient que les traitements de fond (antidépresseurs et "
                "autres anxiolytiques de fond) cotés O ou OO pour chacun des troubles cochés; à défaut, ceux qui sont favorables à "
                "au moins un trouble (avec un message).",
                "- Une réponse partielle à un ISRS ou un IRSN, ou 2 échecs, appliquent la ligne « potentialisation ».",
                "- Les benzodiazépines sont présentées à part (court terme), si une ligne cochée parmi les troubles ou « soulagement "
                "rapide » leur est favorable; elles sont écartées si un XX vient d'une ligne cochée (p. ex. TSPT)."]
        for i, s in choix.SECTIONS.items():
            if s["section"] != "bzd":
                out.append(f"- {NOM[i]} : usage ciblé, affiché seulement si l'une de ces lignes est cochée : "
                           f"{lib(s['conditions'])}. {s['note']}")
        out += [f"- Note affichée pour {NOM[i]} : {n}" for i, n in choix.NOTES.items()]
    if OUTIL == "douleur":
        out += ["- Il faut cocher au moins un type de douleur (aiguë ou chronique). Le top 5 ne retient que les non-opioïdes et les "
                "co-analgésiques cotés O ou OO pour chacun des types cochés; à défaut, ceux qui sont favorables à au moins un type "
                "(avec un message).",
                "- Les opioïdes sont présentés à part, après les non-opioïdes, classés selon les mêmes points (3 fiches détaillées, les "
                "autres en liste), avec ce rappel : douleur aiguë — libération immédiate, plus faible dose efficace, 3 jours ou moins le "
                "plus souvent (au plus 7); douleur chronique — essai encadré, moins de 50 mg d'équivalent morphine par jour de "
                "préférence et moins de 90 (Busse 2017); naloxone. Si tous les opioïdes sont cotés X ou XX pour un type coché : "
                "« non recommandés pour ce type selon les lignes directrices ». Si « déjà sous opioïde » est coché : « ajouter un 2e "
                "opioïde n'est pas recommandé; optimiser les non-opioïdes ».",
                "- Pour chaque type de douleur coché, l'outil affiche les associations utiles (co-analgésie; texte reproduit sous "
                "chaque ligne de type de douleur), et rappelle toujours : jamais deux AINS ensemble, y compris un AINS topique avec un "
                "AINS oral; compter l'acétaminophène des associations (au plus 4 g/j); avec un opioïde, éviter d'ajouter un "
                "gabapentinoïde ou une benzodiazépine.",
                "- Chaque fiche affiche le statut RAMQ (inscrit ou non inscrit, avec la raison) et la place de la molécule en "
                "co-analgésie. Cocher « coût couvert par la RAMQ » applique la ligne correspondante (O inscrit, X non inscrit)."]
        out += [f"- Traitement en cours {lib([k])} : {', '.join(NOM[i] for i in v['ids'])} retiré(s) du classement; message : "
                f"{v['message']}" for k, v in choix.EN_COURS.items()]
        out.append("- Réponse partielle lors d'un essai antérieur → ligne de co-analgésie appliquée (ajouter plutôt que remplacer) : "
                   + "; ".join(f"{fam} → {lib([l])}" for fam, l in choix.PARTIELLE.items()) + ".")
        out.append("- Molécules hors tableau qu'on peut inscrire comme essai antérieur : "
                   + "; ".join(f"{d} (famille : {fam})" for _, d, fam in choix.AUTRES_ESSAIS) + ".")
    if OUTIL == "migraine":
        out += ["- Crise : les AINS, l'acétaminophène, les triptans et le naproxène-sumatriptan sont classés selon les points (3 fiches "
                "détaillées, les autres en liste). Les gépants de crise (ubrogépant, rimégépant) n'entrent dans le classement qu'à "
                "l'option 3 de l'INESSS : ligne « échec de 2 triptans » cochée (ou déduite des essais), ou tous les triptans écartés; "
                "sinon ils sont mentionnés à part.",
                "- Antiémétique en appoint (métoclopramide, dompéridone) : affiché seulement si « nausées ou vomissements » est coché, "
                "en soutien au traitement de la crise.",
                "- Prophylaxie (si « migraine épisodique » ou « migraine chronique » est cochée) : top 3 parmi les molécules de 1re "
                "ligne cotées O ou OO pour le type coché; les autres sont listées à part (peu ou pas de données pour ce type). La "
                "2e ligne (anticorps anti-CGRP, atogépant, onabotulinumtoxinA en migraine chronique) n'est classée qu'après l'échec "
                "de 2 prophylaxies de classes différentes (critère de la RAMQ), sinon listée. Les produits de santé naturels "
                "(riboflavine, magnésium, coenzyme Q10, mélatonine) forment une section à part.",
                "- Plan suggéré : 1. crise = 1re molécule du classement; si c'est un triptan et que « crises sévères », « échec d'un "
                "triptan » ou « crises longues » est coché, + naproxène (s'il n'est pas écarté et a 0 point ou plus); + antiémétique si "
                "nausées. 2. Rx d'entretien = 1re molécule de la 2e ligne si le critère de 2e ligne est rempli, sinon la 1re de la 1re "
                "ligne; réévaluation après 2 à 3 mois à dose cible (3 à 6 mois pour un anticorps, 2 ou 3 cycles pour "
                "l'onabotulinumtoxinA), objectif d'environ 50 % de jours de migraine en moins, poursuite environ 12 mois. 3. produits "
                "de santé naturels : les 2 premiers (3 si seule la préférence pour les produits naturels est cochée) parmi ceux qui "
                "ont 0 point ou plus; mélatonine ajoutée si insomnie.",
                "- Doses courtes du plan : " + "; ".join(f"{NOM[i]} {d}" for i, d in choix.DOSE_PLAN.items())
                + " (les autres : dose de départ du récapitulatif).",
                "- Essais antérieurs : échec d'un AINS → ligne « échec d'un AINS »; échec d'un triptan → « échec d'un triptan »; échec "
                "de 2 triptans ou plus → « échec de 2 triptans »; échec ou intolérance à 2 prophylaxies de classes différentes, dont "
                "au moins un antihypertenseur, un antidépresseur ou un anticonvulsivant → critère de 2e ligne. Classes : "
                + "; ".join(f"{NOM[i]} = {f}" for i, f in choix.FAMILLES.items() if f in choix.CLASSES_PROPH) + ".",
                "- Interactions et précautions affichées quand les deux molécules sont dans le plan :"]
        out += [f"  - {t}" for _, _, t in choix.COMBINAISONS]
    if OUTIL == "insomnie":
        out += ["- Il faut cocher au moins un type d'insomnie (endormissement, maintien, retard de phase). Le top 5 ne retient que "
                "les médicaments indiqués, les benzodiazépines et les produits en vente libre cotés O ou OO pour chacun des types "
                "cochés; à défaut, ceux qui sont favorables à au moins un type (avec un message).",
                "- Hors indication (" + ", ".join(NOM[i] for i, b in ((c["id"], c["bloc"]) for c in data.COLS) if choix.SECTION[b] == "cible")
                + ") : présentés à part, seulement si une ligne cochée leur est favorable (O ou OO : comorbidité qu'ils traitent "
                "aussi); sinon un message rappelle qu'ils ne sont proposés que dans ce cas.",
                "- Chaque fiche affiche la place de la molécule pour chaque type d'insomnie coché (OO = 1er choix, O = 2e choix, X = "
                "non recommandé, XX = à éviter, case vide = non retenu), son statut RAMQ et sa place dans le traitement.",
                "- 2 échecs ou plus à dose et durée adéquates : message de revoir le diagnostic (apnée, jambes sans repos, rythme "
                "circadien, dépression, substances) et l'accès à la TCC-I.",
                "- Rappels affichés : " + " | ".join((f"si {lib([l])} : " if l else "toujours : ") + t for l, t in choix.RAPPELS),
                "- Médicaments hors tableau qu'on peut inscrire comme essai antérieur : "
                + "; ".join(f"{d} (famille : {fam})" for _, d, fam in choix.AUTRES_ESSAIS) + "."]
    if CONTRA:
        cocs = [c["id"] for c in data.COLS if c["bloc"] == "coc"]
        out += [f"- Pilules combinées ({', '.join(NOM[i] for i in cocs)}) : une seule place dans le top 5, la mieux classée entre "
                "elles; une section « Choisir la pilule combinée » les classe toutes, avec les mêmes points; à égalité, le risque "
                "relatif de TEV le plus faible passe devant (" + ", ".join(NOM[i] for i in data.COC_LNG) + " : lévonorgestrel ou "
                "norgestimate, de Bastos 2014), puis plus de cases à +2 ou +3, puis l'ordre des colonnes. Texte affiché : « Par "
                "défaut, le lévonorgestrel (risque de TEV le plus faible, de Bastos 2014); 20 µg d'éthinylestradiol (EE) si nausées "
                "ou tension mammaire, 30 µg si saignements intercurrents (Gallo 2013). »",
                "- Schéma de la pilule combinée : « prolongé ou continu conseillé » si l'une de ces lignes est cochée : "
                + lib(choix.CONTINU) + " (migraine : seulement sans aura, puisque l'aura écarte les méthodes combinées). Texte : toute "
                "pilule monophasique peut se prendre sans semaine sans hormone (Seasonale® : 84 comprimés actifs); pas Tri-Cira® "
                "(triphasique); saignements intercurrents fréquents les premiers mois : pause de 4 jours possible après au moins 21 "
                "comprimés actifs, sans dépasser 7 jours sans hormone (INSPQ 2024). Sinon « schéma au choix » : cyclique (21 ou 24 "
                "comprimés actifs, puis la pause) ou prolongé et continu, d'efficacité et d'innocuité semblables, avec moins de "
                "jours de saignement (Edelman 2014; INSPQ 2024).",
                "- Efficacité affichée (grossesses la 1re année, usage courant / parfait; Trussell 2011) : "
                + "; ".join(f"{NOM[i]} {str(c).replace('.', ',')} % / {str(pf).replace('.', ',')} %" for i, (c, pf, _) in data.EFFICACITE.items()) + ".",
                "- Rappels affichés : " + " | ".join((f"si {lib([l])} : " if l else "toujours : ") + t for l, t in choix.RAPPELS),
                "- Conseils affichés selon l'effet indésirable d'une méthode essayée : " + " | ".join(
                    f"{effet} ({'méthode combinée' if si == 'combine' else ', '.join(NOM[i] for i in si)}) : {c}"
                    for _, effet, _, c, si in choix.EFFETS if c),
                "- Méthodes hors tableau qu'on peut inscrire comme essai antérieur : "
                + "; ".join(f"{d}" for _, d, _ in choix.AUTRES_ESSAIS) + "."]
    if choix is not None and hasattr(choix, "EFFETS"):
        out.append("- Correspondance effet indésirable d'un essai antérieur → ligne du tableau appliquée : " + "; ".join(
            f"{x[1]} → {lib([x[2]]) if x[2] else 'alerte seulement'}" for x in choix.EFFETS))
    if choix is not None and hasattr(choix, "HYPONATREMIE"):
        h = choix.HYPONATREMIE["c"]
        out.append("- Ligne propre aux essais, « hyponatrémie lors d'un essai antérieur » : X pour " +
                   ", ".join(NOM[i] for i, v in h.items() if v["cote"] == "X") + "; O pour " +
                   ", ".join(NOM[i] for i, v in h.items() if v["cote"] == "O") + " (Gheysens 2024).")
    return "\n".join(out)


# ---------------------------------------------------------------- unités (jamais coupées)
unites = []
blocs_col = {}
for c in data.COLS:
    blocs_col.setdefault(c.get("bloc", ""), []).append(c["dci"] + (" " + c["marque"] if c["marque"].startswith("(") else f" ({c['marque']})"))
cols = "\n".join(f"- {BLOCS.get(b, b) or 'Molécules'} : {', '.join(v)}" for b, v in blocs_col.items())
renvois = "\n".join(f"- {k} : {t}" for k, t in data.RENVOIS)
unites.append(("Colonnes et renvois", f"### {MOLECULES.capitalize()} (colonnes du tableau)\n{cols}\n\n### Légende des renvois\n{renvois}"))
for g in data.GROUPES:
    for l in g["lignes"]:
        unites.append((f"Lignes — {g['titre'].capitalize()}", ligne(g["titre"], l)))
for i in data.IDS:
    if i in fiches.FICHES:
        unites.append(("Fiches des méthodes" if CONTRA else "Fiches posologiques", fiche(i, fiches.FICHES[i])))
if choix is not None:
    unites.append(("Règles du comparateur", regles()))
cles = refs.ordre_alpha() if hasattr(refs, "ordre_alpha") else sorted(refs.REFS)
for d in range(0, len(cles), 15):
    unites.append(("Liste des références", "### Références\n" + "\n".join(f"- {citation(k)}" for k in cles[d:d + 15])))

# ---------------------------------------------------------------- regroupement en blocs
blocs, courant, taille = [], [], 0
for sujet, texte in unites:
    if courant and (taille + len(texte) > TAILLE or courant[-1][0] != sujet and taille > TAILLE * 0.6):
        blocs.append(courant)
        courant, taille = [], 0
    courant.append((sujet, texte))
    taille += len(texte) + 2
if courant:
    blocs.append(courant)

n = len(blocs)
textes, courts = [], []   # courts : sans le rappel du contexte, donné une seule fois en tête de chaque partie
for k, b in enumerate(blocs, 1):
    sujets = list(dict.fromkeys(s for s, _ in b))
    tete, corps = f"---\n\n## Bloc {k}/{n} — {' · '.join(sujets)}\n\n", "\n\n".join(t for _, t in b) + "\n\n"
    textes.append(tete + CONTEXTE + "\n\n" + corps)
    courts.append(tete + corps)
with open(SORTIE, "w", encoding="utf-8") as f:
    f.write(f"# Données à vérifier — {TITRE}\n\n")
    f.write(f"{len(data.COLS)} {MOLECULES}, {sum(len(g['lignes']) for g in data.GROUPES)} lignes, {len(fiches.FICHES)} fiches "
            f"{'des méthodes' if CONTRA else 'posologiques'}, {len(refs.REFS)} références. Export en {n} blocs autonomes d'au plus {TAILLE} caractères environ : "
            "coller un bloc à la fois, précédé de la consigne.\n\n")
    f.write(CONSIGNE + "\n\n")
    f.writelines(textes)
print(SORTIE, n, "blocs;", sum(len(t) for _, t in unites), "caractères")

# ---------------------------------------------------------------- parties (un fichier à coller d'un seul tenant)
if PARTIE:
    groupes, courant = [], []
    for k, t in enumerate(courts, 1):
        if courant and len(CONSIGNE) + len(CONTEXTE) + 300 + sum(len(x) for _, x in courant) + len(t) > PARTIE:
            groupes.append(courant); courant = []
        courant.append((k, t))
    groupes.append(courant)
    base = SORTIE[:-3] if SORTIE.endswith(".md") else SORTIE
    for p, g in enumerate(groupes, 1):
        nom = f"{base}-partie-{p:02d}.md"
        with open(nom, "w", encoding="utf-8") as f:
            f.write(f"{CONSIGNE}\n\n# {TITRE} — partie {p}/{len(groupes)} (blocs {g[0][0]} à {g[-1][0]} sur {n})\n\n"
                    f"Vérifie tous les blocs de cette partie.\n\n{CONTEXTE}\n\n")
            f.writelines(t for _, t in g)
        print(nom, len(open(nom, encoding="utf-8").read()), "caractères")
