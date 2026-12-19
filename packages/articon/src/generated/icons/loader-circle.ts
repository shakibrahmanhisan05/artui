import type { IconDef } from '../../core/types';
const def: IconDef = {"name":"loader-circle","parts":[{"id":"arc","o":[12,12],"els":[{"r":"l","d":"M12 3.4A8.6 8.6 0 1 1 3.4 12"}]}],"motion":{"trigger":"hover","concept":"Open ring makes one full revolution with ease-in-out and stops exactly where it began.","tracks":[{"p":"arc","at":0,"seq":[{"ms":780,"to":{"r":360},"e":"inOut"}],"sym":360}],"dur":780},"sound":[{"v":"air","at":0,"f":600,"f2":1200,"d":400,"g":0.14}]};
export default def;
