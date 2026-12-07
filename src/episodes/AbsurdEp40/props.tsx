import React, {useMemo} from 'react';
import * as THREE from 'three';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {Handcuffs} from '../AbsurdEp1/props';
import {Skyline, CloudsDrift, Hills} from '../lifekit/props';
import {HP, hash} from '../lifekit/acts';
import {headFr} from '../lifekit/stage';

/** EP40 — the new things only: the cold wind (it has no body: ribbons of air and the leaves it carries), the roof where he waits for it, the mountain,
 *  the checkpoint, the bag it is arrested in, the forecast. Everything else comes from earlier episodes and lifekit. */
export type V3 = [number, number, number];
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };
const DS = {side: THREE.DoubleSide} as any;
const face = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, lit = false) => lit ? new THREE.MeshBasicMaterial({map: tex(key, w, h, draw), toneMapped: false}) : new THREE.MeshStandardMaterial({map: tex(key, w, h, draw), roughness: 0.8});
const mats = new Map<string, THREE.Material>();
const once = (k: string, f: () => THREE.Material) => { if (!mats.has(k)) mats.set(k, f()); return mats.get(k)!; };
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;

// =====================================================================================================
// THE ACCUSED
// =====================================================================================================
const AIR = new THREE.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false, toneMapped: false});
const SEG = 18;
/** n ribbons of air. at(i, s) gives the centre line of ribbon i at s 0 (tail) … 1 (head); each is two crossed strips, so it reads from any side. */
const Ribbons: React.FC<{n: number; at: (i: number, s: number) => V3; w: number; k?: number}> = ({n, at, w, k = 1}) => {
  const geo = useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * (SEG + 1) * 2 * 3), 3)); const ix: number[] = [];
    for (let r = 0; r < n * 2; r++) for (let j = 0; j < SEG; j++) { const a = (r * (SEG + 1) + j) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(ix); return g; }, [n]);
  if (k <= 0.001) return null;
  const p = geo.attributes.position as THREE.BufferAttribute; const T = new THREE.Vector3(), U = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i < n; i++) for (let j = 0; j <= SEG; j++) { const s = j / SEG; const c = at(i, s); A.set(...at(i, Math.max(0, s - 0.02))); B.set(...at(i, Math.min(1, s + 0.02))); T.subVectors(B, A).normalize();
    const hw = w * k * Math.sin(Math.PI * Math.pow(s, 0.75)) * (0.6 + 0.8 * hash(i * 2.3)) / 2;
    U.set(0, 1, 0).cross(T); if (U.lengthSq() < 1e-4) U.set(1, 0, 0); U.normalize();
    for (let q = 0; q < 2; q++) { if (q) U.cross(T).normalize(); const o = ((i * 2 + q) * (SEG + 1) + j) * 2; p.setXYZ(o, c[0] + U.x * hw, c[1] + U.y * hw, c[2] + U.z * hw); p.setXYZ(o + 1, c[0] - U.x * hw, c[1] - U.y * hw, c[2] - U.z * hw); } }
  p.needsUpdate = true;
  return <mesh geometry={geo} material={AIR} frustumCulled={false} renderOrder={5} />;
};
const LEAF = ['#C7963A', '#B5622E', '#8C9A3E', '#D8B04A'];
const Leaf: React.FC<{p: V3; r: V3; i: number; s?: number}> = ({p, r, i, s = 1}) => <mesh position={p} rotation={r} material={M(LEAF[i % 4], 0.9, 0, DS, 'ep40lf')} castShadow scale={s}><circleGeometry args={[0.055, 5]} /></mesh>;
/** it passes: the head of the gust is `d` metres along the polyline; `len` metres of air and leaves follow it */
export const Gust: React.FC<{path: V3[]; d: number; t: number; len?: number; spread?: number; n?: number; w?: number; leaves?: number; leaf?: number}> = ({path, d, t, len = 3.5, spread = 0.7, n = 12, w = 0.05, leaves = 14, leaf = 1}) => {
  const L = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i][0], q[1] - path[i][1], q[2] - path[i][2])); const tot = L.reduce((a, b) => a + b, 0);
  const pos = (x: number): V3 => { let u = Math.min(tot, Math.max(0, x)); for (let i = 0; i < L.length; i++) { if (u <= L[i] || i === L.length - 1) { const k = L[i] ? u / L[i] : 0; return [0, 1, 2].map((a) => path[i][a] + (path[i + 1][a] - path[i][a]) * k) as V3; } u -= L[i]; } return path[0]; };
  if (d <= 0 || d - len * 1.6 > tot) return null;
  const off = (i: number, x: number): V3 => { const a = hash(i * 1.7) * 6.28 + x * (0.7 + hash(i * 4.1)), r = spread * (0.35 + 0.65 * hash(i * 3.3)); return [Math.cos(a) * r, Math.sin(a) * r * 0.75 + 0.12 * Math.sin(x * 2.2 + i), Math.sin(a + 1) * r * 0.6]; };
  return <group><Ribbons n={n} w={w} at={(i, s) => { const x = d - hash(i * 5.9) * len * 0.6 - (1 - s) * len * (0.5 + 0.5 * hash(i)); const p = pos(x), o = off(i, x); return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; }} />
    {Array.from({length: leaves}, (_, i) => { const x = d - hash(i * 2.9 + 7) * len * 1.1; if (x < 0 || x > tot) return null; const p = pos(x), o = off(i + 40, x * 1.6); return <Leaf key={i} i={i} s={leaf} p={[p[0] + o[0], p[1] + o[1], p[2] + o[2]]} r={[t * 9 + i, t * 7 + i * 2, i]} />; })}</group>;
};
/** it waits: a column of air and leaves turning on the spot, its foot at `position`; k = how much of it is there */
export const Swirl: React.FC<{position: V3; t: number; h?: number; r?: number; k?: number; speed?: number; leaves?: number; leaf?: number; w?: number}> = ({position, t, h = 1.7, r = 0.42, k = 1, speed = 7, leaves = 16, leaf = 1, w = 0.045}) => { if (k <= 0.01) return null;
  const R = (y: number) => r * (0.45 + 0.75 * y) * k;
  return <group position={position}><Ribbons n={9} w={w} k={k} at={(i, s) => { const y = cl(hash(i * 2.1) * 0.75 + s * 0.25), a = t * speed + i * 2.4 + s * 3.6; return [Math.cos(a) * R(y), y * h, -Math.sin(a) * R(y)]; }} />
    {Array.from({length: leaves}, (_, i) => { const y = (hash(i * 3.7) + t * 0.22 * (0.6 + hash(i))) % 1, a = t * speed * (0.75 + 0.3 * hash(i * 1.3)) + i * 2.4; return <Leaf key={i} i={i} s={leaf * k} p={[Math.cos(a) * R(y) * 1.12, y * h, -Math.sin(a) * R(y) * 1.12]} r={[t * 6 + i, a, i]} />; })}</group>;
};

