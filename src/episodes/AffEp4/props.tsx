import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {BoxRoom} from '../AbsurdEp38/props';
import {XmasTree} from '../AbsurdEp30/props';
import FIGS from './figs.json';

/** affiliate EP4 คดีหอพัก 24 ห้อง — the new things only: the display box of 24 blind boxes, the charms (photos of the real product, cut out and extruded),
 *  the house key, and the four places. Nothing here moves by itself: lids open and charms rise only because a hand is on them.
 *  SIZE: the listing gives none. Scaled from the photos (split ring ≈ 27 mm, the fingers in photo 1): charm ≈ 5 cm, small box ≈ 4.8 × 8.2 × 4.1 cm. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photos from public/absurd-affiliate/ep4/ (cropped from the listing Nox sent: product only, no app UI)
export type Fig = 'santa' | 'deer' | 'sock' | 'round' | 'gift' | 'claus' | 'mitten' | 'snow';
export const FIG: Fig[] = ['santa', 'deer', 'sock', 'round', 'gift', 'claus', 'mitten', 'snow'];
const PHOTOS = ['header', 'face', 'lid', 'photo', ...FIG.map((f) => 'fig_' + f)];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-affiliate/ep4/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('aff4 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
/** a printed canvas: the glow follows the print, so dark ink stays dark */
const print = (k: string, w: number, h: number, g: (c: any) => void, glow = 0.25) => once('pr-' + k, () => { const m = tex('aff4-' + k, w, h, g); return new THREE.MeshLambertMaterial({side: THREE.DoubleSide, color: '#CFCFCF', map: m, emissive: '#FFFFFF', emissiveMap: m, emissiveIntensity: glow}); });
const photo = (n: string, glow = 0.28) => once('ph-' + n, () => new THREE.MeshLambertMaterial({map: cache.get(n)!, emissive: '#FFFFFF', emissiveMap: cache.get(n)!, emissiveIntensity: glow}));

// =====================================================================================================
// THE CHARM. Origin = the top of the split ring, where a finger hooks it; it hangs down −y. `swing` tips the whole thing about that finger.
// =====================================================================================================
export const FH: Record<Fig, number> = {santa: 0.052, deer: 0.05, sock: 0.044, round: 0.05, gift: 0.043, claus: 0.05, mitten: 0.048, snow: 0.047};
const RING = 0.0135, CHAIN = 0.026; export const DROP = 2 * RING + CHAIN + 0.002;   // ring top → the hole in the charm
/** the lowest point of a charm below its hole */
export const below = (f: Fig) => -Math.min(...(FIGS as any)[f].o.map((p: number[]) => p[1])) * FH[f];
const geos = new Map<Fig, THREE.BufferGeometry>();
const figGeo = (f: Fig) => { let g = geos.get(f); if (g) return g; const {o, box} = (FIGS as any)[f] as {o: [number, number][]; box: number[]}; const h = FH[f];
  g = new THREE.ExtrudeGeometry(new THREE.Shape(o.map(([x, y]) => new THREE.Vector2(x * h, y * h))), {depth: 0.0075, bevelEnabled: true, bevelThickness: 0.0016, bevelSize: 0.0009, bevelOffset: -0.0009, bevelSegments: 3, steps: 1});
  g.translate(0, 0, -0.00375); const p = g.getAttribute('position'), uv = g.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) / h - box[0]) / (box[2] - box[0]), (p.getY(i) / h - box[1]) / (box[3] - box[1])); g.computeVertexNormals(); geos.set(f, g); return g; };
