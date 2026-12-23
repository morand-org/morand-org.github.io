# Guide de lecture CMFC (`/cmfc/guide/`)

Demande du propriétaire (23 déc. 2026) : un manuel de lecture complet pour l'examen, les 105 sujets dans l'ordre officiel, avec toute
l'information utile sur chaque sujet et ses sous-sujets ; les questions manquées renvoient à la section à relire.

## Choix du propriétaire (23 déc. 2026)

- **Forme** : pages web (une par sujet) et PDF (un par sujet, un complet), tirés du même texte.
- **Longueur** : de 2000 à 4000 mots par sujet, selon son ampleur.
- **Contenu** : chaque objectif du CMFC, puis le tour complet (définition, facteurs de risque, histoire et examen, diagnostic
  différentiel, investigation, traitement et doses, suivi, signaux d'alarme, prévention, populations particulières).
- **Sources** : 1) lignes directrices nationales et INESSS ; 2) guides provinciaux et revues canadiennes ; 3) organismes internationaux
  officiels (OMS, NICE, sociétés américaines ou européennes), signalés comme tels. Chaque affirmation cite sa source.
- **PABP en source principale** (demande du propriétaire, 23 déc. 2026) : quand un module du PABP (FMPE) couvre le point, c'est lui qu'on suit
  et qu'on cite d'abord. Une recommandation nationale plus récente l'emporte seulement si le module est dépassé, et le texte le dit. Le
  module reste hors du dépôt : on paraphrase et on cite, on ne republie pas un module réservé aux membres.
- **Renvois** : section exacte sous chaque correction ; à la fin d'une série ou d'un examen blanc et dans les statistiques, la liste des
  sections à relire selon les erreurs.
- **Outils** : tableaux et algorithmes redessinés (aucune figure copiée), encadrés « À retenir », « Pièges fréquents », « Signaux
  d'alarme », suivi de lecture (compte), encadrés « Au Québec » quand la pratique diffère de la norme canadienne.
- **Validation** : double contrôle (comparaison au texte de la source, puis seconde passe séparée), mention générale permanente ; pas de
  relecture par un médecin prévue.
- **Démarrage** : ordre officiel, sans arrêt, publication par groupes sans redemander.

## Fichiers

- `sujets/NNN.md` : le texte d'un sujet (format plus bas). `extraits/NNN.json` : les passages cités en plus de ceux de
  `../sources/sources.json`, comparés au texte téléchargé par `ajouter-extraits.py` (textes hors du dépôt, droits d'auteur).
- `construire-guide.mjs` : pages `cmfc/guide/`, `cmfc/guide/renvois.json` (question vers section) ; `--verifier` : tout est à jour.
- `verifier-guide.mjs` : chaque affirmation est citée, chaque nombre écrit se trouve dans les passages cités, chaque objectif est couvert,
  longueur, encadrés, style. `construire-pdf.cjs` : PDF.

## Format de `sujets/NNN.md`

- `@date AAAA-MM-JJ`, `@chapeau phrase d'introduction [cites]`.
- `## ancre | Titre | KE-001-01 KE-001-02` : une section et ses objectifs. `### Titre` : un sous-titre.
- Paragraphe, `- puce`, `  - sous-puce`, `1. étape`. Chaque bloc finit par ses passages : `[CSBPR-imagerie, G001-x]` (sans `SRC-`).
  `[ID; nb=3,6]` : nombres absents des passages, vérifiés à la main (calcul, conversion). `[=]` : phrase de liaison, sans fait clinique.
- `|| Titre` puis `| a | b |` : tableau (première ligne : en-têtes). Les passages dans une cellule, ou sur la ligne `|| Titre [ID]`.
- `!retenir`, `!piege`, `!alarme`, `!quebec` … `!fin` : encadré. `!algo Titre` … `!fin` : schéma (`? question`, `> réponse : conduite`,
  `. étape`).
- `**gras**` pour les mots clés. Aucun tiret cadratin.

## Compléments au format des sujets

- `@renvoi Q-001-005 ancre` : force la section « À relire » d'une question quand le calcul automatique se trompe.
- `{002#medicaments|texte}` ou `{068#|texte}` : lien vers une section ou vers le début d'un autre sujet. Un sujet pas encore écrit donne un texte sans lien.
