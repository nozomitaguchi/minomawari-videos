"""ショートを縦型で書き出す。
  python3 shorts/lib/render.py shorts/<名前> a            → shorts/<名前>/<名前>_short_a.mp4
  python3 shorts/lib/render.py shorts/<名前> a snap 0:3 … → snaps/ に静止画"""
import sys, subprocess, pathlib, os, json, re
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
LIB = pathlib.Path(__file__).resolve().parent
d = pathlib.Path(sys.argv[1]).resolve(); LAY = sys.argv[2]
cfg = json.load(open(d / 'short.json')); SRC = f"../../{cfg['src']}"
FPS = 30; CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
if not os.path.exists(CHROME): CHROME = None  # Actions では playwright の chromium
html = (LIB / 'short.html').read_text().replace('{{SRC}}', SRC).replace('{{LAYOUT}}', LAY)
title = ''.join(f'<div class="t{k + 1}">{l}</div>' for k, l in enumerate(cfg['title']))
html = html.replace('{{TITLE}}', title).replace('{{BRAND}}', cfg.get('brand', 'みのまわり図鑑'))
page_path = d / f'short_{LAY}.html'; page_path.write_text(html)

def page(p):
    b = p.chromium.launch(executable_path=CHROME)
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(page_path.as_uri())
    pg.evaluate("Promise.all([\"400 40px 'Mochiy Pop One'\", \"700 40px 'Zen Maru Gothic'\", \"900 40px 'Zen Maru Gothic'\"].map(f => document.fonts.load(f, 'あ')))")
    pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
    if errs: raise SystemExit('\n'.join(errs))
    return b, pg

def render(i):
    with sync_playwright() as p:
        b, pg = page(p)
        dur = pg.evaluate(f"sceneDur({i})"); out = d / f'parts_{LAY}' / f"part{i:02d}.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                               "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS), str(out)], stdin=subprocess.PIPE)
        for f in range(int(round(dur * FPS))):
            pg.evaluate(f"show({i},{f / FPS})"); ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close(); rc = ff.wait(); b.close(); return i, rc

if __name__ == "__main__":
    if sys.argv[3:4] == ['snap']:
        sd = d / 'snaps'; sd.mkdir(exist_ok=True)
        with sync_playwright() as p:
            b, pg = page(p)
            for a in sys.argv[4:]:
                i, t = a.split(':'); pg.evaluate(f"show({i},{t})")
                pg.screenshot(path=str(sd / f"{LAY}_{int(i):02d}_{float(t):05.1f}.jpg"), type='jpeg', quality=85)
            b.close()
        sys.exit()
    (d / f'parts_{LAY}').mkdir(exist_ok=True)
    TL = json.loads(re.sub(r'^window.TL = |;\s*$', '', open(d / 'timeline.js').read())); n = len(TL['scenes'])
    with Pool(4) as pool:
        for r in pool.imap_unordered(render, range(n)): print("done", r, flush=True)
    lst = d / f'list_{LAY}.txt'; lst.write_text(''.join(f"file 'parts_{LAY}/part{i:02d}.mp4'\n" for i in range(n)))
    noa = d / f'noaudio_{LAY}.mp4'; out = d / f"{d.name}_short_{LAY}.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(noa)], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(noa), "-i", str(d / 'mix.wav'), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    noa.unlink(); print('done', out)