// =====================================================================================================
// HIS WINTER CLOTHES (he bought them for this)
// =====================================================================================================
const WOOL = '#D8A52E', WOOL2 = '#F3EAD6';
/** the bobble hat, in the head's own frame (cm, y up, z out of the face) */
const makeBeanie = () => { const g = new THREE.Group(); const a = M(WOOL, 0.95), b = M(WOOL2, 0.95); const put = (geo: THREE.BufferGeometry, m: THREE.Material, y: number) => { const q = new THREE.Mesh(geo, m); q.position.set(0, y, 0); q.castShadow = true; g.add(q); };
  put(new THREE.CylinderGeometry(14.6, 14.9, 5, 8), b, 0); put(new THREE.CylinderGeometry(10, 14.2, 8, 8), a, 6.2); put(new THREE.CylinderGeometry(3, 10, 4, 8), a, 12); put(new THREE.IcosahedronGeometry(4.2, 1), b, 16); return g; };
const worn = new WeakMap<any, THREE.Object3D>();
export const wearBeanie = (I: any, on: boolean) => { let o = worn.get(I); if (!o) { o = makeBeanie(); o.position.set(0, 23, 1.5); o.rotation.y = Math.PI / 8; headFr(I).add(o); worn.set(I, o); } o.visible = on; I.root.traverse((m: any) => { const q = m.geometry?.parameters; if (m.isMesh && q?.width === 18 && q?.height === 4 && q?.depth === 5) m.visible = !on; }); }; // the fringe goes under the wool
export const Beanie: React.FC<{position: V3; rotation?: V3}> = ({position, rotation}) => { const o = useMemo(makeBeanie, []); return <group position={position} rotation={rotation} scale={0.01}><primitive object={o} /></group>; };
/** a scarf round the neck at `neck` (world): the wrap and two tails. blow 0 = they hang, 1 = they stream along +x */
export const Scarf: React.FC<{neck: V3; yaw: number; blow: number; t: number}> = ({neck, yaw, blow, t}) => { const a = M('#B5392F', 0.95), b = M(WOOL2, 0.95); const c = Math.cos(yaw), s = Math.sin(yaw);
  return <group position={neck}><group rotation={[0, yaw, 0]}><mesh rotation={[HP, 0, 0]} scale={[1, 0.9, 1.5]} material={a} castShadow><torusGeometry args={[0.1, 0.045, 8, 14]} /></mesh></group>
    {[0, 1].map((q) => { const x0 = q ? -0.07 : 0.02, z0 = 0.15 + q * 0.026; let p: V3 = [c * x0 + s * z0, -0.02, -s * x0 + c * z0]; const out: React.ReactNode[] = []; const n = q ? 7 : 5;
      for (let i = 0; i < n; i++) { const an = -HP * (1 - blow) + blow * (0.1 + 0.5 * Math.sin(t * 22 - i * 1.1 + q)) ; const d = 0.07; const e: V3 = [p[0] + Math.cos(an) * d * blow + (1 - blow) * 0.004 * Math.sin(t * 2 + i), p[1] + Math.sin(an) * d, p[2] + 0.02 * blow];
        out.push(<mesh key={i} position={[(p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2]} rotation={[0, blow > 0.5 ? 0 : yaw, blow > 0.5 ? an + HP : 0]} material={i >= n - 2 ? (i % 2 ? b : a) : i % 3 === 1 ? b : a} castShadow><boxGeometry args={[0.095, blow > 0.5 ? 0.082 : 0.0702, 0.022]} /></mesh>); p = e; }
      return <React.Fragment key={q}>{out}</React.Fragment>; })}</group>; };
/** beads of sweat on the box face, running down */
export const Sweat: React.FC<{I: any; t: number; n?: number}> = ({I, t, n = 6}) => { const fr = headFr(I); fr.updateWorldMatrix(true, false);
  return <>{Array.from({length: n}, (_, i) => { const x = (hash(i * 3.1) - 0.5) * 17, u = (t * (0.35 + 0.3 * hash(i)) + hash(i * 7.7)) % 1, y = 19 - u * 15; const z = 13.5 - (y - 13.5) / 25 - 0.414 * Math.abs(x); const v = fr.localToWorld(new THREE.Vector3(x, y, z + 0.2));
    return <mesh key={i} position={v} scale={[0.75, 1.25, 0.6]} material={once('sweat', () => new THREE.MeshStandardMaterial({color: '#CFEBFA', roughness: 0.1, emissive: '#7FB6D2', emissiveIntensity: 0.35}))}><sphereGeometry args={[0.0085 * sm(u / 0.15) * (1 - sm((u - 0.88) / 0.12)) + 0.0001, 8, 6]} /></mesh>; })}</>; };

// =====================================================================================================
// THE ROOF: x ±3.2, z −2.2 … 4; the parapet at −2.2, the stair hut's wall at x −1.75 facing +x … its front face z −0.9 faces +z
// =====================================================================================================
/** the wall thermometer: a red column and the number. It only ever says what the air is. */
export const Thermo: React.FC<{position: V3; temp: number; s?: number}> = ({position, temp, s = 1}) => { const n = Math.round(temp); const k = cl((temp - 10) / 32);
  const m = face('ep40-th-' + n, 320, 640, (g) => { g.fillStyle = '#FBF8F0'; g.fillRect(0, 0, 320, 640); g.strokeStyle = '#2B3A4A'; g.lineWidth = 14; g.strokeRect(7, 7, 306, 626); g.fillStyle = '#2B3A4A'; g.textAlign = 'center';
    g.font = F(800, 136); g.fillStyle = n >= 30 ? '#D23B2A' : '#2A6FB0'; g.fillText(n + '°', 172, 150); g.fillStyle = '#2B3A4A'; g.font = F(600, 30); for (let i = 0; i <= 6; i++) { const y = 560 - i * 60; g.fillRect(196, y - 3, i % 2 ? 26 : 44, 6); if (!(i % 2)) g.fillText(String(10 + i * 5), 272, y + 11); } });
  return <group position={position} scale={s}><Box p={[0, 0, -0.015]} s={[0.34, 0.66, 0.03]} m={M('#2B3A4A', 0.6)} /><mesh position={[0, 0, 0.002]} material={m}><planeGeometry args={[0.32, 0.64]} /></mesh>
    <mesh position={[0.0, -0.06, 0.012]} material={M('#E4E9EC', 0.3)}><boxGeometry args={[0.05, 0.38, 0.015]} /></mesh>
    <mesh position={[0.0, -0.25 + 0.19 * k, 0.022]} material={MB('#E0352B')}><boxGeometry args={[0.03, 0.38 * k + 0.01, 0.012]} /></mesh><mesh position={[0, -0.265, 0.018]} material={MB('#E0352B')}><sphereGeometry args={[0.032, 14, 10]} /></mesh></group>; };
/** one sheet on the line: blow 0 hangs, 1 stands straight out along +x-ish (towards +z) */
const Cloth: React.FC<{x: number; w: number; h: number; c: string; blow: number; t: number; i: number}> = ({x, w, h, c, blow, t, i}) => { const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 6, 8), [w, h]); const p = geo.attributes.position as THREE.BufferAttribute;
  for (let a = 0; a <= 8; a++) { const u = a / 8; let y = 0, z = 0; for (let q = 0; q < a; q++) { const an = blow * (1.35 + 0.35 * Math.sin(t * 19 - q * 0.9 + i)) + (1 - blow) * 0.05 * Math.sin(t * 1.7 + i + q * 0.3); y -= Math.cos(an) * h / 8; z += Math.sin(an) * h / 8; }
    for (let b = 0; b <= 6; b++) p.setXYZ(a * 7 + b, (b / 6 - 0.5) * w, y, z + 0.025 * u * Math.sin(b * 1.9 + i)); } p.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} position={[x, 0, 0]} material={M(c, 0.9, 0, DS, 'ep40cl')} castShadow receiveShadow frustumCulled={false} />; };
