import React from 'react';
import {resetTurn} from '../../pov/acting/ik';
import {ev, SHOTS, lerp3, cl, lerp} from './data';
import {Bedroom, Interro, TABLE_TOP} from '../AbsurdEp1/sets';
import {Handcuffs} from '../AbsurdEp1/props';
import {Phone} from '../AbsurdEp16/props';
import {WallClock} from '../AbsurdEp18/props';
import {WasherCuff} from '../AbsurdEp28/props';
import {ps, body, bw, hideProps, P, CamRig, mv, near, sm, V3, Cast, ShotOut, hand, hw} from '../lifekit/stage';
import {Pack, PK, Piece, Crumbs, Carton, CT} from './props';

export {CamRig};
/** EP32 คดีเอ็นไก่. He tears open a pack of chilli-glazed chicken tendon meaning to eat one piece; chewing, he can't get up (time-lapse:
 *  day to midnight) = unlawful detention. Two officers (offB, offC) cuff the pack; in the interrogation room they taste the evidence, one piece
 *  each; five hours later the pack is empty = destroying evidence. The inspector (insp) drops a giant cuff ring over both of them. Now the
 *  station orders more, by the carton. The pack only does what a snack does; every escalation is the people's.
 *  SELLING: the pack's front (the real product photo) faces the lens in open / pack / accuse / interro / case, clear of the caption band.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  home    EP1 Bedroom (room ±2.1 × ±2.2, bed against the north wall, foot edge z −0.1, top y 0.645; window west wall; door east wall x 2.07,
 *          opening z 0.77–1.63). He sits on the bed's foot at MAN (−0.1, −0.32) facing +z (y +0.2, sitIdle). The pack is in his LEFT hand
 *          (+x side) at chest height, front to the lens, until the officers take it. Wall clock over EP1's at (−1.1, 1.9, −2.17).
 *          offB / offC come in through the door to OB (0.55, 0.62) / OC (1.15, 0.95).
 *  interro EP1 Interro without its chairs. Table at the origin, top 0.76, x ±0.75, z ±0.425. The cuffed pack stands at PI (0, top, −0.18), front +z.
 *          offB at (−0.36, −0.66), offC at (0.36, −0.66), both facing the camera side, turned in. Wall clock at (0.75, 1.85, −1.97).
 *          The inspector waits at INS0 (−1.45, 0.95) and walks to INS1 (−0.92, 0.52). Ring: centre (0, 1.25, −0.66), r 0.62; its chain to his
 *          right hand. Cartons: C1 on the table (−0.3, top, 0.15); C2, C3 stacked on the floor at (1.25, 0, 0.1).
 *
 *  TRAPS OF THIS EPISODE
 *  1. "ชิ้นเดียว": exactly one piece in his hand in `one`/`bite`; "คนละชิ้น": one piece in each officer's hand in `interro`/`each`.
 *  2. "ห้าชั่วโมง": the same interro wall clock is in frame before and after the lapse (14:00 → 19:00); the pack deflates, crumbs pile up.
 *  3. The pack's state comes from t only: sealed → torn (`tear`) → cuffed (`cuff`, stays cuffed) → full on the table → empty (lapse) → upside
 *     down (`flip`) → lying flat, empty (after `shake`).
 *  4. "ทั้งคู่": one ring round BOTH officers; it stays on them to the end; its chain runs to the inspector's right hand.
 *  5. The ring at y 1.25 clears everything on the table (carton flaps fold out and down).
 *  6. offA (the sergeant) is in cell 27 since EP29: the arresting rank here is สารวัตร (insp), a new face.
 *  7. TikTok overlays: keep the pack out of the lower-left corner and the right-hand rail in the selling shots. */
void SHOTS;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const chewF = (t: number) => (Math.floor(t * 7) % 2 ? 'talk' : 'open');

// ---- people
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: 'walk'} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };

