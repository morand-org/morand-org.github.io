#!/usr/bin/env python3
"""Lit les textes avec Google Text-to-Speech (WaveNet) et écrit un MP3 par sujet. Reprend où il s'est arrêté."""
import datetime, zoneinfo, sys, os, re, json, base64, time, glob, hashlib, subprocess, threading, html, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
VOIX, PROJET, HZ, PLAFOND = 'fr-CA-Wavenet-B', 'guide-audio-519020', 24000, 3_700_000
URL = os.environ.get('TTS_URL', 'https://texttospeech.googleapis.com/v1/text:synthesize')
ICI = os.path.dirname(os.path.abspath(__file__)); D = os.path.expanduser(os.environ.get('SORTIE', '~/ga/audio')); os.makedirs(D, exist_ok=True)
FF = os.environ.get('FFMPEG') or __import__('imageio_ffmpeg').get_ffmpeg_exe()
# prononciation.json { mot : API } : la voix épelle les accents et les « y » des mots qu'elle ne connaît pas ; le texte affiché ne change pas.
P = ICI + '/prononciation.json'; DIT = {k.lower(): v for k, v in json.load(open(P, encoding='utf-8')).items()} if os.path.exists(P) else {}
# L'élision fait partie du mot corrigé (« d'iléus ») : seule devant la balise, la voix lit « apostrophe ».
ELISION = {'l': 'l', 'd': 'd', 'n': 'n', 's': 's', 'j': 'ʒ', 'c': 's', 'm': 'm', 't': 't', 'qu': 'k', 'jusqu': 'ʒysk', 'lorsqu': 'lɔʁsk', 'puisqu': 'pɥisk'}
MOTS = re.compile(r"(?<![\w-])(?:(" + '|'.join(sorted(ELISION, key=len, reverse=True)) + r")['’])?(" + '|'.join(re.escape(k) for k in sorted(DIT, key=len, reverse=True)) + r')(?![\w-])', re.I) if DIT else None
# Un seul mot dans la balise, sans trait d'union, apostrophe ni espace.
api = lambda ph, x: f'<phoneme alphabet="ipa" ph="{ph}">{re.sub(chr(92) + "W", "", x)}</phoneme>'
CHIFFRES = dict(zip('0123456789', 'zéro un deux trois quatre cinq six sept huit neuf'.split()))
# Numéros épelés (9 1 1 : la voix lit « neuf cent onze ») et lettres prises pour une abréviation (« T D M. » : monsieur ; « S G L T 2 » : tome ; « G L P 1 » : page).
REGLES = [(re.compile(r'(?<![\d,] )(?<![\d,])(?:9 1 1|8 1 1|9 8 8|5 2 1 0)(?![\d,]?\d| \d)'), lambda m: ', '.join(CHIFFRES[c] for c in m[0].split())),
          (re.compile(r'(?<=\b[A-Z] )M(?=\.)'), lambda m: api('ɛm', 'M')),
          (re.compile(r'(?<=\b[A-Z] )[TP](?= \d)'), lambda m: api({'T': 'te', 'P': 'pe'}[m[0]], m[0])),
          (re.compile(r'(?<=[^\W\d_])-(?=\d)'), lambda m: ' ')]   # « Bêta-2 » : la voix lit « bêta moins deux »
def prononcer(x):
    if MOTS: x = MOTS.sub(lambda m: api(ELISION.get((m[1] or '').lower(), '') + DIT[m[2].lower()], m[0]), x)
    for r, f in REGLES: x = r.sub(f, x)
    return x
# Empreinte : tout ce que les corrections changent dans ce texte.
corriges = lambda t: ''.join(sorted(set(re.findall(r'<phoneme.*?</phoneme>', prononcer(t)) + [m[0] for r in (0, 3) for m in REGLES[r][0].finditer(t)])))
verrou, jeton = threading.Lock(), [None, 0]
MOIS = datetime.datetime.now(zoneinfo.ZoneInfo('America/Los_Angeles')).strftime('%Y-%m')   # le mois gratuit de Google suit l'heure du Pacifique
COMPTE = f'{D}/caracteres-{MOIS}.txt'
def cle():
    with verrou:
        if time.time() - jeton[1] > 1500: jeton[0] = os.environ.get('FAUX') or subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip(); jeton[1] = time.time()
        return jeton[0]
def compter(n):   # total envoyé depuis le début : arrêt avant la limite gratuite de 4 millions
    with verrou:
        t = int(open(COMPTE).read()) if os.path.exists(COMPTE) else 0
        if t + n > PLAFOND: raise SystemExit(f'Plafond atteint : {t}')
        open(COMPTE, 'w').write(str(t + n))
