import React from 'react';
import * as THREE from 'three';
import {handTo} from '../../pov/acting/ik';
import {ev as evS, FPS, SHOTS, lerp3, cl, lerp} from './data';
import {CamRig, P, mv, near, sm, V3, Cast, ShotOut, hand, hw, hdir, bw, DAY, SKY} from '../lifekit/stage';
import {VillageLife} from '../lifekit/presets';
import {guy as guyAt, add, HP, walk, arm, GO} from '../lifekit/acts';
import {Village} from '../AbsurdEp8/village';
import {Bedroom} from '../AbsurdEp1/sets';
import {Handcuffs} from '../AbsurdEp1/props';
import {PoliceCar} from '../AbsurdEp7/props';
import {Phone} from '../AbsurdEp16/props';
import {dir, touch} from '../AffEp2/shots';
import {FrontDoor} from '../AffEp4/props';
import {LT, SG, COPS} from './cast';
import {Jar, JAR, glam, cheekK, Dab, pips, Tag, Dresser, DR, Station, DESK, Outside} from './props';

export {CamRig};
/** affiliate EP6 คดีดาวเต็มแก้ม (glitter gel no. 22 in a clear square jar: pink four-point stars and pale flakes in clear gel). He dabs it on and his
 *  cheek is full of stars, more than on a policeman's shoulder: wearing rank without the right (ประดับยศโดยไม่มีสิทธิ์). The police come to his door,
 *  see his face and salute before they catch themselves, then put the cuffs on the jar. On the way back the lieutenant dabs some on, the sergeant
 *  follows, the whole station fights over the jar; now everybody has the same stars and nobody can give an order.
 *  The gel only does what it does: dabbed on, the stars stay on the skin. SELLING: the jar's top (the listing's own photo) reads in open, charge,
 *  accuse, cuff, sneak, follows, grab, want, hero (+ the listing photo on the station's board).
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  bed      EP1 Bedroom (x ±2.1, z ±2.2), EP9's dresser on the east wall: top DR (1.82, 0.95, −0.6), x 1.57…2.07. He stands at (1.2, −0.6) facing +x
 *           (yaw π/2): his LEFT is world −z, his RIGHT is +z. The lens works over the dresser, looking −x: the bed and the window are behind him.
 *  door     AffEp4 FrontDoor: the wall in the plane z 0, the door x ±0.45 hinged at +0.45, swings in. He stands inside at (−0.12, −0.6) facing +z;
 *           the lieutenant outside at (−0.14, 0.95), the sergeant behind his left shoulder at (0.36, 1.5), both facing −z.
 *  street   EP8 Village, the road along x. The patrol car parked at (−0.3, 2.3) nose to +x; the lieutenant at (0.55, 3.7) facing +z (the lens),
 *           the sergeant at the car door (−0.6, 3.1) with his back to him. The fence (z 5.6) is behind the lens.
 *  station  props.Station: the counter across the origin (top DESK.y), the sign on the north wall (z −3). People stand in front of it (z > 0.4), facing +z.
 *
 *  TRAPS
 *  1. A star is 6 mm: it only reads in a close shot. Every beat that needs the stars is framed on faces, never wide.
 *  2. Pink on pink vanishes: the jar is never in front of a face or a hand, always in front of a shirt, the wood or the wall.
 *  3. The box hand is a mitten: a dab is AffEp2's `touch` (an index finger), the mitten lying away from the face so the cheek stays in view.
 *  4. Who has stars when: he from frame 0 (left cheek full, right cheek while he dabs) · the lieutenant's LEFT cheek from `ltDab` · the sergeant's from
 *     `sgtDab` · both cheeks of those two from `station` · everybody from `equal`. `guy` sets it for every person in every frame.
 *  5. The cuff: round the jar from `cuff` to the end. One jar only, no lid, no applicator, no count of stars anywhere.
 *  6. Shoulder boards on the lieutenant only (two stars each); nobody else has any, so "more than on a policeman's shoulder" can be counted by eye.
 *  7. The jar's top stays left of x 900 px below y 1019 px and above the caption (y 1395). Switches sit on a cut (from) or a whole frame (ev). */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t * FPS >= T(n).from - 1e-6;
const ev = (k: string) => Math.round(evS(k) * FPS) / FPS - 1e-4;
const done = (g: {w: THREE.Group}) => { g.w.updateMatrixWorld(true); return <P o={g.w} />; };
/** every person comes through here: `g` = stars on the cheeks, one number or [right, left] */
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO & {g?: number | [number, number]} = {}) => { const r = guyAt(C, id, x, z, yaw, t, o); const g = o.g ?? 0;
  if (Array.isArray(g)) glam(r.I, t, g[0], g[1]); else glam(r.I, t, g); if (id === LT) pips(r.I); r.w.updateMatrixWorld(true); return r; };
