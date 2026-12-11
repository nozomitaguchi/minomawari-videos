# cat-eyes-glow（ネコの目は、どうして暗いところで光るの？）動画用メモ

元記事：[ネコの目は、どうして暗いところで光るのか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/cat-eyes-glow.md)（2026-12-11 作成）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/cat-eyes-glow/
図：`everyday-trivia/assets/figures-cat-eyes.js`（名前は `ceg-` ではじまる。いちばん上の絵は `cat-eyes-glow`）。
- ネコの顔は `catFace(x, y, 大きさ, 'glow'|'open'|'dark'|'red-blue', 毛の色)`、懐中電灯は `torch(x, y, 大きさ, on)`、目の断面は `eyeSec(cx, cy, r, タペタムあり?)`
- 色の約束：ライトの光＝黄、はね返った光＝緑の点線、網膜＝ピンク、タペタム＝緑、夜＝こい青

## 問い

ネコの目は、どうして暗いところで光るの？
答えの軸：**ネコの目は自分で光っているのではない。目の奥の網膜のうしろに、鏡のような「タペタム」があり、ライトの光をはね返している。はね返った光でもう一度見られるので、ネコは人の約6分の1の明るさでも見える。人の目にはタペタムがない。**

## 見せ場

- 予想の3択の例：「ネコの めが ひかるのは なぜ？」（めの おくの かがみが ひかりを はねかえす／めが じぶんで ひかりを だす／なみだが ひかる）。正解は「かがみ」。※誤答を「ちがう」と理由づけしない（「自分で光を出していない」は出典あり、言ってよい）
- **つかみ：夜道で懐中電灯の光が当たると、ネコの目が緑にピカッ**（`cat-eyes-glow`）
- **ライトなし＝光らない／ライトあり＝光る**（`ceg-not-emit`）。光を出していない証拠
- **いちばんの見せ場：目の断面で、黄色い光が入り、網膜を通りぬけ、うしろのタペタムではね返って緑の点線でもどる**（`ceg-reflect`）→ **同じ光を2回つかまえる**（`ceg-second-chance`）
- **ライトを持った人には光って見えて、横の人にはあまり見えない**（`ceg-behind-light`）。光は来た方へもどる
- 数字：**人の約6分の1の明るさで見える**（`ceg-dim`）、そのかわり**くっきり見るには約7倍近づく**（`ceg-blur`）
- **イヌ・ウシ・ウマ・ワニにもある、人・サル・ブタ・鳥にはない**（`ceg-animals`）。夜に動く動物に多い（`ceg-day-night`）
- おまけ：光る色は動物や角度でちがう（ネコは黄みどり、ワニは赤オレンジ〜ピンク）（`ceg-colors`）、左右で目の色がちがうネコは青い目だけ赤く光ることも（`ceg-blue-eye`）、人の写真の赤目は血の色（`ceg-human`、元記事 photo-red-eye）

## 場面の順番（説明は5場面）

1. ネコの目は自分で光っていない。ライトがないと光らない（`ceg-not-emit`）
2. 目の奥、光を感じる膜（あみまく）のうしろに、かがみのような「タペタム」がある（`ceg-reflect`）
3. はね返った光でもう一度見る。だから暗いところでもよく見える。人の約6分の1の明るさで（`ceg-second-chance`、`ceg-dim`）
4. はね返った光は来た方へもどるので、ライトのすぐうしろの人に光って見える（`ceg-behind-light`）
5. イヌやウシやワニにもあるが、人にはない（`ceg-animals`、`ceg-human`）

みてみよう：夜にとったペットや家族の写真で、ネコの目と人の目の色をくらべる（`ceg-look`）。

## 注意書き・言いかたの注意

- **動物の目に懐中電灯やフラッシュを近くから当てない**（まぶしくて、こわがらせる）。みてみようとおわりで必ず言う
- 「フクロウにもある」は言わない（資料で食いちがうため記事から外した）
- ネコのタペタムの成分は「リボフラビン（ビタミンBのなかま）」まで。亜鉛は言わない
- 「6分の1」は出典では16%。「やく 6ぶんの 1」と言う
- 吹き出しの例：おとうと「ネコの め ひかった！」／おねえちゃん「かがみ なんだ！」／カメレオン（ルーペで目の断面をのぞく）

## 出典

- Braidee Foote「Why do cats' eyes glow in the dark?」The Conversation（WGBH、2022）https://www.wgbh.org/news/national/2022-04-11/why-do-cats-eyes-glow-in-the-dark
- Texas Parks and Wildlife「Young Naturalist: Eyeshine」https://tpwd.texas.gov/publications/nonpwdpubs/young_naturalist/animals/eyeshine/index.phtml
- Ollivier FJ ほか「Comparative morphology of the tapetum lucidum」Veterinary Ophthalmology（2004）https://pubmed.ncbi.nlm.nih.gov/14738502/
