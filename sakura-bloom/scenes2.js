// ---------- よく使う道具 ----------
const f1 = v => Math.round(v * 10) / 10;
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const paperBg = (c = C.paper) => `<rect width="1920" height="1080" fill="${c}"/>`;
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// 白い下じきつきの文字
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return ''; const w = tw(str, size, 900) + 40;
  return g(`<rect x="${-w / 2}" y="${-size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.5}" fill="${fill}" opacity="0.94"/>` + ctext(0, 2, str, { size, w: 900, fill: col }), { x, y, o });
};
// 絵の (x, y) を指す線と、(bx, by) に置く名前
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => o <= 0 ? '' :
  g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="12" stroke-linecap="round"/><line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="${col}" stroke="#fff" stroke-width="4"/>`, { o }) + lab(bx, by, str, o, { col, size });
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
const arrowR = (len = 90, col = C.ochre) => `<path d="M ${-len / 2} 0 L ${len / 2 - 6} 0 M ${len / 2 - 30} -24 L ${len / 2} 0 L ${len / 2 - 30} 24" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
// 0→1 に d 秒かけて上がる坂を a から t まで足しあわせたもの（進んだ道のりに使う）
const rampI = (t, a, d) => t <= a ? 0 : t < a + d ? (t - a) * (t - a) / (2 * d) : t - a - d / 2;
// 予想の3択
function guessScene(t, title, OPTS, kid) {
  let out = paperBg() + topBadge();
  out += pop(text(0, 0, title, { size: fit(title, 1300, 84, 900), w: 900 }), t, 0.3, 900, 210);
  const cur = curLine(), sz = Math.min(...OPTS.map(o => fit(o[1], 1010, 54)));
  OPTS.forEach(([n, s], i) => {
    const on = cur === i + 1;
    out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
      `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
      text(-430, 2, s, { size: sz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
  });
  out += pop(`<g transform="scale(0.72)">${kid === 'B' ? brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] }) : sister(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
  const c0 = cueE(3) + 0.3;
  [3, 2, 1].forEach((n, i) => {
    const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
    if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 215, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
  });
  return out;
}
// 正解のカード（n: 0〜2 が正解の番号）。丸は番号の丸の中心に合わせる
function answerCard(t, OPTS, n, chips, { chipSize = 42 } = {}) {
  const s = OPTS[n][1], CX = 960, CY = 420, NX = -540;
  let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${[C.blueUi, C.accent, C.redUi][n]}"/>` + text(NX, 3, OPTS[n][0], { size: 56, w: 900, fill: '#fff' }) +
    text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
  const ring = prog(t, 1.2, 0.5);
  a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
  a += chipsRow(chips, t, 960, 660, { start: 2.4, step: 0.9, size: chipSize });
  return a;
}
// おわりの場面
function endScene(t, pg) {
  const D = sceneDur(NOW.i);
  let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
  out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
  out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
  out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
  const p2 = 'くわしくは サイトの「' + pg + '」へ';
  out += g(text(0, 0, p2, { size: fit(p2, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 50, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
  const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
  out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
  out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
  out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
  const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
  out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR) + 36, 372, face(kR));
  out += `<rect width="1920" height="1080" fill="#000" opacity="${prog(t, D - 1.0, 1.0)}"/>`;
  return out;
}
// 題名の場面（つかみの終わりにかぶせる）
function titleCard(t, t0, line1, line2, icon = '') {
  const tk = prog(t, t0, 0.6); if (tk <= 0) return '';
  let out = `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
  out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
  const T = (inner, size) => `<text x="0" y="0" font-size="${size}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`;
  out += g(T(line1[0], line1[1]), { x: 960, y: 440, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
  out += g(T(line2[0], line2[1]), { x: 960, y: 620, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
  if (icon) out += pop(icon, t, t0 + 1.8, 960, 830);
  return out;
}
// みのまわり図鑑 動画「桜は、どうしてみんな同じころにいっせいに咲くの？」
const SK = { pink: '#f7b3cb', pinkL: '#fde0ea', pinkD: '#e57fa6', trunk: '#6e4b34', trunkD: '#553726', bud: '#b9657f', leaf: '#6cb356', leafD: '#4c8f3e', stock: '#8a6a4a' };
const OPTS = [['①', 'うえた ひが、みんな おなじだから'], ['②', 'どの きも、もとは おなじ 1ぽんの きだから'], ['③', 'となりの きを みて、まねを して いるから']];

// ---------- 小さな絵 ----------
const skyBg = (id, top = '#8fcdf2', bot = '#e9f6fc') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>`;
const cloudG = (s = 1, col = '#fff') => `<g transform="scale(${s})"><ellipse cx="0" cy="0" rx="120" ry="44" fill="${col}"/><circle cx="-46" cy="-24" r="46" fill="${col}"/><circle cx="20" cy="-40" r="58" fill="${col}"/><circle cx="72" cy="-14" r="38" fill="${col}"/></g>`;
const ground = (y = 790, c1 = '#9fd28a', c2 = '#86c274') => `<path d="M 0 ${y} Q 480 ${y - 26} 960 ${y} T 1920 ${y - 8} L 1920 1080 L 0 1080 Z" fill="${c1}"/><path d="M 0 ${y + 70} Q 600 ${y + 44} 1200 ${y + 74} T 1920 ${y + 62} L 1920 1080 L 0 1080 Z" fill="${c2}"/>`;
// 桜の木（足もとが原点、高さ 約330）。bloom 0=つぼみだけ → 1=満開。shed 0→1 で花がへる
const BLOB = [[0, -252, 76], [-82, -216, 66], [84, -213, 66], [-136, -166, 52], [138, -162, 52], [-46, -170, 60], [50, -168, 60], [0, -206, 70], [-96, -140, 40], [100, -137, 40]];
const BUDS = [[-95, -205], [0, -240], [98, -200], [-140, -165], [140, -160], [-62, -180], [60, -178], [-20, -200], [24, -205], [-115, -152], [116, -152], [3, -175]];
function sakuraTree(bloom = 1, { col = SK.pink, seed = 0, shed = 0 } = {}) {
  let o = `<path d="M -24 0 Q -12 -60 -14 -124 L 14 -124 Q 12 -60 26 0 Z" fill="${SK.trunk}"/><path d="M -4 -20 Q 2 -60 -2 -100" stroke="${SK.trunkD}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  o += pline([[0, -112], [-40, -160], [-95, -205]], 14, SK.trunk) + pline([[0, -116], [5, -180], [0, -240]], 14, SK.trunk) + pline([[0, -112], [45, -160], [98, -200]], 13, SK.trunk) +
    pline([[-40, -160], [-110, -150], [-140, -165]], 9, SK.trunk) + pline([[45, -160], [110, -150], [140, -160]], 9, SK.trunk);
  if (bloom < 0.95 || shed > 0.3) o += BUDS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${SK.bud}"/>`).join('');
  const light = mix(col, '#ffffff', 0.5), dark = mix(col, '#c9567f', 0.35);
  let a = '', b = '';
  BLOB.forEach(([x, y, r], i) => {
    const k = eo(clamp(bloom * 1.3 - rnd(i + seed * 7, 21) * 0.3)) * (1 - shed * (0.72 + rnd(i + seed * 7, 22) * 0.2));
    if (k <= 0.02) return;
    a += `<circle cx="${x}" cy="${y}" r="${f1(r * k)}" fill="${i > 7 ? dark : col}"/>`;
    b += `<circle cx="${f1(x - r * 0.22 * k)}" cy="${f1(y - r * 0.24 * k)}" r="${f1(r * 0.5 * k)}" fill="${light}" opacity="0.75"/>`;
    for (let j = 0; j < 3; j++) { const an = rnd(i * 5 + j, 23) * 6.28, d = r * k * (0.35 + 0.4 * rnd(i * 5 + j, 24)); b += `<circle cx="${f1(x + Math.cos(an) * d)}" cy="${f1(y + Math.sin(an) * d)}" r="${f1(5 * k)}" fill="${dark}" opacity="0.7"/>`; }
  });
  return o + a + b;
}
// さくらの花（上から見たところ）。open 0→1 でひらく。drop 0→1 で花びらが はなれて落ちる
function blossom(open = 1, { drop = 0, col = SK.pink } = {}) {
  let o = '';
  for (let i = 0; i < 5; i++) {
    const a = i * 72, dk = clamp(drop * 1.6 - i * 0.12), dy = dk * dk * 190, dx = Math.sin(i * 2.4) * 40 * dk;
    o += `<g transform="translate(${f1(dx)} ${f1(dy)}) rotate(${f1(a + dk * 70 * (i % 2 ? 1 : -1))}) scale(${f1(0.25 + 0.75 * open)})" opacity="${f1(1 - clamp(dk * 1.2 - 0.75) * 4)}"><path d="M 0 -6 Q -30 -34 -17 -66 L 0 -54 L 17 -66 Q 30 -34 0 -6 Z" fill="${col}" stroke="${SK.pinkD}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  }
  o += `<circle r="${f1(11 * (0.5 + 0.5 * open))}" fill="#d85a80"/>`;
  if (open > 0.6) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; o += `<circle cx="${f1(Math.cos(a) * 17)}" cy="${f1(Math.sin(a) * 17)}" r="3.6" fill="#f6c443"/>`; }
  return o;
}
// ちる花びら。地面（y1）につくと、そこに のこる
function petals(t, t0, n, x0, x1, y0, y1, { span = 3, sp = 150, wind = 0, seed = 0 } = {}) {
  let out = '';
  for (let i = 0; i < n; i++) {
    const age = t - t0 - rnd(i + seed, 31) * span; if (age < 0) continue;
    const yy = y0 + rnd(i + seed, 32) * 90 + age * sp * (0.7 + rnd(i + seed, 33) * 0.6), land = yy >= y1 - rnd(i + seed, 35) * 30;
    const ty = y1 - rnd(i + seed, 35) * 30, fa = land ? (ty - y0 - rnd(i + seed, 32) * 90) / (sp * (0.7 + rnd(i + seed, 33) * 0.6)) : age;
    const x = lerp(x0, x1, rnd(i + seed, 34)) + Math.sin(fa * 2.2 + i) * 26 + wind * fa, y = land ? ty : yy;
    out += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="10" ry="6" fill="${i % 3 ? SK.pinkL : SK.pink}" stroke="${SK.pinkD}" stroke-width="1.5" transform="rotate(${f1(land ? i * 50 % 30 - 15 : fa * 140 + i * 50)} ${f1(x)} ${f1(y)})"/>`;
  }
  return out;
}
// いでんしの ふだ（色が同じ＝同じ遺伝子）
const geneTag = (col, s = 1) => `<g transform="scale(${s})"><rect x="-42" y="-32" width="84" height="64" rx="14" fill="#fff" stroke="${col}" stroke-width="6"/><path d="M -26 -14 Q -13 14 0 0 T 26 14" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round"/><path d="M -26 14 Q -13 -14 0 0 T 26 -14" fill="none" stroke="${mix(col, '#ffffff', 0.45)}" stroke-width="7" stroke-linecap="round"/></g>`;
// おんどけい（level 0〜1）
const thermo = (level) => `<rect x="-26" y="-250" width="52" height="300" rx="26" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="70" r="50" fill="#fff" stroke="${C.ink}" stroke-width="6"/><circle cx="0" cy="70" r="36" fill="${C.red}"/><rect x="-13" y="${f1(40 - 260 * level)}" width="26" height="${f1(260 * level + 10)}" rx="13" fill="${C.red}"/>` +
  [0, 1, 2, 3].map(i => `<line x1="34" y1="${-200 + i * 60}" x2="52" y2="${-200 + i * 60}" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>`).join('');
// えどの うえきしょくにん（足もとが原点）
const gardener = (t) => `<g>
  <rect x="-30" y="-110" width="22" height="110" rx="10" fill="#3d4a66"/><rect x="8" y="-110" width="22" height="110" rx="10" fill="#3d4a66"/>
  <path d="M -40 -6 h 34 v 10 h -40 Z M 6 -6 h 34 l 6 10 h -40 Z" fill="#c9a36a"/>
  <path d="M -52 -250 Q 0 -266 52 -250 L 62 -100 Q 0 -88 -62 -100 Z" fill="#2f4f7a"/>
  <path d="M -10 -256 L 0 -150 L 10 -256" fill="none" stroke="#e9edf3" stroke-width="8" stroke-linejoin="round"/>
  <rect x="-62" y="-150" width="124" height="20" fill="#1d3352"/>
  <g transform="translate(46 -236) rotate(${f1(-50 + Math.sin(t * 2.5) * 6)})"><rect x="-12" y="-4" width="24" height="96" rx="12" fill="#2f4f7a"/><circle cx="0" cy="96" r="15" fill="#f2c9a5"/></g>
  <g transform="translate(-46 -236) rotate(14)"><rect x="-12" y="-4" width="24" height="96" rx="12" fill="#2f4f7a"/><circle cx="0" cy="96" r="15" fill="#f2c9a5"/></g>
  <g transform="translate(0 -320)"><circle r="68" fill="#f2c9a5"/><path d="M -68 -6 Q -70 -70 0 -72 Q 70 -70 68 -6 Q 40 -44 0 -44 Q -40 -44 -68 -6 Z" fill="#2b2622"/><rect x="-9" y="-98" width="18" height="34" rx="8" fill="#2b2622"/>
   <rect x="-70" y="-30" width="140" height="16" rx="6" fill="#fff"/><circle cx="-22" cy="6" r="6" fill="${C.ink}"/><circle cx="22" cy="6" r="6" fill="${C.ink}"/><path d="M -16 30 Q 0 44 16 30" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/><circle cx="-42" cy="24" r="10" fill="#f1b8a8" opacity="0.8"/><circle cx="42" cy="24" r="10" fill="#f1b8a8" opacity="0.8"/></g></g>`;
// はさみ
const scissors = (open = 1) => `<g><g transform="rotate(${f1(-14 * open)})"><path d="M 0 0 L 110 -8 L 110 6 Z" fill="#b9c4cc" stroke="${C.ink}" stroke-width="3"/><circle cx="-40" cy="10" r="22" fill="none" stroke="${C.redUi}" stroke-width="10"/></g><g transform="rotate(${f1(14 * open)})"><path d="M 0 0 L 110 8 L 110 -6 Z" fill="#d5dde3" stroke="${C.ink}" stroke-width="3"/><circle cx="-40" cy="-10" r="22" fill="none" stroke="${C.redUi}" stroke-width="10"/></g><circle r="6" fill="${C.ink}"/></g>`;
// つぎほ（切った えだ）
const scion = () => pline([[0, 0], [4, -60], [0, -120]], 16, SK.trunk) + pline([[2, -50], [34, -86]], 10, SK.trunk) + `<circle cx="0" cy="-124" r="9" fill="${SK.bud}"/><circle cx="38" cy="-90" r="8" fill="${SK.bud}"/><circle cx="-10" cy="-78" r="8" fill="${SK.bud}"/>`;

// 1. つかみ：町じゅうの桜が いっせいに咲いて、いっせいに散る
const HTREES = [640, 980, 1320, 1660];
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c3 = cue(3), e3 = cueE(3);
    const bloom = eo(prog(t, c0 + 0.3, 2.2)), fallT = cueF(1, 0.6), shed = 0.55 * eio(prog(t, fallT, 3.0));
    let out = skyBg('skh') + g(cloudG(0.9), { x: 380 + t * 8, y: 210, o: 0.9 }) + g(cloudG(0.6), { x: 1500 - t * 6, y: 150, o: 0.8 });
    out += `<path d="M 0 700 Q 400 600 900 690 T 1920 640 L 1920 1080 L 0 1080 Z" fill="#b9dfa6"/>`;
    out += house(470, 770, 1.0) + house(1150, 760, 0.9, '#f4ead8', '#5d7fa8') + house(1500, 765, 0.95, '#f6e7d0', '#8a9a5b');
    out += ground(780);
    HTREES.forEach((x, i) => { out += g(sakuraTree(bloom, { seed: i, shed }), { x, y: 826 - (i % 2) * 8, s: 1.35 }); });
    out += petals(t, fallT, 70, 420, 1880, 420, 836, { span: 4.5, sp: 130, wind: -14 });
    out += pop(lab(0, 0, 'おなじ ひに さきはじめる', 1, { size: 50, col: SK.pinkD }), t, c1 + 0.4, 1130, 250, { end: fallT });
    out += pop(lab(0, 0, 'おなじ ころに ちる', 1, { size: 50, col: C.blueUi }), t, fallT + 0.2, 1130, 250, { end: c3 + 0.2 });
    out += pop(bigQ(190), t, c3 + 0.6, 1130, 250);
    out += kidShow('B', t, 330, 850, { s: 0.48, start: 0.5, n: 1, bubble: false, look: [6, -8] });
    out += kidShow('S', t, 160, 850, { s: 0.5, start: 0.3, n: 0, look: [6, -8] });
    out += titleCard(t, e3 + 0.6, [`さくらは どうして`, 122], [`<tspan fill="${SK.pinkD}">いっせいに</tspan> さくの？`, 132],
      [-2, -1, 0, 1, 2].map(i => g(blossom(1), { x: i * 150, y: i % 2 ? -14 : 0, s: 0.9, r: i * 20 })).join(''));
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'どうして いっせいに さくの？', OPTS, 'B'); } });

// 3. 花の芽は、前の年の夏にできる → 冬の寒さで目をさます → 春に咲く
SCENES.push({
  id: 'bud',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const aut = eio(prog(t, c1 + 0.2, 1.2)), wtr = eio(prog(t, c2 - 0.2, 1.0)), spr = eio(prog(t, c3 - 0.2, 1.0));
    const bgc = mix(mix(mix('#e6f4df', '#f8ecd6', aut), '#cddff0', wtr), '#fdeaf1', spr);
    let out = paperBg(bgc) + topBadge();
    const season = spr > 0.5 ? 3 : wtr > 0.5 ? 2 : aut > 0.5 ? 1 : 0;
    ['なつ', 'あき', 'ふゆ', 'はる'].forEach((s, i) => {
      out += pop(g(badge(s, { fill: i === season ? [C.accent, C.ochre, C.blueUi, SK.pinkD][i] : '#bdb8aa', size: i === season ? 46 : 36 }), {}), t, 0.2 + i * 0.1, 720 + i * 200, 150);
      if (i < 3) out += g(arrowR(40, '#a9a393'), { x: 820 + i * 200, y: 150, s: 0.6, o: prog(t, 0.5, 0.3) });
    });
    out += lab(820, 232, 'まえの とし', prog(t, c0 + 0.4, 0.4) * (1 - wtr), { size: 34, col: C.muted });
    // おひさま（なつ・はる）
    out += g(sunDisc(1640, 300, 76, 0), { o: Math.max(1 - aut * 1.2, spr) });
    // えだ
    out += `<path d="M -20 700 Q 420 660 800 600 Q 1040 560 1240 470" fill="none" stroke="${SK.trunk}" stroke-width="52" stroke-linecap="round"/>` + pline([[820, 596], [900, 520], [950, 470]], 26, SK.trunk) +
      `<path d="M 60 690 Q 400 660 760 606" fill="none" stroke="${SK.trunkD}" stroke-width="6" stroke-linecap="round" opacity="0.6"/>`;
    // はっぱ（あきに おちる）
    [[330, 640, -30], [560, 612, 20], [1080, 520, -40], [1220, 462, 10], [690, 590, -150]].forEach(([x, y, r], i) => {
      const fk = prog(t, c1 + 0.5 + i * 0.35, 1.6), col = mix(SK.leaf, '#d9a441', clamp(aut * 1.4));
      if (fk >= 1) return;
      out += g(`<path d="M 0 0 Q -44 -50 0 -124 Q 44 -50 0 0 Z" fill="${col}"/><path d="M 0 -6 L 0 -110" stroke="${mix(col, '#000000', 0.25)}" stroke-width="4"/>`, { x: x + Math.sin(fk * 6 + i) * 40 * fk, y: y + fk * fk * 520, r: r + fk * 160, o: 1 - prog(fk, 0.75, 0.25) });
    });
    // ゆき（ふゆ）
    const sn = wtr * (1 - spr);
    if (sn > 0) for (let i = 0; i < 46; i++) { const y = ((t * (60 + rnd(i, 41) * 50) + rnd(i, 42) * 900) % 900) + 60; out += `<circle cx="${f1(rnd(i, 43) * 1920 + Math.sin(t + i) * 20)}" cy="${f1(y)}" r="${f1(5 + rnd(i, 44) * 5)}" fill="#fff" opacity="${f1(0.9 * sn)}"/>`; }
    // め → はな
    const BX = 966, BY = 372, wake = cueF(2, 0.62), open = eo(prog(t, cueF(3, 0.55), 1.2)), swell = 1 + 0.28 * eio(prog(t, c3 + 0.3, cueF(3, 0.55) - c3 - 0.3));
    const born = back(prog(t, c0 + 0.5, 0.6)), asleep = t > c1 + 0.6 && t < wake;
    if (open < 1) {
      let bud = `<path d="M 0 78 Q -64 40 -44 -30 Q -24 -84 0 -98 Q 24 -84 44 -30 Q 64 40 0 78 Z" fill="${mix('#9a6a55', '#d98aa6', clamp((swell - 1) * 3.4))}" stroke="${SK.trunkD}" stroke-width="5"/><path d="M -30 30 Q 0 50 30 30 M -38 -4 Q 0 18 38 -4" fill="none" stroke="${SK.trunkD}" stroke-width="4" opacity="0.5"/>`;
      bud += asleep ? `<path d="M -26 -22 q 10 10 20 0 M 6 -22 q 10 10 20 0" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>` : `<circle cx="-16" cy="-22" r="6.5" fill="${C.ink}"/><circle cx="16" cy="-22" r="6.5" fill="${C.ink}"/>`;
      bud += `<path d="M -9 -2 Q 0 ${asleep ? 2 : 8} 9 -2" fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>`;
      out += g(bud, { x: BX, y: BY, s: 1.6 * Math.max(born, 0.001) * swell * (1 - open * 0.5), o: 1 - open });
    }
    if (open > 0) out += g(blossom(open), { x: BX, y: BY - 20, s: 3.6 * Math.max(back(open), 0.001), r: (1 - open) * -40 });
    if (asleep) [0, 1, 2].forEach(i => { const f = ((t * 0.5 + i / 3) % 1); out += g(text(0, 0, 'z', { size: 44 + i * 16, w: 900, fill: C.blueUi }), { x: BX + 110 + f * 90, y: BY - 130 - f * 110, o: Math.sin(f * Math.PI) * prog(t, c1 + 0.6, 0.4) }); });
    if (t > wake && t < wake + 1.2) out += spark(BX, BY - 10, 150 + (t - wake) * 40, 1 - prog(t, wake + 0.6, 0.6), C.ochre);
    out += tag(BX + 60, BY + 30, 1380, 560, 'はなの め', win(t, c0 + 1.0, c1 + 0.3, 0.3), { col: SK.bud, size: 46 });
    const L = (s, a, b, col) => pop(lab(0, 0, s, 1, { size: 50, col }), t, a, 960, 770, { end: b });
    out += L('まえの としの なつに できる', cueF(0, 0.5), c1 + 0.1, C.accent) + L('ねむるように やすむ', c1 + 0.5, c2 + 0.1, C.ochre) + L('ふゆの さむさに あたる', c2 + 0.4, wake, C.blueUi) +
      L('めを さます', wake + 0.1, c3 + 0.1, C.blueUi) + L('あたたかく なると、そだって さく', c3 + 0.5, 1e9, SK.pinkD);
    return out;
  },
});

// 4. ソメイヨシノ：およそ8割／江戸の植木職人
SCENES.push({
  id: 'somei',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.4, 0.4);
    if (aO > 0) {
      let a = g(sakuraTree(eo(prog(t, 0.2, 1.0))), { x: 660, y: 800, s: 1.9 });
      a += pop(badge('ソメイヨシノ', { fill: SK.pinkD, size: 64, pad: 50 }), t, cueF(0, 0.45), 1320, 400);
      a += g(text(1320, 520, 'まちの さくらの', { size: 46, w: 900 }) + text(1320, 584, 'おおくは これ', { size: 46, w: 900 }), { o: prog(t, cueF(0, 0.45) + 0.5, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = win(t, c1 - 0.1, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = '';
      for (let i = 0; i < 10; i++) {
        const x = 400 + (i % 5) * 280, y = 410 + Math.floor(i / 5) * 280, st = c1 + 0.3 + i * 0.22, som = i < 8;
        b += pop(sakuraTree(1, { col: som ? SK.pink : '#d9d2c4', seed: i }) + (som ? '' : ''), t, st, x, y, { s: 0.72 });
        if (som) b += g(`<rect x="-118" y="-250" width="236" height="262" rx="26" fill="none" stroke="${SK.pinkD}" stroke-width="7"/>`, { x, y, o: prog(t, cueF(1, 0.5) + i * 0.08, 0.3) });
      }
      b += pop(lab(0, 0, 'にほんの さくらの およそ 8わりが ソメイヨシノ', 1, { size: 48, col: SK.pinkD }), t, cueF(1, 0.5), 960, 748);
      b += g(text(960, 816, '（と いわれて いる）', { size: 38, w: 700, fill: C.muted }), { o: prog(t, cueF(1, 0.8), 0.4) });
      out += g(b, { o: bO });
    }
    const cO = prog(t, c2 - 0.1, 0.5);
    if (cO > 0) {
      let c = `<rect x="260" y="230" width="1400" height="590" rx="40" fill="${C.ochreSoft}"/><path d="M 260 700 H 1660 V 780 Q 1660 820 1620 820 H 300 Q 260 820 260 780 Z" fill="#d9c79a"/>`;
      c += g(gardener(t), { x: 440, y: 740, s: 1.05 });
      c += `<path d="M 670 742 L 690 640 L 830 640 L 850 742 Z" fill="#b5673f"/><rect x="676" y="626" width="168" height="26" rx="8" fill="#c97a4f"/>`;
      c += g(sakuraTree(eo(prog(t, cueF(2, 0.5), 1.4))), { x: 760, y: 640, s: 0.95 });
      c += pop(badge('えどじだいの おわりごろ', { fill: C.ochre, size: 46 }), t, c2 + 0.3, 960, 160);
      c += pop(lab(0, 0, 'そめいむらの うえきしょくにんが つくったと される', 1, { size: 44, col: C.ink, fill: '#fff' }), t, cueF(2, 0.4), 960, 790);
      out += g(c, { o: cO });
      out += kidShow('K', t, 1520, 720, { s: 0.6, start: cueE(2) - 1.2, n: 0 });
    }
    return out;
  },
});

// 5. 種ができない → 接ぎ木 → みんなコピー
const COPIES = [[860, 440], [1100, 440], [1340, 440], [860, 810], [1100, 810], [1340, 810]];
SCENES.push({
  id: 'graft',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), e2 = cueE(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.4, 0.4);
    if (aO > 0) out += g(g(sakuraTree(1), { x: 660, y: 810, s: 1.8 }) + pop(bigQ(200), t, c0 + 0.7, 1400, 380) + pop(lab(0, 0, 'ソメイヨシノの ひみつ', 1, { size: 52, col: SK.pinkD }), t, c0 + 0.3, 1400, 590), { o: aO });
    const bO = win(t, c1 - 0.1, c2 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(blossom(1), t, c1 + 0.2, 520, 450, { s: 2.6 }) + pop(blossom(1), t, c1 + 0.5, 860, 450, { s: 2.6 });
      b += pop(text(0, 0, '＋', { size: 90, w: 900, fill: C.muted }), t, c1 + 0.5, 690, 450) + pop(arrowR(110), t, c1 + 0.9, 1110, 450);
      b += pop(`<ellipse rx="62" ry="82" fill="#8a5a3a" stroke="${SK.trunkD}" stroke-width="6"/><path d="M -22 -40 Q -34 0 -20 40" fill="none" stroke="#b98a62" stroke-width="8" stroke-linecap="round"/>`, t, c1 + 1.1, 1380, 450);
      const xk = prog(t, cueF(1, 0.42), 0.3);
      b += g(cross(1380, 450, 1.5), { o: xk, s: 1 }) ;
      b += lab(520, 660, 'ソメイヨシノ', prog(t, c1 + 0.4, 0.3), { size: 40, col: SK.pinkD }) + lab(860, 660, 'ソメイヨシノ', prog(t, c1 + 0.7, 0.3), { size: 40, col: SK.pinkD });
      b += pop(lab(0, 0, 'たねが できない', 1, { size: 54, col: C.red }), t, cueF(1, 0.42) + 0.2, 1380, 660);
      out += g(b, { o: bO });
    }
    const gO = win(t, c2 - 0.1, c3 - 0.1, 0.4);
    if (gO > 0) {
      const cut = cueF(2, 0.22), mvA = cueF(2, 0.34), mvB = cueF(2, 0.66), mv = eio(prog(t, mvA, mvB - mvA)), grow = eo(prog(t, cueF(2, 0.82), 1.6));
      let q = g(sakuraTree(1), { x: 470, y: 800, s: 1.45 });
      q += lab(470, 250, 'ソメイヨシノ', prog(t, c2 + 0.2, 0.3), { size: 40, col: SK.pinkD });
      // だいぎ（ほかの き）
      q += `<path d="M 1330 800 Q 1340 700 1338 620 L 1382 620 Q 1380 700 1392 800 Z" fill="${SK.stock}"/><path d="M 1330 800 q -40 6 -70 26 M 1392 800 q 40 6 70 26 M 1360 800 v 30" stroke="${SK.stock}" stroke-width="12" fill="none" stroke-linecap="round"/><ellipse cx="1360" cy="620" rx="22" ry="7" fill="#d9b98a"/>`;
      q += lab(1600, 700, 'ほかの き', prog(t, mvA, 0.3), { size: 42, col: SK.stock });
      // つぎほ
      const sx = lerp(730, 1360, mv), sy = lerp(450, 622, mv) - Math.sin(mv * Math.PI) * 190, sr = lerp(64, 0, mv);
      if (t > cut) q += g(scion() + (grow > 0 ? g(sakuraTree(1), { y: -60, s: 0.55 * grow, o: grow }) : ''), { x: sx, y: sy, r: sr });
      else q += g(scion(), { x: 730, y: 450, r: 64 });
      q += g(scissors(t < cut ? 1 - prog(t, cut - 0.25, 0.2) : prog(t, cut, 0.2)), { x: 700, y: 560, r: -72, s: 1.3, o: win(t, c2 + 0.4, cut + 0.7, 0.25) });
      if (t > cut && t < cut + 0.5) q += spark(735, 455, 70, 1 - prog(t, cut, 0.5), C.ochre);
      q += lab(900, 330, 'えだを きる', win(t, cut - 0.5, mvA + 0.4, 0.25), { size: 44, col: C.ink });
      const tp = prog(t, mvB, 0.4);
      q += g(`<rect x="1334" y="600" width="52" height="40" rx="8" fill="#fff" stroke="#c9c2b2" stroke-width="4"/><path d="M 1336 612 h 48 M 1336 626 h 48" stroke="#c9c2b2" stroke-width="3"/>`, { o: tp });
      q += lab(1600, 610, 'えだを つなぐ', win(t, mvB, 1e9, 0.3), { size: 44, col: C.ink });
      q += pop(badge('つぎき', { fill: C.accent, size: 64, pad: 52 }), t, mvB + 0.2, 1000, 200);
      q += g(arrowR(300, C.ochre), { x: 1010, y: 330, s: 1, o: win(t, mvA, mvB + 0.2, 0.2) * 0 });
      out += g(q, { o: gO });
    }
    const cO = prog(t, c3 - 0.1, 0.5);
    if (cO > 0) {
      let c = '';
      COPIES.forEach(([x, y], i) => {
        const st = cueF(3, 0.3) + i * 0.3, k = prog(t, st, 0.5);
        if (k > 0) c += `<line x1="470" y1="560" x2="${f1(lerp(470, x - 60, eo(k)))}" y2="${f1(lerp(560, y - 150, eo(k)))}" stroke="${SK.pinkD}" stroke-width="6" stroke-dasharray="6 16" stroke-linecap="round" opacity="0.7"/>`;
      });
      c += g(sakuraTree(1), { x: 400, y: 810, s: 1.5 }) + lab(400, 250, 'もとの 1ぽん', prog(t, c3 + 0.2, 0.3), { size: 46, col: SK.pinkD });
      COPIES.forEach(([x, y], i) => { c += pop(sakuraTree(1, { seed: 0 }), t, cueF(3, 0.3) + i * 0.3 + 0.2, x, y, { s: 0.72 }); });
      c += pop(badge('みんな コピー', { fill: SK.pinkD, size: 54, pad: 46 }), t, cueF(3, 0.75), 1100, 150);
      out += g(c, { o: cO });
      out += kidShow('B', t, 1700, 800, { s: 0.5, start: cueE(3) - 1.2, n: 0, side: 'left' });
    }
    return out;
  },
});

// 6. 同じ遺伝子だから、いっせいに咲いて散る
const TTREES = [520, 820, 1120, 1420, 1720];
SCENES.push({
  id: 'together',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    const warm = eio(prog(t, c1 + 0.2, cueF(1, 0.5) - c1 - 0.2)), b0 = cueF(1, 0.5), bloom = 0.62 * eo(prog(t, b0, 1.6)) + 0.38 * eo(prog(t, c2 + 0.2, 1.2));
    const fallT = cueF(2, 0.62), shed = 0.6 * eio(prog(t, fallT, 2.6));
    let out = skyBg('skt', mix('#a9cfe6', '#8fcdf2', warm), mix('#eef3f6', '#fdf1e2', warm)) + g(sunDisc(1560, 200, 70, 0, { glow: 0.4 + warm * 0.8 }), { o: 0.55 + 0.45 * warm });
    out += ground(770);
    TTREES.forEach((x, i) => { out += g(sakuraTree(bloom, { seed: i, shed }), { x, y: 800, s: 1.02 }); });
    out += petals(t, fallT, 80, 360, 1880, 500, 812, { span: 3.5, sp: 120, wind: -10, seed: 9 });
    TTREES.forEach((x, i) => { out += pop(geneTag(SK.pinkD, 1.05), t, c0 + 0.5 + i * 0.25, x, 742); });
    out += pop(lab(0, 0, 'どの きも おなじ いでんし', 1, { size: 50, col: SK.pinkD }), t, cueF(0, 0.5), 1060, 300, { end: c1 + 0.2 });
    out += g(`<rect x="-92" y="-300" width="184" height="470" rx="30" fill="#fff" opacity="0.85"/>` + thermo(lerp(0.22, 0.72, warm)) + text(0, 146, warm > 0.6 ? 'あたたかい' : 'さむい', { size: 30, w: 900, fill: warm > 0.6 ? C.red : C.blueUi }), { x: 190, y: 520, o: prog(t, 0.3, 0.4) });
    out += pop(lab(0, 0, 'おなじ あたたかさで、いっせいに さく', 1, { size: 50, col: SK.pinkD }), t, b0 + 0.3, 1060, 300, { end: c2 + 0.1 });
    out += pop(lab(0, 0, 'いっせいに まんかい', 1, { size: 52, col: SK.pinkD }), t, c2 + 0.4, 1060, 300, { end: fallT });
    out += pop(lab(0, 0, 'いっせいに ちる', 1, { size: 52, col: C.blueUi }), t, fallT + 0.2, 1060, 300);
    return out;
  },
});

