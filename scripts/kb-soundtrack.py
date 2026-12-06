#!/usr/bin/env python3
"""
KeyBeacon film — soundtrack + sound design, synthesized from scratch.

Reads out/kb-cues.json (exported by scripts/export-kb-cues.ts) and writes
public/audio/kb-soundtrack.wav (48 kHz stereo).

Style: precise and minimal — a small instrument waking up. Sub drone, felt
plucks, glass FM bells, and one signature beacon ping. 120 BPM, C major.
Everything is deterministic (seeded).
"""
import json, os, math
import numpy as np
from scipy import signal

SR   = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C    = json.load(open(os.path.join(ROOT, 'out', 'kb-cues.json')))
FPS  = C['fps']
BPM  = C['bpm']
BEAT = 60.0 / BPM
BAR  = BEAT * 4
TOTAL_SEC = C['total'] / FPS + 0.8
N    = int(TOTAL_SEC * SR)
rng  = np.random.default_rng(7)

T = C['t']
S = C['sfx']
P = C['peaks']

def fr(frame): return frame / FPS
def buf(): return np.zeros((N, 2), dtype=np.float64)

def place(dst, x, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N: return
    if x.ndim == 1:
        a = (pan + 1) * np.pi / 4
        x = np.stack([x * np.cos(a), x * np.sin(a)], axis=1)
    x = x.copy()
    tail = min(len(x), int(0.005 * SR))
    fade = np.linspace(1, 0, tail)
    x[-tail:] *= fade[:, None] if x.ndim == 2 else fade
    if i < 0:
        x = x[-i:]; i = 0
    n = min(len(x), N - i)
    dst[i:i+n] += x[:n] * gain

def tt(d): return np.arange(int(d * SR)) / SR

# ── DSP helpers ──────────────────────────────────────────────────────────────
def sos_lp(f, order=2):
    return signal.butter(order, min(f, SR*0.45), 'low', fs=SR, output='sos')
def sos_hp(f, order=2):
    return signal.butter(order, max(f, 10), 'high', fs=SR, output='sos')
def sos_bp(lo, hi, order=2):
    return signal.butter(order, [max(lo,10), min(hi,SR*0.45)], 'band', fs=SR, output='sos')
def filt(x, sos): return signal.sosfilt(sos, x, axis=0)
def noise(d): return rng.standard_normal(int(d * SR))
def mtof(m): return 440.0 * 2**((m-69)/12)

def sine(freq, d):
    n = int(d * SR)
    f = np.full(n, freq) if np.isscalar(freq) else freq[:n]
    return np.sin(2*np.pi * np.cumsum(f)/SR)

def saw_blep(freq, d, phase=0.0):
    n = int(d * SR)
    f = np.full(n, freq)
    dt = f / SR
    ph = (np.cumsum(dt) + phase) % 1.0
    y = 2*ph - 1
    m1 = ph < dt;  t1 = ph[m1]/dt[m1]; y[m1] -= t1+t1 - t1*t1 - 1
    m2 = ph > 1-dt; t2 = (ph[m2]-1)/dt[m2]; y[m2] -= t2*t2 + t2+t2 + 1
    return y

def adsr(d, a=0.005, dc=0.1, s=0.7, r=0.2):
    n = int(d*SR)
    env = np.ones(n)*s
    na,nd,nr = max(1,int(a*SR)), int(dc*SR), int(r*SR)
    na = min(na,n); env[:na] = np.linspace(0,1,na)
    if na+nd < n: env[na:na+nd] = np.linspace(1,s,nd)
    if 0 < nr < n: env[-nr:] *= np.linspace(1,0,nr)**1.5
    return env

def sat(x, drive=1.4): return np.tanh(x*drive)/np.tanh(drive)

def make_ir(rt60=0.9, lp=8000, seed=11):
    r2 = np.random.default_rng(seed)
    n = int(rt60*1.2*SR)
    t = np.arange(n)/SR
    env = np.exp(-6.9*t/rt60)
    ir = np.stack([r2.standard_normal(n), r2.standard_normal(n)], axis=1)*env[:,None]
    ir = filt(ir, sos_lp(lp,1))
    return ir / (np.sqrt(np.sum(ir**2)) + 1e-9)

IR = make_ir(0.9, 8000, 11)

def reverb(x, ir=IR):
    if x.ndim == 1: x = np.stack([x,x], axis=1)
    return np.stack([
        signal.fftconvolve(x[:,0], ir[:,0])[:len(x)],
        signal.fftconvolve(x[:,1], ir[:,1])[:len(x)],
    ], axis=1)

# ── Instruments ───────────────────────────────────────────────────────────────
def felt(midi, d=0.9):
    """Soft plucked tone: sine body with a quick 2nd/3rd partial, felt decay."""
    t = tt(d)
    f = mtof(midi)
    x = np.sin(2*np.pi*f*t)
    x += 0.35*np.sin(2*np.pi*2*f*t)*np.exp(-t/0.07)
    x += 0.14*np.sin(2*np.pi*3*f*t)*np.exp(-t/0.04)
    env = adsr(d, 0.002, 0.06, 0.22, d*0.8)
    return filt(x*env, sos_lp(4800))

def glass(midi, d=1.6, idx=2.2, ratio=2.01, tau=0.5):
    """Bright FM bell for interface events."""
    t = tt(d)
    fc = mtof(midi)
    mod = np.sin(2*np.pi*fc*ratio*t)*idx*np.exp(-t/0.22)
    x = np.sin(2*np.pi*fc*t + mod)*np.exp(-t/tau)
    return x * np.minimum(1, t/0.0015)

def beacon_ping(f0=1568.0, d=2.2):
    """The signature: one clean ping with an octave sparkle and a fifth below."""
    t = tt(d)
    x = np.sin(2*np.pi*f0*t) * np.exp(-t/0.55)
    x += 0.22*np.sin(2*np.pi*f0*2*t) * np.exp(-t/0.16)
    x += 0.45*np.sin(2*np.pi*f0*0.5*t) * np.exp(-t/0.75)
    x += 0.10*np.sin(2*np.pi*f0*3*t) * np.exp(-t/0.07)
    return x * np.minimum(1, t/0.001)

def key_tap(d=0.11):
    """Light mechanical key tick."""
    t = tt(d)
    x = filt(noise(d), sos_bp(2200, 8000)) * np.exp(-t/0.0012)
    p = np.sin(2*np.pi*2400*t) * np.exp(-t/0.014) * 0.30
    b = np.sin(2*np.pi*(140 + 40*np.exp(-t/0.008))*t) * np.exp(-t/0.03) * 0.30
    return sat(x*0.8 + p + b, 1.2)

def tock(f=170, d=0.16):
    """Dry muted tick for the 'No …' lines."""
    t = tt(d)
    x = filt(noise(d), sos_bp(300, 2600)) * np.exp(-t/0.004)
    b = np.sin(2*np.pi*(f + 60*np.exp(-t/0.01))*t) * np.exp(-t/0.035) * 0.8
    return sat(x*1.1 + b, 1.4)

def pop(d=0.16, f=210):
    t = tt(d)
    x = filt(noise(d), sos_bp(300, 2200, 2)) * np.exp(-t/0.005)
    b = np.sin(2*np.pi*(f + 90*np.exp(-t/0.012))*t) * np.exp(-t/0.04) * 0.6
    return sat(x*1.2 + b, 1.3)

def switch_click(d=0.22):
    """KVM-style mechanical clack for the host flip."""
    t = tt(d)
    c1 = filt(noise(d), sos_bp(1200, 6000)) * np.exp(-t/0.002)
    p1 = np.sin(2*np.pi*(320 + 120*np.exp(-t/0.006))*t) * np.exp(-t/0.02)
    c2 = filt(noise(d), sos_bp(900, 5000)) * np.exp(-np.maximum(0, t-0.055)/0.002) * (t > 0.055)
    p2 = np.sin(2*np.pi*240*t) * np.exp(-np.maximum(0, t-0.055)/0.015) * (t > 0.055) * 0.7
    return sat(c1*0.9 + p1*0.8 + c2*0.7 + p2, 1.5)

def swoosh(d=0.42, up=True, lo=180, hi=5200):
    n = int(d*SR)
    u = np.arange(n)/n
    cut = (lo*(hi/lo)**u) if up else (hi*(lo/hi)**u)
    x = np.stack([noise(d), noise(d)], axis=1)
    y = np.zeros_like(x)
    zi = None
    bs = 128
    for s in range(0, n, bs):
        c = float(np.mean(cut[s:s+bs]))
        sos = sos_bp(c*0.5, c*1.6)
        if zi is None: zi = np.zeros((sos.shape[0], 2, 2))
        seg, zi = signal.sosfilt(sos, x[s:s+bs], axis=0, zi=zi)
        y[s:s+bs] = seg
    env = (u*(1-u)*4)**0.6
    return y * env[:,None] * 1.7

def riser(d=1.0):
    n = int(d*SR)
    t = np.arange(n)/SR
    f = 190 * (6 ** (t/d))
    tone = np.sin(2*np.pi*np.cumsum(f)/SR) * (t/d)**2 * 0.5
    air = filt(noise(d), sos_bp(500, 9000)) * (t/d)**2
    return (tone + air*0.6)

def sub_thump(d=0.30):
    t = tt(d)
    f = 55 + 60*np.exp(-t/0.03)
    x = np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t/0.10)
    return sat(x, 1.6)

