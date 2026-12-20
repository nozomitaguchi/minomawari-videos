// アリの行列 ショート：縦の画面（1080×1920）用に描いた場面。道具（上から見た地面・巣・エサ・アリ・においの道・のぞき窓）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, FS = 0.7, FX = -110, FY = 440;
const field = s => `<rect width="${W}" height="1920" fill="${AN.ground}"/><g transform="translate(${FX} ${FY}) scale(${FS})">${s}</g>`;
const scr = ([x, y]) => [FX + x * FS, FY + y * FS];
const IX = 540, IY = 1080, IR = 165;

window.SHORT = {
  words: ['1本の線', '線なんて', '同じ道', 'におい', 'おなかの先', '道しるべフェロモン', '触角', 'かぎとって', '行列'],
  capMax: 11,
  override: {
    // 1. アリが1本の線のようにならんで歩く。地面に線はないのに
    hook(t) {
      const c0 = cue(0), c2 = cue(2), c3 = cue(3);
      let f = groundBg() + nestTop(NEST[0], NEST[1]) + foodTop(FOOD[0], FOOD[1]) + parade(t + 30, 12, 0.075);
      f += pop(placeTag(0, 0, 'す'), t, c0 + 1.4, NEST[0] + 30, NEST[1] + 112) + pop(placeTag(0, 0, 'エサ'), t, c0 + 2.2, FOOD[0] - 40, FOOD[1] - 100);
      let out = field(f);
      out += pop(badge('じめんに せんは ないのに…', { fill: C.ink, size: 44 }), t, c2 + 0.4, 540, 450, { end: c3 - 0.2 });
      out += kidShow('B', t, 920, 1250, { s: 0.42, start: 0.3, n: 0, side: 'left', size: 40 });
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre, extra: `stroke="${AN.ground}" stroke-width="18" paint-order="stroke"` }), { x: 540, y: 1000, o: win(t, c3 + 0.6, cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. エサを見つけたアリは、巣へ帰る道で、おなかの先から においをつける＝道しるべフェロモン
    find(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2);
      const tr0 = c0 + 0.3, tr1 = c2 + 2.8, kr = lerp(K1, 0.13, prog(t, tr0, tr1 - tr0));
      let f = groundBg() + nestTop(NEST[0], NEST[1]) + foodTop(FOOD[0], FOOD[1]) + placeTag(NEST[0] + 30, NEST[1] + 112, 'す') + placeTag(FOOD[0] - 40, FOOD[1] - 100, 'エサ');
      f += trailPath(PATH, kr, K1, 1, 12 + 3 * Math.sin(t * 5) * prog(t, c2 + 0.6, 0.4));
      f += antOn(PATH, kr, t, { rev: true, carry: true, s: 0.8, walk: kr > 0.131 ? 1 : 0.2 });
      let out = field(f);
      out += pop(badge('すへ かえる みちで、においを つける', { fill: AN.smellDk, size: 40 }), t, c0 + 0.6, 540, 450, { end: c2 + 0.6 });
      const iO = prog(t, c1 + 0.2, 0.4);
      out += inset(IX, IY, IR, gy => {
        const ax = IX - 50, tipX = ax + 89 * 1.3;
        let s = '';
        for (let i = 0; i < 4; i++) { const p = (t * 0.55 + i / 4) % 1; s += smellDrop(tipX + 6 + p * 130, gy + 16, 9, 1); }
        s += antSide(ax, gy + 12, 1.3, t, { flip: true, dab: 0.86 + 0.14 * Math.sin(t * 7), carry: true });
        return s;
      }, iO);
      out += tag(IX + 64, IY + 70, 850, 1220, 'おなかの さき', prog(t, c1 + 1.2, 0.4), { col: AN.smellDk, size: 38 });
      out += pop(badge('みちしるべフェロモン', { fill: AN.smell, size: 54, pad: 44 }), t, c2 + 1.0, 540, 450);
      return out;
    },
    // 3. 仲間は、のぼってくる においを触角でかぎとって道をたどる → みんな同じ道 → 行列
    follow(t) {
      const c0 = cue(0), c2 = cue(2);
      let f = groundBg() + nestTop(NEST[0], NEST[1]) + foodTop(FOOD[0], FOOD[1]) + placeTag(NEST[0] + 30, NEST[1] + 112, 'す') + placeTag(FOOD[0] - 40, FOOD[1] - 100, 'エサ');
      f += trailPath(PATH, K0, K1, 1, 12);
      const wO = win(t, 0.3, c2, 0.4);
      for (let i = 0; i < 9; i++) { const p = (t * 0.45 + i * 0.37) % 1, [x, y] = polyAt(PATH, 0.12 + i * 0.095); f += smellWave(x + Math.sin(p * 5 + i) * 6, y - 16 - p * 56, 1.1, wO * (1 - p) * Math.min(1, p * 5)); }
      const V = 0.105;
      for (let i = 0; i < 6; i++) f += shuttleAnt(t - (c0 + 0.6 + i * 1.25), V, t, i, { s: 0.75 });
      for (let i = 0; i < 7; i++) f += shuttleAnt(t - (c2 + 0.1 + i * 0.75), V, t, i + 6, { s: 0.75 });
      let out = field(f);
      out += pop(badge('なかまが においを たどる', { fill: AN.smellDk, size: 44 }), t, c0 + 0.4, 540, 450, { end: c2 });
      out += pop(badge('みんな おなじ みち → ぎょうれつ', { fill: C.ink, size: 44 }), t, c2 + 0.9, 540, 450);
      out += inset(IX, IY, IR, gy => {
        let s = '';
        for (let i = 0; i < 6; i++) { const dx = ((i * 80 - t * 46) % 480 + 480) % 480 - 240; s += smellDrop(IX + dx, gy + 16, 9, 1); for (let k = 0; k < 2; k++) { const p = (t * 0.6 + i * 0.3 + k * 0.5) % 1; s += smellWave(IX + dx, gy + 4 - p * 74, 0.9, (1 - p) * Math.min(1, p * 5)); } }
        const aO = prog(t, c0 + 0.3, 0.5);
        if (aO > 0) s += g(antSide(IX - 50 - (1 - eo(aO)) * 260, gy + 12, 1.25, t, { antDown: 1 }), { o: aO });
        return s;
      }, win(t, 0.2, c2 + 0.4, 0.4), 'ins2');
      out += tag(IX + 76, IY + 62, 860, 1220, 'しょっかく', win(t, c0 + 1.6, c2 + 0.4, 0.4), { col: C.ink, size: 38 });
      out += kidShow('S', t, 160, 1250, { s: 0.4, start: cue(1) - 0.9, n: 0, side: 'right', size: 40 });
      return out;
    },
  },
  outro(t) {
    let out = field(groundBg() + nestTop(NEST[0], NEST[1]) + foodTop(FOOD[0], FOOD[1]) + trailPath(PATH, K0, K1, 1, 12) + parade(t + 30, 12, 0.075)) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'じめんに ついた', { size: 66, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'においを たどる！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ぎょうれつを ふまない・すを こわさないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
