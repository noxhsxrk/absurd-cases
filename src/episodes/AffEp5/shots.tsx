import React from 'react';
import * as THREE from 'three';
import {ev as evS, FPS, SHOTS, lerp3, cl, lerp} from './data';
import {CamRig, P, mv, near, sm, V3, Cast, ShotOut, hand, hw, DAY, SKY} from '../lifekit/stage';
import {M} from '../../pov/lib/tex';
import {guy, add, HP, Judge, walk, on} from '../lifekit/acts';
import {Village} from '../AbsurdEp8/village';
import {Bathroom} from '../AbsurdEp5/props';
import {Lab, BENCH} from '../AbsurdEp35/props';
import {Court} from '../AbsurdEp1/sets';
import {CourtLife} from '../lifekit/presets';
import {Pickup} from '../lifekit/props';
import {Phone} from '../AbsurdEp16/props';
import {Handcuffs} from '../AbsurdEp1/props';
import {PM} from '../AbsurdEp1/boxcast';
import {RANGERS, LABS} from './cast';
import {Tube, Cap, TUBE, Brush, BR, Gel, Stream, Bag, ReserveSign, Form, Sapling, Exhibit, DoorLogo} from './props';

export {CamRig};
/** affiliate EP5 คดีไม้เถื่อนในหลอด (Colgate Merry Christmas toothpaste: clear gel with little Christmas-tree flakes in it). He squeezes it onto his
 *  brush and there are Christmas trees in the gel: possession of illegal timber (ครอบครองไม้เถื่อน). A pickup full of forestry rangers storms the
 *  bathroom, cuffs the gold cap, bags the brush. The lab squeezes it: trees again; they try it: the whole lab's mouth goes cool (the use beat).
 *  The court orders it to replant the forest in his mouth every morning; his bathroom becomes a forest reserve.
 *  The tube only does what it does: squeezed, a normal bead of gel with flakes in it. SELLING: the tube's face reads in open, squeeze, accuse, cuff,
 *  seize, lab, court, want, hero (+ the listing photo on the court's wall).
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  bath   EP5 Bathroom: x ±1.8, z ±1.8, the door in the east wall (x 1.8, z 0.55, falls inward). Sink counter top y 0.91, x 0.675…1.225, z −1.76…−1.34,
 *         mirror above it on the north wall (z −1.8). He stands at (0.95, −0.95) facing −z (yaw π): his RIGHT hand is on world +x. The lens works
 *         between him and the mirror (z −1.4 … −1.7), so the pink tiles and the door are behind him. The tube stands on its cap at TS on the counter.
 *  street EP8 Village, the road along x; the rangers' pickup comes along z 0 towards −x (yaw −π/2: its front is local +z) and stops at x 0.
 *  lab    EP35 Lab: bench top 0.92 along x, z −0.35…0.25, back wall z −1. The staff stand at z 0.55 facing −z… no: behind the bench at z −0.6 facing +z.
 *  court  EP1 Court: the tube on a stand on the dock (0, 1.16, 0.56), the listing photo on the wall behind.
 *
 *  TRAPS
 *  1. Teal flakes on green vanish: the brush is in front of his face (skin) or the pink tiles, never the green mat or a ranger's shirt.
 *  2. Clear gel on white vanishes: the bristles are blue and white rows.
 *  3. Life size (tube 14 cm, brush 19 cm, flakes ~3.5 mm): the lens goes in. The tube's face stays left of x 900 px below y 1019 px.
 *  4. The cap: off (on the counter) while he squeezes, on from `stare`. The cuff goes round the CAP and stays there to the court.
 *  5. No frost, no sparkle on teeth: "ปากเย็น" is in the faces only. No fluoride words anywhere.
 *  6. Switches on a cut (from) or a whole frame (ev). Small things move slowly (blur: one thing, not five). */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t * FPS >= T(n).from - 1e-6;
const ev = (k: string) => Math.round(evS(k) * FPS) / FPS - 1e-4;
const done = (g: {w: THREE.Group}) => { g.w.updateMatrixWorld(true); return <P o={g.w} />; };

