# Pour les PDF du guide : polices du site figées à quelques graisses (une police variable s'intègre mal à un PDF et l'alourdit),
# puis fichiers PDF resserrés. Demande : pip install fonttools brotli pikepdf.
#   python3 polices-pdf.py polices <racine du site> <dossier>     écrit <Famille>-<graisse>.woff2
#   python3 polices-pdf.py resserrer <fichier.pdf>...
import sys, os
if sys.argv[1] == "polices":
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    for nom, graisses in (("newsreader", (400, 500, 700)), ("inter", (400, 500, 600, 700))):
        for g in graisses:
            f = instantiateVariableFont(TTFont(os.path.join(sys.argv[2], "morand", nom + ".woff2")), {"wght": g})
            f.flavor = "woff2"; f.save(os.path.join(sys.argv[3], f"{nom}-{g}.woff2"))
else:
    import pikepdf
    for p in sys.argv[2:]:
        with pikepdf.open(p, allow_overwriting_input=True) as d:
            d.save(p, object_stream_mode=pikepdf.ObjectStreamMode.generate, compress_streams=True, recompress_flate=True)
