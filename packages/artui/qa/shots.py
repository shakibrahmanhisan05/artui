# Screenshots of gallery routes → individual PNGs + an optional contact sheet.
import asyncio, json, sys, os
from playwright.async_api import async_playwright
from PIL import Image
async def main(routes, outdir, width, height, full, base, setup):
    os.makedirs(outdir, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': width, 'height': height})
        await pg.goto(base); await pg.wait_for_timeout(700)
        if setup: await pg.evaluate(setup); await pg.wait_for_timeout(400)
        files = []
        for i, r in enumerate(routes):
            await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(900)
            f = f"{outdir}/{i:02d}-{r.strip('/').replace('/', '_') or 'home'}.png"
            if full:
                # screenshot the main scroll area fully by expanding the shell height
                await pg.evaluate("document.querySelector('.g-root')?.style.setProperty('--x','1')")
            await pg.screenshot(path=f, full_page=full)
            files.append(f)
        await b.close()
    return files
def sheet(files, out, cols=2, w=640):
    ims = [Image.open(f) for f in files]
    ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
    rows = [ims[i:i+cols] for i in range(0, len(ims), cols)]
    H = sum(max(i.height for i in r) for r in rows)
    S = Image.new('RGB', (w * cols, H), 'white'); y = 0
    for r in rows:
        for k, im in enumerate(r): S.paste(im, (k * w, y))
        y += max(i.height for i in r)
    S.save(out)
if __name__ == '__main__':
    a = json.loads(sys.argv[1])
    files = asyncio.run(main(a['routes'], a.get('out', '/tmp/shots'), a.get('w', 1280), a.get('h', 900), a.get('full', False), a.get('base', 'http://127.0.0.1:8765/gal/index.html'), a.get('setup')))
    if a.get('sheet'): sheet(files, a['sheet'], a.get('cols', 2), a.get('sw', 640))
    print('\n'.join(files))
