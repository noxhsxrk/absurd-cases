import React from 'react';
import {ev, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Village, lots} from '../AbsurdEp8/village';
import {Handcuffs} from '../AbsurdEp1/props';
import {Stars} from '../AbsurdEp4/props';
import {ps, body, bw, hideProps, P, CamRig, mv, near, sm, V3, Cast, ShotOut, toward, hand, hw} from '../lifekit/stage';
import {resetTurn} from '../../pov/acting/ik';
import {dressVlogger, Plush, NameTag, Shop, POD, SHELF, shelfSpots, LineupRoom, LX, KINDS, GREENS, FeedPhone, CamPhone, TourBus, BUS, capOn, FanSign} from './props';
import {SWAT, FANS} from './cast';

export {CamRig};
/** EP31 คดีป้ายชื่อตุ๊กตา. Opening day at the plush shop: he films the green plush on the podium and calls it "เซเลบี" — its tag says "เชมิน".
 *  Forged document! He calls the police: four SWAT burst through the glass doors, cuff the plush, then every plush on the back shelf.
 *  Line-up room: five green plushes, he points at each one, "เซเลบี". His clip goes national; the comments all say "เชมิน". That night
 *  "ทัวร์ลง" happens literally: a tour bus "ทัวร์เชมิน" stops at his gate and the fans in green caps step down. The plush only sits there
 *  with its true name on its tag; all the escalation is the people's.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  shop    Room x ±3.2, back wall z −3.0 (banner "เปิดร้านวันแรก!", the long shelf SHELF 3 × 8 at z −2.72), glass front z +3.2 with two
 *          doors (x ±0.9) swinging in. The podium POD (0.15, −0.5), top y 0.95: the 'hog' plush, its tag NameTag "เชมิน" at its front edge.
 *          He stands at MAN (−0.35, 1.0) facing −z (yaw π), the phone CamPhone in his right hand (+x side), screen towards him.
 *          SWAT enter at the doors and run to SW targets round the podium; cmd1 ends in front of it (cuffs), cmd2–4 at the back shelf for `row`.
 *  lineup  LineupRoom: chart wall z −1.3, five stands at LX (z −1.0), plushes on top (y 0.5), numbers 1–5. He stands at (−0.75, 1.5),
 *          offB behind his left shoulder at (−1.05, 2.0), out of the pointAll frame — the facepalm.
 *  feed    the phone alone on dark: FeedPhone at the origin, screen +z.
 *  night   Village at night, his lot = lots() index 3 (−z side): gate at GX = x − 0.3 (fence z −5.6), front door at DX = x − 0.28W (z −9.2).
 *          He stands in the open door. The bus runs +x in the −z lane (z −1.6) and stops with its door (−z side) at the gate.
 *
 *  TRAPS OF THIS EPISODE
 *  1. The muted read: "เซเลบี" must be on screen when the tag says "เชมิน" — his phone caption above, the tag below, one frame (`tag`).
 *  2. Plushes have no face, and no shape copies a real character: the hero is a cream blob with a green fluffy back and one pink flower.
 *  3. Every cuffed plush stays cuffed: hero from `cuff`, the shelf in a wave from `row`, all five in the line-up.
 *  4. "ทั้งชั้น" = the whole back shelf (24): the wave must reach the last one inside the shot.
 *  5. He holds the phone in his right hand from frame 0 to `call` (to his face); his left hand points.
 *  6. "เต็มคัน": every bus window shows a green cap; five fans step down in turn, signs "เชมิน" up.
 *  7. Texture keys start ep31-. The feed texture is keyed by whole-frame state only. */
void SHOTS;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---- people
type GO = {clip?: string; face?: string; look?: V3; moving?: boolean; odo?: number; loco?: 'run' | 'walk'};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I); if (id === 'vlog') dressVlogger(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? 'idle_neutral_01', ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: o.loco ?? 'walk'} : {})}), t);
  return {I, w}; };

