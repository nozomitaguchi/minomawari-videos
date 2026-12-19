// みのまわり図鑑 動画「てんじブロックの きいろい でこぼこは、なんの ため？」
// 出どころ：everyday-trivia trivia/tactile-block.md（メモ：ideas/notes/braille-block.md）。ホームの せんは trivia/railway-tactile-block-inner-line.md も
// 色の約束：てんじブロック＝きいろ、ほどう＝うすい はいいろ、しろい つえ＝しろ（さきは あか）、すすむ むき＝みどりの やじるし、きを つける＝あか。
// 絵の約束：じめんは うえから みた え、ひとは よこから みた え。つえの ひとは みぎへ すすみ、かおも みぎを むく。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
const lab = (x, y, str, o = 1, { col = C.ink, size = 42, fill = '#fff' } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<rect x="${x - w / 2}" y="${y - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="${fill}" stroke="${col}" stroke-width="4"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
};
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 l 8 9 l 15 -17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const maru = (r = 46) => `<circle r="${r}" fill="${C.accent}"/><circle r="${r * 0.5}" fill="none" stroke="#fff" stroke-width="${r * 0.2}"/>`;
const sankaku = (r = 46) => `<circle r="${r}" fill="${C.ochre}"/><path d="M 0 ${-r * 0.5} L ${r * 0.5} ${r * 0.36} L ${-r * 0.5} ${r * 0.36} Z" fill="none" stroke="#fff" stroke-width="${r * 0.18}" stroke-linejoin="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const f1 = v => (Math.round(v * 10) / 10).toString();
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
const otext = (x, y, str, { size = 48, fill = C.ink, sw = 12 } = {}) => ctext(x, y, str, { size, w: 900, fill, extra: `stroke="#fff" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` });
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${x}" y1="${y}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};

// ---------- この動画の絵 ----------
const B = { y: '#f7c61e', yD: '#d39c00', yL: '#ffe36e', pave: '#d9d5cc', paveD: '#c6c1b6', road: '#6b6f76', sky: '#e3f3fb', shirt: '#5b8fd0', pants: '#4a5568', go: '#2fa84f' };
const GRAY = { col: '#b3afa5', hi: '#c0bcb2', lo: '#a19d93' };
// せんの ブロック（うえから）。(0,0) は ひだりうえ、s は 1まいの おおきさ。vert：せんが たて
function tileLine(s, { vert = false, col = B.y, hi = B.yL, lo = B.yD } = {}) {
  let o = `<rect width="${s}" height="${s}" fill="${col}" stroke="${lo}" stroke-width="${f1(s * 0.025)}"/>`;
  for (let i = 0; i < 4; i++) {
    const c = s * (0.2 + i * 0.2), w = s * 0.085, l = s * 0.84, d = s * 0.014;
    o += vert ? `<rect x="${f1(c - w / 2 + d)}" y="${f1(s * 0.08 + d)}" width="${f1(w)}" height="${f1(l)}" rx="${f1(w / 2)}" fill="${lo}"/><rect x="${f1(c - w / 2 - d)}" y="${f1(s * 0.08 - d)}" width="${f1(w)}" height="${f1(l)}" rx="${f1(w / 2)}" fill="${hi}"/>`
      : `<rect x="${f1(s * 0.08 + d)}" y="${f1(c - w / 2 + d)}" width="${f1(l)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${lo}"/><rect x="${f1(s * 0.08 - d)}" y="${f1(c - w / 2 - d)}" width="${f1(l)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${hi}"/>`;
  }
  return o;
}
// てんの ブロック。inner：true なら、したがわに せんを 1ぽん（ホームの うちがわの しるし）
function tileDot(s, { col = B.y, hi = B.yL, lo = B.yD, inner = false } = {}) {
  let o = `<rect width="${s}" height="${s}" fill="${col}" stroke="${lo}" stroke-width="${f1(s * 0.025)}"/>`;
  const rows = inner ? 4 : 5, r = s * 0.056, d = s * 0.014;
  for (let i = 0; i < 5; i++) for (let j = 0; j < rows; j++) {
    const x = s * (0.1 + i * 0.2), y = inner ? s * (0.1 + j * 0.19) : s * (0.1 + j * 0.2);
    o += `<circle cx="${f1(x + d)}" cy="${f1(y + d)}" r="${f1(r)}" fill="${lo}"/><circle cx="${f1(x - d)}" cy="${f1(y - d)}" r="${f1(r)}" fill="${hi}"/>`;
  }
  if (inner) { const w = s * 0.085; o += `<rect x="${f1(s * 0.06 + d)}" y="${f1(s * 0.87 - w / 2 + d)}" width="${f1(s * 0.88)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${lo}"/><rect x="${f1(s * 0.06 - d)}" y="${f1(s * 0.87 - w / 2 - d)}" width="${f1(s * 0.88)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${hi}"/>`; }
  return o;
}
// ブロックを よこに n まい ならべる
const strip = (x, y, n, s, fn, opt = {}) => { let o = ''; for (let i = 0; i < n; i++) o += `<g transform="translate(${x + i * s} ${y})">${fn(s, opt)}</g>`; return o; };
// まち（じめんは うえから）。SY：ブロックの おびの うえの はし、TS：1まいの おおきさ
const SY = 640, TS = 80, DOTX = 1520;
function street({ cross = true } = {}) {
  let o = `<rect width="1920" height="540" fill="${B.sky}"/>` + cloud(420, 150, 0.9) + cloud(1500, 120, 0.7);
  [[80, 250, '#e9d9c4'], [330, 180, '#d7e3ea'], [600, 300, '#ecdcd0'], [900, 210, '#dfe7d6'], [1180, 280, '#e6dccb'], [1440, 200, '#d9e2ea']].forEach(([x, h, c], i) => {
    o += `<rect x="${x}" y="${540 - h}" width="230" height="${h}" fill="${c}"/>`;
    for (let r = 0; r < Math.floor(h / 70); r++) for (let k = 0; k < 3; k++) o += `<rect x="${x + 30 + k * 62}" y="${540 - h + 24 + r * 66}" width="38" height="36" rx="4" fill="#fff" opacity="0.7"/>`;
  });
  o += `<rect x="0" y="540" width="1920" height="540" fill="${B.pave}"/>`;
  for (let x = 0; x <= 1920; x += 160) o += `<line x1="${x}" y1="540" x2="${x}" y2="1080" stroke="${B.paveD}" stroke-width="3"/>`;
  for (let y = 540; y <= 1080; y += 100) o += `<line x1="0" y1="${y}" x2="1920" y2="${y}" stroke="${B.paveD}" stroke-width="3"/>`;
  o += `<rect x="0" y="536" width="1920" height="10" fill="${B.paveD}"/>`;
  if (cross) {
    o += `<rect x="1640" y="540" width="280" height="540" fill="${B.road}"/><rect x="1632" y="540" width="14" height="540" fill="#a8a49a"/>`;
    for (let i = 0; i < 3; i++) o += `<rect x="${1680 + i * 86}" y="${SY - 60}" width="50" height="${TS + 120}" fill="#fff"/>`;
    o += strip(0, SY, DOTX / TS, TS, tileLine);
    for (let j = -1; j <= 1; j++) o += `<g transform="translate(${DOTX} ${SY + j * TS})">${tileDot(TS)}</g>`;
  } else o += strip(0, SY, 24, TS, tileLine);
  return o;
}
// しろい つえの ひと（よこから・みぎむき）。(0,0) は あしもと。ph：あるく うごき（moving の とき）
function canePerson(ph, { moving = true } = {}) {
  const sw = moving ? Math.sin(ph) : 0, bob = moving ? -Math.abs(Math.cos(ph)) * 5 : 0;
  const leg = a => `<g transform="translate(0 -158) rotate(${f1(a)})"><rect x="-14" y="0" width="28" height="146" rx="14" fill="${B.pants}"/><path d="M -14 138 h 38 q 14 0 14 12 v 8 h -52 Z" fill="#3a2a22"/></g>`;
  const tipX = 178 + (moving ? Math.sin(ph + 1) * 24 : 0);
  let o = leg(sw * 22);
  o += `<g transform="translate(0 ${f1(bob)})">`;
  o += `<rect x="-40" y="-318" width="80" height="182" rx="36" fill="${B.shirt}"/>`;
  o += `</g>` + leg(-sw * 22) + `<g transform="translate(0 ${f1(bob)})">`;
  // つえ（てから じめんへ）
  const hx = 64, hy = -182, tx = tipX, ty = -4 - bob, mx = lerp(hx, tx, 0.8), my = lerp(hy, ty, 0.8);
  o += `<line x1="${hx}" y1="${hy}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="#7d8189" stroke-width="14" stroke-linecap="round"/><line x1="${hx}" y1="${hy}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><line x1="${f1(mx)}" y1="${f1(my)}" x2="${f1(tx)}" y2="${f1(ty)}" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`;
  o += `<path d="M 4 -288 L ${hx} ${hy}" stroke="${mix(B.shirt, '#000000', 0.12)}" stroke-width="30" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="16" fill="${CH.skin}"/>`;
  // あたま（みぎむき）
  o += `<g transform="translate(6 -372)"><circle r="56" fill="${CH.skin}"/><path d="M 44 6 q 22 6 6 22 Z" fill="${CH.skin}"/><path d="M -58 6 Q -66 -62 0 -62 Q 46 -62 56 -22 Q 20 -34 -8 -22 Q -22 -8 -20 20 Q -44 26 -58 6 Z" fill="${CH.hairB}"/>` +
    `<circle cx="-10" cy="8" r="10" fill="${CH.skinShade}"/><path d="M 22 -6 q 9 -7 18 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><path d="M 20 26 q 12 9 24 2" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="14" r="9" fill="${CH.cheek}" opacity="0.6"/></g>`;
  return o + `</g>`;
}
const OPTS = [['①', 'ここは、はしって いいよ'], ['②', 'ここで とまって、きを つけて'], ['③', 'ここは、すべりやすいよ']];
const ring = (x, y, w, h, t, o = 1, col = C.red) => o <= 0 ? '' : `<rect x="${x - 8}" y="${y - 8}" width="${w + 16}" height="${h + 16}" rx="14" fill="none" stroke="${col}" stroke-width="${f1(10 + 4 * Math.sin(t * 6))}" opacity="${o}"/>`;
// まるい まど（おおきく みる）
const lensWin = (id, x, y, r, inner, o = 1, bg = '#fff') => g(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><g clip-path="url(#${id})">${inner}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { o });

