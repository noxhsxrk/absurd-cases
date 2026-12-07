import React from 'react';
import * as THREE from 'three';
import {resetTurn} from '../../pov/acting/ik';
import {ev as evS, FPS, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Handcuffs} from '../AbsurdEp1/props';
import {Kitchen} from '../AbsurdEp4/props';
import {Phone} from '../AbsurdEp16/props';
import {DiningTable, Chair, TBL} from '../AbsurdEp33/props';
import {Mat} from '../AbsurdEp34/props';
import {spicy} from '../AbsurdEp35/props';
import {ps, body, bw, hideProps, P, CamRig, mv, near, sm, V3, Cast, ShotOut, hand, hw, hdir} from '../lifekit/stage';
import {SWAT} from './cast';
import {Pack, PK, SLOT, SH, Ribbon, Tent, Ranks, Carton, CT, Yard, YARD, skyAt, Receipt, DayWindow, Walls} from './props';

export {CamRig};
/** affiliate EP1 คดีทิชชู่ยกลัง (BeiBei, 1 carton = 20 packs, 240 sheets a pack). He pulls one tissue; another stands up in its place: massing troops
 *  (ซ่องสุมกำลังพล). He calls the police; a raid team pulls them out one by one, counts until morning (240), thinks it is over, opens the
 *  carton: nineteen packs left. The inspector breaks down, dries his tears with the accused, it is so soft he stops, then he learns how cheap
 *  it was and everyone cries. The tissue only does what it does: one out, the next comes up; it dries tears.
 *  SELLING: the pack front reads in open, pull, next, stare, accuse, pluck, empty, nineteen (×19), dab, want, basket.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  kitchen EP4 Kitchen (x ±2.2, back wall z −2, door in the +x wall at z 0.25) + EP33 table at the origin (x ±0.45, z ±0.75, top 0.75).
 *          Seat MAN (0, −1.0) facing +z; the pack at PKP (0, top, −0.5), front to +z; the carton stands at CTP (0.75, −1.72), doors to +z,
 *          shut from frame 0 and in the same frame as him in `open` (it pays off in `nineteen`).
 *          Evening until `count`, morning from `empty` (DayWindow + a brighter rig).
 *  yard    240 folded sheets in 12 files × 20 ranks (x ±2, z ±4), the board at z −5.1, officers outside the white lines (x ±2.35).
 *
 *  TRAPS
 *  1. State from t only: the pack's slot comes from slotAt(t, outs): gripped → stretched → out → the next one springs up.
 *  2. The acting hand is on the lens side: he pulls with his RIGHT (−x) in `open` (lens at −x), points with his LEFT in `charge` (lens at +x).
 *  3. The pack must sit above the caption band (73 %): aim the lens at y ≈ 0.86–0.9, not at the face.
 *  4. "สิบเก้า": 2 × 10 cells, the top-left one empty with the yellow card; the whole carton above the caption.
 *  5. "สองร้อยสี่สิบ": 12 × 20 from above, and the number on the board.
 *  6. No price anywhere: the receipt carries a stamp, not a figure (rule 13).
 *  7. Tears are the EP35 rig; set for every person in every frame (instances are shared).
 *  8. Hard switches sit on a cut (from) or on a whole frame (ev); a hand always travels to the slot, it never appears there. */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HP = Math.PI / 2;
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t * FPS >= T(n).from - 1e-6;   // frames, not the rounded t0 (see shotAt)
/** events on whole 30 fps frames: a pose that switches inside a frame is averaged by the motion blur into a ghost. Offsets used in a switch are n / 30 too. */
const ev = (k: string) => Math.round(evS(k) * FPS) / FPS - 1e-4;

type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string; tears?: number};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'walk') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  spicy(I, t, o.tears ?? 0, 0); return {I, w}; };
const walk = (path: [number, number][], t: number, t0: number, v: number) => {
  const segs = path.slice(1).map((q, i) => { const p = path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - t0) * v); const moving = d > 0 && d < tot; d = Math.min(d, tot); let acc = 0;
  for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1;
    return {x: lerp(s.p[0], s.q[0], k), z: lerp(s.p[1], s.q[1], k), yaw: Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]), moving, odo: d}; } acc += s.l; }
  return {x: path[0][0], z: path[0][1], yaw: 0, moving: false, odo: 0}; };

