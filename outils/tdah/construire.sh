#!/bin/sh
# Régénère /tdah/ (index.html et donnees.js) à partir de data.py, puis l'index de la recherche. tdah.js et tdah.css sont écrits à la main.
set -e
cd "$(dirname "$0")"
export PYTHONDONTWRITEBYTECODE=1
python3 page.py
python3 ../aide-decision/recherche.py
