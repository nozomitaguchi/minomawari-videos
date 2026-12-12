// アイスで頭がキーン ショート：縦の画面（1080×1920）用。道具（かき氷・スプーン・顔・頭のだんめん・しんけい）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['キーン', '冷たい', '口の中', 'おでこ', 'こめかみ', 'さんさしんけい', '口の天井', '同じ', 'まちがえて', 'ゆっくり'],
  capMax: 11,
  override: {
    // 1. かき氷をいそいで食べると、頭がキーン。冷たいのは口なのに、痛いのはおでこ
    hook(t) {
      let out = BG('#e3f4ff', '#cfeaff');
      out += `<rect x="0" y="1100" width="1080" height="820" fill="#ffd9a8"/><rect x="0" y="1100" width="1080" height="24" fill="#ffe9c8"/>`;
      const kn = t > cue(1) - 0.1;
      const SX = 340, SY = 1250;
      out += kidShow('S', t, SX, SY, { s: 0.85, start: 0.0, n: 0, side: 'right', eyes: kn ? 'closed' : null, pose: kn ? 'think' : null, mouth: kn && !talking('S') ? 'o' : null });
      out += kakigori(790, 1100, 3.8);
      const eatEnd = cue(1) - 0.3;
      if (t > 0.9 && t < eatEnd) {
        const ph = ((t - 0.9) / 1.15) % 1, go = ph < 0.5 ? eio(ph / 0.5) : 1 - eio((ph - 0.5) / 0.5);
        const sx = lerp(760, 420, go), sy = lerp(880, 960, go) - Math.sin(go * Math.PI) * 70;
        out += spoon(sx, sy, lerp(-30, 8, go), 3.4, ph < 0.5 ? 1 : 0);
        out += g(BIG('いそいで いそいで', 70, C.redUi), { x: 540, y: 560 + Math.sin(t * 12) * 5, o: win(t, 1.2, eatEnd, 0.3) });
      } else if (t >= eatEnd) out += spoon(880, 1090, -12, 3.4, 0);
      const hx = SX, hy = SY - 360 * 0.85;
      const zo = prog(t, cue(1) - 0.1, 0.25) * (1 - prog(t, cue(2) + 0.6, 0.4));
      if (zo > 0) [[-150, -70, -40], [0, -160, 0], [150, -70, 40]].forEach(([dx, dy, r], i) => { out += zapB(hx + dx, hy + dy, 1.4, r, t, i * 2, zo); });
      out += pop(BIG('キーン！', 130, IC.pain), t, cue(1) - 0.1, 760, 560, { end: cue(2) + 0.3 });
      const cO = prog(t, cue(2) - 0.1, 0.4);
      if (cO > 0) {
        const R = 150;
        let c = card(760, 640);
        c += g(frontFace(R, { mood: 'ouch', t }), { y: -10 });
        const k1 = prog(t, cue(2) + 0.3, 0.4), k2 = prog(t, frac(2, 0.5), 0.4);
        c += g(snow(-52, 68, 20) + snow(52, 68, 20) + snow(0, 118, 16), { o: k1 });
        c += g(text(0, 240, 'つめたいのは くち', { size: 50, w: 900, fill: IC.cold }), { o: k1 });
        c += zapB(0, -64, 0.95, 0, t, 0, k2) + zapB(-138, -40, 0.8, -70, t, 2, k2) + zapB(138, -40, 0.8, 70, t, 4, k2);
        c += g(text(0, -252, 'いたいのは おでこ', { size: 50, w: 900, fill: IC.pain }), { o: k2 });
        out += g(c, { x: 540, y: 760 - (1 - eo(cO)) * 40, o: cO });
      }
      return out;
    },
    // 2. 顔には さんさしんけい。口の天井も おでこも、同じ仲間
    nerve(t) {
      let out = BG('#fff7d6', '#ffefb0');
      const FX = 540, FY = 770, R = 240;
      out += g(frontFace(R, { mood: 'ok', t }), { x: FX, y: FY, o: prog(t, 0.1, 0.4) });
      const k = (x, y) => `${(FX + x * R).toFixed(1)} ${(FY + y * R).toFixed(1)}`;
      const BR = [
        [IC.n1, `M ${k(-0.74, 0.06)} Q ${k(-0.72, -0.34)} ${k(-0.3, -0.42)} Q ${k(0.02, -0.5)} ${k(0.4, -0.38)}`],
        [IC.n2, `M ${k(-0.74, 0.06)} Q ${k(-0.42, 0.12)} ${k(-0.12, 0.24)} Q ${k(0.1, 0.32)} ${k(0.3, 0.3)}`],
        [IC.n3, `M ${k(-0.74, 0.06)} Q ${k(-0.62, 0.6)} ${k(-0.24, 0.76)} Q ${k(0, 0.84)} ${k(0.24, 0.78)}`],
      ];
      BR.forEach(([col, d], i) => {
        const gk = eo(prog(t, cue(0) + 1.2 + i * 0.5, 0.9));
        if (gk > 0) out += `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="24" stroke-linecap="round" stroke-dasharray="${gk} 1" opacity="0.85"/><path d="${d}" pathLength="1" fill="none" stroke="${col}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${gk} 1"/>`;
      });
      const tr = prog(t, cue(0) + 1.0, 0.4);
      if (tr > 0) out += g(`<circle r="34" fill="#fff" opacity="0.85"/><circle r="22" fill="${IC.n1}" stroke="${C.ink}" stroke-width="5"/>`, { x: FX - 0.74 * R, y: FY + 0.06 * R, s: Math.max(back(tr), 0.001) });
      out += pop(badge('さんさしんけい', { fill: C.ochre, size: 60, pad: 46 }), t, cue(0) + 0.6, 540, 470, { end: cue(1) + 0.1 });
      const m1 = prog(t, cue(1) + 0.3, 0.4), m2 = prog(t, frac(1, 0.25), 0.4);
      out += g(`<circle cx="${FX}" cy="${FY + 0.5 * R}" r="${46 + Math.sin(t * 5) * 4}" fill="none" stroke="${IC.coldD}" stroke-width="9"/>`, { o: m1 });
      out += pop(badge('くちの てんじょう', { fill: IC.coldD, size: 48, pad: 32 }), t, cue(1) + 0.3, 540, 1100);
      out += g(`<circle cx="${FX}" cy="${FY - 0.4 * R}" r="${56 + Math.sin(t * 5 + 1) * 4}" fill="none" stroke="${IC.pain}" stroke-width="9"/>`, { o: m2 });
      out += pop(badge('おでこ', { fill: IC.pain, size: 52, pad: 36 }), t, frac(1, 0.25), 540, 470);
      const m3 = prog(t, frac(1, 0.45), 0.4);
      out += g(`<path d="M 960 560 V 1060 M 930 596 L 960 560 L 990 596 M 930 1024 L 960 1060 L 990 1024" fill="none" stroke="${C.ochre}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`, { o: m3 });
      out += pop(badge('おなじ しんけいの なかま！', { fill: C.ochre, size: 46, pad: 34 }), t, frac(1, 0.45), 540, 1215);
      return out;
    },
    // 3. 口の天井が冷える → 痛みの合図が さんさしんけい から脳へ → 脳は「おでこが痛い！」とまちがえる
    referred(t) {
      let out = BG('#ffeef0', '#ffdfe3');
      const HX = 560, HY = 880, HS = 4.2, P = (x, y) => [HX + x * HS, HY + y * HS];
      const in1 = eo(prog(t, 0.3, 0.7)), out1 = eo(prog(t, 1.5, 0.6)), cold = prog(t, 0.9, 0.7);
      const hot = prog(t, cue(1) + 0.2, 0.5) * (0.6 + 0.4 * Math.sin(t * 6) ** 2);
      out += g(headCut({ palate: 1, cold, ice: prog(t, 0.9, 0.15), brainHot: hot, t }), { x: HX, y: HY, s: HS, o: prog(t, 0.1, 0.4) });
      const [mx, my] = P(31, -3);
      if (in1 > 0 && out1 < 1) out += spoon(mx + (1 - in1) * 420 + out1 * 460, my - (1 - in1) * 40, 2, HS * 0.95, in1 < 1 ? 1 : 0);
      out += [[14, -1, 18, 0], [43, -24, 16, 0.25]].map(([x, y, r, d]) => { const [sx, sy] = P(x, y); return pop(snow(0, 0, r, IC.cold, 6), t, 1.1 + d, sx, sy); }).join('');
      out += pop(badge('きゅうに ひえた！', { fill: IC.cold, size: 48, pad: 32 }), t, 1.2, 780, 1190, { end: frac(1, 0.45) });
      const sp = frac(0, 0.35), gk = eo(prog(t, sp, 2.0));
      const pt = (x, y) => P(x, y).map(v => v.toFixed(1)).join(' ');
      const d = `M ${pt(28, -13)} Q ${pt(12, -24)} ${pt(-4, -24)} Q ${pt(-24, -26)} ${pt(-24, -44)} Q ${pt(-22, -60)} ${pt(-6, -62)}`;
      if (gk > 0) {
        out += `<path d="${d}" pathLength="1" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" stroke-dasharray="${gk} 1" opacity="0.9"/><path d="${d}" pathLength="1" fill="none" stroke="${IC.n1}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${gk} 1"/>`;
        for (let i = 0; i < 3; i++) { const f = ((t - sp) * 0.55 + i / 3) % 1; if (f < gk) out += `<path d="${d}" pathLength="1" fill="none" stroke="${IC.pain}" stroke-width="22" stroke-linecap="round" stroke-dasharray="0.001 1" stroke-dashoffset="${-f}"/>`; }
        out += pop(badge('いたみの あいず', { fill: IC.pain, size: 44, pad: 30 }), t, sp + 0.8, 230, 1000, { end: cue(1) + 0.2 });
      }
      // のうの かんちがい（ふきだし）
      const [bx, by] = P(-8, -64), bk = prog(t, frac(1, 0.12), 0.4);
      if (bk > 0) out += g(`<g filter="url(#shadow)"><rect x="-300" y="-75" width="600" height="150" rx="60" fill="#fff"/><path d="M -40 70 L ${bx - 540} ${by - 450} L 40 70 Z" fill="#fff"/></g>` +
        text(0, -32, 'のう', { size: 34, w: 900, fill: mix(IC.brainL, '#000', 0.3) }) + text(0, 26, '「おでこが いたい！」', { size: 52, w: 900, fill: IC.pain }), { x: 540, y: 450, s: Math.max(back(bk), 0.001), o: bk });
      const zk = prog(t, frac(1, 0.3), 0.25), [fx, fy] = P(58, -62);
      out += zapB(fx + 50, fy - 40, 1.25, -35, t, 0, zk) + zapB(fx + 100, fy - 100, 1.0, -15, t, 2, zk) + zapB(fx + 6, fy - 110, 1.0, -62, t, 4, zk);
      out += pop(badge('ばしょを まちがえる', { fill: C.accent, size: 50, pad: 36 }), t, frac(1, 0.5), 760, 1190);
      out += kidShow('B', t, 130, 1250, { s: 0.45, start: cue(2) - 0.8, n: 0, side: 'right', size: 40 });
      return out;
    },
    // 4. いちばんの予防は、ゆっくり食べること
    slow(t) {
      let out = BG('#e6f8ee', '#d2f1df');
      out += kakigori(540, 1080, 5);
      const ph = (t * 0.25) % 1, go = ph < 0.5 ? eio(ph / 0.5) : 1 - eio((ph - 0.5) / 0.5);
      out += spoon(lerp(600, 300, go), lerp(800, 700, go), lerp(-30, 0, go), 4, ph < 0.5 ? 1 : 0);
      out += pop(BIG('ゆっくり たべよう', 96, C.accent), t, cue(0) + 1.2, 540, 520);
      out += pop(badge('くちの まえの ほうで とかしてから', { fill: IC.cold, size: 40, pad: 30 }), t, cue(0) + 2.4, 540, 1180);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e3f4ff', '#cfeaff');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('のうが いたい ばしょを', 72), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('まちがえる！', 120, IC.pain), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(warnIcon(0.7)) + text(60, 4, 'いっきに たべたり のんだり しないでね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 110, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
