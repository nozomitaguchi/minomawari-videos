// なつと ふゆ ショート：縦の画面（1080×1920）用に描いた場面。道具（こうえん・おひさま・かいちゅうでんとう・ひかりの おび）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const bg = () => `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
// たかさの え：みる ひとの あしもと (OX, OY)、そらの みちの 半径 R。みなみは ひだり
const OX = 860, OY = 1150, R = 640;
const hp = (a, r = R) => [OX - r * Math.cos(rad(a)), OY - r * Math.sin(rad(a))];
const arc = (r, a) => `M ${OX - r} ${OY} A ${r} ${r} 0 0 1 ${f1(OX - r * Math.cos(rad(a)))} ${f1(OY - r * Math.sin(rad(a)))}`;

window.SHORT = {
  words: ['夏', '暑い', '冬', '寒い', '高い', '低く', 'まっすぐ', '強く', 'ななめ', '弱く', 'せまいところ', '広がります'],
  capMax: 11,
  override: {
    // 1. なつは あつい。ふゆは さむい。おなじ おひさまなのに、どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bg();
      out += pop(g(park('s', t, 'pkSv'), { x: -430, y: -270 }), t, c0 - 0.2, 540, 625, { s: 0.78 });
      out += pop(g(park('w', t, 'pkWv'), { x: -430, y: -270 }), t, c1 - 0.2, 540, 1060, { s: 0.78 });
      out += pop(lab(0, 0, 'おなじ おひさまなのに？', 1, { col: C.accent, size: 46 }), t, c2 + 0.3, 540, 842);
      out += pop(bigQ(170), t, cueF(2, 0.6), 900, 842);
      return out;
    },
    // 2. なつの おひるは おひさまが たかい。ふゆの おひるは ずっと ひくい
    height(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = skyRect('skHv', 0, { w: W, h: 1920 });
      out += cloud(820 + t * 4, 600, 0.7) + cloud(200 + t * 3, 520, 0.5, '#fff', 0.85);
      out += `<rect x="0" y="${OY}" width="${W}" height="${1920 - OY}" fill="#7cc276"/><rect x="0" y="${OY}" width="${W}" height="12" fill="#69b064"/>`;
      out += house(1000, OY + 4, 0.9);
      const rise = eo(prog(t, 0.2, 1.8)), fall = eio(prog(t, c1 + 0.2, 2.6));
      const a = fall > 0 ? lerp(SUN_ALT, WIN_ALT, fall) : lerp(12, SUN_ALT, rise);
      const [sx, sy] = hp(SUN_ALT), [wx, wy] = hp(WIN_ALT), [mx, my] = hp(a);
      out += `<path d="${arc(R, 178)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round" opacity="0.6"/>`;
      if (fall > 0) out += `<line x1="${OX}" y1="${OY}" x2="${f1(sx)}" y2="${f1(sy)}" stroke="${SW.sum}" stroke-width="6" stroke-dasharray="18 14" opacity="0.8"/>` + sunR(sx, sy, 50, t, { o: 0.8, rays: false });
      const mcol = fall > 0.5 ? SW.win : SW.sum;
      out += `<line x1="${OX}" y1="${OY}" x2="${f1(mx)}" y2="${f1(my)}" stroke="${mcol}" stroke-width="6" stroke-dasharray="18 14" opacity="${prog(t, 1.2, 0.5)}"/>`;
      out += sunR(mx, my, 50, t);
      const len = Math.min(136 / Math.tan(rad(a)), 640);
      out += `<ellipse cx="${f1(OX + len / 2)}" cy="${OY + 6}" rx="${f1(len / 2 + 18)}" ry="11" fill="#22402a" opacity="0.45"/>`;
      out += `<g transform="translate(${OX} ${OY + 4}) scale(0.3)">${sister(NOW.t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [-6, -5] })}</g>`;
      out += lab(sx + 170, sy - 10, 'なつ', prog(t, c0 + 1.6, 0.3), { col: SW.sum, size: 50 });
      out += lab(wx + 10, wy - 130, 'ふゆ', prog(t, c1 + 2.4, 0.3), { col: SW.win, size: 50 });
      out += lab(540, 450, 'なつの おひるは たかい', win(t, c0 + 2.6, c1 + 0.2, 0.3), { col: SW.sum, size: 46 });
      out += lab(540, 450, 'ふゆの おひるは ひくい', prog(t, c1 + 2.6, 0.3), { col: SW.win, size: 46 });
      out += lab(OX - 40, OY + 70, 'かげ みじかい', win(t, c0 + 3.4, c1 + 0.2, 0.3), { col: C.ink, size: 36 });
      out += lab(OX - 40, OY + 70, 'かげ ながい', win(t, c1 + 3.2, 1e9, 0.3), { col: C.ink, size: 36 });
      out += g(arrow2(240, 1240, 60, 1240, C.ink, 8) + text(270, 1242, 'みなみ', { size: 38, w: 900, anchor: 'start' }), { o: prog(t, 0.8, 0.4) });
      return out;
    },
    // 3. かいちゅうでんとう：まっすぐは せまくて つよい、ななめは ひろがって よわい
    light(t) {
      const c0 = cue(0), c1 = cue(1), GY = 1000, D = 390;
      let out = `<rect width="${W}" height="1920" fill="${C.night}"/>`;
      out += `<rect x="0" y="${GY + 14}" width="${W}" height="${1920 - GY}" fill="#3a2f2a"/><rect x="0" y="${GY + 14}" width="${W}" height="10" fill="#57463c"/>`;
      out += `<rect x="60" y="${GY - 6}" width="${W - 120}" height="22" rx="6" fill="#cfcabb"/>`;
      const mv = eio(prog(t, c1 - 0.7, 0.7)), on1 = prog(t, cueF(0, 0.3), 0.25);
      const b1 = torchBeam(lerp(540, 260, mv), GY, 0, D, { on: on1 });
      out += g(b1.svg, { o: prog(t, 0.2, 0.4) });
      out += lab(800, 720, 'かいちゅうでんとう', win(t, 0.5, c1 - 0.8, 0.3), { col: C.ink, size: 44 });
      const bar = (x1, x2, o) => g(`<rect x="${f1(x1)}" y="${GY + 34}" width="${f1(x2 - x1)}" height="14" rx="7" fill="${SW.ly}"/><path d="M ${f1(x1)} ${GY + 26} v 30 M ${f1(x2)} ${GY + 26} v 30" stroke="${SW.ly}" stroke-width="5" stroke-linecap="round"/>`, { o });
      out += bar(b1.x1, b1.x2, prog(t, cueF(0, 0.55), 0.3));
      out += lab(260, 1110, 'まっすぐ', prog(t, c1 - 0.2, 0.3), { col: C.ink, size: 40 });
      out += lab(260, 1195, 'せまくて つよい', prog(t, cueF(0, 0.6), 0.3) * prog(t, c1 - 0.2, 0.3), { col: SW.sum, size: 38 });
      const p2 = prog(t, c1 - 0.4, 0.4);
      if (p2 > 0) {
        const th = lerp(0, 50, eio(prog(t, c1 + 0.4, 2.0)));
        const b2 = torchBeam(800, GY, th, D, { on: p2 });
        out += g(b2.svg, { o: p2 });
        out += bar(b2.x1, b2.x2, prog(t, c1 + 0.6, 0.3));
        out += lab(800, 1110, 'ななめ', prog(t, c1 + 2.2, 0.3), { col: C.ink, size: 40 });
        out += lab(790, 1195, 'ひろがって よわい', prog(t, cueF(1, 0.6), 0.3), { col: SW.win, size: 38 });
        out += lab(540, 450, 'おなじ ひかり', win(t, cueF(1, 0.3), cue(2) + 1.4, 0.3), { col: '#b98a00', size: 44 });
      }
      out += kidShow('K', t, 560, GY - 2, { s: 0.45, start: cue(2) - 0.8, n: 0, bubble: false });
      out += talkBubble('K', 560, 720, 560, 860, 42);
      return out;
    },
    // 4. おひさまの ひかりも おなじ。なつは せまい ところに あつまる、ふゆは ななめで ひろがる
    spread(t) {
      const c0 = cue(0), c1 = cue(1), { gy } = SP;
      let out = bg();
      const panel = (x, col, soft) => `<rect x="${x}" y="110" width="860" height="540" rx="30" fill="${soft}"/><rect x="${x}" y="${gy}" width="860" height="50" fill="#8fca86"/><rect x="${x}" y="110" width="860" height="540" rx="30" fill="none" stroke="${col}" stroke-width="6"/>`;
      // なつ（うえ）
      const sS = cueF(0, 0.38), ks = eo(prog(t, sS, 1.5));
      const S = sunBand(420, SUN_ALT, 360, ks, SW.sum, t);
      let a = panel(70, SW.sum, SW.sumSoft) + pop(sunR(0, 0, 44, t), t, 0.5, S.sun[0], S.sun[1]);
      if (t > sS) a += S.svg;
      a += g(S.foot, { o: prog(t, sS + 1.5, 0.2) });
      a += g(badge('なつ', { fill: SW.sum, size: 46, pad: 36 }) + text(0, 74, '77.8ど', { size: 40, w: 900, fill: SW.sum }), { x: 180, y: 180 });
      a += lab(735, 530, 'せまく あつまる', prog(t, sS + 1.8, 0.3), { col: SW.sum, size: 38 });
      out += g(a, { x: 140, y: 322, s: 0.8, o: prog(t, 0.1, 0.4) });
      // ふゆ（した）
      const sW = c1 + 0.5, kw = eo(prog(t, sW, 1.7));
      const Wn = sunBand(1430, WIN_ALT, 520, kw, SW.win, t);
      let b = panel(990, SW.win, SW.winSoft) + pop(sunR(0, 0, 44, t), t, c1 - 0.2, Wn.sun[0], Wn.sun[1]);
      if (t > sW) b += Wn.svg;
      b += g(Wn.foot, { o: prog(t, sW + 1.7, 0.2) });
      b += g(badge('ふゆ', { fill: SW.win, size: 46, pad: 36 }) + text(0, 74, '30.9ど', { size: 40, w: 900, fill: SW.win }), { x: 1740, y: 180 });
      b += lab(1210, 540, 'ななめで ひろがる', prog(t, sW + 2.0, 0.3), { col: SW.win, size: 38 });
      out += g(b, { x: -596, y: 762, s: 0.8, o: prog(t, c1 - 0.4, 0.4) });
      return out;
    },
  },
  outro(t) {
    let out = skyRect('skOv', 0, { w: W, h: 1920 }) + sunR(540, 960, 80, t) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'なつは おひさまが', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'たかく のぼる！', { size: 96, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('たいようは じかに みないでね', { fill: C.red, size: 36 }), t, 1.0, 540, 1130);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
