import React from 'react';
import * as THREE from 'three';
import {resetTurn, rot} from '../../pov/acting/ik';
import {ev, SHOTS, lerp3, cl} from './data';
import {Bedroom, Court, Cell} from '../AbsurdEp1/sets';
import {makeGavel, Handcuffs} from '../AbsurdEp1/props';
import {CellPlate} from '../AbsurdEp2/props';
import {Stars} from '../AbsurdEp4/props';
import {PoliceCar, Clouds} from '../AbsurdEp7/props';
import {Village} from '../AbsurdEp8/village';
import {Phone} from '../AbsurdEp16/props';
import {Sock, WasherCuff} from '../AbsurdEp28/props';
import {Vending} from '../AbsurdEp29/props';
import {ps, body, bw, hideProps, prop, P, CamRig, mv, strike, near, sm, V3, Cast, ShotOut, DAY, SKY, CELL_BG, hand, hw} from '../lifekit/stage';
import {VillageLife, CourtLife} from '../lifekit/presets';
import {XmasTree, GiftBox, GB, Coal, Tag, Scroll, Tally, LIST, dressSanta, hatOnly, Sack, NorthPole, DeckChair, Mug} from './props';

export {CamRig};
/** EP30 คดีถ่านคริสต์มาส. Christmas morning he opens his present: one lump of coal and a tag "จาก ซานต้า · เด็กดื้อ" = defamation. He calls the
 *  police; offB (the one officer left since EP29) flies the patrol car to the North Pole. Santa (no face: hat brim over the eyes, beard over the
 *  rest) just hands over his list: under the man's name, 29 tally marks — every call he made this year = false reports. offB flies back and
 *  cuffs the man. The court gives him Santa's job: he hands out coal (to cell 27, the sergeant and the drinks machine of EP29) while Santa
 *  sits in a deck chair. Santa only does what Santa does (gives coal to the naughty, keeps a list); all the escalation is the people's.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  home    EP1 Bedroom by day (room ±2.1 × ±2.2, bed against the north wall, window on the west wall). He stands at MAN (−0.45, 0.6) facing +z
 *          (the camera); the tree at TREE (0.75, 0.15), behind his left shoulder. The box sits on his left palm until `phone`, then on the bed.
 *          The coal is in his right hand from `lift` to the end of the home shots (also when he is cuffed). offB comes in at OBH (−1.15, 0.85).
 *  pole    NorthPole set: snow at y 0, the striped pole (−1.4, −2.2) with its sign, the hut (2.2, −4.6). Santa at SAN (0.55, −0.9) facing −x;
 *          offB at OBP (−0.55, −0.75) facing +x. The car lands at CARP (−2.6, 0.4). The list's top lies at SCR (−0.35, 0.01, −0.55) and rolls out
 *          towards +z (the camera). The deck chair at (0.4, −1.2) for the closer.
 *  sky     no set: dark blue, clouds below, the car flying +x (launch from the village road at (0, 0, −2)).
 *  court   EP1 Court, the judge seated at (0, −3.25) like EP17; frontal camera.
 *  cell    EP1 Cell "ห้อง 27" at night: the machine and the sergeant (EP29), a sock hung on the bars; the man (naiS, Santa hat) outside the bars.
 *
 *  TRAPS OF THIS EPISODE
 *  1. Santa must never show a face: brim on the brows, beard to the chest; keep cameras at or above his eye line on him.
 *  2. "ยี่สิบเก้าครั้ง" must count: 29 marks in 5 × 5 + 4 groups on the list's first panel, in one top-down ECU.
 *  3. The coal is the one thing at home in every shot after `lift`: in his right hand, then in his fist while cuffed.
 *  4. offA is the sergeant, an inmate since EP29: the police here are offB only.
 *  5. The man's closer instance is naiS (red suit, hat glued on): nai never wears the hat.
 *  6. Box / tag textures: keys start ep30-. The EP29 machine in the cell still reads "10". */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
void SHOTS; void bw;

// ---- people
type GO = {clip?: string; face?: string; look?: V3; y?: number; poseId?: string};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? 'idle_neutral_01', ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}), ...(o.poseId ? {poseId: o.poseId} : {})}), t, o.y ?? 0);
  return {I, w}; };

