// ---------- さとうと みず の道具 ----------
const SKIN = '#f6d6bd', HAIR = '#3a2a22';
const SD = {
  room: '#fbefd9', floor: '#e9cfa6', water: '#d6eefb', waterIn: '#e6f4fc', waterDk: '#8cc4e3', glass: '#8fb0c0',
  crys: '#ffffff', crysDk: '#c7bca4', mol: '#fbe7a8', molDk: '#c2962e', knob: '#f59ab0', knobDk: '#c95d7a',
  wmol: '#58a8e2', wmolDk: '#2c74b0', sa: '#84c97c', saDk: '#3f8a44', sb: '#f3a552', sbDk: '#b8691a', sea: '#5aa9d8', seaDk: '#2f7db0',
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
const roomBg = () => `<rect width="1920" height="1080" fill="${SD.room}"/><rect y="806" width="1920" height="274" fill="${SD.floor}"/><rect y="798" width="1920" height="12" fill="#d9b98a"/>`;
// 砂糖のつぶつぶ（目に見える 白い つぶ）
function crys(x, y, s = 10, rot = 0, o = 1) {
  if (o <= 0.01 || s <= 0.3) return '';
  return `<rect x="${F1(-s)}" y="${F1(-s)}" width="${F1(s * 2)}" height="${F1(s * 2)}" rx="${F1(s * 0.3)}" fill="${SD.crys}" stroke="${SD.crysDk}" stroke-width="${F1(Math.max(1.5, s * 0.22))}" transform="translate(${F1(x)} ${F1(y)}) rotate(${F1(rot)})" opacity="${F1(o)}"/>`;
}
// 砂糖の「もっと小さなつぶ」（六角。knob=水になじむところ）
function smol(x, y, r, rot = 0, o = 1, knob = 0) {
  if (o <= 0.01) return '';
  let p = '', kn = '';
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 + Math.PI / 6, px = Math.cos(a) * r, py = Math.sin(a) * r;
    p += `${k ? 'L' : 'M'} ${F1(px)} ${F1(py)} `;
    if (knob > 0) kn += `<circle cx="${F1(px)}" cy="${F1(py)}" r="${F1(r * 0.2 * knob)}" fill="${SD.knob}" stroke="${SD.knobDk}" stroke-width="${F1(Math.max(1.5, r * 0.035))}"/>`;
  }
  return g(`<path d="${p}Z" fill="${SD.mol}" stroke="${SD.molDk}" stroke-width="${F1(Math.max(2, r * 0.13))}" stroke-linejoin="round"/>` + kn, { x: +F1(x), y: +F1(y), r: +F1(rot), o });
}
// 水のつぶ（まるい）
function wmol(x, y, r, o = 1) {
  if (o <= 0.01) return '';
  return `<g opacity="${F1(o)}"><circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${SD.wmol}" stroke="${SD.wmolDk}" stroke-width="${F1(Math.max(1.5, r * 0.14))}"/><circle cx="${F1(x - r * 0.3)}" cy="${F1(y - r * 0.32)}" r="${F1(r * 0.24)}" fill="#fff" opacity="0.7"/></g>`;
}
// 塩の 2しゅるいの つぶ
function saltA(x, y, r, o = 1) { return o <= 0.01 ? '' : `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${SD.sa}" stroke="${SD.saDk}" stroke-width="${F1(Math.max(2, r * 0.14))}" opacity="${F1(o)}"/>`; }
function saltB(x, y, r, o = 1) { return o <= 0.01 ? '' : `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(r)}" fill="${SD.sb}" stroke="${SD.sbDk}" stroke-width="${F1(Math.max(2, r * 0.14))}" opacity="${F1(o)}"/>`; }
// コップ（底のまん中が x, y）。level: 水の高さ（0〜1）、inner: 水の中の絵
function cup(x, y, w, h, t, { level = 0.72, inner = '', tint = SD.water } = {}) {
  const L = x - w / 2, R = x + w / 2, T = y - h, wy = y - h * level;
  let d = `M ${L + 8} ${y - 8} L ${L + 8} ${F1(wy)}`;
  for (let i = 0; i <= 10; i++) d += ` L ${F1(L + 8 + (w - 16) * i / 10)} ${F1(wy + Math.sin(i * 1.3 + t * 2.2) * 3)}`;
  d += ` L ${R - 8} ${y - 8} Z`;
  let o = `<path d="M ${L} ${T} L ${L} ${y - 30} Q ${L} ${y} ${L + 30} ${y} L ${R - 30} ${y} Q ${R} ${y} ${R} ${y - 30} L ${R} ${T} Z" fill="#fff" opacity="0.55"/>`;
  o += `<path d="${d}" fill="${tint}" stroke="${SD.waterDk}" stroke-width="4" stroke-linejoin="round"/>` + inner;
  o += `<path d="M ${L} ${T} L ${L} ${y - 30} Q ${L} ${y} ${L + 30} ${y} L ${R - 30} ${y} Q ${R} ${y} ${R} ${y - 30} L ${R} ${T}" fill="none" stroke="${SD.glass}" stroke-width="${Math.max(6, w * 0.03)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  o += `<path d="M ${L + w * 0.14} ${T + h * 0.12} L ${L + w * 0.14} ${y - h * 0.3}" stroke="#fff" stroke-width="${Math.max(5, w * 0.035)}" stroke-linecap="round" opacity="0.8"/>`;
  return o;
}
// スプーン（さじの まん中が 0,0。え は 右上へ）
const spoon = (s = 1, fill = null) => g(`<path d="M 30 -22 L 250 -150" stroke="#b9c2c9" stroke-width="20" stroke-linecap="round"/><ellipse rx="62" ry="40" fill="#d5dce1" stroke="#9aa6ae" stroke-width="7" transform="rotate(-20)"/>` +
  (fill ? `<ellipse rx="46" ry="26" fill="${fill}" transform="rotate(-20)"/>` : ''), { s });
// 子どもの顔（正面）
function kidFace(t, { eyes = 'open', mouth = 'smile' } = {}) {
  const blink = eyes === 'closed' || (t % 3.4) > 3.25;
  let b = `<circle cx="-150" cy="14" r="24" fill="${SKIN}"/><circle cx="150" cy="14" r="24" fill="${SKIN}"/><circle r="150" fill="${SKIN}"/>`;
  b += `<path d="M -151 6 Q -170 -170 0 -172 Q 170 -170 151 6 Q 120 -92 0 -98 Q -120 -92 -151 6 Z" fill="${HAIR}"/>`;
  b += eyes === 'happy' ? `<path d="M -70 -4 Q -54 -22 -38 -4 M 38 -4 Q 54 -22 70 -4" fill="none" stroke="${CH.line}" stroke-width="8" stroke-linecap="round"/>`
    : `<ellipse cx="-54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/><ellipse cx="54" cy="-6" rx="12" ry="${blink ? 2 : 17}" fill="${CH.line}"/>`;
  b += `<circle cx="-90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/><circle cx="90" cy="48" r="30" fill="${CH.cheek}" opacity="0.8"/>`;
  b += `<ellipse cx="0" cy="36" rx="14" ry="9" fill="#eab59f"/>`;
  b += mouth === 'o' ? `<ellipse cx="0" cy="98" rx="22" ry="24" fill="#8a3b33"/>`
    : mouth === 'big' ? `<path d="M -34 86 Q 0 132 34 86 Z" fill="#8a3b33" stroke="${CH.line}" stroke-width="6" stroke-linejoin="round"/>`
    : mouth === 'flat' ? `<path d="M -20 100 L 20 100" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`
    : `<path d="M -26 92 Q 0 114 26 92" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  return b;
}
const sparkle = (x, y, s, o = 1, col = C.yellow) => g(`<path d="M 0 -30 Q 4 -4 30 0 Q 4 4 0 30 Q -4 4 -30 0 Q -4 -4 0 -30 Z" fill="${col}"/>`, { x, y, s, o });
// まるく ならべる（ひまわりの たねの ならび）
const sunPt = (i, n, R) => { const r = R * Math.sqrt((i + 0.5) / n), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r]; };
const topNote = (str, t, st, en = 1e9, col = C.blueUi, x = 1180, y = 96) => pop(badge(str, { fill: col, size: 40 }), t, st, x, y, { end: en });
// 大きくして見る まる（中の絵は 0,0 が まん中）
const LENS = { x: 1180, y: 470, r: 310 };
function lens(inner, t, st, { fill = SD.waterIn } = {}) {
  const k = prog(t, st, 0.6); if (k <= 0) return '';
  return g(`<defs><clipPath id="lensc"><circle r="${LENS.r}"/></clipPath></defs><circle r="${LENS.r}" fill="${fill}"/><g clip-path="url(#lensc)">${inner}</g><circle r="${LENS.r}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`,
    { x: LENS.x, y: LENS.y, s: Math.max(back(k), 0.001), o: Math.min(1, k * 3) });
}
const zoomLines = (x, y, o = 1) => g(`<path d="M ${x} ${y - 20} L ${LENS.x - LENS.r * 0.8} ${LENS.y - LENS.r * 0.62} M ${x} ${y + 20} L ${LENS.x - LENS.r * 0.8} ${LENS.y + LENS.r * 0.62}" stroke="#c9ab7c" stroke-width="5" stroke-dasharray="12 12" fill="none"/>`, { o });
// まわりの 水のつぶ（ゆらゆら）
function bgWater(t, n = 46, R = 320, r = 13, o = 0.5, seed = 0) {
  let b = '';
  for (let i = 0; i < n; i++) {
    const [px, py] = sunPt(i, n, R);
    b += wmol(px + Math.sin(t * 1.1 + i * 2.1 + seed) * 12 + (rnd(i, 3 + seed) - 0.5) * 30, py + Math.cos(t * 0.9 + i * 1.7 + seed) * 12 + (rnd(i, 4 + seed) - 0.5) * 30, r, o);
  }
  return b;
}

