import React from 'react';
import * as THREE from 'three';
import {handTo} from '../../pov/acting/ik';
import {ev as evS, FPS, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Handcuffs} from '../AbsurdEp1/props';
import {Court} from '../AbsurdEp1/sets';
import {Phone} from '../AbsurdEp16/props';
import {DiningTable, Chair, TBL} from '../AbsurdEp33/props';
import {spicy} from '../AbsurdEp35/props';
import {CamRig, P, mv, near, sm, V3, Cast, ShotOut, hand, hw} from '../lifekit/stage';
import {CourtLife} from '../lifekit/presets';
import {guy as guyAt, walk, add, HP, Judge, GO} from '../lifekit/acts';
import {dir, touch} from '../AffEp2/shots';
import {PM} from '../AbsurdEp1/boxcast';
import {COPS} from './cast';
import {Dorm, roomAt, BX, SmallBox, Charm, Standee, DROP, below, Fig, FIG, HD, TR, Seal, Register, Exhibit, Home, Corridor, BEN, FrontDoor, LOCK, HouseKey, Horn} from './props';

export {CamRig};
/** affiliate EP4 คดีหอพัก 24 ห้อง (a display box of 24 Christmas blind boxes, one key charm in each). He opens one and finds Santa; nobody knows who lives in
 *  the other 23 rooms: running an unlicensed dormitory (เปิดหอพักเถื่อน). A whole company surrounds the box, gets one cuff on it, knocks room by room (a
 *  deer; one stocking) and is so thrilled by every lid that the arrest is forgotten. The court closes the dormitory, all of them must move out, the
 *  officers take them home and put a house key on each ring. The box only does what it does: open a lid, there is a charm inside.
 *  SELLING: the card or the box fronts read in open, rooms, who, charge, accuse, siege→ring, knock, ask, lun, court, want, hero.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  home      EP33 table at the origin (x ±0.45, z ±0.75, top 0.75); the box at DP (0, top, −0.3), print to +z, its card at z −0.387 up to y 1.01.
 *            He sits at (0, −1.0) facing +z, his face over the card. The lens works over the empty front half of the table.
 *            The company: crouched behind the table (z ≤ −0.95), one at each side (x ±0.58).
 *  court     EP1 Court, the box on the dock (0, 1.04, 0.6).   corridor  a bench along x, the officers behind it.   door  an officer's house at night.
 *
 *  LEDGER of the 24 rooms (i = column 0–5 from the viewer's left + 6 × row from the front)
 *   4 = Santa, taken out before frame 0: the hole in the front row, so 23 are left · 2 = the deer · 1 = the stocking · 3, 0, 10, 7 = `lun`
 *   `queue`: 24 charms on the bench (8 kinds from the photos, repeated: the listing promises 24 pieces, not 24 kinds).
 *
 *  TRAPS
 *  1. A charm is 5 cm, the box hand is a mitten: it hangs from the index finger of EP2's `touch`, never in a fist.
 *  2. Red stocking / Santa on the red card vanish: lift them over the card, in front of the green wall.
 *  3. One cuff only (right shoulder of the card) until the court: "จนลืมจับ" needs the other one hanging open in the foreground.
 *  4. Life size: the lens goes in. The product stays left of x 900 px below y 1019 px (TikTok's buttons).
 *  5. Switches sit on a cut (from) or a whole frame (ev). 6. No price anywhere. 7. Tears are the EP35 rig: set for every person in every frame. */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t * FPS >= T(n).from - 1e-6;
const ev = (k: string) => Math.round(evS(k) * FPS) / FPS - 1e-4;
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO & {tears?: number} = {}) => { const g = guyAt(C, id, x, z, yaw, t, o); spicy(g.I, t, o.tears ?? 0, 0); return g; };
const done = (g: {w: THREE.Group}) => { g.w.updateMatrixWorld(true); return <P o={g.w} />; };
/** out of the box in 8 frames, fast first; a spring did it in 2 and the blur drew five charms (the sub-frames) */
const up = (u: number) => { const x = cl(u); return 1 - (1 - x) * (1 - x) * (1 + 0.6 * x); };
/** a swing that starts when the charm comes free */
const sw = (t: number, t0: number, a = 0.35, w = 9) => t < t0 ? 0 : a * Math.exp(-(t - t0) * 1.6) * Math.sin((t - t0) * w) + 0.05 * Math.sin(t * 3.1);
/** hold a small box (p = its bottom) from behind, its print to the lens */
const holdBox = (I: any, sd: 'L' | 'R', p: V3) => { hand(I, sd, add(p, [sd === 'R' ? -0.02 : 0.02, -0.03, -0.055]), 'cup'); I.root.updateMatrixWorld(true); handTo(I, sd, dir(I, [0, 1, 0.1]), dir(I, [sd === 'R' ? 1 : -1, 0, 0]), 1); };

