// みのまわり図鑑 動画「ふみきりは、どうして でんしゃが くると わかるの？」
// 出どころ：everyday-trivia trivia/railroad-crossing.md（メモ：ideas/notes/railroad-crossing.md）
// 色の約束：レール＝はいいろ、でんき＝あお、ちかみち＝きいろ、しゃりんと しゃじく＝ちゃいろ、おと＝あか。でんしゃは いつも ひだりから みぎへ すすむ（みぎが まえ）。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// ---------- この動画の絵 ----------
const RC = { rail: '#9aa5ab', railD: '#5f6a70', railL: '#e3e9ec', tie: '#b89268', tieD: '#7c5d3d', gravel: '#e8e1d0', elec: '#2f86ff', short: '#ffc400', wheel: '#a56f42', wheelD: '#6e4526', yel: '#f6c400', blk: '#2b2f33', lampOn: '#ff3b2f', lampOff: '#5a2a26', trainG: '#4f9a62', trainB: '#3f7fc4', sound: '#e8412c', rust: '#b5622e' };

// ふみきりの けいほうき（ねもとが (0,0)、たかさ 430）。on: なって いる（0〜1）、arm: しゃだんきの ぼう（null=なし、0=あがって いる、1=おりて いる）。ぼうは ひだりへ のびる
function xing(t, { on = 0, arm = null, armL = 520 } = {}) {
  let o = '';
  if (arm !== null) {
    let bar = ''; const n = Math.round(armL / 52);
    for (let i = 0; i < n; i++) bar += `<rect x="${-(i + 1) * 52}" y="-9" width="52" height="18" fill="${i % 2 ? RC.blk : RC.yel}"/>`;
    bar += `<rect x="${-n * 52}" y="-9" width="${n * 52}" height="18" rx="6" fill="none" stroke="${RC.blk}" stroke-width="4"/>`;
    o += `<g transform="translate(0 -128) rotate(${f1(78 * (1 - arm))})">${bar}</g>`;
    o += `<rect x="-26" y="-176" width="52" height="176" rx="8" fill="#6a7176"/>`;
  }
  for (let i = 0; i < 10; i++) o += `<rect x="-10" y="${-400 + i * 40}" width="20" height="40" fill="${i % 2 ? RC.blk : RC.yel}"/>`;
  o += `<path d="M -16 -400 L 16 -400 L 24 -430 L -24 -430 Z" fill="#6a7176"/>`;
  [32, -32].forEach(a => { o += `<g transform="translate(0 -340) rotate(${a})"><rect x="-120" y="-15" width="240" height="30" rx="4" fill="${RC.yel}" stroke="${RC.blk}" stroke-width="5"/><rect x="-106" y="-15" width="26" height="30" fill="${RC.blk}"/><rect x="-54" y="-15" width="26" height="30" fill="${RC.blk}"/><rect x="28" y="-15" width="26" height="30" fill="${RC.blk}"/><rect x="80" y="-15" width="26" height="30" fill="${RC.blk}"/></g>`; });
  o += `<rect x="-94" y="-268" width="188" height="72" rx="36" fill="${RC.blk}"/>`;
  const ph = Math.floor(t * 2.4) % 2;
  [-48, 48].forEach((x, i) => {
    const lit = on > 0 && ph === i ? on : 0;
    if (lit > 0) o += `<circle cx="${x}" cy="-232" r="44" fill="${RC.lampOn}" opacity="${f2(0.45 * lit)}"/>`;
    o += `<circle cx="${x}" cy="-232" r="25" fill="${mix(RC.lampOff, RC.lampOn, lit)}"/><circle cx="${x - 8}" cy="-240" r="7" fill="#fff" opacity="${f2(0.25 + 0.5 * lit)}"/>`;
  });
  return o;
}
// おとの なみ（あかい ゆみがた。ang の むきへ ひろがる）
function sndArcs(x, y, ang, t, { n = 3, r0 = 34, gap = 34, sp = 1.1, col = RC.sound, w = 8, o = 1, half = 0.55 } = {}) {
  if (o <= 0) return '';
  let out = '';
  for (let i = 0; i < n; i++) {
    const ph = ((t * sp / n + i / n) % 1 + 1) % 1, r = r0 + ph * n * gap, op = o * Math.min(1, ph * 6) * (1 - ph);
    const a1 = ang - half, a2 = ang + half;
    out += `<path d="M ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x + Math.cos(a2) * r)} ${f1(y + Math.sin(a2) * r)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${f2(op)}"/>`;
  }
  return out;
}
// カンカン（おとの しるし）
const kan = (x, y, t, o = 1, s = 1) => o <= 0 ? '' : g(ctext(0, 0, 'カン', { size: 50, w: 900, fill: RC.sound, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: x - 60 * s, y: y + (Math.floor(t * 2.4) % 2 ? -8 : 0), s, o: o * (Math.floor(t * 2.4) % 2 ? 1 : 0.45), r: -8 }) +
  g(ctext(0, 0, 'カン', { size: 50, w: 900, fill: RC.sound, extra: `stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round"` }), { x: x + 60 * s, y: y + 26 * s + (Math.floor(t * 2.4) % 2 ? 0 : -8), s, o: o * (Math.floor(t * 2.4) % 2 ? 0.45 : 1), r: 8 });
// でんしゃ（よこから。みぎが まえ）。レールの うえ、まんなかが (0,0)
function trainSide(col = RC.trainG, { w = 460 } = {}) {
  const x0 = -w / 2, x1 = w / 2, dk = mix(col, '#000000', 0.3);
  let o = '';
  [x0 + 70, x0 + 128, x1 - 128, x1 - 70].forEach(x => { o += `<circle cx="${x}" cy="-22" r="22" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/><circle cx="${x}" cy="-22" r="6" fill="${RC.wheelD}"/>`; });
  o += `<rect x="${x0 + 30}" y="-54" width="${w - 60}" height="20" rx="6" fill="#4a5055"/>`;
  o += `<path d="M ${x0 + 14} -196 L ${x1 - 56} -196 Q ${x1} -196 ${x1} -140 L ${x1} -66 Q ${x1} -48 ${x1 - 18} -48 L ${x0 + 14} -48 Q ${x0} -48 ${x0} -62 L ${x0} -182 Q ${x0} -196 ${x0 + 14} -196 Z" fill="${col}" stroke="${dk}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<rect x="${x0 + 3}" y="-98" width="${w - 6}" height="14" fill="#fffaf0" opacity="0.9"/>`;
  const nw = Math.floor((w - 150) / 84);
  for (let i = 0; i < nw; i++) o += `<rect x="${x0 + 26 + i * 84}" y="-174" width="62" height="54" rx="8" fill="#d7efff" stroke="${dk}" stroke-width="4"/>`;
  o += `<path d="M ${x1 - 66} -176 L ${x1 - 26} -176 Q ${x1 - 10} -176 ${x1 - 10} -158 L ${x1 - 10} -120 L ${x1 - 66} -120 Z" fill="#d7efff" stroke="${dk}" stroke-width="4" stroke-linejoin="round"/>`;
  o += `<circle cx="${x1 - 12}" cy="-72" r="9" fill="#fff3b0" stroke="${dk}" stroke-width="3"/>`;
  return o;
}
// せんろ（よこから）
function trackSide(x1, x2, y) {
  let o = `<path d="M ${x1} ${y + 44} L ${x1} ${y + 14} L ${x2} ${y + 14} L ${x2} ${y + 44} Z" fill="${RC.gravel}" stroke="#d2c8b2" stroke-width="3"/>`;
  for (let x = x1 + 10; x < x2; x += 48) o += `<rect x="${x}" y="${y + 6}" width="26" height="12" rx="3" fill="${RC.tie}"/>`;
  return o + `<rect x="${x1}" y="${y - 2}" width="${x2 - x1}" height="10" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="3"/>`;
}
// せんろ（うえから）。レールは yA と yB
function trackTop(x1, x2, yA, yB, { tieGap = 76 } = {}) {
  let o = `<rect x="${x1}" y="${yA - 84}" width="${x2 - x1}" height="${yB - yA + 168}" fill="${RC.gravel}"/>`;
  for (let x = x1 + 20; x < x2; x += tieGap) o += `<rect x="${x}" y="${yA - 56}" width="34" height="${yB - yA + 112}" rx="5" fill="${RC.tie}" stroke="${RC.tieD}" stroke-width="3"/>`;
  [yA, yB].forEach(y => { o += `<rect x="${x1}" y="${y - 13}" width="${x2 - x1}" height="26" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="4"/><rect x="${x1}" y="${y - 6}" width="${x2 - x1}" height="7" fill="${RC.railL}"/>`; });
  return o;
}
// でんきの つぶ（pts の みちを すすむ。さいごから さいしょへ もどる）
function flowDots(t, pts, { gap = 70, speed = 250, r = 13, o = 1, col = RC.elec } = {}) {
  if (o <= 0) return '';
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  const n = Math.max(1, Math.floor(total / gap)), gp = total / n; let out = pline(pts, r * 1.7, col, `opacity="${f2(0.25 * o)}"`);
  for (let k = 0; k < n; k++) {
    let d = ((t * speed + k * gp) % total + total) % total, i = 0;
    while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
    const f = clamp(d / seg[i]), x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
    out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r * 1.8}" fill="${col}" opacity="${f2(0.3 * o)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${col}" opacity="${f2(o)}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.32)}" fill="#fff" opacity="${f2(0.85 * o)}"/>`;
  }
  return out;
}
// しゃりんと しゃじく（うえから）。まんなかの x が 0
function axleTop(yA, yB, hl = 0) {
  let s = `<rect x="-14" y="${yA}" width="28" height="${yB - yA}" fill="${mix(RC.wheel, RC.short, hl * 0.75)}" stroke="${RC.wheelD}" stroke-width="5"/>`;
  [yA, yB].forEach((y, i) => { s += `<rect x="-50" y="${y - 23}" width="100" height="46" rx="10" fill="${mix(RC.wheel, RC.short, hl * 0.55)}" stroke="${RC.wheelD}" stroke-width="5"/><rect x="-46" y="${i ? y - 20 : y + 10}" width="92" height="10" rx="4" fill="${RC.wheelD}" opacity="0.55"/>`; });
  return s;
}
// でんきを おくる はこ（レールの あいだ）
function srcBox(x, yA, yB) {
  const cy = (yA + yB) / 2;
  return `<line x1="${x}" y1="${yA}" x2="${x}" y2="${yB}" stroke="${RC.railD}" stroke-width="10"/>` +
    `<rect x="${x - 96}" y="${cy - 50}" width="192" height="100" rx="18" fill="#fff" stroke="${C.blueUi}" stroke-width="6"/>` +
    `<path d="M ${x - 70} ${cy + 6} L ${x - 52} ${cy - 32} L ${x - 52} ${cy - 5} L ${x - 36} ${cy - 5} L ${x - 56} ${cy + 34} L ${x - 56} ${cy + 6} Z" fill="${RC.short}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>` +
    text(x - 28, cy + 2, 'でんき', { size: 36, w: 900, anchor: 'start', fill: C.blueUi, ls: 0 });
}
const endWire = (x, yA, yB) => `<line x1="${x}" y1="${yA}" x2="${x}" y2="${yB}" stroke="${RC.railD}" stroke-width="10"/><rect x="${x - 22}" y="${(yA + yB) / 2 - 22}" width="44" height="44" rx="8" fill="#fff" stroke="${RC.railD}" stroke-width="5"/>`;
// とけい（わが すすむ）
const ringClock = (r, k, col = C.accent) => `<circle r="${r}" fill="#fff" stroke="${C.line}" stroke-width="10"/>` +
  (k > 0.001 ? `<circle r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="butt" stroke-dasharray="${f1(clamp(k) * 2 * Math.PI * r)} ${f1(2 * Math.PI * r + 10)}" transform="rotate(-90)"/>` : '') +
  `<circle r="5" fill="${col}"/><line x1="0" y1="0" x2="${f1(Math.sin(clamp(k) * Math.PI * 2) * r * 0.62)}" y2="${f1(-Math.cos(clamp(k) * Math.PI * 2) * r * 0.62)}" stroke="${col}" stroke-width="7" stroke-linecap="round"/>`;
