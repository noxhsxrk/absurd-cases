#!/usr/bin/env python3
"""absurd-affiliate EP3 timing plan (คดีหูฟังมีสาย): the one source of timing -> public/absurd-affiliate/ep3/ep3_timeline.json
Line timing from ep3_line_timing.json (gemini-3.1-flash-tts-preview Fenrir per-line takes, two styles mixed by pitch and clarity, joined, atempo 1.38, cut with
tools/tighten_take.py; visual beats live in ep3_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.1                     # after 'กดตะกร้า': his own pair, in his ears, then one bud held to the lens (selling rule 7: ≥ 1.0 s of product, moving)
script = json.load(open(HERE / 'ep3_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep3_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep3-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep3-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(bud=P('l001') + 0.4, plug=P('l001', 1) + 0.3,                                # the second bud goes into his ear · the plug goes into the phone
          song=P('l002') + 0.05, pulse=P('l002', 1) + 0.1, notice=P('l002', 1) + 0.75,   # he hears it · the song runs up the wire, the bud has it first · he notices
          pull=P('l003') + 0.05, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.05,
          spies=P('l005') + 0.2, slap=P('l005', 1) + 0.2,                              # newspapers down, heads out of the bushes · the last photo goes on the board
          wire=P('l006', 0) + 0.6,                                                    # 'สาย!': the cable snaps tight in the chief's hands
          trail=P('l007') + 0.0, boss=P('l007', 1) + 0.25, cuff=P('l007', 1) + 0.62,   # the lens runs along the wire · torches on the phone · cuffs on it
          ears=P('l008') + 0.35, nod=P('l008', 1) + 0.05,                              # one bud each · both heads go with the beat
          lean=P('l009') + 0.2, form=P('l009', 1) + 0.1,                               # the chief leans into the lamp · the fee line on the form is empty
          stamp=P('l010') + 0.12, hush=P('l010', 1) + 0.0, phones=E('l010') + 0.2,     # the stamp · nobody moves · every hand goes to a phone
          since=P('l011') + 0.05, ring=P('l011', 1) + 0.05,                            # everyone has one · 191 rings, nobody hears it
          want=P('l012') + 0.1, tap=P('l012', 1) + 0.4, mine=E(LAST) + 0.45, end=E(LAST))   # the one without · the basket · his own pair, held to the lens
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice: the use beat is the two officers trying it, one bud each (l008)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('plugin', P('l001', 1) - .06), ('enjoy', P('l002') - L), ('first', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('spies', P('l005') - L), ('board', P('l005', 1) - .06), ('wire', P('l006') - L), ('trail', P('l007') - L), ('boss', P('l007', 1) - .06),
         ('ears', P('l008') - L), ('nod', P('l008', 1) - .06), ('lean', P('l009') - L), ('form', P('l009', 1) - .06),
         ('stamp', P('l010') - L), ('hush', P('l010', 1) - .06), ('since', P('l011') - L), ('ring', P('l011', 1) - .06),
         ('want', P('l012') - L), ('tap', P('l012', 1) - .06), ('mine', E(LAST) + .16)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-affiliate/ep3/ep3_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
