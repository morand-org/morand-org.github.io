# Morand

Site statique des outils du médecin de famille, servi par GitHub Pages à www.morand.org.

| Adresse | Contenu | Source |
|---|---|---|
| `/` | Page couverture, installable, hors ligne | ce dépôt (`index.html`, `morand/`, `sw.js`) |
| `/confidentialite/` | Confidentialité et avertissements | ce dépôt |
| `/wealth/` | Wealth Morand | dépôt `wealth` de la même organisation (GitHub Pages de projet) |
| `/guides/` | Guide Morand : catalogue de guides cliniques | copie construite depuis Trouve ta clinique |
| `/map/` | Map Morand : carte interactive de la Montérégie | copie construite depuis Trouve ta clinique |
| `/crds/` | CRDS Morand : priorité, critères et prérequis des formulaires de l'APSS (`crds/crds_data.json`, recherche instantanée) | écrit ici : un fichier par formulaire dans `outils/crds/formulaires/` (transcrit et vérifié contre le PDF du MSSS), assemblé par `node outils/crds/construire-crds.mjs` |
| `/codes/` | Codes Morand : codes d'actes, CNESST, codes de vulnérabilité | `outils/construire-codes.mjs`, depuis le dépôt de Wealth |
| `/locomoteur/` | MSK Morand : aide à la décision par région, fiches résumées, fiches synthèse, fiches patients, infiltrations | `outils/locomoteur/` |
| `/entrainement/` | Entraînement clinique : cartes de raisonnement probabiliste | `entrainement/banque/`, `outils/entrainement/` |
| `/guides/aide-decision/` | Aide à la décision : tableaux 2026 (antidépresseurs, anxiété, douleur, migraine, insomnie, contraception), bilan de santé, grossesse, TDAH | `outils/<outil>/construire.sh` ; pages `/<outil>/` non indexées. Recherche de l'accueil : `python3 -I outils/aide-decision/recherche.py` (après un changement de molécule, de vaccin ou de carte) |
| `/capitales/` | Géographie : quiz, jeux du jour, duel, comptes ; non indexée | ce dépôt (`capitales/` ; style de l'accueil, des réglages et des questions : `accueil.css`, gravures de Gemini dans `gravures/`) |
| `/cmfc/` | Examen CMFC : page d'entrée indexée (le reste de la section, non), avec duel à deux (`/cmfc/duel/`) et statistiques (`/cmfc/statistiques/`) | `outils/cmfc/` (voir son README) |

## Mettre à jour la carte et les guides

```
git clone --depth 1 https://github.com/TrouveTaClinique/trouvetaclinique.github.io ../ttc
node outils/construire.mjs ../ttc [fichier de motifs personnels, hors dépôt]
```

La copie est fidèle, sauf : aucune mesure d'audience ; recherche assistée des guides masquée tant que
son adresse sous morand.org n'est pas fixée (`ADRESSE_IA` dans `outils/construire.mjs`) ; liens vers les
autres pages de Trouve ta clinique dirigés vers le site d'origine ; commentaires HTML retirés.

**Ajouts propres à Guide Morand** : les ressources de `outils/guides-ajouts.mjs` (même forme que
`guides/donnees.json`) sont ajoutées au catalogue à chaque construction : fiche dans son sujet, après sa
voisine (`apres`), en tête de « Récemment ajoutés », nombres mis à jour. Une ressource que le catalogue
d'origine contient déjà (même adresse) n'est pas ajoutée deux fois.

## Accueil clinique de l'Hôpital Pierre-Boucher (CRDS Morand)

Les 14 protocoles et les modalités d'accès viennent d'un relevé du portail de l'accueil clinique, fait par un
médecin connecté. Le relevé (JSON) reste hors du dépôt ; il contient aussi des fiches de services de 2015 qui ne
sont pas publiées.

```
node outils/crds/importer-accueil-pb.mjs <relevé.json>   # fabrique outils/crds/accueil-pierre-boucher.mjs
node outils/crds/construire-crds.mjs                      # refait crds/crds_data.json
```

Chaque ligne publiée est une ligne du relevé, choisie par son rang et recopiée telle quelle. Le portail coupe le
texte après le signe « < » : ces lignes ne sont jamais publiées, et la version de l'ordonnance les remplace quand
elle existe. Quand le portail et l'ordonnance diffèrent, les deux versions sont affichées et nommées.

## Codes Morand

Les codes viennent du dépôt de Wealth Morand, qui reste la source et vérifie leurs montants dans ses tests
(`js/repertoire.js`, `js/calc.js` pour la CNESST, `js/catalogues.js` pour les codes de vulnérabilité) :

```
node outils/construire-codes.mjs ../wealth    # refait codes/codes_data.json
```

Les tarifs en cabinet et le détail de chaque code (avis, règles, éléments de contexte, codes liés, lien vers la
section) viennent du Manuel des médecins omnipraticiens de la RAMQ (rémunération à l'acte), enregistré en .mht :

```
python3 outils/codes/extraire-manuel.py <manuel.mht> <date de consultation AAAA-MM-JJ>   # refait outils/codes/manuel-ramq.json
node outils/construire-codes.mjs ../wealth
```

Le texte est recopié sans reformulation. La construction s'arrête si un tarif en établissement du manuel diffère de
celui de Wealth. Les forfaits et suppléments de la Brochure no 1 prennent leur montant en cabinet dans le moteur de
Wealth (`MONTANTS_LIEU`). Un tarif en cabinet introuvable reste « à confirmer ». Les réglages de la page (mode : à
l'acte, en cabinet ; mixte ou horaire, en établissement ; palier de 500 inscrits) restent dans le stockage de l'appareil
(`morand.codes.reglages`). Au taux horaire, `h` vaut le montant payé en plus des heures (EP 40 : forfait de
responsabilité et suppléments d'examen ; forfaits payés dans tous les modes ; CNESST), « compris » pour les visites et
les interventions, ou null (à confirmer) : mêmes règles que le moteur de Wealth.

Wealth n'affiche plus ces codes : son en-tête mène ici. L'affichage (montants, part au mixte, « Compris », code 14
fermé, source et limite des codes de vulnérabilité) se vérifie donc dans le scénario `codes` de `tests/site.test.mjs`.

## MSK Morand

`/locomoteur/` : aide à la décision pour les consultations musculosquelettiques (12 ans et plus). Sceau :
`locomoteur/sceau-msk.webp` (« Évaluation · Diagnostic · Conduite »). Pendant la visite, le clinicien coche l'anamnèse et l'examen ; la page calcule le diagnostic
différentiel, affiche les alertes (Ottawa, drapeaux rouges), propose une conduite, ouvre la fiche de chaque diagnostic et
rédige la note au format des notes de clinique locomotrice (IDENTIFICATION, RAISON DE CONSULTATION, ANTÉCÉDENTS, HMA,
EXAMEN PHYSIQUE, EDU, INVESTIGATIONS, IMPRESSION DIAGNOSTIQUE, PLAN). Rien n'est transmis ni conservé. Neuf régions sont
ouvertes, indexées et inscrites au plan du site ; la base de données (`/locomoteur/donnees/`) ne l'est pas. L'adresse canonique
de chaque page est ajoutée par `outils/canonique.mjs`, que les générateurs appellent.

- `locomoteur/moteur.js` : moteur commun (probabilité de départ selon l'âge exact et le sexe, rapports de vraisemblance,
  groupes de tests qui se recoupent, concurrence entre diagnostics, règles, note, consignes de validation).
- `locomoteur/commun.js` : questions et blocs communs (identification, antécédents, HMA, drapeaux rouges, fonctionnel,
  ligaments et amplitudes, investigations, plan).
- `locomoteur/genou/donnees-genou.js` : région de référence. Une autre région = un fichier de données et une page
  `locomoteur/<région>/index.html`. Brouillons à reprendre au même format : `outils/locomoteur/brouillons/`.
- `locomoteur/interface.js`, `locomoteur/locomoteur.css` : l'interface (bouton « Tout normal » par bloc, « + Plan »).
- `locomoteur/fiches.json` : fiches MSK (série athlète, 70 ; série 50 ans et plus, 90), texte seulement, refait par
  `node outils/locomoteur/importer-fiches.mjs <fiches/> <fiches50/>`. Contenu rédigé de mémoire, à valider.

**Poids.** Chaque poids a un statut : `provisoire` (estimation clinique), `a_verifier` (valeur publiée citée de mémoire,
avec une piste), `verifie` (chiffre tiré d'une étude identifiée, avec sa source), `valide` (approuvé par le clinicien).
Les données viennent du document OpenEvidence du 21 novembre 2026, conservé tel quel dans
`outils/locomoteur/sources/2026-11-21-openevidence/` (parties A à H, avec leurs références). Les **grappes** (`grappes` du
fichier de données : Décary, Wagemakers, critères de l'ACR, règle NICE…) remplacent le RV des éléments qu'elles couvrent.
`node outils/locomoteur/lister-sources.mjs <région>` refait `outils/locomoteur/sources/<région>-poids.md` (chaque poids,
chaque grappe, chaque recommandation de conduite, avec sa source). Conduite : aide-mémoire de première ligne (Québec) du
même document ; mesures générales communes (analgésie adulte et enfant, AINS, dosage de la charge) dans `commun.js`.
Les questions pour OpenEvidence (bouton de la section « Sources et limites ») sont en anglais, à coller à la main.

Le scénario `locomoteur` de `tests/site.test.mjs` vérifie l'accueil de l'outil et un cas complet de genou.

## Lumisigouin (page cachée)

`/lumisigouin/` : 26 pistes originales de musique et de lumière (lampe du téléphone ou écran), et l'app Android en
téléchargement facultatif. On y arrive par le point final du titre de l'accueil (`.point-final`) ; la page est non
indexée et absente du plan du site. Tout reste dans `lumisigouin/` ; aucune donnée n'est envoyée.

- `pistes.js` : partitions de lumière. Entre 8 et 14 flashs par seconde, sans pause ; aucune lumière sans l'accord de sécurité.
- `sons/*.ogg` : environ 98 Mo, chargés une piste à la fois. Le service worker de l'accueil n'y touche pas.
- L'APK (104 Mo) n'est pas dans le site : avec lui, la publication de GitHub Pages dépassait sa limite de 10 minutes. Le
  bouton le prend dans l'historique du dépôt, par l'identifiant du commit (un commit l'ajoute, le suivant le retire). La clé de signature reste hors du dépôt.

## Duel des capitales (page cachée)

`/capitales/duel/` : deux ou trois appareils jouent en même temps aux quiz de `/capitales/` (capitales, drapeaux, drapeaux et
capitales, en choix multiples ; ou l'épingle sur la carte), sur 10, 20 ou 30 questions, avec tous les pays ou sans les 50 plus difficiles (les
50 moins peuplés hors d'Europe ; les leurres peuvent encore en venir). Un appareil crée la partie et reçoit un code de 4 lettres
(lien `/capitales/duel/#CODE`) ; un ou deux autres le rejoignent (un joueur arrivé pendant une partie joue la suivante).
Chaque question s'affiche au même moment sur tous les appareils, un seul
essai par joueur, et chacun marque selon sa vitesse : 5 secondes par question, et une bonne réponse vaut 10 points,
plus 1 point par demi-seconde restante au compteur, soit de 20 à 11 points (une mauvaise, 0). Le temps est mesuré sur chaque
appareil depuis l'affichage (un réseau lent ne désavantage pas). Sur la carte (la vue d'Épingle sur la carte,
`capitales/carte-vue.js`) : 10 secondes pour planter l'épingle, qui vaut (10 + 1 par seconde restante) × e^(−d / 1 492,7 km),
la moitié à 1 000 km environ ; chaque épingle porte le portrait du joueur. À trois : un mini-podium après chaque
question, un podium à la fin ; au classement, seule la 1re place est une victoire (ex æquo en tête : une nulle), les autres
comptent une défaite, et chacun garde ses points. Détails dans l'en-tête de `capitales/duel/duel.js`.
Identité : un joueur connecté joue sous son pseudo et son portrait (à changer dans Mon compte) ; sans compte, un nom
amusant et un portrait tirés au hasard, gardés sur l'appareil (« Un autre nom » en tire d'autres). À la fin d'un premier
duel, ce nom entre au classement des duels : un compte anonyme de Firebase (connexion « Anonyme » à activer dans la
console) le réserve comme un pseudo, et « Un autre nom » renomme ensuite aussi ses lignes du classement.

Les deux appareils passent par une base Firebase Realtime Database (Google, offre gratuite), sans aucun script de
Google : la page lui parle par son API REST et son flux en direct (EventSource). Y transitent le code, les noms entrés,
les questions et les réponses touchées ; une partie de plus d'un jour est effacée quand une autre est créée.

Relier la base (une fois) :

1. console.firebase.google.com → créer un projet (sans Google Analytics).
2. Créer → Realtime Database → Créer une base de données (emplacement au choix), en mode verrouillé.
3. Onglet Règles : coller `capitales/duel/regles.json`, publier. Une partie se lit et s'écrit par son code ; la liste
   des parties ne se lit que pour le ménage.
4. Copier l'adresse de la base (en haut de l'onglet Données) dans `capitales/duel/config.js` (`window.DUEL_BASE`).

Test : deux navigateurs jouent une partie entière, reliés par l'émulateur Firebase (Java ; rien ne sort de la machine) :

```
npx firebase-tools setup:emulators:database   # une fois : télécharge l'émulateur
node tests/duel.test.mjs
```

## Comptes des Capitales (facultatifs)

`/capitales/compte/` et `/capitales/classement/` : connexion Google facultative, pseudo et portrait (15 portraits,
`capitales/compte/avatars/`), progrès gardé d'un appareil à l'autre et classement public (contre-la-montre et séries
avec tous les pays, duels). Toujours sans script de Google : la connexion passe par la page de Google (OpenID Connect,
portée `openid` seulement : ni nom ni courriel), puis par l'API REST de Firebase Authentication ; les données vont
dans la même base que le duel. Détails et modèle des données dans l'en-tête de `capitales/compte/compte.js`.

Les règles de la base (`capitales/duel/regles.json`) protègent le reste : chacun n'écrit que son profil et ses
scores, un pseudo n'appartient qu'à un joueur, un score ne fait que monter et reste plausible (au plus une bonne
réponse par seconde au contre-la-montre, 195 de suite en série, +1 victoire et +600 points par duel, au plus un duel
toutes les 20 s). Un admin retire un joueur depuis le classement (bouton « Retirer du classement ») ; il ne peut plus
y revenir. Fin d'un duel : le résultat (victoire, défaite ou nulle) et les points partent séparément (les points par
tranches de 300) ; ce que la base refuse attend sur l'appareil et repart ensuite. La revanche part quand tous les joueurs
encore en ligne l'ont demandée. Bilan public des duels (`duelistes/{uid}` : défaites, nulles, séries, meilleure partie) : une partie
par écriture, et ses victoires doivent égaler celles du classement ; la première fois, les victoires d'avant comptent
comme une série sans défaite. Toucher un joueur au classement ouvre son profil ; Mon compte montre « Mes duels ».
Tant que les règles publiées n'ont pas `duelistes`, seules les victoires et les points partent (défaites et nulles
attendent sur l'appareil).

Ouvrir les comptes (une fois, après la base du duel) :

1. Console Firebase → Authentication → Commencer → Méthode de connexion → Google : activer (nom public : « Morand »,
   courriel d'assistance au choix), enregistrer. Noter l'« ID client Web » (configuration du SDK Web).
2. Authentication → Paramètres → Domaines autorisés : ajouter `www.morand.org`.
3. console.cloud.google.com, même projet → API et services → Identifiants → « Web client (auto created by Google
   Service) » : origine JavaScript autorisée `https://www.morand.org`, URI de redirection autorisé
   `https://www.morand.org/capitales/compte/`.
4. Realtime Database → Règles : coller de nouveau `capitales/duel/regles.json`, publier.
5. Paramètres du projet → Général : copier la « Clé API Web » dans `capitales/duel/config.js`
   (`window.CAPITALES_CLE`), et l'ID client Web dans `window.CAPITALES_GOOGLE`.
6. Se nommer admin : se connecter une fois, copier l'« Identifiant du compte » (Mon compte → Gérer mon compte), puis
   dans Realtime Database → Données, ajouter `admins/<identifiant>` = `true`.

Les deux valeurs vides, les comptes restent fermés : rien ne s'affiche et les jeux marchent sans compte.

Test : règles de la base, puis plusieurs navigateurs connectés par un faux service d'authentification (profil,
pseudo unique, classement, synchro, fin de partie, duel, retrait, suppression) :

```
node tests/compte.test.mjs
```

## Jeux de géographie : Palette, Défi du jour, Silhouettes

L'accueil `/capitales/` range les jeux en trois sections, chacune sur sa planche titrée d'un chiffre romain (I. Chaque
jour, II. À plusieurs, III. En solo ; une section Histoire pourra s'ajouter). Une carte seule dans sa section prend toute la
largeur sur ordinateur ; avec une 2e carte, on revient à deux par rangée. Chaque jeu a son écran de réglages (durée,
type de réponse, pays) avant de commencer. Le choix des pays offre tous les pays, un continent, « Les 50 plus
difficiles » (les 50 moins peuplés hors d'Europe, la même liste que le duel peut retirer ; records gardés sur l'appareil,
sans classement) et, pour les quiz, les listes personnelles (étoiles, à retravailler).

- **Palette** (`/capitales/couleurs/`) : un drapeau par jour, montré par ses couleurs en camembert ; on nomme le pays
  en 6 essais. Chaque essai donne la ressemblance de son drapeau (en %) et chaque essai manqué ajoute un indice
  (continent, population, première lettre, capitale). Données : `node outils/capitales/couleurs.mjs` (refait
  `capitales/couleurs/donnees.json` à partir des drapeaux du quiz).
- **Défi du jour** (dans `capitales/capitales.js`) : les mêmes 10 questions pour tous chaque jour (capitales, drapeaux,
  drapeaux et capitales, du plus connu au moins connu), tirées d'une graine faite de la date de Montréal ; un seul essai,
  résultat à partager en émojis. Série de jours : une flamme compte les jours d'affilée où le défi a été joué (« jours » du
  progrès, donc gardés sur le compte) ; elle tient jusqu'à minuit tant que le défi du jour reste à jouer (flamme éteinte).
- **Silhouettes** : quel pays a cette forme ? Contours de Natural Earth (domaine public) : voir l'en-tête de
  `outils/capitales/silhouettes.mjs`, qui refait `capitales/silhouettes.json`.
- **Épingle sur la carte** et **Atlas des capitales** (`capitales/carte.js`) : la carte (`capitales/carte.json`), son
  dessin et ses gestes (déplacement, zoom aux doigts) sont dans `capitales/carte-vue.js`, que le duel sur la carte reprend.
  Après chaque épingle (solo et duel), un mot selon la distance (Dans le mille ≤ 50 km, Tout près ≤ 300 km, Proche
  ≤ 1 000 km, Loin) ; le trait file de l'épingle à la capitale, qui apparaît au bout (`precision` et `reveler`).
- **Carte de maîtrise** : depuis l'écran d'un quiz déjà joué, l'atlas avec chaque pays selon sa cote dans ce quiz (or :
  maîtrisé ; or pâle : en cours ; rouille : à retravailler ; crème : jamais vu), une légende chiffrée et l'état dans la
  fiche du pays ; « Retour au quiz » rouvre son écran.

Les joueurs connectés entrent au classement du jour (`palette-AAAAMMJJ`, `defi-AAAAMMJJ` : un seul résultat par jour)
et au classement des Silhouettes. Après un changement de `capitales/duel/regles.json`, le republier dans la console
Firebase (Realtime Database → Règles).

## Recherche de l'accueil

`morand/recherche.js` cherche dans les données déjà publiées des outils (`guides/donnees.json`,
`crds/crds_data.json`, `codes/codes_data.json`, `map/data.json`), chargées au premier usage du champ. Rien n'est
transmis. Dans CRDS Morand, les favoris et les recherches récentes restent dans le stockage de l'appareil
(`morand.crds.favoris`, `morand.crds.recents`).

## Textes courts et « i »

Les descriptions restent courtes ; le détail se replie derrière un « i » : `<details class="info"><summary
aria-label="…">i</summary><div><p>…</p></div></details>`. Styles : `crds/crds.css` (pages au style CRDS, MSK et
Géographie), `antidepresseurs/choix/choix.css` (outils d'aide à la décision, `details.info` seulement : `p.info` y sert
aux fiches), `guides/aide-decision/aide-decision.css`. `morand/info.js` (facultatif) garde un seul « i » ouvert et le
referme par un toucher ailleurs ou par Échap.

Tableaux 2026 (antidépresseurs, anxiété, douleur, migraine, insomnie, contraception) : sous le tableau, une légende
courte (les cotes) reste visible; la légende complète et les renvois se replient derrière « Légende et renvois »
(`outils/<tableau>/page.py`). `morand/impression.js` les ouvre à l'impression; le guide PDF les reçoit ouverts
(`outils/<tableau>/tableau.py`).

## Tests

```
node tests/site.test.mjs                      # tout (Chromium, par Playwright)
SCENARIOS=crds,codes node tests/site.test.mjs
```

Le test sert le dépôt lui-même et bloque les autres sites. Scénarios : `pages`, `navigation`, `motsColles`,
`accueil`, `crds`, `codes`, `guide`, `sombre`, `fichiers`. À lancer avant chaque publication ; une correction
ajoute la vérification qui aurait échoué avant.

## Référencement

- `robots.txt` permet tout et annonce `sitemap.xml`. Le plan du site se refait avec
  `node outils/plan-du-site.mjs ../wealth` (date du dernier commit de chaque page). La carte (`/map/`) n'y
  est pas : son adresse canonique reste celle de Trouve ta clinique.
- Liens externes : `python3 -I outils/liens-morts.py` liste ceux qui ne mènent plus nulle part (ne modifie rien).
- Chaque page référencée a son adresse canonique sous `https://www.morand.org`, une description, un
  aperçu de partage 1200 × 630 (`morand/og-*.png`, `/wealth/og-wealth.png`) et des données structurées.
  Pour le Guide, `seoGuide()` de `outils/construire.mjs` les pose à chaque construction.

## Règles

- Aucun script d'une autre entreprise sur tout le site : sous une même adresse, il pourrait lire les
  données de Wealth Morand.
- Chaque section a son service worker et ne supprime que ses propres caches
  (`morand-accueil-`, `wealthmorand-`, `ttc-guides-`).
- Aucun nom de personne, courriel ou identifiant dans les fichiers.
