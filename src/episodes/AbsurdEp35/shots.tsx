import React from 'react';
import * as THREE from 'three';
import {resetTurn, rot} from '../../pov/acting/ik';
import {ev, SHOTS, shotAt, lerp3, cl, lerp, pop} from './data';
import {Court, Cell} from '../AbsurdEp1/sets';
import {Handcuffs, makeGavel} from '../AbsurdEp1/props';
import {CellPlate} from '../AbsurdEp2/props';
import {Kitchen} from '../AbsurdEp4/props';
import {Phone} from '../AbsurdEp16/props';
import {Wrap, WrapRoll} from '../AbsurdEp23/props';
import {GuardPost} from '../AbsurdEp23/props';
import {DiningTable, Chair, TBL} from '../AbsurdEp33/props';
import {FlatTag, Mat} from '../AbsurdEp34/props';
import {ps, body, bw, hideProps, prop, P, CamRig, mv, strike, near, sm, V3, Cast, ShotOut, CELL_BG, hand, hw} from '../lifekit/stage';
import {CourtLife} from '../lifekit/presets';
import {INMATES} from './cast';
import {Pack, SP, Multi, Plate, Fork, Sachet, Red3x, Gauge, Lab, BENCH, Dish, HazSign, Tape, Tongs, Stool, Crate, CRATE, spicy, hazmat, Burner, BURN, Pot, POT, NoodleBlock, FlakeSachet, Steam} from './props';

export {CamRig};
/** EP35 คดีบูลดัก. He tears open a pack of Buldak; first bite: tears, swollen lips — torturing another person (ทรมานผู้อื่น). He calls the
 *  police; a hazmat team seals his kitchen in plastic; four packs are left in the 5-pack, laid out with evidence tags 1–4, stacked and
 *  cuffed, and sent to the lab, where the spice gauge stops at level four. The court sends them to แดน 4 (cell block four). One pack is
 *  shared by the whole block; closer (ค)+(ฉ): the whole block cries — the guard too — and on his desk, beside the three cuffed packs left,
 *  a red 3x pack waits (hook: level five). The noodles only do what they do: they are spicy. Every escalation is the people's.
 *  SELLING: the pack front (photo) faces the lens in `open`, the tear in `pack` (ECU from his right), the red plate in `bite`/`accuse`,
 *  the 5-pack bag in `charge`/`bag`, all clear of the caption band.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  kitchen EP4 Kitchen (x ±2.2, back wall z −2, door in the +x wall at z 0.25) with EP33's dining table at the origin (x ±0.45, z ±0.75, top 0.75).
 *          He sits at the north end MAN (0, −1.0) facing +z. Plate at PLT (0, top, −0.5); the opened 5-pack bag stands at BAG (0.27, top, −0.3)
 *          from frame 0, front to +z; the torn empty pack lies at EMPTY (−0.3, top, −0.42) from `bite` on.
 *          COOKING (the silent selling montage `fire`…`serve`, between l001 and l002): he stands at the EP4 counter (top 0.94, x −2.07…−0.53,
 *          z −2.02…−1.38) at COOK (−0.98, −1.2) facing −z (his RIGHT hand = world +x = the lens side). Portable burner at STOVE (−1.0, 0.94, −1.8),
 *          the pot on it (handle to +x), the empty plate at PLK (−1.38, 0.94, −1.75) on his left, the torn pack stands at STAND (−0.68, …, −1.62)
 *          front to +z. Burner + pot stay on the counter for the rest of the kitchen (empty, flame off). Order is the product's own: boil water,
 *          noodles in, drain (cut), sauce, stir, flakes, pour onto the plate; then the cut to `bite` carries the plate to the table.
 *          Hazmat: hz1 unrolls plastic along the back wall (z −1.62, x −1.9 → 1.9); hz2 at H2 (0.8, −0.05) facing −x (tongs, cuffs; his LEFT
 *          hand is the +z / lens side); hz3 at the door H3 (1.75, 0.25) facing +x, sticks the sign and tapes an X over the door.
 *          The four packs come out of the bag into a 2×2 grid at GRID round G0 (0.02, top, 0.05) on a dark mat, tags at each pack's front edge;
 *          then they stack at G0 and a giant cuff ring (r 0.18) drops round the stack.
 *  lab     Lab (white tiles, back wall z −1), bench top 0.92 z −0.35…0.25. Tech hz1 behind it at (0, −0.68) facing +z. The bundle goes down at
 *          BUN (−0.4, bench, −0.02); the dish at DSH (0.12, bench, 0.02); the gauge on the wall at GAU (0.55, 1.62, −0.98), dial centre = needle pivot.
 *  court   EP1 Court: judge at (0, −3.25) raised 1.25 with the gavel and a block (EP28 courtRoom); the cuffed bundle on the bench at (0.6, 1.5, −2.85).
 *  cell    EP1 Cells at x −3.05 / 0 / 3.05 (plates ห้อง 28–30, bars z 1.5), corridor floor and far wall. The "แดน 4" sign hangs over the corridor
 *          at (0.9, 2.3, 2.75) facing +x. A crate at C0 (0, 3.4) with the plate; five inmates on stools in an arc behind it (angles π ± 0, 0.7, 1.4,
 *          r 0.78, facing the crate — and the lens on the +z side). The guard (offB) brings the bundle along z 2.3; his desk (EP23 GuardPost)
 *          at DESK (1.7, 4.6) yaw π, the three packs left and the red 3x pack on it.
 *
 *  TRAPS OF THIS EPISODE
 *  1. State from t only: the pack in his hands → torn (`tear`) → standing by the burner (montage) → (cut) empty on the table; the plate full → bitten (`bite`); his tears (`tears`)
 *     and lips (`swell`) stay for the rest of the kitchen; the bag on the table until `lift`, then empty on the table after `tip`.
 *  2. Faces: `spicy()` and the hazmat hood are attached to shared instances; every drawn person goes through `guy()`, which sets tears/lips
 *     every frame (0 = hidden). Hazmat faces are hidden by the mask: they cannot show anything, so the hazmat team never cries.
 *  3. "สี่ซอง": four packs in a 2×2 grid with tags 1–4 in the top-down `four`; they become one stack of four in `cuff`; in prison one goes to
 *     the plate, so the desk holds three in `hook`.
 *  4. "ระดับสี่": the needle settles in band 4 (orange) at `lvl`, the lamp blinks after; the gauge shows the product's own five colours.
 *  5. "ทั้งแดน": all five inmates in one arc, faces to the lens, then the guard in `wide`/`hook` crying too.
 *  6. The arm that acts is on the lens side: his LEFT hand (+x) holds the fork in `bite` (camera at +x); hz2's LEFT hand holds the tongs.
 *  7. Pack prints: the front photo is the real product (Nox's affiliate listing); the label photo is its back. The 3x pack is drawn (red + text).
 *  8. Borrowed: EP23 Wrap/WrapRoll (no text), EP34 FlatTag/Mat, EP16 Phone (no crack), EP1 Court/Cell, EP2 CellPlate (ห้อง 28–30, new), EP23 GuardPost. */
