#!/usr/bin/env python3
"""Synthesizes the score and sound effects for the StrangerFilm composition
("From a Match to a Notification").

    python3 scripts/stranger-audio.py

Writes public/stranger/music/score.wav and public/stranger/sfx/*.wav (48 kHz stereo,
16-bit). Everything is generated from fixed seeds, so re-running gives identical files.
Only numpy is needed.

The 45 s score follows the story (seconds, 30 fps):
   0-5   the scroll        - mysterious: low pad, air, distant plucks
   5-11  the match         - playful pluck arpeggio and soft pulse; bloom at 9.6 s
  11-17  instagram         - riser through the transition, brighter plucks
  17-25  conversations     - lively and light, piano joins
  25-33  unexpected part   - warm piano melody over strings, no beat
  33-39  reality check     - drops to a pad and single notes
  39-45  next chapter      - hopeful resolution, fades out before the end
"""

from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent / "public" / "stranger"
rng = np.random.default_rng(20261231)


# ---------------------------------------------------------------- helpers
def t_axis(seconds):
    return np.arange(int(seconds * SR)) / SR


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def lowpass(x, cutoff, order=2):
    """Zero-phase frequency-domain low-pass (Butterworth-shaped magnitude)."""
    spec = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(x.shape[0], 1 / SR)
    gain = 1 / np.sqrt(1 + (f / cutoff) ** (2 * order))
    if x.ndim == 2:
        gain = gain[:, None]
    return np.fft.irfft(spec * gain, n=x.shape[0], axis=0)


def highpass(x, cutoff, order=2):
    return x - lowpass(x, cutoff, order)


def bandpass(x, lo, hi):
    return highpass(lowpass(x, hi), lo)


def env_adsr(n, a, d, s, r, sustain_len):
    """Piecewise envelope in seconds; returns array of length n."""
    e = np.zeros(n)
    A, D, S, R = int(a * SR), int(d * SR), int(sustain_len * SR), int(r * SR)
    i = 0
    seg = min(A, n - i)
    e[i:i + seg] = np.linspace(0, 1, A, endpoint=False)[:seg]
    i += seg
    seg = min(D, n - i)
    e[i:i + seg] = np.linspace(1, s, D, endpoint=False)[:seg]
    i += seg
    seg = min(S, n - i)
    e[i:i + seg] = s
    i += seg
    seg = min(R, n - i)
    e[i:i + seg] = np.linspace(s, 0, R, endpoint=False)[:seg]
    return e


def reverb(x, seconds=2.6, wet=0.35, seed=1, damp=4500):
    """Convolution with a decaying-noise impulse response (stereo decorrelated)."""
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    tt = np.arange(n) / SR
    decay = np.exp(-tt * 6.9 / seconds)
    ir = np.stack([r.standard_normal(n) * decay, r.standard_normal(n) * decay], 1)
    ir = lowpass(ir, damp)
    ir[: int(0.012 * SR)] = 0  # pre-delay
    ir /= np.sqrt((ir ** 2).sum(0))
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    size = 1 << int(np.ceil(np.log2(x.shape[0] + n)))
    out = np.fft.irfft(np.fft.rfft(x, size, axis=0) * np.fft.rfft(ir, size, axis=0), size, axis=0)
    out = out[: x.shape[0]]
    return x * (1 - wet) + out * wet * 2.2


def place(buf, sig, at):
    i = int(at * SR)
    if i >= buf.shape[0]:
        return
    j = min(buf.shape[0], i + sig.shape[0])
    if buf.ndim == 2 and sig.ndim == 1:
        sig = np.stack([sig, sig], 1)
    buf[i:j] += sig[: j - i]


def pan(sig, p):
    """p in [-1, 1]; equal-power."""
    a = (p + 1) * np.pi / 4
    return np.stack([sig * np.cos(a), sig * np.sin(a)], 1)


