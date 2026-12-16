"""Extrait les éléments clés de la Partie III du PDF du CMFC (2e éd., 2020), colonne par colonne.
Lignes de séparation des rangées = fins rectangles horizontaux ; colonnes : numéro | élément | habileté | phase."""
import sys, json, re, pdfplumber

HABILETES = ["Approche centrée sur le patient", "Communication", "Raisonnement clinique", "Sélectivité", "Professionnalisme", "Habiletés techniques"]
PHASES = ["Génération d’hypothèses", "Anamnèse", "Examen physique", "Investigation", "Diagnostic", "Traitement", "Suivi", "Orientation"]

def norm(s): return re.sub(r"\s+", " ", s.replace("'", "’")).strip()

VARIANTES = {"Référer en consultation": "Orientation", "Traitement/Prise en charge": "Traitement", "Traitement /Prise en charge": "Traitement",
  "Anamnèse (histoire)": "Anamnèse", "Habileté technique": "Habiletés techniques", "Le raisonnement clinique": "Raisonnement clinique",
  "Générations d’hypothèses": "Génération d’hypothèses", "S.O.": None}

def decouper(texte, vocab):
    """Reconnaît une suite de libellés connus dans un texte de colonne (libellés parfois coupés sur deux lignes).
    Rend le libellé canonique ; la forme imprimée, si elle diffère, est notée entre crochets."""
    t, out = norm(texte), []
    connus = {v: v for v in vocab}; connus.update({k: v for k, v in VARIANTES.items() if v is None or v in vocab})
    while t:
        for v in sorted(connus, key=len, reverse=True):
            if t.lower().startswith(v.lower()):
                if connus[v]: out.append(connus[v] if connus[v] == v else f"{connus[v]} [imprimé : {v}]")
                t = t[len(v):].strip(" ,;"); break
        else:
            out.append("??" + t); break
    return out

def noir(r):
    c = r.get("non_stroking_color")
    return c in (0, 0.0) or (isinstance(c, (list, tuple)) and len(c) > 0 and all(v == 0 for v in c))

def lignes(mots, tol=3):
    rang = []
    for w in sorted(mots, key=lambda w: (round(w["top"]), w["x0"])):
        if rang and abs(rang[-1]["top"] - w["top"]) <= tol: rang[-1]["mots"].append(w)
        else: rang.append({"top": w["top"], "bottom": w["bottom"], "mots": [w]})
    for r in rang:
        r["mots"].sort(key=lambda w: w["x0"]); r["texte"] = " ".join(w["text"] for w in r["mots"]); r["bottom"] = max(w["bottom"] for w in r["mots"])
    return rang

