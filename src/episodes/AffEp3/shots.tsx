import React from 'react';
import * as THREE from 'three';
import {handTo} from '../../pov/acting/ik';
import {hash, hashStr} from '../../pov/lib/math';
import {ev, SHOTS, FPS, shotAt, lerp3, cl, lerp, pop} from './data';
import {Village} from '../AbsurdEp8/village';
import {body, ps, P, CamRig, mv, near, sm, V3, Cast, ShotOut, DAY, SKY, hand, hw, headFr} from '../lifekit/stage';
import {VillageLife} from '../lifekit/presets';
import {Bench} from '../lifekit/people';
import {Bush} from '../lifekit/props';
import {guy as guyAt, arm, add, GO, HP} from '../lifekit/acts';
import {Handcuffs} from '../AbsurdEp1/props';
import {Interro} from '../AbsurdEp1/sets';
import {PM} from '../AbsurdEp1/boxcast';
import {dir, touch, press} from '../AffEp2/shots';
import {SPY} from './cast';
import {Pose, Set3, Earphones, Mobile, Notes, Float, socket, longPts, shortPts, Fedora, Shades, Paper, Bin, BinLid, Branch, PH, HEAD_R, BASKET, ST_H, LAST, Torch, Lens, Board, UnitSign, Form, Stamper, Stand, Phone191} from './props';

export {CamRig};
/** affiliate EP3 คดีหูฟังมีสาย (wired half-in-ear earphones, 3.5 mm). He plugs them in on a park bench; the song reaches the bud before it reaches him:
 *  wiretapping (ดักฟัง). The intelligence unit, hidden all over the park, finds out it has a สาย (a wire = an informant), follows it to the mastermind (the
 *  phone), tries it as evidence (the use beat) and asks what this สาย costs: very cheap. Silence, then every hand goes to a phone. Since then nobody picks
 *  up 191. The rookie is the only one without, so he taps the basket. The earphones only carry sound.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  park  EP8 Village footpath (top 0.12). S(x, y, z) is measured from his seat on the bench: hands work at y ≈ 1.0, z ≈ 0.45, face y ≈ 1.25, z ≈ 0.15.
 *  unit  EP1 Interro: table top 0.76 at the origin (±0.75, ±0.425), the board on the −z wall, the lens on the +z side (that wall is left out).
 *
 *  TRAPS
 *  1. White buds vanish on the pale sky: they are framed against hair, suits, the phone or the teal wall.
 *  2. No price anywhere: the form has a stamp, the order page only the photo and a basket (rules 7 and 13).
 *  3. Every phone shows the 3.5 mm plug: the two other connectors need a setting before they play.
 *  4. The earphones are life size: close() moves the lens in on them.
 *  5. Motion blur averages inside a 30 fps frame: a hard switch (face, screen, light) reads ff(t) or sits on a cut (from), or it ghosts. */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t * FPS >= T(n).from - 1e-6;   // frames, not the rounded t0 (see shotAt)
const ff = (t: number) => Math.floor(t * FPS + 1e-6) / FPS;   // the 30 fps frame t is in
/** the framing (pos, look) moved towards pv, the thing to see */
const close = (pv: V3, pos: V3, look: V3, k: number) => ({pos: lerp3(pv, pos, k), look: lerp3(pv, look, k)});
/** guy(), with the idle clip restarted at the cut when it would loop inside the shot (a loop is a head snap; phase as in RbPerson drive) */
const guy: typeof guyAt = (C, id, x, z, yaw, t, o = {}) => { const d = C[id].dur[o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01')], s = shotAt(t); const p0 = (s.from / FPS + hash(hashStr(id) * 0.37) * d) % d; return guyAt(C, id, x, z, yaw, p0 + s.dur / FPS > d ? t + d - p0 + 1e-4 : t, o); };
const E = (x: number, y: number, z: number, o: THREE.EulerOrder = 'YXZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o));
const mix = (a: Pose, b: Pose, k: number): Pose => ({p: lerp3(a.p, b.p, k), q: a.q.clone().slerp(b.q, k)});
const at = (b: Pose, q: V3): V3 => { const v = new THREE.Vector3(...q).applyQuaternion(b.q); return [b.p[0] + v.x, b.p[1] + v.y, b.p[2] + v.z]; };

/** a bud sitting in an ear: the grille goes into the head, the stem hangs down, the L / R mark looks forward */
const inEar = (I: any, sd: 'L' | 'R'): Pose => { const s = sd === 'L' ? 1 : -1; const fr = headFr(I); fr.updateWorldMatrix(true, false); const z = new THREE.Vector3(-s, 0, 0.3).normalize(), y = new THREE.Vector3(0, 1, 0), x = y.clone().cross(z);
  const q = fr.getWorldQuaternion(new THREE.Quaternion()).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))); return {p: hw(I, [s * 13.4, 11.5, 3]), q}; };
/** hold a phone from behind: the wrist at its edge on the hand's own side, the fingers across its back */
const holdPhone = (I: any, sd: 'L' | 'R', ph: Pose, behind = 0.03) => { const s = sd === 'L' ? 1 : -1; const l = new THREE.Vector3(s, 0, 0).transformDirection(I.root.matrixWorld), n = new THREE.Vector3(0, 0, 1).applyQuaternion(ph.q), u = new THREE.Vector3(0, 1, 0).applyQuaternion(ph.q);
  hand(I, sd, [ph.p[0] + l.x * 0.1 - n.x * behind, ph.p[1] + l.y * 0.1 - n.y * behind - 0.015, ph.p[2] + l.z * 0.1 - n.z * behind], 'flat'); I.root.updateMatrixWorld(true); handTo(I, sd, dir(I, [-l.x, -l.y, -l.z]), dir(I, [u.x, u.y, u.z]), 1); };