// =====================================================================================================
// HOME
// =====================================================================================================
const MAN = {x: -0.1, z: -0.32}, SEAT_Y = 0.2;
const night = (t: number) => t > lerp(ev('lapse0'), ev('lapse1'), 0.55);
const clockH = (t: number) => 13 + 10.95 * sm((t - ev('lapse0')) / (ev('lapse1') - ev('lapse0'))) + 0.02 * Math.max(0, t - ev('lapse1'));
const PH: V3 = [MAN.x + 0.14, 0.86, MAN.z + 0.42];                 // the pack's bottom middle in his left hand
const torn = (t: number) => cl((t - ev('tear')) / 0.35);
const rising = (t: number) => sm((t - ev('rise')) / 0.25) * (1 - sm((t - ev('sink')) / 0.25));
const home = (t: number) => { const n = night(t);
  return <><Bedroom st={{t, lamp: n ? 1 : 0, day: n ? 0 : 1, hideS: true, hideClock: true, door: sm((t - ev('door')) / 0.4)}} />
    <WallClock position={[-1.1, 1.9, -2.17]} r={0.16} hours={clockH(t)} />
    {n ? <pointLight position={[0.2, 2.2, 1.4]} color="#FFE2B8" intensity={1.0} distance={6} decay={1.4} />
      : <><pointLight position={[-0.4, 2.2, 1.6]} color="#FFF1DE" intensity={1.4} distance={6} decay={1.4} /><hemisphereLight args={['#FFF4E4', '#6A5A48', 0.6]} /></>}</>; };
