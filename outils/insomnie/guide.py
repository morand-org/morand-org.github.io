# -*- coding: utf-8 -*-
"""Guide détaillé 2026 du tableau de l'insomnie (HTML -> PDF). Parties : méthode et sources, structure et règles de cotation,
[tableau inséré], justification ligne par ligne, principes de prescription, fiches posologiques, récapitulatif, références."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import data, refs, fiches

OUT = os.environ.get("INS_TMP") or os.path.join(tempfile.gettempdir(), "insomnie-guide")   # fichiers intermédiaires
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
<h2>1.1 Pourquoi un tableau de l'insomnie</h2>
<p>La thérapie cognitivo-comportementale de l'insomnie (TCC-I) est le traitement de 1re intention de l'insomnie chronique, quels que soient
l'âge et les maladies associées{r('riemann2023', 'dangvu2024', 'morin2024')}. Un médicament se justifie quand la TCC-I est inefficace, non
accessible ou insuffisante, ou pour une insomnie aiguë. Le choix dépend alors du <b>type d'insomnie</b> (endormissement, maintien du
sommeil, retard de phase), de la <b>durée prévue</b> (4 semaines ou moins, ou davantage) et du patient : âge, risque de chute, apnée du
sommeil, consommation de substances, comorbidités et interactions. Les antagonistes des récepteurs de l'orexine (lemborexant, daridorexant)
sont les seuls hypnotiques recommandés au-delà de 4 semaines; les hypnotiques Z et les benzodiazépines sont à éviter après 65 ans; la
trazodone et la quétiapine, très prescrites, reposent sur peu de données{r('riemann2023', 'beers2023', 'everitt2018')}.</p>

<h2>1.2 Ce qui est repris du tableau d'Eric Teboul M.D.</h2>
<p>Le tableau « Individualiser le traitement par antidépresseur » (Eric Teboul M.D., mai 2017){r(refs.ORIGINE)} a fourni la méthode
(croiser des molécules avec des caractéristiques du patient), la présentation (une page lettre en paysage, molécules en colonnes,
caractéristiques en lignes regroupées par thème) et la légende (O avantageux, X désavantageux). Les règles de cotation explicites, le lien
entre chaque ligne et ses références et les fiches posologiques sont ceux des tableaux des antidépresseurs, de l'anxiété et de la douleur
2026.</p>

<h2>1.3 Canada et RAMQ</h2>
<p>Toutes les molécules retenues sont commercialisées au Canada en décembre 2026 (base de données sur les produits pharmaceutiques de Santé
Canada). Le suvorexant (Belsomra®), autorisé en 2018, n'est pas commercialisé. Une ligne du tableau (« médicament couvert par la RAMQ »)
et la fiche de chaque molécule précisent sa couverture : sont <b>non inscrits</b> à la Liste des médicaments de la RAMQ le lemborexant et le
daridorexant (refus d'inscription recommandé par l'INESSS en juin 2025, décision du ministre suspendue){r('inesss_dayvigo', 'inesss_quviviq')},
ainsi que la doxépine à faible dose, la zopiclone, l'eszopiclone et le zolpidem{r('rushgq2026')}. Le témazépam, le lorazépam, l'oxazépam, la
trazodone, la mirtazapine, la quétiapine et la gabapentine sont inscrits. Les options préférées après 65 ans et pour un traitement prolongé
sont donc à la charge du patient ou de son assureur privé, ce qui peut inciter à prescrire des agents moins appropriés : l'outil d'aide à la
décision n'en tient compte que si la ligne RAMQ est cochée. La Liste de la RAMQ n'a pas pu être consultée directement (accès automatisé
refusé par le site) : vérifier la Liste en vigueur.</p>

<h2>1.4 Sources</h2>
<table class="std">
<thead><tr><th>Source</th><th>Usage dans le tableau</th></tr></thead>
<tbody>
<tr><td><b>Lignes directrices</b> : European Insomnia Guideline 2023{r('riemann2023')}, AASM 2017 (traitement pharmacologique de
l'insomnie chronique){r('sateia2017')}, consensus Delphi canadien 2024{r('morin2024')}</td><td>rang de chaque classe selon le type
d'insomnie et la durée (court terme, plus de 4 semaines); molécules non recommandées</td></tr>
<tr><td><b>Québec</b> : Le Médecin du Québec 2024 (Dang-Vu){r('dangvu2024')}, fiche RUSHGQ des hypnosédatifs (janvier 2026) et fiche du
CIUSSS du Nord-de-l'Île-de-Montréal (février 2026){r('rushgq2026', 'ciusssnim2026')}</td><td>algorithme adapté au Québec (ADRO ou doxépine
après 65 ans), couverture RAMQ, prix, place des agents hors indication selon la comorbidité</td></tr>
<tr><td><b>Déprescription et personne âgée</b> : ligne directrice canadienne de Pottie 2018{r('pottie2018')}, critères de Beers
2023{r('beers2023')}</td><td>lignes « âge ≥ 65 ans », « chutes » et « sevrage souhaité »; diminution graduelle</td></tr>
<tr><td><b>Monographies canadiennes</b> (lues en décembre 2026)</td><td>indications, doses, contre-indications (cotes XX), interactions
(CYP3A4), apnée du sommeil, narcolepsie, comportements complexes du sommeil</td></tr>
<tr><td><b>Avis de l'INESSS</b> au ministre</td><td>ligne RAMQ et statut de chaque fiche</td></tr>
<tr><td>Méta-analyses, revues et essais ciblés</td><td>méta-analyse en réseau de De Crescenzo 2022, antidépresseurs (Everitt 2018), démence
(McCleery 2020), ADRO à long terme (Kärppä 2020, Kunz 2023) et dans l'apnée du sommeil (Kushida 2025, Boof 2021), jambes sans repos (AASM
2025), retard de phase (AASM 2015), gabapentine et opioïdes (Gomes 2017; Evoy 2017)</td></tr>
</tbody></table>

<h2>1.5 Limites</h2>
<ol class="limites">
<li><b>Adulte, traitement médicamenteux.</b> L'enfant, l'adolescent, l'insomnie du travail posté, les parasomnies et le sevrage d'alcool
sont hors du cadre; la TCC-I, l'hygiène du sommeil et la luminothérapie ne sont pas cotées.</li>
<li><b>Lignes directrices étrangères.</b> Les recommandations détaillées du consensus Delphi canadien n'ont pas pu être consultées en texte
intégral; l'algorithme québécois (Le Médecin du Québec 2024, RUSHGQ 2026) qui s'en inspire a servi de référence canadienne, avec
l'European Insomnia Guideline 2023 et l'AASM 2017.</li>
<li><b>Usage hors indication.</b> Lorazépam, oxazépam, trazodone, mirtazapine, quétiapine et gabapentine n'ont pas d'indication canadienne
pour l'insomnie (renvoi e).</li>
<li><b>Peu de comparaisons directes</b> entre les classes, surtout à long terme; les cotes O et OO traduisent le rang dans les lignes
directrices. Une case vide signifie le plus souvent qu'aucune donnée ne justifie un avantage ou un désavantage.</li>
<li><b>Couverture RAMQ</b> établie d'après les avis de l'INESSS et des fiches québécoises de 2026, la Liste n'ayant pu être consultée
directement.</li>
</ol>
"""