// 1. つかみ：えきや ほどうの きいろい でこぼこ。よく みると せんと てんの 2しゅるい
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    let out = street();
    out += ring(0, SY, DOTX + TS, TS, t, win(t, cueF(0, 0.3), c1 - 0.2, 0.3), B.yD);
    out += lab(700, 580, 'きいろい でこぼこ', win(t, c0 + 0.4, cueF(0, 0.55), 0.3), { size: 50, col: B.yD });
    out += lab(700, 580, 'てんじブロック', win(t, cueF(0, 0.6), c1 - 0.2, 0.3), { size: 56 });
    out += kidShow('S', t, 150, 628, { s: 0.5, start: 0.1, n: 0, look: [8, 4], bubble: false });
    out += kidShow('B', t, 320, 628, { s: 0.5, start: 0.3, n: 1, look: [8, 4] });
    // まるい まど：せんの かたち と てんの かたち
    const wO = prog(t, c1 - 0.1, 0.5), WX = 1180, WY = 300, WR = 240;
    if (wO > 0) {
      out += `<line x1="1000" y1="${SY}" x2="${WX - 150}" y2="${WY + 190}" stroke="${C.accent}" stroke-width="8" stroke-dasharray="6 16" stroke-linecap="round" opacity="${wO}"/>`;
      const a = prog(t, c1 + 0.3, 0.3), b = prog(t, cueF(1, 0.5), 0.3);
      let w = g(`<g transform="translate(${WX - 196} ${WY - 110})">${tileLine(180)}</g>`, { o: a }) + g(`<g transform="translate(${WX + 16} ${WY - 110})">${tileDot(180)}</g>`, { o: b });
      w += g(ctext(WX - 106, WY + 118, 'せん', { size: 50, w: 900 }), { o: a }) + g(ctext(WX + 106, WY + 118, 'てん', { size: 50, w: 900 }), { o: b });
      out += lensWin('hkw', WX, WY, WR, w, wO, '#fffdf5');
      out += pop(badge('2しゅるい', { fill: C.accent, size: 44 }), t, cueF(1, 0.75), WX + 250, WY - 200);
    }
    out += lab(700, 480, 'なんの ため？', win(t, c3 + 0.3, 1e9, 0.3), { size: 56, col: C.redUi });
    out += pop(bigQ(170), t, cueF(3, 0.45), 700, 330);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${B.yD}">てんじブロック</tspan>の でこぼこは</text>`, { x: 960, y: 350, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.redUi}">なんの ため</tspan>？</text>`, { x: 960, y: 520, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const bo = prog(t, tt0 + 1.5, 0.4);
      if (bo > 0) { let r = ''; for (let i = 0; i < 6; i++) r += pop(`<g transform="translate(-60 -60)">${i < 4 ? tileLine(120) : tileDot(120)}</g>`, t, tt0 + 1.5 + i * 0.18, 660 + i * 120, 740); out += r; }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'てんの でこぼこは、なんの あいず？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const XX = 1690, YY = 330;
    out += pop(`<rect x="-130" y="-130" width="260" height="260" rx="26" fill="#fff" filter="url(#shadow)"/><g transform="translate(-100 -100)">${tileDot(200)}</g>`, t, cue(0) + 0.6, XX, YY);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: XX, y: 130, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.5, 0.3)) });
    out += burst(XX, 520, 'だれが つかう？', t, cue(4) + 1.0, { col: C.blueUi, size: 32 });
    out += kidShow('B', t, 1760, 890, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. めの みえない ひと・みえにくい ひとが、あんぜんに あるく ための みちしるべ。でこぼこは あしもとで かんじる
SCENES.push({
  id: 'who',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = street({ cross: false });
    const x = 220 + (t * 42), S = 0.86;
    out += `<ellipse cx="${f1(x + 10)}" cy="${SY + 62}" rx="70" ry="12" fill="#000" opacity="0.12"/>`;
    out += g(canePerson(t * 5.2), { x, y: SY + 60, s: S });
    out += lab(800, 190, 'めの みえない ひと・みえにくい ひと', prog(t, cueF(0, 0.2), 0.3), { size: 50, col: C.blueUi });
    out += lab(800, 290, 'あんぜんに あるく ための みちしるべ', prog(t, cueF(0, 0.6), 0.3), { size: 50, col: C.accent });
    // まるい まど：でこぼこを あしもとで かんじる
    const wO = prog(t, c1 - 0.2, 0.5), WX = 1560, WY = 540, WR = 220;
    if (wO > 0) {
      const gy = WY + 90, press = 4 + 4 * Math.sin(t * 5);
      let w = `<rect x="${WX - 260}" y="${gy}" width="520" height="200" fill="${B.y}"/>`;
      for (let i = 0; i < 6; i++) w += `<rect x="${WX - 250 + i * 88}" y="${gy - 26}" width="56" height="40" rx="18" fill="${B.yL}" stroke="${B.yD}" stroke-width="5"/>`;
      w += `<rect x="${WX - 260}" y="${gy + 8}" width="520" height="8" fill="${B.yD}" opacity="0.5"/>`;
      // くつ（みぎむき）
      w += `<g transform="translate(${WX - 40} ${gy - 30 + press})"><rect x="-70" y="-190" width="74" height="150" fill="${B.pants}"/><path d="M -84 -60 Q -84 -4 -40 -4 L 120 -4 Q 150 -6 146 -30 Q 140 -52 96 -58 L 20 -70 L 6 -96 L -84 -96 Z" fill="#3a2a22"/><rect x="-84" y="-10" width="232" height="12" rx="5" fill="#6b5a4d"/></g>`;
      const pu = 0.6 + 0.4 * Math.sin(t * 5);
      for (let i = 0; i < 3; i++) w += `<path d="M ${WX - 120 + i * 88} ${gy - 44} q 14 -${10 + 6 * pu} 28 0" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" opacity="${pu}"/>`;
      out += lensWin('whw', WX, WY, WR, w, wO, '#f4f1ea');
      out += lab(WX, WY - WR - 50, 'よこから みると', wO * (1 - prog(t, cueF(1, 0.55) - 0.3, 0.3)), { size: 40 });
      out += tag(WX + 130, WY + 80, WX - 60, WY + WR + 30, 'でこぼこ', prog(t, c1 + 0.3, 0.3), { size: 44, col: B.yD });
      out += burst(WX + 60, WY - WR - 50, 'あしもとで わかる！', t, cueF(1, 0.55), { col: C.accent, size: 40 });
    }
    out += topBadge();
    return out;
  },
});

