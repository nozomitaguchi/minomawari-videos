// 鏡 ショート：縦の画面（1080×1920）用。道具（鏡・うしろ姿の子・上から見た人）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
// 鏡の前に立つ（まえから 見た 鏡＋手前の うしろ姿）。raise：右手を上げるぐあい
const MX = 540, MY = 760, MW = 600, MH = 600;
function mirrorStand(t, raise, id) {
  let a = `<rect y="1110" width="1080" height="810" fill="#f3e6cf"/>` + mirrorFront(MX, MY, MW, MH, id);
  a += `<clipPath id="${id}c"><rect x="${MX - MW / 2}" y="${MY - MH / 2}" width="${MW}" height="${MH}" rx="12"/></clipPath><g clip-path="url(#${id}c)"><g transform="translate(${MX + 100} ${MY + MH / 2 - 8}) scale(0.7)">${sister(NOW.t, { pose: raise > 0.5 ? 'point' : 'stand', eyes: 'open', mouth: 'smile' })}</g></g>`;
  a += `<g transform="translate(${MX - 140} 1300)">${backKid(t, { raise, s: 1.1 })}</g>`;
  if (raise > 0.05) { const hx = lerp(470, 560, raise), hy = lerp(1110, 870, raise); a += `<line x1="448" y1="1030" x2="${hx}" y2="${hy}" stroke="${CH.skin}" stroke-width="28" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="18" fill="${CH.skin}"/>`; }
  return a;
}
// 子ども（この回の本編は kidShow より前の作り方なので、かんたんな出し方）。(x, y) は足もと
const kid = (who, t, x, y, s, start, end = 1e9) => { const o = win(t, start, end, 0.3); if (o <= 0) return ''; const T = !!lineOf(who);
  const body = who === 'K' ? chameleon(NOW.t, { holdLens: true, mouth: T ? 'open' : 'smile' }) : (who === 'S' ? sister : brother)(NOW.t, { pose: T ? (who === 'B' ? 'cheer' : 'point') : 'stand', eyes: 'wide', mouth: T ? 'open' : 'smile', talk: T, hop: T && who === 'B' ? Math.abs(Math.sin(NOW.t * 9)) * 14 : 0 });
  return g(body, { x, y, s: s * lerp(0.6, 1, back(prog(t, start, 0.35))), o }); };
// 上から見た図（鏡の線・鏡の中の人・自分）
const LY = 820, INY = 630, MEY = 1010;
const topMirror = () => `<rect x="110" y="${LY - 8}" width="860" height="16" rx="8" fill="${MR.glass2}" stroke="${MR.frameDark}" stroke-width="4"/>` + text(120, LY - 30, 'かがみ', { size: 40, w: 900, anchor: 'start' });

