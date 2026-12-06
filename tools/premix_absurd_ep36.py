#!/usr/bin/env python3
"""absurd-cases EP36 premix (คดีการ์ดขูด). Foley from the shared store (tools/sfx_index.py pull) + four new Stable Audio 3 cues (coin_scratch, camera_shutter, dish_wash, rope_rappel); synths for whooshes, clicks, the plate and the bells. Quiet SA3 underscore.
Narration is the mix; ambience ≈ −40 dBFS under it. Synth recipes shared with EP6/EP15/EP16 (copied)."""
import json, sys, pathlib, subprocess, re, wave
import numpy as np
sys.path.insert(0, 'tools')
from mixlib import read, rms_to, peak_to, lp, hp, bp, R, Mix, check, db, rms

TL = json.load(open('public/absurd-cases/ep36/ep36_timeline.json')); EV = TL['events']; TOTAL = TL['total'] / TL['fps']
LN = {l['key']: l for l in TL['lines']}; SH = {s['name']: s for s in TL['shots']}; T = lambda n: SH[n]['t0']
AI = pathlib.Path('public/absurd-cases/ep36/sfx_sao')     # Stable Audio Open takes, best CLAP rank = _r1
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
VOICE = pathlib.Path('public/absurd-cases/ep36/ep36_narration_tight.wav')
VOX = np.zeros_like(M.mix)
if VOICE.exists():
    vo = read(VOICE); sel = np.abs(vo) > 0.01; vo = vo * 10 ** ((-20.5 - db(vo[sel])) / 20); M.put(vo, 0, 0, 0.74, dst=VOX)
else: print('NO VOICE YET: SFX-only draft mix on the provisional timing')
for r in json.load(open('episodes/absurd-cases/ep36_line_timing.json')):
    for a, b in r['parts']: M.vo_env[int(a * R):int(b * R)] = 1.0
# guide voice over the re-enactment: phrase cuts and placement come from the plan (TL['guide']), the level matches the narration
GUIDE = pathlib.Path('public/absurd-cases/ep36/ep36_guide.wav')
if GUIDE.exists():
    gv = read(GUIDE); sel = np.abs(gv) > 0.01; lvl = 10 ** ((-20.5 - db(gv[sel])) / 20)
    for gd in TL['guide']:
        x = edge(gv[int(gd['src'][0] * R):int(gd['src'][1] * R)] * lvl, 0.005, 0.04); print('  guide %-6s %.2f–%.2f s' % (gd['shot'], gd['t0'], gd['t1']))
        M.put(x, gd['t0'], 0, 0.74, dst=VOX); M.vo_env[int(gd['t0'] * R):int(gd['t1'] * R)] = 1.0
FX = 10 ** (-8.5 / 20)   # fire, sirens and hoses are broadband: spot FX low enough that the voice stays 8 dB clear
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
# ---- beds: his kitchen (fridge + room tone), the press room (a murmuring room), the station pantry (hum)
KIT = [(0, T('press'))]; PRS = [(T('press'), T('dishes')), (T('rush'), END)]; PAN = [(T('dishes'), T('rush'))]
for name, segs, lvl, width, fb in [('fridge_hum', KIT, 0.6, 0.6, lambda: hum(10, 100) * 0.3),
        ('room_tone', KIT, 0.5, 0.7, lambda: bed_noise(10, 100, 2000, 0.1, 3)),
        ('murmur', PRS, 0.8, 0.9, lambda: bed_noise(10, 200, 1800, 0.3, 6)),
        ('room_tone', PRS, 0.5, 0.7, lambda: bed_noise(10, 100, 2000, 0.1, 3)),
        ('room_hum', PAN, 0.9, 0.8, lambda: hum(10, 120) * 0.3)]:
    for a, b in segs: M.bed(to_st(rms_to(amb(name, 10, fb), BED * lvl)), a, b, width=width, xf=0.05, fade=0.6 if b == END else 0.04)
