// 子ガモの一列 ショート：縦の画面（1080×1920）用に描いた場面。道具（上から・横から見たカモ、波、水）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
// 上から見た場面は、カモが画面の上へ進むように -90 度まわして描く（本編のカモは頭が右）。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
// 池（上から）。水のすじが下へ流れる＝カモが上へ進んでいる
const pondV = (t, sp = 90) => {
  let o = `<rect width="${W}" height="1920" fill="${DK.water}"/>`;
  for (let i = 0; i < 22; i++) {
    const x = 40 + rnd(i, 2) * 1000, y = -100 + ((rnd(i, 1) * 1500 + t * sp) % 1500), l = 40 + rnd(i, 3) * 70;
    o += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x)}" y2="${F1(y + l)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.32"/>`;
  }
  [[0.15, 120, 56], [0.6, 950, 46], [0.85, 110, 40]].forEach(([p, x, r], i) => {
    const y = -100 + ((p * 1500 + t * sp) % 1500);
    o += `<g transform="translate(${x} ${F1(y)}) rotate(${i * 70})"><path d="M 0 0 L ${r} -14 A ${r} ${r} 0 1 0 ${r} 14 Z" fill="${DK.grass}"/><path d="M 0 0 L ${-r * 0.8} 0 M 0 0 L 0 ${r * 0.8} M 0 0 L 0 ${-r * 0.8}" stroke="#5aa552" stroke-width="4"/></g>`;
  });
  return o;
};
const up = (inner, x, y, s = 1, o = 1) => g(inner, { x, y, r: -90, s, o });
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });

