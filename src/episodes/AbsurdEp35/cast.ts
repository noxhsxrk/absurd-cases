import '../AbsurdEp1/cast';   // the recurring cast: man (nai), officers (offB = the cell-block guard), judge
import '../AbsurdEp28/cast';  // five inmates in prison brown (pr1–pr5)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
import {INMATES} from '../AbsurdEp28/cast';
/** EP35: the man, three police in yellow hazmat suits (black gloves and boots; hood and gas mask are added in shots.tsx, so no face shows),
 *  the judge, the guard (offB) and the five inmates of แดน 4. */
export const HAZ = ['hz1', 'hz2', 'hz3'];
const SUIT = '#E3BC1F', BLK = '#22262A';
HAZ.forEach((id, i) => { TOON[id] = {...TOON.offA, skin: BLK, top: SUIT, pants: SUIT, shoes: BLK, build: 1.04 + i * 0.03} as any;
  BOX[id] = {face: {skin: BLK, hair: BLK, hairStyle: 'none', stubble: 0, brows: 0}, jacket: SUIT, shirt: SUIT, pants: SUIT, shoes: BLK, sleeves: 'jacket', build: 1.04 + i * 0.03} as any; });
export {INMATES};
export const IDS = ['nai', ...HAZ, 'judge', 'offB', ...INMATES];
