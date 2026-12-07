import React from 'react';
import {ev, SHOTS, lerp3, cl, lerp, pop} from './data';
import {Interro, TABLE_TOP, Court} from '../AbsurdEp1/sets';
import {Phone} from '../AbsurdEp16/props';
import {bw, P, CamRig, mv, strike, near, sm, wobble, V3, Cast, ShotOut, hand, toward} from '../lifekit/stage';
import {CourtLife} from '../lifekit/presets';
import {HP, add, hash, guy, walk, Judge} from '../lifekit/acts';
import {M} from '../../pov/lib/tex';
import {SWAT, GALLERY, SELLER} from './cast';
import {Board, Mode, BW, GoldShop, CT, BAT, VelvetTray, Necklace, Cash, StatementWall, slot, Sheet, Pile, PaperCup, Engagement, Web, Spider} from './props';

export {CamRig};
/** EP39 คดีป้ายราคาทอง. He buys engagement gold; the moment his cash is on the glass the price changes: a false statement (ให้การเท็จ).
 *  Commandos storm the gold shop, take no gold, arrest the price board. It is questioned forty times and gives a new statement every time (the
 *  real 7 Dec 2569: forty price changes in a day). The market closes: it uses its right to say nothing. The court adjourns to nine tomorrow,
 *  when the market opens. The bride is still waiting. The board only does what it does: it follows the market.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT; +x is screen right for a lens on the +z side)
 *  shop    GoldShop: counter x ±1.25, z ±0.26, top CT; the board at BAT (0, 2.12, −1.62) faces +z; doors at z 3.0. He stands at N0 facing the
 *          counter (−z): his RIGHT hand is on +x. His face is shot from behind the counter, the board from over his head.
 *          Seller at (0.78, −0.78), from `call` at (−0.66, −0.78). Commandos come in from z 6 and split round the counter.
 *  interro EP1 Interro, table at the origin. The board sits on a crate on the far chair at IB facing +z; the inspector sits at (0, 0.85)
 *          facing it, offC stands at (0.5, 1.1).
 *  wall    StatementWall: 8 × 5 sheets, slot(i). offB pins them from below.
 *  court   EP1 Court + the shared judge rig. The board stands on the dock at CB facing the bench (−z).
 *  party   Engagement: she sits at (0.36, −0.35), the other chair is empty and cobwebbed.
 *
 *  TRAPS OF THIS EPISODE
 *  1. The board is 1.25 m wide: a 9:16 lens needs ≥ 2.6 m at fov 50. Its number n(t) only ever goes up, in every shot.
 *  2. "สี่สิบรอบ" is countable: 8 × 5; 39 are up at the end of `forty`, the hole is filled on `last`.
 *  3. The gold is never taken: trays and panels are full in every shop shot after the raid.
 *  4. The hanging plate covers the top quarter in `accuse`: the board sits mid-frame.
 *  5. Cuffs stay on the board from `cuff` to `nine`.
 *  6. Borrowed: EP1 Interro/Court, EP16 Phone, lifekit CourtLife and Judge. */
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const from = (t: number, n: string) => t >= T(n).t0 - 1e-4;   // this shot or a later one

// ---- the board: what it shows at t
const FLIPS = () => [ev('flip'), ev('cuffL') - 0.2, ev('haul') + 0.45, ev('bang') + 0.25, ev('flip40')];
const num = (t: number) => t >= ev('flip40') ? 40 : from(t, 'again') ? 39 : t >= ev('bang') + 0.25 ? 8 : from(t, 'interro') ? 7 : t >= ev('haul') + 0.45 ? 6 : t >= ev('cuffL') - 0.2 ? 5 : t >= ev('flip') ? 4 : 3;
const mode = (t: number): Mode => t >= ev('nine') ? 'nine' : t >= ev('shut') ? 'shut' : 'live';
const flash = (t: number) => Math.max(0, ...FLIPS().map((f) => t < f ? 0 : 1 - (t - f) / 0.22));
const cuffs = (t: number) => ({kL: pop((t - ev('cuffL')) / 0.2), kR: pop((t - ev('cuffR')) / 0.2)});
const board = (t: number, p: V3, r: V3 = [0, 0, 0]) => <Board position={p} rotation={r} n={num(t)} mode={mode(t)} flash={flash(t)} {...cuffs(t)} />;

