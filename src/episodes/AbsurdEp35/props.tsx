import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {headFr} from '../lifekit/stage';
import {makeGasMask} from '../AbsurdEp21/props';

/** EP35 คดีบูลดัก — the new things only: the pack (photo of the real product front, the nutrition label on the back), the 5-pack bag, a plate
 *  of red stir-fried noodles, a fork, the sauce sachet, a red "3x" pack (the next level), the spice-level gauge, a small lab, a hazard sign,
 *  hazard tape, tongs, a stool and a crate; plus two things worn on heads: tears + swollen lips, and the hazmat hood with its gas mask.
 *  The noodles have no face; they only do what they do: they are spicy. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const HP = Math.PI / 2;

// ---- photo textures from public/absurd-cases/ep35/ (cropped from the shop listing, no app overlay)
const PHOTOS = ['single', 'multi', 'label'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-cases/ep35/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('ep35 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
const photo = (n: string) => once('ph-' + n, () => new THREE.MeshLambertMaterial({map: cache.get(n)!}));
const BLACK = () => PM('#1A1A1C', 'ep35-pack');

// =====================================================================================================
// THE PACK (one 140 g pack): ~1.8× real size so the print reads in the cast's hands. Origin = its centre; front (photo) faces local +z,
// the back (nutrition label: "กินได้ประมาณ 3 ครั้ง ต่อซอง") faces −z. `torn` 0→1: the top crimp strip rips off and flies up/away.
// =====================================================================================================
export const SP = {w: 0.27, h: 0.205, d: 0.03, crimp: 0.022};
export const Pack: React.FC<{position: V3; rotation?: V3; torn?: number; s?: number; empty?: boolean}> = ({position, rotation = [0, 0, 0], torn = 0, s = 1, empty}) => {
  const {w, h, d, crimp} = SP; const body = h - 2 * crimp; const dd = empty ? d * 0.45 : d;
  const side = BLACK(); const front = photo('single'), back = photo('label');
  const k = Math.min(1, Math.max(0, torn));
  return <group position={position} rotation={rotation} scale={s}>
    <mesh castShadow material={[side, side, side, side, front, back]}><boxGeometry args={[w, body, dd]} /></mesh>
    <mesh position={[0, -body / 2 - crimp / 2, 0]} material={side}><boxGeometry args={[w, crimp, dd * 0.35]} /></mesh>
    {k < 1 && <mesh position={[0.02 * k, body / 2 + crimp / 2 + 0.09 * k, 0.03 * k]} rotation={[0, 0, -0.9 * k]} material={side}><boxGeometry args={[w * (1 - 0.15 * k), crimp, dd * 0.35]} /></mesh>}
    {k >= 1 && <mesh position={[0, body / 2 + 0.002, 0]} material={MB('#0C0C0D', 'ep35-gap')}><boxGeometry args={[w * 0.96, 0.004, dd * 0.8]} /></mesh>}
  </group>;
};
// ---- the 5-pack bag: front photo, black sides/back, top crimp opened (torn) since before frame 0
export const MP = {w: 0.36, h: 0.38, d: 0.11};
export const Multi: React.FC<{position: V3; rotation?: V3; s?: number; open?: boolean}> = ({position, rotation = [0, 0, 0], s = 1, open = true}) => {
  const side = BLACK(), front = photo('multi');
  return <group position={position} rotation={rotation} scale={s}>
    <mesh castShadow position={[0, MP.h / 2, 0]} material={[side, side, side, side, front, side]}><boxGeometry args={[MP.w, MP.h, MP.d]} /></mesh>
    {open ? [-1, 1].map((z) => <mesh key={z} position={[0, MP.h + 0.012, z * MP.d * 0.42]} rotation={[z * 0.35, 0, 0]} material={side}><boxGeometry args={[MP.w, 0.03, 0.004]} /></mesh>)
      : <mesh position={[0, MP.h + 0.012, 0]} material={side}><boxGeometry args={[MP.w, 0.026, MP.d * 0.3]} /></mesh>}
  </group>;
};

// =====================================================================================================
// A PLATE OF BULDAK: a black round plate with a mound of red-orange stir-fried noodles. `eaten` 0→1 shrinks the mound.
// =====================================================================================================
const noodleCurves = (n: number, seed: number) => Array.from({length: n}, (_, i) => {
  const pts: THREE.Vector3[] = []; const a0 = hash(seed + i) * Math.PI * 2, r0 = 0.02 + hash(seed + i * 3) * 0.06;
  for (let j = 0; j < 9; j++) { const a = a0 + j * 0.75 + hash(seed + i * 7 + j) * 0.4, r = r0 + Math.sin(j * 1.3 + i) * 0.025;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0.012 + 0.04 * (1 - r / 0.11) * hash(seed + i + j * 5) + j * 0.002, Math.sin(a) * r)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0045, 5, false); });
export const Plate: React.FC<{position: V3; eaten?: number; s?: number; seed?: number}> = ({position, eaten = 0, s = 1, seed = 1}) => {
  const geos = useMemo(() => noodleCurves(26, seed), [seed]);
  const reds = [M('#E2642B', 0.55, 0, {}, 'ep35-nd1'), M('#C9431F', 0.55, 0, {}, 'ep35-nd2'), M('#EE8040', 0.5, 0, {}, 'ep35-nd3')];
  const keep = Math.max(0, 1 - eaten);
  return <group position={position} scale={s}>
    <mesh castShadow receiveShadow position={[0, 0.006, 0]} material={M('#1E1E20', 0.35, 0.2, {}, 'ep35-plate')}><cylinderGeometry args={[0.135, 0.12, 0.012, 28]} /></mesh>
    <mesh position={[0, 0.013, 0]} material={M('#2A2A2D', 0.3, 0.2, {}, 'ep35-plate2')}><cylinderGeometry args={[0.105, 0.105, 0.002, 28]} /></mesh>
    <group scale={[0.4 + 0.6 * keep, keep, 0.4 + 0.6 * keep]} visible={keep > 0.02}>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={reds[i % 3]} castShadow />)}
      {Array.from({length: 7}, (_, i) => <mesh key={'s' + i} position={[(hash(seed * 3 + i) - 0.5) * 0.12, 0.05 + hash(i) * 0.01, (hash(seed * 5 + i) - 0.5) * 0.12]} rotation={[hash(i) * 3, 0, hash(i + 4) * 3]} material={MB('#1C2416', 'ep35-nori')}><boxGeometry args={[0.018, 0.002, 0.006]} /></mesh>)}
    </group>
  </group>;
};
/** a fork; origin = the handle end, it points along local +z. `bite` = a twirl of noodles on the tines */
export const Fork: React.FC<{position: V3; quaternion?: THREE.Quaternion; rotation?: V3; bite?: boolean; s?: number}> = ({position, quaternion, rotation, bite, s = 1}) => {
  const st = M('#C9CDD2', 0.25, 0.8, {}, 'ep35-fork');
  return <group position={position} {...(quaternion ? {quaternion} : {rotation: rotation ?? [0, 0, 0]})} scale={s}>
    <mesh position={[0, 0, 0.07]} material={st}><boxGeometry args={[0.012, 0.004, 0.14]} /></mesh>
    <mesh position={[0, 0, 0.15]} material={st}><boxGeometry args={[0.022, 0.004, 0.02]} /></mesh>
    {[-1, -0.33, 0.33, 1].map((x) => <mesh key={x} position={[x * 0.009, 0, 0.185]} material={st}><boxGeometry args={[0.003, 0.003, 0.05]} /></mesh>)}
    {bite && <mesh position={[0, 0.004, 0.19]} rotation={[HP, 0, 0]} material={M('#DE5E28', 0.55, 0, {}, 'ep35-nd1b')}><torusGeometry args={[0.014, 0.008, 6, 12]} /></mesh>}
  </group>;
};
/** the red sauce sachet (origin = its centre, flat in local xy); `sq` 0→1 = squeezed */
export const Sachet: React.FC<{position: V3; rotation?: V3; sq?: number}> = ({position, rotation = [0, 0, 0], sq = 0}) =>
  <group position={position} rotation={rotation}><mesh castShadow scale={[1, 1 - 0.35 * sq, 1 - 0.6 * sq]} material={M('#C8231F', 0.4, 0.1, {}, 'ep35-sachet')}><boxGeometry args={[0.07, 0.1, 0.012]} /></mesh>
    <mesh position={[0, 0.054, 0]} material={M('#E8E2D6', 0.6, 0, {}, 'ep35-sachet2')}><boxGeometry args={[0.07, 0.01, 0.006]} /></mesh></group>;