const steel = () => M('#D9DCDD', 0.25, 0.55, {}, 'aff4-st');
export const Body: React.FC<{f: Fig; position?: V3; rotation?: V3}> = ({f, position, rotation}) => <mesh geometry={figGeo(f)} material={photo('fig_' + f, 0.24)} position={position} rotation={rotation} castShadow receiveShadow />;
const Links: React.FC<{y0: number; len: number}> = ({y0, len}) => { const n = 6; return <>{Array.from({length: n}, (_, i) => <mesh key={i} position={[0, y0 - (i + 0.5) * len / n, 0]} rotation={[0, i % 2 ? HP : 0, 0]} scale={[0.75, 1.15, 1]} material={steel()}><torusGeometry args={[0.0026, 0.00055, 6, 12]} /></mesh>)}</>; };
export const Charm: React.FC<{f: Fig; position: V3; yaw?: number; swing?: number; rx?: number; key_?: number}> = ({f, position, yaw = 0, swing = 0, rx = 0, key_ = 0}) =>
  <group position={position} rotation={[rx, yaw, swing, 'YXZ']}>
    <mesh position={[0, -RING, 0]} rotation={[0, 0.5, 0]} material={steel()} castShadow><torusGeometry args={[RING, 0.0009, 8, 32]} /></mesh>
    <mesh position={[0, -RING, 0.0012]} rotation={[0, 0.5, 0]} material={steel()}><torusGeometry args={[RING, 0.0007, 8, 32]} /></mesh>
    <Links y0={-2 * RING} len={CHAIN} />
    <Body f={f} position={[0, -DROP, 0]} rotation={[0, -swing * 1.4, swing * 0.5]} />
    {key_ > 0 && <HouseKey position={[0.009 * Math.sin(1), -2 * RING + 0.003, 0.004]} rotation={[0, 0.3, 0.42 - swing]} />}
  </group>;
/** a brass house key; origin = the hole in its bow, the blade hangs down −y */
export const HouseKey: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => { const b = M('#E0B04A', 0.3, 0.45, {}, 'aff4-key');
  return <group position={position} rotation={rotation}>
    <mesh position={[0, -0.0075, 0]} material={b} castShadow scale={[1, 1, 0.45]}><torusGeometry args={[0.0078, 0.0034, 10, 24]} /></mesh>
    <mesh position={[0, -0.031, 0]} material={b} castShadow><boxGeometry args={[0.0062, 0.032, 0.0022]} /></mesh>
    {[0.026, 0.0315, 0.037, 0.0425].map((y, i) => <mesh key={y} position={[0.0038 + (i % 2) * 0.0008, -y, 0]} material={b}><boxGeometry args={[0.0032 + (i % 2) * 0.0016, 0.0032, 0.0022]} /></mesh>)}
  </group>; };
/** a charm standing on a surface (its chain lies behind it), leaning back a little on its suitcase. Origin = the surface */
const CASE = ['#8A5A34', '#2F6F73', '#B9862F', '#6B4A7A', '#4E6B3A', '#A8483A'];
export const Standee: React.FC<{f: Fig; position: V3; yaw?: number; i?: number; bag?: boolean; tilt?: number}> = ({f, position, yaw = 0, i = 0, bag = false, tilt = -0.08}) => { const b = below(f); const c = M(CASE[i % 6], 0.7, 0, {}, 'aff4-c' + i % 6), d = M('#2B211A', 0.7, 0, {}, 'aff4-cd');
  return <group position={position} rotation={[0, yaw, 0]}>
    <Body f={f} position={[0, b * Math.cos(tilt), 0]} rotation={[tilt, 0, 0]} />
    <mesh position={[0.002, b + 0.001, -0.016]} rotation={[0.5, 0.2, 0]} material={steel()}><torusGeometry args={[RING, 0.001, 8, 28]} /></mesh>
    {bag && <group position={[0.031, 0, 0.011]} rotation={[0, -0.18, 0]}><mesh position={[0, 0.0095, 0]} material={c} castShadow receiveShadow><boxGeometry args={[0.025, 0.019, 0.009]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.0075, 0.0095, 0]} material={d}><boxGeometry args={[0.002, 0.0194, 0.0094]} /></mesh>)}<mesh position={[0, 0.0195, 0]} material={d}><torusGeometry args={[0.004, 0.0009, 6, 12, Math.PI]} /></mesh></group>}
  </group>; };