/** pinch something small at w: the mitten comes from `back` (a direction away from it); `pole` = where the elbow goes when hand()'s own choice is in the way */
const pinch = (I: any, sd: 'L' | 'R', w: V3, back: V3, d = 0.115, pole?: V3) => { const b = new THREE.Vector3(...back).normalize(), h: V3 = [w[0] + b.x * d, w[1] + b.y * d, w[2] + b.z * d]; if (pole) arm(I, sd, h, 'cup', pole); else hand(I, sd, h, 'cup'); I.root.updateMatrixWorld(true); handTo(I, sd, dir(I, [-b.x, -b.y, -b.z]), null, 1); };

// =====================================================================================================
// PARK
// =====================================================================================================
const BN: V3 = [-3, 0.12, -5.15];
const S = (x: number, y: number, z: number): V3 => [BN[0] + x, BN[1] + y, BN[2] + z];
const park = (t: number) => <><Village clear={[-12.5, 4.5]} /><VillageLife t={t} traffic={false} dog={false} />{DAY(BN)}<Bench position={BN} />
  <Bush position={S(-1.25, 0, 0.1)} t={t} seed={3} flowers /><Bush position={S(1.3, 0, 0.05)} t={t} seed={8} flowers /></>;

const PH1: Pose = {p: S(0.03, 0.95, 0.5), q: E(-0.75, Math.PI, 0)};
const man1 = (C: Cast, t: number) => { const open = !from(t, 'plugin'), plug = from(t, 'plugin') && !from(t, 'enjoy'), enjoy = from(t, 'enjoy') && !from(t, 'first'), first = from(t, 'first') && !from(t, 'charge'), call = from(t, 'call'), ch = from(t, 'charge') && !call;
  const f = ff(t), pl = sm((t - ev('pull')) / 0.2), no = sm((t - ev('notice')) / 0.12), beat = enjoy || first ? (1 - no) * Math.sin((t - ev('song')) * 11) : 0; const held = S(-0.12, 1.15 + 0.004 * Math.sin(t * 5), 0.6);
  const face = call ? 'shout' : ch ? (f > ev('plate') - 0.1 ? 'shout' : f > ev('pull') + 0.1 ? 'angry' : 'wide') : first ? (f > ev('notice') + 0.06 ? 'wide' : 'closed') : enjoy ? (f > ev('song') + 0.1 ? 'closed' : 'wide') : 'half';
  const look = call ? S(0.5, 1.25, 1.5) : ch ? held : first ? lerp3(S(0.03 * beat, 1.2 + 0.1 * beat, 1.4), S(-0.8, 1.15, 0.5), no) : open ? S(-0.25, 1.15, 1.2) : plug ? PH1.p : S(0.03 * beat, 1.2 + 0.1 * beat, 1.4);
  const m = guy(C, 'nai', BN[0], BN[2], 0, t, {sit: true, y: BN[1], face, look, rx: 0.03 + 0.02 * beat}); m.w.updateMatrixWorld(true); const I = m.I;
  let ph = PH1, k = 1, out = 0; let L = inEar(I, 'L'), R = inEar(I, 'R'); let y = S(0, 0.88, 0.33), via: V3[] | undefined = [S(0.0, 0.76, 0.4)], viaL: V3[] | undefined = [S(0.13, 1.08, 0.3), S(0.11, 0.98, 0.35)], viaR: V3[] | undefined = [S(-0.13, 1.08, 0.3), S(-0.11, 0.98, 0.35)]; let pp: Pose | null = null; let ex: React.ReactNode = null;
  if (open) { const u = sm((t - ev('bud') + 0.55) / 0.5); R = mix({p: S(-0.24, 1.06, 0.42), q: E(0.1, 0.9, 0)}, R, u); pinch(I, 'R', at(R, [0, -0.015, 0]), [-0.75, -0.6, 0.25]); holdPhone(I, 'L', ph); pp = {p: S(-0.06, 0.66, 0.42), q: E(Math.PI, 0, 0)}; via = [S(-0.03, 0.78, 0.4)]; viaR = [lerp3(S(-0.19, 0.96, 0.39), viaR![0], u), lerp3(S(-0.1, 0.93, 0.35), viaR![1], u)]; }
  else if (plug) { const a = ev('plug'); k = sm((t - a + 0.1) / 0.1); out = 0.075 * (1 - sm((t - a + 0.36) / 0.27)); const so = socket(ph, k, out); holdPhone(I, 'L', ph); const bk = sm((t - a - 0.2) / 0.2); const g = at(so, [0, -0.022, 0]); pinch(I, 'R', lerp3(g, S(-0.2, 0.72, 0.4), bk), [-0.9, -0.25, -0.3]); }
  else if (enjoy || first) { holdPhone(I, 'L', ph); hand(I, 'R', S(-0.24, 0.62 + 0.012 * Math.max(0, beat), 0.36), 'flat'); }
  else if (ch) { ph = {p: S(0.2, 0.6, 0.42), q: E(-1.5, Math.PI, 0)}; R = mix(R, {p: held, q: E(0, 0.75, 0.06 * Math.sin(t * 22) * sm((t - ev('plate')) / 0.1))}, pl); pinch(I, 'R', at(R, [0, -0.037, 0]), [-0.55, -0.85, -0.1], 0.16); viaR = [S(-0.12, 0.95, 0.42)]; via = [S(0.08, 0.72, 0.45)];
    if (from(t, 'accuse')) touch(I, 'L', lerp3(S(0.22, 0.95, 0.45), add(held, [0.035, 0, 0]), sm((t - T('accuse').t0 + 0.12) / 0.14)), [0.9, -0.2, -0.2]); else hand(I, 'L', S(0.24, 0.64, 0.36), 'flat'); }
  else { const u = sm((t - ev('phoneUp') + 0.12) / 0.22); ph = mix({p: S(0.2, 0.75, 0.42), q: E(-1.2, Math.PI, 0)}, {p: hw(I, [14.6, 8, 5]), q: E(0, -1.75, 0.12)}, u); hand(I, 'L', add(ph.p, [0.03, -0.06, 0]), 'cup'); const h = S(-0.09, 1.07 + 0.006 * Math.sin(t * 6), 0.55); R = {p: h, q: E(0, 0.5, 0.08 * Math.sin(t * 7))}; L = {p: add(h, [0.045, -0.012, 0.012]), q: E(0, -0.4, -0.1 * Math.sin(t * 7 + 1))}; pinch(I, 'R', at(R, [0, -0.037, 0]), [-0.55, -0.85, -0.1], 0.16); y = add(h, [0.02, -0.28, -0.04]); viaL = []; viaR = []; via = [S(-0.08, 0.72, 0.4), S(0.14, 0.8, 0.36)]; }
  m.w.updateMatrixWorld(true); const e: Set3 = {L, R, y, plug: pp ?? socket(ph, k, out), k: pp ? 0 : k, via, viaL, viaR};
  // the notes step on whole frames: one moves its own width per frame, blurred it is five ghosts
  const run = first ? Math.max(0, f - ev('pulse')) * 1.5 : 0; const path = [...longPts(e).reverse(), ...shortPts(e, 'R').reverse().slice(1)];
  if (first) ex = <Notes pts={path} head={run} t={f} gap={0.085} size={0.05} off={[-0.012, 0, 0.02]} />; else if (enjoy && t > ev('song')) ex = <><Float p={hw(I, [18, 14, 4])} t={t} t0={ev('song')} /><Float p={hw(I, [-18, 14, 4])} t={t + 0.13} t0={ev('song')} /></>;
  return <><P o={m.w} /><Earphones {...e} /><Mobile {...ph} screen={!from(t, 'plugin') || (plug && f < ev('plug') + 0.03) ? 'off' : 'song'} t={t} />{ex}</>; };
