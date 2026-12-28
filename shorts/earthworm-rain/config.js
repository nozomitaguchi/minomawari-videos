// ミミズ ショート：縦の画面（1080×1920）用に描いた場面。道具（ミミズ・雨・土・トンネル・水びたし・はつの まる）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => cue(k) + (cueE(k) - cue(k)) * f;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const bgV = (col = C.paper) => `<rect width="${W}" height="1920" fill="${col}"/>`;
const lbl = (str, x, y, o, col) => g(`<rect x="-290" y="-42" width="580" height="84" rx="20" fill="#fff" opacity="0.94"/>` + ctext(0, 2, str, { size: 44, w: 900, fill: col }), { x, y, o });

window.SHORT = {
  words: ['雨上がり', 'ミミズ', '土の中', '肺がありません', '皮ふ', '酸素', 'しめっている', 'おぼれそう', '反対', '地面の上', '遠くへ', 'かわきません', '引っこし', 'なかまさがし'],
  capMax: 11,
  override: {
    // 1. 雨の日や雨上がりの朝 → 道にミミズがたくさん → ふだんは土の中なのに、どうして？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), RY = 830, rO = 1 - 0.75 * prog(t, c1 - 0.5, 2.5);
      let out = bgV(mix(WM.rainSky, '#e3f3fb', 1 - rO)) + cloudG(230, 600, 1.0) + cloudG(820, 560, 1.1);
      out += `<rect x="0" y="720" width="${W}" height="120" fill="${WM.grass}"/><rect x="0" y="790" width="${W}" height="46" fill="${WM.soil}"/>`;
      out += `<rect x="0" y="${RY}" width="${W}" height="${1920 - RY}" fill="${WM.road}"/><rect x="0" y="${RY}" width="${W}" height="12" fill="${WM.roadDk}"/>`;
      [[260, 960, 130], [800, 1090, 150], [470, 1210, 100]].forEach(([x, y, r]) => { out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${WM.waterL}" opacity="0.8"/>`; });
      out += rain(t, 34, { x0: 0, x1: W, y0: 540, y1: 860, o: rO });
      const WS = [[150, 930, 1, 20, 1.3], [880, 990, -1, 14, 1.2], [260, 1120, 1, 22, 1.4], [700, 1190, 1, 16, 1.15], [560, 1050, -1, 10, 1.0]];
      WS.forEach(([x, y, dir, v, s], i) => { out += wormAt(x + dir * v * t, y, -t * 5 - i, { dir, s, o: prog(t, c1 - 0.6 + i * 0.25, 0.5) }); });
      out += head('あめの ひ・あめあがりの あさ', t, c0 + 0.2, c1 - 0.2, C.blueUi);
      out += head('みちに ミミズが たくさん', t, c1 + 0.3, c2 - 0.1, C.accent);
      out += head('ふだんは つちの なかに いるのに', t, c2 + 0.2, cueF(2, 0.55), WM.soilDk, 44);
      out += head('どうして でてくるの？', t, cueF(2, 0.55) + 0.1, 1e9, C.redUi, 50);
      out += qmark(540, 640, t, prog(t, cueF(2, 0.6), 0.3), 180);
      return out;
    },
    // 2. 肺がない → 皮ふから酸素をとりこむ → 皮ふはいつもしめっている
    skin(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 1010, WX = 540, WY = 960, d1 = cueE(1) - c1;
      let out = bgV() + soil(GY, { x1: W, y1: 1920 });
      out += wormAt(WX, WY, -t * 1.6, { s: 2.7, amp: 5 });
      const lO = win(t, c0 + 0.1, c1 - 0.3, 0.3);
      out += g(`<rect x="-150" y="-170" width="300" height="340" rx="28" fill="#fff" filter="url(#shadow)"/><path d="M -8 -120 L -8 -60 Q -70 -70 -90 10 Q -100 90 -40 90 Q -10 90 -8 40 Z M 8 -120 L 8 -60 Q 70 -70 90 10 Q 100 90 40 90 Q 10 90 8 40 Z" fill="#f3a9a0" stroke="#d9786c" stroke-width="6" stroke-linejoin="round"/><rect x="-10" y="-130" width="20" height="74" rx="8" fill="#d9786c"/>` +
        ctext(0, 132, 'はい', { size: 44, w: 900, fill: C.muted }), { x: 540, y: 690, o: lO }) + xmark(540, 670, lO * prog(t, cueF(0, 0.5), 0.4), 1.5);
      out += head('ミミズには はいが ない', t, cueF(0, 0.4), c1 - 0.3, C.redUi);
      const oO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
      if (oO > 0) {
        for (let i = 0; i < 10; i++) { const u = ((t * 0.45 + rnd(i, 1)) % 1), x = 270 + i * 60 + Math.sin(t * 2 + i) * 8, y = lerp(600, 920, eio(u)); out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="15" fill="${WM.o2}" opacity="${F1(oO * Math.min(1, u * 5, (1 - u) * 4) * 100) / 100}"/>`; }
        out += tag(160, 580, 'さんそ', 270, 660, oO * prog(t, c1 + 0.3 * d1, 0.3), { col: WM.o2, size: 50 });
        out += tag(880, 1120, 'ひふ', 770, 978, oO * prog(t, c1 + 0.15 * d1, 0.3), { col: WM.dark, size: 50 });
      }
      out += head('からだの ひふから さんそを とりこむ', t, c1 + 0.3, c2 - 0.2, WM.o2, 40);
      const wO = prog(t, c2 + 0.2, 0.4);
      if (wO > 0) for (let i = 0; i < 7; i++) { const x = 270 + i * 90, tw2 = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7); out += g(`<path d="M 0 -20 Q 14 0 0 10 Q -14 0 0 -20 Z" fill="${WM.water}"/><circle cx="-3" cy="0" r="3" fill="#fff"/>`, { x, y: 890 - (i % 2) * 26, o: wO * tw2, s: 1.5 }); }
      out += head('ひふは いつも しめって いる', t, c2 + 0.3, 1e9, C.blueUi);
      return out;
    },
    // 3. 「おぼれそうだから出てくる」とよく言われる → でも研究者の多くは反対
    water(t) {
      const c0 = cue(0), c1 = cue(1), GY = 780, d0 = cueE(0) - c0, fl = eo(prog(t, c0 + 0.15 * d0, 3.0)), wy = lerp(1920, GY + 4, fl);
      let out = bgV(WM.rainSky) + cloudG(250, 580, 1.0) + cloudG(830, 600, 0.9) + rain(t, 30, { x0: 0, x1: W, y0: 540, y1: GY }) + soil(GY, { x1: W, y1: 1920 }) + tunnel(170, 910, 1040, 90);
      out += wormAt(540, 1040, -t * 3, { s: 1.7 });
      out += flood(0, wy, W, 1920 - wy);
      out += g(`<rect x="-240" y="-52" width="480" height="104" rx="52" fill="#fff" filter="url(#shadow)"/>` + ctext(0, 2, 'おぼれそう？', { size: 56, w: 900, fill: C.blueUi }), { x: 540, y: 650, o: prog(t, c0 + 0.5 * d0, 0.3) });
      out += xmark(540, 650, prog(t, cueF(1, 0.5), 0.4), 1.1);
      out += head('「おぼれそうだから」と よく いわれる', t, c0 + 0.3, c1 - 0.2, C.blueUi, 40);
      out += head('でも けんきゅうしゃの おおくは はんたい', t, c1 + 0.3, 1e9, C.redUi, 40);
      return out;
    },
    // 4. いくつかの説 → 説1：地面の上をはうほうが速く遠くへ → ふだんはかわく、雨の日はかわかない → 引っこし・なかまさがし
    move(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), GY = 830, ts = c1 + 0.2, x = Math.max(0, t - ts);
      const d2 = cueE(2) - c2, sunO = win(t, c2 + 0.1, c2 + 0.5 * d2, 0.4), rO = prog(t, c2 + 0.5 * d2 + 0.1, 0.5), dry = sunO;
      let out = bgV(mix('#e3f3fb', WM.rainSky, rO)) + `<rect y="${GY}" width="${W}" height="${1920 - GY}" fill="${WM.soil}"/>`;
      out += g(sunDisc(880, 590, 70, 0), { o: sunO }) + g(cloudG(300, 580, 1.0) + cloudG(820, 600, 1.0), { o: rO }) + rain(t, 26, { x0: 0, x1: W, y0: 540, y1: GY, o: rO });
      out += soil(GY, { x1: W, y1: 1920 });
      const sx = Math.min(520, 160 + x * 40), ux = 200 + x * 7;
      out += tunnel(60, ux + 120, 1060, 74) + wormAt(ux, 1060, -t * 2.2, { s: 1.4, amp: 6 });
      out += wormAt(sx, GY - 28, -t * 6, { s: 1.4, col: mix(WM.body, WM.dry, dry * 0.8) });
      if (dry > 0.3) out += g(`<path d="M -40 -50 l 8 -22 M 0 -58 l 0 -24 M 40 -50 l -8 -22" stroke="${WM.sun}" stroke-width="7" stroke-linecap="round"/>`, { x: sx, y: GY - 48, o: dry });
      const lO = win(t, cueF(1, 0.45), c2 - 0.2, 0.3);
      out += lbl('じめんの うえ：はやい', 540, 680, lO, C.redUi) + lbl('つちの なか：ゆっくり', 540, 1190, lO, WM.soilDk);
      const d3 = cueE(3) - c3;
      out += pop(badge('ひっこし', { fill: C.accent, size: 50 }), t, c3 + 0.35 * d3, 300, 640) + pop(badge('なかまさがし', { fill: C.redUi, size: 50 }), t, c3 + 0.6 * d3, 760, 640);
      out += wormAt(Math.max(880, 1010 - Math.max(0, t - c3) * 12), GY - 28, -t * 4, { dir: -1, s: 1.3, col: '#cf9d7e', dark: '#a06d52', band: '#e8c3a8', o: prog(t, c3 + 0.6 * d3, 0.5) });
      out += head('せつ①　ぬれた じめんなら とおくへ', t, c1 + 0.2, c2 - 0.2, C.accent, 42);
      out += head('ふだんは からだが かわいて しまう', t, c2 + 0.2, c2 + 0.5 * d2, WM.sun, 42);
      out += head('あめの ひなら かわかない', t, c2 + 0.5 * d2 + 0.1, c3 - 0.2, C.blueUi);
      out += head('あめの ひに とおくへ でかける', t, c3 + 0.2, 1e9, C.accent, 44);
      const iO = 1 - prog(t, c1 - 0.4, 0.4);
      if (iO > 0) {
        let s = bgV() + head('では、なぜ でて くる？', t, c0 + 0.2, 1e9, C.ink, 48);
        ['せつ ①', 'せつ ②', 'せつ ③'].forEach((n, i) => { s += pop(card(300, 380) + ctext(0, -110, n, { size: 50, w: 900, fill: [C.accent, C.blueUi, C.redUi][i] }) + text(0, 50, '？', { size: 150, w: 900, fill: C.ochre }), t, c0 + 0.8 + i * 0.5, 200 + i * 340, 820); });
        out += g(s, { o: iO });
      }
      return out;
    },
  },
  outro(t) {
    let out = bgV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ（いちばん ありそうな せつ）', { fill: C.accent, size: 48, pad: 44 }), t, 0.1, 540, 490);
    out += g(big('ぬれた じめんなら', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('とおくへ いける！', 88, C.blueUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(wormAt(0, 0, -t * 5, { s: 1.2 }), t, 0.9, 540, 1110);
    return out;
  },
};
})();
