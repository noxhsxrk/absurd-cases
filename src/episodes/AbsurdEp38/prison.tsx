import React from 'react';
import {ev, lerp3, lerp, cl} from './data';
import {bw, P, mv, near, sm, V3, Cast, ShotOut, hand} from '../lifekit/stage';
import {M, MB} from '../../pov/lib/tex';
import {INMATES} from './cast';
import {Lamp, Cable, Throw, sheets, aim, Evidence, EVR, ET, ADP, DarkCell, CEL, CRT, Crate38, LampCuff} from './props';
import {HP, S, add, T, from, is, guy, lie, arm} from './bedroom';

/** EP38, second half.
 *  evidence room  Evidence (3.4 × 2.8, no south wall): the lamp on the table aims at the north wall and ceiling; the inspector (+x; at the table's end in the close shots) works the plug, offC
 *                 stands at −x, both behind the table, facing us, so the sea comes up behind and over them.
 *  corridor       z > 1.6, outside the steel door of the dark cell (room 31).
 *  dark cell      DarkCell (3 × 3): the lamp on its crate near the north wall aims at the door wall and the ceiling; every lens is on the north side. */
// ---- evidence room
const ER = sheets(EVR.w, EVR.d, EVR.h, 'cnwe'); const EL: V3 = [-0.12, ET, 0.02], EY = Math.PI, ETL = 0.8;
const evid = (C: Cast, t: number) => { const on = t < ev('off') ? 1 : sm((t - ev('replug')) / 0.14) * (1 + 0.3 * Math.exp(-Math.max(0, t - ev('replug')) * 7)); const a = aim(EL, EY, ETL, S);
  const out1 = sm((t - ev('off') + 0.05) / 0.16), in1 = sm((t - ev('replug') + 0.3) / 0.3); const pull = out1 * (1 - in1); const plug: V3 = [ADP[0] + 0.034 + 0.13 * pull, ADP[1] + 0.05 * pull, ADP[2]];
  const wide = is(t, 'gone') || is(t, 'back'), back = is(t, 'back'); const hold = !back;
  const gi = guy(C, 'insp', wide ? 0.42 : 0.5, wide ? -0.52 : -0.14, wide ? 0.05 : -HP, t, {face: back ? 'wide' : is(t, 'gone') ? 'angry' : 'half', look: back ? [0.1, 2.6, 0.6] : is(t, 'gone') ? [Math.sin(t * 5) * 1.6, 2.0, 1.5] : wide ? plug : [-2, 1.75, -0.14], y: wide ? 0 : -0.08});
  if (hold) hand(gi.I, 'L', wide ? [0.66, 1.18, -0.2] : add(plug, [0.055, 0.015, -0.01]), 'fist'); else hand(gi.I, 'L', [0.68, 1.5, -0.2], 'open'); gi.w.updateMatrixWorld(true);
  const gc = guy(C, 'offC', wide ? -0.42 : -0.72, -0.55, -0.05, t, {face: back ? 'wide' : 'half', look: back ? [-0.2, 2.6, 0.5] : is(t, 'gone') ? [-Math.sin(t * 5) * 1.6, 2.1, 1.5] : EL});
  if (back) hand(gc.I, 'R', [-0.62, 1.72, -0.2], 'point'); gc.w.updateMatrixWorld(true);
  return <><Evidence lit={lerp(0.16, 0.2, on)} /><Lamp position={EL} yaw={EY} tilt={ETL} on={Math.min(1, on)} s={S}><LampCuff k={1} /></Lamp>
    <Cable a={add(EL, [0.05, 0.03, 0.05])} b={wide && pull > 0.5 ? [0.66, 1.18, -0.16] : plug} dir={[-1, 0, 0]} floor={ET + 0.014} bow={0.1} />
    <P o={gi.w} /><P o={gc.w} /><Throw o={a.o} d={a.d} t={t} k={on * 0.95} on={ER} len={1.5} glow={[0, 1.5, 0.5]} gi={1.1} />
    <pointLight position={[0, 1.5, 1.5]} color="#E8ECF6" intensity={0.95} distance={4} decay={1.1} /></>; };

