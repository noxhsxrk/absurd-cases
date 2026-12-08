#!/usr/bin/env python3
"""absurd-affiliate EP4 timing plan (คดีหอพัก 24 ห้อง): the one source of timing -> public/absurd-affiliate/ep4/ep4_timeline.json
Line timing from ep4_line_timing.json (Gemini TTS Fenrir per-line takes: 2.5 flash for lines 1-10, 3.8 flash lite for 11-12, picked by words and pitch,
levelled, joined, atempo 1.38, cut with tools/tighten_take.py; visual beats live in ep4_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.25                    # after 'กดตะกร้า': the box and the charms as in the listing, then a new lid starts to open (selling rule 7; it loops into frame 0)
script = json.load(open(HERE / 'ep4_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep4_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep4-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep4-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# Every event hangs on a card start P('l00X', i) or a card end E('l00X'); the shots, the mix and tools/qa_strips.py look them up by name.
ev.update(out=P('l001', 1) + 0.12, show=P('l002') + 0.05, gap=P('l002', 1) + 0.1, peek=P('l002', 2) + 0.15,      # Santa leaves his box · held to the lens · the hole he left · he peers at the other 23
          point=P('l003') + 0.2, plate=P('l003', 1) + 0.02, phoneUp=P('l004') + 0.05,
          rush=P('l005') - 0.1, horn=P('l005', 1) + 0.05, cuff=E('l005') + 0.22,                              # the whole company round the table · the megaphone · one cuff shuts on the box
          k1=P('l006') + 0.02, k2=P('l006') + 0.26, k3=P('l006') + 0.5, lean=P('l006', 1) + 0.1,               # three knocks · everybody leans in
          lid1=P('l007') - 0.12, deer=P('l007') + 0.3, sock=P('l007', 1) + 0.3, puzzled=E('l007') + 0.1,       # the lid · the deer is out · the stocking is out · where is the other one
          lids=P('l008') + 0.0, cheer=P('l008') + 0.42, forgot=P('l008', 1) + 0.05,                            # four rooms at once · the whole company jumps · the other cuff still hangs open
          gavel=P('l009') + 0.18, seal=P('l009') + 0.62, queue=P('l009', 1) + 0.0,                             # the gavel · the notice slaps on the box · 24 of them with their suitcases
          pity=P('l010') + 0.1, take=P('l010', 1) + 0.12,                                                      # the faces go · the hands come down and lift them
          thread=P('l011') + 0.5, turn=P('l011', 1) + 0.2, door=E('l011') + 0.1,                               # the house key goes on the ring · it turns in the lock · the door opens
          shake=P('l012') + 0.15, hero=P('l012', 1) - 0.06, pick=E(LAST) + 1.0, lid2=E(LAST) + 1.6, end=E(LAST))   # he rattles the next box · the product · his hand takes the next one · its lid lifts
ev = {k: round(v, 3) for k, v in ev.items()}
guide = []   # no guide voice: the use beats are the opening of the rooms (l007-l008) and the house key on the ring (l011)
# One entry per cut, (name, time), in order: L before a sentence, 0.06 s before a line's later card.
SHOTS = [('open', 0.0), ('peel', P('l001', 1) - .06), ('santa', P('l002') - L), ('rooms', P('l002', 1) - .06), ('who', P('l002', 2) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('siege', P('l005') - L), ('ring', P('l005', 1) - .06), ('knock', P('l006') - L), ('ask', P('l006', 1) - .06),
         ('deer', P('l007') - L), ('sock', P('l007', 1) - .06), ('lun', P('l008') - L), ('forgot', P('l008', 1) - .06),
         ('court', P('l009') - L), ('queue', P('l009', 1) - .06), ('pity', P('l010') - L), ('take', P('l010', 1) - .06),
         ('key', P('l011') - L), ('door', P('l011', 1) - .06), ('want', P('l012') - L), ('hero', P('l012', 1) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 30 * FPS, TOTAL / FPS
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-affiliate/ep4/ep4_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