// =====================================================================================================
// BATH
// =====================================================================================================
const TOP = 0.91, MAN: [number, number] = [0.95, -0.95];
const TS: V3 = [0.79, TOP + TUBE.cap, -1.43];       // the tube standing on its cap on the counter
const CAPOFF: V3 = [0.78, TOP + TUBE.rCap, -1.58]; // the cap lying on its side while he squeezes
/** the brush in his LEFT fist at chest height while he squeezes (handle to world −x, rotation y π); HL = lifted to his chin, side-on to the mirror */
const H0: V3 = [0.99, 1.2, -1.32];
const HL: V3 = [0.96, 1.5, -1.27];
const bath = (t: number, o: {fall?: number; shake?: number; plants?: number} = {}) => <><Bathroom t={t} doorFall={o.fall ?? 0} doorShake={o.shake ?? 0} />
  {(o.plants ?? 0) > 0 && PLANTS.slice(0, Math.round(o.plants! * PLANTS.length)).map(([x, z, s], i) => <Sapling key={i} position={[x, 0, z]} s={s} t={t} seed={i} />)}</>;
const PLANTS: [number, number, number][] = [[0.3, -1.55, 1.1], [1.5, -1.5, 1.0], [-0.2, -1.5, 1.2], [1.5, -0.9, 0.9], [0.2, -0.85, 1.0], [1.55, -0.2, 1.1], [-0.4, -0.6, 0.95], [0.6, 0.0, 0.9], [1.2, 0.4, 1.0], [-0.5, 0.2, 1.15], [0.1, 0.6, 1.0], [-1.0, -1.4, 1.05], [0.95, 0.95, 0.9], [-0.9, -0.2, 1.0]];
/** bead growth: half out at frame 0, full at `bead` */
const beadK = (t: number) => cl(lerp(0.45, 1, t / ev('bead')));
/** a point on the bead (u 0…1) in world, the brush at h with the handle to world −x */
const onBrush = (h: V3, u: number): V3 => [h[0] - (0.012 - u * 0.024), h[1] + 0.0042, h[2]];
/** hold the brush by its handle in the LEFT fist (head at h, handle along world −x) */
const holdBrush = (I: any, h: V3) => hand(I, 'L', [h[0] - 0.125, h[1] - 0.012, h[2] + 0.01], 'fist');
/** the man at the sink. ph: 'squeeze' | 'look' | 'point' | 'call' */
const man = (C: Cast, t: number, ph: string) => {
  const sq = ph === 'squeeze', lk = ph === 'look', pt = ph === 'point', cl_ = ph === 'call';
  const lift = sm((t - ev('lift') + 0.15) / 0.35);
  const h: V3 = sq ? H0 : lk ? lerp3(H0, HL, lift) : pt ? [0.86, 1.56, -1.22] : [0.8, 1.32, -1.28];
  const face = sq ? 'half' : lk ? (t > ev('notice') ? 'angry' : 'wide') : pt ? (t > ev('plate') - 3 / 30 ? 'shout' : 'angry') : 'open';
  const look: V3 = cl_ ? [1.3, 1.5, -1.7] : pt ? (t > ev('plate') ? [0.95, 1.6, -1.8] : add(h, [0, 0.01, 0])) : add(h, [0, 0.01, 0]);
  const m = guy(C, 'nai', MAN[0], MAN[1], Math.PI, t, {face, look, rx: sq ? 0.1 : 0.05});
  let ex: React.ReactNode = null; const k = sq ? beadK(t) : 1;
  if (sq) { const tip = onBrush(h, k); const up = sm((t - ev('bead')) / 0.6); const tp: V3 = [tip[0], tip[1] + 0.0125 + 0.04 * up, tip[2]];   // the tube follows the bead, then lifts off
    hand(m.I, 'R', [tp[0] + 0.01, tp[1] + 0.1, tp[2] + 0.065], 'cup'); holdBrush(m.I, h);
    ex = <><Tube position={tp} rotation={[0, Math.PI, 0]} cap={false} pinch={0.6 + 0.3 * Math.sin(t * 6) * (1 - up)} />{up < 0.05 && <Stream a={[tip[0], tip[1] + 0.002, tip[2]]} b={[tp[0], tp[1] - 0.006, tp[2]]} />}<Cap position={CAPOFF} rotation={[HP, 0, 0.6]} /></>; }
  else { holdBrush(m.I, h); m.w.updateMatrixWorld(true);
    if (pt) { const j = t > ev('plate') ? 0.03 * Math.max(0, Math.sin((t - ev('plate')) * 14)) : 0; hand(m.I, 'R', [1.14, 1.2 + j, -1.22], 'fist'); }
    else if (cl_) { const u = sm((t - ev('phoneUp')) / 0.2); const p = lerp3([1.12, 1.1, -1.2], hw(m.I, [-14, 9, 5]), u); hand(m.I, 'R', add(p, [0.0, -0.05, 0]), 'cup'); ex = <Phone position={p} rotation={[0, -1.4 + Math.PI, 0.12]} />; }
    else hand(m.I, 'R', [1.17, 1.08, -1.2], 'flat'); }
  const tube = sq ? null : <Tube position={TS} rotation={[0, Math.PI - 0.25, 0]} />;
  const wob = lk ? 0.22 * Math.sin(1.7 * (t - ev('lift'))) * lift : 0;   // he turns it in his fingers to look
  return <>{done(m)}<Brush position={h} rotation={[0, Math.PI + wob, 0.06 * wob]}><Gel k={k} /></Brush>{ex}{tube}</>; };
