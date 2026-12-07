# nosebleed（こどもの鼻血）動画用メモ

元記事：[こどもは、どうしてよく鼻血が出るのか…](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nosebleed-kids.md)（2026-12-08 作成。12/8 子どもから出た問い）
サイト：https://nozomitaguchi.github.io/everyday-trivia/t/nosebleed-kids/
図：`everyday-trivia/assets/figures-nosebleed.js`（名前は `nb-` ではじまる。いちばん上の絵は `nosebleed-kids`）
色の約束：ち＝あか、ねんまく＝うすいピンク、つめたい くうき＝あお、あたたかい くうき＝だいだい、ほね＝クリーム、ひふ＝はだいろ、かさぶた＝ちゃいろ

## 問い

こどもは、どうして よく 鼻血が出るの？
答えの軸：**鼻血の多くは、鼻の穴のすぐ近く、まんなかの壁の前の「キーゼルバッハ部位」から出る。そこには細い血管が網の目のように集まっている。鼻の中に血管がいっぱいあるのは、吸った冷たくかわいた空気を、あたためて しめらせるため（鼻はエアコン）。でも入り口は空気がいちばん先に当たってかさかさに乾きやすい。子どもの鼻の中の皮（粘膜）は大人よりうすく、指でいじったり、かぜで何度も鼻をかんだりすると、すぐ下の血管がぷちっと切れる。だから子ども、とくに3〜10歳と、暖房で空気がかわく冬に多い。**

## 見せ場

- 予想の3択の例：「はなぢは、はなの どこから でる ことが おおい？」（はなの いちばん おく／はなの あなの すぐ ちかく／あたまの なか）。正解は「はなの あなの すぐ ちかく」。正解の番号は cast.py に従う
- **はなの なかを よこから きって みる**：あたまの断面で、まんなかの壁の入り口近くに赤い網目がぽっと光る（`nb-where`）
- **はなは エアコン**：青い冷たい空気が鼻に入り、血管のそばを通って、のどへ行くころには だいだい色のあたたかい空気になる（`nb-aircon`）。「血管がいっぱいなのには わけがある」が1つめの「へぇ」
- **かさかさ → ぷちっ**：空気が当たる → かさかさ・かさぶた → 指でこすると血管がぷちっ（`nb-dry`）。こどもの粘膜は うすい（`nb-thin`、おとなと並べる）
- **止め方のまちがい**：上を向くと血がのどへ流れて飲みこみ、気持ちが悪くなる。少し前にかがむと外へ出る（`nb-back`）。ここが2つめの見せ場。「うえを むくのは まちがい！」
- **おさえると かたまりで ふた**：途中で離すと、できかけのかたまりがとれて また出る（`nb-clot`）。かさぶたの回とつながる

## 場面の順番（説明は5場面）

1. あそんでいたら、たらり（`nosebleed-kids`）。鼻血の多くは鼻の穴のすぐ近く、まんなかの壁の前「キーゼルバッハ部位」の血管の網から（`nb-where`）
2. 鼻の中に血管がいっぱいあるのは、吸った空気をあたためて しめらせるため（`nb-aircon`）
3. 入り口は空気が当たってかさかさに。こすったり ほじったりすると ぷちっ（`nb-dry`）。こどもの粘膜は大人よりうすい（`nb-thin`）。ほじる・強くかむ・かぜ・ぶつける（`nb-causes`）
4. 3〜10歳に多い・10歳までに半分より多くの子が出す（`nb-age`）。暖房で空気がかわく冬にも多い（`nb-winter`）
5. 止め方：すわって少し前かがみ、鼻の下のやわらかいところ（小鼻）を10分つまむ（`nb-stop`、`nb-soft`）。途中で離さない（`nb-clot`）。上を向かない（`nb-back`）

正解と「みてみよう」：鏡の前で自分の鼻のまんなかを上から下へそっとなぞり、上はかたい骨・下はやわらかい、をたしかめる。鼻血のときにつまむのは下のやわらかいところ（`nb-look`）。

## 注意書き・言いかたの注意

