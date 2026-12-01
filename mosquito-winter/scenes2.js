// みのまわり図鑑 動画「ふゆに いなくなった かは、はるに どこから くるの？」（ふゆの か）
// 出どころ：everyday-trivia trivia/mosquito-winter.md（絵の見本：assets/figures-mosquito-winter.js）

// ---------- 蚊と 冬の 道具 ----------
const MW = {
  tiger: '#3a3a3a', stripe: '#f4f4f4', brown: '#9a6a42', brownL: '#d9b98f', wing: '#e8f2f6', wingLn: '#7a8a90',
  egg: '#2f2f3a', eggIn: '#f6efdc', larva: '#8a765c', larvaDk: '#5c4f3f',
  water: '#bfe0f0', waterDk: '#6a9cc0', fat: '#f0cf5a', fatDk: '#c9a22e', blood: '#c8323c',
  snow: '#f6f9fb', snowSh: '#dde8f0', cave: '#8c7b6a', caveD: '#4a4038', wood: '#b58a5a', woodDk: '#8a6a3c',
  metal: '#c3ced6', metalDk: '#7f8d99', inner: '#eef3f6', tire: '#3b3f45', pot: '#c9744f', potDk: '#a65a3a',
  sumSky: '#8fd0f5', winSky: '#cfdae4', sprSky: '#c4e6f8', sumG: '#7fc46f', sprG: '#a6d98b',
  cold: '#4f8fc0', spring: '#e0688a', autumn: '#d98a3a',
};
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
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;