// 7. ヤマザクラは、1本ずつばらばら
const YT = [[300, 780, '#f9d2d8', C.redUi, 0.2, 1, 0.5], [640, 700, '#fbe9ea', C.blueUi, 2.2, 0.75, 0], [980, 760, '#f3b4c4', C.accent, 0.9, 1, 0], [1320, 690, '#f8dcd6', C.ochre, 3.6, 0.3, 0], [1660, 770, '#f6c4cf', '#7a5cb8', 9, 0, 0]];
SCENES.push({
  id: 'yama',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = skyBg('sky') + g(cloudG(0.8), { x: 300 + t * 6, y: 190, o: 0.9 });
    out += `<path d="M 0 620 L 380 330 L 700 560 L 1040 280 L 1420 540 L 1700 380 L 1920 520 L 1920 1080 L 0 1080 Z" fill="#9cc7a0"/><path d="M 0 760 Q 300 640 640 690 T 1320 680 T 1920 740 L 1920 1080 L 0 1080 Z" fill="#7fb87a"/><path d="M 0 840 Q 500 760 1000 800 T 1920 800 L 1920 1080 L 0 1080 Z" fill="#6aa868"/>`;
    YT.forEach(([x, y, col, gc, d, target, sh], i) => {
      const bl = target * eo(prog(t, c2 + 0.3 + d, 1.3)), shed = sh * eio(prog(t, c2 + 2.6, 2.0));
      out += g(sakuraTree(bl, { col, seed: i + 3, shed }), { x, y, s: 0.98 });
      out += pop(geneTag(gc, 1.05), t, c1 + 0.4 + i * 0.3, x, y - 56);
    });
    out += petals(t, c2 + 2.8, 14, 180, 420, 520, 790, { span: 2.5, sp: 110, seed: 5 });
    out += pop(badge('ヤマザクラ', { fill: C.accent, size: 58, pad: 48 }), t, cueF(0, 0.3), 960, 170);
    out += pop(lab(0, 0, 'いでんしが 1ぽんずつ ちがう', 1, { size: 50, col: C.ink }), t, cueF(1, 0.4), 960, 300, { end: c2 + 0.1 });
    out += pop(lab(0, 0, 'さく じきも ばらばら', 1, { size: 54, col: C.redUi }), t, cueF(2, 0.45), 960, 300);
    return out;
  },
});