export const WALL_Z = -0.9;
export const Roof: React.FC<{t: number; temp: number; blow: number; children?: React.ReactNode}> = ({t, temp, blow, children}) => { const con = M('#B9B4A8', 0.95), wall = M('#D9CDB4', 0.95), dark = M('#8C867A', 0.9);
  return <group><hemisphereLight args={['#E6EEF2', '#8A7C62', 1.05]} /><directionalLight position={[5, 11, 7]} color="#FFEBC2" intensity={2.5} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-camera-far={40} shadow-bias={-0.0006} />
    <Box p={[0, -0.1, 0.9]} s={[7.4, 0.2, 6.6]} m={con} cast={false} />{[0, 1, 2].map((i) => <Box key={i} p={[0, 0.002, -1 + i * 1.8]} s={[7.4, 0.005, 0.03]} m={dark} cast={false} />)}
    <Box p={[0, 0.42, -2.3]} s={[7.4, 0.84, 0.18]} m={wall} /><Box p={[0, 0.87, -2.3]} s={[7.5, 0.07, 0.28]} m={dark} />
    {/* the stair hut: the thermometer and, later, the poster hang on its front */}
    <Box p={[-2.0, 1.25, WALL_Z - 0.7]} s={[1.9, 2.5, 1.4]} m={wall} /><Box p={[-2.0, 2.54, WALL_Z - 0.65]} s={[2.15, 0.1, 1.65]} m={dark} /><Thermo position={[-1.42, 1.62, WALL_Z + 0.03]} temp={temp} />
    {/* the washing line */}
    {[-0.75, 2.55].map((x) => <mesh key={x} position={[x, 1.05, -1.55]} material={M('#7E8890', 0.5, 0.5)} castShadow><cylinderGeometry args={[0.025, 0.025, 2.1, 8]} /></mesh>)}<Box p={[0.9, 2.06, -1.55]} s={[3.3, 0.012, 0.012]} m={M('#4A4E52', 0.7)} />
    <group position={[0, 2.05, -1.55]}>{([[-0.3, 0.6, 0.85, '#F2EFE6'], [0.5, 0.72, 0.95, '#7FA8C9'], [1.3, 0.62, 0.8, '#E4B7A0'], [2.08, 0.7, 0.95, '#F2EFE6']] as [number, number, number, string][]).map(([x, w, h, c], i) => <Cloth key={i} x={x} w={w} h={h} c={c} blow={blow} t={t} i={i} />)}</group>
    {/* a tank, a pot */}
    <mesh position={[2.75, 0.75, -0.6]} material={M('#4F86A8', 0.5)} castShadow><cylinderGeometry args={[0.5, 0.5, 1.4, 16]} /></mesh><mesh position={[2.75, 1.5, -0.6]} material={M('#3E6E8C', 0.5)} castShadow><cylinderGeometry args={[0.2, 0.5, 0.14, 16]} /></mesh>
    <group position={[0, -14, 0]}><Skyline t={t} /></group><group position={[0, -6, 0]}><CloudsDrift t={t} /></group>
    <mesh position={[26, 44, -70]} material={MB('#FFF3C8')}><circleGeometry args={[5, 32]} /></mesh>{children}</group>; };
