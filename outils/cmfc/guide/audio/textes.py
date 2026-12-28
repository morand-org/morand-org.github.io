#!/usr/bin/env python3
"""Convertit outils/cmfc/guide/sujets/NNN.md en texte à écouter (aucun appel réseau) : sigles, unités, tableaux et schémas dits en mots.
   python3 outils/cmfc/guide/audio/textes.py . <dossier hors du dépôt>/textes"""
import re, sys, json, glob, os, html
S = sys.argv[1]; OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

# Sigles lus comme des mots (ou remplacés par leur forme parlée)
MOTS = {
 'INESSS':'Inesse','RAMQ':'Ramq','SAAQ':'S A A Q','BALA':'bala','NICE':'Naïce','FRAX':'Frax','COVID':'Covid','PEER':'Pir','CHADS2':'Chads 2','CHADS':'Chads',
 'MoCA':'Moca','HINTS':'Hints','PRAM':'Pram','SARM':'Sarm','DRESS':'Dress','STEMI':'Stémi','NSTEMI':'N Stémi','PERC':'Perc',
 'HEEADSSS':'Heads','CRAFFT':'Craft','FODMAP':'Fodmap','IGRA':'Igra','PAWSS':'Paws','DASH':'Dash','BATHE':'Bathe','NEXUS':'Nexus','HELLP':'Help',
 'AUDIT':'Audit','CUDIT':'Cudit','SARC':'Sarc','SCOFF':'Scoff','SOPA':'Sopa','TENS':'Tens','FIFE':'Fife','VITE':'Vite','FAST':'Fast','AIMS':'Aims','APRI':'Apri',
 'CANMAT':'Canmat','CANRISK':'Canrisk','FINDRISC':'Findrisc','CAROC':'Caroc','COWS':'Cows','DEET':'Deet','DOS':'Dos','GINA':'Gina','GRACE':'Grace','GRADE':'Grade',
 'LEARN':'Learn','MADO':'Mado','MIDAS':'Midas','PALM':'Palm','COEIN':'Coein','PECARN':'Pécarn','PERSONS':'Persons','PIECES':'Pièces','PRISMA':'Prisma','RUDAS':'Rudas',
 'SADMANS':'Sadmans','SAD':'Sad','SCARED':'Scared','SMAT':'Smat','SNAP':'Snap','SPIKES':'Spikes','START':'Start','STarT':'Start','STOPP':'Stopp','STOP':'Stop','TIME':'Time','TIPS':'Tips',
 'WAST':'Wast','IMPROVE':'Improve','CONTACT':'Contact','CHANGE':'Change','ARRÊTE':'arrête','APPELLE':'Appelle','ARNI':'Arni','BiPAP':'Bipap','CPAP':'Cipap','HEADS':'Heads','HERDOO2':'Herdou 2',
 'TI-RADS':'Tirads','RADS':'Rads','APOE4':'apo E 4','APOE':'apo E','UN':'un','OU':'ou','UNE':'une','TOUS':'tous','GPS':'G P S','PIN':'Pin','NYHA':'N Y H A','KFRE':'K F R E','IDVE':'I D V E',
 'HbA1c':'hémoglobine glyquée','A1C':'A 1 C','DFGe':'D F G estimé','AgHBs':'antigène H B s','HBs':'H B s','HBc':'H B c','NaCl':'chlorure de sodium','CO2':'C O 2','CO₂':'C O 2',
 'PaO₂':'P A O 2','PaCO₂':'P A C O 2','PCO₂':'P C O 2','CHADS₂':'Chads 2','IgE':'I G E','IgG':'I G G','IgM':'I G M','IgA':'I G A','HBIg':'immunoglobulines H B','ARNm':'A R N messager',
 'proBNP':'pro B N P','mMRC':'M M R C','hCG':'H C G','HCG':'H C G','RSOSi':'R S O S I','QTc':'Q T corrigé','LGBTQ+':'L G B T Q plus','DCaT':'D C A T','VPI':'V P I','Hib':'Hib',
 'PO':'par la bouche','PRN':'au besoin','SC':'sous-cutané','McMaster':'McMaster','McRoberts':'McRoberts','McBurney':'McBurney','McKenzie':'McKenzie','MedicAlert':'MedicAlert',
 'HealthLink':'HealthLink','WinRho':'WinRho','Mainpro+':'Mainpro plus','BC':'B C','SOS':'S O S','Pneu':'Pneu','ORL':'O R L','SOPK':'S O P K',
}
UN = {'mg':'milligrammes','g':'grammes','kg':'kilos','mcg':'microgrammes','µg':'microgrammes','μg':'microgrammes','ng':'nanogrammes','pg':'picogrammes','L':'litres','mL':'millilitres','fL':'femtolitres',
 'mmol':'millimoles','µmol':'micromoles','μmol':'micromoles','nmol':'nanomoles','pmol':'picomoles','mUI':'milliunités internationales','UI':'unités internationales','mU':'milliunités','U':'unités',
 'unité':'unité','unités':'unités','mm':'millimètres','cm':'centimètres','m':'mètres','km':'kilomètres','h':'heures','min':'minutes','s':'secondes','ms':'millisecondes','copies':'copies','mm²':'millimètres carrés'}
