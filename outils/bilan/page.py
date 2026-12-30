# -*- coding: utf-8 -*-
"""Génère l'outil /bilan/ : index.html (formulaire du profil) et donnees.js (règles, sources, libellés de la note).
La logique (bilan/bilan.js) et le style propre (bilan/bilan.css) sont écrits à la main; le style de base est celui des outils
d'aide à la décision (/antidepresseurs/choix/choix.css)."""
import html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "bilan"))
PDF = "/bilan/guide-bilan-2026.pdf"
e = lambda s: html.escape(s, quote=True)


def case(cid, lib, memo, opts):
    attrs = ' data-sexe="%s"' % opts["sexe"] if opts.get("sexe") else ""
    info = ""
    if memo:
        info = (' <button type="button" class="info-i" aria-expanded="false" aria-label="Information : %s">i</button>'
                '<span class="prec" hidden>%s</span>' % (e(memo), e(memo)))
    h = ['<label class="crit"%s><span class="lib">%s%s</span><input type="checkbox" name="c" value="%s" role="switch"></label>'
         % (attrs, e(lib), info, cid)]
    d = opts.get("detail")
    if d:
        h.append('<div class="detail-crit" data-pour="%s"%s hidden><fieldset><legend>%s</legend>' % (cid, attrs, e(d["legende"])))
        if "case" in d:
            v, t = d["case"]
            h.append('<label class="opt"><input type="checkbox" name="%s" value="%s"><span>%s</span></label>' % (d["nom"], v, e(t)))
        for v, t in d.get("options", []):
            h.append('<label class="opt"><input type="radio" name="%s" value="%s"><span>%s</span></label>' % (d["nom"], v, e(t)))
        h.append("</fieldset>")
        n = d.get("nombre")
        if n:
            h.append('<label class="nombre" data-si="%s" hidden><span>%s</span><input type="number" name="%s" min="1" max="110" '
                     'inputmode="numeric" placeholder="ans"></label>' % (n["si"], e(n["libelle"]), n["nom"]))
        h.append("</div>")
    return "\n".join(h)


def formulaire():
    h = ['<fieldset class="grp" id="grp-base"><legend><span class="no">I.</span><span class="t">Âge et sexe</span>'
         '<span class="nb" aria-hidden="true"></span></legend>',
         '<div class="base">',
         '<label class="champ-age"><span>Âge</span><input type="number" id="age" name="age" min="18" max="110" inputmode="numeric" '
         'placeholder="ans" autocomplete="off"></label>',
         '<div class="sexe" role="radiogroup" aria-label="Sexe">'
         '<label class="opt"><input type="radio" name="sexe" value="F"><span>Femme</span></label>'
         '<label class="opt"><input type="radio" name="sexe" value="H"><span>Homme</span></label></div>',
         '</div>',
         '<div class="aide-sexe">Sexe assigné à la naissance. '
         '<details class="info"><summary aria-label="Personne trans ou non binaire">i</summary><div><span>Personne trans ou non binaire : retenir les organes présents (seins, col, prostate) pour les dépistages.</span></div></details></div>',
         '</fieldset>']
    for no, titre, items in data.PROFIL:
        h.append('<fieldset class="grp"><legend><span class="no">%s.</span><span class="t">%s</span>'
                 '<span class="nb" aria-hidden="true"></span></legend>' % (no, e(titre)))
        h += [case(*c) for c in items]
        h.append("</fieldset>")
    return "\n".join(h)


def nb_cases():
    return sum(len(items) for _, _, items in data.PROFIL)


