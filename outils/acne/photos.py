# -*- coding: utf-8 -*-
"""Photos du guide de l'acné : télécharge celles qui manquent dans acne/photos/ et écrit acne/photos.js (fichier, légende, crédit, licence, page).
   python3 -I outils/acne/photos.py
   DermNet, photos FILIGRANÉES de la page du sujet, CC BY-NC-ND 4.0 (https://dermnetnz.org/image-licence) : ne jamais recadrer, recompresser ni retirer le
   filigrane, crédit et lien obligatoires, site gratuit et sans publicité. Les fiches communes avec les éruptions empruntent leurs photos à rash/photos/."""
import json, os, re, time, urllib.request
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); D = os.path.join(R, "acne/photos"); C = "/assets/collection/Acne-scarring/acne-scarring-"; U = "/assets/Uploads/"; O = "/assets/collection-O/"
P = {
 "fulm": [("acne-fulminans", U + "acne-055.jpg", "Croûtes et ulcérations du haut du dos"), ("acne-fulminans", U + "acne-052.jpg", "Croûtes hémorragiques du visage")],
 "come": [("acne-vulgaris", U + "acne/w/acne-mild.jpg", "Acné légère, comédons du front")],
 "pap": [("acne-vulgaris", U + "acne/acne4.jpg", "Acné modérée du visage"), ("acne-vulgaris", U + "acne/s/acne6.jpg", "Acné sévère du visage"), ("acne-vulgaris", U + "acne/acne5.jpg", "Atteinte du dos")],
 "hpi": [("acne-vulgaris", O + "Acne-with-post-inflammatory-pigmentation/acne-00067.jpg", "Taches foncées après l'inflammation"), ("acne-scarring", C + "0018.jpg", "Pigmentation étendue de la joue, peau foncée")],
 "nod": [("nodulocystic-acne", O + "Nodulocystic-acne/nodulocystic-acne-00019.jpg", "Nodules et kystes de la joue"), ("nodulocystic-acne", U + "acne/conglob2.jpg", "Acné conglobata du thorax"), ("nodulocystic-acne", O + "Nodulocystic-acne/nodulocystic-acne-00007.jpg", "Nodules et cicatrices, peau foncée")],
 "adu": [("adult-acne", U + "acne/adult-acne1.jpg", "Acné de l'adulte, menton et mâchoire"), ("adult-acne", U + "acne-face-4-4.jpg", "Papules de la joue et de la mâchoire")],
 "med": [("steroid-acne", U + "acne/s/steroid-acne.jpg", "Acné aux corticostéroïdes, thorax")],
 "inf": [("infantile-acne", U + "acne/s/acne-infant.jpg", "Comédons et papules de la joue d'un nourrisson")],
 "cic": [("acne-scarring", C + "0013.jpg", "Cicatrices en pic à glace"), ("acne-scarring", C + "0006.jpg", "Cicatrices ondulées de la joue"), ("acne-scarring", C + "0025.jpg", "Chéloïdes des épaules, peau foncée")],
 "mala": [("malassezia-folliculitis", U + "fungal/pitfol1.jpg", "Papules toutes semblables du thorax"), ("malassezia-folliculitis", U + "fungal/pitfol3.jpg", "Papules et pustules folliculaires, vue rapprochée")],
 "hs": [("hidradenitis-suppurativa", U + "hidradenitis-comedones.jpg", "Comédons marqués de l'aisselle"), ("hidradenitis-suppurativa", U + "acne/hidradenitis-nodule.jpg", "Nodule inflammatoire aigu de l'aisselle"), ("hidradenitis-suppurativa", U + "hidradenitis-suppurativa-019.jpg", "Cicatrices et rougeur, atteinte légère")],
 "kp": [("keratosis-pilaris", U + "acne/keratosis-pilaris/3013.jpg", "Papules folliculaires du bras"), ("keratosis-pilaris", U + "acne/keratosis-pilaris/3024.jpg", "Papules kératosiques, vue rapprochée")],
 "mili": [("milium", U + "lesions/s/milia10.jpg", "Grains de milium autour de l'œil")],
}
EMPRUNTS = {"rosa": "rosac", "peri": "peri", "foll": "foll"}
S = {}; utiles = set()
for k, l in P.items():
    S[k] = []
    for t, u, leg in l:
        n = "dn-%s-%s.jpg" % (t, re.sub(r"[^a-z0-9]+", "-", os.path.basename(u)[:-4].lower())); f = os.path.join(D, n); utiles.add(n)
        if not os.path.exists(f):
            time.sleep(.2); b = urllib.request.urlopen(urllib.request.Request("https://dermnetnz.org" + u, headers={"User-Agent": "curl/8"}), timeout=30).read(); assert b[:2] == b"\xff\xd8", u; open(f, "wb").write(b)
        S[k].append(["acne/photos/" + n, leg, "DermNet", "CC BY-NC-ND 4.0", "https://dermnetnz.org/topics/" + t])
RP = json.loads(re.search(r"const P = (\{.*?\});\nif", open(os.path.join(R, "rash/photos.js"), encoding="utf-8").read(), re.S)[1])
for k, v in EMPRUNTS.items(): S[k] = [["rash/photos/" + x[0]] + x[1:] for x in RP[v]]
for n in os.listdir(D):
    if n not in utiles: print("inutile :", n)
open(os.path.join(R, "acne/photos.js"), "w", encoding="utf-8").write("/* Produit par outils/acne/photos.py : fichier, légende, crédit, licence, page d'origine. */\n(function (r) { const P = " + json.dumps(S, ensure_ascii=False, separators=(",", ":")).replace("]],", "]],\n") + ";\nif (typeof module === \"object\" && module.exports) module.exports = P; else r.ACNE_PHOTOS = P; })(this);\n")
print(len(S), "fiches,", len(utiles), "photos")