def hat(d=0.045, bright=7500):
    t = tt(d)
    return filt(noise(d), sos_hp(bright)) * np.exp(-t/0.006)

def lowbatt(f0=1245, d=0.5):
    """Two-note downward blip: the left half almost empty."""
    out = np.zeros(int(d*SR))
    for i, (midi, off) in enumerate([(83, 0.0), (76, 0.12)]):
        x = glass(midi, d-off, idx=0.9, ratio=1.0, tau=0.09)
        s = int(off*SR); n = min(len(x), len(out)-s)
        out[s:s+n] += x[:n]*(0.8 if i == 0 else 1.0)
    return out

def batt_ok(f0=0, d=0.5):
    out = np.zeros(int(d*SR))
    for i, (midi, off) in enumerate([(76, 0.0), (83, 0.10)]):
        x = glass(midi, d-off, idx=0.9, ratio=1.0, tau=0.09)
        s = int(off*SR); n = min(len(x), len(out)-s)
        out[s:s+n] += x[:n]*(0.8 if i == 0 else 1.0)
    return out

def pin_snap(d=0.3):
    t = tt(d)
    x = filt(noise(d), sos_bp(1800, 7000)) * np.exp(-t/0.0015)
    p = np.sin(2*np.pi*1900*t) * np.exp(-t/0.02) * 0.5
    b = np.sin(2*np.pi*110*t) * np.exp(-t/0.05) * 0.6
    top = np.sin(2*np.pi*3136*t) * np.exp(-t/0.10) * 0.16
    return sat(x*0.8 + p + b + top, 1.3)

