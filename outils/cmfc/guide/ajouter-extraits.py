"""Compare les passages cités par le guide au texte téléchargé, puis écrit extraits/NNN.json.
Usage : python3 -I ajouter-extraits.py <dossier des textes> <NNN.src.txt> <extraits/NNN.json>
Format du fichier .src.txt :
  # SRC-EXISTANTE < dossier/texte.txt
  # +SRC-NOUVELLE < dossier/texte.txt
  titre: … / organisme: … / reference: … / annee: … / rang: … / type: … / lien: … / langue: … / portee: … / date: AAAA-MM-JJ
  id | lieu | passage // passage
Un passage « début >> fin » est recopié du texte, du premier « début » jusqu'au premier « fin » qui suit (compris)."""
import sys, re, json, unicodedata, os
D, F, S = sys.argv[1:4]
def norm(s):
    s = unicodedata.normalize("NFKC", s).replace("\u00ad", "").replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace("‑", "-").replace("\uf0c5", "⊕").replace("\uf0a3", "≤")
    return re.sub(r"\s+", " ", s).strip()
cache = {}
def texte(f):
    if f not in cache: cache[f] = norm(open(os.path.join(D, f), encoding="utf-8", errors="replace").read())
    return cache[f]
src, ext, cour, fich, err, vus = [], [], None, None, 0, set()
for n, l in enumerate(open(F, encoding="utf-8"), 1):
    l = l.rstrip("\n")
    if not l.strip(): continue
    m = re.match(r"# (\+?)(SRC-[\w-]+) < (\S+)$", l)
    if m:
        fich = m[3]; cour = m[2]; nouv = None
        if m[1]: nouv = {"id": cour, "verification": {"methode": "Passages comparés automatiquement au texte téléchargé"}}; src.append(nouv)
        continue
    m = re.match(r"(titre|organisme|reference|annee|rang|type|lien|langue|portee|date|regionale): (.+)$", l)
    if m and nouv is not None:
        k, v = m[1], m[2].strip()
        if k in ("annee", "rang"): v = int(v)
        if k == "date": nouv["verification"]["date"] = v
        elif k == "lien": nouv["liens"] = {"texte_integral": v}
        else: nouv[k] = v
        continue
    p = [x.strip() for x in l.split(" | ", 2)]
    if len(p) != 3: print("ligne", n, "illisible :", l[:90]); err += 1; continue
    cit = [c.strip() for c in p[2].split(" // ")]
    for i, c in enumerate(cit):
        t = texte(fich)
        if " >> " in c:
            a, b = (norm(x) for x in c.split(" >> "))
            d = t.find(a); f = t.find(b, d + len(a)) if d >= 0 else -1
            if f < 0: print("INTROUVABLE", p[0], "dans", fich, ":", c[:120]); err += 1; continue
            cit[i] = t[d:f + len(b)]
            if len(cit[i]) > 1300: print("trop long", p[0], len(cit[i])); err += 1
        elif norm(c) not in t: print("INTROUVABLE", p[0], "dans", fich, ":", c[:120]); err += 1
    if p[0] in vus: print("doublon", p[0]); err += 1
    vus.add(p[0]); ext.append({"id": p[0], "source": cour, "lieu": p[1], "citation": cit})
for s in src:
    for k in ("titre", "organisme", "annee", "rang", "type", "liens", "langue"):
        if k not in s: print("champ manquant", s["id"], k); err += 1
if err: sys.exit(f"{err} erreur(s), rien d'écrit")
json.dump({"sources": src, "extraits": ext}, open(S, "w", encoding="utf-8"), ensure_ascii=False, indent=1); open(S, "a").write("\n")
print(len(src), "nouvelles sources,", len(ext), "passages vérifiés ->", S)