// ---- the corridor outside the dark cell
const Hall: React.FC<{door: number; leak: number; t: number}> = ({door, leak, t}) => <>
  <mesh rotation={[-HP, 0, 0]} position={[0, -0.002, 4]} material={M('#80847E', 0.9)} receiveShadow><planeGeometry args={[16, 6]} /></mesh>
  {[-1, 1].map((s) => <React.Fragment key={s}><mesh position={[s * 4.5, 1.35, 1.55]} material={M('#9AA19B', 0.9)} receiveShadow><boxGeometry args={[6, 2.7, 0.1]} /></mesh><mesh position={[s * 1.15, 1.35, 1.63]} material={M('#6C726D', 0.8)}><boxGeometry args={[0.1, 2.7, 0.06]} /></mesh></React.Fragment>)}
  <mesh rotation={[HP, 0, 0]} position={[0, 2.75, 4]} material={M('#8A908B', 0.9)}><planeGeometry args={[16, 6]} /></mesh><mesh position={[0, 1.4, 7]} rotation={[0, Math.PI, 0]} material={M('#737973', 0.9)}><planeGeometry args={[16, 2.8]} /></mesh>
  <mesh position={[0.2, 2.72, 3.2]} material={MB('#F4F8FF')}><boxGeometry args={[1.2, 0.03, 0.14]} /></mesh>
  <pointLight position={[0.2, 2.4, 3.4]} color="#E4EEFA" intensity={2.4} distance={7} decay={1.3} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} /><hemisphereLight args={['#E6EEF6', '#4A4E52', 0.6]} />
  {leak > 0 && <>{([[0, 0.012, 1.0, 0.024], [0.508, 1.02, 0.016, 2.04], [-0.508, 1.02, 0.016, 2.04], [0, 2.056, 1.03, 0.016]] as number[][]).map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 1.64]} material={MB('#58C4FF')}><planeGeometry args={[w, h]} /></mesh>)}
    <pointLight position={[0, 0.25, 1.95]} color={Math.sin(t * 4) > 0 ? '#4FB8FF' : '#62D8D0'} intensity={1.6 * leak} distance={2.6} decay={1.3} /></>}
  <mesh position={[0, 1.02, 1.49]} material={MB('#06080D')}><planeGeometry args={[1, 2.05]} /></mesh>{/* no light at all in there */}
  <DarkCell door={door} lit={0.12} /></>;
const Pillow: React.FC<{p: V3; yaw: number; c?: string}> = ({p, yaw, c = '#F2EEE2'}) => <group position={p} rotation={[0, yaw, 0]}><mesh material={M(c, 0.95)} castShadow scale={[0.22, 0.15, 0.085]}><sphereGeometry args={[1, 14, 10]} /></mesh></group>;
/** an inmate hugging his pillow */
const withPillow = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: Parameters<typeof guy>[6]) => { const g = guy(C, id, x, z, yaw, t, o); const c = bw(g.I, 'Bip01_Spine1'); const f: V3 = [Math.sin(yaw), 0, Math.cos(yaw)], l: V3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const p: V3 = [c[0] + f[0] * 0.23, c[1] - 0.08, c[2] + f[2] * 0.23]; const at = (s: number, y: number): V3 => [p[0] + l[0] * s + f[0] * 0.09, p[1] + y, p[2] + l[2] * s + f[2] * 0.09]; hand(g.I, 'L', at(0.09, -0.03), 'flat'); hand(g.I, 'R', at(-0.09, 0.03), 'flat'); g.w.updateMatrixWorld(true);
  return {g, node: <React.Fragment key={id}><P o={g.w} /><Pillow p={p} yaw={yaw} /></React.Fragment>}; };
