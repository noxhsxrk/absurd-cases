import React from 'react';
import * as THREE from 'three';
import {resetTurn} from '../../pov/acting/ik';
import {ev, SHOTS, lerp3, cl, lerp} from './data';
import {Interro, TABLE_TOP} from '../AbsurdEp1/sets';
import {Handcuffs} from '../AbsurdEp1/props';
import {Kitchen} from '../AbsurdEp4/props';
import {Phone} from '../AbsurdEp16/props';
import {DiningTable, Chair, TBL} from '../AbsurdEp33/props';
import {Dog} from '../../pov/fx/animals';
import {ps, body, bw, hideProps, P, CamRig, mv, near, sm, V3, Cast, ShotOut, hand} from '../lifekit/stage';
import {Cookie, Piece, CK, Tray, TR, Strands, Microwave, MW, SitDog, WallCal, EvBag, Stamp, Knife, Mat, FlatTag} from './props';

export {CamRig};
/** EP34 คดีคุกกี้ดูไบ. He buys one big Dubai cookie and breaks it in half: inside, hidden, pistachio — smuggling (ลักลอบนำเข้า). He calls the
 *  police; three sniffer dogs sit round the table at once; the two halves are cuffed together (ทั้งก้อน). In the interrogation room it is cut
 *  into four for forensics, one quarter is interrogated in the microwave for five seconds, goes soft and confesses everything (the filling
 *  stretches: หมดไส้). The evidence is seized. Closer (ง): it got five seconds; he orders a new one and waits five days.
 *  The cookie only does what a cookie does: it is green inside and soft when warm. Every escalation is the people's.
 *  SELLING: the cocoa dome in its foil tray (pack), the green cross-section (inside, four), the warm stretch (stretch, long) face the lens,
 *  clear of the caption band; the sticker is plain text (no brand mascot).
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  kitchen EP4 Kitchen (x ±2.2, back wall z −2, door in the +x wall at z 0.25, south wall hidden). EP33 dining table at the origin, long side
 *          along z (x ±0.45, z −0.75…0.75, top 0.75). He sits at its north end at MAN (0, −1.0) facing +z. Tray at TRAY (−0.25, top, −0.55)
 *          (his right); he lifts the cookie to HELD and breaks it (half A, the +x half, in his LEFT hand). The halves are laid cut face up at
 *          RC (0.08, top, −0.45) ± 0.125 in x. Dogs run in from the door and sit W (−0.8, 0.05) / E (0.82, 0.05) / S (0, 1.1), heads up at the
 *          table. offB (handler) stops at (1.5, 0.75); offC comes round to (0.74, −0.45) facing −x and leans in to cuff (his LEFT hand, camera side).
 *          Wall calendar on the back wall at CAL (−0.6, 1.62, −1.97).
 *  interro EP1 Interro without its chairs. Table at the origin, top 0.76, x ±0.75, z ±0.425. offC behind it at (0, −0.6) facing +z. The halves
 *          lie on a dark mat at IC (−0.2, top, −0.12); he cuts them into four (z split). Microwave at MWP (0.4, top, −0.2) facing +z, its door
 *          hinged on the left (opens towards the lens). The four bags lie flat at z 0…0.2, x −0.45…0.18; offB at (−0.92, 0.05) facing +x stamps #1.
 *
 *  TRAPS OF THIS EPISODE
 *  1. The cookie's state comes from t only: lidded tray → lid off (`lid`) → lifted (`lift`) → broken (`crack`) → halves cut face up (`lay`) →
 *     cuffed (`cuff`) → lifted by the cuffs (`whole`) → interro: halves on the mat → quartered (`cut1`, `cut2`) → #2 in the microwave → pulled
 *     (`pull`) → bagged. In the closing kitchen shots the tray is empty (crumbs).
 *  2. "สามตัว": three dogs, all in the high `sit` frame; they sit on the same frame (`sit`).
 *  3. "สี่ส่วน": four quarters and tags 1–4 in the top-down `four`; "ห้าวิ": the display counts 0:05 → 0:00 in `timer`; "ห้าวัน": five red X.
 *  4. "ทั้งก้อน": one cuff ring round each half, the chain between: the cuffs hold the whole cookie together.
 *  5. The arm that does it is on the camera side: his LEFT hand holds half A; offC cuffs with his LEFT; offB stamps with his RIGHT.
 *  6. The microwave lamp is a weak point light inside the cavity only (no glow on faces).
 *  7. Keep the cookie and the display above the caption band (73 %) in the close shots.
 *  8. Phone (EP16) is a plain prop here: no crack. */
