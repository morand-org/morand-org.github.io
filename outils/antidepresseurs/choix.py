# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /antidepresseurs/choix/ : index.html (formulaire des 46 caractéristiques)
et donnees.js (cotes du tableau 2026, fiches posologiques, renvois, pages du guide PDF).
La logique (choix.js) et le style (choix.css) sont écrits à la main dans antidepresseurs/choix/."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data, fiches

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "antidepresseurs", "choix"))
OUT = os.environ.get("AD_TMP") or os.path.join(tempfile.gettempdir(), "antidepresseurs-guide")
PDF = "/antidepresseurs/guide-antidepresseurs-2026.pdf"
e = lambda s: html.escape(s, quote=True)

# Molécules d'usage restreint : proposées seulement si une des lignes « condition » est cochée.
RESTREINTES = {
    "quet": dict(section="appoint", conditions=["resistante"],
                 note="2e intention (CANMAT 2023) : au Canada, en monothérapie après échec ou intolérance d'antidépresseurs, ou en appoint."),
    "arip": dict(section="appoint", conditions=["resistante"],
                 note="En appoint d'un antidépresseur, pas en monothérapie : appoint de 1re intention (CANMAT 2023)."),
    "brex": dict(section="appoint", conditions=["resistante"],
                 note="En appoint d'un antidépresseur, pas en monothérapie : appoint de 1re intention (CANMAT 2023)."),
    "esk": dict(section="appoint", conditions=["resistante", "urgent"],
                note="Avec un ISRS ou un IRSN, après échec d'au moins 2 antidépresseurs; ou, à court terme, épisode modéré à grave requérant "
                     "des soins psychiatriques urgents (monographie). Administration supervisée en clinique."),
    "zur": dict(section="postpartum", conditions=["postpartum"],
                note="Dépression post-partum modérée à grave seulement : cure unique de 14 jours."),
}
# Libellés du formulaire, quand celui du tableau est trop elliptique.
LIBELLES = {
    "surdose": "à risque d'une tentative de suicide par surdose de médicaments",
    "ramq": "assuré par le régime public d'assurance médicaments (RAMQ)",
    "moins18": "âge < 18 ans",
    "plus65": "âge ≥ 65 ans",
}
PRECISIONS = {
    "moins18": "surveiller : idées suicidaires, virage bipolaire",
    "plus65": "hyponatrémie, chutes, interactions",
    "resistante": "affiche aussi les options d'appoint ou après échec",
    "urgent": "affiche aussi l'eskétamine",
    "postpartum": "affiche aussi la zuranolone",
    "ramq": "favorise les molécules inscrites à la Liste",
}


def cellule(v):
    """'XX b' -> ('XX', ['b']); 'b' -> ('', ['b'])."""
    t = v.split()
    if t and t[0] in ("O", "OO", "X", "XX"):
        return t[0], [x for x in t[1:]]
    return "", t


def lignes():
    sortie = []
    for g in data.GROUPES:
        for l in g["lignes"]:
            c = {}
            for m, v in l["c"].items():
                cote, rv = cellule(v)
                c[m] = {"cote": cote, "renvois": rv}
            sortie.append({"id": l["id"], "groupe": g["titre"].capitalize(), "libelle": LIBELLES.get(l["id"], l["libelle"]),
                           "renvoi": data.RENVOI_LIBELLE.get(l["id"], ""), "c": c})
    return sortie


def molecules(pages_fiches):
    ramq = next(l for g in data.GROUPES for l in g["lignes"] if l["id"] == "ramq")["c"]
    out = []
    for col in data.COLS:
        i = col["id"]; f = fiches.FICHES[i]; r = RESTREINTES.get(i)
        out.append({
            "id": i, "dci": data.NOM[i], "dciTableau": col["dci"], "marque": col["marque"], "nouveau": col["nouveau"],
            "section": r["section"] if r else "principal", "conditions": r["conditions"] if r else [], "note": r["note"] if r else "",
            "renvois": [x for x in (col["fn_dci"], col["fn_marque"]) if x],
            "ramq": cellule(ramq.get(i, ""))[0],
            "page": pages_fiches.get(i),
            "fiche": {k: f[k] for k in ("classe", "formes", "indications", "depart", "titration", "habituelle", "max", "ages", "ih", "ir",
                                         "prise", "ci", "surveillance", "arret")},
        })
    return out


