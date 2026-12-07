import React from 'react';
import * as THREE from 'three';
import {resetTurn, rot, ik, fingers} from '../../pov/acting/ik';
import {ev, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Bedroom, BED_TOP, Court} from '../AbsurdEp1/sets';
import {Handcuffs, makeGavel} from '../AbsurdEp1/props';
import {Phone} from '../AbsurdEp16/props';
import {Carton} from '../AbsurdEp32/props';
import {ps, body, bw, hideProps, prop, P, CamRig, mv, strike, wobble, near, sm, V, V3, Cast, ShotOut, hand, loc, toward} from '../lifekit/stage';
import {BedroomLife, CourtLife} from '../lifekit/presets';
import {M} from '../../pov/lib/tex';
import {SWAT, GALLERY} from './cast';
import {Shirt, COLORS, Hanger, HANG, SleeveCuffs, BookingWall, HOOK, OrderPhone, Living, SOFA_Y, TABLE_Y} from './props';

export {CamRig};
/** EP37 คดีเสื้อคอวี (selling episode: เสื้อยืดคอวีผู้หญิง SENDAI, white, size S). He buys his wife a shirt; she hugs the shirt and not him:
 *  adultery (เป็นชู้). He calls the police; four commandos storm the bedroom and catch it in bed, cuff it by the sleeves, book it ("คอวี
 *  ไซซ์เอส" over the listing's own size chart), the officer who frisks it cannot put it down, the court orders the three of them to live
 *  together, that night she orders every colour, and he gets the sofa — then orders one for himself. The shirt only does what it does:
 *  it is soft and she will not let go.
 *  SELLING: the shirt faces the lens in `open` (frame 0), `give`, `hug`, `accuse`, `caught` (from above), `cuff`/`sleeve`, `mug`/`size`
 *  (with the size chart), `three`, `colors` (all twelve), `want`, `basket` (last 2.5 s, swaying). All clear of the caption band.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT; +x is screen right for a lens on the +z side)
 *  bedroom EP1 Bedroom (x ±2.1, z ±2.2; bed x ±0.8, z −2.2…−0.1, top 0.56; door on the east wall at z 1.2), south wall hidden.
 *          By day he stands at M0 and she at W0, 0.68 m apart (a 9:16 lens holds about ±0.55 m at 2.5 m). From `call` she is in bed
 *          (x −0.42) with the shirt on the blanket beside her at BEDSH and he phones at MC; the commandos run in through the door to
 *          S_AT round the bed; from `cuff` cmd1 holds the shirt up at CUP and cmd2 brings the cuffs from the +x side.
 *  station BookingWall: the shirt on a hanger on HOOK, the booking board (header + size chart) above it. offB frisks it from (0.3, −0.76).
 *  court   EP1 Court + EP30's judge rig. The shirt hangs from a stand on the dock at DOCK, facing the bench (−z); he and she stand
 *          either side of it at x ±0.52, facing the bench.
 *  night   the same bedroom, lamp on: she at x −0.5 with her phone, the shirt in the middle at NSH (tucked in), he on the edge at x 0.66
 *          with no blanket. From `colors` he is gone and twelve shirts (COLORS) lie in a 3 × 4 grid GRIDC where he was.
 *  living  Living: the sofa along z; he lies on it head to −z (`sofa`), then sits facing +x with the parcel on the table at PAR.
 *
 *  TRAPS OF THIS EPISODE
 *  1. The shirt is a flat cut-out: keep its face (or back) to the lens; on the bed it is shot from above with the ceiling off.
 *  2. White on white: on the bed it lies on the blue blanket, never on the sheet; on her it sits on a terracotta top.
 *  3. "ครบทุกสี" must be countable: twelve, the listing's swatches, 3 × 4, none hidden under her.
 *  4. The arm that acts is on the lens side (cmd2 cuffs with his LEFT; in court she touches it with her RIGHT).
 *  5. The last frame: he holds his own up in front of his chest, his eyes over the collar; nothing important under y ≈ 0.55 m there.
 *  6. Borrowed: EP1 Bedroom/Court/Handcuffs/gavel, EP16 Phone, EP32 Carton, EP30 judge rig, lifekit BedroomLife/CourtLife. */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const HP = Math.PI / 2;
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t >= T(n).t0 - 1e-4;   // this shot or a later one
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const qDir = (d: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d).normalize());
/** a point given in the frame of an upright thing turned by yaw (x = its left-to-right, z = out of its face) → world */
const on = (p: V3, yaw: number, x: number, y: number, z: number): V3 => [p[0] + Math.cos(yaw) * x + Math.sin(yaw) * z, p[1] + y, p[2] - Math.sin(yaw) * x + Math.cos(yaw) * z];
const BLUE = '#5E8FA6';

