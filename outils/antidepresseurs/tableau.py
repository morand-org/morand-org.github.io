"""Copie imprimable du tableau (page 1) et de sa légende (page 2) pour le guide PDF."""
import os, re, tempfile
ICI = os.path.dirname(os.path.abspath(__file__))
R = os.path.normpath(os.path.join(ICI, "..", "..", "antidepresseurs")) + os.sep
OUT = os.environ.get("AD_TMP") or os.path.join(tempfile.gettempdir(), "antidepresseurs-guide")
os.makedirs(OUT, exist_ok=True)
s = open(R + "index.html", encoding="utf-8").read()
tete = re.search(r"<head>.*?</head>", s, re.S).group(0)
s = s.replace(tete, '<head>\n<meta charset="utf-8">\n<title>Tableau 2026</title>\n<link rel="stylesheet" href="antidepresseurs.css">\n</head>')
s = re.sub(r'<h1 class="cache">.*?</h1>\n?', "", s, flags=re.S)
assert s.count('<div class="bas">') == 1
s = s.replace('<div class="bas">', '<div class="bas saut" id="bas">')
s = s.replace('<details class="l-plus">', '<details class="l-plus" open>')   # le guide PDF montre toute la légende
n0 = len(s)
s = re.sub(r'<p class="guide">.*?</section>\n?', "", s, flags=re.S)
assert len(s) < n0 and 'class="refs"' not in s and "plein-ecran" not in s
open(os.path.join(OUT, "tableau.html"), "w", encoding="utf-8").write(s)
c = open(R + "antidepresseurs.css", encoding="utf-8").read() + "@media print { .saut { break-before: page; } }\n"
open(os.path.join(OUT, "antidepresseurs.css"), "w", encoding="utf-8").write(c)