const act1 = (C: Cast, t: number) => { const ph = from(t, 'call') ? 'call' : from(t, 'charge') ? 'point' : from(t, 'brush') ? 'look' : 'squeeze'; return <>{bath(t)}{man(C, t, ph)}</>; };

// ---- the rangers' pickup: a truckload standing in the bed, stops in front of his house
const TRUCK = (t: number) => { const u = Math.max(0, ev('brake') - t); const x = 9 * u * u; return {x, roll: x / 0.37}; };   // the wheels turn with the distance: they stop with the truck
const BED: [number, number][] = [[0.38, -0.75], [-0.38, -0.75], [0.38, -1.25], [-0.38, -1.25], [0.38, -1.75], [-0.38, -1.75], [0.38, -2.25], [-0.38, -2.25]];
const truck = (C: Cast, t: number) => { const {x, roll} = TRUCK(t); const Y = -HP; const jolt = t > ev('brake') ? 0.06 * Math.exp(-(t - ev('brake')) * 5) * Math.sin((t - ev('brake')) * 18) : 0;
  return <><Village />{DAY([0, 0, 0])}<group position={[x, 0, 0.6]}><Pickup position={[0, 0, 0]} yaw={Y} color="#2E5E3C" roll={roll} cargo={false} /><DoorLogo position={[0.35, 0.86, 0.925]} /></group>
    {BED.map(([lx, lz], i) => { const p = on([x, 0, 0.6], Y, lx, 0, lz); const g = guy(C, RANGERS[i], p[0] + jolt * (i % 2 ? 1 : 0.7), p[2], Y + 0.15 * Math.sin(i * 2.1), t, {face: i % 3 ? 'angry' : 'shout', look: [-6, 1.6, 0.6], y: 0.62, rx: -jolt * 2}); return <React.Fragment key={i}>{done(g)}</React.Fragment>; })}</>; };

// ---- the raid: the door falls in, the rangers pour through
const RUN: [string, number][] = [[RANGERS[0], 0], [RANGERS[1], 0.12], ['pchief', 0.22], [RANGERS[2], 0.32]];
const raid = (C: Cast, t: number) => { const f = cl((t - ev('burst')) / 0.32); const m = guy(C, 'nai', MAN[0], MAN[1], Math.PI + 1.1 * sm((t - ev('burst') + 0.05) / 0.2), t, {face: t > ev('burst') ? 'wide' : 'half', look: [1.8, 1.5, 0.55]});
  holdBrush(m.I, [0.78, 1.25, -1.05]); hand(m.I, 'R', [1.12, 1.25, -0.9], 'open');
  return <>{bath(t, {fall: f, shake: t < ev('burst') ? 1 : 0})}{done(m)}<Brush position={[0.78, 1.25, -1.05]} rotation={[0, Math.PI, 0]}><Gel /></Brush><Tube position={TS} rotation={[0, Math.PI - 0.25, 0]} />
    {RUN.map(([id, d], i) => { const g0 = walk([[3.2, 0.55 + (i % 2 ? 0.12 : -0.12)], [1.4, 0.4 - i * 0.25], [0.6 - i * 0.25, -0.2 - i * 0.2]], t, ev('burst') + d, 3.2); if (t < ev('burst') + d) return null;
      const g = guy(C, id, g0.x, g0.z, g0.moving ? g0.yaw : -HP - 0.4, t, {face: 'shout', look: [0.95, 1.5, -0.95], ...(g0.moving ? {moving: true, odo: g0.odo, loco: 'run'} : {})}); return <React.Fragment key={id}>{done(g)}</React.Fragment>; })}</>; };

