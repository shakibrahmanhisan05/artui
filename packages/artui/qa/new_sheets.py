# Contact sheets (16 demos each) for a list of component names. usage: python3 qa/new_sheets.py names.json out_dir [frame-width]
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
BASE = 'http://127.0.0.1:8765/gal/index.html'
names = json.load(open(sys.argv[1])); out = sys.argv[2]; W = sys.argv[3] if len(sys.argv) > 3 else 'full'
async def shoot():
    os.makedirs('/tmp/newshots', exist_ok=True); got = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        await pg.goto(BASE); await pg.wait_for_timeout(700)
        if os.environ.get('THEME'):
            await pg.evaluate(f"localStorage.setItem('artui-gallery:theme-v2', {json.dumps(os.environ['THEME'])})"); await pg.reload(); await pg.wait_for_timeout(700)
        for n in names:
            await pg.evaluate(f"location.hash = {json.dumps('/c/' + n)}"); await pg.wait_for_timeout(300)
            if W != 'full':
                btn = pg.get_by_role('radio', name=W, exact=True)
                if await btn.count(): await btn.first.click(); await pg.wait_for_timeout(350)
            loc = pg.locator('.g-frame').first
            if await loc.count() == 0: continue
            f = f'/tmp/newshots/{n}-{W}.png'; await loc.screenshot(path=f); got.append((n, f))
        await b.close()
    return got
def sheets(got):
    font = ImageFont.load_default(size=14); os.makedirs(out, exist_ok=True)
    tw, cols, per = 330, 4, 16
    for s in range(0, len(got), per):
        chunk = got[s:s + per]; ims = []
        for n, f in chunk:
            im = Image.open(f); h = int(im.height * tw / im.width); cap = 440
            ims.append((n, im.resize((tw, min(h, cap)), box=(0, 0, im.width, min(im.height, int(cap * im.width / tw))))))
        rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
        H = sum(max(im.height for _, im in r) + 26 for r in rows) + 10
        S = Image.new('RGB', (cols * (tw + 10) + 10, H), (225, 225, 225)); d = ImageDraw.Draw(S); y = 6
        for r in rows:
            for k, (n, im) in enumerate(r):
                x = 10 + k * (tw + 10); d.text((x, y), n, fill=(0, 0, 0), font=font); S.paste(im, (x, y + 18))
            y += max(im.height for _, im in r) + 26
        S.save(f'{out}/sheet-{s // per + 1:02d}.png')
    print(len(got), 'shots')
sheets(asyncio.run(shoot()))
