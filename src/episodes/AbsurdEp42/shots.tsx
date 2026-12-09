import React from 'react';
import * as THREE from 'three';
import {resetTurn, rot} from '../../pov/acting/ik';
import {ev, SHOTS, lerp, lerp3, cl} from './data';
import {Court, Cell} from '../AbsurdEp1/sets';
import {makeGavel} from '../AbsurdEp1/props';
import {CellPlate} from '../AbsurdEp2/props';
import {Stars} from '../AbsurdEp4/props';
import {PoliceCar} from '../AbsurdEp7/props';
import {Village} from '../AbsurdEp8/village';
import {Phone} from '../AbsurdEp16/props';
import {Table, Stool, TABLE_H, Marker, Tongs17} from '../AbsurdEp17/props';
import {ps, body, bw, hideProps, prop, P, CamRig, mv, strike, near, sm, V3, Cast, ShotOut, DAY, SKY, CELL_BG, toward, hand, hw} from '../lifekit/stage';
import {VillageLife, CourtLife} from '../lifekit/presets';
import {FoodCart} from '../lifekit/props';
import {GreenBean, BabyCorn, OnionSlice, MiniCuffs, KrapowPlate, Spoon, CrimeTape, EvidencePad, SeizedBox, FishSauceBottle} from './props';

export {CamRig};
/** EP42 คดีกะเพราถั่วฝักยาว (ปลอมปนอาหาร).
 *  He orders pad krapow crispy pork; the first spoonful has a yardlong bean (food adulteration). He calls 191.
 *  Police surround the tiny stall table, wrap mini crime-scene tape around the plate, tweezer out 6 green beans
 *  and cuff all 6, then uncover accomplices (baby corn and onion). Court sentences all 3 vegetables to cell 28
 *  and confiscates the krapow as evidence. He is left with only plain white rice — and quietly pours fish sauce on it.
 *
 *  LAYOUT (metres; yaw 0 faces +z; root +x is the character's LEFT)
 *  stall   EP8 Village, road along x (z −3…3). Man sits at SEAT (5, −2.5) facing +z; steel table at TB (5, −1.95, top 0.72);
 *          plate at PL (5.0, 0.72, −1.98); FoodCart at (2.8, 0, −2.45).
 *          Police surround table: offA (4.32, −2.02), offB (5.68, −2.02), offC (4.42, −1.35), insp (5.58, −1.35).
 *          Two PoliceCars brake on road z = 0.35 at x = 2.6 and 7.4.
 *  court   EP1 Court. Judge at (0, −3.25) y=1.25; EvidencePad with 3 cuffed suspects on bench at DOCK (0.60, 1.5, −2.82).
 *  cell    EP1 Cell, plate "ห้อง 28" (first free cell in bible). Pedestal tray inside cell at (0, 0.85, −0.25) so all 3 cuffed
 *          suspects sit well above the caption band behind the bars; guard offB outside at (−0.88, 2.05).
 *
 *  TRAPS OF THIS EPISODE
 *  1. State continuity of the plate: full krapow+beans until `pick`, beans removed by `cuff6`, accomplices removed by `gang`,
 *     entire krapow removed at `seize`/`take`, leaving ONLY plain white rice for `plain` and `rice`.
 *  2. "ถั่วหกชิ้น" must be cleanly countable: 2×3 grid on dark EvidencePad with numbered tents 1–6 and 6 MiniCuffs.
 *  3. "ทั้งสามอย่าง" (green bean, baby corn, onion) must be unmistakably distinct in `gang`, `court`, and `cell`.
 *  4. Every prop held by a person (spoon, phone, tweezers, seized box, fish-sauce bottle, gavel) is driven from their actual hand bone.
 *  5. Framing symmetry: `plain` echoes `open` and `rice` echoes `plate` so the loss of the krapow hits instantly.
 *  6. Captions sit at 73% height — keep plates, evidence pads, and cell suspects in the upper-middle 28–65% of the 9:16 frame.
 *  7. Cell 28 is unused in series_bible.md (27 = vending machine + officer, 28 = empty).
 *  8. Every shot has camera motion (`mv` with push/arrive) and animated characters so there are zero static frames.
 */
