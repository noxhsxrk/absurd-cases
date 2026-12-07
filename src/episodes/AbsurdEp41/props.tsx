import React, {useMemo} from 'react';
import * as THREE from 'three';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {Handcuffs} from '../AbsurdEp1/props';
import {Skyline, CloudsDrift, SwayTree, PowerLine, Bush} from '../lifekit/props';
import {HP, hash, add} from '../lifekit/acts';
import {bw} from '../lifekit/stage';

/** EP41 — the new things only: the fuel nozzle (held, hung up, cuffed), its pump and meter, the station, the road home, a fuel gauge, turned-out pockets,
 *  a key, the station's bicycle and the air post. Everything else comes from earlier episodes and lifekit. The station is invented (ปั๊มเจริญ). */
export type V3 = [number, number, number];
const cl = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };
const mats = new Map<string, THREE.Material>();
const once = (k: string, f: () => THREE.Material) => { if (!mats.has(k)) mats.set(k, f()); return mats.get(k)!; };
const pic = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, lit = false) => once(key, () => lit ? new THREE.MeshBasicMaterial({map: tex(key, w, h, draw), toneMapped: false}) : new THREE.MeshStandardMaterial({map: tex(key, w, h, draw), roughness: 0.7}));
const Box: React.FC<{p: V3; s: V3; m: THREE.Material; r?: V3; cast?: boolean}> = ({p, s, m, r, cast = true}) => <mesh position={p} rotation={r} material={m} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>;
const text = (key: string, w: number, h: number, bg: string, fg: string, s: string, px: number, lit = false) => pic(key, w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = F(800, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, w / 2, h / 2 + px * 0.04); }, lit);

// =====================================================================================================
// THE ACCUSED
// =====================================================================================================
export const FUEL = ['#2E9A57', '#E2A92B', '#C8372D', '#2F67B1'];
const BLK = () => M('#1E2024', 0.75), STEEL = () => M('#B9BEC4', 0.35, 0.5);
const aimQ = (d: V3) => { const z = new THREE.Vector3(...d).normalize(); const up = Math.abs(z.y) > 0.97 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0); const x = up.clone().cross(z).normalize(), y = z.clone().cross(x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
/** the fuel nozzle. `at` = where the hand holds it, `dir` = where the spout points. It is shaped like what he says it is. */
export const Nozzle: React.FC<{at: V3; dir: V3; c?: number; s?: number; drip?: number}> = ({at, dir, c = 0, s = 1.35, drip = 0}) => { const q = useMemo(() => aimQ(dir), [dir[0], dir[1], dir[2]]); const col = M(FUEL[c], 0.5);
  return <group position={at} quaternion={q} scale={s}>
    <Box p={[0, 0.055, 0.06]} s={[0.062, 0.075, 0.2]} m={col} /><Box p={[0, 0.05, 0.175]} s={[0.05, 0.055, 0.05]} m={STEEL()} />
    <mesh position={[0, 0.045, 0.29]} rotation={[HP, 0, 0]} material={STEEL()} castShadow><cylinderGeometry args={[0.014, 0.017, 0.2, 10]} /></mesh><mesh position={[0, 0.03, 0.41]} rotation={[HP + 0.35, 0, 0]} material={STEEL()} castShadow><cylinderGeometry args={[0.013, 0.014, 0.07, 10]} /></mesh>
    <Box p={[0, 0.0, -0.075]} s={[0.046, 0.13, 0.055]} r={[0.5, 0, 0]} m={BLK()} /><Box p={[0, 0.018, 0.02]} s={[0.018, 0.012, 0.13]} r={[0.25, 0, 0]} m={STEEL()} /><Box p={[0, -0.035, 0.03]} s={[0.02, 0.014, 0.17]} r={[-0.12, 0, 0]} m={BLK()} /><Box p={[0, 0.0, 0.113]} s={[0.02, 0.075, 0.014]} m={BLK()} />
    {drip > 0 && <mesh position={[0, 0.0, 0.44]} material={M('#D9A23A', 0.1)} scale={0.6 + drip}><sphereGeometry args={[0.009, 8, 6]} /></mesh>}</group>; };
export const tail = (at: V3, dir: V3, s = 1.35): V3 => { const v = new THREE.Vector3(0, -0.055 * s, -0.11 * s).applyQuaternion(aimQ(dir)); return [at[0] + v.x, at[1] + v.y, at[2] + v.z]; };
export const tip = (at: V3, dir: V3, s = 1.35): V3 => { const v = new THREE.Vector3(0, 0.03 * s, 0.43 * s).applyQuaternion(aimQ(dir)); return [at[0] + v.x, at[1] + v.y, at[2] + v.z]; };
export const Hose: React.FC<{a: V3; b: V3; sag?: number; r?: number; color?: string}> = ({a, b, sag = 0.5, r = 0.017, color = '#1B1D21'}) => { const geo = useMemo(() => { const m: V3 = [(a[0] + b[0]) / 2, Math.max(0.05, Math.min(a[1], b[1]) - sag), (a[2] + b[2]) / 2 + 0.1];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...a), new THREE.Vector3(a[0], a[1] - 0.12, a[2] + 0.08), new THREE.Vector3(...m), new THREE.Vector3(...b)]), 26, r, 7); }, [a.join(), b.join(), sag, r]); return <mesh geometry={geo} material={M(color, 0.6)} castShadow />; };

