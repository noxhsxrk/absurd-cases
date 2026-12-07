import React from 'react';
import * as THREE from 'three';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {HP, hash} from '../lifekit/acts';
import {HANDLE} from './data';

/** EP39 คดีป้ายราคาทอง — the new things only: the price board (the accused: LED digits, no face), its cuffs, the gold shop, cash and a velvet
 *  tray, the wall of forty statements, and the engagement room where the bride still waits. */
export type V3 = [number, number, number];
const Bx = (p: V3, s: V3, m: THREE.Material, k?: React.Key, r: V3 = [0, 0, 0]) => <mesh key={k} position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
const GOLD = () => once('gold39', () => new THREE.MeshStandardMaterial({color: '#F5B93A', roughness: 0.28, metalness: 0.55, emissive: '#7A4A00', emissiveIntensity: 0.35}));

// =====================================================================================================
// THE PRICE. Bar gold, baht per baht-weight, for announcement n = 1…40 of the day. The real day (7 Dec 2569) closed at 60,600 after 40
// changes, 350 down; the steps between are made up. No two announcements in a row are the same.
// =====================================================================================================
export const PRICE: number[] = (() => { const a = [60950]; for (let n = 1; n <= 40; n++) { let p = 60950 - Math.round((350 * n / 40 + 420 * Math.sin(n * 1.9) * Math.sin(Math.PI * n / 40)) / 50) * 50;
  if (n === 4) p = a[3] + 450; if (p === a[n - 1]) p += 50; a.push(p); } a[40] = 60600; if (a[39] === a[40]) a[39] += 150; return a; })();
const money = (p: number) => p.toLocaleString('en-US');

// =====================================================================================================
// THE BOARD. Origin = its centre, the screen faces local +z. mode: live (prices) · shut (the market has closed: dashes) · nine (opens 09:00).
// =====================================================================================================
export const BW = 1.15, BH = 0.82;
const SEG: Record<string, string> = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g'};
const led = (g: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, h: number, on: string) => { const th = w * 0.17;
  for (const ch of s) { if (ch === ',' || ch === ':') { g.fillStyle = on; if (ch === ',') g.fillRect(x, y + h - th * 0.9, th, th * 1.6); else { g.fillRect(x, y + h * 0.28, th, th); g.fillRect(x, y + h * 0.66, th, th); } x += th * 2.2; continue; }
    const R: Record<string, [number, number, number, number]> = {a: [th * 0.6, 0, w - th * 1.2, th], g: [th * 0.6, h / 2 - th / 2, w - th * 1.2, th], d: [th * 0.6, h - th, w - th * 1.2, th],
      f: [0, th * 0.6, th, h / 2 - th * 0.9], b: [w - th, th * 0.6, th, h / 2 - th * 0.9], e: [0, h / 2 + th * 0.3, th, h / 2 - th * 0.9], c: [w - th, h / 2 + th * 0.3, th, h / 2 - th * 0.9]};
    for (const k of 'abcdefg') { g.fillStyle = (SEG[ch] ?? '').includes(k) ? on : 'rgba(255,70,50,0.08)'; const r = R[k]; g.fillRect(x + r[0], y + r[1], r[2], r[3]); } x += w * 1.22; } };
