import React from 'react';
import * as THREE from 'three';
import {handTo} from '../../pov/acting/ik';
import {ev as evS, FPS, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Handcuffs, Van} from '../AbsurdEp1/props';
import {Court} from '../AbsurdEp1/sets';
import {BusStop} from '../AbsurdEp8/props';
import {Village} from '../AbsurdEp8/village';
import {Phone} from '../AbsurdEp16/props';
import {Tape} from '../AbsurdEp35/props';
import {Sweat, Cone, Thermo} from '../AbsurdEp40/props';
import {CamRig, P, prop, mv, near, sm, V3, Cast, ShotOut, DAY, SKY, hand, hw, headFr, loc} from '../lifekit/stage';
import {VillageLife, CourtLife} from '../lifekit/presets';
import {guy, walk, add, HP, Judge} from '../lifekit/acts';
import {CUS} from './cast';
import {Fan, FAN_H, OUTLET, BUTTON, Air, BlownHair, VanSkin, StopSkin, Barrier, XRay, BELT, TUN, GreyTray, Theory, Monitor, Caliper, Plinth, Bail, OrderPhone, Parcel} from './props';

export {CamRig};
/** affiliate EP2 คดีพัดลมจิ๋ว (S1 MINI hand fan, 8.9 cm). At a hot bus stop he switches on a tiny fan; the air fills his face: false declaration
 *  (สำแดงเท็จ: a small thing that declares small and blows big). Customs seal off the bus stop, X-ray it for the big one inside, find only it,
 *  measure 8.9 cm, test it (the use beat) and the whole post queues up. The court grants bail, very cheap; the whole post fights to bail it out.
 *  He is still hot, so he taps the basket. The fan only does what it does: press, the display lights, air comes out of the ring.
 *  SELLING: the fan's front reads in open, click, tiny, charge, accuse, belt, only, measure, number, court, bail, mine.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  street  EP8 Village: road along x (z ±3), footpath z −4.6 (top 0.12). Bus stop at STOP, its front to the road (+z). He sits at the origin of S():
 *          S(x, y, z) is measured from his seat, so his hands work at y ≈ 1.05, z ≈ 0.4 and his face is at y ≈ 1.25, z ≈ 0.15.
 *          The X-ray stands on the road at XP; the belt runs to +x, the lens is on the +z side, so the sealed-off bus stop is behind it.
 *  court   EP1 Court: the judge at z −3.25, the dock top at (0, 1.04, 0.6).
 *
 *  TRAPS
 *  1. The ring and the panel face the same way: while it blows at a face the lens sees its side. The front reads before and after.
 *  2. The bus stop roof (y 2.64) hides him from any high lens: the cordon is shot from under it.
 *  3. The shared Van and BusStop carry other stories' lettering: VanSkin / StopSkin go over them, always with the same position.
 *  5. The fan is life size (8.9 cm): close() moves the lens in on it. Hard switches sit on a cut (from) or on a whole frame (ev + n / 30).
 *  4. No price anywhere: the bail sheet has a stamp, the order page only the photo and a basket (rules 7 and 13). */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t * FPS >= T(n).from - 1e-6;   // frames, not the rounded t0 (see shotAt)
/** events on whole 30 fps frames: a pose that switches inside a frame is averaged by the motion blur into a ghost. Offsets used in a switch are n / 30 too. */
const ev = (k: string) => Math.round(evS(k) * FPS) / FPS - 1e-4;
const ff = (t: number) => Math.floor(t * FPS + 1e-6) / FPS;   // the 30 fps frame t is in
/** the lens moved in on pv (k = 1 / 1.35: what was framed for the fan drawn 1.35× fills the same part of the picture) */
const close = (pv: V3, pos: V3, look: V3, k = 1 / 1.35) => ({pos: lerp3(pv, pos, k), look: lerp3(pv, look, k)});
const STOP: V3 = [-3, 0.12, -4.65];
const S = (x: number, y: number, z: number): V3 => [STOP[0] + x, 0.15 + y, STOP[2] - 0.5 + z];
const XP: V3 = [-3, 0, -0.3];
const X = (x: number, y: number, z: number): V3 => [XP[0] + x, y, XP[2] + z];

