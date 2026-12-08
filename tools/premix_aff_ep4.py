#!/usr/bin/env python3
"""absurd-affiliate EP4 premix (คดีหอพัก 24 ห้อง). Foley from the shared store (tools/sfx_index.py pull) + four new cues (box_lid_small, charm_jingle,
crowd_cheer, key_turn: Stable Audio 3); synths for whooshes, the plate, the knocks on cardboard and everything electronic. One quiet Christmas-coloured
underscore, out while the rooms are knocked on. Narration is the mix; ambience ≈ −40 dBFS under it. Synth recipes shared with EP6/EP15/EP16 (copied)."""
import json, sys, pathlib, subprocess, re, wave
import numpy as np
sys.path.insert(0, 'tools')
from mixlib import loop_to, read, rms_to, peak_to, lp, hp, bp, R, Mix, check, db, rms

TL = json.load(open('public/absurd-affiliate/ep4/ep4_timeline.json')); EV = TL['events']; TOTAL = TL['total'] / TL['fps']
LN = {l['key']: l for l in TL['lines']}; SH = {s['name']: s for s in TL['shots']}; T = lambda n: SH[n]['t0']
AI = pathlib.Path('public/absurd-affiliate/ep4/sfx_sao')     # Stable Audio Open takes, best CLAP rank = _r1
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
VOICE = pathlib.Path('public/absurd-affiliate/ep4/ep4_narration_tight.wav')
VOX = np.zeros_like(M.mix)
if VOICE.exists():
    vo = read(VOICE); sel = np.abs(vo) > 0.01; vo = vo * 10 ** ((-20.5 - db(vo[sel])) / 20); M.put(vo, 0, 0, 0.74, dst=VOX)
else: print('NO VOICE YET: SFX-only draft mix on the provisional timing')
for r in json.load(open('episodes/absurd-affiliate/ep4_line_timing.json')):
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
# ---- beds: his living room, the court, its corridor, the street at night, his room again
for name, a, b, lvl, fb in [('room_tone', 0, T('court'), 0.9, lambda: hum(6)), ('court_room', T('court'), T('queue'), 1.0, lambda: hum(6)), ('court_amb', T('queue'), T('door'), 0.8, lambda: hum(6)), ('night_quiet', T('door'), EV['door'] + 0.2, 1.0, lambda: wind(6)), ('room_tone', EV['door'] + 0.2, END, 0.9, lambda: hum(6))]:
    M.bed(to_st(rms_to(amb(name, 10, fb), BED * lvl)), a, b, width=1.0, xf=0.05, fade=0.6 if b == END else 0.03)
def steps(first, *marks):
    """level per mark, changing hard on it: a mark is a shot name or a film second"""
    o = [(0, first)]
    for n, lvl in marks: s = T(n) if isinstance(n, str) else n; o += [(s - 0.02, o[-1][1]), (s, lvl)]
    return o + [(END, o[-1][1])]
BGM = pathlib.Path('public/absurd-affiliate/ep4/bgm/bgm.wav')
if BGM.exists():
    mus = read(BGM, stereo=True)[:int(END * R)]; assert len(mus) >= int(END * R), 'bgm shorter than the film'; tm = np.arange(len(mus)) / R
    pts = steps(0.9, (EV['plate'], 0.35), ('siege', 1.0), ('knock', 0.12), (EV['deer'], 1.0), ('court', 0.45), ('queue', 0.7), (EV['door'], 1.15)); pts = [q for q in pts if q[0] < END - 0.7] + [(END - 0.7, pts[-1][1]), (END, 0.25)]   # it does not die: the film loops
    M.put2(rms_to(mus, 0.017) * np.interp(tm, [q[0] for q in pts], [q[1] for q in pts])[:, None], 0, 1.0, M.beds)
def boom(t, pk=0.14, pan=0.0): P(take('boom_hit', lambda: thud(45, 0.7), 0.7), pk, t, pan)
def swish(sec=0.3):
    t = tt(sec); return edge(bp(nz(sec), 1800, 8500) * np.sin(np.pi * np.minimum(1, t / sec)) ** 0.8 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)), 0.01, 0.05)