def chime_notes(midis, d=2.0, tau=0.7, gain=0.5):
    out = np.zeros(int(d*SR))
    for i, midi in enumerate(midis):
        x = glass(midi, d - i*0.06, idx=1.6, ratio=2.01, tau=tau)
        s = int(i*0.06*SR); n = min(len(x), len(out)-s)
        out[s:s+n] += x[:n]*gain
    return out

# ── Harmony (C major) ────────────────────────────────────────────────────────
CH = {
    'C':  ([36, 48, 55, 60, 64, 67], 36),   # C2 voicing, root C2
    'G':  ([31, 43, 50, 55, 59, 62], 31),
    'Am': ([33, 45, 52, 57, 60, 64], 33),
    'F':  ([29, 41, 48, 53, 57, 60], 29),
}
BAR_CHORD = {
    9: 'Am',                                      # "Until now." — the lift begins
    10: 'C', 11: 'C', 12: 'G',                    # beacon
    13: 'Am',                                     # pre-expand
    14: 'C', 15: 'G', 16: 'Am',                   # live
    17: 'F', 18: 'C', 19: 'G',                    # hosts
    20: 'Am', 21: 'F', 22: 'C', 23: 'G', 24: 'Am',  # keymap
    25: 'F', 26: 'C', 27: 'G',                    # anywhere
    28: 'F', 29: 'C', 30: 'G',                    # the biggest screen + zmk-keybeacon
    31: 'Am', 32: 'F', 33: 'G', 34: 'C',          # lockup
}

def bar_sec(bar): return (bar - 1) * BAR  # bar 1 starts at 0

