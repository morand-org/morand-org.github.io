# -*- coding: utf-8 -*-
"""Données du tableau « Individualiser le traitement par antidépresseur », version 2026.
Une seule source pour la page web et le guide PDF : colonnes, lignes (cotation 2017 transcrite
et cotation 2026), justification de chaque ligne, renvois et références."""

# ---------------------------------------------------------------- colonnes
# nouveau = ajouté depuis le tableau de mai 2017 (colonnes plus foncées)
COLS = [
    dict(id="fluox",  dci="Fluoxétine",       marque="Prozac®",      fn_dci="",  fn_marque="e", nouveau=False),
    dict(id="fluvox", dci="Fluvoxamine",      marque="Luvox®",       fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="parox",  dci="Paroxétine",       marque="Paxil® (CR)",  fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="sert",   dci="Sertraline",       marque="Zoloft®",      fn_dci="a", fn_marque="",  nouveau=False),
    dict(id="cit",    dci="Citalopram",       marque="Celexa®",      fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="escit",  dci="Escitalopram",     marque="Cipralex®",    fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="bup",    dci="Bupropion (SR, XL)", marque="Wellbutrin®", fn_dci="", fn_marque="",  nouveau=False),
    dict(id="mirt",   dci="Mirtazapine",      marque="Remeron®",     fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="venla",  dci="Venlafaxine",      marque="Effexor XR®",  fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="dulox",  dci="Duloxétine",       marque="Cymbalta®",    fn_dci="a", fn_marque="e", nouveau=False),
    dict(id="desv",   dci="Desvenlafaxine",   marque="Pristiq®",     fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="quet",   dci="Quétiapine XR",    marque="Seroquel XR®", fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="vort",   dci="Vortioxétine",     marque="Trintellix®",  fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="levo",   dci="Lévomilnacipran ER", marque="Fetzima®",   fn_dci="",  fn_marque="",  nouveau=False),
    dict(id="vila",   dci="Vilazodone",       marque="Viibryd®",     fn_dci="a", fn_marque="",  nouveau=True),
    dict(id="arip",   dci="Aripiprazole",     marque="Abilify®",     fn_dci="f", fn_marque="",  nouveau=True),
    dict(id="brex",   dci="Brexpiprazole",    marque="Rexulti®",     fn_dci="f", fn_marque="",  nouveau=True),
    dict(id="esk",    dci="Eskétamine nasale", marque="Spravato®",   fn_dci="g", fn_marque="",  nouveau=True),
    dict(id="zur",    dci="Zuranolone",       marque="Zurzuvae®",    fn_dci="h", fn_marque="a", nouveau=True),
]
IDS = [c["id"] for c in COLS]
NOM = {c["id"]: c["dci"].replace(" (SR, XL)", "").replace(" nasale", "").replace(" ER", "").replace(" XR", " XR") for c in COLS}

# ---------------------------------------------------------------- renvois (légende)
RENVOIS = [
    ("a", "prendre avec de la nourriture (cela améliore la biodisponibilité de la sertraline et de la vilazodone — à jeun, l'exposition à la vilazodone "
          "est nettement réduite —, diminue les nausées avec la duloxétine; zuranolone : avec un repas ou une collation contenant des matières grasses)"),
    ("b", "Citalopram et escitalopram : allongement du QT dose-dépendant. Les monographies canadiennes les contre-indiquent en présence d'un allongement "
          "connu de l'intervalle QT ou d'un syndrome du QT long congénital. Ne pas excéder citalopram 40 mg et escitalopram 20 mg par jour "
          "[citalopram 20 mg et escitalopram 10 mg chez les patients de plus de 65 ans, en insuffisance hépatique, chez les métaboliseurs lents du "
          "CYP2C19 ou avec un inhibiteur du CYP2C19 (oméprazole, cimétidine)]. ECG si facteurs de risque (cardiopathie, hypokaliémie, "
          "hypomagnésémie, autres médicaments qui allongent le QT). Une grande cohorte n'a pas trouvé plus d'arythmies ventriculaires ni de "
          "mortalité avec citalopram > 40 mg (Zivin K et al. Am J Psychiatry 2013;170:642-50), mais les avis de Santé Canada demeurent en vigueur."),
    ("c", "Santé Canada et les fabricants de venlafaxine à libération prolongée ont émis une alerte (23 oct. 2008) : décès par surdosage aigu "
          "(environ 1000 mg de venlafaxine seule). La toxicité en surdose de la venlafaxine est supérieure à celle des ISRS (Hawton 2010)."),
    ("d", "aux doses de 150 à 225 mg par jour"),
    ("e", "marque retirée du marché canadien en 2024 (Prozac® et Cymbalta®) : génériques seulement"),
    ("f", "adjuvant (potentialisation) d'un antidépresseur, pas en monothérapie. Quétiapine XR : monothérapie au Canada après échec ou "
          "intolérance aux antidépresseurs, et adjuvant de 2e intention selon CANMAT 2023"),
    ("g", "vaporisateur nasal administré en clinique, sous la supervision d'un professionnel de la santé (programme Janssen Journey), avec un ISRS "
          "ou un IRSN; pression artérielle avant et environ 40 minutes après la dose; surveillance d'au moins 2 heures; ne pas conduire avant le "
          "lendemain, après une nuit de sommeil réparateur"),
    ("h", "indiquée seulement pour la dépression post-partum modérée à grave (adulte) : cure unique de 14 jours, 50 mg le soir; ne pas conduire "
          "pendant au moins 12 heures après chaque dose; contre-indiquée pendant la grossesse (contraception hautement efficace pendant la cure "
          "et 7 jours après); allaitement non recommandé pendant la cure (monographie canadienne; l'étiquetage américain ne l'exige pas); "
          "substance ciblée, comme les benzodiazépines, à compter du 14 juin 2027"),
    ("i", "données insuffisantes sur l'innocuité pendant la grossesse ou l'allaitement (CANMAT 2024) : préférer un agent mieux documenté"),
    ("j", "statut établi d'après les décisions du ministre et les avis de l'INESSS connus en décembre 2026 (escitalopram inscrit en 2024, "
          "vortioxétine en 2021; brexpiprazole refusé par l'INESSS en 2017 et en 2020); vérifier la Liste des médicaments de la RAMQ en vigueur avant de prescrire"),
]

# ---------------------------------------------------------------- lignes
# Cotation : "O", "OO", "X", "XX", éventuellement suivie de lettres de renvoi ("XX b"), ou un renvoi seul ("b").
# y2017 : cotation du tableau de mai 2017 (transcrite case par case), None si la ligne est nouvelle.

GROUPES = []

def groupe(titre, lignes):
    GROUPES.append(dict(titre=titre, lignes=lignes))

def L(id, libelle, c2026, y2017, just, refs, lib2017=None, note2017=None):
    return dict(id=id, libelle=libelle, c=c2026, y2017=y2017, just=just, refs=refs, lib2017=lib2017, note2017=note2017)

