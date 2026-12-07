import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {M, MB, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';

/** affiliate EP2 คดีพัดลมจิ๋ว — the new things only: the S1 MINI (front panel and side mesh are the listing's own photo). It has no face and
 *  only does what it does: a press on the button, the display lights, air comes out of the ring. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photo textures from public/absurd-affiliate/ep2/ (cut from listing photo 09 that Nox sent: product only, no app UI, no price)
const PHOTOS = ['panel_on', 'panel_off', 'side', 'photo'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-affiliate/ep2/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('aff2 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
export const photo = (n: string, glow = 0.3) => once('ph-' + n, () => new THREE.MeshLambertMaterial({map: cache.get(n)!, emissive: '#FFFFFF', emissiveMap: cache.get(n)!, emissiveIntensity: glow}));

// =====================================================================================================
// THE FAN. Origin = centre of its base, the ring (the outlet) and the button panel both face local +z. Life size: 89 mm high (Nox, 2026-12-07:
// products are never enlarged; the lens moves in instead). `on` 0…1 = how fast the blades run; the display is lit when on > 0.
// =====================================================================================================
export const FAN_H = 0.089;
const U = FAN_H;                                             // everything below is in fractions of the height
const BAR = {r: 0.215, y: 0.785, z0: -0.27, z1: 0.25};       // the barrel
const BODY = {w: 0.3, h: 0.6, d: 0.44};
export const OUTLET: V3 = [0, BAR.y * U, (BAR.z1 + 0.02) * U];
export const BUTTON: V3 = [0, 0.335 * U, (BODY.d / 2 + 0.012) * U];
/** a w × h plate with corner radius r, uv 0…1 over its box */
const plate = (w: number, h: number, r: number) => { const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -HP, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, HP, false);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, HP, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI, false);
  const g = new THREE.ShapeGeometry(s, 14); const p = g.attributes.position, uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
