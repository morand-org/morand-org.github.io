# -*- coding: utf-8 -*-
"""Références du tableau de l'insomnie (style Vancouver abrégé). Clé -> (clé de tri alphabétique, citation).
Les références communes viennent du tableau des antidépresseurs (outils/antidepresseurs/refs.py); seules celles qui sont
citées (lignes, fiches, guide) sont listées."""
import importlib.util
import os

_ici = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("refs_ad", os.path.join(_ici, "..", "antidepresseurs", "refs.py"))
_ad = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ad)

M = "Monographie de produit canadienne"
ORIGINE = "teboul2017"
TABLEAU_2017 = _ad.TABLEAU_2017
LIENS = {ORIGINE: TABLEAU_2017}
I = "INESSS. Extrait d'avis au ministre"

NOUVELLES = {
    ORIGINE: ("Teboul", "Teboul E. Individualiser le traitement par antidépresseur [tableau]. Mai 2017 (tableau dont ce tableau reprend la "
                        "méthode, la présentation et la légende)"),
    # ------------------------------------------------ lignes directrices et synthèses
    "riemann2023": ("Riemann", "Riemann D, Espie CA, Altena E, et al. The European Insomnia Guideline: an update on the diagnosis and treatment "
                               "of insomnia 2023. J Sleep Res 2023;32(6):e14035"),
    "sateia2017": ("Sateia", "Sateia MJ, Buysse DJ, Krystal AD, Neubauer DN, Heald JL. Clinical practice guideline for the pharmacologic "
                             "treatment of chronic insomnia in adults: an American Academy of Sleep Medicine clinical practice guideline. "
                             "J Clin Sleep Med 2017;13(2):307-349"),
    "morin2024": ("Morin", "Morin CM, Khullar A, Robillard R, et al. Delphi consensus recommendations for the management of chronic insomnia "
                           "in Canada. Sleep Med 2024;124:598-605"),
    "dangvu2024": ("Dang-Vu", "Dang-Vu T. L'insomnie : qui traiter, pourquoi et comment ? Le Médecin du Québec 2024;59(9):29-33"),
    "rushgq2026": ("RUSHGQ", "Réseau universitaire intégré de santé et services sociaux (RUSHGQ). Annexe 7 — Fiche hypnosédatifs. 26 janvier "
                             "2026 (cité d'après la fiche du CIUSSS du Nord-de-l'Île-de-Montréal, février 2026)"),
    "ciusssnim2026": ("CIUSSS du Nord", "CIUSSS du Nord-de-l'Île-de-Montréal, GMF-U. Info insomnie MD : prise en charge de l'insomnie "
                                        "chez l'adulte. Février 2026"),
    "pottie2018": ("Pottie", "Pottie K, Thompson W, Davies S, et al. Deprescribing benzodiazepine receptor agonists: evidence-based clinical "
                             "practice guideline. Can Fam Physician 2018;64(5):339-351"),
    "auger2015": ("Auger", "Auger RR, Burgess HJ, Emens JS, et al. Clinical practice guideline for the treatment of intrinsic circadian "
                           "rhythm sleep-wake disorders. J Clin Sleep Med 2015;11(10):1199-1236"),
    "winkelman2025": ("Winkelman", "Winkelman JW, Berkowski JA, DelRosso LM, et al. Treatment of restless legs syndrome and periodic limb "
                                   "movement disorder: an American Academy of Sleep Medicine clinical practice guideline. J Clin Sleep Med "
                                   "2025;21(1):137-152"),
    # ------------------------------------------------ méta-analyses et essais
    "decrescenzo2022": ("De Crescenzo", "De Crescenzo F, D'Alò GL, Ostinelli EG, et al. Comparative effects of pharmacological interventions "
                                        "for the acute and long-term management of insomnia disorder in adults: a systematic review and "
                                        "network meta-analysis. Lancet 2022;400(10347):170-184"),
    "everitt2018": ("Everitt", "Everitt H, Baldwin DS, Stuart B, et al. Antidepressants for insomnia in adults. Cochrane Database Syst Rev "
                               "2018;5:CD010753"),
    "karppa2020": ("Kärppä", "Kärppä M, Yardley J, Pinner K, et al. Long-term efficacy and tolerability of lemborexant compared with placebo "
                             "in adults with insomnia disorder: results from the phase 3 randomized clinical trial SUNRISE 2. Sleep "
                             "2020;43(9):zsaa123"),
    "kunz2023": ("Kunz", "Kunz D, Dauvilliers Y, Benes H, et al. Long-term safety and tolerability of daridorexant in patients with insomnia "
                         "disorder. CNS Drugs 2023;37(1):93-106"),
    "mccleery2020": ("McCleery", "McCleery J, Sharpley AL. Pharmacotherapies for sleep disturbances in dementia. Cochrane Database Syst Rev "
                                 "2020;11:CD009178"),
    "kushida2025": ("Kushida", "Kushida CA, Zammit GK, Cheng JY, Kumar D, Moline M. Effect of lemborexant on sleep architecture in "
                               "participants with insomnia disorder and mild obstructive sleep apnea. Sleep Med 2025;127:170-177"),
    "boof2021": ("Boof", "Boof ML, Dingemanse J, Lederer K, Fietze I, Ufer M. Effect of the new dual orexin receptor antagonist daridorexant "
                         "on nighttime respiratory function and sleep in patients with mild and moderate obstructive sleep apnea. Sleep "
                         "2021;44(6):zsaa275"),
    "gomes2017": ("Gomes", "Gomes T, Juurlink DN, Antoniou T, et al. Gabapentin, opioids, and the risk of opioid-related death: a "
                           "population-based nested case-control study. PLoS Med 2017;14(10):e1002396"),
    "evoy2017": ("Evoy", "Evoy KE, Morrison MD, Saklad SR. Abuse and misuse of pregabalin and gabapentin. Drugs 2017;77(4):403-426"),
    # ------------------------------------------------ INESSS (couverture RAMQ)
    "inesss_dayvigo": ("INESSS Dayvigo", f"{I} — Dayvigo (lemborexant), insomnie : refus d'inscription. 4 juin 2025 (décision du ministre : "
                                         "surseoir, 2 juillet 2025)"),
    "inesss_quviviq": ("INESSS Quviviq", f"{I} — Quviviq (daridorexant), insomnie : refus d'inscription. 4 juin 2025 (décision du ministre : "
                                         "surseoir, 2 juillet 2025)"),
    # ------------------------------------------------ monographies canadiennes
    "mono_dayvigo": ("Monographie Dayvigo", f"{M} — Dayvigo (lemborexant). Eisai Limited; autorisation du 30 janvier 2025"),
    "mono_quviviq": ("Monographie Quviviq", f"{M} — Quviviq (daridorexant). Idorsia Pharmaceuticals Ltd; révision du 8 novembre 2024"),
    "mono_silenor": ("Monographie Silenor", f"{M} — Silenor (doxépine, comprimés). Knight Therapeutics Inc.; révision du 22 janvier 2026"),
    "mono_imovane": ("Monographie Imovane", f"{M} — Imovane (zopiclone). sanofi-aventis Canada Inc.; autorisation du 24 décembre 2025"),
    "mono_lunesta": ("Monographie Lunesta", f"{M} — Lunesta (eszopiclone). Knight Therapeutics Inc.; révision du 20 janvier 2026"),
    "mono_sublinox": ("Monographie Sublinox", f"{M} — Sublinox (zolpidem, comprimés sublinguaux). Bausch Health, Canada Inc.; révision du "
                                              "17 mars 2022"),
    "mono_restoril": ("Monographie Restoril", f"{M} — Restoril (témazépam). AA Pharma Inc.; révision du 16 novembre 2021"),
    "mono_ativan": ("Monographie Ativan", f"{M} — Ativan (lorazépam). Pfizer Canada SRI; révision du 28 décembre 2022"),
    "mono_oxazepam": ("Monographie Riva-Oxazepam", f"{M} — Riva-Oxazepam (oxazépam). Laboratoire Riva Inc.; révision du 14 décembre 2022"),
    "mono_trazodone": ("Monographie Apo-Trazodone", f"{M} — Apo-Trazodone (trazodone). Apotex Inc.; révision du 21 novembre 2017"),
    "mono_neurontin": ("Monographie Neurontin", f"{M} — Neurontin (gabapentine). BGP Pharma ULC (Viatris); 22 mai 2025"),
}

