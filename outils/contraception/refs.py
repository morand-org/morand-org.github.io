# -*- coding: utf-8 -*-
"""Références du tableau de la contraception (style Vancouver abrégé). Clé -> (clé de tri alphabétique, citation).
Le tableau d'Eric Teboul (mai 2017) vient du tableau des antidépresseurs (outils/antidepresseurs/refs.py); seules les références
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
CCC = "Canadian Contraception Consensus"

NOUVELLES = {
    ORIGINE: ("Teboul", "Teboul E. Individualiser le traitement par antidépresseur [tableau]. Mai 2017 (tableau dont ce tableau reprend la "
                        "méthode, la présentation et la légende)"),
    # ------------------------------------------------ lignes directrices et critères d'admissibilité
    "inspq2024": ("INSPQ", "Institut national de santé publique du Québec. Protocole de contraception du Québec — mise à jour 2024 "
                           "(publication 3466), dont l'annexe VI (critères d'admissibilité médicale des méthodes contraceptives), "
                           "l'annexe VIII (céphalées) et les fiches 3 à 7; errata d'octobre 2025"),
    "usmec2024": ("Nguyen", "Nguyen AT, Curtis KM, Tepper NK, et al. U.S. Medical Eligibility Criteria for Contraceptive Use, 2024. MMWR "
                            "Recomm Rep 2024;73(4):1-126"),
    "black2015a": ("Black A Part 1", f"Black A, Guilbert E, Costescu D, et al. {CCC} (Part 1 of 4). J Obstet Gynaecol Can "
                                     "2015;37(10):936-942"),
    "black2015b": ("Black A Part 2", f"Black A, Guilbert E, Costescu D, et al. {CCC} (Part 2 of 4). J Obstet Gynaecol Can "
                                     "2015;37(11):1033-1039"),
    "black2016a": ("Black A Chapter 7", f"Black A, Guilbert E, Costescu D, et al. {CCC} Chapter 7: Intrauterine Contraception. J Obstet "
                                        "Gynaecol Can 2016;38(2):182-222"),
    "black2016b": ("Black A Chapter 8", f"Black A, Guilbert E, Costescu D, et al. {CCC} Chapter 8: Progestin-Only Contraception. J Obstet "
                                        "Gynaecol Can 2016;38(3):279-300"),
    "black2017": ("Black A Chapter 9", f"Black A, Guilbert E, Costescu D, et al. No. 329-{CCC} Chapter 9: Combined Hormonal "
                                       "Contraception. J Obstet Gynaecol Can 2017;39(4):229-268.e5"),
    "burnett2017": ("Burnett", "Burnett M, Lemyre M. No. 345-Primary Dysmenorrhea Consensus Guideline. J Obstet Gynaecol Can "
                               "2017;39(7):585-595"),
    "fqpn2026": ("FQPN", "Fédération du Québec pour le planning des naissances. Contraception [page Web]. www.fqpn.qc.ca/contraception "
                         "(consultée en décembre 2026)"),
    # ------------------------------------------------ revues et méta-analyses
    "trussell2011": ("Trussell", "Trussell J. Contraceptive failure in the United States. Contraception 2011;83(5):397-404"),
    "debastos2014": ("de Bastos", "de Bastos M, Stegeman BH, Rosendaal FR, et al. Combined oral contraceptives: venous thrombosis. "
                                  "Cochrane Database Syst Rev 2014;(3):CD010813"),
    "edelman2014": ("Edelman", "Edelman A, Micks E, Gallo MF, Jensen JT, Grimes DA. Continuous or extended cycle vs. cyclic use of "
                               "combined hormonal contraceptives for contraception. Cochrane Database Syst Rev 2014;(7):CD004695"),
    "gallo2013": ("Gallo 2013", "Gallo MF, Nanda K, Grimes DA, Lopez LM, Schulz KF. 20 µg versus >20 µg estrogen combined oral "
                                "contraceptives for contraception. Cochrane Database Syst Rev 2013;(8):CD003989"),
    "gallo2014": ("Gallo 2014", "Gallo MF, Lopez LM, Grimes DA, Carayon F, Schulz KF, Helmerhorst FM. Combination contraceptives: "
                                "effects on weight. Cochrane Database Syst Rev 2014;(1):CD003987"),
    "lopez2016": ("Lopez", "Lopez LM, Ramesh S, Chen M, et al. Progestin-only contraceptives: effects on weight. Cochrane Database Syst "
                           "Rev 2016;(8):CD008815"),
    "arowojolu2012": ("Arowojolu", "Arowojolu AO, Gallo MF, Lopez LM, Grimes DA. Combined oral contraceptive pills for treatment of acne. "
                                   "Cochrane Database Syst Rev 2012;(7):CD004425"),
    "ma2023": ("Ma", "Ma S, Song SJ. Oral contraceptives containing drospirenone for premenstrual syndrome. Cochrane Database Syst Rev "
                     "2023;6:CD006586"),
    "bofill2020": ("Bofill Rodriguez", "Bofill Rodriguez M, Lethaby A, Jordan V. Progestogen-releasing intrauterine systems for heavy "
                                       "menstrual bleeding. Cochrane Database Syst Rev 2020;6:CD002126"),
    # ------------------------------------------------ INESSS (couverture RAMQ)
    "inesss_kyleena": ("INESSS Kyleena", f"{I} — Kyleena (lévonorgestrel 19,5 mg) : inscription. Octobre 2017 (inscrit à la Liste le 24 "
                                         "mai 2018)"),
    "inesss_nexplanon": ("INESSS Nexplanon", f"{I} — Nexplanon (étonogestrel) : inscription. Octobre 2020"),
    "inesss_depo": ("INESSS Depo-Provera", f"{I} — Depo-Provera (acétate de médroxyprogestérone, seringue préremplie) : inscription. "
                                           "Mai 2022 (fiole inscrite depuis au moins 1996)"),
    "inesss_slynd": ("INESSS Slynd", f"{I} — Slynd (drospirénone 4 mg) : inscription. Mai 2023 (inscrit le 6 juillet 2023)"),
    "inesss_nextstellis": ("INESSS Nextstellis", f"{I} — Nextstellis (drospirénone et estétrol) : inscription à condition d'une "
                                                 "atténuation du fardeau économique. Mai 2024 (inscrit le 14 août 2025)"),
    # ------------------------------------------------ monographies canadiennes
    "mono_mirena": ("Monographie Mirena", f"{M} — Mirena (système intra-utérin au lévonorgestrel 52 mg). Bayer Inc.; autorisation du 30 "
                                          "juillet 2025"),
    "mono_kyleena": ("Monographie Kyleena", f"{M} — Kyleena (système intra-utérin au lévonorgestrel 19,5 mg). Bayer Inc.; révision du 21 "
                                            "septembre 2021"),
    "mono_nexplanon": ("Monographie Nexplanon", f"{M} — Nexplanon (implant d'étonogestrel 68 mg). Organon Canada Inc.; autorisation du 2 "
                                                "juillet 2026"),
    "mono_depo": ("Monographie Depo-Provera", f"{M} — Depo-Provera (acétate de médroxyprogestérone injectable). Pfizer Canada SRI; "
                                              "autorisation du 11 mars 2026"),
    "mono_movisse": ("Monographie Movisse", f"{M} — Movisse (noréthindrone 0,35 mg). Sandoz Canada Inc.; révision du 10 juillet 2026"),
    "mono_slynd": ("Monographie Slynd", f"{M} — Slynd (drospirénone 4 mg). Duchesnay Inc.; révision du 12 avril 2023"),
    "mono_evra": ("Monographie Evra", f"{M} — Evra (timbre de norelgestromine et d'éthinylestradiol). Searchlight Pharma Inc.; autorisation "
                                      "du 18 août 2026"),
    "mono_nuvaring": ("Monographie NuvaRing", f"{M} — NuvaRing (anneau vaginal d'étonogestrel et d'éthinylestradiol). Organon Canada "
                                              "Inc.; révision du 15 novembre 2024"),
    "mono_alesse": ("Monographie Alesse", f"{M} — Alesse 21 et 28 (lévonorgestrel 0,10 mg et éthinylestradiol 20 µg). Pfizer Canada SRI; "
                                          "révision du 26 juillet 2024"),
    "mono_minovral": ("Monographie Min-Ovral", f"{M} — Min-Ovral 21 et 28 (lévonorgestrel 0,15 mg et éthinylestradiol 30 µg). Pfizer "
                                               "Canada SRI; révision du 25 août 2025"),
    "mono_seasonale": ("Monographie Seasonale", f"{M} — Seasonale (lévonorgestrel 0,15 mg et éthinylestradiol 30 µg, schéma de 91 jours). "
                                                "Teva Canada Limitée; révision du 14 février 2024"),
    "mono_tricira": ("Monographie Tri-Cira", f"{M} — Tri-Cira 21 et 28 (norgestimate et éthinylestradiol 35 µg, triphasique). Apotex "
                                             "Inc.; autorisation du 21 août 2025"),
    "mono_marvelon": ("Monographie Marvelon", f"{M} — Marvelon 21 et 28 (désogestrel 0,15 mg et éthinylestradiol 30 µg). Organon Canada "
                                              "Inc.; révision du 20 novembre 2024"),
    "mono_yasmin": ("Monographie Yasmin", f"{M} — Yasmin 21 et 28 (drospirénone 3 mg et éthinylestradiol 30 µg). Bayer Inc.; autorisation "
                                          "du 7 juillet 2025"),
    "mono_yaz": ("Monographie Yaz", f"{M} — Yaz (drospirénone 3 mg et éthinylestradiol 20 µg, schéma 24/4). Bayer Inc.; autorisation du 7 "
                                    "juillet 2025"),
    "mono_nextstellis": ("Monographie Nextstellis", f"{M} — Nextstellis (drospirénone 3 mg et estétrol 14,2 mg). Searchlight Pharma "
                                                    "Inc.; autorisation du 14 septembre 2026"),
    "ema_meningiome2026": ("European Medicines Agency", "European Medicines Agency, PRAC. New product information wording: desogestrel; "
                           "etonogestrel, meningioma (EPITT 20167). Recommandations adoptées du 6 au 9 juillet 2026"),
    "mono_mounjaro": ("Monographie Mounjaro", f"{M} — Mounjaro (tirzépatide). Eli Lilly Canada Inc.; révision du 17 novembre 2026"),
    "mono_foundayo": ("Monographie Foundayo", f"{M} — Foundayo (orforglipron). Eli Lilly Canada Inc.; autorisation du 13 novembre 2026"),
    "mono_ringza": ("Monographie Ringza", f"{M} — Ringza (acétate de ségestérone et éthinylestradiol). Duchesnay inc.; 18 décembre 2024"),
}

TOUTES = {**_ad.REFS, **NOUVELLES}

# Références citées par le guide seulement (méthode, principes de prescription).
GUIDE = ["inspq2024", "usmec2024", "black2015a", "black2015b", "black2017", "trussell2011", "debastos2014", "edelman2014"]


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