// =====================================================================================================
// COOKING (the selling montage at the counter): a portable gas burner, a pot (water → rolling boil → noodle block → loose strands →
// drained → red with sauce → flakes), the noodle block and the flakes sachet. Origins at their base centres.
// =====================================================================================================
export const BURN = {w: 0.32, h: 0.09, d: 0.26, top: 0.13};   // top = the grate the pot stands on
export const Burner: React.FC<{position: V3; t: number; flame: number; knob?: number}> = ({position, t, flame, knob = 0}) => {
  const body = M('#1E2124', 0.5, 0.3, {}, 'ep35-burner'), plate = M('#B9BEC2', 0.3, 0.7, {}, 'ep35-bplate'), blue = MB('#4F8CFF', 'ep35-flame');
  const {w, h, d} = BURN;
  return <group position={position}>
    <mesh castShadow receiveShadow position={[0, h / 2, 0]} material={body}><boxGeometry args={[w, h, d]} /></mesh>
    <mesh receiveShadow position={[0, h + 0.002, 0]} material={plate}><boxGeometry args={[w - 0.02, 0.004, d - 0.02]} /></mesh>
    <mesh position={[0, h + 0.006, 0]} rotation={[HP, 0, 0]} material={body}><torusGeometry args={[0.07, 0.005, 6, 20]} /></mesh>
    {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * HP + 0.785) * 0.075, h + 0.02, Math.sin(i * HP + 0.785) * 0.075]} rotation={[0, -i * HP - 0.785, 0]} material={body}><boxGeometry args={[0.03, 0.04, 0.008]} /></mesh>)}
    <mesh position={[0, h + 0.006, 0]} material={body}><cylinderGeometry args={[0.025, 0.028, 0.008, 12]} /></mesh>
    {/* the knob on the front, turned by `knob` 0→1 */}
    <group position={[0.1, h * 0.5, d / 2 + 0.008]} rotation={[0, 0, -knob * 1.6]}>
      <mesh rotation={[HP, 0, 0]} material={plate}><cylinderGeometry args={[0.022, 0.022, 0.016, 14]} /></mesh>
      <mesh position={[0, 0.012, 0.009]} material={body}><boxGeometry args={[0.006, 0.026, 0.006]} /></mesh></group>
    {flame > 0.02 && <group position={[0, h + 0.008, 0]}>
      {Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2, f = 0.75 + 0.25 * Math.sin(t * 31 + i * 2.3) + 0.1 * hash(Math.floor(t * 20) + i);
        return <mesh key={i} position={[Math.cos(a) * 0.028, 0.012 * flame * f, Math.sin(a) * 0.028]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]} scale={[1, flame * f, 1]} material={blue}><coneGeometry args={[0.006, 0.026, 5]} /></mesh>; })}
      <pointLight position={[0, 0.03, 0.05]} color="#6A9BFF" intensity={0.12 * flame} distance={0.4} decay={2} /></group>}
  </group>;
};
const blockTex = () => tex('ep35-block', 256, 256, (g) => { g.fillStyle = '#E6C27A'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#C9A15A'; g.lineWidth = 5;
  for (let r = 0; r < 14; r++) { g.beginPath(); for (let x = 0; x <= 256; x += 8) { const y = r * 19 + 8 + Math.sin(x * 0.12 + r) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } });
/** the dried noodle block (square, wavy) */
export const NoodleBlock: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 1}) => {
  const m = once('ep35-block', () => new THREE.MeshLambertMaterial({map: blockTex()}));
  return <mesh castShadow position={position} rotation={rotation} scale={s} material={m}><boxGeometry args={[0.11, 0.03, 0.11]} /></mesh>;
};
export const POT = {r: 0.1, h: 0.1};
const potNoodleM = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({roughness: 0.5, metalness: 0}));
const PALE = ['#EBCB86', '#E2BE74', '#F0D59A'].map((c) => new THREE.Color(c)), REDS = ['#E2642B', '#C9431F', '#EE8040'].map((c) => new THREE.Color(c));
/** the pot. water 0→1 = full → drained; boil 0→1; block = the block's local position while it sinks/softens (null = none); loose 0→1 = the block
 *  has come apart into strands; red 0→1 = sauce stirred through; flakes 0→1; fill 1→0 = poured out. Handle along local +x. */
