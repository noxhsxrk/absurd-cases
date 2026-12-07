import '../AbsurdEp1/cast';   // the recurring cast: the man (nai), officer offB
import '../AbsurdEp32/cast';  // offC and the inspector (insp)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** EP41: the man, the pump attendant (pumpboy: red shirt and cap; `dek` is taken by TownEp1), the whole police station (the inspector, offB, offC and seven more: ten), a thief. */
const MORE: [string, string, number, string][] = [['st1', '#B98559', 1.06, 'messy'], ['st2', '#D6A87C', 0.98, 'short'], ['st3', '#C58E67', 1.1, 'short'], ['st4', '#A8744C', 0.96, 'short'], ['st5', '#DDB088', 1.02, 'slick'], ['st6', '#C99A6E', 1.12, 'messy'], ['st7', '#B98559', 0.94, 'slick']];
MORE.forEach(([id, skin, build, hairStyle], i) => { TOON[id] = {...TOON.offC, skin, build} as any; BOX[id] = {...BOX.offC, build, face: {...BOX.offC.face, skin, hairStyle: hairStyle as any, stubble: 0.1 + 0.12 * i, mustache: i === 2 || i === 5, glasses: i === 3, brows: -0.3 + 0.12 * i}}; });
export const STATION = ['insp', 'offB', 'offC', ...MORE.map((m) => m[0])];
TOON.pumpboy = {...TOON.offC, top: '#C8372D', pants: '#2B3040', skin: '#D3A27C', build: 0.92} as any;
BOX.pumpboy = {face: {skin: '#D3A27C', hair: '#16120F', hairStyle: 'messy', stubble: 0, brows: 0.3}, jacket: '#C8372D', shirt: '#C8372D', pants: '#2B3040', shoes: '#E8E6E0', sleeves: 'short', cap: '#A82A22', belt: '#1A1A1C', pocket: true, build: 0.92} as any;
TOON.thief = {...TOON.nai, top: '#2A2C33', pants: '#1E2026', build: 0.95} as any;
BOX.thief = {face: {skin: '#C8935F', hair: '#141210', hairStyle: 'none', stubble: 0, mask: '#1B1A22'}, jacket: '#33363F', shirt: '#33363F', pants: '#1E2026', shoes: '#D9D6CC', sleeves: 'jacket', belt: '#111', build: 0.95} as any;
export const IDS = ['nai', 'pumpboy', 'thief', ...STATION];
