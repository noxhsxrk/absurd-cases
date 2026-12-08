#!/usr/bin/env python3
"""absurd-affiliate EP3 premix (คดีหูฟังมีสาย). Foley from the shared store (tools/sfx_index.py pull) + two new cues (bush_rustle, newspaper_snap:
Stable Audio 3); synths for whooshes, the plate, the cable twang and everything electronic. The SA3 underscore is also the song in the earphones:
full when the lens is with the listener, thin when it is heard from outside, gone while the unit is silent.
Narration is the mix; ambience ≈ −40 dBFS under it. Synth recipes shared with EP6/EP15/EP16 (copied)."""
import json, sys, pathlib, subprocess, re, wave
import numpy as np
sys.path.insert(0, 'tools')
from mixlib import loop_to, read, rms_to, peak_to, lp, hp, bp, R, Mix, check, db, rms

TL = json.load(open('public/absurd-affiliate/ep3/ep3_timeline.json')); EV = TL['events']; TOTAL = TL['total'] / TL['fps']
LN = {l['key']: l for l in TL['lines']}; SH = {s['name']: s for s in TL['shots']}; T = lambda n: SH[n]['t0']
AI = pathlib.Path('public/absurd-affiliate/ep3/sfx_sao')     # Stable Audio Open takes, best CLAP rank = _r1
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
VOICE = pathlib.Path('public/absurd-affiliate/ep3/ep3_narration_tight.wav')
VOX = np.zeros_like(M.mix)
if VOICE.exists():
    vo = read(VOICE); sel = np.abs(vo) > 0.01; vo = vo * 10 ** ((-20.5 - db(vo[sel])) / 20); M.put(vo, 0, 0, 0.74, dst=VOX)
else: print('NO VOICE YET: SFX-only draft mix on the provisional timing')
for r in json.load(open('episodes/absurd-affiliate/ep3_line_timing.json')):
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
# ---- beds: the park, then the unit's room to the end; the room goes almost dead while the whole unit is silent
ROOM, HUSH, PHN, SINCE = T('board'), EV['hush'], EV['phones'], T('since')
for name, a, b, lvl, fb in [('village_amb', 0, ROOM, 1.0, lambda: traffic(10)), ('room_tone', ROOM, HUSH, 0.9, lambda: hum(6)), ('room_tone', HUSH, PHN, 0.45, lambda: hum(6)), ('room_tone', PHN, END, 0.9, lambda: hum(6))]:
    M.bed(to_st(rms_to(amb(name, 10, fb), BED * lvl)), a, b, width=1.0, xf=0.05, fade=0.6 if b == END else 0.03)
def steps(first, *marks):
    """level per mark, changing hard on it: a mark is a shot name or a film second"""
    o = [(0, first)]
    for n, lvl in marks: s = T(n) if isinstance(n, str) else n; o += [(s - 0.02, o[-1][1]), (s, lvl)]
    return o + [(END, o[-1][1])]
# ---- one tune, two places: the quiet underscore, and the song in the buds (same track, same bar, so they never clash).
# IN = the lens is with whoever wears them (full range); LEAK = heard from outside (thin, the way a bud sounds across a table)
BGM = pathlib.Path('public/absurd-affiliate/ep3/bgm/bgm.wav')
if BGM.exists():
    src = read(BGM, stereo=True)[:int(28 * R)]; mus = src if len(src) >= int(END * R) else loop_to(src, int(END * R), 0.3); mus = mus[:int(END * R)]; tm = np.arange(len(mus)) / R   # the take fades after 28 s
    def song(x, lvl, pts, dst, gain=1.0): M.put2(rms_to(x, lvl) * np.interp(tm, [q[0] for q in pts], [q[1] for q in pts])[:, None], 0, gain, dst)
    OFF = [(END - 0.8, 1), (END, 0)]; tail = np.interp(tm, [q[0] for q in OFF], [q[1] for q in OFF])[:, None]
    song(mus * tail, 0.018, steps(0.35, (EV['song'], 1.0), (HUSH, 0.0), ('since', 1.0)), M.beds)
    song((0.35 * hp(mus, 110) / rms(hp(mus, 110)) + bp(mus, 350, 9000) / rms(bp(mus, 350, 9000))) * tail, 0.043,   # the take is bass-heavy: mids up, or a phone speaker drops the song
          steps(0, (EV['song'], 1.5), ('first', 1.1), (EV['pull'] + 0.1, 0), (EV['ears'], 1.1), ('nod', 1.4), ('lean', 0), ('mine', 1.0)), M.mix, FX * 1.6)
    song(bp(mus, 900, 6500) * tail, 0.014, steps(0, (EV['pull'] + 0.1, 0.8), ('accuse', 1.0), ('call', 0.5), ('spies', 0), ('trail', 0.5), ('boss', 0.8), (EV['ears'], 0), ('since', 1.0), ('ring', 0.6), ('want', 0.8), ('tap', 0.3), ('mine', 0)), M.mix, FX * 1.3)
