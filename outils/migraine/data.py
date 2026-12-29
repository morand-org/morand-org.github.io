# -*- coding: utf-8 -*-
"""Données du tableau « Individualiser le traitement de la migraine » (adulte), version 2026.
Méthode du tableau d'Eric Teboul M.D. (mai 2017, antidépresseurs) appliquée à la migraine, en s'appuyant d'abord sur l'outil clinique
de l'INESSS « Traitement de la migraine chez l'adulte » (septembre 2025, révisé le 29 janvier 2026) et sur son rapport en soutien.
Deux tableaux partagent les mêmes lignes : traitement de la crise (tab="crise") et prophylaxie (tab="proph").
Une seule source pour la page web, le guide PDF et l'outil : colonnes, lignes, cotes, justification de chaque ligne, renvois et
références. Molécules commercialisées au Canada; statut RAMQ précisé pour chacune (outil de l'INESSS)."""

# ---------------------------------------------------------------- colonnes
# tab : crise ou proph. bloc : ains, trip, nouv, antiem (crise); p1, p1b, psn, p2 (prophylaxie).
# ligne : étape de l'algorithme de l'INESSS (crise : 1 = AINS ou triptan, 2 = autre option ou association, 3 = gépant;
#         prophylaxie : 1 = antihypertenseur ou antidépresseur, 2 = « au besoin » (anticonvulsivant, autre classe), 3 = 2e ligne).
def C(id, dci, marque, fn_dci, fn_marque, tab, bloc, ligne):
    return dict(id=id, dci=dci, marque=marque, fn_dci=fn_dci, fn_marque=fn_marque, tab=tab, bloc=bloc, ligne=ligne)


COLS = [
    # ------------------------------------------------ traitement de la crise
    C("ibu",     "Ibuprofène",             "Advil®, Motrin®",          "a", "",  "crise", "ains", 1),
    C("napro",   "Naproxène",              "Naprosyn®, Anaprox®",      "a", "",  "crise", "ains", 1),
    C("diclo",   "Diclofénac potassique",  "Voltaren Rapide®, Cambia®", "a", "p", "crise", "ains", 1),
    C("acet",    "Acétaminophène",         "Tylenol®",                 "h", "",  "crise", "ains", 2),
    C("suma",    "Sumatriptan",            "Imitrex®",                 "b", "",  "crise", "trip", 1),
    C("riza",    "Rizatriptan",            "Maxalt®, Maxalt RPD®",     "c", "",  "crise", "trip", 1),
    C("zolmi",   "Zolmitriptan",           "Zomig®, Zomig Rapimelt®",  "b", "",  "crise", "trip", 1),
    C("almo",    "Almotriptan",            "(générique)",              "b", "",  "crise", "trip", 1),
    C("ele",     "Élétriptan",             "Relpax®",                  "d", "",  "crise", "trip", 1),
    C("nara",    "Naratriptan",            "(générique)",              "e", "",  "crise", "trip", 1),
    C("frova",   "Frovatriptan",           "(générique)",              "e", "p", "crise", "trip", 1),
    C("sumanap", "Naproxène-sumatriptan",  "Suvexx®",                  "a", "p", "crise", "nouv", 2),
    C("ubro",    "Ubrogépant",             "Ubrelvy®",                 "f", "p", "crise", "nouv", 3),
    C("rime",    "Rimégépant",             "Nurtec® ODT",              "f", "p", "crise", "nouv", 3),
    C("metoc",   "Métoclopramide",         "(générique)",              "g", "",  "crise", "antiem", 0),
    C("domp",    "Dompéridone",            "(générique)",              "g", "",  "crise", "antiem", 0),
    # ------------------------------------------------ prophylaxie
    C("cande",   "Candésartan",            "Atacand®",                 "i", "",  "proph", "p1", 1),
    C("propra",  "Propranolol",            "(générique)",              "i", "",  "proph", "p1", 1),
    C("metop",   "Métoprolol",             "Lopresor®",                "i", "",  "proph", "p1", 1),
    C("nado",    "Nadolol",                "(générique)",              "i", "",  "proph", "p1", 1),
    C("lisino",  "Lisinopril ou énalapril", "Zestril®, génériques",    "i", "",  "proph", "p1", 1),
    C("vera",    "Vérapamil",              "Isoptin® SR",              "i", "",  "proph", "p1", 1),
    C("ami",     "Amitriptyline",          "(générique)",              "j", "",  "proph", "p1", 1),
    C("nortri",  "Nortriptyline",          "Aventyl®",                 "j", "",  "proph", "p1", 1),
    C("venla",   "Venlafaxine XR",         "Effexor XR®",              "j", "",  "proph", "p1", 1),
    C("topi",    "Topiramate",             "Topamax®",                 "k", "",  "proph", "p1b", 2),
    C("valpro",  "Divalproex (valproate)", "Epival®",                  "k", "",  "proph", "p1b", 2),
    C("leve",    "Lévétiracétam",          "Keppra®",                  "k", "",  "proph", "p1b", 2),
    C("flun",    "Flunarizine",            "(générique)",              "l", "",  "proph", "p1b", 2),
    C("pizo",    "Pizotifène",             "Sandomigran DS®",          "l", "",  "proph", "p1b", 2),
    C("mema",    "Mémantine",              "Ebixa®",                   "l", "p", "proph", "p1b", 2),
    C("ribo",    "Riboflavine (vitamine B2)", "produit naturel",          "m", "p", "proph", "psn", 2),
    C("mg",      "Magnésium (citrate)",    "produit naturel",          "m", "p", "proph", "psn", 2),
    C("coq10",   "Coenzyme Q10",           "produit naturel",          "m", "p", "proph", "psn", 2),
    C("melat",   "Mélatonine",             "produit naturel",          "m", "p", "proph", "psn", 2),
    C("epti",    "Eptinézumab",            "Vyepti® (IV)",             "n", "",  "proph", "p2", 3),
    C("ere",     "Érénumab",               "Aimovig®",                 "n", "p", "proph", "p2", 3),
    C("frema",   "Frémanezumab",           "Ajovy®",                   "n", "",  "proph", "p2", 3),
    C("galca",   "Galcanézumab",           "Emgality®",                "n", "",  "proph", "p2", 3),
    C("ato",     "Atogépant",              "Qulipta®",                 "n", "",  "proph", "p2", 3),
    C("onabot",  "OnabotulinumtoxinA",     "Botox®",                   "o", "p", "proph", "p2", 3),
]
IDS = [c["id"] for c in COLS]
NOM = {c["id"]: c["dci"] for c in COLS}
TABS = {"crise": "Traitement de la crise", "proph": "Traitement prophylactique"}
BLOCS = {"ains": "AINS et analgésique", "trip": "Triptans", "nouv": "Association et gépants", "antiem": "Antiémétiques (en appoint)",
         "p1": "1re ligne : antihypertenseurs et antidépresseurs", "p1b": "1re ligne, au besoin : anticonvulsivants et autres classes",
         "psn": "Produits de santé naturels", "p2": "2e ligne"}
CRISE = [c["id"] for c in COLS if c["tab"] == "crise"]
PROPH = [c["id"] for c in COLS if c["tab"] == "proph"]
AINS = ("ibu", "napro", "diclo")
TRIP = ("suma", "riza", "zolmi", "almo", "ele", "nara", "frova")
GEP = ("ubro", "rime")
BB = ("propra", "metop", "nado")
TCA = ("ami", "nortri")
MAB = ("epti", "ere", "frema", "galca")
PSN = ("ribo", "mg", "coq10", "melat")