/** a point of the fan (its own metres) when it stands at p turned by r → world */
const onFan = (p: V3, r: V3, q: V3): V3 => { const v = new THREE.Vector3(...q).applyEuler(new THREE.Euler(...r)); return [p[0] + v.x, p[1] + v.y, p[2] + v.z]; };
export const dir = (I: any, d: V3) => loc(I, d).sub(loc(I, [0, 0, 0])).normalize();
/** hold the fan from behind: the palm on its back, fingers up, the thumb round the side */
const hold = (I: any, sd: 'L' | 'R', p: V3, r: V3) => { hand(I, sd, onFan(p, r, [0, -0.07, -0.044]), 'cup'); I.root.updateMatrixWorld(true); const up = new THREE.Vector3(0, 1, 0.12).applyEuler(new THREE.Euler(...r)), sideW = new THREE.Vector3(sd === 'R' ? 1 : -1, 0, 0).applyEuler(new THREE.Euler(...r)); handTo(I, sd, dir(I, [up.x, up.y, up.z]), dir(I, [sideW.x, sideW.y, sideW.z]), 1); };
/** carry it standing on an open palm */
const palm = (I: any, sd: 'L' | 'R', p: V3, fwd: V3 = [0, 0, 1]) => { hand(I, sd, [p[0] - fwd[0] * 0.075, p[1] - 0.024, p[2] - fwd[2] * 0.075], 'flat'); I.root.updateMatrixWorld(true); handTo(I, sd, dir(I, fwd), dir(I, [sd === 'R' ? -fwd[2] : fwd[2], 0, sd === 'R' ? fwd[0] : -fwd[0]]), 1); };
/** the box hand is a mitten (13 cm, no fingers): give it an index finger, its tip 19 cm from the wrist */
const index = (I: any, sd: 'L' | 'R') => prop(I, 'aff2-index' + sd, `Bip01_${sd}_Hand`, () => { let h: any; I.bones[`Bip01_${sd}_Hand`].traverse((o: any) => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (Math.abs(b.max.x - b.min.x - 13) < 0.1) h = o; }); const m = h.clone(); m.scale.set(7 / 13, 2.1 / 3.6, 2.2 / 8.5); const g = new THREE.Group(); m.position.set(0, 0, 0); g.add(m); return g; }, [15.5, 0, sd === 'L' ? 2.6 : -2.6], [0, 0, 0]);
/** that fingertip on a world point; the hand lies back along `back`. Three passes: the finger is off the hand's axis, so the rest of the miss is added */
export const touch = (I: any, sd: 'L' | 'R', p: V3, back: V3) => { const b = new THREE.Vector3(...back).normalize(); const f = index(I, sd); let w: V3 = [p[0] + b.x * 0.19, p[1] + b.y * 0.19, p[2] + b.z * 0.19];
  for (let n = 0; n < 3; n++) { hand(I, sd, w, 'point'); I.root.updateMatrixWorld(true); handTo(I, sd, dir(I, [-b.x, -b.y, -b.z]), null, 1); I.root.updateMatrixWorld(true); const tip = f.localToWorld(new THREE.Vector3(3.5, 0, 0)); w = [w[0] + p[0] - tip.x, w[1] + p[1] - tip.y, w[2] + p[2] - tip.z]; } };
export const press = (t: number, t0: number) => 0.05 * (1 - Math.exp(-Math.pow((t - t0) / 0.09, 2)));   // how far the finger is off the button

// =====================================================================================================
// STREET
// =====================================================================================================
const street = (t: number) => <><Village clear={[-12.5, 4.5]} /><VillageLife t={t} traffic={false} dog={false} />{DAY(STOP)}
  <BusStop position={STOP} clock="14:00" /><StopSkin position={STOP} /><Thermo position={[STOP[0] - 1.05, 1.95, STOP[2] - 0.53]} temp={39} s={0.75} /></>;

type Pose = {p: V3; r: V3; on: number};
const ON1 = (t: number) => sm((t - ev('press')) / 0.3);
/** act 1: where the fan is and how fast it runs */
const fan1 = (t: number): Pose => { const on = ON1(t);
  if (!from(t, 'tiny')) return {p: S(-0.04, 1.07 + 0.004 * Math.sin(t * 3), 0.5), r: [-0.08, -0.32, 0], on};
  if (!from(t, 'wind')) return {p: S(-0.04, 1.11 + 0.006 * Math.sin(t * 3), 0.54), r: [0, -0.15 + 0.25 * sm((t - ev('stand')) / 0.8), 0], on};
  if (!from(t, 'charge')) { const k = sm((t - T('wind').t0) / 0.14); return {p: S(-0.02, 1.12 + 0.006 * Math.sin(t * 4), lerp(0.5, 0.47, k)), r: [-0.04, lerp(2.3, Math.PI, k), 0], on}; }
  if (from(t, 'call')) return {p: S(0.07, 1.07 + 0.005 * Math.sin(t * 3), 0.42), r: [0, 0.6, 0], on: 1};   // in the frame beside the phone
  return {p: S(-0.14, 1.14 + 0.005 * Math.sin(t * 3), 0.55), r: [0, -0.16, 0], on: 1}; };
