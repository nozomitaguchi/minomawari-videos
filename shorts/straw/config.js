// ストロー ショート：縦の画面（1080×1920）用。道具（コップ・ストロー・のむ子のまど・くうきのつぶ・びん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// 本編の絵（よこ 120〜1110、たて 120〜830）を 縦の画面の y 430〜1070 に入れる
const FIT = s => `<g transform="translate(-28 322) scale(0.9)">${s}</g>`;

window.SHORT = {
  words: ['チューッ', 'ジュース', '引っぱり上げて', '舌を下げる', '広がります', 'へるんです', '押しています', '弱く', '外の空気', '押しこむ', 'ふさいで', '上がってきません', '押せない'],
  capMax: 11,
  override: {
    // 1. ストローで吸うと、ジュースが上がってくる。口が引っぱっている？
    hook(t) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#fff3dc', '#ffe6b8') + `<rect y="1180" width="1080" height="740" fill="#f1dfbd"/>`;
      let tb = kidShow('B', t, 430, 960, { s: 0.9, start: -1, n: 1, bubble: false, mouth: 'o', look: [6, 4] });
      tb += `<rect x="200" y="840" width="1060" height="300" rx="26" fill="${ST.table}"/><rect x="200" y="840" width="1060" height="26" rx="13" fill="${ST.tableL}"/>`;
      const GX = 800, GY = 840, GW = 200, GH = 240, PTS = [[815, 815], [768, 565], [447, 744]], L = plen(PTS), arm = Math.hypot(47, 250);
      const rise = eio(prog(t, 1.6, 3.2)), lv = 0.72 - 0.12 * rise - 0.1 * prog(t, 5.0, 14), s0 = (815 - (GY - GH * lv)) / 250 * arm;
      tb += cupBack(GX, GY, GW, GH, lv) + strawTube(PTS, { fill: Math.max(s0, lerp(s0, L, rise)) }) + cupFront(GX, GY, GW, GH);
      const up = win(t, 1.8, c2 - 0.2, 0.4);
      if (up > 0) {
        const yy = 470 - ((t * 60) % 40);
        tb += g(`<path d="M 0 40 V -30 M -26 -4 L 0 -32 L 26 -4" fill="none" stroke="${ST.juiceD}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: 880, y: yy + 190, o: up });
        tb += g(BIG('チューッ', 70, ST.juiceD), { x: 610, y: 520 + Math.sin(t * 10) * 4, o: up, r: -20 });
      }
      out += g(tb, { x: -230, y: 60, s: 1.15 });
      out += kidShow('S', t, 930, 1250, { s: 0.62, start: c1 - 0.9, n: 0, side: 'left', pose: t > c2 - 0.2 ? 'think' : null, look: [-7, 0] });
      const q1 = win(t, c2 + 0.2, 1e9, 0.4);
      if (q1 > 0) {
        out += g(card(640, 130) + text(0, 2, 'くちが ひっぱって いる？', { size: 50, w: 900 }) + `<circle cx="-150" cy="100" r="16" fill="#fff"/><circle cx="-170" cy="138" r="10" fill="#fff"/>`, { x: 470, y: 520 - (1 - eo(prog(t, c2 + 0.2, 0.5))) * 30, o: q1 });
        out += pop(BIG('？', 170, C.ochre), t, c3 + 0.6, 880, 560);
      }
      return out;
    },
    // 2. 舌を下げる → ストローの空気がへる → 外の空気がジュースの面を押す → 中から押す力が弱い → 押しこまれる
    push(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let out = BG('#eaf3ff', '#d7e8ff');
      const WX = 330, WY = 330, [mx, my] = drinkerMouth(WX, WY), CX = 900, CY = 830, CW = 420, CHH = 380;
      const PTS = [[930, 800], [720, my], [mx, my]], L = plen(PTS), arm = Math.hypot(210, 800 - my);
      const rise = eio(prog(t, c4 + 0.6, 3.4)), lv = lerp(0.6, 0.5, rise), surfY = CY - CHH * lv;
      const s0 = (800 - surfY) / (800 - my) * arm, fill = Math.max(s0, lerp(s0, L - 4, rise));
      let p = '';
      const ap = prog(t, c2 + 0.2, 1.2);
      p += airBox(590, 130, 520, 170, 6, t, 7, { o: 0.5, appear: ap });
      p += drinkerBack(WX, WY) + cupBack(CX, CY, CW, CHH, lv);
      p += airBox(CX - 170, CY - CHH + 16, 340, Math.max(30, surfY - (CY - CHH) - 40), 6, t, 11, { o: 0.75, appear: ap });
      p += strawTube(PTS, { fill });
      const less = eio(prog(t, c1 + 0.4, 2.0)), airLen = L - fill, dO = prog(t, 0.2, 0.5);
      for (let i = 0; i < 9; i++) {
        const keep = i % 2 === 1, u = keep ? (Math.floor(i / 2) + 0.5) / 4 : (i + 0.5) / 9;
        const s = lerp((i + 0.5) / 9, keep ? u : u * 0.3, less) * Math.max(0, airLen - 70) + 10, [x, y] = pat(PTS, L - s);
        p += adot(x + Math.sin(t * 3 + i) * 2, y + Math.cos(t * 2.6 + i * 2) * 2, 6.5, 0.9 * dO * (keep ? 1 : 1 - less) * (1 - prog(rise, 0.75, 0.25)));
      }
      const inO = prog(t, c3 + 0.3, 0.4) * (1 - prog(t, c4 + 0.9, 0.5));
      if (inO > 0) { const [ix, iy] = pat(PTS, fill + 5); p += parrow(ix, iy, lerp(62, 30, less), { rot: -Math.atan2(210, 800 - my) * 180 / Math.PI, w: 8, col: ST.airD, o: inO * lerp(1, 0.6, less) }); }
      p += cupFront(CX, CY, CW, CHH) + drinkerLips(WX, WY);
      const pO = prog(t, c2 + 0.3, 0.5), amp = 5 + 9 * prog(t, c4 + 0.4, 0.5);
      [905, 985, 1062].forEach((x, i) => { p += parrow(x, surfY - 8 + Math.sin(t * 5 + i * 1.3) * amp, 84, { o: pO }); });
      out += FIT(p);
      // ことば（下の あいた ところに 1つずつ）
      out += pop(badge('したを さげる → くちの なかが ひろがる', { fill: C.redUi, size: 38, pad: 30 }), t, c0 + 0.4, 540, 1130, { end: c1 - 0.1 });
      out += pop(badge('ストローの くうきが へる', { fill: ST.air, size: 46, pad: 36 }), t, c1 + 0.4, 540, 1130, { end: c2 - 0.1 });
      out += pop(badge('くうきが ジュースの めんを おす', { fill: ST.airD, size: 44, pad: 34 }), t, c2 + 0.5, 540, 1130, { end: c3 - 0.1 });
      out += pop(badge('なかから おす ちからが よわい', { fill: ST.airD, size: 44, pad: 34 }), t, c3 + 0.4, 540, 1130, { end: c4 - 0.1 });
      out += pop(BIG('そとの くうきが おしこむ！', 64, ST.air), t, c4 + 0.8, 540, 1140, { end: c5 - 0.6 });
      out += pop(badge('くうき', { fill: ST.air, size: 46, pad: 40 }), t, c2 + 0.4, 930, 470);
      out += kidShow('B', t, 160, 1250, { s: 0.5, start: c5 - 0.7, n: 0, size: 42 });
      return out;
    },
    // 3. びんの口をふたでふさいで吸うと、ほとんど上がらない（外の空気が入れず、面を押せない）
    sealed(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#fff0f0', '#ffdede');
      const WX = 330, WY = 330, [mx, my] = drinkerMouth(WX, WY), BX = 900, BY = 830, SY = 660;
      const PTS = [[BX, 800], [BX, my], [mx, my]], s0 = 800 - SY;
      const shut = eo(prog(t, frac(0, 0.42), 0.45)), suck = win(t, c1 + 0.2, c3 - 0.2, 0.6), fill = s0 + suck * (36 + 20 * Math.sin(t * 5.5));
      let p = drinkerBack(WX, WY) + bottleBack(BX, BY, SY) + airBox(BX - 150, 566, 300, 70, 5, t, 13, { o: 0.7, r: 7, amp: 5 }) + strawTube(PTS, { fill });
      const top = lerp(376, 432, shut);
      p += `<path d="M ${BX - 76} ${top} L ${BX + 76} ${top} L ${BX + 59} ${top + 56} L ${BX - 59} ${top + 56} Z" fill="${ST.cork}" stroke="${ST.corkD}" stroke-width="5" stroke-linejoin="round"/>`;
      p += bottleFront(BX, BY) + drinkerLips(WX, WY);
      const gy = win(t, frac(0, 0.42) + 0.3, frac(0, 0.42) + 1.6, 0.2);
      if (gy > 0) p += g(`<path d="M -120 0 l -34 -16 M -124 26 l -38 4 M 120 0 l 34 -16 M 124 26 l 38 4" stroke="${ST.corkD}" stroke-width="8" stroke-linecap="round"/>`, { x: BX, y: 440, o: gy });
      if (suck > 0) p += g(text(0, 0, 'チューッ…', { size: 48, w: 900, fill: C.muted }), { x: 690, y: 290 + Math.sin(t * 10) * 3, o: suck });
      const lo = prog(t, frac(1, 0.35), 0.3) * (1 - prog(t, c3 - 0.2, 0.4));
      p += `<path d="M ${BX + 22} ${800 - s0 - 60} h 60" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 14" opacity="${lo}"/>`;
      const ap = prog(t, c3 + 0.2, 1.2);
      if (ap > 0) {
        p += airBox(560, 130, 260, 150, 3, t, 7, { o: 0.5, appear: ap }) + airBox(1000, 140, 110, 200, 3, t, 9, { o: 0.5, appear: ap });
        const ph = ((t - c3) / 1.5) % 1, d = ph < 0.45 ? eo(ph / 0.45) : 1 - eio((ph - 0.45) / 0.55);
        p += parrow(952, lerp(322, 426, d), 84, { o: ap }) + g(cross(0, 0, 0.3), { x: 952, y: 420, o: ap * clamp((d - 0.7) / 0.2) });
      }
      out += FIT(p);
      out += pop(badge('ふたで ぴったり ふさぐ', { fill: ST.corkD, size: 46, pad: 36 }), t, c0 + 0.8, 540, 1130, { end: c1 - 0.1 });
      out += pop(BIG('ほとんど あがらない', 72, C.red), t, frac(1, 0.35), 540, 1140, { end: c2 - 0.5 });
      out += pop(badge('そとの くうきが はいれない', { fill: ST.airD, size: 44, pad: 34 }), t, c3 + 0.5, 540, 1110);
      out += pop(badge('ジュースの めんを おせない', { fill: ST.airD, size: 44, pad: 34 }), t, frac(3, 0.5), 540, 1210);
      out += kidShow('S', t, 160, 1250, { s: 0.5, start: c2 - 0.7, end: c3 + 0.3, n: 0, size: 42 });
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('まわりの くうきが', 76), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('おしあげている！', 104, ST.air), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'ストローを くわえたまま あるかないでね', { size: 38, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 110, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
