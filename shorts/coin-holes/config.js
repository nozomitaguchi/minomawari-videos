// 5円玉と50円玉の穴 ショート：縦の画面（1080×1920）用。道具（こうか coin / yenCoin・色・大きさ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['2つだけ', '5円玉', '50円玉', '穴がありません', '見分けにくかった', '穴をあけた', '同じ金属', '色も同じ', '1.6ミリ', 'ひと目で見分けられます'],
  capMax: 11,
  override: {
    // 1. 6しゅるいの こうか。あなが あるのは 5えんと 50えんだけ
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3), ks = [1, 5, 10, 50, 100, 500], mm = 8;
      const X = i => [220, 540, 860][i % 3], Y = i => i < 3 ? 572 : 792;
      let out = BG('#fff6e3', '#ffecc4');
      out += `<rect x="50" y="470" width="980" height="470" rx="40" fill="${CN.mat}" stroke="${CN.matD}" stroke-width="6"/>`;
      const dim = eio(prog(t, c2 + 0.3, 0.6));
      ks.forEach((k, i) => {
        const st = c0 + 0.3 + i * 0.45, a = prog(t, st, 0.55); if (a <= 0) return;
        const holed = k === 5 || k === 50, drop = (1 - eo(a)) * -260, bounce = a >= 1 ? 0 : -Math.abs(Math.sin(a * Math.PI * 2)) * 18 * (1 - a);
        const o = holed ? 1 : lerp(1, 0.32, dim), pulse = holed && dim > 0 ? 1 + 0.04 * Math.sin(t * 6) * dim : 1;
        out += g(yenCoin(k, mm), { x: X(i), y: Y(i) + drop + bounce, s: pulse, o: Math.min(1, a * 3) * o, r: (1 - eo(a)) * -120 });
        out += cname(X(i), Y(i) + 118, YNAME[k], prog(t, st + 0.4, 0.3) * o, { size: 40 });
        if (holed) out += ring(X(i), Y(i), yenR(k, mm) + 18, dim * (0.7 + 0.3 * Math.sin(t * 6)), CN.hi, 10);
      });
      out += pop(badge('6しゅるい', { fill: C.accent, size: 50, pad: 40 }), t, cueF(0, 0.74), 540, 458, { end: c2 + 0.2 });
      out += tag(X(1) + 14, Y(1) + 8, X(1) + 165, Y(1) + 55, 'あな', prog(t, c2 + 0.9, 0.3), { col: C.redUi, size: 40 });
      out += tag(X(3) + 12, Y(3) + 8, X(3) + 165, Y(3) + 55, 'あな', prog(t, c2 + 1.4, 0.3), { col: C.redUi, size: 40 });
      out += lab(540, 458, "この 2つだけ！", prog(t, cueF(2, 0.72), 0.3), { col: C.redUi, size: 48 });
      out += kidShow('S', t, 140, 1260, { s: 0.42, start: 0.1, n: 0, bubble: false, look: [6, -8] });
      out += kidShow('B', t, 330, 1260, { s: 0.42, start: 0.3, n: 1, side: 'right', look: [4, -8] });
      out += pop(bigQ(150), t, c3 + 0.8, 900, 1110);
      return out;
    },
    // 2. はじめは あなが なかった。1えんだまと みわけにくいので、つぎの としから あなを あけた
    five(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), ax = 300, bx = 780, y = 720, mm = 13;
      let out = BG('#fff6e3', '#ffecc4');
      const tH = cueF(3, 0.56), hk = Math.max(0, back(prog(t, tH, 0.45)));
      out += pop(yearBadge('1948ねん', 56), t, c1 + 0.2, 540, 470, { end: cueF(3, 0.3) + 0.25 });
      out += pop(yearBadge('1949ねんから', 56), t, cueF(3, 0.3) + 0.15, 540, 470);
      const sw = eio(prog(t, cueF(2, 0.62), 0.9)) - eio(prog(t, cueF(2, 0.62) + 1.2, 0.9));
      const lift = Math.sin(sw * Math.PI) * 70, xa = lerp(ax, bx, sw), xb = lerp(bx, ax, sw);
      const bo = prog(t, c2 + 0.2, 0.5);
      if (bo > 0) {
        out += g(coin(20 * mm / 2, CN.BRASS), { x: xb, y: y + lift, s: Math.max(back(bo), 0.001), o: Math.min(1, bo * 3) });
        out += cname(bx, 900, 'むかしの 1えんだま', prog(t, c2 + 0.6, 0.3), { size: 40 }) + cname(bx, 956, '20ミリ', prog(t, c2 + 0.9, 0.3), { size: 34, fill: C.muted });
      }
      const ao = prog(t, c0 + 0.3, 0.5);
      out += g(coin(22 * mm / 2, CN.BRASS, { h: 5 * mm / 2 * hk }), { x: xa, y: y - lift, s: Math.max(back(ao), 0.001), o: Math.min(1, ao * 3) });
      out += cname(ax, 900, '5えんだま', prog(t, c0 + 0.7, 0.3), { size: 44 }) + cname(ax, 956, '22ミリ', prog(t, c0 + 1.0, 0.3), { size: 34, fill: C.muted });
      out += lab(ax, 560 - 30, 'あなが ない', win(t, cueF(0, 0.3), c2 + 0.3, 0.3), { col: C.redUi, size: 40 });
      out += lab(540, 1060, 'おなじ きいろい きんぞく', win(t, cueF(2, 0.25), c3 - 0.1, 0.3), { col: '#b98a12', size: 42 });
      out += pop(bigQ(130), t, cueF(2, 0.62), 540, y, { end: c3 + 0.2 });
      out += lab(540, 1140, 'みわけにくい…', win(t, cueF(2, 0.62) + 0.3, c3 + 0.2, 0.3), { col: C.redUi, size: 44 });
      if (t > tH) {
        const u = prog(t, tH, 0.9);
        out += g(`<circle r="${f1(5 * mm / 2 * 0.9)}" fill="${CN.BRASS}" stroke="${mix(CN.BRASS, '#3a2a10', 0.42)}" stroke-width="4"/>`, { x: ax + u * 90, y: y + u * u * 420, o: 1 - prog(u, 0.6, 0.4), r: u * 200 });
      }
      out += burst(ax, 560, 'ポコッ', t, tH, { col: C.redUi, size: 58, end: tH + 1.6 });
      out += ring(ax, y, 5 * mm / 2 + 22, prog(t, tH + 0.5, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 10);
      out += lab(540, 1060, 'あなで すぐ わかる！', prog(t, tH + 1.0, 0.3), { col: C.accent, size: 46 });
      out += kidShow('S', t, 120, 1265, { s: 0.4, start: tH + 0.6, n: 0, bubble: false });
      out += talkBubble('S', 470, 1170, 175, 1100, 44);
      return out;
    },
    // 3. いまの 50えんだまと 100えんだま：おなじ きんぞく・おなじ いろ・1.6ミリしか ちがわない → あなで ひとめで わかる
    now(t) {
      const c0 = cue(0), c1 = cue(1), lx = 300, rx = 780, y = 720, mm = 17;
      let out = BG('#eef3f7', '#e0e8ee');
      const tO = cueF(0, 0.5), ov = eio(prog(t, tO, 0.8)) - eio(prog(t, cueE(0) + 0.2, 0.7));
      const x50 = lerp(lx, rx, ov);
      out += pop(yenCoin(100, mm), t, 0.6, rx, y);
      out += g(pop(yenCoin(50, mm), t, 0.3, 0, 0), { x: x50, y });
      out += cname(lx, 950, '50えんだま', prog(t, 0.6, 0.3) * (1 - ov), { size: 46 }) + cname(lx, 1010, '21.0ミリ', prog(t, tO - 0.6, 0.3) * (1 - ov), { size: 38, fill: C.muted });
      out += cname(rx, 950, '100えんだま', prog(t, 0.9, 0.3), { size: 46 }) + cname(rx, 1010, '22.6ミリ', prog(t, tO - 0.4, 0.3), { size: 38, fill: C.muted });
      const chipO = win(t, c0 + 0.4, c1 - 0.1, 0.3);
      out += pop(lab(0, 0, 'おなじ きんぞく', 1, { col: C.blueUi, size: 42 }), t, c0 + 0.4, 280, 470, { end: c1 - 0.1 });
      out += pop(lab(0, 0, 'おなじ いろ', 1, { col: '#7d8a86', size: 42 }), t, c0 + 1.5, 790, 470, { end: c1 - 0.1 });
      out += burst(540, 1120, '1.6ミリの ちがい', t, tO + 0.8, { col: C.redUi, size: 52, end: cueE(0) + 0.4 });
      const hO = prog(t, cueF(1, 0.25), 0.3);
      out += ring(lx, y, 4 * mm / 2 + 30, hO * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 12);
      out += tag(lx + 18, y - 20, 300, 560, 'あな', hO, { col: C.redUi, size: 44 });
      out += burst(540, 1120, 'あなで ひとめで わかる！', t, cueF(1, 0.4), { col: C.accent, size: 52 });
      return out + (chipO < 0 ? '' : '');
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('ほかの おかねと', 80), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(BIG('まちがえない ため！', 88, C.red), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    [[5, 420, 0], [50, 660, 0.25]].forEach(([k, fx, dl]) => {
      const uu = eo(prog(t, 0.4 + dl, 1.4)), r = yenR(k, 8), xx = lerp(fx - 800, fx, uu);
      out += g(yenCoin(k, 8), { x: xx, y: 960, r: (xx - fx) / r * 180 / Math.PI });
    });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1150);
    return out;
  },
};
})();
