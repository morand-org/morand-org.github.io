# -*- coding: utf-8 -*-
"""Génère /migraine/index.html et migraine.css à partir de data.py et refs.py : deux tableaux (crise, prophylaxie) au style du tableau
des antidépresseurs (Eric Teboul M.D., mai 2017), suivis d'une légende commune."""
import html, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import data, refs

SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "migraine"))
PDF = "/migraine/guide-migraine-2026.pdf"

# ------------------------------------------------------------------ géométrie (px, échelle 1)
W = 50            # colonne de molécule
H = 215           # hauteur de la rangée d'en-têtes inclinés
G = 150           # colonne des groupes
LB = 560          # colonne des libellés
FIN = 56          # colonne blanche finale (reçoit le débord du dernier en-tête)
GM, LBM = 30, 200                        # téléphone : groupes à la verticale, libellés sur 2 lignes
A = math.degrees(math.atan(W / H))      # inclinaison des parallélogrammes
T = 90 - A                              # rotation du texte
HT = 30                                  # hauteur des deux lignes de texte
X0 = W / 2 + (HT / 2) / math.sin(math.radians(T))

TABLES = [dict(id="crise", cols=[c for c in data.COLS if c["tab"] == "crise"], n=1,
               titre="INDIVIDUALISER LE TRAITEMENT DE LA MIGRAINE — 1. CRISE",
               profil="PROFIL DES CRISES ET DU PATIENT (ADULTE)"),
          dict(id="proph", cols=[c for c in data.COLS if c["tab"] == "proph"], n=2,
               titre="INDIVIDUALISER LE TRAITEMENT DE LA MIGRAINE — 2. PROPHYLAXIE",
               profil="INDICATION DE PROPHYLAXIE ET PROFIL DU PATIENT (ADULTE)")]
for t in TABLES:
    ids = {c["id"] for c in t["cols"]}
    t["N"] = len(t["cols"])
    t["L"] = G + LB + t["N"] * W + FIN
    t["LM"] = GM + LBM + t["N"] * W + FIN
    # Seules les lignes qui ont au moins une case dans ce tableau y figurent.
    t["groupes"] = [dict(titre=g["titre"], lignes=[l for l in g["lignes"] if ids & set(l["c"])]) for g in data.GROUPES]
    t["groupes"] = [g for g in t["groupes"] if g["lignes"]]
LARGEUR = max(t["L"] for t in TABLES)

# Couleurs du tableau de 2017 (échantillonnées) et teintes pour les blocs ajoutés.
CYAN, BLEU, ORANGE, VERT, ROUGE = "#CCFFFF", "#99CCFF", "#FFCC99", "#CCFFCC", "#BE1F2C"
LILAS1, LILAS2 = "#E8E0F7", "#D3C4F0"        # triptans; prophylaxie au besoin
VERT1, VERT2 = "#D9F2C4", "#BFE6A3"          # association et gépants; produits de santé naturels
JAUNE1, JAUNE2 = "#FFF4BF", "#FFE699"        # 2e ligne
GRIS1, GRIS2 = "#EFEFEF", "#DCDCDC"          # antiémétiques
PREFIXE = {"ains": ("cy", "bl"), "trip": ("l1", "l2"), "nouv": ("v1", "v2"), "antiem": ("g1", "g2"),
           "p1": ("cy", "bl"), "p1b": ("l1", "l2"), "psn": ("v1", "v2"), "p2": ("j1", "j2")}
BLOC_TETE = {"ains": "AINS ET ACÉTAMINOPHÈNE", "trip": "TRIPTANS", "nouv": "ASSOC. ET GÉPANTS", "antiem": "ANTIÉMÉTIQUES",
             "p1": "1re LIGNE : ANTIHYPERTENSEURS ET ANTIDÉPRESSEURS", "p1b": "1re LIGNE, AU BESOIN : AUTRES CLASSES",
             "psn": "PRODUITS NATURELS", "p2": "2e LIGNE : APRÈS 2 ÉCHECS"}
