import sys, asyncio
from playwright.async_api import async_playwright
async def main(url, out, width=1280, height=900, full=True):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': int(width), 'height': int(height)})
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(url); await pg.wait_for_timeout(900)
        await pg.screenshot(path=out, full_page=full == True or full == 'True')
        for e in errs[:10]: print('ERR', e)
        await b.close()
a = sys.argv[1:]
asyncio.run(main(a[0], a[1], *(a[2:])))
