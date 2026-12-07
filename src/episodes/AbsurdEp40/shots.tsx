import React from 'react';
import {ev, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Court} from '../AbsurdEp1/sets';
import {PoliceCar} from '../AbsurdEp7/props';
import {Phone} from '../AbsurdEp16/props';
import {CeilingFan} from '../lifekit/props';
import {bw, P, CamRig, hideProps, mv, near, sm, V3, Cast, ShotOut, hand, toward} from '../lifekit/stage';
import {CourtLife} from '../lifekit/presets';
import {HP, add, hash, guy, Judge} from '../lifekit/acts';
import {rot} from '../../pov/acting/ik';
import {M} from '../../pov/lib/tex';
import {COMPANY, GALLERY, PRESENTER} from './cast';
import {Gust, Swirl, wearBeanie, Beanie, Scarf, Sweat, Roof, WALL_Z, Poster, Mountain, DOI, onDoi, COLD, Summit, Cone, Paddle, Tester, WindBag, BAG_H, Forecast} from './props';

export {CamRig};
/** EP40 คดีลมหนาว. He waits for the cold wind in full winter clothes at 35°. It comes for one second, knocks his hat off and is gone: hit and run
 *  (ชนแล้วหนี). Patrol cars chase it up a mountain, flag it down and make it blow into a breath tester. It blows: the whole company is in the sky.
 *  It is bagged and cuffed; the judge opens the bag to look and ends up on the ceiling fan. Tomorrow: 36°. The wind is still at large.
 *  The wind only does what it does: it blows, and it does not stay.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT; +x is screen right for a lens on the +z side)
 *  roof    he stands at R0 facing +z; the washing line is behind him (z −1.55), the hut on the left carries the thermometer (−1.42) and later the
 *          poster (−1.9), both on WALL_Z. The wind crosses from −x to +x. His hat lands at HAT.
 *  doi     Mountain: the slope climbs towards −z, the road is DOI, onDoi(d) puts a car on it.
 *  summit  the road runs along z. The wind comes from −z and stops at SW. offB stands at (0.05, 0.6) facing it (−z); the company lines both sides.
 *          After it has blown: the inspector and offC hold the bag at BG.
 *  court   EP1 Court + the shared judge rig; the bag stands on his desk at CBAG. The fan he lands on is FAN.
 *  studio  Forecast wall at z −1.2; the presenter at x 0.78.
 *
 *  TRAPS OF THIS EPISODE
 *  1. The wind has no body: every shot it is in needs three witnesses (ribbons, leaves, something it moves).
 *  2. 35° is readable before it comes, drops while it is there and is back after: the thermometer is the proof of the hit and the run.
 *  3. The hat is on his head until `hatOff`, on the floor from `drop` to the call, and back on in the last two shots.
 *  4. The scarf streams only while it blows (blow()).
 *  5. "ทั้งกองร้อย": twelve and their officer, all in one frame on the ground first, then all in the air.
 *  6. The bag is see-through: the leaves inside show that it is occupied. It is limp after `burst`. */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t >= T(n).t0 - 1e-4;