PAGE = """<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<title>Bilan périodique de l'adulte — Aide à la décision | Guide Morand</title>
<meta name="description" content="Bilan périodique de l'adulte au Québec : entrez l'âge, le sexe, les antécédents familiaux et les maladies chroniques, et obtenez les dépistages, les vaccins du PIQ et le suivi à faire, à prévoir ou à éviter, avec la source de chaque recommandation et une note à copier au dossier.">
<meta name="theme-color" content="#fdfcf8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="preload" href="/morand/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/antidepresseurs/choix/choix.css">
<link rel="stylesheet" href="/bilan/bilan.css">
<script src="/morand/info.js" defer></script>
</head>
<body>
<a class="saut" href="#profil">Aller au profil du patient</a>
<header class="tete">
<a class="marque" href="/">Morand</a>
<nav class="onglets" aria-label="Outils Morand"><a href="/wealth/">Wealth</a><a href="/guides/" aria-current="page">Guide</a><a href="/map/">Map</a><a href="/crds/">CRDS</a><a href="/codes/">Codes</a><a href="/locomoteur/">MSK</a></nav>
</header>
<div class="intro">
<p class="fil"><a href="/guides/aide-decision/">Guide Morand · Aide à la décision</a></p>
<h1>Le <em>bilan périodique</em> de l'adulte</h1>
<div class="chapeau"><span>Entrez l'âge et le sexe, puis cochez ce qui s'applique : dépistages, vaccins et suivi.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>L'outil liste les dépistages, les vaccins du PIQ et le suivi à faire aujourd'hui, à prévoir et à éviter, avec la source de chaque ligne, d'après les fiches du Guide des bonnes pratiques en prévention clinique du MSSS, le PIQ et les lignes directrices canadiennes.</p><p>L'âge et le sexe suffisent pour un premier bilan; cochez ensuite les antécédents familiaux, les habitudes et les maladies chroniques ({nb} caractéristiques en 4 sections). Certaines demandent une précision, qui change le test ou l'âge de début.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · {maj} · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="{pdf}" type="application/pdf">Guide détaillé (PDF)</a><a href="{gbppc}" rel="noopener">Fiches du MSSS (GBPPC)</a></p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-col">
<h2 id="titre-profil">Le patient</h2>
<button type="reset" class="effacer">Tout effacer</button>
</div>
{form}
</form>
<section id="resultats" class="resultats" aria-labelledby="titre-res">
<div class="tete-col">
<h2 id="titre-res">Le bilan</h2>
<span class="sur" id="sur"></span>
<a class="modifier" href="#profil">Modifier</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Entrez l'âge et le sexe du patient pour obtenir le bilan.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="{pdf}">guide détaillé (PDF)</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir le bilan ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>Le bilan reflète le profil entré; la date des derniers tests, les préférences de la personne et le jugement clinique priment.</p>
<p><b>Sources.</b> Le Guide d'exercice du Collège des médecins sur l'examen médical périodique de l'adulte date de 2014. La référence
québécoise à jour est le <b>Guide des bonnes pratiques en prévention clinique</b> du MSSS (fiches mises à jour de 2023 à 2026, avec
l'INESSS et l'INSPQ) : il fixe les populations cibles, les âges et les intervalles des dépistages. La vaccination suit le <b>Protocole
d'immunisation du Québec</b> et les programmes en vigueur à l'automne 2026 (grippe, COVID-19, pneumocoque, zona, VRS, VPH). Le suivi des
maladies chroniques suit Diabète Canada, Hypertension Canada (2025), la Société canadienne de cardiologie (2021), KDIGO (2024) et, faute
de ligne directrice canadienne pour l'hypothyroïdie, l'American Thyroid Association (2014). Quand une société savante diverge du MSSS,
la ligne le précise.</p>
<p><b>Trois listes.</b> <b>À faire ou à offrir</b> : ce que le profil justifie aujourd'hui, si ce n'est pas déjà à jour (l'outil ne
connaît pas la date du dernier test). <b>À prévoir</b> : ce qui commencera dans les 10 prochaines années, avec l'âge de début.
<b>Non recommandé</b> : les tests à éviter pour ce profil (Choisir avec soin, GÉCSSP, fiches du MSSS). « Décision partagée » marque
les dépistages que le MSSS demande de discuter avec la personne (avantages, inconvénients, outil d'aide à la décision).</p>
<p><b>Âge.</b> Les bornes sont incluses (« 50 à 74 ans » comprend 74 ans). L'année de naissance, utile pour la rougeole et l'hépatite C,
est estimée d'après l'âge. Les intervalles de vaccination et la gratuité changent d'une campagne à l'autre : vérifier le PIQ en vigueur.</p>
<p><b>Hors du cadre.</b> Grossesse et projet de grossesse, enfants et adolescents, conseils sur les habitudes de vie, santé mentale,
dépistages propres au travail ou aux voyages. Les antécédents personnels de cancer et les syndromes génétiques relèvent d'un suivi en
spécialité : l'outil le signale sans le détailler.</p>
<p class="sources">Toutes les références, avec leur date de mise à jour : voir le guide détaillé (PDF).</p>
</details>
<p class="liens"><a href="{pdf}" type="application/pdf">Guide détaillé (PDF)</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni les fiches du
MSSS, ni le PIQ en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/bilan/donnees.js"></script>
<script src="/bilan/moteur.js"></script>
<script src="/bilan/bilan.js"></script>
</body>
</html>
"""


# Outil d'aide à la décision qui prolonge une ligne du bilan.
LIENS = {k: v for ks, v in [
    (("ta", "hta_ta", "hta_lab"), ["/hta/", "Outil Hypertension"]),
    (("diabete", "db_a1c", "db_rein"), ["/diabete/", "Outil Diabète"]),
    (("frax_f", "frax_h", "frax_fracture", "osteo_suivi"), ["/osteoporose/", "Outil Ostéoporose"]),
    (("itss", "itss_25", "itss_fr"), ["/itss/", "Outil ITSS"]),
] for k in ks}


def donnees():
    garder = ("id", "groupe", "theme", "titre", "freq", "texte", "src", "si", "statut", "dp", "cout", "prevoir", "ajouts",
              "maladie", "pas_si")
    regles = []
    for r in data.REGLES:
        x = {k: r[k] for k in garder if k in r and r[k] not in (None, "", [], {})}
        if "si" not in x:
            x["si"] = {}
        if r["id"] in LIENS:
            x["lien"] = LIENS[r["id"]]
        if "ajouts" in x:
            x["ajouts"] = [[c, t] for c, t in x["ajouts"]]
        regles.append(x)
    d = {
        "maj": data.MAJ,
        "sources": {k: [v[0], v[2]] for k, v in data.SOURCES.items()},
        "groupes": data.GROUPES,
        "maladies": data.MALADIES,
        "court": data.COURT,
        "courtOpt": data.COURT_OPT,
        "regles": regles,
    }
    return ("/* Produit par outils/bilan/page.py à partir de outils/bilan/data.py : ne pas modifier à la main. */\n"
            "window.BILAN = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n")


def main():
    os.makedirs(SORTIE, exist_ok=True)
    page = (PAGE.replace("{maj}", data.MAJ).replace("{pdf}", PDF).replace("{gbppc}", e(data.GBPPC_URL))
            .replace("{nb}", str(nb_cases())).replace("{form}", formulaire()))
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as f:
        f.write(donnees())
    print("bilan :", len(data.REGLES), "règles,", nb_cases(), "cases")


if __name__ == "__main__":
    main()
