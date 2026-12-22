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
// みのまわり図鑑 動画「梅干しを見ただけで、どうしてつばが出るの？」
// 色の約束：つば・よだれ＝みずいろ、うめぼし＝あか、レモン＝きいろ

const SV = { ume: '#c8362f', umeD: '#9c231e', lemon: '#f6d23a', lemonD: '#dcae1c', drop: '#8fd0f0', dropD: '#3f95cf', dog: '#cf9f66', dogD: '#a8763d', skin: '#f6d6bd', hair: '#3a2a22', wood: '#b98a55' };

// ---------- 小さな絵 ----------
const umeG = () => `<circle r="60" fill="${SV.ume}"/><path d="M -38 -22 q 16 14 6 34 M 4 -40 q 18 16 2 38 M 30 -6 q 10 16 -4 34 M -24 22 q 14 8 30 2" fill="none" stroke="${SV.umeD}" stroke-width="6" stroke-linecap="round"/><ellipse cx="-22" cy="-30" rx="14" ry="8" fill="#fff" opacity="0.45" transform="rotate(-30 -22 -30)"/><circle cx="6" cy="-52" r="5" fill="${SV.umeD}"/>`;
const plateG = (rx = 150) => `<ellipse cx="0" cy="62" rx="${rx}" ry="${f1(rx * 0.24)}" fill="#fff" stroke="#d9d0bd" stroke-width="6"/><ellipse cx="0" cy="60" rx="${f1(rx * 0.62)}" ry="${f1(rx * 0.13)}" fill="#f3efe6"/>`;
const lemonG = () => `<path d="M -74 0 Q -62 -48 0 -50 Q 56 -48 74 -10 Q 90 0 74 10 Q 56 48 0 50 Q -62 48 -74 0 Z" fill="${SV.lemon}" stroke="${SV.lemonD}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-24" cy="-22" rx="20" ry="9" fill="#fff" opacity="0.5" transform="rotate(-18 -24 -22)"/>`;
const lemonSlice = () => { let s = `<circle r="58" fill="${SV.lemon}" stroke="${SV.lemonD}" stroke-width="5"/><circle r="47" fill="#fdf3b0"/>`; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; s += `<line x1="0" y1="0" x2="${f1(Math.cos(a) * 46)}" y2="${f1(Math.sin(a) * 46)}" stroke="#fffbe0" stroke-width="5"/>`; } return s + `<circle r="6" fill="#fffbe0"/>`; };
const sdrop = (s = 1, col = SV.drop) => `<path d="M 0 ${f1(-30 * s)} Q ${f1(22 * s)} ${f1(2 * s)} ${f1(17 * s)} ${f1(14 * s)} A ${f1(17 * s)} ${f1(17 * s)} 0 1 1 ${f1(-17 * s)} ${f1(14 * s)} Q ${f1(-22 * s)} ${f1(2 * s)} 0 ${f1(-30 * s)} Z" fill="${col}" stroke="${SV.dropD}" stroke-width="${f1(3 * s)}"/><ellipse cx="${f1(-6 * s)}" cy="${f1(10 * s)}" rx="${f1(4 * s)}" ry="${f1(7 * s)}" fill="#fff" opacity="0.7"/>`;
// 口のまわりに出る つば（pts は [x, y] のならび）
const saliva = (t, st, pts, s = 1, end = 1e9) => pts.map(([x, y], i) => pop(sdrop(s), t, st + i * 0.3, x, y + Math.sin(t * 3 + i * 2) * 5, { end })).join('');
const chipsG = () => [[-40, 10, -18], [30, -6, 14], [-4, -36, 4], [44, 34, -24]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="46" ry="30" fill="#f3cf6b" stroke="#d9a83a" stroke-width="4"/><path d="M -30 -4 q 30 -16 60 0" fill="none" stroke="#fbe7a6" stroke-width="5" stroke-linecap="round"/><circle cx="-12" cy="10" r="3" fill="#d9a83a"/><circle cx="14" cy="8" r="3" fill="#d9a83a"/></g>`).join('');
const breadG = () => `<path d="M -70 -30 Q -84 -66 -40 -66 L 40 -66 Q 84 -66 70 -30 L 70 56 Q 70 66 60 66 L -60 66 Q -70 66 -70 56 Z" fill="#f4dcae" stroke="#c98f4a" stroke-width="8" stroke-linejoin="round"/><path d="M -52 -34 L 50 -40 L 56 44 L -48 48 Z" fill="#f8c63d" stroke="#e0a520" stroke-width="4" stroke-linejoin="round"/><circle cx="-16" cy="-4" r="10" fill="#e9ad24"/><circle cx="24" cy="18" r="8" fill="#e9ad24"/><circle cx="20" cy="-22" r="5" fill="#e9ad24"/>`;
const blockG = () => `<rect x="-62" y="-50" width="124" height="100" rx="8" fill="${SV.wood}" stroke="#8f6636" stroke-width="6"/><path d="M -46 -24 q 40 -14 92 0 M -46 4 q 44 -12 92 2 M -46 30 q 40 -10 92 0" fill="none" stroke="#9f7641" stroke-width="5" stroke-linecap="round"/>`;
const onigiri = () => `<path d="M 0 -62 Q 16 -62 28 -40 L 62 26 Q 74 54 44 56 L -44 56 Q -74 54 -62 26 L -28 -40 Q -16 -62 0 -62 Z" fill="#fff" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="-30" y="12" width="60" height="46" rx="4" fill="#2f3a34"/>`;
const bowlG = (full = 1) => (full > 0 ? `<ellipse cx="0" cy="-34" rx="50" ry="${f1(22 * full)}" fill="#8a5a36"/>` : '') + `<path d="M -66 -34 L 66 -34 L 48 4 Q 46 10 38 10 L -38 10 Q -46 10 -48 4 Z" fill="#5a9fd0" stroke="#3f7fae" stroke-width="5" stroke-linejoin="round"/>`;
const thought = (w, h, inner, dir = -1) => `<g filter="url(#shadow)"><ellipse rx="${w / 2}" ry="${h / 2}" fill="#fff"/><circle cx="${dir * w * 0.36}" cy="${h * 0.5}" r="20" fill="#fff"/><circle cx="${dir * w * 0.46}" cy="${h * 0.5 + 40}" r="12" fill="#fff"/></g>` + inner;
const person = (col, hair = SV.hair) => `<path d="M -50 96 Q -50 10 0 10 Q 50 10 50 96 Z" fill="${col}"/><circle cy="-30" r="44" fill="${SV.skin}"/><path d="M -44 -34 Q -44 -78 0 -78 Q 44 -78 44 -34 Q 20 -56 0 -56 Q -20 -56 -44 -34 Z" fill="${hair}"/><circle cx="-15" cy="-26" r="5" fill="${CH.line}"/><circle cx="15" cy="-26" r="5" fill="${CH.line}"/><path d="M -10 -10 Q 0 -2 10 -10" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;

// ---------- いぬ（よこむき・みぎを むく。あしもとが 0,0） ----------
function dog(t, { drool = 0, wag = 1, happy = 0 } = {}) {
  const tw2 = Math.sin(t * 9) * 16 * wag;
  let o = `<path d="M -84 -92 Q ${f1(-130 + tw2)} -130 ${f1(-118 + tw2 * 1.4)} -170" fill="none" stroke="${SV.dog}" stroke-width="16" stroke-linecap="round"/>`;
  o += [[-62, SV.dogD], [48, SV.dogD], [-40, SV.dog], [70, SV.dog]].map(([x, c]) => `<rect x="${x - 11}" y="-58" width="22" height="58" rx="10" fill="${c}"/>`).join('');
  o += `<ellipse cx="4" cy="-78" rx="96" ry="44" fill="${SV.dog}"/><ellipse cx="10" cy="-58" rx="60" ry="20" fill="#e8c594"/>`;
  o += `<rect x="62" y="-126" width="40" height="40" rx="14" fill="${SV.dog}" transform="rotate(20 82 -106)"/><rect x="68" y="-112" width="38" height="12" rx="6" fill="${C.red}" transform="rotate(24 86 -106)"/>`;
  o += `<g transform="translate(112 -150)"><circle r="50" fill="${SV.dog}"/><ellipse cx="46" cy="16" rx="36" ry="25" fill="#e8c594"/><ellipse cx="78" cy="4" rx="10" ry="8" fill="${CH.line}"/>
    <path d="M -22 -44 Q -56 -34 -44 22 Q -30 30 -18 4 Z" fill="${SV.dogD}"/><ellipse cx="16" cy="-12" rx="6" ry="${happy > 0.5 ? 3 : 8}" fill="${CH.line}"/>
    ${drool > 0.3 ? `<path d="M 30 28 Q 52 44 72 28 Q 60 50 44 46 Z" fill="#8e3b33"/><path d="M 46 36 q 10 4 8 ${f1(14 + 8 * drool)} q -12 2 -14 -12 Z" fill="#f08a8a"/>` : `<path d="M 34 30 Q 54 40 72 28" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`}</g>`;
  if (drool > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; if (i / 3 < drool) o += g(sdrop(0.55), { x: 168 + i * 8 - 8, y: -96 + u * 80, o: Math.min(1, u * 5, (1 - u) * 3) * Math.min(1, drool * 1.5) }); }
  return o;
}
// メトロノーム（あしもとが 0,0）。on：うごいて おとが 出ている
function metronome(t, on = 1) {
  const a = Math.sin(t * 5) * 26 * on;
  let o = `<path d="M -62 0 L 62 0 L 30 -190 Q 0 -204 -30 -190 Z" fill="#8a5a36" stroke="#6b4426" stroke-width="6" stroke-linejoin="round"/><path d="M -36 -24 L 36 -24 L 20 -170 L -20 -170 Z" fill="#f1e2c4"/>`;
  for (let i = 0; i < 6; i++) o += `<line x1="-10" y1="${-44 - i * 20}" x2="10" y2="${-44 - i * 20}" stroke="#b89b6a" stroke-width="3"/>`;
  o += `<g transform="translate(0 -30) rotate(${f1(a)})"><line x1="0" y1="0" x2="0" y2="-150" stroke="#4a4f55" stroke-width="7" stroke-linecap="round"/><rect x="-13" y="-112" width="26" height="22" rx="4" fill="${C.yellow}" stroke="#a87c10" stroke-width="3"/></g><rect x="-62" y="-22" width="124" height="22" rx="6" fill="#6b4426"/>`;
  if (on > 0) { const k = Math.abs(Math.sin(t * 5)); [-1, 1].forEach(sd => { o += `<path d="M ${sd * 84} -150 q ${sd * 22} 30 0 60 M ${sd * 112} -170 q ${sd * 34} 50 0 100" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" opacity="${f1(on * (0.35 + 0.65 * k))}"/>`; }); }
  return o;
}
// あるく人（よこむき・みぎを むく。あしもとが 0,0）。coat：ふくの色、beard：ひげ、bowl：えさの うつわを もつ
function walker(t, { walk = 0, coat = '#fff', beard = false, bowl = false, hair = '#8d8d8d' } = {}) {
  const sw = Math.sin(t * 7) * 26 * walk, bob = -Math.abs(Math.cos(t * 7)) * 5 * walk;
  const leg = (s, c) => pline([[0, -150 + bob], [s * sw * 0.6, -76 + bob], [s * sw, -6]], 24, c) + `<ellipse cx="${f1(s * sw + 10)}" cy="-4" rx="22" ry="10" fill="#3a2a22"/>`;
  let o = leg(-1, '#3d4654') + leg(1, '#4a5565');
  o += pline([[4, -292 + bob], [0, -150 + bob]], 76, coat) + pline([[4, -292 + bob], [0, -150 + bob]], 76, '#d9d0bd', 'opacity="0"');
  o += `<path d="M ${f1(-34)} ${f1(-150 + bob)} L 38 ${f1(-150 + bob)} L 46 ${f1(-96 + bob)} L -42 ${f1(-96 + bob)} Z" fill="${coat}"/>`;
  o += `<path d="M -34 ${f1(-296 + bob)} L 42 ${f1(-296 + bob)} L 46 ${f1(-98 + bob)} L -42 ${f1(-98 + bob)} Z" fill="none" stroke="#cfc6b2" stroke-width="4" stroke-linejoin="round"/>`;
  o += `<g transform="translate(10 ${f1(-352 + bob)})"><circle r="44" fill="${SV.skin}"/><path d="M -45 6 Q -52 -50 -4 -50 Q 38 -50 43 -16 Q 12 -32 -12 -24 Q -30 -14 -30 14 Z" fill="${hair}"/><ellipse cx="22" cy="-4" rx="5" ry="7" fill="${CH.line}"/>
    ${beard ? `<path d="M -6 16 Q 6 10 40 14 Q 44 44 14 54 Q -6 46 -6 16 Z" fill="${hair}"/><path d="M 20 18 q 8 6 16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : `<path d="M 20 18 Q 28 26 36 18" fill="none" stroke="${CH.line}" stroke-width="4.5" stroke-linecap="round"/><circle cx="12" cy="16" r="8" fill="#f2a99a" opacity="0.7"/>`}</g>`;
  const hx = bowl ? 84 : 20 - sw * 0.6, hy = (bowl ? -196 : -160) + bob;
  o += pline([[6, -278 + bob], [bowl ? 40 : 10 - sw * 0.3, -222 + bob], [hx, hy]], 22, coat) + `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="13" fill="${SV.skin}"/>`;
  if (bowl) o += g(bowlG(1), { x: hx + 26, y: hy - 6, s: 0.8 });
  return o;
}

const OPTS = [['①', 'すっぱい においが、はなに とどくから'], ['②', 'まえに たべて、すっぱかったのを おぼえて いるから'], ['③', 'あかい いろを みると、つばが でるから']];

// 1. つかみ：うめぼしを じーっと見る
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = paperBg('#fbeed8') + `<rect y="700" width="1920" height="380" fill="#e9cfa4"/><rect y="700" width="1920" height="10" fill="#d6b987"/>`;
    const zoom = lerp(1.9, 2.5, eio(prog(t, c0 + 0.5, 3)));
    out += g(plateG(120) + umeG(), { x: 960, y: 560, s: zoom, o: prog(t, 0.2, 0.3) });
    out += pop(text(0, 0, 'じーっ', { size: 70, w: 900, fill: C.ochre }), t, cueF(0, 0.45), 960, 250, { end: c1 });
    out += kidShow('B', t, 380, 850, { s: 0.85, start: 0.3, n: 0, enter: 'slideL', eyes: 'wide', look: [9, 3] });
    out += kidShow('S', t, 1560, 850, { s: 0.8, start: 0.5, n: 1, enter: 'slideR', eyes: 'wide', look: [-9, 3], bubble: false });
    out += saliva(t, c1 + 1.2, [[300, 690], [462, 696]], 1.1) + saliva(t, c1 + 2.0, [[1486, 640], [1634, 646]], 1.0);
    out += pop(text(0, 0, 'じわっ', { size: 64, w: 900, fill: SV.dropD, extra: `stroke="#fff" stroke-width="12" paint-order="stroke" stroke-linejoin="round"` }), t, c1 + 1.4, 600, 760 - 120, { end: c3 });
    const lm = win(t, cueF(3, 0.1), 99, 0.4);
    if (lm > 0) out += pop(g(lemonG(), { s: 1.5, r: -12 }), t, cueF(3, 0.1), 1250, 330);
    const icon = g(umeG(), { x: -110, s: 0.9 }) + g(lemonG(), { x: 60, s: 0.8, r: -10 }) + g(sdrop(1.2), { x: 190, y: 6 });
    out += titleCard(t, cueE(3) + 0.6, ['梅干しを 見ただけで、', 116], [`どうして <tspan fill="${SV.dropD}">つば</tspan>が 出るの？`, 124], icon);
    return out;
  },
});