const wet = (t: number) => from(t, 'wind') && !from(t, 'van') ? 1 - sm((t - ev('blow') - 0.1) / 0.5) : 1;
const man1 = (C: Cast, t: number) => { const f = fan1(t); const ph = from(t, 'call'); const ch = from(t, 'charge'); const wd = from(t, 'wind') && !ch; const bl = wd ? sm((t - ev('blow')) / 0.15) : 0;
  const face = ph ? 'closed' : ch ? (t > ev('plate') - 3 / 30 ? 'shout' : 'angry') : wd ? (t > ev('blow') + 2 / 30 ? 'closed' : 'wide') : from(t, 'tiny') ? 'half' : 'half';
  // + 10 / 30 in the call: his 16 s idle clip loops at frame 192.5, a head snap inside that shot; this moves it before the cut
  const m = guy(C, 'nai', S(0, 0, 0)[0], S(0, 0, 0)[2], 0, ph ? t + 10 / 30 : t, {sit: true, y: 0.15, face, look: ph ? S(0.6, 1.25, 1.4) : wd ? add(f.p, [0, 0.12, 0]) : add(f.p, [0, 0.06, 0]), rx: wd ? -0.06 * bl : 0.06});
  let ex: React.ReactNode = null;
  if (from(t, 'tiny') && !wd && !ch) { palm(m.I, 'R', f.p); hand(m.I, 'L', S(0.24, 0.66, 0.36), 'flat'); } else hold(m.I, 'R', f.p, f.r);
  if (!from(t, 'tiny')) touch(m.I, 'L', add(onFan(f.p, f.r, BUTTON), [press(t, ev('press')) * 0.3, 0, press(t, ev('press'))]), [0.75, -0.25, 0.45]);
  else if (wd) hand(m.I, 'L', S(0.24, 0.66, 0.36), 'flat');
  else if (ph) { m.w.updateMatrixWorld(true); const k = sm((t - ev('phoneUp')) / 0.2); const p = lerp3(S(0.25, 0.8, 0.4), hw(m.I, [14, 9, 5]), k); hand(m.I, 'L', add(p, [0.02, -0.05, 0]), 'cup'); ex = <Phone position={p} rotation={[0, -1.75, 0.12]} />; }
  else if (ch) { const k = sm((t - ev('point') + 0.16) / 0.16), j = t > ev('plate') ? 0.02 * Math.max(0, Math.sin((t - ev('plate')) * 16)) : 0; const tip = onFan(f.p, f.r, [0.034 - j, 0.045, 0.015]); touch(m.I, 'L', lerp3(S(0.24, 0.8, 0.45), tip, k), [0.95, -0.1, 0.1]); }
  m.w.updateMatrixWorld(true); const w = wet(t);
  return <><P o={m.w} />{w > 0.05 && <Sweat I={m.I} t={t} n={Math.round(9 * w)} />}{wd && <><BlownHair fr={headFr(m.I)} t={t} k={bl} /><Air a={onFan(f.p, f.r, OUTLET)} b={hw(m.I, [0, 14, 13])} t={t} k={bl} /></>}<Fan position={f.p} rotation={f.r} t={t} on={f.on} />{ex}</>; };
const act1 = (C: Cast, t: number) => <>{street(t)}{man1(C, t)}</>;

// ---- the customs arrive: the van stops across the bus stop, they come round both ends of it
const vanX = (t: number) => { const u = cl((t - T('van').t0) / (ev('brake') - T('van').t0)); return lerp(3.6, -2.75, 1 - (1 - u) * (1 - u)); };
const vanShot = (C: Cast, t: number) => { const p: V3 = [vanX(t), 0, -1.55]; const dip = t > ev('brake') ? 0.02 * Math.exp(-(t - ev('brake')) * 6) * Math.cos((t - ev('brake')) * 22) : 0.012;
  return <>{street(t)}<Van t={t} position={p} yaw={Math.PI} roll={dip} /><VanSkin position={p} yaw={Math.PI} />
    {CUS.slice(0, 6).map((id, i) => { const l = i % 2 ? 1 : -1; const n = Math.floor(i / 2); const path = (u: number) => walk([[p[0] + l * 2.75, -1.2 - n * 0.1], [-2.75 + l * 1.5, -2.85], [-2.75 + l * [0.24, 0.5, 0.78][n], [-3.2, -3.0, -2.85][n]]], u, ev('jump') + n * 0.06, 7.5); const g = path(t); if (t < ev('jump')) return null; g.moving = path(ff(t)).moving;
      const m = guy(C, id, g.x, g.z, g.moving ? g.yaw : Math.PI, t, {look: S(0, 1.1, 0.3), face: 'shout', ...(g.moving ? {moving: true, odo: g.odo, loco: 'run'} : {})}); if (!g.moving) { hand(m.I, l > 0 ? 'L' : 'R', [g.x - l * 0.1, 1.35, g.z - 0.45], 'point'); m.w.updateMatrixWorld(true); } return <P key={id} o={m.w} />; })}</>; };
