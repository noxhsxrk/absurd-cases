import React from 'react';
import * as THREE from 'three';
import {MB, M, tex, F} from '../../pov/lib/tex';
import {PM} from '../AbsurdEp1/boxcast';
import {label} from '../AbsurdEp8/props';
import {Handcuffs} from '../AbsurdEp1/props';
import {HANDLE} from './data';

/** EP31 คดีป้ายชื่อตุ๊กตา — the new things only: faceless green plushes (original shapes: no real character's look), the name tag, the shop on
 *  opening day, the line-up room, the phone feed, the tour bus and the fans' green caps. */
export type V3 = [number, number, number];
const hash = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const GREENS = ['#6CC46A', '#4FAF6B', '#8DD36A', '#3E9B5C', '#78C88E', '#5DBA4F'];

// =====================================================================================================
// THE PLUSH: soft, faceless, green. Origin = the bottom middle; ~0.22 m tall at s 1. cuff 0…1 = the tiny handcuffs snapped round its middle.
// kind 'hog' = the one on the podium (cream belly, a green fluffy back, one pink flower); the rest are plain green shapes for the shelves.
// =====================================================================================================
export type PlushKind = 'hog' | 'bean' | 'ball' | 'drop' | 'sprout';
export const KINDS: PlushKind[] = ['bean', 'ball', 'drop', 'sprout', 'hog'];
export const Plush: React.FC<{position: V3; yaw?: number; kind?: PlushKind; c?: string; s?: number; cuff?: number; squash?: number}> = ({position, yaw = 0, kind = 'ball', c = GREENS[0], s = 1, cuff = 0, squash = 0}) => {
  const g = PM(c, 'pl' + c), dark = PM(new THREE.Color(c).multiplyScalar(0.8).getStyle(), 'pld' + c);
  const sq = 1 - 0.12 * squash;
  return <group position={position} rotation={[0, yaw, 0]} scale={[s * (1 + 0.06 * squash), s * sq, s * (1 + 0.06 * squash)]}>
    {kind === 'hog' && <Hog />}
    {kind === 'bean' && <><mesh position={[0, 0.11, 0]} scale={[0.85, 1.25, 0.8]} material={g} castShadow><sphereGeometry args={[0.09, 12, 10]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.04, 0.24, 0]} rotation={[0, 0, -k * 0.35]} material={dark}><coneGeometry args={[0.018, 0.07, 6]} /></mesh>)}</>}
    {kind === 'ball' && <><mesh position={[0, 0.1, 0]} material={g} castShadow><sphereGeometry args={[0.1, 12, 10]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.075, 0.18, 0]} rotation={[0, 0, -k * 0.7]} scale={[1, 1.6, 0.45]} material={dark}><sphereGeometry args={[0.03, 8, 6]} /></mesh>)}</>}
    {kind === 'drop' && <><mesh position={[0, 0.085, 0]} material={g} castShadow><sphereGeometry args={[0.085, 12, 10]} /></mesh>
      <mesh position={[0, 0.2, 0]} material={g}><coneGeometry args={[0.06, 0.14, 12]} /></mesh></>}
    {kind === 'sprout' && <><mesh position={[0, 0.08, 0]} scale={[1.2, 0.85, 1]} material={g} castShadow><sphereGeometry args={[0.09, 12, 10]} /></mesh>
      <mesh position={[0, 0.17, 0]} material={M('#3A6B2A', 0.8)}><cylinderGeometry args={[0.006, 0.006, 0.05, 5]} /></mesh>
      {[-1, 1].map((k) => <mesh key={k} position={[k * 0.025, 0.2, 0]} rotation={[0, 0, -k * 1.0]} scale={[1, 0.45, 0.25]} material={dark}><sphereGeometry args={[0.03, 8, 6]} /></mesh>)}</>}
    {/* low on the front (the hog: round its front legs), never at eye height where the two rings read as glasses */}
    {cuff > 0.001 && <Handcuffs k={cuff} position={kind === 'hog' ? [-0.065, 0.03, 0.075] : [0, 0.025, 0.085]} size={0.9} />}
  </group>;
};
/** the hero plush, after the reference Nox sent (2026-12-02): white body, snout to −x with a black nose, four stubby legs, a big leafy
 *  green back with yellow dots, a pink five-petal flower with a dark leaf on each side of the head. No eyes or mouth (series rule 4). */