TOUTES = {**_ad.REFS, **NOUVELLES}

# Références citées par le guide seulement (méthode, principes de prescription).
GUIDE = ["morin2024", "riemann2023", "sateia2017", "pottie2018", "beers2023", "decrescenzo2022"]


def citees():
    """Clés citées par les lignes, les fiches et le guide (dans cet ordre de découverte, sans doublon)."""
    import data
    import fiches
    vues = [ORIGINE]
    for g in data.GROUPES:
        for l in g["lignes"]:
            vues += l["refs"]
    for f in fiches.FICHES.values():
        vues += f["refs"]
    vues += GUIDE
    out = []
    for k in vues:
        if k not in TOUTES:
            raise KeyError(f"référence inconnue : {k}")
        if k not in out:
            out.append(k)
    return out


# data et fiches n'importent pas ce module : pas d'import circulaire.
REFS = {k: TOUTES[k] for k in citees()}


def tri(k):
    import unicodedata
    return unicodedata.normalize("NFD", REFS[k][0]).encode("ascii", "ignore").decode().lower()


def ordre_alpha(cles=None):
    """Ordre alphabétique, le tableau d'Eric Teboul (mai 2017) en premier."""
    cles = list(REFS) if cles is None else list(cles)
    return sorted(cles, key=lambda k: (k != ORIGINE, tri(k)))
