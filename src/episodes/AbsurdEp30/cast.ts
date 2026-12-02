import '../AbsurdEp1/cast';   // the recurring cast: man, officers (offA = the sergeant, now in cell 27 since EP29; offB), judge
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** EP30: the man, offB (the one officer the station has left), Santa (red suit; hat, beard and sack are added in props.tsx — no face),
 *  the judge, the sergeant in cell 27, and a second instance of the man for the closer in a Santa hat (the hat is glued to the head bone). */
TOON.santa = {...TOON.offA, skin: '#E3B796', top: '#C0242C', pants: '#C0242C', shoes: '#141416', build: 1.3} as any;
BOX.santa = {face: {skin: '#E3B796', hair: '#F4F1EA', hairStyle: 'none', stubble: 0, brows: 0}, jacket: '#C0242C', shirt: '#F4F1EA', pants: '#C0242C', shoes: '#141416', sleeves: 'jacket', belt: '#141416', buckle: true, build: 1.35} as any;
TOON.naiS = TOON.nai; BOX.naiS = {...BOX.nai, jacket: '#C0242C', shirt: '#C0242C', pants: '#C0242C', sleeves: 'jacket', belt: '#141416'};
export const IDS = ['nai', 'naiS', 'offA', 'offB', 'santa', 'judge'];