groupe("CARACTÉRISTIQUES DE LA DÉPRESSION", [
    L("asthenie", "souffre d'asthénie, fatigue, manque d'énergie",
      dict(fluvox="X", sert="O", escit="O", bup="OO", mirt="X", venla="O", dulox="O", desv="O", quet="X", levo="O", zur="X"),
      dict(fluvox="X", sert="O", escit="O", bup="O", mirt="XX", venla="O", dulox="O", desv="O", quet="XX", levo="O"),
      "CANMAT 2023 (tableau 3.6, dimensions symptomatiques) : bupropion en 1re intention pour la fatigue (niveau 1), d'où OO; duloxétine, "
      "autres IRSN et ISRS en 2e intention (niveau 2, comparaisons avec placebo seulement). Le bupropion règle davantage la somnolence et "
      "la fatigue résiduelles que les ISRS (Cooper 2014). Lévomilnacipran : effet sur la motivation et l'énergie (Thase 2016). "
      "Mirtazapine, quétiapine XR et fluvoxamine : sédation (CANMAT 2023, tableau 3.5; Alberti 2015); les XX de 2017 de la mirtazapine et "
      "de la quétiapine deviennent X (désavantage marqué, mais ni contre-indication ni recommandation forte contre). Zuranolone : "
      "somnolence et sédation parmi les effets les plus fréquents (monographie).",
      ["canmat2023", "cooper2014", "thase2016", "alberti2015", "mono_zurzuvae"]),
    L("sedatif", "requiert un antidépresseur sédatif (insomnie marquée)",
      dict(fluvox="O", bup="X", mirt="OO", quet="OO"),
      dict(fluvox="O", bup="XX", mirt="OO", quet="OO"),
      "CANMAT 2023 (tableau 3.6) : pour les troubles du sommeil, mirtazapine et quétiapine XR en 2e intention (l'agomélatine, 1re "
      "intention, n'est pas offerte au Canada; la trazodone est hors tableau). Dans cette ligne, OO désigne la propriété recherchée "
      "(sédation marquée) et non le rang de CANMAT. Le bupropion cause de l'insomnie (Alberti 2015; monographie Wellbutrin XL) : X (XX en "
      "2017 : désavantage, mais pas une contre-indication).",
      ["canmat2023", "alberti2015", "mono_wellbutrin"],
      lib2017="requiert un antidépresseur sédatif"),
    L("cognitif", "symptômes cognitifs marqués (concentration, mémoire)",
      dict(parox="X", bup="O", dulox="O", vort="OO"),
      None,
      "Nouvelle ligne. CANMAT 2023 (tableau 3.6) : vortioxétine en 1re intention pour la dysfonction cognitive (niveau 1; McIntyre 2014); bupropion, "
      "duloxétine et ISRS en 2e intention (niveau 2). Duloxétine : amélioration cognitive chez la personne âgée (Raskin 2007). Paroxétine : effet "
      "anticholinergique marqué (critères de Beers 2023).",
      ["canmat2023", "mcintyre2014", "raskin2007", "beers2023"]),
    L("resistante", "réponse partielle ou dépression résistante (potentialisation)",
      dict(bup="O", mirt="O", quet="O", arip="OO", brex="OO", esk="O"),
      None,
      "Nouvelle ligne. CANMAT 2023 (tableau 7.2, traitements d'appoint de la dépression difficile à traiter) : aripiprazole (2 à 10 mg) et brexpiprazole "
      "(0,5 à 2 mg) en 1re intention (niveau 1); bupropion, eskétamine intranasale, quétiapine XR (niveau 1) et mirtazapine (niveau 2) en 2e intention. "
      "L'eskétamine est indiquée au Canada après l'échec d'au moins deux antidépresseurs, avec un ISRS ou un IRSN (Popova 2019; Daly 2019).",
      ["canmat2023", "berman2007", "thase2015", "popova2019", "daly2019", "mono_spravato"]),
    L("urgent", "épisode grave requérant des soins psychiatriques urgents",
      dict(esk="O g"),
      None,
      "Nouvelle ligne. Deuxième indication canadienne de l'eskétamine : traitement de courte durée, avec un antidépresseur oral, pour réduire rapidement "
      "les symptômes d'un épisode modéré à grave qui requiert des soins psychiatriques urgents (essais ASPIRE; Fu 2020). L'effet sur les idées "
      "suicidaires ou la prévention du suicide n'est pas démontré, et l'eskétamine ne remplace pas l'hospitalisation (monographie).",
      ["fu2020", "mono_spravato"]),
    L("surdose", "si pt à risque d'une tentative de suicide par surdose Rx",
      dict(fluox="O", fluvox="O", parox="O", sert="O", cit="X b", escit="O", bup="X", mirt="X", venla="X c", quet="X"),
      dict(fluox="X", cit="XX b", mirt="X", venla="XX c"),
      "CANMAT 2023 (Q.3.j) : privilégier les ISRS chez les personnes à risque important de surdose. Parmi les antidépresseurs récents, "
      "citalopram (QT, convulsions), venlafaxine et bupropion (convulsions, toxicité cardiaque) ont la plus forte morbidité et mortalité "
      "en surdose; la mirtazapine a un indice de toxicité fatale supérieur à celui des ISRS (Hawton 2010; Nelson et Spyker 2017). "
      "Quétiapine : sédation, hypotension et allongement du QT en surdose (monographie). Le X de la fluoxétine en 2017 n'était pas appuyé "
      "par les références citées : il devient O. Aucune de ces molécules n'est contre-indiquée : le citalopram et la venlafaxine, XX en "
      "2017, deviennent X comme le bupropion et la mirtazapine. Remettre de petites quantités à la fois.",
      ["canmat2023", "hawton2010", "nelson2017", "deshauer2007", "mono_seroquel"]),
])