// ---- people: every drawn person comes through here
type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean; moving?: boolean; odo?: number; loco?: string};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => { const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'), ...(o.face ? {face: o.face} : {}), ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}), ...(o.moving ? {moving: true, odo: o.odo ?? 0, loco: (o.loco ?? 'walk') as any} : {})}), t, o.y ?? 0, o.rx ?? 0);
  return {I, w}; };
/** on their back, head towards −z when yaw is 0 (EP11's rig) */
const lie = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, y: number, o: {face?: string; look?: V3} = {}) => { const I = C[id]; hideProps(I);
  const w = body(I, ps(id, x, z, yaw, t, {clip: 'idle_neutral_01', face: o.face ?? 'closed', ...(o.look ? {lookW: o.look} : {})}), t, y, -HP); resetTurn(I); return {I, w}; };
/** an arm of someone lying down: the default elbow pole of hand() is for a standing body */
const arm = (I: any, sd: 'L' | 'R', to: V3, shape: string, pole: V3) => { fingers(I, sd, shape as any, 1); ik(I, sd, loc(I, to), V(...pole), 1); };
const walk = (path: [number, number][], t: number, t0: number, v: number) => {
  const segs = path.slice(1).map((q, i) => { const p = path[i]; return {p, q, l: Math.hypot(q[0] - p[0], q[1] - p[1])}; }); const tot = segs.reduce((a, s) => a + s.l, 0);
  let d = Math.max(0, (t - t0) * v); const moving = d > 0 && d < tot; d = Math.min(d, tot);
  let acc = 0; for (const s of segs) { if (d <= acc + s.l || s === segs[segs.length - 1]) { const k = s.l ? (d - acc) / s.l : 1;
    return {x: lerp(s.p[0], s.q[0], k), z: lerp(s.p[1], s.q[1], k), yaw: Math.atan2(s.q[0] - s.p[0], s.q[1] - s.p[1]), moving, odo: d}; } acc += s.l; }
  return {x: path[0][0], z: path[0][1], yaw: 0, moving: false, odo: 0};
};