const flagPole = (col = C.red) => `<line x1="0" y1="0" x2="0" y2="-150" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/><path d="M 0 -150 L 74 -128 L 0 -104 Z" fill="${col}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`;
const leaf = (r = 0, col = '#c98a2b') => `<g transform="rotate(${r})"><path d="M -22 0 Q 0 -18 22 0 Q 0 18 -22 0 Z" fill="${col}" stroke="#8a5a1a" stroke-width="3"/><line x1="-22" y1="0" x2="22" y2="0" stroke="#8a5a1a" stroke-width="2"/></g>`;

const OPTS = [['①', 'ふみきりの カメラが みて いる'], ['②', 'うんてんしさんが ボタンを おす'], ['③', 'しゃりんが レールの でんきで しらせる']];

// 1. つかみ：カンカン なって いるのに、でんしゃは まだ みえない
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = `<linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fd"/></linearGradient><rect width="1920" height="1080" fill="url(#hsky)"/>`;
    out += cloud(300 + t * 6, 210, 0.8) + cloud(1250 - t * 4, 170, 0.6, '#fff', 0.85);
    out += `<path d="M 0 610 Q 380 540 800 600 T 1920 580 L 1920 700 L 0 700 Z" fill="#b5dba3"/>`;
    out += house(240, 632, 0.6) + tree(420, 636, 0.6) + tree(1640, 626, 0.7) + house(1800, 628, 0.5, '#f4ead8', '#5d7fa8');
    // みち（おくから てまえへ）と じめん
    out += `<rect x="0" y="640" width="1920" height="440" fill="#dfe8cf"/>`;
    out += `<path d="M 900 600 L 1160 600 L 1190 660 L 870 660 Z" fill="#cfc9bd"/><path d="M 840 720 L 1220 720 L 1400 1080 L 660 1080 Z" fill="#cfc9bd"/>`;
    out += trackSide(-10, 1930, 676);
    out += `<rect x="872" y="668" width="316" height="52" fill="#b9b3a6"/><rect x="-10" y="674" width="1940" height="10" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="3"/>`;
    // けいほうき（おくは ちいさく）
    const on = prog(t, c0 - 0.3, 0.3), arm = eio(prog(t, c0 + 0.6, 2.2));
    out += g(xing(t, { on }), { x: 846, y: 664, s: 0.46 });
    out += g(xing(t, { on, arm, armL: 468 }), { x: 1330, y: 800, s: 0.92 });
    out += kan(1560, 380, t, on * (1 - prog(t, c3 + 0.4, 0.4) * 0.4));
    out += sndArcs(1330, 560, 0, t, { o: on * 0.8, n: 3, gap: 34, r0: 120, half: 0.4 }) + sndArcs(1330, 560, Math.PI, t, { o: on * 0.8, n: 3, gap: 34, r0: 120, half: 0.4 });
    // でんしゃは まだ みえない（ひだりも みぎも）
    const nO = win(t, c1 + 0.3, c3 + 0.2, 0.3);
    out += lab(210, 520, 'みえない…', nO * prog(t, c1 + 0.3, 0.3), { col: C.muted, size: 40 }) + lab(1700, 500, 'みえない…', nO * prog(t, c1 + 1.0, 0.3), { col: C.muted, size: 40 });
    out += g(arrow2(330, 590, 120, 648, C.muted, 8), { o: nO * prog(t, c1 + 0.3, 0.3) }) + g(arrow2(1640, 570, 1840, 646, C.muted, 8), { o: nO * prog(t, c1 + 1.0, 0.3) });
    // こどもたち（はなれた ところで まって いる）
    const lk = t > c1 && t < c3 ? [Math.sin((t - c1) * 2.2) * 9, -3] : [7, -4];
    out += kidShow('S', t, 250, 838, { s: 0.5, start: 0.1, n: 0, bubble: false, look: lk });
    out += kidShow('B', t, 430, 838, { s: 0.5, start: 0.3, n: 1, look: lk });
    out += pop(bigQ(150), t, c3 + 0.8, 520, 330);
    out += lab(1010, 330, 'どうして でんしゃが くると わかるの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 44 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#c79a00">ふみきり</tspan>は、どうして</text>`, { x: 960, y: 330, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">でんしゃが くると わかるの？</text>`, { x: 960, y: 490, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(xing(t, { on: 1 }), t, tt0 + 1.6, 960, 846, { s: 0.58 });
      out += kan(960, 660, t, prog(t, tt0 + 1.9, 0.3) * 0, 0.8);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして でんしゃが くると わかるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // ちいさな ふみきりと せんろ。さいごに レールを ルーペで のぞく
    const kx = 1650, ky = 436;
    out += pop(trackSide(-150, 150, 0), t, cue(0) + 0.5, kx, ky + 8);
    out += pop(xing(t, { on: 1 }), t, cue(0) + 0.6, kx, ky, { s: 0.5 });
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1520, y: 290, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    const lz = prog(t, cue(4) + 0.3, 0.6);
    if (lz > 0) out += g(lensIcon(), { x: lerp(1480, kx + 86, eo(lz)), y: lerp(640, ky + 6, eo(lz)), s: 0.56, o: Math.min(1, lz * 3) });
    out += burst(1700, 540, 'レールを みよう', t, cue(4) + 1.0, { col: C.accent, size: 34 });
    out += kidShow('S', t, 1780, 860, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 716, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 2ほんの レールに でんきが ながれて いる（うえから みた せんろ）
const TV = { yA: 400, yB: 580, SX: 240, EX: 1700 };
const loopPts = () => [[TV.SX, TV.yA], [TV.EX, TV.yA], [TV.EX, TV.yB], [TV.SX, TV.yB]];
SCENES.push({
  id: 'rails',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), { yA, yB, SX, EX } = TV;
    let out = paperBg();
    out += trackTop(-20, 1940, yA, yB);
    const eO = prog(t, c1 + 0.2, 0.5);
    out += g(srcBox(SX, yA, yB) + endWire(EX, yA, yB), { o: eO });
    out += flowDots(t - c1, loopPts(), { o: eO });
    out += topBadge();
    out += lab(1060, 220, 'うえから みた せんろ', win(t, 0.3, c1 - 0.1, 0.3), { col: C.accent, size: 44 });
    out += tag(520, yA, 520, 240, 'レール', prog(t, c0 + 0.9, 0.3) * (1 - prog(t, c1 + 0.1, 0.3)), { col: RC.railD, size: 46 });
    out += tag(1220, yB, 1220, 730, 'レール', prog(t, c0 + 1.5, 0.3) * (1 - prog(t, c1 + 0.1, 0.3)), { col: RC.railD, size: 46 });
    out += lab(960, 220, '2ほんの レールに でんきが ながれて いる', prog(t, c1 + 0.8, 0.3), { col: C.blueUi, size: 46 });
    out += lab(960, 750, 'でんきは ぐるっと まわる', prog(t, c1 + 2.4, 0.3), { col: C.blueUi, size: 46 });
    return out;
  },
});

