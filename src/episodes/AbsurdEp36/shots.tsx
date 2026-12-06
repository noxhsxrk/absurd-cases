import React from 'react';
import * as THREE from 'three';
import {resetTurn} from '../../pov/acting/ik';
import {ev, SHOTS, shotAt, lerp3, cl, lerp, pop} from './data';
import {Handcuffs} from '../AbsurdEp1/props';
import {Kitchen} from '../AbsurdEp4/props';
import {Phone} from '../AbsurdEp16/props';
import {DiningTable, Chair, TBL} from '../AbsurdEp33/props';
import {Mat} from '../AbsurdEp34/props';
import {ps, body, bw, hideProps, P, CamRig, mv, near, sm, V3, Cast, ShotOut, hand, hw} from '../lifekit/stage';
import {SWAT, MOB} from './cast';
import {Card, CARD, STK, Sticker, Sheet, sheetSlot, Baht, Pen, Ceiling, CEIL, Line, PressRoom, PT, boardSlot, Pantry, SINK, Apron, WetPlate, Flakes} from './props';

export {CamRig};
/** EP36 คดีการ์ดขูด (selling episode: ชุดการ์ดขูดคริสต์มาส DIY 20 ใบ + สติกเกอร์ขูด 20 แผ่น). He makes scratch cards for a gift swap: writes a
 *  prize in the white box, sticks the grey scratch sticker over it — and the prize is hidden: concealing assets (ปกปิดทรัพย์สิน). He calls
 *  the police; a SWAT team rappels through his kitchen ceiling and cuffs all twenty cards. At the press conference he re-enacts the crime
 *  (the product's own four steps: write, peel, stick, scratch with a coin); the officer who scratches gets "หยุดงานหนึ่งวัน", the inspector
 *  scratches the next one and gets "ล้างจานหนึ่งเดือน", the whole station fights over the rest, and one card is left, still grey:
 *  "อยากขูดเอง, กดตะกร้า". The card only does what it does: the sticker hides the writing until someone scratches it.
 *  SELLING: the picture side (photo) reads in `deck` (0.7 s), `hidden`, `press`/`plan` (the evidence board), `insp`, `last`; the box side
 *  with the grey strip in `open`, `stick`, `accuse`, `twenty`, the re-enactment, `self`, `basket`. All clear of the caption band.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  kitchen EP4 Kitchen (x ±2.2, back wall z −2) + EP33 dining table at the origin (x ±0.45, z ±0.75, top 0.75) + a ceiling at 2.8 (new).
 *          He sits at MAN (0, −1.0) facing +z. The card he is finishing is in his hands at HELD (box side to the lens, tilted back).
 *          On the table: 18 finished cards in six rows of three DECK (z −0.14…0.385; rows 2 and 5 box side up, the others picture
 *          side up), two sticker sheets at z −0.45 (x ∓0.28: one empty, one with a single sticker left), the blank 20th card and the pen
 *          at z −0.3. SWAT: four hatches over S (±1.0…1.1, ∓0.45…0.5); they slide down ropes and stand facing the table.
 *          From the cut to `cuff` the 20 cards lie in a 4 × 5 grid GRID on a dark mat, box side up; card 19 (the blank) has no sticker.
 *  press   PressRoom: clothed table x ±1.3, z ±0.4, top 0.78; evidence board on its front edge with 20 slots (2 × 10), cards picture side
 *          out, each cuffed. Backdrop on the wall z −1.75. He sits at SEAT (0, −0.65); the work spot WS (0, top, −0.2); the sheet at
 *          SH (0.27, top, −0.2). insp stands at (−0.62, −0.9), offB at (0.62, −0.9) → from `plan` at OB (0.44, −0.6) leaning in; cmd1/cmd2
 *          at the ends (∓1.2, −0.95).
 *  pantry  Pantry: the sink counter faces the lens; insp behind it at (−0.05, −0.95) in an apron; his card leans on the soap bottle.
 *
 *  THE 20 CARDS (ledger; the number the voice says must be countable)
 *   0–17  finished before frame 0 (sticker on)            18  the one in his hands in `open` (text "ล้างจานหนึ่งเดือน", covered at `press`)
 *   19    blank until the re-enactment: he writes "หยุดงานหนึ่งวัน", sticks the last sticker, offB scratches it (scratched: 1)
 *   18    is the one the inspector takes from the board and scratches (scratched: 2)   ·   the station takes 17 more (`rush`/`fight`: 19)
 *   LAST  card 14 stays on the board, never scratched (`last`, `self`, `basket`): 20.
 *  Stickers: 20 on two sheets; 18 used before frame 0, one in his hand in `open`, one left on the sheet for the re-enactment.
 *
 *  TRAPS OF THIS EPISODE
 *  1. State from t only: every card's place comes from cardAt(t, i) (deck → grid → board → hands); the sheets from sheetLeft(t).
 *  2. The reveal is the joke: the writing must not be readable before "หยุดงานหนึ่งวัน". `write` is shot at a grazing angle behind his
 *     hand, `paste` straight down with the sticker already hovering over the box, `scratch` clears only the first third.
 *  3. On a table a card lies with its top AWAY from the lens (rotation [−π/2, 0, yaw]) so the writing reads upright for the viewer.
 *  4. "ยี่สิบใบ": the 4 × 5 grid in the top-down `twenty`, every card cuffed; the backdrop also says 20 + 20 (the listing's own numbers).
 *  5. The arm that acts is on the lens side: he points with his LEFT (+x) in `charge`; cmd2 (at +x, facing −x) cuffs with his LEFT (+z).
 *  6. The last frame: the last card, box side to the lens, grey strip whole, a coin beside it — upper middle of the frame, never under
 *     the caption band or in the right-hand strip where the app's buttons sit. No on-screen prompt (Nox: the call is in the voice only).
 *  7. Borrowed: EP4 Kitchen (night base; day rig added here), EP33 table/chair, EP16 Phone (no crack), EP1 Handcuffs (small), EP34 Mat. */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HP = Math.PI / 2;
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const qDir = (d: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d).normalize());
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const FLAT: V3 = [-HP, 0, 0];
const TXT_A = 'หยุดงานหนึ่งวัน', TXT_B = 'ล้างจานหนึ่งเดือน';
const PRIZE = ['เลี้ยงข้าวเที่ยง', 'นวดไหล่สิบนาที', 'ถูบ้านหนึ่งวัน', 'ซักผ้าหนึ่งตะกร้า', 'ล้างรถหนึ่งคัน', 'ทิ้งขยะหนึ่งเดือน', 'ชงกาแฟให้', 'เลือกหนังคืนนี้', 'กอดหนึ่งที'];

