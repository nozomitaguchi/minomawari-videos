// みのまわり図鑑 動画「いちごの つぶつぶ、ひとつぶ わったら なかには なにが あるの？」（いちご）
// 出どころ：everyday-trivia trivia/strawberry-seeds.md（絵の見本：assets/figures-strawberry.js、メモ：ideas/notes/strawberry-seeds.md）
// 色の約束：あかい ところ（花の だい）＝あか、そだつ 前＝きみどり、つぶ（ほんとうの み）＝きいろ、たね＝クリーム、めの あかちゃん＝みどり、
// へた・は＝こい みどり、かふん＝だいだい、「おおきく なれ」の あいず＝むらさき

const SB = {
  red: '#e8483a', redD: '#b02e26', flesh: '#fbd0c6', core: '#fff0ea', ach: '#f4cd52', achD: '#a8842a', wall: '#e9b93c', wallIn: '#fbe9b0',
  seed: '#f7edd2', seedD: '#b89f6c', emb: '#a9d48a', embD: '#5f9a55', leaf: '#3e9a5f', leafD: '#2a7448', green: '#d3e8b4', greenD: '#7fae6a',
  ovary: '#c7e59a', petal: '#ffffff', petalD: '#d8d2c0', stamen: '#e9c24a', pollen: '#f09a3e', pollenD: '#b96a1e', sig: '#8f6fd0', sigD: '#6a4bb0',
  pink: '#fff1ee', table: '#f6ddd0', tableD: '#e3c1ae',
};
const PAPER = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const TAU = Math.PI * 2;
const f1 = v => (+v).toFixed(1);

// ---------- 道具 ----------
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 指し線つきのラベル（指す点が x, y。ラベルの まん中が bx, by）
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const sparkle = (x, y, r, o = 1, col = C.yellow) => o <= 0.01 ? '' : `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${col}" opacity="${clamp(o)}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const noSign = (r = 70) => `<circle r="${r}" fill="none" stroke="${C.red}" stroke-width="${r * 0.14}"/><line x1="${-r * 0.7}" y1="${-r * 0.7}" x2="${r * 0.7}" y2="${r * 0.7}" stroke="${C.red}" stroke-width="${r * 0.14}" stroke-linecap="round"/>`;
const stepArrow = (x1, x2, y, o) => g(arrow2(x1, y, x2, y, C.ochre, 12), { o });
const zoomLines = (x, y, cx, cy, R, o) => g(`<line x1="${x}" y1="${y}" x2="${cx - R * 0.5}" y2="${cy - R * 0.9}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/><line x1="${x}" y1="${y}" x2="${cx - R * 0.5}" y2="${cy + R * 0.9}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="12 12"/>`, { o: o * 0.9 });

// ---------- いちごの道具 ----------
// いちごの かたち。まん中が (0,0)、たての はんけいが s。
const bD = (s, sx = 1, sy = 1) => {
  const P = (x, y) => `${f1(x * s * sx)} ${f1(y * s * sy)}`;
  return `M ${P(0, -0.87)} C ${P(0.46, -0.99)} ${P(0.97, -0.86)} ${P(0.96, -0.3)} C ${P(0.94, 0.3)} ${P(0.42, 0.84)} ${P(0, 1)} C ${P(-0.42, 0.84)} ${P(-0.94, 0.3)} ${P(-0.96, -0.3)} C ${P(-0.97, -0.86)} ${P(-0.46, -0.99)} ${P(0, -0.87)} Z`;
};
const bHalf = y => (y < -0.3 ? 0.86 : 0.92 * Math.pow(Math.max(0, 1 - (y + 0.3) / 1.3), 0.75));
// つぶの ならぶ ばしょ（-1〜1 の 座標）
const SPOTS = {};
function bSpots(rows = 10, dens = 7) {
  const key = rows + '_' + dens; if (SPOTS[key]) return SPOTS[key];
  const out = [];
  for (let i = 0; i < rows; i++) {
    const y = -0.62 + i * (1.36 / (rows - 1)), hw = bHalf(y) * 0.8;
    let n = Math.max(1, Math.round(hw * dens)); if (i % 2 && n > 1) n -= 1;
    for (let j = 0; j < n; j++) out.push([-hw + 2 * hw * (j + 0.5) / n, y]);
  }
  return (SPOTS[key] = out);
}
// つぶ 1つ（いちごの 上の 小さい つぶ）
const ach1 = (x, y, r, rot = 0, { col = SB.ach, colD = SB.achD, dim = 1, glow = 0 } = {}) =>
  (glow > 0 ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 1.9)}" fill="${SB.sig}" opacity="${f1(0.5 * glow)}"/>` : '') +
  (dim ? `<ellipse cx="${f1(x)}" cy="${f1(y + r * 0.2)}" rx="${f1(r * 1.2)}" ry="${f1(r * 1.5)}" fill="#000" opacity="0.09"/>` : '') +
  `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 0.68)}" ry="${f1(r)}" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})" fill="${col}" stroke="${colD}" stroke-width="${f1(Math.max(1.2, r * 0.18))}"/>`;
