#!/usr/bin/env python3
"""absurd-cases EP41 premix (คดีหัวจ่ายน้ำมัน). Foley from the shared store (tools/sfx_index.py pull), no new cues; synths for the fuel running, the meter's
ticks, dying engines, the bicycle (chain, bell), the flat tyre's hiss, whooshes and the plate. Quiet SA3 underscore that stops where the engines stop.
Narration is the mix; ambience ≈ −40 dBFS under it. Synth recipes shared with EP6/EP15/EP16 (copied)."""
import json, sys, pathlib, subprocess, re, wave
import numpy as np
sys.path.insert(0, 'tools')
from mixlib import read, rms_to, peak_to, lp, hp, bp, R, Mix, check, db, rms

TL = json.load(open('public/absurd-cases/ep41/ep41_timeline.json')); EV = TL['events']; TOTAL = TL['total'] / TL['fps']
LN = {l['key']: l for l in TL['lines']}; SH = {s['name']: s for s in TL['shots']}; T = lambda n: SH[n]['t0']
AI = pathlib.Path('public/absurd-cases/ep41/sfx_sao')     # Stable Audio Open takes, best CLAP rank = _r1
g = np.random.default_rng(5)
nz = lambda sec: g.standard_normal(int(sec * R))
SC = json.load(open(AI / 'scores.json')) if (AI / 'scores.json').exists() else {}
MIN_SCORE = 0.05   # a CLAP score below this means the take missed the cue: use the synth
RES = {}   # cue -> did a library take answer (False = the synth stood in: say so in the hand-off)
def ai(name, synth):
    p = AI / f'{name}_r1.wav'; ok = p.exists(); RES[name] = ok
    return read(p) if ok else synth()
def edge(x, a=0.003, b=0.05):
    x = x.copy(); n0, n1 = min(len(x), int(a * R)), min(len(x), int(b * R))
    if n0: x[:n0] *= np.linspace(0, 1, n0)
    if n1: x[-n1:] *= np.linspace(1, 0, n1)
    return x
def tt(sec): return np.arange(int(sec * R)) / R
def clunk(f=70, sec=0.32, click=0.5):
    t = tt(sec); return edge(np.sin(2 * np.pi * f * t * (1 + 0.5 * np.exp(-t * 40))) * np.exp(-t * 16) + hp(nz(sec), 900) * np.exp(-t * 120) * click)
def click(sec=0.05):
    t = tt(sec); return edge(hp(nz(sec), 1800) * np.exp(-t * 170) + 0.5 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 220), 0.0005, 0.01)
def whoosh(sec=0.45, lo=500, hi=5200):
    u = np.linspace(0, 1, int(sec * R)); return edge(bp(nz(sec), lo, hi) * np.sin(np.pi * u) ** 1.5, 0.01, 0.03)
def slip_squeak(sec=0.32, f0=1400, f1=3200):
    """the cartoon slip: a rubbery rising squeak over a wet swish"""
    t = tt(sec); f = f0 + (f1 - f0) * (t / sec) ** 0.6; ph = 2 * np.pi * np.cumsum(f) / R
    sq = np.tanh(2 * np.sin(ph)) * np.sin(np.pi * t / sec) ** 0.8
    return edge(0.5 * sq + 0.6 * bp(nz(sec), 1200, 7000) * np.sin(np.pi * t / sec))
def splat(sec=0.22):
    t = tt(sec); return edge(np.sin(2 * np.pi * 120 * t) * np.exp(-t * 30) + 0.5 * bp(nz(sec), 700, 4500) * np.exp(-t * 40), 0.0005, 0.03)
def thud(f=55, sec=0.45):
    t = tt(sec); return edge(np.sin(2 * np.pi * f * t * (1 + 0.8 * np.exp(-t * 30))) * np.exp(-t * 9) + 0.35 * bp(nz(sec), 200, 1800) * np.exp(-t * 35))
def tung():
    t = tt(1.3); f = 46 + 125 * np.exp(-t * 24); ph = 2 * np.pi * np.cumsum(f) / R
    return edge(np.tanh(2.2 * np.sin(ph) * np.exp(-t * 4.6)) + 0.28 * np.sin(2 * ph + 0.4) * np.exp(-t * 7) + 0.55 * bp(nz(1.3), 900, 5200) * np.exp(-t * 95), 0.0005, 0.2)
