import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {M, MB, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';

/** affiliate EP3 คดีหูฟังมีสาย — the new things only: the earphones (modelled on the listing photo 13 that Nox sent: round half-in-ear bud, dark grille,
 *  vent slot, long stem, inline buttons, 3.5 mm plug), the phone they plug into, the agents' kit. The earphones have no face and only carry sound. */
export type V3 = [number, number, number];
export type Pose = {p: V3; q: THREE.Quaternion};
const HP = Math.PI / 2, VX = (p: V3) => new THREE.Vector3(...p);
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- photos from public/absurd-affiliate/ep3/ (cut from listing photo 13: product only, no app UI, no price)
const PHOTOS = ['photo', 'case_top'];   // case_top: the open case above its plug (the photo shows Lightning, the story uses 3.5 mm)
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-affiliate/ep3/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('aff3 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
const photo = (n: string) => once('ph-' + n, () => new THREE.MeshBasicMaterial({map: cache.get(n)!, toneMapped: false}));
/** a printed sheet that glows a little with its own picture */
const print = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, glow = 0.25, alpha = false) => once('aff3-' + key, () => { const map = tex('aff3-' + key, w, h, draw); return new THREE.MeshLambertMaterial({map, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: glow, side: THREE.DoubleSide, ...(alpha ? {alphaTest: 0.5} : {})}); });
const sign = (key: string, w: number, h: number, bg: string, fg: string, lines: [string, number, number][], edge?: string, glow = 0.3) => print(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); if (edge) { g.strokeStyle = edge; g.lineWidth = h * 0.045; g.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([x, px, y]) => { g.font = F(700, px); g.fillText(x, w / 2, y); }); }, glow);

// =====================================================================================================
// THE EARPHONES, life size (Nox 2026-12-07: never enlarged; the lens moves in instead).
// A bud: origin = centre of its head, the grille faces local +z, the stem hangs along −y. The plug: origin = where the steel starts, the tip points to +y.
// =====================================================================================================
const HR = 0.0088, STEM = 0.0265, WR = 0.00125;
const WHITE = () => M('#F7F7F5', 0.32, 0, {emissive: new THREE.Color('#F7F7F5'), emissiveIntensity: 0.16}, 'aff3-w'), SEAM = () => M('#D9DBDC', 0.5, 0, {}, 'aff3-seam'), GRILL = () => M('#3B3D40', 0.6, 0.2, {}, 'aff3-gr'), STEEL = () => M('#C9CCCF', 0.28, 0.35, {emissive: new THREE.Color('#C9CCCF'), emissiveIntensity: 0.12}, 'aff3-st');
const headGeo = new THREE.LatheGeometry([[0, -1], [0.38, -0.93], [0.7, -0.72], [0.92, -0.4], [1, 0], [0.96, 0.36], [0.83, 0.7], [0.66, 0.98], [0.56, 1.12], [0.5, 1.14]].map(([r, z]) => new THREE.Vector2(r, z)), 36).rotateX(HP);   // lathe axis y → z
/** where the cable leaves a bud / the plug, and which way it goes */
export const tailOf = (b: Pose): [V3, V3] => { const v = new THREE.Vector3(0, -(HR + STEM + 0.006), -0.22 * HR).applyQuaternion(b.q), d = new THREE.Vector3(0, -1, 0).applyQuaternion(b.q); return [[b.p[0] + v.x, b.p[1] + v.y, b.p[2] + v.z], [d.x, d.y, d.z]]; };
export const PLUG_L = 0.031, PLUG_ST = 0.014, HEAD_R = HR;
export const plugTail = (b: Pose): [V3, V3] => { const d = new THREE.Vector3(0, -1, 0).applyQuaternion(b.q); return [[b.p[0] + d.x * PLUG_L, b.p[1] + d.y * PLUG_L, b.p[2] + d.z * PLUG_L], [d.x, d.y, d.z]]; };
export const Bud: React.FC<Pose & {side: 'L' | 'R'; s?: number}> = ({p, q, side, s = 1}) => { const d = side === 'L' ? 1 : -1;
  const mk = once('aff3-mk' + side, () => new THREE.MeshBasicMaterial({transparent: true, map: tex('aff3-mk' + side, 64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.fillStyle = '#8C9196'; g.font = F(500, 52); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(side, 32, 35); })}));
  return <group position={p} quaternion={q} scale={s}>
    <mesh geometry={headGeo} scale={HR} material={WHITE()} castShadow />
    <mesh position={[0, 0, HR * 1.12]} material={GRILL()}><circleGeometry args={[HR * 0.5, 28]} /></mesh>
    <mesh position={[0, 0, HR * 1.13]} material={SEAM()}><ringGeometry args={[HR * 0.47, HR * 0.57, 28]} /></mesh>
    {[1, -1].map((k) => <mesh key={k} position={[k * HR * 0.9, HR * 0.02, -HR * 0.42]} rotation={[0, k * (HP + 0.42), 0]} scale={[1, 0.55, 0.25]} material={GRILL()}><sphereGeometry args={[HR * 0.27, 14, 10]} /></mesh>)}
    <mesh position={[d * HR * 1.01, 0, HR * 0.2]} rotation={[0, d * HP, 0]} material={mk}><planeGeometry args={[HR * 0.5, HR * 0.5]} /></mesh>
    <mesh position={[0, -HR * 0.82 - STEM / 2, -HR * 0.22]} material={WHITE()} castShadow><cylinderGeometry args={[HR * 0.36, HR * 0.3, STEM + HR * 0.4, 18]} /></mesh>
    <mesh position={[0, -HR - STEM - 0.002, -HR * 0.22]} material={SEAM()} castShadow><cylinderGeometry args={[HR * 0.22, HR * 0.2, 0.008, 12]} /></mesh>
  </group>; };