groupe("PRÉFÉRENCES / STYLE DE VIE", [
    L("poids", "ne tolérerait pas le gain pondéral",
      dict(fluox="O", parox="X", bup="OO", mirt="X", desv="O", quet="X", vort="O", levo="O", vila="O", arip="X", brex="X"),
      dict(fluox="O", fluvox="O", parox="XX", sert="O", cit="X", escit="O", bup="OO", mirt="XX", venla="O", dulox="O", desv="O", quet="XX", vort="O", levo="OO"),
      "CANMAT 2023 (tableau 3.5, gain de poids) : favorables — fluoxétine, fluvoxamine, escitalopram, desvenlafaxine, lévomilnacipran, "
      "bupropion, vilazodone, vortioxétine; défavorables — paroxétine, mirtazapine; neutres — citalopram, sertraline, duloxétine, "
      "venlafaxine. Une vaste étude d'émulation d'essai (Petimar 2024) montre moins de gain avec le bupropion, et un peu plus avec "
      "l'escitalopram, la paroxétine et la duloxétine qu'avec la sertraline : l'escitalopram, aux données discordantes, est laissé neutre. "
      "Gain de poids et effets métaboliques des antipsychotiques (quétiapine, aripiprazole, brexpiprazole; monographies). Paroxétine et "
      "mirtazapine : gain au long cours (Serretti et Mandelli 2010). Les XX de 2017 (paroxétine, mirtazapine, quétiapine) deviennent X : "
      "désavantage marqué, sans contre-indication. Fluvoxamine : gain d'environ 1 kg dans une méta-analyse en réseau récente (Pillinger "
      "2025), à l'encontre de CANMAT : données discordantes, laissée neutre comme l'escitalopram.",
      ["canmat2023", "petimar2024", "serretti2010", "pillinger2025", "mono_seroquel", "mono_abilify", "mono_rexulti"]),
    L("sexuel", "ne tolérerait pas des troubles sexuels",
      dict(fluox="X", fluvox="X", parox="X", sert="X", cit="X", escit="X", bup="OO", mirt="O", venla="X", dulox="X", desv="O", vort="O", vila="O"),
      dict(fluox="X", fluvox="O", parox="X", sert="X", cit="X", escit="O", bup="OO", mirt="O", venla="X", dulox="O", desv="O", quet="O", vort="O", levo="O"),
      "Méta-analyse de Serretti et Chiesa 2009 (déjà citée en 2017) : taux de dysfonction sexuelle supérieurs au placebo avec citalopram, duloxétine, "
      "escitalopram, fluoxétine, fluvoxamine, paroxétine, sertraline et venlafaxine; non différents du placebo avec bupropion et mirtazapine. Les O de "
      "2017 pour la fluvoxamine, l'escitalopram et la duloxétine contredisaient cette source : ils deviennent X. CANMAT 2023 (tableau 3.5) : favorables "
      "— desvenlafaxine, bupropion, mirtazapine, vilazodone, vortioxétine; neutres — sertraline et lévomilnacipran (troubles de l'érection et de "
      "l'éjaculation dose-dépendants chez l'homme selon la monographie), d'où le retrait du O du lévomilnacipran. Vilazodone : taux comparables au "
      "placebo (Clayton 2015). Quétiapine XR : aucune donnée comparative suffisante pour un O.",
      ["serretti2009", "canmat2023", "clayton2015", "montejo2019", "mono_fetzima"]),
    L("tabac", "veut arrêter de fumer",
      dict(bup="OO"),
      dict(bup="O"),
      "Le bupropion à libération prolongée est indiqué au Canada pour l'abandon du tabac (Zyban®); l'essai EAGLES (Anthenelli 2016) confirme son "
      "efficacité sans hausse des événements neuropsychiatriques graves, y compris chez les personnes atteintes d'un trouble psychiatrique : OO.",
      ["anthenelli2016", "mono_zyban"]),
    L("oubli", "oublie souvent des doses (risque de symptômes d'arrêt)",
      dict(fluox="O", parox="X", bup="O", mirt="O", venla="X", desv="X", vort="O"),
      dict(fluox="O", parox="X", venla="XX", vort="O"),
      "CANMAT 2023 (tableau 3.5 et tableau du risque de symptômes d'arrêt) : risque faible ou minime — bupropion, fluoxétine, mirtazapine, "
      "vortioxétine; risque élevé — paroxétine, venlafaxine; risque modéré — les autres ISRS et IRSN, vilazodone. Demi-vies longues : "
      "fluoxétine (norfluoxétine 4 à 16 jours), vortioxétine (environ 66 heures). La monographie canadienne de la vortioxétine (juillet "
      "2026) signale tout de même des symptômes d'arrêt possibles après un arrêt brusque. Desvenlafaxine (métabolite actif de la "
      "venlafaxine, demi-vie courte) : parmi les plus à risque dans les méta-analyses et en pharmacovigilance (Kalfas 2025; Gastaldon "
      "2022) : X. Venlafaxine : X (XX en 2017 : désavantage, pas une contre-indication). Incidence des symptômes d'arrêt : Henssler 2024.",
      ["canmat2023", "henssler2024", "kalfas2025", "gastaldon2022", "mono_trintellix"],
      lib2017="oublie souvent des doses (risque symptômes de sevrage)"),
    L("alcool", "consommation abusive d'alcool",
      dict(bup="X", mirt="O", dulox="XX", esk="X", zur="X"),
      dict(sert="X", escit="O", mirt="OO", dulox="X"),
      "Bupropion : contre-indiqué en cas de sevrage abrupt d'alcool, de benzodiazépines ou d'autres sédatifs (risque de convulsions; "
      "monographie, protocole INESSS) — case laissée vide en 2017. Duloxétine : en cas de consommation importante d'alcool, à n'utiliser "
      "que dans des circonstances exceptionnelles (atteintes hépatiques graves, dont des insuffisances hépatiques mortelles), et elle est "
      "contre-indiquée en présence de toute maladie hépatique avec insuffisance hépatique (monographie canadienne; INESSS), d'où XX. "
      "Sertraline : bénéfice chez les buveurs à début tardif, aucun à début précoce (Pettinati 2000); seule, sans effet sur la "
      "consommation, mais utile avec la naltrexone (Pettinati 2010) : case vide plutôt que X. Escitalopram et mirtazapine : données "
      "favorables mais limitées (Muhonen 2008; Yoon 2006, essai ouvert), d'où O seulement pour la mirtazapine. Eskétamine et zuranolone : "
      "dépresseurs du SNC, potentiel d'abus (monographies).",
      ["mono_wellbutrin", "mono_duloxetine", "inesss2024", "pettinati2000", "pettinati2010", "muhonen2008", "yoon2006", "mono_spravato", "mono_zurzuvae"]),
])