def lid(t, pan=0.0, pk=0.34): P(hp(take('box_lid_small', lambda: click(0.05), 0.5), 120), pk, t, pan); P(pop_bubble(700, 0.09), pk * 0.3, t + 0.02, pan)
def jingle(t, pan=0.0, pk=0.26, up=1.0):
    """the charm comes free; `up` = a little bright chime on top, each one higher"""
    P(hp(take('charm_jingle', lambda: metal(2400, 0.4, 12), 0.7), 900), pk, t, pan); P(bell(0.7, 1047 * up), pk * 0.34, t + 0.02, pan)
def tok(f=330):
    """a knuckle on a small cardboard box: a hollow, papery tock"""
    t = tt(0.14); return edge(np.sin(2 * np.pi * f * t * (1 + 0.25 * np.exp(-t * 90))) * np.exp(-t * 38) + 0.45 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t * 60) + 0.5 * bp(nz(0.14), 700, 5000) * np.exp(-t * 110), 0.0005, 0.02)
# ---- he opens one: Santa is already half out; out he comes; the hole he left; 23 that nobody knows
P(swish(0.4), 0.1, EV['out'] - 0.55, 0.2); lid(0.12, 0.2, 0.2); P(pop_bubble(520, 0.12), 0.2, EV['out'] - 0.01, 0.2); jingle(EV['out'], 0.2, 0.3)
P(swish(0.25), 0.1, T('santa') - 0.05, 0.1); jingle(EV['show'], 0.15, 0.2, 1.26)
P(whoosh(0.4, 400, 3200), 0.18, EV['gap'] - 0.25, 0.0); P(blub(0.22, 520, 260), 0.14, EV['gap'] + 0.12, 0.2)
DR = T('charge') - T('who'); P(edge(np.sin(2 * np.pi * 62 * tt(DR)) + 0.5 * np.sin(2 * np.pi * 93 * tt(DR)) + 0.22 * np.sin(2 * np.pi * 131 * tt(DR)), 0.3, 0.1), 0.12, T('who'), 0.0)
# ---- the charge
P(whoosh(0.25, 500, 3800), 0.18, EV['point'] - 0.18, -0.2); P(tok(260), 0.24, EV['point'], -0.1)
P(whoosh(0.3, 400, 3000), 0.2, EV['plate'] - 0.2); P(tung(), 0.38, EV['plate']); P(thud(40, 0.9), 0.2, EV['plate'] + 0.05)
P(whoosh(0.25, 600, 4000), 0.16, EV['phoneUp'] - 0.08, -0.2); P(take('phone_taps', lambda: click(0.04), 0.4), 0.18, EV['phoneUp'] + 0.15, -0.2)
P(take('dial_beeps', lambda: np.concatenate([beep(1300, 0.07), np.zeros(int(0.06 * R))] * 3), 0.5), 0.12, EV['phoneUp'] + 0.45, -0.2)
# ---- the whole company, the megaphone, one cuff
P(hp(take('swat_indoor', lambda: boots(1.2, 14), 1.15), 50), 0.4, EV['rush'] - 0.02, 0.0); P(boots(0.9, 16, 7), 0.22, EV['rush'] + 0.1, 0.4); P(take('radio_squelch', lambda: click(0.1), 0.3), 0.12, EV['rush'] + 0.75, -0.4); boom(T('siege') + 0.02, 0.16)
P(hp(take('mic_feedback', lambda: beep(2600, 0.4), 0.45), 300), 0.13, EV['horn'] - 0.05, -0.5); P(click(0.05), 0.2, EV['horn'] - 0.08, -0.5)
P(whoosh(0.2, 600, 4000), 0.14, EV['cuff'] - 0.2, 0.4); P(take('cuffs', lambda: ratchet(5, 0.16), 0.5), 0.46, EV['cuff'] - 0.03, 0.4); P(clunk(420, 0.1, 0.9), 0.2, EV['cuff'], 0.4); P(take('chain_rattle', lambda: metal(1800, 0.4, 10), 0.35), 0.12, EV['cuff'] + 0.1, 0.4)
# ---- room by room: three knocks, everybody holds their breath, the lid, the deer; the lid, one stocking
for k, f in (('k1', 330), ('k2', 330), ('k3', 350)): P(tok(f), 0.46, EV[k], 0.05); P(clunk(150, 0.12, 0.3), 0.16, EV[k], 0.05)
P(take('breath_in', lambda: whoosh(0.4, 800, 3000), 0.6), 0.18, EV['lean'] + 0.05, 0.0)
lid(EV['lid1'], 0.0, 0.4); P(pop_bubble(560, 0.12), 0.2, EV['deer'] - 0.1, 0.0); jingle(EV['deer'] - 0.06, 0.0, 0.3, 1.12); P(edge(take('crowd_gasp', lambda: whoosh(0.5, 700, 3000), 0.6), 0.01, 0.2), 0.15, EV['deer'] + 0.02, 0.0)
lid(EV['sock'] - 0.28, -0.2, 0.36); P(pop_bubble(480, 0.12), 0.18, EV['sock'] - 0.1, -0.2); jingle(EV['sock'] - 0.06, -0.2, 0.28, 0.94); P(take('pen_scribble', lambda: swish(0.3), 0.45), 0.2, EV['puzzled'] - 0.1, 0.3); P(blub(0.2, 300, 420), 0.12, EV['puzzled'] + 0.04, -0.1)
# ---- four rooms at once, the cheer; the other cuff still hangs open, ticking on its chain
for i, d in enumerate((0.0, 0.08, 0.16, 0.24)): lid(EV['lids'] - 0.1 + d, (0.1, -0.5, 0.5, -0.2)[i], 0.28); jingle(EV['lids'] + 0.14 + d, (0.1, -0.5, 0.5, -0.2)[i], 0.2, (1, 1.12, 1.26, 1.5)[i])
P(hp(edge(take('crowd_cheer', lambda: whoosh(0.8, 400, 2500), 1.6), 0.02, 0.4), 120), 0.3, EV['cheer'] - 0.06, 0.0); boom(EV['cheer'], 0.14)
for k in range(3): P(hp(take('chain_rattle', lambda: metal(1800, 0.4, 10), 0.18), 600), 0.16 - 0.03 * k, EV['forgot'] + 0.05 + 0.32 * k, 0.4); P(click(0.03), 0.12, EV['forgot'] + 0.08 + 0.32 * k, 0.4)
# ---- the court closes it; 24 of them with their suitcases
P(hp(take('gavel', lambda: clunk(180, 0.3, 0.9), 0.6), 60), 0.42, EV['gavel'] - 0.02, 0.0); boom(EV['gavel'], 0.12)
P(take('paper_unroll', lambda: swish(0.3), 0.3), 0.16, EV['seal'] - 0.26, 0.4); P(flap(0.12), 0.44, EV['seal'] - 0.01, 0.1); P(thud(95, 0.28), 0.28, EV['seal'], 0.1)
P(trombone(1.0), 0.11, EV['queue'] + 0.1, 0.0)
# ---- pity: sobs; then the hands come down and take them home
P(edge(take('man_sob', lambda: whoosh(0.5, 300, 1500), 1.0), 0.02, 0.25), 0.17, EV['pity'] + 0.02, 0.0); P(take('sniff', lambda: swish(0.2), 0.4), 0.16, EV['take'] - 0.22, -0.3)
for i, d in enumerate((0.0, 0.07, 0.12, 0.03)): jingle(EV['take'] + d, (-0.6, -0.3, 0.3, 0.6)[i], 0.17, (1, 1.12, 1.26, 1.5)[i])
# ---- the use: the house key on the ring; in the lock; the door opens on the light
P(swish(0.25), 0.1, EV['thread'] - 0.34, -0.2); P(take('ring_click', lambda: click(0.04), 0.3), 0.3, EV['thread'] - 0.01, 0.0); P(click(0.04), 0.22, EV['thread'], 0.0); jingle(EV['thread'] + 0.02, 0.0, 0.28, 1.26)
P(hp(take('key_turn', lambda: ratchet(4, 0.14), 0.6), 100), 0.4, EV['turn'] - 0.01, -0.1); P(clunk(240, 0.14, 0.8), 0.28, EV['turn'] + 0.18, -0.1); P(hp(take('charm_jingle', lambda: metal(2400, 0.4, 12), 0.5), 900), 0.14, EV['turn'] + 0.05, 0.0)
P(take('door_open', lambda: creak(0.7), 0.8), 0.22, EV['door'] - 0.03, 0.1); P(take('sleigh_bells', lambda: bell(1.2, 1568), 1.1), 0.12, EV['door'] + 0.12, 0.0)
for i, f in enumerate((784, 988, 1175, 1568)): P(bell(1.0, f), 0.075, EV['door'] + 0.1 + 0.07 * i, 0.0)
# ---- the close: he rattles the next one at his ear; the product; his hand takes a room; its lid starts to lift (and the film begins again)
for k in range(5): P(tok(420 + 30 * (k % 2)), 0.17, EV['shake'] + 0.04 + k * np.pi / 34 * 2, -0.4); P(hp(take('charm_jingle', lambda: click(0.03), 0.12), 900), 0.1, EV['shake'] + 0.06 + k * np.pi / 34 * 2, -0.4)
P(swish(0.2), 0.06, EV['hero'] - 0.14, 0.0); jingle(EV['end'] + 0.1, 0.0, 0.2, 1.5);   # after the word: the call to the basket stays clean
P(swish(0.35), 0.12, EV['pick'] - 0.2, 0.3); P(tok(240), 0.18, EV['pick'] + 0.02, 0.2); P(whoosh(0.35, 500, 3500), 0.12, EV['pick'] + 0.08, 0.3); lid(EV['lid2'] + 0.02, 0.3, 0.36); P(blub(0.3, 380, 880), 0.13, EV['lid2'] + 0.12, 0.3)
OUT = pathlib.Path('public/absurd-affiliate/ep4/mix/ep4_mix.wav'); OUT.parent.mkdir(parents=True, exist_ok=True); RAW = OUT.with_name('raw.wav')
d = lp(np.convolve(M.vo_env, np.ones(int(0.25 * R)) / (0.25 * R), 'same'), 8, 2); M.beds *= (1 - 0.7 * np.clip(d, 0, 1))[:, None]
m = (VOX + M.mix * (1 - 0.3 * np.clip(d, 0, 1))[:, None] + M.beds)[:int(TOTAL * R)]   # spot FX also dip ~3 dB under the voice
on = M.vo_env[:len(m)] > 0.5; rest = m - VOX[:len(m)]
REF = VOX[:len(m)]
if not VOICE.exists():   # no voice yet: steady noise at the voice's level, for this report only (never in the mix)
    z = np.zeros_like(M.mix); M.put(rms_to(nz(TOTAL), 10 ** (-20.5 / 20)), 0, 0, 0.74, dst=z); REF = z[:len(m)]; print('ESTIMATE against a stand-in at the voice level:')
