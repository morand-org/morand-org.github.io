# -*- coding: utf-8 -*-
"""Génère l'outil /grossesse/ : index.html (formulaire de la visite) et donnees.js (checklist, questions, conduites, sources).
La logique (grossesse/grossesse.js) et le style propre (grossesse/grossesse.css) sont écrits à la main; le style de base est
celui des outils d'aide à la décision (/antidepresseurs/choix/choix.css)."""
import html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "grossesse"))
PDF = "/grossesse/guide-grossesse-2026.pdf"
e = lambda s: html.escape(s, quote=True)
ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"]


def legende(no, titre):
    return ('<legend><span class="no">%s.</span><span class="t">%s</span><span class="nb" aria-hidden="true"></span></legend>'
            % (no, e(titre)))


def case(cid, lib, memo, opts):
    info = ""
    if memo:
        info = (' <button type="button" class="info-i" aria-expanded="false" aria-label="Information : %s">i</button>'
                '<span class="prec" hidden>%s</span>' % (e(memo), e(memo)))
    h = ['<label class="crit"><span class="lib">%s%s</span><input type="checkbox" name="c" value="%s" role="switch"></label>'
         % (e(lib), info, cid)]
    d = opts.get("detail")
    if d:
        h.append('<div class="detail-crit" data-pour="%s" hidden><fieldset><legend>%s</legend>' % (cid, e(d["legende"])))
        for v, t in d["options"]:
            h.append('<label class="opt"><input type="radio" name="%s" value="%s"><span>%s</span></label>' % (d["nom"], v, e(t)))
        h.append("</fieldset></div>")
    return "\n".join(h)


def nombre(id_, lib, unite, mn, mx, pas="1", large=""):
    return ('<label class="champ%s"><span>%s</span><input type="number" id="%s" min="%s" max="%s" step="%s" inputmode="%s" '
            'autocomplete="off"%s></label>' % (" " + large if large else "", e(lib), id_, mn, mx, pas,
                                               "decimal" if pas != "1" else "numeric",
                                               ' placeholder="%s"' % e(unite) if unite else ""))


def pilules(nom, options, aria, cls="choix", defaut=None):
    h = ['<div class="%s" role="radiogroup" aria-label="%s">' % (cls, e(aria))]
    for v, t in options:
        h.append('<label class="opt"><input type="radio" name="%s" value="%s"%s><span>%s</span></label>'
                 % (nom, v, " checked" if v == defaut else "", e(t)))
    h.append("</div>")
    return "".join(h)


def grossesse():
    h = ['<fieldset class="grp" id="grp-g">' + legende("I", "La grossesse"),
         '<p class="sous-t">Visite</p>',
         pilules("type", [(k, lib) for k, lib, _ in data.TYPES], "Type de visite", "choix type"),
         '<div class="zone-ag" data-types="init suivi">',
         '<p class="sous-t">Âge gestationnel selon</p>',
         pilules("mode", [("ag", "AG"), ("dpa", "DPA"), ("ddm", "DDM")], "Calculer l'âge gestationnel selon", "choix mode", "ag"),
         '<div class="champs" data-mode="ag">' + nombre("sem", "Semaines", "sem", 0, data.FIN, large="court")
         + nombre("jours", "Jours", "0 à 6", 0, 6, large="court") + "</div>",
         '<div class="champs" data-mode="dpa" hidden><label class="champ"><span>DPA</span><input type="date" id="dpa"></label></div>',
         '<div class="champs" data-mode="ddm" hidden><label class="champ"><span>DDM</span><input type="date" id="ddm"></label></div>',
         '<p class="ag-calc" id="ag-calc" aria-live="polite"></p>',
         "</div>",
         '<p class="sous-t">Patiente <span class="fac">facultatif, précise la checklist</span></p>',
         '<div class="champs">' + nombre("age", "Âge", "ans", 12, 60, large="court") + nombre("g", "G", "", 1, 20, large="mini")
         + nombre("p", "P", "", 0, 20, large="mini") + nombre("a", "A", "", 0, 20, large="mini")
         + nombre("imc", "IMC avant la grossesse", "kg/m²", 12, 80, "0.1") + "</div>",
         '<p class="sous-t">Médicaments actuels</p><div id="rx-autres"></div>',
         "</fieldset>"]
    return "\n".join(h)