// 1. つかみ：砂糖を入れてまぜると見えなくなる
const HK = Array.from({ length: 34 }, (_, i) => ({ px: (rnd(i, 21) - 0.5) * 250, py: -14 - rnd(i, 22) * 46 - (Math.abs(rnd(i, 21) - 0.5) < 0.25 ? rnd(i, 23) * 30 : 0), s: 7 + rnd(i, 24) * 5, rot: rnd(i, 25) * 90 }));
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4);
    let out = roomBg();
    out += `<rect x="96" y="150" width="230" height="150" rx="14" fill="#cfe6f2" stroke="#fff" stroke-width="14"/><line x1="211" y1="150" x2="211" y2="300" stroke="#fff" stroke-width="10"/>`;
    // 砂糖の入れもの
    out += g(`<rect x="-90" y="-170" width="180" height="170" rx="22" fill="#fff" stroke="#d8cdb6" stroke-width="7"/><rect x="-100" y="-196" width="200" height="34" rx="14" fill="${C.redUi}"/>` + ctext(0, -78, 'さとう', { size: 40, w: 900, fill: C.redUi }), { x: 330, y: 800 });
    const GX = 820, GY = 800, GW = 360, GH = 470;
    const pour0 = c0 + 0.9, stir0 = mid(0, 0.62), stir1 = cueE(1) + 0.2, dis0 = c1 - 0.2, dis1 = cueE(1) - 0.3;
    let inner = '';
    HK.forEach((p, i) => {
      const st = pour0 + 0.3 + i * 0.03, a = prog(t, st, 0.8); if (a <= 0) return;
      const fx = GX + 40 + (rnd(i, 26) - 0.5) * 60, fy = GY - GH - 60;
      let x = lerp(fx, GX + p.px, eo(a)), y = lerp(fy, GY + p.py, a * a);
      const sw = eio(prog(t, stir0, 1.0));
      if (sw > 0) {
        const ang = t * 4.2 + i * 0.9, rr = 60 + rnd(i, 27) * 90;
        x = lerp(x, GX + Math.cos(ang) * rr, sw); y = lerp(y, GY - 70 - rnd(i, 28) * 210 + Math.sin(ang * 0.7) * 20, sw);
      }
      const dk = clamp((t - dis0 - rnd(i, 29) * (dis1 - dis0) * 0.6) / ((dis1 - dis0) * 0.4));
      inner += crys(x, y, p.s * (1 - dk), p.rot + t * 60 * sw, 1 - dk * 0.6);
    });
    out += cup(GX, GY, GW, GH, t, { inner });
    // 砂糖をのせたスプーン
    const spIn = prog(t, c0 + 0.2, 0.6), spOut = prog(t, pour0 + 0.9, 0.5);
    if (spIn > 0 && spOut < 1) out += g(spoon(1.0, prog(t, pour0, 0.5) < 1 ? '#fff' : null), { x: lerp(1200, GX + 60, eo(spIn)), y: lerp(180, GY - GH - 70, eo(spIn)) - spOut * 80, r: lerp(0, -38, eio(prog(t, pour0, 0.4))), o: Math.min(spIn * 3, 1 - spOut) });
    // かきまぜるスプーン
    const stO = win(t, stir0 - 0.3, stir1 + 0.4, 0.3);
    if (stO > 0) { const sx = GX + Math.cos(t * 4.2) * 80; out += g(`<line x1="${F1(sx)}" y1="${GY - 60}" x2="${F1(GX + 70 + Math.cos(t * 4.2) * 24)}" y2="${GY - GH - 150}" stroke="#b9c2c9" stroke-width="20" stroke-linecap="round"/><ellipse cx="${F1(sx)}" cy="${GY - 70}" rx="30" ry="46" fill="#d5dce1" stroke="#9aa6ae" stroke-width="6" opacity="0.9"/>`, { o: stO }); }
    out += kidShow('B', t, 1520, 850, { s: 0.66, start: c1 + 0.4, n: 0, look: [-6, -2] });
    // ふしぎ
    [[530, 330, 110, -12], [1130, 300, 130, 10], [1150, 640, 90, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${SD.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(4) + 0.6, 0.3) });
    });
    out += `<ellipse cx="${GX}" cy="${GY - 150}" rx="${150 + 4 * Math.sin(t * 6)}" ry="${120 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="18 14" opacity="${win(t, c4 + 0.3, cueE(4) + 0.6, 0.3)}"/>`;
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">みずに いれた <tspan fill="${C.redUi}">おさとう</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どこへ きえたの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(cup(-70, 90, 130, 170, t) + text(90, 10, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'おさとうは、どう なったと おもう？', { size: 58, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['きえて なくなった']], ['②', ['ちいさな つぶに なって、みずに まざって いる']], ['③', ['コップの そこに、しずんで いる']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 44))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(cup(0, 80, 120, 160, t) + text(120, -70, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. なめると あまい：消えていない
SCENES.push({
  id: 'taste',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const GX = 520, GY = 800;
    const ghost = prog(t, c2 + 0.5, 0.5);
    let inner = '';
    if (ghost > 0) for (let i = 0; i < 26; i++) { const [px, py] = sunPt(i, 26, 120); inner += `<circle cx="${F1(GX + px * 1.05 + Math.sin(t * 1.3 + i) * 6)}" cy="${F1(GY - 190 + py * 1.15 + Math.cos(t * 1.1 + i * 2) * 6)}" r="${F1(5 + 2 * Math.sin(t * 4 + i))}" fill="${SD.molDk}" opacity="${F1(0.75 * ghost)}"/>`; }
    out += cup(GX, GY, 320, 420, t, { inner });
    out += pop(badge('おさとうが みえなく なった みず', { fill: C.blueUi, size: 38 }), t, 0.5, GX, 300, { end: c2 });
    const FX = 1280, FY = 470, FS = 1.3;
    const sweet = t >= c1;
    out += pop(g(kidFace(t, { eyes: sweet ? 'happy' : 'open', mouth: sweet ? 'big' : prog(t, mid(0, 0.55), 0.3) > 0 ? 'o' : 'smile' }), { s: FS }), t, 0.3, FX, FY);
    // スプーンで ひとくち
    const a = eio(prog(t, c0 + 0.8, cueE(0) - c0 - 1.2)), gone = prog(t, c1 + 0.2, 0.4);
    if (prog(t, c0 + 0.4, 0.4) > 0 && gone < 1) {
      const sx = lerp(GX + 70, FX - 92, a), sy = lerp(GY - 330, FY + 138, a) - Math.sin(a * Math.PI) * 120;
      out += g(g(spoon(0.62, SD.water), { r: 150 }), { x: sx, y: sy, o: Math.min(prog(t, c0 + 0.4, 0.4), 1 - gone) });
    }
    if (sweet) {
      out += pop(text(0, 0, 'あまい！', { size: 110, w: 900, fill: C.redUi, extra: `stroke="${SD.room}" stroke-width="18" paint-order="stroke"` }), t, c1 + 0.1, FX + 20, 190);
      [[-250, -150, 1.1], [270, -120, 0.9], [-290, 60, 0.8], [300, 90, 1.2], [230, -260, 0.7]].forEach(([dx, dy, s], i) => { out += sparkle(FX + dx, FY + dy, s * (0.8 + 0.3 * Math.sin(t * 5 + i * 2)), prog(t, c1 + 0.2 + i * 0.12, 0.3)); });
    }
    out += pop(badge('きえて いない。みずの なかに ある', { fill: C.accent, size: 42 }), t, c2 + 0.6, GX + 40, 300);
    return out;
  },
});

