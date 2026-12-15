# -*- coding: utf-8 -*-
"""Guide détaillé 2026 du suivi de grossesse (HTML -> PDF). Parties : méthode et sources, checklist par âge gestationnel,
questions de la visite et conduites, seuils de l'examen, plaintes courantes et expositions, antécédents et leur effet, références.
Tout le contenu vient de data.py, comme l'outil /grossesse/."""
import html, json, os, sys, tempfile
from collections import OrderedDict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

OUT = os.environ.get("GRO_TMP") or os.path.join(tempfile.gettempdir(), "grossesse-guide")
os.makedirs(OUT, exist_ok=True)
e = lambda s: html.escape(s, quote=True)
SITE = "https://www.morand.org"
FIN = data.FIN

# Périodes de la partie 2 : (titre, filtre)
PERIODES = [
    ("Première visite, quel que soit l'âge gestationnel", lambda i: i["types"] == ["init"]),
    ("Début de grossesse (fenêtre ouverte avant 14 sem)", lambda i: "suivi" in i["types"] and i["debut"] < 14 and i["fin"] < FIN),
    ("2e trimestre (14 à 23 6/7 sem)", lambda i: "suivi" in i["types"] and 14 <= i["debut"] < 24),
    ("De 24 à 28 6/7 sem", lambda i: "suivi" in i["types"] and 24 <= i["debut"] < 29),
    ("De 29 à 36 6/7 sem", lambda i: "suivi" in i["types"] and 29 <= i["debut"] < 37),
    ("37 sem et plus", lambda i: "suivi" in i["types"] and i["debut"] >= 37),
    ("Toute la grossesse, selon le profil", lambda i: "suivi" in i["types"] and i["debut"] < 14 and i["fin"] >= FIN),
    ("Post-partum (vers 6 semaines)", lambda i: i["types"] == ["pp"]),
]
ORDRE_CORPS = [i for _, f in PERIODES for i in data.ITEMS if f(i)]
assert sorted(i["id"] for i in ORDRE_CORPS) == sorted(i["id"] for i in data.ITEMS), "chaque élément doit entrer dans une seule période"

# Références numérotées dans l'ordre de leur première citation.
ORDRE = []
def _cite(lst):
    for s in lst:
        if s not in ORDRE:
            ORDRE.append(s)
for i in ORDRE_CORPS:
    _cite(i["src"])
for q in data.QUESTIONS:
    for lst in q["conduites"].values():
        for c in lst:
            _cite(c["src"])
for x in data.EXAMEN.values():
    _cite(x["src"])
for x in data.INCONFORTS + data.EXPOSITIONS:
    _cite(x[4])
ORDRE += [s for s in data.SOURCES if s not in ORDRE]
NUM = {k: i + 1 for i, k in enumerate(ORDRE)}

CASES = OrderedDict((c[0], c[1]) for _, _, _, items in data.PROFIL for c in items)
CASES.update((c[0], c[1]) for c in data.PROFIL_PP[3])
DER_LIB = {
    "age35": "35 ans ou plus", "age40": "40 ans ou plus", "imc_bas": "IMC < 18,5", "imc25": "IMC de 25 à 29,9", "imc30": "IMC ≥ 30",
    "imc35": "IMC ≥ 35", "imc40": "IMC ≥ 40", "nullipare": "nullipare", "pe_risque": "risque accru de prééclampsie",
    "dg_precoce": "risque élevé de diabète", "atn_moyen": "risque moyen d'ATN", "atn_eleve": "risque élevé d'ATN",
    "tgpni": "accès direct au TGPNI", "a_risque": "grossesse à risque", "saison_grippe": "saison grippale (octobre à avril)",
}
assert set(DER_LIB) == set(data.DERIVES)


def lib(k):
    return DER_LIB.get(k) or CASES[k]


