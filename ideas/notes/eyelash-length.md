# eyelash-length（髪はずっとのびるのに、まつ毛はどうして短いまま止まるの？）動画用メモ

元記事：[髪はずっとのびるのに、まつ毛はどうして短いまま止まるのか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nails-hair-eyelash.md)（2026-12-13 作成。髪ののび方は既存の [nails-and-hair-grow](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nails-and-hair-grow.md)）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/nails-hair-eyelash/
図：`everyday-trivia/assets/figures-lash-ring.js`（`el2-` ではじまる。いちばん上は `nails-hair-eyelash`）。目とまつ毛は `eye(x, y, 大きさ, まつ毛の長さの配列)`

## 問い
髪はずっとのびるのに、まつ毛はどうして短いまま止まるの？
答えの軸：**まつ毛も毎日のびている。ちがうのは「何日のびつづけるか」。髪は2〜6年のびるのに、まつ毛は約34日でのびるのをやめ、約90日で生えかわる。だから長くなる前にぬけて、次のまつ毛になる。**

## 見せ場と場面の順番
1. まつ毛も毎日のびる。速さはそんなにちがわない（`el2-speed`）
2. 毛には、のびる・止まる・休む の一生がある（`el2-cycle`）
3. 髪は2〜6年（`el2-hair`）、まつ毛は約34日（`el2-lash`）
4. のびる期間で長さが決まる：まつ毛約4mm、髪は40cm以上（`el2-length`）
- 予想の3択の例：「まつげが みじかい わけは？」（のびない から／のびる きかんが みじかい から／めが きって いる から）
- みてみよう：鏡で長いまつ毛と短いまつ毛をさがす（`el2-look`）

## 注意書き
- **まつ毛はぬかない、目をこすらない**、を必ず入れる
- 「約4mm」「40cm以上」は記事の中の計算。数字の出典としては言わず「計算すると」と言う
- まつ毛の研究は大人の女の人29人。子どもでも同じとは言い切らない

## 出典
記事の「出典」（Thibaut ほか 2010年、MSDマニュアル家庭版）