/** `k` 0…1 = how far the steel is inside the socket (it is cut off at the phone's edge, not drawn through the phone) */
export const Plug: React.FC<Pose & {k?: number}> = ({p, q, k = 0}) => { const L = PLUG_ST, r = 0.00175, vis = L * (1 - k);
  return <group position={p} quaternion={q}>
    {vis > 0.001 && <><mesh position={[0, vis / 2, 0]} material={STEEL()} castShadow><cylinderGeometry args={[r, r, vis, 14]} /></mesh>{[0.3, 0.52, 0.74].filter((u) => u * L < vis).map((u) => <mesh key={u} position={[0, u * L, 0]} material={M('#F3F3F0', 0.6, 0, {}, 'aff3-band')}><cylinderGeometry args={[r * 1.04, r * 1.04, L * 0.045, 14]} /></mesh>)}{k < 0.05 && <mesh position={[0, L + r * 0.5, 0]} material={STEEL()}><coneGeometry args={[r, r * 1.7, 14]} /></mesh>}</>}
    <mesh position={[0, -0.0105, 0]} material={WHITE()} castShadow><cylinderGeometry args={[r * 1.75, r * 1.75, 0.021, 18]} /></mesh>
    <mesh position={[0, -0.026, 0]} material={SEAM()} castShadow><cylinderGeometry args={[r * 1.15, r * 0.95, 0.01, 12]} /></mesh>
  </group>; };
const curve = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map(VX), false, 'centripetal');
export const Wire: React.FC<{pts: V3[]; n?: number}> = ({pts, n = 40}) => <mesh geometry={new THREE.TubeGeometry(curve(pts), n, WR, 7)} material={WHITE()} castShadow />;
const step = (a: V3, d: V3, k: number): V3 => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k];
export type Set3 = {L: Pose; R: Pose; /** the split */ y: V3; plug: Pose; k?: number; /** extra points of the long cable, split → plug */ via?: V3[]; /** extra points of each short cable */ viaL?: V3[]; viaR?: V3[]};
export const longPts = (e: Set3): V3[] => { const [c, cd] = plugTail(e.plug); return [e.y, ...(e.via ?? [[(e.y[0] + c[0]) / 2, Math.min(e.y[1], c[1]) - 0.06, (e.y[2] + c[2]) / 2] as V3]), step(c, cd, 0.03), c]; };
export const shortPts = (e: Set3, sd: 'L' | 'R'): V3[] => { const [a, d] = tailOf(e[sd]); return [a, step(a, d, 0.035), ...((sd === 'L' ? e.viaL : e.viaR) ?? []), step(e.y, [0, 1, 0], 0.03), e.y]; };
/** the whole thing: two buds, the split, the inline buttons on the right cable (photo: + on top, − below), the plug */
export const Earphones: React.FC<Set3> = (e) => { const rc = curve(shortPts(e, 'R')), u = 0.46, at = rc.getPointAt(u), tg = rc.getTangentAt(u); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), tg);
  const w = 0.0062, h = 0.034; const face = once('aff3-rem', () => new THREE.MeshBasicMaterial({transparent: true, map: tex('aff3-rem', 64, 256, (g) => { g.clearRect(0, 0, 64, 256); g.strokeStyle = '#A9AEB2'; g.lineWidth = 6; g.beginPath(); g.moveTo(20, 48); g.lineTo(44, 48); g.moveTo(32, 36); g.lineTo(32, 60); g.moveTo(20, 208); g.lineTo(44, 208); g.moveTo(4, 92); g.lineTo(60, 92); g.moveTo(4, 164); g.lineTo(60, 164); g.stroke(); })}));
  return <><Bud {...e.L} side="L" /><Bud {...e.R} side="R" /><Plug {...e.plug} k={e.k ?? 0} /><Wire pts={shortPts(e, 'L')} /><Wire pts={shortPts(e, 'R')} /><Wire pts={longPts(e)} n={70} />
    <mesh position={e.y} material={SEAM()} castShadow><capsuleGeometry args={[WR * 1.9, 0.012, 4, 10]} /></mesh>
    <group position={at} quaternion={q}><mesh material={WHITE()} castShadow><boxGeometry args={[w, h, w * 0.8]} /></mesh>{[1, -1].map((s) => <mesh key={s} position={[0, 0, s * w * 0.42]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={face}><planeGeometry args={[w, h]} /></mesh>)}</group></>; };