def build_music():
    pad   = buf()
    arp   = buf()
    bass  = buf()
    drums = buf()
    bells = buf()

    # ── drone: the room tone across the silent act (bars 1-9), then keeps breathing ──
    for bar, lvl in [(1, 0.28), (2, 0.40), (3, 0.50), (4, 0.58), (5, 0.62), (6, 0.64), (7, 0.66), (8, 0.68), (9, 0.72)]:
        d = BAR * 1.05
        t0 = bar_sec(bar)
        x = np.sin(2*np.pi*65.41*np.arange(int(d*SR))/SR)
        x += 0.35*np.sin(2*np.pi*130.8*np.arange(int(d*SR))/SR + 0.7)
        env = adsr(d, 0.25, 0.2, 0.85, 0.3)
        place(pad, filt(x*env, sos_lp(220)), t0, gain=0.16*lvl)

    # a faint high shimmer wakes up in bar 2 and breathes through the silent act
    d = BAR*7
    t = tt(d)
    shim = np.sin(2*np.pi*mtof(84)*t) * (0.5+0.5*np.sin(2*np.pi*0.8*t)) * adsr(d, 0.6, 0.2, 0.7, 0.6)
    place(bells, shim, bar_sec(2), gain=0.020)

    # ── pad chords ──
    for bar, name in BAR_CHORD.items():
        chord, _ = CH[name]
        d = BAR * 1.02
        t0 = bar_sec(bar)
        for i, midi in enumerate(chord[2:]):     # upper voices only, bass is separate
            for det in (-0.004, 0.004):
                x = saw_blep(mtof(midi) * (1+det), d)
                env = adsr(d, 0.35 if bar not in (25, 26, 27) else 0.5, 0.15, 0.8, 0.35)
                x = filt(x*env, sos_lp(1250))
                place(pad, x, t0, gain=(0.030 if bar < 25 else 0.075)/len(chord))

    # ── groove: the working demo (live + hosts + keymap, bars 14-24), tapering out ──
    groove_bars = list(range(14, 25))
    for bar in groove_bars:
        if bar not in BAR_CHORD: continue
        name = BAR_CHORD[bar]
        chord, root = CH[name]
        t0 = bar_sec(bar)
        full = bar <= 23
        fade = 1.0 if full else 0.6

        # bass: two felt-pluck root notes per bar, octave home
        for beat_i in (0, 2):
            x = felt(root, 0.9)
            place(bass, x, t0 + beat_i*BEAT, gain=0.22*fade)
        if bar in (16, 18, 20, 22):              # pickup before the next chord
            x = felt(root, 0.5)
            place(bass, x, t0 + 3.5*BEAT, gain=0.13*fade)

        # sustained sub under the whole bar, so the floor never drops out
        d = BAR
        x = np.sin(2*np.pi*mtof(root)*np.arange(int(d*SR))/SR)
        env = adsr(d, 0.6, 0.3, 0.9, 0.35)
        place(pad, x*env, t0, gain=0.05*fade)

        # kick: soft sub thump on 1 and 3
        for beat_i in (0, 2):
            place(drums, sub_thump(), t0 + beat_i*BEAT, gain=0.30*fade, pan=0)

        # hats: every 8th, offbeats louder
        for e in range(8):
            off = e % 2 == 1
            place(drums, hat(), t0 + e*BEAT/2 + (0.006 if e == 7 else 0), gain=(0.05 if off else 0.028)*fade, pan=0.18*(-1 if e % 4 == 1 else 1))

        # arp: six plucks per bar, a small motif that keeps the bar moving
        if bar % 2 == 0:
            motif = [(0, 0.0, 0.080), (2, 1.5, 0.058), (1, 3.0, 0.070), (2, 4.5, 0.062), (0, 5.5, 0.058), (2, 7.0, 0.075)]
        else:
            motif = [(1, 0.0, 0.075), (2, 1.0, 0.055), (0, 2.5, 0.065), (2, 4.0, 0.070), (1, 5.5, 0.060), (2, 7.5, 0.070)]
        for deg, step, g in motif:
            midi = chord[2 + deg % 3] + 12
            x = felt(midi, 0.30)
            place(arp, x, t0 + step*BEAT/2, gain=g*fade, pan=-0.25 + 0.5*((step % 2)))

    # ── outro pad: the lockup (Am F G C from bar 31), resolve C on the final ping (bar 34) ──
    for bar, name, lvl in [(31, 'Am', 0.9), (32, 'F', 0.85), (33, 'G', 0.9), (34, 'C', 0.95)]:
        chord, root = CH[name]
        d = BAR*1.05
        for midi in chord[2:]:
            x = felt(midi, d)
            place(pad, x, bar_sec(bar), gain=0.065*lvl)
        x = np.sin(2*np.pi*mtof(root)*np.arange(int(d*SR))/SR)
        place(pad, x*adsr(d, 0.5, 0.3, 0.9, 0.4), bar_sec(bar), gain=0.075*lvl)
    resolve_t = fr(S['final'])
    for midi in CH['C'][0][2:]:
        x = felt(midi, 2.4)
        place(pad, x, resolve_t, gain=0.075)
    for midi in [36, 48]:
        place(bass, felt(midi, 2.2), resolve_t, gain=0.18)

    # ── bells on the structural beats ──
    for frame, notes, g in [
        (S['expand'],  [72, 76, 79], 0.30),   # reveal cluster
        (S['cap9'],    [79, 84], 0.16),       # the biggest screen
        (S['lockWord'], [84, 88], 0.22),      # wordmark bloom
        (S['arcs'],    [79], 0.16),
        (S['markStart'], [72, 79], 0.14),
        (S['tagline'], [81], 0.12),
    ]:
        place(bells, chime_notes(notes, 2.2, 0.7, 0.5), fr(frame), g)

    return dict(pad=pad, arp=arp, bass=bass, drums=drums, bells=bells)