/** the hose of a nozzle that is hung up: down its left side, a loop, into the pump: it crosses neither the nozzle nor the meter */
const Hang: React.FC<{a: V3; b: V3}> = ({a, b}) => { const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, [a[0] - 0.07, a[1] - 0.02, a[2] + 0.05], [a[0] - 0.14, a[1] - 0.2, a[2] + 0.02], [a[0] - 0.15, 0.6, a[2] - 0.02], [a[0] - 0.12, 0.4, a[2] - 0.06], [b[0], 0.46, 0.36], b].map((q) => new THREE.Vector3(...(q as V3)))), 30, 0.017, 7), [a.join(), b.join()]); return <mesh geometry={geo} material={M('#1B1D21', 0.6)} castShadow />; };
/** one pump: 1.5 wide, 2.1 high, its face on +z at 0.3. Four nozzles in their holsters at NX[i]. */
export const NX = [-0.54, -0.18, 0.18, 0.54], HY = 1.1, HZ = 0.43, DOWN: V3 = [0, -0.93, -0.36];
export const holster = (px: number, i: number): V3 => [px + NX[i], HY, HZ];
const meter = (baht: number) => { const b = Math.round(baht); return pic('ep41-m' + b, 512, 300, (g) => { g.fillStyle = '#0D130F'; g.fillRect(0, 0, 512, 300); const row = (y: number, l: string, v: string, px: number, c: string) => { g.fillStyle = '#9FB3A4'; g.font = F(700, 34); g.textAlign = 'left'; g.fillText(l, 22, y); g.fillStyle = c; g.font = F(800, px); g.textAlign = 'right'; g.fillText(v, 492, y + 8); };
  row(120, 'บาท', b.toLocaleString('en-US'), b > 99999 ? 104 : 128, '#FF5A3C'); row(246, 'ลิตร', (b / 40).toFixed(2), 84, '#7CE08A'); }, true); };