void SHOTS;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HP = Math.PI / 2;
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const qDir = (d: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d).normalize());
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// ---- people: every drawn person comes through here (tears/lips set every frame; hazmat hood once)
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string; tears?: number; swell?: number};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  if (id.startsWith('hz')) hazmat(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'walk') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  spicy(I, t, o.tears ?? 0, o.swell ?? 0);
  return {I, w}; };
const walk = (path: [number, number][], t: number, t0: number, v: number) => {
  const segs = path.slice(1).map((q, i) => { const p = path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - t0) * v); const moving = d > 0 && d < tot; d = Math.min(d, tot);
  let acc = 0; for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1;
    return {x: lerp(s.p[0], s.q[0], k), z: lerp(s.p[1], s.q[1], k), yaw: Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]), moving, odo: d}; } acc += s.l; }
  return {x: path[0][0], z: path[0][1], yaw: 0, moving: false, odo: 0};
};
const TEARS = (t: number) => sm((t - ev('tears')) / 0.5), SWELL = (t: number) => pop((t - ev('swell')) / 0.35);

// =====================================================================================================
// KITCHEN
// =====================================================================================================
const TOP = TBL.h;
const MAN = {x: 0, z: -1.0};
const PLT: V3 = [0, TOP, -0.5], BAG: V3 = [0.27, TOP, -0.3], EMPTY: V3 = [-0.3, TOP + 0.008, -0.42];
const HELD: V3 = [0, 1.06, -0.64];
const G0: V3 = [0.02, TOP, 0.08];
const GRID: V3[] = [[-0.155, 0, -0.12], [0.155, 0, -0.12], [-0.155, 0, 0.12], [0.155, 0, 0.12]].map((d) => add(G0, d as V3));
const H2 = {x: 0.8, z: -0.05}, H3 = {x: 1.75, z: 0.25};
const BAG_UP: V3 = [0.12, 1.18, -0.05];
const cooked = (t: number) => t >= T('bite').t0;
/** the bag: on the table → lifted by the tongs (`lift`) → tipped (`tip`) → put back down empty, lying on its side */
const bagAt = (t: number): {p: V3; r: V3} => {
  if (t < ev('lift')) return {p: BAG, r: [0, -0.35, 0]};
  const up = sm((t - ev('lift')) / 0.35), tip = sm((t - ev('tip')) / 0.25), down = sm((t - ev('tip') - 0.8) / 0.35);
  const p = lerp3(lerp3(BAG, BAG_UP, up), [0.36, TOP + 0.06, -0.38], down); return {p, r: [0, -0.35 * (1 - up), -2.2 * tip * (1 - down) + (-HP) * down]}; };
/** pack i of the four: inside the bag → sliding out of its mouth (staggered) → its grid slot → (`stack`) the stack at G0 */
const packAt = (t: number, i: number): {p: V3; r: V3} | null => {
  const out = ev('tip') + 0.08 + i * 0.07; if (t < out) return null;
  const k = sm((t - out) / 0.3); const mouth = add(BAG_UP, [-0.18, -0.08, 0]); const flat: V3 = [-HP, 0, 0];
  let p = lerp3(mouth, add(GRID[i], [0, SP.d / 2, 0]), k); p = add(p, [0, 0.12 * Math.sin(k * Math.PI), 0]);
  let r: V3 = lerp3([0.4, 0, 0.6 * (i - 1.5)], flat, k);
  const st = sm((t - ev('stack') - i * 0.06) / 0.3);
  if (st > 0) { p = lerp3(p, add(G0, [0, SP.d / 2 + i * SP.d, 0]), st); p = add(p, [0, 0.1 * Math.sin(st * Math.PI), 0]); r = lerp3(flat, [-HP, 0, 0.15 * (i - 1.5)], st); }
  return {p, r}; };
const CUFF_R = 7.5;   // Handcuffs size: ring r 0.024 × size = 0.18 > the stack's half diagonal 0.17
const cuffY = (t: number) => TOP + 0.06 + 0.35 * (1 - sm((t - ev('cuff') + 0.4) / 0.4));