// ---- people: every drawn person comes through here
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'walk') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };
const walk = (path: [number, number][], t: number, t0: number, v: number) => {
  const segs = path.slice(1).map((q, i) => { const p = path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - t0) * v); const moving = d > 0 && d < tot; d = Math.min(d, tot);
  let acc = 0; for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1;
    return {x: lerp(s.p[0], s.q[0], k), z: lerp(s.p[1], s.q[1], k), yaw: Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]), moving, odo: d}; } acc += s.l; }
  return {x: path[0][0], z: path[0][1], yaw: 0, moving: false, odo: 0};
};

// =====================================================================================================
// KITCHEN
// =====================================================================================================
const TOP = TBL.h;
const MAN = {x: 0, z: -1.0};
const HELD: V3 = [0, 1.15, -0.56], TILT = -0.62;   // the card in his hands: box side up-and-forward to the lens
const UP: V3 = [0.08, 1.36, -0.68];                // raised to his eyes in `hidden` (picture side to the lens)
const SL: V3 = [0, TOP + 0.003, -0.45];           // slammed on the table
const DECK = (i: number): {p: V3; r: V3; flip: number} => { const row = Math.floor(i / 3), c = i % 3;
  return {p: [(c - 1) * 0.165, TOP + 0.002 + 0.0002 * i, -0.14 + row * 0.105], r: [-HP, 0, (hash(i * 3.3) - 0.5) * 0.14], flip: row % 3 === 1 ? Math.PI : 0}; };
const GRID = (i: number): V3 => [(i % 4 - 1.5) * 0.2, TOP + 0.004, -0.2 + Math.floor(i / 4) * 0.115];
const SHEET_A: V3 = [-0.29, TOP, -0.42], SHEET_B: V3 = [0.29, TOP, -0.42], BLANK: V3 = [-0.3, TOP + 0.002, -0.22], PEN_K: V3 = [0.3, TOP + 0.007, -0.24];
const S_AT: [number, number][] = [[-0.8, -0.45], [0.78, -0.3], [-0.85, 0.5], [0.85, 0.55]];   // inside what a 9:16 lens holds from the front of the room
const HOLES: V3[] = S_AT.map(([x, z]) => [x, CEIL, z] as V3);
const gridOn = (t: number) => t >= T('cuff').t0 - 1e-4;
const E1 = 0; void E1;
/** the card he is working on (card 18) in the kitchen, before the grid */
const workAt = (t: number): {p: V3; r: V3; flip: number; sticker: boolean} => {
  const stuck = t > ev('press') - 0.05;
  if (t < T('hidden').t0) return {p: HELD, r: [TILT, 0, 0], flip: Math.PI, sticker: stuck};
  const k = sm((t - ev('slam') + 0.22) / 0.22);
  if (k <= 0) return {p: add(UP, [0, 0.012 * Math.sin(t * 5), 0]), r: [0.12, 0.25 + 0.2 * Math.sin((t - T('hidden').t0) * 4), 0], flip: 0, sticker: true};
  return {p: lerp3(UP, SL, k), r: lerp3([0.12, 0.25, 0], [-HP, 0, 0.1], k), flip: Math.PI * k, sticker: true}; };
/** the sticker he is laying in `open`…`stick`: hinged on the card's left end (his right hand), its free end comes down at `press` */
const hinge = (t: number) => t < T('deck').t0 ? 0.2 : 0.55 * (1 - sm((t - ev('press') + 0.4) / 0.35));   // nearly shut in `open`: the lens is square-on and must not read the prize
const cuffK = (t: number, i: number) => i === 7 ? pop((t - ev('cuff1')) / 0.2) : pop((t - ev('cuffRow') - (i > 7 ? i - 1 : i) * 0.028) / 0.16);
const kitchenSet = (t: number) => <>
  <Kitchen t={t} door={0} light={0} hideS />
  <Ceiling holes={HOLES} t={t} t0={ev('hatch')} />
  <DiningTable position={[0, 0, 0]} /><Chair position={[MAN.x, 0, MAN.z - 0.02]} />
  <pointLight position={[0.2, 2.1, 0.7]} color="#FFE9C8" intensity={1.7} distance={7} decay={1.3} />   {/* 0.7 m under the ceiling: closer burns a white disc into it in `rappel` */}
  <hemisphereLight args={['#FFF2DE', '#5A4A3A', 1.0]} />
  <directionalLight position={[2, 3.5, 3]} color="#FFF1DA" intensity={0.9} />
