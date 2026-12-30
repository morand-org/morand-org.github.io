# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /insomnie/choix/ : index.html (formulaire des caractéristiques) et donnees.js (cotes du
tableau, fiches posologiques avec statut RAMQ et place dans le traitement, renvois, pages du guide PDF).
La logique (insomnie/choix/choix.js) est écrite à la main; le style est celui de l'outil des antidépresseurs (choix.css)."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data, fiches, refs, comparateur
from comparateur_commun import enrichir

# Mises en garde des monographies de 2026, propres à l'outil (absentes du tableau et du PDF).
AJOUTS_FICHES = {"gaba": {"ci": "; peut devenir enceinte : contraception efficace pendant le traitement (monographie de Mar-Gabapentin, novembre 2026)"}}
for _l in (x for g in data.GROUPES for x in g["lignes"] if x["id"] == "grossesse"):
    _l["c"] = {**_l["c"], "gaba": "X"}
    _l["just"] += (" Gabapentine : malformations majeures possibles au 1er trimestre; à éviter sauf si le bénéfice l'emporte clairement "
                   "(monographie de Mar-Gabapentin, novembre 2026) : X.")

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "insomnie", "choix"))
OUT = os.environ.get("INS_TMP") or os.path.join(tempfile.gettempdir(), "insomnie-guide")
PDF = "/insomnie/guide-insomnie-2026.pdf"
e = lambda s: html.escape(s, quote=True)

# Nom court de chaque type d'insomnie (lignes TYPES), pour les messages de l'outil.
NOMS_TYPES = {"endormissement": "insomnie d'endormissement", "maintien": "insomnie de maintien", "circadien": "retard de phase du sommeil"}
assert list(NOMS_TYPES) == data.TYPES

# Sections : principal = indiqués, benzodiazépines et vente libre (top 5); cible = hors indication, proposés seulement si une
# caractéristique cochée les favorise (comorbidité qu'ils traitent aussi).
SECTION = {"ind": "principal", "bzd": "principal", "mvl": "principal", "hors": "cible"}
FAMILLES = {"lembo": "ADRO", "dari": "ADRO", "doxe": "doxépine", "zopi": "hypnotique Z", "eszo": "hypnotique Z", "zolp": "hypnotique Z",
            "tema": "benzodiazépine", "lora": "benzodiazépine", "oxaz": "benzodiazépine", "trazo": "antidépresseur sédatif",
            "mirta": "antidépresseur sédatif", "quet": "antipsychotique", "gaba": "gabapentinoïde", "mela": "mélatonine",
            "antih": "antihistaminique"}
assert set(FAMILLES) == set(data.IDS)
# Médicaments hors tableau qu'on peut inscrire comme essai antérieur.
AUTRES_ESSAIS = [("autrebzd", "Autre benzodiazépine (clonazépam, alprazolam, flurazépam…)", "benzodiazépine"),
                 ("tricyclique", "Amitriptyline ou autre tricyclique", "tricyclique"),
                 ("autreap", "Autre antipsychotique (olanzapine, rispéridone…)", "antipsychotique"),
                 ("cannabis", "Cannabis ou cannabinoïde", "cannabinoïde"),
                 ("naturel", "Valériane ou autre produit naturel", "produit naturel"),
                 ("autre", "Autre médicament pour dormir", "autre")]
# Effet indésirable d'un essai antérieur -> ligne du tableau appliquée comme si elle était cochée (None : molécule seulement).
EFFETS = [
    ("lendemain", "somnolence ou baisse de vigilance le lendemain", "conduite"),
    ("chute", "chute, étourdissements ou trouble de l'équilibre", "chutes"),
    ("complexe", "comportement complexe du sommeil (somnambulisme, conduite sans être réveillé)", "complexes"),
    ("dependance", "dépendance, mésusage ou doses croissantes", "substances"),
    ("poids", "gain de poids", "poids"),
    ("qt", "allongement du QT", "qt"),
    ("memoire", "confusion ou trouble de la mémoire", None),
    ("cauchemars", "cauchemars, paralysie du sommeil ou hallucinations", None),
    ("gout", "goût amer ou métallique", None),
    ("autre", "autre effet indésirable", None),
]
# Rappels affichés au-dessus du classement (le premier toujours, les autres si la ligne est cochée).
RAPPELS = [("", "La thérapie cognitivo-comportementale de l'insomnie (TCC-I) est le traitement de 1re intention de l'insomnie chronique; "
                "seule plutôt qu'avec un médicament d'emblée, mais avec un médicament plutôt qu'un médicament seul (AASM 2026, recommandations "
                "conditionnelles). Si un médicament est ajouté : plus faible dose efficace, réévaluation après 2 à 4 semaines."),
           ("long", "Au-delà de 4 semaines : seuls les antagonistes des récepteurs de l'orexine (lemborexant, daridorexant) ont des données "
                    "d'efficacité et d'innocuité jusqu'à 12 mois."),
           ("", "Benzodiazépine en 1re ordonnance : au besoin de préférence, à faible dose, 4 semaines au plus, en petites quantités et sans "
                "renouvellement systématique; suivi après 2 à 4 semaines (INESSS, octobre 2026)."),
           ("sevrage", "Sevrage d'un hypnotique Z ou d'une benzodiazépine : diminuer de 25 % toutes les 2 semaines, puis de 12,5 % vers la "
                       "fin, idéalement avec la TCC-I (Pottie 2018)."),
           ("plus65", "Après 65 ans : éviter les hypnotiques Z, les benzodiazépines et les antihistaminiques sédatifs (critères de Beers "
                      "2023).")]

