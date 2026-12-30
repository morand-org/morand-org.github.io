# -*- coding: utf-8 -*-
"""Relie les guides de visite aux citations déjà vérifiées du guide CMFC. Dans <guide>/*.js, X("005.k-tcc GEN.KATZ-suivi") cite les extraits « k-tcc » du
sujet 005 et « SRC-KATZ-suivi » du registre commun ; ce script écrit <guide>/sources.js (clé → source, année, lien).
  python3 outils/visite/cles.py <guide> [...]       écrit <guide>/sources.js ; clé inconnue = erreur
  python3 outils/visite/cles.py --lire 005 k-tcc …  montre l'extrait cité (toutes les clés du sujet si aucune n'est nommée)
  python3 outils/visite/cles.py --relire <guide>    chaque ligne du guide à côté de l'extrait qu'elle cite"""
import glob
import json
import os
import re
import sys

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REG = json.load(open(os.path.join(R, "outils/cmfc/sources/sources.json"), encoding="utf-8"))["sources"]
SRC = {s["id"]: s for s in REG}
GEN = {x["id"][4:]: dict(x, source=s["id"]) for s in REG for x in s.get("extraits", [])}
SUJ = {}


def sujet(n):
    if n not in SUJ:
        d = json.load(open(os.path.join(R, "outils/cmfc/guide/extraits/%s.json" % n), encoding="utf-8"))
        for s in d.get("sources", []):
            SRC.setdefault(s["id"], s)
        SUJ[n] = {x["id"]: x for x in d["extraits"]}
    return SUJ[n]


def extrait(cle):
    n, k = cle.split(".", 1)
    return (GEN if n == "GEN" else sujet(n)).get(k)


def source(i):
    if i not in SRC:
        for f in sorted(glob.glob(os.path.join(R, "outils/cmfc/guide/extraits/*.json"))):
            for s in json.load(open(f, encoding="utf-8")).get("sources", []):
                SRC.setdefault(s["id"], s)
    s, l = SRC[i], SRC[i].get("liens", {})
    lien = next((l[k] for k in ("fr", "pdf_fr", "texte_integral", "pdf", "article", "en", "site", "page", "notice") if l.get(k)), next(iter(l.values()), ""))
    org = re.split(r"\s*[;(]", s.get("organisme") or "")[0]
    t = s["titre"] if len(s["titre"]) < 70 else s["titre"][:67].rsplit(" ", 1)[0] + "…"
    return [org + ", « " + t + " »" if org and org.lower() not in t.lower() else t, str(s.get("annee") or ""), lien]


def appels(g):
    for f in sorted(glob.glob(os.path.join(R, g, "*.js"))):
        if f.endswith("/sources.js"):
            continue
        t = open(f, encoding="utf-8").read()
        for m in re.finditer(r'"( ?(?:\d{3}|GEN)\.[\w-]+(?: (?:\d{3}|GEN)\.[\w-]+)*)"', t):
            yield f, t, m


def main():
    a = sys.argv[1:]
    if a[0] == "--lire":
        d = GEN if a[1] == "GEN" else sujet(a[1])
        for k in a[2:] or list(d):
            x = d.get(k)
            print("[%s] %s" % (k, "INCONNUE" if not x else " / ".join(x["citation"])[:700] + "  {" + x["source"][4:] + ", " + str(x.get("lieu")) + "}"))
        return
    if a[0] == "--relire":
        for f, t, m in appels(a[1]):
            print("*", re.sub(r"\s+", " ", t[max(0, m.start() - 330):m.start()]).split(' ["')[-1][-330:])
            for c in m[1].split():
                x = extrait(c)
                print("    ", c, ":", " / ".join(x["citation"])[:420] if x else "INCONNUE")
        return
    err = 0
    for g in a:
        K, S = {}, {}
        for f, t, m in appels(g):
            for c in m[1].split():
                x = extrait(c)
                if not x:
                    print("clé inconnue", c, "dans", os.path.relpath(f, R)); err += 1; continue
                S.setdefault(x["source"], "c%d" % (len(S) + 1))
                K[c] = S[x["source"]]
        o = "/* Produit par outils/visite/cles.py : citations vérifiées du guide CMFC reprises par ce guide. Ne pas modifier à la main. */\n(function (r) {\n  const S = %s,\n    K = %s;\n  const X = t => t.split(\" \").map(k => { if (!K[k]) throw Error(\"clé \" + k); return K[k]; }).filter((k, i, l) => l.indexOf(k) === i); X.S = S;\n  r.CLES = X; if (typeof module === \"object\" && module.exports) module.exports = X;\n})(typeof window !== \"undefined\" ? window : globalThis);\n" % (json.dumps({S[i]: source(i) for i in S}, ensure_ascii=False), json.dumps(K, ensure_ascii=False))
        open(os.path.join(R, g, "sources.js"), "w", encoding="utf-8").write(o)
        print(g, len(K), "citations,", len(S), "sources")
    sys.exit(1 if err else 0)


if __name__ == "__main__":
    main()