// 2. 予想
SCENES.push({ id: 'guess', draw(t) { return guessScene(t, 'どうしてだと思う？', OPTS, 'S'); } });

// 3. 口に入ると、つばが出る（うまれつき）
SCENES.push({
  id: 'reflex',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 480, Y = 850, S = 1.05, MX = X, MY = Y - 242 * S;
    let out = paperBg() + topBadge();
    const eat = cueF(0, 0.34);
    out += kidShow('B', t, X, Y, { s: S, start: 0.2, n: 0, enter: 'pop', mouth: t > c0 + 0.6 && t < eat + 0.2 ? 'open' : 'smile', eyes: t > eat ? 'smile' : 'open', bubble: false });
    const fk = eio(prog(t, c0 + 0.5, eat - c0 - 0.5)), fo = 1 - prog(t, eat, 0.25);
    if (fo > 0 && t > c0 + 0.3) out += g(onigiri(), { x: lerp(900, MX + 30, fk), y: lerp(MY - 60, MY + 6, fk), s: lerp(1.2, 0.5, fk) * (0.4 + 0.6 * fo), o: Math.min(prog(t, c0 + 0.3, 0.3), fo) });
    out += saliva(t, cueF(0, 0.55), [[X - 104, MY + 56], [X + 104, MY + 60], [X - 150, MY + 0]], 1.1);
    out += tag(X + 112, MY + 46, X + 300, MY + 130, 'つば', prog(t, cueF(0, 0.7), 0.3), { col: SV.dropD, size: 50 });
    const RX = 1330;
    out += pop(card(760, 130) + ctext(0, 2, 'たべものが くちに はいる', { size: 48, w: 900 }), t, c0 + 0.4, RX, 290);
    out += pop(g(arrowR(80), { r: 90 }), t, cueF(0, 0.5), RX, 395);
    out += pop(card(760, 130) + g(sdrop(1.1), { x: -250, y: 4 }) + ctext(20, 2, 'つばが でる', { size: 52, w: 900, fill: SV.dropD }), t, cueF(0, 0.55), RX, 500);
    out += pop(badge('ならわなくても、うまれつき おこる', { fill: C.accent, size: 44 }), t, c1 + 0.3, RX, 650);
    out += pop(badge('これが「はんしゃ」', { fill: C.blueUi, size: 54, pad: 44 }), t, c2 + 0.2, RX, 770);
    return out;
  },
});