groupe("COMORBIDITÉS PSYCHIATRIQUES", [
    L("tag", "anxiété généralisée",
      dict(parox="OO", sert="OO", escit="OO", bup="O", venla="OO", dulox="OO", quet="O", vort="O"),
      dict(parox="OO", sert="OO", escit="OO", bup="O", venla="O", quet="OO"),
      "Règle 2026 pour les comorbidités psychiatriques : OO = 1re intention, O = 2e intention selon les lignes directrices canadiennes (Katzman 2014; "
      "CANMAT 2023); 3e intention = case vide; « non recommandé » = X. TAG — 1re intention : duloxétine, escitalopram, paroxétine, sertraline, "
      "venlafaxine XR (et agomélatine, prégabaline); 2e intention : bupropion XL, quétiapine XR (à réserver en raison des effets métaboliques), "
      "vortioxétine; 3e intention : citalopram, fluoxétine, mirtazapine. La duloxétine, 1re intention, manquait en 2017.",
      ["katzman2014", "canmat2023"]),
    L("panique", "trouble panique",
      dict(fluox="OO", fluvox="OO", parox="OO", sert="OO", cit="OO", escit="OO", mirt="O", venla="OO"),
      dict(fluox="OO", fluvox="O", parox="OO", sert="O", bup="X", mirt="O", venla="OO", desv="O"),
      "Katzman 2014 — 1re intention : citalopram, escitalopram, fluoxétine, fluvoxamine, paroxétine (et CR), sertraline, venlafaxine XR; 2e intention : "
      "mirtazapine; 3e intention : bupropion SR, duloxétine. Aucune donnée publiée n'appuie le O de la desvenlafaxine de 2017; le bupropion, 3e "
      "intention, n'est plus coté X.",
      ["katzman2014"]),
    L("tas", "trouble d'anxiété sociale (phobie sociale)",
      dict(fluvox="OO", parox="OO", sert="OO", cit="O", escit="OO", venla="OO", quet="X"),
      dict(fluox="O", fluvox="O", parox="O", sert="O", escit="OO", mirt="X", venla="O"),
      "Katzman 2014 — 1re intention : escitalopram, fluvoxamine (et CR), paroxétine (et CR), sertraline, venlafaxine XR (et prégabaline); "
      "2e intention : citalopram; 3e intention : fluoxétine (essais négatifs), mirtazapine, duloxétine, bupropion SR; non recommandé : quétiapine.",
      ["katzman2014"],
      lib2017="trouble d'anxiété sociale ( phobie sociale )"),
    L("toc", "trouble obsessionnel-compulsif",
      dict(fluox="OO", fluvox="OO", parox="OO", sert="OO", cit="OO", escit="OO", bup="X", mirt="O", venla="O", arip="O"),
      dict(fluox="O", fluvox="O", parox="O", sert="O", cit="O", escit="O", bup="X", mirt="O", venla="O"),
      "CANMAT/ICOCS 2025 (Van Ameringen 2026) : les six ISRS en 1re intention, dont le citalopram (2e intention dans Katzman 2014) : OO, "
      "comme dans l'outil anxiété; une méta-analyse en réseau ne trouve toutefois pas le citalopram supérieur au placebo chez l'adulte "
      "(Cohen 2026). Katzman 2014 — 2e intention : mirtazapine, venlafaxine XR (et clomipramine); potentialisation de 1re intention : "
      "aripiprazole (et rispéridone). Doses souvent élevées. Bupropion : inefficace, aggravation possible (Vulink 2005).",
      ["canmat_toc2025", "katzman2014", "cohen2026", "vulink2005"],
      lib2017="trouble obsessionnel compulsif"),
    L("tspt", "état de stress post-traumatique",
      dict(fluox="OO", fluvox="O", parox="OO", sert="OO", cit="X", mirt="O", venla="OO"),
      dict(fluox="O", parox="O", sert="O", cit="O", escit="O", bup="X", mirt="O", venla="O", dulox="O", quet="O"),
      "Katzman 2014 — 1re intention : fluoxétine, paroxétine, sertraline, venlafaxine XR; 2e intention : fluvoxamine, mirtazapine; 3e intention : "
      "escitalopram, duloxétine, quétiapine, aripiprazole, bupropion SR; non recommandé : citalopram (le O de 2017 devient X).",
      ["katzman2014"]),
    L("tdah", "déficit d'attention/hyperactivité",
      dict(bup="O"),
      dict(bup="OO", venla="O", dulox="O", desv="O"),
      "Les psychostimulants demeurent le traitement de 1re intention du TDAH; atomoxétine en 2e intention, bupropion en 3e intention et "
      "hors indication (CADDRA 2020); les ISRS n'améliorent pas le TDAH. Bupropion : efficacité modeste, données de faible qualité "
      "(Verbeeck 2017, Cochrane), mais seul antidépresseur du tableau qui a des données dans le TDAH de l'adulte, d'où O. Duloxétine : un "
      "seul petit ECR (Bilodeau 2014) : case vide. Venlafaxine : études ouvertes seulement; desvenlafaxine : aucune donnée publiée.",
      ["caddra2020", "verbeeck2017", "bilodeau2014"]),
    L("boulimie", "boulimie (bulimia nervosa)",
      dict(fluox="OO", sert="O", bup="XX"),
      dict(fluox="O", sert="O", bup="OO", dulox="O"),
      "Correction importante. Le bupropion est contre-indiqué en cas de boulimie ou d'anorexie mentale, actuelle ou passée, à cause du risque de "
      "convulsions (Horne 1988; monographie) : le OO de 2017 devient XX. Les références de 2017 (Calandra 2011, Guerdjikova) portaient sur "
      "l'hyperphagie boulimique, une entité distincte (ligne suivante). Fluoxétine : seul antidépresseur indiqué au Canada pour la boulimie, 60 mg/j "
      "(Fluoxetine BN Collaborative Study Group 1992; APA 2023). Sertraline : un petit ECR positif (Milano 2004).",
      ["horne1988", "mono_wellbutrin", "fluoxbn1992", "apa2023", "milano2004"],
      lib2017="boulimie", note2017="La ligne « boulimie » de 2017 est scindée en boulimie et hyperphagie boulimique."),
    L("hyperphagie", "hyperphagie boulimique (binge eating)",
      dict(fluox="O", sert="O", cit="O", escit="O", dulox="O"),
      None,
      "Nouvelle ligne (scission de « boulimie »). APA 2023 : un ISRS ou la lisdexamfétamine (indiquée au Canada pour l'hyperphagie boulimique modérée "
      "à grave). ECR positifs à court terme : sertraline (McElroy 2000), fluoxétine (Arnold 2002), citalopram (McElroy 2003), escitalopram "
      "(Guerdjikova 2008), duloxétine chez les patients déprimés (Guerdjikova 2012). Bupropion : perte de poids mais sans effet démontré sur les "
      "accès hyperphagiques.",
      ["apa2023", "mcelroy2000", "arnold2002bed", "mcelroy2003", "guerdjikova2008", "guerdjikova2012"]),
    L("paraphilie", "paraphilie ou hypersexualité",
      dict(fluox="O", parox="O", sert="O"),
      dict(fluox="O", parox="O", sert="O"),
      "Inchangé. Lignes directrices de la WFSBP (Thibaut 2020) : les ISRS sont une option pour les formes légères de paraphilie et le comportement "
      "sexuel compulsif.",
      ["thibaut2020"]),
])