void SHOTS;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HP = Math.PI / 2;

// ---- people
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'run') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };
/** walk a polyline from t0 at speed v: position, heading, moving, distance */
const walk = (path: [number, number][], t: number, t0: number, v: number) => {
  const segs = path.slice(1).map((q, i) => { const p = path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - t0) * v); const moving = d > 0 && d < tot; d = Math.min(d, tot);
  let acc = 0; for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1;
    return {x: lerp(s.p[0], s.q[0], k), z: lerp(s.p[1], s.q[1], k), yaw: Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]), moving, odo: d, started: t > t0}; } acc += s.l; }
  return {x: path[0][0], z: path[0][1], yaw: 0, moving: false, odo: 0, started: false};
};

// =====================================================================================================
// THE COOKIE — poses. A quarter's pivot is the cookie's axis foot; half A = quarters 0,1 (+x), half B = 2,3.
// =====================================================================================================
const TOP = TBL.h;
const TRAY: V3 = [-0.25, TOP, -0.55];
const HELD: V3 = [-0.02, 1.12, -0.6];
const RC: V3 = [0.08, TOP, -0.45];
const side = (q: number) => (q < 2 ? 1 : -1);
const zs = (q: number) => (q === 0 || q === 3 ? 1 : -1);
const whole = (p: V3): Piece[] => [0, 1, 2, 3].map(() => ({p, r: [0, 0, 0] as V3}));
/** held in his hands and opened like a book: cut faces turn towards +z */
const opened = (base: V3, o: number): Piece[] => [0, 1, 2, 3].map((q) => ({p: add(base, [side(q) * 0.095 * o, 0.01 * o, 0]), r: [0, side(q) * HP * o, 0] as V3}));
/** lying cut face up, the two halves' footprints centred at c.x ± 0.125; split = how far the quarters of each half have come apart in z */
const flat = (c: V3, splitA = 0, splitB = 0): Piece[] => [0, 1, 2, 3].map((q) => { const s = side(q), sp = (s > 0 ? splitA : splitB) * 0.05 * zs(q);
  return {p: [c[0] + s * (0.125 - CK.h / 2), c[1] + CK.r + 0.002, c[2] + sp] as V3, r: [0, 0, -s * HP] as V3}; });
const mixP = (a: Piece[], b: Piece[], k: number): Piece[] => a.map((x, i) => ({p: lerp3(x.p, b[i].p, k), r: lerp3(x.r, b[i].r, k)}));
/** the footprint centre of quarter q in a flat pose (for tags, hands) */
const flatCentre = (c: V3, q: number, split = 0): V3 => [c[0] + side(q) * 0.125, c[1] + CK.r * 0.6, c[2] + zs(q) * (0.04 + split * 0.05)];

// =====================================================================================================
// KITCHEN
// =====================================================================================================
const MAN = {x: 0, z: -1.0};
const CAL: V3 = [-0.6, 1.62, -1.97];
const END_T = () => SHOTS.find((s) => s.name === 'order')!.t0;
const LIFT_UP = 0.42;
/** the cookie in the kitchen at t (null once the police have it, i.e. after the arrest) */
const kitchenCookie = (t: number): Piece[] | null => {
  if (t >= END_T()) return null;
  const inTray = add(TRAY, [0, 0.004, 0]);
  if (t < ev('lift')) return whole(inTray);
  if (t < ev('crack')) return whole(lerp3(inTray, HELD, sm((t - ev('lift')) / 0.3)));
  const o = sm((t - ev('crack')) / 0.22);
  if (t < ev('lay')) return opened(HELD, o);
  const rest = flat(RC); const k = sm((t - ev('lay')) / 0.4);
  let pcs = mixP(opened(HELD, 1), rest, k);
  if (t > ev('whole')) { const u = sm((t - ev('whole')) / 0.35); const sw = 0.06 * Math.sin((t - ev('whole')) * 9) * Math.exp(-(t - ev('whole')) * 2) * u;
    pcs = pcs.map((x) => ({p: add(x.p, [0.06 * u + sw, LIFT_UP * u, 0]), r: x.r})); }
  return pcs;
};
const cuffC = (t: number): V3 => { const u = t > ev('whole') ? sm((t - ev('whole')) / 0.35) : 0; const sw = t > ev('whole') ? 0.06 * Math.sin((t - ev('whole')) * 9) * Math.exp(-(t - ev('whole')) * 2) * u : 0;
  return add(RC, [0.06 * u + sw, 0.045 + LIFT_UP * u, 0]); };