// =====================================================================================================
// THE ROOF
// =====================================================================================================
const R0 = {x: 0.1, z: 0.5}, HAT: V3 = [0.95, 0.06, 1.35], V1 = 10;
const blow = (t: number) => from(t, 'poster') ? sm((t - ev('again')) / 0.15) * (1 - sm((t - ev('again') - 0.75) / 0.35)) : sm((t - ev('gust') + 0.12) / 0.14) * (1 - sm((t - ev('gone')) / 0.3));
const temp = (t: number) => { const b = from(t, 'poster') ? 36 : 35; const k = from(t, 'poster') ? sm((t - ev('again')) / 0.3) * (1 - sm((t - ev('again') - 0.8) / 0.4)) : sm((t - ev('gust')) / 0.35) * (1 - sm((t - ev('gone') - 0.05) / 0.45)); return b - 15 * k; };
const roof = (C: Cast, t: number) => { const end = from(t, 'poster'), b = blow(t); const call = from(t, 'call') && !end, chg = from(t, 'charge') && !end; const out: React.ReactNode[] = [];
  const hatOn = end || t < ev('hatOff'); const back = end ? sm((t - ev('late')) / 0.22) : 0;
  const gone = !end && t >= ev('gone'); const yaw = end ? lerp(0, 1.15, back) : chg ? (call ? 0.25 + 0.07 * Math.sin(t * 6.5) : 0.75) : gone ? 0.75 * sm((t - ev('gone') - 0.1) / 0.3) * (from(t, 'sad') ? 0 : 1) : 0;
  const face = end ? (t > ev('late') ? 'wide' : 'half') : call ? (t > ev('phoneUp') + 0.1 && Math.sin(t * 15) > 0 ? 'shout' : 'angry') : chg ? (t > ev('plate') - 0.1 ? 'shout' : 'angry') : from(t, 'sad') ? 'half' : gone ? 'wide' : b > 0.3 ? 'open' : 'closed';
  const look: V3 = end ? (back > 0 ? [5, 1.8, 2.5] : [0.1, 1.5, 5]) : call ? [1.4, 1.4, 5] : chg ? [4.2, 2.2, 4] : from(t, 'sad') ? [0.1, 1.15, 4] : gone ? [5, 1.7, 3] : b > 0.3 ? [-0.4, 1.75, 4] : [0.1, 1.95, 4];
  const m = guy(C, 'naiw', R0.x, R0.z, yaw, t, {face, look}); wearBeanie(m.I, hatOn);
  const x = R0.x, z = R0.z;
  if (call) { const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([x - 0.3, 1.0, z + 0.25], add(bw(m.I, 'Bip01_Head'), [-0.15, 0.07, 0.1]), k); hand(m.I, 'R', add(ph, [-0.04, -0.08, 0]), 'cup');
    hand(m.I, 'L', [x + 0.36, 1.28 + 0.08 * Math.sin(t * 12), z + 0.26], 'point'); out.push(<Phone key="ph" position={ph} rotation={[0, -0.9, 0.15]} />); }
  else if (chg) { const k = sm((t - ev('point') + 0.12) / 0.15); hand(m.I, 'L', lerp3([x + 0.35, 1.0, z + 0.2], toward([x + 0.14, 1.4, z - 0.1], [4.2, 2.3, 4], 0.54), k), k > 0.5 ? 'point' : 'flat'); }
  else if (end || from(t, 'sad')) { hand(m.I, 'L', [x + 0.32, 0.86, z + 0.1], 'open'); hand(m.I, 'R', [x - 0.32, 0.86, z + 0.1], 'open'); }
  else { const w = 0.03 * Math.sin(t * 5), dn = gone ? sm((t - ev('gone') - 0.15) / 0.35) : 0; hand(m.I, 'L', lerp3([x + 0.56, 1.42 + w, z + 0.2], [x + 0.34, 0.95, z + 0.15], dn), 'open'); hand(m.I, 'R', lerp3([x - 0.56, 1.42 - w, z + 0.2], [x - 0.34, 0.95, z + 0.15], dn), 'open'); }
  m.w.updateMatrixWorld(true); const nk = bw(m.I, 'Bip01_Neck');
  out.push(<P key="m" o={m.w} />, <Scarf key="sc" neck={[nk[0], nk[1] + 0.02, nk[2]]} yaw={yaw} blow={b} t={t} />); if (b < 0.4) out.push(<Sweat key="sw" I={m.I} t={t} n={end ? 9 : 7} />);
  if (!hatOn) { const u = cl((t - ev('hatOff')) / (ev('drop') - ev('hatOff'))); const p0: V3 = [x, 1.72, z]; const p = lerp3(p0, HAT, u); p[0] += 0.5 * Math.sin(Math.PI * u); p[1] += 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - u); out.push(<Beanie key="hat" position={p} rotation={[u * 0.35 + (1 - u) * u * 9, u * 2, u * 1.15 + (1 - u) * u * 14]} />); }
  const d = (end ? (t - ev('again')) : (t - ev('gust'))) * V1 + 4.2;
  if (!end || t > ev('again') - 0.45) out.push(<Gust key="g" path={[[-4.2, 1.35, 0.1], [-1.6, 1.5, 0.05], [0.4, 1.5, 0.85], [5.5, 2.1, 1.4]]} d={d} t={t} len={end ? 5 : 8} spread={0.75} n={16} w={0.06} leaves={20} />);
  if (end) { const u = Math.max(0, t - ev('rip')); const k = cl(u / 0.8); const pp: V3 = u <= 0 ? [-1.9, 1.62, WALL_Z + 0.012] : [-1.9 + 5.4 * k, 1.62 + 0.35 * Math.sin(k * 5) + 0.5 * k, WALL_Z + 0.02 + 2.3 * sm(k * 1.6)]; if (k < 1) out.push(<Poster key="po" position={pp} rotation={u <= 0 ? [0.012 * Math.sin(t * 4), 0, 0.012 * Math.sin(t * 3)] : [Math.sin(u * 9) * 0.7, u * 4, u * 5]} />); }
  return <Roof t={t} temp={temp(t)} blow={b}>{out}</Roof>; };

