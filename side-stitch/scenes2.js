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
// みのまわり図鑑 動画「走ると、どうして横っ腹が痛くなるの？」
// 色の約束：いたい所＝あか、おうかくまく＝ちゃいろ、ふくまく＝むらさき、じんたい（ひも）＝きいろ

const ST = { skin: '#f6d6bd', skinD: '#e6bb9e', cav: '#fff3ea', lung: '#f7a8b4', lungD: '#e58a9a', dia: '#a9744a', hot: '#e8412c',
  liver: '#b5604a', stom: '#f3a9a0', gut: '#e8b08c', gut2: '#f4c7a6', memI: '#7a5cc8', memO: '#b39be6', lig: '#e0a92a', hair: '#3a2a22', pain: '#e8412c' };

// ---------- はしる子（よこむき・みぎへ すすむ） ----------
// run：0 立つ〜1 はしる。pain：0〜1 で よこっぱらを おさえて前かがみ
function runnerK(t, who, { run = 1, pain = 0 } = {}) {
  const S = who === 'S', H = S ? 1 : 0.82, ph = t * 11 + (S ? 0 : 1.7);
  const sw = Math.sin(ph) * 30 * run, bob = -Math.abs(Math.cos(ph)) * 9 * run, lean = 8 * run + 16 * pain;
  const hip = [0, -92 * H + bob], sh = [lean, -182 * H + bob + 6 * pain], hx = lean + 8 + 6 * pain, hy = sh[1] - 56 + 6 * pain;
  const leg = (s, col, dx) => {
    const lift = Math.max(0, -s * Math.sin(ph)) * 26 * run, kx = hip[0] + dx + s * sw * 0.8 + 6 * run, fx = kx + s * sw * 0.7 - 10 * run - lift * 0.6, fy = -8 - lift;
    return pline([[hip[0] + dx, hip[1]], [kx, hip[1] + 48 * H - lift * 0.3], [fx, fy]], 20, col) + `<ellipse cx="${f1(fx + 7)}" cy="${f1(fy + 2)}" rx="17" ry="10" fill="${CH.shoe}"/>`;
  };
  const arm = (s, col) => {
    let e = [sh[0] - s * sw * 0.7 - 4, sh[1] + 40 * H], h = [sh[0] - s * sw * 1.1 + 16 * run, sh[1] + 68 * H - 14 * run];
    if (s > 0 && pain > 0) { e = [lerp(e[0], sh[0] - 14, pain), lerp(e[1], sh[1] + 46 * H, pain)]; h = [lerp(h[0], hip[0] + 20, pain), lerp(h[1], hip[1] - 34 * H, pain)]; }
    return pline([sh, e, h], 15, col) + `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="10" fill="${col}"/>`;
  };
  let o = leg(-1, CH.skinShade, -5) + arm(-1, CH.skinShade);
  if (S) o += pline([sh, [hip[0], hip[1] - 10]], 56, CH.dress) + `<path d="M ${f1(hip[0] - 34)} ${f1(hip[1] - 24)} L ${f1(hip[0] + 34)} ${f1(hip[1] - 24)} L ${f1(hip[0] + 50)} ${f1(hip[1] + 26)} L ${f1(hip[0] - 50)} ${f1(hip[1] + 26)} Z" fill="${CH.dress}"/>`;
  else o += pline([[hip[0], hip[1] - 8], [hip[0], hip[1] + 10]], 52, CH.shortsB) + pline([sh, [hip[0], hip[1] - 20]], 54, CH.shirtB);
  o += leg(1, CH.skin, 5);
  // あたま
  const psw = Math.sin(ph * 0.5) * 8 * run;
  let hd = '';
  if (S) hd += `<path d="M -36 -26 Q ${f1(-96 - psw)} -34 ${f1(-88 - psw)} 34 Q -66 6 -38 -2 Z" fill="${CH.hairG}"/>`;
  hd += `<circle r="44" fill="${CH.skin}"/>`;
  hd += `<path d="M -45 8 Q -52 -50 -4 -50 Q 38 -50 43 -12 Q 12 -30 -12 -22 Q -30 -12 -30 16 Z" fill="${S ? CH.hairG : CH.hairB}"/>`;
  if (S) hd += `<ellipse cx="-34" cy="-30" rx="8" ry="11" fill="${CH.clip}"/>`; else hd += `<path d="M -8 -48 Q -4 -64 14 -62 Q 6 -56 8 -46 Z" fill="${CH.hairB}"/>`;
  hd += `<circle cx="14" cy="18" r="8" fill="${CH.cheek}" opacity="0.7"/>`;
  if (pain > 0.5) hd += `<path d="M 16 -10 L 28 -3 L 16 4" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M 20 22 q 6 -6 12 0 q 4 4 8 0" fill="none" stroke="${CH.line}" stroke-width="4.5" stroke-linecap="round"/>`;
  else hd += `<ellipse cx="24" cy="-3" rx="5.5" ry="7.5" fill="${CH.line}"/>` + (run > 0.5 ? `<ellipse cx="32" cy="20" rx="6" ry="7" fill="#8e3b33"/>` : `<path d="M 22 18 Q 30 26 38 18" fill="none" stroke="${CH.line}" stroke-width="4.5" stroke-linecap="round"/>`);
  o += `<g transform="translate(${f1(hx)} ${f1(hy)})">${hd}</g>`;
  o += arm(1, CH.skin);
  return o;
}