// 4. しゃりんは みぎと ひだりが てつの ぼう（しゃじく）で つながって いる（まえから）
SCENES.push({
  id: 'axle',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    const CX = 960, GY = 720, HW = 300;
    // じめんと レール（きった ところ）
    out += `<rect x="${CX - 620}" y="${GY + 60}" width="1240" height="36" rx="10" fill="${RC.gravel}" stroke="#d2c8b2" stroke-width="3"/><rect x="${CX - 520}" y="${GY + 44}" width="1040" height="22" rx="6" fill="${RC.tie}" stroke="${RC.tieD}" stroke-width="3"/>`;
    [-HW, HW].forEach(x => { out += `<path d="M ${CX + x - 30} ${GY} h 60 v 20 h -20 v 14 h 30 v 12 h -80 v -12 h 30 v -14 h -20 Z" fill="${RC.rail}" stroke="${RC.railD}" stroke-width="4" stroke-linejoin="round"/>`; });
    // しゃたい（まえから。うすく）
    const bo = 1 - 0.72 * eio(prog(t, c0 + 1.2, 1.0));
    out += g(`<rect x="-330" y="-560" width="660" height="430" rx="46" fill="${RC.trainG}" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="6"/><rect x="-260" y="-510" width="520" height="170" rx="20" fill="#d7efff" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="5"/><rect x="-330" y="-300" width="660" height="20" fill="#fffaf0"/><circle cx="-230" cy="-220" r="22" fill="#fff3b0"/><circle cx="230" cy="-220" r="22" fill="#fff3b0"/><rect x="-270" y="-136" width="540" height="40" rx="10" fill="#4a5055"/>`, { x: CX, y: GY, o: bo });
    // しゃりんと しゃじく
    const hl = win(t, c1 + 0.3, 99, 0.4) * (0.5 + 0.5 * Math.sin(t * 5));
    const wcol = mix(RC.wheel, RC.short, 0);
    out += `<rect x="${CX - HW}" y="${GY - 146}" width="${2 * HW}" height="32" rx="8" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/>`;
    [-1, 1].forEach(sd => {
      const x = CX + sd * HW;
      out += `<rect x="${x - 26}" y="${GY - 260}" width="52" height="260" rx="14" fill="${wcol}" stroke="${RC.wheelD}" stroke-width="5"/>`;
      out += `<rect x="${sd < 0 ? x + 20 : x - 40}" y="${GY - 274}" width="20" height="292" rx="8" fill="${RC.wheel}" stroke="${RC.wheelD}" stroke-width="5"/>`;
    });
    out += tag(CX - HW, GY - 200, CX - HW - 250, 330, 'しゃりん', prog(t, cueF(0, 0.12), 0.3), { col: RC.wheelD, size: 46 });
    out += tag(CX + HW, GY - 200, CX + HW + 250, 330, 'しゃりん', prog(t, cueF(0, 0.2), 0.3), { col: RC.wheelD, size: 46 });
    out += tag(CX, GY - 130, CX, GY - 330, 'しゃじく（てつの ぼう）', prog(t, cueF(0, 0.62), 0.3) * (1 - prog(t, c1 + 1.6, 0.3)), { col: RC.wheelD, size: 46 });
    // でんきが とおれる（レール → しゃりん → しゃじく → しゃりん → レール）
    const eO = prog(t, cueF(1, 0.45), 0.5);
    if (eO > 0) {
      const pts = [[CX - HW, GY + 10], [CX - HW, GY - 130], [CX + HW, GY - 130], [CX + HW, GY + 10]];
      out += pline(pts, 16, RC.short, `opacity="${f2(0.9 * eO)}"`) + flowDots(t, [...pts, [CX + HW, GY + 10]], { o: eO, speed: 300, gap: 110 });
      out += lab(CX, GY - 330, 'でんきが とおれる', prog(t, c1 + 1.8, 0.3), { col: C.blueUi, size: 50 });
    }
    out += pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.3, CX - HW - 130, GY - 120) + pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.6, CX, GY - 206) + pop(badge('てつ', { fill: RC.wheelD, size: 40 }), t, c1 + 0.9, CX + HW + 130, GY - 120);
    return out;
  },
});

