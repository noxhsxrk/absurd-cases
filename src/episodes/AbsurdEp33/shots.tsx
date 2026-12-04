import React from 'react';
import * as THREE from 'three';
import {resetTurn} from '../../pov/acting/ik';
import {ev, SHOTS, lerp3, cl, lerp} from './data';
import {Court} from '../AbsurdEp1/sets';
import {Handcuffs, makeShield, makeGavel} from '../AbsurdEp1/props';
import {Kitchen} from '../AbsurdEp4/props';
import {Phone} from '../AbsurdEp16/props';
import {Fork} from '../AbsurdEp17/props';
import {ps, body, bw, hideProps, prop, P, CamRig, mv, near, sm, V3, Cast, ShotOut, hand, hw, strike} from '../lifekit/stage';
import {Puang, PG, itemLocal, Tag, Megaphone, DiningTable, Chair, TBL, Peg, Noodles, Bowl, setMid} from './props';

export {CamRig};
/** EP33 คดีตำเส้นพวง. He brings home one พวง of ตำเส้น and unrolls it on the kitchen table: four sets, four things in each, sixteen in all —
 *  an assembly of more than ten (มั่วสุม). He calls the police; riot police burst in, ring the table with shields, order the gathering to
 *  disperse through a megaphone, and cuff the whole พวง. In court the judge opens a set: inside, noodles (มีเส้น = has connections). Released.
 *  Closer (จ): free again — it swings on its wall peg while he eats a bowl of it. The พวง only lies there; every escalation is the people's.
 *  SELLING: the four sets (the real product photo) face the lens in pack / four / count / sixteen / home, clear of the caption band.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  kitchen EP4 Kitchen (x ±2.2, back wall z −2, door in the +x wall at z 0.25, the south wall hidden). Dining table at the origin, long side
 *          along z (x ±0.45, z −0.75…0.75, top 0.75). He sits at its north end at MAN (0, −1.0) facing +z on a chair. The พวง lies flat with
 *          its header top at FLAT0 (0, top, −0.52) and runs towards +z (header at his end, so the print reads upright from the south camera).
 *          Riot police come in through the door: cmd1 (megaphone, cuffs) to NE (0.62, −0.75) beside him; shields: cmd2 W, cmd3 SW, cmd4 E,
 *          cmd5 SE, each shield 0.32 m in front, facing the table; on `stomp` they step 0.12 m in. Wall peg at PEG (0.95, 1.78, −1.97).
 *  court   EP1 Court. Judge at (0, −3.25) seated (y 0.5). The cuffed พวง lies flat along +x on the bench desk (top y 1.5, z −3.15…−2.55),
 *          header at CB (−0.55, top, −2.83). Noodles come out of set 1 (x ≈ −0.1).
 *
 *  TRAPS OF THIS EPISODE
 *  1. "สี่ชุด": four sets visible in `four`; "สิบหก": sixteen numbered tags, 1–4 on set 1 in `count`, 5–16 in `sixteen`, all readable.
 *  2. The พวง's state comes from t only: held up rolled → laid flat → unrolled → tagged → cuffed (`cuff`) → lifted (`lift`) → on the bench →
 *     uncuffed (`unlock`) → on the wall peg with three sets (he cooked one: the bowl).
 *  3. Shields must read as a ring round the TABLE (high angle in `ring` / `disperse`), not a line.
 *  4. The cuff goes on the header corner nearest cmd1 (NE), so his arm is on the camera side in `cuff`.
 *  5. Megaphone bell points at the พวง, not at the man.
 *  6. The judge holds the noodles up at eye level in `eyes`; his gavel hand is the other one (R).
 *  7. Keep the header and tags above the caption band (73 % of the frame) in the top-down shots. */
void SHOTS;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const chewF = (t: number) => (Math.floor(t * 7) % 2 ? 'talk' : 'open');
const HOME_T = () => SHOTS.find((s) => s.name === 'home')!.t0;
/** a point in the พวง's local frame → world, for a พวง placed at `base` with pitch rx (−π/2 = flat) and then yaw */
const L2W = (base: V3, rx: number, yaw: number, p: V3): V3 => { const v = new THREE.Vector3(...p).applyEuler(new THREE.Euler(rx, 0, 0)).applyEuler(new THREE.Euler(0, yaw, 0)); return [base[0] + v.x, base[1] + v.y, base[2] + v.z]; };

// ---- people
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'run') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };

// =====================================================================================================
// KITCHEN
// =====================================================================================================
const TOP = TBL.h;
const MAN = {x: 0, z: -1.0};
const FLAT0: V3 = [0, TOP + 0.016, -0.52];
const HELD: V3 = [0, 1.19, -0.6];
const PEG: V3 = [0.95, 1.78, -1.97];
const FLAT = -Math.PI / 2;
/** the พวง on the kitchen table: where its header top is, its pitch, how open */
const strip = (t: number): {p: V3; rx: number; open: number} => {
  const lay = sm((t - ev('lay')) / 0.3), up = sm((t - ev('lift') + 0.05) / 0.35);
  const open = sm((t - ev('roll0')) / (ev('roll1') - ev('roll0')));
  const bob = t < ev('lay') ? 0.012 * Math.sin(t * 5) : 0;
  let p = lerp3(add(HELD, [0, bob, 0]), FLAT0, lay), rx = lerp(0, FLAT, lay);
  if (up > 0) { p = lerp3(FLAT0, [0.36, 1.62, -0.6], up); rx = lerp(FLAT, 0, up); }
  return {p, rx, open};
};
/** a header corner (local) → world for the current strip pose */
const hdrW = (t: number, local: V3) => { const s = strip(t); return L2W(s.p, s.rx, 0, local); };
const CUFF_L: V3 = [PG.w / 2 - 0.03, -0.035, 0.01];
/** tag n (1..16): the time it pops and where it stands */
const tagT = (n: number) => n <= 4 ? ev('tagA') + (n - 1) * 0.22 : ev('tagB') + (n - 5) * 0.065;
const tagP = (n: number, t: number): V3 => { const i = Math.floor((n - 1) / 4), j = (n - 1) % 4; const l = itemLocal(i, j, 0); const w = L2W(FLAT0, FLAT, 0, [l[0], l[1], PG.d / 2]);
  return t > ev('lift') - 0.05 ? [w[0], TOP, w[2]] : w; };
const Tags: React.FC<{t: number}> = ({t}) => <>{Array.from({length: 16}, (_, k) => k + 1).map((n) => <Tag key={n} n={n} position={tagP(n, t)} k={sm((t - tagT(n)) / 0.12)} s={n <= 4 ? 1.2 : 1.45} />)}</>;

const kitchenSet = (t: number) => <>
  <Kitchen t={t} door={sm((t - ev('door')) / 0.18)} light={0} hideS />
  <DiningTable position={[0, 0, 0]} /><Chair position={[MAN.x, 0, MAN.z - 0.02]} />
  <Peg position={PEG} />
  <pointLight position={[0.2, 2.5, 0.2]} color="#FFE9C8" intensity={2.2} distance={7} decay={1.3} />
  <hemisphereLight args={['#FFF2DE', '#5A4A3A', 0.9]} />
  <directionalLight position={[2, 3.5, 3]} color="#FFF1DA" intensity={0.9} />
</>;

