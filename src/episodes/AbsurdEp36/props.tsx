import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';

/** EP36 คดีการ์ดขูด — the new things only: the scratch card (photos of the real product: picture side + the side with the white box),
 *  the grey scratch sticker and its 2×5 sheet, handwriting under the sticker, a one-baht coin, a pen, the kitchen ceiling with four
 *  rappel hatches, a rope, the press-conference room (backdrop, clothed table, evidence board), and a sink with a pile of dishes + an apron.
 *  The card has no face; it only does what it does: the sticker hides what was written until someone scratches it. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const HP = Math.PI / 2;

// ---- photo textures from public/absurd-cases/ep36/ (cropped from the shop listing Nox sent, no app overlay)
const PHOTOS = ['front', 'back'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-cases/ep36/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('ep36 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
const photo = (n: string) => once('ph-' + n, () => new THREE.MeshLambertMaterial({map: cache.get(n)!}));

// =====================================================================================================
// THE CARD. Drawn ~1.6× the size of a bank card so the print reads in the cast's hands (EP35 did the same with the pack); the real
// size is not on the listing. Origin = its centre; the picture side faces local +z and the side with the white box faces −z; `flip` turns
// it about its own vertical axis (π = the box side to +z). Lying on a table: rotation [−π/2, 0, yaw] puts +z up and the card's top away
// from a lens on the +z side. Corners are rounded in the geometry (the crops carry the listing's green background in their corners).
// =====================================================================================================
export const CARD = {w: 0.15, h: 0.0906, t: 0.0016, r: 0.008};
/** the white box and the sticker over it, on the box side (fractions measured on the photo) */
export const STK = {w: CARD.w * 0.675, h: CARD.h * 0.37, y: CARD.h * 0.005};
let geos: {face: THREE.ShapeGeometry; body: THREE.ExtrudeGeometry} | null = null;
const cardGeo = () => { if (geos) return geos;
  const {w, h, r, t} = CARD; const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const face = new THREE.ShapeGeometry(s, 6); const p = face.attributes.position, uv = face.attributes.uv; const IN = 0.014;
  for (let i = 0; i < p.count; i++) uv.setXY(i, IN + (1 - 2 * IN) * (p.getX(i) / w + 0.5), IN + (1 - 2 * IN) * (p.getY(i) / h + 0.5));
  const body = new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false, curveSegments: 6}); body.translate(0, 0, -t / 2);
  return (geos = {face, body}); };
/** handwriting (blue ballpoint) for the white box; `ink` 0..1 = how much is written so far (left to right) */
const hwMat = (text: string, ink: number) => { const st = Math.round(Math.min(1, Math.max(0, ink)) * 10);
  return once(`hw-${text}-${st}`, () => new THREE.MeshBasicMaterial({transparent: true, toneMapped: false, map: tex(`ep36-hw-${text}-${st}`, 640, 200, (g) => {
    g.clearRect(0, 0, 640, 200); g.save(); g.beginPath(); g.rect(0, 0, 640 * st / 10, 200); g.clip();
    g.translate(320, 104); g.rotate(-0.035); g.fillStyle = '#1B3FA6'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = 96; g.font = F(600, px); while (g.measureText(text).width > 590 && px > 30) { px -= 4; g.font = F(600, px); } g.fillText(text, 0, 0); g.restore(); })})); };
