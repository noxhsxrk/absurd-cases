#!/usr/bin/env python3
"""absurd-cases EP41 timing plan (คดีหัวจ่ายน้ำมัน): the one source of timing -> public/absurd-cases/ep41/ep41_timeline.json
Line timing from ep41_line_timing.json (gemini-3.1-flash-tts-preview Fenrir per-line takes: the 3.8-flash and 2.5-pro daily quotas were spent;
×1.32 and cut with tools/speed_take.py; visual beats live in ep41_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # seconds after the last word: 1.6–2.2 by the kind of ending (a silent picture gag needs the most)
script = json.load(open(HERE / 'ep41_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep41_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep41-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep41-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(draw=P('l001', 1) + 0.15, aim=P('l002') + 0.28,                                 # the attendant takes the nozzle out · it points at him
          roll0=P('l002', 1) - 0.05, roll1=E('l002') - 0.1, pocket=E('l002') + 0.18,        # the meter runs · stops at 2,000 · his pockets are out
          point=P('l003') + 0.12, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.08,
          brake=P('l005') + 0.88, mega=P('l006') + 0.1, hang=P('l006', 1) + 0.3,            # the cars stop · the order · the nozzle is hung up
          snap=P('l007') + 0.45, c0=P('l007', 1) - 0.02, c1=E('l007') - 0.1,                # the first cuff · cuffs run down the row
          empty=P('l008') + 0.38, dead=P('l008', 1) + 0.62,                                 # the needle is on E · all ten stop
          key=P('l009') + 0.35, unlock=P('l009') + 0.75, stick=P('l010') + 0.2,             # the key goes in · the cuff opens · the whole station puts its hands up
          turnout=P('l010', 1) + 0.12, offer=E(LAST) + 0.35, up=E(LAST) + 0.85, end=E(LAST))  # pockets out · the air hose is held out · hands up again
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice in this episode
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('fill', P('l001', 1) - .06), ('aim', P('l002') - L), ('meter', P('l002', 1) - .06), ('empty', E('l002') + .08), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('arrive', P('l005') - L), ('ring', P('l005', 1) - .06), ('order', P('l006') - L), ('holster', P('l006', 1) - .06), ('cuff', P('l007') - L), ('all', P('l007', 1) - .06),
         ('gauge', P('l008') - L), ('stall', P('l008', 1) - .06), ('push', E('l008') - .2), ('unlock', P('l009') - L), ('refill', P('l009', 1) - .06), ('robbed', P('l010') - L), ('pockets', P('l010', 1) - .06),
         ('bike', P('l011') - L), ('chase', P('l011', 1) - .06), ('air', E('l011') + .08)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep41/ep41_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