/** the middle of someone's face in the world (after he is posed) */
const faceOf = (I: any): V3 => hw(I, [0, 13, 13.5]);
/** carry something standing on an open palm (AffEp2) */
const palm = (I: any, sd: 'L' | 'R', p: V3, fwd: V3 = [0, 0, 1]) => { hand(I, sd, [p[0] - fwd[0] * 0.075, p[1] - 0.024, p[2] - fwd[2] * 0.075], 'flat'); I.root.updateMatrixWorld(true); handTo(I, sd, dir(I, fwd), dir(I, [sd === 'R' ? -fwd[2] : fwd[2], 0, sd === 'R' ? fwd[0] : -fwd[0]]), 1); };
/** a point on someone's cheek (side −1 = his right) in the head's cm: x from the nose outwards */
const onCheek = (I: any, side: number, x: number, y: number, off = 0.5): V3 => hw(I, [side * x, y, 1.5 + 12 - (y - 13.5) / 25 - 0.414 * x + off]);
/** a finger laying the gel on: u 0…1 runs from the nose outwards in a zigzag. Returns the fingertip and how much of the cheek is done. */
const sweep = (u: number) => { const x = 3.0 + 5.2 * cl(u), y = 10.6 + 2.2 * Math.sin(cl(u) * Math.PI * 2.5); return {x, y, k: cheekK(x - 0.4)}; };
/** dab with the index finger of `sd` on the same side's cheek */
const dabOn = (I: any, sd: 'L' | 'R', u: number) => { const s = sd === 'R' ? -1 : 1; const w = sweep(u); const p = onCheek(I, s, w.x, w.y); touch(I, sd, p, hdir(I, [s * 0.8, -0.5, 0.45])); return {p, k: w.k}; };
/** the cuffs on a jar standing at p: one ring round it, the other lying out along `yaw`. drop 0…1 = still coming down */
const CR = 1.15;
const JarCuffs: React.FC<{p: V3; drop?: number; yaw?: number; swing?: number}> = ({p, drop = 0, yaw = 0, swing = 0}) => { const r = 0.024 * CR;
  return <group position={[p[0], p[1] + JAR.h * 0.55 + drop * 0.07, p[2]]} rotation={[0, yaw, swing]}><Handcuffs k={1} position={[-r * 1.45, 0, 0]} rotation={[HP, 0, 0]} size={CR} /></group>; };

// =====================================================================================================
// BEDROOM
// =====================================================================================================
const MAN: [number, number] = [1.2, -0.6];
const J0: V3 = [1.68, DR[1], -0.5];                 // the jar on the dresser
const room = (t: number) => <><Bedroom st={{t, lamp: 0, day: 1}} /><Dresser /></>;
/** how much of his RIGHT cheek is on at t (the left one is full from frame 0) */
const dabU = (t: number) => cl(lerp(0.12, 1, (t - 0) / ev('full')));
const act1 = (C: Cast, t: number) => { const ph = from(t, 'call') ? 'call' : from(t, 'charge') ? 'point' : from(t, 'cheek') ? 'admire' : 'dab';
  const u = dabU(t); const turn = ph === 'admire' ? -0.12 + 0.17 * (t - T('cheek').t0) : 0;
  const face = ph === 'dab' ? 'half' : ph === 'admire' ? (t > ev('admire') + 0.7 ? 'wide' : 'open') : ph === 'point' ? (t > ev('plate') - 3 / 30 ? 'shout' : 'angry') : 'open';
  const look: V3 = ph === 'point' ? (from(t, 'accuse') ? [2.1, 1.55, -0.6] : J0) : ph === 'call' ? [2.1, 1.5 + 0.12 * Math.sin((t - T('call').t0) * 5), -0.2 + 0.25 * (t - T('call').t0)] : [2.1, 1.5 - 0.02, -0.6 + turn];
  const m = guy(C, 'nai', MAN[0], MAN[1], HP, t, {face, look, g: [ph === 'dab' ? sweep(u).k : 1, 1]});
  let ex: React.ReactNode = null; let jar: V3 = J0, tilt = 0; const JH: V3 = add(faceOf(m.I), [0.3, -0.225, -0.02]);   // held up under his chin, its top to the lens
  if (ph === 'dab') { const d = dabOn(m.I, 'R', u); jar = JH; tilt = 1.05; hand(m.I, 'L', [JH[0] - 0.07, JH[1] - 0.07, JH[2] - 0.02], 'cup'); ex = <Dab position={d.p} k={1 - u * 0.8} t={t} />; }
  else if (ph === 'admire') { const k = sm((t - T('cheek').t0) / 0.3); jar = lerp3(JH, [1.58, 1.2, -0.66], k); tilt = lerp(1.05, 0.5, k); hand(m.I, 'L', [jar[0] - 0.07, jar[1] - 0.07, jar[2] - 0.02], 'cup'); hand(m.I, 'R', [1.42, 1.1, -0.3], 'open'); }
  else if (ph === 'point') { const j = t > ev('plate') ? 0.03 * Math.max(0, Math.sin((t - ev('plate')) * 14)) : 0.014 * (1 + Math.sin((t - ev('point')) * 13)); const k = sm((t - ev('point') + 0.2) / 0.2); touch(m.I, 'R', lerp3([1.45, 1.15, -0.35], [J0[0] - 0.04, J0[1] + 0.022 + j, J0[2]], k), [-0.85, 0.45, 0.15]); hand(m.I, 'L', [1.4, 1.0, -0.85], 'fist'); }
  else { const k = sm((t - ev('phoneUp')) / 0.2); const p = lerp3([1.45, 1.1, -0.3], hw(m.I, [-14, 9, 5]), k); hand(m.I, 'R', add(p, [0, -0.05, 0]), 'cup'); ex = <Phone position={p} rotation={[0, -1.4 + HP + Math.PI, 0.12]} />; hand(m.I, 'L', [1.4, 1.0, -0.85], 'flat'); }
  return <>{room(t)}{done(m)}<Jar position={jar} rotation={[0, 0, -tilt]} />{ex}</>; };