// =====================================================================================================
// HOME
// =====================================================================================================
const TOP = TBL.h; const DP: V3 = [0, TOP, -0.3]; const MAN = {x: 0, z: -1.0};
const at = (i: number): V3 => add(DP, roomAt(i));
const BT = TOP + 0.0015 + BX.h;   // the height of the lids
const SANTA = 4, DEER = 2, SOCK = 1;
const LUN: [number, Fig, number, V3][] = [[3, 'gift', 0.0, [0.03, 1.05, -0.19]], [0, 'claus', 0.08, [-0.125, 1.1, -0.22]], [10, 'snow', 0.16, [0.135, 1.2, -0.26]], [7, 'mitten', 0.24, [-0.055, 1.17, -0.27]]];
const lidAt = (t: number) => (i: number) => { if (from(t, 'court')) return 0; const o = (t0: number) => sm((t - t0) / 0.16); if (i === DEER) return o(ev('lid1')); if (i === SOCK) return o(ev('sock') - 0.28); const l = LUN.find((q) => q[0] === i); return l ? o(ev('lids') - 0.1 + l[2]) : 0; };
const tableSet = (t: number, o: {cuff?: boolean; box?: boolean} = {}) => <><Home t={t} /><DiningTable position={[0, 0, 0]} />
  <Dorm position={DP} t={t} lid={lidAt(t)} gone={(i) => i === SANTA} cuffs={o.cuff ? [0, cl((t - ev('cuff')) / 0.08, 0, 1)] : undefined} />
  {o.box && <SmallBox position={[0.225, TOP, -0.17]} rotation={[0, -0.35, 0]} open={1} />}</>;

// ---- act 1
const SB: V3 = [0.105, 1.0, -0.5];
const ring1 = (t: number): V3 => { const u = sm(t / ev('out')); return [SB[0], lerp(1.15, 1.19, u) + 0.045 * up((t - ev('out')) / 0.2) + 0.003 * Math.sin(t * 5), SB[2]]; };
const act1 = (C: Cast, t: number) => { const seat = <Chair position={[MAN.x, 0, MAN.z - 0.02]} />;
  if (!from(t, 'santa')) { const r = ring1(t); const free = t >= ev('out'); const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face: free ? 'wide' : 'half', look: add(r, [0, -0.07, 0]), rx: 0.08}); holdBox(m.I, 'R', SB); touch(m.I, 'L', r, [0.75, -0.3, -0.35]);
    return <>{tableSet(t)}{seat}{done(m)}<SmallBox position={SB} open={1} /><Charm f="santa" position={r} swing={sw(t, ev('out'))} yaw={-0.05} /></>; }
  if (!from(t, 'rooms')) { const k = sm((t - T('santa').t0) / 0.2); const r: V3 = [0.09, lerp(1.22, 1.265, k), -0.36]; const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face: 'open', look: add(r, [0, -0.06, 0]), rx: 0.12}); touch(m.I, 'L', r, [0.85, -0.25, -0.3]); hand(m.I, 'R', [-0.28, TOP + 0.04, -0.66], 'flat');
    return <>{tableSet(t, {box: true})}{seat}{done(m)}<Charm f="santa" position={r} swing={sw(t, ev('show') - 0.1, 0.25, 7)} /></>; }
  const ph = from(t, 'call'), ch = from(t, 'charge'), pe = sm((t - ev('peek') + 0.2) / 0.3) * (ch ? 0 : 1); const r: V3 = ch ? [0.19, 1.14 + 0.005 * Math.sin(t * 4), -0.56] : [0.2, 1.12, -0.5]; const sh = t > ev('plate') && !ph ? 0.012 * Math.sin(t * 30) * Math.exp(-(t - ev('plate')) * 3) : 0;
  const ct = from(t, 'accuse') && !ph ? t - 1 : t;   // his sitting clip loops at frame 192: a head snap inside `accuse`, moved past its end
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, ct, {sit: true, face: ph ? 'closed' : ch ? (t > ev('plate') - 3 / 30 ? 'shout' : 'angry') : t > ev('peek') - 3 / 30 ? 'half' : 'wide', look: ph ? [0.4, 1.2, 0.5] : ch ? (t > ev('plate') ? [-0.1, 1.08, 0.5] : [0, 0.9, -0.2]) : [0.06 * Math.sin(t * 5), 0.84, -0.26], rx: ph ? 0.04 : ch ? 0.1 : 0.1 + 0.2 * pe}); let ex: React.ReactNode = null;
  touch(m.I, 'L', r, [0.75, -0.25, -0.4]);
  if (ph) { m.w.updateMatrixWorld(true); const k = sm((t - ev('phoneUp')) / 0.2); const p = lerp3([-0.24, TOP + 0.06, -0.62], hw(m.I, [-14, 9, 5]), k); hand(m.I, 'R', add(p, [-0.02, -0.05, 0]), 'cup'); ex = <Phone position={p} rotation={[0, 1.75, -0.12]} />; }
  else if (ch) { const k = sm((t - ev('point') + 0.16) / 0.16); const jab = t > ev('plate') ? 0.025 * Math.max(0, Math.sin((t - ev('plate')) * 15)) : 0; touch(m.I, 'R', lerp3([-0.26, 0.95, -0.62], [-0.1, 0.915 - jab, -0.3], k), [-0.75, 0.5, -0.3]); }
  else hand(m.I, 'R', [-0.26, TOP + 0.04, -0.62], 'flat');
  return <>{tableSet(t, {box: true})}{seat}{done(m)}<Charm f="santa" position={[r[0] + sh, r[1], r[2]]} swing={sw(t, ch ? T('charge').t0 : T('rooms').t0, 0.25, 8) + sh * 8} yaw={-0.15} />{ex}</>; };