// ---- the cooking montage at the counter
const CTOP = 0.94, STOVE: V3 = [-1.0, CTOP, -1.8], POT_AT: V3 = add(STOVE, [0, BURN.top, 0]), PLK: V3 = [-1.38, CTOP, -1.75], COOK = {x: -0.98, z: -1.2};
const STAND: V3 = [-0.68, CTOP + SP.h / 2 + 0.022, -1.62];
const BLK: V3 = add(POT_AT, [0.01, 0.22, 0.02]);   // the block in his hand over the pot, in `drop`
const cooking = (t: number) => t >= T('fire').t0 && !cooked(t);
const flame = (t: number) => sm((t - ev('ignite')) / 0.12) * (1 - sm((t - ev('pour') + 0.3) / 0.2));
/** the pot's state from t: water → boil → block → loose → drained → red → flakes → lifted, tipped over the plate, poured; then empty on the burner */
const potAt = (t: number) => {
  const wl = 0.015 + 0.055;
  const fall = t - ev('drop'); const y0 = BLK[1] - POT_AT[1];
  const block: V3 | null = fall < 0 ? null : [0, Math.max(wl - 0.008, y0 - 4.9 * fall * fall), 0];
  const lift = cooked(t) ? 0 : sm((t - T('serve').t0) / 0.3), tip = cooked(t) ? 0 : sm((t - ev('pour') + 0.05) / 0.3);
  const over: V3 = add(PLK, [0.09, 0.17, 0]);   // tipped 2 rad the mouth lands ~0.12 m right over the plate
  return {pos: lerp3(POT_AT, over, lift), rot: [0, 0, 2.0 * tip] as V3, water: 1 - 0.75 * sm((t - T('sauce').t0 + 0.05) / 0.05), boil: sm((t - ev('ignite') - 0.3) / 0.4) * (1 - sm((t - ev('pour')) / 0.2)),
    block, loose: sm((t - ev('stir')) / 0.6), red: sm((t - ev('sauce') - 0.15) / 0.6), flakes: sm((t - ev('flakes') - 0.1) / 0.45), fill: cooked(t) ? 0 : 1 - sm((t - ev('pour')) / 0.35)}; };
/** local point of the pot → world (pot = translate + rotate about z) */
const potW = (p: ReturnType<typeof potAt>, l: V3): V3 => { const c = Math.cos(p.rot[2]), s = Math.sin(p.rot[2]); return add(p.pos, [l[0] * c - l[1] * s, l[0] * s + l[1] * c, l[2]]); };
const counterSet = (t: number) => { const p = potAt(t);
  return <><Burner position={STOVE} t={t} flame={flame(t)} knob={sm((t - ev('ignite') + 0.25) / 0.2) * (1 - sm((t - ev('pour') + 0.3) / 0.2))} />
    <Pot position={p.pos} rotation={p.rot} t={t} water={cooked(t) ? 0 : p.water} boil={p.boil} block={p.block} loose={p.loose} red={p.red} flakes={p.flakes} fill={p.fill} />
    {p.boil > 0.05 && <Steam from={add(p.pos, [0, POT.h, 0])} t={t} k={p.boil * p.fill} />}
    <pointLight position={[-0.95, 1.95, -1.3]} color="#FFE6C4" intensity={1.5} distance={2.2} decay={1.6} />
    {!cooked(t) && <Plate position={PLK} eaten={1 - sm((t - ev('pour') - 0.1) / 0.35)} />}
    {cooking(t) && <Pack position={STAND} rotation={[0, -0.3, 0]} torn={1} />}</>; };
/** him at the counter: the knob, the pack over the pot, the fork, the sauce, the flakes, the pot handle */
const cookMan = (C: Cast, t: number) => {
  const sv = shotAt(t).name === 'serve';   // he steps toward the plate to pour (his left hand reaches the tipped handle)
  const m = guy(C, 'nai', sv ? COOK.x - 0.24 : COOK.x, COOK.z, Math.PI, t, {face: t > ev('drop') ? 'wide' : 'open', look: sv ? add(PLK, [0, 0.1, 0]) : add(POT_AT, [0, 0.06, 0]), rx: 0.12});
  const rest = (sd: 'L' | 'R') => hand(m.I, sd, sd === 'L' ? [-1.2, CTOP + 0.03, -1.45] : [-0.76, CTOP + 0.03, -1.45], 'flat');
  let extra: React.ReactNode = null; const sh = shotAt(t).name;
  if (sh !== 'drop' && sh !== 'serve') rest('L');
  if (sh === 'fire') hand(m.I, 'R', add(STOVE, [0.1, BURN.h * 0.5, BURN.d / 2 + 0.03]), 'fist');
  else if (sh === 'drop') { const k = sm((t - ev('drop') + 0.1) / 0.15);
    rest('R'); hand(m.I, 'L', add(BLK, [-0.03, 0.035 + 0.02 * k, 0.0]), k > 0.5 ? 'open' : 'claw');   // the far hand: the near one would hide the block
    extra = <>{t < ev('drop') && <NoodleBlock position={BLK} rotation={[0, 0.4, 0]} />}
      {t > ev('drop') + 0.2 && t < ev('drop') + 0.5 && Array.from({length: 9}, (_, i) => { const u = (t - ev('drop') - 0.2) / 0.3, a = i * 0.7;
        return <mesh key={i} position={add(POT_AT, [Math.cos(a) * 0.05 * (1 + u), 0.08 + 0.12 * u - 0.25 * u * u, Math.sin(a) * 0.05 * (1 + u)])} scale={0.006 * (1 - u)}><sphereGeometry args={[1, 6, 4]} /><meshBasicMaterial color="#EAF4F8" toneMapped={false} /></mesh>; })}</>; }
  else if (sh === 'stir' || sh === 'flakes' && t > ev('flakes') + 0.5) { const a = (t - T('stir').t0) * 9;
    const tip = add(POT_AT, [0.035 * Math.cos(a), 0.035, 0.035 * Math.sin(a)]), grip = add(tip, [0.11, 0.17, 0.1]);
    hand(m.I, 'R', grip, 'fist'); extra = <Fork position={grip} quaternion={qDir(sub(tip, grip))} />; }
  else if (sh === 'sauce') { const sq = sm((t - ev('sauce')) / 0.5); const sp = add(POT_AT, [0.04, 0.2, 0.02]);
    hand(m.I, 'R', add(sp, [0.02, 0.05, 0.01]), 'fist');
    extra = <><Sachet position={sp} rotation={[0, -0.9, Math.PI * 0.82]} sq={sq} />
      {sq > 0.05 && sq < 0.97 && <mesh position={add(sp, [-0.01, -0.1, 0])}><cylinderGeometry args={[0.005, 0.004, 0.1, 8]} /><meshStandardMaterial color="#B3170F" roughness={0.25} /></mesh>}</>; }
  else if (sh === 'flakes') { const sp = add(POT_AT, [0.03, 0.2, 0.03]);
    hand(m.I, 'R', add(sp, [0.02, 0.05, 0.01]), 'fist');
    extra = <><FlakeSachet position={sp} rotation={[0, -0.75, Math.PI * 0.8]} />
      {Array.from({length: 14}, (_, i) => { const u = (t - ev('flakes') - i * 0.03) / 0.3; if (u < 0 || u > 1) return null;
        return <mesh key={i} position={add(sp, [(hash(i) - 0.5) * 0.04, -0.05 - 0.15 * u * u - 0.02, (hash(i + 3) - 0.5) * 0.04])} rotation={[i, i * 2, 0]}><boxGeometry args={i % 3 ? [0.012, 0.002, 0.008] : [0.004, 0.002, 0.003]} /><meshBasicMaterial color={i % 3 ? '#1C2416' : '#E8DDBF'} toneMapped={false} /></mesh>; })}</>; }
  else if (sh === 'serve') { rest('R'); hand(m.I, 'L', potW(potAt(t), [POT.r + 0.13, POT.h * 0.8, 0]), 'fist'); }
  else rest('R');
  m.w.updateMatrixWorld(true);
  return <><P o={m.w} />{extra}</>; };
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

