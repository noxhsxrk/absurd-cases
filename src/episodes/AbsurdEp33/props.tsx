import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {label} from '../AbsurdEp8/props';

/** EP33 คดีตำเส้นพวง — the new things only: the พวง (the product: a header card and four sealed sets, the sets textured with the real
 *  product photo), the 16 evidence tags, a megaphone, a dining table + chair, a wall peg, and a bowl of the finished dish.
 *  The พวง has no face; it only does what a pack does: lies there with four things in each set. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---- textures from public/absurd-cases/ep33/ (cropped from the shop listing): bagA / bagB = one set each (bagB is the mirrored layout)
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-cases/ep33/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
const useTex = (n: string) => {
  const [tx, setTx] = useState<THREE.Texture | null>(cache.get(n) ?? null);
  const [h] = useState(() => cache.has(n) ? null : delayRender('ep33 ' + n));
  useEffect(() => { if (cache.has(n)) { if (h !== null) continueRender(h); return; } load(n).then((t) => { setTx(t); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return tx;
};
const mats = new Map<string, THREE.Material>();
const photoMat = (n: string, tx: THREE.Texture) => { if (!mats.has(n)) mats.set(n, new THREE.MeshStandardMaterial({map: tx, roughness: 0.85, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: 0.08})); return mats.get(n)!; };

// =====================================================================================================
// THE พวง. Local frame: origin = the top middle of the header card; the strip hangs down local −y; the print faces local +z.
// Lay it flat with rotation [-π/2, 0, 0] (it then runs towards +z, print up). `open` 0..1 = how much of it is unrolled; the rest is a
// roll under the last open set. `gone` = sets taken out (from the end), e.g. 1 after he cooks one.
// =====================================================================================================
export const PG = {w: 0.27, hd: 0.12, sets: [0.252, 0.233, 0.252, 0.233], d: 0.03};
export const PG_LEN = PG.hd + PG.sets.reduce((a, b) => a + b, 0);
/** the local y (negative) of the top edge of set i, and of its middle */
export const setTop = (i: number) => -PG.hd - PG.sets.slice(0, i).reduce((a, b) => a + b, 0);
export const setMid = (i: number) => setTop(i) - PG.sets[i] / 2;
/** where the four items sit in a set, as fractions of the set (x from the left, y from the top); B is the mirrored layout */
export const ITEMS: Record<'A' | 'B', [number, number][]> = {A: [[0.42, 0.16], [0.18, 0.66], [0.48, 0.6], [0.82, 0.5]], B: [[0.6, 0.16], [0.2, 0.55], [0.5, 0.62], [0.83, 0.7]]};
/** a point on the strip (set i, item j) in the strip's local frame, slightly in front of the print */
export const itemLocal = (i: number, j: number, dz = 0.02): V3 => { const [fx, fy] = ITEMS[i % 2 ? 'B' : 'A'][j]; return [(fx - 0.5) * PG.w, setTop(i) - fy * PG.sets[i], PG.d / 2 + dz]; };
const headerMat = () => mats.get('hdr') ?? (mats.set('hdr', new THREE.MeshStandardMaterial({roughness: 0.5, emissive: '#FFFFFF', emissiveIntensity: 0.2, map: null as any})), mats.get('hdr')!);
const headerTex = () => tex('ep33-header', 540, 240, (g) => {
  const gr = g.createLinearGradient(0, 0, 540, 240); gr.addColorStop(0, '#F26A2E'); gr.addColorStop(1, '#E0441F'); g.fillStyle = gr; g.fillRect(0, 0, 540, 240);
  g.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = -4; i < 12; i++) { g.save(); g.translate(i * 60, 0); g.rotate(0.5); g.fillRect(0, -40, 18, 400); g.restore(); }
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(270, 26, 13, 0, 7); g.fill();   // the hanging hole
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = F(800, 30); g.fillStyle = '#FFF4D6'; g.fillText('SOM TUM WITH NOODLE', 270, 62);
  g.font = F(900, 112); g.lineJoin = 'round'; g.lineWidth = 22; g.strokeStyle = '#B3151B'; g.strokeText('ตำเส้นพวง', 270, 150); g.fillStyle = '#FFFFFF'; g.fillText('ตำเส้นพวง', 270, 150);
  g.font = F(700, 26); g.fillStyle = '#FFF4D6'; g.fillText('4 ชุด  ·  ครบทุกอย่างในซอง', 270, 214);
});
export const Puang: React.FC<{position: V3; rotation?: V3; open?: number; gone?: number; s?: number}> = ({position, rotation = [0, 0, 0], open = 1, gone = 0, s = 1}) => {
  const ta = useTex('bagA'), tb = useTex('bagB'); const hm = headerMat() as THREE.MeshStandardMaterial;
  if (!hm.map) { const t = headerTex(); hm.map = t; hm.emissiveMap = t; hm.needsUpdate = true; }
  const film = M('#EEF2F4', 0.45, 0, {transparent: true, opacity: 0.35}, 'film'), seal = M('#D9DDE0', 0.3, 0, {transparent: true, opacity: 0.6}, 'seal');
  const n = 4 - gone; const shown = open * n;   // sets fully open = floor(shown); the roll holds the rest
  const k = Math.min(n, Math.floor(shown + 1e-3)); const rollR = 0.012 + 0.008 * (n - shown);
  const yEnd = k > 0 ? setTop(k - 1) - PG.sets[k - 1] : -PG.hd;
  return <group position={position} rotation={rotation} scale={s}>
    <mesh position={[0, -PG.hd / 2, 0]} castShadow><boxGeometry args={[PG.w, PG.hd, 0.006]} /><meshStandardMaterial color="#E0441F" roughness={0.5} /></mesh>
    <mesh position={[0, -PG.hd / 2, 0.0035]} material={hm}><planeGeometry args={[PG.w, PG.hd]} /></mesh>
    <mesh position={[0, -PG.hd / 2, -0.0035]} rotation={[0, Math.PI, 0]} material={hm}><planeGeometry args={[PG.w, PG.hd]} /></mesh>
    {Array.from({length: k}, (_, i) => { const tx = i % 2 ? tb : ta; const h = PG.sets[i]; const y = setMid(i);
      return <group key={i} position={[0, y, 0]}>
        <mesh position={[0, 0, 0]} castShadow><boxGeometry args={[PG.w * 0.97, h * 0.96, PG.d]} /><meshStandardMaterial color="#E96B3C" roughness={0.6} /></mesh>
        {tx && <mesh position={[0, 0, PG.d / 2 + 0.001]} material={photoMat(i % 2 ? 'bagB' : 'bagA', tx)}><planeGeometry args={[PG.w, h]} /></mesh>}
        <mesh position={[0, 0, PG.d / 2 + 0.004]} material={film}><planeGeometry args={[PG.w * 0.99, h * 0.97]} /></mesh>
        <mesh position={[0, h / 2 - 0.006, 0]} material={seal}><boxGeometry args={[PG.w, 0.012, PG.d + 0.004]} /></mesh>
      </group>; })}
    {k < n && <mesh position={[0, yEnd - rollR, rollR * 0.4]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[rollR, rollR, PG.w * 0.97, 16]} /><meshStandardMaterial color="#E9875C" roughness={0.5} /></mesh>}
  </group>;
};

