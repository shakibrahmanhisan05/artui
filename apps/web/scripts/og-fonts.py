# Static TTFs for the share pictures (scripts/og.mjs). resvg reads only TTF/OTF and draws a variable font at its default
# instance, while @fontsource-variable ships WOFF2: this cuts the weights the cards use out of the site's own Mona Sans
# (OFL-1.1, notice in og-fonts/OFL.txt). Run again only when the font package changes:
#   python scripts/og-fonts.py           (from apps/web; needs fontTools with brotli)
import pathlib, shutil
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

WEB = pathlib.Path(__file__).resolve().parent.parent
SRC = WEB / 'node_modules/@fontsource-variable/mona-sans'
OUT = WEB / 'scripts/og-fonts'
OUT.mkdir(exist_ok=True)
for weight in (800, 500):
    font = TTFont(SRC / 'files/mona-sans-latin-wght-normal.woff2')
    font = instancer.instantiateVariableFont(font, {'wght': weight})
    font.flavor = None
    family = f'OG Mona Sans {weight}'
    for rec in font['name'].names:
        if rec.nameID in (1, 4, 16):
            rec.string = family
        elif rec.nameID == 6:
            rec.string = family.replace(' ', '')
        elif rec.nameID in (2, 17):
            rec.string = 'Regular'
    font.save(OUT / f'og-mona-sans-{weight}.ttf')
shutil.copyfile(SRC / 'LICENSE', OUT / 'OFL.txt')
print('ok', sorted(p.name for p in OUT.iterdir()))
