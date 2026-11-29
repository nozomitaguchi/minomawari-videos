# bread-holes（パンの穴）動画用メモ

元記事：[パンの中に穴がたくさんあるのはなぜか…](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bread-holes.md)（2026-11-29 作成）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/bread-holes/ （もの「パン」 https://nozomitaguchi.github.io/everyday-trivia/i/bread/ の中）
図：`everyday-trivia/assets/figures-bread.js`（名前は `br-` ではじまる。いちばん上の絵は `bread-holes`。しょくパン 1まいは `shokupan(cx, cy, w, { seed, holes })`、フランスパンの わぎりは `baguette(cx, cy, rx, ry, { seed, holes })`、きじの かたまり（くうきの あわ つき）は `doughBlob(cx, cy, rx, ry, { n, rmin, rmax, seed })`、ひとつの あわ（グルテンの まくの ふうせん）は `film(cx, cy, r, { gas })`、イーストは `yeast(x, y, r)`、たんさんガスの つぶは `gas(x, y)`、アルコールの つぶは `alc(x, y)`、オーブンは `ovenBox(x, y, w, h)`、おんどけいは `thermo(x, y, h, lv, marks)`、ボウルは `bowl(cx, cy, w)`）
色の約束：くうきの あわ＝しろ（はいいろの ふち）、たんさんガス＝あおい つぶ、アルコール＝むらさきの つぶ、みず＝みずいろ、イースト＝きいろ、グルテン＝ちゃいろの せん、やけた あな＝こい クリーム

## 問い

パンの中に、穴がたくさんあるのはなぜ？
答えの軸：**穴のもとは、イーストがあけたのではなく、生地をこねたときに入った空気の小さな泡。イーストが出す炭酸ガスは、まず生地の水にとけ、水がいっぱいになってから泡にたまって、グルテンの膜の泡を風船のようにふくらませる。オーブンで60℃をこえると、でんぷんが固まって、泡の形がそのまま穴としてのこる。**

## 見せ場

- 予想の3択の例：「パンの あなの もとは なに？」（イーストが ほった あな／こねる ときに はいった くうきの あわ／やく ときに でた けむり）→ 正解は「くうきの あわ」。正解の番号は cast.py に従う
- **きったら あなだらけ**（`bread-holes`）：つかみ。あさごはんの しょくパンと フランスパンを きる場面から（きるのは おとな）
- **こねると グルテン**（`br-gluten`）：こむぎこ＋みず → こねる → のびる あみ。ゴムの ように のびて もどる
- **あなの もとは くうき**（`br-mix-air`）：ボウルで こねると、そとの くうきが まきこまれて ちいさな あわに。いちばんの「へぇ」
- **あとから くうきは はいらない**（`br-no-new-air`）：こねる ときだけ ✓、そのあとは ✕。のばすと あわが わかれて ふえるだけ
- **イーストは ちいさな いきもの**（`br-yeast`）：とうを たべて たんさんガスと アルコールを おなじ かずずつ。1グラムに 100おく
- **ガスは まず みずに とける**（`br-co2-water`）：みずが いっぱいに なってから、やっと あわへ。あおい つぶが あわに ながれこむ アニメ
- **ふうせんの ように ふくらむ**（`br-balloon`）：グルテンの まくを ガスが おす。きじは やく 3ばいに
- **オーブンで かまのび**（`br-oven-spring`）→ **アルコールが さきに、みずの ゆげが あとから**（`br-steam`、78.4ど と 100ど）
- **60どで かたまる**（`br-set`）：やわらかい あわ → かたまって あなが のこる。おんどけいが 60どを こえる アニメ
- **とじた あわが つながる**（`br-sponge`）：やきあがる すこし まえ、まくが やぶれて スポンジに
- **しょくパンと フランスパン**（`br-ingredients`、`br-mix-level`、`br-sheet`、`br-shokupan-mold`、`br-roll-cut`、`br-compare-crumb`）：フランスパンは こむぎこ・みず・しお・イーストだけで、こねるのを すこしで やめるので あわが すくなく まくが あつい。しょくパンは きじを 6つに わけて うすく のばし、ぼうに まいて Uの じで かたに つめるので、あわが ふえて きめが こまかい

## 場面の順番（説明は5場面）

