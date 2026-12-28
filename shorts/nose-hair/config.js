// はなげ ショート：縦の画面（1080×1920）用に描いた場面。道具（かお・はなの いりぐち・はなの なかの え・つぶ・はい）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = () => `<rect width="${W}" height="1920" fill="${NC.room}"/>`;
// 本編の「はなの なかの え」（x 560〜1850、y 190〜770）を 0.8 ばいで 画面の はばに おさめる（y 652〜1116）
const TN = inner => `<g transform="translate(-424 500) scale(0.8)">${inner}</g>`;
const smallFace = t => `<path d="M 150 596 L 30 656 M 150 596 L 330 656" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>` + pop(g(kidFace(t, {}), { s: 0.42 }), t, 0.2, 150, 578);

window.SHORT = {
  words: ['鼻毛', '毛', '鼻', '空気', '小さなつぶ', 'ほこり', '花粉', 'フィルター', 'ねばねば', '鼻水'],
  capMax: 11,
  override: {
    // 1. 鼻の中をのぞくと毛が生えている → これは鼻毛 → どうして鼻の中に毛が？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV();
      const FX = 290, FY = 660, FS = 0.95;
      out += pop(g(kidFace(t, { mouth: t > c2 ? 'flat' : 'smile' }), { s: FS }), t, 0.2, FX, FY);
      const LX = 650, LY = 980, R = 250, lk = prog(t, c0 + 1.0, 0.6);
      if (lk > 0) {
        out += g(`<path d="M ${FX + 4} ${FY + 44} L ${LX - R * 0.94} ${LY - R * 0.3} M ${FX + 14} ${FY + 40} L ${LX + R * 0.3} ${LY - R * 0.94}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
        out += g(`<circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/>` + g(nostrilPic(t), { s: 1.22, y: 0 }), { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
        const h = nostrilHair(2, t);
        out += tag(LX + h.tx * 1.22 - 6, LY + h.ty * 1.22 - 16, 200, 1150, 'はなげ', prog(t, c1 + 0.1, 0.3), { col: NC.hair, size: 58 });
      }
      [[660, 620, 130, 10], [900, 700, 100, -10]].forEach(([x, y, sz, r], i) => {
        out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${NC.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: prog(t, c2 + 0.5 + i * 0.5, 0.3) });
      });
      out += head('はなの なかに けが はえている', t, c0 + 1.2, c1 - 0.1, C.blueUi, 44);
      out += head('これは「はなげ」', t, c1 + 0.1, c2 - 0.1, C.accent, 50);
      out += head('どうして はなの なかに けが？', t, c2 + 0.2, 1e9, C.redUi, 44);
      return out;
    },
    // 2. 鼻から空気を吸っている → 空気には、ほこりや花粉など小さなつぶがまじっている
    air(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = bgV();
      const FX = 260, FY = 660, FS = 0.9, NX = FX, NY = FY + 44 * FS;
      out += pop(g(kidFace(t, {}), { s: FS }), t, 0.2, FX, FY);
      for (let i = 0; i < 8; i++) {
        const f = (t * 0.55 + i / 8) % 1, sd = i % 2 ? 1 : -1, sx = NX + sd * (110 + (i % 4) * 30), sy = NY + 170 + (i % 3) * 28;
        const x = lerp(sx, NX + sd * 10, eio(f)), y = lerp(sy, NY + 8, eo(f));
        out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(12 * (1 - f * 0.6))}" fill="#6fb8d8" opacity="${prog(t, c0 + 0.3, 0.5) * Math.sin(f * Math.PI)}"/>`;
      }
      const LX = 710, LY = 950, R = 290, LS = 0.86, lk = prog(t, c1 - 0.3, 0.6);
      const ST = { dust: cueF(1, 0.15), pollen: cueF(1, 0.4) };
      if (lk > 0) {
        out += g(`<path d="M ${NX + 110} ${NY + 180} L ${LX - R * LS * 0.95} ${LY - R * LS * 0.3} M ${NX + 120} ${NY + 170} L ${LX - R * LS * 0.3} ${LY - R * LS * 0.95}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
        let b = `<circle r="${R}" fill="#eaf5fa" stroke="${C.blueUi}" stroke-width="16"/>`;
        AIRP.forEach(([ty, px, py], i) => {
          const k = prog(t, ST[ty] + (i / 2 | 0) * 0.12, 0.4); if (k <= 0) return;
          b += g(PART[ty](0, 0, ty === 'dust' ? 22 : 19, 1, t * 14 + i * 40), { x: px + Math.sin(t * 0.8 + i * 1.7) * 14, y: py + Math.cos(t * 0.7 + i * 2.1) * 12, s: Math.max(back(k), 0.001) });
        });
        out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001) * LS, o: Math.min(1, lk * 3) });
        [['dust', 'ほこり', NC.dustDk, 980], ['pollen', 'かふん', NC.pollenDk, 1120]].forEach(([ty, s, col, y]) => {
          const i = AIRP.map((p, n) => [p[0] === ty ? p[1] : 1e9, n]).sort((a, b) => a[0] - b[0])[0][1];
          out += tag(LX + (AIRP[i][1] - 18) * LS, LY + AIRP[i][2] * LS, 200, y, s, prog(t, ST[ty] + 0.3, 0.3), { col, size: 50 });
        });
      }
      out += head('はなから くうきを すう', t, c0 + 0.4, c1 - 0.1, C.blueUi, 48);
      out += head('くうきには ちいさな つぶ', t, c1 + 0.2, 1e9, C.blueUi, 48);
      return out;
    },
    // 3. 鼻の入り口で待っているのが鼻毛 → つぶを肺に届く前に止めて集める → 鼻毛は空気のフィルター
    filter(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = bgV() + smallFace(t);
      let ov = bigParts(t, c1);
      ov += g(lungPic(1.3) + text(0, 136, 'はい', { size: 46, w: 900, fill: '#a9544f', extra: `stroke="${NC.cav}" stroke-width="10" paint-order="stroke"` }), { x: 1660, y: 450, o: prog(t, c1 + 0.4, 0.4) });
      ov += g(arrow2(1180, 470, 1500, 470, '#9cc7da', 20), { o: prog(t, c1 + 0.4, 0.4) * 0.9 });
      ov += g(text(1330, 410, 'きれいな くうき', { size: 42, w: 900, fill: '#4f8fae', extra: `stroke="${NC.cav}" stroke-width="10" paint-order="stroke"` }), { o: prog(t, cueF(1, 0.6), 0.4) });
      const hg = hairGeo(2, t), [hx, hy] = hairPt(hg, 0.5);
      let b = tunnel(t, { mucus: 0.3, gloss: 0, over: ov });
      b += hairFrame(win(t, c2 + 0.3, 1e9, 0.3) * (0.7 + 0.3 * Math.sin(t * 5)));
      b += tag(hx, hy, 1150, 600, 'はなげ', win(t, c0 + 0.6, c1 + 0.4, 0.3), { col: NC.hair, size: 64 });
      out += TN(b);
      out += head('いりぐちで まっている はなげ', t, c0 + 0.3, c1 - 0.1, C.blueUi, 44);
      out += head('つぶを はいの まえで とめる', t, c1 + 0.4, c2 - 0.1, C.blueUi);
      out += head('はなげは くうきの フィルター', t, c2 + 0.3, 1e9, C.accent);
      return out;
    },
    // 4. 鼻毛の表面はねばねば → つぶがくっつきやすい → とても小さなつぶはすりぬける → 鼻水がつかまえる
    sticky(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = bgV() + smallFace(t);
      const mk = 0.3 + 0.7 * eio(prog(t, c3 + 0.2, 1.4)), th = 12 + 44 * mk;
      let b = tunnel(t, { mucus: mk, gloss: prog(t, c0 + 0.3, 1.0), hi: win(t, c3 + 0.3, 1e9, 0.3), inner: smallParts(t, c2, c3 + 1.2, th), over: bigParts(t) + bigParts(t, c1, BIGS2) });
      const hg = hairGeo(3, t), [hx, hy] = hairPt(hg, 0.45);
      b += tag(hx + 8, hy, 1250, 420, 'うすい ねばねば', win(t, c0 + 1.2, c1 + 0.2, 0.3), { col: C.blueUi, size: 58 });
      BIGS2.forEach(([, j], i) => {
        if (i % 2) return;
        const [, cy] = hairPt(hairGeo(j, t), 0.62);
        b += pop(text(0, 0, 'ぺたっ', { size: 54, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="10" paint-order="stroke"` }), t, c1 + 1.5 + i * 0.5, PN.x + 500, cy + (j < 6 ? 20 : -20), { end: c2 });
      });
      b += tag(1420, WB - 12, 1250, 600, 'ねばねばの はなみず', prog(t, c3 + 0.6, 0.3), { col: C.blueUi, size: 54 });
      out += TN(b);
      out += head('はなげの ひょうめんは ねばねば', t, c0 + 0.4, c1 - 0.1, C.blueUi, 44);
      out += head('つぶが ぺたっと くっつく', t, c1 + 0.3, c2 - 0.1, C.blueUi, 48);
      out += head('ちいさな つぶは すりぬける', t, c2 + 0.4, c3 - 0.1, C.redUi, 48);
      out += head('はなみずが つかまえる', t, c3 + 0.4, 1e9, C.blueUi, 50);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('くうきの つぶを とめる', 80, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('フィルター！', 100, '#a9544f'), { x: 540, y: 765, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 910);
    out += pop(g(nostrilPic(t), { s: 0.85 }), t, 0.9, 540, 1110);
    return out;
  },
};
})();
