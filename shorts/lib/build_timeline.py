"""ショートの timeline.js を作る。 python3 shorts/lib/build_timeline.py shorts/<名前>
short.json の rows：["N", 本編のナレーション番号, 前の間] / ["S"|"B"|"K", 吹き出し, 前の間] / ["X", 秒, 前の間]（本編の行をはぶいた所。
本編の場面は cue(k) で絵を動かすので、はぶいた行も短い空の行として残して、番号をずらさない）"""
import json, re, sys, wave, pathlib
d = pathlib.Path(sys.argv[1]).resolve()
cfg = json.load(open(d / 'short.json'))
SRC = d.parent.parent / cfg['src']
NAR = [l for l in json.load(open(SRC / 'narration.json'))['lines'] if l['who'] == 'N']
def dur(f):
    w = wave.open(str(SRC / 'lines' / f)); return w.getnframes() / w.getframerate()
def pauses(f):
    # 声の とちゅうの 息つぎ（0.12秒以上 しずかな所）の まん中の時刻。テロップの切れ目を ここに合わせる
    import numpy as np
    w = wave.open(str(SRC / 'lines' / f)); sr = w.getframerate(); ch = w.getnchannels()
    a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32)
    if ch > 1: a = a.reshape(-1, ch).mean(1)
    hop = int(sr * 0.02); n = len(a) // hop
    if n < 3: return []
    r = np.sqrt((a[:n * hop].reshape(n, hop) ** 2).mean(1)); thr = max(r.max() * 0.06, 1e-6)
    loud = np.where(r >= thr)[0]
    if len(loud) == 0: return []
    out, run = [], None
    for i in range(loud[0], loud[-1] + 1):
        if r[i] < thr: run = i if run is None else run
        else:
            if run is not None and i - run >= 6: out.append(round((run + i) / 2 * 0.02, 2))
            run = None
    return out
out, total = [], 0.0
for sc in cfg['scenes']:
    t, lines = sc.get('lead', 0.3), []
    for k, (who, ref, gap) in enumerate(sc['rows']):
        if k: t = lines[-1]['end'] + gap
        if who == 'N': f = f'N_{ref:02d}.wav'; dd = dur(f); txt = NAR[ref]['text']
        elif who == 'X': f = None; dd = ref; txt = ''
        else: f = None; dd = 1.4; txt = ref
        lines.append(dict(who=who, file=f, text=txt, start=round(t, 3), end=round(t + dd, 3), **({'pauses': pauses(f)} if who == 'N' else {})))
    sdur = round(max(l['end'] for l in lines) + sc.get('tail', 0.6), 3)
    out.append(dict(id=sc['id'], dur=sdur, lines=lines)); total += sdur
out.append(dict(id='outro', dur=cfg['outro']['dur'], lines=[])); total += cfg['outro']['dur']
open(d / 'timeline.js', 'w').write('window.TL = ' + json.dumps(dict(scenes=out, total=round(total, 3)), ensure_ascii=False) + ';\n')
for s in out: print(s['id'], s['dur'], [l['who'] + str(round(l['start'], 1)) for l in s['lines']])
print('total', round(total, 1))
