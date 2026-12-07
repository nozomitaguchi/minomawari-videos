# underwater-voice（水の中ではお話できない）動画用メモ

元記事：[水の中では、どうしてお話できないのか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-underwater.md)（公開ページ https://nozomitaguchi.github.io/everyday-trivia/t/voice-underwater/ ）
図はすべて `everyday-trivia/assets/figures-underwater-voice.js`（2026-12-08 作成、19枚、名前は `uv-*` と入口の `voice-underwater`）。図鑑の「もの」は既存の `voice`（こえ、からだ）に「しくみ」として追加。
図の色：こえ＝オレンジの なみ、はねかえった おと＝あお、くうき＝しろ、みず＝みずいろ、あわ＝しろい まる。
12/8 に子どもから出た問い。

## 問い

水の中では、どうしてお話できないの？
（つかみ：プールでもぐって、友だちに「おーい」。口からぶくぶくあわが出るだけで、友だちは「？」。声はどこへ行っちゃったの？）

## 見せ場

- **声は空気でつくる**：声は、肺（むね）の空気がのどの「声帯（せいたい）」の間を速く通って、声帯をふるわせた音。声帯は閉じたり開いたりをくり返してふるえる（子どもは1秒に約300回）。のど・口・鼻で響かせ、舌とくちびるで ことばにする（NIDCD、ボイス・ファウンデーション）
- **水の中では空気があわになる**：声を出すには空気を出しつづける。水の中では、その空気があわになって にげていき、あわが音をたてる。水中で話す人は、息を止めて あわの音がおさまるのを待つと聞きとりやすくなる（アメリカ海軍の研究者サージェント、1968年）
- **いちばんの見せ場：さかいめで はね返る**：声のふるえは口の中の「空気」で生まれる。まわりの「水」に移ろうとすると、さかいめで ほとんど はね返る。通りぬけるのは 1000のうち 1くらい（音のエネルギーの約0.1％。フィジックス・ワールド 2018。大学の講義ノートの計算でも3500のうち4、約30デシベル）
- **なぜ はね返る？**：水は空気より ずっと重くて、音にとって約3600倍「押しにくい」相手。軽い空気がふるえても、重い水はほとんど動かない（ボールが大きな箱に当たって はね返る絵）
- **どっち向きも同じ**：水の中で生まれた音も、さかいめで はね返って水にとどまる。だから、もぐった子とプールサイドの大人の間でも、声はほとんど行き来しない
- **どんでん返し：水は音を伝えないの？ → ちがう**：水の中の音は1秒に約1500m、空気（約340m）の4倍以上速い（NOAA）。ダイバーにも船のエンジンの音は聞こえる。困るのは「空気→水」の乗りかえ
- **聞く耳も こまる**：耳を水に入れると、綿をつめたように小さく聞こえ、音がどこから来るかも わかりにくい（キャスパーさんとバビナさん 2022）
- 締め：だからダイバーは手で話す（「だいじょうぶ」、親指を上に向けて「上がろう」。PADI）

## 説明の順番（5場面）

1. 声は、むねの空気で のどの声帯を ふるわせて出す　図：入口 `voice-underwater`、`uv-kid-oi`、`uv-lungs`、`uv-folds`（`uv-mouth` は入れなくてよい）
2. 水の中で声を出すと、空気は あわになって にげる　図：`uv-bubbles`
3. 口の空気から まわりの水へ → さかいめで はね返る（1000のうち1）　図：`uv-mouth-water`、`uv-boundary`、`uv-push`
4. どっち向きも はね返る（もぐった子とプールサイド）。でも水そのものは音を速く伝える　図：`uv-poolside`、`uv-speed`、`uv-boat`
5. 耳も水の中では小さく聞こえる → ダイバーは手で話す　図：`uv-ear-cotton`、`uv-direction`、`uv-hands`
入れなくてよい：`uv-ear-same`（耳の中の小さな骨の話）、`uv-ear-path`、`uv-ear-debate`（どの道で耳の奥にとどくかは研究中、という話。大人向け）

