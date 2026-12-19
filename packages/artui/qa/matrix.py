# Contact sheet: one specimen rendered under every style pack × mode (and extra palettes), labelled.
import asyncio, sys, json
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
PACKS = ['clean-minimal','editorial','swiss-modernist','soft-friendly','premium-luxury','neo-brutalist','glass-layered','dark-cinematic','retro-digital','organic-botanical','technical-industrial','playful-colorful','academic-institutional','clinical-trustworthy','commerce-conversion']
BASE = 'http://127.0.0.1:8765/spec/index.html'
async def shoot(jobs, w, h):
    out = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': w, 'height': h})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        for label, qs, f in jobs:
            await pg.goto(BASE + '?' + qs); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f); out.append((label, f))
        await b.close()
    return out, errs
def sheet(items, path, cols, tw):
    font = ImageFont.load_default(size=15)
    ims = [(l, Image.open(f)) for l, f in items]
    th = int(ims[0][1].height * tw / ims[0][1].width)
    rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * tw + (cols + 1) * 12, rows * (th + 30) + 12), (236, 236, 236))
    d = ImageDraw.Draw(S)
    for i, (l, im) in enumerate(ims):
        x = 12 + (i % cols) * (tw + 12); y = 12 + (i // cols) * (th + 30)
        d.text((x, y), l, fill=(20, 20, 20), font=font)
        S.paste(im.resize((tw, th)), (x, y + 20))
    S.save(path)
if __name__ == '__main__':
    kind = sys.argv[1]; out = sys.argv[2]
    import os; os.makedirs('/tmp/matrix', exist_ok=True)
    if kind == 'packs':
        jobs = [(f'{p} · {m}', f'style={p}&mode={m}', f'/tmp/matrix/{p}-{m}.png') for p in PACKS for m in ('light', 'dark')]
        items, errs = asyncio.run(shoot(jobs, 900, 620)); sheet(items, out, 6, 420)
    else:
        # curated palettes: argv[3] = JSON list of slugs; each is shot in its native mode (and the other with 'both')
        pals = json.loads(sys.argv[3]); both = len(sys.argv) > 4 and sys.argv[4] == 'both'
        modes = ('', ) if not both else ('light', 'dark')
        jobs = [(f'{s}{" · " + m if m else ""}', f'palette={s}&style=clean-minimal' + (f'&mode={m}' if m else ''), f'/tmp/matrix/pal-{s}-{m or "native"}.png') for s in pals for m in modes]
        items, errs = asyncio.run(shoot(jobs, 900, 620)); sheet(items, out, 4, 420)
    print('errors:', errs[:3])
