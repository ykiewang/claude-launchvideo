#!/usr/bin/env python3
"""
Workfor teaser — soundtrack + sound design, synthesized from scratch.

Reads out/workfor-cues.json (exported from Teaser.tsx) and writes
public/mt/soundtrack.wav (48 kHz stereo).

Style: light, playful — marimba-flavoured plucks, FM bells, clean filtered
noise for UI events, a simple 4-chord loop underneath.  120 BPM, C major.
Everything is deterministic (seeded).
"""
import json, os, math
import numpy as np
from scipy import signal

SR   = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C    = json.load(open(os.path.join(ROOT, 'out', 'workfor-cues.json')))
FPS  = C['fps']
BPM  = C['bpm']
BEAT = 60.0 / BPM
BAR  = BEAT * 4
TOTAL_SEC = C['total'] / FPS + 1.0
N    = int(TOTAL_SEC * SR)
rng  = np.random.default_rng(42)

T = C['t']     # frame map
CL = C['clicks']
WIN = C['windows']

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

def saw_blep(freq, d):
    n = int(d * SR)
    f = np.full(n, freq)
    dt = f / SR
    ph = np.cumsum(dt) % 1.0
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

def make_ir(rt60=0.6, lp=7000, seed=9):
    r2 = np.random.default_rng(seed)
    n = int(rt60*1.2*SR)
    t = np.arange(n)/SR
    env = np.exp(-6.9*t/rt60)
    ir = np.stack([r2.standard_normal(n), r2.standard_normal(n)], axis=1)*env[:,None]
    ir = filt(ir, sos_lp(lp,1))
    return ir / (np.sqrt(np.sum(ir**2)) + 1e-9)

IR = make_ir(0.55, 7500, 9)

def reverb(x, ir=IR):
    if x.ndim == 1: x = np.stack([x,x], axis=1)
    return np.stack([
        signal.fftconvolve(x[:,0], ir[:,0])[:len(x)],
        signal.fftconvolve(x[:,1], ir[:,1])[:len(x)],
    ], axis=1)

# ── Instruments ───────────────────────────────────────────────────────────────
def marimba(midi, d=0.55):
    """Warm marimba-ish pluck: triangle wave + 2nd harmonic, quick decay."""
    t = tt(d)
    f = mtof(midi)
    x = (1 - 2*np.abs(2*(np.cumsum(np.full(len(t),f))/SR % 1) - 1))  # triangle
    x += sine(f*2, d) * 0.18
    cut_env = 4000 * np.exp(-t/0.04) + 600
    x = filt(x, sos_lp(5000))
    env = adsr(d, 0.001, 0.08, 0.0, d*0.9)
    x *= env * np.minimum(1, t/0.001)
    return x

def fm_bell(midi, d=2.0, idx=1.8, ratio=3.5, tau=0.9):
    t = tt(d)
    fc = mtof(midi)
    mod = np.sin(2*np.pi*fc*ratio*t)*idx*np.exp(-t/0.3)
    x = np.sin(2*np.pi*fc*t + mod)*np.exp(-t/tau)
    return x * np.minimum(1, t/0.002)

def ui_click(pitch=1800, d=0.18):
    t = tt(d)
    x = filt(noise(d), sos_hp(2800)) * np.exp(-t/0.0012)
    p = np.sin(2*np.pi*pitch*t) * np.exp(-t/0.025) * 0.4
    b = np.sin(2*np.pi*(80 + 30*np.exp(-t/0.01))*t) * np.exp(-t/0.04) * 0.7
    return (x*0.7 + p + b)

def soft_click(d=0.12):
    """Lighter click for typing and add button."""
    t = tt(d)
    x = filt(noise(d), sos_bp(1800, 7000)) * np.exp(-t/0.0015)
    p = np.sin(2*np.pi*2200*t) * np.exp(-t/0.018) * 0.3
    return (x*0.6 + p)

def save_chime(d=0.8):
    """Satisfying two-note chime on save / confirm."""
    out = np.zeros(int(d*SR))
    for i, (midi, off) in enumerate([(76, 0.0), (79, 0.09)]):
        x = marimba(midi, d - off)
        n = len(x); s = int(off*SR)
        out[s:s+n] += x * (0.9 if i==0 else 0.7)
    return out

