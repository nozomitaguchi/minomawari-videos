// みのまわり図鑑 動画「指をポキッと鳴らすと、何が鳴っているの？」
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


// ---------- この動画の色と絵 ----------
// 色の約束：ほね＝クリームいろ、かんせつの えき＝みずいろ、きたいの あな＝しろ、とけた きたい＝あおい つぶ
const KC = { fluid: '#cfeaf5', fluidD: '#5a9dc0', cap: '#eba79c', bone: '#fbf3e2', boneD: '#cdb88f', gas: '#4f93c8', skin: '#f6d6bd', skinD: '#e0b596', x1: '#1d2733', x2: '#2c3a4a' };
// かんせつ（よこむき、原点は まんなか）。gap: ほねの あいだ、cav: あなの おおきさ 0〜1、gasO: とけた きたいの つぶ、gasK: つぶが まんなかへ あつまる
const GASP = [[4, -84], [14, -40], [2, 10], [16, 58], [6, 96], [-96, -166], [-34, -178], [40, -176], [104, -164], [-100, 166], [-30, 178], [44, 176], [108, 162], [10, -8]];
function jointPic(t, { gap = 26, cav = 0, gasO = 0, gasK = 0, dark = false, hlF = 0 } = {}) {
  const h = gap / 2, bone = dark ? '#e9ecef' : KC.bone, bd = dark ? '#aab2bb' : KC.boneD, fl = dark ? '#566373' : KC.fluid, cp = dark ? '#8d99a8' : KC.cap;
  let o = `<path d="M ${-170 - h} -140 Q 0 -250 ${170 + h} -140 L ${170 + h} 140 Q 0 250 ${-170 - h} 140 Z" fill="${fl}" stroke="${cp}" stroke-width="12" stroke-linejoin="round"/>`;
  if (hlF > 0) o += `<path d="M ${-170 - h} -140 Q 0 -250 ${170 + h} -140 L ${170 + h} 140 Q 0 250 ${-170 - h} 140 Z" fill="none" stroke="${KC.fluidD}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round" opacity="${f2(hlF)}"/>`;
  // みぎの ほね（くぼみ）
  o += `<rect x="${h + 100}" y="-72" width="${520 - h}" height="144" rx="30" fill="${bone}" stroke="${bd}" stroke-width="8"/>`;
  o += `<rect x="${h}" y="-128" width="150" height="256" rx="46" fill="${bone}" stroke="${bd}" stroke-width="8"/><rect x="${h + 120}" y="-64" width="60" height="128" fill="${bone}"/>`;
  o += `<ellipse cx="${h - 42}" cy="0" rx="62" ry="108" fill="${fl}" stroke="${bd}" stroke-width="8"/>`;
  // ひだりの ほね（まるい あたま）
  o += `<rect x="-620" y="-72" width="${520 - h}" height="144" rx="30" fill="${bone}" stroke="${bd}" stroke-width="8"/>`;
  o += `<ellipse cx="${-h - 84}" cy="0" rx="84" ry="118" fill="${bone}" stroke="${bd}" stroke-width="8"/><rect x="${-h - 150}" y="-64" width="60" height="128" fill="${bone}"/>`;
  // とけた きたい
  if (gasO > 0) GASP.forEach(([x, y], i) => {
    const k = eio(clamp(gasK * 1.3 - i * 0.02)), xx = lerp(x + (x > 0 ? h : x < -20 ? -h : 0) * 0.6, 8, k), yy = lerp(y, y * 0.12, k);
    o += `<circle cx="${f1(xx + Math.sin(t * 2 + i) * 3)}" cy="${f1(yy + Math.cos(t * 2.3 + i) * 3)}" r="8" fill="${dark ? '#cfe3f2' : KC.gas}" opacity="${f2(gasO * (1 - k * 0.9))}"/>`;
  });
  // きたいの あな
  if (cav > 0) o += `<ellipse cx="${f1(4)}" cy="0" rx="${f1((h + 14) * cav)}" ry="${f1(78 * cav)}" fill="${dark ? '#0d1117' : '#fff'}" stroke="${dark ? '#0d1117' : KC.fluidD}" stroke-width="5"/>`;
  return o;
}
// て（ゆびが うえ、原点は てのひらの まんなか）。lift: ひとさしゆびを ひっぱる
const FING = [[-81, 150], [-27, 182], [27, 170], [81, 128]];
function hand(t, { lift = 0, mark = 0 } = {}) {
  let o = `<g transform="translate(118 30) rotate(38)"><rect x="-27" y="-130" width="54" height="150" rx="27" fill="${KC.skin}" stroke="${KC.skinD}" stroke-width="5"/></g>`;
  FING.forEach(([x, len], i) => { const up = i === 1 ? lift * 16 : 0; o += `<rect x="${x - 24}" y="${f1(-96 - len - up)}" width="48" height="${f1(len + 40 + up)}" rx="24" fill="${KC.skin}" stroke="${KC.skinD}" stroke-width="5"/><path d="M ${x - 12} ${f1(-96 - len * 0.52 - up)} h 24" stroke="${KC.skinD}" stroke-width="4" stroke-linecap="round"/>`; });
  o += `<rect x="-110" y="-112" width="220" height="236" rx="64" fill="${KC.skin}" stroke="${KC.skinD}" stroke-width="5"/><rect x="-104" y="-106" width="208" height="60" rx="30" fill="${KC.skin}"/>`;
  FING.forEach(([x]) => { o += `<path d="M ${x - 13} -96 q 13 9 26 0" stroke="${KC.skinD}" stroke-width="4" fill="none" stroke-linecap="round"/>`; });
  if (mark > 0) o += `<circle cx="-27" cy="-98" r="${f1(40 + Math.sin(t * 5) * 4)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${f2(mark)}"/>`;
  return o;
}
const spark = (x, y, r, o = 1, col = C.red) => { let s = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.3; s += `<line x1="${f1(x + Math.cos(a) * r * 0.55)}" y1="${f1(y + Math.sin(a) * r * 0.55)}" x2="${f1(x + Math.cos(a) * r)}" y2="${f1(y + Math.sin(a) * r)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return g(s, { o }); };
// たんさんの ペットボトル（原点は そこの まんなか）。open: ふたが ゆるむ 0〜1
function soda(t, open = 0) {
  let o = `<path d="M -34 -330 L 34 -330 Q 86 -280 86 -220 L 86 -30 Q 86 0 56 0 L -56 0 Q -86 0 -86 -30 L -86 -220 Q -86 -280 -34 -330 Z" fill="#e4f4fb" stroke="#8fb3c6" stroke-width="7"/>`;
  o += `<path d="M -80 -236 L 80 -236 L 80 -30 Q 80 -6 56 -6 L -56 -6 Q -80 -6 -80 -30 Z" fill="#f5d98a" opacity="0.85"/><rect x="-86" y="-170" width="172" height="80" fill="#e8553f"/>` + ctext(0, -128, 'ソーダ', { size: 34, w: 900, fill: '#fff' });
  if (open > 0) for (let i = 0; i < 14; i++) { const ph = (t * 0.7 + rnd(i, 3)) % 1, x = -62 + rnd(i, 1) * 124, y = -16 - ph * 210; if (y > -90 && y < -170 + 0) continue; o += `<circle cx="${f1(x + Math.sin(t * 3 + i) * 4)}" cy="${f1(y)}" r="${f1(5 + rnd(i, 2) * 6)}" fill="#fff" stroke="#c9a53a" stroke-width="2.5" opacity="${f2(open * Math.min(1, ph * 5, (1 - ph) * 4))}"/>`; }
  o += g(`<rect x="-40" y="-26" width="80" height="34" rx="8" fill="#3f8fb8" stroke="#2c6a8c" stroke-width="5"/>`, { x: 0, y: -340 - open * 26, r: open * -18 });
  return o;
}
const OPTS = [['①', 'ほねと ほねが ぶつかる おと'], ['②', 'ゆびの すじが はじける おと'], ['③', 'ほねの あいだの えきに できる あわの おと']];
const roomBg = () => `<rect width="1920" height="1080" fill="#eaf1ee"/><rect y="770" width="1920" height="310" fill="#d9c9a8"/><rect y="770" width="1920" height="10" fill="#c9b58e"/>`;

// 1. つかみ：ポキッ！
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), HX = 960, HY = 560, HS = 1.35, pk = cueF(0, 0.62);
    let out = roomBg();
    const lift = Math.sin(prog(t, pk - 0.5, 0.7) * Math.PI);
    out += g(hand(t, { lift }), { x: HX, y: HY, s: HS, o: prog(t, 0.2, 0.3) });
    const kx = HX - 27 * HS, ky = HY - 98 * HS;
    out += spark(kx, ky, 70 * eo(prog(t, pk, 0.3)), win(t, pk, pk + 1.4, 0.2));
    out += burst(1330, 300, 'ポキッ', t, pk, { col: C.red, size: 80, end: c2 + 0.2, shake: t < pk + 0.4 ? 3 : 0 });
    out += kidShow('B', t, 400, 838, { s: 0.55, start: 0.3, n: 0, look: [6, -4] });
    out += kidShow('S', t, 1560, 838, { s: 0.55, start: 0.5, n: 1, bubble: false, look: [-6, -4], eyes: t > pk && t < c2 ? 'wide' : 'open' });
    out += lab(960, 190, 'ほねが おれた わけでは ない', win(t, c2 + 0.3, c3 + 0.1, 0.3), { col: C.accent, size: 48 });
    out += lab(960, 190, 'なにが なって いるの？', prog(t, c3 + 0.5, 0.3), { col: C.redUi, size: 48 });
    out += pop(bigQ(150), t, c3 + 0.8, 1330, 330);
    out += topBadge();
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(`<rect width="1920" height="1080" fill="#e4f2f8"/>`, { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      const T1 = (s, y, st) => g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${s}</text>`, { x: 960, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += T1(`ゆびを <tspan fill="${C.red}">ポキッ</tspan>と ならすと、`, 350, tt0 + 0.6);
      out += T1(`なにが なって いるの？`, 510, tt0 + 1.1);
      out += pop(g(jointPic(t, { gap: 60, cav: 1 }), { s: 0.42 }), t, tt0 + 1.6, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'ポキッは、なんの おと？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 68, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(`<circle r="150" fill="#eaf1ee"/>` + g(hand(t, { mark: 1 }), { y: 40, s: 0.62 }), t, cue(0) + 0.5, 1680, 380);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) });
    out += kidShow('S', t, 1790, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. かんせつ：ほねと ほねの つなぎめ。なかは すべりやすい えき
const JX = 1040, JY = 480;
SCENES.push({
  id: 'joint',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    out += pop(jointPic(t, { gap: 26, gasO: prog(t, c3 + 0.3, 0.5), hlF: win(t, c2 + 0.3, c3 + 0.2, 0.3) }), t, 0.3, JX, JY, { d: 0.5 });
    // どこの はなしか：ちいさな て
    out += pop(`<circle r="118" fill="#eaf1ee" stroke="#d9d2c0" stroke-width="5"/>` + g(hand(t, { mark: 1 }), { y: 34, s: 0.5 }), t, 0.2, 190, 300);
    out += g(`<path d="M 290 250 L 420 330" stroke="${C.red}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/>`, { o: prog(t, 0.6, 0.3) });
    out += lab(JX, 150, 'かんせつ ＝ ほねと ほねの つなぎめ', prog(t, c0 + 0.4, 0.3), { size: 46, col: C.accent });
    out += tag(JX - 400, JY, JX - 420, JY + 215, 'ほね', prog(t, c0 + 0.9, 0.3), { size: 46, col: '#8a7440' });
    out += tag(JX + 420, JY, JX + 440, JY + 215, 'ほね', prog(t, c0 + 1.1, 0.3), { size: 46, col: '#8a7440' });
    out += pop(badge('なって いるのは ほねでは ない', { fill: C.redUi, size: 44 }), t, c1 + 0.3, JX, 795, { end: c2 + 0.2 });
    out += tag(JX + 8, JY - 185, JX + 380, 262, 'すべりやすい えき', prog(t, c2 + 0.5, 0.3), { size: 46, col: KC.fluidD });
    out += pop(badge('えきに きたいが とけて いる', { fill: KC.gas, size: 44 }), t, c3 + 0.5, JX, 795);
    return out;
  },
});

// 4. ひきはなすと あつりょくが さがって、きたいの あなが できる。たんさんと おなじ
SCENES.push({
  id: 'gas',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), X = 600, Y = 480, S = 0.8;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    const pull = eio(prog(t, c0 + 0.4, 2.0)), gap = lerp(26, 92, pull), gk = prog(t, c1 + 0.4, 1.6), cav = eo(prog(t, c1 + 1.5, 0.8));
    out += g(jointPic(t, { gap, gasO: 1, gasK: gk, cav }), { x: X, y: Y, s: S });
    // ひっぱる やじるし
    const ao = win(t, c0 + 0.3, c1 + 0.2, 0.3);
    out += g(arrow2(X - 330, Y - 130, X - 470, Y - 130, C.ochre, 12) + arrow2(X + 330, Y - 130, X + 470, Y - 130, C.ochre, 12), { o: ao });
    out += lab(X, 190, 'ひきはなされる', ao, { size: 46, col: C.ochre });
    out += pop(badge('えきの あつりょくが さがる', { fill: KC.fluidD, size: 44 }), t, cueF(0, 0.5), X, 780, { end: c1 + 0.3 });
    out += tag(X + 4, Y, X + 210, 215, 'きたいの あな', prog(t, c1 + 2.0, 0.3), { size: 48, col: KC.fluidD });
    out += pop(badge('とけて いた きたいが でて くる', { fill: KC.gas, size: 44 }), t, c1 + 0.5, X, 780);
    // たんさん
    const so = prog(t, c2 + 0.1, 0.4), op = eo(prog(t, c2 + 1.0, 0.6));
    out += g(`<line x1="1110" y1="250" x2="1110" y2="800" stroke="#d9d2c0" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round"/>` + g(soda(t, op), { x: 1320, y: 720, s: 1.1 }), { o: so });
    out += lab(1420, 190, 'たんさんの ふたを あけると…', so, { size: 40, col: C.ochre });
    out += pop(badge('おなじ かんがえかた', { fill: C.accent, size: 44 }), t, cueF(2, 0.6), 1380, 800);
    out += kidShow('S', t, 1800, 848, { s: 0.45, start: c3 - 0.3, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 5. 1947ねんの レントゲン、1971ねんの「あわが つぶれる おと」せつ
SCENES.push({
  id: 'history',
  draw(t) {
    const c0 = cue(0), cg = cue(1), c1 = cue(2), c2 = cue(3);
    let out = paperBg() + topBadge();
    // 1947
    let a = card(800, 560) + g(badge('1947ねん イギリス', { fill: C.blueUi, size: 44 }), { x: -150, y: -216 });
    a += `<rect x="-320" y="-150" width="640" height="300" rx="16" fill="${KC.x1}"/><clipPath id="xr"><rect x="-320" y="-150" width="640" height="300" rx="16"/></clipPath><g clip-path="url(#xr)">` + g(jointPic(t, { gap: 70, cav: prog(t, cg + 0.3, 0.4), dark: true }), { s: 0.56 }) + `</g>`;
    a += ctext(0, 200, 'レントゲンで うつした', { size: 40, w: 900 });
    out += pop(a, t, c0 + 0.2, 500, 480);
    out += tag(502, 480, 770, 264, 'すきま', prog(t, cg + 0.6, 0.3), { size: 48, col: C.red });
    // 1971
    let b = card(800, 560) + g(badge('1971ねん', { fill: C.redUi, size: 44 }), { y: -216 });
    const ph = t > c1 ? ((t - c1) * 0.45) % 1 : 0, r = ph < 0.6 ? 86 : lerp(86, 0, eo((ph - 0.6) / 0.15));
    b += `<rect x="-320" y="-150" width="640" height="300" rx="16" fill="${KC.fluid}"/>`;
    if (r > 1) b += `<circle cx="0" cy="0" r="${f1(r)}" fill="#fff" stroke="${KC.fluidD}" stroke-width="6"/>`;
    if (ph > 0.72) b += spark(0, 0, 60 + (ph - 0.72) * 260, 1 - (ph - 0.72) / 0.28, C.red) + g(ctext(170, -90, 'ポキッ？', { size: 44, w: 900, fill: C.red }), { o: 1 - (ph - 0.72) / 0.28 });
    b += ctext(0, 200, '「あわが つぶれる おと」と かんがえた', { size: 36, w: 900 });
    out += pop(b, t, c1 + 0.2, 1400, 480);
    const qo = prog(t, c2 + 0.4, 0.3);
    out += g(`<rect x="1080" y="330" width="640" height="300" rx="16" fill="#fffaf0" opacity="0.72"/>` + g(bigQ(170), { x: 1400, y: 480 }), { o: qo });
    out += pop(badge('ちょくせつ みた わけでは ない', { fill: '#69685f', size: 42 }), t, c2 + 0.8, 1400, 806);
    return out;
  },
});

// 6. 2015ねん、MRIの どうが：あなが できる しゅんかんに おと。あなは のこった
SCENES.push({
  id: 'mri',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), SX = 1320, SY = 470;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    out += pop(badge('2015ねん カナダ', { fill: C.blueUi, size: 44 }), t, c0 + 0.2, 760, 150);
    // がめん
    const pkT = cueF(2, 0.5), pull = t < c2 ? 0 : eio(prog(t, c2 + 0.2, pkT - c2 - 0.2)), snap = eo(prog(t, pkT, 0.25));
    const gap = 26 + pull * 14 + snap * 56;
    let sc = `<rect x="-450" y="-290" width="900" height="580" rx="30" fill="#3a4350"/><rect x="-420" y="-260" width="840" height="520" rx="14" fill="${KC.x1}"/><clipPath id="ms"><rect x="-420" y="-260" width="840" height="520" rx="14"/></clipPath><g clip-path="url(#ms)">` + g(jointPic(t, { gap, cav: snap, dark: true }), { s: 0.66 }) + `</g>`;
    sc += text(-396, -226, 'MRI', { size: 34, w: 900, fill: '#9fd0ea', anchor: 'start' });
    out += pop(sc, t, c0 + 0.5, SX, SY);
    out += g(ctext(SX, 808, 'からだの なかを うつす きかい', { size: 36, w: 700, fill: C.muted }), { o: win(t, cueF(0, 0.5), c2, 0.3) });
    // て と くだ と ケーブル
    const ho = prog(t, c1 - 0.2, 0.4), HX2 = 300, HY2 = 430, tug = (t > c1 + 0.4 ? 8 : 0) + pull * 10 + snap * 14;
    let hd = g(hand(t, { lift: (tug) / 16, mark: prog(t, c2, 0.3) }), { r: 90, s: 0.9 });
    const tipX = (96 + 182) * 0.9 + tug * 0.9, tipY = -27 * 0.9;
    hd += `<rect x="${f1(tipX - 70)}" y="${f1(tipY - 34)}" width="110" height="68" rx="14" fill="#b9c2cc" stroke="#7d8894" stroke-width="5"/><line x1="${f1(tipX + 40)}" y1="${f1(tipY)}" x2="${f1(tipX + 250)}" y2="${f1(tipY)}" stroke="#55606c" stroke-width="9" stroke-linecap="round"/>` + arrow2(tipX + 200, tipY - 46, tipX + 290, tipY - 46, C.ochre, 10);
    out += g(hd, { x: HX2, y: HY2, o: ho });
    out += lab(HX2 + 250, HY2 - 130, 'くだ', win(t, c1 + 0.3, c2, 0.3), { size: 38, col: '#55606c' });
    out += lab(HX2 + 440, HY2 + 60, 'ケーブルで ひっぱる', win(t, cueF(1, 0.45), c2, 0.3), { size: 38, col: C.ochre });
    // ポキッ
    out += spark(SX + 3, SY, 150 * eo(prog(t, pkT, 0.3)), win(t, pkT, pkT + 0.9, 0.15), '#ffd23a');
    out += burst(SX + 250, 250, 'ポキッ', t, pkT, { col: C.red, size: 56, end: c3 + 0.2 });
    out += pop(badge('あなが できる しゅんかんに おと', { fill: C.red, size: 42 }), t, pkT + 0.4, SX, 806, { end: c3 + 0.2 });
    out += tag(SX + 3, SY + 20, SX - 330, 690, 'あな', prog(t, c3 + 0.2, 0.3), { size: 46, col: C.red });
    out += pop(badge('おとの あとも、あなは のこって いた', { fill: C.blueUi, size: 42 }), t, c3 + 0.5, SX, 806);
    out += kidShow('K', t, 300, 850, { s: 0.7, start: c4 - 0.3, n: 0, bubble: false, enter: 'pop' });
    out += talkBubble('K', 580, 690, 262, 738, 42);
    return out;
  },
});

// 7. 2018ねんの けいさん：すこしだけ つぶれても おとが でる。まだ けっちゃく して いない
SCENES.push({
  id: 'open',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(badge('2018ねんの けいさん', { fill: C.redUi, size: 46 }), t, c0 + 0.2, 960, 190);
      const ph = t > c0 + 1 ? ((t - c0 - 1) * 0.5) % 1 : 0, r = ph < 0.5 ? 130 : lerp(130, 96, eo(clamp((ph - 0.5) / 0.12)));
      let b = card(1000, 440) + `<rect x="-440" y="-170" width="880" height="340" rx="20" fill="${KC.fluid}"/><circle r="130" fill="none" stroke="${KC.fluidD}" stroke-width="4" stroke-dasharray="6 12"/><circle r="${f1(r)}" fill="#fff" stroke="${KC.fluidD}" stroke-width="6"/>`;
      if (ph > 0.56) { const k = (ph - 0.56) / 0.44; b += spark(0, 0, 150 + k * 90, 1 - k, C.red) + g(ctext(300, -100, 'ポキッ', { size: 48, w: 900, fill: C.red }), { o: 1 - k }); }
      a += pop(b, t, c0 + 0.5, 960, 480);
      a += pop(badge('すこしだけ つぶれても、あの おとが でる', { fill: '#69685f', size: 42 }), t, cueF(0, 0.5), 960, 780);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      const side = (title, col, yrs, pic) => card(700, 420) + g(badge(yrs, { fill: col, size: 36 }), { y: -150 }) + pic + ctext(0, 150, title, { size: 44, w: 900, fill: col });
      const picA = `<rect x="-200" y="-100" width="400" height="190" rx="16" fill="${KC.fluid}"/><circle r="${f1(70 * (0.6 + 0.4 * Math.abs(Math.sin(t * 1.6))))}" fill="#fff" stroke="${KC.fluidD}" stroke-width="5"/>` + arrow2(-120, -5, -168, -5, C.blueUi, 7) + arrow2(120, -5, 168, -5, C.blueUi, 7);
      const picB = `<rect x="-200" y="-100" width="400" height="190" rx="16" fill="${KC.fluid}"/><circle r="74" fill="none" stroke="${KC.fluidD}" stroke-width="3" stroke-dasharray="5 10"/><circle r="${f1(74 - 22 * Math.abs(Math.sin(t * 1.6)))}" fill="#fff" stroke="${KC.fluidD}" stroke-width="5"/>` + arrow2(-168, -5, -120, -5, C.redUi, 7) + arrow2(168, -5, 120, -5, C.redUi, 7);
      let b = pop(side('あなが できる ときの おと？', C.blueUi, '2015ねん', picA), t, c1 + 0.1, 480, 440);
      b += pop(side('あわが つぶれる ときの おと？', C.redUi, '1971ねん・2018ねん', picB), t, cueF(1, 0.5), 1440, 440);
      b += pop(text(0, 0, 'VS', { size: 70, w: 900, fill: C.ochre }), t, cueF(1, 0.5) + 0.3, 960, 440);
      b += pop(badge('70ねん いじょう たっても、まだ きまって いない', { fill: C.ink, size: 46 }), t, c2 + 0.4, 960, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. いちど なると しばらく ならない。からだに わるいかは けっかが ちがう
SCENES.push({
  id: 'after',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // とけい
    const sw = prog(t, c0 + 0.6, cueE(0) - c0 - 1.0);
    let ck = `<circle r="150" fill="#fff" stroke="${C.ink}" stroke-width="12"/><path d="M 0 0 L 0 -150 A 150 150 0 0 1 ${f1(Math.sin(sw * 2.09) * 150)} ${f1(-Math.cos(sw * 2.09) * 150)} Z" fill="${KC.fluid}"/><circle r="150" fill="none" stroke="${C.ink}" stroke-width="12"/>`;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ck += `<line x1="${f1(Math.sin(a) * 124)}" y1="${f1(-Math.cos(a) * 124)}" x2="${f1(Math.sin(a) * 138)}" y2="${f1(-Math.cos(a) * 138)}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`; }
    ck += `<line x1="0" y1="0" x2="${f1(Math.sin(sw * 2.09) * 110)}" y2="${f1(-Math.cos(sw * 2.09) * 110)}" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/><circle r="12" fill="${C.ink}"/>`;
    out += pop(ck, t, c0 + 0.2, 330, 420);
    out += pop(text(0, 0, '15〜20ぷん', { size: 84, w: 900, fill: C.blueUi }), t, cueF(0, 0.45), 330, 660);
    out += g(ctext(330, 750, 'おなじ かんせつは ならない', { size: 40, w: 900, fill: C.muted }), { o: prog(t, cueF(0, 0.6), 0.3) });
    // からだに わるい？
    const bo = prog(t, c1 + 0.1, 0.4);
    if (bo > 0) {
      let b = lab(1280, 190, 'ならすと からだに わるい？', 1, { size: 46, col: C.redUi });
      b += pop(card(480, 250) + g(okIcon(), { y: -56, s: 1.5 }) + ctext(0, 36, 'かわらなかった', { size: 38, w: 900 }) + ctext(0, 86, 'と いう けんきゅう', { size: 32, w: 700, fill: C.muted }), t, c1 + 0.5, 1020, 420);
      b += pop(card(480, 250) + g(warnIcon(0.8), { y: -62 }) + ctext(0, 36, 'てが はれる ひとが おおい', { size: 34, w: 900 }) + ctext(0, 86, 'と いう けんきゅう', { size: 32, w: 700, fill: C.muted }), t, cueF(1, 0.45), 1540, 420);
      b += pop(badge('けっかが ちがう', { fill: C.ochre, size: 44 }), t, cueF(1, 0.7), 1280, 610);
      b += pop(g(warnIcon(0.7), { x: -400, y: -4 }) + `<rect x="-460" y="-52" width="920" height="104" rx="52" fill="none" stroke="${C.red}" stroke-width="6"/>` + ctext(36, 2, 'わざと なんども ならさない', { size: 48, w: 900, fill: C.red }), t, c2 + 0.3, 1280, 750);
      out += g(b, { o: bo });
    }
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
      a += chipsRow([['なって いるのは ほねでは ない', C.accent], ['くわしい しくみは まだ けんきゅうちゅう', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const items = [
        [g(soda(t, 1), { y: 46, s: 0.3 }), 'おとなが たんさんの ふたを ゆるめる とき、', C.ink, c1, 'あわが わきでるのを よこから みる'],
        [warnIcon(0.9), 'じぶんや だれかの ゆびを、わざと', C.red, c2, 'ひっぱったり ならしたり しない'],
        [warnIcon(0.9), 'いたみや はれが ある ときは、おとなに いう', C.red, c3, ''],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1180, 50, 900)));
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -26 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 34, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, 345 + i * 150);
      });
      const fo = prog(t, c4, 0.4);
      if (fo > 0) {
        const s = 'ちいさな ポキッにも、まだ とけて いない なぞ';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 792, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1720, 800, { s: 0.7, start: c1 + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「ゆびを ポキッと ならすと、なにが なるの？」へ';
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