# ---------------------------------------------------------------- renvois (légende)
RENVOIS = [
    ("a", "AINS : à prendre dès le début de la céphalée; ibuprofène 200 à 400 mg (au plus 1200 mg/24 h), naproxène sodique 550 mg puis "
          "275 mg (au plus 1375 mg/24 h), diclofénac potassique 50 mg (au plus 100 mg/24 h) (INESSS). Le naproxène sodique (Anaprox®), la "
          "poudre orale de diclofénac (Cambia®) et l'association naproxène-sumatriptan (Suvexx®) ne sont pas inscrits à la RAMQ (frovatriptan non plus); le "
          "naproxène base et le comprimé de diclofénac potassique le sont. Contre-indiqués en cas d'ulcère ou de saignement digestif actif, "
          "de ClCr < 30 ml/min, d'insuffisance hépatique grave, de 3e trimestre de la grossesse et d'asthme déclenché par l'AAS ou un AINS "
          "(monographies). Jamais deux AINS ensemble."),
    ("b", "Triptans : contre-indiqués en présence d'hypertension non maîtrisée ou de maladie cardiovasculaire ou cérébrovasculaire non "
          "maîtrisée (INESSS; monographies : cardiopathie ischémique, AVC ou AIT, maladie vasculaire périphérique), de migraine hémiplégique "
          "ou avec aura du tronc cérébral, et dans les 24 heures suivant un dérivé de l'ergot ou un autre triptan. Répéter la dose seulement "
          "en cas de réponse partielle; deux triptans différents dans les mêmes 24 heures : pas souhaitable. Le syndrome sérotoninergique "
          "est rare et ne devrait pas limiter l'usage des triptans avec un ISRS ou un IRSN (INESSS)."),
    ("c", "Rizatriptan avec propranolol : réduire la dose de rizatriptan (5 mg; INESSS, monographie) et séparer les prises d'au moins "
          "2 heures (SIGN 2023)."),
    ("d", "Élétriptan : ne pas l'utiliser dans les 72 heures suivant un inhibiteur puissant du CYP3A4 (monographie). Dose maximale de "
          "40 mg/24 h selon la monographie; 80 mg/24 h (en deux prises) peuvent être envisagés selon le comité consultatif de l'INESSS."),
    ("e", "Naratriptan et frovatriptan : début d'action plus lent, mais durée d'action plus longue et moins d'effets indésirables "
          "(INESSS). Naratriptan contre-indiqué si ClCr < 15 ml/min ou en insuffisance hépatique grave (monographie). Frovatriptan non inscrit "
          "à la RAMQ (INESSS)."),
    ("f", "Gépants de crise (ubrogépant, rimégépant) : non inscrits à la RAMQ (décembre 2026); peu d'effets indésirables, mais interactions médiées par "
          "le CYP3A4 et la P-gp; seul traitement aigu qui ne semble pas associé à la céphalée médicamenteuse; deux gépants ensemble "
          "augmentent la constipation (INESSS). L'ubrogépant peut être pris dès le prodrome."),
    ("g", "Antiémétiques : en soutien au traitement de la crise en présence de nausées ou de vomissements, pas comme traitement de la crise "
          "(INESSS). Métoclopramide : 10 mg au besoin, au plus 40 mg/24 h, symptômes extrapyramidaux possibles. Dompéridone : 10 mg au "
          "besoin, au plus 30 mg/24 h; allongement du QT et interactions par le CYP3A4."),
    ("h", "Acétaminophène : absent de l'outil de l'INESSS; efficacité modeste (Derry 2013), 1re option chez la personne de 65 ans et plus "
          "selon l'IHS (2024). 1000 mg dès le début de la céphalée, au plus 4 g/24 h toutes sources confondues; moins de 15 jours par mois."),
    ("i", "Antihypertenseurs : le candésartan, l'énalapril et le lisinopril sont déconseillés chez la femme en âge de procréer; les "
          "bêta-bloquants peuvent être privilégiés en présence d'angine ou d'hypertension, pas en présence d'asthme, de diabète mal "
          "maîtrisé ou de bradycardie, et avec prudence en cas de trouble dépressif; le vérapamil inhibe le CYP3A4 (modérément) et la "
          "P-gp (fortement) (INESSS)."),
    ("j", "Antidépresseurs : doses de la migraine inférieures aux doses antidépressives (amitriptyline ou nortriptyline 10 à 50 mg au "
          "coucher). Tricycliques : à ne pas privilégier en présence de maladie cardiovasculaire significative, de rétention urinaire ou "
          "de trouble bipolaire. Venlafaxine : maîtriser l'hypertension avant de l'amorcer; à ne pas privilégier en cas de trouble "
          "bipolaire (INESSS). Peu de données en migraine chronique."),
    ("k", "Anticonvulsivants : taux important d'effets indésirables. Valproate : contre-indiqué chez la femme en âge de procréer. "
          "Topiramate : déconseillé chez la femme en âge de procréer, contre-indiqué sans contraception hautement efficace (monographie). "
          "La gabapentine n'est plus recommandée en prophylaxie de la migraine (INESSS)."),
    ("l", "Flunarizine et pizotifène : taux significatif d'effets indésirables; flunarizine contre-indiquée en cas d'antécédent de "
          "dépression ou de symptômes parkinsoniens. Mémantine : médicament d'exception dont les critères de remboursement n'incluent pas "
          "la migraine (INESSS)."),
    ("m", "Produits de santé naturels : non inscrits à la RAMQ; généralement bien tolérés (magnésium : effet laxatif). Doses de l'INESSS : "
          "riboflavine 200 à 400 mg, citrate de magnésium 100 à 400 mg, coenzyme Q10 100 à 300 mg par jour, mélatonine 3 mg au coucher. "
          "Choisir un produit qui porte un numéro de produit naturel (NPN) de Santé Canada."),
    ("n", "2e ligne (RAMQ, médicaments d'exception) : eptinézumab, frémanezumab, galcanézumab et atogépant remboursés si au moins "
          "4 jours de migraine par mois et contre-indication, intolérance ou inefficacité à au moins 2 prophylaxies appropriées de classes "
          "différentes incluant un antidépresseur, un antihypertenseur ou un anticonvulsivant; autorisation initiale de 6 mois; pas deux "
          "molécules ciblant le CGRP en même temps. Érénumab non inscrit. Anticorps : essai de 3 à 6 mois; tension artérielle à mesurer "
          "avant, à 3 mois puis chaque année (INESSS)."),
    ("o", "OnabotulinumtoxinA : migraine chronique seulement, selon le protocole PREEMPT, par un clinicien expérimenté; efficacité "
          "évaluée après 2 ou 3 cycles d'injections; non inscrite à la RAMQ (INESSS)."),
    ("p", "Non inscrit à la Liste des médicaments de la RAMQ selon l'outil de l'INESSS révisé le 29 janvier 2026 (mémantine : critères "
          "d'exception sans la migraine) : coût à la charge du patient ou de son assureur privé. Vérifier la Liste en vigueur."),
]

# ---------------------------------------------------------------- lignes
# Cotation : "O", "OO", "X", "XX", éventuellement suivie de lettres de renvoi ("XX b"), ou un renvoi seul ("a").
GROUPES = []


def groupe(titre, lignes):
    GROUPES.append(dict(titre=titre, lignes=lignes))


def L(id, libelle, c, just, refs):
    inconnues = [m for m in c if m not in IDS]
    assert not inconnues, (id, inconnues)
    return dict(id=id, libelle=libelle, c=c, just=just, refs=refs)


def tous(ids, v, **autres):
    """Même cote pour un groupe de molécules, plus d'autres cases."""
    return {**{k: v for k in ids}, **autres}


