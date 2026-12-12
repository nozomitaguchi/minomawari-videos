# ショート：エスカレーターの消えた階段は、どこへ行く？

本編 `escalator/` のナレーション（`../../escalator/lines/`）と場面をそのまま使った、縦型 1080×1920・約51秒のショート。新しい音声は作っていない。

- `build_timeline.py`：本編から使う行（N0・N1・N2・N8・N9・N11〜13）をえらんで `timeline.js`
- `short.html` + `short.js`：本編の `scenes.js` を読み、hook・loop（モーターの行をはずした版）・return と、こたえの outro だけを縦の画面のまん中に出す。上に題、下に大きな字幕
- `mix.py`：ナレーション＋BGM（本編と同じ march）＋効果音 → `mix.wav`
- `python3 render.py` → `escalator_short.mp4`（`python3 render.py snap 0:3 1:5` で静止画）。本編の `scenes.js` が古ければ先に `../../escalator/build_scenes.sh`
