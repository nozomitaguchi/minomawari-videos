// みのまわり図鑑 動画「おなじ いきなのに、『はーっ』は あったかくて『ふーっ』は つめたいのは どうして？」
// 出どころ：everyday-trivia trivia/breath-warm-cool.md（メモ：ideas/notes/breath-warm-cool.md）
// 色の約束：あたたかい いき＝あか・オレンジ、へやの くうき（ひんやり）＝あお
// 向きの約束：かおは ひだり（みぎむき）、ては みぎ。いきは ひだりから みぎへ すすむ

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
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const f1 = v => (Math.round(v * 10) / 10).toString();
const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
const wrapX = (x, W) => ((x % W) + W) % W;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const eioInv = y => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
function arcArrow(cx, cy, r, a0, a1, col, w = 12, dir = 1) {
  const h = w * 2.6, back2 = deg(h * 0.7 / r) * dir;
  const s = pol(cx, cy, r, a0), e = pol(cx, cy, r, a1), e2 = pol(cx, cy, r, a1 - back2);
  const large = Math.abs(a1 - back2 - a0) > 180 ? 1 : 0, ta = rad(a1 + 90 * dir - 8 * dir);
  return `<path d="M${f1(s[0])} ${f1(s[1])}A${r} ${r} 0 ${large} ${dir > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(e[0])} ${f1(e[1])} L ${f1(e[0] - Math.cos(ta - 0.5) * h)} ${f1(e[1] - Math.sin(ta - 0.5) * h)} L ${f1(e[0] - Math.cos(ta + 0.5) * h)} ${f1(e[1] - Math.sin(ta + 0.5) * h)} Z" fill="${col}"/>`;
}
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const wipe = (id, cx, cy, r, inner) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fdf3d8"/><g clip-path="url(#${id})">${inner}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`;

// ---------- いきの道具 ----------
const BW = {
  warm: '#ee6a3a', warmD: '#c2441c', warmSoft: '#f7b79a', cool: '#4f9fd8', coolD: '#2c6fa6', coolSoft: '#bcdcf2',
  skin: '#f6d6bd', skinD: '#e2b596', hair: '#4b3226', lip: '#b1574c', shirt: '#5f9e86', shirtD: '#4f8873', sleeve: '#e0715f', ink: '#2a2924', room: '#eaf3f8',
};
// よこがお（みぎむき）。x, y：あたまの まんなか。s：おおきさ（あたまの はんけい 100s）。mouth：'ha'（おおきく あける）| 'fu'（すぼめる）| 'smile' | 'o'
function face(x, y, s, mouth = 'smile', { eye = 'open', blush = 1, shirt = BW.shirt } = {}) {
  let o = '';
  o += `<path d="M-74 86Q-96 110 -100 250H86Q84 130 52 92Z" fill="${shirt}"/>`;
  o += `<rect x="-36" y="70" width="62" height="50" rx="20" fill="${BW.skinD}"/>`;
  o += `<circle cx="-10" cy="-6" r="106" fill="${BW.hair}"/>`;
  o += `<circle cx="0" cy="0" r="100" fill="${BW.skin}"/>`;
  o += `<circle cx="100" cy="6" r="13" fill="${BW.skin}"/>`;
  o += `<path d="M44 -98A106 106 0 0 0 -112 22Q-104 60 -78 74Q-52 30 -40 -40Q0 -62 44 -98Z" fill="${BW.hair}"/>`;
  o += `<ellipse cx="-26" cy="14" rx="15" ry="20" fill="${BW.skinD}"/>`;
  o += `<circle cx="-112" cy="-40" r="12" fill="#f6b500"/><path d="M-116 -34Q-170 -10 -150 70Q-124 40 -108 -20Z" fill="${BW.hair}"/>`;
  if (eye === 'smile') o += `<path d="M38 -12Q50 -26 62 -12" fill="none" stroke="${BW.ink}" stroke-width="6" stroke-linecap="round"/>`;
  else o += `<ellipse cx="50" cy="-14" rx="9" ry="${eye === 'wide' ? 14 : 12}" fill="${BW.ink}"/><circle cx="53" cy="-18" r="3.4" fill="#fff"/>`;
  o += `<circle cx="34" cy="34" r="17" fill="#f2a99a" opacity="${0.75 * blush}"/>`;
  if (mouth === 'ha') o += `<ellipse cx="80" cy="50" rx="15" ry="22" fill="${BW.lip}" transform="rotate(-12 80 50)"/><ellipse cx="78" cy="58" rx="8" ry="9" fill="#e8928a" transform="rotate(-12 80 50)"/>`;
  else if (mouth === 'fu') o += `<ellipse cx="96" cy="50" rx="13" ry="11" fill="${BW.skin}"/><ellipse cx="103" cy="50" rx="5.5" ry="6.5" fill="${BW.lip}"/>`;
  else if (mouth === 'o') o += `<ellipse cx="86" cy="50" rx="8" ry="10" fill="${BW.lip}"/>`;
  else o += `<path d="M66 44Q80 58 92 42" fill="none" stroke="${BW.lip}" stroke-width="6" stroke-linecap="round"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})">${o}</g>`;
}
const mouthPt = (x, y, s, mouth) => [x + (mouth === 'fu' ? 110 : 98) * s, y + 50 * s];
// て（てのひらが ひだりを むく）。x, y：てのひらの まんなか。s：おおきさ。glow：-1（ひんやり あお）〜 1（ぽかぽか あか）
function palm(x, y, s, { glow = 0, wave = 0 } = {}) {
  let o = '';
  if (glow !== 0) o += `<ellipse cx="30" cy="0" rx="120" ry="200" fill="${glow > 0 ? BW.warm : BW.cool}" opacity="${f1(0.42 * Math.abs(glow))}" filter="url(#glow)"/>`;
  o += `<rect x="6" y="150" width="96" height="150" rx="16" fill="${BW.sleeve}"/>`;
  o += `<path d="M6 150V-40Q4 -150 30 -170Q54 -176 60 -150Q82 -160 90 -130Q102 -40 100 150Z" fill="${BW.skin}" stroke="${BW.skinD}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M10 90Q-36 70 -26 10Q-16 -14 6 0" fill="${BW.skin}" stroke="${BW.skinD}" stroke-width="5" stroke-linejoin="round"/>`;
  o += `<path d="M60 -150V-70M34 -40V30" stroke="${BW.skinD}" stroke-width="4" stroke-linecap="round" opacity="0.7"/>`;
  if (glow !== 0) o += `<path d="M6 150V-40Q4 -150 30 -170Q54 -176 60 -150Q82 -160 90 -130Q102 -40 100 150Z" fill="${glow > 0 ? '#f08a6a' : '#8fc3ea'}" opacity="${f1(0.4 * Math.abs(glow))}"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(wave)}) scale(${s})">${o}</g>`;
}
const dot = (x, y, r, col, o = 1) => (o <= 0.01 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${col}" opacity="${f1(o)}"/>`);
// へやの くうき（うすい あおの つぶが ふわふわ）
function roomAir(t, n = 46, o = 0.5, box = [80, 150, 1840, 830]) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = box[0] + rnd(i, 1) * (box[2] - box[0]) + Math.sin(t * 0.6 + i) * 14, y = box[1] + rnd(i, 2) * (box[3] - box[1]) + Math.cos(t * 0.5 + i * 1.7) * 12; s += dot(x, y, 9 + rnd(i, 3) * 6, BW.coolSoft, o); }
  return s;
}
// 「はーっ」：あたたかい いきが ゆっくり ひろがりながら てに とどく。k：つよさ 0〜1
function haFlow(t, mx, my, hx, k = 1, n = 22) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = ((t * 0.2 + i / n + rnd(i, 5) * 0.05) % 1), x = lerp(mx + 16, hx - 20, p), sp = lerp(18, 150, Math.pow(p, 0.8));
    const y = my + (rnd(i, 6) - 0.5) * 2 * sp + Math.sin(t * 1.3 + i) * 6;
    s += dot(x, y, lerp(16, 46, p), i % 3 ? BW.warm : BW.warmSoft, 0.55 * k * Math.min(1, p * 8) * Math.min(1, (1 - p) * 6));
  }
  return s;
}
// 「ふーっ」：ほそくて はやい いき。すすむ うちに へやの くうき（あお）が まざる。mixOn：まきこみを みせる
function fuFlow(t, mx, my, hx, k = 1, { mixOn = true, n = 34, plain = false } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = ((t * 1.25 + i / n + rnd(i, 7) * 0.07) % 1), x = lerp(mx + 10, hx - 16, p), sp = lerp(7, mixOn ? 92 : 40, Math.pow(p, 1.1));
    const y = my + (rnd(i, 8) - 0.5) * 2 * sp;
    const col = plain ? '#c9d3d9' : mixOn ? mix(BW.warm, BW.cool, clamp(p * 1.25 + (rnd(i, 9) - 0.5) * 0.25)) : BW.warm;
    s += dot(x, y, lerp(9, mixOn ? 30 : 16, p), col, 0.75 * k * Math.min(1, p * 10) * Math.min(1, (1 - p) * 8));
    s += k > 0.2 ? `<line x1="${f1(x - 46)}" y1="${f1(y)}" x2="${f1(x - 12)}" y2="${f1(y)}" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity="${f1(0.35 * k * Math.min(1, p * 10) * Math.min(1, (1 - p) * 8))}"/>` : '';
  }
  return s;
}
// まわりの へやの くうき（あお）が、はやい いきに すいこまれて いく
function entrain(t, mx, my, hx, k = 1, n = 26) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const q = ((t * 0.55 + i / n) % 1), side = i % 2 ? 1 : -1, x0 = lerp(mx + 60, hx - 330, rnd(i, 11));
    const x = x0 + eo(q) * 250 * (0.6 + q), y = my + side * lerp(250 + rnd(i, 12) * 60, 14, Math.pow(q, 0.7));
    s += dot(x, y, 15, BW.cool, 0.8 * k * Math.min(1, q * 6) * Math.min(1, (1 - q) * 5));
  }
  return s;
}
// おんどけい（すうじは ださない）。x, y：まんなか。h：たかさ。lv：0〜1
function thermo(x, y, h, lv, col = BW.warm) {
  const w = 34, top = y - h / 2, bot = y + h / 2, ly = lerp(bot - 6, top + 14, clamp(lv));
  return `<rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" rx="${w / 2}" fill="#fff" stroke="${BW.ink}" stroke-width="5"/>` +
    `<rect x="${x - 7}" y="${f1(ly)}" width="14" height="${f1(bot - ly + 10)}" fill="${col}"/>` +
    `<circle cx="${x}" cy="${bot + 20}" r="30" fill="${col}" stroke="${BW.ink}" stroke-width="5"/>` +
    [0.2, 0.4, 0.6, 0.8].map(k => `<line x1="${x + 6}" y1="${f1(lerp(bot, top, k))}" x2="${x + w / 2 - 2}" y2="${f1(lerp(bot, top, k))}" stroke="${BW.ink}" stroke-width="3"/>`).join('');
}
const roomBg = () => `<rect width="1920" height="1080" fill="${BW.room}"/><rect x="0" y="880" width="1920" height="200" fill="#e3ebe6"/>`;
const snowWindow = (x, y, t) => {
  let s = `<rect x="${x - 170}" y="${y - 130}" width="340" height="260" rx="14" fill="#cfe4f2" stroke="#b9a58a" stroke-width="14"/><path d="M${x} ${y - 130}V${y + 130}M${x - 170} ${y}H${x + 170}" stroke="#b9a58a" stroke-width="8"/>`;
  for (let i = 0; i < 14; i++) { const px = x - 150 + rnd(i, 21) * 300, py = y - 120 + ((rnd(i, 22) * 240 + t * (26 + rnd(i, 23) * 20)) % 240); s += dot(px, py, 5 + rnd(i, 24) * 3, '#fff', 0.95); }
  return s;
};
const word = (x, y, str, o = 1, { col = BW.warmD, size = 64, s = 1 } = {}) => g(text(0, 0, str, { size, w: 900, fill: col, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x, y, o, s });

const OPTS = [['①', '「ふーっ」は へやの くうきを まきこむ'], ['②', '「はーっ」の ほうが おんどが たかい'], ['③', '「ふーっ」は くちの なかで ひやされる']];
const RIG = { fx: 400, fy: 480, fs: 1.5, hx: 1420, hy: 520, hs: 1.15 };

// 1. つかみ：はーっは ぽかぽか、ふーっは ひんやり
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    const { fx, fy, fs, hx, hy, hs } = RIG;
    let out = roomBg() + snowWindow(960, 250, t);
    const fuOn = t >= c2 + 0.9, haK = win(t, cueF(0, 0.45), c2 + 0.3, 0.5), fuK = win(t, cueF(2, 0.5), c4 - 0.3, 0.4);
    const md = haK > 0.2 ? 'ha' : fuK > 0.2 ? 'fu' : t > c3 ? 'o' : 'smile';
    const [mx, my] = mouthPt(fx, fy, fs, md === 'fu' ? 'fu' : 'ha');
    const warmG = clamp(prog(t, cueF(0, 0.6), 1.2) - prog(t, c2 + 0.2, 0.8)), coolG = clamp(prog(t, cueF(2, 0.62), 0.8) - prog(t, c4 - 0.3, 0.6));
    out += haFlow(t, mx, my, hx, haK) + fuFlow(t, mx, my, hx, fuK, { plain: true, mixOn: false });
    out += palm(hx, hy, hs, { glow: warmG - coolG });
    out += face(fx, fy, fs, md, { eye: warmG > 0.5 ? 'smile' : coolG > 0.5 ? 'wide' : 'open' });
    out += word(mx + 150, my - 150, 'はーっ', haK, { col: BW.warmD, size: 84 });
    out += word(mx + 170, my - 130, 'ふーっ', fuK, { col: BW.coolD, size: 84 });
    out += lab(hx + 40, 190, 'ぽかぽか', warmG, { col: BW.warmD, size: 60 });
    out += lab(hx + 40, 190, 'ひんやり', coolG, { col: BW.coolD, size: 60 });
    out += word(hx + 300, hy - 130, 'あれ？', win(t, cueF(2, 0.62), c3 - 0.2, 0.25), { col: BW.ink, size: 64 });
    // おなじ くち・おなじ いき
    const sO = win(t, c3 + 0.1, c4 + 1.2, 0.3);
    out += tag(mx - 14, my, 760, 820, 'おなじ くち・おなじ いき', sO, { col: C.ink, size: 50 });
    out += pop(bigQ(190), t, c4 + 1.0, 960, 560);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: c0 + 1.5, n: 0, bubble: false });
    out += talkBubble('S', 1722, 500, 1768, 850 - (KID_HEAD.S[0] + 12) * 0.5, 40);
    out += topBadge();
    // 題名
    const tt0 = cueE(4) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      const T2 = (inner, y, st) => g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T2(`<tspan fill="${BW.warmD}">「はーっ」</tspan>は あったかいのに`, 330, tt0 + 0.6);
      out += T2(`<tspan fill="${BW.coolD}">「ふーっ」</tspan>は どうして つめたいの？`, 480, tt0 + 1.1);
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const f2 = 0.8, yy = 780, [ax, ay] = mouthPt(520, yy, f2, 'ha'), [bx, by] = mouthPt(1180, yy, f2, 'fu');
        out += g(haFlow(t, ax, ay, 880, 1, 12) + face(520, yy, f2, 'ha', { eye: 'smile' }) + fuFlow(t, bx, by, 1560, 1, { n: 16, plain: true, mixOn: false }) + face(1180, yy, f2, 'fu'), { o: bo });
      }
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = '「ふーっ」は、どうして つめたいの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(face(-40, 0, 0.62, 'fu') + text(120, -80, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1690, 300);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 620, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. いきの おんどは ほとんど おなじ。ちがうのは はやさ
SCENES.push({
  id: 'same',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg();
    const rows = [['ha', 310, '「はーっ」', BW.warmD], ['fu', 640, '「ふーっ」', BW.coolD]];
    const spd = prog(t, c3 - 0.2, 0.4), palmO = prog(t, c2 - 0.2, 0.4);
    rows.forEach(([md, y, name, col], i) => {
      const fs = 0.82, fx = 330, [mx, my] = mouthPt(fx, y, fs, md), hx = 1560;
      out += `<rect x="90" y="${y - 150}" width="1740" height="300" rx="36" fill="#fff" opacity="0.7"/><clipPath id="sm${i}"><rect x="90" y="${y - 150}" width="1740" height="300" rx="36"/></clipPath><g clip-path="url(#sm${i})">`;
      // いき
      if (md === 'ha') out += haFlow(t, mx, my, hx, 1, 14); else out += fuFlow(t, mx, my, hx, 1, { n: 22, mixOn: palmO > 0 });
      out += face(fx, y, fs, md, { eye: 'open' }) + `</g>`;
      out += g(badge(name, { fill: col, size: 44, pad: 30 }), { x: 180, y: y - 112, o: prog(t, c0 + 0.2 + i * 0.5, 0.3) });
      // くちの すぐ まえの おんどけい：おなじ たかさ
      const tO = prog(t, c1 - 0.3 + i * 0.3, 0.4);
      out += g(thermo(mx + 150, y - 14, 190, 0.82 * eo(prog(t, c1 + i * 0.3, 0.9)), BW.warm), { o: tO * (1 - 0.0) });
      // てのひら と その おんどけい
      if (palmO > 0) {
        out += g(palm(hx, y + 14, 0.62, { glow: md === 'ha' ? eo(prog(t, cueF(2, 0.45), 0.8)) : 0 }), { o: palmO });
        out += g(thermo(hx - 120, y - 14, 190, md === 'ha' ? lerp(0.3, 0.8, eo(prog(t, cueF(2, 0.45), 0.9))) : 0.3, md === 'ha' ? BW.warm : BW.cool), { o: palmO });
      }
      // はやさ
      if (spd > 0) {
        const len = md === 'ha' ? 150 : 430, ax = mx + 330;
        out += g(arrow2(ax, y + 96, ax + len * eo(prog(t, c3 + (md === 'ha' ? 0.3 : cueF(3, 0.62) - c3), 0.6)) + 30, y + 96, col, md === 'ha' ? 26 : 14), { o: prog(t, md === 'ha' ? c3 + 0.3 : cueF(3, 0.62), 0.2) });
        out += lab(ax + (md === 'ha' ? 330 : 620), y + 96, md === 'ha' ? 'ゆっくり' : 'はやい', prog(t, md === 'ha' ? cueF(3, 0.4) : cueF(3, 0.72), 0.3), { col, size: 46 });
      }
    });
    // おなじ
    const eqO = win(t, c1 + 0.9, c2 - 0.3, 0.3);
    const [emx] = mouthPt(330, 0, 0.82, 'ha');
    out += g(`<line x1="${emx + 100}" y1="${310 - 14 - 95 + 190 * 0.18}" x2="${emx + 200}" y2="${310 - 14 - 95 + 190 * 0.18}" stroke="${C.ink}" stroke-width="0"/>`, {});
    out += lab(emx + 440, 478, 'ほとんど おなじ', eqO, { col: C.ink, size: 46 });
    out += lab(960, 475, 'おなじ いき', win(t, cueF(0, 0.55), c1 - 0.3, 0.3), { col: C.ink, size: 50 });
    out += lab(1500, 475, 'あたたかく なるのは「はーっ」だけ', win(t, cueF(2, 0.55), c3 - 0.3, 0.3), { col: BW.warmD, size: 40 });
    out += lab(790, 478, 'ちがうのは はやさ', prog(t, c3 + 0.1, 0.3), { col: C.ink, size: 44 });
    return out + topBadge();
  },
});