- **鼻の穴に指を入れない。ほじらない**。みてみようは「外から さわる」だけ。必ず言う
- **鼻血が出たら、上を向かない・寝ころばない。すわって下を向いて、大人を呼ぶ**。ナレーションでも字幕でも言う
- **こわがらせない**：鼻血は子どもによくあることで、たいていは自分で止まる・押さえると止まる、を先に言う
- お医者さんの目安（`nb-doctor`）は大人むけ。言うなら「なかなか とまらない ときは、おとなが おいしゃさんに そうだん」まで。時間は資料で20〜30分とちがう（ヘルスダイレクト20分、クリーブランド・クリニックと自治体30分）ので、数字は図だけ
- 押さえる時間は資料で5〜15分とちがう。ナレーションは「10ぷん くらい」でよい（MSD・ヘルスダイレクトの10分）。字幕で「しりょうに よって 5〜15ふん」と足してもよい
- **首の後ろをトントンたたく**のは「してはいけない」（青森県）。理由は資料にないので、理由は言わない
- **ティッシュを奥までつめない**（世田谷区：繊維が残る・奥に入って取れない・抜くとかさぶたがはがれる）
- 「冷やすと止まる」は言わない（効き目の資料が食いちがう）
- 年齢の数字：言えるのは「5さいまでに 10にんに 3にん」「10さいまでに はんぶんより おおく」（クリーブランド・クリニック）、「11〜15さいで 64%」（耳鼻咽喉科学会の解説）。「6〜10歳で56%」は確かめていないので使わない
- キーゼルバッハに集まる動脈の名前・本数は言わない（確かめていない）
- 吹き出しの例：おとうと「あれっ？ たらり…」／おねえちゃん「うえを むいちゃ だめ！」／カメレオン（ルーペで鼻の入り口の赤い網目をのぞく）

## 出典

- MSDマニュアル プロフェッショナル版「鼻出血」https://www.msdmanuals.com/ja-jp/professional/16-耳鼻咽喉疾患/鼻および咽頭症状を有する患者へのアプローチ/鼻出血
- MSDマニュアル家庭版「鼻出血」https://www.msdmanuals.com/ja-jp/home/19-耳-鼻-のどの病気/鼻とのどの病気の症状/鼻出血
- MSDマニュアル家庭版「鼻と副鼻腔」https://www.msdmanuals.com/ja-jp/home/19-耳-鼻-のどの病気/耳-鼻-のどの生物学/鼻と副鼻腔
- Nationwide Children's Hospital「Nosebleed (Epistaxis) in Children」https://www.nationwidechildrens.org/conditions/health-library/nosebleed-epistaxis-in-children
- Nemours KidsHealth「Nosebleeds」https://kidshealth.org/en/parents/nose-bleed.html
- Cleveland Clinic「Nosebleeds in Kids」https://my.clevelandclinic.org/health/diseases/nose-bleeds-in-kids
- NHS「Nosebleed」https://www.nhs.uk/conditions/nosebleed/
- healthdirect「Nosebleeds」https://www.healthdirect.gov.au/symptoms/nosebleed
- Belcher ほか「For Patients: KidsENT Health Month: Epistaxis」（アメリカ耳鼻咽喉科・頭頸部外科学会、2020）https://bulletin.entnet.org/article/for-patients-kidsent-health-month-epistaxis/
- Yan & Goldman「Recurrent epistaxis in children」Can Fam Physician 67(6)（2021）https://pmc.ncbi.nlm.nih.gov/articles/PMC8202740/
- McGarry「Recurrent Epistaxis in Children」Am Fam Physician 90(2)（2014）https://www.aafp.org/pubs/afp/issues/2014/0715/p105.html
- 世田谷区「鼻血（はなぢ）」https://www.city.setagaya.lg.jp/documents/1434/hanaji.pdf
- 島根県「手当の仕方（けが）」https://www.pref.shimane.lg.jp/medical/kenko/iryo/shimaneno_iryo/kodomo.data/13kega.pdf
- 青森県「小児救急ガイドブック 鼻血」https://www.pref.aomori.lg.jp/soshiki/kenko/iryo/files/shouni-guidebook.hanazi.pdf
