import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {M, MB, tex, F} from '../../pov/lib/tex';

/** EP34 คดีคุกกี้ดูไบ — the new things only: the cookie (a cocoa-dusted dome, pistachio inside; it breaks into halves and quarters and its
 *  filling stretches when warm), its foil tray and clear lid with a plain round sticker (no mascot, no brand), a microwave, a sitting sniffer
 *  dog, a wall calendar that gets crossed off, a clear evidence bag, a rubber stamp and a knife.
 *  The cookie has no face; it only does what a cookie does: lies there, green inside, soft after five seconds. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---- photo textures from public/absurd-cases/ep34/ (cropped from the shop listing, no app overlay): green = the filling, cocoa = the shell
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-cases/ep34/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.wrapS = tx.wrapT = THREE.MirroredRepeatWrapping; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives after the first frame is captured leaves that
 *  frame (the first of every render worker) with a white cookie */
export const usePhotos = () => {
  const [ok, setOk] = useState(cache.has('green') && cache.has('cocoa'));
  const [h] = useState(() => (ok ? null : delayRender('ep34 photos')));
  useEffect(() => { if (ok) return; Promise.all(['green', 'cocoa'].map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;

// =====================================================================================================
// THE COOKIE. Origin = the middle of its flat bottom; dome radius CK.r, height CK.h. Four quarters (Lathe segments): quarter q spans
// phi q·π/2 … (q+1)·π/2 where a lathe point at phi sits at (r·sin φ, y, r·cos φ). Half A = quarters 0,1 (the +x half), half B = 2,3.
// Cut faces are drawn on every quarter (hidden inside while whole): photo green with a brown shell rim.
// =====================================================================================================
export const CK = {r: 0.078, h: 0.066, shell: 0.012};
const domeY = (u: number) => CK.h * Math.sqrt(Math.max(0, 1 - (u / CK.r) ** 2)) ** 0.85;
const PROFILE = (() => { const p: THREE.Vector2[] = [new THREE.Vector2(0.0001, 0)]; for (let i = 0; i <= 14; i++) { const u = CK.r * (1 - i / 14); p.push(new THREE.Vector2(Math.max(0.0001, u), domeY(u) * (i === 0 ? 0.15 : 1))); } return p; })();
const latheGeo = new Map<number, THREE.LatheGeometry>();
const quarterGeo = (q: number) => latheGeo.get(q) ?? (latheGeo.set(q, (() => { const g = new THREE.LatheGeometry(PROFILE, 10, q * Math.PI / 2, Math.PI / 2);
  if (q % 2) { const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }   // seams meet mirrored
  return g; })()), latheGeo.get(q)!);
const faceGeo = (() => { let g: THREE.ShapeGeometry | null = null; return () => g ??= (() => { const s = new THREE.Shape(); s.moveTo(0, 0); for (const p of PROFILE.slice(1)) s.lineTo(p.x, p.y); s.lineTo(0, 0);
  const geo = new THREE.ShapeGeometry(s); const uv = geo.attributes.uv as THREE.BufferAttribute; const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / CK.r, pos.getY(i) / CK.h); return geo; })(); })();
/** the cut face: the green photo inside, a brown rim (the shell) along the dome and the base */
const faceTex = (green: THREE.Texture | null) => tex('ep34-face', 256, 256, (g) => {
  g.fillStyle = '#9DB23C'; g.fillRect(0, 0, 256, 256);
  if (green?.image) g.drawImage(green.image as CanvasImageSource, 0, 0, 256, 256);
  g.fillStyle = 'rgba(140,170,40,0.12)'; g.fillRect(0, 0, 256, 256);
  // the shell: canvas y is flipped (uv v = 1 at the top)
  g.strokeStyle = '#3B2418'; g.lineWidth = 40; g.beginPath();
  for (let i = 0; i <= 40; i++) { const u = i / 40; const v = Math.pow(Math.sqrt(Math.max(0, 1 - u * u)), 0.85); const x = u * 256, y = 256 - v * 256; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.fillStyle = '#3B2418'; g.fillRect(0, 236, 256, 20);
});
const useCookieMats = () => {
  const green = cache.get('green') ?? null, cocoa = cache.get('cocoa') ?? null;
  const shell = once('ck-shell', () => new THREE.MeshStandardMaterial({color: '#6B4030', roughness: 0.95}));
  if (cocoa && !shell.map) { shell.map = cocoa; shell.color.set('#7A4C3C'); shell.needsUpdate = true; }
  const face = once('ck-face', () => new THREE.MeshStandardMaterial({roughness: 0.9, side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveIntensity: 0.06}));
  if (green && !face.map) { const t = faceTex(green); face.map = t; face.emissiveMap = t; face.needsUpdate = true; }
  return {shell, face};
};
/** one quarter, in the cookie's frame (its pivot is the cookie's centre axis) */
const Quarter: React.FC<{q: number; shell: THREE.Material; face: THREE.Material}> = ({q, shell, face}) => {
  const p0 = q * Math.PI / 2, p1 = p0 + Math.PI / 2;
  return <group>
    <mesh geometry={quarterGeo(q)} material={shell} castShadow />
    {[p0, p1].map((ph, i) => <mesh key={i} geometry={faceGeo()} material={face} rotation={[0, ph - Math.PI / 2, 0]} />)}
  </group>;
};
export type Piece = {p: V3; r: V3};
/** the cookie as up to four pieces. `pieces[q]` = where quarter q's pivot (the cookie's axis foot) is and its rotation; omit = whole at the origin.
 *  Use cookiePieces() to get the poses for whole / halves / quarters. */
export const Cookie: React.FC<{position?: V3; rotation?: V3; pieces?: (Piece | null)[]; s?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], pieces, s = 1}) => {
  const {shell, face} = useCookieMats();
  return <group position={position} rotation={rotation} scale={s}>
    {[0, 1, 2, 3].map((q) => { const pc = pieces ? pieces[q] : {p: [0, 0, 0] as V3, r: [0, 0, 0] as V3}; if (!pc) return null;
      return <group key={q} position={pc.p} rotation={pc.r}><Quarter q={q} shell={shell} face={face} /></group>; })}
  </group>;
};
/** poses: halves open by `open` 0..1 (each half slides apart along x by `gap` and turns its cut face towards +z by `turn`·π/2),
 *  quarters split each half again by `split` 0..1 along z. */
export const cookiePieces = (open: number, o: {gap?: number; turn?: number; split?: number; lift?: number} = {}): Piece[] => {
  const gap = (o.gap ?? 0.05) * open, turn = (o.turn ?? 1) * open * Math.PI / 2, sp = (o.split ?? 0) * 0.05, ly = (o.lift ?? 0) * open;
  return [0, 1, 2, 3].map((q) => { const A = q < 2; const sx = A ? 1 : -1; const sz = (q === 0 || q === 3) ? 1 : -1;
    return {p: [sx * gap, ly, sz * sp], r: [0, sx * turn, 0]}; });
};

/** stretched filling between two points (a warm cookie pulled apart): a few green strands sagging a little */
export const Strands: React.FC<{a: V3; b: V3; k: number}> = ({a, b, k}) => {
  if (k <= 0.001) return null; const mt = once('ck-strand', () => new THREE.MeshStandardMaterial({color: '#B5C24A', roughness: 0.7, emissive: '#5A6A10', emissiveIntensity: 0.15}));
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const L = A.distanceTo(B);
  return <>{Array.from({length: 7}, (_, i) => { const o = new THREE.Vector3((hash(i) - 0.5) * 0.03, (hash(i + 7) - 0.5) * 0.03, (hash(i + 3) - 0.5) * 0.02);
    const mid = A.clone().add(B).multiplyScalar(0.5).add(o).add(new THREE.Vector3(0, -0.02 * L * (1 + hash(i + 2)), 0));
    const segs = [[A.clone().add(o.clone().multiplyScalar(0.4)), mid], [mid, B.clone().add(o.clone().multiplyScalar(0.4))]];
    const th = (0.006 + 0.004 * hash(i + 11)) * (1 - 0.45 * Math.min(1, L / 0.4));
    return segs.map(([p, q], j) => { const d = q.clone().sub(p); const len = d.length(); const c = p.clone().add(q).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      return <mesh key={i + ':' + j} position={c} quaternion={quat} material={mt}><cylinderGeometry args={[th * (j ? 0.8 : 1), th * (j ? 1 : 0.8), len, 6]} /></mesh>; }); })}</>;
};

// =====================================================================================================
// FOIL TRAY + clear lid with a plain round sticker. Origin = the floor of the tray's middle.
// =====================================================================================================
export const TR = {r: 0.105, h: 0.032};
const stickerTex = () => tex('ep34-sticker', 256, 256, (g) => {
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#E9D9C4'; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#5A3424'; g.font = F(900, 56); g.fillText('คุกกี้ดูไบ', 128, 108);
  g.fillStyle = '#6E8A1E'; g.font = F(700, 28); g.fillText('ไส้พิสตาชิโอ', 128, 160);
});
export const Tray: React.FC<{position: V3; rotation?: V3; lid?: number; crumbs?: boolean}> = ({position, rotation = [0, 0, 0], lid = 0, crumbs}) => {
  const foil = M('#D9DCDF', 0.32, 0.85, {side: THREE.DoubleSide}, 'foil'), clear = M('#F4F7F8', 0.12, 0, {transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false}, 'lid');
  const st = once('ck-sticker', () => new THREE.MeshBasicMaterial({map: stickerTex(), toneMapped: false, transparent: true}));
  // the lid comes off up and to the -x side (his right), turning a little
  const lp: V3 = [-TR.r * 1.6 * lid, TR.h + 0.14 * Math.sin(lid * Math.PI * 0.5) - 0.03 * lid * lid, 0.04 * lid];
  return <group position={position} rotation={rotation}>
    <mesh position={[0, TR.h / 2, 0]} material={foil} castShadow receiveShadow><cylinderGeometry args={[TR.r, TR.r * 0.86, TR.h, 32, 1, true]} /></mesh>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={foil} receiveShadow><circleGeometry args={[TR.r * 0.86, 32]} /></mesh>
    {Array.from({length: 40}, (_, i) => { const a = i / 40 * Math.PI * 2; return <mesh key={i} position={[Math.sin(a) * (TR.r + 0.006), TR.h, Math.cos(a) * (TR.r + 0.006)]} rotation={[0, a, 0]} material={foil}><boxGeometry args={[0.012, 0.004, 0.016]} /></mesh>; })}
    {crumbs && Array.from({length: 18}, (_, i) => { const a = hash(i) * 6.28, r = 0.08 * Math.sqrt(hash(i + 40));
      return <mesh key={'c' + i} position={[Math.cos(a) * r, 0.006, Math.sin(a) * r]} rotation={[hash(i + 1) * 3, a, 0]} material={M(i % 4 ? '#3B2418' : '#A4B43A', 0.9, 0, {}, 'crumb' + (i % 4 ? 'b' : 'g'))}><boxGeometry args={[0.008, 0.005, 0.007]} /></mesh>; })}
    {lid < 0.999 && <group position={lp} rotation={[0, 0, 0.6 * lid]}>
      <mesh scale={[1, 0.42, 1]} material={clear}><sphereGeometry args={[TR.r + 0.012, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={clear}><torusGeometry args={[TR.r + 0.012, 0.004, 6, 32]} /></mesh>
      <mesh position={[0, (TR.r + 0.012) * 0.42 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} material={st}><circleGeometry args={[0.05, 32]} /></mesh>
    </group>}
  </group>;
};

// =====================================================================================================
// MICROWAVE. Origin = the floor of its middle; it faces +z; the door hinges on its LEFT edge (−x as seen from the front). `door` 0..1,
// `on` 0..1 = the inside lamp, `digits` = what the display says, `spin` = turntable angle.
// =====================================================================================================
export const MW = {w: 0.46, h: 0.27, d: 0.34};
const displayMat = (s: string) => once('mw-' + s, () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('ep34-mw-' + s, 160, 64, (g) => {
  g.fillStyle = '#0D1410'; g.fillRect(0, 0, 160, 64); g.fillStyle = '#7CFF8A'; g.font = F(800, 46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 80, 34); })}));
export const Microwave: React.FC<{position: V3; yaw?: number; door?: number; on?: number; digits?: string; spin?: number; children?: React.ReactNode}> = ({position, yaw = 0, door = 0, on = 0, digits = '', spin = 0, children}) => {
  const body = M('#E9ECEE', 0.4, 0.2, {}, 'mwb'), dark = M('#202427', 0.4, 0.3, {}, 'mwd'), glass = M('#141A1E', 0.08, 0.4, {transparent: true, opacity: 0.22}, 'mwg');
  const inner = M('#C9CDCF', 0.6, 0, {side: THREE.BackSide}, 'mwi'); const W = MW.w, H = MW.h, D = MW.d; const pw = 0.12, cw = W - pw;
  return <group position={position} rotation={[0, yaw, 0]}>
    {/* shell: top, bottom, back, sides and the control panel on the right */}
    <mesh position={[0, H - 0.01, 0]} material={body} castShadow><boxGeometry args={[W, 0.02, D]} /></mesh>
    <mesh position={[0, 0.02, 0]} material={body} castShadow><boxGeometry args={[W, 0.04, D]} /></mesh>
    <mesh position={[0, H / 2, -D / 2 + 0.01]} material={body}><boxGeometry args={[W, H, 0.02]} /></mesh>
    <mesh position={[-W / 2 + 0.01, H / 2, 0]} material={body} castShadow><boxGeometry args={[0.02, H, D]} /></mesh>
    <mesh position={[W / 2 - pw / 2, H / 2, 0]} material={body} castShadow><boxGeometry args={[pw, H, D]} /></mesh>
    <mesh position={[W / 2 - pw / 2, H / 2, D / 2 + 0.001]} material={dark}><planeGeometry args={[pw * 0.86, H * 0.9]} /></mesh>
    <mesh position={[W / 2 - pw / 2, H * 0.78, D / 2 + 0.003]} material={displayMat(digits || ' ')}><planeGeometry args={[pw * 0.74, pw * 0.3]} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[W / 2 - pw / 2, H * (0.52 - i * 0.14), D / 2 + 0.008]} rotation={[Math.PI / 2, 0, 0]} material={M('#B9BEC2', 0.3, 0.6, {}, 'mwk')}><cylinderGeometry args={[0.018, 0.018, 0.012, 14]} /></mesh>)}
    {/* cavity + turntable */}
    <mesh position={[-pw / 2, H / 2 + 0.01, 0]} material={inner}><boxGeometry args={[cw - 0.03, H - 0.05, D - 0.03]} /></mesh>
    <group position={[-pw / 2, 0.045, 0.01]} rotation={[0, spin, 0]}>
      <mesh material={M('#EAF2F4', 0.1, 0, {transparent: true, opacity: 0.6}, 'mwt')}><cylinderGeometry args={[0.12, 0.12, 0.006, 28]} /></mesh>
      <group position={[0, 0.004, 0]}>{children}</group>
    </group>
    {on > 0.01 && <pointLight position={[-pw / 2, H - 0.05, 0]} color="#FFD58A" intensity={0.5 * on} distance={0.6} decay={2} />}
    {on > 0.01 && <mesh position={[-pw / 2, H / 2 + 0.01, -D / 2 + 0.025]} material={MB('#FFE2A6')}><planeGeometry args={[cw - 0.06, H - 0.08]} /></mesh>}
    {/* the door, hinged at the left front edge */}
    <group position={[-W / 2, H / 2, D / 2]} rotation={[0, -door * 1.9, 0]}>
      <mesh position={[cw / 2, 0, 0.012]} material={body} castShadow><boxGeometry args={[cw, H - 0.01, 0.022]} /></mesh>
      <mesh position={[cw / 2 - 0.01, 0, 0.0245]} material={glass}><planeGeometry args={[cw - 0.08, H - 0.08]} /></mesh>
      <mesh position={[cw - 0.025, 0, 0.04]} material={M('#B9BEC2', 0.3, 0.6, {}, 'mwk')}><boxGeometry args={[0.018, H * 0.6, 0.02]} /></mesh>
    </group>
  </group>;
};