// =====================================================================================================
// THE GOLD SHOP: the gold, the cash, the change, the charge, the call, the raid, the cuffs
// =====================================================================================================
const N0 = {x: 0, z: 0.7}, MC = {x: -0.3, z: 1.0}, CASH: V3 = [0.36, CT, 0.1];
const shop = (C: Cast, t: number) => { const out: React.ReactNode[] = [];
  const pay = from(t, 'pay'), chg = from(t, 'charge'), call = from(t, 'call'), raid = from(t, 'stack'), ng = from(t, 'nogold'), cf = from(t, 'cuff'), hl = from(t, 'haul');
  // ---- he
  if (!call) { const gasp = t > ev('flip') + 0.1; const pk = sm((t - ev('point') + 0.15) / 0.15);
    const m = guy(C, 'nai', N0.x, N0.z, Math.PI, t, {face: chg ? (t > ev('plate') - 0.1 ? 'shout' : 'angry') : gasp ? 'wide' : 'open', look: gasp ? [0, 2.1, -1.6] : pay ? CASH : [0.05, 1.28, 0.2]});
    if (!pay) { const n: V3 = [0.04, 1.3 + 0.012 * Math.sin(t * 4), 0.26]; hand(m.I, 'R', add(n, [0.17, -0.02, 0.06]), 'fist'); hand(m.I, 'L', add(n, [-0.17, -0.02, 0.06]), 'fist'); out.push(<Necklace key="nk" position={n} rotation={[0, Math.PI, 0.05 * Math.sin(t * 5)]} r={0.1} />); }
    else if (!chg) { const k = sm((t - ev('slap') + 0.42) / 0.26), d = cl((t - ev('slap') + 0.12) / 0.12); const c = lerp3(lerp3([0.3, 0.95, 0.6], [0.24, 1.36, 0.36], k), CASH, d * d);
      hand(m.I, 'R', add(c, [0.03, 0.06, 0.06]), d > 0.5 ? 'flat' : 'fist'); hand(m.I, 'L', [-0.26, CT + 0.05, 0.22], 'flat'); out.push(<Cash key="c" position={c} rotation={[0, 0.3, (1 - d) * 0.5]} s={1.5} />); }
    else hand(m.I, 'R', lerp3([0.28, 1.1, 0.5], toward([0.16, 1.42, 0.66], [0.05, 2.1, -1.6], 0.52), pk), pk > 0.5 ? 'point' : 'flat');
    m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />);
  } else if (!raid) { const say = t > ev('phoneUp') + 0.1;
    const m = guy(C, 'nai', MC.x, MC.z, 0.5 + (say ? 0.09 * Math.sin(t * 6.5) : 0), t, {face: say && Math.sin(t * 15) > 0 ? 'shout' : 'angry', look: [1.2, 1.4, 4]}); m.w.updateMatrixWorld(true);
    if (say) hand(m.I, 'L', [MC.x + 0.34, 1.3 + 0.07 * Math.sin(t * 13), MC.z - 0.12 + 0.05 * Math.cos(t * 13)], 'point');
    const k = sm((t - ev('phoneUp')) / 0.25); const ph = lerp3([MC.x - 0.2, 1.0, MC.z + 0.25], add(bw(m.I, 'Bip01_Head'), [-0.15, 0.07, 0.1]), k); hand(m.I, 'R', add(ph, [-0.04, -0.08, 0]), 'cup');
    m.w.updateMatrixWorld(true); out.push(<React.Fragment key="nai"><P o={m.w} /><Phone position={ph} rotation={[0, -0.9, 0.15]} /></React.Fragment>);
  } else if (!hl) { const m = guy(C, 'nai', -1.5, 1.5, 1.2, t, {face: 'wide', look: cf ? [0, 2, -1.5] : [0, 1.3, 3]}); hand(m.I, 'L', [-1.2, 1.55, 1.75], 'open'); hand(m.I, 'R', [-1.15, 1.5, 1.35], 'open'); m.w.updateMatrixWorld(true); out.push(<P key="nai" o={m.w} />); }
  if (pay && chg) out.push(<Cash key="c" position={CASH} rotation={[0, 0.3, 0]} s={1.5} />);
  // ---- the seller: both hands up once the doors go
  { const up = sm((t - ev('kick') - 0.1) / 0.2); const s = guy(C, SELLER, call ? -0.66 : 0.78, -0.78, call ? 0.35 : -0.45, t, {face: up > 0 ? 'wide' : chg ? 'wide' : 'open', look: up > 0 ? [0, 1.4, 3] : [0, 1.4, 0.7]});
    if (up > 0) { hand(s.I, 'L', lerp3([-0.4, 1.0, -0.5], [-0.4, 1.72, -0.6], up), 'open'); hand(s.I, 'R', lerp3([-0.95, 1.0, -0.5], [-0.95, 1.72, -0.55], up), 'open'); } s.w.updateMatrixWorld(true); if (!cf) out.push(<P key="sel" o={s.w} />); }
  // ---- the commandos
  let bp: V3 = BAT; const tray = ng ? sm((t - ev('push')) / 0.22) : 0;
  if (raid && !ng) SWAT.forEach((id, i) => { const sd = i % 2 ? 1 : -1; const in_ = from(t, 'storm');
    const a = in_ ? walk([[sd * 0.3, 3.5 + Math.floor(i / 2) * 0.75], [sd * 0.34, 2.5], ...(i < 2 ? [[sd * 1.5, 0.95], [sd * 1.58, 0.2], [sd * 1.5, -0.7]] : i < 4 ? [[sd * 0.78, 0.85]] : [[sd * 0.27, 0.72]]) as [number, number][]], t, ev('kick') - 0.02, 4.6)
      : walk([[sd * 0.34 + 0.12 * Math.floor(i / 2), 9.2 + i * 0.5], [sd * 0.34, 3.75 + Math.floor(i / 2) * 0.72]], t, T('stack').t0 - 0.42, 6.4);
    const g = guy(C, id, a.x, a.z, a.moving ? a.yaw : Math.PI, t, {look: [0, 1.6, -1], rx: 0.1, ...(a.moving ? {moving: true, odo: a.odo, loco: 'run'} : {})}); if (in_ && a.odo > 0 && !a.moving) { hand(g.I, 'R', toward([a.x + 0.16, 1.4, a.z], [0, 2.1, -1.6], 0.5), 'point'); g.w.updateMatrixWorld(true); } out.push(<P key={id} o={g.w} />); });
  if (ng && !cf) { const g = guy(C, 'cmd1', 0, 0.66, Math.PI, t, {look: [0, 2.05, -1.6]}); const tx = 0.02 - 0.5 * tray; hand(g.I, 'L', [tx + 0.22, CT + 0.07, 0.12], 'flat'); g.w.updateMatrixWorld(true); out.push(<P key="cmd1" o={g.w} />);
    [['cmd2', 0.72, 1.15], ['cmd3', -0.62, 1.35]].forEach(([id, x, z]) => { const h = guy(C, id as string, x as number, z as number, Math.PI, t, {look: [0, 2.05, -1.6]}); out.push(<P key={id as string} o={h.w} />); }); }
  if (cf && !hl) [1, -1].forEach((sd, i) => { const hit = ev(i ? 'cuffL' : 'cuffR'); const id = SWAT[i]; const k = sm((t - hit + 0.2) / 0.2);   // kL is the −x side
    const g = guy(C, id, sd * 0.94, -1.2, sd * -1.0, t, {y: 0.45, look: [sd * 0.5, 2.0, -1.6]}); const at: V3 = [sd * (BW / 2 + 0.13), 2.02, -1.5];
    hand(g.I, i ? 'L' : 'R', lerp3([sd * 0.9, 1.6, -0.9], at, k), 'fist'); g.w.updateMatrixWorld(true);
    out.push(<React.Fragment key={id}><P o={g.w} /><mesh position={[sd * 0.94, 0.225, -1.2]} material={M('#C9A24A', 0.5)} castShadow><boxGeometry args={[0.42, 0.45, 0.4]} /></mesh></React.Fragment>); });
  if (hl) { const z = 2.5 + (t - ev('haul')) * 1.25; bp = [0, 1.2 + 0.018 * Math.abs(Math.sin(t * 7)), z + 0.3];   // walked out by the arms, like anyone else
    [1, -1].forEach((sd, i) => { const g = guy(C, SWAT[i], sd * 0.4, z, 0, t, {look: [sd * 0.3, 1.5, z + 4], moving: true, odo: (t - ev('haul')) * 1.25 + 3}); hand(g.I, sd > 0 ? 'L' : 'R', add(bp, [sd * (BW / 2 + 0.06), 0.12, -0.05]), 'fist'); hand(g.I, sd > 0 ? 'R' : 'L', [sd * 0.14, 0.98, z + 0.12], 'fist'); g.w.updateMatrixWorld(true); out.push(<P key={SWAT[i]} o={g.w} />); });
    [[-1.35, 3.9, 'cmd3'], [1.35, 3.9, 'cmd4']].forEach(([x, zz, id]) => { const g = guy(C, id as string, x as number, zz as number, (x as number) < 0 ? 0.9 : -0.9, t, {look: bp}); out.push(<P key={id as string} o={g.w} />); }); }
  const sw = wobble(t, [ev('cuffL'), ev('cuffR')], 0.03);
  return <><GoldShop door={hl ? 1 : pop((t - ev('kick')) / 0.22)} /><VelvetTray position={[0.02 - 0.5 * tray, CT, 0.02]} />{board(t, bp, [0, 0, sw])}{out}</>; };

