# -*- coding: utf-8 -*-
"""Guide détaillé 2026 du tableau douleur (HTML -> PDF). Parties : méthode et sources, structure et règles de cotation,
[tableau inséré], justification ligne par ligne, principes de prescription, fiches posologiques, récapitulatif, références."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import data, refs, fiches

OUT = os.environ.get("DOU_TMP") or os.path.join(tempfile.gettempdir(), "douleur-guide")   # fichiers intermédiaires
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
<h2>1.1 Pourquoi un tableau de la douleur, aiguë et chronique</h2>
<p>Le choix d'un analgésique dépend d'abord du <b>type de douleur</b> : un AINS est de 1re intention pour une entorse ou une douleur
dentaire, mais n'a pas d'effet démontré dans la douleur neuropathique; un ligand α2δ (gabapentine, prégabaline) est de 1re intention dans
la douleur neuropathique, mais inefficace dans la sciatique et la lombalgie; les opioïdes forts ne sont pas recommandés dans la fibromyalgie
et ne font pas mieux qu'un placebo dans la lombalgie aiguë{r('qaseem2020', 'neupsig2025', 'mathieson2017', 'eular2017', 'jones2023')}.
Le type de douleur vient donc en tête du tableau, suivi d'un groupe consacré à la <b>co-analgésie</b> (quoi ajouter à un traitement déjà en
cours), puis du profil du patient, des interactions, des comorbidités et des situations spéciales.</p>

<h2>1.2 Ce qui est repris du tableau d'Eric Teboul M.D.</h2>
<p>Le tableau « Individualiser le traitement par antidépresseur » (Eric Teboul M.D., mai 2017){r(refs.ORIGINE)} a fourni la méthode
(croiser des molécules avec des caractéristiques du patient), la présentation (une page lettre en paysage, molécules en colonnes,
caractéristiques en lignes regroupées par thème) et la légende (O avantageux, X désavantageux). Les règles de cotation explicites, le lien
entre chaque ligne et ses références et les fiches posologiques sont ceux des tableaux des antidépresseurs et de l'anxiété 2026.</p>

<h2>1.3 Canada et RAMQ</h2>
<p>Toutes les molécules retenues sont commercialisées au Canada en décembre 2026. Une ligne du tableau (« coût couvert par la RAMQ ») et
la fiche de chaque molécule précisent sa couverture : sont <b>non inscrits</b> à la Liste des médicaments de la RAMQ, selon les avis de
l'INESSS au ministre, le diclofénac topique (Pennsaid®; Voltaren Emulgel® est en vente libre), le tramadol, le tapentadol et la
buprénorphine transdermique{r('inesss_pennsaid', 'inesss_tramacet', 'inesss_tridural', 'inesss_nucynta', 'inesss_butrans')}. À efficacité
comparable, l'outil d'aide à la décision fait passer en premier les molécules couvertes. La Liste de la RAMQ n'a pas pu être consultée
directement (accès automatisé refusé par le site) : vérifier la Liste en vigueur, notamment pour les formes à libération prolongée et les
médicaments d'exception.</p>

<h2>1.4 Sources</h2>
<table class="std">
<thead><tr><th>Source</th><th>Usage dans le tableau</th></tr></thead>
<tbody>
<tr><td><b>Douleur aiguë</b> : ACP/AAFP 2020 (blessure musculosquelettique){r('qaseem2020')}, ACP 2017 (lombalgie){r('qaseem2017')},
ADA 2024 (douleur dentaire){r('ada2024')}, APS/ASRA/ASA 2016 (douleur postopératoire){r('chou2016')}</td><td>lignes de la douleur aiguë et
co-analgésie correspondante (AINS topique ou oral, association acétaminophène + AINS, place limitée des opioïdes)</td></tr>
<tr><td><b>Douleur chronique</b> : ACR 2019{r('acr2019')} et OARSI 2019{r('oarsi2019')} (arthrose), ACP 2017 (lombalgie chronique),
NeuPSIG 2025{r('neupsig2025')} et Société canadienne de la douleur{r('moulin2014')} (douleur neuropathique), EAN 2019 (névralgie du
trijumeau){r('ean2019')}, EULAR 2017{r('eular2017')} et lignes directrices canadiennes 2012{r('fitzcharles2013')} (fibromyalgie)</td>
<td>rang de chaque molécule (1re, 2e intention, non recommandé) pour chaque type de douleur chronique</td></tr>
<tr><td><b>Opioïdes</b> : ligne directrice canadienne 2017 (Busse){r('busse2017')}, CDC 2022{r('cdc2022')}</td><td>place des opioïdes,
seuils d'équivalent morphine, durée en douleur aiguë, naloxone</td></tr>
<tr><td><b>Monographies canadiennes</b> (lues en décembre 2026)</td><td>indications, doses, contre-indications (cotes XX), mises en garde
encadrées des opioïdes</td></tr>
<tr><td><b>Avis de l'INESSS</b> au ministre</td><td>ligne « coût couvert par la RAMQ » et statut RAMQ de chaque fiche</td></tr>
<tr><td>Méta-analyses et essais ciblés</td><td>acétaminophène dans la lombalgie et l'arthrose (Williams 2014, Machado 2015), relaxants
musculaires (Cashin 2021), opioïdes dans la lombalgie aiguë (OPAL, Jones 2023), AINS dans la sciatique (Rasmussen-Barr 2016),
prégabaline dans la sciatique (Mathieson 2017), anticonvulsivants dans la lombalgie (Enke 2018), gabapentinoïdes périopératoires (Verret
2020), associations dans la douleur neuropathique (OPTION-DM, Tesfaye 2022), risque vasculaire et digestif des AINS (CNT 2013, Lanza
2009), AINS avec IECA/ARA et diurétique (Lapi 2013), gabapentinoïdes et opioïdes (Gomes 2017, 2018; Evoy 2017), personne âgée (critères
de Beers 2023)</td></tr>
</tbody></table>

<h2>1.5 Limites</h2>
<ol class="limites">
<li><b>Adulte, douleur non cancéreuse, hors soins palliatifs.</b> Céphalées et migraine, douleur cancéreuse, goutte, colique néphrétique,
douleur viscérale et enfant sont hors du cadre du tableau.</li>
<li><b>Lignes directrices étrangères.</b> Hors douleur neuropathique (Société canadienne de la douleur) et opioïdes (Busse 2017), les
lignes directrices citées sont américaines ou européennes; les cotes ont été vérifiées contre les monographies et la couverture
québécoise.</li>
<li><b>Usage hors indication.</b> Plusieurs molécules recommandées n'ont pas d'indication canadienne pour la douleur : gabapentine,
venlafaxine, amitriptyline et nortriptyline (renvois e et f).</li>
<li><b>Le traitement non pharmacologique d'abord.</b> Exercice, réadaptation, physiothérapie, chaleur superficielle et approches
psychologiques sont au cœur du traitement de l'arthrose, de la lombalgie et de la fibromyalgie; le tableau ne cote que les médicaments.</li>
<li><b>Comparaisons directes rares.</b> Les cotes O et OO traduisent surtout le rang dans les lignes directrices; elles ne signifient pas
qu'une molécule cotée OO est plus efficace qu'une autre cotée OO. Une case vide signifie le plus souvent qu'aucune donnée ne justifie un
avantage ou un désavantage.</li>
</ol>
"""