groupe("INTERACTIONS MÉDICAMENTEUSES", [
    L("cyp2d6", "prend un substrat du CYP2D6 (codéine, tamoxifène, rispéridone)",
      dict(fluox="X", fluvox="X", parox="X", sert="X", bup="X", mirt="O", venla="O", dulox="X", desv="O"),
      dict(fluox="XX", fluvox="XX", parox="XX", sert="X", bup="X", vort="X"),
      "Ligne élargie (2017 : « prend Risperidone »). Inhibiteurs puissants du CYP2D6 : fluoxétine, paroxétine et bupropion (X : les XX de "
      "2017 ne correspondent pas à une contre-indication); inhibiteurs modérés : duloxétine, sertraline (dose-dépendant); la fluvoxamine "
      "inhibe surtout les CYP1A2 et 2C19 (CANMAT 2023), d'où X plutôt que XX. La vortioxétine est un substrat du CYP2D6 et non un "
      "inhibiteur : le X de 2017 est retiré. Codéine et tramadol : moins d'analgésie; tamoxifène : moins de métabolite actif et "
      "surmortalité par cancer du sein avec la paroxétine dans une cohorte (Kelly 2010), non retrouvée dans deux cohortes ultérieures "
      "(Donneyong 2016; Haque 2016) : éviter tout de même ces trois molécules avec le tamoxifène (le comparateur les écarte quand le "
      "tamoxifène est précisé). Venlafaxine, desvenlafaxine et mirtazapine inhibent peu le CYP2D6 et sont préférées avec le tamoxifène. "
      "L'escitalopram, inhibiteur faible à modéré (exposition au métoprolol presque doublée selon la monographie), est laissé neutre.",
      ["canmat2023", "kelly2010", "donneyong2016", "haque2016", "mono_cipralex", "mono_wellbutrin"],
      lib2017="prend Risperidone"),
    L("polypharmacie", "prend plusieurs médicaments",
      dict(fluox="X", fluvox="X", parox="X", cit="O", escit="O", bup="X", mirt="O", dulox="X", desv="OO", quet="X", vort="O", levo="O",
           vila="O", arip="X", brex="X", zur="X"),
      dict(fluox="XX", fluvox="XX", parox="XX", sert="X", cit="O", escit="O", bup="X", mirt="OO", venla="O", dulox="X", desv="OO", quet="XX", vort="X"),
      "CANMAT 2023 (tableau 3.5, interactions) : favorables — citalopram (attention au QT), escitalopram, desvenlafaxine, lévomilnacipran, "
      "mirtazapine, vilazodone, vortioxétine; défavorables — fluoxétine, fluvoxamine, paroxétine (X : interactions nombreuses, à vérifier "
      "une à une, mais pas de contre-indication générale; les XX de 2017 écartaient trois ISRS d'emblée); neutres — sertraline, "
      "duloxétine, venlafaxine, bupropion. Le X de la vortioxétine en 2017 devient O. Bupropion (inhibiteur puissant du 2D6) et duloxétine "
      "(2D6, et à éviter avec les inhibiteurs du 1A2) restent X. Quétiapine, aripiprazole, brexpiprazole et zuranolone : ajustements de "
      "dose avec les inhibiteurs ou inducteurs du CYP3A4 (et du 2D6 pour l'aripiprazole), dépression additive du SNC (monographies).",
      ["canmat2023", "mono_seroquel", "mono_abilify", "mono_rexulti", "mono_zurzuvae"]),
    L("cyp1a2", "prend un inhibiteur puissant du CYP1A2 (ciprofloxacine)",
      dict(fluvox="X", dulox="XX"),
      dict(fluvox="X", dulox="X"),
      "Duloxétine : contre-indiquée avec les inhibiteurs puissants du CYP1A2 (fluvoxamine, ciprofloxacine); la fluvoxamine en multiplie "
      "l'exposition par environ 6 (monographie canadienne 2025), d'où XX. Fluvoxamine : métabolisée en partie par le CYP1A2 et elle-même "
      "inhibiteur puissant du 1A2. La ticlopidine (citée en 2017) n'est plus commercialisée au Canada; la cimétidine est un inhibiteur "
      "faible.",
      ["mono_duloxetine", "inesss2024", "canmat2023"],
      lib2017="prend un inhibiteur du 1A2 (Cipro, cimetidine, ticlopidine)"),
    L("cyp3a4", "prend un inhibiteur puissant du CYP3A4 (clarithromycine, ritonavir)",
      dict(quet="X", levo="X", vila="X", arip="X", brex="X", zur="X"),
      None,
      "Nouvelle ligne. Quétiapine : kétoconazole → exposition × 6, réduire la dose; vilazodone : maximum 20 mg/j; aripiprazole et brexpiprazole : "
      "moitié de la dose; zuranolone : 30 mg/j; lévomilnacipran : exposition augmentée de 57 % (prudence). Les inducteurs puissants (carbamazépine, "
      "rifampicine, phénytoïne) diminuent l'exposition à ces agents (et à la vortioxétine) : ajuster, et éviter les inducteurs avec la zuranolone "
      "(monographies; protocole INESSS).",
      ["mono_seroquel", "mono_viibryd", "mono_abilify", "mono_rexulti", "mono_zurzuvae", "mono_fetzima", "inesss2024"]),
    L("saignement", "prend un anticoagulant, un antiplaquettaire ou un AINS",
      dict(fluox="X", fluvox="X", parox="X", sert="X", cit="X", escit="X", mirt="O", venla="X", dulox="X", desv="X", vort="X", levo="X",
           vila="X"),
      None,
      "Nouvelle ligne. Les antidépresseurs qui inhibent le recaptage de la sérotonine (ISRS, IRSN, vortioxétine, vilazodone) augmentent le "
      "risque hémorragique, surtout digestif avec les AINS (atténué par un IPP; CANMAT 2023; Laporte 2017) et avec la warfarine (Quinn "
      "2014). Fluoxétine et fluvoxamine inhibent en plus le CYP2C9 (hausse du RNI sous warfarine), sans excès démontré de saignements "
      "majeurs par rapport aux autres ISRS (Dong 2017; Rahman 2024, anticoagulants oraux) : X comme les autres. Clopidogrel : la "
      "fluvoxamine et la fluoxétine inhibent le CYP2C19 et réduisent son activation (Bykov 2017). La mirtazapine n'inhibe pas le recaptage "
      "de la sérotonine. Le bupropion, qui ne l'inhibe pas non plus, voit ses concentrations augmenter avec le clopidogrel (inhibiteur du "
      "CYP2B6) : case laissée vide.",
      ["canmat2023", "laporte2017", "quinn2014", "dong2017", "rahman2024", "bykov2017"]),
])

groupe("SYNDROMES DOULOUREUX CHRONIQUES", [
    L("cephalees", "céphalées chroniques (migraine, céphalée de tension)",
      dict(mirt="O", venla="O"),
      dict(fluox="O", fluvox="X", sert="X", cit="O", mirt="O", venla="O", dulox="O"),
      "Société canadienne des céphalées (Pringsheim 2012) : venlafaxine recommandée pour la prévention de la migraine (preuve de faible "
      "qualité). Revue Cochrane (Banzi 2015) : les ISRS ne font pas mieux que le placebo, la venlafaxine possiblement : les O de la "
      "fluoxétine et du citalopram sont retirés, tout comme les X de la fluvoxamine et de la sertraline, sans fondement retrouvé. "
      "Mirtazapine : céphalée de tension chronique (Bendtsen 2004). Duloxétine : études ouvertes seulement (Volpe 2008; Young 2013) et "
      "recommandation faible contre dans la migraine épisodique (Ornello 2025) : O retiré.",
      ["pringsheim2012", "banzi2015", "bendtsen2004", "volpe2008", "young2013", "ornello2025"],
      lib2017="céphalées chroniques"),
    L("fibromyalgie", "fibromyalgie",
      dict(fluox="O", parox="O", dulox="OO", quet="O"),
      dict(fluox="O", parox="O", dulox="OO", quet="O"),
      "Inchangé. Lignes directrices canadiennes (Fitzcharles 2013). Duloxétine (Arnold 2004), fluoxétine (Arnold 2002), paroxétine CR (Patkar 2007), "
      "quétiapine XR chez les patients déprimés atteints de fibromyalgie (McIntyre 2014).",
      ["fitzcharles2013", "arnold2004", "arnold2002fm", "patkar2007", "mcintyre2014fm"]),
    L("msk", "douleur chronique musculosquelettique (lombalgie, gonarthrose)",
      dict(dulox="OO"),
      dict(dulox="O"),
      "Ligne précisée (2017 : « douleurs sans cause décelée »). Duloxétine 60 mg : indiquée au Canada pour la lombalgie chronique et la douleur chronique "
      "de la gonarthrose (monographie); ECR positifs (Skljarevski 2010; Chappell 2011); efficace aussi chez les patients déprimés avec douleur "
      "(Brecht 2007), d'où OO.",
      ["mono_duloxetine", "skljarevski2010", "chappell2011", "brecht2007"],
      lib2017="douleurs sans cause décelée"),
    L("neuropathie", "douleurs neuropathiques diabétiques",
      dict(venla="O d", dulox="OO"),
      dict(parox="O", venla="O d", dulox="OO"),
      "IRSN (duloxétine, venlafaxine) en 1re intention (NeuPSIG 2025, Soliman 2025; Moulin 2014, Société canadienne de la douleur). "
      "Venlafaxine efficace à 150–225 mg (Rowbotham 2004). Les ISRS ont des données non concluantes : le O de la paroxétine est retiré.",
      ["neupsig2025", "moulin2014", "rowbotham2004"]),
])