// 4. はーっ：あたたかい いきが ゆっくり、そのまま とどく
SCENES.push({
  id: 'ha',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const { fx, fy, fs, hx, hy, hs } = RIG, [mx, my] = mouthPt(fx, fy, fs, 'ha');
    let out = roomBg() + roomAir(t, 40, 0.4);
    const gl = clamp(0.25 + 0.75 * prog(t, c0 + 1.0, c2 - c0));
    out += haFlow(t, mx, my, hx, 1, 26);
    out += palm(hx, hy, hs, { glow: gl });
    out += face(fx, fy, fs, 'ha', { eye: 'smile' });
    out += pop(badge('「はーっ」', { fill: BW.warmD, size: 56, pad: 40 }), t, 0.3, 330, 190);
    out += lab(760, 250, 'ゆっくり', prog(t, cueF(0, 0.5), 0.3), { col: BW.warmD, size: 56 });
    out += g(arrow2(720, 716, 1240, 716, BW.warmD, 26), { o: prog(t, cueF(0, 0.62), 0.3) });
    out += lab(980, 784, 'そのまま とどく', prog(t, cueF(0, 0.7), 0.3), { col: BW.warmD, size: 50 });
    out += lab(1190, 250, 'あたたかさが うつる', win(t, cueF(1, 0.4), c2 - 0.2, 0.3), { col: C.ink, size: 46 });
    out += burst(hx + 40, 190, 'ぽかぽか', t, c2 + 0.4, { col: BW.warmD, size: 60 });
    out += kidShow('K', t, 1690, 850, { s: 0.85, start: c3 - 0.6, n: 0, bubble: false });
    out += talkBubble('K', 1716, 540, 1744, 850 - 215 * 0.85, 44);
    return out + topBadge();
  },
});