export type Mode = 'live' | 'shut' | 'nine';
const face = (n: number, mode: Mode) => tex(`ep39-board-${mode}-${mode === 'live' ? n : 0}`, 1150, 820, (g) => { const up = n > 0 && PRICE[n] > PRICE[n - 1];
  g.fillStyle = '#0D0B0C'; g.fillRect(0, 0, 1150, 820); g.fillStyle = '#A81420'; g.fillRect(0, 0, 1150, 168); g.fillStyle = '#FFD65A'; g.font = F(800, 112); g.textAlign = 'center'; g.fillText('ราคาทองวันนี้', 575, 124);
  const dim = mode !== 'live'; g.textAlign = 'left'; g.font = F(700, 66);
  if (mode === 'nine') { g.fillStyle = '#FFD65A'; g.textAlign = 'center'; g.font = F(700, 92); g.fillText('เปิดอีกครั้ง', 575, 318); led(g, '09:00', 222, 390, 140, 300, '#FF4A36'); return; }
  [['ทองแท่ง', 0], ['รูปพรรณ', 800]].forEach(([l, d], i) => { const y = 214 + i * 232; g.fillStyle = dim ? '#7A6A3A' : '#FFE9B0'; g.textAlign = 'left'; g.font = F(700, 74); g.fillText(l as string, 44, y + 92); g.font = F(500, 42); g.fillStyle = dim ? '#5A5040' : '#C9B88A'; g.fillText('ขายออก', 46, y + 150);
    led(g, dim ? '--,---' : money(PRICE[n] + (d as number)), 400, y, 112, 182, dim ? '#7A1E18' : '#FF4A36'); });
  g.fillStyle = '#2A1B12'; g.fillRect(0, 694, 1150, 126); g.textAlign = 'center'; g.font = F(700, 72); g.fillStyle = dim ? '#C9B88A' : '#FFFFFF'; g.fillText(dim ? 'ปิดตลาด' : `ประกาศครั้งที่ ${n}`, dim ? 575 : 500, 782);
  if (!dim) { g.fillStyle = up ? '#3FE07A' : '#FF5040'; g.beginPath(); if (up) { g.moveTo(960, 792); g.lineTo(1080, 792); g.lineTo(1020, 712); } else { g.moveTo(960, 716); g.lineTo(1080, 716); g.lineTo(1020, 796); } g.fill(); } });
export const Board: React.FC<{position: V3; rotation?: V3; s?: number; n: number; mode?: Mode; /** 0…1 white flash of a change */ flash?: number; /** cuffs on its two sides, 0 → 1 as each one shuts */ kL?: number; kR?: number}> =
  ({position, rotation = [0, 0, 0], s = 1, n, mode = 'live', flash = 0, kL = 0, kR = 0}) => { const fr = GOLD(), st = M('#DDE1E4', 0.25, 0.5), ch = M('#B9BFC4', 0.3, 0.5);
    return <group position={position} rotation={rotation} scale={s}>
      {Bx([0, 0, -0.035], [BW + 0.1, BH + 0.1, 0.06], M('#5A0E14', 0.6))}
      {Bx([0, BH / 2 + 0.03, 0], [BW + 0.12, 0.05, 0.05], fr)}{Bx([0, -BH / 2 - 0.03, 0], [BW + 0.12, 0.05, 0.05], fr)}{[-1, 1].map((k) => Bx([k * (BW / 2 + 0.03), 0, 0], [0.05, BH + 0.1, 0.05], fr, k))}
      <mesh position={[0, 0, 0.004]}><planeGeometry args={[BW, BH]} /><meshBasicMaterial map={face(n, mode)} toneMapped={false} /></mesh>
      {flash > 0.01 && <mesh position={[0, -0.03, 0.008]}><planeGeometry args={[BW, BH * 0.66]} /><meshBasicMaterial color="#FFB8A0" transparent opacity={0.5 * flash} toneMapped={false} /></mesh>}
      {([[-1, kL], [1, kR]] as const).map(([k, v]) => v > 0.001 && <group key={k} position={[k * (BW / 2 + 0.1), -0.1, 0]} scale={v}>
        <mesh rotation={[HP, 0, 0]} material={st} castShadow><torusGeometry args={[0.105, 0.028, 10, 28]} /></mesh><mesh position={[k * 0.12, 0, 0]} material={st}><boxGeometry args={[0.07, 0.085, 0.07]} /></mesh></group>)}
      {kL > 0.9 && kR > 0.9 && Array.from({length: 27}, (_, i) => { const u = i / 26, x = (BW / 2 + 0.1) * (2 * u - 1); const y = -0.14 - 0.37 * Math.pow(Math.sin(u * Math.PI), 0.55);
        return <mesh key={i} position={[x, y, 0.075]} rotation={[0, i % 2 ? HP : 0, 0.3]} material={ch}><torusGeometry args={[0.03, 0.009, 6, 12]} /></mesh>; })}
    </group>; };

// =====================================================================================================
// GOLD THINGS: a necklace lying or hanging, a ring, the velvet tray, a wad of thousand-baht notes (made-up print)
// =====================================================================================================
export const Necklace: React.FC<{position: V3; rotation?: V3; r?: number}> = ({position, rotation = [0, 0, 0], r = 0.07}) => <group position={position} rotation={rotation}>
  {Array.from({length: 17}, (_, i) => { const a = Math.PI * (1.08 + 0.84 * 1.0 * (i / 16)) ; return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 1.5 + r * 0.7, 0]} material={GOLD()}><sphereGeometry args={[r * 0.095, 6, 5]} /></mesh>; })}
  <mesh position={[0, -r * 0.95, 0]} material={GOLD()} castShadow><octahedronGeometry args={[r * 0.24]} /></mesh></group>;