// 4. パブロフの犬
SCENES.push({
  id: 'pavlov',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), G = 800;
    let out = paperBg('#f3efe6') + `<rect y="${G}" width="1920" height="${1080 - G}" fill="#e3d9c3"/>` + topBadge();
    out += pop(badge('1902ねん ロシア', { fill: C.ochre, size: 44 }), t, c0 + 0.2, 960, 180);
    // パブロフ（ひだりで見ている）
    out += pop(g(walker(t, { beard: true }), { s: 1.05 }), t, c0 + 0.5, 240, G);
    out += pop(lab(0, 0, 'パブロフ', 1, { size: 44, col: C.ochre }), t, cueF(0, 0.3), 240, G - 480);
    // 犬
    const ap = eio(prog(t, c1 + 0.2, cueF(1, 0.5) - c1 - 0.2)), dr = prog(t, cueF(1, 0.3), 1.2);
    out += g(dog(t, { drool: dr, wag: 0.4 + ap * 0.6 }), { x: 640, y: G, s: 1.45, o: prog(t, 0.2, 0.3) });
    // えさを くれる人（みぎから ちかづく。ひだりを むく）
    if (t > c1 - 0.1) {
      const hx = lerp(2150, 1200, ap);
      out += `<g transform="translate(${f1(hx)} ${G}) scale(-1.12 1.12)">${walker(t, { walk: ap < 1 ? 1 : 0, coat: '#9cc3a5', bowl: true, hair: '#5a4136' })}</g>`;
      out += pop(lab(0, 0, 'えさを くれる ひと', 1, { size: 38, col: C.accent }), t, cueF(1, 0.5), 1200, G - 520);
      for (let i = 0; i < 3; i++) { const o = win(t, c1 + 0.4 + i * 0.5, c1 + 1.2 + i * 0.5, 0.2); if (o > 0 && ap < 1) out += g(text(0, 0, 'コツ', { size: 40, w: 900, fill: C.muted }), { x: hx + 150 + i * 30, y: G - 60 - i * 50, o }); }
    }
    out += pop(badge('ちかづく だけで よだれ', { fill: SV.dropD, size: 48 }), t, cueF(1, 0.55), 720, 405);
    out += kidShow('S', t, 1720, 842, { s: 0.5, start: cueE(1) - 0.6, n: 0 });
    return out;
  },
});

