"""Planisphère du décor des cartes de l'accueil des Capitales (capitales/planisphere.svg).

Tiré des contours de capitales/carte.json (Natural Earth, projection équirectangulaire 2000 × 1000), simplifiés
(Douglas-Peucker) et réduits à 400 × 200, avec quelques méridiens et parallèles. Lancer : python3 outils/capitales/planisphere.py
"""
import json, os, re

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.join(ICI, "../..")
ECHELLE, TOLERANCE, AIRE_MIN = 0.2, 2.2, 60   # 2000 → 400 ; tolérance et aire minimale en unités de carte.json


def anneaux(d):
    for morceau in re.split(r"[Mm]", d):
        pts = [tuple(map(float, p.split(","))) for p in re.findall(r"-?[\d.]+,-?[\d.]+", morceau)]
        if len(pts) >= 3:
            yield pts


def aire(pts):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))) / 2


def simplifier(pts, tol):
    if len(pts) < 3:
        return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    dx, dy = bx - ax, by - ay
    lg = (dx * dx + dy * dy) ** 0.5 or 1e-9
    k, dmax = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / lg
        if d > dmax:
            k, dmax = i, d
    if dmax <= tol:
        return [pts[0], pts[-1]]
    return simplifier(pts[:k + 1], tol)[:-1] + simplifier(pts[k:], tol)


def chemin(pts):
    if pts[-1] == pts[0]:
        pts = pts[:-1]
    m = len(pts) // 2   # anneau fermé : deux moitiés simplifiées séparément
    pts = simplifier(pts[:m + 1], TOLERANCE)[:-1] + simplifier(pts[m:] + [pts[0]], TOLERANCE)[:-1]
    q = []
    for x, y in pts:
        p = (round(x * ECHELLE), round(y * ECHELLE))
        if not q or q[-1] != p:
            q.append(p)
    if len(q) < 3:
        return ""
    return "M" + " ".join(f"{x} {y}" for x, y in q) + "Z"


carte = json.load(open(os.path.join(RACINE, "capitales/carte.json"), encoding="utf8"))
formes = list(carte["pays"].values()) + [carte["autres"]]
d = "".join(chemin(a) for f in formes for a in anneaux(f) if aire(a) >= AIRE_MIN)
grille = "".join(f"M0 {y}H400" for y in range(25, 200, 25)) + "".join(f"M{x} 0V200" for x in range(25, 400, 25))
svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="400" height="200">'
       f'<path d="{grille}" fill="none" stroke="#c5a059" stroke-width=".4" stroke-dasharray="1.5 2.5"/>'
       f'<path d="{d}" fill="#c5a059" fill-opacity=".28" stroke="#b08b43" stroke-width=".5" stroke-linejoin="round"/></svg>\n')
open(os.path.join(RACINE, "capitales/planisphere.svg"), "w", encoding="utf8").write(svg)
print(f"capitales/planisphere.svg : {len(svg) // 1024} Kio")