// ---- the shop
const MAN = {x: -0.35, z: 1.0};
const HERO: V3 = [POD[0], POD[1], POD[2]];
const TAG: V3 = [POD[0] + 0.02, POD[1], POD[2] + 0.22];
const PHONE: V3 = [MAN.x + 0.2, 1.42, MAN.z - 0.38];
const capK = (t: number) => sm((t - ev('caption')) / 0.08);
/** the man in the shop: phone up in his right hand (screen to him) until `call`, then at his mouth; the left hand points from `point` */
const man = (C: Cast, t: number, o: {face?: string; look?: V3; point?: V3 | null} = {}) => {
  const m = guy(C, 'vlog', MAN.x, MAN.z, Math.PI, t, {face: o.face ?? 'open', look: o.look ?? HERO});
  const call = sm((t - ev('phoneUp')) / 0.25);
  const ph = lerp3(PHONE, hw(m.I, [9, -2, 17]), call);
  hand(m.I, 'R', add(ph, [0.0, -0.06, 0.02]), 'cup');
  const pt = o.point === undefined ? (t > ev('point') - 0.15 && t < ev('phoneUp') - 0.2 ? HERO : null) : o.point;
  if (pt) { const sh = bw(m.I, 'Bip01_L_UpperArm'); const k = sm((t - ev('point') + 0.15) / 0.2); hand(m.I, 'L', lerp3(add(sh, [0.05, -0.35, -0.1]), toward(sh, add(pt, [0, 0.1, 0]), 0.58), k), 'point'); }
  m.w.updateMatrixWorld(true);
  return {...m, node: <><P o={m.w} /><CamPhone position={ph} rotation={call > 0.5 ? [0, Math.PI + 0.3, 0] : [-0.2, 0.08, 0]} cap={capK(t)} /></>};
};
const cuffHero = (t: number) => pop(cl((t - ev('cuff')) / 0.15));
const rowK = (i: number, t: number) => pop(cl((t - ev('row') - i * 0.045) / 0.12));
/** SWAT: run in from the doors at `burst` to their marks; cmd1 at the podium, cmd2–4 at the back shelf */
const SW: Record<string, {from: V3; to: V3; yaw: number}> = {
  cmd1: {from: [0.35, 0, 4.2], to: [-0.12, 0, 0.04], yaw: 2.68},   // front-left of the podium, 0.6 m out: the hog's cuffs at his chest
  cmd2: {from: [-0.4, 0, 4.6], to: [-1.4, 0, -2.15], yaw: Math.PI},
  cmd3: {from: [0.6, 0, 5.0], to: [0.0, 0, -2.15], yaw: Math.PI},
  cmd4: {from: [-0.2, 0, 5.4], to: [1.4, 0, -2.15], yaw: Math.PI},
};
const swat = (C: Cast, t: number) => SWAT.map((id, i) => { const s = SW[id]; const u = cl((t - ev('burst') - i * 0.12) / 0.95);
  if (t < ev('burst') - 0.4) return null;
  const k = sm(u); const p = lerp3(s.from, s.to, k); const moving = u > 0 && u < 1;
  const yaw = moving ? Math.atan2(s.to[0] - s.from[0], s.to[2] - s.from[2]) : s.yaw;
  const g = guy(C, id, p[0], p[2], yaw, t, {face: 'angry', moving, odo: k * 5.5, loco: 'run'});
  if (id === 'cmd1' && t > ev('cuff') - 0.5) hand(g.I, 'L', add(HERO, [-0.07, 0.05, 0.12 + 0.08 * (1 - sm((t - ev('cuff') + 0.5) / 0.4))]), 'fist');   // onto the cuffs at the paw
  if (id !== 'cmd1' && t > ev('row') - 0.3) { const tx = cl((t - ev('row')) / 1.1); const x = s.to[0] - 0.55 + 1.1 * tx; hand(g.I, 'R', [x, SHELF.ys[1] + 0.12, SHELF.z + 0.22], 'fist'); }
  g.w.updateMatrixWorld(true); return <P key={id} o={g.w} />; });