// =====================================================================================================
// THE DOOR
// =====================================================================================================
const DM: [number, number] = [-0.12, -0.6], DL: [number, number] = [-0.14, 0.95], DS: [number, number] = [0.36, 1.5];
const JD: V3 = [-0.02, 1.2, -0.14];                // the jar on his palm in the doorway
/** a salute: the flat right hand at the cap's brim, the elbow out. k 0…1 */
const salute = (I: any, k: number, q = 0) => { if (k <= 0.01) return; const p = hw(I, [-12.5 + q, 24.5 + q * 0.6, 8]); const rest = hw(I, [-24, -30, 6]); arm(I, 'R', lerp3(rest, p, k), 'flat', [-1, 0.15, -0.25]); };
const sal = (t: number, d = 0) => sm((t - ev('snap') - d + 0.1) / 0.1) * (1 - sm((t - ev('drop') - d * 4) / 0.2));
const doorK = (t: number) => sm((t - ev('doorOpen') + 0.42) / 0.56);   // already ajar and moving on the cut: a shut door is a flat green frame that reads as a held one
const doorScene = (C: Cast, t: number, o: {cuffs?: boolean} = {}) => { const cf = from(t, 'cuff'), rec = from(t, 'recover');
  const m = guy(C, 'nai', DM[0], DM[1], 0, t, {face: cf ? 'wide' : t > ev('snap') ? 'wide' : 'open', look: cf ? JD : [DL[0], 1.55, DL[1]], g: 1});
  if (cf) palm(m.I, 'L', [JD[0], JD[1], JD[2]], [0, 0, 1]);
  const l = guy(C, LT, DL[0], DL[1], Math.PI, t, {face: cf ? 'angry' : rec ? (t > ev('drop') + 14 / 30 ? 'angry' : 'closed') : t > ev('snap') - 4 / 30 ? 'wide' : 'angry', look: cf ? JD : [DM[0], 1.55, DM[1]]});
  salute(l.I, sal(t), 0.7 * Math.sin(t * 41));
  const s = guy(C, SG, DS[0], DS[1], Math.PI + 0.12, t, {face: t > ev('snap') - 3 / 30 && t < ev('drop') + 0.5 ? 'wide' : 'angry', look: [DM[0] + (t > ev('snap') && !rec ? 0.5 * Math.sin((t - ev('snap')) * 7) : 0), 1.55, DM[1]]});
  salute(s.I, sal(t, 0.07), 0.7 * Math.sin(t * 37 + 1));
  let ex: React.ReactNode = null;
  if (cf) { const d = 1 - sm((t - ev('cuff') + 0.3) / 0.3); const r = 0.024 * CR; hand(l.I, 'L', [JD[0] + r * 2.9 + 0.05, JD[1] + JAR.h * 0.55 + 0.03 + d * 0.07, JD[2] + 0.06], 'fist'); ex = <><Jar position={JD} rotation={[0, 0.25, 0]} /><JarCuffs p={JD} drop={d} yaw={Math.PI + (t > ev('cuff') ? 0.3 * Math.exp(-(t - ev('cuff')) * 3) * Math.sin((t - ev('cuff')) * 15) : 0)} /></>; }
  else if (rec) { const k = sm((t - ev('drop') - 0.1) / 0.3); const p: V3 = lerp3([DL[0] - 0.3, 1.05, DL[1] - 0.1], [DL[0] - 0.02, 1.47, DL[1] - 0.2], k); hand(l.I, 'L', add(p, [0, 0.04, 0.03]), 'fist');
    ex = <group position={p} rotation={[0, 0, 0.5 * Math.sin((t - ev('drop')) * 7) * Math.exp(-(t - ev('drop') - 0.4) * 1.2)]}><Handcuffs k={1} position={[0, -0.024 * CR * 1.45, 0]} rotation={[0, 0, HP]} size={CR} /></group>; }
  return <><FrontDoor open={doorK(t) * 0.92} /><Outside t={t} /><PoliceCar t={t} position={[1.5, 0, 6.2]} yaw={0} />{done(m)}{done(l)}{done(s)}{ex}</>; };