export const TRAY_H = 0.03;
/** red velvet tray with two necklaces and the engagement ring standing in a slot; origin = centre of its underside. empty = nothing on it */
export const VelvetTray: React.FC<{position: V3; rotation?: V3; empty?: boolean; s?: number}> = ({position, rotation = [0, 0, 0], empty, s = 1}) => <group position={position} rotation={rotation} scale={s}>
  {Bx([0, TRAY_H / 2, 0], [0.36, TRAY_H, 0.25], M('#7E1020', 0.95))}{[-1, 1].map((k) => Bx([k * 0.18, TRAY_H * 0.8, 0], [0.012, TRAY_H * 1.6, 0.262], GOLD(), k))}{[-1, 1].map((k) => Bx([0, TRAY_H * 0.8, k * 0.125], [0.37, TRAY_H * 1.6, 0.012], GOLD(), 'z' + k))}
  {!empty && <>{[-0.105, 0.105].map((x) => <Necklace key={x} position={[x, TRAY_H + 0.008, 0.0]} rotation={[-HP, 0, 0]} r={0.06} />)}
    <mesh position={[0, TRAY_H + 0.028, 0.02]} rotation={[0, 0.35, 0]} material={GOLD()} castShadow><torusGeometry args={[0.026, 0.006, 10, 26]} /></mesh><mesh position={[0, TRAY_H + 0.064, 0.02]} material={MB('#F4FBFF')}><octahedronGeometry args={[0.012]} /></mesh></>}
</group>;
export const Cash: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 1}) => { const note = tex('ep39-note', 320, 150, (g) => { g.fillStyle = '#D9CDB8'; g.fillRect(0, 0, 320, 150); g.strokeStyle = '#8A7558'; g.lineWidth = 8; g.strokeRect(10, 10, 300, 130); g.fillStyle = '#6A5638'; g.font = F(800, 62); g.textAlign = 'center'; g.fillText('1000', 160, 98); });
  return <group position={position} rotation={rotation} scale={s}>{Array.from({length: 7}, (_, i) => <group key={i} position={[(hash(i) - 0.5) * 0.012, i * 0.0045, (hash(i + 5) - 0.5) * 0.01]} rotation={[0, (hash(i + 9) - 0.5) * 0.22, 0]}>
    <mesh material={M('#CFC2AA', 0.9)} castShadow><boxGeometry args={[0.16, 0.004, 0.074]} /></mesh><mesh position={[0, 0.0023, 0]} rotation={[-HP, 0, 0]}><planeGeometry args={[0.16, 0.074]} /><meshBasicMaterial map={note} /></mesh></group>)}</group>; };

