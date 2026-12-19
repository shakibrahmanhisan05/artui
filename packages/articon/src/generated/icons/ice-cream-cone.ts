import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"ice-cream-cone","parts":[{"id":"cone","o":[12,21],"els":[{"r":"s","d":"M6.6 11.2L12 21.6l5.4-10.4z"},{"r":"d","d":"M8.8 14l5.6 3.6"}]},{"id":"scoop","o":[12,11.2],"els":[{"r":"s","d":"M6 11.2a6 6 0 1 1 12 0z"}]}],"motion":{"trigger":"hover","concept":"Scoop wobbles on top of the cone and settles.","tracks":[{"p":"scoop","at":0,"seq":[{"ms":90,"to":{"r":-8},"e":"out"},{"ms":90,"to":{"r":6},"e":"out"},{"k":432,"c":12}]}],"dur":908},"sound":[{"v":"pop","at":0,"f":380,"f2":520,"d":60,"g":0.18}]};
export default def;
