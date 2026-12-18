"""ナレーション・BGM・効果音を timeline.js に合わせて混ぜて mix.wav を作る（ごみ収集車）。"""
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
BGM_PRESET, BGM_SEED = 'march', 7882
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
def cueF(sid, k, f, off=0.0):
    st, s = SC[sid]; L = s['lines'][k]; return st + L['start'] + (L['end'] - L['start']) * f + off
def whoosh(dur=0.9, amp=0.06):
    t = np.arange(int(dur * SR)) / SR; n = smooth(rng.standard_normal(len(t)), 0.0015)
    return amp * n / (np.abs(n).max() + 1e-9) * np.sin(np.pi * t / dur) ** 2
def thud(amp=0.14, f=110):
    t = np.arange(int(0.22 * SR)) / SR; return amp * np.sin(2 * np.pi * f * t * (1 - 0.8 * t)) * np.exp(-t * 16)
def motor(dur=1.2, amp=0.035, f0=140, f1=190):
    # ウィーン（いたを うごかす おと）
    t = np.arange(int(dur * SR)) / SR; f = f0 + (f1 - f0) * t / dur; ph = 2 * np.pi * np.cumsum(f) / SR
    return amp * (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.sin(np.pi * t / dur) ** 0.7
def crunch(amp=0.1):
    # ぎゅっ（つぶす おと）
    y = crack(0.4, amp); z = thud(amp * 0.9, 90); y[:len(z)] += z; return y
def rumble(dur=2.0, amp=0.05):
    t = np.arange(int(dur * SR)) / SR; n = smooth(rng.standard_normal(len(t)), 0.006)
    return amp * (n / (np.abs(n).max() + 1e-9) + 0.5 * np.sin(2 * np.pi * 62 * t)) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.4)