// =====================================================================================================
// THE STATION: the questioning, the forty statements, the silence
// =====================================================================================================
const IB: V3 = [0, 1.24, -0.74];
const room = (C: Cast, t: number) => { const late = from(t, 'again'), sil = from(t, 'silent'); const ln = sm((t - ev('lean')) / 0.3);
  const bang = strike(t, ev('bang'), 0.3); const i = guy(C, 'insp', sil ? -0.22 : late ? -0.36 : 0, 0.88, Math.PI, t, {sit: true, face: sil ? 'half' : late ? 'wide' : 'shout', look: IB, rx: sil ? 0.04 + 0.06 * ln : 0.08});
  if (!late) { hand(i.I, 'R', [0.3, TABLE_TOP + 0.05 + 0.38 * bang, 0.34], 'fist'); hand(i.I, 'L', [-0.28, TABLE_TOP + 0.05, 0.34], 'flat'); }
  else { hand(i.I, 'R', [sil ? 0.04 : -0.02, TABLE_TOP + 0.05, 0.34], 'fist'); hand(i.I, 'L', [-0.62, TABLE_TOP + 0.05, 0.36], 'flat'); } i.w.updateMatrixWorld(true);
  const c = guy(C, 'offC', sil ? 0.26 : late ? 0.4 : 1.3, late ? 1.25 : -0.9, late ? Math.PI : -2.2, t, {face: sil ? 'half' : 'open', look: IB, rx: sil ? 0.12 * ln : 0});
  if (late) { const pen: V3 = [0.3, 1.12 + (sil ? 0 : 0.012 * Math.sin(t * 22)), 0.8]; hand(c.I, 'R', add(pen, [0.04, 0.03, 0.05]), 'fist'); hand(c.I, 'L', [0.16, 1.08, 0.84], 'flat'); } c.w.updateMatrixWorld(true);
  return <><Interro t={t} swing={late ? 0.35 : 1} clutter={false} hideS={!sil} lampUp={late ? 0.7 : 0} /><mesh position={[0, TABLE_TOP + 0.002, 0]} rotation={[-HP, 0, 0]} material={M('#33393D', 0.95)} receiveShadow><planeGeometry args={[1.44, 0.8]} /></mesh>
    <mesh position={[0, 0.62, -0.8]} material={M('#8A6A45', 0.9)} castShadow><boxGeometry args={[0.5, 0.3, 0.34]} /></mesh>{board(t, add(IB, [0, 0, 0.004 * Math.sin(t * 3)]), [-0.04, 0, wobble(t, [ev('bang')], 0.03)])}
    {late && <><Pile position={[-0.52, TABLE_TOP, 0.05]} n={26} seed={3} /><Pile position={[0.55, TABLE_TOP, 0.0]} n={19} seed={60} />{[[-0.2, 0.12], [0.3, -0.1], [0.36, 0.06]].map(([x, z], k) => <PaperCup key={k} position={[x, TABLE_TOP + (k === 1 ? 0.034 : 0), z]} rotation={k === 1 ? [0, 0.6, HP] : [0, 0, 0]} />)}</>}
    <P o={i.w} /><P o={c.w} /></>; };