const act1 = (C: Cast, t: number) => <>{park(t)}{man1(C, t)}</>;

/** an agent: felt hat and dark glasses; the rookie (6) has neither */
const agent = (C: Cast, t: number, i: number, x: number, z: number, yaw: number, o: GO & {lid?: boolean; pose?: (I: any) => void; kit?: (I: any) => React.ReactNode} = {}) => { const g = guy(C, SPY[i], x, z, yaw, t, o); g.w.updateMatrixWorld(true); o.pose?.(g.I); g.w.updateMatrixWorld(true); const fr = headFr(g.I);
  return <React.Fragment key={SPY[i]}><P o={g.w} />{i < 6 && <>{o.lid ? <BinLid fr={fr} /> : <Fedora fr={fr} />}<Shades fr={fr} /></>}{o.kit?.(g.I)}</React.Fragment>; };
/** the whole park is agents: two behind newspapers on his own bench, one in the bin, two in bushes, one behind the bench, the rookie with two branches */
const spies = (C: Cast, t: number) => { const u = (d: number) => cl(pop((t - ev('spies') - d) / 0.3), 0, 1.06); const l = S(0, 1.15, 0.3);
  const reader = (i: number, s: number) => { const k = u(i * 0.04); const p = S(s * 0.68, lerp(1.2, 0.84, k), 0.5); return agent(C, t, i, BN[0] + s * 0.68, BN[2], 0, {sit: true, y: BN[1], face: 'angry', look: lerp3(p, l, cl(k)), pose: (I) => { hand(I, 'L', add(p, [0.24, -0.04, -0.03]), 'fist'); hand(I, 'R', add(p, [-0.24, -0.04, -0.03]), 'fist'); }, kit: () => <Paper position={p} rotation={[-0.15 - 0.5 * k, 0, 0]} n={i} />}); };
  const inBush = (i: number, x: number, z: number, d: number, f: boolean) => { const k = u(d); const q = S(x, 0, z); return <React.Fragment key={'b' + i}><Bush position={[q[0], 0, q[2] + 0.1]} t={t} seed={i * 5} flowers={f} scale={1.05} />{agent(C, t, i, q[0], q[2], Math.atan2(-x, 0.3 - z) * 0.35, {y: lerp(-1.25, -0.52, k), face: 'angry', look: [q[0] - x * 0.6, 1.0, q[2] + 2]})}</React.Fragment>; };
  return <>{park(t)}{man1(C, t)}{reader(0, -1)}{reader(1, 1)}{inBush(2, -0.66, 1.3, 0.05, true)}{inBush(3, 0.7, 1.15, 0.09, false)}
    {agent(C, t, 4, BN[0] + 0.02, BN[2] - 0.42, 0, {y: lerp(-0.6, 0.3, u(0.12)), face: 'angry', look: S(0, 1.4, 2)})}
    <Bin position={[BN[0] + 0.42, 0, BN[2] + 2.15]} /><Bush position={[BN[0] - 0.38, -0.08, BN[2] + 2.5]} t={t} seed={31} flowers scale={0.95} />{agent(C, t, 5, BN[0] + 0.42, BN[2] + 2.15, -0.1, {y: lerp(-1.1, -0.62, u(0.02)), lid: true, face: 'angry', look: S(0.2, 1, 5), pose: (I) => { hand(I, 'L', [BN[0] + 0.6, 0.78, BN[2] + 2.3], 'cup'); hand(I, 'R', [BN[0] + 0.24, 0.78, BN[2] + 2.3], 'cup'); }})}
    {agent(C, t, 6, BN[0] - 0.38, BN[2] + 2.0, 0.1, {y: lerp(-0.9, -0.55, u(0.15)), face: 'wide', look: S(-0.2, 1, 5), pose: (I) => { hand(I, 'L', S(-0.16, 0.72, 2.28), 'fist'); hand(I, 'R', S(-0.6, 0.72, 2.28), 'fist'); }, kit: () => <><Branch position={S(-0.14, 0.74, 2.3)} rotation={[0, 0, -0.15 - 0.4 * u(0.15)]} /><Branch position={S(-0.62, 0.74, 2.3)} rotation={[0, 0, 0.15 + 0.4 * u(0.15)]} seed={4} /></>})}</>; };