/** out[i] = this nozzle is in someone's hand (its hose then goes to `held`); cuff(i) 0…1 the cuff on it */
export const Pump: React.FC<{x: number; baht?: number; out?: number; held?: V3; cuff?: (i: number) => number; hook?: number; no?: number}> = ({x, baht = 0, out = -1, held, cuff, no = 1}) => <group>
  <Box p={[x, 1.2, 0]} s={[1.5, 1.8, 0.56]} m={M('#F1F0EA', 0.5)} /><Box p={[x, 2.14, 0]} s={[1.56, 0.12, 0.64]} m={M('#C8372D', 0.5)} /><Box p={[x, 0.28, 0]} s={[1.52, 0.2, 0.6]} m={M('#4A4E55', 0.8)} />
  <Box p={[x, 1.68, 0.285]} s={[1.0, 0.6, 0.03]} m={M('#25292F', 0.6)} cast={false} /><mesh position={[x, 1.68, 0.303]} material={meter(baht)}><planeGeometry args={[0.92, 0.54]} /></mesh><mesh position={[x + 0.63, 1.82, 0.285]} material={text('ep41-no' + no, 128, 128, '#C8372D', '#FFFFFF', String(no), 100)}><planeGeometry args={[0.18, 0.18]} /></mesh>
  <Box p={[x, 1.02, 0.288]} s={[1.42, 0.56, 0.02]} m={M('#D5D6D2', 0.6)} cast={false} />
  {NX.map((nx, i) => { const h = holster(x, i); const a: V3 = [x + nx - 0.08, 0.5, 0.2]; const c = cuff ? cuff(i) : 0; return <group key={i}><Box p={[a[0], 0.49, 0.3]} s={[0.075, 0.075, 0.07]} m={STEEL()} /><Box p={[x + nx, 0.98, 0.32]} s={[0.2, 0.42, 0.06]} m={BLK()} /><Box p={[x + nx, 1.24, 0.31]} s={[0.24, 0.06, 0.04]} m={M(FUEL[i], 0.5)} cast={false} /><Box p={[x + nx + 0.1, 0.98, 0.4]} s={[0.018, 0.4, 0.14]} m={STEEL()} /><Box p={[x + nx - 0.1, 0.98, 0.4]} s={[0.018, 0.4, 0.14]} m={STEEL()} />
    {i === out && held ? null : <><Nozzle at={h} dir={DOWN} c={i} /><Hang a={tail(h, DOWN)} b={a} /></>}{i === out && held && <Hose a={a} b={held} sag={0.5} />}
    {c > 0 && <Handcuffs k={c} position={[x + nx + 0.15, 1.02, 0.52]} rotation={[0.15, 0.1, 0.35]} size={3.1} />}</group>; })}</group>;

// =====================================================================================================
// THE STATION: the island along x at z 0 (pumps face +z), the canopy over it, the shop at z −13, the forecourt to ±14
// =====================================================================================================
export const PX = [0, -2.3, 2.3];
const SUN = (r: number, at: V3 = [0, 0, 0]) => <><hemisphereLight args={['#E6EEF4', '#7A7264', 1.25]} /><directionalLight position={[at[0] + 8, at[1] + 15, at[2] + 13]} target-position={at} color="#FFF0D4" intensity={2.0} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-far={70} shadow-bias={-0.0008} /></>;
export const Station: React.FC<{t: number; pumps: React.ReactNode; r?: number}> = ({t, pumps, r = 11}) => <group>{SUN(r)}
  <mesh rotation={[-HP, 0, 0]} material={M('#B9B7AE', 0.95)} receiveShadow><planeGeometry args={[34, 34]} /></mesh><mesh rotation={[-HP, 0, 0]} position={[0, -0.03, 0]} material={M('#7E9A62', 0.95)} receiveShadow><circleGeometry args={[90, 40]} /></mesh>
  <mesh rotation={[-HP, 0, 0]} position={[0, 0.04, 14]} material={M('#5A5E64', 0.95)} receiveShadow><planeGeometry args={[120, 6]} /></mesh>{Array.from({length: 14}, (_, i) => <Box key={i} p={[-26 + i * 4, 0.07, 14]} s={[2, 0.006, 0.12]} m={MB('#F4E9B8')} cast={false} />)}
  {[-1, 1].map((s) => <Box key={s} p={[0, 0.008, s * 1.25]} s={[7.4, 0.006, 0.09]} m={M('#E2A92B', 0.9)} cast={false} />)}
  <Box p={[0, 0.09, 0]} s={[7.2, 0.18, 0.95]} m={M('#E7E4DA', 0.9)} /><Box p={[0, 0.1, 0.48]} s={[7.2, 0.12, 0.02]} m={M('#C8372D', 0.8)} cast={false} />{pumps}
  {[-3.45, 3.45].map((x) => <Box key={x} p={[x, 2.2, 0]} s={[0.26, 4.2, 0.26]} m={M('#E9E8E2', 0.7)} />)}
  <group><Box p={[0, 4.5, 0]} s={[8.4, 0.16, 5.4]} m={M('#F3F2EC', 0.8)} /><Box p={[0, 4.62, 2.74]} s={[8.6, 0.62, 0.1]} m={M('#C8372D', 0.6)} /><Box p={[0, 4.62, -2.74]} s={[8.6, 0.62, 0.1]} m={M('#C8372D', 0.6)} />{[-1, 1].map((s) => <Box key={s} p={[s * 4.26, 4.62, 0]} s={[0.1, 0.62, 5.5]} m={M('#C8372D', 0.6)} />)}
    <mesh position={[0, 4.62, 2.8]} material={text('ep41-sign', 900, 130, '#C8372D', '#FFFFFF', 'ปั๊มเจริญ', 104)}><planeGeometry args={[3.7, 0.54]} /></mesh><mesh position={[0, 4.6, 0]} rotation={[-HP, 0, 0]} material={text('ep41-top', 900, 420, '#F3F2EC', '#C8372D', 'ปั๊มเจริญ', 220)}><planeGeometry args={[6.4, 3.0]} /></mesh>
    {[-2.3, 0, 2.3].map((x) => <Box key={x} p={[x, 4.4, 0.9]} s={[1.2, 0.04, 0.3]} m={MB('#FFFBEA')} cast={false} />)}</group>
  {/* the shop */}<Box p={[0, 1.6, -14]} s={[11, 3.2, 3]} m={M('#E9E2D2', 0.9)} /><Box p={[0, 3.3, -13]} s={[11.4, 0.5, 1.4]} m={M('#2F67B1', 0.7)} /><mesh position={[0, 3.3, -12.29]} material={text('ep41-shop', 900, 110, '#2F67B1', '#FFFFFF', 'ร้านสะดวกซื้อ', 80)}><planeGeometry args={[3.9, 0.46]} /></mesh>{[-3.6, -1.2, 1.2, 3.6].map((x) => <Box key={x} p={[x, 1.35, -12.48]} s={[2.1, 2.2, 0.04]} m={M('#7FA3B5', 0.2, 0.2)} cast={false} />)}
  {[[-10, -6], [10.5, -5], [-13, 3], [13.5, 2], [-12, 10], [12.5, 9.5]].map(([x, z], i) => <SwayTree key={i} position={[x, 0, z]} t={t} seed={i} scale={1.1} />)}{[-7, 7.5].map((x, i) => <Bush key={x} position={[x, 0, -12.6]} t={t} seed={i} flowers />)}
  <Skyline t={t} r0={60} r1={85} n={70} /><CloudsDrift t={t} y={34} n={8} center={[0, 0, -30]} /></group>;
