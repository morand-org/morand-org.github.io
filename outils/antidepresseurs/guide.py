# -*- coding: utf-8 -*-
"""Guide détaillé 2026 (HTML -> PDF). Parties : analyse 2017, nouveautés, [tableau inséré], justification ligne par ligne,
principes de prescription, fiches posologiques, récapitulatif, références."""
import html, os, sys, tempfile
sys.path.insert(0, os.path.dirname(__file__))
import data, refs, fiches
import json

OUT = os.environ.get("AD_TMP") or os.path.join(tempfile.gettempdir(), "antidepresseurs-guide")   # fichiers intermédiaires
os.makedirs(OUT, exist_ok=True)
e = lambda s: html.escape(s, quote=True)

ORDRE = refs.ordre_alpha()
NUM = {k: i + 1 for i, k in enumerate(ORDRE)}
COL = {c["id"]: c for c in data.COLS}
ORIG = [c["id"] for c in data.COLS if not c["nouveau"]]
NOUV = [c["id"] for c in data.COLS if c["nouveau"]]


def nom(i):
    c = COL[i]
    return c["dci"].replace(" (SR, XL)", "").replace(" nasale", "")


def cites(cles):
    ns = sorted(NUM[k] for k in cles)
    return "[" + ", ".join(str(n) for n in ns) + "]"


def cote_html(v):
    if not v:
        return "—"
    p = v.split()
    if p[0] in ("O", "OO", "X", "XX"):
        s = f'<b class="{"av" if p[0].startswith("O") else "de"}">{p[0]}</b>'
        if len(p) > 1:
            s += "<sup>" + ",".join(p[1:]) + "</sup>"
        return s
    return "<sup>" + ",".join(p) + "</sup> (renvoi seul)"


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


def diff(l):
    if l["y2017"] is None:
        return None
    out = []
    for i in ORIG:
        a, b = l["y2017"].get(i, ""), l["c"].get(i, "")
        if a != b:
            out.append(f"{e(nom(i))} {cote_html(a)} → {cote_html(b)}")
    return out


# ------------------------------------------------------------------ statistiques
def stats():
    lignes17 = [l for g in data.GROUPES for l in g["lignes"] if l["y2017"] is not None and l["id"] != "hta"]
    cases17 = sum(1 for l in lignes17 for i in ORIG if l["y2017"].get(i))
    modif = 0
    for g in data.GROUPES:
        for l in g["lignes"]:
            d = diff(l)
            if d:
                modif += len(d)
    lignes26 = [l for g in data.GROUPES for l in g["lignes"]]
    cases26 = sum(1 for l in lignes26 for i in data.IDS if l["c"].get(i))
    nouvelles = [l for l in lignes26 if l["y2017"] is None]
    return dict(l17=len(lignes17), c17=cases17, modif=modif, l26=len(lignes26), c26=cases26, nouv=len(nouvelles),
                cases_tot=len(lignes26) * len(data.IDS))


S = stats()