// =====================================================================================================
// KITCHEN
// =====================================================================================================
const TOP = TBL.h;
const MAN = {x: 0, z: -1.0};
const PKP: V3 = [0, TOP, -0.5], S0: V3 = add(PKP, SLOT);
const CTP: V3 = [0.75, 0, -1.72];
const GRIP = 7 / 30, GP = 5 / 30;   // a hand takes the standing sheet this long before it leaves the slot (GP: the quick ones in `pluck`)
const G0 = 0.075, G1 = 0.178;   // the hand's height over the slot when it takes the sheet / when the sheet leaves
const PV: V3 = [0, TOP, -0.5];
/** a lens set for a pack k× bigger, moved in on the pack: same print on screen, life-size pack */
const close = (pos: V3, look: V3, k = 1 / 1.35, dx = 0) => ({pos: add(lerp3(PV, pos, k), [dx, 0, 0]), look: add(lerp3(PV, look, k), [dx, 0, 0])});   // dx moves the print left, clear of TikTok's buttons (x < 900)
/** the slot at time t: `up` = the sheet standing in it; `i` = the sheet a hand has hold of, `h` = that hand's height over the slot */
const slotAt = (t: number, outs: number[]): {up: number; i: number; h: number} => { const n = outs.findIndex((o) => t < o); const i = n < 0 ? -1 : n;
  const g = i >= 0 && outs[i] > ev('kick') && outs[i] < ev('dawn') ? GP : GRIP;
  if (i >= 0 && t > outs[i] - g) return {up: 0, i, h: lerp(G0, G1, sm((t - outs[i] + g) / g))};
  const last = i < 0 ? outs[outs.length - 1] : i > 0 ? outs[i - 1] : -9; return {up: pop((t - last) / 0.3), i: -1, h: 0}; };
const OUT_A = [ev('out1'), ev('out2'), ev('pluck1'), ev('pluck2'), ev('pluck3')];
const OUT_B = [ev('take'), ev('offer'), ev('out3'), ev('out4')];
/** a sheet held at h by its top edge: still in the slot (stretched) or free (hanging, swinging after the pull) */
const Held: React.FC<{h: V3; t: number; inSlot?: boolean; x?: V3; len?: number; pinch?: number}> = ({h, t, inSlot, x, len = SH.h, pinch = 0.4}) => inSlot
  ? <Ribbon a={S0} b={h} t={t} pa={0.82} pb={0.5} wave={0.003} x={x} />
  : <Ribbon a={add(h, [0.02 * Math.sin(t * 5), -len, 0.018 * Math.sin(t * 4.1 + 1)])} b={h} t={t * 1.6} pa={1} pb={pinch} wave={0.008} x={x} />;
/** sheet 1: already half out at frame 0, his hand drags it up until it leaves at out1 */
const h1 = (t: number): V3 => { const d = sm(t / ev('out1')); const drag: V3 = add(S0, [-0.02 * d, lerp(0.096, 0.17, d), 0.007]); return lerp3(drag, [-0.26, 1.16, -0.62], sm((t - ev('out1')) / 0.22)); };
const h2 = (t: number): V3 => { const g = ev('out2') - GRIP; const s = slotAt(t, OUT_A); const rest: V3 = [0.24, TOP + 0.05, -0.66];
  if (t < g) return lerp3(rest, add(S0, [0.02, G0, 0]), sm((t - g + 0.22) / 0.22)); if (s.i === 1) return add(S0, [0.02, s.h, 0]); return lerp3(add(S0, [0.02, G1, 0]), [0.27, 1.14, -0.6], sm((t - ev('out2')) / 0.2)); };

const kitchenSet = (t: number) => { const am = from(t, 'empty'); return <>
  <Kitchen t={t} door={from(t, 'raid') ? cl((t - ev('kick')) / 0.14) : 0} light={0} hideS /><Walls />{am && <DayWindow />}
  <DiningTable position={[0, 0, 0]} />
  <pointLight position={[0.1, 2.2, 0.6]} color={am ? '#FFF4E0' : '#FFE3B8'} intensity={am ? 1.5 : 1.8} distance={7} decay={1.3} />
  <hemisphereLight args={[am ? '#FFF6E6' : '#FFF0DA', '#5A4A3A', am ? 1.15 : 0.75]} />
  <directionalLight position={[am ? -3 : 2, 3.5, 3]} color={am ? '#FFE9C4' : '#FFF1DA'} intensity={am ? 1.3 : 0.9} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-2.5} shadow-camera-right={2.5} shadow-camera-top={2.5} shadow-camera-bottom={-2.5} shadow-bias={-0.0008} />
</>; };

