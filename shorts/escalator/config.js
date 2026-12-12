// エスカレーター ショート：縦の画面（1080×1920）用に、エスカレーターを横はば1080で描きなおした。
// 上（y 80〜380）は問い、下（y 1290〜）はテロップなので、絵は y 400〜1250 に置く。
(() => {
Object.assign(C, { accent: '#14b86a', blueUi: '#2a7cf6', redUi: '#ff4d5a', red: '#ff4d4d', ochre: '#ffab1f', ink: '#22305c' });
const BIG = (str, size, fill = C.ink) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.03em" fill="${fill}" stroke="#fff" stroke-width="${size * 0.18}" paint-order="stroke" stroke-linejoin="round">${str}</text>`;
const BG = (col, dot) => `<rect width="1080" height="1920" fill="${col}"/>` +
  Array.from({ length: 60 }, (_, k) => { const x = (k % 6) * 200 + ((k / 6 | 0) % 2) * 100 + 40, y = (k / 6 | 0) * 200 + 60; return `<circle cx="${x}" cy="${y}" r="16" fill="${dot}"/>`; }).join('');
const STP = '#a9b4c2', STP_D = '#7f8a99', YEL = '#ffcc1f', FL = '#f2c98f', FL_D = '#d9a965', MET = '#8d9196';
// 段の前のはしがたどる輪（30度の坂）
const E = { A: [120, 1110], B: [280, 1110], C: [840, 787], D: [975, 787], R: 74, OFF: 150, LO: 200, HI: 915 };
const SEG = (() => {
  const { A, B, C, D, R, OFF } = E;
  const L = (p, q) => ({ k: 'L', p, q, len: Math.hypot(q[0] - p[0], q[1] - p[1]) });
  const Arc = (c, a0, a1) => ({ k: 'A', c, a0, a1, len: Math.abs(a1 - a0) * R });
  return [L(A, B), L(B, C), L(C, D), Arc([D[0], D[1] + R], -Math.PI / 2, Math.PI / 2),
    L([D[0], D[1] + OFF], [C[0], C[1] + OFF]), L([C[0], C[1] + OFF], [B[0], B[1] + OFF]), L([B[0], B[1] + OFF], [A[0], A[1] + OFF]), Arc([A[0], A[1] + R], Math.PI / 2, Math.PI * 1.5)];
})();
const LEN = SEG.reduce((a, s) => a + s.len, 0);
const N = 44, SS = LEN / N;
function pos(d) {
  d = ((d % LEN) + LEN) % LEN;
  for (let i = 0; i < SEG.length; i++) {
    const s = SEG[i];
    if (d <= s.len || i === SEG.length - 1) {
      const u = clamp(d / s.len);
      if (s.k === 'L') return { x: lerp(s.p[0], s.q[0], u), y: lerp(s.p[1], s.q[1], u), a: Math.atan2(s.q[1] - s.p[1], s.q[0] - s.p[0]), seg: i };
      const th = lerp(s.a0, s.a1, u);
      return { x: s.c[0] + Math.cos(th) * E.R, y: s.c[1] + Math.sin(th) * E.R, a: th + Math.PI / 2, seg: i };
    }
    d -= s.len;
  }
}
const loopD = (() => {
  const { A, B, C, D, R, OFF } = E;
  return `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${C[0]} ${C[1]} L ${D[0]} ${D[1]} A ${R} ${R} 0 0 1 ${D[0]} ${D[1] + OFF} L ${C[0]} ${C[1] + OFF} L ${B[0]} ${B[1] + OFF} L ${A[0]} ${A[1] + OFF} A ${R} ${R} 0 0 1 ${A[0]} ${A[1]} Z`;
})();
function step(d, { hl = null, o = 1 } = {}) {
  const f = pos(d), r = pos(d - SS + 3), T = 36;
  if (f.seg <= 2 && r.seg <= 2) {
    const col = hl || STP;
    return `<g opacity="${o}"><path d="M ${r.x} ${f.y} L ${f.x} ${f.y} L ${f.x} ${f.y + T} L ${r.x} ${r.y + T} L ${r.x} ${r.y} Z" fill="${col}" stroke="${mix(col, '#000000', 0.25)}" stroke-width="2"/>` +
      `<line x1="${r.x + 3}" y1="${f.y + 3}" x2="${f.x - 3}" y2="${f.y + 3}" stroke="${YEL}" stroke-width="6"/></g>`;
  }
  const m = pos(d - SS / 2), col = hl || STP_D;
  return `<g opacity="${o}" transform="translate(${m.x} ${m.y}) rotate(${m.a * 180 / Math.PI})"><rect x="${-SS / 2 + 2}" y="0" width="${SS - 4}" height="${T}" rx="4" fill="${col}" stroke="${mix(col, '#000000', 0.25)}" stroke-width="2"/><line x1="${-SS / 2 + 6}" y1="${T - 3}" x2="${SS / 2 - 6}" y2="${T - 3}" stroke="${YEL}" stroke-width="5" opacity="0.8"/></g>`;
}
function gearV(cx, cy, r, ang, col = '#6d7277') {
  let s = `<g transform="translate(${cx} ${cy}) rotate(${ang * 180 / Math.PI})">`;
  for (let i = 0; i < 12; i++) s += `<rect x="-8" y="${-r - 10}" width="16" height="20" rx="3" fill="${col}" transform="rotate(${i * 30})"/>`;
  return s + `<circle r="${r}" fill="${col}"/><circle r="${r * 0.45}" fill="${mix(col, '#ffffff', 0.35)}"/><circle r="${r * 0.15}" fill="${col}"/></g>`;
}
// エスカレーター全体（下の階の床 y 1050、上の階の床 y 773）
function esc(t, { xray = 0, base = null, speed = 46, hl = -1, hlCol = '#ff8a1f', dim = 1, chain = 0 } = {}) {
  const off = base !== null ? base : t * speed, { A, B, C, D, R, OFF, LO, HI } = E;
  let s = BG('#fff4e2', '#ffe9c8');
  // 下の階のゆか
  const under = `<rect x="0" y="${B[1] + 30}" width="1080" height="${1920 - B[1] - 30}" fill="${FL_D}"/>`;
  if (xray > 0) {
    s += g(`<path d="M 60 ${A[1] + 20} L ${B[0] + 30} ${B[1] + 20} L ${C[0] + 30} ${C[1] + 20} L 1040 ${C[1] + 20} L 1040 ${D[1] + OFF + 70} L ${C[0] + 60} ${C[1] + OFF + 70} L ${B[0] + 60} ${B[1] + OFF + 70} L 60 ${A[1] + OFF + 70} Z" fill="#5f6a74" opacity="0.18"/>`, { o: xray });
    if (chain > 0) s += g(`<path d="${loopD}" fill="none" stroke="#c98a3a" stroke-width="9" stroke-dasharray="16 10" stroke-dashoffset="${-off}" transform="translate(0 15)"/>`, { o: chain * xray });
    s += g(gearV(D[0], D[1] + R, 52, off / R) + gearV(A[0], A[1] + R, 52, off / R), { o: xray });
    let st = '';
    for (let i = 0; i < N; i++) { const d = i * SS + off, p = pos(d); if (p.seg >= 3) st += step(d, { hl: i === hl ? hlCol : null, o: i === hl ? 1 : dim }); }
    s += g(st, { o: xray });
  }
  let up = '';
  for (let i = 0; i < N; i++) { const d = i * SS + off, p = pos(d); if (p.seg <= 2) up += step(d, { hl: i === hl ? hlCol : null, o: i === hl ? 1 : dim }); }
  s += `<clipPath id="escV"><rect x="${LO}" y="0" width="${HI - LO}" height="1920"/></clipPath><g clip-path="url(#escV)">${up}</g>`;
  // 横の板（ふつうのときは裏がわをかくす）
  const side = `<path d="M ${LO} ${B[1] + 32} L ${B[0]} ${B[1] + 32} L ${C[0]} ${C[1] + 32} L 1080 ${C[1] + 32} L 1080 ${D[1] + OFF + 80} L ${C[0] + 60} ${C[1] + OFF + 80} L ${B[0] + 60} ${B[1] + OFF + 80} L ${LO} ${B[1] + OFF + 80} Z" fill="#c9d3dd"/><path d="M ${LO} ${B[1] + 32} L ${B[0]} ${B[1] + 32} L ${C[0]} ${C[1] + 32} L 1080 ${C[1] + 32}" fill="none" stroke="#aab4be" stroke-width="6"/>`;
  s += g(side, { o: 1 - xray * 0.9 });
  // ゆか
  s += `<rect x="0" y="${B[1] - 8}" width="${LO + 8}" height="${xray > 0 ? 26 : 1920}" fill="${FL}"/>`;
  if (xray < 1) s += g(`<rect x="0" y="${B[1] + 18}" width="${LO + 8}" height="1920" fill="${FL}"/>`, { o: 1 - xray });
  s += `<rect x="${HI - 8}" y="${C[1] - 8}" width="${1088 - HI}" height="26" fill="${FL}"/>`;
  if (xray < 1) s += g(`<rect x="${HI - 8}" y="${C[1] + 18}" width="${1088 - HI}" height="${OFF + 60}" fill="${mix(FL, '#000000', 0.1)}"/>`, { o: 1 - xray });
  s += `<rect x="0" y="${B[1] + OFF + 80}" width="1080" height="800" fill="${FL}"/>`;
  // くし
  const comb = (x, y, dir) => `<path d="M ${x} ${y} L ${x + dir * 24} ${y + 7} L ${x} ${y + 14}" fill="${MET}"/>`;
  s += comb(LO + 8, B[1] - 8, 1) + comb(HI - 8, C[1] - 8, -1);
  // 手すり
  const hy = 150;
  s += `<path d="M ${LO - 50} ${B[1] - 20} L ${LO - 50} ${B[1] - hy + 10} L ${B[0]} ${B[1] - hy + 10} L ${C[0]} ${C[1] - hy + 10} L ${HI + 50} ${C[1] - hy + 10} L ${HI + 50} ${C[1] - 20} L ${C[0]} ${C[1] - 20} L ${B[0]} ${B[1] - 20} Z" fill="#cfe7f3" opacity="0.4"/>`;
  s += `<path d="M ${LO - 70} ${B[1] - hy} L ${B[0]} ${B[1] - hy} L ${C[0]} ${C[1] - hy} L ${HI + 70} ${C[1] - hy}" fill="none" stroke="#2c3340" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s;
}
const ring = (x, y, r, col, t, o = 1) => g(`<circle r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-dasharray="18 12" stroke-dashoffset="${-t * 30}"/>`, { x, y, o });
const dOf = (seg, x) => { let d = 0; for (let i = 0; i < seg; i++) d += SEG[i].len; const s = SEG[seg]; return d + Math.hypot(x - s.p[0], (s.q[1] - s.p[1]) / (s.q[0] - s.p[0]) * (x - s.p[0])); };

window.SHORT = {
  words: ['階段', '消えて', 'どこへ', 'チェーン', '大きな輪', 'くるっと', '向きを変え', '床の下', '裏がわ', '乗り口'],
  capMax: 11,
  override: {
    // 1. 乗り口から出てきた段が、上の降り口で床にすいこまれて消える
    hook(t) {
      const { LO, HI, B } = E, CC = E.C;
      // オレンジの段：乗り口(LO) → 降り口(HI) まで、N1 の なかばで消える
      const tA = 0.6, tB = cue(1) + 1.8, dA = dOf(0, LO) + SS, dB = dOf(2, HI) + 4;
      const base = lerp(dA, dB, (t - tA) / (tB - tA));
      let out = esc(t, { base, hl: 0 });
      const p = pos(base - SS / 2);
      if (t < tB) out += g(`<circle r="62" fill="none" stroke="#ff8a1f" stroke-width="7" opacity="0.85"/>`, { x: p.x, y: p.y + 4, o: prog(t, tA + 0.2, 0.4) });
      out += pop(badge('でてくる', { fill: C.blueUi, size: 46, pad: 30 }), t, cue(0) + 0.6, 600, 1220, { end: cue(1) });
      out += ring(HI - 20, CC[1], 90, C.red, t, win(t, tB - 0.6, cueE(3) + 0.5, 0.3));
      out += pop(badge('きえた！', { fill: C.red, size: 56, pad: 36 }), t, tB, 820, 520, { end: cueE(3) + 0.5 });
      out += kidShow('S', t, 110, B[1] - 8, { s: 0.5, start: 0.3, n: 0, look: [6, -9], side: 'right' });
      out += pop(BIG('？', 200, C.ochre), t, cue(3) + 0.5, 300, 560);
      return out;
    },
    // 2. 中を見ると、段はチェーンでつながった大きな輪
    loop(t) {
      const xr = eio(prog(t, 0.1, 1.0));
      let out = esc(t, { xray: xr, chain: prog(t, cue(0) + 1.0, 0.6) });
      out += pop(badge('なかを のぞくと…', { fill: '#5a6670', size: 46, pad: 32 }), t, 0.2, 540, 480, { end: cue(0) + 1.4 });
      out += pop(badge('チェーン', { fill: '#a8702c', size: 50, pad: 34 }), t, cue(0) + 1.6, 540, 520, { end: cue(1) + 0.2 });
      const lk = prog(t, cue(1) + 0.1, 2.0);
      if (lk > 0) out += `<path d="${loopD}" fill="none" stroke="${C.ochre}" stroke-width="18" stroke-linejoin="round" opacity="0.6" pathLength="1" stroke-dasharray="${lk} 1" transform="translate(0 15)"/>`;
      out += pop(badge('おおきな わっか', { fill: C.ochre, size: 60, pad: 40 }), t, cue(1) + 0.9, 540, 520);
      out += kidShow('B', t, 110, E.B[1] - 8, { s: 0.48, start: cue(2) - 0.8, n: 0, side: 'right' });
      return out;
    },
    // 3. 上でくるっと向きを変え、床の下の裏がわを通って、乗り口までもどる
    return(t) {
      const t0 = cue(0) + 0.3, t1 = cueE(2) + 0.4;
      const dStart = dOf(2, E.HI) - 6, dEnd = LEN + dOf(0, E.LO) + SS;
      const base = dStart + (dEnd - dStart) * (t - t0) / (t1 - t0);
      let out = esc(t, { xray: 1, base, hl: 0, dim: 0.5, chain: 0.6 });
      const p = pos(base - SS / 2);
      out += `<circle cx="${p.x}" cy="${p.y}" r="62" fill="none" stroke="#ff8a1f" stroke-width="7" opacity="0.85"/>`;
      out += pop(badge('くるっと むきを かえる', { fill: '#ff8a1f', size: 50, pad: 34 }), t, cue(0) + 1.2, 600, 560, { end: cue(1) + 0.3 });
      out += pop(badge('ゆかの したの うらがわを とおる', { fill: '#5a6670', size: 44, pad: 32 }), t, cue(1) + 0.6, 540, 560, { end: cue(2) + 0.3 });
      const ak = win(t, cue(1) + 0.4, cue(2) + 0.3, 0.3);
      if (ak > 0) out += g(arrow2(760, 1060, 430, 1250, '#5a6670', 14), { o: ak });
      out += pop(badge('また でて くる！', { fill: C.blueUi, size: 56, pad: 36 }), t, cue(2) + 1.4, 540, 560);
      return out;
    },
  },
  outro(t) {
    let out = BG('#e6f8ee', '#d2f1df');
    out += pop(badge('こたえ', { fill: C.accent, size: 64, pad: 50 }), t, 0.1, 540, 480);
    out += g(BIG('ゆかの したを とおって', 70), { x: 540, y: 650, o: prog(t, 0.3, 0.3) });
    out += g(BIG('のりくちへ もどる！', 104, '#ff8a1f'), { x: 540, y: 800, o: prog(t, 0.6, 0.3), s: lerp(0.8, 1, back(prog(t, 0.6, 0.45))) });
    out += pop(g(`<g transform="scale(0.7)">${warnIcon}</g>`) + text(60, 4, 'くしの ところに てを ふれないでね', { size: 42, w: 900, fill: C.red, anchor: 'start' }), t, 1.2, 140, 960);
    out += pop(badge('ほんぺんで もっと くわしく！', { fill: C.blueUi, size: 50, pad: 40 }), t, 1.6, 540, 1110);
    return out;
  },
};
})();