/** the wanted poster: there is nothing to draw */
export const Poster: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation, s = 1}) => { const m = once('poster', () => { const q = face('ep40-poster', 480, 660, (g) => { g.fillStyle = '#F4E7C6'; g.fillRect(0, 0, 480, 660); g.strokeStyle = '#7A4A22'; g.lineWidth = 12; g.strokeRect(14, 14, 452, 632); g.textAlign = 'center'; g.fillStyle = '#B3261C'; g.font = F(800, 92); g.fillText('ประกาศจับ', 240, 118);
    g.fillStyle = '#DCE7EC'; g.fillRect(70, 152, 340, 290); g.strokeStyle = '#4A3520'; g.lineWidth = 6; g.strokeRect(70, 152, 340, 290); g.strokeStyle = '#9DB4C0'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const y = 240 + i * 58; g.beginPath(); g.moveTo(120 + i * 18, y); g.bezierCurveTo(210, y - 34, 250, y + 34, 340, y - 6); g.arc(342, y - 24, 18, HP, -HP * 1.6, true); g.stroke(); }
    g.fillStyle = '#2B1E14'; g.font = F(800, 72); g.fillText('ลมหนาว', 240, 528); g.font = F(600, 38); g.fillText('รูปพรรณ: มองไม่เห็น', 240, 594); }); (q as any).side = THREE.DoubleSide; return q; });
  return <mesh position={position} rotation={rotation} scale={s} material={m} castShadow><planeGeometry args={[0.48, 0.66]} /></mesh>; };