// ---- the cuff round the gold cap
const CR = 0.9;   // Handcuffs size: ring r = 0.0216, just round the 17 mm cap
const capMid = (p: V3): V3 => [p[0], p[1] - TUBE.cap / 2, p[2]];
/** cuffs round the cap of a tube standing at p: one ring round the cap, the other ring lying out to −x (or in a hand). drop 0…1 = still coming down */
const CapCuffs: React.FC<{p: V3; drop?: number; yaw?: number}> = ({p, drop = 0, yaw = 0}) => { const c = capMid(p); const r = 0.024 * CR;
  return <group position={[c[0], c[1] + drop * 0.012, c[2]]} rotation={[0, yaw, 0]}><group position={[drop * 0.09, 0, 0]}><Handcuffs k={1} position={[-r * 1.45, 0, 0]} rotation={[HP, 0, 0]} size={CR} /></group></group>; };
const cuffShot = (C: Cast, t: number) => { const d = 1 - sm((t - ev('cuff') + 0.3) / 0.3); const r = 0.024 * CR; const c = capMid(TS);
  const g = guy(C, RANGERS[0], 0.42, -1.12, Math.PI - 0.5, t, {face: 'angry', look: c, rx: 0.12}); hand(g.I, 'R', [c[0] - r * 2.9 - 0.04 - d * 0.09, c[1] + 0.02, c[2] + 0.02], 'fist');
  const m = guy(C, 'nai', MAN[0] + 0.15, MAN[1] + 0.1, Math.PI, t, {face: 'wide', look: c}); holdBrush(m.I, [0.9, 1.2, -1.15]); hand(m.I, 'R', [1.25, 1.15, -0.9], 'open');
  return <>{bath(t, {fall: 1})}{done(g)}{done(m)}<Brush position={[0.9, 1.2, -1.15]} rotation={[0, Math.PI, 0]}><Gel /></Brush><Tube position={TS} rotation={[0, Math.PI - 0.25, 0]} /><CapCuffs p={TS} drop={d} yaw={Math.PI} /></>; };
// ---- the brush into the evidence bag: the chief holds the bag open in front of him, a ranger lowers the brush in by its handle, head first
const BAGP: V3 = [0.62, 1.0, -1.05];
const seize = (C: Cast, t: number) => { const k = sm((t - ev('bag') + 0.45) / 0.4); const fall = cl((t - ev('bag')) / 0.12);
  const hand0: V3 = lerp3(add(BAGP, [0.06, 0.62, 0.02]), add(BAGP, [0.0, 0.5, 0.0]), k);   // the ranger's fist on the top of the handle
  const h: V3 = add(hand0, [0, -0.17 - 0.18 * fall * fall, 0]);                            // the brush head under it, falling into the bag at `bag`
  const c = guy(C, 'pchief', 0.24, -1.02, HP - 0.2, t, {face: 'angry', look: add(BAGP, [0, 0.2, 0])}); hand(c.I, 'L', add(BAGP, [-0.035, 0.25, 0.0]), 'fist');
  const g = guy(C, RANGERS[1], 1.06, -0.98, -HP + 0.2, t, {face: 'half', look: h}); hand(g.I, 'R', add(hand0, [0.02, fall * 0.03, 0]), fall > 0 ? 'open' : 'fist');
  const m = guy(C, 'nai', 1.45, -1.15, -HP - 0.5, t, {face: t > ev('bag') ? 'closed' : 'wide', look: BAGP});
  return <>{bath(t, {fall: 1})}{done(c)}{done(g)}{done(m)}<Bag position={BAGP} rotation={[0, 0, 0]} /><Brush position={h} rotation={[0, Math.PI, -HP]}><Gel /></Brush>
    <Tube position={TS} rotation={[0, Math.PI - 0.25, 0]} /><CapCuffs p={TS} yaw={Math.PI} /></>; };