// =====================================================================================================
// THE CHASE · THE CHECKPOINT
// =====================================================================================================
const chase = (t: number) => { const w = from(t, 'doi'); const lead = w ? 27 + (t - T('doi').t0) * 11 : 19.5 + (t - T('cars').t0) * 9.5; const wind = w ? 43 + (t - T('doi').t0) * 17 : lead + 9;
  return {lead, node: <><Mountain t={t} />{[0, 1, 2].map((i) => { const a = onDoi(lead - i * 4.9); return <PoliceCar key={i} t={t} position={add(a.p, [0, 0.09 + 0.02 * Math.sin(t * 30 + i), 0])} yaw={a.yaw} pitch={a.pitch} seed={i} spin={-20} />; })}
    <Gust path={DOI.map((p) => add(p, [0, 1.5, 0]))} d={wind} t={t} len={9} spread={1.3} n={w ? 16 : 5} w={w ? 0.3 : 0.04} leaves={w ? 30 : 14} leaf={w ? 5 : 1} /></>}; };
const SW: V3 = [0, 0, -0.85], BG: V3 = [0, 0.02, -0.3];
const line = (i: number) => { const sd = i % 2 ? 1 : -1, r = Math.floor(i / 2); return {sd, x: sd * (1.2 + (r % 2) * 0.5), z: -0.35 - r * 0.62}; };
/** thrown up: rises, drifts outwards and tumbles from its own moment */
const thrown = (w: any, I: any, u: number, sd: number, i: number) => { if (u <= 0) return; w.position.x += sd * (hash(i * 3) * 1.5 - 0.95) * u; w.position.y += (3.9 + 2.8 * hash(i * 4.7)) * u + 0.6 * Math.sin(u * 3 + i) * u; w.position.z += (hash(i * 7) - 0.35) * 2.2 * u; w.rotation.z = sd * -(0.9 + hash(i) * 2.2) * u; w.rotation.x = (hash(i * 5) - 0.5) * 3.4 * u;
  const a = 2.1 + 0.5 * Math.sin(u * 19 + i); rot(I.bones.Bip01_R_UpperArm, 0, 0, 1, -a * Math.min(1, u * 5), I.root); rot(I.bones.Bip01_L_UpperArm, 0, 0, 1, a * Math.min(1, u * 5), I.root);
  const k = 0.7 * Math.sin(u * 14 + i) * Math.min(1, u * 4); rot(I.bones.Bip01_R_Thigh, 1, 0, 0, k, I.root); rot(I.bones.Bip01_L_Thigh, 1, 0, 0, -k, I.root); w.updateMatrixWorld(true); };