// ---- the whole company: sixteen officers and the inspector round one box
const POST = COPS.map((_, i): [number, number] => { const inn = i < 8, n = i % 8; const a = (-0.5 + (n + (inn ? 0.5 : 0.0)) / (inn ? 8 : 7) * (inn ? 1 : 1)) * 5.0; return [Math.sin(a) * (inn ? 0.78 : 1.28), Math.cos(a) * (inn ? 1.08 : 1.6) - 0.12]; });
const siege = (C: Cast, t: number) => { const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face: 'wide', look: [0.5 * Math.sin(t * 6), 1.5, 1]}); const u = sm((t - T('siege').t0) / 0.25); hand(m.I, 'L', lerp3([0.26, 0.8, -0.7], [0.36, 1.5, -0.9], u), 'open'); hand(m.I, 'R', lerp3([-0.26, 0.8, -0.7], [-0.36, 1.5, -0.9], u), 'open');
  return <>{tableSet(t, {box: true})}<Standee f="santa" position={[0.16, TOP, -0.08]} yaw={-0.2} /><Chair position={[MAN.x, 0, MAN.z - 0.02]} />{done(m)}
    {POST.map(([x, z], i) => { const l = Math.hypot(x, z) || 1; const s = (i < 8 ? 2.4 : 2.9) / l; const g = walk([[cl(x * s, -2.7, 2.7), cl(z * s, -2.2, 3.3)], [x, z]], t, ev('rush') + (i % 5) * 0.04, 4.6); const face = Math.atan2(-x, -0.3 - z);
      const c = guy(C, COPS[i], g.x, g.z, g.moving ? g.yaw : face, t, {face: i % 2 ? 'shout' : 'angry', look: [0, 0.9, -0.3], ...(g.moving ? {moving: true, odo: g.odo, loco: 'run'} : {rx: 0.06})}); if (!g.moving) hand(c.I, 'R', lerp3([g.x, 1.25, g.z], [0, 0.95, -0.3], i < 8 ? 0.45 : 0.3), 'point'); return <React.Fragment key={i}>{done(c)}</React.Fragment>; })}</>; };

/** the people round the box from `ring` to `forgot`: [id, x, z, crouch] */
const BACK: [string, number, number, number][] = [[COPS[0], -0.33, -1.1, -0.46], [COPS[1], 0.33, -1.12, -0.44], [COPS[2], -0.62, -1.35, -0.3], [COPS[3], 0.62, -1.38, -0.28], [COPS[4], -0.18, -1.55, -0.2], [COPS[5], 0.18, -1.55, -0.16]];
const crowd = (C: Cast, t: number, o: {face: (i: number) => string; look: V3; hop?: number; rx?: number; skip?: string[]; up?: number}) => <>{BACK.filter((b) => !o.skip?.includes(b[0])).map(([id, x, z, y], i) => { const a = o.up ?? 0;
  const g = guy(C, id, x, z, Math.atan2(-x * 0.8, 0.8), t, {look: o.look, face: o.face(i), y: y + (o.hop ?? 0) * Math.abs(Math.sin(t * 9 + i * 1.3)), rx: o.rx ?? 0.05}); if (a > 0) { const s = x < 0 ? -1 : 1; hand(g.I, s < 0 ? 'R' : 'L', [x + s * 0.2, y + lerp(1.1, 1.82, a) + 0.05 * Math.sin(t * 12 + i * 2), z + 0.12], 'fist'); } return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}</>;
const CUFF: V3 = add(DP, [TR.w / 2 - 0.008, HD.y + HD.h * 404 / 749 - 0.006, HD.z]);
const ring = (C: Cast, t: number) => { const m = guy(C, 'nai', MAN.x, MAN.z - 0.02, 0, t, {sit: true, face: 'wide', look: [0.2, 0.95, -0.2], rx: -0.02}); hand(m.I, 'L', [0.25, 1.36, -0.98], 'open'); hand(m.I, 'R', [-0.25, 1.36, -0.98], 'open');
  const k = sm((t - ev('cuff') + 0.5) / 0.46), b = t > ev('cuff') + 0.12 ? sm((t - ev('cuff') - 0.12) / 0.25) : 0; const i = guy(C, 'insp', 0.56, -0.62, -HP + 0.5, t, {face: 'angry', look: CUFF, y: -0.46, rx: 0.04}); const ih = lerp3(lerp3([0.42, 1.15, -0.2], add(CUFF, [0.125, 0.02, 0.02]), k), [0.36, 1.06, -0.25], b); hand(i.I, 'L', ih, 'fist');
  const on = t > ev('horn') && t < ev('cuff') - 0.2, mg: V3 = [-0.235, 1.13 + (on ? 0.004 * Math.sin(t * 47) : 0), -0.5]; const h = guy(C, COPS[6], -0.4, -0.78, 0.6, t, {face: 'shout', look: [0, 0.95, -0.2], y: -0.44, rx: 0.03}); hand(h.I, 'R', add(mg, [-0.02, -0.15, -0.06]), 'fist');
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0.14, -0.2, 0.4).normalize());
  return <>{tableSet(t, {cuff: true})}{done(m)}{done(i)}{done(h)}<Horn position={mg} quaternion={q} />{t < ev('cuff') && <Handcuffs k={1} position={add(ih, [-0.105, -0.045, 0.02])} rotation={[0, 0.3, 1.25]} size={0.9} />}{crowd(C, t, {skip: [COPS[0]], face: (n) => n % 2 ? 'shout' : 'angry', look: [0, 0.92, -0.3]})}</>; };