const kitchenSet = (t: number) => <>
  <Kitchen t={t} door={sm((t - ev('door')) / 0.18)} light={0} hideS />
  <DiningTable position={[0, 0, 0]} /><Chair position={[MAN.x, 0, MAN.z - 0.02]} />
  <WallCal position={CAL} crossed={t < ev('cal') ? 0 : 5 * cl((t - ev('cal')) / 0.95)} />
  <pointLight position={[0.2, 2.5, 0.2]} color="#FFE9C8" intensity={2.2} distance={7} decay={1.3} />
  <hemisphereLight args={['#FFF2DE', '#5A4A3A', 0.9]} />
  <directionalLight position={[2, 3.5, 3]} color="#FFF1DA" intensity={0.9} />
</>;

const man = (C: Cast, t: number) => {
  const end = t >= END_T();
  const face = end ? (t > ev('cal') + 0.4 ? 'half' : 'closed') : t > ev('door') ? 'wide' : t > ev('plate') - 0.1 && t < ev('phoneUp') ? 'shout' : t > ev('crack') + 0.5 && t < ev('phoneUp') + 0.6 ? 'angry' : t > ev('crack') ? 'wide' : 'open';
  const look: V3 = end ? (t > ev('cal') ? add(TRAY, [0.1, 0, 0.05]) : [0, 0.95, -0.62]) : t > ev('door') ? (t > ev('cuff') - 0.5 ? add(RC, [0, 0.1, 0]) : [2.0, 1.0, 0.3]) : t > ev('phoneUp') - 0.2 ? [-0.6, 1.3, 0.3]
    : t > ev('lay') - 0.1 ? [-0.2, 1.45, 0.05] : t > ev('lift') ? add(HELD, [0, 0.05, 0]) : add(TRAY, [0, 0.05, 0]);
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face, look});
  const ck = kitchenCookie(t);
  let ph: V3 | null = null; let phR: V3 = [0, -1.4, 0.15];
  const rest = () => { hand(m.I, 'L', [0.2, TOP + 0.04, -0.7], 'flat'); hand(m.I, 'R', [-0.2, TOP + 0.04, -0.7], 'flat'); };
  if (end) {
    const k = sm((t - END_T()) / 0.2); ph = [0.02, 1.0, -0.66]; phR = [-1.1, 0, 0];
    if (t < ev('cal') + 0.2) { hand(m.I, 'L', add(ph, [0.05, -0.03, 0.01]), 'cup'); const tp = near(t, [ev('tap')], 0.12) ? 0.015 : 0; hand(m.I, 'R', add(ph, [-0.03, 0.02 - tp, 0.03]), 'point'); }
    else { ph = [-0.12, TOP + 0.006, -0.68]; phR = [-HP, 0, 0.4]; rest(); }
    void k;
  } else if (t < ev('lift')) {
    hand(m.I, 'L', add(TRAY, [0.1, 0.03, 0.02]), 'flat');
    const lid = sm((t - ev('lid')) / 0.4); hand(m.I, 'R', add(TRAY, [-TR.r * 1.6 * lid - 0.02, TR.h + 0.14 * Math.sin(lid * HP) + 0.04, 0.04 * lid]), 'claw');
  } else if (t < ev('lay') + 0.4 && ck) {
    const A = ck[0].p, B = ck[2].p; const o = t > ev('crack') ? sm((t - ev('crack')) / 0.22) : 0;
    hand(m.I, 'L', add(A, [0.07 + 0.03 * o, 0.02, -0.06 * o]), 'cup'); hand(m.I, 'R', add(B, [-0.07 - 0.03 * o, 0.02, -0.06 * o]), 'cup');
  } else if (t > ev('phoneUp') - 0.2 && t < ev('door') + 0.3) {
    hand(m.I, 'L', [0.2, TOP + 0.04, -0.7], 'flat');
    const k = sm((t - ev('phoneUp')) / 0.25); ph = lerp3([-0.2, TOP + 0.05, -0.62], add(bw(m.I, 'Bip01_Head'), [-0.12, 0.1, 0.03]), k); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup');
  } else if (t > ev('plate') - 0.25 && t < ev('phoneUp') - 0.2) {
    hand(m.I, 'L', [0.2, TOP + 0.04, -0.7], 'flat'); hand(m.I, 'R', add(RC, [-0.12, 0.2, 0.0]), 'point');
  } else rest();
  m.w.updateMatrixWorld(true);
  return {...m, node: <><P o={m.w} />{ph && <Phone position={ph} rotation={phR} />}</>};
};