def build_sfx():
    fx = buf()

    # typing ticks (short presses only; held layer keys get their own thock)
    for p in C['presses']:
        if p['hold'] > 8: continue
        place(fx, key_tap(), fr(p['at']), 0.24, pan=-0.06)

    # layer engagements: NAVI held → a muted thock, release → lighter tick
    for frame in S['navHold']:
        place(fx, pop(0.18, 190), fr(frame), 0.26, pan=-0.02)
    for frame in S['navRelease']:
        place(fx, key_tap(0.09), fr(frame), 0.20, pan=-0.02)
    place(fx, key_tap(0.10), fr(S['shiftHold']), 0.26, pan=-0.10)
    place(fx, key_tap(0.10), fr(S['shiftRelease']), 0.18, pan=-0.10)

    # act 1 → ignite: riser into the beacon (starts at dim, lands exactly on the ping)
    place(fx, riser(1.05), fr(S['dim']) - 0.05, 0.30)

    # the beacon ignites
    place(fx, beacon_ping(1568.0, 2.2), fr(S['ignite']), 0.50)
    place(fx, sub_thump(0.5), fr(S['ignite']), 0.32)
    place(fx, pop(0.2, 240), fr(S['compact']), 0.20, pan=0.3)
    place(fx, chime_notes([72], 1.8, 0.6, 0.4), fr(S['mark']), 0.24)
    place(fx, swoosh(0.5, True, 300, 6000), fr(S['word']), 0.10, pan=0.1)

    # the wordmark flies into the corner
    place(fx, swoosh(0.42, True, 220, 7000), fr(S['fly']) - 0.22, 0.22, pan=0.35)

    # panel expands: the reveal
    place(fx, swoosh(0.5, True, 160, 4800), fr(S['expand']) - 0.18, 0.20)
    place(fx, pop(0.22, 200), fr(S['expand']), 0.34, pan=0.28)
    place(fx, key_tap(0.12), fr(S['expand']) + 0.03, 0.22, pan=0.28)

    # hosts: flip away and back
    place(fx, switch_click(), fr(S['hostFlip']), 0.40, pan=0.28)
    place(fx, switch_click(), fr(S['hostBack']), 0.30, pan=0.28)
    place(fx, lowbatt(), fr(S['battLow']), 0.30, pan=0.28)
    place(fx, batt_ok(), fr(S['battRestore']), 0.26, pan=0.28)

    # ⌘⇧K and the HUD
    for i, frame in enumerate(S['chord']):
        place(fx, key_tap(0.10), fr(frame), 0.34 - 0.04*i, pan=-0.12 + 0.06*i)
    place(fx, swoosh(0.55, True, 260, 7500), fr(S['hudIn']) - 0.2, 0.16)
    place(fx, pop(0.20, 230), fr(S['hudIn']), 0.30, pan=0.05)
    place(fx, chime_notes([83], 1.4, 0.4, 0.35), fr(S['hudIn']) + 0.02, 0.18, pan=0.05)
    place(fx, key_tap(0.09), fr(S['pin']), 0.22, pan=0.05)
    place(fx, pop(0.16, 250), fr(S['hudOut']), 0.22, pan=0.05)
    place(fx, swoosh(0.4, False, 300, 6000), fr(S['hudOut']), 0.10)

    # the compact strip takes the corner
    place(fx, pin_snap(), fr(S['corner']), 0.30, pan=-0.45)

    # the three nos
    for i, frame in enumerate(S['nos']):
        place(fx, tock(180 - 10*i), fr(frame), 0.34, pan=-0.10)

    # lockup
    place(fx, swoosh(0.6, False, 200, 7000), fr(S['out']) - 0.25, 0.24)
    place(fx, sub_thump(0.45), fr(S['out']), 0.30)
    place(fx, beacon_ping(1568.0, 2.6), fr(S['final']), 0.42)
    place(fx, pop(0.14, 260), fr(S['url']), 0.14, pan=0.05)
    place(fx, key_tap(0.08), fr(S['platforms']), 0.10, pan=0.05)

    return fx