def write(path, x, peak_db=-1.0):
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    peak = np.abs(x).max()
    if peak > 0:
        x = x / peak * 10 ** (peak_db / 20)
    data = (np.clip(x, -1, 1) * 32767).astype("<i2")
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as f:
        n = data.size * 2
        f.write(b"RIFF" + (36 + n).to_bytes(4, "little") + b"WAVEfmt ")
        f.write((16).to_bytes(4, "little") + (1).to_bytes(2, "little") + (2).to_bytes(2, "little"))
        f.write(SR.to_bytes(4, "little") + (SR * 4).to_bytes(4, "little"))
        f.write((4).to_bytes(2, "little") + (16).to_bytes(2, "little"))
        f.write(b"data" + n.to_bytes(4, "little") + data.tobytes())
    print(f"  {path.relative_to(ROOT.parent.parent)}  {x.shape[0] / SR:.2f}s")


# ---------------------------------------------------------------- instruments
def piano(note, dur=3.5, vel=0.7, bright=1.0):
    tt = t_axis(dur)
    f0 = midi(note)
    sig = np.zeros_like(tt)
    B = 0.00035  # slight inharmonicity
    for k in range(1, 11):
        fk = f0 * k * np.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        amp = (1 / k ** 1.25) * (bright ** (k - 1))
        dec = 1.6 + 0.9 * k + f0 / 700
        sig += amp * np.sin(2 * np.pi * fk * tt + k) * np.exp(-tt * dec)
    sig += 0.25 * np.sin(2 * np.pi * f0 * 1.002 * tt) * np.exp(-tt * 0.9)  # unison detune body
    att = np.minimum(1, tt / 0.004)
    rel = np.minimum(1, (dur - tt) / 0.25)
    hammer = rng.standard_normal(len(tt)) * np.exp(-tt * 90) * 0.04
    sig = (sig * att * rel + lowpass(hammer, 3000)) * vel
    return lowpass(sig, 2500 + 2500 * vel * bright)


def strings(notes, dur, vel=0.4, attack=1.4, release=1.6, cutoff=2400):
    tt = t_axis(dur)
    out = np.zeros((len(tt), 2))
    for idx, n in enumerate(notes):
        for v in range(3):  # ensemble of 3 detuned voices
            det = (v - 1) * 0.0035 + (idx * 0.0007)
            vib = 0.0022 * np.sin(2 * np.pi * (5.1 + 0.3 * v) * tt + v)
            phase = 2 * np.pi * np.cumsum(midi(n) * (1 + det + vib)) / SR
            saw = sum(np.sin(k * phase) / k for k in range(1, 9))
            out += pan(saw, (v - 1) * 0.45)
    e = env_adsr(len(tt), attack, 0.4, 0.85, release, max(0, dur - attack - 0.4 - release))
    out = lowpass(out * e[:, None], cutoff, 3)
    return out * vel / (len(notes) * 3)


def pad(notes, dur, vel=0.3, attack=2.0, release=2.0):
    tt = t_axis(dur)
    out = np.zeros((len(tt), 2))
    for n in notes:
        for d, p in ((-0.004, -0.6), (0.0, 0.0), (0.004, 0.6)):
            s = np.sin(2 * np.pi * midi(n) * (1 + d) * tt) + 0.2 * np.sin(4 * np.pi * midi(n) * (1 + d) * tt)
            out += pan(s, p)
    e = env_adsr(len(tt), attack, 0.5, 0.9, release, max(0, dur - attack - 0.5 - release))
    trem = 1 + 0.06 * np.sin(2 * np.pi * 0.25 * tt)
    out = lowpass(out * (e * trem)[:, None], 1500)
    return out * vel / (len(notes) * 3)