# ------------------------------------------------------------------ parties rédigées
def partie1():
    return f"""
<h1 id="p1"><span>1</span> Analyse du tableau de mai 2017</h1>
<h2>1.1 Ce que contient le tableau</h2>
<p>Le tableau « Individualiser le traitement par antidépresseur » (Eric Teboul M.D., mai 2017) {cites([refs.ORIGINE])} tient sur une page lettre en paysage.
Il croise <b>14 antidépresseurs</b> commercialisés au Canada — six ISRS (fluoxétine, fluvoxamine, paroxétine, sertraline, citalopram,
escitalopram), le bupropion, la mirtazapine, quatre IRSN (venlafaxine, duloxétine, desvenlafaxine, lévomilnacipran), la quétiapine XR et
la vortioxétine — avec <b>36 caractéristiques du patient</b> réparties en 7 sections : caractéristiques de la dépression (3 lignes),
préférences et style de vie (5), comorbidités psychiatriques (8), interactions médicamenteuses (3), syndromes douloureux chroniques (4),
comorbidité médicale (9) et situations spéciales (4).</p>
<p>Chaque case peut recevoir O ou OO (avantageux), X ou XX (désavantageux ou contre-indiqué), ou rester vide. Sur les
{S['l17'] * 14} cases, {S['c17']} sont cotées. Quatre renvois précisent la prise avec de la nourriture (a), l'allongement du QT avec le
citalopram et l'escitalopram (b), la toxicité de la venlafaxine en surdose (c) et la dose efficace de venlafaxine en douleur
neuropathique (d). Une liste « non complète » de 55 entrées bibliographiques accompagne le tableau.</p>

<h2>1.2 Forces</h2>
<ul>
<li><b>Une approche juste.</b> Les antidépresseurs de 1re intention ont une efficacité moyenne comparable (Cipriani 2018); le choix
repose donc surtout sur le profil d'effets indésirables, les comorbidités, les interactions, les préférences du patient et le coût. C'est
exactement la démarche recommandée par CANMAT, et le tableau la rend utilisable en consultation.</li>
<li><b>Une seule page</b>, lisible d'un coup d'œil, avec un code simple (O avantageux, X désavantageux).</li>
<li><b>Des éléments pratiques souvent oubliés</b> : risque de surdose, oubli fréquent de doses, consommation d'alcool, couverture par la
RAMQ.</li>
</ul>

<h2>1.3 Limites méthodologiques</h2>
<ol class="limites">
<li><b>Cotation non définie.</b> La légende définit O et X, mais ni OO ni XX. Aucune règle ne distingue O de OO, et une case vide peut
vouloir dire « neutre », « données insuffisantes » ou « non évalué ». Deux lecteurs peuvent donc interpréter différemment une même case.</li>
<li><b>Aucun lien entre une case et sa source.</b> On ne peut pas savoir quelle référence appuie une cote. Plusieurs cotes ne
correspondent à aucune référence citée et certaines contredisent la source même qui est citée (troubles sexuels : la méta-analyse de
Serretti et Chiesa 2009, citée, classe la fluvoxamine, l'escitalopram et la duloxétine parmi les agents qui causent plus de dysfonction
sexuelle que le placebo, alors qu'ils sont cotés O).</li>
<li><b>Sources de niveau inégal et lignes directrices absentes.</b> Beaucoup de revues narratives, d'études ouvertes et de petites séries;
ni les lignes directrices CANMAT 2016 sur la dépression, ni les lignes directrices canadiennes sur les troubles anxieux (Katzman 2014)
ne sont citées, alors qu'elles fixent les traitements de 1re et de 2e intention.</li>
<li><b>Erreurs bibliographiques.</b> Deux références fusionnées en une seule entrée (Schutters 2010 et Schweitzer 2009), nom d'auteur
erroné (« Walderburg » pour Walderhaug) et numérotation fautive (« 43(20:45-9 »), références restées « Epub ahead of print » (Figueroa
2010, Freire 2014), année et volume discordants (Sambunaris, J Clin Psychopharmacol, vol. 34 daté de 2013 au lieu de 2014).</li>
<li><b>Lignes qui amalgament des situations différentes.</b> « Maladie cardiovasculaire ou HTA non contrôlée » mélange la sécurité
après un infarctus (où l'ISRS est bien étudié) et l'effet sur la pression artérielle (où le bupropion et la desvenlafaxine posent
problème). « Boulimie » est appuyée par des études sur l'hyperphagie boulimique, une autre maladie, ce qui a mené à coter OO le bupropion,
pourtant contre-indiqué dans la boulimie. « Douleurs sans cause décelée » est trop vague pour guider un choix.</li>
<li><b>Lacunes.</b> Rien sur les symptômes cognitifs, la dépression résistante et les traitements d'appoint, le risque hémorragique avec
les anticoagulants ou les AINS, l'épilepsie, la personne âgée ou la dépression du post-partum. La vilazodone, autorisée au Canada depuis
2015, est absente.</li>
<li><b>Grossesse et allaitement trop restrictifs.</b> Des X sont attribués à des molécules dont les données sont rassurantes (citalopram
pendant l'allaitement, fluoxétine, bupropion, venlafaxine, duloxétine et desvenlafaxine pendant la grossesse), ce qui peut pousser à cesser
un traitement efficace. Les lignes directrices périnatales de CANMAT 2024 classent ces molécules en 1re ou 2e intention.</li>
</ol>

<h2>1.4 Principales erreurs de cotation corrigées</h2>
<table class="err">
<thead><tr><th>Ligne</th><th>2017</th><th>2026</th><th>Pourquoi</th></tr></thead>
<tbody>
<tr><td>Boulimie</td><td>bupropion OO</td><td>XX</td><td>Contre-indiqué en cas de boulimie ou d'anorexie, actuelle ou passée (convulsions; Horne 1988; monographie).</td></tr>
<tr><td>Troubles sexuels</td><td>fluvoxamine, escitalopram, duloxétine O</td><td>X</td><td>Taux supérieurs au placebo dans la méta-analyse citée en 2017 (Serretti et Chiesa 2009).</td></tr>
<tr><td>Âge &lt; 18 ans</td><td>paroxétine O, venlafaxine O; mirtazapine OO, desvenlafaxine O</td><td>X, X; vides</td><td>Paroxétine inefficace, venlafaxine associée à plus d'idées et de comportements suicidaires; essais pédiatriques négatifs pour la mirtazapine et la desvenlafaxine (Cipriani 2016; Hetrick 2021).</td></tr>
<tr><td>Surdose</td><td>fluoxétine X; bupropion vide</td><td>O; X</td><td>Les ISRS (sauf le citalopram) sont les moins toxiques en surdose; le bupropion cause des convulsions (Nelson et Spyker 2017; CANMAT 2023).</td></tr>
<tr><td>Alcool</td><td>bupropion vide; mirtazapine OO; duloxétine X; sertraline X; escitalopram O</td><td>X; O; XX; vide; vide</td><td>Bupropion contre-indiqué lors d'un sevrage abrupt d'alcool; données de la mirtazapine issues d'un essai ouvert; duloxétine à éviter si consommation importante (hépatotoxicité); sertraline sans effet propre sur la consommation (Pettinati 2000, 2010); escitalopram : données limitées.</td></tr>
<tr><td>QT long</td><td>escitalopram : renvoi b seulement; desvenlafaxine OO</td><td>XX; O</td><td>Les deux énantiomères sont contre-indiqués en cas d'allongement connu du QT (monographies); aucune donnée ne place la desvenlafaxine au-dessus des autres agents neutres.</td></tr>
<tr><td>Diabète</td><td>sertraline X</td><td>O</td><td>Prévient la récidive dépressive chez le diabétique dans un ECR (Lustman 2006).</td></tr>
<tr><td>Insuffisance rénale</td><td>sertraline X</td><td>vide</td><td>Aucun ajustement nécessaire (Nagler 2012).</td></tr>
<tr><td>Cardiovasculaire / HTA</td><td>bupropion, duloxétine, desvenlafaxine, vortioxétine O</td><td>ligne scindée</td><td>Le bupropion et la desvenlafaxine peuvent élever la pression artérielle (X pour l'HTA non contrôlée); la sertraline est la mieux étudiée après un syndrome coronarien (OO).</td></tr>
<tr><td>Interactions</td><td>vortioxétine X (rispéridone, polypharmacie); fluvoxamine XX (2D6)</td><td>vide, O; X</td><td>La vortioxétine est un substrat et non un inhibiteur du CYP2D6; la fluvoxamine inhibe surtout le 1A2 et le 2C19.</td></tr>
<tr><td>Désavantages cotés XX</td><td>mirtazapine et quétiapine (fatigue, poids); paroxétine (poids, grossesse); venlafaxine (oublis de doses); citalopram et venlafaxine (surdose); fluoxétine, fluvoxamine et paroxétine (polypharmacie, CYP2D6)</td><td>X</td><td>Le XX est réservé à la contre-indication, à la recommandation forte contre et au risque grave : un désavantage, même marqué, est coté X. Dans l'outil d'aide à la décision, un XX écarte la molécule.</td></tr>
<tr><td>Tremblements</td><td>escitalopram, mirtazapine, duloxétine OO; venlafaxine O</td><td>vides</td><td>Aucune donnée favorable; la mirtazapine n'a pas fait mieux que le placebo dans le tremblement essentiel (Pahwa 2003).</td></tr>
<tr><td>Ménopause</td><td>fluoxétine, mirtazapine, duloxétine, quétiapine O</td><td>vides</td><td>Non retenus par l'énoncé de position de la NAMS (2023); l'étude citée pour la quétiapine portait sur la dépression.</td></tr>
<tr><td>Anxiété, panique, TSPT</td><td>duloxétine absente (TAG); desvenlafaxine O (panique); citalopram O (TSPT)</td><td>OO; vide; X</td><td>Classement de Katzman 2014 : duloxétine en 1re intention pour le TAG, aucune donnée pour la desvenlafaxine dans le trouble panique, citalopram non recommandé dans le TSPT.</td></tr>
<tr><td>Grossesse / allaitement</td><td>X pour 6 molécules (grossesse); citalopram X, paroxétine OO (allaitement)</td><td>vides; O, vide</td><td>CANMAT 2024 : 2e intention pendant la grossesse; citalopram en 1re intention pendant l'allaitement; paroxétine en 3e intention en raison d'une grossesse ultérieure.</td></tr>
<tr><td>Côlon irritable</td><td>mirtazapine, duloxétine OO</td><td>O</td><td>Données limitées : un ECR pour la mirtazapine (Khalilian 2021), une étude ouverte pour la duloxétine (Brennan 2009).</td></tr>
<tr><td>TOC</td><td>citalopram O</td><td>OO</td><td>CANMAT/ICOCS 2025 : les six ISRS en 1re intention (Van Ameringen 2026).</td></tr>
<tr><td>Nausées</td><td>vortioxétine vide</td><td>X</td><td>Les nausées sont son effet indésirable le plus fréquent (monographie).</td></tr>
<tr><td>Céphalées, neuropathie</td><td>fluoxétine, citalopram O; fluvoxamine, sertraline X; paroxétine O</td><td>vides</td><td>ISRS non supérieurs au placebo en prévention de la migraine (Banzi 2015); données non concluantes en douleur neuropathique (NeuPSIG, Soliman 2025).</td></tr>
</tbody></table>

<h2>1.5 Bilan</h2>
<p>Dans les 37 lignes issues des 36 lignes de 2017 (la ligne cardiovasculaire étant scindée en deux), on compte
<b>{S['modif']} changements de cotes</b> pour les 14 molécules d'origine : ajouts, retraits, changements d'intensité (O ↔ OO, X ↔ XX)
ou inversions. Le tableau 2026 compte {S['l26']} lignes, 19 molécules et {S['c26']} cases cotées. La partie 4 détaille chaque
changement, ligne par ligne, avec sa justification et ses références. La philosophie et la présentation du tableau sont conservées.</p>
"""


