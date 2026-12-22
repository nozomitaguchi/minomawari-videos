// みのまわり図鑑 動画「寝ているとき、どうして足が急に『つる』の？」
// show(sceneIndex, t) で、その場面の t 秒目の絵を描く。秒は cue() に合わせる（決め打ちにしない）。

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
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
const f2 = v => (Math.round(v * 100) / 100).toString();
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


const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
const boneP = (len, w, col = BB.bone, ed = BB.boneD) => {
  const r = w * 0.6, sw = Math.max(1.5, w * 0.13);
  const sh = st => [-1, 1].map(a => [-1, 1].map(b => `<circle cx="${f1(a * len / 2)}" cy="${f1(b * w * 0.4)}" r="${f1(r)}" ${st}/>`).join('')).join('') + `<rect x="${f1(-len / 2)}" y="${f1(-w / 2)}" width="${f1(len)}" height="${f1(w)}" ${st}/>`;
  return sh(`fill="${ed}" stroke="${ed}" stroke-width="${f1(sw * 2)}"`) + sh(`fill="${col}"`);
};

// ---------- この動画の色と絵 ----------
// 色の約束：きんにく＝ピンク（つって いる ときは あか）、ほね＝クリームいろ
const BB = { bone: '#fbf3e2', boneD: '#bfa878' };
const LC = { skin: '#f7d6c0', skinD: '#e3b79b', mus: '#ee9c8e', musD: '#c9584a', hot: '#e8412c', hotD: '#a8281a', sol: '#d3b0e0', solD: '#9a6fb0', ten: '#fffaf0', pj: '#7fa3c7', pjD: '#5f86ad', hair: '#4b3226' };
const softBg = () => `<rect width="1920" height="1080" fill="#f3efe6"/>`;
const AK = 430;  // ひざ から あしくび まで
// あしの さきの むき（ど）。c: つって ちぢむ 0→1、st: てで ひいて のばす 0→1
const footDeg = (c, st) => -72 + 34 * c - 40 * st;
function footPt(c, st, d) { const a = footDeg(c, st) * Math.PI / 180; return [AK + Math.cos(a) * d, Math.sin(a) * d]; }
const painEyes = (cx, cy, gap) => [-1, 1].map(s => `<path d="M ${cx + s * gap + s * 9} ${cy - 9} L ${cx + s * gap - s * 7} ${cy} L ${cx + s * gap + s * 9} ${cy + 9}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
// よこから みた あし（ねて いる むき。原点は ひざ、みぎが あしさき、ふくらはぎは した）
//   c: ちぢむ、st: のばす、xr: なかの きんにくと ほねを みせる、hot: あかく なる、two: ひらめきんも みせる
function legSide(t, { c = 0, st = 0, xr = 0, hot = 0, two = 0, shake = 0, glow = 0, thigh = 1 } = {}) {
  const fd = footDeg(c, st), jx = shake ? Math.sin(t * 43) * 3 * shake : 0, jy = shake ? Math.cos(t * 37) * 2 * shake : 0;
  const bul = 54 + 10 * c - 6 * st;
  let o = '';
  if (thigh) o += `<line x1="-330" y1="0" x2="0" y2="4" stroke="${LC.skin}" stroke-width="134" stroke-linecap="round"/><line x1="-330" y1="0" x2="-170" y2="2" stroke="${LC.pj}" stroke-width="146" stroke-linecap="round"/>`;
  o += `<line x1="0" y1="0" x2="${AK}" y2="0" stroke="${LC.skin}" stroke-width="92" stroke-linecap="round"/>`;
  o += `<ellipse cx="165" cy="30" rx="165" ry="${f1(bul)}" fill="${LC.skin}"/><circle cx="0" cy="2" r="64" fill="${LC.skin}"/>`;
  o += `<g transform="translate(${AK} 0) rotate(${f1(fd)})"><rect x="-52" y="-36" width="212" height="72" rx="36" fill="${LC.skin}"/></g>`;
  if (xr > 0) {
    const mc = mix(LC.mus, LC.hot, hot), md = mix(LC.musD, LC.hotD, hot);
    const hl = footPt(c, st, -40), x0 = 22, x1 = lerp(335, 232, c) + 14 * st, cy = 36, th = lerp(50, 70, c) - 8 * st, xm = (x0 + x1) / 2;
    let b = '';
    if (thigh) b += `<g transform="translate(-170 0)">${boneP(230, 30)}</g>`;
    b += `<g transform="translate(${AK / 2 + 4} -18)">${boneP(AK - 110, 24)}</g>`;
    b += `<g transform="translate(${AK} 0) rotate(${f1(fd)})"><g transform="translate(62 0)">${boneP(110, 18)}</g><circle cx="-30" cy="0" r="17" fill="${BB.bone}" stroke="${BB.boneD}" stroke-width="3"/></g>`;
    const ten = (w, col) => `<line x1="${f1(x1 - 8)}" y1="${cy}" x2="${f1(hl[0])}" y2="${f1(hl[1])}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
    b += ten(14, BB.boneD) + ten(8, LC.ten);
    if (two > 0) b += g(`<path d="M 70 ${cy - 8} Q 230 ${cy - 46} ${AK - 30} ${cy - 12} Q 250 ${cy + 44} 70 ${cy - 8} Z" fill="${LC.sol}" stroke="${LC.solD}" stroke-width="5" stroke-linejoin="round"/>`, { o: two });
    b += `<path d="M ${x0} ${cy} Q ${f1(xm)} ${f1(cy - th * 0.55)} ${f1(x1)} ${cy} Q ${f1(xm)} ${f1(cy + th * 1.5)} ${x0} ${cy} Z" fill="${mc}" stroke="${md}" stroke-width="6" stroke-linejoin="round"/>`;
    b += `<path d="M ${x0 + 34} ${cy + 4} Q ${f1(xm)} ${f1(cy + th * 0.5)} ${f1(x1 - 34)} ${cy + 4}" fill="none" stroke="${md}" stroke-width="4" stroke-linecap="round" opacity="0.55"/>`;
    o += g(b, { o: xr });
  }
  if (glow > 0) o += g(`<ellipse cx="165" cy="36" rx="200" ry="92" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="6 20" stroke-linecap="round"/>`, { o: glow });
  return `<g transform="translate(${f1(jx)} ${f1(jy)})">${o}</g>`;
}
// ゆかに すわって あしを のばす ひと（原点は ひざ）。lean: まえに かたむく ど、reach: てを あしさきへ 0→1
function sitter(t, { c = 0, st = 0, reach = 0, lean = 14, face = 'smile', xr = 0, hot = 0, shake = 0 } = {}) {
  const a = lean * Math.PI / 180, hip = [-318, -8], sh = [hip[0] + Math.sin(a) * 370, hip[1] - Math.cos(a) * 370], hd = [sh[0] + Math.sin(a) * 96 + 8, sh[1] - Math.cos(a) * 96];
  const toe = footPt(c, st, 150), hand = [lerp(-70, toe[0] - 6, reach), lerp(-74, toe[1] - 4, reach)], el = [(sh[0] + hand[0]) / 2, (sh[1] + hand[1]) / 2 - 34 + 20 * reach];
  let o = `<circle cx="${hip[0] - 6}" cy="${hip[1] + 14}" r="78" fill="${LC.pj}"/>`;
  o += legSide(t, { c, st, xr, hot, shake });
  o += pline([hip, sh], 124, '#f0b45a');
  o += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="72" fill="${LC.skin}"/>`;
  o += `<path d="M ${f1(hd[0] - 70)} ${f1(hd[1] + 10)} Q ${f1(hd[0] - 82)} ${f1(hd[1] - 74)} ${f1(hd[0])} ${f1(hd[1] - 76)} Q ${f1(hd[0] + 56)} ${f1(hd[1] - 74)} ${f1(hd[0] + 66)} ${f1(hd[1] - 30)} Q ${f1(hd[0] + 10)} ${f1(hd[1] - 52)} ${f1(hd[0] - 34)} ${f1(hd[1] - 20)} Q ${f1(hd[0] - 50)} ${f1(hd[1] - 6)} ${f1(hd[0] - 70)} ${f1(hd[1] + 10)} Z" fill="${LC.hair}"/>`;
  const ex = hd[0] + 22, ey = hd[1] + 4;
  o += face === 'pain' ? painEyes(ex, ey, 20) + chMouth(ex, ey + 30, t, 'open') : chEyes(ex, ey, 20, t, face === 'smile' ? 'smile' : 'open', [3, 0], 5) + chMouth(ex, ey + 30, t, 'smile');
  o += `<circle cx="${f1(hd[0] - 12)}" cy="${f1(hd[1] + 32)}" r="12" fill="${CH.cheek}" opacity="0.8"/>`;
  o += pline([sh, el, hand], 40, '#f0b45a') + `<circle cx="${f1(hand[0])}" cy="${f1(hand[1])}" r="26" fill="${LC.skin}" stroke="${LC.skinD}" stroke-width="4"/>`;
  return o;
}
const moonP = (r, bg) => `<circle r="${r}" fill="#ffe9a3"/><circle cx="${f1(r * 0.42)}" cy="${f1(-r * 0.3)}" r="${f1(r * 0.86)}" fill="${bg}"/>`;
const person = (col, hair = LC.hair) => `<path d="M -50 96 Q -50 10 0 10 Q 50 10 50 96 Z" fill="${col}"/><circle cy="-30" r="44" fill="${LC.skin}"/><path d="M -44 -34 Q -44 -78 0 -78 Q 44 -78 44 -34 Q 20 -56 0 -56 Q -20 -56 -44 -34 Z" fill="${hair}"/><circle cx="-15" cy="-26" r="5" fill="${CH.line}"/><circle cx="15" cy="-26" r="5" fill="${CH.line}"/><path d="M -10 -10 Q 0 -2 10 -10" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/>`;
// はしる ひと（みぎむき）
function runner(t) {
  const sw = Math.sin(t * 9) * 16;
  return pline([[-8, -40], [-44 - sw, 4], [-78 - sw, -8]], 18, '#4a5a6e') + pline([[-8, -40], [36 + sw, -6], [22 + sw, 50]], 18, '#4a5a6e') + pline([[4, -108], [-36 + sw, -84], [-54 + sw, -52]], 14, LC.skinD) +
    pline([[8, -118], [-8, -40]], 40, '#f0b45a') + pline([[4, -108], [42 - sw, -80], [66 - sw, -106]], 14, LC.skinD) + `<circle cx="20" cy="-158" r="32" fill="${LC.skin}"/><path d="M -12 -160 Q -10 -194 22 -192 Q 46 -190 50 -170 Q 24 -180 -12 -160 Z" fill="${LC.hair}"/><circle cx="32" cy="-156" r="4.5" fill="${CH.line}"/>`;
}
// うんどうの あと、ひとやすみ
function rester(t) {
  return pline([[-10, 30], [60, 30], [70, 84]], 18, '#4a5a6e') + pline([[-6, -56], [-10, 30]], 40, '#f0b45a') + pline([[-4, -46], [34, -8], [60, -30]], 14, LC.skinD) +
    `<circle cx="0" cy="-98" r="32" fill="${LC.skin}"/><path d="M -32 -100 Q -30 -134 2 -132 Q 30 -130 32 -106 Q 6 -118 -32 -100 Z" fill="${LC.hair}"/><circle cx="12" cy="-96" r="4.5" fill="${CH.line}"/>` +
    `<path d="M 48 -130 q 12 18 0 26 q -12 -8 0 -26 Z" fill="#8fc7e8" opacity="${f2(0.5 + 0.5 * Math.sin(t * 4))}"/><rect x="-70" y="84" width="170" height="12" rx="6" fill="#cfc6b2"/>`;
}
const cup = (lv, s = 1) => `<g transform="scale(${s})"><clipPath id="cupc${Math.round(lv * 100)}"><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z"/></clipPath><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="#fff"/><rect x="-60" y="${f1(72 - 142 * lv)}" width="120" height="150" fill="#8fc7e8" clip-path="url(#cupc${Math.round(lv * 100)})"/><path d="M -52 -70 L 52 -70 L 40 72 L -40 72 Z" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/></g>`;
const drop = (s = 1, col = '#8fc7e8') => `<path d="M 0 ${-34 * s} Q ${26 * s} ${4 * s} ${20 * s} ${18 * s} A ${20 * s} ${20 * s} 0 1 1 ${-20 * s} ${18 * s} Q ${-26 * s} ${4 * s} 0 ${-34 * s} Z" fill="${col}"/>`;
const tightMuscle = t => { const k = 1 + Math.sin(t * 14) * 0.02; return `<g transform="scale(${f2(k)} ${f2(2 - k)})"><path d="M -150 0 Q 0 -70 150 0 Q 0 70 -150 0 Z" fill="${LC.hot}" stroke="${LC.hotD}" stroke-width="6" stroke-linejoin="round"/><path d="M -100 6 Q 0 34 100 6" fill="none" stroke="${LC.hotD}" stroke-width="4" opacity="0.5"/></g>` + [-1, 1].map(s => [-1, 0, 1].map(i => `<line x1="${s * 172}" y1="${i * 26}" x2="${s * 204}" y2="${i * 40}" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/>`).join('')).join(''); };
const seesaw = t => { const a = -13 + Math.sin(t * 2.2) * 3; return `<path d="M 0 30 L 34 84 L -34 84 Z" fill="${C.ochre}"/><g transform="translate(0 28) rotate(${f1(a)})"><rect x="-170" y="-9" width="340" height="18" rx="9" fill="${C.ink}"/><circle cx="-118" cy="-48" r="40" fill="#f0b45a"/><circle cx="124" cy="-36" r="27" fill="#7fb7d9"/></g>`; };
const warmIcon = t => `<circle r="78" fill="#fde3d2" stroke="#e8805a" stroke-width="6"/>` + [-1, 0, 1].map(i => `<path d="M ${i * 34} 40 q -16 -20 0 -40 q 16 -20 0 -40" fill="none" stroke="#e8805a" stroke-width="9" stroke-linecap="round" transform="translate(0 ${f1(Math.sin(t * 3 + i) * 4)})"/>`).join('');
const coldIcon = () => { let s = `<circle r="78" fill="#dcecf7" stroke="#5a9fd0" stroke-width="6"/>`; for (let i = 0; i < 3; i++) s += `<g transform="rotate(${i * 60})"><line x1="-50" y1="0" x2="50" y2="0" stroke="#5a9fd0" stroke-width="9" stroke-linecap="round"/><path d="M 30 -14 L 42 0 L 30 14 M -30 -14 L -42 0 L -30 14" fill="none" stroke="#5a9fd0" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`; return s; };
const crossIcon = () => `<circle r="46" fill="#fff" stroke="${C.redUi}" stroke-width="6"/><rect x="-9" y="-28" width="18" height="56" rx="4" fill="${C.redUi}"/><rect x="-28" y="-9" width="56" height="18" rx="4" fill="${C.redUi}"/>`;
const OPTS = [['①', 'だらんと のびきって いる'], ['②', 'ぐっすり ねむって いる'], ['③', 'かってに ぎゅっと ちぢんで いる']];

// 1. つかみ：よる、ねて いると あしが ぎゅーっ
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const c1 = cue(1), c3 = cue(3), tc = cueF(1, 0.22), ck = prog(t, tc, 0.25), pain = prog(t, tc + 0.15, 0.3), FY = 790, HX = 700, HY = 560;
    let out = `<rect width="1920" height="1080" fill="${C.night}"/><rect y="${FY}" width="1920" height="${1080 - FY}" fill="#2b3650"/>`;
    // まど
    let w = `<rect x="-150" y="-130" width="300" height="260" rx="14" fill="#31456b" stroke="#5b6885" stroke-width="12"/>` + g(moonP(44, '#31456b'), { x: 62, y: -44 });
    [[-100, -80], [-60, 40], [-110, 90], [80, 70], [20, 100], [-20, -90]].forEach(([x, y], i) => { w += `<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity="${f2(0.5 + 0.4 * Math.sin(t * 2 + i * 1.7))}"/>`; });
    w += `<line x1="0" y1="-130" x2="0" y2="130" stroke="#5b6885" stroke-width="8"/><line x1="-150" y1="0" x2="150" y2="0" stroke="#5b6885" stroke-width="8"/>`;
    out += g(w, { x: 1590, y: 250, o: prog(t, 0.2, 0.3) });
    // ベッド
    let b = `<rect x="490" y="570" width="44" height="200" rx="14" fill="#8a6a4a"/><rect x="510" y="700" width="1240" height="52" rx="12" fill="#8a6a4a"/><rect x="540" y="752" width="30" height="40" fill="#6d5238"/><rect x="1690" y="752" width="30" height="40" fill="#6d5238"/>`;
    b += `<rect x="534" y="640" width="1196" height="72" rx="20" fill="#e9e2d0"/><ellipse cx="${HX - 10}" cy="628" rx="128" ry="40" fill="#fff"/>`;
    b += g(legSide(t, { c: ck, shake: pain * (t < c3 ? 1 : 0.4) }), { x: 1330, y: 588, s: 0.62 });
    // あたま
    b += `<circle cx="${HX}" cy="${HY}" r="76" fill="${LC.skin}"/><path d="M ${HX - 76} ${HY + 6} Q ${HX - 84} ${HY - 80} ${HX} ${HY - 80} Q ${HX + 78} ${HY - 80} ${HX + 74} ${HY - 14} Q ${HX + 30} ${HY - 50} ${HX - 30} ${HY - 40} Q ${HX - 60} ${HY - 30} ${HX - 76} ${HY + 6} Z" fill="${LC.hair}"/>`;
    b += pain > 0.5 ? painEyes(HX + 4, HY + 4, 28) + chMouth(HX + 4, HY + 34, t, 'open') : [-1, 1].map(s => `<path d="M ${HX + 4 + s * 28 - 12} ${HY + 4} Q ${HX + 4 + s * 28} ${HY + 12} ${HX + 4 + s * 28 + 12} ${HY + 4}" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`).join('') + chMouth(HX + 4, HY + 32, t, 'smile');
    b += `<circle cx="${HX - 44}" cy="${HY + 28}" r="12" fill="${CH.cheek}" opacity="0.8"/><circle cx="${HX + 52}" cy="${HY + 28}" r="12" fill="${CH.cheek}" opacity="0.8"/>`;
    // ふとん
    const br = Math.sin(t * 1.6) * 5 * (1 - pain);
    b += `<path d="M 770 652 L 770 ${f1(575 - br)} Q 800 ${f1(528 - br)} 950 ${f1(536 - br)} Q 1140 ${f1(520 - br)} 1215 552 Q 1240 600 1240 652 Z" fill="${LC.pj}"/><path d="M 770 ${f1(598 - br)} Q 1000 ${f1(566 - br)} 1228 588" fill="none" stroke="${LC.pjD}" stroke-width="8" stroke-linecap="round"/>`;
    out += g(b, { o: prog(t, 0.2, 0.4) });
    // Zzz
    ['Z', 'z', 'z'].forEach((s, i) => { const ph = (t * 0.5 + i * 0.33) % 1; out += g(text(0, 0, s, { size: 70 - i * 14, w: 900, fill: '#cfd8ea' }), { x: 800 + i * 50 + ph * 20, y: 450 - i * 46 - ph * 30, o: (1 - pain) * prog(t, 0.6, 0.4) * (0.4 + 0.6 * Math.sin(ph * Math.PI)) }); });
    out += spark(1330 + 165 * 0.62, 610, 150 * eo(prog(t, tc, 0.3)), win(t, tc, tc + 0.7, 0.12), C.yellow);
    out += burst(1440, 420, 'ぎゅーっ', t, tc + 0.1, { col: C.red, size: 58, end: c3 + 0.1, shake: 3 });
    out += burst(HX + 10, 380, 'いたたた！', t, cueF(1, 0.62), { col: C.redUi, size: 54, end: c3 + 0.1 });
    out += kidShow('S', t, 150, 845, { s: 0.55, start: cue(2) - 0.6, n: 0, look: [6, -2] });
    out += lab(900, 170, 'どうして きゅうに つるの？', prog(t, c3 + 0.4, 0.3), { col: C.redUi, size: 52 });
    out += pop(bigQ(130), t, cueF(3, 0.4), 1190, 420);
    out += topBadge(true);
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#fbeee6"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="102" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`ねて いる とき、どうして`, 350, tt0 + 0.6);
      out += T1(`あしが きゅうに <tspan fill="${C.red}">つる</tspan>の？`, 510, tt0 + 1.1);
      out += pop(legSide(t, { c: 0.5 + 0.5 * Math.sin(t * 3), xr: 1, hot: 0.5 + 0.5 * Math.sin(t * 3), thigh: 0 }), t, tt0 + 1.6, 790, 760, { s: 0.8 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'あしが つる とき、きんにくは？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 68, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<circle r="150" fill="#fff" stroke="#eadfce" stroke-width="6"/>` + g(legSide(t, { thigh: 0 }), { x: -92, y: 16, s: 0.4 }), t, cue(0) + 0.5, 1680, 380);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('B', t, 1790, 845, { s: 0.55, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. きんにくは ちぢんで ほねを ひっぱる。つる ときは かってに ちぢむ
SCENES.push({
  id: 'muscle',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), X = 700, Y = 470, S = 1.35;
    let out = softBg() + topBadge();
    const pulse = (a, b) => (t > a && t < b ? (0.5 - 0.5 * Math.cos((t - a) * 2.9)) * win(t, a, b, 0.3) : 0);
    const tA = cueF(0, 0.3), tB = cueF(1, 0.5), tC = cueF(2, 0.62), cr = prog(t, tC, 0.2);
    const c = Math.max(pulse(tA, c1 - 0.2), pulse(tB, c2 - 0.2), cr), hot = prog(t, tC + 0.1, 0.5);
    out += pop(legSide(t, { c, xr: prog(t, 0.7, 0.6), hot, shake: cr * (0.5 + 0.5 * prog(t, c3, 0.3)) }), t, 0.3, X, Y, { d: 0.5, s: S });
    // ひっぱる むき
    out += g(arrow2(X + 400 * S, Y + 118 * S, X + 270 * S, Y + 118 * S, mix(C.ochre, C.red, hot), 14), { o: clamp(c * 1.6) * prog(t, tA, 0.2) });
    out += tag(X + 150 * S, Y + 52 * S, X - 40, 700, 'きんにく', prog(t, 1.2, 0.3), { size: 46, col: LC.musD });
    out += tag(X + 300 * S, Y - 18 * S, 1040, 240, 'ほね', prog(t, 1.5, 0.3), { size: 46, col: '#8a7440' });
    // あたまの なか
    const co = prog(t, tB - 0.7, 0.3);
    if (co > 0) {
      const sleep = t >= c2 - 0.1, bang = t > tC;
      let cl = `<ellipse rx="230" ry="88" fill="#fff" stroke="${C.muted}" stroke-width="5"/><circle cx="150" cy="112" r="20" fill="#fff" stroke="${C.muted}" stroke-width="5"/><circle cx="196" cy="156" r="11" fill="#fff" stroke="${C.muted}" stroke-width="5"/>`;
      cl += !sleep ? ctext(0, 3, 'うごかそう！', { size: 54, w: 900, fill: C.blueUi }) : bang ? ctext(0, 3, 'えっ！？', { size: 58, w: 900, fill: C.red }) : ctext(0, 3, 'Zzz…', { size: 58, w: 900, fill: C.muted });
      out += g(cl, { x: 380, y: 230, o: co });
    }
    out += spark(X + 150 * S, Y + 50 * S, 250 * eo(prog(t, tC, 0.3)), win(t, tC, tC + 0.7, 0.12), C.yellow);
    out += burst(1630, 215, 'ぎゅっ！', t, tC + 0.1, { col: C.red, size: 60, end: c3 + 0.1, shake: 3 });
    out += burst(1630, 215, 'いたい！', t, c3 + 0.4, { col: C.red, size: 60, end: c4 - 0.2, shake: 2 });
    out += pop(badge('ちぢんで、ほねを ひっぱる', { fill: C.accent, size: 46 }), t, tA, 900, 800, { end: c1 + 0.1 });
    out += pop(badge('うごかそうと おもった とき、ちぢむ', { fill: C.blueUi, size: 46 }), t, c1 + 0.4, 900, 800, { end: c2 + 0.1 });
    out += pop(badge('ちぢめようと して いないのに…', { fill: C.muted, size: 46 }), t, c2 + 0.4, 900, 800, { end: tC });
    out += pop(badge('かってに、きゅうに ちぢむ', { fill: C.redUi, size: 46 }), t, tC, 900, 800, { end: c3 + 0.1 });
    out += pop(badge('ちぢみが とまらない → とても いたい', { fill: C.redUi, size: 46 }), t, c3 + 0.4, 900, 800);
    out += kidShow('B', t, 1800, 835, { s: 0.6, start: c4 - 0.5, n: 0, side: 'left' });
    return out;
  },
});

// 4. こむらがえり。こむら ＝ ふくらはぎ
SCENES.push({
  id: 'name',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), X = 640, Y = 540, S = 1.25;
    let out = softBg() + topBadge();
    const xr = prog(t, c2 + 0.2, 0.6);
    out += pop(legSide(t, { xr, two: xr, glow: win(t, c1 + 0.3, c2 + 0.2, 0.3) }), t, 0.3, X, Y, { d: 0.5, s: S });
    const nm = 'こむらがえり', nw = tw(nm, 120, 900, 0.04);
    out += pop(ctext(0, 0, nm, { size: 120, w: 900, fill: C.red }), t, cueF(0, 0.35), 960, 235);
    out += g(`<rect x="${f1(960 - nw / 2)}" y="304" width="${f1(nw / 2)}" height="12" rx="6" fill="${C.ochre}"/>`, { o: prog(t, c1 + 0.2, 0.3) });
    out += tag(X + 165 * S, Y + 78 * S, X + 120, 790, 'ふくらはぎ', prog(t, c1 + 0.5, 0.3) * (1 - prog(t, c2, 0.3)), { size: 52, col: C.red });
    out += pop(lab(0, 0, '「こむら」＝ ふくらはぎ', 1, { col: C.ochre, size: 48 }), t, cueF(1, 0.3), 1590, 400, { end: c2 + 0.1 });
    out += tag(X + 150 * S, Y + 62 * S, 660, 790, 'ひふくきん', prog(t, cueF(2, 0.25), 0.3), { size: 48, col: LC.musD });
    out += tag(X + 372 * S, Y + 24 * S, 1190, 790, 'ひらめきん', prog(t, cueF(2, 0.5), 0.3), { size: 48, col: LC.solD });
    out += pop(text(0, -34, 'ふくらはぎの', { size: 50, w: 900, fill: C.accent }) + text(0, 34, 'おおきな きんにく', { size: 50, w: 900, fill: C.accent }), t, cueF(2, 0.7), 1600, 450);
    out += g(ctext(1600, 580, '※ えは イメージです', { size: 30, w: 700, fill: C.muted }), { o: xr });
    return out;
  },
});

