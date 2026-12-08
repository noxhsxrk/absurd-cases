import '../AbsurdEp1/cast';   // the recurring cast: the man (nai), offB, the judge
import '../AbsurdEp32/cast';  // offC, the inspector (insp)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** affiliate EP4: the man, the judge, the inspector and a company of uniformed officers (dorm1–16: offC with other skins, hair and builds). New ids: the
 *  look tables are shared by every episode. Uniforms, not commandos: their faces carry the second half (curious, thrilled, in tears). */
export const COPS = Array.from({length: 16}, (_, i) => `dorm${i + 1}`);
const SKIN = ['#C8935F', '#D6A87C', '#A9744C', '#C48F64', '#DDB088', '#B98559', '#E0B48C'], HAIR = ['short', 'crew', 'slick', 'messy'];
COPS.forEach((id, i) => { const b = 0.94 + ((i * 5) % 7) * 0.025, s = SKIN[(i * 3) % 7];
  TOON[id] = {...TOON.offC, skin: s, build: b} as any;
  BOX[id] = {...(BOX.offC as any), face: {...(BOX.offC as any).face, skin: s, hairStyle: HAIR[i % 4], stubble: i % 3 ? 0 : 0.5, mustache: i % 5 === 3, glasses: i % 7 === 5}, build: b} as any; });
export const IDS = ['nai', 'judge', 'insp', 'offC', ...COPS];