// =====================================================================================================
// THE MOUNTAIN: a slope that climbs away from the lens, the road goes up it in switchbacks
// =====================================================================================================
const GR = 0.5;   // metres up per metre away
export const DOI: V3[] = ([[7, 4], [-6.5, -3], [-7.4, -5], [7.0, -12], [7.9, -14.4], [-6.6, -22], [-7.4, -24.6], [6.4, -33], [3, -38]] as [number, number][]).map(([x, z]) => [x, (4 - z) * GR, z]);
const DL = DOI.slice(1).map((q, i) => Math.hypot(q[0] - DOI[i][0], q[1] - DOI[i][1], q[2] - DOI[i][2]));
export const DOI_LEN = DL.reduce((a, b) => a + b, 0);
/** a place on the road d metres up it: position, yaw (a car's nose is local +x) and pitch */
export const onDoi = (d: number) => { let u = Math.min(DOI_LEN - 0.01, Math.max(0, d)); let i = 0; while (i < DL.length - 1 && u > DL[i]) { u -= DL[i]; i++; } const a = DOI[i], b = DOI[i + 1], k = u / DL[i]; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  return {p: [a[0] + dx * k, a[1] + dy * k, a[2] + dz * k] as V3, yaw: Math.atan2(-dz, dx), pitch: Math.atan2(dy, Math.hypot(dx, dz))}; };
const Pine: React.FC<{p: V3; s: number; i: number}> = ({p, s, i}) => <group position={p} scale={s}><mesh position={[0, 0.5, 0]} material={M('#5B4632', 0.9)} castShadow><cylinderGeometry args={[0.09, 0.13, 1, 6]} /></mesh>{[0, 1, 2].map((k) => <mesh key={k} position={[0, 1.15 + k * 0.68, 0]} rotation={[0, i + k, 0]} material={M(['#3E6B4A', '#35604A', '#4A7650'][(i + k) % 3], 0.9)} castShadow><coneGeometry args={[0.85 - k * 0.22, 1.1, 7]} /></mesh>)}</group>;
const Mist: React.FC<{t: number; at: V3; n: number; w: number; d: number; s?: number}> = ({t, at, n, w, d, s = 1}) => <group position={at}>{Array.from({length: n}, (_, i) => <mesh key={i} position={[(hash(i * 2.7) - 0.5) * w + Math.sin(t * 0.25 + i) * 0.8, (hash(i * 5.1) - 0.5) * 1.2, (hash(i * 8.3) - 0.5) * d]} scale={[s * (3 + 3 * hash(i)), s * (0.8 + hash(i * 3)), s * 2]} material={once('mist', () => new THREE.MeshBasicMaterial({color: '#F3F7F9', transparent: true, opacity: 0.85, toneMapped: false}))}><icosahedronGeometry args={[1, 1]} /></mesh>)}</group>;
export const COLD = {color: '#C6DBE6', fog: ['#C6DBE6', 26, 90] as [string, number, number]};
const Sun: React.FC<{at?: V3; r?: number}> = ({at = [0, 0, 0], r = 18}) => <><hemisphereLight args={['#E2EEF5', '#5E6A58', 1.15]} /><directionalLight position={[at[0] + 9, at[1] + 18, at[2] + 12]} target-position={at} color="#FFF0D8" intensity={2.0} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-far={80} shadow-bias={-0.0008} /></>;
export const Mountain: React.FC<{t: number}> = ({t}) => { const road = M('#5A5F66', 0.95), line = MB('#F4E9B8'); const ang = Math.atan(GR);
  const pines = useMemo(() => { const o: {p: V3; s: number}[] = []; for (let i = 0; i < 260 && o.length < 85; i++) { const x = (hash(i * 1.9) - 0.5) * 40, z = 2 - hash(i * 4.3) * 48; const y = (4 - z) * GR;
    const far = DOI.slice(1).every((q, k) => { const a = DOI[k]; const L2 = (q[0] - a[0]) ** 2 + (q[2] - a[2]) ** 2; const u = cl(((x - a[0]) * (q[0] - a[0]) + (z - a[2]) * (q[2] - a[2])) / L2); return Math.hypot(x - a[0] - u * (q[0] - a[0]), z - a[2] - u * (q[2] - a[2])) > 2.5; }); if (far) o.push({p: [x, y, z], s: 0.9 + hash(i) * 0.7}); } return o; }, []);
  return <group><Sun at={[0, 8, -10]} r={26} /><mesh position={[0, 12 - 0.06, -20]} rotation={[-HP + ang, 0, 0]} material={M('#7C9A63', 0.95)} receiveShadow><planeGeometry args={[90, 70]} /></mesh>
    {DOI.slice(1).map((q, i) => { const a = onDoi(DL.slice(0, i).reduce((x, y) => x + y, 0) + DL[i] / 2); return <group key={i} position={a.p} rotation={[0, a.yaw, a.pitch, 'YXZ'] as any}><Box p={[0, 0.0, 0]} s={[DL[i] + 1.4, 0.14, 2.7]} m={road} cast={false} /><Box p={[0, 0.076, 0]} s={[DL[i], 0.006, 0.09]} m={line} cast={false} /></group>; })}
    {pines.map((q, i) => <Pine key={i} {...q} i={i} />)}
    {/* the peaks it is heading for */}{([[-7, 17, 34, '#6E949C'], [13, 15, 24, '#86A9B0'], [-25, 15, 22, '#93B4BB']] as [number, number, number, string][]).map(([x, r, h, c], i) => <mesh key={i} position={[x, 22 + h / 2, -58 - i * 4]} rotation={[0, i + 0.4, 0]} material={once('peak' + i, () => new THREE.MeshLambertMaterial({color: c, flatShading: true, fog: false}))}><coneGeometry args={[r, h, 7]} /></mesh>)}
    <Mist t={t} at={[0, 25, -44]} n={12} w={46} d={6} s={1.4} /></group>; };