const sh = (name: string) => SHOTS.find((x: any) => x.name === name)!;
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// =====================================================================================================
// STALL SCENE
// =====================================================================================================
const X0 = -40, X1 = 70, SX = 5;
const SEAT = {x: SX, z: -2.5}, TB: V3 = [SX, 0, -1.95], PL: V3 = [SX, TABLE_H, -1.98], CART: V3 = [SX - 2.2, 0, -2.45];
const MOUTH: V3 = [0, 6.5, 15], EAR_R: V3 = [-12, 12, 2];

const brakeDist = (t: number) => { const u = ev('brake') - t; return u > 0 ? 11 * u * u : 0; };
const brakePitch = (t: number) => { const u = ev('brake') - t; return u > 0 ? -0.025 * cl(u * 4) : 0.02 * Math.exp(u * 8) * Math.sin(-u * 22); };

const stall = (t: number, o: {krapow?: boolean; beans?: boolean; accomplices?: boolean; tape?: number; cars?: boolean; sauceDrops?: number; hidePlate?: boolean} = {}) => (
  <>
    <Village x0={X0} x1={X1} />
    <VillageLife t={t} x0={X0} x1={X1} traffic={false} dog={false} />
    {DAY([SX, 0, 0])}
    <FoodCart position={CART} yaw={0} t={t} />
    <Table position={TB} />
    <Stool position={[SEAT.x, 0, SEAT.z]} />
    {!o.hidePlate && <KrapowPlate position={PL} krapow={o.krapow ?? true} beans={o.beans ?? true} accomplices={o.accomplices ?? true} sauceDrops={o.sauceDrops ?? 0} />}
    {(o.tape ?? 0) > 0.01 && <CrimeTape position={PL} k={o.tape!} />}
    {o.cars && <>
      <PoliceCar t={t} position={[SX - 2.1 - brakeDist(t), 0, -0.35]} yaw={0.35} pitch={brakePitch(t)} seed={1} />
      <PoliceCar t={t} position={[SX + 2.1 + brakeDist(t), 0, -0.35]} yaw={Math.PI - 0.35} pitch={brakePitch(t)} seed={2} />
    </>}
  </>
);

type GO = {clip?: string; face?: string; look?: V3; y?: number; rx?: number; sit?: boolean};
const guy = (C: Cast, id: string, x: number, z: number, yaw: number, t: number, o: GO = {}) => {
  const I = C[id]; hideProps(I); resetTurn(I);
  const w = body(I, ps(id, x, z, yaw, t, {
    clip: o.clip ?? (o.sit ? 'sit_table_idle_neutral_01' : 'idle_neutral_01'),
    ...(o.face ? {face: o.face} : {}),
    ...(o.look ? {lookW: o.look} : {}),
    ...(o.sit ? {poseId: 'sitIdle'} : {}),
  }), t, o.y ?? 0, o.rx ?? 0);
  return {I, w};
};

type Hands = {R?: V3 | null; L?: V3 | null; rs?: string; ls?: string};
const man = (C: Cast, t: number, o: GO & {hands?: (mouth: V3) => Hands} = {}) => {
  const m = guy(C, 'nai', SEAT.x, SEAT.z, 0, t, {sit: true, ...o});
  const h = o.hands ? o.hands(hw(m.I, MOUTH)) : {};
  if (h.R !== null) hand(m.I, 'R', h.R ?? [SX - 0.22, TABLE_H + 0.05, -2.2], h.rs ?? 'open');
  if (h.L !== null) hand(m.I, 'L', h.L ?? [SX + 0.22, TABLE_H + 0.05, -2.2], h.ls ?? 'open');
  m.w.updateMatrixWorld(true);
  return {...m, mouth: hw(m.I, MOUTH)};
};

const REST_H: V3 = [SX - 0.2, TABLE_H + 0.14, -2.14], REST_T: V3 = [SX - 0.18, TABLE_H + 0.32, -2.02];
const DIG_H: V3 = [PL[0] - 0.08, TABLE_H + 0.22, PL[2] - 0.16], PILE: V3 = [PL[0] + 0.03, TABLE_H + 0.07, PL[2] + 0.01];
const SPOON_UP_H: V3 = [SX - 0.16, 1.07, -2.18], SPOON_UP_T: V3 = [SX - 0.02, 1.12, -2.12];