// ---- home
const MAN = {x: -0.45, z: 0.6}, TREE: V3 = [0.45, 0, 0.35], OBH = {x: -1.15, z: 0.85};
const BOXH: V3 = [MAN.x + 0.1, 0.98, MAN.z + 0.36], BED: V3 = [0.35, 0.645, -0.6];
const boxAt = (t: number): V3 => t < ev('phoneUp') - 0.3 ? BOXH : BED;
const COALH: V3 = [MAN.x - 0.2, 1.42, MAN.z + 0.4];
const coalAt = (t: number): V3 | null => { if (t < ev('lift') - 0.25) return null; const k = sm((t - ev('lift') + 0.25) / 0.35);
  const thrust = sm((t - ev('plate') + 0.15) / 0.15) * (1 - sm((t - ev('phoneUp') + 0.2) / 0.2));
  const cuffed = sm((t - ev('cuff') + 0.6) / 0.4); const low: V3 = [MAN.x - 0.05, 0.98, MAN.z + 0.33];
  const up = lerp3(add(boxAt(t), [0, GB.h + 0.02, 0]), add(COALH, [0, 0, 0.12 * thrust]), k); return lerp3(up, low, cuffed); };
const lidK = (t: number) => sm((t - ev('lid') + 0.1) / 0.35);
const home = (t: number) => <><Bedroom st={{t, lamp: 0, day: 1, hideS: true, hideClock: true}} /><XmasTree position={TREE} t={t} s={0.85} />
  <pointLight position={[-0.4, 2.2, 1.6]} color="#FFF1DE" intensity={1.4} distance={6} decay={1.4} /><hemisphereLight args={['#FFF4E4', '#6A5A48', 0.6]} />
  {t > ev('phoneUp') - 0.3 && <GiftBox position={BED} yaw={0.4} lid={1} coal={false} />}</>;
const man = (C: Cast, t: number, o: {face?: string; look?: V3} = {}) => { const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {face: o.face ?? 'open', look: o.look ?? add(BOXH, [0, 0.05, 0])});
  const holding = t < ev('phoneUp') - 0.3; const cuffed = t > ev('cuff') - 0.6;
  if (holding && !cuffed) hand(m.I, 'L', add(BOXH, [0.04, -0.03, 0]), 'cup');
  const lp = add(BOXH, [-GB.w * 0.9 * lidK(t), GB.h + 0.02 - (GB.h - 0.02) * lidK(t), -0.12 * lidK(t)]);
  const c = coalAt(t);
  if (cuffed) { hand(m.I, 'L', [MAN.x + 0.06, 0.98, MAN.z + 0.32], 'fist'); hand(m.I, 'R', [MAN.x - 0.06, 0.98, MAN.z + 0.32], 'fist'); }
  else if (c) hand(m.I, 'R', add(c, [0.02, -0.04, -0.02]), 'fist');
  else if (t > ev('lid') - 0.5) hand(m.I, 'R', add(lp, [0.06 - 0.12 * lidK(t), 0.03, 0]), 'cup');
  m.w.updateMatrixWorld(true);
  const box = holding ? <GiftBox position={BOXH} yaw={Math.PI} lid={lidK(t)} coal={t < ev('lift') - 0.25} /> : null;
  return {...m, node: <><P o={m.w} />{box}{c && <Coal position={c} />}{holding && t > ev('lid') && <Tag position={add(BOXH, [0.08, GB.h + 0.012, 0.02])} rotation={[-Math.PI / 2, 0, 0.25]} s={0.8} stamp={sm((t - ev('stamp')) / 0.12)} />}</>}; };
const officerHome = (C: Cast, t: number) => { const k = sm((t - ev('cuff') + 1.4) / 0.7); const x = -2.0 + (OBH.x + 2.0) * k, z = 1.6 + (OBH.z - 1.6) * k;
  const g = guy(C, 'offB', x, z, 0.9, t, {face: 'angry', look: [MAN.x, 1.0, MAN.z + 0.3]});
  if (t > ev('cuff') - 0.5) { hand(g.I, 'L', [MAN.x - 0.02, 1.0, MAN.z + 0.4], 'fist'); }
  g.w.updateMatrixWorld(true); return <P o={g.w} />; };

