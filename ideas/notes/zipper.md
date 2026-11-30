# zipper（ファスナーは、取っ手を動かすだけで、どうして歯がかみ合う？）動画用メモ

元記事：[ファスナーは、取っ手を動かすだけで、どうして歯がかみ合うのか…](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/zipper-slider.md)（2026-12-01 作成）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/zipper-slider/
図：`everyday-trivia/assets/figures-zipper.js`（名前は `zp-` ではじまる。いちばん上の絵は `zipper-slider`）。
- まえから みた ファスナーは `zipFront(cx, いちばんしたのy, はのかず, スライダーのうえのはしのたかさ)`。4つめの数を少しずつ大きくすると、スライダーが上がって閉まるアニメがそのまま作れる（したは かみあい、うえは V の字に ひらく）
- スライダーの中（上の板をとった図）は `cut(cx, かたぐちのy, { s, h, dT, extra, shift })`。`shift` を 0→7 と動かすと、はが みちの 中を すすむ（はの あいだが 7×s）
- よこから みた いれこは `sideStack(x, y, かず)`、オートロックは `lockSide(x, y, ロック中か)`
色の約束：ひだりの は＝あお、みぎの は＝だいだい、テープ＝うすき、スライダー＝はいいろ、まんなかの はしら（案内柱）＝むらさき、ひきて＝あか、つめ＝みどり、ばね＝きいろ

## 問い

ファスナーは、取っ手（引手）を動かすだけで、どうして左右の歯がかみ合うの？
答えの軸：**歯はどれも、表がぽこっとでっぱり、裏がへこんだ同じ形で、左右のテープに互い違いにならんでいる。スライダーの中は「Y」の字の道。左右の肩口から1列ずつ入った歯は、出口に向かってせまくなる道（ななめのかべ）でまん中へ寄せられ、でっぱりがとなりの歯のへこみにすっぽり入る。だから、スライダーを通ったところだけが1本の列になる。開けるときは、道のまん中の柱が歯を左右にわける。**

## 見せ場

- 予想の3択の例：「スライダーの なかで なにが おきて いる？」（せまく なる みちが みぎと ひだりの はを よせて、はめて いる／なかの のりで はを くっつけて いる／じしゃくで はを ひっぱりあって いる）。正解は「せまく なる みちが よせて はめる」。正解の番号は cast.py に従う
- **うわぎの ファスナーを ジーッと しめる**（`zipper-slider`）。つかみ。「ひっぱる だけで、どうして しまるの？」
- **はを おおきく すると、おもては ぽこっ、うらは へこみ**（`zp-element`）。どの はも おなじ かたち
- **みぎと ひだりが ひとつずつ たがいちがい**（`zp-stagger`）→ **よこから みると カップを かさねたみたいな いれこ**（`zp-nest`）
- **スライダーの うえの いたを パカッと とると、なかは ワイの じの みち**（`zp-slider-inside` → `zp-y-in`）。ここが一番の見せ場。`cut()` の `shift` を動かして、肩口から入った あお と だいだい の はが、みちが せまく なる ところで まんなかへ よって、カチッ カチッと はまって したの くちから 1れつで でて くる アニメ（`zp-y-merge`、`zp-ride`）
- **さげると、むらさきの はしらが はを わける**（`zp-open`）。同じ `cut()` で `shift` を逆に動かす
- おまけ：まげても はずれない（`zp-bend`）、うえどめ・したどめ（`zp-stops`）、ひきてを はなすと ばねで つめが はの あいだに はいって とまる（`zp-autolock`）、コイル・プラスチック・きんぞく（`zp-types`）、むかしは かぎと わっか（1893ねん、`zp-judson`、`zp-hooks`）→ 1917ねん かぎなし（`zp-sundback`）→ 1923ねん ながぐつで「ジッパー」（`zp-goodrich`）、ねんぴょう（`zp-timeline`）— 時間が足りなければ省く

## 場面の順番（説明は5場面）

1. ファスナーは テープと、テープの ふちに ならんだ ちいさな は（エレメント）と、ひきての ついた スライダーで できて いる（`zp-parts`）
2. はは どれも おなじ かたちで、おもてが でっぱり・うらが へこみ。みぎと ひだりに ひとつずつ たがいちがいに ならぶ（`zp-element`、`zp-stagger`）。かみあうと、でっぱりが となりの はの へこみに はいる（`zp-nest`）
3. スライダーの なかは ワイの じの みち。うえと したの いたを まんなかの はしらが つないで いて、みぎと ひだりの かたぐちから はが 1れつずつ はいる（`zp-slider-inside`、`zp-y-in`）
4. みちは したの くちへ いくほど せまく なり、ななめの かべが はを まんなかへ よせる。でっぱりの ななめの さきが あいての うえを すべって、へこみに すっぽり（`zp-y-merge`、`zp-ride`）。だから スライダーを とおった ところだけ 1ぽんの れつに なる（`zp-close`）
5. さげると、まんなかの はしらが かみあった はを みぎと ひだりに わける（`zp-open`）。（あれば）ひきてを はなすと ばねで つめが はの あいだに はいって とまる スライダーも ある（`zp-autolock`）