# ---------------------------------------------------------------- score
def pluck(note, dur=1.2, vel=0.5, bright=1.0):
    """Soft electronic pluck: two-operator FM with a fast decay."""
    tt = t_axis(dur)
    f = midi(note)
    idx = 1.6 * bright * np.exp(-tt * 9)
    sig = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * 2 * tt))
    sig += 0.3 * np.sin(2 * np.pi * f * 0.5 * tt)
    sig *= np.exp(-tt * (3.2 + f / 900)) * np.minimum(1, tt / 0.003)
    return lowpass(sig * vel, 3500 + 3000 * bright)


def soft_kick(vel=0.5):
    tt = t_axis(0.5)
    f = 48 + 70 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * vel


def shimmer(dur, vel=0.12, seed=4):
    """Airy filtered-noise texture for the electronic atmosphere."""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    x = np.stack([r.standard_normal(n), r.standard_normal(n)], 1)
    x = bandpass(x, 3000, 9000)
    tt = np.arange(n) / SR
    e = np.clip(tt / 1.5, 0, 1) * np.clip((dur - tt) / 1.5, 0, 1) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.18 * tt))
    return x * e[:, None] * vel


def score():
    """45 s. Mysterious -> playful (match, notification) -> lively -> warm piano -> restrained -> hopeful."""
    L = 45.0
    bed = np.zeros((int(L * SR), 2))
    mel = np.zeros_like(bed)
    Bm = [47, 54, 57, 61, 66]   # Bm(add9) colour
    D = [50, 57, 62, 64, 66]
    G = [43, 50, 55, 59, 62]
    A = [45, 52, 57, 61, 64]
    Em = [40, 47, 55, 59, 62]
    bpm = 100
    e8 = 60 / bpm / 2

    # 0-5 the scroll: low pad, air, a few distant plucks
    place(bed, pad([35, 47, 54, 61], 6.5, 0.22, attack=2.5, release=1.8), 0.4)
    place(bed, shimmer(6.0, 0.05, 1), 0.5)
    for at, n in [(1.4, 78), (2.6, 73), (3.4, 76), (4.3, 81)]:
        place(mel, pan(pluck(n, 1.6, 0.22, 0.6), (n - 77) / 8), at)

    # 5-11 the match: playful eighth-note pluck arpeggio, soft pulse
    arp = [0, 2, 3, 4, 3, 2, 4, 3]
    prog = [(5.0, D), (6.92, Bm), (8.84, G)]
    for start, ch in prog:
        place(bed, pad(ch[1:], 2.3, 0.16, attack=0.5, release=1.0), start)
        for k in range(16):
            n = ch[arp[k % 8]] + 12
            place(mel, pan(pluck(n, 0.9, 0.2 + 0.05 * (k % 4 == 0), 0.9), ((k % 4) - 1.5) / 3), start + k * e8)
            if k % 4 == 0:
                place(bed, soft_kick(0.22), start + k * e8)
    # match moment ~9.6 s (frame 288): bright chord bloom
    place(bed, strings([62, 66, 69, 74], 2.6, 0.26, attack=0.3, release=1.6, cutoff=3200), 9.5)
    for i, n in enumerate([74, 78, 81, 86]):
        place(mel, pan(pluck(n, 2.0, 0.3, 1.2), (i - 1.5) / 2), 9.6 + i * 0.06)

    # 11-17 instagram: riser through the tunnel (12.3-13.6), then lighter, brighter plucks
    place(bed, pad(A[1:], 2.4, 0.18, attack=1.2, release=0.8), 11.0)
    rt = t_axis(1.5)
    riser = bandpass(np.random.default_rng(7).standard_normal(len(rt)), 800, 6000) * (rt / 1.5) ** 2 * 0.25
    place(bed, pan(riser, 0), 12.2)
    prog2 = [(13.7, D), (15.62, A)]
    for start, ch in prog2:
        place(bed, pad(ch[1:], 2.3, 0.17, attack=0.4, release=1.0), start)
        for k in range(16):
            if k % 2 == 1 and k % 8 != 7:
                continue
            place(mel, pan(pluck(ch[arp[k % 8]] + 24, 0.8, 0.17, 1.0), ((k % 4) - 1.5) / 3), start + k * e8)
            if k % 4 == 0:
                place(bed, soft_kick(0.18), start + k * e8)

    # 17-25 conversations: lively but light; piano joins the plucks
    prog3 = [(18.0, G), (19.92, D), (21.84, Bm), (23.76, A)]
    for start, ch in prog3:
        place(bed, pad(ch[1:], 2.3, 0.16, attack=0.4, release=1.0), start)
        for k in range(16):
            place(mel, pan(pluck(ch[arp[k % 8]] + 12, 0.7, 0.13, 0.8), ((k % 4) - 1.5) / 3), start + k * e8)
        for k, n in enumerate([ch[2] + 12, ch[4] + 12]):
            place(mel, pan(piano(n, 2.4, 0.2, 0.85), 0.1 - k * 0.2), start + k * 0.96)

    # 25-33 the unexpected part: warm and intimate - piano melody over strings, no beat
    peak = [(26.0, Em, [71, 74, 76]), (28.0, G, [74, 78, 79]), (30.0, D, [78, 76, 74]), (32.0, A, [73, 76, 81])]
    for start, ch, m in peak:
        place(bed, strings(ch, 2.6, 0.32, attack=0.9, release=1.4, cutoff=2600), start - 0.1)
        for k, n in enumerate([ch[0], ch[1] + 12, ch[2] + 12, ch[3] + 12]):
            place(mel, pan(piano(n, 2.4, 0.17, 0.8), (k - 1.5) / 4), start + k * 0.5)
        for k, n in enumerate(m):
            place(mel, pan(piano(n + 12, 3.2, 0.3, 0.95), 0.15), start + 0.1 + k * 0.62)
    place(bed, shimmer(8.0, 0.035, 2), 25.5)

    # 33-39 reality check: drop to a pad and single notes
    place(bed, pad([47, 54, 62], 6.0, 0.15, attack=0.6, release=2.0), 34.0)
    for at, n, v in [(34.6, 74, 0.22), (35.6, 71, 0.18), (36.6, 69, 0.2), (37.6, 66, 0.26)]:
        place(mel, pan(piano(n, 3.5, v, 0.7), 0), at)

    # 39-45 the next chapter: hopeful - Gmaj7 lift into Dmaj9 with bell-like plucks
    place(bed, strings([55, 59, 62, 66], 3.0, 0.28, attack=1.0, release=1.4, cutoff=2400), 39.0)
    for i, n in enumerate([43, 54, 62, 66, 71]):
        place(mel, pan(piano(n, 3.0, 0.24, 0.85), (i - 2) * 0.25), 39.2 + i * 0.12)
    place(bed, pad([50, 57, 64, 69], 4.6, 0.2, attack=0.8, release=2.4), 41.4)
    for i, n in enumerate([50, 57, 64, 66, 76]):
        place(mel, pan(piano(n, 3.2, 0.28 - i * 0.02, 0.9), (i - 2) * 0.25), 41.6 + i * 0.1)
    for i, n in enumerate([86, 88, 93]):
        place(mel, pan(pluck(n, 2.2, 0.12, 0.7), (i - 1) * 0.5), 42.2 + i * 0.35)

    out = reverb(bed + mel, 2.8, 0.34, seed=3, damp=6500)
    tt = np.arange(out.shape[0]) / SR
    fade = np.clip((tt - 0.3) / 1.0, 0, 1) * np.clip((44.4 - tt) / 1.6, 0, 1)
    return out * fade[:, None]


