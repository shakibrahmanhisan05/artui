import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"chart-spline","parts":[{"id":"ax","o":[12,12],"els":[{"r":"l","d":"M3.6 3.6v14.8a2 2 0 0 0 2 2h14.8"}]},{"id":"ln","o":[12,12],"els":[{"r":"l","d":"M7.2 16.4c2.4 0 2.8-8 5.6-8s3 4.4 6.6 3.2"}],"dr":1}],"motion":{"trigger":"hover","concept":"Smooth curve draws through its data from left to right.","tracks":[{"p":"ln","at":0,"seq":[{"ms":50,"to":{"draw":0},"e":"in"},{"ms":480,"to":{},"e":"inOut"}]}],"dur":530},"sound":[{"v":"digital","at":470,"f":880,"n":[0,5,9],"d":50,"g":0.16}]};
export default def;