def pop(d=0.15):
    """Panel / window open pop: low-mid transient."""
    t = tt(d)
    x = filt(noise(d), sos_bp(300, 2200, 2)) * np.exp(-t/0.006)
    b = np.sin(2*np.pi*(200 + 80*np.exp(-t/0.012))*t) * np.exp(-t/0.04) * 0.6
    return sat(x*1.2 + b, 1.3)

def swoosh(d=0.35, up=True):
    """Soft filter-sweep for camera push-ins."""
    n = int(d*SR)
    u = np.arange(n)/n
    cut = (200*(4000/200)**u) if up else (4000*(200/4000)**u)
    x = np.stack([noise(d), noise(d)], axis=1)
    y = np.zeros_like(x)
    zi = None
    bs = 128
    for s in range(0, n, bs):
        c = float(np.mean(cut[s:s+bs]))
        sos = sos_bp(c*0.5, c*1.5)
        if zi is None: zi = np.zeros((sos.shape[0], 2, 2))
        seg, zi = signal.sosfilt(sos, x[s:s+bs], axis=0, zi=zi)
        y[s:s+bs] = seg
    env = (u*(1-u)*4)**0.6
    return y * env[:,None] * 1.8

def ticker_blip(f0=880, d=0.04):
    """Tiny blip for the cent-roller counter."""
    t = tt(d)
    x = sine(f0, d) * np.exp(-t/0.008)
    return x * np.minimum(1, t/0.001)

def fish_switch(d=0.5):
    """🐟 switch sound: downward glide + gentle splash of noise."""
    t = tt(d)
    f = mtof(72) * (0.5**(1 - np.exp(-t/0.04)))
    x = sine(f, d) * np.exp(-t/0.12)
    splash = filt(noise(d), sos_bp(400, 3500)) * np.exp(-t/0.03) * 0.4
    return sat(x + splash, 1.2)

def card_pop(d=0.6):
    """Feedback-card appearance: a soft upward double-blip."""
    out = np.zeros(int(d*SR))
    for midi, off in [(72, 0.0), (76, 0.07)]:
        x = fm_bell(midi, d, idx=1.2, ratio=4.0, tau=0.5)
        n = len(x); s = int(off*SR)
        out[s:s+n] += x[:len(out)-s] * 0.6
    return out

# ── Chord / harmony (C major, light) ─────────────────────────────────────────
# I – IV – vi – V
CHORDS = [
    [60, 64, 67],   # C  (I)
    [65, 69, 72],   # F  (IV)
    [57, 60, 64],   # Am (vi)
    [62, 67, 71],   # G7 (V)  with 7th for a bit of colour
]

def build_music():
    pad = buf()
    arp = buf()
    bells = buf()

    bars = C['bars']

    for bar_i in range(bars):
        chord = CHORDS[bar_i % 4]
        t0 = bar_i * BAR

        # ── pad: stacked marimbas, slow-attack, overlap ──────────────────────
        for midi in chord:
            for voice in range(2):
                off = voice * 0.012
                x = marimba(midi - 12, BAR * 1.1)
                x = filt(x, sos_lp(1800, 2))
                place(pad, x, t0 + off, gain=0.07 / len(chord))

        # ── arp: plucky 8th-note pattern ─────────────────────────────────────
        # only during "working" moments — skip the form intro and lockup
        t0_fr = int(t0 / (1/FPS))
        skip = (t0_fr < T['formShut'] + 30) or (t0_fr > T['out'])
        if not skip:
            pat = [0, 2, 1, 2, 0, 2, 1, 2]
            for step in range(8):
                note_midi = chord[pat[step] % len(chord)] + 12
                pan = -0.3 + 0.6 * (step % 2)
                x = marimba(note_midi, 0.3)
                place(arp, x, t0 + step * BEAT/2, gain=0.14, pan=pan)

    # ── bells: on window-open moments ────────────────────────────────────────
    for frame, midi_pair in [
        (WIN['setOpen'],  [(79, 0.0, 0.08), (83, 0.05, 0.06)]),
        (WIN['panelOpen'], [(72, 0.0, 0.07), (76, 0.04, 0.05)]),
        (WIN['panelOpen3'], [(76, 0.0, 0.07), (79, 0.05, 0.05)]),
        (WIN['cardIn'],   [(83, 0.0, 0.10), (88, 0.06, 0.07), (91, 0.11, 0.05)]),
    ]:
        for midi, off, g in midi_pair:
            place(bells, fm_bell(midi, 2.5, 1.5, 3.5, 0.8), fr(frame) + off, g)

    return dict(pad=pad, arp=arp, bells=bells)