# ---------------------------------------------------------------- sound effects
def noise(sec):
    return rng.standard_normal(int(sec * SR))


def sprocket_clicks(sec, rate_fn, sharp=900):
    """Rhythmic shutter/sprocket clicks; rate_fn(t) in Hz."""
    tt = t_axis(sec)
    phase = np.cumsum(rate_fn(tt)) / SR
    ticks = np.diff(np.floor(phase), prepend=0) > 0
    imp = np.zeros_like(tt)
    imp[ticks] = 1
    click = noise(0.012) * np.exp(-np.arange(int(0.012 * SR)) / SR * sharp)
    return bandpass(np.convolve(imp, click)[: len(tt)], 600, 5000)


def projector(sec, rate_fn, hum_fn):
    tt = t_axis(sec)
    clicks = sprocket_clicks(sec, rate_fn) * 0.9
    motor_phase = 2 * np.pi * np.cumsum(hum_fn(tt)) / SR
    motor = (np.sin(motor_phase) + 0.5 * np.sin(2 * motor_phase) + 0.25 * np.sin(3 * motor_phase)) * 0.12
    hiss = bandpass(noise(sec), 2000, 9000) * 0.05
    rattle = bandpass(noise(sec), 200, 900) * 0.08 * (0.6 + 0.4 * np.sin(2 * np.pi * rate_fn(tt) / 4 * tt))
    return clicks + motor + hiss + rattle


