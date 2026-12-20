// いとでんわ ショート：縦の画面（1080×1920）用。道具（かみコップ cupH・いと strLine・こえの なみ arcs・コップを もった こども kidCup・みみ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const park = () => `<rect width="${W}" height="1920" fill="${P.sky}"/>` + cloud(220, 480, 0.8) + cloud(860, 440, 0.7) + tree(760, 920, 1.3, '#7cc082') + tree(330, 914, 1.0, '#8fcf8c') +
  `<path d="M 0 920 Q 540 890 1080 915 L 1080 1920 L 0 1920 Z" fill="${P.grass}"/><path d="M 0 920 Q 540 890 1080 915" fill="none" stroke="${P.grassD}" stroke-width="10"/>`;
const heardMarks = (B, t) => { let o = ''; for (let i = 0; i < 3; i++) { const a = (-150 + i * 30) * Math.PI / 180, r0 = 70 + 6 * Math.sin(t * 8), r1 = r0 + 30; o += `<line x1="${f1(B.bx + 60 + Math.cos(a) * r0)}" y1="${f1(B.by + Math.sin(a) * r0)}" x2="${f1(B.bx + 60 + Math.cos(a) * r1)}" y2="${f1(B.by + Math.sin(a) * r1)}" stroke="${P.voice}" stroke-width="8" stroke-linecap="round"/>`; } return o; };

