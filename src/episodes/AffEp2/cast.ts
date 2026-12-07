import '../AbsurdEp1/cast';   // the recurring cast: the man (nai) and the judge
import '../AbsurdEp32/cast';  // offC and the inspector, whose looks the customs officers start from
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** affiliate EP2: the man, eight customs officers (cus1–8) and their chief (cchief), the judge. Customs are not the police of the other episodes:
 *  cream shirts, teal vests and caps. The same nine people are the cordon, the queue and the court gallery. */
export const CUS = Array.from({length: 8}, (_, i) => `cus${i + 1}`);
const SKIN = ['#C8935F', '#D6A87C', '#A9744C', '#C48F64', '#DDB088', '#B98559', '#C99A6E', '#D3A27C'], HAIR = ['short', 'messy', 'slick', 'short'];
const CREAM = '#E8E0C8', TEAL = '#1F5A60', NAVY = '#22304A';
CUS.forEach((id, i) => { const b = 0.94 + (i % 4) * 0.05;
  TOON[id] = {...TOON.offC, skin: SKIN[i], build: b} as any;
  BOX[id] = {...(BOX.offC as any), jacket: CREAM, shirt: CREAM, pants: NAVY, cap: TEAL, vest: TEAL, build: b, face: {...(BOX.offC as any).face, skin: SKIN[i], hairStyle: HAIR[i % 4], stubble: i % 3 ? 0.1 : 0.5, glasses: i === 3 || i === 6}} as any; });
TOON.cchief = {...TOON.insp} as any;
BOX.cchief = {...(BOX.insp as any), jacket: CREAM, shirt: CREAM, pants: NAVY, cap: NAVY, tie: TEAL} as any;
export const IDS = ['nai', ...CUS, 'cchief', 'judge'];