def main(chemin, sortie):
    pdf = pdfplumber.open(chemin)
    sujets, courant, dernier, colonnes, page_prec = [], None, None, None, -9
    for ip, p in enumerate(pdf.pages):
        mots = p.extract_words(use_text_flow=False, keep_blank_chars=False, extra_attrs=["size"])
        ent = [w for w in mots if w["text"] == "Habileté"]
        seps_page = sorted({round(r["top"], 1) for r in p.rects if r["x1"] - r["x0"] > 20 and r["bottom"] - r["top"] < 2 and 60 < r["top"] < 760 and noir(r)})
        if not ent:
            if courant is None or colonnes is None or ip != page_prec + 1 or len(seps_page) < 2: continue
            haut_tab = seps_page[0] - 8; x_texte, x_hab, x_phase = colonnes; titre = ""
        else:
            haut_tab = ent[0]["top"]
            x_hab = ent[0]["x0"] - 4
            x_phase = [w for w in mots if w["text"] == "Phase" and abs(w["top"] - haut_tab) < 3][0]["x0"] - 4
            entete = [w for w in mots if abs(w["top"] - haut_tab) < 3 and w["x0"] < x_hab]
            if not entete: print("page", ip + 1, "sans en-tête de colonne Élément"); continue
            x_texte = min(w["x0"] for w in entete) - 4
        colonnes = (x_texte, x_hab, x_phase); page_prec = ip
        page_imp = next((w["text"] for w in mots if w["top"] > 700 and w["text"].isdigit() and w["x0"] > 300), None)
        if ent: titre = " ".join(w["text"] for w in mots if haut_tab - 40 < w["top"] < haut_tab - 8 and w["x0"] < 300 and w.get("size", 0) > 12)
        if titre:
            courant = {"titre": titre, "pages_pdf": [], "pages_imprimees": [], "elements": [], "notes": []}; sujets.append(courant); dernier = None
        courant["pages_pdf"].append(ip + 1); courant["pages_imprimees"].append(page_imp)
        seps = [y for y in seps_page if y > haut_tab]
        bas_tab = seps[-1] if seps else 700
        corps = [w for w in mots if haut_tab + 8 < w["top"] < bas_tab]
        bornes = [haut_tab + 8] + seps
        for a, b in zip(bornes, bornes[1:]):
            rw = [w for w in corps if a <= w["top"] < b]
            notes_rang = [l for l in lignes(rw) if l["texte"].startswith("Note")]
            for l in notes_rang:
                courant["notes"].append(norm(l["texte"])); rw = [w for w in rw if abs(w["top"] - l["top"]) > 3]
            if not rw: continue
            num = [w for w in rw if w["x0"] < x_texte and re.match(r"^\d+\.?$", w["text"])]
            txt = lignes([w for w in rw if x_texte <= w["x0"] < x_hab])
            hab = lignes([w for w in rw if x_hab <= w["x0"] < x_phase])
            pha = lignes([w for w in rw if w["x0"] >= x_phase])
            if num: dernier = {"numero": int(num[0]["text"].rstrip(".")), "page_pdf": ip + 1, "page_imprimee": page_imp, "lignes": [], "hab": [], "pha": []}; courant["elements"].append(dernier)
            if dernier is None:
                print("rangée sans numéro, page", ip + 1, repr(titre), " ".join(l["texte"] for l in txt)[:90]); continue
            dernier["lignes"] += txt; dernier["hab"] += hab; dernier["pha"] += pha
        notes = [w for w in mots if bas_tab + 2 < w["top"] < 725]
        if notes: courant["notes"].append(norm(" ".join(l["texte"] for l in lignes(notes))))
    # Sous-éléments et rattachement des habiletés et phases à la ligne la plus proche
    for s in sujets:
        for e in s["elements"]:
            L = e.pop("lignes"); H = e.pop("hab"); P = e.pop("pha")
            debuts = [i for i, l in enumerate(L) if re.match(r"^[a-z]\)\s", l["texte"])]
            blocs = ([("", L[:debuts[0]])] if debuts else [("", L)])
            for k, i in enumerate(debuts):
                j = debuts[k + 1] if k + 1 < len(debuts) else len(L)
                blocs.append((L[i]["texte"][0], L[i:j]))
            e["texte"] = norm(" ".join(l["texte"] for l in blocs[0][1]))
            cibles = blocs[1:] if debuts else blocs
            def proche(l):
                m = (l["top"] + l["bottom"]) / 2
                return min(range(len(cibles)), key=lambda k: 0 if cibles[k][1][0]["top"] - 2 <= m <= cibles[k][1][-1]["bottom"] + 2 else min(abs(m - cibles[k][1][0]["top"]), abs(m - cibles[k][1][-1]["bottom"])))
            def fusionner(col, vocab):
                debuts_lib = [v.lower() for v in vocab] + [k.lower() for k in VARIANTES]
                out = []
                for l in col:
                    t = norm(l["texte"]).lower()
                    if out and not any(t.startswith(d[:min(len(d), max(4, len(t)))]) for d in debuts_lib):
                        out[-1] = dict(out[-1], texte=out[-1]["texte"] + " " + l["texte"])
                    else: out.append(dict(l))
                return out
            H = fusionner(H, HABILETES); P = fusionner(P, PHASES)
            hk = [[] for _ in cibles]; pk = [[] for _ in cibles]
            for l in H: hk[proche(l)].append(l["texte"])
            for l in P: pk[proche(l)].append(l["texte"])
            if debuts:
                e["sous_elements"] = [{"lettre": c[0], "texte": norm(re.sub(r"^[a-z]\)\s*", "", " ".join(l["texte"] for l in c[1]))), "habiletes": decouper(" ".join(hk[k]), HABILETES), "phases": decouper(" ".join(pk[k]), PHASES)} for k, c in enumerate(cibles)]
            else:
                e["habiletes"] = decouper(" ".join(hk[0]), HABILETES); e["phases"] = decouper(" ".join(pk[0]), PHASES)
    json.dump(sujets, open(sortie, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    n = sum(len(s["elements"]) for s in sujets)
    inconnus = [(s["titre"], e["numero"]) for s in sujets for e in s["elements"] for x in ([e] + e.get("sous_elements", [])) for v in x.get("habiletes", []) + x.get("phases", []) if v.startswith("??")]
    print(len(sujets), "sujets,", n, "éléments clés ; libellés non reconnus :", len(inconnus), inconnus[:12])

main(sys.argv[1], sys.argv[2])