/** the air post: a red box with a gauge and a coiled hose */
export const AirPost: React.FC<{position: V3; held?: V3; yaw?: number; h?: number}> = ({position, held, yaw = 0, h = 1.55}) => <group><group position={position} rotation={[0, yaw, 0]}><Box p={[0, h / 2, 0]} s={[0.16, h, 0.16]} m={M('#4A4E55', 0.7)} /><Box p={[0, h + 0.2, 0]} s={[0.46, 0.6, 0.26]} m={M('#C8372D', 0.5)} /><mesh position={[0, h + 0.32, 0.135]} material={text('ep41-air', 256, 128, '#C8372D', '#FFFFFF', 'เติมลม', 72)}><planeGeometry args={[0.42, 0.21]} /></mesh><mesh position={[0, h + 0.08, 0.14]} rotation={[HP, 0, 0]} material={M('#F3F1E8', 0.5)}><cylinderGeometry args={[0.085, 0.085, 0.02, 20]} /></mesh></group>
  {held && <Hose a={add(position, [0, h - 0.04, 0.12])} b={held} sag={0.5} r={0.013} color="#D8632B" />}</group>;
/** the chuck of the air hose: a short brass gun, points along dir */
export const Chuck: React.FC<{at: V3; dir: V3; s?: number}> = ({at, dir, s = 1.3}) => <group position={at} quaternion={aimQ(dir)} scale={s}><Box p={[0, 0.04, 0.05]} s={[0.045, 0.05, 0.16]} m={M('#C9A13B', 0.35, 0.4)} /><mesh position={[0, 0.04, 0.19]} rotation={[HP, 0, 0]} material={STEEL()} castShadow><cylinderGeometry args={[0.013, 0.016, 0.14, 8]} /></mesh><Box p={[0, -0.02, -0.03]} s={[0.035, 0.11, 0.045]} r={[0.35, 0, 0]} m={BLK()} /></group>;