// 8. およそ10日で散る／離層
// 花を横から見た絵（がく・花びら3まい）。layer: しきりの見え方 0〜1、drop: 花びらが落ちる 0〜1
function flowerSide(layer = 0, drop = 0, sway = 0) {
  let o = pline([[0, 250], [0, 120]], 22, SK.leafD) + `<path d="M -62 40 Q -70 130 0 150 Q 70 130 62 40 Z" fill="${SK.leaf}" stroke="${SK.leafD}" stroke-width="6"/>`;
  [[-1, -34], [1, 34], [0, 0]].forEach(([d, r], i) => {
    const dk = clamp(drop * 1.5 - i * 0.2), dy = dk * dk * 240, dx = d * 60 * dk + Math.sin(dk * 5 + i) * 26 * dk;
    o += `<g transform="translate(${f1(d * 30 + dx)} ${f1(40 + dy)}) rotate(${f1(r + sway * (8 + i * 3) + dk * 60 * (d || 1))})" opacity="${f1(1 - clamp(dk * 1.25 - 0.9) * 4)}"><path d="M 0 0 Q -92 -70 -52 -210 L 0 -176 L 52 -210 Q 92 -70 0 0 Z" fill="${i === 2 ? SK.pinkL : SK.pink}" stroke="${SK.pinkD}" stroke-width="6" stroke-linejoin="round"/></g>`;
  });
  if (layer > 0) o += `<path d="M -60 40 Q 0 62 60 40" fill="none" stroke="${C.ochre}" stroke-width="${f1(14 * layer)}" stroke-linecap="round" opacity="${f1(layer)}"/>`;
  return o;
}
const windLines = (t, w = 520, n = 5) => Array.from({ length: n }, (_, i) => { const f = ((t * 0.9 + i / n) % 1), x = -w / 2 + f * w, y = -150 + i * 62; return `<path d="M ${f1(x - 110)} ${y} q 40 -22 80 0 t 80 0" fill="none" stroke="#7fb0d6" stroke-width="9" stroke-linecap="round" opacity="${f1(Math.sin(f * Math.PI) * 0.9)}"/>`; }).join('');
SCENES.push({
  id: 'fall',
  draw(t) {
    const c0 = cue(0), e0 = cueE(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg('#fdf3f6') + topBadge();
    const aO = 1 - prog(t, c1 - 0.4, 0.4);
    if (aO > 0) {
      const dayF = lerp(1, 10, prog(t, c0 + 0.4, e0 - c0 + 0.2)), day = Math.min(10, Math.floor(dayF));
      const bloom = 0.15 + 0.85 * Math.pow(clamp((dayF - 1) / 6), 1.5), shed = 0.85 * clamp((dayF - 7.2) / 2.8);
      let a = `<ellipse cx="640" cy="812" rx="420" ry="26" fill="#ecd9c9"/>` + g(sakuraTree(bloom, { shed }), { x: 640, y: 810, s: 1.8 });
      a += petals(t, lerp(c0 + 0.4, e0 + 0.6, 0.68), 46, 380, 900, 420, 824, { span: 2.4, sp: 150, seed: 3 });
      let cd = card(420, 400) + `<rect x="-210" y="-200" width="420" height="96" rx="28" fill="${SK.pinkD}"/><rect x="-210" y="-140" width="420" height="40" fill="${SK.pinkD}"/>` + text(0, -150, 'さきはじめから', { size: 44, w: 900, fill: '#fff' });
      cd += text(-30, 40, String(day), { size: 190, w: 900, fill: day >= 10 ? C.redUi : C.ink, anchor: 'middle' }) + text(120, 76, 'にちめ', { size: 44, w: 900, anchor: 'middle' });
      a += pop(cd, t, 0.3, 1400, 430);
      a += pop(lab(0, 0, 'およそ 10かで ちる', 1, { size: 54, col: C.redUi }), t, cueF(0, 0.72), 1400, 730);
      out += g(a, { o: aO });
    }
    const bO = win(t, c1 - 0.1, c2 - 0.2, 0.4);
    if (bO > 0) {
      const ly = eo(prog(t, cueF(1, 0.35), 0.8));
      let b = `<circle cx="760" cy="470" r="330" fill="#fff" stroke="${C.blueUi}" stroke-width="16"/>` + g(flowerSide(ly, 0, Math.sin(t * 1.5) * 0.3), { x: 760, y: 520, s: 1.15 });
      b += lab(760, 190, 'はなを よこから みると…', prog(t, c1 + 0.2, 0.3), { size: 40, col: C.blueUi });
      b += tag(815, 580, 1380, 480, 'しきり（りそう）', prog(t, cueF(1, 0.35) + 0.3, 0.3), { col: C.ochre, size: 54 });
      b += g(text(1380, 580, 'はなびらの ねもとに できる', { size: 40, w: 900, fill: C.ink }), { o: prog(t, cueF(1, 0.35) + 0.8, 0.3) });
      out += g(b, { o: bO });
    }
    const cO = prog(t, c2 - 0.1, 0.5);
    if (cO > 0) {
      const P = (x, title, col, inner, st, note, noteCol, sub) => pop(card(760, 620) + `<rect x="-380" y="-310" width="760" height="100" rx="28" fill="${col}"/><rect x="-380" y="-250" width="760" height="40" fill="${col}"/>` + text(0, -258, title, { size: 48, w: 900, fill: '#fff' }) + inner +
        text(0, 262, note, { size: 44, w: 900, fill: noteCol }) + g(badge(sub, { fill: '#8d8778', size: 30, pad: 22 }), { x: -240, y: -160 }), t, st, x, 470);
      const dr = t > c3 + 0.8 ? ((t - c3 - 0.8) % 2.9) / 2.7 : 0;
      let c = P(520, 'まんかいの まえ', C.accent, g(windLines(t), { y: -30 }) + g(flowerSide(0, 0, Math.sin(t * 7) * 0.9), { x: 20, y: -10, s: 0.82 }), c2, 'かぜが ふいても ちらない', C.accent, 'しきり なし');
      c += P(1400, 'まんかいの あと', SK.pinkD, g(flowerSide(1, clamp(dr), 0), { x: 0, y: -10, s: 0.82 }), c3, 'かぜが なくても ちる', SK.pinkD, 'しきり あり');
      c += pop(lab(0, 0, 'かぜ', 1, { size: 36, col: '#4f8fc0' }), t, c2 + 0.5, 800, 330);
      out += g(c, { o: cO });
    }
    return out;
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 1, [['つぎきで ふやした コピー', C.accent], ['おなじ いでんし', C.ochre], ['いっせいに さく', SK.pinkD]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const ic = inner => `<circle r="58" fill="#fdeaf1"/>` + inner;
      const items = [
        [ic(g(sakuraTree(1), { y: 44, s: 0.3 })), 'ちかくの さくらを、なんぼんか きめる', C.ink, c1],
        [ic(g(blossom(1), { s: 0.72 })), 'まいにち、さいた はなを かぞえて くらべる', C.ink, c2],
        [ic(g(sakuraTree(1, { col: '#f9d2d8' }), { x: -22, y: 40, s: 0.22 }) + g(sakuraTree(1, { col: '#ee9dba' }), { x: 24, y: 44, s: 0.22 })), 'ちがう しゅるいの さくらとも くらべる', C.ink, c3],
        [warnIcon(0.95), 'みあげる ときは たちどまって、くるまに きを つける', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1260, 52, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(110, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 320 + i * 138); });
      b += kidShow('K', t, 1740, 470, { s: 0.55, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'さくらは、どうして みんな おなじ ころに いっせいに さくの？'); } });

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