const hall = (C: Cast, t: number) => { const q = from(t, 'queue'); const out: React.ReactNode[] = [];
  if (!q) { const l: V3 = [0.6, 1.16 + 0.008 * Math.sin(t * 4), 2.92]; const g = guy(C, 'offB', 0.64, 2.55, -0.12, t, {face: 'angry', look: [0.6, 1.5, 5]}); hand(g.I, 'L', add(l, [0.1, 0.06, -0.01]), 'cup'); hand(g.I, 'R', add(l, [-0.1, 0.06, -0.01]), 'cup'); g.w.updateMatrixWorld(true);
    out.push(<P key="g" o={g.w} />, <Lamp key="l" position={l} yaw={0} tilt={0.5} on={0} s={S}><LampCuff k={1} /></Lamp>); }
  else INMATES.forEach((id, i) => { const x = 0.3 + i * 0.44, z = 2.12 + (i % 2) * 0.16; const kn = i === 0; const r = withPillow(C, id, x, z, kn ? -HP - 0.75 : -HP + 0.12, t, {face: i % 2 ? 'open' : 'wide', look: kn ? [0, 1.5, 1.6] : [-0.6, 1.5, 2.3]});
    if (kn) { const k = Math.max(0, Math.sin((t - ev('knock')) * 22)); hand(r.g.I, 'R', [0.12, 1.5, 1.69 + 0.09 * k], 'fist'); r.g.w.updateMatrixWorld(true); } out.push(r.node); });
  return <><Hall t={t} door={q ? 0 : 0.95 * sm((t - ev('set')) / 0.5)} leak={q ? 1 : 0} />{out}</>; };

// ---- inside
const CR = sheets(CEL.w, CEL.d, CEL.h, 'cwes'), CY = 0.12, CT = 0.62;
const cell = (C: Cast, t: number) => { const dark = is(t, 'dark'), mi = is(t, 'movein'), lying = from(t, 'want'); const a = aim(CRT, CY, CT, S); const on = sm((t - ev('bloom') + 0.1) / 0.18) * (1 + 0.3 * Math.exp(-Math.max(0, t - ev('bloom')) * 6));
  const door = dark ? 0.8 * (1 - cl((t - T('dark').t0) / (ev('shut') - T('dark').t0)) ** 2) : mi ? sm((t - T('movein').t0 + 0.12) / 0.2) : 0; const out: React.ReactNode[] = [];
  if (mi) INMATES.forEach((id, i) => { const t0 = T('movein').t0 - 0.35 + i * 0.12, u = cl((t - t0) / 0.75), e = 1 - (1 - u) * (1 - u); const to: [number, number] = [[-0.3, 0.1], [0.34, 0.2], [0.0, 0.6], [-0.62, 0.7], [0.66, 0.78]][i] as any; const x = lerp(0.05 * (i % 2 ? 1 : -1), to[0], e), z = lerp(2.5, to[1], e);
    out.push(withPillow(C, id, x, z, Math.PI, t, {face: 'wide', look: [x * 0.5, 2.7, z - 0.7], ...(u < 1 ? {moving: true, odo: e * 2.2} : {})}).node); });
  if (lying) [...INMATES.slice(0, 3), 'offB', ...INMATES.slice(3)].forEach((id, i) => { const x = -1.12 + i * 0.45; const g = lie(C, id, x, -0.28, Math.PI, t, 0.17, 'open'); if (i === 1 || i === 4) { arm(g.I, i === 1 ? 'R' : 'L', [x + 0.05, 1.0 + 0.03 * Math.sin(t * 5), 0.85], 'point', [0.3, 0, -1]); g.w.updateMatrixWorld(true); }
    out.push(<React.Fragment key={id}><P o={g.w} /><mesh position={[x, 0.07, 1.22]} scale={[0.21, 0.07, 0.14]} material={M('#F2EEE2', 0.95)} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh></React.Fragment>); });
  return <><DarkCell door={door} lit={dark ? 0.75 * door : mi ? 0.22 * door : 0.04} />{door > 0.005 && <mesh position={[0, 1.3, 3.4]} rotation={[0, Math.PI, 0]} material={MB('#8494A0')}><planeGeometry args={[5, 3.2]} /></mesh>}<Crate38 /><Lamp position={CRT} yaw={CY} tilt={CT} on={Math.min(1, on)} s={S} /><Cable a={add(CRT, [-0.05, 0.03, -0.03])} b={[-0.2, 0.05, -1.46]} dir={[0, 0, -1]} floor={0} />{out}
    <Throw o={a.o} d={a.d} t={t} k={on * (mi ? 0.9 : 1)} on={mi ? CR.slice(0, 1).concat(CR.slice(2)) : CR} len={1.9} glow={[0, 1.5, 0.2]} gi={1.2} />
    {(mi || lying) && <pointLight position={[0.2, 1.5, -1.2]} color="#DCE6FA" intensity={is(t, 'want') ? 1.1 : 0.8} distance={4} decay={1.1} />}
    {is(t, 'basket') && <pointLight position={[0.75, 0.95, -1.35]} color="#FFF0DA" intensity={0.8} distance={1.6} decay={1.2} />}</>; };

