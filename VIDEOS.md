# 動画の一覧

状態：`候補` → `下書き中（日時）` → `ナレーション待ち` → `ナレーション中（日時）` → `仕上げ待ち` → `仕上げ中（日時）` → `完成` → `公開`

`記事作成待ち` は図鑑の元記事がまだない題材で、下書きの対象にしない。元記事ができたらリンクを付けて `候補` にする（手順は `ideas/article-brief.md`）。

`保留` はユーザーがいったん止めた題材（元記事はある）。下書きの対象にしない。ユーザーが再開を決めたら `候補` に戻す。（2026-12-11 それまでの保留6本は「動画化を見送る題材」に移した）

`WAV取り込み待ち` は音声生成済みで、GitHubへのWAV取り込みが残っている状態。取り込み後は `仕上げ待ち` に進める。

（手順は CLAUDE.md。書きかえる前に git pull --rebase、書いたらすぐ push）

## できた動画

| フォルダ | 題 | 状態 |
|---|---|---|
| `shingou/` | 緑なのに、どうして「青信号」？ | 公開 |
| `sora/` | 昼は青いのに、どうして夕やけは赤い？ | 公開 |

## つぎに作る候補（上から順に）

サイトの `items/` をもとに、親子で見たことのある物や場面、一言で答えが気になる疑問、映像で答えを見せられる問いを優先する。

