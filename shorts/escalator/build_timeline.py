"""ショート用：本編 escalator のナレーション（lines/）から行をえらんで timeline.js を作る。"""
import json, re, wave, pathlib
here = pathlib.Path(__file__).parent
SRC = here.parent.parent / 'escalator'
NAR = [l for l in json.load(open(SRC / 'narration.json'))['lines'] if l['who'] == 'N']

def dur(f):
    w = wave.open(str(SRC / 'lines' / f)); return w.getnframes() / w.getframerate()

def wrap(s, n=16):
    # 縦型は字幕のはばがせまいので、「、」で何行かに分ける
    if len(s) <= n: return s
    cs = [i for i, ch in enumerate(s) if ch in '、。']
    cs = [i for i in cs if i < len(s) - 1]
    if not cs: return s
    i = min(cs, key=lambda i: abs(i - len(s) / 2))
    return wrap(s[:i + 1], n) + '\n' + wrap(s[i + 1:], n)

BUB = 1.4
SCN = [
  ('hook', dict(lead=0.3, rows=[('N', 0, 0), ('N', 1, 0.35), ('S', 'どこに いくの？', 0.2), ('N', 2, 0.2)], tail=0.55)),
  ('loop', dict(lead=0.4, rows=[('N', 8, 0), ('N', 9, 0.45), ('B', 'ぐるぐる！', 0.2)], tail=0.5)),
  ('return', dict(lead=0.4, rows=[('N', 11, 0), ('N', 12, 0.45), ('N', 13, 0.45)], tail=1.3)),
  ('outro', dict(fixed=3.6)),
]
out, total = [], 0.0
for sid, cfg in SCN:
    if 'fixed' in cfg:
        out.append(dict(id=sid, dur=cfg['fixed'], lines=[])); total += cfg['fixed']; continue
    t, lines = cfg['lead'], []
    for k, (who, ref, gap) in enumerate(cfg['rows']):
        if k: t = lines[-1]['end'] + gap
        if who == 'N':
            f = f'N_{ref:02d}.wav'; d = dur(f); txt = wrap(NAR[ref]['text'])
        else:
            f = None; d = BUB; txt = ref
        lines.append(dict(who=who, file=f, text=txt, start=round(t, 3), end=round(t + d, 3)))
    sdur = round(max(l['end'] for l in lines) + cfg['tail'], 3)
    out.append(dict(id=sid, dur=sdur, lines=lines)); total += sdur
open(here / 'timeline.js', 'w').write('window.TL = ' + json.dumps(dict(scenes=out, total=round(total, 3)), ensure_ascii=False) + ';\n')
for s in out: print(s['id'], s['dur'], [round(l['start'], 1) for l in s['lines']])
print('total', round(total, 1))