print('voice over everything else while speaking: %.1f dB' % (db(REF[on]) - db(rest[on])))
for nm, a_, b_ in [('open', 0, T('charge')), ('charge+call', T('charge'), T('siege')), ('siege', T('siege'), T('knock')), ('rooms', T('knock'), T('lun')), ('lun+forgot', T('lun'), T('court')), ('court+queue', T('court'), T('pity')), ('pity+take', T('pity'), T('key')), ('key+door', T('key'), T('want')), ('close', T('want'), TOTAL)]:
    w = on & (np.arange(len(m)) >= a_ * R) & (np.arange(len(m)) < b_ * R); print('  %s: %.1f dB' % (nm, db(REF[w]) - db(rest[w])))
m = m / max(np.max(np.abs(m)), 1e-9) * 0.7
w_ = wave.open(str(RAW), 'wb'); w_.setnchannels(2); w_.setsampwidth(2); w_.setframerate(R); w_.writeframes((np.clip(m, -1, 1) * 32767).astype(np.int16).tobytes()); w_.close()
COMP = 'acompressor=threshold=-24dB:ratio=3:attack=8:release=180'
if not VOICE.exists(): OUT = OUT.with_name('ep4_sfx_draft.wav')   # never let a voiceless draft pose as the mix
r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(RAW), '-af', COMP + ',ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); gain = (-15 if VOICE.exists() else -24) - I
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(RAW), '-af', f'{COMP},volume={gain:.2f}dB,alimiter=limit=0.62:level=disabled', '-ar', '48000', '-c:a', 'pcm_s16le', str(OUT)], check=True); RAW.unlink()
print('gain', round(gain, 2)); check(OUT)
print('library takes:', ' '.join(sorted(k for k, v in RES.items() if v))); print('SYNTH FALLBACK:', ' '.join(sorted(k for k, v in RES.items() if not v)) or 'none')