const shopScene = (C: Cast, t: number, o: {man?: {face?: string; look?: V3; point?: V3 | null}; swat?: boolean} = {}) => {
  const door = sm((t - ev('burst') + 0.05) / 0.18);
  const m = man(C, t, o.man);
  return <>
    <Shop t={t} door={door} />
    {shelfSpots().map((s) => <Plush key={s.i} position={s.p} kind={s.kind} c={s.c} cuff={rowK(Math.floor(s.i % SHELF.n) * 3 + Math.floor(s.i / SHELF.n), t)} />)}
    <Plush position={HERO} kind="hog" c="#5DBA4F" s={1.25} cuff={cuffHero(t)} squash={near(t, [ev('cuff')], 0.15) ? 1 : 0} />
    <NameTag position={TAG} text="เชมิน" s={1.1} />
    {m.node}{o.swat !== false && swat(C, t)}
    {near(t, [ev('cuff')], 0.4) && <Stars center={add(HERO, [0, 0.2, 0.05])} t={t * 3} r={0.14} size={0.035} />}
  </>;
};

// ---- the line-up room
const LINE: {kind: typeof KINDS[number]; c: string}[] = [{kind: 'bean', c: GREENS[2]}, {kind: 'ball', c: GREENS[1]}, {kind: 'hog', c: '#5DBA4F'}, {kind: 'drop', c: GREENS[4]}, {kind: 'sprout', c: GREENS[3]}];
const pk = (t: number) => Math.max(0, [2, 3, 4, 5].filter((i) => t >= ev('p' + i)).length);
const lineup = (C: Cast, t: number, o: {people?: boolean} = {}) => {
  const ppl = o.people !== false;
  let people: React.ReactNode = null;
  if (ppl) {
    const target: V3 = [LX[pk(t)], 0.62, -1.0];
    const m = guy(C, 'vlog', -0.75, 1.5, Math.PI + 0.12, t, {face: t > ev('p1') - 0.1 ? 'open' : 'half', look: target});
    if (t > ev('p1') - 0.25) { const sh = bw(m.I, 'Bip01_R_UpperArm'); hand(m.I, 'R', toward(sh, target, 0.6), 'point'); }   // right hand: the +x side, clear of his body from the pointAll camera
    m.w.updateMatrixWorld(true);
    const ob = guy(C, 'offB', -1.05, 2.0, Math.PI, t, {face: 'closed'});
    const palm = sm((t - ev('palm') + 0.3) / 0.3); if (palm > 0) hand(ob.I, 'L', lerp3(add(bw(ob.I, 'Bip01_L_UpperArm'), [0.1, -0.4, -0.1]), hw(ob.I, [0, 24, 14]), palm), 'flat');
    ob.w.updateMatrixWorld(true);
    people = <><P o={m.w} /><P o={ob.w} /></>;
  }
  return <><LineupRoom />{LX.map((x, i) => <Plush key={i} position={[x, 0.5, -1.0]} kind={LINE[i].kind} c={LINE[i].c} s={i === 2 ? 1.15 : 1.05} cuff={1} />)}{people}</>;
};

// ---- the feed
const views = (t: number) => { const u = cl((t - ev('views') + 0.2) / (ev('flood') + 0.9 - ev('views') + 0.2)); return Math.round(lerp(312, 9_876_543, u * u * u)); };
const ncom = (t: number) => Math.max(0, Math.floor((t - ev('views')) * 2) + Math.max(0, Math.floor((t - ev('flood')) * 9)));
const fr = (t: number) => Math.floor(t * 30) / 30;   // the screen changes on whole 30 fps frames only

