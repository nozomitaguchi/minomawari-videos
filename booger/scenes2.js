// ---------- はなくそ の道具 ----------
const SKIN = '#f6d6bd', HAIR = '#3a2a22';
const NC = {
  mucus: '#cdeaf6', mucusDk: '#8fc3da', wall: '#f6c3bd', wallDk: '#e79a96', cav: '#fdf4ee', room: '#fbefd9', floor: '#e9cfa6',
  hair: '#4a3528', dust: '#a39c90', dustDk: '#6f695f', pollen: '#f2c230', pollenDk: '#c08f0c', germ: '#9a7fc4', germDk: '#5d4a86',
  boog: '#c2b45c', boogDk: '#8a7c2e',
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
// k 番目の行の、はじめから f（0〜1）のところの秒
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// 空気の中のゴミ（どれも まるい つぶ。向きはない）
function dust(x, y, r, o = 1, rot = 0) {
  if (o <= 0.01) return '';
  return g(`<g transform="rotate(${F1(rot)})"><circle r="${r}" fill="${NC.dust}"/><circle cx="${F1(r * 0.62)}" cy="${F1(-r * 0.36)}" r="${F1(r * 0.62)}" fill="${NC.dust}"/><circle cx="${F1(-r * 0.56)}" cy="${F1(r * 0.4)}" r="${F1(r * 0.58)}" fill="${NC.dust}"/>` +
    `<circle cx="${F1(-r * 0.2)}" cy="${F1(-r * 0.3)}" r="${F1(r * 0.2)}" fill="${NC.dustDk}"/><circle cx="${F1(r * 0.5)}" cy="${F1(r * 0.1)}" r="${F1(r * 0.16)}" fill="${NC.dustDk}"/><circle cx="${F1(-r * 0.5)}" cy="${F1(r * 0.5)}" r="${F1(r * 0.14)}" fill="${NC.dustDk}"/></g>`, { x, y, o });
}
function pollen(x, y, r, o = 1, rot = 0) {
  if (o <= 0.01) return '';
  let b = '';
  for (let k = 0; k < 9; k++) { const a = k * Math.PI * 2 / 9; b += `<circle cx="${F1(Math.cos(a) * r)}" cy="${F1(Math.sin(a) * r)}" r="${F1(r * 0.3)}" fill="${NC.pollenDk}"/>`; }
  b += `<circle r="${r}" fill="${NC.pollen}"/><circle cx="${F1(-r * 0.3)}" cy="${F1(-r * 0.3)}" r="${F1(r * 0.28)}" fill="#fff" opacity="0.5"/>`;
  return g(`<g transform="rotate(${F1(rot)})">${b}</g>`, { x, y, o });
}
function germ(x, y, r, o = 1, rot = 0) {
  if (o <= 0.01) return '';
  let b = '';
  for (let k = 0; k < 7; k++) { const a = k * Math.PI * 2 / 7; b += `<line x1="${F1(Math.cos(a) * r * 0.8)}" y1="${F1(Math.sin(a) * r * 0.8)}" x2="${F1(Math.cos(a) * r * 1.4)}" y2="${F1(Math.sin(a) * r * 1.4)}" stroke="${NC.germDk}" stroke-width="${F1(Math.max(2, r * 0.2))}" stroke-linecap="round"/>`; }
  b += `<circle r="${r}" fill="${NC.germ}" stroke="${NC.germDk}" stroke-width="${F1(Math.max(2, r * 0.16))}"/>`;
  return g(`<g transform="rotate(${F1(rot)})">${b}</g>`, { x, y, o });
}
const PART = { dust, pollen, germ };
// しずく
const dropPic = (s = 1, col = NC.mucus) => g(`<path d="M 0 -30 Q 22 2 22 14 A 22 22 0 0 1 -22 14 Q -22 2 0 -30 Z" fill="${col}" stroke="${NC.mucusDk}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="-8" cy="12" rx="5" ry="8" fill="#fff" opacity="0.8"/>`, { s });
// はなくそ（k=0 ぬれた鼻水のかたまり → k=1 かわいた鼻くそ）
function boogerPic(s = 1, k = 1, seed = 0) {
  const col = mix(NC.mucus, NC.boog, k), dk = mix(NC.mucusDk, NC.boogDk, k);
  let b = `<path d="M -92 14 Q -104 -34 -58 -50 Q -34 -84 14 -66 Q 62 -82 84 -38 Q 116 -6 86 30 Q 70 62 22 52 Q -22 72 -56 48 Q -88 46 -92 14 Z" fill="${col}" stroke="${dk}" stroke-width="7" stroke-linejoin="round" opacity="${lerp(0.88, 1, k)}"/>`;
  b += dust(-42, 2, 13) + pollen(8, -26, 12) + germ(44, 14, 9) + dust(52, -30, 8) + pollen(-10, 28, 8) + germ(-52, -24, 6);
  b += `<ellipse cx="-30" cy="-40" rx="${18 * (1 - k * 0.6)}" ry="${8 * (1 - k * 0.6)}" fill="#fff" opacity="${0.75 * (1 - k * 0.5)}"/>`;
  if (k > 0.6) b += `<path d="M 60 -8 L 74 4 L 66 18 M -74 24 L -62 14 M 16 44 L 24 34" fill="none" stroke="${dk}" stroke-width="4" stroke-linecap="round" opacity="${(k - 0.6) / 0.4}"/>`;
  return g(b, { s });
}
// ティッシュ（まん中に ついたもの。col が null なら「？」）
const tissuePic = (col, s = 1) => g(`<path d="M -92 -70 Q -44 -94 0 -74 Q 46 -94 94 -68 Q 106 -8 90 66 Q 42 90 0 72 Q -46 92 -94 64 Q -106 0 -92 -70 Z" fill="#fff" stroke="#d3c8b1" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M -66 -42 Q -44 -10 -62 34 M 62 -44 Q 42 -6 64 36" fill="none" stroke="#ebe3d0" stroke-width="5" stroke-linecap="round"/>` +
  (col ? `<path d="M -38 -6 Q -36 -38 0 -34 Q 38 -38 40 -2 Q 44 30 6 32 Q -34 36 -38 -6 Z" fill="${col}" stroke="${mix(col, '#000000', 0.25)}" stroke-width="4" stroke-linejoin="round"/>` : text(0, 4, '？', { size: 84, w: 900, fill: C.ochre })), { s });
// 子どもの顔（正面）。drip: 鼻水、boog: 鼻くそが見える
function kidFace(t, { drip = 0, eyes = 'open', mouth = 'smile', boog = 0 } = {}) {
  const L = 16 + 24 * clamp(drip) + Math.sin(t * 2.2) * 2.5, blink = eyes === 'closed' || (t % 3.4) > 3.25;
  let b = `<circle cx="-150" cy="14" r="24" fill="${SKIN}"/><circle cx="150" cy="14" r="24" fill="${SKIN}"/><circle r="150" fill="${SKIN}"/>`;
  b += `<path d="M -151 6 Q -170 -170 0 -172 Q 170 -170 151 6 Q 120 -92 0 -98 Q -120 -92 -151 6 Z" fill="${HAIR}"/>`;
  b += eyes === 'closed' ? `<path d="M -70 -4 Q -54 -18 -38 -4 M 38 -4 Q 54 -18 70 -4" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`
    : `<ellipse cx="-54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/><ellipse cx="54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/>`;
  b += `<circle cx="-90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/><circle cx="90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/>`;
  if (drip > 0) b += `<path d="M 3 46 L 3 ${F1(46 + L)} A 9 9 0 0 0 21 ${F1(46 + L)} L 21 46 Z" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="3.5" stroke-linejoin="round" opacity="${clamp(drip * 4)}"/>`;
  b += `<ellipse cx="0" cy="38" rx="24" ry="16" fill="#f0a39a"/><ellipse cx="-10" cy="43" rx="5" ry="4" fill="#c97b73"/><ellipse cx="10" cy="43" rx="5" ry="4" fill="#c97b73"/>`;
  if (boog > 0) b += `<circle cx="11" cy="46" r="${6 * boog}" fill="${NC.boog}" stroke="${NC.boogDk}" stroke-width="2.5"/>`;
  b += mouth === 'o' ? `<ellipse cx="0" cy="106" rx="20" ry="24" fill="#8a3b33"/>`
    : mouth === 'flat' ? `<path d="M -20 108 L 20 108" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M -26 100 Q 0 122 26 100" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  return b;
}
const roomBg = () => `<rect width="1920" height="1080" fill="${NC.room}"/><rect y="806" width="1920" height="274" fill="${NC.floor}"/><rect y="798" width="1920" height="12" fill="#d9b98a"/>`;

// ---------- 鼻の中を大きくした絵（左が入り口、右がおく。上下が鼻の中のかべ） ----------
const PN = { x: 560, y: 190, w: 1290, h: 580 }, WT = PN.y + 80, WB = PN.y + PN.h - 80;
// 鼻毛 12本（0〜5 は上のかべ、6〜11 は下のかべ）
function hairGeo(j, t) {
  const top = j < 6, i = j % 6, bx = PN.x + 56 + i * 50 + rnd(j, 71) * 16, len = 150 + rnd(j, 72) * 50, lean = -34 - rnd(j, 73) * 22, sw = Math.sin(t * 1.6 + j * 1.3) * 7;
  const by = top ? WT - 4 : WB + 4, ty = top ? WT + len : WB - len;
  return { bx, by, cx: bx + lean * 0.05, cy: (by + ty) / 2, tx: bx + lean + sw, ty };
}
const hairPt = (h, u) => [(1 - u) * (1 - u) * h.bx + 2 * u * (1 - u) * h.cx + u * u * h.tx, (1 - u) * (1 - u) * h.by + 2 * u * (1 - u) * h.cy + u * u * h.ty];
function tunnel(t, { mucus = 0.3, gloss = 0, air = 1, hi = 0, inner = '', over = '', hairs = 1 } = {}) {
  const { x, y, w, h } = PN, th = 12 + 44 * mucus;
  let o = `<clipPath id="pnc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36"/></clipPath>`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="${NC.cav}" filter="url(#shadow)"/><g clip-path="url(#pnc)">`;
  // 空気の流れ（右＝おくへ）
  if (air > 0) for (let i = 0; i < 9; i++) {
    const yy = WT + 60 + i * 38 + rnd(i, 33) * 14, xx = x + (((rnd(i, 31) * w + t * 130 * (0.7 + rnd(i, 32) * 0.6)) % w) + w) % w;
    o += `<line x1="${F1(xx)}" y1="${F1(yy)}" x2="${F1(xx + 70)}" y2="${F1(yy)}" stroke="#bcdcea" stroke-width="6" stroke-linecap="round" opacity="${0.55 * air}"/>`;
  }
  // かべ
  o += `<rect x="${x}" y="${y}" width="${w}" height="80" fill="${NC.wall}"/><rect x="${x}" y="${WB}" width="${w}" height="80" fill="${NC.wall}"/>`;
  for (let i = 0; i < 12; i++) {
    o += `<rect x="${x + 4 + i * 108}" y="${WB + 8}" width="100" height="110" rx="20" fill="#f9d6d1" stroke="${NC.wallDk}" stroke-width="4"/><circle cx="${x + 54 + i * 108}" cy="${WB + 46}" r="12" fill="${NC.wallDk}" opacity="0.7"/>`;
    o += `<rect x="${x + 4 + i * 108}" y="${y - 38}" width="100" height="110" rx="20" fill="#f9d6d1" stroke="${NC.wallDk}" stroke-width="4"/><circle cx="${x + 54 + i * 108}" cy="${y + 34}" r="12" fill="${NC.wallDk}" opacity="0.7"/>`;
  }
  // 鼻水のまく（上と下のかべの表面）
  let d1 = `M ${x} ${WB + 6}`, d2 = `M ${x} ${WT - 6}`;
  for (let i = 0; i <= 24; i++) { const xx = x + w * i / 24; d1 += ` L ${F1(xx)} ${F1(WB - th + Math.sin(i * 0.9 + t * 1.6) * 4)}`; d2 += ` L ${F1(xx)} ${F1(WT + th + Math.sin(i * 1.1 - t * 1.4) * 4)}`; }
  d1 += ` L ${x + w} ${WB + 6} Z`; d2 += ` L ${x + w} ${WT - 6} Z`;
  const mc = mix(NC.mucus, '#8fd3f2', hi * (0.5 + 0.5 * Math.sin(t * 7)));
  o += `<path d="${d1}" fill="${mc}" stroke="${NC.mucusDk}" stroke-width="${3 + hi * 3}" opacity="0.93"/><path d="${d2}" fill="${mc}" stroke="${NC.mucusDk}" stroke-width="${3 + hi * 3}" opacity="0.93"/>`;
  for (let i = 0; i < 7; i++) o += `<line x1="${x + 90 + i * 180}" y1="${F1(WB - th * 0.5)}" x2="${x + 130 + i * 180}" y2="${F1(WB - th * 0.5)}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
  o += inner;
  // 鼻毛
  if (hairs > 0) for (let j = 0; j < 12; j++) {
    const hg = hairGeo(j, t), d = `M ${F1(hg.bx)} ${F1(hg.by)} Q ${F1(hg.cx)} ${F1(hg.cy)} ${F1(hg.tx)} ${F1(hg.ty)}`;
    if (gloss > 0) o += `<path d="${d}" fill="none" stroke="#8fd3f2" stroke-width="19" stroke-linecap="round" opacity="${0.7 * gloss}"/>`;
    o += `<path d="${d}" fill="none" stroke="${NC.hair}" stroke-width="8" stroke-linecap="round" opacity="${hairs}"/>`;
    if (gloss > 0) o += `<path d="M ${F1(hg.bx - 4)} ${F1(lerp(hg.by, hg.ty, 0.3))} L ${F1(lerp(hg.bx, hg.tx, 0.5) - 4)} ${F1(lerp(hg.by, hg.ty, 0.6))}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${0.8 * gloss}"/>`;
  }
  o += over;
  o += text(x + 34, y + 40, 'はなの いりぐち', { size: 30, w: 900, fill: '#a9544f', anchor: 'start', extra: `stroke="#fdeeea" stroke-width="8" paint-order="stroke"` });
  o += text(x + w - 34, y + 40, 'はなの おく →', { size: 30, w: 900, fill: '#a9544f', anchor: 'end', extra: `stroke="#fdeeea" stroke-width="8" paint-order="stroke"` });
  o += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="none" stroke="#fff" stroke-width="10"/>`;
  return o;
}
// 左の顔と、鼻から絵への点線
function faceCol(t, o = {}) {
  return `<path d="M 300 366 L ${PN.x} ${PN.y + 30} M 300 372 L ${PN.x} ${PN.y + PN.h - 30}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>` + pop(g(kidFace(t, o), { s: 0.85 }), t, 0.2, 290, 334);
}
const topNote = (str, t, st, en = 1e9, col = C.blueUi) => pop(badge(str, { fill: col, size: 38 }), t, st, PN.x + PN.w / 2 + 60, 138, { end: en });
// 鼻毛につかまる大きなゴミ
const BIGS = [['dust', 1, 26], ['pollen', 7, 24], ['dust', 9, 22], ['pollen', 3, 22], ['dust', 5, 24], ['pollen', 10, 24]];
function bigParts(t, st0 = -1e9) {
  let o = '';
  BIGS.forEach(([ty, j, r], i) => {
    const st = st0 + 0.3 + i * 0.5, a = eo(prog(t, st, 1.2)); if (a <= 0) return;
    const [cx, cy] = hairPt(hairGeo(j, t), 0.62), sx = PN.x - 80, sy = cy + (rnd(i, 81) - 0.5) * 120;
    o += PART[ty](lerp(sx, cx, a), lerp(sy, cy, a) + Math.sin(a * Math.PI * 2) * 16 * (1 - a), r, 1, (1 - a) * 200 + i * 40);
    const ring = prog(t, st + 1.15, 0.4);
    if (ring > 0 && ring < 1) o += `<circle cx="${F1(cx)}" cy="${F1(cy)}" r="${F1(r + 30 * ring)}" fill="none" stroke="${C.ochre}" stroke-width="6" opacity="${1 - ring}"/>`;
  });
  return o;
}
// すりぬける小さなゴミ
const SMALL = [['germ', 1090, 350], ['dust', 1230, 545], ['pollen', 1370, 400], ['germ', 1010, 520], ['dust', 1560, 345], ['germ', 1700, 470], ['pollen', 1500, 560]];
const SR_ = [13, 11, 11, 12, 10, 13, 10];
function smallParts(t, st0 = -1e9, stick0 = 1e9, th = 0) {
  let o = '';
  SMALL.forEach(([ty, px, py], i) => {
    const st = st0 + 0.3 + i * 0.35, a = eio(prog(t, st, 2.6)); if (prog(t, st, 2.6) <= 0) return;
    const sy = WT + 110 + rnd(i, 91) * 200;
    let x = lerp(PN.x - 60, px, a) + Math.sin(t * 0.9 + i) * 8 * a, y = lerp(sy, py, a) + Math.sin(a * Math.PI * 3) * 34 + Math.sin(t * 1.5 + i * 2) * 7 * a;
    const k = eio(prog(t, stick0 + i * 0.3, 0.8)), wy = py < (WT + WB) / 2 ? WT + th * 0.55 : WB - th * 0.55;
    y = lerp(y, wy, k); x = lerp(x, px + 30, k);
    o += PART[ty](x, y, SR_[i], 1, t * 30 * (1 - k) + i * 50);
  });
  return o;
}

// 1. つかみ：いつのまにかできている鼻くそ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    let out = roomBg();
    out += `<rect x="96" y="150" width="230" height="150" rx="14" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="211" y1="150" x2="211" y2="300" stroke="#fff" stroke-width="10"/>`;
    const FX = 430, FY = 500, FS = 1.3;
    out += pop(g(kidFace(t, { boog: prog(t, c0 + 0.4, 0.5), mouth: t > c2 ? 'flat' : 'smile' }), { s: FS }), t, 0.2, FX, FY);
    // 大きくして見る
    const LX = 960, LY = 440, R = 200, lk = prog(t, c0 + 1.4, 0.6);
    if (lk > 0) {
      out += g(`<path d="M ${FX + 14} ${FY + 60} L ${LX - R * 0.75} ${LY - R * 0.68} M ${FX + 14} ${FY + 62} L ${LX - R * 0.75} ${LY + R * 0.68}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      out += g(`<circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/>` + g(boogerPic(1.45, 1), { r: Math.sin(t * 1.3) * 3 }), { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('はなくそ', { fill: NC.boogDk, size: 46 }), t, c0 + 2.2, LX, LY + R + 62);
    }
    out += kidShow('S', t, 1730, 850, { s: 0.66, start: 0.5, n: 0, side: 'left', size: 46, look: [-6, -2] });
    // ふしぎ
    [[700, 230, 110, -12], [1250, 240, 130, 10], [690, 710, 90, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${NC.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c2 + 0.5 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    out += `<circle cx="${LX}" cy="${LY}" r="${R + 18 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14" opacity="${win(t, c3 + 0.3, cueE(3) + 0.6, 0.3)}"/>`;
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${NC.boogDk}">はなくそ</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なにで できて いるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(boogerPic(1.0, 1), { x: -90 }) + text(110, -4, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 790);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'はなくそは、なにで できて いると おもう？', { size: 58, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['ゴミを つつんだ はなみずが、かわいた もの']], ['②', ['はなの なかの、ほねの かけら']], ['③', ['たべものの かす']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 44))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(boogerPic(0.95, 1) + text(130, -76, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 330);
    out += kidShow('B', t, 1720, 850, { s: 0.62, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 空気には小さなゴミがまじっている
const AIRP = Array.from({ length: 15 }, (_, i) => { const a = rnd(i, 11) * Math.PI * 2, d = 50 + rnd(i, 12) * 200; return [['dust', 'pollen', 'germ'][i % 3], Math.cos(a) * d, Math.sin(a) * d * 0.92]; });
SCENES.push({
  id: 'air',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const FX = 380, FY = 470, FS = 1.25, NX = FX, NY = FY + 44 * FS;
    out += pop(g(kidFace(t, {}), { s: FS }), t, 0.2, FX, FY);
    // 鼻へ吸いこまれる空気（下から鼻の穴へ）
    for (let i = 0; i < 8; i++) {
      const f = (t * 0.55 + i / 8) % 1, sd = i % 2 ? 1 : -1, sx = NX + sd * (130 + (i % 4) * 34), sy = NY + 190 + (i % 3) * 30;
      const x = lerp(sx, NX + sd * 12, eio(f)), y = lerp(sy, NY + 8, eo(f));
      out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(13 * (1 - f * 0.6))}" fill="#6fb8d8" opacity="${prog(t, c0 + 0.3, 0.5) * Math.sin(f * Math.PI)}"/>`;
    }
    out += pop(badge('はなから くうきを すう', { fill: C.blueUi, size: 40 }), t, c0 + 0.8, FX, 800);
    // 空気を大きくして見る
    const LX = 1150, LY = 460, R = 290, lk = prog(t, c1 - 0.3, 0.6);
    if (lk > 0) {
      out += g(`<path d="M ${NX + 150} ${NY + 190} L ${LX - R * 0.8} ${LY - R * 0.6} M ${NX + 150} ${NY + 200} L ${LX - R * 0.8} ${LY + R * 0.6}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      let b = `<circle r="${R}" fill="#eaf5fa" stroke="${C.blueUi}" stroke-width="16"/>`;
      const ST = { dust: mid(1, 0.1), pollen: mid(1, 0.3), germ: mid(1, 0.5) };
      AIRP.forEach(([ty, px, py], i) => {
        const k = prog(t, ST[ty] + (i / 3 | 0) * 0.12, 0.4); if (k <= 0) return;
        b += g(PART[ty](0, 0, ty === 'germ' ? 15 : ty === 'dust' ? 22 : 19, 1, t * 14 + i * 40), { x: px + Math.sin(t * 0.8 + i * 1.7) * 14, y: py + Math.cos(t * 0.7 + i * 2.1) * 12, s: Math.max(back(k), 0.001) });
      });
      out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('くうきを おおきく みると', { fill: C.blueUi, size: 34 }), t, c1 + 0.1, LX, 130);
      const TG = [['dust', 'ほこり', NC.dustDk, 300], ['pollen', 'かふん', NC.pollenDk, 460], ['germ', 'さいきん', NC.germDk, 620]];
      TG.forEach(([ty, s, col, y]) => {
        const i = AIRP.map((p, n) => [p[0] === ty ? p[1] : -1e9, n]).sort((a, b) => b[0] - a[0])[0][1];
        out += tag(LX + AIRP[i][1] + 18, LY + AIRP[i][2], 1690, y, s, prog(t, ST[ty] + 0.3, 0.3), { col, size: 44 });
      });
    }
    out += pop(g(warnIcon, { s: 0.6, x: -(tw('からだに はいると、びょうきの もとに なる ことも', 36, 700, 0.04) / 2 + 80) }) + badge('からだに はいると、びょうきの もとに なる ことも', { fill: C.redUi, size: 36 }), t, c2 + 0.5, 1270, 802);
    return out;
  },
});

// 4. 入り口の鼻毛が大きなゴミを止める
SCENES.push({
  id: 'hair',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += faceCol(t);
    out += tunnel(t, { mucus: 0.3, gloss: prog(t, c2 + 0.3, 1.0), inner: smallParts(t, c4), over: bigParts(t, c1) });
    const hg = hairGeo(2, t), [hx, hy] = hairPt(hg, 0.5);
    out += tag(hx, hy, 1130, 400, 'はなげ', win(t, c0 + 0.8, c1 + 0.6, 0.3), { col: NC.hair, size: 52 });
    out += topNote('おおきめの ゴミを からめとる「くうきの フィルター」', t, c1 + 1.0, c2);
    out += topNote('うすい ねばねばで、つぶが くっつきやすい', t, c2 + 0.4, c4);
    out += topNote('とても ちいさな ゴミは、すりぬける', t, c4 + 0.6, 1e9, C.redUi);
    const KY = 848, ks = 0.54, ht = KY - KID_HEAD.B[0] * ks;
    out += kidShow('B', t, 280, KY, { s: ks, start: c2 + 0.5, n: 0, bubble: false, look: [7, -3] });
    out += talkBubble('B', 290, ht - 88, 280, ht - 6, 44);
    return out;
  },
});

// 5. すりぬけたゴミは、ねばねばの鼻水がつかまえる
SCENES.push({
  id: 'mucus',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += faceCol(t);
    const mk = 0.3 + 0.7 * eio(prog(t, c2 + 0.2, 1.4)), th = 12 + 44 * mk;
    let inn = '';
    // かべから出てくる鼻水のしずく・しめった空気のつぶ
    const sec = win(t, c1 + 0.2, c2 + 2.2, 0.4);
    if (sec > 0) for (let i = 0; i < 14; i++) {
      const f = (t * 0.5 + rnd(i, 21)) % 1, x = PN.x + 380 + i * 64, up = i % 2;
      inn += `<circle cx="${x}" cy="${F1(up ? lerp(WT - 30, WT + 8, f) : lerp(WB + 30, WB - 8, f))}" r="7" fill="#fff" stroke="${NC.mucusDk}" stroke-width="3" opacity="${sec * Math.sin(f * Math.PI)}"/>`;
    }
    const hum = win(t, mid(1, 0.5), c2 + 0.3, 0.4);
    if (hum > 0) for (let i = 0; i < 12; i++) {
      const f = (t * 0.35 + rnd(i, 23)) % 1, x = PN.x + 420 + i * 70 + f * 60, up = i % 2;
      inn += `<circle cx="${F1(x)}" cy="${F1(up ? lerp(WT + th, WT + th + 110, f) : lerp(WB - th, WB - th - 110, f))}" r="${F1(5 + 3 * rnd(i, 24))}" fill="#8fd3f2" opacity="${hum * (1 - f) * 0.9}"/>`;
    }
    inn += smallParts(t, -1e9, c2 + 1.4, th);
    out += tunnel(t, { mucus: mk, gloss: 1, hi: win(t, c0 + 0.4, c1, 0.3), inner: inn, over: bigParts(t) });
    out += tag(1420, WB - 12, 1250, 628, 'ねばねばの はなみず', win(t, c0 + 0.6, c1 + 0.2, 0.3), { col: C.blueUi, size: 44 });
    out += topNote('すこしずつ はなみずを だして、くうきを しめらせる', t, c1 + 0.5, c2);
    out += topNote('ゴミが くると、たくさん だして からめとる', t, c2 + 0.5);
    [[1, 0.4], [4, 1.3], [3, 1.0]].forEach(([i, dl]) => {
      const [, px, py] = SMALL[i], top = py < (WT + WB) / 2;
      out += pop(text(0, 0, 'ぺたっ', { size: 44, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="10" paint-order="stroke"` }), t, c2 + 1.6 + dl + 0.6, px + 40, top ? WT + th + 56 : WB - th - 56);
    });
    return out;
  },
});

