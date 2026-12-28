// みかんの ふさ ショート：縦の画面（1080×1920）用に描いた場面。道具（みかん・むいた みかん・ふさ・かわ・はな・しぼうの だんめん・みかんの だんめん・へやと つぶつぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="#fff6e6"/>`;

window.SHORT = {
  words: ['房', 'うすい袋', '子房', 'めしべ', '小さな部屋', '部屋の数', 'つぶつぶ', '部屋のかべ', '分かれたまま'],
  capMax: 11,
  override: {
    // 1. 皮をむくと、中は小さな房に分かれている → うすい袋に包まれて1つずつはずせる → どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), MX = 540, MY = 880;
      let out = bgV() + tableTop(540, 1130, 520, 100);
      const pk = prog(t, c0 + 1.2, 0.6);
      if (pk < 1) out += g(mikanWhole(MX, MY, 240), { o: 1 - pk });
      if (pk > 0) {
        out += g(mikanPeeled(MX, MY + 10, 230, 205), { o: pk });
        out += g(peelPiece(60, 1040, 190, 80) + peelPiece(830, 1060, 200, 80), { o: pk });
        out += head('ちいさな ふさに わかれている', t, c0 + 1.8, c1 - 0.1, MK.peelD);
      }
      // ふさを 1つ はずす
      const sk = eio(prog(t, c1 + 0.4, 0.8));
      if (t > c1) {
        out += g(segSide(0, 0, 240), { x: lerp(MX + 80, 820, sk), y: lerp(MY, 760, sk), o: prog(t, c1 + 0.2, 0.3) });
        out += tag(870, 670, 800, 560, "うすい ふくろ", prog(t, cueF(1, 0.5), 0.3), { size: 40, col: MK.memL });
        out += head('1つずつ はずせる', t, c1 + 0.3, c2 - 0.1, MK.peelD);
      }
      out += head('どうして ふさに わかれている？', t, c2 + 0.2, 1e9, C.redUi, 44);
      out += pop(bigQ(150), t, cueF(2, 0.4), 220, 640);
      return out;
    },
    // 2. 花のまんなかにめしべ → 根もとのふくらみが「子房」→ 子房がふくらんでみかんになる
    flower(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), FX = 540, FY = 1160, FS = 1.4;
      let out = `<rect width="${W}" height="1920" fill="#eef7e6"/>`;
      out += leafShape(80, 1180, -30, 2.4) + leafShape(1000, 1200, 210, 2.2, MK.leafL);
      const fall = [0, 1, 2, 3, 4].map(i => prog(t, cueE(1) + 0.1 + i * 0.15, 1.2));
      const gr = eio(prog(t, c2 + 0.3, cueE(2) - c2));
      out += g(flowerSide(t, { fall, st: 1 - prog(t, cueE(1), 0.6), style: 1 - prog(t, cueE(1) + 0.4, 0.6), hi: win(t, c1 + 0.4, cueE(1) + 0.3, 0.3), ovary: 1 - gr }), { x: FX, y: FY, s: FS });
      const OY = FY - 62 * FS;
      if (gr > 0) out += mikanWhole(FX, OY - gr * 120, lerp(88, 230, gr), { green: 1 - gr * 0.85 });
      out += tag(FX + 10, FY - 300 * FS, 860, 600, 'めしべ', win(t, c0 + 0.5, c2 - 0.2, 0.3), { size: 44, col: MK.greenD });
      out += tag(FX + 70, OY, 870, 860, 'しぼう', win(t, c1 + 0.6, c2 + 0.4, 0.3), { size: 50, col: MK.greenD });
      out += head('はなの まんなかに めしべ', t, c0 + 0.3, c1 - 0.1, MK.greenD);
      out += head('ねもとの ふくらみが「しぼう」', t, c1 + 0.3, c2 - 0.1, MK.greenD);
      out += head('しぼうが ふくらんで みかんに', t, c2 + 0.2, 1e9, MK.peelD);
      return out;
    },
    // 3. 子房を横に切ると、もう小さな部屋に分かれている → 部屋の1つ1つが房になる → 部屋の数だけ房ができる
    rooms(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = `<rect width="${W}" height="1920" fill="#fff6e6"/>`;
      // ほうちょうで よこに きる
      const kO = win(t, c0 + 0.2, c0 + 2.6, 0.3);
      if (kO > 0) {
        out += g(`<ellipse cx="0" cy="0" rx="100" ry="92" fill="${MK.ovary}" stroke="${MK.greenD}" stroke-width="6"/>`, { x: 540, y: 800, o: kO });
        out += g(knife(1.4), { x: lerp(900, 380, eio(prog(t, c0 + 0.6, 1.2))), y: 820, o: kO });
      }
      const mv = eio(prog(t, c2 - 0.3, 0.8));
      const OX = lerp(540, 290, mv), OY = lerp(840, 820, mv), OR = lerp(300, 200, mv);
      const sO = prog(t, c0 + 2.4, 0.4);
      const hi = t > c2 + 0.2 ? Math.floor((t - c2 - 0.2) * 3) % NSEG : -1;
      out += g(ovarySec(OX, OY, OR, { lit: t > c1 ? Math.min(NSEG, Math.floor((t - c1) * 4)) : 0, hi: t < c3 ? hi : -1 }), { o: sO });
      out += head('しぼうを よこに きると…', t, c0 + 0.3, c1 - 0.1, MK.greenD);
      out += head('もう ちいさな へやに わかれている', t, c1 + 0.2, c2 - 0.1, MK.greenD, 42);
      const bO = prog(t, c2 - 0.1, 0.5);
      if (bO > 0) {
        out += g(section(800, 820, 220, { hi: t < c3 ? hi : [] }), { o: bO, s: 1 });
        out += g(arrow2(500, 820, 570, 820, MK.peelD, 12), { o: bO });
        out += g(ctext(290, 1080, 'はなの ときの しぼう', { size: 36, w: 900, fill: MK.greenD }) + ctext(800, 1080, 'みかん', { size: 40, w: 900, fill: MK.peelD }), { o: bO });
        out += head('へやの 1つ1つが ふさに なる', t, c2 + 0.2, c3 - 0.1, MK.peelD);
      }
      out += head('へやの かず ＝ ふさの かず', t, c3 + 0.2, 1e9, C.red, 48);
      out += pop(badge('へやの かずだけ ふさが できる', { fill: MK.peelD, size: 40 }), t, cueF(3, 0.4), 540, 1190);
      return out;
    },
    // 4. つぶつぶは部屋のかべから生える → 部屋のかべは房を包むうすい袋に → だから実が大きくなっても房は分かれたまま
    sacs(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="#fff6e6"/>`;
      const aO = 1 - prog(t, c2 - 0.3, 0.4);
      if (aO > 0) {
        const L = eio(prog(t, c0 + 0.6, cueE(0) - c0 + 0.8)), ripe = prog(t, c1 - 0.4, 1.2), wall = win(t, c1 + 0.4, c2, 0.3);
        out += g(roomBig('vrb', 540, 600, 620, L, { ripe, wall }), { o: aO });
        out += tag(320, 720, 230, 560, 'へやの かべ', aO * prog(t, c0 + 0.4, 0.3), { size: 40, col: MK.memL });
        out += head('つぶつぶは へやの かべから はえる', t, c0 + 0.3, c1 - 0.1, MK.sacD, 42);
        out += head('かべは ふさを つつむ ふくろに', t, c1 + 0.3, c2 - 0.1, MK.memL, 44);
      }
      const bO = prog(t, c2 - 0.2, 0.5);
      if (bO > 0) {
        const s = lerp(0.85, 1, eo(bO));
        out += g(section(540, 840, 330, {}), { o: bO, x: 540 * (1 - s), y: 840 * (1 - s), s });
        out += head('だから ふさは わかれた まま', t, c2 + 0.2, 1e9, MK.peelD, 48);
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV() + tableTop(540, 1200, 360, 70);
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('はなの ときから', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('へやに わかれていた！', 80, MK.peelD), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(mikanPeeled(0, 0, 130, 115), t, 0.9, 540, 1100);
    return out;
  },
};
})();
