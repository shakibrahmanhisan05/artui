import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"receipt","parts":[{"id":"r","o":[12,3],"els":[{"r":"s","d":"M5.2 3.4v17.4l2.3-1.4 2.3 1.4 2.2-1.4 2.2 1.4 2.3-1.4 2.3 1.4V3.4l-2.3 1.4-2.3-1.4-2.2 1.4-2.2-1.4-2.3 1.4z"},{"r":"d","d":"M9 9.6h6"},{"r":"d","d":"M9 13h6"}]}],"motion":{"trigger":"hover","concept":"Receipt curls as it is torn off the roll, then hangs flat.","tracks":[{"p":"r","at":0,"seq":[{"ms":110,"to":{"sy":1.06,"r":3},"e":"out"},{"k":300,"c":12}]}],"dur":810},"sound":[{"v":"paper","at":0,"d":180,"g":0.3,"f":3600}]};
export default def;