def door_crash():
    t = tt(0.9); body = np.sin(2 * np.pi * 82 * t) * np.exp(-t * 10) + 0.6 * np.sin(2 * np.pi * 163 * t) * np.exp(-t * 18)
    crack = bp(nz(0.9), 300, 6000) * np.exp(-t * 14); slam = np.zeros_like(t); i = int(0.3 * R); slam[i:] = thud(48, 0.9 - 0.3)[:len(t) - i] * 1.2
    return edge(body + 0.9 * crack + slam)
def metal(fund=180, sec=1.2, decay=3.5):
    """bars/door clang: inharmonic partials"""
    t = tt(sec); return edge(sum(np.sin(2 * np.pi * fund * r * t + i) * np.exp(-t * decay * (1 + i * 0.4)) / (1 + i * 0.6) for i, r in enumerate((1, 2.76, 5.4, 8.93, 13.3))) + 0.4 * hp(nz(sec), 2000) * np.exp(-t * 60))
def ratchet(n=7, sec=0.28):
    o = np.zeros(int(sec * R) + 2000)
    for k in range(n): c = click(0.03) * (0.6 + 0.4 * (k == n - 1)); i = int(k * sec / n * R); o[i:i + len(c)] += c
    return edge(o + 0.6 * np.pad(clunk(320, 0.1, 0.9), (int(sec * R), 0))[:len(o)])
def electric(sec):
    t = tt(sec); f = 120 * (1 + 0.02 * np.sin(2 * np.pi * 37 * t)); ph = 2 * np.pi * np.cumsum(f) / R
    hum = np.tanh(3 * sum(np.sin(k * ph) / k for k in range(1, 26))); n = len(t)
    gate = np.repeat(g.random(n // 240 + 1) > 0.4, 240)[:n]; snaps = np.zeros(n)
    for i in g.integers(0, max(1, n - 400), int(sec * 40)): snaps[i:i + 300] += g.choice([-1, 1]) * np.exp(-np.arange(300) / 45)
    return edge(bp(hum, 90, 6500) * 0.5 + bp(nz(sec), 1500, 7500) * gate * 0.7 + snaps, 0.005, 0.05)
def creak(sec=0.9, f0=420, f1=300):
    """steel tongs closing: a slow squeaky stick-slip creak (กึก… แอ๊ดดด)"""
    t = tt(sec); f = f0 + (f1 - f0) * t / sec + 25 * np.sin(2 * np.pi * 5 * t); ph = 2 * np.pi * np.cumsum(f) / R
    stick = (np.sin(2 * np.pi * 23 * t) > 0.3).astype(float); x = np.tanh(3 * np.sin(ph)) * (0.4 + 0.6 * stick)
    o = np.concatenate([clunk(260, 0.12, 1.0), np.zeros(int(0.15 * R)), bp(x, 300, 4000) * np.sin(np.pi * t / sec) ** 0.5]); return edge(o)
def pop_bubble(f=520, sec=0.12):
    t = tt(sec); return edge(np.sin(2 * np.pi * f * t * np.exp(-t * 14)) * np.exp(-t * 40) + 0.5 * hp(nz(sec), 2500) * np.exp(-t * 130), 0.0005, 0.02)
def blub(sec=0.22, f0=280, f1=720):
    """ปุด: a wet bubble rising (pitch up)"""
    t = tt(sec); f = f0 + (f1 - f0) * (t / sec) ** 2; ph = 2 * np.pi * np.cumsum(f) / R; return edge(np.sin(ph) * np.sin(np.pi * t / sec) ** 0.6, 0.002, 0.03)
def fizz(sec):
    t = tt(sec); n = len(t); x = hp(nz(sec), 3000) * 0.3; pops = np.zeros(n)
    for i in g.integers(0, max(1, n - 1200), int(sec * 90)): p = pop_bubble(g.uniform(900, 2600), 0.02); pops[i:i + len(p)] += p * g.uniform(0.2, 0.7)
    return x + pops
def slide_long(sec=1.4):
    """ฟรี้ดดด: soap gliding on wet tiles — a squeaky band of noise with a slowly falling centre"""
    t = tt(sec); u = t / sec; x = bp(nz(sec), 900, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) ** 2
    f = 2600 - 900 * u; sq = np.sin(2 * np.pi * np.cumsum(f) / R) * 0.25
    return edge((x + sq) * np.minimum(1, u * 8) * (1 - u) ** 0.4, 0.01, 0.2)
def scrub(sec=2.6, rate=1.75):
    """ฟืด-ฟืด: soap on skin, wet friction strokes"""
    t = tt(sec); stroke = np.abs(np.sin(np.pi * rate * t)) ** 3
    return bp(nz(sec), 1500, 7000) * stroke * 0.8 + bp(nz(sec), 400, 1500) * stroke * 0.3
def beep(f=1400, sec=0.09):
    t = tt(sec); return edge(np.sin(2 * np.pi * f * t), 0.003, 0.02)
def siren(sec, lo=640, hi=980, per=1.1):
    t = tt(sec); f = lo + (hi - lo) * (0.5 + 0.5 * np.sin(2 * np.pi * t / per)); ph = 2 * np.pi * np.cumsum(f) / R
    return lp(np.tanh(1.5 * (np.sin(ph) + 0.3 * np.sin(2 * ph))), 4000)
def boots(sec=1.4, n=10, seed=3):
    r = np.random.default_rng(seed); o = np.zeros(int((sec + 0.3) * R))
    for k in range(int(n * sec)):
        s = clunk(r.uniform(70, 110), 0.12, 0.7) * r.uniform(0.6, 1.0); i = int(max(0, k / n + r.uniform(-0.03, 0.03)) * R); o[i:i + len(s)] += s[:len(o) - i]
    return o
def bed_noise(sec, lo, hi, mod=0.0, seed=0):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(int(sec * R)), lo, hi, 2); t = tt(sec)
    return x * (1 + mod * np.sin(2 * np.pi * 0.17 * t + seed))
def hum(sec, f=100):
    t = tt(sec); return sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3)) + 0.3 * bp(np.random.default_rng(9).standard_normal(len(t)), 200, 1200, 2)
