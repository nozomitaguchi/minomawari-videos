// たんぽぽ ショート：縦の画面（1080×1920）用に描いた場面。道具（わたげ・空気のわっか・板）は本編の scenes.js のもの。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
const W = 1080;
const big = (str, size, fill = '#fff', ol = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="${ol}" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const LABV = `<rect width="${W}" height="1920" fill="#eef6fb"/>`;
// 縦の画面の野原
const meadowV = (id, t = 0, gy = 1180) => skyRect(id, 0, { w: W, h: 1920 }) +
  cloud(820 + Math.sin(t * 0.3) * 20, 470, 0.8, '#fff', 0.9) + cloud(200 + Math.sin(t * 0.25 + 1) * 20, 560, 0.55, '#fff', 0.85) +
  `<path d="M 0 ${gy} Q 300 ${gy - 40} 540 ${gy - 6} T ${W} ${gy - 20} L ${W} 1920 L 0 1920 Z" fill="${DC.grass}"/><path d="M 0 ${gy + 120} Q 360 ${gy + 70} 720 ${gy + 130} T ${W} ${gy + 110} L ${W} 1920 L 0 1920 Z" fill="${DC.grass2}"/>`;
const FLYV = [1, 2, 3, 4, 5, 6, 7, 8];

window.SHORT = {
  words: ['ふわふわ', 'すきまだらけ', '遠くまで', '下から上へ', '空気のうず', 'わっか', 'ささえられます', '4倍以上', 'ちぎれて', 'ちょうどいい'],
  capMax: 11,
  override: {
    // 1. ふうっと ふくと わたげが とぶ → 上から見ると すきまだらけ
    hook(t) {
      const c0 = cue(0), c1 = cue(1), c3 = cue(3);
      const PX = 540, PY = 720, PR = 200;
      let out = meadowV('dhv', t);
      const tb = c0 + 0.6, st = j => tb + 0.3 + j * 0.4;
      out += stem(PX, PY, PX - 10, 1200, 14) + leaves(PX - 10, 1202, 1.3);
      out += puff(PX, PY, PR, { miss: FLYV.filter((_, j) => t > st(j)) });
      const bw = win(t, tb - 0.2, tb + 2.6, 0.25);
      if (bw > 0) {
        for (let i = 0; i < 3; i++) { const f = ((t - tb) * 1.3 + i * 0.33) % 1; out += `<line x1="${110 + f * 180}" y1="${880 - f * 70 + i * 16}" x2="${160 + f * 180}" y2="${860 - f * 70 + i * 16}" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="${bw * Math.sin(clamp(f) * Math.PI)}"/>`; }
        out += g(big('ふうっ', 64, '#fff', DC.airDk), { x: 220, y: 960, o: bw });
      }
      FLYV.forEach((i, j) => {
        const age = t - st(j); if (age <= 0) return;
        const [px, py, deg] = puffPos(i, 24, PX, PY, PR);
        const x = px + (70 + rnd(j, 41) * 60) * age + 40 * (1 - Math.exp(-age * 2)), y = py - (90 + rnd(j, 42) * 50) * age * 0.6 - 40 * (1 - Math.exp(-age)) + Math.sin(age * 1.6 + j) * 14;
        if (x < 1200 && y > 380) out += wata(x, y, PR * 0.42, { rot: deg * Math.exp(-age * 2.4) + Math.sin(age * 1.6 + j) * 7, n: 11, col: '#fff', stalk: 1.25, o: clamp((y - 380) / 80) });
      });
      out += pop(big('ふわふわ〜', 66, '#fff', DC.airDk), t, c0 + 2.6, 760, 470, { end: c1 - 0.2 });
      // 上から見ると
      const pk = prog(t, c1 - 0.1, 0.5);
      if (pk > 0) {
        const p = `<circle r="330" fill="#fffdf6" filter="url(#shadow)"/><circle r="292" fill="${DC.airLt}" opacity="0.4"/>` + topView(0, 0, 286, { k: prog(t, c1 + 0.3, 1.8), sw: 2.6 });
        out += g(p, { x: 540, y: 790, s: Math.max(back(pk), 0.001) * 0.88, o: pk });
        out += pop(badge('うえから みると', { fill: C.blueUi, size: 44, pad: 40 }), t, c1 + 0.2, 540, 450, { end: c1 + 3.0 });
        out += pop(badge('すきまだらけ', { fill: C.ochre, size: 54, pad: 46 }), t, c1 + 3.1, 540, 450);
      }
      const ks = 0.5;
      out += kidShow('B', t, 930, 1250, { s: ks, start: cue(2) - 0.9, n: 0, look: [-8, -6], bubble: false });
      out += talkBubble('B', 640, 1160, 930 - 40, 1250 - (KID_HEAD.B[0] - 40) * ks, 44);
      out += pop(text(0, 0, '？', { size: 230, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), t, c3 + 0.6, 870, 560);
      return out;
    },
    // 2. 落ちる わたげから見ると 空気は下から上へ。わたげの上に 空気のわっか。わっかに ささえられる
    ring(t) {
      const c0 = cue(0), d0 = cueE(0) - c0, c1 = cue(1), c2 = cue(2);
      let out = LABV;
      const X = 540, Y = 930, L = 220;
      const airO = prog(t, c0 + 0.3, 0.6), ringO = eo(prog(t, c1 + 1.2, 1.2));
      out += ringSeed(t, X, Y, L, { airO, ringO, rot: Math.sin(t * 1.2) * 1.5, yTop: 430, yBot: 1240 });
      const l1 = win(t, c0 + 0.8, c1 + 0.6, 0.4);
      out += g(badge('くうきは したから うえへ', { fill: DC.airDk, size: 46, pad: 40 }), { x: 540, y: 1200, o: l1 });
      out += g(arrow2(0, -60, 0, 60, C.muted, 12) + text(0, 108, 'おちる', { size: 42, w: 900, fill: C.muted }), { x: 960, y: 760, o: win(t, c0 + 1.4, c1 + 0.4, 0.4) });
      const RY = Y - L * 1.47, RR = L * 0.73;
      out += pop(badge('くうきの わっか', { fill: DC.ring, size: 50, pad: 44 }), t, c1 + 2.2, 540, 430, { end: c2 + 0.3 });
      out += g(text(0, 0, 'けむりの わっか みたい', { size: 42, w: 900, fill: DC.airDk }), { x: 540, y: 1200, o: win(t, c1 + 3.4, c2 - 0.1, 0.4) });
      const sO = prog(t, c2 + 0.6, 0.4);
      if (sO > 0) {
        [-0.62, 0.62].forEach(k => { const b = Math.sin(t * 3) * 8; out += g(arrow2(X + k * L, Y + 170 + b, X + k * L, Y + 50 + b, C.accent, 22), { o: sO }); });
        out += pop(badge('くうきに ぐっと ささえられる', { fill: C.accent, size: 46, pad: 40 }), t, c2 + 0.9, 540, 1200);
        out += pop(badge('ゆっくり おちる', { fill: DC.ring, size: 46, pad: 40 }), t, c2 + 2.6, 540, 430);
      }
      return out;
    },
    // 3. すきまのない板の 4倍以上。板では うずが ちぎれて 流れる。すきまの量が ちょうどいい
    plate(t) {
      const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
      let out = LABV;
      // ていこうの くらべっこ
      const cO = win(t, c0 - 0.1, c1 - 0.3, 0.4);
      if (cO > 0) {
        let c = card(900, 720);
        c += text(0, -290, 'おなじ ひろさ あたりの', { size: 44, w: 900, fill: C.muted }) + text(0, -228, 'くうきの ていこう', { size: 56, w: 900 });
        const b1 = eo(prog(t, c0 + 1.0, 0.6)), b2 = eo(prog(t, c0 + 2.0, 1.2)), U = 74, base = 210;
        c += `<line x1="-360" y1="${base}" x2="360" y2="${base}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`;
        c += `<rect x="-260" y="${base - U * b1}" width="150" height="${U * b1}" fill="${DC.plate}"/>` + g(text(-185, base - U - 44, '1', { size: 70, w: 900, fill: DC.plateDk }), { o: b1 });
        c += `<rect x="110" y="${base - U * 4 * b2}" width="150" height="${U * 4 * b2}" fill="${DC.ring}"/>`;
        c += g(text(70, base - U * 4 + 24, '4ばい', { size: 66, w: 900, fill: DC.ring, anchor: 'end' }) + text(70, base - U * 4 + 92, 'いじょう', { size: 48, w: 900, fill: DC.ring, anchor: 'end' }), { o: prog(t, c0 + 3.0, 0.4) });
        c += text(-185, base + 50, 'すきまの ない', { size: 38, w: 900, fill: DC.plateDk }) + text(-185, base + 96, 'まるい いた', { size: 38, w: 900, fill: DC.plateDk });
        c += text(185, base + 66, 'わたげ', { size: 46, w: 900, fill: DC.ring });
        out += g(c, { x: 540, y: 820, o: cO, s: lerp(0.95, 1, eo(cO)) });
      }
      // いたと わたげを ならべる
      const B = prog(t, c1 - 0.4, 0.6);
      if (B > 0) {
        const dim = 1 - 0.45 * prog(t, c3 - 0.7, 0.4);
        out += g(g(shedPlate(t, 270, 610, 220, c1 - 0.4, 1), { y: 380 }) +
          ringSeed(t, 800, 990, 140, { stalk: 0.55, yTop: 500, yBot: 1240 }), { o: B * dim });
        out += g(text(0, 0, 'すきまの ない いた', { size: 38, w: 900, fill: DC.plateDk }), { x: 270, y: 1060, o: B * dim });
        out += pop(badge('うずが ちぎれて ながれる', { fill: '#7f95a6', size: 34, pad: 30 }), t, c1 + 1.8, 270, 1190, { end: c3 - 0.7 });
        out += pop(badge('うずが とどまる', { fill: DC.ring, size: 38, pad: 34 }), t, c1 + 3.4, 800, 1190, { end: c3 - 0.7 });
        out += pop(badge('ちょうど いい すきま', { fill: C.ochre, size: 50, pad: 44 }), t, c2 + 1.6, 540, 440);
      }
      out += kidShow('S', t, 540, 1260, { s: 0.5, start: c3 - 0.7, n: 0, look: [0, -6], bubble: false });
      out += talkBubble('S', 540, 930, 540, 1260 - (KID_HEAD.S[0] + 16) * 0.5, 46);
      return out;
    },
  },
  outro(t) {
    let out = meadowV('dov', t, 1220);
    [[170, 1040, 80, -6], [900, 1000, 95, 8], [140, 520, 60, 4], [940, 540, 70, -5]].forEach(([x, y, L, r], i) => { out += pop(wata(0, 0, L, { rot: r + Math.sin(t * 1.5 + i) * 4, col: '#fff', stalk: 1.1, sw: 3 }), t, 0.2 + i * 0.15, x, y + Math.sin(t * 1.3 + i) * 10); });
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 520);
    out += g(big('わたげの うえに', 80), { x: 540, y: 720, o: prog(t, 0.3, 0.3) });
    out += g(big('くうきの わっか！', 86, '#ffd21f'), { x: 540, y: 870, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.3, 540, 1210);
    return out;
  },
};
})();