window.SHORT = {
  words: ['カモの親子', '子ガモ', '一列', '波', '力を使います', '進みにくさ', '後ろが高くて前が低い', '前へおして', '2番目', 'ほとんどゼロ', '受けわたす'],
  capMax: 11,
  override: {
    // 1. 池をカモの親子が泳ぐ → 親の後ろに子ガモがきれいに一列 → 一列だと、どんないいこと？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = pondV(t);
      const ent = eo(prog(t, 0.2, c1 + 0.6)), dy = (1 - ent) * 1100;
      // 家族を ローカル（頭が +x）で並べて、上むきに まわす
      const MS = 0.9, BS = 0.72, X0 = -235, SP = 105;
      out += up(family(t, 0, 0, [0, 1, 2, 3].map(i => X0 - i * SP), { ms: MS, bs: BS }), 540, 700 + dy);
      out += tag(830, 640, 'おやガモ', 600, 700 + dy, win(t, c0 + 1.2, c1 + 0.2, 0.3), { col: DK.momDk, size: 46 });
      // 一列の わく
      const lO = win(t, cueF(1, 0.35), c2 - 0.1, 0.3);
      if (lO > 0) {
        out += g(`<rect x="470" y="${880 + dy}" width="140" height="${SP * 3 + 140}" rx="70" fill="none" stroke="${C.yellow}" stroke-width="10" stroke-dasharray="26 16"/>`, { o: lO });
        out += tag(850, 1060, 'こガモが いちれつ', 615, 1060 + dy, lO, { col: '#a9803f', size: 44 });
      }
      out += head('いけを およぐ カモの おやこ', t, c0 + 0.2, c1 - 0.1, C.blueUi, 46);
      out += head('おやの うしろに こガモが いちれつ', t, c1 + 0.2, c2 - 0.1, '#a9803f', 42);
      out += head('いちれつだと どんな いいこと？', t, c2 + 0.2, 1e9, C.redUi, 44);
      out += pop(big('？', 170, C.ochre), t, cueF(2, 0.4), 840, 900 + Math.sin(t * 3) * 8);
      out += pop(big('？', 120, C.ochre), t, cueF(2, 0.55), 250, 1020 + Math.sin(t * 3 + 1) * 8);
      return out;
    },
    // 2. カモが水をおし分けて進むと、まわりに波 → 波を作るのにも力を使う → それが進みにくさ
    wake(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 540, Y = 930, S = 1.25;
      let out = pondV(t);
      const hi = win(t, cueF(0, 0.45), c2 - 0.2, 0.4) * (0.6 + 0.4 * Math.sin(t * 5));
      out += up(wakeTop(-130 * S, 0, 220, t, { w: 1.3, hi: Math.max(0, hi) }), X, Y);
      out += up(duckTop({ wig: Math.sin(t * 4) * 2 }), X, Y, S);
      out += tag(860, 1110, 'なみが できる', 590, 1210, prog(t, cueF(0, 0.5), 0.4), { col: C.blueUi, size: 50 });
      // ちからを つかう
      const fO = win(t, c1 + 0.2, c2 - 0.1, 0.3);
      if (fO > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + `<path d="M 8 -40 L -22 6 L 0 6 L -10 42 L 24 -8 L 2 -8 Z" fill="${C.yellow}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`, { x: 230, y: 820 + Math.sin(t * 5) * 6, o: fO }) + g(ctext(230, 920, 'ちからを つかう', { size: 40, w: 900, fill: C.ochre }), { o: fO });
      // すすみにくさ（まえから おしもどす）
      const rO = prog(t, c2 + 0.3, 0.4);
      if (rO > 0) {
        const p = Math.sin(t * 5) * 10;
        out += g(arrowR(100, C.red, 22), { x: X, y: 540 + p, r: 90, o: rO });
        out += g(badge('すすみにくさ', { fill: C.red, size: 48 }), { x: 820, y: 600, o: rO });
      }
      out += head('みずを おしわけて すすむと…', t, c0 + 0.2, c1 - 0.1, C.blueUi, 46);
      out += head('なみを つくるのにも ちからを つかう', t, c1 + 0.2, c2 - 0.1, C.ochre, 40);
      out += head('それが すすみにくさに なる', t, c2 + 0.2, 1e9, C.red, 46);
      return out;
    },
    // 3. 親ガモの後ろには、もう波（横から見た図）→ 後ろが高く前が低い場所にいると、水が前へおしてくれる
    ride(t) {
      const c0 = cue(0), c1 = cue(1), Y0 = 900, A = 36, K = Math.PI * 2 / 520, XD = 300, XM = 790;
      const yf = x => Y0 + A * clamp((XM - 20 - x) / 160) * Math.sin(K * (x - XD)) + 3 * Math.sin(x * 0.045 + t * 3);
      let out = `<rect width="${W}" height="1920" fill="#eaf5f3"/>`;
      const dO = prog(t, c1 - 0.2, 0.5);
      out += g(duckSide({ sw: Math.sin(t * 5) }), { x: XM, y: yf(XM) + 4, s: 1.0 });
      if (dO > 0) out += g(duckSide({ baby: true, sw: Math.sin(t * 7), amp: 0.5 }), { x: XD + Math.sin(t * 2) * 5, y: yf(XD) + 6, s: 1.2, r: 13, o: dO });
      out += waterSide(yf, t, { x0: 0, x1: W, bottom: 1260 });
      out += g(badge('よこから みた ず', { fill: C.muted, size: 32 }), { x: 880, y: 560, o: prog(t, 0.3, 0.4) });
      // 親の うしろの なみ
      const wO = win(t, c0 + 0.8, c1 + 0.2, 0.4);
      if (wO > 0) {
        let d = ''; for (let x = 0; x <= XM - 150; x += 20) d += `${d ? ' L' : 'M'} ${x} ${F1(yf(x))}`;
        out += g(`<path d="${d}" fill="none" stroke="${C.yellow}" stroke-width="14" stroke-linecap="round" opacity="${0.6 + 0.4 * Math.sin(t * 5)}"/>`, { o: wO });
        out += tag(330, 690, 'おやの うしろの なみ', 430, Y0 - 12, wO, { col: C.blueUi, size: 46 });
      }
      // たかい・ひくい
      const hO = win(t, c1 + 0.8, cueF(1, 0.55), 0.3);
      out += tag(250, 660, 'うしろが たかい', XD - 130, Y0 - A - 6, hO, { col: C.blueUi, size: 44 });
      out += tag(560, 1140, 'まえが ひくい', XD + 130, Y0 + A + 10, hO, { col: C.blueUi, size: 44 });
      // まえへ おされる
      const aO = prog(t, cueF(1, 0.55), 0.4);
      if (aO > 0) {
        const p = Math.max(0, Math.sin(t * 5)) * 16;
        out += g(arrowR(170, C.green, 22), { x: XD - 90 + p, y: 700, o: aO });
        out += g(ctext(XD, 620, 'まえへ おされる', { size: 46, w: 900, fill: '#1f8a36' }), { o: aO });
      }
      out += head('おやの うしろには もう なみ', t, c0 + 0.2, c1 - 0.1, C.blueUi, 46);
      out += head('うしろが たかく まえが ひくい ばしょ', t, c1 + 0.2, cueF(1, 0.55) - 0.1, C.blueUi, 40);
      out += head('みずが まえへ おして くれる', t, cueF(1, 0.55) + 0.1, 1e9, '#1f8a36', 46);
      return out;
    },
    // 4. 計算では、2番目の子も前へおされ、3番目より後ろはほとんどゼロ → 前の子が次の子へ受けわたす
    pass(t) {
      const c0 = cue(0), c1 = cue(1), X = 470, MY = 680, MS = 0.8, BS = 0.75;
      const ys = [903, 1018, 1133, 1248];
      let out = pondV(t, 70);
      // なみの ちからが うしろへ つたわる
      const p0 = c1 + 0.3, per = 2.4, on = t > p0;
      const py = on ? MY + 120 + (((t - p0) % per) / per) * 650 : -1e9;
      out += up(wakeTop(-130 * MS, 0, 700, t, { w: 1.0 }), X, MY);
      ys.forEach((y, i) => { out += up(wakeTop(-50 * BS, 0, 130, t + i * 0.3, { w: 0.5, o: 0.7 }), X, y); });
      if (on) out += `<ellipse cx="${X}" cy="${F1(py)}" rx="110" ry="30" fill="none" stroke="${C.yellow}" stroke-width="12" opacity="${F1(clamp((1290 - py) / 120) * 100) / 100}"/>`;
      ys.forEach((y, i) => {
        const near = on ? Math.max(0, 1 - Math.abs(py - y) / 90) : 0;
        out += up(duckTop({ baby: true, wig: Math.sin(t * 6 + i * 1.7) * 4 }), X, y - near * 12 + Math.sin(t * 3 + i * 1.3) * 3, BS * (1 + near * 0.1));
        out += pop(`<circle r="30" fill="${C.accent}"/>` + text(0, 3, String(i + 1), { size: 40, w: 900, fill: '#fff' }), t, 0.4 + i * 0.2, X - 110, y);
      });
      out += up(duckTop({ wig: Math.sin(t * 4) * 2 }), X, MY, MS);
      // 1・2ばんめ：まえへ おされる
      const lab = 1 - prog(t, c1 - 0.3, 0.4), p = Math.max(0, Math.sin(t * 5)) * 10;
      const a0 = prog(t, c0 + 0.6, 0.4) * lab, a1 = prog(t, cueF(0, 0.15), 0.4) * lab;
      out += g(arrowR(80, C.green, 16), { x: X + 110, y: ys[0] + 40 - p, r: -90, o: a0 }) + g(arrowR(80, C.green, 16), { x: X + 110, y: ys[1] + 40 - p, r: -90, o: a1 });
      out += g(ctext(820, 940, 'まえへ', { size: 44, w: 900, fill: '#1f8a36' }) + ctext(820, 1000, 'おされる', { size: 44, w: 900, fill: '#1f8a36' }), { o: a1 });
      // 3ばんめから うしろ：ほぼ ゼロ
      const zO = prog(t, cueF(0, 0.5), 0.4) * lab;
      if (zO > 0) out += g(`<path d="M ${X + 90} ${ys[2] - 50} L ${X + 110} ${ys[2] - 50} L ${X + 110} ${ys[3] + 45} L ${X + 90} ${ys[3] + 45}" fill="none" stroke="${C.blueUi}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<rect x="${640}" y="${1105}" width="380" height="150" rx="18" fill="#fff" opacity="0.92"/>` + ctext(830, 1150, 'すすみにくさ', { size: 42, w: 900, fill: C.blueUi }) + ctext(830, 1210, 'ほぼ ゼロ', { size: 46, w: 900, fill: C.blueUi }), { o: zO });
      out += head('2ばんめの こも まえへ', t, c0 + 0.2, cueF(0, 0.5) - 0.1, '#1f8a36', 46);
      out += head('3ばんめから うしろは ほぼ ゼロ', t, cueF(0, 0.5) + 0.1, c1 - 0.1, C.blueUi, 44);
      out += head('つぎの こへ うけわたす', t, c1 + 0.2, 1e9, C.ochre, 48);
      out += g(ctext(820, 1000, 'なみの ちから', { size: 44, w: 900, fill: C.ochre }) + g(arrowR(90, C.ochre, 14), { x: 820, y: 1040, r: 90 }), { o: prog(t, c1 + 0.6, 0.4) });
      return out;
    },
  },
  outro(t) {
    let out = pondV(t, 40);
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('なみに のって', 84, C.ink), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(big('らくに すすめる！', 84, C.blueUi), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 900);
    out += pop(g(family(t, 300, 0, [70, -70, -210], { ms: 0.8, bs: 0.7 }), { s: 0.9 }), t, 0.9, 540, 1120);
    return out;
  },
};
})();
