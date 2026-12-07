import React from 'react';
import {ev, SHOTS, lerp3, cl, lerp, pop} from './data';
import {PoliceCar} from '../AbsurdEp7/props';
import {Phone} from '../AbsurdEp16/props';
import {Car, Moths, Smoke} from '../lifekit/props';
import {bw, P, CamRig, mv, near, sm, V3, Cast, ShotOut, hand, toward} from '../lifekit/stage';
import {HP, add, hash, guy, on} from '../lifekit/acts';
import {rot} from '../../pov/acting/ik';
import {STATION} from './cast';
import {Station, Pump, PX, Nozzle, tail, holster, DOWN, Notes, Pockets, Key, Road, Gauge, Bicycle, AirPost, Chuck, Loot, Horn} from './props';

export {CamRig};
/** EP41 คดีหัวจ่ายน้ำมัน. He stops for fuel. The nozzle points at him and his money is gone: robbery (ชิงทรัพย์). Ten police cars surround the station and order
 *  it to put the weapon down; it is hung up at once, because that is what one does with a nozzle. Every nozzle is cuffed. On the way back all ten cars run dry,
 *  so the cuffs come off again and it fills them: the whole station has been robbed. The inspector now chases thieves on a bicycle, and its tyre goes flat.
 *  The nozzle only does what it does: it fills a tank and the meter runs.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT; +x is screen right for a lens on the +z side)
 *  station  the island along x at z 0, pumps PX facing +z, nozzle N (red, x 0.18) of the middle pump is the accused. His car CARP is parked on the left of the lane.
 *           The attendant (pumpboy) at A0, the man at M0. Ten cars on an ellipse RX × RZ round the island, noses in. In `refill` the police cars queue in the same lane.
 *  road     along z. The convoy stands at x −1.7, car i at z −4.7 i, noses +z. The bicycle rides +z.
 *  air      the air post at AP on the forecourt; the inspector stops at B0, the attendant offers the hose.
 *
 *  TRAPS OF THIS EPISODE
 *  1. `aim` and `robbed` are the same picture: same lens, same nozzle, first him, then the whole station.
 *  2. Ten is said twice: ten cars in the ring from above, ten in the line on the road, ten people with their pockets out.
 *  3. The meter: 0 → 2,000 for him, → 20,000 for ten cars.
 *  4. The nozzle is in the attendant's hand from `draw` until `hang`; it is never pointed by anyone on purpose.
 *  5. Cuffs: from `snap` on the red one, from `c0` on all twelve, off the red one at `unlock`. The others stay cuffed.
 *  6. The attendant stays friendly all the way through. */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t >= T(n).t0 - 1e-4;
const N = 2, CARP: V3 = [-2.75, 0, 2.3], A0 = {x: -0.25, z: 1.0}, M0 = {x: 1.0, z: 1.25}, MA = {x: 1.5, z: 1.2}, RX = 5.9, RZ = 9.3;
const AIMED: V3 = [0.26, 1.32, 1.0], AIMD: V3 = [1, 0.06, 0.14], UPR: V3 = [0.05, 1.36, 1.3], UPD: V3 = [0.2, 0.97, 0.12], TANK: V3 = [-0.3, 0.86, 1.32], TANKD: V3 = [-0.25, -0.15, 1];

/** both hands up beside the head, k 0…1 */
const handsUp = (I: any, p: V3, yaw: number, k: number, t: number, i = 0) => { const w = 0.015 * Math.sin(t * 13 + i * 2); (['L', 'R'] as const).forEach((sd) => { const q = sd === 'L' ? 1 : -1; hand(I, sd, lerp3(on(p, yaw, q * 0.33, 0.95, 0.16), on(p, yaw, q * 0.36, 1.72 + w, 0.14), k), 'open'); }); };
/** hands at the hips holding the linings */
const atPockets = (I: any, p: V3, yaw: number, k: number) => (['L', 'R'] as const).forEach((sd) => { const q = sd === 'L' ? 1 : -1; hand(I, sd, on(p, yaw, q * (0.3 + 0.04 * k), 0.9 - 0.02 * k, 0.17), 'fist'); });