def boom(t, pk=0.14, pan=0.0): P(take('boom_hit', lambda: thud(45, 0.7), 0.7), pk, t, pan)
def swish(sec=0.3):
    t = tt(sec); return edge(bp(nz(sec), 1800, 8500) * np.sin(np.pi * np.minimum(1, t / sec)) ** 0.8 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)), 0.01, 0.05)
def twang(sec=0.8, f=165):
    """a thin cable pulled tight: a plucked string that starts sharp and settles"""
    t = tt(sec); ph = 2 * np.pi * np.cumsum(f * (1 + 0.35 * np.exp(-t * 30) + 0.012 * np.sin(2 * np.pi * 9.5 * t))) / R
    return edge(sum(np.sin(k * ph) * np.exp(-t * (5 + 2.2 * k)) / k ** 0.8 for k in range(1, 12)) + 0.8 * hp(nz(sec), 2500) * np.exp(-t * 130), 0.0005, 0.1)
def bud_in(t, pan=0.0, pk=0.2): P(lp(pat(0.09), 1400), pk, t, pan); P(pop_bubble(380, 0.08), pk * 0.5, t + 0.01, pan)
# ---- the bench: the second bud, the plug, the song; it runs up the wire and the bud has it first
P(swish(0.35), 0.1, EV['bud'] - 0.45, -0.2); bud_in(EV['bud'] - 0.06, -0.2, 0.24)
P(swish(0.2), 0.08, EV['plug'] - 0.34, 0.0); P(take('usb_plug', lambda: click(0.05), 0.3), 0.42, EV['plug'] - 0.02, 0.0); P(clunk(420, 0.08, 0.6), 0.16, EV['plug'], 0.0)
P(np.concatenate([beep(1175, 0.06), beep(1568, 0.1)]), 0.07, EV['plug'] + 0.06, 0.0)
for k in range(5): P(blub(0.09, 420 + 110 * k, 640 + 150 * k), 0.07 + 0.012 * k, EV['pulse'] + 0.12 * k, 0.3 - 0.14 * k)
P(pop_bubble(900, 0.12), 0.16, EV['notice'] - 0.02, -0.3); P(take('breath_in', lambda: whoosh(0.4, 800, 3000), 0.45), 0.14, EV['notice'] + 0.06, 0.0)
# ---- he pulls it out and accuses it; the plate
P(pop_bubble(620, 0.14), 0.26, EV['pull'] + 0.05, -0.2); P(whoosh(0.28, 500, 3800), 0.18, EV['pull'] + 0.03, -0.1)
P(whoosh(0.3, 400, 3000), 0.2, EV['plate'] - 0.2); P(tung(), 0.38, EV['plate']); P(thud(40, 0.9), 0.2, EV['plate'] + 0.05)
# ---- the call
P(whoosh(0.25, 600, 4000), 0.16, EV['phoneUp'] - 0.08, 0.2); P(take('phone_taps', lambda: click(0.04), 0.4), 0.18, EV['phoneUp'] + 0.15, 0.2)
P(take('dial_beeps', lambda: np.concatenate([beep(1300, 0.07), np.zeros(int(0.06 * R))] * 3), 0.5), 0.12, EV['phoneUp'] + 0.45, 0.2)
# ---- the whole park is agents: papers down, the bin lid, the bushes, the rookie's branches last (delays as in the picture)
for d, pan, pk in [(0.0, -0.6, 0.36), (0.04, 0.6, 0.3)]: P(take('newspaper_snap', lambda: swish(0.3), 0.7), pk, EV['spies'] + d - 0.04, pan)
for d, pan, pk in [(0.05, -0.5, 0.34), (0.09, 0.5, 0.28), (0.15, -0.25, 0.22)]: P(take('bush_rustle', lambda: swish(0.5), 0.8), pk, EV['spies'] + d, pan)
P(metal(430, 0.5, 9), 0.2, EV['spies'] + 0.04, 0.3); boom(EV['spies'], 0.2)
P(take('radio_squelch', lambda: click(0.1), 0.3), 0.1, EV['spies'] + 0.36, -0.3)
# ---- the board: the last photo is slapped on; the cable snaps tight, everyone jumps
P(swish(0.2), 0.12, EV['slap'] - 0.2, 0.2); P(hp(take('table_slam', lambda: thud(90, 0.3), 0.6), 60), 0.36, EV['slap'] - 0.03, 0.1); P(flap(0.12), 0.36, EV['slap'], 0.1); P(thud(85, 0.35), 0.32, EV['slap'], 0.1); boom(EV['slap'], 0.14)
P(whoosh(0.22, 500, 4000), 0.18, EV['wire'] - 0.2, 0.0); P(twang(), 0.34, EV['wire'] - 0.02, 0.0); P(take('cable_cinch', lambda: click(0.05), 0.3), 0.2, EV['wire'] - 0.02, 0.0); boom(EV['wire'], 0.17)
P(edge(take('crowd_gasp', lambda: whoosh(0.5, 700, 3000), 0.65), 0.01, 0.2), 0.2, EV['wire'] + 0.06, 0.0)
# ---- along the wire under the glass, to the mastermind: boots, three torches, the cuffs
SL = 0.85; P(edge(bp(nz(SL), 1200, 5200) * np.sin(np.pi * tt(SL) / SL) ** 0.7 * (0.65 + 0.35 * np.sin(2 * np.pi * 17 * tt(SL))), 0.05, 0.15), 0.07, EV['trail'] - 0.12, 0.0)
P(clunk(260, 0.1, 0.5), 0.14, EV['trail'] + 0.72, 0.2)
P(hp(take('swat_indoor', lambda: boots(0.5, 12), 0.5), 50), 0.26, T('boss') - 0.02, 0.0)
for d, pan in [(0.0, -0.5), (0.035, 0.1), (0.08, 0.5)]: P(take('lamp_click', lambda: click(0.04), 0.25), 0.28, EV['boss'] + d - 0.01, pan)
boom(EV['boss'], 0.18); P(take('cuffs', lambda: ratchet(5, 0.16), 0.5), 0.38, EV['cuff'] - 0.04, 0.1)
# ---- the use beat: one bud each, then it is only the song
P(swish(0.25), 0.1, EV['ears'] - 0.2, 0.0); bud_in(EV['ears'] + 0.02, -0.4); bud_in(EV['ears'] + 0.05, 0.4)
# ---- the questioning: both palms on the table, a low drone; the finger knocks on the empty fee line every time it lands (|sin 7t|)
P(pat(0.12), 0.2, EV['lean'] - 0.05, -0.2); P(clunk(90, 0.25, 0.4), 0.2, EV['lean'] - 0.04, 0.1)
DR = T('stamp') - T('lean'); P(edge(np.sin(2 * np.pi * 55 * tt(DR)) + 0.5 * np.sin(2 * np.pi * 82.5 * tt(DR)) + 0.25 * np.sin(2 * np.pi * 110.6 * tt(DR)), 0.3, 0.1), 0.1, T('lean'), 0.0)
P(take('paper_unroll', lambda: swish(0.3), 0.3), 0.1, T('form') - 0.02, 0.0)
for k in range(1, 12):
    s = EV['form'] + k * np.pi / 7
    if s < T('stamp'): P(clunk(310, 0.09, 0.8), 0.22, s - 0.01, 0.2)