def cond(c):
    t = []
    if c.get("un"):
        t.append(" ou ".join(lib(k) for k in c["un"]))
    if c.get("tous"):
        t.append(" et ".join(lib(k) for k in c["tous"]))
    if c.get("aucun"):
        t.append("sauf " + " ou ".join(lib(k) for k in c["aucun"]))
    return "; ".join(t)


def cites(cles):
    return "[" + ", ".join(str(n) for n in sorted(NUM[k] for k in cles)) + "]"


def borne(x):
    s = int(x + 1e-6)
    r = round((x - s) * 7)
    return str(s) + (" %d/7" % r if r else "")


def fenetre(i):
    if i["types"] == ["pp"]:
        return "Post-partum"
    if i["debut"] > 0 and i["fin"] < FIN:
        return borne(i["debut"]) + " à " + borne(i["fin"]) + " sem"
    if i["fin"] < FIN:
        return "Jusqu'à " + borne(i["fin"]) + " sem"
    if i["debut"] > 0:
        return "Dès " + borne(i["debut"]) + " sem"
    return "Toute la grossesse"


def ligne_item(i):
    pour = cond(i["si"]) if i["si"] else "Toutes"
    if i.get("sauf"):
        pour += " (sauf " + cond(i["sauf"]) + ")"
    det = "<p>" + e(i["texte"]) + "</p>"
    for v in i.get("variantes", []):
        t = v.get("texte") or ""
        det += '<p class="aj"><b>Si ' + e(cond(v["si"])) + "</b> : " + e(v.get("titre", i["titre"])) + (". " + e(t) if t else "") + "</p>"
    vis = "1re visite" if i["types"] == ["init"] else ""
    quand = e(fenetre(i)) + ("<br><i>" + vis + "</i>" if vis else "")
    return ("<tr><td>" + quand + "</td><td>" + e(pour) + "</td><td><b>" + e(i["titre"]) + '</b><br><span class="nt">note : '
            + e(i["note"]) + '</span></td><td class="det">' + det + '</td><td class="rf">' + cites(i["src"]) + "</td></tr>")


def tableau_items(items):
    tete = "".join("<th>" + h + "</th>" for h in ("Quand", "Pour qui", "Élément", "Détails", "Réf."))
    return '<table class="reg"><thead><tr>' + tete + "</tr></thead><tbody>" + "".join(ligne_item(i) for i in items) + "</tbody></table>"