// =====================================================================================================
// THE STATION
// =====================================================================================================
const ring = (i: number, k: number) => { const a = (i / 10) * Math.PI * 2; const x = RX * Math.cos(a), z = RZ * Math.sin(a), g = 1 + (1 - k) * 1.5; return {p: [x * g, 0, z * g] as V3, yaw: Math.atan2(z, -x)}; };
/** the way in: two from the kerb, eight along the road (one lane each way, crossing the view), a turn, then nose to the island */
const come = (i: number, k: number) => { const e = ring(i, 1), s = e.p[0] >= 0 ? 1 : -1; const front = e.p[2] > 7; if (front) k = Math.min(1, k * 1.4); const lane = s > 0 ? 14 : 15.8; const P0 = front ? [s * 3.4, 12.6] : [-s * (2.5 + 4.6 * (i % 5)), lane], P1 = front ? [e.p[0], 12.4] : [s * 9, lane], P2 = [e.p[0], e.p[2]]; const q = (c: 0 | 1) => (1 - k) ** 2 * P0[c] + 2 * k * (1 - k) * P1[c] + k * k * P2[c], v = (c: 0 | 1) => 2 * (1 - k) * (P1[c] - P0[c]) + 2 * k * (P2[c] - P1[c]); const h = Math.atan2(-v(1), v(0)); let d = e.yaw - h; d = Math.atan2(Math.sin(d), Math.cos(d)); return {p: [q(0), 0, q(1)] as V3, yaw: h + d * sm((k - 0.6) / 0.4)}; };
const arrive = (t: number, i: number) => sm((t - T('arrive').t0 + 0.15 - 0.03 * (i % 4)) / (ev('brake') - T('arrive').t0 + 0.2));
const cuffed = (t: number, pump: number) => (i: number) => { if (pump === 0 && i === N) { return t < ev('unlock') ? pop((t - ev('snap')) / 0.18) : 1 - sm((t - ev('unlock')) / 0.1); } const order = [0, 1, 2].indexOf(pump) * 4 + i; return pop((t - ev('c0') - (order / 12) * (ev('c1') - ev('c0'))) / 0.16); };
const baht = (t: number) => from(t, 'robbed') ? 20000 : from(t, 'refill') ? Math.round(20000 * cl((t - T('refill').t0) / (T('robbed').t0 - T('refill').t0)) / 137) * 137 : from(t, 'meter') ? Math.min(2000, Math.round(2000 * cl((t - ev('roll0')) / (ev('roll1') - ev('roll0'))) / 37) * 37 + (t > ev('roll1') - 0.03 ? 40 : 0)) : 0;
const nozzle = (t: number): {at: V3; dir: V3; held: boolean} => { const h = holster(0, N);
  if (from(t, 'pockets')) return {at: h, dir: DOWN, held: false}; if (from(t, 'robbed') || from(t, 'aim') && !from(t, 'meter')) { const s = from(t, 'robbed') ? ev('stick') : ev('aim'); const k = sm((t - s + 0.14) / 0.16); return {at: lerp3([0.12, 1.05, 0.95], AIMED, k), dir: lerp3([0.7, -0.7, 0.3], AIMD, k), held: true}; }
  if (from(t, 'refill') || from(t, 'meter') && !from(t, 'charge')) return {at: TANK, dir: TANKD, held: true}; if (t > ev('hang')) return {at: h, dir: DOWN, held: false};
  if (from(t, 'holster')) { const k = sm((t - ev('hang') + 0.2) / 0.2); return {at: lerp3(UPR, h, k), dir: lerp3(UPD, DOWN, k), held: true}; }
  if (from(t, 'charge')) return {at: UPR, dir: UPD, held: true}; if (t > ev('draw')) { const k = sm((t - ev('draw')) / 0.35); return {at: lerp3(h, [0.12, 1.22, 1.0], k), dir: lerp3(DOWN, [0.85, 0.1, 0.4], k), held: true}; } return {at: h, dir: DOWN, held: false}; };
