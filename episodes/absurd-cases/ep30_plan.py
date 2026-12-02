#!/usr/bin/env python3
"""absurd-cases EP30 timing plan (คดีถ่านคริสต์มาส): the one source of timing -> public/absurd-cases/ep30/ep30_timeline.json
Line timing from ep30_line_timing.json (gemini-3.8-flash-tts Fenrir per-line take, voice_pick --k 3, not sped; cut with tools/tighten_take.py; visual beats live in ep30_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # closer (ง): Santa off duty in a deck chair at the North Pole, cocoa, feet up
script = json.load(open(HERE / 'ep30_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep30_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep30-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep30-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# TODO the events of THIS story. Tie every one to a card start P('l00X', i) or a card end E('l00X'), never to bare seconds, and name every moment
#      of contact (a bite, a slap, a door shutting): the shots, the mix and tools/qa_strips.py all look events up by name.
ev.update(lid=P('l001', 1) + 0.15, coal=P('l002') + 0.05, lift=P('l002', 1) - 0.05, stamp=P('l003', 1) + 0.05, point=P('l004') + 0.05, plate=P('l004', 1),
          phoneUp=P('l005') - 0.05, launch=P('l006') + 0.15, land=E('l006') + 0.1, give=P('l007', 1) + 0.1, unroll=E('l007') - 0.05, tally=P('l008', 1),
          read=P('l009') + 0.05, plate2=P('l009', 1), turn=P('l010') + 0.1, cuff=P('l010', 1) + 0.55, gavel=P('l011') + 0.15, drop=P('l011', 1) + 0.45,
          relax=P('l011', 2) + 0.1, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
# TODO one entry per cut, (name, time), in order. Cut L (0.2 s) before a sentence and 0.05–0.08 s before a line's second card;
#      a silent beat that shows a new picture is its own shot (≥ 0.5 s: raise that line's gap in epN_gaps.txt, do not squeeze the shot).
# TODO one entry per cut, (name, time), in order. Cut L (0.2 s) before a sentence and 0.05–0.08 s before a line's second card;
#      a silent beat that shows a new picture is its own shot (≥ 0.5 s: raise that line's gap in epN_gaps.txt, do not squeeze the shot).
SHOTS = [('open', 0.0), ('unwrap', P('l001', 1) - .06), ('coal', P('l002') - L), ('one', P('l002', 1) - .06), ('tag', P('l003') - L), ('naughty', P('l003', 1) - .06),
         ('charge', P('l004') - L), ('accuse', P('l004', 1) - .06), ('phone', P('l005') - L), ('launch', P('l006') - L), ('fly', P('l006', 1) - .06), ('pole', E('l006') - 0.1),
         ('santa', P('l007') - L), ('give', P('l007', 1) - .06), ('unroll', E('l007') - 0.1), ('list', P('l008') - L), ('tally', P('l008', 1) - .06),
         ('read', P('l009') - L), ('false', P('l009', 1) - .06), ('turn', P('l010') - L), ('cuff', P('l010', 1) - .06), ('court', P('l011') - L),
         ('job', P('l011', 1) - .06), ('relax', P('l011', 2) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep30/ep30_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