// ---- the dogs and the officers
const DOOR: [number, number] = [2.7, 0.25];
const DOGS: {path: [number, number][]; yaw: number; delay: number}[] = [
  {path: [DOOR, [0.82, 0.05]], yaw: -HP, delay: 0.0},
  {path: [DOOR, [1.2, 1.1], [0.0, 1.1]], yaw: Math.PI, delay: 0.12},
  {path: [DOOR, [1.3, 1.35], [-0.8, 1.35], [-0.8, 0.05]], yaw: HP, delay: 0.22},
];
const DOG_V = 4.2, COAT = '#3A2C22';
const dogs = (t: number) => { if (t < ev('door') || t >= END_T()) return null;
  return <>{DOGS.map((d, i) => { const a = walk(d.path, t, ev('door') + 0.1 + d.delay, DOG_V); if (!a.started) return null;
    if (t >= ev('sit')) { const hop = near(t, [ev('sit')], 0.18) ? 0.03 * Math.sin((t - ev('sit')) / 0.18 * Math.PI) : 0;
      return <SitDog key={i} position={[a.x, hop, a.z]} yaw={d.yaw} t={t + i} head={0.45} coat={COAT} />; }
    const yaw = a.moving ? a.yaw : d.yaw; const sniff = a.moving ? 0 : 0.1 * Math.sin(t * 11 + i);
    return <group key={i} position={[a.x, 0, a.z]} rotation={[sniff * 0.3, yaw + sniff, 0]}><Dog phase={a.odo / 0.8 + (a.moving ? 0 : t * 0.4)} trot={a.moving ? 1 : 0} coat={COAT} /></group>; })}</>;
};
const OFFB_PATH: [number, number][] = [DOOR, [1.5, 0.75]];
const OFFC_PATH: [number, number][] = [DOOR, [1.5, -0.1], [0.74, -0.45]];
const police = (C: Cast, t: number) => {
  if (t < ev('door') || t >= END_T()) return null;
  const b = walk(OFFB_PATH, t, ev('door') + 0.45, 2.6), c = walk(OFFC_PATH, t, ev('door') + 0.7, 2.6);
  const out: React.ReactNode[] = [];
  if (b.started) { const yaw = b.moving ? b.yaw : Math.atan2(0 - b.x, 0 - b.z);
    const g = guy(C, 'offB', b.x, b.z, yaw, t, {moving: b.moving, odo: b.odo, loco: 'walk', face: 'angry', look: [0, 0.7, 0]}); out.push(<P key="b" o={g.w} />); }
  if (c.started) {
    const lean = t > ev('cuff') - 0.6 && t < ev('whole') + 0.1 ? 0.3 * sm((t - ev('cuff') + 0.6) / 0.3) * (1 - sm((t - ev('whole') + 0.1) / 0.3)) : 0;
    const yaw = c.moving ? c.yaw : -HP;
    const g = guy(C, 'offC', c.x, c.z, yaw, t, {moving: c.moving, odo: c.odo, loco: 'walk', face: 'angry', look: add(RC, [0, 0.05, 0]), rx: lean});
    if (t > ev('cuff') - 0.5) { const hold = t < ev('cuff') ? add(cuffC(t), [0.0, 0.2 * (1 - sm((t - ev('cuff') + 0.5) / 0.45)), 0]) : cuffC(t);
      hand(g.I, 'L', add(hold, [0.02, 0.03, 0.02]), 'fist'); g.w.updateMatrixWorld(true); }
    out.push(<P key="c" o={g.w} />);
  }
  return <>{out}</>;
};

