#!/usr/bin/env python3
"""Synthesizes the score and sound effects for the StrangerFilm composition
("From a Match to a Notification", V3 modern vintage cinema).

    python3 scripts/stranger-audio.py

Writes public/stranger/music/score.wav and public/stranger/sfx/*.wav (48 kHz stereo,
16-bit). Everything is generated from fixed seeds, so re-running gives identical files.
Only numpy is needed. Instrumental only: piano, strings and pads, no beats.

The 45 s score follows the story (seconds, 30 fps):
   0-5   hinge             - near silence, a soft pad, two distant piano notes
   5-11  the match         - gentle, slightly playful arpeggio; warm bloom at 9.6 s
  11-18  instagram         - lighter piano over the film-strip transition; lift at 15.2 s
                             (notification), settles on "WE STARTED TALKING." at 17 s
  18-26  conversations     - flowing, warmer eighths; strings under "PART OF MY DAY." 24.5 s
  26-33  her photographs   - emotional peak: strings and a piano melody
  33-40  conclusion        - restrained pad and single notes; a note at 39.27 s
                             on "AND THAT'S OKAY."
  40-45  ending            - hopeful Gmaj7 -> Dadd9, silent by ~44.4 s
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
# ---------------------------------------------------------------- score
def score():
    """45 s, vintage instrumental: piano, strings and pads only, keyed to the picture."""
    L = 45.0
    bed = np.zeros((int(L * SR), 2))
    pno = np.zeros_like(bed)
    D = [50, 57, 61, 64, 66]   # Dmaj9 colour
    Bm = [47, 54, 57, 62, 66]
    G = [43, 50, 54, 57, 62]
    A = [45, 52, 57, 59, 64]
    Em = [40, 47, 54, 55, 59]
    eighth = 60 / 84 / 2

    # 0-5 hinge: near silence, a soft pad and two distant notes (projector carries it)
    place(bed, pad([50, 57, 62], 6.0, 0.16, attack=2.8, release=1.6), 0.8)
    place(pno, pan(piano(81, 4, 0.2, 0.6), 0.3), 2.4)
    place(pno, pan(piano(78, 4, 0.17, 0.6), -0.2), 3.9)

    # 5-11 match: gentle, slightly playful arpeggio; warm bloom at 9.6 s
    for start, ch in [(5.0, D), (6.9, Bm), (8.0, G)]:
        place(bed, pad(ch[1:], 2.4, 0.15, attack=0.6, release=1.2), start - 0.1)
        for k, idx in enumerate([0, 2, 3, 4, 3, 2][: 6 if start < 8 else 3]):
            n = ch[idx] + (12 if k else 0)
            place(pno, pan(piano(n, 2.4, 0.24 if k == 0 else 0.19, 0.85), (k - 2.5) / 6), start + k * eighth)
    place(bed, strings([55, 59, 62, 66], 3.4, 0.32, attack=0.5, release=1.8, cutoff=2400), 9.3)
    for i, n in enumerate([43, 55, 62, 66, 71]):
        place(pno, pan(piano(n, 4.0, 0.33 - i * 0.02, 0.9), (i - 2) * 0.2), 9.6 + i * 0.04)

    # 11-18 instagram: film-strip transition, lighter piano; lift at 15.2, settle at 17
    place(bed, pad(A[1:], 4.4, 0.15, attack=1.2, release=1.4), 11.6)
    for at, n, v in [(11.8, 76, 0.2), (12.5, 73, 0.17), (13.2, 71, 0.18), (13.9, 69, 0.16), (14.5, 73, 0.17)]:
        place(pno, pan(piano(n, 3.0, v, 0.7), 0.15), at)
    for i, n in enumerate([74, 78, 81]):  # the notification lift
        place(pno, pan(piano(n, 2.6, 0.22, 0.95), (i - 1) * 0.3), 15.2 + i * 0.09)
    place(bed, strings([50, 57, 62], 3.0, 0.2, attack=1.0, release=1.6, cutoff=1800), 15.6)
    for i, n in enumerate([50, 57, 62, 66]):  # "WE STARTED TALKING."
        place(pno, pan(piano(n, 3.2, 0.24, 0.85), (i - 1.5) * 0.25), 17.0 + i * 0.05)

    # 18-26 conversations: flowing, warmer eighths
    for start, ch in [(18.4, D), (20.3, Bm), (22.2, G), (24.1, A)]:
        place(bed, pad(ch[1:], 2.6, 0.17, attack=0.8, release=1.2), start - 0.2)
        pattern = [ch[0], ch[2], ch[3], ch[4], ch[3], ch[2], ch[4], ch[3]]
        for k, n in enumerate(pattern):
            v = 0.3 if k == 0 else 0.2 + 0.03 * (k % 2)
            place(pno, pan(piano(n + 12 if k else n, 2.6, v, 0.9), (k - 3.5) / 8), start + k * eighth)
    place(bed, strings([50, 57], 7.6, 0.16, attack=2.5, release=2.0, cutoff=1600), 18.2)
    place(bed, strings([57, 61, 64, 69], 3.0, 0.24, attack=0.8, release=1.6, cutoff=2200), 24.3)  # "PART OF MY DAY."

    # 26-33 her photographs: emotional peak, strings + melody
    for start, ch, mel in [(26.0, Em, [71, 74, 76]), (28.0, G, [74, 78, 79]), (30.0, D, [78, 76, 74]), (32.0, A, [73, 76, 69])]:
        place(bed, strings(ch, 2.6, 0.4, attack=0.9, release=1.4, cutoff=2600), start - 0.1)
        for k, n in enumerate([ch[0], ch[1] + 12, ch[2] + 12, ch[3] + 12]):
            place(pno, pan(piano(n, 2.4, 0.19, 0.85), (k - 1.5) / 4), start + k * eighth * 2)
        for k, n in enumerate(mel):
            place(pno, pan(piano(n + 12, 3.2, 0.32, 0.95), 0.15), start + 0.1 + k * 0.62)
    place(bed, strings([38, 50], 8.0, 0.24, attack=1.5, release=2.0, cutoff=1200), 26.0)

    # 33-40 conclusion: restrained; a gentle note on "AND THAT'S OKAY." (39.27 s)
    place(bed, pad([47, 54, 62], 7.4, 0.15, attack=0.8, release=2.2), 33.4)
    for at, n, v in [(33.8, 74, 0.22), (35.0, 71, 0.18), (36.2, 69, 0.2), (37.4, 71, 0.18)]:
        place(pno, pan(piano(n, 3.5, v, 0.7), 0.0), at)
    place(pno, pan(piano(66, 4.5, 0.28, 0.8), 0.0), 39.27)

    # 40-45 ending: hopeful - Gmaj7 into Dadd9, ringing out
    place(bed, strings([55, 59, 62, 66], 2.4, 0.28, attack=0.8, release=1.3, cutoff=2200), 40.0)
    for i, n in enumerate([43, 54, 62, 66, 71]):
        place(pno, pan(piano(n, 3.0, 0.25, 0.85), (i - 2) * 0.25), 40.1 + i * 0.12)
    place(bed, pad([50, 57, 64, 69], 3.2, 0.19, attack=0.6, release=2.0), 41.6)
    for i, n in enumerate([50, 57, 64, 66, 76]):
        place(pno, pan(piano(n, 2.8, 0.28 - i * 0.02, 0.9), (i - 2) * 0.25), 41.8 + i * 0.1)

    out = reverb(bed + pno, 3.0, 0.38, seed=3, damp=5200)
    tt = np.arange(out.shape[0]) / SR
    fade = np.clip((tt - 0.4) / 1.2, 0, 1) * np.clip((44.4 - tt) / 1.6, 0, 1)
    return out * fade[:, None]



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
    # projector start: motor spins up into a steady 24 fps rattle (3 s)
    sec = 3.0
    ramp = lambda t: np.clip(t / 1.6, 0, 1) ** 0.7  # noqa: E731
    p = projector(sec, lambda t: 2 + 22 * ramp(t), lambda t: 30 + 25 * ramp(t))
    p *= np.clip(t_axis(sec) / 0.15, 0, 1)
    write(out / "projector-start.wav", pan(p, -0.1) + pan(p * 0.8, 0.1), -3)
    # projector loop (6 s, seamless: whole number of clicks and motor cycles)
    sec = 6.3  # 6.0 s kept (144 clicks) + 0.3 s folded back into the head
    p = projector(sec, lambda t: 24 + 0 * t, lambda t: 55 + 0 * t)
    xf = int(0.3 * SR)
    p[:xf] = p[:xf] * np.linspace(0, 1, xf) + p[-xf:] * np.linspace(1, 0, xf)
    p = p[:-xf]
    write(out / "projector-loop.wav", p, -3)
    # projector stop: winds down to silence (2.5 s)
    sec = 2.5
    down = lambda t: np.clip(1 - t / 2.0, 0, 1) ** 1.6  # noqa: E731
    p = projector(sec, lambda t: 24 * down(t) + 0.01, lambda t: 55 * down(t) + 0.1)
    p *= np.clip((sec - t_axis(sec)) / 0.6, 0, 1)
    write(out / "projector-stop.wav", p, -3)
    # film reel rotation (2 s): slower, heavier rattle
    sec = 2.0
    r = sprocket_clicks(sec, lambda t: 9 + 3 * np.sin(t * 3), 400) + bandpass(noise(sec), 150, 600) * 0.15
    r *= env_adsr(len(r), 0.3, 0.2, 0.9, 0.6, 0.9)
    write(out / "film-reel.wav", pan(r, 0.2), -6)
    # film strip slide (1.4 s): rising-falling filtered noise + fast sprocket ticks
    sec = 1.4
    tt = t_axis(sec)
    sw = bandpass(noise(sec), 800, 4000) * np.sin(np.pi * tt / sec) ** 2
    ticks = sprocket_clicks(sec, lambda t: 30 * np.sin(np.pi * t / sec) + 2, 1500) * 0.5
    s = sw * 0.6 + ticks
    write(out / "film-slide.wav", np.stack([s * np.linspace(1, 0.4, len(s)), s * np.linspace(0.4, 1, len(s))], 1), -4)
    # camera shutter: two mechanical clicks
    sec = 0.32
    sh = np.zeros(int(sec * SR))
    for at, g in ((0.0, 1.0), (0.11, 0.7)):
        c = bandpass(noise(0.05), 900, 7000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 120) * g
        place(sh, c, at)
    write(out / "shutter.wav", sh, -3)
    # notification: soft two-tone glass ping
    sec = 1.4
    tt = t_axis(sec)
    n = np.zeros_like(tt)
    for at, f in ((0.0, 1318.5), (0.09, 1975.5)):
        m = tt >= at
        x = tt[m] - at
        n[m] += (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 12)) * np.exp(-x * 4.5)
    write(out / "notification.wav", reverb(n * np.minimum(1, tt / 0.003), 1.2, 0.3, seed=5), -1)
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
    # paper movement (1.2 s): crinkly bandpassed noise
    sec = 1.2
    tt = t_axis(sec)
    am = np.abs(lowpass(noise(sec), 18)) * 6
    pp = bandpass(noise(sec), 1500, 8000) * am * np.sin(np.pi * tt / sec)
    write(out / "paper.wav", pan(pp, -0.2), -4)
    # page turn (0.9 s): swish sweeping high to low
    sec = 0.9
    tt = t_axis(sec)
    lo = bandpass(noise(sec), 400, 2500)
    hi = bandpass(noise(sec), 2500, 9000)
    k = tt / sec
    pt = (hi * (1 - k) + lo * k) * np.sin(np.pi * k) ** 1.5
    pt += bandpass(noise(sec), 2000, 8000) * np.exp(-((tt - 0.7) ** 2) / 0.001) * 0.6  # page flap
    write(out / "page-turn.wav", np.stack([pt * (1 - 0.5 * k), pt * (0.5 + 0.5 * k)], 1), -4)
    # film burn (1.8 s): crackle + rising airy whoosh
    sec = 1.8
    tt = t_axis(sec)
    air = bandpass(noise(sec), 300, 3000) * (tt / sec) ** 1.5 * np.clip((sec - tt) / 0.5, 0, 1)
    crack = np.zeros_like(tt)
    for _ in range(140):
        at = rng.random() * sec * 0.95
        c = noise(0.004) * np.exp(-np.arange(int(0.004 * SR)) / SR * 900) * rng.random()
        place(crack, c, at)
    crack = highpass(crack, 1500) * (0.3 + tt / sec)
    write(out / "film-burn.wav", pan(air * 0.8 + crack * 1.4, 0) + pan(crack * 0.5, 0.6), -4)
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
    # message pop: short rounded bubble (0.25 s)
    x = t_axis(0.25)
    f = 620 + 380 * np.exp(-x * 40)
    mp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 22) * np.minimum(1, x / 0.004)
    write(out / "message-pop.wav", mp, -5)
    # click: tiny interface click (0.05 s)
    x = t_axis(0.05)
    write(out / "click.wav", bandpass(noise(0.05), 1500, 6000) * np.exp(-x * 260), -6)

    # card swoosh: low airy movement for the profile card (0.9 s)
    sec = 0.9
    tt = t_axis(sec)
    cs = lowpass(noise(sec), 1400) * np.sin(np.pi * tt / sec) ** 1.5 + np.sin(2 * np.pi * 70 * tt) * np.exp(-((tt - 0.55) ** 2) / 0.01) * 0.3
    write(out / "card-swoosh.wav", pan(cs, 0), -5)
    # scroll: soft airy swipe (0.7 s)
    sec = 0.7
    tt = t_axis(sec)
    sc = bandpass(noise(sec), 1500, 7000) * np.sin(np.pi * tt / sec) ** 2
    write(out / "scroll.wav", np.stack([sc * np.linspace(0.6, 1, len(sc)), sc * np.linspace(1, 0.6, len(sc))], 1), -8)
    # match chime: warm, gentle piano-and-bell arpeggio (2.4 s)
    sec = 2.4
    mc = np.zeros(int(sec * SR))
    for i, n in enumerate([74, 78, 81, 86]):
        place(mc, piano(n, sec - i * 0.08, 0.45 - i * 0.05, 0.9), i * 0.08)
    tt = t_axis(sec)
    bell = np.sin(2 * np.pi * midi(86) * tt) * np.exp(-tt * 2.2) + 0.3 * np.sin(2 * np.pi * midi(86) * 2.76 * tt) * np.exp(-tt * 6)
    place(mc, bell * 0.12 * np.minimum(1, tt / 0.004), 0.24)
    write(out / "match-chime.wav", reverb(mc, 2.2, 0.38, seed=23, damp=5000), -3)


if __name__ == "__main__":
    print("score:")
    write(ROOT / "music" / "score.wav", score(), -1.5)
    sfx()
