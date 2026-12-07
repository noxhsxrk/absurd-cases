#!/usr/bin/env python3
"""absurd-affiliate EP2 timing plan (คดีพัดลมจิ๋ว): the one source of timing -> public/absurd-affiliate/ep2/ep2_timeline.json
Line timing from ep2_line_timing.json (gemini-2.5-flash-preview-tts Fenrir per-line takes picked by tools/ai-sfx/voice_pick.py, levelled, joined, atempo 1.22, cut with
tools/tighten_take.py; visual beats live in ep2_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # after 'เลยกดตะกร้า': his own new fan, switched on in his hand (selling rule 7: ≥ 1.0 s of product, moving)
script = json.load(open(HERE / 'ep2_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep2_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep2-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep2-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(press=P('l001', 1) + 0.3,                                                   # his thumb on the button: the display lights, the blades spin up
          stand=P('l002') + 0.08, blow=P('l002', 1) + 0.04,                           # it stands on his palm · he turns it to his face
          point=P('l003') + 0.3, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.05,
          brake=P('l005') + 0.25, jump=P('l005') + 0.42, barrier=P('l005', 1) + 0.12, tape=P('l005', 1) + 0.4,   # the van stops · they pour out · the ring closes
          cuff=P('l006') - 0.02, belt=P('l006') + 0.2, scan=P('l006', 1) + 0.05,      # tiny cuffs on it in the tray · the belt runs · the beam
          image=P('l007') + 0.06, stare=P('l007', 1) + 0.1,                           # the picture comes up: only it · it rolls out, they look for the rest
          jaws=P('l008') + 0.35, read=P('l008', 1) + 0.06,                            # the caliper closes · the number
          test=P('l009') + 0.4, queue=P('l009', 1) + 0.02,                            # the inspector presses the button · the whole post lines up
          gavel=P('l010') + 0.35, bail=P('l010', 1) + 0.3,                            # bail granted · the stamp on the bail sheet
          rise=P('l011') + 0.02, grab=P('l011', 1) + 0.1,                             # all of them up · all of them at the dock
          alone=P('l012') + 0.1, drip=P('l012', 1) + 0.05, tap=P('l012', 2) + 0.42, on2=E(LAST) + 0.5, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice: the use beat is the customs post testing the exhibit (l009)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('click', P('l001', 1) - .06), ('tiny', P('l002') - L), ('wind', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('van', P('l005') - L), ('cordon', P('l005', 1) - .06), ('belt', P('l006') - L), ('scan', P('l006', 1) - .06),
         ('screen', P('l007') - L), ('only', P('l007', 1) - .06), ('measure', P('l008') - L), ('number', P('l008', 1) - .06), ('test', P('l009') - L), ('queue', P('l009', 1) - .06),
         ('court', P('l010') - L), ('bail', P('l010', 1) - .06), ('rise', P('l011') - L), ('grab', P('l011', 1) - .06),
         ('alone', P('l012') - L), ('tap', P('l012', 2) - .06), ('mine', E(LAST) + .16)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-affiliate/ep2/ep2_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