groupe("COMORBIDITÉ MÉDICALE", [
    L("colon", "syndrome du côlon irritable",
      dict(fluox="O", cit="O", mirt="O", dulox="O"),
      dict(fluox="O", cit="O", mirt="OO", venla="O", dulox="OO"),
      "L'Association canadienne de gastroentérologie (Moayyedi 2019) recommande les tricycliques (exclus du tableau). Les ISRS ont des "
      "données modestes mais favorables (essais avec fluoxétine, citalopram et paroxétine; Ford 2018), alors que l'AGA suggère de ne pas "
      "les utiliser dans le SCI à diarrhée (Lembo 2022) : les O de 2017 de la fluoxétine et du citalopram sont maintenus. Mirtazapine : "
      "ECR positif dans le SCI à diarrhée prédominante (Khalilian 2021). Duloxétine : étude ouverte (Brennan 2009). Données insuffisantes "
      "pour la venlafaxine. Les OO deviennent O.",
      ["moayyedi2019", "ford2018", "lembo2022", "khalilian2021", "brennan2009"]),
    L("nausees", "nausées/vomissements",
      dict(fluvox="X", parox="X", sert="X", mirt="OO", venla="X", dulox="X", desv="X", vort="X", levo="X", vila="X", esk="X"),
      dict(fluvox="X", parox="X", sert="X", mirt="OO", venla="X", dulox="X", levo="X"),
      "La mirtazapine bloque les récepteurs 5-HT3 (effet antiémétique). Nausées fréquentes (monographies) : vortioxétine (effet indésirable le plus "
      "fréquent, dose-dépendant — absent du tableau de 2017), vilazodone (nausées et diarrhée), desvenlafaxine, eskétamine (nausées et vomissements "
      "après la dose), en plus des agents déjà cotés en 2017.",
      ["mono_trintellix", "mono_viibryd", "mono_spravato", "canmat2023"],
      lib2017="Nausée/vomissements"),
    L("diabete", "diabète",
      dict(fluox="O", fluvox="X", parox="X", sert="O", cit="O", escit="O", bup="O", mirt="X", dulox="O", quet="X", arip="X", brex="X"),
      dict(fluox="O", fluvox="X", parox="X", sert="X", cit="O", escit="O", bup="O", mirt="X", dulox="O"),
      "Correction : la sertraline, cotée X en 2017, prévient la récidive dépressive chez le diabétique dans un ECR (Lustman 2006) : O. Diabète Canada "
      "(Robinson 2018) : ISRS acceptables. Paroxétine et mirtazapine : gain de poids. Fluvoxamine : inhibe le CYP2C9 (sulfonylurées). Duloxétine : "
      "traite aussi la neuropathie diabétique (légère hausse possible de la glycémie à jeun selon la monographie). Antipsychotiques : hyperglycémie et "
      "dyslipidémie (monographies) — la quétiapine n'était pas cotée en 2017.",
      ["lustman2006", "robinson2018", "canmat2023", "mono_seroquel", "mono_abilify", "mono_rexulti"],
      lib2017="Diabète"),
    L("tremblements", "tremblements",
      dict(fluox="X", fluvox="X", parox="X", sert="X", bup="X", arip="X", brex="X"),
      dict(fluox="X", fluvox="X", parox="X", sert="X", escit="OO", bup="X", mirt="OO", venla="O", dulox="OO"),
      "Les ISRS et le bupropion peuvent causer ou aggraver un tremblement (Morgan et Sethi 2005); aripiprazole et brexpiprazole : akathisie et "
      "symptômes extrapyramidaux (monographies). Aucune donnée n'appuie les OO de 2017 pour l'escitalopram et la duloxétine; la mirtazapine n'a pas "
      "fait mieux que le placebo dans le tremblement essentiel (Pahwa 2003) : ces cotes sont retirées.",
      ["morgan2005", "pahwa2003", "mono_abilify", "mono_rexulti"]),
    L("qt", "intervalle QT long; prend agents qui prolongent l'int. QT",
      dict(fluox="X", cit="XX b", escit="XX b", mirt="X", venla="X", dulox="O", desv="O", quet="X", vort="O", levo="O", vila="O"),
      dict(fluox="X", cit="X b", escit="b", dulox="O", desv="OO"),
      "Monographies canadiennes de Celexa® et Cipralex® : contre-indiqués en cas d'allongement connu du QT ou de QT long congénital, d'où XX pour les "
      "deux (l'escitalopram n'avait que le renvoi b en 2017). Allongement dose-dépendant plus marqué avec le citalopram (Funk et Bostwick 2013; "
      "Beach 2014). Avertissements : mirtazapine (avis de Santé Canada, 2014), venlafaxine, quétiapine, fluoxétine. Études QT approfondies sans "
      "allongement cliniquement significatif : vortioxétine (10 et 40 mg), vilazodone, lévomilnacipran, desvenlafaxine, duloxétine (monographies).",
      ["mono_celexa", "mono_cipralex", "funk2013", "beach2014", "ede2014", "mono_trintellix", "mono_viibryd", "mono_fetzima", "mono_seroquel"]),
    L("coronarien", "maladie coronarienne (post-infarctus) ou insuffisance cardiaque",
      dict(fluox="O", sert="OO", cit="O b", escit="O b", mirt="O", venla="X", desv="X", levo="XX", esk="XX"),
      dict(fluox="O", sert="O", cit="O", bup="O", mirt="O", venla="X", dulox="O", desv="O", vort="O", levo="X"),
      "Scission de la ligne de 2017 « maladie cardiovasculaire ou HTA non contrôlée ». Sertraline : innocuité après un syndrome coronarien "
      "aigu (SADHART, Glassman 2002) et en insuffisance cardiaque (SADHART-CHF), d'où OO; citalopram (CREATE, Lespérance 2007), "
      "escitalopram (moins d'événements cardiaques majeurs, EsDEPACS, Kim 2018; innocuité en insuffisance cardiaque, MOOD-HF), mirtazapine "
      "(MIND-IT). Ces données établissent l'innocuité plutôt que l'efficacité : en insuffisance cardiaque, ni la sertraline (SADHART-CHF) "
      "ni l'escitalopram (MOOD-HF) n'ont fait mieux que le placebo sur la dépression; l'avantage de la sertraline vaut surtout pour la "
      "maladie coronarienne. Lévomilnacipran : contre-indiqué après un infarctus ou une intervention cardiaque datant de moins de 12 mois "
      "et en insuffisance cardiaque de classe NYHA III-IV; eskétamine : contre-indiquée moins de 6 semaines après un événement "
      "cardiovasculaire majeur (monographies). Venlafaxine et desvenlafaxine : hausse de la fréquence cardiaque et de la pression "
      "artérielle.",
      ["sadhart2002", "sadhartchf2010", "create2007", "esdepacs2018", "moodhf2016", "mindit2007", "mono_fetzima", "mono_spravato"],
      lib2017="maladie cardiovasculaire ou HTA non contrôlée",
      note2017="La ligne de 2017 est scindée : maladie coronarienne ou insuffisance cardiaque, et HTA non contrôlée."),
    L("hta", "hypertension artérielle non contrôlée",
      dict(fluox="O", sert="O", cit="O", escit="O", bup="X", mirt="O", venla="X", dulox="X", desv="X", vort="O", levo="XX", esk="XX"),
      dict(fluox="O", sert="O", cit="O", bup="O", mirt="O", venla="X", dulox="O", desv="O", vort="O", levo="X"),
      "Lévomilnacipran : contre-indiqué en cas d'HTA ou de tachyarythmie non maîtrisée (monographie). Eskétamine : hausse transitoire de "
      "la pression artérielle; si la pression de base est élevée (> 140/90), retarder ou éviter (monographie). Venlafaxine et "
      "desvenlafaxine : hausse dose-dépendante et soutenue de la pression; maîtriser l'HTA avant de débuter (monographies, INESSS). "
      "Bupropion : hausse de la pression artérielle possible, à surveiller (INESSS) — le O de 2017 devient X, tout comme celui de la "
      "desvenlafaxine. Duloxétine : hausse moyenne minime, mais crises hypertensives rapportées; prudence en cas d'HTA non maîtrisée "
      "(monographie canadienne) : X. ISRS, mirtazapine et vortioxétine n'élèvent pas la pression artérielle.",
      ["mono_fetzima", "mono_spravato", "inesss2024", "mono_wellbutrin", "mono_duloxetine"],
      lib2017="maladie cardiovasculaire ou HTA non contrôlée",
      note2017="La ligne de 2017 est scindée : maladie coronarienne ou insuffisance cardiaque, et HTA non contrôlée."),
    L("foie", "maladie du foie ou insuffisance hépatique",
      dict(fluox="X", fluvox="X", parox="X", sert="X", cit="O", escit="O", bup="X", venla="X", dulox="XX", desv="O", quet="X", levo="O",
           brex="X", esk="X"),
      dict(parox="X", sert="X", cit="O", escit="O", bup="X", dulox="X", desv="O", quet="X"),
      "Hépatotoxicité plus fréquente avec bupropion et duloxétine, moindre avec citalopram et escitalopram (CANMAT 2023; Voican 2014). "
      "Duloxétine : contre-indiquée en présence de toute maladie hépatique avec insuffisance hépatique (monographie canadienne) et à "
      "éviter en cas de consommation importante d'alcool, d'où XX. INESSS : fluoxétine et sertraline non recommandées en insuffisance "
      "hépatique modérée à grave, fluvoxamine et paroxétine en insuffisance grave; quétiapine : augmenter plus lentement. Citalopram et "
      "escitalopram : doses maximales réduites (renvoi b). Aucun ajustement : lévomilnacipran (même grave), desvenlafaxine (ne pas "
      "dépasser 100 mg/j). Venlafaxine : dose réduite de 50 % (monographie), d'où X. Brexpiprazole : maximum 2 mg/j (Child-Pugh ≥ 7); "
      "eskétamine : surveillance prolongée si modérée, non étudiée si grave (monographies).",
      ["mono_duloxetine", "canmat2023", "voican2014", "inesss2024", "mullish2014", "mono_fetzima", "mono_rexulti", "mono_spravato", "mono_effexor"]),
    L("rein", "insuffisance rénale sévère (ClCr < 30 ml/min)",
      dict(parox="X", cit="X", escit="X", bup="X", mirt="X", venla="X", dulox="XX", desv="X", levo="X", brex="X", zur="X"),
      dict(parox="X", sert="X", cit="X", escit="X", mirt="X", dulox="X", levo="X"),
      "Duloxétine : contre-indiquée si ClCr < 30 ml/min ou en insuffisance rénale terminale (monographie canadienne), d'où XX. Ajustements "
      "requis (INESSS, monographies) : desvenlafaxine 50 mg aux 2 jours; lévomilnacipran maximum 40 mg (non recommandé en insuffisance "
      "terminale); venlafaxine diminuée de 25 à 50 %; bupropion et mirtazapine à doses réduites; paroxétine maximum 40 mg; brexpiprazole "
      "maximum 2 mg; zuranolone 30 mg; citalopram et escitalopram : prudence. La sertraline, cotée X en 2017, ne requiert aucun ajustement "
      "(Nagler 2012) : X retiré (elle n'a toutefois pas fait mieux que le placebo dans l'essai CAST, Hedayati 2017).",
      ["mono_duloxetine", "inesss2024", "nagler2012", "cast2017", "mono_fetzima", "mono_rexulti", "mono_zurzuvae"],
      lib2017="insuffisance rénale sévère"),
    L("menopause", "bouffées de chaleur reliées à la ménopause",
      dict(parox="O", cit="O", escit="O", venla="O", desv="O"),
      dict(fluox="O", parox="O", cit="O", escit="O", mirt="O", venla="O", dulox="O", desv="O", quet="O"),
      "Énoncé de position 2023 de la Menopause Society (NAMS) : paroxétine, citalopram, escitalopram, venlafaxine et desvenlafaxine recommandés "
      "(traitement non hormonal). Données insuffisantes ou inconstantes pour la fluoxétine, la sertraline, la mirtazapine et la duloxétine; aucune "
      "donnée pour la quétiapine (l'étude citée en 2017 portait sur la dépression) : ces O sont retirés. Avec le tamoxifène, éviter la paroxétine "
      "(ligne CYP2D6).",
      ["nams2023", "kelly2010"]),
    L("epilepsie", "épilepsie ou risque de convulsions",
      dict(sert="O", cit="O", escit="O", bup="XX"),
      None,
      "Nouvelle ligne. Bupropion : contre-indiqué en cas de trouble convulsif ou d'antécédent de convulsions (monographie). Recommandations de "
      "l'ILAE (Mula 2022) : les ISRS (sertraline, citalopram, escitalopram) sont le traitement pharmacologique de 1re intention de la dépression chez "
      "l'adulte épileptique.",
      ["mono_wellbutrin", "mula2022"]),
])

