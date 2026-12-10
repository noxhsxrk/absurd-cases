import '../AbsurdEp1/cast';   // the recurring cast: the man (nai)
import '../AbsurdEp32/cast';  // offC, the inspector (insp): the looks these officers start from
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** affiliate EP6: the man, a lieutenant (g6lt: the only one with stars on his shoulders, props.pips), a sergeant (g6sg: heavier, moustache) and
 *  five more of the station (g6c1–5). New ids: the look tables are shared by every episode. */
export const LT = 'g6lt', SG = 'g6sg';
export const COPS = Array.from({length: 5}, (_, i) => `g6c${i + 1}`);
const SKIN = ['#C8935F', '#D6A87C', '#A9744C', '#DDB088', '#B98559'], HAIR = ['short', 'crew', 'slick', 'messy'];
TOON[LT] = {...TOON.offC, skin: '#D3A27C', build: 1.0} as any;
BOX[LT] = {...(BOX.offC as any), build: 1.0, face: {...(BOX.offC as any).face, skin: '#D3A27C', hairStyle: 'slick', stubble: 0, brows: -0.2}} as any;
TOON[SG] = {...TOON.insp, build: 1.16} as any;
BOX[SG] = {...(BOX.offC as any), build: 1.16, face: {...(BOX.offC as any).face, skin: '#B98559', hairStyle: 'crew', stubble: 0.6, mustache: true, brows: -0.5}} as any;
COPS.forEach((id, i) => { const b = 0.95 + (i % 3) * 0.06;
  TOON[id] = {...TOON.offC, skin: SKIN[i], build: b} as any;
  BOX[id] = {...(BOX.offC as any), build: b, face: {...(BOX.offC as any).face, skin: SKIN[i], hairStyle: HAIR[(i + 1) % 4], stubble: i % 2 ? 0.1 : 0.45, mustache: false, glasses: i === 2}} as any; });
export const IDS = ['nai', LT, SG, ...COPS];
