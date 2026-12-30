# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /anxiete/choix/ : index.html (formulaire des 38 caractéristiques)
et donnees.js (cotes du tableau, fiches posologiques, renvois, pages du guide PDF).
La logique (anxiete/choix/choix.js) est écrite à la main; le style est celui de l'outil des antidépresseurs (choix.css)."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data, fiches, refs, comparateur
from comparateur_commun import enrichir

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "anxiete", "choix"))
OUT = os.environ.get("ANX_TMP") or os.path.join(tempfile.gettempdir(), "anxiete-guide")
PDF = "/anxiete/guide-anxiete-2026.pdf"
e = lambda s: html.escape(s, quote=True)

# Nom court de chaque trouble (lignes TROUBLES), pour les messages de l'outil.
NOMS_TROUBLES = {"tag": "TAG ou anxiété non spécifiée", "panique": "trouble panique", "tas": "anxiété sociale", "tspt": "TSPT", "toc": "TOC"}

# Sections de l'outil. principal : traitements de fond (blocs ad et anx), classés dans le top 5.
# cible : agents d'usage ciblé, proposés seulement si leur ligne « condition » est cochée; « ignorer » : lignes de trouble
# qui ne les concernent pas (le propranolol est « non recommandé » comme traitement de fond, mais utile avant une performance).
# bzd : benzodiazépines, proposées à court terme si une ligne cochée parmi les troubles ou « soulagement rapide » leur est favorable.
SECTIONS = {
    "propra": dict(section="cible", conditions=["performance"], ignorer=data.TROUBLES,
                   note="Anxiété de performance ponctuelle seulement : dose unique 30 à 60 minutes avant la situation, après un essai "
                        "préalable. Non recommandé comme traitement de fond du TAG, du trouble panique ou de l'anxiété sociale "
                        "généralisée (Katzman 2014)."),
    "prazo": dict(section="cible", conditions=["cauchemars"], ignorer=data.TROUBLES,
                  note="Cauchemars liés au TSPT : recommandation faible (VA/DoD 2023); ne traite pas le TSPT lui-même."),
    "arip": dict(section="cible", conditions=["potentialisation"], ignorer=[],
                 note="En potentialisation d'un ISRS, pas en monothérapie : 1re intention dans le TOC (CANMAT/ICOCS 2025), au moins "
                      "8 semaines. Recommandation faible contre dans le TSPT (VA/DoD 2023)."),
}
# Mises en garde des monographies de 2026, propres à l'outil (absentes du tableau et du PDF).
ARRET_PREGA = "ne pas cesser brusquement : diminuer sur plusieurs semaines, voire des mois, selon les symptômes de sevrage (insomnie, nausées, céphalées, anxiété, sudation, diarrhée, idées suicidaires; convulsions possibles), à expliquer dès le début (monographie de Lyrica, 21 décembre 2026)"
AJOUTS_FICHES = {"prega": {"ci": "; peut devenir enceinte : contraception efficace pendant le traitement (monographie de Lyrica, 21 décembre 2026)"}}
for _l in (x for g in data.GROUPES for x in g["lignes"]):
    _l["just"] = _l["just"].replace("arrêt graduel sur au moins une semaine (monographie)",
                                    "arrêt graduel sur plusieurs semaines, voire des mois (monographie, 21 décembre 2026)")
for _l in (x for g in data.GROUPES for x in g["lignes"] if x["id"] == "enceinte"):
    _l["just"] += (" Prégabaline, mise à jour : malformations majeures possibles au 1er trimestre; à éviter sauf si le bénéfice l'emporte "
                   "clairement, contraception efficace pendant le traitement (monographie de Lyrica, 21 décembre 2026).")
# Renvoi g de l'outil : l'INESSS (octobre 2026) privilégie la prise au besoin; le tableau imprimé garde la formulation de Katzman 2014.
RENVOIS_OUTIL = {"g": "Benzodiazépines : court terme, le temps qu'un traitement de fond agisse ou lors de symptômes sévères. L'INESSS (Usage optimal "
                      "des benzodiazépines, 2 octobre 2026) privilégie la prise au besoin, à faible dose, 4 semaines au plus, en petites quantités et "
                      "sans renouvellement systématique, avec un suivi après 2 à 4 semaines. Katzman 2014 préférait des doses régulières. Première "
                      "ordonnance d'au plus une semaine (monographies). Mises en garde encadrées : abus, mésusage, dépendance, sevrage "
                      "potentiellement grave, association aux opioïdes. Toujours diminuer graduellement après un usage régulier."}
