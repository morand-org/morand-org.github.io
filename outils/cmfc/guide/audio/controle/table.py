import json,re,glob
T='''ischémique|ischémiques iskemik
ischémie|ischémies iskemi
dysarthrie dizaʁtʁi
hémichamp emiʃɑ̃
aiguille|aiguilles eɡɥij
se fier sə fje
benzodiazépine bɛ̃zodjazepin
candésartan kɑ̃dezaʁtɑ̃
céfotaxime sefɔtaksim
donépézil dɔnepezil
fécalome fekalom
fémurs femyʁ
galactorrhée ɡalaktɔʁe
hémangiome emɑ̃ʒjom
hémoculture emokyltyʁ
hémolysé emolize
hétérosexuels eteʁosɛksɥɛl
hétérozygotes eteʁoziɡɔt
iléus ileys
iodés jɔde
laryngé laʁɛ̃ʒe
oropharyngée ɔʁofaʁɛ̃ʒe
rétropharyngé ʁetʁofaʁɛ̃ʒe
lécanémab lekanemab
lésée leze
lévofloxacine levoflɔksasin
nonoxynol-9 nɔnɔksinɔl nœf
néphrite nefʁit
oméprazole ɔmepʁazɔl
préclinique pʁeklinik
préexcitation pʁeɛksitasjɔ̃
réexposer ʁeɛkspoze
réévaluer|réévalué|réévaluée ʁeevalɥe
réévalue ʁeevaly
sédatifs sedatif
sédentarité sedɑ̃taʁite
tétracaïne tetʁakain
tétracycline|tétracyclines tetʁasiklin
tétée|tétées tete
uvéite yveit
éculizumab ekylizymab
édoxaban edɔksabɑ̃
égratignures eɡʁatinjyʁ
élétriptan eletʁiptɑ̃
émollient|émollients emɔljɑ̃
épargnés epaʁnje
épididyme epididim
éthyl etil
évaluées evalɥe
dysgueusie disɡøzi
condom|condoms kɔ̃dɔm
antipoison ɑ̃tipwazɔ̃
poisons pwazɔ̃
omission ɔmisjɔ̃
traitable|traitables tʁɛtabl
seringue|seringues səʁɛ̃ɡ
gaze ɡaz
glyburide ɡlibyʁid
nævus nevys
psoas psɔas
warfarine waʁfaʁin
sertraline sɛʁtʁalin
quinolones kinɔlɔn
guanfacine ɡwɑ̃fasin
nortriptyline nɔʁtʁiptilin
prednisone pʁɛdnizɔn
stridor stʁidɔʁ
sevrage|sevrages səvʁaʒ
soya sɔja
soja sɔʒa
splanchniques splɑ̃knik
postcoïtale pɔstkɔital
desquamation dɛskwamasjɔ̃
trochanter tʁɔkɑ̃tɛʁ
trachéite tʁakeit
chéilite keilit
benzathine bɛ̃zatin
hydrochlorothiazide idʁoklɔʁotjazid
isoniazide izɔnjazid
midodrine midɔdʁin
mousseux musø
comédons kɔmedɔ̃
canneberge kanəbɛʁʒ
chondroïtine kɔ̃dʁɔitin
thrombus tʁɔ̃bys
pilocarpine pilɔkaʁpin
idarucizumab idaʁysizymab
ticagrélor tikaɡʁelɔʁ
losartan lozaʁtɑ̃
selégiline|sélégiline seleʒilin
strongyloïdes stʁɔ̃ʒilɔid
œdématiée edemasje
soupeser supəze
perméthrine pɛʁmetʁin
flutter flɔtœʁ
prisma-7 pʁisma sɛt
a-t-il atil
a-t-elle atɛl
va-t-il vatil
va-t-elle vatɛl
change-t-elle ʃɑ̃ʒtɛl
reste-t-il ʁɛstətil
accepte-t-elle aksɛptətɛl
symptôme|symptômes sɛ̃ptom'''
D={}
for l in T.split('\n'):
    k,v=l.split(' ',1) if not l.startswith('se fier') else ('se fier','sə fje')
    for x in k.split('|'): D[x]=v
OK=set("bdfɡʔɥjklmnpʁstʃvwzʒhaɑɛeioɔuyøœə ")|{'\u0303'}
for k,v in D.items(): assert set(v)<=OK,(k,set(v)-OK)
json.dump(D,open('/home/user/morand-ga/outils/cmfc/guide/audio/prononciation.json','w'),ensure_ascii=False,indent=0)
txt={f[-200:].split('/')[-1][:3]:open(f,encoding='utf-8').read() for f in glob.glob('corr/textes/*.txt')}
def bilan(d,nom):
    R=re.compile(r'(?<![\w-])('+'|'.join(map(re.escape,sorted(d,key=len,reverse=True)))+r')(?![\w-])',re.I)
    s=[n for n,t in txt.items() if R.search(t)]; car=sum(len(txt[n])+45*len(R.findall(txt[n]))+9*txt[n].count('\n') for n in s); print(nom,len(s),'sujets',car,'caractères',sum(len(R.findall(t)) for t in txt.values()),'mots'); return s
bilan(D,'tout'); d={k:v for k,v in D.items() if not k.startswith('sympt')}; bilan(d,'sans symptôme'); bilan({k:v for k,v in d.items() if '-t-' not in k},'sans symptôme ni -t-il')
abs_=[k for k in D if not any(re.search(r'(?<![\w-])'+re.escape(k)+r'(?![\w-])',t,re.I) for t in txt.values())]; print('absents',abs_)
