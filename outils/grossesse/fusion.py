"""Ajoute au guide.pdf le pied de page numéroté, les signets et les métadonnées.
Écrit pages.json (pages de début des parties, pour le sommaire de la couverture) et le PDF final."""
import io, json, os, re, subprocess, sys, tempfile
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm

import data, guide

OUT = os.environ.get("GRO_TMP") or os.path.join(tempfile.gettempdir(), "grossesse-guide")
DEST = sys.argv[1] if len(sys.argv) > 1 else os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "grossesse", "guide-grossesse-2026.pdf"))

source = os.path.join(OUT, "guide.pdf")
pages = PdfReader(source).pages
N = len(pages)
txt = subprocess.run(["pdftotext", "-layout", source, "-"], capture_output=True, check=True).stdout.decode("utf-8")
textes = txt.split("\f")[:N]
assert len(textes) == N, (len(textes), N)


def trouve(motif, depuis=0):
    for k in range(depuis, N):
        if re.search(motif, textes[k], re.M):
            return k
    raise SystemExit(f"titre introuvable : {motif}")


PARTIES = list(enumerate(guide.TITRES, 1))
debuts = {n: trouve(rf"^\s*{n}\s+{re.escape(t)}\s*$", 1) for n, t in PARTIES}
assert [debuts[n] for n in range(1, len(PARTIES) + 1)] == sorted(debuts.values()), debuts

# Sous-signets : périodes de la partie 2, questions de la partie 3.
sous = {2: [(t, trouve(rf"^\s*{re.escape(t)}\s*$", debuts[2])) for t, f in guide.PERIODES if any(f(i) for i in data.ITEMS)],
        3: [(q["lib"], trouve(rf"^\s*{re.escape(q['lib'])}(?=\s|$)", debuts[3])) for q in data.QUESTIONS]}
for n, l in sous.items():
    fin = debuts[n + 1]
    assert all(debuts[n] <= k <= fin for _, k in l), (n, l)

w = PdfWriter()
for k, p in enumerate(pages):
    if k:
        L, H = float(p.mediabox.width), float(p.mediabox.height)
        b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(L, H))
        c.setFont("Helvetica", 7.5); c.setFillColorRGB(.33, .33, .33)
        y = 9 * mm
        c.drawString(15 * mm, y, "Le suivi de grossesse en médecine familiale — guide détaillé 2026 · Philippe Teboul M.D.")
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
w.add_metadata({"/Title": "Le suivi de grossesse en médecine familiale — guide détaillé 2026",
                "/Author": "Philippe Teboul M.D.",
                "/Subject": "Checklist des visites prénatales selon l'âge gestationnel, conduites et note au dossier, d'après les protocoles "
                            "québécois, le MSSS, le PIQ et la SOGC",
                "/Keywords": "suivi de grossesse; prénatal; checklist; âge gestationnel; SOGC; MSSS; PIQ; résidents; médecine familiale; Québec"})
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