def partie2():
    return """
<h1 id="p2"><span>2</span> Ce qui change dans la version 2026</h1>
<h2>2.1 Cinq molécules ajoutées (colonnes plus foncées)</h2>
<table class="std">
<thead><tr><th>Molécule</th><th>Classe</th><th>Au Canada</th><th>Place dans le traitement</th></tr></thead>
<tbody>
<tr><td><b>Vilazodone</b> (Viibryd®)</td><td>inhibiteur du recaptage de la sérotonine et agoniste partiel 5-HT1A</td><td>autorisée en 2015, commercialisée en 2018</td><td>1re intention (CANMAT 2023); profil sexuel favorable; à prendre avec de la nourriture</td></tr>
<tr><td><b>Aripiprazole</b> (Abilify®)</td><td>antipsychotique atypique, agoniste partiel D2</td><td>indication d'appoint en dépression majeure</td><td>appoint de 1re intention (2 à 10 mg/j) après réponse insuffisante à un antidépresseur</td></tr>
<tr><td><b>Brexpiprazole</b> (Rexulti®)</td><td>antipsychotique atypique (modulateur sérotonine-dopamine)</td><td>commercialisé en 2017, indication d'appoint en dépression majeure</td><td>appoint de 1re intention (0,5 à 2 mg/j)</td></tr>
<tr><td><b>Eskétamine</b> (Spravato®)</td><td>antagoniste des récepteurs NMDA, vaporisateur nasal</td><td>commercialisée en 2020</td><td>dépression ayant résisté à au moins 2 antidépresseurs (avec un ISRS ou un IRSN) et épisode requérant des soins urgents; administration supervisée en clinique; appoint de 2e intention</td></tr>
<tr><td><b>Zuranolone</b> (Zurzuvae®)</td><td>modulateur allostérique positif GABA-A (neurostéroïde)</td><td>autorisée le 5 décembre 2025, commercialisée le 17 mars 2026</td><td>dépression post-partum modérée à grave seulement : cure unique de 14 jours; substance ciblée à compter du 14 juin 2027</td></tr>
</tbody></table>
<p class="note">La quétiapine XR, déjà présente en 2017, demeure en 2e intention en monothérapie et en appoint (CANMAT 2023). Les marques
Prozac® et Cymbalta® ont été retirées du marché canadien le 25 septembre 2024 (Base de données sur les produits pharmaceutiques de
Santé Canada); la fluoxétine et la duloxétine restent offertes en version générique (renvoi e).</p>

<h2>2.2 Molécules volontairement exclues</h2>
<ul>
<li><b>Antidépresseurs tricycliques, IMAO irréversibles (phénelzine, tranylcypromine) et moclobémide</b> : exclus, comme en 2017
(2e et 3e intention selon CANMAT 2023, profil de sécurité moins favorable).</li>
<li><b>Trazodone</b> : surtout utilisée comme hypnotique à faible dose; absente en 2017 et non ajoutée.</li>
<li><b>Agomélatine, gépirone, dextrométhorphane-bupropion</b> : non commercialisés au Canada.</li>
<li><b>Autres traitements d'appoint</b> (lithium, triiodothyronine, autres antipsychotiques, stimulants, kétamine intraveineuse) : hors du
cadre du tableau, qui compare des antidépresseurs et les agents d'appoint ayant une indication canadienne en dépression majeure.</li>
</ul>

<h2>2.3 Structure : 46 lignes au lieu de 36</h2>
<ul>
<li><b>Neuf nouvelles lignes</b> : symptômes cognitifs marqués; réponse partielle ou dépression résistante (potentialisation); épisode
grave requérant des soins urgents; hyperphagie boulimique; inhibiteur puissant du CYP3A4; anticoagulant, antiplaquettaire ou AINS;
épilepsie ou risque de convulsions; âge ≥ 65 ans; dépression du post-partum.</li>
<li><b>Lignes scindées</b> : « maladie cardiovasculaire ou HTA non contrôlée » devient « maladie coronarienne ou insuffisance cardiaque » et
« hypertension artérielle non contrôlée »; « boulimie » est séparée de l'« hyperphagie boulimique ».</li>
<li><b>Lignes précisées</b> : « prend Risperidone » devient « prend un substrat du CYP2D6 (codéine, tamoxifène, rispéridone) »; « douleurs
sans cause décelée » devient « douleur chronique musculosquelettique (lombalgie, gonarthrose) »; le seuil de l'insuffisance rénale
sévère est fixé (ClCr &lt; 30 ml/min); « risque de symptômes de sevrage » devient « symptômes d'arrêt ».</li>
<li><b>Renvois</b> : a à d sont conservés et mis à jour; e à j sont nouveaux (marques retirées, agents d'appoint, eskétamine, zuranolone,
données insuffisantes en périnatalité, statut RAMQ).</li>
</ul>

<h2>2.4 Règles de cotation 2026 (explicites)</h2>
<table class="std regles">
<tbody>
<tr><td><b class="av">OO</b></td><td>avantage net, appuyé par des lignes directrices ou des ECR; pour les comorbidités psychiatriques : traitement de
<b>1re intention</b> (Katzman 2014; CANMAT 2023); en périnatalité : 1re intention selon CANMAT 2024 lorsque les données sont les plus
solides.</td></tr>
<tr><td><b class="av">O</b></td><td>avantage probable ou données favorables plus limitées; comorbidités psychiatriques : <b>2e intention</b>.</td></tr>
<tr><td>(vide)</td><td>neutre, 3e intention, ou données insuffisantes pour trancher (en grossesse et en allaitement, des données insuffisantes valent un X : préférer un agent mieux documenté).</td></tr>
<tr><td><b class="de">X</b></td><td>désavantage (effet indésirable, interaction ou donnée défavorable), ou « non recommandé » par les lignes directrices;
prudence ou ajustement de dose requis.</td></tr>
<tr><td><b class="de">XX</b></td><td><b>contre-indiqué</b> selon la monographie canadienne, recommandation forte contre d'une ligne directrice, ou risque grave et irréversible pour ce patient (p. ex. bupropion dans l'épilepsie). Un désavantage, même marqué (gain de poids, sédation, interactions), est coté X.</td></tr>
</tbody></table>

<h2>2.5 Couverture par la RAMQ</h2>
<p>Depuis 2017, l'escitalopram (avis de l'INESSS d'avril 2024), la duloxétine (versions génériques) et la vortioxétine (décision du
ministre du 3 février 2021) sont devenus couverts. Restent non inscrits selon les avis disponibles : desvenlafaxine, lévomilnacipran,
vilazodone, brexpiprazole, eskétamine (refus du 11 novembre 2020) et zuranolone (aucun avis publié). Le site de la RAMQ n'ayant pas pu être
consulté directement, la Liste des médicaments en vigueur doit être vérifiée avant de prescrire (renvoi j).</p>
"""