const Hog: React.FC = () => {
  const white = PM('#EEF0F7', 'hogw'), grass = PM('#93C873', 'hogg'), grass2 = PM('#7DB560', 'hogg2'), leaf = PM('#3F9A4C', 'hogleaf'), pink = PM('#F2A2AA', 'hogpink');
  const tufts: [number, number, number, number, number][] = [   // x, y, z, radius, tilt: the leafy back, from the head (−x) to past the rump
    [-0.045, 0.135, 0, 0.055, 0.2], [0.0, 0.15, 0, 0.065, 0], [0.05, 0.145, 0, 0.065, -0.2], [0.1, 0.125, 0, 0.06, -0.5], [0.135, 0.095, 0, 0.05, -0.8],
    [0.02, 0.13, 0.05, 0.055, 0], [0.02, 0.13, -0.05, 0.055, 0], [0.08, 0.115, 0.05, 0.05, -0.3], [0.08, 0.115, -0.05, 0.05, -0.3]];
  const spikes = Array.from({length: 14}, (_, i) => { const a = -0.3 + (i / 13) * 2.4, side = i % 2 ? 1 : -1;   // jagged leaf tips round the edge of the back
    return {p: [0.04 + Math.cos(a) * 0.1, 0.12 + Math.sin(a) * 0.07, side * 0.03] as V3, r: a - Math.PI / 2}; });
  const dots: V3[] = [[-0.02, 0.2, 0.03], [0.06, 0.19, 0.045], [0.11, 0.155, 0.04], [0.03, 0.2, -0.03], [0.1, 0.16, -0.04]];
  const flower = (s: number) => <group position={[-0.055, 0.108, s * 0.08]} rotation={[0, s > 0 ? 0 : Math.PI, 0.15]} scale={1.3}>
    <mesh position={[0.035, -0.02, -0.004]} rotation={[0, 0, -0.6]} scale={[1.5, 0.6, 0.3]} material={leaf}><sphereGeometry args={[0.025, 8, 6]} /></mesh>
    {Array.from({length: 5}, (_, i) => { const a = i * 1.2566 + 0.3; return <mesh key={i} position={[Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0.004]} rotation={[0, 0, a - Math.PI / 2]} scale={[0.8, 1.6, 0.35]} material={pink}><sphereGeometry args={[0.014, 8, 6]} /></mesh>; })}
    <mesh position={[0, 0, 0.008]} material={PM('#D97C88', 'hogpk2')}><sphereGeometry args={[0.009, 7, 5]} /></mesh>
  </group>;
  return <group>
    <mesh position={[0.01, 0.07, 0]} scale={[1.3, 0.85, 1.0]} material={white} castShadow><sphereGeometry args={[0.085, 16, 12]} /></mesh>
    <mesh position={[-0.105, 0.065, 0]} rotation={[0, 0, Math.PI / 2 + 0.1]} material={white} castShadow><coneGeometry args={[0.045, 0.06, 12]} /></mesh>
    <mesh position={[-0.14, 0.062, 0]} material={MB('#141418')}><sphereGeometry args={[0.009, 8, 6]} /></mesh>
    {[[-0.06, 0.045], [-0.06, -0.045], [0.07, 0.045], [0.07, -0.045]].map(([x, z], i) => <mesh key={i} position={[x, 0.016, z]} material={white} castShadow><cylinderGeometry args={[0.018, 0.02, 0.032, 8]} /></mesh>)}
    {tufts.map(([x, y, z, r, tl], i) => <mesh key={i} position={[x, y, z]} rotation={[0, 0, tl]} scale={[1.15, 0.6, 1.05]} material={i % 3 === 1 ? grass2 : grass} castShadow><sphereGeometry args={[r, 10, 8]} /></mesh>)}
    {spikes.map((s, i) => <mesh key={i} position={s.p} rotation={[0, 0, s.r]} scale={[1, 1, 0.5]} material={i % 2 ? grass2 : grass}><coneGeometry args={[0.022, 0.06, 6]} /></mesh>)}
    {dots.map((p, i) => <mesh key={i} position={p} scale={[1.4, 0.4, 1]} material={MB('#E8C53A')}><sphereGeometry args={[0.008, 6, 4]} /></mesh>)}
    {flower(1)}{flower(-1)}
  </group>;
};

/** the name tag on its little stand (a tent card): a green border, the name big. Origin = the bottom middle; it faces +z. */
export const NameTag: React.FC<{position: V3; yaw?: number; text: string; s?: number}> = ({position, yaw = 0, text, s = 1}) =>
  <group position={position} rotation={[0, yaw, 0]} scale={s}>
    <mesh position={[0, 0.05, 0.012]} rotation={[-0.22, 0, 0]} material={label('ep31-tag-' + text, 420, 230, '#FFFDF5', '#1F5E33', [text], 128, '#3E9B5C')}><planeGeometry args={[0.17, 0.093]} /></mesh>
    <mesh position={[0, 0.05, -0.012]} rotation={[0.22, 0, 0]} material={PM('#FFFDF5', 'tagb')}><planeGeometry args={[0.17, 0.093]} /></mesh>
  </group>;

