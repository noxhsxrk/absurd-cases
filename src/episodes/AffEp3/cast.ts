import '../AbsurdEp1/cast';   // the recurring cast: the man (nai)
import '../AbsurdEp32/cast';  // offB, offC: the two officers who listen to the evidence
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** affiliate EP3: the man, seven intelligence agents (spy1–7) and their chief (schief), two uniformed officers (offB, offC). New ids: the look tables are
 *  shared by every episode. Agents: charcoal suits, olive ties, felt hats (Fedora in props.tsx). spy7 is the rookie: no hat, glasses, the only one without
 *  earphones at the end, so he is in every group shot before it. */
export const SPY = Array.from({length: 7}, (_, i) => `spy${i + 1}`);
const SKIN = ['#C8935F', '#D6A87C', '#A9744C', '#C48F64', '#DDB088', '#B98559', '#E0B48C'], SUIT = '#3B3D42', LAPEL = '#2C2E32', SHIRT = '#E6E2D6', OLIVE = '#5E6B3A';
SPY.forEach((id, i) => { const b = i === 6 ? 0.9 : 0.96 + (i % 3) * 0.05, rk = i === 6;
  TOON[id] = {...TOON.offC, skin: SKIN[i], build: b} as any;
  BOX[id] = {face: {skin: SKIN[i], hair: rk ? '#2A1D14' : '#141210', hairStyle: rk ? 'messy' : i % 2 ? 'slick' : 'short', stubble: rk ? 0 : i % 2 ? 0.6 : 0.15, mustache: i === 3, glasses: rk, brows: rk ? 0.4 : -0.3}, jacket: SUIT, lapel: LAPEL, shirt: SHIRT, tie: OLIVE, pants: '#2E3035', shoes: '#121214', sleeves: 'jacket', build: b} as any; });
TOON.schief = {...TOON.insp} as any;
BOX.schief = {face: {skin: '#C48F64', hair: '#77736C', hairStyle: 'slick', stubble: 0.5, mustache: true, brows: -0.6}, jacket: '#A98F62', lapel: '#8C744C', shirt: SHIRT, tie: '#2E3035', pants: '#2E3035', shoes: '#121214', sleeves: 'jacket', belt: '#5B4630', build: 1.15} as any;
export const IDS = ['nai', ...SPY, 'schief', 'offB', 'offC'];