def build_sfx():
    fx = buf()

    # form window open
    place(fx, pop(), fr(T['formIn']), 0.35, pan=-0.1)

    # 完成 click
    place(fx, ui_click(1600), fr(CL['done']), 0.55)

    # bar live: tiny tick on each rolling blip
    for frame in C['ticks']:
        idx = C['ticks'].index(frame)
        place(fx, ticker_blip(820 + 40*(idx%3), 0.04), fr(frame), 0.07,
              pan=0.1*(idx%2)*(-1 if idx%4 < 2 else 1))

    # camera push
    place(fx, swoosh(0.4, up=True), fr(T['push']) - 0.15, 0.22)

    # settings open / close
    place(fx, pop(0.18), fr(WIN['setOpen']), 0.30, pan=0.1)
    place(fx, pop(0.14), fr(WIN['setShut']), 0.18, pan=0.1)

    # 添加 click
    place(fx, soft_click(), fr(CL['add']), 0.40)

    # sheet open / typing
    place(fx, pop(0.14), fr(WIN['sheetOpen']), 0.22)
    # one soft click per character group: name, price, emoji
    for frame in [T['typeName'], T['typePrice'], T['typeEmoji']]:
        place(fx, soft_click(), fr(frame), 0.18)

    # save chime
    place(fx, save_chime(), fr(CL['save']), 0.65)
    place(fx, pop(0.14), fr(WIN['sheetShut']), 0.18)
    place(fx, pop(0.12), fr(WIN['setShut']), 0.16)

    # panel open: cat reveal
    place(fx, pop(0.18), fr(WIN['panelOpen']), 0.32)
    # chip click
    place(fx, ui_click(1400), fr(CL['cat']), 0.45)

    # settings 2 (car)
    place(fx, pop(0.18), fr(WIN['setOpen2']), 0.28)
    place(fx, pop(0.14), fr(WIN['setShut2']), 0.18)
    place(fx, pop(0.18), fr(WIN['panelOpen2']), 0.28)
    place(fx, ui_click(1400), fr(CL['big']), 0.42)
    # back to cat
    place(fx, ui_click(1400), fr(CL['cat']), 0.42)

    # privacy eye click
    place(fx, soft_click(0.10), fr(CL['eye']), 0.35)
    place(fx, swoosh(0.28, up=False), fr(CL['eye']) + 0.02, 0.18)

    # panel 3 (before fishing)
    place(fx, pop(0.18), fr(WIN['panelOpen3']), 0.30)

    # 开始摸鱼
    place(fx, fish_switch(), fr(CL['fish']), 0.60)

    # 结束摸鱼
    place(fx, ui_click(1200), fr(CL['fishEnd']), 0.50)

    # feedback card in
    place(fx, card_pop(), fr(WIN['cardIn']), 0.70)

    # camera pull-out
    place(fx, swoosh(0.5, up=False), fr(T['out']) - 0.1, 0.20)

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
    os.makedirs(os.path.join(ROOT, 'public', 'mt'), exist_ok=True)
    m = build_music()
    fx = build_sfx()

    end = C['total'] / FPS
    t = np.arange(N) / SR

    music = (
        m['pad'] * 0.9
        + m['arp'] * 1.4
        + m['bells'] * 1.6
    )
    send = filt(m['pad']*0.3 + m['arp']*0.4 + m['bells']*0.5, sos_hp(200, 2))
    wet = reverb(send)

    fxs = filt(fx, sos_hp(120, 2))
    fxwet = reverb(fxs * 0.15)

    mix = music*0.65 + wet*0.22 + fxs*1.0 + fxwet*0.18

    # fade in 0.3s, fade out 0.6s
    fade_in  = np.minimum(1, t / 0.3)
    fade_out = np.minimum(1, (TOTAL_SEC - t) / 0.6)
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
    out = os.path.join(ROOT, 'public', 'mt', 'soundtrack.wav')
    sf.write(out, mix, SR, subtype='PCM_24')
    print(f'wrote {os.path.relpath(out, ROOT)}  {len(mix)/SR:.2f}s  peak {float(np.max(np.abs(mix))):.4f}')


if __name__ == '__main__':
    main()