// =====================================================================================================
// THE SHOP on opening day. Room x ±3.2, back wall z −3.0, glass front z +3.2 with two doors (x ±0.9) that swing in (door 0…1).
// The podium POD (0.15, −0.5): two white tiers, top at y 0.95, the 'hog' plush + its tag. The long shelf SHELF on the back wall: 3 tiers × 8.
// Side shelves on both walls. Banner and bunting over the back shelf, balloons at the doors. No brand: the sign says only "เปิดร้านวันแรก".
// =====================================================================================================
export const POD: V3 = [0.15, 0.95, -0.5];
export const SHELF = {z: -2.72, x0: -2.1, x1: 2.1, ys: [0.42, 0.88, 1.34], n: 8};
export const shelfSpots = () => SHELF.ys.flatMap((y, r) => Array.from({length: SHELF.n}, (_, i) => ({p: [SHELF.x0 + (i + 0.5) * (SHELF.x1 - SHELF.x0) / SHELF.n, y, SHELF.z + 0.02] as V3, kind: KINDS[(i + r * 3) % 4], c: GREENS[(i * 2 + r) % GREENS.length], i: r * SHELF.n + i})));
const ShelfUnit: React.FC<{position: V3; yaw?: number; w: number; ys: number[]; plush?: boolean; seed?: number}> = ({position, yaw = 0, w, ys, plush = true, seed = 0}) => {
  const wood = PM('#F4F1EA', 'shelf'), back = PM('#9FD6B0', 'shelfb');
  return <group position={position} rotation={[0, yaw, 0]}>
    <mesh position={[0, 0.85, -0.2]} material={back} receiveShadow><boxGeometry args={[w, 1.7, 0.04]} /></mesh>
    {[0.0, ...ys.map((y) => y - 0.02)].map((y, i) => <mesh key={i} position={[0, y + 0.02, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[w, 0.04, 0.4]} /></mesh>)}
    {[-1, 1].map((k) => <mesh key={k} position={[k * w / 2, 0.85, 0]} material={wood} castShadow><boxGeometry args={[0.04, 1.7, 0.4]} /></mesh>)}
    {plush && ys.flatMap((y, r) => Array.from({length: Math.round(w / 0.5)}, (_, i) => { const n = Math.round(w / 0.5), x = -w / 2 + (i + 0.5) * w / n, h = hash(seed + i * 7 + r * 13);
      return <Plush key={r + '-' + i} position={[x, y, 0]} kind={KINDS[Math.floor(h * 4)]} c={GREENS[Math.floor(hash(seed + i + r * 5) * GREENS.length)]} s={0.9 + 0.2 * h} />; }))}
  </group>;
};
export const Shop: React.FC<{t: number; door?: number; shelfPlush?: boolean}> = ({t, door = 0, shelfPlush = false}) => {
  const floor = tex('ep31-floor', 512, 512, (g) => { g.fillStyle = '#F1F0EA'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#D9D7CE'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }, [6, 6]);
  const wall = PM('#FBE7A8', 'shopwall'), side = PM('#CFEFD8', 'shopside');
  const glass = M('#BFE3F2', 0.1, 0.1, {transparent: true, opacity: 0.28}, 'glass31');
  const BAL = ['#FF5A5A', '#FFD23F', '#3FB7FF', '#7CDB6B', '#FF8AD8'];
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} receiveShadow><planeGeometry args={[6.4, 6.4]} /><meshStandardMaterial map={floor} roughness={0.35} /></mesh>
    <mesh position={[0, 1.6, -3.0]} material={wall} receiveShadow><planeGeometry args={[6.4, 3.2]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[k * 3.2, 1.6, 0.1]} rotation={[0, -k * Math.PI / 2, 0]} material={side} receiveShadow><planeGeometry args={[6.4, 3.2]} /></mesh>)}
    <mesh position={[0, 3.2, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={PM('#FFFFFF', 'ceil31')}><planeGeometry args={[6.4, 6.4]} /></mesh>
    {[-1.6, 0, 1.6].map((x) => <mesh key={x} position={[x, 3.17, 0.2]} material={MB('#FFF8E8')}><boxGeometry args={[1.2, 0.03, 0.25]} /></mesh>)}
    {/* the back shelf: its plushes are drawn by the shots (they get cuffed); the side shelves keep their own */}
    <ShelfUnit position={[0, 0, SHELF.z]} w={SHELF.x1 - SHELF.x0 + 0.1} ys={SHELF.ys} plush={shelfPlush} />
    {[-1, 1].map((k) => <ShelfUnit key={k} position={[k * 2.95, 0, -0.6]} yaw={-k * Math.PI / 2} w={2.6} ys={[0.42, 0.88, 1.34]} seed={k * 31 + 50} />)}
    {/* banner + bunting */}
    <mesh position={[0, 2.35, -2.97]} material={label('ep31-banner', 1024, 200, '#3E9B5C', '#FFFDF5', ['เปิดร้านวันแรก!'], 120, '#FFD23F')}><planeGeometry args={[3.4, 0.66]} /></mesh>
    {Array.from({length: 24}, (_, i) => { const x = -3.0 + i * 0.26, y = 2.95 - 0.18 * Math.sin((i / 23) * Math.PI);
      return <mesh key={i} position={[x, y, -2.9]} rotation={[0, 0, Math.PI]} material={MB(BAL[i % 5])}><circleGeometry args={[0.1, 3]} /></mesh>; })}
    {/* the podium */}
    <mesh position={[POD[0], 0.3, POD[2]]} material={PM('#FFFFFF', 'pod')} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.46, 0.6, 20]} /></mesh>
    <mesh position={[POD[0], 0.775, POD[2]]} material={PM('#F7C948', 'pod2')} castShadow receiveShadow><cylinderGeometry args={[0.3, 0.34, 0.35, 18]} /></mesh>
    {/* the glass front: two frames, two doors swinging inward on their outer hinges */}
    {[-1, 1].map((k) => <group key={k}>
      <mesh position={[k * 2.05, 1.6, 3.2]} material={glass}><planeGeometry args={[2.3, 3.2]} /></mesh>
      <mesh position={[k * 2.05, 0.05, 3.2]} material={M('#9AA0A6', 0.4, 0.6)}><boxGeometry args={[2.3, 0.1, 0.08]} /></mesh>
      <group position={[k * 0.9, 0, 3.2]} rotation={[0, -k * door * 1.6, 0]}>
        <mesh position={[-k * 0.45, 1.1, 0]} material={glass}><planeGeometry args={[0.88, 2.2]} /></mesh>
        <mesh position={[-k * 0.45, 1.1, 0]} material={M('#9AA0A6', 0.4, 0.6)}><boxGeometry args={[0.9, 2.22, 0.03]} /></mesh>
        <mesh position={[-k * 0.82, 1.05, 0.04]} material={M('#D9DDE0', 0.3, 0.8)}><boxGeometry args={[0.03, 0.5, 0.03]} /></mesh>
      </group>
    </group>)}
    <mesh position={[0, 2.7, 3.2]} material={M('#9AA0A6', 0.4, 0.6)}><boxGeometry args={[6.4, 1.0, 0.08]} /></mesh>
    {/* outside: a bright street, so the doors read as doors */}
    <mesh position={[0, 1.8, 6.5]} rotation={[0, Math.PI, 0]} material={MB('#DDEFF7')}><planeGeometry args={[20, 6]} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 5.5]} material={M('#BDBAB2', 0.9)}><planeGeometry args={[20, 4.5]} /></mesh>
    {/* balloons at the doors, bobbing */}
    {[-1, 1].flatMap((k) => [0, 1, 2].map((j) => { const b = Math.sin(t * 2 + j + k) * 0.03; const p: V3 = [k * (1.25 + j * 0.18), 2.0 + j * 0.15 + b, 2.95 - j * 0.05];
      return <group key={k + '-' + j}><mesh position={p} scale={[1, 1.15, 1]} material={PM(BAL[(j + (k > 0 ? 2 : 0)) % 5], 'bal')} castShadow><sphereGeometry args={[0.15, 12, 10]} /></mesh>
        <mesh position={[p[0], (p[1] - 0.15) / 2, p[2]]} material={MB('#FFFFFF')}><cylinderGeometry args={[0.003, 0.003, p[1] - 0.15, 4]} /></mesh></group>; }))}
    <pointLight position={[0, 2.8, 0.5]} color="#FFF4E0" intensity={1.6} distance={9} decay={1.2} />
    <hemisphereLight args={['#FFF8EC', '#9A9070', 0.9]} />
    <directionalLight position={[2, 6, 5]} color="#FFFFFF" intensity={0.9} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
  </>;
};

