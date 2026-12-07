import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {HANDLE} from './data';

/** EP38 คดีโคมไฟทะเล — the new things only: the projector lamp (modelled from the shop photos 7/9 and 8/9: plain white ABS, no print), the light it
 *  throws (the pattern is cut out of shop photo 4/9, not drawn), the casting net, life vests, the bedroom's south wall with a boat-sized hole,
 *  the evidence room and the dark cell. The lamp has no face; it only does what it does: it turns, and it puts sea animals on a wall. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photo texture from public/absurd-cases/ep38/ (the projected patch of the shop photo, wall colour subtracted, so black = no light)
const PHOTOS = ['sea'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-cases/ep38/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('ep38 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};

// =====================================================================================================
// THE LAMP. Origin = under its feet, +y up. LH tall, the body LB wide, the foot ring a little wider (proportions measured on photo 8/9: 370 : 281 : 312).
// The body turns in its foot ring about PIV by `tilt` (photo 7/9 "side irradiation"), towards `yaw` (0 = +z). `on`: 0…1.
// =====================================================================================================
export const LH = 0.15; const U = LH / 370; export const PIV: V3 = [0, 190 * U, 0]; const LENS_Y = 366 * U;
const bodyGeo = new THREE.LatheGeometry([[0, 62], [70, 64], [108, 78], [130, 102], [139, 135], [140, 186], [138.5, 187.5], [138.5, 189.5], [140, 191], [140, 290], [136, 312], [122, 338], [104, 357], [94, 364], [90, 363]].map(([r, y]) => new THREE.Vector2(r * U, (y - 190) * U)), 48);
const honey = () => tex('ep38-honey', 256, 256, (g) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,140,110,0.55)'; g.lineWidth = 3; const r = 19;
  for (let j = -1; j < 10; j++) for (let i = -1; i < 9; i++) { const x = i * r * 1.732 + (j % 2 ? r * 0.866 : 0), y = j * r * 1.5; g.beginPath(); for (let k = 0; k < 7; k++) { const a = (k * 60 + 30) * Math.PI / 180; g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } g.stroke(); } });
/** where the light leaves the lens and which way it goes */
export const aim = (p: V3, yaw: number, tilt: number, s = 1): {o: V3; d: V3} => { const d: V3 = [Math.sin(tilt) * Math.sin(yaw), Math.cos(tilt), Math.sin(tilt) * Math.cos(yaw)]; const l = (LENS_Y - PIV[1]) * s;
  return {o: [p[0] + d[0] * l, p[1] + PIV[1] * s + d[1] * l, p[2] + d[2] * l], d}; };
export const Lamp: React.FC<{position: V3; yaw?: number; tilt?: number; on: number; s?: number; rotation?: V3; children?: React.ReactNode}> = ({position, yaw = 0, tilt = 0, on, s = 1, rotation, children}) => {
  const white = M('#F1F0EC', 0.5, 0, {}, 'lamp38'), pad = M('#1E1F22', 0.8), leg = M('#EDECE8', 0.5, 0, {side: THREE.DoubleSide}, 'leg38');
  const lens = useMemo(() => new THREE.MeshBasicMaterial({map: honey(), toneMapped: false}), []); lens.color.set('#A9ABA8').lerp(new THREE.Color('#FFF6DA'), on);
  return <group position={position} rotation={rotation} scale={s}>
    <group rotation={[0, yaw, 0]}>
      {/* the foot ring: a full collar and three flared legs */}
      <mesh position={[0, 104 * U, 0]} material={leg} castShadow receiveShadow><cylinderGeometry args={[127 * U, 133 * U, 30 * U, 40, 1, true]} /></mesh>
      <mesh position={[0, 119 * U, 0]} rotation={[-HP, 0, 0]} material={leg}><ringGeometry args={[112 * U, 127 * U, 40]} /></mesh>
      {[0, 1, 2].map((i) => <group key={i} rotation={[0, i * Math.PI * 2 / 3 + 0.52, 0]}>
        <mesh position={[0, 49 * U, 0]} material={leg} castShadow receiveShadow><cylinderGeometry args={[132 * U, 154 * U, 82 * U, 16, 1, true, -0.62, 1.24]} /></mesh>
        <mesh position={[0, 5 * U, 0]} material={leg} castShadow><cylinderGeometry args={[155 * U, 158 * U, 10 * U, 16, 1, true, -0.66, 1.32]} /></mesh>
        <mesh position={[0, 108 * U, 117 * U]} material={pad}><boxGeometry args={[80 * U, 16 * U, 6 * U]} /></mesh></group>)}
      <group position={PIV} rotation={[tilt, 0, 0]}>
        <mesh geometry={bodyGeo} material={white} castShadow receiveShadow />
        <mesh position={[0, LENS_Y - PIV[1] - 2 * U, 0]} rotation={[-HP, 0, 0]} material={lens}><circleGeometry args={[92 * U, 32]} /></mesh>
        <group position={[0, -PIV[1], 0]}>{children}</group>{/* turns with the body: the cuff stays round its waist */}
      </group>
    </group>
  </group>; };
