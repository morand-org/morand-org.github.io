# CMFC Morand (prototype en ligne, page cachée)

Section d'étude pour l'examen de certification du CMFC (printemps 2027) : cas au style des SAMP (QCM et questions à menu) et
questions éclair, au style de Géographie, avec les mêmes comptes à venir. Page `/cmfc/` en ligne mais cachée (non indexée, sans
lien) jusqu'à la décision du propriétaire.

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

Règles du CMFC : *Lignes directrices pour la rédaction des Simulations écrites de prise en charge clinique (SAMP) du CMFC*
(août 2026) et *Plan directeur et spécifications du contenu du volet des SAMP* (juin 2026). Banque réécrite selon ces documents
le 15 déc. 2026 (choix du propriétaire).

- Un fichier par sujet, même rang que le registre : `{ sujet, note, cas: [...] }`.
- **Cas** (`C-<rang>-<numéro>`) : une vignette de 300 mots au plus, puis 2 à 5 questions (5 à 10 réponses attendues par cas),
  et son `milieu` : `bureau`, `hopital`, `urgence` ou `domicile` (domicile ou soins de longue durée). Vignettes d'environ 90 à
  130 mots depuis le 22 déc. 2026 (choix du propriétaire), comme les cas officiels du CMFC : antécédents, médicaments, signes
  vitaux, examen et résultats, dont des détails sans lien avec la réponse, sans jamais la trahir. Les renseignements
  nouveaux d'une question vont au début de son énoncé (« Le LCR montre… ») ; une question ne doit pas trahir la réponse d'une
  question précédente du cas.
- **Question** (`Q-<rang>-<numéro>`, numérotée à la suite dans le sujet) : sa `phase` (`anamnese`, `diagnostic`,
  `prise_en_charge`, `prevention`) ; l'énoncé finit par la question puis la consigne du CMFC (« Choisissez-en UNE. »,
  « Choisissez-en TROIS. »). Le constructeur tire de l'énoncé ce qu'il apprend de nouveau (`info`), que la page rappelle sous
  la vignette aux questions suivantes du cas.
- `format` : `qcm` (4 ou 5 choix, une bonne réponse) ou `menu` (`a_choisir` de 2 à 5 bonnes réponses, au moins 2 distracteurs
  par bonne réponse), les deux formats du SAMP. Choix sans point final, de longueur semblable (la bonne réponse ne doit pas se
  deviner à sa longueur : au plus 30 % des QCM où elle est la plus longue, autant la plus courte), sans absolus ni mots vagues
  (toujours, jamais, aucun, souvent…), énoncés sans négation, noms génériques, sigles écrits en toutes lettres.
- `explication` (affichée après la réponse), `pourquoi_pas` (une raison pour chaque choix faux), `perle` et
  `nuance_qc` (facultatifs). La bonne réponse suit la norme canadienne ; la particularité québécoise va dans `nuance_qc`.