def to_st(x): return np.stack([x, x], 1)

def traffic(sec, seed=11):
    r = np.random.default_rng(seed); x = bed_noise(sec, 80, 2500, 0.15, seed); n = len(x); o = x * 0.6
    for k in range(int(sec / 1.6)):
        p = whoosh(1.4, 200, 3000) * r.uniform(0.4, 1.0); i = int(r.uniform(0, sec - 1.4) * R); o[i:i + len(p)] += p
    return o
def engine(sec, f=42):
    t = tt(sec); return np.tanh(2 * sum(np.sin(2 * np.pi * f * k * t * (1 + 0.01 * np.sin(2 * np.pi * 0.7 * t))) / k for k in (1, 2, 3, 5))) + 0.3 * bp(nz(sec), 60, 600)
def rotor(sec, rate=11):
    t = tt(sec); return bp(nz(sec), 60, 900) * (0.4 + 0.6 * np.abs(np.sin(np.pi * rate * t)) ** 4)
def saw_whine(sec):
    t = tt(sec); f = 2400 + 300 * np.sin(2 * np.pi * 3 * t); ph = 2 * np.pi * np.cumsum(f) / R
    return np.tanh(2 * (np.sin(ph) + 0.4 * np.sin(2.01 * ph))) * 0.5 + bp(nz(sec), 2000, 8000) * (0.5 + 0.5 * (np.sin(2 * np.pi * 9 * t) > 0)) * 0.6
def knee_crack():
    o = np.zeros(int(0.2 * R))
    for k, d in enumerate((0, 0.025, 0.06)): c = click(0.03) * (1 - k * 0.2); i = int(d * R); o[i:i + len(c)] += c
    return edge(o + 0.6 * clunk(180, 0.2, 1.0)[:len(o)])
def wind_whistle(sec):
    t = tt(sec); f = 520 + 140 * np.sin(2 * np.pi * 0.6 * t) + 60 * np.sin(2 * np.pi * 2.3 * t); ph = 2 * np.pi * np.cumsum(f) / R
    env = np.sin(np.pi * t / sec) ** 0.7
    return (0.5 * np.sin(ph) * (0.6 + 0.4 * np.sin(2 * np.pi * 4.7 * t)) + bp(nz(sec), 400, 2400) * 0.8) * env
def swarm_buzz(sec):
    t = tt(sec); o = np.zeros(len(t))
    for k in range(9): f = 420 + k * 23 + 15 * np.sin(2 * np.pi * (0.3 + k * 0.07) * t + k); o += np.tanh(2 * np.sin(2 * np.pi * np.cumsum(f) / R + k))
    return bp(o / 9, 250, 5000)