const kitchen = (C: Cast, t: number) => {
  const end = t >= END_T(); const m = man(C, t); const ck = kitchenCookie(t);
  const cuffed = t > ev('cuff') - 0.5 && !end;
  const cc = t < ev('cuff') ? add(cuffC(t), [0, 0.2 * (1 - sm((t - ev('cuff') + 0.5) / 0.45)), 0]) : cuffC(t);
  return <>{kitchenSet(t)}{m.node}
    <Tray position={TRAY} lid={end ? 1 : sm((t - ev('lid')) / 0.4)} crumbs={end || t > ev('lift')} />
    {ck && <Cookie pieces={ck} />}
    {cuffed && <Handcuffs k={t < ev('cuff') ? 1 : 1} position={cc} rotation={[-HP, 0, 0]} size={3.6} />}
    {dogs(t)}{police(C, t)}</>;
};

// =====================================================================================================
// INTERROGATION ROOM
// =====================================================================================================
const IT = TABLE_TOP;
const IC: V3 = [-0.2, IT, -0.12];
const MWP: V3 = [0.4, IT, -0.2];
const TURN: V3 = [MWP[0] - 0.06, IT + 0.049, MWP[2] + 0.01];   // the turntable top, world
const BAGS: V3[] = [-0.45, -0.24, -0.03, 0.18].map((x) => [x, IT + 0.036, 0.2] as V3);
/** tag number → quarter: left to right in front (z+), then behind */
const TAGQ = [3, 0, 2, 1];
const tagOf = (q: number) => TAGQ.indexOf(q) + 1;
const MWQ = 0;   // the quarter that goes into the microwave = tag #2
const split = (t: number) => ({A: sm((t - ev('cut2') - 0.05) / 0.2), B: sm((t - ev('cut1') - 0.05) / 0.2)});
const mwDoor = (t: number) => { const open1 = sm((t - ev('mwIn') + 0.7) / 0.3) * (1 - sm((t - ev('mwClose')) / 0.2)); const open2 = sm((t - ev('mwOpen')) / 0.25); return Math.max(open1, open2); };
const counting = (t: number) => t > ev('count') && t < ev('ding');
const digits = (t: number) => { if (t < ev('mwClose')) return ''; if (t >= ev('ding')) return t < ev('ding') + 1.2 ? 'End' : '0:05';
  const left = 5 - Math.floor(5 * cl((t - ev('count')) / (ev('ding') - ev('count') - 0.05))); return '0:0' + Math.max(0, Math.min(5, left)); };
const HQ = (t: number): V3 => lerp3([0.22, 1.1, -0.28], [0.3, 1.12, -0.28], sm((t - ev('pull')) / 1.6));   // offC's LEFT hand, the quarter
const HC = (t: number): V3 => { const k = sm((t - ev('pull')) / 1.6); const k2 = sm((t - ev('stretch') - 0.9) / 1.2);
  return lerp3(lerp3([0.1, 1.1, -0.26], [-0.12, 1.13, -0.26], k), [-0.3, 1.12, -0.26], k2); };            // his RIGHT hand, the chunk
