# -*- coding: utf-8 -*-
"""Guide détaillé 2026 du bilan périodique de l'adulte (HTML -> PDF). Parties : méthode et sources, dépistage, vaccination,
suivi des maladies chroniques, non recommandé, caractéristiques du profil et leur effet, références.
Tout le contenu des recommandations vient de data.py, comme l'outil /bilan/."""
import html, json, os, sys, tempfile
from collections import OrderedDict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import data

OUT = os.environ.get("BIL_TMP") or os.path.join(tempfile.gettempdir(), "bilan-guide")
os.makedirs(OUT, exist_ok=True)
e = lambda s: html.escape(s, quote=True)
SITE = "https://www.morand.org"

FAIRE = [r for r in data.REGLES if r["statut"] == "faire"]
NON = [r for r in data.REGLES if r["statut"] == "non"]
ORDRE_CORPS = [r for r in FAIRE if r["groupe"] == "depistage"] + [r for r in FAIRE if r["groupe"] == "vaccin"] + \
              [r for m in data.MALADIES for r in FAIRE if r["groupe"] == "suivi" and r.get("maladie") == m] + NON

# Références numérotées dans l'ordre de leur première citation.
ORDRE = []
for r in ORDRE_CORPS:
    for s in r["src"]:
        if s not in ORDRE:
            ORDRE.append(s)
ORDRE += [s for s in data.SOURCES if s not in ORDRE]
NUM = {k: i + 1 for i, k in enumerate(ORDRE)}
CASES = OrderedDict((c[0], c[1]) for _, _, items in data.PROFIL for c in items)


def cites(cles):
    return "[" + ", ".join(str(n) for n in sorted(NUM[k] for k in cles)) + "]"


def themes(regles):
    t = OrderedDict()
    for r in regles:
        t.setdefault(r["theme"], []).append(r)
    return t


def tags(r):
    t = []
    if r.get("dp"):
        t.append('<span class="tg dp">décision partagée</span>')
    if r.get("cout") == "gratuit":
        t.append('<span class="tg gr">gratuit</span>')
    if r.get("cout") == "payant":
        t.append('<span class="tg pa">payant</span>')
    return " ".join(t)


def ligne(r, freq=True):
    det = "<p>" + e(r["texte"]) + "</p>" + "".join('<p class="aj">' + e(t) + "</p>" for _, t in r.get("ajouts", []))
    reco = "<b>" + e(r["titre"]) + "</b>"
    if freq and r["freq"]:
        reco += '<br><span class="fq">' + e(r["freq"]) + "</span>"
    if tags(r):
        reco += "<br>" + tags(r)
    return ("<tr><td>" + e(r["pop"]) + "</td><td>" + reco + "</td><td class=\"det\">" + det + "</td><td class=\"rf\">"
            + cites(r["src"]) + "</td></tr>")


def tableau(regles, freq=True, entete=("Population visée", "Recommandation", "Détails", "Réf.")):
    tete = "".join("<th>" + e(h) + "</th>" for h in entete)
    return '<table class="reg"><thead><tr>' + tete + "</tr></thead><tbody>" + "".join(ligne(r, freq) for r in regles) + "</tbody></table>"


