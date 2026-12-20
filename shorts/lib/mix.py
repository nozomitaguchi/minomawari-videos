"""ショートの音（本編のナレーション行＋本編と同じBGM＋効果音）→ mix.wav。 python3 shorts/lib/mix.py shorts/<名前>"""
import json, re, wave, pathlib, sys
import numpy as np
d = pathlib.Path(sys.argv[1]).resolve(); ROOT = d.parent.parent
sys.path.insert(0, str(ROOT)); import bgm
cfg = json.load(open(d / 'short.json')); SRC = ROOT / cfg['src']
_m = re.search(r"BGM_PRESET, BGM_SEED = '(\w+)', (\d+)", (SRC / 'mix.py').read_text())
preset, seed = _m.groups() if _m else cfg['bgm']  # 古い本編（BGM_PRESET がない）は short.json の "bgm": ["曲調", 番号]
TL = json.loads(re.sub(r'^window.TL = |;\s*$', '', open(d / 'timeline.js').read()))
SR = 44100; TOTAL = TL['total']; N = int(TOTAL * SR) + SR
starts = np.cumsum([0] + [s['dur'] for s in TL['scenes'][:-1]])
def readwav(p):
    w = wave.open(str(p)); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; w.close()
    if sr != SR: a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    return a
def add(buf, start, y):
    i = int(start * SR); j = min(N, i + len(y))
    if 0 <= i < N: buf[i:j] += y[:j - i]
def pluck(f, dur, amp, bright=0.35):
    t = np.arange(int(dur * SR)) / SR; env = np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
    return amp * env * (np.sin(2 * np.pi * f * t) + bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 6))
def chime(f=1568, amp=0.18):
    y = pluck(f, 1.5, amp, 0.6); z = pluck(f * 1.5, 1.2, amp * 0.5, 0.3); y[:len(z)] += z; return y
def popfx():
    t = np.arange(int(0.12 * SR)) / SR; f = 500 + 2200 * t / 0.12
    return 0.16 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25)
def whoosh():
    t = np.arange(int(0.35 * SR)) / SR; n = np.random.default_rng(3).standard_normal(len(t))
    n = np.convolve(n, np.ones(30) / 30, 'same'); return 0.25 * n * np.sin(np.pi * t / 0.35) ** 2
voice = np.zeros(N); speech = np.zeros(N); sfx = np.zeros(N)
for st, s in zip(starts, TL['scenes']):
    if st > 0: add(sfx, st - 0.12, whoosh())
    for l in s['lines']:
        if l['who'] == 'N':
            y = readwav(SRC / 'lines' / l['file']); add(voice, st + l['start'], y)
            i = int((st + l['start']) * SR); speech[max(0, i - int(0.15 * SR)):i + len(y) + int(0.25 * SR)] = 1
        elif l['who'] in 'SBK': add(sfx, st + l['start'], popfx())
o = starts[-1]; add(sfx, o + 0.15, popfx()); add(sfx, o + 0.7, chime(1568, 0.14)); add(sfx, o + 0.85, chime(2093, 0.1)); add(sfx, o + 1.5, popfx())
mus = bgm.render(preset, int(seed), N, SR, 0.0, TOTAL + 2)
def smooth(x, sec):
    c = np.concatenate([[0], np.cumsum(x)]); h = int(sec * SR / 2); i = np.arange(len(x))
    lo = np.clip(i - h, 0, len(x)); hi = np.clip(i + h, 0, len(x)); return (c[hi] - c[lo]) / np.maximum(hi - lo, 1)
end_i = int(TOTAL * SR); fade = np.ones(N); fl = int(1.0 * SR); fade[end_i - fl:end_i] = np.linspace(1, 0, fl); fade[end_i:] = 0
mus *= smooth(1 - 0.6 * speech, 0.35) * fade
bed = np.tanh((mus * 0.9 + sfx * 0.8) * 1.1) / np.tanh(1.1); bed = bed / (np.abs(bed).max() + 1e-9) * 0.24
vox = voice / (np.abs(voice).max() + 1e-9) * 0.85
m = (bed + vox)[:end_i]; m = m / max(1.0, np.abs(m).max() / 0.95)
with wave.open(str(d / 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([m, m], 1) * 32767).astype('<i2').tobytes())
print('mix ok', TOTAL, preset, seed)
