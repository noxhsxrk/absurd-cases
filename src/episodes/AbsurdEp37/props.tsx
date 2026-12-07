import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {HANDLE} from './data';

/** EP37 คดีเสื้อคอวี — the new things only: the shirt (a cut-out of the shop photo Nox sent, tinted for the other colours of the listing),
 *  a hanger, cuffs for its two sleeves, the booking wall with the listing's own size chart, a phone with an order screen, and the living
 *  room with the sofa. The shirt has no face; it only does what it does: it is soft, and she will not let go of it. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photo textures from public/absurd-cases/ep37/ (cropped from the shop listing Nox sent, no app overlay)
const PHOTOS = ['shirt', 'chart'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-cases/ep37/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('ep37 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;

// =====================================================================================================
// THE SHIRT. A plane with the photo on it, real size (size S: 23 in long, about 0.62 m across the sleeves). Origin = its centre, the print
// faces local +z (the back shows the same picture mirrored), the collar is at +y. Unlit on purpose: a white shirt under the room lights
// either burns out or goes grey; `lit` dims it for night scenes. An ink-dark copy 2.5 % larger sits behind it as an outline, so white
// reads on a cream sheet. `bend` (1/m) wraps it round a chest. The twelve colours are the listing's own swatches (read by eye).
// =====================================================================================================
export const SH = {w: 0.62, h: 0.62 * 1172 / 1180};
export const SLEEVE = (s: number): V3 => [s * 0.255, 0.105, 0];   // the end of a sleeve, shirt-local
export const NECK: V3 = [0, SH.h / 2 - 0.05, 0];
export const COLORS = ['#FFFFFF', '#2A3A5E', '#B5C98A', '#1E1E20', '#9A9486', '#9DB8D9', '#F0A58F', '#F39A45', '#8A6548', '#F1EADB', '#C9242B', '#E8C21E'];
const geos = new Map<string, THREE.BufferGeometry>();
const shirtGeo = (bend: number) => { const k = bend.toFixed(1); if (!geos.has(k)) { const g = new THREE.PlaneGeometry(SH.w, SH.h, 14, 1); const b = +k;
  if (b) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setX(i, Math.sin(x * b) / b); p.setZ(i, -(1 - Math.cos(x * b)) / b); } g.computeVertexNormals(); }
  geos.set(k, g); } return geos.get(k)!; };
const shirtMat = (c: string, lit: number) => once(`sh-${c}-${lit.toFixed(2)}`, () => new THREE.MeshBasicMaterial({map: cache.get('shirt')!, color: new THREE.Color(c).multiplyScalar(lit), alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false}));
const inkMat = () => once('sh-ink', () => new THREE.MeshBasicMaterial({map: cache.get('shirt')!, color: '#2B2A2E', alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8}));
export const Shirt: React.FC<{position: V3; rotation?: V3; quaternion?: THREE.Quaternion; color?: string; bend?: number; s?: number; lit?: number; children?: React.ReactNode}> =
  ({position, rotation = [0, 0, 0], quaternion, color = COLORS[0], bend = 0, s = 1, lit = 1, children}) => { const g = shirtGeo(bend);
    return <group position={position} rotation={quaternion ? undefined : rotation} quaternion={quaternion} scale={s}>
      <mesh geometry={g} material={shirtMat(color, lit)} userData={{noAO: true}} />
      {!bend && <mesh geometry={g} material={inkMat()} scale={[1.025, 1.025, 1]} userData={{noAO: true}} />}   {/* coplanar, pushed back by polygonOffset: an outline from either side */}
      {children}
    </group>; };
