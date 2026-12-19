// Build an HTML contact sheet for a list of icons (or all) — rendered by headless Chrome.
import fs from 'node:fs';
const [,, outFile, filter = '', mode = 'review'] = process.argv;
const defs = JSON.parse(fs.readFileSync('out/defs.json', 'utf8'));
const pick = filter ? defs.filter((d) => filter.split(',').some((f) => f.endsWith('*') ? d.name.startsWith(f.slice(0, -1)) : d.name === f || (f.startsWith('@') && d.__family === f.slice(1)))) : defs;
const sel = filter.startsWith('#') ? defs.slice(+filter.slice(1).split('-')[0], +filter.slice(1).split('-')[1]) : pick;
const html = `<!doctype html><meta charset=utf-8><style>
body{margin:0;font:11px/1.2 system-ui;background:#fff;color:#16181d}
.g{display:grid;grid-template-columns:repeat(${mode === 'review' ? 8 : 12},1fr);gap:0}
.c{border:1px solid #eee;padding:8px 4px 4px;text-align:center}
.r{display:flex;gap:6px;justify-content:center;align-items:flex-end}
.dark{background:#16181d;color:#f3f4f6}
.n{margin-top:4px;color:#666;font-size:10px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
</style><body><div class=g id=g></div><script src="runtime.js"></script><script>
const defs=${JSON.stringify(sel)};
const mode=${JSON.stringify(mode)};
const g=document.getElementById('g');let i=0;
for(const d of defs){const c=document.createElement('div');c.className='c';
 if(mode==='review'){c.innerHTML='<div class=r>'+Articon.renderSVG(d,{size:64,uid:'u'+(i++),variant:'outline'})+'</div><div class=r>'+['solid','duotone','tonal','glass'].map(v=>Articon.renderSVG(d,{size:32,uid:'u'+(i++),variant:v})).join('')+'</div><div class=n>'+d.name+'</div>';}
 else {c.innerHTML='<div class=r>'+[16,24,32].map(s=>Articon.renderSVG(d,{size:s,uid:'u'+(i++)})).join('')+'</div><div class=n>'+d.name+'</div>';}
 g.appendChild(c);}
</script>`;
fs.writeFileSync(outFile, html);
console.log('sheet', sel.length, outFile);
