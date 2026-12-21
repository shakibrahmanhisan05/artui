import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"command","parts":[{"id":"cmd","o":[12,12],"els":[{"r":"l","d":"M9 6.2a2.8 2.8 0 1 0-2.8 2.8h11.6a2.8 2.8 0 1 0-2.8-2.8v11.6a2.8 2.8 0 1 0 2.8-2.8H6.2a2.8 2.8 0 1 0 2.8 2.8z"}]}],"motion":{"trigger":"hover","concept":"Command key presses down and springs back.","tracks":[{"p":"cmd","at":0,"seq":[{"ms":70,"to":{"s":0.88},"e":"in"},{"k":480,"c":15}]}],"dur":636},"sound":[{"v":"click","at":0,"f":2200,"g":0.6}]};
export default def;