// へた（上の みどりの は）と、みじかい くき。いちごの 上の はしが (0,0)
function calyx(s, { stem = 1 } = {}) {
  let o = stem ? `<path d="M 0 ${f1(-s * 0.02)} Q ${f1(s * 0.02)} ${f1(-s * 0.2)} ${f1(s * 0.07)} ${f1(-s * 0.32)}" fill="none" stroke="${SB.leafD}" stroke-width="${f1(Math.max(4, s * 0.075))}" stroke-linecap="round"/>` : '';
  [[172, 0.56], [8, 0.56], [140, 0.5], [40, 0.5], [90, 0.34]].forEach(([a, lk]) => {
    const L = s * lk, W = s * 0.13;
    o += `<path d="M 0 0 Q ${f1(L * 0.45)} ${f1(-W)} ${f1(L)} 0 Q ${f1(L * 0.45)} ${f1(W)} 0 0 Z" transform="rotate(${a})" fill="${SB.leaf}" stroke="${SB.leafD}" stroke-width="${f1(Math.max(2, s * 0.018))}" stroke-linejoin="round"/>`;
  });
  return o + `<circle r="${f1(s * 0.07)}" fill="${SB.leaf}" stroke="${SB.leafD}" stroke-width="${f1(Math.max(2, s * 0.018))}"/>`;
}
// そだつ とちゅうの 色：きみどり → 白っぽい → あか
const ripeCol = k => (k < 0.5 ? mix(SB.green, '#f9ead8', k * 2) : mix('#f9ead8', SB.red, k * 2 - 1));
// いちご まるごと。まん中が (0,0)。
//   ripe：0＝きみどり〜1＝あか、ach：つぶを かくか、keep(x, y, i)：のこす つぶ、hi(i)：つぶを 大きく 見せる 0〜1、glow(i)：むらさきの 光 0〜1
function berry(s, { ripe = 1, ach = 1, keep = null, sx = 1, sy = 1, cal = 1, rows = 10, dens = 7, hi = null, glow = null, ar = null, achCol = SB.ach, stem = 1 } = {}) {
  const fill = ripeCol(ripe), line = ripe < 0.5 ? mix(SB.greenD, '#d9a08a', ripe * 2) : mix('#d9a08a', SB.redD, ripe * 2 - 1);
  let o = `<path d="${bD(s, sx, sy)}" fill="${fill}" stroke="${line}" stroke-width="${f1(Math.max(2.5, s * 0.022))}" stroke-linejoin="round"/>`;
  o += `<path d="M ${f1(-0.64 * s * sx)} ${f1(-0.44 * s * sy)} Q ${f1(-0.68 * s * sx)} ${f1(-0.05 * s * sy)} ${f1(-0.44 * s * sx)} ${f1(0.3 * s * sy)}" fill="none" stroke="#fff" stroke-width="${f1(s * 0.06)}" stroke-linecap="round" opacity="0.26"/>`;
  if (ach > 0) {
    const r = ar || Math.max(2.6, s * 0.052);
    bSpots(rows, dens).forEach(([x, y], i) => {
      if (keep && !keep(x, y, i)) return;
      const h = hi ? hi(i, x, y) : 0;
      o += ach1(x * s * sx, y * s * sy, r * (1 + 0.6 * h), x * 26, { col: achCol, glow: glow ? glow(i, x, y) : 0 });
    });
  }
  if (cal > 0) o += `<g transform="translate(0 ${f1(-0.88 * s * sy)})">${calyx(s * Math.min(1, (sx + 1) / 2), { stem })}</g>`;
  return o;
}
// たてに 切った いちご。つぶは 赤い ところの そとがわの ふちに ならぶ
function cutBerry(s, { hi = 0 } = {}) {
  let o = `<path d="${bD(s)}" fill="${SB.flesh}" stroke="${SB.red}" stroke-width="${f1(Math.max(5, s * 0.075))}" stroke-linejoin="round"/>`;
  o += `<path d="M 0 ${f1(-s * 0.66)} C ${f1(s * 0.34)} ${f1(-s * 0.48)} ${f1(s * 0.24)} ${f1(s * 0.4)} 0 ${f1(s * 0.7)} C ${f1(-s * 0.24)} ${f1(s * 0.4)} ${f1(-s * 0.34)} ${f1(-s * 0.48)} 0 ${f1(-s * 0.66)} Z" fill="${SB.core}"/>`;
  for (let i = 0; i <= 9; i++) {
    const y = -0.6 + i * 0.158, hw = bHalf(y) * (y < -0.3 ? 1.09 : 1.0);
    [-1, 1].forEach(sd => {
      const x = sd * hw * s, yy = y * s;
      o += `<line x1="${f1(x * 0.3)}" y1="${f1(yy * 0.75)}" x2="${f1(x * 0.94)}" y2="${f1(yy)}" stroke="#fff" stroke-width="${f1(Math.max(1.5, s * 0.012))}" opacity="0.7"/>`;
      if (hi > 0) o += `<circle cx="${f1(x)}" cy="${f1(yy)}" r="${f1(s * 0.09)}" fill="${C.yellow}" opacity="${f1(0.6 * hi)}"/>`;
      o += ach1(x, yy, Math.max(3, s * 0.055), sd * 72, { dim: 0 });
    });
  }
  return o + `<g transform="translate(0 ${f1(-0.88 * s)})">${calyx(s)}</g>`;
}
// 大きく した つぶ。まん中が (0,0)、たての はんけいが r。
//   open：0＝そとから 見た つぶ → 1＝わった 中（そとの かたい かわ → たね → めの あかちゃん）。ふたは 左下へ はずれる
const achD = r => { const x = r * 0.7; return `M 0 ${f1(-r)} C ${f1(x * 0.9)} ${f1(-r * 0.92)} ${f1(x * 1.06)} ${f1(-r * 0.2)} ${f1(x)} ${f1(r * 0.2)} C ${f1(x * 0.95)} ${f1(r * 0.76)} ${f1(x * 0.5)} ${f1(r)} 0 ${f1(r)} C ${f1(-x * 0.5)} ${f1(r)} ${f1(-x * 0.95)} ${f1(r * 0.76)} ${f1(-x)} ${f1(r * 0.2)} C ${f1(-x * 1.06)} ${f1(-r * 0.2)} ${f1(-x * 0.9)} ${f1(-r * 0.92)} 0 ${f1(-r)} Z`; };
const achClosed = r => `<path d="${achD(r)}" fill="${SB.ach}" stroke="${SB.achD}" stroke-width="${f1(Math.max(2, r * 0.05))}" stroke-linejoin="round"/>` +
  `<path d="M ${f1(-r * 0.4)} ${f1(-r * 0.5)} Q ${f1(-r * 0.52)} ${f1(-r * 0.1)} ${f1(-r * 0.4)} ${f1(r * 0.3)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.07)}" stroke-linecap="round" opacity="0.55"/>`;