// ---- act 1: him and the pack
const manAct1 = (C: Cast, t: number) => { 
  if (!from(t, 'charge')) { const a = h1(t), b = h2(t); const free1 = t >= ev('out1'), free2 = t >= ev('out2'); const look: V3 = !free1 ? a : t < ev('out1') + 11 / 30 ? add(S0, [0, 0.06, 0]) : free2 ? add(S0, [0, 0.08, 0]) : add(S0, [0, 0.07, 0]);
    const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face: free1 ? 'wide' : 'half', look, rx: 0.12}); hand(m.I, 'R', add(a, [-0.015, 0.02, -0.03]), 'fist'); hand(m.I, 'L', add(b, [0.015, 0.02, -0.03]), t > ev('out2') - GRIP ? 'fist' : 'flat'); m.w.updateMatrixWorld(true);
    return <><P o={m.w} /><Held h={a} t={t} inSlot={!free1} />{t > ev('out2') - GRIP && <Held h={b} t={t + 2} inSlot={!free2} />}</>; }
  const ph = from(t, 'call'); const up = from(t, 'raid');
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face: up ? 'wide' : ph ? 'closed' : t > ev('plate') - 0.1 ? 'shout' : 'angry', look: up ? [1.6, 1.4, 0.3] : ph ? [0.5, 1.3, 0.3] : add(S0, [0, 0.05, 0]), rx: up ? 0 : ph ? 0.04 : 0.14});
  let extra: React.ReactNode = null;
  if (up) { const u = sm((t - ev('kick')) / 0.2); hand(m.I, 'L', lerp3([0.24, 0.8, -0.7], [0.38, 1.55, -0.88], u), 'open'); hand(m.I, 'R', lerp3([-0.24, 0.8, -0.7], [-0.38, 1.55, -0.88], u), 'open'); }
  else { const pk = sm((t - ev('point') + 0.2) / 0.18); const jab = 0.02 * Math.max(0, Math.sin((t - ev('plate')) * 16)) * (t > ev('plate') ? 1 : 0);
    hand(m.I, 'L', ph ? [0.24, TOP + 0.04, -0.7] : lerp3([0.27, 1.14, -0.6], [0.2, 1.0 - jab, -0.6], pk), ph ? 'flat' : 'point');
    if (ph) { m.w.updateMatrixWorld(true); const k = sm((t - ev('phoneUp')) / 0.22); const p = lerp3([-0.24, TOP + 0.06, -0.62], hw(m.I, [-14, 9, 5]), k); hand(m.I, 'R', add(p, [-0.02, -0.05, 0.0]), 'cup'); extra = <Phone position={p} rotation={[0, 1.75, -0.12]} />; }
    else { const dn = sm((t - ev('slam') + 0.16) / 0.16); const g = lerp3([-0.26, 1.16, -0.62], [-0.27, TOP + 0.05, -0.56], dn); hand(m.I, 'R', add(g, [-0.015, 0.02, -0.03]), dn > 0.9 ? 'flat' : 'fist'); if (dn < 0.95) extra = <Held h={g} t={t} len={lerp(SH.h, 0.08, dn)} />; } }
  m.w.updateMatrixWorld(true); return <><P o={m.w} />{extra}</>; };
const dropped = (t: number) => from(t, 'charge') && !from(t, 'pluck') ? <Ribbon a={[0.29, TOP + 0.006, -0.37]} b={[0.27, TOP + 0.016, -0.54]} t={1} x={[1, 0, 0.1]} wave={0.006} /> : null;
const slammed = (t: number) => t > ev('slam') && !from(t, 'pluck') ? <Ribbon a={[-0.3, TOP + 0.006, -0.4]} b={[-0.27, TOP + 0.014, -0.57]} t={4} x={[1, 0, -0.15]} wave={0.005} /> : null;

// ---- the raid: four through the door, round the table
const POSTS: [number, number][] = [[0.62, -1.0], [0.88, -0.25], [0.8, 0.55], [0.15, 1.1]];
const raid = (C: Cast, t: number) => <>{SWAT.map((id, i) => { const g = walk([[3.1 + i * 0.35, 0.25], [1.55, 0.25], POSTS[i]], t, ev('kick') + 0.05, 5.2); const face = Math.atan2(-POSTS[i][0], -0.5 - POSTS[i][1]);
  const m = guy(C, id, g.x, g.z, g.moving ? g.yaw : face, t, {look: S0, ...(g.moving ? {moving: true, odo: g.odo, loco: 'run'} : {})});
  if (!g.moving && t > ev('kick') + 0.1) { const tg = lerp3([g.x, 1.2, g.z], S0, 0.5); hand(m.I, 'R', add(tg, [0, 0.25, 0]), 'point'); hand(m.I, 'L', add(tg, [0.06, 0.22, 0.04]), 'point'); }
  m.w.updateMatrixWorld(true); return <P key={id} o={m.w} />; })}</>;