const up39 = (t: number) => { const k = cl((t - ev('s1')) / (ev('s39') - ev('s1'))); return 39 * Math.pow(k, 1.5); };   // slow first, then a storm of paper
const wall = (C: Cast, t: number) => { const u = up39(t); const fin = from(t, 'wall'); const out: React.ReactNode[] = [];
  for (let i = 0; i < 40; i++) { const t0 = i === 39 ? ev('last') : 0; const a = i === 39 ? (fin ? cl((t - t0 + 0.1) / 0.1) : 0) : fin ? 1 : cl((u - i) / 1.6); if (a <= 0) continue; const p = slot(i);
    out.push(<Sheet key={i} n={i + 1} position={[p[0], p[1], p[2] + 0.5 * (1 - a) * (1 - a)]} rotation={[0, 0, (hash(i * 3.7) - 0.5) * 0.07 + (1 - a) * 0.5]} />); }
  const h = slot(39); const pt: V3 = fin ? lerp3([h[0] + 0.06, h[1] - 0.1, 0.12 + 0.4 * (1 - cl((t - ev('last') + 0.1) / 0.1))], [0.82, 1.2, 0.3], sm((t - ev('last') - 0.12) / 0.2)) : [0.3 + 0.12 * Math.sin(t * 17), 1.82, 0.16 + 0.08 * Math.cos(t * 23)];
  const g = guy(C, 'offB', fin ? 0.64 : 0.5, 0.5, Math.PI, t, {y: fin ? -0.16 : 0, look: [0.3, 2.2, 0]}); hand(g.I, 'R', pt, 'flat'); if (!fin) hand(g.I, 'L', [0.12 + 0.1 * Math.cos(t * 19), 1.78, 0.18], 'flat'); g.w.updateMatrixWorld(true);
  return <><StatementWall />{out}<P o={g.w} /></>; };

