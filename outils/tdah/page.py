# -*- coding: utf-8 -*-
"""Génère l'outil /tdah/ : index.html (formulaire de la visite) et donnees.js (questions, conduites, checklist, médicaments, sources).
La logique (tdah/tdah.js) et le style propre (tdah/tdah.css) sont écrits à la main; le style de base est celui des outils d'aide à la
décision (/antidepresseurs/choix/choix.css et /grossesse/grossesse.css)."""
import html, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(ICI, "..", "..", "tdah"))
e = lambda s: html.escape(s, quote=True)


def grp(id_, titre, corps, types="", ages=""):
    att = (' data-types="%s"' % types if types else "") + (' data-ages="%s"' % ages if ages else "")
    return ('<fieldset class="grp" id="%s"%s><legend><span class="no"></span><span class="t">%s</span><span class="nb" aria-hidden="true"></span></legend>\n%s\n</fieldset>'
            % (id_, att, e(titre), "\n".join(corps)))


def case(cid, lib, memo="", nom="c"):
    info = ""
    if memo:
        info = (' <button type="button" class="info-i" aria-expanded="false" aria-label="Information : %s">i</button>'
                '<span class="prec" hidden>%s</span>' % (e(lib), e(memo)))
    return ('<label class="crit"><span class="lib">%s%s</span><input type="checkbox" name="%s" value="%s" role="switch"></label>' % (e(lib), info, nom, cid))


def nombre(id_, lib, unite, mn, mx, pas="1", cls=""):
    return ('<label class="champ%s"><span>%s</span><input type="number" id="%s" min="%s" max="%s" step="%s" inputmode="%s" autocomplete="off" placeholder="%s"></label>'
            % (" " + cls if cls else "", e(lib), id_, mn, mx, pas, "decimal" if pas != "1" else "numeric", e(unite)))


def pilules(nom, options, aria, cls="choix"):
    return ('<div class="%s" role="radiogroup" aria-label="%s">' % (cls, e(aria))
            + "".join('<label class="opt"><input type="radio" name="%s" value="%s"><span>%s</span></label>' % (nom, v, e(t)) for v, t in options) + "</div>")


st = lambda t, fac="": '<p class="sous-t">%s%s</p>' % (e(t), ' <span class="fac">%s</span>' % e(fac) if fac else "")


def libre(id_, lib, ex, types="", ages="", n=200):
    att = (' data-types="%s"' % types if types else "") + (' data-ages="%s"' % ages if ages else "")
    return '<label class="champ libre"%s><span>%s</span><input type="text" id="%s" maxlength="%d" autocomplete="off" placeholder="%s"></label>' % (att, e(lib), id_, n, e(ex))


def heads():
    aide, src = data.HEADS_AIDE
    h = ['<p class="aide-l">%s Ces réponses vont dans une section confidentielle, à la fin de la note.</p>' % e(aide),
         '<div class="puces" role="group" aria-label="Cadre de l\'entrevue"><label class="opt"><input type="checkbox" name="h_cadre" value="seul"><span>Rencontré seul</span></label>'
         '<label class="opt"><input type="checkbox" name="h_cadre" value="conf"><span>Confidentialité et limites expliquées</span></label></div>',
         '<div class="normal-l"><button type="button" class="normal" id="heads-ras">Rien à signaler</button><span class="aide">Pour les thèmes sans réponse.</span></div>']
    for tid, titre, items, *_ in data.HEADS:
        ras = "" if tid == "force" else '<label class="opt ras"><input type="checkbox" name="h_%s" value="ras"><span>Rien à signaler</span></label>' % tid
        h.append('<div class="h-t" data-h="%s"><p class="sous-t" id="hl-%s">%s</p><div class="puces" role="group" aria-labelledby="hl-%s">%s' % (tid, tid, e(titre), tid, ras)
                 + "".join('<label class="opt%s"><input type="checkbox" name="h_%s" value="%s"><span>%s</span></label>' % (" anormal" if cd else "", tid, k, e(t)) for k, t, cd in items)
                 + '</div><input type="text" class="h-txt" id="ht-%s" maxlength="160" autocomplete="off" aria-label="Précisions : %s" placeholder="Précisions"></div>' % (tid, e(titre)))
    h.append('<p class="src"><span class="src-t">Sources</span>' + " · ".join('<a href="%s" rel="noopener">%s</a>' % (e(data.SOURCES[k][2]), e(data.SOURCES[k][0])) for k in src) + "</p>")
    return grp("grp-heads", "Entrevue HEADS", h, "", "ado")


