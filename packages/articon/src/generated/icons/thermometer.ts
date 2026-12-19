import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"thermometer","parts":[{"id":"th","o":[12,17.6],"els":[{"r":"s","d":"M14.4 14.2L14.4 4.8A2.4 2.4 0 0 0 9.6 4.8L9.6 14.2A4.2 4.2 0 1 0 14.4 14.2Z"}],"kids":[{"id":"hg","o":[12,17.6],"els":[{"r":"d","d":"M12 17.6L12 9.4"}]}]}],"motion":{"trigger":"hover","concept":"Mercury rises in the tube and settles at its reading.","tracks":[{"p":"hg","at":0,"seq":[{"ms":220,"to":{"sy":1.25},"e":"inOut"},{"k":240,"c":13}]}],"dur":827},"sound":[{"v":"digital","at":0,"f":660,"n":[0,2,4],"d":50,"g":0.14}]};
export default def;
