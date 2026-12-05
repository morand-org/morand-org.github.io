#!/bin/sh
# Régénère /douleur/ : la page (index.html, douleur.css), le guide PDF et les données de l'outil /douleur/choix/.
# Données : data.py (cotes, renvois), refs.py (références), fiches.py (posologie). Ne pas modifier les fichiers produits à la main.
# Il faut Python 3 (pypdf, reportlab), Node avec Playwright (Chromium) et pdftotext (poppler-utils).
set -e
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
export DOU_TMP="${DOU_TMP:-${TMPDIR:-/tmp}/douleur-guide}"
mkdir -p "$DOU_TMP"
rm -f "$DOU_TMP/pages.json"
python3 page.py
python3 tableau.py
# Deux passes : la première calcule les numéros de page du sommaire, la seconde les y inscrit.
for passe in 1 2; do
  python3 guide.py > /dev/null
  node pdf.cjs
  python3 fusion.py
done
# Outil d'aide à la décision (/douleur/choix/ : index.html et donnees.js; choix.js est écrit à la main, choix.css est celui des antidépresseurs).
python3 choix.py
