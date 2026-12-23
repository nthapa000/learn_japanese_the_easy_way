"""Makes the six short effect sounds from plain tones. Needs numpy and ffmpeg."""
import subprocess
from pathlib import Path
import numpy as np

OUT = Path(__file__).resolve().parents[2] / "content" / "audio" / "fx"
SR = 44100


def tone(hz, sec, start=0.0, vol=0.5, soft=6):
    # a marimba-like note: a sine, a quiet overtone, a quick fade
    t = np.arange(int(SR * sec)) / SR
    y = (np.sin(2 * np.pi * hz * t) + 0.25 * np.sin(2 * np.pi * hz * 4 * t) * np.exp(-30 * t)) * np.exp(-soft * t)
    y[:88] *= np.linspace(0, 1, 88)
    y[-400:] *= np.linspace(1, 0, 400)
    return int(start * SR), y * vol


def mix(*notes):
    y = np.zeros(max(s + len(n) for s, n in notes))
    for s, n in notes:
        y[s:s + len(n)] += n
    return y / max(1, np.abs(y).max() / 0.7)


# notes come from a Japanese five-note scale: D E G A B
FX = {
    "tap": mix(tone(880, 0.07, vol=0.3, soft=40)),
    "right": mix(tone(784, 0.35), tone(1175, 0.45, 0.09)),
    # low and soft on purpose: a miss should not sting
    "wrong": mix(tone(330, 0.3, vol=0.35), tone(294, 0.4, 0.12, 0.35)),
    "lesson": mix(tone(587, 0.4), tone(784, 0.4, 0.12), tone(880, 0.4, 0.24), tone(1175, 0.9, 0.36, soft=4)),
    "streak": mix(tone(587, 0.3), tone(659, 0.3, 0.08), tone(784, 0.3, 0.16), tone(988, 0.3, 0.24), tone(1175, 0.8, 0.32, soft=4)),
    # two wood clappers, as before a play
    "scene": mix(tone(1480, 0.12, vol=0.6, soft=45), tone(1480, 0.2, 0.28, 0.6, soft=35)),
}
OUT.mkdir(parents=True, exist_ok=True)
for n in FX:
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "64k", str(OUT / f"{n}.mp3")],
                   input=(FX[n] * 32767).astype("<i2").tobytes(), check=True)
print(len(FX), "effects in", OUT.name)
