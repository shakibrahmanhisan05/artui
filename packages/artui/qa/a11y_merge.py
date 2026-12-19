# Merge chunked axe results: python3 qa/a11y_merge.py out.json part1.json part2.json ...
import json, sys
out = {}
for f in sys.argv[2:]:
    for k, v in json.load(open(f)).items():
        o = out.setdefault(k, {'impact': v['impact'], 'routes': [], 'ex': v['ex']})
        o['routes'] += v['routes']
        if 'all' in v: o.setdefault('all', []).extend(v['all'])
json.dump(out, open(sys.argv[1], 'w'), indent=1)
print(sys.argv[1], {k: len(v['routes']) for k, v in out.items()})
