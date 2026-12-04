#!/usr/bin/env python3
"""absurd-cases EP32 timing plan (คดีเอ็นไก่): the one source of timing -> public/absurd-cases/ep32/ep32_timeline.json
Line timing from ep32_line_timing.json (gemini-3.8-flash-tts Fenrir per-line take, voice_pick --k 3, l005 = EP23's catchphrase take, sped 1.1x: ep32_cuts_x110.json; cut with tools/tighten_take.py; visual beats live in ep32_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 1.8                     # closer (ข)+(ฉ): cartons land, the carton of packs opens, the whole room chews
script = json.load(open(HERE / 'ep32_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep32_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep32-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep32-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
ev.update(tear=P('l001', 1) + 0.45, pieceUp=P('l002') + 0.25, bite=P('l002', 1) + 0.2,
          lapse0=P('l003'), lapse1=P('l004') - 0.25, rise=P('l003', 1) + 0.05, plate=P('l004', 1), phoneUp=P('l005') - 0.05,
          door=P('l006') - 0.05, cuff=P('l006', 1) + 0.35, taste=P('l007') + 0.3, chew2=P('l007', 1) + 0.45,
          lapse2a=P('l008') - 0.1, lapse2b=P('l009') - 0.25, flip=P('l009') + 0.3, shake=P('l009', 1) + 0.05, plate2=P('l010', 1),
          ringUp=P('l011') + 0.05, ring=P('l011', 1) + 0.3, box1=P('l012', 1) + 0.05, lid=P('l012', 2), grab=P('l012', 2) + 0.45, end=E(LAST))
ev.update(sink=ev['rise'] + 0.5, box2=ev['box1'] + 0.2, box3=ev['box1'] + 0.4)
ev = {k: round(v, 3) for k, v in ev.items()}
SHOTS = [('open', 0.0), ('pack', P('l001', 1) - .06), ('one', P('l002') - L), ('bite', P('l002', 1) - .06), ('chew', P('l003') - L), ('stuck', P('l003', 1) - .06),
         ('charge', P('l004') - L), ('accuse', P('l004', 1) - .06), ('call', P('l005') - L), ('cops', P('l006') - L), ('cuffPack', P('l006', 1) - .06),
         ('interro', P('l007') - L), ('each', P('l007', 1) - .06), ('lapse', P('l008') - L), ('empty', P('l009') - L), ('shake', P('l009', 1) - .06),
         ('insp', P('l010') - L), ('accuse2', P('l010', 1) - .06), ('inspRing', P('l011') - L), ('ring', P('l011', 1) - .06),
         ('now', P('l012') - L), ('order', P('l012', 1) - .06), ('case', P('l012', 2) - .06), ('final', E('l012') + 0.4)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep32/ep32_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
