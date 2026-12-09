"""Sound for «Apple Secrets», Vietnamese / English vocabulary cut: narration (Vietnamese, English key words) + pencil + score.
The timeline is voice/cues.json: voice clips, the map from the 44 s cut's times (tm), the review schedule.

- Foley is driven by the page (events.json: one event per mark, the canvas gestures, the star, the water plip, bubbles).
- Score on a 96 bpm grid (bar = 2.5 s), G major: nylon guitar, plucked upright bass, kalimba (physical models from
  core/audio/pluck.py), a soft synthesized shaker. One kalimba note on each new idea.
  Near-silence before the star (21.4-22.6 s): room and pencil only; the first sound after it is the star chord.
- Narration: voice/<id>.wav at voice/cues.json "start"; compressed, then set ~10 dB (RMS) above the music,
  which ducks and gives way in 300 Hz-4 kHz while the narrator speaks.
Run from the library root:  .venv/bin/python films/apple-sketch/mix.py
"""
import json, os, sys
from functools import lru_cache
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, LIB)
from core.audio import pluck as P
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, thump

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(D['dur']); EV = D['ev']; N = int(round(DUR * SR))
tt = np.arange(N) / SR
rng = np.random.default_rng(7)
VO = json.load(open(os.path.join(HERE, 'voice', 'cues.json')))
A = VO['tmap']
def tm(t):
    if t <= A[0][0]: return t
    for (a0, b0), (a1, b1) in zip(A, A[1:]):
        if t <= a1: return b0 + (t - a0) / (a1 - a0) * (b1 - b0)
    return t + A[-1][1] - A[-1][0]
REV = VO['review']; R0 = REV[0]['cam'] - 2.5; LAST = VO['clips'][-1]['t']


def pan_st(x, pan):
    th = (pan + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], 1)


# ---------------- pencil foley (driven by the page's marks) ----------------
def activity(kinds):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] not in kinds: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], 0.035)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(0.01 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    level = 1 - np.exp(-a * 1.1)
    k = int(0.015 * SR); ker = np.ones(k) / k
    return np.convolve(level, ker, 'same'), np.convolve(pan, ker, 'same')


def tooth_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed)
    x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * np.clip(g, 0, 2.5))


def hand(rate, seed, sharp=1.0):
    r = np.random.default_rng(seed)
    ph = np.cumsum(rate * (1 + 2.5 * lp(r.standard_normal(N), 3, 1)) / SR) * 2 * np.pi
    return (0.5 + 0.5 * np.abs(np.sin(ph))) ** sharp


fol = np.zeros((N, 2))
lv, pn = activity(['pencil']); fol += pan_st(tooth_noise(700, 4200, 380, 0.9, 1) * hand(5, 2) * lv, pn * 0.55) * 0.28
lv, pn = activity(['light']); fol += pan_st(tooth_noise(1400, 5200, 500, 0.9, 3) * hand(7, 4) * lv, pn * 0.55) * 0.11
lv, pn = activity(['write']); fol += pan_st(tooth_noise(900, 4800, 450, 0.92, 5) * hand(10, 6, 1.6) * lv, pn * 0.55) * 0.27
lv, pn = activity(['color']); fol += pan_st(tooth_noise(320, 2600, 220, 0.75, 7) * hand(13, 8, 2.0) * lv, pn * 0.55) * 0.23
for e in EV:
    t, d, p = e['t'], e['d'], e.get('pan', 0)
    if e['type'] == 'tap':
        add(fol, hp(click(pitch=0.7 + rng.random() * 0.25, v=1.0), 1800) * 0.035, t, 1.0, p * 0.5)
    elif e['type'] in ('gesture', 'punch'):
        n = int(d * SR); x = lp(hp(rng.standard_normal(n), 150), 1300, 2)
        u = np.linspace(0, 1, n); env = np.sin(np.pi * u) ** 1.5
        g = np.stack([x * env, np.roll(x, 211) * env], 1) * (0.05 if e['type'] == 'gesture' else 0.07)
        i0 = int(t * SR); i1 = min(N, i0 + n); fol[i0:i1] += g[:i1 - i0]
    elif e['type'] == 'plip':      # the apple bobbing in the water: a small drop, then a soft slosh
        n = int(0.09 * SR); u = np.arange(n) / SR
        drop = np.sin(2 * np.pi * np.cumsum(900 + 1400 * u / u[-1]) / SR) * np.exp(-u / 0.025)
        add(fol, drop * 0.08, t, 1.0, p)
        s = bp(rng.standard_normal(int(0.5 * SR)), 300, 2200, 2) * np.exp(-np.arange(int(0.5 * SR)) / (0.14 * SR))
        add(fol, s * 0.035, t + 0.04, 1.0, p)
    elif e['type'] == 'bubbles':   # tiny air pockets: a few high blips
        for k in range(6):
            n = int(0.04 * SR); u = np.arange(n) / SR; f0 = rng.uniform(1300, 2400)
            b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.8 * u / u[-1])) / SR) * np.exp(-u / 0.012)
            add(fol, b * 0.03, t + k * d / 6 + rng.uniform(0, 0.03), 1.0, p)