// 4. せんの でこぼこ ＝「この むきに すすむ」
SCENES.push({
  id: 'line',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${B.pave}"/>`;
    const S = 190;
    out += strip(120, 380, 5, S, tileLine);
    // すすむ むき（みぎへ ながれる やじるし）
    const aO = prog(t, c0 + 0.6, 0.4), sh = (t * 90) % 200;
    for (let i = 0; i < 5; i++) { const x = 100 + i * 200 + sh, o = aO * Math.min(1, (x - 100) / 80, (1090 - x) / 80); if (o > 0) out += g(arrow2(x, 300, x + 110, 300, B.go, 16), { o }); }
    out += lab(600, 190, 'せんの でこぼこ', prog(t, 0.4, 0.3), { size: 54 });
    out += burst(600, 690, 'この むきに すすむ', t, cueF(0, 0.45), { col: B.go, size: 54 });
    // たての れい
    const vO = prog(t, c1 - 0.2, 0.4);
    if (vO > 0) {
      let v = ''; for (let j = 0; j < 4; j++) v += `<g transform="translate(1440 ${130 + j * S})">${tileLine(S, { vert: true })}</g>`;
      const sv = (t * 90) % 200;
      for (let j = 0; j < 4; j++) { const y = 870 - j * 200 - sv, o = Math.min(1, (890 - y) / 80, (y - 190) / 80); if (o > 0) v += g(arrow2(1340, y, 1340, y - 110, B.go, 16), { o }); }
      out += g(v, { o: vO });
      out += lab(1535, 70, 'せんの むき ＝ すすむ むき', prog(t, c1 + 0.3, 0.3), { size: 44, col: B.go });
    }
    out += topBadge();
    return out;
  },
});