// ---------- からだの中の絵（前から見た図。まんなかは おなかの上あたり） ----------
// d：おうかくまくの動き 0〜1、hot：おうかくまくを赤く、mem：ふくまくを目立たせる、lig：ひも（じんたい）、oy：おなかの中みの ずれ
const dCtrl = d => -120 + 50 * d;
const domeY = (x, d) => { const u = (x + 178) / 356; return -30 + 2 * u * (1 - u) * (dCtrl(d) + 30); };
const MEM_D = 'M -158 20 Q -158 -40 -90 -52 Q 0 -66 90 -52 Q 158 -40 158 20 L 158 220 Q 158 262 116 262 L -116 262 Q -158 262 -158 220 Z';
function torso(tt, { d = 0, hot = 0, mem = 0.3, lig = 0, oy = 0, head = true, face = 'smile', pain = 0, organs = 1 } = {}) {
  let o = '';
  o += `<path d="M -236 -250 L -252 150 M 236 -250 L 252 150" stroke="${ST.skin}" stroke-width="54" stroke-linecap="round" fill="none"/>`;
  o += `<path d="M -60 -330 C -150 -330 -214 -300 -216 -230 L -200 280 Q -198 304 -174 304 L 174 304 Q 198 304 200 280 L 216 -230 C 214 -300 150 -330 60 -330 Z" fill="${ST.skin}" stroke="${ST.skinD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<rect x="-46" y="-384" width="92" height="66" fill="${ST.skin}"/>`;
  if (head) o += `<g transform="translate(0 -466) scale(1.16)"><circle r="88" fill="${ST.skin}"/><circle cx="-88" cy="8" r="16" fill="${ST.skin}"/><circle cx="88" cy="8" r="16" fill="${ST.skin}"/>
    <path d="M -92 10 Q -100 -62 -50 -92 Q 0 -114 52 -92 Q 100 -66 92 10 Q 88 -16 76 -30 Q 54 -10 28 -38 Q 2 -16 -24 -42 Q -48 -24 -70 -34 Q -86 -20 -92 10 Z" fill="${ST.hair}"/><path d="M -6 -106 Q -2 -128 26 -126 Q 14 -118 16 -104 Z" fill="${ST.hair}"/>
    <circle cx="-52" cy="30" r="14" fill="#f2a99a" opacity="0.75"/><circle cx="52" cy="30" r="14" fill="#f2a99a" opacity="0.75"/>${chEyes(0, 6, 32, tt, face === 'pain' ? 'closed' : 'open', [0, 0], 4.2)}${chMouth(0, 40, tt, face === 'pain' ? 'flat' : 'smile')}</g>`;
  o += `<path d="M -176 -286 Q 0 -316 176 -286 L 178 250 Q 176 276 150 276 L -150 276 Q -176 276 -178 250 Z" fill="${ST.cav}"/>`;
  // はい
  const lung = `<path d="M -22 -270 C -60 -304 -152 -292 -160 -200 L -164 ${f1(domeY(-164, d) - 18)} Q -92 ${f1(domeY(-92, d) - 26)} -22 ${f1(domeY(-22, d) - 18)} Z" fill="${ST.lung}" stroke="${ST.lungD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<g opacity="${organs}">` + lung + `<g transform="scale(-1 1)">${lung}</g></g>`;
  // ふくまく（そとがわ：おなかの かべに ついている）
  o += `<g transform="translate(0 104) scale(1.07 1.06) translate(0 -104)"><path d="${MEM_D}" fill="none" stroke="${ST.memO}" stroke-width="${f1(5 + 5 * mem)}" opacity="${f1(0.35 + 0.65 * mem)}"/></g>`;
  // ひも（じんたい）
  if (lig > 0) [-84, 92].forEach(x => { o += pline([[x, domeY(x, d) + 8], [x, (x < 0 ? -26 : -8) + oy + 14]], 8, ST.lig, `opacity="${lig}"`); });
  // おなかの中み
  let b = `<path d="M -150 -6 Q -100 -50 -10 -40 Q 30 -36 40 -14 Q 0 30 -70 50 Q -140 56 -150 -6 Z" fill="${ST.liver}"/>`;
  b += `<path d="M 40 -20 C 90 -50 150 -20 140 40 C 134 90 80 100 50 70 C 30 50 60 20 40 -20 Z" fill="${ST.stom}"/>`;
  b += `<path d="M -118 226 L -118 118 Q -118 92 -92 92 L 92 92 Q 118 92 118 118 L 118 226" fill="none" stroke="${ST.gut}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>`;
  b += `<path d="M -70 140 q 35 -26 70 0 t 70 0 M -70 184 q 35 -26 70 0 t 70 0 M -70 226 q 35 -26 70 0 t 70 0" fill="none" stroke="${ST.gut2}" stroke-width="24" stroke-linecap="round"/>`;
  b += `<path d="${MEM_D}" fill="${ST.memI}" fill-opacity="${f1(0.10 * mem)}" stroke="${ST.memI}" stroke-width="${f1(5 + 5 * mem)}" opacity="${f1(0.35 + 0.65 * mem)}"/>`;
  o += `<g transform="translate(0 ${f1(14 + oy)})" opacity="${organs}">${b}</g>`;
  // おうかくまく
  const dc = mix(ST.dia, ST.hot, clamp(hot)), dq = `M -178 -30 Q 0 ${f1(dCtrl(d))} 178 -30`;
  if (hot > 0) o += `<path d="${dq}" fill="none" stroke="${dc}" stroke-width="${f1(50 + Math.sin(tt * 6) * 8)}" stroke-linecap="round" opacity="${f1(0.3 * hot)}"/>`;
  o += `<path d="${dq}" fill="none" stroke="${dc}" stroke-width="20" stroke-linecap="round" opacity="${organs}"/>`;
  if (pain > 0) o += `<circle cx="-150" cy="60" r="${f1(54 + Math.sin(tt * 8) * 8)}" fill="${ST.pain}" opacity="${f1(0.4 * pain)}"/>` + spark(-150, 60, 96, pain * (0.6 + 0.4 * Math.sin(tt * 12)), ST.pain);
  return o;
}

