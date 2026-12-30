# -*- coding: utf-8 -*-
"""Photos du guide des éruptions : télécharge celles qui manquent dans rash/photos/ et écrit rash/photos.js (légende, crédit, licence, page d'origine).
   python3 -I outils/rash/photos.py
   Deux provenances seulement. « cdc » : Public Health Image Library du CDC, domaine public, crédit obligatoire. « dn » : DermNet, photos FILIGRANÉES de la
   page du sujet, CC BY-NC-ND 4.0 (https://dermnetnz.org/image-licence) : ne jamais recadrer, recompresser ni retirer le filigrane, crédit et lien obligatoires,
   site gratuit et sans publicité. Éviter les visages d'enfants reconnaissables quand une autre photo existe."""
import json, os, re, sys, time, urllib.request
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(R, "rash/photos")
UA = {"User-Agent": "curl/8"}
P = {
 "anaph": [("dn", "anaphylaxis", 1, "Urticaire aiguë étendue pendant une anaphylaxie"), ("dn", "angioedema", 0, "Angio-œdème de la lèvre")],
 "sjs": [("dn", "stevens-johnson-syndrome-toxic-epidermal-necrolysis", 0, "Décollement en lambeaux, nécrolyse épidermique toxique"), ("dn", "stevens-johnson-syndrome-toxic-epidermal-necrolysis", 4, "Érosions des lèvres et de la bouche, Stevens-Johnson"), ("cdc", 14640, "Conjonctivite d'un syndrome de Stevens-Johnson", "Council on Dental Therapeutics, Robert E. Sumpter")],
 "dress": [("dn", "drug-hypersensitivity-syndrome", 0, "Éruption étendue d'un syndrome d'hypersensibilité médicamenteuse"), ("dn", "drug-hypersensitivity-syndrome", 1, "Même tableau, membres inférieurs")],
 "meningo": [("dn", "meningococcal-disease", 0, "Pétéchies d'une infection à méningocoque"), ("dn", "meningococcal-disease", 3, "Pétéchies et purpura")],
 "fasciite": [("dn", "necrotising-fasciitis", 0, "Nécrose et bulles hémorragiques, stade avancé")],
 "erythro": [("dn", "erythroderma", 0, "Rougeur et desquamation étendues"), ("dn", "erythroderma", 1, "Érythrodermie, peau foncée")],
 "ekc": [("dn", "eczema-herpeticum", 1, "Vésicules et érosions monomorphes sur un eczéma"), ("dn", "eczema-herpeticum", 0, "Eczéma herpétique autour de la bouche")],
 "ssss": [("dn", "staphylococcal-scalded-skin-syndrome", 2, "Érythème et plissement de l'épiderme nécrosé")],
 "exmed": [("dn", "morbilliform-drug-reaction", 0, "Exanthème morbilliforme du tronc"), ("dn", "morbilliform-drug-reaction", 1, "Maculopapules confluentes, vue rapprochée")],
 "epf": [("dn", "fixed-drug-eruption", 0, "Érythème pigmenté fixe"), ("dn", "fixed-drug-eruption", 3, "Plaque ronde bien délimitée")],
 "em": [("dn", "erythema-multiforme", 1, "Lésions en cible"), ("dn", "erythema-multiforme", 3, "Atteinte des mains")],
 "urt": [("dn", "urticaria-an-overview", 0, "Plaques d'urticaire"), ("dn", "urticaria-an-overview", 2, "Papule œdémateuse, peau foncée")],
 "urtc": [("dn", "chronic-spontaneous-urticaria", 1, "Urticaire chronique spontanée")],
 "da": [("dn", "atopic-dermatitis", 1, "Poussée aiguë dans un pli de flexion"), ("dn", "atopic-dermatitis", 5, "Lésions excoriées et lichénifiées"), ("dn", "atopic-dermatitis", 0, "Forme sèche, faces d'extension")],
 "dca": [("dn", "nickel-allergy", 0, "Allergie au nickel d'un bouton de pantalon"), ("dn", "allergic-contact-dermatitis", 6, "Allergie à un bracelet de montre"), ("dn", "allergic-contact-dermatitis", 4, "Allergie à un pansement adhésif")],
 "rhus": [("dn", "plant-dermatitis", 4, "Vésicules en ligne après contact avec une plante du groupe rhus"), ("cdc", 4484, "Lésions linéaires et vésicules, sumac vénéneux", "")],
 "seb": [("dn", "seborrhoeic-dermatitis", 1, "Rougeur et squames des sourcils"), ("dn", "seborrhoeic-dermatitis", 5, "Atteinte paranasale pigmentée, peau foncée"), ("dn", "seborrhoeic-dermatitis", 7, "Croûtes de lait du nourrisson")],
 "num": [("dn", "discoid-eczema", 3, "Plaques rondes suintantes"), ("cdc", 16527, "Plaque d'eczéma nummulaire", "Susan Lindsley")],
 "mains": [("dn", "hand-dermatitis", 0, "Dermatite des paumes"), ("dn", "vesicular-hand-dermatitis", 0, "Vésicules profondes de la paume (dyshidrose)"), ("dn", "hand-dermatitis", 2, "Épaississement et squames du dos des doigts, peau foncée")],
 "stase": [("dn", "venous-eczema", 0, "Eczéma de stase de la jambe")],
 "xer": [("dn", "asteatotic-eczema", 1, "Eczéma craquelé de la jambe")],
 "pso": [("dn", "chronic-plaque-psoriasis", 0, "Plaques squameuses bien délimitées des genoux"), ("dn", "chronic-plaque-psoriasis", 3, "Petites plaques du tronc, peau foncée"), ("cdc", 4055, "Psoriasis du coude et du bras", "Susan Lindsley")],
 "gut": [("dn", "guttate-psoriasis", 1, "Psoriasis en gouttes du tronc"), ("dn", "guttate-psoriasis", 0, "Psoriasis en gouttes, peau foncée")],
 "pr": [("dn", "pityriasis-rosea", 0, "Plaque mère et lésions ovales"), ("dn", "pityriasis-rosea", 5, "Pityriasis rosé, peau foncée")],
 "lp": [("dn", "lichen-planus", 1, "Papules planes et brillantes"), ("dn", "lichen-planus", 2, "Stries de Wickham"), ("dn", "lichen-planus", 3, "Lichen plan avec phénomène de Koebner, peau foncée")],
 "corp": [("dn", "tinea-corporis", 0, "Plaque annulaire à bordure active"), ("dn", "tinea-corporis", 3, "Bordure rouge et squameuse")],
 "aine": [("dn", "tinea-cruris", 1, "Bordure surélevée et centre plus clair"), ("dn", "tinea-cruris", 2, "Plaque bien délimitée de l'aine")],
 "pied": [("dn", "tinea-pedis", 0, "Forme en mocassin"), ("dn", "tinea-pedis", 1, "Pied d'athlète squameux et vésiculeux")],
 "cap": [("dn", "tinea-capitis", 0, "Plaque d'alopécie"), ("dn", "tinea-capitis", 3, "Plaque grise et squameuse")],
 "vers": [("dn", "pityriasis-versicolor", 3, "Macules hypopigmentées"), ("dn", "pityriasis-versicolor", 4, "Macules hyperpigmentées du cou")],
 "inter": [("dn", "candidiasis-of-skin-folds", 1, "Candidose sous les seins")],
 "couche": [("dn", "napkin-dermatitis", 1, "Érythème et lésions satellites, candidose"), ("dn", "napkin-dermatitis", 0, "Dermatite irritative du siège")],
 "gale": [("dn", "scabies", 1, "Sillon de la paume"), ("dn", "scabies", 5, "Squames entre les doigts, peau foncée"), ("cdc", 15382, "Papules de l'abdomen", "Joe Miller")],
 "piq": [("dn", "papular-urticaria", 0, "Papules prurigineuses après des piqûres"), ("dn", "arthropod-bites-and-stings", 4, "Réaction bulleuse à une piqûre")],
 "imp": [("dn", "impetigo", 0, "Croûtes mielleuses du menton"), ("dn", "impetigo", 4, "Impétigo bulleux"), ("cdc", 14927, "Impétigo streptococcique de l'avant-bras", "Dr Herman Miranda, A. Chambers")],
 "cell": [("dn", "cellulitis", 0, "Cellulite d'une seule jambe"), ("cdc", 17528, "Érysipèle de la cuisse", "Dr Thomas F. Sellers, Université Emory")],
 "foll": [("dn", "folliculitis", 3, "Pustules centrées sur les follicules"), ("dn", "folliculitis", 5, "Folliculite bactérienne superficielle")],
 "lyme": [("cdc", 9875, "Érythème migrant en cible du bras", "James Gathany"), ("dn", "lyme-disease", 1, "Érythème migrant sans cible")],
 "syph": [("dn", "syphilis", 1, "Syphilis secondaire, atteinte des paumes"), ("cdc", 29510, "Syphilis secondaire qui imite un pityriasis rosé", "Susan Lindsley")],
 "scar": [("dn", "scarlet-fever", 0, "Joues rouges et pâleur autour de la bouche"), ("dn", "scarlet-fever", 5, "Desquamation des orteils après une scarlatine")],
 "zona": [("dn", "herpes-zoster", 0, "Vésicules groupées sur un dermatome"), ("dn", "herpes-zoster", 2, "Atteinte du front et de la paupière")],
 "hsv": [("dn", "herpes-simplex", 0, "Herpès labial"), ("dn", "herpes-simplex", 1, "Vésicules groupées de la joue")],
 "vari": [("dn", "chickenpox", 0, "Lésions d'âges différents"), ("dn", "chickenpox", 1, "Vésicules et croûtes")],
 "roug": [("dn", "measles", 2, "Éruption au 3e jour"), ("cdc", 24425, "Taches de Koplik", "Dr Heinz F. Eichenwald"), ("cdc", 24437, "Éruption au 8e jour, coloration brune", "Dr Heinz F. Eichenwald")],
 "rub": [("dn", "rubella", 0, "Macules rosées du tronc")],
 "ros": [("dn", "roseola", 0, "Macules rosées du tronc d'un nourrisson")],
 "b19": [("dn", "erythema-infectiosum", 2, "Éruption réticulée du bras")],
 "hfmd": [("dn", "hand-foot-and-mouth-disease", 0, "Vésicules de la main"), ("dn", "hand-foot-and-mouth-disease", 2, "Vésicule ovale du pied")],
 "gian": [("dn", "papular-acrodermatitis-of-childhood", 2, "Papules des faces d'extension")],
 "rosac": [("dn", "rosacea", 0, "Papules et pustules des joues"), ("dn", "rosacea", 1, "Érythème et télangiectasies")],
 "peri": [("dn", "periorificial-dermatitis", 0, "Papules autour de la bouche, bord des lèvres épargné"), ("dn", "periorificial-dermatitis", 2, "Papules du pli nasogénien")],
 "acne": [("dn", "acne-vulgaris", 5, "Acné légère"), ("dn", "acne-vulgaris", 6, "Acné modérée")],
 "iga": [("dn", "henoch-schoenlein-purpura", 0, "Purpura palpable de la jambe"), ("cdc", 25170, "Purpura des pieds et des chevilles", "Dr Charles N. Farmer")],
 "vasc": [("dn", "purpura", 3, "Vasculite cutanée")],
 "nou": [("dn", "erythema-nodosum", 1, "Nodules des jambes"), ("dn", "erythema-nodosum", 0, "Nodules prétibiaux")],
 "luc": [("dn", "polymorphic-light-eruption", 0, "Lucite polymorphe des zones exposées"), ("dn", "polymorphic-light-eruption", 1, "Lésions de l'avant-bras")],
 "mil": [("dn", "miliaria", 0, "Miliaire rouge")],
 "pem": [("dn", "bullous-pemphigoid", 0, "Bulles tendues sur fond rouge"), ("dn", "bullous-pemphigoid", 3, "Bulles du pied, peau foncée")],
}
pages = {}
def topic(t):
    if t not in pages:
        time.sleep(.3)
        h = urllib.request.urlopen(urllib.request.Request("https://dermnetnz.org/topics/" + t, headers=UA), timeout=30).read().decode("utf8", "replace")
        pages[t] = [m[1] for m in re.finditer(r'<img[^>]*src="(/assets/[^"]*\.(?:jpe?g|png|webp|JPE?G)[^"]*)"[^>]*>', h) if "data-copyright=" in m[0]]
    return pages[t]
