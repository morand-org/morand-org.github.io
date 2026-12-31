# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /douleur/choix/ : index.html (formulaire des caractéristiques) et donnees.js (cotes du
tableau, fiches posologiques avec statut RAMQ et co-analgésie, renvois, pages du guide PDF).
La logique (douleur/choix/choix.js) est écrite à la main; le style est celui de l'outil des antidépresseurs (choix.css)."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data, fiches, refs, comparateur
from comparateur_commun import enrichir

# Lignes et textes propres à l'outil (ligne directrice canadienne de 2025 sur les opioïdes).
for _avant, _ligne in data.OUTIL_SEULEMENT:
    _l = next(g["lignes"] for g in data.GROUPES if any(x["id"] == _avant for x in g["lignes"]))
    _l.insert([x["id"] for x in _l].index(_avant), _ligne)
# Mises en garde des monographies de 2026, propres à l'outil (absentes du tableau et du PDF).
ARRET_PREGA = "ne pas cesser brusquement : diminuer sur plusieurs semaines, voire des mois, selon les symptômes de sevrage (insomnie, nausées, céphalées, anxiété, sudation, diarrhée, idées suicidaires; convulsions possibles), à expliquer dès le début (monographie de Lyrica, 21 décembre 2026)"
AJOUTS_FICHES = {"gaba": {"ci": "; peut devenir enceinte : contraception efficace pendant le traitement (monographie de Mar-Gabapentin, novembre 2026)"}, "prega": {"ci": "; peut devenir enceinte : contraception efficace pendant le traitement (monographie de Lyrica, 21 décembre 2026)"}}
for _g in data.GROUPES:
    for _x in _g["lignes"]:
        if _x["id"] == "enceinte":
            _x["just"] += (" Mise à jour de 2026 : malformations majeures possibles au 1er trimestre avec la prégabaline et la gabapentine; à "
                           "éviter sauf si le bénéfice l'emporte clairement, contraception efficace pendant le traitement (monographie de Lyrica, 21 décembre 2026; monographie de Mar-Gabapentin, novembre 2026).")
        if _x["id"] in data.OUTIL_MODIFS:
            _c, _t = data.OUTIL_MODIFS[_x["id"]]
            _x["c"] = {**_x["c"], **_c}
            _x["just"] += " " + _t
            _x["refs"] = ["acr2026" if _x["id"] == "arthrose" else "opioides2025"] + _x["refs"]

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "douleur", "choix"))
OUT = os.environ.get("DOU_TMP") or os.path.join(tempfile.gettempdir(), "douleur-guide")
PDF = "/douleur/guide-douleur-2026.pdf"
e = lambda s: html.escape(s, quote=True)

# Nom court de chaque type de douleur (lignes TYPES), pour les messages de l'outil.
NOMS_TYPES = {"aigue_msk": "blessure musculosquelettique aiguë", "lomb_aigue": "lombalgie aiguë", "dentaire": "douleur dentaire",
              "postop": "douleur postopératoire", "arthrose": "arthrose", "lomb_chron": "lombalgie chronique",
              "radic": "radiculopathie (sciatique)", "neuro": "douleur neuropathique", "nt": "névralgie du trijumeau",
              "fibro": "fibromyalgie"}
assert list(NOMS_TYPES) == data.TYPES

# Sections : principal = non-opioïdes et co-analgésiques (top 5); opi = opioïdes, à part.
SECTION = {"non": "principal", "adj": "principal", "opi": "opi"}
FAMILLES = {"acet": "acétaminophène", "ibu": "AINS", "napro": "AINS", "cele": "AINS", "diclot": "AINS topique",
            "dulox": "IRSN", "venla": "IRSN", "ami": "tricyclique", "nortri": "tricyclique", "gaba": "gabapentinoïde",
            "prega": "gabapentinoïde", "carba": "anticonvulsivant", "cyclo": "relaxant musculaire",
            **{o: "opioïde" for o in data.OPIOIDES}}
# Traitement en cours (ligne de co-analgésie cochée) : molécules retirées du classement, avec un message.
EN_COURS = {"co_acet": dict(ids=["acet"], message="Acétaminophène déjà en cours : le poursuivre à dose optimale, à heures fixes (au plus "
                                                    "4 g/j toutes sources confondues, renvoi a), et lui ajouter un agent ci-dessous.")}
# Réponse partielle lors d'un essai antérieur -> ligne de co-analgésie appliquée (ajouter plutôt que remplacer).
PARTIELLE = {"acétaminophène": "co_acet", "AINS": "co_ains", "opioïde": "co_opioide", "gabapentinoïde": "co_neuro", "IRSN": "co_neuro",
             "tricyclique": "co_neuro"}
# Médicaments hors tableau qu'on peut inscrire comme essai antérieur.
AUTRES_ESSAIS = [("autreains", "Autre AINS oral (diclofénac, méloxicam, kétorolac…)", "AINS"),
                 ("relaxant", "Méthocarbamol ou autre relaxant musculaire", "relaxant musculaire"),
                 ("topique", "Lidocaïne ou capsaïcine topique", "topique"),
                 ("autreopi", "Fentanyl, méthadone ou autre opioïde", "opioïde"),
                 ("autre", "Autre analgésique", "autre")]
