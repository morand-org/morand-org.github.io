# -*- coding: utf-8 -*-
"""Guide détaillé 2026 des tableaux migraine (HTML -> PDF). Parties : méthode et sources, structure et règles de cotation,
[tableaux insérés], justification ligne par ligne, principes de traitement, fiches posologiques, récapitulatif, références."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import data, refs, fiches

OUT = os.environ.get("MIG_TMP") or os.path.join(tempfile.gettempdir(), "migraine-guide")   # fichiers intermédiaires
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


def resume_cotes(c, ids):
    parts = []
    for sym, cls in (("OO", "av"), ("O", "av"), ("X", "de"), ("XX", "de")):
        choisis = [i for i in ids if c.get(i, "").split()[:1] == [sym]]
        if choisis:
            noms = []
            for i in choisis:
                ren = c[i].split()[1:]
                noms.append(e(nom(i)) + (f"<sup>{','.join(ren)}</sup>" if ren else ""))
            parts.append(f'<b class="{cls}">{sym}</b> : ' + ", ".join(noms))
    seuls = [i for i in ids if c.get(i) and c[i].split()[0] not in ("O", "OO", "X", "XX")]
    if seuls:
        parts.append("renvoi seul : " + ", ".join(f"{e(nom(i))}<sup>{c[i]}</sup>" for i in seuls))
    return " &nbsp;·&nbsp; ".join(parts)


LIGNES = data.LIGNES
S = dict(lignes=len(LIGNES), mol=len(data.IDS), crise=len(data.CRISE), proph=len(data.PROPH),
         cases=sum(1 for l in LIGNES for i in data.IDS if l["c"].get(i)), refs=len(ORDRE))
PAR_BLOC = {b: [i for i in data.IDS if COL[i]["bloc"] == b] for b in data.BLOCS}


def liste(ids):
    return ", ".join(e(nom(i)) for i in ids)


# ------------------------------------------------------------------ parties rédigées
def partie1():
    r = lambda *k: f' <span class="ref">{cites(k)}</span>'
    return f"""
<h1 id="p1"><span>1</span> Méthode et sources</h1>
<h2>1.1 Pourquoi deux tableaux de la migraine</h2>
<p>Le traitement de la migraine comporte deux volets qui se choisissent différemment : le <b>traitement de la crise</b>, offert à toute
personne vivant avec la migraine, dépend surtout de la sévérité et du profil des crises (nausées, apparition rapide, durée, prodrome); le
<b>traitement prophylactique</b>, proposé lorsque les crises sont fréquentes ou invalidantes, dépend surtout des comorbidités, puisque les
données ne permettent pas de hiérarchiser les options de 1re ligne{r('inesss_outil', 'inesss_rapport')}. Les deux tableaux partagent les
mêmes lignes (profil du patient, comorbidités, interactions); chacun ne montre que les lignes qui le concernent.</p>

<h2>1.2 L'outil de l'INESSS d'abord</h2>
<p>Les cotes reprennent en premier lieu l'outil clinique de l'INESSS « Traitement de la migraine chez l'adulte » (septembre 2025, révisé
le 29 janvier 2026) et son rapport en soutien{r('inesss_outil', 'inesss_rapport')} : les étapes du traitement de la crise (option 1 : AINS
ou triptan; option 2 : autre formulation, autre triptan ou association triptan-AINS; option 3 : gépant), les icônes de la prophylaxie
(« devrait être considéré » = OO, « pourrait être considéré » = O, « peu ou pas de données » = case vide, pour la migraine épisodique et
chronique), les « considérations pour le choix de l'agent » (comorbidités qui favorisent ou défavorisent chaque classe) et le statut RAMQ
de chaque médicament. Les monographies canadiennes citées par l'INESSS et quelques lignes directrices ou essais complètent les lignes que
l'outil ne couvre pas : migraine menstruelle, prodrome, insuffisance rénale ou hépatique, interactions, personne âgée.</p>

<h2>1.3 Ce qui est repris du tableau d'Eric Teboul M.D.</h2>
<p>Le tableau « Individualiser le traitement par antidépresseur » (Eric Teboul M.D., mai 2017){r(refs.ORIGINE)} a fourni la méthode
(croiser des molécules avec des caractéristiques du patient), la présentation (pages lettre en paysage, molécules en colonnes,
caractéristiques en lignes regroupées par thème) et la légende (O avantageux, X désavantageux). Les règles de cotation explicites, le lien
entre chaque ligne et ses références et les fiches posologiques sont ceux des tableaux des antidépresseurs, de l'anxiété et de la douleur
2026.</p>

