# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /contraception/choix/ : index.html (formulaire des préférences et antécédents) et donnees.js
(cotes du tableau, fiches des méthodes avec efficacité et statut RAMQ, renvois, pages du guide PDF).
La logique (contraception/choix/choix.js) est écrite à la main; le style est celui de l'outil des antidépresseurs (choix.css)."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data, fiches, refs, comparateur

for _titre, _avant, _ligne in data.OUTIL_SEULEMENT:
    _l = next(g["lignes"] for g in data.GROUPES if g["titre"].upper() == _titre)
    _l.insert([x["id"] for x in _l].index(_avant), _ligne)
from comparateur_commun import enrichir

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "contraception", "choix"))
OUT = os.environ.get("CON_TMP") or os.path.join(tempfile.gettempdir(), "contraception-guide")
PDF = "/contraception/guide-contraception-2026.pdf"
e = lambda s: html.escape(s, quote=True)

# Risque relatif de TEV des contraceptifs combinés (de Bastos 2014) : 1 = lévonorgestrel ou norgestimate (le plus faible);
# 2 = désogestrel, drospirénone, estétrol, timbre et anneau; 0 = sans œstrogène. Départage les pilules combinées entre elles.
TEV = {i: (1 if i in data.COC_LNG else 2 if i in data.CHC else 0) for i in data.IDS}
# Pilules qui se prêtent au schéma prolongé ou continu (monophasiques; pas le triphasique).
MONOPHASIQUE = {i: i in data.COC and i != "ngm" for i in data.IDS}
# Lignes qui font conseiller le schéma prolongé ou continu de la pilule combinée (guide, section 5.4).
CONTINU = ["regles", "dysmenorrhee", "menorragie", "spm", "migraine"]

# Méthodes hors tableau qu'on peut inscrire comme essai antérieur.
AUTRES_ESSAIS = [("autrecoc", "Autre pilule combinée (Minestrin®, Lolo®, Diane-35®…)", "pilule combinée"),
                 ("autreanneau", "Anneau annuel (Ringza®)", "anneau"),
                 ("autre", "Autre méthode", "autre")]
# Effet indésirable d'une méthode déjà essayée -> ligne du tableau appliquée comme si elle était cochée (None : méthode seulement);
# conseil affiché si la méthode essayée est dans « si » (« combine » : pilule combinée, timbre ou anneau).
EFFETS = [
    ("saignements", "saignements irréguliers ou prolongés", "irreg",
     "Saignements intercurrents sous une pilule à 20 µg d'éthinylestradiol : ils sont moins fréquents avec 30 µg (Gallo 2013).",
     ["lng20", "drsp20"]),
    ("poids", "gain de poids", "poids", "", []),
    ("acne", "acné", "acne", "", []),
    ("nausees", "nausées ou tension mammaire", None,
     "Nausées ou tension mammaire sous une méthode combinée : une pilule à 20 µg d'éthinylestradiol peut être mieux tolérée.",
     "combine"),
    ("cephalees", "céphalées", None,
     "Céphalées sous une méthode combinée : rechercher une migraine avec aura, qui contre-indique les œstrogènes.", "combine"),
    ("humeur", "changements d'humeur ou baisse de la libido", None, "", []),
    ("douleur", "douleurs ou crampes après l'insertion d'un DIU", None, "", []),
    ("expulsion", "expulsion du DIU", None, "", []),
    ("autre", "autre effet indésirable", None, "", []),
]
# Rappels affichés au-dessus du classement (sans ligne : toujours; sinon si la ligne est cochée).
RAPPELS = [
    ("", "Aucune de ces méthodes ne protège des ITS : le condom reste recommandé avec un nouveau partenaire ou plusieurs partenaires."),
    ("", "Avant de commencer : grossesse raisonnablement exclue (le démarrage rapide, le jour même, est possible avec une méthode "
         "d'appoint selon la méthode; voir chaque fiche), saignement vaginal inexpliqué évalué, et pression artérielle mesurée avant une "
         "méthode combinée (INSPQ 2024)."),
    ("efficacite", "Médicament tératogène : préférer une méthode de longue durée (DIU, implant), ou associer deux méthodes."),
    ("pp", "Post-partum : implant et pilules à progestatif seul utilisables immédiatement; DIU tout de suite après la délivrance ou à "
           "partir de 4 semaines; contraceptifs combinés pas avant 21 jours (6 semaines si allaitement ou autre facteur de risque de TEV)."),
    ("inducteur", "Inducteur enzymatique : DIU ou injection à préférer; avec une pilule, le timbre, l'anneau ou l'implant, associer le "
                  "condom."),
    ("tirzepatide", "Avec une pilule : ajouter une méthode barrière après le début et après chaque hausse de dose, pendant 4 semaines "
                    "(tirzépatide) ou 30 jours (orforglipron), ou choisir une méthode non orale (monographies de Mounjaro et de Foundayo)."),
    ("tabac", "Tabac : proposer l'abandon; le risque cardiovasculaire des œstrogènes augmente avec l'âge et la consommation."),
]