// 5. 音だけで、よだれ → じょうけんはんしゃ
SCENES.push({
  id: 'metro',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), G = 800, DX = 420, MXX = 1010;
    let out = paperBg('#f3efe6') + `<rect y="${G}" width="1920" height="${1080 - G}" fill="#e3d9c3"/>` + topBadge();
    // えさと おとを いっしょに（3かい）
    const reps = [0.32, 0.54, 0.76].map(f => cueF(0, f)), repLen = (cueE(0) - c0) * 0.17;
    let food = 0, repN = 0; reps.forEach((r, i) => { const w = win(t, r, r + repLen, 0.2); if (w > food) food = w; if (t > r) repN = i + 1; });
    const fade3 = 1 - prog(t, c3 + 0.4, 3.5);
    const tick = t < c1 - 0.3 ? (food > 0 ? 1 : 0.0) : 1;
    const drool = t < c1 ? food * 0.8 : prog(t, c1 + 0.8, 0.8) * (t > c3 ? Math.max(0, fade3) : 1);
    out += g(dog(t, { drool, wag: 0.5 + 0.5 * Math.min(1, drool + food), happy: food }), { x: DX, y: G, s: 1.4, o: prog(t, 0.2, 0.3) });
    out += `<rect x="${MXX - 110}" y="${G - 150}" width="220" height="16" rx="8" fill="#8a6a45"/><rect x="${MXX - 90}" y="${G - 136}" width="16" height="136" fill="#8a6a45"/><rect x="${MXX + 74}" y="${G - 136}" width="16" height="136" fill="#8a6a45"/>`;
    out += g(metronome(t, tick), { x: MXX, y: G - 150, s: 1.15, o: prog(t, 0.3, 0.3) });
    if (tick > 0) out += g(text(0, 0, Math.sin(t * 5) > 0 ? 'カチ' : 'コチ', { size: 44, w: 900, fill: C.ochre }), { x: MXX + (Math.sin(t * 5) > 0 ? 190 : -190), y: G - 420, o: tick * Math.abs(Math.sin(t * 5)) });
    if (food > 0) out += g(bowlG(1), { x: DX + 370, y: G - 12, s: 1.2 * Math.max(back(food), 0.001), o: food });
    out += pop(badge('えさの とき、いつも メトロノームの おと', { fill: C.ochre, size: 42 }), t, c0 + 0.3, 700, 180, { end: c1 - 0.2 });
    if (repN > 0 && t < c1 - 0.2) out += pop(g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 2, repN + 'かいめ', { size: 32, w: 900, fill: '#fff' }), {}), t, reps[repN - 1], DX + 370, G - 150, { end: reps[repN - 1] + repLen });
    out += pop(badge('おとを きいた だけで よだれ', { fill: SV.dropD, size: 46 }), t, c1 + 0.9, 700, 180, { end: c3 });
    out += pop(lab(0, 0, 'えさは ない', 1, { size: 40, col: C.redUi }), t, c1 + 0.3, DX + 930, G - 40, { end: c2 });
    // じょうけんはんしゃ
    const RX = 1530;
    out += pop(badge('じょうけんはんしゃ', { fill: C.accent, size: 56, pad: 44 }), t, cueF(2, 0.55), RX, 300);
    out += g(text(RX, 392, 'けいけんと がくしゅうで', { size: 38, w: 900 }) + text(RX, 442, 'みに つく はんしゃ', { size: 38, w: 900 }), { o: prog(t, c2 + 0.3, 0.4) });
    // 音だけを くりかえすと…
    if (t > c3 - 0.1) {
      out += pop(badge('おとだけを くりかえすと…', { fill: C.redUi, size: 46 }), t, c3 + 0.2, 700, 180);
      [3, 2, 1, 0].forEach((n, i) => {
        const st = cueF(3, 0.3 + i * 0.15), x = RX - 255 + i * 170;
        let it = `<circle r="68" fill="#fff" filter="url(#shadow)"/>`;
        if (n === 0) it += text(0, 4, 'なし', { size: 34, w: 900, fill: C.muted });
        for (let j = 0; j < n; j++) it += g(sdrop(0.7), { x: (j - (n - 1) / 2) * 36, y: 2 });
        out += pop(it, t, st, x, 580) + (i < 3 ? pop(g(arrowR(40, C.muted), { s: 0.6 }), t, st + 0.2, x + 85, 580) : '');
      });
      out += pop(text(0, 0, 'よだれは だんだん でなく なる', { size: 42, w: 900, fill: C.redUi }), t, cueF(3, 0.78), RX, 710);
    }
    return out;
  },
});

