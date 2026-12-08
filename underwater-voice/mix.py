"""ナレーション・BGM・効果音を timeline.js に合わせて混ぜて mix.wav を作る（みずの なかの こえ）。"""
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
BGM_PRESET, BGM_SEED = 'pluck', 3289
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
def blub(f0=420, amp=0.10):
    # あわの「ぽこ」
    t = np.arange(int(0.09 * SR)) / SR; f = f0 * (1 + 1.4 * t / 0.09)
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.09) ** 2
def blubs(t0, t1, dt=0.2, amp=0.10):
    k = 0; t = t0
    while t < t1:
        add(sfx, t, blub(360 + 260 * ((k * 7) % 5) / 4, amp)); k += 1; t += dt * (0.7 + 0.6 * ((k * 13) % 7) / 6)
def thud(amp=0.45):
    t = np.arange(int(0.3 * SR)) / SR; f = 150 * np.exp(-t * 9) + 55
    return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 13)
def buzz(dur, f=220, amp=0.07, am=22):
    # せいたいの「ブルブル」
    t = np.arange(int(dur * SR)) / SR; e = np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.4)
    y = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 2, 3, 4))
    return amp * e * y * (0.6 + 0.4 * np.sin(2 * np.pi * am * t))
def engine(dur, amp=0.10):
    # ふねの エンジン「ブルルル」
    t = np.arange(int(dur * SR)) / SR; e = np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.5)
    y = np.sin(2 * np.pi * 70 * t) + 0.6 * np.sin(2 * np.pi * 140 * t) + 0.3 * np.sin(2 * np.pi * 210 * t)
    return amp * e * y * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 13 * t)))