const SC_N = 12;
/** the grey scratch-off sticker; `scratch` 0..1 clears it in zig-zag strokes from the left (what a coin does) */
const stkMat = (scratch: number) => { const st = Math.round(Math.min(1, Math.max(0, scratch)) * SC_N);
  return once(`stk-${st}`, () => new THREE.MeshStandardMaterial({transparent: true, alphaTest: 0.35, roughness: 0.5, metalness: 0.25, side: THREE.DoubleSide, map: tex(`ep36-stk-${st}`, 512, 168, (g) => {
    g.clearRect(0, 0, 512, 168); g.fillStyle = '#9A9DA0'; g.beginPath(); (g as any).roundRect(2, 2, 508, 164, 10); g.fill();
    for (let i = 0; i < 900; i++) { g.fillStyle = hash(i) > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(40,44,48,0.10)'; g.fillRect(hash(i + 0.3) * 512, hash(i + 0.7) * 168, 2, 2); }
    if (!st) return;
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#000';
    const x1 = 512 * st / SC_N; const n = Math.max(2, Math.round(st * 2.2));
    g.lineWidth = st >= SC_N ? 64 : 46; g.beginPath(); g.moveTo(-10, 60);
    for (let i = 1; i <= n; i++) g.lineTo(-10 + (x1 + 20) * i / n + (hash(i * 3.1) - 0.5) * 14, i % 2 ? 132 - hash(i) * 14 : 34 + hash(i + 5) * 14);
    g.stroke();
    if (st >= SC_N) { g.lineWidth = 40; g.beginPath(); g.moveTo(20, 84); g.lineTo(492, 84); g.stroke(); } })})); };
export const Card: React.FC<{position: V3; rotation?: V3; quaternion?: THREE.Quaternion; flip?: number; text?: string; ink?: number; sticker?: boolean; scratch?: number; s?: number}> =
  ({position, rotation = [0, 0, 0], quaternion, flip = 0, text, ink = 1, sticker, scratch = 0, s = 1}) => {
  const g = cardGeo(); const e = CARD.t / 2 + 0.0003; const rot = quaternion ? {quaternion} : {rotation};
  return <group position={position} {...(rot as any)} scale={s}><group rotation={[0, flip, 0]}>
    <mesh geometry={g.body} material={MB('#F4F1EA', 'ep36-edge')} castShadow />
    <mesh geometry={g.face} position={[0, 0, e]} material={photo('front')} />
    <group rotation={[0, Math.PI, 0]} position={[0, 0, -e]}>
      <mesh geometry={g.face} material={photo('back')} />
      {text && ink > 0.04 && <mesh position={[0, STK.y, 0.0003]} material={hwMat(text, ink)}><planeGeometry args={[STK.w * 0.92, STK.w * 0.92 * 200 / 640]} /></mesh>}
      {sticker && <mesh position={[0, STK.y, 0.0007]} material={stkMat(scratch)}><planeGeometry args={[STK.w, STK.h]} /></mesh>}
    </group>
  </group></group>; };
/** one loose sticker (grey both sides); origin = its centre, flat in local xy */
export const Sticker: React.FC<{position: V3; rotation?: V3; quaternion?: THREE.Quaternion}> = ({position, rotation = [0, 0, 0], quaternion}) =>
  <mesh position={position} {...((quaternion ? {quaternion} : {rotation}) as any)} material={stkMat(0)}><planeGeometry args={[STK.w, STK.h]} /></mesh>;
/** the sticker sheet: 2 × 5 on a white backing, lying flat (top away from a +z lens). `left[i]` = sticker i is still on the sheet (row-major from the top-left) */
export const SHEET = {w: STK.w * 2 + 0.018, d: STK.h * 5 + 0.03};
export const sheetSlot = (i: number): V3 => [(i % 2 - 0.5) * (STK.w + 0.006), 0.0012, (Math.floor(i / 2) - 2) * (STK.h + 0.004)];
export const Sheet: React.FC<{position: V3; yaw?: number; left: boolean[]}> = ({position, yaw = 0, left}) => <group position={position} rotation={[0, yaw, 0]}>
  <mesh position={[0, 0.0005, 0]} rotation={[-HP, 0, 0]} material={MB('#F1EFEA', 'ep36-sheet')}><planeGeometry args={[SHEET.w, SHEET.d]} /></mesh>
  {Array.from({length: 10}, (_, i) => { const p = sheetSlot(i);
    return left[i] ? <mesh key={i} position={p} rotation={[-HP, 0, 0]} material={stkMat(0)}><planeGeometry args={[STK.w, STK.h]} /></mesh>
      : <mesh key={i} position={[p[0], 0.0008, p[2]]} rotation={[-HP, 0, 0]} material={MB('#E2DFD8', 'ep36-sheet0')}><planeGeometry args={[STK.w, STK.h]} /></mesh>; })}
</group>;
/** a one-baht coin (silver), 1.6× like the card; flat in local xy, origin = centre */
export const COIN_R = 0.016;
export const Baht: React.FC<{position: V3; rotation?: V3; quaternion?: THREE.Quaternion}> = ({position, rotation = [0, 0, 0], quaternion}) =>
  <group position={position} {...((quaternion ? {quaternion} : {rotation}) as any)}>
    <mesh rotation={[HP, 0, 0]} material={M('#C9CDD2', 0.28, 0.85, {}, 'ep36-coin')} castShadow><cylinderGeometry args={[COIN_R, COIN_R, 0.003, 18]} /></mesh>
    {[1, -1].map((s) => <mesh key={s} position={[0, 0, s * 0.0017]} rotation={[0, 0, 0]} material={M('#AEB3B9', 0.4, 0.8, {}, 'ep36-coin2')}><ringGeometry args={[COIN_R * 0.55, COIN_R * 0.7, 16]} /></mesh>)}
  </group>;
/** a ballpoint pen: origin = the grip, local +z runs to the tip */
export const Pen: React.FC<{position: V3; quaternion?: THREE.Quaternion; rotation?: V3}> = ({position, quaternion, rotation = [0, 0, 0]}) =>
  <group position={position} {...((quaternion ? {quaternion} : {rotation}) as any)}>
    <mesh position={[0, 0, -0.03]} rotation={[HP, 0, 0]} material={M('#1D4FB8', 0.35, 0.1, {}, 'ep36-pen')} castShadow><cylinderGeometry args={[0.0055, 0.0055, 0.13, 8]} /></mesh>
    <mesh position={[0, 0, 0.045]} rotation={[HP, 0, 0]} material={M('#D8DCE0', 0.3, 0.7, {}, 'ep36-pen2')}><cylinderGeometry args={[0.0012, 0.0055, 0.022, 8]} /></mesh>
    <mesh position={[0, 0, -0.098]} rotation={[HP, 0, 0]} material={M('#12357E', 0.4, 0.1, {}, 'ep36-pen3')}><cylinderGeometry args={[0.006, 0.006, 0.012, 8]} /></mesh>
  </group>;

// =====================================================================================================
// THE KITCHEN CEILING (the EP4 kitchen has none): a plane at 2.8 with four square hatches; at `t0` each panel breaks and falls.
// =====================================================================================================
export const CEIL = 2.8;
export const Ceiling: React.FC<{holes: V3[]; t: number; t0: number}> = ({holes, t, t0}) => { const dt = t - t0;
  return <group>
    <mesh position={[0, CEIL, 0.4]} rotation={[HP, 0, 0]} material={PM('#D8D2C6', 'ep36-ceil', 0.03)}><planeGeometry args={[4.6, 5]} /></mesh>
    {holes.map((h, i) => <group key={i} position={[h[0], CEIL - 0.004, h[2]]}>
      {dt > i * 0.04 && <><mesh rotation={[HP, 0, 0]} material={MB('#0D1014', 'ep36-hole')}><planeGeometry args={[0.72, 0.72]} /></mesh>
        <mesh rotation={[HP, 0, 0]} position={[0, -0.002, 0]} material={MB('#8A8478', 'ep36-rim')}><ringGeometry args={[0.5, 0.56, 4, 1, Math.PI / 4]} /></mesh></>}
      {dt > i * 0.04 && dt < 1.4 && Array.from({length: 5}, (_, k) => { const u = dt - i * 0.04; const a = k * 1.9 + i;
        return <mesh key={k} position={[Math.cos(a) * 0.25 * (1 + u), -4.9 * u * u - 0.02, Math.sin(a) * 0.25 * (1 + u)]} rotation={[u * 5 + k, u * 3, k]} material={PM('#D8D2C6', 'ep36-ceil', 0.03)} castShadow>
          <boxGeometry args={[0.2 + 0.1 * hash(k + i), 0.015, 0.16 + 0.1 * hash(k * 2 + i)]} /></mesh>; })}
    </group>)}
  </group>; };
/** a straight line of rope from a to b */
export const Line: React.FC<{a: V3; b: V3; r?: number; color?: string}> = ({a, b, r = 0.012, color = '#20242A'}) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} material={M(color, 0.8, 0, {}, 'ep36-rope')}><cylinderGeometry args={[r, r, l, 6]} /></mesh>; };