// =====================================================================================================
// THE GOLD SHOP: x ±1.9, back wall z −1.7, glass front z 3.0 with two doors swinging inward. The showcase counter runs along x (±1.25,
// z −0.25…0.25, top CT). The board hangs at BAT on the back wall. Customers stand at z ≥ 0.6, the owner at z −0.75.
// =====================================================================================================
export const CT = 0.98; export const BAT: V3 = [0, 2.12, -1.62];
export const GoldShop: React.FC<{door?: number; front?: boolean; east?: boolean; back?: boolean}> = ({door = 0, front = true, east = true, back = true}) => {
  const red = PM('#B01E2A', 'gs39wall'), dark = M('#7E1020', 0.95), gold = GOLD(), glass = M('#CDEAF4', 0.1, 0.1, {transparent: true, opacity: 0.22}, 'glass39'), al = M('#C9A24A', 0.4, 0.5);
  const floor = tex('ep39-floor', 512, 512, (g) => { g.fillStyle = '#F1E6D2'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#D6C6A8'; g.lineWidth = 4; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }, [4, 5]);
  const sign = tex('ep39-sign', 1024, 200, (g) => { g.fillStyle = '#8E1220'; g.fillRect(0, 0, 1024, 200); g.strokeStyle = '#FFD65A'; g.lineWidth = 12; g.strokeRect(12, 12, 1000, 176); g.fillStyle = '#FFD65A'; g.font = F(800, 130); g.textAlign = 'center'; g.fillText('ห้างทอง', 512, 146); });
  return <>
    <mesh rotation={[-HP, 0, 0]} position={[0, 0, 0.65]} receiveShadow><planeGeometry args={[3.8, 4.7]} /><meshStandardMaterial map={floor} roughness={0.4} /></mesh>
    {back && <>{Bx([0, 1.6, -1.75], [3.9, 3.2, 0.1], red)}
      {/* velvet panels of necklaces either side of and below the board */}
      {[[-1.25, 1.75, 0.95, 1.3], [1.25, 1.75, 0.95, 1.3], [0, 1.25, 1.35, 0.6]].map(([x, y, w, h], i) => <group key={i} position={[x, y, -1.69]}>{Bx([0, 0, 0], [w, h, 0.03], dark)}
        {[-1, 1].map((k) => Bx([0, k * h / 2, 0.015], [w + 0.04, 0.035, 0.04], gold, k))}{[-1, 1].map((k) => Bx([k * w / 2, 0, 0.015], [0.035, h + 0.04, 0.04], gold, 'v' + k))}
        {Array.from({length: Math.floor(w / 0.2) * Math.floor(h / 0.27)}, (_, j) => { const nx = Math.floor(w / 0.2), ny = Math.floor(h / 0.27); return <Necklace key={j} position={[((j % nx) + 0.5) * w / nx - w / 2, (Math.floor(j / nx) + 0.5) * h / ny - h / 2, 0.03]} r={0.062} />; })}</group>)}
      <mesh position={[0, 2.86, -1.69]}><planeGeometry args={[2.1, 0.41]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh></>}
    {Bx([-1.95, 1.6, 0.65], [0.1, 3.2, 4.8], red)}{east && Bx([1.95, 1.6, 0.65], [0.1, 3.2, 4.8], red)}
    {[-1, 1].map((k) => (k < 0 || east) && Bx([k * 1.89, 1.0, 0.65], [0.03, 0.05, 4.7], gold, 'rail' + k))}
    <mesh position={[0, 3.2, 0.65]} rotation={[HP, 0, 0]} material={PM('#FBF3E2', 'gs39ceil')}><planeGeometry args={[3.9, 4.8]} /></mesh>
    {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 3.17, 0.5]} material={MB('#FFF4D8')}><boxGeometry args={[0.25, 0.03, 2.4]} /></mesh>)}
    {/* the showcase */}
    {Bx([0, 0.3, 0], [2.5, 0.6, 0.5], PM('#7E1020', 'gs39base'))}{Bx([0, 0.62, 0], [2.52, 0.04, 0.52], gold)}
    <mesh position={[0, 0.8, 0.25]} material={glass}><planeGeometry args={[2.5, 0.34]} /></mesh><mesh position={[0, CT - 0.012, 0]} material={M('#E6F3F6', 0.08, 0.1, {transparent: true, opacity: 0.5}, 'top39')} receiveShadow><boxGeometry args={[2.52, 0.024, 0.52]} /></mesh>
    {[-1, 1].map((k) => Bx([0, CT - 0.01, k * 0.26], [2.54, 0.03, 0.02], gold, 'e' + k))}{[-0.95, -0.48, 0, 0.48, 0.95].map((x) => <group key={x} position={[x, 0.645, 0.02]} rotation={[0.5, 0, 0]}><VelvetTray position={[0, 0, 0]} /></group>)}
    {/* the glass front */}
    {front && <>{[-1, 1].map((k) => <group key={k}><mesh position={[k * 1.4, 1.3, 3.0]} material={glass}><planeGeometry args={[1.0, 2.6]} /></mesh>{Bx([k * 0.9, 1.2, 3.0], [0.06, 2.4, 0.08], al)}
      <group position={[k * 0.88, 0, 3.0]} rotation={[0, -k * door * 1.5, 0]}><mesh position={[-k * 0.43, 1.15, 0]} material={glass}><planeGeometry args={[0.84, 2.3]} /></mesh>
        {[0.03, 2.3].map((y) => Bx([-k * 0.43, y, 0], [0.86, 0.06, 0.05], al, y))}{[0.02, 0.84].map((x) => Bx([-k * x, 1.15, 0], [0.05, 2.3, 0.05], al, 'x' + x))}{Bx([-k * 0.74, 1.1, -0.04], [0.03, 0.4, 0.03], gold)}</group></group>)}
      {Bx([0, 2.8, 3.0], [3.9, 0.8, 0.08], red)}
      <mesh position={[0, 2.82, 3.05]}><planeGeometry args={[2.6, 0.51]} /><meshBasicMaterial map={sign} toneMapped={false} /></mesh>{[-1, 1].map((k) => Bx([k * 3.95, 2.2, 3.0], [4, 4.4, 0.1], PM(k < 0 ? '#D9C7A8' : '#A9C4CF', 'fac39' + k), 'fac' + k))}{Bx([0, 3.85, 3.0], [3.9, 1.3, 0.1], PM('#E8DCC4', 'fac39t'))}</>}
    <mesh position={[0, 2.4, 9]} rotation={[0, Math.PI, 0]} material={MB('#CFE6F0')}><planeGeometry args={[30, 9]} /></mesh>
    {[-5, -2.1, 1.2, 4.4].map((x, i) => Bx([x, 1.6 + (i % 2) * 0.6, 8.2], [2.5, 3.2 + (i % 2) * 1.2, 0.4], PM(['#D9C7A8', '#A9C4CF', '#E3B79A', '#C9CFB4'][i], 'far39' + i), i))}
    <mesh rotation={[-HP, 0, 0]} position={[0, -0.01, 6]} material={M('#A9A79F', 0.95)} receiveShadow><planeGeometry args={[30, 6.2]} /></mesh>
    <hemisphereLight args={['#FFF4E2', '#8A5A4A', 0.95]} /><pointLight position={[0, 2.7, 1.0]} color="#FFE9C4" intensity={2.2} distance={8} decay={1.2} />
    <directionalLight position={[2.5, 6, 5]} target-position={[0, 0.8, 0]} color="#FFFFFF" intensity={0.8} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0006} />
  </>; };

