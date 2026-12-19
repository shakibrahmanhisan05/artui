import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"percent","parts":[{"id":"pc","o":[12,12],"els":[{"r":"l","d":"M18.6 5.4L5.4 18.6"},{"r":"l","d":"M4.6 7a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z"},{"r":"l","d":"M14.6 17a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z"}]}],"motion":{"trigger":"hover","concept":"Percent sign turns half a revolution (point-symmetric) and locks.","tracks":[{"p":"pc","at":0,"seq":[{"ms":480,"to":{"r":180},"e":"mech"}],"sym":180}],"dur":480},"sound":[{"v":"tick","at":460,"f":2600,"d":40,"g":0.24}]};
export default def;
