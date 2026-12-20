// おへそ ショート：縦の画面（1080×1920）用に描いた場面。道具（おなか・おへそ・おなかの なかの あかちゃん・へその緒・うまれた あかちゃん）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const FOAMV = Array.from({ length: 22 }, (_, i) => [70 + (i % 11) * 90 + rnd(i, 31) * 22, (i < 11 ? 1010 : 1050) + rnd(i, 32) * 20, 34 + rnd(i, 33) * 20]);
// おなかの なか（本編の 座標）を 画面へ
const WS = 0.9, wx = x => x * WS - 144, wy = y => y * WS + 328;
// うまれた あかちゃん（本編の 座標）を 画面へ
const BSc = 0.8, bx = x => x * BSc + 28, by = y => y * BSc + 376;

window.SHORT = {
  words: ['おへそ', 'くぼみ', '赤ちゃん', 'おなかの中', '水', 'へその緒', '息', '肺', '酸素', 'いりません', 'ぽろっと', 'きずあと'],
  capMax: 11,
  override: {
    // 1. おふろで見ると、おなかのまん中に小さなくぼみ。おへそ。何のためにある？
    hook(t) {
      let out = `<rect width="${W}" height="1920" fill="#eaf6f8"/>`;
      for (let x = 80; x <= W; x += 160) out += `<line x1="${x}" y1="0" x2="${x}" y2="1040" stroke="#d5e9ee" stroke-width="5"/>`;
      for (let y = 26; y <= 1040; y += 160) out += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#d5e9ee" stroke-width="5"/>`;
      out += `<rect x="0" y="1040" width="${W}" height="880" fill="#cfe4ea"/><rect x="40" y="1000" width="1000" height="80" fill="#bfe3ee"/>`;
      const ZX = 540, ZY = 650, ZR = 220, zk = prog(t, cue(0) + 0.9, 0.5);
      if (zk > 0) {
        let z = tummy('hkzv', ZR) + `<circle r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`;
        const pk = prog(t, cue(0) + 3.0, 0.4) * (1 - prog(t, cue(3) - 0.3, 0.3));
        if (pk > 0) z += g(`<circle r="${56 + Math.sin(t * 5) * 5}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="16 12"/>`, { o: pk });
        out += g(z, { x: ZX, y: ZY, s: Math.max(back(zk), 0.001), o: zk });
        out += lab(ZX, 460, 'おなかの まんなか', win(t, cue(0) + 1.6, cue(2) - 0.1, 0.3), { size: 44 });
        out += pop(badge('おへそ', { fill: C.accent, size: 56, pad: 40 }), t, cue(2), ZX, 460);
      }
      out += kidShow('B', t, 720, 1190, { s: 0.75, start: 0.5, n: 1, enter: 'rise', bubble: false, look: [-4, 6] });
      out += kidShow('S', t, 360, 1220, { s: 0.75, start: 0.2, n: 0, enter: 'rise', side: 'right', size: 36, look: [4, 6] });
      out += FOAMV.map(([x, y, r], i) => `<circle cx="${x.toFixed(1)}" cy="${(y + Math.sin(t * 1.4 + i) * 2.5).toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="#d7e9ef" stroke-width="4"/>`).join('');
      out += `<path d="M 20 1060 L 1060 1060 L 1030 1250 Q 1026 1280 990 1280 L 90 1280 Q 54 1280 50 1250 Z" fill="#fff" stroke="#b9d3dc" stroke-width="8" stroke-linejoin="round"/><rect x="0" y="1040" width="${W}" height="44" rx="22" fill="#fff" stroke="#b9d3dc" stroke-width="8"/>`;
      out += pop(text(0, 0, '？', { size: 170, w: 900, fill: '#fff', extra: `stroke="${C.blueUi}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(3) + 0.4, 880, 600);
      return out;
    },
    // 2. 生まれる前の赤ちゃんは、おなかの中で水にうかんでいる。口で食べたり空気をすったりはできない。かわりに、おなかから「へその緒」というひも
    womb(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const glow = prog(t, cue(2) + 0.3, 0.5) * (0.6 + 0.4 * Math.sin(t * 4));
      out += g(wombView(t, { cordGlow: glow }), { x: -144, y: 328, s: WS, o: prog(t, 0.1, 0.5) });
      out += lab(540, 460, 'おかあさんの おなかの なか', win(t, cue(0) + 0.3, cue(1) - 0.2, 0.3), { col: '#b04a62', size: 42 });
      out += tag(wx(1130), wy(400), 540, 1190, 'みずに ういて いる', win(t, cue(0) + 2.4, cue(1) - 0.2, 0.3), { col: NV.airDk, size: 44 });
      const b = win(t, cue(1) - 0.1, cue(2) - 0.2, 0.3);
      if (b > 0) {
        const oni = `<path d="M 0 -46 Q 12 -46 20 -32 L 48 20 Q 56 40 34 42 L -34 42 Q -56 40 -48 20 L -20 -32 Q -12 -46 0 -46 Z" fill="#fff" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/><rect x="-22" y="8" width="44" height="34" rx="4" fill="#2f3a35"/>`;
        const wind = `<path d="M -50 -22 H 18 q 22 0 22 -18 t -22 -14 M -50 4 H 40 M -50 30 H 14 q 20 0 20 16 t -20 12" fill="none" stroke="${NV.airDk}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
        [[oni, 'くちで たべる', 290, cue(1) + 0.4], [wind, 'くうきを すう', 790, cue(1) + 2.2]].forEach(([ic, s, x, st]) => {
          out += g(pop(card(460, 140) + g(ic, { x: -160, s: 0.8 }) + text(-100, 2, s, { size: 40, w: 900, anchor: 'start' }) + pop(cross(0, 0, 0.55), t, st + 0.8, -160, 0), t, st, x, 1180), { o: b });
        });
        out += lab(540, 460, 'みずの なか だから…', b * prog(t, cue(1), 0.3), { col: NV.airDk, size: 44 });
      }
      const c = prog(t, cue(2) + 0.4, 0.4);
      if (c > 0) {
        const p = segPt(wombCord(t), 0.3);
        out += tag(wx(p[0]), wy(p[1]), 800, 470, 'へそのお', c, { col: C.redUi, size: 58 });
        out += lab(540, 1190, 'おなかから のびる ひも', prog(t, cue(2) + 1.8, 0.4), { size: 44 });
      }
      return out;
    },
    // 3. 生まれて、はじめて息をすうと、肺が空気でふくらむ。ここからは自分の肺で酸素をもらう。だから、へその緒はもういらない
    birth(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const BX = 640, BY = 480, BS = 1.25, NY = BY + NBN * BS;
      const CORD = [[[BX, NY], [760, 700], [900, 760], [1110, 732]], [[1110, 732], [1320, 704], [1480, 690], [1680, 750]], [[1680, 750], [1800, 786], [1900, 790], [1990, 790]]];
      const breath = eio(prog(t, cue(0) + 2.0, 1.6)), calm = prog(t, cue(1) - 0.4, 0.3), gray = eo(prog(t, cue(2) + 0.4, 1.4));
      const br2 = calm > 0 ? 0.9 + 0.1 * Math.sin(t * 2.2) : breath;
      let b = `<ellipse cx="640" cy="530" rx="470" ry="320" fill="#fdefd3"/>`;
      b += g(newborn(t, { cry: calm > 0.5 ? 0 : 1, lung: br2, showLung: prog(t, cue(0) + 1.4, 0.5), o2: prog(t, cue(1) + 0.4, 0.5) }), { x: BX, y: BY, s: BS });
      b += `<ellipse cx="${BX}" cy="${NY}" rx="30" ry="24" fill="${NV.skinSh}"/>` + cordTube(segD(CORD), 36, t, { flow: 1 - gray, gray });
      const MY = BY - 116 * BS, ak = win(t, cue(0) + 1.6, cue(1) - 0.3, 0.3);
      if (ak > 0) for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3) % 1, x = lerp(1010, BX + 46, eo(f)), y = MY - 60 + i * 60 - (i - 1) * 50 * eo(f); b += `<path d="M ${x + 90} ${y} Q ${x + 45} ${y - 14} ${x} ${y}" fill="none" stroke="${NV.air}" stroke-width="14" stroke-linecap="round" opacity="${ak * Math.sin(f * Math.PI)}"/>`; }
      out += g(b, { x: 28, y: 376, s: BSc });
      out += g(text(0, 0, 'すーっ', { size: 60, w: 900, fill: NV.airDk }), { x: bx(1000), y: by(MY - 130), o: ak });
      out += pop(badge('はじめての いき', { fill: NV.airDk, size: 48, pad: 40 }), t, cue(0) + 1.2, 540, 460, { end: cue(1) - 0.2 });
      out += tag(bx(BX + 50 * BS), by(BY - 4 * BS), 860, 640, 'はい', win(t, cue(0) + 2.6, cue(2) - 0.2, 0.3), { col: NV.lungDk, size: 50 });
      out += lab(540, 1190, 'くうきで ふくらむ', win(t, cue(0) + 3.2, cue(1) - 0.2, 0.3), { col: NV.airDk, size: 46 });
      out += lab(540, 460, 'じぶんの はいで さんそを もらう', win(t, cue(1) + 0.4, cue(2) - 0.2, 0.3), { col: NV.yelDk, size: 42 });
      const nk = prog(t, cue(2) + 0.8, 0.4);
      if (nk > 0) { const p = segPt(CORD, 0.36); out += tag(bx(p[0]), by(p[1]), 700, 1190, 'へそのおは もう いらない', nk, { col: C.muted, size: 46 }); }
      return out;
    },
    // 4. おなかに残ったところは、かわいて、1〜2週間でぽろっと取れる。そのあとに残ったきずあとが、おへそ
    stump(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const CX = 540, CY = 800, R = 300;
      const T0 = cue(0) + 0.8, TD = cueE(0) - 1.1, dry = prog(t, T0, TD - T0 - 0.4), fall = prog(t, TD, 0.9), gone = fall >= 1;
      const stages = [['#dfe9ea', '#7fa3b5'], ['#c3cf63', '#8a962c'], ['#8a5d38', '#5c3b20'], ['#3d302a', '#1f1814']];
      const sf = dry * 3, si = Math.min(2, Math.floor(sf)), sc = mix(stages[si][0], stages[si + 1][0], clamp(sf - si)), sl = mix(stages[si][1], stages[si + 1][1], clamp(sf - si));
      let c = tummy('stzv', R, { hide: !gone && fall < 0.25, fresh: 1 - prog(t, cue(1) + 0.5, 3), nr: 44 }) + `<circle r="${R}" fill="none" stroke="${NV.skinLn}" stroke-width="8"/>`;
      if (!gone) {
        const len = lerp(150, 96, dry), wd = lerp(56, 32, dry), fy = eio(fall) * 300, fr = fall * 70;
        let s = `<line x1="0" y1="0" x2="0" y2="${len}" stroke="${sl}" stroke-width="${wd + 10}" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="${len}" stroke="${sc}" stroke-width="${wd}" stroke-linecap="round"/>`;
        s += `<g transform="translate(0 ${len - 18}) rotate(90) scale(${lerp(0.9, 0.7, dry)})">${clampPin()}</g>`;
        c += g(`<g transform="rotate(-24)">${s}</g>`, { x: fall * 40, y: fy, r: fr, o: 1 - prog(t, TD + 0.5, 0.35) });
      }
      out += g(c, { x: CX, y: CY, o: prog(t, 0.1, 0.4) });
      out += pop(text(0, 0, 'ぽろっ', { size: 80, w: 900, fill: C.redUi, extra: 'stroke="#fff" stroke-width="12" paint-order="stroke"' }), t, TD, 820, 1060, { end: TD + 1.8 });
      out += lab(540, 460, 'かわいて、1〜2しゅうかんで とれる', win(t, cue(0) + 0.8, cue(1) - 0.2, 0.3), { size: 40 });
      const nk = prog(t, cue(1) + 0.2, 0.4);
      if (nk > 0) {
        out += g(`<circle r="${80 + Math.sin(t * 5) * 6}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 12"/>`, { x: CX, y: CY, o: nk });
        for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + t * 0.5; out += sparkle(CX + Math.cos(a) * 150, CY + Math.sin(a) * 130, 20 + (i % 2) * 10, nk * (0.6 + 0.4 * Math.sin(t * 4 + i * 1.7))); }
        out += pop(badge('おへそ', { fill: C.accent, size: 60, pad: 44 }), t, cue(1) + 1.0, 540, 460);
        out += pop(badge('へそのおの あとの きずあと', { fill: C.redUi, size: 42, pad: 36 }), t, cue(1) + 1.8, 540, 1190);
      }
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="#eaf6f8"/>` + g(tummy('otzv', 300) + `<circle r="300" fill="none" stroke="${NV.skinLn}" stroke-width="8"/>`, { x: 540, y: 860 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'いまの おへそは', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ほとんど なにも しない', { size: 80, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('おへそを ゆびや つめで ほじらないでね', { fill: C.red, size: 32 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
