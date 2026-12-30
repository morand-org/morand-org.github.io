#!/usr/bin/env python3
"""Vérifie les noms commerciaux de liste.txt dans la base de Santé Canada (preuves partagées avec outils/marques) et produit visite/medicaments.js.
   python3 outils/medicaments/verifier.py   Un nom refusé est nommé et exclu de la page : le corriger dans liste.txt."""
import json, re, subprocess, sys, unicodedata, urllib.parse, pathlib
from concurrent.futures import ThreadPoolExecutor
D = pathlib.Path(__file__).parent; R = D.parent.parent; A = 'https://health-products.canada.ca/api/drug/'
def api(q):
    for _ in range(3):
        r = subprocess.run(['curl', '-s', '-m', '25', A + q + '&lang=en&type=json'], capture_output=True, text=True).stdout
        try: x = json.loads(r); return x if isinstance(x, list) else [x]
        except Exception: pass
    return None
P = json.loads((R / 'outils/marques/preuves.json').read_text()); F = D / 'preuves.json'; P2 = json.loads(F.read_text()) if F.exists() else {}
L = [[y.strip() for y in x.split('|')] for x in (D / 'liste.txt').read_text(encoding='utf-8').splitlines() if x.strip() and not x.startswith('#')]
paires = sorted({(m.strip(), ing) for _, _, ms, ing in L if ms != '-' for m in ms.split(',')})
def verifier(x):
    m, ing = x; cle = m + '|' + ing
    if cle in P: return cle, P[cle]
    if cle in P2: return cle, P2[cle]
    pr = api('drugproduct/?brandname=' + urllib.parse.quote(m))
    if pr is None: return cle, 'réseau'
    pr = [p for p in pr if p.get('class_name') == 'Human' and re.match(re.escape(m.upper()) + r'\b', p['brand_name'].upper())]
    for p in sorted(pr, key=lambda p: p['last_update_date'], reverse=True)[:12]:
        ai = api('activeingredient/?id=%d' % p['drug_code'])
        if ai is None: return cle, 'réseau'
        t = ' ; '.join(i['ingredient_name'].upper() for i in ai)
        if all(w in t for w in ing.split('+')): return cle, {'din': p['drug_identification_number'], 'produit': p['brand_name']}
    return cle, None
with ThreadPoolExecutor(6) as ex: res = dict(ex.map(verifier, paires))
P2.update({k: v for k, v in res.items() if isinstance(v, dict) and k not in P}); F.write_text(json.dumps(dict(sorted(P2.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
non = [k for k, v in res.items() if not isinstance(v, dict)]
print(len(res) - len(non), 'noms vérifiés sur', len(res)); 
if non: print('À revoir :', ' ; '.join(k + (' (réseau)' if res[k] else '') for k in non))
O = []
for c, g, ms, ing in L:
    n, *a = [x.strip() for x in g.split(';')]; O.append([c, n, [m.strip() for m in ms.split(',') if ms != '-' and isinstance(res.get(m.strip() + '|' + ing), dict)], a])
js = (D / 'modele.js').read_text(encoding='utf-8').replace('/*LISTE*/[]', json.dumps(O, ensure_ascii=False, separators=(',', ':')))
(R / 'visite/medicaments.js').write_text(js, encoding='utf-8'); print(len(O), 'médicaments')
if any(res[k] is None for k in non): sys.exit(1)
