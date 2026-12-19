# Screenshot a local HTML page with headless Chrome. Usage: shot.py page.html out.png [width] [anim_ms] [selector-to-play]
import sys, asyncio
from playwright.async_api import async_playwright
async def main():
    page_path, out = sys.argv[1], sys.argv[2]
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 1100
    anim = sys.argv[4] if len(sys.argv) > 4 else ''
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--disable-background-networking','--disable-sync','--no-first-run','--disable-component-update'])
        pg = await b.new_page(viewport={'width': width, 'height': 600}, device_scale_factor=1)
        await pg.goto('file://' + page_path)
        await pg.wait_for_timeout(200)
        if anim:
            await pg.evaluate("""(ms)=>{ const defs=window.defs||[]; document.querySelectorAll('svg[data-ac]').forEach(s=>{const d=defs.find(x=>x.name===s.dataset.ac); if(d) Articon.playMotion(s,d);}); document.getAnimations().forEach(a=>{a.pause(); a.currentTime=ms;}); }""", int(anim))
            await pg.wait_for_timeout(100)
        await pg.screenshot(path=out, full_page=True)
        await b.close()
asyncio.run(main())