def patient():
    return grp("grp-pt", "Le patient", [
        st("Visite"), pilules("type", data.TYPES, "Type de visite"),
        st("Âge"), pilules("age", data.AGES, "Groupe d'âge"),
        '<div class="champs">' + nombre("ans", "Âge exact", "ans", 1, 110, cls="court") + "</div>",
        '<div class="champs libres" data-ages="enfant ado adulte">' + libre("t-hist", "Histoire et attentes", "p. ex. devoirs longs, retards", n=300) + libre("t-meds", "Allergies", "p. ex. pénicilline (urticaire)", n=200) + "</div>",
        '<div data-ages="enfant ado adulte">' + st("Autres médicaments") + '<div id="rx-autres"></div></div>'])


def criteres():
    h = []
    for lst, titre, cid in ((data.INATT, "Inattention", "n-i"), (data.HYPER, "Hyperactivité et impulsivité", "n-h")):
        h.append('<p class="sous-t">%s <span class="compte-c" id="%s">0 / 9</span></p>' % (titre, cid))
        h += [case(k, t, nom="d") for k, t in lst]
    h.append(st("Autres critères"))
    h += [case(k, t, m, nom="d") for k, t, m, _ in data.AUTRES_CRIT]
    return grp("grp-dsm", "Critères du DSM-5", h, "eval", "enfant ado adulte")


def echelles():
    h = ['<div class="champs">']
    for k, lib, ex, ages in data.ECHELLES:
        h.append('<label class="champ" data-ages="%s"><span>%s</span><input type="text" id="ech-%s" maxlength="30" autocomplete="off" placeholder="%s"></label>'
                 % (" ".join(ages), e(lib), k, e(ex)))
    h.append("</div>")
    h.append('<p class="aide-l">Formulaires : ' + " ".join('<a href="%s" rel="noopener" data-ages="%s">%s</a>' % (e(u), a, e(t)) for t, u, a in data.LIENS_ECHELLES) + "</p>")
    return grp("grp-ech", "Échelles", h, "", "enfant ado adulte")


def lignes(cle, titre, types, bouton, aide):
    """Section à lignes répétées (un médicament par ligne) : tdah.js écrit les lignes."""
    return grp("grp-" + cle, titre, ['<div id="l-%s" class="lignes"></div>' % cle,
        '<button type="button" class="plus" id="plus-%s">%s</button>' % (cle, e(bouton)), '<p class="aide-l">%s</p>' % e(aide)], types, "enfant ado adulte")


def actuel():
    return lignes("act", "Traitement actuel", "ajust suivi", "Ajouter un médicament", "Inscrivez la dose de chaque prise ; le total se calcule.")


def essais():
    return lignes("ess", "Essais antérieurs", "", "Ajouter un essai", "Un médicament déjà essayé change l'ordre des options et s'écrit dans la note.")


def questions():
    h = ['<div class="normal-l"><button type="button" class="normal" id="normal">Tout normal</button>'
         '<span class="aide">Coche la réponse normale aux questions sans réponse.</span></div>']
    for q in data.QUESTIONS:
        h.append('<div class="q" data-q="%s" data-types="%s" data-ages="%s"><span class="q-lib" id="ql-%s">%s</span><span class="q-opts" role="radiogroup" aria-labelledby="ql-%s">'
                 % (q["id"], " ".join(q["types"]), " ".join(q["ages"]), q["id"], e(q["lib"]), q["id"])
                 + "".join('<label class="opt%s"><input type="radio" name="q_%s" value="%s"><span>%s</span></label>' % (" anormal" if a else "", q["id"], v, e(t)) for v, t, _, a in q["opts"])
                 + "</span></div>")
    h.append('<div class="autres" data-types="ajust suivi">' + st("Autres effets") + '<div class="puces" role="group" aria-label="Autres effets">'
             + "".join('<label class="opt"%s><input type="checkbox" name="eff" value="%s"><span>%s</span></label>' % (' data-ages="%s"' % " ".join(x[5]) if len(x) > 5 else "", x[0], e(x[1])) for x in data.EFFETS) + "</div></div>")
    h.append('<div class="champs libres">' + libre("t-fin", "L'effet s'estompe vers", "p. ex. 15 h", "ajust suivi", n=40) + libre("t-prec", "Précisions", "ce qui n'entre pas dans les cases", n=300) + "</div>")
    return grp("grp-q", "Questions de la visite", h, "", "enfant ado adulte")


