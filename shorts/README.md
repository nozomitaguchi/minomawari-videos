# ショート（縦型）

> **作りはじめる前に [QUEUE.md](QUEUE.md) にテーマを書いて push する**（ほかの Claude と同じテーマを作らないため）。push がぶつかったら pull --rebase して取りなおす。アップロードが終わったら「アップ済み」と YouTube ID を書く。

公開ずみの本編のナレーション（耳レビュー済みの lines/）と場面をそのまま使い、縦 1080×1920 のショートにする。新しい音声は作らない。

- `shorts/<名前>/short.json`：本編（src）、上に出す問い（title）、使う行（rows。はぶく本編の行は `["X", 秒, 間]` で残す）
- `shorts/<名前>/config.js`：カメラ（場面ごとの中心とはば）、テロップで黄色にすることば、こたえの場面
- 縦の画面用に描いた場面（LAYOUT `v`）が本命。`config.js` の `override` に、本編の道具（線路・車輪など）を使って 1080×1920 で場面を描く。上 y 80〜380 は問い、下 y 1290〜 はテロップ。a・b（横長の場面を切りとる）は本人に「無理やり感」と言われたので使わない
- はじめに `shorts/lib/get_fonts.sh`（フォント）
- 作り方：`python3 shorts/lib/build_timeline.py shorts/<名前>` → `python3 shorts/lib/mix.py shorts/<名前>` → `python3 shorts/lib/render.py shorts/<名前> v`（`… a snap 0:3 1:5` で静止画）
- `shorts/escalator/` は最初の版（別のしくみ）
- YouTube へは Actions「ショートを書き出して非公開アップロード」（.github/workflows/youtube-short.yml）。名前に shorts/ のフォルダ名、upload-private で非公開アップロード。タイトルと概要欄は shorts/<名前>/youtube-description.txt

## 検品（声・字幕・絵・概要欄）
- `youtube-short.yml` は、アップロードの前に `tools/review_short.py` で動画を Gemini に見せて、声と字幕、声と絵、概要欄の説明が合っているかを確かめる。問題があればアップロードしない（Actions の Summary に理由が出る）。
- これまでの本をまとめて見るときは Actions の「ショートの検品」（short-review.yml、names に all か名前）。結果は `shorts/<名前>/short_review.md`。
- 概要欄には、ショートの中で声か絵で出てくることだけを書く（本編にしかない話は書かない）。