BLOC_RENVOI = {"antiem": "g", "psn": "m", "p2": "n"}


def couleur(cols, i, c):
    """Couleurs alternées dans chaque bloc; « debut » trace un filet plus épais à gauche du premier de chaque bloc."""
    du_bloc = [x["id"] for x in cols if x["bloc"] == c["bloc"]]
    k = du_bloc.index(c["id"])
    debut = " debut" if k == 0 and i > 0 else ""
    return PREFIXE[c["bloc"]][k % 2] + debut


def e(s):
    return html.escape(s, quote=True)


def cellule(v):
    """'XX b' -> ('XX', ['b']); 'b' -> ('', ['b'])."""
    if not v:
        return "", []
    parts = v.split()
    if parts[0] in ("O", "OO", "X", "XX"):
        return parts[0], parts[1:]
    return "", parts


def fn(lettres, cls="fn"):
    return "".join(f'<span class="{cls}">{l}</span>' for l in lettres)


def entete(cols, i, c):
    dci = e(c["dci"])
    petit = " petit" if len(c["dci"]) > 22 else ""
    l1 = f'<span class="dci{petit}">{dci}{fn([c["fn_dci"]], "fnh") if c["fn_dci"] else ""}</span>'
    l2 = f'<span class="mq">{e(c["marque"])}{fn([c["fn_marque"]], "fnh") if c["fn_marque"] else ""}</span>'
    return (f'<th scope="col" class="m {couleur(cols, i, c)}{" premier" if i == 0 else ""}">'
            f'<span class="pg" aria-hidden="true"></span><span class="tx">{l1}{l2}</span></th>')


def table(t):
    cols, N = t["cols"], t["N"]
    o = [f'<table class="ad mig t-{t["id"]}" id="tab-{t["id"]}" aria-describedby="ad-legende">',
         '<colgroup><col class="c-grp"><col class="c-lib">' + '<col class="c-m">' * N + '<col class="c-fin"></colgroup>', '<thead>']
    # rangée du titre : titre, auteur et date, puis le nom de chaque bloc au-dessus de ses colonnes
    r = [f'<tr class="titre"><th colspan="2" class="t-titre" scope="colgroup">{e(t["titre"])}'
         '<span class="t-auteur">Philippe Teboul M.D. · décembre 2026</span></th>']
    vus = []
    for c in cols:
        if c["bloc"] in vus:
            continue
        vus.append(c["bloc"])
        n = sum(1 for x in cols if x["bloc"] == c["bloc"])
        ren = BLOC_RENVOI.get(c["bloc"])
        r.append(f'<td colspan="{n}" class="t-bloc b-{c["bloc"]}">{e(BLOC_TETE[c["bloc"]])}{fn([ren], "fnl") if ren else ""}</td>')
    r.append('<td class="t-fin"></td></tr>')
    o.append("".join(r))
    o.append(f'<tr class="tetes"><th colspan="2" class="profil" scope="col">{e(t["profil"])}</th>'
             + "".join(entete(cols, i, c) for i, c in enumerate(cols))
             + '<td class="fin-tete" aria-hidden="true"></td></tr>')
    o.append('</thead>')
    for gi, g in enumerate(t["groupes"]):
        o.append('<tbody class="grp">')
        if gi > 0:
            o.append(f'<tr class="sep" aria-hidden="true"><td colspan="{N + 3}"></td></tr>')
        for li, l in enumerate(g["lignes"]):
            r = ['<tr>']
            if li == 0:
                r.append(f'<th scope="rowgroup" rowspan="{len(g["lignes"])}" class="g"><span>{e(g["titre"])}</span></th>')
            renvoi = data.RENVOI_LIBELLE.get(l["id"])
            r.append(f'<th scope="row" class="lib">{e(l["libelle"])}{fn([renvoi], "fnl") if renvoi else ""}</th>')
            for i, c in enumerate(cols):
                v, lettres = cellule(l["c"].get(c["id"], ""))
                r.append(f'<td class="{couleur(cols, i, c)}">{v}{fn(lettres)}</td>')
            r.append('<td class="fin"></td></tr>')
            o.append("".join(r))
        o.append('</tbody>')
    o.append('</table>')
    return "\n".join(o)