// 6. うめぼしも おなじ
SCENES.push({
  id: 'ume',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), SX = 400, SY = 850, SS = 0.8;
    let out = paperBg() + topBadge();
    out += pop(badge('うめぼしも おなじ しくみ', { fill: C.accent, size: 46 }), t, c0 + 0.2, 960, 170, { end: c2 - 0.2 });
    out += pop(g(plateG(120) + umeG(), { s: 1.35 }), t, 0.3, 960, 450);
    out += kidShow('S', t, SX, SY, { s: SS, start: 0.3, n: 0, enter: 'pop', look: [9, -2], eyes: 'wide', bubble: false });
    out += saliva(t, c0 + 1.6, [[SX - 84, SY - 250], [SX + 84, SY - 246]], 1.0);
    // たべた けいけん
    const mem = thought(460, 220, g(umeG(), { x: -150, y: -4, s: 0.62 }) + text(50, -26, 'まえに たべた', { size: 32, w: 900, fill: C.muted }) + text(50, 26, 'すっぱかった！', { size: 34, w: 900, fill: C.red }), -1);
    out += pop(mem, t, c1 + 0.4, 520, 330);
    out += pop(g(`<rect x="-150" y="-48" width="300" height="96" rx="40" fill="#fff" filter="url(#shadow)"/>` + ctext(0, 2, '「うめぼし」', { size: 46, w: 900, fill: SV.umeD }) + `<path d="M 170 -30 q 18 30 0 60 M 198 -46 q 28 46 0 92" fill="none" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round"/>`, {}), t, cueF(1, 0.55), 1000, 290, { end: c2 - 0.2 });
    out += pop(lab(0, 0, 'きく だけでも つばが わく', 1, { size: 36, col: C.ochre }), t, cueF(1, 0.68), 960, 640, { end: c2 - 0.2 });
    // たべた ことが ない人
    if (t > c2 - 0.1) {
      const PX = 1520;
      out += pop(g(person('#6f9fbc', '#5a4136'), { s: 1.25 }), t, c2 + 0.1, PX, 640);
      out += pop(lab(0, 0, 'たべた ことが ない ひと', 1, { size: 40, col: C.blueUi }), t, c2 + 0.3, PX, 250, { end: c3 });
      out += pop(lab(0, 0, 'すっぱい おもいでが ない', 1, { size: 40, col: C.redUi }), t, c3 + 0.1, PX, 250);
      const ring = win(t, c3, 99, 0.3) * (0.5 + 0.5 * Math.sin(t * 6));
      out += pop(thought(260, 150, g(umeG(), { x: -50, s: 0.5, o: 0.25 }) + g(bigQ(84), { x: 40, y: 2 }) + (ring > 0 ? `<ellipse rx="138" ry="83" fill="none" stroke="${C.redUi}" stroke-width="6" opacity="${f1(ring)}"/>` : ''), -1), t, c2 + 0.6, PX + 30, 400);
      out += pop(badge('つばは でない', { fill: C.redUi, size: 46 }), t, cueF(2, 0.6), PX, 810);
    }
    out += kidShow('K', t, 1170, 880, { s: 0.55, start: c3 + 1.0, n: 1, enter: 'pop', side: 'left' });
    return out;
  },
});