def examen():
    return grp("grp-ex", "Examen", ['<div class="champs">',
        '<span class="champ ta"><span>TA</span><input type="number" id="tas" min="50" max="260" inputmode="numeric" aria-label="TA systolique" placeholder="sys">'
        '<span class="sl">/</span><input type="number" id="tad" min="20" max="170" inputmode="numeric" aria-label="TA diastolique" placeholder="dia"></span>',
        nombre("fc", "FC", "/min", 20, 250, cls="court"), nombre("poids", "Poids", "kg", 8, 300, "0.1", "court"),
        nombre("poids0", "Poids précédent", "kg", 8, 300, "0.1", "court"), nombre("taille", "Taille", "cm", 60, 230, "0.1", "court"), "</div>"], "", "enfant ado adulte")


def profils():
    return "\n".join(grp("grp-p%d" % i, titre, [case(k, t, m) for k, t, m, _ in lst], "", "enfant ado adulte") for i, (titre, lst) in enumerate(data.PROFIL))


def preferences():
    h = [st("Effet voulu"), pilules("duree", [("court", "Quelques heures"), ("jour", "École ou travail"), ("soir", "Jusqu'au soir"), ("24", "24 heures"), ("reveil", "Dès le réveil")], "Durée d'effet voulue", "choix petit"),
         st("Avale des comprimés entiers"), pilules("avale", [("oui", "Oui"), ("non", "Non")], "Avale des comprimés entiers", "choix petit"),
         st("Assurance"), pilules("assur", [("ramq", "Régime public"), ("prive", "Privée")], "Assurance médicaments", "choix petit")]
    return grp("grp-pref", "Préférences", h, "", "enfant ado adulte")


