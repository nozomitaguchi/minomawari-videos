
// ---------- この動画（きゅうばん）の道具 ----------
// 色の約束：きゅうばん＝もも、くうきの つぶ・おす ちから＝あお、うすい くうき＝しろ、ガラス＝みずいろ、ざらざらの かべ＝はいいろがかった ちゃ
const Q = {
  cup: '#f29aaa', cupD: '#d5637a', cupL: '#fbd0d7', knob: '#a3a9af', knobD: '#7c8389',
  air: '#3b8fe0', airD: '#2a6fb8', airL: '#9cc8f2', airBg: '#eaf3fa',
  glass: '#c5e6f3', glassD: '#8fc3d8', rough: '#cdbb9d', roughD: '#a18e6f', roughL: '#e3d6bd',
  skin: '#f6d2b8', skinD: '#e2b394', wood: '#d9b98a', woodD: '#b0835a', steel: '#c9ced3', steelD: '#8a9097',
};
// 行 k の はじめ〜おわり の f（0〜1）の所の秒
const frac = (k, f) => lerp(cue(k), cueE(k), f);
const dot = (x, y, r = 9, o = 0.9, col = Q.air) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${col}" opacity="${o}"/>`;
const jit = (i, t, a = 5) => [Math.sin(t * 2.1 + i * 1.7) * a, Math.cos(t * 1.8 + i * 2.3) * a];
const quad = (A, B, D, k) => [lerp(lerp(A[0], B[0], k), lerp(B[0], D[0], k), k), lerp(lerp(A[1], B[1], k), lerp(B[1], D[1], k), k)];
// くうきの つぶを ちらばらせる（skip(x, y) が true の所には おかない）
function airField(t, x0, y0, x1, y1, n, seed, skip = () => false, r = 9, o = 0.85) {
  let out = '';
  const cols = Math.max(1, Math.round(Math.sqrt(n * (x1 - x0) / (y1 - y0)))), rows = Math.ceil(n / cols);
  for (let i = 0; i < cols * rows; i++) {
    const cx = x0 + ((i % cols) + 0.15 + rnd(i, seed) * 0.7) * (x1 - x0) / cols, cy = y0 + (Math.floor(i / cols) + 0.15 + rnd(i, seed + 1) * 0.7) * (y1 - y0) / rows;
    if (skip(cx, cy)) continue;
    const [jx, jy] = jit(i + seed * 10, t);
    out += dot(cx + jx, cy + jy, r, o);
  }
  return out;
}
// やじるし（k=0〜1 で のびる）
function arrow(x1, y1, x2, y2, col = Q.air, w = 16, k = 1, o = 1) {
  if (k <= 0.02 || o <= 0.01) return '';
  const ex = lerp(x1, x2, k), ey = lerp(y1, y2, k), a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.1;
  const bx = ex - Math.cos(a) * h, by = ey - Math.sin(a) * h, px = -Math.sin(a) * h * 0.62, py = Math.cos(a) * h * 0.62;
  return `<g opacity="${o}"><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M ${ex} ${ey} L ${bx + px} ${by + py} L ${bx - px} ${by - py} Z" fill="${col}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/></g>`;
}
// きゅうばん（よこから みた だんめん）。かべは x=0、きゅうばんは 右へ ふくらむ。d = なかの へやの ふかさ
function cupSide(R, d, { th = 24, fillIn = null, knob = true } = {}) {
  const dd = Math.max(d, 2), co = (dd + th) / 0.75, ci = dd / 0.75, Ri = R - th * 0.9;
  let o = '';
  if (fillIn) o += `<path d="M 0 ${-Ri} C ${ci} ${-Ri} ${ci} ${Ri} 0 ${Ri} Z" fill="${fillIn}"/>`;
  if (knob) o += `<rect x="${dd + th - 8}" y="-17" width="52" height="34" rx="8" fill="${Q.knob}" stroke="${Q.knobD}" stroke-width="5"/><circle cx="${dd + th + 58}" cy="0" r="27" fill="${Q.knob}" stroke="${Q.knobD}" stroke-width="5"/>`;
  o += `<path d="M 0 ${-R} C ${co} ${-R} ${co} ${R} 0 ${R} L 0 ${Ri} C ${ci} ${Ri} ${ci} ${-Ri} 0 ${-Ri} Z" fill="${Q.cup}" stroke="${Q.cupD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="M ${th * 0.45} ${-R + th * 0.9} C ${co * 0.9} ${-R * 0.9} ${co * 0.95} ${-R * 0.2} ${(dd + th) * 0.93} ${-R * 0.12}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`;
  return o;
}
// きゅうばん（まえから）
function cupFront(r, { hook = true } = {}) {
  return (hook ? `<path d="M 0 ${r * 0.1} L 0 ${r * 1.0} Q 0 ${r * 1.36} ${r * 0.34} ${r * 1.28}" fill="none" stroke="${Q.knobD}" stroke-width="${r * 0.13}" stroke-linecap="round"/>` : '') +
    `<circle r="${r}" fill="${Q.cup}" stroke="${Q.cupD}" stroke-width="${Math.max(3, r * 0.055)}"/>` +
    `<circle r="${r * 0.64}" fill="${Q.cupL}" opacity="0.6"/>` +
    `<path d="M ${-r * 0.74} ${-r * 0.3} A ${r * 0.8} ${r * 0.8} 0 0 1 ${-r * 0.25} ${-r * 0.76}" fill="none" stroke="#fff" stroke-width="${r * 0.09}" stroke-linecap="round" opacity="0.9"/>` +
    `<circle r="${r * 0.27}" fill="${Q.knob}" stroke="${Q.knobD}" stroke-width="${Math.max(3, r * 0.05)}"/>`;
}
// 手（てのひらが 原点、うでは 右へ のびる）
const hand = () => `<rect x="70" y="-44" width="1500" height="88" rx="40" fill="${Q.skin}"/><rect x="230" y="-56" width="1400" height="112" rx="30" fill="#7fb0a0"/>
  <rect x="-6" y="-78" width="124" height="156" rx="54" fill="${Q.skin}" stroke="${Q.skinD}" stroke-width="5"/>
  <path d="M 30 -76 Q 62 -128 104 -96 Q 116 -82 100 -66" fill="${Q.skin}" stroke="${Q.skinD}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M 2 -30 L 46 -30 M -4 6 L 46 6 M 2 42 L 46 42" stroke="${Q.skinD}" stroke-width="5" stroke-linecap="round"/>`;