// =====================================================================================================
// EVIDENCE TAGS: yellow tent markers with black numbers (1–16), standing on a flat surface. k 0..1 = pop-in.
// =====================================================================================================
export const Tag: React.FC<{position: V3; n: number; k: number; yaw?: number; s?: number}> = ({position, n, k, yaw = 0, s = 1}) => {
  if (k <= 0.001) return null; const p = Math.min(1, k * 1.25) - 0.25 * Math.max(0, k * 1.25 - 1) * 0; const sc = s * (k < 1 ? 1.25 * Math.sin(k * Math.PI * 0.62) / Math.sin(0.62 * Math.PI) * 0.8 + 0.2 * k : 1);
  const mt = label(`ep33-tag${n}`, 128, 128, '#F4C21A', '#141414', [String(n)], 92);
  return <group position={position} rotation={[0, yaw, 0]} scale={sc * p}>
    {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0.026, sd * 0.012]} rotation={[sd * 0.42, sd > 0 ? 0 : Math.PI, 0]} material={mt}><planeGeometry args={[0.05, 0.058]} /></mesh>)}
  </group>;
};

// =====================================================================================================
// small things
// =====================================================================================================
/** a white megaphone; origin = the grip; the bell points local +z */
export const Megaphone: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 1}) => <group position={position} rotation={rotation} scale={s}>
  <mesh position={[0, 0.07, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={M('#F2F2EE', 0.35, 0, {}, 'mg')} castShadow><cylinderGeometry args={[0.11, 0.035, 0.28, 14, 1, true]} /></mesh>
  <mesh position={[0, 0.07, 0.235]} rotation={[Math.PI / 2, 0, 0]} material={M('#C62828', 0.4, 0, {}, 'mgr')}><torusGeometry args={[0.108, 0.01, 6, 18]} /></mesh>
  <mesh position={[0, 0.07, -0.06]} rotation={[Math.PI / 2, 0, 0]} material={M('#2A2C30', 0.5, 0, {}, 'mgk')}><cylinderGeometry args={[0.04, 0.04, 0.07, 10]} /></mesh>
  <mesh position={[0, 0.02, -0.03]} material={M('#2A2C30', 0.5, 0, {}, 'mgk')}><boxGeometry args={[0.03, 0.1, 0.04]} /></mesh>
</group>;

export const TBL = {w: 0.9, d: 1.5, h: 0.75};
/** a wooden dining table, origin = the floor under its middle, long side along z */
export const DiningTable: React.FC<{position: V3}> = ({position}) => { const wood = M('#B98A5A', 0.55, 0, {}, 'dtw'), leg = M('#8A6240', 0.6, 0, {}, 'dtl');
  return <group position={position}>
    <mesh position={[0, TBL.h - 0.02, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[TBL.w, 0.04, TBL.d]} /></mesh>
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <mesh key={a + ':' + b} position={[a * (TBL.w / 2 - 0.06), (TBL.h - 0.04) / 2, b * (TBL.d / 2 - 0.06)]} material={leg} castShadow><boxGeometry args={[0.05, TBL.h - 0.04, 0.05]} /></mesh>))}
  </group>; };
