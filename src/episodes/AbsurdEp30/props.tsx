import React from 'react';
import * as THREE from 'three';
import {MB, M} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {label} from '../AbsurdEp8/props';
import {HANDLE} from './data';

/** EP30 คดีถ่านคริสต์มาส — the new things only: the Christmas tree, the gift box with one lump of coal, Santa's naughty list (29 tally marks),
 *  Santa's hat / beard / sack (he has no face: the hat comes down over the eyes, the beard covers the rest), the North Pole set, a deck chair. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const BULB = ['#FF4B3E', '#FFD23F', '#3FD0FF', '#7CFF6B', '#FF7BE0'];

// =====================================================================================================
// THE TREE: plastic, three green cones, a star, fairy lights that blink (t). Origin = the floor under its middle.
// =====================================================================================================
export const XmasTree: React.FC<{position: V3; t: number; s?: number}> = ({position, t, s = 1}) => {
  const g = PM('#2F7A45', 'tree'), g2 = PM('#286B3C', 'tree2');
  const bulbs = Array.from({length: 26}, (_, i) => { const y = 0.35 + (i / 26) * 1.0, r = 0.5 * (1 - (y - 0.25) / 1.25) + 0.04, a = i * 2.4;
    return {p: [Math.cos(a) * r, y, Math.sin(a) * r] as V3, c: BULB[i % 5], on: Math.sin(t * 6 + i * 1.7) > -0.2}; });
  return <group position={position} scale={s}>
    <mesh position={[0, 0.12, 0]} material={M('#6B4226', 0.9)} castShadow><cylinderGeometry args={[0.06, 0.07, 0.24, 8]} /></mesh>
    <mesh position={[0, 0.05, 0]} material={PM('#B8262A', 'pot')} castShadow><cylinderGeometry args={[0.17, 0.14, 0.18, 10]} /></mesh>
    {[[0.55, 0.62, 0.55], [0.44, 0.5, 0.95], [0.3, 0.42, 1.28]].map(([r, h, y], i) => <mesh key={i} position={[0, y, 0]} material={i % 2 ? g2 : g} castShadow receiveShadow><coneGeometry args={[r, h, 9]} /></mesh>)}
    {bulbs.map((b, i) => <mesh key={i} position={b.p} material={b.on ? MB(b.c) : M(b.c, 0.5, 0, {}, 'off')}><sphereGeometry args={[0.024, 6, 5]} /></mesh>)}
    <mesh position={[0, 1.55, 0]} rotation={[0, 0, Math.PI / 10]} material={MB('#FFD23F')}><octahedronGeometry args={[0.08, 0]} /></mesh>
    <pointLight position={[0, 0.9, 0.5]} color="#FFD9A0" intensity={0.35 + 0.15 * Math.sin(t * 6)} distance={2.2} decay={1.5} />
  </group>;
};

// =====================================================================================================
// THE GIFT BOX: red, white ribbon. lid 0 = on, 1 = off and lying beside it. coal = the lump inside. Origin = the bottom middle.
// =====================================================================================================
export const GB = {w: 0.34, h: 0.2, d: 0.28};
export const Coal: React.FC<{position: V3; rotation?: V3; s?: number}> = ({position, rotation = [0.3, 0.6, 0.2], s = 1}) =>
  <mesh position={position} rotation={rotation} scale={[s * 1.15, s * 0.85, s]} material={M('#18181A', 0.35, 0.2)} castShadow><dodecahedronGeometry args={[0.055, 0]} /></mesh>;
export const GiftBox: React.FC<{position: V3; yaw?: number; lid?: number; coal?: boolean}> = ({position, yaw = 0, lid = 0, coal = true}) => {
  const {w, h, d} = GB; const red = PM('#C0242C', 'gift'), rib = MB('#F4F1E8');
  const lp: V3 = [w * 0.9 * lid, h + 0.02 - (h - 0.02) * lid, 0.12 * lid];
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, h / 2, 0]} material={red} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
    <mesh position={[0, h - 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MB('#F2EDE2', 'tissue')}><planeGeometry args={[w - 0.02, d - 0.02]} /></mesh>
    {[[-1, 0], [1, 0]].map(([s], i) => <mesh key={i} position={[0, h / 2, s * (d / 2 + 0.001)]} material={rib}><planeGeometry args={[0.04, h]} /></mesh>)}
    {coal && <Coal position={[0.01, h + 0.01, 0]} />}
    <group position={lp} rotation={[0, 0, -0.35 * lid]}>
      <mesh material={red} castShadow><boxGeometry args={[w + 0.02, 0.04, d + 0.02]} /></mesh>
      <mesh position={[0, 0.021, 0]} material={rib}><boxGeometry args={[0.04, 0.004, d + 0.024]} /></mesh>
      <mesh position={[0, 0.021, 0]} material={rib}><boxGeometry args={[w + 0.024, 0.004, 0.04]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.04, 0.045, 0]} rotation={[0, 0, s * 0.6]} material={rib}><torusGeometry args={[0.035, 0.01, 5, 10]} /></mesh>)}
    </group>
  </group>;
};
/** the tag: "จาก ซานต้า" on the front, the red stamp "เด็กดื้อ" under it (stamp 0…1 = slammed on) */
export const Tag: React.FC<{position: V3; rotation?: V3; s?: number; stamp?: number}> = ({position, rotation = [0, 0, 0], s = 1, stamp = 1}) =>
  <group position={position} rotation={rotation} scale={s}>
    <mesh material={label('ep30-tag', 384, 256, '#F4EFE2', '#2A2420', ['จาก ซานต้า', ''], 64, '#C0242C')}><planeGeometry args={[0.15, 0.1]} /></mesh>
    {stamp > 0 && <mesh position={[0.005, -0.022, 0.001]} rotation={[0, 0, -0.14]} scale={1 + 1.5 * (1 - stamp)} material={label('ep30-naughty', 384, 120, 'rgba(0,0,0,0)', '#D0202A', ['เด็กดื้อ'], 92, '#D0202A')}><planeGeometry args={[0.11, 0.035]} /></mesh>}
  </group>;

