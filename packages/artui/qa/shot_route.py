# Screenshot one gallery route at a frame width. usage: python3 qa/shot_route.py /c/Name 320|390|768|full out.png [dark]
import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    route, w, out = sys.argv[1], sys.argv[2], sys.argv[3]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1280, 'height': 900}, device_scale_factor=1)
        await pg.goto('http://127.0.0.1:8765/gal/index.html#' + route); await pg.wait_for_timeout(900)
        if w != 'full':
            btn = pg.get_by_role('radio', name=w, exact=True)
            if await btn.count(): await btn.first.click(); await pg.wait_for_timeout(500)
        el = pg.locator('.g-demo').first
        await el.screenshot(path=out)
        await b.close()
asyncio.run(main())
