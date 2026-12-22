#!/usr/bin/env python3
"""Liens externes du site : lesquels ne mènent plus nulle part ?

    python3 -I outils/liens-morts.py            (environ 2 minutes, ne modifie rien)

Lit tous les liens http(s) des pages et des données publiées (pas outils/ ni tests/) et les ouvre, trois à la fois par site.
Sortie : les liens morts (404, 410, ou site introuvable deux fois de suite), avec les fichiers où ils sont ; puis les sites sans
réponse, avec la raison (certificat expiré, délai dépassé…), à ouvrir à la main ; puis les refus (403, 429…), seulement comptés
par site : beaucoup de sites refusent les lectures automatiques, un refus n'est pas un lien mort.
Les adresses doi.org et PubMed ne sont pas ouvertes (sites qui limitent les lectures automatiques), ni les adresses techniques
(comptes et base Firebase, fonds de carte), qui ne sont pas des pages."""
import collections, concurrent.futures as cf, html, os, re, subprocess, threading, time
from urllib.parse import urlparse

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SANS = {"doi.org", "dx.doi.org", "pubmed.ncbi.nlm.nih.gov", "www.w3.org", "schema.org"}
TECHNIQUES = (".googleapis.com", ".firebasedatabase.app", ".firebaseio.com", ".cartocdn.com")
# « Site introuvable » : message de curl en direct, ou refus du tunnel quand la sortie passe par un proxy (sessions infonuagiques).
INTROUVABLE = ("resolve host", "tunnel failed, response 502")
AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"

fichiers = [f for f in subprocess.check_output(["git", "-C", RACINE, "ls-files"], text=True).split("\n")
            if f.endswith((".html", ".json", ".js", ".mjs")) and not f.startswith(("outils/", "tests/"))]
liens = collections.defaultdict(set)
for f in fichiers:
    s = open(os.path.join(RACINE, f), encoding="utf-8").read()
    if f.endswith(".html"):
        s = html.unescape(s)
    for u in re.findall(r"https?://[^\s\"'<>`\\]+", s):
        u = u.split("#")[0]
        u = u.rstrip(".,;:)»") if u.count("(") < u.count(")") else u.rstrip(".,;:»")
        site = urlparse(u).netloc
        if "${" in u or "." not in site or site in SANS or site.endswith(("morand.org",) + TECHNIQUES):
            continue
        liens[u].add(f)

un_site = collections.defaultdict(lambda: threading.Semaphore(3))


def ouvrir(u):
    code, erreur = "000", ""
    with un_site[urlparse(u).netloc]:
        for _ in range(2):
            r = subprocess.run(["curl", "-sSL", "-o", os.devnull, "-m", "20", "--compressed", "-A", AGENT, "-H", "Accept: text/html,application/pdf,*/*",
                                "-H", "Accept-Language: fr-CA,fr", "-r", "0-4000", "-w", "%{http_code}", u], capture_output=True, text=True)
            code, erreur = r.stdout.strip() or "000", (r.stderr.strip().split("\n")[0])[:140]
            if not any(m in erreur for m in INTROUVABLE):   # seul « site introuvable » est revérifié : les autres échecs ne comptent pas comme des liens morts
                break
            time.sleep(3)
    return u, code, erreur


with cf.ThreadPoolExecutor(24) as ex:
    resultats = list(ex.map(ouvrir, sorted(liens)))
morts = [r for r in resultats if r[1] in ("404", "410") or (r[1] == "000" and any(m in r[2] for m in INTROUVABLE))]
muets = collections.defaultdict(list)
for r in resultats:
    if r[1] == "000" and r not in morts:
        muets[urlparse(r[0]).netloc].append(r)
refus = collections.Counter((urlparse(u).netloc, c) for u, c, _ in resultats if c[0] not in "023" and c not in ("404", "410"))
print(f"{len(liens)} liens, {len(morts)} morts.")
for u, c, e in morts:
    print(f"\n{'introuvable' if c == '000' else c}  {u}\n     " + ", ".join(sorted(liens[u])[:6]))
print("\nSans réponse (à ouvrir à la main) :")
for site, rs in sorted(muets.items()):
    print(f"  {site} × {len(rs)} : {rs[0][2]}\n     {rs[0][0]}  ({sorted(liens[rs[0][0]])[0]})")
print("\nRefus des lectures automatiques (normal, sauf si le site a changé) :")
for (site, c), n in refus.most_common():
    print(f"  {site} : {c} × {n}")