// 7. すっぱいものは、とくによく出る
SCENES.push({
  id: 'lemon',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    out += pop(badge('オランダの けんきゅう（2016ねん）', { fill: C.ochre, size: 42 }), t, c0 + 0.2, 960, 180);
    const iO = win(t, c0 + 0.8, c1 - 0.1, 0.3);
    if (iO > 0) out += g(g(eyeIcon(0.9), { x: -330, y: 0 }) + g(arrowR(110), { x: -110 }) + g(sdrop(2.6), { x: 60, y: 10 }) + text(150, 4, 'を はかる', { size: 60, w: 900, anchor: 'start' }) +
      ctext(0, 200, 'いろいろな ものを みて もらって、つばの りょうを はかった', { size: 44, w: 900 }), { x: 960, y: 450, o: iO });
    const items = [[chipsG(), 'ポテトチップス', 0.14, 1.0, true], [breadG(), 'チーズを のせた パン', 0.36, 0.7, false], [g(lemonSlice(), { s: 1.25 }), 'レモンの きれはし', 0.6, 1.0, true], [blockG(), 'きの ブロック', 0.84, 0.25, false]];
    items.forEach(([ic, nm, f, amt, top], i) => {
      const x = 330 + i * 420, st = cueF(1, f);
      if (t < c1 - 0.1) return;
      out += pop(card(370, 290) + g(ic, { y: -30, s: 1.05 }) + ctext(0, 104, nm, { size: fit(nm, 330, 36, 900), w: 900 }), t, st, x, 410);
      const bst = c2 + 0.3 + (i === 3 ? 0 : 0.9 + i * 0.3), k = eo(prog(t, bst, 0.9)), W = 300 * amt * k;
      if (t > bst) out += g(g(sdrop(0.8), { x: -160, y: 2 }) + `<rect x="-130" y="-22" width="300" height="44" rx="22" fill="#efe8d8"/><rect x="-130" y="-22" width="${f1(Math.max(44, W))}" height="44" rx="22" fill="${i === 3 ? '#b9c7d0' : SV.dropD}"/>`, { x, y: 620, o: prog(t, bst, 0.3) });
      if (i === 3) out += pop(text(0, 0, 'すくない', { size: 38, w: 900, fill: C.muted }), t, c2 + 1.2, x, 700);
      if (top) out += pop(badge('いちばん おおい', { fill: C.red, size: 36 }), t, c3 + (i === 2 ? 1.2 : cueF(3, 0.62) - c3), x, 704);
    });
    out += pop(lab(0, 0, 'すきな たべもの', 1, { size: 34, col: C.ochre }), t, cueF(3, 0.66), 330, 778);
    out += pop(lab(0, 0, 'すっぱい もの', 1, { size: 34, col: C.ochre }), t, c3 + 1.5, 1170, 778);
    return out;
  },
});