// まど（まえから）と ざらざらの かべ（まえから）
function glassPanel(x, y, w, h) {
  return `<rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" rx="22" fill="#fff" stroke="#d8cfbd" stroke-width="6"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${Q.glass}"/>` +
    `<path d="M ${x + w * 0.08} ${y + h * 0.9} L ${x + w * 0.4} ${y + h * 0.08} M ${x + w * 0.24} ${y + h * 0.93} L ${x + w * 0.5} ${y + h * 0.28}" stroke="#fff" stroke-width="${w * 0.04}" stroke-linecap="round" opacity="0.6"/>`;
}
function roughPanel(x, y, w, h, seed = 3, n = 120) {
  let o = `<rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" rx="22" fill="#fff" stroke="#d8cfbd" stroke-width="6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${Q.rough}"/>`;
  for (let i = 0; i < n; i++) {
    const px = x + 16 + rnd(i, seed) * (w - 32), py = y + 16 + rnd(i, seed + 1) * (h - 32), r = 3 + rnd(i, seed + 2) * 6;
    o += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${r.toFixed(1)}" fill="${rnd(i, seed + 3) < 0.55 ? Q.roughD : Q.roughL}" opacity="0.85"/>`;
  }
  return o;
}
// かべに おしつけて、はなす（まえから）。fall が あれば その秒に おちる
function pressFront(t, t0, tPress, tOut, cx, cy, r, { fall = null, floorY = 760, dir = 1 } = {}) {
  if (t < t0) return '';
  const inK = eio(prog(t, t0, tPress - t0)), outK = eo(prog(t, tOut, 0.6));
  const sq = 1 + 0.1 * Math.sin(clamp((t - tPress) / 0.4) * Math.PI);
  let x = lerp(cx + dir * 300, cx, inK), y = lerp(cy + 420, cy, inK), rot = 0, sy = 1, hookOn = true;
  if (fall !== null && t > fall) {
    const dt = t - fall, k = clamp(dt / 0.55), rest = floorY - r * 0.5;
    y = lerp(cy, rest, k * k); rot = k * 140; sy = lerp(1, 0.5, clamp(k * 1.3));
    if (k >= 1) { const b = dt - 0.55; y = rest - Math.abs(Math.sin(b * 9)) * 34 * Math.exp(-b * 5); rot = 180; }
    x = cx + k * 70; hookOn = false;
  }
  let o = `<g transform="translate(${x} ${y}) scale(${sq} ${sq * sy}) rotate(${rot})">${cupFront(r, { hook: hookOn })}</g>`;
  if (outK < 1) o += `<g transform="translate(${x + dir * (8 + outK * 620)} ${y + 8 + outK * 560}) scale(${dir * 0.8} 0.8) rotate(42)">${hand()}</g>`;
  return o;
}

// 1. つかみ：つるつるの まどには ピタッ、ざらざらの かべでは ポロッ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/><rect x="0" y="800" width="1920" height="280" fill="#efe6d2"/>`;
    const PW = 570, PH = 570, PY = 200, WX = 130, RX = 1220, CYc = 430, CR = 105;
    out += glassPanel(WX, PY, PW, PH) + roughPanel(RX, PY, PW, PH);
    out += pop(badge('つるつるの まど', { fill: C.blueUi, size: 40 }), t, 0.3, WX + PW / 2, 128) + pop(badge('ざらざらの かべ', { fill: '#8a775a', size: 40 }), t, 0.5, RX + PW / 2, 128);
    // まどに ピタッ
    const p0 = frac(0, 0.5);
    out += pressFront(t, cue(0) + 0.1, p0, frac(0, 0.72), WX + PW / 2, CYc, CR, { dir: -1 });
    out += g(text(0, 0, 'ぎゅっ', { size: 60, w: 900, fill: C.muted }), { x: WX + PW - 130, y: 300, o: win(t, p0 - 0.1, p0 + 0.9, 0.2) });
    out += pop(text(0, 0, 'ピタッ！', { size: 84, w: 900, fill: Q.cupD }), t, frac(0, 0.78), WX + PW - 175, 290, { end: cueE(4) + 0.4 });
    // ざらざらの かべでは ポロッ
    const p1 = frac(2, 0.42), f1 = frac(2, 0.7);
    out += pressFront(t, cue(2) - 0.2, p1, frac(2, 0.55), RX + PW / 2, CYc, CR, { fall: f1, floorY: 800 });
    out += g(text(0, 0, 'ぎゅっ', { size: 60, w: 900, fill: '#6b5b40' }), { x: RX + 130, y: 300, o: win(t, p1 - 0.1, p1 + 0.9, 0.2) });
    out += pop(text(0, 0, 'ポロッ', { size: 76, w: 900, fill: '#6b5b40' }), t, f1 + 0.5, RX + PW - 130, 640, { end: cueE(4) + 0.4 });
    // 子どもたち
    out += kidShow('S', t, 790, 842, { s: 0.55, start: 0.3, n: 0, side: 'right', size: 42, look: [-4, -6] });
    out += kidShow('B', t, 1090, 842, { s: 0.55, start: 0.6, n: 1, side: 'right', size: 42, look: [5, -4] });
    // のりも ないのに？
    out += pop(badge('のりも ついて いないのに…', { fill: C.ochre, size: 34 }), t, cue(4) + 0.2, 960, 250);
    out += pop(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), t, frac(4, 0.4), 960, 420);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 270);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${Q.cupD}">吸盤</tspan>は、どうして</text>`, { x: 960, y: 450, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">壁に <tspan fill="${C.blueUi}">くっつく</tspan>の？</text>`, { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(cupFront(74), { x: 0, y: -14 }) + arrow(-250, -14, -110, -14, Q.air, 18) + arrow(250, -14, 110, -14, Q.air, 18), t, t0 + 1.8, 960, 800);
    }
    return out;
  },
});

// 2. 予想（正解は1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと思う？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'まわりの くうきが おして いるから'], ['②', 'きゅうばんが かべを すいこむから'], ['③', 'ゴムが のりみたいに ねばねばだから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 50, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += kidShow('S', t, 1710, 840, { s: 0.62, start: 0.1, n: 0, bubble: false, pose: 'think', look: [-5, -7] });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 250, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// かべ（ガラスを よこから みた ところ）
const wallSlab = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${Q.glass}" stroke="${Q.glassD}" stroke-width="6"/><path d="M ${x + w * 0.3} ${y + 30} L ${x + w * 0.3} ${y + h - 30}" stroke="#fff" stroke-width="${w * 0.16}" stroke-linecap="round" opacity="0.7"/>`;