def prendre(u, f):
    if os.path.exists(f): return
    b = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
    assert b[:2] == b"\xff\xd8", u
    open(f, "wb").write(b)
S, utiles = {}, set()
for k, l in P.items():
    S[k] = []
    for x in l:
        if x[0] == "dn":
            n = "dn-%s-%d.jpg" % (x[1], x[2]); f = os.path.join(D, n)
            if not os.path.exists(f): prendre("https://dermnetnz.org" + topic(x[1])[x[2]], f)
            S[k].append([n, x[3], "DermNet", "CC BY-NC-ND 4.0", "https://dermnetnz.org/topics/" + x[1]])
        else:
            n = "cdc-%d.jpg" % x[1]; f = os.path.join(D, n)
            prendre("https://wwwn.cdc.gov/phil/PHIL_Images/%d/%d_lores.jpg" % (x[1], x[1]), f)
            S[k].append([n, x[2], "CDC" + (", " + x[3] if x[3] else ""), "domaine public", "https://wwwn.cdc.gov/phil/Details.aspx?pid=%d" % x[1]])
        utiles.add(n)
for n in os.listdir(D):
    if n not in utiles: print("inutile :", n)
open(os.path.join(R, "rash/photos.js"), "w", encoding="utf-8").write("/* Produit par outils/rash/photos.py : fichier, légende, crédit, licence, page d'origine. */\n(function (r) { const P = " + json.dumps(S, ensure_ascii=False, separators=(",", ":")).replace("]],", "]],\n") + ";\nif (typeof module === \"object\" && module.exports) module.exports = P; else r.RASH_PHOTOS = P; })(this);\n")
print(len(P), "conditions,", len(utiles), "photos")