// =====================================================================================================
// FORTY STATEMENTS: 8 × 5 sheets on a corkboard, number and price on each. slot(i) = the centre of sheet i (0…39), reading order.
// =====================================================================================================
export const SHW = 0.15, SHH = 0.205; export const slot = (i: number): V3 => [((i % 8) - 3.5) * 0.168, 2.82 - Math.floor(i / 8) * 0.228, 0.03];
const sheetTex = (n: number) => tex(`ep39-sheet-${n}`, 220, 300, (g) => { g.fillStyle = '#FBF8EE'; g.fillRect(0, 0, 220, 300); g.fillStyle = '#1C2B45'; g.fillRect(0, 0, 220, 54); g.fillStyle = '#FFFFFF'; g.font = F(700, 34); g.textAlign = 'center'; g.fillText('คำให้การ', 110, 38);
  g.fillStyle = '#16181C'; g.font = F(800, 96); g.fillText(String(n), 110, 150); g.fillStyle = '#C4202A'; g.font = F(800, 56); g.fillText(money(PRICE[n]), 110, 222); g.strokeStyle = '#B9B4A4'; g.lineWidth = 5; for (const y of [250, 272]) { g.beginPath(); g.moveTo(26, y); g.lineTo(194, y); g.stroke(); } });
export const Sheet: React.FC<{n: number; position: V3; rotation?: V3; s?: number}> = ({n, position, rotation = [0, 0, 0], s = 1}) => <group position={position} rotation={rotation} scale={s}>
  <mesh castShadow><planeGeometry args={[SHW, SHH]} /><meshBasicMaterial map={sheetTex(n)} side={THREE.DoubleSide} color="#EDEDED" /></mesh><mesh position={[0, SHH / 2 - 0.008, 0.008]} material={M('#D8262C', 0.5)}><sphereGeometry args={[0.009, 8, 6]} /></mesh></group>;
export const StatementWall: React.FC = () => <>
  {Bx([0, 1.6, -0.06], [6, 3.6, 0.06], PM('#5E8587', 'sw39'))}{Bx([0, 2.36, -0.02], [1.5, 1.3, 0.04], M('#B88A5A', 0.95))}{[-1, 1].map((k) => Bx([0, 2.36 + k * 0.665, 0], [1.56, 0.05, 0.05], M('#6A4A32', 0.6), k))}{[-1, 1].map((k) => Bx([k * 0.765, 2.36, 0], [0.05, 1.36, 0.05], M('#6A4A32', 0.6), 'v' + k))}
  <mesh rotation={[-HP, 0, 0]} material={M('#7C8286', 0.9)} receiveShadow><planeGeometry args={[8, 8]} /></mesh>
  <hemisphereLight args={['#D6E2E4', '#3A3E42', 0.9]} /><spotLight position={[0.6, 3.6, 3]} target-position={[0, 2.2, 0]} angle={0.6} penumbra={0.6} intensity={14} distance={9} decay={1.4} color="#FFE9C4" castShadow /></>;