const pumps = (t: number) => { const z = nozzle(t); return <>{PX.map((x, i) => <Pump key={i} x={x} no={i + 1} baht={i ? 0 : baht(t)} out={i === 0 && z.held ? N : -1} held={i === 0 && z.held ? tail(z.at, z.dir) : undefined} cuff={cuffed(t, i)} />)}{z.held && <Nozzle at={z.at} dir={z.dir} c={N} />}</>; };
const dek = (C: Cast, t: number) => { const z = nozzle(t); const a = from(t, 'holster') && !from(t, 'refill'); const aim = from(t, 'aim') && !from(t, 'meter') || from(t, 'robbed'); const fill = from(t, 'fill') && !from(t, 'aim'); const x = a || fill ? -0.04 : A0.x, zz = a || fill ? 0.92 : A0.z; const yaw = a ? 2.3 : fill ? lerp(2.2, 1.1, sm((t - ev('draw') - 0.05) / 0.4)) : aim ? 1.5 : from(t, 'refill') ? 0.1 : z.held || from(t, 'fill') ? 0.55 : 0.9;
  const g = guy(C, 'pumpboy', x, zz, yaw, t, {face: aim || !from(t, 'order') ? 'open' : from(t, 'refill') ? 'open' : 'wide', look: aim ? [1.5, 1.5, 1.2] : a ? [1.5, 1.4, 4] : [0.8, 1.5, 3]}); const up = from(t, 'holster') && !from(t, 'refill') ? sm((t - ev('hang') - 0.08) / 0.22) : 0;
  if (up > 0) handsUp(g.I, [x, 0, zz], yaw, up, t); else { const reach = !z.held && from(t, 'fill'); if (z.held || reach) hand(g.I, 'R', add(z.at, [-0.03, -0.03, 0]), 'fist'); else hand(g.I, 'R', on([x, 0, zz], yaw, -0.3, 0.92, 0.1), 'open'); hand(g.I, 'L', on([x, 0, zz], yaw, 0.32, 0.92, 0.12), 'open'); } g.w.updateMatrixWorld(true); return <P key="dek" o={g.w} />; };
const man = (C: Cast, t: number) => { const out: React.ReactNode[] = []; const aim = from(t, 'aim') && !from(t, 'meter'), emp = from(t, 'empty') && !from(t, 'charge'), call = from(t, 'call'), chg = from(t, 'charge') && !call; const q = aim ? MA : M0; const yaw = aim ? -1.6 : chg ? -0.65 : call ? 0.15 + 0.07 * Math.sin(t * 6.5) : 0.05; const p: V3 = [q.x, 0, q.z];
  const g = guy(C, 'nai', q.x, q.z, yaw, t, {face: aim ? (t > ev('aim') ? 'wide' : 'open') : emp ? 'wide' : call ? (t > ev('phoneUp') + 0.1 && Math.sin(t * 15) > 0 ? 'shout' : 'angry') : chg ? (t > ev('plate') - 0.1 ? 'shout' : 'angry') : 'open', look: aim ? add(AIMED, [0, 0.06, 0]) : emp ? [1.0, 0.7, 2.6] : chg ? [-0.5, 1.5, 2.7] : call ? [1.6, 1.4, 5] : from(t, 'fill') ? [-0.2, 1.4, 1.4] : [0.75, 1.25, 2.2]}); const I = g.I;
  if (aim) { handsUp(I, p, yaw, sm((t - ev('aim') - 0.04) / 0.16), t); g.w.updateMatrixWorld(true); out.push(<Notes key="n" position={add(bw(I, 'Bip01_R_Hand'), [-0.04, 0.06, 0])} rotation={[0, -HP, 0.1]} />); } else if (emp) atPockets(I, p, yaw, sm((t - ev('pocket')) / 0.2));
  else if (call) { const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([q.x - 0.3, 1.0, q.z + 0.25], add(bw(I, 'Bip01_Head'), [-0.15, 0.07, 0.1]), k); hand(I, 'R', add(ph, [-0.04, -0.08, 0]), 'cup'); hand(I, 'L', [q.x + 0.36, 1.28 + 0.08 * Math.sin(t * 12), q.z + 0.26], 'point'); out.push(<Phone key="ph" position={ph} rotation={[0, -0.9, 0.15]} />); }
  else if (chg) { const k = sm((t - ev('point') + 0.12) / 0.15); hand(I, 'R', lerp3([q.x - 0.35, 1.0, q.z + 0.2], toward([q.x - 0.14, 1.4, q.z], add(UPR, [0, 0.12, 0]), 0.52), k), k > 0.5 ? 'point' : 'flat'); hand(I, 'L', on(p, yaw, 0.32, 0.9, 0.1), 'fist'); }
  else { const n: V3 = [q.x - 0.22, 1.2 + 0.015 * Math.sin(t * 6), q.z + 0.38]; hand(I, 'R', add(n, [0, -0.05, -0.02]), 'fist'); hand(I, 'L', [q.x + 0.08 + 0.07 * Math.sin(t * 9), 1.3, q.z + 0.4], 'flat'); out.push(<Notes key="n" position={n} rotation={[-0.15, 0.1, 0.12 + 0.04 * Math.sin(t * 9)]} />); }
  g.w.updateMatrixWorld(true); out.push(<P key="m" o={g.w} />); if (emp || chg || call) out.push(<Pockets key="pk" I={I} yaw={yaw} k={emp ? pop((t - ev('pocket')) / 0.22) : 1} t={t} />); if (emp) out.push(<Moths key="mo" center={[q.x + 0.3, 1.15, q.z + 0.45]} r={0.22} n={3} t={t} size={0.028} />); return <>{out}</>; };