// =====================================================================================================
// SANTA'S LIST: a long paper scroll. unroll 0…1 = how much has rolled out along −y of its local frame (it lies on the snow when rot = flat).
// The first panel: "บัญชีเด็กดื้อ", his name "ชายคนนี้", then 29 tally marks (5 × 5 + 4) — countable in one ECU.
// =====================================================================================================
export const LIST = {w: 0.42, len: 3.2, head: 0.62};
const listTex = () => label('ep30-list-head', 512, 760, '#F3E9CF', '#2A2420', ['บัญชีเด็กดื้อ', '', 'ชายคนนี้', '', '', '', '', ''], 58);
export const Tally: React.FC<{position: V3; rotation?: V3; n?: number; s?: number}> = ({position, rotation = [0, 0, 0], n = 29, s = 1}) =>
  <group position={position} rotation={rotation} scale={s}>
    {Array.from({length: n}, (_, i) => { const grp = Math.floor(i / 5), k = i % 5, gx = (grp % 3) * 0.12 - 0.12, gy = -Math.floor(grp / 3) * 0.1;
      return k < 4 ? <mesh key={i} position={[gx - 0.03 + k * 0.02, gy, 0.001]} material={MB('#C0242C')}><planeGeometry args={[0.007, 0.07]} /></mesh>
        : <mesh key={i} position={[gx, gy, 0.002]} rotation={[0, 0, -1.05]} material={MB('#C0242C')}><planeGeometry args={[0.007, 0.11]} /></mesh>; })}
  </group>;
export const Scroll: React.FC<{position: V3; rotation?: V3; unroll?: number; tally?: number}> = ({position, rotation = [0, 0, 0], unroll = 1, tally = 29}) => {
  const {w, len, head} = LIST; const L = head + (len - head) * unroll; const paper = PM('#F3E9CF', 'paper');
  return <group position={position} rotation={rotation}>
    <mesh position={[0, -head / 2, 0]} material={listTex()}><planeGeometry args={[w, head]} /></mesh>
    <Tally position={[0, -0.36, 0.002]} n={tally} />
    {L > head && <mesh position={[0, -head - (L - head) / 2, 0]} material={paper}><planeGeometry args={[w, L - head]} /></mesh>}
    {Array.from({length: Math.floor((L - head) / 0.09)}, (_, i) => <mesh key={i} position={[0, -head - 0.06 - i * 0.09, 0.001]} material={MB('#B9AD92')}><planeGeometry args={[w * (0.5 + 0.3 * hash(i)), 0.012]} /></mesh>)}
    <mesh position={[0, -L, 0.03]} rotation={[0, 0, Math.PI / 2]} material={paper} castShadow><cylinderGeometry args={[0.035, 0.035, w + 0.03, 10]} /></mesh>
    <mesh position={[0, 0.02, 0.02]} rotation={[0, 0, Math.PI / 2]} material={M('#8A5A2B', 0.7)}><cylinderGeometry args={[0.018, 0.018, w + 0.08, 8]} /></mesh>
  </group>;
};

