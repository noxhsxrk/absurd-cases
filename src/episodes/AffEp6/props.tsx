import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {headFr} from '../lifekit/stage';
import {BoxRoom} from '../AbsurdEp38/props';
import {Hills, SwayTree} from '../lifekit/props';

/** affiliate EP6 คดีดาวเต็มแก้ม — the new things only: the clear square jar of glitter gel no. 22 (its top is the listing's own photo, rectified),
 *  the stars it leaves on a cheek, a lieutenant's shoulder boards, the evidence tag, the listing photo as an exhibit, a small police station.
 *  The gel only does what it does: dabbed on, its stars stay on the skin. No applicator and no lid are shown (the listing does not say what comes with it).
 *  SIZE: the listing gives none. 3.4 cm square × 1.7 cm is our estimate from the photo (the well next to a brush tip); stars ~6 mm, flakes ~2.5 mm. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photos from public/absurd-affiliate/ep6/ (cropped from the listing Nox sent: product only, no app UI)
const PHOTOS = ['jar_top', 'photo'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-affiliate/ep6/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('aff6 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => geos.get(k) ?? (geos.set(k, f()), geos.get(k)!);
/** a printed canvas: the glow follows the print, so dark ink stays dark */
const print = (k: string, w: number, h: number, g: (c: any) => void, glow = 0.25) => once('pr-' + k, () => { const m = tex('aff6-' + k, w, h, g); return new THREE.MeshLambertMaterial({side: THREE.DoubleSide, color: '#D6D6D6', map: m, emissive: '#FFFFFF', emissiveMap: m, emissiveIntensity: glow}); });

// =====================================================================================================
// THE JAR: clear acrylic, square with round corners, a round well of gel. Origin = the middle of its bottom; the top (the photo) faces +y,
// the photo's far side to −z.
// =====================================================================================================
export const JAR = {w: 0.034, h: 0.017, well: 0.0125};
const rsq = (w: number, r: number) => { const a = w / 2, s = new THREE.Shape(); s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a);
  s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a); return s; };
export const Jar: React.FC<{position?: V3; rotation?: V3; quaternion?: THREE.Quaternion; children?: React.ReactNode}> = ({position, rotation, quaternion, children}) => {
  const body = geo('jar', () => { const g = new THREE.ExtrudeGeometry(rsq(JAR.w, 0.005), {depth: JAR.h, bevelEnabled: false, curveSegments: 6}); g.rotateX(-HP); return g; });
  const top = geo('jartop', () => { const g = new THREE.ShapeGeometry(rsq(JAR.w, 0.005), 6); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / JAR.w + 0.5, p.getY(i) / JAR.w + 0.5); g.rotateX(-HP); return g; });
  const edge = geo('jaredge', () => new THREE.EdgesGeometry(body, 30));
  const glass = once('glass', () => new THREE.MeshStandardMaterial({color: '#FBEFF1', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false, emissive: '#F6DDE2', emissiveIntensity: 0.3}));
  const gel = once('gelcore', () => new THREE.MeshStandardMaterial({color: '#F3A3B6', roughness: 0.4, emissive: '#E77F98', emissiveIntensity: 0.35}));
  const photo = once('jartop', () => new THREE.MeshStandardMaterial({map: cache.get('jar_top')!, roughness: 0.5, metalness: 0, emissive: '#FFFFFF', emissiveMap: cache.get('jar_top')!, emissiveIntensity: 0.3}));
  const line = once('jarline', () => new THREE.LineBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.75}));
  return <group position={position} rotation={rotation} quaternion={quaternion}>
    <mesh position={[0, JAR.h - 0.0075, 0]} material={gel}><cylinderGeometry args={[JAR.well, JAR.well * 0.96, 0.012, 20]} /></mesh>
    <mesh geometry={body} material={glass} renderOrder={2} castShadow />
    <lineSegments geometry={edge} material={line} renderOrder={3} />
    <mesh geometry={top} position={[0, JAR.h + 0.0002, 0]} material={photo} renderOrder={4} />
    {children}
  </group>; };