// 8. おもいうかべると、もっと
SCENES.push({
  id: 'imagine',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), X = 400, Y = 850, S = 0.86;
    let out = paperBg() + topBadge();
    out += kidShow('S', t, X, Y, { s: S, start: 0.2, n: 0, enter: 'pop', pose: 'think', eyes: 'closed', bubble: false });
    const sw = prog(t, c1 - 0.2, 0.5);
    const inner = g(g(lemonSlice(), { x: -80, s: 0.9 }) + text(70, 4, 'すっぱ〜い', { size: 36, w: 900, fill: C.red }), { o: 1 - sw }) + g(g(chipsG(), { x: -80, s: 0.75 }) + text(76, 4, 'だいすき！', { size: 36, w: 900, fill: C.ochre }), { o: sw });
    out += pop(thought(430, 230, inner, -1), t, cueF(0, 0.2), 700, 300);
    out += saliva(t, cueF(0, 0.5), [[X - 90, Y - 262], [X + 90, Y - 258], [X - 124, Y - 210], [X + 124, Y - 206]], 1.0);
    const BX = 1020;
    [['みる だけ', 0.5, c0 + 0.6, '#9cc7e2'], ['たべて いる ところを おもいうかべる', 0.92, cueF(0, 0.5), SV.dropD]].forEach(([nm, amt, st, col], i) => {
      const y = 380 + i * 190, k = eo(prog(t, st + 0.2, 1.0));
      out += g(text(BX, y - 62, nm, { size: 42, w: 900, anchor: 'start' }) + g(sdrop(1.0), { x: BX + 20, y: y + 6 }) + `<rect x="${BX + 60}" y="${y - 26}" width="700" height="60" rx="30" fill="#efe8d8"/><rect x="${BX + 60}" y="${y - 26}" width="${f1(Math.max(60, 700 * amt * k))}" height="60" rx="30" fill="${col}"/>`, { o: prog(t, st, 0.3) });
    });
    out += pop(badge('もっと ふえた', { fill: SV.dropD, size: 48 }), t, cueF(0, 0.72), 1600, 660);
    const s2 = 'すきな ものを おもいうかべる だけでも ふえる';
    out += pop(badge(s2, { fill: C.ochre, size: fit(s2, 860, 44) }), t, cueF(1, 0.35), 1380, 780);
    return out;
  },
});

// 9. せいかい と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) out += g(answerCard(t, OPTS, 1, [['たべた けいけんで みに つく', C.accent], ['じょうけんはんしゃ', C.blueUi]], { chipSize: 44 }), { o: aO });
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [`<circle r="58" fill="#fbeee6"/>` + g(umeG(), { x: -18, y: -6, s: 0.5 }) + g(lemonG(), { x: 20, y: 18, s: 0.42 }), 'うめぼしか レモンの えや しゃしんを みて、', C.ink, c1, '「すっぱい！」と おもいうかべる'],
        [`<circle r="58" fill="#e4f1f8"/>` + g(sdrop(1.3), { y: 4 }), 'くちの なかは どう なるかな', C.ink, c2, ''],
        [`<circle r="58" fill="#f3efe6"/>` + g(bigQ(72), { y: 2 }), 'まだ たべた ことの ない たべものの しゃしんでは', C.ink, c3, 'どうかな。くらべて みよう'],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1230, 54, 900), sub ? fit(sub, 1230, 54, 900) : 99)));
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
SCENES.push({ id: 'end', draw(t) { return endScene(t, 'うめぼしを みた だけで、どうして つばが でるの？'); } });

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