// =====================================================================================================
// THE SMALL BOX (a "room"): origin = the middle of its bottom, print to ±z, the lid hinged on its back edge. open 0…1
// =====================================================================================================
export const BX = {w: 0.048, h: 0.082, d: 0.041};
const RED = '#B5161E';
export const SmallBox: React.FC<{position: V3; rotation?: V3; open?: number}> = ({position, rotation, open = 0}) => {
  const s = PM(RED, 'aff4-side'), f = photo('face'), no = once('none', () => new THREE.MeshBasicMaterial({visible: false})), inn = once('inn', () => new THREE.MeshLambertMaterial({color: '#D8CFC0', side: THREE.BackSide})), lid = photo('lid'), wh = PM('#E9E2D4', 'aff4-in');
  return <group position={position} rotation={rotation}>
    <mesh position={[0, BX.h / 2, 0]} material={[s, s, no, s, f, f]} castShadow receiveShadow><boxGeometry args={[BX.w, BX.h, BX.d]} /></mesh>
    {open > 0.01 && <mesh position={[0, BX.h / 2, 0]} material={[inn, inn, no, inn, inn, inn]}><boxGeometry args={[BX.w - 0.001, BX.h, BX.d - 0.001]} /></mesh>}
    <group position={[0, BX.h, -BX.d / 2]} rotation={[-open * 1.95, 0, 0]}><mesh position={[0, 0.0003, BX.d / 2]} material={[wh, wh, lid, wh, wh, wh]} castShadow receiveShadow><boxGeometry args={[BX.w, 0.0006, BX.d]} /></mesh>
      {open > 0.01 && <mesh position={[0, 0.0002, BX.d + 0.004]} rotation={[0.5, 0, 0]} material={wh}><boxGeometry args={[BX.w * 0.9, 0.0006, 0.009]} /></mesh>}</group>
  </group>; };

// =====================================================================================================
// THE DISPLAY BOX: 24 rooms, 6 across × 4 deep, in a tray with a low front and the printed card standing at the back. Origin = the middle of its bottom.
// Room i: column i % 6 from the viewer's left, row ⌊i / 6⌋ from the front.
// =====================================================================================================
export const TR = {w: 0.298, d: 0.172, lip: 0.039, px: 0.049, pz: 0.042};
export const roomAt = (i: number): V3 => [(i % 6 - 2.5) * TR.px, 0.0015, 0.063 - Math.floor(i / 6) * TR.pz];
export const HD = {w: TR.w, h: TR.w * 749 / 1200, y: 0.074, z: -TR.d / 2 - 0.001};
const cardGeo = (() => { const px = (x: number, y: number) => new THREE.Vector2((x / 1200 - 0.5) * HD.w, (1 - y / 749) * HD.h); const s = new THREE.Shape(); const pts = [px(3, 745), px(1197, 745), px(1197, 345), px(1020, 345)];
  const a0 = Math.atan2(452 - 345, 1020 - 598); for (let i = 0; i <= 40; i++) { const a = a0 + (Math.PI - 2 * a0) * i / 40; pts.push(px(598 + 433 * Math.cos(a), 452 - 433 * Math.sin(a))); } pts.push(px(178, 345), px(3, 345)); s.setFromPoints(pts);
  const g = new THREE.ShapeGeometry(s); const p = g.getAttribute('position'), uv = g.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / HD.w + 0.5, p.getY(i) / HD.h); return g; })();
