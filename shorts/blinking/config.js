// まばたき ショート：縦の画面（1080×1920）用に描いた場面。道具（め・かお・なみだの まく・ワイパー）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
// め の カード（まん中が 0,0 の まわりに かく。g で うごかす）
const E = { W: 980, H: 560, ey: 30, w: 340, h: 140 };
const eye = (close, o) => eyeCard(0, 0, E.W, E.H, 0, E.ey, E.w, E.h, close, o);
const ePt = (dx, dy) => [dx * E.w, E.ey + dy * E.h];
const EX = 540, EY = 820;
const roomV = () => `<rect width="${W}" height="1920" fill="${BL.wall}"/><rect x="0" y="1100" width="${W}" height="820" fill="${BL.floor}"/><rect x="0" y="1100" width="${W}" height="10" fill="#d9c4a0"/>` +
  `<rect x="700" y="420" width="300" height="230" rx="12" fill="#dff1fa" stroke="#c9a76a" stroke-width="14"/><line x1="850" y1="420" x2="850" y2="650" stroke="#c9a76a" stroke-width="8"/>` + cloud(780, 530, 0.34) + cloud(930, 580, 0.26);

window.SHORT = {
  words: ['ぱちっ', 'まばたき', 'なみだの膜', 'うすく', 'かわいた点', 'まぶた', 'なみだ', '広げます', 'ぴかぴか', 'ワイパー'],
  capMax: 11,
  override: {
    // 1. ぱちっ、ぱちっ。ひとは なんかいも まばたき。どうして？
    hook(t) {
      let out = roomV();
      const c0 = cue(0), c2 = cue(2);
      const times = [c0 + 0.25, c0 + 1.05].concat(every(c0 + 3.6, 2.7));
      const cl = blinkK(t, times, 0.1, 0.07, 0.22);
      const FX = 480, FY = 780, R = 230;
      out += g(shoulders(R, '#7fa3c9') + bface(t, { r: R, close: cl, hair: 'short', look: [2, 0] }), { x: FX, y: FY });
      times.forEach((b, i) => {
        const o = win(t, b, b + 0.8, 0.12); if (o <= 0) return;
        const sd = i % 2 ? 1 : -1, k = eo(prog(t, b, 0.3));
        out += g(ctext(0, 0, 'ぱちっ', { size: 64, w: 900, fill: BL.tearDk }), { x: FX + sd * 300, y: FY - 300 - k * 30, o, r: sd * 10, s: lerp(0.7, 1, k) });
        [[-1, -0.3], [0, -1], [1, -0.3]].forEach(([ax, ay]) => { out += `<line x1="${FX + sd * 84 + ax * 72}" y1="${FY + 16 + ay * 58}" x2="${FX + sd * 84 + ax * (72 + 24 * k)}" y2="${FY + 16 + ay * (58 + 24 * k)}" stroke="${BL.tearDk}" stroke-width="7" stroke-linecap="round" opacity="${o * 0.8}"/>`; });
      });
      out += kidShow('B', t, 120, 1250, { s: 0.45, start: c0 + 1.4, n: 0, look: [8, -2], side: 'right', size: 38 });
      out += kidShow('S', t, 960, 1250, { s: 0.45, start: c0 + 2.0, n: 1, bubble: false, look: [-8, -2] });
      out += pop(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), t, cueF(2, 0.5), 860, 860);
      return out;
    },
    // 2. めの ひょうめんは なみだの まく。あけた ままだと うすく なり、きれて かわいた てんが できる
    film(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const thin = eio(prog(t, c1 + 0.6, Math.max(2.5, cueE(1) - c1 - 0.6))), brk = prog(t, c2 + 0.4, 1.6);
      const film = lerp(lerp(1, 0.38, thin), 0.1, brk);
      const dry = DRY.map((_, i) => prog(t, c2 + 0.8 + i * 0.5, 0.45));
      const look = [Math.sin(t * 0.7) * 10, Math.sin(t * 0.5 + 1) * 3];
      out += g(eye(0, { film, dry, look }), { x: EX, y: EY });
      const [fx, fy] = ePt(-0.52, 0.3);
      out += tag(EX + fx, EY + fy, 300, 1190, 'なみだの まく', win(t, c0 + 1.2, c1 + 1.2, 0.3), { col: BL.tearDk, size: 46 });
      out += lab(540, 1190, 'だんだん うすく なる', win(t, c1 + 1.8, c2 + 0.4, 0.3), { col: C.blueUi, size: 46 });
      const [dx, dy] = ePt(DRY[2][0], DRY[2][1] + 0.1);
      out += tag(EX + dx, EY + dy, 640, 1190, 'かわいた てん', prog(t, c2 + 2.4, 0.3), { col: BL.dryLn, size: 46 });
      const sw = prog(t, c1 + 0.2, 0.4);
      if (sw > 0) {
        out += g(stopwatch(52, (t - c1 - 0.2) * 50), { x: 860, y: 462, o: sw, s: lerp(0.8, 1, eo(sw)) });
        out += lab(450, 462, 'めを あけた まま…', sw, { size: 44 });
      }
      return out;
    },
    // 3. ぱちっ。まぶたが なみだを もういちど ひろげる。ぴかぴか。まぶたは ワイパー
    wiper(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const tC = c0 + 0.5, dn = 0.3, tO = c1 + 1.0, upD = 1.5;
      let close = t < tO ? prog(t, tC, dn) : 1 - eio(prog(t, tO, upD));
      close = Math.max(close, blinkK(t, every(c3 + 0.9, 2.4), 0.12, 0.06, 0.28));
      const fresh = t >= tC + dn;
      const look = [Math.sin(t * 0.7) * 10, Math.sin(t * 0.5 + 1) * 3];
      const mv = eio(prog(t, c3 - 0.1, 0.7));
      const ex = lerp(EX, 540, mv), ey = lerp(EY, 640, mv), es = lerp(1, 0.6, mv);
      let e = eye(close, { film: fresh ? 1 : 0.1, dry: DRY.map(() => (fresh ? 0 : 1)), wet: close > 0.03 ? 1 : 0, look });
      const sp0 = c2 + 0.6, spO = win(t, sp0, c3 + 0.4, 0.3);
      if (spO > 0) [[-1.12, -0.5, 44], [1.1, -0.62, 54], [1.16, 0.5, 36], [-1.0, 0.78, 40], [0.2, -1.3, 34], [-0.42, 1.16, 30]].forEach(([dx, dy, r], i) => {
        const [x, y] = ePt(dx, dy), k = back(prog(t, sp0 + i * 0.16, 0.4)), tw2 = 0.75 + 0.25 * Math.sin(t * 7 + i * 1.7);
        e += sparkle(x, y, r * Math.max(k, 0.001) * tw2, spO);
      });
      out += g(e, { x: ex, y: ey, s: es });
      out += burst(820, 470, 'ぱちっ', t, tC + 0.05, { col: BL.tearDk, size: 64, end: c1 + 0.7, fill: '#eef7ff', r: 6 });
      const [mx, my] = ePt(-0.33, 0.07);
      out += tag(EX + mx, EY + my, 300, 1190, 'まぶた', win(t, tC + 0.7, tO + 0.4, 0.3), { col: BL.eyeLn, size: 46 });
      out += lab(540, 1190, 'なみだが もういちど ひろがる', win(t, tO + 0.6, c2 + 0.6, 0.3), { col: BL.tearDk, size: 46 });
      out += lab(540, 1190, 'めは また ぴかぴか', win(t, c2 + 1.6, c3 - 0.1, 0.3), { col: BL.tearDk, size: 46 });
      out += lab(540, 432, 'まぶた ＝ なみだを ぬりなおす ワイパー', prog(t, c3 + 1.6, 0.3), { col: BL.tearDk, size: 42 });
      const wO = prog(t, c3 + 0.2, 0.35);
      if (wO > 0) out += g(card(470, 330) + g(windshield(t - c3, 330, 170), { y: -52 }) + ctext(0, 130, 'くるまの ワイパー', { size: 36, w: 900, fill: C.ink }), { x: 350, y: 1060, o: wO, s: lerp(0.9, 1, eo(wO)) });
      out += kidShow('S', t, 870, 1250, { s: 0.45, start: c3 + 1.2, n: 0, bubble: false, look: [-6, -4] });
      out += talkBubble('S', 770, 840, 862, 1030, 38);
      return out;
    },
  },
  outro(t) {
    let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>` + g(eye(0, { film: 1 }), { x: 540, y: 820 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'まぶたが なみだを', { size: 62, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'ぬりなおす！', { size: 100, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 770, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('めには さわらないでね', { fill: C.red, size: 36 }), t, 1.0, 540, 1130);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