window.SHORT = {
  words: ['右手', '左手', 'はんたい', '右側', '上', '下', 'こちらを', '前と後ろ', '立場', '右側にあります'],
  capMax: 11,
  override: {
    // 1. 鏡の前で右手を上げる → 鏡の中は左手？
    hook(t) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = BG('#f4f8fb', '#e3eef5');
      const raise = eio(prog(t, c1 + 0.4, 0.8));
      out += mirrorStand(t, raise, 'mh');
      out += callout(560, 870, 300, 640, 'みぎて', prog(t, c1 + 0.8, 0.3), { col: MR.rhand, size: 48 });
      out += pop(badge('かがみの なかでは ひだりて？', { fill: MR.lhand, size: 44, pad: 34 }), t, c1 + 2.4, 540, 420);
      out += g(arrow2(640, 455, 700, 735, MR.lhand, 8), { o: prog(t, c1 + 2.8, 0.3) });
      out += kid('B', t, 150, 1250, 0.5, c2 - 0.6) + sayBubble('B', 330, 900, { tail: 'left', size: 42 });
      out += pop(BIG('？', 160, C.ochre), t, c3 + 0.2, 930, 620);
      return out;
    },
    // 2. たしかめる：右手は右側、上は上・下は下、指さすとこちらを指す → 前と後ろが反対
    check(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
      let out = BG('#f4f8fb', '#e3eef5');
      const aO = 1 - prog(t, c3 - 0.3, 0.4);
      if (aO > 0) {
        const raise = eio(prog(t, c0 + 0.6, 0.8));
        let a = mirrorStand(t, raise, 'mc');
        a += g(`<rect x="${MX}" y="${MY - MH / 2}" width="${MW / 2}" height="${MH}" fill="${MR.rhand}" opacity="0.12"/>` + g(badge('みぎがわ', { fill: MR.rhand, size: 46, pad: 36 }), { x: MX + MW / 4, y: MY - MH / 2 + 60 }), { o: prog(t, c1 + 0.4, 0.3) });
        a += callout(560, 870, 300, 640, 'みぎて', win(t, c0 + 1.0, c2, 0.3), { col: MR.rhand, size: 48 });
        a += g(text(150, 560, 'うえは', { size: 44, w: 900, fill: C.accent }) + text(150, 616, 'うえ', { size: 44, w: 900, fill: C.accent }) + arrow2(150, 520, 150, 450, C.accent, 10) +
          text(150, 900, 'したは', { size: 44, w: 900, fill: C.accent }) + text(150, 956, 'した', { size: 44, w: 900, fill: C.accent }) + arrow2(150, 1000, 150, 1070, C.accent, 10), { o: prog(t, c2 + 0.3, 0.3) });
        out += g(a, { o: aO });
      }
      const bO = prog(t, c3 - 0.3, 0.4);
      if (bO > 0) {
        let b = topMirror() + text(540, 440, 'うえから みると', { size: 50, w: 900, fill: C.muted });
        b += topPerson(540, MEY, -1, 1, { label: 'じぶん' }) + topPerson(540, INY, 1, 1, { label: 'かがみの なか', o: 0.85 });
        const pk = prog(t, c3 + 0.4, 0.4);
        b += g(arrow2(540, MEY - 60, 540, LY + 30, C.ink, 10) + arrow2(540, INY + 60, 540, LY - 30, C.ink, 10), { o: pk });
        b += g(text(600, LY + 90, 'ゆびさす', { size: 40, w: 900, anchor: 'start' }) + text(600, LY - 80, 'こちらを さす', { size: 40, w: 900, anchor: 'start' }), { o: pk });
        b += g(text(720, MEY, 'みぎて', { size: 38, w: 900, fill: MR.rhand, anchor: 'start' }) + text(720, INY, 'みぎがわ', { size: 38, w: 900, fill: MR.rhand, anchor: 'start' }), { o: prog(t, c3 + 1.2, 0.3) });
        b += g(`<g transform="translate(240 ${LY})">${arrow2(0, 170, 0, 40, C.redUi, 12)}${arrow2(0, -170, 0, -40, C.redUi, 12)}</g>`, { o: prog(t, c4 + 0.6, 0.3) });
        out += g(b, { o: bO });
        out += pop(badge('まえと うしろが はんたい！', { fill: C.redUi, size: 50, pad: 40 }), t, c4 + 0.8, 540, 1170, { end: c5 - 0.5 });
        out += kid('K', t, 930, 1250, 0.45, c5 - 0.6) + sayBubble('K', 740, 1185, { tail: 'right', size: 42 });
      }
      return out;
    },
    // 3. どうして左右が反対に見える？ 鏡の中の人の立場で考えるから。自分の向きのままなら右は右
    why(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = BG('#fff7e6', '#ffecc4');
      let a = topMirror() + topPerson(540, INY, 1, 1, { label: 'かがみの なか', o: 0.85 });
      const k = eio(prog(t, c1 + 0.4, 3.0)), ang = Math.PI * k;
      const gx = 540 + (k > 0 && k < 1 ? Math.sin(ang) * 330 : 0), gy = lerp(MEY, INY, k);
      a += g(`<g transform="rotate(${180 * k})">${topPerson(0, 0, -1, 1, {})}</g>`, { x: gx, y: gy, o: t > c1 + 0.2 ? 0.55 * (1 - prog(t, c2 - 0.4, 0.4)) : 0 });
      a += topPerson(540, MEY, -1, 1, { label: 'じぶん' });
      a += g(`<path d="M 640 ${MEY} Q 960 ${LY} 640 ${INY}" fill="none" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 10"/>`, { o: win(t, c1 + 0.2, c2, 0.3) });
      a += g(text(720, MEY, 'みぎて', { size: 38, w: 900, fill: MR.rhand, anchor: 'start' }) + text(720, INY, 'みぎがわ', { size: 38, w: 900, fill: MR.rhand, anchor: 'start' }), { o: prog(t, c2 + 0.6, 0.3) });
      out += a;
      out += pop(badge('どうして はんたいに みえる？', { fill: C.ink, size: 46, pad: 36 }), t, c0 + 0.3, 540, 460, { end: c1 - 0.1 });
      out += pop(badge('かがみの なかの ひとの たちばで かんがえる', { fill: C.ochre, size: 38, pad: 30 }), t, c1 + 0.6, 540, 460, { end: c2 - 0.1 });
      out += pop(text(0, 0, 'むきを かえると みぎと ひだりが いれかわる', { size: 38, w: 900, fill: MR.lhand }), t, c1 + 3.6, 540, 1170, { end: c2 - 0.1 });
      out += pop(badge('じぶんの むきの まま みれば みぎは みぎ', { fill: C.accent, size: 40, pad: 32 }), t, c2 + 0.4, 540, 1170);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('かがみが はんたいに するのは', 64), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(BIG('まえと うしろ！', 110, C.redUi), { x: 540, y: 790, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon()}</g>`) + text(56, 4, 'かがみは われやすいので やさしく あつかってね', { size: 34, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 100, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