function achBig(r, { open = 0, seedHi = 0, emb = 0, crack = 0, lid = 1 } = {}) {
  if (open <= 0) {
    return achClosed(r) + (crack > 0 ? `<path d="M ${f1(r * 0.04)} ${f1(-r * 0.96)} L ${f1(-r * 0.1)} ${f1(-r * 0.5)} L ${f1(r * 0.12)} ${f1(-r * 0.2)} L ${f1(-r * 0.08)} ${f1(r * 0.2)} L ${f1(r * 0.1)} ${f1(r * 0.56)} L ${f1(-r * 0.02)} ${f1(r * 0.96)}" fill="none" stroke="${SB.achD}" stroke-width="${f1(r * 0.035)}" stroke-linejoin="round" stroke-linecap="round" pathLength="1" stroke-dasharray="${f1(crack)} 2"/>` : '');
  }
  const sw = Math.max(2, r * 0.03);
  let o = `<path d="${achD(r)}" fill="${SB.wall}" stroke="${SB.achD}" stroke-width="${f1(sw * 1.4)}" stroke-linejoin="round"/>`;
  o += `<g transform="translate(0 ${f1(r * 0.02)}) scale(0.8)"><path d="${achD(r)}" fill="${SB.wallIn}" stroke="${SB.achD}" stroke-width="${f1(sw)}" opacity="0.9"/></g>`;
  if (seedHi > 0) o += `<g transform="translate(0 ${f1(r * 0.03)}) scale(0.78)"><path d="${achD(r)}" fill="${C.yellow}" opacity="${f1(0.75 * seedHi)}" filter="url(#soft)"/></g>`;
  o += `<g transform="translate(0 ${f1(r * 0.03)}) scale(0.66)"><path d="${achD(r)}" fill="${SB.seed}" stroke="${SB.seedD}" stroke-width="${f1(sw * 1.6)}" stroke-linejoin="round"/></g>`;
  if (emb > 0) o += g(`<path d="M 0 ${f1(-r * 0.2)} C ${f1(r * 0.2)} ${f1(-r * 0.16)} ${f1(r * 0.2)} ${f1(r * 0.14)} 0 ${f1(r * 0.22)} C ${f1(-r * 0.2)} ${f1(r * 0.14)} ${f1(-r * 0.2)} ${f1(-r * 0.16)} 0 ${f1(-r * 0.2)} Z" fill="${SB.emb}" stroke="${SB.embD}" stroke-width="${f1(sw * 1.3)}" stroke-linejoin="round"/>`, { x: 0, y: r * 0.3, o: emb, s: lerp(0.6, 1, eo(emb)) });
  if (lid > 0) {
    const k = eo(open);
    o += `<g transform="translate(${f1(-r * 1.8 * k)} ${f1(r * 0.36 * k)}) rotate(${f1(-30 * k)})" opacity="${f1(lerp(1, 0.96, k))}">${achClosed(r)}<path d="${achD(r)}" fill="#000" opacity="${f1(0.06 * k)}"/></g>`;
  }
  return o;
}
// いちごの 花（上から）。まん中に 台と めしべ、まわりに おしべ、白い 花びら 5まい
function flowerTop(r, t = 0) {
  let o = '';
  for (let i = 0; i < 5; i++) o += `<path d="M 0 0 Q ${f1(r * 0.5)} ${f1(-r * 0.2)} ${f1(r * 1.0)} 0 Q ${f1(r * 0.5)} ${f1(r * 0.2)} 0 0 Z" transform="rotate(${-54 + i * 72})" fill="${SB.leaf}" stroke="${SB.leafD}" stroke-width="3"/>`;
  for (let i = 0; i < 5; i++) {
    const a = (-90 + i * 72) * Math.PI / 180;
    o += `<circle cx="${f1(Math.cos(a) * r * 0.6)}" cy="${f1(Math.sin(a) * r * 0.6)}" r="${f1(r * 0.43)}" fill="${SB.petal}" stroke="${SB.petalD}" stroke-width="4"/>`;
  }
  for (let i = 0; i < 20; i++) {
    const a = i * TAU / 20 + 0.1, c = Math.cos(a), s = Math.sin(a);
    o += `<line x1="${f1(c * r * 0.26)}" y1="${f1(s * r * 0.26)}" x2="${f1(c * r * 0.41)}" y2="${f1(s * r * 0.41)}" stroke="${SB.stamen}" stroke-width="${f1(r * 0.022)}"/><ellipse cx="${f1(c * r * 0.43)}" cy="${f1(s * r * 0.43)}" rx="${f1(r * 0.04)}" ry="${f1(r * 0.028)}" transform="rotate(${f1(a * 57.3)} ${f1(c * r * 0.43)} ${f1(s * r * 0.43)})" fill="${SB.stamen}" stroke="${SB.achD}" stroke-width="1.5"/>`;
  }
  o += `<circle r="${f1(r * 0.27)}" fill="#d9eaa0" stroke="${SB.greenD}" stroke-width="4"/>`;
  for (let k = 0; k < 5; k++) {
    const rr = r * (0.0 + k * 0.055), n = k === 0 ? 1 : k * 6;
    for (let j = 0; j < n; j++) { const a = j * TAU / n + k * 0.4; o += `<circle cx="${f1(Math.cos(a) * rr)}" cy="${f1(Math.sin(a) * rr)}" r="${f1(r * 0.02)}" fill="${SB.greenD}"/>`; }
  }
  return o;
}
// めしべ 1ぽん（よこから）。ねもとの ふくらみの まん中が (0,0)。h：高さ。k：0＝めしべ → 1＝つぶ
const pistilTip = (h, k = 0) => { const oh = lerp(0.2, 0.36, k) * h, sl = lerp(1, 0.3, k); return [h * 0.05 * sl, -oh * 0.9 - h * 0.62 * sl]; };
function pistil(h, k = 0, { hi = 0 } = {}) {
  const ow = lerp(0.15, 0.25, k) * h, oh = lerp(0.2, 0.36, k) * h, sl = lerp(1, 0.3, k);
  const col = mix(SB.ovary, SB.ach, k), colD = mix(SB.greenD, SB.achD, k), sc = mix('#9cc46a', '#a88a5a', k);
  const [tx, ty] = pistilTip(h, k), y0 = -oh * 0.9;
  let o = `<path d="M 0 ${f1(y0)} Q ${f1(h * 0.14 * sl)} ${f1((y0 + ty) / 2)} ${f1(tx)} ${f1(ty)}" fill="none" stroke="${sc}" stroke-width="${f1(h * lerp(0.05, 0.03, k))}" stroke-linecap="round"/>`;
  o += `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="${f1(h * lerp(0.06, 0.03, k))}" fill="${mix('#eef6b8', '#a88a5a', k)}" stroke="${sc}" stroke-width="${f1(h * 0.015)}"/>`;
  if (hi > 0) o += `<ellipse rx="${f1(ow * 1.5)}" ry="${f1(oh * 1.4)}" fill="${C.yellow}" opacity="${f1(0.6 * hi)}" filter="url(#soft)"/>`;
  o += `<ellipse rx="${f1(ow)}" ry="${f1(oh)}" fill="${col}" stroke="${colD}" stroke-width="${f1(Math.max(2, h * 0.02))}"/>`;
  o += `<path d="M ${f1(-ow * 0.5)} ${f1(-oh * 0.45)} Q ${f1(-ow * 0.66)} 0 ${f1(-ow * 0.5)} ${f1(oh * 0.4)}" fill="none" stroke="#fff" stroke-width="${f1(h * 0.022)}" stroke-linecap="round" opacity="0.5"/>`;
  return o;
}
// 花の まん中を よこから 大きく 見た ところ（まるい まど）。みどりの 台の 上に、めしべが ならぶ
function domeSide(R, t = 0) {
  const rx = R * 0.72, ry = R * 1.0, cy = R * 0.5;
  let o = `<clipPath id="dmc"><circle r="${R}"/></clipPath><circle r="${R + 20}" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#dmc)"><rect x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" fill="#f6fbef"/>`;
  // 花びらと おしべ（うしろ）
  [-1, 1].forEach(sd => {
    o += `<ellipse cx="${f1(sd * R * 0.92)}" cy="${f1(R * 0.52)}" rx="${f1(R * 0.52)}" ry="${f1(R * 0.2)}" transform="rotate(${-sd * 22} ${f1(sd * R * 0.92)} ${f1(R * 0.52)})" fill="${SB.petal}" stroke="${SB.petalD}" stroke-width="4"/>`;
    for (let i = 0; i < 3; i++) {
      const x0 = sd * R * (0.6 + i * 0.07), x1 = sd * R * (0.72 + i * 0.1), y1 = R * (0.22 + i * 0.12);
      o += `<line x1="${f1(x0)}" y1="${f1(R * 0.8)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${SB.stamen}" stroke-width="5" stroke-linecap="round"/><ellipse cx="${f1(x1)}" cy="${f1(y1)}" rx="${f1(R * 0.045)}" ry="${f1(R * 0.03)}" fill="${SB.stamen}" stroke="${SB.achD}" stroke-width="2"/>`;
    }
  });
  o += `<ellipse cx="0" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#d9eaa0" stroke="${SB.greenD}" stroke-width="5"/>`;
  // めしべ（そとの 列から うちへ）
  for (let k = 5; k >= 0; k--) {
    const rho = k / 5, n = k === 0 ? 1 : 2 + k * 3;
    for (let j = 0; j < n; j++) {
      const phi = k === 0 ? Math.PI / 2 : Math.PI * (j + 0.5) / n, c = Math.cos(phi), s = Math.sin(phi);
      const x = rho * rx * c, y = cy - ry * (0.42 + 0.58 * rho * s) + (1 - rho) * ry * 0.16;
      const L = R * 0.2 * (0.35 + 0.65 * rho), sway = Math.sin(t * 1.6 + j + k) * 0.05;
      const dx = Math.cos(phi + sway) * rho, dy = -(0.5 + 0.5 * s * rho);
      const m = Math.hypot(dx, dy) || 1, ex = x + dx / m * L, ey = y + dy / m * L;
      o += `<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(ex)}" y2="${f1(ey)}" stroke="#9cc46a" stroke-width="${f1(R * 0.018)}" stroke-linecap="round"/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="${f1(R * 0.024)}" fill="#eef6b8" stroke="#9cc46a" stroke-width="1.5"/>`;
      o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(R * 0.044)}" ry="${f1(R * 0.06)}" transform="rotate(${f1(90 - phi * 57.3)} ${f1(x)} ${f1(y)})" fill="${SB.ovary}" stroke="${SB.greenD}" stroke-width="2"/>`;
    }
  }
  return o + `</g><circle r="${R}" fill="none" stroke="${C.ochre}" stroke-width="6"/>`;
}
const S0G = 116;
// 花の 台が いちごに そだつ ようす。へたの つけねが (0,0)。k：0＝花の まん中（上むきの みどりの 台と めしべ）→ 1＝赤い いちご
//   sig：むらさきの あいず 0〜1。かえす もの：{ svg, s（はんけい）, rot }
function growBerry(k, t = 0, { sig = 0, glow = 0 } = {}) {
  const s = lerp(S0G, 212, k), ripe = clamp((k - 0.6) / 0.36), sx = lerp(0.82, 1, clamp(k / 0.5)), sy = lerp(0.74, 1, clamp(k / 0.5));
  const rot = lerp(180, 0, eio(clamp((k - 0.04) / 0.3)));
  const pO = clamp(1 - k / 0.16), stO = clamp(1 - k / 0.3), aCol = mix(SB.ovary, SB.ach, clamp(k / 0.34));
  let o = '';
  // 花びら（うしろ）
  if (pO > 0) [-78, -44, 44, 78].forEach((a, i) => {
    o += `<g transform="rotate(${a + (1 - pO) * Math.sign(a) * 30}) translate(0 ${f1((1 - pO) * 40)})" opacity="${f1(pO)}"><ellipse cx="0" cy="${f1(s * 0.9)}" rx="${f1(s * 0.5)}" ry="${f1(s * 0.9)}" fill="${SB.petal}" stroke="${SB.petalD}" stroke-width="4"/></g>`;
  });
  let b = '';
  // めしべの 先（つぶから 出る ほそい 糸）
  const sp = bSpots(), cyB = 0.88 * s * sy;
  if (stO > 0) sp.forEach(([x, y]) => {
    const px = x * s * sx, py = y * s * sy, m = Math.hypot(x, y + 0.25) || 1, L = s * 0.2;
    b += `<line x1="${f1(px)}" y1="${f1(py)}" x2="${f1(px + x / m * L)}" y2="${f1(py + (y + 0.25) / m * L)}" stroke="#9cc46a" stroke-width="3" stroke-linecap="round" opacity="${f1(stO)}"/>`;
  });
  b += berry(s, { ripe, sx, sy, cal: 0, achCol: aCol, glow: glow > 0 ? () => glow : null });
  if (sig > 0) sp.forEach(([x, y], i) => {
    const ph = (t * 0.9 + i * 0.37) % 1;
    b += `<circle cx="${f1(x * s * sx)}" cy="${f1(y * s * sy)}" r="${f1(s * (0.04 + 0.16 * ph))}" fill="none" stroke="${SB.sig}" stroke-width="${f1(Math.max(2, s * 0.018))}" opacity="${f1(sig * (1 - ph))}"/>`;
  });
  o += `<g transform="translate(0 ${f1(cyB)})">${b}</g>` + calyx(s * lerp(0.86, 1, k));
  return { svg: `<g transform="rotate(${f1(rot)})">${o}</g>`, s, rot, sy, sx };
}
// ゆがんだ いちご（右下の つぶが うまく そだたず、そこが ふくらまない）
function bentBerry(s) {
  const P = (x, y) => `${f1(x * s)} ${f1(y * s)}`;
  const d = `M ${P(0, -0.87)} C ${P(0.46, -0.99)} ${P(0.97, -0.86)} ${P(0.96, -0.3)} C ${P(0.93, -0.06)} ${P(0.5, -0.02)} ${P(0.4, 0.24)} C ${P(0.32, 0.5)} ${P(0.3, 0.86)} ${P(-0.02, 1)} C ${P(-0.42, 0.84)} ${P(-0.94, 0.3)} ${P(-0.96, -0.3)} C ${P(-0.97, -0.86)} ${P(-0.46, -0.99)} ${P(0, -0.87)} Z`;
  let o = `<path d="${d}" fill="${SB.red}" stroke="${SB.redD}" stroke-width="${f1(Math.max(2.5, s * 0.022))}" stroke-linejoin="round"/>`;
  o += `<path d="M ${f1(-0.64 * s)} ${f1(-0.44 * s)} Q ${f1(-0.68 * s)} ${f1(-0.05 * s)} ${f1(-0.44 * s)} ${f1(0.3 * s)}" fill="none" stroke="#fff" stroke-width="${f1(s * 0.06)}" stroke-linecap="round" opacity="0.26"/>`;
  bSpots().forEach(([x, y]) => { if (x > 0.16 && y > -0.2) return; o += ach1(x * s, y * s, Math.max(2.6, s * 0.052), x * 26); });
  // そだたなかった つぶ（小さくて、つまって いる）
  [[0.5, -0.1], [0.62, -0.14], [0.74, -0.2], [0.4, 0.02], [0.52, 0.0], [0.34, 0.16], [0.3, 0.32], [0.24, 0.48], [0.2, 0.64], [0.4, 0.14], [0.14, 0.78]].forEach(([x, y], i) => {
    o += ach1(x * s, y * s, Math.max(2, s * 0.03), 20 + i * 9, { col: '#c9b98a', colD: '#8a7a4a', dim: 0 });
  });
  return o + `<g transform="translate(0 ${f1(-0.88 * s)})">${calyx(s)}</g>`;
}
const OPTS = [['①', 'ちいさな たねが ひとつ'], ['②', 'なにも ない。からっぽ'], ['③', 'あまい いちごの しる']];
const HK = bSpots().reduce((b, p, i, a) => (Math.hypot(p[0] - 0.36, p[1] + 0.12) < Math.hypot(a[b][0] - 0.36, a[b][1] + 0.12) ? i : b), 0);  // 大きく うつす つぶ