# ------------------------------------------------------------------ parties
def partie1():
    v = data.VISITES
    return f"""
<h1 id="p1"><span>1</span> Méthode et sources</h1>
<h2>1.1 Objet</h2>
<p>Ce guide accompagne l'outil en ligne <a href="{SITE}/grossesse/">www.morand.org/grossesse/</a>, conçu d'abord pour les résidents en
médecine familiale qui suivent des grossesses à faible risque. À partir de l'âge gestationnel (entré directement ou calculé d'après la
DPA ou la DDM), du type de visite et, au besoin, de quelques antécédents, l'outil dresse la <b>checklist de la visite</b>, donne la
<b>conduite</b> quand une réponse aux questions courantes ou une mesure de l'examen est anormale, et rédige une <b>note très brève</b> à
copier au dossier. Le guide réunit les {len(data.ITEMS)} éléments de la checklist, les {len(data.QUESTIONS)} questions et leurs conduites,
les seuils de l'examen, {len(data.INCONFORTS)} plaintes courantes, {len(data.EXPOSITIONS)} expositions et leurs {len(data.SOURCES)} sources.</p>
<h2>1.2 Hiérarchie des sources</h2>
<p>Les documents québécois d'abord :</p>
<ul>
<li>le <b>protocole médical et les ordonnances collectives de suivi conjoint de la grossesse à faible risque</b> du CISSS des Laurentides
(PM-CISSS-107, OC-CISSS-154 et 155, révisés le 16 mars 2026; OC-CISSS-160 pour le saignement du 1er trimestre), qui fixent le contenu des
visites, les analyses par trimestre, le rythme des rendez-vous et les motifs de consultation;</li>
<li>les fiches <b>Périnatalité du Guide des bonnes pratiques en prévention clinique</b> du MSSS (ITSS, acide folique, obésité, tabagisme,
immunisation);</li>
<li>le <b>Programme québécois de dépistage prénatal</b>, le <b>Protocole d'immunisation du Québec</b> et Québec.ca (vaccination pendant
la grossesse, VRS), l'INSPQ (syphilis) et la CNESST (programme Pour une maternité sans danger).</li>
</ul>
<p>Puis les lignes directrices canadiennes : la <b>SOGC</b> (troubles hypertensifs, allo-immunisation Rh D, cholestase gravidique,
streptocoque du groupe B, restriction de croissance, induction, présentation du siège, essai de travail après césarienne, nausées et
vomissements, vulvovaginite), <b>Diabète Canada</b> (2018), le <b>GÉCSSP</b> (dépression périnatale, 2022) et <b>Santé Canada</b> (AINS,
gain de poids). Pour la lévothyroxine, faute de document canadien, l'<b>American Thyroid Association</b> (2017). Quand deux sources
divergent (hépatite C, WinRho entre 8 et 12 sem), la ligne le précise. Le Mémo périnat n'a pas servi de source. Les protocoles
régionaux peuvent différer : suivre celui de votre milieu.</p>
<h2>1.3 Règles de lecture</h2>
<ul>
<li>Âges gestationnels en semaines et septièmes : « 13 6/7 sem » = 13 semaines et 6 jours. Les bornes sont incluses.</li>
<li>Un élément s'affiche tant que sa fenêtre est ouverte : l'outil ne sait pas ce qui a déjà été fait. Le résident passe ce qui est fait.</li>
<li>« 1re visite » ajoute le bilan initial, quel que soit l'âge gestationnel (grossesse vue tardivement comprise). L'outil choisit
« 1re visite » avant 14 sem et « Suivi » ensuite, tant que l'utilisateur n'a pas choisi lui-même.</li>
<li>« À prévoir » : éléments qui commencent d'ici la prochaine visite et le mois suivant.</li>
<li>Rythme des rendez-vous : aux {v[0][2]} semaines jusqu'à {v[0][1]} sem, aux {v[1][2]} semaines jusqu'à {v[1][1]} sem, puis chaque
semaine.</li>
<li>Médicaments : statut RAMQ indiqué lorsqu'il a pu être vérifié (liste de la RAMQ consultée en décembre 2026).</li>
</ul>
<h2>1.4 La note au dossier</h2>
<p>La note est volontairement très brève : âge gestationnel et DPA, âge et parité, antécédents cochés, réponses aux questions sous leur
forme abrégée, examen, éléments cochés comme faits et délai du prochain rendez-vous. Exemple :</p>
<pre>Suivi de grossesse : 30 sem (DPA 2027-03-02). 31 ans, G2P1A0.
BBBB, pas de PL, pas de PS, pas de CU, pas de NoVo, pas de sx PE.
TA 118/72, pds 72 kg, HU 30 cm, BCF 145.
Fait : dcaT, enseignement TPT/PE.
RV 2 sem.</pre>
<p>Abréviations : BBBB, bébé bouge bien; PL, pertes liquidiennes; PS, pertes sanguines; CU, contractions utérines; NoVo, nausées et
vomissements; sx PE, symptômes de prééclampsie; HU, hauteur utérine; BCF, bruits du cœur fœtal; RV, rendez-vous.</p>
<h2>1.5 Hors du cadre</h2>
<p>Grossesse à risque élevé (suivi en obstétrique ou en clinique GARE), travail et accouchement, soins du nouveau-né. L'outil signale
les situations à orienter; il ne remplace ni la supervision ni les ordonnances de votre milieu.</p>
<p class="note">Vérification des sources : {data.MAJ}.</p>
"""