def partie4():
    o = ['<h1 id="p4"><span>4</span> Justification ligne par ligne</h1>',
         '<p class="intro">Pour chaque ligne : la cotation 2026, les changements par rapport à mai 2017 pour les 14 molécules d\'origine, '
         'la cotation des molécules ajoutées, la justification et les références (numéros de la liste finale). '
         '« — » indique une case vide.</p>']
    for g in data.GROUPES:
        o.append(f'<h2 class="grp">{e(g["titre"])}</h2>')
        for l in g["lignes"]:
            ren = data.RENVOI_LIBELLE.get(l["id"])
            o.append('<div class="ligne">')
            o.append(f'<h3>{e(l["libelle"])}{f"<sup>{ren}</sup>" if ren else ""}</h3>')
            if l.get("lib2017") and l["lib2017"] != l["libelle"]:
                o.append(f'<p class="lib17">Libellé de 2017 : « {e(l["lib2017"])} »</p>')
            o.append(f'<p class="cotes"><span class="et">Cotation 2026</span> {resume_cotes(l["c"])}</p>')
            d = diff(l)
            if d is None:
                o.append('<p class="chg"><span class="et">Depuis 2017</span> nouvelle ligne</p>')
            elif d:
                o.append('<p class="chg"><span class="et">Depuis 2017</span> ' + " &nbsp;·&nbsp; ".join(d) + '</p>')
            else:
                o.append('<p class="chg"><span class="et">Depuis 2017</span> aucun changement pour les 14 molécules d\'origine</p>')
            if l.get("note2017"):
                o.append(f'<p class="chg">{e(l["note2017"])}</p>')
            o.append(f'<p class="just">{e(l["just"])} <span class="ref">{cites(l["refs"])}</span></p>')
            o.append('</div>')
    return "\n".join(o)


