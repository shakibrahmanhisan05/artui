# One contact sheet per catalogue section: the live demo frame of every component in that section, labelled.
# usage: python3 qa/category_sheets.py out_dir [theme-json|-]   (env: ROUTES=, SHOTS_ONLY=1, SHEETS_ONLY=1)
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
BASE = 'http://127.0.0.1:8765/gal/index.html'
items = json.load(open('registry/manifest.json'))['items']
routes = [r for r in (os.environ['ROUTES'].split(',') if os.environ.get('ROUTES') else json.load(open('qa/routes.json'))) if r.startswith('/c/')]
cat_of = {i['name']: i['category'] for i in items}
async def shoot(theme):
    os.makedirs('/tmp/catshots', exist_ok=True); got = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        await pg.goto(BASE); await pg.wait_for_timeout(700)
        if theme:
            await pg.evaluate("m => { const t = JSON.parse(localStorage.getItem('artui-gallery:theme-v2')||'{}'); localStorage.setItem('artui-gallery:theme-v2', JSON.stringify({...t, ...m})); location.reload(); }", theme); await pg.wait_for_timeout(1200)
        for r in routes:
            name = r[3:]
            await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(350)
            loc = pg.locator('.g-frame').first
            if await loc.count() == 0: continue
            f = f'/tmp/catshots/{name}.png'
            await loc.screenshot(path=f); got.append((name, f))
        await b.close()
    return got
def sheets(got, out):
    font = ImageFont.load_default(size=15)
    by = {}
    for n, f in got: by.setdefault(cat_of.get(n, 'Other'), []).append((n, f))
    os.makedirs(out, exist_ok=True); written = []
    for cat, lst in by.items():
        tw, cols = 380, 4
        ims = []
        for n, f in lst:
            im = Image.open(f); h = int(im.height * tw / im.width)
            ims.append((n, im.resize((tw, min(h, 520)), box=(0, 0, im.width, min(im.height, int(520 * im.width / tw))))))
        rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
        H = 46 + sum(max(im.height for _, im in r) + 32 for r in rows) + 12
        S = Image.new('RGB', (cols * (tw + 12) + 12, H), (236, 236, 236)); d = ImageDraw.Draw(S)
        d.text((12, 12), f'{cat} ({len(lst)} demos)', fill=(10, 10, 10), font=ImageFont.load_default(size=20)); y = 46
        for r in rows:
            for k, (n, im) in enumerate(r):
                x = 12 + k * (tw + 12); d.text((x, y), n, fill=(20, 20, 20), font=font); S.paste(im, (x, y + 20))
            y += max(im.height for _, im in r) + 32
        slug = re.sub(r'[^a-z0-9]+', '-', cat.lower()).strip('-')[:48]
        S.save(f'{out}/category-{slug}.png'); written.append((cat, len(lst)))
    return written
if __name__ == '__main__':
    out = sys.argv[1]; theme = json.loads(sys.argv[2]) if len(sys.argv) > 2 and sys.argv[2] != '-' else None
    # SHOTS_ONLY=1 takes screenshots without composing (for chunked runs); SHEETS_ONLY=1 composes from /tmp/catshots.
    if os.environ.get('SHEETS_ONLY'):
        got = [(r[3:], f'/tmp/catshots/{r[3:]}.png') for r in json.load(open('qa/routes.json')) if r.startswith('/c/') and os.path.exists(f'/tmp/catshots/{r[3:]}.png')]
    else:
        got = asyncio.run(shoot(theme))
    if os.environ.get('SHOTS_ONLY'): print(len(got), 'shots'); sys.exit(0)
    for c, n in sheets(got, out): print(n, c)
