// てんじブロック ショート：縦の画面（1080×1920）用に描いた場面。道具（せんの ブロック・てんの ブロック・つえの ひと・まど）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, VY = 980, VT = 80, VD = 800;   // ブロックの おびの うえの はし・1まいの おおきさ・てんの ブロックの ばしょ
const streetV = () => {
  let o = `<rect width="${W}" height="860" fill="${B.sky}"/>` + cloud(260, 470, 0.7) + cloud(860, 440, 0.55);
  [[20, 250, '#e9d9c4'], [270, 180, '#d7e3ea'], [520, 300, '#ecdcd0'], [790, 220, '#dfe7d6']].forEach(([x, h, c]) => {
    o += `<rect x="${x}" y="${860 - h}" width="230" height="${h}" fill="${c}"/>`;
    for (let r = 0; r < Math.floor(h / 70); r++) for (let k = 0; k < 3; k++) o += `<rect x="${x + 30 + k * 62}" y="${860 - h + 24 + r * 66}" width="38" height="36" rx="4" fill="#fff" opacity="0.7"/>`;
  });
  o += `<rect x="0" y="860" width="${W}" height="${1920 - 860}" fill="${B.pave}"/>`;
  for (let x = 0; x <= W; x += 160) o += `<line x1="${x}" y1="860" x2="${x}" y2="1920" stroke="${B.paveD}" stroke-width="3"/>`;
  for (let y = 860; y <= 1920; y += 100) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${B.paveD}" stroke-width="3"/>`;
  o += `<rect x="0" y="856" width="${W}" height="10" fill="${B.paveD}"/>`;
  o += `<rect x="900" y="860" width="180" height="${1920 - 860}" fill="${B.road}"/><rect x="892" y="860" width="12" height="${1920 - 860}" fill="#a8a49a"/>`;
  for (let i = 0; i < 2; i++) o += `<rect x="${930 + i * 80}" y="${VY - 60}" width="46" height="${VT + 120}" fill="#fff"/>`;
  o += strip(0, VY, VD / VT, VT, tileLine);
  for (let j = -1; j <= 1; j++) o += `<g transform="translate(${VD} ${VY + j * VT})">${tileDot(VT)}</g>`;
  return o;
};