// =====================================================================================================
// SANTA DRESS: attached to a box-person's head bone (Rocketbox units, BODY frame like boxcast: +y up the head, +z out of the face).
// The hat brim sits on the brows, the beard covers mouth to chest: no eyes, no face anywhere.
// =====================================================================================================
const BODY_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
export const dressSanta = (I: any, o: {beard?: boolean; key?: string; lift?: number} = {}) => { const ly = o.lift ?? 0;
  const k = '__santa' + (o.key ?? ''); if (I[k]) return; I[k] = true;
  const head: THREE.Object3D = I.bones.Bip01_Head; const g = new THREE.Group(); g.quaternion.copy(BODY_Q); head.add(g);
  const mk = (geo: THREE.BufferGeometry, m: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = true; x.frustumCulled = false; g.add(x); return x; };
  const red = PM('#C0242C', 'santa'), fur = PM('#F4F1EA', 'fur');
  mk(new THREE.CylinderGeometry(14.2, 14.2, 7, 12), fur, [0, 21 + ly, 1.5]);                         // the brim: down over the eyes
  mk(new THREE.ConeGeometry(13.5, 26, 12), red, [0, 37 + ly, -1], [-0.35, 0, 0]);
  mk(new THREE.SphereGeometry(4.2, 8, 6), fur, [0, 47 + ly, -9]);
  if (o.beard !== false) { mk(new THREE.BoxGeometry(26, 20, 8), fur, [0, 8, 11]); mk(new THREE.CylinderGeometry(13, 4, 18, 8), fur, [0, -6, 10]); mk(new THREE.BoxGeometry(14, 4, 3), fur, [0, 15.5, 13.8]); }
};
/** the man's Santa hat only (closer): his face stays visible */
export const hatOnly = (I: any) => dressSanta(I, {beard: false, key: 'hat', lift: 9});
export const Sack: React.FC<{position: V3; rotation?: V3; s?: number; c?: string; coal?: boolean}> = ({position, rotation = [0, 0, 0], s = 1, c = '#8A6A44', coal = false}) =>
  <group position={position} rotation={rotation} scale={s}>
    <mesh position={[0, 0.25, 0]} scale={[1, 1.2, 0.85]} material={PM(c, 'sack')} castShadow><sphereGeometry args={[0.24, 10, 8]} /></mesh>
    <mesh position={[0, 0.55, 0]} material={PM(c, 'sack2')} castShadow><coneGeometry args={[0.09, 0.16, 8]} /></mesh>
    <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={MB('#C9A24A')}><torusGeometry args={[0.07, 0.012, 5, 10]} /></mesh>
    {coal && [0, 1, 2].map((i) => <Coal key={i} position={[-0.06 + i * 0.06, 0.62, 0.02 * i]} s={0.7} />)}
  </group>;