/** a plain chair facing +z (rotate with yaw), origin = the floor under the seat's middle */
export const Chair: React.FC<{position: V3; yaw?: number}> = ({position, yaw = 0}) => { const wood = M('#9C6E44', 0.6, 0, {}, 'chw');
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.45, 0]} material={wood} castShadow><boxGeometry args={[0.44, 0.04, 0.42]} /></mesh>
    <mesh position={[0, 0.78, -0.2]} material={wood} castShadow><boxGeometry args={[0.44, 0.5, 0.03]} /></mesh>
    {[-1, 1].flatMap((a) => [-1, 1].map((b) => <mesh key={a + ':' + b} position={[a * 0.19, 0.22, b * 0.18]} material={wood}><boxGeometry args={[0.035, 0.44, 0.035]} /></mesh>))}
  </group>; };
/** a peg on the wall, facing +z; the พวง's header hangs from its tip */
export const Peg: React.FC<{position: V3}> = ({position}) => <group position={position}>
  <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]} material={M('#C9CDD0', 0.3, 0.8, {}, 'peg')}><cylinderGeometry args={[0.008, 0.008, 0.08, 8]} /></mesh>
  <mesh material={M('#C9CDD0', 0.3, 0.8, {}, 'peg')}><cylinderGeometry args={[0.025, 0.025, 0.01, 12]} /></mesh>