// 5. せんを たどって すすむ → てんで とまる → その さきに おうだんほどうや かいだん（見せ場）
SCENES.push({
  id: 'path',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), S = 0.8;
    let out = street();
    // つえの ひと：ひだりから みぎへ あるき、てんの ブロックで とまる（かおは みぎ）
    const T0 = c0 + 0.2, T1 = c1 + 0.5, k = prog(t, T0, T1 - T0), X0 = 430, X1 = DOTX - 120, x = lerp(X0, X1, 1 - Math.pow(1 - k, 1.5)), moving = k > 0 && k < 1;
    out += ring(DOTX, SY - TS, TS, TS * 3, t, prog(t, c1 + 0.2, 0.3) * (1 - prog(t, c4 - 0.2, 0.3)));
    out += `<ellipse cx="${f1(x + 10)}" cy="${SY + 62}" rx="66" ry="11" fill="#000" opacity="0.12"/>`;
    out += g(canePerson((t - T0) * 6.2, { moving }), { x, y: SY + 60, s: S });
    out += kidShow('S', t, 130, 628, { s: 0.48, start: 0.1, n: 0, look: [8, 2] });
    out += kidShow('B', t, 280, 628, { s: 0.48, start: 0.3, n: 1, look: [8, 2], bubble: false });
    // すすむ むき
    const gO = win(t, c0 + 0.4, c1 + 0.2, 0.3);
    for (let i = 0; i < 3; i++) out += g(arrow2(x + 230 + i * 120, SY - 40, x + 320 + i * 120, SY - 40, B.go, 14), { o: gO * (x + 320 + i * 120 < DOTX - 20 ? 0.9 : 0) });
    out += lab(900, 210, 'せん ＝ この むきに すすむ', win(t, c0 + 0.5, c1 - 0.1, 0.3), { size: 50, col: B.go });
    out += tag(DOTX + TS / 2, SY - TS + 10, 1700, 440, 'てんの でこぼこ', win(t, c1 + 0.3, c4 - 0.2, 0.3), { size: 48, col: C.red });
    out += lab(900, 180, 'てん ＝ あぶない ばしょ や もくてきち', win(t, c2 + 0.3, c4 - 0.2, 0.3), { size: 50, col: C.red });
    out += burst(900, 300, 'ここで きを つけて', t, cueF(2, 0.6), { col: C.red, size: 52, end: c4 - 0.2 });
    // その さき
    const nx = prog(t, c4 + 0.3, 0.3);
    out += ring(1672, SY - 68, 232, TS + 136, t, nx * (0.6 + 0.4 * Math.sin(t * 5)), B.go);
    out += tag(1790, SY - 68, 1700, 430, 'おうだんほどう', nx, { size: 46, col: B.go });
    // かいだんの れい
    const st = cueF(4, 0.6);
    let sc = card(520, 330) + ctext(0, 118, 'かいだんの まえにも', { size: 40, w: 900 });
    for (let i = 0; i < 4; i++) sc += `<rect x="${20 + i * 46}" y="${-40 + i * 26}" width="${200 - i * 46}" height="26" fill="${['#cfcabf', '#c2bdb2', '#b5b0a5', '#a8a398'][i]}"/>`;
    sc += `<rect x="-220" y="-66" width="240" height="130" fill="${B.pave}"/>` + [0, 1].map(j => `<g transform="translate(-44 ${-66 + j * 64})">${tileDot(64)}</g>`).join('') + [0, 1, 2].map(i => `<g transform="translate(${-220 + i * 58} -30)">${tileLine(58)}</g>`).join('');
    out += pop(sc, t, st, 1010, 330);
    out += topBadge();
    return out;
  },
});