予想の3択の案：水の中で お話が とどかないのは、なぜ？（正解：声の ふるえが、空気と 水の さかいめで ほとんど はね返るから）。ほかの選択肢は「水の中では 音が 消えてしまうから」「水が 耳を ふさいで 何も聞こえなくなるから」。正解のあとで「水の中でも音は消えない。むしろ4倍以上速い」「耳も少し聞こえにくくなるけど、何も聞こえないわけではない（船の音は聞こえる）」と、ほかの選択肢がなぜ違うかを1行ずつ言う。

## みてみよう（注意書きは必ず入れる）

- おふろで大人といっしょに、口だけを水につけて「あー」と言ってみる。声のかわりに何が出てくるか、先に予想してから（答え：あわ。声には空気がいる）　図：`uv-look`
- **注意**：かならず大人といっしょ。すぐに顔を上げて息をする。水は飲まない。プールでも、もぐって話そうとして息を止めつづけない。苦しくなる前に顔を上げる

## 言い方の注意

- 「水の中では音が伝わらない」とは言わない。水は音をよく、速く伝える。伝わらないのは「空気→水」の さかいめ
- 「何も聞こえない」とは言わない。「小さく聞こえる」「どこから来るかわかりにくい」
- 0.1％ は「1000のうち1くらい」と言う（子ども向けに％は使わない）。3600倍は「ずっと重くて押しにくい」くらいでよい（数字を出すなら「約3600倍」）
- 水の中の音が「どの道で耳の奥にとどくか」は研究者の間でまだ決まっていない（耳の穴・骨・その両方の説）。動画では言わないか、「まだ研究中」とだけ言う
- 音の速さ：空気 約340m／秒、水（海の水）約1500m／秒（NOAA）。「4倍以上」と言う（「4.5倍」は出典にない）
- 方向がわかりにくい理由（左右の耳にとどく時間の差など）は確かめられなかったので言わない
- 「人は水を吸って息はできない」は言ってよいが、「肺が水でいっぱいなら話せる」というベアードさんの話は、子どもがまねしないよう動画では使わない
- 声帯がふるえる回数（子ども約300回／秒）はボイス・ファウンデーションの値

## 出典（概要欄用）

- NIDCD「How Does the Human Body Produce Voice and Speech?」 https://www.nidcd.nih.gov/news/multimedia/how-does-human-body-produce-voice-and-speech-text-version
- NIDCD「Taking Care of Your Voice」 https://www.nidcd.nih.gov/health/taking-care-your-voice
- The Voice Foundation「Understanding Voice Production」 https://voicefoundation.org/health-science/voice-disorders/anatomy-physiology-of-voice-production/understanding-voice-production/
- R. L. Sergeant「Voice Communication Problems in Spacecraft and Underwater Operations」（1968） https://apps.dtic.mil/sti/pdfs/AD0642825.pdf
- C. S. Baird（ウェスト・テキサスA&M大学）「How does sound going slower in water make it hard to talk to someone underwater?」（2013） https://wtamu.edu/~cbaird/sq/2013/11/12/how-does-sound-going-slower-in-water-make-it-hard-to-talk-to-someone-underwater/
- Physics World「How to eavesdrop on underwater conversations」（2018） https://physicsworld.com/a/how-to-eavesdrop-on-underwater-conversations/
- ダルムシュタット工科大学 講義ノート「Reflection and Impedance」 https://theorie.ikp.physik.tu-darmstadt.de/qcd/moore/ph224/notes/lecture18.pdf
- NOAA「How far does sound travel in the ocean?」 https://oceanservice.noaa.gov/facts/sound.html
- B. M. Casper, M. A. Babina「Human Hearing in the Underwater Environment」（Acoustics Today 2022） https://acousticstoday.org/issues/2022AT/Spring2022/files/basic-html/page23.html
- PADI「Scuba Diving Hand Signals」 https://blog.padi.com/scuba-diving-hand-signals/