// =====================================================================================================
// THE STARS. Four-point stars in the pinks of no. 22 plus small pale flakes, as real geometry (an alpha cut-out draws a grey square in the AO pass).
// =====================================================================================================
const star4 = geo('star4', () => { const P: THREE.Vector2[] = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 0.17 : 0.5; P.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r)); } return new THREE.ShapeGeometry(new THREE.Shape(P)); });
const hex = geo('hex', () => new THREE.CircleGeometry(0.5, 6));
const PINK = ['#F2437A', '#F76C96', '#FF9DB8', '#FFC4D6'], PALE = ['#FFFFFF', '#FFF3B0', '#C9F6E4', '#E6D8FF', '#FFE1EA'];
/** on the skin: drawn after it and left out of the AO pass (no depth write), always at full colour like glitter in light */
const glit = (c: string) => once('glit' + c, () => new THREE.MeshBasicMaterial({color: c, transparent: true, opacity: 0.98, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}));
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
// the BOX head is an 8-sided cylinder with a ridge at x = 0: FZ = the facet surface (cm), FA = the facet's yaw (EP35)
const FZ = (x: number, y: number) => 1.5 + 12 - (y - 13.5) / 25 - 0.414 * Math.abs(x), FA = 0.3927;
/** one cheek's pieces in the head's own cm: [x, y, size, spin, colour index, star?]; stars keep 0.8 cm apart. Order = from the nose outwards (how a finger lays them on). */
const CHEEK: [number, number, number, number, number, boolean][] = (() => { const out: [number, number, number, number, number, boolean][] = [];
  for (let i = 0, n = 0; n < 15 && i < 900; i++) { const x = 2.7 + 5.6 * hash(i * 3.1 + 1), y = 7.4 + 6.4 * hash(i * 5.7 + 2); if (x < 3.6 && y < 9.3) continue; if (x > 7.4 && y < 8.6) continue;
    if (out.some((o) => Math.hypot(o[0] - x, o[1] - y) < 1.05)) continue; out.push([x, y, 0.62 + 0.2 * hash(i + 7), hash(i + 3) * 1.6, Math.floor(hash(i + 11) * 4), true]); n++; }
  for (let i = 0, n = 0; n < 30 && i < 900; i++) { const x = 2.5 + 6.0 * hash(i * 2.3 + 40), y = 7.2 + 6.9 * hash(i * 4.1 + 50); if (x < 3.4 && y < 9.2) continue; if (out.some((o) => Math.hypot(o[0] - x, o[1] - y) < (o[5] ? 0.55 : 0.34))) continue;
    out.push([x, y, 0.2 + 0.14 * hash(i + 70), hash(i + 80) * 3, Math.floor(hash(i + 90) * 5), false]); n++; }
  return out.sort((a, b) => a[0] - b[0]); })();
/** how much of a cheek is laid on once the finger has reached x (cm from the nose) */
export const cheekK = (x: number) => CHEEK.filter((p) => p[0] < x).length / CHEEK.length;
const glamOf = new WeakMap<any, THREE.Mesh[][]>();
const cheeks = (I: any) => { let g = glamOf.get(I); if (g) return g; const h = headFr(I);
  g = [-1, 1].map((s) => CHEEK.map(([x, y, sz, sp, c, st], i) => { const m = new THREE.Mesh(st ? star4 : hex, glit((st ? PINK : PALE)[c])); m.position.set(s * x, y, FZ(x, y) + 0.05 + (st ? 0.02 : 0)); m.rotation.set(0, s * FA, sp); m.scale.setScalar(sz); m.frustumCulled = false; m.renderOrder = 5; m.userData.sz = sz; m.userData.ph = i * 1.7 + (s > 0 ? 0.6 : 0); h.add(m); return m; }));
  glamOf.set(I, g); return g; };
