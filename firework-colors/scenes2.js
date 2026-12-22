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
// みのまわり図鑑 動画「花火は、どうしていろんな色になるの？」
const FW = { red: '#ff4a3d', yellow: '#ffd633', green: '#3ddc6a', orange: '#ff9a2e', gold: '#f2c14e', silver: '#eef3f8', purple: '#b377ff', blue: '#2f6bff', teal: '#2fd0c0', night: '#0e1730', night2: '#1c2c52', star: '#39404f' };
const OPTS = [['①', 'えのぐで、いろを ぬって いる'], ['②', 'いろの ついた ライトで、てらして いる'], ['③', 'なかの きんぞくが、ひかって いる']];

// ---------- 小さな絵 ----------
const nightBg = id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FW.night}"/><stop offset="1" stop-color="${FW.night2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>` + stars(11, 60);
// 花火（k: 0→1 でひらく。hold でひらいたまま またたく。hold でなければ 1→1.6 で消える）
function burst(x, y, R, col, k, { hold = false, n = 16, seed = 0, o = 1 } = {}) {
  if (k <= 0) return '';
  const e = eo(clamp(k)), fade = (hold ? 1 : 1 - clamp((k - 1) / 0.6)) * o;
  if (fade <= 0) return '';
  const droop = hold ? 0 : R * 0.10 * k * k, T = NOW.t;
  let s = `<circle cx="${x}" cy="${y}" r="${f1(R * 0.55 * e)}" fill="${col}" opacity="${f1(0.22 * fade * 10) / 10}" filter="url(#glow)"/>`;
  [[1, n, 0], [0.66, Math.round(n * 0.7), 0.3], [0.36, Math.round(n * 0.45), 0.1]].forEach(([fr, cnt, off], j) => {
    for (let i = 0; i < cnt; i++) {
      const a = (i + off) / cnt * Math.PI * 2 + seed, r = R * e * fr, ca = Math.cos(a), sa = Math.sin(a);
      const px = x + ca * r, py = y + sa * r + droop * fr, tw2 = hold ? 0.72 + 0.28 * Math.sin(T * 5 + i * 1.7 + j) : 1;
      s += `<line x1="${f1(x + ca * r * 0.7)}" y1="${f1(y + sa * r * 0.7 + droop * fr * 0.6)}" x2="${f1(px)}" y2="${f1(py)}" stroke="${col}" stroke-width="${f1(R * 0.035 + 2)}" stroke-linecap="round" opacity="${f1(0.55 * tw2 * 10) / 10}"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(R * 0.045 + 2.5)}" fill="${mix(col, '#ffffff', 0.35)}" opacity="${f1(tw2 * 10) / 10}"/>`;
    }
  });
  return g(s, { o: fade });
}
// 下から上がって、ひらいて、消える花火
function shot(t, t0, x, y, R, col, seed = 0) {
  const up = prog(t, t0, 0.6);
  if (up <= 0 || t > t0 + 2.6) return '';
  if (up < 1) { const yy = lerp(800, y, eo(up)); return `<line x1="${x}" y1="${f1(yy + 60)}" x2="${x}" y2="${f1(yy)}" stroke="#ffe9b0" stroke-width="5" stroke-linecap="round" opacity="0.8"/><circle cx="${x}" cy="${f1(yy)}" r="6" fill="#fff6d8"/>`; }
  return burst(x, y, R, col, (t - t0 - 0.6) / 1.1, { seed });
}
// 夜の町と土手
function nightGround() {
  let o = '';
  [[120, 150], [330, 100], [520, 180], [760, 120], [1010, 160], [1260, 96], [1470, 170], [1700, 120], [1880, 150]].forEach(([x, h], i) => {
    o += `<rect x="${x - 110}" y="${790 - h}" width="220" height="${h + 10}" fill="#0a1124"/>`;
    for (let k = 0; k < 3; k++) if ((i + k) % 2 === 0) o += `<rect x="${x - 70 + k * 56}" y="${790 - h + 26}" width="26" height="30" rx="4" fill="#ffd98a" opacity="0.55"/>`;
  });
  return o + `<path d="M 0 800 Q 480 770 960 792 T 1920 786 L 1920 1080 L 0 1080 Z" fill="#17263f"/><path d="M 0 800 Q 480 770 960 792 T 1920 786" fill="none" stroke="#22365a" stroke-width="8"/>`;
}
// 夜の画面に出す文字（ふちどり）
const ntext = (x, y, str, size, col = '#fff') => ctext(x, y, str, { size, w: 900, fill: col, extra: `stroke="${FW.night}" stroke-width="${Math.round(size * 0.22)}" paint-order="stroke" stroke-linejoin="round"` });
// 夜空のカード（紙の画面の中に花火を出す）
const nightCard = (w, h) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="30" fill="${FW.night}" filter="url(#shadow)"/>`;
// 花火玉の切り口（中心が原点、半径 R）。hl 0〜1 で「星」が光る
function shell(R, hl = 0) {
  let o = `<path d="M 0 ${-R} q 30 -50 70 -40" fill="none" stroke="#8a6a3c" stroke-width="10" stroke-linecap="round"/><circle r="${R}" fill="#c9a36b" stroke="#8a6a3c" stroke-width="8"/><circle r="${f1(R * 0.88)}" fill="#f3ead6"/>`;
  for (let i = 0; i < 46; i++) { const a = rnd(i, 1) * 6.283, r = Math.sqrt(rnd(i, 2)) * R * 0.5; o += `<circle cx="${f1(Math.cos(a) * r)}" cy="${f1(Math.sin(a) * r)}" r="${f1(R * 0.035)}" fill="#a9a294"/>`; }
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, cx = Math.cos(a) * R * 0.71, cy = Math.sin(a) * R * 0.71;
    o += (hl > 0 ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R * 0.17)}" fill="${C.yellow}" opacity="${f1(hl * (0.6 + 0.3 * Math.sin(NOW.t * 5 + i)))}"/>` : '') + `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R * 0.125)}" fill="${FW.star}"/><circle cx="${f1(cx - R * 0.04)}" cy="${f1(cy - R * 0.04)}" r="${f1(R * 0.03)}" fill="#7d8798"/>`; }
  return o;
}
// ふで
const brush = () => `<g transform="rotate(35)"><rect x="-13" y="-230" width="26" height="170" rx="10" fill="#c98a4a"/><rect x="-17" y="-70" width="34" height="34" fill="#b9c0c6"/><path d="M -17 -36 Q -22 10 0 44 Q 22 10 17 -36 Z" fill="#e8412c"/></g>`;
// ガスバーナーと ほのお（足もとが原点。col がほのおの色）
function burner(col, t = 0, ph = 0) {
  const w = Math.sin(t * 7 + ph) * 7, w2 = Math.sin(t * 11 + ph) * 4;
  let o = `<path d="M 0 -172 Q -66 -212 -52 -290 Q -44 -262 -28 -272 Q -40 -330 ${f1(4 + w)} -378 Q 10 -322 40 -296 Q 46 -316 42 -332 Q 78 -262 54 -208 Q 40 -176 0 -172 Z" fill="${col}"/><path d="M 0 -176 Q -34 -200 -24 -246 Q -14 -230 -4 -240 Q -6 -276 ${f1(12 + w2)} -300 Q 14 -262 30 -244 Q 38 -204 0 -176 Z" fill="${mix(col, '#ffffff', 0.6)}"/>`;
  o += `<rect x="-20" y="-170" width="40" height="130" rx="6" fill="#aab3bb"/><rect x="-26" y="-176" width="52" height="16" rx="6" fill="#8b959e"/><rect x="-30" y="-92" width="60" height="18" rx="6" fill="#8b959e"/><path d="M -74 0 L -56 -44 L 56 -44 L 74 0 Z" fill="#5c6670"/><rect x="-84" y="-6" width="168" height="16" rx="8" fill="#454d55"/>`;
  return o;
}
// 金属をのせた さじ（先が原点、左上へ柄がのびる）
const spoon = () => `<line x1="-8" y1="-4" x2="-170" y2="-70" stroke="#7d8790" stroke-width="10" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="26" ry="10" fill="#8b959e"/><circle cx="-8" cy="-7" r="7" fill="#dfe5ea"/><circle cx="6" cy="-8" r="8" fill="#c7cfd6"/><circle cx="0" cy="-14" r="6" fill="#eef2f5"/>`;
// 塩のびん
const saltShaker = () => `<rect x="-70" y="-190" width="140" height="190" rx="26" fill="#ffffff" stroke="#b9c0c6" stroke-width="6"/><rect x="-58" y="-90" width="116" height="78" rx="14" fill="#f1f3f5"/><rect x="-62" y="-236" width="124" height="54" rx="14" fill="${C.redUi}"/>${[-30, 0, 30].map(x => `<circle cx="${x}" cy="-216" r="6" fill="#6e2f26"/>`).join('')}` + ctext(0, -128, 'しお', { size: 50, w: 900, fill: C.ink });
// 研究者（足もとが原点、高さ 約250）
const researcher = () => `<rect x="-34" y="-70" width="26" height="70" rx="8" fill="#4a5568"/><rect x="8" y="-70" width="26" height="70" rx="8" fill="#4a5568"/><path d="M -58 -60 L -50 -176 Q 0 -196 50 -176 L 58 -60 Z" fill="#ffffff" stroke="#c7cfd6" stroke-width="5"/><path d="M 0 -186 L 0 -64" stroke="#c7cfd6" stroke-width="5"/><circle cx="0" cy="-212" r="42" fill="#f6d2b0"/><path d="M -42 -220 Q -40 -264 0 -262 Q 40 -264 42 -220 Q 20 -240 0 -238 Q -20 -240 -42 -220 Z" fill="#3b3028"/><circle cx="-15" cy="-208" r="11" fill="none" stroke="${C.ink}" stroke-width="4"/><circle cx="15" cy="-208" r="11" fill="none" stroke="${C.ink}" stroke-width="4"/><path d="M -4 -208 h 8" stroke="${C.ink}" stroke-width="4"/><path d="M -10 -190 Q 0 -182 10 -190" fill="none" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><path d="M 50 -150 L 92 -120" stroke="#ffffff" stroke-width="20" stroke-linecap="round"/><path d="M 92 -150 L 84 -128 L 74 -92 Q 92 -80 110 -92 L 100 -128 L 100 -150 Z" fill="#dff1f6" stroke="#7fa3b8" stroke-width="4"/><path d="M 78 -104 Q 92 -96 106 -104 L 110 -92 Q 92 -80 74 -92 Z" fill="${FW.blue}"/>`;
// バケツ
const bucket = () => `<path d="M -46 -60 L 46 -60 L 36 14 L -36 14 Z" fill="#7ea6c9"/><path d="M -42 -52 L 42 -52" stroke="#cfe6f5" stroke-width="10"/><path d="M -46 -60 Q 0 -110 46 -60" fill="none" stroke="#5c6670" stroke-width="6"/>`;

