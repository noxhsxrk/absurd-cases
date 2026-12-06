#!/usr/bin/env python3
"""absurd-cases EP35 timing plan (คดีบูลดัก): the one source of timing -> public/absurd-cases/ep35/ep35_timeline.json
Line timing from ep35_line_timing.json (Gemini TTS Fenrir whole-episode take t1 of 3, cut with tools/tighten_take.py; visual beats live in ep35_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 2.0                     # the silent closer: the circle still crying, the guard wipes his eyes, the three packs left and a red 3x pack on his desk
script = json.load(open(HERE / 'ep35_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep35_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep35-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep35-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# SELLING CUT (Nox 2026-12-05: cooking on screen, > 30 s is fine): a silent cooking montage at the counter between l001 and l002, one action
# per shot; ep35_gaps.txt gives l002 the room (gap 8.35; sauce + flakes held longer so the guide voice fits). Durations in s; the montage starts 0.25 s after l001 ends and must end by P('l002') - L.
COOK = [('fire', 0.9), ('boil', 0.9), ('drop', 1.1), ('stir', 1.0), ('sauce', 1.6), ('flakes', 1.3), ('serve', 1.1)]
c0 = E('l001') + 0.25; CK = {}
for n, d in COOK: CK[n] = c0; c0 += d
assert c0 <= P('l002') - L + 1e-6, ('montage overruns l002', c0, P('l002') - L)
ev.update(ignite=CK['fire'] + 0.35, boil=CK['boil'], drop=CK['drop'] + 0.45, stir=CK['stir'] + 0.1, sauce=CK['sauce'] + 0.3, flakes=CK['flakes'] + 0.2, pour=CK['serve'] + 0.35,
          tear=P('l001', 1) + 0.12, bite=P('l002') + 0.3, tears=P('l002', 1) + 0.02, swell=P('l002', 2) + 0.05, point=P('l003') + 0.25, plate=P('l003', 1),
          phoneUp=P('l004') - 0.05, wrap0=P('l005') - 0.2, wrap1=P('l005', 1) + 0.9, sign=P('l005', 1) + 0.25, tape=P('l005', 1) + 0.55,
          lift=P('l006') + 0.1, tip=P('l006', 1) - 0.1, tagA=P('l006', 1) + 0.45, stack=P('l007') - 0.1, cuff=P('l007') + 0.6, labDrop=P('l007', 1) + 0.25,
          squeeze=P('l008') + 0.25, lvl=E('l008') - 0.3, gavel=P('l009') + 0.55, forks=P('l010') + 0.3, eat=P('l010', 1) + 0.55,
          cry=P('l011') + 0.05, wipe=E('l011') + 0.9, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
# GUIDE VOICE over the montage (Nox 2026-12-05; ep35_guide_voice_prompt.md, Fenrir per-line take via tools/gemini_take.py 35_guide --per-line):
# the take is split into its 7 phrases on ≥ 0.3 s of silence; each phrase starts 0.1 s into its shot, or 0.1 s after the previous one ran long.
# The premix places the audio from out['guide'] and the captions come from the same rows.
GUIDE_TEXT = ['เปิดเตา', 'รอน้ำเดือด', 'ใส่เส้นลงไป', 'คนให้ทั่ว', 'บีบซอสให้หมดซอง', 'โรยงา สาหร่าย', 'เทใส่จาน']
guide = []; gp = ROOT / 'public/absurd-cases/ep35/ep35_guide.wav'
if gp.exists():
    import wave, array
    w = wave.open(str(gp)); sr = w.getframerate(); assert w.getnchannels() == 1 and w.getsampwidth() == 2, gp
    x = array.array('h', w.readframes(w.getnframes())); hop = sr // 100
    loud = [sum(map(abs, x[k:k + 2 * hop])) / (2 * hop) > 328 for k in range(0, len(x) - 2 * hop, hop)]   # 20 ms mean |x| over 0.01 FS
    on = [k for k, v in enumerate(loud) if v]; seg = [[on[0], on[0]]]
    for k in on[1:]:
        if k - seg[-1][1] > 30: seg.append([k, k])   # ≥ 0.3 s silent = next phrase
        else: seg[-1][1] = k
    assert len(seg) == len(GUIDE_TEXT), ('guide take phrases', len(seg), [round((b - a) / 100, 2) for a, b in seg])
    end = 0.0
    for (n, _), text, (a, b) in zip(COOK, GUIDE_TEXT, seg):
        a = max(0.0, a / 100 - 0.03); b = (b + 2) / 100 + 0.06; cut = round(CK[n] * FPS) / FPS; c0 = max(cut, end); t0 = max(cut + 0.1, end + 0.1); end = t0 + b - a
        guide.append({'shot': n, 'text': text, 'src': [round(a, 3), round(b, 3)], 't0': round(t0, 3), 't1': round(end, 3)})
        cards.append({'id': f'g{len(guide)}', 'line': 'guide', 'text': text, 'hl': '', 't0': round(c0, 3), 't1': round(end + 0.12, 3)})   # caption swaps on the cut
    assert end < P('l002') - 0.1, ('guide runs into คำแรก: speed the take up (atempo) or hold the montage shots longer', end, P('l002'))
    cards.sort(key=lambda c: c['t0'])
    for a, b in zip(cards, cards[1:]):
        if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
SHOTS = [('open', 0.0), ('pack', P('l001', 1) - .06), *[(n, CK[n]) for n, _ in COOK], ('bite', P('l002') - L), ('tears', P('l002', 1) - .06), ('swell', P('l002', 2) - .06),
         ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06), ('call', P('l004') - L), ('seal', P('l005') - L), ('wrap', P('l005', 1) - .06),
         ('bag', P('l006') - L), ('four', P('l006', 1) - .06), ('cuff', P('l007') - L), ('lab', P('l007', 1) - .06), ('test', P('l008') - L),
         ('gauge', P('l008', 1) - .06), ('court', P('l009') - L), ('zone', P('l009', 1) - .06), ('share', P('l010') - L), ('eat', P('l010', 1) - .06),
         ('cry', P('l011') - L), ('wide', P('l011', 1) - .06), ('hook', E('l011') + 0.4)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 40 * FPS, TOTAL / FPS   # the selling cut runs past 30 s (Nox's call)
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep35/ep35_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