// =====================================================================================================
// LAB: staff behind the bench (z −0.62) facing +z; lab1 squeezes like he did, the cap (still cuffed) lies on the bench
// =====================================================================================================
const labLights = <><pointLight position={[0, 2.6, 0.8]} color="#F2F8FF" intensity={2.4} distance={6} decay={1.2} /><hemisphereLight args={['#F4FAFF', '#7A8288', 0.8]} /><directionalLight position={[1.5, 3, 3]} color="#FFFFFF" intensity={0.6} castShadow /></>;
const LH: V3 = [-0.04, 1.2, -0.25];   // lab1's brush head (his own squeeze, like the man's, mirrored: yaw 0)
const labSet = (t: number) => <><Lab />{labLights}<Cap position={[0.3, BENCH.y + TUBE.rCap, -0.05]} rotation={[HP, 0, 0.5]} /><Handcuffs k={1} position={[0.3 + 0.032, BENCH.y + 0.003, -0.05]} rotation={[HP, 0, 0.5]} size={CR} /></>;
const lab = (C: Cast, t: number, again: boolean) => { const k = again ? 1 : cl((t - ev('squeeze2')) / 0.7); const lean = again ? sm((t - ev('again')) / 0.3) : 0;
  const l1 = guy(C, LABS[0], 0, -0.62, 0, t, {face: again ? 'wide' : 'half', look: LH, rx: 0.08 + 0.12 * lean}); hand(l1.I, 'L', [LH[0] + 0.125, LH[1] - 0.012, LH[2] - 0.01], 'fist');
  const tip: V3 = [LH[0] + (0.012 - k * 0.024), LH[1] + 0.0042, LH[2]]; const up = again ? 1 : sm((t - ev('again') + 0.6) / 0.6); const tp: V3 = [tip[0], tip[1] + 0.0125 + 0.04 * up, tip[2]];
  if (!again) hand(l1.I, 'R', [tp[0] - 0.01, tp[1] + 0.1, tp[2] - 0.065], 'cup'); else hand(l1.I, 'R', [-0.32, 1.0, -0.4], 'flat');
  const side = [[LABS[1], -0.55, -0.55, 0.45], [LABS[2], 0.55, -0.55, -0.45]].map(([id, x, z, y]) => { const g = guy(C, id as string, x as number, z as number, y as number, t, {face: again ? 'wide' : 'half', look: LH, rx: 0.05 + 0.15 * lean}); return <React.Fragment key={id as string}>{done(g)}</React.Fragment>; });
  return <>{labSet(t)}{done(l1)}{side}<Brush position={LH} rotation={[0, 0, 0]}><Gel k={again ? 1 : k} /></Brush>{again ? <Tube position={[-0.3, BENCH.y + TUBE.r * 0.6, -0.1]} rotation={[0, 0.3, HP]} cap={false} /> : <Tube position={tp} rotation={[0, 0, 0]} cap={false} pinch={0.7} />}</>; };
/** brushing: the brush head at the mouth, the handle out to his right, his right fist on it */
const brushing = (I: any, yaw: number, t: number, on_: boolean) => { const mouth = hw(I, [0, 3, 14]); const rt: V3 = [-Math.cos(yaw), 0, Math.sin(yaw)]; const sw = on_ ? 0.012 * Math.sin(t * 22) : 0;
  const head: V3 = add(mouth, [rt[0] * sw, sw * 0.3, rt[2] * sw]); hand(I, 'R', add(head, [rt[0] * 0.12, -0.01, rt[2] * 0.12]), 'fist');
  return <Brush position={head} rotation={[0, yaw + Math.PI, 0.25]}><Gel k={0.6} /></Brush>; };
const ROW: [string, number][] = [[LABS[1], -0.5], [LABS[0], 0], [LABS[2], 0.5]];
const tryIt = (C: Cast, t: number, cool: boolean) => <>{labSet(t)}{ROW.map(([id, x], i) => { const c = cool && t * FPS >= Math.round((ev('cool') + i * 0.08) * FPS); /* the hand drops on a whole frame: mid-frame it blurs into two arms */ const g = guy(C, id, x, -0.62, 0, t, {face: c ? (Math.floor((t - ev('cool')) * 3 + i) % 3 === 0 ? 'wide' : 'closed') : 'half', look: [x * 0.3, 1.55, 1.5], rx: c ? -0.08 : 0.02});
  g.w.updateMatrixWorld(true); const b = c ? null : brushing(g.I, 0, t + i * 0.13, true); if (c) hand(g.I, 'R', [x - 0.25, 1.05, -0.4], 'flat'); return <React.Fragment key={id}>{done(g)}{b}{c && <Brush position={[x - 0.2, BENCH.y + BR.tuft + 0.0055, -0.15]} rotation={[0, 0.4, 0]}><Gel k={0.6} /></Brush>}</React.Fragment>; })}</>;

