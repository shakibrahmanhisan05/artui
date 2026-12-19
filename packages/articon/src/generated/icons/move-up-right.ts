import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"move-up-right","parts":[{"id":"ar","o":[12,12],"els":[{"r":"l","d":"M5 19L19 5"},{"r":"l","d":"M11.2 5H19v7.8"}]}],"motion":{"trigger":"hover","concept":"Long arrow launches up-right along its shaft and eases back.","tracks":[{"p":"ar","at":0,"seq":[{"ms":90,"to":{"x":-0.5,"y":0.5},"e":"in"},{"ms":150,"to":{"x":1.6,"y":-1.6},"e":"out"},{"k":320,"c":14}]}],"dur":863},"sound":[{"v":"air","at":90,"f":700,"f2":2000,"d":150,"g":0.22,"pan":[0,0.12]}]};
export default def;
