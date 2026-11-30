# bath-echo（お風呂で声が響く）動画用メモ

元記事：[お風呂で歌うと、どうして声がよく響くのか](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-bath-reverb.md)（公開ページ https://nozomitaguchi.github.io/everyday-trivia/t/voice-bath-reverb/ ）
図はすべて `everyday-trivia/assets/figures-bath-echo.js`（2026-12-01 作成、20枚、名前は `vb-*` と入口の `voice-bath-reverb`）。図鑑の「もの」は既存の `voice`（こえ、からだ）に「ひみつ」として追加。
図の色：こえ＝オレンジの なみ、はねかえった こえ＝あお、すわれる ところ＝みどり、かたい かべ＝はいいろの タイル、ふとん・カーテン＝もも色と うす黄、ざぶとん＝むらさき。

## 問い

お風呂で歌うと、どうして声がよく響くの？
（つかみ：同じ歌を、ふとんの部屋とお風呂で歌うと、お風呂だけ「ワーン」とのびる。お風呂に声を大きくする何かがある？）

## 見せ場

- **声は壁ではね返る**：声は空気のふるえ。お風呂の壁・床・天井・浴槽は、タイルなどの かたくて つるつるの面で、声はそこではね返って部屋にもどる。かたい壁ほど響きは強く、シャワー室やトンネルのような かたい壁の せまい場所では とくにそう（パナソニック）
- **かたい物はほとんど吸わない、布は吸う**：100の音のうち、コンクリートは2しか吸わず98をはね返す。カーペットは20、ビロードのカーテンは50を吸う（500ヘルツ）
- **0.1秒のひみつ**：脳は音を0.1秒くらい覚えている。はね返った声が0.1秒より早くもどると、別の声に聞こえず、もとの声とまざって長くのびた1つの音に聞こえる＝「残響」。音は0.1秒で約34m進むので、17mより近い壁なら間に合う。お風呂の壁はずっと近い
- **くらべる：こだま**：山やがけが17mより遠いと、もどるのに0.1秒より長くかかり、「…ヤッホー」と別の音として聞こえる＝こだま。同じ「はね返り」なのに、きょりで聞こえ方が変わる
- **重なってのびる**：新しい声が、消えかけた声といっしょに響くと、耳に心地よく聞こえる（パナソニック）。お風呂で歌がうまく聞こえるのは残響（リバーブ）のおかげ（ヒューストン自然科学博物館）
- **どんでん返し（れきし）：響きすぎると困る**：1895年、ハーバード大学の新しい講義室は、からっぽで音が5.62秒も残り、先生の言葉が聞きとれなかった。27歳の物理学者セービンが、電車の音がしない真夜中に、となりの劇場から座布団を運びこんで測ると、座布団が増えるほど響きは短くなった（8.2m分で5.33秒、全部の席で2.03秒）。1898年に「響きの長さ」の式を見つけ、1900年にはその助言でボストンのシンフォニーホールができた
- 締め：話を聞く部屋は1秒以下、音楽は1〜2秒くらいの響きがちょうどいい。お風呂は「歌うと気持ちいい」部屋

## 説明の順番（5場面）

1. 声は空気のふるえ。壁にあたると はね返る　図：入口 `voice-bath-reverb`、`vb-kid-sing`、`vb-bounce`
2. お風呂は かたくて つるつる → ほとんど吸わない。布は吸う　図：`vb-hard-wall`、`vb-absorb-bars`（数字は「100のうち2」「半分」くらいで）、`vb-soft-room`（`vb-absorb-rate` は入れなくてよい）
3. 0.1秒より早くもどる → もとの声とまざって のびる（残響）　図：`vb-mix`、`vb-17m`
4. くらべる：遠いと こだま　図：`vb-echo`
5. 重なって ワーンと のびる → 心地よい　図：`vb-overlap`
6. （短く）響きすぎると話が聞こえない：セービンの座布団　図：`vb-fogg`、`vb-sabine`、`vb-cushions`、`vb-hall`、`vb-history`。入れなくてよい：`vb-rt`（60デシベル）、`vb-formula`、`vb-good`、`vb-window`（開いた窓のものさし）