def legende():
    o = ['<div class="legende" id="ad-legende">', '<p class="l-titre">LÉGENDE:</p>',
         '<p>O = L\'utilisation de cette molécule est particulièrement avantageuse pour ce patient ou les données probantes démontrent '
         'une efficacité dans ce sous-groupe</p>',
         '<p>X&nbsp; = L\'utilisation de cette molécule est désavantageuse, non recommandée ou contre-indiquée pour ce type de patient</p>',
         '<p>OO = avantage marqué (prophylaxie : « devrait être considéré » selon l\'INESSS, O = « pourrait être considéré »; crise : option '
         'à privilégier) · XX = contre-indiqué (monographie canadienne), recommandation forte contre ou risque grave · case vide = neutre, '
         'peu ou pas de données</p>',
         '<p>Deux tableaux, mêmes lignes : 1. traitement de la <b>crise</b> (AINS et acétaminophène en bleu, triptans en lilas, association '
         'et gépants en vert, antiémétiques en appoint en gris); 2. traitement <b>prophylactique</b> (1re ligne en bleu, 1re ligne au besoin '
         'en lilas, produits de santé naturels en vert, 2e ligne en jaune). Seules les lignes utiles à un tableau y figurent. Adulte; '
         'grossesse et allaitement hors du cadre. Cotes établies d\'abord à partir de l\'outil de l\'INESSS « Traitement de la migraine chez '
         'l\'adulte » (septembre 2025, révisé le 29 janvier 2026). Toutes les molécules sont commercialisées au Canada; non inscrits à la '
         'Liste des médicaments de la RAMQ : frovatriptan, naproxène sodique, poudre de diclofénac, naproxène-sumatriptan, gépants de crise, '
         'mémantine (migraine), produits de santé naturels, érénumab et onabotulinumtoxinA (renvoi p; vérifier la Liste en vigueur). Voir aussi '
         'les tableaux des <a href="/antidepresseurs/">antidépresseurs</a> et de la <a href="/douleur/">douleur</a>.</p>']
    for k, t in data.RENVOIS:
        o.append(f'<p class="renvoi"><span class="rl">{k}</span> = {e(t)}</p>')
    # Visible : les cotes en une ligne. La légende complète et les renvois se déplient d'un toucher
    # (ouverts dans le guide PDF : tableau.py; et à l'impression : /morand/impression.js).
    court = ('<p class="l-court"><b>OO</b> avantage marqué · <b>O</b> avantageux · <b>X</b> désavantageux · '
             '<b>XX</b> contre-indiqué · case vide : neutre</p>')
    return "\n".join(o[:2] + [court, '<details class="l-plus"><summary>Légende et renvois</summary>'] + o[2:] + ['</details>', '</div>'])


def references():
    cles = refs.ordre_alpha()
    lien = lambda k: (f' — <a href="{refs.LIENS[k]}" type="application/pdf">PDF</a>' if k in refs.LIENS else "")
    li = "\n".join(f'<li>{e(refs.REFS[k][1])}{lien(k)}</li>' for k in cles)
    return (f'<section class="refs" aria-labelledby="ad-refs"><h2 id="ad-refs">Références</h2>\n<ol>\n{li}\n</ol></section>')