// =====================================================================================================
// THE LINE-UP ROOM: a grey wall with height lines (the plushes stand well under the lowest), five stands with numbers 1–5, a bright top light.
// Stands at LX (x), z −1.0; each plush on top at y 0.5. Frontal camera on z.
// =====================================================================================================
export const LX = [-0.62, -0.31, 0, 0.31, 0.62];
export const LineupRoom: React.FC = () => {
  const chart = tex('ep31-chart', 1024, 1024, (g) => { g.fillStyle = '#7E8A93'; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = '#E9EEF0'; g.fillStyle = '#E9EEF0'; g.font = F(700, 34); g.textAlign = 'left';
    for (let cm = 50; cm <= 210; cm += 10) { const y = 1024 - (cm / 220) * 1024; g.lineWidth = cm % 50 ? 3 : 7; g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); if (cm % 20 === 0 || cm % 50 === 0) g.fillText(String(cm), 14, y - 8); } });
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M('#4F555A', 0.9)}><planeGeometry args={[10, 10]} /></mesh>
    <mesh position={[0, 1.1, -1.3]} receiveShadow><planeGeometry args={[3.2, 2.2]} /><meshStandardMaterial map={chart} roughness={0.9} /></mesh>
    <mesh position={[0, 1.5, -1.32]} material={M('#3F464B', 0.9)}><planeGeometry args={[10, 4]} /></mesh>
    {LX.map((x, i) => <group key={i}>
      <mesh position={[x, 0.25, -1.0]} material={PM('#D8DCDE', 'stand')} castShadow receiveShadow><boxGeometry args={[0.25, 0.5, 0.25]} /></mesh>
      <mesh position={[x, 0.3, -0.874]} material={label('ep31-n' + (i + 1), 200, 200, '#111417', '#F4F4F0', [String(i + 1)], 140)}><planeGeometry args={[0.13, 0.13]} /></mesh>
    </group>)}
    <mesh position={[0, 2.25, -0.6]} material={MB('#F6F8FA')}><boxGeometry args={[2.6, 0.04, 0.2]} /></mesh>
    <spotLight position={[0, 3.2, 1.2]} target-position={[0, 0.5, -1]} angle={0.7} penumbra={0.6} intensity={3.2} distance={8} castShadow color="#F2F6FF" />
    <hemisphereLight args={['#E6ECF2', '#3A3E42', 0.7]} />
  </>;
};

