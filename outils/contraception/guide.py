# -*- coding: utf-8 -*-
"""Guide détaillé 2026 du tableau de la contraception (HTML -> PDF). Parties : méthode et sources, structure et règles de cotation,
[tableau inséré], justification ligne par ligne, principes de prescription, fiches des méthodes, récapitulatif pratique, références."""
import html, json, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import data, refs, fiches

OUT = os.environ.get("CON_TMP") or os.path.join(tempfile.gettempdir(), "contraception-guide")   # fichiers intermédiaires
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
<h2>1.1 Pourquoi un tableau de la contraception</h2>
<p>Le choix d'une méthode contraceptive repose sur trois éléments : l'<b>efficacité</b> (de 0,05 % de grossesses la 1re année avec
l'implant à 9 % avec la pilule en usage courant{r('trussell2011')}), les <b>préférences</b> de la patiente (prise quotidienne ou non,
saignements, hormones, retour de la fertilité, coût) et son <b>admissibilité médicale</b>. Le consensus canadien et le Protocole de
contraception du Québec recommandent de présenter d'abord les méthodes de longue durée (DIU, implant), puis de laisser la patiente
choisir{r('black2015a', 'inspq2024')}. Les critères d'admissibilité médicale classent chaque situation en 4 catégories : 1, aucune
restriction; 2, avantages généralement supérieurs aux risques; 3, risques généralement supérieurs aux avantages; 4, risque
inacceptable{r('inspq2024', 'usmec2024')}. Le tableau croise ces critères, les préférences et les bénéfices non contraceptifs
(règles abondantes, dysménorrhée, acné) pour {S['mol']} méthodes, et permet de choisir la pilule combinée précise (progestatif, dose
d'éthinylestradiol, schéma).</p>

<h2>1.2 Ce qui est repris du tableau d'Eric Teboul M.D.</h2>
<p>Le tableau « Individualiser le traitement par antidépresseur » (Eric Teboul M.D., mai 2017){r(refs.ORIGINE)} a fourni la méthode
(croiser des traitements avec des caractéristiques de la patiente), la présentation (une page lettre en paysage, méthodes en colonnes,
caractéristiques en lignes regroupées par thème) et la légende (O avantageux, X désavantageux). Les règles de cotation explicites, le lien
entre chaque ligne et ses références et les fiches sont ceux des autres tableaux 2026 (antidépresseurs, anxiété, douleur, insomnie).</p>

<h2>1.3 Canada et RAMQ</h2>
<p>Tous les produits retenus sont commercialisés au Canada en décembre 2026 (base de données sur les produits pharmaceutiques de Santé
Canada). Une ligne du tableau (« préfère une méthode couverte par la RAMQ ») et la fiche de chaque méthode précisent sa couverture :
toutes les méthodes hormonales du tableau sont <b>inscrites</b> à la Liste des médicaments de la RAMQ (au moins une version; avis de
l'INESSS pour Kyleena®, Nexplanon®, Depo-Provera® en seringue préremplie, Slynd® et Nextstellis®, ce dernier inscrit en août
2025){r('inesss_kyleena', 'inesss_nexplanon', 'inesss_depo', 'inesss_slynd', 'inesss_nextstellis')}. Le <b>DIU au cuivre</b>, instrument
médical, n'est pas remboursé (environ 70 à 200 $ pour 3 à 10 ans; gratuit s'il est inséré lors d'une interruption de
grossesse){r('fqpn2026')}. La Liste de la RAMQ n'a pas pu être consultée directement (accès automatisé refusé par le site) : vérifier la
Liste en vigueur et la couverture de l'assureur privé.</p>