groupe("SITUATIONS SPÉCIALES", [
    L("moins18", "âge < 18 ans (surveiller : idées suicidaires, bipolarité)",
      dict(fluox="OO", parox="X", sert="O", escit="O", venla="X", quet="X", arip="X", brex="X", esk="X", zur="X"),
      dict(fluox="OO", parox="O", sert="OO", escit="O", mirt="OO", venla="O", desv="O"),
      "Méta-analyses en réseau (Cipriani 2016; Hetrick 2021, Cochrane) : la fluoxétine a les meilleures données; escitalopram (Emslie 2009) et "
      "sertraline (Wagner 2003) sont des options. Corrections : paroxétine (efficacité non démontrée, non recommandée) et venlafaxine (hausse des "
      "comportements et idées suicidaires; Cipriani 2016) deviennent X; mirtazapine et desvenlafaxine (essais pédiatriques négatifs) perdent leur cote. "
      "Aripiprazole, brexpiprazole, quétiapine XR, eskétamine et zuranolone : non autorisés ou non recommandés avant 18 ans pour cette indication "
      "(monographies). Aucun antidépresseur n'est officiellement indiqué au Canada pour la dépression de l'enfant.",
      ["cipriani2016", "hetrick2021", "emslie2009", "wagner2003", "mono_abilify", "mono_rexulti", "mono_spravato"],
      lib2017="âge<18 ans (surveiller: risque de bipolarité sous-jacente)"),
    L("plus65", "âge ≥ 65 ans (hyponatrémie, chutes, interactions)",
      dict(fluox="X", parox="X", sert="O", cit="b", escit="b", dulox="O", vort="O", arip="O", esk="X"),
      None,
      "Nouvelle ligne. ECR positifs chez la personne âgée : duloxétine (Raskin 2007), vortioxétine (Katona 2012); sertraline largement "
      "étudiée et peu d'interactions. Potentialisation par aripiprazole efficace dans la dépression résistante de la personne âgée (Lenze "
      "2015; essai OPTIMUM, Lenze 2023), même si la monographie canadienne de l'aripiprazole n'en établit pas l'innocuité à 65 ans et plus "
      "(faibles doses, surveiller akathisie et parkinsonisme). INESSS : prudence avec la fluoxétine (longue demi-vie) et la paroxétine "
      "(effets anticholinergiques, hypotension orthostatique; critères de Beers 2023). Eskétamine : amorcer le traitement n'est pas "
      "recommandé à 65 ans et plus (monographie). Citalopram et escitalopram : doses maximales réduites (renvoi b). Surveiller la natrémie "
      "(hyponatrémie plus fréquente avec les IRSN et les ISRS qu'avec la mirtazapine; Gheysens 2024) et le risque de chute.",
      ["raskin2007", "katona2012", "lenze2015", "lenze2023", "inesss2024", "beers2023", "gheysens2024", "mono_spravato"]),
    L("enceinte", "enceinte ou planifie l'être",
      dict(parox="X", sert="O", cit="O", escit="O", quet="X", vort="X i", levo="X i", vila="X i", arip="X i", brex="X i", esk="XX",
           zur="XX h"),
      dict(fluox="X", fluvox="X", parox="XX", sert="O", cit="O", escit="O", bup="X", venla="X", dulox="X", desv="X", vort="X"),
      "CANMAT 2024 (périnatalité, tableau 10) : 1re intention — citalopram, escitalopram, sertraline (données les plus rassurantes); 2e "
      "intention — bupropion, desvenlafaxine, duloxétine, fluoxétine, fluvoxamine, mirtazapine, venlafaxine XR (laissés neutres, alors "
      "qu'ils étaient X en 2017); 3e intention — paroxétine (signal de malformations cardiaques : Reefhuis 2015, Grigoriadis 2013; non "
      "retrouvé dans Huybrechts 2014; mise en garde et non contre-indication, d'où X plutôt que XX), quétiapine (X : données moins "
      "abondantes, risque métabolique); données insuffisantes — lévomilnacipran, vilazodone, vortioxétine. Eskétamine : à éviter pendant "
      "la grossesse (CANMAT 2024, kétamine); zuranolone : contre-indiquée (monographie). Ne pas cesser brusquement un antidépresseur "
      "efficace : évaluer le rapport risque-bienfait avec la patiente.",
      ["canmat2024", "huybrechts2014", "reefhuis2015", "grigoriadis2013", "mono_zurzuvae"]),
    L("allaite", "allaite",
      dict(fluox="X", sert="OO", cit="O", escit="O", vort="X i", levo="X i", vila="X i", arip="X", brex="X i", esk="X i", zur="X h"),
      dict(fluox="X", fluvox="O", parox="OO", sert="OO", cit="X", escit="O", bup="O", mirt="O", venla="X", dulox="O", quet="O"),
      "CANMAT 2024 (tableau 11) : 1re intention — citalopram (X en 2017, devient O), escitalopram, sertraline (la plus documentée, très faible passage "
      "dans le lait : OO); 2e intention — bupropion, desvenlafaxine, duloxétine, fluvoxamine, mirtazapine, venlafaxine (neutres); fluoxétine : demi-vie "
      "longue et dose relative au nourrisson plus élevée (X); paroxétine : 3e intention seulement à cause d'une grossesse future — sans danger "
      "particulier pour le nourrisson, elle est laissée neutre; quétiapine : profil favorable en allaitement (neutre). Données insuffisantes : "
      "vortioxétine, lévomilnacipran, vilazodone, eskétamine, zuranolone, brexpiprazole. Aripiprazole : peut diminuer la production de lait (baisse de "
      "la prolactine; LactMed).",
      ["canmat2024", "lactmed", "larsen2015", "mono_zurzuvae"]),
    L("postpartum", "dépression du post-partum",
      dict(sert="OO", cit="O", escit="O", zur="O h"),
      None,
      "Nouvelle ligne. CANMAT 2024 : les ISRS restent la 1re intention en post-partum; la sertraline est la plus documentée (Hantsoo 2014) "
      "et compatible avec l'allaitement, d'où OO; citalopram et escitalopram : O. Zuranolone : seul traitement indiqué au Canada pour la "
      "dépression post-partum (avis de conformité en décembre 2025, commercialisée en 2026); effet rapide dès le jour 3, mais seulement "
      "deux ECR contre placebo, en dépression grave, sans comparateur actif (Deligiannidis 2021, 2023) : O, sans la placer devant les "
      "ISRS. Cure unique de 14 jours; allaitement non recommandé pendant la cure (renvoi h).",
      ["canmat2024", "hantsoo2014", "deligiannidis2021", "deligiannidis2023", "mono_zurzuvae"]),
    L("ramq", "coût couvert par le régime public d'assurance médicaments",
      dict(fluox="O", fluvox="O", parox="O", sert="O", cit="O", escit="O", bup="O", mirt="O", venla="O", dulox="O", desv="X", quet="O", vort="O",
           levo="X", vila="X", arip="O", brex="X", esk="X", zur="X"),
      dict(fluox="O", fluvox="O", parox="O", sert="O", cit="O", escit="X", bup="O", mirt="O", venla="O", dulox="X", desv="X", quet="O", vort="X", levo="X"),
      "Changements depuis 2017 : escitalopram inscrit (avis de l'INESSS d'avril 2024), duloxétine inscrite (génériques), vortioxétine inscrite par "
      "décision du ministre (3 février 2021). Non inscrits selon les avis disponibles : desvenlafaxine, lévomilnacipran, vilazodone, brexpiprazole, "
      "eskétamine (refus, novembre 2020), zuranolone (aucun avis publié). Aripiprazole inscrit (génériques). La Liste de la RAMQ n'a pas pu être "
      "consultée directement : vérifier la liste en vigueur (renvoi j).",
      ["inesss_escit", "inesss_trintellix", "inesss_spravato"],
      lib2017="Coût couvert par plan d'assurance-méd du Québec"),
])