// ---- sky + the pole
const NIGHT = <><hemisphereLight args={['#BFD2F0', '#5A6A86', 1.1]} /><directionalLight position={[-6, 12, 8]} color="#E8F0FF" intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} /></>;
const POLE_BG = {color: '#16224A'};
const CARP: V3 = [-2.6, 0, 0.4];
const SAN = {x: 0.55, z: -0.9}, OBP = {x: -0.55, z: -0.75}, SCR: V3 = [-0.35, 0.012, -0.55];
const carPole = (t: number) => { const a = sm((ev('land') - t) / 0.9), b = sm((t - ev('turn') + 0.4) / 0.8);   // in from the sky (−x, high), out again at `turn`
  const p = add(CARP, [-6 * a - 3 * b, 4 * a + 5 * b, -1.5 * a]); return <PoliceCar t={t} position={p} yaw={0} pitch={-0.25 * a + 0.3 * b} fold={a > 0.02 || b > 0.02 ? 1 : 0} jet={a > 0.02 || b > 0.02 ? 1 : 0.15} seed={3} />; };
const santa = (C: Cast, t: number, o: {face?: string} = {}) => { const I = C.santa; dressSanta(I); const g = guy(C, 'santa', SAN.x, SAN.z, -Math.PI / 2 + 0.25, t, {face: o.face ?? 'closed', look: [OBP.x, 1.5, OBP.z]});
  const gv = sm((t - ev('give') + 0.4) / 0.4), off = t > ev('give') + 0.15;   // he holds the rolled list out, then lets go
  const roll: V3 = lerp3([SAN.x - 0.25, 1.15, SAN.z + 0.2], [0.0, 1.2, -0.75], gv);
  if (t < ev('unroll') && !off) { hand(g.I, 'L', add(roll, [0, 0, 0.18]), 'fist'); hand(g.I, 'R', add(roll, [0, 0, -0.18]), 'fist'); }
  g.w.updateMatrixWorld(true); return {g, roll, node: <><P o={g.w} /><Sack position={[SAN.x + 0.35, 0, SAN.z - 0.45]} rotation={[0, 0.4, 0.15]} c="#A8302A" /></>}; };
const officerPole = (C: Cast, t: number, roll: V3, o: {face?: string} = {}) => { const walk = sm((t - ev('land') - 0.05) / 0.6); const x = CARP[0] + 0.9 + (OBP.x - CARP[0] - 0.9) * walk, z = CARP[2] - 0.5 + (OBP.z - CARP[2] + 0.5) * walk;
  const lookDown = t > ev('unroll') && t < ev('read');
  const g = guy(C, 'offB', x, z, Math.PI / 2 - 0.2, t, {face: o.face ?? (t > ev('read') ? 'wide' : 'open'), look: lookDown ? add(SCR, [0, 0, 0.6]) : [SAN.x, 1.65, SAN.z]});
  const has = t > ev('give') + 0.1 && t < ev('unroll');
  if (has) { hand(g.I, 'R', add(roll, [0, 0, 0.18]), 'fist'); hand(g.I, 'L', add(roll, [0, 0, -0.18]), 'fist'); }
  g.w.updateMatrixWorld(true); return <P o={g.w} />; };
const rolled = (p: V3) => <group position={p} rotation={[Math.PI / 2, 0, 0]}><mesh castShadow material={undefined}><cylinderGeometry args={[0.05, 0.05, LIST.w + 0.02, 10]} /><meshLambertMaterial color="#F3E9CF" /></mesh>
  <mesh><cylinderGeometry args={[0.02, 0.02, LIST.w + 0.1, 8]} /><meshLambertMaterial color="#8A5A2B" /></mesh></group>;
const listOn = (t: number, n = 29) => <Scroll position={SCR} rotation={[-Math.PI / 2, 0, 0]} unroll={cl((t - ev('unroll')) / 0.45)} tally={n} />;
const pole = (C: Cast, t: number, o: {santaFace?: string; offFace?: string; car?: boolean; tally?: number} = {}) => { const s = santa(C, t, {face: o.santaFace});
  const rp = t < ev('give') + 0.1 ? s.roll : lerp3(s.roll, [OBP.x + 0.35, 1.15, OBP.z + 0.05], sm((t - ev('give') - 0.1) / 0.3));
  return <><NorthPole t={t} />{NIGHT}{o.car !== false && carPole(t)}{s.node}{t > ev('land') - 0.1 && officerPole(C, t, rp, {face: o.offFace})}
    {t < ev('unroll') ? rolled(rp) : listOn(t, o.tally ?? 29)}</>; };
