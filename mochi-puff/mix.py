"""ナレーション・BGM・効果音を timeline.js に合わせて混ぜて mix.wav を作る（おもち）。"""
import json, re, wave, pathlib
import numpy as np
here = pathlib.Path(__file__).parent
TL = json.loads(re.sub(r'^window.TL = |;\s*$', '', open(here / 'timeline.js').read()))
SR = 44100
TOTAL = TL['total']; N = int(TOTAL * SR) + SR
starts = np.cumsum([0] + [s['dur'] for s in TL['scenes'][:-1]])
SC = {s['id']: (st, s) for st, s in zip(starts, TL['scenes'])}

def readwav(p):
    w = wave.open(str(p)); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768; w.close()
    if sr != SR: a = np.interp(np.arange(0, len(a), sr / SR), np.arange(len(a)), a)
    return a

voice = np.zeros(N); speech = np.zeros(N)
for sid, (st, s) in SC.items():
    for l in s['lines']:
        if l['who'] != 'N': continue  # キャラクターは吹き出しだけ（声なし）
        f = here / 'lines' / l['file']
        if not f.exists():  # ナレーションがまだない（下書き）：声は入れず、BGM を下げる区間だけ作る
            i = int((st + l['start']) * SR); j = min(N, int((st + l['end']) * SR))
            speech[max(0, i - int(0.15 * SR)):j + int(0.25 * SR)] = 1; continue
        y = readwav(f)
        gain = 1.0 if l['who'] == 'N' else 1.08
        i = int((st + l['start']) * SR); j = min(N, i + len(y))
        voice[i:j] += gain * y[:j - i]
        a0 = max(0, i - int(0.15 * SR)); speech[a0:j + int(0.25 * SR)] = 1

# ---- BGM（music.py と同じ作り） ----
def note_hz(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, dur, amp, bright=0.35):
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
    y = np.sin(2 * np.pi * f * t) + bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 6) + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t * 9)
    return amp * env * y
def add(buf, start, y):
    i = int(start * SR); j = min(N, i + len(y))
    if 0 <= i < N: buf[i:j] += y[:j - i]
mus = np.zeros(N); sfx = np.zeros(N)
IDENT = TL['scenes'][0]['dur']
# BGM：動画ごとに変える（bgm.py の PRESETS から選ぶ。SEED でメロディが変わる）
import sys; sys.path.insert(0, str(here.parent)); import bgm
BGM_PRESET, BGM_SEED = 'musicbox', 3579
rng = np.random.default_rng(BGM_SEED)  # 効果音のノイズ用
mus += bgm.render(BGM_PRESET, BGM_SEED, N, SR, IDENT, TOTAL)
env = np.ones(N)
# ナレーション中は BGM を下げる
duck = 1 - 0.6 * speech
def smooth(x, sec):
    c = np.concatenate([[0], np.cumsum(x)]); h = int(sec * SR / 2); i = np.arange(len(x))
    lo = np.clip(i - h, 0, len(x)); hi = np.clip(i + h, 0, len(x)); return (c[hi] - c[lo]) / np.maximum(hi - lo, 1)
gainb = smooth(env * duck, 0.35)
fade = np.ones(N); fl = int(3 * SR); end_i = int(TOTAL * SR); fade[end_i - fl:end_i] = np.linspace(1, 0, fl); fade[end_i:] = 0
mus *= gainb * fade

def chime(f=1568, amp=0.18):
    y = pluck(f, 1.5, amp, 0.6); z = pluck(f * 1.5, 1.2, amp * 0.5, 0.3); y[:len(z)] += z; return y
def tick(): return pluck(1200, 0.25, 0.16, 0.2)
def popfx():
    t = np.arange(int(0.12 * SR)) / SR; f = 500 + 2200 * t / 0.12
    return 0.16 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25)
def crack(dur=0.5, amp=0.22):
    t = np.arange(int(dur * SR)) / SR; n = np.diff(rng.standard_normal(len(t)), prepend=0); return amp * n * np.exp(-t * 14)
def shatter():
    y = crack(1.2, 0.18)
    for k in range(8):
        s0 = int((0.05 + 0.12 * k + rng.random() * 0.05) * SR); z = pluck(2600 + rng.random() * 1800, 0.3, 0.05, 0.8); y[s0:s0 + len(z)] += z[:len(y[s0:s0 + len(z)])]
    return y