// 6. きいろの わけ：まわりの みちと あかるさの さを つけて、みえにくい ひとにも みつけやすく
SCENES.push({
  id: 'yellow',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg();
    const bl = eio(prog(t, c2 + 0.2, 1.4)) * 13;
    out += `<filter id="ylb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${f1(bl)}"/></filter>`;
    const panel = (id, x, opt, name, st) => {
      let p = `<rect x="-400" y="-230" width="800" height="460" fill="#c9c5bb"/>`;
      for (let i = -400; i <= 400; i += 160) p += `<line x1="${i}" y1="-230" x2="${i}" y2="230" stroke="#bbb6ab" stroke-width="3"/>`;
      for (let j = -230; j <= 230; j += 115) p += `<line x1="-400" y1="${j}" x2="400" y2="${j}" stroke="#bbb6ab" stroke-width="3"/>`;
      p += strip(-420, -70, 6, 140, tileLine, opt);
      return pop(`<clipPath id="${id}"><rect x="-400" y="-230" width="800" height="460" rx="28"/></clipPath><rect x="-408" y="-238" width="816" height="476" rx="34" fill="#fff" filter="url(#shadow)"/><g clip-path="url(#${id})"><g ${bl > 0.2 ? 'filter="url(#ylb)"' : ''}>${p}</g></g>`, t, st, x, 470) + lab(x, 180, name, prog(t, st + 0.3, 0.3), { size: 46 });
    };
    out += panel('yl1', 490, GRAY, 'はいいろ だったら', c0 + 0.6);
    out += panel('yl2', 1430, {}, 'きいろ だと', cueF(0, 0.6));
    out += lab(490, 760, 'みちと にて いる', win(t, c1 + 0.3, c2 - 0.1, 0.3), { size: 46, col: C.muted });
    out += lab(1430, 760, 'あかるさの さが おおきい', win(t, cueF(1, 0.45), c2 - 0.1, 0.3), { size: 46, col: B.yD });
    const r = cueF(2, 0.55);
    out += pop(card(470, 110) + g(sankaku(36), { x: -180, y: 0 }) + text(-128, 2, 'みつけにくい', { size: 44, w: 900, fill: C.ochre, anchor: 'start' }), t, r, 490, 760);
    out += pop(card(470, 110) + g(maru(36), { x: -180, y: 0 }) + text(-128, 2, 'みつけやすい', { size: 44, w: 900, fill: C.accent, anchor: 'start' }), t, r + 0.4, 1430, 760);
    out += lab(960, 90, 'みえにくい ひとの みえかたの イメージ', prog(t, c2 + 0.4, 0.3), { size: 36, col: C.muted });
    out += topBadge();
    return out;
  },
});