def take(name, synth, dur=None, trim=True):
    """AI take (AudioLDM2, best CLAP rank) if present, else the synth; leading silence trimmed, cut to dur, edges faded"""
    x = ai(name, synth)
    if trim:
        e = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); i = int(np.argmax(e > np.max(e) * 0.08)); x = x[max(0, i - 120):]
    if dur: x = x[:int(dur * R)]
    return edge(x, 0.004, min(0.08, len(x) / R * 0.2))
def loopto(x, sec):
    n = int(sec * R); return np.tile(x, n // len(x) + 1)[:n]


def thunder(sec=2.2, crack=1.0):
    t = tt(sec); c = hp(nz(sec), 1200) * np.exp(-t * 18) * crack
    roll = lp(nz(sec), 220) * (np.exp(-t * 2.2) * (1 + 0.6 * np.sin(2 * np.pi * 3.1 * t))) * 3
    return edge(c + roll + 0.6 * thud(36, sec)[:len(t)], 0.0005, 0.4)
def zip_(sec=0.5, f0=300, f1=3000):
    t = tt(sec); f = f0 * (f1 / f0) ** (t / sec); ph = 2 * np.pi * np.cumsum(f) / R
    return edge(np.tanh(2 * np.sin(ph)) * 0.5 + electric(sec) * 0.6)
def spinup(sec, f0=90, f1=1400):
    t = tt(sec); f = f0 + (f1 - f0) * (t / sec) ** 1.6; ph = 2 * np.pi * np.cumsum(f) / R
    return edge(np.tanh(1.5 * (np.sin(ph) + 0.4 * np.sin(2.02 * ph))) * 0.5 + bp(nz(sec), 400, 6000) * (t / sec) * 0.6, 0.05, 0.05)
def rain(sec, seed=21):
    return bed_noise(sec, 1800, 9000, 0.1, seed) + 0.5 * bed_noise(sec, 200, 900, 0.3, seed + 1)
def wind(sec, seed=31):
    return bed_noise(sec, 150, 2500, 0.6, seed)
def alarm(sec):
    return siren(sec, 380, 720, 3.2)
def squeal(sec=1.2):
    t = tt(sec); f = 1900 + 200 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / R
    return edge((0.4 * np.tanh(2 * np.sin(ph)) + bp(nz(sec), 1500, 6000)) * np.minimum(1, t * 10) * (1 - t / sec) ** 0.5)
def alert_tone(sec=0.9):
    t = tt(sec); f = np.where((t * 6).astype(int) % 2 == 0, 1050, 1400); ph = 2 * np.pi * np.cumsum(f) / R
    return edge(np.sin(ph) * 0.7 * (np.sin(np.pi * 6 * t) > -0.6))


def flap(sec=0.12):
    """แปะ: a flat rubbery slap"""
    t = tt(sec); return edge(bp(nz(sec), 300, 3000) * np.exp(-t * 45) + 0.5 * np.sin(2 * np.pi * 150 * t) * np.exp(-t * 50), 0.0005, 0.02)
def fwip(sec=0.32, f0=1600, f1=380):
    """ฟึ่บ: a quick falling rubber squeak + swish"""
    t = tt(sec); f = f0 * (f1 / f0) ** (t / sec); ph = 2 * np.pi * np.cumsum(f) / R
    return edge(0.6 * np.tanh(2 * np.sin(ph)) * np.sin(np.pi * t / sec) ** 0.5 + 0.5 * bp(nz(sec), 900, 6000) * np.sin(np.pi * t / sec))
def peel(sec=1.1):
    """แคว๊ก: sticky crackle rising in density"""
    t = tt(sec); n = len(t); o = bp(nz(sec), 1500, 8000) * 0.15 * (t / sec); r = np.random.default_rng(4)
    for i in r.integers(0, n - 300, int(sec * 260)): o[i:i + 200] += r.choice([-1, 1]) * np.exp(-np.arange(200) / 25) * r.uniform(0.2, 1)
    return edge(o)
def bell(sec=2.6, f=330):
    t = tt(sec); return edge(sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (1.2 + i * 0.8)) / (1 + i) for i, r in enumerate((1, 2.0, 2.76, 4.07, 5.4))) + 0.3 * hp(nz(sec), 2500) * np.exp(-t * 60), 0.001, 0.4)