export const Dorm: React.FC<{position: V3; yaw?: number; lid?: (i: number) => number; gone?: (i: number) => boolean; cuffs?: [number, number]; t?: number; children?: React.ReactNode}> = ({position, yaw = 0, lid, gone, cuffs, t = 0, children}) => {
  const r = PM('#8E1218', 'aff4-tray'), back = PM('#D9D2C4', 'aff4-cardback'), w = 0.0016;
  const snow = print('lip', 1024, 134, (g) => { g.fillStyle = '#8E1218'; g.fillRect(0, 0, 1024, 134); g.fillStyle = '#E9E6EC'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, 12 + 9 * Math.sin(x * 0.021) + 5 * Math.sin(x * 0.057)); g.lineTo(1024, 0); g.fill(); for (let i = 0; i < 46; i++) { g.beginPath(); g.arc((i * 211) % 1024, 34 + (i * 67) % 92, 1.5 + (i % 3) * 1.4, 0, 7); g.fill(); } }, 0.1);
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.0007, 0]} material={r} receiveShadow><boxGeometry args={[TR.w, 0.0014, TR.d]} /></mesh>
    <mesh position={[0, TR.lip / 2, TR.d / 2 + w / 2]} material={[r, r, r, r, snow, r]} castShadow receiveShadow><boxGeometry args={[TR.w + 2 * w, TR.lip, w]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (TR.w / 2 + w / 2), TR.lip / 2, 0]} material={r} castShadow receiveShadow><boxGeometry args={[w, TR.lip, TR.d]} /></mesh>)}
    <mesh position={[0, 0.038, -TR.d / 2]} material={r} castShadow><boxGeometry args={[TR.w, 0.076, w]} /></mesh>
    {Array.from({length: 24}, (_, i) => gone?.(i) ? null : <SmallBox key={i} position={roomAt(i)} open={lid?.(i) ?? 0} />)}
    <group position={[0, HD.y, HD.z]}><mesh geometry={cardGeo} material={photo('header', 0.3)} receiveShadow /><mesh position={[0, 0, -0.0012]} geometry={cardGeo} material={once('cb', () => new THREE.MeshLambertMaterial({color: '#D9D2C4', side: THREE.BackSide}))} castShadow /></group>
    {cuffs && <BoxCuffs l={cuffs[0]} r={cuffs[1]} t={t} />}
    {children}
  </group>; void back; };
/** police cuffs on the card's two shoulders: each ring goes round the edge of the card; l / r: 0 = not there, 0…1 = closing, 1 = shut. An unshut left one hangs open */
const BoxCuffs: React.FC<{l: number; r: number; t: number}> = ({l, r, t}) => { const m = M('#EDEFEF', 0.2, 0.4, {}, 'aff4-cuff'); const R = 0.021; const y = HD.y + HD.h * 404 / 749 - 0.006;
  const ring = (k: number, gap: number) => <mesh material={m} castShadow rotation={[0, 0, gap * 0.6]} scale={k}><torusGeometry args={[R, 0.0036, 10, 30, Math.PI * 2 - gap]} /></mesh>;
  if (r <= 0) return null; const X = TR.w / 2 - 0.008, both = l >= 1; const sw = 0.12 * Math.sin(t * 3.4);
  const a: V3 = [X, y, HD.z], b: V3 = both ? [-X, y, HD.z] : [X + 0.036 + 0.02 * sw, y - 0.075, HD.z + 0.035];
  const n = both ? 26 : 5; const p0: V3 = [a[0] + (both ? -0.012 : 0.008), a[1] - R, a[2] + 0.008], p1: V3 = both ? [b[0] + 0.012, b[1] - R, b[2] + 0.008] : [b[0], b[1] + R + 0.002, b[2]];
  return <><group position={a} rotation={[0.5, HP - 0.5, 0]}>{ring(Math.min(1, r), r < 1 ? 1.6 * (1 - r) : 0.01)}</group>
    <group position={b} rotation={both ? [0.5, HP + 0.5, 0] : [0, 0.25 + sw, 0.3 * sw]}>{both ? ring(1, 0.01) : <><mesh material={m} castShadow><torusGeometry args={[R, 0.0036, 10, 24, Math.PI]} /></mesh><group position={[R, 0, 0]} rotation={[0, 0, 1.05]}><mesh material={m} castShadow position={[-R, 0, 0]} rotation={[0, 0, Math.PI]}><torusGeometry args={[R, 0.0036, 10, 24, Math.PI * 0.94]} /></mesh></group><mesh position={[R, 0, 0]} material={m} castShadow><boxGeometry args={[0.012, 0.012, 0.009]} /></mesh></>}</group>
    {Array.from({length: n}, (_, i) => { const u = (i + 0.5) / n; const sag = both ? -0.05 * 4 * u * (1 - u) : 0; return <mesh key={i} position={[p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u + sag, p0[2] + (p1[2] - p0[2]) * u + (both ? 0.006 : 0)]} rotation={[i % 2 ? HP : 0, 0, both ? HP : 0]} material={m}><torusGeometry args={[0.0045, 0.0013, 6, 12]} /></mesh>; })}</>; };