// 7. えきの ホーム：てんの ブロックに せんが 1ぽん。せんの ある がわが ホームの うちがわ
SCENES.push({
  id: 'home',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), PY = 360, S = 96, TY = PY + 60;
    let out = `<rect width="1920" height="${PY}" fill="#8f8b84"/>`;
    for (let x = 20; x < 1920; x += 90) out += `<rect x="${x}" y="140" width="34" height="200" rx="4" fill="#6b5a4d"/>`;
    out += `<rect x="0" y="190" width="1920" height="16" fill="#4d5157"/><rect x="0" y="306" width="1920" height="16" fill="#4d5157"/>`;
    out += `<rect x="0" y="${PY}" width="1920" height="${1080 - PY}" fill="#e4e0d7"/><rect x="0" y="${PY}" width="1920" height="18" fill="#fff"/><rect x="0" y="${PY + 18}" width="1920" height="6" fill="#bdb8ad"/>`;
    out += strip(0, TY, 20, S, tileDot, { inner: true });
    out += otext(1120, 250, 'せんろ', { size: 60, fill: '#4d5157' });
    out += lab(330, 600, 'えきの ホーム', prog(t, 0.4, 0.3) * (1 - prog(t, c1 - 0.2, 0.3)), { size: 48 });
    out += kidShow('B', t, 640, 840, { s: 0.5, start: 0.2, n: 0, look: [6, -4] });
    out += kidShow('S', t, 800, 840, { s: 0.5, start: 0.4, n: 1, look: [6, -4], bubble: false });
    // まるい まど：てん ＋ せん 1ぽん
    const wO = prog(t, c0 + 0.8, 0.5), WX = 1480, WY = 632, WR = 190;
    if (wO > 0) {
      const TS2 = 250, bar = prog(t, cueF(0, 0.6), 0.3);
      let w = `<g transform="translate(${WX - TS2 / 2} ${WY - TS2 / 2})">${tileDot(TS2, { inner: true })}</g>`;
      w += ring(WX - TS2 / 2 + 14, WY - TS2 / 2 + TS2 * 0.87 - 22, TS2 - 28, 44, t, bar, C.red);
      out += lensWin('hmw', WX, WY, WR, w, wO, '#e4e0d7');
      out += tag(WX + 105, WY + TS2 * 0.37, 1730, 590, 'せんが 1ぽん', bar, { size: 44, col: C.red });
    }
    // どっちが うちがわ？
    const dO = prog(t, c1 + 0.3, 0.3), bob = Math.sin(t * 5) * 6;
    out += g(arrow2(300, TY + S + 20, 300, TY + S + 150 + bob, B.go, 18) + lab(300, TY + S + 210, 'ホームの うちがわ', 1, { size: 46, col: B.go }), { o: dO });
    out += g(arrow2(300, TY - 20, 300, TY - 110 - bob, C.red, 18) + lab(520, TY - 130, 'せんろ がわ', 1, { size: 44, col: C.red }), { o: prog(t, cueF(1, 0.45), 0.3) });
    out += topBadge();
    return out;
  },
});