// =====================================================================================================
// SITTING DOG (a sniffer dog's alert: sit, nose to the find). Same proportions and coat as pov/fx/animals Dog; origin = the floor under
// its chest, faces +z. `head` = pitch of the head (up positive). Dog height when sitting ≈ 0.62 m.
// =====================================================================================================
const SM = (c: string, r = 0.85) => M(c, r, 0, {}, 'dg' + c);
const Cap: React.FC<{a: V3; b: V3; r0: number; r1: number; m: THREE.Material}> = ({a, b, r0, r1, m}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())} material={m} castShadow><cylinderGeometry args={[r1, r0, L, 10]} /></mesh>;
};
export const SitDog: React.FC<{position: V3; yaw?: number; t: number; head?: number; coat?: string; vest?: boolean}> = ({position, yaw = 0, t, head = 0.35, coat = '#2E2620', vest = true}) => {
  const c = SM(coat), tan = SM('#B07A44'), nose = SM('#151213', 0.35), eye = SM('#120E0C', 0.2), pad = SM('#2A201B', 0.7);
  const br = Math.sin(t * 6) * 0.004, wag = Math.sin(t * 9) * 0.4;
  return <group position={position} rotation={[0, yaw, 0]}>
    {/* haunch on the floor, chest up */}
    <mesh position={[0, 0.13, -0.16]} scale={[0.14, 0.13, 0.15]} material={c} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
    <mesh position={[0, 0.3 + br, -0.06]} rotation={[0.9, 0, 0]} scale={[0.12, 0.2, 0.12]} material={c} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
    <mesh position={[0, 0.42 + br, 0.03]} scale={[0.125, 0.13, 0.12]} material={c} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
    <mesh position={[0, 0.38 + br, 0.1]} scale={[0.08, 0.1, 0.05]} material={tan}><sphereGeometry args={[1, 12, 10]} /></mesh>
    {vest && <mesh position={[0, 0.36 + br, -0.06]} rotation={[0.9, 0, 0]} scale={[0.128, 0.13, 0.128]} material={SM('#D8C21C', 0.6)}><cylinderGeometry args={[1, 1, 0.9, 14, 1, true]} /></mesh>}
    {vest && <mesh position={[0, 0.44 + br, -0.09]} rotation={[-0.68, 0, 0]} material={MB('#1A1A1A')}><planeGeometry args={[0.1, 0.035]} /></mesh>}
    <Cap a={[0, 0.48, 0.05]} b={[0, 0.58, 0.11]} r0={0.085} r1={0.07} m={c} />
    <group position={[0, 0.63 + br, 0.14]} rotation={[-head, 0, 0]} scale={1.35}>
      <mesh scale={[0.075, 0.07, 0.085]} material={c} castShadow><sphereGeometry args={[1, 16, 12]} /></mesh>
      <Cap a={[0, -0.02, 0.04]} b={[0, -0.03, 0.13]} r0={0.05} r1={0.04} m={tan} />
      <mesh position={[0, -0.022, 0.168]} scale={[0.024, 0.018, 0.016]} material={nose}><sphereGeometry args={[1, 10, 8]} /></mesh>
      {[-1, 1].map((sd) => <group key={sd}>
        <mesh position={[sd * 0.045, 0.075, -0.01]} rotation={[-0.15, 0, -sd * 0.28]} material={c} castShadow><coneGeometry args={[0.04, 0.1, 5]} /></mesh>
        <mesh position={[sd * 0.04, 0.018, 0.068]} scale={[0.011, 0.011, 0.008]} material={eye}><sphereGeometry args={[1, 8, 6]} /></mesh>
      </group>)}
    </group>
    {/* front legs straight down, hind legs folded */}
    {[-1, 1].map((sd) => <group key={sd}>
      <Cap a={[sd * 0.06, 0.36, 0.06]} b={[sd * 0.06, 0.03, 0.1]} r0={0.04} r1={0.03} m={c} />
      <mesh position={[sd * 0.06, 0.018, 0.12]} scale={[0.036, 0.022, 0.05]} material={pad}><sphereGeometry args={[1, 8, 6]} /></mesh>
      <mesh position={[sd * 0.11, 0.1, -0.12]} scale={[0.05, 0.09, 0.13]} material={c} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>
      <mesh position={[sd * 0.1, 0.02, -0.02]} scale={[0.036, 0.022, 0.06]} material={pad}><sphereGeometry args={[1, 8, 6]} /></mesh>
    </group>)}
    <group position={[0, 0.05, -0.28]} rotation={[0, wag, 0]}><Cap a={[0, 0, 0]} b={[0.05, 0.01, -0.18]} r0={0.022} r1={0.014} m={c} /></group>
  </group>;
};