const G = {body: new RoundedBoxGeometry(BODY.w, BODY.h, BODY.d, 4, 0.055), panel: plate(0.225, 0.545, 0.1124), side: plate(0.35, 0.5, 0.04), lip: plate(0.37, 0.52, 0.05)};
const CREAM = '#F1ECE5', STEEL = '#C4C7CA';
const lit = (c: string, k: number) => ({emissive: new THREE.Color(c), emissiveIntensity: k});   // the listing's light cream and bright steel, also in shade
export const Fan: React.FC<{position: V3; rotation?: V3; quaternion?: THREE.Quaternion; t: number; on?: number; s?: number}> = ({position, rotation = [0, 0, 0], quaternion, t, on = 0, s = 1}) => {
  const cream = M(CREAM, 0.5, 0, lit(CREAM, 0.2), 'aff2-cream'), steel = M(STEEL, 0.3, 0.1, lit(STEEL, 0.16), 'aff2-steel'), dark = M('#2B2A2C', 0.7, 0, {}, 'aff2-dark'), blade = M('#57565A', 0.5, 0.1, {side: THREE.DoubleSide}, 'aff2-blade'), hub = M('#DDD5CB', 0.55, 0, lit('#DDD5CB', 0.2), 'aff2-hub'), line = M('#C9CBCD', 0.4, 0.2, {}, 'aff2-line');
  const a = on > 0 ? t * 47 * on : 0.2; const L = BAR.z1 - BAR.z0;
  return <group position={position} {...(quaternion ? {quaternion} : {rotation})} scale={U * s}>
    <mesh geometry={G.body} material={cream} position={[0, BODY.h / 2, 0]} castShadow receiveShadow />
    <mesh geometry={G.panel} material={photo(on > 0 ? 'panel_on' : 'panel_off')} position={[0, 0.297, BODY.d / 2 + 0.004]} />
    {[-1, 1].map((d) => <group key={d} position={[d * (BODY.w / 2 + 0.002), 0.3, 0]} rotation={[0, d * HP, 0]}><mesh geometry={G.lip} material={M('#CFC6BB', 0.6, 0, {}, 'aff2-lip')} /><mesh geometry={G.side} material={photo('side')} position={[0, 0, 0.003]} /></group>)}
    {/* the barrel: open at both ends, the steel ring in front */}
    <group position={[0, BAR.y, 0]} rotation={[HP, 0, 0]}>
      <mesh material={cream} position={[0, (BAR.z0 + BAR.z1) / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[BAR.r, BAR.r * 0.97, L, 40, 1, true]} /></mesh>
      <mesh material={dark} position={[0, BAR.z1 - 0.1, 0]}><cylinderGeometry args={[BAR.r * 0.98, BAR.r * 0.98, 0.01, 32]} /></mesh>
      <mesh material={dark} position={[0, BAR.z0 + 0.04, 0]}><cylinderGeometry args={[BAR.r * 0.96, BAR.r * 0.96, 0.01, 32]} /></mesh>
      <mesh material={steel} position={[0, BAR.z1 - 0.025, 0]} castShadow><cylinderGeometry args={[BAR.r * 1.045, BAR.r * 1.045, 0.075, 40, 1, true]} /></mesh>
    </group>
    <mesh material={steel} position={[0, BAR.y, BAR.z1 + 0.013]}><ringGeometry args={[BAR.r * 0.85, BAR.r * 1.045, 48]} /></mesh>
    <mesh material={once('aff2-in', () => new THREE.MeshStandardMaterial({color: '#77797C', roughness: 0.4, metalness: 0.2, side: THREE.BackSide}))} position={[0, BAR.y, BAR.z1 - 0.04]} rotation={[HP, 0, 0]}><cylinderGeometry args={[BAR.r * 0.85, BAR.r * 0.85, 0.11, 40, 1, true]} /></mesh>
    <group position={[0, BAR.y, BAR.z1 - 0.065]} rotation={[0, 0, a]}>{Array.from({length: 9}, (_, i) => <group key={i} rotation={[0, 0, (i / 9) * Math.PI * 2]}><mesh material={blade} position={[0, BAR.r * 0.68, 0]} rotation={[0, 0.75, 0]}><planeGeometry args={[0.085, BAR.r * 0.36]} /></mesh></group>)}</group>
    {on > 0.3 && <mesh position={[0, BAR.y, BAR.z1 - 0.03]} material={once('aff2-blur', () => new THREE.MeshBasicMaterial({color: '#B9C2C8', transparent: true, opacity: 0.22, depthWrite: false}))}><ringGeometry args={[BAR.r * 0.5, BAR.r * 0.85, 40]} /></mesh>}
    {/* eight fixed vanes, then the hub cap */}
    {Array.from({length: 8}, (_, i) => <mesh key={i} material={line} position={[Math.cos(i * HP / 2 + 0.2) * BAR.r * 0.68, BAR.y + Math.sin(i * HP / 2 + 0.2) * BAR.r * 0.68, BAR.z1 - 0.012]} rotation={[0, 0, i * HP / 2 + 0.2]}><boxGeometry args={[BAR.r * 0.36, 0.006, 0.03]} /></mesh>)}
    <mesh material={line} position={[0, BAR.y, BAR.z1 - 0.03]} rotation={[HP, 0, 0]}><cylinderGeometry args={[BAR.r * 0.53, BAR.r * 0.53, 0.08, 36]} /></mesh>
    <mesh material={hub} position={[0, BAR.y, BAR.z1 + 0.0115]}><circleGeometry args={[BAR.r * 0.5, 36]} /></mesh>
    {/* the intake at the back */}
    <group position={[0, BAR.y, BAR.z0 + 0.02]} rotation={[0, 0, -a]}>{Array.from({length: 11}, (_, i) => <group key={i} rotation={[0, 0, (i / 11) * Math.PI * 2]}><mesh material={M(CREAM, 0.6, 0, {side: THREE.DoubleSide}, 'aff2-bk')} position={[0, BAR.r * 0.55, 0]} rotation={[0, 0.7, 0.35]}><planeGeometry args={[0.07, BAR.r * 0.72]} /></mesh></group>)}</group>
  </group>;
};

/** air out of the ring: straight white streaks from a to b, widening; nothing is drawn while k is 0 */
export const Air: React.FC<{a: V3; b: V3; t: number; k: number; n?: number; r0?: number; r1?: number}> = ({a, b, t, k, n = 16, r0 = 0.018, r1 = 0.1}) => {
  if (k <= 0.02) return null; const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(), d = D.clone().normalize(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
  const m = once('aff2-air', () => new THREE.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false}));
  return <group position={a} quaternion={q}>{Array.from({length: n}, (_, i) => { const h = (j: number) => { const x = Math.sin((i + 1) * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); }; const u = (h(1) + t * (2.2 + h(2))) % 1; const an = h(3) * 6.283, rr = (r0 + (r1 - r0) * u) * (0.35 + 0.65 * h(4)); const len = L * 0.22 * Math.sin(Math.PI * u) * k;
    return <mesh key={i} position={[Math.cos(an) * rr, Math.sin(an) * rr, u * L]} material={m} userData={{noAO: true}}><boxGeometry args={[0.0032, 0.0032, len + 0.001]} /></mesh>; })}</group>; };
