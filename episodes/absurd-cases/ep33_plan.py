#!/usr/bin/env python3
"""absurd-cases EP33 timing plan (คดีตำเส้นพวง): the one source of timing -> public/absurd-cases/ep33/ep33_timeline.json
Line timing from ep33_line_timing.json (gemini-3.8-flash-tts Fenrir per-line take, voice_pick --k 3, l007/l010 re-picked with --k 6, l005 = EP23's catchphrase take, not sped: ep33_cuts_fenrir.json; cut with tools/tighten_take.py; visual beats live in ep33_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # closer (จ): free again — the พวง swings on its wall peg, he eats a bowl of it
script = json.load(open(HERE / 'ep33_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep33_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep33-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep33-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
ev.update(lay=P('l002') - 0.15, roll0=P('l002') + 0.2, roll1=P('l002', 1) + 0.15,
          tagA=P('l003') + 0.12, tagB=P('l003', 1) + 0.02, plate=P('l004', 1), phoneUp=P('l005') - 0.05,
          door=P('l006') - 0.1, ringSet=P('l006', 1) + 0.25, megaUp=P('l007') - 0.1, stomp=P('l007', 1) + 0.55,
          cuff=P('l008') + 0.6, lift=P('l008', 1) + 0.02, peek=P('l009') + 0.85, pull=P('l010') + 0.1,
          gavel=P('l011') + 0.45, unlock=P('l011', 1) + 0.12, fork=P('l012', 2) + 0.05, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
SHOTS = [('open', 0.0), ('pack', P('l001', 1) - .06), ('unroll', P('l002') - L), ('four', P('l002', 1) - .06), ('count', P('l003') - L), ('sixteen', P('l003', 1) - .06),
         ('charge', P('l004') - L), ('accuse', P('l004', 1) - .06), ('call', P('l005') - L), ('raid', P('l006') - L), ('ring', P('l006', 1) - .06),
         ('mega', P('l007') - L), ('disperse', P('l007', 1) - .06), ('cuff', P('l008') - L), ('lift', P('l008', 1) - .06), ('court', P('l009') - L),
         ('noodle', P('l010') - L), ('eyes', P('l010', 1) - .06), ('gavel', P('l011') - L), ('free', P('l011', 1) - .06),
         ('home', P('l012') - L), ('bowl', P('l012', 1) - .06), ('slurp', P('l012', 2) - .06), ('final', E('l012') + 0.4)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep33/ep33_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
