#!/usr/bin/env python3
"""absurd-affiliate EP5 timing plan (คดีไม้เถื่อนในหลอด): the one source of timing -> public/absurd-affiliate/ep5/ep5_timeline.json
Line timing from ep5_line_timing.json (Gemini TTS Fenrir per-line takes: gemini-2.5-flash-preview-tts, 4 takes a line, picked by words and pitch (tools/ai-sfx/voice_pick.py),
levelled, joined, atempo 1.38, cut with tools/tighten_take.py; visual beats live in ep5_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.2                     # after 'กดตะกร้า': the tube on the basin under the reserve sign, the lens still moving (selling rule 7)
script = json.load(open(HERE / 'ep5_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep5_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep5-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep5-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# TODO the events of THIS story. Tie every one to a card start P('l00X', i) or a card end E('l00X'), never to bare seconds, and name every moment
#      of contact (a bite, a slap, a door shutting): the shots, the mix and tools/qa_strips.py all look events up by name.
ev.update(bead=E('l001') - 0.15, lift=P('l002') + 0.1, notice=P('l002', 1) + 0.05,                  # the bead stops growing · the brush comes up to his eyes · he squints at the gel
          point=P('l003') + 0.15, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.05,
          brake=P('l005') + 0.35, burst=P('l005', 1) + 0.05,                                                    # the truckload stops · the bathroom door flies open
          cuff=E('l006', 0) - 0.2, bag=P('l006', 1) + 0.55,                                                     # the cuff shuts round the gold cap · the brush drops into the evidence bag
          squeeze2=P('l007') + 0.15, again=P('l007', 1) + 0.05,                                                 # the lab squeezes onto a clean brush · trees again: everybody leans in
          scrub=P('l008') + 0.12, cool=P('l008', 1) + 0.1,                                                      # the whole lab brushes · eyes wide, a long cool breath
          gavel=P('l009') + 0.25, morning=P('l009', 1) + 0.05, tick=P('l009', 1) + 0.75,                        # the gavel · next morning he brushes, a ranger beside him · ticks the form
          sign=P('l010') + 0.1, reserve=P('l010', 1) + 0.05,                                                    # the reserve notice on his door · inside: saplings and a ranger
          pick=P('l011') + 0.1, hero=P('l011', 1) - 0.06, end=E(LAST))                                         # he takes the tube · the product
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice: the use beat is the lab squeezing it onto a brush and brushing (l007-l008)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
# TODO one entry per cut, (name, time), in order. Cut L (0.2 s) before a sentence and 0.05–0.08 s before a line's second card;
#      a silent beat that shows a new picture is its own shot (≥ 0.5 s: raise that line's gap in epN_gaps.txt, do not squeeze the shot).
SHOTS = [('open', 0.0), ('squeeze', P('l001', 1) - .06), ('brush', P('l002') - L), ('stare', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('truck', P('l005') - L), ('raid', P('l005', 1) - .06), ('cuff', P('l006') - L), ('seize', P('l006', 1) - .06),
         ('lab', P('l007') - L), ('again', P('l007', 1) - .06), ('try', P('l008') - L), ('cool', P('l008', 1) - .06),
         ('court', P('l009') - L), ('morning', P('l009', 1) - .06), ('door', P('l010') - L), ('reserve', P('l010', 1) - .06),
         ('want', P('l011') - L), ('hero', P('l011', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-affiliate/ep5/ep5_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