def mallet(f, dur, amp):
    t = np.arange(int(dur * SR)) / SR
    env = np.exp(-t * 5.5) * np.minimum(1, t / 0.002)
    return amp * env * (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30) + 0.25 * np.sin(2 * np.pi * 2.01 * f * t))
# サウンドロゴ
for k, m in enumerate([67, 69, 72, 74, 76]): add(sfx, 0.5 + 0.15 * k, mallet(note_hz(m), 0.6, 0.22))
for m, a in [(48, 0.22), (60, 0.16), (72, 0.14), (76, 0.12), (79, 0.12), (84, 0.10)]: add(sfx, 1.35, pluck(note_hz(m), 2.6, a, 0.5))
add(sfx, 1.35, chime(2093, 0.12)); add(sfx, 1.5, chime(2637, 0.09)); add(sfx, 1.65, chime(3136, 0.07))
for sid in list(SC)[2:]: add(sfx, SC[sid][0] + 0.05, pluck(1046.5, 1.0, 0.07, 0.6))
def cue(sid, k, off=0.0):
    st, s = SC[sid]; L = s['lines']
    return st + (L[k]['start'] if k >= 0 else s['dur']) + off
def cueE(sid, k, off=0.0):
    st, s = SC[sid]; return st + s['lines'][k]['end'] + off
def swell(dur=2.5, amp=0.10):
    # 夕方になるときのやわらかい和音
    y = np.zeros(int(dur * SR))
    for m in (60, 64, 67, 71):
        t = np.arange(len(y)) / SR; e = np.sin(np.pi * t / dur) ** 2
        y += amp * 0.25 * e * np.sin(2 * np.pi * note_hz(m) * t)
    return y
def dur(sid, k): st, s = SC[sid]; return s['lines'][k]['end'] - s['lines'][k]['start']
def arp(t0, notes=(72, 74, 76, 79, 81, 84), step=0.12, amp=0.10):
    for k, m in enumerate(notes): add(sfx, t0 + k * step, mallet(note_hz(m), 0.5, amp))
def twinkle(t0, n=5, amp=0.05):
    for k in range(n): add(sfx, t0 + k * 0.16, pluck(1760 + 260 * (k % 4), 0.25, amp, 0.8))
def knock(amp=0.16):
    # かちかち：かたい ものを たたく 音
    return pluck(1900, 0.09, amp, 0.2) + 0.5 * pluck(2850, 0.09, amp, 0.1)
def thump(amp=0.3):
    # ペッタン：きねで つく 音
    t = np.arange(int(0.28 * SR)) / SR; f = 150 * np.exp(-t * 9) + 55
    y = amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16)
    n = rng.standard_normal(len(t)); n = n - smooth(n, 0.002); return y + 0.05 * n / (np.abs(n).max() + 1e-9) * np.exp(-t * 40)