# Libellés du formulaire, quand celui du tableau ne suffit pas (les précisions offrent l'atteinte modérée, l'inhibiteur modéré…).
LIBELLES = {"foie": "insuffisance hépatique",
            "cyp3a4": "prend un inhibiteur du CYP3A4 (clarithromycine, kétoconazole, ritonavir, diltiazem, fluconazole…)"}
PRECISIONS = {
    "ramq": "favorise les molécules couvertes",
    "foie": "cotes de l'atteinte grave, sauf si modérée est précisé",
    "cyp3a4": "cotes d'un inhibiteur puissant, sauf précision",
    "apnee": "cotes de l'apnée importante non traitée, sauf précision",
    "long": "favorise les antagonistes de l'orexine",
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
        i = col["id"]; f = fiches.FICHES[i]
        out.append({
            "id": i, "dci": col["dci"], "marque": col["marque"], "bloc": col["bloc"], "blocNom": data.BLOCS[col["bloc"]],
            "section": SECTION[col["bloc"]], "famille": FAMILLES[i], "ramq": i not in data.NON_INSCRITS,
            "renvois": [x for x in (col["fn_dci"], col["fn_marque"]) if x],
            "page": pages_fiches.get(i),
            "fiche": {k: f[k] + AJOUTS_FICHES.get(i, {}).get(k, "") for k in ("classe", "formes", "indications", "depart", "titration", "habituelle", "max", "ages", "ih", "ir",
                                         "prise", "ci", "surveillance", "arret", "ramq", "place")},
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
<title>Traiter l'insomnie — Aide à la décision | Guide Morand</title>
<meta name="description" content="Outil d'aide à la décision : cochez le type d'insomnie, la durée prévue et les caractéristiques du patient adulte, et obtenez les 5 médicaments les mieux adaptés, les options hors indication selon la comorbidité et le statut RAMQ, avec la posologie et les mises en garde.">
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
<h1>Traiter l'<em>insomnie</em></h1>
<div class="chapeau"><span>Adulte. Cochez le type d'insomnie, puis ce qui décrit le patient.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Seuls les médicaments favorables à chaque type coché (section I) entrent dans le top 5. Le classement se refait à chaque case, selon les cotes du tableau 2026, qui reprend la méthode du tableau d'Eric Teboul M.D. Statut RAMQ indiqué pour chaque molécule. {n} caractéristiques en {ng} sections, et les essais antérieurs au besoin.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · décembre 2026 · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="/insomnie/">Tableau 2026</a><a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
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
<div id="sortie"><p class="vide">Cochez le type d'insomnie du patient (section I) pour obtenir le classement.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="/insomnie/">tableau 2026</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le classement ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>La thérapie cognitivo-comportementale de l'insomnie (TCC-I), en personne, en groupe ou en ligne, est le traitement de 1re intention
de l'insomnie chronique; rechercher et traiter d'abord une cause (douleur, dépression, apnée du sommeil, substances). Le classement
reflète le profil du patient (type d'insomnie, durée, comorbidités, interactions, couverture); les réponses antérieures, les préférences
du patient et le jugement clinique priment.</p>
<p>Chaque caractéristique cochée attribue des points selon la cote du tableau 2026, nuancée par une échelle fine : <b>OO</b> +2,
ou +3 pour un avantage majeur (traite aussi la comorbidité, avec une indication canadienne pour celle-ci); <b>O</b> +1; case vide 0;
<b>X</b> −2, ou −1 pour une simple prudence ou un ajustement de dose, ou −3 pour un désavantage majeur sans contre-indication (p. ex.
hypnotique Z ou benzodiazépine après 65 ans). Une cote <b>XX</b> (contre-indiqué selon la monographie canadienne, recommandation forte
contre ou risque grave) écarte la molécule; elle est alors listée avec la raison. Pour un type d'insomnie, OO correspond à une efficacité
démontrée sur ce symptôme avec un usage recommandé, O à une option de 2e choix (voir le guide). Le top 5 compare les médicaments indiqués,
les benzodiazépines et les produits en vente libre cotés O ou OO pour <b>chacun</b> des types cochés; si aucun ne l'est, ceux qui sont
favorables à au moins un type. À pointage égal, la molécule qui a le moins de X passe devant, puis celle qui a le plus de OO, puis celle
qui est inscrite à la Liste de la RAMQ; les ex æquo restants partagent le même rang (dans l'ordre des colonnes du tableau). La jauge de
chaque fiche compare son pointage à celui de la première.</p>
<p><b>Précisions et importance (facultatif).</b> Une fois cochées, certaines caractéristiques offrent une précision (apnée importante non traitée ou traitée; insuffisance hépatique grave ou modérée; inhibiteur puissant, modéré ou faible du CYP3A4); « non précisé » garde la cote du tableau. Les options avancées rendent une caractéristique secondaire (points × ½), importante (× 1, par défaut) ou essentielle (× 2); une cote XX écarte la molécule quelle que soit l'importance. Chaque raison d'une fiche se déplie : niveau sur l'échelle fine, justification de la ligne du tableau et sources. Les valeurs fines et les précisions figurent dans le fichier des données transmis pour vérification.</p>
<p><b>Hors indication.</b> Trazodone, mirtazapine, quétiapine et gabapentine n'ont pas d'indication canadienne pour l'insomnie et
leurs données y sont faibles : elles ne sont proposées, à part, que si une caractéristique cochée les favorise (dépression, douleur
neuropathique ou fibromyalgie, jambes sans repos, trouble psychotique, trouble lié aux substances, trouble neurocognitif).
<b>RAMQ</b> : chaque fiche précise la couverture; cocher « préfère un médicament couvert par la RAMQ » donne −1 aux molécules non
inscrites (seules les benzodiazépines et les médicaments hors indication sont inscrits).</p>
<p><b>Essais antérieurs (facultatif).</b> Une molécule inefficace à dose et durée adéquates ou mal tolérée est écartée; une bonne réponse
antérieure lui donne +2. Un essai trop court, à dose insuffisante ou pris au mauvais moment ne compte pas comme un échec. Chaque effet
indésirable rapporté applique la ligne correspondante du tableau, comme si elle était cochée (ex. somnolence le lendemain → « conduit ou
exige une pleine vigilance tôt le matin »; comportement complexe du sommeil → « antécédent de comportements complexes du sommeil »).</p>
<p class="sources">Riemann D, Espie CA, Altena E, et al. The European Insomnia Guideline: an update on the diagnosis and treatment of
insomnia 2023. J Sleep Res 2023;32(6):e14035 · Sateia MJ, Buysse DJ, Krystal AD, et al. Clinical practice guideline for the
pharmacologic treatment of chronic insomnia in adults. J Clin Sleep Med 2017;13(2):307-349 · Dang-Vu T. L'insomnie : qui traiter,
pourquoi et comment ? Le Médecin du Québec 2024;59(9):29-33 · Pottie K, Thompson W, Davies S, et al. Deprescribing benzodiazepine
receptor agonists. Can Fam Physician 2018;64(5):339-351 · Autres références : voir le tableau.</p>
</details>
<p class="liens"><a href="/insomnie/">Tableau 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a> ·
<a href="/sommeil/">Visite : insomnie et sommeil</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies;
vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/insomnie/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/moteur.js"></script>
<script src="/insomnie/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    lg = lignes()
    citations = enrichir(lg, data, refs.REFS, comparateur.FIN, comparateur.QUESTIONS)
    donnees = {"pdf": PDF, "lignes": lg, "refs": citations, "molecules": molecules(pages_fiches), "renvois": dict(data.RENVOIS),
               "types": [{"id": t, "nom": NOMS_TYPES[t]} for t in data.TYPES],
               "rappels": [{"ligne": l, "texte": t} for l, t in RAPPELS],
               "essais": {"effets": [{"id": i, "libelle": l, "ligne": r} for i, l, r in EFFETS],
                          "autres": [{"id": i, "dci": d, "famille": f} for i, d, f in AUTRES_ESSAIS]}}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/insomnie/choix.py à partir du tableau 2026 : ne pas modifier à la main. */\n")
        h.write("window.INS = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "molécules, pages des fiches :", bool(pages_fiches))