// =====================================================================================================
// THE STREET: the way back
// =====================================================================================================
const SL: [number, number] = [0.55, 3.7], SS0: [number, number] = [-0.6, 3.1], SS1: [number, number] = [0.14, 3.28];
const street = (t: number) => <><Village /><VillageLife t={t} traffic={false} dog={false} />{DAY([0, 0, 3])}<PoliceCar t={t} position={[-2.0, 0, 2.3]} yaw={0} /></>;
const ltU = (t: number) => cl((t - ev('ltDab')) / 0.6), sgU = (t: number) => cl((t - ev('sgtDab')) / 0.6);
const wayBack = (C: Cast, t: number) => { const fol = from(t, 'follows'), see = t > ev('see');
  const JP: V3 = fol ? [0.33, 1.47, 3.9] : [0.56, 1.49, 3.96];   // the jar on the lieutenant's right palm
  const peek = t > ev('peek') && t < ev('peek') + 0.5;
  const l = guy(C, LT, SL[0], SL[1], fol ? 0.1 : 0, t, {face: fol ? 'open' : peek ? 'half' : t > ev('ltDab') + 0.5 ? 'open' : 'half', look: fol ? [0.2, 1.55, 5.2] : peek ? [-1.5, 1.4, 2.6] : [0.6, 1.2, 5.2], g: [0, cheekK(sweep(ltU(t)).x - 0.4) * (ltU(t) > 0 ? 1 : 0)]});
  palm(l.I, 'R', JP, fol ? [-0.35, 0, 0.94] : [-0.2, 0, 1]);
  let ex: React.ReactNode = null;
  if (!fol && t > ev('ltDab') - 0.5) { const u = ltU(t); if (t < ev('ltDab')) { const k = sm((t - ev('ltDab') + 0.5) / 0.3); touch(l.I, 'L', lerp3([0.85, 1.1, 3.9], [JP[0], JP[1] + JAR.h + 0.004, JP[2]], k), [0.5, 0.7, 0.3]); }
    else { const d = dabOn(l.I, 'L', u); ex = <Dab position={d.p} k={1 - u * 0.8} t={t} />; } }
  else hand(l.I, 'L', [0.86, 1.0, 3.75], 'flat');
  const sx = fol ? SS1 : SS0;
  const s = guy(C, SG, sx[0], sx[1], fol ? 0.12 : see ? 0.9 : Math.PI, t, {face: fol ? (t > ev('sgtDab') + 16 / 30 ? 'open' : 'half') : see ? 'wide' : 'half', look: fol ? (t < ev('sgtDab') ? JP : [0.4, 1.55, 5.2]) : see ? [SL[0], 1.6, SL[1]] : [-0.9, 1.1, 2.3], g: [fol && sgU(t) > 0 ? cheekK(sweep(sgU(t)).x - 0.4) : 0, 0]});
  if (fol) { const u = sgU(t); if (t < ev('sgtDab')) { const k = sm((t - ev('sgtDab') + 0.4) / 0.25); touch(s.I, 'R', lerp3([-0.1, 1.1, 3.55], [JP[0], JP[1] + JAR.h + 0.004, JP[2]], k), [-0.5, 0.7, -0.5]); }
    else { const d = dabOn(s.I, 'R', u); ex = <Dab position={d.p} k={1 - u * 0.8} t={t} />; } }
  else if (!see) hand(s.I, 'R', [-0.78, 1.0, 2.8], 'flat');
  return <>{street(t)}{done(l)}{done(s)}<Jar position={JP} rotation={[0, 0.3, 0]} /><JarCuffs p={JP} yaw={Math.PI + 0.4} />{ex}</>; };

// =====================================================================================================
// THE STATION
// =====================================================================================================
const shoulder = (C: Cast, t: number) => { const k = sm((t - ev('glance') + 0.3) / 0.7);   // a slow look down at his own stars: a quick one turned the chest under the lens and blurred into two boards
  const l = guy(C, LT, -0.35, 1.0, 0.1 * Math.sin((t - T('shoulder').t0) * 1.3), t, {face: t > ev('glance') ? 'open' : 'half', look: lerp3([0.3, 1.55, 4], [0.42, 1.42, 2.4], k)});
  const s = guy(C, SG, 0.75, -0.75, -0.3, t, {face: 'half', look: [0, 1.4, 3]});
  return <><Station t={t} />{done(l)}{done(s)}</>; };