// =====================================================================================================
// THE ROAD HOME (along z) · THE GAUGE
// =====================================================================================================
export const Road: React.FC<{t: number; at?: V3; r?: number}> = ({t, at = [0, 0, 0], r = 16}) => <group>{SUN(r, at)}
  <mesh rotation={[-HP, 0, 0]} position={[0, -0.03, 0]} material={M('#86A166', 0.95)} receiveShadow><planeGeometry args={[160, 260]} /></mesh><mesh rotation={[-HP, 0, 0]} material={M('#5F6369', 0.95)} receiveShadow><planeGeometry args={[7, 260]} /></mesh>
  {Array.from({length: 44}, (_, i) => <Box key={i} p={[0, 0.008, -88 + i * 4]} s={[0.13, 0.006, 2]} m={MB('#F4E9B8')} cast={false} />)}{[-1, 1].map((s) => <Box key={s} p={[s * 3.3, 0.008, 0]} s={[0.1, 0.006, 260]} m={M('#F1EFE6', 0.9)} cast={false} />)}
  {Array.from({length: 26}, (_, i) => <SwayTree key={i} position={[(i % 2 ? 1 : -1) * (6 + 5 * hash(i * 3)), 0, -80 + i * 6.2]} t={t} seed={i} scale={0.9 + 0.5 * hash(i)} />)}
  <PowerLine a={[4.8, 0, -80]} b={[4.8, 0, 80]} poles={8} t={t} /><Skyline t={t} r0={95} r1={125} n={80} /><CloudsDrift t={t} y={34} n={9} /></group>;
/** the dashboard: the needle (f 1 = full, 0 = empty), the fuel lamp, the wheel */
export const Gauge: React.FC<{f: number; lamp: number; t: number}> = ({f, lamp, t}) => <group><ambientLight intensity={1.5} /><directionalLight position={[1, 3, 4]} intensity={1.6} />
  <Box p={[0, 0, -0.15]} s={[3, 4, 0.1]} m={M('#25282E', 0.85)} /><Box p={[0, 0.62, -0.02]} s={[2, 0.16, 0.3]} m={M('#33373F', 0.8)} />
  <mesh position={[0, 0.1, -0.09]} material={pic('ep41-g', 700, 700, (g) => { g.fillStyle = '#25282E'; g.fillRect(0, 0, 700, 700); g.fillStyle = '#0B0D10'; g.beginPath(); g.arc(350, 350, 335, 0, 7); g.fill(); g.strokeStyle = '#C9CED6'; g.lineWidth = 12; g.stroke(); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.12 + 0.76 * (i / 8)); g.strokeStyle = i < 2 ? '#FF4A34' : '#F2F4F7'; g.lineWidth = i % 4 ? 8 : 16; g.beginPath(); g.moveTo(350 + Math.cos(a) * 300, 400 + Math.sin(a) * 300); g.lineTo(350 + Math.cos(a) * (i % 4 ? 262 : 240), 400 + Math.sin(a) * (i % 4 ? 262 : 240)); g.stroke(); }
    g.font = F(800, 92); g.textAlign = 'center'; g.fillStyle = '#FF4A34'; g.fillText('E', 120, 470); g.fillStyle = '#F2F4F7'; g.fillText('F', 580, 470); g.font = F(700, 52); g.fillText('น้ำมัน', 350, 300); })}><planeGeometry args={[0.95, 0.95]} /></mesh>
  <group position={[0, 0.032, -0.07]} rotation={[0, 0, Math.PI * (0.88 - 0.76 * f) - HP + 0.012 * Math.sin(t * 40)]}><Box p={[0, 0.17, 0]} s={[0.022, 0.4, 0.012]} m={MB('#FF4A34')} cast={false} /><mesh rotation={[HP, 0, 0]} material={M('#3A3E46', 0.4)}><cylinderGeometry args={[0.05, 0.05, 0.03, 20]} /></mesh></group>
  <mesh position={[0, -0.18, -0.075]} material={pic('ep41-l' + (lamp > 0.5 ? 1 : 0), 200, 200, (g) => { g.fillStyle = '#0B0D10'; g.fillRect(0, 0, 200, 200); g.fillStyle = lamp > 0.5 ? '#FFB02E' : '#3A3426'; g.fillRect(50, 40, 70, 120); g.fillRect(38, 156, 94, 14); g.lineWidth = 12; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(120, 80); g.lineTo(146, 100); g.lineTo(146, 146); g.lineTo(164, 146); g.lineTo(164, 76); g.lineTo(140, 52); g.stroke(); g.fillStyle = '#0B0D10'; g.fillRect(62, 54, 46, 36); }, true)}><planeGeometry args={[0.2, 0.2]} /></mesh>
  <mesh position={[0, -0.62, 0.28]} rotation={[-0.35, 0, 0]} material={M('#14161A', 0.6)}><torusGeometry args={[0.62, 0.045, 10, 40]} /></mesh></group>;

