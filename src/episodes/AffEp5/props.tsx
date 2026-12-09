import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';

/** affiliate EP5 คดีไม้เถื่อนในหลอด — the new things only: the tube (the listing's own front photo, rectified onto a lofted tube), its gold cap, a plain
 *  toothbrush, the clear gel with the little tree flakes, the evidence bag, the reserve notice, saplings in pots.
 *  The tube only does what it does: squeezed, a normal bead of clear gel comes out with tree flakes in it (no tree-shaped smear like the advert).
 *  SIZE: the listing gives 95 g and no size. Proportions from photo b3327c0d; the length (crimp to cap bottom) is our estimate, 14 cm. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photos from public/absurd-affiliate/ep5/ (cropped from the listing Nox sent: product only, no app UI)
const PHOTOS = ['tube_front', 'tube_back', 'photo'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-affiliate/ep5/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('aff5 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
/** a printed canvas: the glow follows the print, so dark ink stays dark */
const print = (k: string, w: number, h: number, g: (c: any) => void, glow = 0.25) => once('pr-' + k, () => { const m = tex('aff5-' + k, w, h, g); return new THREE.MeshLambertMaterial({side: THREE.DoubleSide, color: '#D6D6D6', map: m, emissive: '#FFFFFF', emissiveMap: m, emissiveIntensity: glow}); });
/** the printed laminate: satin, never a mirror (roughness ≥ 0.45 so a highlight cannot wash out the print) */
const skin = (n: string, glow = 0.22) => once('sk-' + n, () => new THREE.MeshStandardMaterial({map: cache.get(n)!, roughness: 0.5, metalness: 0, emissive: '#FFFFFF', emissiveMap: cache.get(n)!, emissiveIntensity: glow}));