def trombone(sec=1.1):
    t = tt(sec); f = 233 * 2 ** (-t / sec * 1.0) * (1 + 0.02 * np.sin(2 * np.pi * 5.5 * t)); ph = 2 * np.pi * np.cumsum(f) / R
    x = sum(np.sin(k * ph) / k ** 1.2 for k in range(1, 10)); x = np.concatenate([x, np.zeros(int(0.08 * R))])
    return edge(lp(x, 2600) * 0.6) + 0 * x
def ankle_beep():
    return np.concatenate([beep(2300, 0.06), np.zeros(int(0.09 * R)), beep(2300, 0.06)])

M = Mix(seconds=TOTAL, sfx_dir=str(AI))
VOICE = pathlib.Path('public/absurd-cases/ep41/ep41_narration_tight.wav')
VOX = np.zeros_like(M.mix)
if VOICE.exists():
    vo = read(VOICE); sel = np.abs(vo) > 0.01; vo = vo * 10 ** ((-20.5 - db(vo[sel])) / 20); M.put(vo, 0, 0, 0.74, dst=VOX)
else: print('NO VOICE YET: SFX-only draft mix on the provisional timing')
for r in json.load(open('episodes/absurd-cases/ep41_line_timing.json')):
    for a, b in r['parts']: M.vo_env[int(a * R):int(b * R)] = 1.0
FX = 10 ** (-6.5 / 20)   # cloth and pats are soft: 2 dB up on EP36, the voice still stays ≥ 8 dB clear in every range (see the report below)
def P(x, pk, t, pan=0.0):
    x = peak_to(x, pk * 0.9 * FX)
    if t < 0: x = x[int(-t * R):]; t = 0
    M.put(x, t, pan)
BED = 0.0038 * 0.85
amb = lambda n, sec, fb: loopto(take(n, fb, trim=False), sec)
END = TOTAL
def env(x, pts):
    """level envelope over a clip: pts = [(sec, gain), ...]"""
    return x * np.interp(np.arange(len(x)) / R, [p[0] for p in pts], [p[1] for p in pts])
def wall_ring(f=520, taps=4):
    """the room answering: a hollow tone where the rings land, repeated by the walls, each repeat softer and duller"""
    t = tt(0.35); one = edge(np.sin(2 * np.pi * f * t) * np.exp(-t * 14) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 20) + 0.3 * bp(nz(0.35), 800, 3000) * np.exp(-t * 30), 0.002, 0.05)
    o = np.zeros(int((0.35 + taps * 0.2) * R))
    for k in range(taps): x = lp(one, 4000 / (1 + k)) * 0.55 ** k; i = int(k * 0.2 * R); o[i:i + len(x)] += x
    return o
def pat(sec=0.1):
    """a flat palm on cotton: duller than `flap`"""
    return lp(flap(sec), 1800)
# ---- beds: the forecourt and the road are both outside: traffic and birds; inside the car in between
GAU, STA, UNL, BIK, AIRT = T('gauge'), T('stall'), T('unlock'), T('bike'), T('air')
for name, segs, lvl, width, fb in [('traffic_bed', [(0, GAU), (UNL, BIK), (AIRT, END)], 1.0, 1.0, lambda: traffic(10)), ('traffic_bed', [(STA, UNL), (BIK, AIRT)], 0.5, 1.0, lambda: traffic(10)),
        ('morning_birds', [(0, T('arrive')), (STA, UNL), (BIK, END)], 0.6, 1.0, lambda: bed_noise(10, 3500, 6500, 0.3, 6))]:
    for a, b in segs: M.bed(to_st(rms_to(amb(name, 10, fb), BED * lvl)), a, b, width=width, xf=0.05, fade=0.6 if b == END else 0.04)
BGM = pathlib.Path('public/absurd-cases/ep41/bgm/bgm.wav')
if BGM.exists():
    q = rms_to(read(BGM, stereo=True)[:int(END * R)], 0.018)
    q = q * np.interp(np.arange(len(q)) / R, [0, EV['dead'] - 0.05, EV['dead'] + 0.1, UNL - 0.1, UNL + 0.1], [1, 1, 0, 0, 1])[:, None]   # the music runs out of fuel as well
    M.bed(q, 0, END, width=1.0, xf=0.05, fade=0.8)