# Libellés du formulaire, quand celui du tableau ne suffit pas.
LIBELLES = {"inducteur": "prend un inducteur enzymatique (carbamazépine, phénytoïne, oxcarbazépine, topiramate, rifampicine, "
                         "millepertuis…)"}
PRECISIONS = {
    "ramq": "le DIU au cuivre n'est pas remboursé; toutes les méthodes hormonales du tableau sont inscrites",
    "pp": "cotes des 21 premiers jours, sauf précision",
    "tabac": "cotes de 35 ans ou plus et 15 cigarettes ou plus par jour, sauf précision",
    "hta": "cotes d'une HTA ≥ 160/100 mm Hg, sauf précision",
    "cv": "cotes d'une cardiopathie ischémique ou d'un AVC, sauf précision",
    "migraine": "cotes de la migraine avec aura, sauf précision",
    "sein": "cotes d'un cancer actuel, sauf précision",
    "inducteur": "cotes d'un anticonvulsivant inducteur ou de la rifampicine, sauf précision",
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
        courant, parfait, rang = data.EFFICACITE[i]
        out.append({
            "id": i, "dci": col["dci"], "marque": col["marque"], "bloc": col["bloc"], "blocNom": data.BLOCS[col["bloc"]],
            "ramq": i not in data.NON_INSCRITS, "renvois": [x for x in (col["fn_dci"], col["fn_marque"]) if x],
            "efficacite": {"courant": courant, "parfait": parfait, "rang": rang}, "tev": TEV[i], "continu": MONOPHASIQUE[i],
            "page": pages_fiches.get(i),
            "fiche": {k: f[k] + data.FICHES_OUTIL.get(i, {}).get(k, "") for k in ("classe", "formes", "indications", "efficacite", "duree", "debut", "oubli", "saignements",
                                         "retour", "ci", "surveillance", "arret", "ramq", "place")},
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
    nc = len(data.COC)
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
<title>Choisir une contraception — Aide à la décision | Guide Morand</title>
<meta name="description" content="Outil d'aide à la décision : cochez les préférences et les antécédents de la patiente, et obtenez les 5 méthodes contraceptives les mieux adaptées selon les critères d'admissibilité médicale et les monographies canadiennes, puis la pilule combinée précise et son schéma, avec le statut RAMQ.">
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
<a class="saut" href="#profil">Aller aux caractéristiques de la patiente</a>
<header class="tete">
<a class="marque" href="/">Morand</a>
<nav class="onglets" aria-label="Outils Morand">{nav}</nav>
</header>
<div class="intro">
<p class="fil"><a href="/guides/aide-decision/">Guide Morand · Aide à la décision</a></p>
<h1>Choisir une <em>contraception</em></h1>
<div class="chapeau"><span>Cochez les préférences et les antécédents de la patiente : le classement se refait à chaque case.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Selon les critères d'admissibilité médicale et les monographies canadiennes (tableau 2026, méthode du tableau d'Eric Teboul M.D.). Puis, s'il y a lieu, la pilule combinée précise et son schéma. Statut RAMQ indiqué pour chaque méthode.</p><p>Aucune case n'est obligatoire : sans case cochée, les méthodes sont classées selon leur efficacité. {n} caractéristiques en {ng} sections, et les méthodes déjà essayées au besoin.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · décembre 2026 · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="/contraception/">Tableau 2026</a><a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-col">
<h2 id="titre-profil">La patiente</h2>
<button type="reset" class="effacer">Tout décocher</button>
</div>
{formulaire()}
<fieldset class="grp essais" id="essais"><legend><span class="no">{ROMAINS[ng]}.</span><span class="t">Méthodes déjà essayées</span><span class="nb">facultatif</span></legend>
<p class="aide">Méthode, expérience et effets indésirables de chaque essai : le classement en tient compte.</p>
<div id="liste-essais"></div>
<button type="button" id="ajouter-essai" class="ajouter">+ Ajouter une méthode essayée</button>
</fieldset>
</form>
<section id="resultats" class="resultats" aria-labelledby="titre-res">
<div class="tete-col">
<h2 id="titre-res">Le classement</h2>
<span class="sur">Top 5</span>
<a class="modifier" href="#profil">Modifier</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Chargement du classement…</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="/contraception/">tableau 2026</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le classement ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>Le choix revient à la patiente : partir de ce qui compte pour elle (efficacité, règles, hormones, fréquence, retour de la
fertilité). Les méthodes de longue durée (DIU, implant) sont les plus efficaces et conviennent aussi aux adolescentes et aux nullipares.
La contraception d'urgence, les méthodes barrières et la stérilisation ne sont pas couvertes.</p>
<p>Chaque caractéristique cochée attribue des points selon la cote du tableau 2026, nuancée par une échelle fine : <b>OO</b> +2,
ou +3 pour un bénéfice recherché avec une indication canadienne (p. ex. DIU au lévonorgestrel 52 mg et règles abondantes); <b>O</b> +1;
case vide 0; <b>X</b> −2, ou −1 pour une catégorie 2 des critères d'admissibilité médicale (avantages généralement supérieurs aux
risques), ou −3 pour une catégorie 3 (risques généralement supérieurs aux avantages). Une cote <b>XX</b> (catégorie 4, ou
contre-indication de la monographie canadienne, parfois plus stricte que les critères) écarte la méthode; elle est alors listée avec la
raison. À pointage égal, la méthode qui a le moins de X passe devant, puis la plus efficace en usage courant (implant et DIU, puis
injection, puis pilules, timbre et anneau; Trussell 2011), puis celle qui a le plus de OO, puis celle qui est couverte par la RAMQ; les
ex æquo restants partagent le même rang (dans l'ordre des colonnes du tableau). Sans case cochée, le classement suit donc l'efficacité.
La jauge de chaque fiche compare son pointage à celui de la première.</p>
<p><b>Pilule combinée.</b> Les {nc} pilules combinées n'occupent qu'une place du top 5 : la mieux classée y représente le groupe, et la
section « Choisir la pilule combinée » les compare entre elles (progestatif, dose d'éthinylestradiol). À pointage égal, le
lévonorgestrel et le norgestimate passent devant (risque relatif de TEV le plus faible, de Bastos 2014). Le schéma prolongé ou continu
est conseillé si des règles moins fréquentes, une dysménorrhée, des règles abondantes, un syndrome prémenstruel ou une migraine sans aura
sont cochés; sinon, le schéma est au choix de la patiente.</p>
<p><b>Précisions et importance (facultatif).</b> Une fois cochées, certaines caractéristiques offrent une précision (délai depuis
l'accouchement; âge et consommation de tabac; HTA grave ou contrôlée; maladie cardiovasculaire ou facteurs de risque; migraine avec ou
sans aura; cancer du sein actuel ou ancien; inducteur puissant ou millepertuis); « non précisé » garde la cote du tableau, qui est celle
de la situation la plus à risque. Les options avancées rendent une caractéristique secondaire (points × ½), importante (× 1, par
défaut) ou essentielle (× 2); une cote XX écarte la méthode quelle que soit l'importance. Chaque raison d'une fiche se déplie : niveau
sur l'échelle fine, justification de la ligne du tableau et sources.</p>
<p><b>Méthodes déjà essayées (facultatif).</b> Une méthode mal tolérée est écartée; une bonne expérience lui donne +2. Des oublis ou
une grossesse sous la méthode appliquent la ligne « oublie souvent ses comprimés… ». Chaque effet indésirable rapporté applique la ligne
correspondante du tableau, comme si elle était cochée (saignements irréguliers → « tolère mal les saignements irréguliers… »; gain de
poids → « craint un gain de poids »; acné → « acné ou hirsutisme »).</p>
<p><b>RAMQ</b> : toutes les méthodes hormonales du tableau sont inscrites à la Liste des médicaments (au moins une version); le DIU au
cuivre, instrument médical, ne l'est pas. Cocher « préfère une méthode couverte par la RAMQ » lui donne −1.</p>
<p class="sources">Institut national de santé publique du Québec. Protocole de contraception du Québec — mise à jour 2024 · Nguyen AT,
Curtis KM, Tepper NK, et al. U.S. Medical Eligibility Criteria for Contraceptive Use, 2024. MMWR Recomm Rep 2024;73(4):1-126 ·
Black A, Guilbert E, Costescu D, et al. Canadian Contraception Consensus. J Obstet Gynaecol Can 2015-2017 · Trussell J.
Contraceptive failure in the United States. Contraception 2011;83(5):397-404 · Autres références : voir le tableau.</p>
</details>
<p class="liens"><a href="/contraception/">Tableau 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a> ·
<a href="/contraception-visite/">Visite : contraception</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies;
vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/contraception/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/moteur.js"></script>
<script src="/contraception/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    lg = lignes()
    assert all(c in {l["id"] for l in lg} for c in CONTINU)
    citations = enrichir(lg, data, {**refs.REFS, **{k: refs.TOUTES[k] for _, _, l in data.OUTIL_SEULEMENT for k in l["refs"]}}, comparateur.FIN, comparateur.QUESTIONS)
    donnees = {"pdf": PDF, "lignes": lg, "refs": citations, "molecules": molecules(pages_fiches), "renvois": dict(data.RENVOIS),
               "blocs": [[k, v] for k, v in data.BLOCS.items()], "continu": CONTINU,
               "rappels": [{"ligne": l, "texte": t} for l, t in RAPPELS],
               "essais": {"effets": [{"id": i, "libelle": l, "ligne": r, "conseil": c, "si": s} for i, l, r, c, s in EFFETS],
                          "autres": [{"id": i, "dci": d, "famille": f} for i, d, f in AUTRES_ESSAIS]}}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/contraception/choix.py à partir du tableau 2026 : ne pas modifier à la main. */\n")
        h.write("window.CON = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "méthodes, pages des fiches :", bool(pages_fiches))
