import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"graduation-cap","parts":[{"id":"cap","o":[12,9],"els":[{"r":"s","d":"M12 4.4L2.6 9l9.4 4.6L21.4 9z"},{"r":"l","d":"M6.4 11.2v4.8c0 1.6 2.6 3 5.6 3s5.6-1.4 5.6-3v-4.8"}],"kids":[{"id":"tassel","o":[21.4,9],"els":[{"r":"l","d":"M21.4 9v5.2"}]}]}],"motion":{"trigger":"hover","concept":"Tassel swings with gravity while the cap stays stable.","tracks":[{"p":"tassel","at":0,"seq":[{"ms":140,"to":{"r":22},"e":"out"},{"k":441,"c":12}]}],"dur":864},"sound":[{"v":"paper","at":0,"d":80,"g":0.6,"f":3400}]};
export default def;