# CLE_RESEAU=1 : clé enregistrée dans les secrets réseau de l'environnement (le mandataire remplace la valeur factice) ; sinon, compte de Cloud Shell.
ACCES = (lambda: {'X-Goog-Api-Key': 'remplacee-par-le-mandataire'}) if os.environ.get('CLE_RESEAU') else lambda: {'Authorization': 'Bearer ' + cle(), 'x-goog-user-project': PROJET}
def dire(ssml):
    d = json.dumps({'input': {'ssml': ssml}, 'voice': {'languageCode': 'fr-CA', 'name': VOIX}, 'audioConfig': {'audioEncoding': 'LINEAR16', 'sampleRateHertz': HZ}}).encode()
    for k in range(7):
        try:
            r = urllib.request.Request(URL, d, {**ACCES(), 'Content-Type': 'application/json'})
            a = base64.b64decode(json.load(urllib.request.urlopen(r, timeout=300))['audioContent']); compter(len(ssml))
            i = a.find(b'data'); return a[i + 8:] if a[:4] == b'RIFF' else a
        except urllib.error.HTTPError as e:
            if e.code not in (401, 429, 500, 502, 503, 504): raise RuntimeError(f'{e.code} {e.read()[:300]}')
            if e.code == 401: jeton[1] = 0
        except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError): pass
        time.sleep(2 ** k)
    raise RuntimeError('Google ne répond pas')
def morceaux(lignes):
    r, c = [], ''
    for l in lignes:
        t = l.startswith('§'); x = '<p>' + prononcer(html.escape(l.lstrip('§'), quote=False)) + '</p>' + ('<break time="350ms"/>' if t else '')
        if len((c + x).encode()) > 4700: r.append(c); c = ''
        c += x
    return r + [c]
silence = lambda s: b'\0\0' * int(HZ * s)
def sujet(f):
    nom = os.path.basename(f)[:-4]; mp3, js = f'{D}/{nom}.mp3', f'{D}/{nom}.json'; t = open(f, encoding='utf-8').read(); e = hashlib.sha256((VOIX + t + corriges(t)).encode()).hexdigest()[:16]
    if os.path.exists(js) and os.path.exists(mp3) and json.load(open(js))['empreinte'] == e: return nom, 'déjà fait'
    secs = [[l for l in b.split('\n') if l] for b in t.strip().split('\n\n')]; pcm, debuts, pos = [], [], 0
    for i, s in enumerate(secs):
        if i: x = silence(1.0); pcm.append(x); pos += len(x); debuts.append(round(pos / 2 / HZ, 1))
        for j, m in enumerate(morceaux(s)):
            if j: x = silence(.35); pcm.append(x); pos += len(x)
            x = dire('<speak>' + m + '</speak>'); pcm.append(x); pos += len(x)
    titre = secs[0][0].split('. ', 1)[1].rstrip('.')
    subprocess.run([FF, '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '32k', '-compression_level', '2', '-metadata', 'title=' + titre, '-metadata', 'artist=Morand', '-metadata', 'album=Guide de lecture CMFC', '-metadata', f'track={int(nom[:3])}/105', '-id3v2_version', '3', mp3 + '.tmp.mp3'], input=b''.join(pcm), check=True)
    os.replace(mp3 + '.tmp.mp3', mp3); json.dump({'duree': round(pos / 2 / HZ, 1), 'debuts': debuts, 'octets': os.path.getsize(mp3), 'empreinte': e}, open(js, 'w')); return nom, round(pos / 2 / HZ / 60, 1)
def essai(f):
    try: r = sujet(f); print(*r, flush=True); return 1
    except BaseException as e: print('ÉCHEC', os.path.basename(f), str(e)[:300], flush=True); return 0
if __name__ == '__main__':
    L = sorted(glob.glob(ICI + '/textes/*.txt')); L = [f for f in L if not sys.argv[1:] or os.path.basename(f)[:3] in sys.argv[1:]]
    with ThreadPoolExecutor(6) as p: n = sum(p.map(essai, L))
    J = {os.path.basename(f)[:3]: json.load(open(f)) for f in sorted(glob.glob(D + '/[0-9]*.json'))}
    json.dump(J, open(D + '/audio.json', 'w'), indent=0)
    print(f"FINI {n}/{len(L)} sujets ; {sum(x['duree'] for x in J.values()) / 3600:.1f} h ; {sum(x['octets'] for x in J.values()) / 1e6:.0f} Mo ; {open(COMPTE).read()} caractères", flush=True)