// =====================================================================================================
// THE TUBE. Texture rows 0…877 = photo rows 588…1465 (crimp top → cap bottom), 512 px across the visible width. CAPROW = where the gold cap starts.
// Origin = the shoulder (where the nozzle comes out, the top of the cap); the body runs up +y to the crimp, print to +z.
// =====================================================================================================
const ROWS = 878, CAPROW = 717, LEN = 0.14, K = LEN / ROWS;
const halfPx = (j: number) => { const y = 588 + j; const l = y < 650 ? 240 : y < 1340 ? 240 + (y - 600) * 69 / 820 : 307 + (y - 1340) * 0.02; return 414 - l - 2; };
export const TUBE = {len: (CAPROW) * K, cap: (ROWS - CAPROW) * K, r: halfPx(CAPROW) * K, rCap: halfPx(ROWS - 1) * K, crimp: halfPx(0) * K};
const loft = (j0: number, j1: number, depth: (j: number) => number, back: boolean, pinch = 0, pinchAt = 0.5) => { const nU = 28, rows: number[] = []; for (let j = j0; j <= j1; j += 12) rows.push(j); if (rows[rows.length - 1] !== j1) rows.push(j1);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  rows.forEach((j) => { const a = halfPx(j) * K, y = (CAPROW - j) * K; const s = (j - j0) / Math.max(1, j1 - j0); let b = depth(j);
    if (pinch > 0) b *= 1 - pinch * 0.45 * Math.exp(-Math.pow((y / TUBE.len - pinchAt) / 0.15, 2));
    for (let i = 0; i <= nU; i++) { const th = (back ? HP : -HP) + Math.PI * i / nU; pos.push(a * Math.sin(th), y, b * Math.cos(th)); uv.push(back ? 0.5 : (1 + Math.sin(th)) / 2, 1 - j / (ROWS - 1)); void s; } });
  for (let r = 0; r + 1 < rows.length; r++) for (let i = 0; i < nU; i++) { const a = r * (nU + 1) + i, b = a + nU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
/** depth of the body: round at the shoulder, flat at the crimp (a real tube keeps its girth: wide and flat at the top, round at the bottom) */
const bodyDepth = (j: number) => { if (j < 62) return 0.0012; const s = (CAPROW - j) / (CAPROW - 62); return Math.max(0.0012, TUBE.r * Math.sqrt(Math.max(0, 1 - Math.pow(s, 2.4)))); };
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => geos.get(k) ?? (geos.set(k, f()), geos.get(k)!);
/** the body; `pinch` 0…1 = a hand squeezing it at `pinchAt` (0 shoulder … 1 crimp) */
export const Tube: React.FC<{position?: V3; rotation?: V3; quaternion?: THREE.Quaternion; cap?: boolean; pinch?: number; children?: React.ReactNode}> = ({position, rotation, quaternion, cap = true, pinch = 0, children}) => {
  const pk = Math.round(pinch * 10) / 10;
  const f = geo('front' + pk, () => loft(0, CAPROW, bodyDepth, false, pk)), b = geo('back' + pk, () => loft(0, CAPROW, bodyDepth, true, pk));
  const white = PM('#F3F1EC', 'aff5-noz');
  return <group position={position} rotation={rotation} quaternion={quaternion}>
    <mesh geometry={f} material={skin('tube_front')} castShadow receiveShadow /><mesh geometry={b} material={skin('tube_back', 0.15)} castShadow receiveShadow />
    <mesh position={[0, TUBE.len - 0.0035, 0]} material={once('crimp', () => new THREE.MeshStandardMaterial({color: '#C9201E', roughness: 0.55}))} castShadow><boxGeometry args={[TUBE.crimp * 2, 0.007, 0.0026]} /></mesh>
    <mesh position={[0, -0.0005, 0]} rotation={[Math.PI, 0, 0]} material={white}><circleGeometry args={[TUBE.r * 0.98, 28]} /></mesh>
    <mesh position={[0, -0.004, 0]} material={white} castShadow><cylinderGeometry args={[0.0042, 0.0055, 0.008, 16]} /></mesh>
    {cap && <Cap />}{children}
  </group>; };
/** the gold cap; origin = its top (it screws onto the shoulder), it hangs down −y. Its front is the photo's own gold band */
export const Cap: React.FC<{position?: V3; rotation?: V3}> = ({position, rotation}) => {
  const f = geo('capF', () => loft(CAPROW, ROWS - 1, (j) => halfPx(j) * K, false)), b = geo('capB', () => loft(CAPROW, ROWS - 1, (j) => halfPx(j) * K, true));
  const gold = M('#C99A3A', 0.35, 0.55, {}, 'aff5-gold');
  return <group position={position} rotation={rotation}><group position={[0, CAPROW * K - (CAPROW) * K, 0]}>
    <mesh geometry={f} material={skin('tube_front')} castShadow /><mesh geometry={b} material={gold} castShadow />
    <mesh position={[0, -TUBE.cap + 0.0004, 0]} rotation={[HP, 0, 0]} material={gold}><circleGeometry args={[TUBE.rCap, 28]} /></mesh></group></group>; };

// =====================================================================================================
// THE BRUSH: a plain one (not in the pack, so nothing like the advert's gold brush). Origin = the middle of the bristle tops; bristles up +y,
// the handle runs out along +x. BR.head = bristle field length.
// =====================================================================================================
export const BR = {head: 0.026, w: 0.011, tuft: 0.011, handle: 0.16};
export const Brush: React.FC<{position?: V3; rotation?: V3; quaternion?: THREE.Quaternion; children?: React.ReactNode}> = ({position, rotation, quaternion, children}) => {
  const h = PM('#E8774E', 'aff5-brh'), blue = PM('#4E86D6', 'aff5-brb'), wh = PM('#EEF2F4', 'aff5-brw');
  return <group position={position} rotation={rotation} quaternion={quaternion}>
    {[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[-BR.head / 2 + (i + 0.5) * BR.head / 6, -BR.tuft / 2, 0]} material={i % 2 ? wh : blue} castShadow><boxGeometry args={[BR.head / 6 - 0.0007, BR.tuft, BR.w]} /></mesh>)}
    <mesh position={[0.002, -BR.tuft - 0.0025, 0]} material={h} castShadow receiveShadow><boxGeometry args={[BR.head + 0.008, 0.005, BR.w + 0.003]} /></mesh>
    <mesh position={[BR.head / 2 + 0.004 + BR.handle / 2, -BR.tuft - 0.0035, 0]} rotation={[0, 0, -0.04]} material={h} castShadow receiveShadow><boxGeometry args={[BR.handle, 0.0075, 0.0105]} /></mesh>
    {children}
  </group>; };

// =====================================================================================================
// THE GEL: a bead along the bristles (x −0.011 … +0.011 at y +0.004), grown from the handle end `k` 0…1. Clear and a little milky, with the teal tree
// flakes and orange bits inside (opaque, so they show through it). A few mm each: the lens comes close instead of scaling them.
// =====================================================================================================
/** a tree flake as real geometry (a plane with an alpha cut-out drew a grey square in the AO pass): 1 unit tall, centred */
const treeGeo = (() => { const P = [[64, 8], [88, 44], [76, 44], [100, 76], [84, 76], [112, 106], [70, 106], [70, 122], [58, 122], [58, 106], [16, 106], [44, 76], [28, 76], [52, 44], [40, 44]];
  const g = new THREE.ShapeGeometry(new THREE.Shape(P.map(([x, y]) => new THREE.Vector2((x - 64) / 114, (65 - y) / 114)))); return g; })();
const FLAKES: [number, number, number, number, number][] = [[0.06, 0.3, 0.9, 0.0042, 0.4], [0.2, -0.5, 0.3, 0.004, -0.6], [0.33, 0.6, -0.8, 0.0044, 0.9], [0.47, -0.2, 0.6, 0.004, -0.2], [0.6, 0.5, -0.3, 0.0043, 0.7], [0.74, -0.5, 0.2, 0.0041, -1.1], [0.86, 0.2, -0.7, 0.0044, 0.3], [0.97, -0.3, 0.5, 0.0038, -0.5]];
const BITS: [number, number, number][] = [[0.18, -0.6, 0.4], [0.36, 0.5, -0.5], [0.55, -0.3, 0.8], [0.72, 0.6, 0.2], [0.88, -0.5, -0.6]];
const GR = 0.0042;
const gelMat = () => once('gel', () => new THREE.MeshStandardMaterial({color: '#EEF6F4', roughness: 0.25, metalness: 0, transparent: true, opacity: 0.55, depthWrite: false, emissive: '#DDE8E6', emissiveIntensity: 0.25}));
const beadAt = (u: number): V3 => [0.012 - u * 0.024, 0.0042 + 0.0009 * Math.sin(u * 9), 0.0012 * Math.sin(u * 5 + 1)];
export const Gel: React.FC<{k?: number; position?: V3; rotation?: V3}> = ({k = 1, position, rotation}) => {
  const n = Math.max(2, Math.round(k * 24)); if (k <= 0.02) return null;
  const pts = Array.from({length: n + 1}, (_, i) => new THREE.Vector3(...beadAt(k * i / n)));
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, GR, 12, false);
  const gel = gelMat();
  const tree = once('tree', () => new THREE.MeshLambertMaterial({color: '#1FB0A2', side: THREE.DoubleSide, emissive: '#178A80', emissiveIntensity: 0.4, transparent: true, opacity: 0.95}));   // transparent + drawn after the gel: inside it, but not washed out by it
  const bit = once('bit', () => new THREE.MeshLambertMaterial({color: '#F07A34', emissive: '#C04A10', emissiveIntensity: 0.3, transparent: true, opacity: 0.95}));
  return <group position={position} rotation={rotation}>
    {FLAKES.filter(([u]) => u <= k).map(([u, a, b, s, r], i) => { const p = beadAt(u); return <mesh key={i} position={[p[0], p[1] + a * GR * 0.45, p[2] + b * GR * 0.45]} rotation={[r * 0.5, r, 0.2 * r]} geometry={treeGeo} scale={s} material={tree} renderOrder={3} />; })}
    {BITS.filter(([u]) => u <= k).map(([u, a, b], i) => { const p = beadAt(u); return <mesh key={'b' + i} position={[p[0], p[1] + a * GR * 0.5, p[2] + b * GR * 0.5]} rotation={[a, b, 0]} material={bit} renderOrder={3}><boxGeometry args={[0.0011, 0.0011, 0.0003]} /></mesh>; })}
    <mesh geometry={g} material={gel} renderOrder={2} />
    <mesh position={beadAt(k)} material={gel} renderOrder={2}><sphereGeometry args={[GR, 12, 8]} /></mesh>
  </group>; };
