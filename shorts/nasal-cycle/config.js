// はなの あな ショート：縦の画面（1080×1920）用に描いた場面。道具（かお・はな・はなの おくの ひだ・いき・とけい）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
const qMark = (size = 150) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const DX = 540, DY = 920, DS = 1.1;   // はなの おくの え

window.SHORT = {
  words: ['2つ', '通りやすさ', 'かわりばんこ', 'やわらかいひだ', 'ふくらむ', '通り道', 'せまく', '少しつまる', 'しぼんで', 'よく通ります', '反対側'],
  capMax: 11,
  override: {
    // 1. 鼻の穴は右と左に2つ → 右と左で通りやすさがちがうことがある → かわりばんこにつまっている？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 540, Y = 830, S = 0.86;
      let out = bgV();
      const alt = prog(t, c2 - 0.2, 0.5), ak = altK(NOW.t, 1.5);
      const pk = win(t, c1 + 0.3, c2 - 0.1, 0.3);
      out += pop(faceBig(NOW.t, { lk: lerp(0.9, lerp(0.2, 0.95, ak), alt), rk: lerp(lerp(0.9, 0.35, prog(t, c1, 0.4)), lerp(0.95, 0.2, ak), alt), pl: 0.95 * pk, pr: 0.25 * pk }), t, 0.2, X, Y, { d: 0.5, s: S });
      // 2つの穴
      const rO = win(t, cueF(0, 0.35), c1 + 0.2, 0.3);
      if (rO > 0) {
        const pu = 1 + 0.08 * Math.sin(NOW.t * 6);
        [[-1, NC.a], [1, NC.b]].forEach(([sd, col]) => { out += g(`<circle r="${27 * pu}" fill="none" stroke="${col}" stroke-width="8"/>`, { x: X + sd * 33 * S, y: Y + 102 * S, o: rO }); });
      }
      out += head('はなの あなは ふたつ', t, cueF(0, 0.35), c1 - 0.1, C.blueUi, 48);
      // くらべる
      out += pop(badge('よく とおる', { fill: NC.a, size: 40 }), t, cueF(1, 0.3), 180, 1150, { end: c2 - 0.1 });
      out += pop(badge('とおりにくい', { fill: NC.b, size: 40 }), t, cueF(1, 0.45), 900, 1150, { end: c2 - 0.1 });
      out += head('とおりやすさが ちがう ことが ある', t, c1 + 0.3, c2 - 0.1, C.ink, 42);
      // かわりばんこ？
      out += head('かわりばんこに つまっている？', t, c2 + 0.3, 1e9, C.redUi, 44);
      out += pop(qMark(150), t, cueF(2, 0.5), 930, 620);
      return out;
    },
    // 2. 鼻の奥にはやわらかいひだ → 血をためてふくらむことができる
    fold(t) {
      const c0 = cue(0), c1 = cue(1), FX = 150, FY = 580, FS = 0.2;
      let out = bgV();
      const kr = lerp(0.25, 0.9, eio(prog(t, c1 + 0.6, (cueE(1) - c1) * 0.75))), kl = 0.25;
      out += pop(faceBig(NOW.t, { lk: 0.9, rk: lerp(0.9, 0.25, (kr - 0.25) / 0.65) }), t, 0.2, FX, FY, { d: 0.5, s: FS });
      const zk = prog(t, 0.4, 0.5);
      if (zk > 0) { const nx = FX, ny = FY + 82 * FS; out += g(`<path d="M ${nx + 14} ${ny - 16} L ${DX + 300} ${DY - 300} L ${DX - 360} ${DY - 150} L ${nx - 14} ${ny + 16} Z" fill="${C.blueUi}" opacity="0.1"/><circle cx="${nx}" cy="${ny}" r="26" fill="none" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="10 8"/>`, { o: zk }); }
      out += pop(noseInside('vf', kl, kr, NOW.t), t, 0.4, DX, DY, { d: 0.5, s: DS });
      out += pop(badge('はなの おく', { fill: C.blueUi, size: 40 }), t, 0.8, 760, 590);
      const hO = win(t, cueF(0, 0.4), c1 + 0.2, 0.3);
      if (hO > 0) [-1, 1].forEach(sd => { out += g(`<ellipse rx="${(86 + 6 * Math.sin(NOW.t * 6)) * DS}" ry="${210 * DS}" fill="none" stroke="${C.yellow}" stroke-width="10"/>`, { x: DX + sd * 262 * DS, y: DY, o: hO }); });
      out += head('はなの おくに やわらかい ひだ', t, c0 + 0.4, c1 - 0.1, NC.foldL, 44);
      out += head('ちを ためて ふくらむ', t, c1 + 0.4, 1e9, NC.blood, 48);
      return out;
    },
    // 3. ひだがふくらむと空気の通り道がせまくなる → そちらの鼻の穴は少しつまる
    swell(t) {
      const c0 = cue(0), c1 = cue(1), kl = 0.25, kr = 0.9;
      let out = bgV();
      out += g(noseInside('vs', kl, kr, NOW.t), { x: DX, y: DY, s: DS });
      const gO = win(t, cueF(0, 0.4), c1 + 0.6, 0.3);
      if (gO > 0) {
        const x1 = DX + 20 * DS, x2 = DX + (295 - foldRx(kr)) * DS, pu = 0.65 + 0.35 * Math.sin(NOW.t * 7);
        out += g(`<rect x="${x1 + 3}" y="${DY - 232 * DS}" width="${x2 - x1 - 6}" height="${464 * DS}" rx="18" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="22 14" opacity="${pu}"/>`, { o: gO });
        out += pop(badge('せまい', { fill: C.red, size: 40 }), t, cueF(0, 0.5), 600, 590, { end: c1 + 0.6 });
      }
      out += pop(badge('よく とおる', { fill: NC.a, size: 40 }), t, c1 + 0.3, DX - 190, 590);
      out += pop(badge('すこし つまる', { fill: C.ochre, size: 40 }), t, cueF(1, 0.45), DX + 190, 590);
      out += head('くうきの とおりみちが せまく なる', t, c0 + 0.3, c1 - 0.1, C.blueUi, 42);
      out += head('そちらの あなは すこし つまる', t, c1 + 0.3, 1e9, C.ochre, 44);
      return out;
    },
    // 4. 右と左でふくらみがちがう → 片方がふくらむと、もう片方はしぼんでよく通る → しばらくすると反対側 → かわりばんこ
    swap(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), L3 = cueE(3) - c3, Y = 890, S = 1.02;
      let out = bgV();
      const E = [eio(prog(t, c2 + 0.5, 1.8)), eio(prog(t, c3 + 0.2, 1.4)), eio(prog(t, c3 + L3 * 0.5, 1.4))];
      const p = E[0] - E[1] + E[2], P = E[0] + E[1] + E[2];
      const kl = lerp(0.2, 0.9, p), kr = lerp(0.9, 0.2, p);
      out += pop(noseInside('vw', kl, kr, NOW.t, { label: false }), t, 0.2, DX, Y, { d: 0.5, s: S });
      const up = (k, x) => g(badge('しぼむ', { fill: C.accent, size: 40 }), { x, y: 570, o: clamp((0.5 - k) * 5) }) + g(badge('ふくらむ', { fill: NC.blood, size: 40 }), { x, y: 570, o: clamp((k - 0.6) * 5) });
      out += g(up(kl, DX - 220) + up(kr, DX + 220), { o: prog(t, c0 + 0.5, 0.4) });
      out += g(passLabel(kl, DX - 190, 1212, 38) + passLabel(kr, DX + 190, 1212, 38), { o: prog(t, cueF(1, 0.45), 0.4) });
      out += pop(clockG(46, P * 2), t, c2 + 0.1, DX, 570);
      out += head('みぎと ひだりで ふくらみが ちがう', t, c0 + 0.3, c1 - 0.1, NC.foldL, 42);
      out += head('しぼんだ ほうは よく とおる', t, c1 + 0.3, c2 - 0.1, NC.a, 46);
      out += head('こんどは はんたいがわが ふくらむ', t, c2 + 0.3, c3 - 0.1, NC.blood, 42);
      out += head('つまる がわが かわりばんこ', t, c3 + 0.3, 1e9, C.redUi, 46);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    const ak = altK(t, 2.2);
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('みぎと ひだりが', 88, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('かわりばんこ！', 100, NC.a), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(nosePair(lerp(0.2, 0.95, ak), lerp(0.95, 0.2, ak), { tags: true }), t, 0.9, 540, 1090, { s: 2.4 });
    return out;
  },
};
})();
