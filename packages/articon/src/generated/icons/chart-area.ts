import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"chart-area","parts":[{"id":"ax","o":[12,12],"els":[{"r":"l","d":"M3.6 3.6v14.8a2 2 0 0 0 2 2h14.8"}]},{"id":"area","o":[12,16.6],"els":[{"r":"s","d":"M7.4 16.6v-4.4l3.6-3.6 3.6 2.6 4.8-4.6v10z"}]}],"motion":{"trigger":"hover","concept":"Area rises from the baseline to its values and settles.","tracks":[{"p":"area","at":0,"seq":[{"ms":260,"to":{"sy":0.25},"e":"in"},{"k":260,"c":14}]}],"dur":840},"sound":[{"v":"air","at":0,"f":500,"f2":1400,"d":260,"g":0.16}]};
export default def;