def partie2():
    blocs = [
        ("ind", "Indiqués pour l'insomnie (bleu)", "antagonistes des récepteurs de l'orexine (court ou long terme, tout âge), doxépine à faible "
                                                   "dose (maintien du sommeil), hypnotiques Z (4 semaines ou moins, avant 65 ans)"),
        ("bzd", "Benzodiazépines (bleu foncé)", "courte durée seulement, si les options précédentes ne conviennent pas; lorazépam et "
                                                "oxazépam hors indication (renvoi d)"),
        ("hors", "Hors indication, selon la comorbidité (jaune)", "proposés seulement si le patient a une comorbidité qu'ils traitent "
                                                                 "aussi : dépression, douleur, jambes sans repos, trouble psychotique (renvoi e)"),
        ("mvl", "Vente libre (vert)", "mélatonine (retard de phase) et antihistaminiques sédatifs (non recommandés), souvent essayés avant "
                                      "la consultation"),
    ]
    tr = "".join(f"<tr><td><b>{t}</b></td><td>{liste(PAR_BLOC[b])}</td><td>{e(p)}</td></tr>" for b, t, p in blocs)
    grp = "".join(f"<li><b>{e(g['titre'].capitalize())}</b> ({len(g['lignes'])} lignes)</li>" for g in data.GROUPES)
    return f"""
<h1 id="p2"><span>2</span> Structure du tableau et règles de cotation</h1>
<h2>2.1 {S['mol']} molécules en quatre blocs</h2>
<table class="std blocs">
<thead><tr><th>Bloc</th><th>Molécules</th><th>Place</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">Statut RAMQ : voir la ligne correspondante, le renvoi h et la fiche de chaque molécule.</p>

<h2>2.2 Molécules volontairement exclues</h2>
<ul>
<li><b>Suvorexant</b> (Belsomra®) : autorisé au Canada, mais non commercialisé. <b>Zaléplon, ramelteon, mélatonine à libération
prolongée</b> (Circadin®) : non offerts au Canada.</li>
<li><b>Flurazépam, nitrazépam, triazolam</b> : encore commercialisés, mais longue demi-vie (flurazépam, nitrazépam : somnolence le
lendemain, chutes) ou amnésie et rebond (triazolam); le témazépam, le lorazépam et l'oxazépam représentent les benzodiazépines.</li>
<li><b>Amitriptyline et autres tricycliques</b> à dose hypnotique : ne sont plus recommandés pour l'insomnie (RUSHGQ 2026); voir l'outil de
la douleur pour la douleur neuropathique. <b>Prégabaline</b> : représentée par la gabapentine (jambes sans repos, douleur).</li>
<li><b>Autres antipsychotiques</b> (olanzapine, rispéridone) : non recommandés pour l'insomnie (European Insomnia Guideline 2023).</li>
<li><b>Cannabinoïdes, valériane et autres produits naturels</b> : données insuffisantes ou négatives (European Insomnia Guideline 2023;
AASM 2017).</li>
</ul>

<h2>2.3 {S['lignes']} lignes en {len(data.GROUPES)} groupes</h2>
<ul>{grp}</ul>
<p>Le premier groupe décrit le type d'insomnie (endormissement, maintien, retard de phase; il faut en cocher au moins un dans l'outil), la
durée prévue du traitement et la situation d'un patient qui prend déjà un hypnotique Z ou une benzodiazépine. Les autres groupes reprennent
la structure des tableaux des antidépresseurs, de l'anxiété et de la douleur. Sur les {S['tot']} cases du tableau, {S['cases']} sont
cotées.</p>

<h2>2.4 Règles de cotation</h2>
<table class="std regles">
<tbody>
<tr><td><b class="av">OO</b></td><td>pour un type d'insomnie ou une durée : traitement <b>de 1re intention</b> selon les lignes
directrices (recommandation forte ou option privilégiée au Québec). Ailleurs : avantage net appuyé par des lignes directrices ou des
ECR.</td></tr>
<tr><td><b class="av">O</b></td><td>type d'insomnie : option efficace de 2e rang ou recommandation faible; ailleurs : avantage probable ou
données favorables plus limitées.</td></tr>
<tr><td>(vide)</td><td>neutre, sans effet sur ce type d'insomnie, ou données insuffisantes pour trancher (en grossesse, des données
insuffisantes valent un X : préférer un agent mieux documenté).</td></tr>
<tr><td><b class="de">X</b></td><td>désavantage (effet indésirable, interaction ou donnée défavorable), « non recommandé » par les lignes
directrices, ou non inscrit à la RAMQ; prudence ou ajustement de dose requis.</td></tr>
<tr><td><b class="de">XX</b></td><td><b>contre-indiqué</b> selon la monographie canadienne, recommandation forte contre (p. ex.
antihistaminiques après 65 ans, critères de Beers), ou risque grave pour ce patient (quétiapine dans la démence).</td></tr>
</tbody></table>

<h2>2.5 Comment lire le tableau</h2>
<ul>
<li>Repérer d'abord la ligne du type d'insomnie et celle de la durée prévue : les molécules cotées O ou OO sont les choix de départ.</li>
<li>Parcourir ensuite les lignes qui décrivent le patient et écarter les molécules marquées X ou XX; un XX exclut la molécule.</li>
<li>Les agents hors indication (jaune) ne s'envisagent que si le patient a la comorbidité qu'ils traitent aussi.</li>
<li>Toujours associer la TCC-I et prévoir, dès le départ, la durée et la façon d'arrêter.</li>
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

<h2>5.1 Avant de prescrire</h2>
<ul>
<li>Confirmer une <b>insomnie chronique</b> (difficulté d'endormissement ou de maintien, ou réveil précoce, avec une répercussion diurne,
au moins 3 nuits par semaine depuis au moins 3 mois) ou une insomnie aiguë liée à un événement; tenir un agenda du sommeil{r('dangvu2024')}.</li>
<li>Rechercher un <b>trouble du rythme circadien</b> (retard de phase : mélatonine et lumière le matin), une <b>apnée du sommeil</b>
(ronflement, somnolence diurne : polysomnographie), un <b>syndrome des jambes sans repos</b> (ferritine), une dépression, un trouble anxieux,
une douleur, et les substances qui nuisent au sommeil (caféine, alcool, nicotine, stimulants, corticostéroïdes, bupropion, ISRS ou IRSN
activateurs){r('dangvu2024', 'winkelman2025')}.</li>
<li>Proposer la <b>TCC-I</b> à tous (en personne, en groupe ou en ligne), y compris en association avec un médicament{r('riemann2023', 'morin2024')}.</li>
</ul>

<h2>5.2 Choisir selon la durée et l'âge</h2>
<ul>
<li><b>4 semaines ou moins, avant 65 ans</b> : ADRO, hypnotique Z, benzodiazépine ou doxépine à faible dose (maintien du sommeil
seulement){r('riemann2023', 'dangvu2024')}.</li>
<li><b>65 ans et plus</b> : ADRO ou doxépine à faible dose; éviter les hypnotiques Z, les benzodiazépines et les antihistaminiques
(critères de Beers){r('beers2023', 'dangvu2024')}.</li>
<li><b>Plus de 4 semaines</b> : ADRO (efficacité maintenue sur 12 mois, sans dépendance ni rebond observés); réévaluer périodiquement la
pertinence de poursuivre{r('riemann2023', 'karppa2020', 'kunz2023')}.</li>
<li><b>Hors indication</b> : trazodone, mirtazapine, quétiapine et gabapentine seulement si une comorbidité le justifie (dépression,
douleur, jambes sans repos, trouble psychotique); la quétiapine n'est pas un hypnotique{r('everitt2018', 'rushgq2026')}.</li>
<li>Prescrire la plus faible dose efficace, à prendre juste avant le coucher avec 7 heures de sommeil possibles; prévenir de la somnolence le
lendemain (conduite automobile), des comportements complexes du sommeil et de l'effet de l'alcool.</li>
</ul>

<h2>5.3 Cesser un hypnotique Z ou une benzodiazépine pris au long cours</h2>
<ul>
<li>Proposer la diminution à tout adulte qui en prend depuis plus de 4 semaines pour l'insomnie (recommandation forte après 65 ans);
expliquer les bénéfices (moins de chutes, de troubles cognitifs et d'accidents){r('pottie2018')}.</li>
<li>Diminuer d'environ 25 % toutes les 2 semaines, puis de 12,5 % vers la fin, avec des jours sans médicament en fin de diminution; adapter
le rythme au patient; associer la TCC-I{r('pottie2018')}.</li>
<li>Symptômes de sevrage possibles (insomnie de rebond, anxiété, irritabilité) pendant quelques jours à quelques semaines; ne pas arrêter
brusquement (convulsions après un usage prolongé à forte dose).</li>
<li>Si un hypnotique reste nécessaire, un ADRO peut être amorcé pendant la diminution (aucune tolérance croisée; données limitées){r('ciusssnim2026')}.</li>
</ul>

<h2>5.4 Situations particulières</h2>
<ul>
<li><b>Apnée du sommeil</b> : traiter l'apnée; hypnotiques Z et témazépam contre-indiqués dans l'apnée importante; ADRO sans effet
respiratoire notable dans l'apnée légère à modérée{r('mono_imovane', 'mono_restoril', 'kushida2025', 'boof2021')}.</li>
<li><b>Trouble neurocognitif</b> : éviter benzodiazépines, hypnotiques Z, antihistaminiques et quétiapine; trazodone 50 mg et lemborexant :
données limitées{r('beers2023', 'mccleery2020', 'dangvu2024')}.</li>
<li><b>Trouble lié aux substances</b> : éviter benzodiazépines, hypnotiques Z et gabapentine; préférer un ADRO, la doxépine à faible dose
ou la trazodone{r('evoy2017')}.</li>
<li><b>Grossesse</b> : TCC-I d'abord; benzodiazépines et hypnotiques Z non recommandés; données insuffisantes pour les ADRO et la
mélatonine{r('mono_restoril')}.</li>
</ul>
"""


