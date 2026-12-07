import React, {useEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';

/** affiliate EP1 คดีทิชชู่ยกลัง — the new things only: the BeiBei pack (photos of the real product), the sheet (a ribbon between two points, so it
 *  can stand in the slot, be pulled, hang from a hand or lie on a cheek), a folded sheet standing as a "soldier" and 240 of them, the carton
 *  of twenty, the station yard, the count board and the receipt. The pack has no face; it only does what it does: one out, the next comes up. */
export type V3 = [number, number, number];
const HP = Math.PI / 2;

// ---- photo textures from public/absurd-affiliate/ep1/ (cropped from the listing Nox sent: product only, no app UI)
const PHOTOS = ['front', 'top', 'sheet'];
const cache = new Map<string, THREE.Texture>(); const loads = new Map<string, Promise<THREE.Texture>>();
const load = (n: string) => loads.get(n) ?? (loads.set(n, new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile(`absurd-affiliate/ep1/${n}.png`),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; cache.set(n, tx); ok(tx); }, undefined, bad))), loads.get(n)!);
/** load the photos before the canvas mounts (Episode waits on this): a texture that arrives late leaves a render worker's first frame white */
export const usePhotos = () => {
  const [ok, setOk] = useState(PHOTOS.every((n) => cache.has(n)));
  const [h] = useState(() => (ok ? null : delayRender('aff1 photos')));
  useEffect(() => { if (ok) return; Promise.all(PHOTOS.map(load)).then(() => { setOk(true); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return ok;
};
const mats = new Map<string, THREE.Material>();
const once = <T extends THREE.Material>(k: string, f: () => T) => (mats.get(k) ?? (mats.set(k, f()), mats.get(k))) as T;
const photo = (n: string) => once('ph-' + n, () => new THREE.MeshLambertMaterial({map: cache.get(n)!, emissive: '#FFFFFF', emissiveMap: cache.get(n)!, emissiveIntensity: 0.3}));   // the print keeps the listing's green in a warm room
const paper = () => once('paper', () => new THREE.MeshLambertMaterial({map: cache.get('sheet')!, side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveIntensity: 0.08}));

// =====================================================================================================
// THE SHEET: a ribbon from a (bottom edge) to b (top edge), `x` = the direction of its width. pa / pb = how wide each end is (1 = full),
// `wave` = how much it ripples. Life size (real sheet 140 × 170 mm), and so is the pack: the lens goes closer, the product is never enlarged.
// =====================================================================================================
export const SH = {w: 0.14, h: 0.17};
const NU = 12, NV = 8;
export const Ribbon: React.FC<{a: V3; b: V3; t: number; x?: V3; w?: number; pa?: number; pb?: number; wave?: number; bow?: number}> = ({a, b, t, x = [1, 0, 0], w = SH.w, pa = 1, pb = 1, wave = 0.0045, bow = 0}) => {
  const g = useMemo(() => new THREE.PlaneGeometry(1, 1, NU, NV), []);
  const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), X = new THREE.Vector3(...x).normalize(); const N = new THREE.Vector3().crossVectors(X, D).normalize();
  const p = g.getAttribute('position') as THREE.BufferAttribute; const v = new THREE.Vector3();
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = 1 - j / NV, u = i / NU - 0.5;   // row 0 of a PlaneGeometry is the top edge
    const half = w * (pa + (pb - pa) * k); const pinch = 1 - Math.min(1, pa + (pb - pa) * k);
    const n = wave * (Math.sin(u * 11 + t * 3 + k * 2) + 0.6 * Math.sin(u * 19 - t * 2.1)) * (0.4 + 0.6 * k) + pinch * 0.0067 * Math.cos(u * 26) + bow * Math.sin(k * Math.PI);
    v.copy(A).addScaledVector(D, k).addScaledVector(X, u * half).addScaledVector(N, n); p.setXYZ(j * (NU + 1) + i, v.x, v.y, v.z); }
  p.needsUpdate = true; g.computeVertexNormals();
  return <mesh geometry={g} material={paper()} castShadow frustumCulled={false} />;
};

// =====================================================================================================
// THE PACK. Origin = bottom centre, front to local +z, the slot runs along x in the top. `up` = how far the next sheet stands out of the slot.
// =====================================================================================================
export const PK = {w: 0.178, h: 0.0732, d: 0.0926};   // from the listing photos, scaled by the 140 mm sheet
export const SLOT: V3 = [0, PK.h, -0.009];
export const Pack: React.FC<{position: V3; rotation?: V3; t: number; up?: number; s?: number; sag?: number}> = ({position, rotation = [0, 0, 0], t, up = 0, s = 1, sag = 0}) => {
  const end = PM('#ECEBE6', 'aff1-end'), f = photo('front'), top = photo('top');
  return <group position={position} rotation={rotation} scale={s}>
    <mesh castShadow receiveShadow position={[0, (PK.h * (1 - sag)) / 2, 0]} scale={[1, 1 - sag, 1]} material={[end, end, top, PM('#1B4346', 'aff1-bot'), f, f]}><boxGeometry args={[PK.w, PK.h, PK.d]} /></mesh>
    <mesh position={[0, PK.h * (1 - sag) + 0.0008, SLOT[2]]} rotation={[-HP, 0, 0]} material={MB(sag ? '#0B1C1D' : '#12302F', 'aff1-slot')}><planeGeometry args={[SH.w * 0.86, sag ? 0.016 : 0.0067]} /></mesh>
    {up > 0.01 && <Ribbon a={[0, PK.h - 0.004, SLOT[2]]} b={[0, PK.h + 0.078 * up, SLOT[2] - 0.009 * up]} t={t} pa={0.8} pb={0.8 + 0.22 * Math.min(1, up)} wave={0.0045 * up} />}
  </group>;
};

// ---- a sheet folded once and stood on its edges: one soldier
const tentGeo = (() => { const w = SH.w / 2, h = 0.078, d = 0.033; const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, d, w, 0, d, w, h, 0, -w, h, 0, w, 0, -d, -w, 0, -d, -w, h, 0, w, h, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); g.computeVertexNormals(); return g; })();
export const Tent: React.FC<{position: V3; yaw?: number; rx?: number}> = ({position, yaw = 0, rx = 0}) => <mesh geometry={tentGeo} material={paper()} position={position} rotation={[rx, yaw, 0]} castShadow />;
export const RANK = {nx: 12, nz: 20, dx: 0.36, dz: 0.42};
export const rankAt = (i: number): V3 => [(i % RANK.nx - (RANK.nx - 1) / 2) * RANK.dx, 0.002, (Math.floor(i / RANK.nx) - (RANK.nz - 1) / 2) * RANK.dz];
/** all 240 of one pack, twelve files of twenty */
export const Ranks: React.FC = () => { const N = RANK.nx * RANK.nz;
  const m = useMemo(() => { const im = new THREE.InstancedMesh(tentGeo, paper(), N); const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const p = rankAt(i); o.position.set(...p); o.rotation.y = Math.sin(i * 12.9) * 0.05; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; return im; }, []);
  return <primitive object={m} />; };

// =====================================================================================================
// THE CARTON (plain brown: the listing has no photo of it). Stands on end, two doors to +z, 2 × 10 packs, fronts out. Cell 0 (top left) is
// the pack he opened: empty. Origin = floor, centre of the back edge's width.
// =====================================================================================================
export const CT = {w: 0.394, h: 0.785, d: 0.12};
export const cell = (i: number): V3 => [(i % 2 - 0.5) * (PK.w + 0.006), CT.h - 0.022 - (Math.floor(i / 2) + 1) * 0.0745, CT.d / 2 - PK.d / 2 + 0.005];
export const Carton: React.FC<{position: V3; open: number; t: number; gone?: number}> = ({position, open, t, gone = 1}) => {
  const k = PM('#B48A5C', 'aff1-ct'), kd = PM('#8F6A43', 'aff1-ct2'), th = 0.012; const a = open * 2.0;
  return <group position={position}>
    <mesh material={kd} position={[0, CT.h / 2, -CT.d / 2]} castShadow receiveShadow><boxGeometry args={[CT.w, CT.h, th]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} material={k} position={[s * CT.w / 2, CT.h / 2, 0]} castShadow receiveShadow><boxGeometry args={[th, CT.h, CT.d]} /></mesh>)}
    {[0.006, CT.h - 0.006].map((y) => <mesh key={y} material={k} position={[0, y, 0]} castShadow><boxGeometry args={[CT.w, th, CT.d]} /></mesh>)}
    {[-1, 1].map((s) => <group key={s} position={[s * CT.w / 2, CT.h / 2, CT.d / 2 + 0.006]} rotation={[0, s * a, 0]}><mesh material={k} position={[-s * CT.w / 4, 0, 0]} castShadow><boxGeometry args={[CT.w / 2 - 0.002, CT.h, th]} /></mesh>
      {open < 0.02 && <mesh position={[-s * (CT.w / 2 - 0.018), 0, th / 2 + 0.001]} material={PM('#D9C08A', 'aff1-tape')}><planeGeometry args={[0.036, CT.h]} /></mesh>}</group>)}
    {open > 0 && Array.from({length: 20}, (_, i) => i < gone ? null : <Pack key={i} position={cell(i)} t={t} />)}
    {open > 0 && gone < 2 && <Note position={[cell(0)[0], cell(0)[1] + 0.0385, CT.d / 2 - 0.015]} text="เหลือ 19 ห่อ" w={0.148} h={0.0555} />}
  </group>;
};
/** a yellow evidence card with one line of text */
export const Note: React.FC<{position: V3; rotation?: V3; text: string; w: number; h: number}> = ({position, rotation = [0, 0, 0], text, w, h}) => {
  const m = once('note-' + text, () => new THREE.MeshLambertMaterial({map: tex('aff1-note-' + text, 512, Math.round(512 * h / w), (g) => { const H = Math.round(512 * h / w);
    g.fillStyle = '#F2C230'; g.fillRect(0, 0, 512, H); g.strokeStyle = '#1E1E1E'; g.lineWidth = 12; g.strokeRect(10, 10, 492, H - 20); g.fillStyle = '#1E1E1E'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = F(700, 84); g.fillText(text, 256, H / 2 + 6); })}));
  return <mesh position={position} rotation={rotation} material={m} castShadow><planeGeometry args={[w, h]} /></mesh>;
};