/** the stream between the nozzle and the brush while it is being squeezed: a short clear cylinder */
export const Stream: React.FC<{a: V3; b: V3}> = ({a, b}) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b); const l = va.distanceTo(vb); if (l < 0.001) return null;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={va.clone().add(vb).multiplyScalar(0.5).toArray() as V3} quaternion={q} material={gelMat()} renderOrder={2}><cylinderGeometry args={[GR * 0.85, GR * 0.85, l, 10]} /></mesh>; };

// =====================================================================================================
// EVIDENCE, NOTICES, PLANTS
// =====================================================================================================
/** a clear evidence bag with a red seal strip and a white label "ของกลาง"; origin = the middle of its bottom, it hangs up +y. 0.09 × 0.24 */
export const Bag: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => {
  const film = once('bag', () => new THREE.MeshStandardMaterial({color: '#E8F0F2', roughness: 0.45, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide}));
  const lab = print('bag', 512, 300, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 512, 300); g.fillStyle = '#B0161C'; g.fillRect(0, 0, 512, 70); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 50); g.fillText('หลักฐาน', 256, 37);
    g.fillStyle = '#26262A'; g.font = F(800, 96); g.fillText('ของกลาง', 256, 150); g.fillStyle = '#4A4A50'; g.font = F(600, 44); g.fillText('แปรงสีฟัน 1 ด้าม', 256, 245); }, 0.3);
  return <group position={position} rotation={rotation}>
    <mesh position={[0, 0.12, 0]} material={film} renderOrder={3}><boxGeometry args={[0.09, 0.24, 0.012]} /></mesh>
    <mesh position={[0, 0.236, 0.0065]} material={PM('#C0262A', 'aff5-seal')}><boxGeometry args={[0.09, 0.008, 0.001]} /></mesh>
    <mesh position={[0, 0.05, 0.0066]} material={lab}><planeGeometry args={[0.08, 0.047]} /></mesh></group>; };
