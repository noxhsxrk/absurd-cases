import React, {useEffect, useState} from 'react';
import * as THREE from 'three';
import {staticFile, delayRender, continueRender, cancelRender} from 'remotion';
import {MB, M} from '../../pov/lib/tex';
import {label} from '../AbsurdEp8/props';

/** EP32 คดีเอ็นไก่ — the new things only: the snack pack (the product: its real front photo as the texture), a piece, crumbs, the carton.
 *  The pack has no face of its own (the chef on the print is part of the label); it only does what a snack does. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// =====================================================================================================
// THE PACK. Front = public/absurd-cases/ep32/pack.png (cropped from the shop listing). Origin = the bottom middle, front faces local +z.
// fill 1 = full and puffy, 0 = empty and flat. torn = the top strip torn off (0..1 = flying away). The image loads once for all packs.
// =====================================================================================================
export const PK = {w: 0.24, h: 0.345};   // ~1.8× the real pack: the cast's hands are chunky, the print must read
let packTex: THREE.Texture | null = null; let packLoad: Promise<THREE.Texture> | null = null;
const loadPack = () => packLoad ??= new Promise<THREE.Texture>((ok, bad) => new THREE.TextureLoader().load(staticFile('absurd-cases/ep32/pack.png'),
  (tx) => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; packTex = tx; ok(tx); }, undefined, bad));
const usePackTex = () => {
  const [tx, setTx] = useState<THREE.Texture | null>(packTex);
  const [h] = useState(() => packTex ? null : delayRender('ep32 pack texture'));
  useEffect(() => { if (packTex) return; loadPack().then((t) => { setTx(t); if (h !== null) continueRender(h); }).catch((e) => cancelRender(e)); }, []);
  return tx;
};
const mats = new Map<string, THREE.Material>();
const frontMat = (tx: THREE.Texture) => { if (!mats.has('front')) mats.set('front', new THREE.MeshStandardMaterial({map: tx, roughness: 0.62, metalness: 0.0, emissive: '#FFFFFF', emissiveMap: tx, emissiveIntensity: 0.22})); return mats.get('front')!; };
const RED = '#C9231E';
export const Pack: React.FC<{position: V3; rotation?: V3; s?: number; fill?: number; torn?: number}> = ({position, rotation = [0, 0, 0], s = 1, fill = 1, torn = 0}) => {
  const tx = usePackTex(); const d = 0.008 + 0.034 * fill; const red = M(RED, 0.35, 0.05, {}, 'pk'), seal = M('#A81A16', 0.5, 0, {}, 'pks');
  const strip = torn > 0 && torn < 1;
  return <group position={position} rotation={rotation} scale={s}>
    {/* the puffy body: a box with the print on the front, rounded by a squashed sphere behind the print */}
    <mesh position={[0, PK.h / 2, 0]} material={red} castShadow><boxGeometry args={[PK.w * 0.98, PK.h * 0.9, d]} /></mesh>
    {fill > 0.2 && <mesh position={[0, PK.h * 0.47, 0]} scale={[PK.w * 0.47, PK.h * 0.4, d * 0.75]} material={red}><sphereGeometry args={[1, 14, 10]} /></mesh>}
    {tx && <mesh position={[0, PK.h / 2, d / 2 + 0.0015 + d * 0.25 * fill]} material={frontMat(tx)}><planeGeometry args={[PK.w, PK.h]} /></mesh>}
    {/* crimped seals, top and bottom; the top one comes off when torn */}
    <mesh position={[0, 0.008, 0]} material={seal}><boxGeometry args={[PK.w, 0.016, 0.006]} /></mesh>
    {torn <= 0 && <mesh position={[0, PK.h - 0.008, 0]} material={seal}><boxGeometry args={[PK.w, 0.016, 0.006]} /></mesh>}
    {strip && <mesh position={[0.05 + 0.12 * torn, PK.h + 0.02 + 0.08 * Math.sin(torn * Math.PI), 0.02 * torn]} rotation={[0, 0, 1.6 * torn]} material={seal}><boxGeometry args={[PK.w * 0.9, 0.018, 0.006]} /></mesh>}
    {torn > 0 && <mesh position={[0, PK.h - 0.004, 0]} material={MB('#3A0806')}><boxGeometry args={[PK.w * 0.9, 0.004, d * 0.7]} /></mesh>}
  </group>;
};
/** a piece: chewy tendon, chilli-red glaze, a few flakes. Origin = its middle; it lies along local x. */
export const Piece: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0.2, 0.5, 0.3], s = 1}) =>
  <group position={position} rotation={rotation} scale={s}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={M('#C2531F', 0.35, 0, {}, 'pc')} castShadow><capsuleGeometry args={[0.011, 0.034, 4, 8]} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[-0.012 + i * 0.012, 0.009, 0.004 * (i - 1)]} material={MB('#E03A1A')}><boxGeometry args={[0.005, 0.003, 0.004]} /></mesh>)}
  </group>;