<h2>1.4 Sources</h2>
<table class="std">
<thead><tr><th>Source</th><th>Usage dans le tableau</th></tr></thead>
<tbody>
<tr><td><b>Critères d'admissibilité médicale</b> : Protocole de contraception du Québec (INSPQ, mise à jour 2024, annexe VI){r('inspq2024')}
et U.S. MEC 2024 (tableau K1){r('usmec2024')}</td><td>catégories 1 à 4 de chaque méthode pour chaque situation : cotes XX et X des
groupes Âge, Risque cardiovasculaire, Autres antécédents et Interactions</td></tr>
<tr><td><b>Monographies canadiennes</b> (lues en décembre 2026)</td><td>contre-indications (XX même quand la catégorie est plus basse :
injection, implant, pilules), indications (acné, ménorragie, endométriose), efficacité, saignements, retour de la fertilité, oublis</td></tr>
<tr><td><b>Consensus canadien sur la contraception</b> (SOGC 2015-2017){r('black2015a', 'black2015b', 'black2016a', 'black2016b', 'black2017')}
et ligne directrice sur la dysménorrhée{r('burnett2017')}</td><td>place des méthodes de longue durée, bénéfices non contraceptifs,
adolescentes et nullipares</td></tr>
<tr><td><b>Revues Cochrane et synthèses</b> : efficacité (Trussell 2011){r('trussell2011')}, TEV selon le progestatif (de Bastos
2014){r('debastos2014')}, schéma continu (Edelman 2014){r('edelman2014')}, dose d'EE (Gallo 2013){r('gallo2013')}, poids (Gallo 2014; Lopez
2016){r('gallo2014', 'lopez2016')}, acné (Arowojolu 2012){r('arowojolu2012')}, syndrome prémenstruel (Ma 2023){r('ma2023')}, ménorragie
(Bofill Rodriguez 2020){r('bofill2020')}</td><td>lignes des préférences et des bénéfices recherchés; choix de la pilule combinée</td></tr>
<tr><td><b>Avis de l'INESSS</b> et <b>FQPN</b></td><td>ligne RAMQ et statut de chaque fiche</td></tr>
</tbody></table>