// =====================================================================================================
// THE UNIT'S ROOM
// =====================================================================================================
const TT = 0.76, BDP: V3 = [0, 1.62, -1.96], UBG = {color: '#24302F'};
const room = (t: number, k = 1) => <><Interro t={t} swing={0.2} hideS chairs={false} clutter={false} lampUp={0.4} lamp={3.5} /><directionalLight position={[-1.2, 3, 4]} color="#FFF1DC" intensity={0.9} /><UnitSign position={[0, 2.42, -1.94]} /><Board position={BDP} k={k} /></>;
const Box: React.FC<{p: V3; s: V3}> = ({p, s}) => <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} material={PM('#B08A5A', 'aff3-evbox')} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
const chief = (C: Cast, t: number, x: number, z: number, yaw: number, o: GO & {pose?: (I: any) => void; kit?: (I: any) => React.ReactNode}) => { const g = guy(C, 'schief', x, z, yaw, t, o); g.w.updateMatrixWorld(true); o.pose?.(g.I); g.w.updateMatrixWorld(true); return <><P o={g.w} /><Fedora fr={headFr(g.I)} color="#8C744C" />{o.kit?.(g.I)}</>; };

const board = (C: Cast, t: number) => { const k = cl((t - ev('slap') + 0.1) / 0.1), off = sm((t - ev('slap') - 0.25) / 0.2); const h: V3 = [BDP[0] + LAST[0] + 0.13, BDP[1] + LAST[1] - 0.17, BDP[2] + 0.05 + 0.2 * (1 - k)];
  return <>{room(t, ff(t) < ev('slap') - 0.1 ? 0 : ff(t) < ev('slap') ? cl(k, 0.001, 0.999) : 1)}{chief(C, t, 0.66, -1.42, -2.0, {face: 'shout', look: [0.1, 1.5, -1.9], pose: (I) => hand(I, 'L', lerp3(add(h, [0.05, 0, 0.02]), [0.42, 1.25, -1.35], off), 'flat')})}</>; };

/** the cable snaps tight between his fists; the buds dangle from one of them */
const wire = (C: Cast, t: number) => { const k = cl(pop((t - ev('wire') + 0.06) / 0.22), 0, 1), a = t - ev('wire'); const g = lerp(0.12, 0.18, k), y = lerp(1.2, 1.27, k), z = -0.36; const sag = lerp(0.17, 0, k) + (a > 0 ? 0.012 * Math.exp(-a * 6) * Math.sin(a * 60) : 0); const sw = 0.12 * Math.sin(t * 6);
  const e: Set3 = {L: {p: [g - 0.045 + sw * 0.1, y - 0.135, z + 0.05], q: E(0, 0.5, Math.PI + sw)}, R: {p: [g - 0.085 + sw * 0.1, y - 0.16, z + 0.06], q: E(0, -0.4, Math.PI + sw)}, y: [g - 0.045, y, z + 0.045], plug: {p: [-g - 0.075, y, z + 0.045], q: E(0, 0, HP)}, k: 0, viaL: [], viaR: [], via: [0.4, 0, -0.5].map((u) => [u * g, y - sag * (1 - u * u * 1.6), z + 0.045] as V3)};
  return <>{room(t)}{chief(C, t, 0, -0.78, 0, {face: 'shout', look: lerp3([0, y, z], [0, 1.45, 1], sm(a / 0.15)), pose: (I) => { hand(I, 'L', [g + 0.05, y - 0.02, z - 0.06], 'fist'); hand(I, 'R', [-g - 0.05, y - 0.02, z - 0.06], 'fist'); }})}<Earphones {...e} />
    {([[0, -0.42, -1.15], [1, 0.44, -1.15], [6, -0.76, -0.9], [3, 0.78, -0.95]] as [number, number, number][]).map(([i, x, zz]) => agent(C, t, i, x, zz, -x * 0.4, {face: ff(t) > ev('wire') ? 'wide' : 'angry', look: [0, y, z], y: a > 0 ? 0.05 * Math.exp(-a * 5) * Math.abs(Math.sin(a * 14)) : 0}))}</>; };

// ---- along the cable on the table to the phone
const BOX: V3 = [0.3, TT, -0.02], BX: V3 = [0.24, 0.17, 0.1];
const onBox = (x: number): Pose => ({p: [x, TT + BX[1] + PH.w / 2 * 0.98, BOX[2]], q: E(-0.12, 0, -HP, 'XYZ')});
const laid = (): Set3 => ({L: {p: [-0.5, TT + HEAD_R, 0.1], q: E(0, 0.2, HP)}, R: {p: [-0.47, TT + HEAD_R, 0.0], q: E(0, -0.2, HP)}, y: [-0.22, TT + 0.004, 0.06], plug: socket(onBox(BOX[0]), 1), k: 1, viaL: [], viaR: [], via: [[-0.12, TT + 0.003, 0.1], [-0.02, TT + 0.003, 0.0], [0.07, TT + 0.003, 0.07], [0.13, TT + 0.02, 0.04]]});
const trailX = (t: number) => lerp(-0.44, 0.1, sm((t - ev('trail') + 0.2) / 1.0)) + 0.04 * (t - T('trail').t0);
const trail = (C: Cast, t: number) => { const x = trailX(t); const lp: V3 = [x, TT + 0.085, 0.16], lr: V3 = [-0.8, 0, Math.PI - 0.45]; const hd = new THREE.Vector3(0, -0.175, 0).applyEuler(new THREE.Euler(...lr));
  return <>{room(t)}<Earphones {...laid()} /><Box p={BOX} s={BX} /><Mobile {...onBox(BOX[0])} screen="wide" t={t} /><Lens position={lp} rotation={lr} r={0.06} />{chief(C, t, x + 0.12, -0.74, 0, {face: 'half', look: lp, rx: 0.28, pose: (I) => { hand(I, 'L', add(lp, [hd.x, hd.y, hd.z]), 'fist'); hand(I, 'R', [x - 0.25, 0.83, -0.3], 'flat'); }})}</>; };