// =====================================================================================================
// WALL CALENDAR: one week row, `crossed` days get a red X (the last one draws in by `k`). Origin = its middle, faces +z.
// =====================================================================================================
export const WallCal: React.FC<{position: V3; yaw?: number; crossed: number}> = ({position, yaw = 0, crossed}) => {
  const n = Math.max(0, Math.min(7, Math.floor(crossed))), part = crossed - n;
  const q = Math.round(part * 4) / 4;   // quarter steps keep the texture cache small
  const mt = once('cal' + n + ':' + q, () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex(`ep34-cal-${n}-${q}`, 420, 300, (g) => {
    g.fillStyle = '#FBFAF6'; g.fillRect(0, 0, 420, 300); g.fillStyle = '#C62828'; g.fillRect(0, 0, 420, 70);
    g.fillStyle = '#FFFFFF'; g.font = F(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ธันวาคม', 210, 38);
    for (let i = 0; i < 7; i++) { const x = 14 + i * 56, y = 100; g.strokeStyle = '#BBB4A8'; g.lineWidth = 2; g.strokeRect(x, y, 52, 150);
      g.fillStyle = '#3A3A3A'; g.font = F(700, 30); g.fillText(String(6 + i), x + 26, y + 26);
      const k = i < n ? 1 : i === n ? q : 0; if (k > 0) { g.strokeStyle = '#D21F1F'; g.lineWidth = 9; g.lineCap = 'round';
        const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1); g.beginPath(); g.moveTo(x + 6, y + 50); g.lineTo(x + 6 + 40 * a, y + 50 + 92 * a); g.stroke();
        if (b > 0) { g.beginPath(); g.moveTo(x + 46, y + 50); g.lineTo(x + 46 - 40 * b, y + 50 + 92 * b); g.stroke(); } } }
  })}));
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0, -0.004]}><boxGeometry args={[0.6, 0.43, 0.006]} /><meshStandardMaterial color="#8C8C88" /></mesh>
    <mesh material={mt}><planeGeometry args={[0.58, 0.414]} /></mesh>
  </group>;
};