def partie2():
    h = ['<h1 id="p2"><span>2</span> La checklist par âge gestationnel</h1>',
         '<p class="intro">Chaque élément avec sa fenêtre, la population visée (toutes les patientes, ou selon un antécédent ou un '
         "indicateur calculé), le mot repris dans la note quand il est coché, ses détails et ses variantes.</p>"]
    for titre, f in PERIODES:
        items = [i for i in data.ITEMS if f(i)]
        if items:
            h.append('<h2 class="grp">' + e(titre) + "</h2>")
            h.append(tableau_items(items))
    return "\n".join(h)


def partie3():
    h = ['<h1 id="p3"><span>3</span> Questions de la visite et conduites</h1>',
         '<p class="intro">Les questions s\'affichent selon l\'âge gestationnel et le type de visite. Chaque réponse a sa forme '
         "abrégée dans la note; une réponse anormale affiche la conduite correspondant à l'âge gestationnel, avec son degré "
         "d'urgence.</p>",
         '<table class="std"><thead><tr><th>Degré</th><th>Libellé affiché</th></tr></thead><tbody>'
         + "".join("<tr><td>" + k + "</td><td>" + e(v) + "</td></tr>" for k, v in data.NIVEAUX.items()) + "</tbody></table>"]
    for q in data.QUESTIONS:
        quand = "Post-partum" if q["types"] == ["pp"] else ("Dès " + borne(q["debut"]) + " sem" if q["debut"] else "Toute la grossesse")
        if "pp" in q["types"] and q["types"] != ["pp"]:
            quand += " et post-partum"
        h.append('<h2 class="grp">' + e(q["lib"]) + ' <span class="qd">' + e(quand) + "</span></h2>")
        rep = "; ".join(e(o[1]) + " → « " + e(o[2]) + " »" for o in q["opts"])
        lignes = []
        for v, lst in q["conduites"].items():
            o = next(o for o in q["opts"] if o[0] == v)
            for c in lst:
                ag = "Post-partum" if q["types"] == ["pp"] else (
                    borne(c["debut"]) + " à " + borne(c["fin"]) + " sem" if c["fin"] < FIN and c["debut"] > 0 else
                    "Jusqu'à " + borne(c["fin"]) + " sem" if c["fin"] < FIN else
                    "Dès " + borne(c["debut"]) + " sem" if c["debut"] > 0 else "Toute la grossesse")
                lignes.append("<tr><td>" + e(o[1]) + "</td><td>" + e(ag) + "</td><td><b>" + e(data.NIVEAUX[c["niveau"]])
                              + '</b></td><td class="det">' + e(c["texte"]) + '</td><td class="rf">' + cites(c["src"]) + "</td></tr>")
        h.append('<p class="rep"><b>Réponses et note</b> : ' + rep + "</p>")
        h.append('<table class="cq"><thead><tr><th>Réponse</th><th>Âge gestationnel</th><th>Degré</th><th>Conduite</th><th>Réf.</th>'
                 "</tr></thead><tbody>" + "".join(lignes) + "</tbody></table>")
    return "\n".join(h)


EX_QUAND = {
    "ta_severe": "TA ≥ 160/110, à tout moment", "ta_20plus": "TA ≥ 140/90 à 20 sem ou plus", "ta_moins20": "TA ≥ 140/90 avant 20 sem",
    "ta_pp": "TA ≥ 140/90 en post-partum", "bcf": "BCF < 110 ou > 160/min, ou non entendu (0)",
    "hu_bas": "HU ≤ AG − 3 cm, de 24 à 36 6/7 sem", "hu_haut": "HU ≥ AG + 3 cm, de 24 à 36 6/7 sem",
    "hu_imc": "IMC ≥ 40, dès 24 sem", "presentation": "Présentation non céphalique à 36 sem ou plus",
}
assert set(EX_QUAND) == set(data.EXAMEN)


