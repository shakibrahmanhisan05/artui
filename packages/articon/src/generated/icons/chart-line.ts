import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"chart-line","parts":[{"id":"ax","o":[12,12],"els":[{"r":"l","d":"M3.6 3.6v14.8a2 2 0 0 0 2 2h14.8"}]},{"id":"ln","o":[12,12],"els":[{"r":"l","d":"M7.4 15.4l3.6-4.4 3.2 2.6 5.4-6.4"}],"dr":1}],"motion":{"trigger":"hover","concept":"Line draws along its path from first to last data point.","tracks":[{"p":"ln","at":0,"seq":[{"ms":50,"to":{"draw":0},"e":"in"},{"ms":480,"to":{},"e":"inOut"}]}],"dur":530},"sound":[{"v":"digital","at":470,"f":880,"n":[0,4,7],"d":50,"g":0.16}]};
export default def;
