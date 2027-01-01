# -*- coding: utf-8 -*-
"""Écrit <guide>/index.html pour chaque guide de visite, à partir de l'en-tête commun. La logique et le contenu de chaque guide sont dans
<guide>/<guide>.js, le moteur dans /visite/visite.js.   python3 -I outils/visite/page.py"""
import hashlib, html
import json
import os
import re

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = json.load(open(os.path.join(R, "outils/visite/pages.json"), encoding="utf-8"))
M = open(os.path.join(R, "antibiotiques/index.html"), encoding="utf-8").read()
e = html.escape
V2 = '<script src="/visite/medicaments.js"></script>\n<script src="/visite/lecture.js"></script>\n'
MOT = '<script src="/visite/visite.js"></script>\n'  # « avant » : le moteur se charge après les guides réunis dans la page
ch = lambda k, x: x if x[0] == "/" else "/%s/%s" % (k, x)  # chemin absolu, ou fichier du guide
OUTIL = {"hta": ("/hta/", "Hypertension"), "diabete": ("/diabete/", "Diabète"), "bilan": ("/bilan/", "Bilan de santé"), "atb": ("/antibiotiques/", "Antibiotiques"),
         "contra": ("/contraception/choix/", "Choisir une contraception"), "contraception-visite": ("/contraception-visite/", "Contraception"), "insomnie": ("/insomnie/choix/", "Insomnie"), "osteo": ("/osteoporose/", "Ostéoporose"),
         "asthme": ("/asthme/", "Asthme"), "mpoc": ("/mpoc/", "MPOC"), "meno": ("/menopause/", "Ménopause"), "itss": ("/itss/", "ITSS"),
         "ad": ("/antidepresseurs/choix/", "Choisir un antidépresseur"), "anx": ("/anxiete/choix/", "Traiter un trouble anxieux"), "tdah": ("/tdah/", "TDAH"), "humeur": ("/humeur/", "Anxiété et dépression"), "sommeil": ("/sommeil/", "Insomnie et sommeil"), "cephalee": ("/cephalee/", "Céphalées et migraine"), "douleur-visite": ("/douleur-visite/", "Douleur"), "douc": ("/douleur/choix/", "Traiter la douleur"), "insc": ("/insomnie/choix/", "Choisir un somnifère"), "migc": ("/migraine/choix/", "Traiter la migraine"), "periodique": ("/periodique/", "Visite périodique complète"), "rash": ("/rash/", "Éruptions cutanées"), "acne": ("/acne/", "Acné"), "toux": ("/toux/", "Toux et symptômes grippaux"), "abdomen": ("/abdomen/", "Douleur abdominale"), "fatigue": ("/fatigue/", "Fatigue"), "reflux": ("/reflux/", "Reflux et dyspepsie"), "fievre": ("/fievre/", "Fièvre de l'enfant"), "urinaire": ("/urinaire/", "Symptômes urinaires et hématurie"), "selles": ("/selles/", "Diarrhée, constipation, sang dans les selles"), "vertige": ("/vertige/", "Étourdissements et vertige"), "thorax": ("/thorax/", "Douleur thoracique"), "dyspnee": ("/dyspnee/", "Dyspnée"), "oedeme": ("/oedeme/", "Œdème des jambes"), "saignement": ("/saignement/", "Saignement utérin anormal"), "palpitations": ("/palpitations/", "Palpitations"), "syncope": ("/syncope/", "Syncope")}
VOIR = {k: [OUTIL[x] for x in v.split()] for k, v in {
    "hta": "diabete thorax bilan periodique", "diabete": "hta bilan periodique", "itss": "atb contraception-visite bilan", "menopause": "saignement contraception-visite sommeil osteo", "mpoc": "asthme dyspnee toux atb",
    "asthme": "mpoc dyspnee toux", "osteoporose": "meno bilan", "rash": "acne atb itss", "acne": "rash contraception-visite humeur atb", "humeur": "ad anx sommeil fatigue palpitations", "sommeil": "insc humeur fatigue periodique", "cephalee": "migc vertige douleur-visite sommeil periodique", "douleur-visite": "douc cephalee osteo periodique", "contraception-visite": "contra saignement itss meno cephalee periodique", "toux": "atb fievre asthme mpoc rash", "abdomen": "selles reflux atb itss contraception-visite", "fatigue": "sommeil humeur vertige meno diabete", "reflux": "abdomen thorax atb toux periodique", "fievre": "toux rash atb abdomen", "urinaire": "atb itss meno abdomen", "selles": "abdomen atb itss fatigue", "vertige": "syncope palpitations cephalee humeur hta fatigue periodique", "syncope": "palpitations vertige thorax hta humeur periodique", "palpitations": "syncope thorax dyspnee vertige humeur fatigue periodique", "thorax": "palpitations syncope dyspnee reflux toux hta humeur periodique", "dyspnee": "thorax oedeme asthme mpoc toux periodique", "oedeme": "dyspnee hta rash atb sommeil periodique", "saignement": "contraception-visite meno itss fatigue abdomen periodique", "periodique": "bilan hta diabete humeur"}.items()}