// =====================================================================================================
// THE PRESS ROOM (police press conference): carpet, a wall with the printed backdrop, a long table under a blue cloth, and at its front
// edge a slanted evidence board with 20 slots (2 × 10) that faces the lens. Table: x ±1.3, z −0.4…0.4, top PT.h.
// =====================================================================================================
export const PT = {w: 2.6, d: 0.8, h: 0.78};
export const BOARD = {y: PT.h + 0.17, z: 0.24, tilt: -0.62, dx: 0.21, dy: 0.125};
/** slot i (0–19) on the board: its world position and the rotation that lays a card on the slanted face, picture side out */
export const boardSlot = (i: number): {p: V3; r: V3} => { const c = i % 10 - 4.5, r = Math.floor(i / 10) === 0 ? 0.5 : -0.5; const cs = Math.cos(BOARD.tilt), sn = Math.sin(BOARD.tilt);
  const ly = r * BOARD.dy, lz = 0.008; return {p: [c * BOARD.dx, BOARD.y + ly * cs - lz * sn, BOARD.z + ly * sn + lz * cs], r: [BOARD.tilt, 0, 0]}; };
export const PressRoom: React.FC<{t: number}> = () => {
  const bd = once('press-bd', () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('ep36-backdrop', 1024, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#16356F'); gr.addColorStop(1, '#0E2450'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#F2C230'; g.fillRect(0, 150, 1024, 8); g.fillRect(0, 372, 1024, 8);
    g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(800, 96); g.fillText('แถลงผลการจับกุม', 512, 82);
    g.fillStyle = '#F2C230'; g.font = F(800, 120); g.fillText('คดีการ์ดขูด', 512, 262);
    g.fillStyle = '#FFFFFF'; g.font = F(600, 62); g.fillText('ของกลาง การ์ด 20 ใบ · สติกเกอร์ขูด 20 แผ่น', 512, 444); })}));
  const cloth = M('#1F3F7A', 0.9, 0, {}, 'ep36-cloth'), top = M('#274C8E', 0.9, 0, {}, 'ep36-cloth2');
  return <group>
    <mesh receiveShadow rotation={[-HP, 0, 0]} material={PM('#5B6068', 'ep36-carpet', 0.04)}><planeGeometry args={[9, 7]} /></mesh>
    <mesh position={[0, 1.6, -1.75]} material={PM('#C9CCD0', 'ep36-pwall', 0.03)} receiveShadow><planeGeometry args={[9, 3.2]} /></mesh>
    <mesh position={[0, 1.78, -1.73]} material={bd}><planeGeometry args={[3.4, 1.7]} /></mesh>
    {[-1.78, 1.78].map((x) => <mesh key={x} position={[x, 1.25, -1.7]} material={M('#3A3F46', 0.5, 0.5, {}, 'ep36-truss')} castShadow><boxGeometry args={[0.06, 2.5, 0.06]} /></mesh>)}
    <mesh position={[0, PT.h / 2, 0]} material={cloth} castShadow receiveShadow><boxGeometry args={[PT.w, PT.h, PT.d]} /></mesh>
    <mesh position={[0, PT.h + 0.002, 0]} rotation={[-HP, 0, 0]} material={top}><planeGeometry args={[PT.w, PT.d]} /></mesh>
    {/* the evidence board: a slanted panel, its foot on the front of the table */}
    <mesh position={[0, BOARD.y, BOARD.z]} rotation={[BOARD.tilt, 0, 0]} material={M('#23262B', 0.85, 0, {}, 'ep36-board')} castShadow><boxGeometry args={[2.2, 0.3, 0.012]} /></mesh>
    <mesh position={[0, PT.h + 0.09, BOARD.z - 0.1]} material={M('#23262B', 0.85, 0, {}, 'ep36-board')}><boxGeometry args={[2.2, 0.18, 0.012]} /></mesh>
    <pointLight position={[0, 2.6, 1.6]} color="#FFF6E6" intensity={2.6} distance={8} decay={1.2} /><hemisphereLight args={['#F4F6FA', '#6A6E76', 0.85]} />
    <directionalLight position={[1.5, 3.2, 3]} color="#FFFFFF" intensity={0.7} />
  </group>; };