// 5. ちかみち（見せ場）：しゃりんが のると、でんきが しゃりんと しゃじくを とおって ちかみちを する →「でんしゃが きた」
SCENES.push({
  id: 'short',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5), { yA, yB, SX, EX } = TV;
    let out = paperBg();
    out += trackTop(-20, 1940, yA, yB);
    out += srcBox(SX, yA, yB) + endWire(EX, yA, yB);
    const WX = 760 + 26 * Math.max(0, t - c5 - 0.4);
    const sh = eio(prog(t, c1, 0.6));                // ちかみちに きりかわる
    const tOn = c1 - 0.5;                            // しゃりんが のる とき
    // でんき：ぐるっと まわる → ちかみち
    out += flowDots(t, loopPts(), { o: 1 - sh });
    const sp = [[SX, yA], [WX, yA], [WX, yB], [SX, yB]];
    out += flowDots(t, sp, { o: sh });
    // でんしゃの かたち（うえから。みぎが まえ）
    const trO = prog(t, c5 + 0.4, 0.8);
    if (trO > 0) {
      out += g(`<path d="M ${WX - 110} ${yA - 70} L ${WX + 700} ${yA - 70} Q ${WX + 800} ${yA - 70} ${WX + 800} ${(yA + yB) / 2} Q ${WX + 800} ${yB + 70} ${WX + 700} ${yB + 70} L ${WX - 110} ${yB + 70} Z" fill="${RC.trainG}" fill-opacity="0.3" stroke="${mix(RC.trainG, '#000000', 0.3)}" stroke-width="6" stroke-linejoin="round"/>`, { o: trO });
      [150, 520, 670].forEach(dx => { out += g(axleTop(yA, yB), { x: WX + dx, o: trO }); });
      out += g(arrow2(WX + 250, (yA + yB) / 2, WX + 430, (yA + yB) / 2, '#fff', 16), { o: trO });
    }
    // しゃりんと しゃじく（うえから おりて きて、レールに のる）
    const dn = prog(t, c0 + 0.5, 0.5);
    if (dn > 0) {
      const k = eo(prog(t, tOn - 0.9, 0.9)), hl = win(t, c2 + 0.2, c3, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
      out += `<ellipse cx="${WX + 14 * (1 - k)}" cy="${(yA + yB) / 2 + 20 * (1 - k)}" rx="${70}" ry="${(yB - yA) / 2 + 30}" fill="#3d311f" opacity="${f2(0.14 * dn * (1 - k))}"/>`;
      out += g(axleTop(yA, yB, hl), { x: WX, y: lerp(-70, 0, k) * 0 + (1 - k) * -60, s: 1, o: dn });
      if (k < 1) out += g(axleTop(yA, yB), { x: WX, y: (1 - k) * -60, o: 0 });
    }
    out += topBadge();
    // ふみきり（みぎうえ）
    const ring = prog(t, cueF(3, 0.4), 0.3);
    out += g(xing(t, { on: ring }), { x: 1760, y: 300, s: 0.5 });
    out += kan(1560, 150, t, ring, 0.8);
    out += lab(960, 220, 'でんきは ぐるっと まわる', win(t, 0.2, c1 - 0.2, 0.3), { col: C.blueUi, size: 46 });
    out += tag(WX, (yA + yB) / 2, WX + 250, 730, 'ちかみち', prog(t, c1 + 0.7, 0.3) * (1 - prog(t, c5 + 0.2, 0.3)), { col: '#b98a00', size: 50 });
    out += lab(960, 220, 'レールが しゃりんで つながった', win(t, c2 + 0.3, c3 - 0.1, 0.3), { col: RC.wheelD, size: 46 });
    out += burst(1180, 210, '「でんしゃが きた！」', t, cueF(3, 0.4), { col: RC.sound, size: 50, end: c5 + 0.3 });
    out += lab(1010, 750, 'でんしゃが じぶんの しゃりんで「きたよ」', prog(t, c5 + 1.2, 0.3), { col: C.accent, size: 46 });
    // おねえちゃん
    out += kidShow('S', t, 170, 838, { s: 0.4, start: cue(4) - 0.9, n: 0, bubble: false });
    out += talkBubble('S', 470, 760, 216, 716, 44);
    return out;
  },
});