const sky = (t: number, car: V3, yaw: number, pitch = 0, roll = 0, cc: V3 = [car[0] + 6, car[1] - 7, car[2] - 12]) => <>{NIGHT}<Clouds center={cc} size={[40, 1, 12]} n={45} color="#C9D3E6" r={1.3} t={t - ev('launch')} drift={-6} />
  <PoliceCar t={t} position={car} yaw={yaw} pitch={pitch} roll={roll} fold={1} jet={1} seed={3} />
  {[0, 1, 2].map((i) => <mesh key={i} position={[car[0] - 10 + i * 9, car[1] + 9 + i, car[2] - 30]}><planeGeometry args={[14, 1.4]} /><meshBasicMaterial color={['#5CFFB0', '#7CF0FF', '#9B7CFF'][i]} toneMapped={false} /></mesh>)}</>;

// ---- court (EP17's judge rig: the gavel's head lands on a block)
const courtRoom = (C: Cast, t: number) => { const I = C.judge;
  const pose = (tt: number) => { hideProps(I);
    const w = body(I, ps('judge', 0, -3.25, 0, tt, {poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01', lookW: [0.4, 1.9, 1.2], face: tt > ev('gavel') - 0.35 && tt < ev('gavel') + 0.5 ? 'shout' : 'angry'}), tt, 1.25);
    const g = prop(I, 'gavel', 'Bip01_R_Hand', makeGavel, [8, 0, 0], [0, Math.PI / 2, 0]); const up = strike(tt, ev('gavel'), 0.4);
    rot(I.bones.Bip01_R_UpperArm, 1, 0, 0, -0.25 - up, I.root); rot(I.bones.Bip01_R_Forearm, 1, 0, 0, -0.7 - up * 0.6, I.root); w.updateMatrixWorld(true); return {w, g}; };
  let bb = new THREE.Box3(), top = -1e9; pose(ev('gavel')).g.traverse((o: any) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); const cy = (b.min.y + b.max.y) / 2; if (cy > top) { top = cy; bb = b; } });
  const blk: V3 = [(bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2];
  const {w} = pose(t);
  return <><Court t={t} /><P o={w} /><CourtLife t={t} C={C} look={[0, 1.0, -1.2]} />
    <mesh position={[blk[0], blk[1] - 0.03, blk[2]]} castShadow><boxGeometry args={[0.3, 0.06, 0.26]} /><meshLambertMaterial color="#5A3019" /></mesh>
    {blk[1] - 0.06 > 1.5 && <mesh position={[blk[0], (blk[1] - 0.06 + 1.5) / 2, blk[2]]}><boxGeometry args={[0.07, blk[1] - 0.06 - 1.5, 0.07]} /><meshLambertMaterial color="#7A4526" /></mesh>}
    <Coal position={[0.55, 1.52, -2.55]} s={1.4} /></>; };

// ---- cell 27 at night (EP29's layout): the sergeant cuffed to the machine, asleep; the man outside the bars in a Santa hat drops coal in a sock
const CVM: V3 = [0.35, 0, -0.55], SGC = {x: -0.42, z: -0.1, yaw: 0.35}, SOCK: V3 = [0.0, 1.22, 1.62], NS = {x: 0.5, z: 1.95};
const cellJob = (C: Cast, t: number) => { const g = guy(C, 'offA', SGC.x, SGC.z, SGC.yaw, t, {face: 'closed', look: [0.6, 1.0, 2]});
  hand(g.I, 'R', [SGC.x + 0.25, 0.95, SGC.z + 0.25], 'fist'); g.w.updateMatrixWorld(true);
  const n = guy(C, 'naiS', NS.x, NS.z, -Math.PI / 2 - 0.15, t, {face: 'half', look: SOCK}); hatOnly(C.naiS);
  const dk = sm((t - ev('drop') + 0.45) / 0.35), fall = cl((t - ev('drop')) / 0.18);
  const held: V3 = lerp3([NS.x - 0.2, 1.15, NS.z + 0.15], add(SOCK, [0.02, 0.14, 0.02]), dk);
  const coal: V3 = t < ev('drop') ? held : add(SOCK, [0, 0.12 - 0.2 * fall, 0.02 * (1 - fall)]);
  hand(n.I, 'R', add(held, [0.02, -0.04, 0.02]), t < ev('drop') ? 'fist' : 'open'); hand(n.I, 'L', [NS.x + 0.05, 1.45, NS.z - 0.2], 'fist'); n.w.updateMatrixWorld(true);
  const sh = bw(n.I, 'Bip01_L_Clavicle');
  return <><Cell t={t} days={0.2} marks={0} /><CellPlate text="ห้อง 27" position={[0, 2.12, 1.54]} w={0.64} /><Vending position={CVM} t={t} lit="10" />
    <WasherCuff at={add(CVM, [0, 0.6, 0])} r={0.66} b={bw(g.I, 'Bip01_R_Hand')} sag={0.25} /><P o={g.w} /><P o={n.w} />
    <Sack position={add(sh, [0.12, -0.35, -0.12])} rotation={[0, 0, 0.5]} s={0.75} coal />
    <Sock top={SOCK} c="#C0242C" s={1.3} />{fall < 1 && <Coal position={coal} />}
    <pointLight position={[0, 1.9, 2.4]} color="#B8C8E8" intensity={1.8} distance={5} decay={1.5} />
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 3.5]}><planeGeometry args={[14, 4]} /><meshLambertMaterial color="#6E716B" /></mesh>
    <mesh position={[0, 1.4, 5.4]} rotation={[0, Math.PI, 0]}><planeGeometry args={[14, 2.8]} /><meshLambertMaterial color="#4F534D" /></mesh></>; };