def partie2():
    blocs = [
        ("non", "Non-opioïdes (bleu)", "1re intention dans la plupart des douleurs aiguës et dans l'arthrose; base de toute co-analgésie"),
        ("adj", "Co-analgésiques ou adjuvants (vert)", "1re intention dans la douleur neuropathique, la névralgie du trijumeau et la "
                                                        "fibromyalgie; ajout à un non-opioïde ou à un opioïde (épargne d'opioïdes)"),
        ("opi", "Opioïdes (jaune)", "seulement après optimisation des non-opioïdes : douleur aiguë intense, en petite quantité; douleur "
                                    "chronique, essai encadré à faible dose (renvoi i)"),
    ]
    tr = "".join(f"<tr><td><b>{t}</b></td><td>{liste(PAR_BLOC[b])}</td><td>{e(p)}</td></tr>" for b, t, p in blocs)
    grp = "".join(f"<li><b>{e(g['titre'].capitalize())}</b> ({len(g['lignes'])} lignes)</li>" for g in data.GROUPES)
    return f"""
<h1 id="p2"><span>2</span> Structure du tableau et règles de cotation</h1>
<h2>2.1 {S['mol']} molécules en trois blocs</h2>
<table class="std blocs">
<thead><tr><th>Bloc</th><th>Molécules</th><th>Place</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">La marque Cymbalta® a été retirée du marché canadien en 2024 : duloxétine en version générique seulement. Statut RAMQ :
voir la ligne correspondante, le renvoi k et la fiche de chaque molécule.</p>

<h2>2.2 Molécules volontairement exclues</h2>
<ul>
<li><b>Diclofénac oral</b> : indications de la monographie consultée (comprimés génériques) limitées à l'arthrose et à la polyarthrite; risque vasculaire plus
élevé que celui du naproxène (CNT 2013). <b>Kétorolac</b> : 5 jours au plus, toxicité digestive et rénale élevée. <b>Méloxicam,
indométhacine, kétoprofène</b> et autres AINS : l'ibuprofène, le naproxène et le célécoxib représentent la classe.</li>
<li><b>Lidocaïne et capsaïcine topiques</b> : 2e intention dans la douleur neuropathique localisée (NeuPSIG 2025), mentionnées en
co-analgésie; offre canadienne (timbres) et couverture à vérifier.</li>
<li><b>Oxcarbazépine</b> : 1re intention dans la névralgie du trijumeau au même titre que la carbamazépine (EAN 2019), mais indication
canadienne limitée à l'épilepsie; option si la carbamazépine est mal tolérée. <b>Lamotrigine, baclofène</b> : ajout en cas de réponse
partielle (co-analgésie).</li>
<li><b>Méthocarbamol</b> (seul ou associé, souvent en vente libre), <b>baclofène</b> et <b>tizanidine</b> dans la lombalgie : bénéfice
faible ou incertain (Cashin 2021); la cyclobenzaprine représente les relaxants musculaires.</li>
<li><b>Fentanyl transdermique, méthadone</b> : réservés aux patients déjà tolérants aux opioïdes ou à un suivi spécialisé.
<b>Mépéridine</b> : à éviter (métabolite neurotoxique). <b>Oxycodone-naloxone</b> (Targin®) : mentionnée dans la fiche de
l'oxycodone.</li>
<li><b>Cannabinoïdes</b> (nabilone, cannabis médical) : recommandation contre dans la douleur neuropathique (NeuPSIG 2025); hors du cadre du
tableau.</li>
</ul>

<h2>2.3 {S['lignes']} lignes en {len(data.GROUPES)} groupes</h2>
<ul>{grp}</ul>
<p>Les deux premiers groupes décrivent le type de douleur, aiguë (moins de 3 mois) ou chronique (3 mois ou plus); il faut en cocher au moins
un dans l'outil. Le groupe « co-analgésie » répond à la question « quoi ajouter » chez un patient déjà traité (acétaminophène, AINS,
opioïde, agent de la douleur neuropathique). Les autres groupes reprennent la structure des tableaux des antidépresseurs et de l'anxiété.
Sur les {S['tot']} cases du tableau, {S['cases']} sont cotées.</p>

<h2>2.4 Règles de cotation</h2>
<table class="std regles">
<tbody>
<tr><td><b class="av">OO</b></td><td>pour un type de douleur : traitement de <b>1re intention</b> selon la ligne directrice de référence
(recommandation forte ou de 1re ligne). En co-analgésie : association de 1re intention. Ailleurs : avantage net appuyé par des lignes
directrices ou des ECR.</td></tr>
<tr><td><b class="av">O</b></td><td>type de douleur : <b>2e intention</b> ou recommandation faible; ailleurs : avantage probable ou données
favorables plus limitées. Ligne RAMQ : inscrit à la Liste.</td></tr>
<tr><td>(vide)</td><td>neutre, 3e intention, ou données insuffisantes pour trancher (en grossesse et en allaitement, des données insuffisantes valent un X : préférer un agent mieux documenté).</td></tr>
<tr><td><b class="de">X</b></td><td>désavantage (effet indésirable, interaction ou donnée défavorable), « non recommandé » par les lignes
directrices, ou non inscrit à la RAMQ; prudence ou ajustement de dose requis.</td></tr>
<tr><td><b class="de">XX</b></td><td><b>contre-indiqué</b> selon la monographie canadienne, recommandation forte contre d'une ligne directrice, ou risque grave et irréversible pour ce patient (p. ex. opioïdes forts dans la fibromyalgie; deux AINS ensemble; tricycliques en cas de risque de surdose). Un désavantage, même marqué (gain de poids, sédation, interactions), est coté X.</td></tr>
</tbody></table>

<h2>2.5 Comment lire le tableau</h2>
<ul>
<li>Repérer d'abord la ligne du type de douleur : les molécules cotées O ou OO sur cette ligne sont les choix de départ.</li>
<li>Si un traitement est déjà en cours, lire la ligne de co-analgésie correspondante : elle indique quoi ajouter, et quoi ne pas ajouter
(un 2e AINS, un gabapentinoïde à un opioïde).</li>
<li>Parcourir ensuite les lignes qui décrivent le patient et écarter les molécules marquées X ou XX; un XX exclut la molécule.</li>
<li>Les opioïdes ne s'envisagent qu'après les non-opioïdes et les adjuvants, à la plus faible dose et pour la durée la plus courte
(renvoi i).</li>
</ul>
"""