/** the song made visible: ♪ running along a path of points. `head` = metres the first note has run (nothing in front of it), `end` = fade-out length */
const noteMat = (c: string) => once('aff3-note' + c, () => new THREE.SpriteMaterial({transparent: true, depthWrite: false, toneMapped: false, map: tex('aff3-note' + c, 128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.font = F(700, 112); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#FFFFFF'; g.fillStyle = c; g.lineJoin = 'round'; const s = c === '#F0644B' ? '♪' : '♫'; g.strokeText(s, 64, 66); g.fillText(s, 64, 66); })}));
export const Notes: React.FC<{pts: V3[]; head: number; gap?: number; size?: number; t: number; off?: V3}> = ({pts, head, gap = 0.07, size = 0.034, t, off = [0, 0, 0]}) => { if (head <= 0) return null; const c = curve(pts), L = c.getLength(); const out: React.ReactNode[] = [];
  for (let i = 0; i * gap < head && i < 60; i++) { const s = head - i * gap; if (s > L || s < 0) continue; const p = c.getPointAt(s / L); const b = 0.006 * Math.sin(t * 14 + i * 2); out.push(<sprite key={i} position={[p.x + off[0], p.y + off[1] + b, p.z + off[2]]} scale={[size, size, 1]} material={noteMat(i % 2 ? '#2F7FB8' : '#F0644B')} />); } return <>{out}</>; };
/** ♪ rising from a point while someone listens */
export const Float: React.FC<{p: V3; t: number; t0: number; n?: number; size?: number; spread?: number; rise?: number}> = ({p, t, t0, n = 4, size = 0.05, spread = 0.1, rise = 0.32}) => <>{Array.from({length: n}, (_, i) => { const a = t - t0 - i * 0.24; if (a < 0) return null; const u = (a / 0.96) % 1; return <sprite key={i} position={[p[0] + (hash(i + 3) - 0.5) * spread + 0.03 * Math.sin(t * 5 + i), p[1] + u * rise, p[2] + (hash(i + 9) - 0.5) * 0.06]} scale={[size * Math.sin(Math.PI * Math.min(1, u * 1.6 + 0.12)) ** 0.5 || 0.001, size, 1]} material={noteMat(i % 2 ? '#2F7FB8' : '#F0644B')} />; })}</>;

// =====================================================================================================
// THE PHONE they plug into (the mastermind): screen to +z, the socket in the middle of its bottom edge (−y)
// =====================================================================================================
export const PH = {w: 0.085, h: 0.172, d: 0.011};
const basket = () => once('aff3-basket', () => new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, map: tex('aff3-basket', 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#F08A24'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 15; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 112); g.lineTo(198, 112); g.lineTo(178, 188); g.lineTo(78, 188); g.closePath(); g.moveTo(92, 110); g.lineTo(116, 62); g.moveTo(164, 110); g.lineTo(140, 62); g.moveTo(108, 134); g.lineTo(112, 166); g.moveTo(148, 134); g.lineTo(144, 166); g.stroke(); })}));
const songTex = (wide: boolean) => tex('aff3-song' + wide, wide ? 1024 : 512, wide ? 512 : 1024, (g) => { const W = wide ? 1024 : 512, H = wide ? 512 : 1024; g.fillStyle = '#1D2B3A'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF';
  if (wide) { g.font = F(700, 84); g.fillText('กำลังเล่นเพลง', 512, 92); g.fillStyle = '#F0644B'; g.fillRect(110, 440, 470, 14); g.fillStyle = '#54677A'; g.fillRect(580, 440, 334, 14); }
  else { g.fillStyle = '#F0644B'; g.fillRect(86, 110, 340, 340); g.fillStyle = '#FFFFFF'; g.font = F(700, 230); g.fillText('♪', 256, 290); g.font = F(700, 60); g.fillText('กำลังเล่นเพลง', 256, 545); g.fillStyle = '#F0644B'; g.fillRect(60, 900, 220, 12); g.fillStyle = '#54677A'; g.fillRect(280, 900, 172, 12); } });
export type Screen = 'off' | 'song' | 'wide' | 'order' | 'plain';
export const Mobile: React.FC<Pose & {screen: Screen; t: number; hit?: number}> = ({p, q, screen, t, hit = 0}) => { const W = PH.w - 0.007, H = PH.h - 0.007, z = PH.d / 2; const song = screen === 'song' || screen === 'wide', wide = screen === 'wide';
  const m = screen === 'off' ? MB('#0E141A', 'aff3-off') : song ? once('aff3-sm' + wide, () => new THREE.MeshBasicMaterial({map: songTex(wide), toneMapped: false})) : MB('#F7F5F0', 'aff3-scr');
  return <group position={p} quaternion={q}><mesh castShadow material={PM('#1B232C', 'aff3-ph')}><boxGeometry args={[PH.w, PH.h, PH.d]} /></mesh>
    <mesh position={[0, -PH.h / 2 - 0.0004, 0]} rotation={[HP, 0, 0]} material={MB('#050607', 'aff3-hole')}><circleGeometry args={[0.0021, 16]} /></mesh><mesh position={[0, -PH.h / 2 - 0.0003, 0]} rotation={[HP, 0, 0]} material={STEEL()}><ringGeometry args={[0.002, 0.0031, 16]} /></mesh>
    {/* wide: the phone lies on its side, its bottom edge to the viewer's left; the picture is turned to stay upright */}
    <mesh position={[0, 0, z + 0.0006]} rotation={[0, 0, wide ? HP : 0]} material={m}><planeGeometry args={wide ? [H, W] : [W, H]} /></mesh>
    {song && <group position={[wide ? 0.004 : 0, wide ? 0 : -0.0385, z + 0.0012]} rotation={[0, 0, wide ? HP : 0]}>{Array.from({length: 11}, (_, i) => { const h = 0.006 + 0.022 * Math.abs(Math.sin(t * (7 + hash(i) * 6) + i * 1.7)); return <mesh key={i} position={[(i - 5) * (wide ? 0.0125 : 0.0058), 0, 0]} material={MB(i % 2 ? '#7FD1F0' : '#FFD06A', 'aff3-eq')}><planeGeometry args={[wide ? 0.0075 : 0.0036, h]} /></mesh>; })}</group>}
    {screen === 'order' && <><mesh position={[0, 0.026, z + 0.0012]} material={photo('photo')}><planeGeometry args={[0.0732, 0.096]} /></mesh><mesh position={[0, -0.055, z + 0.0014]} scale={1 + 0.35 * hit} material={basket()}><planeGeometry args={[0.04, 0.04]} /></mesh></>}
  </group>; };
/** the plug at the phone's socket: k 0…1 = how far it is in, `out` = metres still to go */
export const socket = (ph: Pose, k: number, out = 0): Pose => { const v = new THREE.Vector3(0, -PH.h / 2 - PLUG_ST * (1 - k) - out, 0).applyQuaternion(ph.q); return {p: [ph.p[0] + v.x, ph.p[1] + v.y, ph.p[2] + v.z], q: ph.q}; };
export const BASKET: V3 = [0, -0.055, PH.d / 2 + 0.002];

// =====================================================================================================
// THE INTELLIGENCE UNIT: hats, dark glasses, newspapers with eye holes, a litter bin, torches, the board, the form, the stand, the 191 phone
// =====================================================================================================
const onHead = (fr: THREE.Object3D, ch: React.ReactNode) => { fr.updateWorldMatrix(true, false); return <group matrixAutoUpdate={false} matrix={fr.matrixWorld.clone()}>{ch}</group>; };
/** in the head's frame (cm) */
export const Fedora: React.FC<{fr: THREE.Object3D; color?: string; lift?: number}> = ({fr, color = '#4A4C51', lift = 0}) => onHead(fr, <group position={[0, 26 + lift, 1]} rotation={[-0.04, 0, 0]}><mesh position={[0, 0, 0]} scale={[1, 1, 1.12]} material={PM(color, 'aff3-hat')} castShadow><cylinderGeometry args={[19, 20, 1.6, 16]} /></mesh><mesh position={[0, 6, 0]} scale={[1, 1, 1.12]} material={PM(color, 'aff3-hat')} castShadow><cylinderGeometry args={[10.5, 13.4, 11, 14]} /></mesh><mesh position={[0, 2.4, 0]} scale={[1, 1, 1.12]} material={PM('#1B1C1F', 'aff3-band')}><cylinderGeometry args={[13.3, 13.9, 3.4, 14]} /></mesh></group>);
export const Shades: React.FC<{fr: THREE.Object3D}> = ({fr}) => onHead(fr, <group position={[0, 15.5, 14]}>{[-1, 1].map((s) => <mesh key={s} position={[s * 4.9, 0, 0]} material={M('#111215', 0.25, 0.2, {}, 'aff3-sh')}><boxGeometry args={[7.6, 5, 1]} /></mesh>)}<mesh position={[0, 1.4, 0]} material={M('#111215', 0.25, 0.2, {}, 'aff3-sh')}><boxGeometry args={[22, 1, 0.9]} /></mesh></group>);
/** an open newspaper: origin = its middle, the printed side to +z; two eye holes */
export const Paper: React.FC<{position: V3; rotation?: V3; n?: number}> = ({position, rotation, n = 0}) => { const W = 0.56, H = 0.4;
  const half = (s: number) => print(`news${n}${s}`, 420, 600, (g) => { g.clearRect(0, 0, 420, 600); g.fillStyle = '#EDE8DA'; g.fillRect(0, 0, 420, 600); g.fillStyle = '#2A2A2C'; g.textAlign = 'center'; g.font = F(700, 78); g.fillText(s < 0 ? 'ข่าวกรอง' : 'รายวัน', 210, 92); g.fillRect(24, 112, 372, 5); for (let i = 0; i < 13; i++) { g.fillStyle = i % 5 === 0 ? '#55555A' : '#A29E92'; g.fillRect(28, 300 + i * 21, 172, 8); g.fillRect(220, 300 + i * 21, 150 + hash(i + n) * 24, 8); } g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(s < 0 ? 345 : 75, 200, 34, 0, 7); g.fill(); }, 0.15, true);
  return <group position={position} rotation={rotation}>{[-1, 1].map((s) => <group key={s} rotation={[0, s * -0.22, 0]}><mesh position={[s * W / 4, 0, 0]} material={half(s)} castShadow><planeGeometry args={[W / 2, H]} /></mesh></group>)}</group>; };
export const Bin: React.FC<{position: V3}> = ({position}) => <group position={position}><mesh position={[0, 0.36, 0]} material={M('#3F6B4C', 0.7, 0, {side: THREE.DoubleSide}, 'aff3-bin')} castShadow receiveShadow><cylinderGeometry args={[0.27, 0.22, 0.72, 14, 1, true]} /></mesh><mesh position={[0, 0.72, 0]} rotation={[HP, 0, 0]} material={PM('#335A3F', 'aff3-rim')}><torusGeometry args={[0.27, 0.022, 8, 20]} /></mesh><mesh position={[0, 0.4, 0.252]} rotation={[-0.06, 0, 0]} material={sign('bin', 256, 160, '#3F6B4C', '#F4F1E6', [['ขยะ', 100, 88]])}><planeGeometry args={[0.2, 0.125]} /></mesh></group>;
export const BinLid: React.FC<{fr: THREE.Object3D}> = ({fr}) => onHead(fr, <mesh position={[1, 30, 1]} rotation={[0.1, 0, 0.16]} material={PM('#335A3F', 'aff3-rim')} castShadow><cylinderGeometry args={[12, 29, 6, 14]} /></mesh>);
/** a leafy branch held up as a disguise */
export const Branch: React.FC<{position: V3; rotation?: V3; seed?: number}> = ({position, rotation, seed = 0}) => <group position={position} rotation={rotation}><mesh position={[0, 0.12, 0]} material={PM('#6B4A2E', 'aff3-br')} castShadow><cylinderGeometry args={[0.01, 0.014, 0.4, 6]} /></mesh>{Array.from({length: 7}, (_, i) => <mesh key={i} position={[(hash(i + seed) - 0.5) * 0.2, 0.17 + i * 0.033, (hash(i + seed + 5) - 0.5) * 0.14]} rotation={[hash(i) * 3, hash(i + 2) * 3, 0]} material={PM(i % 2 ? '#4A7238' : '#5C8A45', 'aff3-lf')} castShadow><icosahedronGeometry args={[0.062, 0]} /></mesh>)}</group>;
/** a torch from the hand at a, pointing at b: body, lit lens, a soft beam */
export const Torch: React.FC<{a: V3; b: V3; on?: number}> = ({a, b, on = 1}) => { const A = VX(a), d = VX(b).sub(A), L = d.length(); d.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); const bm = once('aff3-beam', () => new THREE.MeshBasicMaterial({color: '#FFF1C4', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}));
  return <group position={a} quaternion={q}><mesh position={[0, 0.02, 0]} material={M('#222428', 0.4, 0.3, {}, 'aff3-to')} castShadow><cylinderGeometry args={[0.017, 0.015, 0.14, 12]} /></mesh><mesh position={[0, 0.1, 0]} material={M('#222428', 0.4, 0.3, {}, 'aff3-to')} castShadow><cylinderGeometry args={[0.027, 0.018, 0.04, 14]} /></mesh>{on > 0 && <><mesh position={[0, 0.121, 0]} rotation={[-HP, 0, 0]} material={MB('#FFF1C4', 'aff3-le')}><circleGeometry args={[0.024, 16]} /></mesh><mesh position={[0, (L + 0.12) / 2, 0]} material={bm} userData={{noAO: true}}><cylinderGeometry args={[0.075, 0.024, L - 0.12, 18, 1, true]} /></mesh></>}</group>; };
export const Lens: React.FC<{position: V3; rotation?: V3; r?: number}> = ({position, rotation, r = 0.075}) => <group position={position} rotation={rotation}><mesh material={M('#2A2C30', 0.4, 0.3, {}, 'aff3-mg')} castShadow><torusGeometry args={[r, 0.007, 10, 32]} /></mesh><mesh material={once('aff3-gl', () => new THREE.MeshBasicMaterial({color: '#DDF1F6', transparent: true, opacity: 0.16, depthWrite: false}))} userData={{noAO: true}}><circleGeometry args={[r, 32]} /></mesh><mesh position={[0, -r - 0.06, 0]} material={PM('#6B3F22', 'aff3-hd')} castShadow><cylinderGeometry args={[0.011, 0.014, 0.12, 10]} /></mesh></group>;

/** the investigation board, hung on a wall; origin = its middle, face to +z. `k` 0…1 = the last photo (the bud) coming down on it */
export const BD = {w: 1.22, h: 1.26}, LAST: V3 = [-0.03, 0.04, 0.02];
const pin = (p: V3, i: React.Key) => <mesh key={i} position={p} material={M('#D8262C', 0.5)}><sphereGeometry args={[0.011, 8, 6]} /></mesh>;
export const Board: React.FC<{position: V3; k?: number}> = ({position, k = 1}) => { const wood = M('#6A4A32', 0.6); const card = (key: string, w: number, h: number, p: V3, rz: number, m: THREE.Material) => <group key={key} position={p} rotation={[0, 0, rz]}><mesh material={PM('#F4F1E8', 'aff3-pol')} castShadow><boxGeometry args={[w + 0.03, h + 0.03, 0.004]} /></mesh><mesh position={[0, 0, 0.003]} material={m}><planeGeometry args={[w, h]} /></mesh>{pin([0, h / 2 + 0.002, 0.01], 'p')}</group>;
  const face = print('man', 256, 256, (g) => { g.fillStyle = '#B9CFDF'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8FB0D2'; g.fillRect(56, 196, 144, 60); g.fillStyle = '#D9A879'; g.fillRect(74, 62, 108, 146); g.fillStyle = '#1A1513'; g.fillRect(66, 40, 124, 44); g.beginPath(); g.arc(106, 130, 8, 0, 7); g.arc(150, 130, 8, 0, 7); g.fill(); g.fillRect(108, 172, 40, 6); });
  const who = print('who', 256, 320, (g) => { g.fillStyle = '#2E3035'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#F2C230'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(700, 230); g.fillText('?', 128, 176); });
  const S: [V3, V3][] = [[[-0.36, 0.3, 0.03], LAST], [[0.36, 0.295, 0.03], LAST], [[-0.38, -0.26, 0.03], LAST], [[0.27, -0.34, 0.03], LAST], [[-0.36, 0.3, 0.03], [-0.38, -0.26, 0.03]], [[0.36, 0.295, 0.03], [0.27, -0.34, 0.03]]];
  return <group position={position}><mesh material={M('#B88A5A', 0.95)} receiveShadow><boxGeometry args={[BD.w, BD.h, 0.02]} /></mesh>{[1, -1].map((s) => <React.Fragment key={s}><mesh position={[0, s * BD.h / 2, 0.008]} material={wood} castShadow><boxGeometry args={[BD.w + 0.06, 0.05, 0.05]} /></mesh><mesh position={[s * BD.w / 2, 0, 0.008]} material={wood} castShadow><boxGeometry args={[0.05, BD.h, 0.05]} /></mesh></React.Fragment>)}
    <mesh position={[0, 0.5, 0.016]} material={sign('bt', 1024, 190, '#F2C230', '#1E1E1E', [['ใครดักฟัง?', 138, 100]])}><planeGeometry args={[0.92, 0.17]} /></mesh>
    {card('man', 0.2, 0.2, [-0.36, 0.22, 0.016], 0.06, face)}{card('case', 0.27, 0.118, [0.36, 0.235, 0.016], -0.05, photo('case_top'))}{card('who', 0.16, 0.2, [-0.38, -0.36, 0.016], -0.07, who)}
    <mesh position={[0.27, -0.42, 0.016]} rotation={[0, 0, 0.05]} material={sign('bm', 400, 260, '#F7F3E6', '#B5302A', [['มีไมค์', 92, 78], ['ในตัว', 92, 182]])}><planeGeometry args={[0.24, 0.156]} /></mesh>
    {k > 0 && <><group position={[0, 0, 0.12 * (1 - k)]}>{card('bud', 0.275, 0.36, [LAST[0], LAST[1] - 0.17, 0.02], 0.03, photo('photo'))}</group>{k >= 1 && S.map(([a, b], i) => <mesh key={i} geometry={new THREE.TubeGeometry(new THREE.LineCurve3(VX(a), VX([b[0], b[1], 0.034])), 1, 0.0032, 5)} material={MB('#D8262C', 'aff3-str')} />)}</>}
  </group>; };
export const UnitSign: React.FC<{position: V3}> = ({position}) => <mesh position={position} material={sign('unit', 1400, 220, '#20262C', '#F2C230', [['หน่วยข่าวกรอง', 150, 116]], '#F2C230', 0.45)}><planeGeometry args={[1.3, 0.204]} /></mesh>;
export const Tent: React.FC<{position: V3; text: string; yaw?: number; w?: number}> = ({position, text, yaw = 0, w = 0.24}) => <mesh position={[position[0], position[1] + w * 0.19, position[2]]} rotation={[-0.2, yaw, 0]} material={sign('tent' + text, 640, 240, '#F2C230', '#1E1E1E', [[text, 150, 126]], '#1E1E1E', 0.35)} castShadow><planeGeometry args={[w, w * 0.375]} /></mesh>;
/** the informant's fee form (a stamp, no figure: selling rule 13). Origin = its middle, print to +z; k 0…1 = the stamp landing */
export const Form: React.FC<{position: V3; rotation: V3; k: number}> = ({position, rotation, k}) => { const m = print('form', 720, 900, (g) => { g.fillStyle = '#FBFAF3'; g.fillRect(0, 0, 720, 900); g.strokeStyle = '#2E3035'; g.lineWidth = 10; g.strokeRect(20, 20, 680, 860); g.fillStyle = '#26262A'; g.textAlign = 'center'; g.font = F(700, 104); g.fillText('ใบเบิกค่าสาย', 360, 140); g.fillRect(60, 172, 600, 6); g.textAlign = 'left'; g.font = F(600, 66); g.fillText('ชื่อ  หูฟังมีสาย', 66, 280); g.fillText('✓ ไมค์ในตัว', 66, 378); g.fillText('✓ ปุ่มบนสาย', 66, 470); g.font = F(700, 92); g.fillText('ค่าตัว', 66, 660); g.fillRect(300, 668, 350, 7); }, 0.3);
  const st = once('aff3-stamp', () => new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, depthWrite: false, map: tex('aff3-stamp', 512, 300, (g) => { g.clearRect(0, 0, 512, 300); g.strokeStyle = '#C6232B'; g.fillStyle = '#C6232B'; g.lineWidth = 20; g.strokeRect(16, 16, 480, 268); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(700, 158); g.fillText('ถูกมาก', 256, 158); })}));
  return <group position={position} rotation={rotation}><mesh position={[0, 0, -0.005]} material={PM('#6B4A2E', 'aff3-clip')} castShadow><boxGeometry args={[0.265, 0.33, 0.008]} /></mesh><mesh material={m} receiveShadow><planeGeometry args={[0.24, 0.3]} /></mesh>{k > 0 && <mesh position={[0.036, -0.062, 0.002 + 0.06 * (1 - k)]} rotation={[0, 0, 0.1]} scale={1 + 0.9 * (1 - k)} material={st}><planeGeometry args={[0.165, 0.0967]} /></mesh>}</group>; };
export const Stamper: React.FC<{position: V3; rotation: V3}> = ({position, rotation}) => <group position={position} rotation={rotation}><mesh position={[0, 0, 0.012]} material={PM('#2A2C30', 'aff3-sb')} castShadow><boxGeometry args={[0.15, 0.085, 0.024]} /></mesh><mesh position={[0, 0, 0.06]} rotation={[HP, 0, 0]} material={PM('#8A5A34', 'aff3-sh')} castShadow><cylinderGeometry args={[0.016, 0.022, 0.08, 12]} /></mesh></group>;
/** the accused sits here for questioning: a post with a bar, the buds hang from it. Returns nothing but the stand; STAND(p) gives the poses of the set on it */
export const ST_H = 0.26;
export const Stand: React.FC<{position: V3; yaw?: number}> = ({position, yaw = 0}) => { const m = M('#2E3035', 0.5, 0.2, {}, 'aff3-sd'); return <group position={position} rotation={[0, yaw, 0]}><mesh position={[0, 0.01, 0]} material={m} castShadow><boxGeometry args={[0.16, 0.02, 0.1]} /></mesh><mesh position={[0, ST_H / 2, -0.02]} material={m} castShadow><cylinderGeometry args={[0.006, 0.006, ST_H, 8]} /></mesh><mesh position={[0, ST_H, 0]} rotation={[0, 0, HP]} material={m} castShadow><cylinderGeometry args={[0.006, 0.006, 0.14, 8]} /></mesh></group>; };
/** the desk phone for 191: red, its handset jumps while it rings (k) */
export const Phone191: React.FC<{position: V3; yaw?: number; t: number; k: number; s?: number}> = ({position, yaw = 0, t, k, s = 1}) => { const red = M('#C8262C', 0.4, 0, {emissive: new THREE.Color('#C8262C'), emissiveIntensity: 0.15}, 'aff3-red'); const j = k * Math.abs(Math.sin(t * 34)), w = k * 0.05 * Math.sin(t * 47);
  return <group position={[position[0] + k * 0.003 * Math.sin(t * 61), position[1], position[2]]} rotation={[0, yaw, 0]} scale={s}><mesh position={[0, 0.035, 0]} material={red} castShadow receiveShadow><boxGeometry args={[0.24, 0.07, 0.2]} /></mesh><mesh position={[0, 0.085, -0.03]} material={red} castShadow><boxGeometry args={[0.2, 0.04, 0.1]} /></mesh>
    <mesh position={[0, 0.037, 0.1015]} material={sign('191', 400, 120, '#FFFFFF', '#C8262C', [['191', 112, 66]], undefined, 0.5)}><planeGeometry args={[0.2, 0.06]} /></mesh><mesh position={[0, 0.0712, 0.055]} rotation={[-HP, 0, 0]} material={PM('#F4F1E6', 'aff3-kp')}><planeGeometry args={[0.1, 0.07]} /></mesh>
    <group position={[0, 0.125 + 0.028 * j, -0.03]} rotation={[0, 0, w * 2]}><mesh material={red} castShadow><boxGeometry args={[0.27, 0.028, 0.045]} /></mesh>{[-1, 1].map((d) => <mesh key={d} position={[d * 0.11, -0.016, 0]} material={red} castShadow><boxGeometry args={[0.06, 0.036, 0.06]} /></mesh>)}</group>
    {k > 0 && [-1, 1].map((d) => [0, 1].map((i) => <mesh key={d + ':' + i} position={[d * (0.18 + i * 0.035), 0.15 + i * 0.01, 0]} rotation={[0, 0, d > 0 ? -0.75 : Math.PI - 0.75 + 0.0]} material={MB('#FFD06A', 'aff3-rg')} visible={(Math.floor(t * 30 + 1e-6) + i * 3) % 6 < 3} userData={{noAO: true}}><torusGeometry args={[0.03 + i * 0.022, 0.004, 6, 14, 1.5]} /></mesh>))}</group>; };
