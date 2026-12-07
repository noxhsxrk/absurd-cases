import React from 'react';
import * as THREE from 'three';
import {resetTurn, ik, fingers} from '../../pov/acting/ik';
import {ev, SHOTS, lerp3, lerp, cl} from './data';
import {Bedroom, BED_TOP} from '../AbsurdEp1/sets';
import {Phone} from '../AbsurdEp16/props';
import {PoliceBoat, waveY} from '../AbsurdEp18/props';
import {Village} from '../AbsurdEp8/village';
import {ps, body, bw, hideProps, P, mv, near, sm, V, V3, Cast, ShotOut, hand, loc, wobble} from '../lifekit/stage';
import {M, MB} from '../../pov/lib/tex';
import {CREW} from './cast';
import {Lamp, Cable, Throw, sheets, aim, Net, Vest, SouthWall, Bricks, SIDE, SideTable, LampCuff} from './props';

/** EP38, first half: his bedroom at night and the road outside. Layout (metres; yaw 0 faces +z; root +x is the character's LEFT):
 *  EP1 Bedroom (x ±2.1, z ±2.2, h 2.7; bed x ±0.8, z −2.2…−0.1, blanket top 0.645). The lamp stands on SideTable at SIDE, beside the bed (+x side),
 *  aimed over the bed; the boat's knock turns it towards the hole. The boat stops with its bow at the bed's foot and its stern in the hole.
 *  EP1's own nightstand lamp stays off in every shot: the only lamp in this story is the product. */
export const HP = Math.PI / 2, S = 1.2;   // S = the lamp's scale in every scene (0.18 m tall)
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const T = (n: string) => SHOTS.find((s) => s.name === n)!;
export const from = (t: number, n: string) => t >= T(n).t0 - 1e-4;
export const is = (t: number, n: string) => from(t, n) && t < T(n).t1 - 1e-4;
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number};
export const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: 'walk' as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };
/** on their back, head towards −z when yaw is 0 */
export const lie = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, y: number, face = 'open') => { const I = C[id]; hideProps(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: 'idle_neutral_01', face}), t, y, -HP); resetTurn(I); return {I, w}; };
export const arm = (I: any, sd: 'L' | 'R', to: V3, shape: string, pole: V3) => { fingers(I, sd, shape as any, 1); ik(I, sd, loc(I, to), V(...pole), 1); };

const ROOM = sheets(4.2, 4.4, 2.7, 'cnwe');
const PORT: V3 = [SIDE[0] - 0.05, SIDE[1] + 0.035, SIDE[2] + 0.125];      // the USB block on the side table; its port looks to +z
const BED_Y = BED_TOP + 0.09, DECK = 0.5, BOAT_Z = 2.75;
const boatZ = (t: number) => { const u = cl((t - ev('burst') + 0.12) / (ev('stop') - ev('burst') + 0.12)); return lerp(6.2, BOAT_Z, 1 - (1 - u) * (1 - u)); };
/** lamp pose in the bedroom: over the bed, then knocked round towards the hole by the boat */
const lampPose = (t: number) => { const k = sm((t - ev('burst') - 0.1) / 0.25); return {yaw: lerp(-HP - 0.45, -HP + 0.85, k) , tilt: lerp(0.42, 0.5, k) + wobble(t, [ev('burst') + 0.1], 0.1)}; };
const vest = (g: {I: any}, id: string, yaw: number, rx = 0) => <Vest key={id + 'v'} chest={bw(g.I, 'Bip01_Spine1')} yaw={yaw} rx={rx} s={1.02} />;