def partie4():
    o = ['<h1 id="p4"><span>4</span> Justification ligne par ligne</h1>',
         '<p class="intro">Pour chaque ligne : la cotation, la justification et les références (numéros de la liste finale). Pour chaque type '
         'de douleur, les associations utiles (co-analgésie) suivent la justification.</p>']
    for g in data.GROUPES:
        o.append(f'<h2 class="grp">{e(g["titre"])}</h2>')
        for l in g["lignes"]:
            ren = data.RENVOI_LIBELLE.get(l["id"])
            o.append('<div class="ligne">')
            o.append(f'<h3>{e(l["libelle"])}{f"<sup>{ren}</sup>" if ren else ""}</h3>')
            o.append(f'<p class="cotes"><span class="et">Cotation</span> {resume_cotes(l["c"])}</p>')
            o.append(f'<p class="just">{e(l["just"])} <span class="ref">{cites(l["refs"])}</span></p>')
            if l["id"] in data.CO_ANALGESIE:
                t, rr = data.CO_ANALGESIE[l["id"]]
                o.append(f'<p class="coa"><span class="et">Co-analgésie</span> {e(t)} <span class="ref">{cites(rr)}</span></p>')
            o.append('</div>')
    return "\n".join(o)


def partie5():
    r = lambda *k: f' <span class="ref">{cites(k)}</span>'
    return f"""
<h1 id="p5"><span>5</span> Principes de prescription</h1>
<p class="intro">Synthèse des lignes directrices citées. Les doses propres à chaque molécule sont dans les fiches de la partie 6.</p>

<h2>5.1 Avant de commencer</h2>
<ul>
<li>Préciser le <b>type de douleur</b> (nociceptive, neuropathique, nociplastique comme la fibromyalgie), sa durée (aiguë : moins de 3
mois) et son intensité; rechercher les signaux d'alarme (lombalgie : déficit neurologique, fièvre, cancer, syndrome de la queue de
cheval).</li>
<li>Fixer avec le patient un <b>objectif de fonction</b> (marcher, travailler, dormir), pas seulement une baisse de la douleur.</li>
<li>Faire le bilan des médicaments (anticoagulants, AAS, IECA/ARA, diurétiques, lithium, sérotoninergiques, CYP2D6, CYP3A4,
benzodiazépines), de l'alcool, des comorbidités (rein, foie, cœur, ulcère, asthme, apnée du sommeil) et du projet de grossesse; dépister
un trouble lié à l'usage d'opioïdes ou d'une autre substance avant de prescrire un opioïde ou un gabapentinoïde{r('busse2017', 'cdc2022')}.</li>
<li>Associer d'emblée les mesures non pharmacologiques : maintien des activités, exercice, physiothérapie, chaleur superficielle,
approches psychologiques{r('qaseem2017', 'eular2017', 'acr2019')}.</li>
</ul>

<h2>5.2 Douleur aiguë</h2>
<ul>
<li><b>Blessure musculosquelettique</b> (hors lombalgie) : AINS topique en 1re intention, puis AINS oral ou acétaminophène; les opioïdes,
y compris le tramadol, ne sont pas recommandés{r('qaseem2020')}.</li>
<li><b>Lombalgie aiguë</b> : chaleur superficielle et maintien des activités; AINS ou relaxant musculaire en cure courte;
l'acétaminophène ne fait pas mieux que le placebo; un opioïde ne fait pas mieux que le placebo et augmente les effets
indésirables{r('qaseem2017', 'williams2014', 'jones2023', 'cashin2021')}.</li>
<li><b>Douleur dentaire</b> : AINS seul ou associé à l'acétaminophène (ibuprofène 400 mg + acétaminophène 500 mg); les opioïdes sont à
réserver à l'échec de cette association{r('ada2024')}.</li>
<li><b>Douleur postopératoire</b> : approche multimodale — acétaminophène et AINS à heures fixes, opioïde à libération immédiate en appoint;
proposés par l'APS en 2016, les gabapentinoïdes périopératoires n'apportent pas de bénéfice cliniquement important selon une
méta-analyse plus récente{r('chou2016', 'verret2020')}.</li>
<li>Si un opioïde est requis : libération immédiate, plus faible dose efficace, quantité limitée à la durée prévue de la douleur (souvent
3 jours ou moins, rarement plus de 7); pas de formulation à libération prolongée ni de buprénorphine transdermique{r('cdc2022')}.</li>
</ul>

<h2>5.3 Douleur chronique</h2>
<ul>
<li><b>Arthrose</b> : AINS topique (genou, main), AINS oral en cures, duloxétine; acétaminophène d'effet minime; tramadol seulement si
les autres options échouent (recommandation conditionnelle); opioïdes forts déconseillés{r('acr2019', 'oarsi2019', 'machado2015')}.</li>
<li><b>Lombalgie chronique</b> : exercice et réadaptation d'abord; AINS en 1re intention parmi les médicaments; tramadol ou duloxétine en
2e intention{r('qaseem2017', 'skljarevski2010')}.</li>
<li><b>Radiculopathie (sciatique)</b> : AINS d'effet modeste; la prégabaline et la gabapentine ne font pas mieux que le placebo et
augmentent les effets indésirables{r('rasmussen2016', 'mathieson2017', 'enke2018')}.</li>
<li><b>Douleur neuropathique</b> : ligand α2δ, IRSN ou tricyclique en 1re intention; en cas de réponse partielle, <b>ajouter</b> un agent
d'une autre classe plutôt que de remplacer (OPTION-DM : les trois associations étudiées se valent); lidocaïne ou capsaïcine topique en 2e
intention pour la douleur localisée; opioïdes en 3e intention{r('neupsig2025', 'tesfaye2022', 'moulin2014')}.</li>
<li><b>Névralgie du trijumeau</b> : carbamazépine (ou oxcarbazépine) en 1re intention; ajout de gabapentine, de prégabaline, de
lamotrigine ou de baclofène si réponse partielle; avis chirurgical si la douleur n'est pas maîtrisée{r('ean2019')}.</li>
<li><b>Fibromyalgie</b> : exercice d'abord (seule recommandation forte); amitriptyline à faible dose, duloxétine ou prégabaline;
opioïdes forts déconseillés (recommandation forte contre){r('eular2017', 'fitzcharles2013')}.</li>
</ul>

<h2>5.4 Co-analgésie</h2>
<ul>
<li><b>Principe</b> : associer des analgésiques de mécanismes différents permet d'obtenir un meilleur soulagement à des doses plus faibles
de chacun, et de réduire la dose d'opioïdes (approche multimodale){r('chou2016')}.</li>
<li><b>Acétaminophène + AINS</b> : association de 1re intention en douleur aiguë (dentaire, postopératoire); compter l'acétaminophène
contenu dans les associations avec la codéine, le tramadol ou l'oxycodone (au plus 4 g/j au total, renvoi a){r('ada2024', 'mono_tylenol')}.</li>
<li><b>Jamais deux AINS</b> ensemble, y compris un AINS topique avec un AINS oral (renvoi b).</li>
<li><b>Patient sous opioïde</b> : ajouter acétaminophène et AINS (épargne d'opioïdes); éviter d'ajouter un gabapentinoïde, une
benzodiazépine ou un autre sédatif (dépression respiratoire; risque de décès lié aux opioïdes environ 50 % plus élevé avec la gabapentine
à dose modérée ou élevée){r('gomes2017', 'gomes2018', 'busse2017')}.</li>
<li><b>Douleur neuropathique</b> : ligand α2δ + IRSN ou tricyclique (OPTION-DM); attention à l'association d'un IRSN ou d'un tricyclique
au tramadol ou au tapentadol (syndrome sérotoninergique){r('tesfaye2022')}.</li>
</ul>

<h2>5.5 Opioïdes</h2>
<ul>
<li>Douleur chronique non cancéreuse : préférer les non-opioïdes et les adjuvants; si un essai d'opioïde est justifié, viser moins de 50 mg
d'équivalent morphine par jour et rester sous 90 mg; chez un patient déjà au-delà de 90 mg, proposer une diminution graduelle{r('busse2017')}.</li>
<li>Ne pas prescrire d'opioïde en présence d'un trouble lié à l'usage d'une substance actif; traiter le trouble lié à l'usage d'opioïdes
(buprénorphine-naloxone, méthadone){r('busse2017')}.</li>
<li>Équivalence approximative de 90 mg de morphine par jour : codéine 600 mg, hydromorphone 18 mg, oxycodone 60 mg, tapentadol 300 mg
(monographies).</li>
<li>Remettre de la naloxone; prévoir un laxatif; réévaluer douleur et fonction à chaque renouvellement, et 1 à 4 semaines après chaque
amorce ou hausse{r('cdc2022')}.</li>
<li>Diminution : environ 10 % de la dose par mois, ou plus lentement, après des années d'usage; environ 10 % par semaine après un usage
de quelques semaines à quelques mois; avec soutien et traitement des symptômes de sevrage{r('cdc2022')}.</li>
</ul>

<h2>5.6 Situations spéciales</h2>
<ul>
<li><b>Personne âgée</b> : acétaminophène et AINS topique d'abord; éviter l'usage prolongé des AINS oraux, les relaxants musculaires et les
tricycliques; doses de départ plus faibles et ajustement à la fonction rénale (gabapentinoïdes, opioïdes){r('beers2023', 'neupsig2025')}.</li>
<li><b>Insuffisance rénale</b> : éviter les AINS (contre-indiqués si ClCr &lt; 30 ml/min), la morphine et la codéine (métabolites actifs),
la duloxétine, le tramadol et le tapentadol si ClCr &lt; 30 ml/min; ajuster les gabapentinoïdes; l'hydromorphone (à dose réduite) et la
buprénorphine transdermique sont préférées si un opioïde est nécessaire (monographies).</li>
<li><b>Grossesse</b> : acétaminophène en 1re intention; AINS : prudence aux 1er et 2e trimestres, risque d'oligoamnios à partir
d'environ 20 semaines, contre-indiqués au 3e trimestre; les monographies canadiennes contre-indiquent la plupart des opioïdes pendant la
grossesse{r('mono_ibuprofene', 'mono_naprosyn')}. <b>Allaitement</b> : acétaminophène et ibuprofène compatibles; la plupart des
monographies d'opioïdes contre-indiquent l'allaitement; codéine et tramadol à éviter (métaboliseurs ultrarapides du CYP2D6){r('lactmed')}.</li>
</ul>
"""


