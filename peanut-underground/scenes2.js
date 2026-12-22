// みのまわり図鑑 動画「ピーナッツは どうやって つちに もぐるの？」

// ---------- 落花生の道具 ----------
const PN = { sky: '#cfeaf7', skyAut: '#f8e2c6', dawn: '#ffd9b8', soil: '#8f5f3a', soilD: '#74492a', soilL: '#b07d52', grass: '#86c063', stem: '#5d9a3c', leaf: '#5aa646', leafD: '#3f8433', fl: '#ffd21f', flD: '#f08a1c', wilt: '#b9975a', peg: '#a6cc74', pegD: '#6d9442', ov: '#f3f6cf', pod: '#e6c890', podD: '#a9844a', root: '#d9b98c' };
const ptsD = pts => 'M ' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ');
const arrow = (x1, y1, x2, y2, col = C.ochre, sw = 12, h = 26) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = q => `${(x2 - Math.cos(a + q) * h).toFixed(1)} ${(y2 - Math.sin(a + q) * h).toFixed(1)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/><path d="M ${p(0.6)} L ${x2} ${y2} L ${p(-0.6)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
// 4まいの小葉がついた葉（つけ根が原点、上へ）
const leaf4 = () => {
  const lf = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="42" transform="rotate(${r} ${x} ${y})" fill="${PN.leaf}" stroke="${PN.leafD}" stroke-width="4"/>`;
  return `<line x1="0" y1="0" x2="0" y2="-100" stroke="${PN.stem}" stroke-width="8" stroke-linecap="round"/>` + lf(-34, -72, -55) + lf(34, -72, 55) + lf(-22, -132, -18) + lf(22, -132, 18);
};
// 花（つけ根が原点、上へ）。open 0..1：ひらく。wilt 0..1：しぼむ
function flower(open = 1, wilt = 0) {
  const c = mix(PN.fl, PN.wilt, wilt), c2 = mix(PN.flD, '#8f6a34', wilt), sc = Math.max(0.001, open) * (1 - 0.45 * wilt);
  return `<line x1="0" y1="0" x2="0" y2="-46" stroke="${mix('#d9e58a', PN.wilt, wilt)}" stroke-width="7" stroke-linecap="round"/>` +
    `<g transform="translate(0 -50) rotate(${wilt * 75}) scale(${sc})"><ellipse cx="0" cy="-30" rx="44" ry="36" fill="${c}" stroke="${c2}" stroke-width="4"/><path d="M -14 -22 L -20 -48 M 0 -20 L 0 -52 M 14 -22 L 20 -48" stroke="${c2}" stroke-width="4" stroke-linecap="round"/><ellipse cx="0" cy="-4" rx="20" ry="15" fill="${mix('#ffb300', PN.wilt, wilt)}" stroke="${c2}" stroke-width="4"/></g>`;
}
// さや（まん中が原点、横向き）。k 0..1：大きさ
function pod(k = 1) {
  const s = Math.max(0.001, k);
  return `<g transform="scale(${s})"><path d="M -72 0 C -72 -42 -22 -40 0 -26 C 22 -40 72 -42 72 0 C 72 42 22 40 0 26 C -22 40 -72 42 -72 0 Z" fill="${PN.pod}" stroke="${PN.podD}" stroke-width="${5 / Math.max(s, 0.3)}"/><path d="M -50 -18 Q -40 0 -50 18 M -28 -26 Q -18 0 -28 26 M 28 -26 Q 18 0 28 26 M 50 -18 Q 40 0 50 18" fill="none" stroke="${PN.podD}" stroke-width="3" opacity="0.6"/></g>`;
}
// 株（根もとが原点）。fls：花の [open, wilt] を4つまで
const FP = [[-78, -64, -45], [62, -74, 38], [-18, -112, -8], [104, -44, 62]];
function bush(fls = []) {
  let o = '';
  [-62, -34, -8, 20, 48, 70].forEach((a, i) => {
    const L = 150 + (i % 3) * 30, r = a * Math.PI / 180, x = Math.sin(r) * L, y = -Math.cos(r) * L;
    o += `<path d="M 0 0 Q ${x * 0.3} ${y * 0.7} ${x} ${y}" fill="none" stroke="${PN.stem}" stroke-width="11" stroke-linecap="round"/>`;
    o += `<g transform="translate(${x} ${y}) rotate(${a}) scale(0.8)">${leaf4()}</g><g transform="translate(${x * 0.45} ${y * 0.62}) rotate(${a + (i % 2 ? 55 : -55)}) scale(0.6)">${leaf4()}</g>`;
  });
  fls.forEach((f, i) => { if (f && f[0] > 0) o += `<g transform="translate(${FP[i][0]} ${FP[i][1]}) rotate(${FP[i][2]}) scale(0.7)">${flower(f[0], f[1] || 0)}</g>`; });
  return o;
}
// 土の中の部分（根もとが原点）：根と、しぼうへいの先のさや
const UG = [[-52, -44, -140, 84], [48, -50, 132, 74], [-20, -30, -62, 128], [30, -30, 60, 134]];
function underground(podO = 1, pegO = 1) {
  let o = '';
  [-50, -22, 4, 28, 54].forEach((x, i) => { o += `<path d="M 0 0 Q ${x * 0.4} ${60 + i * 6} ${x} ${130 + (i % 2) * 34}" fill="none" stroke="${PN.root}" stroke-width="6" stroke-linecap="round"/>`; });
  UG.forEach(([x0, y0, x1, y1]) => {
    if (pegO > 0) o += `<path d="M ${x0} ${y0} Q ${x1} ${y0} ${x1} ${y1 - 18}" fill="none" stroke="${PN.peg}" stroke-width="8" stroke-linecap="round" opacity="${pegO}"/>`;
    if (podO > 0) o += `<g transform="translate(${x1} ${y1})" opacity="${podO}">${pod(0.52)}</g>`;
  });
  return o;
}
// 空と土。gy：地面の高さ。col：空の色
function field(gy, col = PN.sky) {
  let o = `<rect width="1920" height="${gy + 2}" fill="${col}"/><rect y="${gy}" width="1920" height="900" fill="${PN.soil}"/><rect y="${gy}" width="1920" height="20" fill="${PN.grass}"/>`;
  for (let i = 0; i < 26; i++) o += `<ellipse cx="${rnd(i, 11) * 1920}" cy="${gy + 50 + rnd(i, 12) * 380}" rx="${8 + rnd(i, 13) * 10}" ry="6" fill="${PN.soilD}" opacity="0.55"/>`;
  return o;
}
const sunP = (x, y, r = 60) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="#fff3b8" opacity="0.5" filter="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd94a"/>`;

// ---------- 大きくした絵（花の根もとから しぼうへい が のびる） ----------
const ZG = 620, ZN = [640, 300], ZP = [[650, 312], [820, 330], [820, ZG]], ZEND = 740;
function pegPt(u) {
  if (u <= 0.75) { const k = u / 0.75, a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k; return [a * ZP[0][0] + b * ZP[1][0] + c * ZP[2][0], a * ZP[0][1] + b * ZP[1][1] + c * ZP[2][1]]; }
  return [820, lerp(ZG, ZEND, (u - 0.75) / 0.25)];
}
// u：しぼうへいののび（0..1、0.75 で地面）。open/wilt：花。podK：さや。tipHi：先を光らせる
function zoomView(t, { u = 0, open = 1, wilt = 0, podK = 0, tipHi = 0, cam = 0, col = PN.sky } = {}) {
  let o = field(ZG, col);
  o += `<path d="M 230 ${ZG + 6} Q 400 420 ${ZN[0]} ${ZN[1]} Q 800 230 960 150" fill="none" stroke="${PN.stem}" stroke-width="26" stroke-linecap="round"/>`;
  o += `<g transform="translate(960 150) rotate(58) scale(1.25)">${leaf4()}</g><g transform="translate(${ZN[0] - 6} ${ZN[1] - 4}) rotate(-62) scale(1.25)">${leaf4()}</g><g transform="translate(400 440) rotate(-80) scale(1.05)">${leaf4()}</g>`;
  // しぼうへい
  if (u > 0) {
    const pts = []; for (let i = 0; i <= 60; i++) pts.push(pegPt(u * i / 60));
    o += `<path d="${ptsD(pts)}" fill="none" stroke="${PN.pegD}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="${ptsD(pts)}" fill="none" stroke="${PN.peg}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // 先の「実のもと」
  const [tx, ty] = pegPt(u), [qx, qy] = pegPt(Math.max(0, u - 0.03)), ang = u > 0.03 ? Math.atan2(ty - qy, tx - qx) * 180 / Math.PI - 90 : -70;
  if (podK > 0) o += g(pod(podK), { x: tx, y: ty + 14 });
  if (podK < 0.25) o += `<g transform="translate(${tx} ${ty}) rotate(${ang})" opacity="${1 - podK * 4}">` + (tipHi > 0 ? `<circle r="${30 + 8 * Math.sin(t * 6)}" fill="#fff6b0" opacity="${0.7 * tipHi}" filter="url(#soft)"/>` : '') + `<path d="M -11 -8 Q -12 16 0 30 Q 12 16 11 -8 Z" fill="${PN.ov}" stroke="${PN.pegD}" stroke-width="5" stroke-linejoin="round"/></g>`;
  // 花
  o += `<g transform="translate(${ZN[0]} ${ZN[1]}) rotate(-8) scale(1.55)">${flower(open, wilt)}</g>`;
  return cam ? `<g transform="translate(0 ${cam})">${o}</g>` : o;
}
// 右がわの名前と、指す線
function zlab(t, str, col, x0, y0, ly, t0, end, { size = 46, x = 1330 } = {}) {
  const o = win(t, t0, end, 0.3); if (o <= 0) return '';
  const w = tw(str, size, 700, 0.04) + 68;
  return g(`<line x1="${x0}" y1="${y0}" x2="${x - w / 2}" y2="${ly}" stroke="${col}" stroke-width="7" stroke-linecap="round"/><circle cx="${x0}" cy="${y0}" r="10" fill="${col}"/>`, { o }) + pop(badge(str, { fill: col, size }), t, t0, x, ly, { end });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;

// 1. つかみ：花は上で咲いたのに、実は土の中
SCENES.push({
  id: 'hook',
  draw(t) {
    const G = 640, aut = eio(prog(t, cue(1) - 0.3, 1.4));
    let out = field(G, mix(PN.sky, PN.skyAut, aut));
    out += g(sunP(1700, 150), { o: 1 - aut * 0.6 });
    const XS = [380, 860, 1340], podO = prog(t, cue(1) + 1.6, 0.9);
    const ghost = win(t, cue(2) + 0.3, cueE(3) + 0.4, 0.4);
    XS.forEach((x, i) => {
      const fls = [0, 1, 2, 3].map(j => [back(prog(t, cue(0) + 1.4 + i * 0.3 + j * 0.3, 0.5)) * (1 - prog(t, cue(1) - 0.2, 0.9)), 0]);
      if (podO > 0) out += g(underground(podO, 0), { x, y: G + 20, s: 1.15 });
      out += g(bush(fls), { x, y: G + 6, s: 1.15 });
    });
    // 花があった場所から実へ「？」
    if (ghost > 0) {
      const fx = XS[1] + FP[0][0] * 1.15 - 30, fy = G + 6 + FP[0][1] * 1.15 - 40;
      out += g(`<g transform="translate(${XS[1] + FP[0][0] * 1.15} ${G + 6 + FP[0][1] * 1.15}) rotate(${FP[0][2]}) scale(0.8)" opacity="0.75">${flower(1, 0)}</g>` +
        `<path d="M ${fx - 40} ${fy + 60} Q ${fx - 110} ${G + 40} ${XS[1] - 150} ${G + 86}" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="6 20" stroke-linecap="round"/>` +
        `<circle cx="${fx - 150}" cy="${G - 20}" r="44" fill="${C.ochre}"/>` + text(fx - 150, G - 16, '？', { size: 58, w: 900, fill: '#fff' }), { o: ghost });
    }
    out += pop(badge('なつ：きいろい はなが さく', { fill: C.accent, size: 48, pad: 40 }), t, cue(0) + 0.9, 860, 130, { end: cue(1) - 0.3 });
    out += pop(badge('あき：みは つちの なか', { fill: PN.soilD, size: 48, pad: 40 }), t, cue(1) + 0.9, 860, 130, { end: cueE(3) + 0.4 });
    out += kidShow('B', t, 1740, 840, { s: 0.56, start: cue(2) + 1.8, n: 0, side: 'left' });
    // 題名
    const t0 = cueE(3) + 0.5, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${PN.podD}">ピーナッツ</tspan>は どうやって</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="118" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${PN.soilD}">つち</tspan>に もぐるの？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(pod(1), { s: 1.3, r: -12 }), t, t0 + 1.8, 860, 770) + pop(g(pod(1), { s: 1.1, r: 14 }), t, t0 + 2.0, 1080, 780);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうやって つちの なかへ？', { size: 84, w: 900 }), t, 0.3, 880, 210);
    const opts = [['①', 'はなが じめんに おちて、そこから みが はえる'], ['②', 'はなの ねもとから、ほそい えが のびて もぐる'], ['③', 'ねっこの さきに、みが できる']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-660" y="-76" width="1320" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1300, 132) +
        `<circle cx="-570" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-570, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-500, 2, s, { size: 46, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 390 + i * 168);
    });
    out += kidShow('S', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1700, y: 220, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 花は朝ひらいて、その日のうちにしぼむ
SCENES.push({
  id: 'flower',
  draw(t) {
    const G = 690, d1 = cueE(1) - cue(1) + 0.4, P = (cueE(2) - cue(2) + 0.8) / 3;
    // 1日の進み（0 明け方 → 1 夕方）
    let d = -1, cyc = -1;
    if (t >= cue(1) - 0.2 && t < cue(2) - 0.3) d = prog(t, cue(1) - 0.2, d1);
    else if (t >= cue(2) - 0.3) { const q = (t - (cue(2) - 0.3)) / P; cyc = Math.min(2, Math.floor(q)); d = Math.min(1, q - cyc); }
    const lightK = d < 0 ? 1 : Math.sin(clamp(d) * Math.PI);
    let out = field(G, mix(PN.dawn, PN.sky, d < 0 ? 1 : Math.min(1, lightK * 1.6)));
    if (d >= 0) out += sunP(lerp(1080, 1820, d), 560 - Math.sin(d * Math.PI) * 380, 58);
    // 花：0 は cue0 で咲いて cue1 の1日でしぼむ。1〜3 は cue2 で1日に1つずつ
    const fls = [0, 1, 2, 3].map(j => {
      if (j === 0) { const op = back(prog(t, cue(0) + (cueE(0) - cue(0)) * 0.6, 0.6)); const w = t < cue(1) ? 0 : t < cue(2) - 0.3 ? prog(d, 0.55, 0.35) : 1; return [op * (1 - 0.5 * prog(t, cue(2), 1.0)), w]; }
      if (cyc < 0 || cyc < j - 1) return [0, 0];
      const dd = cyc === j - 1 ? d : 1;
      return [back(prog(dd, 0.08, 0.2)), prog(dd, 0.6, 0.3)];
    });
    out += g(bush(fls), { x: 620, y: G + 6, s: 1.5 });
    out += topBadge();
    out += pop(badge('たねまきから 40〜50にち', { fill: C.accent, size: 50, pad: 42 }), t, cue(0) + 1.0, 1300, 765, { end: cue(1) - 0.3 });
    out += pop(badge('あけがたに ひらく', { fill: PN.flD, size: 50, pad: 42 }), t, cue(1) + 0.3, 1300, 770, { end: cue(1) + d1 * 0.55 });
    out += pop(badge('そのひの うちに しぼむ', { fill: '#8f6a34', size: 50, pad: 42 }), t, cue(1) + d1 * 0.6, 1300, 770, { end: cue(2) - 0.3 });
    out += pop(badge('8がつの なかごろまで つぎつぎ さく', { fill: C.accent, size: 48, pad: 40 }), t, cue(2) + 0.5, 1280, 765);
    return out;
  },
});

// 4. 花の根もとから、下へのびる「しぼうへい」
SCENES.push({
  id: 'peg',
  draw(t) {
    const wilt = prog(t, cue(1) - 0.2, 1.2);
    const u = 0.2 * eio(prog(t, cue(1) + 0.6, cueE(1) - cue(1))) + 0.06 * eio(prog(t, cue(2), 1.5)) + 0.44 * eio(prog(t, cue(3) + 0.6, cueE(3) - cue(3) + 0.6));
    let out = zoomView(t, { u, open: 1, wilt }) + topBadge();
    const [tx, ty] = pegPt(u);
    // 実のもと（花の根もと）
    const r0 = win(t, cue(0) + 0.6, cue(1) - 0.1, 0.3);
    if (r0 > 0) out += g(`<circle cx="${ZP[0][0]}" cy="${ZP[0][1]}" r="${34 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="8"/>`, { o: r0 });
    out += zlab(t, 'はなの ねもとに「みの もと」', C.red, ZP[0][0] + 36, ZP[0][1], 312, cue(0) + 0.8, cue(1) - 0.1);
    out += pop(badge('じゅふんが すむと、ほそい えが のびる', { fill: PN.pegD, size: 44 }), t, cue(1) + 0.8, 1330, 250, { end: cue(2) - 0.2 });
    const m = pegPt(u * 0.6);
    out += zlab(t, 'しぼうへい', PN.pegD, m[0] + 14, m[1], 420, cue(2) + 0.3, cue(4) - 0.1, { size: 72 });
    const aO = win(t, cue(3) + 0.6, cue(4) - 0.1, 0.3);
    if (aO > 0) out += g(arrow(930, 380, 930, 560, PN.pegD, 14), { o: aO });
    out += pop(badge('みの もとを のせて、したへ', { fill: C.accent, size: 46 }), t, cue(3) + 1.2, 1330, 560, { end: cue(4) - 0.1 });
    out += kidShow('B', t, 1700, 845, { s: 0.52, start: cueE(3) - 0.5, n: 0, side: 'left', end: cue(5) + 0.4 });
    // 花びらは上に残る・土へ向かうのは実のもと
    const half = cue(5) + (cueE(5) - cue(5)) * 0.42;
    const r1 = prog(t, cue(5) + 0.4, 0.3), r2 = prog(t, half, 0.3);
    if (r1 > 0) out += g(`<circle cx="672" cy="196" r="78" fill="none" stroke="#8f6a34" stroke-width="8"/>`, { o: r1 });
    out += zlab(t, 'はなびらは うえに のこる', '#8f6a34', 750, 196, 196, cue(5) + 0.5, 1e9);
    if (r2 > 0) out += g(`<circle cx="${tx}" cy="${ty + 10}" r="${40 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="8"/>`, { o: r2 });
    out += zlab(t, 'つちへ むかうのは「みの もと」', C.red, tx + 42, ty + 10, ty + 10, half + 0.1, 1e9);
    return out;
  },
});

// 5. 空中にいるあいだは、育つのを待つ
SCENES.push({
  id: 'wait',
  draw(t) {
    const u = 0.7;
    let out = zoomView(t, { u, open: 1, wilt: 1 }) + topBadge();
    const [tx, ty] = pegPt(u);
    out += sunP(1790, 140, 56);
    // 光
    const lK = prog(t, cue(2) + 0.3, 0.6);
    if (lK > 0) out += `<path d="M 1750 170 L ${tx - 50} ${ty - 30} L ${tx + 60} ${ty + 50} L 1800 200 Z" fill="#fff3a0" opacity="${0.45 * lK * (0.85 + 0.15 * Math.sin(t * 4))}"/>`;
    out += pop(badge('すぐには おおきく ならない', { fill: C.accent, size: 46 }), t, cue(0) + 0.8, 1400, 235, { end: cue(2) - 0.2 });
    // 先を大きく見る
    const zK = prog(t, cue(1) + 0.2, 0.5), ZX = 1180, ZY = 480, ZR = 170;
    if (zK > 0) {
      let z = `<line x1="${tx + 14}" y1="${ty - 6}" x2="${ZX - ZR * 0.82}" y2="${ZY - ZR * 0.57}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="12 10"/><line x1="${tx + 10}" y1="${ty + 26}" x2="${ZX - ZR * 0.62}" y2="${ZY + ZR * 0.78}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="12 10"/>`;
      z += `<circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="#fffdf2" stroke="${C.ink}" stroke-width="8"/>`;
      z += `<path d="M ${ZX - 76} ${ZY - 150} L ${ZX - 76} ${ZY - 20} Q ${ZX - 80} ${ZY + 90} ${ZX} ${ZY + 150} Q ${ZX + 80} ${ZY + 90} ${ZX + 76} ${ZY - 20} L ${ZX + 76} ${ZY - 150}" fill="${PN.ov}" stroke="${PN.pegD}" stroke-width="9" stroke-linejoin="round"/>`;
      [[-16, -14], [16, -14], [-16, 16], [16, 16]].forEach(([x, y]) => { z += `<circle cx="${ZX + x}" cy="${ZY + 20 + y}" r="17" fill="#f6b36a" stroke="#c97f2e" stroke-width="4"/>`; });
      const zz = 0.5 + 0.5 * Math.sin(t * 2.2);
      z += text(ZX + 96, ZY - 70 - zz * 10, 'z', { size: 44, w: 900, fill: C.blueUi }) + text(ZX + 128, ZY - 112 - zz * 14, 'Z', { size: 60, w: 900, fill: C.blueUi });
      out += g(z, { o: zK });
      out += pop(badge('そだつのを とめて、まって いる', { fill: C.blueUi, size: 46 }), t, cue(1) + 1.0, 1150, 730, { end: cue(3) - 0.2 });
    }
    out += pop(badge('ひかりが そだちを とめる', { fill: '#c98a00', size: 48, pad: 40 }), t, cue(2) + 0.9, 1400, 235);
    out += kidShow('K', t, 1770, 850, { s: 0.7, start: cueE(2) - 0.6, n: 0, side: 'left' });
    return out;
  },
});

// 6. 土に入ると、横向きにふくらむ
SCENES.push({
  id: 'swell',
  draw(t) {
    const cam = -170 * eio(prog(t, 0.1, 1.4));
    const u = lerp(0.7, 1, eio(prog(t, cue(0) + 0.6, cueE(0) - cue(0))));
    const podK = 0.3 * eio(prog(t, cue(2) + (cueE(2) - cue(2)) * 0.45, 2.0)) + 0.7 * eio(prog(t, cue(4) + 0.3, 2.2));
    const tipHi = win(t, cue(1) + 0.2, cue(2) + 1.5, 0.4);
    let out = zoomView(t, { u, open: 1, wilt: 1, podK, tipHi, cam }) + topBadge();
    const PX = 820, PY = ZEND + 14 - 170, GY = ZG - 170;
    const a0 = win(t, cue(0) + 0.5, cue(1) - 0.2, 0.3);
    if (a0 > 0) out += g(arrow(930, GY - 90, 930, GY + 90, PN.ov, 14), { o: a0 });
    out += pop(badge('つちの なかへ おしこむ', { fill: C.accent, size: 46 }), t, cue(0) + 1.0, 1330, 560, { end: cue(1) - 0.2 });
    out += stack2(t, [['くらい つちの なか', '#4a3320'], ['また そだちはじめる', C.accent]], cue(1) + 0.4, 1330, 540, (cueE(1) - cue(1)) * 0.5, cue(2) - 0.2);
    const hA = win(t, cue(2) + (cueE(2) - cue(2)) * 0.45, cue(3) - 0.2, 0.3);
    if (hA > 0) out += g(arrow(PX + 70, PY, PX + 150, PY, '#fff', 12) + arrow(PX - 70, PY, PX - 150, PY, '#fff', 12), { o: hA });
    out += stack2(t, [['えは したへ のびるのを やめる', PN.pegD], ['さやが よこむきに ふくらむ', PN.podD]], cue(2) + 0.5, 1340, 540, (cueE(2) - cue(2)) * 0.45, cue(3) - 0.2);
    out += pop(badge('およそ 9にちで 2〜3ミリの さや', { fill: C.blueUi, size: 46 }), t, cue(3) + 0.8, 1340, 580, { end: cue(4) - 0.2 });
    // 深さ
    const dO = win(t, cue(4) + 0.4, 1e9, 0.3);
    if (dO > 0) {
      const bx = 620;
      out += g(`<path d="M ${bx + 18} ${GY + 22} L ${bx} ${GY + 22} L ${bx} ${PY} L ${bx + 18} ${PY}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { o: dO });
      out += pop(badge('じめんから すうセンチ', { fill: C.blueUi, size: 46 }), t, cue(4) + 0.8, 320, (GY + 22 + PY) / 2);
    }
    out += kidShow('S', t, 1700, 845, { s: 0.5, start: cueE(4) - 0.6, n: 0, side: 'left' });
    return out;
  },
});
function stack2(t, items, t0, x, y0, step, end) {
  let o = '';
  items.forEach(([s, col], i) => { o += pop(badge(s, { fill: col, size: 46 }), t, t0 + i * step, x, y0 + i * 120, { end }); });
  return o;
}

// 7. 名前は、この育ち方から
SCENES.push({
  id: 'name',
  draw(t) {
    let out = paperBg() + topBadge();
    // 左：名前
    out += pop(card(760, 250) + text(0, -70, 'らっかせい', { size: 50, w: 900, fill: C.muted, ls: 0.5 }) + text(0, 36, '落花生', { size: 140, w: 900, ls: 0.12 }), t, cue(0) + 0.3, 520, 300);
    const st = (cueE(1) - cue(1)) / 3.3;
    [['はなの あとで、えが のびる', C.accent], ['えが つちに はいる', PN.pegD], ['つちの なかで、さやが ふくらむ', PN.podD]].forEach(([s, col], i) => {
      const t0 = cue(1) + 0.3 + i * st;
      if (i) out += g(arrow(520, 525 + (i - 1) * 110 + 44, 520, 525 + i * 110 - 50, C.muted, 9, 18), { o: prog(t, t0 - 0.2, 0.3) });
      out += pop(badge(s, { fill: col, size: 44 }), t, t0, 520, 525 + i * 110);
    });
    // 右：畑の株（掘り上げる）
    const PXc = 1400, GY = 540, lk = eio(prog(t, cue(2) + 1.2, 2.2)), lift = 170 * lk;
    let p = `<rect x="1040" y="300" width="720" height="530" fill="${PN.skyAut}"/><rect x="1040" y="${GY}" width="720" height="330" fill="${PN.soil}"/><rect x="1040" y="${GY}" width="720" height="16" fill="${PN.grass}"/>`;
    for (let i = 0; i < 9; i++) p += `<ellipse cx="${1060 + rnd(i, 21) * 680}" cy="${GY + 60 + rnd(i, 22) * 240}" rx="12" ry="6" fill="${PN.soilD}" opacity="0.55"/>`;
    if (lk > 0) p += `<ellipse cx="${PXc}" cy="${GY + 16}" rx="${110 * lk}" ry="${16 * lk}" fill="${PN.soilD}"/>`;
    out += g(`<clipPath id="pnl"><rect x="1040" y="300" width="720" height="530" rx="36"/></clipPath><g clip-path="url(#pnl)">${p}</g><rect x="1040" y="300" width="720" height="530" rx="36" fill="none" stroke="${C.line}" stroke-width="8"/>` + g(underground(1, 1) + bush([]), { x: PXc, y: GY + 10 - lift, s: 0.9 }), { o: prog(t, cue(0) + 0.6, 0.5) });
    out += pop(badge('9〜10がつ：かぶごと ほりあげる', { fill: C.accent, size: 42 }), t, cue(2) + 0.5, PXc, 728);
    out += pop(badge('ねと しぼうへいが いりまじる', { fill: PN.pegD, size: 42 }), t, cue(2) + (cueE(2) - cue(2)) * 0.6, PXc, 792);
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1340, 170) + `<circle cx="-580" cy="0" r="50" fill="${C.accent}"/>` + text(-580, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-490, 2, 'はなの ねもとから、ほそい えが のびて もぐる', { size: 50, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 380, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['はなの ねもと', PN.flD], ['しぼうへいが のびる', PN.pegD], ['つちの なかで さやに', PN.podD]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const pegIc = `<path d="M -30 -36 Q 20 -36 20 30" fill="none" stroke="${PN.pegD}" stroke-width="14" stroke-linecap="round"/><path d="M -30 -36 Q 20 -36 20 30" fill="none" stroke="${PN.peg}" stroke-width="7" stroke-linecap="round"/><rect x="-46" y="34" width="92" height="12" rx="6" fill="${PN.soil}"/>`;
      const items = [
        [pegIc, 'じめんに ささる まえの、ほそい えを さがす', C.ink],
        [g(pod(0.6), {}), 'ほりあげた かぶの、さやの つけねを みる', C.ink],
        [`<g transform="translate(0 40) scale(0.62)">${flower(1, 0)}</g>`, 'さやから えを たどると、はなの ばしょに もどれる？', C.ink],
      ];
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(110, 2, s, { size: 46, w: 900, anchor: 'start', fill: col }), t, cue(i + 1), 230, 360 + i * 150);
      });
      b += kidShow('K', t, 1720, 825, { s: 0.74, start: cue(1) + 0.8, n: 0, bubble: false });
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
    out += g(text(0, 0, 'くわしくは サイトの「ピーナッツは どうやって つちに もぐるの？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 800, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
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