// ---------- 小さな絵 ----------
const person = (col, hair = ST.hair) => `<path d="M -50 96 Q -50 10 0 10 Q 50 10 50 96 Z" fill="${col}"/><circle cy="-30" r="44" fill="${ST.skin}"/><path d="M -44 -34 Q -44 -78 0 -78 Q 44 -78 44 -34 Q 20 -56 0 -56 Q -20 -56 -44 -34 Z" fill="${hair}"/><circle cx="-15" cy="-26" r="5" fill="${CH.line}"/><circle cx="15" cy="-26" r="5" fill="${CH.line}"/><path d="M -10 -10 Q 0 -2 10 -10" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;
// およぐ人（みぎへ）
const swimIcon = t => { const a = Math.sin(t * 5); return `<path d="M -90 20 q 22 -16 44 0 t 44 0 t 44 0 t 44 0" fill="none" stroke="#4fa3d8" stroke-width="9" stroke-linecap="round"/><path d="M -90 46 q 22 -16 44 0 t 44 0 t 44 0 t 44 0" fill="none" stroke="#8fc7e8" stroke-width="9" stroke-linecap="round"/>` +
  pline([[-56, 6], [4, 2]], 26, '#e0715f') + pline([[4, -4], [f1(-16 + a * 30), f1(-46 - Math.abs(a) * 6)], [f1(34 + a * 34), -40]], 12, ST.skin) + `<circle cx="34" cy="-6" r="22" fill="${ST.skin}"/><path d="M 12 -8 Q 14 -30 36 -29 Q 54 -28 56 -12 Q 36 -20 12 -8 Z" fill="#35657f"/><circle cx="44" cy="-4" r="4" fill="${CH.line}"/>`; };
// じてんしゃ（みぎへ）
const bikeIcon = t => { const a = t * 6; const sp = (cx) => [0, 1, 2].map(i => { const an = a + i * Math.PI / 3; return `<line x1="${f1(cx - Math.cos(an) * 34)}" y1="${f1(30 - Math.sin(an) * 34)}" x2="${f1(cx + Math.cos(an) * 34)}" y2="${f1(30 + Math.sin(an) * 34)}" stroke="#9aa3ad" stroke-width="3"/>`; }).join('');
  return sp(-58) + sp(58) + `<circle cx="-58" cy="30" r="36" fill="none" stroke="${C.ink}" stroke-width="8"/><circle cx="58" cy="30" r="36" fill="none" stroke="${C.ink}" stroke-width="8"/>` +
  pline([[-58, 30], [-18, -24], [34, -24], [58, 30]], 8, '#35657f') + pline([[-18, -24], [2, 30], [34, -24]], 8, '#35657f') + pline([[34, -24], [30, -46], [46, -50]], 7, C.ink) + pline([[-28, -34], [-8, -34]], 10, C.ink) +
  pline([[-16, -40], [f1(2 + Math.cos(a) * 12), f1(30 + Math.sin(a) * 12)]], 13, '#4a5a6e') + pline([[-16, -44], [6, -84]], 30, '#f0b45a') + pline([[4, -80], [38, -50]], 11, ST.skin) + `<circle cx="16" cy="-114" r="22" fill="${ST.skin}"/><path d="M -6 -116 Q -4 -138 18 -137 Q 36 -136 38 -122 Q 18 -128 -6 -116 Z" fill="${ST.hair}"/><circle cx="26" cy="-112" r="4" fill="${CH.line}"/>`; };
// うまに のる人（みぎへ）
const horseIcon = t => { const b = Math.sin(t * 7) * 4; return `<g transform="translate(0 ${f1(b)})">` + pline([[-44, 14], [-52, 62]], 11, '#8a5a36') + pline([[-22, 16], [-18, 62]], 11, '#a06a40') + pline([[30, 16], [26, 62]], 11, '#8a5a36') + pline([[50, 12], [60, 62]], 11, '#a06a40') +
  `<path d="M -62 -8 Q -96 0 -92 40" fill="none" stroke="#5a3a22" stroke-width="10" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="66" ry="28" fill="#a06a40"/><path d="M 40 -14 L 74 -64 L 96 -52 L 66 6 Z" fill="#a06a40"/><ellipse cx="96" cy="-58" rx="30" ry="16" fill="#a06a40" transform="rotate(24 96 -58)"/><path d="M 76 -76 l 6 -18 l 10 16 Z" fill="#a06a40"/><circle cx="100" cy="-62" r="4" fill="${CH.line}"/><path d="M 44 -18 L 74 -66" stroke="#5a3a22" stroke-width="9" stroke-linecap="round"/>` +
  pline([[-4, -22], [6, 24]], 13, '#4a5a6e') + pline([[-6, -30], [2, -78]], 30, '#5f9e86') + pline([[2, -72], [40, -44]], 11, ST.skin) + `<circle cx="6" cy="-108" r="22" fill="${ST.skin}"/><path d="M -18 -108 Q -16 -134 8 -133 Q 30 -132 30 -112 L -18 -108 Z" fill="#3a3f44"/><circle cx="16" cy="-104" r="4" fill="${CH.line}"/></g>`; };
const cup = (lv, col, id) => `<clipPath id="${id}"><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z"/></clipPath><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="#fff"/><rect x="-60" y="${f1(72 - 142 * lv)}" width="120" height="150" fill="${col}" clip-path="url(#${id})"/><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>`;
const onigiri = () => `<path d="M 0 -62 Q 16 -62 28 -40 L 62 26 Q 74 54 44 56 L -44 56 Q -74 54 -62 26 L -28 -40 Q -16 -62 0 -62 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-30" y="12" width="60" height="46" rx="4" fill="#2f3a34"/>`;