PAGE = """<!doctype html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script src="/morand/plein-ecran.js"></script>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="robots" content="noindex, nofollow">
<title>Suivi du TDAH · Aide à la décision | Guide Morand</title>
<meta name="description" content="Suivi du TDAH dès 6 ans : évaluation, ajustement et suivi stable, questions à cocher, entrevue HEADS, conduite selon les réponses, options de médication selon CADDRA avec doses, mesures à la maison et à l'école, lettres et note à copier au dossier.">
<meta name="theme-color" content="#fdfcf8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12110d" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="preload" href="/morand/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/antidepresseurs/choix/choix.css">
<link rel="stylesheet" href="/grossesse/grossesse.css">
<link rel="stylesheet" href="/visite/coller.css">
<link rel="stylesheet" href="/tdah/tdah.css">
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
<h1>Le <em>suivi du TDAH</em></h1>
<div class="chapeau"><span>Cochez les réponses de la visite : la conduite, les options de médication et la note se remplissent.</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>Pour les patients de 6 ans et plus en médecine familiale. Trois visites : l'évaluation, l'ajustement de la dose et le suivi stable. Les options de médication suivent le tableau CADDRA de mai 2026 ; chaque ligne cite sa source.</p><p>Choisissez la visite et l'âge. Le reste est facultatif : plus vous en cochez, plus les options sont précises.</p></div></details></div>
<p class="signature">{maj} · rien n'est transmis ni conservé</p>
<p class="liens-haut"><a href="{ld}" rel="noopener">Lignes directrices CADDRA</a><a href="{inesss}" rel="noopener">Outil de l'INESSS</a></p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil">
<div class="tete-col">
<h2 id="titre-profil">La visite</h2>
<button type="reset" class="effacer">Tout effacer</button>
</div>
<details class="v-coller" id="coller">
<summary>Coller ma note</summary>
<p>La page remplit ce qui est clairement écrit : traitement actuel, essais, critères, réponses, examen. Le texte reste dans votre navigateur.</p>
<textarea id="colle" rows="8" maxlength="20000" aria-label="Note à lire" spellcheck="false"></textarea>
<button type="button" class="suite" id="lire-note">Lire la note</button>
<div id="recu" class="v-recu" aria-live="polite"></div>
</details>
{form}
</form>
<section id="resultats" class="resultats" aria-labelledby="titre-res">
<div class="tete-col">
<h2 id="titre-res">Le bilan</h2>
<span class="sur" id="sur"></span>
<a class="modifier" href="#profil">Modifier</a>
</div>
<p id="etat" class="cache" role="status" aria-live="polite"></p>
<div id="sortie"><p class="vide">Choisissez le type de visite et l'âge.</p></div>
<noscript><p class="vide">Cet outil a besoin de JavaScript. Les <a href="{ld}">lignes directrices CADDRA</a> restent consultables.</p></noscript>
</section>
</main>
<a id="voir" class="voir" href="#resultats" hidden><span class="voir-res"><span id="compte"></span></span><span class="voir-go">Voir le bilan ↓</span></a>
<footer class="pied">
<details class="methode">
<summary><h2>Méthode et limites</h2></summary>
<p><b>Médicaments.</b> Intentions et doses : tableau CADDRA de mai 2026, comparé aux monographies de Santé Canada. Première intention : stimulants à longue action approuvés pour l'âge. Deuxième intention : stimulants à longue action approuvés pour un autre âge, stimulants à courte ou moyenne action, atomoxétine et guanfacine. Aucun profil ne permet de prédire quel stimulant conviendra : essayer les deux classes avant la deuxième intention.</p>
<p><b>Ordre des options.</b> L'intention CADDRA d'abord. Dans chaque intention : les options qu'une source favorise pour ce profil, puis les options neutres, puis celles qui demandent une précaution. Aucun pointage ; à égalité, l'ordre alphabétique n'a pas de sens clinique. Une contre-indication écarte l'option. Quand une monographie et CADDRA se contredisent, les deux sont citées.</p>
<p><b>Plusieurs médicaments.</b> Les doses d'une même molécule s'additionnent (tous les méthylphénidates, ou les deux présentations de Dexedrine) et le total est comparé au maximum le plus élevé des produits choisis. L'outil avertit, il ne bloque pas. Les interactions avec les autres médicaments du patient se cochent dans le profil.</p>
<p><b>Prochaine étape.</b> Chaque changement proposé vient d'une source citée et s'écrit au plan et à la note. Quand la source laisse un choix (produit, dose, moment), toutes les possibilités s'affichent. Doses de l'appoint : doses de départ de CADDRA. Un appoint de courte action reste sous le maximum de la molécule ; il n'est pas offert en cas de TA élevée, de perte de poids, de consommation problématique ou de détournement.</p>
<p><b>Note collée.</b> Lue par des règles, dans le navigateur, sans envoi. Seul ce qui est écrit clairement est rempli ; vos phrases restent dans la note finale. De 13 à 17 ans, vos phrases sur la consommation, la sexualité et les idées suicidaires passent dans la section confidentielle.</p>
<p><b>HEADS et confidentialité.</b> De 13 à 17 ans, les réponses HEADS, la consommation, la grossesse, la sexualité, le détournement et les idées suicidaires vont dans une section à part. Le bouton « Copier sans HEADS » la laisse de côté.</p>
<p><b>Mesures et lettres.</b> Mesures tirées des tableaux 4.2 à 4.4 de CADDRA et de l'INESSS. Les lettres sont des modèles à relire et à signer ; elles ne nomment pas le TDAH sans votre choix.</p>
<p><b>Essais antérieurs.</b> Un manque d'effet compte pour toute la classe ; des effets secondaires comptent pour le produit, et moins pour les autres libérations de la même classe.</p>
<p><b>Aucun seuil propre à l'outil.</b> CADDRA et l'INESSS ne fixent pas de seuil pour la FC, la TA basse ou la perte de poids : c'est vous qui les jugez, dans les questions. Les seuils de TA élevée viennent d'Hypertension Canada.</p>
<p><b>Couverture.</b> La liste de la RAMQ n'a pas pu être consultée directement. Les mentions viennent des avis de l'INESSS et des décisions de la ministre (juin à décembre 2026) et, pour les codes, de documents québécois de 2019 et 2024 : vérifier la liste en vigueur.</p>
<p><b>Critères du DSM-5.</b> Libellés abrégés. Le décompte aide le jugement clinique, il ne pose pas le diagnostic.</p>
<p class="sources">{refs}</p>
</details>
<p class="liens"><a href="/guides/aide-decision/">Autres outils d'aide à la décision</a></p>
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni la supervision, ni les monographies et protocoles en vigueur.</p>
</footer>
<script src="/assets/marques.js"></script>
<script src="/visite/medicaments.js"></script>
<script src="/visite/lecture.js"></script>
<script src="/visite/coller.js"></script>
<script src="/tdah/donnees.js"></script>
<script src="/tdah/note.js"></script>
<script src="/tdah/tdah.js"></script>
</body>
</html>
"""