// =====================================================================================================
// COURT
// =====================================================================================================
const DK: V3 = [0, 1.3, 0.56];   // on a 26 cm stand on the dock: the tube stays clear of the caption while the lens looks up at the judge
const court = (C: Cast, t: number) => { const j = Judge(C, t, ev('gavel'), {look: [0, 1.3, 0.6]}); const p: V3 = add(DK, [0, TUBE.cap, 0]);
  return <><Court t={t} />{j.node}<CourtLife t={t} /><pointLight position={[0.4, 2.3, 1.9]} color="#FFE9C8" intensity={2.4} distance={5} decay={1.2} /><mesh position={[0, 1.17, 0.56]} material={PM('#5A3019', 'aff5-stand')} castShadow receiveShadow><boxGeometry args={[0.24, 0.26, 0.18]} /></mesh>
    <Tube position={p} rotation={[0, 0.12 * Math.sin(t * 0.8), 0]} /><CapCuffs p={p} /><Exhibit position={[-0.53, 1.92, -2.3]} rotation={[0, 0.12, 0]} w={0.5} /><Form position={[0.62, 1.62, -2.82]} rotation={[-0.5, 0, 0]} n={0} w={0.24} /></>; };

// =====================================================================================================
// THE MORNINGS: he brushes, a ranger ticks the form; the door outside; the reserve inside
// =====================================================================================================
const morning = (C: Cast, t: number) => { const m = guy(C, 'nai', MAN[0], MAN[1], Math.PI, t, {face: 'half', look: [0.95, 1.6, -1.8]}); m.w.updateMatrixWorld(true); const b = brushing(m.I, Math.PI, t, true); hand(m.I, 'L', [0.8, TOP + 0.02, -1.36], 'flat');
  const r = guy(C, RANGERS[3], 0.38, -0.6, HP + 0.7, t, {face: 'angry', look: hw(m.I, [0, -4, 12])}); const fp: V3 = [0.56, 1.3, -0.8]; hand(r.I, 'L', add(fp, [-0.02, -0.12, 0.03]), 'cup'); const tk = t > ev('tick'); hand(r.I, 'R', add(fp, [0.04, tk ? -0.02 : 0.05, -0.03]), 'point');
  return <>{bath(t, {plants: 0})}{done(m)}{b}{done(r)}<Form position={fp} rotation={[-0.3, Math.PI - 0.5, 0]} n={tk ? 4 : 3} w={0.2} /><Tube position={TS} rotation={[0, Math.PI - 0.25, 0]} /></>; };
const Hall: React.FC<{t: number}> = ({t}) => { const w = PM('#E7DCCB', 'aff5-hw'), fl = PM('#B89A74', 'aff5-hf'); return <>
  <mesh position={[1.86, 1.3, 0]} material={w} receiveShadow><boxGeometry args={[0.1, 2.6, 6]} /></mesh>
  <mesh position={[3.2, 0, 0.5]} rotation={[-HP, 0, 0]} material={fl} receiveShadow><planeGeometry args={[3, 6]} /></mesh>
  <mesh position={[1.93, 1.04, 0.55]} material={PM('#F2F0EA', 'bdoor')} castShadow><boxGeometry args={[0.05, 2.08, 0.86]} /></mesh>
  <mesh position={[1.965, 1.0, 0.85]} material={M('#C9CED2', 0.25, 0.8)}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
  <ReserveSign position={[1.962, 1.5, 0.55]} rotation={[0, HP, 0]} w={0.62} />
  {[[2.25, -0.25], [2.2, 1.35], [2.4, -0.85], [2.35, 1.9]].map(([x, z], i) => <Sapling key={i} position={[x, 0, z]} s={1.15} t={t} seed={i + 5} />)}
  <hemisphereLight args={['#FFF0DA', '#5A4A3E', 1.1]} /><directionalLight position={[4.5, 3.2, 2.4]} color="#FFEFD6" intensity={1.3} castShadow shadow-mapSize={[1024, 1024]} /></>; };
