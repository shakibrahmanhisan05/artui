import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"bluetooth","parts":[{"id":"bt","o":[12,12],"els":[{"r":"l","d":"M6.8 7.4l10 9.2-4.8 4.4V3l4.8 4.4-10 9.2"}],"dr":1}],"motion":{"trigger":"hover","concept":"The rune redraws in one continuous stroke as the devices pair.","tracks":[{"p":"bt","at":0,"seq":[{"ms":50,"to":{"draw":0},"e":"in"},{"ms":500,"to":{},"e":"inOut"}]}],"dur":550},"sound":[{"v":"digital","at":510,"f":1046,"n":[0,7],"d":60,"g":0.18}]};
export default def;