/** the man at the table; o.phone / o.point override the hands; after HOME_T he eats a bowl of it */
const man = (C: Cast, t: number, o: {face?: string; look?: V3} = {}) => {
  const home = t >= HOME_T();
  const face = o.face ?? (home ? chewF(t) : t > ev('door') && t < ev('lift') + 1 ? 'wide' : t > P4() && t < ev('phoneUp') - 0.2 ? (t > ev('plate') - 0.1 ? 'shout' : 'angry') : 'open');
  const s0 = strip(t);
  const look = o.look ?? (home ? [0, 0.95, -0.55] as V3 : t > ev('phoneUp') && t < ev('door') ? [-0.6, 1.3, 0.3] as V3 : t > ev('door') && t < ev('ringSet') ? [2.0, 1.4, 0.3] as V3 : t > ev('megaUp') && t < ev('lift') + 0.6 ? [0.62, 1.55, -0.75] as V3 : t < ev('lay') ? add(HELD, [0, 0.05, 0]) : add(FLAT0, [0, 0, 0.35]));
  const m = guy(C, 'nai', MAN.x, MAN.z, 0, t, {sit: true, face, look});
  let ph: V3 | null = null, fork: {a: V3; b: V3; load: number} | null = null; let nd: V3 | null = null;
  const rest = () => { hand(m.I, 'L', [0.2, TOP + 0.04, -0.68], 'flat'); hand(m.I, 'R', [-0.2, TOP + 0.04, -0.68], 'flat'); };
  if (home) {
    const mouth = hw(m.I, [0, 6.5, 15]); const bowl: V3 = [0.02, TOP + 0.07, -0.62];
    hand(m.I, 'L', [0.17, TOP + 0.05, -0.62], 'cup');
    const k = Math.sin(((t - HOME_T()) % 1.1) / 1.1 * Math.PI) ** 2; const tip = lerp3(add(bowl, [0, 0.0, 0.02]), add(mouth, [0, -0.01, 0.04]), k);
    const grip = add(tip, [-0.06, -0.06, 0.1]); hand(m.I, 'R', grip, 'fist'); fork = {a: grip, b: tip, load: 0}; if (k > 0.15) nd = tip;
  } else if (t < ev('lay') + 0.3) {
    hand(m.I, 'L', L2W(s0.p, s0.rx, 0, [PG.w / 2 + 0.06, -PG.hd - 0.1, -0.02]), 'fist'); hand(m.I, 'R', L2W(s0.p, s0.rx, 0, [-PG.w / 2 - 0.06, -PG.hd - 0.1, -0.02]), 'fist');
  } else if (t < ev('roll1') + 0.2) {
    hand(m.I, 'L', L2W(s0.p, s0.rx, 0, [PG.w / 2 + 0.02, -0.06, 0.02]), 'flat');
    const reach = Math.min(0.42, 0.12 + 0.95 * s0.open); hand(m.I, 'R', L2W(s0.p, s0.rx, 0, [-0.04, -reach, 0.07]), 'flat');
  } else if (t > ev('phoneUp') - 0.2 && t < ev('door') + 0.3) {
    hand(m.I, 'L', [0.2, TOP + 0.04, -0.68], 'flat');
    const k = sm((t - ev('phoneUp')) / 0.25); ph = lerp3([-0.2, TOP + 0.05, -0.62], add(bw(m.I, 'Bip01_Head'), [-0.12, 0.1, 0.03]), k); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup');
  } else if (t > P4() - 0.1 && t < ev('phoneUp') - 0.2) {
    hand(m.I, 'L', [0.2, TOP + 0.04, -0.68], 'flat'); hand(m.I, 'R', add(FLAT0, [-0.1, 0.22, 0.22]), 'point');
  } else rest();
  m.w.updateMatrixWorld(true);
  return {...m, node: <><P o={m.w} />{ph && <Phone position={ph} rotation={[0, -1.4, 0.15]} />}{fork && <Fork a={fork.a} b={fork.b} />}{nd && <Noodles position={nd} L={0.1} sway={t * 6} />}</>};
};
const P4 = () => SHOTS.find((s) => s.name === 'charge')!.t0 + 0.1;