// 3. おすと なかの くうきが でて、ゴムが もどろうと して、なかの くうきが うすく なる
SCENES.push({
  id: 'push',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${Q.airBg}"/>` + topBadge();
    const X0 = 440, CY = 450, R0 = 205, TH = 24;
    const app = eio(prog(t, cue(1) - 0.1, 0.9));           // かべへ 近づく
    const off = lerp(250, 0, app);
    const pT = cue(1) + 0.8, pk = eio(prog(t, pT, 1.3));    // おしつぶす
    const rel = prog(t, cue(2) + 0.5, 1.2);                 // ゴムが もどる
    const d = rel > 0 ? lerp(16, 122, back(rel)) : lerp(150, 16, pk);
    const R = R0 * (1 + 0.07 * (1 - clamp(d / 150)));
    const attached = app >= 0.999;
    // まわりの くうき
    out += airField(t, 470, 130, 1890, 830, 84, 5, (x, y) => x < X0 + 210 && Math.abs(y - CY) < R0 + 60);
    // かべと きゅうばんの あいだに いた つぶ（おしのけられる）
    for (let j = 0; j < 6; j++) {
      const v = (j - 2.5) / 3, sg = v < 0 ? -1 : 1, [jx, jy] = jit(j + 70, t);
      const x = lerp(X0 + 40 + rnd(j, 32) * 150, X0 + 60 + rnd(j, 33) * 420, app), y = lerp(CY + v * R0 * 0.85, CY + sg * (R0 + 50 + rnd(j, 31) * 70), eo(app));
      out += dot(x + jx, y + jy);
    }
    out += wallSlab(X0 - 90, 110, 90, 720);
    out += pop(badge('まどの ガラス', { fill: C.blueUi, size: 34 }), t, 0.3, 200, 240) + `<line x1="270" y1="270" x2="${X0 - 60}" y2="320" stroke="${C.blueUi}" stroke-width="5" stroke-linecap="round" opacity="${prog(t, 0.5, 0.3)}"/>`;
    // きゅうばん
    const thin = prog(t, cue(4) + 0.2, 0.8);
    out += g(cupSide(R, d, { th: TH, fillIn: attached ? mix('#dfeaf3', '#ffffff', thin) : null }), { x: X0 + off, y: CY });
    // なかの つぶ（12こ → 3こ）
    for (let i = 0; i < 12; i++) {
      const v = -0.82 + 1.64 * ((i * 5) % 12 + 0.5) / 12, u = 0.2 + rnd(i, 41) * 0.6, sg = v < 0 ? -1 : 1, [jx, jy] = jit(i + 40, t, 4);
      const A = [X0 + off + 8 + u * Math.max(d, 10) * (1 - v * v) * 0.92, CY + v * (R - TH) * 0.84];
      let p = A;
      if (i >= 3) {
        const q = eo(clamp((t - (pT + 0.1 + (i - 3) / 9 * 0.95)) / 0.6));
        if (q > 0) p = quad(A, [X0 + 12, CY + sg * (R + 16)], [X0 + 60 + rnd(i, 43) * 560, CY + sg * (R + 46 + rnd(i, 44) * 80)], q);
      }
      out += dot(p[0] + jx, p[1] + jy);
    }
    // 手
    const hIn = eo(prog(t, cue(1) - 0.6, 0.5)), hOut = eo(prog(t, cue(2), 0.7));
    if (hIn > 0 && hOut < 1) out += g(hand(), { x: X0 + off + d + TH + 84 + (1 - hIn) * 1300 + hOut * 1500, y: CY, s: 1.0 });
    // ことば
    out += pop(badge('やわらかい ゴム', { fill: Q.cupD, size: 46 }), t, cue(0) + 0.5, 1280, 330, { end: cue(1) - 0.3 });
    out += pop(badge('おわんの かたち', { fill: Q.cupD, size: 46 }), t, frac(0, 0.6), 1280, 450, { end: cue(1) - 0.3 });
    out += g(text(0, 0, 'ぎゅっ', { size: 72, w: 900, fill: C.muted }), { x: X0 + 330, y: CY - 170, o: win(t, pT - 0.2, cue(2), 0.25) });
    const shO = win(t, pT + 0.2, cue(2) + 0.3, 0.3), shK = eo(prog(t, pT + 0.2, 0.6));
    if (shO > 0) {
      out += arrow(X0 + 24, CY - R - 26, X0 + 140, CY - R - 96, Q.air, 14, shK, shO) + arrow(X0 + 24, CY + R + 26, X0 + 140, CY + R + 96, Q.air, 14, shK, shO);
      out += g(badge('シューッ', { fill: Q.airD, size: 40 }), { x: X0 + 290, y: CY - R - 92, o: shO }) + g(badge('シューッ', { fill: Q.airD, size: 40 }), { x: X0 + 290, y: CY + R + 92, o: shO });
    }
    out += pop(badge('なかの くうきが ふちから でて いく', { fill: Q.airD, size: 42 }), t, frac(1, 0.45), 1330, 300, { end: cue(2) - 0.1 });
    // ゴムが もどろうと する
    const rb = win(t, cue(2) + 0.4, cue(3) - 0.1, 0.3);
    if (rb > 0) {
      const pl = 0.6 + 0.4 * Math.abs(Math.sin(t * 3.2));
      [-120, 120].forEach(dy => { out += arrow(X0 + d + TH + 6 - Math.abs(dy) * 0.16, CY + dy, X0 + d + TH + 150 - Math.abs(dy) * 0.16, CY + dy * 1.25, Q.cupD, 14, pl, rb); });
    }
    out += pop(badge('ゴムが もとの かたちに もどろうと する', { fill: Q.cupD, size: 42 }), t, cue(2) + 0.6, 1300, 300, { end: cue(3) - 0.1 });
    // ふちが ぴったり → そとの くうきは はいれない
    const rm = win(t, cue(3) + 0.3, cue(4) - 0.1, 0.3);
    if (rm > 0) {
      const pu = 1 + 0.12 * Math.sin(t * 5);
      [-1, 1].forEach(sg => {
        out += `<circle cx="${X0 + 8}" cy="${CY + sg * (R - 6)}" r="${40 * pu}" fill="none" stroke="${C.ochre}" stroke-width="9" opacity="${rm}"/>`;
        const ph = (t * 0.75 + (sg > 0 ? 0.4 : 0)) % 1, w = 1 - Math.abs(2 * ph - 1), k = eo(w);
        out += dot(lerp(X0 + 190, X0 + 44, k), CY + sg * lerp(R + 190, R + 46, k), 11, rm);
        if (w > 0.86) out += `<circle cx="${X0 + 40}" cy="${CY + sg * (R + 42)}" r="${14 + (w - 0.86) * 160}" fill="none" stroke="${Q.air}" stroke-width="4" opacity="${rm * (1 - (w - 0.86) / 0.14) * 0.9}"/>`;
      });
    }
    out += pop(badge('ふちが ぴったり', { fill: C.ochre, size: 46 }), t, cue(3) + 0.4, 1250, 300, { end: cue(4) - 0.1 });
    out += pop(badge('そとの くうきは はいれない', { fill: Q.airD, size: 44 }), t, frac(3, 0.5), 1300, 420, { end: cue(4) - 0.1 });
    // なかの くうきが うすく なる
    const tn = prog(t, frac(4, 0.5), 0.4);
    if (tn > 0) out += `<path d="M ${X0 + 70} ${CY + 20} L 960 ${CY}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" opacity="${tn}"/><circle cx="${X0 + 70}" cy="${CY + 20}" r="9" fill="${C.ink}" opacity="${tn}"/>`;
    out += pop(badge('なかの くうきは うすい', { fill: C.ink, size: 50, pad: 40 }), t, frac(4, 0.5), 1290, CY);
    out += pop(badge('へやは ひろがる', { fill: Q.cupD, size: 40 }), t, cue(4) + 0.3, 1150, 240) + pop(badge('くうきは すくない まま', { fill: Q.airD, size: 40 }), t, frac(4, 0.25), 1230, 340);
    return out;
  },
});