window.SHORT = {
  words: ['声が聞こえます', 'ふるえ', 'ぶるぶる', '糸を伝わって', 'ピンと', '強く'],
  capMax: 11,
  override: {
    // 1. かたほうの コップに はなすと、あいての コップから こえが きこえる
    hook(t) {
      const c0 = cue(0), c2 = cue(2);
      let out = park();
      const go = prog(t, c0 + 0.4, 0.4), k1 = prog(t, c0 + 0.5, 1.6), got = prog(t, c0 + 2.0, 0.4);
      const A = kidCup('S', t, 140, 1230, 'say', { shake: 4 * go, n: 0 });
      const B = kidCup('B', t, 940, 1230, 'hear', { shake: 4 * got, band: P.bandB, n: 1, eyes: got > 0.5 ? 'wide' : null });
      out += strLine(A.bx, A.by, B.bx, B.by, t, { amp: 6 * go, k1, waves: 6 });
      out += A.svg + B.svg;
      out += arcs(A.bx - 150, A.by - 40, -1, t, { n: 3, r0: 10, span: 60, o: go * 0.0 });
      if (got > 0) out += heardMarks(B, t);
      out += talkBubble('B', 760, 830, 905, 935, 46);
      const lo = 1 - prog(t, c2 - 0.3, 0.3);
      out += tag(A.bx - 50, A.by - 40, 260, 760, 'かみコップ', prog(t, 0.4, 0.3) * lo, { size: 42 });
      out += tag(540, (A.by + B.by) / 2 - 4, 470, 680, 'いと', prog(t, 0.8, 0.3) * lo, { size: 42, col: P.str });
      out += lab(540, 470, 'いとでんわ', prog(t, 0.3, 0.3), { size: 54 });
      out += lab(540, 620, 'いとで つないだ だけ', prog(t, c2 + 0.2, 0.3), { size: 46, col: P.str });
      out += pop(bigQ(150), t, cueF(2, 0.5), 540, 790);
      return out;
    },
    // 2. ふるえの リレー：くうき → そこ → いと → あいての そこ → くうき → みみ
    relay(t) {
      const c = k => cue(k), Y = 800, LB = 250, RB = 830, L = 190, rb = 56, rm = 80;
      let out = BG('#fff8ec', '#fbecd0');
      const jigL = prog(t, c(0) + 0.6, 0.6), shL = prog(t, c(1) + 0.4, 0.6), k1 = prog(t, c(2) + 0.5, Math.max(2.0, cueE(2) - c(2) - 1.0));
      const shR = prog(t, c(3) + 0.3, 0.6), jigR = prog(t, cueF(4, 0.15), 0.6), hear = prog(t, cueF(4, 0.6), 0.5);
      // こえ（ひだりうえの かおから）
      out += g(faceOf('S', 0.55, { mouth: 'open' }), { x: 150, y: 520 });
      out += `<g transform="translate(200 600) rotate(55)">${arcs(0, 0, 1, t, { n: 3, r0: 20, span: 110, ang: 0.5, w: 8 })}</g>`;
      out += strLine(LB, Y, RB, Y, t, { amp: 8 * (k1 > 0 ? 1 : 0), k1, w: 8, waves: 6 });
      out += g(cupH(-1, { L, rb, rm, shake: 7 * shL, t, cut: true, jig: 6 * jigL }), { x: LB, y: Y });
      out += g(cupH(1, { L, rb, rm, shake: 7 * shR, t, cut: true, jig: 6 * jigR }), { x: RB, y: Y });
      // みみ（みぎうえ）
      out += g(earIcon(), { x: 960, y: 560, s: 1.0 });
      out += `<g transform="translate(990 700) rotate(-90)">${arcs(0, 0, 1, t, { n: 3, r0: 14, span: 70, ang: 0.6, w: 7, o: hear })}</g>`;
      // じゅんばんの ふだ（したに 1つずつ）
      const steps = [
        [LB - L * 0.5, Y, '① コップの くうきが ふるえる', C.blueUi, c(0) + 0.4, c(1) - 0.1],
        [LB, Y + rb, '② そこが ぶるぶる', P.bot, c(1) + 0.3, c(2) - 0.1],
        [540, Y, '③ いとを つたわる', P.str, c(2) + 0.4, c(3) - 0.1],
        [RB, Y + rb, '④ あいての そこ', P.bot, c(3) + 0.3, c(4) - 0.1],
        [RB + L * 0.5, Y, '⑤ くうき → みみ', C.blueUi, cueF(4, 0.15), c(5) - 0.1],
      ];
      steps.forEach(([px, py, s, col, a, b]) => { out += tag(px, py, 540, 1080, s, win(t, a, b, 0.25), { size: 44, col }); });
      out += burst(650, 560, 'きこえた！', t, cueF(4, 0.8), { col: C.accent, size: 50 });
      out += kidShow('K', t, 930, 1250, { s: 0.55, start: c(5) - 0.5, n: 0, side: 'left' });
      return out;
    },
    // 3. いとを ピンと はると、こえは つよく つたわる
    tight(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = park();
      const A = kidCup('B', t, 140, 1230, 'say', { shake: 4, n: 0 });
      const B = kidCup('S', t, 940, 1230, 'hear', { shake: 4, band: P.bandB, n: 1 });
      out += strLine(A.bx, A.by, B.bx, B.by, t, { amp: 6 + 2 * prog(t, c1, 0.4), waves: 6 });
      out += A.svg + B.svg + heardMarks(B, t);
      out += pop(card(520, 120) + ctext(0, 2, 'ピンと はる', { size: 54, w: 900, fill: P.str }), t, 0.3, 540, 470);
      out += tag(400, lerp(A.by, B.by, 0.3) - 6, 330, 760, 'ピン！', win(t, c0 + 0.5, 99, 0.3), { size: 50, col: P.str });
      out += tag(680, lerp(A.by, B.by, 0.7) - 6, 700, 780, 'つよく つたわる', prog(t, c1 + 0.3, 0.3), { size: 44, col: C.accent });
      out += pop(card(560, 120) + g(maru(40), { x: -200, y: 0 }) + text(-140, 2, 'よく きこえる', { size: 50, w: 900, fill: C.accent, anchor: 'start' }), t, c1 + 1.2, 540, 620);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 470);
    out += g(BIG('いと そのものが', 80), { x: 540, y: 610, o: prog(t, 0.3, 0.3) });
    out += g(BIG('ふるえて つたえる！', 88, P.str), { x: 540, y: 750, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(miniPhone(330, 750, 950, t, { s: 0.8, amp: 7, k1: prog(t, 0.8, 1.2), shakeL: 4, shakeR: 4 * prog(t, 2.0, 0.3), w: 6 }), { o: prog(t, 0.6, 0.4) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 1150);
    return out;
  },
};
})();
