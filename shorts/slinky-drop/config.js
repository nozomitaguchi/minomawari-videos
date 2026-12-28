// ばね ショート：縦の画面（1080×1920）用に描いた場面。道具（スリンキー・手・拡大のまど・点線）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f), FLOOR = 1180;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
const roomV = () => `<rect width="${W}" height="1920" fill="${SK.bg}"/><rect y="${FLOOR}" width="${W}" height="${1920 - FLOOR}" fill="${SK.floor}"/>`;
// うで（y 400 から 手まで）＋手。gy：つまんでいる所
const armHand = (x, gy, open = 0) => `<rect x="${x - 40}" y="400" width="80" height="${Math.max(0, gy - 330 - 400 + 2)}" fill="${SK.sleeve}"/>` + g(hand(open), { x, y: gy });
const HS = 0.75, handV = (x, gy, open = 0, o = 1) => g(hand(open), { x, y: gy, s: HS, o }) + g(`<rect x="${x - 30}" y="400" width="60" height="${Math.max(0, gy - 400 - 245 - open * 34)}" fill="${SK.sleeve}"/>`, { o });
const slowPill = (t, st) => pop(`<rect x="-230" y="-40" width="460" height="80" rx="40" fill="${C.ink}"/><path d="M -190 -18 L -162 0 L -190 18 Z M -158 -18 L -130 0 L -158 18 Z" fill="${C.yellow}"/>` + ctext(30, 2, 'ゆっくり さいせい', { size: 40, w: 900, fill: '#fff' }), t, st, 540, 1235);