</>;
const man = (C: Cast, t: number) => {
  const raid = t > ev('hatch') - 0.05;
  const face = raid ? 'wide' : t > ev('phoneUp') + 0.4 ? 'closed' : t > ev('plate') - 0.1 && t < ev('phoneUp') ? 'shout' : t > ev('slam') - 0.25 ? 'angry' : t >= T('hidden').t0 ? 'half' : 'open';
  const w = workAt(t);
  const look: V3 = raid ? [0.6, 2.6, 0.2] : t > ev('phoneUp') - 0.2 ? [-0.6, 1.3, 0.3] : t >= T('hidden').t0 ? add(w.p, [0, 0.02, 0]) : add(HELD, [0, 0.03, 0.05]);
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face, look});
  let extra: React.ReactNode = null;
  const restL = () => hand(m.I, 'L', [0.2, TOP + 0.04, -0.72], 'flat'), restR = () => hand(m.I, 'R', [-0.2, TOP + 0.04, -0.72], 'flat');
  if (raid) { const u = sm((t - ev('hatch')) / 0.2); hand(m.I, 'L', lerp3([0.2, TOP + 0.04, -0.72], [0.36, 1.55, -0.88], u), 'open'); hand(m.I, 'R', lerp3([-0.2, TOP + 0.04, -0.72], [-0.36, 1.55, -0.88], u), 'open'); }
  else if (t < T('hidden').t0) {
    // left hand holds the card's right end; right index finger works the sticker down from the hinge end to the free end
    const s = sm((t - ev('press') + 0.4) / 0.6); const c = Math.cos(TILT), sn = Math.sin(TILT);
    const on = (x: number, y: number, z: number): V3 => add(HELD, [x, y * c - z * sn, y * sn + z * c]);   // card-local → world
    hand(m.I, 'L', on(CARD.w / 2 + 0.04, -0.03, -0.03), 'fist');
    if (t < T('stick').t0) hand(m.I, 'R', on(-CARD.w / 2 - 0.04, -0.03, -0.03), 'fist');   // `open`: held by both ends, the whole face of the card to the lens
    else hand(m.I, 'R', on(lerp(-STK.w / 2 + 0.01, STK.w / 2 - 0.012, s), STK.y - 0.03, 0.045), 'point');
  } else if (t < ev('slam') - 0.22) { hand(m.I, 'L', add(w.p, [0.1, -0.02, -0.03]), 'fist'); hand(m.I, 'R', add(w.p, [-0.1, -0.03, -0.03]), 'fist'); }
  else if (t < ev('phoneUp') - 0.2) { const pk = sm((t - ev('point') + 0.2) / 0.18);
    restR(); hand(m.I, 'L', lerp3(add(w.p, [0.09, 0.03, -0.03]), add(SL, [0.11, 0.14, -0.1]), pk), pk > 0.5 ? 'point' : 'flat'); }
  else { restL(); m.w.updateMatrixWorld(true);
    const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([-0.2, TOP + 0.05, -0.62], add(bw(m.I, 'Bip01_Head'), [-0.12, 0.1, 0.03]), k); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup');
    extra = <Phone position={ph} rotation={[0, -1.4, 0.15]} />; }
  m.w.updateMatrixWorld(true);
  return <><P o={m.w} />{extra}</>;
};
const swat = (C: Cast, t: number) => { if (t < T('rappel').t0 - 1e-4) return null;
  return <>{SWAT.map((id, i) => { const [x, z] = S_AT[i]; const yaw = Math.atan2(-x, -z * 0.3);
    const t0 = ev('slide') + i * 0.06, t1 = ev('land') + i * 0.04; const k = cl((t - t0) / (t1 - t0)); const y = (CEIL + 0.5) * (1 - k * k * (3 - 2 * k) * 0.3 - k * 0.7);
    const landed = t >= t1; const sq = landed ? 0.1 * Math.exp(-(t - t1) * 7) : 0;
    const rp: V3 = [x - Math.sin(yaw) * -0.2, 0, z - Math.cos(yaw) * -0.2];   // the rope hangs 0.2 m in front of him
    const bow = id === 'cmd2' && landed ? 0.22 * sm((t - ev('cuff1') + 0.3) / 0.22) * (1 - sm((t - ev('cuff1') - 0.35) / 0.3)) : 0;   // he bends over the table: his arm is too short to reach the card upright
    const g = guy(C, id, x, z, yaw, t, {y: Math.max(0, y) - sq, look: [0, TOP, 0], rx: landed ? 0.12 + bow : -0.08});
    if (!landed) { hand(g.I, 'L', [rp[0], Math.max(0, y) + 1.78, rp[2]], 'fist'); hand(g.I, 'R', [rp[0], Math.max(0, y) + 1.55, rp[2]], 'fist'); }
    else if (id === 'cmd2' && gridOn(t)) { const c = GRID(7); const dn = sm((t - ev('cuff1') + 0.3) / 0.22) * (1 - sm((t - ev('cuff1') - 0.35) / 0.3));
      hand(g.I, 'L', lerp3([0.62, 1.12, -0.02], add(c, [0.125, 0.035, 0.0]), dn), 'fist'); hand(g.I, 'R', [0.7, 1.05, -0.5], 'flat'); }
    else { const a = sm((t - ev('aim') + 0.2) / 0.2); const tg: V3 = [x * 0.52, 1.18, z * 0.52];
      hand(g.I, 'L', lerp3([x * 0.9, 1.0, z * 0.9 + 0.1], add(tg, [Math.cos(yaw) * 0.12, 0, -Math.sin(yaw) * 0.12]), a), 'point'); hand(g.I, 'R', lerp3([x * 0.9, 1.0, z * 0.9 - 0.1], add(tg, [-Math.cos(yaw) * 0.12, 0, Math.sin(yaw) * 0.12]), a), 'point'); }
    g.w.updateMatrixWorld(true);
    return <React.Fragment key={id}><P o={g.w} />{t > ev('hatch') + 0.1 && <Line a={[rp[0], CEIL + 0.3, rp[2]]} b={[rp[0], landed ? 0.02 : Math.max(0.02, y - 0.3), rp[2]]} />}</React.Fragment>; })}</>;
};
const kitchen = (C: Cast, t: number) => { const grid = gridOn(t); const w = workAt(t); const h = hinge(t);
  const used = t < ev('press') + 0.2;
  return <>{kitchenSet(t)}{man(C, t)}{swat(C, t)}
    <Sheet position={SHEET_A} yaw={0.18} left={Array(10).fill(false)} /><Sheet position={SHEET_B} yaw={-0.14} left={Array.from({length: 10}, (_, i) => i === 9)} />
    {!grid && <><Card position={BLANK} rotation={[-HP, 0, -0.08]} flip={Math.PI} /><Pen position={PEN_K} rotation={[0, 0.5, 0]} />
      {Array.from({length: 18}, (_, i) => { const d = DECK(i); return <Card key={i} position={d.p} rotation={d.r} flip={d.flip} sticker />; })}
      <Card position={w.p} rotation={w.r} flip={w.flip} text={TXT_B} sticker={w.sticker} />
      {used && !w.sticker && <group position={HELD} rotation={[TILT, 0, 0]}><group position={[-STK.w / 2, STK.y, CARD.t / 2 + 0.0012]} rotation={[0, -h, 0]}><Sticker position={[STK.w / 2, 0, 0]} /></group></group>}</>}
    {grid && <><Mat position={[0, TOP + 0.001, 0.03]} w={0.86} d={0.64} />
      {Array.from({length: 20}, (_, i) => { const p = GRID(i); const k = cuffK(t, i);
        return <React.Fragment key={i}><Card position={p} rotation={[-HP, 0, (hash(i * 1.9) - 0.5) * 0.06]} flip={Math.PI} sticker={i !== 19} text={i === 18 ? TXT_B : undefined} />
          <Handcuffs k={k} position={add(p, [0.042, 0.006, 0.026])} rotation={[-HP, 0, 0.25]} size={0.62} /></React.Fragment>; })}
      <Pen position={[0.36, TOP + 0.007, -0.36]} rotation={[0, 0.5, 0]} /></>}
  </>;
};