def sc_t(sid, t): return SC[sid][0] + t
# hook：くるまが くる → ポイッ ポイッ（scenes2.js の tT・per・REL と同じ）
h0 = SC['hook'][0]; hl = SC['hook'][1]['lines']
add(sfx, h0 + 0.1, rumble(1.7, 0.06)); add(sfx, h0 + 1.55, thud(0.08, 140))
tT = max(hl[0]['start'] + 0.3, 1.8); per = 0.66; REL = 0.32; nMax = int((hl[3]['start'] - 0.2 - tT) // per)
for k in range(nMax):
    add(sfx, h0 + tT + (k + REL) * per, popfx() * 0.6); add(sfx, h0 + tT + (k + REL) * per + 0.48, thud(0.05, 170))
add(sfx, cue('hook', 2, 0.2), popfx()); add(sfx, cueF('hook', 2, 0.5), popfx())
add(sfx, cue('hook', 3, 0.8), chime(1318.5, 0.1)); add(sfx, cue('hook', 3, 1.2), popfx())
add(sfx, cueE('hook', 3, 0.6), chime(1568, 0.14)); add(sfx, cueE('hook', 3, 0.75), chime(2093, 0.1)); add(sfx, cueE('hook', 3, 2.1), rumble(3.0, 0.03))
for k in range(1, 4): add(sfx, cue('guess', k, -0.2), popfx())
for k in range(3): add(sfx, cueE('guess', 3, 0.3 + k), tick())
add(sfx, cueE('guess', 3, 3.3), chime(1760, 0.12))
# parts：なまえ → ちいさい・おおきい → なかを みせて おくりこむ
for tt in [cueF('parts', 0, 0.1), cueF('parts', 0, 0.3), cueF('parts', 0, 0.72), cue('parts', 1, 0.1), cueF('parts', 1, 0.4)]: add(sfx, tt, popfx())
add(sfx, cue('parts', 2, -0.3), whoosh(0.8, 0.06)); add(sfx, cue('parts', 2, 0.4), popfx())
def press_cycle(t0, Tc, amp=1.0):
    add(sfx, t0 + 0.12 * Tc, motor(0.28 * Tc, 0.03 * amp, 190, 130)); add(sfx, t0 + 0.42 * Tc, motor(0.24 * Tc, 0.035 * amp, 120, 170))
    add(sfx, t0 + 0.55 * Tc, crunch(0.09 * amp)); add(sfx, t0 + 0.68 * Tc, motor(0.24 * Tc, 0.03 * amp, 130, 200))
pt0 = cue('parts', 2, 0.5)
for k in range(5):
    if pt0 + (k + 1) * 2.6 < SC['parts'][0] + SC['parts'][1]['dur']: press_cycle(pt0 + k * 2.6, 2.6, 0.8)
# press：2つの うごかしかた
add(sfx, cue('press', 0, 0.5), popfx()); tC = cueF('press', 0, 0.55); add(sfx, tC - 0.3, whoosh(0.7, 0.06)); add(sfx, tC + 0.2, popfx()); add(sfx, tC + 0.5, popfx())
c1p, c2p, e2p = cue('press', 1), cue('press', 2), cueE('press', 2)
k = 0
while c1p + (k + 1) * 3.6 < c2p + 0.4:
    add(sfx, c1p + k * 3.6 + 0.3, motor(1.6, 0.03, 150, 170)); add(sfx, c1p + (k + 0.6) * 3.6, thud(0.08, 150)); k += 1
add(sfx, cueF('press', 1, 0.2), popfx()); add(sfx, cueF('press', 1, 0.55), popfx())
k = 0
while c2p + (k + 1) * 3.8 < SC['press'][0] + SC['press'][1]['dur']:
    press_cycle(c2p + k * 3.8, 3.8); k += 1
for f in (0.3, 0.5, 0.68): add(sfx, cueF('press', 2, f), popfx())
# squeeze：1かいごとに ぎゅっ（scenes2.js の SQ と同じ）
s0 = SC['squeeze'][0] + 0.6
for k in range(9): press_cycle(s0 + k * 3.4, 3.4); add(sfx, s0 + (k + 0.8) * 3.4, thud(0.07, 80))
add(sfx, cue('squeeze', 1, 0.3), chime(1318.5, 0.09)); add(sfx, cueF('squeeze', 1, 0.55), popfx())
add(sfx, cue('squeeze', 2, 0.2), popfx()); add(sfx, cueF('squeeze', 2, 0.45), popfx())
add(sfx, cue('squeeze', 3, 0.1), popfx()); add(sfx, cueF('squeeze', 3, 0.5), popfx())
add(sfx, cue('squeeze', 4, 0.3), popfx()); add(sfx, cueF('squeeze', 4, 0.5), popfx()); add(sfx, cueF('squeeze', 4, 0.72), crunch(0.14)); add(sfx, cueF('squeeze', 4, 0.72, 0.05), chime(1568, 0.08))
# plant：こうじょうへ → うしろが あがる → おしだす
add(sfx, cue('plant', 0, -0.4), rumble(max(1.0, cue('plant', 1) - cue('plant', 0) - 0.4), 0.04)); add(sfx, cue('plant', 0, 0.3), popfx()); add(sfx, cueF('plant', 0, 0.45), popfx())
add(sfx, cue('plant', 1, 0.5), motor(2.4, 0.04, 110, 200)); add(sfx, cue('plant', 1, 0.4), popfx()); add(sfx, cue('plant', 1, 2.9), thud(0.1, 120))
add(sfx, cue('plant', 2, 0.4), popfx()); tP = cue('plant', 2, 2.0)
add(sfx, tP, motor(5.0, 0.035, 100, 150)); add(sfx, tP + 0.2, popfx())
for k in range(12): add(sfx, tP + 1.0 + k * 0.34, thud(0.06, 90 + 10 * (k % 3))); add(sfx, tP + 1.1 + k * 0.34, crack(0.2, 0.04))
# old：だいはちぐるま（ことこと）→ じどうしゃ
o0, o1 = cue('old', 0), cue('old', 1)
k = 0
while o0 - 0.4 + k * 0.42 < o1 - 0.7: add(sfx, o0 - 0.4 + k * 0.42, pluck(300 + 60 * (k % 2), 0.08, 0.05, 0.9)); k += 1
add(sfx, o0 + 0.2, popfx()); add(sfx, cueF('old', 0, 0.3), popfx()); add(sfx, cueF('old', 0, 0.5), popfx())
add(sfx, o1 - 0.5, whoosh(0.7, 0.06)); add(sfx, cueF('old', 1, 0.35), chime(1318.5, 0.1)); add(sfx, cueF('old', 1, 0.35), rumble(1.3, 0.04))
# fire：つぶす → ぱちっ → ひ
f0 = SC['fire'][0]; f1c = cue('fire', 1)
k = 0
while f0 + (k + 1) * 3.4 < f1c - 0.2: press_cycle(f0 + k * 3.4, 3.4, 0.8); k += 1
add(sfx, cue('fire', 0, 0.2), popfx()); add(sfx, cue('fire', 0, 0.5), chime(880, 0.08))
ts = f1c - 0.2
add(sfx, ts + 0.12 * 4.2, motor(0.28 * 4.2, 0.03, 190, 130)); add(sfx, ts + 0.42 * 4.2, motor(0.24 * 4.2, 0.035, 120, 170)); add(sfx, ts + 0.56 * 4.2, crunch(0.1))
add(sfx, cueF('fire', 1, 0.05), popfx()); add(sfx, cueF('fire', 1, 0.25), popfx())
add(sfx, cueF('fire', 1, 0.62), crack(0.25, 0.2)); add(sfx, cueF('fire', 1, 0.62, 0.1), whoosh(1.6, 0.07))
add(sfx, cue('fire', 2, -0.1), popfx()); add(sfx, cue('fire', 2, 0.9), crack(0.12, 0.1)); add(sfx, cueF('fire', 2, 0.45), popfx()); add(sfx, cueF('fire', 2, 0.5, 0.8), chime(1568, 0.08))
# look
add(sfx, cue('look', 0, 1.2), chime(1568, 0.14)); add(sfx, cue('look', 0, 1.35), chime(1976, 0.12)); add(sfx, cue('look', 0, 1.5), chime(2349, 0.1))
for k in range(1, 5): add(sfx, cue('look', k), popfx())
add(sfx, cue('look', 3, 0.6), crack(0.12, 0.1)); add(sfx, cue('look', 4, 0.6), crack(0.12, 0.1))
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