1. こねると グルテンが できる。こねる ときに くうきが まきこまれて ちいさな あわに（`br-gluten`、`br-mix-air`）。そのあとは あたらしい くうきは はいらない（`br-no-new-air`）
2. イーストは とうを たべて たんさんガスと アルコールを だす（`br-yeast`）。ガスは まず みずに とけ、いっぱいに なってから あわへ（`br-co2-water`）
3. グルテンの まくの あわが ふうせんの ように ふくらみ、きじは やく 3ばいに（`br-balloon`）
4. オーブンで かまのび（`br-oven-spring`）。60どを こえると でんぷんが かたまって、あなの かたちが のこる（`br-set`）。やきあがる すこし まえに まくが やぶれて スポンジに（`br-sponge`）
5. しょくパンの あなが こまかく そろうのは、6つに わけて うすく のばし、まいて かたに つめるから。フランスパンは こねるのを ひかえて あわが すくない（`br-mix-level`、`br-shokupan-mold`、`br-compare-crumb`）

時間が足りなければ省く：アルコールと ゆげの おんど（`br-steam`）、5ミリと 10ミリの くらべ（`br-sheet`）、まいて きる はなし（`br-roll-cut`）、ざいりょうの くらべ（`br-ingredients`）。

みてみよう：しょくパンと フランスパンの きりくちを ならべて、どっちの あなが おおきいか、そろって いるかを よそうしてから みくらべる（`br-look-compare`）。きりくちの あなを むしめがねで のぞいて、となりの あなと つながって いる ところを さがす（`br-look-sponge`）。

## 注意書き・言いかたの注意

- 「みてみよう」では **パンを きるのは おとな（ナイフは さわらない）、やいた あとの パンや トースター・オーブンは あついので さわらない** を必ず言う。たべるのは おとなに きいてから
- 「イーストが あなを あける」とは言わない。あわの もとは こねる ときに はいった くうき（井上好文の講演、Sroan ほか 2009）。イーストの ガスは その あわに たまる
- 「ガスは すぐ あわに はいる」とは言わない。まず みずに とけて、みずが いっぱいに なってから（Campden BRI）
- 「フランスパンの あなは おおきい」と言いきらない。確かめたのは「でんとうてきな フランスパンは こねる程度が低く、あわが すくなく まくが あつい」（井上の講演）と、「美しく ちらばった 大小の 気泡が 発酵が うまく いった しるし」（日清製粉）まで。「おおきい あなと ちいさい あなが まじる」なら言ってよい
- しょくパンの あなが「たてながに みえる」とは言わない（確かめていない）。「まいて ちがう むきに きると、あわの かずが おおい めんが でる」までは言ってよい
- イーストの しぬ おんど、グルテンが かたまる おんどの 数字は言わない（確かめていない）。数字は 60ど（でんぷんの こか）、78.4ど（アルコール）、100ど（みず）、やく 3ばい、1グラムに 100おく、6つに わける、5ミリ・10ミリ だけ
- 「いきもの」の イーストを こわがらせない。「パンを ふくらませて くれる ちいさな なかま」くらいに
- 吹き出しの例：おとうと「あな、だれが あけたの？」／おねえちゃん「ふわふわ なのは あなの おかげ？」／カメレオン（ルーペで あわの まくの グルテンを のぞく）

## 出典

- 井上好文（日本パン技術研究所）講演録「パンを科学する －パンの多様性とパン選びのポイント－」https://www.jafs.org/pdf/HP_publication_contents.pdf
- Sroan BS, Bean SR, MacRitchie F「Mechanism of gas cell stabilization in bread making. I.」Journal of Cereal Science 49:32–40（2009）https://www.ars.usda.gov/SP2UserFiles/Place/54300510/2009%20-%20Mechanism%20of%20gas%20cell%20stabilization%20in%20bread%20making%20(I).pdf
- Gary Tucker「What causes bread dough to rise?」（Campden BRI、2021）https://www.campdenbri.co.uk/blogs/bread-dough-rise-causes.php
- 名古屋大学 OCW「パンはどうして膨らむのか」https://ocw.nagoya-u.jp/files/56/bread.pdf
- Marcus Newberry（Crop & Food Research）「The secret life of gas bubbles and their role in bread doughs」（2004）https://www.foodprocessing.com.au/content/processing/article/the-secret-life-of-gas-bubbles-and-their-role-in-bread-doughs-932407688
- Décret n°93-1074（1993、伝統的なフランスパンの きまり）https://faolex.fao.org/docs/pdf/fra198412.pdf
- 岩手県工業技術センター「ゆきちからの製パン特性」https://www2.pref.iwate.jp/~kiri/study/report/2004/pdf/H16-04.pdf
- 日清製粉「フランスパンの目利き法」https://www.nisshin.com/entertainment/panlife/knowledge/knowledge02.html
- 日清製粉 ニュースリリース（2005年2月17日）https://www.nisshin.com/company/release/details/050217_010001.html
