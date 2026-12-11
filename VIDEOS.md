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
