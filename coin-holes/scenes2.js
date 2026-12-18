// みのまわり図鑑 動画「5えんだまと 50えんだまには、どうして あなが あるの？」
// 出どころ：everyday-trivia trivia/coin-holes.md（メモ：ideas/notes/coin-holes.md）
// 色の約束：おうどう（5えん・むかしの 1えん）＝きいろ、はくどう・ニッケル・ぎん（50えん・100えん・5せん）＝ぎんいろ、アルミ（いまの 1えん）＝うすい ぎんいろ、せいどう（10えん・えどの おかね）＝ちゃいろ。
// 大きさの約束：ならべて くらべる こうかは、ちょっけいの わりあいを ほんものに あわせる（むかしの 100えん ぎんかだけは、ずかんの えに あわせた めやす）。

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
const f1 = v => (Math.round(v * 10) / 10).toString();
const wrapX = (x, W) => ((x % W) + W) % W;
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
const wipe = (id, cx, cy, r, inner, bg = '#fdf3d8') => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`;
// ふちどりの ある もじ（えの うえに のせる）
const otext = (x, y, str, { size = 48, fill = C.ink, sw = 12 } = {}) => ctext(x, y, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` });

// ---------- この動画の絵 ----------
const CN = { ALU: '#e4e8e6', BRASS: '#e5b844', BRONZE: '#b0835a', SIL: '#cfd3cf', G500: '#d8c27a', mat: '#dfe9dc', matD: '#b9cdb9', hi: '#f6b500' };
const cpath = (r, x = 0, y = 0) => `M${f1(x - r)} ${f1(y)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
// こうか（まんなかが 0,0）。r: はんけい、h: あなの はんけい、giza: ふちの ギザ、sq: しかくい あな
function coin(r, fill, { h = 0, giza = false, sq = false, shadow = true } = {}) {
  const dk = mix(fill, '#3a2a10', 0.42), lt = mix(fill, '#ffffff', 0.55), sw = Math.max(3, r * 0.035);
  const hole = h > 0.5 ? (sq ? `M${f1(-h)} ${f1(-h)}h${f1(2 * h)}v${f1(2 * h)}h${f1(-2 * h)}Z` : cpath(h)) : '';
  let o = '';
  if (shadow) o += `<path d="${cpath(r, r * 0.03, r * 0.07)}${h > 0.5 ? (sq ? `M${f1(-h + r * 0.03)} ${f1(-h + r * 0.07)}h${f1(2 * h)}v${f1(2 * h)}h${f1(-2 * h)}Z` : cpath(h, r * 0.03, r * 0.07)) : ''}" fill="#3d311f" fill-rule="evenodd" opacity="0.16"/>`;
  o += `<path d="${cpath(r)}${hole}" fill="${fill}" fill-rule="evenodd" stroke="${dk}" stroke-width="${f1(sw)}"/>`;
  o += `<circle r="${f1(r * 0.86)}" fill="none" stroke="${dk}" stroke-width="${f1(Math.max(2, r * 0.018))}" opacity="0.4"/>`;
  o += `<path d="M ${f1(-r * 0.66)} ${f1(-r * 0.3)} A ${f1(r * 0.73)} ${f1(r * 0.73)} 0 0 1 ${f1(-r * 0.2)} ${f1(-r * 0.7)}" fill="none" stroke="${lt}" stroke-width="${f1(r * 0.07)}" stroke-linecap="round" opacity="0.95"/>`;
  if (h > 0.5) o += sq ? `<rect x="${f1(-h)}" y="${f1(-h)}" width="${f1(2 * h)}" height="${f1(2 * h)}" fill="none" stroke="${dk}" stroke-width="${f1(sw * 0.8)}"/><rect x="${f1(-h * 1.5)}" y="${f1(-h * 1.5)}" width="${f1(3 * h)}" height="${f1(3 * h)}" fill="none" stroke="${dk}" stroke-width="${f1(sw * 0.5)}" opacity="0.4"/>`
    : `<circle r="${f1(h)}" fill="none" stroke="${dk}" stroke-width="${f1(sw * 0.8)}"/><circle r="${f1(h + r * 0.07)}" fill="none" stroke="${dk}" stroke-width="${f1(sw * 0.5)}" opacity="0.4"/>`;
  if (giza) {
    const n = Math.round(r * 0.8); let d = '';
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); d += `M${f1(c * r)} ${f1(s * r)}L${f1(c * r * 0.93)} ${f1(s * r * 0.93)}`; }
    o += `<path d="${d}" stroke="${dk}" stroke-width="${f1(Math.max(1.5, r * 0.012))}" fill="none"/>`;
  }
  return o;
}
// いまの こうか（ちょっけいミリ、いろ、あなの ちょっけいミリ、ギザ）
const YEN = { 1: [20, CN.ALU, 0, false], 5: [22, CN.BRASS, 5, false], 10: [23.5, CN.BRONZE, 0, false], 50: [21, CN.SIL, 4, true], 100: [22.6, CN.SIL, 0, true], 500: [26.5, CN.G500, 0, true] };
const yenCoin = (k, mm, { hk = 1 } = {}) => { const [d, f, h, gz] = YEN[k]; return coin(d * mm / 2, f, { h: h * mm / 2 * hk, giza: gz }); };
const yenR = (k, mm) => YEN[k][0] * mm / 2;
const YNAME = { 1: '1えん', 5: '5えん', 10: '10えん', 50: '50えん', 100: '100えん', 500: '500えん' };
// こうかの したに つける なまえ
const cname = (x, y, str, o = 1, { size = 40, fill = C.ink } = {}) => g(ctext(x, y, str, { size, w: 900, fill }), { o });
// ひかる わ（あなや こうかを しめす）
const ring = (x, y, r, o, col = C.red, w = 10) => o <= 0 ? '' : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${f1(o)}"/>`;
const yearBadge = (str, size = 50) => badge(str, { fill: C.ochre, size, pad: 36 });
const shield = (s = 1) => `<g transform="scale(${s})"><path d="M-40 -34l40 -16l40 16v28q0 30 -40 46q-40 -16 -40 -46Z" fill="${C.blueUi}" stroke="#24485c" stroke-width="5" stroke-linejoin="round"/><path d="M-16 0l12 13l22 -27" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const OPTS = [['①', 'ひもを とおして もちあるく ため'], ['②', 'ほかの おかねと まちがえない ため'], ['③', 'ゆびで つまみやすく する ため']];

// 1. つかみ：6しゅるいの こうか。あなが あるのは 5えんと 50えんだけ
const HK = { ks: [1, 5, 10, 50, 100, 500], x: i => 360 + i * 240, y: 420, mm: 7 };
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), { ks, x, y, mm } = HK;
    let out = paperBg();
    out += `<rect x="190" y="262" width="1540" height="356" rx="40" fill="${CN.mat}" stroke="${CN.matD}" stroke-width="6"/>`;
    const dim = eio(prog(t, c2 + 0.3, 0.6));
    ks.forEach((k, i) => {
      const st = c0 + 0.3 + i * 0.5, a = prog(t, st, 0.55); if (a <= 0) return;
      const holed = k === 5 || k === 50, drop = (1 - eo(a)) * -260 + (a < 1 ? 0 : 0), bounce = a >= 1 ? 0 : -Math.abs(Math.sin(a * Math.PI * 2)) * 18 * (1 - a);
      const o = holed ? 1 : lerp(1, 0.32, dim), pulse = holed && dim > 0 ? 1 + 0.04 * Math.sin(t * 6) * dim : 1;
      out += g(yenCoin(k, mm), { x: x(i), y: y + drop + bounce, s: pulse, o: Math.min(1, a * 3) * o, r: (1 - eo(a)) * -120 });
      out += cname(x(i), 566, YNAME[k], prog(t, st + 0.4, 0.3) * o, { size: 40 });
      if (holed) out += ring(x(i), y, yenR(k, mm) + 18, dim * (0.7 + 0.3 * Math.sin(t * 6)), CN.hi, 10);
    });
    out += pop(badge('6しゅるい', { fill: C.accent, size: 50, pad: 40 }), t, cueF(0, 0.74), 960, 196, { end: c2 + 0.2 });
    // あな の ふだ
    [1, 3].forEach(i => { out += tag(x(i), y - 16, x(i), 196, 'あな', prog(t, c2 + 0.9 + (i > 1 ? 0.5 : 0), 0.3), { col: C.redUi, size: 46 }); });
    out += lab(1500, 196, 'この 2つだけ', prog(t, cueF(2, 0.72), 0.3), { col: C.redUi, size: 46 });
    // こどもたち（マットの した）
    out += kidShow('S', t, 250, 838, { s: 0.5, start: 0.1, n: 0, bubble: false, look: [6, -8] });
    out += kidShow('B', t, 400, 838, { s: 0.5, start: 0.3, n: 1, bubble: false, look: [4, -8] });
    out += talkBubble('B', 730, 720, 452, 702, 46);
    out += pop(bigQ(150), t, c3 + 0.8, 1520, 740);
    out += lab(1130, 740, 'どうして あなが あるの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 46 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 200);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="#b98a12">5えんだま</tspan>と <tspan fill="#7d8a86">50えんだま</tspan>には、</text>`, { x: 960, y: 360, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして あなが あるの？</text>`, { x: 960, y: 520, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      // ころがって くる 2まい（みぎへ ころがる ＝ とけいまわり）
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) {
        const u = eo(prog(t, tt0 + 1.5, 2.2));
        [[5, 800, 0], [50, 1120, 0.25]].forEach(([k, fx, dl]) => {
          const uu = eo(prog(t, tt0 + 1.5 + dl, 2.0)), r = yenR(k, 9), xx = lerp(fx - 900, fx, uu);
          out += g(yenCoin(k, 9), { x: xx, y: 760, r: (xx - fx) / r * 180 / Math.PI, o: bo });
        });
      }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして あなが あるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // 5えんと 50えん。さいごに、あなが ふさがる（はじめは あなが なかった）
    const hk = 1 - eio(prog(t, cue(4) + 0.5, 0.7));
    out += pop(g(yenCoin(5, 6.4, { hk }), { x: -82 }) + g(yenCoin(50, 6.4, { hk }), { x: 80 }), t, cue(0) + 0.6, 1690, 300);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1690, y: 176, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.4, 0.3)) });
    out += burst(1690, 450, 'あな なし！？', t, cue(4) + 1.2, { col: C.redUi, size: 40 });
    out += kidShow('B', t, 1770, 860, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 610, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 5えんだま：1948ねんは あな なし。おなじ きいろの 1えんだまと みわけにくい → 1949ねんから あな
const FV = { ax: 820, bx: 1300, y: 450, mm: 12 };
SCENES.push({
  id: 'five',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), { ax, bx, y, mm } = FV;
    let out = paperBg() + topBadge();
    const tH = cueF(2, 0.56), hk = Math.max(0, back(prog(t, tH, 0.45)));
    const yr2 = prog(t, cueF(2, 0.3), 0.3);
    out += pop(yearBadge('1948ねん', 56), t, c0 + 0.2, 1060, 196, { end: cueF(2, 0.3) + 0.25 });
    out += pop(yearBadge('1949ねんから', 56), t, cueF(2, 0.3) + 0.15, 1060, 196);
    // しゃっふる：みわけにくい（2まいが いれかわる）
    const sw = eio(prog(t, cueF(1, 0.62), 0.9)) - eio(prog(t, cueF(1, 0.62) + 1.2, 0.9));
    const lift = Math.sin(sw * Math.PI) * 70;
    const xa = lerp(ax, bx, sw), xb = lerp(bx, ax, sw);
    // 1えんだま（むかし、おうどう 20ミリ）
    const bo = prog(t, c1 + 0.2, 0.5);
    if (bo > 0) {
      out += g(coin(20 * mm / 2, CN.BRASS), { x: xb, y: y + lift, s: Math.max(back(bo), 0.001), o: Math.min(1, bo * 3) });
      out += cname(bx, 632, 'むかしの 1えんだま', prog(t, c1 + 0.6, 0.3), { size: 40 }) + cname(bx, 692, '20ミリ', prog(t, c1 + 0.9, 0.3), { size: 34, fill: C.muted });
    }
    // 5えんだま（おうどう 22ミリ）
    const ao = prog(t, c0 + 0.3, 0.5);
    out += g(coin(22 * mm / 2, CN.BRASS, { h: 5 * mm / 2 * hk }), { x: xa, y: y - lift, s: Math.max(back(ao), 0.001), o: Math.min(1, ao * 3) });
    out += cname(ax, 632, '5えんだま', prog(t, c0 + 0.7, 0.3), { size: 44 }) + cname(ax, 692, '22ミリ', prog(t, c0 + 1.0, 0.3), { size: 34, fill: C.muted });
    out += tag(ax - 50, y - 60, 470, 300, 'あなが ない', win(t, cueF(0, 0.5), c1 + 0.3, 0.3), { col: C.redUi, size: 44 });
    out += chipsRow([['おなじ きいろい きんぞく', '#b98a12'], ['どちらも あな なし', C.redUi]], t, 1060, 786, { start: cueF(1, 0.25), step: 1.0, size: 38, gap: 30 }).replace(/^/, '');
    if (t > c2 - 0.1) out += `<rect x="500" y="740" width="1140" height="96" fill="${C.paper}" opacity="${prog(t, c2 - 0.1, 0.3)}"/>`;
    out += pop(bigQ(150), t, cueF(1, 0.62), 1060, y, { end: c2 + 0.2 });
    out += lab(1060, 286, 'みわけにくい…', win(t, cueF(1, 0.62) + 0.3, c2 + 0.2, 0.3), { col: C.redUi, size: 44 });
    // あなを あける
    if (t > tH) {
      const u = prog(t, tH, 0.9);
      out += g(`<circle r="${f1(5 * mm / 2 * 0.9)}" fill="${CN.BRASS}" stroke="${mix(CN.BRASS, '#3a2a10', 0.42)}" stroke-width="4"/>`, { x: ax + u * 90, y: y + u * u * 420, o: 1 - prog(u, 0.6, 0.4), r: u * 200 });
    }
    out += burst(500, 300, 'ポコッ', t, tH, { col: C.redUi, size: 58, end: tH + 1.6 });
    out += ring(ax, y, 5 * mm / 2 + 22, prog(t, tH + 0.5, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 10);
    out += lab(1060, 786, 'あなで すぐ わかる！', prog(t, tH + 1.0, 0.3), { col: C.accent, size: 46 });
    out += kidShow('S', t, 200, 846, { s: 0.5, start: tH + 0.6, n: 0 });
    return out;
  },
});

// 4. 50えんだま：1955ねん（あな なし）→ 100えんと くべつ しづらい → 1959ねん（あな）→ 1967ねん（ちいさく なっても あな）
const FT = { xs: [400, 1000, 1560], y: 410, mm: 9 };
SCENES.push({
  id: 'fifty',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), { xs, y, mm } = FT;
    let out = paperBg() + topBadge();
    out += g(text(0, 0, '50えんだまも おなじ', { size: 64, w: 900 }), { x: 960, y: 190, o: win(t, 0.3, c1 - 0.2, 0.3) });
    // ねんぴょうの せん
    const ln = eo(prog(t, c0 + 0.6, 0.8)), ln2 = eo(prog(t, c2 + 0.2, 0.8)), ln3 = eo(prog(t, c3 + 0.2, 0.8));
    const xe = lerp(lerp(lerp(xs[0] - 160, xs[0] + 300, ln), xs[1] + 240, ln2), xs[2] + 240, ln3);
    out += `<line x1="${xs[0] - 160}" y1="650" x2="${f1(xe)}" y2="650" stroke="${C.line}" stroke-width="10" stroke-linecap="round"/>`;
    // 1955：あな なし（ニッケル 25ミリ、ギザあり）
    out += pop(coin(25 * mm / 2, CN.SIL, { giza: true }), t, c0 + 0.3, xs[0], y);
    out += pop(yearBadge('1955ねん', 46), t, c0 + 0.6, xs[0], 650);
    out += cname(xs[0], 736, 'あな なし', prog(t, cueF(0, 0.55), 0.3), { size: 40, fill: C.redUi });
    out += cname(xs[0], y + 160, '50えんだま', prog(t, c0 + 0.8, 0.3), { size: 36 });
    // おなじ ころの 100えんだま（ぎんか）
    const hO = win(t, c1 + 0.2, c2 + 0.1, 0.35);
    if (hO > 0) {
      out += g(coin(25 * mm / 2 * 32 / 34, CN.SIL, { giza: true }), { x: 730, y, o: hO, s: lerp(0.8, 1, eo(prog(t, c1 + 0.2, 0.4))) });
      out += cname(730, y + 160, 'むかしの 100えんだま', hO, { size: 36 });
      out += g(pop(bigQ(130), t, cueF(1, 0.4), 565, 250), { o: hO });
      out += lab(960, 190, 'くべつ しづらい…', hO * prog(t, cueF(1, 0.45), 0.3), { col: C.redUi, size: 46 });
    }
    // 1959：あな あり（25ミリ、あな 6ミリ、ギザなし）
    const b0 = c2 + 0.6, tH = cueF(2, 0.6), hk = Math.max(0, back(prog(t, tH, 0.45)));
    out += g(arrow2(xs[0] + 170, y, xs[1] - 170, y, C.ink, 12), { o: prog(t, c2 + 0.3, 0.3) });
    out += pop(coin(25 * mm / 2, CN.SIL, { h: 6 * mm / 2 * hk }), t, b0, xs[1], y);
    out += pop(yearBadge('1959ねん', 46), t, b0 + 0.2, xs[1], 650);
    out += cname(xs[1], 736, 'あなを あけた', prog(t, tH + 0.3, 0.3), { size: 40, fill: C.accent });
    out += burst(xs[1] + 30, 200, 'ポコッ', t, tH, { col: C.redUi, size: 54, end: c3 });
    out += ring(xs[1], y, 6 * mm / 2 + 20, win(t, tH + 0.4, c3 + 0.3, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 9);
    // 1967〜：いまの 50えんだま（21ミリ、あな 4ミリ、ギザあり）
    const d0 = c3 + 0.5;
    out += g(arrow2(xs[1] + 170, y, xs[2] - 160, y, C.ink, 12), { o: prog(t, c3 + 0.3, 0.3) });
    out += pop(coin(21 * mm / 2, CN.SIL, { h: 4 * mm / 2, giza: true }), t, d0, xs[2], y);
    out += pop(yearBadge('1967ねん', 46), t, d0 + 0.2, xs[2], 650);
    out += cname(xs[2], 736, 'いまの 50えんだま', prog(t, d0 + 0.6, 0.3), { size: 40, fill: C.ink });
    out += lab(1380, 200, 'ちいさく なっても、あなは そのまま', prog(t, cueF(3, 0.55), 0.3), { col: C.accent, size: 42 });
    out += ring(xs[2], y, 4 * mm / 2 + 20, prog(t, cueF(3, 0.6), 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 9);
    return out;
  },
});

// 5. いまの 50えんと 100えん：おなじ きんぞく・おなじ いろ・1.6ミリの ちがい。でも あなで わかる
const NW = { lx: 640, rx: 1280, y: 440, mm: 16 };
SCENES.push({
  id: 'now',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), { lx, rx, y, mm } = NW;
    let out = paperBg() + topBadge();
    const tO = cueF(1, 0.5), ov = eio(prog(t, tO, 0.8)) - eio(prog(t, cueE(1) + 0.2, 0.7));
    const x50 = lerp(lx, rx, ov);
    out += pop(yenCoin(100, mm), t, c0 + 0.7, rx, y);
    out += g(pop(yenCoin(50, mm), t, c0 + 0.3, 0, 0), { x: x50, y });
    out += cname(lx, 676, '50えんだま', prog(t, c0 + 0.7, 0.3) * (1 - ov), { size: 46 }) + cname(lx, 740, '21.0ミリ', prog(t, tO - 0.6, 0.3) * (1 - ov), { size: 38, fill: C.muted });
    out += cname(rx, 676, '100えんだま', prog(t, c0 + 1.1, 0.3), { size: 46 }) + cname(rx, 740, '22.6ミリ', prog(t, tO - 0.4, 0.3), { size: 38, fill: C.muted });
    out += chipsRow([['おなじ きんぞく', C.blueUi], ['おなじ いろ', '#7d8a86']], t, 960, 196, { start: c1 + 0.3, step: 1.1, size: 44, gap: 36 });
    if (t > c2 - 0.3) out += `<rect x="460" y="140" width="1000" height="112" fill="${C.paper}" opacity="${prog(t, c2 - 0.3, 0.3)}"/>`;
    // かさねて くらべる：ふちの はばが 0.8ミリずつ
    const ovO = clamp(ov * 3 - 2);
    if (ovO > 0) {
      const r1 = yenR(50, mm), r2 = yenR(100, mm);
      out += g(`<line x1="${rx + r1}" y1="${y}" x2="${rx + r2 + 150}" y2="${y - 150}" stroke="${C.redUi}" stroke-width="5" stroke-linecap="round"/>`, { o: ovO });
      out += burst(540, 440, '1.6ミリの ちがい', t, tO + 0.8, { col: C.redUi, size: 52, end: cueE(1) + 0.4 });
      out += lab(rx + r2 + 150, y - 190, 'ほんの すこし', ovO, { col: C.redUi, size: 38 });
    }
    // あなで わかる
    const hO = prog(t, cueF(2, 0.25), 0.3);
    out += ring(lx, y, 4 * mm / 2 + 30, hO * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 12);
    out += burst(960, 196, 'あなで ひとめで わかる！', t, cueF(2, 0.4), { col: C.accent, size: 52 });
    out += tag(lx + 20, y - 50, 400, 226, 'あな', hO, { col: C.redUi, size: 46 });
    return out;
  },
});

// 6. あなの わけは 3つ（ぞうへいきょく）
SCENES.push({
  id: 'reasons',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'あなの わけは、ほかにも', { size: 64, w: 900 }), t, 0.3, 960, 180);
    const cards = [
      [360, c0 + 0.5, g(coin(74, CN.SIL, { giza: true }), { x: -86, y: -60 }) + g(coin(69, CN.SIL, { h: 13, giza: true }), { x: 86, y: -60 }) + g(okIcon(), { x: 150, y: -128, s: 1.3 }), 'ほかの おかねと', 'まちがえない', C.accent],
      [960, c1 + 0.2, g(coin(84, CN.BRASS, { h: 19 }), { x: -40, y: -62 }) + g(shield(1.25), { x: 86, y: -20 }), 'にせものを', 'つくりにくく する', C.blueUi],
      [1560, c2 + 0.2, '', 'ざいりょうの きんぞくを', 'せつやくする', C.ochre],
    ];
    cards.forEach(([x, st, pic, l1, l2, col], i) => {
      let c = `<rect x="-250" y="-220" width="500" height="440" rx="28" fill="#fff" stroke="${col}" stroke-width="6" filter="url(#shadow)"/>`;
      c += g(`<circle r="30" fill="${col}"/>` + text(0, 3, String(i + 1), { size: 40, w: 900, fill: '#fff', ls: 0 }), { x: -196, y: -166 });
      if (i === 2) {
        // ぬいた ぶんの きんぞくが へる
        const u = (t - st - 0.6) > 0 ? ((t - st - 0.6) % 2.4) / 2.4 : 0, pu = eo(clamp(u / 0.45));
        pic = g(coin(84, CN.BRASS, { h: 19 }), { x: -50, y: -62 }) + g(`<circle r="17" fill="${CN.BRASS}" stroke="${mix(CN.BRASS, '#3a2a10', 0.42)}" stroke-width="4"/>`, { x: -50 + pu * 150, y: -62 + pu * pu * 60 - Math.sin(pu * Math.PI) * 40, o: u > 0 ? 1 - prog(u, 0.8, 0.2) : 0 });
        pic += g(arrow2(20, -100, 80, -110, C.ochre, 8), { o: 0.9 });
      }
      c += pic + ctext(0, 96, l1, { size: fit(l1, 440, 42, 900), w: 900 }) + ctext(0, 154, l2, { size: 42, w: 900, fill: col });
      out += pop(c, t, st, x, 470);
    });
    // 5えんだまの おもさ（あな なし 4.00 → あな あり 3.75グラム）
    const wO = prog(t, c3 + 0.3, 0.4);
    out += lab(1330, 770, '5えんだま：4.00グラム → 3.75グラム', wO, { col: C.ochre, size: 40 });
    return out;
  },
});

// 7. あなの あいた おかねは むかしから：1916ねんの 5せん、えどの おかねと ぜにさし
const OL = { y: 330, nx: 1540, mx: 960, ex: 380, zy: 716, zx: 250 };
SCENES.push({
  id: 'old',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5), { y, nx, mx, ex, zy, zx } = OL;
    let out = paperBg() + topBadge();
    // いま
    out += pop(g(yenCoin(5, 7.4), { x: -92 }) + g(yenCoin(50, 7.4), { x: 90 }), t, c0 + 0.3, nx, y);
    out += pop(yearBadge('いま', 44), t, c0 + 0.5, nx, y + 160);
    // むかしへの やじるし
    const a1 = prog(t, cueF(0, 0.45), 0.4), a2 = prog(t, c2 + 0.1, 0.4);
    out += g(arrow2(nx - 210, y, mx + 150, y, C.ink, 12), { o: a1 }) + g(ctext((nx + mx) / 2 - 20, y - 50, 'むかし', { size: 36, w: 900, fill: C.muted }), { o: a1 });
    out += g(arrow2(mx - 150, y, ex + 160, y, C.ink, 12), { o: a2 }) + g(ctext((ex + mx) / 2, y - 50, 'もっと むかし', { size: 36, w: 900, fill: C.muted }), { o: a2 });
    // 1916ねんに きまった 5せん（はくどう、まるい あな）
    out += pop(coin(108, CN.SIL, { h: 24 }), t, c1 + 0.3, mx, y);
    out += pop(yearBadge('1916ねん', 44), t, c1 + 0.5, mx, y + 160);
    out += cname(mx, y + 232, '5せん', prog(t, cueF(1, 0.75), 0.3), { size: 40 });
    out += lab(960, 150, 'ぞうへいきょくの さいしょの あなあき こうか', win(t, cueF(1, 0.2), c2 - 0.1, 0.3), { col: C.blueUi, size: 38 });
    // えどじだいの おかね（しかくい あな）
    out += pop(coin(112, CN.BRONZE, { h: 28, sq: true }), t, c2 + 0.4, ex, y);
    out += pop(yearBadge('えどじだい', 44), t, c2 + 0.6, ex, y + 160);
    out += ring(ex, y, 62, win(t, cueF(2, 0.55), c3, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)), C.red, 9);
    out += tag(ex + 24, y - 34, ex + 80, 150, 'まんなかに あな', win(t, cueF(2, 0.55), c3 + 0.2, 0.3), { col: C.redUi, size: 40 });
    // ぜにさし：ひもを とおして まとめる
    const sO = prog(t, c3 + 0.1, 0.4);
    if (sO > 0) {
      const sl = eo(prog(t, c3 + 0.2, 0.7)), N = 14, x1 = zx + 620;
      let z = `<path d="M${zx - 60} ${zy - 26}q-18 26 18 26H${f1(lerp(zx, x1, sl))}" fill="none" stroke="#a8875a" stroke-width="9" stroke-linecap="round"/>`;
      if (sl >= 1) z += `<path d="M${x1} ${zy}q30 0 34 26" fill="none" stroke="#a8875a" stroke-width="9" stroke-linecap="round"/>`;
      for (let i = 0; i < N; i++) {
        const st = c3 + 0.9 + i * 0.26, a = prog(t, st, 0.6); if (a <= 0) continue;
        const e = eio(a), tx = zx + 40 + i * 40, x = lerp(ex, tx, e), yy = lerp(y, zy, e) - Math.sin(e * Math.PI) * 60, sx = lerp(1, 0.2, eo(clamp(a * 1.4)));
        z += `<g transform="translate(${f1(x)} ${f1(yy)}) scale(${f1(sx * 100) / 100} 1) scale(0.6)">${coin(112, CN.BRONZE, { h: 28, sq: true, shadow: false })}</g>`;
      }
      out += g(z, { o: sO });
      out += cname(zx + 310, zy + 94, 'ぜにさし', prog(t, cueF(3, 0.55), 0.3), { size: 40, fill: '#7a5a3a' });
      out += tag(x1 + 20, zy + 6, 1170, 796, 'わらや あさの ひも', win(t, cueF(3, 0.35), c5 - 0.2, 0.3), { col: '#7a5a3a', size: 38 });
    }
    // カメレオン（ひだりむき＝ぜにさしの ほうを むく）
    const kO = Math.min(prog(t, cue(4) - 0.5, 0.3), 1 - prog(t, c5 + 0.1, 0.3));
    if (kO > 0) out += `<g transform="translate(1720 846) scale(${f1(-0.56 * Math.max(back(prog(t, cue(4) - 0.5, 0.5)), 0.001) * 100) / 100} ${f1(0.56 * Math.max(back(prog(t, cue(4) - 0.5, 0.5)), 0.001) * 100) / 100})" opacity="${f1(kO)}">${chameleon(NOW.t, { holdLens: true, mouth: talking('K') ? 'open' : 'smile' })}</g>` + talkBubble('K', 1420, 664, 1654, 756, 46);
    // よそうの ① は、むかしの おかねの つかいかた
    const s0 = OPTS[0][1];
    out += pop(card(800, 124) + `<circle cx="-330" cy="0" r="40" fill="${C.blueUi}"/>` + text(-330, 3, '①', { size: 46, w: 900, fill: '#fff' }) + text(-270, 2, s0, { size: fit(s0, 620, 46), w: 700, anchor: 'start' }), t, c5 + 0.4, 1440, 640);
    out += lab(1440, 766, 'むかしの おかねの つかいかた', prog(t, cueF(5, 0.5), 0.3), { col: C.blueUi, size: 40 });
    return out;
  },
});

// 8. 答え と みてみよう
const kidFace = (s = 1) => `<g transform="scale(${s})"><circle cx="0" cy="0" r="92" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><circle cx="-34" cy="4" r="10" fill="${CH.line}"/><circle cx="34" cy="4" r="10" fill="${CH.line}"/><circle cx="-54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><circle cx="54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><ellipse cx="0" cy="46" rx="13" ry="10" fill="#8e3b33"/></g>`;
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, 960, 440);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['まちがえない', C.accent], ['にせものを つくりにくく', C.blueUi], ['きんぞくの せつやく', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), '5えんと 50えんの あなや いろを くらべる（おとなと）', C.ink, c1],
        [okIcon(), '50えんと 100えん、あなの ほかの ちがいは？', C.ink, c2],
        [okIcon(), '5えんだまの あなから とおくを のぞく', C.ink, c3],
        [warnIcon(0.5), 'おかねは くちに いれない', C.red, c4],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 124); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = '#eef6f1') => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const mm = 9.6;
        let q = g(yenCoin(5, mm), { x: -128, y: -60 }) + g(yenCoin(50, mm), { x: 128, y: -60 });
        q += ring(-128, -60, 5 * mm / 2 + 14, 0.6 + 0.4 * Math.sin(t * 5), C.red, 7) + ring(128, -60, 4 * mm / 2 + 14, 0.6 + 0.4 * Math.sin(t * 5 + 2), C.red, 7);
        q += ctext(-128, 96, '5えん', { size: 38, w: 900 }) + ctext(128, 96, '50えん', { size: 38, w: 900 });
        q += g(ctext(-128, -214, 'あな 5ミリ', { size: 32, w: 900, fill: C.redUi }) + ctext(128, -214, 'あな 4ミリ', { size: 32, w: 900, fill: C.redUi }), { o: prog(t, cueF(1, 0.55), 0.3) });
        p += g(clip('lk1', q) + ctext(0, 212, 'あな・いろ・ふち', { size: 42, w: 900, fill: C.ink }), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const mm = 9.6;
        let q = g(yenCoin(50, mm), { x: -128, y: -60 }) + g(yenCoin(100, mm), { x: 128, y: -60 });
        q += ctext(-128, 96, '50えん', { size: 38, w: 900 }) + ctext(128, 96, '100えん', { size: 38, w: 900 });
        q += g(lensIcon(), { x: Math.sin((t - c2) * 1.3) * 128, y: -80 + Math.cos((t - c2) * 2.6) * 20, s: 0.7 });
        p += g(clip('lk2', q) + ctext(0, 212, 'ほかに なにが ちがう？', { size: 40, w: 900, fill: C.ink }), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        // 5えんだまの あなから のぞく（あなの むこうに けしき）
        const R = 190, H = 190 * 5 / 22, sway = Math.sin((t - c3) * 1.2) * 30;
        let view = `<clipPath id="lk3h"><circle cx="0" cy="-60" r="${f1(H)}"/></clipPath><g clip-path="url(#lk3h)"><rect x="-80" y="-140" width="160" height="160" fill="#bfe3f7"/><rect x="-80" y="-40" width="160" height="60" fill="#9fcf8e"/>${tree(sway * 0.6 - 4, -34, 0.42)}${house(sway * 0.6 + 34, -34, 0.3)}</g>`;
        let q = view + g(coin(R, CN.BRASS, { h: H }), { x: 0, y: -60 });
        p += g(clip('lk3', q) + ctext(0, 212, 'とおくを のぞく', { size: 42, w: 900, fill: C.ink }), { o: p3 });
      }
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        const mv = Math.sin(t * 3) * 10;
        let q = g(kidFace(1.5), { x: -70, y: -50 }) + g(yenCoin(5, 5), { x: 150 - mv, y: 30 });
        q += g(arrow2(120, 28, 20, 22, C.red, 10), { x: -mv });
        q += g(batsu(56), { x: 170, y: -180, o: prog(t, c4 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.6, 0.3))) });
        p += g(clip('lk4', q) + ctext(0, 212, 'くちに いれない', { size: 42, w: 900, fill: C.red }), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = 'くわしくは サイトの「ごえんだまと ごじゅうえんだまに あなが あいて いるのは、どうして？」へ';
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