// ---- the street at night
const LOT = lots().find((l) => l.i === 3)!;
const GX = LOT.x - 0.3, DX = LOT.x - 0.28 * LOT.W;
const BZ = -1.6;
const busX = (t: number) => { const u = cl((t - ev('busStop') + 1.6) / 1.6); return GX - BUS.doorX - 22 * (1 - u) * (1 - u); };
const DOOR_Z = BZ - BUS.W / 2 - 0.2;
const fanPath = (i: number, t: number): {p: V3; moving: boolean; odo: number; yaw: number} | null => {
  const t0 = ev('step') + i * 0.15; if (t < t0) return null;   // they end in a cluster left of the `face` sightline; they run 2.6 m/s so the last arrives before the end
  const end: V3 = [DX - 0.1 + (i - 2) * 0.4, 0, -7.0 + Math.abs(i - 2) * 0.3]; const gate: V3 = [GX + (i - 2) * 0.2, 0, -5.6];
  const d1 = Math.hypot(gate[0] - GX, gate[2] - DOOR_Z), d2 = Math.hypot(end[0] - gate[0], end[2] - gate[2]); const sp = 2.6; const s = (t - t0) * sp;
  if (s < d1) { const k = s / d1; return {p: lerp3([GX, 0, DOOR_Z], gate, k), moving: true, odo: s, yaw: Math.atan2(gate[0] - GX, gate[2] - DOOR_Z)}; }
  if (s < d1 + d2) { const k = (s - d1) / d2; return {p: lerp3(gate, end, k), moving: true, odo: s, yaw: Math.atan2(end[0] - gate[0], end[2] - gate[2])}; }
  return {p: end, moving: false, odo: d1 + d2, yaw: Math.PI}; };
const NIGHT_L = <><hemisphereLight args={['#3A4A78', '#1A1E28', 0.7]} /><directionalLight position={[-10, 14, 8]} color="#AFC2F0" intensity={0.55} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} /></>;
const street = (C: Cast, t: number) => {
  const m = guy(C, 'vlog', DX, -8.85, 0, t, {face: t > ev('busDoor') ? 'wide' : 'half', look: t > ev('busStop') - 0.6 ? [GX - 1, 1.6, BZ] : add([DX, 1.1, -8.5], [0.15, 0, 0.3])});
  const ph: V3 = t > ev('busStop') - 0.6 ? [DX + 0.18, 1.05, -8.6] : [DX + 0.15, 1.25, -8.5];
  hand(m.I, 'R', add(ph, [0, -0.05, -0.02]), 'cup'); m.w.updateMatrixWorld(true);
  const brake = sm((t - ev('busStop') + 0.25) / 0.25) * (1 - sm((t - ev('busStop') - 0.1) / 0.35));
  const fans = FANS.map((id, i) => { const f = fanPath(i, t); if (!f) return null; const I = C[id]; capOn(I);
    const g = guy(C, id, f.p[0], f.p[2], f.yaw, t, {face: 'open', moving: f.moving, odo: f.odo, loco: 'run', look: [DX, 1.6, -8.8]});
    const sgn = add(bw(g.I, 'Bip01_R_UpperArm'), [0, 0.35, 0]); hand(g.I, 'R', add(sgn, [0, 0.15, 0]), 'fist'); g.w.updateMatrixWorld(true);
    return <React.Fragment key={id}><P o={g.w} /><FanSign position={add(bw(g.I, 'Bip01_R_Hand'), [0, -0.02, 0])} rotation={[0, f.yaw, 0]} /></React.Fragment>; });
  return <><Village night={1} t={t} gates={{3: 1}} doors={{3: 1}} />{NIGHT_L}
    <TourBus position={[busX(t), 0, BZ]} door={sm((t - ev('busDoor')) / 0.3)} pitch={-0.025 * brake} />
    <P o={m.w} /><FeedPhone position={ph} rotation={[-0.5, Math.PI, 0]} views={9_876_543} n={7} />
    <pointLight position={[DX + 0.15, 1.3, -8.3]} color="#BFE8C8" intensity={0.6} distance={1.2} decay={1.5} />
    <pointLight position={[DX, 2.3, -8.3]} color="#FFD9A0" intensity={1.6} distance={4} decay={1.5} />
    <pointLight position={[GX, 2.6, -4.6]} color="#FFE6B8" intensity={0.7} distance={6} decay={1.4} />
    {fans}</>;
};
const NIGHT_BG = {color: '#0E1428'};