const doorShot = (C: Cast, t: number) => { const g = guy(C, RANGERS[4], 2.35, 0.0, HP + 0.25, t, {face: 'angry', look: [4, 1.5, 0.8]}); return <><Hall t={t} />{done(g)}</>; };
const reserve = (C: Cast, t: number) => { const m = guy(C, 'nai', MAN[0], MAN[1], Math.PI, t, {face: 'half', look: [0.95, 1.6, -1.8]}); m.w.updateMatrixWorld(true); const b = brushing(m.I, Math.PI, t, true); hand(m.I, 'L', [0.72, TOP + 0.02, -1.36], 'flat');
  const g = guy(C, RANGERS[3], 0.45, -0.95, HP + 0.6, t, {face: 'angry', look: [0.95, 1.55, -1.0]});
  return <>{bath(t, {plants: 1})}{done(m)}{b}{done(g)}<Tube position={TS} rotation={[0, Math.PI - 0.25, 0]} /></>; };
// ---- the end: he takes the tube; the product
const want = (C: Cast, t: number) => { const k = sm((t - ev('pick') + 0.1) / 0.75); const m = guy(C, 'nai', MAN[0], MAN[1], Math.PI, t, {face: 'open', look: [0.95, 1.55, -1.8]}); m.w.updateMatrixWorld(true);
  const p: V3 = lerp3(TS, [0.98, 1.36, -1.3], k); hand(m.I, 'R', [p[0] + 0.01, p[1] + 0.1, p[2] + 0.065], 'cup'); hand(m.I, 'L', [0.72, TOP + 0.02, -1.36], 'flat');
  return <>{bath(t, {plants: 1})}{done(m)}<Tube position={p} rotation={[0, Math.PI - 0.25 * (1 - k), 0]} /><Brush position={[0.98, TOP + BR.tuft + 0.0055, -1.46]} rotation={[0, Math.PI - 0.2, 0]}><Gel /></Brush></>; };
const HT: V3 = [0.78, TOP + TUBE.cap, -1.4];
const hero = (C: Cast, t: number) => { const m = guy(C, 'nai', MAN[0], MAN[1] + 0.15, Math.PI, t, {face: 'open', look: HT});
  return <>{bath(t, {plants: 1})}{done(m)}<Tube position={HT} rotation={[0, Math.PI - 0.12, 0]} /><Brush position={[0.84, TOP + BR.tuft + 0.0055, -1.4]} rotation={[0, -1.0, 0]}><Gel /></Brush></>; };

