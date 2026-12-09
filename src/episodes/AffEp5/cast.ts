import '../AbsurdEp1/cast';   // the recurring cast: the man (nai), the judge
import '../AbsurdEp32/cast';  // offC, the inspector (insp): the looks the rangers and the lab start from
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** affiliate EP5: the man, eight forestry rangers (pa1–8: olive shirts, khaki trousers, dark green caps; not the police of the other episodes),
 *  their chief (pchief), three lab staff in white coats (lab1–3) and the judge. New ids: the look tables are shared by every episode. */
export const RANGERS = Array.from({length: 8}, (_, i) => `pa${i + 1}`);
export const LABS = ['lab1', 'lab2', 'lab3'];
const SKIN = ['#C8935F', '#D6A87C', '#A9744C', '#C48F64', '#DDB088', '#B98559', '#C99A6E', '#D3A27C'], HAIR = ['short', 'crew', 'slick', 'messy'];
const OLIVE = '#56643A', KHAKI = '#8C7B55', CAP = '#2F3E24', COAT = '#F1F1EC';
RANGERS.forEach((id, i) => { const b = 0.94 + (i % 4) * 0.05;
  TOON[id] = {...TOON.offC, skin: SKIN[i], build: b} as any;
  BOX[id] = {...(BOX.offC as any), jacket: OLIVE, shirt: OLIVE, pants: KHAKI, cap: CAP, vest: undefined, belt: '#3A2A1A', build: b, face: {...(BOX.offC as any).face, skin: SKIN[i], hairStyle: HAIR[i % 4], stubble: i % 3 ? 0.1 : 0.5, mustache: i === 5, glasses: i === 3}} as any; });
TOON.pchief = {...TOON.insp} as any;
BOX.pchief = {...(BOX.insp as any), jacket: OLIVE, shirt: OLIVE, pants: KHAKI, cap: CAP, tie: '#5A3A22'} as any;
LABS.forEach((id, i) => { TOON[id] = {...TOON.offC, skin: SKIN[i + 3], build: 0.95 + i * 0.04} as any;
  BOX[id] = {...(BOX.offC as any), jacket: COAT, shirt: '#9FB7CF', pants: '#3A4250', cap: undefined, vest: undefined, badge: false, belt: undefined, sleeves: 'jacket', build: 0.95 + i * 0.04, face: {...(BOX.offC as any).face, skin: SKIN[i + 3], hairStyle: HAIR[(i + 1) % 4], glasses: i !== 1, stubble: 0}} as any; });
export const IDS = ['nai', 'judge', ...RANGERS, 'pchief', ...LABS];