// 4. つぶつぶが、もっと小さなつぶに ばらばらになる
const AP_N = 25;
const AP = Array.from({ length: AP_N }, (_, i) => { const cx = (i % 5) - 2, cy = Math.floor(i / 5) - 2; return { hx: cx * 48, hy: cy * 48, d: Math.hypot(cx, cy) + rnd(i, 31) * 0.6 }; });
(() => { const ord = AP.map((p, i) => i).sort((a, b) => AP[b].d - AP[a].d); ord.forEach((i, k) => { AP[i].ord = k; const [px, py] = sunPt((k * 7) % AP_N, AP_N, 252); AP[i].tx = px; AP[i].ty = py; }); })();
function leftCup(t, { n = 14, salt = false, fade = 0 } = {}) {
  let inner = '';
  for (let i = 0; i < n; i++) inner += crys(330 + (rnd(i, 41) - 0.5) * 150, 746 - rnd(i, 42) * 30, (salt ? 5 : 7) * (1 - fade), rnd(i, 43) * 90, 1 - fade);
  return cup(330, 770, 240, 300, t, { inner });
}
SCENES.push({
  id: 'apart',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e0 = cueE(0);
    let out = `<rect width="1920" height="1080" fill="${SD.room}"/>` + topBadge();
    const sp0 = c0 + 3.2, span = Math.max(1.5, e0 - sp0 - 1.6);
    const all = prog(t, sp0, span + 1.4);
    out += leftCup(t, { fade: eo(prog(t, sp0 + span * 0.3, span)) });
    out += zoomLines(450, 720, prog(t, 0.4, 0.4));
    let inner = bgWater(t, 46, 300, 13, 0.5);
    inner += `<rect x="-128" y="-128" width="256" height="256" rx="26" fill="#fff" stroke="${SD.crysDk}" stroke-width="8" opacity="${F1(1 - clamp(all * 1.6))}"/>`;
    AP.forEach((p, i) => {
      const a = eio(prog(t, sp0 + p.ord / AP_N * span, 1.6));
      const jx = Math.sin(t * 1.2 + i * 1.9) * 10 * a, jy = Math.cos(t * 1.0 + i * 2.3) * 10 * a;
      inner += smol(lerp(p.hx, p.tx, a) + jx, lerp(p.hy, p.ty, a) + jy, 23, a * (60 + i * 30) + Math.sin(t + i) * 8 * a);
    });
    out += lens(inner, t, 0.4);
    out += topNote('コップの なかを おおきく みると', t, 0.6, sp0);
    out += tag(LENS.x - 100, LENS.y - 100, 1700, 250, 'さとうの つぶつぶ', win(t, c0 + 0.6, sp0 + 0.2, 0.3), { col: C.redUi, size: 40 });
    out += topNote('もっと ちいさな つぶに、ばらばらに', t, sp0 + 0.2, c1 - 0.1);
    out += topNote('みずの なかに まざる', t, c1 + 0.1, c2 - 0.1);
    out += tag(LENS.x + AP[12].tx, LENS.y + AP[12].ty, 1700, 250, 'ちいさな つぶ', win(t, e0 - 0.6, c2 - 0.1, 0.3), { col: SD.molDk, size: 40 });
    if (t > c2 - 0.3) {
      out += topNote('これが「とける」', t, c2 + 0.1, 1e9, C.accent);
      out += pop(text(0, 0, 'とける', { size: 120, w: 900, fill: C.accent, extra: `stroke="${SD.room}" stroke-width="20" paint-order="stroke"` }), t, c2 + 0.5, 330, 330);
    }
    return out;
  },
});

