# -*- coding: utf-8 -*-
"""Guide détaillé 2026 du tableau anxiété (HTML -> PDF). Parties : méthode et sources, structure et règles de cotation,
[tableau inséré], justification ligne par ligne, principes de prescription, fiches posologiques, récapitulatif, références."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import data, refs, fiches

OUT = os.environ.get("ANX_TMP") or os.path.join(tempfile.gettempdir(), "anxiete-guide")   # fichiers intermédiaires
os.makedirs(OUT, exist_ok=True)
e = lambda s: html.escape(s, quote=True)

ORDRE = refs.ordre_alpha()
NUM = {k: i + 1 for i, k in enumerate(ORDRE)}
COL = {c["id"]: c for c in data.COLS}
SITE = "https://www.morand.org"


def nom(i):
    return COL[i]["dci"]


def cites(cles):
    return "[" + ", ".join(str(n) for n in sorted(NUM[k] for k in cles)) + "]"


def resume_cotes(c):
    parts = []
    for sym, cls in (("OO", "av"), ("O", "av"), ("X", "de"), ("XX", "de")):
        ids = [i for i in data.IDS if c.get(i, "").split()[:1] == [sym]]
        if ids:
            noms = []
            for i in ids:
                ren = c[i].split()[1:]
                noms.append(e(nom(i)) + (f"<sup>{','.join(ren)}</sup>" if ren else ""))
            parts.append(f'<b class="{cls}">{sym}</b> : ' + ", ".join(noms))
    seuls = [i for i in data.IDS if c.get(i) and c[i].split()[0] not in ("O", "OO", "X", "XX")]
    if seuls:
        parts.append("renvoi seul : " + ", ".join(f"{e(nom(i))}<sup>{c[i]}</sup>" for i in seuls))
    return " &nbsp;·&nbsp; ".join(parts) if parts else "aucune cote"


LIGNES = [l for g in data.GROUPES for l in g["lignes"]]
S = dict(lignes=len(LIGNES), mol=len(data.IDS), cases=sum(1 for l in LIGNES for i in data.IDS if l["c"].get(i)),
         tot=len(LIGNES) * len(data.IDS), refs=len(ORDRE))
PAR_BLOC = {b: [i for i in data.IDS if COL[i]["bloc"] == b] for b in data.BLOCS}


def liste(ids):
    return ", ".join(e(nom(i)) for i in ids)


# ------------------------------------------------------------------ parties rédigées
def partie1():
    r = lambda *k: f' <span class="ref">{cites(k)}</span>'
    return f"""
<h1 id="p1"><span>1</span> Méthode et sources</h1>
<h2>1.1 Pourquoi un tableau distinct de celui des antidépresseurs</h2>
<p>Le tableau des antidépresseurs vise la dépression majeure. Sans dépression, le choix d'un traitement anxiolytique obéit à d'autres
règles : les molécules de 1re intention ne sont pas les mêmes d'un trouble à l'autre (la prégabaline est de 1re intention dans le TAG
et l'anxiété sociale, mais pas dans le trouble panique; le citalopram n'est pas recommandé dans le TSPT); certains agents n'ont de
place que dans une situation précise (propranolol avant une performance, prazosine pour les cauchemars du TSPT, aripiprazole en
potentialisation dans le TOC); et les benzodiazépines, absentes du tableau de la dépression, sont de 2e intention dans plusieurs
troubles anxieux, à court terme, mais à éviter dans le TSPT et le TOC{r('katzman2014', 'vadod2023', 'canmat_toc2025')}. Ce tableau
reprend donc la démarche du tableau de 2017, mais avec des colonnes et des lignes propres aux troubles anxieux.</p>

<h2>1.2 Ce qui est repris du tableau d'Eric Teboul M.D.</h2>
<p>Le tableau « Individualiser le traitement par antidépresseur » (Eric Teboul M.D., mai 2017){r(refs.ORIGINE)} a fourni la méthode
(croiser des molécules avec des caractéristiques du patient), la présentation (une page lettre en paysage, molécules en colonnes,
caractéristiques en lignes regroupées par thème) et la légende (O avantageux, X désavantageux). Les règles de cotation explicites, le
lien entre chaque ligne et ses références et les fiches posologiques sont ceux du tableau des antidépresseurs 2026. Les lignes communes
aux deux tableaux (surdose, poids, troubles sexuels, oublis, alcool, interactions, comorbidités médicales, situations spéciales) en
reprennent les cotes pour les antidépresseurs, complétées pour les nouvelles molécules.</p>