// 8. おかやまで うまれた：みやけ せいいち さんが かんがえ、1967ねん 3がつ 18にち、せかいで はじめて しかれた
const pinIcon = () => `<path d="M 0 60 C -50 0 -56 -30 -56 -44 A 56 56 0 1 1 56 -44 C 56 -30 50 0 0 60 Z" fill="${C.red}"/><circle cx="0" cy="-44" r="22" fill="#fff"/>`;
const bulb = () => `<circle cx="0" cy="-10" r="40" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5"/><rect x="-18" y="28" width="36" height="24" rx="6" fill="#8d949a" stroke="${C.ink}" stroke-width="5"/><path d="M -70 -10 h -24 M 70 -10 h 24 M 0 -70 v -22 M -50 -58 l -16 -16 M 50 -58 l 16 -16" stroke="${C.yellow}" stroke-width="8" stroke-linecap="round"/>`;
SCENES.push({
  id: 'okayama',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg();
    // うまれた ところ
    let a = card(820, 380) + g(pinIcon(), { x: -280, y: -30, s: 1.3 }) + text(-170, -60, 'にほんの', { size: 50, w: 900, anchor: 'start', fill: C.muted }) + text(-170, 20, 'おかやま', { size: 96, w: 900, anchor: 'start', fill: C.redUi });
    a += `<g transform="translate(120 70)">${tileLine(90)}</g><g transform="translate(220 70)">${tileDot(90)}</g>` + text(-170, 118, 'で うまれた', { size: 50, w: 900, anchor: 'start' });
    out += pop(a, t, c0 + 0.2, 480, 330);
    // かんがえた ひと
    let b = card(820, 380) + text(-370, -140, 'かんがえた ひと', { size: 38, w: 900, anchor: 'start', fill: C.muted }) + text(-370, -76, 'みやけ せいいち さん', { size: 60, w: 900, anchor: 'start' });
    b += g(g(canePerson(t * 5, { moving: true }), { s: 0.36 }), { x: -290, y: 160, o: prog(t, cueF(1, 0.3), 0.3) });
    b += g(g(bulb(), { s: 0.8 }), { x: 320, y: -110, o: prog(t, cueF(1, 0.55), 0.3) });
    b += g(`<rect x="-170" y="16" width="550" height="120" rx="40" fill="${C.accentSoft}"/>` + text(105, 54, 'あんぜんに あるける', { size: 40, w: 900, fill: C.accent }) + text(105, 104, 'めじるしを つくりたい', { size: 40, w: 900, fill: C.accent }), { o: prog(t, cueF(1, 0.55), 0.3) });
    out += pop(b, t, c1 - 0.2, 1440, 330);
    // いつ・どこに
    let c = card(1500, 230) + text(-700, -44, '1967ねん 3がつ 18にち', { size: 66, w: 900, anchor: 'start', fill: C.blueUi });
    const l1 = 1 - prog(t, c3 - 0.2, 0.3), l2 = win(t, c3, c4 - 0.2, 0.3), l3 = prog(t, c4, 0.3);
    c += g(text(-700, 50, 'おかやまの こうさてんに、せかいで はじめて しかれた', { size: 42, w: 900, anchor: 'start' }), { o: l1 });
    c += g(text(-700, 50, 'はじめは、やくに たつ ことが なかなか わかって もらえなかった', { size: 38, w: 900, anchor: 'start', fill: C.muted }), { o: l2 });
    c += g(text(-700, 50, '3がつ 18にちは「てんじブロックの ひ」', { size: 46, w: 900, anchor: 'start', fill: C.redUi }), { o: l3 });
    c += g(`<rect x="-70" y="-64" width="140" height="130" rx="16" fill="#fff" stroke="${C.redUi}" stroke-width="6"/><rect x="-70" y="-64" width="140" height="38" rx="16" fill="${C.redUi}"/>` + text(0, -44, '3がつ', { size: 26, w: 900, fill: '#fff' }) + text(0, 22, '18', { size: 70, w: 900, fill: C.redUi }), { x: 600, y: 0, o: prog(t, c2 + 0.6, 0.3), s: 1 + 0.06 * l3 * Math.sin(t * 6) });
    out += pop(c, t, c2 - 0.2, 960, 690);
    out += burst(1330, 575, 'せかいで はじめて！', t, cueF(2, 0.6), { col: C.redUi, size: 36, end: c3 });
    out += topBadge();
    return out;
  },
});