# ------------------------------------------------------------------ parties
def partie1():
    nb_s = len(data.SOURCES)
    return f"""
<h1 id="p1"><span>1</span> Méthode et sources</h1>
<h2>1.1 Objet</h2>
<p>Ce guide accompagne l'outil en ligne <a href="{SITE}/bilan/">www.morand.org/bilan/</a>. À partir de l'âge, du sexe, des antécédents
familiaux, de quelques habitudes et milieux de vie et des maladies chroniques les plus courantes (diabète de type 2, hypertension,
dyslipidémie, hypothyroïdie, insuffisance rénale chronique), il dresse la liste des <b>dépistages</b>, des <b>vaccins</b> du Protocole
d'immunisation du Québec (PIQ) et des <b>examens de suivi</b> à faire ou à offrir lors d'un bilan périodique de l'adulte de 18 ans et plus,
ainsi que les tests à éviter. Il réunit les {len(FAIRE)} recommandations et les {len(NON)} mises en garde que l'outil applique, avec leur
population cible, leur fréquence, leurs détails et leurs sources ({nb_s} références).</p>
<h2>1.2 Hiérarchie des sources</h2>
<p>Le <b>Guide d'exercice du Collège des médecins du Québec sur l'examen médical périodique de l'adulte</b> date de 2014 et n'a pas été mis
à jour depuis. La référence québécoise actuelle est le <b>Guide des bonnes pratiques en prévention clinique (GBPPC)</b> du ministère de la
Santé et des Services sociaux, préparé avec l'INESSS et l'INSPQ : ses fiches, mises à jour de 2023 à 2026, fixent les populations cibles,
les âges et les intervalles des dépistages, en cohérence avec les programmes québécois (PQDCS, dépistage du cancer colorectal, du col de
l'utérus et du poumon). Le guide les suit en priorité. Viennent ensuite :</p>
<ul>
<li>pour les vaccins, le <b>PIQ</b> et les programmes en vigueur à l'automne 2026 (grippe, COVID-19, pneumocoque depuis le 3 novembre 2025,
zona depuis le 1er février 2026, VRS 2026-2027, VPH), tels que publiés par le MSSS et Québec.ca;</li>
<li>pour les ITSS, le <b>Guide québécois de dépistage des ITSS</b> du MSSS;</li>
<li>pour le suivi des maladies chroniques, les <b>lignes directrices canadiennes</b> : Diabète Canada (2018, chapitres en ligne),
Hypertension Canada (2025, et 2020 pour le bilan initial), la Société canadienne de cardiologie (2021) pour la dyslipidémie, KDIGO (2024)
pour l'insuffisance rénale chronique; faute de ligne directrice canadienne sur le suivi de l'hypothyroïdie, l'<b>American Thyroid
Association</b> (2014);</li>
<li>pour les tests à éviter, le <b>Groupe d'étude canadien sur les soins de santé préventifs</b> (GÉCSSP) et <b>Choisir avec soin</b>.</li>
</ul>
<p>Lorsqu'une société savante diverge du MSSS (dépistage du diabète, bilan lipidique sous statine, définition de l'hypertension), la ligne
retient la position du MSSS et mentionne l'autre.</p>
<h2>1.3 Trois listes</h2>
<table class="std"><tbody>
<tr><td><b>À faire ou à offrir</b></td><td>Ce que le profil justifie aujourd'hui, <i>si ce n'est pas déjà à jour</i> : l'outil ne connaît
pas la date des derniers tests ni des derniers vaccins. Les dépistages marqués « décision partagée » sont ceux que le MSSS demande de
discuter avec la personne (avantages, inconvénients, limites), souvent avec un outil d'aide à la décision.</td></tr>
<tr><td><b>À prévoir</b></td><td>Les recommandations dont seul l'âge minimal n'est pas encore atteint, s'il le sera dans les 10 prochaines
années; l'âge de début est indiqué.</td></tr>
<tr><td><b>Non recommandé</b></td><td>Les tests et les vaccins à éviter pour ce profil, selon les fiches du MSSS, le GÉCSSP et Choisir avec
soin.</td></tr>
</tbody></table>
<h2>1.4 Règles de lecture</h2>
<ul>
<li>Les bornes d'âge sont incluses : « 50 à 74 ans » comprend la personne de 74 ans.</li>
<li>Le sexe est le sexe assigné à la naissance. Pour une personne trans ou non binaire, les dépistages suivent les organes présents (seins,
col de l'utérus, prostate).</li>
<li>L'année de naissance, utile pour la rougeole (1970 et 1980) et pour l'hépatite C (1950 à 1969), est estimée d'après l'âge.</li>
<li>Gratuité des vaccins : selon les programmes de l'automne 2026; elle change d'une campagne à l'autre. Vérifier le PIQ en vigueur.</li>
<li>Une précision (degré de parenté, indication de la statine, dose de lévothyroxine) change le test, l'âge de début ou l'examen de suivi;
sans précision, l'outil demande de la donner.</li>
</ul>
<h2>1.5 Hors du cadre</h2>
<p>Grossesse et projet de grossesse; enfants et adolescents; conseils sur les habitudes de vie (tabac, alcool, activité physique,
alimentation), santé mentale et conduite automobile; dépistages liés au travail ou aux voyages; suivi des maladies chroniques autres que
celles de la section IV. Les antécédents personnels de cancer et les syndromes génétiques relèvent d'un suivi en spécialité : le guide le
signale sans le détailler.</p>
<p class="note">Vérification des sources : {data.MAJ}. Les fiches du GBPPC sont mises à jour en continu; leur date figure dans chaque
référence.</p>
"""