// =====================================================================================================
const stub = (t: number, lt: number, C: Cast): ShotOut => ({node: act1(C, t), cam: mv({pos: [1.75, 1.7, 0.2], look: [0.95, 1.1, -1.2], fov: 50}, lt, {arrive: 0, push: 0}), bg: {color: '#EFE4D6'}});
const HB = {color: '#EFE4D6'};
const WRITTEN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // frame 0: the bead is half out on the brush, the tube's face to the lens
  open: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.92, 1.4, -1.78], look: [0.985, 1.3, -1.0], fov: 56}, lt, {arrive: 0, push: 0.1}), bg: HB}),
  squeeze: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [1.01, 1.26, -1.55], look: [0.99, 1.25, -1.32], fov: 52}, lt, {arrive: 0.02, push: 0.08}), bg: HB}),
  brush: (t, lt, C) => { const h = lerp3(H0, HL, sm((t - ev('lift') + 0.15) / 0.35)); return {node: act1(C, t), cam: mv({pos: add(h, [0.015 + 0.03 * Math.sin(lt * 1.4), 0.018 + 0.008 * lt, -0.18 + 0.025 * lt]), look: add(h, [0, -0.012, 0]), fov: 42}, lt, {arrive: 0.02, push: 0.1}), bg: HB}; },
  stare: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.86, 1.6, -1.74], look: [0.95, 1.57, -0.95], fov: 42}, lt, {arrive: 0.03, push: 0.1}), bg: HB}),
  charge: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [0.42, 1.58, -1.68], look: [0.97, 1.47, -1.05], fov: 50}, lt, {arrive: 0.04, push: 0.08}), bg: HB}),
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); return {node: act1(C, t), cam: mv({pos: [0.99 + 0.02 * Math.sin(lt * 2.2), 1.47, -1.76], look: [0.96, 1.62, -0.95], fov: 54 - 8 * z - 4 * lt}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: HB}; },
  call: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: [1.4, 1.62, -1.7], look: [0.95, 1.5, -0.95], fov: 48}, lt, {arrive: 0.05, push: 0.1}), bg: HB}),
  truck: (t, lt, C) => ({node: truck(C, t), cam: mv({pos: [4.6, 3.0, 3.2], look: [0.6, 1.25, 0.5], fov: 46}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('brake')], 0.15) ? 0.01 : 0}), bg: SKY}),
  raid: (t, lt, C) => ({node: raid(C, t), cam: mv({pos: [0.1, 1.55, -1.4], look: [1.5, 1.2, 0.3], fov: 52}, lt, {arrive: 0.02, push: 0.06, shake: near(t, [ev('burst')], 0.15) ? 0.012 : 0}), bg: HB}),
  cuff: (t, lt, C) => ({node: cuffShot(C, t), cam: mv({pos: [0.82, TS[1] + 0.045, -1.765], look: [0.79, TS[1] + 0.02, -1.43], fov: 48}, lt, {arrive: 0.02, push: 0.08, shake: near(t, [ev('cuff')], 0.08) ? 0.004 : 0}), bg: HB}),
  seize: (t, lt, C) => ({node: seize(C, t), cam: mv({pos: [0.66, 1.6, 0.25], look: [0.64, 1.22, -1.05], fov: 50}, lt, {arrive: 0.03, push: 0.07}), bg: HB}),
  lab: (t, lt, C) => ({node: lab(C, t, false), cam: mv({pos: [0.0, 1.25, 0.06], look: [-0.03, 1.22, -0.25], fov: 48}, lt, {arrive: 0.03, push: 0.08}), bg: {color: '#EEF2F3'}}),
  again: (t, lt, C) => ({node: lab(C, t, true), cam: mv({pos: add(LH, [-0.05 + 0.03 * Math.sin(lt * 1.6), 0.03 + 0.01 * lt, 0.15 - 0.03 * lt]), look: add(LH, [-0.006, -0.008, 0]), fov: 40}, lt, {arrive: 0.02, push: 0.1}), bg: {color: '#EEF2F3'}}),
  try: (t, lt, C) => ({node: tryIt(C, t, false), cam: mv({pos: [0.05, 1.55, 1.9], look: [0, 1.4, -0.6], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: {color: '#EEF2F3'}}),
  cool: (t, lt, C) => ({node: tryIt(C, t, true), cam: mv({pos: [-0.08, 1.6, 1.45], look: [0, 1.5, -0.6], fov: 46}, lt, {arrive: 0.03, push: 0.1}), bg: {color: '#EEF2F3'}}),
  court: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.03 + 0.06 * lt, 1.45, 1.25 - 0.1 * lt], look: [0.0, 1.43, -0.6], fov: 50 - 2 * lt}, lt, {arrive: 0.015, push: 0.05, shake: near(t, [ev('gavel')], 0.1) ? 0.007 : 0}), bg: {color: '#3A2A1E'}}),
  morning: (t, lt, C) => ({node: morning(C, t), cam: mv({pos: [1.02, 1.6, -1.76], look: [0.78, 1.5, -0.95], fov: 56}, lt, {arrive: 0.03, push: 0.08}), bg: HB}),
  door: (t, lt, C) => ({node: doorShot(C, t), cam: mv({pos: [4.3, 1.55, 1.0], look: [1.9, 1.35, 0.5], fov: 44}, lt, {arrive: 0.03, push: 0.1}), bg: {color: '#E7DCCB'}}),
  reserve: (t, lt, C) => ({node: reserve(C, t), cam: mv({pos: [-1.5, 2.0, 1.55], look: [0.55, 0.85, -0.8], fov: 54}, lt, {arrive: 0.02, push: 0.08}), bg: HB}),
  want: (t, lt, C) => ({node: want(C, t), cam: mv({pos: [0.92, 1.45, -1.78], look: [0.98, 1.45, -1.0], fov: 56}, lt, {arrive: 0.03, push: 0.08}), bg: HB}),
  hero: (t, lt, C) => { const a = -0.3 + 0.16 * lt, R = 0.34; return {node: hero(C, t), cam: mv({pos: [HT[0] + R * Math.sin(a), HT[1] + 0.1, HT[2] - R * Math.cos(a)], look: [HT[0], HT[1] + 0.035, HT[2]], fov: 46}, lt, {arrive: 0.02, push: 0.02}), bg: HB}; },
};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = Object.fromEntries(SHOTS.map((s) => [s.name, WRITTEN[s.name] ?? stub]));
void [lerp];