room = lp(rng.standard_normal(N), 420, 2) * 0.003
fol += np.stack([room, np.roll(room, 1013)], 1)

# ---------------- score ----------------
BEAT = 60 / 96; BAR = 4 * BEAT
CH = {'G': ([55, 59, 62, 67], 43, 50), 'C': ([55, 60, 64, 67], 48, 43), 'D': ([54, 57, 62, 66], 50, 45),
      'Em': ([55, 59, 64, 67], 52, 47), 'Am7': ([55, 60, 64, 69], 45, 52), 'Cmaj7': ([55, 59, 64, 67], 48, 43),
      'Gadd9': ([55, 59, 62, 69], 43, 50)}
CHART = (['G', 'C', 'G', 'D', 'Em', 'C', 'G', 'D', 'Am7', 'G', 'Em', 'C', 'G', 'D', 'C', 'D'] * 4)[:int(DUR / (60 / 96 * 4)) + 1]
QUIET = [(tm(21.35), tm(22.6))]
quiet = lambda t: any(a <= t < b for a, b in QUIET)
END = LAST + 0.1                 # the last chord, on «Giỏi lắm!»


@lru_cache(maxsize=None)
def note(inst, pitch, dur, vel):
    return P.pluck(inst, pitch, dur, vel)


mus = np.zeros((int((DUR + 3) * SR), 2))
def play(t, inst, pitch, dur, vel, pan, gain=1.0):
    x = note(inst, int(pitch), round(dur, 3), round(vel, 2)) * gain
    add(mus, x, t, 1.0, pan)


gpat = [[1, 3, 4, 6], [1, 3, 5, 6]]
for b, name in enumerate(CHART):
    t0 = b * BAR
    vo, root, fifth = CH[name]
    sparse = b in (0, 1)
    if not sparse:
        for beat, pch in ((0, root), (2, fifth)):
            t = t0 + beat * BEAT
            if quiet(t) or t >= END - 0.1: continue
            play(t, 'upright_bass_pizz', pch - 12 if pch > 47 else pch, BEAT * 1.6, 0.7, -0.05, 0.9)
    for k in gpat[b % 2]:
        t = t0 + k / 2 * BEAT
        if t < 0.6 or quiet(t) or t >= END - 0.1 or (sparse and k not in (1, 4)): continue
        for j, pch in enumerate(vo):
            play(t + j * 0.012, 'nylon_guitar', pch, 0.34, 0.42 + 0.06 * (k % 2), -0.2 + j * 0.07, 0.5)