groupe("CRISES : SÉVÉRITÉ ET RÉPONSE ANTÉRIEURE", [
    L("legere", "crises légères à modérées, sans traitement prescrit jusqu'ici",
      tous(TRIP, "O", ibu="OO a", napro="OO a", diclo="OO a", acet="O h"),
      "INESSS : un traitement aigu devrait être offert à toute personne vivant avec la migraine; en 1re ligne, un AINS (si la personne "
      "n'en a pas déjà essayé avant la consultation) ou un triptan. Plusieurs lignes directrices placent les AINS en premier choix (IHS "
      "2024, SIGN 2023) : OO pour l'ibuprofène, le naproxène et le diclofénac potassique, les trois AINS du tableau de l'INESSS. Triptans : "
      "aussi de 1re ligne, à privilégier si les crises sont sévères (ligne suivante) : O. Acétaminophène : absent de l'outil de l'INESSS; "
      "efficacité modeste (1000 mg : nombre de sujets à traiter de 12 pour l'absence de douleur à 2 heures, Derry 2013) : O.",
      ["inesss_outil", "inesss_rapport", "puledda2024a", "sign2023", "derry2013"]),
    L("severe", "crises sévères ou incapacitantes",
      tous(TRIP, "OO", nara="O e", frova="O e", sumanap="OO", acet="X h"),
      "INESSS : le triptan devrait être privilégié en présence de crises sévères (IHS 2024; Ducros 2021) : OO. Naratriptan et frovatriptan : "
      "début d'action plus lent : O. Le sumatriptan injectable est plus efficace que les formes orales (INESSS). Naproxène-sumatriptan : "
      "l'association triptan-AINS est plus efficace que chacun seul (INESSS; Brandes 2007) : OO. AINS seul : case vide (option de 1re ligne, "
      "à associer au triptan au besoin). Acétaminophène seul : insuffisant pour une crise sévère : X.",
      ["inesss_outil", "inesss_rapport", "puledda2024a", "ducros2021", "brandes2007"]),
    L("echec_ains", "AINS déjà essayé à dose adéquate et pris tôt, sans succès sur 3 crises",
      tous(TRIP, "OO", ibu="X a", napro="X a", diclo="X a", acet="X h", sumanap="O"),
      "INESSS : la majorité des personnes ont déjà essayé un AINS avant de consulter; le comité consultatif déconseille d'essayer plusieurs "
      "AINS avant un triptan, qui ne devrait pas être retardé : triptans OO, autre AINS X. L'acétaminophène n'est pas une solution de "
      "rechange efficace après l'échec d'un AINS : X. Naproxène-sumatriptan : O (l'association reste plus efficace que le triptan seul; "
      "Brandes 2007). Échec : objectif non atteint (soulagement en 2 heures ou moins, soutenu 24 heures, sans effet indésirable "
      "intolérable) pour au moins 3 crises malgré un traitement pris tôt et à dose adéquate (INESSS).",
      ["inesss_outil", "inesss_rapport", "brandes2007"]),
    L("echec_triptan", "réponse partielle ou échec à un premier triptan (pris tôt, à dose adéquate, sur 3 crises)",
      tous(TRIP, "O", sumanap="OO", napro="O a", ibu="O a", diclo="O a"),
      "INESSS, option 2 : une autre formulation ou voie d'administration (lignes du profil des crises), un autre triptan, ou une "
      "combinaison triptan-AINS, plus efficace que chacun seul : naproxène-sumatriptan OO; AINS ajouté au triptan : O; autre triptan : O "
      "(la réponse aux triptans varie d'une personne à l'autre). Vérifier d'abord la prise (dès le début de la céphalée, dose adéquate). "
      "Répéter la dose seulement en cas de réponse partielle; pas de 2e dose sans réponse, mais un traitement de secours différent peut "
      "être prévu. Le comparateur écarte le triptan inefficace si on le précise.",
      ["inesss_outil", "inesss_rapport", "sign2023", "brandes2007"]),
    L("echec_2trip", "échec à au moins 2 triptans et à l'association triptan-AINS, ou triptans mal tolérés",
      tous(TRIP, "X b", sumanap="X", ubro="OO f", rime="OO f"),
      "INESSS, option 3 (contre-indication ou intolérance aux triptans et aux AINS, ou échec de l'option 2) : un gépant, seul ou combiné à "
      "un triptan ou à un AINS (peu de données; opinion du comité consultatif) : OO. L'ubrogépant et le rimégépant sont les seuls gépants "
      "approuvés au Canada pour la crise; ils ne sont pas inscrits à la RAMQ. L'EHF définit l'échec aux triptans comme l'échec d'au moins "
      "2 triptans (Sacco 2022) : un nouveau triptan est X. Orienter en milieu spécialisé en cas d'échec au traitement aigu (triptan) et à "
      "deux prophylaxies (INESSS).",
      ["inesss_outil", "inesss_rapport", "sacco2022b", "mono_ubrelvy", "mono_nurtec"]),
])

