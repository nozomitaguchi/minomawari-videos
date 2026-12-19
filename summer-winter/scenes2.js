// みのまわり図鑑 動画「どうして 夏は 暑くて、冬は 寒いの？」
// 出どころ：everyday-trivia trivia/seasons-summer-winter.md（メモ：ideas/notes/summer-winter.md）
// 色の約束：なつ＝あか・オレンジ、ふゆ＝あお、ひかり＝きいろ。ちきゅうは きたの さきに あかい てん、にっぽんは きいろの てん、オーストラリアは しろい てん。
// ちきゅうの じくは、どの ばめんでも みぎに かたむける（6がつは たいようの ひだり、12がつは みぎ）。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42, dot = 9 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${dot}" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const rad = d => d * Math.PI / 180;
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o });
}

// ---------- この動画の絵 ----------
const SW = { sum: '#e0562f', sumSoft: '#fde6d6', win: '#3f84c2', winSoft: '#deecf6', ly: '#ffd23a', lyD: '#d79a00', sea: '#4f97d6', land: '#57b06c', space: '#16213a' };
const SUN_ALT = 77.8, WIN_ALT = 30.9;  // とうきょうの おひるの たかさ（げし・とうじ、こくりつてんもんだい）
const OPTS = [['①', '夏は、お日さまが 高く のぼるから'], ['②', '夏は、地球が 太陽に 近づくから'], ['③', '夏は、太陽が 強く もえるから']];

// ひかりの すじが ついた おひさま
const sunR = (x, y, r, t = 0, { o = 1, rays = true, k = 0.3 } = {}) => {
  let s = '';
  if (rays) for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + t * 0.25, r1 = r * 1.28, r2 = r * (1.62 + 0.08 * Math.sin(t * 3 + i));
    s += `<line x1="${f1(x + Math.cos(a) * r1)}" y1="${f1(y + Math.sin(a) * r1)}" x2="${f1(x + Math.cos(a) * r2)}" y2="${f1(y + Math.sin(a) * r2)}" stroke="#ffc83a" stroke-width="${f1(r * 0.16)}" stroke-linecap="round"/>`;
  }
  return g(s + sunDisc(x, y, r, k, { glow: 0.8 }), { o });
};
const bareTree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M -10 0 L -7 -70 L 7 -70 L 10 0 Z" fill="#7a5a3a"/><path d="M 0 -68 L -46 -126 M 0 -68 L 42 -132 M -24 -98 L -56 -102 M 22 -102 L 54 -98 M 0 -68 L 0 -156 M 0 -112 L -22 -142 M 0 -122 L 24 -150" stroke="#7a5a3a" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;
// きせつの かっこうの おねえちゃん（あしもとが げんてん。おひさまは みない）
function seasonKid(season, t, s = 0.27) {
  const summer = season === 's';
  let k = sister(t, { pose: 'stand', eyes: summer ? 'open' : 'smile', mouth: summer ? 'open' : 'flat', look: [5, 4] });
  if (summer) {
    k += `<ellipse cx="0" cy="-440" rx="138" ry="26" fill="#e3bf68"/><path d="M -78 -442 Q -74 -528 0 -528 Q 74 -528 78 -442 Z" fill="#f1d58e"/><path d="M -78 -452 Q 0 -436 78 -452 L 78 -442 Q 0 -426 -78 -442 Z" fill="${SW.sum}"/>`;
    for (let i = 0; i < 2; i++) { const f = ((t * 0.7 + i * 0.5) % 1); k += `<path d="M 0 -14 Q 12 6 0 12 Q -12 6 0 -14 Z" fill="#7cc4f2" opacity="${1 - f}" transform="translate(${i ? 118 : -116} ${-350 + f * 90}) scale(1.6)"/>`; }
  } else {
    k += `<rect x="-58" y="-284" width="116" height="38" rx="19" fill="#d9534a"/><rect x="18" y="-262" width="34" height="92" rx="14" fill="#d9534a"/><rect x="18" y="-190" width="34" height="8" fill="#b53d36"/>`;
    const f = (t * 0.5) % 1;
    k += `<g opacity="${0.85 * (1 - f)}" transform="translate(${118 + f * 60} ${-322 - f * 30}) scale(${0.7 + f * 0.8})"><circle r="22" fill="#fff"/><circle cx="24" cy="-8" r="16" fill="#fff"/><circle cx="-20" cy="-10" r="14" fill="#fff"/></g>`;
  }
  return `<g transform="translate(${summer ? 0 : Math.sin(t * 38) * 1.6} 0) scale(${s})">${k}</g>`;
}
// こうえんの え（860×540）。season: 's' なつ / 'w' ふゆ
function park(season, t, id) {
  const summer = season === 's', W = 860, H = 540, GY = 440, KX = 540, KY = 472, KH = 0.27 * 452;
  const alt = summer ? SUN_ALT : WIN_ALT, len = KH / Math.tan(rad(alt));
  let p = `<clipPath id="${id}"><rect width="${W}" height="${H}" rx="34"/></clipPath><g clip-path="url(#${id})">`;
  p += `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${summer ? '#3f93dc' : '#a9c6dc'}"/><stop offset="1" stop-color="${summer ? '#cfe9fa' : '#eef4f8'}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#${id}s)"/>`;
  p += summer ? cloud(150, 150, 0.6) + cloud(760, 210, 0.45) : cloud(640, 120, 0.55, '#f4f7fa', 0.8);
  p += summer ? sunR(506, 92, 44, t) : sunR(170, 236, 40, t);
  p += `<path d="M 0 ${GY} Q 430 ${GY - 26} ${W} ${GY} L ${W} ${H} L 0 ${H} Z" fill="${summer ? '#6fba68' : '#cfd3b4'}"/>`;
  p += summer ? tree(752, 448, 1.3) : bareTree(752, 448, 1.3);
  p += `<ellipse cx="${KX + len / 2}" cy="${KY}" rx="${len / 2 + 15}" ry="9" fill="#2b3a2b" opacity="0.42"/>`;
  p += `<g transform="translate(${KX} ${KY})">${seasonKid(season, t)}</g>`;
  p += `</g><rect width="${W}" height="${H}" rx="34" fill="none" stroke="${summer ? SW.sum : SW.win}" stroke-width="8"/>`;
  p += g(badge(summer ? 'なつ' : 'ふゆ', { fill: summer ? SW.sum : SW.win, size: 50, pad: 40 }), { x: 120, y: 70 });
  const wob = Math.sin(t * (summer ? 2 : 9)) * (summer ? 5 : 2);
  p += `<text x="${330 + (summer ? 0 : wob)}" y="${318 + (summer ? wob : 0)}" font-size="58" font-weight="900" text-anchor="middle" fill="${summer ? SW.sum : SW.win}" stroke="#fff" stroke-width="10" paint-order="stroke" stroke-linejoin="round">${summer ? 'あつい〜' : 'さむい〜'}</text>`;
  return p;
}