// ---- one by one: cmd1 pulls, the sheet is folded, stood in line, cuffed
const LINE = (k: number): V3 => [(k % 2 ? 0.0926 : -0.0778), TOP + 0.0045, k < 2 ? -0.352 : -0.189];
const pluck = (C: Cast, t: number) => { const outs = [ev('pluck1'), ev('pluck2'), ev('pluck3')]; const s = slotAt(t, OUT_A); const out: React.ReactNode[] = [];
  let h: V3 = add(S0, [0, G0, 0]); let held: React.ReactNode = null;
  outs.forEach((o, k) => { const u = t - o; const to = add(LINE(k + 1), [0, 0.09, 0]);
    if (s.i === k + 2) { h = add(S0, [0, s.h, 0]); held = <Held h={h} t={t} inSlot />; }
    else if (u >= 0 && u < 5 / 30) { h = lerp3(add(S0, [0, G1, 0]), to, sm(u / 0.15)); held = <Held h={h} t={t} len={0.105} pinch={0.8} />; }
    else if (u >= 0 && s.i < 0 && (k === 2 || t < outs[k + 1])) h = lerp3(to, add(S0, k === 2 ? [-0.045, 0.16, -0.045] : [0, G0, 0]), sm((u - 5 / 30) / 0.1));   // back to the slot for the next one
    if (u >= 5 / 30) out.push(<React.Fragment key={k}><Tent position={LINE(k + 1)} /><Handcuffs k={pop((u - 0.2) / 0.16)} position={add(LINE(k + 1), [0, 0.026, 0.033])} rotation={[-0.4, 0, 0]} size={0.63} /></React.Fragment>); });
  const m = guy(C, 'cmd1', 0, -1.0, 0, t, {look: h, rx: 0.16}); hand(m.I, 'R', add(h, [-0.01, 0.025, -0.03]), 'fist'); hand(m.I, 'L', add(PKP, [PK.w / 2 + 0.05, 0.06, -0.02]), 'flat'); m.w.updateMatrixWorld(true);
  const c2 = guy(C, 'cmd2', 0.86, -0.3, -HP, t, {look: LINE(2), rx: 0.2}); const at = outs.reduce((p, o, k) => lerp3(p, LINE(k + 1), sm((t - o) / 0.15)), LINE(1)); hand(c2.I, 'L', add(at, [0.16, 0.1 - 0.05 * Math.max(...outs.map((o) => Math.exp(-Math.pow((t - o - 0.22) / 0.07, 2)))), 0.02]), 'fist'); c2.w.updateMatrixWorld(true);
  const c3 = guy(C, 'cmd3', -0.82, -0.35, HP, t, {look: h}); hand(c3.I, 'R', [-0.42, 1.12, -0.42], 'point'); c3.w.updateMatrixWorld(true);
  return <><P o={m.w} /><P o={c2.w} /><P o={c3.w} />{held}{out}<Mat position={[0.0074, TOP + 0.003, -0.267]} w={0.385} d={0.296} /><Tent position={LINE(0)} /><Handcuffs k={1} position={add(LINE(0), [0, 0.026, 0.033])} rotation={[-0.4, 0, 0]} size={0.63} /></>; };

const kitchen = (C: Cast, t: number) => { const s = slotAt(t, OUT_A); return <>{kitchenSet(t)}<Carton position={CTP} open={0} t={t} />
  <Pack position={PKP} t={t} up={t < ev('out1') ? 0 : s.up} />{dropped(t)}{slammed(t)}
  {!from(t, 'pluck') && <Chair position={[MAN.x, 0, MAN.z - 0.02]} />}
  {!from(t, 'pluck') && manAct1(C, t)}{from(t, 'raid') && !from(t, 'pluck') && raid(C, t)}{from(t, 'pluck') && pluck(C, t)}</>; };

// ---- morning: the empty pack, the relief, the carton
const REL: [string, number, number][] = [['cmd2', 0.74, -1.1], ['cmd3', -0.74, -1.1], ['cmd4', 0.39, -1.55], ['insp', -0.39, -1.5]];
const morning = (C: Cast, t: number) => { const ch = from(t, 'done'); const u = t - ev('shake'); const j = u > 0 && !ch ? Math.sin(u * 26) : 0;
  const hp: V3 = ch ? [0, 1.93 + 0.03 * Math.sin(t * 14), -0.82] : [0, 1.14 + 0.025 * j, -0.58]; const r: V3 = ch ? [0, 0, 0.15 * Math.sin(t * 9)] : [0.35 + 0.1 * j, 0, 0.22 * Math.sin(u * 13) * (u > 0 ? 1 : 0)];
  const m = guy(C, 'cmd1', 0, -1.0, 0, t, {look: ch ? [0, 1.7, 1] : hp, face: ch ? 'shout' : 'half', y: ch ? 0.05 * Math.abs(Math.sin(t * 9)) : 0}); hand(m.I, 'R', add(hp, [-PK.w / 2 - 0.065, 0.03, -0.06]), 'fist'); hand(m.I, 'L', add(hp, [PK.w / 2 + 0.065, 0.03, -0.06]), 'fist'); m.w.updateMatrixWorld(true);
  return <>{kitchenSet(t)}<Carton position={CTP} open={0} t={t} /><P o={m.w} /><Pack position={hp} rotation={r} t={t} sag={0.22} />
    {REL.map(([id, x, z], i) => { const a = ch ? pop((t - ev('cheer') - i * 0.05) / 0.25) : 0; const b = 0.05 * Math.sin(t * 13 + i * 2) * a;
      const g = guy(C, id, x, z, Math.atan2(-x * 0.6, 1.4), t, {face: ch ? 'shout' : 'half', look: ch ? [0, 1.9, 0.6] : hp, y: ch ? 0.06 * Math.abs(Math.sin(t * 8 + i)) : 0}); hand(g.I, 'L', lerp3([x + 0.26, 0.95, z + 0.2], [x + 0.2, 1.88 + b, z + 0.06], x > 0 ? a : 0), 'fist'); hand(g.I, 'R', lerp3([x - 0.26, 0.95, z + 0.2], [x - 0.2, 1.88 - b, z + 0.06], x < 0 ? a : 0), 'fist'); g.w.updateMatrixWorld(true); return <P key={id} o={g.w} />; })}</>; };
