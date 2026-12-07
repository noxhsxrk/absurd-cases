import '../AbsurdEp1/cast';   // the recurring cast: man (nai), officer offB
import '../AbsurdEp32/cast';  // offC and the inspector (insp)
import {INMATES} from '../AbsurdEp28/cast';   // five inmates in prison brown (pr1–pr5)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** EP38: the man, three marine police (new: white shirt, navy cap; life vests are added in shots.tsx), the inspector, five inmates.
 *  offB is the cell-block guard (EP35). offA is not here: he has been in cell 27 since EP29. */
export const CREW = ['mar1', 'mar2', 'mar3'];
const SK = ['#B98559', '#C99069', '#A8734F'];
CREW.forEach((id, i) => { TOON[id] = {...TOON.offC, skin: SK[i], build: 1 + i * 0.04} as any;
  BOX[id] = {...BOX.offC, face: {skin: SK[i], hair: '#141210', hairStyle: 'short', stubble: 0.2 + i * 0.3, brows: -0.2, mustache: i === 2}, jacket: '#F1F1EC', shirt: '#F1F1EC', pants: '#1E2A44', cap: '#1B2A4A', build: 1 + i * 0.04} as any; });
export {INMATES};
export const IDS = ['nai', ...CREW, 'insp', 'offC', 'offB', ...INMATES];