// 6 green beans in a crisp 2×3 portrait grid on the dark EvidencePad (all 6 clearly countable in 9:16!)
const PAD_C: V3 = [SX, TABLE_H + 0.002, -1.94];
const GRID6: [number, number][] = [
  [-0.085, -0.115], [0.085, -0.115],
  [-0.085,  0.000], [0.085,  0.000],
  [-0.085,  0.115], [0.085,  0.115],
];

// 3 suspects lineup helper (compact spacing so all 3 fit cleanly inside 9:16 portrait!)
const ThreeSuspects: React.FC<{position: V3; scale?: number; cuffK?: number; markers?: boolean; yaw?: number; tilt?: number}> = ({position, scale = 1, cuffK = 1, markers = true, yaw = 0, tilt = 0}) => (
  <group position={position} rotation={[tilt, yaw, 0]} scale={scale}>
    <EvidencePad position={[0, 0, 0]} w={0.38} d={0.24} />
    {/* #1 Green beans */}
    <group position={[-0.115, 0.022, 0.02]}>
      <GreenBean position={[0, 0, -0.01]} rotation={[0.1, 0.2, 0]} scale={1.08} />
      <GreenBean position={[0.008, 0, 0.018]} rotation={[0.1, -0.3, 0]} scale={1.08} />
      <MiniCuffs position={[0, 0.018, 0.005]} scale={0.98} k={cuffK} />
    </group>
    {markers && <Marker position={[-0.115, 0.012, -0.082]} n={1} k={0.3} />}
    {/* #2 Baby corn */}
    <group position={[0, 0.025, 0.02]}>
      <BabyCorn position={[0, 0, 0]} rotation={[0.08, 0.15, 0]} scale={1.08} />
      <MiniCuffs position={[0, 0.02, 0.005]} scale={1.02} k={cuffK} />
    </group>
    {markers && <Marker position={[0, 0.012, -0.082]} n={2} k={0.3} />}
    {/* #3 Onion slice */}
    <group position={[0.115, 0.024, 0.02]}>
      <OnionSlice position={[0, 0, 0]} rotation={[0.1, -0.4, 0]} scale={1.1} />
      <MiniCuffs position={[0, 0.018, 0.005]} scale={1.02} k={cuffK} />
    </group>
    {markers && <Marker position={[0.115, 0.012, -0.082]} n={3} k={0.3} />}
  </group>
);

// =====================================================================================================
// COURTROOM
// =====================================================================================================
const DOCK: V3 = [0.60, 1.5, -2.82];
const courtRoom = (C: Cast, t: number) => {
  const I = C.judge;
  const pose = (tt: number) => {
    hideProps(I);
    const w = body(I, ps('judge', 0, -3.25, 0, tt, {
      poseId: 'sitIdle', clip: 'sit_table_idle_neutral_01',
      lookW: [0.6, 1.55, -2.6],
      face: tt > ev('gavel') - 0.3 && tt < ev('gavel') + 0.5 ? 'shout' : 'angry',
    }), tt, 1.25);
    const g = prop(I, 'gavel', 'Bip01_R_Hand', makeGavel, [8, 0, 0], [0, Math.PI / 2, 0]);
    const up = strike(tt, ev('gavel'), 0.42);
    rot(I.bones.Bip01_R_UpperArm, 1, 0, 0, -0.25 - up, I.root);
    rot(I.bones.Bip01_R_Forearm, 1, 0, 0, -0.7 - up * 0.6, I.root);
    w.updateMatrixWorld(true);
    return {w, g};
  };
  let bb = new THREE.Box3(), top = -1e9;
  pose(ev('gavel')).g.traverse((o: any) => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); const cy = (b.min.y + b.max.y) / 2; if (cy > top) { top = cy; bb = b; } });
  const blk: V3 = [(bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2];
  const {w} = pose(t);
  return <>
    <Court t={t} />
    <P o={w} />
    <CourtLife t={t} C={C} look={DOCK} />
    <ThreeSuspects position={DOCK} scale={1.55} cuffK={1} markers={true} yaw={-0.18} />
    <mesh position={[blk[0], blk[1] - 0.03, blk[2]]} castShadow><boxGeometry args={[0.3, 0.06, 0.26]} /><meshLambertMaterial color="#5A3019" /></mesh>
    {blk[1] - 0.06 > 1.5 && <mesh position={[blk[0], (blk[1] - 0.06 + 1.5) / 2, blk[2]]}><boxGeometry args={[0.07, blk[1] - 0.06 - 1.5, 0.07]} /><meshLambertMaterial color="#7A4526" /></mesh>}
  </>;
};

