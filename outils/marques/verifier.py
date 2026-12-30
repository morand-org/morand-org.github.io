#!/usr/bin/env python3
"""Vérifie chaque nom commercial dans la Base de données sur les produits pharmaceutiques de Santé Canada et produit assets/marques.js.
   python3 outils/marques/verifier.py          vérifie les noms absents de preuves.json, puis écrit assets/marques.js
   Un nom refusé arrête la production : le corriger dans marques.txt."""
import json, re, subprocess, sys, unicodedata, urllib.parse, pathlib
from concurrent.futures import ThreadPoolExecutor
D = pathlib.Path(__file__).parent; R = D.parent.parent; A = 'https://health-products.canada.ca/api/drug/'
def api(q):
    for _ in range(4):
        r = subprocess.run(['curl', '-s', '-m', '40', A + q + '&lang=en&type=json'], capture_output=True, text=True).stdout
        try: x = json.loads(r); return x if isinstance(x, list) else [x]
        except Exception: pass
    return []
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if ord(c) < 128 or c == 'β').lower()
L = [[y.strip() for y in x.split('|')] for x in (D / 'marques.txt').read_text(encoding='utf-8').splitlines() if x.strip() and not x.startswith('#')]
P = json.loads((D / 'preuves.json').read_text()) if (D / 'preuves.json').exists() else {}
def verifier(x):
    g, m, ing = x; cle = m + '|' + ing
    if cle in P: return cle, P[cle]
    pr = [p for p in api('drugproduct/?brandname=' + urllib.parse.quote(m)) if p.get('class_name') == 'Human' and re.match(re.escape(m.upper()) + r'\b', p['brand_name'].upper())]
    tr = None
    for p in sorted(pr, key=lambda p: p['last_update_date'], reverse=True)[:25]:
        ai = ' ; '.join(i['ingredient_name'].upper() for i in api('activeingredient/?id=%d' % p['drug_code']))
        if all(w in ai for w in ing.split('+')) and ('+' in ing or int(p['number_of_ais'] or 1) == 1):
            st = api('status/?id=%d' % p['drug_code']); s = st[0].get('status', '') if st else ''
            r = {'din': p['drug_identification_number'], 'produit': p['brand_name'], 'statut': s}
            if s == 'Marketed': return cle, r
            tr = tr or r
    return cle, tr
with ThreadPoolExecutor(8) as ex: res = list(ex.map(verifier, L))
non = [c for c, r in res if not r]; P = {c: r for c, r in sorted(res) if r}
(D / 'preuves.json').write_text(json.dumps(P, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(len(P), 'noms vérifiés;', sum(r['statut'] != 'Marketed' for r in P.values()), 'ne sont plus commercialisés :', ', '.join(c.split('|')[0] for c, r in P.items() if r['statut'] != 'Marketed'))
if non: sys.exit('Non trouvés : ' + ' ; '.join(non))

T = {}
for g, m, _ in L: T.setdefault(norm(g), []).append(m)
T = {g: ' ou '.join(m) for g, m in sorted(T.items(), key=lambda x: (-len(x[0]), x[0]))}
(R / 'assets/marques.js').write_text("""/* Produit par outils/marques/verifier.py à partir de outils/marques/marques.txt : ne pas modifier à la main.
   MARQUES.nommer(texte) ajoute le nom commercial entre parenthèses après chaque nom générique (une fois par texte). Noms vérifiés dans la base de Santé Canada. */
(function (g) {
  "use strict";
  const T = %s;
  const net = t => [...t].map(c => { const x = c.normalize("NFD")[0].toLowerCase(); return x.length === c.length ? x : c; }).join(""), ech = t => t.replace(/[.*+?^${}()|[\\]\\\\/]/g, "\\\\$&");
  const R = new RegExp("(^|[^a-z0-9/-])(" + Object.keys(T).map(ech).join("|") + ")(?![a-z0-9]|[/-][a-z])", "g");
  function nommer(t) {
    if (typeof t !== "string" || t.length < 6) return t;
    const n = net(t), vus = new Set(); let s = "", i = 0;
    for (const m of n.matchAll(R)) { const cle = m[2], q = T[cle], d = m.index + m[1].length, f = d + cle.length; if (d < i || vus.has(q) || t.slice(d - 2, d) === "± ") continue; vus.add(q);
      if (new RegExp("[(]" + ech(net(q.split(" ou ")[0])) + "(?![a-z])").test(n) || /^(?: ± [a-zà-ÿ]+| sodique| potassique| topique| transdermique)? \\([A-ZÀ-Ý][a-zà-ÿ]/.test(t.slice(f))) continue; const v = cle.search(/ \\d+,\\d|,(?!\\d)/), p = v > 0 ? d + v : f; s += t.slice(i, p) + " (" + q + ")"; i = p; }
    return s + t.slice(i);
  }
  /* Outils plus anciens : {dci, marque} devient « Sertraline (Zoloft) ». */
  function molecules(l) {
    (l || []).forEach(m => { const q = /^[A-ZÀ-Ý]/.test(m.marque || "") ? m.marque.replace(/®/g, "").replace(/ ?\\([^)]*\\)|, génériques?/g, "").trim().replace(/, /g, " ou ") : "", d = m.dci;
      m.dci = q && !d.includes(" ou ") ? d.replace(" (valproate)", "").replace(/[()]/g, "") + " (" + q + ")" : nommer(d); if (m.dci !== d) m.marque = ""; });
    return l;
  }
  /* Outils plus anciens : libellés des cases, précisions, renvois et résultats, à mesure qu'ils apparaissent. */
  function page(e) { const w = document.createTreeWalker(e, 4); let n; while ((n = w.nextNode())) { if (n.parentNode && /^(SCRIPT|STYLE|OPTION|TEXTAREA)$/.test(n.parentNode.nodeName)) continue; const v = nommer(n.data); if (v !== n.data) n.data = v; } }
  if (typeof document !== "undefined" && document.querySelector("label.crit")) { const z = document.querySelector("main") || document.body; page(z);
    new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => { if (n.isConnected) page(n.nodeType === 3 ? n.parentNode : n); }))).observe(z, { childList: true, subtree: true }); }
  const M = { T, nommer, molecules }; if (typeof module !== "undefined") module.exports = M; else g.MARQUES = M;
})(typeof self !== "undefined" ? self : this);
""" .replace('\\\\', '\\') % json.dumps(T, ensure_ascii=False), encoding='utf-8')
print(len(T), 'génériques dans assets/marques.js')
