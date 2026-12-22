# -*- coding: utf-8 -*-
"""Génère /contraception/index.html et contraception.css à partir de data.py et refs.py (même présentation que le tableau des antidépresseurs)."""
import html, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import data, refs

SORTIE = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "contraception"))
PDF = "/contraception/guide-contraception-2026.pdf"

# ------------------------------------------------------------------ géométrie (px, échelle 1)
W = 50            # colonne de molécule
H = 200           # hauteur de la rangée d'en-têtes inclinés (noms longs : médroxyprogestérone, norgestimate)
G = 150           # colonne des groupes
LB = 640          # colonne des libellés
FIN = 56          # colonne blanche finale (reçoit le débord du dernier en-tête)
N = len(data.COLS)
LARGEUR = G + LB + N * W + FIN
GM, LBM = 30, 200                        # téléphone : groupes à la verticale, libellés sur 2 lignes
LARGEUR_M = GM + LBM + N * W + FIN
A = math.degrees(math.atan(W / H))      # inclinaison des parallélogrammes
T = 90 - A                              # rotation du texte
HT = 30                                  # hauteur des deux lignes de texte
X0 = W / 2 + (HT / 2) / math.sin(math.radians(T))

# Couleurs du tableau de 2017 (échantillonnées) et teintes plus foncées pour les ajouts.
CYAN, BLEU, ORANGE, VERT, ROUGE = "#CCFFFF", "#99CCFF", "#FFCC99", "#CCFFCC", "#BE1F2C"
NOUV1, NOUV2 = "#8DB4E2", "#B8CCE4"          # progestatif seul
VERT1, VERT2 = "#D9F2C4", "#BFE6A3"          # pilules combinées
JAUNE1, JAUNE2 = "#FFF4BF", "#FFE699"        # combinés non oraux
PREFIXE = {"ldar": ("cy", "bl"), "prog": ("n1", "n2"), "nono": ("j1", "j2"), "coc": ("v1", "v2")}


def couleur(i, c):
    """Couleurs alternées dans chaque bloc; « debut » trace un filet plus épais à gauche du premier de chaque bloc."""
    du_bloc = [x["id"] for x in data.COLS if x["bloc"] == c["bloc"]]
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


def entete(i, c):
    dci = e(c["dci"])
    petit = ""
    l1 = f'<span class="dci{petit}">{dci}{fn([c["fn_dci"]], "fnh") if c["fn_dci"] else ""}</span>'
    l2 = f'<span class="mq">{e(c["marque"])}{fn([c["fn_marque"]], "fnh") if c["fn_marque"] else ""}</span>'
    return (f'<th scope="col" class="m {couleur(i, c)}{" premier" if i == 0 else ""}">'
            f'<span class="pg" aria-hidden="true"></span><span class="tx">{l1}{l2}</span></th>')


def table():
    o = []
    o.append('<table class="ad con" aria-describedby="ad-legende">')
    o.append('<colgroup><col class="c-grp"><col class="c-lib">' + '<col class="c-m">' * N + '<col class="c-fin"></colgroup>')
    o.append('<thead>')
    # rangée du titre (comme en 2017 : titre, case vide, auteur sur 3 colonnes, date sur 2, cases vides)
    n = {b: sum(1 for c in data.COLS if c["bloc"] == b) for b in data.BLOCS}
    t = ['<tr class="titre"><th colspan="2" class="t-titre" scope="colgroup">INDIVIDUALISER LA CONTRACEPTION'
         '<span class="t-sig">Philippe Teboul M.D. · décembre 2026</span></th>']
    t.append(f'<td colspan="{n["ldar"]}" class="t-bloc t-ldar">LONGUE DURÉE</td>')
    t.append(f'<td colspan="{n["prog"]}" class="t-bloc t-prog">PROGESTATIF SEUL</td>')
    t.append(f'<td colspan="{n["nono"]}" class="t-bloc t-nono">NON ORAUX</td>')
    t.append(f'<td colspan="{n["coc"]}" class="t-bloc t-coc">PILULES COMBINÉES</td>')
    t.append('<td class="t-fin"></td></tr>')
    o.append("".join(t))
    o.append('<tr class="tetes"><th colspan="2" class="profil" scope="col">PRÉFÉRENCES ET ANTÉCÉDENTS DE LA PATIENTE</th>'
             + "".join(entete(i, c) for i, c in enumerate(data.COLS))
             + '<td class="fin-tete" aria-hidden="true"></td></tr>')
    o.append('</thead>')
    for gi, g in enumerate(data.GROUPES):
        o.append(f'<tbody class="grp">')
        if gi > 0:
            o.append(f'<tr class="sep" aria-hidden="true"><td colspan="{N + 3}"></td></tr>')
        for li, l in enumerate(g["lignes"]):
            r = ['<tr>']
            if li == 0:
                r.append(f'<th scope="rowgroup" rowspan="{len(g["lignes"])}" class="g"><span>{e(g["titre"])}</span></th>')
            renvoi = data.RENVOI_LIBELLE.get(l["id"])
            r.append(f'<th scope="row" class="lib">{e(l["libelle"])}{fn([renvoi], "fnl") if renvoi else ""}</th>')
            for i, c in enumerate(data.COLS):
                v, lettres = cellule(l["c"].get(c["id"], ""))
                r.append(f'<td class="{couleur(i, c)}">{v}{fn(lettres)}</td>')
            r.append('<td class="fin"></td></tr>')
            o.append("".join(r))
        o.append('</tbody>')
    o.append('</table>')
    return "\n".join(o)


