# Opens each overlay-type demo and screenshots the viewport, at desktop and phone widths.
import asyncio, json, sys, os
from playwright.async_api import async_playwright
BASE = 'http://127.0.0.1:8765/gal/index.html'
# route, action, selector inside the demo frame
CASES = [
 ('/c/Tooltip', 'hover', 'button >> nth=1'), ('/c/Popover', 'click', 'button'), ('/c/DropdownMenu', 'click', 'button'),
 ('/c/ContextMenu', 'right', '.g-frame__root [tabindex], .g-frame__root div >> nth=0'), ('/c/Drawer', 'click', 'button'), ('/c/BottomSheet', 'click', 'button'),
 ('/c/CommandPalette', 'click', 'button'), ('/c/Lightbox', 'click', 'button'), ('/c/GuidedTour', 'click', 'button >> nth=2'),
 ('/c/NotificationCenter', 'click', 'button'), ('/c/CartDrawer', 'click', 'button'), ('/c/Select', 'click', '[role=combobox]'),
 ('/c/Combobox', 'click', '[role=combobox]'), ('/c/MultiSelect', 'click', '[role=combobox]'), ('/c/DatePicker', 'click', 'button[aria-label*=alendar]'),
 ('/c/DropdownButton', 'click', 'button'), ('/c/SplitButton', 'click', 'button >> nth=1'), ('/c/UserMenu', 'click', 'button'),
 ('/c/ReactionBar', 'click', 'button >> nth=-1'), ('/c/SiteHeader', 'click', 'button:has-text("Product")'), ('/c/ApiKeyCreateDialog', 'click', 'button'),
 ('/c/GuestSelector', 'click', 'button'), ('/c/SpeedDial', 'click', 'button >> nth=-1'), ('/c/ConfirmAction', 'click', 'button'),
 ('/c/Snackbar', 'click', 'button'), ('/c/UtilityBar', 'click', 'button'), ('/c/ProductResultsHeader', 'click', 'button'),
]
async def main(out, widths):
    os.makedirs(out, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w, h in widths:
            pg = await b.new_page(viewport={'width': w, 'height': h}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(BASE); await pg.wait_for_timeout(600)
            for r, act, sel in CASES:
                await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(500)
                try:
                    loc = pg.locator('.g-frame__root').locator(sel).first
                    await loc.scroll_into_view_if_needed(timeout=2000)
                    if act == 'hover': await loc.hover(timeout=2000)
                    elif act == 'right': await loc.click(button='right', timeout=2000)
                    else: await loc.click(timeout=2000)
                    await pg.wait_for_timeout(600)
                except Exception as e: print('fail', w, r, str(e)[:120])
                await pg.screenshot(path=f'{out}/{w}-{r.split("/")[-1]}.png')
                await pg.keyboard.press('Escape'); await pg.wait_for_timeout(250); await pg.keyboard.press('Escape')
            if errs: print(w, errs[:3])
            await pg.close()
        await b.close()
asyncio.run(main(sys.argv[1], [(1280, 800), (390, 760)]))
