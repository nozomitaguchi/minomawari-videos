# mikan-segments（みかんの房）動画用メモ

元記事：[みかんの中は、どうして小さな袋（房）に分かれているのか…](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/mikan-segments.md)（2026-11-29 作成）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/mikan-segments/ （もの「みかん」 https://nozomitaguchi.github.io/everyday-trivia/i/mikan/ の中）
図：`everyday-trivia/assets/figures-mikan2.js`（名前は `ms-` ではじまる。いちばん上の絵は `mikan-segments`。よこぎりの だんめんは `section(cx, cy, r, { n: ふさの かず, hollow: まんなかが あく, seeds: true か ふさの番号の配列, hi: めだたせる ふさ, peel, flesh, sac, core })`、しぼうの だんめん（みどり、へやと たねの もと）は `ovarySec(cx, cy, r, n)`、はな（うえから）は `flower(cx, cy, s)`、めしべ（よこから）は `pistil(x, y, s)`、まるごとの みかん（うえから。`dots: n` で へたを とった あとの ぼつぼつ）は `wholeTop(cx, cy, r, { dots, disc, green })`、とった へた（うら）は `hetaPiece(x, y, r, n)`、むいた みかん（よこから）は `peeled(cx, cy, rx, ry, n)`、ふさ 1つは `seg(x, y, h)`、へや 1つ（つぶつぶが のびる だんかい 0〜3）は `room(cx, top, h, stage)`、つぶつぶ 1つ（さいぼう・あまみ）は `sacBig(x, y, h, { cells, cellR, fill, sugar })`）
白いすじの回（`mikan-white-threads`、完成）の図 `assets/figures-mikan.js` も同じ色づかいなので、むいた みかんや つぶつぶの絵を まぜて使える。
色の約束：かわ＝だいだい、しぼう・わかい み＝みどり、ふくろの まく（へやの かべ）＝しろい ふちどり、つぶつぶ＝うすい だいだい、たね＝クリームに ちゃいろの ふち、かふん＝きいろ

## 問い

みかんの中は、どうして小さな袋（房）に分かれているの？
答えの軸：**みかんは、はなの めしべの ねもと「しぼう」が そだった もの。しぼうは はなが さく ときから、もう ちいさな へやに わかれて いて、へやの かずだけ ふさが できる。へやの かべが ふさの うすい ふくろに なり、なかの つぶつぶは その かべから はえて へやを うめる。だから おおきく なっても、ふさは わかれた まま。**

## 見せ場

- 予想の3択の例：「みかんの なかが ふさに わかれて いるのは なぜ？」（たべやすいように みかんが じぶんで わかれた／はなの ときから へやに わかれて いた／おおきく なる ときに われた）→ 正解は「はなの ときから へやに わかれて いた」。正解の番号は cast.py に従う
- **へたの うらの ぼつぼつ＝ふさの かず**（`ms-heta-dots`、`ms-look-count`）：いちばんの見せ場。へたを とって ぼつぼつを かぞえ（たとえば 10こ）、むいて ふさを かぞえると おなじ！ つかみか みてみようで使う。「へたを とおる とおりみちが ふさの かずだけ ある から」（農林水産省）
- **はな → しぼう → みかん**（`ms-ovary`、`ms-petal-fall`）：しろい はなの まんなかの めしべ、はなびらが ひらひら おちて、みどりの たまが ふくらむ アニメ
- **しぼうの なかは もう へや**（`ms-rooms`）：みどりの しぼうを よこに きると へやが わに ならぶ → そのまま みかんの だんめんに 変わる（へやの かず＝ふさの かず）。モーフィングで見せたい
- **つぶつぶが にょきにょき**（`ms-sac-grow`）：へやの かべ（おもに せなかがわ）から ちいさな でっぱりが はえ、のびて、へやを いっぱいに うめる。3だんかいの アニメ
- **ふくろの まく＝へやの かべ**（`ms-membrane`）：だんめんから ふさ 1つに ズーム
- **3つの じき**（`ms-stages`）：ふえる → ふくらむ（みずが たまる）→ じゅくす（あまく なる）。うんしゅうみかんは はなから 5〜6かげつ、バレンシアオレンジは 12〜14かげつ
- **たねは うちがわの かど**（`ms-seed-place`）／**うんしゅうみかんに たねが ない わけ**（`ms-seedless`、`ms-kishu`）：かふんが うまく そだたず、うけなくても みが ふとる。おやの きしゅうみかんは ちいさくて たねが たくさん
- **ほかの かんきつ**（`ms-compare`、`ms-center`）：きんかん 3〜5、かんきつの おおく 8〜15、グレープフルーツは 17〜18の ことも。よこに きると みかんは まんなかが あいて いる ことが おおく、オレンジは つまって いる

## 場面の順番（説明は5場面）