// =====================================================================================================
// small things
// =====================================================================================================
/** a clear evidence bag standing up, red label strip "ของกลาง" + number; origin = its bottom middle, faces +z. `stamp` 0..1 = the stamp mark */
export const EvBag: React.FC<{position: V3; yaw?: number; n: number; stamp?: number; children?: React.ReactNode}> = ({position, yaw = 0, n, stamp = 0, children}) => {
  const film = M('#F2F6F8', 0.5, 0, {transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false}, 'evb');
  const lab = once('evl' + n, () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('ep34-evl-' + n, 200, 120, (g) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, 200, 120); g.fillStyle = '#C62828'; g.fillRect(0, 0, 200, 46);
    g.fillStyle = '#FFFFFF'; g.font = F(800, 34); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ของกลาง', 100, 24);
    g.fillStyle = '#141414'; g.font = F(900, 58); g.fillText('#' + n, 100, 86); })}));
  const ink = once('evs', () => new THREE.MeshBasicMaterial({toneMapped: false, transparent: true, map: tex('ep34-evstamp', 200, 120, (g) => {
    g.clearRect(0, 0, 200, 120); g.strokeStyle = 'rgba(200,30,30,0.9)'; g.lineWidth = 8; g.strokeRect(14, 14, 172, 92);
    g.fillStyle = 'rgba(200,30,30,0.9)'; g.font = F(900, 46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ยึด', 100, 62); })}));
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.1, 0]} material={film}><boxGeometry args={[0.17, 0.2, 0.07]} /></mesh>
    <mesh position={[0, 0.2, 0]} material={M('#C62828', 0.5, 0, {}, 'evz')}><boxGeometry args={[0.172, 0.01, 0.072]} /></mesh>
    <mesh position={[0, 0.16, 0.0365]} material={lab}><planeGeometry args={[0.1, 0.06]} /></mesh>
    {stamp > 0.01 && <mesh position={[0.012, 0.14, 0.0375]} rotation={[0, 0, -0.2]} scale={0.6 + 0.4 * stamp} material={ink}><planeGeometry args={[0.09, 0.054]} /></mesh>}
    <group position={[0, 0.012, 0]}>{children}</group>
  </group>;
};
/** a rubber stamp; origin = the grip top, the pad points local −y */
export const Stamp: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => <group position={position} rotation={rotation}>
  <mesh position={[0, -0.02, 0]} material={M('#3A2A20', 0.5, 0, {}, 'stk')} castShadow><sphereGeometry args={[0.022, 12, 10]} /></mesh>
  <mesh position={[0, -0.06, 0]} material={M('#3A2A20', 0.5, 0, {}, 'stk')}><cylinderGeometry args={[0.011, 0.014, 0.06, 10]} /></mesh>
  <mesh position={[0, -0.1, 0]} material={M('#6B4A2E', 0.6, 0, {}, 'stb')} castShadow><boxGeometry args={[0.07, 0.024, 0.045]} /></mesh>
  <mesh position={[0, -0.114, 0]} material={M('#B71C1C', 0.7, 0, {}, 'stp')}><boxGeometry args={[0.066, 0.006, 0.041]} /></mesh>
</group>;
/** a kitchen knife; origin = the grip middle, the blade runs local +x, its edge down */
export const Knife: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => <group position={position} rotation={rotation}>
  <mesh material={M('#1E1E20', 0.5, 0, {}, 'knh')} castShadow><boxGeometry args={[0.1, 0.022, 0.016]} /></mesh>
  <mesh position={[0.12, -0.008, 0]} material={M('#E4E8EA', 0.15, 0.9, {}, 'knb')} castShadow><boxGeometry args={[0.15, 0.036, 0.003]} /></mesh>
</group>;
/** a black gas-free "pad" under things on the steel interrogation table (keeps the close shots from blowing out) */
export const Mat: React.FC<{position: V3; w: number; d: number}> = ({position, w, d}) => <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><meshLambertMaterial color="#2A2C30" /></mesh>;
/** a flat yellow evidence card lying on the table, its number reads from +z (the lens side); origin = its middle on the surface. k 0..1 = pop-in */
export const FlatTag: React.FC<{position: V3; n: number; k: number; s?: number}> = ({position, n, k, s = 1}) => {
  if (k <= 0.001) return null; const sc = s * (k < 1 ? 0.6 + 0.55 * Math.sin(k * Math.PI * 0.8) : 1);
  const mt = once('ftag' + n, () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('ep34-ftag-' + n, 128, 128, (g) => {
    g.fillStyle = '#F4C21A'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#141414'; g.lineWidth = 6; g.strokeRect(5, 5, 118, 118);
    g.fillStyle = '#141414'; g.font = F(900, 96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 64, 70); })}));
  return <mesh position={[position[0], position[1] + 0.003, position[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={sc} material={mt}><planeGeometry args={[0.055, 0.055]} /></mesh>;
};
