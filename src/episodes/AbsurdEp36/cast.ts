import '../AbsurdEp1/cast';   // the recurring cast: man (nai), officers, and the twelve commandos (cmd1…)
import '../AbsurdEp32/cast';  // offC and the inspector (insp)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** EP36: the man, four commandos who rappel into his kitchen (cmd1–4), officers offB and offC, the inspector, and four more officers of the
 *  station (mob1–4: offC with other skins and builds) for "ทั้งโรงพัก". */
export const SWAT = ['cmd1', 'cmd2', 'cmd3', 'cmd4'];
export const MOB = ['mob1', 'mob2', 'mob3', 'mob4'];
const SKIN = ['#C8935F', '#D6A87C', '#A9744C', '#C48F64'], HAIR = ['short', 'crew', 'slick', 'short'];
MOB.forEach((id, i) => { const b = 0.98 + i * 0.05;
  TOON[id] = {...TOON.offC, skin: SKIN[i], build: b} as any;
  BOX[id] = {...(BOX.offC as any), face: {...(BOX.offC as any).face, skin: SKIN[i], hairStyle: HAIR[i], stubble: i % 2 ? 0.5 : 0}, build: b} as any; });
export const IDS = ['nai', ...SWAT, 'offB', 'offC', 'insp', ...MOB];
