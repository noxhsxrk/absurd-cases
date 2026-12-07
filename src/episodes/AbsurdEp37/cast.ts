import '../AbsurdEp1/cast';   // the recurring cast: man (nai), officers, the judge and the twelve commandos (cmd1…)
import '../AbsurdEp32/cast';  // offC and the inspector (insp)
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
import {TOWN} from '../lifekit/people';
/** EP37: the man, his wife (mia: new — shoulder-length hair, a terracotta top so the white shirt reads on her chest), four commandos who
 *  raid the bedroom (cmd1–4), officers offB and offC, the inspector, the judge, and six townsfolk in the court gallery. */
export const SWAT = ['cmd1', 'cmd2', 'cmd3', 'cmd4'];
export const GALLERY = TOWN.slice(0, 6);
const SKIN = '#DDB088', HAIR = '#1E1614', TOP = '#C8553D', LEG = '#3A4660';
TOON.mia = {skin: SKIN, hair: HAIR, hairStyle: 'long', top: TOP, pants: LEG, shoes: '#2A2A2E', outfit: 'shirt', female: true, build: 0.9} as any;
BOX.mia = {face: {skin: SKIN, hair: HAIR, hairStyle: 'short', stubble: 0}, jacket: TOP, shirt: TOP, pants: LEG, shoes: '#2A2A2E', sleeves: 'short', build: 0.9, hairLong: true, skirt: LEG} as any;
export const IDS = ['nai', 'mia', ...SWAT, 'offB', 'offC', 'insp', 'judge', ...GALLERY];