// =====================================================================================================
// THE FEED: his clip on a phone screen. views (a number) rises; n comments pile up from the bottom, every one correcting him.
// Drawn on a canvas keyed by the rounded state, so a frame's pixels depend only on t.
// =====================================================================================================
const COMMENTS = ['เชมิน', 'นั่นเชมินครับ', 'ป้ายก็เขียนอยู่', 'เชมิน!!', 'เซเลบีอะไร', 'เชมินนนน', 'อ่านป้ายก่อน', 'เชมิน 🙏'.replace(' 🙏', ''), 'เชมินจ้า', 'ไม่ใช่เซเลบี'];
export const feedTex = (views: number, n: number) => tex(`ep31-feed-${views}-${n}`, 540, 1080, (g) => {
  g.fillStyle = '#0E1114'; g.fillRect(0, 0, 540, 1080);
  // the clip: the shop's yellow wall, a green blob on a white podium, his caption
  g.fillStyle = '#FBE7A8'; g.fillRect(0, 60, 540, 560); g.fillStyle = '#FFFFFF'; g.fillRect(150, 430, 240, 190);
  g.fillStyle = '#F2EEDF'; g.beginPath(); g.ellipse(270, 400, 110, 70, 0, 0, 7); g.fill();
  g.fillStyle = '#5DBA4F'; for (const [x, y] of [[200, 350], [250, 330], [300, 335], [340, 355], [270, 360]]) { g.beginPath(); g.arc(x, y, 42, 0, 7); g.fill(); }
  g.fillStyle = '#F06A9A'; g.beginPath(); g.arc(190, 320, 18, 0, 7); g.fill();
  g.font = F(800, 64); g.textAlign = 'center'; g.lineWidth = 10; g.strokeStyle = '#111'; g.strokeText('เซเลบี!', 270, 160); g.fillStyle = '#FFFFFF'; g.fillText('เซเลบี!', 270, 160);
  // views
  g.font = F(700, 40); g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.fillText('ยอดวิว ' + views.toLocaleString('en-US'), 28, 680);
  g.fillStyle = '#FF4B5C'; g.font = F(700, 30); g.fillText('● กำลังมาแรง', 28, 724);
  // the comments: newest at the bottom, the list scrolls up as it grows
  const shown = Math.min(n, 7);
  for (let i = 0; i < shown; i++) { const k = n - shown + i, y = 770 + i * 44; g.fillStyle = '#20262C'; g.fillRect(20, y - 32, 500, 40);
    g.fillStyle = GREENS[k % GREENS.length]; g.beginPath(); g.arc(44, y - 12, 14, 0, 7); g.fill(); g.fillStyle = '#E8ECEF'; g.font = F(600, 28); g.fillText(COMMENTS[k % COMMENTS.length], 70, y - 2); }
  g.font = F(500, 22); g.fillStyle = '#8A949C'; g.textAlign = 'right'; g.fillText(HANDLE, 520, 40);
});
export const FeedPhone: React.FC<{position: V3; rotation?: V3; views: number; n: number; s?: number}> = ({position, rotation = [0, 0, 0], views, n, s = 1}) =>
  <group position={position} rotation={rotation} scale={s}>
    <mesh castShadow material={PM('#1B232C', 'ph31')}><boxGeometry args={[0.075, 0.155, 0.009]} /></mesh>
    <mesh position={[0, 0, 0.0051]}><planeGeometry args={[0.069, 0.138]} /><meshBasicMaterial map={feedTex(views, n)} toneMapped={false} /></mesh>
  </group>;