- `sources` : extraits cités, rôle `principale` (soutient la réponse) ou `complementaire` (précise un cas, une exception).
- `statut` : deux étapes distinctes. `source_verifiee` (chaque affirmation comparée aux extraits cités) et `relue`
  (relecture clinique par un médecin, `null` tant qu'elle n'est pas faite). Une question non relue n'est pas validée.
  La relecture se fait sur `/cmfc/relecture/` (page sans lien depuis le site, réponses gardées sur l'appareil) ; son fichier se reporte avec
  `node outils/cmfc/appliquer-relecture.mjs fichier.json --ecrire`. `relue.empreinte` : un texte modifié ensuite n'est plus « relu ».

## Questions éclair (`eclair/`)

Deuxième format, demandé par le propriétaire le 17 déc. 2026 : des questions courtes, en plus des cas au style du CMFC, pour réviser
vite tous les sujets. Mêmes sources vérifiées, mêmes objectifs du registre, même statut (`source_verifiee`, `relue`).

- Un fichier par sujet, même nom que dans `questions/` : `{ sujet, note, questions: [...] }`.
- Question (`E-<rang>-<numéro>`, `format: "eclair"`) : une seule phrase interrogative de 45 mots au plus, sans négation ni
  consigne ; exactement 4 choix de 1 à 6 mots, une seule bonne réponse, de longueur semblable (au plus 25 % des questions éclair
  où elle est la plus longue, autant la plus courte), sans absolus ; une `explication` d'au plus 2 phrases et 60 mots ; `phase`,
  `objectifs`, `sources` et `nuance_qc` facultative comme pour les cas. Pas de `pourquoi_pas` ni de vignette.
- Niveau (23 déc. 2026, demande du propriétaire : les réponses étaient trop évidentes) : chaque faux choix est une erreur qu'un
  résident ferait vraiment (autre seuil, autre étape, autre population, diagnostic voisin), jamais une absurdité. Si la question se
  devine, en faire un mini-cas d'une phrase où il faut appliquer la règle. Un faux choix ne doit pas pouvoir se défendre : le comparer
  à l'explication et à l'extrait cité. Le vérificateur refuse les mots de remplissage connus (`REMPLISSAGE`, `REMPLISSAGE_ECLAIR`).
- Environ 15 à 20 questions par sujet, tirées seulement des extraits déjà vérifiés ; chaque nouveau lot reçoit les deux formats.

Dans chaque fichier, la bonne réponse est la première option (`bonnes: [0]`) ; la page mélange l'ordre. Le vérificateur ne peut pas savoir si
la réponse désignée est la bonne : avant chaque publication, relire la liste « question → bonne réponse » (`node outils/cmfc/lister-reponses.mjs <rang> …`).
Au lot 14, 107 réponses éclair sur 150 étaient mal désignées ; corrigées le jour même.

Vérification de cohérence (registre, sources, cas et questions, questions éclair, règles du guide, couverture, répartition par milieu et par phase) :

```bash
node outils/cmfc/verifier-banque.mjs
```

État au 2026-12-26 : 105 sujets sur 105, 499 cas et 1925 questions, plus 2483 questions éclair, aucune relue ; 577 sources, 2894 extraits vérifiés.

| Sujet | Cas | Questions | Questions éclair |
|---|---|---|---|
| Accident vasculaire cérébral (AVC) | 4 | 15 | 27 |
| Allergie | 4 | 15 | 26 |
| Anémie | 6 | 22 | 25 |
| Antibiotiques | 4 | 15 | 23 |
| Anxiété | 4 | 14 | 28 |
| Apprentissage | 5 | 16 | 23 |
| Aptitude mentale | 5 | 21 | 25 |
| Arthropathie | 5 | 19 | 24 |
| Asthme | 7 | 26 | 24 |
| Cancer | 5 | 20 | 23 |
| Cardiopathie ischémique | 6 | 25 | 24 |
| Céphalée | 4 | 15 | 28 |
| Cessation du tabagisme | 4 | 17 | 24 |
| Contraception | 4 | 15 | 25 |
| Convulsions | 4 | 18 | 31 |
| Counseling | 5 | 19 | 23 |
| Crise | 5 | 18 | 27 |
| Démence | 7 | 29 | 20 |
| Dépression | 7 | 28 | 20 |
| Dermatologie | 5 | 19 | 26 |
| Déshydratation | 4 | 16 | 22 |
| Deuil | 5 | 18 | 23 |
| Diabète | 7 | 28 | 21 |
| Diarrhée | 4 | 16 | 24 |
| Douleur | 5 | 21 | 27 |
| Douleur abdominale | 4 | 15 | 22 |
| Douleur au cou | 4 | 15 | 21 |
| Douleur chronique | 3 | 11 | 19 |
| Douleur thoracique | 4 | 11 | 15 |
| Dyspepsie | 4 | 16 | 20 |
| Dysurie | 4 | 15 | 18 |
| Empoisonnement | 4 | 15 | 25 |
| Enfants | 4 | 14 | 15 |
| Épistaxis | 3 | 12 | 22 |
| Éruption cutanée | 4 | 16 | 24 |
| Essoufflement | 4 | 14 | 20 |
| Étourdissements | 4 | 14 | 22 |
| Examen médical périodique et dépistage | 4 | 20 | 25 |
| Famille | 5 | 16 | 15 |
| Fatigue | 4 | 16 | 19 |
| Faux croup | 4 | 15 | 19 |
| Fibrillation auriculaire | 6 | 24 | 24 |
| Fièvre | 4 | 16 | 28 |
| Fractures | 4 | 16 | 24 |
| Grossesse | 12 | 37 | 20 |
| Habitudes de vie | 4 | 16 | 20 |
| Hépatite | 6 | 22 | 26 |
| Hyperlipidémie | 4 | 15 | 25 |
| Hypertension | 8 | 27 | 19 |
| Œil rouge | 5 | 20 | 25 |
| Immigrants | 4 | 16 | 25 |
| Immunisation | 5 | 20 | 25 |
| Incapacité | 3 | 12 | 24 |
| Infection urinaire | 4 | 19 | 23 |
| Infections | 5 | 18 | 20 |
| Infections des voies respiratoires supérieures | 4 | 17 | 25 |
| Infections transmises sexuellement | 4 | 18 | 24 |
| Infertilité | 4 | 15 | 23 |
| Insomnie | 3 | 13 | 26 |
| Insuffisance cardiaque | 6 | 25 | 22 |
| Insuffisance rénale | 5 | 18 | 26 |
| Lacérations | 5 | 20 | 25 |
| Lombalgie | 4 | 15 | 22 |
| Maladie chronique | 4 | 16 | 21 |
| Maladie pulmonaire obstructive chronique (MPOC) | 5 | 20 | 22 |
| Masse au sein | 6 | 27 | 33 |
| Mauvaises nouvelles | 5 | 18 | 20 |
| Médecine des voyages | 4 | 16 | 27 |
| Méningite | 7 | 23 | 15 |
| Ménopause | 4 | 15 | 23 |
| Nouveau-né | 4 | 19 | 28 |
| Obésité | 5 | 20 | 24 |
| Ostéoporose | 4 | 17 | 27 |
| Otalgie | 4 | 17 | 23 |
| Parkinsonisme | 4 | 14 | 25 |
| Patient difficile | 5 | 17 | 23 |
| Personnes âgées | 6 | 22 | 19 |
| Perte de connaissance | 5 | 17 | 26 |
| Perte de poids | 3 | 12 | 15 |
| Pneumonie | 4 | 18 | 27 |
| Problèmes médicaux multiples | 4 | 16 | 18 |
| Problèmes propres à chaque genre | 5 | 20 | 25 |
| Prostate | 5 | 22 | 30 |
| Réanimation cardio-respiratoire | 5 | 21 | 24 |
| Saignement gastro-intestinal | 4 | 15 | 22 |
| Saignement vaginal | 4 | 16 | 25 |
| Schizophrénie | 4 | 17 | 27 |
| Sexualité | 6 | 25 | 29 |
| Soins du nourrisson | 4 | 16 | 33 |
| Soins palliatifs | 6 | 22 | 15 |
| Somatisation | 4 | 15 | 22 |
| Stress | 3 | 10 | 21 |
| Suicide | 4 | 13 | 15 |
| Thrombose veineuse profonde | 4 | 16 | 23 |
| Thyroïde | 4 | 14 | 26 |
| Toux | 4 | 14 | 20 |
| Traumatisme | 5 | 19 | 27 |
| Trouble de comportement | 4 | 15 | 24 |
| Trouble de la personnalité | 4 | 16 | 22 |
| Troubles alimentaires | 4 | 14 | 25 |
| Usage de substances et addiction | 4 | 14 | 27 |
| Vaginite | 5 | 16 | 25 |
| Viol/agression sexuelle | 5 | 20 | 23 |
| Violence familiale (sexuelle, physique, psychologique) | 5 | 22 | 25 |
| Violence/patient agressif | 5 | 21 | 25 |

Répartition par rapport au plan directeur : milieux bureau 54 %, hôpital 12 %, urgence 20 %, domicile 13 % (plan 55, 15, 15, 15) ; phases anamnèse 18 %, diagnostic 31 %, prise en charge 37 %, prévention 13 % (plan 20, 35, 30, 15) ; questions éclair : anamnèse 18 %, diagnostic 34 %, prise en charge 33 %, prévention 15 %.

Le lot 2 (diabète, démence,
dépression, personnes âgées, soins palliatifs) vise plus de cas à domicile et en soins de longue durée, et plus de questions
d'anamnèse. Diabète : chapitres en vigueur des lignes directrices de Diabète Canada (3, 4, 7, 8, 13 de 2024, 14 de 2023, 15,
29 de 2025, 30, 31, 32, 37 et annexe 8), DOI confirmés dans Crossref. Démence : 3e Conférence canadienne de consensus (série
du JAMC 2008, articles 2, 4 et 6), 4e (résumé pour les médecins de famille, 2014) et 5e (2020), GÉCSSP (2015, réaffirmée en
2024) ; conduite automobile selon l'ACPM (révisé en janvier 2026), avec la nuance québécoise du guide de la SAAQ (rang 4). Dépression : CANMAT 2023, GÉCSSP (2025 : pas de dépistage par
questionnaire chez l'adulte, même à risque élevé, mais vigilance clinique) et Coalition canadienne pour la santé mentale des
personnes âgées (2021 ; seules les recommandations de 2021 ou marquées « Unchanged » sont citées). Personnes âgées : guides canadiens de
déprescription des benzodiazépines (2018) et des statines (2026), Société canadienne de gériatrie (Choisir avec soin, 2025),
GÉCSSP (vision, 2018) et, comme source provinciale signalée, le cadre « Approche adaptée à la personne âgée en milieu
hospitalier » (MSSS, 2011, actualité non confirmée) ; guides de déprescription des IPP et des antipsychotiques non lus
(PMC refuse le téléchargement). Soins palliatifs : Société canadienne des médecins de soins palliatifs (Choisir avec soin,
mise à jour de décembre 2024), modèle de l'Association canadienne de soins palliatifs (2013) et, comme source provinciale
signalée, la ligne directrice albertaine sur la douleur cancéreuse (SUPP-012, 2018) ; nuance québécoise des niveaux de soins
d'après l'INESSS (2016) ; guide de la Colombie-Britannique non lu (refus du site). Objectifs sans source vérifiée :
dépression (KE-019-12a et 12b, plan de retour au travail : politique de l'AMC refusée au téléchargement), douleur thoracique (syndrome aortique
aigu, syndrome coronarien, causes digestives et autres : KE-029-01, 03, 04a, 04b), suicide (KE-093-06 dépistage de
l'acétaminophène et de l'AAS, KE-093-07 patient traumatisé), grossesse (KE-045-09a et 09b, complications pendant le
travail ; la prééclampsie, la rupture des membranes et les saignements de la grossesse attendent aussi la SOGC).
Méningite : enfant de plus de 2 mois et contacts (Société canadienne de pédiatrie, MSSS) ; adulte d'après le guide
d'antibiothérapie régional du CISSS de Lanaudière (rang 4, `source_regionale`), faute de ligne directrice canadienne
nationale (choix du propriétaire, 15 déc. 2026). Le guide réserve la dexaméthasone de l'adulte au pneumocoque
soupçonné : les questions n'en dépendent pas. Grossesse : chapitres 2 à 6 des lignes
directrices nationales de l'ASPC (PDF de publications.gc.ca), Diabète Canada (chapitre 36) et GÉCSSP (2022).
Lot 3 (cardio-respiratoire ; les cas et les questions éclair visent plus d'anamnèse et de diagnostic, choix du
propriétaire) : asthme d'après la SCT (2021 ; enfant d'âge préscolaire, 2015, avec la SCP ; spirométrie, 2013 ; Choisir avec
soin, 2017) et la SCP (exacerbation aiguë, 2021, réaffirmée en novembre 2026 ; croup, 2026 ; bronchiolite, 2021). MPOC :
SCT (pharmacothérapie, 2023 ; réadaptation pulmonaire, 2010 ; dyspnée, 2011 ; spirométrie, 2013), GÉCSSP (tabac, 2025 ;
le Groupe d'étude a terminé son mandat le 31 mars 2026, ses lignes directrices restent publiées) et Choisir avec soin
(soins palliatifs, 2024), avec la nuance québécoise des niveaux de soins (INESSS, 2016). Sans source : KE-064-08
(comorbidités pendant une exacerbation). Cardiologie (insuffisance cardiaque, fibrillation auriculaire, cardiopathie
ischémique) : les lignes directrices de la Société canadienne de cardiologie n'ont pas pu être lues (ccs.ca : chaîne de
certificats incomplète ; Canadian Journal of Cardiology et cfp.ca : refus du téléchargement). Choix du propriétaire du
17 déc. 2026 : sources nationales lisibles d'abord, soit C-CHANGE 2022 (JAMC, recommandations de la SCC et d'autres sociétés),
Cœur + AVC (signes de crise cardiaque, angine) et Choisir avec soin (cardiologie, septembre 2025) ; à défaut, les lignes
directrices de la Colombie-Britannique (fibrillation auriculaire 2023, adaptée de la SCC 2020 ; insuffisance cardiaque 2023,
avec ses annexes pour les patients), source provinciale de rang 4 signalée dans la page (`source_regionale`). Sans source :
KE-011-03 (ne pas éliminer le diagnostic sur des tests limités) et KE-059-08 (absence de réponse au traitement comme signe
d'un pronostic qui s'assombrit). Présentations atypiques de la cardiopathie ischémique : seule celle de la femme a une source.
Lot 4 (pédiatrie : enfants, faux croup, fièvre, nouveau-né, soins du nourrisson ; choix du propriétaire du 18 déc. 2026) :
surtout la Société canadienne de pédiatrie (documents de principes, dont le nourrisson fébrile de 90 jours ou moins mis à jour
en mai 2026, le sepsis pédiatrique, la neutropénie fébrile, le croup, le congé du nouveau-né à terme, le sepsis précoce du
nouveau-né et les parents hésitants face aux vaccins ; fiches Soins de nos enfants ; Choisir avec soin ; page et foire aux
questions du Programme de réanimation néonatale, 9e édition), TREKK (croup, mars 2026) et le Relevé postnatal Rourke (2024,
version nationale française). Sources provinciales signalées (`source_regionale`) : l'avis de santé publique sur la chaleur
extrême de Santé Québec Capitale-Nationale (juin 2026) et, pour la vaccination, le Protocole d'immunisation du Québec. Le Guide
canadien d'immunisation (canada.ca) ne se lit pas d'ici : choix du propriétaire, questions seulement sur les principes communs
(contre-indications, conduite après une réaction, contacts d'une personne immunodéprimée), sans âges ni doses du calendrier,
avec une `nuance_qc`. Sans source : KE-043-04 (fièvre d'origine inconnue) et KE-043-08 (fièvre chez la personne âgée). Non
utilisés : l'ancien document sur l'infection urinaire qui hospitalise tout nourrisson fébrile de moins de 2 mois (contredit par
la mise à jour de 2026 sur le nourrisson fébrile) et l'algorithme détaillé du PRN (ordre des premières étapes, doses
d'adrénaline), dont seules la page du programme et la foire aux questions ont été lues.
Lot 5 (infections : antibiotiques, infections des voies respiratoires supérieures, infections transmises sexuellement,
infection urinaire, pneumonie ; choisi selon la recommandation, le propriétaire ayant demandé le 18 déc. 2026 de tout publier
au fur et à mesure sans le consulter) : guides d'usage optimal de l'INESSS (pharyngite-amygdalite, rhinosinusite, bronchite,
pneumonie de l'adulte, cellulite, infection urinaire de 14 ans et plus, ITSS : Chlamydia et gonorrhée, approche syndromique),
le Guide québécois de dépistage des ITSS (MSSS, 2019) et la page Québec.ca sur les antiviraux contre la grippe, tous signalés
comme sources provinciales (`source_regionale`) ; Société canadienne de pédiatrie (pneumonie, 2024 ; infection urinaire, 2026 ;
otite moyenne, pharyngite à streptocoque, allergie aux bêtalactamines, gestion des antimicrobiens, grippe 2026-2027), GÉCSSP
(chlamydia et gonorrhée, 2021) et Choisir avec soin (médecine familiale 2026, AMMI Canada, gériatrie, SCP). Nuances québécoises
en `nuance_qc` : âge du dépistage de la chlamydia et de la gonorrhée (GÉCSSP : dépistage opportuniste avant 30 ans ; GQDI :
dépistage annuel jusqu'à 25 ans) et âge d'admissibilité aux antiviraux (Québec.ca : 75 ans et plus ; CCNI : 65 ans et plus).
Non lus : le guide canadien des ITS de l'ASPC et les normes canadiennes de lutte antituberculeuse (canada.ca refuse la
connexion). Sans source : KE-054-06 (mononucléose), KE-080-04a (traiter les comorbidités en même temps) et KE-080-11
(recherche des contacts de tuberculose) ; l'infection urinaire de la grossesse n'est pas couverte (l'INESSS l'exclut et la
SOGC ne se lit pas).
Lot 6 (prévention et dépistage : cessation du tabagisme, examen médical périodique et dépistage, masse au sein, ostéoporose,
prostate ; choisi selon la recommandation, publication sans consultation demandée par le propriétaire le 18 déc. 2026) :
GÉCSSP (cancer colorectal, poumon, anévrisme de l'aorte abdominale, prostate 2014, fractures de fragilité 2023, cancer du sein,
tabac 2025), Ostéoporose Canada (ligne directrice 2023, d'après la présentation officielle aux cliniciens), Association des
urologues du Canada (hyperplasie bénigne de la prostate, 2022), Choisir avec soin (médecine familiale 2026) et le guide canadien
de déprescription des benzodiazépines (2018). Sources provinciales signalées (`source_regionale`) : INESSS, Québec.ca (PQDCS) et
la brochure du MSSS sur les examens complémentaires après une mammographie (26-243-01F), qui couvre KE-065-02b (soutien pendant
l'attente) ; lignes directrices de la Colombie-Britannique (tabac 2013, cancer du sein 2020, cancer de la prostate 2024). Écarts
traités : dépistage de l'ostéoporose (GÉCSSP, évaluation du risque d'abord chez la femme de 65 ans et plus, pas chez l'homme ;
Ostéoporose Canada, autres âges et hommes) : les questions évitent ce qui dépend de l'écart ou nomment la source ; APS (GÉCSSP :
ne pas dépister ; Colombie-Britannique : décision éclairée de 55 à 69 ans), en `nuance_qc`. La mise à jour 2024 du GÉCSSP sur le
cancer du sein est un projet non entériné par l'ASPC (page archivée) : les âges de dépistage suivent le PQDCS (50 à 74 ans). Les
travaux du GÉCSSP ont été mis en pause en mars 2025 ; ses lignes directrices restent publiées. Tous les objectifs du lot ont une
source vérifiée.
Lot 7 (métabolique, sang et rein : anémie, hépatite, hyperlipidémie, insuffisance rénale, thyroïde ; choisi selon la
recommandation, publication sans consultation) : les lignes directrices nationales lisibles manquent pour la plupart de ces sujets
(Association canadienne pour l'étude du foie, Société canadienne de néphrologie : revues refusant le téléchargement), d'où, comme
sources provinciales signalées (`source_regionale`), les lignes directrices de la Colombie-Britannique (carence en fer 2019,
vitamine B12 et folates 2023, hépatites virales 2021, bilan hépatique anormal 2011, prévention primaire des maladies
cardiovasculaires 2021 mise à jour en 2023, insuffisance rénale chronique 2025 et ses annexes, examens de la fonction
thyroïdienne 2018), le Protocole d'immunisation du Québec (hépatites A et B) et la page du MSSS sur la prophylaxie postexposition
(2025). Sources nationales : C-CHANGE 2022 (lipides et risque global), GÉCSSP (hépatite C, 2017), Relevé postnatal Rourke (anémie
du nourrisson) et Choisir avec soin (médecine familiale, médecine interne, transfusion, hématologie, gastroentérologie,
hépatologie, néphrologie, endocrinologie). Écart signalé : dépistage de l'hépatite C (GÉCSSP 2017 : pas de dépistage de l'adulte
sans risque accru ; Colombie-Britannique 2021 : on peut l'envisager pour les personnes nées de 1945 à 1965) ; les questions suivent
le GÉCSSP et nomment l'écart. Le guide du bilan hépatique (2011) et celui de la carence en fer (2019) sont anciens : ils restent
en vigueur sur le site de la Colombie-Britannique, mais leur actualité n'est pas confirmée par une source plus récente. Sans source :
KE-095-03 pour la technique d'examen de la glande (seule la conduite devant une anomalie palpable est couverte) et KE-060-05 pour
les produits naturels (les AINS et les autres médicaments néphrotoxiques sont couverts).
Lot 8 (santé mentale et douleur : anxiété, céphalée, douleur chronique, insomnie, usage de substances et addiction ; choisi selon
la recommandation, publication sans consultation). Anxiété : ligne directrice canadienne de Katzman et coll. (BMC Psychiatry,
2014), la plus récente ligne directrice canadienne complète ; son actualité n'est pas confirmée par une source plus récente.
Céphalée : ligne directrice canadienne pour la première ligne (Becker et coll., Le Médecin de famille canadien, 2015, PDF de la
Société canadienne des céphalées), recommandations de 2013 de la Société canadienne des céphalées sur la crise migraineuse,
Choisir avec soin (céphalées 2020, neurologie 2022) et synthèse du JAMC sur l'hémorragie sous-arachnoïdienne (2012, archive de
Bibliothèque et Archives Canada) ; artérite à cellules géantes selon le parcours de l'Alberta destiné aux patients (MyHealth
Alberta, 2024 ; le parcours destiné aux cliniciens refuse le téléchargement), source provinciale signalée. Douleur chronique :
ligne directrice canadienne de 2025 sur la prescription d'opioïdes (résumé du Centre national de la douleur, Université
McMaster). Insomnie : ligne directrice canadienne de déprescription des BZRA (2018) et son algorithme (2019), Choisir avec soin
(psychiatrie, décembre 2026 ; gériatrie). Usage de substances : Repères canadiens sur l'alcool et la santé (CCDUS, 2023), ligne
directrice nationale de l'ICRAS sur le trouble lié à l'usage d'opioïdes (mise à jour 2024 et version française de 2018), Choisir
avec soin (médecine des toxicomanies, 2022) et, la ligne directrice nationale de 2023 sur le trouble lié à l'usage d'alcool (JAMC)
étant illisible d'ici, les lignes directrices de la Colombie-Britannique (2024) qui l'adaptent, source provinciale signalée. Sans
source canadienne lisible : KE-005-04b pour la violence et KE-005-07 pour les ressources communautaires, KE-012-02d, KE-028-01a,
01b, 02, 03a, 03b, 07, 08a, 08b et 09 (et KE-028-06 pour les ordonnances multiples), KE-058-02b. KE-101-06a, 07a et 07b
(opioïdes au long cours ou nouvelle ordonnance) sont traités dans le sujet Douleur chronique, avec les mêmes extraits.
Lot 9 (neurologie : accident vasculaire cérébral, convulsions, étourdissements, parkinsonisme, perte de connaissance ; choisi
selon la recommandation, publication sans consultation, parce que des lignes directrices nationales se lisent d'ici ; la santé
des femmes attend, les directives de la SOGC refusant le téléchargement). AVC : Recommandations canadiennes pour les pratiques
optimales de soins de l'AVC (Cœur + AVC : soins de l'AVC aigu, prévention secondaire, réadaptation). Parkinsonisme : ligne
directrice canadienne (Grimes et coll., JAMC 2019). Convulsions : document de principes de la Société canadienne de pédiatrie
sur l'état de mal épileptique (aucune source nationale lisible pour la crise aiguë de l'adulte), lignes directrices ontariennes
sur l'épilepsie (2015, remplacées ; le PDF de 2020 est illisible, ses polices étant mal encodées), source provinciale signalée,
monographie canadienne de la carbamazépine (rang 3) et Choisir avec soin (neurologie 2022). Étourdissements et perte de
connaissance : normes canadiennes d'aptitude à conduire du CCATM (2021, rang 3 ; nuance de la SAAQ pour le Québec), Choisir
avec soin (médecine d'urgence et médecine hospitalière, 2024), ACPM (signalement), Parachute (lignes directrices canadiennes
sur la commotion dans le sport, 2024) et ligne directrice de la Colombie-Britannique sur la commotion (2024), source provinciale
signalée. Sans source : KE-078-03 (examen du patient inconscient à la recherche de signes diagnostiques) ; KE-037-05 n'est
couvert que pour l'infarctus (signes de crise cardiaque de Cœur + AVC). KE-001-11 : la source canadienne déconseille l'AAS en
prévention primaire ; une perle de Q-001-015 le précise.
Lot 10 (santé des femmes : contraception, infertilité, ménopause, saignement vaginal, vaginite ; choisi selon la
recommandation, publication sans consultation). Les directives de la SOGC refusent le téléchargement (jogc.com, PDF de
sogc.org) : on s'appuie sur ses sites publics (menopauseandu.ca, pregnancyinfo.ca, yourperiod.ca, rang 3), sur Choisir avec
soin (obstétrique et gynécologie) et sur les synthèses canadiennes de la FMPE (rang 5 : contraception 2023, infertilité 2024,
ménopause 2022, santé gynécologique et troubles vulvaires 2017). Sources provinciales ou régionales signalées : Protocole de
contraception du Québec (INSPQ, 2024), INESSS (hormonothérapie, révisé en 2026 ; pertes vaginales, 2025), HealthLink BC
(grossesse ectopique, décollement), CIUSSS de l'Ouest-de-l'Île-de-Montréal (saignement du premier trimestre), SickKids
(vulvovaginite de l'enfant), Québec.ca et Éducaloi (adoption). Fillette : document de principes de la SCP sur l'abus sexuel.
Limites : KE-102-05 (candidose de la fillette) n'a pas de source canadienne directe, on relie les facteurs de risque (FMPE,
adultes) à la présentation du diabète (Diabète Canada) ; le saignement de la seconde moitié de la grossesse n'est couvert que
par une définition. Le contenu de la FMPE sur l'ulipristal pour les fibromes, périmé, n'est pas utilisé.