# landings: the star (22.6, the first sound after the near-silence), the float, the whole page, the last chord
for T, chord in [(tm(22.6), 'G'), (tm(31.05), 'C'), (tm(39.3), 'Gadd9'), (END, 'Gadd9')]:
    vo, root, _ = CH[chord]
    for j, pch in enumerate([vo[0] - 12] + vo + [vo[1] + 12]):
        play(T + j * 0.03, 'nylon_guitar', pch, 2.0, 0.55, -0.25 + j * 0.08, 0.6)
    play(T, 'upright_bass_pizz', root - 12 if root > 47 else root, 1.8, 0.75, 0, 0.95)
# shaker: soft synthesized 8ths from bar 2
for i in range(int(DUR / (BEAT / 2))):
    t = i * BEAT / 2
    if t < 2 * BAR or quiet(t) or t > END or t > R0: continue      # no shaker in the review: calmer, words first
    n = int(0.07 * SR); u = np.arange(n) / SR
    s = hp(rng.standard_normal(n), 5000) * (u / 0.012).clip(0, 1) * np.exp(-u / 0.022)
    add(mus, s * (0.022 + 0.012 * (i % 2)), t, 1.0, 0.35)
# kalimba: one note on each new idea (the question, the apple, green, yellow, red, the cut, the star, the float, the seed, the title)
KAL = [(tm(t), p, v) for t, p, v in [(0.9, 74, 0.5), (1.5, 79, 0.45), (5.25, 71, 0.45), (11.84, 74, 0.45), (14.26, 76, 0.45), (15.22, 79, 0.5),
                  (19.0, 72, 0.4), (22.6, 83, 0.6), (22.62, 79, 0.45), (24.95, 74, 0.35), (25.23, 76, 0.35), (25.51, 78, 0.35),
                  (25.79, 79, 0.38), (26.07, 83, 0.42), (29.0, 76, 0.4), (31.05, 79, 0.5), (34.2, 74, 0.45), (35.25, 76, 0.42),
                  (36.62, 79, 0.45), (39.3, 83, 0.5), (39.32, 79, 0.42)]]
SCALE = [74, 76, 79, 81, 83, 81, 79, 76, 74]          # one note per review word, up and back down
KAL += [(r['cam'] + r['move'] * 0.5, SCALE[i], 0.42) for i, r in enumerate(REV)] + [(END, 86, 0.45), (END + 0.02, 83, 0.4)]
for t, pch, v in KAL:
    play(t, 'kalimba', pch, 1.6, v, 0.25, 0.8)
mus = mus[:N]
mus *= np.clip((DUR - tt) / 1.8, 0, 1)[:, None] ** 1.3      # the last chord rings, then lets go
music = mus

# ---------------- narration ----------------
voice = np.zeros((N, 2)); speak = np.zeros(N)
for c in VO['clips']:
    st = c['t']; x, sr = sf.read(os.path.join(HERE, 'voice', c['file']))
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr); x = hp(x, 80)
    x = compress(x / (np.abs(x).max() + 1e-9) * 0.6, thr=0.18, ratio=3.0)
    s = int(round(st * SR))
    if s >= N: continue
    a, b = max(0, s), min(N, s + len(x))
    voice[a:b] += np.stack([x[a - s:b - s]] * 2, 1)
    speak[max(0, s - int(0.15 * SR)):min(N, s + len(x) + int(0.25 * SR))] = 1
k = int(0.12 * SR); speak = np.convolve(speak, np.ones(k) / k, 'same')
mid = np.stack([bp(music[:, c], 300, 4000, 2) for c in (0, 1)], 1)
music = music - mid * (0.55 * speak)[:, None]
music *= (1 - 0.45 * speak)[:, None]
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12)
on = speak > 0.5
vg = 10 ** (10 / 20) * rms(music.mean(1), on) / rms(voice.mean(1), voice.mean(1) != 0)
voice *= vg
mix = voice + music + fol * (1 - 0.35 * speak)[:, None] * 0.9
mix = np.stack([compress(mix[:, 0], thr=0.35, ratio=2.2), compress(mix[:, 1], thr=0.35, ratio=2.2)], 1)
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('mix', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), '| voice vs music (speaking) dB', round(db(voice.mean(1)[on]) - db(music.mean(1)[on]), 1))