def page():
    titre = "Individualiser le traitement de la migraine (2026)"
    feuilles = "\n".join(f'<div class="defile" tabindex="0" role="region" aria-label="{e(t["titre"].capitalize())}"><div class="feuille f-{t["id"]}">\n{table(t)}\n</div></div>' for t in TABLES)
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
<title>{titre}</title>
<meta name="description" content="Tableaux d'aide au choix d'un traitement de la migraine chez l'adulte selon le profil des crises et du patient (version 2026, Canada, statut RAMQ), fondés sur l'outil de l'INESSS : traitement de la crise (AINS, triptans, gépants, antiémétiques) et prophylaxie (antihypertenseurs, antidépresseurs, anticonvulsivants, produits de santé naturels, 2e ligne), légende, renvois et références.">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="stylesheet" href="/migraine/migraine.css">
<script src="/morand/impression.js" defer></script>
</head>
<body>
<main class="cadre">
<nav class="fil" aria-label="Fil d'Ariane"><a href="/guides/">Guide Morand</a> › <a href="/guides/aide-decision/">Aide à la décision</a></nav>
<h1 class="cache">{titre} — Philippe Teboul M.D., décembre 2026</h1>
{feuilles}
<div class="bas">
{legende()}
<p class="guide"><a href="/migraine/choix/"><strong>Outil d'aide à la décision</strong> — cochez le profil des crises, l'indication de
prophylaxie et les caractéristiques du patient et obtenez un plan suggéré : traitement de la crise (± AINS ± antiémétique), Rx d'entretien
et produits de santé naturels (riboflavine, magnésium, coenzyme Q10), avec le statut RAMQ, la posologie, les interactions à l'intérieur
du plan et les mises en garde de chacun.</a></p>
<p class="guide"><a href="{PDF}" type="application/pdf"><strong>Guide détaillé 2026 (PDF)</strong> — méthode et sources (outil et rapport
de l'INESSS 2025-2026), justification de chaque ligne avec ses références, principes de traitement (crise, prophylaxie, associations,
céphalée médicamenteuse) et fiche posologique de chacune des {len(data.COLS)} molécules : dose de départ, paliers, dose habituelle, dose
maximale, ajustements (personne âgée, insuffisance hépatique ou rénale), couverture RAMQ et associations.</a></p>
<aside class="source" aria-labelledby="ad-source"><p><strong id="ad-source">Méthode du tableau d'Eric Teboul M.D.</strong>
Ces tableaux appliquent à la migraine la méthode, la présentation et la légende du tableau « Individualiser le traitement par
antidépresseur » d'Eric Teboul M.D. (mai 2017). Les cotes reprennent d'abord l'outil clinique de l'INESSS « Traitement de la migraine
chez l'adulte » (septembre 2025, révisé le 29 janvier 2026) et son rapport en soutien; les monographies canadiennes et les lignes
directrices citées complètent les lignes que l'INESSS ne couvre pas (migraine menstruelle, interactions, insuffisance rénale ou
hépatique).</p>
<p><a href="{refs.TABLEAU_2017}" type="application/pdf">Consulter le tableau original d'Eric Teboul, mai 2017 (PDF)</a></p></aside>
{references()}
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni l'outil de
l'INESSS, ni les monographies canadiennes, ni la Liste des médicaments de la RAMQ en vigueur. Version de décembre 2026.</p>
</div>
</main>
</body>
</html>
"""


def zooms():
    """Paliers de zoom : le plus large des tableaux tient dans la fenêtre de 2049 à 950 px de large."""
    o = []
    for bp in range(2049, 950, -100):
        z = min(1, (bp - 99 - 36) / LARGEUR)
        o.append(f"@media (max-width: {bp}px) {{ .feuille, .bas {{ zoom: {math.floor(z * 100) / 100:.2f}; }} }}")
    return "\n".join(o)


def css():
    larg = "\n".join(f".f-{t['id']}, .t-{t['id']} {{ width: {t['L']}px; }}" for t in TABLES)
    larg_m = "\n".join(f"  .f-{t['id']}, .t-{t['id']} {{ width: {t['LM']}px; }}" for t in TABLES)
    impr = "\n".join(f"  .f-{t['id']} {{ zoom: {math.floor(1000 * 1010 / t['L']) / 1000:.3f}; }}" for t in TABLES)
    s = f"""/* Individualiser le traitement de la migraine — 2026. Reprend le style du tableau des antidépresseurs (mai 2017). */