def rise(d=2.0, f0=260, f1=780, amp=0.07):
    # ぷくーっ：だんだん 高くなる 音
    t = np.arange(int(d * SR)) / SR; f = f0 * (f1 / f0) ** (t / d)
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.7 * (1 + 0.25 * np.sin(2 * np.pi * 6 * t))
def stretch(d=1.2, amp=0.07):
    # のびーる
    t = np.arange(int(d * SR)) / SR; f = 330 + 260 * (t / d) ** 2
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * (1 + 0.3 * np.sin(2 * np.pi * 9 * t))
# つかみ：かちかち → トースターで ぷくーっ
add(sfx, cue('hook', 0, 0.7), knock()); add(sfx, cue('hook', 0, 0.9), knock(0.13)); add(sfx, cue('hook', 0, 0.75), popfx())
d1 = dur('hook', 1)
add(sfx, cue('hook', 1, 0.2), tick()); add(sfx, cue('hook', 1, d1 * 0.4), popfx())
add(sfx, cue('hook', 1, d1 * 0.4), rise(d1 * 0.6 + 1.2, 240, 760)); add(sfx, cue('hook', 1, d1 * 0.75), popfx())
add(sfx, cue('hook', 3, 0.6), popfx())
add(sfx, cueE('hook', 3, 0.6), chime(1568, 0.14)); add(sfx, cueE('hook', 3, 0.75), chime(2093, 0.1))
# 予想
for k in range(1, 4): add(sfx, cue('guess', k, -0.2), popfx())
for k in range(3): add(sfx, cueE('guess', 3, 0.3 + k), tick())
add(sfx, cueE('guess', 3, 3.3), chime(1760, 0.12))
# つくりかた：もちごめ → むす → つく（ペッタン）→ おもち
d0 = dur('make', 0); stU = cue('make', 0, d0 * 0.6)
add(sfx, cue('make', 0, 0.2), popfx()); add(sfx, cue('make', 0, d0 * 0.42), popfx()); add(sfx, stU, popfx())
k = 1
while stU + 0.5 + k * 1.36 < cue('make', 1, -0.6): add(sfx, stU + 0.5 + k * 1.36, thump()); k += 1
add(sfx, cue('make', 0, d0 * 0.84), chime(1568, 0.08))
add(sfx, cue('make', 1, 0.2), popfx()); add(sfx, cue('make', 1, 0.9), tick())
d2 = dur('make', 2)
add(sfx, cue('make', 2, 0.1), popfx()); add(sfx, cue('make', 2, d2 * 0.3), thump(0.22)); add(sfx, cue('make', 2, d2 * 0.3 + 0.9), thump(0.22))
arp(cue('make', 2, d2 * 0.55), notes=(72, 76, 79, 84), step=0.14, amp=0.07); add(sfx, cue('make', 2, d2 * 0.62), popfx())
# つきたて → かちかち → やくと のびーる
d0 = dur('soft', 0)
add(sfx, cue('soft', 0, 0.2), popfx()); add(sfx, cue('soft', 0, d0 * 0.55), knock()); add(sfx, cue('soft', 0, d0 * 0.55 + 0.2), knock(0.13))
d1 = dur('soft', 1)
add(sfx, cue('soft', 1, 0.2), popfx()); add(sfx, cue('soft', 1, 0.3), popfx()); twinkle(cue('soft', 1, d1 * 0.4), 6); add(sfx, cue('soft', 1, d1 * 0.5), tick())
add(sfx, cue('soft', 2, 0.3), stretch(1.3)); add(sfx, cue('soft', 2, 0.5), popfx()); add(sfx, cue('soft', 2, dur('soft', 2) * 0.5), popfx())
# なかの みず → すいじょうき
for k in range(6): add(sfx, cue('steam', 0, 0.3 + k * 0.22), pluck(1320 + 110 * (k % 3), 0.2, 0.05, 0.7))
add(sfx, cue('steam', 0, 0.9), popfx())
d1 = dur('steam', 1)
add(sfx, cue('steam', 1, 0.2), popfx()); twinkle(cue('steam', 1, d1 * 0.3), 10, 0.04); twinkle(cue('steam', 1, d1 * 0.3 + 2.0), 10, 0.04)
add(sfx, cue('steam', 1, d1 * 0.62), popfx()); add(sfx, cue('steam', 1, d1 * 0.7), chime(1568, 0.09))
# やく1700ばい
d0 = dur('big', 0); d1 = dur('big', 1)
add(sfx, cue('big', 0, 0.3), popfx()); add(sfx, cue('big', 0, d0 * 0.35), popfx()); add(sfx, cue('big', 0, d0 * 0.5), rise(d0 * 0.5 + 0.6, 300, 420, 0.045))
add(sfx, cue('big', 1, -0.1), rise(d1 + 0.5, 300, 1100, 0.08))
for m, a in [(60, 0.14), (67, 0.12), (72, 0.12), (76, 0.1), (84, 0.08)]: add(sfx, cue('big', 1, d1 + 0.4), pluck(note_hz(m), 2.0, a, 0.5))
add(sfx, cue('big', 1, d1 + 0.4), chime(2093, 0.12))
# なかから おす・ふうせん・そとがわ
d0 = dur('balloon', 0)
for k in range(4): add(sfx, cue('balloon', 0, d0 * 0.45 + k * 0.45), pluck(196 + 30 * k, 0.3, 0.12, 0.3))
add(sfx, cue('balloon', 0, d0 * 0.5), popfx())
d1 = dur('balloon', 1)
add(sfx, cue('balloon', 1, -0.1), popfx()); add(sfx, cue('balloon', 1, d1 * 0.25), popfx()); add(sfx, cue('balloon', 1, d1 * 0.5), stretch(1.2, 0.06))
d2 = dur('balloon', 2)
add(sfx, cue('balloon', 2, -0.1), popfx()); add(sfx, cue('balloon', 2, 0.2), rise(d2 + 0.8, 260, 620, 0.06)); add(sfx, cue('balloon', 2, 0.4), popfx()); add(sfx, cue('balloon', 2, d2 * 0.6), popfx())
d4 = dur('balloon', 4)
add(sfx, cue('balloon', 4, 0.5), tick()); add(sfx, cue('balloon', 4, d4 * 0.5), popfx()); add(sfx, cue('balloon', 4, d4 * 0.5), rise(d4 * 0.5 + 0.8, 400, 560, 0.04))
# きりこみ
d0 = dur('slit', 0); d2 = dur('slit', 2)
add(sfx, 0.3 + SC['slit'][0], popfx()); add(sfx, cue('slit', 0, d0 * 0.35), tick()); add(sfx, cue('slit', 1, 0.3), chime(1568, 0.1))
add(sfx, cue('slit', 2, -0.2), popfx()); add(sfx, cue('slit', 2, -0.1), popfx()); add(sfx, cue('slit', 2, d2 * 0.3), rise(d2 * 0.7 + 1.0, 260, 700, 0.06))
add(sfx, cue('slit', 2, d2 * 0.75), popfx()); add(sfx, cue('slit', 3, 0.3), pluck(180, 0.3, 0.14, 0.3)); add(sfx, cue('slit', 3, 0.5), popfx())
# 正解・みてみよう・たべる とき
add(sfx, cue('look', 0, 1.2), chime(1568, 0.14)); add(sfx, cue('look', 0, 1.35), chime(1976, 0.12)); add(sfx, cue('look', 0, 1.5), chime(2349, 0.1))
for k in range(3): add(sfx, cue('look', 0, 2.6 + k * 1.3), popfx())
add(sfx, cue('look', 1, -0.2), popfx()); add(sfx, cue('look', 1, 0.1), popfx()); add(sfx, cue('look', 1, dur('look', 1) * 0.55), popfx())
add(sfx, cue('look', 2, 0.1), popfx()); add(sfx, cue('look', 2, dur('look', 2) * 0.45), tick()); add(sfx, cue('look', 2, dur('look', 2) * 0.45 + 0.3), tick())
add(sfx, cue('look', 3, 0.1), tick()); add(sfx, cue('look', 3, 0.3), tick())
add(sfx, cue('look', 4, 0.0), tick()); add(sfx, cue('look', 4, 0.4), popfx())
d5 = dur('look', 5)
for f in (0.0, 0.3, 0.72): add(sfx, cue('look', 5, 0.1 + d5 * f), popfx())
add(sfx, cue('look', 6, 0.1), popfx())
add(sfx, cue('end', -1, -7.2), chime(1046.5, 0.12)); add(sfx, cue('end', -1, -7.0), chime(1568, 0.1))

# 吹き出しが出るときの「ポン」
def blip(f0=880):
    t = np.arange(int(0.18 * SR)) / SR; f = f0 * (1 + 0.6 * np.exp(-t * 30))
    return 0.22 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * np.minimum(1, t / 0.003)
for sid, (st, s_) in SC.items():
    for l in s_['lines']:
        if l['who'] != 'N': add(sfx, st + l['start'], blip({'S': 988, 'B': 784, 'K': 660}[l['who']]))
bed = np.tanh((mus * 0.9 + sfx * 0.8) * 1.1) / np.tanh(1.1)
bed = bed / (np.abs(bed).max() + 1e-9) * 0.22
vox = voice / (np.abs(voice).max() + 1e-9) * 0.8
mixd = (bed + vox)[:end_i]
mixd = mixd / max(1.0, np.abs(mixd).max() / 0.95)
st2 = np.stack([mixd, mixd], 1)
with wave.open(str(here / 'mix.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st2 * 32767).astype('<i2').tobytes())
print('ok', TOTAL)