def donnees():
    cles = ("id", "nom", "court", "dci", "classe", "action", "h", "h0", "h1", "moment", "intention", "depart", "departTxt", "palier", "palierTxt", "max", "maxTxt", "doses", "prise", "priseTxt", "couv", "ramq", "mono")
    d = {"maj": data.MAJ, "sources": {k: [v[0], v[2]] for k, v in data.SOURCES.items()}, "types": data.TYPES, "ages": data.AGES, "niveaux": data.NIVEAUX,
         "inatt": data.INATT, "hyper": data.HYPER, "autresCrit": [[k, n] for k, _, _, n in data.AUTRES_CRIT], "echelles": [[k, l.split(" (")[0]] for k, l, _, _ in data.ECHELLES],
         "questions": [{k: q[k] for k in ("id", "lib", "opts", "conduites")} for q in data.QUESTIONS], "effets": data.EFFETS, "examen": data.EXAMEN,
         "court": {k: n for _, lst in data.PROFIL for k, _, _, n in lst}, "meds": [{k: m[k] for k in cles} for m in data.MEDS],
         "atxPaliers": data.ATX_PALIERS, "gxrCible": data.GXR_CIBLE, "regles": data.REGLES, "cats": data.CATS, "items": data.ITEMS,
         "impression": data.IMPRESSION, "rv": data.RV, "petit": data.PETIT, "moments": data.MOMENTS, "prises": data.PRISES, "repartition": data.REPARTITION, "essaisPlus": data.ESSAIS_PLUS, "essaisEffets": data.ESSAIS_EFFETS, "associations": data.ASSOCIATIONS, "heads": data.HEADS, "mesures": data.MESURES, "docs": data.DOCS, "ressources": data.RESSOURCES, "troisieme": data.TROISIEME}
    return ("/* Produit par outils/tdah/page.py à partir de outils/tdah/data.py : ne pas modifier à la main. */\n"
            "window.TDAH = " + json.dumps(d, ensure_ascii=False, separators=(",", ":")) + ";\n")


def main():
    os.makedirs(SORTIE, exist_ok=True)
    form = "\n".join([patient(), criteres(), actuel(), essais(), questions(), heads(), examen(), echelles(), profils(), preferences()])
    refs = "<b>Références.</b> " + " · ".join('<a href="%s" rel="noopener">%s</a>' % (e(u), e(l)) for _, l, u in data.SOURCES.values())
    page = PAGE.replace("{maj}", data.MAJ).replace("{ld}", e(data.LD)).replace("{inesss}", e(data.INESSS)).replace("{refs}", refs).replace("{form}", form)
    open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8").write(page)
    open(os.path.join(SORTIE, "donnees.js"), "w", encoding="utf-8").write(donnees())
    print("tdah :", len(data.QUESTIONS), "questions,", len(data.MEDS), "médicaments,", len(data.REGLES), "règles,", len(data.ITEMS), "éléments")


if __name__ == "__main__":
    main()
