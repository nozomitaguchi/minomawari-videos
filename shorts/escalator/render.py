"""ショートを書き出す。 python3 render.py            → 場面ごとの mp4 と short.mp4
                     python3 render.py snap 0:3 1:5 → snaps/ に静止画"""
import sys, subprocess, pathlib, os, json, re
from multiprocessing import Pool
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent
FPS = 30
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')

def page(p):
    b = p.chromium.launch(executable_path=CHROME)
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto((here / "short.html").as_uri()); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
    if errs: raise SystemExit('\n'.join(errs))
    return b, pg

def render(i):
    with sync_playwright() as p:
        b, pg = page(p)
        dur = pg.evaluate(f"sceneDur({i})")
        out = here / 'parts' / f"part{i:02d}.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                               "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS), str(out)], stdin=subprocess.PIPE)
        for f in range(int(round(dur * FPS))):
            pg.evaluate(f"show({i},{f / FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close(); rc = ff.wait(); b.close()
        return i, rc

if __name__ == "__main__":
    if sys.argv[1:2] == ['snap']:
        (here / 'snaps').mkdir(exist_ok=True)
        with sync_playwright() as p:
            b, pg = page(p)
            for a in sys.argv[2:]:
                i, t = a.split(':'); pg.evaluate(f"show({i},{t})")
                pg.screenshot(path=str(here / 'snaps' / f"s{i}_{float(t):05.1f}.png"))
            b.close()
        sys.exit()
    (here / 'parts').mkdir(exist_ok=True)
    TL = json.loads(re.sub(r'^window.TL = |;\s*$', '', open(here / 'timeline.js').read()))
    n = len(TL['scenes'])
    with Pool(4) as pool:
        for r in pool.imap_unordered(render, range(n)): print("done", r, flush=True)
    (here / 'list.txt').write_text(''.join(f"file 'parts/part{i:02d}.mp4'\n" for i in range(n)))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(here / 'list.txt'), "-c", "copy", str(here / 'video_noaudio.mp4')], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(here / 'video_noaudio.mp4'), "-i", str(here / 'mix.wav'), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", str(here / 'escalator_short.mp4')], check=True)
    print('done escalator_short.mp4')