<h2>1.4 Canada et RAMQ</h2>
<p>Toutes les molécules retenues sont commercialisées au Canada. Selon l'outil de l'INESSS révisé le 29 janvier 2026, sont <b>non
inscrits</b> à la Liste des médicaments de la RAMQ : le frovatriptan, le naproxène sodique (le naproxène base est inscrit), la poudre orale
de diclofénac (Cambia®), l'association naproxène-sumatriptan (Suvexx®), l'ubrogépant, le rimégépant, l'érénumab, l'onabotulinumtoxinA et
les produits de santé naturels; la mémantine est un médicament d'exception dont les critères n'incluent pas la migraine. L'eptinézumab, le
frémanezumab, le galcanézumab et l'atogépant sont des médicaments d'exception remboursés après l'échec d'au moins 2 prophylaxies de classes
différentes{r('inesss_outil', 'inesss_avis2025', 'inesss_qulipta2025')}. En décembre 2026, l'INESSS a recommandé de refuser l'ubrogépant et la ministre a sursis à sa
décision; le rimégépant est en évaluation{r('inesss_ubrelvy2026')}. À efficacité comparable, l'outil d'aide à la décision fait
passer en premier les molécules couvertes. La Liste de la RAMQ n'a pas pu être consultée directement (accès automatisé refusé par le
site) : vérifier la Liste en vigueur.</p>

