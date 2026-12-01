// みのまわり図鑑 動画「ねて いる とき、どうして いびきを かくの？」（いびき）
// 出どころ：everyday-trivia trivia/snoring-sleep.md（絵の見本：assets/figures-snoring.js、メモ：ideas/notes/snoring.md）
// 色の約束：くうきの とおりみち＝みずいろ、した＝もも、のどの やわらかい ところ（のどちんこ）＝こい もも、へんとう・アデノイド＝むらさき、ふるえ・おと＝だいだい、くうきの ながれ＝あお

// ---------- いびきの道具 ----------
const MS = { skin: '#f6d6bd', sick: '#f6d6bd', hair: '#3a2a22', cheek: '#f2a99a', sickCheek: '#f2a99a' };   // pface 用（顔色は 変えない）
const SN = {
  skin: '#f6d6bd', skinLn: '#d9a888', hair: '#3a2a22', hairDad: '#4b3a30',
  air: '#c9ebf8', airDk: '#4aa3d8', flow: '#2f7de1',
  tongue: '#f6a9b4', tongueDk: '#d97d8c', soft: '#e0607a', softDk: '#b33f5a', bone: '#fbe9d7', boneDk: '#d9b99a',
  tons: '#9a78d0', tonsDk: '#6a4aa8',
  vib: '#f08a24', vibDk: '#c8641a', vibLt: '#ffe7cc',
  night: '#25324a', night2: '#1b2536', futon: '#f4ead8', futonDk: '#d9c9a8', blanket: '#7fa3c9', blanketDk: '#5f86b0', pillow: '#ffffff',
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
// ラベルだけ（白い ふち つき）
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// ギザギザの ふちの ことば（「ゆれてる！」など。キャラクターの 吹き出しでは ない）
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
// ---------- かんたんな 人の かお（まん中が 0,0、半径 r）----------
// hair: 'short' | 'bob' | 'baby'。sick: 0〜1（うすみどりに なる）。mouth: chMouth の しゅるい か 'wavy'
function pface(t, { r = 50, sick = 0, hair = 'short', eyes = null, mouth = null, look = [0, 0], glasses = false, hairCol = MS.hair, seed = 0 } = {}) {
  const k = r / 88, skin = mix(MS.skin, MS.sick, clamp(sick) * 0.9), ck = mix(MS.cheek, MS.sickCheek, clamp(sick));
  const ey = eyes || (sick > 0.6 ? 'closed' : 'open'), mo = mouth || (sick > 0.4 ? 'wavy' : 'smile');
  let s = `<g transform="scale(${k})"><circle cx="-88" cy="8" r="15" fill="${skin}"/><circle cx="88" cy="8" r="15" fill="${skin}"/><circle r="88" fill="${skin}"/>`;
  if (hair === 'short') s += `<path d="M -92 6 Q -100 -70 -46 -94 Q 0 -112 50 -94 Q 100 -68 92 6 Q 84 -30 60 -46 Q 0 -66 -60 -46 Q -84 -30 -92 6 Z" fill="${hairCol}"/>`;
  else if (hair === 'bob') s += `<path d="M -98 56 Q -110 -82 -40 -98 Q 0 -110 44 -98 Q 110 -82 98 56 Q 92 -10 64 -44 Q 0 -70 -64 -44 Q -92 -10 -98 56 Z" fill="${hairCol}"/>`;
  else if (hair === 'baby') s += `<path d="M -16 -84 Q 0 -116 24 -94 Q 6 -96 4 -80 Z" fill="${hairCol}"/>`;
  s += `<circle cx="-52" cy="30" r="13" fill="${ck}" opacity="0.75"/><circle cx="52" cy="30" r="13" fill="${ck}" opacity="0.75"/>`;
  s += chEyes(0, 6, 32, t, ey, look, seed);
  s += mo === 'wavy' ? `<path d="M -18 44 q 6 -9 12 0 t 12 0 t 12 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>` : chMouth(0, 40, t, mo, 0);
  if (glasses) s += `<circle cx="-32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><circle cx="32" cy="6" r="25" fill="none" stroke="${CH.line}" stroke-width="5"/><path d="M -7 4 L 7 4" stroke="${CH.line}" stroke-width="5"/>`;
  return s + `</g>`;
}
// かお＋からだ（かおの まん中が 0,0）
function person(t, o = {}) {
  const r = o.r || 40, shirt = o.shirt || '#7fa3c9';
  return `<rect x="${-r * 0.85}" y="${r * 0.8}" width="${r * 1.7}" height="${r * 1.7}" rx="${r * 0.6}" fill="${shirt}"/>` + pface(t, o);
}
// おれ線の道具
const polyLen = P => P.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function polyAt(P, s) {
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= L || i === P.length - 2) { const k = clamp(s / (L || 1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
    s -= L;
  }
  return P[P.length - 1];
}
// ふるえの しるし（だいだいの ぎざぎざ）
const zig = (x, y, s, r, col = SN.vib, o = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${s})" d="M -30 0 l 10 -14 l 10 14 l 10 -14 l 10 14 l 10 -14 l 10 14" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(o)}"/>`;
// 音の 波（(x,y) から 向き a（度）へ ひろがる 弧）
function waves(x, y, a, t, { o = 1, n = 3, r0 = 40, dr = 34, col = SN.vib, w = 9, spread = 34 } = {}) {
  if (o <= 0.01) return '';
  let s = '';
  for (let i = 0; i < n; i++) {
    const u = (t * 1.2 + i / n) % 1, r = r0 + (i + u) * dr, a0 = (a - spread) * Math.PI / 180, a1 = (a + spread) * Math.PI / 180;
    s += `<path d="M ${(x + Math.cos(a0) * r).toFixed(1)} ${(y + Math.sin(a0) * r).toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(x + Math.cos(a1) * r).toFixed(1)} ${(y + Math.sin(a1) * r).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${(o * (1 - (i + u) / n) * 0.95).toFixed(2)}"/>`;
  }
  return s;
}
const zzz = (x, y, t, o = 1, col = '#cfe0f5', s = 1) => o <= 0.01 ? '' : [0, 1, 2].map(i => { const u = (t * 0.4 + i / 3) % 1; return `<text x="${(x + u * 60 * s + Math.sin(u * 6 + i) * 8).toFixed(1)}" y="${(y - u * 90 * s).toFixed(1)}" font-size="${((30 + u * 34) * s).toFixed(1)}" font-weight="900" fill="${col}" opacity="${(o * Math.sin(Math.PI * u)).toFixed(2)}">Z</text>`; }).join('');

// ---------- 頭（左むきの 横顔。まん中あたりが 0,0、はば 580・たかさ 780 くらい）----------
const HEAD_D = `M -40 380 L -52 212 Q -150 214 -222 168 Q -242 124 -246 98 Q -232 84 -236 72 Q -252 62 -248 46 Q -238 30 -244 18 Q -294 2 -290 -14 Q -252 -50 -238 -72 Q -244 -200 -150 -312 Q -20 -402 130 -342 Q 282 -262 264 -90 Q 252 0 206 64 L 196 380 Z`;
const hairD = kid => kid
  ? `M -240 -110 Q -250 -330 -110 -384 Q -40 -430 20 -392 Q 180 -400 262 -250 Q 300 -150 270 -40 Q 262 -140 200 -190 Q 100 -150 0 -230 Q -80 -160 -170 -210 Q -220 -180 -240 -110 Z`
  : `M -240 -130 Q -248 -320 -120 -372 Q 40 -430 210 -330 Q 306 -240 270 -60 Q 250 -150 190 -200 Q 60 -290 -110 -250 Q -200 -220 -240 -130 Z`;
// 横顔の 目（open | closed）
const sideEye = (mode, t) => mode === 'closed'
  ? `<path d="M -212 -100 Q -190 -86 -166 -100" fill="none" stroke="${CH.line}" stroke-width="9" stroke-linecap="round"/>`
  : `<ellipse cx="-190" cy="-104" rx="16" ry="${[1.3, 3.9, 6.6].some(b => (t % 8) > b && (t % 8) < b + 0.13) ? 3 : 21}" fill="${CH.line}"/><circle cx="-194" cy="-112" r="6" fill="#fff"/>`;
// 中を 見せない 横顔（ねて いる 人に 使う）。mouth: 0〜1（口の あき）
function headSide(t, { eye = 'closed', mouth = 0, kid = false } = {}) {
  let s = `<path d="${HEAD_D}" fill="${SN.skin}" stroke="${SN.skinLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="${hairD(kid)}" fill="${kid ? SN.hair : SN.hairDad}"/>`;
  s += `<ellipse cx="60" cy="-70" rx="34" ry="46" fill="${SN.skin}" stroke="${SN.skinLn}" stroke-width="6"/><path d="M 48 -84 Q 74 -76 60 -48" fill="none" stroke="${SN.skinLn}" stroke-width="6" stroke-linecap="round"/>`;
  s += sideEye(eye, t) + `<circle cx="-150" cy="-10" r="26" fill="${SN.cheek || '#f2a99a'}" opacity="0.6"/>`;
  s += mouth > 0.05 ? `<ellipse cx="-226" cy="76" rx="${16 + 6 * mouth}" ry="${8 + 20 * mouth}" fill="#8e3b33"/>` : `<path d="M -240 72 Q -214 82 -196 70" fill="none" stroke="${CH.line}" stroke-width="7" stroke-linecap="round"/>`;
  return s;
}
// 中を 見せた 頭（だんめん）
//   relax: のどの ゆるみ（0 おきて いる 〜 1 ねむって いる）。vib: ふるえ（0〜1）。tons: へんとう・アデノイドの 大きさ（0 で かかない）
//   flow: 空気の つぶ（0〜1 の こさ）、speed: つぶの はやさ。eye: 'open' | 'closed'。kid: 子ども
function headCut(t, { relax = 0, vib = 0, tons = 0, flow = 0, speed = 0.22, eye = 'open', kid = false, hiSoft = 0, hiAir = 0 } = {}) {
  const dx = 50 * relax, back = 66 + dx, mid = (back + 142) / 2;
  let s = `<path d="${HEAD_D}" fill="${SN.skin}" stroke="${SN.skinLn}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="${hairD(kid)}" fill="${kid ? SN.hair : SN.hairDad}"/>`;
  s += sideEye(eye, t) + `<circle cx="-150" cy="-150" r="0"/>`;
  // 空気の 通り道
  const AIR = `M -262 10 Q -210 -52 -110 -52 L 96 -52 Q 142 -52 142 -6 L 142 380 L 78 380 L 78 204 L -190 204 Q -226 150 -232 96 L -236 66 L -200 40 L 40 40 L 40 12 L -180 12 Q -232 12 -262 10 Z`;
  s += `<path d="${AIR}" fill="${SN.air}" stroke="${SN.airDk}" stroke-width="5" stroke-linejoin="round"/>`;
  if (hiAir > 0) s += `<rect x="${back}" y="70" width="${142 - back}" height="130" fill="${C.yellow}" opacity="${0.55 * hiAir}"/>`;
  // へんとう・アデノイド
  if (tons > 0) {
    s += `<ellipse cx="124" cy="-26" rx="${15 * tons}" ry="${22 * tons}" fill="${SN.tons}" stroke="${SN.tonsDk}" stroke-width="4"/>`;
    s += `<ellipse cx="${back + 14 * tons}" cy="124" rx="${15 * tons}" ry="${30 * tons}" fill="${SN.tons}" stroke="${SN.tonsDk}" stroke-width="4"/>`;
  }
  // 舌
  s += `<g transform="translate(${dx.toFixed(1)} 0) rotate(${(relax * 3).toFixed(2)} -100 204)"><path d="M -200 204 Q -214 80 -150 62 Q -60 40 14 58 Q 66 74 66 130 Q 66 196 30 204 Z" fill="${SN.tongue}" stroke="${SN.tongueDk}" stroke-width="5" stroke-linejoin="round"/></g>`;
  // 上あご（かたい ところ）と 歯
  s += `<rect x="-196" y="12" width="238" height="28" rx="10" fill="${SN.bone}" stroke="${SN.boneDk}" stroke-width="4"/><rect x="-214" y="38" width="16" height="24" rx="5" fill="#fff" stroke="${SN.boneDk}" stroke-width="3"/>`;
  // やわらかい ところ（のどちんこ）
  const ang = lerp(42, 18, relax) + Math.sin(t * 38) * 7 * vib, len = lerp(1, 1.2, relax);
  if (hiSoft > 0) s += `<g transform="translate(40 26) rotate(${ang.toFixed(2)}) scale(${len} 1)"><path d="M 0 -14 L 50 -12 Q 72 -10 72 2 Q 72 14 54 12 L 0 14 Z" fill="none" stroke="${C.yellow}" stroke-width="22" stroke-linejoin="round" opacity="${0.7 * hiSoft}"/></g>`;
  s += `<g transform="translate(40 26) rotate(${ang.toFixed(2)}) scale(${len} 1)"><path d="M 0 -14 L 50 -12 Q 72 -10 72 2 Q 72 14 54 12 L 0 14 Z" fill="${SN.soft}" stroke="${SN.softDk}" stroke-width="4" stroke-linejoin="round"/></g>`;
  // 空気の ながれ（鼻 → のど）
  if (flow > 0.01) {
    const P = [[-262, -4], [-150, -24], [60, -22], [118, -14], [(mid + 122) / 2, 56], [mid, 130], [110, 240], [110, 380]], Ln = polyLen(P);
    for (let i = 0; i < 9; i++) { const u = (t * speed + i / 9) % 1, [x, y] = polyAt(P, u * Ln); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${SN.flow}" opacity="${(flow * Math.min(1, u * 8, (1 - u) * 8) * 0.9).toFixed(2)}"/>`; }
  }
  if (vib > 0.01) {
    const a = ang * Math.PI / 180, tx = 40 + Math.cos(a) * 66 * len, ty = 26 + Math.sin(a) * 66 * len;
    [[-34, -20, -50], [26, -34, 20], [-10, 40, 110]].forEach(([ox, oy, r], i) => { s += zig(tx + ox, ty + oy, 0.5, r + Math.sin(t * 30 + i) * 10, SN.vib, vib * (0.6 + 0.4 * Math.sin(t * 20 + i * 2))); });
  }
  return s;
}
// だんめんの 中の 点（画面の 上）。p: [x, y]（頭の 中の 座標）
const hp = (OX, OY, S, p) => [OX + p[0] * S, OY + p[1] * S];

// ---------- ふとんで ねて いる 人（まくらが 左、足が 右）。x: まくらの 左はし、FY: しきぶとんの 上 ----------
// mode: 'back'（あおむけ・横顔が 上むき）| 'side'（よこむき・顔が こちら）。breath: 0〜1。mouth: 口の あき
function sleeper(t, x, FY, { mode = 'back', s = 0.3, len = 620, breath = 0, mouth = 0, kid = false, night = false } = {}) {
  const hr = 265 * s, b = breath * 12;
  let o = `<rect x="${x - 30}" y="${FY}" width="${len + 60}" height="40" rx="16" fill="${SN.futon}" stroke="${SN.futonDk}" stroke-width="4"/>`;
  o += `<rect x="${x}" y="${FY - 36}" width="${hr * 2 + 40}" height="44" rx="20" fill="${SN.pillow}" stroke="${SN.futonDk}" stroke-width="4"/>`;
  const hx = x + hr + 20;
  if (mode === 'back') o += `<g transform="translate(${hx} ${FY - 30 - hr + 12}) scale(${-s} ${s}) rotate(90)">${headSide(t, { eye: 'closed', mouth, kid })}</g>`;
  else o += `<g transform="translate(${hx} ${FY - 30 - hr * 0.9 + 12}) rotate(-90)">${pface(t, { r: hr * 0.9, hair: 'short', hairCol: kid ? SN.hair : SN.hairDad, eyes: 'closed', mouth: mouth > 0.3 ? 'o' : 'smile', seed: 3 })}</g>`;
  const bx = hx + hr * 0.95, top = FY - hr * (mode === 'back' ? 1.25 : 1.5) - b;
  o += `<path d="M ${bx} ${FY + 6} Q ${bx} ${top} ${bx + 110} ${top} L ${x + len - 150} ${top + 26} Q ${x + len + 10} ${top + 40} ${x + len + 16} ${FY + 6} Z" fill="${SN.blanket}" stroke="${SN.blanketDk}" stroke-width="4" stroke-linejoin="round"/>`;
  o += `<path d="M ${bx + 6} ${FY - 26} Q ${bx + 30} ${top + 34} ${bx + 120} ${top + 30}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity="0.5"/>`;
  return o;
}
// テニスボール
const tennisBall = (r = 40) => `<circle r="${r}" fill="#d8e84a" stroke="#a9b82a" stroke-width="5"/><path d="M ${-r * 0.75} ${-r * 0.6} Q ${-r * 0.1} 0 ${-r * 0.75} ${r * 0.6} M ${r * 0.75} ${-r * 0.6} Q ${r * 0.1} 0 ${r * 0.75} ${r * 0.6}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

// 予想の 3つ（正解は 2番）
const OPTS = [['①', 'はなの あなが、なって いる'], ['②', 'のどの やわらかい ところが、ふるえて いる'], ['③', 'おなかが、なって いる']];

// 夜の へや
function roomNight(FY) {
  let s = `<rect width="1920" height="1080" fill="${SN.night}"/>`;
  s += `<rect x="1380" y="130" width="380" height="330" rx="14" fill="#101a2e" stroke="#5a6a88" stroke-width="14"/><line x1="1570" y1="130" x2="1570" y2="460" stroke="#5a6a88" stroke-width="8"/><line x1="1380" y1="295" x2="1760" y2="295" stroke="#5a6a88" stroke-width="8"/>`;
  s += `<path transform="translate(1660 214) scale(0.8)" d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="${C.yellow}"/>` + [[1440, 190], [1500, 380], [1620, 400], [1470, 270], [1610, 180]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 2) * 2}" fill="#fff" opacity="0.8"/>`).join('');
  s += `<rect x="0" y="${FY + 40}" width="1920" height="${1080 - FY - 40}" fill="#39445c"/><rect x="0" y="${FY + 40}" width="1920" height="8" fill="#2c3650"/>`;
  return s;
}

