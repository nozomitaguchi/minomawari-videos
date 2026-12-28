// とけいの はり ショート：縦の画面（1080×1920）用に描いた場面。道具（もじばん・すいしょうのフォーク・でんち・かいろ・じしゃくのモーター・カチッ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const head = (str, t, st, en, col, size = 46) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const roomV = () => `<rect width="${W}" height="1920" fill="${CK.wall}"/>` + [...Array(8)].map((_, i) => `<rect x="${i * 150 - 20}" y="0" width="56" height="1150" fill="${CK.wallD}" opacity="0.5"/>`).join('') + `<rect x="0" y="1150" width="${W}" height="770" fill="${CK.floor}"/><rect x="0" y="1138" width="${W}" height="14" fill="#c7a373"/>`;

window.SHORT = {
  words: ['水晶', 'ふるえ', '3万2768回', '半分', '1秒に1回', '磁石', '半回転', 'カチッ', '同じ速さ'],
  capMax: 11,
  override: {
    // 1. かべの時計の秒針がカチッ、カチッ。どうして同じ速さで進める？
    hook(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = roomV();
      out += g(clockFace(250, { sec: 6 * tickEase(t), min: 50, hr: 305 }), { x: 540, y: 720 });
      if (t > c0 + 0.2 && t < c1 - 0.2) { const n = Math.floor(t), fr = t - n; out += kachi(n % 2 ? 930 : 150, 560, fr, 'カチッ', { size: 64 }); }
      out += kidShow('S', t, 220, 1250, { s: 0.55, start: 0.1, n: 0, look: [6, -8], bubble: false });
      out += kidShow('B', t, 860, 1250, { s: 0.55, start: 0.3, n: 1, look: [-6, -8], bubble: false });
      out += head('どうして おなじ はやさ？', t, c1 + 0.4, 1e9, C.redUi, 50);
      out += pop(bigQ(150), t, cueF(1, 0.5), 540, 1110);
      return out;
    },
    // 2. いまの電池の時計は水晶のふるえを数える → 電気を流すとブルブル → 1秒間に3万2768回
    quartz(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), FX = 640, FY = 1080, H = 400;
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const vib = prog(t, cueF(1, 0.3), 0.6), aO = 1 - prog(t, c2 - 0.4, 0.4);
      out += g(`<path d="M 250 560 L ${FX - 90} ${FY - H} M 250 680 L ${FX - 90} ${FY}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`, { o: prog(t, c0 + 0.6, 0.4) * aO });
      out += g(wristwatch(t, 62), { x: 190, y: 620, o: prog(t, 0.2, 0.3) * aO });
      out += g(ctext(190, 800, 'うでどけい', { size: 34, w: 900, fill: C.muted }), { o: prog(t, 0.5, 0.3) * aO });
      out += pop(fork(H, t * 40, 16 * vib, { w: 170 }), t, c0 + 0.5, FX, FY, { d: 0.5 });
      out += tag(FX + 60, FY - 300, 920, 700, 'すいしょう', prog(t, c0 + 1.2, 0.3), { size: 46, col: CK.quartzD });
      out += head('すいしょうの ふるえを かぞえる', t, c0 + 1.6, c1 - 0.1, CK.quartzD, 42);
      // でんきを ながすと ふるえる
      const eO = prog(t, c1 - 0.2, 0.4);
      if (eO > 0) {
        const BX = 240, BY = 1160, bs = 0.8;
        const W1 = [[BX + 106 * bs, BY], [FX - 60, BY], [FX - 60, FY]], W2 = [[FX + 60, FY], [FX + 60, BY + 70], [BX - 110, BY + 70], [BX - 110, BY], [BX - 100 * bs, BY]];
        let e = wire(W1) + wire(W2) + g(battery(), { x: BX, y: BY, s: bs });
        const fl = prog(t, cueF(1, 0.1), 0.4);
        for (let i = 0; i < 4; i++) { const p = alongPts(W1, t * 0.9 + i / 4); e += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${CK.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
        for (let i = 0; i < 6; i++) { const p = alongPts(W2, t * 0.3 + i / 6); e += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="11" fill="${CK.elec}" stroke="#fff" stroke-width="3" opacity="${fl}"/>`; }
        out += g(e, { o: eO });
        if (vib > 0) {
          const bz = (x, y, r, ph) => g(ctext(0, 0, 'ブルブル', { size: 56, w: 900, fill: CK.quartzD, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: x + Math.sin(t * 31 + ph) * 5, y: y + Math.cos(t * 27 + ph) * 4, o: vib, r });
          out += bz(300, 900, -8, 0) + bz(900, 900, 8, 1);
        }
        out += head('でんきを ながすと ふるえる', t, cueF(1, 0.2), c2 - 0.1, CK.quartzD, 44);
      }
      // 1びょうかんに 32768かい
      let m = card(820, 200) + ctext(-190, -54, '1びょうかんに', { size: 46, w: 900 }) + ctext(-40, 34, '32768', { size: 116, w: 900, fill: CK.quartzD, ls: 0.02 }) + text(190, 46, 'かい', { size: 60, w: 900, anchor: 'start' });
      m += g(ctext(200, -54, '（3まん 2768）', { size: 36, w: 900, fill: C.muted }), { o: prog(t, cueF(2, 0.6), 0.3) });
      out += pop(m, t, cueF(2, 0.3), 540, 525);
      return out;
    },
    // 3. 回路がふるえの数を半分、また半分 → 4、2、1 → 15回わると1秒に1回の合図
    divide(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const T = HALF.map((_, i) => i < 3 ? cueF(0, [0.15, 0.5, 0.78][i]) : i < 13 ? lerp(cueE(0) + 0.2, cueF(1, 0.42), (i - 3) / 9) : cueF(1, [0.56, 0.74, 0.9][i - 13]));
      const k = Math.max(0, T.filter(x => t >= x).length - 1);
      out += head('はんぶん、また はんぶん…', t, c0 + 0.3, c2 - 0.1, C.accent, 48);
      HALF.forEach((v, i) => {
        const x = 540 + ((i % 4) - 1.5) * 240, y = 570 + Math.floor(i / 4) * 150, last = i === 15, s = String(v);
        const hot = last ? 1 : win(t, T[i], T[i] + (i < 3 ? 1.0 : 0.5), 0.15);
        const fill = last ? CK.sec : CK.quartzL, col = last ? '#fff' : CK.quartzD;
        out += pop(`<rect x="-100" y="-58" width="200" height="116" rx="22" fill="${fill}" filter="url(#shadow)"/>` + (hot > 0 && !last ? `<rect x="-100" y="-58" width="200" height="116" rx="22" fill="none" stroke="${C.ochre}" stroke-width="7" opacity="${f1(hot)}"/>` : '') + ctext(0, 3, s, { size: fit(s, 168, 60, 900), w: 900, fill: col, ls: 0 }), t, T[i], x, y);
        if (i > 0 && i % 4) out += g(`<path d="M -11 -14 L 12 0 L -11 14 Z" fill="${C.ochre}"/>`, { x: x - 120, y, o: prog(t, T[i] - 0.05, 0.2) });
      });
      out += g(icChip(0.6), { x: 140, y: 1170, o: prog(t, c0 + 0.6, 0.3) });
      const cO = prog(t, c0 + 1.0, 0.3);
      out += g(`<rect x="-230" y="-48" width="460" height="96" rx="48" fill="${C.ochreSoft}"/>` + text(-196, 2, 'はんぶんに', { size: 40, w: 900, anchor: 'start', fill: C.ochre }) + ctext(100, 2, String(k), { size: 66, w: 900, fill: C.ochre, ls: 0 }) + text(142, 4, 'かい', { size: 40, w: 900, anchor: 'start', fill: C.ochre }), { x: 580, y: 1170, o: cO });
      out += head('1びょうに 1かいの あいず！', t, c2 + 0.2, 1e9, CK.sec, 48);
      if (t > c2 + 0.6) { const n = Math.floor(t - c2 - 0.6); out += g(`<circle r="${84 + 10 * Math.sin((t - c2) * 6)}" fill="none" stroke="${CK.sec}" stroke-width="8" opacity="0.7"/>`, { x: 540 + 1.5 * 240, y: 570 + 3 * 150 }); out += kachi(930, 1170, t - c2 - 0.6 - n, 'カチッ', { size: 46 }); }
      return out;
    },
    // 4. 合図が来るたびに、モーターの磁石がくるっと半回転 → これがカチッの正体
    motor(t) {
      const c0 = cue(0), c1 = cue(1);
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const times = [...Array(30)].map((_, i) => c0 + 1.4 + i), nP = times.filter(P => t >= P).length, last = nP ? times[nP - 1] : -9;
      const turn = nP ? nP - 1 + eio(clamp((t - last - 0.12) / 0.4)) : 0, ang = 180 * turn;
      const on = nP ? Math.max(0.12, 1 - prog(t, last + 0.55, 0.3)) : 0, topN = nP % 2 === 1;
      const MX = 720, MY = 760, MS = 0.95;
      const wx = MX - 356 * MS, wy = MY + 60 * MS;
      out += pulseLine(-20, wx, wy, t, times, { speed: 300 }) + wire([[-20, MY - 60 * MS], [wx, MY - 60 * MS]], CK.elec, 8);
      out += g(ctext(0, 0, 'あいず', { size: 40, w: 900, fill: '#b98a00' }), { x: 120, y: MY - 120, o: prog(t, c0 + 0.3, 0.3) });
      out += g(motor(ang, topN, on), { x: MX, y: MY, s: MS });
      const ar = prog(t, cueF(0, 0.6), 0.3);
      out += g(`<path d="M 126 -40 A 132 132 0 0 1 40 126" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/><path d="M 40 126 l 30 -4 l -14 -28 Z" fill="${C.ink}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`, { x: MX, y: MY, o: ar, s: MS });
      out += tag(MX + 60, MY - 50, 900, 560, 'じしゃく', prog(t, cueF(0, 0.4), 0.3), { size: 44, col: CK.sec });
      out += head('くるっと はんかいてん', t, cueF(0, 0.6), c1 - 0.1, C.ink, 48);
      // とけいの びょうしんが ひとめもり
      const CX = 300, CY = 1110, R = 140, sa = 6 * turn;
      out += g(clockFace(R, { sec: sa, min: 50, hr: 305, nums: false }), { x: CX, y: CY, o: prog(t, 0.3, 0.4) });
      out += g(arrow2(MX - 120, MY + 230, CX + 170, CY - 40, C.ochre, 12), { o: prog(t, cueF(0, 0.8), 0.3) });
      if (nP && t - last < 0.7) out += kachi(CX + 330, CY, t - last - 0.1, 'カチッ', { size: 60, life: 0.6 });
      out += head('これが「カチッ」！', t, c1 + 0.2, 1e9, CK.sec, 54);
      return out;
    },
  },
  outro(t) {
    let out = roomV();
    const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 490);
    out += g(big('すいしょうの ふるえを', 78, C.ink), { x: 540, y: 640, o: prog(t, 0.3, 0.3) });
    out += g(big('かぞえていた！', 90, CK.quartzD), { x: 540, y: 780, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 920);
    out += pop(clockFace(110, { sec: 6 * tickEase(t), min: 50, hr: 305, nums: false }), t, 0.9, 540, 1100);
    return out;
  },
};
})();
