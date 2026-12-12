"""Ajoute au guide.pdf le pied de page numéroté, les signets et les métadonnées.
Écrit pages.json (pages de début des parties, pour le sommaire de la couverture) et le PDF final."""
import io, json, os, re, subprocess, sys, tempfile
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm

import data, guide

OUT = os.environ.get("BIL_TMP") or os.path.join(tempfile.gettempdir(), "bilan-guide")
DEST = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "bilan", "guide-bilan-2026.pdf"))

source = os.path.join(OUT, "guide.pdf")
pages = PdfReader(source).pages
N = len(pages)
txt = subprocess.run(["pdftotext", "-layout", source, "-"], capture_output=True, check=True).stdout.decode("utf-8")
textes = txt.split("\f")[:N]
assert len(textes) == N, (len(textes), N)


def trouve(motif, depuis=0, drap=0):
    for k in range(depuis, N):
        if re.search(motif, textes[k], re.M | drap):
            return k
    raise SystemExit(f"titre introuvable : {motif}")


PARTIES = list(enumerate(guide.TITRES, 1))
debuts = {n: trouve(rf"^\s*{n}\s+{re.escape(t)}\s*$", 1) for n, t in PARTIES}
assert [debuts[n] for n in range(1, len(PARTIES) + 1)] == sorted(debuts.values()), debuts

# Sous-signets : thèmes des parties 2 et 3, maladies de la partie 4.
sous = {}
for n, regles in ((2, [r for r in guide.FAIRE if r["groupe"] == "depistage"]), (3, [r for r in guide.FAIRE if r["groupe"] == "vaccin"])):
    sous[n] = [(th, trouve(rf"^\s*{re.escape(th)}\s*$", debuts[n])) for th in guide.themes(regles)]
sous[4] = [(lib, trouve(rf"^\s*{re.escape(lib)}\s*$", debuts[4])) for m, lib in data.MALADIES.items()
           if any(r.get("maladie") == m for r in guide.FAIRE)]
for n, l in sous.items():
    fin = debuts[n + 1]
    assert all(debuts[n] <= k < fin for _, k in l), (n, l)

w = PdfWriter()
for k, p in enumerate(pages):
    if k:
        L, H = float(p.mediabox.width), float(p.mediabox.height)
        b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(L, H))
        c.setFont("Helvetica", 7.5); c.setFillColorRGB(.33, .33, .33)
        y = 9 * mm
        c.drawString(15 * mm, y, "Le bilan périodique de l'adulte au Québec — guide détaillé 2026 · Philippe Teboul M.D.")
        c.drawRightString(L - 15 * mm, y, f"page {k + 1} / {N}")
        c.save(); b.seek(0)
        p.merge_page(PdfReader(b).pages[0])
    w.add_page(p)

w.add_outline_item("Couverture et sommaire", 0)
for n, t in PARTIES:
    parent = w.add_outline_item(f"{n}. {t}", debuts[n])
    for th, k in sous.get(n, []):
        w.add_outline_item(th, k, parent=parent)
w.page_mode = "/UseOutlines"
w.add_metadata({"/Title": "Le bilan périodique de l'adulte au Québec — guide détaillé 2026",
                "/Author": "Philippe Teboul M.D.",
                "/Subject": "Dépistages, vaccination (PIQ) et suivi des maladies chroniques selon le profil de l'adulte, d'après le GBPPC du MSSS "
                            "et les lignes directrices canadiennes",
                "/Keywords": "examen médical périodique; bilan annuel; dépistage; vaccination; PIQ; GBPPC; MSSS; INESSS; diabète; hypertension; Québec"})
for p in w.pages:
    p.compress_content_streams(level=9)
w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
w._root_object[NameObject("/Lang")] = TextStringObject("fr-CA")
with open(DEST, "wb") as f:
    w.write(f)

pj = {str(n): debuts[n] + 1 for n, _ in PARTIES}
ancien = json.load(open(os.path.join(OUT, "pages.json"))) if os.path.exists(os.path.join(OUT, "pages.json")) else {}
json.dump(pj, open(os.path.join(OUT, "pages.json"), "w"))
print("pages", N, "parties", pj, "stable" if ancien == pj else "CHANGÉ")