/** the court's notice, slapped across the fronts of the rooms. k 0…1 = landing */
export const Seal: React.FC<{position: V3; rotation?: V3; k?: number}> = ({position, rotation = [0, 0, 0], k = 1}) => { const W = 0.235, H = 0.07;
  const m = print('seal', 1024, 305, (g) => { g.fillStyle = '#FFF9E8'; g.fillRect(0, 0, 1024, 305); g.strokeStyle = '#B0161C'; g.lineWidth = 22; g.strokeRect(16, 16, 992, 273); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#B0161C'; g.font = F(800, 172); g.fillText('ปิดหอพัก', 512, 128); g.fillStyle = '#26262A'; g.font = F(700, 62); g.fillText('ตามคำสั่งศาล', 512, 242); });
  return <mesh position={position} rotation={rotation} scale={1 + (1 - k) * 0.5} material={m} castShadow><planeGeometry args={[W, H]} /></mesh>; };
/** the residents' register on a clipboard: one line per room opened so far */
export const Register: React.FC<{position: V3; rotation?: V3; n: number}> = ({position, rotation = [0, 0, 0], n}) => { const rows = ['ซานต้า', 'กวาง', 'ถุงเท้า (ข้างเดียว)'];
  const m = print('reg' + n, 720, 900, (g) => { g.fillStyle = '#FBF8EE'; g.fillRect(0, 0, 720, 900); g.textAlign = 'center'; g.fillStyle = '#8E1218'; g.font = F(800, 92); g.fillText('ทะเบียนผู้พัก', 360, 140); g.fillStyle = '#26262A'; g.fillRect(50, 180, 620, 6);
    g.textAlign = 'left'; for (let i = 0; i < 5; i++) { const y = 285 + i * 125; g.fillStyle = '#6A665C'; g.font = F(700, 60); g.fillText(`ห้อง ${i + 1}`, 52, y); g.fillStyle = i < n ? '#1F3F8A' : '#B8B2A2'; g.font = F(700, i === 2 && n > 2 ? 50 : 66); g.fillText(i < n ? rows[i] : '?', 238, y); g.fillStyle = '#D8D2C2'; g.fillRect(50, y + 28, 620, 4); } });
  return <group position={position} rotation={rotation}><mesh material={M('#7A5230', 0.7, 0, {}, 'aff4-clip')} castShadow><boxGeometry args={[0.2, 0.255, 0.006]} /></mesh><mesh position={[0, -0.006, 0.0036]} material={m}><planeGeometry args={[0.184, 0.23]} /></mesh>
    <mesh position={[0, 0.12, 0.006]} material={steel()}><boxGeometry args={[0.07, 0.018, 0.008]} /></mesh></group>; };
/** the listing's own photo as the court's exhibit photo, its corners under tape */
export const Exhibit: React.FC<{position: V3; rotation?: V3; w?: number}> = ({position, rotation = [0, 0, 0], w = 0.5}) => { const h = w * 755 / 968, tape = M('#E8DDB4', 0.9, 0, {}, 'aff4-tape');
  const cap = print('exh', 1024, 190, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 190); g.fillStyle = '#26262A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 116); g.fillText('ภาพถ่ายของกลาง', 512, 100); });
  return <group position={position} rotation={rotation}><mesh position={[0, -w * 0.07, -0.003]} material={PM('#FDFCF8', 'aff4-pol')} castShadow><boxGeometry args={[w * 1.08, h + w * 0.26, 0.004]} /></mesh>
    <mesh material={photo('photo', 0.3)}><planeGeometry args={[w, h]} /></mesh><mesh position={[0, -h / 2 - w * 0.1, 0.001]} material={cap}><planeGeometry args={[w * 0.98, w * 0.98 * 190 / 1024]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * w * 0.43, h * 0.44, 0.002]} rotation={[0, 0, s * -0.62]} material={tape}><planeGeometry args={[w * 0.3, w * 0.13]} /></mesh>)}</group>; };