const boss = (C: Cast, t: number) => { const ph = onBox(BOX[0]); const on = ff(t) > ev('boss') ? 1 : 0; const c = pop((t - ev('cuff') + 0.05) / 0.2);
  return <>{room(t)}<Earphones {...laid()} /><Box p={BOX} s={BX} /><Mobile {...ph} screen="wide" t={t} /><Handcuffs k={c} position={[BOX[0] + 0.045, TT + BX[1] + 0.02, 0.04]} rotation={[-0.1, 0, 0.08]} size={0.9} />
    {([[0, -0.08, -0.72], [5, 0.3, -0.84], [1, 0.68, -0.72]] as [number, number, number][]).map(([i, x, z], n) => { const h: V3 = [lerp(x, BOX[0], 0.25) + (n - 1) * 0.06, 1.23, -0.34]; return agent(C, t, i, x, z, (BOX[0] - x) * 0.8, {face: 'shout', look: ph.p, rx: 0.14, pose: (I) => hand(I, n ? 'R' : 'L', lerp3(add(h, [0, -0.25, 0]), h, sm((t - T('boss').t0) / 0.25)), 'fist'), kit: () => <Torch a={h} b={add(ph.p, [(n - 1) * 0.03, 0.02, 0])} on={on} />}); })}</>; };

// ---- the use beat: one bud each
const ears = (C: Cast, t: number) => { const u = sm((t - ev('ears') + 0.2) / 0.25), nod = from(t, 'nod'); const f = ff(t), b = sm((t - ev('ears') - 0.1) / 0.2) * Math.sin((t - ev('nod')) * 11), amp = nod ? 1 : 0.35; const ph = onBox(0.09);
  const one = (id: string, s: number, sd: 'L' | 'R') => { const x = s * 0.205; const g = guy(C, id, x, -0.72, -s * 0.12, t, {face: nod || f > ev('ears') + 0.35 ? 'closed' : f > ev('ears') - 0.075 ? 'wide' : 'half', look: [x * 0.8, 1.48 + 0.3 * amp * b, 0.6], rx: 0.04 + 0.035 * amp * b, y: -0.012 * amp * Math.max(0, b)}); g.w.updateMatrixWorld(true);
    const bud = mix({p: [s * 0.05, 1.22, -0.36], q: E(0, s * 0.6, 0)}, inEar(g.I, sd), u); const dn = sm((t - ev('ears') - 0.2) / 0.25); pinch(g.I, sd, lerp3(at(bud, [0, -0.033, 0]), [x - s * 0.035, 0.82, -0.22], dn), lerp3([s * 0.2, -0.9, 0.25], [s * 0.1, 0.25, -0.95], dn), 0.15, [s * 0.6, -1, 0.5]); hand(g.I, sd === 'L' ? 'R' : 'L', [x + s * 0.2, 0.84, -0.36], 'flat'); g.w.updateMatrixWorld(true); return {bud, w: g.w, I: g.I}; };
  const B = one('offB', -1, 'L'), D = one('offC', 1, 'R');
  const e: Set3 = {L: B.bud, R: D.bud, y: [0, 1.12, -0.4], plug: socket(ph, 1), k: 1, viaL: [lerp3([-0.02, 1.15, -0.37], [-0.07, 1.34, -0.46], u)], viaR: [lerp3([0.02, 1.15, -0.37], [0.07, 1.34, -0.46], u)], via: [[0, 0.98, -0.28], [-0.06, 0.82, -0.12]]};
  return <>{room(t)}<Box p={[0.09, TT, BOX[2]]} s={BX} /><Mobile {...ph} screen="wide" t={t} /><P o={B.w} /><P o={D.w} /><Earphones {...e} />{t > ev('ears') + 0.1 && <><Float p={hw(B.I, [2, 30, 4])} t={t} t0={ev('ears')} /><Float p={hw(D.I, [-2, 30, 4])} t={t + 0.2} t0={ev('ears')} /></>}
    {([[2, -0.52, -1.3], [4, 0.0, -1.4], [6, 0.52, -1.3]] as [number, number, number][]).map(([i, x, z]) => agent(C, t, i, x, z, -x * 0.4, {face: i === 6 ? 'wide' : 'half', look: [0, 1.45, -0.6], y: 0.12}))}</>; };

