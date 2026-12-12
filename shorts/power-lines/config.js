// 電線の鳥 ショート：縦の画面（1080×1920）用。道具（電線・鳥・がいし・水そう・火花）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const SKYV = () => `<linearGradient id="skv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset="1" stop-color="#dff3ff"/></linearGradient><rect width="1080" height="1920" fill="url(#skv)"/>` +
  [[200, 520, 1], [820, 470, 0.8], [560, 980, 0.7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="0.85"><ellipse cx="0" cy="0" rx="110" ry="46"/><ellipse cx="-60" cy="12" rx="70" ry="36"/><ellipse cx="66" cy="10" rx="76" ry="38"/></g>`).join('');
const big = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const bolt = (s = 1, col = ELEC) => `<path transform="scale(${s})" d="M 14 -60 L -26 6 L 0 6 L -12 60 L 30 -10 L 4 -10 Z" fill="${col}" stroke="#22305c" stroke-width="6" stroke-linejoin="round"/>`;

window.SHORT = {
  words: ['電線', '電気', '6600ボルト', '強い電気', '高い', '低い', '1本', '電圧', '通らない', '2本', '感電'],
  capMax: 11,
  override: {
    // 1. 電柱から のびる電線に、鳥がならぶ
    hook(t) {
      let out = SKYV();
      out += pole(130, 420, 1400, { w: 46 });
      out += `<path d="M 30 520 L 240 520" stroke="#6b6e70" stroke-width="16" stroke-linecap="round"/>` + insul(60, 500, 0.7) + insul(200, 500, 0.7);
      const WR = [[60, 560, 26], [200, 560, 34]];
      WR.forEach(([x, y, s]) => { out += wirePath(x, y, 1180, y + 30, s, { w: 7 }); });
      out += wirePath(130, 760, 1180, 790, 40, { w: 12, col: '#1d1f21' });
      out += elecDots(200, 560, 1180, 590, 34, t, { n: 7, o: prog(t, cue(1), 0.4), r: 10, speed: 0.3 });
      [[440, 0, '#8a6a4f'], [600, 0.6, '#6f6a62'], [760, 1.2, '#8a6a4f'], [920, 1.8, '#7d5f48']].forEach(([x, bl, col], i) => {
        out += pop(bird(0, 0, 0.75, t, { dir: i % 2 ? -1 : 1, col, blink: bl }), t, 0.2 + i * 0.15, x, wireY(200, 560, 1180, 590, 34, x));
      });
      out += pop(badge('でんきが ながれている', { fill: '#ff9f1a', size: 46, pad: 36 }), t, cue(1) + 0.4, 640, 690, { end: cue(3) });
      out += g(`<path d="M 0 1180 L 1080 1180 L 1080 1920 L 0 1920 Z" fill="#bfe6a0"/>`, {});
      out += house(880, 1180, 0.9) + tree(1010, 1180, 0.7);
      out += kidShow('S', t, 420, 1240, { s: 0.48, start: 0.4, n: 0, look: [4, -10] });
      out += kidShow('B', t, 600, 1240, { s: 0.48, start: 0.6, n: 1, look: [2, -10], bubble: false });
      out += pop(big('？', 200, C.ochre), t, cue(3) + 0.2, 760, 900);
      return out;
    },
    // 2. 電線には 6600ボルト、おうちは 100ボルト
    volt(t) {
      let out = BG('#fff4d9', '#ffeabb');
      const gl = 0.6 + 0.4 * Math.sin(t * 8);
      out += g(wirePath(-20, 560, 1100, 560, 30, { w: 10 }) + g(wirePath(-20, 560, 1100, 560, 30, { col: ELEC, w: 30 }), { o: gl * 0.6 }), { o: prog(t, 0.1, 0.4) });
      out += pop(bolt(1.0), t, 0.4, 150, 470) + pop(bolt(1.0), t, 0.55, 930, 470);
      out += pop(big('6600 ボルト', 118, '#ff7a1a'), t, cue(0) + 0.6, 540, 730);
      out += pop(badge('でんせん', { fill: C.ink, size: 46 }), t, 0.3, 540, 450);
      out += pop(house(0, 0, 1.2) + text(0, 70, 'おうち', { size: 44, w: 900 }), t, cue(0) + 2.4, 260, 1130);
      out += pop(big('100 ボルト', 84, C.blueUi), t, cue(0) + 2.8, 690, 1060);
      out += pop(big('ずっと つよい！', 70, C.red), t, cue(0) + 4.0, 540, 900);
      return out;
    },
    // 3. 電気は、水のように「高い → 低い」へ流れる
    water(t) {
      let out = BG('#e7f3ff', '#d6e9ff');
      const f = prog(t, cue(0) + 1.4, 4.5);
      out += `<rect x="236" y="720" width="24" height="460" fill="#9aa0a4"/><rect x="456" y="720" width="24" height="460" fill="#9aa0a4"/>`;
      out += tank(360, 720, 300, 260, lerp(0.9, 0.45, f)) + tank(780, 1180, 300, 200, lerp(0.1, 0.6, f));
      const P = [[460, 700], [560, 700], [560, 1120], [630, 1120]];
      out += `<polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="#6a8aa0" stroke-width="30" stroke-linejoin="round"/><polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="#7cc0ec" stroke-width="16" stroke-linejoin="round" stroke-dasharray="20 16" stroke-dashoffset="${-t * 120}" opacity="${f > 0 && f < 1 ? 1 : 0}"/>`;
      out += pop(badge('たかい', { fill: '#ff7a1a', size: 50, pad: 38 }), t, cue(0) + 0.5, 360, 800);
      out += pop(badge('ひくい', { fill: C.blueUi, size: 50, pad: 38 }), t, cue(0) + 0.9, 780, 1240);
      out += pop(big('みずも でんきも', 62, C.ink), t, cue(1) + 0.2, 790, 560) + pop(big('たかい → ひくい', 62, '#ff7a1a'), t, cue(1) + 0.6, 790, 650);
      return out;
    },
    // 4. 1本の電線の上では、高い低いがない → 鳥の体を通らない
    bird(t) {
      let out = SKYV();
      const Y = 980;
      out += wirePath(-40, Y, 1120, Y, 0, { w: 14 });
      out += elecDots(-40, Y, 1120, Y, 0, t, { n: 9, o: prog(t, 0.3, 0.4), r: 13, speed: 0.22 });
      out += bird(540, Y, 2.1, t, { dir: 1, col: '#8a6a4f' });
      const fk = prog(t, cue(0) + 2.6, 0.4);
      if (fk > 0) out += g(`<ellipse cx="540" cy="${Y}" rx="110" ry="40" fill="none" stroke="${C.red}" stroke-width="9"/>`, { o: fk });
      out += pop(badge('1ぽんの でんせんだけ', { fill: C.red, size: 48, pad: 38 }), t, cue(0) + 2.8, 540, 1110, { end: cue(1) + 0.2 });
      out += pop(badge('たかい ひくいが ない', { fill: C.ink, size: 50, pad: 40 }), t, cue(1) + 0.6, 540, 470);
      out += pop(big('からだを とおらない！', 72, C.accent), t, cue(2) + 0.3, 540, 1120);
      return out;
    },
    // 5. 羽を広げて2本の電線にふれたら、感電
    danger(t) {
      let out = BG('#fff0ec', '#ffdcd3');
      const Y1 = 1060, Y0 = 600, S = 1.8;
      out += wirePath(-40, Y0, 1120, Y0, 0, { w: 14 }) + wirePath(-40, Y1, 1120, Y1, 0, { w: 14 });
      const wk = eio(prog(t, cue(0) + 1.4, 1.6));
      const BX = 560;
      out += bird(BX, Y1, S, t, { dir: 1, col: '#4f5a66', belly: '#dfe6ee', wing: wk });
      const [tx, ty] = birdWingTip(wk);
      const touch = wk > 0.95 ? prog(t, cue(1) - 0.2, 0.2) : 0;
      if (touch > 0) {
        const P = [[BX + tx * S, Y0], [BX + tx * S * 0.5, Y0 + 160], [BX - 30, Y1 - 220], [BX + 20, Y1 - 60], [BX + 10, Y1]];
        out += zigPath(P, prog(t, cue(1) - 0.1, 0.6), { w: 12 });
        out += spark(BX + tx * S, Y0, 1.2, t, touch) + spark(BX + 10, Y1, 1.2, t, touch);
        out += pop(big('かんでん！', 120, C.red), t, cue(1) + 0.3, 540, 1210);
      }
      out += pop(badge('2ほんに さわると…', { fill: C.ink, size: 48, pad: 38 }), t, cue(0) + 1.8, 540, 460);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(big('1ぽんの でんせんだけに', 76), { x: 540, y: 650, o: prog(t, 0.3, 0.3) });
    out += g(big('とまっているから！', 92, '#ff7a1a'), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon, { s: 0.7 }) + text(60, 4, 'でんせんには ぜったい さわらない', { size: 46, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 150, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