// 1. つかみ：なつは あつい、ふゆは さむい。おなじ おひさまなのに？
SCENES.push({
  id: 'hook',
  draw(t) {
    const c1 = cue(1), c3 = cue(3);
    let out = paperBg() + topBadge();
    const sl = eio(prog(t, c1 - 0.7, 0.7));
    out += pop(g(park('s', t, 'pkS'), { x: -430, y: -270 }), t, 0.2, lerp(960, 490, sl), lerp(455, 390, sl), { s: lerp(1.25, 1, sl) });
    const wk = eo(prog(t, c1 - 0.5, 0.7));
    if (wk > 0) out += g(park('w', t, 'pkW'), { x: lerp(2000, 1000, wk), y: 120 });
    out += kidShow('B', t, 700, 842, { s: 0.42, start: cue(2) - 0.9, n: 0, bubble: false, look: [5, -6] });
    out += talkBubble('B', 1100, 752, 742, 726, 46);
    out += pop(bigQ(190), t, c3 + 0.6, 960, 400);
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="124" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${SW.sum}">夏</tspan>は <tspan fill="${SW.sum}">暑</tspan>くて、</text>`, { x: 960, y: 360, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="132" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${SW.win}">冬</tspan>は <tspan fill="${SW.win}">寒</tspan>いの？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(park('s', t, 'pkS2'), { x: -430, y: -270 }), t, t0 + 1.7, 800, 800, { s: 0.32 });
      out += pop(g(park('w', t, 'pkW2'), { x: -430, y: -270 }), t, t0 + 1.9, 1120, 800, { s: 0.32 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして 夏は 暑いの？';
    out += pop(text(0, 0, q, { size: 80, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(sunR(0, 0, 66, t), t, cue(0) + 0.5, 1660, 330);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1790, y: 210, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += lab(1680, 530, 'おひさまを くらべよう', prog(t, cue(4) + 0.8, 0.3), { col: C.accent, size: 34 });
    out += kidShow('S', t, 1780, 860, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 716, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おひるの おひさまの たかさ（とうきょう）：なつ 77.8ど、ふゆ 30.9ど
const HG = { ox: 1150, oy: 790, R: 560 };
const hpos = (a, R = HG.R) => [HG.ox - R * Math.cos(rad(a)), HG.oy - R * Math.sin(rad(a))];
const harc = (r, a) => `M ${HG.ox - r} ${HG.oy} A ${r} ${r} 0 0 1 ${f1(HG.ox - r * Math.cos(rad(a)))} ${f1(HG.oy - r * Math.sin(rad(a)))}`;
SCENES.push({
  id: 'height',
  draw(t) {
    const c = [0, 1, 2, 3].map(k => cue(k)), { ox, oy } = HG;
    let out = skyRect('skH', 0);
    out += cloud(1640 + t * 4, 190, 0.8) + cloud(300 + t * 3, 150, 0.6, '#fff', 0.85);
    out += `<rect x="0" y="${oy}" width="1920" height="${1080 - oy}" fill="#7cc276"/><rect x="0" y="${oy}" width="1920" height="12" fill="#69b064"/>`;
    out += house(1780, oy + 4, 1.1) + tree(1610, oy + 4, 0.9);
    const rise = eo(prog(t, 0.2, 1.8)), fall = eio(prog(t, c[1] + 0.2, 2.6));
    const a = fall > 0 ? lerp(SUN_ALT, WIN_ALT, fall) : lerp(12, SUN_ALT, rise);
    const both = prog(t, c[2] - 0.2, 0.5);
    const [sx, sy] = hpos(SUN_ALT), [wx, wy] = hpos(WIN_ALT), [mx, my] = hpos(a);
    // そらの みち（うすい こ）
    out += `<path d="${harc(HG.R, 178)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round" opacity="0.6"/>`;
    // なつの いち（ふゆへ うごいた あとに のこる）
    const ghost = fall > 0 ? lerp(0.8, 1, both) : 0;
    if (ghost > 0) out += `<line x1="${ox}" y1="${oy}" x2="${f1(sx)}" y2="${f1(sy)}" stroke="${SW.sum}" stroke-width="6" stroke-dasharray="18 14" opacity="${ghost}"/>` + sunR(sx, sy, 56, t, { o: ghost, rays: both > 0.5 });
    // いまの おひさまと、みる せん
    const mcol = fall > 0.5 ? SW.win : SW.sum;
    out += `<line x1="${ox}" y1="${oy}" x2="${f1(mx)}" y2="${f1(my)}" stroke="${mcol}" stroke-width="6" stroke-dasharray="18 14" opacity="${prog(t, 1.2, 0.5)}"/>`;
    out += sunR(mx, my, 56, t);
    // かげ（おひさまが ひくいほど ながい）
    const len = Math.min(136 / Math.tan(rad(a)), 640);
    out += `<ellipse cx="${f1(ox + len / 2)}" cy="${oy + 6}" rx="${f1(len / 2 + 18)}" ry="11" fill="#22402a" opacity="0.45"/>`;
    out += `<g transform="translate(${ox} ${oy + 4}) scale(0.3)">${sister(NOW.t, { pose: 'stand', eyes: 'open', mouth: 'smile', look: [6, 5] })}</g>`;
    // なまえ
    out += lab(sx + 190, sy - 20, 'なつ', prog(t, c[0] + 1.6, 0.3), { col: SW.sum, size: 50 });
    out += lab(wx - 210, wy - 30, 'ふゆ', prog(t, c[1] + 2.4, 0.3), { col: SW.win, size: 50 });
    out += lab(ox + 30, oy - 250, 'たかい', win(t, c[0] + 2.6, c[1] + 0.2, 0.3), { col: SW.sum, size: 40 });
    out += lab(wx + 40, wy + 120, 'ひくい', win(t, c[1] + 3.0, c[2] - 0.1, 0.3), { col: SW.win, size: 40 });
    out += lab(ox + 200, oy - 46, 'かげ みじかい', win(t, c[0] + 3.4, c[1] + 0.2, 0.3), { col: C.ink, size: 34 });
    out += lab(ox + 200, oy - 46, 'かげ ながい', win(t, c[1] + 3.2, c[2] - 0.1, 0.3), { col: C.ink, size: 34 });
    // かくど
    if (both > 0) {
      const ak = eo(prog(t, c[2] + 0.2, 0.9)), bk = eo(prog(t, cueF(2, 0.5), 0.9));
      out += `<path d="${harc(150, SUN_ALT * ak)}" fill="none" stroke="${SW.sum}" stroke-width="12" stroke-linecap="round" opacity="${prog(t, c[2] + 0.2, 0.2)}"/>`;
      out += `<path d="${harc(250, WIN_ALT * bk)}" fill="none" stroke="${SW.win}" stroke-width="12" stroke-linecap="round" opacity="${prog(t, cueF(2, 0.5), 0.2)}"/>`;
      out += pop(badge('77.8ど', { fill: SW.sum, size: 56, pad: 36 }), t, c[2] + 0.7, sx + 200, sy + 76);
      out += g(text(0, 0, 'げし（6がつ）', { size: 34, w: 900, fill: SW.sum }), { x: sx + 200, y: sy + 150, o: prog(t, c[2] + 1.0, 0.3) });
      out += pop(badge('30.9ど', { fill: SW.win, size: 56, pad: 36 }), t, cueF(2, 0.5) + 0.5, wx - 210, wy + 66);
      out += g(text(0, 0, 'とうじ（12がつ）', { size: 34, w: 900, fill: SW.win }), { x: wx - 210, y: wy + 140, o: prog(t, cueF(2, 0.5) + 0.8, 0.3) });
    }
    // なつの はんぶんの たかさ（ふゆは それより ひくい）
    const hk = prog(t, c[3] + 0.2, 0.5);
    if (hk > 0) {
      const [hx, hy] = hpos(SUN_ALT / 2, 640 * eo(hk));
      out += `<line x1="${ox}" y1="${oy}" x2="${f1(hx)}" y2="${f1(hy)}" stroke="#fff" stroke-width="7" stroke-dasharray="10 12" stroke-linecap="round"/>`;
      const [ex, ey] = hpos(SUN_ALT / 2, 640);
      out += lab(ex - 170, ey - 50, 'なつの はんぶんの たかさ', prog(t, c[3] + 0.6, 0.3), { col: C.ink, size: 36 });
    }
    out += g(arrow2(330, 742, 150, 742, C.ink, 8) + text(360, 744, 'みなみ', { size: 38, w: 900, anchor: 'start' }), { o: prog(t, 0.8, 0.4) });
    out += lab(1560, 110, 'とうきょうの おひる', prog(t, 0.5, 0.4), { col: C.accent, size: 38 });
    out += topBadge();
    return out;
  },
});

// 4. かいちゅうでんとう：まっすぐは せまくて つよい、ななめは ひろがって よわい
const TORCH = `<rect x="-30" y="-196" width="60" height="128" rx="14" fill="#5d6b75"/><rect x="-30" y="-150" width="60" height="16" fill="#44505a"/><rect x="-8" y="-120" width="16" height="30" rx="8" fill="${SW.sum}"/><path d="M -30 -72 L -52 -6 L 52 -6 L 30 -72 Z" fill="#8b99a3"/><rect x="-54" y="-10" width="108" height="14" rx="7" fill="#ffe9a0"/>`;
function torchBeam(gx, gy, th, D, { on = 1, half = 12 } = {}) {
  const a = rad(th), sx = gx - D * Math.sin(a), sy = gy - D * Math.cos(a), h = gy - sy;
  const x1 = sx + h * Math.tan(a - rad(half)), x2 = sx + h * Math.tan(a + rad(half));
  const px = Math.cos(a) * 26, py = -Math.sin(a) * 26, br = lerp(1, 0.42, clamp(th / 50));
  let s = '';
  if (on > 0) {
    s += `<path d="M ${f1(sx - px)} ${f1(sy - py)} L ${f1(sx + px)} ${f1(sy + py)} L ${f1(x2)} ${gy} L ${f1(x1)} ${gy} Z" fill="#ffe680" opacity="${0.42 * br * on}"/>`;
    s += `<ellipse cx="${f1((x1 + x2) / 2)}" cy="${gy}" rx="${f1((x2 - x1) / 2 + 14)}" ry="26" fill="#fff3a8" opacity="${0.5 * br * on}" filter="url(#soft)"/>`;
    s += `<ellipse cx="${f1((x1 + x2) / 2)}" cy="${gy}" rx="${f1((x2 - x1) / 2)}" ry="15" fill="${mix('#8f8a63', '#fffbe0', br)}" opacity="${on}"/>`;
  }
  s += g(TORCH, { x: sx, y: sy, r: -th });
  return { svg: s, x1, x2, sx, sy };
}
SCENES.push({
  id: 'light', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), GY = 716, D = 390;
    let out = `<rect width="1920" height="1080" fill="${C.night}"/>`;
    out += `<rect x="0" y="${GY + 14}" width="1920" height="${1080 - GY}" fill="#3a2f2a"/><rect x="0" y="${GY + 14}" width="1920" height="10" fill="#57463c"/>`;
    out += `<rect x="150" y="${GY - 6}" width="1620" height="22" rx="6" fill="#cfcabb"/>`;
    // 1ぽんめ：まっすぐ
    const mv = eio(prog(t, c1 - 0.7, 0.7)), on1 = prog(t, cueF(0, 0.6), 0.25);
    const b1 = torchBeam(lerp(960, 480, mv), GY, 0, D, { on: on1 });
    out += g(b1.svg, { o: prog(t, 0.3, 0.4) });
    out += lab(1330, 240, 'かいちゅうでんとう', win(t, 0.8, c1 - 0.8, 0.3), { col: C.ink, size: 44 });
    out += lab(250, 250, 'まっすぐ', prog(t, c1 + 0.2, 0.3), { col: C.ink, size: 48 });
    const bar = (x1, x2, o) => g(`<rect x="${f1(x1)}" y="${GY + 34}" width="${f1(x2 - x1)}" height="14" rx="7" fill="${SW.ly}"/><path d="M ${f1(x1)} ${GY + 26} v 30 M ${f1(x2)} ${GY + 26} v 30" stroke="${SW.ly}" stroke-width="5" stroke-linecap="round"/>`, { o });
    out += bar(b1.x1, b1.x2, prog(t, cueF(1, 0.45), 0.3));
    out += lab(480, 798, 'せまくて つよい', prog(t, cueF(1, 0.5), 0.3), { col: SW.sum, size: 42 });
    // 2ほんめ：ななめに かたむける
    const p2 = prog(t, c2 - 0.4, 0.4);
    if (p2 > 0) {
      const th = lerp(0, 50, eio(prog(t, c2 + 0.5, 2.0)));
      const b2 = torchBeam(1520, GY, th, D, { on: p2 });
      out += g(b2.svg, { o: p2 });
      out += lab(1500, 300, 'ななめ', prog(t, c2 + 2.4, 0.3), { col: C.ink, size: 48 });
      out += bar(b2.x1, b2.x2, prog(t, c2 + 0.6, 0.3));
      out += lab(1555, 798, 'ひろがって よわい', prog(t, cueF(2, 0.6), 0.3), { col: SW.win, size: 42 });
      out += g(text(0, 0, 'おなじ ひかり', { size: 36, w: 900, fill: '#fff3c4' }), { x: 1000, y: 640, o: win(t, cueF(2, 0.35), cue(3) - 0.9, 0.3) });
    }
    out += kidShow('K', t, 820, GY - 2, { s: 0.5, start: cue(3) - 0.8, n: 0, bubble: false });
    out += talkBubble('K', 790, 500, 772, 640, 46);
    out += topBadge(true);
    return out;
  },
});

// 5. おひさまの ひかりも おなじ：ふゆの ひかりは やく 1.9ばいに ひろがる
const SP = { gy: 600, W: 150, n: 10 };
function sunBand(x0, alt, len, k, col, t) {
  const { gy, W, n } = SP, L = W / Math.sin(rad(alt)), dx = -Math.cos(rad(alt)), dy = -Math.sin(rad(alt));
  const kk = clamp(k), fx = dx * len, fy = dy * len, tx = dx * len * (1 - kk), ty = dy * len * (1 - kk);
  let s = `<path d="M ${f1(x0 + tx)} ${f1(gy + ty)} L ${f1(x0 + L + tx)} ${f1(gy + ty)} L ${f1(x0 + L + fx)} ${f1(gy + fy)} L ${f1(x0 + fx)} ${f1(gy + fy)} Z" fill="${SW.ly}" opacity="0.3"/>`;
  for (let i = 0; i < n; i++) {
    const gx = x0 + L * i / (n - 1);
    s += `<line x1="${f1(gx + fx)}" y1="${f1(gy + fy)}" x2="${f1(gx + tx)}" y2="${f1(gy + ty)}" stroke="${SW.lyD}" stroke-width="5" stroke-linecap="round" stroke-dasharray="26 10" stroke-dashoffset="${f1(-t * 70)}"/>`;
    if (kk >= 1) s += `<circle cx="${f1(gx)}" cy="${gy}" r="7" fill="${SW.ly}" stroke="${SW.lyD}" stroke-width="3"/>`;
  }
  const cx = x0 + L / 2;
  return { svg: s, L, cx, sun: [cx + dx * (len + 56), gy + dy * (len + 56)], foot: `<rect x="${f1(x0)}" y="${gy + 8}" width="${f1(L)}" height="20" rx="6" fill="${col}"/>` };
}
SCENES.push({
  id: 'spread',
  draw(t) {
    const c = [0, 1, 2, 3].map(k => cue(k)), { gy } = SP;
    let out = paperBg() + topBadge();
    const panel = (x, col, soft, o) => g(`<rect x="${x}" y="110" width="860" height="540" rx="30" fill="${soft}"/><rect x="${x}" y="${gy}" width="860" height="50" fill="#8fca86"/><rect x="${x}" y="110" width="860" height="540" rx="30" fill="none" stroke="${col}" stroke-width="6"/>`, { o });
    out += panel(70, SW.sum, SW.sumSoft, prog(t, 0.2, 0.4)) + panel(990, SW.win, SW.winSoft, prog(t, 0.5, 0.4));
    // なつ
    const sS = cueF(0, 0.38), ks = eo(prog(t, sS, 1.5));
    const S = sunBand(420, SUN_ALT, 360, ks, SW.sum, t);
    out += pop(sunR(0, 0, 44, t), t, 0.5, S.sun[0], S.sun[1]);
    if (t > sS) out += S.svg;
    out += g(S.foot, { o: prog(t, sS + 1.5, 0.2) });
    out += g(badge('なつ', { fill: SW.sum, size: 46, pad: 36 }) + text(0, 74, '77.8ど', { size: 40, w: 900, fill: SW.sum }), { x: 180, y: 180, o: prog(t, 0.4, 0.4) });
    out += lab(735, 530, 'せまく あつまる', win(t, sS + 1.8, c[3] - 0.1, 0.3), { col: SW.sum, size: 38 });
    // ふゆ
    const sW = c[1] + 0.5, kw = eo(prog(t, sW, 1.7));
    const Wn = sunBand(1430, WIN_ALT, 520, kw, SW.win, t);
    out += pop(sunR(0, 0, 44, t), t, 0.8, Wn.sun[0], Wn.sun[1]);
    if (t > sW) out += Wn.svg;
    out += g(Wn.foot, { o: prog(t, sW + 1.7, 0.2) });
    out += g(badge('ふゆ', { fill: SW.win, size: 46, pad: 36 }) + text(0, 74, '30.9ど', { size: 40, w: 900, fill: SW.win }), { x: 1740, y: 180, o: prog(t, 0.7, 0.4) });
    out += lab(1210, 540, 'ななめで ひろがる', win(t, sW + 2.0, c[3] - 0.1, 0.3), { col: SW.win, size: 38 });
    // くらべる：ひろさは やく 1.9ばい
    const aO = win(t, c[2] - 0.2, c[3] - 0.2, 0.4), bO = prog(t, c[3] - 0.1, 0.4);
    if (aO > 0) {
      const g1 = eo(prog(t, c[2] + 0.3, 0.8)), g2 = eo(prog(t, c[2] + 0.9, 1.1));
      let a = card(1260, 156);
      a += text(-470, -34, 'なつ', { size: 40, w: 900, fill: SW.sum, anchor: 'end' }) + `<rect x="-450" y="-52" width="${f1(S.L * 2 * g1)}" height="36" rx="8" fill="${SW.sum}"/>`;
      a += text(-470, 34, 'ふゆ', { size: 40, w: 900, fill: SW.win, anchor: 'end' }) + `<rect x="-450" y="16" width="${f1(Wn.L * 2 * g2)}" height="36" rx="8" fill="${SW.win}"/>`;
      a += g(text(0, 0, 'やく 1.9ばい', { size: 66, w: 900, fill: SW.win }), { x: 390, y: 2, o: prog(t, cueF(2, 0.62), 0.3), s: lerp(1.2, 1, eo(prog(t, cueF(2, 0.62), 0.4))) });
      out += g(a, { x: 960, y: 748, o: aO });
    }
    if (bO > 0) {
      // おなじ ひろさの わく
      const bw = S.L + 12, wx0 = 1430 + Wn.L * 2 / (SP.n - 1) - 6;
      const box = (x, col) => `<rect x="${f1(x)}" y="${gy - 96}" width="${f1(bw)}" height="130" rx="12" fill="none" stroke="${col}" stroke-width="7" stroke-dasharray="16 10"/>`;
      out += g(box(420 - 6, C.ink) + box(wx0, C.ink), { o: prog(t, c[3] + 0.3, 0.4) });
      out += lab(420 + S.L / 2 + 250, gy - 60, 'おなじ ひろさ', prog(t, c[3] + 0.5, 0.4), { col: C.ink, size: 34 }) + lab(wx0 + bw / 2 - 270, gy - 30, 'おなじ ひろさ', prog(t, c[3] + 0.5, 0.4), { col: C.ink, size: 34 });
      let b = card(1260, 156);
      b += text(-560, 2, 'おなじ ひろさに あたる ひかりは', { size: 44, w: 900, anchor: 'start' });
      b += g(text(0, 0, 'やく はんぶん', { size: 62, w: 900, fill: SW.win }), { x: 370, y: 2, o: prog(t, cueF(3, 0.55), 0.3), s: lerp(1.2, 1, eo(prog(t, cueF(3, 0.55), 0.4))) });
      out += g(b, { x: 960, y: 748, o: bO });
    }
    return out;
  },
});

// 6. ひるの ながさ（とうきょう）：げし 14じかん35ふん、とうじ 9じかん45ふん
const DL = { x0: 300, x1: 1700, sum: [4 + 25 / 60, 19], win: [6 + 47 / 60, 16 + 32 / 60] };
const hx = h => DL.x0 + (DL.x1 - DL.x0) * h / 24;
SCENES.push({
  id: 'daylen',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    out += pop(badge('ひるの ながさ（とうきょう）', { fill: C.accent, size: 44, pad: 40 }), t, 0.3, 1000, 170);
    const row = (y, [h0, h1], col, name, sub, st, arcH, durStr, durAt, rise, set) => {
      let s = `<rect x="${DL.x0}" y="${y - 46}" width="${DL.x1 - DL.x0}" height="92" rx="18" fill="#27324d"/>`;
      [[40, 0.6], [150, 0.4], [1240, 0.5], [1330, 0.6]].forEach(([dx, o], i) => { s += `<circle cx="${DL.x0 + dx}" cy="${y - 14 + (i % 2) * 26}" r="4" fill="#fff" opacity="${o}"/>`; });
      const k = eio(prog(t, st, 2.6)), xa = hx(h0), xb = lerp(xa, hx(h1), k);
      if (k > 0) {
        s += `<rect x="${f1(xa)}" y="${y - 46}" width="${f1(Math.max(xb - xa, 1))}" height="92" fill="${SW.ly}"/>`;
        s += `<path d="M ${f1(xa)} ${y - 60} Q ${f1((xa + hx(h1)) / 2)} ${y - 60 - arcH * 2} ${f1(hx(h1))} ${y - 60}" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round" opacity="0.7"/>`;
        s += sunR(xb, y - 60 - Math.sin(k * Math.PI) * arcH, 26, t);
      }
      s += g(badge(name, { fill: col, size: 46, pad: 34 }) + text(0, 70, sub, { size: 32, w: 900, fill: col }), { x: 165, y: y - 8 });
      s += g(text(xa, y + 82, rise, { size: 36, w: 900, fill: col }), { o: prog(t, st + 0.2, 0.3) });
      s += g(text(hx(h1), y + 82, set, { size: 36, w: 900, fill: col }), { o: prog(t, st + 2.6, 0.3) });
      s += g(text((xa + hx(h1)) / 2, y + 3, durStr, { size: 48, w: 900 }), { o: prog(t, durAt, 0.3), x: 0, y: 0 });
      return s;
    };
    // めもり
    let ax = '';
    [0, 6, 12, 18, 24].forEach(h => { ax += `<line x1="${hx(h)}" y1="236" x2="${hx(h)}" y2="640" stroke="${C.line}" stroke-width="4" stroke-dasharray="6 10"/>` + text(hx(h), 672, h === 12 ? '12じ（おひる）' : h + 'じ', { size: 32, w: 700, fill: C.muted }); });
    out += g(ax, { o: prog(t, 0.5, 0.4) });
    out += g(row(330, DL.sum, SW.sum, 'なつ', 'げし', c0 + 0.9, 64, 'ひる 14じかん 35ふん', cueF(1, 0.3), 'ひので 4:25', 'ひのいり 19:00'), { o: prog(t, 0.4, 0.4) });
    out += g(row(540, DL.win, SW.win, 'ふゆ', 'とうじ', c0 + 2.4, 30, 'ひる 9じかん 45ふん', cueF(1, 0.75), 'ひので 6:47', 'ひのいり 16:32'), { o: prog(t, 0.6, 0.4) });
    out += burst(1000, 772, 'なつは 4じかん 50ふん ながい', t, cueF(1, 0.9), { col: SW.sum, size: 40 });
    return out;
  },
});

// 7. ちきゅうは かたむいたまま まわる → きたが たいようを むくと なつ → みなみは はんたい
function spot(cx, cy, r, lat, side, tilt = 23.4) {
  const tr = rad(tilt), ux = Math.sin(tr), uy = -Math.cos(tr), ex = Math.cos(tr), ey = Math.sin(tr), a = rad(lat);
  const sx = Math.cos(a) * side * 0.86, sy = Math.sin(a);
  return [cx + r * (sx * ex + sy * ux), cy + r * (sx * ey + sy * uy)];
}
// ちきゅう。sun: たいようの ほう（がめんの うえでの むき [x, y]）。japan / aus: おひるの ばしょに てん（+1 みぎがわ、-1 ひだりがわ）
function earth(id, cx, cy, r, { tilt = 23.4, sun = null, japan = 0, aus = 0, axis = '#f4efe2' } = {}) {
  const tr = rad(tilt), ux = Math.sin(tr), uy = -Math.cos(tr), ex = Math.cos(tr), ey = Math.sin(tr);
  let s = `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>`;
  s += `<line x1="${f1(cx + ux * r * 1.32)}" y1="${f1(cy + uy * r * 1.32)}" x2="${f1(cx - ux * r * 1.32)}" y2="${f1(cy - uy * r * 1.32)}" stroke="${axis}" stroke-width="${f1(Math.max(4, r * 0.05))}" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SW.sea}"/><g clip-path="url(#${id})"><g transform="rotate(${tilt} ${cx} ${cy})">`;
  s += `<ellipse cx="${f1(cx + r * 0.18)}" cy="${f1(cy - r * 0.34)}" rx="${f1(r * 0.42)}" ry="${f1(r * 0.24)}" fill="${SW.land}"/><ellipse cx="${f1(cx - r * 0.5)}" cy="${f1(cy - r * 0.1)}" rx="${f1(r * 0.2)}" ry="${f1(r * 0.3)}" fill="${SW.land}"/>`;
  s += `<ellipse cx="${f1(cx + r * 0.3)}" cy="${f1(cy + r * 0.42)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.15)}" fill="${SW.land}"/><ellipse cx="${f1(cx - r * 0.28)}" cy="${f1(cy + r * 0.5)}" rx="${f1(r * 0.14)}" ry="${f1(r * 0.22)}" fill="${SW.land}"/>`;
  s += `<ellipse cx="${cx}" cy="${f1(cy - r * 0.97)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.12)}" fill="#fff" opacity="0.9"/><ellipse cx="${cx}" cy="${f1(cy + r * 0.97)}" rx="${f1(r * 0.4)}" ry="${f1(r * 0.12)}" fill="#fff" opacity="0.9"/></g>`;
  if (sun) { const a = Math.atan2(sun[1], sun[0]) * 180 / Math.PI; s += `<g transform="rotate(${f1(a)} ${cx} ${cy})"><rect x="${cx - r}" y="${cy - r}" width="${r}" height="${2 * r}" fill="#0a1226" opacity="0.55"/></g>`; }
  s += `</g>`;
  s += `<line x1="${f1(cx - ex * r)}" y1="${f1(cy - ey * r)}" x2="${f1(cx + ex * r)}" y2="${f1(cy + ey * r)}" stroke="#fff" stroke-width="${f1(Math.max(2, r * 0.02))}" stroke-dasharray="${f1(r * 0.08)} ${f1(r * 0.08)}" opacity="0.8"/>`;
  s += `<circle cx="${f1(cx + ux * r * 1.32)}" cy="${f1(cy + uy * r * 1.32)}" r="${f1(Math.max(6, r * 0.08))}" fill="${SW.sum}" stroke="#fff" stroke-width="2"/>`;
  if (japan) { const [x, y] = spot(cx, cy, r, 35, japan, tilt); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(6, r * 0.085))}" fill="${SW.ly}" stroke="${C.ink}" stroke-width="3"/>`; }
  if (aus) { const [x, y] = spot(cx, cy, r, -25, aus, tilt); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(Math.max(6, r * 0.085))}" fill="#fff" stroke="${C.ink}" stroke-width="3"/>`; }
  return s;
}
const spaceBg = () => `<rect width="1920" height="1080" fill="${SW.space}"/>` + stars(23, 80).replace(/cy="(\d+(\.\d+)?)"/g, (m, v) => `cy="${f1((+v) * 1.5)}"`);
const OR = { cx: 960, cy: 420, rx: 640, ry: 190 };
const orbPos = p => { const th = Math.PI - 2 * Math.PI * p; return [OR.cx + OR.rx * Math.cos(th), OR.cy + OR.ry * Math.sin(th)]; };
const sunDir = (x, y, sx, sy) => { const d = Math.hypot(sx - x, sy - y) || 1; return [(sx - x) / d, (sy - y) / d]; };
const flowRays = (x1, x2, cy, t, o, n = 5, gap = 64) => {
  let s = '';
  for (let j = 0; j < n; j++) { const y = cy + (j - (n - 1) / 2) * gap; s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${SW.ly}" stroke-width="7" stroke-linecap="round" stroke-dasharray="30 18" stroke-dashoffset="${f1((x2 > x1 ? -1 : 1) * t * 90)}" opacity="${0.85 * o}"/>`; }
  return s;
};
SCENES.push({
  id: 'tilt', night: true,
  draw(t) {
    const c = [0, 1, 2, 3, 4, 5, 6].map(k => cue(k));
    let out = spaceBg();
    // A：たいようの まわりを まわる（ななめ うえから）
    const aO = 1 - prog(t, c[3] - 0.7, 0.5);
    if (aO > 0) {
      let a = '';
      a += `<ellipse cx="${OR.cx}" cy="${OR.cy}" rx="${OR.rx}" ry="${OR.ry}" fill="none" stroke="#8fa3c8" stroke-width="5" stroke-dasharray="6 16" stroke-linecap="round" opacity="${prog(t, c[0] + 0.8, 0.6)}"/>`;
      const tL0 = cueF(1, 0.62), tL1 = cueE(2) + 0.2, p = eio(prog(t, tL0, tL1 - tL0));
      const zoom = win(t, c[1] - 0.3, tL0 + 0.1, 0.5);
      const [ex, ey] = orbPos(p), er = lerp(56, 120, eo(zoom));
      // とおった ところに のこる ちきゅう（じくは どこでも おなじ むき）
      const months = [[0, '6がつ', 0, 118], [0.25, '', 0, 0], [0.5, '12がつ', 0, 118], [0.75, '', 0, 0]];  // あいだの 2つは なまえを ださない（きじに ないので）
      let back2 = '', front = '';
      months.forEach(([mp, name, lx, ly], i) => {
        const [gx, gy2] = orbPos(mp), o = i === 0 ? prog(t, tL0 + 0.2, 0.4) : prog(p, mp + 0.02, 0.04);
        if (o <= 0) return;
        const e = g(earth('eg' + i, gx, gy2, 56, { sun: sunDir(gx, gy2, OR.cx, OR.cy) }), { o: 0.72 * o }) + (name ? g(text(gx + lx, gy2 + ly, name, { size: 38, w: 900, fill: '#f4efe2' }), { o }) : '');
        if (mp === 0.75) back2 += e; else front += e;
      });
      const mov = g(earth('em', ex, ey, er, { sun: sunDir(ex, ey, OR.cx, OR.cy) }), { o: prog(t, c[0] + 1.6, 0.4) });
      const behind = Math.sin(Math.PI - 2 * Math.PI * p) < -0.05;
      a += back2 + (behind ? mov : '') + sunR(OR.cx, OR.cy, 70, t) + front + (behind ? '' : mov);
      a += g(text(OR.cx, OR.cy + 128, 'たいよう', { size: 36, w: 900, fill: '#fff3c4' }), { o: win(t, c[0] + 0.6, tL0, 0.3) });
      // かたむきの しるし
      if (zoom > 0) {
        const r = er, tr = rad(23.4);
        let z = `<line x1="${ex}" y1="${ey - r * 1.5}" x2="${ex}" y2="${ey + r * 1.5}" stroke="#fff" stroke-width="4" stroke-dasharray="10 10" opacity="0.9"/>`;
        z += `<path d="M ${ex} ${f1(ey - r * 1.5)} A ${f1(r * 1.5)} ${f1(r * 1.5)} 0 0 1 ${f1(ex + Math.sin(tr) * r * 1.5)} ${f1(ey - Math.cos(tr) * r * 1.5)}" fill="none" stroke="${SW.ly}" stroke-width="8" stroke-linecap="round"/>`;
        a += g(z, { o: zoom });
        a += lab(ex + 330, ey - 214, 'やく 23.4ど かたむいて いる', zoom, { col: C.ink, size: 36 });
      }
      a += lab(1000, 120, 'どうして たかさが かわるの？', win(t, c[0] + 0.3, c[1] - 0.3, 0.3), { col: C.ink, size: 42 });
      a += lab(960, 764, 'かたむきは いつも おなじ むき', prog(t, c[2] + 0.4, 0.3), { col: C.ink, size: 44 });
      out += g(a, { o: aO });
    }
    // B：よこから みる。ひだりは 6がつごろ、みぎは 12がつごろ
    const bO = prog(t, c[3] - 0.3, 0.5);
    if (bO > 0) {
      const SX = 960, SY = 400, R = 170, E1 = [400, SY], E2 = [1520, SY];
      let b = '';
      const r1 = prog(t, c[3] + 0.2, 0.5), e2 = prog(t, c[4] - 0.3, 0.5), r2 = prog(t, c[4] + 0.1, 0.5);
      b += flowRays(SX - 110, E1[0], SY, t, r1) + flowRays(SX + 110, E2[0], SY, t, r2);
      b += sunR(SX, SY, 90, t);
      b += earth('e1', E1[0], E1[1], R, { sun: [1, 0], japan: 1, aus: prog(t, c[6] + 0.6, 0.1) > 0 ? 1 : 0 });
      b += lab(E1[0], 694, '6がつごろ', prog(t, c[3] + 0.3, 0.3), { col: C.ink, size: 42 });
      const j1 = spot(E1[0], E1[1], R, 35, 1), n1 = [E1[0] + Math.sin(rad(23.4)) * R * 1.32, E1[1] - Math.cos(rad(23.4)) * R * 1.32];
      b += g(text(n1[0] + 26, n1[1] - 8, 'きた', { size: 36, w: 900, fill: '#ffd9cc', anchor: 'start' }), { o: prog(t, c[3] + 0.6, 0.3) });
      b += tag(j1[0], j1[1], 640, 196, 'にっぽんは なつ', prog(t, cueF(3, 0.6), 0.3), { col: SW.sum, size: 44, dot: 0 });
      if (e2 > 0) {
        let e = earth('e2', E2[0], E2[1], R, { sun: [-1, 0], japan: -1, aus: prog(t, c[6] + 0.2, 0.1) > 0 ? -1 : 0 });
        b += g(e, { o: e2 });
        b += lab(E2[0], 694, '12がつごろ', e2, { col: C.ink, size: 42 });
        const j2 = spot(E2[0], E2[1], R, 35, -1);
        b += tag(j2[0], j2[1], 1250, 170, 'にっぽんは ふゆ', prog(t, cueF(4, 0.62), 0.3), { col: SW.win, size: 44, dot: 0 });
        const hf = win(t, c[4] - 0.2, cueE(4) - 0.4, 0.3);
        b += g(`<path d="M 520 610 Q 960 790 1392 618" fill="none" stroke="#f4efe2" stroke-width="8" stroke-linecap="round" stroke-dasharray="2 18"/>` + arrow2(1380, 624, 1408, 606, '#f4efe2', 8) + text(960, 742, 'はんとし たつと', { size: 40, w: 900, fill: '#f4efe2' }), { o: hf });
        // みなみがわの オーストラリア
        const a2 = spot(E2[0], E2[1], R, -25, -1), a1 = spot(E1[0], E1[1], R, -25, 1);
        b += tag(a2[0], a2[1], 1215, 588, 'オーストラリアは なつ', prog(t, c[6] + 0.3, 0.3), { col: SW.sum, size: 40, dot: 0 });
        b += tag(a1[0], a1[1], 705, 604, 'オーストラリアは ふゆ', prog(t, cueF(6, 0.45), 0.3), { col: SW.win, size: 40, dot: 0 });
      }
      out += g(b, { o: bO });
      out += kidShow('S', t, 960, 842, { s: 0.42, start: c[5] - 0.6, n: 0, bubble: false, end: c[6] + 0.3 });
      out += talkBubble('S', 960, 592, 960, 652, 46);
      out += burst(960, 764, 'きせつが はんたい', t, cueF(6, 0.5), { col: C.ink, size: 46 });
    }
    out += topBadge(true);
    return out;
  },
});

// 8. 「ちかいから あつい」では ない：いちばん ちかいのは 1がつ、いちばん とおいのは 7がつ
SCENES.push({
  id: 'distance', night: true,
  draw(t) {
    const c = [0, 1, 2].map(k => cue(k)), SX = 960, SY = 460, R = 110, K = 3.6;
    const EJ = [SX + 147 * K, SY], EL = [SX - 152 * K, SY];  // 1がつ：やく 1おく4700まんkm、7がつ：やく 1おく5200まんkm
    let out = spaceBg();
    // よそうの ②
    const s = OPTS[1][1];
    let cd = card(980, 124) + `<circle cx="-420" cy="0" r="42" fill="${C.accent}"/>` + text(-420, 3, '②', { size: 48, w: 900, fill: '#fff' }) + text(-356, 2, s, { size: fit(s, 760, 50), w: 700, anchor: 'start' });
    const xk = prog(t, cueF(2, 0.55), 0.3);
    out += pop(cd, t, 0.3, 1040, 150);
    out += g(cross(0, 0, 0.62), { x: 1590, y: 150, o: xk, s: lerp(1.5, 1, eo(xk)) });
    out += g(bigQ(110), { x: 1590, y: 150, o: win(t, c[0] + 0.5, cueF(2, 0.55), 0.3) });
    out += sunR(SX, SY, 80, t);
    out += g(text(SX, SY + 140, 'たいよう', { size: 36, w: 900, fill: '#fff3c4' }), { o: win(t, 0.6, c[1] - 0.2, 0.3) });
    // 1がつ（みぎ）
    const k1 = prog(t, c[1] - 0.2, 0.5);
    if (k1 > 0) {
      let e = earth('dj', EJ[0], EJ[1], R, { sun: [-1, 0], japan: -1 });
      e += arrow2(SX + 110, SY, EJ[0] - R - 12, SY, SW.ly, 8) + arrow2(EJ[0] - R - 12, SY, SX + 110, SY, SW.ly, 8);
      out += g(e, { o: k1 });
      out += lab(EJ[0], 262, '1がつ：にっぽんは ふゆ', prog(t, cueF(1, 0.55), 0.3), { col: SW.win, size: 38 });
      out += g(text(1200, SY + 148, 'やく 1おく4700まんkm', { size: 36, w: 900, fill: '#fff3c4' }), { o: prog(t, c[1] + 0.6, 0.3) });
      out += burst(EJ[0], 684, 'いちばん ちかい', t, cueF(1, 0.3), { col: SW.sum, size: 42 });
    }
    // 7がつ（ひだり）
    const k2 = prog(t, c[2] - 0.2, 0.5);
    if (k2 > 0) {
      let e = earth('dl', EL[0], EL[1], R, { sun: [1, 0], japan: 1 });
      e += arrow2(SX - 110, SY, EL[0] + R + 12, SY, SW.ly, 8) + arrow2(EL[0] + R + 12, SY, SX - 110, SY, SW.ly, 8);
      out += g(e, { o: k2 });
      out += lab(EL[0], 262, '7がつ：にっぽんは なつ', prog(t, cueF(2, 0.28), 0.3), { col: SW.sum, size: 38 });
      out += g(text(720, SY + 148, 'やく 1おく5200まんkm', { size: 36, w: 900, fill: '#fff3c4' }), { o: prog(t, c[2] + 0.6, 0.3) });
      out += burst(EL[0], 684, 'いちばん とおい', t, cueF(2, 0.12), { col: SW.win, size: 42 });
    }
    out += lab(960, 800, 'ちかいから あつい、のでは ない', prog(t, cueF(2, 0.62), 0.3), { col: C.red, size: 46 });
    out += topBadge(true);
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const cs = [1, 2, 3, 4].map(k => cue(k));
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cs[0] - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -560;
      let a = pop(card(1340, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1060, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ひかりが あつまって つよい', SW.sum], ['ひるも ながい', C.ochre], ['ちきゅうの かたむき', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cs[0] - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, cs[0] - 0.2, 400, 196);
      const sh = `<ellipse cx="26" cy="42" rx="44" ry="8" fill="#2b3a2b" opacity="0.5"/><g transform="translate(-12 44) scale(0.2)">${sister(0, { pose: 'stand' })}</g>`;
      const tc = `<g transform="translate(-6 -2) rotate(-35) scale(0.4) translate(0 96)">${TORCH}</g><ellipse cx="20" cy="36" rx="26" ry="8" fill="${SW.ly}"/>`;
      const items = [
        [sh, 'はれた ひの おひる、かげの ながさを きせつで くらべる', C.ink],
        [tc, 'おとなと、かいちゅうでんとうで まっすぐと ななめを くらべる', C.ink],
        [warnIcon(0.85), 'たいようは じかに みない', C.red],
        [warnIcon(0.85), 'ひかりを ひとの めに むけない', C.red],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1440, 46, 900)));
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(108, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, cs[i], 230, 340 + i * 124);
      });
      b += kidShow('K', t, 1700, 800, { s: 0.66, start: cs[2] + 0.4, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「どうして なつは あつくて、ふゆは さむいの？」へ';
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
