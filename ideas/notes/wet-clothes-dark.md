# wet-clothes-dark（ぬれた服の色）動画用メモ

元記事：[透明な水でぬらしたのに、服の色が濃く見えるのはなぜか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/clothes-wet-dark.md)（公開ページ https://nozomitaguchi.github.io/everyday-trivia/t/clothes-wet-dark/ ）
図はすべて `everyday-trivia/assets/figures-wet-clothes.js`（2026-12-01 作成、17枚、名前は `wd-*` と入口の `clothes-wet-dark`）。図鑑の「もの」は新しく作った `clothes`（ふく、おうちのなか）。
図の色：入ってくる光は黄、はね返る光はオレンジ、水は水色。布は かわいた＝うすい青（#a9c4da）、ぬれた＝こい青（#3f6f99）、あざやかな青（#2f62a0）。布の断面は「いと」の青い丸が並び、すき間は白（空気）か水色（水）。

## 問い

すきとおった水でぬらしたのに、服の色が こく見えるのはなぜ？
（つかみ：うすい青のTシャツにコップの水をこぼすと、ぬれた所だけ こい青。「水に色がついてた？」→ コップの水は すきとおっている）

## 見せ場

- **水に色はない**：コップの水はすきとおっている。服の色（染料）が増えたわけでもない。かわけば元にもどる
- **かわいた布の中は、空気のすき間だらけ**：拡大すると、細い糸（繊維）の間に空気。光は糸と空気の境目に当たるたびに少しずつはね返る。境目が何層にもあるので、白っぽい光がたくさん目にもどる → かわいた青いシャツは、じつは「白っぽい青」
- **水がすき間をうめると、はね返りが減る**：糸と水は、糸と空気より「光の進み方」が似ている（屈折率の差が小さい）。境目ではね返りにくくなり、光は布の奥まで進んで、色のもと（染料）に吸いこまれる → もどる光が減って こく見える
- **どんでん返し：暗いだけでなく、あざやかになる**：白っぽさがとれて「ただの青」になる（ベアード）
- **白い服は、こくならずに すける**：白い布には光を吸う染料がほとんどないので、ぬれると下にあるものの色が見える（オレンジ色のおなかの例）
- **表の水の膜も、光を閉じこめる**：プールにもぐって水面を見上げると、ななめは鏡みたい。同じように、ななめの光は水の膜から外へ出られず下へもどされる（約半分、0.475）
- 締め：砂もコンクリートも、ぬれると こく見える。砂がはね返す光は 0.182 → 0.091 で、ぬれると ほぼ半分。服の布については「まだ研究が必要」と科学者が書いている（わかっていないことは わかっていないと言う）

## 説明の順番（5場面）

1. 水には色がない（でも、ぬれた所だけ こい）　図：入口 `clothes-wet-dark`、`wd-clear`、`wd-half`
2. かわいた布の中は空気のすき間だらけ → 境目でたくさんはね返る → 白っぽい青　図：`wd-dry-bounce`、`wd-whitish`
3. 水がすき間をうめる → はね返りが減って光が奥へ → 染料に吸われる　図：`wd-index`（数字は子どもには出さなくてよい）、`wd-wet-in`、`wd-dye-absorb`
4. だから こく・あざやかに見える。白い服は すける　図：`wd-saturated`、`wd-white-see`
5. （短く）表の水の膜も光を閉じこめる、砂やコンクリートも同じ　図：`wd-tir`、`wd-sand`
6. （入れなくてよい）研究の歴史 `wd-history`、どちらの考えが合う？ `wd-between`、`wd-half-back`、なんでも暗くなるわけではない `wd-exceptions`

予想の3択の案：ぬれた服が こく見えるのは、なぜ？（正解：水が すき間に入って、光が はね返りにくくなるから）。ほかの選択肢は「水に うすい色がついているから」「水で服の色がとけて ひろがるから」など。
または：白いシャツが ぬれると、どうなる？（正解：すけて、下の色が見える）。ほかは「黒っぽくなる」「もっと白くなる」。

## みてみよう（注意書きは必ず入れる）

- 色のついたハンカチを半分だけ水でぬらし、かわいた半分と並べて、どちらが こいか・あざやかかを くらべる。白いハンカチを色紙の上でぬらして、下の色がすけるか予想して見る。かわいたら色がもどるかも見る　図：`wd-look`
- **注意**：水は大人といっしょに、こぼしてもいい場所で使う。こぼれた水はふく（床がすべる）。着ている服をぬらさない

## 言い方の注意

- 「水が服を黒くする」「色がとける」とは言わない。水は布を化学的に暗くするのではなく、一時的にすき通りやすくするだけ（ベアード）
- かわいた布が白っぽいのは、染料で色をつけた糸でも、一本一本の表面がすべての色の光を少しずつはね返すから（ベアード）。「光が染料で白くなる」とは言わない
- 屈折率は「光が中を進むときのおそさの目安」。水は約1.33、空気は1。糸（繊維）の数字は確かめられなかったので言わない（「高い」だけ）
- 表の水の膜の話（全反射）と、すき間の水の話（屈折率の差）は別の理由。両方あると言う。どちらが大きいかは、ものによってちがい、服の布はまだ研究が必要（レクナーとドルフ）。「すりガラスに水をつけると透ける」のたとえは資料で確かめていないので使わない
- 「0.475」は全反射で下へもどされる割合（レクナーとドルフの計算）、「0.182 → 0.091」はオングストローム（1925年）が測った砂のはね返り。子ども向けには「やく はんぶん」
- なんでも暗くなるわけではない（つやのある白いペンキはほとんど変わらない、黒い布は少しつやが出るだけ）。「ぬれると必ず暗くなる」とは言わない

## 出典（概要欄用）

- Lekner & Dorf「Why some things are darker when wet」Applied Optics（1988） https://www.wgtn.ac.nz/scps/staff/pdf/darkerwhenwet.pdf
- Twomey, Bohren & Mergenthaler「Reflectance and albedo differences between wet and dry surfaces」Applied Optics（1986） https://opg.optica.org/abstract.cfm?URI=ao-25-3-431
- Christopher S. Baird（ウェストテキサスA&M大学）「Why does water make a shirt darker?」 https://wtamu.edu/~cbaird/sq/2013/11/06/why-does-water-make-a-shirt-darker
- University of Illinois Physics Van「Why are wet Things Darker?」 https://van.physics.illinois.edu/ask/listing/21080
- NC State University ECE「Why Do Things Look Darker When They're Wet?」 https://ece.ncsu.edu/2024/why-do-things-look-darker-when-theyre-wet
- Jensen, Legakis & Dorsey（MIT）「Rendering of Wet Materials」 https://groups.csail.mit.edu/graphics/pubs/wet_materials_egwr99.pdf