const IN0 = {x: 0.75, z: -0.92};
/** the inspector at the carton (facing −z), three of the team looking over his shoulders */
const atCarton = (C: Cast, t: number) => { const op = sm((t - ev('flaps')) / 0.4); const cry = from(t, 'cry'); const b = pop((t - ev('burst')) / 0.2);
  const inn = !from(t, 'nineteen'); const look: V3 = cry ? [0.75, 1.82, -1.7] : inn ? [0.75, 0.7, -1.7] : [0.74, 1.3, -1.72]; const tremble = t > ev('lip') && !cry ? 0.006 * Math.sin(t * 60) : 0; const sob = cry ? 0.03 * Math.abs(Math.sin((t - ev('burst')) * 11)) : 0;
  const m = guy(C, 'insp', IN0.x + tremble, IN0.z, Math.PI, t, {look, face: cry ? 'shout' : t > ev('lip') ? 'half' : from(t, 'nineteen') ? 'wide' : 'half', rx: inn ? 0.08 : 0, y: inn ? -0.71 : sob, tears: cry ? cl((t - ev('burst')) / 0.3, 0.25) : t > ev('lip') + 8 / 30 ? 0.25 : 0});
  if (inn) { const w = CT.w / 2 * Math.cos(op * 2.0), d = CT.w / 2 * Math.sin(op * 2.0); for (const [sd, s] of [['L', -1], ['R', 1]] as ['L' | 'R', number][]) hand(m.I, sd, [CTP[0] + s * (CT.w / 2 - w * 0.9), 0.55, CTP[2] + CT.d / 2 + 0.05 + d * 0.9], 'fist'); }
  else if (cry) { hand(m.I, 'L', [IN0.x - 0.34, 1.5 + 0.1 * b, IN0.z - 0.22], 'open'); hand(m.I, 'R', [IN0.x + 0.34, 1.5 + 0.1 * b, IN0.z - 0.22], 'open'); }
  m.w.updateMatrixWorld(true);
  return <><P o={m.w} />{([['cmd1', 0.4, -0.45], ['cmd2', 1.12, -0.48], ['cmd3', 0.74, -0.1]] as [string, number, number][]).map(([id, x, z], i) => { const g = guy(C, id, x, z, Math.PI + (x < 0.5 ? -0.3 : x > 1 ? 0.3 : 0), t, {look: cry ? [IN0.x, 1.5, IN0.z] : [0.75, inn ? 0.55 : 0.8, -1.65], y: 0.02 * Math.sin(t * 3 + i) - (inn ? 0.37 : 0)}); return <P key={id} o={g.w} />; })}</>; };