// ---- sealed off: barriers, tape, eight officers and the man with his hands up
const RING: [number, number, number][] = [[-0.6, 0.1, 1], [0.6, 0.1, 0.9], [-0.78, 0.65, 0.75], [0.78, 0.65, 0.8], [-0.86, 1.25, 0.45], [0.88, 1.25, 0.5]];
const BARS: [number, number, number][] = [[-0.5, 1.45, 0.12], [0.52, 1.42, -0.12], [-1.3, 1.0, 1.0], [1.3, 1.0, -1.0]];
const bars = (t: number, k = 1) => <>{BARS.map(([x, z, yaw], i) => <Barrier key={i} position={[STOP[0] + x, 0, S(0, 0, z)[2]]} yaw={yaw} k={k < 1 ? cl(pop((t - ev('barrier') + 0.12 - i * 0.05) / 0.3), 0, 1.04) : 1} />)}</>;
const cordon = (C: Cast, t: number) => { const u = sm((t - T('cordon').t0) / 0.2); const fp: V3 = S(0, 1.16, 0.4), r: V3 = [0, 0.05, 0];
  const m = guy(C, 'nai', S(0, 0, 0)[0], S(0, 0, 0)[2], 0, t, {sit: true, y: 0.15, face: 'wide', look: S(0.2 * Math.sin(t * 6), 1.3, 2)}); palm(m.I, 'R', fp); hand(m.I, 'L', lerp3(S(0.25, 0.8, 0.4), S(0.36, 1.5, 0.12), u), 'open'); m.w.updateMatrixWorld(true);
  return <>{street(t)}<P o={m.w} /><Sweat I={m.I} t={t} n={8} /><Fan position={fp} rotation={r} t={t} on={1} />{bars(t, 0)}
    {RING.map(([x, z, d], i) => { const p = S(x, 0, z); const g = guy(C, CUS[i], p[0], p[2], Math.atan2(-x, 0.35 - z), t, {y: p[2] < -4 ? 0.12 : 0, look: fp, face: i % 2 ? 'angry' : 'shout', rx: 0.08}); hand(g.I, x < 0 ? 'L' : 'R', lerp3([p[0], 1.25, p[2]], fp, 0.45 * d), 'point'); g.w.updateMatrixWorld(true); return <P key={i} o={g.w} />; })}
    {[[S(-1.25, 0.72, 1.55), S(1.25, 0.72, 1.55)]].map(([a, b], i) => <Tape key={i} a={a} b={b} k={cl((t - ev('tape')) / 0.3)} />)}<Cone position={[STOP[0] - 1.0, 0, -3.0]} /><Cone position={[STOP[0] + 1.05, 0, -3.0]} /></>; };

// ---- the customs post: X-ray, caliper, test
const post = (t: number, o: {run?: number; beam?: number; lift?: number} = {}) => <>{street(t)}{bars(t)}<XRay position={XP} t={t} run={o.run ?? 0} beam={o.beam ?? 0} lift={o.lift} /></>;
const cuffs = (p: V3, r: V3, k = 1) => <Handcuffs k={k} position={onFan(p, r, [0, 0.0126, 0.027])} rotation={r} size={0.63} />;
const beltX = (t: number) => from(t, 'only') ? lerp(0.5, 0.86, sm((t - T('only').t0) / 0.45)) : -1.02 + Math.max(0, t - ev('belt')) * 0.5;
const belt = (C: Cast, t: number) => { const x = beltX(t); const p = X(x, BELT + 0.013, 0.02), r: V3 = [0, -0.2, 0]; const c = guy(C, 'cus1', XP[0] - 1.05, XP[2] - 0.72, 0.1, t, {look: p, face: 'half', rx: 0.12}); const let_ = sm((t - ev('belt')) / 0.2); hand(c.I, 'R', lerp3(add(p, [-0.21, 0.07, -0.06]), X(-1.3, 1.15, -0.4), let_), 'flat'); hand(c.I, 'L', lerp3(add(p, [0.2, 0.07, -0.1]), X(-0.85, 1.15, -0.4), let_), 'flat'); c.w.updateMatrixWorld(true);
  const d = guy(C, 'cus2', XP[0] - 0.5, XP[2] - 0.78, -0.35, t, {look: p, face: 'angry', rx: 0.1}); hand(d.I, 'R', lerp3(X(-0.6, 1.1, -0.4), add(p, [0.05, 0.26, -0.12]), 0.7), 'point'); d.w.updateMatrixWorld(true);
  return <>{post(t, {run: Math.max(0, t - ev('belt')) * 0.5})}<GreyTray position={X(x, BELT, 0)} /><Fan position={p} rotation={r} t={t} />{cuffs(p, r, pop((t - ev('cuff') + 0.05) / 0.2))}<P o={c.w} /><P o={d.w} /></>; };
const scan = (C: Cast, t: number) => { const pp = X(0.02, 2.02 + 0.008 * Math.sin(t * 5), -0.32); const c = guy(C, 'cchief', XP[0], XP[2] - 0.74, 0, t, {look: X(0.1, 1.3, 0.8), face: 'shout'}); hand(c.I, 'R', add(pp, [-0.2, -0.2, -0.04]), 'fist'); hand(c.I, 'L', add(pp, [0.2, -0.2, -0.04]), 'fist'); c.w.updateMatrixWorld(true);
  return <>{post(t, {run: t * 0.5, beam: t > ev('scan') ? 0.75 + 0.25 * Math.sin(t * 40) : 0})}<P o={c.w} /><Theory position={pp} rotation={[-0.06, 0, 0.02 * Math.sin(t * 4)]} />
    {([['cus3', -0.55, -0.62, 0.5], ['cus4', 0.58, -0.62, -0.5]] as [string, number, number, number][]).map(([id, x, z, yaw], i) => { const g = guy(C, id, XP[0] + x, XP[2] + z, yaw, t, {look: X(0, BELT + 0.3, 0.1), face: 'wide', rx: 0.22}); return <P key={i} o={g.w} />; })}</>; };