Lot 11 (digestif : déshydratation, diarrhée, douleur abdominale, dyspepsie, saignement gastro-intestinal ; choisi selon la
recommandation, publication sans consultation). Sources nationales ou canadiennes : consensus international dirigé par
l'Association canadienne de gastroentérologie sur l'hémorragie digestive haute (2019), ligne directrice canadienne sur le syndrome du côlon irritable
(2019), ligne directrice canado-américaine sur la dyspepsie (résumé seulement), synthèses du JAMC sur la maladie cœliaque,
l'hyperémèse gravidique et la diverticulite, Société canadienne de pédiatrie, Choisir avec soin. Sources provinciales
signalées dans la page : HealthLink BC, ligne directrice de la C.-B. sur la diarrhée infectieuse, Québec.ca, MSSS.
KE-026-03c n'est couvert par aucune question, faute de source directe. L'anévrisme de l'aorte n'est abordé que par le dépistage.

Lot 12 (allergie, dermatologie, épistaxis, éruption cutanée, œil rouge, otalgie ; choisi selon la recommandation,
publication sans consultation). Sources nationales ou canadiennes : synthèses de la Société canadienne d'allergie et
d'immunologie clinique (anaphylaxie, urticaire, rhinite et allergie aux médicaments, 2024 et 2025 ; conjonctivite allergique, 2020),
JAMC (épistaxis antérieure 2022, otite externe 2026), Le Médecin de famille canadien (acné, otalgie projetée, épistaxis de l'enfant,
répercussions psychosociales : résumés seulement), Société canadienne de pédiatrie, Agence de la santé publique du Canada,
Choisir avec soin (dermatologie), INESSS (cellulite). Sources provinciales signalées dans la page : HealthLink BC
(cancer de la peau, urgences cutanées, œil rouge), faute de ligne directrice nationale lisible sur ces points.

