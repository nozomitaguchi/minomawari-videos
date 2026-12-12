#!/bin/sh
# ショートのフォント（OFL）を取ってくる：Mochiy Pop One（題・テロップ）と Zen Maru Gothic（絵の中の文字）
cd "$(dirname "$0")" && mkdir -p fonts && cd fonts
for f in mochiypopone/MochiyPopOne-Regular.ttf zenmarugothic/ZenMaruGothic-Black.ttf zenmarugothic/ZenMaruGothic-Bold.ttf; do
  [ -f "$(basename $f)" ] || curl -sfLO "https://raw.githubusercontent.com/google/fonts/main/ofl/$f"
done