export const Pot: React.FC<{position: V3; rotation?: V3; t: number; water?: number; boil?: number; block?: V3 | null; loose?: number; red?: number; flakes?: number; fill?: number}> =
  ({position, rotation = [0, 0, 0], t, water = 1, boil = 0, block = null, loose = 0, red = 0, flakes = 0, fill = 1}) => {
  const geos = useMemo(() => noodleCurves(22, 9), []);
  const steel = M('#D3D7DA', 0.3, 0.45, {side: THREE.DoubleSide}, 'ep35-pot'), dark = M('#2A2C2E', 0.5, 0.2, {}, 'ep35-potH');
  const wat = M('#CFE3EA', 0.08, 0, {transparent: true, opacity: 0.55}, 'ep35-water');
  potNoodleM.forEach((m, i) => m.color.copy(PALE[i]).lerp(REDS[i], Math.min(1, Math.max(0, red))));
  const wl = 0.015 + 0.055 * water;   // water surface height
  const {r, h} = POT;
  return <group position={position} rotation={rotation}>
    <mesh castShadow material={steel} position={[0, h / 2, 0]}><cylinderGeometry args={[r, r * 0.95, h, 28, 1, true]} /></mesh>
    <mesh material={steel} position={[0, 0.003, 0]}><cylinderGeometry args={[r * 0.95, r * 0.95, 0.006, 28]} /></mesh>
    <mesh material={steel} position={[0, h, 0]} rotation={[HP, 0, 0]}><torusGeometry args={[r, 0.004, 6, 28]} /></mesh>
    <mesh castShadow material={dark} position={[r + 0.08, h * 0.8, 0]}><boxGeometry args={[0.16, 0.014, 0.024]} /></mesh>
    {water > 0.02 && <mesh material={wat} position={[0, wl, 0]} rotation={[-HP, 0, 0]}><circleGeometry args={[r * 0.97, 28]} /></mesh>}
    {water > 0.02 && boil > 0.05 && Array.from({length: 30}, (_, i) => { const ph = (t * 3.2 + hash(i) * 7) % 1, a = hash(i + 3) * 6.28, rr = Math.sqrt(hash(i + 9)) * r * 0.85;
      if (hash(i + 21) > boil) return null; return <mesh key={i} position={[Math.cos(a) * rr, wl + 0.002, Math.sin(a) * rr]} scale={0.002 + 0.005 * Math.sin(ph * Math.PI)} material={M('#F4FAFC', 0.1, 0, {transparent: true, opacity: 0.7}, 'ep35-bub')}><sphereGeometry args={[1, 8, 6, 0, Math.PI * 2, 0, HP]} /></mesh>; })}
    {block && loose < 0.98 && <NoodleBlock position={block} s={1 - 0.6 * loose} rotation={[0, 0.4, 0]} />}
    {loose > 0.02 && fill > 0.02 && <group position={[0, 0.006, 0]} scale={[0.8, 0.9 * loose * fill, 0.8]}>{geos.map((g, i) => <mesh key={i} geometry={g} material={potNoodleM[i % 3]} />)}</group>}
    {flakes > 0.02 && fill > 0.3 && Array.from({length: 14}, (_, i) => hash(i + 40) < flakes && <mesh key={i} position={[(hash(i + 1) - 0.5) * 0.12, 0.05 + hash(i + 2) * 0.012, (hash(i + 5) - 0.5) * 0.12]}
      rotation={[hash(i) * 3, hash(i + 8) * 3, 0]} material={MB(i % 3 ? '#1C2416' : '#E8DDBF', i % 3 ? 'ep35-nori' : 'ep35-sesame')}><boxGeometry args={i % 3 ? [0.012, 0.002, 0.008] : [0.004, 0.002, 0.003]} /></mesh>)}
  </group>;
};
const steamTex = () => tex('ep35-steam', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,255,255,0.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.clearRect(0, 0, 128, 128); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
/** soft steam wisps rising from a point (sprites, always facing the lens) */
export const Steam: React.FC<{from: V3; t: number; k?: number; n?: number; rise?: number; size?: number}> = ({from, t, k = 1, n = 7, rise = 0.32, size = 0.08}) => {
  const map = useMemo(() => steamTex(), []);
  return <group position={from}>{Array.from({length: n}, (_, i) => { const u = (t / 1.3 + i / n + hash(i + 50) * 0.1) % 1; const o = Math.sin(Math.PI * u) * 0.28 * k; if (o < 0.01) return null;
    return <sprite key={i} position={[(hash(i + 60) - 0.5) * 0.08 + 0.04 * Math.sin(t * 2 + i) * u, rise * u, (hash(i + 70) - 0.5) * 0.08]} scale={size * (0.5 + 1.2 * u)}>
      <spriteMaterial map={map} transparent opacity={o} depthWrite={false} toneMapped={false} /></sprite>; })}</group>;
};
/** the flakes sachet (seaweed + sesame), origin = its centre, flat in local xy */
export const FlakeSachet: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) =>
  <group position={position} rotation={rotation}><mesh castShadow material={M('#2E3134', 0.4, 0.3, {}, 'ep35-flk')}><boxGeometry args={[0.06, 0.08, 0.008]} /></mesh>
    <mesh position={[0, 0.044, 0]} material={M('#E8E2D6', 0.6, 0, {}, 'ep35-sachet2')}><boxGeometry args={[0.06, 0.008, 0.005]} /></mesh>
    <mesh position={[0, -0.005, 0.0045]} material={MB('#3F6B2A', 'ep35-flk2')}><boxGeometry args={[0.04, 0.03, 0.001]} /></mesh></group>;