Lot 13 (arthropathie, douleur au cou, fractures, lacérations, lombalgie, traumatisme ; choisi selon la recommandation,
publication sans consultation). Sources nationales ou canadiennes : Choisir avec soin (rhumatologie, orthopédie, médecine
d'urgence, rachis), JAMC (goutte, polymyalgie rhumatismale, règle canadienne du rachis cervical, myélopathie), TREKK
(fractures et polytraumatisme de l'enfant), CORE Back Tool, Société canadienne de pédiatrie. Sources provinciales signalées dans la page :
Protocole d'immunisation du Québec (tétanos), SAAQ, BC Emergency Health Services (traumatisme de l'adulte, choc, hypothermie)
et HealthLink BC. Sans source canadienne lisible : KE-027-05 (toutes les vertèbres visibles à la radiographie), laissé de côté.

Lot 14 (dysurie, empoisonnement, essoufflement, infections, réanimation cardio-respiratoire, thrombose veineuse profonde, toux ;
choisi selon la recommandation, publication sans consultation). Sources nationales ou canadiennes : Thrombose Canada, JAMC,
TREKK, Choisir avec soin, Parachute (prévention des intoxications), Société canadienne de soins intensifs et
sociétés canadiennes déjà citées. Sources provinciales signalées dans la page : Centre antipoison du Québec, INESSS,
BC Emergency Health Services (réanimation, intoxications) et HealthLink BC. Sans source canadienne lisible : les protocoles propres
à la digitale et à la cocaïne (KE-084-04 est couvert par l'hyperkaliémie, les causes réversibles, les opioïdes et les tricycliques).

Lot 15 (cancer, fatigue, habitudes de vie, maladie chronique, obésité, perte de poids, problèmes médicaux multiples ;
choisi selon la recommandation, publication sans consultation). Sources nationales ou canadiennes : Obésité Canada (ligne directrice
de l'adulte, mise à jour 2025 sur les médicaments), ligne directrice canadienne sur l'obésité pédiatrique, JAMC, Directives
canadiennes en matière de mouvement, Le Médecin de famille canadien, Groupe d'étude canadien, Choisir avec soin, Diabète Canada.
Sources provinciales signalées dans la page : BC Guidelines et HealthLink BC. Limites : KE-081-06 (limites aux consultations) ne
repose que sur le résumé d'une étude canadienne ; plusieurs articles (fatigue, perte de poids, suivi du cancer du sein) n'ont été lus qu'en résumé.

Lot 16 (aptitude mentale, douleur, immigrants, immunisation, incapacité, médecine des voyages ; choisi selon la
recommandation, publication sans consultation). Sources nationales ou canadiennes : Société canadienne de pédiatrie (énoncés et
Soins aux enfants néo-canadiens), Association canadienne de protection médicale, ISMP Canada, Choisir avec soin, Centre canadien
d'hygiène et de sécurité au travail, voyage.gc.ca, JAMC, Le Médecin de famille canadien. Sources provinciales signalées dans la page :
Protocole d'immunisation du Québec, Guide santé-voyage de l'INSPQ, Collège des médecins, Curateur public, MSSS, Éducaloi, BC
Guidelines, HealthLink BC. Limites : pas de question sur les âges et les doses du calendrier vaccinal ; les effets de la perte du
permis de conduire (KE-007-08) reposent surtout sur le jugement clinique ; les règles de garde sont celles du Québec, signalées
comme telles ; plusieurs articles n'ont été lus qu'en résumé.

Lot 17 (crise, schizophrénie, somatisation, stress, trouble de comportement, trouble de la personnalité, troubles alimentaires ;
choisi selon la recommandation, publication sans consultation). Sources nationales ou canadiennes : lignes directrices canadiennes sur
la schizophrénie, Société canadienne de pédiatrie, Association canadienne de protection médicale, CAMH, Centre for Effective Practice,
Choisir avec soin, Centre canadien d'hygiène et de sécurité au travail, Le Médecin de famille canadien. Sources provinciales signalées
dans la page : MSSS, Québec.ca, HealthLink BC, guide de la Colombie-Britannique sur les soins tenant compte des traumas, Éducaloi.
Limites : les lignes directrices sur la schizophrénie et deux articles n'ont été lus qu'en résumé ; les sources sur les troubles
alimentaires et la somatisation sont surtout pédiatriques ; la garde en établissement suit les règles du Québec, signalées comme
telles ; plusieurs questions de communication reposent sur le jugement clinique.

Lot 18 (problèmes propres à chaque genre, sexualité, viol et agression sexuelle, violence familiale, patient agressif ; choisi selon la
recommandation, publication sans consultation). Sources nationales ou canadiennes : Association canadienne des médecins d'urgence, Société
canadienne de pédiatrie, SOGC, Diabète Canada, Association des urologues du Canada, Association canadienne de protection médicale, Cœur +
AVC, Commission de la santé mentale du Canada, Centre canadien d'hygiène et de sécurité au travail, Le Médecin de famille canadien.
Sources provinciales signalées dans la page : MSSS (agression sexuelle, prophylaxie postexposition), INSPQ, HealthLink BC, BC Emergency
Health Services. Limites : quatre articles et la ligne directrice sur la dysfonction érectile n'ont été lus qu'en résumé ; le consensus de
la SOGC sur la violence date de 2005 et le guide du MSSS sur l'agression sexuelle, de 2011 (la prophylaxie contre le VIH suit le guide de
2024) ; la conduite devant l'agitation suit un guide préhospitalier de la Colombie-Britannique ; plusieurs questions de communication
reposent sur le jugement clinique.

Lot 19, dernier lot : les 105 sujets sont couverts (apprentissage, counseling, deuil, famille et maladie, mauvaises nouvelles, patient
difficile ; choisi selon la recommandation, publication sans consultation). Sources nationales ou canadiennes : Société canadienne de
pédiatrie, Association canadienne de protection médicale, Collège des médecins de famille du Canada, CAMH, conférences canadiennes sur la
démence, Le Médecin de famille canadien. Source provinciale signalée dans la page : HealthLink BC. Limites : plusieurs articles du Médecin
de famille canadien n'ont été lus qu'en résumé, et certains sont anciens (1980 à 2001) ; l'annonce d'une mauvaise nouvelle suit surtout le
guide de l'ACPM sur la divulgation d'un préjudice, appliqué aux mauvaises nouvelles en général ; l'autoapprentissage du médecin repose sur
les pages des programmes du CMFC ; plusieurs questions de communication reposent sur le jugement clinique.

## Relecture des distracteurs (22 décembre 2026)

Documents officiels relus : lignes directrices de rédaction des SAMP (août 2026), plan directeur (juin 2026) et les cinq
cas types à choix multiples publiés en décembre 2026 (contraception, ostéoporose, thrombose veineuse profonde). Constat :
des distracteurs de remplissage, sans lien avec le problème, rendaient certaines questions trop faciles. Environ 120 questions
ont reçu des distracteurs de la même catégorie que la bonne réponse, qu'un candidat peu préparé pourrait choisir. La question
E-078-025 confondait la première crise et l'épilepsie connue : son énoncé est corrigé.

Règles pour les prochaines questions : chaque distracteur reflète une erreur de raisonnement qu'on peut nommer ; même catégorie
que la bonne réponse ; pas de renseignement sans rapport (le vérificateur bloque les mots de remplissage connus, `REMPLISSAGE`).

## Page `/cmfc/` (prototype caché)

**Le guide d'abord** (demande du propriétaire, 24 déc. 2026) : le guide de lecture est l'outil principal d'étude, les banques de questions
viennent ensuite. L'accueil suit cet ordre : 1. le guide (encadré beige, « Reprendre » à la première section non lue, cinq prochains sujets) ;
2. les banques de questions (sélecteur de format, défi, révision, examen blanc, duel, statistiques) ; 3. les sujets, dont le titre mène au
guide et le bouton aux questions. `#section-NNN-ancre` pose seulement les questions d'une section, sans limite quotidienne, et la fin
ramène à cette section. Même présentation partout (accueil, jeu, duel, statistiques, guide) : double filet, arrondis de 4 à 6 px,
étiquettes en minuscules, un seul bouton plein par écran.

Depuis le 27 déc. 2026 (choix du propriétaire) : `/cmfc/` est indexée et au plan du site, avec l'image de partage `morand/og-cmfc.png` ; le guide, le duel et les
statistiques restent non indexés. Pastille « Nouveau » sur l'accueil. En haut de la page : chiffres clés, « Reprendre où vous étiez » (lecture et écoute) et date
de l'examen (`but` dans le progrès) avec les jours restants et le rythme de lecture. « Écouter » mène à `/cmfc/guide/<sujet>/#ecouter`.

Décisions du propriétaire (15 déc. 2026) : page non indexée, absente du plan du site ; depuis le 19 déc. 2026, seul un petit lien de
l'accueil y mène (« Examen CMFC » dans l'en-tête sur ordinateur, « CMFC » au téléphone, demande du propriétaire) ; progrès gardés sur
l'appareil (`localStorage` « morand-cmfc-v2 » ; la v1, en questions isolées numérotées autrement, est abandonnée), sans compte ni
classement pour l'instant (les comptes de Géographie et les règles de la base ne sont pas touchés).

- `cmfc/banque/` (`index.json`, léger, et un fichier par sujet, chargé au besoin ; `lire-banque.mjs` réunit le tout) : construit par `node outils/cmfc/construire-banque.mjs` (registre, sources et questions) ; à refaire après
  chaque changement de la banque. Les tests (`SCENARIOS=fichiers`) refusent une banque incohérente ou pas à jour.
- Chaque question s'affiche sous la vignette de son cas (milieu, rang de la question dans le cas) et, au besoin, la « suite du
  cas » : ce que les questions précédentes du cas ont appris.
- Plein écran (demande du propriétaire, 22 déc. 2026) : pendant une partie, la page ne défile pas (`cm-en-question`). La question
  rétrécit par crans pour tenir (`ajuster()`) ; sur un petit téléphone, un long cas se lit d'abord seul (« Voir les choix »), puis se
  replie (« Relire le cas »). La correction s'ouvre à droite sur ordinateur, en panneau au bas de l'écran sur téléphone et tablette ;
  « Question suivante » est toujours visible. Test : `SCENARIOS=cmfcEcran`.
- Sélecteur de format en tête des banques de questions (« Vignettes CMFC » ou « Questions éclair »), gardé sur l'appareil. Défi du jour et
  révision existent dans les deux formats, chacun avec son propre défi et sa propre limite de nouvelles questions ; la maîtrise d'un
  sujet compte les deux formats.
- Défi du jour (vignettes) : des cas entiers, de sujets différents, qui font 10 questions (3 ou 4 cas), les mêmes pour tous le même jour
  (heure de l'Est) ; les questions d'un cas gardent leur ordre ; correction après chaque question.
- Révision espacée, par question : une question manquée (ou réussie en partie) revient seule le lendemain, sous sa vignette ;
  réussie, dans 3, 7, 14, puis 30 jours, ensuite maîtrisée. Les questions jamais vues arrivent par cas, dans l'ordre du cas,
  10 par jour (le dernier cas peut être coupé : la suite vient le lendemain) ; sujet facultatif.
- Questions éclair : défi de 10 questions, un sujet après l'autre, les mêmes pour tous le même jour ; révision espacée au même
  rythme, 20 nouvelles par jour. Deux modes propres au format éclair, comme dans Géographie : contre-la-montre (2 ou 5 minutes,
  la bonne réponse s'affiche un instant, les questions manquées sont reprises à la fin avec leur correction) et série sans faute
  (la première erreur est corrigée en entier). Ces deux modes gardent un record par réglage (durée, sujet) sur l'appareil et ne
  changent pas le calendrier de révision.
- Pointage du CMFC : 1 point par bonne réponse choisie, 0 par mauvaise ; un menu « choisissez-en trois » vaut 3 points. Score en
  points et en pourcentage. Une question n'est réussie (pour la révision) qu'avec tous ses points.
- Examen blanc (22 déc. 2026, choix du propriétaire : format court seulement) : 10 cas de sujets différents en 1 heure, au rythme de
  l'épreuve écrite. Milieux selon le plan directeur (5 ou 6 cas au bureau, 1 ou 2 ailleurs) ; parmi 300 tirages, celui dont les phases
  s'écartent le moins du plan, en préférant les cas jamais vus. Pas de correction avant la fin ; le sujet du cas n'est pas affiché (ce
  serait un indice) ; on peut passer, marquer, revenir, changer. Quitter met en pause (`examen` dans le progrès de l'appareil). À la fin :
  points, bilan par phase et par milieu, correction de chaque question. Les réponses données comptent dans la révision ; les
  20 derniers résultats sont gardés (`examens`) et listés dans les statistiques.
- « Signaler une erreur » sous chaque correction (page et duel) : courriel prérempli vers `contact@trouvetaclinique.ca` (l'adresse déjà
  affichée dans le Guide), avec le numéro de la question (`lienErreur`, `suivi.js`).
- Choix mêlés à l'affichage (dans la banque, la bonne réponse est souvent la première) ; au défi, le même ordre pour tous.
- Mention « non relu par un médecin » retirée partout (pages, PDF, audio) à la demande du propriétaire (27 déc. 2026). `statut.relue` reste dans les
  données : seule une question réellement relue porte « Relue par un médecin ». Ne jamais écrire qu'un texte a été relu s'il ne l'a pas été.
- Style « Gravures » (approuvé par le propriétaire, 22 déc. 2026) : titre et hibou en en-tête, une gravure au trait par mode
  (`cmfc/gravures/*.webp`, dessinées avec Gemini). Elles servent de masque CSS (`.cm-grav[data-grav]`) : la couleur vient de
  `--cm-gravure`, donc un seul fichier sert au clair et au sombre. Un seul bouton plein par écran, les autres au trait.
- Encadré « Guide de lecture » de l'accueil (23 déc. 2026) : `gravures/guide.webp` garde ses couleurs au clair (signet vert) et sert de
  masque au sombre ; bouton de lecture plein, à l'encre. Même gravure en tête de `/cmfc/guide/`.
- Sujets : huit domaines repliables, pour l'affichage seulement (`DOMAINES` dans `cmfc/cmfc.js`), avec recherche et filtres.
  Un sujet absent de la liste paraît sous « Autres sujets ». Le titre ouvre le guide (quand le sujet est écrit), le bouton ouvre la révision du sujet.
- Tests : scénarios `cmfc` (vignettes), `cmfcExamen` (examen blanc) et `cmfcEclair` (questions éclair) de `tests/site.test.mjs`.

## Comptes, statistiques et duels (22 décembre 2026)

Mêmes comptes que Géographie (`capitales/compte/compte.js` : connexion Google, pseudo, portrait), facultatifs.

- `cmfc/suivi.js` : progrès de l'appareil (`morand-cmfc-v2`), réunion de deux appareils, envoi au compte, classements.
- `/cmfc/statistiques/` : sections du guide lues, réussite par sujet, par phase et par milieu, sujets à revoir, 30 derniers jours, duels (privé) ;
  classements publics : duels, défi du jour (vignettes, éclair), contre-la-montre (2 et 5 min) et série. Seules les parties
  « tous les sujets » y entrent.
- `/cmfc/duel/` : deux joueurs, chacun sur son appareil, code de 4 lettres ; questions éclair, tous les sujets (un sujet différent
  par question) ou un seul ; 5, 10 ou 20 questions ; 20 secondes ; 10 points, plus 1 par tranche de 2 secondes qui reste ;
  l'explication après chaque question ; récapitulatif et revanche. Mêmes parties (`duels/CODE`) que Géographie, marquées
  `jeu: "cmfc"`.

**À faire une fois, pour ouvrir la synchronisation et les classements** (les duels marchent sans cela) :

1. console.firebase.google.com → le projet de Morand → Realtime Database → onglet Règles.
2. Tout remplacer par le contenu de `capitales/duel/regles.json`, puis Publier. Seule la section `cmfc` est nouvelle.

D'ici là, la base refuse ces chemins : le progrès reste sur l'appareil, la page dit que les classements ouvriront bientôt, et
les records déjà faits y entrent d'eux-mêmes après la publication.

Test : `node tests/cmfc-duel.test.mjs` (émulateur Firebase, comme `tests/duel.test.mjs`) : partie entière à deux, avant et après
la publication des règles, règles, synchronisation, classements, suppression du compte.

## Direction artistique (`direction-artistique/`)

« Sceau de cèdre », approuvée le 14 déc. 2026 : composants de Géographie, accent vert cèdre, fond guilloché (généré par
`guilloche.cjs`), en-tête « buste et cèdre » (à produire), titre « Examen CMFC ». Maquette :
`construire-planche.cjs` (voir l'en-tête du script).

## Guide de lecture (`/cmfc/guide/`)

Un résumé par sujet, dans l'ordre officiel, chaque affirmation citée : format, règles et commandes dans `guide/README.md`.
Après un changement de la banque (`cmfc/banque/`), relancer aussi `node outils/cmfc/guide/construire-guide.mjs` : `renvois.json`
relie chaque question à la section à relire.

## Suivi des sources

`.github/workflows/verifier-liens-cmfc.yml`, le mardi matin : liens introuvables, puis sources vérifiées il y a plus d'un an
(`sources-a-revoir.mjs` ; `--tout` pour la liste complète). Chacun a son ticket. La date de vérification s'affiche sous chaque source.