// =====================================================================================================
// THE SUMMIT: the checkpoint. The road comes up along z from −z; officers face it (−z … the lens is on the +z side or beside them)
// =====================================================================================================
const sign = (key: string, w: number, h: number, bg: string, fg: string, rows: [string, number][]) => once(key, () => face(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = fg; g.textAlign = 'center'; const H = rows.reduce((a, r) => a + r[1] * 1.25, 0); let y = (h - H) / 2; rows.forEach(([s, f]) => { y += f * 1.25; g.font = F(800, f); g.fillText(s, w / 2, y - f * 0.3); }); }));
export const Summit: React.FC<{t: number; gone?: number}> = ({t, gone = 0}) => <group><Sun r={14} />
  <mesh rotation={[-HP, 0, 0]} material={M('#86A268', 0.95)} receiveShadow><circleGeometry args={[17, 40]} /></mesh><mesh rotation={[-HP, 0, 0]} position={[0, 0.012, 0]} material={M('#62676D', 0.95)} receiveShadow><planeGeometry args={[4.4, 32]} /></mesh>
  {Array.from({length: 9}, (_, i) => <Box key={i} p={[0, 0.018, -14 + i * 3.4]} s={[0.11, 0.006, 1.6]} m={MB('#F4E9B8')} cast={false} />)}
  <Mist t={t} at={[0, -2.2, -27]} n={26} w={80} d={18} s={2} /><group position={[0, -9, 0]}><Hills color="#6F93A0" r={120} h={20} /></group>
  {[[-5.2, -4], [-6.8, 1.5], [5.6, -5.5], [7.2, 0], [-8, -8], [8.8, -9], [-4.6, -11], [4.9, -12]].map(([x, z], i) => <Pine key={i} p={[x, 0, z]} s={1.1 + 0.35 * hash(i)} i={i} />)}
  {/* the board of the checkpoint */}
  {gone < 1 && <group position={[-2.75 - gone * 4, gone * 6, -0.9]} rotation={[gone * 3, 0.35, gone * 5]}>{[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.8, -0.03]} material={M('#7E8890', 0.5, 0.5)} castShadow><cylinderGeometry args={[0.03, 0.03, 1.6, 8]} /></mesh>)}<mesh position={[0, 1.75, 0]} material={sign('ep40-check', 512, 340, '#1F3F77', '#FFFFFF', [['จุดตรวจ', 120], ['เป่าก่อนผ่าน', 70]])} castShadow><planeGeometry args={[1.35, 0.9]} /></mesh></group>}