/** stars on someone's cheeks: r, l = 0…1 of the character's own RIGHT and LEFT cheek laid on (from the nose outwards). Call it for every person in every
 *  frame (0 = clean): the meshes stay on the head between shots. They twinkle a little, so a held close-up still moves. */
export const glam = (I: any, t: number, r: number, l = r) => { const g = cheeks(I);
  [r, l].forEach((k, side) => { const n = Math.round(Math.min(1, Math.max(0, k)) * CHEEK.length); g[side].forEach((m, i) => { m.visible = i < n; if (i < n) m.scale.setScalar(m.userData.sz * (1 + 0.16 * Math.sin(t * 7 + m.userData.ph))); }); }); };
/** a dab of gel on a fingertip / lifted out of the jar: clear, with a few stars in it. `k` 1 → 0 as it is used up */
export const Dab: React.FC<{position: V3; k?: number; t?: number}> = ({position, k = 1, t = 0}) => { if (k <= 0.03) return null;
  const gel = once('dabgel', () => new THREE.MeshStandardMaterial({color: '#FBE3E9', roughness: 0.2, transparent: true, opacity: 0.6, depthWrite: false, emissive: '#F4C6D2', emissiveIntensity: 0.35}));
  return <group position={position} scale={0.6 + 0.4 * k}><mesh material={gel} renderOrder={2} scale={[1, 0.7, 1]}><sphereGeometry args={[0.0075, 12, 8]} /></mesh>
    {[[0.003, 0.004, 0.003, 0], [-0.004, 0.002, 0.004, 1], [0.001, -0.002, 0.006, 2], [-0.002, 0.005, -0.003, 3]].map(([x, y, z, c], i) => <mesh key={i} position={[x, y, z]} rotation={[0.4 * i, t * 0.8 + i, i]} geometry={i % 2 ? hex : star4} scale={i % 2 ? 0.0028 : 0.0062} material={glit(i % 2 ? PALE[c] : PINK[c])} renderOrder={5} />)}</group>; };

// =====================================================================================================
// RANK: a lieutenant's shoulder boards, two silver stars each, on the chest box of a BOX character (cm). Idempotent.
// =====================================================================================================
const star8 = geo('star8', () => { const P: THREE.Vector2[] = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 0.62 : 1; P.push(new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r)); } const g = new THREE.ExtrudeGeometry(new THREE.Shape(P), {depth: 0.35, bevelEnabled: false}); g.rotateX(-HP); return g; });
const pipped = new WeakSet<any>();
export const pips = (I: any, build = 1) => { if (pipped.has(I)) return; pipped.add(I);
  const ch = (I.bones.Bip01_Spine2 as THREE.Object3D).children.find((c: any) => c.isGroup && c.children.some((m: any) => m.geometry?.type === 'BoxGeometry')) as THREE.Object3D; if (!ch) return;
  const board = PM('#131C33', 'aff6-board'), silver = once('pip', () => new THREE.MeshStandardMaterial({color: '#F2F2F6', roughness: 0.3, metalness: 0.5, emissive: '#B8BCC8', emissiveIntensity: 0.45}));
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 14.6 * build, 22.5, 1.2); g.rotation.x = 0.3;   /* sloped forward a little, like a real board: the stars read from the front too */ const b = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.7, 5.6), board); b.castShadow = true; g.add(b);
    [-1.9, 1.9].forEach((x) => { const m = new THREE.Mesh(star8, silver); m.scale.setScalar(1.55); m.position.set(x, 0.36, 0); g.add(m); });
    g.traverse((o: any) => { o.frustumCulled = false; }); ch.add(g); } };

