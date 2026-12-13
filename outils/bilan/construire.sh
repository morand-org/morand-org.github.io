#!/bin/sh
# Régénère /bilan/ : l'outil (index.html, donnees.js) et le guide PDF (guide-bilan-2026.pdf).
# Données : data.py (profil, règles, sources). bilan.js et bilan.css sont écrits à la main. Ne pas modifier les fichiers produits à la main.
# Il faut Python 3 (pypdf, reportlab), Node avec Playwright (Chromium) et pdftotext (poppler-utils).
set -e
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
export BIL_TMP="${BIL_TMP:-${TMPDIR:-/tmp}/bilan-guide}"
mkdir -p "$BIL_TMP"
rm -f "$BIL_TMP/pages.json"
python3 page.py
# Deux passes : la première calcule les numéros de page du sommaire, la seconde les y inscrit.
for passe in 1 2; do
  python3 guide.py > /dev/null
  node pdf.cjs
  python3 fusion.py
done