def formulaire():
    o = []
    for g in data.GROUPES:
        titre = g["titre"].capitalize()
        o.append(f'<fieldset class="grp"><legend>{e(titre)}</legend>')
        for l in g["lignes"]:
            lib = LIBELLES.get(l["id"], l["libelle"])
            lib = lib[0].upper() + lib[1:]
            pr = PRECISIONS.get(l["id"])
            pr = f' <span class="prec">({e(pr)})</span>' if pr else ""
            o.append(f'<label class="crit"><input type="checkbox" name="c" value="{l["id"]}"><span>{e(lib)}{pr}</span></label>')
        o.append("</fieldset>")
    return "\n".join(o)


def page():
    n = sum(len(g["lignes"]) for g in data.GROUPES)
    return f"""<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<meta name="color-scheme" content="light">
<title>Choisir un antidépresseur — outil d'aide à la décision (2026)</title>
<meta name="description" content="Outil d'aide à la décision : cochez les caractéristiques du patient et obtenez les 5 antidépresseurs les mieux adaptés selon le tableau 2026, avec les raisons, la posologie et les mises en garde de chacun.">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="stylesheet" href="/antidepresseurs/choix/choix.css">
</head>
<body>
<header class="entete">
<p class="surtitre">Outil d'aide à la décision · version 2026</p>
<h1>Choisir un antidépresseur selon le profil du patient</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026 · d'après le tableau <a href="/antidepresseurs/">Individualiser le traitement par antidépresseur</a></p>
</header>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-form">
<h2 id="titre-profil">Caractéristiques du patient</h2>
<button type="reset" class="effacer">Tout décocher</button>
</div>
<p class="consigne">Cochez tout ce qui s'applique ({n} caractéristiques en 7 sections). Le classement se met à jour à chaque case.</p>
{formulaire()}
</form>
<section id="resultats" class="resultats" aria-labelledby="titre-res">
<div class="tete-res">
<h2 id="titre-res">Top 5</h2>
<a class="modifier" href="#profil">Modifier les caractéristiques</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Cochez au moins une caractéristique du patient pour obtenir le classement.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="/antidepresseurs/">tableau 2026</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden>Voir le top 5 <span id="compte"></span></a>
<footer class="pied">
<h2>Méthode</h2>
<p>Chaque caractéristique cochée attribue des points selon la cote du tableau 2026 : <b>OO</b> +2, <b>O</b> +1, case vide 0, <b>X</b> −2.
Une cote <b>XX</b> (fortement désavantageux ou contre-indiqué selon la monographie canadienne) écarte la molécule; elle est alors
listée avec la raison. À pointage égal, la molécule qui a le moins de X passe devant, puis celle qui a le plus de OO; les ex æquo
restants partagent le même rang (dans l'ordre des colonnes du tableau). Le top 5 compare les 14 antidépresseurs de 1re intention (CANMAT 2023). La quétiapine XR,
l'aripiprazole, le brexpiprazole et l'eskétamine ne sont proposés que si une réponse partielle, une dépression résistante ou un épisode
grave est coché; la zuranolone, que si la dépression du post-partum est cochée.</p>
<p>L'efficacité moyenne des antidépresseurs de 1re intention est comparable : le classement reflète seulement le profil du patient
(effets indésirables, comorbidités, interactions, préférences, coût). Les réponses antérieures du patient ou de sa famille à un
antidépresseur, ses préférences et le jugement clinique priment. Les cases cochées ne sont ni conservées ni transmises.</p>
<p class="liens"><a href="/antidepresseurs/">Tableau 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies;
vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/antidepresseurs/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    donnees = {"pdf": PDF, "lignes": lignes(), "molecules": molecules(pages_fiches), "renvois": dict(data.RENVOIS)}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/antidepresseurs/choix.py à partir du tableau 2026 : ne pas modifier à la main. */\n")
        h.write("window.AD = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "molécules, pages des fiches :", bool(pages_fiches))
