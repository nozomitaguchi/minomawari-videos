// ---------- はな の道具（booger と同じ） ----------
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
function bigParts(t, st0 = -1e9, LIST = BIGS) {
  let o = '';
  LIST.forEach(([ty, j, r], i) => {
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

// ---------- はなげ の道具 ----------
const xIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.red}" stroke-width="7"/><path d="M -14 -14 L 14 14 M 14 -14 L -14 14" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, { s });
const bigX = (s = 1) => `<path d="M ${-150 * s} ${-150 * s} L ${150 * s} ${150 * s} M ${150 * s} ${-150 * s} L ${-150 * s} ${150 * s}" stroke="${C.red}" stroke-width="30" stroke-linecap="round" opacity="0.9"/>`;
// 鼻の入り口を下からのぞいた絵。len：毛の長さ、thick：太さ
const NOSH = 7;
function nostrilHair(k, t, len = 1) {
  const a = lerp(200, 340, k / (NOSH - 1)) * Math.PI / 180, bx = Math.cos(a) * 98, by = 12 + Math.sin(a) * 74;
  const L = (0.5 + 0.12 * rnd(k, 5)) * len, tx = lerp(bx, 0, L) + Math.sin(t * 1.5 + k) * 3, ty = lerp(by, 46, L) + 10 * len;
  return { bx, by, cx: lerp(bx, tx, 0.5) + (k - 3) * 4, cy: lerp(by, ty, 0.3), tx, ty };
}
function nostrilPic(t, { len = 1, thick = 1, hi = -1 } = {}) {
  let b = `<path d="M -170 40 Q -190 -110 0 -124 Q 190 -110 170 40 Q 150 112 0 112 Q -150 112 -170 40 Z" fill="#f3b3a8" stroke="#dd8f86" stroke-width="8" stroke-linejoin="round"/>`;
  b += `<ellipse cx="0" cy="12" rx="104" ry="80" fill="#b96a63"/><ellipse cx="0" cy="24" rx="72" ry="52" fill="#96504b"/>`;
  for (let k = 0; k < NOSH; k++) {
    const h = nostrilHair(k, t, len);
    b += `<path d="M ${F1(h.bx)} ${F1(h.by)} Q ${F1(h.cx)} ${F1(h.cy)} ${F1(h.tx)} ${F1(h.ty)}" fill="none" stroke="${k === hi ? '#fff' : '#2c1f19'}" stroke-width="${F1(6 * thick)}" stroke-linecap="round"/>`;
  }
  b += `<path d="M -120 -78 Q -60 -104 0 -100" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.5"/>`;
  return b;
}
// 肺
const lungPic = (s = 1) => g(`<rect x="-7" y="-88" width="14" height="56" rx="6" fill="#d9827a"/>` +
  `<path d="M -10 -44 Q -62 -50 -74 30 Q -80 84 -34 72 Q -10 64 -10 30 Z" fill="#f3a9a0" stroke="#d9827a" stroke-width="5" stroke-linejoin="round"/>` +
  `<path d="M 10 -44 Q 62 -50 74 30 Q 80 84 34 72 Q 10 64 10 30 Z" fill="#f3a9a0" stroke="#d9827a" stroke-width="5" stroke-linejoin="round"/>`, { s });
// ピンセット（先が 0,0。上へのびる）
const tweezers = () => `<path d="M -3 0 L -30 -230 L -14 -234 Z" fill="#aab4bd" stroke="#6f7a84" stroke-width="4" stroke-linejoin="round"/><path d="M 3 0 L 30 -230 L 14 -234 Z" fill="#c4ccd3" stroke="#6f7a84" stroke-width="4" stroke-linejoin="round"/>`;
// 上のかべから下がる毛（len 長さ px、thick 太さ）
function hairRow(t, len, thick, n = 6, W = 560) {
  let b = `<rect x="${-W / 2}" y="-150" width="${W}" height="70" rx="18" fill="${NC.wall}" stroke="${NC.wallDk}" stroke-width="5"/>`;
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + 60 + i * (W - 120) / (n - 1), L = len * (0.85 + 0.3 * rnd(i, 44)), sw = Math.sin(t * 1.4 + i * 1.3) * 6;
    b += `<circle cx="${F1(x)}" cy="-84" r="${F1(4 + thick * 0.5)}" fill="${NC.wallDk}"/>`;
    b += `<path d="M ${F1(x)} -84 Q ${F1(x - 6)} ${F1(-84 + L * 0.55)} ${F1(x - 26 + sw)} ${F1(-84 + L)}" fill="none" stroke="${NC.hair}" stroke-width="${F1(thick)}" stroke-linecap="round"/>`;
  }
  return b;
}
const BIGS2 = [['pollen', 0, 22], ['dust', 4, 22], ['pollen', 8, 20], ['dust', 11, 22]];
const hairFrame = (o, col = C.ochre) => o <= 0 ? '' : `<rect x="${PN.x + 14}" y="${WT - 14}" width="386" height="${WB - WT + 28}" rx="30" fill="none" stroke="${col}" stroke-width="9" stroke-dasharray="22 16" opacity="${o}"/>`;

// 1. つかみ：鼻の中に毛が生えている
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = roomBg();
    out += `<rect x="96" y="150" width="230" height="150" rx="14" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="211" y1="150" x2="211" y2="300" stroke="#fff" stroke-width="10"/>`;
    const FX = 430, FY = 500, FS = 1.3;
    out += pop(g(kidFace(t, { mouth: t > c3 ? 'flat' : 'smile' }), { s: FS }), t, 0.2, FX, FY);
    const LX = 1020, LY = 430, R = 240, lk = prog(t, c0 + 1.2, 0.6);
    if (lk > 0) {
      out += g(`<path d="M ${FX + 14} ${FY + 54} L ${LX - R * 0.75} ${LY - R * 0.68} M ${FX + 14} ${FY + 60} L ${LX - R * 0.75} ${LY + R * 0.68}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      out += g(`<circle r="${R}" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/>` + g(nostrilPic(t), { s: 1.18, y: 0 }), { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      const h = nostrilHair(3, t);
      out += tag(LX + h.tx * 1.18, LY + h.ty * 1.18 - 14, LX + 60, LY + R + 66, 'はなげ', prog(t, c1 + 0.1, 0.3), { col: NC.hair, size: 54 });
    }
    out += kidShow('B', t, 1730, 850, { s: 0.7, start: 0.5, n: 0, side: 'left', size: 46, look: [-6, -2] });
    [[700, 190, 110, -12], [1400, 250, 130, 10], [690, 730, 90, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${NC.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.5 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#a9544f">はなげ</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">なんの ために あるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(nostrilPic(t), { x: -90, s: 0.62 }) + text(110, -4, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 770);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'はなげは、なんの ために あると おもう？', { size: 58, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['においを、かぎわける ため']], ['②', ['くうきの ゴミを、とめる ため']], ['③', ['はなの あなを、ささえる ため']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 48))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(nostrilPic(t), { s: 0.6 }) + text(150, -76, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 320);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 空気には小さなつぶがまじっている
const AIRP = Array.from({ length: 14 }, (_, i) => { const a = rnd(i, 11) * Math.PI * 2, d = 50 + rnd(i, 12) * 200; return [['dust', 'pollen'][i % 2], Math.cos(a) * d, Math.sin(a) * d * 0.92]; });
SCENES.push({
  id: 'air',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const FX = 380, FY = 470, FS = 1.25, NX = FX, NY = FY + 44 * FS;
    out += pop(g(kidFace(t, {}), { s: FS }), t, 0.2, FX, FY);
    for (let i = 0; i < 8; i++) {
      const f = (t * 0.55 + i / 8) % 1, sd = i % 2 ? 1 : -1, sx = NX + sd * (130 + (i % 4) * 34), sy = NY + 190 + (i % 3) * 30;
      const x = lerp(sx, NX + sd * 12, eio(f)), y = lerp(sy, NY + 8, eo(f));
      out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(13 * (1 - f * 0.6))}" fill="#6fb8d8" opacity="${prog(t, c0 + 0.3, 0.5) * Math.sin(f * Math.PI)}"/>`;
    }
    out += pop(badge('はなから くうきを すう', { fill: C.blueUi, size: 40 }), t, c0 + 0.8, FX, 800);
    const LX = 1150, LY = 460, R = 290, lk = prog(t, c1 - 0.3, 0.6);
    if (lk > 0) {
      out += g(`<path d="M ${NX + 150} ${NY + 190} L ${LX - R * 0.8} ${LY - R * 0.6} M ${NX + 150} ${NY + 200} L ${LX - R * 0.8} ${LY + R * 0.6}" stroke="#d8c3a2" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o: lk });
      let b = `<circle r="${R}" fill="#eaf5fa" stroke="${C.blueUi}" stroke-width="16"/>`;
      const ST = { dust: mid(1, 0.15), pollen: mid(1, 0.4) };
      AIRP.forEach(([ty, px, py], i) => {
        const k = prog(t, ST[ty] + (i / 2 | 0) * 0.12, 0.4); if (k <= 0) return;
        b += g(PART[ty](0, 0, ty === 'dust' ? 22 : 19, 1, t * 14 + i * 40), { x: px + Math.sin(t * 0.8 + i * 1.7) * 14, y: py + Math.cos(t * 0.7 + i * 2.1) * 12, s: Math.max(back(k), 0.001) });
      });
      out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('くうきを おおきく みると', { fill: C.blueUi, size: 34 }), t, c1 + 0.1, LX, 130);
      const TG = [['dust', 'ほこり', NC.dustDk, 340], ['pollen', 'かふん', NC.pollenDk, 560]];
      TG.forEach(([ty, s, col, y]) => {
        const i = AIRP.map((p, n) => [p[0] === ty ? p[1] : -1e9, n]).sort((a, b) => b[0] - a[0])[0][1];
        out += tag(LX + AIRP[i][1] + 18, LY + AIRP[i][2], 1690, y, s, prog(t, ST[ty] + 0.3, 0.3), { col, size: 48 });
      });
    }
    out += pop(g(warnIcon, { s: 0.6, x: -(tw('からだに はいると、びょうきの もとに なる ことも', 36, 700, 0.04) / 2 + 80) }) + badge('からだに はいると、びょうきの もとに なる ことも', { fill: C.redUi, size: 36 }), t, c2 + 0.5, 1270, 802);
    return out;
  },
});

// 4. 鼻毛は、空気のフィルター
SCENES.push({
  id: 'filter',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += faceCol(t);
    let ov = bigParts(t, c1);
    ov += g(lungPic(1.3) + text(0, 136, 'はい', { size: 40, w: 900, fill: '#a9544f', extra: `stroke="${NC.cav}" stroke-width="10" paint-order="stroke"` }), { x: 1660, y: 450, o: prog(t, c1 + 0.4, 0.4) });
    ov += g(arrow2(1180, 470, 1500, 470, '#9cc7da', 20), { o: prog(t, c1 + 0.4, 0.4) * 0.9 });
    ov += g(text(1330, 410, 'きれいな くうき', { size: 36, w: 900, fill: '#4f8fae', extra: `stroke="${NC.cav}" stroke-width="10" paint-order="stroke"` }), { o: prog(t, mid(1, 0.6), 0.4) });
    out += tunnel(t, { mucus: 0.3, gloss: 0, over: ov });
    out += hairFrame(win(t, c2 + 0.3, 1e9, 0.3) * (0.7 + 0.3 * Math.sin(t * 5)));
    const hg = hairGeo(2, t), [hx, hy] = hairPt(hg, 0.5);
    out += tag(hx, hy, 1130, 620, 'はなげ', win(t, c0 + 0.8, c1 + 0.4, 0.3), { col: NC.hair, size: 54 });
    out += topNote('はいに とどく まえに、つぶを とめて あつめる', t, c1 + 1.0, c2);
    out += topNote('はなげは、くうきの フィルター', t, c2 + 0.4, 1e9, C.accent);
    return out;
  },
});

// 5. 表面のねばねば と、すりぬける小さなつぶ
SCENES.push({
  id: 'sticky',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += faceCol(t);
    const mk = 0.3 + 0.7 * eio(prog(t, c4 + 0.2, 1.4)), th = 12 + 44 * mk;
    out += tunnel(t, { mucus: mk, gloss: prog(t, c0 + 0.3, 1.0), hi: win(t, c4 + 0.3, c5, 0.3), inner: smallParts(t, c3, c4 + 1.2, th), over: bigParts(t) + bigParts(t, c1, BIGS2) });
    const hg = hairGeo(3, t), [hx, hy] = hairPt(hg, 0.45);
    out += tag(hx + 8, hy, 1150, 400, 'うすい ねばねば', win(t, c0 + 1.2, c1 + 0.2, 0.3), { col: C.blueUi, size: 50 });
    BIGS2.forEach(([, j], i) => {
      if (i % 2) return;
      const [cx, cy] = hairPt(hairGeo(j, t), 0.62);
      out += pop(text(0, 0, 'ぺたっ', { size: 44, w: 900, fill: C.blueUi, extra: `stroke="#fff" stroke-width="10" paint-order="stroke"` }), t, c1 + 1.5 + i * 0.5, PN.x + 500, cy + (j < 6 ? 20 : -20), { end: c3 });
    });
    out += topNote('うすい ねばねばで、つぶが くっつきやすい', t, c0 + 0.6, c3);
    out += topNote('とても ちいさな つぶは、すりぬける', t, c3 + 0.5, c4, C.redUi);
    out += topNote('すりぬけた つぶは、はなみずが つかまえる', t, c4 + 0.5, c5);
    out += tag(1420, WB - 12, 1250, 620, 'ねばねばの はなみず', win(t, c4 + 0.6, c5, 0.3), { col: C.blueUi, size: 44 });
    // ふたつの守り
    out += topNote('はなげと はなみず、ふたつの まもり', t, c5 + 0.4, 1e9, C.accent);
    out += hairFrame(prog(t, c5 + 0.6, 0.3));
    out += g(`<rect x="${PN.x + 420}" y="${WT - 14}" width="${PN.w - 440}" height="${WB - WT + 28}" rx="30" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-dasharray="22 16"/>`, { o: prog(t, c5 + 1.6, 0.3) });
    out += pop(badge('① はなげ', { fill: C.ochre, size: 46 }), t, c5 + 0.7, PN.x + 207, 480);
    out += pop(badge('② はなみず', { fill: C.blueUi, size: 46 }), t, c5 + 1.7, PN.x + 420 + (PN.w - 440) / 2, 480);
    const KY = 850, ks = 0.78, ht = KY - KID_HEAD.K[0] * ks;
    out += kidShow('K', t, 290, KY, { s: ks, start: c1 + 1.0, n: 0, bubble: false });
    out += talkBubble('K', 290, ht - 84, 290, ht - 4, 42);
    return out;
  },
});

// 6. つかまったつぶのゆくえ
SCENES.push({
  id: 'out',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    out += pop(text(0, 0, 'つかまった つぶは、どこへ？', { size: 60, w: 900 }), t, c0 + 0.2, 1010, 150);
    // はじめ：つぶ と ？
    const q = win(t, c0 + 0.5, c1 - 0.1, 0.3);
    if (q > 0) out += g(g(hairRow(t, 190, 9, 5, 520), { y: 40 }) + dust(-150, 60, 26) + pollen(-20, 96, 24) + dust(110, 50, 22) + pollen(190, 110, 20) +
      text(360, 40, '？', { size: 170, w: 900, fill: C.ochre }), { x: 900, y: 470, o: q, s: 1.25 });
    const CW = 540, CH2 = 470, CY = 500, XS = [350, 960, 1570];
    const m1 = mid(1, 0.05), m2 = mid(1, 0.42);
    // はなを かむ
    let p = card(CW, CH2) + g(kidFace(t, { eyes: 'closed' }), { y: -50, s: 0.95 });
    p += g(tissuePic(NC.room, 0.62), { y: 22 + Math.sin(t * 3) * 4 }).replace(/<path d="M -38 -6[^>]*>/, '');
    p += text(0, 186, 'はなを かむ', { size: 44, w: 900, fill: C.blueUi });
    out += pop(p, t, m1, XS[0], CY);
    // くしゃみ
    let sn = '';
    for (let i = 0; i < 10; i++) { const f = (t * 1.1 + i / 10) % 1, a = 0.35 + (i % 5) * 0.14; sn += `<circle cx="${F1(-20 + Math.cos(a) * f * 190)}" cy="${F1(10 + Math.sin(a) * f * 110)}" r="${F1(6 + (i % 3) * 2.5)}" fill="${NC.mucus}" stroke="${NC.mucusDk}" stroke-width="3" opacity="${1 - f}"/>`; }
    p = card(CW, CH2) + g(kidFace(t, { eyes: 'closed', mouth: 'o' }), { x: -70, y: -50, s: 0.95 }) + sn + text(0, 186, 'くしゃみを する', { size: 44, w: 900, fill: C.blueUi });
    out += pop(p, t, m2, XS[1], CY);
    out += pop(badge('そとへ でて いく', { fill: C.blueUi, size: 46 }), t, mid(1, 0.72), (XS[0] + XS[1]) / 2, 790);
    // のみこまれる（鼻のおく → のど → おなか）
    p = card(CW, CH2);
    p += `<path d="M -110 60 Q -110 0 -40 -8 L 40 -8 Q 110 0 110 60 L 110 150 L -110 150 Z" fill="${CH.shirtB}"/>`;
    p += `<path d="M 0 -150 L 0 30 Q 0 70 30 84" fill="none" stroke="#fbe3dc" stroke-width="30" stroke-linecap="round"/>`;
    p += `<path d="M 6 60 Q 78 50 76 104 Q 70 146 14 136 Q -24 126 -10 86 Z" fill="#f6b9ae" stroke="#d98880" stroke-width="5" stroke-linejoin="round"/>`;
    p += g(kidFace(t, {}), { y: -120, s: 0.62 });
    for (let i = 0; i < 4; i++) {
      const f = (t * 0.33 + i / 4) % 1, y = lerp(-92, 96, f), x = f > 0.75 ? lerp(0, 34, (f - 0.75) / 0.25) : 0;
      if (f > 0.42) p += PART[i % 2 ? 'pollen' : 'dust'](x, y, 9, Math.sin(clamp((f - 0.42) / 0.58) * Math.PI) * 0.95 + 0.05, i * 40);
    }
    p += text(0, 190, 'のどから おなかへ', { size: 40, w: 900, fill: C.accent });
    out += pop(p, t, c2 + 0.1, XS[2], CY);
    out += pop(badge('のみこまれる', { fill: C.accent, size: 46 }), t, mid(2, 0.55), XS[2], 790);
    return out;
  },
});

// 7. 年とともに、長く太くなる
SCENES.push({
  id: 'age',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const k = eio(prog(t, c0 + 1.2, 3.6));
      let a = pop(card(820, 600) + g(hairRow(t, lerp(80, 260, k), lerp(5, 13, k), 6, 620), { y: -70 }) +
        `<rect x="-300" y="216" width="600" height="14" rx="7" fill="#e6dcc8"/><rect x="-300" y="216" width="${F1(600 * k)}" height="14" rx="7" fill="${C.ochre}"/><circle cx="${F1(-300 + 600 * k)}" cy="223" r="22" fill="${C.ochre}" stroke="#fff" stroke-width="6"/>` +
        text(-300, 266, 'わかい', { size: 32, w: 900, anchor: 'start', fill: C.muted }) + text(300, 266, 'としを とる', { size: 32, w: 900, anchor: 'end', fill: C.muted }), t, 0.2, 500, 450);
      a += pop(badge('はなげ', { fill: NC.hair, size: 40 }), t, 0.5, 220, 196);
      a += pop(badge('しぜんに ながく、ふとく なる', { fill: C.ochre, size: 40 }), t, mid(0, 0.55), 500, 800);
      // 耳の毛・まゆ毛
      let e = card(700, 270) + `<path d="M -230 -86 Q -150 -110 -130 -20 Q -120 60 -190 96 Q -250 100 -262 40 Q -250 30 -240 -10 Q -262 -50 -230 -86 Z" fill="${SKIN}" stroke="#d9a98a" stroke-width="6" stroke-linejoin="round"/><path d="M -214 -52 Q -166 -60 -160 0 Q -160 40 -196 56" fill="none" stroke="#d9a98a" stroke-width="6" stroke-linecap="round"/><ellipse cx="-208" cy="6" rx="12" ry="18" fill="#b9836a"/>`;
      for (let i = 0; i < 5; i++) e += `<path d="M -208 ${4 + i * 3} Q -240 ${-14 + i * 10} -276 ${-30 + i * 16 + Math.sin(t * 1.5 + i) * 3}" fill="none" stroke="${NC.hair}" stroke-width="5" stroke-linecap="round"/>`;
      e += text(-60, 2, 'みみの け', { size: 50, w: 900, anchor: 'start' });
      a += pop(e, t, mid(1, 0.05), 1420, 330);
      let m = card(700, 270) + `<ellipse cx="-196" cy="30" rx="56" ry="34" fill="#fff" stroke="${CH.line}" stroke-width="6"/><circle cx="-196" cy="30" r="20" fill="${CH.line}"/><circle cx="-203" cy="23" r="6" fill="#fff"/>`;
      m += `<path d="M -270 -30 Q -200 -74 -122 -36" fill="none" stroke="${NC.hair}" stroke-width="22" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) m += `<path d="M ${-250 + i * 28} ${-42 - (i === 2 ? 8 : 4)} Q ${-246 + i * 28} ${-70} ${-232 + i * 28 + Math.sin(t * 1.5 + i) * 3} ${-86 - (i % 2) * 10}" fill="none" stroke="${NC.hair}" stroke-width="5" stroke-linecap="round"/>`;
      m += text(-60, 2, 'まゆげ', { size: 50, w: 900, anchor: 'start' });
      a += pop(m, t, mid(1, 0.4), 1420, 620);
      a += pop(badge('おなじ ことが おきる', { fill: C.ochre, size: 40 }), t, mid(1, 0.7), 1420, 800);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const X0 = 250, PXM = 720, Y = 262, gk = eio(prog(t, mid(2, 0.3), 3.0)), L = PXM * 1.86 * gk;
      let b = pop(text(0, 0, 'ひとつの けあなから のびる はなげ', { size: 56, w: 900 }), t, c2, 1010, 150);
      b += `<rect x="${X0 - 150}" y="${Y - 90}" width="150" height="180" rx="22" fill="${NC.wall}" stroke="${NC.wallDk}" stroke-width="6"/><circle cx="${X0 - 14}" cy="${Y}" r="13" fill="${NC.wallDk}"/>`;
      b += text(X0 - 82, Y + 124, 'けあな', { size: 34, w: 900, fill: '#a9544f' });
      // ものさし
      const RY = Y + 54;
      b += `<rect x="${X0}" y="${RY}" width="${PXM * 2 + 20}" height="60" rx="8" fill="#fff3c4" stroke="${C.ochre}" stroke-width="5"/>`;
      for (let i = 0; i <= 20; i++) b += `<line x1="${X0 + 10 + i * PXM / 10}" y1="${RY}" x2="${X0 + 10 + i * PXM / 10}" y2="${RY + (i % 10 === 0 ? 38 : i % 5 === 0 ? 28 : 18)}" stroke="${C.ink}" stroke-width="${i % 10 === 0 ? 6 : 4}"/>`;
      b += text(X0 + 10 + PXM, RY + 86, '1メートル', { size: 38, w: 900 }) + text(X0 + 10 + PXM * 2 - 40, RY + 86, '2メートル', { size: 38, w: 900 });
      if (L > 0) b += `<path d="M ${X0 - 14} ${Y} L ${F1(X0 + 10 + L)} ${Y}" stroke="${NC.hair}" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="${F1(X0 + 10 + L)}" cy="${Y}" r="${9 + 4 * Math.sin(t * 8) * (gk < 1 ? 1 : 0)}" fill="${C.ochre}"/>`;
      b += pop(text(0, 0, 'いっしょうで あわせると', { size: 50, w: 900, fill: C.muted }), t, mid(2, 0.3), 700, 560);
      b += pop(text(0, 0, '2メートル ちかく', { size: 130, w: 900, fill: C.red }), t, mid(2, 0.62), 700, 690);
      b += kidShow('S', t, 1700, 850, { s: 0.5, start: c2 + 0.6, n: 0, size: 44 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. ぬかない
SCENES.push({
  id: 'pluck',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${NC.room}"/>` + topBadge();
    const aO = 1 - prog(t, c3 - 0.5, 0.4);
    if (aO > 0) {
      // 左：ピンセットでぬく → ばつ
      const pull = Math.max(0, Math.sin(t * 2.2)) * 14, h = nostrilHair(3, t);
      let p = card(640, 560) + g(nostrilPic(t, { hi: -1 }), { s: 1.45, y: -40 });
      p += g(tweezers(), { x: h.tx * 1.45, y: -40 + h.ty * 1.45 + 8 + pull, r: 180 });
      p += g(bigX(1.1), { y: -10, s: Math.max(back(prog(t, c0 + 1.2, 0.4)), 0.001), o: prog(t, c0 + 1.2, 0.2) });
      let a = pop(p, t, 0.2, 410, 500);
      a += pop(g(warnIcon, { s: 0.6, x: -(tw('はなげは、ぬかない', 46, 700, 0.04) / 2 + 84) }) + badge('はなげは、ぬかない', { fill: C.redUi, size: 46 }), t, c0 + 0.5, 1340, 150);
      // 右上：もぐる／ばいきん
      const skin = (inner) => `<rect x="-200" y="-10" width="400" height="110" rx="14" fill="${NC.wall}" stroke="${NC.wallDk}" stroke-width="5"/><line x1="-200" y1="-10" x2="200" y2="-10" stroke="${NC.wallDk}" stroke-width="7"/>` + inner;
      let q = card(520, 330) + g(skin(`<path d="M -20 80 Q -24 30 10 22 Q 60 14 70 50 Q 74 74 40 72" fill="none" stroke="${NC.hair}" stroke-width="9" stroke-linecap="round"/><circle cx="-20" cy="82" r="10" fill="${NC.wallDk}"/>`) +
        `<path d="M -90 -90 L -40 -40" stroke="${C.muted}" stroke-width="0"/>`, { y: -70 });
      q += text(0, 104, 'けが ひふに もぐる', { size: 38, w: 900 });
      a += pop(q, t, mid(1, 0.2), 1040, 400);
      let gm = '';
      for (let i = 0; i < 4; i++) { const f = (t * 0.4 + i / 4) % 1; gm += germ(lerp(-110 + i * 70, 0, eo(f)), lerp(-96, 20, f), 13, Math.sin(f * Math.PI), t * 30 + i * 60); }
      q = card(520, 330) + g(skin(`<path d="M -16 -12 L -8 60 L 8 60 L 16 -12 Z" fill="#c97b73"/>` + germ(-4, 44, 10, 1, 20) + germ(6, 24, 8, 1, 70)) + gm, { y: -70 });
      q += text(0, 104, 'ばいきんが はいる', { size: 38, w: 900 });
      a += pop(q, t, mid(1, 0.62), 1600, 400);
      // 右下：はれる
      const sw = 0.6 + 0.4 * Math.sin(t * 4);
      let r = card(1080, 240) + g(kidFace(t, { mouth: 'flat' }) + `<ellipse cx="0" cy="40" rx="${34 + sw * 4}" ry="${24 + sw * 3}" fill="${C.red}" opacity="${0.45 + 0.2 * sw}"/>`, { x: -440, y: -4, s: 0.58 });
      r += text(-340, -38, 'はなの いりぐちが はれる びょうきの けんきゅう', { size: 32, w: 700, anchor: 'start', fill: C.muted });
      r += text(-340, 34, '「ぬく こと」が おおきな げんいんの ひとつ', { size: 37, w: 900, anchor: 'start', fill: C.red });
      a += pop(r, t, c2 + 0.3, 1320, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c3 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(text(0, 0, 'きる ときは、おとなが', { size: 64, w: 900 }), t, c3, 1010, 170);
      // 先の丸いはさみ
      const op = 10 + 8 * Math.sin(t * 3);
      const blade = (sg) => `<g transform="rotate(${sg * op})"><path d="M -12 30 L -12 -150 Q -12 -176 0 -176 Q 12 -176 12 -150 L 12 30 Z" fill="#c4ccd3" stroke="#6f7a84" stroke-width="5" stroke-linejoin="round"/><circle cx="${sg * 34}" cy="96" r="44" fill="none" stroke="${sg > 0 ? C.blueUi : C.redUi}" stroke-width="18"/><path d="M 0 30 L ${sg * 20} 58" stroke="${sg > 0 ? C.blueUi : C.redUi}" stroke-width="18" stroke-linecap="round"/></g>`;
      let p = card(700, 500) + g(blade(1) + blade(-1) + `<circle r="8" fill="#6f7a84"/>`, { y: -20, s: 1.05 });
      p += `<circle cx="0" cy="-205" r="46" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-dasharray="12 10"/>`;
      p += text(0, 200, 'さきの まるい はさみ', { size: 46, w: 900 });
      b += pop(p, t, c3 + 0.5, 540, 520);
      // 専用の道具
      let q = card(700, 500) + `<g transform="translate(0 -30) rotate(28)"><rect x="-42" y="-40" width="84" height="230" rx="34" fill="${C.blueUi}" stroke="#2f5f7a" stroke-width="6"/><rect x="-26" y="-150" width="52" height="120" rx="24" fill="#c4ccd3" stroke="#6f7a84" stroke-width="6"/><line x1="-14" y1="-124" x2="14" y2="-124" stroke="#6f7a84" stroke-width="5"/><line x1="-14" y1="-106" x2="14" y2="-106" stroke="#6f7a84" stroke-width="5"/><circle cx="0" cy="60" r="16" fill="#fff"/></g>`;
      q += text(0, 200, 'せんようの どうぐ', { size: 46, w: 900 });
      b += pop(q, t, mid(3, 0.5), 1380, 520);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, L1 = 'くうきの ゴミを、とめる ため', sz = fit(L1, 1040, 56, 900);
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 620;
      a += pop(dust(-50, 0, 24) + pollen(6, -34, 20) + dust(44, 24, 16) + text(0, 104, 'ゴミ', { size: 40, w: 900 }), t, 2.4, 400, Y);
      a += g(arrow2(520, Y, 680, Y, C.ochre, 16), { o: prog(t, 2.9, 0.4) });
      a += pop(g(hairRow(t, 130, 9, 5, 420), { y: 40 }) + dust(-110, 30, 20) + pollen(-10, 50, 18) + dust(90, 36, 17) + text(0, 170, 'はなげが とめる', { size: 40, w: 900, fill: NC.hair }), t, 3.3, 920, Y - 40);
      a += g(arrow2(1180, Y, 1340, Y, '#b9b2a4', 16) + g(xIcon(0.9), { x: 1256, y: Y }), { o: prog(t, 4.2, 0.4) });
      a += pop(lungPic(1.2) + text(0, 134, 'はい', { size: 40, w: 900, fill: '#a9544f' }), t, 4.6, 1480, Y - 30);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const wr = g(warnIcon, { s: 0.62 });
      const mir = `<ellipse cx="0" cy="-4" rx="24" ry="30" fill="#cfe6f2" stroke="${C.ochre}" stroke-width="7"/><rect x="-6" y="26" width="12" height="18" rx="5" fill="${C.ochre}"/>`;
      const items = [
        [mir, 'かがみで、はなの いりぐちを のぞいて みよう', C.ink, mid(1, 0.45)],
        ['', '（かぜを ひいて いない ひに）', C.muted, cue(1) + 0.2],
        [text(0, 2, '？', { size: 52, w: 900, fill: C.ochre }), 'はなげは、どの むきに はえて いるかな', C.ink, cue(2)],
        [wr, 'ゆびや めんぼうを、はなの おくに いれない', C.red, cue(3)],
        [wr, 'はなげは、ぬかない', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 44, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 310 + i * 100); });
      const PX = 1590, PY = 500;
      // かがみ
      const p1 = win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3);
      if (p1 > 0) {
        let p = card(540, 500, { fill: NC.room }) + `<rect x="-22" y="150" width="44" height="90" rx="18" fill="${C.ochre}"/><ellipse cx="0" cy="-30" rx="215" ry="205" fill="${C.ochre}"/><ellipse cx="0" cy="-30" rx="190" ry="180" fill="#dff0f7"/>`;
        p += g(kidFace(t, {}), { y: -24, s: 0.95 });
        p += `<path d="M -150 -110 L -100 -160 M -160 -70 L -80 -150" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.8"/>`;
        b += g(p, { x: PX, y: PY, o: p1 });
      }
      // むき
      const p2 = win(t, cue(2) + 0.1, cue(3) - 0.1, 0.3);
      if (p2 > 0) {
        const hi = Math.floor(t * 1.2) % NOSH;
        let p = card(540, 500, { fill: NC.room }) + g(nostrilPic(t, { hi }), { s: 1.45, y: -20 }) + text(200, -180, '？', { size: 110, w: 900, fill: C.ochre });
        b += g(p, { x: PX, y: PY, o: p2 });
      }
      // いれない・ぬかない
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) {
        let p = card(540, 500, { fill: NC.room }) + g(kidFace(t, { mouth: 'flat' }), { x: -30, y: -10, s: 1.0 });
        p += `<g transform="translate(-14 44) rotate(-38)"><rect x="-22" y="6" width="44" height="190" rx="22" fill="${SKIN}" stroke="#d9a98a" stroke-width="5"/><rect x="-12" y="12" width="24" height="20" rx="8" fill="#fbeee6"/></g>`;
        p += g(bigX(1), { y: 10, s: Math.max(back(prog(t, cue(3) + 0.8, 0.4)), 0.001), o: prog(t, cue(3) + 0.8, 0.2) });
        b += g(p, { x: PX, y: PY, o: p3 });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 10. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    out += g(text(0, 0, 'くわしくは サイトの「はなげは なんの ために あるの？」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 778, o: prog(t, 2.0, 0.5) });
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
