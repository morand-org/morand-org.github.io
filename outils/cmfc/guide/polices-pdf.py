# Pour les PDF du guide : polices du site figées à quelques graisses (une police variable s'intègre mal à un PDF et l'alourdit),
# puis fichiers PDF resserrés. Demande : pip install fonttools brotli pikepdf.
#   python3 polices-pdf.py polices <racine du site> <dossier>     écrit <Famille>-<graisse>.woff2
#   python3 polices-pdf.py resserrer <fichier.pdf>...
#   python3 polices-pdf.py pages <fichier.pdf>                   écrit en JSON la page de chaque « sujet-NNN »
import sys, os
if sys.argv[1] == "polices":
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    for nom, graisses in (("newsreader", (400, 500, 700)), ("inter", (400, 500, 600, 700))):
        for g in graisses:
            f = instantiateVariableFont(TTFont(os.path.join(sys.argv[2], "morand", nom + ".woff2")), {"wght": g})
            f.flavor = "woff2"; f.save(os.path.join(sys.argv[3], f"{nom}-{g}.woff2"))
elif sys.argv[1] == "pages":
    import json, pikepdf
    with pikepdf.open(sys.argv[2]) as d:
        rang = {p.obj.objgen: i for i, p in enumerate(d.pages, 1)}
        noms = {str(k).lstrip("/"): v for k, v in d.Root.Dests.items()} if "/Dests" in d.Root else {str(k): v for k, v in pikepdf.NameTree(d.Root.Names.Dests).items()}
        cible = lambda v: v.D if isinstance(v, pikepdf.Dictionary) else v
        print(json.dumps({k: rang[cible(v)[0].objgen] for k, v in sorted(noms.items()) if k.startswith("sujet-")}))
else:
    import pikepdf
    for p in sys.argv[2:]:
        with pikepdf.open(p, allow_overwriting_input=True) as d:
            d.save(p, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True, recompress_flate=True)