DEN = {'kg':'par kilo','L':'par litre','mL':'par millilitre','jour':'par jour','min':'par minute','h':'par heure','mmol':'par millimole','m²':'par mètre carré','s':'par seconde','dose':'par dose','24 h':'par 24 heures'}
ROM = {'I':1,'II':2,'III':3,'IV':4,'V':5,'VI':6,'VII':7,'VIII':8}
ORD = {2:'deuxième',3:'troisième',4:'quatrième',5:'cinquième',6:'sixième',7:'septième',8:'huitième',9:'neuvième',12:'douzième',16:'seizième',35:'trente-cinquième',85:'quatre-vingt-cinquième',97:'quatre-vingt-dix-septième',99:'quatre-vingt-dix-neuvième'}
W = r'A-Za-zÀ-ÿœŒµμβ₂'
restes = {}

def cites(t):   # passages cités : [ID, ID; nb=…] ou [=], à la fin d'un bloc ou d'une cellule
    return re.sub(r'\s*\[(?:=|[^\[\]\n]*)\](?=\s*(?:\||$|\n))', '', t, flags=re.M)

def romains(t):
    r = r'(?:VIII|VII|VI|IV|III|II|I|V)'
    t = re.sub(rf'\b((?:[Tt]ypes?|Rome|[Ss]tades?|[Cc]lasses?|[Gg]rades?|[Nn]erfs?|[Mm]obitz|Harris|bipolaire|NYHA)(?: de)?(?: type)?) ({r}(?:(?:, | et | ou | à |-){r})*)\b',
               lambda m: m[1]+' '+re.sub(rf'\b{r}\b', lambda n: str(ROM[n[0]]), m[2]), t)
    t = re.sub(rf'(?:^\s*|(?<=\. ))({r})(?=\s*(?:$|[,:(]))', lambda m: str(ROM[m[1]]), t)
    t = t.replace('SNAP-IV','Snap 4')
    return re.sub(r'\b(I|II|III|VIII)\b(?!\s[VMQ]\b)', lambda m: str(ROM[m[1]]), t)

def sigle(m):
    w = m[0]
    if w in MOTS: return MOTS[w]
    if re.fullmatch(r'[A-ZÉ]{2,}', w) or (re.search(r'\d', w) and re.fullmatch(r'[A-ZÉ0-9]+', w)):
        restes[w] = restes.get(w, 0)+1
        return ' '.join(re.findall(r'\d+|[A-ZÉ]', w))
    return w