def fiche_html(i):
    c, f = COL[i], fiches.FICHES[i]
    rows = [("Classe", f["classe"]), ("Présentations", f["formes"]), ("Indications au Canada", f["indications"]),
            ("Dose de départ", f["depart"]), ("Augmentation", f["titration"]), ("Dose habituelle", f["habituelle"]),
            ("Dose maximale", f["max"]), ("Personne âgée", f["ages"]), ("Insuffisance hépatique", f["ih"]),
            ("Insuffisance rénale", f["ir"]), ("Administration", f["prise"]), ("Contre-indications et interactions", f["ci"]),
            ("Effets et surveillance", f["surveillance"]), ("Arrêt", f["arret"]), ("Couverture RAMQ", f["ramq"]),
            ("Place dans le traitement", f["place"])]
    tr = "".join(f'<tr class="{"cle" if k in ("Dose de départ", "Augmentation", "Dose habituelle", "Dose maximale") else "ramq" if k == "Couverture RAMQ" else ""}">'
                 f'<th>{e(k)}</th><td>{e(v)}</td></tr>' for k, v in rows)
    bl = f' <span class="nv b-{c["bloc"]}">{e(data.BLOCS[c["bloc"]])}</span>'
    return (f'<div class="fiche f-{c["bloc"]}" id="f-{i}"><h3>{e(nom(i))} <span class="mq">{e(c["marque"])}</span>{bl}</h3>'
            f'<table class="ft"><tbody>{tr}</tbody></table><p class="fref">Sources : {cites(f["refs"])}</p></div>')