const check = (C: Cast, t: number) => { const out: React.ReactNode[] = []; const lift = t - ev('lift');
  if (from(t, 'bag')) { const fill = sm((t - ev('swoop') - 0.22) / (ev('sealed') - ev('swoop') - 0.22)); const jig = fill * 0.02 * Math.sin(t * 31); const up = 0.07 * fill + 0.27 * (1 - fill) + 0.03 * fill * Math.sin(t * 9); const neck: V3 = [BG[0] + jig, BG[1] + up + BAG_H * (0.72 + 0.28 * fill) * 0.95, BG[2]]; const shut = sm((t - ev('sealed')) / 0.12);
    [['insp', -1], ['offC', 1]].forEach(([id, sd]: any) => { const g = guy(C, id, sd * 0.62, BG[2] - 0.22, -sd * 0.75, t, {face: fill > 0.3 && shut < 1 ? 'shout' : 'angry', look: neck}); const o = lerp(0.3, 0.07, shut); hand(g.I, sd < 0 ? 'L' : 'R', add(neck, [sd * o, 0.0, 0.03]), 'fist'); hand(g.I, sd < 0 ? 'R' : 'L', from(t, 'cuff') && sd < 0 ? add(neck, [-0.1, -0.02, 0.2 + 0.18 * (1 - sm((t - ev('cuff') + 0.16) / 0.16))]) : lerp3(add(neck, [sd * 0.2, 0, 0.13]), add(neck, [sd * 0.5, -0.42, 0.22]), sm(fill * 2)), 'flat'); g.w.updateMatrixWorld(true); out.push(<P key={id} o={g.w} />); });
    out.push(<WindBag key="b" position={add(BG, [jig, up, 0])} rotation={[0, 0, jig]} fill={fill} t={t} open={1 - shut} cuff={pop((t - ev('cuff')) / 0.2)} />);
    if (t < ev('sealed') + 0.1) out.push(<Gust key="g" path={[[-3.4, 2.9, 0.6], [-1.1, 2.75, 0.1], [0, 2.1, -0.28], [0, 0.5, -0.3]]} d={(t - ev('swoop') + 0.2) * 9} t={t} len={3} spread={0.3 } n={14} w={0.05} leaves={18} />);
    return <><Summit t={t} gone={1} />{out}</>; }
  const stop = sm((t - T('halt').t0 + 0.1) / (ev('stopped') - T('halt').t0 + 0.1)); const s: V3 = [SW[0], 0, lerp(-13, SW[2], stop)]; const bl = sm((t - ev('blow')) / 0.35);
  // ---- the officer: the paddle, then the tester
  const g = guy(C, 'offB', 0.05, 0.6, Math.PI, t, {face: t > ev('blow') ? 'wide' : 'angry', look: [0, 1.4, -2]}); const lend = from(t, 'lend');
  if (lift <= 0) { if (!lend) { const k = sm((t - ev('halt') + 0.14) / 0.16); const p = lerp3([-0.34, 0.95, 0.4], [-0.36, 1.6, 0.3], k); hand(g.I, 'L', p, 'fist'); hand(g.I, 'R', [0.34, 1.3, 0.12], 'open'); out.push(<Paddle key="pd" position={add(p, [0, 0.02, 0])} rotation={[0, 0, 0.05 * Math.sin(t * 9)]} />); }
    else { const k = sm((t - ev('lend') + 0.16) / 0.2); const p = lerp3([0.2, 1.12, 0.3], [0.06, 1.36, 0.06], k); p[0] += bl * 0.004 * Math.sin(t * 38); p[1] += bl * 0.004 * Math.cos(t * 33); hand(g.I, 'R', add(p, [0.06, -0.1, 0.03]), 'fist'); hand(g.I, 'L', [-0.26, 1.0, 0.3], 'fist'); out.push(<Tester key="te" position={p} rotation={[-0.15, from(t, 'blow') ? -0.55 : 0, 0]} v={t < ev('blow') ? 0 : 999 * Math.pow(cl((t - ev('blow')) / (ev('over') - ev('blow'))), 2)} s={1.5} />); } g.w.updateMatrixWorld(true); }
  else thrown(g.w, g.I, lift - 0.04, -0.4, 31);
  out.push(<P key="offB" o={g.w} />);
  if (!from(t, 'blow') || from(t, 'fly')) COMPANY.forEach((id, i) => { const q = line(i); if (lend && !from(t, 'fly') && q.sd > 0) return; const h = guy(C, id, q.x, q.z, -q.sd * HP, t, {look: lift > -0.2 ? [0, 3, -1] : [0, 1.3, s[2]]}); thrown(h.w, h.I, lift - 0.02 - hash(i * 2.2) * 0.22, q.sd, i); out.push(<P key={id} o={h.w} />); });
  const fl = Math.max(0, lift); const cone = (i: number, x: number, z: number) => { const u = Math.max(0, fl - 0.05 * i); return <Cone key={'c' + i} position={[x + (x > 0 ? 0.7 : -0.7) * u, (5 + i) * u, z]} rotation={[u * 7, 0, u * 9]} />; };
  return <><Summit t={t} gone={cl(fl / 0.9)} />{[[-0.85, 1.1], [0.95, 1.0], [-0.8, 2.3], [0.9, 2.4]].map(([x, z], i) => cone(i, x, z))}
    <PoliceCar t={t} position={[-3.9 + fl * 1.5, 4.6 * Math.max(0, fl - 0.1), -3.9]} yaw={-1.1 + fl * 1.5} pitch={fl * 1.3} roll={fl * 0.8} seed={2} />
    <Swirl position={s} t={t} h={1.9 + 3.4 * bl * (lift > 0 ? 1 : 0.15)} r={0.42 + 0.22 * bl + 1.1 * cl(fl * 2)} speed={7 + 5 * bl} leaves={22} w={0.05 + 0.07 * cl(fl * 2)} leaf={1.2} />
    {bl > 0 && lift < 1.2 && <Gust path={[[0, 1.3, -1.6], [0.02, 1.4, 0.0], [0.1, 1.8, 2], [0.3, 4.5, 7]]} d={(t - ev('blow')) * 9} t={t} len={7} spread={0.35 + cl(fl * 2) * 0.9} n={18} w={0.05 + 0.05 * cl(fl * 2)} leaves={24} />}{out}</>; };