def partie4():
    lignes = "".join("<tr><td>" + e(EX_QUAND[k]) + "</td><td><b>" + e(data.NIVEAUX[x["niveau"]]) + '</b></td><td class="det">'
                     + e(x["texte"]) + '</td><td class="rf">' + cites(x["src"]) + "</td></tr>" for k, x in data.EXAMEN.items())
    return f"""
<h1 id="p4"><span>4</span> Examen : seuils d'alerte</h1>
<p class="intro">L'outil compare les mesures entrées (TA, hauteur utérine, cœur fœtal, présentation à partir de 34 sem) aux seuils
suivants. Le poids va dans la note sans seuil d'alerte.</p>
<table class="cq"><thead><tr><th>Seuil</th><th>Degré</th><th>Conduite</th><th>Réf.</th></tr></thead><tbody>{lignes}</tbody></table>
"""


def partie5():
    def t(lst):
        return "".join("<tr><td><b>" + e(x[1]) + '</b><br><span class="nt">note : ' + e(x[2]) + '</span></td><td class="det">' + e(x[3])
                       + '</td><td class="rf">' + cites(x[4]) + "</td></tr>" for x in lst)
    entete = "<thead><tr><th>Plainte ou exposition</th><th>Conduite</th><th>Réf.</th></tr></thead>"
    return f"""
<h1 id="p5"><span>5</span> Plaintes courantes et expositions</h1>
<p class="intro">Cases à cocher de la section « Questions de la visite » : chacune affiche sa conduite et ajoute son mot à la note.</p>
<h2 class="grp">Plaintes courantes</h2>
<table class="pl">{entete}<tbody>{t(data.INCONFORTS)}</tbody></table>
<h2 class="grp">Expositions</h2>
<table class="pl">{entete}<tbody>{t(data.EXPOSITIONS)}</tbody></table>
"""


def utilise(k):
    out = []
    for i in data.ITEMS:
        conds = [i["si"], i.get("sauf", {})] + [v["si"] for v in i.get("variantes", [])]
        if any(k in c.get(x, []) for c in conds for x in ("un", "tous", "aucun")):
            out.append(i["titre"])
    return out


DEPEND = {
    "nullipare": ["parité saisie"], "pe_risque": ["atcd_pe", "hta_chr", "db_pre", "nephro_ai", "multiple", "fam_pe", "fiv", "âge", "IMC", "parité"],
    "dg_precoce": ["atcd_dg", "dg_autres", "IMC"], "atn_moyen": ["atn", "db_pre"], "atn_eleve": ["atn", "IMC"],
    "tgpni": ["multiple", "atcd_t21", "âge"],
    "a_risque": ["db_pre", "hta_chr", "nephro_ai", "multiple", "fiv", "atcd_obst", "atcd_dg", "maladie", "substances", "âge", "IMC"],
}


def partie6():
    lignes = []
    groupes = [(t, items) for _, t, _, items in data.PROFIL] + [(data.PROFIL_PP[1] + " (post-partum)", data.PROFIL_PP[3])]
    for titre, items in groupes:
        lignes.append('<tr class="sec"><td colspan="2">' + e(titre) + "</td></tr>")
        for cid, l, memo, opts in items:
            parts = []
            u = utilise(cid)
            if u:
                parts.append("<b>Ajoute ou précise</b> : " + "; ".join(e(x) for x in u))
            ders = [DER_LIB[k] for k, v in DEPEND.items() if cid in v]
            if ders:
                parts.append("<b>Entre dans</b> : " + ", ".join(e(x) for x in ders))
            if opts.get("detail"):
                d = opts["detail"]
                parts.append("<b>Précision</b> : " + " / ".join(e(t) for _, t in d["options"]))
            if memo:
                parts.append('<span class="memo">' + e(memo) + "</span>")
            lignes.append("<tr><td>" + e(l) + '<br><span class="nt">note : ' + e(data.COURT[cid]) + "</span></td><td>"
                          + ("<br>".join(parts) or "Va dans la note (antécédents).") + "</td></tr>")
    der = "".join("<tr><td>" + e(DER_LIB[k]) + "</td><td>" + e(v) + "</td><td>" + "; ".join(e(x) for x in utilise(k)) + "</td></tr>"
                  for k, v in data.DERIVES.items())
    return f"""
<h1 id="p6"><span>6</span> Les antécédents et leur effet</h1>
<p class="intro">Pour chaque case de l'outil : les éléments de la checklist qu'elle ajoute ou précise, les indicateurs calculés dans
lesquels elle entre, et son mot dans la note. L'âge, la parité et l'IMC (section I) entrent dans plusieurs indicateurs.</p>
<table class="eff"><thead><tr><th>Antécédent</th><th>Effet sur la checklist</th></tr></thead><tbody>{''.join(lignes)}</tbody></table>
<h2>6.1 Indicateurs calculés</h2>
<table class="der"><thead><tr><th>Indicateur</th><th>Définition</th><th>Éléments concernés</th></tr></thead><tbody>{der}</tbody></table>
"""