// =====================================================================================================
// PRESS ROOM
// =====================================================================================================
const PTOP = PT.h;
const SEAT = {x: 0, z: -0.65};
const WS: V3 = [0, PTOP + 0.004, -0.2], SH: V3 = [0.27, PTOP + 0.002, -0.2];
const OB = {x: 0.44, z: -0.6};
const LAST = 14, INSP_CARD = 18;
const slotOf = (i: number) => i === 18 ? 2 : i === 2 ? 18 : i;   // the card he finished on camera hangs in front of the inspector
/** the re-enactment card (19): writing, sticker, scratch */
const reK = (t: number) => ({ink: cl((t - ev('write')) / 0.75), stuck: t > ev('paste'), scratch: t < ev('coin') ? 0 : t < T('peek').t0 ? 0.3 * cl((t - ev('coin')) / (T('peek').t0 - ev('coin'))) : 0.3 + 0.7 * sm((t - T('peek').t0) / (ev('reveal') - 0.15 - T('peek').t0))});
/** where the loose sticker is between the sheet and the card (peel → carried → hovering over the box → pressed at `paste`) */
const stickerAt = (t: number): {p: V3; r: V3} | null => {
  if (t < ev('peel') - 0.25 || t > ev('paste')) return null;
  const slot = add(SH, sheetSlot(9)); const lift = sm((t - ev('peel') + 0.25) / 0.4); const go = sm((t - T('paste').t0 + 0.25) / 0.25); const dn = sm((t - ev('paste') + 0.2) / 0.2);
  const up = add(slot, [0, 0.07, 0.01]); const over = add(WS, [0, 0.022, -STK.y]);
  const p = lerp3(lerp3(slot, up, lift), lerp3(over, add(WS, [0, 0.002, -STK.y]), dn), go);
  return {p, r: [-HP + 0.5 * lift * (1 - go), 0, 0.25 * lift * (1 - go)]}; };
const taken = (t: number, i: number) => { if (i === 19 || i === LAST) return 0; if (i === INSP_CARD) return t >= T('insp').t0 - 1e-4 ? 1 : 0;
  return sm((t - ev('grab') + 0.35 - hash(i * 5.1) * 0.5) / 0.3); };
/** where a scattered, scratched card ends up on the table / floor after the fight */
const scat = (i: number): {p: V3; r: V3} => { const onT = i % 3 !== 0; const x = (hash(i * 7.7) - 0.5) * 2.2, z = onT ? -0.28 + hash(i * 2.9) * 0.3 : 0.75 + hash(i * 4.1) * 0.5;
  return {p: [x, onT ? PTOP + 0.004 + 0.0004 * i : 0.004 + 0.0004 * i, z], r: [-HP, 0, (hash(i * 9.3) - 0.5) * 2.4]}; };