for b in ("alpra", "broma", "clona", "diaz", "lora", "oxaz"):
    SECTIONS[b] = dict(section="bzd", conditions=data.TROUBLES + ["rapide"], ignorer=[],
                       note="Court terme seulement, au besoin de préférence, le temps qu'un traitement de fond agisse ou lors de symptômes "
                            "sévères (INESSS, octobre 2026); première ordonnance d'au plus une semaine; prévoir l'arrêt dès le départ (renvoi g).")
NOTES = {
    "prega": "1re intention dans le TAG et l'anxiété sociale (efficace à 600 mg/j dans l'anxiété sociale); ajuster selon la fonction "
             "rénale; potentiel de mésusage, surtout avec un trouble lié aux opioïdes.",
    "buspi": "2e intention dans le TAG seulement : effet après 2 à 4 semaines; non recommandée dans le trouble panique et l'anxiété "
             "sociale.",
    "hydrox": "2e intention dans le TAG (peu d'expérience); sédation, effets anticholinergiques, allongement du QT.",
    "quet": "2e intention dans le TAG, réservée lorsque les antidépresseurs et les benzodiazépines ne conviennent pas (effets "
            "métaboliques; Katzman 2014).",
    "clomi": "2e intention (TOC, trouble panique), après un ISRS : tolérance moindre et toxicité en surdose.",
}
# Familles, pour les essais antérieurs.
FAMILLES = {"escit": "ISRS", "sert": "ISRS", "parox": "ISRS", "fluox": "ISRS", "fluvox": "ISRS", "cit": "ISRS",
            "venla": "IRSN", "dulox": "IRSN", "vort": "multimodal", "mirt": "mirtazapine", "clomi": "tricyclique",
            "prega": "gabapentinoïde", "buspi": "azapirone", "hydrox": "antihistaminique", "quet": "antipsychotique",
            "propra": "bêtabloquant", "prazo": "alpha-bloquant", "arip": "antipsychotique",
            **{b: "benzodiazépine" for b in ("alpra", "broma", "clona", "diaz", "lora", "oxaz")}}
# Médicaments hors tableau qu'on peut inscrire comme essai antérieur (traitements de fond : ils comptent dans le nombre d'échecs).
AUTRES_ESSAIS = [("imipramine", "Imipramine ou autre tricyclique", "tricyclique"), ("imao", "Phénelzine, moclobémide ou autre IMAO", "IMAO"),
                 ("gabapentine", "Gabapentine", "gabapentinoïde"), ("autre", "Autre traitement de fond", "autre")]
# Familles qui ne sont pas un traitement de fond : un échec ne compte pas comme un essai de traitement de fond.
NON_FOND = ["benzodiazépine", "bêtabloquant", "alpha-bloquant"]
# Effet indésirable d'un essai antérieur -> ligne du tableau appliquée comme si elle était cochée (None : alerte ou molécule seulement).
EFFETS = [
    ("sexuel", "dysfonction sexuelle", "sexuel"),
    ("poids", "gain de poids", "poids"),
    ("activation", "insomnie, agitation ou anxiété accrue", "insomnie"),
    ("somnolence", "somnolence ou baisse de vigilance", "conduite"),
    ("arret", "symptômes d'arrêt marqués", "oubli"),
    ("dependance", "dépendance, mésusage ou abus", "alcool"),
    ("ta", "hausse de la pression artérielle", "hta"),
    ("qt", "allongement du QT", "qt"),
    ("saignement", "saignements", "saignement"),
    ("hyponatremie", "hyponatrémie", "hyponatremie"),
    ("virage", "virage hypomaniaque ou maniaque", None),
    ("autre", "autre effet indésirable", None),
]
# Ligne propre aux essais : hyponatrémie (Gheysens 2024 : risque plus élevé avec les ISRS et les IRSN; la mirtazapine, alternative
# de choix). Vortioxétine : mise en garde de la monographie.
HYPONATREMIE = {"id": "hyponatremie", "groupe": "Essais antérieurs", "libelle": "hyponatrémie lors d'un essai antérieur", "renvoi": "",
                "c": {**{m: {"cote": "X", "renvois": []} for m in ("escit", "sert", "parox", "fluox", "fluvox", "cit", "venla", "dulox", "vort")},
                      "mirt": {"cote": "O", "renvois": []}}}