// 5. ふーっ：はやい いきが へやの くうきを まきこむ
SCENES.push({
  id: 'fu',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const { fx, fy, fs, hx, hy, hs } = RIG, [mx, my] = mouthPt(fx, fy, fs, 'fu');
    let out = roomBg() + roomAir(t, 56, 0.6);
    const eK = prog(t, cueF(0, 0.42), 0.6);
    out += entrain(t, mx, my, hx, eK);
    out += fuFlow(t, mx, my, hx, prog(t, c0 + 0.3, 0.4), { mixOn: eK > 0.3, n: 40 });
    out += palm(hx, hy, hs, { glow: -prog(t, c2 + 0.3, 1.2) * 0.9 });
    out += face(fx, fy, fs, 'fu');
    out += pop(badge('「ふーっ」', { fill: BW.coolD, size: 56, pad: 40 }), t, 0.3, 330, 190);
    out += tag(mx + 150, my - 12, 640, 300, 'はやい いき', win(t, cueF(0, 0.28), c1 - 0.2, 0.3), { col: BW.warmD, size: 50 });
    // まきこむ やじるし
    const aO = prog(t, cueF(0, 0.5), 0.3);
    [[900, -1], [1120, -1], [900, 1], [1120, 1]].forEach(([x, sd], i) => {
      out += g(`<path d="M${x - 70} ${my + sd * 220}Q${x - 20} ${my + sd * 140} ${x + 50} ${my + sd * 84}" fill="none" stroke="${BW.coolD}" stroke-width="12" stroke-linecap="round"/><path d="M${x + 66} ${my + sd * 70}L${x + 20} ${my + sd * 76}L${x + 44} ${my + sd * 116}Z" fill="${BW.coolD}"/>`, { o: aO });
    });
    out += lab(1130, 190, 'へやの くうきを まきこむ', prog(t, cueF(0, 0.6), 0.3), { col: BW.coolD, size: 48 });
    out += lab(600, 800, 'へやの くうきは ひんやり', win(t, c1 + 0.2, c2 - 0.2, 0.3), { col: BW.coolD, size: 46 });
    // いろの うつりかわり
    const bO = prog(t, c2 + 0.2, 0.4);
    out += g(`<linearGradient id="fugr" x1="0" x2="1"><stop offset="0" stop-color="${BW.warm}"/><stop offset="0.75" stop-color="${BW.cool}"/></linearGradient><rect x="${mx + 60}" y="772" width="${hx - mx - 120}" height="22" rx="11" fill="url(#fugr)"/>` +
      ctext(mx + 150, 826, 'あたたかい いき', { size: 34, w: 900, fill: BW.warmD }) + ctext(hx - 250, 826, 'へやの くうきに ちかい', { size: 34, w: 900, fill: BW.coolD }), { o: bO });
    out += burst(1680, 270, 'ひんやり', t, cueF(2, 0.55), { col: BW.coolD, size: 56 });
    out += kidShow('B', t, 1760, 850, { s: 0.56, start: c3 - 0.6, n: 0, bubble: false, look: [-7, -3] });
    out += talkBubble('B', 1650, 500, 1754, 850 - (KID_HEAD.B[0] + 10) * 0.56, 42);
    return out + topBadge();
  },
});