// =====================================================================================================
// THE COURT · THE BRIDE
// =====================================================================================================
const CB: V3 = [0, 1.51, 0.6];
const court = (C: Cast, t: number) => { const j = Judge(C, t, ev('gavel'), {look: CB}); const m = guy(C, 'nai', 0, 1.08, Math.PI, t, {y: 0.52, face: t > ev('nine') + 0.25 ? 'wide' : 'half', look: [0, 2.0, -3]});
  return <><Court t={t} />{j.node}<CourtLife t={t} C={C} ids={GALLERY} look={[0, 1.6, -3]} />{board(t, CB, [0, Math.PI, 0.014 * Math.sin(t * 3) + wobble(t, [ev('nine')], 0.02)])}<P o={m.w} /></>; };
const party = (C: Cast, t: number) => { const u = t - T('bride').t0; const b = guy(C, 'bride', 0.36, -0.35, 0, t, {sit: true, face: 'half', look: from(t, 'wait') ? [0.1, 0.5, 1.2] : [0.5, 1.12, 3]});
  hand(b.I, 'L', [0.44, 0.64, 0.06], 'flat'); hand(b.I, 'R', [0.3, 0.64, 0.08], 'flat'); b.w.updateMatrixWorld(true); const h = bw(b.I, 'Bip01_Head');
  return <><Engagement t={t} /><P o={b.w} /><Web position={[h[0] + 0.1, h[1] + 0.2, h[2] - 0.06]} s={0.26} rotation={[0, -0.2, 0.1]} /><Web position={[h[0] - 0.1, h[1] + 0.05, h[2] + 0.02]} s={0.3} rotation={[0, Math.PI, 0]} />
    <Spider position={[h[0] + 0.22, h[1] + 0.32 - 0.26 * sm(u / 1.1) + 0.012 * Math.sin(t * 4), h[2] + 0.14]} top={2.4} t={t} s={1.15} /></>; };

