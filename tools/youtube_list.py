"""List the channel's uploaded videos (read-only) and match them to video folders by title.

Prints a TSV (slug, video ID, privacy, title) to the log and job summary, and writes youtube-ids.tsv.
"""

import json
import os
import re
from pathlib import Path

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

CHANNEL_ID = "UCqZe9KhfVAEqn28cTl8hZmg"
SCOPES = ["https://www.googleapis.com/auth/youtube.readonly"]


def norm(title):
    return re.sub(r"\s+", "", title.split("｜")[0])


def main():
    secret = json.loads(os.environ["YOUTUBE_OAUTH_JSON"])
    youtube = build("youtube", "v3", credentials=Credentials.from_authorized_user_info(secret, scopes=SCOPES),
                    cache_discovery=False)
    ids, token = [], None
    while True:
        page = youtube.playlistItems().list(part="contentDetails", playlistId="UU" + CHANNEL_ID[2:],
                                            maxResults=50, pageToken=token).execute()
        ids += [item["contentDetails"]["videoId"] for item in page["items"]]
        token = page.get("nextPageToken")
        if not token:
            break
    videos = []
    for i in range(0, len(ids), 50):
        page = youtube.videos().list(part="snippet,status", id=",".join(ids[i:i + 50])).execute()
        videos += page["items"]

    titles = {}
    for desc in Path(".").glob("*/youtube-description.txt"):
        lines = desc.read_text(encoding="utf-8-sig").splitlines()
        title = next((l for l in lines[1:] if l.strip()), "")
        titles.setdefault(norm(title), []).append(desc.parent.name)

    rows = []
    for v in videos:
        slugs = titles.get(norm(v["snippet"]["title"]), ["?"])
        rows.append("\t".join([",".join(slugs), v["id"], v["status"]["privacyStatus"], v["snippet"]["title"]]))
    out = "\n".join(sorted(rows))
    Path("youtube-ids.tsv").write_text(out + "\n", encoding="utf-8")
    print(out)
    print(f"total={len(videos)}")
    with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as summary:
        summary.write("```\n" + out + f"\ntotal={len(videos)}\n```\n")


if __name__ == "__main__":
    main()