// ---- the questioning: the accused sits on its stand
const seated = (p: V3, yaw: number): Set3 => { const w = (x: number, y: number, z: number): V3 => [p[0] + Math.cos(yaw) * x + Math.sin(yaw) * z, p[1] + y, p[2] - Math.sin(yaw) * x + Math.cos(yaw) * z]; return {L: {p: w(0.042, ST_H + HEAD_R * 1.4, 0.012), q: E(0, yaw + 0.35, 0)}, R: {p: w(-0.042, ST_H + HEAD_R * 1.4, 0.012), q: E(0, yaw - 0.35, 0)}, y: w(0, 0.1, 0.03), plug: {p: w(-0.1, 0.006, 0.11), q: E(0, yaw, HP)}, k: 0, viaL: [], viaR: [], via: [w(0.02, 0.02, 0.06), w(0.04, 0.005, 0.11)]}; };
const lean = (C: Cast, t: number) => { const k = sm((t - ev('lean') + 0.12) / 0.3); const p: V3 = [-0.07, TT + BX[1], 0.1]; return <>{room(t)}<Box p={[p[0], TT, p[2]]} s={[0.24, BX[1], 0.2]} /><Stand position={p} /><Earphones {...seated(p, Math.PI)} />{chief(C, t, 0.03, lerp(-1.0, -0.78, k), 0, {face: 'angry', look: lerp3([0, 1.4, 0.5], [-0.05, 1.22, 0.1], k), rx: lerp(0, 0.13, k), pose: (I) => { hand(I, 'L', [0.3, 0.83, -0.3], 'flat'); hand(I, 'R', [-0.26, 0.83, -0.3], 'flat'); }})}{agent(C, t, 0, -0.5, -1.3, 0.2, {face: 'angry', look: p})}{agent(C, t, 6, 0.52, -1.3, -0.2, {face: 'wide', look: p})}</>; };
const FM: V3 = [0.1, TT + 0.17, 0.03], FR: V3 = [-0.16, -0.08, 0]; const onForm = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(...FR)); return [FM[0] + v.x, FM[1] + v.y, FM[2] + v.z]; };
const table = (t: number) => { const p: V3 = [-0.108, TT, 0.04]; return <><Stand position={p} /><Earphones {...seated(p, 0.1)} /><Form position={FM} rotation={FR} k={ff(t) < ev('stamp') ? 0 : 1} /></>; };
const form = (C: Cast, t: number) => { const tp = 0.03 * Math.abs(Math.sin((t - ev('form')) * 7)); const u = sm((t - ev('form') + 0.1) / 0.2); return <>{room(t)}{table(t)}{chief(C, t, 0.52, 0.02, -1.4, {face: 'angry', look: FM, rx: 0.08, pose: (I) => touch(I, 'L', lerp3([0.45, 1.05, 0.2], onForm(0.07, -0.058, 0.006 + tp), u), [0.8, 0.12, 0.45])})}{agent(C, t, 0, -0.3, -1.45, 0.15, {face: 'angry', look: FM})}{agent(C, t, 6, 0.14, -1.45, 0, {face: 'wide', look: FM})}</>; };
const stamp = (C: Cast, t: number) => { const a = t - ev('stamp'); const d = a < 0 ? 0.2 * (1 - Math.pow(cl((a + 0.14) / 0.14), 2)) : 0.22 * sm((a - 0.1) / 0.18), up = a > 0.1 ? 0.3 * sm((a - 0.1) / 0.3) : 0; const q = onForm(0.036 + up, -0.062 + up * 0.6, 0.004 + d);
  return <>{room(t)}{table(t)}<Stamper position={q} rotation={[FR[0], FR[1], 0.1]} />{chief(C, t, 0.52, 0.02, -1.45, {face: 'shout', look: FM, rx: 0.08, pose: (I) => hand(I, 'L', add(q, [0.1, 0.02, 0.08]), 'fist')})}</>; };

// ---- the whole unit round the table: silent, then every hand goes to a phone; later everyone has a pair but the rookie
const CROWD: [string, number, number, number][] = [['schief', 0, -0.8, 0], ['spy1', -0.36, -0.98, 0.03], ['spy2', 0.37, -1.0, 0.03], ['spy3', -0.66, -0.72, 0], ['spy7', 0.43, -0.58, 0], ['spy4', 0.76, -1.0, 0.05], ['spy5', -0.19, -1.42, 0.16], ['spy6', 0.2, -1.42, 0.16], ['offB', -0.6, -1.4, 0.14], ['offC', 0.6, -1.42, 0.16]];
const unit = (C: Cast, t: number, wear: boolean, only?: string[]) => CROWD.filter(([id]) => !only || only.includes(id)).map(([id, x0, z0, y0], i) => { const rk = id === 'spy7'; const [x, z] = only ? ({spy7: [0, -0.6], spy2: [-0.35, -0.74], spy4: [0.35, -0.74]} as any)[id] : [x0, z0];
  const u = wear ? 1 : sm((t - ev('phones') - (i % 4) * 0.03) / 0.22) * (rk ? 0 : 1); const b = wear && !rk ? Math.sin(t * 11 + (i % 2) * 0.5) : 0; const yaw = -x * 0.25; const up: V3 = [x + 0.02, (wear ? 1.08 : 1.2) + y0, z + 0.37];
  const look: V3 = rk ? (wear ? [x + 0.55 * cl(Math.sin(t * 4.5) * 3, -1, 1), 1.42, z + 0.75] : lerp3([0.15, 1.2, 0.7], [x - 0.8, 1.3, z + 0.4], sm((t - ev('phones') - 0.12) / 0.15))) : wear ? [x, 1.45 + y0 + 0.28 * b, z + 1.2] : lerp3([0, 0.95, 0.05], up, u);
  const g = guy(C, id, x, z, yaw, t, {y: y0 - 0.012 * Math.max(0, b), rx: 0.03 * b, look, face: rk ? (wear ? 'half' : 'wide') : wear ? 'closed' : ff(t) > ev('phones') + (i % 4) * 0.03 + 0.1 ? 'half' : 'wide'}); g.w.updateMatrixWorld(true);
  // the phone comes up from where his left hand hangs, the right hand from where it hangs
  const wr = (sd: string): V3 => { const v = g.I.bones[`Bip01_${sd}_Hand`].getWorldPosition(new THREE.Vector3()); return [v.x, v.y, v.z]; }; const ph: Pose = {p: lerp3(add(wr('L'), [-0.1, 0.015, 0.03]), up, u), q: E(-0.7, yaw + Math.PI, 0)}, bk: V3 = [-0.75, -0.2, -0.5], hr = wr('R'), on = u > 0 && (wear || ff(t) > ev('phones') + (i % 4) * 0.03);
  if (on) { holdPhone(g.I, 'L', ph); if (!wear) pinch(g.I, 'R', lerp3(add(hr, [0.122, 0.033, 0.081]), at(ph, [0, -0.04, 0.02 + 0.015 * Math.abs(Math.sin(t * 18 + i))]), u), bk, 0.15); } g.w.updateMatrixWorld(true); const fr = headFr(g.I); const spy = id.startsWith('spy') && !rk;
  const e: Set3 | null = wear && !rk ? {L: inEar(g.I, 'L'), R: inEar(g.I, 'R'), y: [x, 1.13 + y0, z + 0.25], plug: socket(ph, 1), k: 1, viaL: [[x + 0.13, 1.37 + y0, z + 0.19], [x + 0.11, 1.25 + y0, z + 0.25]], viaR: [[x - 0.13, 1.37 + y0, z + 0.19], [x - 0.11, 1.25 + y0, z + 0.25]], via: [[x, 0.96 + y0, z + 0.29]]} : null;
  return <React.Fragment key={id}><P o={g.w} />{spy && <><Fedora fr={fr} /><Shades fr={fr} /></>}{id === 'schief' && <Fedora fr={fr} color="#8C744C" />}{on && <Mobile {...ph} screen={wear ? 'song' : 'order'} t={t} />}{e && <Earphones {...e} />}{e && i % 2 === 0 && <Float p={hw(g.I, [0, 36, 4])} t={t + i * 0.17} t0={ev('since') - 2} n={3} />}</React.Fragment>; });
