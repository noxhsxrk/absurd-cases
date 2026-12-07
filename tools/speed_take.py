#!/usr/bin/env python3
"""Speed a narration take up and tighten it. usage: speed_take.py N 1.15
raw/n24.wav -> raw/n24_x115.wav (ffmpeg atempo: same pitch), epN_cuts_fenrir.json -> epN_cuts_x115.json (every time divided by the factor), then
tools/tighten_take.py with epN_gaps.txt -> epN_narration_tight.wav + epN_line_timing.json. Run it again after editing the gaps."""
import json, pathlib, subprocess, sys
N, k = sys.argv[1], float(sys.argv[2]); ROOT = pathlib.Path(__file__).resolve().parent.parent; tag = f'x{round(k * 100)}'
SER = __import__('os').environ.get('SERIES', 'absurd-cases')   # SERIES=absurd-affiliate for the selling series
E, A = ROOT / f'episodes/{SER}', ROOT / f'public/{SER}/ep{N}'
assert 0.5 <= k <= 2, 'atempo keeps its quality only between 0.5 and 2'
div = lambda v: [div(u) for u in v] if isinstance(v, list) else {a: div(b) for a, b in v.items()} if isinstance(v, dict) else round(v / k, 3)
cuts = json.load(open(E / f'ep{N}_cuts_fenrir.json', encoding='utf-8'))
assert not any(isinstance(s, list) and len(s) > 2 for c in cuts.values() if isinstance(c, dict) for s in c['splits']), 'a forced pause [a, b, gap] must not be divided: set it in the x-file by hand'
out = {a: (f'EP{N}: ep{N}_cuts_fenrir.json with every time divided by {k} (tools/speed_take.py)' if a.startswith('_') else div(c)) for a, c in cuts.items()}
json.dump(out, open(E / f'ep{N}_cuts_{tag}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', A / 'raw/n24.wav', '-af', f'atempo={k}', '-c:a', 'pcm_s16le', A / f'raw/n24_{tag}.wav'], check=True)
subprocess.run([sys.executable, ROOT / 'tools/tighten_take.py', A / f'raw/n24_{tag}.wav', E / f'ep{N}_cuts_{tag}.json', A / f'ep{N}_narration_tight.wav', E / f'ep{N}_line_timing.json', '0.12', (E / f'ep{N}_gaps.txt').read_text().strip()], check=True)
