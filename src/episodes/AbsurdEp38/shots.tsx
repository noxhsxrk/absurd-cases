import {SHOTS} from './data';
import {CamRig, Cast, ShotOut} from '../lifekit/stage';
import {BED_SHOTS} from './bedroom';
import {PRISON_SHOTS} from './prison';

export {CamRig};
/** EP38 คดีโคมไฟทะเล (selling episode: rotating USB projector lamp, sea design). He turns it on before bed, a pod of dolphins swims over his
 *  ceiling: possession of protected wildlife. Marine police drive a boat into the bedroom, net nothing, follow the beam to the lamp, test it in the
 *  evidence room (plug out: gone; plug in: all back = the use beat), and lock it in the dark cell, which is the best room it could get: the whole
 *  block asks to move in. The lamp only does what it does. bedroom.tsx = first half, prison.tsx = evidence room, corridor and cell. */
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {...BED_SHOTS, ...PRISON_SHOTS};
const missing = SHOTS.filter((s) => !SHOT_FN[s.name]).map((s) => s.name); if (missing.length) throw new Error('EP38: no shot for ' + missing.join(', '));