const kitchenSet = (t: number) => {
  const w0 = ev('wrap0'), w1 = ev('wrap1');
  return <>
    <Kitchen t={t} door={0} light={0} hideS />
    <DiningTable position={[0, 0, 0]} /><Chair position={[MAN.x, 0, MAN.z - 0.02]} />
    {counterSet(t)}
    <Wrap x0={-2.15} x1={2.15} z={-1.97} k={sm((t - w0) / (w1 - w0))} />
    <group rotation={[0, HP, 0]}><Wrap x0={-1.6} x1={2.15} z={-2.15} k={sm((t - w0 - 0.4) / (w1 - w0))} /></group>
    {t > ev('sign') && <HazSign position={[2.16, 1.62, 0.25]} rotation={[0, -HP, 0]} s={0.55 * pop((t - ev('sign')) / 0.25)} />}
    <Tape a={[2.15, 2.05, -0.3]} b={[2.15, 0.55, 0.8]} k={sm((t - ev('tape')) / 0.3)} up={[-1, 0, 0]} />
    <Tape a={[2.14, 2.05, 0.8]} b={[2.14, 0.55, -0.3]} k={sm((t - ev('tape') - 0.25) / 0.3)} up={[-1, 0, 0]} />
    <pointLight position={[0.2, 2.5, 0.2]} color="#FFE9C8" intensity={2.2} distance={7} decay={1.3} />
    <hemisphereLight args={['#FFF2DE', '#5A4A3A', 0.9]} />
    <directionalLight position={[2, 3.5, 3]} color="#FFF1DA" intensity={0.9} />
  </>; };