/** the microwaved quarter: on the mat → carried in → turning → out in his hand */
const mwQuarter = (t: number, rest: Piece): Piece => {
  const inT = ev('mwIn'), goT = inT - 0.45;
  if (t < goT) return rest;
  const inside: Piece = {p: [TURN[0], TURN[1] + CK.r, TURN[2]], r: [0, counting(t) ? (t - ev('count')) * 2.2 : 0, -HP]};
  if (t < inT) { const k = sm((t - goT) / 0.45); const mid = lerp3(rest.p, inside.p, k); return {p: add(mid, [0, 0.12 * Math.sin(k * Math.PI), 0]), r: rest.r}; }
  if (t < ev('mwOpen') + 0.2) return {p: inside.p, r: [0, counting(t) || t > ev('ding') ? (Math.min(t, ev('ding')) - ev('count')) * 2.2 : 0, -HP]};
  const k = sm((t - ev('mwOpen') - 0.2) / 0.3); const held: Piece = {p: add(HQ(t), [0.0, -0.07, 0.09]), r: [0, HP, 0]};
  return {p: lerp3(inside.p, held.p, k), r: lerp3([0, (ev('ding') - ev('count')) * 2.2, -HP], held.r, k)};
};
const interroCookie = (t: number) => {
  const s = split(t); const base = flat(IC, s.A, s.B);
  return base.map((pc, q) => (q === MWQ ? mwQuarter(t, pc) : pc));
};
const knifeAt = (t: number): {p: V3; r: V3} | null => {
  const k1 = (t - ev('cut1') + 0.25) / 0.45, k2 = (t - ev('cut2') + 0.25) / 0.45;
  const stroke = (x: number, k: number): V3 => [x, IT + 0.2 - 0.19 * Math.sin(cl(k) * Math.PI), IC[2] + 0.0];
  if (k1 > 0 && k1 < 1) return {p: stroke(IC[0] - 0.125 - 0.06, k1), r: [0, 0, -0.1]};
  if (k2 > 0 && k2 < 1) return {p: stroke(IC[0] + 0.125 - 0.06, k2), r: [0, 0, -0.1]};
  if (t > ev('cut2') + 0.2 && t < ev('cut2') + 1.6) return {p: [IC[0] - 0.35, IT + 0.012, 0.15], r: [-HP, 0, 0]};
  return null;
};
const offC_I = (C: Cast, t: number) => {
  const pulling = t > ev('mwOpen');
  const face = t > ev('stretch') ? 'wide' : t > ev('ding') - 0.1 ? 'half' : 'angry';
  const look: V3 = pulling ? lerp3(HQ(t), HC(t), 0.5) : t > ev('mwIn') - 0.7 ? add(MWP, [-0.06, 0.15, 0.1]) : add(IC, [0, 0.05, 0]);
  const g = guy(C, 'offC', 0.0, -0.6, 0, t, {face, look, rx: pulling ? 0 : 0.12});
  const kn = knifeAt(t); let extra: React.ReactNode = null;
  if (kn && kn.p[1] > IT + 0.05) { hand(g.I, 'R', add(kn.p, [-0.05, 0.02, 0]), 'fist'); extra = <Knife position={kn.p} rotation={kn.r} />; }
  else if (kn) extra = <Knife position={kn.p} rotation={kn.r} />;
  if (pulling) { hand(g.I, 'L', HQ(t), 'claw'); hand(g.I, 'R', HC(t), 'claw'); }
  else if (t > ev('mwIn') - 0.7 && t < ev('mwClose') + 0.3) { const q = mwQuarter(t, flat(IC)[MWQ]); const tgt = t < ev('mwIn') ? add(q.p, [0.03, 0.02, 0.04]) : add(MWP, [-MW.w / 2 + 0.02, 0.15, MW.d / 2 + 0.1]);
    hand(g.I, 'L', tgt, 'claw'); }
  else if (t > ev('count') - 0.2 && t < ev('mwOpen')) hand(g.I, 'L', add(MWP, [MW.w / 2 - 0.06, 0.12, MW.d / 2 + 0.05]), 'point');
  g.w.updateMatrixWorld(true);
  return <><P o={g.w} />{extra}</>;
};
const offB_I = (C: Cast, t: number) => {
  const s = ev('stamp'); const up = sm((t - s + 0.45) / 0.3), down = t < s ? sm((t - s + 0.15) / 0.15) : 1 - sm((t - s - 0.1) / 0.3);
  const tgt: V3 = add(BAGS[0], [0.012, 0.04 + 0.2 * up * (1 - down), -0.16]);
  const g = guy(C, 'offB', -0.92, 0.05, HP, t, {face: near(t, [s], 0.3) ? 'shout' : 'angry', look: add(BAGS[0], [0, 0, -0.15]), rx: 0.18});
  hand(g.I, 'R', add(tgt, [0, 0.11, 0]), 'fist'); hand(g.I, 'L', add(BAGS[0], [0.0, 0.03, -0.05]), 'flat'); g.w.updateMatrixWorld(true);
  return <><P o={g.w} /><Stamp position={add(tgt, [0, 0.115, 0])} /></>;
};
const BAG_T = () => SHOTS.find((s) => s.name === 'bags')!.t0;
const interroScene = (C: Cast, t: number) => {
  const bagged = t >= BAG_T(); const ck = interroCookie(t);
  const mwq = ck[MWQ]; const inMW = !bagged && t > ev('mwIn') && t < ev('mwOpen') + 0.2;
  const sA = split(t);
  const tags = !bagged ? [0, 1, 2, 3].map((q) => { const n = tagOf(q); const c = flatCentre(IC, q, q < 2 ? sA.A : sA.B);
    if (q === MWQ && t > ev('mwIn') - 0.45) return null;
    return <FlatTag key={q} n={n} position={[c[0], IT, c[2] + zs(q) * 0.09]} k={sm((t - ev('tagA') - (n - 1) * 0.12) / 0.12)} s={1.2} />; }) : null;
  const strandA: V3 = add(mwq.p, [-0.01, 0.035, 0.0]);
  return <><Interro t={t} swing={0.12} hideS chairs={false} lampUp={0.8} clutter={false} />
    <Mat position={[IC[0], IT + 0.001, IC[2] + 0.06]} w={0.62} d={0.66} />
    <Mat position={[MWP[0], IT + 0.001, MWP[2]]} w={0.5} d={0.38} />
    {bagged && <Mat position={[-0.13, IT + 0.002, 0.1]} w={0.9} d={0.32} />}
    <Microwave position={MWP} door={bagged ? 0 : mwDoor(t)} on={inMW && counting(t) ? 1 : 0} digits={bagged ? '0:05' : digits(t)} spin={0} />
    {!bagged && <Cookie pieces={ck.map((pc, q) => (q === MWQ && inMW ? pc : pc))} />}
    {!bagged && t > ev('pull') && <><Strands a={strandA} b={HC(t)} k={1} />
      <mesh position={HC(t)} material={undefined}><sphereGeometry args={[0.024, 12, 10]} /><meshStandardMaterial color="#A6BA3E" roughness={0.8} /></mesh></>}
    {tags}
    {bagged && BAGS.map((b, i) => <group key={i} position={b} rotation={[-HP, 0, 0]}><EvBag position={[0, 0, 0]} n={i + 1} stamp={i === 0 ? sm((t - ev('stamp')) / 0.06) : 0}>
      <Cookie position={[0.0, 0.1, 0.03]} rotation={[HP, 0, 0]} s={0.85} pieces={[0, 1, 2, 3].map((q) => (q === TAGQ[i] ? {p: [0, 0, 0] as V3, r: [0, 0, -side(q) * HP] as V3} : null))} /></EvBag></group>)}
    {bagged && <Handcuffs k={1} position={[0.48, IT + 0.012, 0.22]} rotation={[-HP, 0, 0.3]} size={3.6} />}
    {offC_I(C, t)}{bagged && offB_I(C, t)}</>;
};
const INT_BG = {color: '#2A2E33'};