// 6. ての まわりの あたたかい くうきの そうも ふきとばす
SCENES.push({
  id: 'layer',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + roomAir(t, 40, 0.45);
    const hx = 1060, hy = 520, hs = 1.5;
    const blow = prog(t, c2 + 0.5, 0.5), off = eo(prog(t, c2 + 0.9, 1.6));
    // あたたかい くうきの そう（てのひらの すぐ そば）
    const lO = prog(t, c1 + 0.2, 0.6);
    for (let i = 0; i < 34; i++) {
      const by = hy - 250 + rnd(i, 31) * 480, bx = hx - 26 - rnd(i, 32) * 70 + Math.sin(t * 1.4 + i) * 5;
      const dir = by < hy ? -1 : 1, fly = off * (0.5 + rnd(i, 33) * 0.9);
      out += dot(bx + fly * 60, by + dir * fly * 420, 20 + rnd(i, 34) * 10, i % 3 ? BW.warm : BW.warmSoft, 0.6 * lO * (1 - clamp(fly * 1.1)));
    }
    out += g(`<path d="M${hx - 110} ${hy - 270}Q${hx - 150} ${hy} ${hx - 110} ${hy + 240}" fill="none" stroke="${BW.warmD}" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round"/>`, { o: lO * (1 - off) });
    // はやい いき（ひだりから）
    if (blow > 0) {
      out += fuFlow(t, 351, hy, hx, blow, { mixOn: true, n: 36 });
      out += g(face(230, hy - 55, 1.1, 'fu'), { o: blow });
    }
    out += palm(hx, hy, hs, { glow: 0.5 * lO * (1 - off) - 0.8 * prog(t, c3 - 0.2, 1.0) });
    out += burst(560, 420, 'もう ひとつ！', t, 0.5, { col: C.ink, size: 60, end: c1 + 0.2 });
    out += tag(hx - 100, hy - 200, 520, 190, 'あたたかい くうきの うすい そう', win(t, cueF(1, 0.45), c2 + 0.6, 0.3), { col: BW.warmD, size: 46 });
    out += lab(1560, 300, 'ての ねつで あたたまる', win(t, cueF(1, 0.2), c2 - 0.2, 0.3), { col: C.ink, size: 44 });
    out += burst(1500, 300, 'ふきとばす', t, cueF(2, 0.5), { col: BW.coolD, size: 60, end: c3 - 0.1 });
    out += g(arrow2(hx - 60, hy - 300, hx + 10, hy - 420, BW.warmD, 14) + arrow2(hx - 60, hy + 290, hx + 10, hy + 390, BW.warmD, 14), { o: win(t, c2 + 0.9, c3 + 0.5, 0.3) });
    out += burst(1520, 300, 'よけいに つめたい', t, cueF(3, 0.3), { col: BW.coolD, size: 52 });
    return out + topBadge();
  },
});