// 6. 鼻水は外へ出るか、線毛でのどへ運ばれる
const CIL = [['dust', 16], ['germ', 12], ['pollen', 14], ['germ', 11], ['dust', 13], ['pollen', 12], ['germ', 13], ['dust', 12]];
SCENES.push({
  id: 'cilia',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    // 左：外へ流れる・くしゃみで飛ぶ
    const m0 = mid(0, 0.4), m1 = mid(0, 0.72);
    out += pop(card(420, 250) + g(kidFace(t, { drip: prog(t, m0 + 0.2, 1.0) }), { y: -34, s: 0.52 }) + text(0, 94, 'そとへ ながれでる', { size: 36, w: 900, fill: C.blueUi }), t, m0, 290, 330);
    let sn = '';
    for (let i = 0; i < 9; i++) { const f = (t * 1.1 + i / 9) % 1, a = 0.5 + (i % 5) * 0.14; sn += `<circle cx="${F1(14 + Math.cos(a) * f * 120)}" cy="${F1(-10 + Math.sin(a) * f * 90)}" r="${F1(5 + (i % 3) * 2)}" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="2.5" opacity="${1 - f}"/>`; }
    out += pop(card(420, 250) + g(kidFace(t, { eyes: 'closed', mouth: 'o' }), { x: -40, y: -34, s: 0.52 }) + sn + text(0, 94, 'くしゃみで とぶ', { size: 36, w: 900, fill: C.blueUi }), t, m1, 290, 610);
    // 右：かべを大きくした絵
    const { x, y, w, h } = PN, WY = y + h - 130, gr = eo(prog(t, c1 + 0.2, 1.0)), CH_ = 76 * gr, TH = 112;
    const flow = Math.max(0, t - (c2 + 0.3)) * 70 * prog(t, c2 + 0.3, 0.8);
    let o = `<clipPath id="pnc"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="${NC.cav}" filter="url(#shadow)"/><g clip-path="url(#pnc)">`;
    // 鼻水の層（ゴミ入り）
    const top = WY - CH_ - TH;
    let d = `M ${x} ${WY}`;
    for (let i = 0; i <= 24; i++) d += ` L ${F1(x + w * i / 24)} ${F1(top + Math.sin(i * 0.8 - t * 1.2) * 7)}`;
    d += ` L ${x + w} ${WY} Z`;
    o += `<path d="${d}" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="4" opacity="0.93"/>`;
    CIL.forEach(([ty, r], i) => {
      const px = x + ((i * 173 + 60 + flow) % (w + 80)) - 40, py = top + 34 + (i * 37) % 56;
      o += PART[ty](px, py, r, 1, i * 50);
    });
    for (let i = 0; i < 8; i++) { const px = x + ((i * 181 + flow) % (w + 100)) - 50; o += `<line x1="${F1(px)}" y1="${F1(top + 18)}" x2="${F1(px + 46)}" y2="${F1(top + 18)}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.75"/>`; }
    // 線毛（波が右＝のどのほうへ進む）
    if (gr > 0) for (let i = 0; i < 60; i++) {
      const bx = x + 8 + i * 21.6, ph = t * 5 - i * 0.42, lean = Math.sin(ph) * 24 * prog(t, c2, 0.6) + 6;
      o += `<path d="M ${F1(bx)} ${WY + 4} Q ${F1(bx + lean * 0.2)} ${F1(WY - CH_ * 0.55)} ${F1(bx + lean)} ${F1(WY - CH_ + 4)}" fill="none" stroke="#c8706c" stroke-width="7" stroke-linecap="round"/>`;
    }
    o += `<rect x="${x}" y="${WY}" width="${w}" height="130" fill="${NC.wall}"/>`;
    for (let i = 0; i < 12; i++) o += `<rect x="${x + 4 + i * 108}" y="${WY + 10}" width="100" height="150" rx="22" fill="#f9d6d1" stroke="${NC.wallDk}" stroke-width="4"/><circle cx="${x + 54 + i * 108}" cy="${WY + 66}" r="15" fill="${NC.wallDk}" opacity="0.7"/>`;
    o += `</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="36" fill="none" stroke="#fff" stroke-width="10"/>`;
    out += g(o, { o: prog(t, 0.1, 0.4) });
    out += pop(badge('はなの なかの かべ', { fill: '#c9716c', size: 30 }), t, 0.6, x + 180, WY + 78);
    out += tag(x + 330, top + 50, x + 330, y + 150, 'ゴミを つつんだ はなみず', win(t, c0 + 0.5, c1 + 0.2, 0.3), { col: C.blueUi, size: 40 });
    out += tag(x + 420, WY - CH_ * 0.5, x + 380, y + 150, 'せんもう（こまかい け）', win(t, c1 + 1.0, c2 + 0.4, 0.3), { col: '#a9544f', size: 42 });
    // のどのほうへ
    const ao = prog(t, c2 + 0.5, 0.4);
    out += g(arrow2(x + 80, y + 200, x + 80 + 400 * eo(prog(t, c2 + 0.5, 0.9)) + 60, y + 200, C.blueUi, 26) + text(x + 90, y + 118, 'のどの ほうへ', { size: 54, w: 900, fill: C.blueUi, anchor: 'start' }), { o: ao });
    out += pop(badge('たんとして でる', { fill: C.ochre, size: 40 }), t, mid(3, 0.3), x + w - 290, y + 76);
    out += pop(badge('のみこまれて、おなかへ', { fill: C.accent, size: 40 }), t, mid(3, 0.6), x + w - 290, y + 166);
    out += topNote('かべの「せんもう」が、はなみずを はこぶ', t, c2 + 0.2, c3);
    return out;
  },
});

