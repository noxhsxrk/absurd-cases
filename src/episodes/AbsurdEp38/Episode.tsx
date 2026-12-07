import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, getStaticFiles} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {IDS} from './cast';
import {useRb, useCast} from '../../pov/cast/RbPerson';
import {applyBoxLook, setFaceStyle} from '../AbsurdEp1/boxcast';
import {useFontsReady} from '../../pov/ui/story';
import {canvasQuality, Quality} from '../../pov/ui/quality';
import {Post} from '../../pov/lib/post';
import {FPS, W, H, TOTAL, ev, CARDS, shotAt, SHOTS} from './data';
import {SHOT_FN, CamRig} from './shots';
import {Captions, Grade, Flash} from '../AbsurdEp1/ui';
import {HangingPlate} from '../absurdkit';
import {usePhotos} from './props';

export {TOTAL};
/** Motion blur (ref6: every fast move is blurred): the same composition registered at FPS × BLUR_SUB frames per second; ffmpeg then averages each
 *  group of BLUR_SUB sub-frames into one 30 fps frame (tools/render_blur.py). Everything here runs on t in seconds, so both rates give the same film. */
export const BLUR_SUB = 6;
const MIX = 'absurd-cases/ep38/mix/ep38_mix.wav';
const VOICE = 'absurd-cases/ep38/ep38_narration_tight.wav';   // until the mix exists
const T = (n: string) => SHOTS.find((s) => s.name === n)!;
const IN = (n: string, a: string[]) => a.includes(n);
/** his bedroom at night · the village road at night · the evidence room · the dark cell · the corridor outside it */
const PLACE = (n: string) => IN(n, ['marine']) ? 'out' : IN(n, ['unplug', 'gone', 'plug', 'back']) ? 'evid' : IN(n, ['solitary', 'queue']) ? 'hall' : IN(n, ['dark', 'movein', 'want', 'basket']) ? 'cell' : 'bed';
const GRADE: Record<string, string> = {bed: 'saturate(1.12) contrast(1.05)', out: 'saturate(1.08) contrast(1.05)', evid: 'saturate(1.06) contrast(1.04)', hall: 'saturate(1.02) contrast(1.05)', cell: 'saturate(1.12) contrast(1.05)'};
const FILL: Record<string, [string, number]> = {bed: ['#7F92C8', 0.2], out: ['#8FA0C8', 0.5], evid: ['#B9C8DC', 0.16], hall: ['#DCE6EE', 0.35], cell: ['#7F92C8', 0.2]};
/** ambient occlusion + bloom per place */
const POST: Record<string, {ao: number; bloom: number; threshold: number}> = {bed: {ao: 1, bloom: 0.16, threshold: 0.95}, out: {ao: 1, bloom: 0.5, threshold: 0.85}, evid: {ao: 1, bloom: 0.14, threshold: 0.95},
  hall: {ao: 1, bloom: 0.15, threshold: 0.95}, cell: {ao: 1, bloom: 0.16, threshold: 0.95}};
const World: React.FC<{t: number; P: any}> = ({t, P}) => {
  const sh = shotAt(t); const out = SHOT_FN[sh.name](t, t - sh.t0, P); const place = PLACE(sh.name); const [fc, fi] = FILL[place];
  return <><CamRig cam={out.cam} bg={out.bg ?? {color: '#2A2420'}} /><ambientLight color={fc} intensity={fi} /><group key={sh.name}>{out.node}</group><Post {...POST[place]} /></>;
};
export const AbsurdEp38: React.FC<{quality?: Quality}> = ({quality = 'fast'}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps; const f30 = Math.floor(t * FPS);
  const ready = useFontsReady(); const photos = usePhotos();
  const lib = useRb([], 'toon'); const P = useCast(IDS, lib);
  useMemo(() => { setFaceStyle('ink'); for (const [id, I] of Object.entries(P) as [string, any][]) { applyBoxLook(I, id); I.root.traverse((o: any) => { if (o.isMesh) o.frustumCulled = false; }); } }, [P]);
  const sh = shotAt(t); const q = canvasQuality(quality);
  const files = getStaticFiles(); const audio = files.some((s) => s.name === MIX) ? MIX : files.some((s) => s.name === VOICE) ? VOICE : null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: 'scale(1.02)', filter: GRADE[PLACE(sh.name)]}}>
        {lib && ready && photos && <ThreeCanvas key={'c'} width={W} height={H} dpr={q.dpr} shadows={q.shadows} camera={{fov: 45, near: 0.01, far: 600, position: [0, 1.5, 3]}} gl={{antialias: q.antialias, stencil: true}} onCreated={({gl}) => { gl.toneMapping = THREE.NoToneMapping; }}>
          <World t={t} P={P} />
        </ThreeCanvas>}
      </AbsoluteFill>
      <Grade frame={f30} vig={0.16} />
      <HangingPlate t={t} text={"ครอบครองสัตว์คุ้มครอง" + "\u200B".repeat(3)} /* the plate sizes its text by length: three zero-width characters keep this long charge inside the border */ drops={[ev('plate')]} t1={T('call').t0 - 1 / 30} top={0.1} w={0.9} />
      {['burst', 'found'].map((k) => <Flash key={k} t={t} t0={ev(k)} d={0.07} max={0.2} />)}
      <Captions cards={CARDS} t={f30 / FPS} y={1395} />   {/* whole 30 fps frames: a caption swap must not be averaged into a 1-frame dissolve */}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