// おもり
const weightIcon = (label = '1キロ') => `<path d="M -40 -150 Q -40 -196 0 -196 Q 40 -196 40 -150" fill="none" stroke="#5c6166" stroke-width="18"/>
  <path d="M -84 -150 L 84 -150 L 118 0 L -118 0 Z" fill="#6f7479" stroke="#4d5257" stroke-width="6" stroke-linejoin="round"/>` + text(0, -68, label, { size: 62, w: 900, fill: '#fff' });

// 4. まわりの くうきは いつも おして いる。そとは つよく、なかは よわく
SCENES.push({
  id: 'air',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${Q.airBg}"/>` + topBadge();
    // A くうきは いつも おして いる ／ 1センチ しかくに 1キロくらい
    const aO = 1 - prog(t, cue(2) - 0.7, 0.4);
    if (aO > 0) {
      let a = '';
      const BX = 520, BY = 500;
      a += airField(t, 130, 210, 920, 810, 40, 9, (x, y) => Math.hypot(x - BX, y - BY) < 150, 8, 0.6);
      a += `<circle cx="${BX}" cy="${BY}" r="120" fill="${C.yellow}" stroke="#d99a00" stroke-width="6"/><path d="M ${BX - 112} ${BY - 40} Q ${BX} ${BY - 90} ${BX + 112} ${BY - 40} M ${BX - 112} ${BY + 40} Q ${BX} ${BY + 90} ${BX + 112} ${BY + 40}" fill="none" stroke="#e8412c" stroke-width="14"/><circle cx="${BX - 44}" cy="${BY - 50}" r="20" fill="#fff" opacity="0.6"/>`;
      for (let i = 0; i < 8; i++) {
        const an = i * Math.PI / 4 + Math.PI / 8, k = prog(t, cue(0) + 0.5 + i * 0.12, 0.4), pl = 0.72 + 0.28 * Math.abs(Math.sin(t * 3 + i));
        a += arrow(BX + Math.cos(an) * 300, BY + Math.sin(an) * 300, BX + Math.cos(an) * 142, BY + Math.sin(an) * 142, Q.air, 16, eo(k) * pl);
      }
      a += pop(badge('くうきは いつも おして いる', { fill: Q.airD, size: 44 }), t, cue(0) + 0.3, 520, 150);
      // おもり
      const cO = prog(t, cue(1) - 0.2, 0.4);
      if (cO > 0) {
        let c = card(760, 560);
        c += text(0, -216, 'くうきが おす ちから', { size: 46, w: 900, fill: Q.airD });
        c += `<rect x="-36" y="84" width="72" height="72" rx="6" fill="${Q.glassD}" stroke="#5f9bb3" stroke-width="5"/>`;
        c += `<path d="M -36 190 L 36 190 M -36 178 L -36 202 M 36 178 L 36 202" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` + text(0, 232, '1センチ', { size: 38, w: 900 });
        const dk = prog(t, cue(1) + 0.9, 0.5), b = dk < 0.75 ? Math.pow(dk / 0.75, 2) : 1 - Math.sin((dk - 0.75) / 0.25 * Math.PI) * 0.06;
        if (dk > 0) c += g(weightIcon(), { x: 0, y: 82 - (1 - b) * 110, s: 1.15, o: clamp(dk * 3) });
        out += g(c, { x: 1380, y: 510, o: cO * aO, s: lerp(0.95, 1, eo(cO)) });
        out += pop(badge('1センチ しかくに 1キロくらい', { fill: C.ink, size: 42 }), t, frac(1, 0.55), 1380, 150, { end: cue(2) - 0.5 });
      }
      out += g(a, { o: aO });
    }
    // B そとは つよく、なかは よわく → かべへ おしつけられる
    const bO = prog(t, cue(2) - 0.4, 0.5);
    if (bO > 0) {
      const X0 = 400, CY = 460, R = 215, TH = 24;
      const sqz = t > cue(4) ? Math.abs(Math.sin((t - cue(4)) * 3)) * 12 * clamp((t - cue(4)) / 0.4) : 0;
      const d = 122 - sqz;
      let b = airField(t, 430, 120, 1890, 830, 120, 17, (x, y) => (x < X0 + 170 && Math.abs(y - CY) < R + 30));
      b += wallSlab(X0 - 90, 110, 90, 720);
      b += g(cupSide(R, d, { th: TH, fillIn: '#ffffff' }), { x: X0, y: CY });
      // そとから ぶつかる つぶ
      const hitO = prog(t, cue(2) + 0.2, 0.4);
      for (let i = 0; i < 9; i++) {
        const th = (-70 + i * 17.5) * Math.PI / 180, S = [X0 + (d + TH + 14) * Math.cos(th) * 1.0, CY + (R + 6) * Math.sin(th)];
        const P = [S[0] + 190 + rnd(i, 51) * 120, S[1] + Math.sin(th) * 150];
        const ph = (t * 0.9 + rnd(i, 52)) % 1, w = 1 - Math.abs(2 * ph - 1), k = w * w;
        b += dot(lerp(P[0], S[0], k), lerp(P[1], S[1], k), 10, hitO);
        if (w > 0.9) b += `<circle cx="${S[0]}" cy="${S[1]}" r="${12 + (w - 0.9) * 180}" fill="none" stroke="${Q.air}" stroke-width="4" opacity="${hitO * (1 - (w - 0.9) / 0.1) * 0.8}"/>`;
      }
      // なかの つぶ（すこし）
      [[0.35, -0.45], [0.6, 0.1], [0.3, 0.55]].forEach(([u, v], i) => {
        const ph = (t * 0.45 + i * 0.33) % 1, w = 1 - Math.abs(2 * ph - 1);
        b += dot(X0 + 14 + (u + w * 0.25) * d * (1 - v * v), CY + v * (R - TH) * 0.84 + Math.sin(t * 1.3 + i) * 8, 10);
      });
      // そとの やじるし（ふとい）
      const ok = eo(prog(t, cue(2) + 0.5, 0.6)), pl = 0.8 + 0.2 * Math.abs(Math.sin(t * 3.4));
      [[-155, 0.62], [0, 1], [155, 0.62]].forEach(([dy, kx]) => {
        const ex = X0 + (d + TH) * kx + (dy === 0 ? 96 : 26), ey = CY + dy * 0.9;
        b += arrow(ex + 250, CY + dy * 1.5, ex, ey, Q.air, 26, ok * pl);
      });
      b += pop(badge('そと：つよく おす', { fill: Q.airD, size: 50, pad: 40 }), t, frac(2, 0.35), 1200, 230);
      // なかの やじるし（ほそい）
      const ik = eo(prog(t, cue(3) + 0.5, 0.5));
      [-70, 70].forEach(dy => { b += arrow(X0 + 22, CY + dy, X0 + 22 + (d - 44) * 0.8, CY + dy, Q.airL, 8, ik * (0.75 + 0.25 * Math.abs(Math.sin(t * 2.2)))); });
      const lk = prog(t, frac(3, 0.3), 0.4);
      if (lk > 0) b += `<path d="M ${X0 + 60} ${CY} L 880 380" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" opacity="${lk}"/><circle cx="${X0 + 60}" cy="${CY}" r="8" fill="${C.ink}" opacity="${lk}"/>`;
      b += pop(badge('なか：よわく おす', { fill: '#6d9fd0', size: 46 }), t, frac(3, 0.3), 1090, 370);
      b += pop(badge('まわりの くうきが かべへ おしつける', { fill: C.ink, size: 44, pad: 38 }), t, frac(4, 0.4), 1185, 772);
      out += g(b, { o: bO });
      out += kidShow('S', t, 1745, 842, { s: 0.58, start: frac(4, 0.5), n: 0, side: 'left', look: [-6, -3] });
    }
    return out;
  },
});