/** the next level: a plain red pack with "3x" (drawn, not the brand art) */
const red3Tex = () => tex('ep35-3x', 512, 390, (g) => { g.fillStyle = '#C51D22'; g.fillRect(0, 0, 512, 390); g.fillStyle = '#8F1216'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 46, 512, 14);
  g.fillStyle = '#FFE14A'; g.font = F(900, 190); g.textAlign = 'center'; g.fillText('3x', 256, 230); g.fillStyle = '#FFFFFF'; g.font = F(800, 56); g.fillText('เผ็ดระดับ 5', 256, 320); });
export const Red3x: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => {
  const front = once('ep35-3x', () => new THREE.MeshLambertMaterial({map: red3Tex()})), side = PM('#A3161B', 'ep35-3xs');
  return <group position={position} rotation={rotation}><mesh castShadow material={[side, side, side, side, front, side]}><boxGeometry args={[SP.w, SP.h, SP.d]} /></mesh></group>;
};

// =====================================================================================================
// THE GAUGE on the lab wall: five bands, purple 1 → red 5 (the product's own chart), title on top; `v` 0…5 moves the needle
// from the left end (0) to the right end (5). Origin = the dial centre, faces +z. `lamp` lights the red bulb on top.
// =====================================================================================================
export const BANDS = ['#B06AC6', '#EE77A8', '#F2C230', '#F07E22', '#D9262C'];
const gaugeTex = () => tex('ep35-gauge', 512, 384, (g) => {
  g.fillStyle = '#F4F4F1'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#2A2D30'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 374);
  const cx = 256, cy = 300;
  BANDS.forEach((c, i) => { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 210, Math.PI + i * Math.PI / 5, Math.PI + (i + 1) * Math.PI / 5); g.closePath(); g.fillStyle = c; g.fill(); });
  g.beginPath(); g.arc(cx, cy, 110, Math.PI, 0); g.fillStyle = '#F4F4F1'; g.fill();
  g.fillStyle = '#1D1D1F'; g.font = F(900, 46); g.textAlign = 'center'; g.textBaseline = 'middle';
  BANDS.forEach((_, i) => { const a = Math.PI + (i + 0.5) * Math.PI / 5; g.fillText(String(i + 1), cx + Math.cos(a) * 160, cy + Math.sin(a) * 160); });
  g.font = F(800, 40); g.fillText('ระดับความเผ็ด', cx, 52);
});
export const Gauge: React.FC<{position: V3; v: number; lamp?: number; s?: number}> = ({position, v, lamp = 0, s = 1}) => {
  const face = once('ep35-gauge', () => new THREE.MeshBasicMaterial({map: gaugeTex(), toneMapped: false}));
  const a = Math.PI - (Math.max(0, Math.min(5.2, v)) / 5) * Math.PI;   // world angle from +x, counter-clockwise
  const W = 0.8, H = 0.6;   // the dial centre sits at 300/384 of the height
  return <group position={position} scale={s}>
    <mesh position={[0, H * (300 / 384 - 0.5), -0.006]} material={M('#3A3F44', 0.5, 0.4, {}, 'ep35-gframe')}><boxGeometry args={[W + 0.05, H + 0.05, 0.02]} /></mesh>
    <mesh position={[0, H * (300 / 384 - 0.5), 0.005]} material={face}><planeGeometry args={[W, H]} /></mesh>
    <group position={[0, 0, 0.012]} rotation={[0, 0, a]}><mesh position={[0.1, 0, 0]} material={MB('#141414', 'ep35-needle')}><boxGeometry args={[0.2, 0.018, 0.006]} /></mesh></group>
    <mesh position={[0, 0, 0.016]} rotation={[HP, 0, 0]} material={MB('#141414', 'ep35-needle')}><cylinderGeometry args={[0.025, 0.025, 0.01, 16]} /></mesh>
    <mesh position={[0, H * 300 / 384 + 0.06, 0.01]} material={lamp > 0.5 ? MB('#FF3B2F', 'ep35-lampOn') : M('#7A2420', 0.4, 0, {}, 'ep35-lampOff')}><sphereGeometry args={[0.045, 14, 10]} /></mesh>
    {lamp > 0.5 && <pointLight position={[0, H * 300 / 384 + 0.1, 0.2]} color="#FF4030" intensity={0.8} distance={1.6} decay={1.5} />}
  </group>;
};
// ---- the lab: white tiled back wall at z −1, a steel bench along x (top 0.92, z −0.35…0.25), glassware; open towards +z
const tileTex = () => tex('ep35-tile', 256, 256, (g) => { g.fillStyle = '#EEF2F3'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#C9D2D6'; g.lineWidth = 4;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }, [6, 3]);
export const BENCH = {y: 0.92, z0: -0.35, z1: 0.25};
export const Lab: React.FC = () => {
  const wall = once('ep35-tile', () => new THREE.MeshLambertMaterial({map: tileTex()})), steel = M('#B8BEC2', 0.35, 0.6, {}, 'ep35-steel');
  const glass = M('#DDEFF5', 0.1, 0, {transparent: true, opacity: 0.35}, 'ep35-glass');
  const liq = ['#5FBF7A', '#4F8FD6', '#E6C03A'].map((c, i) => M(c, 0.3, 0, {transparent: true, opacity: 0.8}, 'ep35-liq' + i));
  return <group>
    <mesh receiveShadow rotation={[-HP, 0, 0]} material={M('#C9CFD2', 0.8, 0, {}, 'ep35-lfloor')}><planeGeometry args={[8, 8]} /></mesh>
    <mesh position={[0, 1.6, -1]} material={wall}><planeGeometry args={[6, 3.2]} /></mesh>
    {[-2.2, 2.2].map((x) => <mesh key={x} position={[x, 1.6, 1]} rotation={[0, -Math.sign(x) * HP, 0]} material={wall}><planeGeometry args={[4, 3.2]} /></mesh>)}
    <mesh castShadow receiveShadow position={[0, BENCH.y - 0.02, (BENCH.z0 + BENCH.z1) / 2]} material={steel}><boxGeometry args={[2.2, 0.04, BENCH.z1 - BENCH.z0]} /></mesh>
    <mesh position={[0, (BENCH.y - 0.04) / 2, (BENCH.z0 + BENCH.z1) / 2 - 0.05]} material={M('#E4E7E8', 0.7, 0, {}, 'ep35-cab')}><boxGeometry args={[2.1, BENCH.y - 0.04, BENCH.z1 - BENCH.z0 - 0.1]} /></mesh>
    {[[-0.8, -0.2, 0.06, 0.16, 0], [-0.62, -0.25, 0.05, 0.22, 1], [0.75, -0.22, 0.07, 0.14, 2], [0.9, -0.15, 0.03, 0.2, 0]].map(([x, z, r, h, c], i) => <group key={i} position={[x, BENCH.y, z]}>
      <mesh position={[0, h / 2, 0]} material={glass}><cylinderGeometry args={[r, r, h, 14, 1, true]} /></mesh>
      <mesh position={[0, h * 0.3, 0]} material={liq[c]}><cylinderGeometry args={[r * 0.94, r * 0.94, h * 0.6, 14]} /></mesh></group>)}
    <mesh position={[0, 2.95, 0]} material={MB('#F6FAFC', 'ep35-ltube')}><boxGeometry args={[1.6, 0.04, 0.12]} /></mesh>
  </group>;
};
/** a white test dish on the bench; `sauce` 0→1 = the red blob squeezed onto it */
export const Dish: React.FC<{position: V3; sauce: number}> = ({position, sauce}) => <group position={position}>
  <mesh receiveShadow position={[0, 0.006, 0]} material={M('#F6F6F4', 0.3, 0, {}, 'ep35-dish')}><cylinderGeometry args={[0.08, 0.075, 0.012, 24]} /></mesh>
  {sauce > 0.01 && <mesh position={[0, 0.013, 0]} scale={[sauce, 0.5 + 0.5 * sauce, sauce]} material={M('#B3170F', 0.25, 0, {}, 'ep35-sauce')}><sphereGeometry args={[0.05, 16, 8, 0, Math.PI * 2, 0, HP]} /></mesh>}
</group>;

// =====================================================================================================
// SIGNS, TAPE, TONGS, FURNITURE
// =====================================================================================================
const hazTex = () => tex('ep35-haz', 512, 512, (g) => {
  g.clearRect(0, 0, 512, 512); g.save(); g.translate(256, 256); g.rotate(Math.PI / 4);
  g.fillStyle = '#1B1B1B'; g.fillRect(-176, -176, 352, 352); g.fillStyle = '#F2C230'; g.fillRect(-164, -164, 328, 328); g.restore();
  g.fillStyle = '#1B1B1B'; g.textAlign = 'center'; g.font = F(900, 150); g.fillText('!', 256, 250);
  g.font = F(800, 52); g.fillText('อันตราย', 256, 330); g.font = F(700, 34); g.fillText('สารเผ็ด', 256, 380);
});
export const HazSign: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 0.6}) => {
  const m = once('ep35-haz', () => new THREE.MeshBasicMaterial({map: hazTex(), transparent: true, toneMapped: false}));
  return <mesh position={position} rotation={rotation} material={m}><planeGeometry args={[s, s]} /></mesh>;
};
const tapeTex = () => tex('ep35-tape', 512, 64, (g) => { g.fillStyle = '#F2C230'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#161616';
  for (let i = -2; i < 12; i++) { g.beginPath(); g.moveTo(i * 48, 64); g.lineTo(i * 48 + 24, 64); g.lineTo(i * 48 + 48, 0); g.lineTo(i * 48 + 24, 0); g.fill(); } }, [4, 1]);