// =====================================================================================================
// PLACES
// =====================================================================================================
/** his living room on a December evening: x ±2.9, back wall z −2.5, the tree in the left corner, fairy lights on the wall */
export const Home: React.FC<{t: number}> = ({t}) => <>
  <group position={[0, 0, 0.5]}><BoxRoom w={5.8} d={6} h={4} sides="fnwe" wall="#6E958A" floor="#8D6E4F" ceil="#CFC6B4" /></group>
  <mesh position={[0, 0.06, -2.48]} material={PM('#EDE4D0', 'aff4-sk')}><boxGeometry args={[5.8, 0.12, 0.03]} /></mesh>
  <XmasTree position={[-0.95, 0, -1.95]} t={t} s={1.15} />
  {Array.from({length: 25}, (_, i) => { const u = i / 24, x = -1.4 + u * 4.2, y = 2.05 - 0.16 * Math.abs(Math.sin(u * Math.PI * 3)); const on = Math.sin(t * 5 + i * 1.9) > -0.3; return <mesh key={i} position={[x, y, -2.45]} material={on ? MB(['#FFD36B', '#FF6B5E', '#8CE08A', '#FFF1C9'][i % 4]) : M('#8A7A5A', 0.6, 0, {}, 'aff4-b')}><sphereGeometry args={[0.022, 8, 6]} /></mesh>; })}
  <group position={[0.95, 1.5, -2.46]}><mesh material={MB('#1C2B4C', 'aff4-win')}><planeGeometry args={[0.8, 0.8]} /></mesh>{[[0, 0.42, 0.9, 0.05], [0, -0.42, 0.9, 0.05], [0.42, 0, 0.05, 0.9], [-0.42, 0, 0.05, 0.9], [0, 0, 0.035, 0.84], [0, 0, 0.84, 0.035]].map(([x, y, w, h], i) => <mesh key={i} position={[x, y, 0.01]} material={PM('#EDE4D0', 'aff4-sk')}><boxGeometry args={[w, h, 0.03]} /></mesh>)}</group>
  <hemisphereLight args={['#FFF0DA', '#5A4A3E', 1.15]} /><pointLight position={[0.3, 2.4, 0.6]} color="#FFE2B4" intensity={2.3} distance={8} decay={1.2} />
  <directionalLight position={[-1.8, 3.6, 3.2]} color="#FFEFD6" intensity={1.15} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2.2} shadow-camera-right={2.2} shadow-camera-top={2.2} shadow-camera-bottom={-2.2} shadow-bias={-0.0005} />
</>;
/** the court's corridor: a long bench along x (top BEN.y, x ±BEN.w/2, z ±0.17), room for people behind it */
export const BEN = {w: 2.6, y: 0.62, d: 0.34};
export const Corridor: React.FC = () => { const w = PM('#7A4A2A', 'aff4-bw'), w2 = PM('#5E3820', 'aff4-bw2'); return <>
  <group position={[0, 0, 0.6]}><BoxRoom w={7} d={5.4} h={3.2} sides="fnwe" wall="#D9CBAE" floor="#8C7B68" ceil="#EEE6D4" /></group>
  <mesh position={[0, 0.5, -2.08]} material={w}><boxGeometry args={[7, 1.0, 0.04]} /></mesh><mesh position={[0, 1.01, -2.06]} material={w2}><boxGeometry args={[7, 0.05, 0.07]} /></mesh>
  {[-1.5, 1.5].map((x) => <mesh key={x} position={[x, 1.95, -2.08]} material={MB('#F7EBD0', 'aff4-cw')}><planeGeometry args={[0.8, 1.3]} /></mesh>)}
  <mesh position={[0, BEN.y - 0.02, 0]} material={w} castShadow receiveShadow><boxGeometry args={[BEN.w, 0.04, BEN.d]} /></mesh>{[-1.15, 0, 1.15].map((x) => <mesh key={x} position={[x, (BEN.y - 0.04) / 2, 0]} material={w2} castShadow><boxGeometry args={[0.07, BEN.y - 0.04, BEN.d * 0.85]} /></mesh>)}
  <hemisphereLight args={['#FFF4E2', '#6A5A48', 1.05]} /><directionalLight position={[2.2, 3.4, 2.8]} color="#FFF0D4" intensity={1.3} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-1.8} shadow-camera-right={1.8} shadow-camera-top={1.8} shadow-camera-bottom={-1.8} shadow-bias={-0.0005} /></>; };