window.SHORT = {
  words: ['点字ブロック', '黄色いでこぼこ', '線', '点', '進む', '向き', '止まる', 'あぶない場所', '目的地', '気をつけて', '横断歩道', '階段'],
  capMax: 11,
  override: {
    // 1. 駅や歩道の黄色いでこぼこ「点字ブロック」。線の形と点の形の2種類。何のためにある？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      let out = streetV();
      out += ring(0, VY, VD + VT, VT, t, win(t, cueF(0, 0.3), c1 - 0.2, 0.3), B.yD);
      out += lab(540, 1190, 'きいろい でこぼこ', win(t, c0 + 0.4, cueF(0, 0.55), 0.3), { size: 50, col: B.yD });
      out += lab(540, 1190, 'てんじブロック', win(t, cueF(0, 0.6), c1 - 0.2, 0.3), { size: 56 });
      const wO = prog(t, c1 - 0.1, 0.5), WX = 540, WY = 620, WR = 210;
      if (wO > 0) {
        const a = prog(t, c1 + 0.3, 0.3), b = prog(t, cueF(1, 0.5), 0.3);
        let w = g(`<g transform="translate(${WX - 176} ${WY - 100})">${tileLine(160)}</g>`, { o: a }) + g(`<g transform="translate(${WX + 16} ${WY - 100})">${tileDot(160)}</g>`, { o: b });
        w += g(ctext(WX - 96, WY + 104, 'せん', { size: 46, w: 900 }), { o: a }) + g(ctext(WX + 96, WY + 104, 'てん', { size: 46, w: 900 }), { o: b });
        out += lensWin('hkw3', WX, WY, WR, w, wO * (1 - prog(t, c3 - 0.2, 0.4)), '#fffdf5');
        out += pop(badge('2しゅるい', { fill: C.accent, size: 44 }), t, cueF(1, 0.75), 840, 450, { end: c3 - 0.1 });
      }
      out += pop(bigQ(170), t, cueF(3, 0.3), 540, 620);
      out += lab(540, 1190, 'なんの ため？', prog(t, c3 + 0.3, 0.3), { size: 56, col: C.redUi });
      out += kidShow('B', t, 110, 1250, { s: 0.55, start: 0.3, n: 0, side: 'right', size: 38, look: [8, -2] });
      return out;
    },
    // 2. 線のでこぼこは「この向きに進む」の合図。線の向きが、進む向き
    line(t) {
      const c0 = cue(0), c1 = cue(1), S = 180;
      let out = `<rect width="${W}" height="1920" fill="${B.pave}"/>`;
      const hO = 1 - prog(t, c1 - 0.3, 0.4), vO = prog(t, c1 - 0.2, 0.4);
      if (hO > 0) {
        let h = strip(90, 700, 5, S, tileLine);
        const aO = prog(t, c0 + 0.6, 0.4), sh = (t * 90) % 200;
        for (let i = 0; i < 5; i++) { const x = 70 + i * 200 + sh, o = aO * Math.min(1, (x - 70) / 80, (1010 - x) / 80); if (o > 0) h += g(arrow2(x, 610, x + 100, 610, B.go, 16), { o }); }
        h += lab(540, 460, 'せんの でこぼこ', prog(t, 0.3, 0.3), { size: 54 });
        h += burst(540, 1040, 'この むきに すすむ', t, cueF(0, 0.4), { col: B.go, size: 52 });
        out += g(h, { o: hO });
      }
      if (vO > 0) {
        let v = ''; for (let j = 0; j < 4; j++) v += `<g transform="translate(450 ${430 + j * S})">${tileLine(S, { vert: true })}</g>`;
        const sv = (t * 90) % 200;
        for (let j = 0; j < 4; j++) { const y = 1150 - j * 200 - sv, o = Math.min(1, (1170 - y) / 80, (y - 470) / 80); if (o > 0) v += g(arrow2(370, y, 370, y - 100, B.go, 16), { o }); }
        v += lab(540, 1220, 'せんの むき ＝ すすむ むき', prog(t, c1 + 0.3, 0.3), { size: 44, col: B.go });
        out += g(v, { o: vO });
      }
      return out;
    },
    // 3. 線をたどって進むと…点のでこぼこに変わった。点は「あぶない場所や目的地。ここで気をつけて」。止まると、その先に横断歩道や階段
    path(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), S = 0.78;
      let out = streetV();
      const T0 = c0 + 0.2, T1 = c1 + 0.5, k = prog(t, T0, T1 - T0), X0 = 120, X1 = VD - 110, x = lerp(X0, X1, 1 - Math.pow(1 - k, 1.5)), moving = k > 0 && k < 1;
      out += ring(VD, VY - VT, VT, VT * 3, t, prog(t, c1 + 0.2, 0.3) * (1 - prog(t, c4 - 0.2, 0.3)));
      out += `<ellipse cx="${f1(x + 10)}" cy="${VY + 62}" rx="60" ry="10" fill="#000" opacity="0.12"/>`;
      out += g(canePerson((t - T0) * 6.2, { moving }), { x, y: VY + 60, s: S });
      const gO = win(t, c0 + 0.4, c1 + 0.2, 0.3);
      for (let i = 0; i < 2; i++) out += g(arrow2(x + 190 + i * 110, VY - 40, x + 270 + i * 110, VY - 40, B.go, 14), { o: gO * (x + 270 + i * 110 < VD - 20 ? 0.9 : 0) });
      out += lab(540, 470, 'せん ＝ この むきに すすむ', win(t, c0 + 0.5, c1 - 0.1, 0.3), { size: 46, col: B.go });
      out += tag(VD + VT / 2, VY + VT * 2 - 10, 700, 1200, 'てんの でこぼこ', win(t, c1 + 0.3, c4 - 0.2, 0.3), { size: 46, col: C.red });
      out += lab(540, 470, 'てん ＝ あぶない ばしょや もくてきち', win(t, c2 + 0.3, c4 - 0.2, 0.3), { size: 42, col: C.red });
      out += burst(560, 590, 'ここで きを つけて', t, cueF(2, 0.6), { col: C.red, size: 48, end: c4 - 0.2 });
      const nx = prog(t, c4 + 0.3, 0.3);
      out += ring(918, VY - 68, 150, VT + 136, t, nx * (0.6 + 0.4 * Math.sin(t * 5)), B.go);
      out += tag(990, VY - 60, 860, 470, 'おうだんほどう', nx, { size: 44, col: B.go });
      let sc = card(520, 330) + ctext(0, 118, 'かいだんの まえにも', { size: 40, w: 900 });
      for (let i = 0; i < 4; i++) sc += `<rect x="${20 + i * 46}" y="${-40 + i * 26}" width="${200 - i * 46}" height="26" fill="${['#cfcabf', '#c2bdb2', '#b5b0a5', '#a8a398'][i]}"/>`;
      sc += `<rect x="-220" y="-66" width="240" height="130" fill="${B.pave}"/>` + [0, 1].map(j => `<g transform="translate(-44 ${-66 + j * 64})">${tileDot(64)}</g>`).join('') + [0, 1, 2].map(i => `<g transform="translate(${-220 + i * 58} -30)">${tileLine(58)}</g>`).join('');
      out += pop(sc, t, cueF(4, 0.6), 380, 620);
      out += kidShow('S', t, 110, 1250, { s: 0.55, start: cue(3) - 0.9, n: 0, side: 'right', size: 38, look: [8, -2] });
      return out;
    },
  },
  outro(t) {
    let out = streetV() + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'てんの でこぼこは', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'とまって きを つけて', { size: 84, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ブロックの うえで とまったり ものを おいたり しないでね', { fill: C.red, size: 28 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
