# Gallery chrome at several widths and modes: overview, a component page, the lab, showcases, coverage, a category page.
import asyncio, json, sys, os
from playwright.async_api import async_playwright
BASE = 'http://127.0.0.1:8765/gal/index.html'
ROUTES = ['/', '/c/SiteHeader', '/c/DataTable', '/lab', '/showcases', '/coverage', '/cat/Form%20fields%20and%20input%20controls']
async def main(out):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w, h in [(1440, 900), (720, 900), (390, 844)]:
            for mode in ['light', 'dark']:
                ctx = await b.new_context(viewport={'width': w, 'height': h}, color_scheme=mode)
                pg = await ctx.new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                await pg.goto(BASE); await pg.wait_for_timeout(500)
                await pg.evaluate("m => { localStorage.setItem('artui-gallery:theme', JSON.stringify({ mode: m })); }", mode)
                await pg.reload(); await pg.wait_for_timeout(900)
                for r in ROUTES:
                    await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(700)
                    name = r.strip('/').split('/')[-1][:20] or 'home'
                    await pg.screenshot(path=f'{out}/{w}-{mode}-{name}.png')
                if errs: print(w, mode, errs[:2])
                await ctx.close()
        await b.close()
asyncio.run(main(sys.argv[1]))
