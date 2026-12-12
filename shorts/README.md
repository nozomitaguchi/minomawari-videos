# ショート（縦型）

公開ずみの本編のナレーション（耳レビュー済みの lines/）と場面をそのまま使い、縦 1080×1920 のショートにする。新しい音声は作らない。

- `shorts/<名前>/short.json`：本編（src）、上に出す問い（title）、使う行（rows。はぶく本編の行は `["X", 秒, 間]` で残す）
- `shorts/<名前>/config.js`：カメラ（場面ごとの中心とはば）、テロップで黄色にすることば、こたえの場面
- 作り方：`python3 shorts/lib/build_timeline.py shorts/<名前>` → `python3 shorts/lib/mix.py shorts/<名前>` → `python3 shorts/lib/render.py shorts/<名前> a`（a＝全面、b＝紺の上下帯。`… a snap 0:3 1:5` で静止画）
- `shorts/escalator/` は最初の版（別のしくみ）
