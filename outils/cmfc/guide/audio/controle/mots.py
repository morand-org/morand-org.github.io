"""mots.py : compare, mot par mot, ce que la voix dit (corr/sons) à la prononciation attendue -> corr/mots.json {mot: [attendu, [[dit, coût, sujet, seconde], …]]}"""
import json,re,glob,ctypes,collections,os,sys,numpy as np
from phonemizer.backend.espeak.wrapper import EspeakWrapper
import espeakng_loader
EspeakWrapper.set_library(espeakng_loader.get_library_path()); EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
L=ctypes.CDLL('corr/al.so'); L.aligner.argtypes=[ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_void_p,ctypes.c_int,ctypes.c_float,ctypes.c_void_p]
TIL='\u0303'
def sons(s):
    s=re.sub(r'\([a-z-]+\)','',s).replace('ː','').replace('ˈ','').replace('ˌ','').replace('ɡ','g').replace('ɹ','ʁ').replace('r','ʁ').replace('ɾ','ʁ').replace('ɐ','a').replace('ʌ','ø').replace('ɜ','œ').replace('ʊ','u').replace('ɪ','i').replace('θ','t').replace('ð','d')
    o=[]
    for c in s:
        if c==TIL: 
            if o: o[-1]=o[-1][0]+TIL
        elif c.isalpha() and c not in '|': o.append('a' if c=='ɑ' else c)
    return ['ɑ'+TIL if x=='a'+TIL else x for x in o]
idx={}
def I(x): return idx.setdefault(x,len(idx))
PROCHE=[('e','ɛ'),('o','ɔ'),('ø','œ','ə'),('ɛ̃','œ̃'),('ɑ̃','ɔ̃'),('ɛ','ə'),('e','ə'),('j','i'),('w','u'),('y','ɥ'),('ʃ','ʒ'),('s','z'),('p','b'),('t','d'),('k','g'),('f','v'),('n','ɲ'),('n','ŋ'),('u','o'),('i','e'),('y','u')]
debuts=json.load(open('/home/user/morand-ga/outils/cmfc/guide/audio.json'))
faits=sorted(os.path.basename(f)[:3] for f in glob.glob('corr/sons/*.json'))
T={}
for n in faits: T[n]=open(glob.glob(f'corr/textes/{n}-*.txt')[0],encoding='utf-8').read()
mot=re.compile(r"\d+(?:[ \u202f]\d{3})+(?:,\d+)?|\d+,\d+|\d+|[A-Za-zÀ-ÿœŒ][\wÀ-ÿœŒ'’-]*")
voc=sorted({w for t in T.values() for w in mot.findall(t)})
cache={}
F='corr/ipa.json'
if os.path.exists(F): cache=json.load(open(F))
neuf=[w for w in voc if w not in cache]
if neuf:
    for w,p in zip(neuf,phonemize(neuf,language='fr-fr',backend='espeak',strip=True,njobs=1)): cache[w]=p
    json.dump(cache,open(F,'w'),ensure_ascii=False)
R=collections.defaultdict(list)
for n in faits:
    S=[(a,t) for a,t in json.load(open(f'corr/sons/{n}.json')) if a!='|']; P=[]
    for a,t in S:
        if a==TIL:
            if P: P[-1]=(P[-1][0]+TIL,P[-1][1])
        else:
            x=sons(a); 
            if x: P.append((x[0],t))
    P=[(('ɑ'+TIL if a=='a'+TIL else a),t) for a,t in P]
    blocs=T[n].strip().split('\n\n'); bornes=[0]+debuts[n]['debuts']+[1e9]
    if len(blocs)!=len(bornes)-1: print(n,'sections',len(blocs),len(bornes)-1); continue
    for k,b in enumerate(blocs):
        W=mot.findall(b); a=[]; q=[]
        for i,w in enumerate(W):
            for x in sons(cache[w]): a.append(I(x)); q.append(i)
        D=[(x,t) for x,t in P if bornes[k]-1.2<=t<bornes[k+1]-.6]; bb=[I(x) for x,_ in D]
        if not a or not bb: continue
        K=len(idx); C=np.ones((K,K),'float32'); np.fill_diagonal(C,0)
        for g in PROCHE:
            for x in g:
                for y in g:
                    if x!=y and x in idx and y in idx: C[idx[x],idx[y]]=.35
        A=np.array(a,'int32'); B=np.array(bb,'int32'); pa=np.empty(len(a),'int32')
        L.aligner(A.ctypes.data,len(a),B.ctypes.data,len(bb),C.ctypes.data,K,.7,pa.ctypes.data)
        par=collections.defaultdict(list)
        for i,j in enumerate(pa): par[q[i]].append((i,int(j)))
        for i,l in par.items():
            js=[j for _,j in l if j>=0]
            if not js: R[W[i]].append(['',1.0,n,0]); continue
            dit=''.join(D[j][0] for j in range(js[0],js[-1]+1)); c=sum(C[a[x],bb[j]] if j>=0 else .7 for x,j in l)+.7*(js[-1]-js[0]+1-len(js))
            R[W[i]].append([dit,round(float(c)/len(l),2),n,D[js[0]][1]])
json.dump({w:[''.join(sons(cache[w])),v] for w,v in R.items()},open('corr/mots.json','w'),ensure_ascii=False)
print(len(faits),'sujets',len(R),'mots')
