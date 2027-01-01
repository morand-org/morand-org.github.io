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

## Guides à diagnostics (`visite/diagnostic.js`)

Modèle : `humeur/`. `DIAG({...})` rend la configuration de `VISITE` : classement, fiches dépliables, un ou plusieurs diagnostics retenus (`multi: true`), moins probables avec motifs, plan et impression.

- Fiche : `id, g, n, nc, s, d`, `x` (diagnostic différentiel : `[fiche, ce qui distingue]`), `p` (signes et poids, « tris3 inso »), `c` (contre), `m` (poids si nié), `sit` (1 : situation et non diagnostic, sans certitude ni « En faveur » dans la note), `req` (« a|b c » : (a ou b) et c), `rq` (« a b|c » : (a et b) ou c), `ex(t, s)` et `exl` (exclusion et son motif), `ag`, `sx`, `u` (urgence) avec `al`, `k` (critères), `e` (études), `tx(s, H)` (conduites), `l(s, H)` (lignes du plan : `[thème, texte, source, condition, 0 | expression | { sans: expression } | "libre"]`), `grav`, `ph` (photos), `g2` (lien vers un autre guide).
- `derive(t, s)` : signes déduits d'un score, d'une analyse ou d'un médicament ; `connus(s)` : diagnostics déjà posés, retenus d'office au suivi ; `plus`, `lignes`, `retour(s, H, fs)` (ligne « Consulter sans attendre si » par défaut quand aucune fiche retenue n'en donne), `impact`, `alertes` : règles communes.
- `outils/visite/cles.py <guide>` : écrit `<guide>/sources.js` avec les citations vérifiées du guide CMFC employées par `X("005.k-tcc GEN.CANMAT-bilan")`. `--lire 005 k-tcc` montre l'extrait ; `--relire <guide>` place chaque phrase à côté de son extrait.

### Classement repris d'un comparateur (`visite/classement.js`)

`CLASSEMENT.classer(D, {...})` applique le tableau d'une page `/<guide>/choix/` (`donnees.js`) au profil de la visite, avec les mêmes points que le comparateur : une seule source à corriger. Modèle : `sommeil/sommeil.js`.

## Mettre un guide existant au modèle v2 (`visite/niveau2.js`)

Les règles du guide restent dans `<guide>/<guide>.js` ; `<guide>/plus.js` ajoute la note collée, les médicaments actuels, les habitudes, l'examen, les négatifs, le plan et les fiches. Modèle : `hta/plus.js`.

- Brancher : dernière ligne du guide `window.VISITE(window.NIVEAU2 ? window.NIVEAU2(C, window.NIVEAU2_D) : C)` ; dans `pages.json`, `"v2": true`, `"css": "/visite/diagnostic.css"`, `"scripts": ["/visite/niveau2.js", "plus.js"]`.
- Les codes de réponse sont préfixés par leur champ (`eff_toux`) dans `np`, `lex`, `si` et `nn` ; `b` (réponses remises comme le guide les attend) garde les codes d'origine.
- `ordre` nomme tous les groupes, y compris les groupes communs (`n-atc n-rx n-hdv n-hma n-ep n-bil`) ; `sv` : signes vitaux ; `groupes`, `ch` : réglages ; `plus` : champs ajoutés ; `retire` : champs enlevés.
- `co: {champ: {réponse: "classes" | fn(p) | null}}` : réponse retirée du formulaire, déduite des médicaments ou des habitudes ; `derive(b, p)` pour le reste. `p` : `f h age rx has() a() tab alc act imc pds tail`.
- `pret`, `lignes` : plan proposé d'avance (`[thème, texte, source, retirée, clé, avec]` ; `avec` : ligne montrée seulement si une conduite au plan correspond) ; `si` : conseils cochés d'avance ; `conseils`, `suivi`, `themes` : étapes du guide changées en lignes du plan.
- `fiches` : `{id, n, d, sx: [[signe, source]], x: [[diagnostic, ce qui distingue]], s, m: (b, p, q) => [motifs], ph, tx}`. Une fiche avec motif passe devant.
- Vérifier : `node outils/visite/verifier.cjs <guide>` (les deux versions) et notes inventées de `outils/visite/cas/notes.json` (`SCENARIOS=notesguides`).

## Visite périodique (`/periodique/`)
- Réunit les guides dans une seule page : `"avant": true` dans `pages.json` charge le moteur après eux ; `periodique/capture.js` retient leur configuration au lieu de l'afficher.
- `visite/assembler.js` : `assembler(C, {id, t, court, partage, sansEtapes, sansChoix, champs, apres}, registre)` donne un groupe de questions courtes (`court`) et un calcul ; codes et clés préfixés `id_`, sources réunies sans doublon. Les données communes (âge, TA, analyses, médicaments) passent par `partage(S)`.
- `periodique/suivis.js` : suivis courts sans guide propre (dyslipidémie, FA, goutte, etc.). Sources : `python3 outils/visite/cles.py periodique`.
- Prévention : règles de `bilan/donnees.js`, évaluées par `bilan/moteur.js` ; `INT` (intervalles en mois) et `NOTE` (texte de la note) dans `periodique.js`. Une règle ajoutée au bilan doit y recevoir son intervalle et son texte.
- `r.problemes` (moteur) : une section dépliable par problème ; `G.themeDe(clé)` et `r.ordre` rangent le plan.
- « Nouveau problème » ouvre un guide complet dans une fenêtre, rempli par sa propre lecture de note, puis en reprend la note (`lireGuide`).
- Fiche avec `nd: 1` : jamais proposée d'avance au différentiel sans signe qui l'évoque.
- Antibiotiques dans un guide : `visite/antibio.js` lit les données et les règles de `/antibiotiques/` (`champs()`, `lire(o)`, `options(raison, variante, s, …)`). Modèle : `toux/toux.js`. Une carte d'option peut porter `notes: { dose: "ligne exacte de la note" }`.

## Filet de sécurité commun (`visite/securite.js`)

Appelé par `visite/diagnostic.js` et `rash/rash.js`, après les règles propres au guide (`D.interdit`), sur chaque choix (`choix`) et chaque ligne du plan (`ligne`) :

- écarte un médicament nommé dans les allergies (champ `allx`), un AINS à éviter (grossesse, rein, ulcère, insuffisance cardiaque, anticoagulant), une dose d'adulte avant 12 ans, un médicament à éviter pendant la grossesse ou l'allaitement ;
- retire l'AINS d'une phrase qui offre aussi l'acétaminophène, avec le motif ;
- ajoute une mise en garde sourcée sous le choix (warfarine, macrolides, TMP-SMX, 65 ans et plus) et, au besoin, le suivi dans la note.

Dans une fiche : `enf: 1` sur un choix dont la dose est la même chez l'enfant et l'adulte ; `adulte: true` dans DIAG pour un guide réservé à l'adulte. Les raisons d'éviter un AINS se lisent dans le libellé des cases (« Maladie du rein », « Ulcère … », « Insuffisance cardiaque ») : garder ces libellés. Essais : `node outils/visite/securite.cjs`.

Plainte seule (une raison de consultation, une durée) : `pistes` de `classer()` affiche « Urgences à écarter » (ordre des fiches du groupe `urg`) et « Pistes à préciser », avec les signes à chercher, cochables. Ce n'est pas un classement : aucune probabilité n'est affirmée.

Allergies : `s.alu` contient les allergies de la note collée (section « Allergies »), en plus de `allx` ou `algx` (champ tapé). `SECUR.filtrer(reponse, texte, src)` les applique aux guides à cartes (niveau2) et à chaque suivi de la visite complète (assembler) : carte ou choix retiré et rangé avec les écartés. `D.allergie = [[regex, champ, option]]` coche aussi la case propre au guide.
