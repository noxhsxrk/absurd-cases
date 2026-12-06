#!/usr/bin/env python3
"""absurd-cases EP36 timing plan (คดีการ์ดขูด): the one source of timing -> public/absurd-cases/ep36/ep36_timeline.json
Line timing from ep36_line_timing.json (Gemini TTS Fenrir per-line takes via tools/gemini_take.py 36 --per-line, joined, atempo 1.1, cut with tools/tighten_take.py; visual beats live in ep36_gaps.txt)."""
import json, pathlib
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent
FPS = 30
HOLD = 1.7                     # after 'กดตะกร้า': the last card turns to the lens and holds (selling close, ≥ 1 s of product)
script = json.load(open(HERE / 'ep36_script.json', encoding='utf-8')); rows = json.load(open(HERE / 'ep36_line_timing.json'))
timing = {r['id']: r for r in rows}
lines, cards, ev = [], [], {}
for l in script['lines']:
    id = l['id']; key = id.split('-')[1]; T = timing[id]; parts = T['parts']
    lines.append({'id': id, 'key': key, 'text': l['text'].replace(',', '').replace('!', ''), 't0': T['start'], 't1': T['end'], 'dur': round(T['end'] - T['start'], 3), 'title': l.get('titleCard')})
    assert len(parts) == len(l['cards']), id
    for i, ((text, hl), (a, b)) in enumerate(zip(l['cards'], parts)):
        cards.append({'id': f'{key}c{i}', 'line': key, 'text': text, 'hl': hl, 't0': round(a, 3), 't1': round(b + 0.12, 3)})
P = lambda k, i=0: timing[f'ep36-{k}']['parts'][i][0]
E = lambda k, i=-1: timing[f'ep36-{k}']['parts'][i][1]
for a, b in zip(cards, cards[1:]):
    if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
LAST = script['lines'][-1]['id'].split('-')[1]; speech = E(LAST)
L = 0.2   # ref6: a cut leads its sentence by 5–9 frames
# RE-ENACTMENT (the selling beat, after the call per the selling skill rule 9): four silent shots between l007 and l008, one step of the
# product's own instructions per shot; ep36_gaps.txt gives l008 the room (gap 4.55). The guide voice names each step.
MONT = [('write', 1.05), ('peel', 1.0), ('paste', 0.9), ('scratch', 1.2)]
c0 = E('l007') + 0.2; CK = {}
for n, d in MONT: CK[n] = c0; c0 += d
assert c0 <= P('l008') - L + 1e-6, ('montage overruns l008', c0, P('l008') - L)
ev.update(press=P('l002') + 0.3, squint=P('l002', 1) + 0.15, slam=P('l003') + 0.02, point=P('l003') + 0.3, plate=P('l003', 1), phoneUp=P('l004') - 0.05,
          hatch=P('l005') - 0.08, slide=P('l005') + 0.1, land=P('l005', 1) + 0.3, aim=P('l005', 1) + 0.6,
          cuff1=P('l006') + 0.5, cuffRow=P('l006', 1) - 0.05, cuffAll=P('l006', 1) + 0.55,
          flashA=P('l007') + 0.3, flashB=P('l007') + 0.75, order=P('l007', 1) + 0.15,
          write=CK['write'] + 0.15, peel=CK['peel'] + 0.3, paste=CK['paste'] + 0.3, coin=CK['scratch'] + 0.3,
          lean=P('l008') + 0.15, reveal=P('l008', 1), leave=E('l008') + 0.1,
          inspCoin=P('l009') + 0.3, inspRead=E('l009', 0) + 0.02, dish=P('l009', 1) + 0.55, rush=P('l010') + 0.1, grab=P('l010', 1) + 0.15,
          last=P('l011') + 0.2, lift=P('l011', 1) + 0.05, flip=P('l011', 2) + 0.05, end=E(LAST))