// =====================================================================================================
// THE BEDROOM BY DAY: the gift, the hug, the charge, the call, the raid, the cuffs
// =====================================================================================================
const M0 = {x: 0.34, z: 0.95}, W0 = {x: -0.34, z: 0.9}, MC = {x: -0.6, z: 1.3}, MF = {x: 0.1, z: 0.3};
const HOLD0: V3 = [M0.x, 1.17, M0.z + 0.36];      // held up in front of his chest in `open`
const G1: V3 = [0.0, 1.2, 1.2];                   // held out between them in `give`
const BEDSH: V3 = [0.36, 0.716, -1.0];            // on the blanket, collar to the pillow
const CUP: V3 = [0, 1.25, 1.1];                   // held up by cmd1 for the cuffs
const S_AT: [number, number][] = [[1.05, -1.2], [1.05, -0.45], [-1.05, -0.5], [-1.05, -1.25]];
const ROUTE = (i: number): [number, number][] => i < 2 ? [[3.6, 1.2], [1.7, 1.15], S_AT[i]] : [[3.6, 1.2], [1.7, 1.15], [0.3, 1.15], [-1.25, 0.75], S_AT[i]];
const hump = (x: number, t: number) => <mesh castShadow receiveShadow position={[x, 0.69, -0.75]} scale={[0.4, 0.16 + Math.sin(t * 1.6) * 0.006, 0.72]} material={M(BLUE, 0.95)}><sphereGeometry args={[1, 18, 12]} /></mesh>;
const day = (C: Cast, t: number, o: {ceiling?: boolean} = {}) => {
  const give = from(t, 'give'), noh = from(t, 'nohug'), chg = from(t, 'charge'), inBed = from(t, 'call'), raid = from(t, 'raid'), got = from(t, 'caught'), cuf = from(t, 'cuff');
  const out: React.ReactNode[] = [];
  let sp: V3, sr: V3, bend = 0; let cuffs: React.ReactNode = null;
  const tk = sm((t - ev('take')) / 0.3), tn = sm((t - ev('turn')) / 0.28);
  // ---- she: takes it, hugs it, turns away with it; from `call` in bed with it
  if (!inBed) { const wy = lerp(1.0, 0.2, tk) - 0.7 * tn + (tk >= 1 ? 0.07 * Math.sin(t * 2.6) : 0);
    const w = guy(C, 'mia', W0.x, W0.z, wy, t, {face: t > ev('hug') ? 'closed' : 'open', look: tk < 0.3 ? [M0.x, 1.5, M0.z] : tn > 0 ? [-2, 1.2, 3] : [-0.6, 1.1, 3]});
    const ch = bw(w.I, 'Bip01_Spine1'); const hugP = on([ch[0], ch[1] + 0.06, ch[2]], wy, 0, 0, 0.17);
    sp = !give ? add(HOLD0, [0, 0.012 * Math.sin(t * 5), 0]) : lerp3(G1, hugP, tk); const sy = give ? wy * tk : 0;
    sr = [0, sy, give ? 0 : 0.03 * Math.sin(t * 3)]; bend = give ? Math.round(22 * tk) / 10 : 0;
    if (give && tk < 1) { hand(w.I, 'R', on(sp, sy, -0.2, 0.2, 0.04), 'fist'); hand(w.I, 'L', on(sp, sy, -0.2, -0.02, 0.05), 'fist'); }
    else if (give) { hand(w.I, 'L', on(sp, wy, -0.07, -0.05, 0.07), 'flat'); hand(w.I, 'R', on(sp, wy, 0.08, 0.07, 0.07), 'flat'); }
    w.w.updateMatrixWorld(true); out.push(<P key="mia" o={w.w} />);
  } else { const w = lie(C, 'mia', -0.42, -0.25, 0, t, BED_TOP + 0.13, {face: cuf ? 'wide' : 'closed'});
    sp = cuf ? add(CUP, [0, 0.01 * Math.sin(t * 4), 0]) : BEDSH; sr = cuf ? [0, 0, 0.025 * Math.sin(t * 2.4)] : [-HP, 0, 0.1];
    arm(w.I, 'L', cuf ? [-0.1, 1.25, -0.9] : [0.14, 0.8, -1.02], cuf ? 'open' : 'flat', [0.5, 0, -1]); w.w.updateMatrixWorld(true); out.push(<P key="mia" o={w.w} />);
    if (cuf) cuffs = <SleeveCuffs kR={pop((t - ev('cuffL')) / 0.2)} kL={pop((t - ev('cuffR')) / 0.2)} />; }
  // ---- he
  if (!inBed) { const pk = sm((t - ev('point') + 0.15) / 0.15);
    const face = chg ? (t > ev('plate') - 0.1 ? 'shout' : 'angry') : noh && t > ev('turn') + 0.15 ? 'wide' : 'open';
    const m = guy(C, 'nai', M0.x, M0.z, give ? -0.9 : 0, t, {face, look: chg ? [W0.x, 1.4, W0.z + 0.2] : give ? [W0.x, 1.5, W0.z] : [0.3, 1.5, 4]});
    if (!give) { hand(m.I, 'L', add(sp, [0.2, 0.2, 0.03]), 'fist'); hand(m.I, 'R', add(sp, [-0.2, 0.2, 0.03]), 'fist'); }
    else if (tk < 0.35) { hand(m.I, 'L', on(sp, 0, 0.22, 0.2, 0.04), 'fist'); hand(m.I, 'R', on(sp, 0, 0.2, -0.02, 0.04), 'fist'); }
    else if (chg) hand(m.I, 'R', lerp3([M0.x - 0.25, 1.0, M0.z + 0.2], toward([M0.x - 0.15, 1.42, M0.z + 0.1], sp, 0.5), pk), pk > 0.5 ? 'point' : 'flat');
    else if (noh) { const sag = sm((t - ev('turn') - 0.25) / 0.3);   // arms open for his hug, then they sink
      hand(m.I, 'L', lerp3([M0.x + 0.1, 1.32, M0.z + 0.42], [M0.x + 0.2, 1.0, M0.z + 0.2], sag), 'open'); hand(m.I, 'R', lerp3([M0.x - 0.42, 1.3, M0.z + 0.25], [M0.x - 0.25, 1.0, M0.z + 0.2], sag), 'open'); }
    m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />);
  } else if (!got) { const say = !raid && t > ev('phoneUp') + 0.1;   // he tells the police all of it: mouth going, body rocking, the free hand jabbing back at the bed
    const m = guy(C, 'nai', MC.x, MC.z, 0.5 + (say ? 0.09 * Math.sin(t * 6.5) : 0), t, {face: raid ? 'wide' : say && Math.sin(t * 15) > 0 ? 'shout' : 'angry', look: raid ? [2, 1.4, 1.2] : [1.5, 1.4, 4]}); m.w.updateMatrixWorld(true);
    if (say) hand(m.I, 'L', [MC.x + 0.3, 1.22 + 0.07 * Math.sin(t * 13), MC.z - 0.15 + 0.05 * Math.cos(t * 13)], 'point');
    const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([MC.x - 0.2, 1.0, MC.z + 0.25], add(bw(m.I, 'Bip01_Head'), [-0.12, 0.1, 0.03]), k); hand(m.I, 'R', add(ph, [0, -0.05, -0.01]), 'cup');
    m.w.updateMatrixWorld(true); out.push(<React.Fragment key="nai"><P o={m.w} /><Phone position={ph} rotation={[0, -0.9, 0.15]} /></React.Fragment>);
  } else { const m = guy(C, 'nai', cuf ? -0.78 : MF.x, cuf ? 0.95 : MF.z, cuf ? 0.9 : Math.PI, t, {face: cuf ? 'angry' : 'shout', look: sp});
    if (!cuf) hand(m.I, 'R', [0.32, 1.0, -0.35], 'point'); m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
  // ---- the commandos
  if (raid) SWAT.forEach((id, i) => {
    if (cuf && i === 0) { const g = guy(C, id, 0, 0.72, 0, t, {look: [0, 1.3, 4]}); hand(g.I, 'L', add(sp, [0.2, 0.21, -0.03]), 'fist'); hand(g.I, 'R', add(sp, [-0.2, 0.21, -0.03]), 'fist');
      g.w.updateMatrixWorld(true); out.push(<P key={id} o={g.w} />); return; }
    if (cuf && (i === 1 || i === 2)) { const sd = i === 1 ? 1 : -1; const hit = ev(i === 1 ? 'cuffL' : 'cuffR'); const k = sm((t - (i === 1 ? ev('cuffIn') : hit) + 0.3) / 0.3) * (1 - sm((t - hit - 0.1) / 0.25));
      const g = guy(C, id, sd * 0.68, 1.02, sd * -1.15, t, {look: sp, rx: 0.08}); const hp = lerp3([sd * 0.8, 1.05, 1.3], add(sp, [sd * 0.31, 0.1, 0.06]), k);
      hand(g.I, i === 1 ? 'L' : 'R', add(hp, [sd * 0.05, -0.03, 0.02]), 'fist'); g.w.updateMatrixWorld(true);   // the lens-side arm
      out.push(<React.Fragment key={id}><P o={g.w} />{i === 1 && t < hit && <Handcuffs k={1} position={hp} rotation={[0, 0, 0.4]} size={2.4} />}</React.Fragment>); return; }
    const t0 = ev('kick') + 0.02 + i * 0.05; const a = walk(ROUTE(i), t, t0, 6.5); const here = !a.moving && t > t0 + 0.3; const [x, z] = S_AT[i];
    const g = guy(C, id, a.x, a.z, here ? Math.atan2(BEDSH[0] - x, BEDSH[2] - z) : a.yaw, t, {look: BEDSH, rx: here ? 0.14 : 0.1, ...(a.moving ? {moving: true, odo: a.odo, loco: 'run'} : {})});
    if (here) { const k = sm((t - ev('aim') + 0.2) / 0.2); const tg: V3 = [lerp(x, BEDSH[0], 0.45), 1.15, lerp(z, BEDSH[2], 0.45)];
      hand(g.I, 'L', lerp3([x, 1.0, z], add(tg, [0, 0.03, 0.06]), k), 'point'); hand(g.I, 'R', lerp3([x, 1.0, z], add(tg, [0, -0.03, -0.06]), k), 'point'); g.w.updateMatrixWorld(true); }
    if (t > t0) out.push(<P key={id} o={g.w} />);
  });
  return <><Bedroom st={{t, lamp: 0, day: 1, made: false, hideS: true, door: raid ? sm((t - ev('kick')) / 0.1) : 0, ceiling: o.ceiling} as any} />
    <mesh position={[0, 0.66, -0.78]} material={M(BLUE, 0.95)} castShadow receiveShadow><boxGeometry args={[1.66, 0.1, 1.42]} /></mesh>{inBed && hump(-0.42, t)}
    {out}<Shirt position={sp} rotation={sr} bend={bend}>{cuffs}</Shirt></>;
};

