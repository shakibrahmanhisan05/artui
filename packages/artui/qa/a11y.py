# Runs axe-core (WCAG 2.x A/AA rules) on every gallery route; prints violations grouped by rule.
import asyncio, json, sys
from playwright.async_api import async_playwright
BASE = 'http://127.0.0.1:8765/gal/index.html'
AXE = open('node_modules/axe-core/axe.min.js').read()
async def main(routes, mode):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 1280, 'height': 900})
        await pg.goto(BASE); await pg.wait_for_timeout(600)
        if mode: await pg.evaluate("m => { const t = JSON.parse(localStorage.getItem('artui-gallery:theme-v2')||'{}'); localStorage.setItem('artui-gallery:theme-v2', JSON.stringify({...t, ...m})); location.reload(); }", mode); await pg.wait_for_timeout(1200)
        await pg.add_script_tag(content=AXE)
        out = {}
        for r in routes:
            await pg.evaluate(f"location.hash = {json.dumps(r)}"); await pg.wait_for_timeout(450)
            res = await pg.evaluate("""async () => { const r = await axe.run(document.querySelector('.g-main') || document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] }, resultTypes: ['violations'] });
              return r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, ex: v.nodes.slice(0, v.id === 'color-contrast' ? 30 : 2).map(n => (n.target.join(' ') + ' :: ' + (n.failureSummary||'').split('\\n').slice(1,2).join(' ')).slice(0,220)) })); }""")
            for v in res:
                k = v['id']; o = out.setdefault(k, {'impact': v['impact'], 'routes': [], 'ex': v['ex']}); o['routes'].append(f"{r}({v['n']})")
                if k == 'color-contrast': o.setdefault('all', []).extend([r + ' ' + e for e in v['ex']])
        json.dump(out, open(OUT, 'w'), indent=1)
        for k, v in out.items(): print(k, v['impact'], len(v['routes']), ' '.join(v['routes'][:10]), '\n   ', ' | '.join(v['ex'][:2]))
        await b.close()
import os
routes = os.environ['ROUTES'].split(',') if os.environ.get('ROUTES') else json.load(open('qa/routes.json'))
OUT = sys.argv[2] if len(sys.argv) > 2 else 'qa/out/a11y.json'
asyncio.run(main(routes, json.loads(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1] != '-' else None))
