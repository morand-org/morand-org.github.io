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
- **Outil principal** (24 déc. 2026) : le guide passe avant les banques de questions. Chaque section finit par « N questions sur cette
  section » (`/cmfc/#section-NNN-ancre`), chaque sujet par « Vérifiez ce que vous avez retenu ». Ces blocs ne sont pas dans les PDF et
  n'en changent pas l'empreinte.
- **Objectifs du CMFC en évidence** (demande du propriétaire, 24 déc. 2026) : chaque sujet s'ouvre sur « Ce que l'examen évalue » (tous les
  objectifs du registre, numéro et énoncé officiels mot pour mot, phases, habiletés, liens vers les sections) ; chaque section commence
  par l'énoncé de ses objectifs, ou dit qu'elle est un complément. Tout vient du registre, rien à écrire dans `sujets/NNN.md`.
- **Part lue** (demande du propriétaire, 24 déc. 2026) : une petite barre et un pourcentage par sujet, sur la page du guide et dans la liste
  des sujets de `/cmfc/` (`jauge`, `cmfc/suivi.js`) : sections marquées lues sur le nombre de sections du sujet.
- **Présentation** (24 déc. 2026) : celle de `/cmfc/` (`cmfc.css`, puis `guide.css`). La gravure `cmfc/gravures/livres.webp` est tirée de
  celle du hibou, déjà approuvée. Les règles pour téléphone sont limitées à `@media screen`, sinon elles s'appliquent aux PDF.
  Après un changement de style d'écran qui touche aussi l'impression : mettre `{}` dans `pdf.json`, puis refaire les PDF.

## Style du texte (révision d'ensemble, 24 déc. 2026)

- **Consignes à l'infinitif** (« Mesurer le potassium »), jamais « vous » à l'impératif ni « tu ». Dans « Pièges fréquents », l'infinitif
  décrit l'erreur ; la bonne conduite s'écrit alors « il faut… » ou « mieux vaut… ».
- **Mêmes abréviations partout** : RIN (pas INR), C-LDL, TDM (pas scan), mm Hg, mcg, « 2 fois par jour » (pas BID ni TID).
- Un module du PABP dépassé par une norme plus récente n'est pas suivi sur ce point, et le texte le dit.
- **PDF complet** : il n'est refait qu'avec `--complet`. Le refaire à la fin d'une série de changements, sinon il retarde sur les pages.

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

## Version audio (demande du propriétaire, 27 déc. 2026)

- **Bouton « Écouter »** en tête de chaque sujet, puis une barre au bas de l'écran (`cmfc/guide/ecoute.js`) : 15 secondes de recul ou d'avance,
  vitesse, section en cours. La position suit le progrès, donc le compte (`ecoute` de `cmfc/suivi.js`) ; la vitesse reste sur l'appareil (`morand-cmfc-ecoute`).
- **Voix** : Google Text-to-Speech, `fr-CA-Wavenet-B` (choix du propriétaire). **Règle : rien à payer.** WaveNet offre 4 millions de caractères
  par mois ; les 105 sujets en prennent environ 1,7 million. `produire.py` s'arrête à 3,7 millions. Projet Google « guide-audio », sans clé dans le dépôt.
- **Fichiers** : les MP3 (32 kbit/s, mono) sont dans le dépôt `audio` de la même organisation, servi à `/audio/cmfc/`, pour ne pas alourdir celui-ci.
- **Contenu lu** : tout le texte du sujet, sauf les énoncés officiels du CMFC, les sources et leurs numéros.
- Le 27 déc. 2026, la phrase « Il n'a pas été relu par un médecin » a été coupée des 105 enregistrements (environ 2 s, sans réencodage) et retirée de `textes.py`.
- `audio.json` : durée, début de chaque section, empreinte du texte lu. Un sujet absent n'a pas de bouton. Si le texte change après
  l'enregistrement, la page le dit ; si le nombre de sections change, la construction s'arrête : refaire l'audio du sujet.

Refaire l'audio : `python3 outils/cmfc/guide/audio/textes.py . <dossier>/textes`, copier `audio/produire.py` dans `<dossier>`, puis dans Cloud Shell
`python3 produire.py 001 042` (sans numéro : tous les sujets modifiés). Déposer les MP3 dans le dépôt `audio` (`cmfc/`), lancer `node outils/cmfc/guide/audio/enregistrer.mjs <audio.json de la production>`, puis `construire-guide.mjs`.
