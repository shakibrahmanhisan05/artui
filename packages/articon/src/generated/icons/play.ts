import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"play","parts":[{"id":"tri","o":[12,12],"els":[{"r":"s","d":"M7 4.6a1 1 0 0 1 1.5-.9l11 7.4a1 1 0 0 1 0 1.8l-11 7.4A1 1 0 0 1 7 19.4z"}]}],"motion":{"trigger":"hover","concept":"Play triangle advances with a small forward nudge and settles.","tracks":[{"p":"tri","at":0,"seq":[{"ms":110,"to":{"x":1.4},"e":"out"},{"k":360,"c":13}]}],"dur":757},"sound":[{"v":"click","at":0,"f":2400,"g":0.6}]};
export default def;