const OPTS = [['①', 'じつは、まだ はっきり わかって いない'], ['②', 'おなかが、からっぽだから'], ['③', 'おなかが、つめたく なるから']];

// 1. つかみ：公園でかけっこ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), ts = cueF(0, 0.62), tp = c1 + 1.4, V = 460;
    const dist = V * (rampI(t, ts, 0.5) - rampI(t, tp, 1.2));
    const runS = prog(t, ts, 0.5) - prog(t, tp, 1.2), pain = prog(t, tp + 0.5, 0.7);
    const runB = prog(t, ts, 0.5) - prog(t, tp + 0.9, 0.9), xB = 1010 + V * (rampI(t, tp, 1.2) - rampI(t, tp + 0.9, 0.9));
    let out = skyRect('skh', 0) + sunDisc(1640, 170, 64, 0);
    out += cloud(((300 - dist * 0.05) % 2400 + 2400) % 2400 - 200, 220, 0.9) + cloud(((1300 - dist * 0.05) % 2400 + 2400) % 2400 - 200, 150, 0.7);
    out += `<path d="M 0 640 Q 480 560 960 630 T 1920 600 L 1920 1080 L 0 1080 Z" fill="#9bd08f"/>`;
    for (let i = 0; i < 6; i++) { const x = (((i * 470 + 200 - dist * 0.5) % 2820) + 2820) % 2820 - 300; out += tree(x, 700, 1.0 + (i % 2) * 0.25, i % 2 ? '#3f8f4a' : '#4c9c58'); }
    out += `<rect y="690" width="1920" height="390" fill="#7cc072"/><rect y="730" width="1920" height="130" fill="#e7cfa2"/><rect y="730" width="1920" height="8" fill="#d6b987"/>`;
    for (let i = 0; i < 9; i++) { const x = (((i * 260 - dist) % 2340) + 2340) % 2340 - 200; out += `<rect x="${f1(x)}" y="790" width="110" height="8" rx="4" fill="#f6ead0"/>`; }
    const lx = 610 - dist; if (lx > -50) out += `<rect x="${f1(lx)}" y="730" width="14" height="130" fill="#fff"/>`;
    // よーい、どん！
    out += pop(badge('よーい…', { fill: C.blueUi, size: 60, pad: 46 }), t, cueF(0, 0.36), 960, 330, { end: ts });
    out += pop(badge('どん！', { fill: C.red, size: 76, pad: 54 }), t, ts, 960, 330, { end: ts + 1.3 });
    // はしる ふたり
    const XS = 540, Y = 822, sS = 1.3;
    out += g(runnerK(t, 'B', { run: runB }), { x: xB, y: Y, s: sS * (t > tp + 2.4 ? 1 : 1) });
    out += g(runnerK(t, 'S', { run: runS, pain }), { x: XS, y: Y, s: sS });
    // いたい
    const px = XS + 26 * sS, py = Y - 128 * sS;
    if (pain > 0) {
      out += `<circle cx="${px}" cy="${py}" r="${f1(34 + Math.sin(t * 8) * 6)}" fill="${ST.pain}" opacity="${f1(0.45 * pain)}"/>` + spark(px, py, 78, pain * (0.6 + 0.4 * Math.sin(t * 12)), ST.pain);
      out += pop(text(0, 0, 'きゅーっ', { size: 64, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, tp + 0.7, px + 190, py - 30, { end: c3 + 0.2 });
    }
    // おねえちゃんの吹き出し（しっぽは頭へ）
    const hx = XS + 36 * sS, hy = Y - 300 * sS;
    out += talkBubble('S', hx + 250, hy - 60, hx + 30, hy + 4, 46);
    // 題名
    const icon = g(runnerK(0.25, 'S', { run: 0, pain: 1 }), { x: 0, y: 130, s: 0.8 }) + spark(22, 28, 60, 1, ST.pain);
    out += titleCard(t, cueE(3) + 0.6, ['走ると、どうして', 120], [`<tspan fill="${C.red}">横っ腹</tspan>が 痛くなるの？`, 124], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'どうしてだと思う？', OPTS, 'B'); } });

