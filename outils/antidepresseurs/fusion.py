"""Fusionne guide_a.pdf + tableau.pdf + guide_b.pdf : pied de page numéroté, signets, métadonnées.
Écrit pages.json (pages de début des parties, pour le sommaire de la couverture) et le PDF final."""
import io, json, os, re, subprocess, sys, tempfile
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm

import data, guide

OUT = os.environ.get("AD_TMP") or os.path.join(tempfile.gettempdir(), "antidepresseurs-guide")
DEST = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "antidepresseurs", "guide-antidepresseurs-2026.pdf"))

morceaux = [PdfReader(os.path.join(OUT, f + ".pdf")) for f in ("guide_a", "tableau", "guide_b")]
pages = [p for r in morceaux for p in r.pages]
N = len(pages)
debut_tableau = len(morceaux[0].pages)

# Texte de chaque page (pdftotext sur la fusion brute) pour repérer les titres.
brut = PdfWriter()
for p in pages:
    brut.add_page(p)
tampon = io.BytesIO(); brut.write(tampon)
txt = subprocess.run(["pdftotext", "-layout", "-", "-"], input=tampon.getvalue(), capture_output=True, check=True).stdout.decode("utf-8")
textes = txt.split("\f")[:N]
assert len(textes) == N, (len(textes), N)


def trouve(motif, depuis=0, drap=0):
    for k in range(depuis, N):
        if re.search(motif, textes[k], re.M | drap):
            return k
    raise SystemExit(f"titre introuvable : {motif}")


PARTIES = [(1, "Analyse du tableau de mai 2017"), (2, "Ce qui change dans la version 2026"), (3, "Le tableau 2026 et sa légende"),
           (4, "Justification ligne par ligne"), (5, "Principes de prescription"), (6, "Fiches posologiques"),
           (7, "Récapitulatif des doses"), (8, "Références")]
debuts = {}
for n, t in PARTIES:
    debuts[n] = debut_tableau if n == 3 else trouve(rf"^\s*{n}\s+{re.escape(t)}\s*$", 1)
assert [debuts[n] for n in range(1, 9)] == sorted(debuts.values()), debuts

groupes = [(g["titre"], trouve(rf"^\s*{re.escape(g['titre'])}\s*$", debuts[4], re.I)) for g in data.GROUPES]
fiches = [(guide.nom(i), trouve(rf"^\s*{re.escape(guide.nom(i))}\s+{re.escape(guide.COL[i]['marque'])}", debuts[6])) for i in data.IDS]
assert all(debuts[4] <= k < debuts[5] for _, k in groupes) and all(debuts[6] <= k < debuts[7] for _, k in fiches)

# Pied de page (pas sur la couverture).
w = PdfWriter()
for k, p in enumerate(pages):
    if k:
        L, H = float(p.mediabox.width), float(p.mediabox.height)
        b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(L, H))
        c.setFont("Helvetica", 7.5); c.setFillColorRGB(.33, .33, .33)
        y = 9 * mm
        c.drawString(15 * mm, y, "Individualiser le traitement par antidépresseur — guide détaillé 2026 · Philippe Teboul M.D.")
        c.drawRightString(L - 15 * mm, y, f"page {k + 1} / {N}")
        c.save(); b.seek(0)
        p.merge_page(PdfReader(b).pages[0])
    w.add_page(p)

# Signets.
w.add_outline_item("Couverture et sommaire", 0)
for n, t in PARTIES:
    parent = w.add_outline_item(f"{n}. {t}", debuts[n])
    if n == 4:
        for g, k in groupes:
            w.add_outline_item(g.capitalize(), k, parent=parent)
    if n == 6:
        for nm, k in fiches:
            w.add_outline_item(nm, k, parent=parent)
w.page_mode = "/UseOutlines"
w.add_metadata({"/Title": "Individualiser le traitement par antidépresseur — guide détaillé 2026",
                "/Author": "Philippe Teboul M.D.",
                "/Subject": "Analyse du tableau de mai 2017, tableau 2026, justification ligne par ligne, principes de prescription, "
                            "fiches posologiques et références",
                "/Keywords": "antidépresseurs; dépression; CANMAT 2023; INESSS; posologie; Canada"})
for p in w.pages:
    p.compress_content_streams(level=9)
w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
w._root_object[NameObject("/Lang")] = TextStringObject("fr-CA")
with open(DEST, "wb") as f:
    w.write(f)

pj = {str(n): debuts[n] + 1 for n, _ in PARTIES}
ancien = json.load(open(os.path.join(OUT, "pages.json"))) if os.path.exists(os.path.join(OUT, "pages.json")) else {}
stable = {k: v for k, v in ancien.items() if k != "fiches"} == pj
pj["fiches"] = {i: k + 1 for i, (_, k) in zip(data.IDS, fiches)}   # pour les liens de l'outil /antidepresseurs/choix/
json.dump(pj, open(os.path.join(OUT, "pages.json"), "w"))
print("pages", N, "parties", {k: v for k, v in pj.items() if k != "fiches"}, "stable" if stable else "CHANGÉ")
print("groupes", [(g[:20], k + 1) for g, k in groupes])
print("fiches", [(nm, k + 1) for nm, k in fiches])