/** the hand-to-mouth loop while he chews: 0 = at the pack, 1 = at his mouth */
const loop = (t: number, per = 0.5) => { const u = (t % per) / per; return Math.sin(u * Math.PI) ** 2; };
const man = (C: Cast, t: number, o: {face?: string; look?: V3; point?: boolean; phone?: boolean} = {}) => {
  const r = rising(t);
  const m = guy(C, 'nai', MAN.x, MAN.z + 0.06 * r, 0, t, {sit: true, y: SEAT_Y + 0.07 * r, rx: 0.25 * r, face: o.face ?? 'open', look: o.look ?? add(PH, [0, 0.15, 0])});
  const pk = add(PH, [0, 0.03 * r, 0.05 * r]);
  hand(m.I, 'L', add(pk, [PK.w / 2 + 0.01, PK.h * 0.12, -0.03]), 'cup');   // low on the right edge: clear of the name and the flavour
  let piece: V3 | null = null; let ph: V3 | null = null;
  const mouth = hw(m.I, [0, 6.5, 15]); const top = add(pk, [-0.02, PK.h + 0.02, 0]);
  if (o.phone) { const k = sm((t - ev('phoneUp')) / 0.25); ph = lerp3(add(pk, [-0.15, 0.1, 0.05]), hw(m.I, [-9, 0, 19]), k); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup'); }
  else if (o.point) { hand(m.I, 'R', add(pk, [-PK.w / 2 - 0.1, PK.h * 0.95, 0.16]), 'point'); }
  else if (t < ev('tear') + 0.3) { const tk = torn(t); hand(m.I, 'R', add(pk, [-PK.w / 2 - 0.02 + 0.04 * tk, PK.h + 0.03 + 0.06 * tk, 0.02]), 'fist'); }
  else if (t < ev('lapse0')) { const up = sm((t - ev('pieceUp') + 0.3) / 0.35), inn = sm((t - ev('bite') + 0.3) / 0.3);
    const held = lerp3(lerp3(top, add(mouth, [0.0, 0.02, 0.14]), up), add(mouth, [0, 0, 0.02]), inn);
    hand(m.I, 'R', add(held, [-0.01, -0.07, 0.01]), 'fist'); if (t < ev('bite') + 0.03) piece = held; }
  else { const k = loop(t, t < ev('lapse1') ? 0.32 : 0.55); const held = lerp3(top, add(mouth, [0, 0, 0.03]), k);
    hand(m.I, 'R', add(held, [-0.02, -0.03, 0]), 'fist'); if (k < 0.9) piece = held; }
  m.w.updateMatrixWorld(true);
  return {...m, pk, node: <><P o={m.w} />
    {piece && <Piece position={piece} s={1.7} />}
    {ph && <Phone position={ph} rotation={[-0.35, 0.6, -0.1]} />}</>};
};
/** the pack he holds; from `cuff` it carries the handcuffs on its top-right corner */
const heldPack = (t: number, pk: V3) => <><Pack position={pk} torn={torn(t)} />
  {t > ev('cuff') - 0.02 && <Handcuffs k={sm((t - ev('cuff')) / 0.08)} position={add(pk, [PK.w / 2 - 0.01, PK.h - 0.01, 0.03])} rotation={[0, 0, 0.6]} size={1.8} />}</>;
const OB = {x: 0.6, z: 0.55}, OC = {x: 1.1, z: 1.05}, DOOR: V3 = [2.6, 0, 1.2];
const walkIn = (C: Cast, id: string, to: {x: number; z: number}, t: number, delay: number, face: string) => {
  const u = cl((t - ev('door') - 0.1 - delay) / 0.65); const p = lerp3(DOOR, [to.x, 0, to.z], sm(u)); const moving = u > 0 && u < 1;
  const yaw = moving ? Math.atan2(to.x - DOOR[0], to.z - DOOR[2]) : Math.atan2(MAN.x - to.x, MAN.z - to.z);
  return guy(C, id, p[0], p[2], yaw, t, {face, moving, odo: u * 2.2, look: [MAN.x, 1.1, MAN.z + 0.3]}); };
const homeScene = (C: Cast, t: number, o: {face?: string; look?: V3; point?: boolean; phone?: boolean} = {}) => {
  const m = man(C, t, {...o, face: o.face ?? (t > ev('bite') ? chewF(t) : 'open')});
  let cops: React.ReactNode = null;
  if (t > ev('door') - 0.1) {
    const b = walkIn(C, 'offB', OB, t, 0, 'angry'); if (t > ev('cuff') - 0.45) hand(b.I, 'L', add(m.pk, [PK.w / 2 + 0.03, PK.h + 0.03, 0.07]), 'fist');   // his fist on the cuff he snaps on b.w.updateMatrixWorld(true);
    const c = walkIn(C, 'offC', OC, t, 0.12, 'angry'); c.w.updateMatrixWorld(true);
    cops = <><P o={b.w} /><P o={c.w} /></>; }
  return <>{home(t)}{m.node}{heldPack(t, m.pk)}{cops}</>;
};

// =====================================================================================================
// INTERROGATION ROOM
// =====================================================================================================
const PI: V3 = [0, TABLE_TOP + 0.002, -0.18];
const OFB = {x: -0.4, z: -0.66, yaw: 0.4}, OFC = {x: 0.4, z: -0.66, yaw: -0.4};
const INS0 = {x: -1.45, z: 0.95}, INS1 = {x: -0.92, z: 0.52};
const RING: V3 = [0, 1.25, -0.66], RR = 0.62;
const C1: V3 = [-0.3, TABLE_TOP + 0.002, 0.14], C2: V3 = [1.25, 0, 0.1];
const fill = (t: number) => 1 - 0.92 * sm((t - ev('lapse2a')) / (ev('lapse2b') - ev('lapse2a')));
const clock2 = (t: number) => 14 + 5 * sm((t - ev('lapse2a')) / (ev('lapse2b') - ev('lapse2a'))) + 0.03 * Math.max(0, t - ev('lapse2b'));
const crumbs = (t: number) => 70 * sm((t - ev('lapse2a') - 0.2) / (ev('lapse2b') - ev('lapse2a'))) + (t > ev('shake') ? 20 * cl((t - ev('shake')) / 0.6) : 0);
/** where the pack is: standing on the table → lifted and turned over by offB (`flip`) → shaken (`shake`) → dropped flat, empty */
const packAt = (t: number): {p: V3; r: V3} => {
  const up = sm((t - ev('flip') + 0.1) / 0.35), down = sm((t - ev('plate2') + 0.6) / 0.25);
  const hi: V3 = [-0.14, 1.32, -0.3];
  const wig = t > ev('shake') && t < ev('shake') + 0.6 ? 0.025 * Math.sin((t - ev('shake')) * 70) : 0;
  if (down > 0) return {p: lerp3(add(hi, [wig, 0, 0]), [-0.05, TABLE_TOP + 0.03, 0.02], down), r: [-Math.PI / 2 * down, 0, Math.PI * (1 - down)]};
  return {p: lerp3(PI, add(hi, [wig, 0, 0]), up), r: [0, 0, Math.PI * up]};
};
const ringC = (t: number, insHand: V3): V3 => { const raised = add(insHand, [RR * 0.8, 0.08, -0.2]); const d = sm((t - ev('ring') + 0.4) / 0.38);
  return lerp3(raised, RING, d); };
const insPos = (t: number) => { const u = cl((t - ev('ringUp')) / 0.7); return {p: lerp3([INS0.x, 0, INS0.z], [INS1.x, 0, INS1.z], sm(u)), moving: u > 0 && u < 1, odo: u * 0.8}; };
const officer = (C: Cast, id: 'offB' | 'offC', t: number, s: {x: number; z: number; yaw: number}, side: 1 | -1, face: string) => {
  const g = guy(C, id, s.x, s.z, s.yaw, t, {face, look: t > ev('plate2') - 0.8 && t < ev('box1') ? [INS0.x, 1.6, INS0.z] : add(PI, [0, 0.25, 0])});
  const mouth = hw(g.I, [0, 6.5, 15]); const top = add(PI, [0.03 * -side, PK.h + 0.03, 0]);
  const sd = side === 1 ? 'R' : 'L';   // the inner hand (towards the pack)
  let piece: V3 | null = null;
  if (t > ev('taste') - 0.4 && t < ev('lapse2a')) { const up = sm((t - ev('taste') + 0.4) / 0.4), inn = sm((t - ev('chew2') + 0.25) / 0.25);
    const held = lerp3(lerp3(top, add(mouth, [0, -0.02, 0.15]), up), add(mouth, [0, 0, 0.02]), inn); hand(g.I, sd, held, 'fist'); if (t < ev('chew2') + 0.03) piece = held; }
  else if (t >= ev('lapse2a') && t < ev('lapse2b')) { const k = loop(t + (side === 1 ? 0 : 0.17), 0.34); const held = lerp3(top, mouth, k); hand(g.I, sd, held, 'fist'); if (k < 0.9) piece = held; }
  else if (id === 'offB' && t >= ev('flip') - 0.3 && t < ev('plate2') - 0.3) { const pa = packAt(t); hand(g.I, 'L', add(pa.p, [0.03, -0.12, 0.02]), 'fist'); }
  else if (t > ev('box1') + 0.6) { const k = loop(t + (side === 1 ? 0.2 : 0), 0.5); hand(g.I, sd, lerp3(add(C1, [0.1 * -side, CT.h + 0.05, 0]), mouth, k), 'fist'); }
  g.w.updateMatrixWorld(true); return {g, piece};
};
const interroScene = (C: Cast, t: number, o: {ins?: boolean} = {}) => {
  const dropped = t > ev('plate2') - 0.35; const pa = packAt(t);
  const fb = (t > ev('plate2') - 0.6 && t < ev('ring') + 0.4) ? 'wide' : (t > ev('ring') + 0.4 && t < ev('box1')) ? 'half' : (t > ev('chew2') && t < ev('shake')) || t > ev('box1') + 0.6 ? chewF(t) : 'open';
  const b = officer(C, 'offB', t, OFB, -1, fb), c = officer(C, 'offC', t, OFC, 1, fb === 'open' || fb === 'half' || fb === 'wide' ? fb : chewF(t + 0.07));
  let ins: React.ReactNode = null, ring: React.ReactNode = null;
  if (o.ins !== false && t > ev('plate2') - 1.2) {
    const ip = insPos(t); const yaw = ip.moving ? Math.atan2(INS1.x - INS0.x, INS1.z - INS0.z) : Math.atan2(0 - ip.p[0], -0.4 - ip.p[2]);
    const g = guy(C, 'insp', ip.p[0], ip.p[2], yaw, t, {face: t > ev('box1') + 0.6 ? chewF(t) : 'angry', moving: ip.moving, odo: ip.odo, look: t > ev('box1') ? add(C1, [0, 0.3, 0]) : [0, 1.45, -0.6]});
    const sh = bw(g.I, 'Bip01_R_UpperArm');
    const raise = sm((t - ev('ringUp')) / 0.3) * (1 - sm((t - ev('ring') + 0.4) / 0.35));
    const point = t < ev('ringUp') ? sm((t - ev('plate2') + 0.3) / 0.2) : 0;
    let hr: V3 = add(sh, [0.12, -0.4, 0.2]);
    if (point > 0) hr = lerp3(hr, add(sh, [0.35, 0.0, -0.4]), point);
    if (raise > 0) hr = lerp3(add(sh, [0.25, -0.2, 0.0]), add(sh, [0.1, 0.5, 0.0]), raise);
    if (t > ev('ring') - 0.1) hr = add(sh, [0.3, -0.3, -0.05]);
    if (t > ev('grab') - 0.35) { const g2 = sm((t - ev('grab') + 0.35) / 0.3) * (1 - sm((t - ev('grab') - 0.15) / 0.3)); hr = lerp3(hr, add(C1, [-0.12, CT.h + 0.03, 0]), g2); }
    hand(g.I, 'R', hr, point > 0.5 ? 'point' : 'fist'); g.w.updateMatrixWorld(true);
    const hb = bw(g.I, 'Bip01_R_Hand');
    if (t > ev('ringUp')) ring = <WasherCuff at={ringC(t, hb)} r={RR} b={hb} k={sm((t - ev('ring')) / 0.12)} sag={0.2} />;
    ins = <P o={g.w} />;
  }
  const cartons = [C1, C2, add(C2, [0, CT.h, 0])].map((p, i) => { const tt = ev(['box1', 'box2', 'box3'][i]); if (t < tt - 0.3) return null; const f = cl((t - tt + 0.3) / 0.3);
    return <Carton key={i} position={add(p, [0, 1.6 * (1 - f * f), 0])} yaw={i ? 0.3 * i : 0} lid={i === 0 ? sm((t - ev('lid')) / 0.3) : 0} />; });
  return <><Interro t={t} swing={0.12} hideS chairs={false} lampUp={0.35} />
    <WallClock position={[0.75, 1.85, -1.97]} r={0.17} hours={clock2(t)} />
    <mesh position={[0, TABLE_TOP + 0.001, -0.12]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 0.5]} /><meshLambertMaterial color="#2A2C30" /></mesh>
    <Crumbs position={[0, TABLE_TOP + 0.002, -0.1]} n={crumbs(t)} w={0.6} d={0.3} />
    <Pack position={pa.p} rotation={pa.r} fill={fill(t)} torn={1} />
    {!dropped && <Handcuffs k={1} position={add(pa.p, t > ev('flip') - 0.1 ? [-PK.w / 2 + 0.01, -PK.h + 0.01, 0.03] : [PK.w / 2 - 0.01, PK.h - 0.01, 0.03])} rotation={[0, 0, 0.6 + (t > ev('flip') - 0.1 ? Math.PI : 0)]} size={1.8} />}
    {dropped && <Handcuffs k={1} position={add(pa.p, [PK.w / 2 - 0.01, 0.02, -PK.h + 0.01])} rotation={[-Math.PI / 2, 0, 0.6]} size={1.8} />}
    {t > ev('shake') && t < ev('shake') + 0.7 && [0, 1, 2, 3, 4].map((i) => { const u = (t - ev('shake') - i * 0.08); if (u < 0) return null; const y = 1.32 - PK.h - 4.9 * u * u; if (y < TABLE_TOP) return null;
      return <Piece key={i} position={[-0.14 + 0.04 * (i - 2), y, -0.3 + 0.01 * i]} s={1.1} />; })}
    {b.piece && <Piece position={b.piece} s={1.7} />}{c.piece && <Piece position={c.piece} s={1.7} />}
    <P o={b.g.w} /><P o={c.g.w} />{ins}{ring}{cartons}</>;
};
const INT_BG = {color: '#2A2E33'};

