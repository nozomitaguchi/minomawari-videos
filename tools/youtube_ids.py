"""@minomawari-zukan の動画IDと再生リストを読み取り、youtube-ids.json と playlists.json に記録する。

GitHub Actions「YouTubeの動画IDと再生リストを記録」から動く（読み取りだけ。YouTube 側は何も変えない）。
動画はタイトルを各フォルダの youtube-description.txt のタイトル案と照らして動画IDに結びつける。
結びつかなかったものは youtube-ids.json の unmatched に残すので、手で videos に移してよい。
"""

import json
import os
import re
import unicodedata
from pathlib import Path

from youtube_upload import SCOPES, authorized_channel

ROOT = Path(__file__).resolve().parent.parent


def norm(text):
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))


def local_titles():
    titles = {}
    for path in sorted(ROOT.glob("*/youtube-description.txt")):
        match = re.search(r"【タイトル案】\s*([^\n]+)", path.read_text(encoding="utf-8-sig"))
        if match:
            titles[path.parent.name] = match.group(1).strip()
    return titles


def match_slug(title, titles, taken):
    full = norm(title)
    head = norm(title.split("｜")[0])
    for test in (
        lambda local: norm(local) == full,
        lambda local: norm(local.split("｜")[0]) == head,
        lambda local: len(norm(local.split("｜")[0])) >= 6 and norm(local.split("｜")[0]) in full,
    ):
        hits = [slug for slug, local in titles.items() if slug not in taken and test(local)]
        if len(hits) == 1:
            return hits[0]
    return None


def fetch(youtube):
    channel = youtube.channels().list(part="contentDetails", mine=True).execute()["items"][0]
    uploads = channel["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, token = [], None
    while True:
        page = youtube.playlistItems().list(
            part="contentDetails", playlistId=uploads, maxResults=50, pageToken=token
        ).execute()
        ids += [item["contentDetails"]["videoId"] for item in page["items"]]
        token = page.get("nextPageToken")
        if not token:
            break
    videos = []
    for i in range(0, len(ids), 50):
        page = youtube.videos().list(part="snippet,status", id=",".join(ids[i:i + 50])).execute()
        videos += [
            {"id": v["id"], "title": v["snippet"]["title"], "privacy": v["status"]["privacyStatus"]}
            for v in page["items"]
        ]
    playlists, token = [], None
    while True:
        page = youtube.playlists().list(part="snippet", mine=True, maxResults=50, pageToken=token).execute()
        playlists += [{"id": p["id"], "title": p["snippet"]["title"]} for p in page["items"]]
        token = page.get("nextPageToken")
        if not token:
            break
    return videos, playlists


def record(videos, playlists):
    ids_path, pl_path = ROOT / "youtube-ids.json", ROOT / "playlists.json"
    data = json.loads(ids_path.read_text(encoding="utf-8"))
    by_id = {v["id"]: v for v in videos}
    known = {}
    # 前に結びつけたもの（手で直したものも）は、その動画がまだあれば残す
    for slug, info in data.get("videos", {}).items():
        if info.get("id") in by_id:
            v = by_id[info["id"]]
            known[slug] = {"id": v["id"], "privacy": v["privacy"], "title": v["title"]}
    titles = local_titles()
    used = {info["id"] for info in known.values()}
    unmatched = []
    for v in videos:
        if v["id"] in used:
            continue
        slug = match_slug(v["title"], titles, known)
        if slug:
            known[slug] = {"id": v["id"], "privacy": v["privacy"], "title": v["title"]}
        else:
            unmatched.append(v)
    data["videos"] = dict(sorted(known.items()))
    data["unmatched"] = unmatched
    ids_path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    plist = json.loads(pl_path.read_text(encoding="utf-8"))
    for theme in plist["themes"]:
        hits = [p for p in playlists if norm(p["title"]) == norm(theme["name"])]
        if len(hits) == 1:
            theme["url"] = f"https://www.youtube.com/playlist?list={hits[0]['id']}"
    pl_path.write_text(json.dumps(plist, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    public = sum(1 for info in known.values() if info["privacy"] == "public")
    with_url = sum(1 for theme in plist["themes"] if theme["url"])
    return (
        f"動画 {len(videos)}本のうち {len(known)}本を動画IDに結びつけました（公開 {public}本）。"
        f"結びつかなかったもの {len(unmatched)}本。再生リストURL {with_url}/{len(plist['themes'])}。"
    )


def main():
    from google.auth.exceptions import RefreshError
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build

    try:
        secret = json.loads(os.environ.get("YOUTUBE_OAUTH_JSON", "{}"))
        credentials = Credentials.from_authorized_user_info(secret, scopes=SCOPES)
        youtube = build("youtube", "v3", credentials=credentials, cache_discovery=False)
        authorized_channel(youtube)
        summary = record(*fetch(youtube))
    except (ValueError, TypeError):
        raise SystemExit("GitHub Actions の YOUTUBE_OAUTH_JSON を設定してください。") from None
    except RefreshError:
        raise SystemExit("Google の OAuth 認可を更新してください。") from None
    print(summary)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as out:
            out.write(f"- {summary}\n")


if __name__ == "__main__":
    main()