const cop = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: any = {}) => { const g = guy(C, id, x, z, yaw, t, o); return {...g, p: [x, 0, z] as V3, yaw}; };
const done = (g: {I: any; w: any}, key: string) => { g.w.updateMatrixWorld(true); return <P key={key} o={g.w} />; };
const station = (C: Cast, t: number) => { const o: React.ReactNode[] = []; const police = from(t, 'arrive') && !from(t, 'unlock');
  if (police) for (let i = 0; i < 10; i++) { const k = arrive(t, i), r = ring(i, k); const b = t - ev('brake'); const d = come(i, k); o.push(<PoliceCar key={'c' + i} t={t} position={k < 1 ? d.p : r.p} yaw={k < 1 ? d.yaw : r.yaw} seed={i} spin={k < 1 ? -18 : 0} pitch={b > 0 ? -0.05 * Math.exp(-b * 6) * Math.cos(b * 16) : -0.02} />); }
  if (!from(t, 'unlock')) o.push(<Car key="car" position={CARP} yaw={-HP} color="#D9B84A" />);
  if (!from(t, 'arrive')) o.push(<React.Fragment key="man">{man(C, t)}</React.Fragment>);
  if (!(from(t, 'meter') && !from(t, 'empty')) && !(from(t, 'all') && !from(t, 'refill')) && !from(t, 'cuff') || from(t, 'refill') && !from(t, 'pockets')) o.push(<React.Fragment key="dek">{dek(C, t)}</React.Fragment>);
  if (from(t, 'order') && !from(t, 'cuff')) { const g = cop(C, 'insp', 0, 6.2, Math.PI, t, {face: Math.sin(t * 16) > 0 ? 'shout' : 'angry', look: [0, 1.35, 1]}); const k = sm((t - ev('mega') + 0.15) / 0.18); const mp = lerp3([0.28, 1.05, 5.9], [0.1, 1.5, 5.86], k); hand(g.I, 'R', add(mp, [0.02, -0.03, 0.03]), 'fist'); hand(g.I, 'L', [-0.34, 1.36 + 0.03 * Math.sin(t * 11), 5.72], 'point'); o.push(done(g, 'insp'), <Horn key="mg" position={mp} rotation={[0, Math.PI, 0]} />);
    [['offB', -0.72], ['offC', 0.76], ['st1', -1.4], ['st2', 1.42]].forEach(([id, x]: any, i) => { const c = cop(C, id, x, 6.75 + (i > 1 ? 0.35 : 0), Math.PI, t, {face: 'angry', look: [0, 1.35, 1]}); const a: V3 = [x * 0.86, 1.38 + 0.008 * Math.sin(t * 9 + i), 6.28 + (i > 1 ? 0.35 : 0)]; hand(c.I, 'R', add(a, [0.03, 0, 0]), 'point'); hand(c.I, 'L', add(a, [-0.04, -0.03, 0.03]), 'fist'); o.push(done(c, id)); }); }
  if (from(t, 'cuff') && !from(t, 'all')) { const g = cop(C, 'offC', -0.14, 0.95, 2.2, t, {face: 'angry', look: [0.2, 1.05, 0.45]}); const k = sm((t - ev('snap') + 0.18) / 0.16); hand(g.I, 'R', lerp3([0.12, 1.2, 0.95], [0.24, 1.1, 0.64], k), 'fist'); hand(g.I, 'L', [0.06, 1.2, 0.55], 'flat'); o.push(done(g, 'offC')); }
  if (from(t, 'all') && !from(t, 'unlock')) [['insp', -1.5, 1.1], ['offB', -2.3, 1.05], ['offC', -3.1, 1.0]].forEach(([id, x, z]: any, i) => { const g = cop(C, id, x, z, 1.35, t, {face: 'half', look: [4, 1.6, 1.6]}); hand(g.I, 'L', on(g.p, 1.35, 0.3, 1.0, 0.06), 'fist'); hand(g.I, 'R', on(g.p, 1.35, -0.3, 1.0, 0.06), 'fist'); o.push(done(g, id)); });
  if (from(t, 'unlock') && !from(t, 'refill')) { const g = cop(C, 'insp', -0.1, 0.96, 2.2, t, {face: 'half', look: [0.25, 1.05, 0.45]}); const k = sm((t - ev('key') + 0.2) / 0.2); const kp: V3 = lerp3([0.2, 1.15, 0.85], [0.3, 1.03, 0.54], k); hand(g.I, 'R', add(kp, [-0.06, 0.01, 0.2]), 'fist'); hand(g.I, 'L', [0.06, 1.2, 0.55], 'flat'); o.push(done(g, 'insp'), <Key key="k" position={kp} turn={HP * sm((t - ev('unlock') + 0.18) / 0.16)} s={1.5} />); }
  if (from(t, 'refill') && !from(t, 'robbed')) { for (let i = 0; i < 10; i++) o.push(<PoliceCar key={'q' + i} t={t} position={[-0.9 + i * 4.1, 0, 2.35]} yaw={Math.PI} seed={i} />);
    const g = cop(C, 'insp', 0.75, 1.05, -0.5, t, {face: 'half', look: [0.2, 0.7, 2.4]}); hand(g.I, 'R', on(g.p, -0.5, -0.08, 0.95, 0.2), 'fist'); hand(g.I, 'L', on(g.p, -0.5, 0.08, 0.95, 0.2), 'fist'); o.push(done(g, 'insp')); }
  if (from(t, 'robbed') && !from(t, 'pockets')) STATION.forEach((id, i) => { const r = i === 0 ? [1.5, 1.2] : [2.35 + 0.62 * Math.floor((i - 1) / 3), 0.75 + 0.62 * ((i - 1) % 3) + 0.14 * Math.floor((i - 1) / 3)]; const g = cop(C, id, r[0], r[1], -1.6, t, {face: t > ev('stick') ? (i % 3 === 1 ? 'shout' : 'wide') : 'half', look: add(AIMED, [0, 0.06, 0])}); handsUp(g.I, g.p, -1.6, sm((t - ev('stick') - 0.04 - 0.03 * i) / 0.16), t, i); o.push(done(g, id)); });
  if (from(t, 'pockets') && !from(t, 'air')) STATION.forEach((id, i) => { const row = i < 3 ? 0 : i < 7 ? 1 : 2; const x = row === 0 ? [0, -0.72, 0.72][i] : row === 1 ? (i - 4.5) * 0.72 : (i - 8) * 0.72, z = 4.2 - row * 0.95; const tt = ev('turnout') + 0.05 * ((i * 3) % 10) * 0.6; const g = cop(C, id, x, z, 0, t, {face: i % 3 === 0 ? 'wide' : i % 3 === 1 ? 'closed' : 'half', look: [x * 0.6, 0.9, 7]}); atPockets(g.I, g.p, 0, sm((t - tt) / 0.18)); o.push(done(g, id), <Pockets key={id + 'p'} I={g.I} yaw={0} k={pop((t - tt) / 0.22)} t={t + i} />); });
  return <><Station t={t} pumps={pumps(t)} r={from(t, 'ring') && !from(t, 'order') ? 16 : 11} />{o}</>; };

