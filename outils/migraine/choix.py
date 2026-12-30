# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /migraine/choix/ : index.html (formulaire des caractéristiques) et donnees.js (cotes des deux
tableaux, fiches posologiques avec statut RAMQ et associations, renvois, interactions à l'intérieur d'un plan, pages du guide PDF).
La logique (migraine/choix/choix.js) est écrite à la main; le style est celui de l'outil des antidépresseurs (choix.css)."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data, fiches, refs, comparateur
from comparateur_commun import enrichir

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "migraine", "choix"))
OUT = os.environ.get("MIG_TMP") or os.path.join(tempfile.gettempdir(), "migraine-guide")
PDF = "/migraine/guide-migraine-2026.pdf"
e = lambda s: html.escape(s, quote=True)

# Famille de chaque molécule : regroupe les essais antérieurs (échec de 2 classes de prophylaxie, échec de 2 triptans).
FAMILLES = {**{m: "AINS" for m in data.AINS}, "acet": "acétaminophène", **{m: "triptan" for m in data.TRIP},
            "sumanap": "triptan-AINS", **{m: "gépant de crise" for m in data.GEP}, "metoc": "antiémétique", "domp": "antiémétique",
            **{m: "antihypertenseur" for m in ("cande", "propra", "metop", "nado", "lisino", "vera")},
            **{m: "antidépresseur" for m in ("ami", "nortri", "venla")}, **{m: "anticonvulsivant" for m in ("topi", "valpro", "leve")},
            **{m: "autre classe" for m in ("flun", "pizo", "mema")}, **{m: "produit de santé naturel" for m in data.PSN},
            **{m: "anticorps anti-CGRP" for m in data.MAB}, "ato": "gépant prophylactique", "onabot": "toxine botulinique"}
# Classes comptées pour le critère de 2e ligne (RAMQ : au moins 2 classes, dont un antidépresseur, un antihypertenseur ou un
# anticonvulsivant).
CLASSES_PROPH = ["antihypertenseur", "antidépresseur", "anticonvulsivant", "autre classe"]
# Sections de l'outil.
SECTION = {"ains": "crise", "trip": "crise", "nouv": "crise", "antiem": "antiem", "p1": "proph", "p1b": "proph", "psn": "psn",
           "p2": "p2"}

# Dose courte affichée dans le plan suggéré (par défaut : la dose de départ du récapitulatif du guide).
DOSE_PLAN = {"ibu": "400 mg", "napro": "500 mg (base, inscrit RAMQ) ou 550 mg (sodique)", "diclo": "50 mg",
             "acet": "1000 mg", "suma": "50 à 100 mg PO (ou 6 mg SC)", "riza": "10 mg (5 mg avec le propranolol)",
             "zolmi": "2,5 à 5 mg", "ele": "40 mg", "sumanap": "85 mg/500 mg (1 comprimé)", "metoc": "10 mg", "domp": "10 mg",
             "ribo": "400 mg/j", "mg": "400 mg/j selon la tolérance digestive", "coq10": "100 à 300 mg/j", "melat": "3 mg au coucher"}

# Interactions et précautions à l'intérieur d'un plan (paires de molécules).
COMBINAISONS = [
    (["propra"], ["riza"], "Propranolol + rizatriptan : rizatriptan 5 mg (dose réduite selon la monographie), prises séparées "
                           "d'au moins 2 heures (INESSS; SIGN 2023)."),
    (["vera"], ["ubro"], "Vérapamil (inhibiteur modéré du CYP3A4) + ubrogépant : 50 mg, pas de 2e dose dans les 24 heures "
                         "(monographie)."),
    (["vera"], ["rime"], "Vérapamil + rimégépant : pas de 2e dose dans les 48 heures (monographie)."),
    (["vera"], ["ele"], "Vérapamil + élétriptan : exposition accrue à l'élétriptan (CYP3A4); prudence (monographie)."),
    (["vera"], ["ato"], "Vérapamil + atogépant : dose d'atogépant ajustée selon la monographie (inhibiteur du CYP3A4)."),
    (["ato"], ["ubro", "rime"], "Atogépant + gépant de crise : risque accru de constipation (INESSS)."),
    (list(data.MAB), ["ato"], "Anticorps anti-CGRP + atogépant : pas deux médicaments ciblant le CGRP en même temps (critère de la RAMQ)."),
    (["ami", "nortri", "venla"], list(data.TRIP) + ["sumanap"],
     "Antidépresseur + triptan : le syndrome sérotoninergique est rare et ne devrait pas limiter l'usage des triptans (INESSS)."),
    (["sumanap"], list(data.AINS), "Naproxène-sumatriptan : contient déjà un AINS; ne pas en ajouter un autre."),
    (["topi"], ["ami", "nortri"], "Topiramate + tricyclique : somnolence et effets cognitifs possiblement additifs; augmenter lentement."),
]

