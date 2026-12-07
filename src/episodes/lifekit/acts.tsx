import React from 'react';
import * as THREE from 'three';
import {resetTurn, rot, ik, fingers} from '../../pov/acting/ik';
import {makeGavel} from '../AbsurdEp1/props';
import {ps, body, hideProps, prop, strike, loc, P, V, V3, Cast} from './stage';

/** lifekit acts (2026-12-07): the people helpers EP35–38 each copied into shots.tsx, in one place for EP39 on. */
export const HP = Math.PI / 2;
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
/** a point given in the frame of an upright thing turned by yaw (x = its left-to-right, z = out of its face) → world */
export const on = (p: V3, yaw: number, x: number, y: number, z: number): V3 => [p[0] + Math.cos(yaw) * x + Math.sin(yaw) * z, p[1] + y, p[2] - Math.sin(yaw) * x + Math.cos(yaw) * z];

export type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string};
/** pose one person for this frame (every drawn person comes through here: it hides props of other shots and clears old turns) */
export const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'walk') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };
/** an arm with its own elbow pole (lying, flying or lifted bodies: the pole of hand() is for a standing one) */
export const arm = (I: any, sd: 'L' | 'R', to: V3, shape: string, pole: V3) => { fingers(I, sd, shape as any, 1); ik(I, sd, loc(I, to), V(...pole), 1); };
/** where someone is who leaves path[0] at t0 and follows the polyline at v m/s */
export const walk = (path: [number, number][], t: number, t0: number, v: number) => {
  const segs = path.slice(1).map((q, i) => { const p = path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - t0) * v); const moving = d > 0 && d < tot; d = Math.min(d, tot); let acc = 0;
  for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1;
    return {x: s.p[0] + (s.q[0] - s.p[0]) * k, z: s.p[1] + (s.q[1] - s.p[1]) * k, yaw: Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]), moving, odo: d}; } acc += s.l; }
  return {x: path[0][0], z: path[0][1], yaw: 0, moving: false, odo: 0};
};
/** EP30's judge rig on the EP1 Court bench: the gavel's head lands on a block at `gavel` (seconds) */
export const Judge = (C: Cast, t: number, gavel: number, o: {look?: V3; face?: string} = {}) => { const I = C.judge;
  const pose = (tt: number) => { hideProps(I); resetTurn(I);
    const w = body(I, ps('judge', 0, -3.25, 0, tt, {poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01', lookW: o.look ?? [0, 1.6, 0.6], face: o.face ?? (tt > gavel - 0.35 && tt < gavel + 0.5 ? 'shout' : 'angry')}), tt, 1.25);
    const g = prop(I, 'gavel', 'Bip01_R_Hand', makeGavel, [8, 0, 0], [0, HP, 0]); const up = strike(tt, gavel, 0.4);
    rot(I.bones.Bip01_R_UpperArm, 1, 0, 0, -0.25 - up, I.root); rot(I.bones.Bip01_R_Forearm, 1, 0, 0, -0.7 - up * 0.6, I.root); w.updateMatrixWorld(true); return {w, g}; };
  let bb = new THREE.Box3(), top = -1e9; pose(gavel).g.traverse((m: any) => { if (!m.isMesh) return; const b = new THREE.Box3().setFromObject(m); const cy = (b.min.y + b.max.y) / 2; if (cy > top) { top = cy; bb = b; } });
  const blk: V3 = [(bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2]; const {w} = pose(t);
  return {I, w, node: <><P o={w} />
    <mesh position={[blk[0], blk[1] - 0.03, blk[2]]} castShadow><boxGeometry args={[0.3, 0.06, 0.26]} /><meshLambertMaterial color="#5A3019" /></mesh>
    {/* his desk on the bench: it carries the block and hides the raised legs */}
    {blk[1] - 0.06 > 1.5 && <><mesh position={[0, (blk[1] - 0.06 + 1.5) / 2, blk[2] + 0.1]} castShadow receiveShadow><boxGeometry args={[1.9, blk[1] - 0.06 - 1.5, 0.3]} /><meshLambertMaterial color="#7A4526" /></mesh>
      <mesh position={[0, blk[1] - 0.075, blk[2] + 0.1]} receiveShadow><boxGeometry args={[2.0, 0.035, 0.36]} /><meshLambertMaterial color="#5A3019" /></mesh></>}</>};
};
