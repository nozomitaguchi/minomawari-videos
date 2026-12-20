// かさ ショート：縦の画面（1080×1920）用。道具（かさ umb / ugeo / umbBottom・おとな・あめ）は本編の scenes2.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="${W}" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');

window.SHORT = {
  words: ['パッ', 'ぜんぶいっしょに', '下ろくろ', '受骨', '親骨', 'ググッと', '同じ1つの', 'いっせいに'],
  capMax: 11,
  override: {
    // 1. おとなが かさを パッと ひらく。つつを おしあげると ほねが ぜんぶ いっしょに ひらく
    hook(t) {
      const c0 = cue(0), c1 = cue(2), c2 = cue(3);
      const GY = 1180, PX = 360, UX = PX + 96, YN = GY - 610, S = 3.0;
      const op1 = back(prog(t, c0 + 2.3, 0.45)), cls = eio(prog(t, c1 + 0.2, 0.8)), op2 = eio(prog(t, c1 + 1.5, 3.2));
      const k = t < c1 + 0.2 ? Math.min(op1, 1.04) : t < c1 + 1.5 ? 1 - cls : op2;
      const th = lerp(TH0, TH1, k), G = ugeo(YN, th, S), see = prog(t, c1 + 0.1, 0.5);
      let out = `<linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${UM.sky}"/><stop offset="1" stop-color="${UM.sky2}"/></linearGradient><rect width="${W}" height="1920" fill="url(#rsky)"/>`;
      out += cloud(200, 470, 0.9, '#e9eef2', 0.9) + cloud(820, 430, 0.8, '#e9eef2', 0.9);
      out += `<rect x="780" y="700" width="300" height="${GY - 700}" fill="${UM.wall}"/><rect x="900" y="900" width="160" height="${GY - 900}" fill="#b98a5c"/><circle cx="1040" cy="1040" r="9" fill="#f6d27a"/>`;
      out += `<rect x="0" y="${GY}" width="${W}" height="${1920 - GY}" fill="${UM.ground}"/>`;
      const skip = (x, y) => (x > 740 && y > 700) || (k > 0.6 && Math.abs(x - UX) < G.tipX - 10 && y > G.tipY - 30) || y > GY + 30;
      out += rain(t, skip) + g(rain(t + 0.37, (x, y) => skip(x, y + 900)), { y: 900 });
      out += `<path d="M 740 760 L 1080 760 L 1080 690 L 780 690 Z" fill="#c0624c"/>` + [0, 1].map(i => `<path d="M ${770 + i * 160} 760 L ${850 + i * 160} 760 L ${890 + i * 160} 690 L ${820 + i * 160} 690 Z" fill="#f7efe2"/>`).join('');
      out += g(person(3.0, { shirt: '#5f8fb5', pants: '#3a4a5c' }), { x: PX, y: GY });
      out += umb(UX, YN, th, S, { cloth: lerp(1, 0.42, see), front: see < 0.5, pins: see > 0.5 });
      out += ubar(PX + 44, GY - 204, UX - 6, YN + 112 * S - 30, '#5f8fb5', 30) + `<circle cx="${UX - 4}" cy="${YN + 112 * S - 34}" r="20" fill="${UM.skin}"/>`;
      out += ubar(PX + 40, GY - 214, UX + 4, G.yR + 18, '#5f8fb5', 30) + `<circle cx="${UX + 4}" cy="${G.yR + 8}" r="20" fill="${UM.skin}"/>`;
      out += burst(820, 500, 'パッ', t, c0 + 2.4, { col: UM.run, size: 70, end: c1 });
      const aO = win(t, c1 + 1.3, c2 - 0.2, 0.3);
      out += g(upArrow(UX + 80, G.yR + 60, 110) + lab(UX + 250, G.yR + 120, 'つつを おしあげる', 1, { col: UM.run, size: 40 }), { o: aO });
      out += pop(lab(0, 0, 'ほねが ぜんぶ いっしょに ひらく', 1, { col: UM.rib, size: 40 }), t, c1 + 3.6, 540, 450, { end: cueE(3) + 0.4 });
      out += pop(bigQ(150), t, c2 + 0.6, 900, 560);
      out += kidShow('B', t, 990, GY, { s: 0.42, start: 0.4, n: 1, bubble: false, look: [-7, -5] });
      out += kidShow('S', t, 850, GY, { s: 0.42, start: 0.2, n: 0, side: 'left', look: [-7, -5] });
      return out;
    },
    // 2. したろくろ（うごく つつ）と、うけぼね（みじかい ほね）
    parts(t) {
      const c0 = cue(0), c1 = cue(1), CX = 540, YN = 520, S = 4.6;
      let out = BG('#f3f7fb', '#e6eef5');
      const wig = win(t, c0 + 1.0, c1 - 0.2, 0.5) * Math.sin((t - c0) * 2.6) * 9;
      const th = 50 + wig, G = ugeo(YN, th, S);
      const k0 = prog(t, 0.3, 0.5), k2 = prog(t, c0 + 0.3, 0.5), k3 = prog(t, c1 + 0.5, 0.5);
      const col = { shaft: mix(UM.mute, UM.shaft, k0), rib: mix(UM.mute, UM.rib, k0), top: mix(UM.mute, UM.top, k0), run: mix(UM.mute, UM.run, k2), str: mix(UM.mute, UM.str, k3) };
      out += pop(umb(0, 0, th, S, { cloth: 0.4, col, pins: k3 > 0.5, handleC: mix(UM.mute, UM.wood, k0) }), t, 0.1, CX, YN, { d: 0.4 });
      out += tag(CX, YN + 480, 250, 1110, 'なかぼう', k0, { col: UM.shaftD, size: 38 });
      out += tag(CX + G.tipX * 0.8, YN + (G.tipY - YN) * 0.8, 820, 450, 'おやぼね（ながい ほね）', k0, { col: UM.rib, size: 36 });
      out += tag(CX + 30, G.yR - 20, 800, 930, 'したろくろ（うごく つつ）', k2, { col: UM.run, size: 36 });
      out += tag(CX - G.jX * 0.5, (G.jY + G.yR - 4 * S) / 2, 290, 960, 'うけぼね（みじかい ほね）', k3, { col: UM.str, size: 36 });
      const sO = win(t, c0 + 0.8, c1 - 0.2, 0.3);
      out += g(arrow2(CX - 70, G.yR - 30, CX - 70, G.yR - 110, UM.run, 9) + arrow2(CX - 70, G.yR + 10, CX - 70, G.yR + 90, UM.run, 9), { o: sO });
      const jO = prog(t, cueF(1, 0.62), 0.3);
      if (jO > 0) out += `<circle cx="${CX - G.jX}" cy="${G.jY}" r="${26 + 5 * Math.sin(t * 6)}" fill="none" stroke="${C.ink}" stroke-width="6" opacity="${jO}"/>` + `<circle cx="${CX + G.jX}" cy="${G.jY}" r="${26 + 5 * Math.sin(t * 6)}" fill="none" stroke="${C.ink}" stroke-width="6" opacity="${jO}"/>`;
      out += pop(lab(0, 0, 'おやぼねの とちゅうに つながる', 1, { col: C.ink, size: 36 }), t, cueF(1, 0.62) + 0.2, 540, 1190);
      return out;
    },
    // 3. したろくろを おしあげると、うけぼねが おきあがって、おやぼねを そとへ おす
    push(t) {
      const c0 = cue(0), c1 = cue(1), CX = 540, YN = 500, S = 4.6;
      let out = BG('#f3f7fb', '#e6eef5');
      const open = eio(prog(t, 0.4, 4.0)), th = lerp(TH0, TH1, open), G = ugeo(YN, th, S);
      out += umb(CX, YN, th, S, { cloth: 0.35, pins: true });
      const hO = win(t, 0.2, cueE(0) + 0.6, 0.3);
      out += g(upArrow(CX - 110, G.yR + 70, 130) + `<rect x="${CX + 34}" y="${G.yR - 44}" width="130" height="52" rx="26" fill="${UM.skin}" stroke="${UM.skinLn}" stroke-width="5"/>`, { o: hO });
      out += lab(540, 1190, 'したろくろを おしあげる', win(t, 0.2, cueF(0, 0.3), 0.3), { col: UM.run, size: 42 });
      const pO = win(t, cueF(0, 0.3), 99, 0.3);
      out += g(lab(0, 0, 'うけぼねが おきあがる', 1, { col: UM.str, size: 42 }), { x: 540, y: 1190, o: pO });
      const p2 = prog(t, cueF(0, 0.6), 0.3);
      out += g(lab(0, 0, 'おやぼねを そとへ おす', 1, { col: UM.rib, size: 42 }), { x: 540, y: 440, o: p2 });
      [-1, 1].forEach(d => { out += g(arrow2(CX + d * (G.jX + 26), G.jY - 14, CX + d * (G.jX + 96), G.jY - 46, UM.rib, 11), { o: p2 * (0.6 + 0.4 * Math.sin(t * 7)) }); });
      out += kidShow('B', t, 960, 1262, { s: 0.42, start: c1 - 0.7, n: 0, side: 'left' });
      return out;
    },
    // 4. うけぼねは ぜんぶ、おなじ 1つの したろくろに ついている → 1かい おすと ぜんぶ おきあがる
    all(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = BG('#f3f7fb', '#e6eef5');
      let k = 1;
      if (t > c1 + 0.6 && t < cueE(1) + 0.8) { const u = clamp((t - (c1 + 0.6)) / (cueE(1) + 0.2 - c1)); k = 0.12 + 0.88 * (0.5 + 0.5 * Math.cos(u * Math.PI * 4)); }
      const th = lerp(TH0, TH1, k), BX = 540, BY = 760, R = 290;
      out += umbBottom(BX, BY, th, R, { cloth: 0.55, pulse: t > c1 ? ((t - c1) * 0.9) % 1.6 : 0 });
      out += pop(badge('したから みあげた かさ', { fill: C.ink, size: 40 }), t, 0.2, 540, 440);
      const j = [BX + Math.cos(rad(-22.5)) * R * 0.42 * 0.7 * (Math.sin(rad(th)) / Math.sin(rad(TH1))), BY + Math.sin(rad(-22.5)) * R * 0.42 * 0.7 * (Math.sin(rad(th)) / Math.sin(rad(TH1)))];
      out += tag(j[0], j[1], 760, 1100, 'うけぼねは ほねの かずだけ', win(t, c0 + 0.8, c1 - 0.1, 0.3), { col: UM.str, size: 40 });
      out += tag(BX, BY, 330, 1180, 'したろくろは 1つ', win(t, cueF(0, 0.55), c1 - 0.1, 0.3), { col: UM.run, size: 40 });
      out += pop(lab(0, 0, '1かい おすと ぜんぶ おきあがる', 1, { col: UM.run, size: 42 }), t, c1 + 0.4, 540, 1150);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 460);
    out += g(BIG('みじかい ほねが ぜんぶ', 70), { x: 540, y: 590, o: prog(t, 0.3, 0.3) });
    out += g(BIG('おなじ つつに', 88, C.red), { x: 540, y: 710, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += g(BIG('つながっている！', 88, C.red), { x: 540, y: 820, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(umb(0, 0, lerp(TH0, TH1, eio(prog(t, 1.0, 1.0))), 1.3, { cloth: 0.6, pins: true }), t, 0.6, 540, 900);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1180);
    return out;
  },
};
})();