// =====================================================================================================
// CELL 28 (first unused cell in series_bible.md)
// =====================================================================================================
const cellBlock = (C: Cast, t: number) => {
  const g = guy(C, 'offB', -0.78, 1.98, 0.55, t, {face: 'angry', look: [0, 0.95, -0.2]});
  hand(g.I, 'R', [-0.52, 1.18, 1.54], 'fist');
  g.w.updateMatrixWorld(true);
  return <>
    <Cell t={t} days={0.35} marks={0} />
    <CellPlate text="ห้อง 28" position={[0, 2.12, 1.54]} w={0.64} />
    <P o={g.w} />
    {/* Pedestal table inside cell 28 with slight forward tilt so all 3 cuffed suspects read clearly behind the bars */}
    <mesh position={[0, 0.44, -0.25]} castShadow receiveShadow><boxGeometry args={[0.88, 0.88, 0.52]} /><meshLambertMaterial color="#5F656B" /></mesh>
    <ThreeSuspects position={[0, 0.92, -0.22]} scale={1.85} cuffK={1} markers={true} tilt={0.28} />
    <pointLight position={[0, 1.9, 0.8]} color="#E6F0FA" intensity={2.6} distance={5} decay={1.4} />
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 3.2]}><planeGeometry args={[14, 3.6]} /><meshLambertMaterial color="#8E918B" /></mesh>
    <mesh position={[0, 1.4, 5.0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[14, 2.8]} /><meshLambertMaterial color="#6F736D" /></mesh>
  </>;
};