const board = (t: number) => <>{Array.from({length: 20}, (_, i) => { if (i === 19) return null; const s = boardSlot(slotOf(i)); const k = taken(t, i);
  if (i === INSP_CARD && k > 0) return null;
  if (k >= 1) { const d = scat(i); return t >= T('last').t0 - 1e-4 ? <Card key={i} position={d.p} rotation={d.r} flip={Math.PI} sticker scratch={1} text={PRIZE[i % PRIZE.length]} /> : null; }
  if (i === LAST && t > ev('lift') - 0.3) return null;
  const fly: V3 = add(s.p, [(hash(i) - 0.5) * 0.5 * k, 0.5 * k + 0.4 * Math.sin(k * Math.PI), 0.5 * k]);
  return <React.Fragment key={i}><Card position={k > 0 ? fly : s.p} rotation={k > 0 ? [s.r[0] - 3 * k, 2 * k, k] : s.r} sticker />
    {k <= 0 && <Handcuffs k={1} position={add(s.p, [0.05, -0.03, 0.014])} rotation={[s.r[0], 0, 0.25]} size={0.5} />}</React.Fragment>; })}</>;
const MOB_AT: {id: string; from: [number, number]; to: [number, number]}[] = [
  {id: 'cmd3', from: [-3.4, 1.4], to: [-0.95, 0.95]}, {id: 'cmd4', from: [3.4, 1.5], to: [0.95, 1.0]}, {id: 'offC', from: [-3.3, 0.4], to: [-1.65, 0.3]},
  {id: 'mob1', from: [3.3, 0.5], to: [1.65, 0.3]}, {id: 'mob2', from: [-2.8, 2.6], to: [-0.4, 1.05]}, {id: 'mob3', from: [2.8, 2.7], to: [0.4, 1.1]}, {id: 'mob4', from: [3.5, -1.0], to: [1.55, -0.75]}];
