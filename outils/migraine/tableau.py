"""Copie imprimable des deux tableaux (pages 1 et 2) et de leur légende (page 3) pour le guide PDF."""
import os, re, tempfile
ICI = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(ICI, "..", "..", "migraine")) + os.sep
OUT = os.environ.get("MIG_TMP") or os.path.join(tempfile.gettempdir(), "migraine-guide")
os.makedirs(OUT, exist_ok=True)
s = open(R + "index.html", encoding="utf-8").read()
tete = re.search(r"<head>.*?</head>", s, re.S).group(0)
s = s.replace(tete, '<head>\n<meta charset="utf-8">\n<title>Tableaux 2026</title>\n<link rel="stylesheet" href="migraine.css">\n</head>')
s = re.sub(r'<h1 class="cache">.*?</h1>\n?', "", s, flags=re.S)
assert s.count('<div class="bas">') == 1
s = s.replace('<div class="bas">', '<div class="bas saut" id="bas">')
s = s.replace('<details class="l-plus">', '<details class="l-plus" open>')   # le guide PDF montre toute la légende
n0 = len(s)
s = re.sub(r'<p class="guide">.*?</section>\n?', "", s, flags=re.S)
assert len(s) < n0 and 'class="refs"' not in s and "plein-ecran" not in s
open(os.path.join(OUT, "tableau.html"), "w", encoding="utf-8").write(s)
c = open(R + "migraine.css", encoding="utf-8").read() + "@media print { .saut { break-before: page; } .legende { margin-top: 0; } }\n"
open(os.path.join(OUT, "migraine.css"), "w", encoding="utf-8").write(c)
