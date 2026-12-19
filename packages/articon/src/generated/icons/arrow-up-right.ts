import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"arrow-up-right","parts":[{"id":"ar","o":[12,12],"els":[{"r":"l","d":"M7 17L17 7"},{"r":"l","d":"M8.4 7H17v8.6"}]}],"motion":{"trigger":"hover","concept":"Arrow draws back, then shoots up-right and springs home.","tracks":[{"p":"ar","at":0,"seq":[{"ms":90,"to":{"x":-0.5,"y":0.5},"e":"in"},{"ms":150,"to":{"x":1.6,"y":-1.6},"e":"out"},{"k":320,"c":14}]}],"dur":863},"sound":[{"v":"air","at":90,"f":700,"f2":2000,"d":150,"g":0.22,"pan":[0,0.12]}]};
export default def;
