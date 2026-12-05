#!/bin/sh
# Régénère /antidepresseurs/ : la page (index.html, antidepresseurs.css), le guide PDF et les données de l'outil /antidepresseurs/choix/.
# Données : data.py (cotes, renvois), refs.py (références), fiches.py (posologie). Ne pas modifier les fichiers produits à la main.
# Il faut Python 3 (pypdf, reportlab), Node avec Playwright (Chromium) et pdftotext (poppler-utils).
set -e
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
export AD_TMP="${AD_TMP:-${TMPDIR:-/tmp}/antidepresseurs-guide}"
mkdir -p "$AD_TMP"
rm -f "$AD_TMP/pages.json"
python3 page.py
python3 tableau.py
# Deux passes : la première calcule les numéros de page du sommaire, la seconde les y inscrit.
for passe in 1 2; do
  python3 guide.py > /dev/null
  node pdf.cjs
  python3 fusion.py
done
# Outil d'aide à la décision (/antidepresseurs/choix/ : index.html et donnees.js; choix.js et choix.css sont écrits à la main).
python3 choix.py