const bed = (C: Cast, t: number) => {
  const onTable = from(t, 'lamp'), inBed = from(t, 'dolph') && !from(t, 'charge'), up = from(t, 'charge') && !from(t, 'marine'), boat = from(t, 'crash'), net = from(t, 'cast') && !from(t, 'beam'), got = from(t, 'culprit');
  const k = sm((t - ev('on')) / 0.16) * (1 + 0.25 * Math.exp(-Math.max(0, t - ev('on')) * 8)); const lp = lampPose(t); const base: V3 = [SIDE[0], SIDE[1], SIDE[2]]; const a = aim(base, lp.yaw, lp.tilt, S);
  const out: React.ReactNode[] = []; let lamp: React.ReactNode;
  // ---- the man
  if (!onTable) {   // he sits on the edge of the bed with the lamp in both hands, its lens to us
    const lpz: V3 = [1.02, 1.03 + 0.008 * Math.sin(t * 3), -0.4]; const m = guy(C, 'nai', 0.6, -0.4, HP, t, {sit: true, y: 0.14, face: 'open', look: [1.3, 1.0, -0.4]});
    hand(m.I, 'L', add(lpz, [-0.01, 0.07, -0.1]), 'cup'); hand(m.I, 'R', add(lpz, [-0.01, 0.07, 0.1]), 'cup'); m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />);
    lamp = <><Lamp position={lpz} yaw={HP + 0.1 * Math.sin(t * 2.2)} tilt={0.75} on={0} s={S} /><Cable a={add(lpz, [-0.04, 0.05, 0.02])} b={[PORT[0], PORT[1] + 0.01, PORT[2] + 0.16]} dir={[0, 0, -1]} floor={SIDE[1]} /></>;
  } else {
    const pk = sm((t - ev('on') + 0.3) / 0.3); const plug: V3 = [PORT[0], PORT[1], PORT[2] + lerp(0.16, 0.032, pk)];
    if (is(t, 'lamp')) { const m = guy(C, 'nai', 0.62, -0.24, HP, t, {sit: true, y: 0.14, rx: 0.3, face: t > ev('on') + 0.1 ? 'wide' : 'open', look: t > ev('on') + 0.15 ? [0.6, 2.7, -0.8] : PORT});
      hand(m.I, 'L', add(plug, [-0.015, 0.012, 0.06]), 'fist'); m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
    lamp = <><Lamp position={base} yaw={lp.yaw} tilt={lp.tilt} on={Math.min(1, k)} s={S}>{got && <LampCuff k={sm((t - ev('cuff') + 0.12) / 0.12)} />}</Lamp><Cable a={add(base, [0.03, 0.03, 0.06])} b={plug} dir={[0, 0, -1]} floor={SIDE[1]} /></>;
  }
  if (inBed) { const m = lie(C, 'nai', -0.05, -0.3, 0, t, BED_TOP + 0.13, 'wide'); arm(m.I, 'L', [0.2, 0.8, -0.95], 'flat', [0.6, 0, -1]); arm(m.I, 'R', [-0.28, 0.8, -0.95], 'flat', [-0.6, 0, -1]); m.w.updateMatrixWorld(true);
    out.push(<P key="nai" o={m.w} />, <mesh key="hump" castShadow receiveShadow position={[-0.05, 0.69, -0.62]} scale={[0.42, 0.22 + Math.sin(t * 1.6) * 0.006, 0.6]} material={M('#5E8FA6', 0.95)}><sphereGeometry args={[1, 18, 12]} /></mesh>,
    <mesh key="feet" castShadow receiveShadow position={[-0.08, 0.74, -0.28]} scale={[0.4, 0.25, 0.2]} material={M('#5E8FA6', 0.95)}><sphereGeometry args={[1, 18, 12]} /></mesh>,
    <mesh key="blanket" castShadow receiveShadow position={[0, 0.7, -0.5]} material={M('#5E8FA6', 0.95)}><boxGeometry args={[1.66, 0.18, 0.9]} /></mesh>); }
  if (up) { const call = is(t, 'call'), pt = sm((t - ev('point') + 0.16) / 0.16); const bounce = 0.02 * Math.abs(Math.sin(t * 7));   // he stands on the bed, right under them
    const m = guy(C, 'nai', -0.05, -0.75, call ? 0.35 : 0.1, t, {y: BED_Y + bounce, face: call ? (Math.sin(t * 15) > 0 ? 'shout' : 'angry') : t > ev('plate') - 0.08 ? 'shout' : 'wide', look: call ? [1.2, 2.2, 3] : t > ev('plate') - 0.15 ? [0.2, 1.6, 3] : [0.3, 2.7, -0.1]});
    if (!call) hand(m.I, 'R', lerp3([-0.35, 1.7, -0.5], [-0.3, 2.56 + 0.02 * Math.sin(t * 16), -0.45], pt), pt > 0.4 ? 'point' : 'flat');
    else { hand(m.I, 'L', [0.34, 1.98 + 0.05 * Math.sin(t * 13), -0.55], 'point'); const q = sm((t - ev('phoneUp')) / 0.22); const ph = lerp3([-0.28, 1.75, -0.45], add(bw(m.I, 'Bip01_Head'), [-0.13, 0.1, 0.05]), q); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup'); out.push(<Phone key="ph" position={ph} rotation={[0, -0.9, 0.15]} />); }
    m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
  if (is(t, 'crash')) { const j = t > ev('burst') ? 1 : 0; const m = guy(C, 'nai', -0.14, -0.25, 0.15, t, {y: BED_Y + 0.1 * j * Math.max(0, Math.sin(cl((t - ev('burst')) / 0.3) * Math.PI)), face: 'wide', look: [0, 1.5, 3]});   // still on the bed, from behind
    if (j) { hand(m.I, 'L', [0.22, 2.25, -0.1], 'open'); hand(m.I, 'R', [-0.5, 2.25, -0.1], 'open'); } m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
  if (got) { const m = guy(C, 'nai', 0.56, -0.36, HP, t, {sit: true, y: 0.14, face: 'angry', look: add(base, [0, 0.1, 0])}); hand(m.I, 'L', lerp3([0.75, 1.0, -0.6], [0.88, 0.98, -0.62], sm((t - ev('found') + 0.1) / 0.14)), 'point'); m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
  // ---- the marine police
  if (boat) { const z = boatZ(t), y = 0.06 + 0.02 * Math.sin(t * 2.2) - waveY(0, z, t); out.push(<PoliceBoat key="boat" position={[0, y, z]} yaw={HP} t={t} seed={1} hero lights={1} />);
    const thr = (t - ev('throw')) , ds = sm((t - ev('drape') + 0.28) / 0.28);
    CREW.forEach((id, i) => { if (is(t, 'empty') && i === 0) return;   // only the two in the net
      if (got && i < 2) {   // two lean over the lamp, fingers on it; the third stays on the bow
        const x = i ? 1.56 : 1.08, zz = -0.02 + i * 0.06, yaw = Math.PI + (i ? 0.35 : -0.1); const p = sm((t - ev('found') + 0.14) / 0.14); const g = guy(C, id, x, zz, yaw, t, {face: t > ev('found') ? 'shout' : 'angry', look: add(base, [0, 0.1, 0]), rx: 0.2});
        hand(g.I, i ? 'R' : 'L', lerp3([x, 1.15, zz - 0.2], add(base, [i ? 0.2 : -0.12, 0.26, 0.2]), p), 'point'); g.w.updateMatrixWorld(true); out.push(<P key={id} o={g.w} />, vest(g, id, yaw, 0.2)); return; }
      const hero = i === 0; const x = net ? (hero ? (is(t, 'empty') ? 0.62 : -0.02) : (i === 1 ? -0.24 : 0.27) * (is(t, 'cast') ? 1.7 : 1)) : [-0.02, -0.4, 0.4][i]; const zz = z - (hero && !is(t, 'empty') ? 1.08 : 0.86);
      const under = is(t, 'empty') && !hero && ds > 0.5; const g = guy(C, id, x, zz, Math.PI, t, {y: DECK + 0.04, face: under ? 'half' : is(t, 'empty') ? 'wide' : hero && thr > -0.1 && net ? 'shout' : 'angry', look: is(t, 'empty') ? (hero ? [-0.1, 2.0, zz] : [0.1, 1.8, -2]) : net ? [0.2, 2.7, 0] : [0.2, 1.8, -1.5], });
      if (hero && is(t, 'cast')) { const w = thr < 0 ? -0.35 * sm((thr + 0.35) / 0.3) : sm(thr / 0.12); const h: V3 = thr < 0 ? [x + 0.35 + w * 0.3, 1.75, zz - 0.1] : lerp3([x + 0.25, 1.75, zz - 0.15], [x + 0.1, 2.45, zz - 0.45], w);
        hand(g.I, 'R', h, thr < 0 ? 'fist' : 'open'); hand(g.I, 'L', add(h, [-0.3, -0.04, 0.02]), thr < 0 ? 'fist' : 'open'); }
      else if (is(t, 'crash')) hand(g.I, i === 2 ? 'R' : 'L', [x + (i === 2 ? 0.3 : -0.3), 1.72, zz - 0.4], 'point');
      g.w.updateMatrixWorld(true); out.push(<P key={id} o={g.w} />, vest(g, id, Math.PI)); });
    if (net) { const f = cl((t - ev('throw')) / (ev('hit') - ev('throw'))); const start: V3 = [0.1, 1.85, z - 1.25], top: V3 = [0.2, 2.62, 0.45], end: V3 = [0.015, 2.47, z - 0.86];
      out.push(<Net key="net" position={ds > 0 || is(t, 'empty') ? lerp3(top, end, ds) : lerp3(start, top, f)} fly={sm(f)} fall={ds} t={t} sx={1.45} drop={1.15} />); }
  }
  return <><Bedroom st={{t, lamp: 0, hideS: true, hideClock: true, hideLamp: true, made: !inBed} as any} /><SouthWall hole={boat && t >= ev('burst')} /><Bricks t={t} t0={ev('burst')} />
    <SideTable /><mesh position={[PORT[0], PORT[1], PORT[2] - 0.03]} material={M('#F2F1ED', 0.5)} castShadow><boxGeometry args={[0.055, 0.06, 0.055]} /></mesh>{lamp}{out}
    <Throw o={a.o} d={a.d} t={t - ev('on')} k={k * 0.95} on={ROOM} len={1.75} beam={is(t, 'beam') ? 0.2 : 0.06} glow={[0.2, 1.45, boat ? 0.5 : 0.1]} gi={0.8} />
    {(up || boat) && <pointLight position={boat ? [0.5, 1.75, got ? -1.5 : -0.5] : [0.5, 1.75, 0.9]} color="#E6E4F2" intensity={boat ? 1.7 : 1.1} distance={5} decay={1.1} />}</>;   // ^ a soft key on the faces
};

/** sparks where the keel drags along the road */
const Sparks: React.FC<{t: number; x: number}> = ({t, x}) => <>{Array.from({length: 26}, (_, i) => { const u = (t * 2.6 + i * 0.137) % 1; const a = ((i * 0.618) % 1 - 0.5) * 2; return <mesh key={i} position={[x + 0.9 - u * 3.2, 0.04 + u * (1 - u) * (0.7 + (i % 5) * 0.2), (i % 2 ? 1 : -1) * 0.5 + a * u * 1.1]} material={MB(i % 3 ? '#FFC85A' : '#FFF3C8')}><boxGeometry args={[0.09, 0.018, 0.018]} /></mesh>; })}</>;
const road = (C: Cast, t: number) => { const x = (t - T('marine').t0) * 7; const y = 0.05 - waveY(x, 0, t) + 0.03 * Math.abs(Math.sin(t * 17));
  return <><Village night={1} t={t} /><hemisphereLight args={['#7F96C8', '#2A2C38', 0.9]} /><directionalLight position={[x + 8, 9, 7]} target-position={[x, 0, 0]} color="#B9CBFF" intensity={1.3} />
    <PoliceBoat position={[x, y, 0]} t={t} seed={1} hero lights={1} /><Sparks t={t} x={x} />
    {CREW.map((id, i) => { const px = x + [1.0, 0.62, 0.62][i], pz = [0, -0.4, 0.4][i]; const g = guy(C, id, px, pz, HP, t, {y: DECK + 0.05 + 0.02 * Math.abs(Math.sin(t * 17)), face: 'angry', look: [px + 8, 1.9, pz]}); if (!i) hand(g.I, 'R', [px + 0.42, 1.68, 0.4], 'point'); g.w.updateMatrixWorld(true);
      return <React.Fragment key={id}><P o={g.w} />{vest(g, id, HP)}</React.Fragment>; })}</>; };

const NBG = {color: '#0E1424'};
export const BED_SHOTS: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0: on the edge of his bed, the new lamp in both hands, its lens to us
  open: (t, lt, C) => ({node: <>{bed(C, t)}<pointLight position={[1.9, 1.9, 0.1]} color="#FFD9A8" intensity={1.5} distance={4} decay={1.4} /></>, cam: mv({pos: [2.0, 1.28, -0.34], look: [0.8, 1.16, -0.4], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: NBG}),
  // the plug goes in; the camera whips up the beam to the ceiling
  lamp: (t, lt, C) => { const u = sm((t - ev('on') - 0.22) / 0.2); return {node: <>{bed(C, t)}<pointLight position={[1.9, 1.7, 0.1]} color="#FFD9A8" intensity={1.1 * (1 - sm((t - ev('on')) / 0.2))} distance={3} decay={1.4} /></>,
    cam: mv({pos: lerp3([1.62, 1.02, -0.2], [1.75, 0.75, -0.1], u), look: lerp3([0.98, 0.7, -0.62], [0.75, 1.75, -0.8], u), fov: lerp(44, 66, u)}, lt, {arrive: 0.03, push: 0.04}), bg: NBG}; },
  // straight up at them
  dolph: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.1, 1.15, 0.25], look: [0.2, 2.7, -0.95], fov: 62}, lt, {arrive: 0.03, push: 0.09, roll: 5}), bg: NBG}),
  // the shop photo's frame: him small in the bed, the lamp beside it, the sea over everything
  swim: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.3, 1.95, 1.75], look: [0.25, 1.5, -1.3], fov: 78}, lt, {arrive: 0.04, push: 0.07}), bg: NBG}),
  charge: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.25, 1.35, 0.95], look: [-0.05, 2.14, -0.7], fov: 58}, lt, {arrive: 0.04, push: 0.1}), bg: NBG}),
  accuse: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.35, 1.0, 1.5], look: [0.0, 2.22, -0.7], fov: 60}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.012 : 0}), bg: NBG}),
  call: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.35, 1.72, 0.5], look: [-0.05, 2.14, -0.75], fov: 54}, lt, {arrive: 0.04, push: 0.14}), bg: NBG}),
  // a police boat doing 25 km/h down a dry village road
  marine: (t, lt, C) => { const x = lt * 7; return {node: road(C, t), cam: mv({pos: [x + 4.6, 0.75, 1.7], look: [x + 0.5, 1.25, 0], fov: 50}, lt, {arrive: 0.04, push: 0.12, shake: 0.012, roll0: -3}), bg: {color: '#0E1630', fog: ['#0E1630', 20, 90]}}; },
  // from the head of the bed, past the lamp: the wall goes, the boat comes in
  crash: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.75, 1.5, -2.0], look: [0.25, 1.12, 2.0], fov: 70}, lt, {arrive: 0, push: 0.05, shake: near(t, [ev('burst')], 0.5) ? 0.04 : near(t, [ev('stop')], 0.15) ? 0.02 : 0}), bg: NBG}),
  cast: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.45, 1.2, -1.3], look: [0.1, 2.12, 1.0], fov: 66}, lt, {arrive: 0.03, push: 0.07}), bg: NBG}),
  empty: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [0.15, 1.3, -0.95], look: [0.1, 2.06, 1.7], fov: 60}, lt, {arrive: 0.03, push: 0.06, shake: near(t, [ev('drape')], 0.1) ? 0.01 : 0}), bg: NBG}),
  // the whole beam, ceiling to lamp; then down it to the lamp
  beam: (t, lt, C) => { const u = sm((t - ev('tilt') - 0.2) / 0.4); return {node: bed(C, t), cam: mv({pos: lerp3([-0.45, 1.25, -1.75], [0.5, 1.15, -1.5], u), look: lerp3([0.6, 1.56, -0.55], [1.06, 0.82, -0.72], u), fov: lerp(80, 44, u)}, lt, {arrive: 0, push: 0.03}), bg: NBG}; },
  culprit: (t, lt, C) => ({node: bed(C, t), cam: mv({pos: [1.1, 1.05, -1.98], look: [1.05, 0.92, -0.5], fov: 63}, lt, {arrive: 0.03, push: 0.1, shake: near(t, [ev('found'), ev('cuff')], 0.1) ? 0.01 : 0}), bg: NBG}),
};
void THREE;