/** a strip of hazard tape from a to b (a plane facing `normal`), `k` 0→1 = unrolled from a */
export const Tape: React.FC<{a: V3; b: V3; k?: number; up?: V3}> = ({a, b, k = 1, up = [0, 0, 1]}) => {
  if (k <= 0.01) return null;
  const m = once('ep35-tape', () => new THREE.MeshBasicMaterial({map: tapeTex(), side: THREE.DoubleSide, toneMapped: false}));
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b).sub(A).multiplyScalar(k).add(A); const L = A.distanceTo(B); const mid = A.clone().add(B).multiplyScalar(0.5);
  const x = B.clone().sub(A).normalize(), z = new THREE.Vector3(...up).normalize(), y = z.clone().cross(x).normalize(); z.copy(x.clone().cross(y));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  return <mesh position={mid} quaternion={q} material={m}><planeGeometry args={[L, 0.075]} /></mesh>;
};
/** long steel tongs, origin = the grip, pointing along local +z; `open` 0→1 */
export const Tongs: React.FC<{position: V3; quaternion?: THREE.Quaternion; rotation?: V3; open?: number}> = ({position, quaternion, rotation, open = 0}) => {
  const st = M('#C3C8CC', 0.3, 0.7, {}, 'ep35-tongs');
  return <group position={position} {...(quaternion ? {quaternion} : {rotation: rotation ?? [0, 0, 0]})}>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (0.008 + 0.025 * open), 0, 0.2]} rotation={[0, -s * 0.06 * open, 0]} material={st}><boxGeometry args={[0.01, 0.018, 0.42]} /></mesh>)}
  </group>;
};
export const Stool: React.FC<{position: V3}> = ({position}) => <group position={position}>
  <mesh castShadow position={[0, 0.43, 0]} material={PM('#6A6F72', 'ep35-stool')}><cylinderGeometry args={[0.17, 0.17, 0.04, 14]} /></mesh>
  {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.11, 0.21, Math.sin(i * 2.1) * 0.11]} material={PM('#4A4E51', 'ep35-stoolL')}><boxGeometry args={[0.025, 0.42, 0.025]} /></mesh>)}