// 1. つかみ：夜空の花火
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), e1 = cueE(1), c3 = cue(3), e3 = cueE(3);
    let out = nightBg('nh') + topBadge(true);
    out += shot(t, c0 - 0.5, 960, 330, 250, FW.gold, 0.2);
    out += shot(t, c0 + 1.5, 520, 400, 170, FW.orange, 0.5) + shot(t, c0 + 2.3, 1420, 360, 190, FW.purple, 0.1);
    const tri = [[c1 - 0.5, 600, 330, FW.red, 'あか'], [cueF(1, 0.3) - 0.5, 1000, 290, FW.green, 'みどり'], [cueF(1, 0.62) - 0.5, 1400, 330, FW.yellow, 'きいろ']];
    tri.forEach(([t0, x, y, col, nm], i) => { out += shot(t, t0, x, y, 190, col, i * 0.4); out += g(ntext(x, y + 228, nm, 54, col), { o: win(t, t0 + 0.8, t0 + 2.9, 0.3) }); });
    const P = [[520, 360], [1380, 320], [960, 280], [700, 400], [1250, 380]], CL = [FW.red, FW.green, FW.yellow, FW.orange, FW.purple];
    for (let i = 0; i < 16; i++) { const t0 = c0 + 2.9 + i * 1.05; if (t0 < e3 + 0.2 && !(t0 > c1 - 2.0 && t0 < e1 + 0.4)) out += shot(t, t0, P[i % 5][0], P[i % 5][1], 170 + (i % 3) * 25, CL[i % 5], i * 0.7); }
    out += nightGround();
    out += pop(bigQ(190), t, c3 + 0.8, 960, 600);
    out += kidShow('B', t, 330, 852, { s: 0.48, start: 0.4, n: 1, bubble: false, look: [5, -8] });
    out += kidShow('S', t, 160, 852, { s: 0.5, start: 0.2, n: 0, look: [5, -8] });
    const icon = nightCard(620, 210) + [[-190, FW.red], [0, FW.green], [190, FW.yellow]].map(([x, c], i) => burst(x, 0, 78, c, 1, { hold: true, n: 12, seed: i })).join('');
    out += titleCard(t, e3 + 0.6, [`はなびは どうして`, 122], [`<tspan fill="#e23d28">い</tspan><tspan fill="#f08a1c">ろ</tspan><tspan fill="#2a9d4a">ん</tspan><tspan fill="#2f7de1">な</tspan> いろに なるの？`, 116], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'はなびの いろの もとは？', OPTS, 'B'); } });