groupe("CRISES : PROFIL", [
    L("nausees", "nausées ou vomissements importants pendant les crises",
      dict(suma="OO b", zolmi="OO b", riza="O c", rime="O f", metoc="OO g", domp="OO g", ibu="X a", napro="X a", acet="X h",
           sumanap="X"),
      "INESSS : les formulations injectables et en vaporisateur, à début d'action plus rapide, pourraient être favorisées en présence de "
      "nausées ou de vomissements : sumatriptan (injection sous-cutanée, vaporisateur nasal) et zolmitriptan (vaporisateur nasal) : OO. "
      "Comprimés à dissolution orale, pris sans eau (rizatriptan RPD, zolmitriptan Rapimelt, rimégépant ODT) : O pour le rizatriptan et le "
      "rimégépant. Ajouter un antiémétique en soutien au traitement de la crise (métoclopramide, dompéridone) : OO. Comprimés à avaler "
      "(ibuprofène, naproxène, acétaminophène, naproxène-sumatriptan) : absorption compromise par les vomissements : X (−1 au comparateur). "
      "Diclofénac : la poudre orale à diluer (Cambia®, non inscrite) est une option.",
      ["inesss_outil", "inesss_rapport", "mono_imitrex", "mono_zomig", "mono_maxalt", "mono_nurtec"]),
    L("rapide", "crises d'apparition rapide ou présentes au réveil",
      dict(suma="OO b", zolmi="O b", riza="O c", diclo="O a", nara="X e", frova="X e"),
      "INESSS : en cas de crise d'apparition rapide ou nocturne, considérer les formulations à dissolution rapide, injectables ou "
      "intranasales; le sumatriptan injectable a un début d'action plus rapide et une efficacité supérieure aux formes orales; il peut "
      "aussi servir de plan d'urgence en cas de status migrainosus : OO. Zolmitriptan en vaporisateur et rizatriptan : O. Diclofénac : la "
      "poudre orale (Cambia®) agit plus vite que le comprimé : O. Naratriptan et frovatriptan : début d'action plus lent : X (−1).",
      ["inesss_outil", "mono_imitrex", "mono_zomig", "mono_cambia"]),
    L("longue", "crises longues ou qui récidivent dans les 24 heures",
      dict(frova="O e", nara="O e", sumanap="OO", napro="O a"),
      "INESSS : le frovatriptan et le naratriptan ont un début d'action plus lent, mais une plus longue durée d'action, et seraient moins "
      "susceptibles d'entraîner des effets indésirables : O. Naproxène-sumatriptan : soulagement soutenu sur 24 heures supérieur à celui de "
      "chaque agent seul (Brandes 2007) : OO; naproxène, à longue demi-vie, ajouté au triptan : O. Récidive après une réponse : une 2e dose "
      "de triptan est possible (après 2 heures; 4 heures pour le naratriptan) dans la limite de la dose maximale par 24 heures. Crise de "
      "72 heures ou plus (status migrainosus) : sumatriptan injectable comme plan d'urgence; orienter si les visites à l'urgence se "
      "répètent (INESSS).",
      ["inesss_outil", "brandes2007", "mono_naratriptan", "mono_frovatriptan"]),
    L("prodrome", "reconnaît son prodrome (fatigue, bâillements, fringales, raideur de la nuque avant la céphalée)",
      dict(ubro="OO f"),
      "INESSS : l'ubrogépant est plus efficace que le placebo lorsqu'il est pris pendant le prodrome (essai PRODROME, Dodick 2023); il "
      "pourrait être tenté dès les premiers symptômes chez les personnes qui reconnaissent leur prodrome, phase qui précède la céphalée et "
      "peut durer jusqu'à 48 heures : OO. Les autres traitements se prennent dès le début de la céphalée.",
      ["inesss_outil", "inesss_rapport", "dodick2023", "mono_ubrelvy"]),
    L("menstruelle", "migraine menstruelle (crises prévisibles autour des règles)",
      dict(frova="OO e", nara="O e", zolmi="O b", napro="O a"),
      "Hors du cadre de l'outil de l'INESSS. Prévention à court terme des crises menstruelles prévisibles par un triptan pris les jours à "
      "risque (SIGN 2023) : frovatriptan 2,5 mg deux fois par jour pendant 6 jours, le schéma le plus étudié (Silberstein 2004) : OO; "
      "naratriptan 1 mg deux fois par jour (Mannix 2007) et zolmitriptan 2,5 mg deux ou trois fois par jour (Tuchman 2008) : O; ou par le "
      "naproxène sodique (Sances 1990) : O. Ces schémas ne figurent pas dans les monographies canadiennes (usage hors indication). "
      "Contraception hormonale : voir le Protocole de contraception du Québec (INSPQ 2024).",
      ["sign2023", "silberstein2004", "mannix2007", "tuchman2008", "sances1990", "inspq2024"]),
    L("surconso", "traitement de crise pris 10 jours ou plus par mois (risque de céphalée médicamenteuse)",
      tous(TRIP, "X b", sumanap="X", ibu="X a", napro="X a", diclo="X a", acet="X h", ubro="O f", rime="O f",
           topi="O k", onabot="O o", **{m: "O n" for m in MAB}, ato="O n"),
      "INESSS : la consommation fréquente (p. ex. plus de 10 jours par mois) d'analgésiques ou de triptans pendant plus de 3 mois augmente "
      "le risque de céphalée médicamenteuse et de chronicisation; seuls les gépants ne semblent pas associés à ce risque : gépants O; "
      "triptans et naproxène-sumatriptan X (seuil de 10 jours par mois); AINS et acétaminophène X (seuil de 15 jours par mois pour les "
      "analgésiques simples : −1 au comparateur). Prévoir quand même assez de traitement pour bien traiter les crises, surveiller la hausse "
      "de la consommation et amorcer ou optimiser une prophylaxie (INESSS); selon la Société canadienne des céphalées, une prophylaxie sans "
      "sevrage peut suffire chez plusieurs personnes (Medrea 2024). Prophylaxie : les données dans ce sous-groupe portent surtout sur le "
      "topiramate, l'onabotulinumtoxinA et les médicaments ciblant le CGRP : O.",
      ["inesss_outil", "inesss_rapport", "medrea2024", "puledda2024b"]),
])

# Lignes « type » de la prophylaxie : une des deux doit être cochée pour que l'outil propose une prophylaxie.
TYPES_PROPH = ["proph_epi", "proph_chro"]

groupe("PROPHYLAXIE : INDICATION ET TYPE DE MIGRAINE", [
    L("proph_epi", "migraine épisodique (moins de 15 jours de céphalée par mois) avec un critère de prophylaxie",
      dict(cande="OO i", propra="OO i", metop="OO i", nado="OO i", lisino="O i", vera="O i", ami="OO j", nortri="OO j", venla="O j",
           topi="O k", valpro="O k", leve="O k", flun="O l", pizo="O l", mema="O l", ribo="OO m", mg="OO m", coq10="OO m", melat="O m",
           epti="OO n", ere="OO n", frema="OO n", galca="OO n", ato="OO n"),
      "INESSS : proposer une prophylaxie en présence d'au moins un critère — 4 jours ou plus de migraine par mois ne répondant pas au "
      "traitement aigu (ou 8 jours ou plus malgré un traitement aigu efficace), impact important sur la vie personnelle, sociale ou "
      "professionnelle, traitement aigu inefficace ou utilisé fréquemment. Cotes reprises de la colonne « épisodique » des tableaux de "
      "l'INESSS : « devrait être considéré » = OO (candésartan, métoprolol, nadolol, propranolol, amitriptyline ou nortriptyline, coenzyme "
      "Q10, citrate de magnésium, riboflavine; en 2e ligne, les 4 anticorps et l'atogépant); « pourrait être considéré » = O (énalapril, "
      "lisinopril, vérapamil, venlafaxine, valproate, lévétiracétam, topiramate, flunarizine, mémantine, pizotifène, mélatonine); « peu ou "
      "pas de données » = case vide (onabotulinumtoxinA). Les données ne permettent pas de hiérarchiser davantage les choix de 1re ligne : "
      "comorbidités, effets indésirables, interactions et préférences départagent. Choisir d'abord un antihypertenseur ou un antidépresseur; "
      "au besoin un anticonvulsivant, un produit de santé naturel ou une autre classe; la 2e ligne après échec (ligne « échec de 2 "
      "prophylaxies »). Débuter à faible dose et augmenter graduellement; essai de 2 à 3 mois à dose cible.",
      ["inesss_outil", "inesss_rapport", "medrea2024", "puledda2024b"]),
    L("proph_chro", "migraine chronique (15 jours ou plus de céphalée par mois, plus de 3 mois)",
      dict(propra="OO i", topi="O k", epti="OO n", ere="OO n", frema="OO n", galca="OO n", ato="OO n", onabot="OO o"),
      "Définition (INESSS) : 15 jours ou plus de céphalée par mois, dont 8 qui répondent aux critères de la migraine, pendant plus de "
      "3 mois. Colonne « chronique » des tableaux de l'INESSS : propranolol OO; topiramate O; les autres agents de 1re ligne, y compris les "
      "antidépresseurs et les produits de santé naturels : peu ou pas de données (cases vides). La Société canadienne des céphalées précise "
      "que tous les agents de la migraine épisodique peuvent être tentés, mais que seuls le propranolol, le topiramate, "
      "l'onabotulinumtoxinA et les médicaments ciblant le CGRP sont appuyés par des données en migraine chronique (Medrea 2024). 2e ligne : "
      "anticorps monoclonaux, atogépant et onabotulinumtoxinA (non inscrite à la RAMQ) : OO. Une baisse de 50 % des jours de céphalée "
      "survient chez environ le tiers des personnes (la moitié en migraine épisodique) (INESSS).",
      ["inesss_outil", "inesss_rapport", "medrea2024", "mono_botox"]),
    L("echec2", "échec, intolérance ou contre-indication à au moins 2 prophylaxies de classes différentes",
      dict(epti="OO n", frema="OO n", galca="OO n", ato="OO n", ere="O p", onabot="O o"),
      "INESSS : en cas d'échec, d'intolérance ou de contre-indication aux traitements de 1re ligne, choisir un médicament de 2e ligne — "
      "migraine épisodique : anticorps monoclonal ou atogépant; migraine chronique : anticorps monoclonal, atogépant ou "
      "onabotulinumtoxinA. RAMQ (médicaments d'exception) : eptinézumab, frémanezumab, galcanézumab et atogépant remboursés chez la "
      "personne ayant au moins 4 jours de migraine par mois, en cas de contre-indication, d'intolérance ou d'inefficacité à au moins "
      "2 prophylaxies appropriées de classes différentes incluant un antidépresseur, un antihypertenseur ou un anticonvulsivant; "
      "autorisation initiale de 6 mois; pas deux molécules ciblant le CGRP en même temps : OO (avis de l'INESSS de 2025; outil révisé le "
      "29 janvier 2026). Érénumab et onabotulinumtoxinA : non inscrits : O. Échec : essai d'au moins 2 à 3 mois à dose cible pour une "
      "prophylaxie orale, de 3 à 6 mois pour un anticorps; l'échec d'une classe ne prédit pas celui des autres; un 2e anticorps peut être "
      "essayé.",
      ["inesss_outil", "inesss_rapport", "inesss_avis2025", "inesss_qulipta2025", "medrea2024"]),
])