// =====================================================================================================
// THE ROAD HOME
// =====================================================================================================
const CX = -1.7, GAP = 4.7;
const roll = (t: number) => { const u = t - T('stall').t0, d = ev('dead') - T('stall').t0; const k = cl(u / d); return 4.4 * d * (k - k * k / 2); };
const road = (C: Cast, t: number) => { const o: React.ReactNode[] = []; const push = from(t, 'push'), gap = push ? 6.2 : GAP; const z0 = push ? (t - T('push').t0) * 0.55 : roll(t); const off = t > ev('dead');
  for (let i = 0; i < 10; i++) { const jerk = !push && !off ? 0.12 * Math.sin(t * 17 + i * 1.7) * cl((t - T('stall').t0) * 4) : 0; o.push(<PoliceCar key={i} t={off ? ev('dead') : t} position={[CX, 0, z0 - i * gap + jerk]} yaw={-HP} pitch={jerk * 0.15} seed={i} spin={0} />);
    if (off && !push && i < 6) o.push(<Smoke key={'s' + i} from={[CX, 0.85, z0 - i * gap + 1.2]} t={t - ev('dead')} n={5} rise={1.2} size={0.35} seed={i} />);
    if (push) { const id = STATION[i], z = z0 - i * gap - 2.5; const g = guy(C, id, CX + 0.25, z, 0, t, {face: Math.sin(t * 6 + i) > 0 ? 'closed' : 'shout', look: [CX, 1.1, z + 4], moving: true, odo: (t - T('push').t0) * 0.55 + i * 0.31, rx: 0.32}); hand(g.I, 'L', [CX + 0.45, 0.98, z + 0.68], 'flat'); hand(g.I, 'R', [CX + 0.02, 0.98, z + 0.68], 'flat'); o.push(done(g, id)); } }
  return <><Road t={t} at={[0, 0, push ? -6 : -14]} r={push ? 12 : 26} />{o}</>; };