def legende():
    o = ['<div class="legende" id="ad-legende">', '<p class="l-titre">LÉGENDE:</p>',
         '<p>O = L\'utilisation de cette méthode est particulièrement avantageuse pour cette patiente ou les données probantes démontrent '
         'un bénéfice dans ce sous-groupe</p>',
         '<p>X&nbsp; = L\'utilisation de cette méthode est désavantageuse, non recommandée ou contre-indiquée pour cette patiente</p>',
         '<p>OO = avantage marqué (bénéfice recherché avec indication canadienne, ou méthode de 1re intention pour cette préférence) · '
         'XX = contre-indiqué : catégorie 4 des critères d\'admissibilité médicale (INSPQ 2024; U.S. MEC 2024) ou contre-indication de la '
         'monographie canadienne · X = catégorie 3 (risques supérieurs aux avantages) ou 2 (avantages généralement supérieurs aux risques), '
         'préférence ou désavantage · case vide = catégorie 1, neutre ou données insuffisantes</p>',
         '<p>Blocs de colonnes : longue durée, DIU et implant (bleu); progestatif seul, injection et pilules (bleu foncé); contraceptifs '
         'combinés non oraux, timbre et anneau (jaune); pilules combinées, du lévonorgestrel à l\'estétrol (vert). Contraception réversible '
         'seulement : la contraception d\'urgence, les méthodes barrières et la stérilisation ne sont pas cotées; aucune méthode du tableau '
         'ne protège des ITS (condom). Tous les produits sont commercialisés au Canada en décembre 2026; toutes les méthodes hormonales sont '
         'inscrites à la Liste des médicaments de la RAMQ, le DIU au cuivre n\'est pas remboursé (renvoi h; vérifier la Liste en '
         'vigueur).</p>']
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
    titre = "Individualiser la contraception (2026)"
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
<meta name="description" content="Tableau d'aide au choix d'une méthode contraceptive réversible selon les préférences et les antécédents de la patiente (version 2026, Canada, statut RAMQ) : avantages, désavantages et contre-indications de 16 méthodes — DIU au cuivre et au lévonorgestrel, implant, injection, pilules à progestatif seul, timbre, anneau et 7 pilules combinées —, légende, renvois et références.">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/morand/icone.svg" type="image/svg+xml">
<link rel="icon" href="/morand/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/morand/apple-touch-icon.png">
<link rel="stylesheet" href="/contraception/contraception.css">
<script src="/morand/impression.js" defer></script>
</head>
<body>
<main class="cadre">
<nav class="fil" aria-label="Fil d'Ariane"><a href="/guides/">Guide Morand</a> › <a href="/guides/aide-decision/">Aide à la décision</a></nav>
<h1 class="cache">{titre} — Philippe Teboul M.D., décembre 2026</h1>
<div class="defile" tabindex="0" role="region" aria-label="{titre}"><div class="feuille">
{table()}
</div></div>
<div class="bas">
{legende()}
<p class="guide"><a href="/contraception/choix/"><strong>Outil d'aide à la décision</strong> — cochez les préférences et les
antécédents de la patiente et obtenez les 5 méthodes les mieux adaptées selon ce tableau, puis la pilule combinée la plus appropriée et son
schéma (cyclique ou continu), avec les contre-indications, le statut RAMQ et la conduite à tenir pour commencer et en cas d'oubli.</a></p>
<p class="guide"><a href="{PDF}" type="application/pdf"><strong>Guide détaillé 2026 (PDF)</strong> — méthode et sources, justification de
chaque ligne avec ses références (critères d'admissibilité médicale, monographies canadiennes), principes de prescription (counseling,
démarrage, choix de la pilule, schéma continu, oublis) et fiche de chacune des 16 méthodes : efficacité, durée, début, oubli, saignements,
retour de la fertilité, contre-indications, couverture RAMQ et place.</a></p>
<aside class="source" aria-labelledby="ad-source"><p><strong id="ad-source">Méthode du tableau d'Eric Teboul M.D.</strong>
Ce tableau applique à la contraception la méthode, la présentation et la légende du tableau « Individualiser le traitement par
antidépresseur » d'Eric Teboul M.D. (mai 2017). Les méthodes, les cotes, les renvois et les références sont établis pour décembre 2026;
les préférences de la patiente viennent en tête, suivies de ses antécédents.</p>
<p><a href="{refs.TABLEAU_2017}" type="application/pdf">Consulter le tableau original d'Eric Teboul, mai 2017 (PDF)</a></p></aside>
{references()}
<p class="avis">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni les
monographies canadiennes, ni la Liste des médicaments de la RAMQ en vigueur. Version de décembre 2026.</p>
</div>
</main>
</body>
</html>
"""


def zooms():
    """Paliers de zoom : le tableau tient dans la fenêtre de 1949 à 950 px de large."""
    o = []
    for bp in range(1949, 950, -100):
        # palier [bp - 99, bp] : calculé sur sa borne basse, moins les marges du cadre (2 × 16 px) et la bordure
        z = min(1, (bp - 99 - 36) / LARGEUR)
        o.append(f"@media (max-width: {bp}px) {{ .feuille, .bas {{ zoom: {math.floor(z * 100) / 100:.2f}; }} }}")
    return "\n".join(o)


def css():
    s = f"""/* Individualiser la contraception — 2026. Reprend le style du tableau des antidépresseurs (mai 2017). */