def references():
    li = "".join('<li id="r%d">%s <a href="%s">%s</a></li>' % (NUM[k], e(data.SOURCES[k][1]), e(data.SOURCES[k][2]),
                                                                e(data.SOURCES[k][2].replace("https://", "")))
                 for k in ORDRE)
    return f'<h1 id="refs"><span>7</span> Références</h1><ol class="refs">{li}</ol>'


TITRES = ["Méthode et sources", "La checklist par âge gestationnel", "Questions de la visite et conduites", "Examen : seuils d'alerte",
          "Plaintes courantes et expositions", "Les antécédents et leur effet", "Références"]


def sommaire():
    f = os.path.join(OUT, "pages.json")
    pg = json.load(open(f)) if os.path.exists(f) else {}
    return "\n".join(f'<li>{e(t)}<span class="pn">{pg.get(str(n), "")}</span></li>' for n, t in enumerate(TITRES, 1))


def couverture():
    return f"""
<section class="couv">
<p class="surtitre">Guide détaillé · version 2026</p>
<h1 class="titre">Le suivi de grossesse<br>en médecine familiale</h1>
<p class="auteur">Philippe Teboul M.D. · {data.MAJ}</p>
<p class="resume">La checklist de chaque visite selon l'âge gestationnel, la conduite devant les réponses anormales aux questions
courantes et les mesures de l'examen, et une note très brève au dossier, d'après les protocoles québécois de suivi de grossesse à
faible risque, les fiches Périnatalité du MSSS, le PIQ et les directives de la SOGC : {len(data.ITEMS)} éléments,
{len(data.QUESTIONS)} questions et leurs {len(data.SOURCES)} sources.</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Outil en ligne.</b> Entrez l'âge gestationnel et obtenez la checklist de la visite, avec une note à copier au
dossier : <a href="{SITE}/grossesse/">www.morand.org/grossesse/</a>.</p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé, en particulier aux résidents en médecine familiale.
Il ne remplace ni le jugement clinique, ni la supervision, ni les ordonnances et protocoles en vigueur dans votre milieu.</p>
</section>
"""


