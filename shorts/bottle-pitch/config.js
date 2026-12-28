// びんの音 ショート：縦の画面（1080×1920）用に描いた場面。道具（びん・スプーン・風・空気のつぶ・波）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, cueF = (k, f) => lerp(cue(k), cueE(k), f);
const XV = [300, 780], BYV = 1130, SV = 0.95, LVV = [0.25, 0.75], TOPV = BYV - 486 * SV;
const head = (str, t, st, en, col, size = 44) => pop(badge(str, { fill: col, size }), t, st, 540, 450, { end: en });
const big = (str, size, fill) => text(0, 0, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${size * 0.2}" paint-order="stroke" stroke-linejoin="round"` });
const roomV = () => `<rect width="${W}" height="1920" fill="${BT.wall}"/><rect y="${BYV - 10}" width="${W}" height="${1930 - BYV}" fill="${BT.table}"/><rect y="${BYV - 10}" width="${W}" height="14" fill="${BT.tableD}"/>`;
const over = (str, col, t, st, i, en = 1e9, size = 40) => pop(badge(str, { fill: col, size }), t, st, XV[i], 575, { end: en });
// たたいた時刻 [秒, びん]
const ring = (t, taps, i) => { let w = 0, k = 0; taps.forEach(([tt, b]) => { if (b !== i) return; if (t >= tt) w += Math.exp(-(t - tt) * 1.5); k = Math.max(k, t < tt ? eo(prog(t, tt - 0.28, 0.28)) : 1 - eo(prog(t, tt, 0.4))); }); return [Math.min(1, w), k]; };

window.SHORT = {
  words: ['ガラスのびん', '2本', '水が少し', '水がたっぷり', '高い音', '木のスプーン', '少ない', 'ふるえにくく', '低い音', 'フーッ', '水の多い', 'ぎゃく', '空気', '速くふるえて'],
  capMax: 11,
  override: {
    // 1. 同じ形のびんが2本 → 水が少しと、たっぷり → 高い音はどっち？
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), mid = cueF(1, 0.5);
      let out = roomV();
      const lv = [0.25 * eio(prog(t, c1 + 0.3, 1.6)), 0.75 * eio(prog(t, mid, 2.2))];
      XV.forEach((x, i) => { out += pop(g(bottle(lv[i]), { s: SV }), t, c0 + 0.4 + i * 0.5, x, BYV); });
      out += over('みずが すこし', C.blueUi, t, c1 + 0.9, 0, 1e9);
      out += over('みずが たっぷり', BT.waterD, t, mid + 0.9, 1, 1e9);
      XV.forEach((x, i) => { out += pop(`<circle r="44" fill="${C.ochre}"/>` + text(0, 4, '？', { size: 58, w: 900, fill: '#fff' }), t, c2 + 1.0 + i * 0.5, x + 120, 700); });
      out += kidShow('B', t, 540, 1200, { s: 0.42, start: c2 + 0.6, n: 0, bubble: false, look: [0, -6], enter: 'pop' });
      out += head('おなじ かたちの びんが 2ほん', t, c0 + 0.3, c1 - 0.1, BT.line, 44);
      out += head('みずが すこしと、たっぷり', t, c1 + 0.2, c2 - 0.1, BT.waterD, 46);
      out += head('たかい おとが でるのは どっち？', t, c2 + 0.2, 1e9, C.redUi, 42);
      return out;
    },
    // 2. 木のスプーンでコツン → 高いのは水が少ないほう → 水が多いとガラスがふるえにくい → 低い音
    tap(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const taps = [[c0 + 2.0, 0], [c0 + 3.0, 1], [c1 + 0.6, 0], [c1 + 2.2, 1], [c2 + 0.9, 1], [c2 + 3.6, 1]], F = [58, 24];
      let out = roomV();
      const gH = prog(t, c2 + 0.3, 0.4);
      XV.forEach((x, i) => {
        const [w, k] = ring(t, taps, i);
        out += g(bottle(LVV[i], { glassHi: i === 1 ? gH : 0, waterHi: i === 1 ? gH : 0, wob: 0.022 * w * Math.sin(t * F[i]) }), { x, y: BYV, s: SV });
        const dir = i === 0 ? -1 : 1, hx = x + dir * (100 * SV + 34);
        out += pop(g(spoon(), { x: dir * 70 * (1 - k), r: dir * 10 * (1 - k) }), t, c0 + 0.3 + i * 0.2, hx, BYV - 190 * SV);
        taps.forEach(([tt, b]) => {
          if (b !== i) return;
          const o = win(t, tt, tt + 0.8, 0.15);
          if (o > 0) out += g(text(0, 0, 'コツン', { size: 50, w: 900, fill: i === 0 ? BT.hi : BT.lo }), { x: x + dir * 140, y: 680 - prog(t, tt, 0.8) * 20, o }) + g(rings(t, tt, i === 0 ? BT.hi : BT.lo, 30, 2), { x: hx - dir * 34, y: BYV - 190 * SV });
        });
      });
      out += over('みずが すこし', C.blueUi, t, c0 + 0.5, 0, c1 + 0.5);
      out += over('みずが たっぷり', BT.waterD, t, c0 + 0.8, 1, c1 + 2.0);
      out += over('♪ たかい おと', BT.hi, t, c1 + 0.8, 0, 1e9, 44);
      out += over('♪ ひくい おと', BT.lo, t, c1 + 2.4, 1, 1e9, 44);
      const wv = prog(t, cueF(2, 0.55), 0.4);
      if (wv > 0) out += g(wavePanel(9, t, BT.hi, 14), { x: XV[0], y: 1215, o: wv }) + g(wavePanel(3.5, t, BT.lo, 6), { x: XV[1], y: 1215, o: wv });
      out += head('きの スプーンで コツン', t, c0 + 0.3, c1 - 0.1, BT.woodD, 46);
      out += head('たかいのは みずが すこしの ほう', t, c1 + 0.2, c2 - 0.1, BT.hi, 42);
      out += head('みずが おおいと ガラスが ふるえにくい', t, c2 + 0.2, cueF(2, 0.55), C.accent, 38);
      out += head('だから ひくい おとに なる', t, cueF(2, 0.55) + 0.05, 1e9, BT.lo, 44);
      return out;
    },
    // 3. 口を横からフーッ → 高いのは水の多いほう。さっきとぎゃく
    blow(t) {
      const c0 = cue(0), c1 = cue(1), b0 = [c0 + 2.0, c0 + 3.2];
      let out = roomV();
      XV.forEach((x, i) => {
        out += g(bottle(LVV[i]), { x, y: BYV, s: SV });
        const wO = win(t, b0[i], b0[i] + 1.6, 0.3) + win(t, i === 0 ? c1 + 2.4 : c1 + 0.3, (i === 0 ? c1 + 2.4 : c1 + 0.3) + 1.6, 0.3);
        if (wO > 0) out += g(blowWind(t, Math.min(1, wO)), { x, y: TOPV - 16, s: 0.8 }) + g(text(0, 0, 'フーッ', { size: 42, w: 900, fill: '#5f8fb5' }), { x: x - 80, y: TOPV - 80, o: Math.min(1, wO) });
        [b0[i], i === 0 ? c1 + 2.4 : c1 + 0.3].forEach(tt => {
          const o = win(t, tt + 0.2, tt + 1.5, 0.2);
          if (o > 0) out += g(text(0, 0, 'ボー', { size: 54, w: 900, fill: i === 0 ? BT.lo : BT.hi }), { x: x + 130, y: TOPV + 90 - prog(t, tt, 1.5) * 20, o }) + g(rings(t, tt + 0.2, i === 0 ? BT.lo : BT.hi, 30, 2), { x, y: TOPV - 10 });
        });
      });
      out += over('♪ たかい おと', BT.hi, t, c1 + 0.8, 1, 1e9, 44);
      out += over('♪ ひくい おと', BT.lo, t, c1 + 2.8, 0, 1e9, 44);
      out += kidShow('S', t, 540, 1200, { s: 0.42, start: cueF(1, 0.6), n: 0, bubble: false, enter: 'pop', act: 'jump' });
      out += head('びんの くちを よこから フーッ', t, c0 + 0.3, c1 - 0.1, '#5f8fb5', 44);
      out += head('たかいのは みずが おおい ほう', t, c1 + 0.2, cueF(1, 0.6), BT.hi, 42);
      out += head('さっきと ぎゃく！', t, cueF(1, 0.6) + 0.05, 1e9, C.ochre, 52);
      return out;
    },
    // 4. ふるえているのは中の空気 → 水が多いと空気が少ない → 空気が少ないと速くふるえて高い音
    air(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), F = [16, 44];
      let out = roomV();
      const aH = prog(t, c0 + 0.4, 0.5);
      XV.forEach((x, i) => {
        let inner = bottle(LVV[i], { airHi: aH * 0.8 });
        if (aH > 0) inner += airDots(LVV[i], t, F[i], aH);
        out += g(inner, { x, y: BYV, s: SV });
      });
      const br = prog(t, c1 + 0.3, 0.4);
      if (br > 0) XV.forEach((x, i) => {
        const dir = i === 0 ? -1 : 1, bx = x + dir * (100 * SV + 30), y1 = BYV - 462 * SV, y2 = BYV - LVV[i] * 300 * SV - 6;
        out += g(`<path d="M ${bx - dir * 16} ${y1} L ${bx} ${y1} L ${bx} ${y2} L ${bx - dir * 16} ${y2}" fill="none" stroke="#d98a00" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: br });
      });
      out += over('くうきが おおい', '#d98a00', t, c1 + 0.6, 0, 1e9, 38);
      out += over('くうきが すくない', '#d98a00', t, c1 + 2.0, 1, 1e9, 38);
      const wv = prog(t, c2 + 0.3, 0.4);
      if (wv > 0) out += g(wavePanel(3.5, t, BT.lo, 6), { x: XV[0], y: 1215, o: wv }) + g(wavePanel(9, t, BT.hi, 14), { x: XV[1], y: 1215, o: wv });
      out += head('ふるえているのは なかの くうき', t, c0 + 0.3, c1 - 0.1, '#d98a00', 42);
      out += head('みずが おおいと くうきが すくない', t, c1 + 0.2, c2 - 0.1, BT.waterD, 40);
      out += head('くうきが すくないと はやく ふるえる', t, c2 + 0.2, cueF(2, 0.6), C.blueUi, 38);
      out += head('だから たかい おと！', t, cueF(2, 0.6) + 0.05, 1e9, BT.hi, 48);
      return out;
    },
  },
  outro(t) {
    let out = roomV();
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'たかい おとが でるのは…', { size: 48, w: 900, fill: C.ink }), { x: 540, y: 590, o: prog(t, 0.2, 0.3) });
    out += g(big('たたくと → すくない ほう', 66, BT.hi), { x: 540, y: 700, o: prog(t, 0.4, 0.3), s: lerp(0.8, 1, back(prog(t, 0.4, 0.45))) });
    out += g(big('ふくと → おおい ほう', 66, BT.lo), { x: 540, y: 810, o: prog(t, 0.8, 0.3), s: lerp(0.8, 1, back(prog(t, 0.8, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.4, 540, 930);
    out += pop(g(bottle(0.25), { s: 0.38 }), t, 1.0, 440, BYV) + pop(g(bottle(0.75), { s: 0.38 }), t, 1.2, 640, BYV);
    return out;
  },
};
})();
