import '../AbsurdEp1/cast';   // the recurring cast: the man (nai), officer offB, the judge, the twelve commandos (cmd1…)
import '../AbsurdEp32/cast';  // offC and the inspector (insp)
import '../AbsurdEp37/cast';  // the wife (mia): the bride here is the same woman in her engagement dress
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
import {TOWN} from '../lifekit/people';
/** EP39: the man, the bride (new look), the gold-shop seller, six commandos, offB / offC / the inspector, the judge and a court gallery. */
export const SWAT = ['cmd1', 'cmd2', 'cmd3', 'cmd4', 'cmd5', 'cmd6'];
export const SELLER = TOWN[0];
export const GALLERY = TOWN.slice(1, 7);
const DRESS = '#F0C9C4', SKIRT = '#D9A24A';
TOON.bride = {...TOON.mia, top: DRESS, pants: SKIRT} as any;
BOX.bride = {...BOX.mia, jacket: DRESS, shirt: DRESS, pants: SKIRT, skirt: SKIRT} as any;
export const IDS = ['nai', 'bride', SELLER, ...SWAT, 'offB', 'offC', 'insp', 'judge', ...GALLERY];