/** it comes out of the tunnel alone: three faces over the tray, nothing else in it */
const only = (C: Cast, t: number) => { const bx = beltX(t); const p = X(bx, BELT + 0.013, 0.04), r: V3 = [0, 0.12, 0]; const lf = sm((t - ev('stare') + 0.05) / 0.2);
  return <>{post(t, {run: Math.min(t, T('only').t0 + 0.45) * 0.8})}<GreyTray position={X(bx, BELT, 0)} /><Fan position={p} rotation={r} t={t} />{cuffs(p, r)}
    {([['cus3', -0.42, -1.0, 0.3], ['cchief', 0.02, -1.1, 0], ['cus4', 0.46, -0.98, -0.35]] as [string, number, number, number][]).map(([id, x, z, yaw], i) => { const g = guy(C, id, XP[0] + 0.86 + x, XP[2] + z, yaw, t, {look: lerp3(X(0.3, BELT + 0.3, 0), p, lf), face: i === 1 ? 'half' : 'wide', rx: 0.1 + 0.08 * lf}); return <P key={id} o={g.w} />; })}</>; };
const MP = X(1.05, BELT + 0.006, 0.08);
const measure = (C: Cast, t: number) => { const open = (u: number) => lerp(0.13, FAN_H, sm((u - ev('jaws') + 0.25) / 0.4)); const gap = open(t); const c = guy(C, 'cchief', MP[0], MP[2] - 0.78, 0, t, {look: add(MP, [0.04, 0.1, 0]), face: 'half', rx: 0.2}); hand(c.I, 'L', add(MP, [0.185, gap + 0.0, -0.05]), 'fist'); hand(c.I, 'R', add(MP, [-0.17, 0.05, -0.1]), 'flat'); c.w.updateMatrixWorld(true);
  const d = guy(C, 'cus5', MP[0] - 0.42, MP[2] - 0.98, 0.3, t, {look: add(MP, [0, 0.1, 0]), face: 'wide', rx: 0.2}), e = guy(C, 'cus6', MP[0] + 0.44, MP[2] - 1.0, -0.3, t, {look: add(MP, [0, 0.1, 0]), face: 'wide', rx: 0.2});
  return <>{post(t)}<P o={c.w} /><P o={d.w} /><P o={e.w} /><Fan position={MP} t={t} /><Caliper position={MP} gap={gap} read={open(ff(t))} /></>; };
/** the use beat: the chief switches it on, the air reaches his own face */
const QX = (i: number): V3 => [XP[0] + 0.9 - i * 0.56, 0, XP[2] + 1.25 + (i % 2 ? 0.05 : -0.05)];
const ON2 = (t: number) => sm((t - ev('test')) / 0.25);
const tester = (C: Cast, t: number) => { const on = ON2(t), bl = sm((t - ev('test') - 0.12) / 0.2); const q = QX(0); const yaw = HP; const p: V3 = [q[0] + 0.38, 1.49 + 0.006 * Math.sin(t * 4), q[2] + 0.02], r: V3 = [0, -HP, 0];
  const m = guy(C, 'cchief', q[0], q[2], yaw, t, {look: [q[0] + 1, 1.62, q[2]], face: t > ev('test') + 7 / 30 ? 'closed' : 'angry'}); hold(m.I, 'L', p, r); { const k = sm((t - ev('test') - 0.1) / 0.16); if (t < ev('test') + 3 / 30) touch(m.I, 'R', add(onFan(p, r, BUTTON), [-press(Math.min(t, ev('test')), ev('test')), 0, 0]), [-0.5, -0.5, 0.75]); else if (!from(t, 'queue')) hand(m.I, 'R', lerp3(add(p, [-0.112, -0.062, 0.138]), [q[0] + 0.16, 0.95, q[2] + 0.3], k), 'flat'); } m.w.updateMatrixWorld(true); const w = 1 - bl;
  return <><P o={m.w} />{w > 0.1 && <Sweat I={m.I} t={t} n={Math.round(8 * w)} />}<Fan position={p} rotation={r} t={t} on={on} /><Air a={onFan(p, r, OUTLET)} b={hw(m.I, [0, 12, 13])} t={t} k={bl} r1={0.12} /></>; };
const queue = (C: Cast, t: number) => <>{post(t)}{tester(C, t)}{from(t, 'queue') && CUS.map((id, i) => { const q = QX(i + 1.35), s = i % 2 ? 1 : -1; const u = sm((t - ev('queue') - i * 0.05) / 0.22); const g = guy(C, id, q[0] - (1 - u) * 0.5, q[2] + s * 0.1 * u, HP, t, {look: [QX(0)[0] + 0.3, 1.5, QX(0)[2] + s * 0.3], face: i % 3 ? 'half' : 'wide', y: 0.02 * Math.abs(Math.sin(t * 7 + i))}); g.w.updateMatrixWorld(true); return <React.Fragment key={id}><P o={g.w} />{i < 4 && <Sweat I={g.I} t={t + i} n={6} />}</React.Fragment>; })}</>;