// =====================================================================================================
// THE NORTH POLE: snow floor, drifts, the striped pole with its sign, Santa's red hut, a deck chair, a cocoa mug. Night sky with an aurora.
// =====================================================================================================
export const NorthPole: React.FC<{t: number}> = ({t}) => {
  const snow = M('#EEF3F8', 0.95), snow2 = M('#DCE6F0', 0.95);
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={snow}><planeGeometry args={[120, 120]} /></mesh>
    {Array.from({length: 18}, (_, i) => { const a = Math.PI * (1.05 + 0.9 * hash(i)), r = 7 + hash(i + 9) * 24; return <mesh key={i} position={[Math.cos(a) * r, -0.3, Math.sin(a) * r - 4]} scale={[1.6 + hash(i + 3) * 2, 0.6 + hash(i + 5), 1.4 + hash(i + 7)]} material={i % 2 ? snow : snow2} receiveShadow><sphereGeometry args={[1, 10, 6]} /></mesh>; })}
    {/* the pole */}
    <group position={[-1.4, 0, -2.2]}>
      {Array.from({length: 8}, (_, i) => <mesh key={i} position={[0, 0.14 + i * 0.27, 0]} material={PM(i % 2 ? '#F4F1EA' : '#C0242C', 'pole' + (i % 2))} castShadow><cylinderGeometry args={[0.07, 0.07, 0.27, 10]} /></mesh>)}
      <mesh position={[0, 2.25, 0]} material={M('#D9B44A', 0.3, 0.6)}><sphereGeometry args={[0.11, 10, 8]} /></mesh>
      <mesh position={[0.5, 1.75, 0.08]} rotation={[0, 0, 0.04]} material={label('ep30-np', 512, 160, '#F4EFE2', '#1F4C8A', ['ขั้วโลกเหนือ'], 82, '#1F4C8A')}><planeGeometry args={[0.95, 0.3]} /></mesh>
    </group>
    {/* the hut */}
    <group position={[2.2, 0, -4.6]} rotation={[0, -0.35, 0]}>
      <mesh position={[0, 1.0, 0]} material={PM('#9A3A2A', 'hut')} castShadow receiveShadow><boxGeometry args={[3.0, 2.0, 2.4]} /></mesh>
      <mesh position={[0, 2.45, 0]} rotation={[0, Math.PI / 4, 0]} material={snow} castShadow><coneGeometry args={[2.35, 1.0, 4]} /></mesh>
      <mesh position={[0, 0.75, 1.21]} material={PM('#5A2E1C', 'door')}><planeGeometry args={[0.7, 1.4]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.95, 1.2, 1.21]} material={MB('#FFD9A0')}><planeGeometry args={[0.5, 0.45]} /></mesh>)}
      <mesh position={[0, 1.75, 1.22]} material={label('ep30-hut', 512, 128, '#F4EFE2', '#C0242C', ['SANTA · ' + HANDLE], 50)}><planeGeometry args={[1.3, 0.32]} /></mesh>
      <pointLight position={[0, 1.2, 1.9]} color="#FFC98A" intensity={1.1} distance={4} decay={1.5} />
    </group>
    {/* aurora: three soft green ribbons far behind */}
    {[0, 1, 2].map((i) => <mesh key={i} position={[-8 + i * 7, 14 + i * 1.5, -40]} rotation={[0, 0, 0.2 * Math.sin(t * 0.5 + i)]} material={MB(['#5CFFB0', '#7CF0FF', '#9B7CFF'][i], 'aur')}><planeGeometry args={[14, 1.2 + 0.3 * Math.sin(t + i)]} /></mesh>)}
  </>;
};
export const DeckChair: React.FC<{position: V3; yaw?: number}> = ({position, yaw = 0}) => {
  const wood = M('#A87A52', 0.7), cloth = PM('#2F6DB5', 'chair');
  return <group position={position} rotation={[0, yaw, 0]}>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.28, 0.25, 0]} rotation={[0.5, 0, 0]} material={wood}><boxGeometry args={[0.04, 0.04, 1.1]} /></mesh>)}
    <mesh position={[0, 0.3, 0.12]} rotation={[-1.25, 0, 0]} material={cloth}><planeGeometry args={[0.54, 0.6]} /></mesh>
    <mesh position={[0, 0.55, -0.32]} rotation={[-0.45, 0, 0]} material={cloth}><planeGeometry args={[0.54, 0.6]} /></mesh>
  </group>;
};
export const Mug: React.FC<{position: V3}> = ({position}) => <group position={position}>
  <mesh material={PM('#C0242C', 'mug')} castShadow><cylinderGeometry args={[0.04, 0.035, 0.09, 10]} /></mesh>
  <mesh position={[0, 0.044, 0]} rotation={[-Math.PI / 2, 0, 0]} material={MB('#5A3019')}><circleGeometry args={[0.036, 10]} /></mesh>
</group>;
