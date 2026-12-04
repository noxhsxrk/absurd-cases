import '../AbsurdEp1/cast';   // the recurring cast: man (nai), officers (offB is the one officer left since EP29; offA, the sergeant, is in cell 27), judge
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** EP32: the man, two officers (offB + a new one, offC) and their inspector (สารวัตร, insp: darker shirt, moustache, heavier). */
TOON.offC = {...TOON.offB, glasses: false, hairStyle: 'crew', skin: '#B98559', build: 1.06} as any;
BOX.offC = {face: {skin: '#B98559', hair: '#141210', hairStyle: 'short', stubble: 0.2, brows: 0.1}, jacket: '#8DB4CF', shirt: '#8DB4CF', pants: '#26324A', shoes: '#141416', sleeves: 'short', cap: '#22314C', badge: true, belt: '#1A1A1C', pocket: true, build: 1.06} as any;
TOON.insp = {...TOON.offA, build: 1.18} as any;
BOX.insp = {face: {skin: '#C48F64', hair: '#2A2420', hairStyle: 'slick', stubble: 0.8, mustache: true, brows: -0.6}, jacket: '#5F7F99', shirt: '#5F7F99', pants: '#1E2638', shoes: '#0E0E10', sleeves: 'short', cap: '#141C2E', badge: true, belt: '#1A1A1C', pocket: true, build: 1.18} as any;
export const IDS = ['nai', 'offB', 'offC', 'insp'];