def partie_groupe(no, ident, titre, intro, regles):
    h = [f'<h1 id="{ident}"><span>{no}</span> {e(titre)}</h1>', f'<p class="intro">{intro}</p>']
    for th, rs in themes(regles).items():
        h.append('<h2 class="grp">' + e(th) + "</h2>")
        h.append(tableau(rs))
    return "\n".join(h)


def partie4():
    h = ['<h1 id="p4"><span>4</span> Suivi des maladies chroniques</h1>',
         '<p class="intro">Examens et analyses de suivi, avec leur fréquence, pour les maladies chroniques cochées. Les cibles de traitement '
         "ne sont rappelées que lorsqu'elles guident la fréquence du suivi.</p>"]
    for m, lib in data.MALADIES.items():
        rs = [r for r in FAIRE if r["groupe"] == "suivi" and r.get("maladie") == m]
        if rs:
            h.append('<h2 class="grp">' + e(lib) + "</h2>")
            h.append(tableau(rs, entete=("Situation", "Examen et fréquence", "Détails", "Réf.")))
    return "\n".join(h)


def partie5():
    return ('<h1 id="p5"><span>5</span> Non recommandé</h1>'
            '<p class="intro">Tests et vaccins à éviter pour le profil indiqué. L\'outil les affiche dans une liste à part.</p>'
            + tableau(NON, freq=False, entete=("Profil concerné", "À éviter", "Pourquoi", "Réf.")))


def effets_directs(cid):
    plus, moins, ajouts = [], [], []
    for r in data.REGLES:
        si = r["si"]
        if cid in si.get("tous", []) or cid in si.get("un", []):
            plus.append(r)
        if cid in si.get("aucun", []):
            moins.append(r)
        for cond, _ in r.get("ajouts", []):
            if cid in cond.get("tous", []) or cid in cond.get("un", []):
                ajouts.append(r)
    return plus, moins, ajouts


def nom_regle(r):
    t = r["titre"]
    if r["theme"].lower() not in t.lower() and r["groupe"] != "suivi":
        t = r["theme"] + " : " + t
    return e(t) + (" <i>(non recommandé)</i>" if r["statut"] == "non" else "")