/** his own phone while filming: the camera view of the podium and the caption he types (cap 0…1 pops it in) */
export const camTex = (cap: number) => tex(`ep31-cam-${cap > 0.5 ? 1 : 0}`, 270, 540, (g) => {
  g.fillStyle = '#FBE7A8'; g.fillRect(0, 0, 270, 540); g.fillStyle = '#FFFFFF'; g.fillRect(70, 300, 130, 240);
  g.fillStyle = '#F2EEDF'; g.beginPath(); g.ellipse(135, 280, 62, 40, 0, 0, 7); g.fill();
  g.fillStyle = '#5DBA4F'; for (const [x, y] of [[95, 250], [125, 238], [155, 240], [180, 255], [135, 262]]) { g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); }
  g.fillStyle = '#F06A9A'; g.beginPath(); g.arc(88, 232, 10, 0, 7); g.fill();
  g.fillStyle = '#FF3B30'; g.beginPath(); g.arc(30, 30, 10, 0, 7); g.fill(); g.font = F(700, 22); g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.fillText('REC', 46, 38);
  if (cap > 0.5) { g.font = F(800, 52); g.textAlign = 'center'; g.lineWidth = 9; g.strokeStyle = '#111'; g.strokeText('เซเลบี!', 135, 130); g.fillStyle = '#FFFFFF'; g.fillText('เซเลบี!', 135, 130); }
});
export const CamPhone: React.FC<{position: V3; quaternion?: THREE.Quaternion; rotation?: V3; cap: number; s?: number}> = ({position, quaternion, rotation, cap, s = 1}) =>
  <group position={position} quaternion={quaternion} rotation={quaternion ? undefined : rotation} scale={s}>
    <mesh castShadow material={PM('#1B232C', 'ph31')}><boxGeometry args={[0.075, 0.155, 0.009]} /></mesh>
    <mesh position={[0, 0, 0.0051]}><planeGeometry args={[0.069, 0.138]} /><meshBasicMaterial map={camTex(cap)} toneMapped={false} /></mesh>
    <mesh position={[0.02, 0.06, -0.0052]} rotation={[0, Math.PI, 0]} material={MB('#0A0C0E')}><circleGeometry args={[0.007, 10]} /></mesh>
  </group>;

