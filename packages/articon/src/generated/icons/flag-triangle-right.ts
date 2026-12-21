import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"flag-triangle-right","parts":[{"id":"pole","o":[6.6,21],"els":[{"r":"l","d":"M6.6 21.4V3"}]},{"id":"fl","o":[6.6,8.4],"els":[{"r":"s","d":"M6.6 3.4l11.4 5-11.4 5z"}]}],"motion":{"trigger":"hover","concept":"Pennant flutters on its pole and settles.","tracks":[{"p":"fl","at":0,"seq":[{"ms":100,"to":{"sx":0.85},"e":"out"},{"ms":100,"to":{"sx":1.05},"e":"out"},{"k":333,"c":12}]}],"dur":877},"sound":[{"v":"air","at":0,"f":700,"f2":1200,"d":160,"g":0.276}]};
export default def;