/** the jar comes in: the two of them (stars on) walk up to the counter; the five behind it look up, then come round it */
const BEHIND: [number, number][] = [[-1.25, -0.75], [-0.62, -0.95], [0.05, -0.75], [0.68, -0.95], [1.3, -0.75]];
const RING: [number, number, number][] = [[-0.46, 1.78, 1.25], [0.46, 1.78, -1.25], [-0.4, 1.12, 0.5], [0.4, 1.12, -0.5], [-0.78, 1.45, 1.4]];   // x, z, yaw round the lieutenant
const GL: [number, number] = [0, 1.5];
const jarUp = (t: number): V3 => [0.02 + 0.035 * Math.sin(t * 17), 1.9 + 0.02 * Math.sin(t * 23 + 1), 1.72 + 0.02 * Math.sin(t * 13)];
const arrive = (C: Cast, t: number) => { const up = sm((t - T('station').t0) / 0.5); const JP: V3 = [0.2, lerp(1.3, 1.62, up), 2.05];
  const l = guy(C, LT, 0.1, 2.4, Math.PI, t, {face: 'open', look: [0, 1.5, -0.8], g: 1}); palm(l.I, 'R', JP, [0, 0, -1]); hand(l.I, 'L', [-0.2, 1.0, 2.35], 'flat');
  const s = guy(C, SG, -0.55, 2.75, Math.PI - 0.15, t, {face: 'open', look: [0, 1.5, -0.8], g: 1});
  return <><Station t={t} />{done(l)}{done(s)}<Jar position={JP} rotation={[0, 0.2, 0]} /><JarCuffs p={JP} yaw={0.5} />
    {COPS.map((id, i) => { const [x, z] = BEHIND[i]; const side = x < 0 ? -1 : 1; const w = walk([[x, z], [side * 1.25, z], [side * 1.25, 0.9], [side * 0.5, 1.6]], t, ev('rush') + i * 0.04, 4.2);
      const g = guy(C, id, w.x, w.z, w.moving ? w.yaw : 0, t, {face: t > ev('rush') - 0.2 ? 'wide' : 'half', look: JP, ...(w.moving ? {moving: true, odo: w.odo, loco: 'run'} : {})}); return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}</>; };
const scramble = (C: Cast, t: number) => { const J = jarUp(t);
  const l = guy(C, LT, GL[0], GL[1], 0, t, {face: 'shout', look: add(J, [0, 0.2, 0.3]), g: 1}); arm(l.I, 'R', [J[0] - 0.02, J[1] - 0.03, J[2] - 0.075], 'flat', [-1, -0.2, 0.4]); l.I.root.updateMatrixWorld(true); handTo(l.I, 'R', dir(l.I, [0, 0.15, 1]), dir(l.I, [-1, 0, 0]), 1);
  hand(l.I, 'L', [0.3, 1.25, 1.75], 'open');
  const s = guy(C, SG, 0.05, 1.02, 0, t, {face: 'shout', look: J, g: 1}); arm(s.I, 'L', [J[0] + 0.17, J[1] - 0.1 + 0.03 * Math.sin(t * 19), J[2] - 0.2], 'open', [1, 0.2, -0.3]); arm(s.I, 'R', [J[0] - 0.2, J[1] - 0.16 + 0.03 * Math.sin(t * 21 + 2), J[2] - 0.22], 'open', [-1, 0.2, -0.3]);
  return <><Station t={t} />{done(l)}{done(s)}<Jar position={J} rotation={[0.25, 0.3 * Math.sin(t * 9), 0]} /><JarCuffs p={J} yaw={Math.PI * 0.5} swing={0.5 * Math.sin(t * 11)} />
    {COPS.map((id, i) => { const [x, z, yaw] = RING[i]; const sd = x < 0 ? 'L' : 'R'; const g = guy(C, id, x + 0.02 * Math.sin(t * 14 + i), z, yaw, t, {face: i % 2 ? 'shout' : 'wide', look: J});
      const reach = 0.82 + 0.1 * Math.sin(t * 15 + i * 2.1); const sh: V3 = [x, 1.42, z]; const to = lerp3(sh, [J[0] + (x < 0 ? -0.07 : 0.07), J[1] - 0.05, J[2] + (z > 1.5 ? 0.06 : -0.06)], reach);
      arm(g.I, sd === 'L' ? 'R' : 'L', to, 'open', [x < 0 ? -1 : 1, 0.3, 0.2]); return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}</>; };
/** everybody in a row, the same stars on every cheek */
const ROW: [string, number, number][] = [[COPS[0], -0.52, 1.0], [SG, -0.26, 1.3], [LT, 0, 1.0], [COPS[1], 0.26, 1.3], [COPS[2], 0.52, 1.0]];
const rowShot = (C: Cast, t: number, cam: V3) => <><Station t={t} />{ROW.map(([id, x, z]) => { const g = guy(C, id, x, z, 0, t, {face: 'half', look: cam, g: 1}); return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}</>;
/** nobody can order anybody: he points, he points back, the third points at both */
const TRI: [string, number, number, number][] = [[LT, 0, 0.85, 0], [SG, -0.44, 1.5, 1.15], [COPS[0], 0.44, 1.5, -1.15]];
const pointAt = (I: any, sd: 'L' | 'R', fromP: V3, to: V3, k: number, rest: V3) => { const d = new THREE.Vector3(to[0] - fromP[0], to[1] - fromP[1], to[2] - fromP[2]).normalize(); const tip: V3 = [fromP[0] + d.x * 0.62, fromP[1] + d.y * 0.62 + 0.02, fromP[2] + d.z * 0.62];
  touch(I, sd, lerp3(rest, tip, k), [-d.x, -d.y + 0.05, -d.z]); };
const standoff = (C: Cast, t: number) => { const k1 = sm((t - ev('order1') + 0.1) / 0.14), k2 = sm((t - ev('order2') + 0.1) / 0.14), k3 = sm((t - ev('order3') + 0.1) / 0.14); const jab = (t0: number) => t > t0 ? 0.03 * Math.exp(-(t - t0) * 5) * Math.sin((t - t0) * 30) + 0.025 * Math.sin((t - t0) * 11) : 0;
  const H = (i: number): V3 => [TRI[i][1], 1.5, TRI[i][2]]; const p1 = t > ev('order1') - 1 / 30, p2 = t > ev('order2') - 1 / 30, p3 = t > ev('order3') - 1 / 30;
  const l = guy(C, LT, TRI[0][1], TRI[0][2], 0.2 * k1, t, {face: p1 && !p2 ? 'shout' : p2 ? 'wide' : 'angry', look: p3 ? H(2) : H(1), g: 1});
  pointAt(l.I, 'R', [TRI[0][1] - 0.2, 1.4, TRI[0][2]], add(H(1), [0, -0.1 + jab(ev('order1')), 0]), k1, [-0.3, 1.0, 1.0]);
  const s = guy(C, SG, TRI[1][1], TRI[1][2], TRI[1][3], t, {face: p2 ? 'shout' : p1 ? 'wide' : 'half', look: p3 ? H(2) : H(0), g: 1});
  pointAt(s.I, 'R', [TRI[1][1], 1.4, TRI[1][2] + 0.2], add(H(0), [0, -0.1 + jab(ev('order2')), 0]), k2, [-0.4, 1.0, 1.75]);
  const c = guy(C, COPS[0], TRI[2][1], TRI[2][2], TRI[2][3], t, {face: p3 ? 'shout' : 'half', look: p3 ? H(0) : H(1), g: 1});
  pointAt(c.I, 'L', [TRI[2][1], 1.4, TRI[2][2] + 0.2], add(H(0), [0, -0.1 + jab(ev('order3')), 0]), k3, [0.4, 1.0, 1.75]); pointAt(c.I, 'R', [TRI[2][1], 1.4, TRI[2][2] - 0.2], add(H(1), [0, -0.12, 0.1]), k3, [0.5, 1.0, 1.3]);
  return <><Station t={t} />{done(l)}{done(s)}{done(c)}</>; };
/** the counter at the end: the cuffed jar and its tag; fingers come for it from behind the counter */
const JC: V3 = [0.02, DESK.y, 0.1];
const FING: [string, number, number, number][] = [[COPS[1], -0.36, 0.0, 0.5], [COPS[3], 0.3, 1.1, 0.33], [COPS[4], 0.7, 2.3, 0.6]];   // id, x, phase, how far the fingertip stops from the jar
const counter = (C: Cast, t: number, heroK: number) => { const sc = cl((t - ev('scoop') + 0.3) / 0.3), up = sm((t - ev('scoop')) / 0.35); const well: V3 = [JC[0], JC[1] + JAR.h + 0.003, JC[2]];
  let dab: React.ReactNode = null;
  const fing = FING.map(([id, x, ph, stop], i) => { const g = guy(C, id, x, -0.62, 0, t, {face: 'open', look: add(JC, [0, 0.1, 0]), g: 1, rx: 0.2});
    if (i === 1) { const tip: V3 = heroK > 0 ? lerp3(add(well, [0.09, 0.09, 0.0]), add(well, [0.048, 0.022 + 0.01 * Math.sin(t * 2.2), 0.012]), sm(heroK * 1.6)) : lerp3(lerp3(add(well, [0.02, 0.12, -0.08]), well, sm(sc)), add(well, [0.05, 0.1, -0.03]), up);
      touch(g.I, 'R', tip, heroK > 0 ? [0.85, 0.4, -0.3] : [0.5, 0.7, -0.45]); if (heroK <= 0 && t > ev('scoop')) dab = <Dab position={add(tip, [0, -0.004, 0])} t={t} />; }
    else { const cr = 0.5 + 0.5 * Math.sin(t * 1.9 + ph); const tip: V3 = [JC[0] + (x - JC[0]) * (stop + 0.22 * (1 - cr)), JC[1] + 0.03 + 0.03 * (1 - cr), JC[2] - 0.1 - 0.12 * (1 - cr)]; touch(g.I, x < JC[0] ? 'R' : 'L', tip, [(x - JC[0]) * 1.2, 0.55, -0.7]); }
    return <React.Fragment key={id}>{done(g)}</React.Fragment>; });
  return <><Station t={t} />{fing}<Jar position={JC} rotation={[0, 0.12, 0]} /><JarCuffs p={JC} yaw={Math.PI - 0.5} /><Tag position={[JC[0] - 0.012, DESK.y, JC[2] - 0.075]} rotation={[0, 0.06, 0]} s={0.85} />{dab}</>; };

// =====================================================================================================
const stub = (t: number, lt: number, C: Cast): ShotOut => ({node: act1(C, t), cam: mv({pos: [2.0, 1.5, -0.6], look: [1.2, 1.4, -0.6], fov: 50}, lt, {arrive: 0, push: 0}), bg: {color: '#BFD6E4'}});
const RB = {color: '#BFD6E4'}, DB = {color: '#BFD6E4'}, SB = {color: '#CBD5DC'};   // DB: the door by day, like the bedroom before it and the street after it
const WRITTEN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // frame 0: his finger is on his cheek, the stars already on the other one, the jar's top to the lens under his chin
  open: (t, lt, C) => { const n = act1(C, t), F = faceOf(C.nai); return {node: n, cam: mv({pos: add(F, [0.8, -0.1, 0.05]), look: add(F, [0, -0.17, 0]), fov: 54}, lt, {arrive: 0, push: 0.1}), bg: RB}; },
  dab: (t, lt, C) => { const I = C.nai; const n = act1(C, t); return {node: n, cam: mv({pos: hw(I, [-10, 12.5, 46]), look: hw(I, [-5.2, 11.2, 12]), fov: 38}, lt, {arrive: 0.02, push: 0.08}), bg: RB}; },
  cheek: (t, lt, C) => { const n = act1(C, t), F: V3 = [1.335, faceOf(C.nai)[1], -0.6]; return {node: n, cam: mv({pos: add(F, [0.44, 0.0, 0.05 - 0.035 * lt]), look: add(F, [0, -0.02, 0]), fov: 44}, lt, {arrive: 0, push: 0.12}), bg: RB}; },
  shoulder: (t, lt, C) => { const n = shoulder(C, t), S = bw(C[LT], 'Bip01_L_UpperArm'); return {node: n, cam: mv({pos: add(S, [0.2 + 0.04 * lt, 0.5, 0.5]), look: add(S, [-0.1, 0.06, 0]), fov: 32}, lt, {arrive: 0, push: 0.16}), bg: SB}; },
  charge: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [1.75 + 0.05 * lt, 1.13 - 0.02 * lt, -0.2 - 0.03 * lt], look: [J0[0] - 0.03, J0[1] + 0.012, J0[2]], fov: 38}, lt, {arrive: 0, push: 0.2}), bg: RB}),
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); const n = act1(C, t), F: V3 = [1.335, faceOf(C.nai)[1], -0.6]; return {node: n, cam: mv({pos: add(F, [0.66 + 0.02 * Math.sin(lt * 2.2), -0.38, -0.03]), look: add(F, [-0.1, -0.04, 0]), fov: 56 - 8 * z - 3 * lt}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: RB}; },
  call: (t, lt, C) => { const n = act1(C, t), F = faceOf(C.nai); return {node: n, cam: mv({pos: add(F, [0.6, -0.02, 0.42 - 0.05 * lt]), look: add(F, [0, -0.03, 0.05]), fov: 46}, lt, {arrive: 0.05, push: 0.2}), bg: RB}; },
  door: (t, lt, C) => { const n = doorScene(C, t), F = faceOf(C.nai); return {node: n, cam: mv({pos: [F[0] + 0.09 - 0.09 * sm(lt / 0.5), F[1] + 0.03, 0.76 - 0.24 * sm(lt / 0.9)], look: add(F, [0.02 * Math.sin(lt * 2.5), -0.02, 0]), fov: 46 - 2.5 * lt}, lt, {arrive: 0, push: 0.14, shake: t < ev('doorOpen') - 0.12 ? 0.008 : 0}), bg: DB}; },
  salute: (t, lt, C) => { const n = doorScene(C, t), y = faceOf(C[LT])[1]; return {node: n, cam: mv({pos: [-0.1 + 0.06 * lt, y - 0.06, -0.32], look: [0.08, y - 0.12, 1.1], fov: 56 - 2.5 * lt}, lt, {arrive: 0.03, push: 0.16, shake: near(t, [ev('snap')], 0.1) ? 0.008 : 0}), bg: DB}; },
  recover: (t, lt, C) => { const n = doorScene(C, t), y = faceOf(C[LT])[1]; return {node: n, cam: mv({pos: [-0.32, y - 0.08, 0.12], look: [-0.1, y - 0.16, 0.95], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: DB}; },
  cuff: (t, lt, C) => ({node: doorScene(C, t), cam: mv({pos: [0.2 + 0.03 * lt, JD[1] + 0.19, 0.16], look: [JD[0] + 0.01, JD[1] + 0.01, JD[2]], fov: 36}, lt, {arrive: 0.02, push: 0.24, shake: near(t, [ev('cuff')], 0.08) ? 0.004 : 0}), bg: DB}),
  back: (t, lt, C) => ({node: wayBack(C, t), cam: mv({pos: [1.15, 1.62, 5.3], look: [0.1, 1.42, 3.4], fov: 44}, lt, {arrive: 0.03, push: 0.08}), bg: SKY}),
  sneak: (t, lt, C) => { const n = wayBack(C, t), F: V3 = [SL[0], faceOf(C[LT])[1], SL[1] + 0.135]; return {node: n, cam: mv({pos: add(F, [0.3, -0.02, 0.72]), look: add(F, [0, -0.09, 0]), fov: 46}, lt, {arrive: 0.03, push: 0.1}), bg: SKY}; },
  sees: (t, lt, C) => { const n = wayBack(C, t), y = faceOf(C[LT])[1]; return {node: n, cam: mv({pos: [1.3, y - 0.06, 4.5], look: [0.0, y - 0.13, 3.4], fov: 40}, lt, {arrive: 0.03, push: 0.1}), bg: SKY}; },
  follows: (t, lt, C) => { const n = wayBack(C, t), y = faceOf(C[LT])[1]; return {node: n, cam: mv({pos: [0.5, y - 0.06, 4.95], look: [0.3, y - 0.13, 3.5], fov: 44}, lt, {arrive: 0.03, push: 0.08}), bg: SKY}; },
  station: (t, lt, C) => ({node: arrive(C, t), cam: mv({pos: [0.5, 1.8, 4.6], look: [0, 1.45, 0], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: SB}),
  grab: (t, lt, C) => ({node: scramble(C, t), cam: mv({pos: [0.06, 2.62, 2.55], look: [0, 1.72, 1.62], fov: 50}, lt, {arrive: 0.02, push: 0.06, shake: 0.006}), bg: SB}),
  equal: (t, lt, C) => { const x = -0.09 + 0.15 * lt; const cam: V3 = [x, 1.66, 2.5 - 0.06 * lt]; return {node: rowShot(C, t, cam), cam: {pos: cam, look: [x, 1.635, 1.1], fov: 46}, bg: SB}; },
  order: (t, lt, C) => ({node: standoff(C, t), cam: mv({pos: [0.04 - 0.08 * lt, 1.64, 3.7], look: [0, 1.5, 1.2], fov: 46}, lt, {arrive: 0.02, push: 0.15, shake: near(t, [ev('order1'), ev('order2'), ev('order3')], 0.08) ? 0.005 : 0}), bg: SB}),
  want: (t, lt, C) => ({node: counter(C, t, 0), cam: mv({pos: [JC[0] + 0.09 - 0.05 * lt, JC[1] + 0.19, JC[2] + 0.3], look: [JC[0], JC[1] + 0.005, JC[2]], fov: 40}, lt, {arrive: 0.03, push: 0.18}), bg: SB}),
  hero: (t, lt, C) => { const a = -0.26 + 0.2 * lt, R = 0.225; return {node: counter(C, t, lt / 2.8), cam: mv({pos: [JC[0] + R * Math.sin(a), JC[1] + 0.135, JC[2] + R * Math.cos(a)], look: [JC[0], JC[1] + 0.014, JC[2] - 0.008], fov: 46}, lt, {arrive: 0.02, push: 0.045}), bg: SB}; },
};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = Object.fromEntries(SHOTS.map((s) => [s.name, WRITTEN[s.name] ?? stub]));
void [lerp, Tag];