// =====================================================================================================
// THE COURT · THE FORECAST
// =====================================================================================================
const CBAG: V3 = [0.5, 1.98, -2.78], FAN: V3 = [1.8, 4.2, 0.8];
const Papers: React.FC<{t: number; t0: number}> = ({t, t0}) => { const u = t - t0; if (u < 0) return null; return <>{Array.from({length: 22}, (_, i) => { const h = (k: number) => hash(i * 3.3 + k); const p: V3 = [(h(1) - 0.5) * 0.8 + (h(2) - 0.5) * 3.4 * u, 2.0 + (1.2 + 2.4 * h(3)) * u - 1.1 * u * u, -2.9 + (h(4) - 0.2) * 2.6 * u]; return <mesh key={i} position={p} rotation={[u * (4 + 6 * h(5)), u * 5 * h(6), u * 7 * h(7)]} material={M('#F7F3E8', 0.9, 0, {side: 2} as any, 'ep40pp')} castShadow><planeGeometry args={[0.15, 0.21]} /></mesh>; })}</>; };
const court = (C: Cast, t: number) => { const u = t - ev('burst'); const fan = from(t, 'fan'); const un = sm((t - ev('untie') + 0.2) / 0.2); const s = 0.6; const neck = add(CBAG, [0, BAG_H * s * 0.95, 0]);
  const j = Judge(C, t, 999, {look: u > 0 ? [0.4, 3, 2] : neck, face: u > 0 ? 'shout' : 'half'}); const I = j.I; hideProps(I);   // both hands are on the bag: no gavel
  if (fan) { const g = guy(C, 'judge', 0, 0, 0, t, {face: 'wide'}); const a = t * 5.2; g.w.rotation.set(-HP, 0, a, 'YXZ'); g.w.rotation.set(HP, a, 0, 'YXZ'); g.w.position.set(FAN[0] - Math.sin(a) * 0.95, FAN[1] - 0.42, FAN[2] - Math.cos(a) * 0.95); rot(I.bones.Bip01_R_UpperArm, 0, 0, 1, -2.2, I.root); rot(I.bones.Bip01_L_UpperArm, 0, 0, 1, 2.2, I.root); g.w.updateMatrixWorld(true); }
  else if (u > 0) { const k = cl(u / 0.8); j.w.position.y += 2.6 * k; j.w.position.z -= 0.35 * k; j.w.position.x -= 0.5 * k; j.w.rotation.x = -1.2 * k; j.w.rotation.z = 2.2 * k; rot(I.bones.Bip01_R_UpperArm, 0, 0, 1, -1.9 * Math.min(1, u * 8), I.root); rot(I.bones.Bip01_L_UpperArm, 0, 0, 1, 2.1 * Math.min(1, u * 8), I.root); j.w.updateMatrixWorld(true); }
  else { hand(I, 'L', add(neck, [0.0, -0.02 + 0.1 * un, -0.05]), 'fist'); hand(I, 'R', add(neck, [-0.2 - 0.06 * un, -0.2, 0.12]), 'flat'); j.w.updateMatrixWorld(true); }
  const fill = u > 0 ? 1 - sm(u / 0.3) : 1;
  return <><Court t={t} />{fan ? <><P o={j.w} /><CeilingFan position={FAN} t={t} speed={0.9} /></> : j.node}<CourtLife t={t} C={C} ids={GALLERY} look={[0, 2.4, -3]} />
    <WindBag position={add(CBAG, [0.004 * Math.sin(t * 40) * fill, 0, 0])} fill={fill} t={t} s={s} open={u > 0 ? 1 : 0.5 * un} cuff={t < ev('untie') ? 1 : 0} />
    {u > -0.02 && !fan && <Gust path={[[0.5, 2.2, -2.8], [0.3, 2.9, -2.75], [0.1, 3.0, -1.5], [1.6, 3.7, 1.4], [1.9, 3.2, 4]]} d={(u + 0.03) * 9} t={t} len={4} spread={0.6} n={11} w={0.05} leaves={24} />}<Papers t={t} t0={ev('burst')} /></>; };