const DBG = {color: '#0A0D16'}, HBG = {color: '#4A504C'};
export const PRISON_SHOTS: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // table height: the lamp, the evidence card, the plug in his fist
  unplug: (t, lt, C) => ({node: evid(C, t), cam: mv({pos: [0.06, 1.06, 1.12], look: [0.06, 0.97, -0.05], fov: 55}, lt, {arrive: 0.03, push: 0.08}), bg: DBG}),
  // nothing on the wall behind them
  gone: (t, lt, C) => ({node: evid(C, t), cam: mv({pos: [0, 1.3, 2.3], look: [0, 1.22, -0.6], fov: 56}, lt, {arrive: 0.03, push: 0.05}), bg: DBG}),
  plug: (t, lt, C) => ({node: evid(C, t), cam: mv({pos: [0.06, 1.05, 1.1], look: [0.06, 0.98, -0.05], fov: 54}, lt, {arrive: 0.03, push: 0.1}), bg: DBG}),
  // the same frame as `gone`, with all of it back
  back: (t, lt, C) => ({node: evid(C, t), cam: mv({pos: [0, 1.3, 2.3], look: [0, 1.22, -0.6], fov: 56}, lt, {arrive: 0, push: 0.07}), bg: DBG}),
  solitary: (t, lt, C) => ({node: hall(C, t), cam: mv({pos: [0.3, 1.4, 4.75], look: [0.24, 1.3, 2.2], fov: 52}, lt, {arrive: 0.04, push: 0.08}), bg: HBG}),
  // from behind the lamp: the steel door shuts, black, then the sea
  dark: (t, lt, C) => ({node: cell(C, t), cam: mv({pos: [0.1, 0.62, -1.46], look: [-0.06, 0.95, 0.6], fov: 74}, lt, {arrive: 0.02, push: 0.05, shake: near(t, [ev('shut')], 0.12) ? 0.014 : 0}), bg: DBG}),
  // five of them with their pillows at the door, blue light round its edges
  queue: (t, lt, C) => ({node: hall(C, t), cam: mv({pos: [-1.6, 1.8, 4.9], look: [0.9, 1.12, 2.0], fov: 54}, lt, {arrive: 0.04, push: 0.08}), bg: HBG}),
  movein: (t, lt, C) => ({node: cell(C, t), cam: mv({pos: [0.2, 0.95, -1.46], look: [0, 1.38, 0.6], fov: 78}, lt, {arrive: 0, push: 0.05}), bg: DBG}),
  // all of them on the floor, the guard in the middle
  want: (t, lt, C) => ({node: cell(C, t), cam: mv({pos: [-0.35, 1.5, -1.44], look: [0.02, 1.1, 0.9], fov: 84}, lt, {arrive: 0.04, push: 0.06}), bg: DBG}),
  // the lamp, its sea turning behind it
  basket: (t, lt, C) => ({node: cell(C, t), cam: mv({pos: [0.3 - 0.07 * lt, 0.55, -1.4], look: [0.0, 0.6, -0.6], fov: 62}, lt, {arrive: 0.03, push: 0.03}), bg: DBG}),
};