<h2>1.5 Limites</h2>
<ol class="limites">
<li><b>Contraception réversible seulement.</b> La contraception d'urgence, les méthodes barrières et naturelles et la stérilisation sont
hors du cadre; aucune méthode du tableau ne protège des ITS.</li>
<li><b>Monographies plus strictes que les critères.</b> Pour l'injection (antécédent de TEV, AVC, HTA grave, tabac après 35 ans,
migraine avec aura, maladie hépatique), l'implant (antécédent de thrombose) et plusieurs pilules (tabac après 35 ans), les monographies
canadiennes contre-indiquent des situations de catégorie 1 à 3. Le tableau suit la monographie (XX); la justification de chaque ligne
donne aussi la catégorie, pour une décision éclairée hors monographie.</li>
<li><b>Une colonne, plusieurs produits.</b> Une colonne regroupe les produits de même composition (marque et génériques; Min-Ovral® et
Seasonale® pour le lévonorgestrel à 30 µg); leurs monographies peuvent différer sur des points mineurs.</li>
<li><b>Peu de comparaisons directes</b> entre les pilules, sauf pour le risque de TEV (études observationnelles, résultats discordants :
risque relatif plus élevé avec la drospirénone et le désogestrel selon de Bastos 2014 et les monographies, données plus rassurantes selon
l'INSPQ 2024). Les taux d'efficacité proviennent de données américaines.</li>
<li><b>Couverture RAMQ</b> établie d'après les avis de l'INESSS et la FQPN, la Liste n'ayant pu être consultée directement.</li>
</ol>
"""


def partie2():
    blocs = [
        ("ldar", "Longue durée (bleu)", "méthodes les plus efficaces, sans action quotidienne : DIU au cuivre (sans hormone), DIU au "
                                        "lévonorgestrel 52 et 19,5 mg, implant à l'étonogestrel"),
        ("prog", "Progestatif seul (bleu foncé)", "sans œstrogène : injection toutes les 12 semaines, pilules à la noréthindrone (fenêtre "
                                                  "de 3 heures) ou à la drospirénone (fenêtre de 24 heures)"),
        ("nono", "Combinés non oraux (jaune)", "timbre hebdomadaire et anneau vaginal mensuel : mêmes contre-indications que les pilules "
                                               "combinées"),
        ("coc", "Pilules combinées (vert)", "7 pilules, du lévonorgestrel (risque de TEV le plus faible) à l'estétrol, avec des doses "
                                            "d'éthinylestradiol de 20 à 35 µg et des schémas 21/7, 24/4, 84/7 et triphasique"),
    ]
    tr = "".join(f"<tr><td><b>{t}</b></td><td>{liste(PAR_BLOC[b])}</td><td>{e(p)}</td></tr>" for b, t, p in blocs)
    grp = "".join(f"<li><b>{e(g['titre'].capitalize())}</b> ({len(g['lignes'])} lignes)</li>" for g in data.GROUPES)
    return f"""
<h1 id="p2"><span>2</span> Structure du tableau et règles de cotation</h1>
<h2>2.1 {S['mol']} méthodes en quatre blocs</h2>
<table class="std blocs">
<thead><tr><th>Bloc</th><th>Méthodes</th><th>Place</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">Statut RAMQ : voir la ligne correspondante, le renvoi h et la fiche de chaque méthode.</p>

<h2>2.2 Produits volontairement exclus</h2>
<ul>
<li><b>Contraception d'urgence</b> (lévonorgestrel 1,5 mg, ulipristal, DIU au cuivre posé en urgence), <b>méthodes barrières et
naturelles</b>, <b>stérilisation et vasectomie</b> : hors du cadre du tableau.</li>
<li><b>Jaydess®</b> (DIU au lévonorgestrel 13,5 mg) : retiré du marché canadien.</li>
<li><b>Cyprotérone et éthinylestradiol</b> (Diane-35® et génériques) : traitement de l'acné et de l'hirsutisme plutôt que contraceptif de
1re intention, risque de TEV plus élevé qu'avec le lévonorgestrel (de Bastos 2014).</li>
<li><b>Autres pilules combinées</b> (noréthindrone et EE, autres triphasiques, autres marques de lévonorgestrel) : représentées par les
colonnes de même progestatif et de même dose d'EE.</li>
<li><b>Diénogest seul</b> (Visanne®) : traitement de l'endométriose, non indiqué comme contraceptif.</li>
</ul>

<h2>2.3 {S['lignes']} lignes en {len(data.GROUPES)} groupes</h2>
<ul>{grp}</ul>
<p>Les deux premiers groupes décrivent ce que la patiente souhaite (efficacité, prise quotidienne ou non, saignements, hormones,
grossesse prévue, coût) et les bénéfices recherchés (règles abondantes, dysménorrhée, acné, syndrome prémenstruel). Les autres reprennent
les critères d'admissibilité médicale. Sur les {S['tot']} cases du tableau, {S['cases']} sont cotées.</p>

<h2>2.4 Règles de cotation</h2>
<table class="std regles">
<tbody>
<tr><td><b class="av">OO</b></td><td>préférence : méthode de 1re intention pour ce souhait (p. ex. méthodes de longue durée si la patiente
oublie ses comprimés); bénéfice : indication canadienne pour ce problème (DIU-LNG 52 mg dans la ménorragie, pilules indiquées dans
l'acné) ou effet net démontré.</td></tr>
<tr><td><b class="av">O</b></td><td>avantage probable ou démontré avec des données plus limitées; méthode à préférer lorsque les autres
sont compromises (p. ex. DIU avec un inducteur enzymatique).</td></tr>
<tr><td>(vide)</td><td>catégorie 1, neutre, ou données insuffisantes pour trancher.</td></tr>
<tr><td><b class="de">X</b></td><td>catégorie 3 (−3 dans l'outil) ou catégorie 2 lorsqu'elle traduit un risque propre à la situation (−1);
désavantage pour une préférence (prise quotidienne, saignements, retour retardé de la fertilité) ou non remboursé par la RAMQ.</td></tr>
<tr><td><b class="de">XX</b></td><td><b>contre-indiqué</b> : catégorie 4, ou contre-indication de la monographie canadienne même si la
catégorie est plus basse.</td></tr>
</tbody></table>

<h2>2.5 Comment lire le tableau</h2>
<ul>
<li>Parcourir les lignes des antécédents et écarter les méthodes marquées XX; un X est un désavantage à peser.</li>
<li>Parmi les méthodes restantes, retenir celles qui répondent aux préférences et aux bénéfices recherchés (O, OO), en commençant par les
plus efficaces.</li>
<li>Si une pilule combinée convient, choisir le progestatif et la dose d'EE dans le bloc vert, puis le schéma (cyclique ou continu).</li>
<li>Rappeler le condom pour la prévention des ITS.</li>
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
<p class="intro">Synthèse des sources citées. Les consignes propres à chaque méthode sont dans les fiches de la partie 6.</p>

<h2>5.1 Counseling</h2>
<ul>
<li>Présenter les méthodes de la plus efficace à la moins efficace : implant et DIU d'abord, adolescentes et nullipares
comprises{r('black2015a', 'black2016a', 'inspq2024')}.</li>
<li>Recueillir les antécédents qui déterminent l'admissibilité (tabac, pression artérielle, migraine avec aura, TEV, thrombophilie,
post-partum, médicaments), mesurer la pression artérielle avant un contraceptif combiné{r('inspq2024', 'usmec2024')}.</li>
<li>Exclure une grossesse avec une certitude raisonnable; dépister les ITS selon le risque et recommander le condom, aucune méthode
hormonale ni DIU ne protégeant des ITS{r('inspq2024')}.</li>
<li>Expliquer le profil de saignements attendu : c'est la 1re cause d'abandon de l'implant et des méthodes à progestatif seul.</li>
</ul>

<h2>5.2 Commencer</h2>
<ul>
<li><b>Démarrage rapide</b> : la méthode peut être commencée le jour même si une grossesse est raisonnablement exclue, avec une méthode
d'appoint pendant 7 jours (48 heures pour la noréthindrone) et un test de grossesse 3 à 4 semaines plus tard en cas de relation non
protégée récente{r('inspq2024')}.</li>
<li>Aucune méthode d'appoint : DIU au cuivre à tout moment; DIU-LNG dans les 7 jours suivant le début des règles; implant du 1er au 5e
jour; injection dans les 7 premiers jours; pilules, timbre et anneau le 1er jour des règles.</li>
<li>Post-partum : implant et pilules à progestatif seul immédiatement; DIU dans les 10 minutes suivant la délivrance ou à partir de 4
semaines; contraceptifs combinés pas avant 21 jours, et pas avant 6 semaines si la patiente allaite ou présente un autre facteur de
risque de TEV{r('usmec2024', 'inspq2024')}.</li>
</ul>

<h2>5.3 Choisir la pilule combinée</h2>
<ul>
<li><b>Par défaut</b> : lévonorgestrel avec 20 ou 30 µg d'EE, dont le risque de TEV est le plus faible parmi les pilules étudiées{r('debastos2014')}.</li>
<li><b>Dose d'EE</b> : 20 µg si nausées ou tension mammaire; 30 µg si saignements intercurrents, plus fréquents avec 20 µg{r('gallo2013')}.</li>
<li><b>Acné ou hirsutisme</b> : toutes les pilules combinées sont efficaces{r('arowojolu2012')}; Alesse®, Tri-Cira®, Yasmin® et Yaz® ont
l'indication canadienne.</li>
<li><b>Syndrome prémenstruel ou trouble dysphorique prémenstruel</b> : drospirénone et EE 20 µg en 24/4{r('ma2023')}.</li>
<li><b>Facteur de risque de TEV sans contre-indication</b> (obésité, antécédent familial) : préférer le lévonorgestrel ou le
norgestimate; risque relatif plus élevé avec le désogestrel, la drospirénone, le timbre et l'anneau selon de Bastos 2014 et les
monographies, données plus rassurantes pour la drospirénone selon l'INSPQ 2024{r('debastos2014', 'inspq2024')}.</li>
<li><b>Insuffisance rénale ou médicament hyperkaliémiant</b> : éviter la drospirénone ou mesurer la kaliémie pendant le 1er cycle.</li>
</ul>

<h2>5.4 Schéma cyclique ou continu</h2>
<ul>
<li>Toutes les pilules monophasiques, le timbre et l'anneau peuvent être utilisés en <b>schéma prolongé ou continu</b> (sans semaine
sans hormone) : efficacité et innocuité semblables, moins de jours de saignement, de dysménorrhée, de céphalées et de
ballonnements{r('edelman2014', 'inspq2024')}. Le schéma continu n'augmente pas le risque de TEV{r('inspq2024')}.</li>
<li>À conseiller en cas de dysménorrhée, d'endométriose, de règles abondantes, de migraine menstruelle sans aura, de syndrome prémenstruel
ou si la patiente souhaite moins de règles. Seasonale® est conçu pour un schéma de 91 jours; le triphasique (Tri-Cira®) ne se prête pas
au schéma continu.</li>
<li>Des saignements intercurrents sont fréquents les premiers mois; une pause de 4 jours peut être faite après au moins 21 comprimés
actifs (3 timbres, ou un anneau pendant 3 à 4 semaines), sans dépasser 7 jours sans hormone{r('inspq2024')}.</li>
</ul>

<h2>5.5 Oublis</h2>
<ul>
<li>Pilule combinée ou drospirénone 4 mg : retard de moins de 24 heures, prendre le comprimé et continuer. Un comprimé ou plus oublié en
1re semaine : méthode d'appoint 7 jours et contraception d'urgence au besoin. En 2e ou 3e semaine : finir les comprimés actifs et
enchaîner sans semaine sans hormone{r('inspq2024')}.</li>
<li>Timbre : retard ou détachement de 24 heures ou plus en 1re semaine; anneau : retrait de plus de 3 heures en 1re semaine : méthode
d'appoint 7 jours.</li>
<li>Noréthindrone : retard de plus de 3 heures, méthode d'appoint 48 heures. Injection : au-delà de 14 semaines, test de grossesse et
méthode d'appoint.</li>
</ul>

<h2>5.6 Situations particulières</h2>
<ul>
<li><b>Médicament tératogène</b> : méthode de longue durée, ou deux méthodes.</li>
<li><b>Inducteur enzymatique</b> (carbamazépine, phénytoïne, topiramate, rifampicine) : DIU ou injection; éviter les pilules, le timbre et
l'anneau (catégorie 3); implant de catégorie 2{r('usmec2024')}.</li>
<li><b>Lamotrigine</b> : les œstrogènes abaissent ses concentrations; préférer une méthode à progestatif seul ou un DIU.</li>
<li><b>Chirurgie bariatrique malabsorptive</b> : éviter toutes les pilules; timbre, anneau, injection, implant et DIU conviennent.</li>
<li><b>40 ans et plus</b> : réévaluer les facteurs de risque cardiovasculaire; poursuivre la contraception jusqu'à la ménopause.</li>
</ul>
"""


def fiche_html(i):
    c, f = COL[i], fiches.FICHES[i]
    rows = [("Classe", f["classe"]), ("Présentations", f["formes"]), ("Indications au Canada", f["indications"]),
            ("Efficacité", f["efficacite"]), ("Durée ou fréquence", f["duree"]), ("Début (méthode d'appoint)", f["debut"]),
            ("Oubli ou retard", f["oubli"]), ("Saignements", f["saignements"]), ("Retour de la fertilité", f["retour"]),
            ("Contre-indications", f["ci"]), ("Effets et surveillance", f["surveillance"]), ("Arrêt", f["arret"]),
            ("Couverture RAMQ", f["ramq"]), ("Place", f["place"])]
    cles = ("Efficacité", "Durée ou fréquence", "Début (méthode d'appoint)", "Oubli ou retard")
    tr = "".join(f'<tr class="{"cle" if k in cles else "ramq" if k == "Couverture RAMQ" else ""}">'
                 f'<th>{e(k)}</th><td>{e(v)}</td></tr>' for k, v in rows)
    bl = f' <span class="nv b-{c["bloc"]}">{e(data.BLOCS[c["bloc"]])}</span>'
    return (f'<div class="fiche f-{c["bloc"]}" id="f-{i}"><h3>{e(nom(i))} <span class="mq">{e(c["marque"])}</span>{bl}</h3>'
            f'<table class="ft"><tbody>{tr}</tbody></table><p class="fref">Sources : {cites(f["refs"])}</p></div>')


def partie6():
    o = ['<h1 id="p6"><span>6</span> Fiches des méthodes</h1>',
         '<p class="intro">Sources : monographies canadiennes (lues en décembre 2026), Protocole de contraception du Québec (INSPQ 2024, '
         'dont l\'outil en cas d\'oubli), U.S. MEC 2024, consensus canadien (SOGC 2015-2017), Trussell 2011 pour l\'efficacité; statut '
         'RAMQ selon les avis de l\'INESSS et la FQPN (vérifier la Liste en vigueur). EE : éthinylestradiol; DIU-LNG : DIU au '
         'lévonorgestrel; TEV : thromboembolie veineuse; ITS : infection transmissible sexuellement.</p>']
    o += [fiche_html(i) for i in data.IDS]
    return "\n".join(o)


def partie7():
    tr = "".join(f'<tr class="r-{COL[i]["bloc"]}"><th>{e(nom(i))}</th>' + "".join(f"<td>{e(x)}</td>" for x in fiches.RECAP[i]) + "</tr>"
                 for i in data.IDS)
    return f"""
<h1 id="p7"><span>7</span> Récapitulatif pratique</h1>
<table class="recap"><thead><tr><th>Méthode</th><th>Durée ou fréquence</th><th>Grossesses la 1re année (usage courant)</th><th>Début : jours du cycle sans appoint, sinon appoint</th><th>Oubli ou retard : conduite</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">j : jour du cycle (1er jour des règles = j 1); appoint : méthode d'appoint (condom ou abstinence); co/j : comprimé par jour; sem. : semaine. Efficacité : Trussell 2011 (implant 0,05 %, DIU-LNG 0,2 %, DIU au cuivre 0,8 %, injection 6 %, pilules, timbre et anneau 9 %). Oublis : outil de l'INSPQ 2024 (annexe X); voir les fiches pour la conduite complète et la contraception d'urgence.</p>
"""


def references():
    lien = lambda k: (f'. <a href="{SITE}{refs.LIENS[k]}">www.morand.org{refs.LIENS[k]}</a>' if k in refs.LIENS else "")
    li = "".join(f'<li id="r{NUM[k]}">{e(refs.REFS[k][1])}{lien(k)}</li>' for k in ORDRE)
    return f'<h1 id="refs"><span>8</span> Références</h1><ol class="refs">{li}</ol>'


TITRES = ["Méthode et sources", "Structure du tableau et règles de cotation", "Le tableau 2026 et sa légende",
          "Justification ligne par ligne", "Principes de prescription", "Fiches des méthodes", "Récapitulatif pratique", "Références"]


def sommaire():
    """Entrées du sommaire, avec les numéros de page calculés par fusion.py (pages.json) s'il existe."""
    titres = list(TITRES)
    titres[5] = f"Fiches des {S['mol']} méthodes"
    titres[7] = f"Références ({S['refs']})"
    f = os.path.join(OUT, "pages.json")
    pg = json.load(open(f)) if os.path.exists(f) else {}
    return "\n".join(f'<li>{e(t)}<span class="pn">{pg.get(str(n), "")}</span></li>' for n, t in enumerate(titres, 1))


def couverture():
    return f"""
<section class="couv">
<p class="surtitre">Guide détaillé · version 2026</p>
<h1 class="titre">Individualiser<br>la contraception</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026</p>
<p class="resume">Choisir une méthode contraceptive réversible selon les préférences de la patiente et les critères d'admissibilité
médicale, puis la pilule combinée précise et son schéma : méthode, règles de cotation, justification de chacune des {S['lignes']} lignes et
fiches des {S['mol']} méthodes, avec leur couverture RAMQ.</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Méthode du tableau d'Eric Teboul M.D.</b> Ce guide et son tableau appliquent à la contraception la méthode, la
présentation et la légende du tableau « Individualiser le traitement par antidépresseur » d'Eric Teboul M.D. (mai 2017). Tableau original :
<a href="{SITE}{refs.TABLEAU_2017}">www.morand.org{refs.TABLEAU_2017}</a>.</p></div>
<p class="avert">Outil d'aide à la décision destiné aux professionnels de la santé. Il ne remplace ni le jugement clinique ni les
monographies; vérifier la Liste des médicaments de la RAMQ en vigueur. Tous les produits sont commercialisés au Canada en décembre 2026;
toutes les méthodes hormonales sont inscrites à la Liste de la RAMQ; le DIU au cuivre n'est pas remboursé.</p>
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
.fiche.f-prog h3 { background: #B8CCE4; } .fiche.f-nono h3 { background: #FFF4BF; } .fiche.f-coc h3 { background: #D9F2C4; }
.fiche h3 .mq { font-weight: normal; }
.fiche .nv { font-size: 8pt; font-weight: normal; background: #fff; border: 1px solid #000; padding: 1px 6px; margin-left: 6px; }
table.ft { margin: 0; } table.ft th { width: 24%; background: #f2f2f2; font-weight: bold; }
table.ft tr.cle th { background: #FFCC99; } table.ft tr.cle td { background: #fffaf3; }
table.ft tr.ramq th { background: #CCFFCC; }
.fref { font-size: 8.5pt; color: #555; margin-top: 2px; }
table.recap th, table.recap td { font-size: 8.8pt; } table.recap tbody th { background: #CCFFFF; width: 19%; }
table.recap tr.r-prog th { background: #B8CCE4; } table.recap tr.r-nono th { background: #FFF4BF; } table.recap tr.r-coc th { background: #D9F2C4; }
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
    return f'<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — contraception 2026</title><style>{CSS}</style></head><body>{contenu}</body></html>'


if __name__ == "__main__":
    open(os.path.join(OUT, "guide_a.html"), "w", encoding="utf-8").write(doc(couverture() + partie1() + partie2()))
    open(os.path.join(OUT, "guide_b.html"), "w", encoding="utf-8").write(
        doc(partie4() + partie5() + partie6() + partie7() + references()))
    print(S)
