#!/usr/bin/env python3
"""absurd-cases EP31 timing plan (คดีป้ายชื่อตุ๊กตา): the one source of timing -> public/absurd-cases/ep31/ep31_timeline.json
Line timing from ep31_line_timing.json (gemini-3.8-flash-tts Fenrir per-line take, voice_pick --k 3, not sped; cut with tools/tighten_take.py; visual beats live in ep31_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # closer (ค): the tour bus literally pulls up, door folds open, fans in green caps step down towards his door
script = json.load(open(HERE / 'ep31_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep31_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep31-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep31-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
ev.update(point=P('l002') + 0.1, caption=P('l002', 1) + 0.4, tagHit=P('l003', 1), plate=P('l004', 1), phoneUp=P('l005') - 0.05,
          burst=P('l006') + 0.05, cuff=P('l007') + 0.55, row=P('l007', 1) + 0.1, p1=P('l009') + 0.15, views=P('l010'), flood=P('l010', 1),
          palm=P('l009', 1) + 0.06,
          busStop=P('l011', 1) + 0.3, busDoor=P('l011', 1) + 0.55, step=P('l011', 2) + 0.05, end=E(LAST))
ev.update({f'p{i}': ev['p1'] + 0.2 * (i - 1) for i in range(2, 6)})   # he points at stand i
ev = {k: round(v, 3) for k, v in ev.items()}
SHOTS = [('open', 0.0), ('shop', P('l001', 1) - .06), ('point', P('l002') - L), ('screen', P('l002', 1) - .06), ('tag', P('l003') - L), ('tagECU', P('l003', 1) - .06),
         ('charge', P('l004') - L), ('accuse', P('l004', 1) - .06), ('call', P('l005') - L), ('burst', P('l006') - L), ('storm', P('l006', 1) - .06),
         ('cuff', P('l007') - L), ('shelf', P('l007', 1) - .06), ('lineup', P('l008') - L), ('row', P('l008', 1) - .06), ('pointAll', P('l009') - L),
         ('proud', P('l009', 1) - .06), ('feed', P('l010') - L), ('flood', P('l010', 1) - .06), ('night', P('l011') - L), ('bus', P('l011', 1) - .06),
         ('full', P('l011', 2) - .06), ('face', E('l011') + 0.7)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep31/ep31_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