// =====================================================================================================
// COURT
// =====================================================================================================
const DK: V3 = [0, 1.04, 0.6], PLH = 0.13;
const court = (C: Cast, t: number) => { const j = Judge(C, t, ev('gavel'), {look: [DK[0], 1.3, DK[2]]}); const p = add(DK, [0, PLH, 0]), r: V3 = [0, 0.12, 0];
  return <><Court t={t} />{j.node}<CourtLife t={t} /><Plinth position={DK} h={PLH} /><Fan position={p} rotation={r} t={t} />{cuffs(p, r)}</>; };
const bail = (t: number) => { const p = add(DK, [-0.085, PLH, 0]), r: V3 = [0, 0.15, 0]; return <><Court t={t} /><CourtLife t={t} /><Plinth position={add(DK, [-0.085, 0, 0])} h={PLH} /><Fan position={p} rotation={r} t={t} />{cuffs(p, r, 1 - sm((t - ev('bail')) / 0.12))}
  <Bail position={add(DK, [0.075, 0.15, 0.02])} rotation={[-0.1, -0.12, 0]} k={t < ev('bail') - 3 / 30 ? 0 : cl((t - ev('bail') + 0.1) / 0.1)} s={0.85} /></>; };
const AISLE: [number, number][] = [[-0.42, 1.75], [0.45, 1.8], [-0.88, 2.25], [0.9, 2.3], [0.02, 2.35], [-0.5, 2.95], [0.52, 3.0], [0, 3.5]];
const rise = (C: Cast, t: number) => <><Court t={t} /><CourtLife t={t} /><Plinth position={DK} h={PLH} /><Fan position={add(DK, [0, PLH, 0])} rotation={[0, Math.PI - 0.12, 0]} t={t} />
  {AISLE.map(([x, z], i) => { const u = pop((t - ev('rise') - i * 0.03) / 0.3), b = 0.05 * Math.sin(t * 12 + i * 2); const sd = i % 2 ? 'L' : 'R', s = i % 2 ? 1 : -1; const up = 0.07 * Math.abs(Math.sin(t * 9 + i)) * cl(u) + (i > 4 ? 0.12 : 0); const g = guy(C, CUS[i], x, z, Math.PI, t, {look: [0, 1.3, 0.6], face: 'shout', y: up});
    hand(g.I, sd, lerp3([x - s * 0.28, 1.1, z - 0.25], [x - s * 0.22, 1.98 + b, z - 0.12], cl(u)), 'fist'); g.w.updateMatrixWorld(true); return <React.Fragment key={i}><P o={g.w} /><Bail position={[x - s * 0.22, 2.12 + b + up, z - 0.16]} rotation={[0, Math.PI, 0.1 * Math.sin(t * 9 + i)]} k={1} /></React.Fragment>; })}</>;
const MOBP: [number, number, number][] = [[-0.5, 1.02, 1.3], [0.5, 1.02, 1.28], [-0.72, 0.5, 1.2], [0.72, 0.5, 1.22], [-0.3, 1.5, 1.4], [0.32, 1.5, 1.42], [-0.85, 1.55, 1.3], [0.85, 1.6, 1.3]];
const grab = (C: Cast, t: number) => { const k = sm((t - ev('grab') + 0.1) / 0.2); const sw = 0.07 * Math.sin(t * 8) * k; const p: V3 = [sw, lerp(DK[1] + PLH, 1.66, k) + 0.025 * Math.sin(t * 13), lerp(0.6, 0.5, k)], r: V3 = [0, Math.PI + 0.2 * Math.sin(t * 6), 0.14 * Math.sin(t * 8) * k];
  const c = guy(C, 'cchief', 0, 1.06, Math.PI, t, {look: p, face: 'shout', y: 0.03}); hand(c.I, 'R', add(p, [0.05, -0.02, 0.06]), 'cup'); c.w.updateMatrixWorld(true);
  return <><Court t={t} /><CourtLife t={t} /><Plinth position={DK} h={PLH} /><P o={c.w} /><Fan position={p} rotation={r} t={t} />
    {MOBP.map(([x, z], i) => { const s = x < 0 ? -1 : 1; const g = guy(C, CUS[i], x + 0.03 * Math.sin(t * 9 + i), z, Math.atan2(-x, 0.5 - z), t, {look: p, face: 'shout', y: 0.05 * Math.abs(Math.sin(t * 8 + i * 1.3)) + (i > 3 ? 0.1 : 0), rx: 0.06}); hand(g.I, s < 0 ? 'R' : 'L', add(p, [s * (0.15 + 0.03 * i), -0.06 + 0.05 * Math.sin(t * 11 + i * 2) - 0.02 * i, 0.07]), 'claw'); g.w.updateMatrixWorld(true); return <P key={i} o={g.w} />; })}</>; };