# Libellés du formulaire, quand celui du tableau est trop elliptique.
LIBELLES = {
    "surdose": "à risque d'une tentative de suicide par surdose de médicaments",
    "moins18": "âge < 18 ans",
    "plus65": "âge ≥ 65 ans",
}
PRECISIONS = {
    "performance": "affiche aussi le propranolol",
    "cauchemars": "affiche aussi la prazosine",
    "potentialisation": "affiche aussi l'aripiprazole",
    "rapide": "affiche aussi les benzodiazépines",
    "moins18": "surveiller : idées suicidaires",
    "plus65": "chutes, hyponatrémie, interactions",
}


def cellule(v):
    """'XX b' -> ('XX', ['b']); 'b' -> ('', ['b'])."""
    t = v.split()
    if t and t[0] in ("O", "OO", "X", "XX"):
        return t[0], t[1:]
    return "", t


def lignes():
    sortie = []
    for g in data.GROUPES:
        for l in g["lignes"]:
            c = {m: dict(zip(("cote", "renvois"), cellule(v))) for m, v in l["c"].items()}
            sortie.append({"id": l["id"], "groupe": g["titre"].capitalize(), "libelle": LIBELLES.get(l["id"], l["libelle"]),
                           "renvoi": data.RENVOI_LIBELLE.get(l["id"], ""), "c": c})
    return sortie


def molecules(pages_fiches):
    out = []
    for col in data.COLS:
        i = col["id"]; f = {**fiches.FICHES[i], **({"arret": ARRET_PREGA} if i == "prega" else {})}; s = SECTIONS.get(i)
        renvois = [x for x in (col["fn_dci"], col["fn_marque"]) if x] + (["g"] if col["bloc"] == "bzd" else [])
        out.append({
            "id": i, "dci": col["dci"], "marque": col["marque"], "bloc": col["bloc"], "blocNom": data.BLOCS[col["bloc"]],
            "section": s["section"] if s else "principal", "conditions": s["conditions"] if s else [],
            "ignorer": s["ignorer"] if s else [], "note": s["note"] if s else NOTES.get(i, ""),
            "famille": FAMILLES[i], "renvois": renvois, "page": pages_fiches.get(i),
            "fiche": {k: f[k] + AJOUTS_FICHES.get(i, {}).get(k, "") for k in ("classe", "formes", "indications", "depart", "titration", "habituelle", "max", "ages", "ih", "ir",
                                         "prise", "ci", "surveillance", "arret", "ramq")},
        })
    return out


ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"]
NAV = [("wealth", "/wealth/", "Wealth"), ("guide", "/guides/", "Guide"), ("map", "/map/", "Map"), ("crds", "/crds/", "CRDS"),
       ("codes", "/codes/", "Codes"), ("msk", "/locomoteur/", "MSK")]


def formulaire():
    """Une section par groupe du tableau (chiffres romains), une ligne par caractéristique, un interrupteur à droite."""
    o = []
    for k, g in enumerate(data.GROUPES):
        titre = g["titre"].capitalize()
        o.append(f'<fieldset class="grp"><legend><span class="no">{ROMAINS[k]}.</span><span class="t">{e(titre)}</span>'
                 f'<span class="nb" aria-hidden="true"></span></legend>')
        for l in g["lignes"]:
            lib = LIBELLES.get(l["id"], l["libelle"])
            lib = lib[0].upper() + lib[1:]
            pr = PRECISIONS.get(l["id"])
            # Mémo masqué derrière un « i » cliquable (moteur.js l'ouvre ou le ferme; un bouton dans l'étiquette ne coche pas la case).
            pr = (f' <button type="button" class="info-i" aria-expanded="false" aria-label="Information : {e(pr)}">i</button>'
                  f'<span class="prec" hidden>{e(pr)}</span>') if pr else ""
            o.append(f'<label class="crit"><span class="lib">{e(lib)}{pr}</span>'
                     f'<input type="checkbox" name="c" value="{l["id"]}" role="switch"></label>')
        o.append("</fieldset>")
    return "\n".join(o)