def pong(f=880, amp=0.07): return mallet(f, 0.4, amp)
# つかみ：もぐる → 「おーい」→ ぶくぶく → かおを 出す → 題名
add(sfx, cue('hook', 0, 0.3), swell(1.6, 0.10))
To = cueE('hook', 0, -1.3)
add(sfx, To, popfx()); blubs(To + 0.3, cue('hook', 2, -1.3), 0.17, 0.11)
add(sfx, cue('hook', 1, 0.7), popfx()); add(sfx, cue('hook', 1, 1.5), popfx())
add(sfx, cue('hook', 2, -1.2), swell(1.2, 0.10)); add(sfx, cue('hook', 3, 1.6), popfx())
add(sfx, cueE('hook', 3, 0.6), chime(1568, 0.14)); add(sfx, cueE('hook', 3, 0.75), chime(2093, 0.1))
for k in range(1, 4): add(sfx, cue('guess', k, -0.2), popfx())
for k in range(3): add(sfx, cueE('guess', 3, 0.3 + k), tick())
add(sfx, cueE('guess', 3, 3.3), chime(1760, 0.12))
# こえ：はい → せいたい → ブルブル
add(sfx, cue('voice', 0, 1.0), popfx()); add(sfx, cue('voice', 0, 2.6), popfx())
add(sfx, cue('voice', 1, 2.2), popfx()); add(sfx, cue('voice', 1, 2.6), chime(1318.5, 0.1)); add(sfx, cue('voice', 1, 3.6), popfx())
add(sfx, cue('voice', 2, 0.5), buzz(cueE('voice', 2) - cue('voice', 2) + 1.2)); add(sfx, cue('voice', 2, 0.9), popfx())
add(sfx, cue('voice', 2, 3.6), popfx()); add(sfx, cueE('voice', 2, 0.3), chime(1568, 0.1))
# あわ
add(sfx, SC['bubbles'][0] + 0.3, popfx()); add(sfx, cue('bubbles', 0, 1.2), popfx()); add(sfx, cue('bubbles', 0, 2.2), popfx())
add(sfx, cue('bubbles', 1, -0.5), popfx()); blubs(cue('bubbles', 1, -0.1), cue('bubbles', -1, -0.4), 0.2, 0.10)
add(sfx, cue('bubbles', 1, 2.6), popfx()); add(sfx, cue('bubbles', 1, 3.6), chime(1318.5, 0.08))
# さかいめ：くちの なかは くうき → ともだちへ → はねかえる → 1000の うち 1 → かるい くうきと おもい みず
blubs(SC['boundary'][0] + 0.3, cue('boundary', 1, -0.4), 0.34, 0.08)
add(sfx, cue('boundary', 0, 0.5), popfx()); add(sfx, cue('boundary', 1, 1.4), popfx())
for k in range(5): add(sfx, cue('boundary', 2, 0.5 + k * 0.25), pluck(880 + 110 * k, 0.18, 0.04, 0.8))
add(sfx, cue('boundary', 2, 1.6), popfx()); add(sfx, cue('boundary', 2, 3.2), chime(1175, 0.09))
T0 = cue('boundary', 3, 0.5) + 850 / 400
for k in range(14): add(sfx, T0 + k * 0.225, pong(784 if k % 2 == 0 else 659, 0.07 * max(0.35, 1 - k * 0.06)))
add(sfx, cue('boundary', 3, 1.8), popfx()); add(sfx, cue('boundary', 3, 4.4), popfx()); add(sfx, cue('boundary', 3, 5.6), popfx())
add(sfx, cue('boundary', 4), popfx())
for k in range(9): add(sfx, cue('boundary', 4, 0.9 + k * 0.2), pluck(1320 + 60 * k, 0.12, 0.03, 0.8))
add(sfx, cue('boundary', 4, 2.9), chime(2093, 0.12))
add(sfx, cue('boundary', 6, -0.1), popfx())
tb = cue('boundary', 6, 0.4) + 2.4 * 0.45
while tb < cue('boundary', -1, -0.5): add(sfx, tb, thud(0.4)); add(sfx, tb + 0.02, pong(523, 0.06)); tb += 2.4
add(sfx, cue('boundary', 6, 2.0), popfx()); add(sfx, cue('boundary', 6, 3.2), popfx()); add(sfx, cue('boundary', 7, 2.2), chime(1318.5, 0.1))
# みず：どっちむきも はねかえる → はやさくらべ → ふねの おと → まとめ
T1 = cue('water', 0, 0.8); add(sfx, T1 + 0.8, pong(659, 0.09)); add(sfx, T1 + 2.2, popfx())
T2 = cue('water', 1, 2.4); add(sfx, T2 + 0.95, pong(784, 0.09)); add(sfx, T2 + 2.2, popfx()); add(sfx, T2 + 3.4, popfx()); add(sfx, T2 + 3.6, popfx())
add(sfx, cue('water', 2, 0.2), popfx()); Tn = cueE('water', 2, -1.5)
add(sfx, Tn, crack(0.15, 0.15)); add(sfx, Tn + 0.3, chime(1175, 0.1))
add(sfx, cue('water', 3), popfx()); Ts = cue('water', 3, 0.6)
add(sfx, Ts, swell(2.2, 0.10))
for k in range(11): add(sfx, Ts + k * 0.2, pluck(660 + 55 * k, 0.14, 0.03, 0.8))
add(sfx, Ts + 2.3, chime(1568, 0.1)); add(sfx, Ts + 2.9, chime(2093, 0.12))
add(sfx, cue('water', 4, 0.6), engine(4.6, 0.10)); add(sfx, cue('water', 4, 1.8), popfx()); add(sfx, cue('water', 4, 3.4), chime(1568, 0.1))
add(sfx, cue('water', 6, 0.2), popfx()); add(sfx, cue('water', 6, 1.2), crack(0.12, 0.12)); add(sfx, cue('water', 6, 3.0), popfx()); add(sfx, cue('water', 6, 3.6), chime(1568, 0.1))
# みみ：ふねの おと → わた（ちいさく なる）→ 手の あいず
add(sfx, SC['ear'][0] + 0.5, engine(cue('ear', 0, 3.4) - SC['ear'][0] - 0.3, 0.10))
add(sfx, cue('ear', 0, 3.4), popfx()); add(sfx, cue('ear', 0, 3.5), engine(cue('ear', 1, -0.6) - cue('ear', 0, 3.5), 0.03))
add(sfx, cue('ear', 0, 5.2), popfx())
add(sfx, cue('ear', 1, 0.2), chime(1318.5, 0.1)); add(sfx, cue('ear', 1, 1.6), popfx()); add(sfx, cue('ear', 2, 0.4), popfx())
for k, m in enumerate([72, 76, 79]): add(sfx, cue('ear', 2, 1.6 + k * 0.18), mallet(note_hz(m), 0.5, 0.10))
blubs(cue('ear', 1, 0.6), cue('ear', -1, -0.6), 1.0, 0.06)
# 正解と みてみよう
add(sfx, cue('look', 0, 1.2), chime(1568, 0.14)); add(sfx, cue('look', 0, 1.35), chime(1976, 0.12)); add(sfx, cue('look', 0, 1.5), chime(2349, 0.1))
add(sfx, cue('look', 0, 2.6), popfx()); add(sfx, cue('look', 0, 4.2), popfx())
for k in range(1, 5): add(sfx, cue('look', k), popfx())
add(sfx, cue('look', 2, 0.4), popfx()); add(sfx, cue('look', 3, 0.5), swell(1.0, 0.08)); add(sfx, cue('look', 3, 3.0), popfx())
add(sfx, cue('look', 4, 1.6), crack(0.15, 0.15)); add(sfx, cue('look', 4, 4.4), chime(1568, 0.1))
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
