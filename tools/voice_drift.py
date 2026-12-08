"""ナレーションの途中で声が別人のように変わっていないかを調べる。

Gemini の音声生成は、長い原稿だと途中で声の高さや声質が変わることがある
（2026-12 の magnifying-glass で、21行目から明るく高い声に変わった）。
各行の声の響き（音量をならした周波数ごとの強さ）を数値にし、
「ここより前」と「ここより後」の差が、行ごとのばらつきに比べてどれだけ大きいかを
すべての切れ目で計算して、いちばん大きい値をスコアにする。

目安（全90本で測った値）：ふつうの動画は 1.9 以下、声が変わった magnifying-glass は 2.4。

使い方：python3 tools/voice_drift.py <slug> [<slug> ...]
"""
import glob
import sys
import wave

import numpy as np

THRESHOLD = 2.1


def _load(path):
    with wave.open(path) as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float)
        if w.getnchannels() > 1:
            x = x.reshape(-1, w.getnchannels()).mean(1)
    return x / 32768, sr


def _timbre(x, sr):
    frame, hop = int(sr * 0.025), int(sr * 0.010)
    n = 512 if sr <= 24000 else 1024
    freqs = np.fft.rfftfreq(n, 1 / sr)
    edges = np.geomspace(80, min(7600, sr / 2 - 1), 33)
    bands = np.array([((freqs >= a) & (freqs < b)).astype(float) for a, b in zip(edges, edges[1:])])
    window = np.hanning(frame)
    rows = []
    for i in range(0, len(x) - frame, hop):
        f = x[i:i + frame]
        if np.sqrt((f ** 2).mean()) < 0.02:
            continue
        rows.append(np.log(bands @ (np.abs(np.fft.rfft(f * window, n)) ** 2) + 1e-9))
    if not rows:
        return None
    rows = np.array(rows)
    rows -= rows.mean(1, keepdims=True)
    return rows.mean(0)


def score(slug):
    """(スコア, 声が変わったと見られる行番号) を返す。行が少なすぎるときは (0, None)。"""
    vectors = [_timbre(*_load(p)) for p in sorted(glob.glob(f"{slug}/lines/N_*.wav"))]
    vectors = np.array([v for v in vectors if v is not None])
    if len(vectors) < 12:
        return 0.0, None
    best = (0.0, None)
    for k in range(4, len(vectors) - 3):
        a, b = vectors[:k], vectors[k:]
        spread = np.sqrt((a.var(0).sum() + b.var(0).sum()) / 2)
        value = float(np.linalg.norm(a.mean(0) - b.mean(0)) / spread) if spread else 0.0
        if value > best[0]:
            best = (value, k)
    return best


if __name__ == "__main__":
    for slug in sys.argv[1:]:
        value, line = score(slug)
        mark = f"声が変わった疑い（{line}行目あたりから）" if value > THRESHOLD else "OK"
        print(f"{slug}: {value:.2f} {mark}")
