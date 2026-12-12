// 海の水 ショート：縦の画面（1080×1920）用に描いた場面。道具（山・川・海の断面、塩のつぶ）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, S = 0.675, Y0 = 530;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
// 本編の断面（1920×1080）を ちぢめて まん中に置く。上は空、下は海の底の色で うめる
const P = (x, y) => [x * S, Y0 + y * S];
const landV = (t, o = {}) => `<rect width="${W}" height="${Y0 + 10}" fill="#9fd3f3"/><rect y="${Y0 + 1070 * S}" width="${W}" height="${1920 - Y0 - 1070 * S}" fill="${SEA.floor}"/>` + `<g transform="translate(0 ${Y0}) scale(${S})">${land(t, o)}</g>`;
const tagV = (t, st, x, y, str, col, pt, o = {}) => tagAt(t, st, x, y, str, col, pt[0], pt[1], o);

window.SHORT = {
  words: ['しょっぱい', '川の水', '雨', '岩', 'とかします', '川にのって', '海へ', '塩を集めます', '水だけ', '蒸発', '海にのこります'],
  capMax: 11,
  override: {
    // 1. 海の水はしょっぱい。川の水も、雨も、しょっぱくない。どうして？
    hook(t) {
      const c1 = cue(1), c2 = cue(2), c4 = cue(4);
      let out = landV(t, { cloudX: 330, cloudY: 130, cloudO: prog(t, c2 - 0.3, 0.6), rain: prog(t, c2, 0.5) });
      out += tagV(t, 0.9, 800, 470, 'うみ：しょっぱい', C.redUi, P(1450, 640), { size: 44, end: c2 + 0.4 });
      out += tagV(t, c1 + 0.6, 300, 1215, 'かわ：しょっぱくない', C.blueUi, P(800, 500), { size: 42 });
      out += pop(badge('あめも しょっぱくない', { fill: C.blueUi, size: 42, pad: 36 }), t, c2 + 0.8, 640, 470, { end: c4 + 0.1 });
      out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), t, c4 + 0.3, 330, 520);
      out += kidShow('S', t, 870, 1255, { s: 0.48, start: cue(3) - 0.9, n: 0, look: [-8, -6] });
      return out;
    },
    // 2. 雨には空気のガスが少しとけている。雨が山の岩を少しずつとかす。とけたものは川で海へ
    rock(t) {
      const c1 = cue(1), c3 = cue(3);
      const sd = lerp(0, 14, prog(t, c3 + 1.0, 3.5));
      let out = landV(t, { cloudX: 330, cloudY: 120, cloudO: 1, rain: 1, riverDots: prog(t, c3 + 0.2, 0.6), seaDots: sd });
      // とけ出すつぶ（山の上）
      if (t > c1 + 0.8) for (let i = 0; i < 6; i++) {
        const age = t - c1 - 0.8 - i * 0.4; if (age < 0) continue;
        const f = (age * 0.25) % 1, x = lerp(120 + i * 50, 450, f), y = lerp(yOn(GP, 120 + i * 50), 290, f);
        out += saltDot(...P(x, y - 6), 6, clamp(age * 3) * (1 - f));
      }
      out += pop(badge('あめには くうきの ガスが すこし', { fill: '#6f629c', size: 40, pad: 34 }), t, 0.6, 540, 470, { end: c1 + 0.1 });
      out += pop(badge('いわを すこしずつ とかす', { fill: C.ink, size: 44, pad: 38 }), t, c1 + 0.8, 540, 470, { end: c3 + 0.1 });
      out += pop(badge('かわに のって うみへ', { fill: C.accent, size: 46, pad: 40 }), t, c3 + 0.6, 540, 470);
      out += kidShow('B', t, 880, 1255, { s: 0.48, start: cue(2) - 0.9, n: 0, look: [-8, -6] });
      return out;
    },
    // 3. 川には雨の新しい水。海はすべての川から塩を集め、水だけが空へ。塩は海にのこる
    evap(t) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3);
      const sd = lerp(14, 44, eio(prog(t, c1 + 0.3, c2 - c1)));
      let out = landV(t, { cloudX: 330, cloudY: 120, cloudO: 1 - prog(t, c1, 0.5), rain: 1 - prog(t, c1, 0.5), riverDots: 1, seaDots: sd, flash: win(t, c3, cueE(3) + 0.3, 0.3) });
      out += pop(badge('かわには あたらしい あめの みず', { fill: C.blueUi, size: 40, pad: 34 }), t, 0.5, 540, 470, { end: c1 + 0.1 });
      out += pop(badge('すべての かわから しおが あつまる', { fill: C.accent, size: 40, pad: 34 }), t, c1 + 0.5, 540, 470, { end: c2 + 0.1 });
      const eO = win(t, c2 + 0.2, c3 + 3.0, 0.5);
      if (eO > 0) {
        [770, 880, 990].forEach((x, i) => {
          const base = Y0 + 562 * S - 6, k = eo(prog(t, c2 + 0.5 + i * 0.3, 1.4)), y1 = lerp(base, base - 240, k);
          let d = `M ${x} ${base}`; for (let y = base; y > y1; y -= 8) d += ` L ${(x + Math.sin((base - y) / 26 + t * 2.4) * 12).toFixed(1)} ${y.toFixed(1)}`;
          const xe = x + Math.sin((base - y1) / 26 + t * 2.4) * 12;
          out += `<g opacity="${eO}"><path d="${d}" fill="none" stroke="#6fb9ea" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M ${xe} ${y1 - 24} L ${xe - 20} ${y1 + 4} L ${xe + 20} ${y1 + 4} Z" fill="#6fb9ea"/></g>`;
        });
        out += pop(badge('みずだけ そらへ（じょうはつ）', { fill: C.blueUi, size: 42, pad: 36 }), t, c2 + 1.6, 540, 470);
      }
      out += pop(badge('しおは うみに のこる', { fill: C.ochre, size: 46, pad: 40 }), t, c3 + 0.3, 700, 1215);
      out += kidShow('K', t, 150, 1255, { s: 0.48, start: cue(4) - 0.9, n: 0, look: [8, -6] });
      return out;
    },
  },
  outro(t) {
    let out = landV(t, { cloudO: 0, riverDots: 1, seaDots: 44 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.35"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 500);
    out += g(big('いわの しおを かわが はこび', 62), { x: 540, y: 680, o: prog(t, 0.3, 0.3) });
    out += g(big('みずだけ そらへ でていく！', 68, '#ffd21f'), { x: 540, y: 820, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
