#!/usr/bin/env python3
"""absurd-cases EP37 timing plan (คดีเสื้อคอวี): the one source of timing -> public/absurd-cases/ep37/ep37_timeline.json
Line timing from ep37_line_timing.json (Gemini TTS Fenrir per-line takes picked by tools/ai-sfx/voice_pick.py, joined, atempo 1.1, cut with
tools/tighten_take.py; visual beats live in ep37_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 1.8                     # the picture walks on after the last word: he holds the shirt up, it sways (selling rule 7: ≥ 1.0 s, still moving)
script = json.load(open(HERE / 'ep37_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep37_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep37-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep37-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(take=P('l001', 1) + 0.3,                                    # she takes the shirt out of his hands
          hug=P('l002') + 0.12, turn=P('l002', 1) + 0.05,             # she presses it to her chest · she turns away from his open arms
          point=P('l003') + 0.15, plate=P('l003', 1),                 # he points at it · the charge plate lands on "เป็นชู้"
          phoneUp=P('l004') + 0.1,
          kick=P('l005') - 0.05, rush=P('l005') + 0.1, land=P('l005', 1) + 0.2, aim=P('l005', 1) + 0.45,   # the door flies open · four commandos round the bed
          cuffIn=P('l006') + 0.4, cuffL=P('l006', 1) + 0.1, cuffR=P('l006', 1) + 0.38,                    # the cuffs come in · one sleeve, then the other
          flashA=P('l007') + 0.25, flashB=P('l007') + 0.62, ring=P('l007', 1) + 0.4,                      # booking photos · the red ring round row S of the size chart
          pat1=P('l008') + 0.25, pat2=P('l008') + 0.5, pat3=P('l008') + 0.75, nuzzle=P('l008', 1) + 0.12,  # the pat-down · the officer's cheek goes into it
          gavel=P('l009') + 0.5, lean=P('l009', 1) + 0.3,              # the gavel on "ตัดสิน" · she leans her head on the shirt
          tap1=P('l010', 1) + 0.15, tap2=P('l010', 1) + 0.38, tap3=P('l010', 1) + 0.6, rain=P('l010', 2) - 0.02,   # three taps on "order" · twelve colours land on the bed
          snug=P('l011') + 0.25, sigh=P('l011', 1) + 0.3,              # she pulls them close · he breathes out on the sofa
          lift=P('l012') + 0.1, show=P('l012', 1), end=E(LAST))        # he lifts his own out of the parcel · turns it to us
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice in this episode (the use beat is the frisk: the officer cannot put it down)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('give', P('l001', 1) - .06), ('hug', P('l002') - L), ('nohug', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('raid', P('l005') - L), ('caught', P('l005', 1) - .06), ('cuff', P('l006') - L), ('sleeve', P('l006', 1) - .06),
         ('mug', P('l007') - L), ('size', P('l007', 1) - .06), ('frisk', P('l008') - L), ('soft', P('l008', 1) - .06),
         ('court', P('l009') - L), ('three', P('l009', 1) - .06), ('night', P('l010') - L), ('order', P('l010', 1) - .06), ('colors', P('l010', 2) - .06),
         ('wifegot', P('l011') - L), ('sofa', P('l011', 1) - .06), ('want', P('l012') - L), ('basket', P('l012', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep37/ep37_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
