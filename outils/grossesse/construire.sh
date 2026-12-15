#!/bin/sh
# Régénère /grossesse/ : l'outil (index.html, donnees.js) et le guide PDF (guide-grossesse-2026.pdf).
# Données : data.py (checklist, questions, conduites, sources). grossesse.js et grossesse.css sont écrits à la main. Ne pas modifier les fichiers produits à la main.
# Il faut Python 3 (pypdf, reportlab), Node avec Playwright (Chromium) et pdftotext (poppler-utils).
set -e
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
export GRO_TMP="${GRO_TMP:-${TMPDIR:-/tmp}/grossesse-guide}"
mkdir -p "$GRO_TMP"
rm -f "$GRO_TMP/pages.json"
python3 page.py
# Deux passes : la première calcule les numéros de page du sommaire, la seconde les y inscrit.
for passe in 1 2; do
  python3 guide.py > /dev/null
  node pdf.cjs
  python3 fusion.py
done