for k, p in P.items():
    t = M[:M.index('<a class="saut"')]
    t = re.sub(r"<title>.*?</title>", "<title>%s — Aide à la décision | Guide Morand</title>" % e(p["titre"]), t)
    t = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m[1] + e(p["description"], quote=True), t)
    t = t.replace('<link rel="stylesheet" href="/antibiotiques/antibiotiques.css">', '<link rel="stylesheet" href="/antibiotiques/antibiotiques.css">\n<link rel="stylesheet" href="/visite/visite.css">' + ('\n<link rel="stylesheet" href="%s">' % ch(k, p["css"]) if p.get("css") else ""))
    tete = re.search(r'<header class="tete">.*?</header>', M, re.S)[0]
    t += f'''<a class="saut" href="#profil">Aller à la visite</a>
{tete}
<div class="intro">
<p class="fil"><a href="/guides/aide-decision/">Guide Morand · Aide à la décision</a></p>
<h1>{p["h1"]}</h1>
<div class="chapeau"><span>{e(p["chapeau"])}</span> <details class="info"><summary aria-label="En savoir plus">i</summary><div><p>{e(p["info"])}</p></div></details></div>
<p class="signature">{e(p["date"])} · rien n'est transmis ni conservé</p>
</div>
<main class="outil">
<form id="profil" class="profil" aria-labelledby="titre-profil" autocomplete="off">
<div class="tete-col">
<h2 id="titre-profil">La visite</h2>
<button type="reset" class="effacer">Effacer</button>
</div>
<div class="choix" id="type" role="group" aria-label="Type de visite"></div>
<div id="groupes"></div>
</form>
<section class="resultats" id="resultats" aria-labelledby="titre-res">
<div class="tete-col"><h2 id="titre-res">La conduite</h2><span class="v-liens"><a class="modifier" href="#profil">Modifier</a> <a class="v-note" href="#note-z">Note ↓</a></span></div>
<div id="sortie"></div>
<div class="ordo" id="note-z">
<label for="note">Note</label>
<textarea id="note" rows="10" spellcheck="false"></textarea>
<div class="bas"><button type="button" class="copier" id="copier">Copier la note</button><button type="button" class="lien" id="note-refaire" hidden>Refaire la note selon les réponses</button></div>
</div>
</section>
</main>
<p class="cache" id="etat" role="status" aria-live="polite"></p>
<a class="voir" id="voir" href="#resultats"><span class="voir-res"><span id="compte"></span><span id="voir-top"></span></span><span class="voir-go">Voir ↓</span></a>
<footer class="pied">
<details class="methode"><summary><h2>Méthode et sources</h2></summary>
''' + "\n".join("<p><b>%s.</b> %s</p>" % (e(a), e(b)) for a, b in p["methode"]) + f'''
<ul id="sources"></ul>
</details>
<p class="liens">Voir aussi : {" · ".join('<a href="%s">%s</a>' % (u, e(n)) for u, n in VOIR[k])} · <a href="/guides/aide-decision/">Tous les outils</a></p>
<p class="avis">Outil destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les monographies.</p>
</footer>
<script src="/assets/marques.js"></script>
{V2 if p.get("v2") else ""}{"" if p.get("avant") else MOT}{"".join('<script src="%s"></script>' % ch(k, x) + chr(10) for x in p.get("scripts", []))}{MOT if p.get("avant") else ""}<script src="/{k}/{k}.js"></script>
</body>
</html>
'''
    os.makedirs(os.path.join(R, k), exist_ok=True)
    open(os.path.join(R, k, "index.html"), "w", encoding="utf-8").write(t)
    print(k)

# Cartes de la page « Aide à la décision », après les dix outils plus anciens.
ROM = ["XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"] + ["XX" + x for x in "I II III IV V VI VII VIII IX".split()] + ["XXX"] + ["XXX" + x for x in "I II III IV V VI VII VIII IX".split()] + ["XL"]
A = os.path.join(R, "guides/aide-decision/index.html")
s = open(A, encoding="utf-8").read()
s = re.sub(r'<li class="carte(?: vedette)?">(?:(?!</li>).)*?<h3><a href="/(?:%s)/">.*?</li>\n' % "|".join(P), "", s, flags=re.S) if any('href="/%s/"' % k in s for k in P) else s
# « vedette » dans pages.json : grande carte dorée, pleine largeur, en tête de page ; les autres gardent leur chiffre romain.
li = tete = ""
for n, (k, p) in list(zip(ROM, ((k, p) for k, p in P.items() if not p.get("vedette")))) + [("", (k, p)) for k, p in P.items() if p.get("vedette")]:
    c = p["carte"]
    t = re.sub("<.*?>", "", p["h1"])
    x = f'''<li class="carte{"" if n else " vedette"}">
<div class="haut">{'<span class="no" aria-hidden="true">' + n + '.</span>' if n else '<span class="no" aria-hidden="true">★</span>'}<span class="domaine">{e(c["domaine"])}</span>
<details class="info"><summary aria-label="En savoir plus : {e(t)}">i</summary><div>
<p>{e(c["detail"], quote=False)}</p>
<p class="liens"><a href="{c["pdf"][0]}" type="application/pdf">{e(c["pdf"][1])}</a></p>
</div></details></div>
<h3><a href="/{k}/">{p["h1"]}</a></h3>
<p class="but">{e(c["but"], quote=False)}</p>
<p class="chiffres">{e(c["chiffres"])}</p>
<div class="bas"><span class="revision">Révision : {p["date"].lower()}</span><a class="ouvrir" href="/{k}/">Ouvrir l'outil <span aria-hidden="true">→</span></a></div>
</li>
'''
    if n: li += x
    else: tete += x
s = s.replace('<ol class="offerts">\n', '<ol class="offerts">\n' + tete, 1)
i = s.rindex("</ol>", 0, s.index("</main>"))
s = s[:i] + li + s[i:]
# Empreinte de la feuille de style (cache de la PWA des guides).
s = re.sub(r"aide-decision\.css\?v=\w+", "aide-decision.css?v=" + hashlib.sha256(open(os.path.join(R, "guides/aide-decision/aide-decision.css"), "rb").read()).hexdigest()[:10], s)
open(A, "w", encoding="utf-8").write(s)
