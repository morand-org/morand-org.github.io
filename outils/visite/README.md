# Guides de visite

HTA, puis diabète, ITSS, ménopause, MPOC, asthme et ostéoporose. Un moteur commun, un fichier par guide.

- `visite/visite.js` et `visite/visite.css` : formulaire, conduites, note en puces. Une réponse cachée ne compte jamais.
- `<guide>/<guide>.js` : `src` (sources), `groupes` (questions), `calc(s)` (alertes, étapes, options, écartés, suivi) et `note(s)`. Toute conduite porte `s`, la clé d'une source, avec la page du PDF (`"pmn#5"`).
- `outils/visite/pages.json` : titre, méthode et carte de « Aide à la décision ».
- `python3 outils/visite/page.py` écrit les pages et les cartes ; ensuite `python3 outils/aide-decision/recherche.py`.
- `node outils/visite/verifier.cjs` : sources connues, conduites sans source refusées, 6000 profils au hasard et cas cliniques (`outils/visite/cas/<guide>.cjs`).
- `SCENARIOS=visite node tests/site.test.mjs` : chaque page dans le navigateur.

Règle : aucune dose, aucun seuil ni ordre de préférence sans source. Sinon, le choix reste au clinicien.
