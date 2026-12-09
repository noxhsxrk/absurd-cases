import React from 'react';
import * as THREE from 'three';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {label} from '../AbsurdEp8/props';

/** EP42 คดีกะเพราถั่วฝักยาว — new props: the pad krapow plate (separable into plain rice + krapow + offending veggies),
 *  the three vegetable suspects (yardlong bean, baby corn, onion), mini cuffs, crime-scene tape around the plate,
 *  seized evidence container with red stamp, spoon, and fish-sauce bottle. */
export type V3 = [number, number, number];
const UP = new THREE.Vector3(0, 1, 0);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const ICO = new THREE.IcosahedronGeometry(1, 0);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

// =====================================================================================================
// THE THREE VEGETABLE SUSPECTS (no faces — pure everyday Thai pad-krapow contraband)
// =====================================================================================================
export const GreenBean: React.FC<{position?: V3; rotation?: V3; scale?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const skin = PM('#3AB538', 'gb'), cut = PM('#CFE89B', 'gbc');
  return <group position={position} rotation={rotation} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={skin} castShadow><cylinderGeometry args={[0.011, 0.011, 0.055, 8]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.0278, 0, 0]} rotation={[0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={cut}><circleGeometry args={[0.0105, 8]} /></mesh>)}
    <mesh position={[0, 0.004, 0]} rotation={[0, 0, Math.PI / 2]} material={PM('#2B8B29', 'gbs')}><cylinderGeometry args={[0.003, 0.003, 0.054, 6]} /></mesh>
  </group>;
};

export const BabyCorn: React.FC<{position?: V3; rotation?: V3; scale?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const body = PM('#F5CA38', 'bc'), tip = PM('#F9E076', 'bct');
  return <group position={position} rotation={rotation} scale={scale}>
    <mesh rotation={[0, 0, Math.PI / 2]} material={body} castShadow><cylinderGeometry args={[0.012, 0.018, 0.072, 10]} /></mesh>
    <mesh position={[0.038, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={tip} castShadow><coneGeometry args={[0.012, 0.018, 10]} /></mesh>
    {[-0.024, -0.01, 0.004, 0.018].map((x, i) => <mesh key={i} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={tip}><torusGeometry args={[0.0155 - i * 0.0011, 0.0022, 6, 12]} /></mesh>)}
  </group>;
};

export const OnionSlice: React.FC<{position?: V3; rotation?: V3; scale?: number}> = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const flesh = PM('#F6F2EE', 'onf'), rim = PM('#C89EC4', 'onr');
  return <group position={position} rotation={rotation} scale={scale}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={flesh} castShadow><torusGeometry args={[0.028, 0.0085, 7, 14, Math.PI * 1.18]} /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} material={rim}><torusGeometry args={[0.034, 0.0032, 6, 14, Math.PI * 1.18]} /></mesh>
  </group>;
};