:root {{ color-scheme: light; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; background: #fff; color: #000; }}
body {{ font: 13px/1.25 Arial, "Liberation Sans", Helvetica, sans-serif; }}
.cadre {{ padding: 16px; }}
/* Retour au Guide, aligné sur le bord gauche du tableau ; ne s'imprime pas. */
@media screen {{ .cadre {{ width: fit-content; max-width: 100%; margin: 0 auto; }} }}
.fil {{ margin: 0 0 8px; color: #595959; font-size: 12px; line-height: 1.5; }}
@media (min-width: 950px) {{ .fil {{ width: calc(100% * 1566 / 2016); margin: 0 auto 8px; }} }}   /* le tableau de la crise, plus étroit et centré */
.fil a {{ display: inline-block; padding: 4px 0; color: inherit; text-decoration: none; }}
.fil a:hover {{ color: #000; text-decoration: underline; }}
.defile {{ overflow-x: auto; }}
.defile:focus-visible {{ outline: 2px solid currentColor; outline-offset: 4px; }}
.defile + .defile {{ margin-top: 22px; }}
.feuille {{ margin: 0 auto; }}
.bas {{ width: {LARGEUR}px; margin: 0 auto; }}
{larg}
.cache {{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }}

/* ---------------------------------------------------------------- tableaux */
.ad {{ table-layout: fixed; border-collapse: collapse; border-spacing: 0; }}
.c-grp {{ width: {G}px; }} .c-lib {{ width: {LB}px; }} .c-m {{ width: {W}px; }} .c-fin {{ width: {FIN}px; }}
.ad th, .ad td {{ border: 1px solid #000; padding: 0; font-weight: normal; }}
.ad tbody td, .ad tbody th {{ height: 20px; }}
.ad td {{ text-align: center; position: relative; white-space: nowrap; }}
.cy {{ background: {CYAN}; }} .bl {{ background: {BLEU}; }} .l1 {{ background: {LILAS1}; }} .l2 {{ background: {LILAS2}; }}
.v1 {{ background: {VERT1}; }} .v2 {{ background: {VERT2}; }} .j1 {{ background: {JAUNE1}; }} .j2 {{ background: {JAUNE2}; }}
.g1 {{ background: {GRIS1}; }} .g2 {{ background: {GRIS2}; }}
.ad tbody td.debut {{ border-left-width: 2px; }}

/* rangée du titre */
.titre td, .titre th {{ height: 22px; border-width: 2px 1px; background: #fff; text-align: left; padding: 0 3px; }}
.titre th:first-child {{ border-left-width: 2px; }}
.t-titre {{ background: {VERT} !important; font-weight: bold !important; }}
.t-auteur {{ float: right; font-weight: normal; padding-right: 4px; }}
.titre td.t-fin {{ border-right-width: 2px; }}
.titre td.t-bloc {{ text-align: center; font-size: 10px; font-weight: bold; letter-spacing: .02em; border-left-width: 2px;
  white-space: nowrap; overflow: hidden; }}
.titre td.b-ains, .titre td.b-p1 {{ background: {CYAN}; }} .titre td.b-trip, .titre td.b-p1b {{ background: {LILAS1}; }}
.titre td.b-nouv, .titre td.b-psn {{ background: {VERT1}; }} .titre td.b-antiem {{ background: {GRIS1}; }}
.titre td.b-p2 {{ background: {JAUNE2}; }}
.titre td.t-bloc .fnl {{ vertical-align: 2px; }}

/* en-têtes inclinés */
.tetes th, .tetes td {{ height: {H}px; }}
.profil {{ background: {ORANGE}; text-align: center; border-left-width: 2px !important; border-right-width: 0 !important; }}
.tetes .m {{ position: relative; border-width: 0 0 1px 0; background: transparent; vertical-align: bottom; }}
.tetes .m.premier {{ background: linear-gradient(to top left, transparent 50%, {ORANGE} 50%); }}
.pg {{ position: absolute; left: 0; bottom: 0; width: {W}px; height: {H}px; transform-origin: 0 100%;
  transform: skewX(-{A:.3f}deg); border-left: 1px solid #000; z-index: 1; }}
.tetes .cy .pg {{ background: {CYAN}; }} .tetes .bl .pg {{ background: {BLEU}; }}
.tetes .l1 .pg {{ background: {LILAS1}; }} .tetes .l2 .pg {{ background: {LILAS2}; }}
.tetes .v1 .pg {{ background: {VERT1}; }} .tetes .v2 .pg {{ background: {VERT2}; }}
.tetes .j1 .pg {{ background: {JAUNE1}; }} .tetes .j2 .pg {{ background: {JAUNE2}; }}
.tetes .g1 .pg {{ background: {GRIS1}; }} .tetes .g2 .pg {{ background: {GRIS2}; }}
.tetes .debut .pg {{ border-left-width: 2px; }}
.tetes .m:nth-last-child(2) .pg {{ border-right: 1px solid #000; }}
.tetes .m {{ background-color: transparent !important; }}
.tx {{ position: absolute; left: {X0:.1f}px; bottom: 0; z-index: 2; transform-origin: 0 100%;
  transform: rotate(-{T:.3f}deg) translateX(5px); white-space: nowrap; text-align: left; line-height: 15px; }}
.tx > span {{ display: block; }}
.dci {{ font-size: 13px; }} .dci.petit {{ font-size: 11px; }}
.mq {{ font-size: 13px; }}
.fnh {{ display: inline-block; margin-left: 3px; padding: 0 2px; background: #fff; color: {ROUGE}; font-size: 12px; line-height: 12px;
  transform: rotate({T:.3f}deg); }}
.fin-tete {{ border-width: 2px 2px 1px 0 !important; border-top: 0 !important; background: #fff; }}
.tetes th.profil {{ border-top: 0; }}

/* groupes, libellés et cases */
.g {{ background: {ORANGE}; text-align: center; padding: 0 8px !important; line-height: 1.55; border-left-width: 2px !important; }}
.lib {{ background: {ORANGE}; text-align: right; padding: 0 2px 0 0 !important; white-space: nowrap; overflow: hidden; }}
.fin {{ background: #fff; border-right-width: 2px !important; }}
.fn {{ position: absolute; top: -3px; right: 2px; background: #fff; color: {ROUGE}; font-size: 12px; line-height: 13px; padding: 0 2px; }}
.fnl {{ display: inline-block; margin-left: 3px; background: #fff; color: {ROUGE}; font-size: 12px; line-height: 13px; padding: 0 2px;
  vertical-align: 3px; }}
.sep td {{ height: 6px !important; background: #fff; border-left-width: 2px; border-right-width: 2px; border-top: 2px solid #000;
  border-bottom: 2px solid #000; }}
.ad tbody:last-child tr:last-child > * {{ border-bottom-width: 2px; }}

/* ---------------------------------------------------------------- légende */
.legende {{ background: {VERT}; padding: 4px 6px 6px; margin-top: 22px; }}
.legende p {{ margin: 0 0 3px; padding-left: 1.6em; text-indent: -1.6em; }}
.legende .l-titre {{ font-weight: bold; margin-bottom: 2px; }}
.legende .renvoi {{ padding-left: 2.2em; text-indent: -2.2em; }}
.legende .l-court {{ margin-bottom: 4px; }}
.legende .l-plus > summary {{ padding: 4px 0; color: #0B3D91; font-weight: bold; cursor: pointer; }}
.legende .l-plus[open] > summary {{ margin-bottom: 3px; }}
.legende a {{ color: #0B3D91; font-weight: bold; }}

/* ---------------------------------------------------------------- guide PDF, références, avis */
.guide {{ margin: 14px 0 10px; }}
.guide a {{ display: block; padding: 10px 14px; border: 2px solid #000; background: {CYAN}; color: #000; text-decoration: none;
  font-size: 14px; line-height: 1.4; }}
.guide a:hover, .guide a:focus-visible {{ background: {BLEU}; }}
.guide a:focus-visible {{ outline: 3px solid #000; outline-offset: 2px; }}
.source {{ margin: 16px 0 10px; padding: 10px 14px; border: 2px solid #000; border-left-width: 8px; background: {VERT}; font-size: 14px; line-height: 1.45; }}
.source p {{ margin: 0; }}
.source p + p {{ margin-top: 6px; }}
.source a {{ color: #0B3D91; font-weight: bold; }}
.source a:focus-visible {{ outline: 3px solid #000; outline-offset: 2px; }}
.refs h2 {{ font-size: 14px; margin: 16px 0 6px; }}
.refs ol {{ margin: 0; padding-left: 2.6em; columns: 2; column-gap: 28px; font-size: 11px; line-height: 1.35; }}
.refs li {{ margin: 0 0 3px; break-inside: avoid; }}
.avis {{ font-size: 11px; color: #333; border-top: 1px solid #999; padding-top: 6px; margin: 14px 0 0; }}

/* ---------------------------------------------------------------- mise à l'échelle selon l'écran */
{zooms()}
/* téléphone et tablette : les tableaux défilent à l'horizontale, les libellés restent visibles à gauche */
@media (max-width: 949px) {{
  .cadre {{ padding: 10px; }}
  .feuille, .bas {{ zoom: 1; }}
{larg_m}
  .bas {{ width: auto; }}
  .c-grp {{ width: {GM}px; }} .c-lib {{ width: {LBM}px; }}
  .t-auteur {{ display: none; }}
  .g {{ padding: 4px 0 !important; }}
  .g span {{ display: inline-block; writing-mode: vertical-rl; transform: rotate(180deg); font-size: 9.5px; line-height: 1.15; }}
  .lib {{ position: sticky; left: 0; z-index: 4; white-space: normal; font-size: 11.5px; line-height: 1.2; padding: 2px 3px !important;
    box-shadow: 1px 0 0 #000; }}
  .refs ol {{ columns: 1; padding-left: 2.2em; }}
}}

/* ---------------------------------------------------------------- impression : lettre paysage, un tableau par page */
@page {{ size: letter landscape; margin: 7mm; }}
@media print {{
  .fil {{ display: none; }}
  .legende .l-plus > summary {{ display: none; }}
  * {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  .cadre {{ padding: 0; overflow: visible; }}
{impr}
  .bas {{ width: auto; zoom: .85; }}
  .defile {{ overflow: visible; }}
  .defile + .defile {{ break-before: page; margin-top: 0; }}
  .ad, .legende {{ break-inside: avoid; }}
  .guide a {{ border-width: 1px; }}
  .ad th, .ad td {{ border-width: 1.6px; }}
  .tetes .m {{ border-width: 0 0 1.6px 0; }}
  .pg {{ border-left-width: 1.6px; }}
  .tetes .m:nth-last-child(2) .pg {{ border-right-width: 1.6px; }}
}}
"""
    return s


if __name__ == "__main__":
    os.makedirs(SORTIE, exist_ok=True)
    open(os.path.join(SORTIE, "index.html"), "w", encoding="utf-8").write(page())
    open(os.path.join(SORTIE, "migraine.css"), "w", encoding="utf-8").write(css())
    print("ok", [(t["id"], t["L"], sum(len(g["lignes"]) for g in t["groupes"])) for t in TABLES], round(A, 2), round(X0, 1))