groupe("PRÉFÉRENCES ET SITUATIONS", [
    L("naturel", "préfère une option naturelle ou est sensible aux effets indésirables",
      dict(ribo="OO m", mg="OO m", coq10="OO m", melat="O m", cande="O i", topi="X k", valpro="X k", leve="X k", flun="X l", pizo="X l",
           nara="O e", frova="O e", ubro="O f", rime="O f"),
      "INESSS : les produits de santé naturels pourraient être utiles pour les personnes sensibles aux effets indésirables ou qui ne "
      "souhaitent pas prendre un médicament des autres classes; ils sont généralement bien tolérés : OO (mélatonine : O). Candésartan : "
      "généralement bien toléré : O. Anticonvulsivants, flunarizine et pizotifène : taux important d'effets indésirables : X (−1). Crise : "
      "naratriptan et frovatriptan seraient moins susceptibles d'entraîner des effets indésirables; gépants : peu d'effets indésirables : O.",
      ["inesss_outil", "inesss_rapport"]),
    L("ramq", "coût couvert par le régime public d'assurance médicaments (RAMQ)",
      {**tous(TRIP, "O"), "frova": "X p", "ibu": "O", "napro": "O a", "diclo": "O a", "acet": "O", "sumanap": "X p", "ubro": "X p", "rime": "X p",
       "metoc": "O", "domp": "O", "cande": "O", "propra": "O", "metop": "O", "nado": "O", "lisino": "O", "vera": "O", "ami": "O",
       "nortri": "O", "venla": "O", "topi": "O", "valpro": "O", "leve": "O", "flun": "O", "pizo": "O", "mema": "X p",
       **{m: "X p" for m in PSN}, "epti": "O n", "frema": "O n", "galca": "O n", "ato": "O n", "ere": "X p", "onabot": "X p"},
      "Selon l'outil clinique de l'INESSS (révisé le 29 janvier 2026) : non inscrits à la Liste des médicaments de la RAMQ — poudre orale "
      "de diclofénac (Cambia®), frovatriptan, naproxène sodique (Anaprox®; le naproxène base est inscrit), naproxène-sumatriptan (Suvexx®), ubrogépant "
      "et rimégépant, érénumab, onabotulinumtoxinA et produits de santé naturels; mémantine : médicament d'exception dont les critères "
      "n'incluent pas la migraine : X. Eptinézumab, frémanezumab, galcanézumab et atogépant : médicaments d'exception remboursés selon des "
      "critères (renvoi n) : O. En décembre 2026, l'INESSS a recommandé de refuser l'ubrogépant et la ministre a sursis à sa décision; le "
      "rimégépant est en évaluation. Les autres molécules sont inscrites : O. La Liste n'a pas pu être consultée directement : vérifier la Liste "
      "en vigueur (formes, quantités, médicaments d'exception).",
      ["inesss_outil", "inesss_avis2025", "inesss_qulipta2025", "inesss_ubrelvy2026"]),
    L("plus65", "65 ans et plus",
      dict(acet="OO h", ibu="X a", napro="X a", diclo="X a", suma="X b", riza="X c", zolmi="X b", ele="X d", nara="X e", almo="X b",
           frova="X e", sumanap="X", metoc="X g", domp="X g", ami="X j", nortri="X j", flun="X l", topi="X k"),
      "INESSS : prudence à 65 ans et plus, l'efficacité et l'innocuité de plusieurs médicaments ayant été moins étudiées. Monographies : "
      "élétriptan, naratriptan, rizatriptan, sumatriptan et zolmitriptan non recommandés (peu de données) : X; almotriptan et frovatriptan, "
      "prudence : X (−1); surveiller la tension et les facteurs de risque cardiovasculaire (Eigenbrodt 2021). IHS 2024 : acétaminophène en "
      "1re option à cet âge, AAS et AINS en 2e, triptans en 3e : acétaminophène OO; AINS X (−1; Beers 2023 : éviter l'usage prolongé). "
      "Critères de Beers 2023 : éviter l'amitriptyline et la nortriptyline, fortement anticholinergiques : X (−3, doses faibles en "
      "migraine), et le métoclopramide (symptômes extrapyramidaux), sauf gastroparésie : X. Dompéridone : risque d'arythmie grave plus élevé "
      "après 60 ans (monographie) : X (−1). Flunarizine : symptômes extrapyramidaux et dépression : X. Topiramate : effets cognitifs : X "
      "(−1).",
      ["inesss_outil", "inesss_rapport", "puledda2024a", "eigenbrodt2021", "beers2023", "mono_imitrex", "mono_relpax", "mono_almotriptan",
       "mono_frovatriptan", "mono_domperidone", "mono_flunarizine"]),
    L("grossesse", "peut devenir enceinte sans contraception très efficace, ou projet de grossesse",
      dict(valpro="XX k", topi="XX k", lisino="XX i", cande="X i", **{m: "X n" for m in MAB}, ato="X n", onabot="X o", ubro="X f",
           rime="X f"),
      "Grossesse et allaitement : hors du cadre de l'outil de l'INESSS (approches non pharmacologiques d'abord; ressources : Centre "
      "IMAGe). Valproate : contre-indiqué chez la femme en âge de procréer (INESSS) : XX. Topiramate : contre-indiqué pendant la grossesse "
      "pour la prophylaxie de la migraine et chez la femme pouvant devenir enceinte qui n'utilise pas de contraception hautement efficace "
      "(monographie) : XX. Lisinopril : contre-indiqué chez la femme enceinte, qui planifie une grossesse ou sans contraception adéquate; "
      "énalapril : à cesser dès que la grossesse est confirmée (monographies) : XX. Candésartan : contre-indiqué pendant la grossesse, "
      "déconseillé chez la femme en âge de procréer (INESSS) : X (−3). Anticorps monoclonaux : à cesser quelques mois avant une grossesse "
      "planifiée, selon la demi-vie (monographies) : X; atogépant, gépants de crise et onabotulinumtoxinA : peu de données : X (−1 pour les "
      "gépants de crise et la toxine). Contraception : en présence de migraine avec aura, privilégier un contraceptif oral sans estrogène "
      "(INESSS; Protocole de contraception du Québec).",
      ["inesss_outil", "inesss_rapport", "mono_topamax", "mono_epival", "mono_zestril", "mono_enalapril", "mono_candesartan",
       "mono_vyepti", "mono_emgality", "mono_ajovy", "inspq2024"]),
])