const man = (C: Cast, t: number) => {
  if (cooking(t)) return cookMan(C, t);
  const hot = t > ev('tears') - 0.1;
  const face = t > ev('phoneUp') + 0.4 ? 'closed' : t > ev('plate') - 0.1 && t < ev('phoneUp') ? 'shout' : t > ev('point') - 0.2 ? 'angry' : hot ? 'closed' : t > ev('bite') ? 'wide' : 'open';
  const look: V3 = t > ev('wrap0') - 0.3 ? [1.5, 1.4, -0.6] : t > ev('phoneUp') - 0.2 ? [-0.6, 1.3, 0.3] : t > ev('point') - 0.3 ? add(BAG, [0, 0.25, 0]) : !cooked(t) ? add(HELD, [0, 0.05, 0]) : t < ev('bite') ? add(PLT, [0, 0.05, 0]) : [0, 1.25, 0.4];
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face, look, tears: TEARS(t), swell: SWELL(t)});
  let extra: React.ReactNode = null;
  const rest = () => { hand(m.I, 'L', [0.2, TOP + 0.04, -0.72], 'flat'); hand(m.I, 'R', [-0.2, TOP + 0.04, -0.72], 'flat'); };
  if (!cooked(t)) {
    const tr = sm((t - ev('tear')) / 0.12);
    hand(m.I, 'L', add(HELD, [0.12, 0.07, 0.0]), 'fist'); hand(m.I, 'R', add(HELD, [-0.12 - 0.04 * tr, 0.07 + 0.1 * tr, 0.02 * tr]), 'fist');
    extra = <Pack position={HELD} torn={sm((t - ev('tear')) / 0.25)} />;
  } else if (t < ev('point') - 0.3) {
    // the fork in his LEFT hand: plate → mouth (bite) → hovering
    const mouth = hw(m.I, [0, 6.5, 15]); const k = sm((t - ev('bite') + 0.5) / 0.5) * (1 - sm((t - ev('bite') - 0.5) / 0.6) * 0.5);
    const tip = lerp3(add(PLT, [0.04, 0.05, 0.02]), add(mouth, [0.02, -0.01, 0.03]), k); const grip = add(tip, [0.12, -0.05 - 0.05 * (1 - k), 0.1]);
    hand(m.I, 'R', [-0.2, TOP + 0.04, -0.72], 'flat'); hand(m.I, 'L', grip, 'fist');
    extra = <Fork position={grip} quaternion={qDir(sub(tip, grip))} bite={t < ev('bite') + 0.08} />;
  } else if (t > ev('phoneUp') - 0.2) {
    hand(m.I, 'L', [0.2, TOP + 0.04, -0.72], 'flat'); m.w.updateMatrixWorld(true);
    const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([-0.2, TOP + 0.05, -0.62], add(bw(m.I, 'Bip01_Head'), [-0.12, 0.1, 0.03]), k); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup');
    extra = <Phone position={ph} rotation={[0, -1.4, 0.15]} />;
  } else if (t > ev('point') - 0.3) {
    hand(m.I, 'R', [-0.2, TOP + 0.04, -0.72], 'flat'); hand(m.I, 'L', add(BAG, [-0.08, 0.32, -0.2]), 'point');
  } else rest();
  m.w.updateMatrixWorld(true);
  return <><P o={m.w} />{extra}</>;
};
// hazmat team in the kitchen (from the cut to `seal`)
const H1_PATH: [number, number][] = [[-1.9, -1.55], [1.9, -1.55]];
const hazTeam = (C: Cast, t: number) => {
  if (t < T('seal').t0) return null; const out: React.ReactNode[] = [];
  // hz1: along the back wall with the roll
  { const w0 = ev('wrap0'), w1 = ev('wrap1'); const a = walk(H1_PATH, t, w0, 3.8 / (w1 - w0)); const done = t > w1;
    const g = guy(C, 'hz1', a.x, a.z, done ? 0.4 : a.moving ? a.yaw : HP, t, {moving: a.moving, odo: a.odo, look: done ? [0, 1.0, -0.4] : [a.x + 0.6, 1.2, -1.97]});
    const roll: V3 = [a.x + 0.05, 1.15, a.z - 0.22];
    if (!done) { hand(g.I, 'L', add(roll, [0.0, 0.18, 0.05]), 'fist'); hand(g.I, 'R', add(roll, [0.0, -0.18, 0.05]), 'fist'); g.w.updateMatrixWorld(true); }
    out.push(<React.Fragment key="1"><P o={g.w} />{!done && <WrapRoll position={roll} />}</React.Fragment>); }
  // hz2: at the table: tongs (bag), then the cuff
  { const g = guy(C, 'hz2', H2.x, H2.z, -HP, t, {look: t > ev('tip') ? G0 : BAG_UP, rx: t > ev('stack') - 0.3 ? 0.25 : 0.1});
    let extra: React.ReactNode = null;
    if (t > ev('lift') - 0.4 && t < ev('tip') + 1.3) { const b = bagAt(t).p; const grip: V3 = add(b, [0.42, 0.1, 0.1]);
      hand(g.I, 'L', grip, 'fist'); g.w.updateMatrixWorld(true); extra = <Tongs position={grip} quaternion={qDir(sub(add(b, [0.05, 0.12, 0]), grip))} open={0.1} />; }
    else if (t > ev('cuff') - 0.6 && t < ev('cuff') + 0.6) { hand(g.I, 'L', [G0[0] + 0.2, cuffY(t) + 0.04, G0[2] + 0.06], 'fist'); g.w.updateMatrixWorld(true); }
    out.push(<React.Fragment key="2"><P o={g.w} />{extra}</React.Fragment>); }
  // hz3: at the door: sign, then tape
  { const g = guy(C, 'hz3', H3.x, H3.z, HP, t, {look: [2.2, 1.5, 0.25]});
    if (t > ev('sign') - 0.4 && t < ev('tape') + 0.8) { const k = sm((t - ev('tape')) / 0.6); hand(g.I, 'R', lerp3([2.1, 1.62, 0.15], [2.1, 1.0, 0.6], k), 'flat'); hand(g.I, 'L', [2.1, 1.62, 0.4], 'flat'); g.w.updateMatrixWorld(true); }
    out.push(<P key="3" o={g.w} />); }
  return <>{out}</>;
};
const kitchen = (C: Cast, t: number) => {
  const b = bagAt(t);
  const packs = [0, 1, 2, 3].map((i) => packAt(t, i));
  const tagsK = (n: number) => t > ev('stack') - 0.05 ? 0 : sm((t - ev('tagA') - (n - 1) * 0.12) / 0.12);
  return <>{kitchenSet(t)}{man(C, t)}
    {cooked(t) && <Plate position={PLT} eaten={t > ev('bite') ? 0.12 : 0} />}
    {cooked(t) && <Pack position={EMPTY} rotation={[-HP, 0, 0.5]} torn={1} empty />}
    <Multi position={b.p} rotation={b.r} />
    {t > ev('tip') - 0.3 && <Mat position={[G0[0], TOP + 0.001, G0[2]]} w={0.75} d={0.6} />}
    {packs.map((p, i) => p && <Pack key={i} position={p.p} rotation={p.r} />)}
    {[0, 1, 2, 3].map((i) => <FlatTag key={'t' + i} n={i + 1} position={add(GRID[i], [0.1, 0, 0.125])} k={tagsK(i + 1)} s={1.3} />)}
    {t > ev('cuff') - 0.6 && <Handcuffs k={1} position={[G0[0], cuffY(t), G0[2]]} rotation={[-HP, 0, 0.6]} size={CUFF_R} />}
    {hazTeam(C, t)}</>;
};

// =====================================================================================================
// LAB
// =====================================================================================================
const BUN: V3 = [-0.4, BENCH.y, -0.02], DSH: V3 = [0.12, BENCH.y, 0.02], GAU: V3 = [0.55, 1.62, -0.98];
/** a cuffed stack of n packs; origin = its foot */
const Bundle: React.FC<{position: V3; yaw?: number; n?: number}> = ({position, yaw = 0, n = 4}) => <group position={position} rotation={[0, yaw, 0]}>
  {Array.from({length: n}, (_, i) => <Pack key={i} position={[0, SP.d / 2 + i * SP.d, 0]} rotation={[-HP, 0, 0.12 * (i - 1.5)]} />)}
  <Handcuffs k={1} position={[0, 0.06, 0]} rotation={[-HP, 0, 0.6]} size={CUFF_R} /></group>;
const needle = (t: number) => { const s = ev('squeeze') + 0.25, L = ev('lvl');
  if (t < s) return 0; if (t < L) return 3.5 * sm((t - s) / (L - s)) + 0.3 * Math.sin((t - s) * 23) * sm((t - s) / 0.3);
  return 3.5 + 0.55 * Math.exp(-(t - L) * 4) * Math.cos((t - L) * 13); };