// 5. 水のつぶと くっついて ひろがる → 小さすぎて見えない
const PNL = { x: 1090, y: 470, w: 1420, h: 620 };
const CL = Array.from({ length: 12 }, (_, i) => ({ x: ((i % 4) - 1.5) * 330 + (rnd(i, 51) - 0.5) * 60, y: (Math.floor(i / 4) - 1) * 200 + (rnd(i, 52) - 0.5) * 50 }));
// くっつく前の 水のつぶの いばしょ（ラベルや 指し線に かさならない ところ）
const FL = [[330, 150], [60, 225], [-300, 170], [-560, -20], [20, -235], [560, -40]];
function cluster(t, r, dock, seed = 0, knob = 1) {
  // 砂糖のつぶ 1こ と、なじむところに くっつく 水のつぶ 6こ（dock: 0=はなれている → 1=くっついた）
  let b = smol(0, 0, r, 0, 1, knob);
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 + Math.PI / 6, dk = eio(clamp(dock * 6 - k * 0.8)), wr = r * 0.34;
    const fx = FL[k][0] * r / 130 + Math.sin(t * 1.1 + k * 2 + seed) * r * 0.2, fy = FL[k][1] * r / 130 + Math.cos(t * 0.9 + k * 1.7 + seed) * r * 0.2;
    const dx = Math.cos(a) * (r + wr * 0.95), dy = Math.sin(a) * (r + wr * 0.95);
    b += wmol(lerp(fx, dx, dk), lerp(fy, dy, dk), wr);
  }
  return b;
}
SCENES.push({
  id: 'stick',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    let out = `<rect width="1920" height="1080" fill="${SD.room}"/>` + topBadge();
    const pO = 1 - prog(t, c4 + 0.9, 0.5);
    if (pO > 0) {
      let p = `<defs><clipPath id="pnlc"><rect x="${-PNL.w / 2}" y="${-PNL.h / 2}" width="${PNL.w}" height="${PNL.h}" rx="40"/></clipPath></defs>`;
      p += `<rect x="${-PNL.w / 2}" y="${-PNL.h / 2}" width="${PNL.w}" height="${PNL.h}" rx="40" fill="${SD.waterIn}"/>`;
      const zk = eio(prog(t, c3 + 0.2, 1.4)), tiny = eio(prog(t, c4 + 0.2, 1.0));
      const sc = lerp(1, 0.2, zk) * lerp(1, 0.08, tiny);
      let inner = '';
      // たくさんの つぶ（ひろがる）
      if (zk > 0) CL.forEach((c, i) => {
        if (i === 5) return;
        const sp = eio(prog(t, c3 + 0.6 + i * 0.08, 1.4));
        const jx = Math.sin(t * 0.9 + i * 1.7) * 14, jy = Math.cos(t * 0.8 + i * 2.1) * 12;
        inner += g(cluster(t, 130, 1, i * 3, 1), { x: lerp(CL[5].x * zk, c.x, sp) + jx, y: lerp(CL[5].y * zk, c.y, sp) + jy, s: sc, r: i * 47 + t * 6, o: sp * (1 - tiny * 0.85) });
      });
      // まん中の 1こ
      const dock = prog(t, c1 + 0.3, 2.2);
      inner += g(cluster(t, 130, dock, 0, 0.7 + 0.5 * prog(t, c0 + 0.8, 0.4) + 0.25 * Math.sin(t * 6) * win(t, c0 + 0.8, c1, 0.3)), { x: CL[5].x * zk + Math.sin(t * 0.9) * 14 * zk, y: CL[5].y * zk + Math.cos(t * 0.8) * 12 * zk, s: sc, o: 1 - tiny * 0.85 });
      p += `<g clip-path="url(#pnlc)">${inner}</g>`;
      p += `<rect x="${-PNL.w / 2}" y="${-PNL.h / 2}" width="${PNL.w}" height="${PNL.h}" rx="40" fill="none" stroke="#fff" stroke-width="10"/>`;
      out += g(p, { x: PNL.x, y: PNL.y, o: Math.min(pO, prog(t, 0.2, 0.4)) });
      const a0 = Math.PI / 6 - Math.PI / 3; // 右上の なじむところ
      out += tag(PNL.x + Math.cos(a0) * 130, PNL.y + Math.sin(a0) * 130, PNL.x + 470, PNL.y - 252, 'みずに なじむ ところ', win(t, c0 + 1.0, c1 + 0.2, 0.3), { col: SD.knobDk, size: 42 });
      out += tag(PNL.x - 60, PNL.y + 10, PNL.x - 450, PNL.y - 252, 'さとうの ちいさな つぶ', win(t, c0 + 0.3, c3, 0.3), { col: SD.molDk, size: 42 });
      out += tag(PNL.x + Math.cos(Math.PI / 6) * 178, PNL.y + Math.sin(Math.PI / 6) * 178, PNL.x + 430, PNL.y + 230, 'みずの つぶ', win(t, c1 + 1.2, c3, 0.3), { col: SD.wmolDk, size: 42 });
      out += topNote('みずの つぶに かこまれて、おなじように ひろがる', t, c3 + 0.4, c4, C.blueUi, PNL.x, 96);
      out += topNote('ひとつ ひとつは、とても ちいさい', t, c4 + 0.1, c4 + 1.2, C.blueUi, PNL.x, 96);
    }
    out += kidShow('S', t, 210, 850, { s: 0.6, start: c1 + 0.6, n: 0, end: c4 + 0.6, look: [6, -4] });
    // 小さすぎて 見えない
    const qO = prog(t, c4 + 1.1, 0.5);
    if (qO > 0) {
      let q = '';
      const X0 = 300, Y = 430;
      [[150, 0], [84, 290], [42, 500], [18, 650], [6, 750]].forEach(([r, dx], i) => { q += pop(smol(0, 0, r, 0, 1, 0), t, c4 + 1.3 + i * 0.3, X0 + dx, Y); });
      q += g(text(0, 0, '…', { size: 70, w: 900, fill: SD.molDk }), { x: X0 + 850, y: Y - 10, o: prog(t, c4 + 2.9, 0.3) });
      q += g(arrow2(X0 - 40, Y + 200, X0 + 900, Y + 200, SD.molDk, 12) + ctext(X0 + 430, Y + 262, 'ほんとうは、もっと もっと ちいさい', { size: 42, w: 900, fill: SD.molDk }), { o: prog(t, c4 + 1.6, 0.4) });
      q += pop(g(eyeIcon(0.9)) + g(cross(0, 0, 1.25), { o: prog(t, c4 + 3.3, 0.3) }), t, c4 + 2.6, 1500, Y - 20);
      q += pop(badge('めには みえない', { fill: C.blueUi, size: 46 }), t, c4 + 3.0, 1500, Y + 150);
      out += g(q, { o: qO * (1 - prog(t, c5 - 0.1, 0.4)) });
      // 消えたように見える
      const rO = prog(t, c5 + 0.2, 0.5);
      if (rO > 0) {
        let r = cup(620, 760, 320, 420, t);
        r += pop(badge('きえたように みえる', { fill: C.redUi, size: 46 }), t, c5 + 0.6, 620, 250);
        r += g(arrow2(860, 550, 1010, 550, C.ochre, 14), { o: prog(t, mid(5, 0.4), 0.3) });
        let dots = `<circle r="230" fill="${SD.waterIn}" stroke="${C.blueUi}" stroke-width="14"/>`;
        for (let i = 0; i < 22; i++) { const [px, py] = sunPt(i, 22, 190); dots += smol(px + Math.sin(t * 1.2 + i * 2) * 8, py + Math.cos(t + i) * 8, 15, i * 40); }
        r += pop(dots, t, mid(5, 0.45), 1270, 540);
        r += pop(badge('ほんとうは、みずの なかに ある', { fill: C.accent, size: 42 }), t, mid(5, 0.6), 1270, 250);
        out += g(r, { o: rO });
      }
    }
    return out;
  },
});