/** a messy pile of statements; origin = its underside */
export const Pile: React.FC<{position: V3; n?: number; seed?: number}> = ({position, n = 18, seed = 0}) => <group position={position}>{Array.from({length: n}, (_, i) => Bx([(hash(seed + i) - 0.5) * 0.05, 0.005 + i * 0.01, (hash(seed + i + 40) - 0.5) * 0.05], [0.21, 0.008, 0.29], M(i % 3 ? '#F6F3E8' : '#E4DFCF', 0.95), i, [0, (hash(seed + i + 80) - 0.5) * 0.7, 0]))}</group>;
export const PaperCup: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => <group position={position} rotation={rotation}><mesh position={[0, 0.045, 0]} material={M('#F4F1EA', 0.8)} castShadow><cylinderGeometry args={[0.036, 0.027, 0.09, 14]} /></mesh><mesh position={[0, 0.05, 0]} material={M('#8A5A34', 0.8)}><cylinderGeometry args={[0.0345, 0.031, 0.036, 14]} /></mesh></group>;

// =====================================================================================================
// THE ENGAGEMENT ROOM: a cream wall with a flower arch (z −0.9), two gilt chairs at x ±0.36 (seat 0.45), a low table with the empty tray in
// front. She sits on the +x one. Everything has waited so long that it has cobwebs; petals lie on the floor.
// =====================================================================================================
const PET = ['#E9A9B4', '#F4D9DE', '#D98C9A', '#F2EFE6', '#E8C58A'];
export const web = () => once('web39', () => new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.95, map: tex('ep39-web', 512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3.4; const N = 8;   // a corner web: spokes from (0, 0), sagging arcs between them
  const pt = (i: number, r: number): [number, number] => { const a = (i / (N - 1)) * Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
  for (let i = 0; i < N; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(...pt(i, 500 - 60 * (i % 2))); g.stroke(); }
  for (let r = 70; r < 460; r += 54) for (let i = 0; i < N - 1; i++) { const a = pt(i, r), b = pt(i + 1, r), c = pt(i + 0.5, r * 0.86); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.stroke(); } })}));
/** a corner cobweb: its corner at `position`, spreading along local +x and −y */
export const Web: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 0.4}) => <group position={position} rotation={rotation}><mesh position={[s / 2, -s / 2, 0]} material={web()} userData={{noAO: true}}><planeGeometry args={[s, s]} /></mesh></group>;
export const Spider: React.FC<{position: V3; top: number; t: number; s?: number}> = ({position, top, t, s = 1}) => { const b = M('#1C1A1E', 0.6); return <>
  <mesh position={[position[0], (position[1] + top) / 2, position[2]]} material={MB('#F4F4F0')}><cylinderGeometry args={[0.0012, 0.0012, Math.max(0.01, top - position[1]), 4]} /></mesh>
  <group position={position} rotation={[0, Math.sin(t * 2.2) * 0.5, 0]} scale={s}><mesh material={b} scale={[1, 1.25, 1]} castShadow><sphereGeometry args={[0.02, 12, 10]} /></mesh><mesh position={[0, -0.028, 0]} material={b}><sphereGeometry args={[0.012, 10, 8]} /></mesh>
    {Array.from({length: 8}, (_, i) => { const k = i < 4 ? -1 : 1, j = i % 4; return <mesh key={i} position={[k * 0.028, 0.006 - j * 0.009, 0]} rotation={[0, 0, k * (0.5 - j * 0.45 + 0.12 * Math.sin(t * 9 + i))]} material={b}><boxGeometry args={[0.045, 0.003, 0.003]} /></mesh>; })}</group></>; };