| 動画ID | 問いの例 | 状態 |
|---|---|---|
| elevator | どうやって上がる？ おもりのひみつ・消防用の鍵穴 | 公開 |
| pill-bug | だんごむしは、どうして丸くなる？ | 公開 |
| scab | けがのあと、どうしてかさぶたができる？ | 公開 |
| moon | 月は、どうして形が変わる？ | 公開 |
| tummy-rumble | おなかは、どうして鳴る？ | 公開 |
| mirror | 鏡は、どうして左右が反対に見える？ | 公開 |
| eye-tears-blink | 泣くと、どうして鼻水まで出るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/eye-tears-blink.md)） | 公開 |
| sky-cloud-white | 白い雲と黒っぽい雨雲、何がちがうの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sky-cloud-white.md)） | 公開 |
| power-lines | 電線に止まった鳥は、どうしてしびれない？ | 公開 |
| escalator | エスカレーターの階段は、消えたあとどこへ行く？ | 公開 |
| cold | かぜをひくと、どうして体は熱を出す？ | 公開 |
| autumn-leaves | 葉っぱは、どうして秋になると赤や黄色になるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/autumn-leaves-color.md)） | 公開 |
| nails-and-hair | つめや髪は、どうして切っても痛くない？ | 公開 |
| futon-warmth | おふとんは、どうして入ったときは冷たいのに、だんだんあったかくなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/futon-warmth.md)） | 公開 |
| winter-trees | 冬、葉っぱがなくなる木と、緑のままの木があるのはなぜ？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/tree-winter-leaves.md)） | 公開 |
| rain-snow | 空の上では何が起きて、雨になったり雪になったりするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/rain-snow.md)） | 公開 |
| toilet | トイレは、流したあともどうして少し水が残るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/toilet-water.md)） | 公開 |
| white-breath-steam | 寒いとき、湯気や白い息が見えるのはなぜ？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/steam-white-breath.md)。白いのは水蒸気ではなく小さな水のつぶ、が見せ場。湯気の出口には近づかない・さわらない注意を入れる） | 公開 |
| ant | アリの行列は、どうやって同じ道を見つける？ | 公開 |
| digestion | 食べたものは、どうやってうんちになる？ | 公開 |
| pencil | 鉛筆は、どうして消しゴムで消える？ | 公開 |
| baby-teeth | 子どもの歯は、どうしてぬけて生えかわるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/baby-teeth.md)） | 公開 |
| mosquito-bite | 蚊にさされると、どうしてかゆくなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/mosquito-bite-itch.md)） | 公開 |
| dandelion | たんぽぽのわたげは、どうして遠くまで飛べるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/dandelion-seed-flight.md)） | 公開 |
| honeycomb | ハチの巣は、どうして六角形なの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bee-honeycomb-hexagon.md)。実物には近づかない。みてみようは写真や図で） | 公開 |
| rainbow | にじは、どうして雨のあとに出て、七色に見えるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/rainbow-after-rain.md)） | 公開 |
| thunder | かみなりは、どうして光ってから音がするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/thunder-light-sound.md)） | 公開 |
| faucet | 蛇口をひねると、どうしていつでも水が出てくるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/faucet-water-pressure.md)） | 公開 |
| recorded-voice | 録音した自分の声は、どうして別人みたいに聞こえるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-recorded.md)） | 公開 |
| rain-ground-water | 雨がふったあと、地面の水はどこへ行くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/rain-ground-water.md)） | 公開 |
| ice-melt | 氷は、どうしてとけるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/ice-melt.md)） | 公開 |
| finger-wrinkles | おふろに入ると、どうして指がしわしわになるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/finger-wrinkles.md)。わかっていないことは「わかっていない」と言う） | 公開 |
| goosebumps | 寒いと、どうして鳥肌が立つの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/goosebumps-cold.md)） | 公開 |
| shadow | かげは、どうして自分と同じ形になるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/shadow-shape.md)。太陽そのものは見ない） | 公開 |
| airplane | 飛行機は、あんなに重いのに、どうして空を飛べるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/airplane-lift.md)） | 公開 |
| soap-bubble | シャボン玉は、どうして丸くなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/soap-bubble-round.md)。星の輪でふいても丸い、が見せ場。石けん水は口や目に入れない） | 公開 |
| sea-salty | 海の水は、どうしてしょっぱいの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sea-salty.md)。海の水は飲まない注意を入れる） | 公開 |
| wind | 風は、どうしてふくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/wind-blow.md)） | 公開 |
| snow-white | 雪は、どうして白いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/snow-white.md)） | 公開 |
| sneeze | くしゃみは、どうして出るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sneeze-reflex.md)） | 公開 |
| soap | 石けんで洗うと、どうしてよごれが落ちるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/soap-washing.md)） | 公開 |
| cicada | セミは、どうして夏になると鳴くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/cicada-summer-song.md)） | 公開 |
| fish-gills | 魚は、どうして水の中で息ができるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/fish-gills.md)。口とえらぶたの かわりばんこ、えらの3段ズーム、空気の中ではえらがしぼむ、が見せ場。魚は水から出さない・水そうに手を入れない注意を入れる） | 公開 |
| bird-fly | 鳥は、どうして空を飛べるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bird-flight.md)。打ちおろしで羽根が重なり、打ち上げではすきまが開く、が見せ場。骨は「軽いから飛べる」とは言わない。ハトに近づかない・追いかけない、太陽は見ない注意を入れる） | 公開 |
| dog-panting | 犬は、どうして舌を出してハアハアするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/dog-panting.md)。汗をかけるのはほぼ肉球だけ、鼻から吸って口から出す、が見せ場。知らない犬に近づかない・さわるときは飼い主に聞く、暑い日の散歩と車内の注意を入れる） | 公開 |
| lights-off-dark | 電気を消すと、どうして部屋が暗くなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/lights-off-dark.md)。光は外へにげずに、壁や物に当たるたびに吸いこまれて熱になる、が見せ場。スイッチは大人が・暗い中は歩きまわらない注意を入れる） | 公開 |
| train-wheel-curve | 電車は、ハンドルがないのに、どうやってカーブを曲がるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/train-wheel-curve.md）） | 公開 |
| poop-color | うんちは、どうして茶色いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/poop-color.md）） | 公開 |
| cold-mucus-color | かぜをひくと、鼻水が黄色くなるのはどうして？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/cold-mucus-color.md）） | 公開 |
| fridge | 冷蔵庫は中を冷やしているのに、どうして外があったかくなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/fridge-warm-outside.md)。冷たさを作るのではなく中の熱を外へ運ぶ、外へ出す熱は中の熱＋モーターの分なのでドアを開けっぱなしでも部屋は涼しくならない、が見せ場。うしろや下の機械にさわらない・さわるのは大人、の注意を入れる） | 公開 |
| washing-machine | 洗濯機は、服を回すだけでどうして水をしぼれるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/washing-machine-spin.md)。穴のあいた洗濯槽を速く回すと、服も水も外へ押され、水だけが小さな穴から飛び出す、が見せ場。回っている間はふたを開けない・手を入れない・洗濯機の中に入らない注意を入れる） | 公開 |
| mochi-puff | おもちは、焼くとどうしてふくらむの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/rice-mochi-puff.md)。お正月の題材。中の水が目に見えない水蒸気になってかさが約1700倍、のびる網目が風船のゴムになる、が見せ場。焼くのは大人・焼きたては熱いのでさわらない、のどにつまらせない（小さく切る・のどをしめらせる）注意を入れる） | 公開 |
| static-shock | 冬にドアをさわると、どうしてバチッとなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/static-shock-door.md)。歩くとでんしが引っこしして体にたまり、乾いた冬はにげない、金属に近づくと空気をとびこえる小さなかみなり、が見せ場。わざとバチッとさせない・ガソリンスタンドのシートと給油は大人、の注意を入れる） | 公開 |
| mikan-white-threads | みかんの白いすじは、何のためにあるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/mikan-white-threads.md)。すじは木から水と栄養を運んだ通り道、なのに中のつぶつぶには管がなく細胞から細胞へ手わたし、が見せ場。皮の内側の白いふわふわ（アルベド）とは別もの。むく前に手をあらう） | 公開 |
| hiccup | しゃっくりは、どうして急に出て止まらないの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/hiccup-diaphragm.md)。横隔膜が勝手にピクッ → 声のとびらがパタンで「ヒック」、だから吸うときに鳴る、が見せ場。何のためかは「わかっていない」と言う。水を一気に飲む・袋をかぶせる・おどかす、で止めようとしない注意を入れる） | 公開 |
| heartbeat-running | 走ると、どうして心臓がドキドキするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/heartbeat-running.md)。心臓は打つ回数と1回に送る血の量を両方ふやして血を4〜5倍に、ふえた血はおもに走っている足の筋肉へ、アクセルとブレーキの神経、が見せ場。走るのは広くて車の来ない所で・苦しい・胸が痛いときはすぐ止まって大人に言う注意を入れる） | 公開 |
| sweat | あせは、どうして出るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sweat-why.md)。汗は肌の上で乾く（蒸発する）ときに体の熱を持っていくので、出ただけでは冷えず乾いてはじめて冷える、脳の「温度の係」が神経で約300万個の汗腺に合図、材料は血で塩を取りもどしてうすい汗に、むしむしの日は乾かないので冷えにくい、が見せ場。暑い日は水をこまめに・頭が痛い・気持ちが悪いときはすずしい所で休んで大人に言う注意を入れる） | 公開 |
| navel | おへそは、何のためにあるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/navel-umbilical-cord.md)。いまのおへそは何もしていない・へその緒がついていたきずあと、へその緒の中は血の道3本（行き1本・帰り2本）、神経がないので切っても痛くない、が見せ場。おへその中をほじらない・赤ちゃんのへその緒の残りにさわらない注意を入れる） | 公開 |
| star-twinkle | 星は、どうしてキラキラまたたくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/star-twinkle.md)。星の光は地球をつつむ空気の中で、あたたかい・つめたい空気のかたまりに少しずつ曲げられ、かたまりがいつも動くので光がゆれる、星は遠すぎて「点」なのでゆれが目立ち惑星はあまりまたたかない、地平線近くほどキラキラ、空気のない月や宇宙ではまたたかない（だからハッブルは宇宙に）、が見せ場。夜は大人といっしょに・車の通る道やベランダの手すりの近くでは見ない注意を入れる） | 公開 |
| moon-follows-car | 車に乗ると、どうしてお月さまがずっとついてくるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/moon-follows-car.md)。近くの木は「びゅーん」、遠くの山は「ゆっくり」、約38万km先の月は走っても見える向きがほとんど変わらず窓の同じところにいる、が見せ場。近い指と遠い指の実験もできる。窓から顔や手を出さない・シートベルト・運転する人の気を散らさない注意を入れる） | 公開 |
| itch | どうしてかゆくなるの？（かくと、なぜもっとかゆくなる？ 蚊の回とは別に、かゆみそのものの話）（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/itch-scratch.md)） | 公開 |
| supermarket-egg-chick | スーパーのたまごを温めたら、ひよこは生まれる？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/egg-supermarket-chick.md)。めんどりはおんどりがいなくても1日に約1個産む、スーパーのたまごはめんどりだけの農場の無精卵がほとんど、受精は殻ができる前に体の中の入り口で、黄身の白い点「胚」はぎざぎざの点とわっかで見え方がちがう、が見せ場。割るのは大人・生卵をさわったら手をあらう・たまごを温めてためさない注意を入れる） | 公開 |
| aquarium-big-fish | 水族館の大きな魚は、となりの小さな魚を食べちゃわないの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/fish-aquarium-tankmates.md)。海のサメは魚を食べる、でも水族館ではおなかいっぱいにして食べた量を記録（まんぷくのサメはすばやい魚をわざわざ追わない）、1匹ずつ決まった場所でごはん、小さな魚ははなれたすみで、いっしょにする種類と口に入らない大きさを選ぶ、それでもゼロではないので毎日ようすを見る、が見せ場。ガラスをたたかない注意を入れる） | 公開 |
| pigeon-babies | 公園にハトはあんなにいるのに、赤ちゃんはどこにいるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bird-pigeon-babies.md)。赤ちゃんは雨のかからない建物のすき間や橋の下の巣にいる、オスが枝を1本ずつ運びメスが組む、卵はふつう2つでオスとメスが交代であたためる、親ののどの「そのう」から出るピジョンミルクを口うつし、巣の中に25〜32日いて巣を出るころには親と同じ大きさ（だから公園で見ても赤ちゃんとわからない）、若いハトは目が黒っぽく白いこぶが小さい、が見せ場。ハトに近づかない・追いかけない・エサをあげない、巣を見つけてもさわらずそっとはなれる注意を入れる） | 公開 |
| snail-first-shell | [カタツムリの赤ちゃんは、最初の殻をどこで見つけるの？](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/snail-first-shell.md) | 公開 |
| banana-seeds | バナナには種が見当たらないのに、次のバナナはどうやって育つの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/banana-seeds.md)。まんなかの黒いつぶは種ではなく種になれなかった「胚珠」のあと、野生のバナナには黒くてかたい種がぎっしり、食べるバナナは花粉がつかなくても実だけ太る、「バナナの木」は葉のつけねが重なった草で実をつけるのは一生に一度、次のバナナは根もとから出る子ども「吸芽」から育つ、が見せ場。包丁は大人が使う・植物園のバナナは見るだけの注意を入れる） | 公開 |
| strawberry-seeds | いちごのつぶつぶ、一粒だけ割ったら中には何があるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/strawberry-seeds.md)。つぶは種ではなく1つぶ1つぶが「実」で中に種が1つ、赤いところは花のつけね（花托）、つぶを全部取るといちごは大きくならず1つ残すとそこだけふくらむ、が見せ場。包丁は大人・つぶは割ろうとしない注意を入れる） | 公開 |
| fish-thirsty | 魚ものどがかわくの？ 海の魚は海水を飲むの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/fish-drink-seawater.md)。魚の体の水は海水よりずっとうすい（およそ3分の1）、水は塩のこいほうへひっぱられるので海の魚は体の水が海へにげる、だから海水をごくごく飲んでおなかで水だけ取りこみ塩はえらから捨てる・おしっこは少し、川の魚は反対で水が入ってくるのでほとんど飲まずうすいおしっこをたくさん、ウナギとサケは切りかえ、サメは「にょうそ」で海と同じこさ、が見せ場。ガラスをたたかない・金魚の水に塩や海水を入れてためさない注意を入れる。メモは ideas/notes/fish-thirsty.md） | 公開 |
| mosquito-winter | 冬にいなくなった蚊は、春になるとどこから来るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/mosquito-winter.md)。遠くから来るのではなく近くで冬ごし：ヒトスジシマカは秋に日が短くなると「休む卵」を産み卵のまま水ぎわの上で冬をこして春にかえる、アカイエカは交尾をすませたメスだけが血をすわずに花のみつで脂肪をためてほら穴や縁の下にかくれる、が見せ場。入れものや卵にさわらない・水をすてるのは大人の注意を入れる） | 公開 |
| numb-legs | 正座をしていると、どうして足がしびれるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/seiza-numb-legs.md)。正座ではすねと足の甲に体の重さがのって足の先へ行く血がちょろちょろに、足の神経は血から酸素をもらってはたらくので、さわった感じや足の位置を伝える太い神経から先におやすみ（さわってもわからない）、立つと血がどっともどって神経がいっせいに合図を出すのが「ジンジン」（やめて3分ごろが山、5〜10分で消える）、しびれた足ですぐ歩くとふらつく、が見せ場。わざと長く正座してためさない・しびれているうちは歩きまわらず壁や大人につかまって立つ注意を入れる。メモは ideas/notes/numb-legs.md） | 公開 |
| bed-hair | 朝起きると、どうして寝ぐせがつくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nails-hair-bedhead.md)。かみの中の「よわい て」はぬれるとはなれ・かわくとつながる、ぬれたかみはふにゃふにゃ・かわくとかちかち、しめったまま寝ると頭の重さで曲がったままかわいて形がのこる、ねている間に子どもは1時間に4回ほど向きをかえる、ぬらして根元から毛先へのばし・あたためてひやして直す、が見せ場。ドライヤーは大人が使う注意を入れる。メモは ideas/notes/bed-hair.md） | 公開 |
| adult-height | どうして大人になると、背が伸びなくなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/height-growth-plate.md)、[背がのびるしくみ](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/growing-taller.md)。12/8 子どもから出た問い・最優先。背の高さは頭・背骨・足の骨を積みかさねた長さ、足の骨のはしにある「やわらかい板」で細胞がふえてコインを積んだように並び、真ん中に近い方から硬い骨に入れかわって骨がのびる、大人になると体の合図で板がぜんぶ骨に入れかわって閉じるのでもうのびない。数字と「エストロゲン」などは記事に書いてある範囲だけ） | 公開 |
| eyesight-blur | 目が悪いと、どんなふうに見えるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/myopia.md)。12/8 子どもから出た問い・最優先。目の奥のスクリーンに光が集まって見える、目玉が前後に少しのびると遠くの光がスクリーンの手前で集まってぼやける＝近視、近くはよく見えて遠くがぼやける見え方を画面で再現、メガネは目を短くせず光の集まる場所をずらす、外で遊ぶ2時間の話は記事の範囲で。みてみようでは目をこすらない・強い光を見ないの注意） | 公開 |
| konbu-dashi | こんぶは、どうして海の中でだしを出さないの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/konbu-dashi.md)。12/8 子どもから出た問い・最優先。うま味のもと「グルタミン酸」は1908年に池田菊苗が昆布から見つけた、生きている昆布では小さな部屋（細胞）の中に うすい膜でしまわれていて外へ出ない、とって干した昆布はもう生きていないので膜がこわれていて水に入れるととけ出す、ビーツの色も膜がこわれると外へ出る、30分つけるとだしのうま味が4倍以上、が見せ場。はさみは大人・小さい子は乾いた昆布を口に入れない注意を入れる） | 公開 |
| nosebleed | こどもは、どうしてよく鼻血が出るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nosebleed-kids.md)。12/8 子どもから出た問い・最優先。鼻血の多くは鼻の穴のすぐ近く・まんなかの壁の前の「キーゼルバッハ部位」の血管の網から、鼻の中に血管が多いのは吸った空気をあたためて しめらせるため（鼻はエアコン）、入り口は空気が当たってかさかさに乾き、子どもの粘膜は大人よりうすいので いじったり かんだりすると ぷちっと切れる、3〜10歳と冬に多い、止め方はすわって少し前かがみ・小鼻を10分つまんで途中で離さない、上を向くと血がのどへ流れる、が見せ場。鼻の穴に指を入れない・上を向かない・寝ころばない・なかなか止まらないときは大人がお医者さんに相談の注意を入れる。メモは ideas/notes/nosebleed.md） | 公開 |
| underwater-voice | 水の中では、どうしてお話できないの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-underwater.md)。12/8 子どもから出た問い・最優先。声は むねの空気で のどの「声帯」をふるわせて出す、水の中では その空気が あわになって にげる、声のふるえは口の中の空気で生まれるので まわりの水へ移ろうとすると さかいめで ほとんど はね返る（通るのは1000のうち1くらい・水は空気よりずっと重くて押しにくい）、どっち向きも同じなので もぐった子とプールサイドでも声は行き来しない、でも水は音を伝えないのではなく空気の4倍以上速い（船のエンジンの音は聞こえる）、耳も水の中では綿をつめたように小さく聞こえる、だからダイバーは手で話す、が見せ場。かならず大人といっしょ・すぐ顔を上げて息をする・水を飲まない・プールで息を止めつづけない注意を入れる。メモは ideas/notes/underwater-voice.md） | 公開 |
| bruise | 強くぶつけると、どうして青あざができるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bruise-color.md)。ぶつけると皮ふの下の細い血管がプチッと切れて血がたまる・皮ふは切れていないので外に出ない、赤い血が皮ふごしに青っぽく見える、おそうじの細胞マクロファージが血をこわし色のもとがヘム→ビリベルジン（緑）→ビリルビン（黄）と変わるので あざも青→緑→黄色→消える（たいてい2週間）、歩くようになるとすねとひざにふえる、が見せ場。あざは押さない・わざとぶつけない・冷やすのは大人とタオルでつつんだ氷で、の注意を入れる。メモは ideas/notes/bruise.md） | 公開 |
| blinking | 人は、どうして何回もまばたきをするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/eye-blink-why.md)。目を開けたままだと なみだの膜が切れて乾く・まぶたは なみだを ぬりなおすワイパー、閉じるのは速く開けるのはゆっくり、1日に合わせて約1時間まばたきしているのに脳が気づかせない、赤ちゃんは1分に2〜3回、が見せ場。なみだの通り道の話は eye-tears-blink の回と重ねない。目にさわらない・指や物を近づけてためさない・まばたきをがまんしつづけない注意を入れる。メモは ideas/notes/blinking.md） | 公開 |
| earwax | 耳の中には、どうして耳あかがたまるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/ear-earwax.md)。耳あかを作るせんは入り口がわの3分の1だけ・あぶら＋はがれた古い皮ふ（重さの約6割）＋ほこり、耳の穴の皮ふは鼓膜のまん中から外へ動くベルトコンベアで耳あかを入り口へ運ぶ（鼓膜につけたインクの点が外へ動く・つめがのびるくらいの速さ）、日本人の7〜8割はカサカサで遺伝子の1文字で決まる、が見せ場。耳の穴にぼうや指を入れない・おくまでいじると押しこんでふさがる・そうじは大人が入り口をそっとふくくらい・めんぼうは小さな子のとどかない所に、の注意を入れる。メモは ideas/notes/earwax.md） | 公開 |
| motion-sickness | 車やバスに乗ると、どうして乗り物酔いするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/motion-sickness-car.md)。耳のおくには おみずの入った3つの輪（半規管）と石のつぶ（耳石器）があり体の動きを感じる、車で絵本を見ると耳のおくは「ゆれてる」・目は「止まってる」と知らせがくいちがって脳がとまどう、5秒に1回くらいのゆっくりしたゆれほど酔いやすい、運転する人は酔いにくい、2歳まではほとんど酔わず小学生のころがいちばん、耳のおくのバランスの係がはたらかない人は酔わない（ギャローデットの11人）、が見せ場。シートベルトはしめたまま・窓から顔や手を出さない・気持ちが悪くなったら早めに大人に言う・わざと本や画面を見てためさない注意を入れる。メモは ideas/notes/motion-sickness.md） | 公開 |
| snoring | 寝ているとき、どうしていびきをかくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/snoring-sleep.md)。ねむるとのどの筋肉がゆるんで舌が奥へ下がり、せまくなった空気の通り道でのどのやわらかいところがブルブルふるえるのが「グーッ」の音、起きているときとねむっているときの のどの断面くらべ、あおむけで大きくなりやすく横向きで静かになることも、子どもは のどのおくの扁桃と鼻のおくのアデノイドが2〜6歳でいちばん大きい、が見せ場。ねている人の口や鼻をふさがない・体をおさない、息が止まるいびきは大人がお医者さんに相談、の注意を入れる。メモは ideas/notes/snoring.md） | 公開 |
| sunburn | 外で遊ぶと、どうして肌が黒く日焼けするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sunburn-tan.md)。しがいせん（UV-B）がひふの細胞の設計図に傷をつけると、表皮のいちばん下の「いろの さいぼう」がメラニンをどんどん作ってまわりに配り、もらった細胞はメラニンを核の上にぼうしのようにのせて設計図を守る、あかく ひりひりは数時間後・くろくなるのは赤みが消えた数日後、くもりでも晴れの約6わり・日陰でも約半分とどく、日焼けは健康のしるしではなく守りの反応、が見せ場。おひさまを直接見ない・日焼けをためすために日なたに長くいない注意を入れる。メモは ideas/notes/sunburn.md） | 公開 |
| dark-adaptation | 暗い部屋に入ると、どうしてだんだん見えてくるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/eye-dark-adaptation.md)。暗い所ではたらく「かんたい」の光をつかまえる「ロドプシン」は明るい光でこわれ、暗い所で少しずつ作り直すのでだんだん見える、先にすいたい・約10分でかんたいに交代・30分ほどでいちばんよく見える、ひとみが大きくなるだけでは足りない、明るい光を見ると数秒でもとどおり、暗いと色がわからない、が見せ場。暗い中では歩きまわらずすわってじっと・電気は大人が、の注意を入れる。メモは ideas/notes/dark-adaptation.md） | 公開 |
| ice-cream-headache | かき氷やアイスを食べると、どうして頭がキーンとするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/ice-cream-headache.md)。冷たいのは口なのに痛いのはおでことこめかみ、口の上の天井（こうがい）とのどのおくが急に冷えると起きる、口の天井もおでこも顔の感じを伝える「さんさしんけい」の仲間が受けもつので脳が「おでこが痛い」と場所をまちがえる（と考えられている）、頭の中の血管も太くなる、飲みはじめて15秒ほどで始まり10秒ほどで消える・長くても10分以内、5秒で食べた組は73人中20人・30秒かけた組は72人中9人、子どもに多い、こわい病気ではなくゆっくり食べるのが予防、が見せ場。わざとキーンとさせるために一気に食べない注意を入れる。メモは ideas/notes/ice-cream-headache.md） | 公開 |
| tape-sticky | テープは、どうしてペタッとくっつくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/tape-sticky.md)。うらの ねばねば（粘着剤）は「液体と固体の中間」で、のりのように かわくのを待たない、紙の表面には目に見えないでこぼこがあり のせただけでは すきまが残る、指でこすると ねばねばが ぐにゃっと形をかえて でこぼこの底まで入りこむ（ぬれる）、ねばねばの つぶと紙の つぶが うんと近づくと引き合う（0.4〜0.6ナノメートル）、少し待つと じわじわ入って もっとくっつく、はがすと ねばねばが糸のように のびて力を受けとめる、巻いてあっても背中の剥離剤で すっと引き出せる、が見せ場。テープカッターのギザギザに指をあてない・テープを口に入れない・顔に貼らない注意を入れる。メモは ideas/notes/tape-sticky.md） | 公開 |
| suction-cup | 吸盤は、どうして壁にくっつくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/suction-cup-sticks.md)。吸盤は「すいつく」のではなく まわりの空気に押されている：ぎゅっと押すと中の空気がふちから出ていき、ゴムがもとのおわんの形にもどろうとして中の空気がうすくなる、外の空気は強く・中は弱く押すので壁に押しつけられる（1cm²に約1kg、直径6cmの吸盤で19kgまでたえた）、空気をぬいた入れものの中では10秒ほどで全部落ちる、ざらざらの壁やすりガラスではふちのすき間から空気が入って中からも押すので落ちる、が見せ場。窓や鏡でためすときは大人と・吸盤にぶらさがらない・顔や体にくっつけない注意を入れる。メモは ideas/notes/suction-cup.md） | 公開 |
| straw | ストローで吸うと、どうしてジュースが上がってくるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/straw-drinking.md)。ジュースを上げているのは口ではなくコップの上の空気、口は舌を下げてストローの中の空気をへらすだけ、ふたをしたびん・穴のあいたストロー・指でふさいだストローでたしかめる、が見せ場。水でためす・ストローをくわえたまま歩いたり走ったりしない注意を入れる） | 公開 |
| magnifying-glass | 虫めがねでのぞくと、どうして物が大きく見えるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/magnifying-glass-bigger.md)。物は近いほど大きく見えるのに近すぎるとピントが合わない、凸レンズが光を内側に曲げるので目に近くてもくっきり＝虫めがねは物を大きくしているのではなく「ぐっと近づける」道具、同じ虫めがねで遠くの家をのぞくとさかさまで小さい、が見せ場。虫めがねで太陽をのぞかない・日の当たる窓ぎわに置きっぱなしにしない（収れん火災）注意を入れる。メモは ideas/notes/magnifying-glass.md） | 公開 |
| siren-doppler | 救急車が通りすぎると、どうしてサイレンの音が変わるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/ambulance-siren-doppler.md)） | 候補 |
| umbrella | 傘は、手元をおし上げるだけで、どうして全部の骨がいっぺんに開くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/umbrella-open.md)。手でおし上げる筒「したろくろ」から短い「うけぼね」が骨の数だけ出て、布を支える長い「おやぼね」のとちゅうにつながる、したろくろを上げると横から見た三角形が起き上がって、うけぼねがおやぼねを外へ押し出す、うけぼねはぜんぶ同じ1つのしたろくろについているので1回でぜんぶ開く（1775〜1820年ごろの傘も8本）、開くとばねで「うえはじき」がピョコッと出て止める・閉じたままは「したはじき」、ボタンの傘はばねが押し上げる、が見せ場。開くときは人や顔に向けない・ろくろや骨のすき間に指を入れない・ボタンの傘は大人が顔から離して開く・開いた傘を回して水を飛ばさない注意を入れる。メモは ideas/notes/umbrella.md） | 候補 |
| contrail | 飛行機が飛んだあと、どうして空に白い線がのこるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/airplane-contrail.md)。白い線はけむりではなく小さな氷のつぶの雲「飛行機雲」、エンジンで燃料が燃えると水のガス（水蒸気、排ガスの28%）ができる、飛行機が飛ぶ高い空はマイナス40度より冷たく（ふつう8kmより上）熱くしめったガスが冷たい空気とまざって水蒸気が細かいつぶにくっつき水のつぶ→すぐこおる、寒い日の白い息と同じなかま、空の上がかわいている日は氷がすぐ消え・しめっている日はまわりの水をもらって何時間ものこる、のこる日は空の上がしめっているしるしで天気が変わることもある、が見せ場。見上げるときは立ち止まる・太陽は見ない注意を入れる。メモは ideas/notes/contrail.md） | 候補 |
| zipper | ファスナーは、取っ手を動かすだけで、どうして歯がかみ合うの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/zipper-slider.md)。歯はどれも表がでっぱり・裏がへこみの同じ形で左右に互い違い、スライダーの中は「Y」の字の道で、左右の肩口から入った歯がせまくなる道（ななめのかべ）でまん中へ寄せられ、でっぱりがとなりのへこみにすっぽり入る＝スライダーを通ったところだけ1本の列、下げるとまん中の柱が左右にわける、上の板をとったスライダーの中のアニメ、曲げても外れない・上止と下止・引手をはなすとばねの爪で止まる、1893年のかぎとわっか→1917年のかぎなし→1923年に長ぐつで「ジッパー」、が見せ場。あご・ゆび・かみのけをはさまないよう顔をはなしてゆっくり・むりに引っぱらない・引手を口に入れない注意を入れる。メモは ideas/notes/zipper.md） | 候補 |
| bicycle-freewheel | 自転車は、ペダルを止めてもどうして前へ進めるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bicycle-freewheel.md)。後ろのタイヤのまん中に一方通行のしかけ「ラチェット」、こぐとばねで押された爪が歯にかかってタイヤが回り、足を止めると爪が歯の上をすべるだけでタイヤだけ回る（その音が「チッチッチッ」）、動くものは動きつづける、ラチェットのない競輪のピストは止まるまでペダルも回る、1860年代の自転車はペダルが前輪にじかについていて下り坂では足を上げた、が見せ場。走っている自転車に近づかない・歯車やチェーンに指を入れない注意を入れる。メモは ideas/notes/bicycle-freewheel.md） | 候補 |
| ice-white | おうちの氷は、どうして真ん中が白くにごるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/ice-white.md)。冷凍庫では外側から凍り、水にとけていた空気やミネラルが氷になれずに真ん中へ追いやられ、最後に閉じこめられた小さな泡が光をはね返して白い、お店の純氷は空気を送って水を動かし真ん中のにごりをポンプで吸い出して48時間以上、が見せ場。冷凍庫の氷は大人に出してもらう注意を入れる。メモは ideas/notes/ice-white.md） | 候補 |
| garbage-truck | ごみ収集車は、どうしてあんなにたくさんのごみを積めるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/garbage-truck-packing.md)。後ろの板がかきこんでつぶし、奥の排出板が「ふんばり」ながら少しずつ下がるので2枚の板にはさまれてぎゅっとつまる、同じ排出板が清掃工場では押し出す、むかしは大八車、が見せ場。作業中の収集車・とくに後ろに近づかない・投入口に手を入れない・電池とスプレー缶は大人が決まりどおりに出す注意を入れる。メモは ideas/notes/garbage-truck.md） | 候補 |
| breath-warm-cool | 「はーっ」はあったかいのに、「ふーっ」はどうしてつめたいの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/breath-warm-cool.md)。どちらも同じ息で温度はほとんど同じ、「はーっ」はゆっくりそのまま手に届く、「ふーっ」は速くてまわりの部屋の空気をまきこみ、手のまわりのあたたかい空気も吹きとばす（うちわと同じ）、が見せ場。「広がって冷える」説は意見が分かれるので使わない。白い息の回（white-breath-steam）とは問いが別。メモは ideas/notes/breath-warm-cool.md） | 候補 |
| post-letter | ポストに入れた手紙は、どうやって相手に届くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/post-letter-journey.md)。受け付けた郵便局の区分機が郵便番号とあて名を一度だけ読み、住所全体をあらわすバーコードを透明なインクで印字、そのあとはバーコードだけを読んで仕分ける、読めない数字は画像を見て人が打ちこむ、配達する局では配達の順番に並べるところまで機械、郵便番号は1968年に機械で分けるために始まり1998年に7けたへ、が見せ場。年賀状の時期に合う。場面が多くなりやすいので5場面ほどにしぼる。ポストの口に手を入れない・のぼらない注意を入れる。メモは ideas/notes/post-letter.md） | 候補 |
| coin-holes | 5円玉と50円玉に穴があいているのは、どうして？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/coin-holes.md)。はじめは穴がなく、5円は1円と、50円は100円とまちがえやすかったので穴をあけた、が見せ場。硬貨は口に入れない注意を入れる） | 候補 |
| kettle-whistle | やかんは、お湯がわくとどうして「ピー」と鳴るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/kettle-whistle.md)。注ぎ口の笛に穴のあいた板が2枚、1つめの穴で湯気が細い流れになり、2つめの板にぶつかって出ていくところのうずが音になる、わき始めは空きびんを吹くのと同じ、100年以上なぞで2013年にケンブリッジ大学がしくみを示した、が見せ場。湯気でやけどするので注ぎ口に顔や手を近づけない注意を入れる。電気ケトルの家の子もいるので「笛のついたやかん」と分かるように。メモは ideas/notes/kettle-whistle.md） | 候補 |
| railroad-crossing | ふみきりは、どうして電車が来るとわかって鳴るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/railroad-crossing.md)。2本のレールに弱い電気が流れていて、鉄の車輪と車軸が2本をつなぐ（短絡）と「電車が来た」の合図になる、鳴りはじめる場所は鳴らす長さと電車のいちばん速い速さから決める（34秒×秒速23.6m＝約803m）、さびや落ち葉で合図が伝わりにくいことがある、速さに合わせて鳴る時間を短くする賢い踏切、が見せ場。鳴ったら渡らない・線路や踏切の中に入らない・こまったら非常ボタン（大人が押す）の注意を入れる。メモは ideas/notes/railroad-crossing.md） | 候補 |
| summer-winter | どうして夏は暑くて、冬は寒いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/seasons-summer-winter.md)。夏は太陽に近いからではなく（いちばん近いのは1月）、地球が約23.4°かたむいたまま回るので、お昼の太陽が高い夏は光がせまいところに集まって強く当たり（東京77.8°と30.9°、同じ光の当たる広さは冬に約1.9倍）、昼も長い（14時間35分と9時間45分）、南半球は季節が反対、いちばん暑いのは夏至ではなく8月、が見せ場。太陽をじかに見ない・懐中電灯の光を目に向けない注意を入れる。メモは ideas/notes/summer-winter.md） | 候補 |
| bicycle-balance | 自転車は、止まると倒れるのに、走るとどうして倒れないの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bicycle-basics.md)。倒れそうな方へハンドルが切れてタイヤが体の下へ回りこむ、乗っていない自転車も押すと自分で立て直す、「タイヤのコマの力（ジャイロ）」だけでは説明できず2011年にジャイロもトレールもない自転車でも立て直した、が見せ場。元記事は図鑑の「自転車とは」の記事で、そのうち倒れない話だけを使う。ペダルを止めても進む回（bicycle-freewheel）とは別の話。乗っていない自転車を走らせる実験はまねしない注意を入れる。メモは ideas/notes/bicycle-balance.md） | 候補 |
| manhole | マンホールのふたは、どうして丸いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/manhole-round.md)。丸はどの向きでも幅が同じなので傾けても穴に落ちない、四角は対角線が一辺より長いので斜めにすると落ちる、四角いふたは人が入らないハンドホール、模様はすべり止め、が見せ場。「転がして運べる」は記事でも「〜とも言われている」まで。紙を切って試せる。ふたを開けない・雨の日はすべりやすい注意を入れる。メモは ideas/notes/manhole.md） | 候補 |
| water-strider | アメンボは、どうして水の上を歩けるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/water-strider-walk.md)。水の表面は ぴんと張ったまくのようにはたらく（表面張力）、脚の先は水面をやぶらずに へこませ、へこんだ水面が もとにもどろうとして脚を押し返す、1本の脚で体重の約15倍（くぼみ4.38ミリまで やぶれない）、脚には髪の毛よりずっと細い毛がびっしり生えて水をはじき空気をためる（ろうだけでは足りない）、中脚をオールのようにこいで水の中のうずで進む、やぶれる手前の力でジャンプ、が見せ場。水べに身をのり出さない・池に手を入れない・つかまえて ためさない、洗剤は大人が入れて1円玉でためす・池や川に洗剤を入れない注意を入れる。メモは ideas/notes/water-strider.md） | 候補 |
| string-phone | 糸電話は、糸でつないだだけなのに、どうして声が届くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/string-phone.md)。声でコップの空気と底がふるえ、そのふるえがピンとはった糸を伝わって相手のコップの底をふるわせる、声の空気が糸の中を流れるのではなく糸そのものがふるえる、ピン→聞こえる・たるむ→聞こえにくい・つまむ→止まる、が見せ場。糸を首にまかない・コップに穴をあけるのは大人の注意を入れる。水の中の声の回（underwater-voice）とは切り口が別。メモは ideas/notes/string-phone.md） | 候補 |
| braille-block | 点字ブロックの黄色いでこぼこは、何のためにあるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/tactile-block.md)。線のでこぼこは「この向きにすすむ」、点のでこぼこは「止まって気をつける」、黄色はまわりとの明るさの差で見えにくい人にもわかるように、ホームの内方線、三宅精一さんが考え1967年3月18日に岡山の交差点で世界で初めて敷かれた（点字ブロックの日）、が見せ場。子どもに目をつぶって歩かせる「みてみよう」にはしない。ブロックの上で立ち止まらない・自転車や物を置かない注意を入れる。メモは ideas/notes/braille-block.md） | 候補 |
| spider-silk | クモは、どうしておしりから糸を出せるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/spider-silk.md)） | 候補 |
| rail-joint | 電車の「ガタンゴトン」は、どこから鳴っているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/train-rail-joint.md)。レールのつなぎ目のすき間に車輪が当たる音、ふつうのレールは25mごとにつなぎ目があるので1秒に1回なら時速約90km、すき間は夏にレールがのびる分（25mで10℃あたり約2.5mm）、200m以上のロングレールはつなぎ目が少なくて静か、のびる力はまくらぎで押さえこみ、端には斜めの伸縮継目、が見せ場。公開ずみの「カーブを曲がる」回（train-wheel-curve）とは車輪の形の話にしない。線路に入らない・レールにさわらない注意を入れる。メモは ideas/notes/rail-joint.md） | 候補 |
| clock-hands | 時計の針は、どうして毎回同じ速さで進めるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/clock-hands.md)。時計は「同じ速さでくり返すもの」を数える（むかしは振り子、いまは水晶）、電気を流すと水晶が1秒に32,768回ふるえる、半分・半分と15回わると ちょうど「1秒に1回」の合図、合図のたびに磁石のモーターが半回転して秒針が6度（1目盛り）進む、歯車で分針は60分の1・時針はさらに12分の1、1969年の水晶の腕時計、が見せ場。時計をはずす・電池のふたを開けるのは大人・電池を口に入れない注意を入れる。メモは ideas/notes/clock-hands.md） | 候補 |
| battery-toy | 乾電池を入れると、おもちゃが動き出すのはなぜ？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/battery-toy.md)。電池の中には電気がつまっているのではなく、あえんと にさんかマンガンという2つの材料、あえんが出した「でんし」がマイナスの端から導線とモーターを通ってプラスの端へぐるっと戻る輪（回路）ができたときだけ流れる、スイッチはその輪を切ったりつないだりするだけ、モーターの中では動かない磁石のあいだで電磁石が回り、半回転ごとにブラシと整流子で向きが入れかわるので回りつづける、同じ電池でつなぐ先しだいで動き・音（ブザーの板が曲がりをくり返す）・光に、むかしは液がこぼれる電池で屋井先蔵（1887年ごろ）やガスナー（1888年）が乾電池に、が見せ場。電池の出し入れは大人・電池を口に入れない・かぎや硬貨といっしょにしない・＋−の向きと新旧をまぜない注意を入れる。メモは ideas/notes/battery-toy.md） | 候補 |
| bread-holes | パンの中に穴がたくさんあるのはなぜ？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bread-holes.md)。穴のもとはイーストがあけたのではなく、こねたときに生地に入った空気の小さな泡（そのあとは新しい空気は入らず、のばすと泡が分かれてふえるだけ）、イーストの炭酸ガスはまず生地の水にとけ、いっぱいになってから泡にたまる、グルテンの膜が風船になって生地は約3倍に、オーブンで「かまのび」し60℃をこえるとでんぷんが固まって泡の形が穴としてのこる、焼き上がる少し前に膜がやぶれてつながりスポンジに、食パンのきめが細かいのは生地を6つに分けてうすくのばし棒に巻いてUの字で型につめるから・伝統的なフランスパンはこねるのをひかえて泡が少なく膜が厚い、が見せ場。パンを切るのは大人・焼いたパンやトースターは熱いのでさわらない注意を入れる。メモは ideas/notes/bread-holes.md） | 候補 |
| train-motor-sound | 電車が走り出すときの「ウィーン」は、何の音？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/train-motor-sound.md)。インバーターが電気を細かくオン・オフし、その電気のふるえでモーターの鉄の芯が伸び縮みして鳴る（磁励音）、速くなるほど高くなる、京急の「ドレミファ」と歌う電車（2021年7月に最後の編成が歌い終えた）、が見せ場。音を鳴らす装置ではなく、もともと出る音。「新しい電車は聞こえない高さになった」は言いすぎで、聞こえる高さのまま小さく耳ざわりでなくした。ドレミファにした細かいしくみは言い切らない。ガタンゴトンの回（rail-joint）とは音の出どころが別。ホームでは黄色い線の内側の注意を入れる。メモは ideas/notes/train-motor-sound.md） | 候補 |
| mikan-segments | みかんの中は、どうして小さな袋（房）に分かれているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/mikan-segments.md)。みかんは はなの めしべの ねもと「しぼう」が そだった もの、しぼうは はなの ときから もう へやに わかれて いて へやの かず＝ふさの かず、へやの かべが ふくろの まく、つぶつぶは かべから はえて へやを うめる、たねは うちがわの かど・うんしゅうみかんは かふんが うまく そだたず うけなくても みが ふとるので たねなし、へたの うらの ぼつぼつと ふさは おなじ かず（農林水産省）、が見せ場。皮をむく前に手をあらう・包丁は大人・種は口に入れない注意を入れる。白いすじの回と重ねすぎない。メモは ideas/notes/mikan-segments.md） | 候補 |
| pigeon-head-bob | ハトは歩くとき、どうして首を前後にふるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bird-pigeon-head-bob.md)。首は前後にふっていない、地面を目じるしにすると頭はうしろへもどらず、前へつき出しては空中でピタッと止まり、そのあいだに体が追いつく（体から見ると前後に見えるだけ）、足をトンとつくたびに頭が止まる（1歩に1回）、頭を止めると景色がぶれずに見えて動くものを見つけやすい（人は目玉、ハトは頭を動かす）、ランニングマシンの上で景色が動かないとふらない・手で持って前へ動かすと歩いていないのにふる、カモやハクチョウは歩いても泳いでもふらない、が見せ場。ハトに近づかない・追いかけない・エサをあげない、池や川のそばは大人といっしょで水に近づきすぎない注意を入れる。メモは ideas/notes/pigeon-head-bob.md） | 候補 |
| wire-whistle | 風の強い日、電線はどうしてヒューヒュー鳴るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/wind-sound.md)。風が細い電線に当たると、うしろに左右かわりばんこのうず（カルマン渦）ができて空気をゆらし音になる、細いほど・風が速いほど高い音、細い棒を速く振ると「ヒュッ」、が見せ場。元記事は図鑑の「風はなぜヒューと鳴るのか」。電線がこすれて鳴るのではない。電線の鳥の回（power-lines）や風の回（wind）とは問いが別。切れて垂れた電線には近づかない・さわらない注意を入れる。メモは ideas/notes/wire-whistle.md） | 候補 |
| bubble-colors | シャボン玉は、どうしてにじ色で、われる前に黒くなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/soap-bubble-colors.md)。膜はすきとおった石けん水で、光が膜のおもてとうらで2回はね返って重なり、山と山なら強く・山と谷なら消える、どの色が残るかは膜の厚さで決まるのでにじもよう、水が重さで下へ流れててっぺんからうすくなり色が上から変わる・息で流れる、うんとうすいとおもてではね返る光だけ波がひっくり返ってどの色も打ち消し合い、光がはね返らずうしろの暗い景色がすけて黒く見える＝もうすぐパチン、が見せ場。丸くなる話は soap-bubble の回と重ねない。石けん水は口や目に入れない・ストローは吸わずにふく・人の顔に向けない注意を入れる。メモは ideas/notes/bubble-colors.md） | 候補 |
| seashell-sound | 貝やコップを耳に当てると聞こえる「海の音」の正体は？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/seashell-sound.md)。聞こえるのは海の音ではなく、いま周りにある音、貝やコップの中ではね返ってある高さの音だけ大きくなる（共鳴）、大きい入れ物ほど低い音、音のない部屋では何も聞こえない、が見せ場。「血の流れる音」はおもな正体ではない。耳に強く押しつけない・割れた貝は使わない注意を入れる。お風呂で声がひびく回（bath-echo）とは問いが別。メモは ideas/notes/seashell-sound.md） | 候補 |
| wet-clothes-dark | すきとおった水でぬらしたのに、服の色が濃く見えるのはなぜ？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/clothes-wet-dark.md)。水に色はなく、かわいた布は糸と空気のすき間だらけで、糸の表面がすべての色を少しずつはね返すので白っぽい青、水がすき間をうめると糸と水は光の進み方が似ていて境目ではね返りにくくなり、光が奥の染料まで届いて吸われる＝もどる光が減ってこく・あざやかに、白い服はすける、表の水の膜もななめの光を閉じこめる（約半分）、砂やコンクリートも同じ・服の布はまだ研究が必要、が見せ場。水は大人と・こぼしたらふく注意を入れる。メモは ideas/notes/wet-clothes-dark.md） | 候補 |
| bath-echo | お風呂で歌うと、どうして声がよく響くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-bath-reverb.md)。声は空気のふるえで、タイルなどのかたい壁・床・天井ではね返る、かたい物はほとんど吸わない（コンクリートは100のうち2）・布は吸う（カーテンは半分）、脳は音を0.1秒くらい覚えているので0.1秒より早くもどったはね返りはもとの声とまざって長くのびる1つの音に聞こえる＝残響、17mより近い壁なら間に合う・お風呂はずっと近い、山やがけが遠いと「…ヤッホー」と別の音＝こだま、新しい声と消えかけた声が重なって心地よい、1895年ハーバードの講義室はからっぽで5.62秒響いて言葉が聞きとれず、セービンが真夜中に座布団を運びこむほど響きが短くなり（全部の席で2.03秒）1898年に響きの式、1900年シンフォニーホール、が見せ場。お風呂の床はすべるので走らない・大人といっしょ・お湯をためていないときに試す注意を入れる。メモは ideas/notes/bath-echo.md） | 候補 |
| cat-eyes-glow | ネコの目は、どうして暗いところで光るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/cat-eyes-glow.md)。2026-12-11 下調べで採用、同日に元記事を作成。目の奥のタペタム（輝板）が入った光をはね返して網膜にもう一度通す・目が光を出しているのではない、犬・牛・馬・ワニにもある（フクロウは資料が食いちがうので記事から外した）、光る色は動物や角度で変わる、人にはなく写真の赤目は別のしくみ、が見せ場の案。動物の目に強いライトやフラッシュを当てない注意を入れる。下調べ：[Eyeshine（Wikipedia）](https://en.wikipedia.org/wiki/Eyeshine)） | 候補 |
| fart | おならは、どうして出るの？ どうしてくさいの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/poop-fart.md)。2026-12-11 下調べで採用、同日に元記事を作成。大腸の細菌が食べもののこりを分解して作るガス（水素・メタン・二酸化炭素）と飲みこんだ空気、1日に約13〜21回・約0.5〜1.5リットル、においはほんの少しの成分、豆やいもで増えやすい、が見せ場の案。においの成分名と割合は記事づくりで医療系の資料を確認。下調べ：[MSDマニュアル家庭版「ガス」](https://www.msdmanuals.com/ja-jp/home/03-消化器系の病気/消化器系の病気の症状/ガス)） | 候補 |
| tooth-decay | むし歯は、どうしてできるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/teeth-cavity.md)。2026-12-11 下調べで採用、同日に元記事を作成。歯垢の細菌が糖から酸を出して歯をとかす（脱灰）・だ液が中和して直す（再石灰化）の綱引き、だらだら食べると修理が追いつかない、穴があくと自然には治らない、子どものむし歯の8割以上は奥歯の溝から、が見せ場の案。既存の `teeth` と生えかわりの回につなげる。下調べ：[e-ヘルスネット](https://kennet.mhlw.go.jp/information/information/teeth/h-02-001.html)） | 候補 |
| dessert-stomach | おなかいっぱいなのに、どうしてデザートは食べられるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/dessert-stomach.md)。2026-12-11 下調べで採用、同日に元記事を作成。胃は筋肉がゆるんで広がる（適応性弛緩）、やわらかい甘いものは胃の手間が少ない、満腹のマウスで甘いものに反応する脳のしくみが見つかった（Science誌）、が見せ場の案。論文の著者・年と人での裏づけは記事づくりで確認し、わかっていない部分はそう言う。食べすぎない注意を入れる。下調べ：[デイリースポーツ ドクターQ&A](https://www.daily.co.jp/opinion-d/doctorqa/2026/03/14/0020120274.shtml)） | 候補 |
| chapped-lips | 冬になると、どうしてくちびるがカサカサになるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/lips-chapped.md)。2026-12-11 下調べで採用、同日に元記事を作成。くちびるの角質層はとてもうすく水分を保つ力が弱い、食べる・話す・乾いた空気・紫外線で守る力が落ちる、なめるとだ液の刺激でかえって悪化しまわりまで荒れる（子どもに多い）、が見せ場の案。「汗腺・皮脂腺がない」は記事づくりで皮膚科の資料を確認。下調べ：[メディカルノート「唇の乾燥」](https://medicalnote.jp/symptoms/唇の乾燥)） | 候補 |
| knuckle-crack | 指をポキッと鳴らすと、何の音がしているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/finger-crack.md)。2026-12-11 下調べで採用。元記事は既存の finger-crack（2015年MRI・2018年の計算モデルまで書いてある）。関節の中の滑液を引っぱると圧力が下がる、1971年の「泡がはじける音」説、鳴ったあとも泡が残る実験で論争、2018年に「泡の一部だけつぶれる」計算モデル（Scientific Reports）、まだ決着していないと正直に言う、が見せ場の案。人の指を引っぱらない・痛いときは鳴らさない注意を入れる。下調べ：[Nature Asia](https://natureasia.com/ja-jp/research/highlight/12435)） | 候補 |
| booger | 鼻くそは、何でできているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nose-booger.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：正体は、ほこり・花粉・カビ・細菌などのゴミを、鼻水（ねばねばの粘液）がつつんで、かわいて固まったもの、鼻毛が大きなゴミを止め、すり抜けた小さなゴミを鼻水がくっつけてつかまえる、鼻水は、鼻から出る・くしゃみで飛ぶ・粘膜の細かい毛（線毛）でのどへ運ばれて飲みこまれる。出きらずにかわいた分が鼻くそになる、空気がよごれている場所や、かわいた場所ではたまりやすい。注意：指でほじらない（つめで傷つく・ばい菌が入る）。おふろのあとなどにやさしく鼻をかむ。下調べ：[学研キッズネット](https://kids.gakken.co.jp/en/kagaku/kagaku110/science0079/)） | 候補 |
| baby-bones | 赤ちゃんの骨は、大人より多いってほんと？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bones-baby.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：生まれたばかりの赤ちゃんの骨は約275〜300個。大人は206個、赤ちゃんの骨の多くはやわらかい「軟骨」で、成長するとくっついて硬い骨になる、小さくやわらかい骨が多いと、おなかの中で丸くなったり、生まれてくるときに通り抜けたりしやすい、頭の骨は5枚に分かれていて、すき間（大泉門、ペコペコするところ）がある。たいてい1〜2歳までに閉じる。注意：赤ちゃんの頭のやわらかいところは押さない。下調べ：[Cleveland Clinic](https://health.clevelandclinic.org/how-many-bones-does-a-baby-have)） | 候補 |
| dizzy-spin | ぐるぐる回ると、どうして目が回るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/ears-dizzy-spin.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：耳の奥に、半円の管（三半規管）が3つ、たがいに直角の向きで並ぶ。中はリンパ液、頭が回ると中の液が少し遅れて動き、毛のついた細胞をたおして「回っているよ」と脳に伝える、急に止まっても液はいきおいで回りつづけるので、脳は「まだ回っている」と思い、景色が回って見える。注意：回るのは広くて何もない場所で。気持ちが悪くなったらすぐやめて座る。要確認：バレエやフィギュアの選手が目を回しにくい理由（スポッティング）。下調べ：[Live Science](https://www.livescience.com/33828-spinning-dizzy.html)） | 候補 |
| chameleon-color | カメレオンは、どうやって色を変えるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/chameleon-color.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：皮ふに、小さな結晶がきれいに並んだ細胞（虹色素胞）がある。色素ではなく光の反射で色を作る、落ち着いているときは結晶がつまって青い光を、興奮すると結晶のすき間が広がって黄色や赤をはね返す、オスはメスに出会ったときや、ライバルと向き合ったときに色を変える。パンサーカメレオンでは1〜2分ほど、深いところにもう一つの層があり、熱（赤外線）をはね返して体を守る。要確認：「まわりの色に合わせる」がどこまで正しいか。下調べ：[ジュネーブ大学（2015年）](https://www.unige.ch/medias/en/2015/cdp150310-en)・[Nature Asia](https://www.natureasia.com/ja-jp/research/highlight/9786)） | 候補 |
| dream | ねているとき、どうして夢を見るの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sleep-dream.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：夢は、ねている間の考えや場面で、起きたときに思い出せるもの。ほとんどは目で見る場面、ねむりには目がすばやく動く「レム睡眠」とそれ以外があり、くり返す。ふしぎな夢はレム睡眠に多い、なぜ見るかは、記憶の整理・気持ちを整える・こわいことの練習などの考えがあるが、まだ決まっていない、目ざましなどで急に起きると、夢を覚えていやすい。要確認：赤ちゃんや子どもはレム睡眠が多い点。下調べ：[Frontiers for Young Minds](https://kids.frontiersin.org/articles/10.3389/frym.2019.00140)） | 候補 |
| leg-cramp | 寝ているとき、どうして足が急に「つる」の？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sleep-leg-cramp.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：筋肉のけいれん（こむら返り）は、ほぼすべての人が一度は経験するとされる、原因のない「つり」は、夜に、ふくらはぎに起こることが多い、筋肉が張っている、水分が足りない、ふだん使わない筋肉を使った、などで起こりやすくなる、つった筋肉をのばす（足先を手で上に引く）と、楽になることが多い。要確認：夜に起こりやすい理由は出典に書かれていない。子どもでの起こりやすさも未確認。下調べ：[MSDマニュアル プロフェッショナル版「筋痙攣」](https://www.msdmanuals.com/ja-jp/professional/07-神経疾患/神経疾患の症状/筋痙攣)） | 候補 |
| voice-source | 声は、体のどこから出ているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-vocal-cords.md)。2026-12-11 下調べで採用、同日に元記事を作成。low-voice と同じ記事（まとめてよいとユーザー了承）。「水の中でお話」（underwater-voice）と一部重なる。見せ場の案：声は、息がのどの「声帯」をふるわせて生まれる、声帯のふるえは、紙を口に当ててふるわせたときの音に似ている、ふつうに息をしているだけでは声は出ない。声を出すときに声帯が息の通り道に出てくる、声だけでは言葉にならず、口や舌の形を変えて「あ・い・う・え・お」になる。下調べ：[学研キッズネット「声はどうして出るの？」](https://kids.gakken.co.jp/en/kagaku/kagaku110/science0025/)） | 候補 |
| low-voice | お父さんの声は、どうして子どもより低いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/voice-vocal-cords.md)。2026-12-11 下調べで採用、同日に元記事を作成。voice-source と同じ記事（まとめてよいとユーザー了承）。見せ場の案：声帯は、のどの中に張られた輪ゴムのようなもの、細くて小さい輪ゴムは高い音、太い輪ゴムは低い音が出る、男の子は大きくなるとき（11〜14歳半ごろ）に声帯が長く太くなり、声が低くなる、のどの箱（喉頭）が大きくなって前に出たものが「のどぼとけ」。女の子も声は少し低くなるが、ちがいは小さい。下調べ：[KidsHealth「Your Changing Voice」](https://kidshealth.org/CHW/en/kids/changing-voice.html)） | 候補 |
| yellow-pee | おしっこは、どうして黄色いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/pee-yellow.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：古くなった赤血球がこわれると、オレンジ色の「ビリルビン」ができる、ビリルビンは腸へ行き、腸の細菌が持つ酵素で、色のない物質に変えられる、それがさらに変化した「ウロビリン」が、おしっこの黄色のもと、水をたくさん飲むと薄くてほぼ透明、少ないと濃い黄色になる。要確認：赤血球がこわれるまでの期間（UMDの記事は「約6か月」と書くが、一般に言われる日数と食いちがうので数字は出さない）。下調べ：[University of Maryland「Colorful Mystery Solved」](https://today.umd.edu/colorful-mystery-solved-scientists-discover-enzyme-that-makes-urine-yellow)・[MSDマニュアル家庭版「尿の色やにおいの変化」](https://www.msdmanuals.com/ja-jp/home/05-%E8%85%8E%E8%87%93%E3%81%A8%E5%B0%BF%E8%B7%AF%E3%81%AE%E7%97%85%E6%B0%97/%E8%85%8E%E8%87%93%E3%81%8A%E3%82%88%E3%81%B3%E5%B0%BF%E8%B7%AF%E7%96%BE%E6%82%A3%E3%81%AE%E7%97%87%E7%8A%B6/%E5%B0%BF%E3%81%AE%E8%89%B2%E3%82%84%E5%8C%82%E3%81%84%E3%81%AE%E5%A4%89%E5%8C%96)） | 候補 |
| sleepy-night | 夜になると、どうしてねむくなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sleep-melatonin.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：脳の「松果体」で作られるメラトニンというホルモンが、ねむりと目ざめのリズムにかかわる、メラトニンは昼に少なく、夜に多くなる、強い光をあびると、メラトニンは大きくへる、夜でも明るい照明が目に入ると、へることがある（とくに青っぽい光）。要確認：「朝の光で体内時計がリセットされる」は出典に直接の記述がない。下調べ：[厚生労働省 健康づくりサポートネット「メラトニン」](https://kennet.mhlw.go.jp/information/information/dictionary/heart/yk-062.html)） | 候補 |
| tongue-map | 舌の先はあまくて、奥はにがい…ってほんと？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/tongue-taste-map.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：「舌の場所ごとに感じる味がちがう」という地図は、1901年のドイツの論文の図が誤って広まったもの、実際は、どの味も舌のどこでも感じられる、場所によって少しだけ感じやすい味はあるが、感じる強さは同じ、1974年の研究で確かめられた。下調べ：[Wikipedia「Tongue map」](https://en.wikipedia.org/wiki/Tongue_map)） | 候補 |
| side-stitch | 走ると、どうして横腹が痛くなるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/exercise-side-stitch.md)。2026-12-11 下調べで採用、同日に元記事を作成。12/8 の子どもたちの問い（横っ腹）。見せ場の案：走っているときの横腹の痛みは、原因がまだはっきりわかっていない、昔は「横隔膜への血が足りない」説が有力だったが、今は支持がへっている、いま有力なのは、おなかの中の臓器を包む膜がこすれて刺激される説、食べたすぐあとや、あまい飲みもののあとは起こりやすい。休むとたいてい治る。要確認：治し方（息のしかた等）は出典に書かれていない。下調べ：[Live Science「What causes you to get a 'stitch in your side'?」](https://www.livescience.com/health/exercise/what-causes-you-to-get-a-stitch-in-your-side)） | 候補 |
| nasal-cycle | 鼻の穴って、片方ずつ休んでいるってほんと？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nose-cycle.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：鼻は、左右のどちらかが少しつまり、もう片方が通る状態を、かわりばんこにくり返している、1回の交代は平均で約2時間半だが、年齢や姿勢で変わる、つまる側では、鼻の中のひだに血がたまってふくらむ、ふつうは気づかない。横になると、下になった側がつまりやすい。要確認：「休んでいる」意味（目的）は出典で確かめていない。下調べ：[Wikipedia「Nasal cycle」](https://en.wikipedia.org/wiki/Nasal_cycle)） | 候補 |
| breath-hold | 息をずっと止めていられないのは、どうして？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/breathing-hold.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：息は、ふだんは脳の「呼吸中枢」が自動で調節していて、寝ている間も続く、話す・歌う・息を止めるなど、自分の意思で変えることもできる、脳や太い血管のセンサーが、血の中の酸素と二酸化炭素の量を見張っている、二酸化炭素がふえるのが一番強い合図になって、息を深く速くさせる。注意：水の中での息止め競争はしない、を必ず入れる。下調べ：[MSDマニュアル家庭版「呼吸の制御」](https://www.msdmanuals.com/ja-jp/ホーム/07-肺と気道の病気/肺と気道の生物学/呼吸の制御)） | 候補 |
| sour-saliva | 梅干しやレモンを見ただけで、つばが出るのはどうして？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/saliva-umeboshi.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：食べものが口に入るとつばが出るのは、生まれつきの反射、ベルと食べものをいっしょに出すと、犬はベルだけでつばを出すようになった（パブロフの実験）、このように、経験で身についた反応を「条件反射」という。要確認：「梅干しを見てつばが出る」が条件反射の例だという日本語の信頼できる出典はまだ開いていない。下調べ：[Britannica「Conditioned reflex」](https://www.britannica.com/topic/conditioned-reflex)） | 候補 |
| left-handed | どうして右ききの人が多いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/handedness-right.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：世界で約9割が右きき、約1割が左きき、右手は脳の左側が、左手は脳の右側が動かしている、遺伝の影響は一部（双子の研究で約25%）で、ほかの要因も大きい。理由はまだ全部わかっていない、1歳半〜2歳の子のほとんどに、好きな手があらわれる。下調べ：[Wikipedia「Handedness」](https://en.wikipedia.org/wiki/Handedness)） | 候補 |
| nose-hair | 鼻毛は、何のために生えているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/nose-booger.md)。2026-12-11 下調べで採用、同日に元記事を作成。booger と同じ記事（まとめてよいとユーザー了承）。鼻くそ（booger）と1本にまとめてもよい。見せ場の案：鼻毛は、ほこりや花粉などのつぶを、肺に届く前に止めて集める、鼻毛の表面のうすいねばねば（粘液）に、つぶがくっつく、つかまったつぶは、飲みこまれるか、鼻をかんで外へ出る、大人になるにつれ、鼻毛は長く太くなる。注意：鼻毛をぬくと炎症の原因になるので、ぬかない（切るなら大人が専用の道具で）。下調べ：[Cleveland Clinic「Nose Hair」](https://health.clevelandclinic.org/nose-hair)） | 候補 |
| elephant-trunk | ゾウの鼻には、骨が入っているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/elephant-trunk.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：ゾウの鼻に骨はなく、かわりにたくさんの筋肉がある、人の体全体の筋組織は約650、ゾウは鼻だけで約40000あるといわれる、筋肉のちぢみとゆるみで動き、重い物を持てる、骨や関節がないので、どの向きにも自由に曲がる。要確認：鼻で水を吸ってから口に入れる飲み方は、開いたページに書かれていない。下調べ：[仙台市八木山動物公園（ゾウの鼻には骨がない）(PDF)](https://www.city.sendai.jp/zoo/sns/documents/20240710_zouhanahonenashi.pdf)） | 候補 |
| natto-sticky | 納豆は、どうしてあんなにネバネバするの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/natto-sticky.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：納豆のネバネバの正体は「γ（ガンマ）ポリグルタミン酸」というもの、このネバネバは、納豆菌が自分の体の膜にある道具（酵素）でつくっている、納豆菌は、自分でつくったネバネバを分解することもできる、どれだけネバネバをつくるかは、まわりの菌の数や栄養で変わる。要確認：研究者向けの資料なので、子ども向けに「うま味のグルタミン酸がつながったもの」と言ってよいかは図鑑記事で確認する。下調べ：[農研機構 食品総合研究所「納豆菌のポリグルタミン酸」](https://www.naro.go.jp/laboratory/nfri/seikatenji/files/2003_p66.pdf)） | 候補 |
| sugar-dissolve | お砂糖を水に入れると見えなくなるけど、どこへ消えたの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sugar-dissolve.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：砂糖や塩は、水に入れても消えてなくなるわけではない、砂糖の粒は、水になじむところで水の粒とくっつき、一つ一つの小さな粒にばらばらになる、ばらばらの粒が水の中に同じように広がるので、形が見えなくなる、塩は、2種類の小さな粒に分かれて、それぞれ水の粒にかこまれる。要確認：「重さははかると変わらない」という見せ方は出典にないので、図鑑記事で確認する。下調べ：[サントリー「水の大事典：水に溶けるってどういうこと」](https://www.suntory.co.jp/eco/teigen/water/jiten/science/02/)） | 候補 |
| banana-fridge | バナナを冷蔵庫に入れると、どうして皮がまっ黒になるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/banana-fridge-black.md)。2026-12-11 下調べで採用、同日に元記事を作成。既存の banana-green-import に「冷蔵庫で黒くなる皮」が少しある。見せ場の案：冷蔵庫で黒くなるのは「低温障害」、バナナはおよそ13℃より寒いと、皮の細胞がこわれる、こわれた皮の中で、色を黒くするものがつくられて黒く見える、皮が黒くなっても、中身はだいじょうぶ。要確認：「熟していないバナナは冷蔵庫では熟さない」は出典にあるが、見せ場にするか検討。下調べ：[ウェザーニュース「冷蔵庫に入れるとバナナが真っ黒になるわけ」](https://weathernews.jp/news/202508/060086/)） | 候補 |
| sunflower | ひまわりは、ずっとお日さまのほうを向いているの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sunflower-east.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：咲ききったひまわりの花は、もう太陽を追わない、2,800本の花の向きを調べると、平均はほぼ真東（89.5度）だった、真東を向くと、くもりが多い午後より晴れやすい朝の光を多く受けられる、という計算がある、向きは、花の温度や来る虫の数にも関わると報告されている。要確認：つぼみの時期に夜のうちに東へ戻る動きは、開いたページでは直接たしかめていない。下調べ：[Mature Sunflower Inflorescences Face Geographical East…（PMC）](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8969559/)） | 候補 |
| four-leaf-clover | 四つ葉のクローバーは、どうしてなかなか見つからないの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/clover-four-leaf.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：四つ葉になる理由は、遺伝子とまわりの環境の両方が関わるが、どう組み合わさるかはまだわかっていない、四つ葉に関わる遺伝子の目印は、アメリカの大学のチームが見つけている、遺伝子があっても、日の長さや温度が合わないと四つ葉は出ない、葉が5枚、6枚、8枚になることもある。要確認：「三つ葉約5,000本に1本」という数は団体の見つもりで、学術的な数かは未確認。「ふまれると四つ葉になる」説は根拠を確かめていない。下調べ：[The science and secrets of four-leaf clovers（UGA Today）](https://news.uga.edu/?p=79147)） | 候補 |
| sakura-bloom | 桜は、どうしてみんな同じころにいっせいに咲くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/sakura-bloom.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：ソメイヨシノは、江戸時代の終わりごろに染井村（いまの東京都豊島区）の植木職人が生み出したとされる、ソメイヨシノ同士では種ができず、接ぎ木でふやすので、ぜんぶ同じ遺伝子をもつ、だから気温などの条件がそろうと、どの木もいっせいに咲いて、いっせいに散る、山に生えるヤマザクラは一本ずつ遺伝子がちがうので、咲く時期もばらばら。日本の桜の約8割がソメイヨシノといわれる。下調べ：[ソメイヨシノがいっせいに散る理由（ウェザーニュース）](https://weathernews.jp/news/202404/090075/)） | 候補 |
| iron-bar-smell | 鉄棒をさわったあと、手が鉄くさいのはどうして？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/iron-bar-smell.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：あのにおいは、金属そのものから出ているのではない、手のあせが鉄を少しとかし、そこでできたものが、皮ふのあぶらが変わったものをこわしてにおいができる、研究者は「人の体のにおいの一種」と言っている、血を皮ふにこすっても、同じようなにおいになる。下調べ：[The Smell Of Iron（ScienceDaily, 2006）](https://www.sciencedaily.com/releases/2006/10/061018150716.htm)） | 候補 |
| firework-colors | 花火は、どうしていろんな色になるの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/fireworks-colors.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：金属を強く熱すると、金属の種類ごとに決まった色の光を出す（炎色反応）、赤はストロンチウム、緑はバリウム、黄色はナトリウム、青は銅、白や銀色はアルミニウムやマグネシウム、金色はチタン、青を出すのはむずかしく、多くは青緑になる。注意：花火は大人といっしょに、水を用意してあそぶ。下調べ：[花火の色の違いはなぜ起きる？（HugKum）](https://hugkum.sho.jp/718026)） | 候補 |
| fire-truck-red | 消防車は、どうして赤いの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/fire-truck-red.md)。2026-12-11 下調べで採用、同日に元記事を作成。既存の ambulance-rules に「消防車は朱色」の告示がある。見せ場の案：消防車の色は、国の決まり（道路運送車両の保安基準）で「朱色」と決められている、この決まりができたのは1951年、はっきりした理由はわかっていないが、外国から入ってきた消防のポンプや車が赤かったからといわれる、目立って注意をひく色、火を思わせて気をつけさせる色、という理由もあげられている。下調べ：[消防車はなぜ赤い？（東京消防庁 消防雑学事典）](https://www.tfd.metro.tokyo.lg.jp/learning/elib/qa/qa_65.html)） | 候補 |
| bus-pshh | バスがとまると「プシュー」っていうのは、何の音？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/bus-air-brake.md)。2026-12-11 下調べで採用、同日に元記事を作成。見せ場の案：大きなバスやトラックは、ためておいた空気の力でブレーキを動かしている、とまってブレーキをかけるとき、ばねをおさえていた空気がぬけて「プシュー」と鳴る、走っているときの短い「プシュ」は、ブレーキをゆるめるときに空気を出す音、バスのドアの開け閉めや、乗りおりのときに車体をかたむけるのにも空気が使われている。注意：バスがとまるまで、席を立たない・近づかない。下調べ：[トラックやバスの「プシュー音」正体は？（乗りものニュース）](https://trafficnews.jp/post/94939)） | 候補 |
| mixer-drum | ミキサー車はどうしてずっと回っているの？ | 記事作成待ち |
| corn-silk | とうもろこしのヒゲは何のためにあるの？ | 記事作成待ち |
| tadpole-tail | オタマジャクシのしっぽはどこに消えるの？ | 記事作成待ち |
| kangaroo-pouch | カンガルーの赤ちゃんはどうやって袋に入るの？ | 記事作成待ち |
| tissue-pop | ティッシュはどうして次の一枚が顔を出すの？ | 記事作成待ち |
| piano-action | ピアノの鍵盤を押すと中で何が動くの？ | 記事作成待ち |
| knit-loops | セーターはどうして糸よりずっと伸びるの？ | 記事作成待ち |
| bottle-pitch | びんに水を足すと音は高くなる？低くなる？ | 記事作成待ち |
| butter-cream | 生クリームを振り続けるとどうしてバターになるの？ | 記事作成待ち |
| pineapple-gelatin | 生のパイナップルを入れるとゼリーが固まりにくいのはなぜ？ | 記事作成待ち |
| peanut-underground | ピーナッツは花が咲いたあとどうやって土の中へ行くの？ | 記事作成待ち |
| ladybug-wings | テントウムシの大きな羽はどこにしまってあるの？ | 記事作成待ち |
| turtle-shell | カメは甲羅を脱げるの？ | 記事作成待ち |
| duckling-waves | カモの赤ちゃんは一列で泳ぐと楽になるの？ | 記事作成待ち |
| moon-jelly-growth | クラゲの赤ちゃんは最初から傘の形なの？ | 記事作成待ち |
| tree-branch-height | 木が大きくなると低い枝も高くなるの？ | 記事作成待ち |
| twin-fingerprints | そっくりな双子の指紋、どこを見れば違いがわかる？ | 記事作成待ち |
| skating-spin | スケートのスピンは腕を縮めるとなぜ速くなるの？ | 記事作成待ち |
| balloon-car | 車が発進するとヘリウム風船だけ前に傾くのはなぜ？ | 記事作成待ち |
| slinky-drop | 伸ばしたばねを落とすと下の端だけ空中で止まるのはなぜ？ | 記事作成待ち |

※ 問いの例は目安。元記事リンクがある行は、リンク先の問いをその動画で扱う。動画IDは制作フォルダ名として使う。

## 動画化を見送る題材

以下は制作順に入れない。動画にしたくなる具体的な問いが見つかったときに見直す。自動で候補を補充するときは、この表の項目を追加しない。

| サイトのもの | 見送りの理由 |
|---|---|
| key | 制作見送り（2026-12-11 保留をやめて見送りに）。鍵を回すと、ドアの中で何が動いて開くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/key-lock.md)） |
| car-drive | 制作見送り（2026-12-11 保留をやめて見送りに）。アクセルを踏むと、どうやってタイヤまで力が届くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/car-drivetrain.md)） |
| wheel-to-car | 制作見送り（2026-12-11 保留をやめて見送りに）。車輪がついた荷車は、いつ自分で走る車になったの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/car-wheel-to-car.md)） |
| pet-bottle | 制作見送り（2026-12-11 保留をやめて見送りに）。炭酸のペットボトルは、どうして底が花びらみたいな形？ |
| yawn | 制作見送り（2026-12-11 保留をやめて見送りに）。あくびは、どうしてうつるの？（わかっていないことは「わかっていない」と言う）（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/yawn-contagious.md)） |
| morning-glory | 制作見送り（2026-12-11 保留をやめて見送りに）。あさがおのつるは、どうやって棒に巻きつくの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/morning-glory-twining.md)） |
| rubber | 消しゴムの問いを鉛筆の回にまとめる。サイトの「ゴム」は別の題材。 |
| tofu | 材料の紹介が中心になりやすい。 |
| bandage | 粘着の説明が中心で、けがの題材はかさぶたの回がある。 |
| plastic-bag | 素材と製法の説明が中心になりやすい。 |
| paper | 材料と製法の説明が中心。紙の意外な使い方は段ボールの回で扱える。 |
| plate | 「割れる」だけでは問いが広く、答えを想像しやすい。 |
| melamine-cup | 名前を聞いただけでは普段使うコップと結びつきにくい。 |
| outlet | 穴の長さの違いが小さく、子どもに見せる場面が作りにくい。 |
| lights | 「電気はどうして光る？」では題材が広く、説明に寄りやすい。 |
| air-conditioner | 冷たい風の仕組みを伝えるまでに、冷媒や熱の移動の説明が要る。 |
| curtain | 光をさえぎるという問いは、答えを想像しやすい。 |
| car | 「どう走る？」では題材が広い。乗りものは具体的な謎のある回を先にする。 |
| road | わずかな傾きを画面で伝えにくく、横断歩道のほうが違いを見せやすい。 |
| stairs | 段の高さがそろう理由は想像しやすい。階段の動きはエスカレーターの回で扱う。 |
| vinyl | 素材名と材料の説明が中心で、身近な場面から入りにくい。 |
| toothpaste | 制作見送り。歯みがき粉のしましまは、どうして混ざらずに出てくる？ |
| microwave | 制作見送り。中が見える電子レンジのドアは、どうして電波を外に逃がさない？ |
| ketchup | 制作見送り。ケチャップは、どうして出ないと思ったら急にドバッと出る？ |
| pill-bug-turn | 制作見送り。ダンゴムシは、右に曲がったら次は左に曲がる？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/pill-bug-turn.md)） |
| train | 制作見送り。電車の上の電線は、どうしてジグザグなの？ |
| station | 制作見送り。改札に入れたきっぷは、どうやって人より先に出てくる？ |
| building | 制作見送り。ビルの屋上のクレーンは、工事が終わったらどうやって降りる？ |
| crosswalk | 制作見送り。横断歩道の白い線は、どうして車のライトで光る？ |
| remote-and-wifi | 制作見送り。テレビのリモコンは、どうやって見えない光で合図する？ |
| tunnel | 制作見送り。トンネルは、どうして入口だけライトが多いの？ |
| moon-illusion | 制作見送り。のぼったばかりの月は、どうして大きく見える？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/moon-illusion.md)） |
| cardboard | 制作見送り。段ボールは、どうして紙だけで重い荷物を支えられる？ |
| emergency-exit | 制作見送り。非常口のマークは、どうして停電しても光る？ |
| photo | 制作見送り。小さな穴を通ると、どうして景色がさかさまに映る？ |
| rice | 制作見送り。お米をとぐと、どうして水が白くなる？ |
| futon | 制作見送り。干したふとんの「お日さまのにおい」って、なんのにおい？ |
| crayon | 制作見送り。クレヨンで描いたところは、どうして絵の具をはじく？ |
| mayonnaise | 制作見送り。マヨネーズは、どうして油とお酢が分かれない？ |
| body-fat | 制作見送り。体が使った脂肪は、最後にどこへ行くの？（[元記事](https://github.com/nozomitaguchi/everyday-trivia/blob/main/trivia/body-fat-where-it-goes.md)） |
| height | 制作見送り。朝と夜で、背の高さが変わるってほんと？ |
| eyes | 制作見送り。目を開けているのに、見えない場所があるってほんと？ |