// =====================================================================================================
// THE TOUR BUS: faces +x, origin = the ground under its middle, 10 × 2.5 × 3.2 m. The door is on its left (−z) side near the front and folds
// open (door 0…1). Every window full of green caps. Headlights at night. The destination sign: "ทัวร์เชมิน".
// =====================================================================================================
export const BUS = {L: 10, W: 2.5, H: 3.2, doorX: 3.7};
export const TourBus: React.FC<{position: V3; yaw?: number; door?: number; lights?: number; pitch?: number}> = ({position, yaw = 0, door = 0, lights = 1, pitch = 0}) => {
  const {L, W, H, doorX} = BUS; const body = PM('#F4F4EE', 'bus'), stripe = PM('#3E9B5C', 'busg'), win = M('#1C2A33', 0.2, 0.3, {}, 'buswin'), tyre = M('#16181A', 0.9);
  const seats = Array.from({length: 9}, (_, i) => -L / 2 + 1.0 + i * 0.95).filter((x) => Math.abs(x - doorX) > 0.6);
  return <group position={position} rotation={[0, yaw, pitch]}>
    <mesh position={[0, 0.45 + H / 2, 0]} material={body} castShadow receiveShadow><boxGeometry args={[L, H, W]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[0, 0.9, k * (W / 2 + 0.005)]} rotation={[0, k > 0 ? 0 : Math.PI, 0]} material={stripe}><planeGeometry args={[L, 0.35]} /></mesh>)}
    {/* the side windows, both sides: a dark band, a lit pane per seat with a passenger in a green cap. The body is a solid box,
        so the passengers are flat layers on its side (heads inside it would never show) */}
    {[-1, 1].map((k) => <group key={k} rotation={[0, k > 0 ? 0 : Math.PI, 0]}>
      <mesh position={[-0.2 * k, 2.6, W / 2 + 0.006]} material={win}><planeGeometry args={[L - 1.6, 1.15]} /></mesh>
      {seats.map((x, i) => <group key={i} position={[x * k, 2.55, W / 2 + 0.008]}>
        <mesh material={MB('#C9A867')}><planeGeometry args={[0.78, 0.9]} /></mesh>
        <mesh position={[0, -0.12, 0.002]} material={MB(['#8C6446', '#7A5238', '#9A7052'][i % 3])}><circleGeometry args={[0.16, 12]} /></mesh>
        <mesh position={[0, -0.06, 0.004]} material={MB('#2F8A4E')}><circleGeometry args={[0.18, 12, 0, Math.PI]} /></mesh>
        <mesh position={[0.12, -0.065, 0.005]} material={MB('#2F8A4E')}><planeGeometry args={[0.22, 0.04]} /></mesh>
      </group>)}
    </group>)}
    {/* front: windscreen, destination sign, lights */}
    <mesh position={[L / 2 + 0.006, 2.35, 0]} rotation={[0, Math.PI / 2, 0]} material={win}><planeGeometry args={[W - 0.2, 1.5]} /></mesh>
    <mesh position={[L / 2 + 0.01, 3.32, 0]} rotation={[0, Math.PI / 2, 0]} material={label('ep31-bus', 512, 96, '#101418', '#FFB23F', ['ทัวร์เชมิน'], 70)}><planeGeometry args={[W - 0.3, 0.32]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[L / 2 + 0.01, 0.95, k * 0.85]} rotation={[0, Math.PI / 2, 0]} material={lights > 0.5 ? MB('#FFF6D8') : M('#DDDDDD', 0.3)}><circleGeometry args={[0.16, 12]} /></mesh>)}
    {lights > 0.5 && <spotLight position={[L / 2 + 0.3, 1.0, 0]} target-position={[L / 2 + 8, 0, 0]} angle={0.5} penumbra={0.5} intensity={6} distance={18} color="#FFF0D0" />}
    {[-1, 1].map((k) => <mesh key={k} position={[-L / 2 - 0.006, 1.2, k * 0.9]} rotation={[0, -Math.PI / 2, 0]} material={MB('#E0322E')}><planeGeometry args={[0.25, 0.4]} /></mesh>)}
    {/* the door (left side = −z): two leaves fold back; inside it's lit */}
    <mesh position={[doorX, 1.6, -W / 2 + 0.01]} rotation={[0, Math.PI, 0]} material={MB('#FFE2A8')}><planeGeometry args={[1.0, 2.3]} /></mesh>
    {[-1, 1].map((k) => <mesh key={k} position={[doorX + k * (0.25 + 0.2 * door), 1.6, -W / 2 - 0.02 - 0.12 * door]} rotation={[0, k * door * 1.3, 0]} material={win}><boxGeometry args={[0.5, 2.3, 0.03]} /></mesh>)}
    {lights > 0.5 && <pointLight position={[doorX, 2.2, -W / 2 - 0.4]} color="#FFE2A8" intensity={2.2 * door} distance={4} decay={1.5} />}
    {[[-L / 2 + 1.6, 1], [-L / 2 + 1.6, -1], [L / 2 - 2.0, 1], [L / 2 - 2.0, -1]].map(([x, k], i) => <mesh key={i} position={[x, 0.5, k * (W / 2 - 0.15)]} rotation={[Math.PI / 2, 0, 0]} material={tyre}><cylinderGeometry args={[0.5, 0.5, 0.3, 14]} /></mesh>)}
  </group>;
};

// =====================================================================================================
// THE FANS' CAP: glued to the head bone (EP30 dressSanta frame: +y up the head, +z out of the face). A sign "เชมิน" on a stick for their hands.
// =====================================================================================================
const BODY_Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0)));
export const capOn = (I: any) => { if (I.__cap31) return; I.__cap31 = true;
  const head: THREE.Object3D = I.bones.Bip01_Head; const g = new THREE.Group(); g.quaternion.copy(BODY_Q); head.add(g);
  const cap = PM('#3E9B5C', 'fancap');
  const dome = new THREE.Mesh(new THREE.SphereGeometry(13.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), cap); dome.position.set(0, 17, 0); dome.scale.set(1, 0.75, 1.05);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(22, 1.5, 12), cap); brim.position.set(0, 17, 15);
  for (const m of [dome, brim]) { m.castShadow = true; m.frustumCulled = false; g.add(m); } };
export const FanSign: React.FC<{position: V3; rotation?: V3}> = ({position, rotation = [0, 0, 0]}) =>
  <group position={position} rotation={rotation}>
    {[0, Math.PI].map((r) => <mesh key={r} position={[0, 0.25, r ? -0.003 : 0.003]} rotation={[0, r, 0]} material={label('ep31-fansign', 400, 220, '#FFFDF5', '#1F5E33', ['เชมิน'], 140, '#3E9B5C')}><planeGeometry args={[0.36, 0.2]} /></mesh>)}{/* a face each way: the label is DoubleSide, so one plane reads mirrored from behind */}
    <mesh position={[0, 0.05, -0.01]} material={M('#A87A52', 0.8)}><boxGeometry args={[0.02, 0.4, 0.02]} /></mesh>
  </group>;