const ring = (C: Cast, t: number) => <>{room(t)}{unit(C, t, true)}<Box p={[0, TT, 0.2]} s={[0.3, 0.27, 0.24]} /><Phone191 position={[0, TT + 0.27, 0.2]} t={t} k={ff(t) > ev('ring') && (ff(t) - ev('ring')) % 0.75 < 0.5 ? 1 : 0} /></>;

// ---- the rookie
const RK: V3 = [0, 0, -0.6], PH2: Pose = {p: [0.02, 1.22, -0.1], q: E(-0.75, Math.PI, 0)};
const tap = (C: Cast, t: number) => { const d = press(t, ev('tap')); return <>{room(t)}{agent(C, t, 6, RK[0], RK[2], 0, {face: 'open', look: PH2.p, rx: 0.04, pose: (I) => { holdPhone(I, 'L', PH2, 0.1); touch(I, 'R', at(PH2, [BASKET[0], BASKET[1], BASKET[2] + 0.004 + d]), [-0.75, 0.1, -0.45]); }})}<Mobile {...PH2} screen="order" t={t} hit={Math.exp(-Math.pow((t - ev('tap') - 0.05) / 0.08, 2))} /></>; };
const show = (t: number) => sm((t - ev('mine') - 0.3) / 0.3);
const mine = (C: Cast, t: number) => { const k = show(t), b = Math.sin(t * 11) * (1 - 0.6 * k); const ph: Pose = {p: [0.1, 1.06, -0.22], q: E(-0.7, Math.PI, 0)}; const g = guy(C, 'spy7', RK[0], RK[2], 0, t, {face: ff(t) > ev('mine') + 0.45 ? 'open' : 'closed', look: [0, 1.46 + 0.25 * b, 0.8], rx: 0.03 * b}); g.w.updateMatrixWorld(true);
  const R = mix(inEar(g.I, 'R'), {p: [-0.032, 1.43 + 0.004 * Math.sin(t * 5), -0.02], q: E(0.05, 0.55 + 0.35 * Math.sin((t - ev('mine')) * 2.6), 0.05 * Math.sin(t * 4))}, k); holdPhone(g.I, 'L', ph); pinch(g.I, 'R', at(R, [0, lerp(-0.022, -0.039, k), 0]), lerp3([-0.6, -0.7, 0.3], [-0.35, -0.85, -0.4], k), lerp(0.15, 0.16, k)); g.w.updateMatrixWorld(true);
  const e: Set3 = {L: inEar(g.I, 'L'), R, y: [0, 1.12, -0.33], plug: socket(ph, 1), k: 1, viaL: [[0.13, 1.37, -0.41], [0.11, 1.25, -0.35]], viaR: [lerp3([-0.13, 1.37, -0.41], [-0.04, 1.29, -0.08], k), lerp3([-0.11, 1.25, -0.35], [-0.03, 1.18, -0.2], k)], via: [[0.02, 0.95, -0.3]]};
  return <>{room(t)}<P o={g.w} /><Mobile {...ph} screen="song" t={t} /><Earphones {...e} /><Float p={hw(g.I, [16, 22, 4])} t={t} t0={T('mine').t0 - 1} /></>; };

/** a shot that is not written yet: the man in the empty village, so the whole timeline renders */
const stub = (t: number, lt: number, C: Cast): ShotOut => { const w = body(C.nai, ps('nai', 0, 0, 0, t, {clip: 'idle_neutral_01'}), t);
  return {node: <><Village /><VillageLife t={t} traffic={false} dog={false} />{DAY()}<P o={w} /></>, cam: mv({pos: [0.6, 1.5, 3.2], look: [0, 1.3, 0], fov: 46}, lt, {arrive: 0.06, push: 0.06}), bg: SKY}; };