// ---- room by room
const kn = (t: number) => Math.max(...['k1', 'k2', 'k3'].map((k) => Math.exp(-Math.pow((t - ev(k)) / 0.055, 2))));
/** the officer at the right-hand end of the table (his LEFT arm is on the lens side) and at the left-hand end (his RIGHT) */
const side = (C: Cast, t: number, s: 1 | -1, id: string, p: V3, back: V3, o: {face?: string; look?: V3; rx?: number; y?: number} = {}) => { const g = guy(C, id, s * 0.57, -0.5, -s * (HP - 0.35), t, {face: o.face ?? 'half', look: o.look ?? p, y: o.y ?? -0.44, rx: o.rx ?? 0.05}); touch(g.I, s > 0 ? 'L' : 'R', p, back); return done(g); };
const chief = (C: Cast, t: number, face: string, look: V3, o: {y?: number; rx?: number} = {}) => done(guy(C, 'insp', 0, -0.98, 0, t, {face, look, y: o.y ?? -0.5, rx: o.rx ?? 0.05}));
const knock = (C: Cast, t: number) => { const p = add(at(DEER), [0.004, BX.h + 0.002 + 0.035 * (1 - kn(t)), 0.006]); return <>{tableSet(t, {cuff: true})}{side(C, t, 1, COPS[7], p, [0.62, 0.75, 0.05], {face: 'angry'})}{chief(C, t, 'half', at(DEER))}{crowd(C, t, {face: () => 'half', look: at(DEER)})}</>; };
const ask = (C: Cast, t: number) => { const k = sm((t - ev('lean')) / 0.5); const p = add(at(DEER), [0.01, BX.h + 0.012, BX.d / 2 - 0.004]); return <>{tableSet(t, {cuff: true})}{side(C, t, 1, COPS[7], lerp3(add(p, [0.05, 0.05, 0.05]), p, k), [0.7, 0.65, 0.0], {face: 'wide'})}{side(C, t, -1, COPS[8], [-0.3, 0.8, -0.12], [-0.8, 0.5, 0.2], {face: 'wide', look: p, rx: 0.03 + 0.05 * k})}
  {chief(C, t, 'wide', p, {rx: 0.02 + 0.07 * k})}{crowd(C, t, {face: () => 'wide', look: p, rx: 0.02 + 0.07 * k})}</>; };
/** a charm pulled out of room i: the ring from the lid up to `to`, free at t0 */
const rise = (t: number, i: number, t0: number, to: V3): V3 => { const a = add(at(i), [0, BX.h + 0.036, 0]); const u = t - t0; return u < 0 ? add(a, [0, 0.03 * sm((u + 0.25) / 0.25), 0]) : lerp3(add(a, [0, 0.03, 0]), to, up(u / 0.27)); };
const deer = (C: Cast, t: number) => { const r = rise(t, DEER, ev('deer') - 0.1, [-0.005, 1.125, -0.2]); return <>{tableSet(t, {cuff: true})}{side(C, t, 1, COPS[7], r, [0.9, -0.12, 0.0], {face: 'wide'})}{chief(C, t, 'wide', r)}{crowd(C, t, {face: (i) => i % 2 ? 'open' : 'wide', look: r})}<Charm f="deer" position={r} swing={sw(t, ev('deer'), 0.3)} /></>; };
const sock = (C: Cast, t: number) => { const r = rise(t, SOCK, ev('sock') - 0.1, [-0.075, 1.2, -0.2]); const q = t > ev('puzzled'), k = sm((t - ev('puzzled')) / 0.25); const look: V3 = add(r, [0, -0.07, 0]);
  const a = guy(C, 'insp', -0.02, -1.0, 0, t, {face: 'half', look: lerp3(look, [-0.05, 0.84, -0.2], k), y: -0.46, rx: 0.04 + 0.05 * k}); const o = guy(C, 'offC', 0.4, -0.86, -0.35, t, {face: q ? 'half' : 'wide', look: lerp3(look, [0.12, 0.98, -0.3], k), y: -0.46, rx: 0.04}); const cp: V3 = [0.1, 1.04, -0.28]; hand(o.I, 'R', add(cp, [0.0, -0.11, -0.05]), 'cup'); hand(o.I, 'L', add(cp, [0.17, -0.2, -0.1]), 'fist');
  return <>{tableSet(t, {cuff: true})}{side(C, t, -1, COPS[8], r, [-0.85, 0.15, -0.1], {face: 'half', look})}{done(a)}{done(o)}<Register position={cp} rotation={[-0.16, -0.2, 0]} n={t > ev('puzzled') - 0.1 ? 3 : 2} />{crowd(C, t, {face: () => 'half', look, skip: [COPS[1]]})}<Charm f="sock" position={r} swing={sw(t, ev('sock'), 0.28)} /></>; };