// 1. つかみ：夜、お父さんが ねむると「グーッ、ガーッ」。おきて いる ときは 出ないのに
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const FY = 700;
    let out = roomNight(FY) + topBadge(true);
    const on = prog(t, cue(1) - 0.3, 0.6), ph = t * 1.5, breath = 0.5 + 0.5 * Math.sin(ph);
    out += sleeper(t, 330, FY, { mode: 'back', s: 0.34, len: 720, breath, mouth: on * (0.45 + 0.55 * breath) });
    out += zzz(500, 470, t, 1 - on);
    out += waves(468, 512, -62, t, { o: on, n: 3, r0: 30, dr: 30 });
    const loud = on * (0.5 + 0.5 * Math.sin(ph));
    out += burst(720, 330, 'グーッ', t, cue(1) + 0.5, { col: SN.vibDk, size: 72, shake: 3 * loud, fill: SN.vibLt });
    out += burst(1040, 240, 'ガーッ', t, cue(1) + 1.8, { col: SN.vibDk, size: 80, shake: 4 * loud, fill: SN.vibLt });
    out += kidShow('B', t, 1680, 832, { s: 0.5, start: cue(1) + 1.6, n: 1, bubble: false, eyes: 'wide', mouth: 'o', look: [-8, 0] });
    out += kidShow('S', t, 1500, 832, { s: 0.5, start: cue(1) + 1.2, n: 0, look: [-8, 0] });
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 220);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ねて いる とき、</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${SN.vibDk}">いびき</tspan>を かくの？</text>`, { x: 960, y: 550, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const ic = sleeper(t, -230, 60, { mode: 'back', s: 0.22, len: 440, breath, mouth: 0.8 }) + waves(-142, -64, -62, t, { n: 2, r0: 22, dr: 22, w: 7 }) + g(text(0, 0, 'グーッ', { size: 56, w: 900, fill: SN.vibDk }), { x: 60, y: -150, r: -6 });
      out += pop(ic, t, t0 + 1.8, 960, 880);
    }
    return out;
  },
});