# Le renvoi j s'affiche à la fin du libellé de la ligne RAMQ.
RENVOI_LIBELLE = {"ramq": "j"}

# ---------------------------------------------------------------- lignes propres à l'outil /antidepresseurs/choix/ (absentes du tableau et du PDF)
OUTIL_SEULEMENT = [
    ("epilepsie", L("glaucome", "glaucome à angle fermé", dict(dulox="XX", parox="X"), None,
      "Duloxétine : à éviter en cas de glaucome à angle fermé non maîtrisé (contre-indication de la monographie canadienne) : XX. Paroxétine : effet "
      "anticholinergique marqué (Beers 2023) : X. Tout antidépresseur peut dilater la pupille et déclencher une crise quand l'angle est étroit et non traité "
      "(monographies) : examen ophtalmologique en cas de doute. Le glaucome à angle ouvert n'est pas un facteur de risque.",
      ["mono_duloxetine", "mono_paxil", "beers2023"])),
    ("glaucome", L("prostate", "hypertrophie de la prostate ou rétention urinaire", dict(levo="X", dulox="X", parox="X"), None,
      "Lévomilnacipran : prudence avec une hypertrophie de la prostate ou un trouble urinaire obstructif (monographie). Duloxétine : cas de retard à la "
      "miction et de rétention urinaire, parfois avec hospitalisation (monographie). Paroxétine : effet anticholinergique marqué (Beers 2023). D'où X.",
      ["mono_fetzima", "mono_duloxetine", "beers2023"])),
]
FICHES_OUTIL = {"dulox": {"ci": "; glaucome à angle fermé non maîtrisé"}}