// 1. つかみ：いちごの そとがわの つぶつぶ。ひとつぶ わったら、中には 何が ある？
SCENES.push({
  id: 'hook',
  draw(t) {
    const CX = 900, CY = 462, S = 225;
    let out = `<rect width="1920" height="1080" fill="${SB.pink}"/><rect y="660" width="1920" height="420" fill="${SB.table}"/><rect y="660" width="1920" height="12" fill="${SB.tableD}" opacity="0.5"/>`;
    out += `<ellipse cx="${CX}" cy="720" rx="430" ry="84" fill="#fff" filter="url(#shadow)"/><ellipse cx="${CX}" cy="714" rx="350" ry="60" fill="none" stroke="#ece6e0" stroke-width="6"/>`;
    const d0 = cueE(0) - cue(0);
    const tw0 = prog(t, cue(0) + d0 * 0.4, 0.5) * (1 - prog(t, cue(2) - 0.2, 0.4));
    out += `<ellipse cx="${CX}" cy="716" rx="150" ry="20" fill="#000" opacity="0.1"/>`;
    out += pop(berry(S, { hi: i => tw0 * (0.5 + 0.5 * Math.sin(t * 6 - i * 0.9)) }), t, 0.3, CX, CY + Math.sin(t * 1.8) * 4);
    const [hx, hy] = bSpots()[HK], AX = CX + hx * S, AY = CY + hy * S;
    out += tag(CX - 0.42 * S, CY - 0.3 * S, 400, 190, 'つぶつぶ', prog(t, cue(0) + d0 * 0.45, 0.3) * (1 - prog(t, cue(2) - 0.2, 0.3)), { col: SB.achD, size: 48 });
    out += kidShow('B', t, 214, 846, { s: 0.56, start: 0.2, n: 0, bubble: false, look: [8, -3] });
    out += kidShow('S', t, 1716, 846, { s: 0.56, start: 0.4, n: 1, look: [-8, -3] });
    // 1つぶを 大きく うつす
    const ZX = 1440, ZY = 330, ZR = 196, zO = prog(t, cue(2) + 0.1, 0.4);
    if (zO > 0) {
      const d3 = cueE(3) - cue(3);
      out += `<circle cx="${AX}" cy="${AY}" r="${26 + Math.sin(t * 5) * 2}" fill="none" stroke="${C.ochre}" stroke-width="6" opacity="${zO}"/>`;
      out += zoomLines(AX + 22, AY, ZX, ZY, ZR, zO);
      const cutK = prog(t, cue(3) + d3 * 0.12, 0.7), qk = prog(t, cue(3) + d3 * 0.5, 0.3);
      let z = `<circle r="${ZR + 20}" fill="#fff" filter="url(#shadow)"/><circle r="${ZR}" fill="#fff8e6" stroke="${C.ochre}" stroke-width="6"/>` + g(achBig(140), { r: 12 });
      if (cutK > 0) z += `<line x1="${-150}" y1="-10" x2="${lerp(-150, 150, cutK)}" y2="${lerp(-10, 10, cutK)}" stroke="${C.red}" stroke-width="8" stroke-dasharray="18 12" stroke-linecap="round"/>`;
      z += g(text(0, 6, '？', { size: 170, w: 900, fill: '#fff', extra: `stroke="${SB.achD}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), { o: qk, s: Math.max(back(qk), 0.001) });
      out += pop(z, t, cue(2) + 0.2, ZX, ZY);
      out += lab(ZX, 86, 'たね…みたい？', prog(t, cue(2) + 0.7, 0.3) * (1 - prog(t, cue(3) - 0.1, 0.3)), { col: SB.achD, size: 44 });
      out += lab(ZX, 86, 'わったら、なかには？', prog(t, cue(3) + 0.2, 0.3), { col: C.redUi, size: 44 });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 210);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">いちごの <tspan fill="${SB.achD}">つぶつぶ</tspan>、</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="78" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ひとつぶ わったら <tspan fill="${SB.red}">なかには なにが</tspan> あるの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(berry(92), { x: -200, y: 0 }) + g(achBig(70), { x: 20, y: 6, r: 12 }) + text(210, 0, '？', { size: 130, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = PAPER + topBadge();
    const q = 'つぶを わったら、なかには なにが ある？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(achBig(86), { x: -40, y: 10, r: 12 }) + text(100, -50, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 250);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 500, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. つぶの 正体：たねでは なく、ひとつぶ ひとつぶが ほんとうの「み」。いちご 1こに なんびゃくも（とちおとめで へいきん およそ 450こ）
SCENES.push({
  id: 'real',
  draw(t) {
    let out = PAPER + topBadge();
    const CX = 440, CY = 470, S = 232;
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d4 = cueE(4) - cue(4);
    const hiK = prog(t, cue(1) + 0.2, 0.5) * (1 - prog(t, cue(2) + d2 * 0.2, 0.5));
    out += pop(berry(S, { hi: i => hiK * (0.5 + 0.5 * Math.sin(t * 6 - i * 0.9)) }), t, 0.2, CX, CY);
    const [hx, hy] = bSpots()[HK], AX = CX + hx * S, AY = CY + hy * S;
    // たね？ → ×
    const aO = prog(t, cue(0) + 0.3, 0.3) * (1 - prog(t, cue(1) - 0.1, 0.3)), xk = prog(t, cue(0) + d0 * 0.55, 0.3);
    out += tag(AX, AY, 1000, 250, 'たね？', aO, { col: C.muted, size: 56 });
    out += g(cross(1000, 250, 0.62), { o: xk * aO, s: 1 });
    // ほんとうの「み」
    const bO = prog(t, cue(1) + 0.1, 0.3) * (1 - prog(t, cue(2) - 0.1, 0.3));
    out += tag(AX, AY, 1010, 210, 'ほんとうの「み」', bO, { col: SB.redD, size: 56 });
    if (bO > 0) {
      let c = card(700, 330) + g(achBig(96), { x: -220, y: 0, r: 12 }) + text(-110, 0, '＝', { size: 90, w: 900, fill: C.muted });
      c += ctext(120, -44, 'つぶ 1つが', { size: 54, w: 900 }) + ctext(120, 44, 'み 1つ', { size: 66, w: 900, fill: SB.redD });
      out += g(pop(c, t, cue(1) + d1 * 0.35, 1240, 500), { o: bO });
    }
    // いちご 1こに、みが なんびゃくも（つぶを 30×15＝450こ ならべる）
    const cO = prog(t, cue(2) - 0.1, 0.3);
    if (cO > 0) {
      const GX = 900, GY = 236, CW = 22, COLS = 30, ROWS = 15;
      const n2 = Math.round(200 * eo(prog(t, cue(2) + d2 * 0.12, d2 * 0.75)));
      const k4 = prog(t, cue(4) + d4 * 0.35, d4 * 0.5), n = n2 + Math.round(250 * eo(k4));
      let gr = `<rect x="${GX - 26}" y="${GY - 26}" width="${COLS * CW + 30}" height="${ROWS * CW + 30}" rx="24" fill="#fff" filter="url(#shadow)"/>`;
      for (let i = 0; i < n; i++) {
        const x = GX + (i % COLS) * CW, y = GY + Math.floor(i / COLS) * CW;
        gr += `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="7.6" fill="${SB.ach}" stroke="${SB.achD}" stroke-width="1.6"/>`;
      }
      out += g(gr, { o: cO });
      out += lab(1220, 150, 'いちご 1こ ＝ なんびゃくもの み', cO * (1 - prog(t, cue(4) - 0.1, 0.3)), { col: SB.redD, size: 46 });
      out += lab(1220, 150, '「とちおとめ」と いう いちごでは…', prog(t, cue(4) + 0.2, 0.3), { col: SB.redD, size: 46 });
      out += pop(badge(`1こに へいきん およそ ${n}こ`, { fill: SB.redD, size: 50 }), t, cue(4) + d4 * 0.35, 1220, 636);
    }
    out += kidShow('B', t, 1740, 850, { s: 0.5, start: cue(3) - 0.9, n: 0, bubble: false, end: cue(4) + d4 * 0.3 });
    out += talkBubble('B', 1400, 700, 1690, 708, 44);
    return out;
  },
});

// 4. つぶを わると：かたい かわの 中に、小さな たねが ひとつ。たねの 中に、めの あかちゃん
SCENES.push({
  id: 'inside',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#fff6da"/>` + topBadge();
    const BX = 290, BY = 420, BS = 150, CX = 1080, CY = 450, R = 220;
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    out += pop(berry(BS), t, 0.2, BX, BY);
    const [hx, hy] = bSpots()[HK], AX = BX + hx * BS, AY = BY + hy * BS;
    const zO = prog(t, cue(0) + d0 * 0.3, 0.4);
    out += g(lensIcon(), { x: lerp(BX + 260, AX, eio(prog(t, cue(0) + 0.2, 0.9))), y: lerp(BY - 260, AY, eio(prog(t, cue(0) + 0.2, 0.9))), s: 0.62, o: prog(t, cue(0) + 0.1, 0.3) });
    out += zoomLines(AX + 50, AY, CX + 130, CY, R * 0.96, zO * (1 - prog(t, cue(1) - 0.2, 0.4)));
    const crack = prog(t, cue(0) + d0 * 0.68, 0.6), open = eio(prog(t, cueE(0) + 0.35, 0.8));
    if (zO > 0) {
      const shake = crack > 0 && open <= 0 ? Math.sin(t * 40) * 3 * prog(t, cue(0) + d0 * 0.68, 0.3) : 0;
      const seedHi = win(t, cue(1) + d1 * 0.45, cue(2) - 0.2, 0.4) * (0.7 + 0.3 * Math.sin(t * 6));
      const emb = prog(t, cue(2) + d2 * 0.25, 0.8);
      out += pop(`<ellipse cx="0" cy="${R + 26}" rx="${R * 0.62}" ry="18" fill="#000" opacity="0.08"/>` + g(achBig(R, { open, crack, seedHi, emb }), { x: shake }), t, cue(0) + d0 * 0.32, CX, CY);
      // パカッ
      const fl = win(t, cueE(0) + 0.35, cueE(0) + 1.1, 0.2);
      [[-250, -190, 30], [250, -210, 38], [290, 40, 26], [-300, 150, 22]].forEach(([x, y, r], i) => { out += sparkle(CX + x, CY + y, r, fl * (0.6 + 0.4 * Math.sin(t * 9 + i))); });
      out += lab(CX, 130, 'つぶを ひとつぶ、おおきく して…', zO * (1 - prog(t, cueE(0) + 0.2, 0.3)), { col: SB.achD, size: 44 });
      out += lab(CX, 130, 'パカッ！', win(t, cueE(0) + 0.35, cue(1) - 0.05, 0.2), { col: C.redUi, size: 54 });
    }
    // かたい かわ・たね・めの あかちゃん
    out += tag(CX + R * 0.6, CY - R * 0.42, 1560, 190, 'かたい かわ', prog(t, cue(1) + 0.3, 0.3), { col: SB.achD, size: 46 });
    out += tag(CX + R * 0.2, CY - R * 0.12, 1620, 400, 'たね', prog(t, cue(1) + d1 * 0.5, 0.3), { col: '#8a6f3a', size: 54 });
    out += pop(badge('たねは ひとつ', { fill: '#8a6f3a', size: 46 }), t, cue(1) + d1 * 0.75, 1620, 520, { end: cue(2) + d2 * 0.2 });
    out += tag(CX + R * 0.08, CY + R * 0.34, 1600, 650, 'めの あかちゃん', prog(t, cue(2) + d2 * 0.4, 0.3), { col: SB.embD, size: 46 });
    out += kidShow('K', t, 300, 850, { s: 0.95, start: 0.5, n: 0, bubble: false });
    return out;
  },
});

// 5. いちごの 花：まん中に めしべが なんびゃっぽんも。かふんが つくと、めしべ 1ぽんの ねもとが つぶ 1つに
SCENES.push({
  id: 'flower',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#eef6e6"/>` + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4), bO = prog(t, cue(2) - 0.2, 0.4);
    if (aO > 0) {
      const FX = 470, FY = 470, FR = 250, fst = cue(0) + d0 * 0.5;
      let a = '';
      // つぶは どこから？
      a += g(pop(g(achBig(120), { r: 12 }) + text(170, -60, '？', { size: 150, w: 900, fill: C.ochre }), t, 0.2, 960, 450), { o: 1 - prog(t, fst - 0.2, 0.3) });
      a += pop(`<g transform="rotate(${Math.sin(t * 1.2) * 2})">${flowerTop(FR, t)}</g>`, t, fst, FX, FY);
      a += lab(FX, 150, 'いちごの はな', prog(t, fst + 0.3, 0.3), { col: SB.leafD, size: 48 });
      const ZX = 1300, ZY = 450, ZR = 250, zO = prog(t, cue(1) + 0.1, 0.4);
      if (zO > 0) {
        a += `<circle cx="${FX}" cy="${FY}" r="${FR * 0.3}" fill="none" stroke="${C.ochre}" stroke-width="6" opacity="${zO}"/>`;
        a += zoomLines(FX + FR * 0.3, FY, ZX, ZY, ZR, zO);
        a += pop(domeSide(ZR, t), t, cue(1) + 0.2, ZX, ZY);
        a += tag(ZX + 4, ZY - ZR * 0.56, 1700, 170, 'めしべ', prog(t, cue(1) + d1 * 0.35, 0.3), { col: SB.embD, size: 48 });
        a += lab(ZX, 770, 'めしべが なんびゃっぽんも ならぶ', prog(t, cue(1) + d1 * 0.55, 0.3), { col: SB.embD, size: 44 });
      }
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      let b = lab(960, 160, 'かふんが つくと…', 1, { col: SB.pollenD, size: 48 });
      const X1 = 520, X2 = 1400, Y = 480, H = 260;
      // ① めしべ 1ぽんに かふんが つく
      const pk = prog(t, cue(2) + d2 * 0.08, d2 * 0.3);
      let c1 = card(560, 500) + g(pistil(H, 0, { hi: win(t, cue(2) + d2 * 0.42, cue(2) + d2 * 0.7, 0.3) }), { x: 0, y: 90 });
      const [tx, ty] = pistilTip(H, 0);
      for (let i = 0; i < 6; i++) {
        const k = eo(clamp(pk * 1.6 - i * 0.1)), bob = Math.sin(t * 4 + i) * 5 * (1 - k), a = i * TAU / 6;
        c1 += `<circle cx="${f1(lerp(-200 + i * 22, tx + Math.cos(a) * 13, k))}" cy="${f1(lerp(-190 + (i % 2) * 20, 90 + ty + Math.sin(a) * 13, k) + bob)}" r="9" fill="${SB.pollen}" stroke="${SB.pollenD}" stroke-width="2"/>`;
      }
      c1 += ctext(-140, -130, 'かふん', { size: 36, w: 900, fill: SB.pollenD });
      c1 += ctext(0, 208, 'めしべ 1ぽん', { size: 48, w: 900, fill: SB.embD });
      b += pop(c1, t, cue(2) - 0.1, X1, Y);
      b += tag(X1 + 30, Y + 96, X1 + 180, Y + 10, 'ねもと', prog(t, cue(2) + d2 * 0.42, 0.3), { col: SB.embD, size: 40 });
      // ② ねもとが つぶ 1つに
      const st2 = cue(2) + d2 * 0.55, mk = eio(prog(t, cue(2) + d2 * 0.6, d2 * 0.34));
      b += stepArrow(X1 + 310, X2 - 310, Y, prog(t, st2, 0.3));
      let c2 = card(560, 500) + g(pistil(H, mk), { x: 0, y: lerp(90, 50, mk) });
      [[-210, -150], [210, -170], [200, 60], [-200, 80]].forEach(([x, y], i) => { c2 += sparkle(x, y, 20 + (i % 2) * 8, clamp(mk * 2 - 1) * (0.6 + 0.4 * Math.sin(t * 6 + i))); });
      c2 += ctext(0, 208, 'つぶ 1つ', { size: 48, w: 900, fill: SB.achD });
      b += pop(c2, t, st2, X2, Y);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 赤くて あまい ところ：めしべを のせて いた「だい」が ふくらんだ もの。ふくらませるのは つぶの 中の たねが 出す「おおきく なれ」の あいず
SCENES.push({
  id: 'base',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#e6f3f6"/><circle cx="880" cy="470" r="430" fill="#f4fafb"/>` + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3);
    const PX = 880;
    // k の うごき：1（赤い いちご）→ 0（花の 台）→ 1（ふくらむ）→ 0.45（そだつ とちゅう）→ 1（あいずで ふくらむ）
    const r1 = eio(prog(t, cue(1) - 0.1, 0.9)), g1 = eio(prog(t, cue(1) + d1 * 0.5, d1 * 0.5));
    const r2 = eio(prog(t, cue(2) - 0.5, 0.8)), g2 = eio(prog(t, cue(3) + d3 * 0.48, d3 * 0.5));
    const k = t < cue(1) + d1 * 0.5 ? 1 - r1 : t < cue(2) - 0.5 ? g1 : t < cue(3) + d3 * 0.48 ? lerp(1, 0.45, r2) : lerp(0.45, 1, g2);
    const sig = prog(t, cue(3) + 0.3, 0.4) * (1 - prog(t, cueE(3) + 0.6, 0.6)), glow = win(t, cue(2) + 0.1, cue(3) + d3 * 0.5, 0.4) * (0.6 + 0.4 * Math.sin(t * 6));
    const G = growBerry(k, t, { sig, glow });
    const PY = lerp(600, 250, eio(k));
    out += `<g transform="translate(${PX} ${f1(PY)})">${G.svg}</g>`;
    // 1) 赤くて あまい ところは？
    const o0 = prog(t, cue(0) + 0.3, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3));
    out += tag(PX + 60, 480, 1400, 300, 'あかくて あまい ところ', o0, { col: SB.redD, size: 46 });
    out += g(text(0, 0, '？', { size: 200, w: 900, fill: '#fff', extra: `stroke="${SB.redD}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x: 1400, y: 500, o: prog(t, cue(0) + d0 * 0.5, 0.3) * (1 - prog(t, cue(1) - 0.2, 0.3)), s: Math.max(back(prog(t, cue(0) + d0 * 0.5, 0.4)), 0.001) });
    // 2) 花の 台 → ふくらむ
    const o1 = win(t, cue(1) + 0.9, cue(1) + d1 * 0.5 + 0.3, 0.3);
    out += tag(PX + 10, 600 - 72, 1400, 330, 'めしべを のせて いた「だい」', o1, { col: SB.embD, size: 44 });
    out += tag(PX - 50, 600 - 172, 400, 330, 'めしべ', o1, { col: SB.embD, size: 44 });
    out += lab(PX, 760, 'はなの まんなか', o1, { col: SB.leafD, size: 40 });
    out += lab(1420, 330, '「だい」が おおきく ふくらんだ！', prog(t, cue(1) + d1 * 0.86, 0.3) * (1 - prog(t, cue(2) - 0.6, 0.3)), { col: SB.redD, size: 44 });
    // 3) つぶの 中の たね → あいず
    const o2 = prog(t, cue(2) + 0.2, 0.3) * (1 - prog(t, cue(3) + d3 * 0.44, 0.3));
    const s45 = lerp(S0G, 212, 0.45), py45 = lerp(600, 250, eio(0.45)), [hx, hy] = bSpots()[HK];
    out += tag(PX + hx * s45, py45 + 0.88 * s45 + hy * s45, 1400, 300, 'つぶの なかの たね', o2, { col: SB.sigD, size: 46 });
    out += lab(1400, 580, '「おおきく なれ」の あいず', prog(t, cue(3) + 0.4, 0.3) * (1 - prog(t, cue(4) - 0.1, 0.3)), { col: SB.sigD, size: 44 });
    out += lab(1400, 250, 'ぷくーっ！', prog(t, cue(3) + d3 * 0.7, 0.3) * (1 - prog(t, cue(4) - 0.1, 0.3)), { col: SB.redD, size: 56 });
    out += kidShow('S', t, 1690, 850, { s: 0.56, start: cue(4) - 1.2, n: 0, side: 'left' });
    return out;
  },
});

// 7. むかしの じっけん：つぶを ぜんぶ とると 大きく ならない。1つだけ のこすと、その まわりだけ ふくらむ。だから、ゆがんだ いちごが できる
SCENES.push({
  id: 'test',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#f6f1e6"/>` + topBadge();
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
    const aO = 1 - prog(t, cue(4) - 0.5, 0.4), bO = prog(t, cue(4) - 0.2, 0.4);
    if (aO > 0) {
      let a = lab(960, 150, 'むかしの じっけん', prog(t, cue(0) + 0.3, 0.3) * (1 - prog(t, cue(2) - 0.1, 0.3)), { col: C.blueUi, size: 48 });
      a += lab(960, 150, 'なんにちか たつと…', prog(t, cue(2) + 0.2, 0.3), { col: C.blueUi, size: 48 });
      const XS = [390, 960, 1530], Y = 490, S0 = 100;
      const growK = eio(prog(t, cue(2) + d2 * 0.15, d2 * 0.75));
      // ① そのまま → 大きく なる
      let c1 = card(480, 520) + ctext(0, -208, 'そのまま', { size: 46, w: 900, fill: SB.leafD });
      c1 += g(berry(lerp(S0, 150, growK), { ripe: clamp(growK * 1.5 - 0.4) }), { y: lerp(-10, 14, growK) });
      c1 += g(ctext(0, 212, 'おおきく なった', { size: 44, w: 900, fill: SB.redD }), { o: prog(t, cue(2) + d2 * 0.75, 0.3) });
      a += pop(c1, t, cue(0) + d0 * 0.3, XS[0], Y);
      // ② つぶを ぜんぶ とる → 小さい まま
      let c2 = card(480, 520) + ctext(0, -208, 'つぶを ぜんぶ とる', { size: 46, w: 900, fill: C.redUi });
      c2 += g(berry(S0, { ripe: 0, ach: 0 }), { y: -10 });
      const sp = bSpots(), ar = Math.max(2.6, S0 * 0.052);
      sp.forEach(([x, y], i) => {
        const kk = clamp((t - (cue(1) + d1 * 0.3) - i * (d1 * 0.5 / sp.length)) / 0.7);
        if (kk >= 1) return;
        const dir = x >= 0 ? 1 : -1, px = x * S0 + dir * 150 * eo(kk) * (0.5 + rnd(i, 3) * 0.6), py = -10 + y * S0 - Math.sin(kk * Math.PI) * 60 + kk * kk * 150;
        c2 += g(ach1(0, 0, ar * (1 + kk), 0, { dim: kk <= 0 }), { x: px, y: py, o: 1 - kk * kk, r: kk * 200 * dir });
      });
      c2 += g(ctext(0, 212, 'おおきく ならない', { size: 44, w: 900, fill: C.redUi }), { o: prog(t, cue(2) + d2 * 0.55, 0.3) });
      a += pop(c2, t, cue(0) + d0 * 0.55, XS[1], Y);
      // ③ 1つだけ のこす → そこだけ ふくらむ
      const st3 = cue(3) - 0.2, bump = eio(prog(t, cue(3) + d3 * 0.5, d3 * 0.4));
      let c3 = card(480, 520) + ctext(0, -208, '1つだけ のこす', { size: 46, w: 900, fill: SB.achD });
      const bx = 0.6 * S0, by = -10 + 0.05 * S0, br = S0 * 0.46 * bump, bcol = mix(SB.green, '#eaf5c9', bump), sw = Math.max(2.5, S0 * 0.022);
      if (bump > 0) c3 += `<circle cx="${f1(bx + S0 * 0.24 * bump)}" cy="${f1(by)}" r="${f1(br)}" fill="${bcol}" stroke="${SB.greenD}" stroke-width="${sw}"/>`;
      c3 += g(berry(S0, { ripe: 0, ach: 0 }), { y: -10 });
      if (bump > 0) c3 += `<circle cx="${f1(bx + S0 * 0.24 * bump)}" cy="${f1(by)}" r="${f1(Math.max(0, br - sw * 0.6))}" fill="${bcol}"/>`;
      const rem = prog(t, cue(3) + 0.3, 0.6);
      sp.forEach(([x, y], i) => {
        if (i === HK || rem >= 1) return;
        c3 += g(ach1(0, 0, ar, 0, { dim: 0 }), { x: x * S0 + (x >= 0 ? 1 : -1) * 120 * eo(rem) * (0.5 + rnd(i, 3) * 0.6), y: -10 + y * S0 + rem * rem * 150 - Math.sin(rem * Math.PI) * 40, o: 1 - rem * rem });
      });
      c3 += ach1(lerp(sp[HK][0] * S0, bx + S0 * 0.42 * bump, prog(t, cue(3) + 0.3, 0.6)), lerp(-10 + sp[HK][1] * S0, by, prog(t, cue(3) + 0.3, 0.6)), ar * 1.5, 0, { dim: 0 });
      c3 += g(ctext(0, 212, 'そこだけ ぷくっ', { size: 44, w: 900, fill: SB.achD }), { o: prog(t, cue(3) + d3 * 0.75, 0.3) });
      if (bump > 0.5) c3 += `<circle cx="${f1(bx + S0 * 0.24)}" cy="${f1(by)}" r="${S0 * 0.74 + Math.sin(t * 5) * 3}" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="12 9" opacity="${f1(clamp(bump * 2 - 1))}"/>`;
      a += pop(c3, t, st3, XS[2], Y);
      out += g(a, { o: aO });
    }
    if (bO > 0) {
      let b = lab(960, 150, 'だから、かたちが ゆがむ ことも', 1, { col: SB.redD, size: 48 });
      const X1 = 520, X2 = 1300, Y = 500, S = 200;
      b += pop(berry(S), t, cue(4) - 0.1, X1, Y) + lab(X1, 790, 'つぶが ぜんぶ そだった', prog(t, cue(4) + 0.4, 0.3), { col: SB.leafD, size: 40 });
      b += pop(bentBerry(S), t, cue(4) + d4 * 0.2, X2, Y) + lab(X2 - 40, 790, 'そだたなかった つぶが ある', prog(t, cue(4) + d4 * 0.3, 0.3), { col: C.redUi, size: 40 });
      const rk = prog(t, cue(4) + d4 * 0.45, 0.4);
      b += g(`<ellipse cx="${X2 + 0.42 * S}" cy="${Y + 0.3 * S}" rx="${70 + Math.sin(t * 5) * 3}" ry="${124 + Math.sin(t * 5) * 3}" transform="rotate(18 ${X2 + 0.42 * S} ${Y + 0.3 * S})" fill="none" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/>`, { o: rk });
      b += tag(X2 + 0.56 * S, Y + 0.1 * S, 1640, 250, 'ここが ふくらまない', rk, { col: C.redUi, size: 42 });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
const handIcon = (x, y, r = 0, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-44" y="-56" width="88" height="120" rx="40" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><path d="M -22 -44 L -22 -10 M 0 -48 L 0 -10 M 22 -44 L 22 -10" stroke="${CH.skinShade}" stroke-width="4" stroke-linecap="round"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = PAPER + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NXc = -620, as = OPTS[0][1];
      let a = pop(card(1420, 170) + `<circle cx="${NXc}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NXc, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NXc + 96, 2, as, { size: fit(as, 1180, 60, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NXc, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['つぶは ほんとうの「み」', SB.redD], ['なかに たねが ひとつ', '#8a6f3a'], ['あかい ところは はなの「だい」', SB.leafD]], t, 960, 540, { start: 2.6, step: 1.5, size: 34, gap: 22 });
      a += pop(berry(84), t, 2.6, 330, 700) + pop(achBig(84, { open: 1, lid: 0, emb: 1 }), t, 4.1, 960, 700) + pop(cutBerry(84), t, 5.6, 1570, 700);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 172);
      const items = [
        [berry(34, { stem: 0 }), [['ちいさい いちごと おおきい いちごで、', cue(1)], ['つぶの かずを くらべよう', cue(1)]], C.ink],
        [cutBerry(34), [['おとなに たてに きって もらうと、', cue(2)], ['つぶは あかい ところの ふちに', cue(2)]], C.ink],
        [warnIcon(0.5), [['ほうちょうは、', cue(3)], ['かならず おとなが つかう', cue(3)]], C.red],
        [warnIcon(0.5), [['つぶは ちいさくて かたい。', cue(4)], ['じぶんで わろうと しない', cue(4)]], C.red],
      ];
      const isz = Math.min(44, ...items.flatMap(([, ls]) => ls.map(([s]) => fit(s, 930, 44, 900))));
      items.forEach(([icn, ls, col], i) => {
        const y = 306 + i * 132;
        b += pop(icn, t, ls[0][1], 124, y);
        ls.forEach(([s, st], j) => { b += g(text(188, y - 26 + j * 56, s, { size: isz, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.35) }); });
      });
      // 絵
      const PX = 1540, PYc = 410, ph = (s, e) => win(t, s, e, 0.3);
      let p = `<clipPath id="lkc"><rect x="-300" y="-190" width="600" height="380" rx="28"/></clipPath>`;
      // ① 小さい いちごと 大きい いちご
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${SB.pink}"/><rect x="-300" y="110" width="600" height="80" fill="${SB.table}"/>`;
        q += g(berry(62, { rows: 6, dens: 4, ar: 4.4 }), { x: -170, y: 40 }) + g(berry(118, { rows: 10, dens: 7, ar: 5 }), { x: 90, y: -12 });
        q += ctext(-170, -120, 'つぶは', { size: 34, w: 900, fill: SB.achD }) + ctext(-170, -78, 'いくつ？', { size: 34, w: 900, fill: SB.achD });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p1 });
      }
      // ② たてに 切ると、つぶは ふちに
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="${SB.pink}"/>` + g(cutBerry(140, { hi: 0.5 + 0.5 * Math.sin(t * 5) }), { x: -70, y: 26 });
        q += `<line x1="62" y1="-10" x2="140" y2="-70" stroke="${C.red}" stroke-width="5" stroke-linecap="round"/>`;
        q += ctext(196, -136, 'ふちに', { size: 36, w: 900, fill: C.red }) + ctext(196, -92, 'つぶ', { size: 36, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p2 });
      }
      // ③ ほうちょうは おとな
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fdf3dc"/><rect x="-250" y="30" width="500" height="130" rx="20" fill="#d9b07a" stroke="#a87f4a" stroke-width="6"/>`;
        q += g(berry(74), { x: -110, y: 62, r: 90 });
        const ky = -64 + Math.abs(Math.sin(t * 3)) * 14;
        q += `<g transform="translate(60 ${ky}) rotate(-4)"><path d="M -150 -34 L 40 -34 L 40 22 L -110 22 Q -150 14 -150 -34 Z" fill="#dfe5ea" stroke="#8a949d" stroke-width="5" stroke-linejoin="round"/><rect x="40" y="-38" width="150" height="46" rx="16" fill="#5a4636"/></g>`;
        q += `<g transform="translate(176 ${ky - 10})"><rect x="-56" y="-44" width="124" height="84" rx="38" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="5"/><path d="M -30 -40 L -30 30 M -4 -42 L -4 34 M 22 -42 L 22 34" stroke="${CH.skinShade}" stroke-width="4" stroke-linecap="round"/></g>`;
        q += ctext(-196, -140, 'きるのは', { size: 38, w: 900, fill: C.red }) + ctext(-196, -94, 'おとな', { size: 38, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p3 });
      }
      // ④ つぶは わろうと しない
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<rect x="-300" y="-190" width="600" height="380" fill="#fff6da"/>` + g(achBig(110), { x: -90, y: 10, r: 12 }) + g(noSign(150), { x: -90, y: 10 });
        q += ctext(170, -30, 'わろうと', { size: 40, w: 900, fill: C.red }) + ctext(170, 22, 'しない', { size: 40, w: 900, fill: C.red });
        p += g(`<g clip-path="url(#lkc)">${q}</g>`, { o: p4 });
      }
      b += pop(card(680, 430, { fill: '#fff' }) + g(p, { s: 1.13 }), t, cue(1) + 0.3, PX, PYc);
      out += g(b, { o: bO });
      out += g(kidShow('K', t, 1700, 826, { s: 0.62, start: cue(1) + 0.8, n: 0, bubble: false }), { o: bO });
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
    out += g(text(0, 0, 'くわしくは サイトの「いちごの つぶつぶ…」へ ／ 出典は 概要欄に', { size: 32, w: 700, fill: '#d9e6dc' }), { x: 1010, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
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