// 2. 予想（正解は 2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'いびきの おとは、どこから でて いる？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 48)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(g(headSide(t, { eye: 'closed', mouth: 0.6 + 0.4 * Math.sin(t * 1.5) }), { s: 0.26 }) + waves(-66, 20, 160, t, { n: 2, r0: 24, dr: 24, w: 7 }) + text(110, -120, '？', { size: 100, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1690, 400);
    out += kidShow('S', t, 1740, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 640, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. おきて いる ときの のど：空気の 通り道・舌・のどちんこの ある やわらかい ところ。通り道は 広い
SCENES.push({
  id: 'throat',
  draw(t) {
    let out = paperBg() + topBadge();
    const OX = 700, OY = 490, S = 0.86, P = p => hp(OX, OY, S, p);
    const hiS = win(t, cue(1) + 0.4, cue(3) - 0.2, 0.3), hiA = prog(t, cue(3) + 0.3, 0.4);
    out += g(headCut(t, { flow: prog(t, cue(0) + 0.3, 0.5), eye: 'open', hiSoft: hiS, hiAir: hiA }), { x: OX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
    // 空気
    const aO = win(t, cue(0) + 0.8, cue(1) - 0.2, 0.3), ax = Math.sin(t * 4) * 8;
    out += g(arrow2(250 + ax, P([0, -2])[1], 440 + ax, P([0, -2])[1], SN.flow, 14) + arrow2(270 + ax, P([0, 72])[1], 462 + ax, P([0, 72])[1], SN.flow, 14), { o: aO });
    out += lab(170, 524, 'くうき', aO, { col: SN.flow, size: 46 });
    out += tag(P([110, 270])[0], P([110, 270])[1], 1190, 720, 'のど', win(t, cue(0) + 3.0, cue(1) - 0.2, 0.3), { col: SN.airDk, size: 46 });
    // 舌・やわらかい ところ
    const lO = st => win(t, st, cue(3) - 0.2, 0.3);
    out += tag(P([-80, 130])[0], P([-80, 130])[1], 260, 760, 'した', lO(cue(1) + 0.8), { col: SN.tongueDk, size: 46 });
    out += tag(P([70, 52])[0], P([70, 52])[1], 1260, 300, 'やわらかい ところ', lO(cue(1) + 2.4), { col: SN.softDk, size: 44 });
    out += tag(P([90, 72])[0], P([90, 72])[1], 1230, 410, 'のどちんこ', lO(cue(1) + 3.8), { col: SN.softDk, size: 44 });
    out += kidShow('K', t, 1600, 840, { s: 0.8, start: cue(1) + 3.0, n: 0, end: cue(3) + 0.2 });
    // 広い 通り道
    if (hiA > 0) {
      const a = P([70, 135]), b = P([138, 135]);
      out += g(arrow2(a[0] + 26, a[1], a[0], a[1], SN.vibDk, 8) + arrow2(b[0] - 26, b[1], b[0], b[1], SN.vibDk, 8), { o: hiA });
      out += tag(P([104, 170])[0], P([104, 170])[1], 1260, 620, 'ひろい とおりみち', hiA, { col: SN.airDk, size: 46 });
    }
    out += pop(g(text(0, 0, 'すー', { size: 60, w: 900, fill: SN.flow }), {}), t, cue(4) + 0.4, 300, 420);
    out += lab(1260, 330, 'おおきな おとは でない', prog(t, cue(4) + 1.0, 0.4), { col: C.accent, size: 44 });
    return out;
  },
});

// 4. ねむると：きんにくが ゆるむ → 舌が おくへ 下がる → 通り道が せまく なる
SCENES.push({
  id: 'asleep',
  draw(t) {
    let out = paperBg() + topBadge();
    const S = 0.7, AX = 470, BX = 1400, OY = 484;
    const relax = eio(prog(t, cue(1) + 0.4, 2.4)), hiA = prog(t, cue(1) + 3.0, 0.4);
    out += g(headCut(t, { flow: 1, eye: 'open', hiAir: hiA }), { x: AX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
    out += g(headCut(t, { flow: 1, relax, eye: t > cue(0) + 0.5 ? 'closed' : 'open', hiAir: hiA }), { x: BX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
    out += lab(AX, 150, 'おきて いる', prog(t, 0.3, 0.4), { size: 46 }) + lab(BX, 150, 'ねむって いる', prog(t, 0.5, 0.4), { size: 46, col: C.blueUi });
    out += zzz(BX - 250, 300, t, prog(t, cue(0) + 0.6, 0.4), C.blueUi, 1.1);
    out += burst(930, 330, 'のどが ゆるむ', t, cue(0) + 1.6, { col: SN.softDk, size: 46 });
    // 舌が 下がる
    const tO = win(t, cue(1) + 0.3, cue(1) + 3.4, 0.3), tp = hp(BX, OY, S, [-110 + 50 * relax, 130]);
    out += g(arrow2(tp[0], tp[1], tp[0] + 90, tp[1], SN.softDk, 12), { o: tO });
    out += burst(930, 520, 'したが さがる', t, cue(1) + 0.8, { col: SN.softDk, size: 46 });
    const a = hp(AX, OY, S, [104, 190]), b = hp(BX, OY, S, [129, 190]);
    out += tag(a[0], a[1], AX + 60, 792, 'ひろい', hiA, { col: SN.airDk, size: 44 });
    out += tag(b[0], b[1], BX + 60, 792, 'せまい', hiA, { col: SN.vibDk, size: 44 });
    return out;
  },
});

// 5. ブルブル：せまいほど 空気の いきおいが 強い → やわらかい ところが ふるえる → いびきの 音
SCENES.push({
  id: 'vibrate',
  draw(t) {
    let out = paperBg() + topBadge();
    const OX = 660, OY = 490, S = 0.86, P = p => hp(OX, OY, S, p);
    const vib = prog(t, cue(1) + 0.2, 0.5), snd = prog(t, cue(2) - 0.1, 0.5);
    out += g(headCut(t, { relax: 1, flow: 1, speed: 0.3, vib, eye: 'closed', hiAir: win(t, cue(0) + 0.4, cue(1), 0.3) }), { x: OX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
    // いきおい
    const fO = prog(t, cue(0) + 0.8, 0.4);
    if (fO > 0) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1, p = P([126 + (i - 1) * 9, 90 + u * 110]); out += `<line x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="${p[1] + 30}" stroke="${SN.flow}" stroke-width="6" stroke-linecap="round" opacity="${(fO * Math.sin(Math.PI * u)).toFixed(2)}"/>`; }
    out += tag(P([129, 150])[0], P([129, 150])[1], 1280, 770, 'せまい → いきおいが つよい', win(t, cue(0) + 1.0, cue(2) - 0.3, 0.3), { col: SN.flow, size: 42 });
    // ホースの たとえ
    const hO = win(t, cue(0) + 2.2, cue(2) - 0.3, 0.4);
    if (hO > 0) {
      let h = card(760, 400);
      [[-90, 0, 'ひろい くち'], [90, 1, 'ほそい くち']].forEach(([y, nar, s]) => {
        h += `<path d="M -340 ${y} L -120 ${y}" stroke="#5f9e86" stroke-width="44" stroke-linecap="round"/><path d="M -120 ${y - 22} L -60 ${y - (nar ? 8 : 22)} L -60 ${y + (nar ? 8 : 22)} L -120 ${y + 22} Z" fill="#c9a23a"/>`;
        const reach = nar ? 330 : 150;
        for (let i = 0; i < 6; i++) { const u = (t * (nar ? 1.5 : 0.8) + i / 6) % 1, x = -56 + u * reach, yy = y + u * u * (nar ? 40 : 86); h += `<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${nar ? 8 : 11}" fill="${SN.flow}" opacity="${(1 - u * 0.5).toFixed(2)}"/>`; }
        h += text(-330, y - 52, s, { size: 34, w: 900, anchor: 'start', fill: nar ? SN.vibDk : C.muted });
      });
      h += text(190, 60, 'びゅーっ', { size: 44, w: 900, fill: SN.flow });
      out += g(h, { x: 1430, y: 360, o: hO, s: lerp(0.95, 1, eo(hO)) });
    }
    out += burst(1060, 650, 'ブルブル', t, cue(1) + 0.6, { col: SN.vibDk, size: 60, shake: 4, fill: SN.vibLt, end: cue(2) + 0.2 });
    // いびきの 音
    const m = P([-250, 72]), n = P([-286, -4]);
    out += waves(m[0], m[1], 180, t, { o: snd, n: 3, r0: 34, dr: 40, w: 11 }) + waves(n[0], n[1], 200, t + 0.3, { o: snd * 0.8, n: 2, r0: 26, dr: 30, w: 8 });
    out += burst(210, 350, 'グーッ', t, cue(2) + 0.4, { col: SN.vibDk, size: 72, shake: 3, fill: SN.vibLt });
    out += lab(1400, 420, 'ふるえ ＝ いびきの おと', prog(t, cue(2) + 1.4, 0.4), { col: SN.vibDk, size: 50 });
    return out;
  },
});

// 6. あおむけと よこむき：あおむけで 大きく なりやすい。よこむきで しずかに なる ことも。テニスボールの くふう
SCENES.push({
  id: 'position',
  draw(t) {
    let out = paperBg() + topBadge();
    const FY = 660, ph = t * 1.5, breath = 0.5 + 0.5 * Math.sin(ph);
    // あおむけ
    out += g(sleeper(t, 110, FY, { mode: 'back', s: 0.3, len: 600, breath, mouth: 0.5 + 0.5 * breath }), { o: prog(t, 0.1, 0.4) });
    out += lab(410, 770, 'あおむけ', prog(t, cue(0) + 0.4, 0.4), { size: 46 });
    out += waves(232, 494, -62, t, { o: prog(t, cue(0) + 0.8, 0.4), n: 3, r0: 26, dr: 28 });
    out += burst(700, 360, 'ガーッ', t, cue(0) + 1.2, { col: SN.vibDk, size: 72, shake: 4 * breath, fill: SN.vibLt });
    // ルーペ：舌が 後ろへ たおれる
    const lk = prog(t, cue(1) - 0.2, 0.5);
    if (lk > 0) {
      const LX = 330, LY = 300, LR = 168;
      out += `<line x1="230" y1="${FY - 150}" x2="${LX - 40}" y2="${LY + LR - 6}" stroke="${C.blueUi}" stroke-width="6" stroke-dasharray="6 12" stroke-linecap="round" opacity="${lk}"/>`;
      let L = `<clipPath id="pzc"><circle r="${LR - 6}"/></clipPath><circle r="${LR}" fill="#fff" stroke="${C.blueUi}" stroke-width="12"/><g clip-path="url(#pzc)"><g transform="translate(10 96) scale(-0.5 0.5) rotate(90)">${headCut(t, { relax: 1, vib: 1, flow: 1, speed: 0.3, eye: 'closed' })}</g></g>`;
      const ay = Math.sin(t * 4) * 6;
      L += arrow2(-20, -60 + ay, -20, 10 + ay, SN.softDk, 12);
      out += g(L, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: lk });
      out += tag(LX + 60, LY - 30, 800, 190, 'したが うしろへ たおれる', prog(t, cue(1) + 1.0, 0.4), { col: SN.softDk, size: 40 });
    }
    // よこむき
    const sO = prog(t, cue(2) - 0.3, 0.4);
    out += g(sleeper(t, 1270, FY, { mode: 'side', s: 0.3, len: 560, breath }), { o: sO });
    out += lab(1560, 770, 'よこむき', prog(t, cue(2) + 0.3, 0.4), { size: 46, col: C.blueUi });
    out += burst(1700, 472, 'すー…', t, cue(2) + 1.0, { col: C.blueUi, size: 44 });
    out += kidShow('B', t, 960, 816, { s: 0.5, start: cue(2) + 1.2, n: 0, bubble: false });
    out += talkBubble('B', 950, 505, 960, 816 - 382 * 0.5, 40);
    // テニスボール
    const tO = prog(t, cue(4) + 0.6, 0.4);
    if (tO > 0) {
      let c = card(560, 300);
      c += `<path d="M -220 -100 L -150 -120 Q -110 -90 -70 -120 L 0 -100 L -24 -40 L -50 -52 L -50 110 L -170 110 L -170 -52 L -196 -40 Z" fill="${SN.blanket}" stroke="${SN.blanketDk}" stroke-width="5" stroke-linejoin="round"/>`;
      c += [-130, -90].map(x => `<line x1="${x}" y1="-70" x2="${x}" y2="100" stroke="#fff" stroke-width="5" opacity="0.5"/>`).join('');
      c += g(tennisBall(34), { x: -110, y: 10 }) + `<path d="M -150 -14 l 10 8 M -70 -14 l -10 8 M -150 36 l 10 -8 M -70 36 l -10 -8" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>`;
      c += text(20, -40, 'パジャマの せなかに', { size: 34, w: 900, anchor: 'start' }) + text(20, 14, 'テニスボール', { size: 40, w: 900, anchor: 'start', fill: C.accent }) + text(20, 70, 'あおむけに なりにくい', { size: 30, w: 900, anchor: 'start', fill: C.muted });
      out += g(c, { x: 1540, y: 270, o: tO, s: lerp(0.95, 1, eo(tO)) });
    }
    return out;
  },
});

// 7. 子どもの いびき：へんとうと アデノイドは 2〜6さいで いちばん 大きい。かぜの 鼻づまり
SCENES.push({
  id: 'kids',
  draw(t) {
    let out = paperBg() + topBadge();
    const mv = eio(prog(t, cue(1) - 0.5, 0.7)), OX = lerp(960, 1340, mv), OY = lerp(500, 480, mv), S = lerp(0.8, 0.72, mv), P = p => hp(OX, OY, S, p);
    const tk = prog(t, cue(1) + 0.3, 0.5), T = lerp(0.6, 1.35, eio(prog(t, cue(3) + 0.4, 2.6))), tons = tk * T;
    const nar = prog(t, cue(4) + 0.3, 0.5);
    out += g(headCut(t, { relax: 0.55, flow: 1, eye: 'closed', kid: true, tons, vib: nar * 0.9, hiAir: nar }), { x: OX, y: OY, s: S, o: prog(t, 0.1, 0.4) });
    out += zzz(P([-320, -160])[0], P([-320, -160])[1], t, 1 - nar, C.blueUi, 1);
    out += burst(520, 330, 'グー…', t, cue(0) + 1.0, { col: SN.vibDk, size: 56, fill: SN.vibLt, end: cue(1) - 0.4 });
    out += waves(P([-250, 72])[0], P([-250, 72])[1], 180, t, { o: win(t, cue(0) + 0.8, cue(1) - 0.4, 0.3), n: 2, r0: 28, dr: 30 });
    // 口を あけた ところ（前から）
    const cold = prog(t, cue(5) - 0.3, 0.4), mO = prog(t, cue(1) + 0.2, 0.4) * (1 - cold);
    if (mO > 0) {
      let m = card(600, 540) + text(0, -222, 'くちを あけると', { size: 38, w: 900, fill: C.muted });
      m += `<ellipse cx="0" cy="30" rx="216" ry="186" fill="${SN.soft}" stroke="${SN.softDk}" stroke-width="6"/><ellipse cx="0" cy="30" rx="176" ry="146" fill="#7a2f3a"/>`;
      m += `<path d="M -150 -44 Q 0 -110 150 -44 L 140 -20 Q 0 -80 -140 -20 Z" fill="#fff" stroke="${SN.boneDk}" stroke-width="3"/>`;
      m += `<path d="M -22 -74 Q 0 -80 22 -74 L 14 6 Q 0 34 -14 6 Z" fill="${SN.soft}" stroke="${SN.softDk}" stroke-width="5" stroke-linejoin="round"/>`;
      [-1, 1].forEach(sd => { m += `<ellipse cx="${sd * (118 - 8 * T)}" cy="34" rx="${30 * T}" ry="${50 * T}" fill="${SN.tons}" stroke="${SN.tonsDk}" stroke-width="5"/>`; });
      m += `<path d="M -150 110 Q 0 60 150 110 Q 110 178 0 178 Q -110 178 -150 110 Z" fill="${SN.tongue}" stroke="${SN.tongueDk}" stroke-width="5"/>`;
      out += g(m, { x: 430, y: 490, o: mO, s: lerp(0.95, 1, eo(prog(t, cue(1) + 0.2, 0.4))) });
      const lo = win(t, cue(1) + 2.6, cue(5) - 0.3, 0.3);
      out += tag(430 - 118, 524, 250, 180, 'へんとう', lo, { col: SN.tonsDk, size: 46 }) + (lo > 0 ? `<line x1="${430 + 118}" y1="524" x2="330" y2="208" stroke="${SN.tonsDk}" stroke-width="5" stroke-linecap="round" opacity="${lo}"/><circle cx="${430 + 118}" cy="524" r="9" fill="${SN.tonsDk}" opacity="${lo}"/>` : '');
    }
    // 頭の 中の ラベル
    out += tag(P([124, -26])[0], P([124, -26])[1], 1690, 250, 'アデノイド', win(t, cue(1) + 5.0, cue(4) - 0.2, 0.3), { col: SN.tonsDk, size: 44 });
    out += tag(P([110, 124])[0], P([110, 124])[1], 1700, 700, 'へんとう', win(t, cue(1) + 3.6, cue(4) - 0.2, 0.3), { col: SN.tonsDk, size: 44 });
    out += lab(900, 150, 'ばいきんを つかまえる かかり', win(t, cue(2) + 0.3, cue(3) - 0.1, 0.3), { col: SN.tonsDk, size: 42 });
    out += lab(900, 150, '2〜6さいごろに いちばん おおきい', win(t, cue(3) + 0.6, cue(5) - 0.3, 0.3), { col: SN.tonsDk, size: 44 });
    out += tag(P([134, 150])[0], P([134, 150])[1], 1620, 700, 'とおりみちが せまい', win(t, cue(4) + 0.8, cue(5) - 0.3, 0.3), { col: SN.vibDk, size: 40 });
    out += burst(905, 330, 'グー…', t, cue(4) + 2.4, { col: SN.vibDk, size: 54, fill: SN.vibLt, end: cue(5) - 0.2 });
    // かぜで 鼻が つまる
    if (cold > 0) {
      let c = card(600, 540) + text(0, -222, 'かぜの とき', { size: 38, w: 900, fill: C.muted });
      c += g(pface(t, { r: 150, hair: 'bob', eyes: 'closed', mouth: 'o', seed: 2 }), { y: -10 });
      c += `<ellipse cx="0" cy="32" rx="26" ry="18" fill="#e88a7c" opacity="0.85"/><path d="M -10 46 Q -14 ${70 + Math.sin(t * 3) * 6} -6 ${80 + Math.sin(t * 3) * 6} Q 2 ${70 + Math.sin(t * 3) * 6} -2 46 Z" fill="#bfe0f2" stroke="#7fb6d6" stroke-width="3"/>`;
      c += text(0, 212, 'はなが つまると いびきが でる', { size: 34, w: 900, fill: SN.vibDk });
      out += g(c, { x: 430, y: 490, o: cold, s: lerp(0.95, 1, eo(cold)) });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const s0 = OPTS[1][1], sz = fit(s0, 1000, 56, 900);
      let a = pop(card(1240, 170) + `<circle cx="-530" cy="0" r="50" fill="${C.accent}"/>` + text(-530, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(-452, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 430, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ねむると のどが ゆるむ', C.blueUi], ['とおりみちが せまく なる', SN.softDk], ['ブルブル ふるえる', SN.vibDk]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const items = [
        [okIcon(), 'あおむけと よこむきで、おとの ちがいを そっと きく', C.ink, cue(1)],
        [warnIcon(0.5), 'ねて いる ひとの くちや はなを ふさがない', C.red, cue(2)],
        [warnIcon(0.5), 'からだを おさない・むりに おこさない', C.red, cue(2) + 3.0],
        [okIcon(), 'かぜの ときだけの いびきは、しんぱいが すくない', C.accent, cue(3)],
        [warnIcon(0.5), 'いきが とまる ような ときは、おとなが おいしゃさんへ', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 310 + i * 100); });
      // 絵
      const PX = 1590, PYc = 490;
      let p = card(540, 560, { fill: '#fff' });
      const ph = (s, e) => win(t, s, e, 0.3), cap = (s, col = C.ink) => ctext(0, 226, s, { size: fit(s, 480, 40, 900), w: 900, fill: col });
      const br = 0.5 + 0.5 * Math.sin(t * 1.5);
      // ① あおむけと よこむきで 音を くらべる
      const p1 = ph(cue(1) - 0.2, cue(2) - 0.1);
      if (p1 > 0) {
        let q = sleeper(t, -220, -60, { mode: 'back', s: 0.2, len: 400, breath: br, mouth: 0.8 }) + g(text(0, 0, 'ガーッ', { size: 44, w: 900, fill: SN.vibDk }), { x: 60, y: -200 });
        q += sleeper(t, -220, 150, { mode: 'side', s: 0.2, len: 400, breath: br }) + g(text(0, 0, 'すー…', { size: 36, w: 900, fill: C.blueUi }), { x: 80, y: 30 });
        q += cap('そっと きいて くらべる');
        p += g(q, { o: p1 });
      }
      // ② 口や 鼻を ふさがない・体を おさない
      const p2 = ph(cue(2) - 0.1, cue(3) - 0.1);
      if (p2 > 0) {
        let q = sleeper(t, -220, 110, { mode: 'back', s: 0.26, len: 420, breath: br, mouth: 0.6 });
        const hx = -130 + Math.sin(t * 3) * 8;
        q += `<g transform="translate(${hx} -110) rotate(14)"><rect x="-26" y="-150" width="52" height="100" rx="24" fill="#7fa3c9"/>` + [-33, -11, 11, 33].map((x, i) => `<rect x="${x - 10}" y="${16 - (i === 0 || i === 3 ? 0 : -8)}" width="20" height="52" rx="10" fill="${SN.skin}" stroke="${SN.skinLn}" stroke-width="4"/>`).join('') + `<rect x="-46" y="-60" width="92" height="90" rx="30" fill="${SN.skin}" stroke="${SN.skinLn}" stroke-width="5"/><rect x="40" y="-40" width="22" height="50" rx="11" fill="${SN.skin}" stroke="${SN.skinLn}" stroke-width="4"/></g>`;
        q += g(cross(0, 0, 1.5), { x: -110, y: -70, o: prog(t, cue(2) + 1.2, 0.25), s: lerp(1.4, 1, eo(prog(t, cue(2) + 1.2, 0.3))) });
        q += cap('ふさがない・おさない', C.red);
        p += g(q, { o: p2 });
      }
      // ③ かぜの ときだけの いびきは 心配が 少ない
      const p3 = ph(cue(3) - 0.1, cue(4) - 0.1);
      if (p3 > 0) {
        let q = g(pface(t, { r: 120, hair: 'bob', eyes: 'closed', mouth: 'o', seed: 2 }), { y: -50 });
        q += `<ellipse cx="0" cy="-16" rx="22" ry="15" fill="#e88a7c" opacity="0.85"/><path d="M -8 -4 Q -12 18 -4 26 Q 4 18 0 -4 Z" fill="#bfe0f2" stroke="#7fb6d6" stroke-width="3"/>`;
        q += pop(g(okIcon(), { s: 1.8 }), t, cue(3) + 1.6, 180, -190);
        q += cap('かぜの ときだけなら', C.accent);
        p += g(q, { o: p3 });
      }
      // ④ 息が 止まる ような ときは 大人が お医者さんへ
      const p4 = prog(t, cue(4) - 0.1, 0.3);
      if (p4 > 0) {
        let q = g(`<rect x="-120" y="-60" width="240" height="170" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="7"/><path d="M -148 -54 L 0 -160 L 148 -54 Z" fill="${C.accent}" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/><path d="M 0 -20 L 0 70 M -45 25 L 45 25" stroke="${C.accent}" stroke-width="28"/>`, { y: -20 });
        q += cap('おとなが おいしゃさんに そうだん', C.red);
        p += g(q, { o: p4 });
      }
      b += pop(p, t, cue(1) + 0.3, PX, PYc);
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
    out += g(text(0, 0, 'くわしくは サイトの「どうして いびきを かくの？」へ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 1000, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