予想の3択の案：お風呂で声がよく響くのは、なぜ？（正解：かたい かべで はね返った声が、すぐもどって もとの声と まざるから）。ほかの選択肢は「お湯のゆげが 声を大きくするから」「お風呂は 空気が あたたかいから」など（正解以外は、本当らしく聞こえるが記事にない話として出すだけで、正しいとは言わない）。
または：ふとんや カーテンを たくさん置くと、響きは どうなる？（正解：みじかくなる）。ほかは「ながくなる」「かわらない」。

## みてみよう（注意書きは必ず入れる）

- お湯をためていないお風呂と、ふとんやカーテンのある部屋で、手を1回「パン」とたたいて、音がどれくらい残るか聞きくらべる。どっちが長く残るか、先に予想してから　図：`vb-look`
- **注意**：お風呂の床は ぬれていると すべりやすいので、走らない。大人といっしょに、お湯をためていないときにする

## 言い方の注意

- 「お風呂は声を大きくする」とは言わない。はね返った声が、もとの声とまざって「のびて」聞こえる、と言う（「声が大きく聞こえる」「音程のぶれがならされる」は一般向けの解説にあるが、一次資料で確かめられなかった）
- 「お風呂の形で約100ヘルツが共鳴して声が太くなる」という話は出典がなく確かめられなかったので言わない
- 残響とこだまは どちらも「はね返り」。ちがいは もどるまでの時間（0.1秒）と きょり（17m）。お風呂は「こだま」ではなく「残響」
- 0.1秒・17m・340m/秒は The Physics Classroom の説明。17mは「たて・よこ・高さが17mくらいまでの部屋」
- 吸音率の数字は500ヘルツでの値（コンクリート0.02・カーペット0.20は日本建設業連合会の表、カーテン0.50はモンタナ州立大学の資料）。タイルそのものの数字は確かめていないので「タイルは100のうち2」とは言わない（「コンクリートのような かたい物」と言う）
- お風呂の残響時間が何秒かは、確かめられる資料がなかったので言わない。残響時間の式では大きな部屋ほど長くなるので、「お風呂がいちばん長く響く」とは言わない（お風呂は吸う物がとても少ない、と言う）
- セービンの講義室の席の数は資料で食いちがう（436と486）ので言わない。音を出したのは「オルガンのパイプ」（米国科学アカデミーの伝記・ハーバード大学）。真夜中の時刻も資料で少しちがうので「真夜中」とだけ言う
- フォッグの講義室の5.62秒は米国科学アカデミーの伝記の値（ハーバード大学の解説は5.6秒）

## 出典（概要欄用）

- パナソニック「Library of Wonders: The Wonder of Sound」 https://holdings.panasonic/global/corporate/sustainability/citizenship/pks/library/002sound/sou004.html
- ヒューストン自然科学博物館「Why you sound so good singing in the shower」（2019） https://blog.hmns.org/2019/03/just-why-do-we-sing-so-well-in-the-shower/
- The Physics Classroom「Reflection, Refraction, and Diffraction」 https://www.physicsclassroom.com/Class/sound/U11L3d.cfm
- The Physics Classroom「Echo vs. Reverberation」 https://www.physicsclassroom.com/mmedia/waves/er
- 日本建設業連合会「用語：残響、残響時間」 https://www.nikkenren.com/kenchiku/sound/pdf/glossary/sa-0100.pdf
- 日本建設業連合会「用語：吸音率」 https://www.nikkenren.com/kenchiku/sound/pdf/glossary/ka-0210.pdf
- モンタナ州立大学 Robert C. Maher「EELE 217 Reverb Topics」 https://www.montana.edu/rmaher/eele217_fl19/lectures/lecture_12a.html
- ハーバード大学物理学科 Paul Horowitz「Wallace Sabine and the birth of architectural acoustics」（2023） https://www.physics.harvard.edu/sites/projects.iq.harvard.edu/files/physics/files/2023-acoustics.pdf
- 米国科学アカデミー Edwin H. Hall「Biographical Memoir of Wallace Clement Sabine」 https://www.nasonline.org/wp-content/uploads/2024/10/Sabine_Wallace.pdf
- リンダ・ホール図書館「Scientist of the Day: Wallace Clement Sabine」 https://www.lindahall.org/about/news/scientist-of-the-day/wallace-clement-sabine/
- アセンテック「The Value of One Sabin」（2016） https://acentech.com/resources/value-one-sabin
