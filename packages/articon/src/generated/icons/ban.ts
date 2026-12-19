import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"ban","parts":[{"id":"ring","o":[12,12],"els":[{"r":"s","d":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z"}],"kids":[{"id":"sl","o":[12,12],"els":[{"r":"d","d":"M5.6 5.6l12.8 12.8"}],"dr":1}]}],"motion":{"trigger":"hover","concept":"Prohibition bar redraws across the ring with a muted thud.","tracks":[{"p":"sl","at":0,"seq":[{"ms":80,"to":{"draw":0},"e":"in"},{"ms":280,"to":{},"e":"out"}]}],"dur":360},"sound":[{"v":"thud","at":320,"f":130,"d":80,"g":0.38}]};
export default def;