CSS = """
@page { size: letter; margin: 16mm 15mm 18mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font: 10pt/1.42 Arial, "Liberation Sans", Helvetica, sans-serif; color: #111; margin: 0; }
h1 { font-size: 17pt; margin: 0 0 10px; padding: 6px 10px; background: #FFCC99; border-left: 6px solid #000; break-before: page; break-after: avoid; }
h1 span { display: inline-block; min-width: 1.4em; }
h2 { font-size: 12pt; margin: 14px 0 6px; padding-bottom: 2px; border-bottom: 2px solid #99CCFF; break-after: avoid; }
h2.grp { background: #CCFFFF; border: 1px solid #000; padding: 4px 8px; margin: 16px 0 0; font-size: 11pt; }
h2 .qd { float: right; font-weight: normal; font-size: 9pt; font-style: italic; }
p { margin: 0 0 7px; } ul, ol { margin: 0 0 8px; padding-left: 20px; } li { margin: 0 0 4px; }
pre { font: 9pt/1.45 "DejaVu Sans Mono", Menlo, monospace; background: #F3F3F3; border: 1px solid #999; padding: 6px 9px; white-space: pre-wrap; }
.intro { color: #333; font-style: italic; }
.note { font-size: 9pt; color: #333; }
a { color: #0B3D91; }
table { border-collapse: collapse; width: 100%; margin: 4px 0 10px; }
th, td { border: 1px solid #000; padding: 3px 5px; vertical-align: top; text-align: left; font-size: 9pt; }
thead th { background: #99CCFF; }
table tr { break-inside: avoid; }
h2.grp + table, h2.grp + p.rep { margin-top: 0; }
p.rep { border: 1px solid #000; border-top: 0; padding: 3px 6px; font-size: 8.8pt; margin-bottom: 0; }
p.rep + table { margin-top: 0; }
table.cq, table.pl { break-inside: avoid; } p.rep { break-after: avoid; }
table.std td:first-child { width: 14%; }
table.reg td:nth-child(1) { width: 13%; } table.reg td:nth-child(2) { width: 17%; } table.reg td:nth-child(3) { width: 22%; }
td.rf { width: 7%; text-align: center; font-size: 8.5pt; color: #444; }
td.det p { margin: 0 0 3px; } td.det p.aj { background: #FFF4BF; padding: 1px 4px; }
.nt { font-size: 8pt; color: #444; font-style: italic; }
table.cq td:nth-child(1) { width: 15%; } table.cq td:nth-child(2) { width: 15%; } table.cq td:nth-child(3) { width: 16%; }
table.pl td:first-child { width: 26%; }
table.eff td:first-child { width: 32%; } table.eff tr.sec td { background: #FFCC99; font-weight: bold; }
table.eff td, table.der td { font-size: 8.6pt; } .memo { color: #444; font-style: italic; }
table.der td:first-child { width: 18%; } table.der td:nth-child(2) { width: 40%; }
ol.refs { font-size: 8.3pt; line-height: 1.32; padding-left: 26px; } ol.refs li { margin-bottom: 3px; break-inside: avoid; }
ol.refs a { word-break: break-all; }
.couv { padding-top: 70px; }
.couv .surtitre { font-size: 11pt; text-transform: uppercase; letter-spacing: .08em; color: #333; margin-bottom: 6px; }
.couv .titre { font-size: 30pt; line-height: 1.12; background: #CCFFCC; border: 2px solid #000; border-left: 10px solid #000; padding: 18px 20px; break-before: avoid; }
.couv .auteur { font-size: 13pt; margin: 14px 0 22px; }
.couv .resume { font-size: 11pt; max-width: 92%; }
.som { border: 2px solid #000; background: #FFCC99; padding: 10px 16px; margin: 24px 0; width: 70%; }
.somt { font-weight: bold; font-size: 12pt; margin-bottom: 4px; } .som ol { font-size: 11pt; margin: 0; } .som li { margin: 2px 0; } .som .pn { float: right; }
.couv .source { border: 2px solid #000; border-left: 8px solid #000; background: #CCFFCC; padding: 8px 12px; margin: 18px 0 0; font-size: 9.5pt; }
.couv .source p { margin: 0; }
.avert { font-size: 9pt; color: #333; border-top: 1px solid #999; padding-top: 8px; margin-top: 40px; }
"""


def doc(contenu):
    return ('<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — suivi de grossesse 2026</title>'
            f"<style>{CSS}</style></head><body>{contenu}</body></html>")


if __name__ == "__main__":
    corps = couverture() + partie1() + partie2() + partie3() + partie4() + partie5() + partie6() + references()
    open(os.path.join(OUT, "guide.html"), "w", encoding="utf-8").write(doc(corps))
    print({"elements": len(data.ITEMS), "questions": len(data.QUESTIONS), "refs": len(ORDRE)})