const lab = (C: Cast, t: number) => {
  const placed = t > ev('labDrop'); const sq = sm((t - ev('squeeze')) / 0.4);
  const g = guy(C, 'hz1', 0, -0.68, 0, t, {look: t > ev('squeeze') + 0.3 ? GAU : placed ? DSH : BUN, rx: 0.12});
  const carry: V3 = lerp3([-0.25, 1.15, -0.3], add(BUN, [0, 0.07, 0]), sm((t - ev('labDrop') + 0.35) / 0.35));
  let extra: React.ReactNode = null;
  if (!placed) { hand(g.I, 'L', add(carry, [0.17, 0.02, 0]), 'flat'); hand(g.I, 'R', add(carry, [-0.17, 0.02, 0]), 'flat'); extra = <Bundle position={add(carry, [0, -0.07, 0])} />; }
  else { const sc: V3 = add(DSH, [0.0, 0.16 - 0.03 * sq, 0.02]); hand(g.I, 'R', add(sc, [-0.02, 0.04, -0.03]), 'fist'); hand(g.I, 'L', add(DSH, [0.17, 0.05, -0.08]), 'flat');
    extra = <><Bundle position={BUN} /><Sachet position={sc} rotation={[0.3, 0, Math.PI]} sq={sq} /></>; }
  g.w.updateMatrixWorld(true);
  const lv = needle(t); const blink = t > ev('lvl') && Math.floor((t - ev('lvl')) * 6) % 2 === 0;
  return <><Lab /><P o={g.w} />{extra}<Dish position={DSH} sauce={sq} /><Gauge position={GAU} v={lv} lamp={blink ? 1 : 0} />
    <pointLight position={[0, 2.6, 0.8]} color="#F2F8FF" intensity={2.4} distance={6} decay={1.2} /><hemisphereLight args={['#F4FAFF', '#7A8288', 0.8]} />
    <directionalLight position={[1.5, 3, 3]} color="#FFFFFF" intensity={0.6} /></>;
};