// 6. 塩は 2しゅるいの つぶに 分かれる
const SA_N = 16;
const SA = Array.from({ length: SA_N }, (_, i) => { const cx = (i % 4) - 1.5, cy = Math.floor(i / 4) - 1.5; const [px, py] = sunPt((i * 5) % SA_N, SA_N, 244); return { hx: cx, hy: cy, a: (i % 4 + Math.floor(i / 4)) % 2 === 0, tx: px, ty: py }; });
SCENES.push({
  id: 'salt',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${SD.room}"/>` + topBadge();
    // 塩の入れもの
    out += pop(`<rect x="-60" y="-120" width="120" height="120" rx="20" fill="#fff" stroke="#d8cdb6" stroke-width="7"/><rect x="-50" y="-150" width="100" height="36" rx="14" fill="${C.blueUi}"/>` + ctext(0, -52, 'しお', { size: 38, w: 900, fill: C.blueUi }), t, 0.3, 118, 770);
    out += leftCup(t, { n: 16, salt: true, fade: eo(prog(t, c0 + 1.2, Math.max(1, cueE(0) - c0 - 1.4))) });
    out += zoomLines(450, 720, prog(t, c0 + 0.6, 0.4));
    const sep = eio(prog(t, c1 + 0.4, 1.2)), sp = 54 + 14 * sep;
    let inner = bgWater(t, 40, 300, 12, 0.4 * (1 - prog(t, c2, 0.5)) + 0.12, 5);
    inner += `<rect x="-118" y="-118" width="236" height="236" rx="22" fill="#fff" stroke="${SD.crysDk}" stroke-width="8" opacity="${F1(1 - sep)}"/>`;
    SA.forEach((p, i) => {
      const mv = eio(prog(t, c2 + 1.0 + i * 0.07, 2.2));
      const x = lerp(p.hx * sp, p.tx, mv) + Math.sin(t * 1.1 + i * 1.9) * 9 * mv, y = lerp(p.hy * sp, p.ty, mv) + Math.cos(t * 0.9 + i * 2.3) * 9 * mv;
      const r = p.a ? 25 : 17;
      inner += p.a ? saltA(x, y, r) : saltB(x, y, r);
      const wk = prog(t, c2 + 0.2 + i * 0.05, 0.6);
      if (wk > 0) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + i + t * 0.5 * mv, d = lerp(r + 60, r + 11, eo(wk)); inner += wmol(x + Math.cos(a) * d, y + Math.sin(a) * d, 10, wk * mv + wk * 0.25 * (1 - mv)); }
    });
    out += lens(inner, t, c0 + 0.6);
    out += topNote('しおも、みずに いれると みえなく なる', t, c0 + 0.2, c1 - 0.1);
    out += topNote('2しゅるいの ちいさな つぶに わかれる', t, c1 + 0.1, c2 - 0.1);
    out += topNote('みずの つぶが とりかこんで、ひきはなす', t, c2 + 0.1);
    // 2しゅるい
    const LX = 1620;
    out += pop(saltA(0, 0, 30) + text(50, 2, '1つめの つぶ', { size: 38, w: 900, anchor: 'start' }), t, c1 + 0.5, LX, 250);
    out += pop(saltB(0, 0, 21) + text(50, 2, '2つめの つぶ', { size: 38, w: 900, anchor: 'start' }), t, c1 + 1.0, LX, 330);
    out += pop(wmol(0, 0, 20) + text(50, 2, 'みずの つぶ', { size: 38, w: 900, anchor: 'start' }), t, c2 + 0.4, LX, 410);
    out += kidShow('K', t, 1740, 815, { s: 0.7, start: c2 + 1.0, n: 0, bubble: false });
    out += talkBubble('K', 1735, 540, 1770, 815 - KID_HEAD.K[0] * 0.7 + 6, 38);
    return out;
  },
});