// =====================================================================================================
// THE BICYCLE
// =====================================================================================================
const VB = 3.1, SEAT = 0.45;
const rider = (C: Cast, t: number, p: V3, yaw: number, o: {spin: number; face: string; look: V3; up?: number; flat?: number}) => { const r = on(p, yaw, 0, 0, -0.22); const g = guy(C, 'insp', r[0], r[2], yaw, t, {sit: true, y: SEAT, face: o.face, look: o.look}); const I = g.I;
  (['L', 'R'] as const).forEach((sd) => { const a = o.spin * 0.45 + (sd === 'L' ? 0 : Math.PI); const s = o.spin ? Math.sin(a) : sd === 'L' ? 0.5 : -0.5; rot(I.bones[`Bip01_${sd}_Thigh`], 1, 0, 0, 0.42 + 0.3 * s, I.root); rot(I.bones[`Bip01_${sd}_Calf`], 1, 0, 0, 0.12 + 0.25 * (o.spin ? Math.cos(a) : 0), I.root); }); g.w.updateMatrixWorld(true);
  (['L', 'R'] as const).forEach((sd) => { const q = sd === 'L' ? 1 : -1; hand(I, sd, lerp3(on(p, yaw, q * 0.27, 1.24, 0.08), on(p, yaw, q * 0.38, 2.1, 0.0), o.up ?? 0), (o.up ?? 0) > 0.4 ? 'open' : 'fist'); }); return <><Bicycle position={p} yaw={yaw} roll={o.spin} t={t} flat={o.flat} lean={o.spin ? 0.05 * Math.sin(o.spin * 0.45) : 0.02} />{done(g, 'rider')}</>; };