// =====================================================================================================
// THE STATION: booking photo, the size, the frisk, "cannot put it down"
// =====================================================================================================
const station = (C: Cast, t: number) => { const fk = from(t, 'frisk'), soft = from(t, 'soft'), sz = from(t, 'size'); const out: React.ReactNode[] = [];
  const pats = [ev('pat1'), ev('pat2'), ev('pat3')]; const sw = 0.03 * Math.sin(t * 2.2) + wobble(t, pats, 0.05);
  let sp: V3 | null = null, sr: V3 = [0, 0, 0];
  if (fk && !soft) { const n = t > pats[2] - 0.12 ? 2 : t > pats[1] - 0.12 ? 1 : 0; const hy = [1.42, 1.25, 1.06][n]; const pr = near(t, pats, 0.12) ? 0 : 0.07;
    const g = guy(C, 'offB', 0.3, -0.76, -2.5, t, {look: [0, hy, -1.2], rx: 0.12}); hand(g.I, 'L', [-0.1, hy, -1.16 + pr], 'flat'); hand(g.I, 'R', [0.13, hy - 0.04, -1.16 + pr], 'flat');
    g.w.updateMatrixWorld(true); out.push(<P key="offB" o={g.w} />); }
  if (soft) { const yaw = -0.2 + 0.08 * Math.sin(t * 3.1); const g = guy(C, 'offB', 0.2, -0.72, yaw, t, {face: 'closed', look: [-1.5, 0.9, 2]}); const h = bw(g.I, 'Bip01_Head');
    const s: V3 = add(h, [-0.2, -0.3, 0.15]); sp = s; sr = [0.1, yaw - 0.3, 0.45 + 0.05 * Math.sin(t * 3.1)];
    hand(g.I, 'L', add(s, [0.16, -0.16, 0.03]), 'fist'); hand(g.I, 'R', add(s, [-0.12, -0.2, 0.04]), 'fist'); g.w.updateMatrixWorld(true); out.push(<P key="offB" o={g.w} />);
    ([['offC', [-1.7, -0.2], [-0.34, -0.5]], ['insp', [1.8, -0.1], [0.7, -0.5]]] as [string, [number, number], [number, number]][]).forEach(([id, a, b], i) => { const t0 = T('soft').t0 + 0.2 + i * 0.2; const wk = walk([a, b], t, t0, 3);
      const g2 = guy(C, id, wk.x, wk.z, wk.moving || t < t0 ? wk.yaw : Math.atan2(s[0] - b[0], s[2] - b[1]), t, {face: 'open', look: s, ...(wk.moving ? {moving: true, odo: wk.odo} : {})});
      if (!wk.moving && t > t0) hand(g2.I, i ? 'L' : 'R', toward([wk.x, 1.3, wk.z], s, 0.5), 'open'); g2.w.updateMatrixWorld(true); if (t > t0) out.push(<P key={id} o={g2.w} />); }); }
  return <><BookingWall header={sz ? 'คอวี · ไซซ์ S' : 'ผู้ต้องหา'} ring={sz ? sm((t - ev('ring')) / 0.25) : 0} />
    <group position={HOOK} rotation={[0, 0, soft ? wobble(t, [T('soft').t0], 0.25) : sw]}><Hanger position={[0, 0, 0]} />{!soft && <Shirt position={[0, -HANG, 0.012]}><SleeveCuffs kL={1} kR={1} /></Shirt>}</group>
    {sp && <Shirt position={sp} rotation={sr} bend={1.6}><SleeveCuffs kL={1} kR={1} /></Shirt>}{out}</>;
};