groupe("CŒUR, VAISSEAUX ET MÉTABOLISME", [
    L("hta", "hypertension artérielle maîtrisée",
      dict(cande="OO i", propra="OO i", metop="OO i", nado="OO i", lisino="OO i", vera="O i", venla="X j", ibu="X a", napro="X a",
           diclo="X a", **{m: "X n" for m in MAB}),
      "INESSS : les bêta-bloquants pourraient être privilégiés en présence d'hypertension; le candésartan, les IECA et le vérapamil sont "
      "aussi des antihypertenseurs : un seul médicament traite les deux affections : OO (+3 au comparateur pour le candésartan et le "
      "propranolol, indiqués au Canada dans l'hypertension et « devraient être considérés » en migraine); vérapamil : O. Venlafaxine : "
      "maîtriser l'hypertension avant de l'amorcer (monographie) : X (−1). Anticorps monoclonaux : à utiliser avec prudence en présence "
      "d'hypertension; mesurer la tension avant l'amorce, 3 mois après puis chaque année (INESSS; AHS 2024) : X (−1). AINS : hausse "
      "possible de la tension en usage fréquent : X (−1). Triptans : contre-indiqués seulement si l'hypertension n'est pas maîtrisée "
      "(ligne suivante).",
      ["inesss_outil", "inesss_rapport", "charles2024", "mono_effexor", "mono_candesartan", "mono_propranolol"]),
    L("cv", "maladie cardio- ou cérébrovasculaire, ou hypertension non maîtrisée",
      tous(TRIP, "XX b", sumanap="XX", ubro="O f", rime="O f", acet="O h", ibu="X a", napro="X a", diclo="X a", propra="OO i",
           metop="OO i", nado="OO i", cande="O i", lisino="O i", vera="O i", ami="X j", nortri="X j", venla="X j",
           **{m: "X n" for m in MAB}),
      "Maladie établie : cardiopathie ischémique, AVC ou AIT, maladie vasculaire périphérique; ou hypertension non maîtrisée. "
      "Triptans : contre-indiqués en présence d'hypertension non maîtrisée ou de maladie cardiovasculaire ou cérébrovasculaire non maîtrisée "
      "(INESSS; monographies : cardiopathie ischémique, AVC ou AIT, maladie vasculaire périphérique) : XX, y compris l'association "
      "naproxène-sumatriptan. Gépants : sans effet vasoconstricteur démontré, option lorsque les triptans sont contre-indiqués (INESSS, "
      "option 3); innocuité cardiovasculaire à long terme encore à préciser (Ducros 2021) : O. Acétaminophène : O. AINS : coxibs et "
      "diclofénac à forte dose augmentent les événements vasculaires majeurs d'environ un tiers, le naproxène à forte dose sans hausse "
      "significative (CNT 2013) : X (diclofénac −3, naproxène −1). Bêta-bloquants : à privilégier en présence d'angine (INESSS) : OO. "
      "Candésartan, IECA, vérapamil : O. Tricycliques : à ne pas privilégier en présence de maladie cardiovasculaire significative "
      "(INESSS); amitriptyline contre-indiquée en phase de récupération d'un infarctus (monographie) : X (amitriptyline −3). Anticorps "
      "monoclonaux : prudence en présence de comorbidités cardiaques ou cérébrovasculaires (personnes exclues des essais; monographies) : "
      "X (−1). Venlafaxine : hypertension à maîtriser avant de l'amorcer : X.",
      ["inesss_outil", "inesss_rapport", "ducros2021", "cnt2013", "mono_imitrex", "mono_amitriptyline", "mono_vyepti", "mono_ajovy",
       "mono_emgality"]),
    L("raynaud", "phénomène de Raynaud",
      tous(MAB, "X n", propra="X i", metop="X i", nado="X i", **{t: "X b" for t in TRIP}),
      "Anticorps monoclonaux : à utiliser avec prudence en présence de la maladie de Raynaud (INESSS; AHS 2024; personnes exclues des "
      "essais) : X (−1). Bêta-bloquants : refroidissement des extrémités et aggravation possible du phénomène de Raynaud (monographies) : X "
      "(métoprolol, cardiosélectif : −1). Triptans : réactions vasospastiques périphériques signalées (monographies) : X (−1).",
      ["inesss_outil", "charles2024", "mono_propranolol", "mono_metoprolol", "mono_imitrex"]),
    L("asthme", "asthme (ou MPOC avec bronchospasme)",
      dict(propra="XX i", nado="XX i", metop="X i"),
      "INESSS : les bêta-bloquants ne devraient pas être favorisés en présence d'asthme; propranolol et nadolol, non sélectifs, sont "
      "contre-indiqués en cas d'asthme bronchique ou de bronchospasme (monographies) : XX; métoprolol, cardiosélectif : prudence (signaler "
      "l'asthme au clinicien; monographie) : X (−1). Asthme déclenché par l'AAS ou un AINS : tous les AINS sont contre-indiqués (le "
      "comparateur les écarte si on le précise).",
      ["inesss_outil", "inesss_rapport", "mono_propranolol", "mono_nadolol", "mono_metoprolol", "mono_ibuprofene"]),
    L("brady", "bradycardie, bloc auriculoventriculaire ou maladie du sinus",
      dict(propra="XX i", metop="XX i", nado="XX i", vera="XX i"),
      "INESSS : les bêta-bloquants ne devraient pas être favorisés en présence de bradycardie; la bradycardie sinusale et le bloc AV de plus "
      "du 1er degré figurent parmi leurs contre-indications (monographies) : XX. Vérapamil : contre-indiqué en cas de maladie du sinus ou de "
      "bloc AV du 2e ou du 3e degré sans stimulateur (monographie) : XX.",
      ["inesss_outil", "mono_propranolol", "mono_metoprolol", "mono_nadolol", "mono_verapamil"]),
    L("diabete", "diabète mal maîtrisé ou hypoglycémies fréquentes",
      dict(propra="X i", nado="X i", metop="X i"),
      "INESSS : les bêta-bloquants ne devraient pas être favorisés en présence de diabète mal maîtrisé; ils masquent les signes "
      "adrénergiques de l'hypoglycémie (tachycardie, tremblements) et peuvent la prolonger (monographies) : X (métoprolol, cardiosélectif : "
      "−1).",
      ["inesss_outil", "mono_propranolol", "mono_metoprolol"]),
    L("obesite", "obésité, ou prise de poids à éviter",
      dict(topi="OO k", ami="X j", nortri="X j", valpro="X k", flun="X l", pizo="X l", propra="X i", metop="X i", nado="X i"),
      "INESSS : le topiramate pourrait être favorisé en présence d'obésité (perte de poids fréquente; monographie) : OO. Gain de poids : "
      "amitriptyline, valproate, flunarizine et pizotifène (stimulation de l'appétit) (monographies) : X; nortriptyline et bêta-bloquants, "
      "gain plus modeste : X (−1).",
      ["inesss_outil", "mono_topamax", "mono_amitriptyline", "mono_epival", "mono_flunarizine", "mono_sandomigran"]),
])

