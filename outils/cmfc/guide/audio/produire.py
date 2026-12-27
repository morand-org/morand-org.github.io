#!/usr/bin/env python3
"""Produit l'audio d'un sujet : produire.py NNN dossier_de_sortie [partie/total]
Voix « estelle » de Pocket TTS (Kyutai, CC BY 4.0 ; voix CC0), sans service externe.
Débit ralenti (TEMPO) sans changer la hauteur de la voix. Chaque paragraphe est retranscrit et comparé au texte par les sons ; il est refait s'il s'en écarte.
Dépendances : pocket-tts, tokenizers<0.23, faster-whisper, kokoro-onnx (phonèmes espeak), soundfile."""
import sys, os, re, json, difflib, hashlib, subprocess, numpy as np, soundfile as sf
ICI = os.path.dirname(os.path.abspath(__file__)); LEX = json.load(open(f'{ICI}/prononciation.json', encoding='utf-8')); MODELE = 'french_24l'; VOIX = 'estelle'; TEMP, PAS, SEUIL, TEMPO = .5, 4, .99, .88
cle = lambda d: hashlib.sha1(f'{MODELE}{VOIX}{TEMP}{PAS}{d}'.encode()).hexdigest()[:16]
U = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize'.split(); D = {2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante'}
def lettres(n):
    if n < 17: return U[n]
    if n < 20: return 'dix-' + U[n - 10]
    if n < 70: d, u = divmod(n, 10); return D[d] + ('' if not u else ' et un' if u == 1 else '-' + U[u])
    if n < 80: return 'soixante et onze' if n == 71 else 'soixante-' + lettres(n - 60)
    if n < 100: return 'quatre-vingts' if n == 80 else 'quatre-vingt-' + lettres(n - 80)
    if n < 1000: c, r = divmod(n, 100); return ('' if c == 1 else U[c] + ' ') + ('cents' if c > 1 and not r else 'cent') + (' ' + lettres(r) if r else '')
    if n < 1000000:
        m, r = divmod(n, 1000); p = lettres(m); p = p[:-1] if p.endswith(('cents', 'vingts')) else p
        return ('' if m == 1 else p + ' ') + 'mille' + (' ' + lettres(r) if r else '')
    m, r = divmod(n, 1000000); return lettres(m) + (' million' if m == 1 else ' millions') + (' ' + lettres(r) if r else '')
FEM = r'(?:heures?|doses?|semaines?|minutes?|années?|fois|secondes?|personnes?|femmes?|gouttes?|gorgées?|injections?|inhalations?|bouffées?|visites?|séances?|unités?|lésions?|portions?|consommations?|cigarettes?|compressions?|insufflations?|ventilations?|naissances?|grossesses?)'
def dire(t):
    for a, b in sorted(LEX.items(), key=lambda x: -len(x[0])): t = re.sub(r'(?<![\w-])' + re.escape(a) + r'(?![\w])', b, t)
    t = re.sub(r'(\d)[ \u00a0\u202f](?=\d{3}\b)', r'\1', t)
    t = re.sub(rf'\b(\d*1)(?=(?: (?:à|ou|et) \d+)? {FEM}\b)', lambda m: m[1] if m[1].endswith('11') else re.sub('un$', 'une', lettres(int(m[1]))), t)
    def dec(m): z = re.match('0*', m[2])[0]; r = m[2][len(z):]; return lettres(int(m[1])) + ' virgule ' + ' '.join(['zéro'] * len(z) + ([lettres(int(r))] if r else []))
    t = re.sub(r'(\d+),(\d+)', dec, t); return re.sub(r'\d+', lambda m: lettres(int(m[0])), t)
def lire(n):
    S = []
    for l in open(f'{ICI}/textes/{n}.txt', encoding='utf-8'):
        l = l.strip()
        if l.startswith('## '): a, t = l[3:].split(' | '); S.append({'ancre': a, 'titre': t, 'p': []})
        elif l: S[-1]['p'].append(l)
    return S
def morceaux(p, mx=260):
    o = ['']
    for f in re.split(r'(?<=[.?!])\s+', p):
        if o[-1] and len(o[-1]) + len(f) > mx: o.append('')
        o[-1] = (o[-1] + ' ' + f).strip()
    return o
class Sons:
    def __init__(s):
        from kokoro_onnx.tokenizer import Tokenizer; s.T = Tokenizer()
    def __call__(s, t):
        t = dire(re.sub(r'(\d+) ?%', r'\1 pour cent', t).replace(' mg', ' milligrammes').replace(' kg', ' kilogrammes').replace(' mm ', ' millimètres ').replace('/', ' par '))
        x = re.sub(r"[ˈˌː\s.,;:!?«»“”\"'\-—()]", '', s.T.phonemize(t, 'fr-fr'))
        for a, b in (('ɑ̃', 'A'), ('ɔ̃', 'O'), ('ɛ̃', 'E'), ('œ̃', 'E'), ('ɔ', 'o'), ('ɛ', 'e'), ('ə', ''), ('œ', 'ø'), ('ɑ', 'a')): x = x.replace(a, b)
        return x