// ---- the last act: the inspector in his chair, a new pack from the carton, the receipt, everyone
const TEAM: [string, number, number][] = [['cmd1', -0.62, -1.15], ['cmd3', -0.74, -0.45], ['cmd4', -0.22, -1.5], ['cmd2', 0.34, -1.45]];
const cheekW = (I: any): {a: V3; b: V3; x: V3; h: V3} => ({a: hw(I, [-7, 2, 13.5]), b: hw(I, [-7, 17, 13]), x: hdir(I, [0.92, 0, 0.39]), h: hw(I, [-13, 6, 17])});
const last = (C: Cast, t: number) => { const s = slotAt(t, OUT_B); const again = from(t, 'again'); const calm = t > ev('calm') && !again; const dk = sm((t - ev('dab') + 0.25) / 0.25); const out: React.ReactNode[] = [];
  // the inspector
  { const tears = again ? cl((t - ev('again')) / 0.2) : calm ? Math.max(0, 1 - (t - ev('calm')) / 0.5) : 1; const sob = calm ? 0 : 0.02 * Math.abs(Math.sin(t * 11));
    const m = guy(C, 'insp', MAN.x, MAN.z, 0, t, {sit: true, y: sob, rx: again ? -0.08 : 0.1, tears, face: again ? 'shout' : calm ? (t > ev('bill') ? 'wide' : 'closed') : t > ev('dab') ? 'half' : 'shout', look: again ? [0.1, 2.0, 0.4] : t > ev('bill') ? lerp3([-0.1, 1.24, 0.5], [0.26, 1.17, -0.66], sm((t - ev('bill')) / 0.15)) : calm || from(t, 'soft') ? [-0.1, 1.24, 0.5] : t < ev('take') + 0.1 ? [0, 0.98, 0.1] : [0, 1.05, 0.2]});
    const ck = cheekW(m.I); const grip = t < ev('take'); const low = sm((t - ev('bill')) / 0.25); const hs: V3 = grip ? add(S0, [0, s.i === 0 ? s.h : G0, 0]) : lerp3(lerp3(add(S0, [0, G1, 0]), ck.h, dk), [-0.25, 1.1, -0.62], low);
    if (again) { const wv: V3 = [-0.34, 1.5 + 0.07 * Math.sin(t * 10), -0.75]; hand(m.I, 'R', add(wv, [0, 0.02, -0.03]), 'fist'); out.push(<Held key="iw" h={wv} t={t * 1.5} />); }
    else { hand(m.I, 'R', add(hs, [-0.01, 0.02, -0.02]), 'fist'); const rub = 0.012 * Math.sin(t * 7) * dk; if (grip && s.i !== 0) { /* reaching */ } else if (dk < 0.98 || low > 0.02) out.push(<Held key="ih" h={hs} t={t} inSlot={grip && s.i === 0} len={lerp(SH.h, 0.15, dk * (1 - low))} />); else out.push(<Ribbon key="ic" a={add(ck.a, [0, rub, 0])} b={add(ck.b, [0, rub, 0])} x={ck.x} w={0.12} t={t} wave={0.004} bow={0.004} />); }
    hand(m.I, 'L', again ? [0.2, TOP + 0.05 + 0.12 * Math.abs(Math.sin(t * 8)), -0.7] : [0.24, TOP + 0.04, -0.7], again ? 'fist' : 'flat'); m.w.updateMatrixWorld(true); out.push(<P key="insp" o={m.w} />); }
  // him: at the +x side of the table; brings the receipt, then takes a sheet for us
  { const wn = from(t, 'want'); const b = sm((t - ev('bill') + 0.2) / 0.22); const s3 = wn && s.i > 0; const x = wn ? 0.5 : 0.62, z = wn ? -0.66 : -0.5;
    const m = guy(C, 'nai', x, z, from(t, 'basket') ? -0.7 : wn ? -0.28 : -1.9, t, {face: wn ? 'open' : again ? 'closed' : 'half', look: wn ? lerp3(S0, [-0.1, 1.42, 1.55], sm((t - ev('offer')) / 0.2)) : [0, 1.15, -0.9], rx: wn ? 0.14 : 0.05});
    if (wn) { const bk = from(t, 'basket'); const pulled = [ev('offer'), ev('out3'), ev('out4')].filter((o) => t >= o).pop(); const next = [ev('offer'), ev('out3'), ev('out4')].find((o) => t < o);
      // a pull ends at `off` (in `basket` that is out of the frame: the sheet is gone when the empty hand comes back down), then 0.2 s down to the next sheet
      const down = next && (bk || !pulled) ? sm((t - next + GRIP + 0.2) / 0.2) : 0; const off: V3 = bk ? [0.3, 1.3, -0.46] : [0.16, 1.2, -0.12];
      const h: V3 = s3 ? add(S0, [0.01, s.h, 0]) : lerp3(pulled ? lerp3(add(S0, [0.01, G1, 0]), off, sm((t - pulled) / 0.28)) : add(S0, [0.04, 0.16, 0]), add(S0, [0.01, G0, 0]), down);
      const free = pulled !== undefined && down === 0 && !(bk && t < ev('out3'));
      hand(m.I, 'R', add(h, [0.02, 0.03, -0.02]), 'fist'); if (s3 || free) out.push(<Held key="nh" h={h} t={t} inSlot={s3} />); }
    else { const rp: V3 = lerp3([0.5, 1.0, -0.4], [0.27, 1.17, -0.62], b); hand(m.I, 'R', add(rp, [0.07, -0.165, -0.03]), 'fist'); if (from(t, 'cheap')) out.push(<Receipt key="rc" position={rp} rotation={[-0.08, -0.32, 0.03 * Math.sin(t * 5)]} />); }
    m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
  // the team
  TEAM.forEach(([id, x, z], i) => { const k = again ? pop((t - ev('again') - i * 0.05) / 0.25) : 0; const g = guy(C, id, x, z, Math.atan2(-x * 0.7, 1.0), t, {look: again ? [x * 0.6, 2.0, 0.6] : calm ? [0, 1.2, -0.8] : [0, 1.1, -0.7], face: again ? 'shout' : 'half', tears: k > 0.5 ? 1 : 0, y: again ? 0.03 * Math.abs(Math.sin(t * 10 + i)) : 0});
    if (again) { const p: V3 = [x - 0.2, 1.62 + 0.06 * Math.sin(t * 9 + i * 1.7), z + 0.28]; hand(g.I, 'R', add(p, [0, 0.02, -0.03]), 'fist'); out.push(<Held key={'t' + i} h={p} t={t * 1.4 + i} />); } g.w.updateMatrixWorld(true); out.push(<P key={id} o={g.w} />); });
  return <>{kitchenSet(t)}<Chair position={[MAN.x, 0, MAN.z - 0.02]} /><Carton position={CTP} open={1} t={t} gone={2} /><Pack position={PKP} t={t} up={s.i >= 0 ? 0 : s.up} />{out}
    {again && [[0.2, -0.1], [-0.25, 0.1], [0.05, 0.35], [-0.3, -0.3], [0.3, 0.3]].map(([x, z], i) => <Ribbon key={i} a={[x, TOP + 0.008, z + 0.084]} b={[x + 0.02, TOP + 0.016, z - 0.084]} t={i} x={[Math.cos(i), 0, Math.sin(i) * 0.4]} wave={0.01} />)}</>; };

// =====================================================================================================
// YARD
// =====================================================================================================
const dayAt = (t: number) => from(t, 'forty') ? 0.72 + 0.28 * sm((t - T('forty').t0) / 1.2) : 0.62 * sm((t - ev('dawn')) / 0.8);
const yard = (C: Cast, t: number) => { const up = from(t, 'forty'); const sw = (i: number) => 0.06 * Math.sin(t * 2.2 + i * 1.9);
  const b = guy(C, 'offB', up ? 2.75 : 0.5, up ? 4.1 : 4.5, up ? -2.2 : -2.5, t, {look: [-0.2 + 0.5 * Math.sin(t * 5), 0.1, 3.7], face: 'half', rx: 0.3}); if (!up) hand(b.I, 'R', [0.18 + 0.12 * Math.sin(t * 5), 0.92 + 0.04 * Math.abs(Math.sin(t * 10)), 4.1], 'point'); b.w.updateMatrixWorld(true);
  const side: [string, number, number][] = [['offC', 2.75, 2.2], ['mob1', -2.75, 2.8], ['mob2', 2.75, -0.8], ['mob3', -2.75, -0.2], ['cmd3', -2.75, -3.0], ['cmd4', 2.75, -3.4]];
  const n = guy(C, 'insp', -1.95, -4.75, 0, t, {look: [0, 0.8, 3], face: 'half'}); const s = sm((t - ev('board')) / 0.2); if (up) { hand(n.I, 'R', lerp3([-2.2, 0.95, -4.6], [-2.14, 1.66, -4.58], s), 'flat'); n.w.updateMatrixWorld(true); }
  return <><Yard day={dayAt(t)} n={t > ev('board') ? 240 : 0} /><Ranks /><P o={b.w} /><P o={n.w} />
    {side.map(([id, x, z], i) => { const g = guy(C, id, x, z, x > 0 ? -HP : HP, t, {look: [0, 0.2, z], face: i % 2 ? 'closed' : 'half', rx: 0.08 + sw(i)}); return <P key={id} o={g.w} />; })}</>; };

// =====================================================================================================
const KB = {color: '#2A2420'};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // frame 0: the sheet is already half out of the pack; the carton stands behind him
  open: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.42, 1.3, 0.62], look: [0.04, 0.86, -0.7], fov: 48}, lt, {arrive: 0, push: 0.1}), bg: KB}),
  pull: (t, lt, C) => ({node: kitchen(C, t), cam: mv({...close([-0.2, 1.0, 0.24], [0, 0.82, -0.5], 0.85, 0.02), fov: 40}, lt, {arrive: 0.02, push: 0.08}), bg: KB}),
  // it leaves the slot; the next one springs up in its place
  next: (t, lt, C) => ({node: kitchen(C, t), cam: mv({...close([0.22, 0.97, 0.28], [0, 0.82, -0.5]), fov: 42}, lt, {arrive: 0.02, push: 0.12, shake: near(t, [ev('out1')], 0.08) ? 0.004 : 0}), bg: KB}),
  // over the pack at his face; he tries again: again
  stare: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0, 0.9, 0.52], look: [0, 0.9, -0.8], fov: 48}, lt, {arrive: 0.02, push: 0.09, shake: near(t, [ev('out2')], 0.08) ? 0.005 : 0}), bg: KB}),
  charge: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.6, 0.95, 0.42], look: [0.02, 0.95, -0.72], fov: 52}, lt, {arrive: 0.05, push: 0.08}), bg: KB}),
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); return {node: kitchen(C, t), cam: mv({pos: [-0.26, 0.86, 0.46], look: [0.0, 0.97, -0.7], fov: 62 - 6 * z}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: KB}; },
  call: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.72, 1.24, 0.25], look: [0.1, 1.1, -0.95], fov: 45}, lt, {arrive: 0.05, push: 0.1}), bg: KB}),
  raid: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.3, 1.75, 2.55], look: [0.5, 0.95, -0.3], fov: 66}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('kick')], 0.16) ? 0.014 : 0}), bg: KB}),
  pluck: (t, lt, C) => ({node: kitchen(C, t), cam: mv({...close([-0.1, 1.5, 0.82], [0.02, 0.69, -0.42]), fov: 46}, lt, {arrive: 0.03, push: 0.06, shake: near(t, [ev('pluck1') + 0.2, ev('pluck2') + 0.2, ev('pluck3') + 0.2], 0.07) ? 0.004 : 0}), bg: KB}),
  // over the ranks at the officer who counts; the night runs out behind him
  count: (t, lt, C) => ({node: yard(C, t), cam: mv({pos: [-1.3, 0.62, 1.95], look: [0.15, 0.74, 4.3], fov: 54}, lt, {arrive: 0.04, push: 0.06}), bg: {color: skyAt(dayAt(t))}}),
  forty: (t, lt, C) => { const k = sm(lt / 1.2); return {node: yard(C, t), cam: mv({pos: [0, lerp(5.2, 7.8, k), lerp(8.6, 8.9, k)], look: [0, 0, lerp(-1.4, -0.9, k)], fov: 50}, lt, {arrive: 0, push: 0}), bg: {color: skyAt(dayAt(t))}}; },
  empty: (t, lt, C) => ({node: morning(C, t), cam: mv({pos: [0.2, 1.3, 0.85], look: [0, 1.16, -0.6], fov: 48}, lt, {arrive: 0.03, push: 0.08}), bg: KB}),
  done: (t, lt, C) => ({node: morning(C, t), cam: mv({pos: [0.05, 1.55, 2.0], look: [0, 1.3, -0.7], fov: 54}, lt, {arrive: 0.04, push: 0.07, shake: near(t, [ev('cheer')], 0.14) ? 0.008 : 0}), bg: KB}),
  // from inside the carton: the doors part, three faces look in
  carton: (t, lt, C) => ({node: <>{kitchenSet(t)}<Carton position={CTP} open={Math.max(0.03 + 0.035 * Math.abs(Math.sin(lt * 14)), sm((t - ev('flaps')) / 0.4))} t={t} gone={20} />{atCarton(C, t)}</>, cam: mv({pos: [0.75, 0.7, -1.74], look: [0.75, 0.97, -0.9], fov: 66}, lt, {arrive: 0, push: 0.04}), bg: KB}),
  // his eyes: 2 × 10, one gone
  nineteen: (t, lt) => ({node: <>{kitchenSet(t)}<Carton position={CTP} open={1} t={t} /></>, cam: mv({pos: [0.75, 0.424, -0.49], look: [0.75, 0.281, -1.64], fov: 66}, lt, {arrive: 0.05, push: 0.1, shake: near(t, [ev('reveal')], 0.12) ? 0.008 : 0}), bg: KB}),
  insp: (t, lt, C) => ({node: <>{kitchenSet(t)}<Carton position={CTP} open={1} t={t} />{atCarton(C, t)}</>, cam: mv({pos: [0.26, 1.5, -1.84], look: [0.82, 1.62, -0.98], fov: 54}, lt, {arrive: 0.03, push: 0.09}), bg: KB}),
  cry: (t, lt, C) => ({node: <>{kitchenSet(t)}<Carton position={CTP} open={1} t={t} />{atCarton(C, t)}</>, cam: mv({pos: [0.7, 1.46, -1.94], look: [0.74, 1.46, -0.95], fov: 62}, lt, {arrive: 0.03, push: 0.06, shake: near(t, [ev('burst')], 0.14) ? 0.01 : 0}), bg: KB}),
  // the same side as `open`, a little lower (his cap has a peak): now he is the one who pulls a sheet
  dab: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [-0.46, 1.22, 0.86], look: [0.04, 0.94, -0.7], fov: 48}, lt, {arrive: 0.03, push: 0.07}), bg: KB}),
  soft: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [-0.1, 1.24, 0.3], look: [0.0, 1.22, -0.95], fov: 40}, lt, {arrive: 0.03, push: 0.07}), bg: KB}),
  cheap: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [-0.16, 1.3, 0.5], look: [0.17, 1.08, -0.72], fov: 46}, lt, {arrive: 0.03, push: 0.1}), bg: KB}),
  again: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [0, 1.6, 1.85], look: [0, 1.14, -0.8], fov: 56}, lt, {arrive: 0.03, push: 0.07, shake: near(t, [ev('again')], 0.16) ? 0.012 : 0}), bg: KB}),
  want: (t, lt, C) => ({node: last(C, t), cam: mv({pos: [-0.1, 1.4, 1.55], look: [0.2, 1.12, -0.55], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: KB}),
  basket: (t, lt, C) => ({node: last(C, t), cam: mv({...close([-0.08 + 0.05 * lt, 0.99, 0.32], [0, 0.865, -0.5], 0.8, 0.016), fov: 40}, lt, {arrive: 0, push: 0.03}), bg: KB}),
};
void [THREE, bw, YARD];
