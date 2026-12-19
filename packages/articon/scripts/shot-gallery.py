import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    out = sys.argv[1]; w = int(sys.argv[2]); action = sys.argv[3] if len(sys.argv) > 3 else ''
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-sync','--no-first-run','--disable-component-update'])
        pg = await b.new_page(viewport={'width': w, 'height': 900}, device_scale_factor=1)
        logs = []
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: ' + str(e)))
        await pg.goto('file:///home/claude/handcraft-icons/gallery/dist/index.html')
        await pg.wait_for_timeout(1500)
        if action == 'inspect':
            await pg.click('.cell[data-n="trash"]')
            await pg.wait_for_timeout(300)
            await pg.fill('#scrub', '200')
            await pg.dispatch_event('#scrub', 'input')
            await pg.wait_for_timeout(200)
        if action == 'dark':
            await pg.click('#theme'); await pg.click('#variant button[data-v="duotone"]'); await pg.click('#accent'); await pg.wait_for_timeout(900)
        if action == 'examples':
            await pg.evaluate("document.querySelector('#examples').scrollIntoView()")
            await pg.wait_for_timeout(300)
        await pg.screenshot(path=out, full_page=(action == 'full'))
        print('\n'.join(logs) or 'no console output')
        await b.close()
asyncio.run(main())