// =====================================================================================================
// EVIDENCE: the tag, the listing photo
// =====================================================================================================
/** a tent card: red head "ของกลาง", then what it is and which number (the listing's own heading on that photo). Origin = the middle of its foot; 7 × 4.2 cm */
export const Tag: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0, 0, 0], s = 1}) => {
  const m = print('tag', 700, 420, (g) => { g.fillStyle = '#FFFDF6'; g.fillRect(0, 0, 700, 420); g.fillStyle = '#B0161C'; g.fillRect(0, 0, 700, 118); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 84); g.fillText('ของกลาง', 350, 62);
    g.fillStyle = '#26262A'; g.font = F(800, 92); g.fillText('กลิตเตอร์เจล', 350, 205); g.fillStyle = '#C22A5E'; g.font = F(800, 104); g.fillText('เบอร์ 22', 350, 335); }, 0.32);
  return <group position={position} rotation={rotation} scale={s}><mesh position={[0, 0.0205, 0.0047]} rotation={[-0.22, 0, 0]} material={m} castShadow><planeGeometry args={[0.07, 0.042]} /></mesh>
    <mesh position={[0, 0.0203, -0.0049]} rotation={[0.22, 0, 0]} material={PM('#F2EEE2', 'aff6-tagb')} castShadow><boxGeometry args={[0.07, 0.042, 0.0006]} /></mesh></group>; };
/** the listing's own photo as an exhibit on the station's board, its corners under tape */
export const Exhibit: React.FC<{position: V3; rotation?: V3; w?: number}> = ({position, rotation = [0, 0, 0], w = 0.5}) => { const h = w * 825 / 800, tape = M('#E8DDB4', 0.9, 0, {}, 'aff6-tape');
  const cap = print('exh', 1024, 190, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 1024, 190); g.fillStyle = '#26262A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 116); g.fillText('ภาพถ่ายของกลาง', 512, 100); });
  const ph = once('ph-photo', () => new THREE.MeshLambertMaterial({map: cache.get('photo')!, emissive: '#FFFFFF', emissiveMap: cache.get('photo')!, emissiveIntensity: 0.3}));
  return <group position={position} rotation={rotation}><mesh position={[0, -w * 0.07, -0.003]} material={PM('#FDFCF8', 'aff6-pol')} castShadow><boxGeometry args={[w * 1.08, h + w * 0.26, 0.004]} /></mesh>
    <mesh material={ph}><planeGeometry args={[w, h]} /></mesh><mesh position={[0, -h / 2 - w * 0.1, 0.001]} material={cap}><planeGeometry args={[w * 0.98, w * 0.98 * 190 / 1024]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * w * 0.43, h * 0.46, 0.002]} rotation={[0, 0, s * -0.62]} material={tape}><planeGeometry args={[w * 0.3, w * 0.13]} /></mesh>)}</group>; };

// =====================================================================================================
// PLACES
// =====================================================================================================
/** his dresser against the bedroom's east wall (EP9's, with nothing on it): top DR */
export const DR: V3 = [1.82, 0.95, -0.6];
export const Dresser: React.FC = () => { const wood = M('#A87A52', 0.6, 0, {}, 'aff6-dr'), dark = M('#8E6440', 0.6, 0, {}, 'aff6-dr2'); return <>
  <mesh castShadow receiveShadow position={[DR[0], DR[1] / 2, DR[2]]} material={wood}><boxGeometry args={[0.5, DR[1], 0.9]} /></mesh>
  {[0.3, 0.62].map((y) => <mesh key={y} position={[DR[0] - 0.252, y, DR[2]]} material={dark}><boxGeometry args={[0.01, 0.26, 0.8]} /></mesh>)}</>; };