// 5. ちょっけい 6センチの きゅうばんで 19キロくらいまで たえた
SCENES.push({
  id: 'strong',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const FX = 640, FY = 700;
    const pull = eo(prog(t, frac(0, 0.7), cue(1) + 1.4 - frac(0, 0.7)));   // ひっぱる つよさ 0〜1
    const kg = Math.round(19 * pull);
    // ゆか
    out += `<rect x="180" y="${FY}" width="920" height="46" rx="10" fill="${Q.wood}" stroke="${Q.woodD}" stroke-width="5"/>` + text(1010, FY + 24, 'ゆか', { size: 30, w: 900, fill: '#7a5a34' });
    // きゅうばん（よこから）
    const H = 70 + pull * 22, W = 150 - pull * 8;
    out += `<path d="M ${FX - W} ${FY} C ${FX - W} ${FY - H * 1.33} ${FX + W} ${FY - H * 1.33} ${FX + W} ${FY} Z" fill="${Q.cup}" stroke="${Q.cupD}" stroke-width="6" stroke-linejoin="round"/>`;
    out += `<rect x="${FX - 16}" y="${FY - H - 44}" width="32" height="50" rx="8" fill="${Q.knob}" stroke="${Q.knobD}" stroke-width="5"/><circle cx="${FX}" cy="${FY - H - 62}" r="24" fill="none" stroke="${Q.knobD}" stroke-width="10"/>`;
    // ちょっけい
    const dk = prog(t, frac(0, 0.25), 0.4);
    out += g(`<path d="M ${FX - 150} ${FY + 86} L ${FX + 150} ${FY + 86} M ${FX - 150} ${FY + 66} L ${FX - 150} ${FY + 106} M ${FX + 150} ${FY + 66} L ${FX + 150} ${FY + 106}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`, { o: dk });
    out += pop(badge('ちょっけい 6センチ', { fill: C.ink, size: 36 }), t, frac(0, 0.25), FX + 370, FY + 88);
    // ばねばかり
    const top = FY - H - 62, lift = pull * 26, SY = top - 270 - lift, ext = 16 + pull * 124;
    const sIn = eo(prog(t, frac(0, 0.45), 0.5));
    if (sIn > 0) {
      let s = `<path d="M ${FX} ${top - 20} L ${FX} ${SY + 200}" stroke="${Q.steelD}" stroke-width="8" stroke-linecap="round"/><path d="M ${FX - 16} ${top - 6} Q ${FX - 22} ${top - 30} ${FX} ${top - 34}" fill="none" stroke="${Q.steelD}" stroke-width="8" stroke-linecap="round"/>`;
      s += `<rect x="${FX - 62}" y="${SY}" width="124" height="200" rx="18" fill="#fff" stroke="${Q.steelD}" stroke-width="7"/>`;
      for (let i = 0; i <= 8; i++) s += `<line x1="${FX - 40}" y1="${SY + 32 + i * 17}" x2="${FX - (i % 2 ? 22 : 10)}" y2="${SY + 32 + i * 17}" stroke="${Q.steelD}" stroke-width="5" stroke-linecap="round"/>`;
      s += `<path d="M ${FX + 44} ${SY + 32 + ext} L ${FX + 2} ${SY + 32 + ext - 14} L ${FX + 2} ${SY + 32 + ext + 14} Z" fill="${C.red}"/>`;
      s += `<circle cx="${FX}" cy="${SY - 26}" r="24" fill="none" stroke="${Q.steelD}" stroke-width="9"/>`;
      s += text(FX - 190, SY + 100, 'ばねばかり', { size: 34, w: 900, fill: C.muted });
      out += g(s, { o: sIn });
      const ak = prog(t, frac(0, 0.7), 0.5), pl = 0.8 + 0.2 * Math.abs(Math.sin(t * 4));
      out += arrow(FX, SY - 58, FX, SY - 58 - 112 * pl, C.red, 22, ak);
      out += g(text(0, 0, 'うえへ ひっぱる', { size: 40, w: 900, fill: C.red, anchor: 'start' }), { x: FX + 60, y: SY - 110, o: ak });
    }
    // かず
    const nO = prog(t, frac(0, 0.7), 0.4);
    if (nO > 0) {
      let c = card(640, 400);
      c += `<text x="40" y="-20" font-size="230" font-weight="900" text-anchor="end" dominant-baseline="middle" fill="${kg >= 19 ? C.red : C.ink}">${kg}</text>` + text(60, 14, 'キロ', { size: 96, w: 900, anchor: 'start', fill: kg >= 19 ? C.red : C.ink });
      c += g(text(0, 140, 'くらいの ちからまで たえた', { size: 40, w: 900 }), { o: prog(t, cue(1) + 1.6, 0.4) });
      out += g(c, { x: 1420, y: 400, o: nO, s: lerp(0.95, 1, eo(nO)) });
    }
    out += kidShow('B', t, 1700, 842, { s: 0.55, start: cue(1) + 0.4, n: 0, bubble: false, eyes: 'wide', mouth: 'o', look: [-6, -4] });
    return out;
  },
});