def fiche_html(i):
    c, f = COL[i], fiches.FICHES[i]
    rows = [("Classe", f["classe"]), ("Présentations", f["formes"]), ("Indications au Canada", f["indications"]),
            ("Dose de départ", f["depart"]), ("Augmentation", f["titration"]), ("Dose habituelle", f["habituelle"]),
            ("Dose maximale", f["max"]), ("Personne âgée", f["ages"]), ("Insuffisance hépatique", f["ih"]),
            ("Insuffisance rénale", f["ir"]), ("Administration", f["prise"]), ("Contre-indications et interactions", f["ci"]),
            ("Effets et surveillance", f["surveillance"]), ("Arrêt", f["arret"]), ("Couverture RAMQ", f["ramq"]),
            ("Co-analgésie", f["coanalgesie"])]
    tr = "".join(f'<tr class="{"cle" if k in ("Dose de départ", "Augmentation", "Dose habituelle", "Dose maximale") else "ramq" if k == "Couverture RAMQ" else ""}">'
                 f'<th>{e(k)}</th><td>{e(v)}</td></tr>' for k, v in rows)
    bl = f' <span class="nv b-{c["bloc"]}">{e(data.BLOCS[c["bloc"]])}</span>'
    return (f'<div class="fiche f-{c["bloc"]}" id="f-{i}"><h3>{e(nom(i))} <span class="mq">{e(c["marque"])}</span>{bl}</h3>'
            f'<table class="ft"><tbody>{tr}</tbody></table><p class="fref">Sources : {cites(f["refs"])}</p></div>')


