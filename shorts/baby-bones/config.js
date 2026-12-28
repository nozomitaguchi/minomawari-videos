// あかちゃんの ほね ショート：縦の画面（1080×1920）用に描いた場面。道具（あかちゃん・おとな・ほね・くっつく ほね）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, PINK = '#c9634e';
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = () => `<rect width="${W}" height="1920" fill="#eef3ea"/><rect y="1090" width="${W}" height="830" fill="#e3d3b4"/><rect y="1090" width="${W}" height="10" fill="#d1bf98"/>`;
const softV = () => `<rect width="${W}" height="1920" fill="#f3efe6"/>`;

window.SHORT = {
  words: ['ふにゃふにゃ', 'がっしり', '骨の数', '206個', '275個から300個', '赤ちゃんのほうが多い', '軟骨', 'くっついて', '1つの骨', 'へっていきます'],
  capMax: 11,
  override: {
    // 1. 赤ちゃんは小さくてふにゃふにゃ、大人は大きくてがっしり → 骨の数はどちらが多い？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 300, BY = 1140, AX = 790, AY = 1170;
      let out = roomV();
      const wob = win(t, c0 + 0.3, c1, 0.4);
      out += g(`<g transform="rotate(${f1(Math.sin(t * 3.4) * 5 * wob)}) scale(${f2(1 + Math.sin(t * 6.8) * 0.03 * wob)} ${f2(1 - Math.sin(t * 6.8) * 0.03 * wob)})">${baby(t, { eyes: 'smile' })}</g>`, { x: BX, y: BY, s: 1.6, o: prog(t, 0.2, 0.3) });
      out += g(adult(t), { x: AX, y: AY, s: 1.0, o: prog(t, c1 - 0.2, 0.35) });
      out += burst(BX, 600, 'ふにゃふにゃ', t, cueF(0, 0.5), { col: PINK, size: 50, end: c2 + 0.1 });
      out += burst(AX + 30, 520, 'がっしり', t, cueF(1, 0.5), { col: C.blueUi, size: 50, end: c2 + 0.1 });
      out += head('ほねの かずは どっちが おおい？', t, c2 + 0.3, 1e9, C.redUi, 44);
      out += pop(bigQ(120), t, cueF(2, 0.4), BX, 590) + pop(bigQ(120), t, cueF(2, 0.4) + 0.3, AX + 190, 660);
      return out;
    },
    // 2. 大人の骨はふつう206個 → 赤ちゃんはおよそ275〜300個 → 赤ちゃんのほうが多い
    count(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), BX = 290, AX = 820, GY = 1140;
      let out = softV();
      out += g(adult(t, { sk: prog(t, c0 + 0.3, 0.8) }), { x: AX, y: GY, s: 0.84, o: prog(t, 0.2, 0.3) });
      out += g(baby(t, { sk: prog(t, c1 + 0.3, 0.8) }), { x: BX, y: GY - 10, s: 1.45, o: prog(t, 0.2, 0.3) });
      out += lab(BX, 1195, 'あかちゃん', prog(t, 0.4, 0.3), { size: 40, col: PINK });
      out += lab(AX, 1195, 'おとな', prog(t, 0.4, 0.3), { size: 40, col: C.blueUi });
      const num = (s, unit, col, pre, sz) => (pre ? text(-tw(s, sz, 900) / 2 - 8, 8, pre, { size: sz * 0.62, w: 900, fill: col, anchor: 'end' }) : '') + ctext(0, 0, s, { size: sz, w: 900, fill: col }) + text(tw(s, sz, 900) / 2 + 8, 10, unit, { size: sz * 0.64, w: 900, fill: col, anchor: 'start' });
      out += pop(num('206', 'こ', C.blueUi, '', 100), t, cueF(0, 0.45), AX - 10, 570);
      out += pop(num('275〜300', 'こ', PINK, 'やく', 70), t, cueF(1, 0.5), BX + 30, 574);
      out += pop(text(0, 0, '＞', { size: 80, w: 900, fill: C.ochre }), t, c2 + 0.3, 618, 572);
      out += head('おとなの ほねは 206こ', t, c0 + 0.3, c1 - 0.1, C.blueUi);
      out += head('あかちゃんは やく275〜300こ', t, c1 + 0.4, c2 - 0.1, PINK, 44);
      out += head('あかちゃんの ほうが おおい！', t, c2 + 0.3, 1e9, C.accent, 46);
      out += g(ctext(540, 1252, '※ えは イメージです', { size: 28, w: 700, fill: C.muted }), { o: prog(t, c0 + 0.8, 0.3) });
      return out;
    },
    // 3. 赤ちゃんの骨の多くは、かたい骨になる前の「軟骨」から始まる
    cartilage(t) {
      const c0 = cue(0), X = 540, Y = 860, S = 0.95;
      let out = softV();
      out += pop(`<circle r="130" fill="#fbeee6" stroke="#d9d2c0" stroke-width="5"/>` + g(baby(t, { sk: 1 }), { y: 106, s: 0.68 }), t, 0.2, 830, 620);
      out += g(`<path d="M 740 716 L 640 800" stroke="${C.red}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>`, { o: prog(t, 0.6, 0.3) });
      const os = lerp(0.1, 0.32, eio(prog(t, c0 + 0.5, cueE(0) - c0))), d = `M -330 0 L 330 0`;
      let b = '';
      [-1, 1].forEach(a => [-1, 1].forEach(s => { b += `<circle cx="${a * 340}" cy="${s * 44}" r="60" fill="${BB.cart}" stroke="${BB.cartD}" stroke-width="7"/>`; }));
      b += `<path d="${d}" fill="none" stroke="${BB.cartD}" stroke-width="124" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BB.cart}" stroke-width="110" stroke-linecap="round"/>`;
      [-1, 1].forEach(a => [-1, 1].forEach(s => { b += `<circle cx="${a * 340}" cy="${s * 44}" r="53" fill="${BB.cart}"/>`; }));
      b += `<rect x="${f1(-330 * os)}" y="-55" width="${f1(660 * os)}" height="110" fill="${BB.boneD}"/><rect x="${f1(-330 * os + 6)}" y="-48" width="${f1(Math.max(0, 660 * os - 12))}" height="96" fill="${BB.bone}"/>`;
      out += pop(b, t, 0.3, X, Y, { d: 0.5, s: S });
      out += tag(X - 230, Y - 30, 270, 640, 'なんこつ', prog(t, cueF(0, 0.5), 0.3), { size: 52, col: BB.cartD });
      out += tag(X + 10, Y + 30, 700, 1070, 'かたい ほね', prog(t, cueF(0, 0.25), 0.3), { size: 46, col: '#8a7440' });
      out += head('かたい ほねに なる まえは…', t, c0 + 0.3, cueF(0, 0.5), '#8a7440', 46);
      out += head('ほねの おおくは「なんこつ」から', t, cueF(0, 0.5) + 0.1, 1e9, BB.cartD, 44);
      return out;
    },
    // 4. 小さな骨どうしがくっついて1つに → くっつくたびに数がへる → 大人になると206個
    fuse(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const k1 = prog(t, c0 + 0.8, cueE(0) - c0 - 1.2), k2 = prog(t, c1 + 0.4, cueE(1) - c1 - 0.6);
      const cnt = (x, y, a, b, k, st) => pop(card(280, 110) + ctext(0, 2, k < 0.86 ? a : b, { size: 60, w: 900, fill: k < 0.86 ? BB.cartD : C.red }), t, st, x, y);
      const aO = 1 - prog(t, c2 - 0.2, 0.3);
      if (aO > 0) {
        let a = pop(fuseDemo(t, 3, k1, { total: 600 }), t, c0 + 0.2, 540, 730);
        a += cnt(540, 590, '3こ', '1こ', k1, c0 + 0.4);
        a += spark(540, 730, 240 * eo(prog(k1, 0.82, 0.15)), win(k1, 0.82, 1.0, 0.06) * (t < c1 ? 1 : 0), C.yellow);
        a += pop(fuseDemo(t, 2, k2, { total: 520 }), t, c1 + 0.1, 540, 1100);
        a += cnt(540, 960, '2こ', '1こ', k2, c1 + 0.2);
        out += g(a, { o: aO });
      }
      out += head('ちいさな ほねが くっついて 1つに', t, c0 + 0.4, c1 - 0.1, C.accent, 42);
      out += head('くっつく たびに かずが へる', t, c1 + 0.2, c2 - 0.1, C.ochre, 46);
      // かずが へる
      if (t > c2 - 0.1) {
        out += pop(card(700, 200) + g(baby(t), { x: -240, y: 82, s: 0.52 }) + ctext(90, -48, 'あかちゃん', { size: 36, w: 700, fill: C.muted }) + ctext(90, 26, 'やく275〜300こ', { size: 50, w: 900, fill: PINK }), t, c2 + 0.1, 540, 660);
        out += pop(arrow2(0, -60, 0, 60, C.ochre, 16) + text(40, 0, 'へる', { size: 44, w: 900, fill: C.ochre, anchor: 'start' }), t, c2 + 0.5, 540, 850);
        out += pop(card(700, 200) + g(adult(t), { x: -240, y: 90, s: 0.31 }) + ctext(90, -48, 'おとな', { size: 36, w: 700, fill: C.muted }) + ctext(90, 26, '206こ', { size: 72, w: 900, fill: C.blueUi }), t, cueF(2, 0.4), 540, 1040);
        out += head('おとなに なると 206こ', t, c2 + 0.3, 1e9, C.blueUi, 48);
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#fbeee6"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('あかちゃんの ほねは', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('おとなより おおい！', 90, PINK), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(baby(t, { eyes: 'smile' }), { x: -130, y: 110, s: 0.8 }) + g(boneP(170, 44), { x: 160, y: 20, r: -14 }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