const WRITTEN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // frame 0: one bud is in, the other is on its way to his ear
  open: (t, lt, C) => ({node: act1(C, t), cam: mv({pos: S(-0.42, 1.28, 1.15), look: S(0.03, 1.16, 0.2), fov: 42}, lt, {arrive: 0, push: 0.08}), bg: SKY}),
  plugin: (t, lt, C) => ({node: act1(C, t), cam: mv({...close(S(0.02, 0.88, 0.47), S(0.0, 1.3, 0.3), S(0.01, 0.9, 0.46), 0.78), fov: 42}, lt, {arrive: 0.03, push: 0.1, shake: near(t, [ev('plug')], 0.08) ? 0.002 : 0}), bg: SKY}),
  enjoy: (t, lt, C) => ({node: act1(C, t), cam: mv({...close(S(0.05, 1.25, 0.25), S(0.5, 1.26, 1.3), S(0, 1.15, 0.2), 0.88), fov: 42}, lt, {arrive: 0.04, push: 0.1}), bg: SKY}),
  first: (t, lt, C) => ({node: act1(C, t), cam: mv({...close(S(-0.1, 1.15, 0.28), S(-0.9, 1.2, 1.02), S(-0.02, 1.1, 0.28), 0.9), fov: 44}, lt, {arrive: 0.04, push: 0.1}), bg: SKY}),
  charge: (t, lt, C) => ({node: act1(C, t), cam: mv({...close(S(-0.12, 1.15, 0.6), S(-0.12, 1.18, 1.28), S(-0.06, 1.13, 0.25), 0.8), fov: 44}, lt, {arrive: 0.04, push: 0.08}), bg: SKY}),
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); return {node: act1(C, t), cam: mv({pos: lerp3(S(-0.12, 1.15, 0.6), S(-0.2, 1.05, 1.0), 0.8), look: S(-0.06, 1.2, 0.25), fov: 58 - 6 * z}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: SKY}; },
  call: (t, lt, C) => ({node: act1(C, t), cam: mv({...close(S(-0.02, 1.12, 0.5), S(0.1, 1.24, 1.42), S(-0.04, 1.1, 0.15), 0.85), fov: 45}, lt, {arrive: 0.05, push: 0.1}), bg: SKY}),
  spies: (t, lt, C) => ({node: spies(C, t), cam: mv({pos: S(0.05, 1.75, 5.2), look: S(0, 0.75, 0.6), fov: 44}, lt, {arrive: 0.04, push: 0.1, shake: near(t, [ev('spies')], 0.12) ? 0.008 : 0}), bg: SKY}),
  board: (t, lt, C) => ({node: board(C, t), cam: mv({pos: [-0.08, 1.62, 0.4], look: [0.0, 1.68, -1.95], fov: 50}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('slap')], 0.1) ? 0.01 : 0}), bg: UBG}),
  wire: (t, lt, C) => ({node: wire(C, t), cam: mv({...close([0, 1.27, -0.36], [0.05, 1.38, 1.22], [0, 1.32, -0.5], 0.82), fov: 51 - 4 * sm((t - ev('wire')) / 0.15)}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('wire')], 0.12) ? 0.01 : 0}), bg: UBG}),
  // the lens follows the cable
  trail: (t, lt, C) => { const x = trailX(t); return {node: trail(C, t), cam: mv({...close([x, 0.78, 0.08], [x + 0.01, 1.16, 0.62], [x + 0.01, 0.8, 0.04], 0.8), fov: 46}, lt, {arrive: 0, push: 0.12}), bg: UBG}; },
  boss: (t, lt, C) => ({node: boss(C, t), cam: mv({pos: [0.24, 1.02, 1.15], look: [0.29, 1.13, -0.3], fov: 50}, lt, {arrive: 0.04, push: 0.1, shake: near(t, [ev('cuff')], 0.1) ? 0.006 : 0}), bg: UBG}),
  ears: (t, lt, C) => ({node: ears(C, t), cam: mv({pos: [0, 1.36, 0.85], look: [0, 1.32, -0.7], fov: 48}, lt, {arrive: 0.04, push: 0.07}), bg: UBG}),
  nod: (t, lt, C) => ({node: ears(C, t), cam: mv({...close([0, 1.42, -0.6], [0.18, 1.4, 0.5], [0, 1.4, -0.7], 0.92), fov: 46}, lt, {arrive: 0.03, push: 0.07}), bg: UBG}),
  lean: (t, lt, C) => ({node: lean(C, t), cam: mv({pos: lerp3([-0.07, 1.19, 0.1], [-0.16, 1.22, 0.92], 0.8), look: [0, 1.33, -0.5], fov: 50}, lt, {arrive: 0.04, push: 0.09}), bg: UBG}),
  form: (t, lt, C) => ({node: form(C, t), cam: mv({pos: [0.02, 1.04, 0.96], look: [0.028, 0.87, 0.0], fov: 50}, lt, {arrive: 0.03, push: 0.04}), bg: UBG}),
  stamp: (t, lt, C) => ({node: stamp(C, t), cam: mv({pos: [0.12, 1.0, 0.85], look: [0.13, 0.845, 0.0], fov: 46 - 4 * sm((t - ev('stamp')) / 0.15)}, lt, {arrive: 0.03, push: 0.06, shake: near(t, [ev('stamp')], 0.1) ? 0.008 : 0}), bg: UBG}),
  hush: (t, lt, C) => ({node: <>{room(t)}<Box p={[0, TT, 0.1]} s={[0.24, BX[1], 0.2]} /><Stand position={[0, TT + BX[1], 0.1]} /><Earphones {...seated([0, TT + BX[1], 0.1], 0)} />{unit(C, t, false)}</>, cam: mv({pos: [0, 1.5, 1.6], look: [0.02, 1.17, -0.6], fov: 50}, lt, {arrive: 0, push: 0.05}), bg: UBG}),
  since: (t, lt, C) => ({node: <>{room(t)}{unit(C, t, true)}</>, cam: mv({pos: [-0.25, 1.5, 1.3], look: [0.07, 1.3, -0.8], fov: 50}, lt, {arrive: 0.04, push: 0.08}), bg: UBG}),
  ring: (t, lt, C) => ({node: ring(C, t), cam: mv({pos: [0.08, 1.12, 1.28], look: [0.02, 1.16, -0.5], fov: 50}, lt, {arrive: 0.04, push: 0.07}), bg: UBG}),
  want: (t, lt, C) => ({node: <>{room(t)}{unit(C, t, true, ['spy7', 'spy2', 'spy4'])}</>, cam: mv({pos: [0, 1.46, 0.85], look: [0, 1.34, -0.6], fov: 48}, lt, {arrive: 0.04, push: 0.1}), bg: UBG}),
  tap: (t, lt, C) => ({node: tap(C, t), cam: mv({pos: [0.02, 1.6, -0.26], look: [0.01, 1.2, -0.11], fov: 42}, lt, {arrive: 0.03, push: 0.08}), bg: UBG}),
  mine: (t, lt, C) => { const k = show(t); return {node: mine(C, t), cam: mv({pos: [0.02 * (1 - k), 1.46, lerp(0.6, 0.38, k)], look: [0, lerp(1.43, 1.485, k), -0.5], fov: 44}, lt, {arrive: 0.02, push: 0.05}), bg: UBG}; },
};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = Object.fromEntries(SHOTS.map((s) => [s.name, WRITTEN[s.name] ?? stub]));