groupe("SANTÉ MENTALE, SOMMEIL ET NEUROLOGIE", [
    L("depression", "trouble dépressif",
      dict(venla="OO j", ami="OO j", nortri="OO j", propra="X i", metop="X i", nado="X i", topi="X k", leve="X k", flun="XX l",
           mema="X l"),
      "INESSS : les tricycliques et la venlafaxine pourraient être favorisés en présence de trouble dépressif : OO (venlafaxine +3 au "
      "comparateur : 1re intention en dépression, avec une indication canadienne; les doses de la migraine, p. ex. amitriptyline 10 à 50 mg, "
      "sont inférieures aux doses antidépressives). Bêta-bloquants : à utiliser avec prudence (dépression signalée parmi les effets "
      "indésirables) : X (−1). Topiramate et lévétiracétam : à ne pas favoriser (humeur, idées suicidaires; monographies) : X. "
      "Flunarizine : contre-indiquée en cas d'antécédent de dépression (monographie) : XX. Mémantine : à ne pas favoriser en présence de "
      "trouble dépressif ou de maladie psychiatrique (INESSS) : X (−1). Voir aussi l'outil des antidépresseurs.",
      ["inesss_outil", "inesss_rapport", "medrea2024", "mono_effexor", "mono_topamax", "mono_levetiracetam", "mono_flunarizine"]),
    L("anxiete", "trouble anxieux",
      dict(venla="OO j", ami="O j", nortri="O j"),
      "INESSS : la venlafaxine et les tricycliques pourraient être favorisés en présence d'anxiété. La venlafaxine est indiquée au Canada "
      "dans le TAG, l'anxiété sociale et le trouble panique, en 1re intention (Katzman 2014) : OO (+3 au comparateur). Tricycliques : O. "
      "Voir aussi l'outil des troubles anxieux.",
      ["inesss_outil", "katzman2014", "mono_effexor"]),
    L("bipolaire", "trouble bipolaire",
      dict(ami="X j", nortri="X j", venla="X j", valpro="OO k"),
      "INESSS : les tricycliques et la venlafaxine ne devraient pas être privilégiés en présence de trouble bipolaire (virage hypomaniaque; "
      "monographies) : X (−3). Valproate : indiqué au Canada pour les épisodes maniaques (monographie) et option de 1re ligne « au besoin » "
      "en migraine épisodique : OO, sauf chez la femme pouvant devenir enceinte (ligne dédiée).",
      ["inesss_outil", "mono_amitriptyline", "mono_effexor", "mono_epival"]),
    L("insomnie", "insomnie",
      dict(ami="OO j", nortri="O j", melat="OO m", venla="X j"),
      "INESSS : les tricycliques pourraient être favorisés en présence d'insomnie; le comité consultatif cite l'amitriptyline au coucher "
      "comme exemple d'un traitement qui règle aussi un 2e problème : OO; nortriptyline, moins sédative : O. Mélatonine (3 mg au coucher, "
      "« pourrait être considérée » en prophylaxie) : OO. Venlafaxine : insomnie fréquente (monographie) : X (−1).",
      ["inesss_outil", "inesss_rapport", "mono_effexor"]),
    L("douleur", "douleur neuropathique ou fibromyalgie associée",
      dict(ami="OO j", nortri="OO j", venla="O j"),
      "INESSS : les tricycliques pourraient être favorisés en présence de douleur neuropathique : OO. Venlafaxine : IRSN recommandé dans la "
      "douleur neuropathique (NeuPSIG 2025) : O. Voir aussi l'outil de la douleur.",
      ["inesss_outil", "neupsig2025"]),
    L("epilepsie", "épilepsie",
      dict(topi="OO k", valpro="OO k", leve="OO k", ami="X j", nortri="X j", mema="X l"),
      "INESSS : le topiramate pourrait être favorisé en présence d'épilepsie; topiramate, valproate et lévétiracétam sont indiqués au Canada "
      "dans l'épilepsie : OO (+3 au comparateur pour le topiramate, indiqué aussi au Canada pour la prophylaxie de la migraine). "
      "Tricycliques : abaissent le seuil convulsif (monographies) : X (−1). Mémantine : personnes prédisposées à l'épilepsie exclues des "
      "études (monographie) : X (−1).",
      ["inesss_outil", "mono_topamax", "mono_epival", "mono_levetiracetam", "mono_amitriptyline", "mono_memantine"]),
    L("cognition", "trouble cognitif, ou travail exigeant sur le plan cognitif",
      dict(topi="X k", leve="X k", ami="X j", nortri="X j"),
      "INESSS : le topiramate et le lévétiracétam ne devraient pas être favorisés en présence de conditions cognitives (topiramate : "
      "ralentissement psychomoteur, troubles du langage et de la mémoire; monographie; IHS 2024) : X (lévétiracétam −1). Tricycliques : "
      "effets anticholinergiques et sédation : X (−1).",
      ["inesss_outil", "puledda2024b", "mono_topamax", "mono_levetiracetam"]),
    L("parkinson", "maladie de Parkinson ou symptômes extrapyramidaux",
      dict(flun="XX l", metoc="XX g", domp="O g"),
      "Flunarizine : contre-indiquée en présence de symptômes de la maladie de Parkinson (monographie; INESSS) : XX. Métoclopramide : "
      "antagoniste dopaminergique qui traverse la barrière hématoencéphalique; symptômes extrapyramidaux et aggravation du parkinsonisme "
      "(monographie) : XX (risque grave). Dompéridone : passe peu dans le cerveau, antiémétique de choix dans cette situation, en tenant "
      "compte du QT : O.",
      ["inesss_outil", "mono_flunarizine", "mono_metoclopramide", "mono_domperidone"]),
])