def questions():
    h = ['<fieldset class="grp" id="grp-q">' + legende("II", "Questions de la visite"),
         '<div class="normal-l"><button type="button" class="normal" id="normal">Tout normal</button>'
         '<span class="aide">Coche la réponse normale des questions restées sans réponse.</span></div>']
    for q in data.QUESTIONS:
        h.append('<div class="q" data-q="%s" data-debut="%s" data-fin="%s" data-types="%s">'
                 % (q["id"], q["debut"], q["fin"], " ".join(q["types"])))
        h.append('<span class="q-lib" id="ql-%s">%s</span><span class="q-opts" role="radiogroup" aria-labelledby="ql-%s">'
                 % (q["id"], e(q["lib"]), q["id"]))
        for v, lib, _, anormal in q["opts"]:
            h.append('<label class="opt%s"><input type="radio" name="q_%s" value="%s"><span>%s</span></label>'
                     % (" anormal" if anormal else "", q["id"], v, e(lib)))
        h.append("</span></div>")
    h.append('<div class="autres" data-types="init suivi">')
    for titre, nom, lst in (("Autres plaintes", "inc", data.INCONFORTS), ("Exposition", "exp", data.EXPOSITIONS)):
        h.append('<p class="sous-t">%s</p><div class="puces" role="group" aria-label="%s">' % (titre, titre))
        for x in lst:
            h.append('<label class="opt"><input type="checkbox" name="%s" value="%s"><span>%s</span></label>' % (nom, x[0], e(x[1])))
        h.append("</div>")
    h.append("</div></fieldset>")
    return "\n".join(h)


def examen():
    h = ['<fieldset class="grp" id="grp-ex">' + legende("III", "Examen"),
         '<div class="champs">',
         '<span class="champ ta"><span id="ta-l">TA</span><input type="number" id="tas" min="50" max="260" inputmode="numeric" '
         'aria-label="TA systolique" placeholder="sys"><span class="sl">/</span><input type="number" id="tad" '
         'min="30" max="170" inputmode="numeric" aria-label="TA diastolique" placeholder="dia"></span>',
         nombre("poids", "Poids", "kg", 30, 250, "0.1"),
         '<span class="pas-pp">' + nombre("hu", "HU", "cm", 5, 50, large="court") + "</span>",
         '<span class="pas-pp">' + nombre("bcf", "BCF", "/min", 0, 240, large="court") + "</span>",
         "</div>",
         '<div class="pres" hidden><p class="sous-t">Présentation</p>'
         + pilules("pres", [("ceph", "Céphalique"), ("non", "Non céphalique")], "Présentation fœtale") + "</div>",
         "</fieldset>"]
    return "\n".join(h)


def profils():
    h = []
    n = 3
    for no, titre, _, items in data.PROFIL:
        h.append('<fieldset class="grp profil-g" data-types="init suivi">' + legende(ROMAINS[n], titre))
        h += [case(*c) for c in items]
        h.append("</fieldset>")
        n += 1
    _, titre, _, items = data.PROFIL_PP
    h.append('<fieldset class="grp profil-g" data-types="pp" hidden>' + legende(ROMAINS[3], titre))
    h += [case(*c) for c in items]
    h.append("</fieldset>")
    return "\n".join(h)


def nb_cases():
    return sum(len(items) for _, _, _, items in data.PROFIL)