def partie5():
    r = lambda *k: f' <span class="ref">{cites(k)}</span>'
    return f"""
<h1 id="p5"><span>5</span> Principes de prescription</h1>
<p class="intro">Synthèse des lignes directrices CANMAT 2023 et du protocole médical national de l'INESSS (septembre 2024).
Les doses propres à chaque molécule sont dans les fiches de la partie 6.</p>

<h2>5.1 Avant de commencer</h2>
<ul>
<li>Confirmer le diagnostic et la gravité de l'épisode; en dépression légère, la psychothérapie (TCC, TIP, activation comportementale)
est une option de 1re intention au même titre que la pharmacothérapie{r('canmat2023')}.</li>
<li><b>Dépister une bipolarité</b> (épisodes hypomaniaques ou maniaques passés, antécédents familiaux, début précoce) : un antidépresseur
en monothérapie peut induire un virage ou des états mixtes.</li>
<li><b>Évaluer le risque suicidaire</b>; s'il est présent, remettre de petites quantités et privilégier un agent peu toxique en surdose
(ligne « surdose »).</li>
<li>Faire le bilan des médicaments (interactions, lignes CYP2D6, CYP1A2, CYP3A4, anticoagulants), de l'alcool et des drogues, des
comorbidités (cœur, foie, rein, épilepsie) et du projet de grossesse.</li>
<li>Mesures de base utiles : poids, pression artérielle (IRSN, bupropion, lévomilnacipran), ECG si citalopram ou escitalopram chez un
patient à risque d'allongement du QT, natrémie chez la personne âgée. Les analyses de laboratoire ne sont pas requises de routine{r('canmat2023')}.</li>
<li>Expliquer : délai d'action (amélioration dès 2 à 4 semaines, réponse complète en 6 à 8 semaines ou plus), effets indésirables souvent
transitoires du début (nausées, céphalées, anxiété), importance de ne pas cesser brusquement.</li>
</ul>

<h2>5.2 Choisir</h2>
<ul>
<li>Quatorze antidépresseurs offerts au Canada sont de <b>1re intention</b> selon CANMAT 2023 : citalopram, escitalopram, fluoxétine,
fluvoxamine, paroxétine, sertraline, desvenlafaxine, duloxétine, lévomilnacipran, venlafaxine XR, bupropion, mirtazapine, vilazodone et
vortioxétine. La quétiapine XR est de 2e intention{r('canmat2023', 'cipriani2018')}.</li>
<li>Utiliser le tableau pour retenir les molécules marquées O ou OO et écarter celles marquées X ou XX pour <b>toutes</b> les
caractéristiques du patient; tenir compte d'une réponse antérieure (personnelle ou familiale), de la préférence du patient et du coût.</li>
</ul>

<h2>5.3 Amorcer et ajuster</h2>
<ul>
<li>Débuter à la dose de départ (plus faible chez la personne âgée, en insuffisance hépatique ou rénale, ou en présence d'anxiété marquée),
puis augmenter par paliers en respectant le délai minimal propre à chaque molécule (partie 6){r('inesss2024')}.</li>
<li>Mesurer la réponse avec une échelle (p. ex. PHQ-9) toutes les 2 à 4 semaines pendant la phase aiguë{r('canmat2023')}.</li>
<li><b>Amélioration précoce</b> : une baisse d'au moins 20 % du score après 2 à 4 semaines prédit la réponse. Sans amélioration précoce à
une dose adéquate et bien tolérée, augmenter la dose ou changer d'agent plutôt que d'attendre{r('canmat2023')}.</li>
<li><b>Réponse</b> : baisse d'au moins 50 % du score; <b>rémission</b> : score dans les valeurs normales (p. ex. PHQ-9 &lt; 5). La rémission
complète, avec retour au fonctionnement, est le but.</li>
</ul>

<h2>5.4 Réponse insuffisante</h2>
<ul>
<li>Vérifier l'observance, le diagnostic (bipolarité, trouble lié à une substance, maladie physique) et optimiser la dose.</li>
<li><b>Changer</b> d'antidépresseur (même classe ou autre classe), surtout en cas d'effets indésirables ou d'absence complète de réponse.</li>
<li><b>Ajouter un agent d'appoint</b>, surtout en cas de réponse partielle : aripiprazole et brexpiprazole en 1re intention; bupropion,
mirtazapine, quétiapine XR et eskétamine (après au moins 2 échecs) en 2e intention (CANMAT 2023, tableau 7.2; ligne « réponse partielle
ou dépression résistante »){r('canmat2023')}.</li>
<li>Associer une psychothérapie; envisager la neuromodulation (SMTr, électroconvulsivothérapie) dans la dépression résistante.</li>
</ul>

<h2>5.5 Durée du traitement</h2>
<ul>
<li>Poursuivre <b>6 à 12 mois après la rémission</b> à la dose efficace{r('canmat2023')}.</li>
<li>Maintien prolongé, parfois indéfini, en présence de facteurs de risque de récidive ou de chronicité : épisodes multiples ou
chroniques, symptômes résiduels, épisode grave, comorbidités (CANMAT 2023, tableau 6.2).</li>
<li>Agents d'appoint antipsychotiques : utiliser la plus faible dose efficace, le moins longtemps possible, et réévaluer régulièrement le
besoin (effets métaboliques et moteurs){r('mono_abilify', 'mono_rexulti', 'mono_seroquel')}.</li>
</ul>

<h2>5.6 Arrêter</h2>
<ul>
<li>Diminuer graduellement sur plusieurs semaines ou mois, en espaçant les baisses vers la fin; la fluoxétine n'a pas besoin d'être
diminuée grâce à sa longue demi-vie. Si le traitement a duré moins de 4 semaines, une diminution rapide (2 semaines ou moins) suffit{r('canmat2023')}.</li>
<li>Si les symptômes d'arrêt sont marqués, revenir à la dose précédente et diminuer plus lentement, ou passer à la fluoxétine puis la
cesser. Une réduction « hyperbolique » (baisses proportionnelles, de plus en plus petites) a été proposée, mais n'a pas été évaluée dans
des ECR{r('canmat2023', 'horowitz2019')}.</li>
<li>Risque de symptômes d'arrêt : élevé avec la paroxétine et la venlafaxine; faible avec la fluoxétine, la vortioxétine, le bupropion et
la mirtazapine{r('canmat2023', 'henssler2024')}.</li>
<li>Distinguer les symptômes d'arrêt (quelques jours après la baisse : étourdissements, « décharges électriques », symptômes
pseudo-grippaux, irritabilité) d'une rechute (semaines, retour des symptômes dépressifs).</li>
</ul>

<h2>5.7 Changer d'antidépresseur</h2>
<ul>
<li><b>Chevauchement « X »</b> (diminuer le premier pendant qu'on augmente le second) : méthode habituelle, faible risque.
<b>Sevrage « V »</b> (cesser le premier avant de débuter le second) : si le changement n'est pas urgent, en cas d'antécédents de
symptômes d'arrêt ou pour ne pas confondre symptômes d'arrêt et nouveaux effets indésirables{r('canmat2023')}.</li>
<li><b>IMAO</b> : au moins 2 semaines sans autre agent sérotoninergique avant d'en débuter un (5 semaines après la fluoxétine); après
l'arrêt d'un IMAO, attendre 14 jours. Délais avant un IMAO selon les monographies : 5 jours après la duloxétine, 7 jours après la
venlafaxine ou la desvenlafaxine, 21 jours après la vortioxétine.</li>
<li>Après la fluoxétine ou la paroxétine, l'inhibition du CYP2D6 persiste (des semaines pour la fluoxétine) : prudence avec la
vortioxétine, l'aripiprazole ou un autre substrat du 2D6.</li>
</ul>

<h2>5.8 Surveillance et sécurité</h2>
<ul>
<li><b>Idées suicidaires et activation</b> en début de traitement et après chaque changement de dose, surtout avant 25 ans (mise en garde
encadrée des monographies d'antidépresseurs).</li>
<li><b>Syndrome sérotoninergique</b> : éviter les associations de plusieurs agents sérotoninergiques (IMAO, linézolide, bleu de méthylène,
tramadol, millepertuis, dextrométhorphane, lithium); signes : agitation, tremblements, myoclonies, hyperréflexie, sudation, fièvre.</li>
<li><b>Hyponatrémie</b> (sécrétion inappropriée d'ADH) : surtout chez la personne âgée ou sous diurétique, dans les premières semaines{r('gheysens2024')}.</li>
<li><b>Saignements</b> avec les agents qui inhibent le recaptage de la sérotonine, surtout combinés à un AINS, un antiplaquettaire ou un
anticoagulant; un IPP réduit le risque digestif{r('laporte2017', 'canmat2023')}.</li>
<li><b>Pression artérielle</b> : IRSN, bupropion, lévomilnacipran, eskétamine. <b>QT</b> : citalopram, escitalopram (renvoi b).
<b>Métabolisme</b> : quétiapine, aripiprazole, brexpiprazole (poids, glycémie, lipides).</li>
<li><b>Chutes et fractures</b> chez la personne âgée; <b>glaucome à angle fermé</b> (mydriase) avec la plupart des antidépresseurs{r('inesss2024', 'beers2023')}.</li>
</ul>

<h2>5.9 Grossesse, allaitement et post-partum</h2>
<ul>
<li>Évaluer avec la patiente le rapport entre les risques de la dépression non traitée et ceux du médicament; ne pas cesser brusquement un
antidépresseur efficace à l'annonce d'une grossesse{r('canmat2024')}.</li>
<li>CANMAT 2024 : citalopram, escitalopram et sertraline en 1re intention pendant la grossesse et l'allaitement; paroxétine en 3e
intention; données insuffisantes pour la vortioxétine, la vilazodone et le lévomilnacipran{r('canmat2024')}.</li>
<li>Dépression du post-partum modérée à grave : la zuranolone (cure de 14 jours) agit en quelques jours; les ISRS demeurent une option,
notamment pendant l'allaitement{r('mono_zurzuvae', 'deligiannidis2023', 'canmat2024')}.</li>
</ul>
"""