groupe("AUTRES COMORBIDITÉS", [
    L("constipation", "constipation chronique ou importante",
      tous(MAB, "X n", ato="X n", ubro="X f", rime="X f", ami="X j", nortri="X j", vera="X i", mg="O m"),
      "INESSS : des cas graves de constipation ont été rapportés avec l'érénumab (hospitalisations; monographie) : X (−3); anticorps "
      "monoclonaux : prudence en cas d'antécédent de constipation : X (−1); atogépant : constipation fréquente, prudence en cas "
      "d'antécédent de constipation grave : X; gépants de crise : constipation accrue si deux gépants sont associés : X (−1). Amitriptyline "
      "(anticholinergique) et vérapamil : constipation fréquente (monographies) : X; nortriptyline : X (−1). Magnésium : effet laxatif "
      "(INESSS) : O.",
      ["inesss_outil", "inesss_rapport", "mono_aimovig", "mono_qulipta", "mono_amitriptyline", "mono_verapamil"]),
    L("glaucome", "glaucome à angle fermé ou rétention urinaire",
      dict(ami="X j", nortri="X j", topi="X k", pizo="X l"),
      "Tricycliques : à ne pas privilégier en présence de rétention urinaire (INESSS); effets anticholinergiques, crise de glaucome à angle "
      "fermé (monographies) : X. Topiramate : myopie aiguë avec glaucome secondaire à angle fermé (monographie) : X. Pizotifène : effets "
      "anticholinergiques, prudence (monographie) : X (−1).",
      ["inesss_outil", "mono_amitriptyline", "mono_aventyl", "mono_topamax", "mono_sandomigran"]),
    L("lithiase", "antécédent de lithiase urinaire (calculs rénaux)",
      dict(topi="X k"),
      "Topiramate : inhibiteur de l'anhydrase carbonique, il augmente le risque de calculs rénaux; boire abondamment; à éviter en présence "
      "d'antécédents (monographie) : X.",
      ["mono_topamax"]),
    L("rein", "insuffisance rénale (DFGe < 30 ml/min)",
      dict(ibu="XX a", napro="XX a", diclo="XX a", sumanap="XX", nara="X e", ubro="X f", rime="X f", ato="X n", cande="X i",
           lisino="X i", nado="X i", topi="X k", leve="X k", mema="X l", mg="X m", metoc="X g", domp="X g"),
      "AINS : contre-indiqués si la ClCr est inférieure à 30 ml/min (monographies) : XX, y compris l'association naproxène-sumatriptan. "
      "Naratriptan : contre-indiqué si la ClCr est inférieure à 15 ml/min, dose réduite au-dessus (monographie) : X (−3). Ubrogépant (50 mg "
      "si ClCr de 15 à 29; à éviter en insuffisance terminale), rimégépant (à éviter en insuffisance terminale) et atogépant (dose réduite) : "
      "X (−1). Candésartan et IECA (dose de départ plus faible, potassium et créatinine), nadolol (intervalle allongé), topiramate "
      "(demi-dose), lévétiracétam et mémantine (dose selon la ClCr), métoclopramide et dompéridone (dose réduite) : X (−1) "
      "(monographies). Magnésium : éliminé par le rein, risque d'hypermagnésémie; consulter avant d'en prendre en présence de problèmes "
      "rénaux graves (énoncé de risque de Santé Canada) : X (−3).",
      ["mono_ibuprofene", "mono_anaprox", "mono_suvexx", "mono_naratriptan", "mono_ubrelvy", "mono_nurtec", "mono_qulipta",
       "mono_candesartan", "mono_zestril", "mono_nadolol", "mono_topamax", "mono_levetiracetam", "mono_memantine",
       "mono_metoclopramide", "mono_domperidone", "sc_magnesium"]),
    L("foie", "insuffisance hépatique grave (Child-Pugh C)",
      dict(valpro="XX k", suma="XX b", ele="XX d", nara="XX e", frova="XX e", sumanap="XX", riza="X c", zolmi="X b", almo="X b",
           rime="X f", ubro="X f", ato="X n", ibu="XX a", napro="XX a", diclo="XX a", acet="X h", domp="XX g", metoc="X g",
           ami="XX j", nortri="X j", venla="X j", topi="X k", flun="X l", propra="X i"),
      "Contre-indiqués en insuffisance hépatique grave (monographies) : valproate (maladie hépatique), sumatriptan (et l'association "
      "naproxène-sumatriptan), élétriptan, naratriptan, frovatriptan, AINS, dompéridone (insuffisance modérée ou grave) et amitriptyline : "
      "XX. Rizatriptan, zolmitriptan et almotriptan : dose réduite ou prudence : X (−1). Rimégépant et atogépant : à éviter en insuffisance "
      "grave : X (−3); ubrogépant : 50 mg : X (−1). Acétaminophène, métoclopramide, nortriptyline, venlafaxine (dose réduite d'environ "
      "50 %), topiramate, flunarizine et propranolol (métabolisme hépatique) : X (−1).",
      ["mono_epival", "mono_imitrex", "mono_relpax", "mono_naratriptan", "mono_frovatriptan", "mono_maxalt", "mono_zomig",
       "mono_almotriptan", "mono_nurtec", "mono_ubrelvy", "mono_qulipta", "mono_ibuprofene", "mono_anaprox", "mono_tylenol",
       "mono_domperidone", "mono_metoclopramide", "mono_amitriptyline", "mono_effexor"]),
    L("digestif", "antécédent d'ulcère ou de saignement digestif, ou anticoagulant",
      dict(ibu="X a", napro="X a", diclo="X a", sumanap="X", acet="O h"),
      "AINS : contre-indiqués en présence d'ulcère ou de saignement digestif actif; un antécédent ou un anticoagulant augmente le risque de "
      "saignement (monographies; CNT 2013; Lanza 2009) : X, y compris l'association naproxène-sumatriptan. En usage ponctuel pour les "
      "crises, le risque est moindre qu'en usage continu : préférer un triptan seul ou, au besoin, ajouter un IPP. Acétaminophène : O. Le "
      "comparateur précise la situation (ulcère actif, warfarine, anticoagulant oral direct, antiplaquettaire); la coenzyme Q10 pourrait "
      "réduire l'effet de la warfarine.",
      ["mono_ibuprofene", "mono_anaprox", "cnt2013", "lanza2009", "mono_tylenol"]),
    L("qt", "QT long ou médicament qui allonge le QT",
      dict(domp="XX g", ami="X j", nortri="X j", venla="X j"),
      "Dompéridone : allongement du QT et arythmies ventriculaires; contre-indiquée en cas d'allongement du QTc, avec un autre médicament "
      "qui l'allonge ou avec un inhibiteur puissant du CYP3A4 (monographie; INESSS) : XX. Tricycliques : allongement du QT "
      "(monographies) : X. Venlafaxine : allongement du QT signalé (monographie) : X (−1).",
      ["inesss_outil", "mono_domperidone", "mono_amitriptyline", "mono_aventyl", "mono_effexor"]),
])

groupe("INTERACTIONS MÉDICAMENTEUSES", [
    L("cyp3a4", "prend un inhibiteur puissant du CYP3A4 (clarithromycine, itraconazole, kétoconazole, ritonavir)",
      dict(ele="XX d", ubro="XX f", rime="X f", ato="X n", domp="XX g", almo="X b", vera="X i"),
      "Élétriptan : ne pas l'utiliser dans les 72 heures suivant un inhibiteur puissant du CYP3A4 (monographie) : XX. Ubrogépant : "
      "contre-indiqué avec un inhibiteur puissant du CYP3A4 (monographie) : XX. Rimégépant : à éviter (monographie) : X (−3). Atogépant : "
      "dose réduite (monographie) : X (−1). Dompéridone : contre-indiquée avec un inhibiteur puissant du CYP3A4 (QT; monographie) : XX. "
      "Almotriptan : exposition accrue avec le kétoconazole, dose plus faible (monographie) : X (−1). Vérapamil : métabolisé par le CYP3A4 "
      "et lui-même inhibiteur modéré (INESSS) : X (−1).",
      ["inesss_outil", "mono_relpax", "mono_ubrelvy", "mono_nurtec", "mono_qulipta", "mono_domperidone", "mono_almotriptan"]),
    L("imao", "prend un IMAO (phénelzine, tranylcypromine, moclobémide)",
      dict(suma="XX b", riza="XX c", zolmi="XX b", sumanap="XX", almo="X b", ami="XX j", nortri="XX j", venla="XX j"),
      "Sumatriptan, rizatriptan et zolmitriptan, métabolisés par la MAO-A, sont contre-indiqués avec un IMAO et dans les 2 semaines "
      "suivant son arrêt (monographies) : XX. Almotriptan : en partie métabolisé par la MAO-A, prudence (monographie) : X (−1). "
      "Élétriptan, naratriptan et frovatriptan ne dépendent pas de la MAO-A : cases vides. Tricycliques et venlafaxine : contre-indiqués "
      "avec un IMAO (syndrome sérotoninergique; monographies) : XX.",
      ["mono_imitrex", "mono_maxalt", "mono_zomig", "mono_almotriptan", "mono_amitriptyline", "mono_effexor"]),
])

# Renvoi affiché à la fin du libellé d'une ligne.
RENVOI_LIBELLE = {"ramq": "p", "echec2": "n"}

# Molécules d'une ligne : celles de chaque tableau.
LIGNES = [l for g in GROUPES for l in g["lignes"]]
assert len({l["id"] for l in LIGNES}) == len(LIGNES)

# Précisions des monographies canadiennes de 2026, propres à l'outil /migraine/choix/ (absentes du tableau et du PDF).
FICHES_OUTIL = {
    "valpro": {"ci": "; homme en âge de procréer : informer du risque possible de troubles neurodéveloppementaux chez l'enfant à naître, contraception efficace du couple et aucun don de sperme pendant le traitement et 3 mois après l'arrêt (monographie d'Epival, mise en garde de juin 2024)"},
    "rime": {"surveillance": " mais parfois graves (anaphylaxie), jusqu'à plusieurs jours après la prise : cesser (monographie, avril 2026)"},
    "ato": {"surveillance": "; réactions d'hypersensibilité, parfois plusieurs jours après la prise : cesser (monographie, avril 2026)"},
    "epti": {"surveillance": "; constipation à complications graves signalée, surtout avec un antécédent de constipation (monographie, octobre 2026)"},
    "frema": {"indications": "; aussi migraine épisodique de 6 à 17 ans, à partir de 45 kg (monographie, janvier 2026)"},
}
