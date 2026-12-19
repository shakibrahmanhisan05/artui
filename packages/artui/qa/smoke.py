# Visits every demo page and every showcase in the built gallery.
# Reports: runtime errors, controls that render at zero size, and horizontal overflow of the page at the given width.
# usage: python3 qa/smoke.py [width] [base-url]
import asyncio, json, os, sys
from playwright.async_api import async_playwright
WIDTH = int(sys.argv[1]) if len(sys.argv) > 1 else 1280
BASE = sys.argv[2] if len(sys.argv) > 2 else 'http://127.0.0.1:8765/gal/index.html'
PROBE = """() => {
  const vis = (el) => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && !el.closest('[hidden],[inert],details:not([open]) > :not(summary),.aui-vh,.aui-visually-hidden,.aui-skip:not(:focus)'); };
  const zero = [...document.querySelectorAll('.g-main button, .g-main input:not([type=hidden]), .g-main select, .g-main [role=switch], .g-main [role=slider], .g-main a[href]')]
    .filter((el) => vis(el) && el.getClientRects().length > 0 && (() => { const r = el.getBoundingClientRect(); return r.width < 2 || r.height < 2; })())
    .filter((el) => !(el.matches('input') && el.closest('label, .aui-optioncard, .aui-radiocard, .aui-chip, .aui-togglegroup__item, .aui-sizechip, .aui-swatch')))
    .map((el) => el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : '') + (el.getAttribute('role') ? '[' + el.getAttribute('role') + ']' : ''));
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  return { zero: [...new Set(zero)].slice(0, 5), overflow };
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': WIDTH, 'height': 900})
        errs = []; zero = {}; over = {}; cur = {'r': ''}
        pg.on('pageerror', lambda e: errs.append((cur['r'], str(e)[:300])))
        pg.on('console', lambda m: errs.append((cur['r'], m.text[:300])) if m.type == 'error' and '404' not in m.text else None)
        await pg.goto(BASE); await pg.wait_for_timeout(800)
        routes = os.environ['ROUTES'].split(',') if os.environ.get('ROUTES') else json.load(open('qa/routes.json'))
        for r in routes:
            cur['r'] = r
            await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(160)
            res = await pg.evaluate(PROBE)
            if res['zero']: zero[r] = res['zero']
            if res['overflow'] > 1: over[r] = res['overflow']
        await pg.wait_for_timeout(500)
        print(json.dumps({'width': WIDTH, 'routes': len(routes), 'errors': errs, 'zeroSizeControls': zero, 'pageOverflowPx': over}, indent=1)[:8000])
        await b.close()
asyncio.run(main())