// =====================================================================================================
// ALL 18 SHOTS
// =====================================================================================================
export const SHOT_FN: Record<string, (t: number, lt: number, C: Cast) => ShotOut> = {
  open: (t, lt, C) => {
    // Frame 0: MCU at the stall, eager face, spoon up, pad krapow plate in front of him
    const m = man(C, t, {face: 'open', look: add(PL, [0, 0.05, 0]), hands: () => ({R: REST_H, rs: 'fist'})});
    return {
      node: <>{stall(t)}<P o={m.w} /><Spoon a={bw(m.I, 'Bip01_R_Hand')} b={REST_T} /></>,
      cam: mv({pos: [SX + 0.34, 1.22, -0.92], look: [SX, 0.98, -2.35], fov: 46}, lt, {arrive: 0.06, push: 0.09}),
      bg: SKY,
    };
  },

  plate: (t, lt, C) => {
    // Overhead angle on the pad krapow plate; spoon dips into the crispy pork & green beans
    const d = sm((t - ev('dig') + 0.32) / 0.32);
    const m = man(C, t, {face: 'open', look: PL, hands: () => ({R: lerp3(REST_H, DIG_H, d), rs: 'fist'})});
    return {
      node: <>{stall(t)}<P o={m.w} /><Spoon a={bw(m.I, 'Bip01_R_Hand')} b={lerp3(REST_T, PILE, d)} load={d > 0.75} /></>,
      cam: mv({pos: [PL[0] + 0.04, TABLE_H + 0.95, PL[2] + 0.36], look: [PL[0], TABLE_H + 0.02, PL[2] + 0.03], fov: 38}, lt, {arrive: 0.04, push: 0.08}),
      bg: SKY,
    };
  },

  scoop: (t, lt, C) => {
    // 3/4 MCU from his right: lifts spoonful toward mouth, then freezes horrified on seeing the green bean
    const l = sm((t - ev('lift') + 0.35) / 0.4);
    const frz = t > ev('freeze');
    const hR = lerp3(DIG_H, SPOON_UP_H, l);
    const tip = lerp3(PILE, SPOON_UP_T, l);
    const m = man(C, t, {face: frz ? 'wide' : 'open', look: tip, hands: () => ({R: hR, rs: 'fist'})});
    return {
      node: <>{stall(t)}<P o={m.w} /><Spoon a={bw(m.I, 'Bip01_R_Hand')} b={tip} load={true} /></>,
      cam: mv({pos: [SX - 0.78, 1.24, -1.35], look: [SX - 0.02, 1.12, -2.25], fov: 42}, lt, {arrive: 0.05, push: 0.08}),
      bg: SKY,
    };
  },

  bean: (t, lt, C) => {
    // ECU on the spoon held up in front of him: snap zoom straight onto the bright green yardlong bean + shocked hand tremble + steady push-in (zero still frames!)
    const z = sm((t - ev('zoom')) / 0.16);
    const trem = t > ev('zoom') ? Math.sin(t * 26) * 0.0035 : 0;
    const hR: V3 = [SPOON_UP_H[0] + trem, SPOON_UP_H[1] + trem * 0.6, SPOON_UP_H[2]];
    const tip: V3 = [SPOON_UP_T[0] + trem * 1.3, SPOON_UP_T[1] + trem * 0.8, SPOON_UP_T[2]];
    const m = man(C, t, {face: 'wide', look: tip, hands: () => ({R: hR, rs: 'fist'})});
    return {
      node: <>{stall(t)}<P o={m.w} /><Spoon a={bw(m.I, 'Bip01_R_Hand')} b={tip} load={true} /></>,
      cam: mv({
        pos: [tip[0] - 0.04 + lt * 0.03, tip[1] + 0.18 - lt * 0.015, tip[2] + 0.46 - lt * 0.05],
        look: [tip[0], tip[1] + 0.01, tip[2]],
        fov: 36 - 12 * z - lt * 2.2,
      }, lt, {arrive: 0, push: 0.12, shake: near(t, [ev('zoom')], 0.12) ? 0.005 : 0.0012}),
      bg: SKY,
    };
  },

  accuse: (t, lt, C) => {
    // Low dramatic angle from table: he points straight at the plate, HangingPlate "ปลอมปนอาหาร" drops!
    const p = sm((t - ev('point') + 0.25) / 0.22);
    const z = sm((t - ev('plate')) / 0.16);
    const m = man(C, t, {
      face: t > ev('plate') - 0.08 ? 'shout' : 'angry',
      look: PL,
      hands: () => ({
        R: lerp3(REST_H, [SX - 0.12, TABLE_H + 0.26, -2.10], p),
        rs: 'point',
        L: [SX + 0.24, TABLE_H + 0.06, -2.18],
      }),
    });
    return {
      node: <>{stall(t)}<P o={m.w} /></>,
      cam: mv({pos: [SX + 0.56, 0.96, -1.28], look: [SX, 1.18, -2.42], fov: 56 - 11 * z}, lt, {arrive: 0.05, push: 0.06, shake: near(t, [ev('plate')], 0.12) ? 0.012 : 0}),
      bg: SKY,
    };
  },

  call: (t, lt, C) => {
    // Tight 3/4 MCU: brings 3D Phone cleanly to his right ear/cheek (visible from camera side!)
    const u = sm((t - ev('phoneUp') + 0.25) / 0.25);
    const m = man(C, t, {
      face: 'talk',
      look: [SX + 0.35, 1.2, -1.0],
      hands: () => ({
        R: lerp3([SX - 0.22, TABLE_H + 0.22, -2.14], [SX - 0.16, 1.13, -2.35], u),
        rs: 'fist',
      }),
    });
    const phPos = bw(m.I, 'Bip01_R_Hand');
    return {
      node: <>{stall(t)}<P o={m.w} /><Phone position={add(phPos, [-0.02, 0.05, 0.02])} rotation={[0.1, 1.25, 0.22]} /></>,
      cam: mv({pos: [SX - 0.66, 1.22, -1.36], look: [SX - 0.04, 1.12, -2.42], fov: 44}, lt, {arrive: 0.05, push: 0.08}),
      bg: SKY,
    };
  },

  surround: (t, lt, C) => {
    // Wide street shot: 2 police cars screech in framing the 4 officers surrounding the tiny steel table!
    const m = man(C, t, {face: 'half', look: [SX, 1.2, -1.2]});
    const a = guy(C, 'offA', SX - 0.68, -2.02, 1.48, t, {face: 'angry', look: PL});
    const b = guy(C, 'offB', SX + 0.68, -2.02, -1.48, t, {face: 'angry', look: PL});
    const c = guy(C, 'offC', SX - 0.56, -1.35, 2.55, t, {face: 'angry', look: PL});
    const ins = guy(C, 'insp', SX + 0.56, -1.35, -2.55, t, {face: 'angry', look: PL});
    return {
      node: <>{stall(t, {cars: true})}<P o={m.w} /><P o={a.w} /><P o={b.w} /><P o={c.w} /><P o={ins.w} /></>,
      cam: mv({pos: [SX + 0.15, 2.75, 4.1], look: [SX, 0.85, -1.55], fov: 54}, lt, {arrive: 0.06, push: 0.14, shake: near(t, [ev('brake')], 0.14) ? 0.01 : 0}),
      bg: SKY,
    };
  },

  tape: (t, lt, C) => {
    // Medium-close on the table: mini crime-scene tape wraps tightly around the pad krapow plate!
    const tk = sm((t - ev('tape') + 0.25) / 0.55);
    const m = man(C, t, {face: 'half', look: PL});
    const a = guy(C, 'offA', SX - 0.68, -2.02, 1.48, t, {face: 'angry', look: PL});
    const b = guy(C, 'offB', SX + 0.68, -2.02, -1.48, t, {face: 'angry', look: PL});
    hand(a.I, 'R', [PL[0] - 0.25, TABLE_H + 0.15, PL[2] + 0.22], 'open');
    hand(b.I, 'L', [PL[0] + 0.25, TABLE_H + 0.15, PL[2] + 0.22], 'open');
    a.w.updateMatrixWorld(true); b.w.updateMatrixWorld(true);
    return {
      node: <>{stall(t, {cars: true, tape: tk})}<P o={m.w} /><P o={a.w} /><P o={b.w} /></>,
      cam: mv({pos: [SX + 0.18, TABLE_H + 0.95, -0.78], look: [PL[0], TABLE_H + 0.08, PL[2]], fov: 42}, lt, {arrive: 0.05, push: 0.1}),
      bg: SKY,
    };
  },

  pick: (t, lt, C) => {
    // Side-angle MCU: offA's full face, uniform, and right arm holding tweezers are ALL in frame plucking a green bean!
    const pk = sm((t - ev('pluck') + 0.25) / 0.35);
    const lift = sm((t - ev('pluck') - 0.05) / 0.4);
    const tip: V3 = lerp3([PL[0] + 0.04, TABLE_H + 0.09, PL[2] + 0.03], [PL[0] - 0.06, TABLE_H + 0.30, PL[2] + 0.06], lift);
    const m = man(C, t, {face: 'half', look: tip});
    const a = guy(C, 'offA', SX - 0.68, -2.02, 1.42, t, {face: 'angry', look: tip});
    const shoulder: V3 = [SX - 0.56, 1.36, -1.86];
    hand(a.I, 'R', toward(tip, shoulder, 0.3), 'fist');
    a.w.updateMatrixWorld(true);
    return {
      node: <>
        {stall(t, {cars: true, tape: 1})}
        <P o={m.w} /><P o={a.w} />
        <Tongs17 a={bw(a.I, 'Bip01_R_Hand')} b={tip} open={1 - pk} />
        {lift > 0.05 && <GreenBean position={tip} rotation={[0.2, 0.5, 0.3]} scale={1.15} />}
      </>,
      cam: mv({pos: [SX - 0.18, 1.36, -0.08], look: [SX - 0.32, 1.12, -2.08], fov: 48}, lt, {arrive: 0.05, push: 0.08}),
      bg: SKY,
    };
  },

  cuff6: (t, lt, C) => {
    // Overhead ECU on dark EvidencePad: 6 green bean pieces in a 2×3 portrait grid (all 6 countable!) with markers 1–6 and 6 MiniCuffs!
    const u = cl((t - ev('cuff0')) / Math.max(0.05, ev('cuff1') - ev('cuff0')));
    return {
      node: <>
        {stall(t, {cars: true, beans: false, hidePlate: true})}
        <EvidencePad position={PAD_C} w={0.34} d={0.42} />
        {GRID6.map(([gx, gz], i) => {
          const ck = sm((u * 6 - i) / 0.85);
          const p: V3 = [PAD_C[0] + gx, PAD_C[1] + 0.022, PAD_C[2] + gz];
          return <React.Fragment key={i}>
            <GreenBean position={p} rotation={[0.1, 0.18 * (i % 2 ? 1 : -1), 0]} scale={1.08} />
            <MiniCuffs position={[p[0], p[1] + 0.018, p[2]]} scale={0.95} k={ck} />
            <Marker position={[p[0] + 0.044, PAD_C[1] + 0.012, p[2] - 0.032]} n={i + 1} k={0.22} />
          </React.Fragment>;
        })}
        {near(t, [ev('cuff0'), ev('cuff1')], 0.22) && <Stars center={add(PAD_C, [0, 0.06, 0])} t={t * 3} r={0.14} size={0.045} />}
      </>,
      cam: mv({pos: [PAD_C[0], TABLE_H + 0.86, PAD_C[2] + 0.24], look: [PAD_C[0], TABLE_H + 0.02, PAD_C[2] + 0.03], fov: 44}, lt, {arrive: 0.04, push: 0.06}),
      bg: SKY,
    };
  },

  search: (t, lt, C) => {
    // 3/4 shot showing offB's full face, uniform, and arm holding tweezers uncovering baby corn & onion!
    const dg = sm((t - ev('dig2') + 0.2) / 0.35);
    const tip: V3 = lerp3([PL[0] + 0.14, TABLE_H + 0.24, PL[2] - 0.06], [PL[0] + 0.065, TABLE_H + 0.08, PL[2] - 0.04], dg);
    const m = man(C, t, {face: 'wide', look: PL});
    const b = guy(C, 'offB', SX + 0.68, -2.02, -1.42, t, {face: 'wide', look: PL});
    const shoulder: V3 = [SX + 0.56, 1.36, -1.86];
    hand(b.I, 'L', toward(tip, shoulder, 0.3), 'fist');
    b.w.updateMatrixWorld(true);
    return {
      node: <>
        {stall(t, {cars: true, beans: false, accomplices: true, tape: 1})}
        <P o={m.w} /><P o={b.w} />
        <Tongs17 a={bw(b.I, 'Bip01_L_Hand')} b={tip} open={0.4 * (1 - dg)} />
      </>,
      cam: mv({pos: [SX + 0.18, 1.36, -0.08], look: [SX + 0.32, 1.12, -2.08], fov: 48}, lt, {arrive: 0.05, push: 0.08}),
      bg: SKY,
    };
  },

  gang: (t, lt, C) => {
    // ECU on dark EvidencePad: all 3 vegetable suspects (1. beans, 2. baby corn, 3. onion) fully inside 9:16!
    const ck = sm((t - ev('snap2') + 0.15) / 0.22);
    return {
      node: <>
        {stall(t, {cars: true, beans: false, accomplices: false, hidePlate: true})}
        <ThreeSuspects position={PAD_C} scale={1.0} cuffK={ck} markers={true} />
        {near(t, [ev('snap2')], 0.24) && <Stars center={add(PAD_C, [0, 0.06, 0.02])} t={t * 3} r={0.14} size={0.045} />}
      </>,
      cam: mv({pos: [PAD_C[0], TABLE_H + 0.96, PAD_C[2] + 0.42], look: [PAD_C[0], TABLE_H + 0.02, PAD_C[2] + 0.03], fov: 46}, lt, {arrive: 0.04, push: 0.07, shake: near(t, [ev('snap2')], 0.1) ? 0.008 : 0}),
      bg: SKY,
    };
  },

  court: (t, lt, C) => ({
    // Institutional frontal courtroom shot: judge + the 3 cuffed vegetables on the bench!
    node: courtRoom(C, t),
    cam: mv({pos: [0.45, 2.2, 1.15], look: [0.28, 1.82, -3.2], fov: 32}, lt, {arrive: 0.06, push: 0.08}),
    bg: {color: '#2A221B'},
  }),

  gavel: (t, lt, C) => ({
    // Tighter judge shot: judge's full head, shouting face, gavel, and sounding block cleanly framed!
    node: courtRoom(C, t),
    cam: mv({pos: [-0.26, 2.38, -0.35], look: [0.04, 2.08, -3.15], fov: 35}, lt, {arrive: 0.04, push: 0.08, shake: near(t, [ev('gavel')], 0.14) ? 0.016 : 0}),
    bg: {color: '#2A221B'},
  }),

  cell: (t, lt, C) => ({
    // Frontal cell 28 shot: all 3 cuffed vegetables behind bars + guard offB on the left!
    node: cellBlock(C, t),
    cam: mv({pos: [-0.08, 1.38, 4.25], look: [-0.18, 1.15, 0.2], fov: 48}, lt, {arrive: 0.06, push: 0.09}),
    bg: CELL_BG,
  }),

  seize: (t, lt, C) => {
    // Back at stall: insp's face + hands stamping "ยึดของกลาง" on the seized krapow box and lifting it away!
    const st = sm((t - ev('stamp') + 0.12) / 0.18);
    const tk = sm((t - ev('take')) / 0.45);
    const boxPos: V3 = lerp3([SX + 0.16, TABLE_H, -1.94], [SX + 0.46, TABLE_H + 0.42, -1.68], tk);
    const m = man(C, t, {face: tk > 0.2 ? 'wide' : 'half', look: boxPos});
    const ins = guy(C, 'insp', SX + 0.66, -1.78, -1.65, t, {face: 'angry', look: boxPos});
    if (tk > 0.05) {
      hand(ins.I, 'R', add(boxPos, [0.06, 0.04, 0.06]), 'fist');
      hand(ins.I, 'L', add(boxPos, [-0.08, 0.04, -0.04]), 'fist');
    } else {
      hand(ins.I, 'R', lerp3([SX + 0.16, TABLE_H + 0.34, -1.94], [SX + 0.16, TABLE_H + 0.14, -1.94], st), 'fist');
    }
    ins.w.updateMatrixWorld(true);
    return {
      node: <>
        {stall(t, {krapow: false, beans: false, accomplices: false, tape: 1 - tk})}
        <P o={m.w} /><P o={ins.w} />
        <SeizedBox position={boxPos} yaw={-0.15} stamped={st} />
      </>,
      cam: mv({pos: [SX - 0.18, 1.38, -0.18], look: [SX + 0.24, 1.08, -2.02], fov: 50}, lt, {arrive: 0.05, push: 0.08, shake: near(t, [ev('stamp')], 0.1) ? 0.01 : 0}),
      bg: SKY,
    };
  },

  plain: (t, lt, C) => {
    // Symmetry with `open`: he sits deadpan staring at his plate — now ONLY plain white rice!
    const m = man(C, t, {face: 'half', look: PL});
    return {
      node: <>{stall(t, {krapow: false, beans: false, accomplices: false})}<P o={m.w} /></>,
      cam: mv({pos: [SX + 0.34, 1.22, -0.92], look: [SX, 0.98, -2.35], fov: 46}, lt, {arrive: 0.05, push: 0.08}),
      bg: SKY,
    };
  },

  rice: (t, lt, C) => {
    // Symmetry with `plate` + closing silent gag: overhead on plain white rice; hand tilts fish sauce bottle & drops fall onto rice!
    const pr = sm((t - ev('pour')) / 0.45);
    const drops = sm((t - ev('pour') - 0.35) / 0.65);
    const bPos: V3 = lerp3([PL[0] - 0.25, TABLE_H + 0.02, PL[2] + 0.18], [PL[0] - 0.18, TABLE_H + 0.28, PL[2] + 0.01], pr);
    const bRot: V3 = [0, 0, -2.05 * pr];
    const m = man(C, t, {
      face: 'half',
      look: PL,
      hands: () => ({R: add(bPos, [-0.03, 0.04, -0.02]), rs: 'fist'}),
    });
    return {
      node: <>
        {stall(t, {krapow: false, beans: false, accomplices: false, sauceDrops: drops})}
        <P o={m.w} />
        <FishSauceBottle position={bPos} rotation={bRot} pouring={pr > 0.65 ? 1 : 0} t={t} />
      </>,
      cam: mv({pos: [PL[0] + 0.04, TABLE_H + 0.95, PL[2] + 0.36], look: [PL[0], TABLE_H + 0.02, PL[2] + 0.03], fov: 38}, lt, {arrive: 0.04, push: 0.06}),
      bg: SKY,
    };
  },
};
