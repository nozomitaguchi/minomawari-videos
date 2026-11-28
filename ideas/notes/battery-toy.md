# battery-toy：乾電池を入れると、おもちゃが動き出すのはなぜ？

元記事：[乾電池を入れると、おもちゃが動き出すのはなぜか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/battery-toy.md)（公開ページ https://nozomitaguchi.github.io/everyday-trivia/t/battery-toy/ ）
図：`assets/figures-battery.js`（everyday-trivia）

## 問い

電池ボックスに乾電池を入れてスイッチを入れると、おもちゃの車が「ブーン」と走り出す。電池の中には何が入っていて、どうやってモーターを回しているの？

## 見せ場

- 電池の中に「電気」がつまっているのではない。マイナス側の**あえん**とプラス側の**にさんかマンガン**、そのあいだの液という「2つの材料」が入っている（ソニー・パナソニック エナジー）
- あえんが「でんし」というつぶを出し、でんしはマイナスの端から出て、導線とモーターを通り、プラスの端へ**ぐるっと戻ってくる**（米エネルギー情報局 EIA）。この輪（回路）がつながったときだけ流れる
- スイッチは、その輪を**切ったりつないだりするだけ**。切ると輪がとぎれて止まる
- モーターの中では、まわりの動かない磁石に押されて**電磁石がまわる**。半回転ごとに、こすれる「ブラシ」と「まわる輪（整流子）」で電気の向きが入れかわるので、止まらずに回りつづける（技術評論社の書籍見本「小型機器からおもちゃまで」）
- 同じ電池でも、つなぐ先しだいで**動き（モーター）にも、音（ブザー）にも、光（豆電球）にも**なる。ブザーは、のびる板とのびない金属の板をはり合わせた板が、曲がる・反対に曲がるをくり返して音になる（村田製作所）
- むかしの電池は**液がこぼれて不便**だった。日本の屋井先蔵（時計店で働き、電気時計を発明）が1887年ごろ乾電池を実用化したと伝わる（電気学会）。1888年にドイツのガスナーも液がこぼれない電池を発明（パナソニック エナジー）。年は資料でちがう（屋井：電気学会は1887年ごろ、パナソニック・ソニーは1885年）ので、動画では「130年以上前」などぼかすか「1887年ごろ」と「ごろ」をつける

## 場面の順番（説明3〜6場面）

1. **電池の中には何がある？** 電池を半分に切った絵で、あえん（灰色）・あいだの液（水色）・にさんかマンガン（黒）の3つ。「でんきが つまって いる わけでは ない」（図 `bt-inside`、くわしくは `bt-cutaway`）
2. **でんしが出て、ぐるっと戻る** あえんから青いつぶ（でんし）が出て、導線を通り、プラス側へ戻る輪をアニメで（図 `bt-electron` → `bt-loop`）。電流の向きはでんしと反対、は動画では言わなくてよい
3. **スイッチを切ると止まるわけ** 輪がつながる→モーターが回る／切る→止まる、を左右に並べる（図 `bt-switch`）
4. **モーターの中** 動かない磁石（赤N・青S）のあいだで電磁石がくるっと回り、半回転ごとにブラシのところで向きが入れかわる（図 `bt-motor` → `bt-commutator`）
5. **同じ電池で、動き・音・光** 電池から3本の矢印でモーター・ブザー・豆電球へ（図 `bt-loads`）。ブザーの板が曲がる・反対に曲がるのアニメ（図 `bt-buzzer`）
6. **むかしは液の電池だった** 液の入ったガラスのいれもの → こぼれない乾電池（図 `bt-history`、`bt-yai`）

正解と「みてみよう」：電池ボックスの「＋」「−」の絵と、電池の「＋」「−」が同じ向きか見くらべる（図 `bt-look`）。スイッチを入れる前に「動く？ 鳴る？」を予想してから、入れたり切ったりする。

### 予想（3択）の案

「電池の中には何が入っている？」
- 電気がぎゅうぎゅうにつまっている
- 電気をつくる2つの材料（あえんと にさんかマンガン）← 正解
- 小さなモーター
（正解の番号は cast.py に従う）

## 使える図の名前

`battery-toy`（車とその中の電池・モーター）、`bt-inside`、`bt-two-kinds`、`bt-cutaway`、`bt-electron`、`bt-loop`、`bt-switch`、`bt-volt`（1本1.5ボルト）、`bt-weaker`（使うと電圧が下がる）、`bt-motor-energy`、`bt-motor`、`bt-commutator`、`bt-speed`、`bt-buzzer`、`bt-loads`、`bt-history`、`bt-yai`、`bt-reverse`、`bt-safety`、`bt-button`、`bt-look`

## 注意書き（必ず入れる）

- 電池の出し入れ・電池ボックスのふたを開けるのは**大人**がする
- 電池（とくにボタン電池）を**口に入れない**。飲みこむと体の中で電気が流れて、あぶない液ができる（消費者庁）
- 電池を**かぎや硬貨といっしょにしない**（＋と−がつながって熱くなる）
- ＋と−の**向きをまちがえない**。古い電池と新しい電池を**まぜない**（液もれ・破裂のもと）
- 電池を分解しない、こどもだけで電池をつないで試さない（動画の中でも、こどもが電池をいじる絵にしない）

## 書かないこと（資料で確かめられなかった）

- 電池ボックスのばねがマイナス側にあるわけ
- 2本つなぐと3ボルトになる（直列）こと
- 電池を逆にするとモーターが逆に回ること
- おもちゃの音がブザーかスピーカーか（「ブザーなら」という言い方にする）

## 出典（概要欄用）

- パナソニック エナジー「電池のぎもん」 https://www.panasonic.com/jp/energy/study/academy/questions.html
- パナソニック エナジー「電池の歴史」 https://www.panasonic.com/jp/energy/study/academy/rekisi.html
- ソニー「電池まめ知識 種類としくみ」 https://www.sony.jp/battery/knowledge/mechanism.html
- 米エネルギー情報局 "Batteries, circuits, and transformers" https://www.eia.gov/energyexplained/electricity/batteries-circuits-and-transformers.php
- Energizer "Alkaline Handbook" https://data.energizer.com/pdfs/alkaline_appman.pdf
- 日本電産 "What Is a Motor?" https://www.nidec.com/en/products/small-precision-motors/contents/technology/motor/basic/00001/
- 村田製作所「発音の仕組み」 https://www.murata.com/ja-jp/products/sound/sounder/basic/mechanism
- 電気学会「でんきの礎」屋井先蔵 https://www.iee.jp/file/foundation/data02/ishi-06/ishi-2425.pdf
- 消費者庁「ボタン電池誤飲を防ぐために！」 https://www.caa.go.jp/policies/policy/consumer_safety/child/project_001/mail/20210318/