<h2>1.3 Sources</h2>
<table class="std">
<thead><tr><th>Source</th><th>Usage dans le tableau</th></tr></thead>
<tbody>
<tr><td><b>Lignes directrices canadiennes sur les troubles anxieux, le TSPT et le TOC</b> (Katzman 2014){r('katzman2014')}</td><td>rang
de chaque molécule (1re, 2e, 3e intention, non recommandé) dans le TAG, le trouble panique, l'anxiété sociale et le TSPT; place des
benzodiazépines; durée du traitement</td></tr>
<tr><td><b>CANMAT/ICOCS 2025</b>, TOC{r('canmat_toc2025')}</td><td>ligne TOC : 6 ISRS en 1re intention, clomipramine en 2e; doses élevées;
potentialisation par aripiprazole ou rispéridone; évaluation à 12 semaines</td></tr>
<tr><td><b>VA/DoD 2023</b>, TSPT{r('vadod2023')}</td><td>ligne TSPT : paroxétine, sertraline, venlafaxine (forte recommandation);
benzodiazépines (forte recommandation contre); prazosine pour les cauchemars</td></tr>
<tr><td><b>WFSBP 2023</b>, troubles anxieux{r('wfsbp2023')}</td><td>confirmation des rangs de Katzman 2014 (aucune mise à jour canadienne
depuis); quétiapine en 3e intention dans le TAG; place restreinte des benzodiazépines</td></tr>
<tr><td><b>Ligne directrice conjointe sur la diminution des benzodiazépines</b> (Brunner 2025){r('brunner2025')}</td><td>rythme de
diminution des benzodiazépines (fiches); lorazépam à privilégier pendant l'allaitement</td></tr>
<tr><td><b>CANMAT 2024</b>, périnatalité{r('canmat2024')}</td><td>lignes grossesse et allaitement (TAG, TOC, TSPT)</td></tr>
<tr><td><b>Monographies canadiennes</b> (lues en décembre 2026)</td><td>indications, doses, contre-indications (cotes XX), mises en garde
encadrées des benzodiazépines et de la buspirone</td></tr>
<tr><td>Méta-analyses et essais ciblés</td><td>TAG (Slee 2019, Kopcalic 2025, Chessick 2006, Guaiana 2010), propranolol (Steenen 2016,
Archer 2025), benzodiazépines dans le TSPT (Guina 2015), prazosine (Raskind 2018, Reist 2021, Mendes 2025), TOC (Cohen 2026), potentialisation dans le TOC (Bloch 2006), surdose d'alprazolam (Isbister 2004),
mésusage de la prégabaline (Evoy 2017, Gomes 2018), conduite automobile (Rapoport 2009), déprescription des benzodiazépines (Pottie
2018, Brunner 2025), hyponatrémie (Gheysens 2024), personne âgée (critères de Beers 2023), enfant et adolescent (Walter 2020, Walkup 2008)</td></tr>
</tbody></table>

<h2>1.4 Limites</h2>
<ol class="limites">
<li><b>Lignes directrices canadiennes de 2014.</b> Elles demeurent la référence nationale pour le TAG, le trouble panique et l'anxiété
sociale; les sources plus récentes (CANMAT/ICOCS 2025 pour le TOC, VA/DoD 2023 pour le TSPT, CANMAT 2024 en périnatalité) les complètent
ou les remplacent là où elles existent. Quand elles divergent, la source la plus récente l'emporte (p. ex. fluoxétine dans le TSPT : 1re
intention en 2014, données insuffisantes selon VA/DoD 2023, d'où O).</li>
<li><b>Anxiété non spécifiée.</b> Aucune ligne directrice ne traite l'anxiété sous le seuil du TAG ou l'anxiété mixte : les cotes du
TAG servent de repère, après la psychothérapie.</li>
<li><b>Usage hors indication.</b> Plusieurs molécules recommandées n'ont pas d'indication anxieuse au Canada (renvoi f) : citalopram,
vortioxétine, mirtazapine, prégabaline, quétiapine XR, propranolol, prazosine, aripiprazole et clonazépam.</li>
<li><b>Comparaisons directes rares.</b> Les cotes O et OO traduisent surtout le rang dans les lignes directrices, fondé sur des essais
contre placebo; elles ne signifient pas qu'une molécule cotée OO est plus efficace qu'une autre cotée OO.</li>
<li><b>Comorbidités et interactions.</b> Ces lignes reposent sur les monographies et sur le tableau des antidépresseurs; pour les
molécules ajoutées (prégabaline, buspirone, hydroxyzine, benzodiazépines, propranolol, prazosine), une case vide signifie le plus
souvent qu'aucune donnée ne justifie un avantage ou un désavantage.</li>
</ol>
"""


def partie2():
    blocs = [
        ("ad", "Antidépresseurs (bleu)", "traitement de fond de 1re intention dans tous les troubles (ISRS, IRSN); clomipramine pour le TOC "
                                          "et le trouble panique (2e intention)"),
        ("anx", "Autres anxiolytiques de fond (vert)", "prégabaline (1re intention dans le TAG et l'anxiété sociale); buspirone, "
                                                        "hydroxyzine et quétiapine XR (2e intention dans le TAG)"),
        ("situ", "Appoint ou usage ciblé (jaune)", "proposés seulement dans leur situation : performance (propranolol), cauchemars du "
                                                    "TSPT (prazosine), réponse partielle à un ISRS (aripiprazole)"),
        ("bzd", "Benzodiazépines : court terme (bleu foncé)", "2e intention à court terme dans le TAG, le trouble panique et l'anxiété "
                                                              "sociale; à éviter dans le TSPT et le TOC (renvoi g)"),
    ]
    tr = "".join(f"<tr><td><b>{t}</b></td><td>{liste(PAR_BLOC[b])}</td><td>{e(p)}</td></tr>" for b, t, p in blocs)
    grp = "".join(f"<li><b>{e(g['titre'].capitalize())}</b> ({len(g['lignes'])} lignes)</li>" for g in data.GROUPES)
    return f"""