// =====================================================================================================
// SMALL THINGS
// =====================================================================================================
/** his trouser pockets, pulled inside out: two white linings at the hips. k 0…1 */
export const Pockets: React.FC<{I: any; yaw: number; k: number; t: number; w?: number}> = ({I, yaw, k, t, w = 0.145}) => { if (k <= 0.01) return null; const h = bw(I, 'Bip01_Pelvis'); const c = Math.cos(yaw), s = Math.sin(yaw);
  return <>{[-1, 1].map((q) => { const x = q * w, z = 0.12; return <mesh key={q} position={[h[0] + c * x + s * z, h[1] + 0.11 - 0.055 * k, h[2] - s * x + c * z]} rotation={[0, yaw + q * 0.5, q * (0.22 + 0.04 * Math.sin(t * 7 + q)), 'YXZ'] as any} scale={[1, k, 1]} material={M('#FBF8EE', 0.95)} castShadow><cylinderGeometry args={[0.028, 0.05, 0.14, 6]} /></mesh>; })}</>; };
/** a fan of banknotes; origin = the pinch */
export const Notes: React.FC<{position: V3; rotation?: V3; n?: number}> = ({position, rotation, n = 5}) => <group position={position} rotation={rotation}>{Array.from({length: n}, (_, i) => <group key={i} rotation={[0, 0, (i - (n - 1) / 2) * -0.26]}><mesh position={[0, 0.12, i * 0.003]} material={once('ep41-note', () => new THREE.MeshStandardMaterial({side: THREE.DoubleSide, roughness: 0.9, map: tex('ep41-note', 150, 320, (g) => { g.fillStyle = '#C9B79B'; g.fillRect(0, 0, 150, 320); g.strokeStyle = '#7C6A4E'; g.lineWidth = 8; g.strokeRect(8, 8, 134, 304); g.fillStyle = '#7C6A4E'; g.save(); g.translate(75, 160); g.rotate(HP); g.font = F(800, 70); g.textAlign = 'center'; g.fillText('1000', 0, 24); g.restore(); })}))} castShadow><planeGeometry args={[0.1, 0.215]} /></mesh></group>)}</group>;
export const Key: React.FC<{position: V3; turn: number; s?: number}> = ({position, turn, s = 1}) => <group position={position} scale={s} rotation={[0, 0, turn]}><mesh material={M('#D8B24A', 0.3, 0.5)} position={[0, 0, 0.09]} rotation={[0, HP, 0]} castShadow><torusGeometry args={[0.026, 0.008, 8, 18]} /></mesh><Box p={[0, 0, 0.025]} s={[0.012, 0.012, 0.08]} m={M('#D8B24A', 0.3, 0.5)} /><Box p={[0, -0.012, -0.004]} s={[0.01, 0.022, 0.02]} m={M('#D8B24A', 0.3, 0.5)} /></group>;
/** the station's bicycle: faces +z, saddle at y 0.9; a blue lamp on the bars. roll = wheel angle, flat 0…1 = the front tyre is down */
export const Bicycle: React.FC<{position: V3; yaw?: number; roll: number; t: number; flat?: number; lean?: number}> = ({position, yaw = 0, roll, t, flat = 0, lean = 0}) => { const fr = M('#7C1F27', 0.5), st = STEEL(); const bar = (a: V3, b: V3, r = 0.018, m: THREE.Material = fr) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())} material={m} castShadow><cylinderGeometry args={[r, r, d.length(), 8]} /></mesh>; };
  const on = Math.floor(t * 7) % 2; const wheel = (z: number, f: number) => <group position={[0, 0.34 - 0.07 * f, z]}><mesh rotation={[0, HP, 0]} scale={[1, 1 - 0.1 * f, 1]} material={BLK()} castShadow><torusGeometry args={[0.32, 0.024 + 0.012 * f, 8, 30]} /></mesh><group rotation={[roll, 0, 0]}>{[0, 1, 2, 3].map((i) => <mesh key={i} rotation={[i * Math.PI / 4, 0, 0]} material={st}><boxGeometry args={[0.006, 0.62, 0.006]} /></mesh>)}</group></group>;
  return <group position={position} rotation={[0, yaw, lean, 'YXZ'] as any}>{wheel(0.56, flat)}{wheel(-0.52, 0)}
    {bar([0, 0.34, -0.52], [0, 0.82, -0.2])}{bar([0, 0.3, -0.05], [0, 0.86, -0.22])}{bar([0, 0.3, -0.05], [0, 0.34, -0.52])}{bar([0, 0.3, -0.05], [0, 0.8, 0.42])}{bar([0, 0.78, -0.2], [0, 0.82, 0.42])}{bar([0, 0.34, 0.56], [0, 1.0, 0.36])}{bar([0, 1.0, 0.36], [0, 1.2, 0.26], 0.014, st)}{bar([-0.2, 1.2, 0.26], [0.2, 1.2, 0.26], 0.014, st)}{[-1, 1].map((q) => <React.Fragment key={q}>{bar([q * 0.2, 1.2, 0.26], [q * 0.28, 1.19, 0.08], 0.016, BLK())}</React.Fragment>)}{flat > 0 && <Box p={[0, 0.028, 0.56]} s={[0.1, 0.05, 0.34]} m={BLK()} />}
    <Box p={[0, 0.89, -0.24]} s={[0.16, 0.06, 0.26]} m={BLK()} /><Box p={[0, 0.86, 0.62]} s={[0.36, 0.24, 0.26]} m={M('#8C7A5A', 0.9)} />
    <group position={[0, 0.3, -0.05]} rotation={[roll * 0.45, 0, 0]}>{[-1, 1].map((s) => <React.Fragment key={s}><Box p={[s * 0.07, s * 0.08, 0]} s={[0.02, 0.17, 0.025]} m={st} /><Box p={[s * 0.13, s * 0.165, 0]} s={[0.1, 0.025, 0.07]} m={BLK()} /></React.Fragment>)}</group>
    <Box p={[0, 1.0, 0.62]} s={[0.22, 0.05, 0.14]} m={M('#2A2D33', 0.5)} /><Box p={[-0.055, 1.065, 0.62]} s={[0.1, 0.09, 0.12]} m={MB(on ? '#FF2A2A' : '#5A1414', 'ep41r')} cast={false} /><Box p={[0.055, 1.065, 0.62]} s={[0.1, 0.09, 0.12]} m={MB(on ? '#14225A' : '#3A6BFF', 'ep41b')} cast={false} /></group>; };
