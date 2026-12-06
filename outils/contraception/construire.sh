#!/bin/sh
# Régénère /contraception/ : la page (index.html, contraception.css), le guide PDF et les données de l'outil /contraception/choix/.
# Données : data.py (cotes, renvois), refs.py (références), fiches.py (posologie). Ne pas modifier les fichiers produits à la main.
# Il faut Python 3 (pypdf, reportlab), Node avec Playwright (Chromium) et pdftotext (poppler-utils).
set -e
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
export CON_TMP="${CON_TMP:-${TMPDIR:-/tmp}/contraception-guide}"
mkdir -p "$CON_TMP"
rm -f "$CON_TMP/pages.json"
python3 page.py
python3 tableau.py
# Deux passes : la première calcule les numéros de page du sommaire, la seconde les y inscrit.
for passe in 1 2; do
  python3 guide.py > /dev/null
  node pdf.cjs
  python3 fusion.py
done
# Outil d'aide à la décision (/contraception/choix/ : index.html et donnees.js; choix.js est écrit à la main, choix.css est celui des antidépresseurs).
python3 choix.py