PAGE = """<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<title>Suivi de grossesse — Aide à la décision | Guide Morand</title>
<meta name="description" content="Suivi de grossesse à faible risque au Québec : selon l'âge gestationnel, la checklist de la visite (analyses, échographies, vaccins, médicaments, enseignement), la conduite selon les réponses aux questions courantes et une note très brève à copier au dossier, avec la source de chaque ligne.">
<meta name="theme-color" content="#fdfcf8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="preload" href="/morand/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/antidepresseurs/choix/choix.css">
<link rel="stylesheet" href="/visite/coller.css">
<link rel="stylesheet" href="/grossesse/grossesse.css">
<script src="/morand/info.js" defer></script>
</head>
<body>
<a class="saut" href="#profil">Aller à la visite</a>
<header class="tete">
<a class="marque" href="/">Morand</a>
<nav class="onglets" aria-label="Outils Morand"><a href="/wealth/">Wealth</a><a href="/guides/" aria-current="page">Guide</a><a href="/map/">Map</a><a href="/crds/">CRDS</a><a href="/codes/">Codes</a><a href="/locomoteur/">MSK</a></nav>
</header>
<div class="intro">
<p class="fil"><a href="/guides/aide-decision/">Guide Morand · Aide à la décision</a></p>
<h1>Le <em>suivi de grossesse</em></h1>
<div class="chapeau"><span>Entrez l'âge gestationnel : la checklist de la visite, les conduites et une note très brève.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Pour le suivi de grossesse à faible risque en médecine familiale, en particulier par les résidents. L'outil dresse la checklist de la visite selon l'âge gestationnel, donne la conduite quand une réponse aux questions courantes ou une mesure de l'examen est anormale et rédige une note très brève à copier au dossier, d'après les protocoles québécois de suivi de grossesse, les fiches Périnatalité du MSSS, le PIQ et les directives de la SOGC.</p><p>L'âge gestationnel suffit pour la checklist. Répondez ensuite aux questions et entrez l'examen; les antécédents ({nb} cases, plus bas) ajoutent les éléments propres à la patiente, comme le WinRho ou l'AAS.</p></div></details></div>
<p class="signature">Philippe Teboul M.D. · {maj} · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="{pdf}" type="application/pdf">Guide détaillé (PDF)</a><a href="{gbppc}" rel="noopener">Fiches Périnatalité du MSSS</a></p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-col">
<h2 id="titre-profil">La visite</h2>
<button type="reset" class="effacer">Tout effacer</button>
</div>
<details class="v-coller" id="coller">
<summary>Coller ma note</summary>
<p>La page remplit ce qui est clairement écrit : âge gestationnel, réponses, examen, antécédents, médicaments. Le texte reste dans votre navigateur.</p>
<textarea id="colle" rows="8" maxlength="20000" aria-label="Note à lire" spellcheck="false"></textarea>
<button type="button" class="suite" id="lire-note">Lire la note</button>
<div id="recu" class="v-recu" aria-live="polite"></div>
</details>
{form}
</form>
<section id="resultats" class="resultats" aria-labelledby="titre-res">
<div class="tete-col">
<h2 id="titre-res">La checklist</h2>
<span class="sur" id="sur"></span>
<a class="modifier" href="#profil">Modifier</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Entrez l'âge gestationnel (ou la DPA, ou la DDM) pour obtenir la checklist.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Le <a href="{pdf}">guide détaillé (PDF)</a> reste consultable sans JavaScript.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir la checklist ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p>La checklist reflète l'âge gestationnel et le profil entrés; le jugement clinique et le protocole de votre milieu priment.</p>
<p><b>Sources.</b> D'abord les documents québécois : protocole médical et ordonnances collectives de suivi conjoint de la grossesse
à faible risque du CISSS des Laurentides (révisés en mars 2026), fiches Périnatalité du Guide des bonnes pratiques en prévention
clinique du MSSS, Programme québécois de dépistage prénatal, Protocole d'immunisation du Québec et Québec.ca. Puis les directives
de la SOGC (HTA de la grossesse, allo-immunisation Rh, cholestase, streptocoque du groupe B, induction, siège, AVAC, nausées et
vomissements, vulvovaginite), Diabète Canada, le GÉCSSP et Santé Canada. Le Mémo périnat n'a pas servi de
source. Les protocoles régionaux peuvent différer : suivre celui de votre milieu.</p>
<p><b>La checklist.</b> Chaque élément a une fenêtre d'âge gestationnel (bornes incluses) et, au besoin, une condition tirée des
antécédents ou des indicateurs calculés : âge, IMC, parité, risque de prééclampsie (AAS), dépistage précoce du diabète,
risque d'anomalie du tube neural (acide folique), accès direct au TGPNI. Un élément s'affiche tant que sa fenêtre est ouverte :
l'outil ne sait pas ce qui a déjà été fait. « À prévoir » montre ce qui commence d'ici la prochaine visite et le mois suivant.</p>
<p><b>Les questions.</b> Une réponse anormale affiche la conduite selon l'âge gestationnel, avec son degré d'urgence. Les
réponses vont dans la note sous leur forme abrégée (BBBB, pas de PL, pas de PS, pas de CU, pas de NoVo).</p>
<p><b>Note collée et médicaments.</b> La note est lue par des règles, dans le navigateur, sans envoi. Seul ce qui est écrit clairement est rempli.
L'effet d'un médicament en grossesse vient des lignes directrices citées ou de sa monographie de Santé Canada ; sans source ici, la page le dit.</p>
<p><b>Rendez-vous.</b> Aux 4 semaines jusqu'à 30 sem, aux 2 semaines jusqu'à 36 sem, puis chaque semaine (protocole du CISSS
des Laurentides). Médicaments : statut RAMQ indiqué quand il a pu être vérifié.</p>
<p class="sources">Toutes les références, avec leur date : voir le guide détaillé (PDF).</p>
</details>
<p class="liens"><a href="{pdf}" type="application/pdf">Guide détaillé (PDF)</a> · <a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé, en particulier aux résidents en médecine
familiale. Il ne remplace ni le jugement clinique, ni la supervision, ni les ordonnances et protocoles en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/visite/medicaments.js"></script>
<script src="/visite/lecture.js"></script>
<script src="/visite/coller.js"></script>
<script src="/grossesse/donnees.js"></script>
<script src="/grossesse/note.js"></script>
<script src="/grossesse/grossesse.js"></script>
</body>
</html>
"""