// =====================================================================================================
// THE VLOGGER (EP31's man, after Nox's reference, a fictional character): big curly shoulder-length black hair, clear rectangular glasses,
// a black tee with a red-and-blue print, a camera-bag strap across the chest with a clip-on mic, green + yellow wristbands on the left wrist.
// Added to the box-person once (glued to bones, BODY frame: +x left, +y up, +z out of the front).
// =====================================================================================================
export const dressVlogger = (I: any) => { if (I.__vlog31) return; I.__vlog31 = true;
  const fr = (bone: string) => { const g = new THREE.Group(); g.quaternion.copy(BODY_Q); I.bones[bone].add(g); return g; };
  const mk = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: V3, r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r); x.scale.set(...s); x.castShadow = true; x.frustumCulled = false; g.add(x); return x; };
  const head = fr('Bip01_Head'), chest = fr('Bip01_Spine2');
  const hair = PM('#17120F', 'vhair'), hair2 = PM('#241C17', 'vhair2');
  // curls: a ring of lumps round the crown, the sides and the back down to the collar (never over the face: z < 9)
  const curls: V3[] = [];
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.05 + i * 0.1125) + Math.PI; curls.push([Math.cos(a) * 13, 27, Math.sin(a) * 12 + 1]); }
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) curls.push([s * (14 + (j % 2)), 20 - j * 6, -1 - j * 1.5], [s * 11, 17 - j * 6, -9 - (j % 2) * 2]);
  for (let j = 0; j < 5; j++) curls.push([-10 + j * 5, 12 - (j % 2) * 4, -12]);
  curls.forEach((p, i) => mk(head, new THREE.SphereGeometry(5.2 + hash(i) * 1.8, 7, 5), i % 3 ? hair : hair2, p));
  mk(head, new THREE.SphereGeometry(13.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), hair, [0, 24, 0], [0, 0, 0], [1.05, 0.55, 1.05]);
  // clear rectangular glasses on the face front (z ≈ 12.4 at eye height 17)
  const frm = M('#CFC6BC', 0.3, 0.2, {transparent: true, opacity: 0.85}, 'vglass'), lens = M('#E8F4FA', 0.1, 0, {transparent: true, opacity: 0.18}, 'vlens');
  for (const s of [-1, 1]) { mk(head, new THREE.BoxGeometry(9, 6.5, 0.4), lens, [s * 5.4, 17, 12.9]);
    for (const [w, h, x, y] of [[9.6, 0.9, 0, 3.3], [9.6, 0.9, 0, -3.3], [0.9, 7.4, -4.6, 0], [0.9, 7.4, 4.6, 0]]) mk(head, new THREE.BoxGeometry(w, h, 0.9), frm, [s * 5.4 + x, 17 + y, 13.0]);
    mk(head, new THREE.BoxGeometry(0.8, 0.8, 12), frm, [s * 10.2, 18, 7]); }
  mk(head, new THREE.BoxGeometry(2.2, 0.8, 0.8), frm, [0, 18, 13.0]);
  // tee print + strap + mic (chest box: 38 × 24 × 21 at y 10, front z 10.6)
  mk(chest, new THREE.PlaneGeometry(20, 9), PM('#C62828', 'vprint'), [-1, 2, 10.75]);
  mk(chest, new THREE.PlaneGeometry(24, 4), PM('#2F6FD6', 'vprint2'), [-1, 7.5, 10.72]);
  mk(chest, new THREE.BoxGeometry(5.5, 52, 1.2), PM('#2A2A2E', 'vstrap'), [0, 8, 11.3], [0, 0, 0.85]);
  mk(chest, new THREE.BoxGeometry(5.5, 5.5, 2.2), PM('#0E0F11', 'vmic'), [-8.5, 16.5, 12.6], [0, 0, 0.85]);
  mk(chest, new THREE.SphereGeometry(0.7, 6, 4), MB('#3D7BFF'), [-10.6, 18, 13.8]);
  // wristbands, left forearm by the hand (limb runs along local +x of the forearm bone)
  const wr = new THREE.Group(); I.bones.Bip01_L_Hand.add(wr);
  [['#F4C430', -1.5], ['#2FA84F', -4.2]].forEach(([c, x]) => mk(wr, new THREE.TorusGeometry(4.6, 0.9, 6, 12), PM(c as string, 'vband' + c), [x as number, 0, 0], [0, Math.PI / 2, 0]));
};
