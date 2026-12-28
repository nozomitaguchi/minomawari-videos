// ティッシュ ショート：縦の画面（1080×1920）用に描いた場面。道具（はこ・ティッシュ・て・はこを よこから きった ところ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = () => `<rect width="${W}" height="1920" fill="${TP.room}"/>`;
// はこを よこから きった ところ（縦の画面での 位置と 大きさ）。かみは 4まい
const VX = 540, VY = 800, VS = 1.3, NS = 4;
const LYv = i => VY + (TS.Y0 + i * TS.D) * VS, PX = x => VX + x * VS, PY = y => VY + y * VS;
const stackV = (us, o = {}) => tstack(us, { n: NS, ...o });
const note = (t, st) => g(ctext(540, 1268, 'はこを よこから きって みた ところ', { size: 34, w: 900, fill: C.muted }), { o: prog(t, st, 0.4) });

window.SHORT = {
  words: ['次の1枚', 'ぴょこん', '二つ折り', 'はさまっています', 'こすれあいます', 'こすれる力', 'まさつ', 'ほどけます', 'しめつけられて', '上の部分だけ'],
  capMax: 11,
  override: {
    // 1. ティッシュを1枚しゅっ → 次の1枚がぴょこん → だれも引っぱっていないのに、どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 480, BY = 1040, tp = cueF(0, 0.55);
      let out = roomV() + `<rect y="1150" width="${W}" height="770" fill="#ecd9b6"/><rect x="60" y="1236" width="960" height="34" rx="10" fill="${TP.table}" stroke="${TP.tableDk}" stroke-width="5"/>`;
      const k = prog(t, tp, 0.7), pk = eo(k);
      const pop2 = eo(prog(t, tp + 0.12, 0.5)) * (1 + 0.14 * Math.sin(prog(t, c1 + 0.5, 0.9) * Math.PI * 3) * (1 - prog(t, c1 + 0.5, 0.9)));
      const x1 = lerp(0, 300, pk), y1 = lerp(SLOT_Y, -280, pk);
      const inner = tissueAt(0, SLOT_Y, pop2) + tissueAt(x1, y1, 1, 1, 30 * pk, 1 - prog(t, tp + 0.5, 0.4));
      out += g(boxOut(inner), { x: BX, y: BY });
      const hIn = eo(prog(t, tp - 0.8, 0.6)), hO = Math.min(prog(t, tp - 0.8, 0.3), 1 - prog(t, tp + 0.5, 0.4));
      out += hand(BX + x1 - 6, BY + y1 - 196 - (1 - hIn) * 120, 0.8, hO);
      out += g(text(0, 0, 'しゅっ', { size: 84, w: 900, fill: C.ochre }), { x: 250, y: 640, r: -10, o: win(t, tp + 0.1, c1 + 0.3, 0.25) });
      out += tag(BX + 30, BY - 210, 800, 700, 'つぎの 1まい', win(t, c1 + 0.7, c2 - 0.2, 0.3), { col: TP.boxDk, size: 46 });
      out += head('ティッシュを 1まい しゅっ', t, c0 + 0.2, c1 - 0.1, TP.boxDk);
      out += head('つぎの 1まいが ぴょこん', t, c1 + 0.3, c2 - 0.1, TP.boxDk);
      out += head('どうして でてくるの？', t, c2 + 0.3, 1e9, C.redUi, 48);
      [[170, 640, 120, -12], [900, 600, 130, 10], [850, 860, 100, 8]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${TP.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c2 + 0.4 + i * 0.5, 0.3) });
      });
      return out;
    },
    // 2. 紙は1枚ずつ二つ折り → 赤い紙のあいだに、青い紙の前の半分がはさまっている
    fold(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = roomV();
      const f1 = win(t, c0 + 0.3, c1 - 0.1, 0.3), f2 = prog(t, c1 + 0.2, 0.3);
      const op = [0, 1, 2, 3].map(k => 1 - 0.82 * (f1 * (k === 0 ? 0 : 1) + f2 * (k <= 1 ? 0 : 1)));
      const st = stackV([0, 0, 0, 0], { op });
      out += g(st.s, { x: VX, y: VY, s: VS });
      out += note(t, 0.3);
      out += tag(PX(-260) - 16, (LYv(0) + LYv(2)) / 2, 230, 680, 'ふたつおり', win(t, c0 + 0.6, c1 - 0.2, 0.3), { col: TP.red, size: 46 });
      out += tag(PX(60), LYv(0), 820, 660, 'あかい かみ', prog(t, c0 + 0.9, 0.3), { col: TP.red, size: 42 });
      out += tag(PX(-60), LYv(1), 290, 690, 'あおの まえの はんぶん', prog(t, cueF(1, 0.4), 0.3), { col: TP.blue, size: 40 });
      out += head('かみは 1まいずつ ふたつおり', t, c0 + 0.3, c1 - 0.1, TP.red, 46);
      out += head('あかの あいだに あおの はんぶん', t, c1 + 0.3, 1e9, TP.blue, 44);
      return out;
    },
    // 3. 赤のうしろと青の前がこすれあう → こすれる力で青もいっしょに引き上げられる → こすれる力＝まさつ
    friction(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = roomV();
      const uR = ramp(t, [[0.1, c0 + 0.7, 0, 1], [c0 + 0.7, c0 + 1.6, 1, 2], [c0 + 1.8, cueE(0), 2, 2.3], [c1 + 0.2, cueE(1) - 0.2, 2.3, 3.45], [c2, cueE(2) + 0.6, 3.45, 3.6]]);
      const uB = ramp(t, [[c0 + 1.8, cueE(0), 0, 0.1], [c1 + 0.2, cueE(1) - 0.2, 0.1, 0.8], [c2, cueE(2) + 0.6, 0.8, 0.84]]);
      const st = stackV([uR, uB, 0, 0]);
      out += g(st.s, { x: VX, y: VY, s: VS });
      out += note(t, 0.3);
      const R = st.info[0], B = st.info[1];
      out += g(arrow2(VX + 110, VY - 40, VX + 110, VY - 170, TP.red, 16) + text(VX + 140, VY - 110, 'ひきあげる', { size: 42, w: 900, fill: TP.red, anchor: 'start' }), { o: win(t, 0.3, c0 + 2.2, 0.3) });
      // こすれる ところ
      const rO = win(t, c0 + 1.8, cueE(1) - 0.4, 0.3);
      if (rO > 0) [-200, -120, -40, 40, 120].forEach((x, i) => { if (x < R.tail[0] - 16 && x > -230) out += spark(PX(x), (LYv(1) + LYv(2)) / 2, 26, rO * (0.55 + 0.45 * Math.sin(t * 13 + i * 2))); });
      out += tag(PX(-150), LYv(2), 240, 690, 'あかの うしろ', win(t, c0 + 1.0, c1 - 0.2, 0.3), { col: TP.red, size: 42 });
      out += tag(PX(170), LYv(1), 850, 690, 'あおの まえ', win(t, cueF(0, 0.42), c1 - 0.2, 0.3), { col: TP.blue, size: 42 });
      out += tag(PX(B.tip[0]) - 8, PY(B.tip[1]) + 6, 250, 690, 'あおも いっしょに', win(t, cueF(1, 0.5), c2 + 3, 0.3), { col: TP.blue, size: 42 });
      out += head('あかい かみを ひきあげると…', t, 0.3, cueF(0, 0.5), TP.red, 44);
      out += head('あかと あおが こすれあう', t, cueF(0, 0.5) + 0.1, c1 - 0.1, C.ochre, 46);
      out += head('あおい かみも いっしょに あがる', t, c1 + 0.3, c2 - 0.1, TP.blue, 44);
      out += head('こすれる ちから ＝「まさつ」', t, c2 + 0.3, 1e9, C.red, 46);
      return out;
    },
    // 4. 赤がぬけきると重なりがほどける → 青はせまいすき間にしめつけられて止まる → 上の部分だけが外に残る
    stop(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = roomV();
      const uR = ramp(t, [[c0 + 0.3, c0 + 1.6, 3.6, 4]]), uB = ramp(t, [[c0 + 0.3, c0 + 1.6, 0.84, 1]]);
      const fk = eio(prog(t, c0 + 1.6, 1.0));
      const st = stackV([uR, uB, 0, 0], { fly: { 0: [-50 * fk, 1 - prog(t, c0 + 1.8, 0.6)] } });
      out += g(st.s, { x: VX, y: VY, s: VS });
      out += note(t, 0.3);
      out += tag(PX(-150), (LYv(1) + LYv(2)) / 2 - 30, 250, 690, 'かさなりが ほどける', win(t, cueF(0, 0.5), c1 - 0.2, 0.3), { col: C.ink, size: 40 });
      // せまい くち
      const sO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
      out += g(`<circle r="${F1(70 + Math.sin(t * 4) * 4)}" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: VX, y: VY, o: sO });
      out += tag(VX + 56, VY - 40, 830, 680, 'せまい すきま', win(t, c1 + 0.5, c2 - 0.2, 0.3), { col: C.red, size: 44 });
      const qO = win(t, cueF(1, 0.45), c2 - 0.2, 0.3);
      out += g(arrow2(VX - 190, VY, VX - 50, VY, C.red, 16) + arrow2(VX + 190, VY, VX + 50, VY, C.red, 16), { o: qO });
      out += tag(VX + 12, VY - 120, 830, 660, 'うえだけ そとに', prog(t, c2 + 0.6, 0.3), { col: TP.blue, size: 44 });
      out += head('あかが ぬけると かさなりが ほどける', t, c0 + 0.3, c1 - 0.1, C.ink, 40);
      out += head('せまい すきまが しめつけて とめる', t, c1 + 0.3, c2 - 0.1, C.red, 42);
      out += head('うえの ぶぶんだけ そとに のこる', t, c2 + 0.3, 1e9, TP.blue, 44);
      return out;
    },
  },
  outro(t) {
    let out = roomV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('かみが たがいちがいに', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('はさまっているから！', 84, TP.boxDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(boxOut(tissueAt(0, SLOT_Y, 1)), { s: 0.6 }), t, 0.9, 540, 1130);
    return out;
  },
};
})();
