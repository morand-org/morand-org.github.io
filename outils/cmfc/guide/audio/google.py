#!/usr/bin/env python3
"""Voix Google Chirp 3 HD. google.py voix | essai <texte.txt> <sortie> <voix…>
Aucune clé ici : elle est ajoutée par l'environnement. Chaque caractère est compté AVANT l'envoi
dans compteur-google.json ; l'envoi est refusé au-delà du plafond du mois (heure du Pacifique, comme Google)."""
import sys, os, json, base64, datetime, fcntl, hashlib, urllib.request, urllib.error, zoneinfo
ICI = os.path.dirname(os.path.abspath(__file__)); COMPTEUR = f'{ICI}/compteur-google.json'; API = 'https://texttospeech.googleapis.com/v1/'
PLAFOND = 60000  # test d'Allergie seulement ; à relever avec l'accord du propriétaire
def reserver(n, plafond=None):
    mois = datetime.datetime.now(zoneinfo.ZoneInfo('America/Los_Angeles')).strftime('%Y-%m')
    with open(COMPTEUR, 'a+') as f:
        fcntl.flock(f, fcntl.LOCK_EX); f.seek(0); d = json.loads(f.read() or '{}'); t = d.get(mois, 0) + n
        if t > (PLAFOND if plafond is None else plafond): raise SystemExit(f'Plafond atteint : {t} caractères demandés pour {mois}, envoi refusé')
        d[mois] = t; f.seek(0); f.truncate(); f.write(json.dumps(d, indent=1) + '\n')
def appel(chemin, corps=None):
    r = urllib.request.Request(API + chemin, None if corps is None else json.dumps(corps).encode(), {'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=120))
    except urllib.error.HTTPError as e: raise SystemExit(f'Google {e.code} : {e.read().decode()[:400]}')
def synthese(texte, voix, debit=1.0):
    if len(texte.encode()) > 4800: raise ValueError('passage trop long')
    if '-Chirp3-HD-' not in voix: raise ValueError('voix Chirp 3 HD seulement (tarif et gratuité connus)')
    reserver(len(texte))
    return base64.b64decode(appel('text:synthesize', {'input': {'text': texte}, 'voice': {'languageCode': voix[:5], 'name': voix}, 'audioConfig': {'audioEncoding': 'LINEAR16', 'sampleRateHertz': 24000, 'speakingRate': debit}})['audioContent'])
if __name__ == '__main__':
    if sys.argv[1] == 'voix':
        for v in appel('voices?languageCode=fr-CA')['voices']:
            if 'Chirp3-HD' in v['name']: print(v['name'], v['ssmlGender'])
    elif sys.argv[1] == 'essai':
        t = open(sys.argv[2], encoding='utf-8').read().strip(); os.makedirs(sys.argv[3], exist_ok=True)
        for v in sys.argv[4:]: open(f'{sys.argv[3]}/{v}.wav', 'wb').write(synthese(t, v)); print(v, len(t))
