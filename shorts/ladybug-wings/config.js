// テントウムシのはね ショート：縦の画面（1080×1920）用に描いた場面。道具（bug・hindWingL・elytronL・sideBug・tag）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const bgV = (col = LB.bg) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const dots = () => [[120, 620, 130], [960, 560, 150], [900, 1120, 140], [150, 1150, 110]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dcefc9" opacity="0.8"/>`).join('');
const qmark = (t, x, y, sz, r, o, i = 0) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${LB.bg}" stroke-width="14" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o });

window.SHORT = {
  words: ['テントウムシ', '赤いはね', 'うすくて大きなはね', 'どこにしまう', 'さやばね', 'かたいおおい', 'うすい後ろばね', 'はみ出して', '先に赤いふたを閉じて', '折り目', 'おなかを持ち上げて', '引きこまれて'],
  capMax: 11,
  override: {
    // 1. 葉っぱの先にのぼってきた → 赤いはねが開いて、うすくて大きなはね → とまったあとは、どこにしまう？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3), BX = 540;
      let out = bgV() + dots();
      out += `<path d="M ${BX - 130} 1400 Q ${BX - 70} 960 ${BX} 600 Q ${BX + 70} 960 ${BX + 130} 1400 Z" fill="${LB.leaf}"/><path d="M ${BX} 620 L ${BX} 1400" stroke="${LB.leafDk}" stroke-width="8"/>`;
      const cl = eio(prog(t, c0 - 0.3, cueE(0) - c0 + 0.3));
      const op = eo(prog(t, c1 + 0.4, 0.5)), un = eio(prog(t, c1 + 1.1, 1.0));
      const flapping = t > c1 + 2.3 && t < c3 - 0.2;
      const y = lerp(1180, 790, cl);
      out += g(bug({ open: op, wa: op > 0.9 ? (flapping ? flapA(t) : lerp(0, 92, un)) : null, fold: 1 - un, walk: cl > 0 && cl < 1 ? t : null }), { x: BX, y, s: 0.85 });
      out += kidShow('B', t, 900, 1250, { s: 0.4, start: c1 + 0.8, n: 0, side: 'left', size: 40 });
      [[200, 640, 120, -12], [880, 600, 100, 10]].forEach(([x, yy, sz, r], i) => { out += qmark(t, x, yy, sz, r, prog(t, c3 + 0.6 + i * 0.5, 0.3), i); });
      out += head('はっぱの さきに テントウムシ', t, c0 + 0.3, c1 - 0.1, LB.leafDk, 46);
      out += head('あかい はねが ぱかっ！', t, c1 + 0.2, mid(1, 0.5) - 0.1, LB.redDk, 48);
      out += head('なかから おおきな はね', t, mid(1, 0.5), c3 - 0.1, C.blueUi, 48);
      out += head('とまったら どこに しまう？', t, c3 + 0.2, 1e9, C.accent, 46);
      return out;
    },
    // 2. 赤い背中は「さやばね」（かたいおおい）→ はばたくのは、その下のうすい後ろばね
    two(t) {
      const c0 = cue(0), c1 = cue(1), X = 540, Y = 790, S = 1.3;
      let out = bgV() + dots();
      const op = eo(prog(t, c1 - 0.2, 0.6)), un = eio(prog(t, c1 + 0.5, 1.0));
      const flapping = t > c1 + 1.8 && t < cueE(1) + 0.2;
      out += g(bug({ open: op, wa: op > 0.9 ? (flapping ? 92 + Math.sin(t * 26) * 10 : lerp(0, 92, un)) : null, fold: 1 - un }), { x: X, y: Y, s: S });
      const etx = lerp(X + 80 * S, X + 150 * S, op), ety = lerp(Y + 30 * S, Y + 10 * S, op);
      out += tag(260, 1140, 'さやばね', etx, ety, prog(t, c0 + 1.6, 0.4), { col: LB.redDk, size: 52, sub: 'かたい おおい' });
      out += tag(810, 1140, 'うしろばね', X + 250 * S, Y - 70 * S, prog(t, c1 + 2.0, 0.4), { col: C.blueUi, size: 52, sub: 'うすい・はばたく' });
      out += head('あかい せなかは「さやばね」', t, c0 + 0.3, c1 - 0.1, LB.redDk, 46);
      out += head('はばたくのは うすい うしろばね', t, c1 + 0.2, 1e9, C.blueUi, 44);
      return out;
    },
    // 3. うすいはねがはみ出しているのに、先に赤いふたを閉じる → ふたのふちと内がわに当てて、決まった線で折り目
    close(t) {
      const c0 = cue(0), c1 = cue(1), X = 540, Y = 740, S = 1.3;
      let out = bgV() + dots();
      out += `<path d="M 90 1400 Q 40 900 540 520 Q 1040 900 990 1400 Z" fill="${LB.leaf}"/><path d="M 540 540 L 540 1400" stroke="${LB.leafDk}" stroke-width="10"/>` +
        [0, 1, 2, 3].map(i => `<path d="M 540 ${700 + i * 170} L ${290 - i * 30} ${620 + i * 170} M 540 ${700 + i * 170} L ${790 + i * 30} ${620 + i * 170}" stroke="${LB.leafDk}" stroke-width="6" opacity="0.7"/>`).join('');
      const land = eo(prog(t, 0, c0 + 0.9)), y = lerp(1750, Y, land);
      const back2 = eio(prog(t, c0 + 0.9, 0.7));
      const cls = eio(prog(t, c0 + 3.0, 0.6));
      const cr = prog(t, c1 + 4.0, 0.6), fd = eio(prog(t, c1 + 5.0, 2.0)) * 0.3;
      const edge = win(t, c1 + 0.6, c1 + 4.2, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
      const wa = land < 1 ? flapA(t) : lerp(92, 0, back2);
      out += g(bug({ open: 1 - cls, wa, fold: fd, crease: cr, edge: Math.max(0, edge) }), { x: X, y, s: S });
      out += tag(840, 1180, 'まだ はみだして いる', X + 40, Y + 190 * S, win(t, c0 + 1.6, c1 + 0.2, 0.3), { col: C.blueUi, size: 42 });
      out += tag(830, 1180, 'ふたの ふちに あてる', X + 104 * S, Y + 70 * S, win(t, c1 + 0.8, c1 + 3.9, 0.3), { col: C.ochre, size: 42 });
      out += tag(800, 1180, 'きまった せんで おりめ', X + 30, Y + 174 * S, win(t, c1 + 4.2, 1e9, 0.3), { col: C.red, size: 42 });
      out += head('うすい はねが はみだしたまま', t, c0 + 0.3, mid(0, 0.5), C.blueUi, 44);
      out += head('さきに あかい ふたを とじる！', t, mid(0, 0.5) + 0.1, c1 - 0.1, LB.redDk, 44);
      out += head('ふたの ふちに はねを あてて', t, c1 + 0.2, c1 + 3.9, C.ochre, 44);
      out += head('きまった せんで おりめを つける', t, c1 + 4.0, 1e9, C.red, 42);
      return out;
    },
    // 4. おなかを持ち上げて、背中をはねにこすりつける → はねは少しずつ、ふたの下へ引きこまれる（横から見た図）
    pull(t) {
      const c0 = cue(0), c1 = cue(1), X = 520, Y = 980, S = 1.1;
      let out = bgV(C.paper);
      const b0 = c0 + 1.2, per = 1.15;
      const ph = t > b0 ? ((t - b0) % per) / per : 0, bob = t > b0 ? Math.pow(Math.sin(ph * Math.PI), 2) : 0;
      const p0 = c1 + 0.2, p1 = cueE(1) + 0.6, n = 5;
      const u = clamp((t - p0) / (p1 - p0)) * n, pull = t < p0 ? 0 : Math.min(1, (Math.floor(u) + eio(clamp((u % 1) * 2))) / n);
      const still = t > p1 + 0.3;
      out += g(sideBug(still ? 0 : bob * 9, pull), { x: X, y: Y, s: S });
      out += pop(badge('よこから みた ず', { fill: C.muted, size: 32 }), t, 0.3, 860, 1190);
      if (!still && t > b0) out += g(`<path d="M 0 30 L 0 -30 M -22 -6 L 0 -32 L 22 -6" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: X + 150 * S, y: Y - 62 * S - bob * 30, o: 0.4 + 0.6 * bob });
      out += tag(290, 1150, 'うすい はね', X + (262 + 135 * (1 - pull) * 0.6) * S, Y - 40 * S, win(t, c0 + 2.6, 1e9, 0.3), { col: C.blueUi, size: 44 });
      out += tag(330, 590, 'あかい ふた（さやばね）', X - 40 * S, Y - 262 * S, prog(t, c0 + 1.0, 0.4), { col: LB.redDk, size: 40 });
      out += head('おなかを もちあげて こする', t, c0 + 0.3, c1 - 0.1, C.ink, 46);
      out += head('すこしずつ ふたの したへ', t, c1 + 0.2, 1e9, C.blueUi, 48);
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('さきに ふたを とじて', 76, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('あとから ひきこむ！', 88, LB.redDk), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(bug({}), { s: 0.7 }), t, 0.9, 540, 1110);
    return out;
  },
};
})();