/** a megaphone; origin = the grip, the bell points local +z and is open toward the lens */
export const Horn: React.FC<{position: V3; rotation?: V3}> = ({position, rotation}) => <group position={position} rotation={rotation}><mesh position={[0, 0.07, 0.12]} rotation={[HP, 0, 0]} material={once('ep41-horn', () => new THREE.MeshStandardMaterial({color: '#F2F2EE', roughness: 0.5, side: THREE.DoubleSide}))} castShadow><cylinderGeometry args={[0.115, 0.035, 0.3, 16, 1, true]} /></mesh><mesh position={[0, 0.07, 0.27]} material={M('#C62828', 0.4)}><torusGeometry args={[0.115, 0.012, 6, 20]} /></mesh><mesh position={[0, 0.07, -0.05]} rotation={[HP, 0, 0]} material={BLK()}><cylinderGeometry args={[0.042, 0.042, 0.08, 10]} /></mesh><Box p={[0, 0, 0]} s={[0.03, 0.12, 0.04]} m={BLK()} /></group>;
/** the thief's bag */
export const Loot: React.FC<{position: V3; rotation?: V3}> = ({position, rotation}) => <group position={position} rotation={rotation}><mesh material={M('#B79A68', 0.95)} castShadow scale={[1, 1.1, 0.85]}><sphereGeometry args={[0.2, 9, 7]} /></mesh><mesh position={[0, 0.23, 0]} material={M('#8F754A', 0.95)}><cylinderGeometry args={[0.08, 0.05, 0.1, 8]} /></mesh><mesh position={[0, 0, 0.172]} material={once('ep41-loot', () => new THREE.MeshBasicMaterial({transparent: true, map: tex('ep41-loot', 128, 128, (g) => { g.fillStyle = '#5A4526'; g.font = F(800, 110); g.textAlign = 'center'; g.fillText('฿', 64, 104); })}))}><planeGeometry args={[0.2, 0.2]} /></mesh></group>;
