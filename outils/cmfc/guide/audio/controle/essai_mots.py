"""essai_mots.py [mots…] : dit chaque mot de la table dans sa phrase du guide, avant (sans correction) et après, et écrit les sons entendus -> corr/essai/*.wav, corr/essai/resultat.json"""
import os,sys,re,json,glob,wave,importlib.util as u,html
os.environ.update(CLE_RESEAU='1',FFMPEG='x',SORTIE=os.path.abspath('corr/prod'))
s=u.spec_from_file_location('p','/home/user/morand-ga/outils/cmfc/guide/audio/produire.py'); p=u.module_from_spec(s); s.loader.exec_module(p)
sec=os.environ.get('SEC'); os.makedirs('corr/essai',exist_ok=True)
L=[l for f in sorted(glob.glob('corr/textes/*.txt')) for l in open(f,encoding='utf-8').read().replace('§','').split('\n')]
def phrase(k):
    R=re.compile(r'(?<![\w-])'+re.escape(k)+r'(?![\w-])',re.I); c=[]
    for l in L:
        for q in re.split(r'(?<=[.;:?!]) ',l):
            if R.search(q): c.append(q)
    c=[q for q in c if len(q)>25] or c
    return min(c,key=len) if c else k+'.'
mots=[k for k in (sys.argv[1:] or p.DIT)]
P={k:phrase(k) for k in mots}
if sec: print(sum(2*len(q)+80 for q in P.values()),'caractères'); [print(k,'|',q) for k,q in list(P.items())[:12]]; sys.exit()
import numpy as np,torch
from transformers import Wav2Vec2ForCTC
M=Wav2Vec2ForCTC.from_pretrained('corr/modele').eval(); V={v:k for k,v in json.load(open('corr/modele/vocab.json')).items()}
def ecouter(pcm):
    y=np.frombuffer(pcm,'<i2').astype('float32')/32768; y=np.interp(np.arange(0,len(y),1.5),np.arange(len(y)),y).astype('float32'); y=(y-y.mean())/(y.std()+1e-7)
    with torch.inference_mode(): q=M(torch.tensor(y)[None]).logits[0].argmax(-1).tolist()
    return ''.join(V.get(k,'?') for i,k in enumerate(q) if k!=58 and (not i or q[i-1]!=k)).replace('|',' ')
R={}
for k,q in P.items():
    e=html.escape(q,quote=False); r=[]
    for nom,x in (('avant',e),('apres',p.prononcer(e))):
        pcm=p.dire(f'<speak><p>{x}</p></speak>'); n=re.sub(r'\W+','-',k)
        with wave.open(f'corr/essai/{n}-{nom}.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(p.HZ); w.writeframes(pcm)
        r.append(ecouter(pcm))
    R[k]=[q,p.DIT.get(k),*r]; print(k,'|',p.DIT.get(k),'|',*r,sep='\n   ',flush=True)
json.dump(R,open('corr/essai/resultat.json','w'),ensure_ascii=False,indent=0)
