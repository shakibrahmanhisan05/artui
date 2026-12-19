import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"arrow-up","parts":[{"id":"ar","o":[12,12],"els":[{"r":"l","d":"M12 19.6V4.8"},{"r":"l","d":"M6 10.8l6-6 6 6"}]}],"motion":{"trigger":"hover","concept":"Arrow draws back slightly, then travels up a short distance and springs home.","tracks":[{"p":"ar","at":0,"seq":[{"ms":90,"to":{"y":0.7},"e":"in"},{"ms":150,"to":{"y":-2.2},"e":"out"},{"k":320,"c":14}]}],"dur":863},"sound":[{"v":"air","at":90,"f":700,"f2":1900,"d":150,"g":0.22,"pan":[0,0]}]};
export default def;