<h1 id="p2"><span>2</span> Structure du tableau et règles de cotation</h1>
<h2>2.1 {S['mol']} molécules en quatre blocs</h2>
<table class="std blocs">
<thead><tr><th>Bloc</th><th>Molécules</th><th>Place</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">Les marques Prozac® et Cymbalta® ont été retirées du marché canadien en 2024 : fluoxétine et duloxétine en version générique
seulement (renvoi e). Toutes les molécules du tableau sont commercialisées au Canada en décembre 2026 et inscrites à la Liste des
médicaments de la RAMQ, à la liste régulière (aucune n'est un médicament d'exception) : elles sont remboursées même hors indication, au
prix du générique le moins cher. Vérifier la Liste en vigueur avant de prescrire.</p>

<h2>2.2 Molécules volontairement exclues</h2>
<ul>
<li><b>Imipramine</b> (2e intention dans le TAG et le trouble panique) et <b>phénelzine</b> (2e intention dans l'anxiété sociale et le
TSPT) : profil de sécurité moins favorable (toxicité en surdose, effets anticholinergiques; restrictions alimentaires et interactions de
l'IMAO). La clomipramine est conservée pour le TOC.</li>
<li><b>Bupropion</b> (2e intention dans le TAG selon des données limitées; 3e intention ailleurs), <b>gabapentine</b> (2e intention dans
l'anxiété sociale), <b>moclobémide</b>, <b>trazodone</b> et autres agents de 3e intention : place marginale dans le traitement de
fond.</li>
<li><b>Agomélatine</b> (1re intention dans le TAG) : non commercialisée au Canada. <b>Desvenlafaxine, lévomilnacipran,
vilazodone</b> : sans place établie dans les troubles anxieux selon les lignes directrices citées.</li>
<li><b>Autres antipsychotiques</b> : la rispéridone, de même rang que l'aripiprazole en potentialisation dans le TOC, est mentionnée au
renvoi j; l'olanzapine et les autres ne sont pas retenus.</li>
<li><b>Cannabis et cannabinoïdes</b> : forte recommandation contre dans le TSPT (VA/DoD 2023); hors du cadre du tableau.</li>
</ul>

<h2>2.3 {S['lignes']} lignes en cinq groupes</h2>
<ul>{grp}</ul>
<p>Les lignes du premier groupe décrivent le trouble anxieux (TAG ou anxiété non spécifiée, trouble panique, anxiété sociale, TSPT,
TOC) et les situations qui appellent un agent ciblé (performance, cauchemars, potentialisation, soulagement rapide). Les autres groupes
reprennent la structure du tableau des antidépresseurs. Sur les {S['tot']} cases du tableau, {S['cases']} sont cotées.</p>

<h2>2.4 Règles de cotation</h2>
<table class="std regles">
<tbody>
<tr><td><b class="av">OO</b></td><td>pour un trouble anxieux : traitement de <b>1re intention</b> (Katzman 2014; CANMAT/ICOCS 2025 pour le
TOC; recommandation forte de VA/DoD 2023 pour le TSPT). Ailleurs : avantage net appuyé par des lignes directrices ou des ECR; en
périnatalité, 1re intention selon CANMAT 2024.</td></tr>
<tr><td><b class="av">O</b></td><td>trouble anxieux : <b>2e intention</b>; ailleurs : avantage probable ou données favorables plus
limitées.</td></tr>
<tr><td>(vide)</td><td>neutre, 3e intention, ou données insuffisantes pour trancher (en grossesse et en allaitement, des données insuffisantes valent un X : préférer un agent mieux documenté).</td></tr>
<tr><td><b class="de">X</b></td><td>désavantage (effet indésirable, interaction ou donnée défavorable), ou « non recommandé » par les
lignes directrices; prudence ou ajustement de dose requis.</td></tr>
<tr><td><b class="de">XX</b></td><td><b>contre-indiqué</b> selon la monographie canadienne, recommandation forte contre d'une ligne directrice, ou risque grave et irréversible pour ce patient (p. ex. benzodiazépines dans le TSPT; clomipramine en cas de risque de surdose). Un désavantage, même marqué (gain de poids, sédation, interactions), est coté X.</td></tr>
</tbody></table>

<h2>2.5 Comment lire le tableau</h2>
<ul>
<li>Repérer d'abord la ligne du trouble anxieux : seules les molécules cotées O ou OO sur cette ligne sont des choix de fond; les
benzodiazépines ne sont qu'un appoint de courte durée.</li>
<li>Parcourir ensuite les lignes qui décrivent le patient et écarter les molécules marquées X ou XX; un XX exclut la molécule.</li>
<li>Les agents du bloc jaune ne s'envisagent que lorsque leur situation est présente (renvois h, i et j).</li>
<li>En présence d'une dépression majeure, utiliser le tableau des antidépresseurs (<a href="{SITE}/antidepresseurs/">www.morand.org/antidepresseurs/</a>).</li>
</ul>
"""


def partie4():
    o = ['<h1 id="p4"><span>4</span> Justification ligne par ligne</h1>',
         '<p class="intro">Pour chaque ligne : la cotation, la justification et les références (numéros de la liste finale).</p>']
    for g in data.GROUPES:
        o.append(f'<h2 class="grp">{e(g["titre"])}</h2>')
        for l in g["lignes"]:
            ren = data.RENVOI_LIBELLE.get(l["id"])
            o.append('<div class="ligne">')
            o.append(f'<h3>{e(l["libelle"])}{f"<sup>{ren}</sup>" if ren else ""}</h3>')
            o.append(f'<p class="cotes"><span class="et">Cotation</span> {resume_cotes(l["c"])}</p>')
            o.append(f'<p class="just">{e(l["just"])} <span class="ref">{cites(l["refs"])}</span></p>')
            o.append('</div>')
    return "\n".join(o)


def partie5():
    r = lambda *k: f' <span class="ref">{cites(k)}</span>'
    return f"""
<h1 id="p5"><span>5</span> Principes de prescription</h1>
<p class="intro">Synthèse des lignes directrices citées. Les doses propres à chaque molécule sont dans les fiches de la partie 6.</p>

<h2>5.1 Avant de commencer</h2>
<ul>
<li>Préciser le trouble (TAG, trouble panique, anxiété sociale, TSPT, TOC) et sa gravité; <b>rechercher une dépression majeure</b>
(si présente, utiliser le tableau des antidépresseurs), une bipolarité, un trouble lié à l'alcool ou à une substance, et le risque
suicidaire{r('katzman2014')}.</li>
<li>Écarter une cause médicale ou toxique (hyperthyroïdie, arythmie, caféine, stimulants, sevrage d'alcool ou de benzodiazépine).</li>
<li><b>La psychothérapie est un traitement de 1re intention</b> : TCC dans le TAG, le trouble panique et l'anxiété sociale, au même rang
que les médicaments; psychothérapie axée sur le trauma, préférée aux médicaments dans le TSPT; exposition avec prévention de la réponse
dans le TOC{r('katzman2014', 'vadod2023', 'canmat_toc2025')}.</li>
<li>Faire le bilan des médicaments (opioïdes, CYP2D6, CYP3A4, anticoagulants), de l'alcool, des comorbidités (respiratoires, cœur, foie,
rein, glaucome) et du projet de grossesse.</li>
<li>Expliquer le délai d'action (2 à 6 semaines pour les antidépresseurs, plus long dans le TOC), la nervosité possible au début, et
l'importance de ne pas cesser brusquement.</li>
</ul>

<h2>5.2 Choisir et amorcer</h2>
<ul>
<li>Un ISRS ou un IRSN est le traitement de fond de 1re intention dans tous les troubles du tableau; la prégabaline l'est aussi dans le
TAG et l'anxiété sociale{r('katzman2014', 'slee2019')}.</li>
<li>Retenir les molécules cotées O ou OO pour le trouble, écarter celles marquées X ou XX pour les caractéristiques du patient, puis tenir
compte d'une réponse antérieure, de la préférence du patient et du coût.</li>
<li><b>Débuter bas</b> (plus bas qu'en dépression, surtout dans le trouble panique, où la nervosité du début de traitement est mal
tolérée), puis augmenter aux 1 à 2 semaines sur 4 à 6 semaines jusqu'à la dose efficace{r('katzman2014')}.</li>
<li>Juger de l'effet après un essai adéquat : dose efficace pendant au moins 6 à 8 semaines; dans le TOC, 12 semaines à la dose maximale
tolérée{r('canmat_toc2025')}.</li>
</ul>

<h2>5.3 Benzodiazépines</h2>
<ul>
<li><b>Court terme</b>, en doses régulières plutôt qu'au besoin : pendant les premières semaines d'un ISRS (le temps qu'il agisse) ou lors
d'une crise. Dans le trouble panique, ajouter du clonazépam au début d'un ISRS accélère la réponse, sans avantage après quelques
semaines{r('katzman2014', 'goddard2001', 'pollack2003')}.</li>
<li><b>À éviter dans le TSPT</b> (recommandation forte contre : pas d'efficacité, risque accru de TSPT après un trauma, mésusage) et
<b>dans le TOC</b> (clonazépam non recommandé){r('vadod2023', 'guina2015', 'katzman2014')}.</li>
<li>Contre-indiquées ou à éviter avec les opioïdes, l'alcool, l'apnée du sommeil ou l'insuffisance respiratoire grave, et chez la personne
âgée (chutes, fractures, troubles cognitifs){r('beers2023')}. Risque d'accident de la route accru{r('rapoport2009')}.</li>
<li>L'alprazolam est plus toxique en surdose que les autres benzodiazépines; le lorazépam et l'oxazépam (sans métabolite actif,
glucuroconjugués) sont préférés en insuffisance hépatique et chez la personne âgée lorsqu'une benzodiazépine est inévitable{r('isbister2004')}.</li>
<li>Première ordonnance d'au plus une semaine, sans renouvellement automatique (monographies); prévoir dès le départ la durée et le plan
d'arrêt.</li>
<li><b>Arrêt</b> : diminuer de 5 à 10 % toutes les 2 à 4 semaines, sans dépasser en général 25 % toutes les 2 semaines, plus lentement
en fin de sevrage; éviter chez la personne âgée le relais par une benzodiazépine à demi-vie longue{r('brunner2025')}. La TCC augmente les
chances de réussite{r('pottie2018')}.</li>
</ul>

<h2>5.4 Particularités de chaque trouble</h2>
<ul>
<li><b>TAG ou anxiété non spécifiée</b> : ISRS (escitalopram, sertraline, paroxétine), IRSN (venlafaxine XR, duloxétine) ou prégabaline.
Prégabaline : ajuster selon la fonction rénale; potentiel de mésusage, surtout chez les personnes ayant un trouble lié aux opioïdes, et
risque de décès accru en association avec les opioïdes{r('evoy2017', 'gomes2018')}. Buspirone : effet après 2 à 4 semaines, efficacité
limitée en pratique{r('chessick2006')}. Hydroxyzine : effet rapide, sédation, QT{r('guaiana2010')}.</li>
<li><b>Trouble panique</b> : ISRS ou venlafaxine XR, à faible dose au départ; benzodiazépine en appoint quelques semaines au besoin.
Buspirone et propranolol : non recommandés{r('katzman2014')}.</li>
<li><b>Anxiété sociale</b> : ISRS, venlafaxine XR ou prégabaline (efficace à 600 mg/j). Le propranolol n'est pas efficace dans l'anxiété
sociale généralisée; il se limite à l'anxiété de performance ponctuelle, avec une dose d'essai avant le jour J{r('katzman2014', 'steenen2016')}.</li>
<li><b>TSPT</b> : psychothérapie axée sur le trauma en priorité; médicaments : paroxétine, sertraline ou venlafaxine. Prazosine pour les
cauchemars (recommandation faible : un grand essai chez des vétérans a été négatif){r('vadod2023', 'raskind2018')}. Antipsychotiques en
potentialisation : recommandation faible contre.</li>
<li><b>TOC</b> : ISRS à dose souvent plus élevée que dans les autres troubles; clomipramine en 2e intention. Après deux essais d'ISRS ou
une réponse partielle : potentialisation par aripiprazole ou rispéridone (au moins 8 semaines), ou ISRS à dose élevée (sertraline
jusqu'à 400 mg, escitalopram jusqu'à 40 mg, avec ECG){r('canmat_toc2025', 'bloch2006')}.</li>
</ul>

<h2>5.5 Durée et arrêt du traitement de fond</h2>
<ul>
<li>Après la réponse, poursuivre <b>12 à 24 mois</b> pour la plupart des patients; dans le TOC, au moins 12 mois et souvent
indéfiniment{r('katzman2014', 'canmat_toc2025')}.</li>
<li>Diminuer graduellement sur plusieurs semaines ou mois; une réduction « hyperbolique » (baisses proportionnelles, de plus en plus
petites) a été proposée, mais n'a pas été évaluée dans des ECR{r('canmat2023', 'horowitz2019')}. Distinguer les symptômes d'arrêt
(quelques jours après une baisse) d'une rechute (semaines).</li>
</ul>

<h2>5.6 Situations spéciales</h2>
<ul>
<li><b>Enfant et adolescent</b> : TCC d'abord; si un médicament est requis, un ISRS (la sertraline associée à la TCC fait mieux que chacune
seule); surveiller les idées suicidaires en début de traitement; benzodiazépines non recommandées{r('walter2020', 'walkup2008')}.</li>
<li><b>Personne âgée</b> : éviter les benzodiazépines, l'hydroxyzine, la paroxétine et la clomipramine (effets anticholinergiques,
chutes); surveiller la natrémie avec les ISRS et les IRSN{r('beers2023', 'gheysens2024')}.</li>
<li><b>Grossesse et allaitement</b> : escitalopram et sertraline en 1re intention dans le TAG; citalopram, escitalopram, fluvoxamine et
sertraline dans le TOC; sertraline dans le TSPT. Paroxétine en 3e intention; données insuffisantes pour la buspirone et l'hydroxyzine
(contre-indiquée au 1er trimestre selon sa monographie). Éviter l'usage quotidien des benzodiazépines, surtout en fin de grossesse
(détresse respiratoire et somnolence du nouveau-né){r('canmat2024', 'mono_atarax')}.</li>
</ul>
"""


def fiche_html(i):
    c, f = COL[i], fiches.FICHES[i]
    rows = [("Classe", f["classe"]), ("Présentations", f["formes"]), ("Indications au Canada", f["indications"]),
            ("Dose de départ", f["depart"]), ("Augmentation", f["titration"]), ("Dose habituelle", f["habituelle"]),
            ("Dose maximale", f["max"]), ("Personne âgée", f["ages"]), ("Insuffisance hépatique", f["ih"]),
            ("Insuffisance rénale", f["ir"]), ("Administration", f["prise"]), ("Contre-indications et interactions", f["ci"]),
            ("Effets et surveillance", f["surveillance"]), ("Arrêt", f["arret"]), ("Couverture RAMQ", f["ramq"])]
    tr = "".join(f'<tr class="{"cle" if k in ("Dose de départ", "Augmentation", "Dose habituelle", "Dose maximale") else "ramq" if k == "Couverture RAMQ" else ""}">'
                 f'<th>{e(k)}</th><td>{e(v)}</td></tr>' for k, v in rows)
    bl = f' <span class="nv b-{c["bloc"]}">{e(data.BLOCS[c["bloc"]])}</span>'
    return (f'<div class="fiche f-{c["bloc"]}" id="f-{i}"><h3>{e(nom(i))} <span class="mq">{e(c["marque"])}</span>{bl}</h3>'
            f'<table class="ft"><tbody>{tr}</tbody></table><p class="fref">Sources : {cites(f["refs"])}</p></div>')


def partie6():
    o = ['<h1 id="p6"><span>6</span> Fiches posologiques</h1>',
         '<p class="intro">Adulte, troubles anxieux, TSPT et TOC. Doses quotidiennes sauf mention contraire. Sources : monographies '
         'canadiennes, Katzman 2014, CANMAT/ICOCS 2025, VA/DoD 2023 et protocole médical national de l\'INESSS. IH : insuffisance '
         'hépatique; IR : insuffisance rénale; ClCr : clairance de la créatinine; HS : au coucher; BID, TID, QID : deux, trois, quatre '
         'fois par jour. Couverture RAMQ : vérifiée en décembre 2026 dans l\'outil « Savoir si un médicament est couvert » '
         'de la RAMQ.</p>']
    o += [fiche_html(i) for i in data.IDS]
    return "\n".join(o)


def partie7():
    tr = "".join(f'<tr class="r-{COL[i]["bloc"]}"><th>{e(nom(i))}</th>' + "".join(f"<td>{e(x)}</td>" for x in fiches.RECAP[i]) + "</tr>"
                 for i in data.IDS)
    return f"""
<h1 id="p7"><span>7</span> Récapitulatif des doses</h1>
<table class="recap"><thead><tr><th>Molécule</th><th>Départ (âgé, IH, IR)</th><th>Paliers / délai minimal</th><th>Dose habituelle</th><th>Maximum</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">* TOC résistant, 2e intention, au-delà de la monographie (CANMAT/ICOCS 2025), avec ECG pour l'escitalopram. b : citalopram 20 mg
et escitalopram 10 mg au maximum après 65 ans, en insuffisance hépatique, chez les métaboliseurs lents du CYP2C19 ou avec un inhibiteur du
2C19. Propranolol : dose unique avant la situation. Prazosine : au coucher. Aripiprazole : en potentialisation d'un ISRS. Benzodiazépines :
court terme seulement. Voir les fiches pour les ajustements.</p>
"""


def references():
    lien = lambda k: (f'. <a href="{SITE}{refs.LIENS[k]}">www.morand.org{refs.LIENS[k]}</a>' if k in refs.LIENS else "")
    li = "".join(f'<li id="r{NUM[k]}">{e(refs.REFS[k][1])}{lien(k)}</li>' for k in ORDRE)
    return f'<h1 id="refs"><span>8</span> Références</h1><ol class="refs">{li}</ol>'


TITRES = ["Méthode et sources", "Structure du tableau et règles de cotation", "Le tableau 2026 et sa légende",
          "Justification ligne par ligne", "Principes de prescription", "Fiches posologiques", "Récapitulatif des doses", "Références"]


def sommaire():
    """Entrées du sommaire, avec les numéros de page calculés par fusion.py (pages.json) s'il existe."""
    titres = list(TITRES)
    titres[5] = f"Fiches posologiques des {S['mol']} molécules"
    titres[7] = f"Références ({S['refs']})"
    f = os.path.join(OUT, "pages.json")
    pg = json.load(open(f)) if os.path.exists(f) else {}
    return "\n".join(f'<li>{e(t)}<span class="pn">{pg.get(str(n), "")}</span></li>' for n, t in enumerate(titres, 1))


def couverture():
    return f"""
<section class="couv">
<p class="surtitre">Guide détaillé · version 2026</p>
<h1 class="titre">Individualiser le traitement<br>d'un trouble anxieux</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026</p>
<p class="resume">Choisir un traitement pharmacologique du trouble d'anxiété généralisée, du trouble panique, de l'anxiété sociale, du
TSPT ou du TOC, en l'absence de dépression majeure : méthode, règles de cotation, justification de chacune des {S['lignes']} lignes et
fiches posologiques des {S['mol']} molécules (antidépresseurs, autres anxiolytiques, agents ciblés et benzodiazépines).</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Méthode du tableau d'Eric Teboul M.D.</b> Ce guide et son tableau appliquent aux troubles anxieux la méthode, la
présentation et la légende du tableau « Individualiser le traitement par antidépresseur » d'Eric Teboul M.D. (mai 2017). Tableau original :
<a href="{SITE}{refs.TABLEAU_2017}">www.morand.org{refs.TABLEAU_2017}</a>. Dépression majeure : voir le tableau des antidépresseurs,
<a href="{SITE}/antidepresseurs/">www.morand.org/antidepresseurs/</a></p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les
monographies; vérifier la Liste des médicaments de la RAMQ en vigueur. Toutes les molécules sont commercialisées au Canada en décembre 2026.</p>
</section>
"""


CSS = """
@page { size: letter; margin: 16mm 15mm 18mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font: 10pt/1.42 Arial, "Liberation Sans", Helvetica, sans-serif; color: #111; margin: 0; }
h1 { font-size: 17pt; margin: 0 0 10px; padding: 6px 10px; background: #FFCC99; border-left: 6px solid #000; break-before: page; break-after: avoid; }
h1 span { display: inline-block; min-width: 1.4em; }
h2 { font-size: 12pt; margin: 14px 0 6px; padding-bottom: 2px; border-bottom: 2px solid #99CCFF; break-after: avoid; }
h2.grp { background: #FFCC99; border: 0; padding: 4px 8px; margin-top: 16px; font-size: 11pt; }
h3 { font-size: 10.5pt; margin: 0 0 3px; break-after: avoid; }
p { margin: 0 0 7px; } ul, ol { margin: 0 0 8px; padding-left: 20px; } li { margin: 0 0 4px; }
.intro { color: #333; font-style: italic; }
.note { font-size: 9pt; color: #333; }
.ref { color: #555; font-size: 8.5pt; white-space: nowrap; }
b.av { color: #0b5d1e; } b.de { color: #BE1F2C; }
sup { font-size: 7pt; color: #BE1F2C; }
a { color: #0B3D91; }
table { border-collapse: collapse; width: 100%; margin: 4px 0 10px; }
th, td { border: 1px solid #000; padding: 3px 5px; vertical-align: top; text-align: left; font-size: 9pt; }
thead th { background: #99CCFF; }
table.std tr, table.recap tr { break-inside: avoid; }
table.std td:first-child { width: 30%; } table.regles td:first-child { width: 9%; text-align: center; font-size: 11pt; }
table.blocs td:first-child { width: 22%; } table.blocs td:nth-child(2) { width: 36%; }
.limites li { margin-bottom: 5px; }
.ligne { border-left: 4px solid #99CCFF; padding: 4px 0 2px 9px; margin: 0 0 10px; break-inside: avoid; }
.ligne p { margin: 0 0 3px; }
.et { display: inline-block; min-width: 70px; font-size: 8pt; text-transform: uppercase; letter-spacing: .03em; color: #555; font-weight: bold; }
.cotes { background: #f3f9ff; padding: 2px 4px; }
.just { font-size: 9.3pt; text-align: justify; }
.fiche { break-inside: avoid; margin: 0 0 12px; }
.fiche h3 { background: #CCFFFF; border: 1px solid #000; border-bottom: 0; padding: 4px 8px; font-size: 11.5pt; margin: 0; }
.fiche.f-anx h3 { background: #D9F2C4; } .fiche.f-situ h3 { background: #FFF4BF; } .fiche.f-bzd h3 { background: #B8CCE4; }
.fiche h3 .mq { font-weight: normal; }
.fiche .nv { font-size: 8pt; font-weight: normal; background: #fff; border: 1px solid #000; padding: 1px 6px; margin-left: 6px; }
table.ft { margin: 0; } table.ft th { width: 24%; background: #f2f2f2; font-weight: bold; }
table.ft tr.cle th { background: #FFCC99; } table.ft tr.cle td { background: #fffaf3; font-weight: bold; }
table.ft tr.ramq th { background: #CCFFCC; }
.fref { font-size: 8.5pt; color: #555; margin-top: 2px; }
table.recap th, table.recap td { font-size: 8.8pt; } table.recap tbody th { background: #CCFFFF; width: 17%; }
table.recap tr.r-anx th { background: #D9F2C4; } table.recap tr.r-situ th { background: #FFF4BF; } table.recap tr.r-bzd th { background: #B8CCE4; }
ol.refs { font-size: 8.3pt; line-height: 1.32; padding-left: 26px; } ol.refs li { margin-bottom: 2px; break-inside: avoid; }
.couv { padding-top: 70px; }
.couv .surtitre { font-size: 11pt; text-transform: uppercase; letter-spacing: .08em; color: #333; margin-bottom: 6px; }
.couv .titre { font-size: 30pt; line-height: 1.12; background: #CCFFCC; border: 2px solid #000; border-left: 10px solid #000; padding: 18px 20px; break-before: avoid; }
.couv .auteur { font-size: 13pt; margin: 14px 0 22px; }
.couv .resume { font-size: 11pt; max-width: 92%; }
.som { border: 2px solid #000; background: #FFCC99; padding: 10px 16px; margin: 24px 0; width: 70%; }
.somt { font-weight: bold; font-size: 12pt; margin-bottom: 4px; } .som ol { font-size: 11pt; margin: 0; } .som li { margin: 2px 0; } .som .pn { float: right; }
.couv .source { border: 2px solid #000; border-left: 8px solid #000; background: #CCFFCC; padding: 8px 12px; margin: 18px 0 0; font-size: 9.5pt; }
.couv .source p { margin: 0; }
.avert { font-size: 9pt; color: #333; border-top: 1px solid #999; padding-top: 8px; margin-top: 40px; }
"""


def doc(contenu):
    return f'<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — troubles anxieux 2026</title><style>{CSS}</style></head><body>{contenu}</body></html>'


if __name__ == "__main__":
    open(os.path.join(OUT, "guide_a.html"), "w", encoding="utf-8").write(doc(couverture() + partie1() + partie2()))
    open(os.path.join(OUT, "guide_b.html"), "w", encoding="utf-8").write(
        doc(partie4() + partie5() + partie6() + partie7() + references()))
    print(S)