BGM = pathlib.Path('public/absurd-cases/ep36/bgm/bgm.wav')
if BGM.exists(): M.bed(rms_to(read(BGM, stereo=True)[:int(END * R)], 0.018), 0, END, width=1.0, xf=0.05, fade=0.8)
def rub(sec=0.3):
    """a fingertip run along the sticker: a short dry band of noise"""
    return whoosh(sec, 1500, 6500)
def strokes(sec, rate=4.6):
    """the coin on the grey: thin gritty strokes (carries the scratch if the take is weak)"""
    t = tt(sec); return bp(nz(sec), 2500, 9000) * np.abs(np.sin(np.pi * rate * t)) ** 4
def scratch(sec):
    """the product's own sound: the library take looped to length + 25 % synth strokes"""
    a = loopto(take('coin_scratch', lambda: strokes(1.7), 1.75), sec); return edge(a / max(np.max(np.abs(a)), 1e-9) + 0.25 * strokes(sec)[:len(a)], 0.01, 0.08)
# ---- kitchen: the sticker off its sheet, the cards, his finger presses it down; he holds it to the light, slams it, points; the plate
P(take('tape_peel', lambda: peel(0.4), 0.4), 0.16, 0.04, -0.1)
for i in range(3): P(take('domino_place', lambda: click(0.04), 0.2), 0.1, T('deck') + 0.06 + i * 0.09, [-0.3, 0.0, 0.3][i])
P(take('rubber_flap', lambda: flap(0.15), 0.3), 0.26, EV['press'] - 0.02, 0.0); P(rub(0.35), 0.09, EV['press'] + 0.06, 0.1)
P(whoosh(0.25, 500, 3500), 0.08, T('hidden') + 0.02, 0.1)
P(whoosh(0.22, 400, 3000), 0.14, EV['slam'] - 0.2, 0.0); P(take('table_slam', lambda: thud(60, 0.4), 0.6), 0.5, EV['slam'] - 0.02, 0.0); P(take('boom_hit', lambda: thud(45, 0.7), 0.7), 0.12, EV['slam'], 0.0)
P(whoosh(0.25, 500, 3500), 0.12, EV['point'] - 0.1, 0.2)
P(whoosh(0.3, 400, 3000), 0.2, EV['plate'] - 0.2); P(tung(), 0.38, EV['plate']); P(thud(40, 0.9), 0.2, EV['plate'] + 0.05)
# ---- the call
P(whoosh(0.25, 600, 4000), 0.16, EV['phoneUp']); P(take('phone_taps', lambda: click(0.04), 0.4), 0.18, EV['phoneUp'] + 0.3, -0.2)
P(take('dial_beeps', lambda: np.concatenate([beep(1300, 0.07), np.zeros(int(0.06 * R))] * 3), 0.6), 0.12, EV['phoneUp'] + 0.7, -0.2)
# ---- the raid: the ceiling breaks open, four ropes zip, four pairs of boots, guns up
P(take('door_crash', door_crash, 0.9), 0.5, EV['hatch'] - 0.03, 0.0); P(take('rubble_fall', lambda: thud(60, 0.8), 1.0), 0.24, EV['hatch'] + 0.06, 0.0)
for i in range(4):
    zp = take('rope_rappel', lambda: zip_(1.0, 2600, 500), 1.25); pk = int(np.argmax(np.abs(zp))) / R   # the take's own hit lands on his boots
    P(zp, 0.3 - 0.03 * i, EV['land'] + i * 0.04 - pk, [-0.6, 0.5, -0.4, 0.6][i])
    P(thud(50 + 6 * i, 0.35), 0.3, EV['land'] + i * 0.04, [-0.6, 0.5, -0.4, 0.6][i])