def page():
    n = sum(len(g["lignes"]) for g in data.GROUPES)
    ng = len(data.GROUPES)
    actif = ' aria-current="page"'
    nav = "".join(f'<a href="{u}"{actif if k == "guide" else ""}>{t}</a>' for k, u, t in NAV)
    return f"""<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<title>Traiter un trouble anxieux — Aide à la décision | Guide Morand</title>
<meta name="description" content="Outil d'aide à la décision : cochez le trouble anxieux et les caractéristiques du patient (sans dépression) et obtenez les 5 traitements de fond les mieux adaptés, les agents d'usage ciblé et la place des benzodiazépines, avec la posologie et les mises en garde.">
<meta name="theme-color" content="#fdfcf8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="preload" href="/morand/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/antidepresseurs/choix/choix.css">
<script src="/morand/info.js" defer></script>
</head>
<body>
<a class="saut" href="#profil">Aller aux caractéristiques du patient</a>
<header class="tete">
<a class="marque" href="/">Morand</a>
<nav class="onglets" aria-label="Outils Morand">{nav}</nav>
</header>
<div class="intro">
<p class="fil"><a href="/guides/aide-decision/">Guide Morand · Aide à la décision</a></p>
<h1>Traiter un trouble <em>anxieux</em></h1>
<div class="chapeau"><span>Sans dépression majeure. Cochez le trouble, puis ce qui décrit le patient.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Seules les molécules favorables à chaque trouble coché (section I) entrent dans le top 5. Le classement se refait à chaque case, selon les cotes du tableau 2026, qui reprend la méthode du tableau d'Eric Teboul M.D. {n} caractéristiques en {ng} sections, et les essais antérieurs au besoin.</p><p>Dépression majeure : <a href="/antidepresseurs/choix/">choisir un antidépresseur</a>.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · décembre 2026 · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="/anxiete/">Tableau 2026</a><a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-col">
<h2 id="titre-profil">Le patient</h2>
<button type="reset" class="effacer">Tout décocher</button>
</div>
{formulaire()}
<fieldset class="grp essais" id="essais"><legend><span class="no">{ROMAINS[ng]}.</span><span class="t">Essais antérieurs</span><span class="nb">facultatif</span></legend>
<p class="aide">Molécule, issue et effets indésirables de chaque essai : le classement en tient compte.</p>
<div id="liste-essais"></div>
<button type="button" id="ajouter-essai" class="ajouter">+ Ajouter un essai antérieur</button>
</fieldset>
</form>
<section id="resultats" class="resultats" aria-labelledby="titre-res">
<div class="tete-col">
<h2 id="titre-res">Le classement</h2>
<span class="sur">Top 5</span>
<a class="modifier" href="#profil">Modifier</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Cochez le trouble anxieux du patient (section I) pour obtenir le classement.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="/anxiete/">tableau 2026</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le classement ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>La psychothérapie (TCC; psychothérapie axée sur le trauma dans le TSPT; exposition avec prévention de la réponse dans le TOC) est un
traitement de 1re intention. Le classement reflète le profil du patient (trouble, effets indésirables, comorbidités, interactions);
les réponses antérieures, les préférences du patient et le jugement clinique priment.</p>
<p>Chaque caractéristique cochée attribue des points selon la cote du tableau 2026, nuancée par une échelle fine : <b>OO</b> +2,
ou +3 pour un avantage majeur (1re intention qui traite aussi la comorbidité, avec une indication canadienne); <b>O</b> +1; case vide
0; <b>X</b> −2, ou −1 pour une simple prudence ou un ajustement de dose, ou −3 pour un désavantage majeur sans contre-indication.
Une cote <b>XX</b> (contre-indiqué selon la monographie canadienne, recommandation forte contre ou risque grave) écarte la
molécule; elle est alors listée avec la raison. Pour les troubles anxieux, OO correspond à la 1re intention et O à la 2e intention
(Katzman 2014; CANMAT/ICOCS 2025 pour le TOC; VA/DoD 2023 pour le TSPT). Le top 5 compare les traitements de fond (antidépresseurs et
autres anxiolytiques) cotés O ou OO pour <b>chacun</b> des troubles cochés; si aucun ne l'est, ceux qui sont favorables à au moins un
trouble. À pointage égal, la molécule qui a le moins de X passe devant, puis celle qui a le plus de OO; les ex æquo restants partagent le
même rang (dans l'ordre des colonnes du tableau). La jauge de chaque fiche compare son pointage à celui de la première.</p>
<p><b>Précisions et importance (facultatif).</b> Une fois cochées, certaines caractéristiques offrent une précision (ex. alcool ou autre substance; glaucome maîtrisé ou non; quel substrat du CYP2D6; quel anticoagulant ou antiplaquettaire); « non précisé » garde la cote du tableau. Les options avancées rendent une caractéristique secondaire (points × ½), importante (× 1, par défaut) ou essentielle (× 2); une cote XX écarte la molécule quelle que soit l'importance. Chaque raison d'une fiche se déplie : niveau sur l'échelle fine, justification de la ligne du tableau et sources. Les valeurs fines et les précisions figurent dans le fichier des données transmis pour vérification.</p>
<p><b>Agents d'usage ciblé.</b> Le propranolol n'est proposé que si l'anxiété de performance est cochée, la prazosine que si les
cauchemars liés au TSPT le sont, et l'aripiprazole que si une réponse partielle à un ISRS ou un IRSN l'est. Les lignes de trouble ne
comptent pas pour le propranolol et la prazosine (le propranolol est « non recommandé » comme traitement de fond, mais utile avant une
performance). <b>Benzodiazépines</b> : affichées à part, à court terme, quand un trouble coché ou le besoin d'un soulagement rapide leur
est favorable; elles sont écartées dans le TSPT (recommandation forte contre, VA/DoD 2023).</p>
<p><b>Essais antérieurs (facultatif).</b> Une molécule inefficace à dose et durée adéquates (dose efficace pendant au moins 6 à 8
semaines; TOC : 12 semaines à la dose maximale tolérée, CANMAT/ICOCS 2025) ou mal tolérée est écartée; une bonne réponse antérieure lui
donne +2. Un essai trop court ou à dose insuffisante ne compte pas comme un échec : optimiser avant de conclure. Chaque effet indésirable
rapporté applique la ligne correspondante du tableau, comme si elle était cochée (ex. dysfonction sexuelle → « ne tolérerait pas des
troubles sexuels »; dépendance ou mésusage → « consommation abusive d'alcool ou trouble lié aux substances »); l'hyponatrémie défavorise
les ISRS, les IRSN et la vortioxétine et favorise la mirtazapine (méta-analyse de Gheysens 2024 : IRSN 7,4 %, ISRS 5,6 %, mirtazapine 1,0 %). Une réponse partielle à un ISRS ou un IRSN, ou deux
échecs de traitement de fond, appliquent la ligne « potentialisation ». Un virage hypomaniaque ou maniaque fait évoquer un trouble
bipolaire (CANMAT et ISBD 2018).</p>
<p class="sources">Katzman MA, Bleau P, Blier P, et al. Canadian clinical practice guidelines for the management of anxiety, posttraumatic
stress and obsessive-compulsive disorders. BMC Psychiatry 2014;14 Suppl 1:S1 · Van Ameringen M, Fineberg NA, Ravindran A, et al. CANMAT
and ICOCS 2025 international guidelines for the management of patients with obsessive-compulsive disorder. J Psychiatr Res
2026;199:404-488 · Schnurr PP, Hamblen JL, Wolf J, et al. Synopsis of the 2023 VA/DoD Clinical Practice Guideline for PTSD. Ann Intern
Med 2024;177(3):363-374 · Gheysens T, Van Den Eede F, De Picker L. The risk of antidepressant-induced hyponatremia: a meta-analysis of antidepressant
classes and compounds. Eur Psychiatry 2024;67(1):e20 · Yatham LN, Kennedy SH, Parikh SV, et al. CANMAT and ISBD 2018
guidelines for the management of patients with bipolar disorder. Bipolar Disord 2018;20(2):97-170 · Autres références : voir le
tableau.</p>
</details>
<p class="liens"><a href="/anxiete/">Tableau 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a> ·
<a href="/antidepresseurs/choix/">Choisir un antidépresseur</a> · <a href="/humeur/">Visite : anxiété et dépression</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies;
vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/anxiete/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/moteur.js"></script>
<script src="/anxiete/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    lg = lignes()
    citations = enrichir(lg, data, refs.REFS, comparateur.FIN, comparateur.QUESTIONS)
    donnees = {"pdf": PDF, "lignes": lg, "refs": citations, "molecules": molecules(pages_fiches), "renvois": {**dict(data.RENVOIS), **RENVOIS_OUTIL},
               "troubles": [{"id": t, "nom": NOMS_TROUBLES[t]} for t in data.TROUBLES],
               "essais": {"effets": [{"id": i, "libelle": l, "ligne": r} for i, l, r in EFFETS], "lignes": [HYPONATREMIE],
                          "autres": [{"id": i, "dci": d, "famille": f} for i, d, f in AUTRES_ESSAIS], "nonFond": NON_FOND}}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/anxiete/choix.py à partir du tableau 2026 : ne pas modifier à la main. */\n")
        h.write("window.ANX = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "molécules, pages des fiches :", bool(pages_fiches))