// =====================================================================================================
// COURT (EP28 courtRoom with the bundle on the bench)
// =====================================================================================================
const CB: V3 = [0.6, 1.5, -2.85];
const courtRoom = (C: Cast, t: number) => { const I = C.judge;
  const pose = (tt: number) => { hideProps(I); resetTurn(I);
    const w = body(I, ps('judge', 0, -3.25, 0, tt, {poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01', lookW: add(CB, [0, 0.1, 0]), face: tt > ev('gavel') - 0.35 && tt < ev('gavel') + 0.5 ? 'shout' : 'angry'}), tt, 1.25);
    spicy(I, tt, 0, 0);
    const g = prop(I, 'gavel', 'Bip01_R_Hand', makeGavel, [8, 0, 0], [0, Math.PI / 2, 0]); const up = strike(tt, ev('gavel'), 0.4);
    rot(I.bones.Bip01_R_UpperArm, 1, 0, 0, -0.25 - up, I.root); rot(I.bones.Bip01_R_Forearm, 1, 0, 0, -0.7 - up * 0.6, I.root); w.updateMatrixWorld(true); return {w, g}; };
  let bb = new THREE.Box3(), top = -1e9; pose(ev('gavel')).g.traverse((o: any) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); const cy = (b.min.y + b.max.y) / 2; if (cy > top) { top = cy; bb = b; } });
  const blk: V3 = [(bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2];
  const {w} = pose(t);
  return <><Court t={t} /><P o={w} /><CourtLife t={t} /><Bundle position={CB} yaw={-0.3} />
    <mesh position={[blk[0], blk[1] - 0.03, blk[2]]} castShadow><boxGeometry args={[0.3, 0.06, 0.26]} /><meshLambertMaterial color="#5A3019" /></mesh>
    {blk[1] - 0.06 > 1.5 && <mesh position={[blk[0], (blk[1] - 0.06 + 1.5) / 2, blk[2]]}><boxGeometry args={[0.07, blk[1] - 0.06 - 1.5, 0.07]} /><meshLambertMaterial color="#7A4526" /></mesh>}</>; };

// =====================================================================================================
// แดน 4: cells 28–30, the corridor, the arc of five round the crate, the guard
// =====================================================================================================
const C0: V3 = [0, 0, 3.4];
const ARC = [-1.4, -0.7, 0, 0.7, 1.4].map((d) => Math.PI + d);
const seat = (i: number) => { const a = ARC[i], r = 0.78; return {x: C0[0] + Math.sin(a) * r, z: C0[2] + Math.cos(a) * r, yaw: a + Math.PI}; };
const PLATE_C: V3 = [C0[0], CRATE, C0[2]];
const DESK: V3 = [1.7, 0, 4.6];
const GUARD_PATH: [number, number][] = [[-2.6, 2.3], [1.0, 2.3]];
const block = (t: number) => <>
  {[-1, 0, 1].map((i) => <group key={i} position={[i * 3.05, 0, 0]}><Cell t={t} days={0.3} marks={0} /><CellPlate text={`ห้อง ${29 + i}`} position={[0, 2.12, 1.54]} w={0.64} /></group>)}
  <group position={[0.9, 2.3, 2.75]} rotation={[0, HP, 0]}><CellPlate text="แดน 4" position={[0, 0, 0]} w={1.3} bg="#B0221E" fg="#FFF3DC" /></group>
  <mesh receiveShadow rotation={[-HP, 0, 0]} position={[0, -0.002, 4.5]}><planeGeometry args={[20, 7]} /><meshLambertMaterial color="#8E918B" /></mesh>
  <mesh position={[0, 1.4, 7.6]} rotation={[0, Math.PI, 0]}><planeGeometry args={[20, 2.8]} /><meshLambertMaterial color="#6F736D" /></mesh>
  <GuardPost position={DESK} yaw={Math.PI} />
  <pointLight position={[0, 2.4, 3.4]} color="#DCE8F5" intensity={2.6} distance={6} decay={1.4} />
  <hemisphereLight args={['#E6EEF6', '#4A4E52', 0.7]} /></>;
const eatK = (t: number) => sm((t - ev('eat') + 0.4) / 0.4) * (1 - sm((t - ev('eat') - 0.6) / 0.5));
const inmates = (C: Cast, t: number) => <>{INMATES.map((id, i) => { const s = seat(i);
  const ate = t > ev('eat'); const crying = t > ev('cry') - 0.1;
  const g = guy(C, id, s.x, s.z, s.yaw, t, {sit: true, face: crying ? 'closed' : ate ? 'wide' : 'half', look: ate ? [0, 1.3, 6] : add(PLATE_C, [0, 0.05, 0]),
    tears: sm((t - ev('cry') - i * 0.06) / 0.45), swell: pop((t - ev('eat') - 0.25 - i * 0.05) / 0.35)});
  const a = ARC[i]; const toC: V3 = [-Math.sin(a), 0, -Math.cos(a)];
  const inPlate = add(PLATE_C, [toC[0] * -0.06 + Math.cos(a) * 0.03, 0.04, toC[2] * -0.06]);
  const reach = sm((t - ev('forks') + 0.2 - i * 0.05) / 0.35);
  const mouth = hw(g.I, [0, 6.5, 15]); const k = eatK(t);
  const rest = add([s.x, CRATE + 0.05, s.z], [toC[0] * 0.25, 0, toC[2] * 0.25]);
  const tip = k > 0 ? lerp3(inPlate, add(mouth, [0, -0.01, 0]), k) : lerp3(rest, inPlate, reach);
  const grip = add(tip, [-toC[0] * 0.14, -0.04, -toC[2] * 0.14]);
  const side = i < 2 ? 'L' : 'R';
  hand(g.I, side, grip, 'fist'); g.w.updateMatrixWorld(true);
  return <React.Fragment key={id}><P o={g.w} /><Stool position={[s.x, 0, s.z]} /><Fork position={grip} quaternion={qDir(sub(tip, grip))} bite={k > 0.5} /></React.Fragment>; })}</>;
const prisonGuard = (C: Cast, t: number) => {
  const a = walk(GUARD_PATH, t, T('zone').t0 - 0.2, 1.5);
  if (t < T('share').t0) { const g = guy(C, 'offB', a.x, a.z, a.moving ? a.yaw : HP, t, {moving: a.moving, odo: a.odo, look: [4, 1.5, 2.6]});
    const hold: V3 = add([a.x, 1.02, a.z], [Math.sin(a.yaw) * 0.32, 0, Math.cos(a.yaw) * 0.32]);
    hand(g.I, 'L', add(hold, [0.05, 0.03, -0.15]), 'flat'); hand(g.I, 'R', add(hold, [0.05, 0.03, 0.15]), 'flat'); g.w.updateMatrixWorld(true);
    return <><P o={g.w} /><Bundle position={add(hold, [0, -0.05, 0])} yaw={a.yaw + HP} /></>; }
  // behind his desk, crying too; wipes his eyes at `wipe`
  const g = guy(C, 'offB', DESK[0], DESK[2] + 0.45, Math.PI, t, {face: 'closed', look: [0, 1.0, 3.4], tears: sm((t - ev('cry') - 0.35) / 0.5)});
  const w = sm((t - ev('wipe') + 0.25) / 0.25) * (1 - sm((t - ev('wipe') - 0.35) / 0.25));
  if (w > 0) { hand(g.I, 'R', add(bw(g.I, 'Bip01_Head'), [0.05, 0.08, -0.24]), 'fist'); g.w.updateMatrixWorld(true); }
  return <P o={g.w} />; };
const deskTop = (t: number) => t < T('share').t0 ? null : <>
  <Bundle position={add(DESK, [-0.25, 0.76, 0.22])} yaw={0} n={3} />
  <Red3x position={add(DESK, [0.24, 0.76 + SP.h / 2 - 0.01, -0.08])} rotation={[-0.25, Math.PI - 0.35, 0]} /></>;
const cellScene = (C: Cast, t: number) => { const arc = t >= T('share').t0 - 0.001;
  return <>{block(t)}<Crate position={C0} />{arc && <Plate position={PLATE_C} eaten={t > ev('eat') ? 0.5 : 0} seed={3} />}
    {arc && inmates(C, t)}{prisonGuard(C, t)}{deskTop(t)}</>; };

// =====================================================================================================
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0: at his kitchen table he grips the pack (front to the lens) to tear it
  open: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.05, 1.3, 0.55], look: [0.0, 1.1, -0.72], fov: 50}, lt, {arrive: 0.05, push: 0.1})}),
  // ECU from his right: the top strip rips off, his face behind the pack
  pack: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.42, 1.45, -0.12], look: add(HELD, [0, -0.04, 0]), fov: 40}, lt, {arrive: 0.03, push: 0.1, shake: near(t, [ev('tear')], 0.1) ? 0.008 : 0})}),
  // ---- the cooking montage (silent; every shot one action)
  // on the counter at burner height: the knob turns, the blue ring lights under the pot
  fire: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.12, 1.08, -1.36], look: [-0.97, 1.06, -1.8], fov: 42}, lt, {arrive: 0.03, push: 0.1, shake: near(t, [ev('ignite')], 0.08) ? 0.004 : 0})}),
  // top-down into the pot: a rolling boil, steam
  boil: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.97, 1.56, -1.6], look: [-1.0, 1.1, -1.8], fov: 36}, lt, {arrive: 0, push: 0.12})}),
  // from his right: the pack upside down over the pot, the block drops in (the pack front to the lens)
  drop: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.45, 1.3, -1.15], look: [-0.88, 1.13, -1.76], fov: 46}, lt, {arrive: 0.04, push: 0.1, shake: near(t, [ev('drop') + 0.2], 0.08) ? 0.005 : 0})}),
  // high 3/4: the fork works the block loose
  stir: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.3, 1.5, -1.42], look: [-1.0, 1.08, -1.8], fov: 40}, lt, {arrive: 0.03, push: 0.1})}),
  // low from the right: the sauce squeezed over the drained noodles, they go red
  sauce: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.3, 1.44, -1.48], look: [-0.98, 1.14, -1.8], fov: 40}, lt, {arrive: 0.03, push: 0.1})}),
  // from his left, over the counter: the flakes rain in, the fork tosses them through
  flakes: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.22, 1.62, -1.46], look: [-1.0, 1.12, -1.8], fov: 38}, lt, {arrive: 0.03, push: 0.1})}),
  // wider: he pours the pot onto the plate; the torn pack stands by the burner, front to the lens
  serve: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.84, 1.16, -1.5], look: [-1.3, 1.04, -1.78], fov: 48}, lt, {arrive: 0.04, push: 0.08})}),
  // 3/4 from his left: the red plate, the first forkful
  bite: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.78, 1.36, 0.02], look: [0, 1.18, -0.7], fov: 44}, lt, {arrive: 0.04, push: 0.1})}),
  // frontal CU: tears
  tears: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.05, 1.42, -0.05], look: [0, 1.36, -0.85], fov: 40}, lt, {arrive: 0.03, push: 0.12})}),
  // 3/4 ECU: the lips swell
  swell: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.45, 1.34, -0.1], look: [0, 1.3, -0.7], fov: 38}, lt, {arrive: 0.03, push: 0.1, shake: near(t, [ev('swell')], 0.12) ? 0.008 : 0})}),
  // low: he points at the bag
  charge: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [1.0, 1.25, 0.1], look: [0.1, 1.15, -0.6], fov: 54}, lt, {arrive: 0.05, push: 0.1})}),
  // low over the plate and the bag, his finger in; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: kitchen(C, t), cam: mv({pos: [-0.25, 0.98, 0.3], look: [0.12, 0.95, -0.55], fov: 54 - 6 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call
  call: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.55, 1.34, -0.22], look: [-0.06, 1.3, -1.0], fov: 48}, lt, {arrive: 0.05, push: 0.1})}),
  // the hazmat team is already in: plastic going up along the back wall, him crying at the table
  seal: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.6, 1.75, 2.3], look: [0.5, 1.0, -1.0], fov: 56}, lt, {arrive: 0.04, push: 0.05})}),
  // high: the kitchen sealed — plastic on the walls, sign and tape on the door
  wrap: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.5 + 0.2 * lt, 2.75 + 0.1 * lt, 2.0], look: [0.6, 0.7, -0.6], fov: 60}, lt, {arrive: 0.02, push: 0.03})}),
  // tongs: the 5-pack is lifted and tipped
  bag: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.15, 1.35, 1.25], look: [0.2, 1.05, -0.15], fov: 48}, lt, {arrive: 0.04, push: 0.08})}),
  // top-down: four packs, tags 1–4
  four: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(G0, [0, 1.5, 0.5]), look: add(G0, [0, 0, 0.14]), fov: 56}, lt, {arrive: 0.03, push: 0.08})}),
  // they stack, the giant cuff ring drops round the stack
  cuff: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(G0, [-0.15, 0.55, 0.7]), look: add(G0, [0, 0.08, 0]), fov: 46}, lt, {arrive: 0.04, push: 0.12, shake: near(t, [ev('cuff')], 0.12) ? 0.012 : 0}), }),
  // the lab: the bundle goes down on the bench under the gauge
  lab: (t, lt, C) => ({node: lab(C, t), cam: mv({pos: [0.1, 1.55, 2.0], look: [0.1, 1.35, -0.6], fov: 52}, lt, {arrive: 0.05, push: 0.08}), bg: {color: '#DDE4E8'}}),
  // the test: the sauce squeezed onto the dish, the needle starts
  test: (t, lt, C) => ({node: lab(C, t), cam: mv({pos: [-0.25, 1.4, 0.95], look: [0.25, 1.15, -0.4], fov: 48}, lt, {arrive: 0.04, push: 0.1}), bg: {color: '#DDE4E8'}}),
  // ECU: the gauge stops at four
  gauge: (t, lt, C) => ({node: lab(C, t), cam: mv({pos: add(GAU, [0.0, 0.06, 1.0]), look: add(GAU, [0, 0.06, 0]), fov: 50}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('lvl')], 0.12) ? 0.01 : 0}), bg: {color: '#DDE4E8'}}),
  // the court: the bundle on the bench, the gavel
  court: (t, lt, C) => ({node: courtRoom(C, t), cam: mv({pos: [0.45, 2.2, 1.1], look: [0.35, 1.8, -3.2], fov: 40}, lt, {arrive: 0.07, push: 0.1, shake: near(t, [ev('gavel')], 0.1) ? 0.012 : 0})}),
  // แดน 4: the sign, the guard brings the bundle down the corridor
  zone: (t, lt, C) => ({node: cellScene(C, t), cam: mv({pos: [4.3, 1.75, 2.75], look: [-0.5, 1.65, 2.5], fov: 50}, lt, {arrive: 0.05, push: 0.06}), bg: CELL_BG}),
  // one plate on the crate, five forks reach in
  share: (t, lt, C) => ({node: cellScene(C, t), cam: mv({pos: add(PLATE_C, [0, 1.3, 0.35]), look: add(PLATE_C, [0, 0, -0.02]), fov: 48}, lt, {arrive: 0.04, push: 0.1}), bg: CELL_BG}),
  // the arc: all five eat at once
  eat: (t, lt, C) => ({node: cellScene(C, t), cam: mv({pos: add(C0, [0, 1.55, 2.0]), look: add(C0, [0, 0.95, -0.4]), fov: 50}, lt, {arrive: 0.05, push: 0.06}), bg: CELL_BG}),
  // tracking CU along the faces: tears, lips
  cry: (t, lt, C) => { const k = cl(lt / 1.0);
    return {node: cellScene(C, t), cam: mv({pos: add(C0, [lerp(-0.45, 0.45, k), 1.22, 0.35]), look: add(C0, [lerp(-0.35, 0.35, k), 1.12, -0.8]), fov: 46}, lt, {arrive: 0, push: 0}), bg: CELL_BG}; },
  // crane up: the whole block crying, the guard too
  wide: (t, lt, C) => ({node: cellScene(C, t), cam: mv({pos: add(C0, [0.5, 1.7 + 0.5 * lt, 2.3 + 0.3 * lt]), look: add(C0, [0.4, 0.9, -0.2]), fov: 54}, lt, {arrive: 0, push: 0}), bg: CELL_BG}),
  // silent: the guard's desk — three cuffed packs left, a red 3x pack beside them; behind, he wipes his eyes
  hook: (t, lt, C) => ({node: cellScene(C, t), cam: mv({pos: add(DESK, [-0.6, 1.45, -1.8]), look: add(DESK, [0.08, 1.12, 0.25]), fov: 50}, lt, {arrive: 0.03, push: 0.06}), bg: CELL_BG}),
};
void [THREE, bw, pop];
