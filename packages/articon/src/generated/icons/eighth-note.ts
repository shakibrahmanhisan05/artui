import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"eighth-note","parts":[{"id":"note","o":[9,18],"els":[{"r":"s","d":"M5.2 18a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z"},{"r":"l","d":"M10.8 18V3.6"},{"r":"l","d":"M10.8 3.6c2.4 1.4 5.2 2.2 6.2 5.6"}]}],"motion":{"trigger":"hover","concept":"Note bobs on the beat — a small hop and tilt — and lands.","tracks":[{"p":"note","at":0,"seq":[{"ms":100,"to":{"y":-1.4,"r":-6},"e":"out"},{"ms":90,"to":{},"e":"in"},{"k":420,"c":14}]}],"dur":793},"sound":[{"v":"pluck","at":0,"f":523,"d":220,"g":0.26}]};
export default def;