</group>;
export const CRATE = 0.58;
export const Crate: React.FC<{position: V3}> = ({position}) => <group position={position}>
  <mesh castShadow receiveShadow position={[0, CRATE / 2, 0]} material={PM('#8A6A45', 'ep35-crate')}><boxGeometry args={[0.6, CRATE, 0.6]} /></mesh>
  {[-0.18, 0, 0.18].map((y) => <mesh key={y} position={[0, CRATE / 2 + y, 0.301]} material={PM('#6E5236', 'ep35-crate2')}><boxGeometry args={[0.6, 0.03, 0.002]} /></mesh>)}
</group>;

// =====================================================================================================
// ON HEADS (head frame, cm: y up, z out of the face; eyes at y ≈ 17, mouth at y ≈ 6.5, face front z ≈ 12.5).
// Set EVERY frame for every instance drawn (frames render out of order and instances are shared): off = hidden.
// =====================================================================================================
type FaceFx = {tears: THREE.Mesh[]; drops: THREE.Mesh[]; lips: THREE.Mesh[]; blush: THREE.Mesh[]};
const fx = new WeakMap<any, FaceFx>();
const tearM = new THREE.MeshBasicMaterial({color: '#7CC8F2', transparent: true, opacity: 0.85, toneMapped: false});
const lipM = new THREE.MeshStandardMaterial({color: '#B03A36', roughness: 0.42, metalness: 0, emissive: '#2A0604', emissiveIntensity: 0.15});   // swollen rose, a little wet
const gapM = new THREE.MeshBasicMaterial({color: '#2E0F0E'});
const blushM = new THREE.MeshBasicMaterial({color: '#E8452E', transparent: true, opacity: 0.45, depthWrite: false});
// the BOX head is an 8-sided cylinder (r 11.5 top → 12.5 bottom, centre z 1.5, a vertex at x = 0): the front is a ridge, its two
// facets slope back 22.5° — anything put on a flat z plane floats off the cheeks. FZ = the facet surface; FA = the facet's yaw.
const FZ = (x: number, y: number) => 1.5 + 12 - (y - 13.5) / 25 - 0.414 * Math.abs(x), FA = 0.3927;
const faceFx = (I: any): FaceFx => { let f = fx.get(I); if (f) return f; const h = headFr(I);
  const tears = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 0.4), tearM); m.position.set(s * 5.6, 15, FZ(5.6, 8) + 0.25); m.rotation.y = s * FA; h.add(m); return m; });
  const drops = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), tearM); h.add(m); return m; });
  // upper lip, lower lip, the dark mouth gap: ellipsoids sunk into the head on the ridge, so only the bulge shows and the corners tuck in
  const lips = [lipM, lipM, gapM].map((mt) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), mt); h.add(m); return m; });
  const blush = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.CircleGeometry(2.7, 16), blushM); m.position.set(s * 6.2, 10.5, FZ(6.2, 10.5) + 0.08); m.rotation.y = s * FA; h.add(m); return m; });
  [...tears, ...drops, ...lips, ...blush].forEach((m) => { m.frustumCulled = false; }); f = {tears, drops, lips, blush}; fx.set(I, f); return f; };
