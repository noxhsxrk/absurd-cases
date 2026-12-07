#!/usr/bin/env python3
"""absurd-cases EP40 timing plan (คดีลมหนาว): the one source of timing -> public/absurd-cases/ep40/ep40_timeline.json
Line timing from ep40_line_timing.json (gemini-2.5-pro-preview-tts Fenrir per-line takes picked by tools/ai-sfx/voice_pick.py: the 3.8-flash
daily quota was spent; ×1.22 and cut with tools/speed_take.py; visual beats live in ep40_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.1                     # seconds after the last word: 1.6–2.2 by the kind of ending (a silent picture gag needs the most)
script = json.load(open(HERE / 'ep40_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep40_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep40-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep40-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(gust=P('l002') + 0.1, hatOff=P('l002') + 0.42, gone=P('l002', 1) - 0.02, drop=P('l002', 1) + 0.5,   # it hits him · his hat goes · it is gone · the hat lands
          point=P('l003') + 0.12, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.1,
          halt=P('l006') + 0.3, stopped=P('l006') + 0.62, lend=P('l006', 1) + 0.2,      # the paddle goes up · it stops · the tester is held out
          blow=P('l007') + 0.12, over=P('l007') + 0.42, lift=P('l007', 1) + 0.08,       # it blows · the tester tops out · the company leaves the ground
          swoop=P('l008') + 0.12, sealed=P('l008') + 0.8, cuff=P('l008', 1) + 0.3,      # into the bag · tight · cuffed
          untie=P('l009') + 0.85, burst=P('l009', 1) - 0.02, fan=E('l009') + 0.06,      # the judge opens it · he goes · he is on the ceiling fan
          hot=P('l010', 1) + 0.04, again=E(LAST) + 0.35, rip=E(LAST) + 0.5, late=E(LAST) + 1.05, end=E(LAST))   # tomorrow · it comes back · takes its own poster · he turns too late
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice in this episode
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('wait', P('l001', 1) - .06), ('gust', P('l002') - L), ('gone', P('l002', 1) - .06), ('sad', P('l002', 1) + .75), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('cars', P('l005') - L), ('doi', P('l005', 1) - .06), ('halt', P('l006') - L), ('lend', P('l006', 1) - .06), ('blow', P('l007') - L), ('fly', P('l007', 1) - .06), ('sky', E('l007') + .12),
         ('bag', P('l008') - L), ('cuff', P('l008', 1) - .06), ('judge', P('l009') - L), ('burst', P('l009', 1) - .06), ('fan', E('l009') + .02),
         ('forecast', P('l010') - L), ('hot', P('l010', 1) - .06), ('poster', P('l011') - L), ('loose', P('l011', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep40/ep40_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