</group>;
export const Cone: React.FC<{position: V3; rotation?: V3}> = ({position, rotation}) => <group position={position} rotation={rotation}><Box p={[0, 0.02, 0]} s={[0.34, 0.04, 0.34]} m={M('#D8551F', 0.8)} /><mesh position={[0, 0.3, 0]} material={M('#EE6A2A', 0.8)} castShadow><cylinderGeometry args={[0.03, 0.13, 0.54, 12]} /></mesh><mesh position={[0, 0.34, 0]} material={M('#F7F4EC', 0.7)}><cylinderGeometry args={[0.073, 0.1, 0.13, 12]} /></mesh></group>;
/** the traffic policeman's round STOP paddle */
export const Paddle: React.FC<{position: V3; rotation?: V3}> = ({position, rotation}) => <group position={position} rotation={rotation}><mesh position={[0, 0.0, 0]} material={M('#F0EDE4', 0.7)} castShadow><cylinderGeometry args={[0.014, 0.014, 0.34, 8]} /></mesh><mesh position={[0, 0.34, 0]} rotation={[HP, HP, 0]} material={M('#C9281E', 0.6)} castShadow><cylinderGeometry args={[0.19, 0.19, 0.02, 28]} /></mesh>
  {[1, -1].map((s) => <mesh key={s} position={[0, 0.34, s * 0.012]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={once('ep40-stop', () => face('ep40-stop', 256, 256, (g) => { g.fillStyle = '#C9281E'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = F(800, 106); g.fillText('หยุด', 128, 166); }))}><circleGeometry args={[0.165, 28]} /></mesh>)}</group>;
/** the breath tester: the mouthpiece points along −z, the screen is on +z … tilt it with rotation */
export const Tester: React.FC<{position: V3; rotation?: V3; v: number; s?: number}> = ({position, rotation, v, s = 1}) => { const n = Math.min(999, Math.round(v)); const over = n >= 50;
  const scr = face('ep40-br-' + n, 256, 200, (g) => { g.fillStyle = over ? '#3A0D0A' : '#0E2A1C'; g.fillRect(0, 0, 256, 200); g.fillStyle = over ? '#FF5A45' : '#6CF0A0'; g.textAlign = 'center'; g.font = F(800, 120); g.fillText(String(n), 128, 124); g.font = F(700, 38); g.fillText(over ? 'เกินกำหนด' : 'เป่า', 128, 178); }, true);
  return <group position={position} rotation={rotation} scale={s}><Box p={[0, 0, 0]} s={[0.13, 0.24, 0.055]} m={M('#F2C230', 0.6)} /><Box p={[0, 0, -0.004]} s={[0.145, 0.2, 0.05]} m={M('#2A2D33', 0.6)} /><mesh position={[0, 0.045, 0.029]} material={scr}><planeGeometry args={[0.112, 0.088]} /></mesh>
    <mesh position={[0, -0.06, 0.03]} material={M(over ? '#E0352B' : '#48B06A', 0.5)}><cylinderGeometry args={[0.02, 0.02, 0.012, 14]} /></mesh><mesh position={[0, 0.135, -0.03]} rotation={[HP * 0.9, 0, 0]} material={M('#F7F7F2', 0.4)} castShadow><cylinderGeometry args={[0.016, 0.02, 0.15, 12]} /></mesh></group>; };

// =====================================================================================================
// THE ARREST: the evidence bag. Its foot is at `position`, the neck on top; fill 0 = empty cloth, 1 = tight as a balloon
// =====================================================================================================
export const BAG_H = 1.25;
export const WindBag: React.FC<{position: V3; rotation?: V3; fill: number; t: number; cuff?: number; s?: number; open?: number; air?: boolean}> = ({position, rotation, fill, t, cuff = 0, s = 1, open = 0, air = true}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 22, 16, true), []); const p = geo.attributes.position as THREE.BufferAttribute; const f = sm(fill);
  for (let j = 0; j <= 16; j++) { const v = 1 - j / 16; const belly = Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + v * 0.98)), 0.55); const neck = 0.075 + 0.25 * open * sm((v - 0.8) / 0.2);
    for (let i = 0; i <= 22; i++) { const a = (i / 22) * Math.PI * 2; const wr = 1 + (1 - f * 0.75) * 0.12 * Math.sin(a * 7 + v * 9) + 0.02 * Math.sin(t * 24 + a * 3 + v * 8) * f; const r = Math.max(v > 0.9 ? neck : 0.02, 0.5 * belly * (0.34 + 0.66 * f)) * wr; const flat = 1 - 0.6 * (1 - f);
      p.setXYZ(j * 23 + i, Math.cos(a) * r, v * BAG_H * (0.72 + 0.28 * f), Math.sin(a) * r * flat); } } p.needsUpdate = true; geo.computeVertexNormals();
  const top = BAG_H * (0.72 + 0.28 * f);
  return <group position={position} rotation={rotation} scale={s}><mesh geometry={geo} material={once('bag', () => new THREE.MeshStandardMaterial({color: '#BFE0EE', roughness: 0.18, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false}))} castShadow frustumCulled={false} />
    {air && f > 0.2 && <Swirl position={[0, 0.12, 0]} t={t} h={0.85} r={0.3} k={f} speed={11} leaves={9} leaf={0.8} w={0.03} />}
    <mesh position={[0, top * 0.5, 0.505 * (0.34 + 0.66 * f) * (1 - 0.6 * (1 - f)) + 0.012]} material={sign('ep40-ev', 360, 240, '#FFF6DC', '#B3261C', [['ของกลาง', 68], ['ลมหนาว', 60]])}><planeGeometry args={[0.34, 0.225]} /></mesh>
    {cuff > 0 && <Handcuffs k={cuff} position={[0.1, top * 0.955, 0.1]} rotation={[-1.15, 0, 0.1]} size={4.2} />}</group>; };