def parle(t):
    t = t.replace('\u202f',' ').replace('\xa0',' ').replace('’',"'")
    t = re.sub(r'\{[^|}]*\|([^}]*)\}', r'\1', t)
    t = romains(re.sub(r'\*+', '', t))
    t = t.replace('140-159 / 90-99','140 à 159 sur 90 à 99').replace('160 / 100','160 sur 100').replace('ABCD2','A B C D 2').replace('non-HDL','non H D L')
    t = re.sub(r'\b9-1-1\b|\b911\b','9 1 1',t); t = re.sub(r'\b9-8-8\b','9 8 8',t); t = re.sub(r'\b8-1-1\b|\b811\b','8 1 1',t)
    t = re.sub(r'\b1[ -](8\d\d)[ -](\d{3})-(\d\d)(\d\d)\b', r'1, \1, \2, \3, \4', t)
    t = t.replace('× 10⁹/L','milliards par litre').replace('10⁹/L','milliards par litre').replace('kg/m²','kilos par mètre carré')
    t = t.replace('mg/180 mg','mg et 180 mg').replace('× % brûlé','fois pourcentage brûlé').replace(' / ',', puis ')
    t = t.replace('mm Hg','millimètres de mercure')
    # unités : d'abord les composées
    num = '|'.join(sorted(map(re.escape, UN), key=len, reverse=True)); den = '|'.join(sorted(map(re.escape, DEN), key=len, reverse=True))
    t = re.sub(rf'(?<![{W}/])({num})/({den})(?:/({den}))?(?![{W}²])', lambda m: UN[m[1]]+' '+DEN[m[2]]+(' '+DEN[m[3]] if m[3] else ''), t)
    t = re.sub(rf'(\d)/({den})(?![{W}])', lambda m: m[1]+' '+DEN[m[2]], t)
    t = re.sub(rf'(\d ?)({num})(?![{W}²/\'])', lambda m: m[1].rstrip()+' '+UN[m[2]], t)
    t = re.sub(rf'(?<= en )(mg|mcg|mL|g|kg|cm|mm)(?![{W}/])', lambda m: UN[m[1]], t)
    t = re.sub(rf'(?<=[mM]L par )kg\b|(?<= par )kg\b','kilo', t)
    t = re.sub(r'(\d+,\d+|\d+) °C', r'\1 degrés', t); t = re.sub(r'(\d+)°', r'\1 degrés', t)
    t = re.sub(r'(\d+(?:,\d+)?)/(\d+(?:,\d+)?)/(\d+)', r'\1, \2 et \3', t)
    t = re.sub(r'(\d)/(\d)', r'\1 sur \2', t)
    t = re.sub(r'(?<=[A-Za-zé])/(?=[A-Za-zé])', ' sur ' if 'VEMS/CVF' in t or 'albumine/' in t or 'AST/ALT' in t else ' et ', t)
    t = re.sub(r'\b1er\b','premier',t); t = re.sub(r'\b1re\b','première',t)
    t = re.sub(r'\b(\d+)e\b', lambda m: ORD.get(int(m[1]), m[0]), t)
    t = t.replace('β-','bêta ').replace('β','bêta ').replace('bêta-hCG','bêta H C G')
    t = re.sub(r'\s×\s',' fois ',t); t = re.sub(r'\s\+\s',' plus ',t); t = re.sub(r'\s=\s',' égale ',t)
    t = re.sub(r'(\d) ?%', r'\1 pour cent', t); t = re.sub(r'(\d) ?\$', r'\1 dollars', t)
    t = re.sub(r'(?<=texto au )(\d\d)(\d\d)(\d\d)\b', r'\1, \2, \3', t)
    t = re.sub(r'(?<=\d) (?=\d{3}\b)(?!\d{3},)', ' ', t)
    t = re.sub(r'\bLGBTQ\+|\bMainpro\+|\b[A-Za-zÉéÀ-ÿ₂]*[A-ZÉ₂][A-Za-z0-9É₂]*', sigle, t)
    t = re.sub(r'(?<=[A-Z0-9])-(?=[A-Z0-9]\b)', ' ', t)
    t = re.sub(r'\s*…', '...', t)
    t = re.sub(r'\s*[«“]\s*', ' ', t); t = re.sub(r'\s*[»”]', '', t); t = t.replace('( ', '(')
    t = re.sub(r'\s+([,.])', r'\1', t)
    return re.sub(r'[ \t]+', ' ', t).strip()

def phrase(t):
    t = parle(t)
    t = re.sub(r'([?!])\s*\.(?!\.)', r'\1', t)
    if t and not re.search(r'[.!?:]"?$', t): t += '.'
    # une phrase très longue est coupée aux points-virgules (limite de certaines voix, et plus facile à suivre)
    def coupe(s):
        if len(s) < 260: return s
        return re.sub(r' ?; (\w)', lambda m: '. '+m[1].upper(), s)
    return ' '.join(coupe(s) for s in re.split(r'(?<=[.!?]) (?=[A-ZÀÉÈÊ"0-9])', t))

BOITE = {'retenir':'À retenir.','piege':'Pièges fréquents. Voici des erreurs à éviter.','alarme':"Signaux d'alarme.",'quebec':'Au Québec.'}