// 7. うちわも おなじ ／ ふとんは はんたい
function uchiwa(x, y, r, s = 1) {
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${s})"><rect x="-8" y="60" width="16" height="150" rx="8" fill="#b98f6a"/><ellipse cx="0" cy="-20" rx="110" ry="100" fill="#f8f3e6" stroke="#b98f6a" stroke-width="8"/><path d="M0 70L-70 -80M0 70L-36 -104M0 70L0 -114M0 70L36 -104M0 70L70 -80" stroke="#d9c9a8" stroke-width="4"/><circle cx="0" cy="-24" r="34" fill="${BW.cool}" opacity="0.5"/></g>`;
}
SCENES.push({
  id: 'fan',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const aO = 1 - 0.0, bO = prog(t, c2 - 0.3, 0.5);
    // ひだり：うちわ
    {
      const cx = lerp(960, 520, eio(prog(t, c2 - 0.9, 0.7))), cy = 500;
      let a = card(820, 640) + `<clipPath id="fanc"><rect x="-390" y="-300" width="780" height="600" rx="24"/></clipPath><g clip-path="url(#fanc)"><rect x="-390" y="-300" width="780" height="600" fill="#fdf1d6"/>`;
      const sw = Math.sin(t * 7) * 22, thin = prog(t, c1 + 0.3, 1.5);
      // はだの まわりの あたたかい くうきの そう
      for (let i = 0; i < 26; i++) {
        const an = -150 + rnd(i, 41) * 300, rr = 150 + rnd(i, 42) * lerp(60, 14, thin), ph = ((t * 0.5 + rnd(i, 43)) % 1);
        const [px, py] = pol(-170, 20, rr + thin * ph * 0, an * 0.62);
        a += dot(px - thin * ph * 160, py, 20, i % 2 ? BW.warm : BW.warmSoft, 0.55 * (1 - thin * 0.75 * ph - thin * 0.2));
      }
      for (let i = 0; i < 5; i++) { const ph = ((t * 1.6 + i / 5) % 1); a += `<line x1="${f1(150 - ph * 220)}" y1="${-110 + i * 55}" x2="${f1(90 - ph * 220)}" y2="${-110 + i * 55}" stroke="${BW.cool}" stroke-width="9" stroke-linecap="round" opacity="${f1(0.8 * Math.sin(ph * Math.PI))}"/>`; }
      a += face(-170, 20, 1.25, 'smile', { eye: 'smile' });
      a += uchiwa(250, 40, sw + 24, 1.1) + `</g>`;
      a += g(badge('うちわ', { fill: BW.coolD, size: 46, pad: 36 }), { x: -260, y: -250 });
      a += g(lab(150, 230, 'そうが うすく なる', 1, { col: BW.coolD, size: 42 }), { o: prog(t, cueF(1, 0.5), 0.3) });
      a += g(word(200, -210, 'すずしい', 1, { col: BW.coolD, size: 60 }), { o: prog(t, cueF(0, 0.5), 0.3) });
      out += pop(a, t, 0.2, cx, cy);
    }
    // みぎ：ふとん
    if (bO > 0) {
      const cx = 1400, cy = 500;
      let b = card(820, 640) + `<clipPath id="futc"><rect x="-390" y="-300" width="780" height="600" rx="24"/></clipPath><g clip-path="url(#futc)"><rect x="-390" y="-300" width="780" height="600" fill="#e9eef6"/><rect x="-390" y="150" width="780" height="150" fill="#d9c9a8"/>`;
      // しきぶとん・まくら・かお・かけぶとん
      b += `<rect x="-330" y="110" width="660" height="50" rx="20" fill="#f3f0e8" stroke="#cfc6b4" stroke-width="5"/><rect x="-320" y="56" width="150" height="60" rx="26" fill="#fff" stroke="#cfc6b4" stroke-width="5"/>`;
      b += `<circle cx="-236" cy="28" r="56" fill="${BW.skin}"/><path d="M-292 24A56 56 0 0 1 -180 20Q-210 -10 -240 -4Q-270 -12 -292 24Z" fill="${BW.hair}"/><path d="M-262 30q8 8 16 0M-226 30q8 8 16 0" fill="none" stroke="${BW.ink}" stroke-width="5" stroke-linecap="round"/><path d="M-246 52q8 6 16 0" fill="none" stroke="${BW.lip}" stroke-width="5" stroke-linecap="round"/>`;
      // ふとんの なかの あたたかい くうき（うごかない）
      b += `<ellipse cx="70" cy="60" rx="250" ry="76" fill="${BW.warm}" opacity="${0.3 + 0.06 * Math.sin(t * 2)}"/>`;
      for (let i = 0; i < 16; i++) b += dot(-130 + rnd(i, 51) * 400, 30 + rnd(i, 52) * 70 + Math.sin(t * 1.2 + i) * 3, 16, BW.warmSoft, 0.7);
      b += `<path d="M-190 110Q-200 -20 -60 -30Q120 -50 300 -10Q340 40 330 110Z" fill="#8fb7d9" stroke="#6f9fc4" stroke-width="6" stroke-linejoin="round" opacity="0.82"/><path d="M-120 -10Q-110 50 -116 108M40 -30Q50 40 44 108M200 -24Q212 40 206 108" stroke="#6f9fc4" stroke-width="5" opacity="0.7"/>`;
      b += [0, 1, 2].map(i => text(-150 + i * 40, -90 - i * 44, 'z', { size: 44 + i * 14, w: 900, fill: C.muted })).join('') + `</g>`;
      b += g(badge('ふとん', { fill: BW.warmD, size: 46, pad: 36 }), { x: -260, y: -250 });
      b += g(lab(60, 230, 'くうきを うごかさない', 1, { col: BW.warmD, size: 42 }), { o: prog(t, cueF(2, 0.4), 0.3) });
      b += g(word(200, -210, 'あったかい', 1, { col: BW.warmD, size: 60 }), { o: prog(t, cueF(2, 0.7), 0.3) });
      out += g(b, { x: cx, y: cy, o: bO, s: lerp(0.94, 1, eo(bO)) });
    }
    return out + topBadge();
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.blueUi}"/>` + text(-530, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['いきの おんどは ほとんど おなじ', C.ink], ['はーっは そのまま とどく', BW.warmD], ['ふーっは へやの くうきが まざる', BW.coolD]], t, 960, 660, { start: 2.6, step: 0.9, size: 34, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'てのひらに「はーっ」と「ふーっ」を して くらべる', C.ink, c1],
        [okIcon(), 'くちの すぐ まえに てを だして「ふーっ」', C.ink, c2],
        [okIcon(), 'はなした ときと くらべて どうかな？ よそうしてから', C.ink, c3],
        [warnIcon(0.5), 'つよく ふきつづけない。なんかいかで やめる', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 124); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = BW.room) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const ha = Math.floor((t - c1) / 2.4) % 2 === 0, md = ha ? 'ha' : 'fu', [mx, my] = mouthPt(-170, -60, 0.72, md);
        let q = (ha ? haFlow(t, mx, my, 170, 1, 10) : fuFlow(t, mx, my, 170, 1, { n: 14, mixOn: true })) + palm(170, -40, 0.62, { glow: ha ? 0.8 : -0.7 }) + face(-170, -60, 0.72, md, { eye: ha ? 'smile' : 'open' });
        q += word(-20, -210, ha ? 'はーっ' : 'ふーっ', 1, { col: ha ? BW.warmD : BW.coolD, size: 50 });
        p += g(clip('lk1', q) + ctext(0, 212, 'あたたかさを くらべる', { size: 42, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const [mx, my] = mouthPt(-150, -60, 0.72, 'fu');
        let q = fuFlow(t, mx, my, mx + 96, 1, { n: 8, mixOn: false }) + palm(mx + 90, -40, 0.62, {}) + face(-150, -60, 0.72, 'fu');
        q += g(arrow2(mx + 4, 120, mx + 86, 120, C.accent, 9) + arrow2(mx + 86, 120, mx + 4, 120, C.accent, 9), {}) + ctext(mx + 40, 84, 'すぐ まえ', { size: 34, w: 900, fill: C.accent });
        p += g(clip('lk2', q) + ctext(0, 212, 'くちの すぐ まえで', { size: 42, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        const mk = (ox, oy, d, lbl) => { const [mx, my] = mouthPt(ox, oy, 0.42, 'fu'); return fuFlow(t, mx, my, mx + d, 1, { n: 8, mixOn: d > 120 }) + palm(mx + d - 4, oy + 10, 0.36, {}) + face(ox, oy, 0.42, 'fu') + ctext(ox + 190, oy + 96, lbl, { size: 30, w: 900, fill: C.ink }); };
        let q = mk(-200, -170, 60, 'すぐ まえ') + mk(-200, 30, 330, 'すこし はなす') + g(bigQ(110), { x: 190, y: -170 });
        p += g(clip('lk3', q) + ctext(0, 212, 'よそうしてから ためす', { size: 42, w: 900, fill: C.ink }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<g transform="translate(-40 -40) rotate(${f1(Math.sin(t * 2.4) * 5)})">${face(0, 0, 1.0, 'o', { eye: 'wide', blush: 0.4 }).replace(/^<g transform="[^"]*">/, '<g>')}</g>`;
        for (let i = 0; i < 3; i++) { const [sx, sy] = pol(-30, -170, 90, t * 150 + i * 120); q += `<g transform="translate(${f1(sx)} ${f1(sy * 0.35 - 110)})">` + spark5(16) + `</g>`; }
        q += g(batsu(46), { x: 190, y: -180, o: prog(t, c4 + 0.8, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.8, 0.3))) });
        p += g(clip('lk4', q, '#fdf1d6') + ctext(0, 212, 'なんかいかで やめる', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
      out += g(b, { o: bO });
    }
    return out;
  },
});
const spark5 = r => { let d = ''; for (let i = 0; i < 10; i++) { const [px, py] = pol(0, 0, i % 2 ? r * 0.45 : r, i * 36 - 90); d += `${i ? 'L' : 'M'}${f1(px)} ${f1(py)}`; } return `<path d="${d}Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/>`; };

// 9. おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「おなじ いきなのに、「はーっ」は あったかくて「ふーっ」は つめたいのは どうして？」へ';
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
