# -*- coding: utf-8 -*-
"""Références du tableau anxiété (style Vancouver abrégé). Clé -> (clé de tri alphabétique, citation).
Les références communes viennent du tableau des antidépresseurs (outils/antidepresseurs/refs.py); seules celles qui sont
citées (lignes, fiches, guide) sont listées."""
import importlib.util, os

_ici = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("refs_ad", os.path.join(_ici, "..", "antidepresseurs", "refs.py"))
_ad = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ad)

M = "Monographie de produit canadienne"
ORIGINE = "teboul2017"
TABLEAU_2017 = _ad.TABLEAU_2017
LIENS = {ORIGINE: TABLEAU_2017}

NOUVELLES = {
    ORIGINE: ("Teboul", "Teboul E. Individualiser le traitement par antidépresseur [tableau]. Mai 2017 (tableau dont ce tableau reprend la "
                        "méthode, la présentation et la légende)"),
    # ------------------------------------------------------------ lignes directrices
    "vadod2023": ("Schnurr", "Schnurr PP, Hamblen JL, Wolf J, et al. The management of posttraumatic stress disorder and acute stress disorder: "
                  "synopsis of the 2023 U.S. Department of Veterans Affairs and U.S. Department of Defense Clinical Practice Guideline. "
                  "Ann Intern Med 2024;177(3):363-374"),
    "walter2020": ("Walter", "Walter HJ, Bukstein OG, Abright AR, et al. Clinical practice guideline for the assessment and treatment of "
                   "children and adolescents with anxiety disorders. J Am Acad Child Adolesc Psychiatry 2020;59(10):1107-1124"),
    "pottie2018": ("Pottie", "Pottie K, Thompson W, Davies S, et al. Deprescribing benzodiazepine receptor agonists: evidence-based clinical "
                   "practice guideline. Can Fam Physician 2018;64(5):339-351"),
    # ------------------------------------------------------------ études et méta-analyses
    "slee2019": ("Slee", "Slee A, Nazareth I, Bondaronek P, et al. Pharmacological treatments for generalised anxiety disorder: a systematic "
                 "review and network meta-analysis. Lancet 2019;393(10173):768-777"),
    "chessick2006": ("Chessick", "Chessick CA, Allen MH, Thase M, et al. Azapirones for generalized anxiety disorder. Cochrane Database Syst "
                     "Rev 2006;(3):CD006115"),
    "guaiana2010": ("Guaiana", "Guaiana G, Barbui C, Cipriani A. Hydroxyzine for generalised anxiety disorder. Cochrane Database Syst Rev "
                    "2010;(12):CD006815"),
    "goddard2001": ("Goddard", "Goddard AW, Brouette T, Almai A, et al. Early coadministration of clonazepam with sertraline for panic "
                    "disorder. Arch Gen Psychiatry 2001;58(7):681-686"),
    "davidson2003": ("Davidson", "Davidson JR, Weisler RH, Butterfield MI, et al. Mirtazapine vs. placebo in posttraumatic stress "
                     "disorder: a pilot trial. Biol Psychiatry 2003;53(2):188-191"),
    "pollack2003": ("Pollack", "Pollack MH, Simon NM, Worthington JJ, et al. Combined paroxetine and clonazepam treatment strategies compared "
                    "to paroxetine monotherapy for panic disorder. J Psychopharmacol 2003;17(3):276-282"),
    "steenen2016": ("Steenen", "Steenen SA, van Wijk AJ, van der Heijden GJ, et al. Propranolol for the treatment of anxiety disorders: "
                    "systematic review and meta-analysis. J Psychopharmacol 2016;30(2):128-139"),
    "guina2015": ("Guina", "Guina J, Rossetter SR, DeRhodes BJ, Nahhas RW, Welton RS. Benzodiazepines for PTSD: a systematic review and "
                  "meta-analysis. J Psychiatr Pract 2015;21(4):281-303"),
    "raskind2018": ("Raskind", "Raskind MA, Peskind ER, Chow B, et al. Trial of prazosin for post-traumatic stress disorder in military "
                    "veterans. N Engl J Med 2018;378(6):507-517"),
    "bloch2006": ("Bloch", "Bloch MH, Landeros-Weisenberger A, Kelmendi B, et al. A systematic review: antipsychotic augmentation with "
                  "treatment refractory obsessive-compulsive disorder. Mol Psychiatry 2006;11(7):622-632"),
    "isbister2004": ("Isbister", "Isbister GK, O'Regan L, Sibbritt D, Whyte IM. Alprazolam is relatively more toxic than other "
                     "benzodiazepines in overdose. Br J Clin Pharmacol 2004;58(1):88-95"),
    "evoy2017": ("Evoy", "Evoy KE, Morrison MD, Saklad SR. Abuse and misuse of pregabalin and gabapentin. Drugs 2017;77(4):403-426"),
    "kranzler1994": ("Kranzler", "Kranzler HR, Burleson JA, Del Boca FK, et al. Buspirone treatment of anxious alcoholics: a "
                     "placebo-controlled trial. Arch Gen Psychiatry 1994;51(9):720-731"),
    "rapoport2009": ("Rapoport", "Rapoport MJ, Lanctôt KL, Streiner DL, et al. Benzodiazepine use and driving: a meta-analysis. J Clin "
                     "Psychiatry 2009;70(5):663-673"),
    "gomes2018": ("Gomes", "Gomes T, Greaves S, van den Brink W, et al. Pregabalin and the risk for opioid-related death: a nested "
                  "case-control study. Ann Intern Med 2018;169(10):732-734"),
    "walkup2008": ("Walkup", "Walkup JT, Albano AM, Piacentini J, et al. Cognitive behavioral therapy, sertraline, or a combination in "
                   "childhood anxiety. N Engl J Med 2008;359(26):2753-2766"),
    # ------------------------------------------------------------ ajouts de décembre 2026 (revue externe des données)
    "archer2025": ("Archer", "Archer C, Wiles N, Kessler D, Turner K, Caldwell DM. Beta-blockers for the treatment of anxiety disorders: a "
                   "systematic review and meta-analysis. J Affect Disord 2025;368:90-99"),
    "brunner2025": ("Brunner", "Brunner E, Chen CA, Klein T, et al. Joint clinical practice guideline on benzodiazepine tapering: "
                    "considerations when risks outweigh benefits. J Gen Intern Med 2025;40(12):2814-2859"),
    "dudukina2023": ("Dudukina", "Dudukina E, Szépligeti SK, Karlsson P, et al. Prenatal exposure to pregabalin, birth outcomes and "
                     "neurodevelopment: a population-based cohort study in four Nordic countries. Drug Saf 2023;46(7):661-675"),
    "jacobsen2016": ("Jacobsen", "Jacobsen PL, Mahableshwarkar AR, Palo WA, et al. Treatment-emergent sexual dysfunction in randomized "
                     "trials of vortioxetine for major depressive disorder or generalized anxiety disorder: a pooled analysis. CNS Spectr "
                     "2016;21(5):367-378"),
    "kivisto1997": ("Kivistö", "Kivistö KT, Lamberg TS, Kantola T, Neuvonen PJ. Plasma buspirone concentrations are greatly increased by "
                    "erythromycin and itraconazole. Clin Pharmacol Ther 1997;62(3):348-354"),
    "kopcalic2025": ("Kopcalic", "Kopcalic K, Arcaro J, Pinto A, et al. Antidepressants versus placebo for generalised anxiety disorder "
                     "(GAD). Cochrane Database Syst Rev 2025;1:CD012942"),
    "krutsch2024": ("Krutsch", "Krutsch K, Campbell L, Baker T, Datta P. Alleviating anxiety while breastfeeding: evaluating buspirone "
                    "transfer into human milk. Arch Womens Ment Health 2024;27(4):619-623"),
    "mendes2025": ("Mendes", "Mendes TP, Pereira BG, Coutinho ESF, et al. Factors impacting prazosin efficacy for nightmares and insomnia "
                   "in PTSD patients: a systematic review and meta-regression analysis. Prog Neuropsychopharmacol Biol Psychiatry "
                   "2025;136:111253"),
    "reist2021": ("Reist", "Reist C, Streja E, Tang CC, et al. Prazosin for treatment of post-traumatic stress disorder: a systematic "
                  "review and meta-analysis. CNS Spectr 2021;26(4):338-344"),
    "richardson2023": ("Richardson", "Richardson JL, Damkier P, Diav-Citrin O, et al. A critical appraisal of controlled studies "
                       "investigating malformation risks following pregabalin use in early pregnancy. Br J Clin Pharmacol "
                       "2023;89(2):630-640"),
    "wfsbp2023": ("Bandelow", "Bandelow B, Allgulander C, Baldwin DS, et al. World Federation of Societies of Biological Psychiatry "
                  "(WFSBP) guidelines for treatment of anxiety, obsessive-compulsive and posttraumatic stress disorders, version 3. "
                  "Part I: anxiety disorders. World J Biol Psychiatry 2023;24(2):79-117"),
    # ------------------------------------------------------------ monographies canadiennes (lues en décembre 2026)
    "mono_lyrica": ("Monographie Lyrica", f"{M} — Lyrica (prégabaline). BGP Pharma ULC (Viatris); révision du 4 mars 2024"),
    "mono_buspirone": ("Monographie pms-Buspirone", f"{M} — pms-Buspirone (chlorhydrate de buspirone). Pharmascience Inc.; révision du "
                                                    "24 septembre 2026"),
    "mono_atarax": ("Monographie Atarax", f"{M} — Atarax (chlorhydrate d'hydroxyzine). Searchlight Pharma Inc.; 11 octobre 2022"),
    "mono_anafranil": ("Monographie Anafranil", f"{M} — Anafranil (chlorhydrate de clomipramine). Apotex Inc.; révision du 2 mai 2023"),
    "mono_xanax": ("Monographie Xanax", f"{M} — Xanax et Xanax TS (alprazolam). BGP Pharma ULC (Viatris); 20 avril 2023"),
    "mono_ativan": ("Monographie Ativan", f"{M} — Ativan (lorazépam). Pfizer Canada SRI; révision du 28 décembre 2022"),
    "mono_bromazepam": ("Monographie Bromazepam", f"{M} — Bromazepam (bromazépam). Apotex Inc.; révision du 14 février 2022"),
    "mono_oxazepam": ("Monographie Riva-Oxazepam", f"{M} — Riva-Oxazepam (oxazépam). Laboratoire Riva Inc.; révision du 14 décembre 2022"),
    "mono_valium": ("Monographie Valium", f"{M} — Valium (diazépam). Searchlight Pharma Inc.; 24 mai 2023"),
    "mono_rivotril": ("Monographie Rivotril", f"{M} — Rivotril (clonazépam). CHEPLAPHARM Arzneimittel GmbH; révision du 28 avril 2022"),
    "mono_propranolol": ("Monographie propranolol", f"{M} — chlorhydrate de propranolol (versions génériques)"),
    "mono_prazosine": ("Monographie prazosine", f"{M} — chlorhydrate de prazosine (versions génériques)"),
    # ------------------------------------------------------------ couverture
    "ramq2026": ("RAMQ", "Régie de l'assurance maladie du Québec. Savoir si un médicament est couvert (Liste des médicaments du régime "
                         "public d'assurance médicaments). Consulté en décembre 2026"),
}

# Toutes les références connues (antidépresseurs + anxiété); la liste publiée ne garde que celles qui sont citées.
TOUTES = {**_ad.REFS, **NOUVELLES}


def citees():
    """Clés citées par les lignes, les fiches et le guide (dans cet ordre de découverte, sans doublon)."""
    import data, fiches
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


# Références citées seulement dans les principes de prescription du guide.
GUIDE = ["katzman2014", "canmat2023", "canmat2024", "horowitz2019", "pottie2018"]


# data et fiches n'importent pas ce module : pas d'import circulaire.
REFS = {k: TOUTES[k] for k in citees()}


def tri(k):
    import unicodedata
    return unicodedata.normalize("NFD", REFS[k][0]).encode("ascii", "ignore").decode().lower()


def ordre_alpha(cles=None):
    """Ordre alphabétique, le tableau d'Eric Teboul (mai 2017) en premier."""
    cles = list(REFS) if cles is None else list(cles)
    return sorted(cles, key=lambda k: (k != ORIGINE, tri(k)))