// 3. かたがわが いたい・やすむと おさまる
SCENES.push({
  id: 'where',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), X = 420, Y = 838, S = 1.02;
    let out = paperBg() + topBadge();
    const a0 = cueF(0, 0.45), a1 = cueF(0, 0.68), a2 = cueF(0, 0.92), off = cueF(1, 0.55);
    const pA = Math.max(win(t, a0, a1, 0.2), win(t, a2, off + 0.6, 0.3)), pB = win(t, a1, a2, 0.2), hurt = Math.max(pA, pB);
    out += g(sister(NOW.t, { pose: 'stand', eyes: hurt > 0.5 ? 'closed' : 'open', mouth: hurt > 0.5 ? 'flat' : 'smile' }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    [[-1, pA], [1, pB]].forEach(([sd, p]) => {
      if (p <= 0) return; const x = X + sd * 56 * S, y = Y - 166 * S;
      out += `<circle cx="${x}" cy="${y}" r="${f1(36 + Math.sin(t * 8) * 6)}" fill="${ST.pain}" opacity="${f1(0.5 * p)}"/>` + spark(x, y, 80, p * (0.6 + 0.4 * Math.sin(t * 12)), ST.pain);
    });
    out += pop(badge('おなかの かたがわが いたい', { fill: C.redUi, size: 44 }), t, a0, X + 40, 250, { end: off + 0.6 });
    out += pop(badge('やすむと おさまる', { fill: C.accent, size: 46 }), t, off + 0.7, X + 40, 250);
    // 右：うんどうで はじまり、やすむと おさまる
    const e1 = c3 - 0.2;
    out += pop(card(440, 400) + g(runnerK(t, 'B', { run: 0.7, pain: 1 }), { x: -20, y: 80, s: 0.95 }) + spark(4, -20, 54, 0.6 + 0.4 * Math.sin(t * 12), ST.pain) +
      ctext(0, 124, 'うんどうを はじめると', { size: 34, w: 900 }) + ctext(0, 166, 'いたく なる', { size: 36, w: 900, fill: C.red }), t, c1 + 0.2, 1080, 420, { end: e1 });
    out += pop(arrowR(90), t, cueF(1, 0.45), 1340, 420, { end: e1 });
    out += pop(card(440, 400) + g(runnerK(t, 'B', { run: 0 }), { x: -10, y: 80, s: 0.95 }) + `<rect x="-150" y="80" width="300" height="10" rx="5" fill="#cfc6b2"/>` + ctext(110, -70, 'ふう', { size: 40, w: 900, fill: C.blueUi }) +
      ctext(0, 124, 'やすむと', { size: 34, w: 900 }) + ctext(0, 166, 'おさまる', { size: 36, w: 900, fill: C.accent }), t, cueF(1, 0.5), 1600, 420, { end: e1 });
    const s2 = 'よく ある こと。おもい びょうきでは ない';
    out += pop(badge(s2, { fill: C.blueUi, size: 44 }), t, c2 + 0.2, 1340, 740, { end: e1 });
    // 10にんに 7にん
    if (t > c3 - 0.1) {
      for (let i = 0; i < 10; i++) {
        const x = 1000 + (i % 5) * 170, y = 300 + Math.floor(i / 5) * 210, on = i < 7 ? prog(t, cueF(3, 0.2) + i * 0.22, 0.3) : 0;
        out += pop(g(person(mix('#c9c3b6', '#f08a3c', on)), { s: 0.82 }), t, c3 + i * 0.05, x, y);
      }
      out += pop(text(0, 0, '10にんに 7にんくらい', { size: 68, w: 900, fill: '#d86a1e' }), t, cueF(3, 0.3), 1340, 690);
      out += g(text(0, 0, 'はしる ひとが 1ねんの あいだに けいけん', { size: 38, w: 700, fill: C.muted }), { x: 1340, y: 780, o: prog(t, cueF(3, 0.5), 0.4) });
    }
    return out;
  },
});

