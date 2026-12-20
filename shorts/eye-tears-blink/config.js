// なみだと鼻水 ショート：縦の画面（1080×1920）用に描いた場面。道具（泣いている顔・目のアップ・なみだの通り道）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080, KX = 540, KY = 800, KS = 0.95;
const cuV = (t, o) => g(closeup(t, o), { x: KX, y: KY, s: KS });
const cuP = (x, y, zoom = CUZ) => { const [z, fx, fy] = zoom; return [KX + (fx + (x - fx) * z) * KS, KY + (fy + (y - fy) * z) * KS]; };
const lab = (x, y, bx, by, str, o, col, size = 40) => o <= 0.01 ? '' : g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` + g(badge(str, { fill: col, size }), { x: bx, y: by }), { o });
const roomV = () => `<rect width="${W}" height="1920" fill="#f6eedd"/><rect x="0" y="1150" width="${W}" height="770" fill="#e8d6b8"/><rect x="640" y="430" width="360" height="280" rx="16" fill="#cfe6f3" stroke="#fff" stroke-width="16"/><line x1="820" y1="430" x2="820" y2="710" stroke="#fff" stroke-width="10"/>`;
const BX = 470, BY = 1150, BS = 1.3;

window.SHORT = {
  words: ['えーん', 'なみだ', '鼻水', '涙点', '細い管', '鼻の中', 'つながって', 'たくさん', '追いつかなく', 'あふれた', 'ほお'],
  capMax: 11,
  override: {
    // 1. いっぱい泣くと、なみだといっしょに鼻水まで。なみだは目から出るのに、どうして鼻から？
    hook(t) {
      let out = roomV();
      out += kidShow('B', t, BX, BY, { s: BS, start: -1, n: 0, eyes: 'closed', mouth: 'open', bubble: false, enter: 'pop', act: 'nod' });
      out += cryOverlay(t, BX, BY, BS, { tears: prog(t, 0.3, 0.6), snot: prog(t, cue(1) + 0.4, 0.8) });
      [0, 1].forEach(k => {
        const st = 0.4 + k * 1.6, p = prog(t, st, 0.4);
        if (p > 0) out += g(text(0, 0, 'えーん', { size: 68, w: 900, fill: C.blueUi }), { x: k ? 820 : 220, y: 540 + k * 220 + Math.sin(t * 14) * 3, o: p * (1 - prog(t, cue(1), 0.4)), s: lerp(0.6, 1, back(p)), r: k ? 8 : -8 });
      });
      out += callout(BX - 52 * BS, BY - 232 * BS, 300, 720, 'なみだ', prog(t, cue(1) - 0.2, 0.3) * (1 - prog(t, cueE(3) + 0.3, 0.3)), { col: TEAR.dropDark, size: 48 });
      out += callout(BX - 9 * BS, BY - 250 * BS, 300, 960, 'はなみず', prog(t, cue(1) + 0.9, 0.3) * (1 - prog(t, cueE(3) + 0.3, 0.3)), { col: '#5b8fb0', size: 48 });
      out += kidShow('S', t, 930, 1250, { s: 0.42, start: cue(1) + 0.6, n: 1, side: 'left', size: 38 });
      out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 820, y: 800, o: win(t, cue(3), cueE(3) + 0.6, 0.3) });
      return out;
    },
    // 2. 涙点に入ったなみだは、細い管を通って鼻の中へ。目と鼻はつながっている
    nose(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const tb = prog(t, cue(0) + 0.6, 0.8);
      const flow = flowDots(t, { a: 2, b: 6.4, n: 8, speed: 85, seed: 8, t0: 0.2 }) + flowDots(t, { a: 6, b: 14, n: 10, speed: 85, seed: 9, t0: cue(0) + 1.0, o: tb });
      out += cuV(t, { film: 1, tubes: tb, tubeGlow: win(t, cue(1), cueE(1) + 0.4, 0.3), puncta: 1, extra: flow });
      const [px, py] = cuP(PUN.l[0], PUN.l[1]), [dx, dy] = cuP(186, 120), [nx, ny] = cuP(NOSTRIL[0] + 30, NOSTRIL[1] - 60);
      out += lab(px, py, 300, 470, 'るいてん', win(t, 0.3, cue(0) + 2.0, 0.3), '#c0563c', 38);
      out += lab(dx, dy, 300, 1210, 'ほそい くだ', win(t, cue(0) + 1.8, cue(1) + 0.4, 0.3), TEAR.tubeDark, 40);
      out += lab(nx, ny, 790, 1210, 'はなの なか', win(t, cue(0) + 3.0, cue(1) + 0.4, 0.3), '#9c5f52', 40);
      out += pop(badge('め と はな は つながっている', { fill: C.accent, size: 42 }), t, cue(1) + 0.6, 540, 1210);
      return out;
    },
    // 3. 泣くとなみだがたくさん → 鼻へ流す道が追いつかない → あふれてほおへ。鼻へ流れこんだぶんが鼻から出る
    cry(t) {
      let out = `<rect width="${W}" height="1920" fill="${C.paper}"/>`;
      const aO = 1 - prog(t, cue(4) - 0.7, 0.35);
      if (aO > 0) {
        const many = prog(t, cue(0) + 1.0, 1.0);
        let ex = flowDots(t, { a: 0, b: 14, n: 12, speed: 90, seed: 11, t0: 0.2 }) + flowDots(t, { a: 0, b: 6.2, n: Math.round(24 * many), speed: 120, seed: 12, t0: 0.2, o: many });
        const pool = prog(t, cue(1) + 0.4, 1.4);
        if (pool > 0) {
          let pp = ''; for (let i = 0; i <= 30; i++) { const x = EYE.cx - EYE.w + 30 + i / 30 * (EYE.w * 2 - 60); pp += (i ? ' L ' : 'M ') + x + ' ' + (loY(x) - 4 - 18 * pool * Math.sin(i / 30 * Math.PI)); }
          for (let i = 30; i >= 0; i--) { const x = EYE.cx - EYE.w + 30 + i / 30 * (EYE.w * 2 - 60); pp += ` L ${x} ${loY(x) + 2}`; }
          ex += `<path d="${pp} Z" fill="${TEAR.drop}" opacity="0.55"/>`;
        }
        ex += g(text(0, 0, 'まんいん！', { size: 38, w: 900, fill: C.red }), { x: PX - 20, y: -150, o: win(t, cue(1) + 0.6, cue(2) + 0.6, 0.3) });
        const ov = prog(t, cue(2) + 0.2, 0.6);
        if (ov > 0) {
          [[-200, 0], [-80, 0.4]].forEach(([x0, ph]) => {
            const y0 = loY(x0) + 2, len = 150 * eo(ov);
            ex += `<path d="M ${x0 - 8} ${y0} Q ${x0 - 34} ${y0 + len * 0.45} ${x0 - 22} ${y0 + len} L ${x0 + 2} ${y0 + len} Q ${x0 - 12} ${y0 + len * 0.45} ${x0 + 12} ${y0} Z" fill="${TEAR.drop}" opacity="0.6"/>`;
            for (let k = 0; k < 2; k++) { const p = (t * 0.7 + ph + k * 0.5) % 1; ex += drop(x0 - 12, y0 + len + p * 90, 13, ov * (1 - p)); }
          });
        }
        const ns = prog(t, cue(2) + 1.4, 0.8);
        if (ns > 0) { const L = 40 + 50 * ns + 6 * Math.sin(t * 3); ex += `<path d="M ${NOSTRIL[0] - 10} ${NOSTRIL[1] + 6} Q ${NOSTRIL[0] - 22} ${NOSTRIL[1] + L * 0.6} ${NOSTRIL[0] - 4} ${NOSTRIL[1] + L} Q ${NOSTRIL[0] + 14} ${NOSTRIL[1] + L * 0.6} ${NOSTRIL[0] + 14} ${NOSTRIL[1] + 6} Z" fill="${TEAR.drop}" opacity="0.7" stroke="${TEAR.dropDark}" stroke-width="3"/>`; }
        let a = cuV(t, { film: 1, gland: 1, glandPulse: many, tubes: 1, tubeGlow: win(t, cue(1) + 0.2, cue(2), 0.3), extra: ex, look: [0, 6] });
        a += pop(badge('なみだが いっぱい', { fill: C.blueUi, size: 44 }), t, cue(0) + 1.4, 540, 1210, { end: cue(1) + 0.4 });
        a += pop(badge('ながす みちが おいつかない', { fill: C.redUi, size: 42 }), t, cue(1) + 0.6, 540, 1210, { end: cue(2) + 0.6 });
        const [cx, cy] = cuP(-222, 150);
        a += lab(cx, cy, 330, 1210, 'ほおを ながれる', prog(t, cue(2) + 1.0, 0.3), TEAR.dropDark, 40);
        a += kidShow('K', t, 920, 1250, { s: 0.45, start: cue(3) - 0.7, n: 0, side: 'left' });
        out += g(a, { o: aO });
      }
      const bO = prog(t, cue(4) - 0.35, 0.35);
      if (bO > 0) {
        let b = roomV();
        b += kidShow('B', t, BX, BY, { s: BS, start: -1, n: 1, eyes: 'closed', mouth: 'open', bubble: false, enter: 'pop', act: 'nod' });
        b += cryOverlay(t, BX, BY, BS, { tears: 1, snot: 1 });
        b += pop(badge('はなに ながれこんだ なみだ', { fill: '#5b8fb0', size: 42 }), t, cue(4) + 1.2, 540, 470);
        b += g(arrow2(560, 520, BX - 9 * BS + 10, BY - 250 * BS - 20, '#5b8fb0', 10), { o: prog(t, cue(4) + 1.6, 0.3) });
        out += g(b, { o: bO });
      }
      return out;
    },
  },
  outro(t) {
    let out = roomV() + kidShow('B', t, BX, BY, { s: BS, start: -1, n: 0, eyes: 'closed', mouth: 'open', bubble: false, enter: 'pop', act: 'nod' }) + cryOverlay(t, BX, BY, BS, { tears: 1, snot: 1 }) + `<rect width="${W}" height="1920" fill="#000" opacity="0.42"/>`;
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(text(0, 0, 'ないた ときの はなみずは', { size: 60, w: 900, fill: '#fff', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 630, o: prog(t, 0.3, 0.3) });
    out += g(text(0, 0, 'おおくが なみだ！', { size: 88, w: 900, fill: '#ffd21f', extra: `stroke="${C.ink}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 540, y: 760, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('まぶたを ひっぱったり さわったり しないでね', { fill: C.red, size: 30 }), t, 1.0, 540, 1150);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 48, pad: 40 }), t, 1.3, 540, 1230);
    return out;
  },
};
})();
