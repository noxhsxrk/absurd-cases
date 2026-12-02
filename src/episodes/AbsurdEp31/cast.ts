import '../AbsurdEp1/cast';   // the recurring cast: man, officers (offB is the one officer left since EP29), judge, the 12 masked commandos
import {TOON} from '../../pov/cast/Toon';
import {BOX} from '../AbsurdEp1/boxcast';
/** EP31: the man, four SWAT (commandos), offB at the line-up, and five fans for the tour bus (green caps glued on in props.tsx capOn). */
const FAN: [string, string, string, string, number][] = [   // skin, hair, shirt, pants, build
  ['#D9AC84', '#2A2220', '#8DD36A', '#3A4A5E', 0.98], ['#C48F64', '#1E1A18', '#F4F1EA', '#2E3440', 1.04], ['#E3B796', '#3A2A20', '#4FAF6B', '#4A5466', 0.95],
  ['#B98559', '#141210', '#FFD23F', '#30343C', 1.06], ['#D6A87C', '#2A2220', '#6CC46A', '#3A3A40', 1.0]];
FAN.forEach(([skin, hair, shirt, pants, build], i) => { const id = 'fan' + (i + 1);
  TOON[id] = {...TOON.nai, build} as any;
  BOX[id] = {face: {skin, hair, hairStyle: i % 2 ? 'short' : 'slick', stubble: i % 3 ? 0 : 0.3, brows: 0.1 * (i % 3 - 1)}, jacket: shirt, shirt, pants, shoes: '#1A1A1C', sleeves: 'short', pocket: false, build} as any; });
/** the vlogger: EP31's man (a fictional character from Nox's reference). His own id, so BOX.nai stays the series' man everywhere else. */
TOON.vlog = {...TOON.nai, build: 1.12} as any;
BOX.vlog = {face: {skin: '#D9A272', hair: '#17120F', hairStyle: 'messy', stubble: 0.8, glasses: false, brows: 0.1}, jacket: '#151518', shirt: '#151518', pants: '#2E3138', shoes: '#1A1A1C', sleeves: 'short', pocket: false, build: 1.15} as any;
export const SWAT = ['cmd1', 'cmd2', 'cmd3', 'cmd4'];
export const FANS = ['fan1', 'fan2', 'fan3', 'fan4', 'fan5'];
export const IDS = ['vlog', 'offB', ...SWAT, ...FANS];
