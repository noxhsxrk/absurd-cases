#!/usr/bin/env python3
"""absurd-cases EP39 timing plan (คดีป้ายราคาทอง): the one source of timing -> public/absurd-cases/ep39/ep39_timeline.json
Line timing from ep39_line_timing.json (gemini-2.5-pro-preview-tts Fenrir per-line takes picked by tools/ai-sfx/voice_pick.py: the 3.8-flash
daily quota was spent; cut with tools/tighten_take.py; visual beats live in ep39_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # TODO seconds after the last word: 1.6–2.2 by the kind of ending (a silent picture gag needs the most)
script = json.load(open(HERE / 'ep39_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep39_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep39-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep39-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(slap=E('l002', 0) - 0.12, flip=P('l002', 1) + 0.12,            # the cash hits the glass · the price changes
          point=P('l003') + 0.2, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.1,
          kick=P('l005', 1) + 0.06,                                       # the shop doors fly open
          push=P('l006') + 0.3, cuffL=P('l006', 1) + 0.14, cuffR=P('l006', 1) + 0.42,   # the gold is shoved aside · one cuff, the other
          haul=E('l006') + 0.1,                                           # two commandos walk it out
          bang=P('l007') + 0.3, s1=P('l007', 1) - 0.04, s39=E('l007') + 0.1,            # fist on the table · statements 1 … 39 go up
          flip40=P('l008') + 0.35, last=P('l008', 1) + 0.28,              # it changes again · statement 40 closes the grid
          shut=P('l009') + 0.38, lean=P('l009', 1) + 0.15,                # the market closes: dashes · they lean in, it says nothing
          gavel=P('l010') + 0.42, nine=P('l010', 1) + 0.12, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice in this episode (the use beat is the evidence room: plug out, plug in, on the wall)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('gold', P('l001', 1) - .06), ('pay', P('l002') - L), ('change', P('l002', 1) - .06), ('gasp', E('l002') + .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('stack', P('l005') - L), ('storm', P('l005', 1) - .06), ('nogold', P('l006') - L), ('cuff', P('l006', 1) - .06), ('haul', E('l006') + .1),
         ('interro', P('l007') - L), ('forty', P('l007', 1) - .06), ('again', P('l008') - L), ('wall', P('l008', 1) - .06), ('shut', P('l009') - L), ('silent', P('l009', 1) - .06),
         ('court', P('l010') - L), ('nine', P('l010', 1) - .06), ('bride', P('l011') - L), ('wait', P('l011', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep39/ep39_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