// 5. うんどうちゅう・うんどうの あと・よるに おこりやすい。おおくは ふくらはぎや あし
SCENES.push({
  id: 'night',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = softBg() + topBadge();
    const aO = 1 - prog(t, c2 - 0.3, 0.4);
    if (aO > 0) {
      let a = '';
      const CW = 500, CH2 = 330, CY = 330, lb = (s, col) => ctext(0, 120, s, { size: 40, w: 900, fill: col });
      a += pop(card(CW, CH2) + g(runner(t), { x: 0, y: 10, s: 0.9 }) + lb('うんどう して いる とき', C.ink), t, cueF(0, 0.15), 370, CY);
      a += pop(card(CW, CH2) + g(rester(t), { x: -10, y: 0, s: 0.9 }) + lb('うんどうの あと', C.ink), t, cueF(0, 0.42), 960, CY);
      let n = `<rect x="${-CW / 2}" y="${-CH2 / 2}" width="${CW}" height="${CH2}" rx="28" fill="${C.night2}"/>` + g(moonP(56, C.night2), { x: 0, y: -40 });
      [[-170, -100], [-120, 10], [150, -110], [180, 0], [90, 40], [-60, -120]].forEach(([x, y], i) => { n += `<circle cx="${x}" cy="${y}" r="5" fill="#fff" opacity="${f2(0.5 + 0.4 * Math.sin(t * 2 + i * 1.7))}"/>`; });
      const hlO = prog(t, cueF(0, 0.75), 0.3);
      n += lb('よる', '#fff') + (hlO > 0 ? `<rect x="${-CW / 2 - 12}" y="${-CH2 / 2 - 12}" width="${CW + 24}" height="${CH2 + 24}" rx="38" fill="none" stroke="${C.yellow}" stroke-width="9" opacity="${f2(hlO * (0.7 + 0.3 * Math.sin(t * 5)))}"/>` : '');
      a += pop(n, t, cueF(0, 0.62), 1550, CY);
      // ふくらはぎや あし
      const LX = 640, LY = 680, LS = 0.75, fp = footPt(0, 0, 60), gl = prog(t, c1 + 0.5, 0.3);
      a += pop(legSide(t, { glow: gl }), t, c1 - 0.1, LX, LY, { s: LS });
      a += g(`<circle cx="${f1(LX + fp[0] * LS)}" cy="${f1(LY + fp[1] * LS)}" r="92" fill="none" stroke="${C.red}" stroke-width="7" stroke-dasharray="5 15" stroke-linecap="round"/>`, { o: gl * prog(t, cueF(1, 0.55), 0.3) });
      a += pop(badge('おおくは ふくらはぎや あし', { fill: C.redUi, size: 46 }), t, cueF(1, 0.3), 1440, 660);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('すこしの あいだで おわる ことが おおい', { fill: C.blueUi, size: 48 }), t, c2 + 0.3, 960, 230);
      const cols = ['#f0b45a', '#7fa3c7', '#e98a7c', '#8fbf8a', '#b79ad0', '#6f9fbc'], hairs = [LC.hair, '#2e2a27', '#8a8a8a', LC.hair, '#6b4a3a', '#cfcfcf'];
      cols.forEach((col, i) => {
        const x = 385 + i * 230;
        b += pop(person(col, hairs[i]), t, c2 + 0.5 + i * 0.2, x, 500, { s: 1.15 });
        b += pop(okIcon(), t, cueF(2, 0.55) + i * 0.18, x + 56, 410, { s: 1.2 });
      });
      b += pop(badge('ほぼ だれでも、いちどは けいけんする', { fill: C.accent, size: 48 }), t, cueF(2, 0.5), 960, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. おこりやすい とき
SCENES.push({
  id: 'causes',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    out += pop(lab(0, 0, 'どんな とき、おこりやすい？', 1, { col: C.redUi, size: 54 }), t, c0 + 0.3, 960, 150);
    const items = [
      [tightMuscle(t), 'ふくらはぎの きんにくが', 'はって いる', c1],
      [g(cup(0.14), { x: -60 }) + g(drop(1.5, '#cfe3ef'), { x: 80, y: 0 }) + `<path d="M 54 -26 L 106 30 M 106 -26 L 54 30" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, 'からだの すいぶんが', 'たりない', c2],
      [seesaw(t) + ctext(0, 122, 'カリウム・マグネシウム など', { size: 26, w: 700, fill: C.muted }), 'ミネラルの バランスが', 'くずれて いる', c3],
    ];
    items.forEach(([ic, s1, s2, st], i) => {
      out += pop(card(560, 470) + g(ic, { y: -100, s: i === 0 ? 1.0 : 1.15 }) + ctext(0, 110 + (i === 2 ? 14 : 0), s1, { size: 42, w: 900 }) + ctext(0, 168 + (i === 2 ? 10 : 0), s2, { size: 42, w: 900, fill: C.red }), t, st + 0.2, 360 + i * 600, 480);
    });
    out += kidShow('K', t, 230, 900, { s: 0.6, start: c4 - 0.4, n: 0, enter: 'pop', bubble: false }) + talkBubble('K', 560, 800, 335, 800);
    return out;
  },
});

// 7. つったら、のばす
SCENES.push({
  id: 'stretch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X = 860, Y = 610, S = 0.95;
    let out = softBg() + `<rect y="${Y + 84 * S}" width="1920" height="${1080 - Y - 84 * S}" fill="#e6dcc6"/>` + topBadge();
    const rk = eio(prog(t, cueF(1, 0.3), 1.2)), sk = eio(prog(t, cueF(1, 0.55), 1.6));
    const c = 1 - sk, hot = 1 - prog(sk, 0.3, 0.6);
    out += g(sitter(t, { c, st: sk, reach: rk, lean: lerp(12, 47, rk), face: sk > 0.8 ? 'smile' : 'pain', xr: 1, hot, shake: (1 - rk) * 0.8 }), { x: X, y: Y, s: S, o: prog(t, 0.2, 0.3) });
    out += spark(X + 150 * S, Y + 40 * S, 190, win(t, 0.4, cueF(0, 0.4), 0.2) * (0.6 + 0.4 * Math.sin(t * 12)), C.yellow);
    out += pop(badge('つった きんにくを のばすと、らくに なる ことが おおい', { fill: C.accent, size: 44 }), t, cueF(0, 0.3), 960, 800, { end: c1 + 0.1 });
    out += tag(X + 4, Y + 58 * S, 700, 790, 'ひざを のばす', win(t, c1 + 0.4, c2 + 0.2, 0.3), { size: 46, col: C.blueUi });
    const tp = footPt(c, sk, 170), ao = win(t, cueF(1, 0.5), c2 + 0.2, 0.3), ph = (t * 0.9) % 1;
    out += g(arrow2(X + tp[0] * S + 210 - ph * 30, Y + tp[1] * S - 20, X + tp[0] * S + 60 - ph * 30, Y + tp[1] * S - 20, C.ochre, 14), { o: ao });
    out += pop(text(0, -32, 'あしさきを てで', { size: 46, w: 900, fill: C.ochre }) + text(0, 32, 'からだの ほうへ ひく', { size: 46, w: 900, fill: C.ochre }), t, cueF(1, 0.5), 1590, 300, { end: c2 + 0.2 });
    out += pop(badge('らく〜', { fill: C.accent, size: 46 }), t, cueF(1, 0.55) + 1.7, 1330, 790, { end: c2 + 0.2 });
    // あたためる・ひやす
    out += pop(warmIcon(t) + lab(0, 124, 'あたためる', 1, { size: 40, col: '#c9634e' }), t, cueF(2, 0.1), 1480, 330);
    out += pop(coldIcon() + lab(0, 124, 'ひやす', 1, { size: 40, col: '#3f7fae' }), t, cueF(2, 0.3), 1730, 330);
    out += pop(badge('いたみを やわらげるのに、やくだつ ことも', { fill: C.blueUi, size: 44 }), t, cueF(2, 0.5), 960, 800);
    return out;
  },
});

// 8. ふせぐには
SCENES.push({
  id: 'prevent',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = paperBg() + topBadge();
    out += pop(badge('すすめられて いる こと', { fill: C.accent, size: 50, pad: 40 }), t, c0 + 0.2, 960, 160);
    const sk = 0.5 - 0.5 * Math.cos(Math.max(0, t - c0 - 1) * 1.8);
    out += pop(card(800, 400) + g(sitter(t, { st: sk, reach: 1, lean: lerp(38, 47, sk), face: 'smile' }), { x: 0, y: 10, s: 0.42 }) + g(moonP(30, '#fff'), { x: -320, y: -140 }) +
      ctext(0, 112, 'うんどうの まえや ねる まえに', { size: 38, w: 900 }) + ctext(0, 160, 'おだやかに のばす', { size: 40, w: 900, fill: C.accent }), t, cueF(0, 0.08), 500, 440);
    const lv = lerp(0.85, 0.3, 0.5 - 0.5 * Math.cos(Math.max(0, t - cueF(0, 0.5) - 0.6) * 1.2));
    out += pop(card(800, 400) + g(cup(lv), { x: -90, y: -60, s: 1.0 }) + g(drop(1.3), { x: 60, y: -90 }) + g(drop(0.9), { x: 120, y: -30 }) +
      ctext(0, 112, 'うんどうの あとに', { size: 38, w: 900 }) + ctext(0, 160, 'すいぶんを とる', { size: 40, w: 900, fill: C.blueUi }), t, cueF(0, 0.5), 1420, 440);
    const s = 'なんども くりかえす ときは、おいしゃさんに そうだん';
    out += pop(card(1500, 130, { fill: '#fbeee6' }) + g(crossIcon(), { x: -660, s: 0.95 }) + text(-590, 2, s, { size: fit(s, 1260, 46, 900), w: 900, anchor: 'start', fill: C.redUi }), t, c1 + 0.2, 960, 760);
    return out;
  },
});

// 9. 正解と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[2][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['きんにくが かってに ちぢむ', C.redUi], ['のばすと らくに', C.accent]], t, 960, 660, { start: 2.4, step: 0.8, size: 44 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const mini = st => `<circle r="52" fill="#fbeee6"/>` + g(sitter(t, { st, reach: 1, lean: 44, face: 'smile' }), { x: -2, y: 22, s: 0.13 });
      const items = [
        [mini(1), 'ねる まえに、ゆかに すわって ひざを のばし、', C.ink, c1, 'あしさきを てで からだの ほうへ やさしく ひく'],
        [`<circle r="52" fill="#fbeee6"/>` + g(legSide(t, { xr: 1, thigh: 0, st: 1 }), { x: -26, y: -2, s: 0.17 }), 'ふくらはぎが のびるのを かんじる', C.ink, c2, ''],
        [warnIcon(0.9), 'いたいほど ひっぱらない', C.red, c3, ''],
        [g(person('#6f9fbc'), { y: -6, s: 0.62 }), 'あしが つったら、おとなを よんで', C.ink, c4, 'いっしょに のばして もらう'],
      ];
      const sz = Math.min(...items.map(([, s, , , sub]) => Math.min(fit(s, 1180, 48, 900), sub ? fit(sub, 1180, 48, 900) : 99)));
      const ys = [320, 458, 572, 706];
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -30 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 32, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, ys[i]);
      });
      b += kidShow('K', t, 1740, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false });
      out += g(b, { o: bO });
    }
    return out;
  },
});
// おわり
SCENES.push({
  id: 'end',
  draw(t) {
    const D = sceneDur(NOW.i);
    let out = `<rect width="1920" height="1080" fill="${C.accent}"/>`;
    out += pop(text(0, 0, 'みのまわり図鑑', { size: 120, w: 900, fill: '#fff' }), t, 0.3, 960, 360);
    out += g(text(0, 0, 'まいにち見ているものを、前より くわしく。', { size: 44, w: 700, fill: '#e6efe8' }), { x: 960, y: 500, o: prog(t, 0.9, 0.5) });
    out += g(`<rect x="-560" y="-60" width="1120" height="120" rx="60" fill="rgba(255,255,255,0.14)"/>` + text(0, 2, 'nozomitaguchi.github.io/everyday-trivia', { size: 46, w: 700, fill: '#fff', ls: 0.02 }), { x: 960, y: 660, o: prog(t, 1.4, 0.5) });
    const pg = 'くわしくは サイトの「ねて いる とき、どうして あしが きゅうに つるの？」へ';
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
