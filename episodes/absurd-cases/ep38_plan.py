#!/usr/bin/env python3
"""absurd-cases EP38 timing plan (คดีโคมไฟทะเล): the one source of timing -> public/absurd-cases/ep38/ep38_timeline.json
Line timing from ep38_line_timing.json (Gemini TTS Fenrir per-line takes picked by tools/ai-sfx/voice_pick.py, joined, atempo 1.1, cut with
tools/tighten_take.py; visual beats live in ep38_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 1.9                     # the picture walks on after the last word: the lamp turns, the sea goes round (selling rule 7: ≥ 1.0 s, still moving)
script = json.load(open(HERE / 'ep38_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep38_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep38-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep38-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(on=P('l001', 1) + 0.35,                                     # the USB plug goes in: the sea comes on
          sit=P('l003') - 0.1, point=P('l003', 0) + 0.2, plate=P('l003', 1) + 0.02,   # he sits up · points at the ceiling · the charge plate lands
          phoneUp=P('l004') + 0.1,
          burst=P('l005', 1) + 0.12, stop=P('l005', 1) + 0.62,        # the boat comes through the wall · stops at the bed
          throw=P('l006') + 0.3, hit=P('l006', 1) - 0.2, drape=P('l006', 1) + 0.3,   # the net leaves his hands · touches the ceiling · is over two of them
          tilt=P('l007') + 0.1, found=P('l007', 1) + 0.1, cuff=E('l007') - 0.12,      # down the beam · three fingers at the lamp · the cuff shuts
          off=P('l008') + 0.25, replug=P('l009') + 0.45,              # plug out: dark · plug in: all of it back
          set=P('l010') + 0.35, shut=P('l010', 1) + 0.3, bloom=E('l010') + 0.15,      # the guard shows it in · the steel door shuts · the dark room fills with sea
          knock=P('l011') + 0.15, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice in this episode (the use beat is the evidence room: plug out, plug in, on the wall)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('lamp', P('l001', 1) - .06), ('dolph', P('l002') - L), ('swim', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('marine', P('l005') - L + .04), ('crash', P('l005', 1) - .06), ('cast', P('l006') - L), ('empty', P('l006', 1) - .06),
         ('beam', P('l007') - L), ('culprit', P('l007', 1) - .06), ('unplug', P('l008') - L), ('gone', P('l008', 1) - .06), ('plug', P('l009') - L), ('back', P('l009', 1) - .06),
         ('solitary', P('l010') - L), ('dark', P('l010', 1) - .06), ('queue', P('l011') - L), ('movein', P('l011', 1) - .06),
         ('want', P('l012') - L), ('basket', P('l012', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep38/ep38_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