/** a wooden hanger; origin = the top of its hook, the shirt's centre hangs HANG below it */
export const HANG = 0.075 + SH.h / 2;
export const Hanger: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => { const wood = PM('#B58A5A', 'hanger'), steel = M('#C9CDD2', 0.3, 0.8);
  return <group position={position} rotation={rotation}>
    <mesh position={[0, -0.03, 0]} material={steel}><torusGeometry args={[0.025, 0.004, 6, 14, Math.PI * 1.4]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.1, -0.085, 0]} rotation={[0, 0, s * -0.28 + HP]} material={wood} castShadow><cylinderGeometry args={[0.008, 0.008, 0.21, 6]} /></mesh>)}
  </group>; };
/** cuffs on the two sleeves (children of a <Shirt>): a steel band round each sleeve end, a chain sagging between them. kL / kR: 0 → 1 as each one shuts */
export const SleeveCuffs: React.FC<{kL: number; kR: number}> = ({kL, kR}) => { const m = MB('#7E868E', 'cuff37'), ch = MB('#5E666E', 'chain37'); const a = SLEEVE(-1), b = SLEEVE(1);
  return <>
    {[[a, kL, -1], [b, kR, 1]].map(([p, k, s]: any) => k > 0.001 && <group key={s} position={[p[0], p[1], 0]} rotation={[0, 0, s * 0.5]} scale={k}>
      <mesh rotation={[0, 1.15, 0]} material={m}><torusGeometry args={[0.062, 0.014, 8, 22]} /></mesh>
      <mesh position={[0, -0.066, 0.01]} material={m}><boxGeometry args={[0.03, 0.03, 0.02]} /></mesh></group>)}
    {kL > 0.9 && kR > 0.9 && Array.from({length: 13}, (_, i) => { const u = i / 12; const x = a[0] + (b[0] - a[0]) * u, y = a[1] - 0.07 - 0.13 * Math.sin(u * Math.PI);
      return <mesh key={i} position={[x, y, 0.012]} rotation={[0, i % 2 ? HP : 0, 0]} material={ch}><torusGeometry args={[0.014, 0.004, 5, 10]} /></mesh>; })}
  </>; };

// =====================================================================================================
// THE BOOKING WALL (station): a grey wall with height lines at z −1.3, a hook at HOOK, and above it the booking board — a navy header
// over the listing's own size chart (rule 12: the evidence label is the product information). `ring`: 0 → 1 draws the red ring round row S.
// =====================================================================================================
export const HOOK: V3 = [0, 1.62, -1.2];
export const BOARD: V3 = [0, 1.93, -1.27];
export const BookingWall: React.FC<{header: string; ring?: number}> = ({header, ring = 0}) => {
  const wall = tex('ep37-wall', 1024, 1024, (g) => { g.fillStyle = '#7E8A93'; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = '#E9EEF0'; g.fillStyle = '#E9EEF0'; g.font = F(700, 30); g.textAlign = 'left';
    for (let cm = 50; cm <= 210; cm += 10) { const y = 1024 - (cm / 220) * 1024; g.lineWidth = cm % 50 ? 3 : 7; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); if (cm % 20 === 0) g.fillText(String(cm), 14, y - 8); }
    g.font = F(600, 22); g.fillStyle = 'rgba(233,238,240,0.6)'; g.textAlign = 'right'; g.fillText(HANDLE, 1004, 1000); });
  const head = tex('ep37-head-' + header, 768, 128, (g) => { g.fillStyle = '#1C2B45'; g.fillRect(0, 0, 768, 128); g.fillStyle = '#F2EDDD'; g.font = F(800, 78); g.textAlign = 'center'; g.fillText(header, 384, 92); });
  const cw = 0.6, chh = 0.6 * 284 / 740;
  return <>
    <mesh rotation={[-HP, 0, 0]} receiveShadow material={M('#4F555A', 0.9)}><planeGeometry args={[10, 10]} /></mesh>
    <mesh position={[0, 1.5, -1.32]} material={M('#3F464B', 0.9)}><planeGeometry args={[10, 4]} /></mesh>
    <mesh position={[0, 1.1, -1.3]} receiveShadow><planeGeometry args={[3.2, 2.2]} /><meshStandardMaterial map={wall} roughness={0.9} /></mesh>
    <group position={BOARD}>
      <mesh position={[0, 0, -0.01]} material={M('#E9E6DC', 0.7)} castShadow><boxGeometry args={[cw + 0.04, chh + 0.15, 0.02]} /></mesh>
      <mesh position={[0, chh / 2 + 0.012, 0.002]}><planeGeometry args={[cw, 0.1]} /><meshBasicMaterial map={head} toneMapped={false} /></mesh>
      <mesh position={[0, -0.05, 0.002]}><planeGeometry args={[cw, chh]} /><meshBasicMaterial map={cache.get('chart')!} toneMapped={false} /></mesh>
      {ring > 0 && <mesh position={[0, -0.05 + chh * (0.5 - 72 / 284), 0.006]} scale={[1, 0.085, 1]}><torusGeometry args={[cw / 2 - 0.004, 0.009, 6, 48, Math.PI * 2 * ring]} /><meshBasicMaterial color="#D8262C" toneMapped={false} /></mesh>}
    </group>
    <mesh position={[HOOK[0], HOOK[1] + 0.012, HOOK[2] - 0.05]} rotation={[HP, 0, 0]} material={M('#2B2F33', 0.4, 0.6)}><cylinderGeometry args={[0.008, 0.008, 0.1, 8]} /></mesh>
    <mesh position={[0, 2.5, -0.5]} material={MB('#F6F8FA')}><boxGeometry args={[2.2, 0.04, 0.2]} /></mesh>
    <spotLight position={[0, 3.2, 1.4]} target-position={[0, 1.2, -1.2]} angle={0.7} penumbra={0.6} intensity={3.0} distance={8} castShadow color="#F2F6FF" />
    <hemisphereLight args={['#E6ECF2', '#3A3E42', 0.8]} />
  </>; };