// =====================================================================================================
// THE COURT (EP30's judge rig: the gavel's head lands on a block)
// =====================================================================================================
const DOCK: V3 = [0, 1.9, 0.6];
const court = (C: Cast, t: number) => { const I = C.judge;
  const pose = (tt: number) => { hideProps(I);
    const w = body(I, ps('judge', 0, -3.25, 0, tt, {poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01', lookW: [0, 1.6, 0.6], face: tt > ev('gavel') - 0.35 && tt < ev('gavel') + 0.5 ? 'shout' : 'angry'}), tt, 1.25);
    const g = prop(I, 'gavel', 'Bip01_R_Hand', makeGavel, [8, 0, 0], [0, HP, 0]); const up = strike(tt, ev('gavel'), 0.4);
    rot(I.bones.Bip01_R_UpperArm, 1, 0, 0, -0.25 - up, I.root); rot(I.bones.Bip01_R_Forearm, 1, 0, 0, -0.7 - up * 0.6, I.root); w.updateMatrixWorld(true); return {w, g}; };
  let bb = new THREE.Box3(), top = -1e9; pose(ev('gavel')).g.traverse((o: any) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); const cy = (b.min.y + b.max.y) / 2; if (cy > top) { top = cy; bb = b; } });
  const blk: V3 = [(bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2];
  const {w} = pose(t);
  const ln = sm((t - ev('lean')) / 0.35); const sc: V3 = [DOCK[0], DOCK[1] - HANG, DOCK[2]];
  const m = guy(C, 'nai', 0.44, 0.8, Math.PI, t, {face: ln > 0.5 ? 'angry' : 'half', look: ln > 0.5 ? [-0.3, 1.5, 0.7] : [0, 2.2, -3]});
  const f = guy(C, 'mia', lerp(-0.44, -0.33, ln), 0.78, Math.PI - 0.3 * ln, t, {face: ln > 0.5 ? 'closed' : 'open', look: ln > 0 ? add(sc, [0.3, 0.1, -0.3]) : [0, 2.2, -3]});
  if (ln > 0) { hand(f.I, 'R', lerp3([-0.3, 1.0, 0.7], add(sc, [-0.23, 0.08, -0.04]), ln), 'flat'); f.w.updateMatrixWorld(true); }
  return <><Court t={t} /><P o={w} /><CourtLife t={t} C={C} ids={GALLERY} look={[0, 1.6, -3]} />
    <mesh position={[blk[0], blk[1] - 0.03, blk[2]]} castShadow><boxGeometry args={[0.3, 0.06, 0.26]} /><meshLambertMaterial color="#5A3019" /></mesh>
    {blk[1] - 0.06 > 1.5 && <mesh position={[blk[0], (blk[1] - 0.06 + 1.5) / 2, blk[2]]}><boxGeometry args={[0.07, blk[1] - 0.06 - 1.5, 0.07]} /><meshLambertMaterial color="#7A4526" /></mesh>}
    <mesh position={[0, 1.485, 0.68]} material={M('#5A3019', 0.55)} castShadow><cylinderGeometry args={[0.014, 0.014, 0.89, 8]} /></mesh>
    <mesh position={[0, 1.92, 0.64]} material={M('#5A3019', 0.55)}><boxGeometry args={[0.02, 0.02, 0.1]} /></mesh>
    <group position={DOCK} rotation={[0, Math.PI, 0.02 * Math.sin(t * 2.1)]}><Hanger position={[0, 0, 0]} /><Shirt position={[0, -HANG, 0.012]}><SleeveCuffs kL={1} kR={1} /></Shirt></group>
    <P o={m.w} /><P o={f.w} /></>;
};

// =====================================================================================================
// THAT NIGHT: three in a bed, the order, every colour
// =====================================================================================================
const NSH: V3 = [0.08, 0.716, -1.2], PHN: V3 = [-0.5, 1.1, -1.3], PN: V3 = [0, -0.503, -0.864];   // the phone's screen looks down PN at her face
const PQ = qDir(PN).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI));   // …and reads upright from there
const GRIDC = (i: number): V3 => [[0.0, 0.34, 0.66][i % 3], 0.735 + 0.004 * i, [-1.72, -1.25, -0.78, -0.31][Math.floor(i / 3)]];
const night = (C: Cast, t: number, o: {ceiling?: boolean} = {}) => { const many = from(t, 'colors');
  const hug: V3 = [-0.42, 0.93 + 0.01 * Math.sin(t * 1.6), -1.22]; const php: V3 = many ? add(PHN, [-0.12, -0.3, 0.3]) : PHN;
  const w = lie(C, 'mia', -0.5, -0.25, 0, t, BED_TOP + 0.13, {face: many && t > ev('snug') ? 'closed' : 'open', ...(many ? {} : {look: PHN})});
  arm(w.I, 'R', add(php, [-0.035, 0.03, 0.09]), 'fist', [-0.7, 0, 0.6]);   /* the bottom edge, behind the phone: her forearm stays out of the screen in `order` */ arm(w.I, 'L', many ? add(hug, [0.12, 0.05, 0.02]) : [0.0, 0.8, -1.15], 'flat', [0.5, 0, -1]); w.w.updateMatrixWorld(true);
  const taps = [ev('tap1'), ev('tap2'), ev('tap3')]; const n = taps.filter((x) => t >= x).length;
  let man: React.ReactNode = null; if (!many) { const m = lie(C, 'nai', 0.66, -0.25, 0, t, BED_TOP + 0.13, {face: 'wide'}); man = <P o={m.w} />; }
  return <><Bedroom st={{t, lamp: 0.9, made: false, hideS: true, hideClock: true, ceiling: o.ceiling} as any} /><BedroomLife t={t} />
    <mesh position={[-0.2, 0.66, -0.82]} material={M(BLUE, 0.95)} castShadow receiveShadow><boxGeometry args={[1.2, 0.1, 1.46]} /></mesh>{hump(-0.5, t)}
    {!many && <mesh position={[0.08, 0.727, -0.68]} material={M(BLUE, 0.95)}><boxGeometry args={[0.72, 0.02, 0.5]} /></mesh>}   {/* the shirt is tucked in; he is not */}
    <P o={w.w} />{man}
    <OrderPhone position={php} quaternion={PQ} n={n} press={near(t, taps, 0.1) ? 1 : 0} />
    <pointLight position={add(php, [0.1, -0.22, -0.3])} color="#BFD4FF" intensity={0.3} distance={1.6} decay={1.5} />
    <Shirt position={many ? hug : NSH} rotation={many ? [-1.15, 0, 0.12] : [-HP, 0, 0.06]} lit={0.85} bend={many ? 1.2 : 0} />
    {many && COLORS.map((c, i) => { const k = cl((t - ev('rain') - i * 0.03) / 0.22); const p = GRIDC(i);
      return <Shirt key={i} position={[p[0], p[1] + 1.8 * (1 - k) * (1 - k), p[2]]} rotation={[-HP, 0, (hash(i * 3.1) - 0.5) * 0.3 + (1 - k) * 2]} color={c} s={0.8} lit={0.9} />; })}
  </>;
};