def boom(t, pk=0.14, pan=0.0): P(take('boom_hit', lambda: thud(45, 0.7), 0.7), pk, t, pan)
def fuel(sec):
    """fuel running through a hose: a hollow rush with a gurgle and the pump's motor under it"""
    t = tt(sec); return edge(bp(nz(sec), 350, 1500) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * t + 2 * np.sin(2 * np.pi * 3 * t))) + 0.35 * bp(nz(sec), 2000, 5000) + 0.5 * np.sin(2 * np.pi * 98 * t) + 0.25 * np.sin(2 * np.pi * 196 * t), 0.06, 0.08)
def ticks(t0, t1, n, pk, f=2100, pan=0.0):
    """the meter counting"""
    for i in range(n): P(beep(f + 25 * i, 0.016), pk, t0 + (t1 - t0) * i / n, pan)
def dying(sec, f=46):
    """an engine that coughs and runs down"""
    t = tt(sec); k = np.maximum(0.12, 1 - t / sec); ph = 2 * np.pi * np.cumsum(f * k * (1 + 0.25 * np.sign(np.sin(2 * np.pi * 7 * t)) * (t / sec))) / R
    x = sum(np.sin(h * ph) / h ** 0.8 for h in range(1, 12)); return edge((np.tanh(1.5 * x) + 0.3 * bp(nz(sec), 200, 1800) * (np.sin(ph) > 0)) * k ** 0.6 * np.where((t * 9).astype(int) % 3 == 2, 1 - 0.7 * t / sec, 1), 0.02, 0.1)