// ---- riot police: paths from the door, shields held in front
const DOOR: V3 = [2.7, 0, 0.25];
type Cop = {id: string; path: [number, number][]; end: [number, number]; delay: number; shield: boolean};
const COPS: Cop[] = [
  {id: 'cmd1', path: [[2.7, 0.25], [1.2, -0.5], [0.62, -0.75]], end: [0, -0.45], delay: 0.0, shield: false},
  {id: 'cmd4', path: [[2.7, 0.25], [0.95, 0.15]], end: [0, 0.15], delay: 0.12, shield: true},
  {id: 'cmd5', path: [[2.7, 0.25], [1.4, 1.3], [0.6, 1.3]], end: [0, 0.15], delay: 0.22, shield: true},
  {id: 'cmd3', path: [[2.7, 0.25], [1.4, 1.45], [-0.6, 1.3]], end: [0, 0.15], delay: 0.3, shield: true},
  {id: 'cmd2', path: [[2.7, 0.25], [1.3, 1.5], [-0.95, 1.4], [-0.95, 0.15]], end: [0, 0.15], delay: 0.36, shield: true},
];
const RUN = 3.6;
const copAt = (c: Cop, t: number) => {
  const segs = c.path.slice(1).map((q, i) => { const p = c.path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - ev('door') - 0.12 - c.delay) * RUN); const moving = d > 0 && d < tot; d = Math.min(d, tot);
  let acc = 0; for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1; const x = lerp(s.p[0], s.q[0], k), z = lerp(s.p[1], s.q[1], k);
      const fin = Math.atan2(c.end[0] - x, c.end[1] - z); const yaw = moving ? Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]) : fin;
      const st = c.shield ? sm((t - ev('stomp')) / 0.12) * 0.12 : 0; return {x: x + Math.sin(fin) * st, z: z + Math.cos(fin) * st, yaw, moving, odo: d}; } acc += s.l; }
  return {x: c.path[0][0], z: c.path[0][1], yaw: 0, moving: false, odo: 0};
};
const shields: THREE.Object3D[] = [];
const shieldObj = (i: number) => shields[i] ??= (() => { const g = new THREE.Group(); const m = makeShield(); m.scale.setScalar(0.01); g.add(m); return g; })();
const police = (C: Cast, t: number) => {
  if (t < ev('door') || t >= HOME_T()) return null;
  return <>{COPS.map((c, i) => { const a = copAt(c, t); if (a.odo <= 0 && t < ev('door') + 0.1) return null;
    const isLead = c.id === 'cmd1'; const mega = isLead && t > ev('megaUp') && t < ev('cuff') - 0.45;
    const g = guy(C, c.id, a.x, a.z, a.yaw, t, {moving: a.moving, odo: a.odo, face: mega ? 'shout' : 'angry', look: isLead ? add(FLAT0, [0, 0.1, 0.1]) : [0, 0.9, 0.15]});
    const f: V3 = [Math.sin(a.yaw), 0, Math.cos(a.yaw)], r: V3 = [Math.cos(a.yaw), 0, -Math.sin(a.yaw)];
    let extra: React.ReactNode = null;
    if (c.shield) {
      const sc: V3 = [a.x + f[0] * 0.34, 0.98, a.z + f[2] * 0.34]; const o = shieldObj(i); o.position.set(...sc); o.rotation.set(0, a.yaw, 0);
      hand(g.I, 'L', add(sc, [-f[0] * 0.05 + r[0] * 0.08, 0.02, -f[2] * 0.05 + r[2] * 0.08]), 'fist');
      hand(g.I, 'R', add(sc, [-f[0] * 0.05 - r[0] * 0.1, -0.12, -f[2] * 0.05 - r[2] * 0.1]), 'fist');
      g.w.updateMatrixWorld(true); extra = <primitive object={o} />;
    } else if (isLead) {
      if (mega) { const hd = bw(g.I, 'Bip01_Head'); const gp = add(hd, [f[0] * 0.13, 0.02, f[2] * 0.13]); hand(g.I, 'R', add(gp, [0, -0.02, 0]), 'fist');
        g.w.updateMatrixWorld(true); extra = <group position={gp} rotation={[0, a.yaw, 0]}><Megaphone position={[0, 0, 0]} rotation={[0.3, 0, 0]} /></group>; }
      else if (t > ev('cuff') - 0.45 && t < ev('lift') - 0.1) { hand(g.I, 'R', add(hdrW(t, CUFF_L), [0.02, 0.04, 0.0]), 'fist'); g.w.updateMatrixWorld(true); }
      else if (t >= ev('lift') - 0.1) { hand(g.I, 'R', add(hdrW(t, CUFF_L), [0.0, 0.05, 0.0]), 'fist'); g.w.updateMatrixWorld(true); }
    }
    return <React.Fragment key={c.id}><P o={g.w} />{extra}</React.Fragment>; })}</>;
};

const kitchen = (C: Cast, t: number, o: {face?: string; look?: V3} = {}) => {
  const home = t >= HOME_T(); const m = man(C, t, o); const s = strip(t);
  const cuffed = t > ev('cuff') - 0.02;
  const swing = 0.1 * Math.sin((t - HOME_T()) * 3.2) * Math.exp(-(t - HOME_T()) * 0.35) + 0.015 * Math.sin(t * 1.7);
  return <>{kitchenSet(t)}{m.node}
    {home ? <><Puang position={add(PEG, [0, -0.005, 0.03])} rotation={[0, 0, swing]} gone={1} /><Bowl position={[0.02, TOP, -0.62]} eaten={cl((t - HOME_T()) / 5)} /></>
      : <><Puang position={s.p} rotation={[s.rx, 0, 0]} open={t < ev('roll0') ? 0 : s.open} /><Tags t={t} />
        {cuffed && <Handcuffs k={sm((t - ev('cuff')) / 0.08)} position={hdrW(t, CUFF_L)} rotation={t > ev('lift') - 0.1 ? [0, 0, 0.5] : [-Math.PI / 2, 0, 0.5]} size={1.6} />}</>}
    {police(C, t)}</>;
};