// 7. 水は「物をとかす天才」。海には 60しゅるい以上
const SEAD = Array.from({ length: 44 }, (_, i) => ({ x: (rnd(i, 61) - 0.5) * 700, y: -60 + rnd(i, 62) * 290, c: ['#fbe7a8', '#84c97c', '#f3a552', '#f59ab0', '#c9a8ee', '#ffffff'][i % 6], r: 6 + rnd(i, 63) * 6 }));
SCENES.push({
  id: 'genius',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${SD.room}"/>` + topBadge();
    // 水のしずく（かんむり）
    const DX = 500, DY = 480, bob = Math.sin(t * 2) * 8;
    let d = `<path d="M 0 -210 Q 150 10 150 80 A 150 150 0 0 1 -150 80 Q -150 10 0 -210 Z" fill="${SD.wmol}" stroke="${SD.wmolDk}" stroke-width="10" stroke-linejoin="round"/><ellipse cx="-62" cy="70" rx="22" ry="40" fill="#fff" opacity="0.6"/>`;
    d += `<ellipse cx="-44" cy="60" rx="11" ry="16" fill="${C.ink}"/><ellipse cx="44" cy="60" rx="11" ry="16" fill="${C.ink}"/><path d="M -30 112 Q 0 140 30 112" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="-84" cy="104" r="20" fill="#fff" opacity="0.45"/><circle cx="84" cy="104" r="20" fill="#fff" opacity="0.45"/>`;
    d += g(`<path d="M -70 0 L -84 -80 L -36 -40 L 0 -96 L 36 -40 L 84 -80 L 70 0 Z" fill="${C.yellow}" stroke="#b98400" stroke-width="7" stroke-linejoin="round"/>`, { y: -150, o: prog(t, c0 + 0.5, 0.3), s: Math.max(back(prog(t, c0 + 0.5, 0.5)), 0.001) });
    // まわりを まわる いろいろな つぶ
    for (let i = 0; i < 8; i++) {
      const a = t * 0.7 + i * Math.PI / 4, x = DX + Math.cos(a) * 300, y = DY + 10 + Math.sin(a) * 250, o = prog(t, c0 + 1.0 + i * 0.15, 0.4);
      out += i % 4 === 0 ? smol(x, y, 26, i * 30, o) : i % 4 === 1 ? saltA(x, y, 22, o) : i % 4 === 2 ? saltB(x, y, 16, o) : `<circle cx="${F1(x)}" cy="${F1(y)}" r="18" fill="#c9a8ee" stroke="#8a62c0" stroke-width="4" opacity="${F1(o)}"/>`;
    }
    out += pop(d, t, 0.3, DX, DY + bob);
    out += pop(badge('ものを とかす てんさい', { fill: C.blueUi, size: 50, pad: 44 }), t, mid(0, 0.5), DX, 800);
    [[-240, -200, 1.0], [250, -190, 0.8], [-290, 120, 0.7], [300, 150, 0.9]].forEach(([dx, dy, s], i) => { out += sparkle(DX + dx, DY + dy, s * (0.8 + 0.3 * Math.sin(t * 5 + i * 2)), prog(t, mid(0, 0.5) + i * 0.12, 0.3)); });
    // 海
    const sk = prog(t, c1 - 0.2, 0.5);
    if (sk > 0) {
      const W = 800, H = 560;
      let s = `<defs><clipPath id="seac"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="36"/></clipPath></defs><g clip-path="url(#seac)"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" fill="#cfeaf7"/>`;
      s += `<circle cx="250" cy="-190" r="50" fill="#ffd66b"/>` + cloud(-290, -200, 0.8);
      let wv = `M ${-W / 2} -100`;
      for (let i = 0; i <= 20; i++) wv += ` L ${F1(-W / 2 + W * i / 20)} ${F1(-100 + Math.sin(i * 0.9 + t * 2) * 12)}`;
      s += `<path d="${wv} L ${W / 2} ${H / 2} L ${-W / 2} ${H / 2} Z" fill="${SD.sea}"/>`;
      SEAD.forEach((p, i) => { s += `<circle cx="${F1(p.x + Math.sin(t * 0.8 + i) * 10)}" cy="${F1(p.y + Math.cos(t * 0.7 + i * 2) * 8)}" r="${F1(p.r)}" fill="${p.c}" opacity="${F1(0.9 * prog(t, c1 + 0.4 + i * 0.04, 0.4))}"/>`; });
      s += `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="36" fill="none" stroke="#fff" stroke-width="10"/>`;
      s += ctext(20, -H / 2 + 70, 'うみの みず', { size: 46, w: 900, fill: SD.seaDk });
      out += g(s, { x: 1380, y: 470, o: sk, s: lerp(0.94, 1, eo(sk)) });
      out += pop(`<rect x="-330" y="-62" width="660" height="124" rx="62" fill="#fff" stroke="${SD.seaDk}" stroke-width="7"/>` + ctext(0, 4, '60しゅるい いじょう', { size: 60, w: 900, fill: SD.seaDk }), t, mid(1, 0.3), 1380, 560);
      out += pop(badge('いろいろな ものが とけて いる', { fill: SD.seaDk, size: 38 }), t, mid(1, 0.55), 1380, 670);
    }
    return out;
  },
});