def partie6():
    o = ['<h1 id="p6"><span>6</span> Fiches posologiques</h1>',
         '<p class="intro">Adulte, douleur aiguë ou chronique non cancéreuse. Doses quotidiennes sauf mention contraire. Sources : '
         'monographies canadiennes (lues en décembre 2026), NeuPSIG 2025, Busse 2017, CDC 2022; statut RAMQ selon les avis de l\'INESSS '
         '(vérifier la Liste en vigueur). IH : insuffisance hépatique; IR : insuffisance rénale; ClCr : clairance de la créatinine; ÉM : '
         'équivalent morphine; HS : au coucher; q4–6h : toutes les 4 à 6 heures; BID, TID, QID : deux, trois, quatre fois par jour.</p>']
    o += [fiche_html(i) for i in data.IDS]
    return "\n".join(o)


def partie7():
    tr = "".join(f'<tr class="r-{COL[i]["bloc"]}"><th>{e(nom(i))}</th>' + "".join(f"<td>{e(x)}</td>" for x in fiches.RECAP[i]) + "</tr>"
                 for i in data.IDS)
    return f"""
<h1 id="p7"><span>7</span> Récapitulatif des doses</h1>
<table class="recap"><thead><tr><th>Molécule</th><th>Départ</th><th>Paliers / délai minimal</th><th>Dose habituelle</th><th>Maximum</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">VL : vente libre. j1 : 1er jour. DPN : neuropathie diabétique. ÉM : mg d'équivalent morphine par jour. Opioïdes en douleur
chronique : moins de 50 mg d'équivalent morphine par jour de préférence, et moins de 90 (Busse 2017); en douleur aiguë, 3 jours ou moins le
plus souvent, au plus 7. Gabapentinoïdes : ajuster à la clairance de la créatinine. Voir les fiches pour les ajustements (personne âgée,
insuffisance hépatique ou rénale).</p>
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
<h1 class="titre">Individualiser le traitement<br>de la douleur</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026</p>
<p class="resume">Choisir un analgésique selon le type de douleur, aiguë ou chronique (adulte, douleur non cancéreuse), et selon le
traitement déjà en cours (co-analgésie) : méthode, règles de cotation, justification de chacune des {S['lignes']} lignes et fiches
posologiques des {S['mol']} molécules (non-opioïdes, co-analgésiques et opioïdes), avec leur couverture RAMQ.</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Méthode du tableau d'Eric Teboul M.D.</b> Ce guide et son tableau appliquent à la douleur la méthode, la
présentation et la légende du tableau « Individualiser le traitement par antidépresseur » d'Eric Teboul M.D. (mai 2017). Tableau original :
<a href="{SITE}{refs.TABLEAU_2017}">www.morand.org{refs.TABLEAU_2017}</a>.</p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les
monographies; vérifier la Liste des médicaments de la RAMQ en vigueur. Toutes les molécules sont commercialisées au Canada en décembre 2026;
le diclofénac topique, le tramadol, le tapentadol et la buprénorphine transdermique ne sont pas inscrits à la Liste de la RAMQ.</p>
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
.fiche.f-adj h3 { background: #D9F2C4; } .fiche.f-opi h3 { background: #FFF4BF; }
.fiche h3 .mq { font-weight: normal; }
.fiche .nv { font-size: 8pt; font-weight: normal; background: #fff; border: 1px solid #000; padding: 1px 6px; margin-left: 6px; }
table.ft { margin: 0; } table.ft th { width: 24%; background: #f2f2f2; font-weight: bold; }
table.ft tr.cle th { background: #FFCC99; } table.ft tr.cle td { background: #fffaf3; font-weight: bold; }
table.ft tr.ramq th { background: #CCFFCC; }
.coa { font-size: 9.3pt; background: #f2fbea; padding: 2px 4px; }
.fref { font-size: 8.5pt; color: #555; margin-top: 2px; }
table.recap th, table.recap td { font-size: 8.8pt; } table.recap tbody th { background: #CCFFFF; width: 17%; }
table.recap tr.r-adj th { background: #D9F2C4; } table.recap tr.r-opi th { background: #FFF4BF; }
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
    return f'<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — douleur 2026</title><style>{CSS}</style></head><body>{contenu}</body></html>'


if __name__ == "__main__":
    open(os.path.join(OUT, "guide_a.html"), "w", encoding="utf-8").write(doc(couverture() + partie1() + partie2()))
    open(os.path.join(OUT, "guide_b.html"), "w", encoding="utf-8").write(
        doc(partie4() + partie5() + partie6() + partie7() + references()))
    print(S)