P(take('swat_boots', lambda: boots(0.8, 8), 0.9), 0.3, EV['land'] - 0.02, 0.0); P(take('boom_hit', lambda: thud(45, 0.7), 0.7), 0.14, EV['land'], 0.0)
for i in range(4): P(click(0.05), 0.14, EV['aim'] - 0.06 + i * 0.035, [-0.6, 0.5, -0.4, 0.6][i])
P(take('radio_squelch', lambda: bp(nz(0.3), 1500, 4000), 0.4), 0.12, EV['aim'] + 0.12, 0.4)
# ---- small cuffs: one in close-up, then the other nineteen in a run, then the lot
P(take('cuff_click', lambda: ratchet(), 0.5), 0.5, EV['cuff1'] - 0.04, 0.0); P(ratchet(5, 0.16), 0.2, EV['cuff1'] - 0.16, 0.0)
for k in range(19): P(click(0.04), 0.16 if k % 3 else 0.24, EV['cuffRow'] + k * 0.028 + 0.05, -0.5 + k / 18)
P(take('cuffs', lambda: ratchet(), 0.8), 0.3, EV['cuffAll'] - 0.04, 0.0)
# ---- the press conference: cameras, the officer's finger on the blank card
P(take('camera_shutter', lambda: np.concatenate([click(0.05)] * 6), 0.7), 0.4, EV['flashA'] - 0.05, -0.3)
P(take('camera_shutter', lambda: np.concatenate([click(0.05)] * 6), 0.5), 0.3, EV['flashB'] - 0.04, 0.3)
P(whoosh(0.2, 500, 3500), 0.1, EV['order'] - 0.14, 0.2); P(take('domino_place', lambda: click(0.04), 0.25), 0.24, EV['order'], 0.2)
# ---- the re-enactment (the product's four steps; the guide voice names each, the foley shows it): pen, peel, paste, coin
P(edge(take('pen_writing', lambda: rub(1.0), 0.95), 0.02, 0.12), 0.3, T('write') + 0.1, 0.0)
P(take('peel', lambda: peel(0.6), 0.6), 0.34, EV['peel'] - 0.1, 0.1)
P(take('rubber_flap', lambda: flap(0.15), 0.3), 0.3, EV['paste'] - 0.02, 0.0); P(rub(0.3), 0.1, EV['paste'] + 0.08, 0.0)
sd = EV['reveal'] - 0.12 - (EV['coin'] - 0.05); v0 = LN['l008']['t0'] - (EV['coin'] - 0.05)   # he scratches from `coin` until the words are out
P(env(scratch(sd), [(0, 1), (v0 - 0.05, 1), (v0 + 0.2, 0.6), (sd - 0.15, 0.6), (sd, 0)]), 0.36, EV['coin'] - 0.05, 0.0)
# ---- the reveal: a small bell, the room gasps; the officer walks off to his day off
P(bell(1.0, 990), 0.2, EV['reveal'], 0.0); P(take('boom_hit', lambda: thud(45, 0.7), 0.7), 0.12, EV['reveal'], 0.0)
P(take('crowd_gasp', lambda: bp(nz(0.8), 300, 3000), 0.9), 0.22, EV['reveal'] + 0.25, 0.0)
P(take('steps_road', lambda: boots(0.8, 4), 0.8), 0.14, EV['leave'], 0.4)
# ---- the inspector scratches his own, reads it; the pantry: a month of dishes
P(scratch(EV['inspRead'] - EV['inspCoin'] - 0.05), 0.3, EV['inspCoin'], -0.2)
P(edge(take('trombone_down', lambda: trombone(1.0), 1.0), 0.004, 0.15), 0.14, EV['inspRead'] + 0.02, 0.0)
dw = T('rush') - T('dishes') - 0.06; P(edge(take('dish_wash', lambda: fizz(dw), dw, trim=False)[:int(dw * R)], 0.08, 0.1), 0.3, T('dishes') + 0.04, 0.0)
P(metal(2300, 0.2, 25), 0.12, EV['dish'], 0.2)
# ---- the whole station: running in, grabbing, three coins at once; then one card left, quiet
P(take('stampede', lambda: boots(1.4, 12), 1.5), 0.2, T('rush') + 0.04, 0.0); P(take('swat_run', lambda: boots(1.0, 10), 1.1), 0.13, EV['rush'], -0.3)
P(take('crowd_heave', lambda: bp(nz(0.8), 300, 3000), 0.9), 0.13, EV['rush'] + 0.25, 0.3)
gd = T('last') - EV['grab'] - 0.04
for i in range(3): P(scratch(gd - i * 0.08), 0.17 - 0.02 * i, EV['grab'] + i * 0.08, [-0.5, 0.5, 0.0][i])
for i in range(4): P(whoosh(0.18, 900, 5000), 0.1, EV['grab'] - 0.1 + i * 0.14, [-0.4, 0.4, -0.2, 0.2][i])
P(take('crowd_heave', lambda: bp(nz(0.6), 300, 3000), min(0.7, gd)), 0.11, EV['grab'], -0.2)
P(whoosh(0.5, 800, 3000), 0.05, T('last') + 0.02, 0.0)
P(whoosh(0.25, 500, 3500), 0.12, EV['lift'] - 0.05, 0.0)
P(whoosh(0.25, 500, 3500), 0.14, EV['flip'] - 0.14, 0.0); P(bell(1.5, 1320), 0.14, EV['flip'] + 0.04, 0.0)
P(edge(take('sleigh_bells', lambda: bell(1.2, 2640), 1.6, trim=False)[:int(1.6 * R)], 0.1, 0.6), 0.1, EV['flip'] + 0.2, 0.0)

