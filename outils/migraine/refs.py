# -*- coding: utf-8 -*-
"""Références du tableau migraine (style Vancouver abrégé). Clé -> (clé de tri alphabétique, citation).
Les références communes viennent du tableau des antidépresseurs (outils/antidepresseurs/refs.py). Les monographies sont celles que
cite le rapport de l'INESSS (septembre 2025), avec l'année de la version consultée par l'INESSS; seules les références citées (lignes,
fiches, guide) sont listées."""
import importlib.util
import os

_ici = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("refs_ad", os.path.join(_ici, "..", "antidepresseurs", "refs.py"))
_ad = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ad)

M = "Monographie de produit canadienne"
INESSS = "Institut national d'excellence en santé et en services sociaux (INESSS)"
ORIGINE = "teboul2017"
TABLEAU_2017 = _ad.TABLEAU_2017
LIEN_OUTIL = ("https://www.inesss.qc.ca/fileadmin/doc/INESSS/Rapports/Medicaments/Outil_migraine_adulte_INESSS_vfinale.pdf")
LIENS = {ORIGINE: TABLEAU_2017}

NOUVELLES = {
    ORIGINE: ("Teboul", "Teboul E. Individualiser le traitement par antidépresseur [tableau]. Mai 2017 (tableau dont ce tableau reprend la "
                        "méthode, la présentation et la légende)"),
    # ------------------------------------------------------------ INESSS
    "inesss_outil": ("INESSS 2025 outil", f"{INESSS}. Traitement de la migraine chez l'adulte [outil clinique]. Québec, Qc : INESSS; "
                                          "septembre 2025 (révisé le 29 janvier 2026)"),
    "inesss_rapport": ("INESSS 2025 rapport", f"{INESSS}. Traitement de la migraine chez l'adulte. Rapport en soutien au guide d'usage "
                                              "optimal. Québec, Qc : INESSS; septembre 2025"),
    "inesss_avis2025": ("INESSS 2025 migraine", f"{INESSS}. Migraine [Ajovy, Emgality, Qulipta et Vyepti] : révision des indications de "
                                                "paiement. Avis au ministre. Québec, Qc : INESSS; août 2025"),
    "inesss_qulipta2025": ("INESSS 2025 Qulipta", f"{INESSS}. Qulipta — migraine chronique. Avis au ministre. Québec, Qc : INESSS; "
                                                  "juillet 2025"),
    "inesss_ubrelvy2026": ("INESSS 2026 Ubrelvy", f"{INESSS}. Ubrelvy (ubrogépant), crises de migraine : refus d'inscription. Avis à la "
                                                  "ministre, 15 décembre 2026 (décision de la ministre : sursis, 17 décembre 2026)"),
    # ------------------------------------------------------------ lignes directrices
    "medrea2024": ("Medrea", "Medrea I, Cooper P, Langman M, et al. Updated Canadian Headache Society migraine prevention guideline with "
                             "systematic review and meta-analysis. Can J Neurol Sci 2024 [publication en ligne]:1-23"),
    "puledda2024a": ("Puledda", "Puledda F, Sacco S, Diener HC, et al. International Headache Society global practice recommendations for "
                                "the acute pharmacological treatment of migraine. Cephalalgia 2024;44(8):3331024241252666"),
    "puledda2024b": ("Puledda", "Puledda F, Sacco S, Diener HC, et al. International Headache Society global practice recommendations for "
                                "preventive pharmacological treatment of migraine. Cephalalgia 2024;44(9):3331024241269735"),
    "sign2023": ("Scottish", "Scottish Intercollegiate Guidelines Network (SIGN). Pharmacological management of migraine (SIGN 155, mise à "
                             "jour 2023). Édimbourg : Healthcare Improvement Scotland; 2023"),
    "ducros2021": ("Ducros", "Ducros A, de Gaalon S, Roos C, et al. Revised guidelines of the French Headache Society for the diagnosis and "
                             "management of migraine in adults. Part 2: Pharmacological treatment. Rev Neurol (Paris) "
                             "2021;177(7):734-752"),
    "ailani2021": ("Ailani", "Ailani J, Burch RC, Robbins MS; Board of Directors of the American Headache Society. The American Headache "
                             "Society consensus statement: update on integrating new migraine treatments into clinical practice. Headache "
                             "2021;61(7):1021-1039"),
    "charles2024": ("Charles", "Charles AC, Digre KB, Goadsby PJ, Robbins MS, Hershey A. Calcitonin gene-related peptide-targeting "
                               "therapies are a first-line option for the prevention of migraine: an American Headache Society position "
                               "statement update. Headache 2024;64(4):333-341"),
    "eigenbrodt2021": ("Eigenbrodt", "Eigenbrodt AK, Ashina H, Khan S, et al. Diagnosis and management of migraine in ten steps. Nat Rev "
                                     "Neurol 2021;17(8):501-514"),
    "sacco2022b": ("Sacco", "Sacco S, Lampl C, Amin FM, et al. European Headache Federation (EHF) consensus on the definition of effective "
                            "treatment of a migraine attack and of triptan failure. J Headache Pain 2022;23(1):133"),
    "tzankova2023a": ("Tzankova", "Tzankova V, Becker WJ, Chan TLH. Diagnosis and acute management of migraine. CMAJ "
                                  "2023;195(4):E153-E158"),
    "tzankova2023b": ("Tzankova", "Tzankova V, Becker WJ, Chan TLH. Prévention pharmacologique de la migraine. CMAJ "
                                  "2023;195(15):E559-E565"),
    "qaseem2025a": ("Qaseem", "Qaseem A, Cooney TG, Etxeandia-Ikobaltzeta I, et al. Prevention of episodic migraine headache using "
                              "pharmacologic treatments in outpatient settings: a clinical guideline from the American College of "
                              "Physicians. Ann Intern Med 2025"),
    "qaseem2025b": ("Qaseem", "Qaseem A, Tice JA, Etxeandia-Ikobaltzeta I, et al. Pharmacologic treatments of acute episodic migraine "
                              "headache in outpatient settings: a clinical guideline from the American College of Physicians. Ann Intern "
                              "Med 2025"),
    "inspq2024": ("Institut national de sante publique", "Institut national de santé publique du Québec (INSPQ). Protocole de "
                                                         "contraception du Québec. Québec, Qc : INSPQ; 2024"),
    "sc_magnesium": ("Sante Canada", "Santé Canada. Base de données d'ingrédients de produits de santé naturels — magnésium (énoncés de "
                                     "risque : problèmes rénaux graves, bloc cardiaque). Direction des produits de santé naturels et sans "
                                     "ordonnance"),
    # ------------------------------------------------------------ essais et méta-analyses
    "derry2013": ("Derry", "Derry S, Moore RA. Paracetamol (acetaminophen) with or without an antiemetic for acute migraine headaches in "
                           "adults. Cochrane Database Syst Rev 2013;(4):CD008040"),
    "brandes2007": ("Brandes", "Brandes JL, Kudrow D, Stark SR, et al. Sumatriptan-naproxen for acute treatment of migraine: a randomized "
                               "trial. JAMA 2007;297(13):1443-1454"),
    "dodick2023": ("Dodick", "Dodick DW, Goadsby PJ, Schwedt TJ, et al. Ubrogepant for the treatment of migraine attacks during the "
                             "prodrome: a phase 3, multicentre, randomised, double-blind, placebo-controlled, crossover trial in the USA. "
                             "Lancet 2023;402(10419):2307-2316"),
    "silberstein2004": ("Silberstein", "Silberstein SD, Elkind AH, Schreiber C, Keywood C. A randomized trial of frovatriptan for the "
                                       "intermittent prevention of menstrual migraine. Neurology 2004;63(2):261-269"),
    "mannix2007": ("Mannix", "Mannix LK, Savani N, Landy S, et al. Efficacy and tolerability of naratriptan for short-term prevention of "
                             "menstrually related migraine: data from two randomized, double-blind, placebo-controlled studies. Headache "
                             "2007;47(7):1037-1049"),
    "tuchman2008": ("Tuchman", "Tuchman MM, Hee A, Emeribe U, Silberstein S. Oral zolmitriptan in the short-term prevention of menstrual "
                               "migraine: a randomized, placebo-controlled study. CNS Drugs 2008;22(10):877-886"),
    "sances1990": ("Sances", "Sances G, Martignoni E, Fioroni L, et al. Naproxen sodium in menstrual migraine prophylaxis: a double-blind "
                             "placebo controlled study. Headache 1990;30(11):705-709"),
    "gaul2015": ("Gaul", "Gaul C, Diener HC, Danesch U; Migravent Study Group. Improvement of migraine symptoms with a proprietary "
                         "supplement containing riboflavin, magnesium and Q10: a randomized, placebo-controlled, double-blind, multicenter "
                         "trial. J Headache Pain 2015;16:516"),
    "cnt2013": ("Coxib", "Coxib and traditional NSAID Trialists' (CNT) Collaboration. Vascular and upper gastrointestinal effects of "
                         "non-steroidal anti-inflammatory drugs: meta-analyses of individual participant data from randomised trials. Lancet "
                         "2013;382(9894):769-779"),
    "lanza2009": ("Lanza", "Lanza FL, Chan FK, Quigley EM; Practice Parameters Committee of the American College of Gastroenterology. "
                           "Guidelines for prevention of NSAID-related ulcer complications. Am J Gastroenterol 2009;104(3):728-738"),
    # ------------------------------------------------------------ monographies (versions citées par l'INESSS, 2025)
    "mono_ibuprofene": ("Monographie Apo-Ibuprofen", f"{M} — Apo-Ibuprofen (ibuprofène). Apotex Inc.; 2022"),
    "mono_anaprox": ("Monographie Anaprox", f"{M} — Anaprox (naproxène sodique). Atnahs Pharma UK Limited; 2022"),
    "mono_voltaren": ("Monographie Voltaren Rapide", f"{M} — Voltaren Rapide (diclofénac potassique, comprimés de 50 mg). Novartis Pharma "
                                                     "Canada inc.; 2023"),
    "mono_cambia": ("Monographie Cambia", f"{M} — Cambia (diclofénac potassique en poudre pour solution orale, 50 mg). Aralez "
                                          "Pharmaceuticals Canada Inc.; 2021"),
    "mono_suvexx": ("Monographie Suvexx", f"{M} — Suvexx (sumatriptan et naproxène sodique). Aralez Pharmaceuticals Canada Inc.; 2021"),
    "mono_tylenol": ("Monographie Tylenol", f"{M} — Tylenol (acétaminophène). McNeil Consumer Healthcare, division de Johnson & Johnson "
                                            "Inc.; 3 juillet 2024"),
    "mono_imitrex": ("Monographie Imitrex", f"{M} — Imitrex (sumatriptan). GlaxoSmithKline Inc.; 2022"),
    "mono_maxalt": ("Monographie Maxalt", f"{M} — Maxalt et Maxalt RPD (rizatriptan). Organon Canada Inc.; 2021"),
    "mono_zomig": ("Monographie Zomig", f"{M} — Zomig, Zomig Rapimelt et Zomig en vaporisateur nasal (zolmitriptan). Xediton "
                                        "Pharmaceuticals Inc.; 2023"),
    "mono_almotriptan": ("Monographie Mylan-Almotriptan", f"{M} — Mylan-Almotriptan (almotriptan). Mylan Pharmaceuticals ULC; 2016"),
    "mono_relpax": ("Monographie Relpax", f"{M} — Relpax (élétriptan). BGP Pharma ULC; 2023"),
    "mono_naratriptan": ("Monographie Apo-Naratriptan", f"{M} — Apo-Naratriptan (naratriptan). Apotex Inc.; 2020"),
    "mono_frovatriptan": ("Monographie Apo-Frovatriptan", f"{M} — Apo-Frovatriptan (frovatriptan). Apotex Inc.; 2023"),
    "mono_ubrelvy": ("Monographie Ubrelvy", f"{M} — Ubrelvy (ubrogépant). Corporation AbbVie; 2022"),
    "mono_nurtec": ("Monographie Nurtec ODT", f"{M} — Nurtec ODT (rimégépant). Pfizer Canada SRI; 2023"),
    "mono_metoclopramide": ("Monographie pms-Metoclopramide", f"{M} — pms-Metoclopramide (métoclopramide). Pharmascience inc.; 2022"),
    "mono_domperidone": ("Monographie Apo-Domperidone", f"{M} — Apo-Domperidone (dompéridone). Apotex Inc.; 2023"),
    "mono_candesartan": ("Monographie Apo-Candesartan", f"{M} — Apo-Candesartan (candésartan). Apotex Inc.; 2023"),
    "mono_propranolol": ("Monographie Teva-Propranolol", f"{M} — Teva-Propranolol (propranolol). Teva Canada Limitée; 2011"),
    "mono_metoprolol": ("Monographie Metoprolol-L", f"{M} — Metoprolol-L (métoprolol). Pro Doc Ltée; 2023"),
    "mono_nadolol": ("Monographie Apo-Nadolol", f"{M} — Apo-Nadolol (nadolol). Apotex Inc.; 2020"),
    "mono_zestril": ("Monographie Zestril", f"{M} — Zestril (lisinopril). Searchlight Pharma Inc.; 2023"),
    "mono_enalapril": ("Monographie Act Enalapril", f"{M} — Act Enalapril (énalapril). Teva Canada Limitée; 2022"),
    "mono_verapamil": ("Monographie Isoptin SR", f"{M} — Isoptin SR (vérapamil à libération prolongée). BGP Pharma ULC; révision du "
                                                 "7 décembre 2021"),
    "mono_amitriptyline": ("Monographie pms-Amitriptyline", f"{M} — pms-Amitriptyline (amitriptyline). Pharmascience Inc.; 5 janvier "
                                                            "2024"),
    "mono_aventyl": ("Monographie Aventyl", f"{M} — Aventyl (nortriptyline). AA Pharma Inc.; 21 juillet 2023"),
    "mono_effexor": _ad.REFS["mono_effexor"],
    "mono_topamax": ("Monographie Topamax", f"{M} — Topamax (topiramate). Janssen Inc.; 2023"),
    "mono_epival": ("Monographie Epival", f"{M} — Epival (divalproex sodique). BGP Pharma ULC; 2023"),
    "mono_levetiracetam": ("Monographie ACH-Levetiracetam", f"{M} — ACH-Levetiracetam (lévétiracétam). Accord Healthcare Inc.; 2023"),
    "mono_flunarizine": ("Monographie Flunarizine", f"{M} — Flunarizine (flunarizine). AA Pharma Inc.; 2022"),
    "mono_sandomigran": ("Monographie Sandomigran DS", f"{M} — Sandomigran DS (pizotifène). Laboratoires Paladin; 2023"),
    "mono_memantine": ("Monographie Act Memantine", f"{M} — Act Memantine (mémantine). Teva Canada Limitée; 2020"),
    "mono_vyepti": ("Monographie Vyepti", f"{M} — Vyepti (eptinézumab). Lundbeck Canada Inc.; 2023"),
    "mono_aimovig": ("Monographie Aimovig", f"{M} — Aimovig (érénumab). Novartis Pharma Canada inc.; 2022"),
    "mono_ajovy": ("Monographie Ajovy", f"{M} — Ajovy (frémanezumab). Teva Canada Limitée; 2022"),
    "mono_emgality": ("Monographie Emgality", f"{M} — Emgality (galcanézumab). Eli Lilly Canada Inc.; 2020"),
    "mono_qulipta": ("Monographie Qulipta", f"{M} — Qulipta (atogépant). Corporation AbbVie; 2024"),
    "mono_botox": ("Monographie Botox", f"{M} — Botox (onabotulinumtoxinA). Corporation AbbVie; 2024"),
}

TOUTES = {**_ad.REFS, **NOUVELLES}

# Références citées seulement dans les principes de prescription du guide et dans le plan suggéré.
GUIDE = ["tzankova2023a", "tzankova2023b", "qaseem2025a", "qaseem2025b", "ailani2021", "gaul2015"]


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
