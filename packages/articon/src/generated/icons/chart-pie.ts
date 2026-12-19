import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"chart-pie","parts":[{"id":"pie","o":[11,13],"els":[{"r":"s","d":"M11 13h8a8 8 0 1 1-8-8z"}]},{"id":"slice","o":[12.2,11.8],"els":[{"r":"s","d":"M13.2 10.8V3.6a7.2 7.2 0 0 1 7.2 7.2z"}]}],"motion":{"trigger":"hover","concept":"The highlighted slice pulls further out from the pie and snaps back.","tracks":[{"p":"slice","at":0,"seq":[{"ms":130,"to":{"x":1.2,"y":-1.2},"e":"out"},{"k":380,"c":13}]}],"dur":765},"sound":[{"v":"tick","at":130,"f":2400,"d":35,"g":0.22}]};
export default def;