// =====================================================================================================
// COURT
// =====================================================================================================
const CB: V3 = [-0.55, 1.5 + 0.016, -2.83];
const CYAW = Math.PI / 2;
const cw = (p: V3) => L2W(CB, FLAT, CYAW, p);
const BLOCK: V3 = [0.42, 1.5, -2.98];
const court = (C: Cast, t: number) => {
  const I = C.judge; hideProps(I); resetTurn(I);
  const pulled = t > ev('pull') - 0.2;
  const face = t > ev('gavel') - 0.1 && t < ev('gavel') + 0.35 ? 'shout' : t > ev('pull') + 0.5 && t < ev('gavel') - 0.3 ? 'half' : 'angry';
  const pinch0 = cw([0.02, setMid(1), PG.d / 2]);
  const s = ps('judge', 0, -3.25, 0, t, {poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01', face, lookW: pulled && t < ev('gavel') - 0.2 ? add(pinch0, [0, 0.45, 0.05]) : add(CB, [0.45, 0, 0])});
  const w = body(I, s, t, 0.5);
  prop(I, 'gavel', 'Bip01_R_Hand', makeGavel, [8, 0, 0], [0, Math.PI / 2, 0]);
  const lift = strike(t, ev('gavel'), 0.3);
  const head = bw(I, 'Bip01_Head');
  const up = sm((t - ev('pull')) / 0.45);
  const pinch = t < ev('peek') ? null : lerp3(add(pinch0, [0, 0.03, 0]), [pinch0[0] - 0.02, head[1] + 0.02, head[2] + 0.32], up);
  if (pinch) hand(I, 'L', add(pinch, [0, 0.03, -0.02]), 'claw');
  hand(I, 'R', lerp3(add(BLOCK, [-0.05, 0.13, 0.06]), add(BLOCK, [-0.12, 0.45, -0.05]), lift), 'fist');
  w.updateMatrixWorld(true);
  const unl = t - ev('unlock'); const cuffP = cw(CUFF_L);
  const cuffs = unl < 0 ? <Handcuffs k={1} position={cuffP} rotation={[-Math.PI / 2, 0, 0.5 + CYAW]} size={1.6} />
    : unl < 0.7 ? <Handcuffs k={1 - 0.6 * sm(unl / 0.1)} position={add(cuffP, [0.12 * unl, 0.5 * unl - 1.6 * unl * unl, 0.25 * unl])} rotation={[-Math.PI / 2 + 6 * unl, 0, 0.5 + CYAW + 4 * unl]} size={1.6} /> : null;
  const hop = near(t, [ev('unlock')], 0.25) ? 0.02 * Math.sin((t - ev('unlock')) / 0.25 * Math.PI) : 0;
  return <><Court t={t} /><P o={w} />
    <group position={[0, hop, 0]}><group position={CB} rotation={[0, CYAW, 0]}><Puang position={[0, 0, 0]} rotation={[FLAT, 0, 0]} /></group></group>
    <mesh position={add(BLOCK, [0, 0.02, 0])} castShadow><cylinderGeometry args={[0.07, 0.08, 0.04, 14]} /><meshStandardMaterial color="#5A3019" roughness={0.5} /></mesh>
    {pinch && <Noodles position={pinch} L={0.28 * (0.4 + 0.6 * up)} sway={t * 4} />}
    {cuffs}</>;
};
const COURT_BG = {color: '#E7DCC6'};

// =====================================================================================================
const F0 = FLAT0;
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU, mid-action from frame 0: at his kitchen table he holds up one พวง, still rolled
  open: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.18, 1.42, 0.5], look: [0, 1.24, -0.8], fov: 48}, lt, {arrive: 0.05, push: 0.1})}),
  // ECU: the header — ตำเส้นพวง
  pack: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(HELD, [0.05, 0.0, 0.72]), look: add(HELD, [0, -0.1, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.1})}),
  // he lays it down and pushes the roll: it unrolls towards us
  unroll: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.75, 1.55, 1.05], look: [0, 0.8, -0.15], fov: 50}, lt, {arrive: 0.04, push: 0.15})}),
  // top-down: four sets
  four: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0, 2.35, 0.62], look: [0, TOP, 0.22], fov: 48}, lt, {arrive: 0.03, push: 0.16})}),
  // closer on set 1: tags 1–4 pop on the noodles, the chilli, the pork rind, the bottle
  count: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0, 1.32, 0.02], look: add(F0, [0, 0, 0.24]), fov: 40}, lt, {arrive: 0.04, push: 0.08})}),
  // top-down, the whole พวง: 5–16 pop down the line
  sixteen: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.03, 2.4, 0.66], look: [0, TOP, 0.22], fov: 46}, lt, {arrive: 0.03, push: 0.14})}),
  // his face: that's an assembly
  charge: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.2, 1.45, 0.05], look: [0, 1.33, -1.0], fov: 46}, lt, {arrive: 0.05, push: 0.12})}),
  // low over the tagged พวง, his finger in; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: kitchen(C, t), cam: mv({pos: [0.32, 1.02, 0.72], look: [0, 0.98, -0.5], fov: 54 - 6 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call
  call: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.55, 1.36, -0.22], look: [-0.06, 1.32, -1.0], fov: 48}, lt, {arrive: 0.05, push: 0.1})}),
  // the door flies open: riot police pour in
  raid: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-1.55, 1.6, -1.55], look: [1.6, 1.15, 0.45], fov: 58}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('door')], 0.12) ? 0.012 : 0})}),
  // high: shields ring the table
  ring: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.25, 3.2, 2.3], look: [0, 0.7, 0.05], fov: 52}, lt, {arrive: 0.03, push: 0.05})}),
  // the megaphone, at the พวง
  mega: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.6, 2.05, 1.0], look: [0.3, 1.2, -0.5], fov: 54}, lt, {arrive: 0.05, push: 0.12})}),
  // disperse: the shields stomp in one step
  disperse: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.05, 3.0, 1.35], look: [0, 0.75, 0.12], fov: 54}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('stomp')], 0.12) ? 0.012 : 0})}),
  // ECU: the cuff snaps on the header
  cuff: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: add(F0, [0.28, 0.42, 0.38]), look: add(F0, [0.07, 0, 0.06]), fov: 40}, lt, {arrive: 0.04, push: 0.15, shake: near(t, [ev('cuff')], 0.12) ? 0.012 : 0})}),
  // he lifts it by the cuff: the whole พวง dangles
  lift: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.45, 1.45, 0.85], look: [0.3, 1.25, -0.55], fov: 50}, lt, {arrive: 0, push: 0.08})}),
  // frontal, the institution: the judge, the cuffed พวง on the bench; he opens a set
  court: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.1, 2.35, -1.15], look: [0, 1.55, -3.0], fov: 42}, lt, {arrive: 0.06, push: 0.2}), bg: COURT_BG}),
  // ECU: noodles come up out of the set
  noodle: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.12, 1.72, -1.95], look: [-0.12, 1.72, -2.85], fov: 40}, lt, {arrive: 0.04, push: 0.1}), bg: COURT_BG}),
  // the judge, the noodles at eye level: it has เส้น
  eyes: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.22, 1.92, -1.8], look: [-0.06, 1.88, -3.15], fov: 40}, lt, {arrive: 0.04, push: 0.12}), bg: COURT_BG}),
  // the gavel
  gavel: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.95, 1.8, -1.55], look: [0.15, 1.6, -3.0], fov: 46}, lt, {arrive: 0.04, push: 0.16, shake: near(t, [ev('gavel')], 0.12) ? 0.012 : 0}), bg: COURT_BG}),
  // ECU: the cuffs spring off the header
  free: (t, lt, C) => ({node: court(C, t), cam: mv({pos: add(CB, [0.25, 0.38, 0.42]), look: add(CB, [0.1, 0.02, 0]), fov: 40}, lt, {arrive: 0.04, push: 0.1}), bg: COURT_BG}),
  // home: it swings on its peg, free
  home: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.45, 1.45, -0.75], look: [0.95, 1.4, -1.97], fov: 44}, lt, {arrive: 0.04, push: 0.08})}),
  // he eats a bowl of it
  bowl: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.25, 1.32, 0.35], look: [0, 0.98, -0.8], fov: 48}, lt, {arrive: 0.04, push: 0.1})}),
  // ECU: noodles on the fork
  slurp: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [0.3, 1.3, -0.1], look: [0, 1.12, -0.7], fov: 42}, lt, {arrive: 0.04, push: 0.1})}),
  // wide: him eating, the พวง on the wall behind
  final: (t, lt, C) => ({node: kitchen(C, t), cam: mv({pos: [-0.55, 1.55, 1.85], look: [0.35, 1.2, -1.2], fov: 50}, lt, {arrive: 0, push: 0.1})}),
};
void [cl, Bowl];