const lun = (C: Cast, t: number) => { const f = from(t, 'forgot'), up = sm((t - ev('cheer')) / 0.2); const bob = (n: number) => 0.018 * Math.sin(t * 10 + n * 1.7) * up; const R = LUN.map(([i, , d, to], n) => add(rise(t, i, ev('lids') + 0.12 + d, to), [0, bob(n), 0])); const jump = 0.07 * up;
  const hop = (n: number) => jump * Math.abs(Math.sin(t * 9 + n)); const i1 = guy(C, 'insp', 0.0, -0.98, 0, t, {face: 'shout', look: R[0], y: -0.46 + hop(0), rx: 0.04}); touch(i1.I, 'L', R[2], [0.5, 0.1, -0.75]); touch(i1.I, 'R', R[3], [-0.35, 0.1, -0.85]);
  return <>{tableSet(t, {cuff: true})}{!f && side(C, t, 1, COPS[7], R[0], [0.85, 0.05, 0.3], {face: 'shout', y: -0.44 + hop(2)})}{side(C, t, -1, COPS[8], R[1], [-0.85, 0.05, 0.2], {face: 'shout', y: -0.44 + hop(3)})}{done(i1)}{crowd(C, t, {face: (i) => i % 3 ? 'shout' : 'open', look: [0, 1.1, -0.25], hop: jump, up: f ? 1 : up})}
    {LUN.map(([i, g, d], n) => !(f && n === 0) && <Charm key={i} f={g} position={R[n]} swing={sw(t, ev('lids') + 0.12 + d, 0.3) + 0.12 * up * Math.sin(t * 8 + n)} />)}</>; };

// =====================================================================================================
// COURT, CORRIDOR
// =====================================================================================================
const DK: V3 = [0, 1.16, 0.56];   // on a 12 cm stand on the dock, so the notice clears the caption
const court = (C: Cast, t: number) => { const j = Judge(C, t, ev('gavel'), {look: [0, 1.3, 0.6]}); const u = sm((t - ev('seal') + 0.3) / 0.3); const sp = add(DK, [0.0, 0.062, TR.d / 2 + 0.005]); const p = lerp3(add(sp, [0.36, 0.05, 0.06]), sp, u); const away = sm((t - ev('seal') - 0.12) / 0.22);   // the officer brings the notice in by its right-hand edge
  const o = guy(C, 'offC', 0.5, 0.8, -HP - 0.2, t, {face: 'half', look: sp, y: -0.06, rx: 0.04}); hand(o.I, 'L', lerp3(add(p, [0.165, 0.005, 0.035]), add(sp, [0.36, 0.05, 0.2]), away), 'flat');
  return <><Court t={t} />{j.node}<CourtLife t={t} /><pointLight position={[0.4, 2.3, 1.9]} color="#FFE9C8" intensity={2.4} distance={5} decay={1.2} /><mesh position={[0, 1.1, 0.56]} material={PM('#5A3019', 'aff4-stand')} castShadow receiveShadow><boxGeometry args={[0.36, 0.12, 0.24]} /></mesh><Dorm position={DK} t={t} cuffs={[1, 1]} gone={(i) => i === SANTA} />{done(o)}{u > 0 && <Seal position={p} rotation={[0, 0, 0.06]} />}
    <Exhibit position={[-0.53, 1.92, -2.3]} rotation={[0, 0.12, 0]} w={0.58} /></>; };
const ORDER: Fig[] = ['santa', 'deer', 'sock', 'gift', 'claus', 'snow', 'mitten', 'round', 'deer', 'gift', 'santa', 'mitten', 'sock', 'snow', 'round', 'claus', 'gift', 'deer', 'mitten', 'santa', 'claus', 'sock', 'snow', 'round'];
const QX = (i: number) => -0.86 + i * 0.07;
const bench = (gone?: (i: number) => boolean) => <><Corridor />{ORDER.map((f, i) => gone?.(i) ? null : <Standee key={i} f={f} i={i} bag position={[QX(i), BEN.y, 0.02 + 0.012 * Math.sin(i * 2.3)]} yaw={-0.45 + 0.12 * Math.sin(i * 3.7)} />)}
  <Dorm position={[0.98, BEN.y, -0.05]} yaw={-0.75}><Seal position={[0, 0.052, TR.d / 2 + 0.005]} rotation={[0, 0, 0.06]} /></Dorm></>;