/** tears 0→1 = the streaks run down from the eyes to the chin (drops fall once full); swell 0→1 = big red lips + red cheeks */
export const spicy = (I: any, t: number, tears: number, swell: number) => { const f = faceFx(I);
  const L = 15 * Math.min(1, Math.max(0, tears));
  f.tears.forEach((m) => { m.visible = L > 0.3; m.scale.y = Math.max(0.01, L); m.position.y = 15.5 - L / 2; });
  f.drops.forEach((m, i) => { const ph = (t * 1.3 + i * 0.37 + (i % 2) * 0.13) % 1; m.visible = tears > 0.95; m.position.set((i % 2 ? 1 : -1) * 5.6, 0.5 - ph * 16, FZ(5.6, 0.5) + 0.6 + ph * 1.5); });
  const s = Math.min(1.08, swell * (1 + 0.25 * Math.sin(Math.min(1, swell) * Math.PI)));
  const [up, lo, gap] = f.lips, on = swell > 0.02, W = 3.6 + 1.0 * s, Z = FZ(0, 6.9), D = 2.2;   // half-width ends inside the tear streaks (x 5.6)
  const ru = 0.7 + 1.0 * s, rl = 0.85 + 1.4 * s, pu = 0.45 + 1.1 * s, pl = 0.6 + 1.4 * s;   // heights; how far each bulges out (the lower lip more, and droops)
  up.visible = lo.visible = gap.visible = on;
  up.scale.set(W, ru, D + pu); up.position.set(0, 7.15 + 0.8 * ru, Z - D);
  lo.scale.set(W * 0.92, rl, D + pl); lo.position.set(0, 6.65 - 0.8 * rl, Z - D); lo.rotation.x = 0.15 * s;
  gap.scale.set(W * 0.86, 0.3 + 0.4 * s, D + 0.25); gap.position.set(0, 6.9, Z - D);
  f.blush.forEach((m) => { m.visible = on; m.scale.setScalar(0.5 + 0.5 * Math.min(1, swell)); });
};
/** the hazmat hood (yellow, over the head and down to the shoulders) + the gas mask (EP21) — once per instance */
const hoods = new WeakSet<any>();
export const hazmat = (I: any) => { if (hoods.has(I)) return; hoods.add(I); const h = headFr(I);
  const suit = PM('#E3BC1F', 'ep35-hood');
  const hood = new THREE.Mesh(new THREE.BoxGeometry(33, 36, 27), suit); hood.position.set(0, 15, -2.5); h.add(hood);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(31, 4, 4), suit); rim.position.set(0, 31, 11.5); h.add(rim);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(26, 14, 1), new THREE.MeshLambertMaterial({color: '#BFD6E0', transparent: true, opacity: 0.35})); visor.position.set(0, 21, 13.2); h.add(visor);
  const mask = makeGasMask(); h.add(mask);
  [hood, rim, visor].forEach((m) => { m.castShadow = true; m.frustumCulled = false; });
};