// 3. 玉の中の「星」に金属
SCENES.push({
  id: 'star',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    // 絵の具ではない
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(nightCard(620, 440) + burst(0, 0, 170, FW.red, 1, { hold: true }), t, c0 + 0.2, 660, 470);
      a += pop(brush(), t, c0 + 0.8, 1240, 560, { s: 1.5 });
      a += pop(cross(0, 0, 1.3), t, cueF(0, 0.55), 1200, 440);
      a += pop(lab(0, 0, 'えのぐで ぬって いるのでは ない', 1, { size: 50 }), t, cueF(0, 0.6), 960, 780);
      out += g(a, { o: aO });
    }
    // 花火玉
    const bO = prog(t, c1 - 0.1, 0.5);
    if (bO > 0) {
      const hl = prog(t, c2 + 0.5, 0.5);
      let b = pop(shell(250, hl), t, c1 + 0.2, 620, 480);
      b += pop(lab(0, 0, 'はなびだま', 1, { size: 50, col: '#7a5a2c' }), t, c1 + 0.9, 620, 800, { end: c2 + 0.3 });
      b += tag(620 + 178, 480 - 178 * 0.0 - 0, 620 + 60, 800, 'ほし（ひかる つぶ）', prog(t, c2 + 0.8, 0.4), { col: '#8a6a00', size: 46 });
      // 空の上でわれる
      const sO = win(t, c1 + 0.5, c3 - 0.3, 0.4);
      if (sO > 0) {
        const ph = ((t - c1 - 0.9) % 3.0 + 3.0) % 3.0;
        let s = nightCard(600, 500);
        s += ph < 0.8 ? `<circle cx="0" cy="${f1(lerp(210, -40, eo(ph / 0.8)))}" r="16" fill="#c9a36b" stroke="#8a6a3c" stroke-width="4"/>` : burst(0, -40, 170, FW.gold, (ph - 0.8) / 1.2, { seed: 0.3 });
        s += ntext(0, 205, 'そらの うえで われる', 40);
        b += g(s, { x: 1380, y: 440, o: sO });
      }
      // 星を大きく
      const zO = prog(t, c3 - 0.1, 0.5);
      if (zO > 0) {
        let z = `<path d="M ${620 + 178 + 30} 462 L 1210 330 M ${620 + 178 + 30} 498 L 1210 600" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="14 12" fill="none"/>`;
        let sp = '';
        for (let i = 0; i < 26; i++) { const a = rnd(i, 5) * 6.283, r = Math.sqrt(rnd(i, 6)) * 140, tw2 = 0.55 + 0.45 * Math.sin(t * 4 + i * 2.1); sp += `<path d="M 0 -11 L 8 0 L 0 11 L -8 0 Z" transform="translate(${f1(Math.cos(a) * r)} ${f1(Math.sin(a) * r)}) rotate(${Math.round(rnd(i, 7) * 90)})" fill="#dfe6ec" opacity="${f1(tw2)}"/>`; }
        z += pop(`<circle r="180" fill="${FW.star}" stroke="#fff" stroke-width="10" filter="url(#shadow)"/><circle cx="-60" cy="-70" r="40" fill="#5a6474" opacity="0.6"/>` + sp, t, c3 + 0.1, 1390, 465);
        z += pop(lab(0, 0, 'きんぞくが まぜて ある', 1, { size: 50, col: C.blueUi }), t, cueF(3, 0.45), 1390, 720);
        b += g(z, { o: zO });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. 金属は熱すると決まった色で光る（炎色反応）
SCENES.push({
  id: 'flame',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const M = [[300, FW.red, '#d63324', 'あか', 'ストロンチウム'], [720, '#ffcf1f', '#a87c00', 'きいろ', 'ナトリウム'], [1140, '#35c95f', '#1f8a3d', 'みどり', 'バリウム']];
    out += `<rect x="90" y="738" width="1270" height="14" rx="7" fill="${C.line}"/>`;
    M.forEach(([x, col, dk, nm, metal], i) => {
      const tin = c0 + 0.9 + i * 0.5, k = eo(prog(t, tin, 0.6)), lit = prog(t, tin + 0.5, 0.5);
      const fc = mix('#bcd6f5', col, lit);
      if (lit > 0.3) out += g(spark(x, 468, 150 + Math.sin(t * 6 + i) * 8, 1, col), { o: 0.5 * lit });
      out += g(burner(fc, t, i * 2), { x, y: 740 });
      out += g(spoon(), { x: lerp(x - 260, x - 6, k), y: lerp(398, 488, k), o: prog(t, tin, 0.2) });
      out += pop(lab(0, 0, nm, 1, { size: 42, col: dk }), t, c1 + 0.3 + i * 0.5, x, 792);
      out += pop(lab(0, 0, metal, 1, { size: 42, col: C.ink }), t, c1 + 1.0 + i * 0.5, x, 300);
    });
    out += pop(badge('きんぞくの しゅるいごとに、きまった いろ', { fill: C.accent, size: 44, pad: 40 }), t, cueF(1, 0.5), 1060, 180, { end: c2 - 0.1 });
    out += pop(badge('えんしょくはんのう', { fill: C.redUi, size: 64, pad: 50 }), t, c2 + 0.4, 1060, 180, { end: c3 - 0.1 });
    if (t > c3 - 0.2) {
      out += chipsRow([['ねつの エネルギーを もらう', C.ochre], ['ひかりに して だす', C.redUi]], t, 1060, 130, { start: c3 + 0.3, step: cueF(3, 0.5) - c3, size: 40 });
      out += pop(lab(0, 0, 'エネルギーの おおきさが ちがう → いろが ちがう', 1, { size: 40, col: C.blueUi }), t, cueF(4, 0.4), 1060, 214);
    }
    out += kidShow('B', t, 1760, 852, { s: 0.45, start: c0 + 0.3, n: 0, look: [-7, -4] });
    return out;
  },
});

// 5. 色ごとに、使う金属がちがう
SCENES.push({
  id: 'palette', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = nightBg('np') + topBadge(true);
    const IT = [
      [400, 245, 115, FW.red, 'あか', 'ストロンチウム', c0 + 0.3], [960, 245, 115, FW.yellow, 'きいろ', 'ナトリウム', c1 + 0.2], [1520, 245, 115, FW.green, 'みどり', 'バリウム', cueF(1, 0.55)],
      [300, 632, 95, FW.orange, 'だいだい', 'カルシウム', cueF(2, 0.05)], [740, 632, 95, FW.gold, 'きんいろ', 'チタン', cueF(2, 0.3)], [1180, 632, 95, FW.silver, 'ぎんいろっぽい しろ', 'アルミニウム', cueF(2, 0.5)], [1620, 632, 95, FW.purple, 'むらさき', 'ストロンチウム＋どう', c3 + 0.3],
    ];
    IT.forEach(([x, y, R, col, nm, metal, t0], i) => {
      out += burst(x, y, R, col, (t - t0) / 0.9, { hold: true, seed: i * 0.5, n: 14 });
      const top = i < 3, ly = y + R + (top ? 44 : 40);
      out += g(ntext(x, ly, nm, top ? 50 : 40, col), { o: prog(t, t0 + 0.5, 0.3) });
      out += g(ntext(x, ly + (top ? 58 : 50), metal, top ? 40 : 34), { o: prog(t, t0 + 0.9, 0.3) });
    });
    out += pop(badge('いろごとに、つかう きんぞくが ちがう', { fill: C.ochre, size: 40, pad: 36 }), t, c4 + 0.2, 1230, 70);
    return out;
  },
});

// 6. 青はむずかしい
SCENES.push({
  id: 'blue', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4);
    let out = nightBg('nb') + topBadge(true);
    const aO = 1 - prog(t, c4 - 0.5, 0.4);
    if (aO > 0) {
      let a = g(ntext(960, 150, 'あおい はなびは？', 66), { o: win(t, c0 + 0.2, c2 - 0.2, 0.3) });
      // あざやかな青（なかなか出せない）
      const gh = prog(t, c0 + 0.8, 0.6);
      a += g(`<circle cx="470" cy="420" r="190" fill="none" stroke="#8fb0ff" stroke-width="5" stroke-dasharray="16 14"/>`, { o: gh * 0.8 });
      a += burst(470, 420, 165, FW.blue, (t - c0 - 0.8) / 0.9, { hold: true, o: 0.45 + 0.12 * Math.sin(t * 3) });
      a += g(ntext(470, 668, 'あざやかな あお', 46, '#8fb0ff'), { o: gh });
      a += pop(badge('つくるのが むずかしい', { fill: C.redUi, size: 42, pad: 34 }), t, cueF(1, 0.35), 470, 750);
      // 銅 → 青緑
      a += pop(badge('どう（きんぞく）を つかう', { fill: '#b06a3a', size: 42, pad: 34 }), t, c2 + 0.2, 1480, 150);
      a += burst(1480, 420, 165, FW.teal, (t - cueF(2, 0.4)) / 0.9, { hold: true, seed: 0.4 });
      a += g(ntext(1480, 668, 'あおみどりに なる ことが おおい', 44, FW.teal), { o: prog(t, cueF(2, 0.5), 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c4 - 0.2, 0.5);
    if (bO > 0) {
      let b = pop(badge('けんきゅうが つづいて いる', { fill: C.blueUi, size: 46, pad: 40 }), t, c4 + 0.2, 1100, 150);
      b += burst(760, 430, 110, mix(FW.teal, FW.blue, 0.35), (t - c4 - 0.3) / 0.8, { hold: true, n: 12, o: 0.75 });
      b += g(arrowR(150, '#ffe9b0'), { x: 1020, y: 430, o: prog(t, cueF(4, 0.3), 0.3) });
      b += burst(1400, 430, 190, FW.blue, (t - cueF(4, 0.4)) / 0.9, { hold: true, seed: 0.2 });
      b += g(ntext(1400, 690, 'もっと こく、あかるい あおへ', 46, '#9db8ff'), { o: prog(t, cueF(4, 0.5), 0.4) });
      b += pop(researcher(), t, c4 + 0.1, 330, 850, { s: 1.15 });
      b += g(ntext(330, 520, 'はなびの けんきゅうしゃ', 38), { o: prog(t, c4 + 0.6, 0.3) });
      out += g(b, { o: bO });
    }
    const kx = 890, ky = 852, ks = 0.42, top = ky - KID_HEAD.S[0] * ks;
    out += kidShow('S', t, kx, ky, { s: ks, start: cueF(2, 0.5), n: 0, bubble: false, end: c4 - 0.3 });
    out += talkBubble('S', kx, top - 72, kx, top - 6);
    return out;
  },
});

// 7. 黄色のナトリウムは、塩の中にも
SCENES.push({
  id: 'salt',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    out += pop(nightCard(600, 460) + burst(0, -10, 180, FW.yellow, (t - c0 - 0.5) / 0.9, { hold: true }), t, c0 + 0.2, 450, 460);
    out += pop(lab(0, 0, 'きいろ ＝ ナトリウム', 1, { size: 50, col: '#8a6a00' }), t, cueF(0, 0.5), 450, 770);
    out += pop(saltShaker(), t, c1 + 0.3, 1340, 700, { s: 1.25 });
    for (let i = 0; i < 9; i++) { const f = ((t * 0.9 + i / 9) % 1), on = t > c1 + 1.0 && t < c2 ? 1 : 0; if (on) out += `<circle cx="${f1(1150 + rnd(i, 3) * 60 - f * 30)}" cy="${f1(640 + f * 120)}" r="5" fill="#c9c3b3" opacity="${f1(1 - f)}"/>`; }
    out += pop(lab(0, 0, 'りょうりに つかう しお', 1, { size: 46 }), t, cueF(1, 0.4), 1340, 780);
    // 塩 ＝ ナトリウム ＋ 塩素
    if (t > c2 - 0.2) {
      const ball = (col, nm, tc) => `<circle r="72" fill="${col}"/><circle r="72" fill="url(#lampshine)" opacity="0.7"/>` + ctext(0, 112, nm, { size: 42, w: 900, fill: tc });
      const pulse = 1 + 0.05 * Math.sin(t * 6) * prog(t, cueF(2, 0.5), 0.3);
      out += pop(g(ball('#ffcf1f', 'ナトリウム', '#8a6a00'), { s: pulse }), t, cueF(2, 0.15), 1160, 230);
      out += pop(ctext(0, 0, '＋', { size: 80, w: 900, fill: C.muted }), t, cueF(2, 0.3), 1340, 230);
      out += pop(ball('#9fd6a8', 'えんそ', '#2f7a45'), t, cueF(2, 0.4), 1520, 230);
      out += g(`<path d="M 1075 250 Q 900 300 770 360" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="16 12" stroke-linecap="round"/><path d="M 800 328 L 766 362 L 812 370" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { o: prog(t, cueF(2, 0.75), 0.4) });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 2, [['きんぞくが ひかる', C.accent], ['しゅるいごとに きまった いろ', C.ochre], ['あおは むずかしい', C.blueUi]], { chipSize: 42 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const ic = (inner, bg = FW.night) => `<circle r="58" fill="${bg}"/>` + inner;
      const items = [
        [ic(spark(0, 0, 44, 1, FW.yellow) + spark(0, 0, 22, 1, FW.red)), 'はなびで、いくつの いろが でたか かぞえる', C.ink, c1],
        [ic(spark(0, 0, 44, 1, '#6f9bff') + text(0, 2, '？', { size: 44, w: 900, fill: '#fff' })), 'あおい はなびは、みつかるかな', C.ink, c2],
        [warnIcon(0.95), 'てもち はなびは、かならず おとなと いっしょに', C.red, c3],
        [ic(g(bucket(), { y: 18, s: 0.8 }), '#e9f1f5'), 'みずの バケツを よういして、ひとや いえに むけない', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1300, 52, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(110, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 320 + i * 138); });
      b += kidShow('K', t, 1760, 440, { s: 0.5, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'はなびは、どうして いろんな いろに なるの？'); } });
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
