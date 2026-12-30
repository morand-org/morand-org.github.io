# -*- coding: utf-8 -*-
"""Génère l'outil d'aide à la décision /antidepresseurs/choix/ : index.html (formulaire des 46 caractéristiques)
et donnees.js (cotes du tableau 2026, fiches posologiques, renvois, pages du guide PDF).
La logique (choix.js) et le style (choix.css) sont écrits à la main dans antidepresseurs/choix/."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(1, os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")))
import data, fiches, refs, comparateur
from comparateur_commun import enrichir

for _apres, _ligne in data.OUTIL_SEULEMENT:
    _l = next(g["lignes"] for g in data.GROUPES if any(x["id"] == _apres for x in g["lignes"]))
    _l.insert([x["id"] for x in _l].index(_apres) + 1, _ligne)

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
# Familles, pour les essais antérieurs (2 échecs dans une famille de 2 molécules ou plus : les autres perdent 1 point).
FAMILLES = {"fluox": "ISRS", "fluvox": "ISRS", "parox": "ISRS", "sert": "ISRS", "cit": "ISRS", "escit": "ISRS",
            "venla": "IRSN", "dulox": "IRSN", "desv": "IRSN", "levo": "IRSN", "bup": "bupropion", "mirt": "mirtazapine",
            "vort": "multimodaux", "vila": "multimodaux", "quet": "antipsychotiques", "arip": "antipsychotiques", "brex": "antipsychotiques",
            "esk": "eskétamine", "zur": "zuranolone"}
# Antidépresseurs hors tableau qu'on peut inscrire comme essai antérieur (ils comptent dans le nombre d'échecs).
AUTRES_ESSAIS = [("tricyclique", "Antidépresseur tricyclique", "tricycliques"), ("imao", "IMAO ou moclobémide", "IMAO"),
                 ("trazodone", "Trazodone", "trazodone"), ("autre", "Autre antidépresseur", "autres")]
# Familles qui ne comptent pas comme un essai d'antidépresseur (agents d'appoint, eskétamine, zuranolone).
NON_ANTIDEPRESSEURS = ["antipsychotiques", "eskétamine", "zuranolone"]
# Effet indésirable d'un essai antérieur -> ligne du tableau appliquée comme si elle était cochée (None : alerte ou molécule seulement).
EFFETS = [
    ("sexuel", "dysfonction sexuelle", "sexuel"),
    ("poids", "gain de poids", "poids"),
    ("digestif", "nausées ou troubles digestifs", "nausees"),
    ("activation", "insomnie, agitation ou anxiété accrue", "sedatif"),
    ("somnolence", "somnolence ou fatigue", "asthenie"),
    ("arret", "symptômes d'arrêt marqués", "oubli"),
    ("ta", "hausse de la pression artérielle", "hta"),
    ("qt", "allongement du QT", "qt"),
    ("saignement", "saignements", "saignement"),
    ("hyponatremie", "hyponatrémie", "hyponatremie"),
    ("virage", "virage hypomaniaque ou maniaque", None),
    ("autre", "autre effet indésirable", None),
]
# Ligne propre aux essais : hyponatrémie (Gheysens 2024 : IRSN 7,4 %, ISRS 5,6 %, mirtazapine 1,0 %; la mirtazapine,
# alternative de choix; données insuffisantes pour le bupropion). Vortioxétine et vilazodone : mise en garde des monographies.
HYPONATREMIE = {"id": "hyponatremie", "groupe": "Essais antérieurs", "libelle": "hyponatrémie lors d'un essai antérieur", "renvoi": "",
                "c": {**{m: {"cote": "X", "renvois": []} for m in ("fluox", "fluvox", "parox", "sert", "cit", "escit", "venla", "dulox", "desv", "levo",
                                                                    "vort", "vila")}, "mirt": {"cote": "O", "renvois": []}}}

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
            "famille": FAMILLES[i],
            "renvois": [x for x in (col["fn_dci"], col["fn_marque"]) if x],
            "ramq": cellule(ramq.get(i, ""))[0],
            "page": pages_fiches.get(i),
            "fiche": {k: f[k] + data.FICHES_OUTIL.get(i, {}).get(k, "") for k in ("classe", "formes", "indications", "depart", "titration", "habituelle", "max", "ages", "ih", "ir",
                                         "prise", "ci", "surveillance", "arret")},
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
<title>Choisir un antidépresseur — Aide à la décision | Guide Morand</title>
<meta name="description" content="Outil d'aide à la décision : cochez les caractéristiques du patient et obtenez les 5 antidépresseurs les mieux adaptés selon le tableau 2026, avec les raisons, la posologie et les mises en garde de chacun.">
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
<h1>Choisir un <em>antidépresseur</em></h1>
<div class="chapeau"><span>Cochez ce qui décrit le patient : le classement se refait à chaque case.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Selon les cotes du tableau 2026 adapté du tableau d'Eric Teboul M.D. {n} caractéristiques en 7 sections, et les essais antérieurs au besoin.</p><p>Anxiété sans dépression : <a href="/anxiete/choix/">traiter un trouble anxieux</a>.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · décembre 2026 · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="/antidepresseurs/">Tableau 2026</a><a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a></p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-col">
<h2 id="titre-profil">Le patient</h2>
<button type="reset" class="effacer">Tout décocher</button>
</div>
{formulaire()}
<fieldset class="grp essais" id="essais"><legend><span class="no">VIII.</span><span class="t">Essais antérieurs</span><span class="nb">facultatif</span></legend>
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
<div id="sortie"><p class="vide">Cochez au moins une caractéristique du patient ou décrivez un essai antérieur pour obtenir le classement.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="/antidepresseurs/">tableau 2026</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le classement ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>L'efficacité moyenne des antidépresseurs de 1re intention est comparable : le classement reflète seulement le profil du patient
(effets indésirables, comorbidités, interactions, préférences, coût). Les réponses antérieures du patient ou de sa famille à un
antidépresseur, ses préférences et le jugement clinique priment.</p>
<p>Chaque caractéristique cochée attribue des points selon la cote du tableau 2026, nuancée par une échelle fine : <b>OO</b> +2,
ou +3 pour un avantage majeur (1re intention qui traite aussi la comorbidité, avec une indication canadienne); <b>O</b> +1; case vide
0; <b>X</b> −2, ou −1 pour une simple prudence ou un ajustement de dose, ou −3 pour un désavantage majeur sans contre-indication.
Une cote <b>XX</b> (contre-indiqué selon la monographie canadienne, recommandation forte contre ou risque grave) écarte la molécule; elle est alors
listée avec la raison. À pointage égal, la molécule qui a le moins de X passe devant, puis celle qui a le plus de OO; les ex æquo
restants partagent le même rang (dans l'ordre des colonnes du tableau). La jauge de chaque fiche compare son pointage à celui de la
première. Le top 5 compare les 14 antidépresseurs de 1re intention (CANMAT 2023). La quétiapine XR,
l'aripiprazole, le brexpiprazole et l'eskétamine ne sont proposés que si une réponse partielle, une dépression résistante ou un épisode
grave est coché; la zuranolone, que si la dépression du post-partum est cochée.</p>
<p><b>Précisions et importance (facultatif).</b> Une fois cochées, certaines caractéristiques offrent une précision (ex. quel substrat du CYP2D6 : le tamoxifène écarte la paroxétine, la fluoxétine et le bupropion; quel anticoagulant ou antiplaquettaire; QT long connu ou médicament qui l'allonge); « non précisé » garde la cote du tableau. Les options avancées rendent une caractéristique secondaire (points × ½), importante (× 1, par défaut) ou essentielle (× 2); une cote XX écarte la molécule quelle que soit l'importance. Chaque raison d'une fiche se déplie : niveau sur l'échelle fine, justification de la ligne du tableau et sources. Les valeurs fines et les précisions figurent dans le fichier des données transmis pour vérification.</p>
<p><b>Essais antérieurs (facultatif).</b> Une molécule inefficace à dose et durée adéquates (dose efficace pendant au moins 4 à 6 semaines)
ou mal tolérée est écartée; une bonne réponse antérieure lui donne +2 (la réponse antérieure guide le choix, CANMAT 2023). Un essai trop
court ou à dose insuffisante ne compte pas comme un échec : optimiser avant de conclure. Chaque effet indésirable rapporté applique la ligne
correspondante du tableau, comme si elle était cochée (ex. dysfonction sexuelle → « ne tolérerait pas des troubles sexuels »);
l'hyponatrémie défavorise les ISRS, les IRSN, la vortioxétine et la vilazodone et favorise la mirtazapine (méta-analyse de Gheysens 2024 : IRSN 7,4 %, ISRS 5,6 %, mirtazapine 1,0 %). Un échec
(absence de réponse ou réponse partielle) affiche les options d'appoint : après une réponse partielle, la potentialisation est préférée;
après une absence de réponse, changer d'antidépresseur est aussi raisonnable (CANMAT 2023). Deux échecs ou plus : dépression difficile
à traiter, l'eskétamine s'ajoute. Après 2 échecs dans la même classe d'antidépresseurs (ISRS, IRSN ou multimodaux), les autres molécules de cette classe perdent 1 point (avis
d'experts : petit avantage au changement de classe après l'échec d'un ISRS dans une méta-analyse, Papakostas 2008; pas de différence
nette dans STAR*D, Rush 2006). Un virage hypomaniaque ou maniaque sous antidépresseur fait évoquer un trouble bipolaire (CANMAT et
ISBD 2018).</p>
<p class="sources">Papakostas GI, Fava M, Thase ME. Treatment of SSRI-resistant depression: a meta-analysis comparing within- versus
across-class switches. Biol Psychiatry 2008;63(7):699-704 · Rush AJ, Trivedi MH, Wisniewski SR, et al. Bupropion-SR, sertraline, or
venlafaxine-XR after failure of SSRIs for depression. N Engl J Med 2006;354(12):1231-1242 · Yatham LN, Kennedy SH, Parikh SV, et al.
Canadian Network for Mood and Anxiety Treatments (CANMAT) and International Society for Bipolar Disorders (ISBD) 2018 guidelines for the
management of patients with bipolar disorder. Bipolar Disord 2018;20(2):97-170 · Gheysens T, Van Den Eede F, De Picker L. The risk of antidepressant-induced hyponatremia: a meta-analysis of antidepressant
classes and compounds. Eur Psychiatry 2024;67(1):e20 ·
CANMAT 2023 et les autres références : voir le tableau.</p>
</details>
<p class="liens"><a href="/antidepresseurs/">Tableau 2026 et références</a> · <a href="{PDF}" type="application/pdf">Guide détaillé (PDF)</a> ·
<a href="/anxiete/choix/">Traiter un trouble anxieux (sans dépression)</a> · <a href="/humeur/">Visite : anxiété et dépression</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies;
vérifier la Liste des médicaments de la RAMQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/antidepresseurs/choix/donnees.js"></script>
<script src="/antidepresseurs/choix/moteur.js"></script>
<script src="/antidepresseurs/choix/choix.js"></script>
</body>
</html>
"""


if __name__ == "__main__":
    f = os.path.join(OUT, "pages.json")
    pages_fiches = (json.load(open(f)).get("fiches", {}) if os.path.exists(f) else {})
    lg = lignes()
    citations = enrichir(lg, data, refs.REFS, comparateur.FIN, comparateur.QUESTIONS)
    donnees = {"pdf": PDF, "lignes": lg, "refs": citations, "molecules": molecules(pages_fiches), "renvois": dict(data.RENVOIS),
               "essais": {"effets": [{"id": i, "libelle": l, "ligne": r} for i, l, r in EFFETS], "lignes": [HYPONATREMIE],
                          "autres": [{"id": i, "dci": d, "famille": f} for i, d, f in AUTRES_ESSAIS], "nonAntidepresseurs": NON_ANTIDEPRESSEURS}}
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as h:
        h.write(page())
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as h:
        h.write("/* Généré par outils/antidepresseurs/choix.py à partir du tableau 2026 : ne pas modifier à la main. */\n")
        h.write("window.AD = " + json.dumps(donnees, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("choix :", len(donnees["lignes"]), "lignes,", len(donnees["molecules"]), "molécules, pages des fiches :", bool(pages_fiches))