/** an officer's front door at night, seen from outside. Hinged at x +0.45; the lock is at LOCK; `open` 0…1 swings it inwards, warm light behind. `children` ride on the door (door-local = world while shut) */
export const LOCK: V3 = [-0.36, 1.06, 0.03];
export const FrontDoor: React.FC<{open: number; children?: React.ReactNode}> = ({open, children}) => { const wall = PM('#4B5F86', 'aff4-dw'), fr = PM('#E8DFCB', 'aff4-df'), dr = PM('#4FA184', 'aff4-dd'), dr2 = PM('#459077', 'aff4-dd2'), br = M('#D9B25A', 0.3, 0.45, {}, 'aff4-br'); const B = (p: V3, s: V3, m: THREE.Material, k?: React.Key) => <mesh key={k} position={p} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
  return <>{B([-1.5, 1.4, -0.02], [1.96, 2.8, 0.1], wall)}{B([1.5, 1.4, -0.02], [1.96, 2.8, 0.1], wall)}{B([0, 2.5, -0.02], [1.1, 0.7, 0.1], wall)}{B([-0.49, 1.05, 0.01], [0.07, 2.14, 0.14], fr)}{B([0.49, 1.05, 0.01], [0.07, 2.14, 0.14], fr)}{B([0, 2.11, 0.01], [1.05, 0.08, 0.14], fr)}{B([0, -0.02, 0.6], [4, 0.04, 1.6], PM('#6E6A66', 'aff4-dfl'))}
    {/* the warm room inside */}
    <group position={[0, 0, -1.6]}><BoxRoom w={2.8} d={3} h={2.6} sides="fcnwe" wall="#F2C98A" floor="#A87848" ceil="#F2D9A8" /></group><XmasTree position={[0.1, 0, -1.9]} t={open * 2} s={0.95} />
    <pointLight position={[-0.1, 1.9, -1.2]} color="#FFCF86" intensity={1.0 + 2.2 * open} distance={5} decay={1.2} />
    <group position={[0.45, 0, 0]} rotation={[0, -open * 1.25, 0]}><group position={[-0.45, 0, 0]}>{B([0, 1.035, 0], [0.9, 2.06, 0.05], dr)}{[[0.07, 1.55], [0.07, 0.6]].map(([x, y], i) => B([x, y, 0.024], [0.56, 0.74, 0.012], dr2, i))}
      <mesh position={[LOCK[0], LOCK[1], 0.028]} rotation={[HP, 0, 0]} material={br} castShadow><cylinderGeometry args={[0.021, 0.021, 0.008, 24]} /></mesh><mesh position={[LOCK[0], LOCK[1] - 0.085, 0.05]} material={br} castShadow><sphereGeometry args={[0.026, 18, 14]} /></mesh>{children}</group></group>
    <hemisphereLight args={['#A9BCE8', '#4A4650', 1.1]} /><directionalLight position={[-1.6, 2.6, 2.6]} color="#FFE3BC" intensity={0.95} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-1.2} shadow-camera-right={1.2} shadow-camera-top={2} shadow-camera-bottom={-1.2} shadow-bias={-0.0005} /></>; };
/** a police megaphone: the mouthpiece at the origin, the horn opens along +z */
export const Horn: React.FC<{position: V3; quaternion: THREE.Quaternion}> = ({position, quaternion}) => <group position={position} quaternion={quaternion}>
  <mesh position={[0, 0, 0.1]} rotation={[HP, 0, 0]} material={once('horn', () => new THREE.MeshLambertMaterial({color: '#F1EFE8', side: THREE.DoubleSide}))} castShadow><cylinderGeometry args={[0.062, 0.017, 0.17, 20, 1, true]} /></mesh>
  <mesh position={[0, 0, 0.185]} material={PM('#C62828', 'aff4-hr')}><torusGeometry args={[0.062, 0.006, 8, 26]} /></mesh><mesh rotation={[HP, 0, 0]} material={PM('#2A2C30', 'aff4-hk')}><cylinderGeometry args={[0.02, 0.02, 0.04, 14]} /></mesh>
  <mesh position={[0, -0.06, 0.012]} material={PM('#2A2C30', 'aff4-hk')}><boxGeometry args={[0.02, 0.09, 0.024]} /></mesh></group>;
