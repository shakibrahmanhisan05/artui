# Full-page screenshots of every showcase at several widths, plus one contact sheet per width.
# Build first: node scripts/preview.mjs qa/dev/showcase.tsx /tmp/sc
import asyncio, sys, os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
IDS = ['saas', 'store', 'editorial', 'university', 'health', 'portfolio', 'ai', 'mobile']
async def main(widths, out):
    os.makedirs('/tmp/scshots', exist_ok=True); res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in widths:
            pg = await b.new_page(viewport={'width': w, 'height': 900}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            files = []
            for i in IDS:
                await pg.goto(f'http://127.0.0.1:8765/sc/index.html?id={i}'); await pg.wait_for_timeout(900)
                over = await pg.evaluate('document.documentElement.scrollWidth - document.documentElement.clientWidth')
                f = f'/tmp/scshots/{i}-{w}.png'
                await pg.screenshot(path=f, full_page=True, clip={'x': 0, 'y': 0, 'width': w, 'height': min(3200, await pg.evaluate('document.documentElement.scrollHeight'))})
                files.append((f'{i} · {w}px' + (f' · overflow {over}px' if over > 1 else ''), f))
            res[w] = (files, errs); await pg.close()
        await b.close()
    font = ImageFont.load_default(size=16)
    for w, (files, errs) in res.items():
        tw = 400 if w >= 768 else 260
        ims = [(l, Image.open(f)) for l, f in files]
        ims = [(l, im.resize((tw, int(im.height * tw / im.width)))) for l, im in ims]
        cols = 4 if w >= 768 else 8
        rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
        H = sum(max(im.height for _, im in r) + 34 for r in rows) + 12
        S = Image.new('RGB', (cols * (tw + 12) + 12, H), (232, 232, 232)); d = ImageDraw.Draw(S); y = 12
        for r in rows:
            for k, (l, im) in enumerate(r):
                x = 12 + k * (tw + 12); d.text((x, y), l, fill=(20, 20, 20), font=font); S.paste(im, (x, y + 24))
            y += max(im.height for _, im in r) + 34
        S.save(f'{out}/showcases-{w}.png')
        print(w, 'errors:', errs[:3], [l for l, _ in files if 'overflow' in l])
asyncio.run(main([int(x) for x in sys.argv[1].split(',')], sys.argv[2]))