/** a white cable from a to b that sags to the surface y, with a USB-A plug at b pointing along `dir` */
export const Cable: React.FC<{a: V3; b: V3; dir: V3; floor: number; plug?: boolean; bow?: number}> = ({a, b, dir, floor, plug = true, bow = 0.02}) => { const n = new THREE.Vector3(...dir).normalize(); const back: V3 = [b[0] - n.x * 0.05, b[1] - n.y * 0.05, b[2] - n.z * 0.05];
  const line = new THREE.CatmullRomCurve3([a, [a[0] * 0.75 + back[0] * 0.25, Math.max(floor + 0.004, Math.min(a[1], back[1]) - 0.05), a[2] * 0.75 + back[2] * 0.25 + 0.03], [a[0] * 0.3 + back[0] * 0.7, Math.max(floor + 0.004, Math.min(a[1], back[1]) - 0.06), a[2] * 0.3 + back[2] * 0.7 + bow], back].map((p) => new THREE.Vector3(...(p as V3)))).getPoints(40);
  for (const p of line) p.y = Math.max(p.y, floor + 0.004);   // the spline dips between its points: keep it on the table
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 60, 0.0032, 6);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  return <><mesh geometry={geo} material={M('#ECEBE6', 0.6)} castShadow />
    {plug && <group position={b} quaternion={q}><mesh position={[0, 0, -0.03]} material={M('#F4F3EF', 0.5)} castShadow><boxGeometry args={[0.024, 0.014, 0.04]} /></mesh><mesh position={[0, 0, 0]} material={M('#B9BEC4', 0.3, 0.8)}><boxGeometry args={[0.018, 0.008, 0.024]} /></mesh></group>}</>; };