// =====================================================================================================
// THE LIVING ROOM: he gets the sofa — and his own parcel
// =====================================================================================================
const PAR: V3 = [0.66, TABLE_Y, 0];
const living = (C: Cast, t: number) => { const up = from(t, 'want'); const out: React.ReactNode[] = []; let shirt: React.ReactNode = null;
  if (!up) { const m = lie(C, 'nai', 0, 0.8, 0, t, SOFA_Y + 0.13, {face: t > ev('sigh') ? 'half' : 'open'}); out.push(<P key="nai" o={m.w} />,
    <mesh key="towel" position={[0.0, SOFA_Y + 0.27, 0.1]} material={M('#E7B7B0', 0.95)} castShadow><boxGeometry args={[0.36, 0.02, 0.42]} /></mesh>); }
  else { const lf = sm((t - ev('lift')) / 0.35), sh = sm((t - ev('show') + 0.1) / 0.3);
    const sp = lerp3(lerp3(add(PAR, [0, 0.1, 0]), [0.55, 0.82, 0], lf), [0.52, 0.9 + 0.012 * sh * Math.sin(t * 5.2), 0], sh);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-HP * (1 - lf) - 0.12 * lf * (1 - sh), HP + sh * 0.1 * Math.sin(t * 2.6), sh * 0.07 * Math.sin(t * 3.4), 'YXZ'));
    const at = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x, y, z).applyQuaternion(q); return [sp[0] + v.x, sp[1] + v.y, sp[2] + v.z]; };
    const m = guy(C, 'nai', 0.02, 0, HP, t, {sit: true, face: t > ev('show') + 0.3 ? 'open' : 'half', look: sh > 0.5 ? [4, 1.1, 0.1] : sp, rx: 0.22 * (1 - lf)});
    const hs = lerp(0.5, 1, lf); hand(m.I, 'L', at(0.2 * hs, 0.21 * hs, 0.03), 'fist'); hand(m.I, 'R', at(-0.2 * hs, 0.21 * hs, 0.03), 'fist'); m.w.updateMatrixWorld(true);
    out.push(<P key="nai" o={m.w} />); shirt = lf > 0.02 ? <Shirt position={sp} quaternion={q} lit={0.94} s={lerp(0.5, 1, lf)} /> : null; }   // folded small in the box until he lifts it
  return <><Living t={t} /><group position={PAR} scale={0.5}><Carton position={[0, 0, 0]} yaw={0} lid={up ? sm((t - T('want').t0) / 0.25) : 0} packs={false} /></group>{out}{shirt}</>;
};