# Effet indésirable d'un essai antérieur -> ligne du tableau appliquée comme si elle était cochée (None : molécule seulement).
EFFETS = [
    ("thorax", "serrement thoracique ou paresthésies (triptan)", None),
    ("constipation", "constipation importante", "constipation"),
    ("humeur", "humeur dépressive ou idées suicidaires", "depression"),
    ("poids", "prise de poids", "obesite"),
    ("cognitif", "troubles cognitifs ou du langage", "cognition"),
    ("ta", "hausse de la tension artérielle", "hta"),
    ("digestif", "dyspepsie, ulcère ou saignement digestif", "digestif"),
    ("autre", "autre effet indésirable", None),
]

# Libellés du formulaire, quand celui du tableau ne suffit pas.
LIBELLES = {"rein": "insuffisance rénale (DFGe < 60 ml/min)"}
PRECISIONS = {
    "legere": "favorise un AINS en premier",
    "severe": "favorise un triptan, seul ou avec un AINS",
    "echec_triptan": "précisez le triptan pour l'écarter",
    "echec_2trip": "ouvre les gépants (option 3 de l'INESSS)",
    "nausees": "ajoute un antiémétique au plan",
    "surconso": "favorise les gépants et une prophylaxie",
    "menstruelle": "schémas préventifs courts, hors INESSS",
    "proph_epi": "affiche la prophylaxie",
    "proph_chro": "affiche la prophylaxie; données surtout pour le propranolol, le topiramate et la 2e ligne",
    "echec2": "ouvre la 2e ligne (critère RAMQ)",
    "ramq": "favorise les molécules couvertes",
    "rein": "cotes de l'atteinte grave, sauf si 30 à 59 est précisé",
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
    ramq = next(l for l in data.LIGNES if l["id"] == "ramq")["c"]
    out = []
    for col in data.COLS:
        i = col["id"]; f = fiches.FICHES[i]
        out.append({
            "id": i, "dci": col["dci"], "marque": col["marque"], "bloc": col["bloc"], "blocNom": data.BLOCS[col["bloc"]],
            "tab": col["tab"], "section": SECTION[col["bloc"]], "famille": FAMILLES[i], "ramq": cellule(ramq[i])[0] == "O",
            "renvois": [x for x in (col["fn_dci"], col["fn_marque"]) if x],
            "page": pages_fiches.get(i), "plan": DOSE_PLAN.get(i, fiches.RECAP[i][0]),
            "fiche": {k: f[k] + data.FICHES_OUTIL.get(i, {}).get(k, "") for k in ("classe", "formes", "indications", "depart", "titration", "habituelle", "max", "ages", "ih", "ir",
                                         "prise", "ci", "surveillance", "arret", "ramq", "association")},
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
    n = len(data.LIGNES)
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
<title>Traiter la migraine — Aide à la décision | Guide Morand</title>
<meta name="description" content="Outil d'aide à la décision fondé sur l'outil de l'INESSS : cochez le profil des crises, l'indication de prophylaxie et les caractéristiques du patient adulte, et obtenez un plan suggéré (traitement de la crise, Rx d'entretien, produits de santé naturels), le statut RAMQ, la posologie et les interactions.">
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
<h1>Traiter la <em>migraine</em></h1>
<div class="chapeau"><span>Adulte, hors grossesse et allaitement. Cochez les crises, puis ce qui décrit le patient : l'outil propose un plan.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Le plan réunit le traitement de la crise (toujours proposé), le Rx d'entretien et les produits de santé naturels, selon les cotes des tableaux 2026, fondés sur l'outil de l'INESSS (septembre 2025, révisé le 29 janvier 2026). Statut RAMQ indiqué pour chaque molécule.</p><p>Section III : cochez le type de migraine si un critère de prophylaxie est présent (4 jours ou plus de migraine par mois ne répondant pas au traitement de crise, impact important, traitement de crise inefficace ou pris souvent). {n} caractéristiques en {ng} sections, et les essais antérieurs au besoin.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · décembre 2026 · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="/migraine/">Tableaux 2026</a><a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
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
<h2 id="titre-res">Le plan</h2>
<span class="sur">Crise · entretien · PSN</span>
<a class="modifier" href="#profil">Modifier</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Cochez ce qui décrit les crises du patient (section I ou II) pour obtenir le plan.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Les <a href="/migraine/">tableaux 2026</a> restent consultables sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le plan ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>Le calendrier de la migraine, l'éducation et les saines habitudes de vie font partie du traitement. Grossesse et allaitement : hors
du cadre de l'outil. Le classement reflète le profil du patient; les réponses antérieures, les préférences du patient et le jugement
clinique priment.</p>
<p>Chaque caractéristique cochée attribue des points selon la cote des tableaux 2026, nuancée par une échelle fine : <b>OO</b> +2,
ou +3 pour un avantage majeur (option de 1re ligne qui traite aussi la comorbidité, avec une indication canadienne pour celle-ci);
<b>O</b> +1; case vide 0; <b>X</b> −2, ou −1 pour une simple prudence ou un ajustement de dose, ou −3 pour un désavantage majeur sans
contre-indication. Une cote <b>XX</b> (contre-indiqué selon la monographie canadienne ou l'INESSS, recommandation forte contre ou
risque grave) écarte la molécule; elle est alors listée avec la raison. En prophylaxie, OO correspond à « devrait être considéré » et O à
« pourrait être considéré » dans l'outil de l'INESSS.</p>
<p><b>Traitement de la crise.</b> Top 3 parmi les AINS, l'acétaminophène, les triptans et l'association naproxène-sumatriptan. Les
gépants (option 3 de l'INESSS) n'entrent dans le classement qu'après l'échec de 2 triptans et de l'association triptan-AINS, ou si tous
les triptans sont écartés; sinon ils sont rappelés à part. Les antiémétiques s'ajoutent en présence de nausées; ils ne traitent pas la
crise. <b>Prophylaxie</b> (si la migraine épisodique ou chronique est cochée) : top 3 des options de 1re ligne cotées O ou OO pour le type
coché; la 2e ligne (anticorps, atogépant, onabotulinumtoxinA) n'est classée qu'après l'échec de 2 prophylaxies de classes différentes
(critère de la RAMQ), cochée ou déduite des essais antérieurs. <b>Produits de santé naturels</b> : classés à part. À pointage égal, la
molécule qui a le moins de X passe devant, puis celle qui a le plus de OO, puis celle qui est inscrite à la Liste de la RAMQ.</p>
<p><b>Plan suggéré.</b> Il réunit le 1er traitement de crise (avec le naproxène si les crises sont sévères ou longues ou après un échec
de triptan, et un antiémétique en présence de nausées), le 1er Rx d'entretien et les produits de santé naturels les mieux cotés, puis
vérifie les interactions à l'intérieur du plan (p. ex. propranolol et rizatriptan). L'association d'une prophylaxie prescrite et de
produits de santé naturels repose sur l'expérience clinique et sur leur bonne tolérance, pas sur des essais d'association.</p>
<p><b>Précisions et importance (facultatif).</b> Une fois cochées, certaines caractéristiques offrent une précision (quel triptan a échoué;
maladie établie, hypertension non maîtrisée ou facteurs de risque seulement; asthme déclenché par l'AAS; DFGe; quel anticoagulant);
« non précisé » garde la cote du tableau. Les options avancées rendent une caractéristique secondaire (points × ½), importante (× 1, par
défaut) ou essentielle (× 2). Chaque raison d'une fiche se déplie : niveau sur l'échelle fine, justification de la ligne du tableau et
sources.</p>
<p><b>Essais antérieurs (facultatif).</b> Une molécule inefficace à dose et durée adéquates ou mal tolérée est écartée; une bonne réponse
antérieure lui donne +2. Un essai trop court ou à dose insuffisante ne compte pas comme un échec. Un AINS inefficace applique la ligne
« AINS déjà essayé »; un triptan, la ligne « échec à un premier triptan », et deux triptans, la ligne « échec à au moins 2 triptans »;
deux prophylaxies de classes différentes (dont un antihypertenseur, un antidépresseur ou un anticonvulsivant), la ligne « échec de 2
prophylaxies ». Chaque effet indésirable rapporté applique la ligne correspondante du tableau (ex. constipation, humeur dépressive).</p>
<p class="sources">Institut national d'excellence en santé et en services sociaux (INESSS). Traitement de la migraine chez l'adulte
[outil clinique]. Septembre 2025 (révisé le 29 janvier 2026) · Medrea I, Cooper P, Langman M, et al. Updated Canadian Headache Society
migraine prevention guideline with systematic review and meta-analysis. Can J Neurol Sci 2024 · Puledda F, Sacco S, Diener HC, et al.
International Headache Society global practice recommendations for the acute pharmacological treatment of migraine. Cephalalgia
2024;44(8) · Autres références : voir les tableaux.</p>
</details>
<p class="liens"><a href="/migraine/">Tableaux 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a> ·
<a href="/cephalee/">Visite : céphalées et migraine</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni l'outil de
l'INESSS, ni les monographies; vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/migraine/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/moteur.js"></script>
<script src="/migraine/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    lg = lignes()
    citations = enrichir(lg, data, refs.REFS, comparateur.FIN, comparateur.QUESTIONS)
    donnees = {"pdf": PDF, "lignes": lg, "refs": citations, "molecules": molecules(pages_fiches), "renvois": dict(data.RENVOIS),
               "typesProph": data.TYPES_PROPH, "classesProph": CLASSES_PROPH,
               "combinaisons": [{"a": a, "b": b, "texte": t} for a, b, t in COMBINAISONS],
               "essais": {"effets": [{"id": i, "libelle": l, "ligne": r} for i, l, r in EFFETS]}}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/migraine/choix.py à partir des tableaux 2026 : ne pas modifier à la main. */\n")
        h.write("window.MIG = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "molécules, pages des fiches :", bool(pages_fiches))