<h2>1.5 Sources</h2>
<table class="std">
<thead><tr><th>Source</th><th>Usage dans les tableaux</th></tr></thead>
<tbody>
<tr><td><b>INESSS</b> : outil clinique et rapport (2025, révisé en 2026){r('inesss_outil', 'inesss_rapport')}; avis au ministre sur
les médicaments ciblant le CGRP (2025){r('inesss_avis2025', 'inesss_qulipta2025')}</td><td>étapes de la crise, icônes de la prophylaxie,
comorbidités, doses, statut et critères RAMQ</td></tr>
<tr><td><b>Lignes directrices</b> citées par l'INESSS : Société canadienne des céphalées 2024 (prophylaxie){r('medrea2024')}, IHS 2024
(crise et prophylaxie){r('puledda2024a', 'puledda2024b')}, SIGN 2023{r('sign2023')}, Société française d'études des migraines et
céphalées 2021{r('ducros2021')}, American Headache Society 2021 et 2024{r('ailani2021', 'charles2024')}, EHF 2022 (échec aux
triptans){r('sacco2022b')}, ACP 2025{r('qaseem2025a', 'qaseem2025b')}, CMAJ 2023{r('tzankova2023a', 'tzankova2023b')}</td><td>rang des
options, situations particulières, définitions (échec, céphalée médicamenteuse)</td></tr>
<tr><td><b>Monographies canadiennes</b> (versions citées par l'INESSS)</td><td>indications, doses, contre-indications (cotes XX),
ajustements en insuffisance rénale ou hépatique, interactions</td></tr>
<tr><td>Essais et méta-analyses ciblés</td><td>naproxène-sumatriptan (Brandes 2007), ubrogépant pendant le prodrome (Dodick 2023),
acétaminophène (Derry 2013), prévention de la migraine menstruelle (Silberstein 2004, Mannix 2007, Tuchman 2008, Sances 1990), association
riboflavine-magnésium-coenzyme Q10 (Gaul 2015), risque vasculaire et digestif des AINS (CNT 2013, Lanza 2009), personne âgée (critères de
Beers 2023)</td></tr>
</tbody></table>

<h2>1.6 Limites</h2>
<ol class="limites">
<li><b>Adulte, hors grossesse et allaitement.</b> Comme l'outil de l'INESSS, les tableaux ne couvrent pas la grossesse et l'allaitement
(approches non pharmacologiques d'abord; ressources : Centre IMAGe); une ligne signale les molécules à éviter chez la personne pouvant
devenir enceinte. L'enfant, l'algie vasculaire de la face et les céphalées secondaires sont hors du cadre.</li>
<li><b>Hiérarchie limitée.</b> L'INESSS précise que les données ne permettent pas de hiérarchiser davantage les choix de prophylaxie de
1re ligne : les cotes O et OO traduisent le niveau de recommandation, pas une efficacité supérieure démontrée en comparaison directe.</li>
<li><b>Usage hors indication.</b> Plusieurs prophylaxies recommandées n'ont pas d'indication canadienne pour la migraine (candésartan,
IECA, métoprolol, nadolol, vérapamil, tricycliques, venlafaxine, valproate, lévétiracétam, mémantine); les schémas de prévention de la
migraine menstruelle ne figurent pas dans les monographies.</li>
<li><b>Associations de prophylaxies.</b> Peu de données appuient les associations de prophylaxies; l'INESSS les mentionne selon
l'expérience clinique, lorsque la monothérapie n'a qu'un effet partiel. Le plan suggéré par l'outil (Rx d'entretien + produits de santé
naturels) s'appuie sur cette expérience et sur la bonne tolérance des produits de santé naturels, pas sur des essais d'association.</li>
<li><b>Le traitement non pharmacologique d'abord.</b> Calendrier de la migraine, éducation, saines habitudes de vie et approches
complémentaires (relaxation, thérapie comportementale, biofeedback) font partie du traitement; les tableaux ne cotent que les médicaments.</li>
</ol>
"""


def partie2():
    blocs = [
        ("ains", "Crise — AINS et acétaminophène (bleu)", "option 1 de l'INESSS pour les AINS; acétaminophène hors INESSS (renvoi h)"),
        ("trip", "Crise — triptans (lilas)", "option 1, à privilégier pour les crises sévères; autre triptan en option 2"),
        ("nouv", "Crise — association et gépants (vert)", "option 2 (naproxène-sumatriptan) et option 3 (gépants)"),
        ("antiem", "Crise — antiémétiques (gris)", "en soutien en présence de nausées, pas comme traitement de la crise"),
        ("p1", "Prophylaxie — 1re ligne (bleu)", "antihypertenseurs et antidépresseurs, à choisir d'abord"),
        ("p1b", "Prophylaxie — 1re ligne au besoin (lilas)", "anticonvulsivants et autres classes"),
        ("psn", "Prophylaxie — produits de santé naturels (vert)", "personne sensible aux effets indésirables ou qui préfère éviter les "
                                                                   "autres classes; s'ajoutent à une prophylaxie prescrite"),
        ("p2", "Prophylaxie — 2e ligne (jaune)", "après échec, intolérance ou contre-indication à 2 classes (critère RAMQ)"),
    ]
    tr = "".join(f"<tr><td><b>{t}</b></td><td>{liste(PAR_BLOC[b])}</td><td>{e(p)}</td></tr>" for b, t, p in blocs)
    grp = "".join(f"<li><b>{e(g['titre'].capitalize())}</b> ({len(g['lignes'])} lignes)</li>" for g in data.GROUPES)
    return f"""
<h1 id="p2"><span>2</span> Structure des tableaux et règles de cotation</h1>
<h2>2.1 {S['mol']} molécules en huit blocs</h2>
<table class="std blocs">
<thead><tr><th>Bloc</th><th>Molécules</th><th>Place</th></tr></thead>
<tbody>{tr}</tbody></table>

<h2>2.2 Molécules volontairement exclues</h2>
<ul>
<li><b>Opioïdes et barbituriques</b> (y compris les associations avec la codéine ou le butalbital) : ne devraient pas être prescrits pour
le traitement de la crise (INESSS).</li>
<li><b>Gabapentine</b> : n'est plus recommandée en prophylaxie de la migraine (INESSS).</li>
<li><b>Dérivés de l'ergot</b> (dihydroergotamine) : absents de l'outil de l'INESSS; contre-indiqués dans les 24 heures suivant un triptan;
usage surtout en milieu spécialisé.</li>
<li><b>AAS</b> : option de crise dans certaines lignes directrices internationales (IHS 2024), absente de l'outil de l'INESSS;
l'ibuprofène, le naproxène et le diclofénac représentent les AINS.</li>
<li><b>Autres bêta-bloquants</b> (aténolol, bisoprolol, timolol) et <b>autres antidépresseurs</b> (ISRS) : absents de l'outil de
l'INESSS; les ISRS ne figurent pas parmi les options recommandées.</li>
<li><b>Grossesse et allaitement</b> : hors du cadre (voir 1.6).</li>
</ul>

<h2>2.3 {S['lignes']} lignes en {len(data.GROUPES)} groupes</h2>
<ul>{grp}</ul>
<p>Les deux premiers groupes décrivent les crises : sévérité, réponse aux traitements déjà essayés, puis profil (nausées, apparition
rapide, durée, prodrome, menstruations, fréquence de prise). Le groupe « prophylaxie » précise l'indication et le type de migraine
(épisodique ou chronique) et l'échec de 2 prophylaxies, qui ouvre la 2e ligne. Les autres groupes reprennent la structure des tableaux des
antidépresseurs, de l'anxiété et de la douleur. Sur les {S['lignes'] * S['mol']} cases possibles, {S['cases']} sont cotées.</p>

<h2>2.4 Règles de cotation</h2>
<table class="std regles">
<tbody>
<tr><td><b class="av">OO</b></td><td>prophylaxie : <b>« devrait être considéré »</b> selon l'INESSS pour ce type de migraine; crise :
option à privilégier dans cette situation (p. ex. triptan pour une crise sévère); comorbidité : la molécule traite aussi la comorbidité
(« pourrait être favorisé » selon l'INESSS) ou avantage net appuyé par des données.</td></tr>
<tr><td><b class="av">O</b></td><td>prophylaxie : <b>« pourrait être considéré »</b>; ailleurs : avantage probable ou données favorables
plus limitées. Ligne RAMQ : inscrit à la Liste (ou médicament d'exception remboursé selon des critères).</td></tr>
<tr><td>(vide)</td><td>neutre, peu ou pas de données (icône « peu ou pas de données scientifiques » de l'INESSS).</td></tr>
<tr><td><b class="de">X</b></td><td>désavantage (« ne devrait pas être favorisé » selon l'INESSS, effet indésirable, interaction), ou non
inscrit à la RAMQ; prudence ou ajustement de dose requis.</td></tr>
<tr><td><b class="de">XX</b></td><td><b>contre-indiqué</b> selon la monographie canadienne ou l'INESSS, recommandation forte contre, ou
risque grave et irréversible pour ce patient (p. ex. triptans en présence de maladie coronarienne; valproate chez la personne pouvant
devenir enceinte). Un désavantage, même marqué (gain de poids, sédation, interactions), est coté X.</td></tr>
</tbody></table>

<h2>2.5 Comment lire les tableaux</h2>
<ul>
<li>Tableau 1 (crise) : repérer la ligne de sévérité et de réponse antérieure, puis le profil des crises; les molécules cotées O ou OO
sont les choix de départ.</li>
<li>Tableau 2 (prophylaxie) : si un critère de prophylaxie est présent, lire la ligne du type de migraine, puis les comorbidités : une
molécule qui traite aussi une comorbidité (OO) est souvent le meilleur point de départ.</li>
<li>Parcourir ensuite les lignes qui décrivent le patient et écarter les molécules marquées X ou XX; un XX exclut la molécule.</li>
<li>Combiner : un traitement de crise (± AINS ± antiémétique), une prophylaxie si elle est indiquée et, au besoin, des produits de santé
naturels (partie 5).</li>
</ul>
"""


def partie4():
    o = ['<h1 id="p4"><span>4</span> Justification ligne par ligne</h1>',
         '<p class="intro">Pour chaque ligne : la cotation (traitement de la crise, puis prophylaxie), la justification et les références '
         '(numéros de la liste finale).</p>']
    for g in data.GROUPES:
        o.append(f'<h2 class="grp">{e(g["titre"])}</h2>')
        for l in g["lignes"]:
            ren = data.RENVOI_LIBELLE.get(l["id"])
            o.append('<div class="ligne">')
            o.append(f'<h3>{e(l["libelle"])}{f"<sup>{ren}</sup>" if ren else ""}</h3>')
            for tab, ids in (("Crise", data.CRISE), ("Prophylaxie", data.PROPH)):
                rc = resume_cotes(l["c"], ids)
                if rc:
                    o.append(f'<p class="cotes"><span class="et">{tab}</span> {rc}</p>')
            o.append(f'<p class="just">{e(l["just"])} <span class="ref">{cites(l["refs"])}</span></p>')
            o.append('</div>')
    return "\n".join(o)


def partie5():
    r = lambda *k: f' <span class="ref">{cites(k)}</span>'
    return f"""
<h1 id="p5"><span>5</span> Principes de traitement</h1>
<p class="intro">Synthèse de l'outil de l'INESSS et des lignes directrices citées. Les doses propres à chaque molécule sont dans les
fiches de la partie 6.</p>

<h2>5.1 Avant de commencer</h2>
<ul>
<li>Confirmer le diagnostic (critères de l'ICHD-3) et rechercher les signaux d'alarme : déficit neurologique, aura inhabituelle,
céphalée nouvelle après 50 ans, changement de patron.</li>
<li>Encourager la tenue d'un <b>calendrier de la migraine</b> (fréquence, intensité, médicaments pris et efficacité, déclencheurs,
menstruations, impact); au besoin un questionnaire standardisé (HIT-6, MIDAS){r('inesss_outil')}.</li>
<li>Éducation : nature de la migraine, prise du traitement dès le début de la céphalée, céphalée médicamenteuse, saines habitudes de vie
(sommeil, alimentation, exercice), objectifs et étapes du traitement{r('inesss_outil')}.</li>
<li>Faire le bilan des comorbidités (cœur et vaisseaux, tension, asthme, dépression, anxiété, insomnie, épilepsie, poids, rein, foie), des
médicaments (CYP3A4, IMAO, anticoagulants, QT), de la contraception et du projet de grossesse.</li>
</ul>

<h2>5.2 Traitement de la crise</h2>
<ul>
<li><b>Objectif</b> : soulagement de la douleur en 2 heures ou moins, soutenu 24 heures, sans effet indésirable intolérable; juger
l'efficacité sur au moins 3 crises{r('inesss_outil', 'sacco2022b')}.</li>
<li><b>Option 1</b> : AINS (si la personne n'en a pas déjà essayé) ou triptan; le triptan est à privilégier pour les crises sévères. Ne
pas multiplier les essais d'AINS avant un triptan{r('inesss_outil', 'inesss_rapport')}.</li>
<li><b>Option 2</b> (réponse partielle ou échec) : vérifier la prise (tôt, dose adéquate), adapter la formulation (injectable ou
intranasale si nausées, vomissements, apparition rapide ou nocturne), essayer un autre triptan ou associer triptan et AINS, plus efficace
que chacun seul{r('inesss_outil', 'brandes2007')}.</li>
<li><b>Option 3</b> (contre-indication ou intolérance aux triptans et aux AINS, ou échec de l'option 2) : gépant (ubrogépant,
rimégépant), seul ou associé à un triptan ou à un AINS{r('inesss_outil')}.</li>
<li><b>Nausées ou vomissements</b> : ajouter un antiémétique (métoclopramide, dompéridone) en soutien au traitement de la crise.</li>
<li>Répéter la dose de triptan seulement en cas de réponse partielle; deux triptans différents dans les mêmes 24 heures : pas
souhaitable. Opioïdes et barbituriques : ne pas prescrire{r('inesss_outil')}.</li>
</ul>

<h2>5.3 Céphalée médicamenteuse</h2>
<ul>
<li>La prise fréquente (p. ex. plus de 10 jours par mois) d'analgésiques ou de triptans pendant plus de 3 mois augmente le risque de
céphalée médicamenteuse et de chronicisation; seuls les gépants ne semblent pas associés à ce risque{r('inesss_outil')}.</li>
<li>Prévoir quand même une quantité suffisante de traitement de crise, surveiller le patron de consommation et amorcer ou optimiser une
prophylaxie; selon la Société canadienne des céphalées, une prophylaxie sans sevrage peut suffire chez plusieurs
personnes{r('inesss_outil', 'medrea2024')}.</li>
</ul>

<h2>5.4 Prophylaxie</h2>
<ul>
<li><b>Indication</b> (au moins un critère) : 4 jours ou plus de migraine par mois ne répondant pas au traitement aigu (ou 8 jours ou plus
malgré un traitement aigu efficace), impact important, traitement aigu inefficace ou utilisé fréquemment{r('inesss_outil')}.</li>
<li><b>Choix</b> : un antihypertenseur ou un antidépresseur d'abord; au besoin un anticonvulsivant, un produit de santé naturel ou une
autre classe. Les données ne permettent pas de hiérarchiser davantage : comorbidités, effets indésirables, interactions et préférences
départagent{r('inesss_outil', 'medrea2024')}.</li>
<li><b>Amorce</b> : faible dose, augmentation graduelle jusqu'à la dose cible; essai d'au moins 2 à 3 mois à dose cible pour une
prophylaxie orale, de 3 à 6 mois pour un anticorps. Une baisse de 50 % des jours de céphalée survient chez environ la moitié des
personnes en migraine épisodique et le tiers en migraine chronique{r('inesss_outil')}.</li>
<li><b>2e ligne</b> (échec, intolérance ou contre-indication à 2 classes) : anticorps monoclonal ou atogépant; en migraine chronique,
aussi l'onabotulinumtoxinA; l'échec d'une classe ne prédit pas celui des autres; un 2e anticorps peut être
essayé{r('inesss_outil', 'inesss_avis2025', 'charles2024')}.</li>
<li><b>Durée</b> : environ 12 mois si efficace, puis retrait progressif à discuter en migraine épisodique avec invalidité minimale;
réintroduire si le calendrier montre une recrudescence{r('inesss_outil')}.</li>
</ul>

<h2>5.5 Plan de traitement et associations</h2>
<p>Un plan complet associe souvent trois éléments, chacun choisi selon les deux tableaux :</p>
<table class="std">
<thead><tr><th>Élément</th><th>Exemple et remarques</th></tr></thead>
<tbody>
<tr><td><b>Traitement de la crise</b></td><td>triptan dès le début de la céphalée (p. ex. rizatriptan 10 mg ou sumatriptan 100 mg), avec
naproxène 500 mg si les crises sont sévères ou longues ou après une réponse partielle; métoclopramide 10 mg si nausées; moins de 10 jours
de prise par mois{r('inesss_outil', 'brandes2007')}</td></tr>
<tr><td><b>Rx d'entretien</b> (si un critère de prophylaxie est présent)</td><td>choisi selon les comorbidités : propranolol ou
candésartan en présence d'hypertension, amitriptyline au coucher en présence d'insomnie ou de douleur, venlafaxine en présence de
dépression ou d'anxiété, topiramate en présence d'épilepsie ou d'obésité (hors grossesse possible){r('inesss_outil')}</td></tr>
<tr><td><b>Produits de santé naturels</b></td><td>riboflavine 400 mg, citrate de magnésium 400 mg et coenzyme Q10 100 à 300 mg par jour,
seuls ou ensemble; bien tolérés; un produit combiné a réduit l'intensité et le fardeau de la migraine dans un essai, sans baisse
significative du nombre de jours de migraine (Gaul 2015). Leur association à une prophylaxie prescrite repose sur l'expérience clinique,
pas sur des essais{r('inesss_outil', 'gaul2015')}</td></tr>
</tbody></table>
<p><b>Interactions à vérifier à l'intérieur du plan</b> :</p>
<ul>
<li>Propranolol + rizatriptan : rizatriptan 5 mg, prises séparées d'au moins 2 heures{r('inesss_outil', 'mono_maxalt', 'sign2023')}.</li>
<li>Vérapamil (inhibiteur modéré du CYP3A4) + ubrogépant : 50 mg, pas de 2e dose dans les 24 heures; + rimégépant : pas de 2e dose dans
les 48 heures; + élétriptan : prudence{r('mono_ubrelvy', 'mono_nurtec', 'mono_relpax')}.</li>
<li>Atogépant + gépant de crise : risque accru de constipation; anticorps anti-CGRP + atogépant : non remboursé ensemble par la
RAMQ{r('inesss_outil')}.</li>
<li>Tricyclique ou venlafaxine + triptan : le syndrome sérotoninergique est rare et ne devrait pas limiter l'usage des
triptans{r('inesss_outil')}.</li>
<li>Naproxène-sumatriptan : contient déjà un AINS, ne pas en ajouter un autre.</li>
<li>Coenzyme Q10 + warfarine : effet anticoagulant possiblement réduit (RIN); magnésium : séparer de certains antibiotiques et de la
lévothyroxine.</li>
</ul>

<h2>5.6 Situations spéciales</h2>
<ul>
<li><b>Personne de 65 ans et plus</b> : prudence, l'efficacité et l'innocuité de plusieurs médicaments ayant été moins étudiées;
plusieurs monographies de triptans ne les recommandent pas; acétaminophène en 1re option selon l'IHS; éviter les tricycliques et le
métoclopramide (Beers){r('inesss_outil', 'puledda2024a', 'beers2023')}.</li>
<li><b>Maladie cardiovasculaire</b> : triptans contre-indiqués; gépants, acétaminophène ou AINS selon le risque pour la crise;
bêta-bloquant pour la prophylaxie en présence d'angine{r('inesss_outil', 'ducros2021')}.</li>
<li><b>Contraception et migraine avec aura</b> : privilégier un contraceptif oral sans estrogène; voir le Protocole de contraception du
Québec{r('inesss_outil', 'inspq2024')}.</li>
<li><b>Orientation en milieu spécialisé</b> : échec au traitement aigu (triptan) et à deux prophylaxies, visites répétées à l'urgence pour
status migrainosus, déficit neurologique ou aura inhabituelle, surconsommation malgré une prophylaxie optimisée{r('inesss_outil')}.</li>
</ul>
"""


def fiche_html(i):
    c, f = COL[i], fiches.FICHES[i]
    rows = [("Classe", f["classe"]), ("Présentations", f["formes"]), ("Indications au Canada", f["indications"]),
            ("Dose de départ", f["depart"]), ("Augmentation", f["titration"]), ("Dose habituelle", f["habituelle"]),
            ("Dose maximale", f["max"]), ("Personne âgée", f["ages"]), ("Insuffisance hépatique", f["ih"]),
            ("Insuffisance rénale", f["ir"]), ("Administration", f["prise"]), ("Contre-indications et interactions", f["ci"]),
            ("Effets et surveillance", f["surveillance"]), ("Arrêt", f["arret"]), ("Couverture RAMQ", f["ramq"]),
            ("Associations", f["association"])]
    tr = "".join(f'<tr class="{"cle" if k in ("Dose de départ", "Augmentation", "Dose habituelle", "Dose maximale") else "ramq" if k == "Couverture RAMQ" else ""}">'
                 f'<th>{e(k)}</th><td>{e(v)}</td></tr>' for k, v in rows)
    bl = f' <span class="nv">{e(data.BLOCS[c["bloc"]])}</span>'
    return (f'<div class="fiche f-{c["bloc"]}" id="f-{i}"><h3>{e(nom(i))} <span class="mq">{e(c["marque"])}</span>{bl}</h3>'
            f'<table class="ft"><tbody>{tr}</tbody></table><p class="fref">Sources : {cites(f["refs"])}</p></div>')


def partie6():
    o = ['<h1 id="p6"><span>6</span> Fiches posologiques</h1>',
         '<p class="intro">Adulte. Doses de l\'outil de l\'INESSS (septembre 2025, révisé le 29 janvier 2026), complétées par les '
         'monographies canadiennes citées dans son rapport; statut RAMQ selon l\'outil de l\'INESSS (vérifier la Liste en vigueur). Crise : '
         'doses par prise et maximum par 24 heures. IH : insuffisance hépatique; IR : insuffisance rénale; ClCr : clairance de la '
         'créatinine; HS : au coucher; DIE, BID, TID : une, deux, trois fois par jour; SC : sous-cutané; IV : intraveineux.</p>']
    o += [fiche_html(i) for i in data.IDS]
    return "\n".join(o)


def partie7():
    def rangees(ids):
        return "".join(f'<tr class="r-{COL[i]["bloc"]}"><th>{e(nom(i))}</th>' + "".join(f"<td>{e(x)}</td>" for x in fiches.RECAP[i])
                       + "</tr>" for i in ids)
    return f"""
<h1 id="p7"><span>7</span> Récapitulatif des doses</h1>
<h2>7.1 Traitement de la crise</h2>
<table class="recap"><thead><tr><th>Molécule</th><th>Dose par prise</th><th>Répétition</th><th>Dose habituelle</th><th>Maximum par 24 h</th></tr></thead>
<tbody>{rangees(data.CRISE)}</tbody></table>
<h2>7.2 Prophylaxie</h2>
<table class="recap"><thead><tr><th>Molécule</th><th>Départ</th><th>Paliers / délai</th><th>Dose habituelle</th><th>Maximum</th></tr></thead>
<tbody>{rangees(data.PROPH)}</tbody></table>
<p class="note">Crise : prendre dès le début de la céphalée; 2e dose seulement en cas de réponse partielle ou de récidive; moins de
10 jours de triptan et moins de 15 jours d'analgésique simple par mois. Prophylaxie : essai d'au moins 2 à 3 mois à dose cible (3 à 6 mois
pour un anticorps). « comité » : dose envisagée par le comité consultatif de l'INESSS. Voir les fiches pour les ajustements (personne âgée,
insuffisance hépatique ou rénale).</p>
"""


def references():
    lien = lambda k: (f'. <a href="{SITE}{refs.LIENS[k]}">www.morand.org{refs.LIENS[k]}</a>' if k in refs.LIENS else "")
    li = "".join(f'<li id="r{NUM[k]}">{e(refs.REFS[k][1])}{lien(k)}</li>' for k in ORDRE)
    return f'<h1 id="refs"><span>8</span> Références</h1><ol class="refs">{li}</ol>'


TITRES = ["Méthode et sources", "Structure des tableaux et règles de cotation", "Les tableaux 2026 et leur légende",
          "Justification ligne par ligne", "Principes de traitement", "Fiches posologiques", "Récapitulatif des doses", "Références"]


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
<h1 class="titre">Individualiser le traitement<br>de la migraine</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026</p>
<p class="resume">Choisir le traitement de la crise et la prophylaxie de la migraine chez l'adulte selon le profil des crises, les
comorbidités et les médicaments du patient, en s'appuyant d'abord sur l'outil de l'INESSS (septembre 2025, révisé le 29 janvier 2026) :
méthode, règles de cotation, justification de chacune des {S['lignes']} lignes, principes de traitement et d'association, et fiches
posologiques des {S['mol']} molécules ({S['crise']} pour la crise, {S['proph']} pour la prophylaxie), avec leur couverture RAMQ.</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Méthode du tableau d'Eric Teboul M.D.</b> Ce guide et ses tableaux appliquent à la migraine la méthode, la
présentation et la légende du tableau « Individualiser le traitement par antidépresseur » d'Eric Teboul M.D. (mai 2017). Tableau original :
<a href="{SITE}{refs.TABLEAU_2017}">www.morand.org{refs.TABLEAU_2017}</a>.</p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique, ni l'outil de
l'INESSS, ni les monographies; vérifier la Liste des médicaments de la RAMQ en vigueur. Grossesse et allaitement : hors du cadre.</p>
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
table.blocs td:first-child { width: 26%; } table.blocs td:nth-child(2) { width: 38%; }
.limites li { margin-bottom: 5px; }
.ligne { border-left: 4px solid #99CCFF; padding: 4px 0 2px 9px; margin: 0 0 10px; break-inside: avoid; }
.ligne p { margin: 0 0 3px; }
.et { display: inline-block; min-width: 78px; font-size: 8pt; text-transform: uppercase; letter-spacing: .03em; color: #555; font-weight: bold; }
.cotes { background: #f3f9ff; padding: 2px 4px; }
.just { font-size: 9.3pt; text-align: justify; }
.fiche { break-inside: avoid; margin: 0 0 12px; }
.fiche h3 { background: #CCFFFF; border: 1px solid #000; border-bottom: 0; padding: 4px 8px; font-size: 11.5pt; margin: 0; }
.fiche.f-trip h3, .fiche.f-p1b h3 { background: #E8E0F7; } .fiche.f-nouv h3, .fiche.f-psn h3 { background: #D9F2C4; }
.fiche.f-antiem h3 { background: #EFEFEF; } .fiche.f-p2 h3 { background: #FFF4BF; }
.fiche h3 .mq { font-weight: normal; }
.fiche .nv { font-size: 8pt; font-weight: normal; background: #fff; border: 1px solid #000; padding: 1px 6px; margin-left: 6px; }
table.ft { margin: 0; } table.ft th { width: 24%; background: #f2f2f2; font-weight: bold; }
table.ft tr.cle th { background: #FFCC99; } table.ft tr.cle td { background: #fffaf3; font-weight: bold; }
table.ft tr.ramq th { background: #CCFFCC; }
.fref { font-size: 8.5pt; color: #555; margin-top: 2px; }
table.recap th, table.recap td { font-size: 8.8pt; } table.recap tbody th { background: #CCFFFF; width: 22%; }
table.recap tr.r-trip th, table.recap tr.r-p1b th { background: #E8E0F7; } table.recap tr.r-nouv th, table.recap tr.r-psn th { background: #D9F2C4; }
table.recap tr.r-antiem th { background: #EFEFEF; } table.recap tr.r-p2 th { background: #FFF4BF; }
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
    return f'<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — migraine 2026</title><style>{CSS}</style></head><body>{contenu}</body></html>'


if __name__ == "__main__":
    open(os.path.join(OUT, "guide_a.html"), "w", encoding="utf-8").write(doc(couverture() + partie1() + partie2()))
    open(os.path.join(OUT, "guide_b.html"), "w", encoding="utf-8").write(
        doc(partie4() + partie5() + partie6() + partie7() + references()))
    print(S)