</group>;
/** a bundle of rice noodles (the judge pulls it out of a set): white strands hanging from a pinch at the origin, length L down local −y */
export const Noodles: React.FC<{position: V3; rotation?: V3; L?: number; sway?: number}> = ({position, rotation = [0, 0, 0], L = 0.32, sway = 0}) => { const w = M('#F4F1E8', 0.4, 0, {}, 'ndl');
  return <group position={position} rotation={rotation}>{Array.from({length: 14}, (_, i) => { const a = hash(i + 3), b = hash(i * 5 + 1);
    const x = (a - 0.5) * 0.05, z = (b - 0.5) * 0.03, l = L * (0.8 + 0.25 * hash(i * 9));
    return <mesh key={i} position={[x + Math.sin(sway + i) * 0.01, -l / 2, z]} rotation={[0, 0, (a - 0.5) * 0.15 + 0.06 * Math.sin(sway * 1.3 + i)]} material={w}><boxGeometry args={[0.006, l, 0.002]} /></mesh>; })}</group>; };
/** the finished dish: a white bowl of ตำเส้น in red-orange dressing, chilli flakes, pork-rind pieces, a lime wedge. origin = the bowl's foot */
export const Bowl: React.FC<{position: V3; eaten?: number}> = ({position, eaten = 0}) => { const lvl = 0.065 - 0.025 * eaten;
  return <group position={position}>
    <mesh position={[0, 0.045, 0]} castShadow><cylinderGeometry args={[0.13, 0.07, 0.09, 24, 1, true]} /><meshStandardMaterial color="#F7F6F2" roughness={0.25} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.002, 0]}><cylinderGeometry args={[0.07, 0.07, 0.004, 20]} /><meshStandardMaterial color="#F7F6F2" roughness={0.25} /></mesh>
    <mesh position={[0, lvl, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M('#D2541E', 0.3, 0, {}, 'sauce')}><circleGeometry args={[0.07 + 0.06 * lvl / 0.09, 24]} /></mesh>
    {Array.from({length: 26}, (_, i) => { const a = hash(i) * 6.28, r = 0.08 * Math.sqrt(hash(i + 50));
      return <mesh key={'n' + i} position={[Math.cos(a) * r, lvl + 0.006 + 0.006 * hash(i + 9), Math.sin(a) * r]} rotation={[Math.PI / 2, 0, a + hash(i + 4)]} material={M('#F2EBDA', 0.4, 0, {}, 'ndl2')}><torusGeometry args={[0.02 + 0.015 * hash(i + 7), 0.0025, 4, 10, 4]} /></mesh>; })}
    {Array.from({length: 7}, (_, i) => { const a = hash(i + 80) * 6.28, r = 0.07 * Math.sqrt(hash(i + 90));
      return <mesh key={'r' + i} position={[Math.cos(a) * r, lvl + 0.018, Math.sin(a) * r]} rotation={[hash(i) * 2, a, hash(i + 3)]} material={M('#E9C27A', 0.5, 0, {}, 'rind')}><boxGeometry args={[0.03, 0.008, 0.02]} /></mesh>; })}
    {Array.from({length: 30}, (_, i) => { const a = hash(i + 200) * 6.28, r = 0.09 * Math.sqrt(hash(i + 300));
      return <mesh key={'c' + i} position={[Math.cos(a) * r, lvl + 0.016, Math.sin(a) * r]} rotation={[0, a, 0]} material={MB(i % 3 ? '#B3201A' : '#E8A030')}><boxGeometry args={[0.006, 0.003, 0.005]} /></mesh>; })}
    <mesh position={[0.06, lvl + 0.02, -0.04]} rotation={[0.4, 0.6, 0]} material={M('#7DBA3A', 0.45, 0, {}, 'lime')}><sphereGeometry args={[0.022, 10, 8, 0, Math.PI]} /></mesh>
  </group>; };