export const GiltChair: React.FC<{position: V3}> = ({position}) => { const g = GOLD(), c = M('#F1E7D6', 0.95); return <group position={position}>{Bx([0, 0.42, 0], [0.48, 0.07, 0.46], c)}{Bx([0, 0.375, 0], [0.5, 0.03, 0.48], g)}{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => Bx([x * 0.22, 0.19, z * 0.2], [0.035, 0.38, 0.035], g, x + ':' + z))}
  {Bx([0, 0.82, -0.23], [0.42, 0.62, 0.04], c)}{[-1, 1].map((k) => Bx([k * 0.23, 0.78, -0.23], [0.04, 0.78, 0.05], g, k))}{Bx([0, 1.16, -0.23], [0.5, 0.05, 0.05], g)}</group>; };
export const Engagement: React.FC<{t: number}> = ({t}) => <>
  {Bx([0, 1.7, -1.3], [7, 3.4, 0.1], PM('#EADCC4', 'en39'))}<mesh rotation={[-HP, 0, 0]} material={M('#B89A78', 0.9)} receiveShadow><planeGeometry args={[7, 8]} /></mesh>
  <mesh position={[0, 0.004, 0.3]} rotation={[-HP, 0, 0]} material={M('#A8434E', 1)} receiveShadow><planeGeometry args={[2.2, 3.4]} /></mesh>
  <group position={[0, 0, -0.95]}>{Array.from({length: 46}, (_, i) => { const u = i / 45; const a = Math.PI * u; const x = Math.cos(a) * 0.98, y = 1.25 + Math.sin(a) * 0.95; return [0, 1].map((j) => <mesh key={i + '-' + j} position={[x * (1 + 0.07 * j) + (hash(i + j) - 0.5) * 0.08, y + (hash(i + 9 + j) - 0.5) * 0.08, (hash(i + 3 + j) - 0.5) * 0.14]} material={M(PET[(i + j * 2) % 5], 0.95)} castShadow><sphereGeometry args={[0.055 + 0.03 * hash(i + j * 7), 7, 6]} /></mesh>); })}
    {[-1, 1].map((k) => Array.from({length: 13}, (_, i) => <mesh key={k + ':' + i} position={[k * 1.0 + (hash(i * 3 + k) - 0.5) * 0.1, 0.08 + i * 0.1, (hash(i + k) - 0.5) * 0.12]} material={M(i % 3 ? PET[i % 5] : '#7E9A6A', 0.95)} castShadow><sphereGeometry args={[0.06 + 0.02 * hash(i), 7, 6]} /></mesh>))}</group>
  <GiltChair position={[-0.36, 0, -0.35]} /><GiltChair position={[0.36, 0, -0.35]} />
  {Bx([0, 0.36, 0.5], [0.8, 0.04, 0.4], GOLD())}{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => Bx([x * 0.36, 0.17, 0.5 + z * 0.16], [0.035, 0.34, 0.035], GOLD(), x + ':' + z))}
  <VelvetTray position={[0, 0.38, 0.5]} empty s={1.3} />
  {Array.from({length: 60}, (_, i) => <mesh key={i} position={[(hash(i * 1.7) - 0.5) * 2.6, 0.012, (hash(i * 2.9) - 0.35) * 2.2]} rotation={[-HP, 0, hash(i) * 6]} material={M(i % 4 ? '#B98A86' : '#9A7A5A', 1)}><circleGeometry args={[0.028 + 0.02 * hash(i + 2), 6]} /></mesh>)}
  <mesh position={[0, 2.55, -1.23]}><planeGeometry args={[1.5, 0.34]} /><meshBasicMaterial transparent map={tex('ep39-eng', 900, 204, (g) => { g.fillStyle = '#A8434E'; g.font = F(800, 130); g.textAlign = 'center'; g.fillText('พิธีหมั้น', 450, 150); g.font = F(500, 22); g.fillText(HANDLE, 780, 196); })} /></mesh>
  <Web position={[-0.62, 1.2, -0.3]} s={0.5} /><Web position={[-0.95, 2.0, -0.82]} s={0.55} rotation={[0, 0, -0.25]} /><Web position={[0.98, 1.75, -0.8]} rotation={[0, Math.PI, 0.1]} s={0.5} /><Web position={[-0.23, 0.45, 0.72]} s={0.3} />
  <hemisphereLight args={['#FFF1DE', '#7A5A4A', 0.85]} /><directionalLight position={[-2.5, 4.5, 4]} target-position={[0, 0.8, 0]} color="#FFE2BC" intensity={1.5 + 0.03 * Math.sin(t * 3)} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0006} />
</>;