def partie6():
    lignes = []
    for no, titre, items in data.PROFIL:
        lignes.append('<tr class="sec"><td colspan="2">' + no + ". " + e(titre) + "</td></tr>")
        for cid, lib, memo, opts in items:
            plus, moins, ajouts = effets_directs(cid)
            parts = []
            if plus:
                parts.append("<b>Ajoute</b> : " + "; ".join(nom_regle(r) for r in plus))
            if moins:
                parts.append("<b>Retire</b> : " + "; ".join(nom_regle(r) for r in moins))
            if ajouts:
                parts.append("<b>Précise</b> : " + "; ".join(nom_regle(r) for r in ajouts))
            if opts.get("detail"):
                d = opts["detail"]
                choix = [t for _, t in d.get("options", [])] or [d["case"][1]]
                parts.append("<b>Précision</b> (" + e(d["legende"].lower()) + ") : " + " / ".join(e(c) for c in choix))
            derives = [k for k, v in DEPEND.items() if cid in v]
            if derives:
                parts.append("<b>Indicateurs calculés</b> : " + ", ".join(derives))
            sx = {"F": " <i>(femme)</i>", "H": " <i>(homme)</i>"}.get(opts.get("sexe"), "")
            lignes.append("<tr><td>" + e(lib) + sx + "</td><td>" + ("<br>".join(parts) or "—") + "</td></tr>")
    der = []
    for k, desc in data.DERIVES.items():
        rs = [r for r in data.REGLES if any(k in c.get(x, []) for c in [r["si"]] + [a[0] for a in r.get("ajouts", [])]
                                            for x in ("tous", "un", "aucun"))]
        if rs:
            der.append("<tr><td><code>" + k + "</code></td><td>" + e(desc) + "</td><td>" + "; ".join(nom_regle(r) for r in rs) + "</td></tr>")
    return f"""
<h1 id="p6"><span>6</span> Les caractéristiques du profil et leur effet</h1>
<p class="intro">Pour chaque case de l'outil : les recommandations qu'elle ajoute, celles qu'elle retire et celles dont elle précise le
détail. L'âge et le sexe (section I) agissent sur presque toutes les lignes, par les bornes indiquées aux parties 2 à 5.</p>
<table class="eff"><thead><tr><th>Caractéristique</th><th>Effet sur le bilan</th></tr></thead><tbody>{''.join(lignes)}</tbody></table>
<h2>6.1 Indicateurs calculés</h2>
<p>L'outil combine certaines cases avec l'âge et le sexe pour obtenir les indicateurs suivants.</p>
<table class="der"><thead><tr><th>Indicateur</th><th>Définition</th><th>Recommandations concernées</th></tr></thead><tbody>{''.join(der)}</tbody></table>
"""


# Cases dont dépend chaque indicateur calculé (en plus de l'âge et du sexe), pour la partie 6.
DEPEND = {
    "col": ["hysterectomie", "jamais_actif"], "ccr_leger": ["fam_ccr"], "ccr_modere": ["fam_ccr"], "ccr_genet": ["fam_ccr"],
    "ccr_np": ["fam_ccr"], "sein_fort": ["fam_sein"], "pneumo_eleve": ["db2", "irc", "chronique"],
    "vacc_gratuit": ["db2", "irc", "chronique", "immuno", "pneumo_te", "mcv", "rpa", "chsld", "sante"],
    "statine_prim": ["dyslip"], "statine_sec": ["dyslip", "mcv"], "metformine": ["db2"], "thyro_ajust": ["hypothyro"],
    "aps_hors": ["fam_prostate", "esperance"], "frax_fracture": ["fracture", "osteo"], "vph_temp": ["immuno", "harsah"],
    "aaa_f": ["fam_aaa"],
}


def references():
    li = "".join('<li id="r%d">%s <a href="%s">%s</a></li>' % (NUM[k], e(data.SOURCES[k][1]), e(data.SOURCES[k][2]),
                                                                e(data.SOURCES[k][2].replace("https://", "")))
                 for k in ORDRE)
    return f'<h1 id="refs"><span>7</span> Références</h1><ol class="refs">{li}</ol>'


TITRES = ["Méthode et sources", "Dépistage", "Vaccination (PIQ)", "Suivi des maladies chroniques", "Non recommandé",
          "Les caractéristiques du profil et leur effet", "Références"]


def sommaire():
    f = os.path.join(OUT, "pages.json")
    pg = json.load(open(f)) if os.path.exists(f) else {}
    return "\n".join(f'<li>{e(t)}<span class="pn">{pg.get(str(n), "")}</span></li>' for n, t in enumerate(TITRES, 1))