// =====================================================================================================
// HER PHONE: a made-up shop page (no real app): the shirt, the twelve colour dots, an order button and how many are in the basket.
// Origin = its centre, the screen faces local +z. `n` taps so far; `press` 0…1 darkens the button on a tap.
// =====================================================================================================
export const PH = {w: 0.078, h: 0.16, d: 0.008};
export const OrderPhone: React.FC<{position: V3; quaternion: THREE.Quaternion; n: number; press: number}> = ({position, quaternion, n, press}) => { const p = press > 0.5 ? 1 : 0;
  const scr = tex(`ep37-shop-${n}-${p}`, 390, 800, (g) => { g.fillStyle = '#FBFAF7'; g.fillRect(0, 0, 390, 800); g.fillStyle = '#EEF1F4'; g.fillRect(20, 30, 350, 350);
    g.drawImage(cache.get('shirt')!.image as CanvasImageSource, 35, 45, 320, 320);
    COLORS.forEach((c, i) => { g.fillStyle = c; g.strokeStyle = '#B9BEC4'; g.lineWidth = 3; g.beginPath(); g.arc(50 + (i % 6) * 58, 430 + Math.floor(i / 6) * 58, 21, 0, Math.PI * 2); g.fill(); g.stroke(); });
    g.fillStyle = '#1F2937'; g.font = F(700, 34); g.textAlign = 'left'; g.fillText('เสื้อยืดคอวี', 24, 580); g.font = F(500, 26); g.fillStyle = '#6B7280'; g.fillText('ไซซ์ S', 24, 620);
    g.fillStyle = p ? '#B5451F' : '#F0642D'; g.beginPath(); (g as any).roundRect(20, 665, 350, 100, 22); g.fill(); g.fillStyle = '#fff'; g.font = F(800, 50); g.textAlign = 'center'; g.fillText('สั่งซื้อ', 195, 732);
    if (n > 0) { g.fillStyle = '#D8262C'; g.beginPath(); g.arc(316, 86, 52, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = F(800, 50); g.fillText('×' + n * 4, 316, 104); } });
  return <group position={position} quaternion={quaternion}>
    <mesh material={PM('#1B232C', 'ph37')} castShadow><boxGeometry args={[PH.w, PH.h, PH.d]} /></mesh>
    <mesh position={[0, 0, PH.d / 2 + 0.0006]}><planeGeometry args={[PH.w - 0.006, PH.h - 0.006]} /><meshBasicMaterial map={scr} color="#C4C4C4" toneMapped={false} /></mesh>
  </group>; };

// =====================================================================================================
// THE LIVING ROOM at night. The sofa runs along z (a lying man is then upright in a 9:16 frame shot from his feet): seat x ±0.4, z ±0.9,
// top SOFA_Y, its back on the −x side, arms at z ±0.97. North wall z −1.5, west wall x −0.65. A low table at x 0.66 (top TABLE_Y).
// =====================================================================================================
export const SOFA_Y = 0.46, TABLE_Y = 0.22;
export const Living: React.FC<{t: number}> = ({t}) => { const wall = PM('#C9B99A', 'lr37wall'), floor = PM('#7A5E44', 'lr37floor'), sofa = M('#4A6A7A', 0.95), sofaD = M('#3F5B69', 0.95), wood = M('#6A4A32', 0.6);
  const B = (p: V3, s: V3, m: THREE.Material, k?: string) => <mesh key={k} position={p} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>;
  return <group>
    {B([0.4, -0.05, 0.3], [4, 0.1, 5], floor)}{B([0.4, 1.4, -1.5], [4, 2.8, 0.1], wall)}{B([-0.65, 1.4, 0.3], [0.1, 2.8, 5], wall)}
    <mesh position={[0.95, 0.005, 0]} rotation={[-HP, 0, 0]} material={M('#B9A68A', 1)} receiveShadow><planeGeometry args={[1.5, 2.4]} /></mesh>
    {B([0, SOFA_Y / 2, 0], [0.8, SOFA_Y, 1.8], sofa)}{B([-0.34, 0.66, 0], [0.16, 0.62, 1.8], sofaD)}{[-0.97, 0.97].map((z) => B([0, 0.33, z], [0.8, 0.66, 0.14], sofaD, 'a' + z))}
    {/* a dark window with the moon, a picture, the floor lamp */}
    <mesh position={[1.0, 1.75, -1.44]} material={MB('#1B2A4A')}><planeGeometry args={[0.8, 0.9]} /></mesh>{B([1.0, 1.75, -1.44], [0.86, 0.04, 0.03], M('#F2EFE8', 0.6))}{B([1.0, 1.75, -1.44], [0.04, 0.96, 0.03], M('#F2EFE8', 0.6))}
    <mesh position={[1.2, 1.95, -1.435]} material={MB('#F4EFD8')}><circleGeometry args={[0.07, 20]} /></mesh>
    {B([-0.28, 0.7, -1.25], [0.03, 1.4, 0.03], M('#3B3F46', 0.4, 0.5))}
    <mesh position={[-0.28, 1.48, -1.25]}><cylinderGeometry args={[0.1, 0.17, 0.24, 16, 1, true]} /><meshStandardMaterial color="#F6E4C2" emissive="#FFC772" emissiveIntensity={1.4 + 0.05 * Math.sin(t * 9)} side={THREE.DoubleSide} /></mesh>
    <pointLight position={[-0.1, 1.4, -1.05]} color="#FFC98A" intensity={2.8} distance={6} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
    {B([0.66, TABLE_Y - 0.02, 0], [0.45, 0.04, 0.9], wood)}{[[0.48, -0.4], [0.84, -0.4], [0.48, 0.4], [0.84, 0.4]].map(([x, z]) => B([x, 0.1, z], [0.04, 0.2, 0.04], wood, x + ':' + z))}
    <hemisphereLight args={['#C9D4EE', '#3A3028', 0.6]} />
  </group>; };