// 6. とおくで みつける：なりはじめる ばしょは「ならして おきたい じかん × いちばん はやい はやさ」
const FR = { y: 640, fx: 330, cx: 1640, w: 460 };
SCENES.push({
  id: 'far',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), D = sceneDur(NOW.i), { y, fx, cx, w } = FR;
    let out = paperBg() + topBadge();
    out += trackSide(-10, 1930, y);
    // でんしゃ（ひだりから みぎへ、おなじ はやさ）。まえが はたを とおると なりはじめる
    const tF = cueF(2, 0.62), tE = D - 0.5, v = (cx - 60 - fx) / (tE - tF), front = fx + v * (t - tF);
    const ring = t >= tF ? 1 : 0, k = clamp((front - fx) / (cx - 60 - fx));
    out += g(xing(t, { on: ring }), { x: cx, y: y + 8, s: 0.6 });
    out += g(ctext(0, 0, 'ふみきり', { size: 40, w: 900 }), { x: cx, y: y + 88 });
    // はた（ここを とおったら なりはじめる）
    const fO = prog(t, c0 + 0.8, 0.4);
    out += g(flagPole(), { x: fx, y: y + 2, o: fO, s: Math.max(back(fO), 0.001) });
    out += lab(fx + 60, y + 112, 'ここを とおったら なりはじめる', prog(t, c0 + 1.2, 0.3), { col: C.red, size: 38 });
    if (front > -40) out += g(trainSide(RC.trainG, { w }), { x: front - w / 2, y: y - 2 });
    // ながさの やじるし（でんしゃより うえ）
    const aO = prog(t, c0 + 2.0, 0.4), AY = 352;
    out += g(`<path d="M ${fx} ${AY} L ${cx} ${AY} M ${fx + 26} ${AY - 18} L ${fx} ${AY} L ${fx + 26} ${AY + 18} M ${cx - 26} ${AY - 18} L ${cx} ${AY} L ${cx - 26} ${AY + 18} M ${fx} ${AY - 24} L ${fx} ${AY + 24}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: aO });
    out += lab(960, AY, 'ずっと てまえ', aO * (1 - prog(t, cueF(2, 0.45) - 0.3, 0.3)), { col: C.ink, size: 44 });
    out += lab(960, AY, 'やく 800メートル', prog(t, cueF(2, 0.45), 0.3), { col: C.red, size: 48 });
    // きめかた
    const EY = 216;
    const eq = (a, b, c, o, cols) => {
      const sz = 42, ws = [a, b, c].map(s => tw(s, sz, 900) + 64), gap = 76, tot = ws[0] + ws[1] + ws[2] + gap * 2; let x = 960 - tot / 2, r = '';
      [a, b, c].forEach((s, i) => {
        r += `<rect x="${x}" y="${EY - 44}" width="${ws[i]}" height="88" rx="22" fill="#fff" stroke="${cols[i]}" stroke-width="5"/>` + ctext(x + ws[i] / 2, EY + 2, s, { size: sz, w: 900, fill: cols[i] });
        if (i < 2) r += ctext(x + ws[i] + gap / 2, EY + 2, i ? '＝' : '×', { size: 56, w: 900 });
        x += ws[i] + gap;
      });
      return g(r, { o });
    };
    out += eq('ならして おきたい じかん', 'いちばん はやい はやさ', 'てまえの ながさ', win(t, c1 + 0.3, c2 + 0.3, 0.3), [C.accent, C.blueUi, C.red]);
    out += eq('34びょう', 'びょうそく 23.6メートル', 'やく 800メートル', win(t, c2 + 0.5, c3 + 0.1, 0.3), [C.accent, C.blueUi, C.red]);
    out += lab(960, EY, 'はやい でんしゃは きゅうには とまれない', prog(t, c3 + 0.4, 0.3), { col: C.redUi, size: 48 });
    // なって いる じかん
    if (ring) out += g(ringClock(52, k, C.accent) + ctext(0, 92, Math.round(k * 34) + 'びょう', { size: 38, w: 900, fill: C.accent }), { x: 1806, y: 470, o: prog(t, tF, 0.3) });
    out += kidShow('B', t, 1810, 838, { s: 0.4, start: cue(4) - 0.9, n: 0, bubble: false });
    out += talkBubble('B', 1440, 812, 1770, 738, 44);
    return out;
  },
});

// 7. とまる でんしゃも とおりすぎる でんしゃも、おなじ ばしょで みつける → ゆっくりの でんしゃは ながく なる
SCENES.push({
  id: 'slow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), fx = 330, cx = 1380, w = 380, ts = 0.72;
    let out = paperBg() + topBadge();
    const tS = c1 - 0.6;
    const lanes = [[400, RC.trainG, 3.0, 'とおりすぎる でんしゃ（はやい）', 'みじかい', C.accent], [700, RC.trainB, 8.2, 'えきに とまる でんしゃ（ゆっくり）', 'ながい', '#d4612a']];
    out += `<line x1="${fx}" y1="236" x2="${fx}" y2="752" stroke="${C.red}" stroke-width="6" stroke-dasharray="16 12"/>`;
    out += lab(fx + 190, 782, 'おなじ ばしょで みつける', prog(t, c0 + 0.5, 0.3), { col: C.red, size: 42 });
    lanes.forEach(([y, col, dur, name, word, ccol], i) => {
      const v = (cx - 40 - fx) / dur, front = fx + v * (t - tS), k = clamp((front - fx) / (cx - 40 - fx)), tail = front - w * ts;
      const ring = front >= fx && tail < cx + 60 ? 1 : 0;
      out += trackSide(-10, 1930, y);
      out += g(xing(t, { on: ring }), { x: cx, y: y + 6, s: 0.36 });
      if (front > -40 && tail < 1960) out += g(trainSide(col, { w }), { x: front - w * ts / 2, y: y - 2, s: ts });
      out += g(ctext(0, 0, name, { size: 40, w: 900, fill: mix(col, '#000000', 0.25) }), { x: 860, y: y - 196, o: prog(t, c0 + 1.0 + i * 0.6, 0.3) });
      out += g(ringClock(46, k, ccol), { x: 1780, y: y - 196, o: prog(t, tS - 0.4, 0.3) });
      out += lab(1610, y - 196, word, k >= 1 ? prog(t, tS + dur, 0.3) : 0, { col: ccol, size: 42 });
    });
    return out;
  },
});

// 8. さびや おちばで、あいずが つたわりにくい ことが ある → ブレーキを かけて てまえで とめる しくみ
SCENES.push({
  id: 'rust',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), { yA, yB, SX, EX } = TV;
    let out = paperBg();
    const aO = 1 - prog(t, c2 - 0.5, 0.5);
    if (aO > 0) {
      let a = trackTop(-20, 1940, yA, yB) + srcBox(SX, yA, yB) + endWire(EX, yA, yB);
      const WX = 900, dirt = prog(t, c1 - 0.2, 0.6);
      // さび と おちば
      [[-140, 0], [-60, 1], [10, 0], [90, 1], [170, 0], [-200, 1], [240, 1]].forEach(([dx, r], i) => {
        const o = dirt * clamp(prog(t, c1 - 0.2 + i * 0.12, 0.3));
        a += `<ellipse cx="${WX + dx}" cy="${(r ? yB : yA) + (i % 2 ? 3 : -3)}" rx="${38 + (i % 3) * 8}" ry="12" fill="${RC.rust}" opacity="${f2(0.85 * o)}"/>`;
      });
      [[-90, yA - 6, 20], [40, yA + 4, -30], [-20, yB + 2, 50], [120, yB - 6, -10], [200, yA, 70], [-170, yB + 6, 10]].forEach(([dx, y, r], i) => { a += g(leaf(r, i % 2 ? '#d9a13a' : '#c9772b'), { x: WX + dx, y: y + (1 - eo(prog(t, cueF(1, 0.45) + i * 0.15, 0.6))) * -260, s: 1.5, o: prog(t, cueF(1, 0.45) + i * 0.15, 0.3) }); });
      // でんき：しゃりんが のっても、ちかみちが できず、ぐるっと まわった まま
      a += flowDots(t, loopPts(), { o: 1 });
      a += g(axleTop(yA, yB), { x: WX, o: prog(t, c0 + 0.3, 0.4) });
      a += `<line x1="${WX}" y1="${yA + 30}" x2="${WX}" y2="${yB - 30}" stroke="${RC.short}" stroke-width="12" stroke-dasharray="16 16" opacity="${f2(prog(t, cueF(0, 0.5), 0.3))}"/>`;
      a += g(cross(0, 0, 0.6), { x: WX, y: (yA + yB) / 2, o: prog(t, cueF(0, 0.62), 0.25), s: lerp(1.5, 1, eo(prog(t, cueF(0, 0.62), 0.3))) });
      out += g(a, { o: aO });
      out += lab(960, 220, 'うまく ふれないと、ちかみちが できない', aO * win(t, cueF(0, 0.5), c1 - 0.1, 0.3), { col: C.redUi, size: 46 });
      out += tag(WX - 140, yA, WX - 330, 230, 'さび', aO * prog(t, c1 + 0.9, 0.3), { col: RC.rust, size: 48 });
      out += tag(WX + 120, yB - 6, WX + 380, 740, 'おちば', aO * prog(t, cueF(1, 0.55), 0.3), { col: '#a8641a', size: 48 });
      out += lab(960, 750, 'あいずが つたわりにくい ことが ある', aO * prog(t, cueF(1, 0.72), 0.3) * 0, { col: C.redUi, size: 44 });
      out += g(xing(t, { on: 0 }), { x: 1760, y: 300, s: 0.5, o: aO });
      out += g(text(0, 0, '？', { size: 100, w: 900, fill: C.ochre }), { x: 1620, y: 170, o: aO * prog(t, cueF(1, 0.72), 0.3) });
    }
    // そのときは：ブレーキを かけて、ふみきりの てまえで とめる
    const bO = prog(t, c2 - 0.2, 0.5);
    if (bO > 0) {
      const y = 620, w = 460, dx = 640, sx = 1290, cx = 1560;
      let b = trackSide(-10, 1930, y);
      b += g(xing(t, { on: 0 }), { x: cx, y: y + 8, s: 0.6 }) + g(ctext(0, 0, 'なって いない', { size: 40, w: 900, fill: C.muted }), { x: cx + 30, y: y + 100 });
      // せんろわきの そうち
      b += `<rect x="${dx - 34}" y="${y + 14}" width="68" height="22" rx="6" fill="${RC.yel}" stroke="${C.ink}" stroke-width="4"/>`;
      b += lab(dx, y + 100, 'せんろわきの そうち', prog(t, c2 + 0.6, 0.3), { col: C.ink, size: 38 });
      // でんしゃ：そうちを とおると ブレーキが かかって、ふみきりの てまえで とまる（みぎむきに すすむ）
      const t0 = c2 + 0.3, tB = t0 + 1.7, v = (dx + 100) / 1.7, T2 = 2 * (sx - dx) / v;
      const u = clamp((t - tB) / T2), front = t < tB ? -100 + v * (t - t0) : dx + (sx - dx) * (2 * u - u * u);
      if (front > -40) b += g(trainSide(RC.trainG, { w }), { x: front - w / 2, y: y - 2 });
      b += burst(dx + 120, 300, 'ブレーキ！', t, tB + 0.1, { col: C.red, size: 64, end: tB + T2 + 1.2, shake: 2 * (1 - u) });
      b += lab(sx - 40, 300, 'ふみきりの てまえで とまる', prog(t, tB + T2 + 1.0, 0.3), { col: C.accent, size: 46 });
      out += g(b, { o: bO });
    }
    out += topBadge();
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const cs = [1, 2, 3, 4, 5].map(k => cue(k));
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cs[0] - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[2][1], CX = 960, CY = 420, NX = -560;
      let a = pop(card(1340, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1060, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['2ほんの レールに でんき', C.blueUi], ['しゃりんと しゃじくが つなぐ', RC.wheelD], ['ちかみちが あいず', RC.sound]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cs[0] - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, cs[0] - 0.2, 400, 196);
      const cnt = ringClock(38, ((((t - cs[0]) / 6) % 1) + 1) % 1, C.accent);
      const two = g(trainSide(RC.trainG, { w: 300 }), { x: -6, y: -2, s: 0.26 }) + g(trainSide(RC.trainB, { w: 300 }), { x: -6, y: 46, s: 0.26 });
      const btn = `<rect x="-40" y="-40" width="80" height="80" rx="14" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle r="24" fill="${C.red}"/>`;
      const items = [
        [cnt, 'はなれた ほどうで、なりはじめてから かぞえる', C.ink],
        [two, 'とまる でんしゃと とおりすぎる でんしゃを くらべる', C.ink],
        [warnIcon(0.85), 'なったら ぜったいに わたらない', C.red],
        [warnIcon(0.85), 'せんろや しゃだんきの うちがわに はいらない', C.red],
        [btn, 'こまったら ひじょうボタン（おとなが おす）', C.ink],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1160, 48, 900)));
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(108, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, cs[i], 230, 318 + i * 112);
      });
      b += g(text(0, 0, '（おとなと いっしょに）', { size: 34, w: 700, anchor: 'start', fill: C.muted }), { x: 1380, y: 320, o: prog(t, cs[0] + 0.5, 0.3) }) ;
      b += kidShow('K', t, 1720, 800, { s: 0.72, start: cs[0] + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「ふみきりは、どうして でんしゃが くると わかるの？」へ';
    out += g(text(0, 0, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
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