// =====================================================================================================
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU, mid-action from frame 0: he sits on his bed, the pack in his left hand, the right tearing the top
  open: (t, lt, C) => ({node: homeScene(C, t), cam: mv({pos: [0.12, 1.42, 1.45], look: [0.0, 1.2, -0.3], fov: 46}, lt, {arrive: 0.05, push: 0.1})}),
  // ECU: the pack front, the top strip tears off — the product, readable
  pack: (t, lt, C) => ({node: homeScene(C, t), cam: mv({pos: add(PH, [0.05, 0.2, 0.85]), look: add(PH, [0, 0.2, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.1})}),
  // one piece up in front of his face
  one: (t, lt, C) => ({node: homeScene(C, t), cam: mv({pos: [0.5, 1.45, 1.25], look: [-0.06, 1.32, -0.25], fov: 44}, lt, {arrive: 0.05, push: 0.12})}),
  // in it goes
  bite: (t, lt, C) => ({node: homeScene(C, t), cam: mv({pos: [-0.8, 1.4, 1.15], look: [-0.05, 1.26, -0.2], fov: 44}, lt, {arrive: 0.04, push: 0.15})}),
  // time-lapse, wide: day turns to night in the window, the clock runs to midnight, his hand never stops
  chew: (t, lt, C) => ({node: homeScene(C, t), cam: mv({pos: [0.9, 1.6, 2.0], look: [-0.5, 1.05, -0.9], fov: 54}, lt, {arrive: 0.03, push: 0.05})}),
  // he tries to get up — and sits back down, the hand back in the pack
  stuck: (t, lt, C) => ({node: homeScene(C, t), cam: mv({pos: [0.6, 1.25, 1.2], look: [-0.15, 1.05, -0.3], fov: 48}, lt, {arrive: 0.05, push: 0.08})}),
  // his face: that's detention
  charge: (t, lt, C) => ({node: homeScene(C, t, {face: 'angry', look: add(PH, [0, 0.12, 0]), point: true}), cam: mv({pos: [0.2, 1.38, 1.2], look: [0.0, 1.18, -0.2], fov: 46}, lt, {arrive: 0.05, push: 0.12})}),
  // low on the pack, his finger in; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: homeScene(C, t, {face: 'shout', point: true}), cam: mv({pos: add(PH, [0.12, 0.02, 0.62]), look: add(PH, [-0.02, 0.24, 0]), fov: 52 - 6 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call, chewing, the pack still in his hand
  call: (t, lt, C) => ({node: homeScene(C, t, {phone: true, look: [0.3, 1.4, 1.5]}), cam: mv({pos: [0.45, 1.5, 1.2], look: [-0.1, 1.33, -0.3], fov: 46}, lt, {arrive: 0.05, push: 0.1})}),
  // the door swings in: two officers
  cops: (t, lt, C) => ({node: homeScene(C, t, {face: 'wide', look: [1.6, 1.5, 1.0]}), cam: mv({pos: [-1.2, 1.55, 1.65], look: [1.2, 1.2, 0.6], fov: 56}, lt, {arrive: 0.04, push: 0.06})}),
  // ECU: the cuffs snap on the pack
  cuffPack: (t, lt, C) => ({node: homeScene(C, t, {face: 'wide'}), cam: mv({pos: add(PH, [0.15, 0.3, 0.8]), look: add(PH, [0.04, 0.22, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.2, shake: near(t, [ev('cuff')], 0.12) ? 0.012 : 0})}),
  // frontal, the institution: the cuffed pack under the lamp, an officer either side, one piece each
  interro: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0, 1.02, 1.9], look: [0, 1.28, -0.4], fov: 52}, lt, {arrive: 0.06, push: 0.08}), bg: INT_BG}),
  // both chew; their eyes go wide
  each: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.05, 1.4, 1.3], look: [0, 1.5, -0.66], fov: 46}, lt, {arrive: 0.05, push: 0.12}), bg: INT_BG}),
  // five hours: the wall clock runs, hands never stop, the pack goes flat, crumbs pile up
  lapse: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [-1.0, 2.0, 1.6], look: [0.2, 1.2, -0.8], fov: 50}, lt, {arrive: 0.03, push: 0.04}), bg: INT_BG}),
  // offB lifts the pack and turns it over
  empty: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.3, 1.35, 0.9], look: [-0.1, 1.2, -0.4], fov: 48}, lt, {arrive: 0.05, push: 0.08}), bg: INT_BG}),
  // ECU: shaken — a few crumbs, that's all
  shake: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.05, 1.2, 0.35], look: [-0.12, 1.05, -0.3], fov: 44}, lt, {arrive: 0.04, push: 0.1}), bg: INT_BG}),
  // the inspector in the doorway, pointing
  insp: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [-0.6, 1.55, -0.1], look: [-1.45, 1.55, 0.95], fov: 46}, lt, {arrive: 0.05, push: 0.12}), bg: INT_BG}),
  // low on the two officers, mouths full, the empty pack; the plate drops
  accuse2: (t, lt, C) => { const z = sm((t - ev('plate2')) / 0.17);
    return {node: interroScene(C, t), cam: mv({pos: [0.0, 1.25, 1.45], look: [0, 1.5, -0.6], fov: 62 - 12 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate2')], 0.1) ? 0.01 : 0}), bg: INT_BG}; },
  // he raises the giant cuff ring
  inspRing: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.5, 1.45, 2.7], look: [-1.15, 1.55, 0.75], fov: 50}, lt, {arrive: 0.04, push: 0.08}), bg: INT_BG}),
  // the ring drops over both of them and snaps shut
  ring: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.8, 1.1, 2.4], look: [-0.35, 1.35, -0.4], fov: 56}, lt, {arrive: 0.04, push: 0.05, shake: near(t, [ev('ring')], 0.12) ? 0.012 : 0}), bg: INT_BG}),
  // "ตอนนี้": the two of them inside the ring
  now: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.1, 1.35, 1.6], look: [0, 1.5, -0.66], fov: 54}, lt, {arrive: 0.04, push: 0.1}), bg: INT_BG}),
  // cartons land: on the table, on the floor, one on top
  order: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [1.1, 1.55, 2.7], look: [0.15, 1.0, -0.2], fov: 56}, lt, {arrive: 0.03, push: 0.04, shake: near(t, [ev('box1'), ev('box2'), ev('box3')], 0.1) ? 0.01 : 0}), bg: INT_BG}),
  // top-down: the carton opens, packs face up, a hand takes one
  case: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: add(C1, [0, 1.1, 0.85]), look: add(C1, [0, CT.h, 0.1]), fov: 46}, lt, {arrive: 0.03, push: 0.1}), bg: INT_BG}),
  // the whole room chewing, the ring still on, the cartons stacked
  final: (t, lt, C) => ({node: interroScene(C, t), cam: mv({pos: [0.7, 1.15, 2.6], look: [-0.35, 1.35, -0.2], fov: 58}, lt, {arrive: 0, push: 0.05}), bg: INT_BG}),
};
void lerp;