const pressScene = (C: Cast, t: number) => {
  const re = reK(t); const sh = shotAt(t).name; const after = t >= T('last').t0 - 1e-4; const out: React.ReactNode[] = [];
  const st = stickerAt(t);
  // ---- the man
  { const lift = sm((t - ev('lift') + 0.25) / 0.3); const hold: V3 = lerp3(boardSlot(slotOf(LAST)).p, [0.02, 1.2, 0.12], lift);
    const face = after ? (t > ev('lift') ? 'open' : 'half') : t > ev('rush') ? 'wide' : t > ev('lean') ? 'half' : 'closed';
    const m = guy(C, 'nai', SEAT.x, SEAT.z, 0, t, {sit: true, face, look: after ? (t > ev('lift') + 0.2 ? [0, 1.4, 3] : boardSlot(slotOf(LAST)).p) : t > ev('rush') ? [0.4, 1.3, 1.2] : WS, rx: after && lift > 0 ? 0.16 * lift : 0.06});
    const rest = (sd: 'L' | 'R') => hand(m.I, sd, [sd === 'L' ? 0.24 : -0.24, PTOP + 0.04, -0.36], 'flat');
    let extra: React.ReactNode = null;
    if (sh === 'plan' || sh === 'write') { const a = sm((t - ev('order')) / 0.3); const wr = cl((t - ev('write')) / 0.75);
      const tip: V3 = add(WS, [lerp(STK.w * 0.42, -STK.w * 0.42, wr), 0.004, -STK.y + 0.008 * Math.sin(t * 38) * (wr > 0 && wr < 1 ? 1 : 0)]);   // he writes right to left on screen: the card is upside-down for him
      const grip = lerp3([-0.2, PTOP + 0.06, -0.34], add(tip, [-0.045, 0.09, -0.07]), a);
      rest('L'); hand(m.I, 'R', add(grip, [0, 0.01, -0.01]), 'fist'); extra = <Pen position={grip} quaternion={qDir(sub(a > 0.6 ? tip : add(grip, [0.05, -0.03, 0.1]), grip))} />; }
    else if (st) { rest('R'); hand(m.I, 'L', add(st.p, [0.12, 0.03, 0.01]), 'fist'); }   // he holds it by its right end (the fist is 0.11 wide): the grey stays in view
    else if (sh === 'paste') { const off = sm((t - ev('paste') - 0.1) / 0.3); rest('R'); hand(m.I, 'L', add(WS, [0.12 + 0.08 * off, 0.03 + 0.04 * off, 0.01]), 'fist'); }
    else if (after) { const c0 = sm((t - ev('lift') + 0.1) / 0.3);
      hand(m.I, 'L', add(hold, [0.16, -0.04, -0.045]), 'fist'); hand(m.I, 'R', lerp3([-0.24, PTOP + 0.04, -0.36], add(hold, [-0.19, -0.03, 0.0]), c0), 'fist');   // clear of the grey strip
      extra = <>{lift > 0 && <Card position={hold} rotation={[lerp(boardSlot(0).r[0], -0.08, lift), 0, 0.05 * Math.sin(t * 2.2)]} flip={Math.PI * sm((t - ev('lift') - 0.05) / 0.3)} sticker />}
        <Baht position={lerp3(add(WS, [-0.2, 0.004, 0.02]), add(hold, [-0.13, 0.0, 0.03]), c0)} rotation={lerp3([-HP, 0, 0], [0, 0.5, 0.2], c0)} /></>; }
    else { rest('L'); rest('R'); }
    m.w.updateMatrixWorld(true); out.push(<React.Fragment key="nai"><P o={m.w} /><Chair position={[SEAT.x, 0, SEAT.z - 0.02]} />{extra}</React.Fragment>); }
  // ---- offB: stands by, steps in at `plan`, scratches from `coin`, leaves at `leave` (a day off)
  if (!after) { const gone = walk([[OB.x, OB.z], [1.2, -1.2], [3.6, -1.2]], t, ev('leave'), 2.6); const lv = t > ev('leave');
    const inn = t >= T('plan').t0 - 1e-4;
    const g = guy(C, 'offB', lv ? gone.x : inn ? OB.x : 0.62, lv ? gone.z : inn ? OB.z : -0.9, lv ? gone.yaw : inn ? -0.55 : 0, t,
      {look: lv ? [4, 1.5, -1.2] : inn ? WS : [0, 1.5, 3], rx: lv || !inn ? 0 : 0.3, face: t > ev('reveal') ? 'wide' : 'closed', ...(lv && gone.moving ? {moving: true, odo: gone.odo, loco: 'run'} : {})});
    let extra: React.ReactNode = null;
    if (inn && !lv) { if (t < T('scratch').t0 - 1e-4) {   /* the coin comes in on the cut, not 6 frames before it */ const pk = sm((t - ev('order') + 0.25) / 0.2); hand(g.I, 'R', lerp3([0.3, 1.05, -0.5], add(WS, [0.09, 0.12, -0.06]), pk), 'point'); }
      else { const pr = re.scratch; const zz = 0.011 * Math.sin((t - ev('coin')) * 30) * (t > ev('coin') && pr < 1 ? 1 : 0);
        const tip: V3 = add(WS, [lerp(-STK.w / 2, STK.w / 2, pr), 0.006, -STK.y + zz]); const up = sm((t - ev('reveal') + 0.12) / 0.2);
        const c: V3 = add(tip, [0.012 + 0.12 * up, 0.014 + 0.1 * up, 0.004 - 0.1 * up]); hand(g.I, 'R', add(c, [0.035, 0.03, -0.02]), 'fist');
        extra = <><Baht position={c} rotation={[-0.5, 0.3, 0.2]} />{t > ev('coin') && pr < 1 && <Flakes position={tip} k={t - ev('coin')} />}</>; }
      g.w.updateMatrixWorld(true); }
    if (!lv || gone.moving) out.push(<React.Fragment key="offB"><P o={g.w} />{extra}</React.Fragment>); }
  // ---- the inspector: watches, then takes the card in front of him and scratches it (picture side to the lens)
  if (!after && t < T('rush').t0) { const mine = t >= T('insp').t0 - 1e-4; const rd = t > ev('inspRead');
    const hold: V3 = [-0.6, 1.35, -0.5];   // under his chin: lower and the caption band covers the card
    const g = guy(C, 'insp', -0.62, -0.9, 0, t, {look: mine ? add(hold, [0, 0.02, 0]) : t > ev('lean') ? WS : [0, 1.5, 3], rx: mine ? 0.1 : t > ev('lean') ? 0.22 : 0, face: rd ? 'wide' : mine ? 'talk' : 'closed'});
    let extra: React.ReactNode = null;
    if (mine) { const pr = cl((t - ev('inspCoin')) / (ev('inspRead') - ev('inspCoin'))); const zz = 0.012 * Math.sin((t - ev('inspCoin')) * 30) * (pr > 0 && pr < 1 ? 1 : 0);
      const c: V3 = add(hold, [lerp(0.05, -0.05, pr), zz, -0.02]);
      hand(g.I, 'L', add(hold, [0.1, -0.02, -0.02]), 'fist'); hand(g.I, 'R', add(c, [-0.02, -0.03, -0.03]), 'fist');
      extra = <><Card position={hold} rotation={[0.1, 0.12, -0.04]} sticker scratch={pr} text={TXT_B} /><Baht position={c} rotation={[0, 0.2, 0]} />{pr > 0 && pr < 1 && <Flakes position={add(c, [0, 0, -0.01])} k={t - ev('inspCoin')} seed={4} />}</>; }
    g.w.updateMatrixWorld(true); out.push(<React.Fragment key="insp"><P o={g.w} />{extra}</React.Fragment>); }
  // ---- two commandos at the ends of the table; in the fight they grab too
  if (!after) [['cmd1', -1.2], ['cmd2', 1.2]].forEach(([id, x]) => { const gr = sm((t - ev('grab') + 0.3) / 0.25);
    const g = guy(C, id as string, x as number, -0.95 + 0.3 * gr, 0, t, {look: gr > 0 ? [(x as number) * 0.6, PTOP + 0.2, 0.2] : t > ev('lean') ? WS : [0, 1.5, 3], rx: 0.35 * gr});
    if (gr > 0) { hand(g.I, 'L', [(x as number) * 0.75 + 0.12, PTOP + 0.22 + 0.06 * Math.sin(t * 22), 0.02], 'claw'); hand(g.I, 'R', [(x as number) * 0.75 - 0.12, PTOP + 0.2 + 0.06 * Math.cos(t * 19), 0.0], 'claw'); g.w.updateMatrixWorld(true); }
    out.push(<P key={id as string} o={g.w} />); });
  // ---- the whole station
  if (!after && t >= T('rush').t0 - 1e-4) MOB_AT.forEach((mb, i) => { const a = walk([mb.from, mb.to], t, ev('rush') - 0.35 + i * 0.03, 4.6); const here = !a.moving && t > ev('rush');
    const yaw = here ? Math.atan2(-mb.to[0] * 0.6, 0.1 - mb.to[1]) : a.yaw;
    const g = guy(C, mb.id, a.x, a.z, yaw, t, {look: [mb.to[0] * 0.4, PTOP + 0.2, 0.2], rx: here ? 0.38 : 0.1, face: 'shout', ...(a.moving ? {moving: true, odo: a.odo, loco: 'run'} : {})});
    const tg: V3 = [mb.to[0] * 0.55, PTOP + 0.24, mb.to[1] > 0.6 ? 0.42 : 0.1];
    if (here) { hand(g.I, 'L', add(tg, [0.1, 0.06 * Math.sin(t * 21 + i), 0]), 'claw'); hand(g.I, 'R', add(tg, [-0.1, 0.06 * Math.cos(t * 18 + i), 0]), 'claw'); }
    else { hand(g.I, 'L', add([a.x, 1.25, a.z], [Math.sin(a.yaw) * 0.35 + 0.12, 0, Math.cos(a.yaw) * 0.35]), 'open'); hand(g.I, 'R', add([a.x, 1.25, a.z], [Math.sin(a.yaw) * 0.35 - 0.12, 0, Math.cos(a.yaw) * 0.35]), 'open'); }
    g.w.updateMatrixWorld(true); out.push(<P key={mb.id} o={g.w} />); });
  void MOB;
  return <><PressRoom t={t} />{board(t)}{out}
    {/* the work spot: the blank card (19), the last sticker, the sheet */}
    {!after && <Card position={WS} rotation={FLAT} flip={Math.PI} text={TXT_A} ink={re.ink} sticker={re.stuck} scratch={re.scratch} />}
    {!after && <Sheet position={SH} yaw={0} left={Array.from({length: 10}, (_, i) => i === 9 && t < ev('peel') - 0.25)} />}
    {st && <Sticker position={st.p} rotation={st.r} />}
    {t > ev('reveal') - 0.3 && !after && Array.from({length: 12}, (_, i) => <mesh key={i} position={add(WS, [(hash(i) - 0.5) * 0.16, 0.001, 0.03 + hash(i + 4) * 0.05])} rotation={[-HP, 0, i]} scale={[0.007, 0.004, 1]}><planeGeometry /><meshBasicMaterial color="#8C9094" toneMapped={false} /></mesh>)}
  </>;
};