def partie6():
    o = ['<h1 id="p6"><span>6</span> Fiches posologiques</h1>',
         '<p class="intro">Adulte. Dose au coucher sauf mention contraire. Sources : monographies canadiennes (lues en décembre 2026), '
         'Le Médecin du Québec 2024, fiche RUSHGQ 2026, Pottie 2018; statut RAMQ selon les avis de l\'INESSS et la fiche RUSHGQ (vérifier la '
         'Liste en vigueur). IH : insuffisance hépatique; IR : insuffisance rénale; ClCr : clairance de la créatinine; HS : au coucher; '
         'ADRO : antagoniste double des récepteurs de l\'orexine.</p>']
    o += [fiche_html(i) for i in data.IDS]
    return "\n".join(o)


def partie7():
    tr = "".join(f'<tr class="r-{COL[i]["bloc"]}"><th>{e(nom(i))}</th>' + "".join(f"<td>{e(x)}</td>" for x in fiches.RECAP[i]) + "</tr>"
                 for i in data.IDS)
    return f"""
<h1 id="p7"><span>7</span> Récapitulatif des doses</h1>
<table class="recap"><thead><tr><th>Molécule</th><th>Départ</th><th>Paliers / délai minimal</th><th>Dose habituelle</th><th>Maximum</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">HS : au coucher. ♀ : femme; ♂ : homme. IH mod. : insuffisance hépatique modérée. DPH : diphenhydramine. Hypnotiques Z et benzodiazépines : 4 semaines ou moins, à éviter après 65 ans; diminuer graduellement après un usage prolongé (Pottie 2018). Voir les fiches pour les ajustements (personne âgée, insuffisance hépatique ou rénale, inhibiteurs du CYP3A4).</p>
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
<h1 class="titre">Individualiser le traitement<br>de l'insomnie</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026</p>
<p class="resume">Choisir un médicament contre l'insomnie chez l'adulte selon le type d'insomnie, la durée prévue du traitement et le profil
du patient, lorsque la thérapie cognitivo-comportementale ne suffit pas : méthode, règles de cotation, justification de chacune des
{S['lignes']} lignes et fiches posologiques des {S['mol']} molécules, avec leur couverture RAMQ.</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Méthode du tableau d'Eric Teboul M.D.</b> Ce guide et son tableau appliquent à l'insomnie la méthode, la
présentation et la légende du tableau « Individualiser le traitement par antidépresseur » d'Eric Teboul M.D. (mai 2017). Tableau original :
<a href="{SITE}{refs.TABLEAU_2017}">www.morand.org{refs.TABLEAU_2017}</a>.</p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les
monographies; vérifier la Liste des médicaments de la RAMQ en vigueur. Toutes les molécules sont commercialisées au Canada en décembre 2026;
le lemborexant, le daridorexant, la doxépine à faible dose, la zopiclone, l'eszopiclone et le zolpidem ne sont pas inscrits à la Liste de la
RAMQ.</p>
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
.fiche.f-bzd h3 { background: #B8CCE4; } .fiche.f-hors h3 { background: #FFF4BF; } .fiche.f-mvl h3 { background: #D9F2C4; }
.fiche h3 .mq { font-weight: normal; }
.fiche .nv { font-size: 8pt; font-weight: normal; background: #fff; border: 1px solid #000; padding: 1px 6px; margin-left: 6px; }
table.ft { margin: 0; } table.ft th { width: 24%; background: #f2f2f2; font-weight: bold; }
table.ft tr.cle th { background: #FFCC99; } table.ft tr.cle td { background: #fffaf3; font-weight: bold; }
table.ft tr.ramq th { background: #CCFFCC; }
.fref { font-size: 8.5pt; color: #555; margin-top: 2px; }
table.recap th, table.recap td { font-size: 8.8pt; } table.recap tbody th { background: #CCFFFF; width: 17%; }
table.recap tr.r-bzd th { background: #B8CCE4; } table.recap tr.r-hors th { background: #FFF4BF; } table.recap tr.r-mvl th { background: #D9F2C4; }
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
    return f'<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — insomnie 2026</title><style>{CSS}</style></head><body>{contenu}</body></html>'


if __name__ == "__main__":
    open(os.path.join(OUT, "guide_a.html"), "w", encoding="utf-8").write(doc(couverture() + partie1() + partie2()))
    open(os.path.join(OUT, "guide_b.html"), "w", encoding="utf-8").write(
        doc(partie4() + partie5() + partie6() + partie7() + references()))
    print(S)