// =====================================================================================================
// THE STATION PANTRY: a sink counter that faces the lens (he stands BEHIND it, at z −0.95, so his face reads), a tiled wall behind him at
// z −1.5. Counter top SINK.h, x ±0.85, z −0.6…0; basin in the middle, the tap on its −x side, a tower of dirty plates at +x.
// =====================================================================================================
export const SINK = {h: 0.9, basin: [-0.05, 0.9, -0.3] as V3, pile: [0.56, 0.9, -0.34] as V3, card: [-0.5, 0.9, -0.1] as V3};
export const Pantry: React.FC<{t: number; plates?: number}> = ({t, plates = 16}) => {
  const tile = once('pantry-tile', () => new THREE.MeshLambertMaterial({map: tex('ep36-tile', 256, 256, (g) => { g.fillStyle = '#E4ECEF'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#B9C6CC'; g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }, [6, 4])}));
  const steel = M('#B9C0C6', 0.3, 0.75, {}, 'ep36-steel'), wood = PM('#6C7A84', 'ep36-pcount', 0.03);
  return <group>
    <mesh receiveShadow rotation={[-HP, 0, 0]} material={PM('#7C8288', 'ep36-pfloor', 0.04)}><planeGeometry args={[7, 7]} /></mesh>
    <mesh position={[0, 1.5, -1.5]} material={tile}><planeGeometry args={[7, 3]} /></mesh>
    <mesh position={[0, SINK.h / 2 - 0.02, -0.3]} material={wood} castShadow><boxGeometry args={[1.7, SINK.h - 0.04, 0.6]} /></mesh>
    <mesh position={[0, SINK.h - 0.02, -0.3]} material={steel} receiveShadow><boxGeometry args={[1.74, 0.04, 0.64]} /></mesh>
    <mesh position={[SINK.basin[0], SINK.h + 0.001, -0.3]} rotation={[-HP, 0, 0]} material={MB('#5E6A72', 'ep36-basin')}><planeGeometry args={[0.6, 0.42]} /></mesh>
    <mesh position={[SINK.basin[0], SINK.h + 0.003, -0.3]} rotation={[-HP, 0, 0]} material={MB('#CFE6EE', 'ep36-water')}><planeGeometry args={[0.54, 0.36]} /></mesh>
    {Array.from({length: 18}, (_, i) => <mesh key={i} position={[SINK.basin[0] + (hash(i) - 0.5) * 0.46, SINK.h + 0.014 + 0.012 * Math.sin(t * 3 + i), -0.3 + (hash(i + 9) - 0.5) * 0.3]} scale={0.018 + 0.024 * hash(i + 3)} material={MB('#FFFFFF', 'ep36-foam')}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
    <mesh position={[SINK.basin[0] - 0.36, SINK.h + 0.12, -0.3]} material={steel} castShadow><cylinderGeometry args={[0.014, 0.014, 0.24, 8]} /></mesh>
    <mesh position={[SINK.basin[0] - 0.28, SINK.h + 0.24, -0.3]} rotation={[0, 0, HP]} material={steel}><cylinderGeometry args={[0.012, 0.012, 0.17, 8]} /></mesh>
    {Array.from({length: plates}, (_, i) => <mesh key={i} position={[SINK.pile[0] + 0.014 * Math.sin(i * 1.3), SINK.h + 0.012 + i * 0.022, SINK.pile[2] + 0.012 * Math.cos(i * 2.1)]} material={i % 3 === 1 ? MB('#E9E4D8', 'ep36-plate2') : MB('#F8F6F0', 'ep36-plate')} castShadow>
      <cylinderGeometry args={[0.115, 0.075, 0.018, 16]} /></mesh>)}
    {/* a bottle of dish soap: the card leans on it */}
    <mesh position={[SINK.card[0], SINK.h + 0.08, SINK.card[2] - 0.045]} material={M('#3FA66B', 0.4, 0, {}, 'ep36-soap')} castShadow><cylinderGeometry args={[0.03, 0.034, 0.16, 10]} /></mesh>
    <mesh position={[SINK.card[0], SINK.h + 0.175, SINK.card[2] - 0.045]} material={M('#F2F2EE', 0.4, 0, {}, 'ep36-soap2')}><cylinderGeometry args={[0.012, 0.014, 0.03, 8]} /></mesh>
    <pointLight position={[0.2, 2.4, 1.2]} color="#F4FAFF" intensity={2.4} distance={6} decay={1.2} /><hemisphereLight args={['#F4FAFF', '#70787E', 0.85]} />
    <directionalLight position={[1.5, 3, 3]} color="#FFFFFF" intensity={0.6} />
  </group>; };
/** an apron, hung in front of a standing body: origin = chest centre, facing local +z */
export const Apron: React.FC<{position: V3; yaw: number}> = ({position, yaw}) => <group position={position} rotation={[0, yaw, 0]}>
  <mesh position={[0, -0.22, 0.02]} material={M('#E86A8E', 0.8, 0, {}, 'ep36-apron')} castShadow><boxGeometry args={[0.46, 0.74, 0.02]} /></mesh>
  <mesh position={[0, 0.2, 0.02]} material={M('#E86A8E', 0.8, 0, {}, 'ep36-apron')}><boxGeometry args={[0.26, 0.22, 0.02]} /></mesh>
  <mesh position={[0, -0.28, 0.032]} material={MB('#FFFFFF', 'ep36-apron2')}><boxGeometry args={[0.2, 0.14, 0.004]} /></mesh>
</group>;
/** a soapy plate in the hands; origin = centre, lying in local xy */
export const WetPlate: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) => <group position={position} rotation={rotation}>
  <mesh rotation={[HP, 0, 0]} material={MB('#F8F6F0', 'ep36-plate')} castShadow><cylinderGeometry args={[0.115, 0.075, 0.018, 16]} /></mesh>
  {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.05 * Math.cos(i * 1.7), 0.05 * Math.sin(i * 1.7), 0.014]} scale={0.02 + 0.006 * i} material={MB('#FFFFFF', 'ep36-foam')}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
</group>;
/** grey flakes that fly off the sticker while a coin works on it; origin = the scratch point, k = seconds since the stroke began */
export const Flakes: React.FC<{position: V3; k: number; n?: number; seed?: number}> = ({position, k, n = 10, seed = 0}) => <>{Array.from({length: n}, (_, i) => { const u = (k * 1.6 + hash(i + seed)) % 1; const a = hash(i * 2.3 + seed) * 6.28;
  return <mesh key={i} position={[position[0] + Math.cos(a) * 0.05 * u, position[1] + 0.05 * u - 0.09 * u * u + 0.002, position[2] + Math.sin(a) * 0.05 * u]} rotation={[i, u * 6, i * 2]} material={MB('#8C9094', 'ep36-flake')}>
    <planeGeometry args={[0.006, 0.004]} /></mesh>; })}</>;
void [PM];