// 9. 答え と みてみよう
const bikeIcon = () => `<circle cx="-60" cy="20" r="44" fill="none" stroke="${C.ink}" stroke-width="9"/><circle cx="70" cy="20" r="44" fill="none" stroke="${C.ink}" stroke-width="9"/><path d="M -60 20 L -16 -44 L 46 -44 L 70 20 M -16 -44 L 10 20 L -60 20 M 46 -44 L 34 -74 h 30 M -30 -60 h 34" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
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
      a += chipsRow([['せん＝すすむ むき', B.go], ['てん＝とまって きを つける', C.redUi], ['きいろ＝みつけやすい', B.yD]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c3b = cueF(3, 0.5);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'せんが てんに かわる ばしょを さがす', C.ink, c1],
        [okIcon(), 'てんの さきに なにが ある？', C.ink, c2],
        [warnIcon(0.5), 'ブロックの うえで たちどまらない', C.red, c3],
        [warnIcon(0.5), 'じてんしゃや にもつを おかない', C.red, c3b],
        [warnIcon(0.5), 'めを つぶって あるいて ためさない', C.red, c4],
        [okIcon(), 'だれかの たいせつな みちしるべ', C.accent, c5],
      ];
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: fit(s, 1010, 44, 900), w: 900, anchor: 'start', fill: col }), t, st, 124, 292 + i * 94); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = B.pave) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        let q = strip(-270, -110, 3, 110, tileLine) + [-1, 0, 1].map(j => `<g transform="translate(60 ${-110 + j * 110})">${tileDot(110)}</g>`).join('');
        q += ring(60, -110, 110, 110, t, 0.8) + g(lensIcon(), { x: 190, y: 80, s: 0.6 });
        p += g(clip('lk1', q) + cap('せん → てん に かわる ところ'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const a1 = prog(t, cueF(2, 0.42), 0.25), a2 = prog(t, cueF(2, 0.62), 0.25), a3 = prog(t, cueF(2, 0.82), 0.25);
        let q = [-1, 0, 1].map(i => `<g transform="translate(${-225 + (i + 1) * 170} 60)">${tileDot(110)}</g>`).join('');
        q += g(`<rect x="-64" y="-64" width="128" height="128" rx="14" fill="${B.road}"/>` + [0, 1, 2].map(i => `<rect x="${-46 + i * 36}" y="-50" width="22" height="100" fill="#fff"/>`).join(''), { x: -172, y: -120, o: a1, s: 1.2 }) + g(ctext(-172, -14, 'おうだんほどう', { size: 26, w: 900 }), { o: a1 });
        q += g(`<rect x="-64" y="-64" width="128" height="128" rx="14" fill="#f4f1ea"/>` + [0, 1, 2, 3].map(i => `<rect x="${-50 + i * 25}" y="${30 - i * 25}" width="${100 - i * 25}" height="25" fill="${['#a8a398', '#b5b0a5', '#c2bdb2', '#cfcabf'][i]}"/>`).join(''), { x: 0, y: -120, o: a2, s: 1.2 }) + g(ctext(0, -14, 'かいだん', { size: 26, w: 900 }), { o: a2 });
        q += g(`<rect x="-64" y="-64" width="128" height="128" rx="14" fill="#f4f1ea"/><rect x="-50" y="-30" width="30" height="80" rx="6" fill="${C.blueUi}"/><rect x="20" y="-30" width="30" height="80" rx="6" fill="${C.blueUi}"/><path d="M -20 0 l 18 10 l -18 10 Z M 20 0 l -18 10 l 18 10 Z" fill="${C.ochre}"/>`, { x: 172, y: -120, o: a3, s: 1.2 }) + g(ctext(172, -14, 'かいさつ', { size: 26, w: 900 }), { o: a3 });
        p += g(clip('lk2', q) + cap('てんの さきに なにが ある？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = strip(-330, -50, 6, 110, tileLine);
        q += g(`<rect x="-30" y="-30" width="60" height="96" rx="24" fill="${CH.shirtB}"/><rect x="-24" y="50" width="20" height="40" rx="9" fill="${CH.skin}"/><rect x="4" y="50" width="20" height="40" rx="9" fill="${CH.skin}"/><g transform="translate(0 -80) scale(0.62)"><circle cx="-88" cy="8" r="16" fill="${CH.skin}"/><circle cx="88" cy="8" r="16" fill="${CH.skin}"/><circle r="90" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><circle cx="-34" cy="4" r="10" fill="${CH.line}"/><circle cx="34" cy="4" r="10" fill="${CH.line}"/><path d="M -14 44 Q 0 58 14 44" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`, { x: -60, y: -60, o: 1 - prog(t, c3b - 0.2, 0.3) });
        q += g(bikeIcon(), { x: -90, y: -40, s: 1.1, o: prog(t, c3b - 0.1, 0.3) }) + g(`<rect x="-50" y="-70" width="100" height="90" rx="8" fill="#c79a5b" stroke="#8a6a3a" stroke-width="6"/><path d="M -50 -40 h 100 M 0 -70 v 90" stroke="#8a6a3a" stroke-width="5"/>`, { x: 150, y: 20, o: prog(t, c3b + 0.4, 0.3) });
        q += g(batsu(60), { x: 180, y: -190, o: prog(t, c3 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c3 + 0.6, 0.3))) });
        const cp = t < c3b - 0.1 ? 'うえで たちどまらない' : 'ものを おかない';
        p += g(clip('lk3', q) + cap(cp, C.red), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) {
        let q = `<g transform="translate(0 -70) scale(1.3)"><circle cx="-88" cy="8" r="16" fill="${CH.skin}"/><circle cx="88" cy="8" r="16" fill="${CH.skin}"/><circle r="90" fill="${CH.skin}"/><path d="M -92 6 Q -100 -62 -50 -90 Q 0 -112 52 -90 Q 100 -66 92 6 Q 60 -40 0 -44 Q -60 -40 -92 6 Z" fill="${CH.hairB}"/><path d="M -48 6 q 14 10 28 0 M 20 6 q 14 10 28 0" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/><circle cx="-54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><circle cx="54" cy="34" r="14" fill="${CH.cheek}" opacity="0.7"/><path d="M -12 48 h 24" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/></g>`;
        q += g(batsu(60), { x: 180, y: -190, o: prog(t, c4 + 0.6, 0.25), s: lerp(1.5, 1, eo(prog(t, c4 + 0.6, 0.3))) });
        p += g(clip('lk4', q, '#fdf3d8') + cap('めを つぶって あるかない', C.red), { o: p4 });
      }
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        const xx = -150 + ((t - c5) * 30);
        let q = strip(-330, 30, 6, 110, tileLine) + g(canePerson(t * 5), { x: xx, y: 120, s: 0.72 });
        p += g(clip('lk5', q) + cap('たいせつな みちしるべ', C.accent), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1560, 500);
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
    const pg = '「てんじブロックの きいろい でこぼこは、なんの ため？」へ';
    out += g(text(0, -10, 'くわしくは サイトの', { size: 30, w: 700, fill: '#d9e6dc' }) + text(0, 36, pg, { size: fit(pg, 1180, 32), w: 700, fill: '#d9e6dc' }) + text(0, 82, '出典は 概要欄に', { size: 30, w: 700, fill: '#d9e6dc' }), { x: 1040, y: 770, o: prog(t, 2.0, 0.5) });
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
