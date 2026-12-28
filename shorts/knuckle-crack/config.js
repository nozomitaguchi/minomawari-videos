// ゆびの ポキッ ショート：縦の画面（1080×1920）用に描いた場面。道具（て・かんせつ・ひばな・たんさんの ペットボトル）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (c = '#f3efe6') => `<rect width="${W}" height="1920" fill="${c}"/>`;

window.SHORT = {
  words: ['ポキッ', '骨', '関節', 'すべりやすい液', '気体', '圧力', '気体のあな', '炭酸', 'あわ', 'MRI', 'あなができる瞬間'],
  capMax: 11,
  override: {
    // 1. 指を曲げたり引っぱったりするとポキッ → 骨が折れたわけではない → 何が鳴っている？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), HX = 500, HY = 990, HS = 1.5, pk = cueF(0, 0.62);
      let out = bgV('#eaf1ee') + `<rect y="1200" width="${W}" height="720" fill="#d9c9a8"/><rect y="1200" width="${W}" height="10" fill="#c9b58e"/>`;
      const lift = Math.sin(prog(t, pk - 0.5, 0.7) * Math.PI);
      out += g(hand(t, { lift }), { x: HX, y: HY, s: HS, o: prog(t, 0.2, 0.3) });
      const kx = HX - 27 * HS, ky = HY - 98 * HS;
      out += spark(kx, ky, 80 * eo(prog(t, pk, 0.3)), win(t, pk, pk + 1.4, 0.2));
      out += burst(860, 640, 'ポキッ', t, pk, { col: C.red, size: 76, end: c2 + 0.2, shake: t < pk + 0.4 ? 3 : 0 });
      out += head('ゆびを まげたり ひっぱったり', t, c0 + 0.3, c1 - 0.1, C.ink, 44);
      out += head('ほねが おれた わけでは ない', t, c1 + 0.2, c2 - 0.1, C.accent, 46);
      out += head('なにが なって いるの？', t, c2 + 0.2, 1e9, C.redUi, 50);
      out += pop(bigQ(150), t, c2 + 0.5, 880, 660);
      return out;
    },
    // 2. 骨と骨のつなぎ目が「関節」→ 鳴っているのは骨ではない → 中はすべりやすい液 → 液に気体がとけこんでいる
    joint(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), JX = 540, JY = 860, S = 0.82;
      let out = bgV();
      out += pop(g(jointPic(t, { gap: 26, gasO: prog(t, c3 + 0.3, 0.5), hlF: win(t, c2 + 0.3, c3 + 0.2, 0.3) }), { s: S }), t, 0.2, JX, JY, { d: 0.5 });
      out += pop(`<circle r="100" fill="#eaf1ee" stroke="#d9d2c0" stroke-width="5"/>` + g(hand(t, { mark: 1 }), { y: 30, s: 0.42 }), t, 0.2, 150, 600);
      out += tag(JX - 380, JY, 200, 1090, 'ほね', prog(t, c0 + 0.7, 0.3), { size: 46, col: '#8a7440' });
      out += tag(JX + 380, JY, 880, 1090, 'ほね', prog(t, c0 + 0.9, 0.3), { size: 46, col: '#8a7440' });
      out += tag(JX, JY - 150, 700, 600, 'かんせつ', win(t, c0 + 0.5, c2 + 0.2, 0.3), { size: 48, col: C.accent });
      out += tag(JX + 8, JY - 150, 720, 600, 'すべりやすい えき', prog(t, c2 + 0.5, 0.3), { size: 44, col: KC.fluidD });
      out += head('ほねと ほねの つなぎめ ＝ かんせつ', t, c0 + 0.3, c1 - 0.1, C.accent, 40);
      out += head('なって いるのは ほねでは ない', t, c1 + 0.2, c2 - 0.1, C.redUi, 44);
      out += head('なかは すべりやすい えき', t, c2 + 0.3, c3 - 0.1, KC.fluidD, 46);
      out += head('えきに きたいが とけて いる', t, c3 + 0.3, 1e9, KC.gas, 44);
      out += lab(540, 1215, 'あおい つぶ ＝ とけた きたい', prog(t, c3 + 0.8, 0.3), { size: 40, col: KC.gas });
      return out;
    },
    // 3. 引きはなされると圧力が下がる → とけていた気体が出てきて、気体のあな → 炭酸のふたを開けるとあわが出るのと同じ考え方
    gas(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const mv = eio(prog(t, c2 - 0.2, 0.7)), X = 540, Y = lerp(860, 680, mv), S = lerp(0.72, 0.5, mv);
      const pull = eio(prog(t, c0 + 0.4, 2.0)), gap = lerp(26, 92, pull), gk = prog(t, c1 + 0.4, 1.6), cav = eo(prog(t, c1 + 1.5, 0.8));
      out += g(jointPic(t, { gap, gasO: 1, gasK: gk, cav }), { x: X, y: Y, s: S });
      const ao = win(t, c0 + 0.3, c1 + 0.2, 0.3);
      out += g(arrow2(250, Y - 180, 110, Y - 180, C.ochre, 13) + arrow2(830, Y - 180, 970, Y - 180, C.ochre, 13), { o: ao });
      out += lab(540, Y - 250, 'ひきはなされる', ao, { size: 46, col: C.ochre });
      out += tag(X + 4, Y, 760, 610, 'きたいの あな', win(t, c1 + 2.0, c2 - 0.2, 0.3), { size: 48, col: KC.fluidD });
      out += head('ひきはなされると…', t, c0 + 0.2, cueF(0, 0.5), C.ochre, 46);
      out += head('えきの あつりょくが さがる', t, cueF(0, 0.5) + 0.2, c1 - 0.1, KC.fluidD, 46);
      out += head('とけて いた きたいが でて くる', t, c1 + 0.3, c2 - 0.1, KC.gas, 44);
      // たんさん
      const so = prog(t, c2 + 0.1, 0.4), op = eo(prog(t, c2 + 1.0, 0.6));
      out += g(`<line x1="120" y1="860" x2="960" y2="860" stroke="#d9d2c0" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round"/>` + g(soda(t, op), { x: 330, y: 1240, s: 0.95 }), { o: so });
      out += lab(700, 1010, 'ふたを あけると', so, { size: 40, col: C.ochre }) + lab(700, 1100, 'あわが でる', prog(t, c2 + 1.4, 0.3), { size: 44, col: C.ochre });
      out += head('たんさんと おなじ かんがえかた', t, c2 + 0.3, 1e9, C.accent, 44);
      return out;
    },
    // 4. 2015年、カナダの研究者が MRI で指の関節の中を動画に → 音は、あなができる瞬間に出ていた
    mri(t) {
      const c0 = cue(0), c1 = cue(1), SX = 540, SY = 830;
      let out = bgV();
      const pkT = cueF(1, 0.5), pull = t < c1 ? 0.3 * (0.5 + 0.5 * Math.sin(t * 1.6)) : eio(prog(t, c1 + 0.2, pkT - c1 - 0.2)), snap = eo(prog(t, pkT, 0.25));
      const gap = 26 + pull * 14 + snap * 56;
      let sc = `<rect x="-450" y="-290" width="900" height="580" rx="30" fill="#3a4350"/><rect x="-420" y="-260" width="840" height="520" rx="14" fill="${KC.x1}"/><clipPath id="vms"><rect x="-420" y="-260" width="840" height="520" rx="14"/></clipPath><g clip-path="url(#vms)">` + g(jointPic(t, { gap, cav: snap, dark: true }), { s: 0.66 }) + `</g>`;
      sc += text(-396, -226, 'MRI', { size: 34, w: 900, fill: '#9fd0ea', anchor: 'start' });
      sc += `<circle cx="380" cy="-226" r="11" fill="${C.red}" opacity="${f2(0.5 + 0.5 * Math.sin(t * 6))}"/>` + text(360, -224, 'どうが', { size: 30, w: 900, fill: '#fff', anchor: 'end' });
      out += pop(sc, t, 0.2, SX, SY);
      out += g(ctext(SX, 1180, 'ゆびの かんせつの なか', { size: 40, w: 900, fill: C.muted }), { o: prog(t, 0.6, 0.3) });
      out += head('2015ねん、MRIで どうがに', t, c0 + 0.3, c1 - 0.1, C.blueUi, 46);
      out += spark(SX + 3, SY, 150 * eo(prog(t, pkT, 0.3)), win(t, pkT, pkT + 0.9, 0.15), '#ffd23a');
      out += burst(SX + 250, SY - 180, 'ポキッ', t, pkT, { col: C.red, size: 60 });
      out += tag(SX + 3, SY + 20, SX - 250, SY + 190, 'あな', prog(t, pkT + 0.5, 0.3), { size: 46, col: C.red });
      out += head('あなが できる しゅんかんに おと', t, c1 + 0.2, 1e9, C.red, 42);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('かんせつの えきに できる', 72, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('きたいの あなの おと！', 80, KC.gas), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(jointPic(t, { gap: 70, cav: 1 }), { s: 0.5 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