const ride = (C: Cast, t: number) => { const z = (t - T('bike').t0) * VB; const o: React.ReactNode[] = [];
  if (from(t, 'chase')) { const zt = z + 2.6 + (t - T('chase').t0) * 0.15; const g = guy(C, 'thief', 1.05, zt, 0, t, {moving: true, odo: zt, loco: 'run', look: [1.0, 1.5, zt + 5]}); const b: V3 = [0.8, 1.28 + 0.03 * Math.sin(t * 18), zt - 0.22]; hand(g.I, 'R', [0.85, 1.45, zt + 0.16], 'fist'); o.push(done(g, 'thief'), <Loot key="l" position={b} rotation={[0.2, 0.2, 0.1 * Math.sin(t * 18)]} />); }
  return {z, node: <><Road t={t} at={[0, 0, z]} r={12} />{rider(C, t, [-0.25, 0, z], 0, {spin: z * 3.1, face: Math.sin(t * 8) > 0 ? 'shout' : 'angry', look: [0.6, 1.5, z + 6]})}{o}</>}; };
const AP: V3 = [1.02, 0, 4.2], B0: V3 = [0.35, 0, 5.6];
const air = (C: Cast, t: number) => { const k = sm((t - ev('offer') + 0.2) / 0.22), up = sm((t - ev('up')) / 0.16); const g = guy(C, 'pumpboy', 1.72, 5.6, -1.15, t, {face: 'open', look: [0.5, 1.6, 6.6]}); const at = lerp3([1.5, 1.0, 5.65], [1.2, 1.36, 5.72], k), dir: V3 = lerp3([-0.5, -0.8, 0.1], [-1, 0.16, 0], k); hand(g.I, 'R', add(at, [0.03, -0.03, 0]), 'fist'); hand(g.I, 'L', on([1.72, 0, 5.75], -1.5, 0.3, 0.92, 0.1), 'open');
  return <><Station t={t} pumps={pumps(t)} />{done(g, 'dek')}<Chuck at={at} dir={dir} /><AirPost position={AP} held={add(at, [0.06, -0.08, 0])} />{rider(C, t, B0, 0.7, {spin: 0, face: up > 0.2 ? 'wide' : 'half', look: k > 0.5 ? [1.5, 1.5, 7.2] : [1.2, 0.9, 7.2], up, flat: 1})}</>; };

