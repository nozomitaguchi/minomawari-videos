"""概要欄に入れる「おなじテーマの回」のブロックを作る。

    python3 tools/related.py <slug>   … 貼りつけ用のブロックを表示（公開ずみ動画を Studio で直すとき）
    python3 tools/related.py check    … テーマに入っていない動画・再生リストURLや動画IDの抜けを表示

アップロードのときは tools/youtube_upload.py がこのブロックを出典の前に自動で入れる。
テーマは playlists.json、動画IDは youtube-ids.json（tools/youtube_ids.py が書く）。
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHANNEL_VIDEOS = "https://www.youtube.com/@minomawari-zukan/videos"
MAX_RELATED = 3


def load(name):
    path = ROOT / name
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}


def theme_of(slug, themes):
    return next((t for t in themes if slug in t.get("videos", [])), None)


def question(slug):
    """youtube-description.txt のタイトル案から「｜みのまわり図鑑…」の前を取る。"""
    path = ROOT / slug / "youtube-description.txt"
    if not path.is_file():
        return ""
    match = re.search(r"【タイトル案】\s*([^\n]+)", path.read_text(encoding="utf-8-sig"))
    return match.group(1).split("｜")[0].strip() if match else ""


def related_block(slug):
    """おなじテーマの再生リストと、公開ずみの回を最大3本。何もなければ空文字。"""
    themes = load("playlists.json").get("themes", [])
    ids = load("youtube-ids.json").get("videos", {})
    theme = theme_of(slug, themes)
    lines = []
    if theme:
        members = theme["videos"]
        start = members.index(slug)
        # テーマの並びで自分のあとから順に選ぶ（回ごとに違う組み合わせになる）
        picks = []
        for other in members[start + 1:] + members[:start]:
            info = ids.get(other, {})
            if info.get("privacy") == "public" and re.fullmatch(r"[A-Za-z0-9_-]{11}", info.get("id", "")):
                title = question(other)
                if title:
                    picks.append(f"・{title} https://youtu.be/{info['id']}")
            if len(picks) == MAX_RELATED:
                break
        if theme.get("url") or picks:
            lines.append(f"▼ 「{theme['name']}」の回をまとめて見る")
            if theme.get("url"):
                lines.append(theme["url"])
            lines += picks
            lines.append("")
    lines += ["▼ ぜんぶの回", CHANNEL_VIDEOS]
    return "\n".join(lines)


def insert_related(slug, description):
    """概要欄の「▼ 出典」の前（なければ最後）にブロックを入れる。すでに入っていれば何もしない。"""
    if CHANNEL_VIDEOS in description:
        return description
    block = related_block(slug)
    marker = description.find("▼ 出典")
    if marker < 0:
        return description.rstrip("\n") + "\n\n" + block
    return description[:marker] + block + "\n\n" + description[marker:]


def check():
    themes = load("playlists.json").get("themes", [])
    ids = load("youtube-ids.json").get("videos", {})
    published = []
    for line in (ROOT / "VIDEOS.md").read_text(encoding="utf-8").splitlines():
        if line.startswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|")]
            if cells[-1] in ("公開", "完成"):
                published.append(cells[0].strip("`").rstrip("/"))
    seen = [s for t in themes for s in t.get("videos", [])]
    problems = 0
    for slug in published:
        if slug not in seen:
            print(f"テーマなし: {slug}（playlists.json に足す）")
            problems += 1
    for slug in sorted({s for s in seen if seen.count(s) > 1}):
        print(f"2つのテーマに入っている: {slug}")
        problems += 1
    for theme in themes:
        if not theme.get("url"):
            print(f"再生リストURLなし: {theme['name']}（Studio で同じ名前の再生リストを作り、Actions で記録）")
    missing = [s for s in published if s not in ids]
    if missing:
        print(f"動画IDなし: {len(missing)}本（{', '.join(missing[:8])}{' …' if len(missing) > 8 else ''}）")
    return problems


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    if sys.argv[1] == "check":
        sys.exit(1 if check() else 0)
    print(related_block(sys.argv[1]))


if __name__ == "__main__":
    main()
