#!/usr/bin/env python3
"""absurd-cases EP42 timing plan (คดีกะเพราถั่วฝักยาว): the one source of timing -> public/absurd-cases/ep42/ep42_timeline.json"""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.2                     # silent picture gag at the end: pouring fish sauce on plain rice
script = json.load(open(HERE / 'ep42_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep42_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep42-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep42-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames

ev.update(
    dig=P('l001', 1) + 0.35,                                      # spoon digs into the krapow plate
    lift=P('l002') + 0.25, freeze=P('l002', 1) - 0.05,            # lifts spoonful · freezes on seeing the green bean
    zoom=P('l002', 1) + 0.12,                                     # ECU snap zoom onto the green bean
    point=P('l003') + 0.15, plate=P('l003', 1) + 0.02,            # accuses the plate · HangingPlate drops
    phoneUp=P('l004') + 0.08,                                     # brings 3D phone to ear
    brake=P('l005') + 0.25, tape=P('l005', 1) + 0.15,             # police cars brake · crime-scene tape wraps plate
    pluck=P('l006') + 0.25,                                       # tweezers pluck green bean
    cuff0=P('l006', 1) + 0.05, cuff1=E('l006') - 0.10,            # 6 mini cuffs snap onto the 6 beans
    dig2=P('l007') + 0.20, snap2=P('l007', 1) + 0.25,             # uncovers corn & onion · cuffs snap onto them
    gavel=P('l009') + 0.22,                                       # judge slams gavel
    stamp=P('l010', 1) + 0.10, take=E('l010') + 0.05,             # red "ยึด" stamp · officer lifts krapow tray away
    pour=E(LAST) + 0.30, end=E(LAST)                              # pours fish sauce onto plain rice
)
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []

SHOTS = [
    ('open', 0.0),
    ('plate', P('l001', 1) - 0.06),
    ('scoop', P('l002') - L),
    ('bean', P('l002', 1) - 0.06),
    ('accuse', P('l003') - L),
    ('call', P('l004') - L),
    ('surround', P('l005') - L),
    ('tape', P('l005', 1) - 0.06),
    ('pick', P('l006') - L),
    ('cuff6', P('l006', 1) - 0.06),
    ('search', P('l007') - L),
    ('gang', P('l007', 1) - 0.06),
    ('court', P('l008') - L),
    ('gavel', P('l009') - L),
    ('cell', P('l009', 1) - 0.06),
    ('seize', P('l010') - L),
    ('plain', P('l011') - L),
    ('rice', P('l011', 1) - 0.06),
]

TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep42/ep42_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