def sfx():
    out = ROOT / "sfx"
    print("sfx:")
    # projector stop: winds down to silence (2.5 s)
    sec = 2.5
    down = lambda t: np.clip(1 - t / 2.0, 0, 1) ** 1.6  # noqa: E731
    p = projector(sec, lambda t: 24 * down(t) + 0.01, lambda t: 55 * down(t) + 0.1)
    p *= np.clip((sec - t_axis(sec)) / 0.6, 0, 1)
    write(out / "projector-stop.wav", p, -3)
    # instagram-style notification: soft two-tone glass ping
    sec = 1.4
    tt = t_axis(sec)
    n = np.zeros_like(tt)
    for at, f in ((0.0, 1318.5), (0.09, 1975.5)):
        m = tt >= at
        x = tt[m] - at
        n[m] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 12)) * np.exp(-x * 4.5)
    write(out / "ig-ping.wav", reverb(n * np.minimum(1, tt / 0.003), 1.2, 0.3, seed=5), -1)
    # keyboard typing (1.6 s): soft irregular keys
    sec = 1.6
    kb = np.zeros(int(sec * SR))
    t = 0.02
    while t < sec - 0.08:
        g = 0.5 + 0.5 * rng.random()
        c = bandpass(noise(0.03), 1200 + 800 * rng.random(), 6000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 220) * g
        c += np.sin(2 * np.pi * 180 * np.arange(len(c)) / SR) * np.exp(-np.arange(len(c)) / SR * 160) * 0.3 * g
        place(kb, c, t)
        t += 0.07 + 0.09 * rng.random()
    write(out / "keyboard.wav", pan(kb, 0.15), -4)
    # typing indicator: three soft muted blips
    sec = 0.9
    ti = np.zeros(int(sec * SR))
    for k in range(3):
        x = t_axis(0.08)
        place(ti, np.sin(2 * np.pi * (880 + 60 * k) * x) * np.exp(-x * 60) * 0.6, k * 0.22)
    write(out / "typing-dots.wav", ti, -6)
    # soft cinematic whoosh (1.1 s)
    sec = 1.1
    tt = t_axis(sec)
    w = lowpass(noise(sec), 900) * np.sin(np.pi * tt / sec) ** 2
    write(out / "whoosh-soft.wav", np.stack([w * np.linspace(1, 0.3, len(w)), w * np.linspace(0.3, 1, len(w))], 1), -6)
    # understated cinematic impact (2.5 s): low swell + soft sub + air
    sec = 2.5
    tt = t_axis(sec)
    sub = np.sin(2 * np.pi * (52 - 10 * tt) * tt) * np.exp(-tt * 2.4) * np.minimum(1, tt / 0.02)
    air = lowpass(noise(sec), 1200) * np.exp(-tt * 3) * 0.25
    imp = reverb(sub + air, 2.0, 0.4, seed=9, damp=2500)
    write(out / "impact-soft.wav", imp, -4)
    # phone wake: soft rising two-note glass tone with a breath of air (1.2 s)
    sec = 1.2
    tt = t_axis(sec)
    w = np.zeros_like(tt)
    for at, f in ((0.0, 880.0), (0.12, 1318.5)):
        m = tt >= at
        x = tt[m] - at
        w[m] += np.sin(2 * np.pi * f * x) * np.exp(-x * 5) * np.minimum(1, x / 0.02)
    w += bandpass(noise(sec), 2000, 8000) * np.exp(-((tt - 0.15) ** 2) / 0.01) * 0.15
    write(out / "phone-wake.wav", reverb(w, 1.2, 0.3, seed=21), -4)
    # interface tick (0.06 s)
    x = t_axis(0.06)
    write(out / "ui-tick.wav", np.sin(2 * np.pi * 2200 * x) * np.exp(-x * 120) + bandpass(noise(0.06), 3000, 9000) * np.exp(-x * 200) * 0.3, -6)
    # scroll: soft airy swipe (0.7 s)
    sec = 0.7
    tt = t_axis(sec)
    sc = bandpass(noise(sec), 1500, 7000) * np.sin(np.pi * tt / sec) ** 2
    write(out / "scroll.wav", np.stack([sc * np.linspace(0.6, 1, len(sc)), sc * np.linspace(1, 0.6, len(sc))], 1), -8)
    # card swoosh: low airy movement for the profile card (0.9 s)
    sec = 0.9
    tt = t_axis(sec)
    cs = lowpass(noise(sec), 1400) * np.sin(np.pi * tt / sec) ** 1.5 + np.sin(2 * np.pi * 70 * tt) * np.exp(-((tt - 0.55) ** 2) / 0.01) * 0.3
    write(out / "card-swoosh.wav", pan(cs, 0), -5)
    # match chime: bright major arpeggio with sparkle, playful not cheesy (2.4 s)
    sec = 2.4
    tt = t_axis(sec)
    mc = np.zeros_like(tt)
    for i, n in enumerate([74, 78, 81, 86]):
        at = i * 0.07
        m = tt >= at
        x = tt[m] - at
        f = midi(n)
        mc[m] += (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * f * 2.0 * x) * np.exp(-x * 6)) * np.exp(-x * 2.6) * 0.5
    write(out / "match-chime.wav", reverb(mc, 2.0, 0.4, seed=23, damp=7000), -2)
    # digital transition: filtered noise sweep up then a soft settle (1.6 s)
    sec = 1.6
    tt = t_axis(sec)
    k = tt / sec
    lo = bandpass(noise(sec), 300, 1500)
    hi = bandpass(noise(sec), 2500, 9000)
    sweep = (lo * (1 - k) + hi * k) * np.sin(np.pi * k) ** 1.2
    tone = np.sin(2 * np.pi * np.cumsum(220 + 660 * k ** 2) / SR) * np.sin(np.pi * k) * 0.15
    write(out / "app-switch.wav", reverb(np.stack([sweep * (1 - 0.4 * k) + tone, sweep * (0.6 + 0.4 * k) + tone], 1), 1.4, 0.3, seed=25), -3)
    # message pop: short rounded bubble (0.25 s)
    x = t_axis(0.25)
    f = 620 + 380 * np.exp(-x * 40)
    mp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 22) * np.minimum(1, x / 0.004)
    write(out / "message-pop.wav", mp, -5)
    # click: tiny interface click (0.05 s)
    x = t_axis(0.05)
    write(out / "click.wav", bandpass(noise(0.05), 1500, 6000) * np.exp(-x * 260), -6)


if __name__ == "__main__":
    print("score:")
    write(ROOT / "music" / "score.wav", score(), -1.5)
    sfx()
