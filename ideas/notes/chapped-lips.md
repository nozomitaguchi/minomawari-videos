# chapped-lips（冬になると、どうしてくちびるがカサカサになるの？）動画用メモ

元記事：[冬になると、どうしてくちびるがカサカサになるのか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/lips-chapped.md)（2026-12-11 作成）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/lips-chapped/
図：`everyday-trivia/assets/figures-lips.js`（名前は `lc-` ではじまる。いちばん上の絵は `lips-chapped`）。
- くちびるは `lips(x, y, 大きさ, ひびの数)`、水のしずくは `drop()`、皮ふの断面は `skinSec(x, y, はば, 外の層の厚さ, 色)`、顔は `face(x, y, 大きさ, 舌?, まわりの赤み?)`
- 色の約束：くちびる＝赤ピンク、ほおの皮ふ＝はだ色、水＝水色のしずく、かわいた空気＝うす黄、赤み＝赤

## 問い

冬になると、どうしてくちびるがカサカサになるの？
答えの軸：**くちびるの皮ふは、水分をとじこめる表面の層がうすく、汗や脂を出すところもない、または少ない。冬の冷たい空気はもともと水分が少なく、暖房でさらにかわく。なめると、だ液がすぐ蒸発して、かえってかわく。**

## 見せ場

- 予想の3択の例：「カサカサの くちびるを なめると どうなる？」（もっと かわく／しっとり なおる／かわらない）。正解は「もっと かわく」
- **つかみ：冷たい風の日、くちびるにひびとむけた皮**（`lips-chapped`）
- **皮ふの断面くらべ：ほおは外のふたが厚い、くちびるはうすい**（`lc-thin`）
- **ほおにはある汗と脂の出口が、くちびるにはない・少ない**（`lc-glands`）→ **水がにげやすい**（`lc-water-loss`）
- **あたたかい空気の箱には水のしずくがいっぱい、冷たい空気の箱には少し**（`lc-winter-air`）
- **いちばんの見せ場：ぺろっ → ぬれる → ゆげのように蒸発 → もっとカサカサ**（`lc-lick`）。くり返すと口のまわりまで赤く（`lc-lick-cycle`）
- なめないで、リップでふたをする（`lc-care`）

## 場面の順番（説明は5場面）

1. くちびるの皮ふは、水をとじこめる外の層がうすい（`lc-thin`）
2. 汗や脂の出口がない・少ないので、水がにげやすい（`lc-glands`、`lc-water-loss`）
3. 冬の冷たい空気は水が少なく、暖房でもかわく（`lc-winter-air`、`lc-winter-lips`）
4. なめると、つばがすぐ蒸発して、もっとかわく（`lc-lick`）
5. なめるくせで、口のまわりまで赤くなることも。なめないで、リップやワセリンでふた（`lc-lick-cycle`、`lc-care`）

みてみよう：鏡で、くちびるとほおの皮ふをくらべる。かさかさはくちびるの上だけ？（`lc-look`）

## 注意書き・言いかたの注意

- **むけた皮を引っぱらない・かまない**。みてみようとおわりで必ず言う
- 「皮脂腺がない」とは言いきらない（出典では「思春期より後の人の半分くらいにしかない」）。動画では「あせの でぐちが なく、あぶらの でぐちも すくない」
- 「舌なめずり皮膚炎」の病名は字幕だけでもよい。ナレーションは「なめる くせで、くちの まわりまで あかく なる ことが ある。しょうがくせいくらいの こどもに おおい」
- 治りにくいときは皮膚科、は大人向け。動画の最後に一言入れてもよい
- 吹き出しの例：おとうと「ぺろっ」／おねえちゃん「もっと カサカサに なるよ！」／カメレオン（ルーペで皮ふの断面をのぞく）

## 出典

- Gfeller CF ほか、Clinical, Cosmetic and Investigational Dermatology（2019）https://pmc.ncbi.nlm.nih.gov/articles/PMC6432897
- メディカルノート「唇の乾燥」https://medicalnote.jp/symptoms/唇の乾燥
- American Academy of Dermatology「7 dermatologists' tips for healing dry, chapped lips」https://www.aad.org/public/everyday-care/skin-care-basics/dry/heal-dry-chapped-lips
- DermNet「Lip-licker's dermatitis」https://dermnetnz.org/topics/lip-lickers-dermatitis
- パナソニック「冬に空気が乾燥する理由と、乾燥対策」https://panasonic.jp/life/air/170077.html
