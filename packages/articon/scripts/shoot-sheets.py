import json, asyncio
from playwright.async_api import async_playwright
async def main():
    pages = json.load(open('/home/claude/handcraft-icons/qa/contact-sheets/pages.json'))
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-sync','--no-first-run','--disable-component-update'])
        pg = await b.new_page(viewport={'width': 1200, 'height': 600}, device_scale_factor=1)
        for f in pages:
            await pg.goto('file://' + f)
            await pg.screenshot(path=f.replace('.html', '.png'), full_page=True)
        await b.close()
asyncio.run(main())