const studio = (C: Cast, t: number) => { const g = guy(C, PRESENTER, 0.78, -0.62, -0.25, t, {face: Math.sin(t * 14) > 0 ? 'talk' : 'open', look: [0.2, 1.5, 4]}); hand(g.I, 'R', [0.36, 1.46 + 0.03 * Math.sin(t * 5), -0.72], 'flat'); g.w.updateMatrixWorld(true);
  return <><Forecast t={t} k={pop((t - ev('hot')) / 0.3)} />{!from(t, 'hot') && <P o={g.w} />}</>; };

// =====================================================================================================
const RBG = {color: '#BFDCEB'}, IN = {color: '#2A2420'}, TV = {color: '#24344F'};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0: arms out, eyes closed, winter clothes, sweat
  open: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [0.42, 1.42, 2.55], look: [0.1, 1.38, 0.5], fov: 44}, lt, {arrive: 0.04, push: 0.07}), bg: RBG}),
  // the whole roof: 35°, nothing moves
  wait: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [-0.15, 1.5, 4.7], look: [-0.5, 1.4, -0.5], fov: 50}, lt, {arrive: 0.04, push: 0.1}), bg: RBG}),
  // it comes
  gust: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [0.0, 1.45, 3.7], look: [0.1, 1.5, -0.3], fov: 52}, lt, {arrive: 0.03, push: 0.07, shake: t > ev('gust') && t < ev('gone') ? 0.007 : 0}), bg: RBG}),
  // it is gone: the number climbs back
  gone: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [-0.3, 1.5, 4.2], look: [-0.62, 1.42, -0.5], fov: 52}, lt, {arrive: 0.02, push: 0.06}), bg: RBG}),
  sad: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [0.14, 1.5, 1.9], look: [0.1, 1.45, 0.5], fov: 38}, lt, {arrive: 0.02, push: 0.14}), bg: RBG}),
  charge: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [0.75, 1.2, 2.4], look: [0.28, 1.42, 0.5], fov: 48}, lt, {arrive: 0.02, push: 0.1}), bg: RBG}),
  // low, past the victim (his hat) to him; the plate drops
  accuse: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [1.45, 0.42, 3.75], look: [0.5, 1.28, 0.6], fov: 62 - 5 * sm((t - ev('plate')) / 0.17)}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: RBG}),
  call: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [-0.35, 1.45, 2.5], look: [0.08, 1.42, 0.5], fov: 42}, lt, {arrive: 0.05, push: 0.14}), bg: RBG}),
  // in front of the first car
  cars: (t, lt) => { const c = chase(t); const a = onDoi(c.lead + 6.6).p, b = onDoi(c.lead).p; return {node: c.node, cam: mv({pos: [a[0], a[1] + 1.5, a[2] + 1.6], look: [b[0], b[1] + 0.75, b[2]], fov: 56}, lt, {arrive: 0, push: 0, shake: 0.012}), bg: COLD}; },
  // the mountain: it goes up, they go after it
  doi: (t, lt) => ({node: chase(t).node, cam: mv({pos: [0.5, 5.5, 20], look: [0, 12.5, -14], fov: 52}, lt, {arrive: 0.03, push: 0.05}), bg: COLD}),
  // over his shoulder: the paddle goes up, it stops
  halt: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [-0.7, 1.75, 3.5], look: [-0.12, 1.4, -1.6], fov: 52}, lt, {arrive: 0.03, push: 0.07}), bg: COLD}),
  // the tester is held out to it
  lend: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [3.3, 1.45, -0.35], look: [0.0, 1.18, -0.16], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: COLD}),
  blow: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [-0.5, 1.52, 0.66], look: [0.03, 1.36, 0.04], fov: 46}, lt, {arrive: 0.02, push: 0.1, shake: t > ev('blow') ? 0.003 : 0}), bg: COLD}),
  // the company leaves
  fly: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [0.2, 1.1, 6.4], look: [0, lerp(1.9, 3.6, sm((t - ev('lift')) / 0.9)), -1.2], fov: 60}, lt, {arrive: 0.02, push: -0.05, shake: near(t, [ev('lift')], 0.5) ? 0.012 : 0}), bg: COLD}),
  sky: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [0.2, 1.0, 8.5], look: [0, 8.6, -1.2], fov: 66}, lt, {arrive: 0, push: -0.04, roll: 4}), bg: COLD}),
  bag: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [0.1, 1.5, 3.0], look: [0, 0.98, -0.4], fov: 50}, lt, {arrive: 0.03, push: 0.07, shake: near(t, [ev('sealed')], 0.12) ? 0.01 : 0}), bg: COLD}),
  cuff: (t, lt, C) => ({node: check(C, t), cam: mv({pos: [0.28, 1.62, 1.95], look: [0, 0.76, -0.3], fov: 46}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('cuff')], 0.1) ? 0.012 : 0}), bg: COLD}),
  judge: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.15, 2.35, -0.1], look: [0.3, 2.12, -3.2], fov: 41}, lt, {arrive: 0.04, push: 0.09}), bg: IN}),
  burst: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.3, 2.0, 1.2], look: [0, lerp(2.4, 2.75, sm((t - ev('burst')) / 0.5)), -3.2], fov: 46}, lt, {arrive: 0.02, push: 0.04, shake: near(t, [ev('burst')], 0.35) ? 0.014 : 0}), bg: IN}),
  // where he ended up
  fan: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [1.5, 1.7, 3.9], look: [1.8, 3.62, 0.8], fov: 50}, lt, {arrive: 0, push: 0.05}), bg: IN}),
  forecast: (t, lt, C) => ({node: studio(C, t), cam: mv({pos: [0.12, 1.5, 3.6], look: [0.08, 1.5, -1.1], fov: 52}, lt, {arrive: 0.03, push: 0.07}), bg: TV}),
  hot: (t, lt, C) => ({node: studio(C, t), cam: mv({pos: [-0.12, 1.62, 2.1], look: [-0.14, 1.78, -1.15], fov: 52}, lt, {arrive: 0.02, push: 0.06, shake: near(t, [ev('hot')], 0.1) ? 0.01 : 0}), bg: TV}),
  poster: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [-1.78, 1.6, 0.45], look: [-1.88, 1.54, WALL_Z], fov: 50}, lt, {arrive: 0.03, push: 0.07}), bg: RBG}),
  // he is still waiting; it comes back, takes its own poster, and he turns too late
  loose: (t, lt, C) => ({node: roof(C, t), cam: mv({pos: [-0.5, 1.5, 5.5], look: [-0.72, 1.45, -0.5], fov: 52}, lt, {arrive: 0.03, push: 0.05, shake: t > ev('again') && t < ev('again') + 0.7 ? 0.005 : 0}), bg: RBG}),
};
