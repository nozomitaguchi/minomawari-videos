"""ナレーション・BGM・効果音を timeline.js に合わせて混ぜて mix.wav を作る（パンの あな）。"""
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
BGM_PRESET, BGM_SEED = 'pluck', 6435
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
def cueF(sid, k, f): return cue(sid, k) + (cueE(sid, k) - cue(sid, k)) * f
def S0(sid): return SC[sid][0]
def SE(sid): return SC[sid][0] + SC[sid][1]['dur']
def glide(f0, f1, dur, amp=0.07):
    t = np.arange(int(dur * SR)) / SR; f = f0 + (f1 - f0) * (t / dur) ** 1.5
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.7
def bub(f=700, amp=0.06):
    # あわの「ぷく」
    t = np.arange(int(0.11 * SR)) / SR; fr = f * (1 + 1.2 * t / 0.11)
    return amp * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 22) * np.minimum(1, t / 0.004)
def pour(dur, amp=0.03):
    # みずを そそぐ おと
    t = np.arange(int(dur * SR)) / SR; n = rng.standard_normal(len(t)); n = np.convolve(n, np.ones(8) / 8, 'same')
    return amp * n * np.sin(np.pi * t / dur) ** 0.6 * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t))
def squish(amp=0.035):
    t = np.arange(int(0.16 * SR)) / SR
    return amp * np.sin(2 * np.pi * (180 - 400 * t) * t) * np.sin(np.pi * t / 0.16)
# つかみ：しょくパン・むしめがね・フランスパン・？・題名
add(sfx, S0('hook') + 0.2, popfx()); add(sfx, cueF('hook', 0, 0.38), glide(500, 1100, 0.4, 0.04)); add(sfx, cueF('hook', 0, 0.55), popfx())
add(sfx, cue('hook', 2), popfx()); add(sfx, cueF('hook', 2, 0.45), popfx())
add(sfx, cueF('hook', 3, 0.4), chime(1318.5, 0.1))
add(sfx, cueE('hook', 3, 0.6), chime(1568, 0.14)); add(sfx, cueE('hook', 3, 0.75), chime(2093, 0.1))
for k in range(1, 4): add(sfx, cue('guess', k, -0.2), popfx())
for k in range(3): add(sfx, cueE('guess', 3, 0.3 + k), tick())
add(sfx, cueE('guess', 3, 3.3), chime(1760, 0.12))
# こねる：みず・こねる・グルテン・くうきの あわ・もう はいらない
Tw0 = cueF('knead', 0, 0.28); Tw1 = cueF('knead', 0, 0.6); Tk = cueF('knead', 0, 0.66); Tstop = cueF('knead', 3, 0.42)
add(sfx, Tw0 + 0.2, pour(max(0.4, Tw1 - Tw0 - 0.3)))
tt = Tk + 0.3
while tt < Tstop: add(sfx, tt, squish()); tt += 3.1416 / 5
add(sfx, cue('knead', 1, -0.3), glide(500, 1100, 0.4, 0.04)); add(sfx, cueF('knead', 1, 0.45), popfx())
for i in range(14): add(sfx, cue('knead', 2, 0.9 + i * 0.3), bub(620 + 60 * (i % 5)))
add(sfx, cue('knead', 3, 0.2), chime(1568, 0.1)); add(sfx, Tstop + 0.5, crack(0.15, 0.12)); add(sfx, Tstop + 0.5, popfx())
# イースト：とうを たべる・ガス・みずへ・いっぱい・あわへ
add(sfx, cue('yeast', 0, 0.2), popfx())
for i in range(4): add(sfx, cue('yeast', 1, 0.4 + i * 0.55 + 0.8), pluck(520 + 40 * i, 0.12, 0.05, 0.4))
E0 = cueF('yeast', 1, 0.55); c3 = cue('yeast', 3); stepW = max(0.3, (c3 - 0.4 - E0) / 14)
for i in range(14): add(sfx, E0 + i * stepW, bub(900 + 70 * (i % 4), 0.045))
add(sfx, cue('yeast', 2, 0.2), popfx())
add(sfx, cueF('yeast', 3, 0.3), chime(1318.5, 0.1)); add(sfx, cueF('yeast', 3, 0.45), popfx())
P0 = cueF('yeast', 3, 0.42)
for j in range(12): add(sfx, P0 + j * 0.42 + 1.9, bub(1100 + 80 * (j % 4), 0.045))
# ふうせん：ふくらむ・イーストの しごと・やく 3ばい
c0 = cue('balloon', 0)
add(sfx, c0 + 0.6, glide(260, 620, max(0.8, cueE('balloon', 0) - c0 - 0.4), 0.035))
add(sfx, c0 + 0.5, popfx()); add(sfx, cueF('balloon', 0, 0.55), popfx())
add(sfx, cue('balloon', 1, 0.3), crack(0.15, 0.1)); add(sfx, cueF('balloon', 1, 0.5), chime(1568, 0.1))
c2 = cue('balloon', 2)
add(sfx, c2 + 0.5, glide(240, 700, max(0.8, cueE('balloon', 2) - c2 - 0.9), 0.04)); add(sfx, cueF('balloon', 2, 0.72), chime(1568, 0.13)); add(sfx, cueF('balloon', 2, 0.72) + 0.15, chime(2093, 0.1))
# オーブン：ふくらむ・60ど・かたまる・ガスが ぬける
c0 = cue('oven', 0); Tset = cueF('oven', 1, 0.3)
add(sfx, c0 + 0.6, glide(300, 560, max(0.8, cueE('oven', 0) - c0 - 0.2), 0.03)); add(sfx, c0 + 0.3, popfx())
add(sfx, cue('oven', 1, -0.3), glide(500, 1100, 0.4, 0.04))
add(sfx, Tset, chime(1760, 0.12)); add(sfx, Tset + 0.8, tick()); add(sfx, Tset + 0.8, popfx())
for i in range(8): add(sfx, cueF('oven', 2, 0.2) + i * 0.22, bub(1500 - 90 * i, 0.03))
add(sfx, cue('oven', 2, 0.3), chime(1568, 0.1))
# かたち：4つの だん・のばす・フランスパン
add(sfx, S0('shape') + 0.2, popfx()); add(sfx, cueF('shape', 0, 0.3), popfx())
for f in (0.3, 0.48, 0.62, 0.8): add(sfx, cueF('shape', 1, f) - 0.3, popfx())
c2 = cue('shape', 2)
add(sfx, c2 + 0.8, glide(520, 300, max(0.6, cueE('shape', 2) - c2 - 1.0), 0.03))
for i in range(4): add(sfx, c2 + 1.2 + i * 0.5, bub(900 + 100 * i, 0.04))
add(sfx, cue('shape', 3, -0.1), popfx()); add(sfx, cueF('shape', 3, 0.1), popfx()); add(sfx, cueF('shape', 3, 0.3), popfx()); add(sfx, cueF('shape', 3, 0.62), chime(1568, 0.09))
# こたえ と みてみよう
add(sfx, cue('look', 0, 1.2), chime(1568, 0.14)); add(sfx, cue('look', 0, 1.35), chime(1976, 0.12)); add(sfx, cue('look', 0, 1.5), chime(2349, 0.1))
for k in range(1, 6): add(sfx, cue('look', k), popfx())
for k in range(3, 6): add(sfx, cue('look', k, 0.45), crack(0.15, 0.1))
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