// =====================================================================================================
const SBG = {color: '#C9DCE6'}, IBG = {color: '#22292C'}, PBG = {color: '#B9A88C'};
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  // MCU from frame 0, from behind the counter: he holds the necklace up and beams
  open: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.4, 1.42, -1.0], look: [0.02, 1.34, 0.6], fov: 42}, lt, {arrive: 0.04, push: 0.08}), bg: SBG}),
  // over his shoulder: the shop, the seller, the board above it all
  gold: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [1.15, 1.72, 2.8], look: [-0.08, 1.66, -1.2], fov: 54}, lt, {arrive: 0.04, push: 0.07}), bg: SBG}),
  // the cash goes down on the glass
  pay: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.55, 1.55, -1.05], look: [0.1, 1.1, 0.5], fov: 56}, lt, {arrive: 0.03, push: 0.08, shake: near(t, [ev('slap')], 0.1) ? 0.008 : 0}), bg: SBG}),
  // the price changes
  change: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.1, 2.02, 1.1], look: [0, 2.06, -1.6], fov: 50 - 4 * sm((t - ev('flip')) / 0.15)}, lt, {arrive: 0.02, push: 0.04, shake: near(t, [ev('flip')], 0.12) ? 0.01 : 0}), bg: SBG}),
  // his face
  gasp: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.1, 1.62, -0.55], look: [0, 1.5, 0.7], fov: 38}, lt, {arrive: 0.02, push: 0.25}), bg: SBG}),
  // he points up at it
  charge: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [-0.12, 1.28, -0.85], look: [0.08, 1.46, 0.6], fov: 50}, lt, {arrive: 0, push: 0.1}), bg: SBG}),
  // low, past his arm to the board; the plate drops
  accuse: (t, lt, C) => { const z = sm((t - ev('plate')) / 0.17); return {node: shop(C, t), cam: mv({pos: [1.2, 1.15, 2.5], look: [-0.24, 2.02, -1.6], fov: 55 - 4 * z}, lt, {arrive: 0.04, push: 0.05, shake: near(t, [ev('plate')], 0.1) ? 0.01 : 0}), bg: SBG}; },
  call: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.5, 1.5, 2.8], look: [MC.x + 0.06, 1.5, MC.z], fov: 42}, lt, {arrive: 0.05, push: 0.16}), bg: SBG}),
  // outside: six commandos run up to the doors
  stack: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [1.35, 1.5, 7.4], look: [0.1, 1.45, 3.6], fov: 50}, lt, {arrive: 0.03, push: 0.08}), bg: SBG}),
  // from behind the counter: the doors fly open
  storm: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.3, 1.6, -1.35], look: [0, 1.2, 3], fov: 58}, lt, {arrive: 0.03, push: 0.05, shake: near(t, [ev('kick')], 0.2) ? 0.014 : 0}), bg: SBG}),
  // the gold is in the way
  nogold: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.2, 1.6, -1.2], look: [-0.04, 1.08, 0.5], fov: 56}, lt, {arrive: 0.03, push: 0.07}), bg: SBG}),
  // one cuff, the other
  cuff: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0, 1.95, 2.1], look: [0, 1.86, -1.6], fov: 54}, lt, {arrive: 0.02, push: 0.07, shake: near(t, [ev('cuffL'), ev('cuffR')], 0.1) ? 0.012 : 0}), bg: SBG}),
  // walked out of the shop between two of them
  haul: (t, lt, C) => ({node: shop(C, t), cam: mv({pos: [0.2, 1.4, 7.2], look: [0, 1.3, 3.2], fov: 46}, lt, {arrive: 0.02, push: 0.02}), bg: SBG}),
  interro: (t, lt, C) => ({node: room(C, t), cam: mv({pos: [1.5, 1.65, 3.2], look: [0.05, 1.06, 0], fov: 48}, lt, {arrive: 0.04, push: 0.07, shake: near(t, [ev('bang')], 0.1) ? 0.01 : 0}), bg: IBG}),
  // from the first sheet out to all of them
  forty: (t, lt, C) => { const k = sm(cl(lt / (T('forty').t1 - T('forty').t0 - 0.1))); return {node: wall(C, t), cam: mv({pos: [lerp(-0.4, 0, k), lerp(2.7, 2.15, k), lerp(1.15, 3.3, k)], look: [lerp(-0.4, 0, k), lerp(2.7, 2.12, k), 0], fov: 50}, lt, {arrive: 0, push: 0}), bg: IBG}; },
  // over the inspector: it says something else again
  again: (t, lt, C) => ({node: room(C, t), cam: mv({pos: [0.1, 1.72, 1.25], look: [0, 1.14, -0.74], fov: 68 - 5 * sm((t - ev('flip40')) / 0.15)}, lt, {arrive: 0.03, push: 0.06, shake: near(t, [ev('flip40')], 0.12) ? 0.008 : 0}), bg: IBG}),
  wall: (t, lt, C) => ({node: wall(C, t), cam: mv({pos: [0.1, 2.1, 3.75], look: [0.05, 2.08, 0], fov: 50}, lt, {arrive: 0.02, push: 0.04, shake: near(t, [ev('last')], 0.12) ? 0.012 : 0}), bg: IBG}),
  // the market closes
  shut: (t, lt, C) => ({node: room(C, t), cam: mv({pos: [0.14, 1.5, 1.0], look: [0, 1.16, -0.74], fov: 70}, lt, {arrive: 0.02, push: 0.09}), bg: IBG}),
  // from its side of the table: two policemen wait for a word
  silent: (t, lt, C) => ({node: room(C, t), cam: mv({pos: [0.0, 1.5, -0.68], look: [0.01, 1.2, 0.95], fov: 60}, lt, {arrive: 0.03, push: 0.07}), bg: IBG}),
  court: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.6, 2.05, -0.5], look: [-0.02, 2.36, -3.2], fov: 34}, lt, {arrive: 0.04, push: 0.11, shake: near(t, [ev('gavel')], 0.12) ? 0.012 : 0})}),
  // from the bench: it opens again at nine
  nine: (t, lt, C) => ({node: court(C, t), cam: mv({pos: [0.22, 2.0, -2.4], look: [0, 1.5, 0.6], fov: 50}, lt, {arrive: 0.03, push: 0.16})}),
  bride: (t, lt, C) => ({node: party(C, t), cam: mv({pos: [0.62, 1.2, 1.25], look: [0.4, 1.1, -0.35], fov: 40}, lt, {arrive: 0.04, push: 0.08}), bg: PBG}),
  // the arch, the empty chair, the empty tray
  wait: (t, lt, C) => ({node: party(C, t), cam: mv({pos: [0.12, 1.55, 3.7], look: [0, 0.8, -0.4], fov: 48}, lt, {arrive: 0, push: -0.035}), bg: PBG}),
};
