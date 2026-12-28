"""sons.py <sujets…> : ce que la voix prononce (API), par enregistrement -> corr/sons/NNN.json [[son, seconde], …]"""
import sys,os,glob,json,numpy as np,av,torch
from transformers import Wav2Vec2ForCTC
torch.set_num_threads(int(os.environ.get('TH','1')))
M=Wav2Vec2ForCTC.from_pretrained('corr/modele').eval().to(torch.bfloat16); V={v:k for k,v in json.load(open('corr/modele/vocab.json')).items()}
def son(f):
    c=av.open(f); r=av.AudioResampler(format='s16',layout='mono',rate=16000); x=[]
    for fr in c.decode(audio=0):
        for g in r.resample(fr): x.append(g.to_ndarray().reshape(-1))
    return np.concatenate(x).astype('float32')/32768
def coupes(x):
    n=320; e=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1)); calme=e<.004; out=[]; a=0; i=0; N=len(e)
    while a<N:
        b=min(a+900,N)          # 18 s au plus, coupé au dernier silence
        if b<N:
            k=b
            while k>a+250 and not calme[k-5:k+5].all(): k-=1
            if k>a+250: b=k
        out.append((a*n,b*n)); a=b
    return out
os.makedirs('corr/sons',exist_ok=True)
for s in sys.argv[1:]:
    o=f'corr/sons/{s}.json'
    if os.path.exists(o): continue
    x=son(glob.glob(f'/home/user/audio/cmfc/{s}-*.mp3')[0]); R=[]
    for a,b in coupes(x):
        y=x[a:b]
        if len(y)<4000: continue
        y=(y-y.mean())/(y.std()+1e-7)
        with torch.inference_mode(): p=M(torch.tensor(y)[None].to(torch.bfloat16)).logits[0].argmax(-1).tolist()
        av_=None
        for t,k in enumerate(p):
            if k!=av_ and k!=58: R.append((V.get(k,'?'),round(a/16000+t*.02,2)))
            av_=k
    json.dump(R,open(o+'.t','w'),ensure_ascii=False); os.replace(o+'.t',o); print(s,len(x)//16000,'s',len(R),flush=True)