// 蚊（横から。頭が 左。むねの まん中が 0,0、足の先は y=112）
//   kind: 'tiger' ヒトスジシマカ（黒に 白い すじ）／'brown' アカイエカ・チカイエカ（茶色）
//   fly: とんでいる ／ prob: 口を 下へ のばす（0〜1）／ fat: おなかに あぶら（0〜1）
function mq(t, { kind = 'tiger', fly = 0, prob = 0.15, fat = 0 } = {}) {
  const body = kind === 'brown' ? MW.brown : MW.tiger, st = kind === 'brown' ? MW.brownL : MW.stripe;
  const wa = fly ? Math.sin(t * 60) * 26 : Math.sin(t * 3) * 2;
  const lg = fly ? `M -14 14 L -8 52 L 26 74 M 0 16 L 16 54 L 52 70 M 14 14 L 46 44 L 84 54` : `M -14 14 L -50 62 L -60 112 M 0 16 L 8 70 L 0 112 M 14 14 L 62 60 L 86 112`;
  let s = `<path d="${lg}" fill="none" stroke="${body}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<ellipse cx="78" cy="${16 + fat * 7}" rx="${60 + fat * 4}" ry="${lerp(15, 31, fat)}" transform="rotate(10 78 16)" fill="${body}"/>`;
  if (fat > 0.05) [[50, 12], [72, 24], [96, 30], [74, 6], [100, 14], [120, 30]].forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y + fat * 5}" r="${3 + 8 * fat}" fill="${MW.fat}" stroke="${MW.fatDk}" stroke-width="2" opacity="${clamp(fat * 1.6 - i * 0.08)}"/>`; });
  else s += `<path d="M 50 0 l -3 26 M 72 3 l -3 28 M 94 8 l -3 26 M 114 14 l -2 20" stroke="${st}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<ellipse cx="44" cy="-34" rx="64" ry="15" transform="rotate(${-18 + wa} 2 -16)" fill="${MW.wing}" fill-opacity="0.85" stroke="${MW.wingLn}" stroke-width="3"/>`;
  s += `<ellipse cx="0" cy="0" rx="31" ry="25" fill="${body}"/>` + (kind === 'tiger' ? `<path d="M -10 -12 l 16 0" stroke="${st}" stroke-width="5" stroke-linecap="round"/>` : '');
  s += `<path d="M -46 -18 l -30 -26 M -40 -22 l -16 -36" stroke="${body}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<circle cx="-40" cy="-6" r="18" fill="${body}"/><circle cx="-46" cy="-9" r="7" fill="#fff"/><circle cx="-48" cy="-9" r="4" fill="${C.ink}"/>`;
  const px = lerp(-128, -64, prob), py = lerp(30, 112, prob);
  s += `<line x1="-52" y1="4" x2="${px}" y2="${py}" stroke="${body}" stroke-width="6" stroke-linecap="round"/>`;
  return s;
}
// とまっている蚊（足の先が footY）。right: 右向き
const mqAt = (x, footY, s, t, o = {}, right = false) => `<g transform="translate(${x} ${footY - 112 * s}) scale(${right ? -s : s} ${s})">${mq(t, o)}</g>`;
// とんでいる蚊。進む向き（vx, vy）に 頭を 向ける
function mqFly(x, y, s, t, vx, vy = 0, o = {}) {
  const right = vx > 0, tilt = clamp(Math.atan2(vy, Math.abs(vx) + 1e-6) * 180 / Math.PI, -28, 28);
  return `<g transform="translate(${x} ${y}) rotate(${right ? tilt : -tilt}) scale(${right ? -s : s} ${s})">${mq(t, { fly: 1, ...o })}</g>`;
}
// きめた 道（fx, fy）を とぶ蚊
const mqPath = (fx, fy, s, t, o = {}) => mqFly(fx(t), fy(t) + Math.sin(t * 9) * 5, s, t, fx(t + 0.05) - fx(t - 0.05), fy(t + 0.05) - fy(t - 0.05), o);
// かべに とまって じっとしている蚊（上から 見た かたち）
const restM = (x, y, s = 1, rot = 0, kind = 'brown', o = 1) => {
  if (o <= 0.01) return '';
  const b = kind === 'brown' ? MW.brown : MW.tiger;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${clamp(o)}">
    <path d="M -2 0 l -12 -9 M -2 2 l -13 5 M 2 0 l 12 -9 M 2 2 l 13 5 M -1 6 l -9 13 M 1 6 l 9 13" stroke="${b}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M 0 3 l -7 15 M 0 3 l 7 15" stroke="#c9dbe3" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
    <ellipse cx="0" cy="6" rx="5" ry="10" fill="${b}"/><circle cx="-1.6" cy="9" r="1.8" fill="${MW.fat}"/><circle cx="1.8" cy="5" r="1.8" fill="${MW.fat}"/><circle cx="0" cy="-6" r="3.8" fill="${b}"/></g>`;
};
// たまご（ねかせた ながまる）
const egg = (x, y, s = 1, rot = 80, o = 1) => o <= 0.01 ? '' : `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" opacity="${clamp(o)}"><ellipse rx="9" ry="22" fill="${MW.egg}"/><path d="M -3 -14 Q -6 -4 -4 6" fill="none" stroke="#9a9ab0" stroke-width="2.5" stroke-linecap="round"/></g>`;
// ボウフラ（x, y は 水面。しっぽを 水面に つけて ぶらさがる）
function larva(x, y, s, t, ph = 0, o = 1) {
  if (o <= 0.01) return '';
  const a = 1.0; let p = `<line x1="0" y1="0" x2="-5" y2="-9" stroke="${MW.larvaDk}" stroke-width="5" stroke-linecap="round"/>`;
  for (let i = 0; i <= 6; i++) {
    const wob = Math.sin(t * 7 + i * 0.9 + ph) * (1.5 + i * 1.2);
    const px = Math.cos(a) * i * 13 - Math.sin(a) * wob, py = Math.sin(a) * i * 13 + Math.cos(a) * wob;
    if (i < 6) p += `<circle cx="${px}" cy="${py}" r="${6 + i * 0.9}" fill="${MW.larva}" stroke="${MW.larvaDk}" stroke-width="2"/>`;
    else p += `<circle cx="${px}" cy="${py}" r="14" fill="${MW.larvaDk}"/><circle cx="${px + 5}" cy="${py + 2}" r="3.5" fill="#fff"/>`;
  }
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${clamp(o)}">${p}</g>`;
}
const zzz = (x, y, s = 1, t = 0, col = MW.cold, o = 1) => o <= 0.01 ? '' : g([0, 1, 2].map(i => text(x + i * 26 * s, y - i * 28 * s + Math.sin(t * 2 + i) * 4, 'z', { size: (30 + i * 12) * s, w: 900, fill: col })).join(''), { o });
const flake = (x, y, r = 14, o = 1, col = '#8fb6d4') => o <= 0.01 ? '' : `<g transform="translate(${x} ${y})" stroke="${col}" stroke-width="${Math.max(2, r * 0.22)}" stroke-linecap="round" opacity="${clamp(o)}">${[0, 60, 120].map(a => `<path d="M 0 ${-r} V ${r}" transform="rotate(${a})"/>`).join('')}</g>`;
// ふる雪
function snowfall(t, o, n = 34, seed = 3, maxY = 880) {
  if (o <= 0.01) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = rnd(i, seed) * 1920 + Math.sin(t * 0.8 + i) * 30, y = ((rnd(i, seed + 1) * maxY + t * (50 + rnd(i, seed + 2) * 50)) % maxY) - 10;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(4 + rnd(i, seed + 3) * 5).toFixed(1)}" fill="#fff" opacity="${(0.6 + rnd(i, seed + 4) * 0.4).toFixed(2)}"/>`;
  }
  return g(s, { o });
}
const sunIcon = (x, y, r = 40, o = 1) => g([0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M 0 ${-r * 1.3} V ${-r * 1.75}" stroke="#e5a800" stroke-width="${r * 0.2}" stroke-linecap="round" transform="rotate(${a})"/>`).join('') + `<circle r="${r}" fill="${C.yellow}"/>`, { x, y, o });
const moonIcon = (x, y, r = 40) => `<g transform="translate(${x} ${y}) scale(${r / 50})"><path d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="#f0d878" stroke="#c9a94a" stroke-width="5" stroke-linejoin="round"/></g>`;
// はな（x, y は 花の まん中。くきは 下へ のびる）
const flower = (x, y, s = 1, col = '#f6a9c0', stem = 250) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M 0 0 Q -14 ${stem / 2} 0 ${stem}" fill="none" stroke="#5a9a52" stroke-width="12" stroke-linecap="round"/><path d="M -4 ${stem * 0.6} Q -70 ${stem * 0.46} -92 ${stem * 0.64} Q -44 ${stem * 0.78} -4 ${stem * 0.68} Z" fill="#6fb36a"/>` +
  [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-46" rx="30" ry="46" fill="${col}" transform="rotate(${a})"/>`).join('') + `<circle r="30" fill="#f6c84a"/></g>`;
// きった バケツ（中が 見える）。上の はば wTop、高さ h、水面 wy（top+h より 下なら 水なし）
function bucketCut(cx, top, wTop, h, wy, { snow = 0 } = {}) {
  const ins = h * 0.1, xl = y => cx - wTop / 2 + ins * (y - top) / h, xr = y => cx + wTop / 2 - ins * (y - top) / h, bot = top + h;
  let s = `<path d="M ${xl(top)} ${top} L ${xl(bot)} ${bot} L ${xr(bot)} ${bot} L ${xr(top)} ${top} Z" fill="${MW.inner}"/>`;
  if (wy < bot - 2) s += `<path d="M ${xl(wy)} ${wy} L ${xl(bot)} ${bot} L ${xr(bot)} ${bot} L ${xr(wy)} ${wy} Z" fill="${MW.water}"/><line x1="${xl(wy)}" y1="${wy}" x2="${xr(wy)}" y2="${wy}" stroke="${MW.waterDk}" stroke-width="6"/>`;
  s += `<path d="M ${xl(top)} ${top} L ${xl(bot)} ${bot} L ${xr(bot)} ${bot} L ${xr(top)} ${top}" fill="none" stroke="${MW.metalDk}" stroke-width="16" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<line x1="${xl(top) - 22}" y1="${top}" x2="${xl(top) + 4}" y2="${top}" stroke="${MW.metalDk}" stroke-width="16" stroke-linecap="round"/><line x1="${xr(top) - 4}" y1="${top}" x2="${xr(top) + 22}" y2="${top}" stroke="${MW.metalDk}" stroke-width="16" stroke-linecap="round"/>`;
  if (snow > 0.01) s += g(`<ellipse cx="${xl(top) - 10}" cy="${top - 14}" rx="34" ry="14" fill="#fff"/><ellipse cx="${xr(top) + 10}" cy="${top - 14}" rx="34" ry="14" fill="#fff"/>`, { o: snow });
  return s;
}
// よこから 見た 小さい バケツ（x, y は 底の まん中）
const bucketSide = (x, y, s = 1, snow = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -60 -96 Q 0 -170 60 -96" fill="none" stroke="${MW.metalDk}" stroke-width="7"/><path d="M -66 -100 L -50 0 L 50 0 L 66 -100 Z" fill="${MW.metal}" stroke="${MW.metalDk}" stroke-width="7" stroke-linejoin="round"/><ellipse cx="0" cy="-100" rx="66" ry="14" fill="${MW.water}" stroke="${MW.metalDk}" stroke-width="7"/>${snow > 0.01 ? `<ellipse cx="0" cy="-108" rx="60" ry="16" fill="#fff" opacity="${snow}"/>` : ''}</g>`;
// うえきばちと うけざら（x, y は 受け皿の 底の まん中）
const potSaucer = (x, y, s = 1, snow = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -86 -22 L -74 0 L 74 0 L 86 -22 Z" fill="${MW.potDk}"/><rect x="-80" y="-26" width="160" height="8" fill="${MW.water}"/><path d="M -56 -120 L -44 -22 L 44 -22 L 56 -120 Z" fill="${MW.pot}"/><rect x="-64" y="-136" width="128" height="24" rx="6" fill="${MW.potDk}"/><path d="M 0 -136 Q -6 -180 -30 -196 M 0 -136 Q 8 -176 32 -186" fill="none" stroke="#8a6a3c" stroke-width="6" stroke-linecap="round"/>${snow > 0.01 ? `<ellipse cx="0" cy="-140" rx="58" ry="13" fill="#fff" opacity="${snow}"/>` : ''}</g>`;
// きせつで かわる 木（x, y は ねもと。leaf: はっぱ、bare: 雪、bloom: 花）
function seasonTree(x, y, s, leaf, bare, bloom) {
  let o = `<rect x="-13" y="-150" width="26" height="150" fill="#7a5a3a"/><path d="M 0 -140 L -70 -230 M 0 -150 L 60 -250 M 0 -150 L 0 -280 M -40 -192 L -90 -200 M 34 -206 L 96 -214" stroke="#7a5a3a" stroke-width="14" stroke-linecap="round" fill="none"/>`;
  if (bare > 0.01) o += g(`<path d="M -74 -238 l 22 8 M 52 -258 l 22 6 M -12 -288 l 24 0 M -92 -208 l 22 4 M 78 -220 l 22 2" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`, { o: bare });
  if (leaf > 0.01) o += g(`<circle cx="0" cy="-250" r="96" fill="#3f8f4a"/><circle cx="-76" cy="-196" r="66" fill="#3f8f4a"/><circle cx="76" cy="-200" r="66" fill="#3f8f4a"/><circle cx="-20" cy="-270" r="50" fill="#56a85c"/>`, { o: leaf });
  if (bloom > 0.01) o += g([[-70, -236], [56, -256], [0, -288], [-92, -206], [94, -216], [-30, -200], [30, -226], [-44, -262], [70, -190]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${i % 2 ? 20 : 26}" fill="${i % 3 ? '#f8c3d2' : '#bfe3a6'}"/>`).join(''), { o: bloom });
  return `<g transform="translate(${x} ${y}) scale(${s})">${o}</g>`;
}

// 1. つかみ：夏に いた蚊が、冬は いない。春に また 出てくる
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    const w = eio(prog(t, c1 - 0.3, 1.8)), sp = eio(prog(t, c3 + 0.2, 2.0)), cold = w * (1 - sp);
    const sky = sp > 0 ? mix(MW.winSky, MW.sprSky, sp) : mix(MW.sumSky, MW.winSky, w);
    const g1 = sp > 0 ? mix('#e6edf2', '#8fcb7c', sp) : mix('#6fba68', '#e6edf2', w), g2 = sp > 0 ? mix(MW.snow, MW.sprG, sp) : mix(MW.sumG, MW.snow, w);
    let out = `<rect width="1920" height="1080" fill="${sky}"/>`;
    out += sunDisc(1640, 200, 80, 0, { glow: 1 - 0.7 * cold }) + `<rect width="1920" height="1080" fill="#dfe6ee" opacity="${0.35 * cold}"/>`;
    out += cloud(300 + t * 8, 240, 0.9, '#fff', 0.9) + cloud(1050 + t * 6, 170, 0.7, '#fff', 0.85);
    out += `<path d="M 0 760 Q 420 640 860 740 T 1920 690 L 1920 1080 L 0 1080 Z" fill="${g1}"/>`;
    out += house(1180, 770, 1.0) + g(`<path d="M 1098 -74 L 1180 -144 L 1262 -74 L 1244 -72 L 1180 -124 L 1116 -72 Z" fill="#fff" transform="translate(0 770)"/>`, { o: cold });
    out += seasonTree(1560, 800, 1.25, sp > 0 ? 0 : 1 - w, cold, sp);
    out += `<path d="M 0 860 Q 620 770 1240 880 T 1920 850 L 1920 1080 L 0 1080 Z" fill="${g2}"/>`;
    out += bucketSide(760, 850, 0.9, cold) + potSaucer(930, 860, 0.8, cold);
    if (sp > 0.3) [[620, 880], [1080, 890], [1330, 870]].forEach(([x, y], i) => { out += pop(flower(0, 0, 0.32, i % 2 ? '#f6a9c0' : '#ffd66b', 120), t, c3 + 1.4 + i * 0.25, x, y - 40); });
    out += snowfall(t, cold);
    // 夏の蚊（とびまわる）→ 冬は いない → 春に また 出てくる
    const M = [[560, 330, 0.9, 1.7], [860, 440, 1.03, 1.9], [1090, 300, 1.16, 2.1], [700, 590, 1.29, 2.3], [1340, 480, 1.42, 2.5], [980, 620, 1.55, 2.7]];
    const mo = prog(t, 0.2, 0.5) * (1 - prog(t, c1 + 0.2, 1.2));
    if (mo > 0) M.forEach(([cx, cy, w1, w2], i) => { out += g(mqPath(u => cx + 150 * Math.sin(u * w1 + i * 1.7), u => cy + 60 * Math.sin(u * w2 + i), 0.72, t, { kind: i % 2 ? 'brown' : 'tiger' }), { o: mo }); });
    const so = prog(t, c3 + 2.4, 0.8);
    if (so > 0) [M[0], M[2], M[4]].forEach(([cx, cy, w1, w2], i) => { out += g(mqPath(u => cx + 150 * Math.sin(u * w1 + i * 2.3), u => cy + 60 * Math.sin(u * w2 + i), 0.72, t, { kind: i % 2 ? 'brown' : 'tiger' }), { o: so }); });
    // きせつの 名前
    out += pop(badge('なつ', { fill: '#2f9a55', size: 54, pad: 46 }), t, 0.4, 960, 130, { end: c1 - 0.1 });
    out += pop(badge('ふゆ', { fill: MW.cold, size: 54, pad: 46 }), t, c1 + 0.2, 960, 130, { end: c3 + 0.3 });
    out += pop(badge('はる', { fill: MW.spring, size: 54, pad: 46 }), t, c3 + 0.6, 960, 130);
    out += kidShow('S', t, 190, 860, { s: 0.56, start: 0.4, n: 1, bubble: false, look: [6, -6] });
    out += kidShow('B', t, 400, 860, { s: 0.56, start: 0.6, n: 0, size: 48 });
    out += g(text(0, 0, '？', { size: 200, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="18" paint-order="stroke"` }), { x: 960, y: 420, o: win(t, c3 + 4.8, cueE(3) + 0.6, 0.3) });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${MW.cold}">ふゆ</tspan>に いなくなった <tspan fill="${MW.brown}">か</tspan>は、</text>`, { x: 960, y: 380, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${MW.spring}">はる</tspan>に どこから くるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(flake(-250, 0, 50, 1, MW.cold) + arrow2(-150, 0, -30, 0, C.muted, 12) + mqAt(120, 80, 0.9, 1.2, { kind: 'tiger' }) + text(300, -10, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 790);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ふゆの あいだ、かは どうして いる？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'あたたかい みなみの くにへ、とんで いって いる'], ['②', 'ちかくで、たまごや おとなの すがたで まって いる'], ['③', 'ふゆは きえて、はるに みずから わいて くる']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(flake(-90, -20, 44, 1, MW.cold) + mqAt(40, 70, 0.7, 1.2, { kind: 'tiger' }) + text(150, -70, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1650, 330);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 600, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 冬の こし方は、蚊の 種類で ちがう（卵・おとなの メス・休まない）
SCENES.push({
  id: 'ways',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('ふゆの こしかたは、しゅるいで ちがう', { fill: C.ink, size: 46 }), t, 0.4, 960, 180);
    const col = (i, st, head, icon, kind, name, pic, lab, labCol) => {
      let c = card(580, 560) + icon + text(-146, -232, head, { size: fit(head, 400, 36, 900), w: 900, fill: C.muted, anchor: 'start' });
      c += `<g transform="translate(-20 -128) scale(0.82)">${mq(NOW.t + i, { kind })}</g>`;
      c += text(0, 14, name, { size: 50, w: 900, fill: kind === 'brown' ? MW.brown : MW.tiger });
      c += g(`<path d="M 0 52 L 0 76 M -14 66 L 0 82 L 14 66" fill="none" stroke="${C.muted}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + pic, { o: prog(t, st, 0.4) }) + pop(badge(lab, { fill: labCol, size: 34, pad: 26 }), t, st + 0.3, 0, 236);
      c += g(text(0, 150, '？', { size: 110, w: 900, fill: C.line }), { o: 1 - prog(t, st - 0.2, 0.3) });
      return pop(c, t, cue(0) + 0.9 + i * 0.5, 340 + i * 620, 530);
    };
    // 卵で
    const eggs = [-110, -55, 0, 55, 110].map((x, i) => egg(x, 150 + (i % 2) * 8, 1.1, 74 + (i % 3) * 8)).join('') + zzz(130, 124, 0.8, NOW.t);
    out += col(0, cue(1), 'ひるに さす', sunIcon(-206, -234, 20), 'tiger', 'ヒトスジシマカ', eggs, 'たまごで ふゆを こす', MW.cold);
    // おとなの メスで（ほら穴に かくれる）
    const hide = `<path d="M -120 196 L -120 150 Q -120 96 0 96 Q 120 96 120 150 L 120 196 Z" fill="${MW.cave}"/><path d="M -84 196 L -84 156 Q -84 122 0 122 Q 84 122 84 156 L 84 196 Z" fill="${MW.caveD}"/>` + restM(-30, 160, 2.2, -20) + restM(34, 152, 2.2, 15);
    out += col(1, cue(2), 'よるに さす', moonIcon(-200, -234, 26), 'brown', 'アカイエカ', hide, 'おとなの メスで ふゆを こす', MW.brown);
    // 休まない（ビルの 地下の 水そう など）
    const bld = `<g transform="translate(-200 -236)"><rect x="-22" y="-30" width="44" height="60" fill="${MW.metalDk}"/>${[[-12, -20], [4, -20], [-12, -4], [4, -4], [-12, 12], [4, 12]].map(([x, y]) => `<rect x="${x}" y="${y}" width="9" height="9" fill="#fff6c9"/>`).join('')}</g>`;
    const awake = flake(-120, 130, 22, 1, MW.cold) + flake(120, 170, 16, 1, MW.cold) + `<g transform="translate(10 ${150 + Math.sin(NOW.t * 3) * 6}) scale(0.5)">${mq(NOW.t, { kind: 'brown', fly: 1 })}</g>`;
    out += col(2, cue(3), 'ビルの ちかの すいそう など', bld, 'brown', 'チカイエカ', awake, 'ふゆも やすまない', C.redUi);
    return out;
  },
});

// ひるの 長さの パネル（k: 0 夏＝長い → 1 秋＝短い）
function dayPanel(k) {
  let c = card(560, 320);
  const h = lerp(120, 56, k), hw = lerp(210, 150, k);
  c += `<line x1="-240" y1="70" x2="240" y2="70" stroke="${C.muted}" stroke-width="5" stroke-linecap="round"/>`;
  c += `<path d="M ${-hw} 70 Q 0 ${70 - h * 2} ${hw} 70" fill="none" stroke="#e5a800" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>`;
  c += sunIcon(0, 70 - h, 22);
  c += text(-250, -122, k < 0.5 ? 'なつ' : 'あき', { size: 40, w: 900, fill: k < 0.5 ? '#2f9a55' : MW.autumn, anchor: 'start' });
  c += `<rect x="-240" y="96" width="480" height="30" rx="15" fill="${C.line}"/><rect x="-240" y="96" width="${lerp(420, 270, k)}" height="30" rx="15" fill="${C.yellow}"/>`;
  c += text(250, -122, k < 0.5 ? 'ひるが ながい' : 'ひるが みじかい', { size: 36, w: 900, fill: C.ink, anchor: 'end' });
  return c;
}

// 4. ヒトスジシマカ：夏の卵は 2日ほどで かえる。秋に 日が 短くなると「休む卵」を 産む
SCENES.push({
  id: 'egg',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const k = eio(prog(t, c1 + 0.4, 2.0));
    let out = `<rect width="1920" height="1080" fill="${mix('#e9f3dc', '#f7ead3', k)}"/>` + topBadge();
    // 秋の 落ち葉
    if (k > 0) for (let i = 0; i < 12; i++) {
      const x = rnd(i, 41) * 1920 + Math.sin(t * 1.3 + i) * 40, y = ((rnd(i, 42) * 900 + t * (60 + rnd(i, 43) * 40)) % 900) - 20;
      out += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="16" ry="9" fill="${i % 2 ? '#e0913a' : '#c9632e'}" opacity="${0.55 * k}" transform="rotate(${(t * 60 + i * 50) % 360} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }
    const CX = 650, TOP = 370, WT = 720, H = 430, WY = 630, EY = 590;
    out += bucketCut(CX, TOP, WT, H, WY);
    out += g(text(0, 0, 'みず', { size: 40, w: 900, fill: MW.waterDk }), { x: CX, y: 740, o: prog(t, 0.5, 0.4) });
    const EX = i => 900 - i * 62;  // 右から 左へ 産んでいく
    // お母さんの蚊：右上から 来て、左へ 歩きながら 産み、左上へ 飛んでいく（いつも 左向きに 進む）
    const mother = (st, stay) => {
      const a = eo(prog(t, st, 1.2)), b = prog(t, st + 1.3, 1.9), c = stay ? 0 : eio(prog(t, st + 3.4, 1.3));
      if (a <= 0 || c >= 1) return [1e9, ''];
      const x = lerp(lerp(lerp(1190, 1010, a), 470, b), -220, c), fy = lerp(lerp(40, EY - 4, a), 120, c);
      const fly = a < 1 || c > 0;
      return [x, fly ? mqFly(x, fy - 100, 0.9, t, -1, a < 1 ? 0.5 : -0.5, { kind: 'tiger' }) : mqAt(x, fy + Math.abs(Math.sin(t * 14)) * 3, 0.9, t, { kind: 'tiger', prob: 0.4 })];
    };
    // 夏：卵 → 2日ほどで ボウフラ
    const [mx1, m1] = mother(c0 + 0.3, false);
    const hatch = prog(t, c0 + 4.6, 0.8), gone = 1 - prog(t, c1 + 0.2, 0.8);
    for (let i = 0; i < 8; i++) {
      const born = mx1 + 100 < EX(i) || t > c0 + 3.6;
      if (born && hatch < 1 && t > c0 + 1.5) out += egg(EX(i), EY + (i % 2) * 6, 1, 76 + (i % 3) * 7, 1 - hatch);
      if (hatch > 0 && gone > 0) out += larva(EX(i) + 6, WY, 0.85, t, i * 1.3, hatch * gone);
    }
    out += m1;
    out += pop(badge('なつの たまご：2か ほどで かえる', { fill: '#2f9a55', size: 42 }), t, c0 + 3.8, CX, 250, { end: c1 + 0.2 });
    out += tag(EX(4) + 30, WY + 60, 170, 720, 'ボウフラ', win(t, c0 + 5.0, c1 + 0.2, 0.3), { col: MW.larvaDk, size: 38 });
    // 秋：日が 短くなる → すぐには かえらない卵
    const [mx2, m2] = mother(c1 + 2.4, true);
    for (let i = 0; i < 8; i++) if (t > c1 + 3.6 && mx2 + 100 < EX(i)) out += egg(EX(i), EY + (i % 2) * 6, 1, 76 + (i % 3) * 7, 1);
    out += m2;
    const ex = win(t, c1 + 2.6, c1 + 4.0, 0.2);
    out += g(text(0, 0, '！', { size: 90, w: 900, fill: MW.autumn }), { x: 1080, y: 300, o: ex });
    out += pop(badge('あきの たまご：すぐには かえらない', { fill: MW.autumn, size: 42 }), t, c1 + 4.6, CX, 250);
    out += zzz(EX(0) + 50, EY - 40, 0.9, t, MW.cold, prog(t, c1 + 6.0, 0.5));
    // 右：ひるの 長さ → 「休む卵」
    const pO = prog(t, 0.6, 0.5) * (1 - prog(t, c2 - 0.5, 0.4));
    out += g(dayPanel(k), { x: 1500, y: 400, o: pO });
    const zO = prog(t, c2 - 0.2, 0.4);
    if (zO > 0) {
      out += g(`<line x1="${EX(1)}" y1="${EY - 20}" x2="1330" y2="440" stroke="${MW.cold}" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 16"/>`, { o: zO });
      let z = `<circle r="200" fill="#fff" stroke="${MW.cold}" stroke-width="10"/>` + egg(-20, 20, 6.2, 76) + zzz(60, -40, 1.5, t);
      out += pop(z, t, c2 - 0.2, 1500, 470);
      out += pop(badge('「やすむ たまご」', { fill: MW.cold, size: 56, pad: 40 }), t, c2 + 0.5, 1500, 750);
    }
    return out;
  },
});

// 5. 卵は、水が たまる 入れものの、水ぎわの 少し 上。中では もう 体が できている
SCENES.push({
  id: 'place',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${MW.winSky}"/>`;
    out += `<path d="M 0 600 Q 500 520 1000 590 T 1920 560 L 1920 1080 L 0 1080 Z" fill="${MW.snowSh}"/><path d="M 0 700 Q 620 640 1240 710 T 1920 690 L 1920 1080 L 0 1080 Z" fill="${MW.snow}"/>`;
    out += topBadge();
    // 空きかん（立っている。中に 水）
    const can = `<rect x="-62" y="-170" width="124" height="170" fill="#c9d3da"/><rect x="-62" y="-120" width="124" height="70" fill="#e06a5a"/><ellipse cx="0" cy="0" rx="62" ry="16" fill="#aab6bf"/><ellipse cx="0" cy="-170" rx="62" ry="16" fill="${MW.water}" stroke="#8794a0" stroke-width="6"/>`;
    out += pop(can, t, 0.3, 300, 800, { s: 1.25 });
    // 古タイヤ（ねかせてある。中に 水）
    const tire = `<ellipse cx="0" cy="0" rx="230" ry="84" fill="${MW.tire}"/><ellipse cx="0" cy="-22" rx="230" ry="84" fill="#4b5058"/><ellipse cx="0" cy="-22" rx="128" ry="44" fill="#2c2f34"/><ellipse cx="0" cy="-12" rx="112" ry="32" fill="${MW.water}"/>` +
      [-190, -150, 150, 190].map(x => `<path d="M ${x} ${-40 + Math.abs(x) * 0.08} l 0 44" stroke="#2c2f34" stroke-width="7" stroke-linecap="round"/>`).join('');
    out += pop(tire, t, 0.5, 800, 790, { s: 1.15 });
    out += tag(300, 570, 300, 450, 'あきかん', prog(t, c0 + 1.0, 0.3) * (1 - prog(t, c1 - 0.4, 0.3)), { size: 44 });
    out += tag(800, 700, 800, 560, 'ふるタイヤ', prog(t, c0 + 2.2, 0.3) * (1 - prog(t, c1 - 0.4, 0.3)), { size: 44 });
    out += g(badge('みずが たまる いれもの', { fill: MW.waterDk, size: 44 }), { x: 560, y: 330, o: win(t, c0 + 3.4, c1 - 0.4, 0.3) });
    out += snowfall(t, 0.9, 22, 7);
    // 大きく した ところ：水ぎわの 少し 上に 卵
    const zs = c0 + 5.0, zO = prog(t, zs, 0.4) * (1 - prog(t, c1 - 0.4, 0.3));
    if (zO > 0) {
      const ZX = 1420, ZY = 430, R = 250;
      out += g(`<line x1="380" y1="596" x2="${ZX - R + 30}" y2="${ZY + 80}" stroke="${C.ochre}" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 16"/><circle cx="344" cy="596" r="36" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { o: zO });
      let z = `<clipPath id="zc"><circle r="${R - 6}"/></clipPath><circle r="${R}" fill="${MW.inner}" stroke="${C.ochre}" stroke-width="12"/>`;
      z += `<g clip-path="url(#zc)"><rect x="${-R}" y="70" width="${R * 2}" height="${R}" fill="${MW.water}"/><line x1="${-R}" y1="70" x2="${R}" y2="70" stroke="${MW.waterDk}" stroke-width="8"/>`;
      z += [-170, -100, -30, 40, 110, 180].map((x, i) => egg(x, 24 + (i % 2) * 8, 1.7, 76 + (i % 3) * 7, prog(t, zs + 0.5 + i * 0.12, 0.3))).join('') + `</g>`;
      z += text(-150, 150, 'みず', { size: 46, w: 900, fill: MW.waterDk });
      out += pop(z, t, zs, ZX, ZY);
      out += tag(ZX + 40, ZY + 22, ZX + 30, ZY - 130, 'たまご', prog(t, zs + 1.2, 0.3) * zO, { col: MW.egg, size: 44 });
      out += pop(badge('みずぎわの すこし うえ', { fill: C.ochre, size: 46 }), t, zs + 1.8, ZX, ZY + R + 70, { end: c1 - 0.4 });
    }
    // 卵の 中（大きく した ところ）：体が できたまま 冬を 待つ
    const eO = prog(t, c1 - 0.3, 0.5);
    if (eO > 0) {
      let e = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      e += pop(text(0, 0, 'たまごの なか（おおきく した ところ）', { size: 50, w: 900 }), t, c1 - 0.1, 960, 220);
      let b = `<ellipse rx="430" ry="170" fill="${MW.egg}"/><ellipse rx="400" ry="144" fill="${MW.eggIn}"/>`;
      // 中で まるく なっている 体（頭が 左）
      b += `<path d="M -280 20 Q -200 -90 -60 -50 Q 80 -10 180 -60 Q 290 -100 300 0 Q 300 70 200 70" fill="none" stroke="${MW.larva}" stroke-width="64" stroke-linecap="round"/>`;
      b += [-190, -120, -50, 20, 90, 160, 230].map(x => `<path d="M ${x} -90 l 0 84" stroke="${MW.eggIn}" stroke-width="4" opacity="0.5"/>`).join('');
      b += `<circle cx="-290" cy="26" r="54" fill="${MW.larvaDk}"/><path d="M -312 14 q 12 12 24 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
      e += pop(b, t, c1 + 0.2, 930, 480, { d: 0.6 });
      e += zzz(1420, 380, 1.6, t, MW.cold, prog(t, c1 + 1.4, 0.4));
      e += flake(250, 330, 30, 0.9) + flake(1640, 560, 24, 0.9) + flake(330, 640, 20, 0.9) + flake(1560, 250, 18, 0.9);
      e += chipsRow([['もう からだが できて いる', MW.larvaDk], ['かえる よういを した まま、ふゆを まつ', MW.cold]], t, 960, 760, { start: c1 + 1.6, step: 2.4, size: 40, gap: 30 });
      out += g(e, { o: eO });
    }
    return out;
  },
});

// 6. かわきに 強い・寒さにも 強い（−10℃は ヨーロッパの 研究）・春に かえる（長崎の 研究）
SCENES.push({
  id: 'tough',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    const cold = eio(prog(t, c1 - 0.3, 1.2)), sp = eio(prog(t, c3 - 0.2, 1.4));
    const bg = sp > 0 ? mix('#dbe7f0', '#e6f3da', sp) : mix('#f6eedd', '#dbe7f0', cold);
    let out = `<rect width="1920" height="1080" fill="${bg}"/>` + topBadge();
    const CX = 960, TOP = 330, WT = 580, H = 420, BOT = TOP + H, EY = 550;
    const dry = eio(prog(t, c0 + 2.0, 2.2)), fill = eio(prog(t, c3 + 2.0, 2.2));
    const WY = fill > 0 ? lerp(BOT, 512, fill) : lerp(590, BOT, dry);
    out += bucketCut(CX, TOP, WT, H, WY, { snow: cold * (1 - sp) });
    // かわいた 底
    if (dry > 0.9 && fill < 0.2) out += g(`<path d="M ${CX - 200} ${BOT - 14} l 40 -10 l 30 12 M ${CX - 20} ${BOT - 12} l 36 -12 l 40 10 M ${CX + 150} ${BOT - 14} l 40 -8" fill="none" stroke="#b9c2c9" stroke-width="5" stroke-linecap="round"/>`, { o: (dry - 0.9) * 10 * (1 - fill * 5) });
    const EX = i => CX - 203 + i * 58;
    const hatch = prog(t, c3 + 4.4, 0.8);
    for (let i = 0; i < 8; i++) {
      if (hatch < 1) out += egg(EX(i), EY + (i % 2) * 6, 1, 76 + (i % 3) * 7, 1 - hatch);
      if (hatch > 0) out += larva(EX(i) + 6, WY, 0.85, t, i * 1.3, hatch);
    }
    out += g(text(0, 0, 'みず', { size: 38, w: 900, fill: MW.waterDk }), { x: CX, y: 690, o: (1 - prog(t, c0 + 2.2, 0.6)) + prog(t, c3 + 3.6, 0.4) });
    // A かわき
    out += pop(badge('かわきに つよい', { fill: C.ochre, size: 50, pad: 40 }), t, c0 + 0.4, CX, 240, { end: c1 - 0.2 });
    out += sunIcon(1520, 300, 60, win(t, c0 + 0.6, c1 - 0.2, 0.4));
    out += g(text(0, 0, 'みずが なくなっても へいき', { size: 46, w: 900, fill: C.ochre }), { x: CX, y: 815, o: win(t, c0 + 3.6, c1 - 0.2, 0.3) });
    // B 寒さ
    out += snowfall(t, cold * (1 - sp), 30, 5);
    out += pop(badge('さむさにも つよい', { fill: MW.cold, size: 50, pad: 40 }), t, c1 + 0.3, CX, 240, { end: c3 - 0.3 });
    const thO = win(t, c1 + 1.0, c3 - 0.3, 0.4);
    if (thO > 0) {
      const lv = lerp(0.72, 0.16, eio(prog(t, c1 + 1.4, 2.0)));
      let th = `<rect x="-22" y="-190" width="44" height="340" rx="22" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="170" r="42" fill="${MW.cold}" stroke="${C.ink}" stroke-width="6"/>`;
      th += `<rect x="-10" y="${150 - 320 * lv}" width="20" height="${320 * lv + 10}" rx="8" fill="${MW.cold}"/>`;
      th += [0, 1, 2, 3, 4].map(i => `<line x1="30" y1="${-160 + i * 70}" x2="48" y2="${-160 + i * 70}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`).join('');
      th += text(0, -250, '−10℃', { size: 70, w: 900, fill: MW.cold });
      th += text(0, 250, '（ヨーロッパの けんきゅう）', { size: 30, w: 700, fill: C.muted });
      out += g(th, { x: 1560, y: 500, o: thO });
    }
    out += zzz(EX(7) + 40, EY - 40, 0.9, t, MW.cold, win(t, c1 + 0.6, c3 + 3.0, 0.4));
    out += kidShow('S', t, 250, 850, { s: 0.56, start: c1 + 4.4, n: 0, bubble: false });
    out += talkBubble('S', 330, 420, 262, 850 - (KID_HEAD.S[0] + 10) * 0.56, 42);
    // C 春：水に つかって かえる（長崎の 研究では 3月なかば〜5月おわり）
    if (sp > 0) {
      const mo = ['2がつ', '3がつ', '4がつ', '5がつ', '6がつ'], W = 170, X0 = -W * 2.5;
      let cal = `<rect x="${X0 - 20}" y="-52" width="${W * 5 + 40}" height="104" rx="24" fill="#fff" filter="url(#shadow)"/>`;
      cal += `<rect x="${X0 + W * 1.5}" y="-40" width="${W * 2.5}" height="80" rx="16" fill="${MW.spring}" opacity="${0.3 * prog(t, c3 + 1.6, 0.5)}"/>`;
      mo.forEach((m, i) => { cal += text(X0 + W * (i + 0.5), 2, m, { size: 38, w: 900, fill: i >= 1 && i <= 3 ? C.ink : C.muted }) + (i ? `<line x1="${X0 + W * i}" y1="-34" x2="${X0 + W * i}" y2="34" stroke="${C.line}" stroke-width="4"/>` : ''); });
      out += pop(cal, t, c3 + 0.2, 960, 200);
      out += g(text(0, 0, '（ながさきの けんきゅう）', { size: 30, w: 700, fill: C.muted }), { x: 1610, y: 200, o: prog(t, c3 + 0.6, 0.4) });
      // 春の 雨
      const rO = win(t, c3 + 1.6, c3 + 4.2, 0.4);
      if (rO > 0) for (let i = 0; i < 14; i++) { const x = CX - 240 + rnd(i, 61) * 480, y = 270 + ((rnd(i, 62) * 300 + t * 420) % 300); if (y < WY - 10) out += `<path d="M ${x} ${y} l -6 26" stroke="${MW.waterDk}" stroke-width="6" stroke-linecap="round" opacity="${0.7 * rO}"/>`; }
      out += tag(EX(6) + 40, WY + 70, 1500, 640, 'ボウフラ', prog(t, c3 + 5.0, 0.3), { col: MW.larvaDk, size: 40 });
      out += pop(badge('はる：たまごが かえる', { fill: MW.spring, size: 46 }), t, c3 + 4.6, CX, 815 - 2);
    }
    return out;
  },
});

// 7. アカイエカの なかま：秋に ペアに なったあと、メスだけが、花の みつで あぶらを ためて、かくれて 冬を こす
const HIDE = [[330, 648, 170], [430, 652, 195], [590, 648, 180], [690, 652, 165], [1270, 540, -60], [1350, 470, -15], [1440, 468, 20], [1520, 540, 62], [1300, 620, -80]];
SCENES.push({
  id: 'adult',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), c5 = cue(5);
    let out = `<rect width="1920" height="1080" fill="#ece6f3"/>` + topBadge();
    const p4 = prog(t, c4 - 0.4, 0.6);
    if (p4 < 1) {
      // 夜の しるしと 名前
      out += pop(moonIcon(-370, 0, 34) + g(badge('よるに さす アカイエカの なかま', { fill: MW.brown, size: 44 }), { x: 30 }), t, 0.4, 960, 190, { end: c4 - 0.4 });
      // えだ（秋の 葉）
      const twO = prog(t, 0.3, 0.5) * (1 - prog(t, c2 - 0.3, 0.5));
      out += g(`<path d="M 240 660 Q 900 620 1680 650" fill="none" stroke="#8a6a3c" stroke-width="22" stroke-linecap="round"/>` +
        [[360, 640, -30, '#e0913a'], [560, 632, 20, '#c9632e'], [1420, 628, -20, '#e0913a'], [1560, 640, 30, '#d9b23a']].map(([x, y, r, c]) => `<ellipse cx="${x}" cy="${y - 34}" rx="20" ry="40" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join(''), { o: twO });
      // メス：右から 来て えだに とまる → 花へ（左へ）とぶ → みつを すって あぶらを ためる
      const FX = 600, FY = 520;  // 花の まん中
      const inA = eo(prog(t, c0 + 0.3, 1.2)), toF = eio(prog(t, c2 + 0.1, 1.7));
      const fat = eo(prog(t, c2 + 3.8, 2.6)), sip = prog(t, c2 + 2.2, 0.5);
      out += g(flower(FX, FY, 1.1, '#f6a9c0', 300), { o: prog(t, c2 + 0.1, 0.5) });
      const fx = lerp(lerp(1700, 800, inA), FX + 96, toF), ffy = lerp(lerp(300, 634, inA), FY - 14, toF) - Math.sin(toF * Math.PI) * 20;
      if (inA < 1 || (toF > 0 && toF < 1)) out += mqFly(fx, ffy - 146, 1.3, t, -1, inA < 1 ? 0.4 : (toF < 0.5 ? -0.3 : 0.3), { kind: 'brown' });
      else out += mqAt(fx, ffy, 1.3, t, { kind: 'brown', prob: toF >= 1 ? lerp(0.15, 1, sip) : 0.15, fat });
      // オス：右から 来て となりに とまる →「あきで おしまい」
      const mIn = eo(prog(t, c1 + 0.2, 1.1)), mOut = prog(t, c1 + 3.9, 1.0);
      if (mIn > 0 && mOut < 1) {
        const x = lerp(1800, 1180, mIn), fy = lerp(280, 630, mIn);
        out += g(mIn < 1 ? mqFly(x, fy - 124, 1.1, t, -1, 0.4, { kind: 'brown' }) : mqAt(x, fy, 1.1, t, { kind: 'brown' }), { o: 1 - mOut });
      }
      out += tag(830, 470, 830, 360, 'メス', win(t, c1 + 1.2, c2 - 0.2, 0.3), { col: MW.brown, size: 46 });
      out += tag(1210, 480, 1210, 380, 'オス', win(t, c1 + 1.4, c1 + 4.4, 0.3), { col: C.muted, size: 46 });
      out += g(`<path d="M 0 20 C -50 -20 -30 -60 0 -34 C 30 -60 50 -20 0 20 Z" fill="${MW.spring}"/>`, { x: 1010, y: 430, o: win(t, c1 + 1.9, c1 + 3.7, 0.3), s: 1.5 + Math.sin(t * 6) * 0.08 });
      out += pop(badge('オスは あきで おしまい', { fill: C.muted, size: 40 }), t, c1 + 4.2, 1290, 770, { end: c2 - 0.2 });
      out += pop(badge('メスだけが ふゆを こす', { fill: MW.brown, size: 44 }), t, c1 + 5.6, 620, 770, { end: c2 - 0.2 });
      // 血は すわない・花の みつ・あぶら
      const noB = win(t, c2 + 0.8, cue(3) - 0.2, 0.3);
      if (noB > 0) out += g(`<path d="M 0 -70 C 34 -20 56 8 56 38 A 56 56 0 0 1 -56 38 C -56 8 -34 -20 0 -70 Z" fill="${MW.blood}"/>` + cross(0, 14, 0.9, C.ink) + text(0, 150, 'ちは すわない', { size: 44, w: 900, fill: C.ink }), { x: 1200, y: 300, o: noB });
      out += tag(FX - 40, FY - 10, 250, 380, 'はなの みつ', prog(t, c2 + 2.4, 0.3) * (1 - p4), { col: '#c9632e', size: 42 });
      out += pop(badge('からだに あぶらを ためる', { fill: MW.fatDk, size: 42 }), t, c2 + 4.4, 1130, 720, { end: c4 - 0.4 });
      out += kidShow('B', t, 1640, 850, { s: 0.56, start: c2 + 4.0, n: 0, side: 'left', end: c4 - 0.3 });
    }
    // かくれ場所（縁の下・ほら穴）→ 春に いっせいに 出てくる
    if (p4 > 0) {
      const sp = eio(prog(t, c5 - 0.2, 1.4)), cold = 1 - sp;
      let h = `<rect width="1920" height="1080" fill="${mix(MW.winSky, MW.sprSky, sp)}"/>`;
      // 風（冬だけ）
      if (cold > 0.05) for (let i = 0; i < 5; i++) { const x = ((t * 420 + i * 430) % 2300) - 200, y = 230 + (i % 3) * 34 + i * 6; h += `<path d="M ${x} ${y} q 60 -18 120 0 t 120 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="${0.8 * cold}"/>`; }
      h += `<path d="M 0 720 L 1920 720 L 1920 1080 L 0 1080 Z" fill="${mix(MW.snow, MW.sprG, sp)}"/>`;
      // ほら穴
      h += `<path d="M 1000 722 Q 1040 420 1240 300 Q 1400 220 1560 310 Q 1740 430 1790 722 Z" fill="${MW.cave}"/><path d="M 1180 722 L 1180 560 Q 1180 400 1380 400 Q 1580 400 1580 560 L 1580 722 Z" fill="${MW.caveD}"/>`;
      h += g(`<path d="M 1130 372 Q 1250 272 1400 262 Q 1540 262 1650 372 Q 1520 322 1400 318 Q 1260 318 1130 372 Z" fill="#fff"/>`, { o: cold });
      // 家と 縁の下
      h += `<path d="M 120 340 L 480 190 L 840 340 Z" fill="#c0624c"/><rect x="190" y="340" width="580" height="262" fill="#f4ead8"/><rect x="560" y="400" width="130" height="110" fill="#bfe0f2" stroke="#8a6a3c" stroke-width="8"/><rect x="280" y="420" width="120" height="182" fill="#a8744a"/>`;
      h += g(`<path d="M 150 322 L 480 186 L 810 322 L 760 318 L 480 216 L 200 318 Z" fill="#fff"/>`, { o: cold });
      h += `<rect x="209" y="622" width="542" height="100" fill="${MW.caveD}" opacity="0.6"/><rect x="170" y="600" width="620" height="24" fill="${MW.wood}"/>` + [200, 480, 760].map(x => `<rect x="${x - 9}" y="624" width="18" height="96" fill="${MW.woodDk}"/><rect x="${x - 24}" y="708" width="48" height="16" rx="4" fill="#9aa3a8"/>`).join('');
      // じっと している メス → 春に 出ていく
      HIDE.forEach(([x, y, r], i) => {
        const st = c5 + 1.3 + ((i * 5) % 9) * 0.26, u = prog(t, st, 2.4);
        if (u <= 0) { h += restM(x, y, 2.6, r); return; }
        if (u >= 1) return;
        const house = i < 4, ex = house ? 880 : 1380, ey = house ? 676 : 640, tx = house ? 1200 + i * 150 : 900 - (i - 4) * 150, ty = -160;
        const a = eo(clamp(u / 0.3)), b = clamp((u - 0.3) / 0.7);
        const px = u < 0.3 ? lerp(x, ex, a) : lerp(ex, tx, b), py = u < 0.3 ? lerp(y, ey, a) : lerp(ey, ty, b * b);
        h += mqFly(px, py, 0.55, t, house ? 1 : -1, u < 0.3 ? 0 : -1.2, { kind: 'brown' });
      });
      h += zzz(700, 590, 0.8, t, MW.cold, cold * prog(t, c4 + 2.0, 0.4)) + zzz(1600, 430, 0.9, t, '#fff', cold * prog(t, c4 + 2.6, 0.4));
      h += snowfall(t, cold * 0.9, 26, 9, 720);
      if (sp > 0.4) [[100, 760], [900, 770], [960, 800], [1840, 760]].forEach(([x, y], i) => { h += pop(flower(0, 0, 0.3, i % 2 ? '#f6a9c0' : '#ffd66b', 110), t, c5 + 0.9 + i * 0.2, x, y - 30); });
      h += topBadge();
      h += tag(480, 676, 480, 792, 'えんのした', prog(t, c4 + 0.9, 0.3), { size: 44 });
      h += tag(1380, 660, 1380, 792, 'ほらあな', prog(t, c4 + 2.0, 0.3), { size: 44 });
      h += pop(badge('かぜの あたらない ところで、じっと', { fill: MW.cold, size: 42 }), t, c4 + 3.2, 1060, 150, { end: c5 - 0.2 });
      h += pop(badge('はる：いっせいに でて くる', { fill: MW.spring, size: 46 }), t, c5 + 1.0, 1060, 150);
      out += g(h, { o: p4 });
    }
    return out;
  },
});

// 8. 春の蚊は、近くで 冬を こしていた（ヒトスジシマカが 動くのは 半径100mくらい）
SCENES.push({
  id: 'near',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const sp = eio(prog(t, c1 - 0.5, 1.4));
    let out = `<rect width="1920" height="1080" fill="#d3e8bd"/>`;
    // 上から 見た 家の まわり
    out += `<path d="M -20 930 Q 900 850 1940 940 L 1940 1100 L -20 1100 Z" fill="#cfc7b6"/>`;
    out += `<rect x="190" y="330" width="380" height="320" rx="10" fill="#c0624c"/><line x1="190" y1="490" x2="570" y2="490" stroke="#9c4a38" stroke-width="10"/><rect x="570" y="440" width="150" height="16" fill="#cfc7b6"/>`;
    [[120, 800, 76], [1790, 190, 70], [1500, 860, 80], [330, 170, 0]].forEach(([x, y, r]) => { if (r) out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#5aa85a"/><circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}" fill="#72bd6c"/>`; });
    const BX = 1000, BY = 500;
    out += `<circle cx="${BX}" cy="${BY}" r="50" fill="${MW.metalDk}"/><circle cx="${BX}" cy="${BY}" r="38" fill="${MW.water}"/>`;
    out += `<circle cx="640" cy="640" r="26" fill="${MW.potDk}"/><circle cx="640" cy="640" r="16" fill="#6fb36a"/><circle cx="700" cy="670" r="22" fill="${MW.potDk}"/><circle cx="700" cy="670" r="13" fill="#6fb36a"/>`;
    out += text(380, 420, 'いえ', { size: 50, w: 900, fill: '#fff' }) + text(BX, BY + 84, 'バケツ', { size: 32, w: 900, fill: C.muted });
    // 冬の 雪
    out += `<rect width="1920" height="1080" fill="#fff" opacity="${0.6 * (1 - sp)}"/>` + snowfall(t, (1 - sp) * 0.8, 20, 13);
    out += topBadge();
    // 冬：どちらも 近くで
    const wO = 1 - prog(t, c1 - 0.5, 0.4);
    if (wO > 0) {
      out += pop(badge('ちかくで ふゆを こして いた', { fill: MW.cold, size: 48 }), t, c0 + 0.4, 1200, 150, { end: c1 - 0.5 });
      const call = (x, y, tx, ty, inner, lab, st) => g(`<line x1="${tx}" y1="${ty}" x2="${x}" y2="${y}" stroke="${MW.cold}" stroke-width="6" stroke-linecap="round" stroke-dasharray="4 16"/>`, { o: prog(t, st, 0.3) * wO }) +
        pop(`<circle r="120" fill="#fff" stroke="${MW.cold}" stroke-width="9"/>` + inner + g(badge(lab, { fill: MW.cold, size: 36, pad: 24 }), { y: 128 }), t, st, x, y, { end: c1 - 0.5 });
      out += call(1340, 380, BX + 30, BY - 30, [-56, 0, 56].map((x, i) => egg(x, 10 + (i % 2) * 8, 1.5, 76)).join('') + zzz(30, -30, 0.8, t), 'たまごで', c0 + 1.2);
      out += call(700, 250, 520, 400, `<g transform="translate(-8 -4) scale(0.62)">${mq(t, { kind: 'brown', fat: 1 })}</g>` + zzz(40, -50, 0.7, t), 'おとなの メスで', c0 + 2.2);
    }
    // 春：動くのは 半径100mくらい
    const R = 290, rk = eo(prog(t, c1 + 0.4, 1.0));
    if (rk > 0) {
      out += `<circle cx="${BX}" cy="${BY}" r="${R * rk}" fill="${C.yellow}" fill-opacity="0.18" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="22 16"/>`;
      const ak = prog(t, c1 + 1.5, 0.5);
      out += g(arrow2(BX + 56, BY, BX + R - 6, BY, C.ochre, 9) + `<rect x="${BX + 185 - 180}" y="${BY - 88}" width="360" height="60" rx="30" fill="#fff"/>` + text(BX + 185, BY - 56, '100メートル くらい', { size: 34, w: 900, fill: C.ochre }), { o: ak });
      out += pop(badge('ヒトスジシマカが うごく ところ', { fill: C.ochre, size: 46 }), t, c1 + 0.6, 1200, 150);
      // 円の 中を とぶ蚊（進む向きに 頭を 向ける）
      const mo = prog(t, c1 + 1.0, 0.5);
      out += g(mqPath(u => BX - 30 + 200 * Math.cos(u * 0.9), u => BY + 100 + 110 * Math.sin(u * 0.9) * Math.cos(u * 0.45), 0.5, t, { kind: 'tiger' }), { o: mo });
    }
    // 冬に 卵だった 場所の 近くで 育つ
    const gO = prog(t, c2 - 0.2, 0.4);
    if (gO > 0) {
      let c = card(500, 580) + text(0, -240, 'ちかくで そだつ', { size: 42, w: 900, fill: C.accent });
      const row = (y, pic, lab, st) => pop(pic + text(60, 0, lab, { size: 44, w: 900, anchor: 'start' }), t, st, 0, y);
      c += row(-150, egg(-110, 0, 1.6, 76), 'たまご', c2 + 0.4);
      c += row(-10, `<line x1="-170" y1="-34" x2="-50" y2="-34" stroke="${MW.waterDk}" stroke-width="5"/>` + larva(-130, -34, 0.6, t), 'ボウフラ', c2 + 2.2);
      c += row(160, `<g transform="translate(-120 -20) scale(0.5)">${mq(t, { kind: 'tiger' })}</g>`, 'おとな', c2 + 3.6);
      [[-84, c2 + 1.6], [72, c2 + 3.0]].forEach(([y, st]) => { c += g(`<path d="M -110 ${y - 16} L -110 ${y + 12} M -124 ${y} L -110 ${y + 18} L -96 ${y}" fill="none" stroke="${C.muted}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, st, 0.3) }); });
      out += g(c, { x: 1620, y: 520, o: gO });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, as = 'ちかくで、たまごや おとなの すがたで まって いる';
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, as, { size: fit(as, 1060, 50, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ヒトスジシマカは たまごで', MW.tiger], ['アカイエカは おとなの メスで', MW.brown], ['はるに ちかくから でて くる', MW.spring]], t, 960, 600, { start: 2.4, step: 1.1, size: 38, gap: 30 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const okIcon = `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
      const items = [
        [g(eyeIcon(0.3)), 'みずが たまる いれものを、おとなと さがす', C.ink, cue(1)],
        [g(eyeIcon(0.3)), 'うけざらや バケツの、みずぎわの すこし うえを みる', C.ink, cue(2)],
        [warnIcon(0.5), 'たまごは ちいさい。さわらずに、みるだけ', C.red, cue(3)],
        [okIcon, 'たまった みずは、おとなに すてて もらう', C.accent, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 340 + i * 120); });
      // 絵：入れもの → 水ぎわの 少し上 → さわらない → 大人が すてる
      const PX = 1570, PYc = 510;
      let p = card(540, 560, { fill: '#fff' });
      const ph1 = 1 - prog(t, cue(2) - 0.3, 0.4);
      if (ph1 > 0) p += g(potSaucer(-120, 150, 1.2) + bucketSide(130, 150, 1.25) + flake(-190, -190, 22, 1) + flake(180, -160, 18, 1) + flake(0, -220, 16, 1), { o: ph1 });
      const ph2 = prog(t, cue(2) - 0.1, 0.4) * (1 - prog(t, cue(4) - 0.3, 0.4));
      if (ph2 > 0) {
        let q = bucketCut(0, -150, 400, 300, 40);
        q += `<rect x="-176" y="-20" width="352" height="50" rx="12" fill="${C.yellow}" opacity="${0.35 + 0.2 * Math.sin(t * 5)}" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="14 10"/>`;
        q += [-120, -60, 0, 60, 120].map((x, i) => egg(x, 8 + (i % 2) * 6, 0.7, 76)).join('');
        q += text(0, 100, 'みず', { size: 34, w: 900, fill: MW.waterDk });
        const no = prog(t, cue(3) + 0.3, 0.4);
        q += g(text(0, 0, 'ここを みる', { size: 40, w: 900, fill: C.ochre }), { y: -200, o: 1 - no });
        if (no > 0) q += g(`<g transform="translate(96 -92) rotate(180) scale(1.05)" stroke="${CH.skinShade}" stroke-width="4" stroke-linejoin="round"><rect x="-34" y="-10" width="68" height="74" rx="26" fill="${CH.skin}"/>${[-25, -8, 9, 26].map((x, i) => `<rect x="${x - 8}" y="${-62 - (i === 1 || i === 2 ? 10 : 0)}" width="16" height="70" rx="8" fill="${CH.skin}"/>`).join('')}<rect x="30" y="0" width="16" height="50" rx="8" fill="${CH.skin}" transform="rotate(-40 30 0)"/><rect x="-30" y="16" width="60" height="44" rx="20" fill="${CH.skin}" stroke="none"/></g>` + cross(96, -70, 0.75) + text(-70, -200, 'さわらない', { size: 44, w: 900, fill: C.red }), { o: no });
        p += g(q, { o: ph2 });
      }
      const ph4 = prog(t, cue(4) - 0.1, 0.4);
      if (ph4 > 0) {
        const tip = eio(prog(t, cue(4) + 0.6, 1.0));
        let q = `<g transform="translate(-40 60) rotate(${-105 * tip})">${bucketSide(0, 60, 1.3).replace(MW.water, tip > 0.6 ? MW.inner : MW.water)}</g>`;
        const pour = win(t, cue(4) + 1.1, cue(4) + 3.4, 0.4);
        if (pour > 0) q += g(`<path d="M -150 -6 Q -210 40 -200 190" fill="none" stroke="${MW.water}" stroke-width="30" stroke-linecap="round"/><ellipse cx="-200" cy="200" rx="90" ry="18" fill="${MW.water}"/>`, { o: pour });
        q += text(0, -210, 'おとなが すてる', { size: 42, w: 900, fill: C.accent });
        p += g(q, { o: ph4 });
      }
      b += pop(p, t, cue(1) + 0.4, PX, PYc);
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「か」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