// =====================================================================================================
// THE YARD of the station: asphalt with parade lines, a wall with a gate sign, the count board. `day` 0 = night, 1 = full morning.
// =====================================================================================================
export const YARD = {board: [0, 0, -5.1] as V3};
export const skyAt = (day: number) => { const c = new THREE.Color('#131B33'); return '#' + (day < 0.6 ? c.lerp(new THREE.Color('#E58A5A'), day / 0.6) : c.set('#E58A5A').lerp(new THREE.Color('#F3CFA0'), (day - 0.6) / 0.4)).getHexString(); };
export const Yard: React.FC<{day: number; n: number}> = ({day, n}) => {
  const txt = n > 0 ? `${n} นาย` : 'กำลังนับ…';
  const bm = once('yb-' + txt, () => new THREE.MeshLambertMaterial({emissive: '#FFFFFF', emissiveIntensity: 0.12, map: tex('aff1-yb-' + txt, 1024, 440, (g) => { g.fillStyle = '#F4F1E6'; g.fillRect(0, 0, 1024, 440); g.strokeStyle = '#8E1F24'; g.lineWidth = 22; g.strokeRect(18, 18, 988, 404);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2A2A2E'; g.font = F(600, 70); g.fillText('กำลังพลที่จับได้', 512, 105); g.fillStyle = '#8E1F24'; g.font = F(700, 190); g.fillText(txt, 512, 275); })}));
  const lx = lerpN(-9, -7, day);
  return <group>
    <mesh rotation={[-HP, 0, 0]} receiveShadow material={PM('#4B5257', 'aff1-asph', 0.04)}><planeGeometry args={[40, 40]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} rotation={[-HP, 0, 0]} position={[s * 2.35, 0.004, 0]} material={PM('#E6E2D2', 'aff1-line')}><planeGeometry args={[0.09, 9.2]} /></mesh>)}
    <mesh position={[0, 1.5, -7.6]} material={PM('#C9B79A', 'aff1-wall')} receiveShadow><boxGeometry args={[24, 3, 0.3]} /></mesh>
    <mesh position={[0, 0.35, -7.42]} material={PM('#7A2F2C', 'aff1-wall2')}><boxGeometry args={[24, 0.7, 0.05]} /></mesh>
    <group position={YARD.board}>{[-1, 1].map((s) => <mesh key={s} position={[s * 1.25, 0.58, -0.05]} castShadow material={PM('#5A4632', 'aff1-post')}><boxGeometry args={[0.09, 1.16, 0.09]} /></mesh>)}
      <mesh position={[0, 1.35, 0]} rotation={[-0.35, 0, 0]} castShadow material={bm}><boxGeometry args={[3, 1.29, 0.05]} /></mesh></group>
    <hemisphereLight args={[day > 0.5 ? '#FFE6C8' : '#6A7FB8', '#3A3A44', lerpN(0.95, 1.1, day)]} />
    <directionalLight position={[lx, lerpN(7, 4.2, day), 3]} color={day > 0.5 ? '#FFD39A' : '#9DB2EA'} intensity={lerpN(0.7, 2.1, day)} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0006} />
  </group>;
};
const lerpN = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, Math.max(0, k));

// ---- the receipt: no figure on it (selling rule 13: prices change, the clip stays); the stamp says it was cheap
export const Receipt: React.FC<{position: V3; rotation?: V3; quaternion?: THREE.Quaternion}> = ({position, rotation = [0, 0, 0], quaternion}) => {
  const m = once('receipt', () => new THREE.MeshLambertMaterial({side: THREE.DoubleSide, emissive: '#FFFFFF', emissiveIntensity: 0.1, map: tex('aff1-receipt', 512, 720, (g) => { g.fillStyle = '#FBFAF5'; g.fillRect(0, 0, 512, 720); g.fillStyle = '#26262A'; g.textAlign = 'center';
    g.font = F(700, 78); g.fillText('ใบเสร็จ', 256, 110); g.fillRect(50, 145, 412, 5); g.font = F(600, 54); g.fillText('ทิชชู่ 1 ลัง', 256, 235); g.fillText('20 ห่อ', 256, 310); g.fillRect(50, 350, 412, 5);
    g.save(); g.translate(256, 530); g.rotate(-0.14); g.strokeStyle = '#C6232B'; g.fillStyle = '#C6232B'; g.lineWidth = 16; g.strokeRect(-180, -110, 360, 220); g.font = F(700, 170); g.textBaseline = 'middle'; g.fillText('ถูก', 0, 12); g.restore(); })}));
  return <mesh position={position} rotation={quaternion ? undefined : rotation} quaternion={quaternion} material={m} castShadow><planeGeometry args={[0.2, 0.281]} /></mesh>;
};
/** daylight in the kitchen window and eight o'clock on the wall (the EP4 ones are painted as night, 02:00) */
export const DayWindow: React.FC = () => <><mesh position={[1.25, 2.0, -1.985]} material={once('dayclock', () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('aff1-clock', 128, 128, (g) => { g.fillStyle = '#E6E7CF'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.strokeStyle = '#1E1E1E'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 24); g.moveTo(64, 64); g.lineTo(40, 78); g.stroke(); g.fillStyle = '#A8392E'; g.font = F(700, 20); g.textAlign = 'center'; g.fillText('08:00', 64, 104); })}))}><circleGeometry args={[0.181, 24]} /></mesh><mesh position={[-1.3, 1.75, -1.984]} material={once('daywin', () => new THREE.MeshBasicMaterial({toneMapped: false, map: tex('aff1-daywin', 128, 128, (g) => { const s = g.createLinearGradient(0, 0, 0, 128); s.addColorStop(0, '#BFE0F2'); s.addColorStop(1, '#FBE9C4'); g.fillStyle = s; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(120,110,90,0.35)'; for (let y = 4; y < 128; y += 12) g.fillRect(0, y, 128, 4); })}))}><planeGeometry args={[0.9, 0.7]} /></mesh></>;
/** his walls and floor over the EP4 kitchen's midnight-blue ones: this story runs from evening to morning */
export const Walls: React.FC = () => { const w = PM('#CDBE9F', 'aff1-kw', 0.03), tile = PM('#A9B5A6', 'aff1-kt', 0.03); return <>
  <mesh position={[0, 1.4, -1.995]} material={w} receiveShadow><planeGeometry args={[4.6, 2.8]} /></mesh><mesh position={[0, 0.62, -1.993]} material={tile} receiveShadow><planeGeometry args={[4.6, 1.24]} /></mesh>
  <mesh position={[-2.195, 1.4, 0.4]} rotation={[0, HP, 0]} material={w}><planeGeometry args={[4.8, 2.8]} /></mesh>
  <mesh position={[2.195, 1.4, -1.25]} rotation={[0, -HP, 0]} material={w}><planeGeometry args={[1.5, 2.8]} /></mesh><mesh position={[2.195, 1.4, 1.9]} rotation={[0, -HP, 0]} material={w}><planeGeometry args={[2.3, 2.8]} /></mesh>
  <mesh position={[2.195, 2.45, 0.25]} rotation={[0, -HP, 0]} material={w}><planeGeometry args={[0.9, 0.7]} /></mesh>
  <mesh position={[0, 1.4, 2.79]} rotation={[0, Math.PI, 0]} material={w}><planeGeometry args={[4.6, 2.8]} /></mesh>
  <mesh position={[0, 0.003, 0]} rotation={[-HP, 0, 0]} material={PM('#8C7F6C', 'aff1-kf', 0.04)} receiveShadow><planeGeometry args={[6, 6]} /></mesh></>; };
void M;