みてみよう：うわぎの ファスナーを おとなと いっしょに ゆっくり うごかして、スライダーの うえの 2つの くちと、したの 1つの くちを くらべる。かみあった はを ゆびで なぞって「ひだり・みぎ・ひだり・みぎ」と かぞえる（`zp-look`）。

## 注意書き・言いかたの注意

- **ファスナーを うごかす ときは、あご・くび・ゆび・かみのけを はさまないように、かおを はなして ゆっくり。うごきにくい ときは むりに ひっぱらない。ひきてや スライダーを くちに いれない**。動画の「みてみよう」とおわりで必ず言う（東京都のヒヤリ・ハット調査に「コートのファスナーを閉めた時にあごを挟んで内出血」の例。むりに動かすと歯がいたむ：YKKアメリカ）
- 「ななめに であうので ひとつずつ じゅんばんに はまる」「てで おしつけても はまらない」とは言わない（確かめた資料にそこまで書いていない）。言えるのは「みちが せまく なって よせる」「ななめの さきが すべって はいる」「とおった ところだけ かみあう」
- スライダーの中の道を「ワイの じ」と言うのは、スンドバックの特許の「Y-shaped channel」から。まんなかの柱は特許では「舌（tongue）」、日本の特許では「案内柱」「連結柱」。動画では「まんなかの はしら」
- 「チャック」という よびかたの由来は言わない（確かめていない）
- ねんだいは：1893ねん ジャドソンの「かぎと わっか」（シカゴ万博で ほとんど注目されなかった）、1913ねん スンドバックの さいしょの とっきょは まだ かぎ、1917ねん かぎなし（1914ねん出願）、1918ねん 海軍が ひこうふく 1まんちゃくぶん、1923ねん グッドリッチの ゴムの ながぐつで「ジッパー」（おとから）。「さいしょに はつめいした ひと」を1人に決めつけない
- 金属・コイル・プラスチックの「どれが多い」などの数は言わない（確かめていない）。YKKの世界シェアも言わない
- 吹き出しの例：おとうと「ジーッて しまった！」／おねえちゃん「ひだり・みぎ・ひだり・みぎ！」／カメレオン（ルーペで スライダーの したの くちを のぞく）

## 出典

- Gideon Sundback「Separable fastener」US1219881（1914年出願、1917年特許）https://patents.google.com/patent/US1219881
- Gideon Sundback「Separable fastener」US1060378（1908年出願、1913年特許、かぎとわっか）https://patents.google.com/patent/US1060378
- 織田潔（吉田工業）「スライドフアスナー用のスライダー」特開昭58-7203（1981年出願）https://patents.google.com/patent/JPS587203A/ja
- 「気密・水密性スライドファスナー用スライダー」特許第3659325号（2005年発行）https://patentimages.storage.googleapis.com/18/76/9b/11d820fd92198f/JP3659325B2.pdf
- 明石俊次・織田潔（ワイケイケイ）「自動停止装置付スライダー」実公平7-21125（1988年出願）https://patents.google.com/patent/JPH0721125Y2/ja
- YKK Americas「FAQs」https://ykkamericas.com/about-us/faqs/
- YKK Americas「History of the Zipper」（2022）https://ykkamericas.com/history-of-the-zipper/
- Trivantage「Breaking Down YKK Zipper Terminology」（2025）https://www.trivantage.com/blog/products/breaking-down-ykk-zipper-terminology
- Lemelson-MIT Program「Whitcomb Judson」https://lemelson.mit.edu/resources/whitcomb-judson
- Smithsonian NMAH「Sundback's Modern Slide Zipper Patent Model, 1915」https://www.si.edu/object/nmah_860486
- Smithsonian Libraries ブログ（Ninette Dean）https://blog.library.si.edu/?p=588
- Hagley Museum and Library（2021）https://www.hagley.org/research/news/hagley-vault/here-hagley-we-love-inventions-big-and-small
- Cynthia Green「How WWI Made the Zipper a Success」（JSTOR Daily、2018）https://daily.jstor.org/how-wwi-made-the-zipper-a-success/
- 東京都生活文化局「ヒヤリ・ハット調査より」子ども服（PDF）https://www.shouhiseikatu.metro.tokyo.lg.jp/anzen/publication/documents/kodomohuku1.pdf