// =====================================================================================================
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  open: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'open'}}), cam: mv({pos: [-0.2, 1.82, -0.6], look: [-0.36, 1.7, 1.0], fov: 46}, lt, {arrive: 0.06, push: 0.1}), bg: {color: '#DDEFF7'}}),
  // wide: the shop on opening day, him filming the podium
  shop: (t, lt, C) => ({node: shopScene(C, t), cam: mv({pos: [-2.0, 1.8, 2.9], look: [-0.2, 1.1, -0.4], fov: 54}, lt, {arrive: 0.05, push: 0.06}), bg: {color: '#DDEFF7'}}),
  // side: the left hand points at the plush, the phone up in the right
  point: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'open'}}), cam: mv({pos: [0.4, 1.22, -1.15], look: [-0.28, 1.38, 1.0], fov: 50}, lt, {arrive: 0.06, push: 0.08})}),
  // over his right shoulder: the phone screen, the caption pops "เซเลบี!"
  screen: (t, lt, C) => ({node: shopScene(C, t), cam: mv({pos: add(PHONE, [0.12, 0.2, 0.42]), look: add(PHONE, [-0.02, -0.05, 0]), fov: 40}, lt, {arrive: 0.05, push: 0.12, shake: near(t, [ev('caption')], 0.1) ? 0.006 : 0})}),
  // the muted read: his caption above, the tag below
  tag: (t, lt, C) => ({node: shopScene(C, t), cam: mv({pos: [0.0, 1.85, 1.25], look: [-0.12, 1.0, -0.1], fov: 54}, lt, {arrive: 0.05, push: 0.1})}),
  // ECU: "เชมิน"
  tagECU: (t, lt, C) => ({node: shopScene(C, t), cam: mv({pos: add(TAG, [0.05, 0.1, 0.32]), look: add(TAG, [0, 0.05, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.15, roll0: -3})}),
  // his face: that's forgery
  charge: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'angry', look: TAG}}), cam: mv({pos: [-0.2, 1.8, -0.4], look: [-0.36, 1.72, 1.0], fov: 48}, lt, {arrive: 0.06, push: 0.12})}),
  // snap zoom on the tag and the plush; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: shopScene(C, t, {man: {face: 'shout', look: TAG, point: TAG}}), cam: mv({pos: [0.75, 1.3, 0.75], look: add(HERO, [0, 0.0, 0.1]), fov: 50 - 16 * z}, lt, {arrive: 0.05, push: 0.08, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call: phone at his mouth, on speaker
  call: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'shout', look: [-0.2, 1.6, 0.0], point: null}}), cam: mv({pos: [0.1, 1.6, 0.0], look: [-0.35, 1.52, 1.0], fov: 46}, lt, {arrive: 0.06, push: 0.1})}),
  // the glass doors fly open, four SWAT pour in
  burst: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'wide', look: [0, 1.4, 3.0], point: null}}), cam: mv({pos: [-1.3, 1.45, -1.4], look: [0.0, 1.25, 3.0], fov: 52}, lt, {arrive: 0.05, push: 0.06, shake: near(t, [ev('burst')], 0.15) ? 0.014 : 0})}),
  // from the front right: cmd1 reaches the podium, the others the back shelf
  storm: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'wide', point: null}}), cam: mv({pos: [1.6, 1.7, 2.2], look: [0.0, 1.0, -1.0], fov: 56}, lt, {arrive: 0.04, push: 0.05, shake: 0.004})}),
  // ECU: cmd1 snaps the tiny cuffs on
  cuff: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'open', point: null}}), cam: mv({pos: add(HERO, [-0.42, 0.2, 0.34]), look: add(HERO, [-0.07, 0.05, 0.08]), fov: 42}, lt, {arrive: 0.05, push: 0.22, shake: near(t, [ev('cuff')], 0.12) ? 0.012 : 0})}),
  // along the back shelf: the cuffs snap on in a wave, all 24
  shelf: (t, lt, C) => ({node: shopScene(C, t, {man: {face: 'open', point: null}}), cam: mv({pos: [2.4, 2.25, -0.2], look: [-0.6, 0.8, -2.7], fov: 52}, lt, {arrive: 0.05, push: -0.06})}),
  // frontal, the institution: five green plushes under the height chart
  lineup: (t, lt, C) => ({node: lineup(C, t, {people: false}), cam: mv({pos: [0, 0.85, 3.0], look: [0, 0.62, -1.0], fov: 42}, lt, {arrive: 0.06, push: 0.06}), bg: {color: '#2A2E33'}}),
  // tracking along the row: green, green, green
  row: (t, lt, C) => { const x = lerp(-0.7, 0.7, sm(lt / 1.2));
    return {node: lineup(C, t, {people: false}), cam: mv({pos: [x, 0.72, -0.25], look: [x + 0.1, 0.6, -1.0], fov: 42}, lt, {arrive: 0, push: 0}), bg: {color: '#2A2E33'}}; },
  // over his shoulder: he points at each one in turn
  pointAll: (t, lt, C) => ({node: lineup(C, t), cam: mv({pos: [0.1, 1.8, 4.2], look: [-0.42, 0.95, -1.0], fov: 50}, lt, {arrive: 0.05, push: 0.06}), bg: {color: '#2A2E33'}}),
  // his proud face; offB behind him, palm to forehead
  proud: (t, lt, C) => ({node: lineup(C, t), cam: mv({pos: [-0.72, 1.64, 0.0], look: [-0.8, 1.64, 1.5], fov: 48}, lt, {arrive: 0.06, push: 0.22}), bg: {color: '#2A2E33'}}),
  // the phone: his clip, the views climbing, the comments start
  feed: (t, lt, C) => { const tt = fr(t); return {node: <><FeedPhone position={[0, 0.003 * Math.sin(t * 2), 0]} rotation={[0.04 * Math.sin(t * 1.3), 0.05 * Math.sin(t * 0.9), 0]} views={views(tt)} n={ncom(tt)} /><ambientLight intensity={0.8} /></>,
    cam: mv({pos: [0.0, -0.03, 0.3], look: [0, -0.03, 0], fov: 42}, lt, {arrive: 0.04, push: 0.16, roll0: -2}), bg: {color: '#0C0F13'}}; },
  // the flood: tighter on the count and the comments, the frame tips
  flood: (t, lt, C) => { const tt = fr(t); return {node: <><FeedPhone position={[0, 0, 0]} views={views(tt)} n={ncom(tt)} /><ambientLight intensity={0.8} /></>,
    cam: mv({pos: [0.004, -0.045, 0.2], look: [0, -0.045, 0], fov: 42}, lt, {arrive: 0.04, push: 0.12, roll0: 5, shake: 0.002}), bg: {color: '#0C0F13'}}; },
  // that night: his door, the phone glowing; headlights come along the road
  night: (t, lt, C) => ({node: street(C, t), cam: mv({pos: [GX + 2.2, 1.75, -2.6], look: [DX + 0.1, 1.35, -8.7], fov: 34}, lt, {arrive: 0.06, push: 0.16}), bg: NIGHT_BG}),
  // the bus brakes at his gate, its door folds open
  bus: (t, lt, C) => ({node: street(C, t), cam: mv({pos: [GX + 5.0, 1.3, -3.2], look: [GX - 0.5, 1.9, BZ], fov: 52}, lt, {arrive: 0.04, push: 0.05, shake: near(t, [ev('busStop')], 0.2) ? 0.008 : 0}), bg: NIGHT_BG}),
  // "เต็มคัน": every window a green cap; the fans step down, signs up
  full: (t, lt, C) => ({node: street(C, t), cam: mv({pos: [GX + 3.5, 2.6, -5.2], look: [GX - 2.0, 1.7, -2.2], fov: 52}, lt, {arrive: 0.04, push: 0.05}), bg: NIGHT_BG}),
  // from the road, right of the fans' cluster: their backs and signs up, him in the doorway
  face: (t, lt, C) => ({node: street(C, t), cam: mv({pos: [GX + 1.9, 2.4, -3.3], look: [DX - 0.9, 1.35, -8.4], fov: 46}, lt, {arrive: 0, push: 0.08}), bg: NIGHT_BG}),
};
void Handcuffs; void cl;
