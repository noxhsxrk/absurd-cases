#!/usr/bin/env python3
"""absurd-affiliate EP1 timing plan (คดีทิชชู่ยกลัง): the one source of timing -> public/absurd-affiliate/ep1/ep1_timeline.json
Line timing from ep1_line_timing.json (gemini-2.5-flash-preview-tts Fenrir per-line takes picked by tools/ai-sfx/voice_pick.py, levelled, joined, atempo 1.28, cut with
tools/tighten_take.py; visual beats live in ep1_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 1.9                     # after 'กดตะกร้า': one more sheet is pulled and the next one comes up (selling rule 7: ≥ 1.0 s of product, moving)
script = json.load(open(HERE / 'ep1_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep1_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep1-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep1-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(out1=P('l002') + 0.04, out2=P('l002', 1) + 0.5,                          # sheet 1 leaves the slot, the next springs up · he tests it: again
          slam=P('l003') - 0.04, point=P('l003') + 0.2, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.05,
          kick=P('l005') - 0.12, pluck1=P('l005', 1) + 0.12, pluck2=P('l005', 1) + 0.55, pluck3=P('l005', 1) + 0.98,   # the door · three more, one at a time
          dawn=P('l006') + 0.1, board=P('l006', 1) + 0.12,                          # the night runs out over the ranks · the number on the board
          shake=P('l007') + 0.2, cheer=P('l007', 1) + 0.12,                         # nothing falls out · arms up
          flaps=P('l008') + 0.12, reveal=P('l008', 1) + 0.02,                       # the carton opens · nineteen
          lip=P('l009') + 0.2, burst=P('l009', 1) + 0.04,                           # the lip goes · the tears come
          take=P('l010') + 0.2, dab=P('l010') + 0.62, calm=P('l010', 1) + 0.25,     # a sheet out of the pack · on his cheek · the crying stops
          bill=P('l011') + 0.2, again=P('l011', 1) + 0.02,                          # the receipt comes in · everyone
          offer=P('l012') + 0.15, out3=P('l012', 1) + 0.35, out4=E(LAST) + 0.75, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice: the use beat is the inspector drying his own tears (l010)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('pull', P('l001', 1) - .06), ('next', P('l002') - L), ('stare', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('raid', P('l005') - L), ('pluck', P('l005', 1) - .06), ('count', P('l006') - L), ('forty', P('l006', 1) - .06),
         ('empty', P('l007') - L), ('done', P('l007', 1) - .06), ('carton', P('l008') - L), ('nineteen', P('l008', 1) - .06), ('insp', P('l009') - L), ('cry', P('l009', 1) - .06),
         ('dab', P('l010') - L), ('soft', P('l010', 1) - .06), ('cheap', P('l011') - L), ('again', P('l011', 1) - .06), ('want', P('l012') - L), ('basket', P('l012', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-affiliate/ep1/ep1_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