// =====================================================================================================
const BAG1: V3 = add(BAGS[0], [0.012, 0.04, -0.16]);
const DISP: V3 = add(MWP, [MW.w / 2 - 0.06, MW.h * 0.78, MW.d / 2]);
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU, mid-action from frame 0: at his kitchen table he lifts the lid off the tray
  open: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.02, 1.36, 0.6], look: [-0.14, 1.02, -0.75], fov: 50}, lt, {arrive: 0.05, push: 0.1})}),
  // ECU: the cocoa dome in its foil tray — the product
  pack: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(TRAY, [0.1, 0.3, 0.4]), look: add(TRAY, [0, 0.04, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.12})}),
  // he lifts it in both hands and breaks it
  break: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.35, 1.3, 0.3], look: [-0.02, 1.12, -0.72], fov: 44}, lt, {arrive: 0.04, push: 0.12, shake: near(t, [ev('crack')], 0.1) ? 0.008 : 0})}),
  // ECU: inside, green
  inside: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(HELD, [0.0, 0.1, 0.62]), look: add(HELD, [0, 0.06, -0.06]), fov: 42}, lt, {arrive: 0.03, push: 0.14})}),
  // his face: that's smuggling
  charge: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.2, 1.45, 0.05], look: [0, 1.33, -1.0], fov: 46}, lt, {arrive: 0.05, push: 0.12})}),
  // low over the halves, his finger in; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: kitchen(C, t), cam: mv({pos: add(RC, [0.24, 0.3, 0.55]), look: add(RC, [-0.02, 0.1, -0.1]), fov: 52 - 6 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call
  call: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.55, 1.36, -0.22], look: [-0.06, 1.32, -1.0], fov: 48}, lt, {arrive: 0.05, push: 0.1})}),
  // the door flies open: three sniffer dogs and two officers
  k9: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.4, 1.7, 2.1], look: [1.6, 0.55, 0.3], fov: 56}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('door')], 0.12) ? 0.012 : 0})}),
  // high: the three dogs round the table sit at once
  sit: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.3 - 0.12 * lt, 3.1 - 0.15 * lt, 2.3], look: [0, 0.55, -0.05], fov: 54}, lt, {arrive: 0.03, push: 0.14, shake: near(t, [ev('sit')], 0.1) ? 0.008 : 0})}),
  // ECU: a cuff ring round each half
  cuff: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(RC, [0.0, 0.5, 0.6]), look: add(RC, [0.0, 0.05, 0]), fov: 46}, lt, {arrive: 0.04, push: 0.15, shake: near(t, [ev('cuff')], 0.12) ? 0.012 : 0})}),
  // he lifts it by the cuffs: the whole cookie
  whole: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.5, 1.4, 0.75], look: [0.2, 1.1, -0.45], fov: 50}, lt, {arrive: 0, push: 0.08})}),
  // interro: forensic cut, the knife comes down twice
  forensic: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [-0.55, 1.45, 0.6], look: add(IC, [0.1, 0.15, -0.2]), fov: 50}, lt, {arrive: 0.04, push: 0.1}), bg: INT_BG}),
  // top-down: four quarters, tags 1–4
  four: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: add(IC, [0, 0.95, 0.38]), look: add(IC, [0, 0, 0.06]), fov: 46}, lt, {arrive: 0.03, push: 0.12}), bg: INT_BG}),
  // frontal, the institution: the officer, the microwave, #2 goes in
  interro: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.05, 1.3, 2.1], look: [0.05, 1.18, -0.4], fov: 52}, lt, {arrive: 0.06, push: 0.08}), bg: INT_BG}),
  // ECU: five seconds on the display, the quarter turning in the light
  timer: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: add(MWP, [0.06, 0.2, 1.2]), look: add(MWP, [0.06, 0.14, 0]), fov: 42}, lt, {arrive: 0.03, push: 0.14}), bg: INT_BG}),
  // ding: he takes it out and pulls a piece off
  pull: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.1, 1.2, 1.3], look: [0.05, 1.33, -0.4], fov: 44}, lt, {arrive: 0.04, push: 0.1}), bg: INT_BG}),
  // ECU: the filling stretches — it talks
  stretch: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.02, 1.18, 0.62], look: [0.02, 1.1, -0.25], fov: 40}, lt, {arrive: 0.03, push: 0.1}), bg: INT_BG}),
  // wide: arms apart, the whole filling out
  long: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.0, 1.25, 1.3], look: [0.0, 1.12, -0.4], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: INT_BG}),
  // the four bags, the stamp comes up
  bags: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.35, 1.6, 1.15], look: [-0.4, 0.95, 0.0], fov: 50}, lt, {arrive: 0.04, push: 0.08}), bg: INT_BG}),
  // ECU: ยึด
  stampCU: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: add(BAG1, [0.14, 0.32, 0.28]), look: BAG1, fov: 40}, lt, {arrive: 0.04, push: 0.1, shake: near(t, [ev('stamp')], 0.12) ? 0.012 : 0}), bg: INT_BG}),
  // ECU: the display, 0:05
  five: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: add(DISP, [0.0, 0.0, 0.34]), look: add(DISP, [0.0, -0.03, 0]), fov: 40}, lt, {arrive: 0.03, push: 0.1}), bg: INT_BG}),
  // home: the empty tray, he orders a new one
  order: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.25, 1.32, 0.35], look: [-0.05, 1.02, -0.8], fov: 48}, lt, {arrive: 0.04, push: 0.1})}),
  // the calendar: five days crossed off
  wait: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(CAL, [0.05, -0.08, 1.55]), look: add(CAL, [0, -0.03, 0]), fov: 42}, lt, {arrive: 0.03, push: 0.08})}),
  // wide: him and the empty tray, the calendar behind
  final: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.5, 1.5, 1.8], look: [-0.2, 1.2, -1.3], fov: 50}, lt, {arrive: 0, push: 0.1})}),
};
void [THREE, TR];