// =====================================================================================================
const DAYBG = {color: '#BFDCEB'}, DARK = {color: '#1B1D22'};
const AIMCAM = {pos: [-0.08, 1.56, 0.8] as V3, look: [1.5, 1.42, 1.22] as V3, fov: 58};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0: a fan of banknotes, counted, at the pump
  open: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [1.0, 1.42, 3.45], look: [0.88, 1.38, 1.2], fov: 42}, lt, {arrive: 0.04, push: 0.08}), bg: DAYBG}),
  fill: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.9, 1.75, 6.3], look: [0.02, 1.4, 0.6], fov: 50}, lt, {arrive: 0.04, push: 0.06}), bg: DAYBG}),
  // along the nozzle: hands up
  aim: (t, lt, C) => ({node: station(C, t), cam: mv(AIMCAM, lt, {arrive: 0.02, push: 0.08, shake: near(t, [ev('aim')], 0.1) ? 0.008 : 0}), bg: DAYBG}),
  meter: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.03, 1.64, 2.5], look: [0, 1.55, 0.3], fov: 50}, lt, {arrive: 0.02, push: 0.06, shake: t > ev('roll0') && t < ev('roll1') ? 0.003 : 0}), bg: DAYBG}),
  empty: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [1.15, 1.3, 3.75], look: [1.0, 1.16, 1.25], fov: 46}, lt, {arrive: 0.03, push: 0.08}), bg: DAYBG}),
  charge: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [-0.75, 1.3, 3.2], look: [0.78, 1.4, 1.22], fov: 44}, lt, {arrive: 0.02, push: 0.1}), bg: DAYBG}),
  accuse: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [-0.25, 0.85, 4.6], look: [0.36, 1.62, 1.1], fov: 54 - 4 * sm((t - ev('plate')) / 0.17)}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: DAYBG}),
  call: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.65, 1.5, 3.05], look: [0.96, 1.5, 1.25], fov: 40}, lt, {arrive: 0.05, push: 0.14}), bg: DAYBG}),
  // they brake in front of the lens
  arrive: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.2, 1.25, 1.75], look: [0, 1.0, 9], fov: 74}, lt, {arrive: 0, push: 0.04, shake: near(t, [ev('brake')], 0.25) ? 0.014 : 0.006}), bg: DAYBG}),
  // from above: ten
  ring: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0, 25.5, 14.2], look: [0, 0, 3.1], fov: 60}, lt, {arrive: 0.03, push: 0.06, roll: 2 * lt}), bg: DAYBG}),
  order: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.95, 1.3, 3.7], look: [-0.02, 1.4, 6.3], fov: 50}, lt, {arrive: 0.03, push: 0.1, shake: t > ev('mega') ? 0.003 : 0}), bg: DAYBG}),
  holster: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.95, 1.45, 2.75], look: [-0.16, 1.28, 0.65], fov: 50}, lt, {arrive: 0.02, push: 0.08, shake: near(t, [ev('hang')], 0.08) ? 0.008 : 0}), bg: DAYBG}),
  cuff: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.8, 1.32, 1.6], look: [0.13, 1.04, 0.45], fov: 48}, lt, {arrive: 0.02, push: 0.1, shake: near(t, [ev('snap')], 0.1) ? 0.01 : 0}), bg: DAYBG}),
  // down the row: twelve nozzles, twelve cuffs
  all: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [3.3, 1.4, 1.75], look: [-0.9, 0.98, 0.5], fov: 48}, lt, {arrive: 0.02, push: 0.12}), bg: DAYBG}),
  gauge: (t, lt) => ({node: <Gauge f={lerp(0.34, 0.0, sm((t - T('gauge').t0) / (ev('empty') - T('gauge').t0)))} lamp={t > ev('empty') - 0.12 ? 1 : 0} t={t} />, cam: mv({pos: [0.06, 0.16, 2.15], look: [0, 0.04, 0], fov: 38}, lt, {arrive: 0.02, push: 0.12}), bg: DARK}),
  // ten in a line, dead
  stall: (t, lt, C) => ({node: road(C, t), cam: mv({pos: [7.5, 10.5, 14.5], look: [-2.5, 0, -11], fov: 51}, lt, {arrive: 0.03, push: 0.05}), bg: DAYBG}),
  push: (t, lt, C) => ({node: road(C, t), cam: mv({pos: [2.9, 2.3, -13.2], look: [-1.5, 0.8, -5.6], fov: 50}, lt, {arrive: 0.02, push: 0.05}), bg: DAYBG}),
  unlock: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.7, 1.36, 1.6], look: [0.13, 1.06, 0.45], fov: 46}, lt, {arrive: 0.02, push: 0.1}), bg: DAYBG}),
  // the queue
  refill: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [-2.5, 3.8, 5.7], look: [0.62, 0.8, 1.4], fov: 54}, lt, {arrive: 0.03, push: 0.07}), bg: DAYBG}),
  // the picture of `aim`, with the whole station in it
  robbed: (t, lt, C) => ({node: station(C, t), cam: mv({...AIMCAM, pos: [-0.12, 1.68, 0.8], fov: 62}, lt, {arrive: 0.02, push: 0.06, shake: near(t, [ev('stick')], 0.1) ? 0.008 : 0}), bg: DAYBG}),
  pockets: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.15, 3.3, 8.7], look: [0, 0.98, 3.4], fov: 46}, lt, {arrive: 0.03, push: 0.06}), bg: DAYBG}),
  bike: (t, lt, C) => { const r = ride(C, t); return {node: r.node, cam: mv({pos: [0.35, 1.5, r.z + 2.9], look: [-0.22, 1.32, r.z], fov: 46}, lt, {arrive: 0, push: 0.08, shake: 0.004}), bg: DAYBG}; },
  chase: (t, lt, C) => { const r = ride(C, t); return {node: r.node, cam: mv({pos: [0.1, 1.45, r.z + 7.6], look: [0.42, 1.05, r.z + 1], fov: 47}, lt, {arrive: 0, push: 0.02, shake: 0.004}), bg: DAYBG}; },
  // the flat tyre: the attendant offers the air hose
  air: (t, lt, C) => ({node: air(C, t), cam: mv({pos: [1.0, 1.4, 10.5], look: [0.92, 1.2, 5.6], fov: 46}, lt, {arrive: 0.02, push: 0.05}), bg: DAYBG}),
};