def tableau(titre, lignes):
    r = [[c.strip() for c in l.strip().strip('|').split('|')] for l in lignes]
    tete, corps = r[0], r[1:]
    out = ['Tableau : '+titre+'.']
    if len(tete) == 2 and tete[1]: out[0] += (f' {tete[0]}, puis ' if tete[0] else ' Contenu : ')+(tete[1] if tete[1][:2].isupper() else tete[1][0].lower()+tete[1][1:])+'.'
    for l in corps:
        if len(l) != len(tete): raise SystemExit(f'tableau mal formé : {titre} / {l}')
        if tete[0] and re.fullmatch(r'\W*(?:\d+|[A-Z])\W*', l[0]): l[0] = f'{tete[0]} {l[0]}'
        if len(l) == 2: out.append(f'{l[0]} : {l[1]}' if l[1] else l[0])
        else:
            p = [f'{l[0]}.' if not re.search(r'[.?!]\W*$', l[0]) else l[0]]
            for h, c in zip(tete[1:], l[1:]):
                if c and c not in '—-–': p.append((f'{h} : ' if h else '')+(c if re.search(r'[.?!]\W*$', c) else c+'.'))
            out.append(' '.join(p))
    return out

def convertir(txt, no, titre):
    t = cites(re.sub(r'\{[^|}\n]*\|([^}\n]*)\}', r'\1', txt)); out = []; sec = 0; mode = ''; L = t.split('\n'); i = 0
    ch = re.search(r'^@chapeau (.*)$', t, re.M)
    out += [f'Sujet {no}. {titre}.', "Ce texte sert à l'étude."]
    if ch: out.append(ch[1])
    while i < len(L):
        l = L[i].rstrip(); i += 1
        if not l.strip() or l.startswith('@'): continue
        if l.startswith('!fin'): 
            if mode == 'piege': out.append('Fin des pièges.')
            mode = ''; continue
        m = re.match(r'!(\w+)(?: (.*))?$', l)
        if m:
            mode = m[1]
            out.append(f'Algorithme : {m[2]}.' if mode == 'algo' else BOITE[mode]); 
            if mode != 'algo' and m[2]: out.append(m[2])
            continue
        if l.startswith('||'):
            titre_t = l[2:].strip().rstrip('|').strip(); r = []
            while i < len(L) and L[i].startswith('|') and not L[i].startswith('||'): r.append(L[i]); i += 1
            out += tableau(titre_t, r); continue
        if l.startswith('## '):
            sec += 1; out.append(f"\n§Section {sec}. {l[3:].split('|')[1].strip()}."); continue
        if l.startswith('### '): out.append('§'+l[4:]); continue
        if l.startswith('? '): out.append('Question : '+l[2:]); continue
        if l.startswith('> '):
            m = re.match(r'(.*?) : (.*)$', l[2:]); 
            out.append(('Si oui' if m[1].lower()=='oui' else 'Si non' if m[1].lower()=='non' else m[1])+' : '+m[2] if m else l[2:]); continue
        if l.startswith('. '): out.append(l[2:]); continue
        l = re.sub(r'^\s*- ', '', l)
        l = re.sub(r'^(\d+)\. ', r'\1. ', l) if re.match(r'\d+\. ', l) else l
        out.append(l)
    out.append(f'Fin du sujet {no}. {titre}.')
    res = []
    for p in out:
        sect = p.startswith('\n'); p = p.strip(); tit = p.startswith('§'); p = p.lstrip('§')
        m = re.match(r'(\d+)\. (?=\D)', p); pre = ''
        if m and not tit: pre = f'Étape {m[1]} : '; p = p[m.end():]
        res.append(('\n' if sect else '')+('§' if tit else '')+pre+phrase(p))
    return res

pages = {}
for f in glob.glob(S+'/cmfc/guide/*/index.html'):
    h = open(f, encoding='utf-8').read(); n = re.search(r'Sujet (\d+) de 105', h)
    if n: pages[int(n[1])] = (html.unescape(re.sub('<[^>]+>','',re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S)[1])).strip(), os.path.basename(os.path.dirname(f)))
tot = 0; man = []
for f in sorted(glob.glob(S+'/outils/cmfc/guide/sujets/*.md')):
    n = int(os.path.basename(f)[:3]); titre, slug = pages[n]
    x = '\n'.join(convertir(open(f, encoding='utf-8').read(), n, titre))+'\n'
    nom = f'{n:03d}-{slug}'; open(f'{OUT}/{nom}.txt','w',encoding='utf-8').write(x); tot += len(x); man.append((nom, len(x)))
print(len(man), 'sujets', tot, 'caractères')