/** what is in front of his door by day (AffEp4's FrontDoor was built for a night shot: nothing but its step): a lawn, the road, trees, hills */
export const Outside: React.FC<{t: number}> = ({t}) => <>
  <mesh position={[0, -0.03, 40.6]} rotation={[-HP, 0, 0]} material={PM('#7C9A5A', 'aff6-lawn')} receiveShadow><planeGeometry args={[90, 80]} /></mesh>
  <mesh position={[0, -0.025, 6.2]} rotation={[-HP, 0, 0]} material={PM('#5E6064', 'aff6-road')} receiveShadow><planeGeometry args={[90, 5]} /></mesh>
  {([[-3.4, 9.5, 1.1], [3.9, 10.5, 1.25], [-0.8, 12, 1.0], [7.5, 9.8, 1.15], [-7, 11, 1.2]] as [number, number, number][]).map(([x, z, s], i) => <SwayTree key={i} position={[x, 0, z]} t={t} seed={i + 3} scale={s} />)}
  <Hills /></>;
/** a small police station: 6.4 × 6 m, the counter across the origin (top DESK.y, x ±DESK.w/2, z ±DESK.d/2), "สถานีตำรวจ" on the north wall, a notice board */
export const DESK = {y: 0.92, w: 1.9, d: 0.56};
export const Station: React.FC<{t: number; board?: boolean}> = ({t, board = true}) => { const wood = PM('#8A5A34', 'aff6-ctr'), top = PM('#5E3A20', 'aff6-ctrtop'), navy = PM('#26375C', 'aff6-navy'), steel = PM('#8C959E', 'aff6-cab');
  const sign = print('sign', 1400, 340, (g) => { g.fillStyle = '#1D2C50'; g.fillRect(0, 0, 1400, 340); g.strokeStyle = '#E9D38A'; g.lineWidth = 14; g.strokeRect(18, 18, 1364, 304); g.fillStyle = '#F6F1DC'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 190); g.fillText('สถานีตำรวจ', 700, 176); }, 0.3);
  return <><group position={[0, 0, 0]}><BoxRoom w={6.4} d={6} h={3} sides="fcnwes" wall="#CBD5DC" floor="#8E9399" ceil="#EEF0F2" /></group>
    <mesh position={[0, 0.5, -2.985]} material={navy}><boxGeometry args={[6.4, 1.0, 0.02]} /></mesh>
    <mesh position={[0, 2.38, -2.97]} material={sign}><planeGeometry args={[2.5, 2.5 * 340 / 1400]} /></mesh>
    {board && <><mesh position={[1.75, 1.55, -2.975]} material={PM('#B58A5A', 'aff6-cork')} castShadow><boxGeometry args={[1.0, 1.1, 0.03]} /></mesh><Exhibit position={[1.75, 1.6, -2.955]} w={0.62} /></>}
    {[-2.7, -2.15].map((x) => <mesh key={x} position={[x, 0.7, -2.7]} material={steel} castShadow receiveShadow><boxGeometry args={[0.5, 1.4, 0.55]} /></mesh>)}
    <mesh position={[0, DESK.y / 2 - 0.02, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[DESK.w, DESK.y - 0.04, DESK.d - 0.06]} /></mesh>
    <mesh position={[0, DESK.y - 0.02, 0]} material={top} castShadow receiveShadow><boxGeometry args={[DESK.w + 0.06, 0.04, DESK.d]} /></mesh>
    <mesh position={[-2.2, 1.9, -2.97]} rotation={[0, 0, -t * 0.4]} material={MB('#F4F4F0', 'aff6-clock')}><circleGeometry args={[0.2, 20]} /></mesh>
    <mesh position={[-2.2, 1.9, -2.96]} rotation={[0, 0, -t * 0.4]} material={MB('#22252B', 'aff6-hand')}><planeGeometry args={[0.014, 0.3]} /></mesh>
    <hemisphereLight args={['#F4F8FF', '#7A7E86', 0.95]} /><directionalLight position={[1.8, 3.6, 3.4]} color="#FFF6E8" intensity={1.25} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2.6} shadow-camera-right={2.6} shadow-camera-top={2.6} shadow-camera-bottom={-2.6} shadow-bias={-0.0005} /></>; };