/** the reserve notice: green government board, yellow-white letters */
export const ReserveSign: React.FC<{position: V3; rotation?: V3; w?: number}> = ({position, rotation = [0, 0, 0], w = 0.5}) => {
  const m = print('res', 1024, 620, (g) => { g.fillStyle = '#1F6A3A'; g.fillRect(0, 0, 1024, 620); g.strokeStyle = '#F4F0D8'; g.lineWidth = 16; g.strokeRect(22, 22, 980, 576); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#F4F0D8'; g.font = F(600, 64); g.fillText('ประกาศ', 512, 110); g.fillStyle = '#FFE16A'; g.font = F(800, 176); g.fillText('เขตป่าสงวน', 512, 290); g.fillStyle = '#F4F0D8'; g.font = F(700, 62); g.fillText('ห้ามตัดไม้ทำลายป่า', 512, 470); }, 0.35);
  return <group position={position} rotation={rotation}><mesh position={[0, 0, -0.008]} material={PM('#E9E2CF', 'aff5-sgb')} castShadow><boxGeometry args={[w * 1.04, w * 0.63, 0.012]} /></mesh><mesh material={m}><planeGeometry args={[w, w * 620 / 1024]} /></mesh></group>; };
/** the court order / the morning form: a clipboard with "ปลูกป่าทดแทน" and a column of mornings, n ticked */
export const Form: React.FC<{position: V3; rotation?: V3; n: number; w?: number}> = ({position, rotation = [0, 0, 0], n, w = 0.2}) => {
  const m = print('form' + n, 720, 900, (g) => { g.fillStyle = '#FBF8EE'; g.fillRect(0, 0, 720, 900); g.textAlign = 'center'; g.fillStyle = '#1F6A3A'; g.font = F(800, 84); g.fillText('ปลูกป่าทดแทน', 360, 130); g.fillStyle = '#26262A'; g.fillRect(50, 170, 620, 6);
    g.textAlign = 'left'; ['เช้าวันจันทร์', 'เช้าวันอังคาร', 'เช้าวันพุธ', 'เช้าวันพฤหัส', 'เช้าวันศุกร์'].forEach((d, i) => { const y = 275 + i * 125; g.fillStyle = '#3A3A40'; g.font = F(700, 58); g.fillText(d, 60, y); g.strokeStyle = '#3A3A40'; g.lineWidth = 6; g.strokeRect(560, y - 52, 70, 70);
      if (i < n) { g.strokeStyle = '#1F8A4A'; g.lineWidth = 14; g.beginPath(); g.moveTo(570, y - 18); g.lineTo(592, y + 6); g.lineTo(640, y - 60); g.stroke(); } g.fillStyle = '#D8D2C2'; g.fillRect(50, y + 34, 620, 4); }); });
  return <group position={position} rotation={rotation}><mesh material={M('#7A5230', 0.7, 0, {}, 'aff5-clip')} castShadow><boxGeometry args={[w, w * 1.275, 0.006]} /></mesh><mesh position={[0, -w * 0.03, 0.0036]} material={m}><planeGeometry args={[w * 0.92, w * 1.15]} /></mesh>
    <mesh position={[0, w * 0.6, 0.006]} material={M('#C9CED2', 0.3, 0.6, {}, 'aff5-st')}><boxGeometry args={[w * 0.35, w * 0.09, 0.008]} /></mesh></group>; };
/** a sapling in a black nursery pot; origin = the floor */
export const Sapling: React.FC<{position: V3; s?: number; t?: number; seed?: number}> = ({position, s = 1, t = 0, seed = 0}) => { const g1 = PM('#3E8A3A', 'aff5-lf1'), g2 = PM('#2F7232', 'aff5-lf2'); const sw = 0.03 * Math.sin(t * 1.7 + seed * 2.1);
  return <group position={position} scale={s}><mesh position={[0, 0.09, 0]} material={PM('#24262A', 'aff5-pot')} castShadow receiveShadow><cylinderGeometry args={[0.08, 0.065, 0.18, 12]} /></mesh>
    <mesh position={[0, 0.181, 0]} material={PM('#4A3424', 'aff5-soil')}><cylinderGeometry args={[0.075, 0.075, 0.004, 12]} /></mesh>
    <group position={[0, 0.18, 0]} rotation={[sw, 0, sw * 0.6]}><mesh position={[0, 0.12, 0]} material={PM('#6A4A2E', 'aff5-trunk')}><cylinderGeometry args={[0.008, 0.011, 0.24, 6]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.16 + i * 0.1, 0]} material={i % 2 ? g2 : g1} castShadow><coneGeometry args={[0.13 - i * 0.03, 0.17, 8]} /></mesh>)}</group></group>; };
