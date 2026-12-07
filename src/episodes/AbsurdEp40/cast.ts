import '../AbsurdEp1/cast';   // the recurring cast: the man (nai), officers offA / offB, the judge, the twelve commandos (cmd1…)
import '../AbsurdEp32/cast';  // offC and the inspector (insp)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
import {TOWN} from '../lifekit/people';
/** EP40: the man in the winter clothes he bought for the occasion (naiw), four policemen, a company of twelve, the judge and a gallery, the weather presenter. */
export const COMPANY = Array.from({length: 12}, (_, i) => `cmd${i + 1}`);
export const PRESENTER = TOWN[0];
export const GALLERY = TOWN.slice(1, 7);
const COAT = '#2F6B78';
TOON.naiw = {...TOON.nai, top: COAT, outfit: 'shirt'} as any;
BOX.naiw = {...BOX.nai, jacket: COAT, shirt: COAT, sleeves: 'jacket', pocket: false, belt: '#23262E'} as any;
export const IDS = ['naiw', 'offA', 'offB', 'offC', 'insp', 'judge', ...COMPANY, PRESENTER, ...GALLERY];