/** crumbs and chilli flakes over a w × d patch on a surface at `position` (its middle); n grows with the mess */
export const Crumbs: React.FC<{position: V3; n: number; w?: number; d?: number; seed?: number}> = ({position, n, w = 0.5, d = 0.3, seed = 0}) =>
  <group position={position}>{Array.from({length: Math.max(0, Math.floor(n))}, (_, i) => { const a = hash(i * 3 + seed), b = hash(i * 7 + 1 + seed), c = hash(i * 11 + 2 + seed);
    return <mesh key={i} position={[(a - 0.5) * w, 0.003, (b - 0.5) * d]} rotation={[0, c * 6, 0]} material={i % 3 ? MB('#B23A1A') : M('#D9813A', 0.6, 0, {}, 'cr')}><boxGeometry args={[0.008 + 0.006 * c, 0.004, 0.006]} /></mesh>; })}</group>;

// =====================================================================================================
// THE CARTON: kraft box, flaps open with `lid`, six packs lying face up inside (3 × 2). Origin = the bottom middle; front faces +z.
// =====================================================================================================
export const CT = {w: 0.8, h: 0.3, d: 0.74};
export const Carton: React.FC<{position: V3; yaw?: number; lid?: number; packs?: boolean}> = ({position, yaw = 0, lid = 0, packs = true}) => {
  const kraft = M('#B98A57', 0.9, 0, {}, 'kraft'), kraftD = M('#9C7146', 0.9, 0, {}, 'kraftd'); const t = 0.012;
  const flap = (side: number, axis: 'x' | 'z') => { const a = lid * (Math.PI + 0.35); const L = axis === 'x' ? CT.d / 2 : CT.w / 2;
    return axis === 'x'
      ? <group key={'x' + side} position={[0, CT.h, side * CT.d / 2]} rotation={[side * a, 0, 0]}><mesh position={[0, 0, -side * L / 2]} material={kraftD}><boxGeometry args={[CT.w, t, L]} /></mesh></group>
      : <group key={'z' + side} position={[side * CT.w / 2, CT.h, 0]} rotation={[0, 0, -side * a]}><mesh position={[-side * L / 2, 0.003, 0]} material={kraft}><boxGeometry args={[L, t, CT.d * 0.98]} /></mesh></group>; };
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, t / 2, 0]} material={kraft} receiveShadow><boxGeometry args={[CT.w, t, CT.d]} /></mesh>
    {[-1, 1].map((s) => <mesh key={'fx' + s} position={[0, CT.h / 2, s * (CT.d / 2 - t / 2)]} material={kraft} castShadow><boxGeometry args={[CT.w, CT.h, t]} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={'fz' + s} position={[s * (CT.w / 2 - t / 2), CT.h / 2, 0]} material={kraft} castShadow><boxGeometry args={[t, CT.h, CT.d]} /></mesh>)}
    <mesh position={[0, CT.h * 0.5, CT.d / 2 + 0.002]} material={label('ep32-carton', 512, 256, '#F4EFE2', '#2A2420', ['ของกลาง', 'ยกลัง'], 72, '#C0242C')}><planeGeometry args={[0.32, 0.16]} /></mesh>
    <mesh position={[0, CT.h * 0.5, -CT.d / 2 - 0.002]} rotation={[0, Math.PI, 0]} material={label('ep32-carton', 512, 256, '#F4EFE2', '#2A2420', ['ของกลาง', 'ยกลัง'], 72, '#C0242C')}><planeGeometry args={[0.32, 0.16]} /></mesh>
    {flap(-1, 'x')}{flap(1, 'x')}{flap(-1, 'z')}{flap(1, 'z')}
    {packs && lid > 0.02 && [0, 1, 2].flatMap((i) => [0, 1].map((j) => <Pack key={i + '-' + j} position={[(i - 1) * (PK.w + 0.01), CT.h - 0.035, (j - 0.5) * (PK.h + 0.005) + PK.h / 2]} rotation={[-Math.PI / 2, 0, 0]} />))}
  </group>;
};