def fiche_html(i):
    c, f = COL[i], fiches.FICHES[i]
    rows = [("Classe", f["classe"]), ("Présentations", f["formes"]), ("Indications au Canada", f["indications"]),
            ("Dose de départ", f["depart"]), ("Augmentation", f["titration"]), ("Dose habituelle", f["habituelle"]),
            ("Dose maximale", f["max"]), ("Personne âgée", f["ages"]), ("Insuffisance hépatique", f["ih"]),
            ("Insuffisance rénale", f["ir"]), ("Administration", f["prise"]), ("Contre-indications et interactions", f["ci"]),
            ("Effets et surveillance", f["surveillance"]), ("Arrêt", f["arret"])]
    tr = "".join(f'<tr class="{"cle" if k in ("Dose de départ", "Augmentation", "Dose habituelle", "Dose maximale") else ""}">'
                 f'<th>{e(k)}</th><td>{e(v)}</td></tr>' for k, v in rows)
    nv = ' <span class="nv">ajoutée en 2026</span>' if c["nouveau"] else ""
    return (f'<div class="fiche" id="f-{i}"><h3>{e(nom(i))} <span class="mq">{e(c["marque"])}</span>{nv}</h3>'
            f'<table class="ft"><tbody>{tr}</tbody></table><p class="fref">Sources : {cites(f["refs"])}</p></div>')