// =====================================================================================================
// THE END: the same bench, nobody else; the phone; his own one
// =====================================================================================================
const PHP = S(0.0, 0.98, 0.52); const PHQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.75, Math.PI, 0, 'YXZ'));
const alone = (C: Cast, t: number) => { const tp = from(t, 'tap'); const wipe = sm((t - ev('drip') + 0.1) / 0.2) * (tp ? 0 : 1);
  const m = guy(C, 'nai', S(0, 0, 0)[0], S(0, 0, 0)[2], 0, t, {sit: true, y: 0.15, face: tp ? 'open' : t > ev('drip') ? 'closed' : 'half', look: tp ? PHP : S(0.15, 1.15, 1.6), rx: tp ? 0.12 : 0.1}); m.w.updateMatrixWorld(true); let ex: React.ReactNode = null;
  if (tp) { const n = new THREE.Vector3(0, 0, 1).applyQuaternion(PHQ), d = press(t, ev('tap')); const u = new THREE.Vector3(0, -0.057, 0.008 + d).applyQuaternion(PHQ); hand(m.I, 'L', add(PHP, [0.1 - n.x * 0.029, -n.y * 0.029 - 0.02, -n.z * 0.029 - 0.018]), 'flat'); m.I.root.updateMatrixWorld(true); handTo(m.I, 'L', dir(m.I, [-1, 0, 0]), dir(m.I, [0, 0.73, 0.68]), 1); touch(m.I, 'R', add(PHP, [u.x, u.y, u.z]), [-0.7, 0.15, -0.5]); ex = <OrderPhone position={PHP} quaternion={PHQ} hit={Math.exp(-Math.pow((t - ev('tap') - 0.05) / 0.08, 2))} />; }
  else { hand(m.I, 'R', lerp3(S(-0.24, 0.66, 0.36), hw(m.I, [-8 + 5 * Math.sin(t * 6), 21, 18]), wipe), 'flat'); hand(m.I, 'L', S(0.24, 0.66, 0.36), 'flat'); }
  m.w.updateMatrixWorld(true); return <>{street(t)}{bars(t)}<P o={m.w} />{!tp && <Sweat I={m.I} t={t} n={12} />}{ex}</>; };
const turn2 = (t: number) => sm((t - ev('on2') - 0.12) / 0.24);
const mine = (C: Cast, t: number) => { const k = turn2(t), bl = 1 - sm(k / 0.5); const b = 0.005 * Math.sin(t * 5); const p = lerp3(S(-0.3, 1.16 + b, 0.3), S(-0.06, 1.04 + b, 0.6), k), r: V3 = [0.04 * Math.sin(t * 3) * k, lerp(1.85, 0.04, k) + 0.07 * Math.sin(t * 2.6) * k, 0];
  const m = guy(C, 'nai', S(0, 0, 0)[0], S(0, 0, 0)[2], 0, t, {sit: true, y: 0.15, face: t < ev('on2') + 6 / 30 ? 'closed' : 'half', look: lerp3(S(-0.12, 1.28, 1), S(-0.05, 1.22, 1.4), k)}); hold(m.I, 'R', p, r); hand(m.I, 'L', S(0.24, 0.66, 0.36), 'flat'); m.w.updateMatrixWorld(true);
  return <>{street(t)}{bars(t)}<Parcel position={S(0.42, 0.45, 0.02)} yaw={0.3} /><P o={m.w} /><Fan position={p} rotation={r} t={t} on={1} /><Air a={onFan(p, r, OUTLET)} b={hw(m.I, [-6, 13, 12])} t={t} k={bl} n={14} /></>; };