// =====================================================================================================
// ITS LIGHT. <Throw> draws additive sheets just in front of a room's walls and ceiling; the shader projects the photo pattern on them from the lens,
// so it stretches over a corner the way photo 4/9 shows. `spin` turns the pattern (the lamp rotates), `k` = how strong (room light washes it out).
// =====================================================================================================
const TAN = 0.85;   // half-width of the patch per metre of throw
const VS = `varying vec3 w; void main() { vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
const FS = `uniform sampler2D map; uniform vec3 o, d, ux, uy; uniform float spin, k, tn; varying vec3 w;
void main() { vec3 v = w - o; float z = dot(v, d); if (z < 0.02) discard; vec2 q = vec2(dot(v, ux), dot(v, uy)) / (z * tn); if (dot(q, q) > 1.0) discard;
  float c = cos(spin), s = sin(spin); q = mat2(c, s, -s, c) * q; vec3 m = texture2D(map, q * 0.5 + 0.5).rgb; gl_FragColor = vec4(m * k, 1.0);
  #include <colorspace_fragment>
}`;
export type Sheet = {p: V3; r: V3; s: [number, number]};
const Lit: React.FC<{sheet: Sheet; o: V3; d: V3; spin: number; k: number}> = ({sheet, o, d, spin, k}) => {
  const m = useMemo(() => new THREE.ShaderMaterial({vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: {map: {value: cache.get('sea')!}, o: {value: new THREE.Vector3()}, d: {value: new THREE.Vector3()}, ux: {value: new THREE.Vector3()}, uy: {value: new THREE.Vector3()}, spin: {value: 0}, k: {value: 1}, tn: {value: TAN}}}), []);
  const D = new THREE.Vector3(...d).normalize(), X = new THREE.Vector3(1, 0, 0).addScaledVector(D, -D.x).normalize(), u = m.uniforms;
  u.o.value.set(...o); u.d.value.copy(D); u.ux.value.copy(X); u.uy.value.crossVectors(D, X); u.spin.value = spin; u.k.value = k;
  return <mesh position={sheet.p} rotation={sheet.r} material={m} userData={{noAO: true}} renderOrder={3}><planeGeometry args={sheet.s} /></mesh>; };
/** the sheets of a box room w × d × h centred on the origin, `e` in front of each surface */
export const sheets = (w: number, d: number, h: number, sides: string, e = 0.012): Sheet[] => [...(sides.includes('c') ? [{p: [0, h - e, 0] as V3, r: [HP, 0, 0] as V3, s: [w, d] as [number, number]}] : []),
  ...(sides.includes('n') ? [{p: [0, h / 2, -d / 2 + e] as V3, r: [0, 0, 0] as V3, s: [w, h] as [number, number]}] : []), ...(sides.includes('s') ? [{p: [0, h / 2, d / 2 - e] as V3, r: [0, Math.PI, 0] as V3, s: [w, h] as [number, number]}] : []),
  ...(sides.includes('w') ? [{p: [-w / 2 + e, h / 2, 0] as V3, r: [0, HP, 0] as V3, s: [d, h] as [number, number]}] : []), ...(sides.includes('e') ? [{p: [w / 2 - e, h / 2, 0] as V3, r: [0, -HP, 0] as V3, s: [d, h] as [number, number]}] : [])];
const coneTex = () => tex('ep38-cone', 8, 128, (g) => { const r = g.createLinearGradient(0, 128, 0, 0); r.addColorStop(0, '#FFFFFF'); r.addColorStop(0.35, '#5A5A5A'); r.addColorStop(1, '#000000'); g.fillStyle = r; g.fillRect(0, 0, 8, 128); });
/** the whole effect: pattern on the sheets, a faint cone in the air, blue light on whoever is near */
export const Throw: React.FC<{o: V3; d: V3; t: number; k: number; on: Sheet[]; len?: number; beam?: number; glow?: V3; gi?: number}> = ({o, d, t, k, on, len = 2, beam = 0.06, glow, gi = 1.2}) => { const spin = t * 0.42;
  const cone = useMemo(() => new THREE.MeshBasicMaterial({map: coneTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false}), []); cone.color.set('#7FB4E8').multiplyScalar(beam * k);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()); const R = len * TAN * 0.6;
  if (k <= 0.01) return null;
  return <>{on.map((s, i) => <Lit key={i} sheet={s} o={o} d={d} spin={spin} k={k} />)}
    {beam > 0 && <mesh position={[o[0] + d[0] * len / 2, o[1] + d[1] * len / 2, o[2] + d[2] * len / 2]} quaternion={q} material={cone} userData={{noAO: true}} renderOrder={4}><cylinderGeometry args={[R, 0.03, len, 32, 1, true]} /></mesh>}
    {glow && <pointLight position={glow} color={new THREE.Color('#5FA8FF').lerp(new THREE.Color('#9FE0C8'), 0.5 + 0.5 * Math.sin(t * 1.9))} intensity={gi * k} distance={5} decay={1.2} />}</>; };

// =====================================================================================================
// THE CASTING NET. `fly` 0…1 opens it into a disc in the air, `fall` 0…1 drapes it over heads and shoulders. Origin = its middle (top).
// =====================================================================================================
const netTex = () => tex('ep38-net', 512, 512, (g) => { g.clearRect(0, 0, 512, 512); g.strokeStyle = '#E9E2C4'; g.lineWidth = 9; for (let i = -8; i <= 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 512, 512); g.moveTo(i * 64, 0); g.lineTo(i * 64 - 512, 512); g.stroke(); } }, [7, 3]);
export const Net: React.FC<{position: V3; fly: number; fall: number; t: number; R?: number; drop?: number; sx?: number}> = ({position, fly, fall, t, R = 0.95, drop = 1.2, sx = 1}) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({map: netTex(), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9}), []);
  const NR = 12, NA = 40; const at = (u: number, a: number): V3 => { const wob = 0.03 * Math.sin(a * 5 + t * 9) * u; const r0 = R * (0.12 + 0.88 * fly) * u, y0 = -0.32 * R * u * u * (1.3 - fly) + wob;
    const r1 = R * 0.62 * (1 - Math.exp(-3.4 * u)) * (1 + 0.1 * u * Math.sin(a * 7)), y1 = -drop * Math.pow(Math.max(0, u - 0.16) / 0.84, 1.15); const r = r0 + (r1 - r0) * fall; return [Math.cos(a) * r * (1 + (sx - 1) * fall), y0 + (y1 - y0) * fall, Math.sin(a) * r]; };
  const geo = new THREE.BufferGeometry(); const P: number[] = [], UV: number[] = [], ix: number[] = [];
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { P.push(...at(i / NR, j / NA * Math.PI * 2)); UV.push(j / NA, i / NR); }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(ix); geo.computeVertexNormals();
  return <group position={position}><mesh geometry={geo} material={mat} castShadow frustumCulled={false} />
    {Array.from({length: 20}, (_, i) => <mesh key={i} position={at(1, i / 20 * Math.PI * 2)} material={M('#5B6068', 0.5, 0.5)}><sphereGeometry args={[0.018, 8, 6]} /></mesh>)}</group>; };

/** an orange life vest on a standing officer: chest = the chest bone in world, yaw / rx = his turn and lean, s = his scale */
export const Vest: React.FC<{chest: V3; yaw: number; rx?: number; s?: number}> = ({chest, yaw, rx = 0, s = 1}) => { const o = M('#F2701D', 0.85), g = M('#E9EDEE', 0.4), b = M('#22262A', 0.7);
  return <group position={chest} rotation={new THREE.Euler(rx, yaw, 0, 'YXZ')} scale={s}>
    {[-1, 1].map((x) => <React.Fragment key={x}><mesh position={[x * 0.105, -0.06, 0.135]} material={o} castShadow><boxGeometry args={[0.17, 0.36, 0.09]} /></mesh>
      <mesh position={[x * 0.105, 0.03, 0.182]} material={g}><boxGeometry args={[0.172, 0.04, 0.004]} /></mesh><mesh position={[x * 0.12, 0.14, 0.02]} material={o} castShadow><boxGeometry args={[0.11, 0.07, 0.3]} /></mesh></React.Fragment>)}
    <mesh position={[0, -0.06, -0.14]} material={o} castShadow><boxGeometry args={[0.4, 0.38, 0.08]} /></mesh>
    <mesh position={[0, -0.12, 0.182]} material={b}><boxGeometry args={[0.39, 0.03, 0.006]} /></mesh></group>; };

// =====================================================================================================
// THE BEDROOM'S SOUTH WALL (EP1 Bedroom drawn with hideS). `hole` false = whole; true = a ragged boat-sized hole onto the night.
// =====================================================================================================
const wallGeo = (hole: boolean) => { const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(2.1, 2.7); s.lineTo(-2.1, 2.7); s.closePath();
  if (hole) { const h = new THREE.Path(); ([[-0.82, 0.001], [-0.92, 0.5], [-0.74, 0.82], [-0.86, 1.2], [-0.58, 1.42], [-0.42, 1.78], [-0.1, 1.62], [0.16, 1.86], [0.44, 1.6], [0.72, 1.5], [0.7, 1.12], [0.94, 0.86], [0.78, 0.42], [0.88, 0.001]] as [number, number][]).forEach(([x, y], i) => i ? h.lineTo(x, y * 1.3) : h.moveTo(x, y * 1.3)); h.closePath(); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, {depth: 0.12, bevelEnabled: false}); };
const WG = [wallGeo(false), wallGeo(true)];
export const SouthWall: React.FC<{hole: boolean}> = ({hole}) => <><mesh geometry={WG[hole ? 1 : 0]} position={[0, 0, 2.2]} material={[M('#B9D1C6', 0.9, 0, {side: THREE.DoubleSide}, 'sw38'), M('#A79C8C', 0.95, 0, {side: THREE.DoubleSide}, 'se38')]} receiveShadow castShadow />
  {hole && <><mesh position={[0, 1.6, 9]} rotation={[0, Math.PI, 0]} material={MB('#1B2C52')}><planeGeometry args={[16, 8]} /></mesh><mesh position={[-0.55, 1.75, 8.9]} rotation={[0, Math.PI, 0]} material={MB('#F6F0D6')}><circleGeometry args={[0.22, 24]} /></mesh>
    <mesh position={[0, -0.02, 5.6]} rotation={[-HP, 0, 0]} material={M('#3F5A48', 1)}><planeGeometry args={[14, 7]} /></mesh></>}</>;
/** plaster and brick thrown into the room from the hole at t0: each lump flies in, lands and stays */
const hs = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const Bricks: React.FC<{t: number; t0: number}> = ({t, t0}) => { const u = t - t0; if (u < 0) return null;
  return <>{Array.from({length: 34}, (_, i) => { const x0 = (hs(i) - 0.5) * 1.5, y0 = 0.3 + hs(i * 3) * 1.3, vx = (x0 > 0 ? 1 : -1) * (0.8 + hs(i * 5) * 2.2), vz = -1.2 - hs(i * 7) * 3, vy = 0.8 + hs(i * 9) * 1.6; const tl = (vy + Math.sqrt(vy * vy + 19.6 * y0)) / 9.8, v = Math.min(u, tl); const s = 0.05 + hs(i * 11) * 0.1;
    const x = Math.max(-1.95, Math.min(1.95, x0 + vx * v)), z = Math.max(0.05, 2.1 + vz * v); const y = Math.max(s * 0.35, y0 + vy * v - 4.9 * v * v);
    return <mesh key={i} position={[x, y, z]} rotation={[hs(i) * 6 + v * 9, hs(i * 2) * 6, v * 7]} material={M(i % 3 ? '#B4573A' : '#C9D8CF', 0.95)} castShadow><boxGeometry args={[s * 1.5, s * 0.7, s * 0.8]} /></mesh>; })}</>; };
/** the little table beside the bed the lamp stands on; top = SIDE[1] */
export const SIDE: V3 = [1.06, 0.66, -0.72];
export const SideTable: React.FC = () => <group position={[SIDE[0], 0, SIDE[2]]}><mesh position={[0, SIDE[1] - 0.015, 0]} material={M('#8C5B37', 0.6)} castShadow receiveShadow><cylinderGeometry args={[0.17, 0.17, 0.03, 28]} /></mesh>
  <mesh position={[0, SIDE[1] / 2, 0]} material={M('#6A4326', 0.6)} castShadow><cylinderGeometry args={[0.025, 0.025, SIDE[1], 10]} /></mesh><mesh position={[0, 0.012, 0]} material={M('#6A4326', 0.6)}><cylinderGeometry args={[0.13, 0.15, 0.024, 20]} /></mesh></group>;

// =====================================================================================================
// A PLAIN BOX ROOM centred on the origin (walls named by `sides`), used for the evidence room and the dark cell; every light is the caller's.
// =====================================================================================================
export const BoxRoom: React.FC<{w: number; d: number; h: number; sides: string; wall: string; floor: string; ceil: string}> = ({w, d, h, sides, wall, floor, ceil}) => { const W = PM(wall, 'r38' + wall);
  const A: [string, V3, V3, [number, number], THREE.Material][] = [['f', [0, 0, 0], [-HP, 0, 0], [w, d], PM(floor, 'f38')], ['c', [0, h, 0], [HP, 0, 0], [w, d], PM(ceil, 'c38')], ['n', [0, h / 2, -d / 2], [0, 0, 0], [w, h], W], ['s', [0, h / 2, d / 2], [0, Math.PI, 0], [w, h], W], ['w', [-w / 2, h / 2, 0], [0, HP, 0], [d, h], W], ['e', [w / 2, h / 2, 0], [0, -HP, 0], [d, h], W]];
  return <>{A.filter((a) => sides.includes(a[0])).map(([k, p, r, s, m]) => <mesh key={k} position={p} rotation={r} material={m} receiveShadow><planeGeometry args={s} /></mesh>)}</>; };

/** THE EVIDENCE ROOM: 3.4 × 2.8 × 2.7, a steel table at the origin (top ET, x ±0.7, z ±0.3), a USB wall adapter on a block at ADP, the evidence card. `lit` 0…1 = room light. */
export const ET = 0.82, ADP: V3 = [0.16, ET + 0.035, 0.05];
export const EVR = {w: 3.4, d: 2.8, h: 2.7};
export const Evidence: React.FC<{lit: number; card?: boolean}> = ({lit, card = true}) => { const st = M('#59626B', 0.5, 0.3);
  const face = tex('ep38-card', 640, 400, (g) => { g.fillStyle = '#F4EFE2'; g.fillRect(0, 0, 640, 400); g.fillStyle = '#B0302E'; g.fillRect(0, 0, 640, 112); g.fillStyle = '#FFF6E4'; g.font = F(800, 80); g.textAlign = 'center'; g.fillText('ของกลาง', 320, 84);
    g.fillStyle = '#22242A'; g.font = F(800, 84); g.fillText('หมุน 360°', 320, 214); g.font = F(700, 66); g.fillText('USB · 5V · 3W', 320, 308); g.font = F(500, 30); g.fillStyle = '#7A766C'; g.fillText(HANDLE, 320, 372); });
  return <><BoxRoom {...EVR} sides="fcnwe" wall="#6F8894" floor="#4C5258" ceil="#7E8A92" />
    <mesh position={[0, ET - 0.02, 0]} material={st} castShadow receiveShadow><boxGeometry args={[1.4, 0.04, 0.6]} /></mesh>{[[-0.65, -0.25], [0.65, -0.25], [-0.65, 0.25], [0.65, 0.25]].map(([x, z]) => <mesh key={x + ':' + z} position={[x, ET / 2, z]} material={st}><boxGeometry args={[0.04, ET, 0.04]} /></mesh>)}
    <mesh position={ADP} material={M('#F2F1ED', 0.5)} castShadow><boxGeometry args={[0.06, 0.07, 0.06]} /></mesh><mesh position={[ADP[0] + 0.031, ADP[1], ADP[2]]} rotation={[0, HP, 0]} material={M('#2A2C30', 0.6)}><planeGeometry args={[0.022, 0.011]} /></mesh>
    {card && <group position={[-0.37, ET + 0.075, 0.15]} rotation={[-0.2, 0.12, 0]}><mesh castShadow material={M('#DAD4C4', 0.8)}><boxGeometry args={[0.25, 0.156, 0.006]} /></mesh><mesh position={[0, 0, 0.004]}><planeGeometry args={[0.24, 0.15]} /><meshBasicMaterial map={face} color={new THREE.Color().setScalar(0.45 + 0.5 * lit)} toneMapped={false} /></mesh></group>}
    <hemisphereLight args={['#DCE8F2', '#3A4048', 0.22 + 0.75 * lit]} /><pointLight position={[0, 2.4, 0.7]} color="#EAF2FF" intensity={0.15 + 2.6 * lit} distance={6} decay={1.3} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} /></>; };

/** THE DARK CELL: 3 × 3 × 2.7, no window, a steel door in the south wall (x ±0.5, 2.05 high, hinged at x −0.5, opens outwards by `door` 0…1). `lit` = the light the open door lets in. */
export const CEL = {w: 3, d: 3, h: 2.7};
const doorWall = (() => { const s = new THREE.Shape(); s.moveTo(-1.5, 0); s.lineTo(-0.5, 0); s.lineTo(-0.5, 2.05); s.lineTo(0.5, 2.05); s.lineTo(0.5, 0); s.lineTo(1.5, 0); s.lineTo(1.5, 2.7); s.lineTo(-1.5, 2.7); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth: 0.1, bevelEnabled: false}); })();
export const SteelDoor: React.FC<{door: number; x?: number}> = ({door, x = 0}) => { const st = M('#56616B', 0.5, 0.35), dk = M('#2B3036', 0.5, 0.5);
  const plate = tex('ep38-dark', 640, 300, (g) => { g.fillStyle = '#15181D'; g.fillRect(0, 0, 640, 300); g.strokeStyle = '#F2EDDD'; g.lineWidth = 10; g.strokeRect(12, 12, 616, 276); g.fillStyle = '#F2EDDD'; g.textAlign = 'center'; g.font = F(800, 120); g.fillText('ห้องมืด', 320, 148); g.font = F(700, 66); g.fillText('ขังเดี่ยว · ห้อง 31', 320, 244); });
  return <group position={[x - 0.5, 0, 1.6]} rotation={[0, -door * 1.75, 0]}>
    <mesh position={[0.5, 1.02, 0]} material={st} castShadow receiveShadow><boxGeometry args={[0.99, 2.04, 0.06]} /></mesh>
    {[0.25, 1.95].map((y) => <mesh key={y} position={[0.5, y, 0.034]} material={dk}><boxGeometry args={[0.95, 0.05, 0.02]} /></mesh>)}
    <mesh position={[0.5, 1.52, 0.035]}><planeGeometry args={[0.72, 0.3375]} /><meshBasicMaterial map={plate} toneMapped={false} /></mesh>
    <mesh position={[0.88, 1.05, 0.06]} material={M('#C9CDD2', 0.3, 0.8)}><boxGeometry args={[0.05, 0.2, 0.05]} /></mesh></group>; };
export const DarkCell: React.FC<{door: number; lit: number; front?: boolean}> = ({door, lit, front = true}) => <><BoxRoom {...CEL} sides="fcnwe" wall="#8E958F" floor="#6C706B" ceil="#8A908B" />
  {front && <><mesh geometry={doorWall} position={[0, 0, 1.5]} material={M('#8E958F', 0.9, 0, {side: THREE.DoubleSide}, 'dw38')} receiveShadow castShadow /><SteelDoor door={door} /></>}
  <hemisphereLight args={['#B9C8E6', '#2A2E36', 0.2 + 0.7 * lit]} /><pointLight position={[0, 1.9, 2.4]} color="#FFF0D2" intensity={5 * lit} distance={7} decay={1.2} /></>;
/** the upturned crate the lamp stands on in the cell */
export const CRT: V3 = [0, 0.42, -0.75];
export const Crate38: React.FC = () => <group position={[CRT[0], 0, CRT[2]]}>{[0.06, 0.2, 0.34].map((y) => <mesh key={y} position={[0, y, 0]} material={M('#A87A4C', 0.85)} castShadow receiveShadow><boxGeometry args={[0.42, 0.1, 0.36]} /></mesh>)}
  <mesh position={[0, CRT[1] - 0.012, 0]} material={M('#B98A58', 0.85)} receiveShadow castShadow><boxGeometry args={[0.44, 0.024, 0.38]} /></mesh><mesh position={[0, 0.2, 0]} material={M('#5E4227', 0.9)}><boxGeometry args={[0.39, 0.38, 0.33]} /></mesh></group>;
/** steel cuffs on the lamp: one ring round its waist, the other lying open beside it (child of <Lamp>, lamp-local). k = 0…1 as it shuts */
export const LampCuff: React.FC<{k: number}> = ({k}) => { if (k <= 0.001) return null; const m = M('#C7CDD3', 0.25, 0.7), R = 146 * U;
  return <group position={[0, 168 * U, 0]}><mesh rotation={[HP, 0, 0]} scale={2 - k} material={m} castShadow><torusGeometry args={[R, 0.0055, 8, 40]} /></mesh>
    <mesh position={[0.02, 0, R * (2 - k)]} material={m}><boxGeometry args={[0.022, 0.018, 0.014]} /></mesh>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.035 + i * 0.011, -0.006 * i * i * 0.6 - 0.004, R * (2 - k) + 0.003]} rotation={[0, i % 2 ? HP : 0, 0]} material={m}><torusGeometry args={[0.0075, 0.002, 6, 10]} /></mesh>)}
    <mesh position={[0.118, -0.052, R + 0.003]} rotation={[0.2, 0.3, 0]} material={m} castShadow><torusGeometry args={[0.032, 0.005, 8, 28]} /></mesh></group>; };