ev = {k: round(v, 3) for k, v in ev.items()}
# GUIDE VOICE over the re-enactment (ep36_guide_voice_prompt.md, Fenrir per-line take via tools/gemini_take.py 36_guide --per-line):
# the take is split into its 4 phrases on ≥ 0.3 s of silence; each phrase starts 0.1 s into its shot, or 0.1 s after the previous one ran long.
# The premix places the audio from out['guide'] and the captions come from the same rows.
GUIDE_TEXT = ['เขียนรางวัล', 'ลอกสติกเกอร์', 'แปะทับ', 'ใช้เหรียญขูด']
guide = []; gp = ROOT / 'public/absurd-cases/ep36/ep36_guide.wav'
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
    for (n, _), text, (a, b) in zip(MONT, GUIDE_TEXT, seg):
        a = max(0.0, a / 100 - 0.03); b = (b + 2) / 100 + 0.06; cut = round(CK[n] * FPS) / FPS; c0 = max(cut, end); t0 = max(cut + 0.1, end + 0.1); end = t0 + b - a
        guide.append({'shot': n, 'text': text, 'src': [round(a, 3), round(b, 3)], 't0': round(t0, 3), 't1': round(end, 3)})
        cards.append({'id': f'g{len(guide)}', 'line': 'guide', 'text': text, 'hl': '', 't0': round(c0, 3), 't1': round(end + 0.12, 3)})   # caption swaps on the cut
    assert end < P('l008') - 0.1, ('guide runs into l008: speed the take up (atempo) or hold the montage shots longer', end, P('l008'))
    cards.sort(key=lambda c: c['t0'])
    for a, b in zip(cards, cards[1:]):
        if b['t0'] - a['t1'] < 0.3: a['t1'] = b['t0']
SHOTS = [('open', 0.0), ('deck', P('l001', 1) - .06), ('stick', P('l002') - L), ('hidden', P('l002', 1) - .06), ('charge', P('l003') - L), ('accuse', P('l003', 1) - .06),
         ('call', P('l004') - L), ('rappel', P('l005') - L), ('land', P('l005', 1) - .06), ('cuff', P('l006') - L), ('twenty', P('l006', 1) - .06),
         ('press', P('l007') - L), ('plan', P('l007', 1) - .06), *[(n, CK[n]) for n, _ in MONT], ('peek', P('l008') - L), ('reveal', P('l008', 1) - .06),
         ('insp', P('l009') - L), ('dishes', P('l009', 1) - .06), ('rush', P('l010') - L), ('fight', P('l010', 1) - .06),
         ('last', P('l011') - L), ('self', P('l011', 1) - .06), ('basket', P('l011', 2) - .06)]
TOTAL = round((speech + HOLD) * FPS)
fr = [round(t * FPS) for _, t in SHOTS] + [TOTAL]
shots = [{'name': n, 'from': fr[i], 'dur': fr[i + 1] - fr[i], 't0': round(fr[i] / FPS, 3), 't1': round(fr[i + 1] / FPS, 3)} for i, (n, _) in enumerate(SHOTS)]
assert all(s['dur'] >= 12 for s in shots), [s for s in shots if s['dur'] < 12]
assert all(s['dur'] <= 105 for s in shots), [s for s in shots if s['dur'] > 105]
assert TOTAL <= 40 * FPS, TOTAL / FPS   # the selling cut runs past 30 s (Nox's call)
out = {'fps': FPS, 'total': TOTAL, 'speechEnd': speech, 'source': 'provisional' if rows[0].get('provisional') else 'fenrir-tight', 'events': ev, 'lines': lines, 'cards': cards, 'guide': guide, 'shots': shots}
p = ROOT / 'public/absurd-cases/ep36/ep36_timeline.json'; p.parent.mkdir(parents=True, exist_ok=True); json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(out['source'], 'total', TOTAL, 'frames', round(TOTAL / FPS, 2), 's; shots', len(shots), 'ASL', round(TOTAL / FPS / len(shots), 2), 'cards', len(cards))
for s in shots: print(f"{s['name']:12s} {s['t0']:6.2f} {s['dur']/FPS:5.2f}")
