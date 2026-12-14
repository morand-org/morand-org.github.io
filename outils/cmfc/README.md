# CMFC Morand (en préparation, rien n'est publié)

Section d'étude pour l'examen de certification du CMFC (printemps 2027) : QCM et questions à menu, au style de
Géographie, avec les mêmes comptes. Page prévue : `/cmfc/`, cachée (non indexée, sans lien) jusqu'à la fin du lot pilote.

## Registre des objectifs (`registre/`)

- `sujets.json` : les 105 sujets prioritaires, titres exacts de la table des matières française. Le rang est la position
  dans cette liste, pas un numéro du CMFC.
- Un fichier par sujet (`029-douleur-thoracique.json`…) : chaque élément clé et chaque sous-élément (a, b, c) est un
  objectif, avec son texte recopié mot pour mot, ses habiletés, ses phases et sa page. Identifiant stable :
  `KE-<rang>-<élément><lettre>` (ex. `KE-045-05b`).
- Habiletés et phases : libellé canonique de la Partie I ; quand le tableau imprime une autre forme (« Référer en
  consultation » pour Orientation, « Habileté technique »), elle est gardée dans `imprime`.
- Extraction : `python3 outils/cmfc/extraire_partie3.py <PDF> <sortie.json>` (colonnes lues par position, pages de
  suite comprises), puis lecture de l'image de chaque page avant de passer un sujet à « vérifié ».

Lot pilote vérifié le 14 déc. 2026 : douleur thoracique, grossesse, hypertension, méningite, suicide (54 objectifs).

Source : Crichton T, et al. *Les objectifs d'évaluation pour la certification en médecine de famille*, 2e éd.,
Collège des médecins de famille du Canada, 2020. Reproduction permise à des fins éducatives, personnelles et non
commerciales, avec attribution.

## Direction artistique (`direction-artistique/`)

« Sceau de cèdre », approuvée le 14 déc. 2026 : composants de Géographie, accent vert cèdre, fond guilloché (généré par
`guilloche.cjs`), en-tête « buste et cèdre » (à produire), titre « Examen CMFC ». Maquette :
`construire-planche.cjs` (voir l'en-tête du script).