OUT = pathlib.Path('public/absurd-cases/ep36/mix/ep36_mix.wav'); OUT.parent.mkdir(parents=True, exist_ok=True); RAW = OUT.with_name('raw.wav')
d = lp(np.convolve(M.vo_env, np.ones(int(0.25 * R)) / (0.25 * R), 'same'), 8, 2); M.beds *= (1 - 0.7 * np.clip(d, 0, 1))[:, None]
m = (VOX + M.mix * (1 - 0.3 * np.clip(d, 0, 1))[:, None] + M.beds)[:int(TOTAL * R)]   # spot FX also dip ~3 dB under the voice
on = M.vo_env[:len(m)] > 0.5; rest = m - VOX[:len(m)]
if VOICE.exists():
    print('voice over everything else while speaking: %.1f dB' % (db(VOX[:len(m)][on]) - db(rest[on])))
    for nm, a_, b_ in [('kitchen', 0, T('call')), ('call+raid', T('call'), T('press')), ('press', T('press'), T('write')), ('reveal+inspector', T('peek'), T('dishes')), ('pantry', T('dishes'), T('rush')), ('station+close', T('rush'), TOTAL)] + [('re-enactment guide', T('write'), T('peek'))] * GUIDE.exists():
        w = on & (np.arange(len(m)) >= a_ * R) & (np.arange(len(m)) < b_ * R); print('  %s: %.1f dB' % (nm, db(VOX[:len(m)][w]) - db(rest[w])))
m = m / max(np.max(np.abs(m)), 1e-9) * 0.7
w_ = wave.open(str(RAW), 'wb'); w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(R); w_.writeframes((np.clip(m, -1, 1) * 32767).astype(np.int16).tobytes()); w_.close()
COMP = 'acompressor=threshold=-24dB:ratio=3:attack=8:release=180'
if not VOICE.exists(): OUT = OUT.with_name('ep36_sfx_draft.wav')   # never let a voiceless draft pose as the mix
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(RAW), '-af', COMP + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); gain = (-15 if VOICE.exists() else -24) - I
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(RAW), '-af', f'{COMP},volume={gain:.2f}dB,alimiter=limit=0.7:level=disabled', '-ar', '48000', '-c:a', 'pcm_s16le', str(OUT)], check=True); RAW.unlink()
print('gain', round(gain, 2)); check(OUT)
print('library takes:', ' '.join(sorted(k for k, v in RES.items() if v))); print('SYNTH FALLBACK:', ' '.join(sorted(k for k, v in RES.items() if not v)) or 'none')