1. みかんの はな → めしべの ねもと「しぼう」→ はなびらが おちて みどりの みに（`ms-ovary`、`ms-petal-fall`）
2. しぼうを よこに きると、はなの ときから もう へやに わかれて いる。へやの かず＝ふさの かず（`ms-rooms`）
3. つぶつぶは へやの かべから はえて、のびて、へやを うめる。へやの かべが ふさの ふくろの まくに なって のこる（`ms-sac-grow`、`ms-membrane`）。ふえる → ふくらむ → あまく なる（`ms-stages`）
4. たねは へやの うちがわの かど。うんしゅうみかんは かふんが うまく そだたず、うけなくても みが ふとるので たねが ない（`ms-seed-place`、`ms-seedless`）
5. へたの うらの ぼつぼつ＝ふさの かず（`ms-heta-dots`）。ほかの かんきつは ふさの かずが ちがう（`ms-compare`）

時間が足りなければ省く：`ms-stages`、`ms-kishu`、`ms-center`、`ms-ten-bags`（「10ふくろ いじょうが おいしい ようです」は 愛媛県の資料の ことば。言うなら「ようです」を のこす）。

みてみよう：へたを とって うらの ぼつぼつを かぞえ、かわを むいて ふさを かぞえて、おなじか くらべる（`ms-look-count`）。おとなに よこに きって もらい、まんなかが あいて いるか、たねの ある かんきつなら たねが うちがわの かどに あるか みる（`ms-look-center`）。

## 注意書き・言いかたの注意

- 「みてみよう」では **かわを むく まえに てを あらう・たべるのは おとなに きいてから・ほうちょうは おとなが つかう・たねは くちに いれない** を言う
- 「みかんが たべやすいように わかれた」とは言わない（なぜ しぼうが へやに わかれる つくりに なったか＝進化の理由は、確かめられて いない。inbox.md）
- へたの ぼつぼつと ふさが おなじ かず なのは **農林水産省（aff 2017年1月号）の説明**。「いつも ぴったり」と言いきらず「おなじ かずに なって いるんだって」「かぞえて たしかめて みよう」に とどめる。うんしゅうみかんの ふさの かずの はば（10〜12 など）は確かめていないので言わない。数字は「かんきつの おおくは 8〜15」（ミカン属全体、フロリダ大学の講座資料）だけ
- 「へやの かず＝ふさの かず」の数字の例は **バレンシアオレンジ**（8〜12の しんぴ → 8〜12の ふさ、Coggins）。うんしゅうみかんの 数字としては言わない。こどもむけには「しんぴ」は出さず「へや」でよい
- つぶつぶは「へやの かべから はえる（おもに せなかがわ、一部は わき）」。ふくろの まくは「ないかひ（実の かわの いちばん うちがわ）」
- たねが ない わけは「かふんが うまく そだたない（ゆうせいふねん）・めしべの がわも たねが できにくい・うけなくても みが ふとる（たんいけっか）」（Montalt ほか 2021）。こどもむけは「かふんが うまく そだたない。でも みは ふとる」で よい
- 「白いすじ＝アルベド」とは言わない（白いすじの回と同じ。農林水産省の同じページには「白い筋＝アルベド」と書いて あるが、愛媛県の資料では べつもの）
- 白いすじの回と 重ねすぎない：すじ（いかんそく）の話は「へたから ふさの かずだけ とおりみちが ある」の ひとことに とどめる
- 吹き出しの例：おとうと「ぜんぶ いっしょに たべたい！」／おねえちゃん「ぼつぼつ、10こ あった！」／カメレオン（ルーペで へたの うらを のぞく）

## 出典

- 愛媛県「愛媛みかんのはなし」p.20（じょうのうは花の子房が生長したもの、10ふくろ以上がおいしいようです）https://www.pref.ehime.jp/uploaded/attachment/74172.pdf
- 農林水産省「特集1 みかん(5)」aff 2017年1月号（ヘタの裏の突起と房の数は同じ）https://www.maff.go.jp/j/pr/aff/1701/spe1_05.html
- Coggins CW Jr.「Fruit Development and Senescence」（フロリダ大学 IFAS のかんきつ講座資料）https://irrec.ifas.ufl.edu/flcitrus/pdfs/short_course_and_workshop/citrus_flowering/Coggins-Fruit_Development_and_Senescence.pdf
- 「Fruit Structure and Composition」（フロリダ大学 IFAS のかんきつ講座資料）https://irrec.ifas.ufl.edu/flcitrus/pdfs/short_course_and_workshop/maturity_and_packinghouse_procedures/Fruit_Structure_and_Composition.pdf
- Sadka A ほか「Primary Metabolism in Citrus Fruit as Affected by Its Unique Structure」Frontiers in Plant Science 10:1167（2019）https://www.frontiersin.org/journals/plant-science/articles/10.3389/fpls.2019.01167/full
- Montalt R ほか「Parthenocarpy and Self-Incompatibility in Mandarins」Agronomy 11(10):2023（2021）https://www.mdpi.com/2073-4395/11/10/2023
- 農研機構 果樹茶業研究部門「Fruit & Tea Times No.5」藤井浩「温州みかんのルーツ」（2017）https://www.naro.go.jp/PUBLICITY_REPORT/publication/files/Fruit_Tea_Times_No5.pdf