// 4. どんな うんどうで おおい？
SCENES.push({
  id: 'sports',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.4, 0.4);
    if (aO > 0) {
      let a = pop(badge('1ねんの あいだに よこっぱらが いたく なった ひと', { fill: C.accent, size: 40 }), t, 0.3, 960, 190);
      const rows = [['はしる', 69, t2 => g(runnerK(t2, 'S', { run: 1 }), { y: 62, s: 0.42 }), c0 + 0.4, '#f08a3c'], ['およぐ', 75, t2 => g(swimIcon(t2), { s: 0.62 }), cueF(0, 0.45), '#f08a3c'],
        ['うまに のる', 62, t2 => g(horseIcon(t2), { y: 14, s: 0.6 }), cueF(0, 0.66), '#f08a3c'], ['じてんしゃ', 32, t2 => g(bikeIcon(t2), { y: 22, s: 0.6 }), c1 + 0.1, '#6f9fbc']];
      rows.forEach(([nm, pct, ic, st, col], i) => {
        const y = 320 + i * 138, k = eo(prog(t, st + 0.3, 0.9)), W = 820 * pct / 100;
        let r = `<circle cx="330" cy="${y}" r="58" fill="#fff" filter="url(#shadow)"/>` + g(ic(t), { x: 330, y }) + text(420, y + 2, nm, { size: 46, w: 900, anchor: 'start' });
        r += `<rect x="740" y="${y - 30}" width="820" height="60" rx="30" fill="#efe8d8"/><rect x="740" y="${y - 30}" width="${f1(Math.max(60, W * k))}" height="60" rx="30" fill="${col}"/>`;
        r += text(740 + Math.max(60, W * k) + 24, y + 2, Math.round(pct * k) + '%', { size: 50, w: 900, anchor: 'start', fill: col });
        a += g(r, { o: prog(t, st, 0.3) });
      });
      a += pop(badge('すくなめ', { fill: '#4f7f9c', size: 40 }), t, c1 + 1.2, 1300, 320 + 3 * 138);
      a += g(text(1640, 808, '965にんの ちょうさ', { size: 30, w: 700, fill: C.muted, anchor: 'end' }), { o: prog(t, 1.0, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('わかい ひとに おおい', { fill: C.accent, size: 50, pad: 40 }), t, c2, 960, 200);
      [['20さいより わかい ひと', 77, '#f08a3c', c2 + 0.5], ['40さいより うえの ひと', 40, '#6f9fbc', c2 + 1.2]].forEach(([nm, pct, col, st], i) => {
        const y = 400 + i * 220, k = eo(prog(t, st + 0.2, 0.9)), W = 900 * pct / 100;
        b += g(text(300, y - 64, nm, { size: 48, w: 900, anchor: 'start' }) + `<rect x="300" y="${y - 24}" width="900" height="84" rx="42" fill="#efe8d8"/><rect x="300" y="${y - 24}" width="${f1(Math.max(84, W * k))}" height="84" rx="42" fill="${col}"/>` +
          text(300 + Math.max(84, W * k) + 28, y + 20, Math.round(pct * k) + '%', { size: 68, w: 900, anchor: 'start', fill: col }), { o: prog(t, st, 0.3) });
      });
      b += kidShow('S', t, 1640, 830, { s: 0.6, start: c2 + 1.6, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 5. げんいんは、まだ わかっていない
SCENES.push({
  id: 'unknown',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 960, Y = 620, S = 0.58;
    let out = paperBg('#f3efe6') + topBadge();
    out += g(torso(t, { pain: win(t, 0.4, c2, 0.4), face: 'pain', mem: 0.3 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += pop(g(bigQ(200), { r: -10 + Math.sin(t * 2) * 4 }), t, c0 + 0.5, 600, 400, { end: c2 });
    out += pop(g(bigQ(150), { r: 12 + Math.sin(t * 2 + 1) * 4 }), t, c0 + 1.0, 1320, 360, { end: c2 });
    out += pop(badge('まだ はっきり わかって いない', { fill: C.redUi, size: 50, pad: 40 }), t, c1 + 0.6, 960, 170);
    // いくつもの説
    const P = (lx, ly) => [X + lx * S, Y + ly * S];
    const chips = [[P(-60, -60), 470, 320, 'おうかくまく？', ST.dia], [P(-84, -34), 420, 470, 'じんたい（ひも）？', '#b98412'], [P(-40, 200), 450, 620, 'ちょう？', '#c57a45'],
      [P(150, 20), 1460, 300, 'ふくまく？', ST.memI], [P(120, 130), 1500, 420, 'しんけい？', C.blueUi]];
    chips.forEach(([[x, y], bx, by, s, col], i) => { const st = c2 + 0.1 + i * 0.45; out += tag(x, y, bx, by, s, prog(t, st, 0.3), { col, size: 42 }); });
    out += kidShow('K', t, 1650, 820, { s: 0.6, start: c2 + 1.2, n: 0, enter: 'pop' });
    return out;
  },
});

// 6. むかしの説：おうかくまくに ちが たりない
SCENES.push({
  id: 'dia',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), X = 520, Y = 600, S = 0.66, fast = prog(t, c1 + 0.3, 1.0);
    const ph = t * 2.2 + fast * (t - c1) * 3.2, d = 0.5 - 0.5 * Math.cos(ph);
    let out = paperBg('#f3efe6') + topBadge();
    out += g(torso(t, { d, hot: win(t, cueF(0, 0.2), 99, 0.5) * 0.6, mem: 0.15 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += pop(badge('むかしの せつ（1941ねん）', { fill: C.ochre, size: 44 }), t, c0 + 0.2, 1270, 180);
    out += tag(X + 100 * S, Y + domeY(100, d) * S, 1050, 320, 'おうかくまく', prog(t, cueF(0, 0.22), 0.3), { col: ST.dia, size: 48 });
    out += g(text(1230, 322, 'いきを する ときの きんにく', { size: 36, w: 700, fill: C.muted, anchor: 'start' }), { o: prog(t, cueF(0, 0.3), 0.3) });
    // ち（あかい しずく）が たりない？
    const bk = win(t, cueF(0, 0.55), c1 + 0.4, 0.4);
    if (bk > 0) for (let i = 0; i < 3; i++) {
      const u = ((t * 0.35 + i / 3) % 1), x = lerp(X - 250 * S, X - 40 * S, u), y = Y + (domeY(lerp(-178, -20, u), d) + 44) * S;
      out += g(`<path d="M 0 -20 Q 15 2 12 10 A 12 12 0 1 1 -12 10 Q -15 2 0 -20 Z" fill="${C.red}" stroke="#fff" stroke-width="3"/>`, { x, y, o: bk * Math.min(1, u * 6, (1 - u) * 3) * 0.9, s: 1.1 - u * 0.5 });
    }
    out += pop(card(900, 150) + g(`<path d="M 0 -30 Q 22 4 18 16 A 18 18 0 1 1 -18 16 Q -22 4 0 -30 Z" fill="${C.red}"/>`, { x: -370, y: 0 }) + text(-320, 2, 'ちが たりなく なるから？', { size: 52, w: 900, anchor: 'start' }), t, cueF(0, 0.55), 1320, 480, { end: 1e9 });
    const gray = prog(t, cueF(1, 0.62), 0.4);
    if (gray > 0) out += `<rect x="870" y="405" width="900" height="150" rx="28" fill="#f3efe6" opacity="${f1(0.55 * gray)}"/>`;
    const s1 = 'うんどうちゅうは おうかくまくも いっしょうけんめい';
    out += pop(badge(s1, { fill: ST.dia, size: fit(s1, 880, 42, 700) }), t, c1 + 0.5, 1320, 625);
    out += pop(g(`<rect x="-300" y="-58" width="600" height="116" rx="18" fill="#fff" stroke="${C.redUi}" stroke-width="8"/>` + ctext(0, 4, 'いまは にんきが ない', { size: 52, w: 900, fill: C.redUi }), { r: -5 }), t, cueF(1, 0.62), 1360, 750);
    return out;
  },
});

// 7. ゆれで ひっぱられる説
SCENES.push({
  id: 'shake',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), X = 500, Y = 610, S = 0.66, amp = win(t, c0 + 0.3, c1 + 0.2, 0.5);
    const by = -Math.abs(Math.sin(t * 6.5)) * 30 * amp, oy = (10 + 12 * Math.sin(t * 13 + 1.2)) * amp;
    let out = paperBg('#f3efe6') + topBadge();
    out += `<ellipse cx="${X}" cy="${Y + 320 * S}" rx="${f1(170 + by)}" ry="14" fill="#d9d0bd"/>`;
    out += g(torso(t, { lig: prog(t, c0 + 0.4, 0.4), oy, mem: 0.15 }), { x: X, y: Y + by, s: S, o: prog(t, 0.2, 0.3) });
    [-1, 1].forEach(sd => { out += g(`<path d="M 0 -40 L 0 40 M -16 -22 L 0 -40 L 16 -22 M -16 22 L 0 40 L 16 22" fill="none" stroke="${C.ochre}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: X + sd * 250, y: Y - 60, o: amp }); });
    out += pop(badge('ゆれの せつ', { fill: C.ochre, size: 46 }), t, c0 + 0.2, 1290, 180);
    const e0 = c1 - 0.1;
    out += tag(X - 84 * S, Y + by + (domeY(-84, 0) + 30) * S, 1060, 330, 'ひも（じんたい）', win(t, cueF(0, 0.3), e0, 0.3), { col: '#b98412', size: 44 });
    out += pop(text(0, 0, 'はしる ゆれで', { size: 54, w: 900 }) + text(0, 70, 'おなかの なかが ひっぱられる？', { size: 50, w: 900, fill: '#b98412' }), t, cueF(0, 0.45), 1330, 500, { end: e0 });
    // でも、ゆれの すくない うんどうでも いたくなる
    out += pop(text(0, 0, 'ゆれの すくない うんどうでも いたく なる', { size: 44, w: 900 }), t, c1 + 0.3, 1330, 300);
    out += pop(card(360, 290) + g(swimIcon(t), { y: -30, s: 1.05 }) + ctext(0, 96, 'すいえい', { size: 40, w: 900 }) + spark(-120, -100, 34, 0.9, ST.pain), t, cueF(1, 0.14), 1130, 500);
    out += pop(card(360, 290) + g(bikeIcon(t), { y: 10, s: 0.82 }) + ctext(0, 96, 'じてんしゃ', { size: 40, w: 900 }) + spark(-120, -100, 34, 0.9, ST.pain), t, cueF(1, 0.3), 1530, 500);
    out += pop(badge('これだけでは せつめい できない', { fill: C.redUi, size: 46 }), t, cueF(1, 0.66), 1330, 760);
    return out;
  },
});

// 8. いま ゆうりょく：ふくまくが こすれる
SCENES.push({
  id: 'membrane',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 470, Y = 610, S = 0.66, ZX = 1130, ZY = 520, R = 225;
    let out = paperBg('#f3efe6') + topBadge();
    const mem = 0.75 + 0.25 * Math.sin(t * 4);
    out += g(torso(t, { mem: prog(t, c0 + 0.3, 0.5) * mem }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += pop(badge('いま いちばん ゆうりょくな せつ', { fill: ST.memI, size: 46 }), t, c0 + 0.3, 1200, 180, { end: c2 });
    out += pop(badge('900にんより おおくを しらべた けんきゅうから', { fill: C.blueUi, size: 42 }), t, c2 + 0.2, 1200, 180);
    out += tag(X + 166 * S, Y + 120 * S, 1010, 360, 'ふくまく', win(t, cueF(0, 0.55), c1 - 0.1, 0.3), { col: ST.memI, size: 52 });
    out += g(text(1150, 362, 'ぞうきを つつむ まく', { size: 40, w: 700, fill: C.muted, anchor: 'start' }), { o: win(t, cueF(0, 0.7), c1 - 0.1, 0.3) });
    // 大きくして見る
    const zk = prog(t, c1 + 0.1, 0.5);
    if (zk > 0) {
      const sx = X + 166 * S, sy = Y + 150 * S, rub = prog(t, cueF(1, 0.12), 0.5), sl = Math.sin(t * 7) * 30 * rub;
      let z = `<line x1="${sx}" y1="${sy}" x2="${ZX - R * 0.8}" y2="${ZY - R * 0.6}" stroke="${ST.memI}" stroke-width="4" stroke-dasharray="10 8"/><line x1="${sx}" y1="${sy}" x2="${ZX - R * 0.8}" y2="${ZY + R * 0.6}" stroke="${ST.memI}" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${sx}" cy="${sy}" r="24" fill="none" stroke="${ST.memI}" stroke-width="5"/>`;
      let in2 = `<rect x="-300" y="-300" width="600" height="600" fill="#fff8ef"/>`;
      in2 += `<rect x="-300" y="-300" width="600" height="250" fill="${ST.skin}"/>`;
      in2 += `<rect x="-300" y="-80" width="600" height="46" fill="${ST.memO}"/>`;
      in2 += `<g transform="translate(${f1(sl)} 0)"><rect x="-360" y="34" width="720" height="300" fill="${ST.stom}"/><rect x="-360" y="-8" width="720" height="46" fill="${ST.memI}"/>${[-270, -150, -30, 90, 210].map(x => `<path d="M ${x} 110 q 30 -24 60 0" fill="none" stroke="#e58a82" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>`;
      for (let i = 0; i < 6; i++) { const x = -200 + i * 80 + Math.sin(t * 9 + i * 2) * 10, a = 0.5 + 0.5 * Math.sin(t * 14 + i * 1.9); in2 += `<path d="M ${f1(x)} -44 l 8 10 l -12 6 l 8 10" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="${f1(a * rub)}"/>`; }
      z += `<clipPath id="zc"><circle cx="0" cy="0" r="${R}"/></clipPath><g transform="translate(${ZX} ${ZY})"><g clip-path="url(#zc)">${in2}</g><circle r="${R}" fill="none" stroke="${C.blueUi}" stroke-width="14"/>` +
        lab(0, -150, 'おなかの かべ', 1, { size: 32, col: C.muted }) + lab(-20, -100, 'そとがわの まく', 1, { size: 32, col: '#6b55b5' }) + lab(70, 62, 'うちがわの まく', 1, { size: 32, col: ST.memI }) + lab(0, 150, 'ぞうき', 1, { size: 32, col: '#c0564c' }) + `</g>`;
      out += g(z, { o: zk });
      out += pop(text(0, 0, 'こすれあう', { size: 56, w: 900, fill: C.red }), t, cueF(1, 0.3), 1560, 420, { end: c2 + 1 });
      out += pop(text(0, 0, 'しげきされて', { size: 46, w: 900 }) + text(0, 62, 'いたむのでは？', { size: 50, w: 900, fill: C.red }), t, cueF(1, 0.58), 1600, 540, { end: c2 + 1 });
    }
    out += kidShow('B', t, 1720, 842, { s: 0.52, start: c2 + 1.3, n: 0 });
    return out;
  },
});

// 9. たべた すぐあとは、おこりやすい
SCENES.push({
  id: 'food',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    out += pop(badge('わかって いる ことも ある', { fill: C.accent, size: 50, pad: 40 }), t, c0 + 0.2, 960, 190);
    // A たべて すぐ
    const aE = c2 - 0.2;
    out += pop(card(420, 330) + g(onigiri(), { x: -80, y: -20, s: 1.2 }) + g(cup(0.7, '#f5a742', 'cA'), { x: 100, y: -20, s: 0.95 }), t, c1 + 0.2, 400, 440, { end: aE });
    out += pop(text(0, 0, 'たべて すぐ・のんで すぐ', { size: 40, w: 900 }), t, c1 + 0.4, 400, 680, { end: aE });
    out += pop(arrowR(100), t, cueF(1, 0.3), 690, 440, { end: aE });
    out += pop(card(420, 330) + g(runnerK(t, 'S', { run: 1 }), { x: -10, y: 130, s: 0.88 }), t, cueF(1, 0.3), 980, 440, { end: aE });
    out += pop(text(0, 0, 'うんどう', { size: 40, w: 900 }), t, cueF(1, 0.35), 980, 680, { end: aE });
    out += pop(arrowR(100), t, cueF(1, 0.6), 1270, 440, { end: aE });
    out += pop(card(420, 330) + g(runnerK(t, 'S', { run: 0.5, pain: 1 }), { x: -20, y: 130, s: 0.88 }) + spark(6, 20, 56, 0.6 + 0.4 * Math.sin(t * 12), ST.pain), t, cueF(1, 0.6), 1560, 440, { end: aE });
    out += pop(text(0, 0, 'いたく なりやすい', { size: 42, w: 900, fill: C.red }), t, cueF(1, 0.65), 1560, 680, { end: aE });
    // B のみものの くらべ
    const bE = c3 - 0.2;
    if (t > c2 - 0.1 && t < bE + 0.4) {
      const items = [['くだものの ジュース', '#f5a742', cueF(2, 0.08), 1], ['あまい スポーツドリンク', '#bfe3f2', cueF(2, 0.28), 1], ['みず', '#dff1fa', cueF(2, 0.62), 0]];
      items.forEach(([nm, col, st, hot], i) => {
        const x = 440 + i * 520, res = cueF(2, 0.78) + (hot ? 0 : 0.5);
        out += pop(card(440, 400) + g(cup(0.75, col, 'cB' + i), { y: -70, s: 1.05 }) + ctext(0, 60, nm, { size: fit(nm, 390, 38, 900), w: 900 }), t, st, x, 500, { end: bE });
        out += pop(hot ? spark(0, 0, 40, 1, ST.pain) + text(60, 2, 'よく いたく なった', { size: 34, w: 900, fill: C.red, anchor: 'start' }) : text(0, 2, 'すくなかった', { size: 36, w: 900, fill: C.blueUi }), t, res, hot ? x - 180 : x, 640, { end: bE });
      });
    }
    // C しょくじは すくなめ
    if (t > c3 - 0.1) {
      const plate = `<ellipse cx="0" cy="40" rx="230" ry="60" fill="#fff" stroke="#cfc6b2" stroke-width="8"/><ellipse cx="0" cy="36" rx="160" ry="38" fill="#f6f1e6"/>` + g(onigiri(), { x: 0, y: -10, s: 0.9 });
      out += pop(card(700, 380) + g(plate, { y: -20 }), t, c3 + 0.1, 760, 480);
      out += kidShow('S', t, 1440, 800, { s: 0.62, start: c3 + 0.5, n: 0, bubble: false });
      out += pop(badge('うんどうの まえの しょくじは すくなめに', { fill: C.accent, size: 44 }), t, cueF(3, 0.3), 800, 760);
    }
    return out;
  },
});

// 10. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 0, [['げんいんは まだ なぞ', C.redUi], ['ゆうりょくなのは「まくが こすれる」せつ', ST.memI]]), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const rest = `<circle r="56" fill="#e6f0e8"/>` + g(runnerK(t, 'S', { run: 0 }), { x: -6, y: 46, s: 0.3 });
      const items = [
        [rest, 'よこっぱらが いたく なったら、', C.ink, c1, 'はしるのを やめて すこし やすむ'],
        [`<circle r="56" fill="#e6f0e8"/>` + g(bigQ(70), { y: 2 }), 'いたみが おさまるかな', C.ink, c2, ''],
        [warnIcon(0.95), 'やすんでも いたみが つづく とき・', C.red, c3, 'むねが いたい ときは、すぐ おとなに いう'],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1230, 56, 900), sub ? fit(sub, 1230, 56, 900) : 99)));
      const ys = [340, 510, 680];
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -34 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 36, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, ys[i]);
      });
      b += kidShow('K', t, 1730, 560, { s: 0.6, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});

// おわり
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'はしると、どうして よこっぱらが いたく なるの？'); } });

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