const queue = (C: Cast, t: number) => <>{bench()}{[[-0.45, -0.62], [0.1, -0.66], [0.62, -0.6], [1.15, -0.68]].map(([x, z], i) => <React.Fragment key={i}>{done(guy(C, COPS[i], x, z, 0, t, {face: 'half', look: [x - 0.2, 0.66, 0]}))}</React.Fragment>)}</>;
const PX = [QX(9) + 0.0, QX(12), QX(15)];   // the three who stand in front
const SAD: [string, number, number, number][] = [['insp', QX(11) + 0.01, -0.5, -0.62], [COPS[0], QX(11) - 0.33, -0.6, -0.6], [COPS[1], QX(11) + 0.34, -0.6, -0.6], [COPS[4], QX(11) - 0.18, -1.0, -0.42], [COPS[5], QX(11) + 0.2, -1.0, -0.4]];
const pity = (C: Cast, t: number) => { const k = sm((t - ev('pity')) / 0.4); return <>{bench()}{SAD.map(([id, x, z, y], i) => { const sob = 0.016 * Math.abs(Math.sin(t * 10 + i)) * k; const g = guy(C, id, x, z, (QX(11) - x) * 0.5, t, {face: t > ev('pity') + 7 / 30 && i !== 1 ? 'closed' : 'half', look: [lerp(x, QX(11), 0.6), 0.68, 0.05], y: y + sob, rx: 0.06, tears: cl(k * (1.15 - i * 0.04))});
  if (i === 1) hand(g.I, 'R', lerp3([x - 0.24, 0.8, z + 0.2], hw(g.I, [-8, 14, 20]), k), 'flat'); return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}</>; };
const TAKE: [number, string, 'L' | 'R', number][] = [[7, COPS[0], 'R', 0.0], [9, 'insp', 'R', 0.07], [13, 'insp', 'L', 0.12], [15, COPS[1], 'L', 0.03]];
const take = (C: Cast, t: number) => { const ring = (n: number) => { const [i, , , d] = TAKE[n]; const f = ORDER[i]; const a: V3 = [QX(i), BEN.y + below(f) + DROP, 0.03]; const u = t - ev('take') - d; return {a, u, p: u < 0 ? add(a, [0, 0.1 * sm(-u / 0.25), -0.03 * sm(-u / 0.25)]) : add(a, [0.02 * Math.sin(n * 2), 0.17 * up(u / 0.27), 0.02])}; }; const R = TAKE.map((_, n) => ring(n));
  return <>{bench((i) => TAKE.some(([j], n) => j === i && R[n].u >= 0))}
    {SAD.map(([id, x, z, y], i) => { const g = guy(C, id, x, z, (QX(11) - x) * 0.4, t, {face: t > ev('take') + 8 / 30 ? 'open' : 'half', look: [lerp(x, QX(11), 0.5), 0.82, 0.05], y: y + 0.17, rx: 0.1, tears: cl(1 - (t - ev('take')) / 0.5)}); TAKE.forEach(([, who, sd], n) => { if (who === id) touch(g.I, sd, R[n].p, [sd === 'L' ? 0.75 : -0.75, 0.3, -0.5]); }); return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}
    {TAKE.map(([i], n) => R[n].u >= 0 && <Charm key={i} f={ORDER[i]} position={R[n].p} swing={sw(t, ev('take') + TAKE[n][3], 0.3)} />)}</>; };

// ---- the use: a house key on the ring, then in the door
const KP: V3 = [0.0, 1.17, -0.14];
const keyOn = (C: Cast, t: number) => { const on = t >= ev('thread'); const u = sm((t - ev('thread') + 0.34) / 0.34); const kp: V3 = lerp3([-0.1, 1.17, -0.1], add(KP, [0.004, -0.021, 0.004]), u); const bk = sm((t - ev('thread') - 0.06) / 0.25);
  const g = guy(C, COPS[0], 0, -0.6, 0, t, {face: on ? 'open' : 'half', look: add(KP, [0, -0.05, 0]), y: -0.4, rx: 0.05}); touch(g.I, 'L', KP, [0.8, 0.1, -0.35]); touch(g.I, 'R', lerp3(add(kp, [-0.008, -0.002, 0]), [-0.15, 1.13, -0.16], bk), [-0.85, -0.1, -0.3]);
  return <><Corridor />{done(g)}{([[COPS[1], 0.5, -1.15], ['insp', -0.46, -1.2]] as [string, number, number][]).map(([id, x, z]) => <React.Fragment key={id}>{done(guy(C, id, x, z, 0, t, {face: 'open', look: KP, y: -0.3}))}</React.Fragment>)}<Charm f="deer" position={KP} swing={sw(t, on ? ev('thread') : T('key').t0, on ? 0.22 : 0.1)} key_={on ? 1 : 0} />{!on && <HouseKey position={kp} rotation={[0, 0.3, 0.42]} />}</>; };
const DOOR = 1.0;   // rad
const doorShot = (C: Cast, t: number) => { const tu = sm((t - ev('turn')) / 0.2), op = sm((t - ev('door')) / 0.55); const hz = 0.052; const bow: V3 = [LOCK[0], LOCK[1], LOCK[2] + hz];
  const g = guy(C, COPS[0], 0.04, 0.36, Math.PI + 0.25, t, {face: 'open', look: add(bow, [0, -0.06, 0])}); const rel = sm((t - ev('door') + 0.02) / 0.2); touch(g.I, 'L', lerp3(add(bow, [0.013, 0.006 - 0.012 * tu, 0.004]), [-0.2, 0.98, 0.2], rel), [0.75, 0.25, 0.6]);
  return <><FrontDoor open={op * DOOR / 1.25}><group position={[LOCK[0], LOCK[1], LOCK[2] + hz + 0.004]} rotation={[0, 0, -tu * HP]}><HouseKey position={[0, 0, 0]} rotation={[HP, 0, 0]} /></group><Charm f="deer" position={[LOCK[0], LOCK[1] + 0.004, LOCK[2] + hz - 0.002]} yaw={lerp(-0.15, 0.55, op)} swing={sw(t, ev('turn'), 0.3, 8) + (t > ev('door') ? 0.35 * Math.exp(-(t - ev('door')) * 1.5) * Math.sin((t - ev('door')) * 8) : 0)} /></FrontDoor>{done(g)}</>; };

// =====================================================================================================
// THE END: his own new box
// =====================================================================================================
const BK = 0.07; const DH: V3 = [0, TOP + BK, -0.3]; const TAKEN = [4, 14, 15, 16, 19, 20, 21, 22];
const PICK = 3;
const HANG: [Fig, number, boolean][] = [['mitten', -0.124, true], ['round', -0.034, true], ['snow', 0.045, true], ['santa', 0.108, true], ['sock', -0.093, false], ['gift', -0.034, false], ['deer', 0.028, false], ['claus', 0.085, false]];
const last = (C: Cast, t: number) => { const he = from(t, 'hero'); const pk = sm((t - ev('pick')) / 0.4), pl = add(DH, roomAt(PICK)); const box: V3 = add(pl, [0.075 * pk, 0.2 * pk, 0.01 * pk]); const ear = t > ev('shake') ? 0.012 * Math.sin((t - ev('shake')) * 34) : 0;
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face: he ? (t > ev('lid2') ? 'wide' : 'open') : 'open', look: he ? add(box, [0, 0.08, 0]) : [-0.1, 1.1, 0.6], rx: he ? 0.14 : 0.04}); m.w.updateMatrixWorld(true); let ex: React.ReactNode = null;
  if (!he) { const p = add(hw(m.I, [-19, 4, 9]), [ear * 0.5, ear, 0]); holdBox(m.I, 'R', p); ex = <SmallBox position={p} rotation={[0, 0.15, ear * 6]} />; const r: V3 = [0.185, 1.2, -0.56]; touch(m.I, 'L', r, [0.75, -0.25, -0.4]); ex = <>{ex}<Charm f="santa" position={r} swing={sw(t, T('want').t0, 0.25, 8)} key_={1} /></>; }
  else { const h = sm((t - ev('pick') + 0.35) / 0.35); const gp = add(box, [0.0, 0.0, 0]); if (h > 0.98) holdBox(m.I, 'L', gp); else hand(m.I, 'L', lerp3([0.27, TOP + 0.05, -0.66], add(gp, [0.02, -0.03 + 0.09 * (1 - h), -0.055]), h), 'cup'); hand(m.I, 'R', [-0.27, TOP + 0.04, -0.66], 'flat'); }
  return <><Home t={t} /><DiningTable position={[0, 0, 0]} /><Chair position={[MAN.x, 0, MAN.z - 0.02]} /><mesh position={[DH[0], TOP + BK / 2, DH[2]]} material={PM('#C79A5C', 'aff4-blk')} castShadow receiveShadow><boxGeometry args={[0.31, BK, 0.185]} /></mesh>
    <Dorm position={DH} t={t} gone={(i) => TAKEN.includes(i) || (he && i === PICK)} />{he && <SmallBox position={box} open={sm((t - ev('lid2')) / 0.5) * 0.8} />}{done(m)}{ex}
    {HANG.filter(([f]) => he || f !== 'santa').map(([f, x, hi], i) => <Charm key={f} f={f} position={add(DH, [x, hi ? BX.h + 0.004 : TR.lip + 0.004, TR.d / 2 + (hi ? 0.012 : 0.016)])} yaw={0.12 * Math.sin(t * 1.7 + i)} swing={0.07 * Math.sin(t * 3.2 + i * 1.3)} />)}</>; };

// =====================================================================================================
const HB = {color: '#5E7F75'};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // frame 0: Santa is already half out of his room
  open: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [-0.06, 1.2, 0.72], look: [0.02, 0.99, -0.55], fov: 48}, lt, {arrive: 0, push: 0.1}), bg: HB}),
  peel: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.03, 1.2, 0.1], look: [0.07, 1.15, -0.5], fov: 46}, lt, {arrive: 0.02, push: 0.1, shake: near(t, [ev('out')], 0.08) ? 0.003 : 0}), bg: HB}),
  santa: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.06, 1.235, 0.0], look: [0.05, 1.2, -0.36], fov: 50}, lt, {arrive: 0.04, push: 0.1}), bg: HB}),
  rooms: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.015, 1.23, 0.13], look: [0.01, 0.83, -0.3], fov: 60}, lt, {arrive: 0.03, push: 0.09}), bg: HB}),
  who: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.07, 0.9, 0.24], look: [0.01, 1.03, -0.5], fov: 56}, lt, {arrive: 0.03, push: 0.1}), bg: HB}),
  charge: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.16, 1.18, 0.6], look: [0.0, 1.03, -0.6], fov: 50}, lt, {arrive: 0.05, push: 0.08}), bg: HB}),
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); return {node: act1(C, t), cam: mv({pos: [-0.1, 0.95, 0.5], look: [0.0, 1.17, -0.65], fov: 64 - 6 * z}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: HB}; },
  call: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [-0.5, 1.24, 0.42], look: [0.04, 1.08, -0.8], fov: 50}, lt, {arrive: 0.05, push: 0.1}), bg: HB}),
  siege: (t, lt, C) => ({node: siege(C, t), cam: mv({pos: [-0.15, 3.75, 1.75], look: [0, 0.75, -0.25], fov: 56}, lt, {arrive: 0.02, push: 0.1, shake: 0.004}), bg: HB}),
  ring: (t, lt, C) => ({node: ring(C, t), cam: mv({pos: [0.0, 1.12, 0.66], look: [0.0, 1.0, -0.4], fov: 54}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('cuff')], 0.1) ? 0.008 : 0}), bg: HB}),
  knock: (t, lt, C) => ({node: knock(C, t), cam: mv({pos: [-0.1, 1.08, 0.34], look: [0.0, 0.97, -0.35], fov: 50}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('k1'), ev('k2'), ev('k3')], 0.05) ? 0.003 : 0}), bg: HB}),
  ask: (t, lt, C) => ({node: ask(C, t), cam: mv({pos: [0.0, 1.12, 0.5], look: [0.0, 1.03, -0.5], fov: 54}, lt, {arrive: 0.03, push: 0.12}), bg: HB}),
  deer: (t, lt, C) => ({node: deer(C, t), cam: mv({pos: [-0.02, 1.08, 0.3], look: [-0.005, 1.03, -0.28], fov: 50}, lt, {arrive: 0.03, push: 0.09, shake: near(t, [ev('deer')], 0.07) ? 0.004 : 0}), bg: HB}),
  sock: (t, lt, C) => ({node: sock(C, t), cam: mv({pos: [0.02, 1.16, 0.5], look: [0.02, 1.05, -0.35], fov: 53}, lt, {arrive: 0.03, push: 0.05}), bg: HB}),
  lun: (t, lt, C) => ({node: lun(C, t), cam: mv({pos: [0.0, 1.14, 0.56], look: [0.0, 1.04, -0.4], fov: 54}, lt, {arrive: 0.03, push: 0.1, shake: near(t, [ev('cheer')], 0.15) ? 0.008 : 0}), bg: HB}),
  forgot: (t, lt, C) => ({node: lun(C, t), cam: mv({pos: [0.34, 0.95, 0.1], look: [0.08, 1.0, -0.6], fov: 56}, lt, {arrive: 0.03, push: 0.06}), bg: HB}),
  court: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.03, 1.42, 1.36], look: [0.0, 1.16, -0.6], fov: 52}, lt, {arrive: 0.015, push: 0.05, shake: near(t, [ev('gavel'), ev('seal')], 0.1) ? 0.007 : 0}), bg: {color: '#3A2A1E'}}),
  queue: (t, lt, C) => { const x = 0.17 * lt; return {node: queue(C, t), cam: mv({pos: [-1.04 + x, 0.755, 0.235], look: [-0.5 + x, 0.652, 0.0], fov: 42}, lt, {arrive: 0, push: 0}), bg: {color: '#D9CBAE'}}; },
  pity: (t, lt, C) => ({node: pity(C, t), cam: mv({pos: [QX(11), 0.79, 0.64], look: [QX(11), 0.735, -0.5], fov: 66}, lt, {arrive: 0.03, push: 0.05}), bg: {color: '#D9CBAE'}}),
  take: (t, lt, C) => ({node: take(C, t), cam: mv({pos: [QX(11), 1.0, 0.68], look: [QX(11), 0.89, -0.3], fov: 64}, lt, {arrive: 0.03, push: 0.07}), bg: {color: '#D9CBAE'}}),
  key: (t, lt, C) => ({node: keyOn(C, t), cam: mv({pos: [0.0, 1.2, 0.3], look: [0.0, 1.15, -0.14], fov: 50}, lt, {arrive: 0.03, push: 0.09, shake: near(t, [ev('thread')], 0.06) ? 0.002 : 0}), bg: {color: '#D9CBAE'}}),
  // the lens goes through the doorway with the charm
  door: (t, lt, C) => { const a = -sm((t - ev('door')) / 0.55) * DOOR; const lx = LOCK[0] - 0.45, lz = LOCK[2] + 0.05; const c: V3 = [0.45 + lx * Math.cos(a) + lz * Math.sin(a), LOCK[1], -lx * Math.sin(a) + lz * Math.cos(a)]; const k = -a / DOOR, w = cl(lt / 1.25);   // w: a slow drift round the lock before the door moves; x stays inside the jambs (−0.455) all the way
    return {node: doorShot(C, t), cam: mv({pos: add(c, lerp3([lerp(-0.2, -0.05, w), lerp(0.14, 0.04, w), 0.43], [-0.17, 0.05, 0.4], k)), look: add(c, lerp3([0.015, -0.045, 0], [-0.04, -0.035, 0], k)), fov: 44}, lt, {arrive: 0.03, push: 0.09}), bg: {color: '#2A3552'}}; },
  want: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [-0.05, 1.2, 0.76], look: [0.0, 0.905, -0.5], fov: 53}, lt, {arrive: 0.03, push: 0.045}), bg: HB}),
  hero: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [0.056 - 0.018 * lt, 1.0, 0.52], look: [0.02, 0.905, -0.25], fov: 50}, lt, {arrive: 0.02, push: 0.02}), bg: HB}),
};
void [FIG, PX];