# ---- very cheap: the stamp, then nothing at all, then every hand goes to a phone
P(whoosh(0.16, 500, 3500), 0.14, EV['stamp'] - 0.15, 0.1); P(take('stamp', lambda: thud(80, 0.2), 0.4), 0.46, EV['stamp'] - 0.01, 0.1); P(thud(70, 0.3), 0.26, EV['stamp'], 0.1)
P(swish(0.3), 0.2, PHN - 0.02, -0.2); P(pat(0.1), 0.14, PHN + 0.05, 0.3); tp = np.random.default_rng(8)
for i in range(9):   # nine phones, each tapping on its own sin(18 t + i)
    for k in range(int((PHN * 18 + i) / np.pi), int((SINCE * 18 + i) / np.pi) + 1):
        s = (k * np.pi - i) / 18
        if PHN + 0.14 <= s < SINCE: P(click(0.03), tp.uniform(0.08, 0.16), s, tp.uniform(-0.7, 0.7))
# ---- since then: 191 rings (0.5 s on, 0.25 s off, as in the picture) and nobody hears it; it is still going behind the rookie
bl = take('alarm_bell', lambda: metal(900, 3, 0.5)); bl = bl[int(0.8 * R):int(1.45 * R)]; bl = env(bl, [(0, 0), (0.008, 1), (0.48, 1), (0.64, 0)]); k = 0
while EV['ring'] + k * 0.75 < EV['tap'] - 0.6:
    s = EV['ring'] + k * 0.75; k += 1; near_ = s < T('want') - 0.1; P(bl if near_ else lp(bl, 7000), 0.34 if near_ else 0.12, s, 0.0 if near_ else 0.4)