/** the listing's own photo as the court's exhibit, its corners under tape */
export const Exhibit: React.FC<{position: V3; rotation?: V3; w?: number}> = ({position, rotation = [0, 0, 0], w = 0.5}) => { const h = w * 1030 / 920, tape = M('#E8DDB4', 0.9, 0, {}, 'aff5-tape');
  const cap = print('exh', 1024, 190, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 190); g.fillStyle = '#26262A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 116); g.fillText('ภาพถ่ายของกลาง', 512, 100); });
  const ph = once('ph-photo', () => new THREE.MeshLambertMaterial({map: cache.get('photo')!, emissive: '#FFFFFF', emissiveMap: cache.get('photo')!, emissiveIntensity: 0.3}));
  return <group position={position} rotation={rotation}><mesh position={[0, -w * 0.07, -0.003]} material={PM('#FDFCF8', 'aff5-pol')} castShadow><boxGeometry args={[w * 1.08, h + w * 0.26, 0.004]} /></mesh>
    <mesh material={ph}><planeGeometry args={[w, h]} /></mesh><mesh position={[0, -h / 2 - w * 0.1, 0.001]} material={cap}><planeGeometry args={[w * 0.98, w * 0.98 * 190 / 1024]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * w * 0.43, h * 0.46, 0.002]} rotation={[0, 0, s * -0.62]} material={tape}><planeGeometry args={[w * 0.3, w * 0.13]} /></mesh>)}</group>; };
/** a door decal for the rangers' pickup */
export const DoorLogo: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => {
  const m = print('logo', 640, 300, (g) => { g.fillStyle = '#F2EEDC'; g.beginPath(); g.arc(150, 150, 120, 0, 7); g.fill(); g.fillStyle = '#1F6A3A'; g.beginPath(); g.moveTo(150, 52); g.lineTo(222, 220); g.lineTo(78, 220); g.closePath(); g.fill();
    g.fillStyle = '#F2EEDC'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = F(800, 86); g.fillText('ป่าไม้', 300, 150); }, 0.3);
  return <mesh position={position} rotation={rotation} material={m}><planeGeometry args={[0.62, 0.29]} /></mesh>; };
void MB;
