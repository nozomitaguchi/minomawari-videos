// なまの パイナップルと ゼリー ショート：縦の画面（1080×1920）用に描いた場面。道具（コップ・パイナップル・かんづめ・あみ・はさみ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bigQ = (size = 150) => text(0, 0, '？', { size, w: 900, fill: C.ochre, extra: `stroke="${JL.wall}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` });
const roomV = () => `<rect width="${W}" height="1920" fill="${JL.wall}"/><rect y="1060" width="${W}" height="860" fill="${JL.table}"/><rect y="1060" width="${W}" height="12" fill="${JL.tableDk}" opacity="0.5"/>`;
const paperV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const PX = 70, PY = 560, PW = 940, PH = 540;

window.SHORT = {
  words: ['缶づめ', '生のパイナップル', '固まった', 'スープのように', 'たんぱく質', '水をかかえるあみ', 'ブロメライン', 'こうそ', '短く切って', 'あみが、できません', '固まらない'],
  capMax: 11,
  override: {
    // 1. かんづめと なまの パイナップルを いれて ひやす → なまの ほうだけ かたまらない。どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const XA = 290, XB = 790, CY = 1040, CS = 1.05;
      let out = roomV();
      const lv = 0.72 * eo(prog(t, 0.1, 1.2));
      const fA = prog(t, mid(0, 0.2), 0.5), fB = prog(t, mid(0, 0.55), 0.5);
      const setA = eio(prog(t, c1 + 0.6, 1.6));
      const tl = t > mid(1, 0.3) ? Math.sin((t - mid(1, 0.3)) * 2.4) * 10 * prog(t, mid(1, 0.3), 0.6) : 0;
      out += g(cup({ level: lv, set: setA, tilt: tl, fruit: fA > 0 ? 'can' : null, t }), { x: XA, y: CY, s: CS });
      out += g(cup({ level: lv, set: 0, tilt: tl, fruit: fB > 0 ? 'raw' : null, t }), { x: XB, y: CY, s: CS });
      // コップの したの なまえ
      out += pop(ctext(0, 0, 'かんづめ', { size: 54, w: 900, fill: C.blueUi }), t, mid(0, 0.15), XA, 1130);
      out += pop(ctext(0, 0, 'なま', { size: 54, w: 900, fill: JL.hi }), t, mid(0, 0.5), XB, 1130);
      // うえの しるし（いれる もの）→ あとで「ぷるん」「とろ〜」
      out += pop(g(canTin(), { s: 0.55 }), t, mid(0, 0.15), XA, 720, { end: c1 + 0.3 });
      out += pop(g(pineapple(), { s: 0.34 }), t, mid(0, 0.5), XB, 730, { end: c1 + 0.3 });
      out += pop(snow() + ctext(0, 100, 'ひやす', { size: 42, w: 900, fill: '#2f7fc0' }), t, mid(0, 0.85), 540, 620, { end: c1 + 0.3 });
      out += g(text(0, 0, 'ぷるん', { size: 80, w: 900, fill: C.blueUi, extra: `stroke="${JL.wall}" stroke-width="14" paint-order="stroke"` }), { x: XA, y: 660, r: -8, o: prog(t, c1 + 1.4, 0.3) });
      out += g(text(0, 0, 'とろ〜', { size: 80, w: 900, fill: JL.hi, extra: `stroke="${JL.wall}" stroke-width="14" paint-order="stroke"` }), { x: XB, y: 660, r: 8, o: prog(t, mid(1, 0.6), 0.3) });
      out += head('かんづめと なまを いれて ひやす', t, c0 + 0.3, c1 - 0.1, JL.pineDk, 42);
      out += head('なまの ほうは かたまらない', t, c1 + 0.3, c2 - 0.1, JL.hi, 44);
      out += head('どうして？', t, c2 + 0.2, 1e9, C.redUi, 56);
      [[540, 780, 140, -8], [170, 560, 110, -12], [920, 560, 110, 10]].forEach(([x, y, sz, r], i) => { out += g(bigQ(sz), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c2 + 0.3 + i * 0.35, 0.3) }); });
      return out;
    },
    // 2. ゼラチンは たんぱく質。ひえると ひもが つながって、水を かかえる あみに なる
    net(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = paperV();
      const link = eio(prog(t, c1 + 0.4, Math.max(1.5, cueE(1) - c1 - 1.4)));
      out += panel(PX, PY, PW, PH, net(t, PW, PH, { link }), { o: prog(t, 0.2, 0.4) });
      out += pop(badge('ほねや かわから つくる', { fill: JL.strDk, size: 40 }), t, mid(0, 0.3), 540, 1180, { end: c1 + 0.1 });
      out += pop(g(snow(), { s: 0.7 }) + text(60, 2, 'ひえると', { size: 46, w: 900, fill: '#2f7fc0', anchor: 'start' }), t, c1 + 0.1, 420, 1180);
      out += tag(PX + PW - 190, PY + PH / 2 + 5, 860, 1180, 'みず', prog(t, mid(1, 0.75), 0.3), { col: '#2f7fc0', size: 44 });
      out += head('ゼラチンは たんぱくしつ', t, c0 + 0.3, c1 - 0.1, JL.strDk, 48);
      out += head('ひもが つながって あみに', t, c1 + 0.3, mid(1, 0.6), JL.strDk, 46);
      out += head('みずを かかえる あみ', t, mid(1, 0.6) + 0.1, 1e9, C.blueUi, 50);
      return out;
    },
    // 3. なまの パイナップルには ブロメライン。たんぱく質を きる「こうそ」
    enzyme(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = roomV();
      const LX = 660, LY = 800, LR = 270;
      out += pop(g(pineapple(), { s: 0.85 }), t, 0.3, 200, 1220);
      const zO = prog(t, c0 + 1.0, 0.5);
      out += g(`<path d="M 250 930 L ${LX - LR + 30} ${LY - 120} M 250 1070 L ${LX - LR + 30} ${LY + 120}" stroke="${JL.pineDk}" stroke-width="5" stroke-dasharray="14 12" fill="none"/><circle cx="215" cy="1000" r="70" fill="none" stroke="${JL.pineDk}" stroke-width="7"/>`, { o: zO });
      let inn = '';
      [[-130, -110, 20], [110, -130, 160], [-110, 110, -30], [130, 110, 200], [0, -6, 100]].forEach(([x, y, r], i) => {
        inn += g(scissors(Math.abs(Math.sin(t * 3.4 + i * 1.3))), { x: x + Math.sin(t * 1.2 + i) * 12, y: y + Math.cos(t * 1.5 + i * 2) * 12, r: r + Math.sin(t + i) * 10, s: 1.25 });
      });
      out += g(`<circle r="${LR}" fill="#fff6c8" stroke="${JL.pineDk}" stroke-width="10"/>` + inn, { x: LX, y: LY, o: zO });
      out += head('なまの パイナップルには', t, c0 + 0.3, mid(0, 0.5), JL.pineDk, 46);
      out += head('ブロメライン', t, mid(0, 0.5) + 0.1, c1 - 0.1, JL.scDk, 60);
      out += head('たんぱくしつを きる「こうそ」', t, c1 + 0.3, 1e9, C.accent, 42);
      return out;
    },
    // 4. ブロメラインが ひもを みじかく きる → あみが できない → ひやしても かたまらない
    cut(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = paperV();
      const T0 = c0 + 0.6, T1 = cueE(0) + 1.0, k = prog(t, T0, T1 - T0), cutv = clamp(k * 1.15 - 0.1);
      let inn = net(t, PW, PH, { link: 1, cut: cutv });
      [0, 1, 2, 3].forEach(j => { const x = lerp(-120, PW + 140, clamp(k * 1.1 - j * 0.03)), y = PH * (j + 0.5) / 4 + Math.sin(t * 3 + j) * 10; inn += g(scissors(Math.abs(Math.sin(t * 9 + j))), { x, y, s: 1.1 }); });
      const pO = 1 - prog(t, c2 + 0.1, 0.4);
      if (pO > 0) out += panel(PX, PY, PW, PH, inn, { o: pO });
      const cO = prog(t, c2 + 0.3, 0.4);
      if (cO > 0) {
        out += g(cup({ set: 0, fruit: 'raw', t, tilt: Math.sin(t * 2.4) * 9 }), { x: 540, y: 1150, s: 1.45, o: cO });
        out += g(snow(), { x: 220, y: 700, s: 0.9, o: cO });
        out += g(text(0, 0, 'とろ〜', { size: 80, w: 900, fill: JL.hi, extra: `stroke="${C.paper}" stroke-width="14" paint-order="stroke"` }), { x: 850, y: 680, r: 8, o: prog(t, c2 + 0.9, 0.3) });
      }
      out += head('ひもを みじかく きる', t, c0 + 0.3, c1 - 0.1, JL.scDk, 48);
      out += head('あみが つながらない', t, c1 + 0.2, c2 - 0.1, JL.hi, 50);
      out += head('ひやしても かたまらない', t, c2 + 0.2, 1e9, C.blueUi, 48);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${JL.wall}"/><rect y="1120" width="${W}" height="800" fill="${JL.table}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('なまの パイナップルが', 70, JL.pineDk), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('ゼリーの あみを きる！', 80, JL.hi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(pineapple(), { s: 0.4 }), t, 0.9, 380, 1230);
    out += pop(g(cup({ set: 0, fruit: 'raw', t, tilt: Math.sin(t * 2.4) * 6 }), { s: 0.6 }), t, 1.0, 680, 1230);
    return out;
  },
};
})();