:root {{ color-scheme: light; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; background: #fff; color: #000; }}
body {{ font: 13px/1.25 Arial, "Liberation Sans", Helvetica, sans-serif; }}
.cadre {{ padding: 16px; }}
/* Retour au Guide, aligné sur le bord gauche du tableau ; ne s'imprime pas. */
@media screen {{ .cadre {{ width: fit-content; max-width: 100%; margin: 0 auto; }} }}
.fil {{ margin: 0 0 8px; color: #595959; font-size: 12px; line-height: 1.5; }}
.fil a {{ display: inline-block; padding: 4px 0; color: inherit; text-decoration: none; }}
.fil a:hover {{ color: #000; text-decoration: underline; }}
.defile {{ overflow-x: auto; }}
.defile:focus-visible {{ outline: 2px solid currentColor; outline-offset: 4px; }}
.feuille, .bas {{ width: {LARGEUR}px; margin: 0 auto; }}
.cache {{ position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }}

/* ---------------------------------------------------------------- tableau */
.ad {{ width: {LARGEUR}px; table-layout: fixed; border-collapse: collapse; border-spacing: 0; }}
.c-grp {{ width: {G}px; }} .c-lib {{ width: {LB}px; }} .c-m {{ width: {W}px; }} .c-fin {{ width: {FIN}px; }}
.ad th, .ad td {{ border: 1px solid #000; padding: 0; font-weight: normal; }}
.ad tbody td, .ad tbody th {{ height: 20px; }}
.ad td {{ text-align: center; position: relative; white-space: nowrap; }}
.cy {{ background: {CYAN}; }} .bl {{ background: {BLEU}; }} .n1 {{ background: {NOUV1}; }} .n2 {{ background: {NOUV2}; }}
.v1 {{ background: {VERT1}; }} .v2 {{ background: {VERT2}; }} .j1 {{ background: {JAUNE1}; }} .j2 {{ background: {JAUNE2}; }}
.ad tbody td.debut {{ border-left-width: 2px; }}

/* rangée du titre */
.titre td, .titre th {{ height: 22px; border-width: 2px 1px; background: #fff; text-align: left; padding: 0 3px; }}
.titre th:first-child {{ border-left-width: 2px; }}
.t-titre {{ background: {VERT} !important; font-weight: bold !important; }}
.titre td.t-fin {{ border-right-width: 2px; }}
.titre td.t-bloc {{ text-align: center; font-size: 10.5px; font-weight: bold; letter-spacing: .02em; border-left-width: 2px; }}
.titre td.t-ldar {{ background: {BLEU}; }} .titre td.t-prog {{ background: {NOUV2}; }} .titre td.t-nono {{ background: {JAUNE2}; }}
.titre td.t-coc {{ background: {VERT1}; }}
.t-sig {{ float: right; font-weight: normal; padding-right: 4px; }}
.titre td.t-bloc .fnl {{ vertical-align: 2px; }}

/* en-têtes inclinés */
.tetes th, .tetes td {{ height: {H}px; }}
.profil {{ background: {ORANGE}; text-align: center; border-left-width: 2px !important; border-right-width: 0 !important; }}
.tetes .m {{ position: relative; border-width: 0 0 1px 0; background: transparent; vertical-align: bottom; }}
.tetes .m.premier {{ background: linear-gradient(to top left, transparent 50%, {ORANGE} 50%); }}
.pg {{ position: absolute; left: 0; bottom: 0; width: {W}px; height: {H}px; transform-origin: 0 100%;
  transform: skewX(-{A:.3f}deg); border-left: 1px solid #000; z-index: 1; }}
.tetes .cy .pg {{ background: {CYAN}; }} .tetes .bl .pg {{ background: {BLEU}; }}
.tetes .n1 .pg {{ background: {NOUV1}; }} .tetes .n2 .pg {{ background: {NOUV2}; }}
.tetes .v1 .pg {{ background: {VERT1}; }} .tetes .v2 .pg {{ background: {VERT2}; }}
.tetes .j1 .pg {{ background: {JAUNE1}; }} .tetes .j2 .pg {{ background: {JAUNE2}; }}
.tetes .debut .pg {{ border-left-width: 2px; }}
.tetes .m:nth-last-child(2) .pg {{ border-right: 1px solid #000; }}
.tetes .m {{ background-color: transparent !important; }}
.tx {{ position: absolute; left: {X0:.1f}px; bottom: 0; z-index: 2; transform-origin: 0 100%;
  transform: rotate(-{T:.3f}deg) translateX(5px); white-space: nowrap; text-align: left; line-height: 15px; }}
.tx > span {{ display: block; }}
.dci {{ font-size: 13px; }} .dci.petit {{ font-size: 11px; }} .dci small {{ font-size: 9.5px; }}
.mq {{ font-size: 14px; }}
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
.legende {{ background: {VERT}; padding: 4px 6px 6px; }}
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
/* téléphone et tablette : le tableau défile à l'horizontale, les libellés restent visibles à gauche */
@media (max-width: 949px) {{
  .cadre {{ padding: 10px; }}
  .feuille, .bas {{ zoom: 1; }}
  .feuille, .ad {{ width: {LARGEUR_M}px; }}
  .bas {{ width: auto; }}
  .c-grp {{ width: {GM}px; }} .c-lib {{ width: {LBM}px; }}
  .g {{ padding: 4px 0 !important; }}
  .g span {{ display: inline-block; writing-mode: vertical-rl; transform: rotate(180deg); font-size: 9.5px; line-height: 1.15; }}
  .lib {{ position: sticky; left: 0; z-index: 4; white-space: normal; font-size: 11.5px; line-height: 1.2; padding: 2px 3px !important;
    box-shadow: 1px 0 0 #000; }}
  .refs ol {{ columns: 1; padding-left: 2.2em; }}
}}

/* ---------------------------------------------------------------- impression : lettre paysage */
@page {{ size: letter landscape; margin: 7mm; }}
@media print {{
  .fil {{ display: none; }}
  .legende .l-plus > summary {{ display: none; }}
  * {{ -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  .cadre {{ padding: 0; overflow: visible; }}
  .feuille, .bas {{ zoom: {math.floor(1000 * 1010 / LARGEUR) / 1000:.3f}; }}
  .defile {{ overflow: visible; }}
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
    open(os.path.join(SORTIE, "contraception.css"), "w", encoding="utf-8").write(css())
    print("ok", LARGEUR, round(A, 2), round(X0, 1))