// =====================================================================================================
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // frame 0: he is soaked, the fan is in his hand, his finger is on its way to the button
  open: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(-0.3, 1.32, 1.28), look: S(0.0, 1.13, 0.2), fov: 44}, lt, {arrive: 0, push: 0.12}), bg: SKY}),
  click: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(-0.158, 1.144, 0.826), look: S(-0.036, 1.096, 0.5), fov: 34}, lt, {arrive: 0.03, push: 0.12, shake: near(t, [ev('press')], 0.07) ? 0.002 : 0}), bg: SKY}),
  tiny: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(0.08, 1.2, 1.16), look: S(0, 1.15, 0.3), fov: 42}, lt, {arrive: 0.04, push: 0.1}), bg: SKY}),
  // from the side: ring → air → his face
  wind: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(-1.22, 1.28, 0.95), look: S(0.0, 1.16, 0.31), fov: 42}, lt, {arrive: 0.04, push: 0.1, shake: near(t, [ev('blow')], 0.12) ? 0.004 : 0}), bg: SKY}),
  charge: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(-0.06, 1.18, 1.36), look: S(-0.06, 1.14, 0.25), fov: 44}, lt, {arrive: 0.04, push: 0.08}), bg: SKY}),
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); return {node: act1(C, t), cam: mv({pos: S(-0.2, 1.06, 1.12), look: S(-0.05, 1.22, 0.25), fov: 58 - 6 * z}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: SKY}; },
  call: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(0.62, 1.3, 1.08), look: S(0.0, 1.15, 0.15), fov: 44}, lt, {arrive: 0.05, push: 0.1}), bg: SKY}),
  van: (t, lt, C) => ({node: vanShot(C, t), cam: mv({pos: S(0.3, 1.45, 0.35), look: [-2.75, 1.1, -1.6], fov: 66}, lt, {arrive: 0, push: 0.04, shake: near(t, [ev('brake')], 0.14) ? 0.012 : 0}), bg: SKY}),
  cordon: (t, lt, C) => ({node: cordon(C, t), cam: mv({pos: S(0.08, 1.7, 4.7), look: S(0, 0.95, 0.4), fov: 46}, lt, {arrive: 0.05, push: 0.1, shake: near(t, [ev('barrier')], 0.12) ? 0.01 : 0}), bg: SKY}),
  belt: (t, lt, C) => { const x = beltX(t); return {node: belt(C, t), cam: mv({...close(X(x, BELT + 0.013, 0.02), X(x - 0.06, 0.97, 0.8), X(x + 0.02, 0.995, 0), 0.88), fov: 68}, lt, {arrive: 0.04, push: 0.07}), bg: SKY}; },
  scan: (t, lt, C) => ({node: scan(C, t), cam: mv({pos: X(0.08, 1.27, 1.95), look: X(0, 1.23, -0.2), fov: 57}, lt, {arrive: 0.04, push: 0.09}), bg: SKY}),
  screen: (t, lt) => ({node: <>{post(t)}<Monitor position={X(1.5, 1.4, 0.5)} k={cl((t - T('screen').t0) / (ev('image') + 0.2 - T('screen').t0))} done={t > ev('image') + 0.2} /></>, cam: mv({pos: X(1.46, 1.4, 1.38), look: X(1.5, 1.35, 0.5), fov: 46}, lt, {arrive: 0.03, push: 0.1}), bg: SKY}),
  only: (t, lt, C) => ({node: only(C, t), cam: mv({...close(X(0.86, BELT + 0.013, 0.04), X(0.9, 0.95, 0.78), X(0.87, 0.97, 0.04), 0.86), fov: 62}, lt, {arrive: 0.03, push: 0.08}), bg: SKY}),
  measure: (t, lt, C) => ({node: measure(C, t), cam: mv({...close(MP, add(MP, [0.05, 0.16, 0.84]), add(MP, [0.04, 0.178, 0]), 0.92), fov: 62}, lt, {arrive: 0.04, push: 0.09}), bg: SKY}),
  number: (t, lt, C) => ({node: measure(C, t), cam: mv({...close(MP, add(MP, [0.06, 0.1, 0.72]), add(MP, [0.06, 0.045, 0])), fov: 38}, lt, {arrive: 0.03, push: 0.07, shake: near(t, [ev('read')], 0.08) ? 0.002 : 0}), bg: SKY}),
  test: (t, lt, C) => ({node: queue(C, t), cam: mv({pos: [QX(0)[0] + 0.28, 1.57, QX(0)[2] + 1.35], look: [QX(0)[0] + 0.21, 1.48, QX(0)[2]], fov: 43}, lt, {arrive: 0.04, push: 0.08}), bg: SKY}),
  // down the line: the chief does not give it up
  queue: (t, lt, C) => ({node: queue(C, t), cam: mv({...close([QX(0)[0] + 0.38, 1.49, QX(0)[2]], [QX(0)[0] + 2.1, 1.75, QX(0)[2] + 1.0], [QX(0)[0] - 0.3, 1.3, QX(0)[2]], 0.85), fov: 46}, lt, {arrive: 0.03, push: -0.08}), bg: SKY}),
  court: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.056, 1.31, 1.32], look: [0.016, 1.225, -0.6], fov: 50}, lt, {arrive: 0.05, push: 0.04, shake: near(t, [ev('gavel')], 0.1) ? 0.008 : 0}), bg: {color: '#3A2A1E'}}),
  bail: (t, lt) => ({node: bail(t), cam: mv({...close(add(DK, [0, PLH, 0]), [0.022, 1.24, 1.95], [0.0, 1.13, 0.6], 0.86), fov: 34}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('bail')], 0.08) ? 0.005 : 0}), bg: {color: '#3A2A1E'}}),
  rise: (t, lt, C) => ({node: rise(C, t), cam: mv({pos: [0.04, 1.55, -0.5], look: [0, 1.17, 2.2], fov: 58}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('rise')], 0.14) ? 0.008 : 0}), bg: {color: '#3A2A1E'}}),
  grab: (t, lt, C) => ({node: grab(C, t), cam: mv({pos: [0.0, 1.58, -0.75], look: [0, 1.52, 0.8], fov: 54}, lt, {arrive: 0.03, push: 0.07, shake: 0.004}), bg: {color: '#3A2A1E'}}),
  alone: (t, lt, C) => ({node: alone(C, t), cam: mv({pos: S(-0.3, 1.3, 2.0), look: S(-0.06, 1.04, 0.1), fov: 44}, lt, {arrive: 0.03, push: 0.12}), bg: SKY}),
  tap: (t, lt, C) => ({node: alone(C, t), cam: mv({pos: S(0.02, 1.35, 0.37), look: S(0.0, 0.965, 0.51), fov: 42}, lt, {arrive: 0.03, push: 0.08}), bg: SKY}),
  mine: (t, lt, C) => { const k = turn2(t); return {node: mine(C, t), cam: mv({pos: lerp3(S(-0.16, 1.24, 1.4), S(-0.052, 1.135, 1.07), k), look: lerp3(S(-0.17, 1.16, 0.3), S(-0.052, 1.125, 0.44), k), fov: 44}, lt, {arrive: 0.02, push: 0.07}), bg: SKY}; },
};
