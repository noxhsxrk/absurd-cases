#!/usr/bin/env python3
"""absurd-affiliate EP6 timing plan (คดีดาวเต็มแก้ม): the one source of timing -> public/absurd-affiliate/ep6/ep6_timeline.json
Line timing from ep6_line_timing.json (Gemini TTS Fenrir per-line takes: gemini-2.5-flash-preview-tts, 4 takes a line, picked by words and pitch (tools/ai-sfx/voice_pick.py),
levelled, joined, atempo 1.3, cut with tools/tighten_take.py; visual beats live in ep6_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.2                     # after 'กดตะกร้า': the cuffed jar on the station desk, the lens still moving (selling rule 7)
script = json.load(open(HERE / 'ep6_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep6_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep6-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep6-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# TODO the events of THIS story. Tie every one to a card start P('l00X', i) or a card end E('l00X'), never to bare seconds, and name every moment
#      of contact (a bite, a slap, a door shutting): the shots, the mix and tools/qa_strips.py all look events up by name.
ev.update(dab=P('l001', 1) + 0.1, full=E('l001') + 0.1, admire=P('l002') + 0.1, glance=P('l002', 1) + 0.35,          # his finger starts along the cheek · the cheek is full · he turns his face to the mirror · the lieutenant glances at his own shoulder
          point=P('l003') + 0.15, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.05,
          doorOpen=P('l005') + 0.1, snap=P('l005', 1) + 0.12,                                                  # his front door swings in · heels together, hands to the caps
          drop=P('l006') + 0.05, cuff=P('l006', 1) + 0.2,                                                      # the salute comes down, the cuffs come out · the ring shuts round the jar
          peek=P('l007') + 0.2, ltDab=P('l007', 1) + 0.45,                                                     # the lieutenant looks back over his shoulder · his finger on his own cheek
          see=P('l008') + 0.1, sgtDab=P('l008', 1) + 0.2,                                                      # the sergeant's eyes · his finger on his cheek
          rush=P('l009') + 0.15, grab=P('l009', 1) + 0.1,                                                      # the whole station gets up · every hand on the jar
          row=P('l010') + 0.05, order1=P('l010', 1) + 0.05, order2=P('l010', 1) + 0.5, order3=P('l010', 1) + 0.95,   # the row of faces · he points, he points back, the third points at both
          scoop=P('l011') + 0.35, hero=P('l011', 1) - 0.06, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice: the use beat is the lieutenant and the sergeant dabbing it on (l007-l008)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
# TODO one entry per cut, (name, time), in order. Cut L (0.2 s) before a sentence and 0.05–0.08 s before a line's second card;
#      a silent beat that shows a new picture is its own shot (≥ 0.5 s: raise that line's gap in epN_gaps.txt, do not squeeze the shot).
# TODO one entry per cut, (name, time), in order. Cut L (0.2 s) before a sentence and 0.05–0.08 s before a line's second card;
#      a silent beat that shows a new picture is its own shot (≥ 0.5 s: raise that line's gap in epN_gaps.txt, do not squeeze the shot).
SHOTS = [('open', 0.0), ('dab', P('l001', 1) - .06), ('cheek', P('l002') - L), ('shoulder', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('door', P('l005') - L), ('salute', P('l005', 1) - .06), ('recover', P('l006') - L), ('cuff', P('l006', 1) - .06),
         ('back', P('l007') - .5), ('sneak', P('l007', 1) - .06), ('sees', P('l008') - L), ('follows', P('l008', 1) - .06),
         ('station', P('l009') - L), ('grab', P('l009', 1) - .06), ('equal', P('l010') - L), ('order', P('l010', 1) - .06),
         ('want', P('l011') - L), ('hero', P('l011', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-affiliate/ep6/ep6_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