# Effet indésirable d'un essai antérieur -> ligne du tableau appliquée comme si elle était cochée (None : molécule seulement).
EFFETS = [
    ("digestif", "dyspepsie, ulcère ou saignement digestif", "gi"),
    ("ta", "hausse de la pression artérielle ou œdème", "hta"),
    ("somnolence", "somnolence, étourdissements ou chute", "vigilance"),
    ("respiratoire", "dépression respiratoire", "resp"),
    ("mesusage", "mésusage, dépendance ou surdose", "tus"),
    ("serotonine", "syndrome sérotoninergique", "serot"),
    ("qt", "allongement du QT", "qt"),
    ("constipation", "constipation ou nausées importantes", None),
    ("cutane", "réaction cutanée grave", None),
    ("autre", "autre effet indésirable", None),
]

# Libellés du formulaire, quand celui du tableau ne suffit pas.
LIBELLES = {"rein": "insuffisance rénale (DFGe < 60 ml/min)"}
PRECISIONS = {
    "ramq": "favorise les molécules couvertes",
    "rein": "cotes de l'atteinte grave, sauf si 30 à 59 est précisé",
    "co_acet": "l'acétaminophène sort du classement",
    "co_ains": "écarte un 2e AINS",
    "co_opioide": "favorise l'épargne d'opioïdes",
    "co_neuro": "favorise une association",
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
    ramq = next(l for g in data.GROUPES for l in g["lignes"] if l["id"] == "ramq")["c"]
    out = []
    for col in data.COLS:
        i = col["id"]; f = {**fiches.FICHES[i], **data.FICHES_OUTIL.get(i, {}), **({"arret": ARRET_PREGA} if i == "prega" else {})}
        out.append({
            "id": i, "dci": col["dci"], "marque": col["marque"], "bloc": col["bloc"], "blocNom": data.BLOCS[col["bloc"]],
            "section": SECTION[col["bloc"]], "famille": FAMILLES[i], "ramq": cellule(ramq[i])[0] == "O",
            "renvois": [x for x in (col["fn_dci"], col["fn_marque"]) if x] + (["i"] if col["bloc"] == "opi" else []),
            "page": pages_fiches.get(i),
            "fiche": {k: f[k] + AJOUTS_FICHES.get(i, {}).get(k, "") for k in ("classe", "formes", "indications", "depart", "titration", "habituelle", "max", "ages", "ih", "ir",
                                         "prise", "ci", "surveillance", "arret", "ramq", "coanalgesie")},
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
<title>Traiter la douleur — Aide à la décision | Guide Morand</title>
<meta name="description" content="Outil d'aide à la décision : cochez le type de douleur, aiguë ou chronique, le traitement en cours et les caractéristiques du patient adulte, et obtenez les 5 non-opioïdes ou co-analgésiques les mieux adaptés, la co-analgésie, les opioïdes à part et le statut RAMQ, avec la posologie et les mises en garde.">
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
<h1>Traiter la <em>douleur</em></h1>
<div class="chapeau"><span>Adulte, douleur non cancéreuse. Cochez le type de douleur, puis ce qui décrit le patient.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Douleur aiguë ou chronique. Seules les molécules favorables à chaque type coché (sections I et II) entrent dans le top 5; la section III, le traitement déjà en cours, propose les associations utiles (co-analgésie). Le classement se refait à chaque case, selon les cotes du tableau 2026, qui reprend la méthode du tableau d'Eric Teboul M.D. Statut RAMQ indiqué pour chaque molécule. {n} caractéristiques en {ng} sections, et les essais antérieurs au besoin.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · décembre 2026 · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="/douleur/">Tableau 2026</a><a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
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
<div id="sortie"><p class="vide">Cochez le type de douleur du patient (section I ou II) pour obtenir le classement.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="/douleur/">tableau 2026</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le classement ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>Le traitement non pharmacologique (maintien des activités, exercice, physiothérapie, approches psychologiques) est au cœur du
traitement de l'arthrose, de la lombalgie et de la fibromyalgie. Le classement reflète le profil du patient (type de douleur,
comorbidités, interactions, couverture); les réponses antérieures, les préférences du patient et le jugement clinique priment.</p>
<p>Chaque caractéristique cochée attribue des points selon la cote du tableau 2026, nuancée par une échelle fine : <b>OO</b> +2,
ou +3 pour un avantage majeur (1re intention qui traite aussi la comorbidité, avec une indication canadienne); <b>O</b> +1; case vide
0; <b>X</b> −2, ou −1 pour une simple prudence ou un ajustement de dose, ou −3 pour un désavantage majeur sans contre-indication.
Une cote <b>XX</b> (contre-indiqué selon la monographie canadienne, recommandation forte contre ou risque grave) écarte la
molécule; elle est alors listée avec la raison. Pour un type de douleur, OO correspond à la 1re intention et O à la 2e intention selon la
ligne directrice de référence (voir le guide). Le top 5 compare les non-opioïdes et les co-analgésiques cotés O ou OO pour <b>chacun</b>
des types de douleur cochés; si aucun ne l'est, ceux qui sont favorables à au moins un type. À pointage égal, la molécule qui a le moins
de X passe devant, puis celle qui a le plus de OO, puis celle qui est inscrite à la Liste de la RAMQ; les ex æquo restants partagent le
même rang (dans l'ordre des colonnes du tableau). La jauge de chaque fiche compare son pointage à celui de la première.</p>
<p><b>Précisions et importance (facultatif).</b> Une fois cochées, certaines caractéristiques offrent une précision (ex. DFGe inférieur à 30 ou de 30 à 59 ml/min; trouble lié aux substances actif ou en rémission; quel anticoagulant; glaucome maîtrisé ou non); « non précisé » garde la cote du tableau. Les options avancées rendent une caractéristique secondaire (points × ½), importante (× 1, par défaut) ou essentielle (× 2); une cote XX écarte la molécule quelle que soit l'importance. Chaque raison d'une fiche se déplie : niveau sur l'échelle fine, justification de la ligne du tableau et sources. Les valeurs fines et les précisions figurent dans le fichier des données transmis pour vérification.</p>
<p><b>Co-analgésie.</b> Pour chaque type de douleur coché, l'outil rappelle les associations utiles. La section III décrit le traitement
déjà en cours : « déjà sous acétaminophène » retire l'acétaminophène du classement (à poursuivre); « déjà sous AINS oral » écarte un 2e
AINS, y compris topique; « déjà sous opioïde » favorise les non-opioïdes et défavorise les gabapentinoïdes et les sédatifs.
<b>Opioïdes</b> : affichés à part, après les non-opioïdes, classés selon les mêmes points; ils ne s'envisagent qu'après optimisation des
non-opioïdes, à la plus faible dose et pour la durée la plus courte (renvoi i). <b>RAMQ</b> : chaque fiche précise la couverture; cocher
« coût couvert par la RAMQ » donne +1 aux molécules inscrites et −2 aux autres.</p>
<p><b>Essais antérieurs (facultatif).</b> Une molécule inefficace à dose et durée adéquates ou mal tolérée est écartée; une bonne réponse
antérieure lui donne +2. Un essai trop court ou à dose insuffisante ne compte pas comme un échec : optimiser avant de conclure. Une réponse
partielle applique la ligne de co-analgésie correspondante (ajouter plutôt que remplacer : acétaminophène, AINS, opioïde, agent de la
douleur neuropathique). Chaque effet indésirable rapporté applique la ligne correspondante du tableau, comme si elle était cochée (ex.
saignement digestif → « antécédent d'ulcère peptique ou de saignement digestif »; somnolence → « doit rester vigilant »).</p>
<p class="sources">Centre national de la douleur, Université McMaster. <a href="https://npc.healthsci.mcmaster.ca/wp-content/uploads/2024/06/2025-Opioid-Prescribing-Guideline-Digital.pdf">Lignes directrices canadiennes de 2025 visant l'ordonnance des opioïdes</a> · Soliman N, Moisset X, Ferraro MC, et al. Pharmacotherapy and non-invasive neuromodulation for neuropathic pain:
a systematic review and meta-analysis. Lancet Neurol 2025;24(5):413-428 · Qaseem A, McLean RM, O'Gurek D, et al. Nonpharmacologic and
pharmacologic management of acute pain from non-low back, musculoskeletal injuries in adults. Ann Intern Med 2020;173(9):739-748 ·
Qaseem A, Wilt TJ, McLean RM, Forciea MA. Noninvasive treatments for acute, subacute, and chronic low back pain. Ann Intern Med
2017;166(7):514-530 · Autres références : voir le tableau.</p>
</details>
<p class="liens"><a href="/douleur/">Tableau 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a> ·
<a href="/douleur-visite/">Visite : douleur</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies;
vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/douleur/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/moteur.js"></script>
<script src="/douleur/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    lg = lignes()
    citations = enrichir(lg, data, refs.TOUTES, comparateur.FIN, comparateur.QUESTIONS)
    donnees = {"pdf": PDF, "lignes": lg, "refs": citations, "molecules": molecules(pages_fiches), "renvois": {**dict(data.RENVOIS), **data.RENVOIS_OUTIL}, "chroniques": data.TYPES_CHRONIQUES,
               "types": [{"id": t, "nom": NOMS_TYPES[t]} for t in data.TYPES],
               "coanalgesie": {t: txt for t, (txt, _) in data.CO_ANALGESIE.items()},
               "enCours": EN_COURS, "partielle": PARTIELLE,
               "essais": {"effets": [{"id": i, "libelle": l, "ligne": r} for i, l, r in EFFETS],
                          "autres": [{"id": i, "dci": d, "famille": f} for i, d, f in AUTRES_ESSAIS]}}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/douleur/choix.py à partir du tableau 2026 : ne pas modifier à la main. */\n")
        h.write("window.DOU = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "molécules, pages des fiches :", bool(pages_fiches))