def couverture():
    return f"""
<section class="couv">
<p class="surtitre">Guide détaillé · version 2026</p>
<h1 class="titre">Le bilan périodique<br>de l'adulte au Québec</h1>
<p class="auteur">Philippe Teboul M.D. · {data.MAJ}</p>
<p class="resume">Dépistages, vaccins du PIQ et suivi des maladies chroniques courantes selon l'âge, le sexe, les antécédents familiaux et
les facteurs de risque de l'adulte de 18 ans et plus, d'après le Guide des bonnes pratiques en prévention clinique du MSSS et les lignes
directrices canadiennes : {len(FAIRE)} recommandations, {len(NON)} tests à éviter et leurs {len(data.SOURCES)} sources.</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Outil en ligne.</b> Entrez le profil du patient et obtenez sa liste, avec une note à copier au dossier :
<a href="{SITE}/bilan/">www.morand.org/bilan/</a>.</p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni les fiches du
MSSS, ni le PIQ en vigueur. Grossesse, enfants et adolescents : hors du cadre.</p>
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
p { margin: 0 0 7px; } ul, ol { margin: 0 0 8px; padding-left: 20px; } li { margin: 0 0 4px; }
.intro { color: #333; font-style: italic; }
.note { font-size: 9pt; color: #333; }
a { color: #0B3D91; }
code { font-size: 8.5pt; }
table { border-collapse: collapse; width: 100%; margin: 4px 0 10px; }
th, td { border: 1px solid #000; padding: 3px 5px; vertical-align: top; text-align: left; font-size: 9pt; }
thead th { background: #99CCFF; }
table tr { break-inside: avoid; }
h2.grp + table { margin-top: 0; }
table.std td:first-child { width: 22%; }
table.reg td:nth-child(1) { width: 19%; } table.reg td:nth-child(2) { width: 25%; } table.reg td:nth-child(4) { width: 7%; text-align: center; font-size: 8.5pt; color: #444; }
table.reg td.det p { margin: 0 0 3px; } table.reg td.det p.aj { background: #FFF4BF; padding: 1px 4px; }
.fq { font-style: italic; color: #333; }
.tg { display: inline-block; margin-top: 2px; padding: 0 5px; border: 1px solid #000; font-size: 7.5pt; text-transform: uppercase; letter-spacing: .03em; }
.tg.dp { background: #FFCC99; } .tg.gr { background: #CCFFCC; } .tg.pa { background: #FFF4BF; }
table.eff td:first-child { width: 34%; } table.eff tr.sec td { background: #FFCC99; font-weight: bold; }
table.eff td { font-size: 8.6pt; }
table.der td { font-size: 8.6pt; } table.der td:first-child { width: 15%; } table.der td:nth-child(2) { width: 30%; }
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
    return ('<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — bilan périodique de l\'adulte 2026</title>'
            f"<style>{CSS}</style></head><body>{contenu}</body></html>")


if __name__ == "__main__":
    dep = [r for r in FAIRE if r["groupe"] == "depistage"]
    vac = [r for r in FAIRE if r["groupe"] == "vaccin"]
    corps = (couverture() + partie1()
             + partie_groupe(2, "p2", "Dépistage", "Mesures, questionnaires et tests de dépistage selon l'âge, le sexe et les facteurs de "
                             "risque. Thèmes dans l'ordre de l'outil.", dep)
             + partie_groupe(3, "p3", "Vaccination (PIQ)", "Vaccins à vérifier ou à offrir, avec la gratuité selon les programmes de "
                             "l'automne 2026. Le nombre de doses et les intervalles détaillés sont ceux du PIQ.", vac)
             + partie4() + partie5() + partie6() + references())
    open(os.path.join(OUT, "guide.html"), "w", encoding="utf-8").write(doc(corps))
    print({"faire": len(FAIRE), "non": len(NON), "refs": len(ORDRE)})