// =====================================================================================================
// THE FORECAST: the studio wall (faces +z), the presenter stands at x 0.55
// =====================================================================================================
export const Forecast: React.FC<{t: number; k: number}> = ({t, k}) => { const m = once('ep40-fc', () => face('ep40-fc', 900, 1200, (g) => { const q = g.createLinearGradient(0, 0, 0, 1200); q.addColorStop(0, '#E86A2C'); q.addColorStop(1, '#F6B23E'); g.fillStyle = q; g.fillRect(0, 0, 900, 1200); g.fillStyle = '#7A1F14'; g.fillRect(0, 0, 900, 190); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = F(800, 112); g.fillText('อากาศพรุ่งนี้', 450, 134); }, true));
  const big = once('ep40-36', () => { const q = face('ep40-36', 760, 420, (g) => { g.clearRect(0, 0, 760, 420); g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = F(800, 380); g.fillText('36°', 395, 345); }, true); (q as any).transparent = true; return q; });
  return <group><hemisphereLight args={['#FFF4E2', '#6A5A4A', 1.3]} /><directionalLight position={[2, 4, 5]} intensity={1.5} color="#FFF4E0" castShadow /><mesh rotation={[-HP, 0, 0]} material={M('#3A4A66', 0.5)} receiveShadow><planeGeometry args={[12, 10]} /></mesh><Box p={[0, 2.5, -1.35]} s={[12, 5.4, 0.1]} m={M('#24344F', 0.8)} />
    <Box p={[-0.1, 1.75, -1.22]} s={[2.35, 3.1, 0.08]} m={M('#E8ECF0', 0.4)} /><mesh position={[-0.1, 1.75, -1.17]} material={m}><planeGeometry args={[2.22, 2.96]} /></mesh>
    <group position={[-0.5, 2.42, -1.15]} rotation={[0, 0, t * 0.5]}>{Array.from({length: 12}, (_, i) => <mesh key={i} rotation={[0, 0, (i * Math.PI) / 6]} material={MB('#FFE27A')}><planeGeometry args={[0.05, 0.86]} /></mesh>)}<mesh position={[0, 0, 0.006]} material={MB('#FFF0B0')}><circleGeometry args={[0.26, 28]} /></mesh></group>
    {k > 0 && <mesh position={[-0.2, 1.52, -1.13]} scale={k} material={big}><planeGeometry args={[1.5, 0.83]} /></mesh>}</group>; };