// =====================================================================================================
const NBG = {color: '#141A2C'}, SBG = {color: '#3F464B'}, LBG = {color: '#221C18'};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0: he holds the new shirt up in front of him, the whole of it to the lens
  open: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [M0.x + 0.05, 1.28, M0.z + 2.3], look: [M0.x, 1.16, M0.z + 0.3], fov: 40}, lt, {arrive: 0.04, push: 0.07})}),
  // two-shot: he holds it out, she takes it
  give: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [0.05, 1.35, 3.5], look: [0, 1.15, 1.0], fov: 46}, lt, {arrive: 0.04, push: 0.07})}),
  // she presses it to her chest, eyes shut
  hug: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [-0.25, 1.4, 2.5], look: [W0.x, 1.24, W0.z], fov: 40}, lt, {arrive: 0.03, push: 0.1})}),
  // his arms open for his turn; she turns her back, still hugging it
  nohug: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [0.1, 1.4, 3.5], look: [0, 1.15, 0.95], fov: 46}, lt, {arrive: 0.03, push: 0.06})}),
  // he points
  charge: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [-0.05, 1.5, 2.35], look: [M0.x - 0.05, 1.42, M0.z], fov: 44}, lt, {arrive: 0.04, push: 0.1})}),
  // low on the shirt in her arms; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17);
    return {node: day(C, t), cam: mv({pos: [-1.0, 1.05, 2.1], look: [W0.x - 0.08, 1.3 + 0.22 * z, W0.z + 0.14], fov: 48 - 3 * z}, lt, {arrive: 0.04, push: 0.06, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0})}; },
  // the call; behind him she is already in bed with it
  call: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [0.2, 1.5, 3.1], look: [MC.x + 0.05, 1.45, MC.z], fov: 40}, lt, {arrive: 0.05, push: 0.16})}),
  // from the south side of the room (the open door stands across z 0.77 and hides the doorway from the bed): the door flies open, four commandos
  raid: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [0.15, 1.2, 2.05], look: [2.07, 1.15, 1.2], fov: 58}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('kick')], 0.15) ? 0.012 : 0})}),
  // from above: her, the shirt on the blanket beside her, four commandos pointing at it, him at the foot of the bed
  caught: (t, lt, C) => ({node: day(C, t, {ceiling: false}), cam: mv({pos: [0, 5.6, -0.5], look: [0, 0.6, -0.8], fov: 56}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('land')], 0.12) ? 0.014 : 0}), bg: {color: '#D9D4C6'}}),
  // one holds it up, the other brings the cuffs
  cuff: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [0.35, 1.5, 3.6], look: [0.1, 1.25, 1.0], fov: 44}, lt, {arrive: 0.03, push: 0.08})}),
  // on the sleeves
  sleeve: (t, lt, C) => ({node: day(C, t), cam: mv({pos: [0, 1.38, 2.7], look: [0, 1.34, 1.1], fov: 42}, lt, {arrive: 0.02, push: 0.12, shake: near(t, [ev('cuffL'), ev('cuffR')], 0.1) ? 0.008 : 0})}),
  // booking photo, frontal
  mug: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0, 1.4, 1.1], look: [0, 1.36, -1.2], fov: 40}, lt, {arrive: 0.04, push: 0.07}), bg: SBG}),
  // the board: V-neck, size S, the red ring round its row
  size: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.04, 1.66, 0.25], look: [0, 1.72, -1.2], fov: 40}, lt, {arrive: 0.03, push: 0.08}), bg: SBG}),
  // the pat-down
  frisk: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [-0.55, 1.4, 0.9], look: [0.05, 1.28, -1.2], fov: 42}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('pat1'), ev('pat2'), ev('pat3')], 0.08) ? 0.004 : 0}), bg: SBG}),
  // his cheek in it; two more come for their turn
  soft: (t, lt, C) => ({node: station(C, t), cam: mv({pos: [0.1, 1.5, 1.55], look: [0.16, 1.38, -0.7], fov: 42}, lt, {arrive: 0.03, push: 0.08}), bg: SBG}),
  // the judge, the gavel
  court: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.6, 2.15, -0.5], look: [0, 2.2, -3.2], fov: 40}, lt, {arrive: 0.04, push: 0.11, shake: near(t, [ev('gavel')], 0.12) ? 0.012 : 0})}),
  // from the bench: him, the shirt, her — she leans on it
  three: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [-0.14 + 0.17 * lt, 2.1, -2.2], look: [0, 1.4, 0.7], fov: 48}, lt, {arrive: 0.03, push: 0.07})}),
  // from above: three in a bed, the shirt tucked in between them
  night: (t, lt, C) => ({node: night(C, t, {ceiling: false}), cam: mv({pos: [0.08, 4.3, -0.5 + 0.12 * lt], look: [0.08, 0.6, -1.0], fov: 46}, lt, {arrive: 0.03, push: 0.08}), bg: NBG}),
  // her phone: order, order, order
  order: (t, lt, C) => ({node: night(C, t, {ceiling: false}), cam: mv({pos: add(PHN, [0.012, -0.145, -0.25]), look: PHN, fov: 48}, lt, {arrive: 0, push: 0.09, shake: near(t, [ev('tap1'), ev('tap2'), ev('tap3')], 0.08) ? 0.003 : 0.0008}), bg: NBG}),
  // from above: twelve colours land where he was
  colors: (t, lt, C) => ({node: night(C, t, {ceiling: false}), cam: mv({pos: [0.08, 4.3, -0.5], look: [0.08, 0.6, -1.0], fov: 46}, lt, {arrive: 0, push: 0.05, shake: near(t, [ev('rain')], 0.3) ? 0.006 : 0}), bg: NBG}),
  // she sleeps with the white one in her arm, the rest all round her
  wifegot: (t, lt, C) => ({node: night(C, t), cam: mv({pos: [0.55, 2.3, -0.1], look: [-0.35, 0.85, -1.45], fov: 40}, lt, {arrive: 0.03, push: 0.08}), bg: NBG}),
  // from his feet: him on the sofa, a hand towel for a blanket
  sofa: (t, lt, C) => ({node: living(C, t), cam: mv({pos: [0.55 + 0.12 * lt, 2.5, 2.4], look: [0.05, 0.55, -0.1], fov: 42}, lt, {arrive: 0.03, push: 0.13}), bg: LBG}),
  // his own parcel: he lifts one out
  want: (t, lt, C) => ({node: living(C, t), cam: mv({pos: [2.3, 1.15, 0.5], look: [0.4, 0.75, 0], fov: 42}, lt, {arrive: 0.03, push: 0.08}), bg: LBG}),
  // he holds it up to us
  basket: (t, lt, C) => ({node: living(C, t), cam: mv({pos: [2.2 - 0.06 * lt, 0.92, 0.03 + 0.05 * Math.sin(lt * 1.3)], look: [0.4, 0.84, 0], fov: 40}, lt, {arrive: 0, push: 0}), bg: LBG}),
};