// =====================================================================================================
// MINI HANDCUFFS (shiny silver cuffs for small suspects; scale=1 ≈ 0.055 m wide)
// =====================================================================================================
export const MiniCuffs: React.FC<{position: V3; rotation?: V3; scale?: number; k?: number}> = ({position, rotation = [Math.PI / 2, 0, 0], scale = 1, k = 1}) => {
  if (k <= 0.01) return null;
  const st = M('#ECEFF2', 0.2, 0.72), dk = M('#555B62', 0.35, 0.6);
  const r = 0.014;
  return <group position={position} rotation={rotation} scale={scale * k}>
    {[-1, 1].map((s) => <group key={s} position={[s * r * 1.45, 0, 0]}>
      <mesh material={st} castShadow><torusGeometry args={[r, r * 0.22, 8, 16]} /></mesh>
      <mesh position={[-s * r * 0.95, 0, 0]} material={dk}><boxGeometry args={[r * 0.5, r * 0.55, r * 0.4]} /></mesh>
    </group>)}
    {[-0.28, 0.28].map((x, i) => <mesh key={i} position={[x * r, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={st}><torusGeometry args={[r * 0.24, r * 0.09, 6, 10]} /></mesh>)}
  </group>;
};

// =====================================================================================================
// THE PAD KRAPOW PLATE (ข้าวราดกะเพราหมูกรอบ + ไข่ดาว)
// krapow=true shows the stir-fry + egg; seized (krapow=false) leaves ONLY the plain white rice dome.
// =====================================================================================================
export const PLATE_R = 0.2;
const BEAN_SPOTS: [number, number, number, number][] = [
  [0.045, 0.072, 0.035, 0.4],
  [-0.015, 0.068, 0.072, -0.8],
  [0.088, 0.062, -0.015, 1.1],
  [0.018, 0.070, -0.055, 0.2],
  [0.078, 0.060, 0.068, -0.5],
  [-0.032, 0.064, -0.018, 1.4],
];

export const KrapowPlate: React.FC<{
  position: V3;
  krapow?: boolean;
  beans?: boolean;
  accomplices?: boolean;
  sauceDrops?: number; // 0..1 fish sauce poured onto plain rice at the end
}> = ({position, krapow = true, beans = true, accomplices = true, sauceDrops = 0}) => {
  const dish = PM('#F3F0E8', 'dish42'), rim = M('#3E6FA8', 0.5);
  const rice = PM('#FAF8F1', 'rice42'), rice2 = PM('#EFECE2', 'rice42b');
  return <group position={position}>
    {/* Thai ceramic dish */}
    <mesh position={[0, 0.018, 0]} material={dish} castShadow receiveShadow><cylinderGeometry args={[PLATE_R, 0.13, 0.036, 22]} /></mesh>
    <mesh position={[0, 0.036, 0]} rotation={[Math.PI / 2, 0, 0]} material={rim}><torusGeometry args={[PLATE_R - 0.004, 0.005, 6, 28]} /></mesh>

    {/* Plain white rice dome (left-center half of plate; stays behind when krapow is seized!) */}
    <group position={[-0.045, 0.034, 0.005]}>
      <mesh scale={[0.105, 0.052, 0.105]} material={rice} castShadow receiveShadow><sphereGeometry args={[1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {Array.from({length: 22}, (_, i) => {
        const a = hash(i * 3) * 6.283, r = Math.sqrt(hash(i * 7)) * 0.085;
        const h = Math.sqrt(Math.max(0.01, 1 - (r / 0.105) ** 2)) * 0.051;
        return <mesh key={i} geometry={ICO} position={[Math.cos(a) * r, h, Math.sin(a) * r]} scale={[0.012, 0.006, 0.007]} rotation={[0, a, 0]} material={i % 2 ? rice : rice2} />;
      })}
      {/* Fish sauce puddle + single red chili ring on plain rice at the ending */}
      {sauceDrops > 0.05 && <group position={[0.01, 0.053, 0.005]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={sauceDrops} material={MB('#4A2310', 'fsdrop')}><circleGeometry args={[0.042, 14]} /></mesh>
        <mesh position={[0.012, 0.003, -0.008]} rotation={[0.2, 0.6, 0]} scale={sauceDrops} material={PM('#E2231B', 'fschili')}><cylinderGeometry args={[0.008, 0.008, 0.006, 8]} /></mesh>
        <mesh position={[-0.014, 0.003, 0.01]} rotation={[0.1, -0.4, 0.2]} scale={sauceDrops} material={PM('#E2231B', 'fschili')}><cylinderGeometry args={[0.007, 0.007, 0.006, 8]} /></mesh>
      </group>}
    </group>

    {/* Pad krapow crispy pork + basil + fried egg (disappears once seized into evidence!) */}
    {krapow && <group>
      {/* dark glossy krapow sauce base (raised slightly above plate floor to prevent z-fighting) */}
      <mesh position={[0.04, 0.0385, 0.01]} rotation={[-Math.PI / 2, 0, 0]} material={M('#4B2712', 0.35)}><circleGeometry args={[0.112, 16]} /></mesh>
      {/* crispy pork chunks */}
      {Array.from({length: 18}, (_, i) => {
        const a = hash(i + 11) * 6.283, r = Math.sqrt(hash(i * 5 + 11)) * 0.095;
        const px = 0.045 + Math.cos(a) * r, pz = 0.005 + Math.sin(a) * r;
        const c = i % 3 === 0 ? '#C98A3E' : i % 3 === 1 ? '#874D24' : '#6A3818';
        return <mesh key={i} geometry={BOX} position={[px, 0.048 + hash(i * 9) * 0.018, pz]} rotation={[hash(i) * 0.8, hash(i * 2) * 3, hash(i * 4) * 0.8]} scale={[0.028, 0.016, 0.02]} material={PM(c, 'pork')} castShadow />;
      })}
      {/* holy basil leaves */}
      {Array.from({length: 12}, (_, i) => {
        const a = hash(i + 50) * 6.283, r = 0.02 + hash(i * 3 + 50) * 0.08;
        return <mesh key={i} geometry={ICO} position={[0.04 + Math.cos(a) * r, 0.062 + hash(i * 7) * 0.01, Math.sin(a) * r]} rotation={[0.2, a, 0.3]} scale={[0.022, 0.004, 0.013]} material={PM('#245721', 'basil')} />;
      })}
      {/* fried egg on the back-left side of rice */}
      <group position={[-0.055, 0.066, -0.055]} rotation={[0.22, 0.3, -0.18]}>
        <mesh scale={[0.062, 0.008, 0.054]} material={PM('#FFF9EC', 'eggw')} castShadow><cylinderGeometry args={[1, 1.05, 1, 14]} /></mesh>
        <mesh position={[0.006, 0.011, 0.004]} scale={[0.026, 0.016, 0.026]} material={PM('#F5A21B', 'eggy')} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
      </group>
      {/* 6 offending yardlong bean pieces */}
      {beans && BEAN_SPOTS.map(([x, y, z, ry], i) => <GreenBean key={i} position={[x, y, z]} rotation={[0.15, ry, 0.1]} scale={0.9} />)}
      {/* accomplices peeking out: baby corn & onion */}
      {accomplices && <>
        <BabyCorn position={[0.065, 0.058, -0.055]} rotation={[0.2, 0.7, 0.1]} scale={0.85} />
        <OnionSlice position={[0.095, 0.055, 0.035]} rotation={[0.1, -0.6, 0.1]} scale={0.9} />
      </>}
    </group>}
  </group>;
};

// =====================================================================================================
// SPOON (from hand `a` to tip `b`); load=true shows pork + a prominent bright green bean on top!
// =====================================================================================================
export const Spoon: React.FC<{a: V3; b: V3; load?: boolean}> = ({a, b, load = false}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = Math.max(0.05, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const steel = M('#D8DCE0', 0.22, 0.82);
  return <group position={a} quaternion={q}>
    <mesh position={[0, L * 0.42, 0]} material={steel} castShadow><boxGeometry args={[0.013, L * 0.78, 0.005]} /></mesh>
    <mesh position={[0, L * 0.9, 0.004]} scale={[0.024, 0.034, 0.009]} material={steel} castShadow><sphereGeometry args={[1, 10, 8]} /></mesh>
    {load && <group position={[0, L * 0.92, 0.016]}>
      <mesh position={[0, 0, 0]} scale={[0.026, 0.022, 0.016]} material={PM('#824922', 'pork')}><icosahedronGeometry args={[1, 0]} /></mesh>
      <mesh position={[-0.01, -0.008, 0.006]} scale={[0.015, 0.013, 0.011]} material={PM('#FAF8F1', 'rice42')}><icosahedronGeometry args={[1, 0]} /></mesh>
      {/* THE OFFENDING GREEN BEAN — oversized slightly on top of the spoon for crystal-clear ECU */}
      <GreenBean position={[0.004, 0.006, 0.014]} rotation={[0.3, 0.25, 0.4]} scale={1.15} />
    </group>}
  </group>;
};

// =====================================================================================================
// CRIME SCENE TAPE AROUND THE PLATE (4 mini posts + yellow/black caution tape)
// =====================================================================================================
const tapeTex = () => tex('ep42-tape', 512, 64, (g) => {
  g.fillStyle = '#F6C818'; g.fillRect(0, 0, 512, 64);
  g.fillStyle = '#181818';
  for (let x = -64; x < 576; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 22, 0); g.lineTo(x + 4, 64); g.lineTo(x - 18, 64); g.closePath(); g.fill(); }
  g.fillStyle = '#F6C818'; g.fillRect(110, 8, 292, 48);
  g.fillStyle = '#141414'; g.textAlign = 'center'; g.font = F(800, 34); g.fillText('ห้ามเข้า • เขตของกลาง', 256, 44);
});
export const CrimeTape: React.FC<{position: V3; k: number}> = ({position, k}) => {
  if (k <= 0.01) return null;
  const r = 0.25, h = 0.16 * cl(k * 2);
  const post = M('#22262A', 0.4, 0.6), cap = M('#F6C818', 0.4);
  const tmat = new THREE.MeshBasicMaterial({map: tapeTex(), side: THREE.DoubleSide});
  const span = cl((k - 0.25) / 0.75);
  const corners: [number, number][] = [[-r, -r], [r, -r], [r, r], [-r, r]];
  return <group position={position}>
    {corners.map(([x, z], i) => <group key={i} position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} material={post} castShadow><cylinderGeometry args={[0.008, 0.011, h, 8]} /></mesh>
      <mesh position={[0, h + 0.008, 0]} material={cap}><cylinderGeometry args={[0.012, 0.012, 0.016, 8]} /></mesh>
    </group>)}
    {span > 0.02 && [0, 1, 2, 3].map((i) => {
      const [x1, z1] = corners[i], [x2, z2] = corners[(i + 1) % 4];
      const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2, yaw = Math.atan2(x2 - x1, z2 - z1) + Math.PI / 2;
      const sideK = cl(span * 4 - i);
      if (sideK <= 0.02) return null;
      return <mesh key={i} position={[mx, 0.12, mz]} rotation={[0, yaw, 0]} material={tmat}>
        <planeGeometry args={[r * 2 * sideK, 0.036]} />
      </mesh>;
    })}
  </group>;
};

// =====================================================================================================
// DARK EVIDENCE PAD (high-contrast forensic tray so beans, corn, onion, and mini cuffs read cleanly)
// =====================================================================================================
export const EvidencePad: React.FC<{position: V3; w?: number; d?: number; yaw?: number}> = ({position, w = 0.46, d = 0.34, yaw = 0}) => (
  <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.006, 0]} material={M('#1F262B', 0.75)} castShadow receiveShadow><boxGeometry args={[w, 0.012, d]} /></mesh>
    <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} material={M('#2C363D', 0.85)}><planeGeometry args={[w - 0.02, d - 0.02]} /></mesh>
  </group>
);

// =====================================================================================================
// SEIZED KRAPOW CONTAINER (plastic evidence box holding the confiscated krapow + big red "ยึด" stamp)
// =====================================================================================================
export const SeizedBox: React.FC<{position: V3; yaw?: number; stamped?: number}> = ({position, yaw = 0, stamped = 0}) => {
  const boxMat = M('#E6F1F5', 0.15, 0.05, {transparent: true, opacity: 0.45}, 'sbox');
  const lid = M('#DCE8EC', 0.2, 0.1, {transparent: true, opacity: 0.55}, 'slid');
  const tag = label('ep42-seize', 384, 160, '#F7F2E4', '#C6221C', ['ยึดของกลาง', 'กะเพราหมูกรอบ'], 58);
  return <group position={position} rotation={[0, yaw, 0]}>
    {/* krapow pile inside */}
    <mesh position={[0, 0.04, 0]} scale={[0.11, 0.035, 0.085]} material={PM('#7A4320', 'pork')}><boxGeometry args={[1, 1, 1]} /></mesh>
    {Array.from({length: 10}, (_, i) => <mesh key={i} geometry={BOX} position={[(hash(i) - 0.5) * 0.14, 0.058 + hash(i * 3) * 0.012, (hash(i * 5) - 0.5) * 0.1]} rotation={[0.2, hash(i * 7) * 3, 0.2]} scale={[0.03, 0.018, 0.022]} material={PM(i % 3 === 0 ? '#245721' : '#C98A3E', 'sb')} />)}
    {/* clear container */}
    <mesh position={[0, 0.055, 0]} material={boxMat} castShadow><boxGeometry args={[0.24, 0.11, 0.18]} /></mesh>
    <mesh position={[0, 0.114, 0]} material={lid}><boxGeometry args={[0.252, 0.012, 0.192]} /></mesh>
    {/* red stamp label on top & front */}
    {stamped > 0.02 && <>
      <mesh position={[0, 0.122, 0]} rotation={[-Math.PI / 2, 0, -0.08]} scale={cl(stamped)} material={tag}><planeGeometry args={[0.19, 0.08]} /></mesh>
      <mesh position={[0, 0.055, 0.092]} scale={cl(stamped)} material={tag}><planeGeometry args={[0.18, 0.075]} /></mesh>
    </>}
  </group>;
};

// =====================================================================================================
// FISH SAUCE BOTTLE (ขวดน้ำปลา/พริกน้ำปลา for the closing silent gag)
// =====================================================================================================
export const FishSauceBottle: React.FC<{position: V3; rotation?: V3; pouring?: number; t?: number}> = ({position, rotation = [0, 0, 0], pouring = 0, t = 0}) => {
  const glass = M('#EEF6F8', 0.1, 0, {transparent: true, opacity: 0.45}, 'fsglass');
  const sauce = PM('#481F0D', 'fssauce'), cap = PM('#2F8C42', 'fscap');
  const lbl = label('ep42-fs', 192, 128, '#F6E7C1', '#9E2A1C', ['น้ำปลา'], 58);
  const rz = rotation[2] ?? 0;
  // Tip of the bottle neck in world space (local [0, 0.18, 0] rotated by rz around Z)
  const tipX = -Math.sin(rz) * 0.18, tipY = Math.cos(rz) * 0.18;
  return <group position={position}>
    <group rotation={rotation}>
      <mesh position={[0, 0.06, 0]} material={sauce}><cylinderGeometry args={[0.024, 0.026, 0.095, 10]} /></mesh>
      <mesh position={[0, 0.065, 0]} material={glass} castShadow><cylinderGeometry args={[0.028, 0.03, 0.13, 12]} /></mesh>
      <mesh position={[0, 0.145, 0]} material={glass}><cylinderGeometry args={[0.012, 0.026, 0.035, 10]} /></mesh>
      <mesh position={[0, 0.168, 0]} material={cap}><cylinderGeometry args={[0.014, 0.014, 0.018, 10]} /></mesh>
      <mesh position={[0, 0.062, 0.031]} material={lbl}><planeGeometry args={[0.044, 0.032]} /></mesh>
    </group>
    {/* Drops fall straight down in world -Y from the tilted spout onto the rice */}
    {pouring > 0.05 && [0, 1, 2].map((i) => {
      const u = ((t * 2.8 + i * 0.33) % 1);
      return <mesh key={i} geometry={CYL} position={[tipX, tipY - 0.015 - u * 0.14, 0]} scale={[0.0045, 0.015, 0.0045]} material={MB('#4A2310', 'fsdrop')} />;
    })}
  </group>;
};