def partie6():
    o = ['<h1 id="p6"><span>6</span> Fiches posologiques</h1>',
         '<p class="intro">Adulte, dépression majeure sauf mention contraire. Doses quotidiennes. Sources : monographies canadiennes, '
         'protocole médical national de l\'INESSS (septembre 2024) et CANMAT 2023. IH : insuffisance hépatique; IR : insuffisance rénale; '
         'ClCr : clairance de la créatinine; HS : au coucher; BID : deux fois par jour.</p>']
    o += [fiche_html(i) for i in data.IDS]
    return "\n".join(o)


def partie7():
    tr = "".join(f'<tr class="{"n" if COL[i]["nouveau"] else ""}"><th>{e(nom(i))}</th>' + "".join(f"<td>{e(x)}</td>" for x in fiches.RECAP[i]) + "</tr>"
                 for i in data.IDS)
    return f"""
<h1 id="p7"><span>7</span> Récapitulatif des doses</h1>
<table class="recap"><thead><tr><th>Molécule</th><th>Départ (âgé, IH, IR)</th><th>Paliers / délai minimal</th><th>Dose habituelle</th><th>Maximum</th></tr></thead>
<tbody>{tr}</tbody></table>
<p class="note">* Paroxétine : 60 mg/j pour le TOC et le trouble panique. b : citalopram 20 mg et escitalopram 10 mg au maximum après 65 ans,
en insuffisance hépatique, chez les métaboliseurs lents du CYP2C19 ou avec un inhibiteur du 2C19. Aripiprazole et brexpiprazole : en appoint
d'un antidépresseur. Eskétamine : séances supervisées. Zuranolone : cure unique de 14 jours. Voir les fiches pour les ajustements.</p>
"""


SITE = "https://www.morand.org"


def references():
    lien = lambda k: (f'. <a href="{SITE}{refs.LIENS[k]}">www.morand.org{refs.LIENS[k]}</a>' if k in refs.LIENS else "")
    li = "".join(f'<li id="r{NUM[k]}">{e(refs.REFS[k][1])}{lien(k)}</li>' for k in ORDRE)
    return f'<h1 id="refs"><span>8</span> Références</h1><ol class="refs">{li}</ol>'


def sommaire():
    """Entrées du sommaire, avec les numéros de page calculés par fusion.py (pages.json) s'il existe."""
    titres = ["Analyse du tableau de mai 2017", "Ce qui change dans la version 2026", "Le tableau 2026 et sa légende",
              "Justification ligne par ligne", "Principes de prescription", "Fiches posologiques des 19 molécules",
              "Récapitulatif des doses", f"Références ({len(ORDRE)})"]
    f = os.path.join(OUT, "pages.json")
    pg = json.load(open(f)) if os.path.exists(f) else {}
    return "\n".join(f'<li>{e(t)}<span class="pn">{pg.get(str(n), "")}</span></li>' for n, t in enumerate(titres, 1))


