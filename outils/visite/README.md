# Guides de visite

HTA, puis diabète, ITSS, ménopause, MPOC, asthme et ostéoporose. Un moteur commun, un fichier par guide.

- `visite/visite.js` et `visite/visite.css` : formulaire, conduites, note en puces. Une réponse cachée ne compte jamais.
- `<guide>/<guide>.js` : `src` (sources), `groupes` (questions), `calc(s)` (alertes, étapes, options, écartés, suivi) et `note(s)`. Toute conduite porte `s`, la clé d'une source, avec la page du PDF (`"pmn#5"`).
- `outils/visite/pages.json` : titre, méthode et carte de « Aide à la décision ».
- `python3 outils/visite/page.py` écrit les pages et les cartes ; ensuite `python3 outils/aide-decision/recherche.py`.
- `node outils/visite/verifier.cjs` : sources connues, conduites sans source refusées, 6000 profils au hasard et cas cliniques (`outils/visite/cas/<guide>.cjs`).
- `SCENARIOS=visite node tests/site.test.mjs` : chaque page dans le navigateur.

Règle : aucune dose, aucun seuil ni ordre de préférence sans source. Sinon, le choix reste au clinicien.

## Guides v2 (`v2: true`, et `"v2": true` dans pages.json)

Modèle : `rash/`. Ajouts du moteur, sans effet sur les guides qui n'ont pas `v2`.

- Champ `t: "rx"` : médicaments (catalogue `visite/medicaments.js`, produit par `outils/medicaments/verifier.py`). `cib` : classes offertes en boutons ; `passe` : traitements déjà essayés ; `s.rxa(champ, "classe")` pour le calcul. `calc` rend `impact: [{n, t, d, s}]`.
- Note collée : `visite/lecture.js` (règles, sans IA). `lex` : expression reconnue pour chaque réponse, sans accents ; `lire(ctx)` sur un champ ; `posSeul` : ne lit que les présences. Les phrases du clinicien sont gardées, par section.
- Négatifs : `neg: true` sur un groupe, `np` (formulation ; « = » pour une phrase complète), `utiles` (lesquels écrire). `s.abs` : absents confirmés. Rien n'est écrit pour une section non confirmée.
- Plan : `calc` rend `lignes: [{th, l: [{k, t, s, off, avec}]}]`, proposées d'avance et retirables ; `avec` : seulement si une conduite choisie correspond.
- Note : `sec` (ID, RC, ATT, RX, ATCD, ALL, HDV, HMA, EP, BIL), `nn` (hors note), `composer(s, api)`, `ident(s)`, `note().impression` avec `{t, l}`.
- Test : `SCENARIOS=notecollee`. Patients inventés seulement.