// ---- the closer: Santa off duty
const relax = (C: Cast, t: number) => { const I = C.santa; dressSanta(I); const g = guy(C, 'santa', 0.4, -1.1, 0.15, t, {poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01', face: 'closed', look: [0, 1.4, 3], y: -0.12});
  const sip = sm((t - ev('relax') - 0.4) / 0.4) * (1 - sm((t - ev('relax') - 1.6) / 0.4)); const mug: V3 = lerp3([0.62, 0.72, -0.75], hw(I, [0, 4, 16]), sip);
  hand(I, 'L', add(mug, [0.03, -0.02, 0]), 'cup'); g.w.updateMatrixWorld(true);
  return <><NorthPole t={t} />{NIGHT}<DeckChair position={[0.4, 0, -1.15]} yaw={0.15} /><P o={g.w} /><Mug position={mug} /><Sack position={[1.2, 0, -1.4]} rotation={[0, 0.4, 0.6]} c="#A8302A" /></>; };

// =====================================================================================================
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  open: (t, lt, C) => {
    // frame 0: Christmas morning, the present on his palm, the tree blinking behind him
    const m = man(C, t, {face: 'open'});
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: [0.0, 1.55, 3.0], look: [-0.12, 1.3, 0.45], fov: 48}, lt, {arrive: 0.06, push: 0.1}), bg: SKY};
  },
  unwrap: (t, lt, C) => {
    // ECU: the lid comes off
    const m = man(C, t, {face: 'open'});
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: add(BOXH, [0.25, 0.4, 0.55]), look: add(BOXH, [0, 0.12, 0]), fov: 40}, lt, {arrive: 0.05, push: 0.2, roll0: -3}), bg: SKY};
  },
  coal: (t, lt, C) => {
    // top-down into the box: on the white tissue, one black lump
    const m = man(C, t, {face: 'wide'});
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: add(BOXH, [0.03, 0.62, 0.18]), look: add(BOXH, [0, GB.h, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.22, roll0: 4}), bg: SKY};
  },
  one: (t, lt, C) => {
    // he lifts it up to his face: one lump
    const m = man(C, t, {face: 'wide', look: COALH});
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: [-0.15, 1.5, 2.15], look: [-0.55, 1.38, 0.6], fov: 42}, lt, {arrive: 0.06, push: 0.12}), bg: SKY};
  },
  tag: (t, lt, C) => {
    // ECU: the tag in the box, "จาก ซานต้า"
    const m = man(C, t, {face: 'half'});
    const tg = add(BOXH, [0.08, GB.h + 0.012, 0.02]);
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: add(tg, [0.02, 0.3, 0.12]), look: tg, fov: 40}, lt, {arrive: 0.05, push: 0.18, roll0: -4}), bg: SKY};
  },
  naughty: (t, lt, C) => {
    // the red stamp slams on: เด็กดื้อ — and his face
    const m = man(C, t, {face: 'angry', look: add(BOXH, [0.08, GB.h, 0])}); const tg = add(BOXH, [0.08, GB.h + 0.012, 0.02]);
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: add(tg, [0.0, 0.2, 0.06]), look: add(tg, [0.005, 0, -0.012]), fov: 40}, lt, {arrive: 0.04, push: 0.15, roll0: 6, shake: near(t, [ev('stamp')], 0.1) ? 0.012 : 0}), bg: SKY};
  },
  charge: (t, lt, C) => {
    // he shouts at it
    const m = man(C, t, {face: 'shout', look: [-0.3, 1.5, 2.3]});
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: [-0.75, 1.35, 1.75], look: [-0.4, 1.45, 0.6], fov: 48}, lt, {arrive: 0.07, push: 0.12}), bg: SKY};
  },
  accuse: (t, lt, C) => {
    // the evidence thrust at the lens; snap zoom, the plate drops
    const z = sm((t - ev('plate')) / 0.17); const m = man(C, t, {face: 'shout', look: [-0.3, 1.5, 2.3]});
    return {node: <>{home(t)}{m.node}</>, cam: mv({pos: [-0.5, 1.45, 1.9], look: [-0.55, 1.4, 0.7], fov: 50 - 14 * z}, lt, {arrive: 0.05, push: 0.1, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: SKY};
  },
  phone: (t, lt, C) => {
    // the call: phone up in front of his mouth on speaker, the coal still in the other hand
    const m = man(C, t, {face: 'shout', look: [-0.2, 1.5, 2.2]}); const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([MAN.x + 0.15, 1.0, MAN.z + 0.3], hw(m.I, [-9, 0, 19]), k);
    hand(m.I, 'L', add(ph, [-0.02, -0.07, -0.03]), 'cup'); m.w.updateMatrixWorld(true);
    return {node: <>{home(t)}{m.node}<Phone position={ph} rotation={[-0.35, 1.0, -0.1 * k]} /></>, cam: mv({pos: [0.15, 1.6, 1.6], look: [-0.45, 1.5, 0.6], fov: 46}, lt, {arrive: 0.07, push: 0.1}), bg: SKY};
  },
  launch: (t, lt, C) => {
    // the patrol car on the village road: wheels fold, jets, straight up
    const u = sm((t - ev('launch')) / 0.7); const p: V3 = [0, 4.5 * u * u, -2.0];
    return {node: <><Village x0={-30} x1={30} /><VillageLife t={t} x0={-30} x1={30} traffic={false} dog={false} />{DAY([0, 0, -2])}
      <PoliceCar t={t} position={p} yaw={0} pitch={0.5 * u} fold={sm((t - ev('launch') + 0.3) / 0.3)} jet={sm((t - ev('launch') + 0.1) / 0.2)} seed={3} /></>,
      cam: mv({pos: [-1.2, 0.7, 3.2], look: [0, 1.5 + 2.5 * u, -2.0], fov: 54}, lt, {arrive: 0.05, push: 0.06, shake: t > ev('launch') ? 0.012 : 0}), bg: SKY};
  },
  fly: (t, lt, C) => {
    // through the night over the clouds, the aurora ahead
    const car: V3 = [lt * 5, 20, 0];
    return {node: sky(t, car, 0, 0.05, 0.05 * Math.sin(lt * 3)), cam: mv({pos: add(car, [-6, 2.5, 7]), look: add(car, [1.5, -1.5, -1]), fov: 50}, lt, {arrive: 0.04, push: 0.05}), bg: POLE_BG};
  },
  pole: (t, lt, C) => ({node: pole(C, t), cam: mv({pos: [-0.6, 1.9, 5.2], look: [-1.3, 1.1, -0.6], fov: 52}, lt, {arrive: 0.05, push: 0.06, shake: near(t, [ev('land')], 0.15) ? 0.012 : 0}), bg: POLE_BG}),
  santa: (t, lt, C) => ({node: pole(C, t), cam: mv({pos: [-0.2, 1.75, 2.3], look: [0.3, 1.35, -0.85], fov: 46}, lt, {arrive: 0.06, push: 0.1}), bg: POLE_BG}),
  give: (t, lt, C) => ({node: pole(C, t), cam: mv({pos: [0.1, 1.5, 1.6], look: [0.0, 1.2, -0.8], fov: 46}, lt, {arrive: 0.06, push: 0.1}), bg: POLE_BG}),
  unroll: (t, lt, C) => ({node: pole(C, t), cam: mv({pos: [0.5, 1.5, 3.6], look: [-0.35, 0.2, 1.0], fov: 52}, lt, {arrive: 0.04, push: 0.08}), bg: POLE_BG}),
  list: (t, lt, C) => ({node: pole(C, t), cam: mv({pos: add(SCR, [0.0, 0.95, 0.32]), look: add(SCR, [0, 0, 0.26]), fov: 40}, lt, {arrive: 0.05, push: 0.16, roll0: -3}), bg: POLE_BG}),
  tally: (t, lt, C) => {
    // top-down ECU on the marks: 5 × 5 + 4
    const tp = add(SCR, [0, 0.003, 0.41]);
    return {node: pole(C, t, {tally: Math.round(29 * cl((t - ev('tally') + 0.05) / 0.55))}),
      cam: mv({pos: add(tp, [0.0, 0.98, 0.1]), look: add(tp, [0, 0, 0.0]), fov: 40}, lt, {arrive: 0.04, push: 0.1, roll0: 3}), bg: POLE_BG};
  },
  read: (t, lt, C) => ({node: pole(C, t, {offFace: 'wide'}), cam: mv({pos: [0.15, 1.6, 2.6], look: [0.0, 1.35, -0.8], fov: 46}, lt, {arrive: 0.06, push: 0.1}), bg: POLE_BG}),
  false: (t, lt, C) => {
    // snap zoom on offB: the man is the one; the plate drops
    const z = sm((t - ev('plate2')) / 0.17);
    return {node: pole(C, t, {offFace: 'shout'}), cam: mv({pos: [0.15, 1.62, -0.35], look: [-0.55, 1.58, -0.75], fov: 50 - 12 * z}, lt, {arrive: 0.05, push: 0.05, shake: near(t, [ev('plate2')], 0.1) ? 0.01 : 0}), bg: POLE_BG};
  },
  turn: (t, lt, C) => {
    // a U-turn in the sky: the car banks round and heads home
    const a = sm(lt / 1.1) * Math.PI; const car: V3 = [Math.sin(a) * 1.0, 20, -Math.cos(a) * 1.0];
    return {node: sky(t, car, -a, 0, -0.5 * Math.sin(a), [0, 17.5, 0]), cam: mv({pos: [0, 22.5, 9.5], look: [0, 19.6, 0], fov: 46}, lt, {arrive: 0.04, push: 0.05}), bg: POLE_BG};
  },
  cuff: (t, lt, C) => {
    // back in his bedroom: cuffs on, the coal still in his fist
    const m = man(C, t, {face: 'wide', look: [OBH.x, 1.6, OBH.z]}); const k = sm((t - ev('cuff') + 0.15) / 0.15);
    return {node: <>{home(t)}{m.node}{officerHome(C, t)}<Handcuffs k={k} position={[MAN.x, 0.98, MAN.z + 0.33]} size={1.5} />{near(t, [ev('cuff')], 0.35) && <Stars center={[MAN.x, 1.15, MAN.z + 0.35]} t={t * 3} r={0.15} size={0.04} />}</>,
      cam: mv({pos: [-0.55, 1.62, 2.9], look: [-0.75, 1.42, 0.65], fov: 46}, lt, {arrive: 0.06, push: 0.1, shake: near(t, [ev('cuff')], 0.12) ? 0.016 : 0}), bg: SKY};
  },
  court: (t, lt, C) => ({node: courtRoom(C, t), cam: mv({pos: [0.45, 2.2, 1.1], look: [0.3, 1.84, -3.2], fov: 30}, lt, {arrive: 0.07, push: 0.07, shake: near(t, [ev('gavel')], 0.1) ? 0.012 : 0})}),
  job: (t, lt, C) => ({node: cellJob(C, t), cam: mv({pos: [-0.05, 1.5, 4.3], look: [0.2, 1.28, 1.6], fov: 46}, lt, {arrive: 0.06, push: 0.1}), bg: CELL_BG}),
  relax: (t, lt, C) => ({node: relax(C, t), cam: mv({pos: [0.9, 1.3, 1.6], look: [0.35, 0.85, -1.05], fov: 46}, lt, {arrive: 0, push: 0.12}), bg: POLE_BG}),
};