// 7. 出きらずにかわいた鼻水が、鼻くそ
SCENES.push({
  id: 'dry',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const aO = 1 - prog(t, c3 - 0.6, 0.4);
    if (aO > 0) {
      let a = faceCol(t, { boog: prog(t, c1 + 2.6, 0.5) });
      const BX = PN.x + 520, BY = WB - 52, dk = eio(prog(t, c1 + 0.2, 2.6));
      let inn = g(boogerPic(lerp(1.5, 1.15, dk), dk), { x: BX, y: BY + 14 * dk });
      // 水分がとんでいく
      const ev = win(t, c1 + 0.2, c1 + 3.0, 0.4);
      if (ev > 0) for (let i = 0; i < 8; i++) { const f = (t * 0.6 + i / 8) % 1; inn += `<circle cx="${F1(BX - 100 + i * 28 + Math.sin(f * 6 + i) * 10)}" cy="${F1(BY - 70 - f * 150)}" r="${F1(8 * (1 - f * 0.5))}" fill="#8fd3f2" opacity="${ev * (1 - f)}"/>`; }
      a += tunnel(t, { mucus: 0.3, gloss: 1, air: 0.6, inner: inn, over: bigParts(t) });
      a += tag(BX + 60, BY - 50, 1340, 400, 'のこった はなみず', win(t, c0 + 1.0, c1 + 0.4, 0.3), { col: C.blueUi, size: 46 });
      a += tag(BX + 50, BY - 30, 1340, 400, 'はなくそ', prog(t, c1 + 2.6, 0.3), { col: NC.boogDk, size: 60 });
      a += topNote('そとへ でなかった はなみずが、のこる', t, c0 + 0.6, c1);
      a += topNote('かわいて かたまる', t, c1 + 0.5);
      const KY = 850, ks = 0.78, ht = KY - KID_HEAD.K[0] * ks;
      a += kidShow('K', t, 290, KY, { s: ks, start: c1 + 1.4, n: 0, bubble: false });
      a += talkBubble('K', 290, ht - 84, 290, ht - 4, 42);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c3 - 0.3, 0.4);
    if (bO > 0) {
      let b = pop(text(0, 0, 'はなくそが たまりやすい とき', { size: 54, w: 900 }), t, c3 - 0.2, 1010, 150);
      // よごれた空気
      let p = card(820, 540) + g(badge('よごれた くうきに ながく いる', { fill: NC.dustDk, size: 36 }), { y: -216 });
      p += g(kidFace(t, { mouth: 'flat', drip: prog(t, mid(3, 0.55), 1.0) }), { x: -200, y: -30, s: 0.62 });
      for (let i = 0; i < 14; i++) { const f = (t * 0.22 + rnd(i, 61)) % 1; p += PART[['dust', 'pollen', 'germ', 'dust'][i % 4]](lerp(340, -110, f), -140 + rnd(i, 62) * 210 + Math.sin(t + i) * 8, 9 + rnd(i, 63) * 9, Math.sin(f * Math.PI), t * 20 + i * 30); }
      p += g(arrow2(0, 108, 0, 150, C.ochre, 12), { o: prog(t, mid(3, 0.5), 0.3) });
      b += pop(p, t, c3 + 0.1, 500, 480);
      b += pop(g(dropPic(0.9), { x: -250 }) + g(dropPic(0.9), { x: 250 }) + badge('はなみずが ふえる', { fill: C.blueUi, size: 40 }), t, mid(3, 0.55), 500, 690);
      // かわいた空気
      const dk = eio(prog(t, mid(4, 0.45), 2.4));
      let q = card(820, 540) + g(badge('くうきが かわいて いる', { fill: C.ochre, size: 36 }), { y: -216 });
      q += g(boogerPic(lerp(1.5, 1.15, dk), dk), { y: 10 });
      const ev = win(t, c4 + 0.6, mid(4, 0.45) + 2.6, 0.4);
      for (let i = 0; i < 8; i++) { const f = (t * 0.6 + i / 8) % 1; q += `<circle cx="${F1(-110 + i * 31 + Math.sin(f * 6 + i) * 10)}" cy="${F1(-66 - f * 100)}" r="${F1(9 * (1 - f * 0.5))}" fill="#8fd3f2" opacity="${ev * (1 - f)}"/>`; }
      q += g(text(0, 0, 'すいぶんが とぶ', { size: 34, w: 900, fill: C.blueUi }), { x: 250, y: -120, o: win(t, c4 + 1.0, mid(4, 0.45) + 2.6, 0.3) });
      q += g(arrow2(0, 108, 0, 150, C.ochre, 12), { o: prog(t, mid(4, 0.62), 0.3) });
      b += pop(q, t, c4 + 0.1, 1420, 480);
      b += pop(badge('はなくそが たまりやすい', { fill: NC.boogDk, size: 40 }), t, mid(4, 0.66), 1420, 690);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
const xIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.red}" stroke-width="7"/><path d="M -14 -14 L 14 14 M 14 -14 L -14 14" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, { s });
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, L1 = 'ゴミを つつんだ はなみずが、かわいた もの', sz = fit(L1, 1040, 48, 900);
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // ゴミ ＋ 鼻水 → かわく → 鼻くそ
      const Y = 620;
      a += pop(dust(-50, 0, 24) + pollen(6, -34, 20) + germ(40, 22, 15) + text(0, 104, 'ゴミ', { size: 40, w: 900 }), t, 2.4, 430, Y);
      a += pop(text(0, 0, '＋', { size: 80, w: 900, fill: C.ochre }), t, 2.9, 620, Y);
      a += pop(g(dropPic(2.0), { y: -4 }) + text(0, 104, 'はなみず', { size: 40, w: 900 }), t, 3.3, 800, Y);
      a += g(arrow2(940, Y, 1140, Y, C.ochre, 16) + text(1036, Y - 44, 'かわく', { size: 40, w: 900, fill: C.ochre }), { o: prog(t, 4.0, 0.4) });
      a += pop(boogerPic(1.2, 1) + text(0, 110, 'はなくそ', { size: 44, w: 900, fill: NC.boogDk }), t, 4.6, 1360, Y - 6);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const tis = g(tissuePic(NC.mucus, 0.3)), wr = g(warnIcon, { s: 0.62 });
      const items = [
        [xIcon(0.9), 'はなくそを、ゆびで ほじらない', C.red, cue(1)],
        ['', 'きずが ついたり、ばいきんが はいったり する', C.muted, mid(1, 0.45)],
        [tis, 'おふろあがりに、ティッシュで かるく はなを かむ', C.ink, cue(2)],
        [text(0, 2, '？', { size: 52, w: 900, fill: C.ochre }), 'そとで あそんだ ひと、おうちの ひで いろを くらべる', C.ink, cue(3)],
        [wr, 'ゆびや めんぼうを、はなの おくに いれない', C.red, cue(4)],
        [wr, 'はなげも、ぬかない', C.red, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 900, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 300 + i * 90); });
      // 右の絵：ほじらない → ティッシュ2まい
      const PX = 1510, PY = 470;
      const p1 = win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3);
      if (p1 > 0) {
        let p = card(560, 440, { fill: NC.room }) + g(kidFace(t, { mouth: 'flat' }), { x: -30, y: -10, s: 0.95 });
        p += `<g transform="translate(-14 40) rotate(-38)"><rect x="-22" y="6" width="44" height="190" rx="22" fill="${SKIN}" stroke="#d9a98a" stroke-width="5"/><rect x="-12" y="12" width="24" height="20" rx="8" fill="#fbeee6"/></g>`;
        p += g(`<path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke="${C.red}" stroke-width="30" stroke-linecap="round" opacity="0.9"/>`, { x: 0, y: 10, s: Math.max(back(prog(t, cue(1) + 1.0, 0.4)), 0.001), o: prog(t, cue(1) + 1.0, 0.2) });
        b += g(p, { x: PX, y: PY, o: p1 });
      }
      // はなを かむ（かおの はなに ティッシュ）
      const pB = win(t, cue(2) + 0.1, cue(3) - 0.1, 0.3);
      if (pB > 0) {
        const sw = Math.sin(t * 3) * 4;
        let p = card(560, 440, { fill: NC.room }) + g(kidFace(t, { eyes: 'closed' }), { x: 0, y: -10, s: 0.95 });
        p += g(tissuePic(NC.room, 0.62), { x: 0, y: 62 + sw, r: 0 }).replace(/<path d="M -38 -6[^>]*>/, '');
        b += g(p, { x: PX, y: PY, o: pB });
      }
      const p2 = prog(t, cue(3), 0.4);
      if (p2 > 0) {
        const hi = Math.floor(t * 0.9) % 2;
        let p = card(600, 440, { fill: NC.room });
        [['そとで あそんだ ひ'], ['おうちに いた ひ']].forEach(([s], i) => {
          p += g(tissuePic(null, 1.0) + ctext(0, 128, s, { size: 25, w: 900 }) + (i === hi ? `<rect x="-136" y="-110" width="272" height="274" rx="24" fill="none" stroke="${C.ochre}" stroke-width="7"/>` : ''), { x: -146 + i * 292, y: -30 });
        });
        b += g(p, { x: PX, y: PY, o: p2 });
      }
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
    out += g(text(0, 0, 'くわしくは サイトの「はなくそは なにで できて いるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 778, o: prog(t, 2.0, 0.5) });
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