window.SHORT = {
  words: ['スリンキー', 'ばねのおもちゃ', 'たてにつるす', '長くのびます', 'いちばん下のはし', '上の巻き', 'いちばん下の巻き', '同じ高さ', '地球', '下へ', '上へ', 'つり合って', '知らせ', '動きません'],
  capMax: 11,
  override: {
    // 1. のびるばねのおもちゃ、スリンキー → たてにつるすと長くのびる → 手をはなすと、いちばん下のはしは？
    hook(t) {
      const c1 = cue(1), c2 = cue(2), X = 540;
      let out = roomV();
      const lift = eo(prog(t, c1 + 0.2, 1.6));
      const bounce = 189 + 210 * (0.5 - 0.5 * Math.cos(Math.max(0, t - 0.6) * 3.4)) * prog(t, 0.6, 0.8);
      const L = lerp(bounce, 400, lift), yBot = lerp(FLOOR - 12, 1060, lift), gy = yBot - L - 4;
      out += g(slinky(L, { R: 110 }), { x: X, y: yBot });
      out += handV(X, gy, 0, prog(t, c1, 0.3));
      // たてに のびる
      const a1 = win(t, c1 + 1.8, c2 - 0.1, 0.3);
      if (a1 > 0) out += g(arrow2(800, 680, 800, 1040, C.ochre, 9) + arrow2(800, 1040, 800, 680, C.ochre, 9) + ctext(930, 840, 'ながーく', { size: 42, w: 900, fill: C.ochre }) + ctext(930, 895, 'のびる', { size: 42, w: 900, fill: C.ochre }), { o: a1 });
      // いちばん したの はし
      const rk = prog(t, cueF(2, 0.5), 0.4);
      out += g(`<ellipse rx="150" ry="56" fill="none" stroke="#fff" stroke-width="16"/><ellipse rx="150" ry="56" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: X, y: 1060, o: rk, s: Math.max(back(rk), 0.001) });
      out += tag(X + 150, 1060, 830, 1140, 'いちばん したの はし', prog(t, cueF(2, 0.55), 0.3), { col: C.red, size: 38 });
      out += qmark(840, 760 + Math.sin(t * 3) * 6, 150, -8, prog(t, cueF(2, 0.75), 0.3));
      out += kidShow('B', t, 150, 1210, { s: 0.42, start: 0.6, n: 0, bubble: false, look: [6, -6], enter: 'pop' });
      out += head('のびる ばねの おもちゃ「スリンキー」', t, cue(0) + 0.3, c1 - 0.1, C.accent, 40);
      out += head('うえを もって たてに つるす', t, c1 + 0.2, c2 - 0.1, SK.back, 44);
      out += head('てを はなすと、したの はしは？', t, c2 + 0.2, 1e9, C.redUi, 42);
      return out;
    },
    // 2. 手をはなす → 上の巻きはどんどん落ちる → いちばん下の巻きは同じ高さのまま
    slow(t) {
      const X = 540, YB = 1060, L = 400, gy = YB - L - 4;
      const r0 = cue(0) + 1.3, hT = cueE(1) + 0.9, tau = clamp((t - r0) / (hT - r0)), u = uOf(tau);
      let out = roomV();
      out += dashLine(330, 750, YB, C.red, prog(t, 0.4, 0.4));
      out += g(ctext(180, YB, 'はじめの', { size: 34, w: 900, fill: C.red }) + ctext(180, YB + 44, 'たかさ', { size: 34, w: 900, fill: C.red }), { o: prog(t, 0.6, 0.4) });
      const op = eo(prog(t, r0, 0.4));
      out += handV(X, gy, op);
      out += g(slinky(L, { u, R: 110 }), { x: X, y: YB });
      const fy = YB + frontY(L, u);
      if (t > r0 && t < cue(1)) out += g(arrow2(X - 180, fy - 90, X - 180, fy - 10, C.blueUi, 12), { o: win(t, r0 + 0.3, cue(1) - 0.1, 0.3) });
      out += tag(X + 116, Math.min(fy - 20, YB - 60), 880, 600, 'うえの まき', win(t, r0 + 0.6, cue(1) - 0.2, 0.3), { col: C.blueUi, size: 38 });
      out += tag(X + 116, YB, 880, 1140, 'したの まき', prog(t, cue(1) + 0.4, 0.3), { col: C.red, size: 38 });
      out += slowPill(t, 0.2);
      out += head('てを はなすと、うえの まきが おちる', t, cue(0) + 0.3, cue(1) - 0.1, C.blueUi, 40);
      out += head('したの まきは おなじ たかさの まま！', t, cue(1) + 0.2, 1e9, C.redUi, 40);
      return out;
    },
    // 3. 下の巻きは地球に下へ引っぱられ、上の巻きに上へ引き上げられる → つり合って止まっている
    balance(t) {
      const X = 230, YB = 1060, L = 400, gy = YB - L - 4, PX = 740, PY = 870, S = 0.8;
      let out = roomV();
      out += handV(X, gy, 0);
      out += g(slinky(L, { R: 100 }), { x: X, y: YB });
      const z = eo(prog(t, 0.2, 0.6));
      if (z > 0) {
        out += g(`<path d="M ${X + 105} ${YB - 30} L ${PX - 240} ${PY - 240} L ${PX - 240} ${PY + 240} L ${X + 105} ${YB + 34} Z" fill="${C.ochre}" opacity="0.2"/><rect x="${X - 120}" y="${YB - 36}" width="240" height="76" rx="12" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { o: z });
        out += g(zoomPanel(t, { down: prog(t, cue(0) + 0.5, 0.4), up: prog(t, cue(1) + 0.5, 0.4), eq: prog(t, cueF(2, 0.3), 0.4), downLab: 'ちきゅうが したへ ひっぱる', upLab: 'うえの まきが ひきあげる', eqLab: 'つりあう', sub: 'だから とまる' }), { x: PX, y: PY, o: z, s: lerp(0.5, S, z) });
      }
      out += pop(badge('てを はなす まえ', { fill: C.accent, size: 40, pad: 34 }), t, 0.3, 740, 575);
      out += head('ちきゅうに したへ ひっぱられる', t, cue(0) + 0.3, cue(1) - 0.1, C.blue, 42);
      out += head('うえの まきに ひきあげられる', t, cue(1) + 0.2, cue(2) - 0.1, SK.org, 42);
      out += head('2つの ちからが つりあって とまる', t, cue(2) + 0.2, 1e9, C.accent, 40);
      return out;
    },
    // 4. 下の巻きには「手がはなれたよ」の知らせがまだとどかない → 引き上げる力はもとのまま → 下のはしは動かない
    front(t) {
      const X = 230, YB = 1060, L = 400, gy = YB - L - 4, PX = 740, PY = 900, S = 0.75, D = sceneDur(NOW.i);
      const r0 = 0.3, tau = 0.6 * prog(t, r0, D - r0 - 0.4), u = uOf(tau), fy = YB + frontY(L, u);
      let out = roomV();
      out += dashLine(90, 370, YB, C.red, 0.9);
      const op = eo(prog(t, r0, 0.4));
      out += handV(X, gy, op);
      out += g(slinky(L, { u, R: 100 }), { x: X, y: YB });
      // しらせ（ちぢんだ さかいめに いる）
      const no = win(t, cue(0) + 0.3, cueF(0, 0.55), 0.25);
      if (no > 0) {
        const lab = 'てが はなれたよ！', w = tw(lab, 36, 900) + 56, bx = X + 120 + w / 2;
        out += g(`<path d="M ${bx - w / 2 + 10} ${fy - 16} L ${X + 104} ${fy} L ${bx - w / 2 + 10} ${fy + 16} Z" fill="${C.yellow}"/><rect x="${bx - w / 2}" y="${fy - 36}" width="${w}" height="72" rx="36" fill="${C.yellow}"/>` + ctext(bx, fy + 2, lab, { size: 36, w: 900, fill: C.ink }), { o: no });
        out += g(ctext(bx, fy - 62, 'しらせ', { size: 34, w: 900, fill: C.ochre }), { o: no });
      }
      const z = eo(prog(t, cueF(0, 0.55), 0.6));
      if (z > 0) {
        const k3 = prog(t, cue(1) + 0.3, 0.4);
        out += g(zoomPanel(t, { think: (1 - k3) * prog(t, cueF(0, 0.6), 0.3), up: k3, down: k3, eq: prog(t, cueF(1, 0.55), 0.4), upLab: 'ひきあげる ちからは もとのまま', downLab: 'ちきゅうが したへ ひっぱる', eqLab: 'つりあう', sub: 'だから うごかない' }), { x: PX, y: PY, o: z, s: lerp(0.5, S, z) });
        out += g(ctext(PX, PY - 255, 'したの まき', { size: 36, w: 900, fill: C.red }), { o: z });
      }
      out += head('したの まきには しらせが まだ とどかない', t, cue(0) + 0.3, cue(1) - 0.1, C.ochre, 38);
      out += head('ひきあげる ちからは もとのまま', t, cue(1) + 0.2, cueF(1, 0.55), SK.org, 42);
      out += head('だから したの はしは うごかない', t, cueF(1, 0.55) + 0.05, 1e9, C.redUi, 42);
      return out;
    },
  },
  outro(t) {
    let out = roomV();
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big('したの はしは', 76, C.ink), { x: 540, y: 620, o: prog(t, 0.3, 0.3) });
    out += g(big('すこしの あいだ とまる！', 68, C.redUi), { x: 540, y: 745, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 880);
    out += pop(slinky(200, { R: 70, N: 16, sw: 6 }), t, 1.0, 540, 1160);
    return out;
  },
};
})();
