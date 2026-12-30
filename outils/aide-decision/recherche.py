# -*- coding: utf-8 -*-
"""Index des outils d'aide à la décision pour la recherche de l'accueil (morand/recherche.js).

    python3 -I outils/aide-decision/recherche.py   (à relancer après un changement de molécule, de marque, de vaccin ou de carte)

Lit ce qui fait foi : la page guides/aide-decision/index.html (nom, domaine et lien de chaque outil), les colonnes de
outils/<tableau>/data.py (molécules et marques), les règles du bilan (bilan/donnees.js) et la liste du suivi de grossesse
(grossesse/donnees.js). Écrit guides/aide-decision/recherche.json : [{t, s, u, w}] (w : mots cherchables, sans accents)."""
import html
import json
import os
import re
import runpy
import subprocess
import unicodedata

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = os.path.join(R, "guides/aide-decision/index.html")
# Mots courants absents des noms : sujet, abréviations, noms anglais ou de classe.
SUJETS = {
    "/antidepresseurs/choix/": "antidépresseurs dépression dépressif majeure trouble dépressif ISRS IRSN eskétamine kétamine post-partum potentialisation",
    "/anxiete/choix/": "anxiété anxieux anxiolytique TAG panique agoraphobie phobie sociale TSPT PTSD TOC benzodiazépines performance",
    "/douleur/choix/": "douleur analgésie analgésique antidouleur AINS opioïdes arthrose lombalgie sciatique neuropathique fibromyalgie trijumeau gabapentinoïdes",
    "/migraine/choix/": "migraine céphalée triptans gépants anti-CGRP Botox onabotulinumtoxinA prophylaxie crise",
    "/insomnie/choix/": "insomnie sommeil hypnotique somnifère benzodiazépines orexine circadien déprescription TCC-I",
    "/contraception/choix/": "contraception contraceptif contraceptive pilule stérilet DIU implant timbre anneau injection COC",
    "/bilan/": "bilan périodique santé prévention préventif dépistage annuel examen vaccins vaccination",
    "/grossesse/": "suivi de grossesse grossesse enceinte prénatal prénatale obstétrique périnatal DPA DDM post-partum",
    "/tdah/": "TDAH TDA ADHD trouble déficit attention hyperactivité impulsivité stimulant psychostimulant non-stimulant CADDRA DSM ritalin strattera intuniv",
    "/antibiotiques/": "antibiotique antibiotiques antibio antibiothérapie infection infections INESSS allergie pénicilline OMA PAC IU ITSS clairance suspension ordonnance",
}
# Guides de visite (outils/visite/pages.json) : mots de la carte.
_v = os.path.join(R, "outils/visite/pages.json")
VISITE = {"/%s/" % k: p["carte"]["mots"] for k, p in json.load(open(_v, encoding="utf-8")).items()}
SUJETS.update(VISITE)
VIDES = {"de", "du", "des", "la", "le", "les", "et", "ou", "si", "au", "aux", "en", "un", "une", "par", "pas", "pour", "sur", "chez", "dans", "avec", "sans",
         "dose", "doses", "faible", "generique", "generiques", "produit", "naturel", "inj", "mg", "ee", "xr", "er", "sr", "xl", "ir", "cr", "iv", "ans", "an", "ne",
         "qui", "que", "est", "son", "avant", "apres", "selon", "entre", "seulement", "plutot", "chaque", "toute", "seule", "fois", "cette", "recu", "sem"}


def mots(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.findall(r"[a-z0-9]+", "".join(c for c in t if not unicodedata.combining(c)))


def texte(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", h))).strip()


def donnees(f):
    s = open(os.path.join(R, f), encoding="utf-8").read()
    return json.loads(s[s.index("{"):s.rindex("}") + 1])


def contenu(u):
    """Les mots propres à un outil : molécules et marques, ou titres des règles."""
    if u == "/bilan/":
        return " ".join(r["titre"] for r in donnees("bilan/donnees.js")["regles"])
    if u == "/grossesse/":
        return " ".join(r["titre"] for r in donnees("grossesse/donnees.js")["items"])
    if u == "/tdah/":
        return " ".join(f"{m['nom']} {m['dci']}" for m in donnees("tdah/donnees.js")["meds"])
    if u == "/antibiotiques/":   # noms des molécules et des raisons de consultation, avec leurs synonymes
        lire = lambda f: open(os.path.join(R, "antibiotiques", f), encoding="utf-8").read()
        m = lire("donnees.js")
        r = lire("raisons.js")
        return " ".join(re.findall(r'^    \w+: \{ n: "([^"]+)", cl:', m, re.M) + re.findall(r'R\(\{ id: "\w+", g: "[^"]+", n: "([^"]+)"', r) + re.findall(r'mots: "([^"]+)"', r))
    if u in VISITE:   # noms des médicaments du guide
        k = u.strip("/")
        return " ".join(json.loads(subprocess.run(["node", "-p", 'JSON.stringify(require("./%s/%s.js").NOMS || [])' % (k, k)], cwd=R, capture_output=True, text=True, check=True).stdout))
    cols = runpy.run_path(os.path.join(R, "outils", u.strip("/").split("/")[0], "data.py"))["COLS"]
    return " ".join(f"{c['dci']} {c['marque']}" for c in cols)


def marques(t):
    """Ajoute les noms commerciaux (assets/marques.js) des molécules nommées."""
    return subprocess.run(["node", "-e", 'process.stdout.write(require("./assets/marques.js").nommer(require("fs").readFileSync(0,"utf8")))'], cwd=R, input=t, capture_output=True, text=True, check=True).stdout


page = open(PAGE, encoding="utf-8").read()
fiches = []
for carte in re.findall(r'<li class="carte(?: vedette)?">(.*?)</li>', page, re.S):
    domaine = texte(re.search(r'class="domaine">(.*?)</span>', carte, re.S).group(1))
    lien = re.search(r'<h3><a href="([^"]+)">(.*?)</a></h3>', carte, re.S)
    u, titre = lien.group(1), texte(lien.group(2))
    vus, w = set(), []
    for m in mots(f"{titre} {domaine} {SUJETS[u]} {marques(contenu(u)) if u in VISITE or u == "/antibiotiques/" else contenu(u)} aide decision"):
        if m not in vus and m not in VIDES and not m.isdigit() and m not in "ldsntm":   # élisions (l', d', s'…) et nombres seuls
            vus.add(m)
            w.append(m)
    fiches.append({"t": titre[0].upper() + titre[1:], "s": domaine, "u": u, "w": " ".join(w)})
assert {f["u"] for f in fiches} == set(SUJETS), "un outil manque dans SUJETS ou dans la page"
with open(os.path.join(R, "guides/aide-decision/recherche.json"), "w", encoding="utf-8") as f:
    f.write("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in fiches) + "\n]\n")
print(f"guides/aide-decision/recherche.json : {len(fiches)} outils, {sum(len(x['w'].split()) for x in fiches)} mots")