// =====================================================================================================
// PANTRY (the inspector's month of dishes)
// =====================================================================================================
const pantry = (C: Cast, t: number) => { const sc = (t - ev('dish')) * 9;
  const g = guy(C, 'insp', -0.05, -0.95, 0, t, {look: add(SINK.basin, [0, 0.1, 0]), rx: 0.2, face: 'closed'});
  const pl: V3 = add(SINK.basin, [0.02, 0.2, 0.02]);
  hand(g.I, 'L', add(pl, [0.11, 0.0, -0.02]), 'fist'); hand(g.I, 'R', add(pl, [-0.05 + 0.07 * Math.sin(sc), 0.05 * Math.cos(sc), 0.03]), 'fist'); g.w.updateMatrixWorld(true);
  const chest = bw(g.I, 'Bip01_Spine1');
  return <><Pantry t={t} /><P o={g.w} /><Apron position={[chest[0], chest[1] + 0.06, chest[2] + 0.13]} yaw={0} />
    <WetPlate position={pl} rotation={[-0.5, 0, 0]} />
    <Card position={add(SINK.card, [0, CARD.h / 2 + 0.002, 0])} rotation={[-0.3, 0, 0.03]} flip={Math.PI} sticker scratch={1} text={TXT_B} /></>;
};

// =====================================================================================================
const PBG = {color: '#B9BEC4'};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0: he is pressing the grey sticker over what he wrote (the card's box side up to the lens)
  open: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.06, 1.34, -0.02], look: [0.0, 1.14, -0.72], fov: 50}, lt, {arrive: 0.04, push: 0.08})}),
  // the table: eighteen finished cards in three rows, the sheets, the blank one — the product, picture side up
  deck: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.0, 2.25, 0.95], look: [0.0, 0.75, 0.2], fov: 40}, lt, {arrive: 0.03, push: 0.1})}),
  // ECU: the sticker comes down, his finger runs along it; the writing is gone
  stick: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(HELD, [-0.05, 0.27, 0.38]), look: add(HELD, [0, 0.0, 0]), fov: 34}, lt, {arrive: 0.02, push: 0.1, shake: near(t, [ev('press')], 0.08) ? 0.004 : 0})}),
  // he holds it up to the light and squints: nothing (picture side to the lens)
  hidden: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.32, 1.4, 0.0], look: [0.04, 1.35, -0.8], fov: 48}, lt, {arrive: 0.03, push: 0.1})}),
  // he slams it on the table and points
  charge: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.95, 1.22, 0.05], look: [0.05, 1.08, -0.62], fov: 50}, lt, {arrive: 0.04, push: 0.08, shake: near(t, [ev('slam')], 0.1) ? 0.01 : 0})}),
  // low over the card (grey strip up), his finger on it; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: kitchen(C, t), cam: mv({pos: [-0.22, 1.02, -0.02], look: [0.03, 0.88, -0.56], fov: 52 - 6 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call
  call: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.55, 1.36, -0.22], look: [-0.06, 1.32, -1.0], fov: 48}, lt, {arrive: 0.05, push: 0.1})}),
  // from the table, looking up: the ceiling breaks open, four ropes, four commandos sliding down
  rappel: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.05, 0.7, 2.75], look: [0.0, 1.95, -0.1], fov: 76}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('hatch')], 0.15) ? 0.012 : 0})}),
  // high wide: they land round the table, he has his hands up
  land: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.3, 2.35, 2.55], look: [0.0, 0.85, -0.25], fov: 54}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('land')], 0.12) ? 0.014 : 0})}),
  // ECU: small cuffs snap onto a card
  cuff: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(GRID(7), [-0.16, 0.3, 0.3]), look: add(GRID(7), [0.05, 0.02, 0.0]), fov: 48}, lt, {arrive: 0.03, push: 0.12, shake: near(t, [ev('cuff1')], 0.1) ? 0.008 : 0})}),
  // top-down: 4 × 5, every one cuffed
  twenty: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0, TOP + 1.42, 0.5], look: [0, TOP, 0.2], fov: 56}, lt, {arrive: 0.02, push: 0.06})}),
  // the press conference, frontal: the backdrop, the board of twenty, the brass
  press: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [0, 1.5, 4.7], look: [0, 1.12, -0.6], fov: 50}, lt, {arrive: 0.05, push: 0.07}), bg: PBG}),
  // the officer points at the blank card: do it again
  plan: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [-0.75, 1.55, 0.95], look: [0.12, 1.02, -0.4], fov: 46}, lt, {arrive: 0.04, push: 0.08}), bg: PBG}),
  // step 1, grazing: the pen runs across the white box (the words cannot be read from here)
  write: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [-0.3, PTOP + 0.075, 0.08], look: add(WS, [0.0, 0.03, 0]), fov: 38}, lt, {arrive: 0.02, push: 0.08}), bg: PBG}),
  // step 2: the last sticker comes off the sheet
  peel: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: add(SH, [0.14, 0.34, 0.26]), look: add(SH, [0, 0.03, 0.02]), fov: 40}, lt, {arrive: 0.02, push: 0.08}), bg: PBG}),
  // step 3, straight down: the sticker goes over the box
  paste: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: add(WS, [0, 0.4, 0.07]), look: add(WS, [0, 0, 0.0]), fov: 44}, lt, {arrive: 0, push: 0.14,   /* no higher: his bowed head is at 0.45 */ shake: near(t, [ev('paste')], 0.08) ? 0.004 : 0}), bg: PBG}),
  // step 4: the officer's coin starts on the grey
  scratch: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: add(WS, [-0.2, 0.3, 0.16]), look: add(WS, [0.0, 0.0, 0.0]), fov: 38}, lt, {arrive: 0.02, push: 0.1}), bg: PBG}),
  // from the table: every face leans in over the card
  peek: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [0.08, PTOP + 0.04, 0.12], look: [0.16, 1.42, -0.55], fov: 82}, lt, {arrive: 0.03, push: 0.05}), bg: PBG}),
  // ECU, straight down: what it says
  reveal: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: add(WS, [0, 0.36, 0.035]), look: add(WS, [0, 0, 0]), fov: 36}, lt, {arrive: 0.02, push: 0.1, shake: near(t, [ev('reveal')], 0.1) ? 0.006 : 0}), bg: PBG}),
  // the inspector takes his own and scratches; behind him the officer is already leaving for his day off
  insp: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [-0.42, 1.46, 0.55], look: [-0.6, 1.4, -0.7], fov: 46}, lt, {arrive: 0.04, push: 0.1}), bg: PBG}),
  // the card on the sink says it; pull back: the inspector in an apron, a tower of plates
  dishes: (t, lt, C) => { const k = sm((lt - 0.4) / 0.6); const c0 = add(SINK.card, [0, 0.05, 0]);
    return {node: pantry(C, t), cam: mv({pos: lerp3(add(c0, [0.02, 0.05, 0.3]), [0.33, 1.5, 1.95], k), look: lerp3(c0, [0.23, 1.18, -0.5], k), fov: lerp(40, 52, k)}, lt, {arrive: 0, push: 0.12}), bg: {color: '#DDE4E8'}}; },
  // wide: the whole station comes running
  rush: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [0.3, 2.2, 3.9], look: [0, 1.0, 0.0], fov: 50}, lt, {arrive: 0.03, push: 0.06, shake: 0.004}), bg: PBG}),
  // over the board: hands everywhere, cards in the air
  fight: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [0.0, 2.2, 1.5], look: [0, 1.0, 0.1], fov: 52}, lt, {arrive: 0.02, push: 0.08, shake: 0.008}), bg: PBG}),
  // after: scratched cards everywhere, one left on the board
  last: (t, lt, C) => { const s = boardSlot(slotOf(LAST)).p;
    return {node: pressScene(C, t), cam: mv({pos: lerp3([0.25, 1.5, 1.9], add(s, [0.05, 0.22, 0.75]), sm(lt / 1.4)), look: lerp3([0, 1.05, -0.2], add(s, [0, 0.06, 0]), sm(lt / 1.2)), fov: 44}, lt, {arrive: 0, push: 0}), bg: PBG}; },
  // he picks it up and turns it to us: the grey strip, whole
  self: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [0.16, 1.36, 1.0], look: [0.0, 1.24, -0.3], fov: 44}, lt, {arrive: 0.03, push: 0.1}), bg: PBG}),
  // the last card and the coin, close
  basket: (t, lt, C) => ({node: pressScene(C, t), cam: mv({pos: [0.03, 1.27, 0.7 - 0.03 * lt], look: [0.035, 1.2, 0.12], fov: 40}, lt, {arrive: 0, push: 0}), bg: PBG}),
};
void [THREE, bw, pop, hw];