// 6. くうきを ぬくと、10びょうほどで ぜんぶ おちる
const VCUPS = [[-140, -90], [0, -90], [140, -90], [-140, 60], [0, 60], [140, 60]];
SCENES.push({
  id: 'vacuum',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // A もし くうきが なかったら？
    const qO = win(t, 0.3, cue(1) - 0.3, 0.4);
    if (qO > 0) {
      out += g(text(0, 0, 'まわりの くうきが', { size: 92, w: 900 }) + text(0, 130, 'なかったら？', { size: 110, w: 900, fill: Q.airD }), { x: 960, y: 380, o: qO, s: lerp(0.94, 1, eo(prog(t, 0.3, 0.5))) });
      for (let i = 0; i < 14; i++) { const k = prog(t, frac(0, 0.45) + i * 0.08, 0.6); out += dot(250 + rnd(i, 61) * 1420, 180 + rnd(i, 62) * 560 - k * 40, 12, qO * (1 - k) * 0.8); }
    }
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      let b = '';
      const BX0 = 430, BX1 = 1150, BY0 = 200, BY1 = 770, MX = (BX0 + BX1) / 2;
      const pumpT = frac(1, 0.6);                              // ポンプが うごきだす
      const T10 = frac(2, 0.62);                               // 10びょうの ところ
      const sec = clamp((t - pumpT) / (T10 - pumpT)) * 10;
      // いれもの（とうめい）
      b += `<rect x="${BX0 - 40}" y="${BY1}" width="${BX1 - BX0 + 80}" height="34" rx="10" fill="${Q.steel}" stroke="${Q.steelD}" stroke-width="5"/>`;
      b += `<path d="M ${BX0} ${BY1} L ${BX0} ${BY0 + 120} Q ${BX0} ${BY0} ${BX0 + 120} ${BY0} L ${BX1 - 120} ${BY0} Q ${BX1} ${BY0} ${BX1} ${BY0 + 120} L ${BX1} ${BY1} Z" fill="${mix('#e4f1f7', '#ffffff', clamp(sec / 10))}" stroke="${Q.glassD}" stroke-width="10" stroke-linejoin="round"/>`;
      // なかの くうきの つぶ（ポンプへ すいだされる）
      const OUTP = [BX1 - 4, BY1 - 70];
      for (let i = 0; i < 44; i++) {
        const hx = BX0 + 40 + rnd(i, 71) * (BX1 - BX0 - 80), hy = BY0 + 50 + rnd(i, 72) * (BY1 - BY0 - 90), [jx, jy] = jit(i + 90, t);
        const go = eo(clamp((t - (pumpT + rnd(i, 73) * (T10 - pumpT) * 0.9)) / 0.9));
        if (go >= 1) continue;
        b += dot(lerp(hx + jx, OUTP[0], go), lerp(hy + jy, OUTP[1], go), 9, 0.85 * (1 - go * go));
      }
      // いた と きゅうばん
      const PXc = MX, PYc = 430;
      b += `<rect x="${PXc - 235}" y="${PYc - 190}" width="470" height="350" rx="16" fill="${Q.wood}" stroke="${Q.woodD}" stroke-width="6"/><rect x="${PXc - 20}" y="${PYc + 160}" width="40" height="${BY1 - PYc - 160}" fill="${Q.woodD}"/>`;
      VCUPS.forEach(([dx, dy], i) => {
        const ft = pumpT + (T10 - pumpT) * (0.42 + [3, 0, 5, 1, 4, 2][i] * 0.105), dt = t - ft;
        let x = PXc + dx, y = PYc + dy, rot = 0, sy = 1;
        if (dt > 0) {
          const k = clamp(dt / 0.5), rest = BY1 - 26;
          y = lerp(PYc + dy, rest, k * k); rot = k * 160; sy = lerp(1, 0.5, clamp(k * 1.3)); x = lerp(x, PXc - 275 + [3, 0, 5, 1, 4, 2][i] * 110, k);
          if (k >= 1) { const bb = dt - 0.5; y = rest - Math.abs(Math.sin(bb * 9)) * 22 * Math.exp(-bb * 5); rot = 180; }
        }
        b += `<g transform="translate(${x} ${y}) scale(1 ${sy}) rotate(${rot})">${cupFront(50, { hook: false })}</g>`;
      });
      // ホースと ポンプ
      b += `<path d="M ${BX1} ${BY1 - 70} C ${BX1 + 120} ${BY1 - 70} ${BX1 + 120} 640 ${BX1 + 260} 640" fill="none" stroke="#6b7076" stroke-width="26" stroke-linecap="round"/>`;
      const run = t > pumpT, shake = run && sec < 10 ? Math.sin(t * 40) * 3 : 0;
      b += g(`<rect x="-150" y="-110" width="300" height="220" rx="24" fill="#5f8fb5" stroke="#3f6a8c" stroke-width="7"/><circle cx="60" cy="-10" r="56" fill="#3f6a8c"/><g transform="rotate(${run && sec < 10 ? t * 500 : 0} 60 -10)"><path d="M 60 -56 L 72 -10 L 60 36 L 48 -10 Z M 14 -10 L 60 -22 L 106 -10 L 60 2 Z" fill="#cfe3f2"/></g>` + text(-68, -10, 'ポンプ', { size: 38, w: 900, fill: '#fff' }), { x: BX1 + 400 + shake, y: 650 });
      if (run && sec < 10) for (let i = 0; i < 4; i++) { const ph = (t * 1.6 + i / 4) % 1; b += dot(BX1 + 560 + ph * 150, 590 - ph * 60 + Math.sin(i * 2.1) * 30, 9, (1 - ph) * 0.8); }
      b += pop(badge('くうきを ぬく', { fill: Q.airD, size: 44 }), t, pumpT - 0.1, BX1 + 400, 490);
      // とけい
      const tk = prog(t, pumpT - 0.2, 0.4);
      if (tk > 0) {
        let w = `<circle r="120" fill="#fff" stroke="${C.ink}" stroke-width="10"/><rect x="-18" y="-152" width="36" height="30" rx="8" fill="${C.ink}"/>`;
        w += `<path d="M 0 0 L 0 -120 A 120 120 0 ${sec > 5 ? 1 : 0} 1 ${Math.sin(sec / 10 * Math.PI * 2 - 1e-4) * 120} ${-Math.cos(sec / 10 * Math.PI * 2 - 1e-4) * 120} Z" fill="${C.ochreSoft}"/>`;
        w += `<circle r="120" fill="none" stroke="${C.ink}" stroke-width="10"/>` + text(0, 6, `${Math.floor(sec)}`, { size: 110, w: 900, fill: sec >= 10 ? C.red : C.ink }) + text(0, 76, 'びょう', { size: 32, w: 900, fill: C.muted });
        b += g(w, { x: BX1 + 400, y: 300, o: tk, s: lerp(0.9, 1, eo(tk)) });
      }
      b += pop(text(0, 0, 'ポロ ポロ…', { size: 60, w: 900, fill: C.muted }), t, frac(2, 0.4), 215, 640, { end: cue(3) + 0.3 });
      b += pop(badge('とめて いたのは「まわりの くうき」', { fill: C.ink, size: 42, pad: 36 }), t, frac(3, 0.35), 990, 128);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. ざらざらの かべでは ふちに すきまが のこり、くうきが はいって おちる
// ルーペで のぞいた ふちの ところ（したが かべ、ひだりが そと、みぎの ドームの したが なか）
function rimLens(kind, t, { flow = 0, lift = 0, uid = 'a' } = {}) {
  const Rr = 255, rough = kind === 'rough';
  let o = `<clipPath id="lens${uid}"><circle r="${Rr}"/></clipPath><circle r="${Rr}" fill="${Q.airBg}"/><g clip-path="url(#lens${uid})">`;
  // そとの つぶ
  const OUT = [[-205, -150], [-120, -190], [-40, -160], [-215, -60], [-150, -90], [-70, -70], [30, -200], [20, -90], [-225, 20], [-30, -230]];
  OUT.forEach(([x, y], i) => { const [jx, jy] = jit(i + (rough ? 30 : 0), t, 6); o += dot(x + jx, y + jy, 12); });
  // かべ
  if (rough) {
    let d = `M -280 ${Rr + 20} L -280 112`;
    for (let i = 0; i <= 14; i++) { const x = -260 + i * 40; d += ` L ${x - 20} ${i % 2 ? 112 : 124} L ${x} ${i === 4 ? 64 : 80 + (i % 3) * 6}`; }
    d += ` L 300 118 L 300 ${Rr + 20} Z`;
    o += `<path d="${d}" fill="${Q.rough}" stroke="${Q.roughD}" stroke-width="6" stroke-linejoin="round"/>`;
    for (let i = 0; i < 16; i++) o += `<circle cx="${-240 + rnd(i, 81) * 480}" cy="${150 + rnd(i, 82) * 90}" r="${4 + rnd(i, 83) * 5}" fill="${Q.roughD}" opacity="0.7"/>`;
  } else {
    o += `<rect x="-280" y="62" width="580" height="${Rr}" fill="${Q.glass}" stroke="${Q.glassD}" stroke-width="6"/><path d="M -230 92 L 230 92" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.7"/>`;
  }
  // ゴムの ふち（ひだりが ふちの はし、みぎへ ドームが たちあがる）
  const rub = `<path d="M -150 60 Q -172 60 -172 38 L -172 22 Q -172 -2 -148 -2 L -60 -2 Q 40 -20 150 -262 L 212 -262 Q 90 30 -10 60 Z" fill="${Q.cup}" stroke="${Q.cupD}" stroke-width="7" stroke-linejoin="round"/><path d="M -146 14 L -70 14" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.55"/>`;
  o += g(rub, { x: lift * 26, y: -lift * 70, r: -lift * 7 });
  // なかの つぶ
  const INN = [[150, 20], [205, -40], [135, -25], [190, 36], [232, 6], [178, -84], [222, -92], [92, 34], [236, -48]];
  const nIn = rough ? 2 + Math.floor(flow * 7.01) : 2;
  INN.slice(0, nIn).forEach(([x, y], i) => { const [jx, jy] = jit(i + 50, t, 5); o += dot(x + jx + lift * 20, y + jy, 12); });
  if (rough && flow > 0 && flow < 1) {
    // すきまを とおる つぶ
    for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; o += dot(lerp(-200, 90, ph), 76 + Math.sin(ph * 22) * 5, 9); }
  }
  if (!rough) {
    // はいれない つぶ
    const ph = (t * 0.8) % 1, w = 1 - Math.abs(2 * ph - 1), k = eo(w);
    o += dot(lerp(-250, -190, k), lerp(-10, 40, k), 12);
    if (w > 0.86) o += `<circle cx="-184" cy="42" r="${14 + (w - 0.86) * 150}" fill="none" stroke="${Q.air}" stroke-width="4" opacity="${(1 - (w - 0.86) / 0.14) * 0.9}"/>`;
  }
  o += `</g><circle r="${Rr}" fill="none" stroke="${C.blueUi}" stroke-width="18"/><path d="M -200 -120 A 230 230 0 0 1 -110 -205" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.9"/>`;
  return o;
}
const stageTxt = (x, y, s, fill) => `<text x="${x}" y="${y}" font-size="34" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${fill}" stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke" letter-spacing="0.04em">${s}</text>`;
SCENES.push({
  id: 'rough',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // A ざらざらの かべでは どうして おちる？
    const aO = 1 - prog(t, cue(1) - 0.6, 0.4);
    if (aO > 0) {
      let a = roughPanel(700, 190, 520, 560, 7, 110);
      a += pressFront(t, 0.2, frac(0, 0.3), frac(0, 0.42), 960, 420, 100, { fall: frac(0, 0.6), floorY: 790 });
      a += pop(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre }), t, frac(0, 0.75), 1420, 440);
      a += pop(badge('ざらざらの かべ', { fill: '#8a775a', size: 40 }), t, 0.3, 960, 130);
      out += g(a, { o: aO });
    }
    // B ルーペで ふちを のぞく
    const bO = Math.min(prog(t, cue(1) - 0.3, 0.5), 1 - prog(t, cue(4) - 0.6, 0.4));
    if (bO > 0) {
      const flow = clamp((t - cue(3) - 0.3) / Math.max(1, frac(3, 0.6) - cue(3) - 0.3));
      const lift = eo(prog(t, frac(3, 0.72), 0.7));
      let b = '';
      const LX = 470, RX = 1450, LY = 440;
      b += pop(rimLens('smooth', t, { uid: 's' }), t, cue(1) - 0.2, LX, LY);
      b += pop(badge('つるつるの まど', { fill: C.blueUi, size: 40 }), t, cue(1), LX, 130);
      b += pop(badge('ぴったり ふさぐ', { fill: C.accent, size: 44 }), t, frac(1, 0.55), LX, 760);
      const rIn = cue(2) - 0.2;
      b += pop(rimLens('rough', t, { flow, lift, uid: 'r' }), t, rIn, RX, LY);
      b += pop(badge('ざらざらの かべ', { fill: '#8a775a', size: 40 }), t, cue(2), RX, 130);
      const gp = win(t, frac(2, 0.5), cue(3) + 0.4, 0.3);
      if (gp > 0) b += `<path d="M ${RX - 60} ${LY + 84} L ${RX - 300} ${LY + 200}" stroke="${C.red}" stroke-width="6" stroke-linecap="round" opacity="${gp}"/><circle cx="${RX - 60}" cy="${LY + 84}" r="${20 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="7" opacity="${gp}"/>`;
      b += pop(badge('ほそい すきま', { fill: C.red, size: 40 }), t, frac(2, 0.5), RX - 360, LY + 240, { end: cue(3) + 0.4 });
      b += pop(badge('すきまが のこる', { fill: C.redUi, size: 44 }), t, frac(2, 0.6), RX, 760, { end: frac(3, 0.3) });
      b += pop(badge('くうきが はいって なかからも おす', { fill: Q.airD, size: 36 }), t, frac(3, 0.3), RX, 760, { end: frac(3, 0.72) });
      b += pop(badge('おちる！', { fill: C.red, size: 50, pad: 44 }), t, frac(3, 0.72), RX, 760);
      // ゴム・そと・なか の なまえ
      [[LX, cue(1) + 0.4], [RX, cue(2) + 0.3]].forEach(([x, st]) => {
        b += pop(stageTxt(-130, -120, 'そと', Q.airD) + stageTxt(176, -14, 'なか', Q.airD) + stageTxt(-92, 30, 'ゴム', '#a33d56'), t, st, x, LY);
      });
      b += kidShow('K', t, 905, 835, { s: 0.8, start: cue(1) + 0.2, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    // C せつめいしょ：つかえる・つかえない
    const cO = prog(t, cue(4) - 0.3, 0.5);
    if (cO > 0) {
      let c = '';
      const tile = (s) => { let o = `<rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" rx="14" fill="#f4f1ea" stroke="#cfc8b8" stroke-width="5"/>`; for (let i = 1; i < 3; i++) o += `<path d="M ${-s + i * s * 2 / 3} ${-s} L ${-s + i * s * 2 / 3} ${s} M ${-s} ${-s + i * s * 2 / 3} L ${s} ${-s + i * s * 2 / 3}" stroke="#cfc8b8" stroke-width="5"/>`; return o; };
      const mirror = (s) => `<rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" rx="14" fill="#dcecf3" stroke="#b58f4f" stroke-width="12"/><path d="M ${-s * 0.6} ${s * 0.5} L ${-s * 0.1} ${-s * 0.6} M ${-s * 0.2} ${s * 0.6} L ${s * 0.3} ${-s * 0.5}" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity="0.8"/>`;
      const frosted = (s) => { let o = `<rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" rx="14" fill="#e9eff1" stroke="${Q.glassD}" stroke-width="6"/>`; for (let i = 0; i < 46; i++) o += `<circle cx="${(-s + 10 + rnd(i, 91) * (s * 2 - 20)).toFixed(1)}" cy="${(-s + 10 + rnd(i, 92) * (s * 2 - 20)).toFixed(1)}" r="${3 + rnd(i, 93) * 3}" fill="#c3d0d6"/>`; return o; };
      const paper = (s) => { let o = `<rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" rx="14" fill="#f1e3cf" stroke="#d3bf9f" stroke-width="6"/>`; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o += `<path d="M ${-s + 26 + i * s * 0.47} ${-s + 34 + j * s * 0.47} q 10 -16 20 0 q -10 16 -20 0" fill="#dcc7a4"/>`; return o; };
      const cell = (ic, label, ok, st, x, y) => {
        const fk = ok ? 0 : eo(prog(t, st + 0.5, 0.5));
        return pop(ic + `<g transform="translate(${fk * 64} ${ok ? 0 : fk * 74}) rotate(${fk * 150}) scale(1 ${lerp(1, 0.6, fk)})">${cupFront(46, { hook: ok })}</g>` + text(0, 150, label, { size: 42, w: 900 }), t, st, x, y);
      };
      c += pop(card(800, 560, { fill: '#f1f7f1' }), t, cue(4) - 0.2, 500, 470) + pop(card(800, 560, { fill: '#fbf1ee' }), t, cue(4), 1420, 470);
      c += pop(`<circle cx="-150" cy="0" r="40" fill="none" stroke="${C.green}" stroke-width="14"/>` + text(-80, 2, 'つかえる', { size: 60, w: 900, anchor: 'start', fill: C.accent }), t, cue(4), 500, 270);
      c += pop(cross(-190, 0, 0.55) + text(-120, 2, 'つかえない', { size: 60, w: 900, anchor: 'start', fill: C.redUi }), t, cue(4) + 0.2, 1420, 270);
      c += cell(tile(100), 'タイル', true, frac(4, 0.2), 320, 480) + cell(mirror(100), 'かがみ', true, frac(4, 0.3), 680, 480);
      c += cell(frosted(100), 'すりガラス', false, frac(4, 0.5), 1240, 480) + cell(paper(100), 'かべがみ', false, frac(4, 0.62), 1600, 480);
      c += pop(badge('きゅうばんの せつめいしょ より', { fill: C.ochre, size: 36 }), t, cue(4) + 0.1, 960, 130);
      out += g(c, { o: cO });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(-432, 2, 'まわりの くうきが おして いるから', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['おすと くうきが でる', Q.cupD], ['なかの くうきが うすく なる', '#6d9fd0'], ['そとの くうきが おしつける', Q.airD]], t, 960, 660, { start: 2.6, step: 0.9, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const items = [
        [`<rect x="-62" y="-44" width="58" height="88" rx="8" fill="${Q.glass}" stroke="${Q.glassD}" stroke-width="5"/><rect x="4" y="-44" width="58" height="88" rx="8" fill="${Q.rough}" stroke="${Q.roughD}" stroke-width="5"/><g transform="translate(-33 0)">${cupFront(18, { hook: false })}</g><g transform="translate(33 0)">${cupFront(18, { hook: false })}</g>`, 'まどや かがみと、ざらざらの かべで くらべる', C.ink],
        [`<g transform="translate(0 0)">${cupFront(44, { hook: false })}</g><circle r="52" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="14 10"/>`, 'ふちが ぴったり ついて いるか みる', C.ink],
        [`<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 }), 'ためす ときは おとなと いっしょに', C.red],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 48, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, [350, 490, 630][i]);
      });
      b += pop(text(110, 0, 'ぶらさがらない・かおや からだに つけない', { size: 44, w: 900, anchor: 'start', fill: C.red }), t, frac(3, 0.38), 230, 706);
      b += pop(`<g transform="scale(-1 1)">${chameleon(NOW.t, { holdLens: true })}</g>`, t, cue(1) + 0.8, 1660, 830, { s: 0.85 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 9. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'もっと くわしくは サイトの「きゅうばん」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR), 372, face(kR));
    out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
    return out;
  },
});

// ---------- 描く ----------
const svg = document.getElementById('stage');
const capEl = document.querySelector('#cap span');
function sceneDur(i) { return window.TL ? TL.scenes[i].dur : 10; }
function show(i, t) {
  const sc = SCENES[i];
  const D = sceneDur(i);
  NOW = { i, t };
  const edge = i === 0 ? 1 - prog(t, D - 0.3, 0.3) : i === SCENES.length - 1 ? prog(t, 0, 0.3) : Math.min(prog(t, 0, 0.3), 1 - prog(t, D - 0.3, 0.3));
  svg.innerHTML = DEFS + sc.draw(t) + (edge < 1 ? `<rect width="1920" height="1080" fill="${C.paper}" opacity="${1 - edge}"/>` : '');
  const L = SL().find(l => l.who === 'N' && l.text && t >= l.start - 0.15 && t < l.end + 0.35);
  capEl.textContent = L ? L.text : '';
  capEl.className = sc.night ? 'night' : '';
  capEl.style.opacity = L ? String(win(t, L.start - 0.15, L.end + 0.35, 0.15)) : '0';
}
window.sceneDur = sceneDur;
window.SCENES = SCENES;
window.show = show;
window.TOTAL = SCENES.reduce((a, s, i) => a + sceneDur(i), 0);