def rogner(a, sr):
    e = np.abs(a) > .008; i = np.flatnonzero(e)
    if not len(i): return a
    a = a[max(0, i[0] - int(.03 * sr)):i[-1] + int(.12 * sr)].copy(); k = int(.008 * sr); a[:k] *= np.linspace(0, 1, k); a[-k:] *= np.linspace(1, 0, k); return a
def principal():
    import torch; from pocket_tts import TTSModel; from faster_whisper import WhisperModel
    n, out = sys.argv[1:3]; k, tot = map(int, (sys.argv[3] if len(sys.argv) > 3 else '1/1').split('/')); os.makedirs(f'{out}/{n}', exist_ok=True); torch.set_num_threads(2)
    m = TTSModel.load_model(language=MODELE, temp=TEMP, sampler_decode_steps=PAS); etat = m.get_state_for_audio_prompt(VOIX); w = [WhisperModel(z, device='cpu', compute_type='int8', cpu_threads=2) for z in ('small', 'large-v3-turbo')]; sons = Sons(); sr = m.sample_rate
    T = [(s['ancre'], i, j, x) for s in lire(n) for i, p in enumerate(s['p']) for j, x in enumerate(morceaux(p))]
    for c, (a, i, j, x) in enumerate(T):
        if c % tot != k - 1: continue
        d = dire(x); f = f"{out}/{n}/{cle(d)}"
        if os.path.exists(f + '.json'): continue
        best = None; ref = sons(d)
        for g in range(8):
            torch.manual_seed(1000 * g + c); y = rogner(m.generate_audio(etat, d).numpy().reshape(-1), sr)
            y16 = np.interp(np.arange(0, len(y), sr / 16000), np.arange(len(y)), y).astype(np.float32)
            for q0 in w:  # le petit modèle suffit souvent ; le grand tranche dans le doute
                t = ' '.join(z.text.strip() for z in q0.transcribe(y16, language='fr', beam_size=2, condition_on_previous_text=False)[0]); q = sons(t)
                mm = difflib.SequenceMatcher(None, ref, q, False); r = mm.ratio()
                if r >= .997: break
            if best is None or r > best[0]: best = (r, y, t, [(ref[max(0, p - 3):o + 3], q[max(0, u - 3):v + 3]) for h, p, o, u, v in mm.get_opcodes() if h != 'equal'], g + 1)
            if r >= SEUIL: break
        sf.write(f + '.wav', best[1], sr, subtype='PCM_16'); json.dump({'ancre': a, 'texte': d, 'accord': round(best[0], 4), 'entendu': best[2], 'ecarts': best[3], 'essai': best[4], 'duree': round(len(best[1]) / sr, 2)}, open(f + '.json', 'w'), ensure_ascii=False)
        print(c + 1, len(T), round(best[0], 3), best[4], flush=True)
def assembler():
    n, out = sys.argv[2:4]; A = []; ch = []; pos = 0; sr = None
    for s in lire(n):
        ch.append({'ancre': s['ancre'], 'titre': s['titre'], 't': round(pos / TEMPO, 2)})
        for i, p in enumerate(s['p']):
            M = morceaux(p)
            for j, x in enumerate(M):
                y, sr = sf.read(f"{out}/{n}/{cle(dire(x))}.wav", dtype='float32'); fin = i == len(s['p']) - 1 and j == len(M) - 1
                y = np.concatenate([y, np.zeros(int(sr * (1.3 if fin else .3 if j < len(M) - 1 else .9 if i == 0 else .55)), np.float32)]); A.append(y); pos += len(y) / sr
    sf.write(f'{out}/{n}.wav', np.concatenate(A), sr, subtype='PCM_16')
    pos /= TEMPO; lg = f'rubberband=tempo={TEMPO}:pitchq=quality:transients=smooth,loudnorm=I=-18:TP=-2:LRA=9'; r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{out}/{n}.wav', '-af', lg + ':print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; v = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{out}/{n}.wav', '-af', f"{lg}:linear=true:measured_I={v['input_i']}:measured_TP={v['input_tp']}:measured_LRA={v['input_lra']}:measured_thresh={v['input_thresh']}:offset={v['target_offset']}", '-ar', str(sr), '-ac', '1', '-b:a', '96k', f'{out}/{n}.mp3'], check=True)
    json.dump({'sujet': n, 'duree': round(pos, 1), 'chapitres': ch}, open(f'{out}/{n}.json', 'w'), ensure_ascii=False); print(n, round(pos / 60, 1), 'min', round(os.path.getsize(f'{out}/{n}.mp3') / 1e6, 1), 'Mo')
if __name__ == '__main__': assembler() if sys.argv[1] == 'assembler' else principal()
