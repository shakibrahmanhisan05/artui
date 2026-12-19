# Renders every component demo inside a 320px (or given) gallery frame and reports content that spills past
# the frame without being inside a scroll/clip container. usage: python3 qa/narrow.py [320|390]
import asyncio, json, os, sys
from playwright.async_api import async_playwright
W = sys.argv[1] if len(sys.argv) > 1 else '320'
PROBE = """() => {
  const root = document.querySelector('.g-frame__root'); if (!root) return null;
  const R = root.getBoundingClientRect(); const out = [];
  const clipped = (el) => { for (let p = el.parentElement; p && p !== root; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== 'visible') return true; } return false; };
  for (const el of root.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.right <= R.right + 1 || clipped(el)) continue;
    if ([...el.children].some((c) => c.getBoundingClientRect().right > R.right + 1)) continue;
    const cs = getComputedStyle(el); if (cs.position === 'fixed' || el.closest('svg')) continue;
    out.push((typeof el.className === 'string' && el.className ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase()) + ' +' + Math.round(r.right - R.right) + 'px');
  }
  return [...new Set(out)].slice(0, 4);
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        await pg.goto('http://127.0.0.1:8765/gal/index.html'); await pg.wait_for_timeout(700)
        bad = {}
        for r in [x for x in (os.environ['ROUTES'].split(',') if os.environ.get('ROUTES') else json.load(open('qa/routes.json'))) if x.startswith('/c/')]:
            await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(150)
            btn = pg.get_by_role('radio', name=W, exact=True)
            if await btn.count() == 0: continue
            await btn.first.click(); await pg.wait_for_timeout(450)
            res = await pg.evaluate(PROBE)
            if res: bad[r] = res
        print(json.dumps({'frame': W, 'spills': bad}, indent=1))
        await b.close()
asyncio.run(main())