def chain(sec, rate=13):
    """a bicycle's chain and freewheel"""
    x = np.zeros(int(sec * R) + R // 5)
    for i in range(int(sec * rate)): q = click(0.03) * (0.5 + 0.5 * (i % 3 == 0)); j = int(i / rate * R); x[j:j + len(q)] += q
    return edge(x[:int(sec * R)], 0.02, 0.05)
def ring_bell(t, pk, pan=0.0):
    for i in range(2): P(bell(0.5, 2350), pk, t + 0.13 * i, pan)
def hang_up(t, pk, pan=0.0): P(clunk(240, 0.16, 0.8), pk, t, pan); P(metal(700, 0.3, 14), pk * 0.35, t + 0.01, pan)
def cloth(t, pk, pan=0.0): P(fwip(0.16, 900, 500) * 0.3 + pat(0.16), pk, t, pan)
def rustle(sec, k=0):
    """banknotes: many tiny dry crackles"""
    r = np.random.default_rng(k); n = int(sec * R); x = np.zeros(n); i = r.integers(0, n, int(sec * 130)); x[i] = r.standard_normal(len(i)); x = np.convolve(x, np.exp(-np.arange(int(0.004 * R)) / (0.0009 * R)), 'same'); return edge(bp(x, 1500, 8000), 0.02, 0.08)
# ---- he counts his money; the nozzle comes out; it points at him; the meter
P(rustle(0.8, 1), 0.15, 0.04, -0.2); hang_up(EV['draw'], 0.2, -0.05); P(whoosh(0.2, 500, 3000), 0.1, EV['draw'] + 0.1)
P(whoosh(0.2, 400, 3500), 0.2, EV['aim'] - 0.16, 0.2); P(ratchet(2, 0.1), 0.26, EV['aim'], 0.1); boom(EV['aim'], 0.14); P(rustle(0.25, 2), 0.1, EV['aim'] + 0.08, -0.4)
n = EV['roll1'] - EV['roll0']; P(fuel(n), 0.15, EV['roll0'], -0.1); ticks(EV['roll0'], EV['roll1'], 16, 0.07); P(clunk(180, 0.12, 0.7), 0.2, EV['roll1'])
for i in (0, 1): P(bell(0.5, 1480), 0.08, EV['roll1'] + 0.02 + 0.1 * i, 0.1)
cloth(EV['pocket'], 0.3, -0.15); cloth(EV['pocket'] + 0.05, 0.26, 0.15); P(swarm_buzz(0.45), 0.03, EV['pocket'] + 0.05, 0.3)
P(whoosh(0.25, 500, 3500), 0.16, EV['point'] - 0.12, -0.2); P(whoosh(0.3, 400, 3000), 0.2, EV['plate'] - 0.2); P(tung(), 0.34, EV['plate']); P(thud(40, 0.9), 0.17, EV['plate'] + 0.05)
P(whoosh(0.25, 600, 4000), 0.16, EV['phoneUp']); P(take('phone_taps', lambda: click(0.04), 0.4), 0.18, EV['phoneUp'] + 0.15, -0.2)
# ---- ten cars
n = T('order') - T('arrive') + 0.1
P(env(loopto(take('police_sirens', lambda: siren(n), n), n), [(0, 0.4), (0.25, 1), (EV['brake'] - T('arrive') + 0.1, 0.8), (n - 0.15, 0.55), (n, 0)]), 0.17, T('arrive') - 0.05, 0.1)
P(take('engine_rev', lambda: engine(0.9), 0.9), 0.16, T('arrive') + 0.02, -0.3); P(take('tyre_squeal', lambda: squeal(0.6), 0.6), 0.13, EV['brake'] - 0.42, -0.3); P(take('car_brake', lambda: squeal(0.4), 0.4), 0.12, EV['brake'] - 0.25, 0.4); P(thud(60, 0.3), 0.16, EV['brake'])
P(whoosh(0.4, 250, 1800), 0.12, T('ring') - 0.15)
for i in range(4): P(take('car_door_slam', lambda: clunk(110, 0.25), 0.3), 0.1, T('ring') + 0.2 + 0.13 * i, (-0.6, 0.5, -0.2, 0.7)[i])
# ---- the order; it is put down at once
P(take('mic_feedback', lambda: beep(2600, 0.3), 0.35), 0.1, EV['mega'] - 0.16, 0.1); P(ratchet(4, 0.2), 0.12, EV['mega'] + 0.35, 0.4); P(take('radio_squelch', lambda: click(0.1), 0.25), 0.08, EV['mega'] + 0.8, -0.3)
P(whoosh(0.2, 500, 2500), 0.12, EV['hang'] - 0.2); hang_up(EV['hang'], 0.42, 0.05); cloth(EV['hang'] + 0.2, 0.12, -0.3)
P(take('cuffs', lambda: ratchet(), 0.6), 0.48, EV['snap'] - 0.04, 0.1); P(thud(90, 0.2), 0.16, EV['snap'])
for i in range(12): P(take('cuff_click', lambda: ratchet(3, 0.1), 0.14), 0.15 + 0.004 * i, EV['c0'] + (EV['c1'] - EV['c0']) * i / 12, 0.6 - 0.1 * i)
P(take('chain_rattle', lambda: metal(900, 0.5, 7), 0.4), 0.12, EV['c1'] + 0.05, -0.2)
# ---- the way back: the needle, the lamp, ten engines die
n = STA - GAU; P(lp(engine(n), 500), 0.11, GAU); P(creak(0.3, 700, 420), 0.05, GAU + 0.12)
for i in range(2): P(bell(0.4, 1175), 0.12, EV['empty'] - 0.1 + 0.17 * i)
n = EV['dead'] - STA
for i in range(4): P(dying(n + 0.1 * i, 40 + 5 * i), 0.12 - 0.016 * i, STA + 0.03 * i, (-0.5, 0.1, 0.4, 0.7)[i])
for i in range(3): P(clunk(90 - 8 * i, 0.22, 0.3), 0.16, EV['dead'] + 0.09 * i, (-0.4, 0.2, 0.6)[i])
P(fizz(0.6), 0.06, EV['dead'] + 0.12, 0.2); n = UNL - T('push'); P(take('crowd_heave', lambda: lp(nz(n), 600), n + 0.1), 0.2, T('push'), 0.1); P(take('steps_road', lambda: boots(n), n), 0.2, T('push'), 0.3); P(creak(0.45, 260, 220), 0.1, T('push') + 0.1, -0.3)
# ---- the key; it fills them all
P(take('keys', lambda: metal(2400, 0.4, 10), 0.4), 0.2, UNL + 0.08, -0.2); P(click(0.05), 0.26, EV['key'], 0.1); P(ratchet(4, 0.16), 0.24, EV['unlock'] - 0.16, 0.1); P(clunk(320, 0.15, 0.8), 0.26, EV['unlock'], 0.1)
n = T('robbed') - T('refill'); P(fuel(n), 0.14, T('refill'), -0.2); ticks(T('refill'), T('robbed') - 0.03, 24, 0.05, 1900)
# ---- the whole station
P(whoosh(0.2, 400, 3500), 0.18, EV['stick'] - 0.16, 0.2); P(ratchet(2, 0.1), 0.24, EV['stick'], 0.1); boom(EV['stick'], 0.13); P(take('crowd_gasp', lambda: whoosh(0.5, 400, 1500), 0.7), 0.13, EV['stick'] + 0.08, 0.2)
for i in range(10): cloth(EV['turnout'] + 0.03 * ((i * 3) % 10), 0.13, -0.6 + 0.13 * i)
for i in (0, 1): P(bell(0.5, 1480), 0.06, EV['turnout'] + 0.5 + 0.1 * i, 0.1)
# ---- the bicycle
n = AIRT - BIK; P(chain(n), 0.1, BIK, -0.1); ring_bell(BIK + 0.06, 0.08, -0.1); ring_bell(T('chase') + 0.1, 0.07, -0.4)
n = AIRT - T('chase'); P(take('steps_road', lambda: boots(n), n), 0.16, T('chase'), 0.4); P(take('panting', lambda: lp(nz(n), 900), n), 0.07, T('chase'), -0.3)
P(env(hp(nz(0.9), 2500), [(0, 1), (0.4, 0.5), (0.9, 0)]), 0.16, AIRT + 0.0, -0.2); P(creak(0.2, 900, 600), 0.1, AIRT + 0.05, -0.2)   # the tyre
P(whoosh(0.2, 500, 3500), 0.16, EV['offer'] - 0.18, 0.2); P(ratchet(2, 0.1), 0.28, EV['offer'], 0.2); P(env(hp(nz(0.18), 1800), [(0, 1), (0.18, 0)]), 0.14, EV['offer'] + 0.14, 0.2)
P(whoosh(0.22, 400, 2500), 0.2, EV['up'] - 0.02, -0.3); boom(EV['up'] + 0.06, 0.16); ring_bell(EV['up'] + 0.42, 0.1, -0.1)
OUT = pathlib.Path('public/absurd-cases/ep41/mix/ep41_mix.wav'); OUT.parent.mkdir(parents=True, exist_ok=True); RAW = OUT.with_name('raw.wav')
d = lp(np.convolve(M.vo_env, np.ones(int(0.25 * R)) / (0.25 * R), 'same'), 8, 2); M.beds *= (1 - 0.7 * np.clip(d, 0, 1))[:, None]
m = (VOX + M.mix * (1 - 0.3 * np.clip(d, 0, 1))[:, None] + M.beds)[:int(TOTAL * R)]   # spot FX also dip ~3 dB under the voice
on = M.vo_env[:len(m)] > 0.5; rest = m - VOX[:len(m)]
if VOICE.exists():
    print('voice over everything else while speaking: %.1f dB' % (db(VOX[:len(m)][on]) - db(rest[on])))
    for nm, a_, b_ in [('fill', 0, T('aim')), ('aim+meter', T('aim'), T('charge')), ('charge+call', T('charge'), T('arrive')), ('ten cars', T('arrive'), T('order')), ('order', T('order'), T('cuff')), ('cuffs', T('cuff'), GAU), ('empty', GAU, UNL), ('unlock+refill', UNL, T('robbed')), ('robbed', T('robbed'), BIK), ('close', BIK, TOTAL)]:
        w = on & (np.arange(len(m)) >= a_ * R) & (np.arange(len(m)) < b_ * R); print('  %s: %.1f dB' % (nm, db(VOX[:len(m)][w]) - db(rest[w])))
m = m / max(np.max(np.abs(m)), 1e-9) * 0.7
w_ = wave.open(str(RAW), 'wb'); w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(R); w_.writeframes((np.clip(m, -1, 1) * 32767).astype(np.int16).tobytes()); w_.close()
COMP = 'acompressor=threshold=-24dB:ratio=3:attack=8:release=180'
if not VOICE.exists(): OUT = OUT.with_name('ep41_sfx_draft.wav')   # never let a voiceless draft pose as the mix
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(RAW), '-af', COMP + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); gain = (-15 if VOICE.exists() else -24) - I
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(RAW), '-af', f'{COMP},volume={gain:.2f}dB,alimiter=limit=0.62:level=disabled', '-ar', '48000', '-c:a', 'pcm_s16le', str(OUT)], check=True); RAW.unlink()
print('gain', round(gain, 2)); check(OUT)
print('library takes:', ' '.join(sorted(k for k, v in RES.items() if v))); print('SYNTH FALLBACK:', ' '.join(sorted(k for k, v in RES.items() if not v)) or 'none')