// 8. とける量には かぎりがある
SCENES.push({
  id: 'limit',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${SD.room}"/>` + topBadge();
    out += pop(text(0, 0, 'とける りょうには、かぎりが ある', { size: 60, w: 900 }), t, c0 + 0.1, 1060, 130);
    // とけのこり
    let inner = '';
    for (let i = 0; i < 46; i++) { const st = c0 + 0.5 + i * 0.03, a = prog(t, st, 0.7); if (a > 0) inner += crys(300 + (rnd(i, 71) - 0.5) * 210, lerp(330, 728 - rnd(i, 72) * 70 * (1 - Math.abs(rnd(i, 71) - 0.5) * 1.6), a * a), 8, rnd(i, 73) * 90); }
    out += cup(300, 760, 290, 380, t, { inner });
    out += pop(badge('もう とけない', { fill: C.redUi, size: 42 }), t, c0 + 1.6, 300, 300);
    // ぼうグラフ
    const X0 = 960, K = 1.3, rows = [
      ['みず', 100, '100グラム', SD.wmol, SD.wmolDk, c1 + 0.2, 0],
      ['さとう（0ど）', 179, '179グラム', '#fff', SD.crysDk, mid(1, 0.5), 0],
      ['さとう（100ど）', 487, '487グラム', '#fff', SD.crysDk, c2 + 0.3, 0],
      ['しお', 36, 'やく 36グラム', SD.sa, SD.saDk, c3 + 0.3, 0],
    ];
    out += pop(badge('みず 100グラムに とける りょう', { fill: C.blueUi, size: 40 }), t, c1, 1220, 230);
    rows.forEach(([lb, v, vs, col, dk, st], i) => {
      const y = 340 + i * 112, k = eo(prog(t, st + 0.2, 0.9)), o = prog(t, st, 0.3);
      if (o <= 0) return;
      out += g(text(X0 - 30, y + 2, lb, { size: 44, w: 900, anchor: 'end' }) + `<rect x="${X0}" y="${y - 34}" width="${F1(Math.max(8, v * K * k))}" height="68" rx="14" fill="${col}" stroke="${dk}" stroke-width="6"/>` +
        text(X0 + v * K * k + 24, y + 2, vs, { size: 46, w: 900, anchor: 'start', fill: i === 0 ? SD.wmolDk : C.ink }), { o });
    });
    out += pop(badge('おんどが あがっても、ほとんど かわらない', { fill: SD.saDk, size: 38 }), t, mid(3, 0.55), 1290, 770);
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
      const CX = 960, CY = 330, NX = -560, L1 = 'ちいさな つぶに なって、みずに まざって いる', sz = fit(L1, 1040, 48, 900);
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      // つぶつぶ → ばらばら → 水にまざる
      const Y = 630;
      let cr = '';
      for (let i = 0; i < 9; i++) cr += crys((i % 3 - 1) * 34, (Math.floor(i / 3) - 1) * 34, 15, 0);
      a += pop(cr + text(0, 118, 'さとうの つぶつぶ', { size: 38, w: 900 }), t, 2.4, 470, Y - 10);
      a += g(arrow2(650, Y, 810, Y, C.ochre, 16), { o: prog(t, 2.9, 0.4) });
      let ml = '';
      for (let i = 0; i < 7; i++) { const [px, py] = sunPt(i, 7, 66); ml += smol(px, py, 17, i * 40); }
      a += pop(ml + text(0, 118, 'ちいさな つぶ', { size: 38, w: 900, fill: SD.molDk }), t, 3.2, 960, Y - 10);
      a += g(arrow2(1110, Y, 1270, Y, C.ochre, 16), { o: prog(t, 3.8, 0.4) });
      let dots = '';
      for (let i = 0; i < 10; i++) { const [px, py] = sunPt(i, 10, 36); dots += `<circle cx="${F1(1450 + px * 1.2)}" cy="${F1(Y - 40 + py * 1.5)}" r="5" fill="${SD.molDk}"/>`; }
      a += pop(g(cup(1450, Y + 70, 150, 200, t, { inner: dots }), { x: -1450, y: -Y }) + text(0, 118, 'みずに まざる', { size: 38, w: 900, fill: C.blueUi }), t, 4.2, 1450, Y - 10);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`, wr = g(warnIcon, { s: 0.62 });
      const items = [
        [dot(C.blueUi), 'コップの みずに おさとうを いれて、かきまぜずに みる', C.ink, cue(1)],
        [text(0, 2, '？', { size: 52, w: 900, fill: C.ochre }), 'もやもや した ものが、みえるかな', C.ink, cue(2)],
        [dot(C.redUi), 'みえなく なったら、すこし なめて、あまいか たしかめる', C.ink, cue(3)],
        [wr, 'なめるのは、じぶんたちで つくった さとうの みず だけ', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1010, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 320 + i * 110); });
      // 右の絵：もやもや → なめる
      const PX = 1560, PY = 500;
      const p1 = win(t, cue(1) + 0.3, cue(3) - 0.1, 0.3);
      if (p1 > 0) {
        let inner = '';
        for (let i = 0; i < 22; i++) inner += crys((rnd(i, 81) - 0.5) * 170, 148 - rnd(i, 82) * 36, 10, rnd(i, 83) * 90);
        const mo = prog(t, cue(2) - 0.4, 0.6);
        for (let k = 0; k < 5; k++) {
          const x0 = -70 + k * 35; let d = `M ${x0} 108`;
          for (let j = 1; j <= 8; j++) d += ` L ${F1(x0 + Math.sin(j * 1.1 + t * 2.4 + k * 1.3) * 12)} ${108 - j * 22}`;
          inner += `<path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${F1(0.85 * mo)}"/><path d="${d}" fill="none" stroke="${SD.waterDk}" stroke-width="2.5" stroke-linecap="round" opacity="${F1(0.8 * mo)}"/>`;
        }
        let p = card(520, 500, { fill: SD.room }) + cup(0, 170, 250, 330, t, { inner });
        p += g(ctext(0, -196, 'もやもや', { size: 40, w: 900, fill: C.blueUi }), { o: mo });
        b += g(p, { x: PX, y: PY, o: p1 });
      }
      const p2 = prog(t, cue(3) + 0.1, 0.4);
      if (p2 > 0) {
        const lick = t >= mid(3, 0.55);
        let p = card(520, 500, { fill: SD.room }) + g(kidFace(t, { eyes: lick ? 'happy' : 'open', mouth: lick ? 'big' : 'o' }), { x: 30, y: -10, s: 0.95 });
        p += g(g(spoon(0.5, SD.water), { r: 150 }), { x: -60 + (lick ? 30 : 0), y: 130, o: lick ? 1 - prog(t, mid(3, 0.55) + 0.2, 0.4) : 1 });
        p += pop(text(0, 0, 'あまい？', { size: 54, w: 900, fill: C.redUi, extra: `stroke="${SD.room}" stroke-width="12" paint-order="stroke"` }), t, mid(3, 0.6), 30, -200);
        b += g(p, { x: PX, y: PY, o: p2 });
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
    out += g(text(0, 0, 'くわしくは サイトの「おさとうを みずに いれると…どこへ きえたの？」へ ／ 出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 778, o: prog(t, 2.0, 0.5) });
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