/** his fringe in the wind: slabs rooted on the hairline (head frame, cm); k 0 = not drawn, 1 = blown up and back, fluttering */
export const BlownHair: React.FC<{fr: THREE.Object3D; t: number; k: number; color?: string}> = ({fr, t, k, color = '#1A1513'}) => { if (k <= 0.02) return null; fr.updateWorldMatrix(true, false);
  return <group matrixAutoUpdate={false} matrix={fr.matrixWorld.clone()}>{Array.from({length: 9}, (_, i) => { const x = -10.5 + i * 2.6; const a = -0.15 - k * (0.75 + 0.3 * Math.sin(t * 31 + i * 1.9)); const len = 9 + (i % 3) * 2.5;
    return <group key={i} position={[x, 25.5, 10.5 - Math.abs(x) * 0.3]} rotation={[a, 0, -x * 0.03 + 0.12 * Math.sin(t * 23 + i)]}><mesh material={PM(color, 'hair')} position={[0, len / 2 * k, 0]} castShadow><boxGeometry args={[2.3, len * k, 1.4]} /></mesh></group>; })}</group>; };

// =====================================================================================================
// THE CUSTOMS: lettering for the shared van and bus stop (laid over them: the shared files stay as they are), barriers, the X-ray, the caliper
// =====================================================================================================
/** a printed sheet that glows with its own picture: a plain white glow turns the black ink grey */
const glowing = (m: THREE.MeshLambertMaterial) => { m.emissiveMap = m.map; return m; };
const sign = (key: string, w: number, h: number, bg: string, fg: string, lines: [string, number, number][], edge?: string) => once('aff2-' + key, () => glowing(new THREE.MeshLambertMaterial({emissive: '#FFFFFF', emissiveIntensity: 0.25, side: THREE.DoubleSide, map: tex('aff2-' + key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (edge) { g.strokeStyle = edge; g.lineWidth = h * 0.045; g.strokeRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08); } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([x, px, y]) => { g.font = F(700, px); g.fillText(x, w / 2, y); }); })})));
/** over both sides of EP1's Van (same position / yaw) */
export const VanSkin: React.FC<{position: V3; yaw: number}> = ({position, yaw}) => { const m = once('aff2-van', () => new THREE.MeshStandardMaterial({roughness: 0.5, map: tex('aff2-van', 1024, 330, (g) => { g.fillStyle = '#F2F0E6'; g.fillRect(0, 0, 1024, 330); g.fillStyle = '#1F5A60'; g.fillRect(0, 165, 1024, 165); g.fillStyle = '#D8B24A'; g.fillRect(0, 158, 1024, 9);
    g.fillStyle = '#FFFFFF'; g.font = F(700, 84); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ศุลกากร', 512, 220); })}));
  return <group position={position} rotation={[0, yaw, 0]}>{[1, -1].map((s) => <mesh key={s} position={[0, 1.05, s * 0.981]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={m}><planeGeometry args={[4.8, 1.55]} /></mesh>)}</group>; };
export const StopSkin: React.FC<{position: V3}> = ({position: [x, y, z]}) => <mesh position={[x + 2, y + 2.4, z + 0.158]} material={sign('stop', 512, 320, '#1D5C9E', '#F4F6F8', [['ป้าย', 110, 105], ['รถเมล์', 120, 215]], '#F4F6F8')}><planeGeometry args={[0.8, 0.5]} /></mesh>;
export const Barrier: React.FC<{position: V3; yaw?: number; k?: number}> = ({position, yaw = 0, k = 1}) => { const m = once('aff2-bar', () => new THREE.MeshLambertMaterial({side: THREE.DoubleSide, map: tex('aff2-bar', 512, 128, (g) => { g.fillStyle = '#F4F1E6'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#C6322B'; for (let i = -1; i < 6; i++) { g.beginPath(); g.moveTo(i * 110, 128); g.lineTo(i * 110 + 55, 128); g.lineTo(i * 110 + 105, 0); g.lineTo(i * 110 + 50, 0); g.fill(); } })})); const leg = PM('#3A3E42', 'aff2-leg');
  return <group position={[position[0], position[1] + 1.6 * (1 - k), position[2]]} rotation={[0, yaw, 0]}><mesh position={[0, 0.62, 0]} material={m} castShadow><boxGeometry args={[0.95, 0.2, 0.03]} /></mesh>{[-0.4, 0.4].map((x) => [-1, 1].map((s) => <mesh key={x + ':' + s} position={[x, 0.36, s * 0.1]} rotation={[s * -0.26, 0, 0]} material={leg} castShadow><boxGeometry args={[0.04, 0.76, 0.04]} /></mesh>))}</group>; };

/** the X-ray on the road. Origin = floor, centre of the tunnel; the belt runs along +x (top BELT, z ±0.27) and the tunnel is x ±TUN. */
export const BELT = 0.78, TUN = 0.45;
export const XRay: React.FC<{position: V3; t: number; run: number; beam: number; lift?: number}> = ({position, t, run, beam, lift = 0}) => { const steel = PM('#C9CDCB', 'aff2-xs', 0.03), teal = PM('#1F5A60', 'aff2-xt', 0.03), dk = PM('#2B2F33', 'aff2-xd'), flap = M('#23262A', 0.9, 0, {side: THREE.DoubleSide}, 'aff2-flap');
  return <group position={position}>
    <mesh position={[0, BELT - 0.06, 0]} material={steel} castShadow receiveShadow><boxGeometry args={[3.2, 0.1, 0.66]} /></mesh><mesh position={[0, BELT - 0.006, 0]} material={dk} receiveShadow><boxGeometry args={[3.16, 0.012, 0.54]} /></mesh>
    {Array.from({length: 13}, (_, i) => { const x = ((i * 0.25 + run) % 3.12 + 3.12) % 3.12 - 1.56; return <mesh key={i} position={[x, BELT + 0.0008, 0]} rotation={[-HP, 0, 0]} material={PM('#4A5056', 'aff2-slat')}><planeGeometry args={[0.02, 0.52]} /></mesh>; })}
    {[-1.4, 1.4].map((x) => [-0.26, 0.26].map((z) => <mesh key={x + ':' + z} position={[x, (BELT - 0.1) / 2, z]} material={dk} castShadow><boxGeometry args={[0.07, BELT - 0.1, 0.07]} /></mesh>))}
    <mesh position={[0, BELT / 2 - 0.06, 0]} material={teal} castShadow><boxGeometry args={[TUN * 2, BELT - 0.14, 0.8]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[0, BELT + 0.21, s * 0.35]} material={steel} castShadow receiveShadow><boxGeometry args={[TUN * 2, 0.44, 0.1]} /></mesh>)}<mesh position={[0, BELT + 0.47, 0]} material={steel} castShadow receiveShadow><boxGeometry args={[TUN * 2, 0.1, 0.8]} /></mesh>
    <mesh position={[0, BELT + 0.2, 0]} material={MB(beam > 0.5 ? '#7FE3D2' : '#101416', 'aff2-in')}><boxGeometry args={[TUN * 1.5, 0.4, 0.58]} /></mesh>
    {[-1, 1].map((s) => Array.from({length: 6}, (_, i) => <group key={s + ':' + i} position={[s * (TUN - 0.01), BELT + 0.42, -0.25 + i * 0.1]} rotation={[0, 0, s * (0.05 + 0.07 * Math.abs(Math.sin(t * 6 + i)) * (run > 0 ? 1 : 0) + (s > 0 ? lift * 1.5 : 0))]}><mesh position={[0, -0.2, 0]} rotation={[0, HP, 0]} material={flap}><planeGeometry args={[0.094, 0.4]} /></mesh></group>))}
    <mesh position={[0, BELT + 0.24, 0.402]} material={sign('xray', 768, 256, '#1F5A60', '#FFFFFF', [['เอกซเรย์', 150, 136]], '#D8B24A')}><planeGeometry args={[0.72, 0.24]} /></mesh>
    <mesh position={[0.3, BELT + 0.56, 0.2]} material={MB(beam > 0 && Math.floor(t * 8) % 2 ? '#FF4A3A' : '#6E211B', 'aff2-lamp')}><cylinderGeometry args={[0.045, 0.05, 0.09, 14]} /></mesh>
    {beam > 0 && <pointLight position={[0, BELT + 0.25, 0.7]} color="#7FE3D2" intensity={1.2 * beam} distance={2} decay={1.5} />}
  </group>; };
export const GreyTray: React.FC<{position: V3}> = ({position}) => { const m = PM('#9AA4A8', 'aff2-tray', 0.03); return <group position={position}><mesh position={[0, 0.006, 0]} material={m} receiveShadow castShadow><boxGeometry args={[0.46, 0.012, 0.36]} /></mesh>{[[0, 0.18, 0.46, 0.012], [0, -0.18, 0.46, 0.012], [0.23, 0, 0.012, 0.36], [-0.23, 0, 0.012, 0.36]].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.025, z]} material={m} castShadow><boxGeometry args={[w, 0.05, d]} /></mesh>)}</group>; };
/** the customs officers' theory: a big fan must be inside. A drawing, not the product. */
export const Theory: React.FC<{position: V3; rotation?: V3}> = ({position, rotation}) => <mesh position={position} rotation={rotation} castShadow material={once('aff2-theory', () => glowing(new THREE.MeshLambertMaterial({side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveIntensity: 0.12, map: tex('aff2-theory', 512, 640, (g) => { g.fillStyle = '#F7F3E6'; g.fillRect(0, 0, 512, 640); g.strokeStyle = '#B5302A'; g.lineWidth = 16; g.strokeRect(12, 12, 488, 616);
  g.fillStyle = '#B5302A'; g.textAlign = 'center'; g.font = F(700, 92); g.fillText('ตัวใหญ่ ?', 256, 118); g.strokeStyle = '#2A2E33'; g.lineWidth = 11; g.setLineDash([26, 16]); g.beginPath(); g.arc(256, 320, 158, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(256, 320, 30, 0, 7); g.stroke();
  for (let i = 0; i < 3; i++) { g.save(); g.translate(256, 320); g.rotate(i * 2.094); g.beginPath(); g.ellipse(0, -88, 34, 56, 0.3, 0, 7); g.stroke(); g.restore(); } g.beginPath(); g.moveTo(256, 480); g.lineTo(256, 570); g.moveTo(160, 585); g.lineTo(352, 585); g.stroke(); })})))}><planeGeometry args={[0.42, 0.525]} /></mesh>;
/** the X-ray picture: the tray, and in it only the fan (its outline, motor and battery). `k` 0…1 = how much of the picture has come up */
const xrayTex = (done: boolean) => tex('aff2-xpic' + done, 900, 1100, (g) => { g.fillStyle = '#EAF4F2'; g.fillRect(0, 0, 900, 1100); g.strokeStyle = 'rgba(60,120,150,0.35)'; g.lineWidth = 14; g.strokeRect(70, 150, 760, 700); g.save(); g.translate(450, 520);
  g.globalAlpha = 0.85; g.fillStyle = '#E9A35A'; g.beginPath(); (g as any).roundRect(-62, -20, 150, 190, 22); g.fill(); g.fillStyle = '#EBB272'; g.beginPath(); (g as any).roundRect(-100, -150, 200, 135, 20); g.fill(); g.fillStyle = '#2E6FA8'; g.fillRect(-100, -150, 26, 135); g.fillStyle = '#3E7F5A'; g.fillRect(-30, 25, 84, 120); g.fillStyle = '#27507E'; g.fillRect(-40, -108, 92, 50); for (let i = 0; i < 4; i++) g.fillRect(-66 + i * 10, -140, 4, 114); g.fillRect(-52, 0, 10, 150); g.restore();
  g.fillStyle = '#12383C'; g.fillRect(0, 0, 900, 285); g.fillRect(0, 900, 900, 200); g.fillStyle = '#9FF0E0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(700, 60); /* words low in the bar: TikTok's search box covers its top */ if (!done) g.fillText('ภาพเอกซเรย์', 450, 210); else { g.fillStyle = '#B5302A'; g.fillRect(0, 0, 900, 285); g.fillStyle = '#FFFFFF'; g.font = F(700, 112); g.fillText('ไม่พบตัวใหญ่', 450, 210); g.strokeStyle = '#D33A2E'; g.lineWidth = 12; g.beginPath(); g.ellipse(450, 530, 190, 225, 0, 0, 7); g.stroke(); } });
export const Monitor: React.FC<{position: V3; rotation?: V3; k: number; done: boolean}> = ({position, rotation, k, done}) => { const m = once('aff2-mon' + done, () => new THREE.MeshBasicMaterial({map: xrayTex(done), toneMapped: false})); const W = 0.45, H = 0.55;
  return <group position={position} rotation={rotation}><mesh position={[0, 0, -0.025]} material={PM('#23282C', 'aff2-mn')} castShadow><boxGeometry args={[W + 0.05, H + 0.05, 0.05]} /></mesh><mesh position={[0, 0, 0.002]} material={m}><planeGeometry args={[W, H]} /></mesh>
    {k < 1 && <><mesh position={[W / 2 * k, 0, 0.004]} material={MB('#0D2225', 'aff2-mc')}><planeGeometry args={[W * (1 - k), H]} /></mesh><mesh position={[-W / 2 + W * k, 0, 0.006]} material={MB('#9FF0E0', 'aff2-ml')}><planeGeometry args={[0.008, H]} /></mesh></>}
    <mesh position={[0, -H / 2 - 0.16, -0.03]} material={PM('#23282C', 'aff2-mn')}><boxGeometry args={[0.06, 0.28, 0.04]} /></mesh></group>; };
/** a standing caliper beside the fan (origin = the fan's base). `gap` = jaw opening in metres; `read` = the gap on the display (whole frames, so the digits do not smear) */
export const Caliper: React.FC<{position: V3; gap: number; read: number}> = ({position, gap, read}) => { const st = M('#D3D7DA', 0.35, 0.1, lit('#D3D7DA', 0.12), 'aff2-cal'), dk = PM('#23282C', 'aff2-cd'); const v = (read * 100).toFixed(1); const x = 0.07;
  const lcd = once('aff2-lcd' + v, () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('aff2-lcd' + v, 384, 176, (g) => { g.fillStyle = '#C9D8B8'; g.fillRect(0, 0, 384, 176); g.fillStyle = '#16201A'; g.textBaseline = 'middle'; g.textAlign = 'right'; g.font = F(700, 136); g.fillText(v, 244, 96); g.textAlign = 'left'; g.font = F(700, 62); g.fillText('ซม.', 258, 112); })}));
  return <group position={position}><mesh position={[x, 0.11, -0.01]} material={st} castShadow><boxGeometry args={[0.022, 0.25, 0.008]} /></mesh>{Array.from({length: 22}, (_, i) => <mesh key={i} position={[x + (i % 5 ? 0.006 : 0.003), i * 0.01, -0.0055]} material={dk}><planeGeometry args={[i % 5 ? 0.008 : 0.014, 0.0012]} /></mesh>)}
    <mesh position={[0.03, -0.003, 0]} material={st} castShadow><boxGeometry args={[0.13, 0.006, 0.05]} /></mesh><mesh position={[0.005, gap + 0.004, 0]} material={st} castShadow><boxGeometry args={[0.08, 0.008, 0.03]} /></mesh>
    <mesh position={[x + 0.01, gap + 0.004, 0.004]} material={dk} castShadow><boxGeometry args={[0.083, 0.045, 0.018]} /></mesh><mesh position={[x + 0.01, gap + 0.004, 0.0135]} material={lcd}><planeGeometry args={[0.0736, 0.0336]} /></mesh></group>; };

// =====================================================================================================
// THE COURT and the end: exhibit stand, bail sheet (a stamp, no figure: selling rule 13), the order page (photo + basket, nothing else), the parcel
// =====================================================================================================
export const Plinth: React.FC<{position: V3; h: number}> = ({position, h}) => <group position={position}><mesh position={[0, h / 2, 0]} material={PM('#7C1F27', 'aff2-pl')} castShadow receiveShadow><boxGeometry args={[0.17, h, 0.14]} /></mesh><mesh position={[0, h / 2, 0.0715]} material={sign('exh', 320, 200, '#F2C230', '#1E1E1E', [['จำเลย', 100, 108]], '#1E1E1E')}><planeGeometry args={[0.125, 0.078]} /></mesh></group>;
export const Bail: React.FC<{position: V3; rotation?: V3; k: number; s?: number}> = ({position, rotation, k, s = 1}) => { const m = once('aff2-bail', () => glowing(new THREE.MeshLambertMaterial({side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveIntensity: 0.35, map: tex('aff2-bail', 512, 680, (g) => { g.fillStyle = '#FBFAF3'; g.fillRect(0, 0, 512, 680); g.strokeStyle = '#7A4526'; g.lineWidth = 10; g.strokeRect(14, 14, 484, 652); g.fillStyle = '#26262A'; g.textAlign = 'center'; g.font = F(700, 84); g.fillText('ใบประกัน', 256, 122); g.fillRect(50, 152, 412, 5); g.font = F(600, 54); g.fillText('พัดลมจิ๋ว 1 ตัว', 256, 238); g.fillText('ราคาประกัน', 256, 320); })})));
  const st = once('aff2-stamp', () => new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, depthWrite: false, map: tex('aff2-stamp', 512, 300, (g) => { g.clearRect(0, 0, 512, 300); g.strokeStyle = '#C6232B'; g.fillStyle = '#C6232B'; g.lineWidth = 20; g.strokeRect(16, 16, 480, 268); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(700, 158); g.fillText('ถูกมาก', 256, 158); })}));
  return <group position={position} rotation={rotation} scale={s}><mesh material={m} castShadow><planeGeometry args={[0.2, 0.2656]} /></mesh>{k > 0 && <mesh position={[0, -0.062, 0.002 + 0.06 * Math.max(0, 1 - k)]} rotation={[0, 0, 0.12]} scale={1 + 0.9 * Math.max(0, 1 - k)} material={st}><planeGeometry args={[0.165, 0.0967]} /></mesh>}</group>; };
export const OrderPhone: React.FC<{position: V3; quaternion: THREE.Quaternion; hit: number}> = ({position, quaternion, hit}) => { const W = 0.085, H = 0.172; const b = once('aff2-basket', () => new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, map: tex('aff2-basket', 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#F08A24'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.strokeStyle = '#FFFFFF'; g.lineWidth = 15; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 112); g.lineTo(198, 112); g.lineTo(178, 188); g.lineTo(78, 188); g.closePath(); g.moveTo(92, 110); g.lineTo(116, 62); g.moveTo(164, 110); g.lineTo(140, 62); g.moveTo(108, 134); g.lineTo(112, 166); g.moveTo(148, 134); g.lineTo(144, 166); g.stroke(); })}));
  return <group position={position} quaternion={quaternion}><mesh castShadow material={PM('#1B232C', 'aff2-ph')}><boxGeometry args={[W, H, 0.011]} /></mesh><mesh position={[0, 0, 0.006]} material={MB('#F7F5F0', 'aff2-scr')}><planeGeometry args={[W - 0.007, H - 0.007]} /></mesh>
    <mesh position={[0, 0.025, 0.0066]} material={once('aff2-pp', () => new THREE.MeshBasicMaterial({map: cache.get('photo')!, toneMapped: false}))}><planeGeometry args={[0.054, 0.1058]} /></mesh>
    <mesh position={[0, -0.057, 0.0068]} scale={1 + 0.35 * hit} material={b}><planeGeometry args={[0.036, 0.036]} /></mesh></group>; };
export const Parcel: React.FC<{position: V3; yaw?: number}> = ({position, yaw = 0}) => { const k = PM('#B48A5C', 'aff2-pc'); return <group position={position} rotation={[0, yaw, 0]}>{[[0, 0.004, 0, 0.2, 0.008, 0.16], [0.1, 0.05, 0, 0.006, 0.1, 0.16], [-0.1, 0.05, 0, 0.006, 0.1, 0.16], [0, 0.05, 0.08, 0.2, 0.1, 0.006], [0, 0.05, -0.08, 0.2, 0.1, 0.006]].map(([x, y, z, a, b, c], i) => <mesh key={i} position={[x, y, z]} material={k} castShadow receiveShadow><boxGeometry args={[a, b, c]} /></mesh>)}{[-1, 1].map((s) => <mesh key={s} position={[s * 0.135, 0.085, 0]} rotation={[0, 0, s * -0.4]} material={k} castShadow><boxGeometry args={[0.08, 0.005, 0.155]} /></mesh>)}</group>; };
void useMemo;
