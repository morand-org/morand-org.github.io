# -*- coding: utf-8 -*-
"""Références complètes (style Vancouver abrégé, comme le tableau de 2017).
Clé -> (clé de tri alphabétique, citation)."""

M = "Monographie de produit canadienne"

# Le tableau d'origine : toujours la première référence (voir ordre_alpha), avec un lien vers le PDF hébergé sur morand.org.
ORIGINE = "teboul2017"
TABLEAU_2017 = "/antidepresseurs/tableau-eric-teboul-mai-2017.pdf"
LIENS = {ORIGINE: TABLEAU_2017}

REFS = {
    # ------------------------------------------------------------ tableau d'origine
    ORIGINE: ("Teboul", "Teboul E. Individualiser le traitement par antidépresseur [tableau]. Mai 2017 (tableau original dont cette "
                        "version est adaptée)"),
    # ------------------------------------------------------------ lignes directrices
    "canmat2023": ("Lam", "Lam RW, Kennedy SH, Adams C, et al. Canadian Network for Mood and Anxiety Treatments (CANMAT) 2023 Update on "
                   "Clinical Guidelines for Management of Major Depressive Disorder in Adults. Can J Psychiatry 2024;69(9):641-687"),
    "canmat2024": ("Vigod", "Vigod SN, Frey BN, Clark CT, et al. Canadian Network for Mood and Anxiety Treatments 2024 Clinical Practice "
                   "Guideline for the Management of Perinatal Mood, Anxiety, and Related Disorders. Can J Psychiatry 2025;70(6):429-489"),
    "katzman2014": ("Katzman", "Katzman MA, Bleau P, Blier P, et al. Canadian clinical practice guidelines for the management of anxiety, "
                    "posttraumatic stress and obsessive-compulsive disorders. BMC Psychiatry 2014;14(Suppl 1):S1"),
    "inesss2024": ("INESSS a", "INESSS. Protocole médical national no 628008 — Ajustement des antidépresseurs pour le suivi d'un trouble "
                   "dépressif caractérisé (majeur) ou d'un trouble anxieux. Québec : Institut national d'excellence en santé et en "
                   "services sociaux; septembre 2024"),
    "inesss_escit": ("INESSS b", "INESSS. Escitalopram (Cipralex et versions génériques) — Avis transmis au ministre en avril 2024 "
                     "(recommandation d'inscription)"),
    "inesss_trintellix": ("INESSS c", "INESSS. Trintellix (trouble dépressif) — Avis au ministre; décision du ministre : inscription aux "
                          "listes des médicaments (3 février 2021)"),
    "inesss_spravato": ("INESSS d", "INESSS. Spravato (trouble dépressif majeur) — Avis au ministre publié le 5 novembre 2020; décision du "
                        "ministre : ne pas inscrire (11 novembre 2020)"),
    "apa2023": ("Crone", "Crone C, Fochtmann LJ, Attia E, et al. The American Psychiatric Association Practice Guideline for the Treatment "
                "of Patients With Eating Disorders. Am J Psychiatry 2023;180(2):167-171"),
    "caddra2020": ("CADDRA", "CADDRA – Canadian ADHD Resource Alliance. Canadian ADHD Practice Guidelines, 4.1 edition. Toronto : CADDRA; 2020"),
    "beers2023": ("American Geriatrics", "American Geriatrics Society Beers Criteria Update Expert Panel. American Geriatrics Society 2023 "
                  "updated AGS Beers Criteria for potentially inappropriate medication use in older adults. J Am Geriatr Soc "
                  "2023;71(7):2052-2081"),
    "pringsheim2012": ("Pringsheim", "Pringsheim T, Davenport W, Mackie G, et al. Canadian Headache Society guideline for migraine "
                       "prophylaxis. Can J Neurol Sci 2012;39(2 Suppl 2):S1-S59"),
    "fitzcharles2013": ("Fitzcharles", "Fitzcharles MA, Ste-Marie PA, Goldenberg DL, et al. 2012 Canadian Guidelines for the diagnosis "
                        "and management of fibromyalgia syndrome: executive summary. Pain Res Manag 2013;18(3):119-126"),
    "moulin2014": ("Moulin", "Moulin DE, Boulanger A, Clark AJ, et al. Pharmacological management of chronic neuropathic pain: revised "
                   "consensus statement from the Canadian Pain Society. Pain Res Manag 2014;19(6):328-335"),
    "moayyedi2019": ("Moayyedi", "Moayyedi P, Andrews CN, MacQueen G, et al. Canadian Association of Gastroenterology clinical practice "
                     "guideline for the management of irritable bowel syndrome (IBS). J Can Assoc Gastroenterol 2019;2(1):6-29"),
    "robinson2018": ("Robinson", "Diabetes Canada Clinical Practice Guidelines Expert Committee; Robinson DJ, Coons M, Haensel H, et al. "
                     "Diabetes and mental health. Can J Diabetes 2018;42(Suppl 1):S130-S141"),
    "nams2023": ("North American", "North American Menopause Society (The Menopause Society). The 2023 nonhormone therapy position "
                 "statement of The North American Menopause Society. Menopause 2023;30(6):573-590"),
    "mula2022": ("Mula", "Mula M, Brodie MJ, de Toffol B, et al. ILAE clinical practice recommendations for the medical treatment of "
                 "depression in adults with epilepsy. Epilepsia 2022;63(2):316-334"),
    "thibaut2020": ("Thibaut", "Thibaut F, Cosyns P, Fedoroff JP, et al. The World Federation of Societies of Biological Psychiatry "
                    "(WFSBP) 2020 guidelines for the pharmacological treatment of paraphilic disorders. World J Biol Psychiatry "
                    "2020;21(6):412-490"),
    "lactmed": ("National Library", "National Library of Medicine. Drugs and Lactation Database (LactMed). Bethesda (MD) : NLM; fiches "
                "consultées en décembre 2026"),
    "nagler2012": ("Nagler", "Nagler EV, Webster AC, Vanholder R, Zoccali C. Antidepressants for depression in stage 3-5 chronic kidney "
                   "disease: a systematic review of pharmacokinetics, efficacy and safety with recommendations by European Renal Best "
                   "Practice (ERBP). Nephrol Dial Transplant 2012;27(10):3736-3745"),
    # ------------------------------------------------------------ monographies canadiennes
    "mono_abilify": ("Monographie Abilify", M + " — Abilify (aripiprazole). Otsuka Canada Pharmaceutical Inc.; révision du 11 février 2021"),
    "mono_celexa": ("Monographie Celexa", M + " — Celexa (citalopram). Lundbeck Canada Inc.; 1er décembre 2025"),
    "mono_cipralex": ("Monographie Cipralex", M + " — Cipralex (escitalopram). Lundbeck Canada Inc.; révision du 1er septembre 2023"),
    "mono_effexor": ("Monographie Effexor", M + " — Effexor XR (venlafaxine). BGP Pharma ULC (Viatris); révision du 31 octobre 2023"),
    "mono_fetzima": ("Monographie Fetzima", M + " — Fetzima (lévomilnacipran). AbbVie Corporation; révision du 11 août 2023"),
    "mono_luvox": ("Monographie Luvox", M + " — Luvox (fluvoxamine). BGP Pharma ULC (Viatris); révision du 20 juillet 2021"),
    "mono_paxil": ("Monographie Paxil", M + " — Paxil (paroxétine). GlaxoSmithKline Inc.; révision du 22 septembre 2022"),
    "mono_pristiq": ("Monographie Pristiq", M + " — Pristiq (desvenlafaxine). Pfizer Canada SRI; révision du 12 février 2024"),
    "mono_prozac": ("Monographie Prozac", M + " — Prozac (fluoxétine). Eli Lilly Canada Inc.; révision du 12 janvier 2024"),
    "mono_remeron": ("Monographie Remeron", M + " — Remeron et Remeron RD (mirtazapine). Organon Canada Inc.; révision du 4 mai 2021"),
    "mono_rexulti": ("Monographie Rexulti", M + " — Rexulti (brexpiprazole). Otsuka Canada Pharmaceutical Inc.; révision du 23 janvier 2024"),
    "mono_seroquel": ("Monographie Seroquel", M + " — Seroquel XR (quétiapine à libération prolongée). CHEPLAPHARM Arzneimittel GmbH; "
                      "révision du 18 mars 2025"),
    "mono_spravato": ("Monographie Spravato", M + " — Spravato (eskétamine, solution pour vaporisation nasale). Janssen Inc.; 23 mai 2025"),
    "mono_trintellix": ("Monographie Trintellix", M + " — Trintellix (vortioxétine). Lundbeck Canada Inc.; 10 juillet 2026"),
    "mono_viibryd": ("Monographie Viibryd", M + " — Viibryd (vilazodone). AbbVie Corporation; révision du 8 décembre 2023"),
    "mono_wellbutrin": ("Monographie Wellbutrin", M + " — Wellbutrin XL (bupropion). Bausch Health, Canada Inc.; 9 mars 2026"),
    "mono_zoloft": ("Monographie Zoloft", M + " — Zoloft (sertraline). BGP Pharma ULC (Viatris); 22 août 2023"),
    "mono_zurzuvae": ("Monographie Zurzuvae", M + " — Zurzuvae (zuranolone). Biogen Canada Inc.; 26 juin 2026"),
    "dors2026_260": ("DORS/2026-260", "Règlement modifiant le Règlement sur les substances désignées (zuranolone), DORS/2026-260. Gazette du "
                     "Canada, partie II, 16 décembre 2026 (en vigueur le 180e jour suivant la publication)"),
    "ede2014": ("Ede", "Ede M. Renseignements importants en matière d'innocuité approuvés par Santé Canada concernant Remeron / Remeron RD "
                "(mirtazapine) : risque d'allongement de l'intervalle QT [lettre : 28 mars 2014]"),
    # ------------------------------------------------------------ études et revues
    "alberti2015": ("Alberti", "Alberti S, Chiesa A, Andrisano C, Serretti A. Insomnia and somnolence associated with second-generation "
                    "antidepressants during the treatment of major depression: a meta-analysis. J Clin Psychopharmacol 2015;35(3):296-303"),
    "anthenelli2016": ("Anthenelli", "Anthenelli RM, Benowitz NL, West R, et al. Neuropsychiatric safety and efficacy of varenicline, "
                       "bupropion, and nicotine patch in smokers with and without psychiatric disorders (EAGLES): a double-blind, "
                       "randomised, placebo-controlled clinical trial. Lancet 2016;387(10037):2507-2520"),
    "arnold2002bed": ("Arnold 2002a", "Arnold LM, McElroy SL, Hudson JI, et al. A placebo-controlled, randomized trial of fluoxetine in the "
                      "treatment of binge-eating disorder. J Clin Psychiatry 2002;63(11):1028-1033"),
    "arnold2002fm": ("Arnold 2002b", "Arnold LM, Hess EV, Hudson JI, et al. A randomized, placebo-controlled, double-blind, flexible-dose "
                     "study of fluoxetine in the treatment of women with fibromyalgia. Am J Med 2002;112(3):191-197"),
    "arnold2004": ("Arnold 2004", "Arnold LM, Lu Y, Crofford LJ, et al. A double-blind, multicenter trial comparing duloxetine with placebo "
                   "in the treatment of fibromyalgia patients with or without major depressive disorder. Arthritis Rheum "
                   "2004;50(9):2974-2984"),
    "banzi2015": ("Banzi", "Banzi R, Cusi C, Randazzo C, et al. Selective serotonin reuptake inhibitors (SSRIs) and serotonin-norepinephrine "
                  "reuptake inhibitors (SNRIs) for the prevention of migraine in adults. Cochrane Database Syst Rev 2015;(4):CD002919"),
    "beach2014": ("Beach", "Beach SR, Kostis WJ, Celano CM, et al. Meta-analysis of selective serotonin reuptake inhibitor-associated QTc "
                  "prolongation. J Clin Psychiatry 2014;75(5):e441-e449"),
    "bendtsen2004": ("Bendtsen", "Bendtsen L, Jensen R. Mirtazapine is effective in the prophylactic treatment of chronic tension-type "
                     "headache. Neurology 2004;62(10):1706-1711"),
    "berman2007": ("Berman", "Berman RM, Marcus RN, Swanink R, et al. The efficacy and safety of aripiprazole as adjunctive therapy in major "
                   "depressive disorder: a multicenter, randomized, double-blind, placebo-controlled study. J Clin Psychiatry "
                   "2007;68(6):843-853"),
    "bilodeau2014": ("Bilodeau", "Bilodeau M, Simon T, Beauchamp MH, et al. Duloxetine in adults with ADHD: a randomized, placebo-controlled "
                     "pilot study. J Atten Disord 2014;18(2):169-175"),
    "brecht2007": ("Brecht", "Brecht S, Courtecuisse C, Debieuvre C, et al. Efficacy and safety of duloxetine 60 mg once daily in the "
                   "treatment of pain in patients with major depressive disorder and at least moderate pain of unknown etiology: a "
                   "randomized controlled trial. J Clin Psychiatry 2007;68(11):1707-1716"),
    "brennan2009": ("Brennan", "Brennan BP, Fogarty KV, Roberts JL, et al. Duloxetine in the treatment of irritable bowel syndrome: an "
                    "open-label pilot study. Hum Psychopharmacol 2009;24(5):423-428"),
    "cast2017": ("Hedayati", "Hedayati SS, Gregg LP, Carmody T, et al. Effect of sertraline on depressive symptoms in patients with chronic "
                 "kidney disease without dialysis dependence: the CAST randomized clinical trial. JAMA 2017;318(19):1876-1890"),
    "chappell2011": ("Chappell", "Chappell AS, Desaiah D, Liu-Seifert H, et al. A double-blind, randomized, placebo-controlled study of the "
                     "efficacy and safety of duloxetine for the treatment of chronic pain due to osteoarthritis of the knee. Pain Pract "
                     "2011;11(1):33-41"),
    "cipriani2016": ("Cipriani 2016", "Cipriani A, Zhou X, Del Giovane C, et al. Comparative efficacy and tolerability of antidepressants "
                     "for major depressive disorder in children and adolescents: a network meta-analysis. Lancet 2016;388(10047):881-890"),
    "cipriani2018": ("Cipriani 2018", "Cipriani A, Furukawa TA, Salanti G, et al. Comparative efficacy and acceptability of 21 antidepressant "
                     "drugs for the acute treatment of adults with major depressive disorder: a systematic review and network "
                     "meta-analysis. Lancet 2018;391(10128):1357-1366"),
    "clayton2015": ("Clayton", "Clayton AH, Gommoll C, Chen D, Nunez R, Mathews M. Sexual dysfunction during treatment of major depressive "
                    "disorder with vilazodone, citalopram, or placebo: results from a phase IV clinical trial. Int Clin Psychopharmacol "
                    "2015;30(4):216-223"),
    "cooper2014": ("Cooper", "Cooper JA, Tucker VL, Papakostas GI. Resolution of sleepiness and fatigue: a comparison of bupropion and "
                   "selective serotonin reuptake inhibitors in subjects with major depressive disorder achieving remission at doses "
                   "approved in the European Union. J Psychopharmacol 2014;28(2):118-124"),
    "create2007": ("Lespérance", "Lespérance F, Frasure-Smith N, Koszycki D, et al. Effects of citalopram and interpersonal psychotherapy on "
                   "depression in patients with coronary artery disease: the Canadian Cardiac Randomized Evaluation of Antidepressant "
                   "and Psychotherapy Efficacy (CREATE) trial. JAMA 2007;297(4):367-379"),
    "daly2019": ("Daly", "Daly EJ, Trivedi MH, Janik A, et al. Efficacy of esketamine nasal spray plus oral antidepressant treatment for "
                 "relapse prevention in patients with treatment-resistant depression: a randomized clinical trial. JAMA Psychiatry "
                 "2019;76(9):893-903"),
    "deligiannidis2021": ("Deligiannidis 2021", "Deligiannidis KM, Meltzer-Brody S, Gunduz-Bruce H, et al. Effect of zuranolone vs placebo "
                          "in postpartum depression: a randomized clinical trial. JAMA Psychiatry 2021;78(9):951-959"),
    "deligiannidis2023": ("Deligiannidis 2023", "Deligiannidis KM, Meltzer-Brody S, Maximos B, et al. Zuranolone for the treatment of "
                          "postpartum depression. Am J Psychiatry 2023;180(9):668-675"),
    "deshauer2007": ("Deshauer", "Deshauer D. Venlafaxine (Effexor): concerns about increased risk of fatal outcomes in overdose. CMAJ "
                     "2007;176(1):39-40"),
    "emslie2009": ("Emslie", "Emslie GJ, Ventura D, Korotzer A, Tourkodimitris S. Escitalopram in the treatment of adolescent depression: "
                   "a randomized placebo-controlled multisite trial. J Am Acad Child Adolesc Psychiatry 2009;48(7):721-729"),
    "esdepacs2018": ("Kim", "Kim JM, Stewart R, Lee YS, et al. Effect of escitalopram vs placebo treatment for depression on long-term "
                     "cardiac outcomes in patients with acute coronary syndrome: a randomized clinical trial (EsDEPACS). JAMA "
                     "2018;320(4):350-358"),
    "fluoxbn1992": ("Fluoxetine", "Fluoxetine Bulimia Nervosa Collaborative Study Group. Fluoxetine in the treatment of bulimia nervosa: a "
                    "multicenter, placebo-controlled, double-blind trial. Arch Gen Psychiatry 1992;49(2):139-147"),
    "fu2020": ("Fu", "Fu DJ, Ionescu DF, Li X, et al. Esketamine nasal spray for rapid reduction of major depressive disorder symptoms in "
               "patients who have active suicidal ideation with intent: double-blind, randomized study (ASPIRE I). J Clin Psychiatry "
               "2020;81(3):19m13191"),
    "funk2013": ("Funk", "Funk KA, Bostwick JR. A comparison of the risk of QT prolongation among SSRIs. Ann Pharmacother "
                 "2013;47(10):1330-1341"),
    "grigoriadis2013": ("Grigoriadis", "Grigoriadis S, VonderPorten EH, Mamisashvili L, et al. Antidepressant exposure during pregnancy and "
                        "congenital malformations: is there an association? A systematic review and meta-analysis of the best evidence. "
                        "J Clin Psychiatry 2013;74(4):e293-e308"),
    "guerdjikova2008": ("Guerdjikova 2008", "Guerdjikova AI, McElroy SL, Kotwal R, et al. High-dose escitalopram in the treatment of "
                        "binge-eating disorder with obesity: a placebo-controlled monotherapy trial. Hum Psychopharmacol 2008;23(1):1-11"),
    "guerdjikova2012": ("Guerdjikova 2012", "Guerdjikova AI, McElroy SL, Winstanley EL, et al. Duloxetine in the treatment of binge eating "
                        "disorder with depressive disorders: a placebo-controlled trial. Int J Eat Disord 2012;45(2):281-289"),
    "sadhart2002": ("Glassman", "Glassman AH, O'Connor CM, Califf RM, et al. Sertraline treatment of major depression in patients with acute "
                    "MI or unstable angina (SADHART). JAMA 2002;288(6):701-709"),
    "sadhartchf2010": ("O'Connor", "O'Connor CM, Jiang W, Kuchibhatla M, et al. Safety and efficacy of sertraline for depression in patients "
                       "with heart failure: results of the SADHART-CHF trial. J Am Coll Cardiol 2010;56(9):692-699"),
    "moodhf2016": ("Angermann", "Angermann CE, Gelbrich G, Störk S, et al. Effect of escitalopram on all-cause mortality and hospitalization "
                   "in patients with heart failure and depression: the MOOD-HF randomized clinical trial. JAMA 2016;315(24):2683-2693"),
    "mindit2007": ("Honig", "Honig A, Kuyper AM, Schene AH, et al. Treatment of post-myocardial infarction depressive disorder: a randomized, "
                   "placebo-controlled trial with mirtazapine (MIND-IT). Psychosom Med 2007;69(7):606-613"),
    "hantsoo2014": ("Hantsoo", "Hantsoo L, Ward-O'Brien D, Czarkowski KA, et al. A randomized, placebo-controlled, double-blind trial of "
                    "sertraline for postpartum depression. Psychopharmacology (Berl) 2014;231(5):939-948"),
    "hawton2010": ("Hawton", "Hawton K, Bergen H, Simkin S, et al. Toxicity of antidepressants: rates of suicide relative to prescribing "
                   "and non-fatal overdose. Br J Psychiatry 2010;196(5):354-358"),
    "henssler2024": ("Henssler", "Henssler J, Schmidt Y, Schmidt U, et al. Incidence of antidepressant discontinuation symptoms: a "
                     "systematic review and meta-analysis. Lancet Psychiatry 2024;11(7):526-535"),
    "hetrick2021": ("Hetrick", "Hetrick SE, McKenzie JE, Bailey AP, et al. New generation antidepressants for depression in children and "
                    "adolescents: a network meta-analysis. Cochrane Database Syst Rev 2021;5:CD013674"),
    "horne1988": ("Horne", "Horne RL, Ferguson JM, Pope HG Jr, et al. Treatment of bulimia with bupropion: a multicenter controlled trial. "
                  "J Clin Psychiatry 1988;49(7):262-266"),
    "horowitz2019": ("Horowitz", "Horowitz MA, Taylor D. Tapering of SSRI treatment to mitigate withdrawal symptoms. Lancet Psychiatry "
                     "2019;6(6):538-546"),
    "huybrechts2014": ("Huybrechts", "Huybrechts KF, Palmsten K, Avorn J, et al. Antidepressant use in pregnancy and the risk of cardiac "
                       "defects. N Engl J Med 2014;370(25):2397-2407"),
    "katona2012": ("Katona", "Katona C, Hansen T, Olsen CK. A randomized, double-blind, placebo-controlled, duloxetine-referenced, "
                   "fixed-dose study comparing the efficacy and safety of Lu AA21004 [vortioxetine] in elderly patients with major "
                   "depressive disorder. Int Clin Psychopharmacol 2012;27(4):215-223"),
    "kelly2010": ("Kelly", "Kelly CM, Juurlink DN, Gomes T, et al. Selective serotonin reuptake inhibitors and breast cancer mortality in "
                  "women receiving tamoxifen: a population based cohort study. BMJ 2010;340:c693"),
    "khalilian2021": ("Khalilian", "Khalilian A, Ahmadimoghaddam D, Saki S, et al. A randomized, double-blind, placebo-controlled study to "
                      "assess efficacy of mirtazapine for the treatment of diarrhea predominant irritable bowel syndrome. Biopsychosoc "
                      "Med 2021;15(1):3"),
    "laporte2017": ("Laporte", "Laporte S, Chapelle C, Caillet P, et al. Bleeding risk under selective serotonin reuptake inhibitor (SSRI) "
                    "antidepressants: a meta-analysis of observational studies. Pharmacol Res 2017;118:19-32"),
    "larsen2015": ("Larsen", "Larsen ER, Damkier P, Pedersen LH, et al. Use of psychotropic drugs during pregnancy and breast-feeding. Acta "
                   "Psychiatr Scand 2015;132(Suppl 445):1-28"),
    "lenze2015": ("Lenze 2015", "Lenze EJ, Mulsant BH, Blumberger DM, et al. Efficacy, safety, and tolerability of augmentation "
                  "pharmacotherapy with aripiprazole for treatment-resistant depression in late life: a randomised, double-blind, "
                  "placebo-controlled trial. Lancet 2015;386(10011):2404-2412"),
    "lenze2023": ("Lenze 2023", "Lenze EJ, Mulsant BH, Roose SP, et al. Antidepressant augmentation versus switch in treatment-resistant "
                  "geriatric depression (OPTIMUM). N Engl J Med 2023;388(12):1067-1079"),
    "lustman2006": ("Lustman", "Lustman PJ, Clouse RE, Nix BD, et al. Sertraline for prevention of depression recurrence in diabetes "
                    "mellitus: a randomized, double-blind, placebo-controlled trial. Arch Gen Psychiatry 2006;63(5):521-529"),
    "mcelroy2000": ("McElroy 2000", "McElroy SL, Casuto LS, Nelson EB, et al. Placebo-controlled trial of sertraline in the treatment of "
                    "binge eating disorder. Am J Psychiatry 2000;157(6):1004-1006"),
    "mcelroy2003": ("McElroy 2003", "McElroy SL, Hudson JI, Malhotra S, et al. Citalopram in the treatment of binge-eating disorder: a "
                    "placebo-controlled trial. J Clin Psychiatry 2003;64(7):807-813"),
    "mcintyre2014": ("McIntyre RS", "McIntyre RS, Lophaven S, Olsen CK. A randomized, double-blind, placebo-controlled study of vortioxetine "
                     "on cognitive function in depressed adults. Int J Neuropsychopharmacol 2014;17(10):1557-1567"),
    "mcintyre2014fm": ("McIntyre A", "McIntyre A, Paisley D, Kouassi E, Gendron A. Quetiapine fumarate extended-release for the treatment "
                       "of major depression with comorbid fibromyalgia syndrome: a double-blind, randomized, placebo-controlled study. "
                       "Arthritis Rheumatol 2014;66(2):451-461"),
    "milano2004": ("Milano", "Milano W, Petrella C, Sabatino C, Capasso A. Treatment of bulimia nervosa with sertraline: a randomized "
                   "controlled trial. Adv Ther 2004;21(4):232-237"),
    "montejo2019": ("Montejo", "Montejo AL, Prieto N, de Alarcón R, et al. Management strategies for antidepressant-related sexual "
                    "dysfunction: a clinical approach. J Clin Med 2019;8(10):1640"),
    "morgan2005": ("Morgan", "Morgan JC, Sethi KD. Drug-induced tremors. Lancet Neurol 2005;4(12):866-876"),
    "muhonen2008": ("Muhonen", "Muhonen LH, Lönnqvist J, Juva K, Alho H. Double-blind, randomized comparison of memantine and escitalopram "
                    "for the treatment of major depressive disorder comorbid with alcohol dependence. J Clin Psychiatry 2008;69(3):392-399"),
    "mullish2014": ("Mullish", "Mullish BH, Kabir MS, Thursz MR, Dhar A. Review article: depression and the use of antidepressants in "
                    "patients with chronic liver disease or liver transplantation. Aliment Pharmacol Ther 2014;40(8):880-892"),
    "nelson2017": ("Nelson", "Nelson JC, Spyker DA. Morbidity and mortality associated with medications used in the treatment of depression: "
                   "an analysis of cases reported to U.S. poison control centers, 2000-2014. Am J Psychiatry 2017;174(5):438-450"),
    "pahwa2003": ("Pahwa", "Pahwa R, Lyons KE. Mirtazapine in essential tremor: a double-blind, placebo-controlled pilot study. Mov Disord "
                  "2003;18(5):584-587"),
    "patkar2007": ("Patkar", "Patkar AA, Masand PS, Krulewicz S, et al. A randomized, controlled, trial of controlled release paroxetine in "
                   "fibromyalgia. Am J Med 2007;120(5):448-454"),
    "petimar2024": ("Petimar", "Petimar J, Young JG, Yu H, et al. Medication-induced weight change across common antidepressant treatments: "
                    "a target trial emulation study. Ann Intern Med 2024;177(8):993-1003"),
    "pettinati2000": ("Pettinati", "Pettinati HM, Volpicelli JR, Kranzler HR, et al. Sertraline treatment for alcohol dependence: interactive "
                      "effects of medication and alcoholic subtype. Alcohol Clin Exp Res 2000;24(7):1041-1049"),
    "popova2019": ("Popova", "Popova V, Daly EJ, Trivedi M, et al. Efficacy and safety of flexibly dosed esketamine nasal spray combined "
                   "with a newly initiated oral antidepressant in treatment-resistant depression: a randomized double-blind "
                   "active-controlled study (TRANSFORM-2). Am J Psychiatry 2019;176(6):428-438"),
    "quinn2014": ("Quinn", "Quinn GR, Singer DE, Chang Y, et al. Effect of selective serotonin reuptake inhibitors on bleeding risk in "
                  "patients with atrial fibrillation taking warfarin. Am J Cardiol 2014;114(4):583-586"),
    "raskin2007": ("Raskin", "Raskin J, Wiltse CG, Siegal A, et al. Efficacy of duloxetine on cognition, depression, and pain in elderly "
                   "patients with major depressive disorder: an 8-week, double-blind, placebo-controlled trial. Am J Psychiatry "
                   "2007;164(6):900-909"),
    "reefhuis2015": ("Reefhuis", "Reefhuis J, Devine O, Friedman JM, Louik C, Honein MA. Specific SSRIs and birth defects: bayesian "
                     "analysis to interpret new data in the context of previous reports. BMJ 2015;351:h3190"),
    "rowbotham2004": ("Rowbotham", "Rowbotham MC, Goli V, Kunz NR, Lei D. Venlafaxine extended release in the treatment of painful diabetic "
                      "neuropathy: a double-blind, placebo-controlled study. Pain 2004;110(3):697-706"),
    "serretti2009": ("Serretti 2009", "Serretti A, Chiesa A. Treatment-emergent sexual dysfunction related to antidepressants: a "
                     "meta-analysis. J Clin Psychopharmacol 2009;29(3):259-266"),
    "serretti2010": ("Serretti 2010", "Serretti A, Mandelli L. Antidepressants and body weight: a comprehensive review and meta-analysis. "
                     "J Clin Psychiatry 2010;71(10):1259-1272"),
    "skljarevski2010": ("Skljarevski", "Skljarevski V, Zhang S, Desaiah D, et al. Duloxetine versus placebo in patients with chronic low "
                        "back pain: a 12-week, fixed-dose, randomized, double-blind trial. J Pain 2010;11(12):1282-1290"),
    "thase2015": ("Thase 2015", "Thase ME, Youakim JM, Skuban A, et al. Efficacy and safety of adjunctive brexpiprazole 2 mg in major "
                  "depressive disorder: a phase 3, randomized, placebo-controlled study in patients with inadequate response to "
                  "antidepressants. J Clin Psychiatry 2015;76(9):1224-1231"),
    "thase2016": ("Thase 2016", "Thase ME, Gommoll C, Chen C, Kramer K, Sambunaris A. Effects of levomilnacipran extended-release on "
                  "motivation/energy and functioning in adults with major depressive disorder. Int Clin Psychopharmacol 2016;31(6):332-340"),
    "verbeeck2017": ("Verbeeck", "Verbeeck W, Bekkering GE, Van den Noortgate W, Kramers C. Bupropion for attention deficit hyperactivity "
                     "disorder (ADHD) in adults. Cochrane Database Syst Rev 2017;10:CD009504"),
    "voican2014": ("Voican", "Voican CS, Corruble E, Naveau S, Perlemuter G. Antidepressant-induced liver injury: a review for clinicians. "
                   "Am J Psychiatry 2014;171(4):404-415"),
    "volpe2008": ("Volpe", "Volpe FM. An 8-week, open-label trial of duloxetine for comorbid major depressive disorder and chronic headache. "
                  "J Clin Psychiatry 2008;69(9):1449-1454"),
    "vulink2005": ("Vulink", "Vulink NC, Denys D, Westenberg HG. Bupropion for patients with obsessive-compulsive disorder: an open-label, "
                   "fixed-dose study. J Clin Psychiatry 2005;66(2):228-230"),
    "wagner2003": ("Wagner", "Wagner KD, Ambrosini P, Rynn M, et al. Efficacy of sertraline in the treatment of children and adolescents "
                   "with major depressive disorder: two randomized controlled trials. JAMA 2003;290(8):1033-1041"),
    "yoon2006": ("Yoon", "Yoon SJ, Pae CU, Kim DJ, et al. Mirtazapine for patients with alcohol dependence and comorbid depressive "
                 "disorders: a multicentre, open label study. Prog Neuropsychopharmacol Biol Psychiatry 2006;30(7):1196-1201"),
    "young2013": ("Young", "Young WB, Bradley KC, Anjum MW, Gebeline-Myers C. Duloxetine prophylaxis for episodic migraine in persons "
                  "without depression: a prospective study. Headache 2013;53(9):1430-1437"),
    "zivin2013": ("Zivin", "Zivin K, Pfeiffer PN, Bohnert AS, et al. Evaluation of the FDA warning against prescribing citalopram at doses "
                  "exceeding 40 mg. Am J Psychiatry 2013;170(6):642-650"),
    # ------------------------------------------------------------ ajouts de décembre 2026 (revue externe des données)
    "canmat_toc2025": ("Van Ameringen", "Van Ameringen M, Fineberg NA, Ravindran A, et al. Canadian Network for Mood and Anxiety Treatments "
                       "(CANMAT) and International College of Obsessive-Compulsive Spectrum Disorders (ICOCS) 2025 international guidelines "
                       "for the management of patients with obsessive-compulsive disorder. J Psychiatr Res 2026;199:404-488"),
    "neupsig2025": ("Soliman", "Soliman N, Moisset X, Ferraro MC, et al. Pharmacotherapy and non-invasive neuromodulation for neuropathic "
                    "pain: a systematic review and meta-analysis. Lancet Neurol 2025;24(5):413-428"),
    "mono_duloxetine": ("Monographie Duloxetine", M + " — Duloxetine (duloxétine, capsules à libération retardée). Laboratoire Riva Inc.; "
                        "révision du 8 avril 2025 (Cymbalta, la marque de référence, a été retirée du marché canadien en 2024)"),
    "mono_zyban": ("Monographie Zyban", M + " — Zyban (bupropion à libération prolongée, aide à l'abandon du tabac). Bausch Health, Canada "
                   "Inc.; 5 décembre 2023"),
    "bykov2017": ("Bykov", "Bykov K, Schneeweiss S, Donneyong MM, et al. Impact of an interaction between clopidogrel and selective serotonin "
                  "reuptake inhibitors. Am J Cardiol 2017;119(4):651-657"),
    "cohen2026": ("Cohen", "Cohen S, Ostinelli E, Takamiya A, et al. Comparative efficacy and tolerability of pharmacological interventions "
                  "for the acute treatment of obsessive-compulsive disorder across the lifespan: a systematic review and network "
                  "meta-analysis. Lancet Psychiatry 2026;13(12):1021-1031"),
    "dong2017": ("Dong", "Dong YH, Bykov K, Choudhry NK, et al. Clinical outcomes of concomitant use of warfarin and selective serotonin "
                 "reuptake inhibitors: a multidatabase observational cohort study. J Clin Psychopharmacol 2017;37(2):200-209"),
    "donneyong2016": ("Donneyong", "Donneyong MM, Bykov K, Bosco-Levy P, et al. Risk of mortality with concomitant use of tamoxifen and "
                      "selective serotonin reuptake inhibitors: multi-database cohort study. BMJ 2016;354:i5014"),
    "ford2018": ("Ford", "Ford AC, Moayyedi P, Chey WD, et al. American College of Gastroenterology monograph on management of irritable "
                 "bowel syndrome. Am J Gastroenterol 2018;113(Suppl 2):1-18"),
    "gastaldon2022": ("Gastaldon", "Gastaldon C, Schoretsanitis G, Arzenton E, et al. Withdrawal syndrome following discontinuation of 28 "
                      "antidepressants: pharmacovigilance analysis of 31,688 reports from the WHO spontaneous reporting database. Drug Saf "
                      "2022;45(12):1539-1549"),
    "gheysens2024": ("Gheysens", "Gheysens T, Van Den Eede F, De Picker L. The risk of antidepressant-induced hyponatremia: a meta-analysis of "
                     "antidepressant classes and compounds. Eur Psychiatry 2024;67(1):e20"),
    "haque2016": ("Haque", "Haque R, Shi J, Schottinger JE, et al. Tamoxifen and antidepressant drug interaction in a cohort of 16,887 breast "
                  "cancer survivors. J Natl Cancer Inst 2016;108(3):djv337"),
    "kalfas2025": ("Kalfas", "Kalfas M, Tsapekos D, Butler M, et al. Incidence and nature of antidepressant discontinuation symptoms: a "
                   "systematic review and meta-analysis. JAMA Psychiatry 2025;82(9):896-904"),
    "lembo2022": ("Lembo", "Lembo A, Sultan S, Chang L, et al. AGA clinical practice guideline on the pharmacological management of irritable "
                  "bowel syndrome with diarrhea. Gastroenterology 2022;163(1):137-151"),
    "ornello2025": ("Ornello", "Ornello R, Caponnetto V, Ahmed F, et al. Evidence-based guidelines for the pharmacological treatment of "
                    "migraine. Cephalalgia 2025;45(4):3331024241305381"),
    "papakostas2008": ("Papakostas", "Papakostas GI, Fava M, Thase ME. Treatment of SSRI-resistant depression: a meta-analysis comparing "
                       "within- versus across-class switches. Biol Psychiatry 2008;63(7):699-704"),
    "pettinati2010": ("Pettinati 2010", "Pettinati HM, Oslin DW, Kampman KM, et al. A double-blind, placebo-controlled trial combining "
                      "sertraline and naltrexone for treating co-occurring depression and alcohol dependence. Am J Psychiatry "
                      "2010;167(6):668-675"),
    "pillinger2025": ("Pillinger", "Pillinger T, Arumuham A, McCutcheon RA, et al. The effects of antidepressants on cardiometabolic and other "
                      "physiological parameters: a systematic review and network meta-analysis. Lancet 2025;406(10515):2063-2077"),
    "rahman2024": ("Rahman", "Rahman AA, Platt RW, Beradid S, et al. Concomitant use of selective serotonin reuptake inhibitors with oral "
                   "anticoagulants and risk of major bleeding. JAMA Netw Open 2024;7(3):e243208"),
    "rush2006": ("Rush", "Rush AJ, Trivedi MH, Wisniewski SR, et al. Bupropion-SR, sertraline, or venlafaxine-XR after failure of SSRIs for "
                 "depression. N Engl J Med 2006;354(12):1231-1242"),
}


def tri(k):
    import unicodedata
    s = unicodedata.normalize("NFD", REFS[k][0]).encode("ascii", "ignore").decode().lower()
    return s


def ordre_alpha(cles=None):
    """Ordre alphabétique, le tableau d'origine (Eric Teboul, mai 2017) en premier."""
    cles = list(REFS) if cles is None else list(cles)
    return sorted(cles, key=lambda k: (k != ORIGINE, tri(k)))