def limiter(x, ceiling=0.89, look=0.004, release=0.08):
    up = signal.resample_poly(x, 4, 1, axis=0)
    a4 = np.max(np.abs(up), axis=1)
    a = a4[:(len(a4)//4)*4].reshape(-1,4).max(axis=1)
    a = np.pad(a, (0, max(0, len(x)-len(a))))[:len(x)]
    la = int(look*SR)
    pk = np.maximum.reduce([np.roll(a,-k) for k in range(0, la, 8)])
    gain = np.minimum(1.0, ceiling / np.maximum(pk, 1e-9))
    win = np.hanning(max(3,la)); win /= win.sum()
    gain = np.minimum(gain, np.convolve(gain, win, mode='same'))
    rel = math.exp(-1/(release*SR))
    out = np.empty_like(gain); g = 1.0
    for i in range(len(gain)):
        g = gain[i] if gain[i] < g else gain[i] + (g-gain[i])*rel
        out[i] = g
    return x * out[:,None]


def main():
    os.makedirs(os.path.join(ROOT, 'public', 'audio'), exist_ok=True)
    m = build_music()
    fx = build_sfx()

    t = np.arange(N) / SR

    music = (
        m['pad'] * 1.0
        + m['arp'] * 1.7
        + m['bass'] * 1.1
        + m['drums'] * 0.9
        + m['bells'] * 1.3
    )
    send = filt(m['pad']*0.35 + m['arp']*0.4 + m['bells']*0.5, sos_hp(220, 2))
    wet = reverb(send)

    fxs = filt(fx, sos_hp(120, 2))
    fxwet = reverb(fxs * 0.15)

    mix = music*0.62 + wet*0.20 + fxs*1.0 + fxwet*0.16

    fade_in  = np.minimum(1, t / 0.4)
    fade_out = np.minimum(1, (TOTAL_SEC - t) / 0.55)
    mix *= (fade_in * fade_out)[:,None]

    mix = limiter(mix)

    try:
        import pyloudnorm as pyln
        meter = pyln.Meter(SR)
        lufs = meter.integrated_loudness(mix)
        target = -14.0
        if lufs < -70:
            lufs = -20.0
        gain = 10**((target - lufs)/20)
        mix = mix * gain
        mix = limiter(mix, 0.77)
        print(f'  LUFS: {lufs:.1f} → {target:.1f} (gain {gain:.3f})')
    except ImportError:
        mix = limiter(mix, 0.80)

    import soundfile as sf
    out = os.path.join(ROOT, 'public', 'audio', 'kb-soundtrack.wav')
    sf.write(out, mix, SR, subtype='PCM_24')
    print(f'wrote {os.path.relpath(out, ROOT)}  {len(mix)/SR:.2f}s  peak {float(np.max(np.abs(mix))):.4f}')


if __name__ == '__main__':
    main()
