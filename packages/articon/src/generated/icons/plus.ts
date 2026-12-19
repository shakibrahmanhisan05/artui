import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"plus","parts":[{"id":"pl","o":[12,12],"els":[{"r":"l","d":"M12 4.8v14.4M4.8 12h14.4"}],"dr":1}],"motion":{"trigger":"hover","concept":"Plus retracts and redraws — vertical stroke first, then horizontal — and settles with a soft pop.","tracks":[{"p":"pl","at":0,"seq":[{"ms":80,"to":{"draw":0},"e":"in"},{"ms":330,"to":{},"e":"out"}]}],"dur":410},"sound":[{"v":"pop","at":330,"f":560,"f2":980,"d":60,"g":0.38}]};
export default def;
