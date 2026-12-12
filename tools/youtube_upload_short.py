"""ショート（shorts/<名前>/<名前>_short_v.mp4）を GitHub Actions から非公開でアップロードする。
  python tools/youtube_upload_short.py check <名前>
  python tools/youtube_upload_short.py upload <名前>"""
import json, os, re, subprocess, sys
from pathlib import Path
from youtube_upload import SCOPES, authorized_channel, reserve_upload


def metadata(name):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        raise SystemExit("ショートの名前は半角英数字の小文字とハイフンで指定してください。")
    text = (Path("shorts") / name / "youtube-description.txt").read_text(encoding="utf-8-sig")
    m = re.fullmatch(r"\s*【タイトル案】\s*([^\n]+)\n\s*【概要欄】\s*(.+)", text, re.S)
    if not m:
        raise SystemExit("youtube-description.txt に【タイトル案】と【概要欄】が必要です。")
    title, desc = (x.strip() for x in m.groups())
    if not title or len(title) > 100 or len(desc.encode()) > 4950 or any(c in title + desc for c in "<>"):
        raise SystemExit("タイトルまたは概要欄を確認してください。")
    return title, desc


def verify(path):
    info = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)]))
    v = [s for s in info["streams"] if s["codec_type"] == "video"]
    dur = float(info["format"].get("duration", 0))
    if not v or v[0]["height"] <= v[0]["width"] or not any(s["codec_type"] == "audio" for s in info["streams"]) or not 0 < dur <= 180:
        raise SystemExit("縦型・音声つき・3分以内の動画が必要です。")


def main():
    step, name = sys.argv[1], sys.argv[2]
    title, desc = metadata(name)
    print(f"{name}: {title}")
    if step == "check":
        return
    path = Path("shorts") / name / f"{name}_short_v.mp4"
    verify(path)
    from google.auth.exceptions import RefreshError
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload
    try:
        creds = Credentials.from_authorized_user_info(json.loads(os.environ.get("YOUTUBE_OAUTH_JSON", "{}")), scopes=SCOPES)
    except (ValueError, TypeError):
        raise SystemExit("GitHub Actions の YOUTUBE_OAUTH_JSON を設定してください。") from None
    try:
        yt = build("youtube", "v3", credentials=creds, cache_discovery=False)
        authorized_channel(yt)
        req = yt.videos().insert(
            part="snippet,status", notifySubscribers=False,
            body={"snippet": {"title": title, "description": desc, "categoryId": "27", "defaultLanguage": "ja", "defaultAudioLanguage": "ja"},
                  "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": True, "containsSyntheticMedia": False}},
            media_body=MediaFileUpload(str(path), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True))
        again = os.environ.get("AGAIN", "").strip()
        if again and not re.fullmatch(r"v[0-9]+", again):
            raise SystemExit("again は v2 のように書いてください。")
        reserve_upload(f"short-{name}" + (f"-{again}" if again else ""))
        res = None
        while res is None:
            _, res = req.next_chunk(num_retries=4)
        vid = res.get("id", "")
        url = f"https://studio.youtube.com/video/{vid}/edit"
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(f"- [YouTube Studio で非公開のショートを確認する]({url})\n")
        print(f"非公開アップロード完了: {url}")
    except RefreshError:
        raise SystemExit("Google の OAuth 認可を更新してください。") from None
    except HttpError as e:
        raise SystemExit(f"YouTube API エラー (HTTP {e.resp.status})") from None


if __name__ == "__main__":
    main()
