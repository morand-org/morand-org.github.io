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

## Sources (`sources/sources.json`)

- Une fiche par document : titre, organisme, référence, DOI, liens, rang (1 à 6, voir plus bas), statut (actuel,
  réaffirmé, remplacé en partie…), portée (population visée et exclusions), langue, date et méthode de vérification.
- Chaque fiche porte des **extraits** : citations mot pour mot du document, avec leur lieu (recommandation, tableau,
  figure) et les objectifs du registre qu'elles soutiennent (`SRC-BC-TEV-T3`…). Une question ne renvoie qu'à des extraits.
- Vérification : le fichier est produit par `sources/construire_sources.py`, qui lit le texte téléchargé du document, le normalise
  (Unicode, guillemets, espaces) et refuse toute citation absente du texte. Les figures sont lues dans le PDF.
- `a_verifier` : documents repérés mais dont le texte intégral n'a pas pu être lu. Aucune question ne s'y appuie.
- Rang des sources : 1 recommandation canadienne officielle (INESSS, GÉCSSP), 2 société médicale canadienne,
  3 organisme national ou professionnel, 4 recommandation provinciale ou institutionnelle, 5 synthèse, 6 étude primaire.
  Une recommandation provinciale (Québec, C.-B.) sert pour la nuance québécoise ou à défaut d'une source nationale lisible.

## Questions (`questions/`)

- Un fichier par sujet, même rang que le registre. Identifiant `Q-<rang>-<numéro>`.
- `format` : `qcm` (4 ou 5 choix, une bonne réponse) ou `menu` (au moins 6 choix, `a_choisir` = nombre de bonnes
  réponses), les deux formats du SAMP.
- `explication` (affichée après la réponse), `pourquoi_pas` (une raison pour chaque choix faux), `perle` et
  `nuance_qc` (facultatifs). La bonne réponse suit la norme canadienne ; la particularité québécoise va dans `nuance_qc`.
- `sources` : extraits cités, rôle `principale` (soutient la réponse) ou `complementaire` (précise un cas, une exception).
- `statut` : deux étapes distinctes. `source_verifiee` (chaque affirmation comparée aux extraits cités) et `relue`
  (relecture clinique par un médecin, `null` tant qu'elle n'est pas faite). Une question non relue n'est pas validée.

Vérification de cohérence (registre, sources, questions, couverture) :

```bash
node outils/cmfc/verifier-banque.mjs
```

État au 15 déc. 2026 : 72 questions (grossesse 26, hypertension 20, méningite 11, suicide 10, douleur thoracique 5),
aucune relue ; 17 sources, 126 extraits vérifiés. Objectifs sans source vérifiée : douleur thoracique (syndrome aortique
aigu, syndrome coronarien, causes digestives et autres : KE-029-01, 03, 04a, 04b), suicide (KE-093-06 dépistage de
l'acétaminophène et de l'AAS, KE-093-07 patient traumatisé), grossesse (KE-045-09a et 09b, complications pendant le
travail ; la prééclampsie, la rupture des membranes et les saignements de la grossesse attendent aussi la SOGC).
Méningite : enfant de plus de 2 mois et contacts (Société canadienne de pédiatrie, MSSS) ; adulte d'après le guide
d'antibiothérapie régional du CISSS de Lanaudière (rang 4, `source_regionale`), faute de ligne directrice canadienne
nationale (choix du propriétaire, 15 déc. 2026). Le guide réserve la dexaméthasone de l'adulte au pneumocoque
soupçonné : les questions n'en dépendent pas. Grossesse : chapitres 2 à 6 des lignes
directrices nationales de l'ASPC (PDF de publications.gc.ca), Diabète Canada (chapitre 36) et GÉCSSP (2022).

## Page `/cmfc/` (prototype caché)

Décisions du propriétaire (15 déc. 2026) : page non indexée, absente du plan du site, aucun lien vers elle ; progrès gardés sur
l'appareil (`localStorage` « morand-cmfc-v1 »), sans compte ni classement pour l'instant (les comptes de Géographie et les règles
de la base ne sont pas touchés).

- `cmfc/banque.json` : construite par `node outils/cmfc/construire-banque.mjs` (registre, sources et questions) ; à refaire après
  chaque changement de la banque. Les tests (`SCENARIOS=fichiers`) refusent une banque incohérente ou pas à jour.
- Défi du jour : 10 questions, les mêmes pour tous le même jour (heure de l'Est), deux par sujet ; correction après chaque question.
- Révision espacée : manquée (ou réussie en partie), retour le lendemain ; réussie, dans 3, 7, 14, puis 30 jours, ensuite
  maîtrisée ; 10 questions jamais vues par jour ; sujet facultatif.
- Menus : points partiels (part des bonnes réponses choisies).
- Choix mêlés à l'affichage (dans la banque, la bonne réponse est souvent la première) ; au défi, le même ordre pour tous.
- Toutes les questions s'affichent, avec « non relue » tant qu'un médecin ne les a pas relues (`statut.relue`).
- En-tête provisoire : le cèdre de Morand (`morand/ouverture-cedre.svg`) sur le guilloché (`cmfc/guilloche.svg`, généré par
  `direction-artistique/guilloche.cjs`), en attendant l'illustration « buste et cèdre ».
- Tests : scénario `cmfc` de `tests/site.test.mjs`.

## Direction artistique (`direction-artistique/`)

« Sceau de cèdre », approuvée le 14 déc. 2026 : composants de Géographie, accent vert cèdre, fond guilloché (généré par
`guilloche.cjs`), en-tête « buste et cèdre » (à produire), titre « Examen CMFC ». Maquette :
`construire-planche.cjs` (voir l'en-tête du script).