# ---- the rookie: the basket, his own pair, one bud held to the lens
P(click(0.04), 0.26, EV['tap'], 0.0); P(np.concatenate([beep(988, 0.08), beep(1319, 0.16)]), 0.16, EV['tap'] + 0.06, 0.0)
P(pop_bubble(620, 0.14), 0.18, EV['mine'] + 0.32, -0.2); P(whoosh(0.28, 400, 3500), 0.16, EV['mine'] + 0.32, 0.0); P(bell(1.0, 1320), 0.1, EV['mine'] + 0.6, 0.0)
OUT = pathlib.Path('public/absurd-affiliate/ep3/mix/ep3_mix.wav'); OUT.parent.mkdir(parents=True, exist_ok=True); RAW = OUT.with_name('raw.wav')
d = lp(np.convolve(M.vo_env, np.ones(int(0.25 * R)) / (0.25 * R), 'same'), 8, 2); M.beds *= (1 - 0.7 * np.clip(d, 0, 1))[:, None]
m = (VOX + M.mix * (1 - 0.3 * np.clip(d, 0, 1))[:, None] + M.beds)[:int(TOTAL * R)]   # spot FX also dip ~3 dB under the voice
on = M.vo_env[:len(m)] > 0.5; rest = m - VOX[:len(m)]
REF = VOX[:len(m)]
if not VOICE.exists():   # no voice yet: steady noise at the voice's level, for this report only (never in the mix)
    z = np.zeros_like(M.mix); M.put(rms_to(nz(TOTAL), 10 ** (-20.5 / 20)), 0, 0, 0.74, dst=z); REF = z[:len(m)]; print('ESTIMATE against a stand-in at the voice level:')
print('voice over everything else while speaking: %.1f dB' % (db(REF[on]) - db(rest[on])))
for nm, a_, b_ in [('bench', 0, T('call')), ('call+spies', T('call'), ROOM), ('board+wire', ROOM, T('trail')), ('trail+boss', T('trail'), T('ears')), ('use beat', T('ears'), T('lean')), ('questioning', T('lean'), T('hush')), ('191', T('hush'), T('want')), ('close', T('want'), TOTAL)]:
    w = on & (np.arange(len(m)) >= a_ * R) & (np.arange(len(m)) < b_ * R); print('  %s: %.1f dB' % (nm, db(REF[w]) - db(rest[w])))
m = m / max(np.max(np.abs(m)), 1e-9) * 0.7
w_ = wave.open(str(RAW), 'wb'); w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(R); w_.writeframes((np.clip(m, -1, 1) * 32767).astype(np.int16).tobytes()); w_.close()
COMP = 'acompressor=threshold=-24dB:ratio=3:attack=8:release=180'
if not VOICE.exists(): OUT = OUT.with_name('ep3_sfx_draft.wav')   # never let a voiceless draft pose as the mix
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(RAW), '-af', COMP + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); gain = (-15 if VOICE.exists() else -24) - I
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(RAW), '-af', f'{COMP},volume={gain:.2f}dB,alimiter=limit=0.62:level=disabled', '-ar', '48000', '-c:a', 'pcm_s16le', str(OUT)], check=True); RAW.unlink()
print('gain', round(gain, 2)); check(OUT)
print('library takes:', ' '.join(sorted(k for k, v in RES.items() if v))); print('SYNTH FALLBACK:', ' '.join(sorted(k for k, v in RES.items() if not v)) or 'none')
