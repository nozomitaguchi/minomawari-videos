"""ショートの音：本編 escalator のナレーション行＋BGM（本編と同じ march）＋効果音 → mix.wav"""
import json, re, wave, pathlib, sys
import numpy as np
here = pathlib.Path(__file__).parent
ROOT = here.parent.parent
sys.path.insert(0, str(ROOT)); import bgm
TL = json.loads(re.sub(r'^window.TL = |;\s*$', '', open(here / 'timeline.js').read()))
SR = 44100; TOTAL = TL['total']; N = int(TOTAL * SR) + SR
starts = np.cumsum([0] + [s['dur'] for s in TL['scenes'][:-1]])
SC = {s['id']: (st, s) for st, s in zip(starts, TL['scenes'])}
def readwav(p):
    w = wave.open(str(p)); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; w.close()
    if sr != SR: a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    return a
def add(buf, start, y):
    i = int(start * SR); j = min(N, i + len(y))
    if 0 <= i < N: buf[i:j] += y[:j - i]
voice = np.zeros(N); speech = np.zeros(N); sfx = np.zeros(N)
for sid, (st, s) in SC.items():
    for l in s['lines']:
        if l['who'] != 'N': continue
        y = readwav(ROOT / 'escalator' / 'lines' / l['file']); add(voice, st + l['start'], y)
        i = int((st + l['start']) * SR); speech[max(0, i - int(0.15 * SR)):i + len(y) + int(0.25 * SR)] = 1
mus = bgm.render('march', 4567, N, SR, 0.0, TOTAL + 2)
def smooth(x, sec):
    c = np.concatenate([[0], np.cumsum(x)]); h = int(sec * SR / 2); i = np.arange(len(x))
    lo = np.clip(i - h, 0, len(x)); hi = np.clip(i + h, 0, len(x)); return (c[hi] - c[lo]) / np.maximum(hi - lo, 1)
end_i = int(TOTAL * SR)
fade = np.ones(N); fl = int(1.2 * SR); fade[end_i - fl:end_i] = np.linspace(1, 0, fl); fade[end_i:] = 0
mus *= smooth(1 - 0.6 * speech, 0.35) * fade
def note_hz(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, dur, amp, bright=0.35):
    t = np.arange(int(dur * SR)) / SR; env = np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
    return amp * env * (np.sin(2 * np.pi * f * t) + bright * np.sin(4 * np.pi * f * t) * np.exp(-t * 6))
def chime(f=1568, amp=0.18):
    y = pluck(f, 1.5, amp, 0.6); z = pluck(f * 1.5, 1.2, amp * 0.5, 0.3); y[:len(z)] += z; return y
def popfx():
    t = np.arange(int(0.12 * SR)) / SR; f = 500 + 2200 * t / 0.12
    return 0.16 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25)
def blip(f0):
    t = np.arange(int(0.18 * SR)) / SR; f = f0 * (1 + 0.6 * np.exp(-t * 30))
    return 0.22 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * np.minimum(1, t / 0.003)
def cue(sid, k, off=0.0): st, s = SC[sid]; return st + s['lines'][k]['start'] + off
add(sfx, cue('hook', 0, 1.6), popfx()); add(sfx, cue('hook', 1, 1.4), popfx())
add(sfx, cue('loop', 0, 1.6), popfx()); add(sfx, cue('loop', 1, 1.6), chime(1760, 0.1))
add(sfx, cue('return', 0, 1.4), chime(1568, 0.1)); add(sfx, cue('return', 1, 0.8), popfx()); add(sfx, cue('return', 2, 1.2), chime(2093, 0.1))
o = SC['outro'][0]; add(sfx, o + 0.15, popfx()); add(sfx, o + 0.8, chime(1568, 0.14)); add(sfx, o + 0.95, chime(2093, 0.1)); add(sfx, o + 1.5, popfx())
for sid, (st, s_) in SC.items():
    for l in s_['lines']:
        if l['who'] != 'N': add(sfx, st + l['start'], blip({'S': 988, 'B': 784, 'K': 660}[l['who']]))
bed = np.tanh((mus * 0.9 + sfx * 0.8) * 1.1) / np.tanh(1.1); bed = bed / (np.abs(bed).max() + 1e-9) * 0.22
vox = voice / (np.abs(voice).max() + 1e-9) * 0.8
m = (bed + vox)[:end_i]; m = m / max(1.0, np.abs(m).max() / 0.95)
with wave.open(str(here / 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([m, m], 1) * 32767).astype('<i2').tobytes())
print('ok', TOTAL)