def donnees():
    garder = ("id", "cat", "types", "debut", "fin", "titre", "note", "texte", "src", "si", "sauf", "variantes", "bientot", "lien")
    items = [{k: i[k] for k in garder if k in i and i[k] not in (None, "", [], {})} for i in data.ITEMS]
    for i in items:
        i.setdefault("si", {})
    d = {
        "maj": data.MAJ,
        "fin": data.FIN,
        "sources": {k: [v[0], v[2]] for k, v in data.SOURCES.items()},
        "cats": data.CATS,
        "types": [[k, lib] for k, lib, _ in data.TYPES],
        "niveaux": data.NIVEAUX,
        "items": items,
        "questions": data.QUESTIONS,
        "inconforts": [list(x) for x in data.INCONFORTS],
        "expositions": [list(x) for x in data.EXPOSITIONS],
        "examen": data.EXAMEN,
        "visites": [list(v) for v in data.VISITES],
        "court": data.COURT,
        "courtOpt": data.COURT_OPT,
    }
    return ("/* Produit par outils/grossesse/page.py à partir de outils/grossesse/data.py : ne pas modifier à la main. */\n"
            "window.GROSSESSE = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n")


def main():
    os.makedirs(SORTIE, exist_ok=True)
    form = "\n".join([grossesse(), questions(), examen(), profils()])
    page = (PAGE.replace("{maj}", data.MAJ).replace("{pdf}", PDF).replace("{gbppc}", e(data.GBPPC_PERI))
            .replace("{nb}", str(nb_cases())).replace("{form}", form))
    with open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    with open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8") as f:
        f.write(donnees())
    print("grossesse :", len(data.ITEMS), "éléments,", len(data.QUESTIONS), "questions,", nb_cases(), "cases")


if __name__ == "__main__":
    main()
