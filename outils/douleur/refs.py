# -*- coding: utf-8 -*-
"""Références du tableau douleur (style Vancouver abrégé). Clé -> (clé de tri alphabétique, citation).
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
    # ------------------------------------------------------------ lignes directrices
    "qaseem2020": ("Qaseem", "Qaseem A, McLean RM, O'Gurek D, et al. Nonpharmacologic and pharmacologic management of acute pain from "
                   "non-low back, musculoskeletal injuries in adults: a clinical guideline from the American College of Physicians and "
                   "American Academy of Family Physicians. Ann Intern Med 2020;173(9):739-748"),
    "qaseem2017": ("Qaseem", "Qaseem A, Wilt TJ, McLean RM, Forciea MA. Noninvasive treatments for acute, subacute, and chronic low back "
                   "pain: a clinical practice guideline from the American College of Physicians. Ann Intern Med 2017;166(7):514-530"),
    "eular2017": ("Macfarlane", "Macfarlane GJ, Kronisch C, Dean LE, et al. EULAR revised recommendations for the management of "
                  "fibromyalgia. Ann Rheum Dis 2017;76(2):318-328"),
    "ean2019": ("Bendtsen", "Bendtsen L, Zakrzewska JM, Abbott J, et al. European Academy of Neurology guideline on trigeminal neuralgia. "
                "Eur J Neurol 2019;26(6):831-849"),
    "oarsi2019": ("Bannuru", "Bannuru RR, Osani MC, Vaysbrot EE, et al. OARSI guidelines for the non-surgical management of knee, hip, "
                  "and polyarticular osteoarthritis. Osteoarthritis Cartilage 2019;27(11):1578-1589"),
    "acr2019": ("Kolasinski", "Kolasinski SL, Neogi T, Hochberg MC, et al. 2019 American College of Rheumatology/Arthritis Foundation "
                "guideline for the management of osteoarthritis of the hand, hip, and knee. Arthritis Care Res (Hoboken) "
                "2020;72(2):149-162"),
    "cdc2022": ("Dowell", "Dowell D, Ragan KR, Jones CM, Baldwin GT, Chou R. CDC clinical practice guideline for prescribing opioids for "
                "pain — United States, 2022. MMWR Recomm Rep 2022;71(3):1-95"),
    "busse2017": ("Busse", "Busse JW, Craigie S, Juurlink DN, et al. Guideline for opioid therapy and chronic noncancer pain. CMAJ "
                  "2017;189(18):E659-E666"),
    "acr2026": ("American College", "American College of Rheumatology. 2026 update of the recommendations for the management of osteoarthritis "
                "of the knee, hip, and hand (sommaire approuvé le 8 septembre 2026). Outil seulement."),
    "opioides2025": ("Centre national", "Centre national de la douleur, Université McMaster. Lignes directrices canadiennes de 2025 visant "
                     "l'ordonnance des opioïdes (sommaire bilingue des recommandations). npc.healthsci.mcmaster.ca. Outil seulement."),
    "ada2024": ("Carrasco-Labra", "Carrasco-Labra A, Polk DE, Urquhart O, et al. Evidence-based clinical practice guideline for the "
                "pharmacologic management of acute dental pain in adolescents, adults, and older adults: a report from the American "
                "Dental Association Science and Research Institute, the University of Pittsburgh, and the University of Pennsylvania. "
                "J Am Dent Assoc 2024;155(2):102-117.e9"),
    "chou2016": ("Chou", "Chou R, Gordon DB, de Leon-Casasola OA, et al. Management of postoperative pain: a clinical practice guideline "
                 "from the American Pain Society, the American Society of Regional Anesthesia and Pain Medicine, and the American Society "
                 "of Anesthesiologists' Committee on Regional Anesthesia, Executive Committee, and Administrative Council. J Pain "
                 "2016;17(2):131-157"),
    "lanza2009": ("Lanza", "Lanza FL, Chan FK, Quigley EM; Practice Parameters Committee of the American College of Gastroenterology. "
                  "Guidelines for prevention of NSAID-related ulcer complications. Am J Gastroenterol 2009;104(3):728-738"),
    # ------------------------------------------------------------ essais et méta-analyses
    "enke2018": ("Enke", "Enke O, New HA, New CH, et al. Anticonvulsants in the treatment of low back pain and lumbar radicular pain: a "
                 "systematic review and meta-analysis. CMAJ 2018;190(26):E786-E793"),
    "verret2020": ("Verret", "Verret M, Lauzier F, Zarychanski R, et al. Perioperative use of gabapentinoids for the management of "
                   "postoperative acute pain: a systematic review and meta-analysis. Anesthesiology 2020;133(2):265-279"),
    "jones2023": ("Jones", "Jones CMP, Day RO, Koes BW, et al. Opioid analgesia for acute low back pain and neck pain (the OPAL trial): a "
                  "randomised placebo-controlled trial. Lancet 2023;402(10398):304-312"),
    "cnt2013": ("Coxib", "Coxib and traditional NSAID Trialists' (CNT) Collaboration. Vascular and upper gastrointestinal effects of "
                "non-steroidal anti-inflammatory drugs: meta-analyses of individual participant data from randomised trials. Lancet "
                "2013;382(9894):769-779"),
    "machado2015": ("Machado", "Machado GC, Maher CG, Ferreira PH, et al. Efficacy and safety of paracetamol for spinal pain and "
                    "osteoarthritis: systematic review and meta-analysis of randomised placebo controlled trials. BMJ 2015;350:h1225"),
    "williams2014": ("Williams", "Williams CM, Maher CG, Latimer J, et al. Efficacy of paracetamol for acute low-back pain: a double-blind, "
                     "randomised controlled trial. Lancet 2014;384(9954):1586-1596"),
    "mathieson2017": ("Mathieson", "Mathieson S, Maher CG, McLachlan AJ, et al. Trial of pregabalin for acute and chronic sciatica. "
                      "N Engl J Med 2017;376(12):1111-1120"),
    "cashin2021": ("Cashin", "Cashin AG, Folly T, Bagg MK, et al. Efficacy, acceptability, and safety of muscle relaxants for adults with "
                   "non-specific low back pain: systematic review and meta-analysis. BMJ 2021;374:n1446"),
    "rasmussen2016": ("Rasmussen-Barr", "Rasmussen-Barr E, Held U, Grooten WJ, et al. Non-steroidal anti-inflammatory drugs for sciatica. "
                      "Cochrane Database Syst Rev 2016;10:CD012382"),
    "tesfaye2022": ("Tesfaye", "Tesfaye S, Sloan G, Petrie J, et al. Comparison of amitriptyline supplemented with pregabalin, pregabalin "
                    "supplemented with amitriptyline, and duloxetine supplemented with pregabalin for the treatment of diabetic peripheral "
                    "neuropathic pain (OPTION-DM): a multicentre, double-blind, randomised crossover trial. Lancet 2022;400(10353):680-690"),
    "gomes2017": ("Gomes", "Gomes T, Juurlink DN, Antoniou T, et al. Gabapentin, opioids, and the risk of opioid-related death: a "
                  "population-based nested case-control study. PLoS Med 2017;14(10):e1002396"),
    "gomes2018": ("Gomes", "Gomes T, Greaves S, van den Brink W, et al. Pregabalin and the risk for opioid-related death: a nested "
                  "case-control study. Ann Intern Med 2018;169(10):732-734"),
    "evoy2017": ("Evoy", "Evoy KE, Morrison MD, Saklad SR. Abuse and misuse of pregabalin and gabapentin. Drugs 2017;77(4):403-426"),
    "lapi2013": ("Lapi", "Lapi F, Azoulay L, Yin H, et al. Concurrent use of diuretics, angiotensin converting enzyme inhibitors, and "
                 "angiotensin receptor blockers with non-steroidal anti-inflammatory drugs and risk of acute kidney injury: nested "
                 "case-control study. BMJ 2013;346:e8525"),
    # ------------------------------------------------------------ avis de l'INESSS (couverture RAMQ)
    "inesss_pennsaid": ("INESSS Pennsaid", f"{I} — Pennsaid (diclofénac sodique, solution topique 1,5 %). Refus d'inscription (justesse du "
                                           "prix); 1er octobre 2004"),
    "inesss_tramacet": ("INESSS Tramacet", f"{I} — Tramacet (tramadol/acétaminophène). Refus d'inscription (justesse du prix); 1er octobre "
                                           "2007"),
    "inesss_tridural": ("INESSS Tridural", f"{I} — Tridural (tramadol à libération prolongée); avis analogues pour Ralivia et Zytram XL. "
                                           "Refus d'inscription (valeur thérapeutique); 2008"),
    "inesss_nucynta": ("INESSS Nucynta", f"{I} — Nucynta CR (tapentadol), refus d'inscription (valeur thérapeutique), octobre 2011 et juin "
                                         "2012; Nucynta à libération prolongée (douleur), décision du ministre de ne pas inscrire, 13 décembre "
                                         "2018"),
    "inesss_butrans": ("INESSS BuTrans", f"{I} — BuTrans (buprénorphine transdermique). Refus d'inscription (valeur thérapeutique); février "
                                         "2011, juin 2011 et février 2012"),
    "inesss_celecoxib": ("INESSS Celecoxib", f"{I} — pmsc-Celecoxib et autres célécoxibs génériques (Riva, Bio, Sandoz, Altamed). "
                                             "Inscription aux listes; 2015 à 2022"),
    "inesss_pregabaline": ("INESSS Pregabalin", f"{I} — NRA-Pregabalin, ACH-Pregabalin et autres prégabalines génériques. Inscription aux "
                                                "listes; 2016 à 2021"),
    "inesss_cyclobenzaprine": ("INESSS Cyclobenzaprine", f"{I} — Cyclobenzaprine (Sivem), Flexeril (Orimed), AG-Cyclobenzaprine. "
                                                         "Inscription aux listes; 2015 à 2020"),
    # ------------------------------------------------------------ monographies (lues en décembre 2026)
    "mono_tylenol": ("Monographie Tylenol", f"{M} — Tylenol (acétaminophène). McNeil Consumer Healthcare, division de Johnson & Johnson "
                                            "Inc.; 3 juillet 2024"),
    "mono_ibuprofene": ("Monographie Apo-Ibuprofen", f"{M} — Apo-Ibuprofen (ibuprofène). Apotex Inc.; 7 janvier 2025"),
    "mono_naprosyn": ("Monographie Naprosyn", f"{M} — Naprosyn (naproxène). Searchlight Pharma Inc.; 16 décembre 2025"),
    "mono_celebrex": ("Monographie Celebrex", f"{M} — Celebrex (célécoxib). BGP Pharma ULC (Viatris); 9 juillet 2025"),
    "mono_pennsaid": ("Monographie Pennsaid", f"{M} — Pennsaid (diclofénac sodique, solution topique 1,5 %). Knight Therapeutics Inc.; "
                                              "21 novembre 2025"),
    "mono_emulgel": ("Monographie Voltaren Emulgel", f"{M} — Voltaren Emulgel (diclofénac diéthylamine, gel 1,16 % et 2,32 %). Haleon "
                                                     "Canada ULC; 10 avril 2026"),
    "mono_apodulox": ("Monographie Apo-Duloxetine", f"{M} — Apo-Duloxetine (duloxétine). Apotex Inc.; 26 mai 2026"),
    "mono_effexor": _ad.REFS["mono_effexor"],
    "mono_amitriptyline": ("Monographie pms-Amitriptyline", f"{M} — pms-Amitriptyline (amitriptyline). Pharmascience Inc.; 5 janvier "
                                                            "2024"),
    "mono_aventyl": ("Monographie Aventyl", f"{M} — Aventyl (nortriptyline). AA Pharma Inc.; 21 juillet 2023"),
    "mono_neurontin": ("Monographie Neurontin", f"{M} — Neurontin (gabapentine). BGP Pharma ULC (Viatris); 22 mai 2025"),
    "mono_lyrica": ("Monographie Lyrica", f"{M} — Lyrica (prégabaline). BGP Pharma ULC (Viatris); révision du 4 mars 2024"),
    "mono_tegretol": ("Monographie Tegretol", f"{M} — Tegretol et Tegretol CR (carbamazépine). Novartis Pharmaceuticals Canada Inc.; "
                                              "31 juillet 2026"),
    "mono_cyclobenzaprine": ("Monographie Apo-Cyclobenzaprine", f"{M} — Apo-Cyclobenzaprine (cyclobenzaprine). Apotex Inc.; 10 septembre "
                                                                "2026"),
    "mono_emtec": ("Monographie Teva-Emtec-30", f"{M} — Teva-Emtec-30 (acétaminophène 300 mg et codéine 30 mg). Teva Canada Limitée; "
                                                "révision du 1er novembre 2019"),
    "mono_codeinecontin": ("Monographie Codeine Contin", f"{M} — Codeine Contin (codéine à libération contrôlée). Purdue Pharma; 4 mars "
                                                         "2025"),
    "mono_tramacet": ("Monographie Apo-Tramadol/Acet", f"{M} — Apo-Tramadol/Acet (tramadol 37,5 mg et acétaminophène 325 mg). Apotex Inc.; "
                                                       "révision du 14 septembre 2022"),
    "mono_zytram": ("Monographie Zytram XL", f"{M} — Zytram XL (tramadol à libération contrôlée). Purdue Pharma; 19 novembre 2025"),
    "mono_nucynta": ("Monographie Nucynta IR", f"{M} — Nucynta IR (tapentadol). Knight Therapeutics Inc.; 6 mars 2026"),
    "mono_statex": ("Monographie Statex", f"{M} — Statex (morphine). Knight Therapeutics Inc.; 5 mars 2026"),
    "mono_dilaudid": ("Monographie Dilaudid", f"{M} — Dilaudid (hydromorphone). Purdue Pharma; 29 août 2023"),
    "mono_supeudol": ("Monographie Supeudol", f"{M} — Supeudol 5 et 10 (oxycodone). Sandoz Canada Inc.; 19 mars 2025"),
    "mono_butrans": ("Monographie BuTrans", f"{M} — BuTrans (buprénorphine transdermique). Purdue Pharma; 14 novembre 2025"),
}

TOUTES = {**_ad.REFS, **NOUVELLES}

# Références citées seulement dans les principes de prescription du guide.
GUIDE = ["cdc2022", "busse2017", "neupsig2025", "beers2023"]


def citees():
    """Clés citées par les lignes, la co-analgésie, les fiches et le guide (dans cet ordre de découverte, sans doublon)."""
    import data
    import fiches
    vues = [ORIGINE]
    for g in data.GROUPES:
        for l in g["lignes"]:
            vues += l["refs"]
    for _, r in data.CO_ANALGESIE.values():
        vues += r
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