def couverture():
    return f"""
<section class="couv">
<p class="surtitre">Guide détaillé · version 2026</p>
<h1 class="titre">Individualiser le traitement<br>par antidépresseur</h1>
<p class="auteur">Philippe Teboul M.D. · décembre 2026</p>
<p class="resume">Analyse en profondeur du tableau de mai 2017, mise à jour fondée sur les lignes directrices et les monographies
canadiennes en vigueur, justification de chacune des {S['l26']} lignes et fiches posologiques des 19 molécules (dose de départ, paliers
d'augmentation, dose maximale, ajustements).</p>
<div class="som">
<p class="somt">Sommaire</p>
<ol>
{sommaire()}
</ol>
</div>
<div class="source"><p><b>Adapté du tableau d'Eric Teboul M.D.</b> Ce guide et le tableau 2026 sont basés sur le tableau
« Individualiser le traitement par antidépresseur » d'Eric Teboul M.D. (mai 2017), dont ils reprennent la présentation, la légende et la
démarche; les molécules, les cotes, les renvois et les références ont été mis à jour pour décembre 2026. Tableau original :
<a href="{SITE}{refs.TABLEAU_2017}">www.morand.org{refs.TABLEAU_2017}</a></p></div>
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
table { border-collapse: collapse; width: 100%; margin: 4px 0 10px; }
th, td { border: 1px solid #000; padding: 3px 5px; vertical-align: top; text-align: left; font-size: 9pt; }
thead th { background: #99CCFF; }
table.err td:nth-child(1) { width: 17%; font-weight: bold; background: #FFCC99; }
table.err td:nth-child(2) { width: 22%; } table.err td:nth-child(3) { width: 11%; }
table.err tr, table.std tr, table.recap tr { break-inside: avoid; }
table.std td:first-child { width: 22%; } table.regles td:first-child { width: 9%; text-align: center; font-size: 11pt; }
.limites li { margin-bottom: 5px; }
.ligne { border-left: 4px solid #99CCFF; padding: 4px 0 2px 9px; margin: 0 0 10px; break-inside: avoid; }
.ligne p { margin: 0 0 3px; }
.lib17 { font-size: 8.5pt; color: #555; }
.et { display: inline-block; min-width: 92px; font-size: 8pt; text-transform: uppercase; letter-spacing: .03em; color: #555; font-weight: bold; }
.cotes { background: #f3f9ff; padding: 2px 4px; }
.chg { font-size: 9pt; }
.just { font-size: 9.3pt; text-align: justify; }
.fiche { break-inside: avoid; margin: 0 0 12px; }
.fiche h3 { background: #CCFFFF; border: 1px solid #000; border-bottom: 0; padding: 4px 8px; font-size: 11.5pt; margin: 0; }
.fiche h3 .mq { font-weight: normal; }
.fiche .nv { font-size: 8pt; font-weight: normal; background: #8DB4E2; padding: 1px 6px; margin-left: 6px; }
table.ft { margin: 0; } table.ft th { width: 24%; background: #f2f2f2; font-weight: bold; }
table.ft tr.cle th { background: #FFCC99; } table.ft tr.cle td { background: #fffaf3; font-weight: bold; }
.fref { font-size: 8.5pt; color: #555; margin-top: 2px; }
table.recap th, table.recap td { font-size: 8.8pt; } table.recap tbody th { background: #CCFFFF; width: 17%; }
table.recap tr.n th { background: #8DB4E2; }
ol.refs { font-size: 8.3pt; line-height: 1.32; padding-left: 26px; } ol.refs li { margin-bottom: 2px; break-inside: avoid; }
.couv { padding-top: 70px; }
.couv .surtitre { font-size: 11pt; text-transform: uppercase; letter-spacing: .08em; color: #333; margin-bottom: 6px; }
.couv .titre { font-size: 30pt; line-height: 1.12; background: #CCFFCC; border: 2px solid #000; border-left: 10px solid #000; padding: 18px 20px; break-before: avoid; }
.couv .auteur { font-size: 13pt; margin: 14px 0 22px; }
.couv .resume { font-size: 11pt; max-width: 92%; }
.som { border: 2px solid #000; background: #FFCC99; padding: 10px 16px; margin: 24px 0; width: 70%; }
.somt { font-weight: bold; font-size: 12pt; margin-bottom: 4px; } .som ol { font-size: 11pt; margin: 0; } .som li { margin: 2px 0; } .som .pn { float: right; }
.couv .source { border: 2px solid #000; border-left: 8px solid #000; background: #CCFFCC; padding: 8px 12px; margin: 18px 0 0; font-size: 9.5pt; }
.couv .source p { margin: 0; } .couv .source a { color: #0B3D91; }
ol.refs a { color: #0B3D91; }
.avert { font-size: 9pt; color: #333; border-top: 1px solid #999; padding-top: 8px; margin-top: 40px; }
"""


def doc(contenu):
    return f'<!doctype html><html lang="fr-CA"><head><meta charset="utf-8"><title>Guide — antidépresseurs 2026</title><style>{CSS}</style></head><body>{contenu}</body></html>'


if __name__ == "__main__":
    open(os.path.join(OUT, "guide_a.html"), "w", encoding="utf-8").write(doc(couverture() + partie1() + partie2()))
    open(os.path.join(OUT, "guide_b.html"), "w", encoding="utf-8").write(
        doc(partie4() + partie5() + partie6() + partie7() + references()))
    print(S)
