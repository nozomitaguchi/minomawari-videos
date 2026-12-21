// みのまわり図鑑 動画「ネコの目は、どうして暗いところで光るの？」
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
// 色の約束：ライトの ひかり＝きいろ、はねかえった ひかり＝みどりの てんせん、もうまく＝ピンク、タペタム＝みどり、よる＝こい あお
const CE = { n1: '#121a30', n2: '#27365a', beam: '#ffe27a', glow: '#c8f56a', glowD: '#86d43c', ret: '#f08fa8', retD: '#c95a78', tap: '#3fbf6a', tapD: '#218a48', fur: '#9a9fae', furD: '#70758a', wall: '#3b4563', croc: '#ff7a4a' };
const nightBg = (id = 'nb', n = 50) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CE.n1}"/><stop offset="1" stop-color="${CE.n2}"/></linearGradient><rect width="1920" height="1080" fill="url(#${id})"/>` + stars(9, n);
const moon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="70" fill="#fff3b8" opacity="0.25" filter="url(#glow)"/><path d="M 20 -48 A 50 50 0 1 0 20 48 A 38 38 0 1 1 20 -48 Z" fill="#fff3b8"/></g>`;
// ひかる め（col）／ふつうの め（null）
function catEye(x, y, r, col, dim = 0) {
  if (col) return `<circle cx="${x}" cy="${y}" r="${f1(r * 2.1)}" fill="${col}" opacity="0.55" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.35)}" fill="#fff" opacity="0.9"/>`;
  return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.05)}" fill="${mix('#d9c84e', '#4a4a3a', dim)}"/><ellipse cx="${x}" cy="${y}" rx="${f1(r * 0.3)}" ry="${f1(r * 0.85)}" fill="#1e1d19"/>`;
}
// ネコの かお（まえむき）。eye: ひかる いろ か null
function catFace(eye = null, { fur = CE.fur, furD = CE.furD, dim = 0 } = {}) {
  let o = `<path d="M -74 -30 L -66 -104 L -18 -62 Z" fill="${fur}"/><path d="M 74 -30 L 66 -104 L 18 -62 Z" fill="${fur}"/><path d="M -62 -44 L -58 -84 L -32 -60 Z" fill="#e9a9b4"/><path d="M 62 -44 L 58 -84 L 32 -60 Z" fill="#e9a9b4"/>`;
  o += `<ellipse cx="0" cy="0" rx="84" ry="70" fill="${fur}"/><path d="M -14 -68 L 0 -40 L 14 -68 M -34 -62 L -26 -40 M 34 -62 L 26 -40" stroke="${furD}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  o += catEye(-34, -6, 17, eye, dim) + catEye(34, -6, 17, eye, dim);
  o += `<path d="M -8 20 L 8 20 L 0 30 Z" fill="#e58a9a"/><path d="M 0 30 Q -4 44 -18 40 M 0 30 Q 4 44 18 40" stroke="${furD}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M -44 26 L -96 16 M -44 34 L -96 40 M 44 26 L 96 16 M 44 34 L 96 40" stroke="#f4f1ea" stroke-width="3" stroke-linecap="round" opacity="0.85"/>`;
  return o;
}
// すわった ネコ（あしもとが 原点。かおの まんなかは (0, -190)）
function catSit(t, eye = null, opt = {}) {
  const fur = opt.fur || CE.fur, furD = opt.furD || CE.furD, sw = Math.sin(t * 1.6) * 8;
  let o = `<path d="M 60 -20 Q ${150 + sw} -30 ${140 + sw} -110 Q ${136 + sw} -140 ${120 + sw} -130" fill="none" stroke="${fur}" stroke-width="24" stroke-linecap="round"/>`;
  o += `<ellipse cx="0" cy="-74" rx="72" ry="78" fill="${fur}"/><ellipse cx="0" cy="-50" rx="40" ry="50" fill="${mix(fur, '#ffffff', 0.35)}"/>`;
  o += `<rect x="-40" y="-60" width="26" height="60" rx="13" fill="${fur}"/><rect x="14" y="-60" width="26" height="60" rx="13" fill="${fur}"/><ellipse cx="-27" cy="-4" rx="18" ry="10" fill="${mix(fur, '#ffffff', 0.35)}"/><ellipse cx="27" cy="-4" rx="18" ry="10" fill="${mix(fur, '#ffffff', 0.35)}"/>`;
  return o + `<g transform="translate(0 -190)">${catFace(eye, { fur, furD, dim: opt.dim || 0 })}</g>`;
}
// かいちゅうでんとう（みぎむき。原点は レンズの まんなか）
function torch(on = 1) {
  return `<rect x="-150" y="-20" width="100" height="40" rx="10" fill="#c0503c"/><rect x="-120" y="-26" width="26" height="12" rx="5" fill="#7e2f22"/><path d="M -52 -22 L 0 -38 L 0 38 L -52 22 Z" fill="#8f3526"/><ellipse cx="0" cy="0" rx="9" ry="38" fill="${on ? CE.beam : '#8d939c'}"/>`;
}
// ライトの ひかり（(x1,y1) から (x2,y2) へ ひろがる）
function beam(id, x1, y1, x2, y2, w1, w2, o = 1) {
  if (o <= 0) return '';
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, cx = Math.cos(a), sy = Math.sin(a);
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${CE.beam}" stop-opacity="0.75"/><stop offset="1" stop-color="${CE.beam}" stop-opacity="0.22"/></linearGradient>` +
    `<path d="M ${f1(x1 + cx * w1)} ${f1(y1 + sy * w1)} L ${f1(x2 + cx * w2)} ${f1(y2 + sy * w2)} L ${f1(x2 - cx * w2)} ${f1(y2 - sy * w2)} L ${f1(x1 - cx * w1)} ${f1(y1 - sy * w1)} Z" fill="url(#${id})" opacity="${f2(o)}"/>`;
}
// もどる ひかり（みどりの てんせんが (x1,y1) から (x2,y2) へ ながれる）
const back2 = (x1, y1, x2, y2, t, o = 1, w = 9) => o <= 0 ? '' : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${CE.glowD}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="4 26" stroke-dashoffset="${f1(-t * 90)}" opacity="${f2(o)}"/>`;
const sparkle = (x, y, r, t, col = '#fff') => { const k = 0.7 + 0.3 * Math.sin(t * 9); return `<path d="M ${x} ${f1(y - r * k)} L ${f1(x + r * 0.22)} ${f1(y - r * 0.22)} L ${f1(x + r * k)} ${y} L ${f1(x + r * 0.22)} ${f1(y + r * 0.22)} L ${x} ${f1(y + r * k)} L ${f1(x - r * 0.22)} ${f1(y + r * 0.22)} L ${f1(x - r * k)} ${y} L ${f1(x - r * 0.22)} ${f1(y - r * 0.22)} Z" fill="${col}"/>`; };
// よるの みち：へい と いえ
function nightStreet(t, wallY = 610) {
  let o = nightBg('ns') + moon(1650, 190);
  [[180, 0.9], [620, 1.15], [1100, 0.8]].forEach(([x, s], i) => { o += `<g transform="translate(${x} ${wallY}) scale(${s})"><rect x="-90" y="-150" width="180" height="150" fill="#1d2743"/><path d="M -110 -146 L 0 -230 L 110 -146 Z" fill="#161f38"/><rect x="${i % 2 ? -50 : 14}" y="-110" width="40" height="40" fill="#ffd98a" opacity="0.85"/></g>`; });
  o += `<rect x="0" y="${wallY}" width="1920" height="110" fill="${CE.wall}"/><rect x="0" y="${wallY}" width="1920" height="14" fill="#4c587b"/>`;
  for (let x = 60; x < 1920; x += 190) o += `<line x1="${x}" y1="${wallY + 14}" x2="${x}" y2="${wallY + 110}" stroke="#333c58" stroke-width="4"/>`;
  o += `<rect x="0" y="${wallY + 110}" width="1920" height="${1080 - wallY - 110}" fill="#2a3350"/>`;
  return o;
}
const OPTS = [['①', 'めの おくに かがみの ような ものが ある'], ['②', 'めが じぶんで ひかりを だして いる'], ['③', 'めの なみだが ひかって いる']];
// ライトを もつ おねえちゃんの て（kidShow の pose:'point'。足もと (x,y)、大きさ s）
const handOf = (x, y, s) => [x + 126 * s, y - 281 * s];

// 1. つかみ：よるの みち、ライトが あたると ネコの めが ピカッ
SCENES.push({
  id: 'hook', night: true,
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3), CX = 1420, CY = 610;
    let out = nightStreet(t);
    const on = prog(t, c0 + 1.3, 0.35), [hx, hy] = handOf(330, 838, 0.5);
    out += beam('hb', hx + 70, hy, CX, CY - 190, 20, 150, on);
    out += g(catSit(t, on > 0.6 ? CE.glow : null, { dim: 0.6 }), { x: CX, y: CY, s: 1.1 });
    if (on > 0.6) out += sparkle(CX - 80, CY - 260, 30 * prog(t, c0 + 1.6, 0.3), t) + sparkle(CX + 90, CY - 150, 22 * prog(t, c0 + 1.8, 0.3), t);
    out += burst(1420, 250, 'ピカッ', t, c0 + 1.7, { col: CE.tapD, size: 64, end: c2 + 0.2 });
    out += kidShow('S', t, 330, 838, { s: 0.5, start: 0.1, n: 0, pose: 'point', look: [8, -5], eyes: on > 0.6 ? 'wide' : 'open' });
    out += g(torch(on > 0 ? 1 : 0), { x: hx + 70, y: hy, s: 0.5, r: Math.atan2(CY - 190 - hy, CX - hx - 70) * 180 / Math.PI, o: prog(t, 0.5, 0.3) });
    out += kidShow('B', t, 150, 838, { s: 0.5, start: 0.3, n: 1, bubble: false, look: [8, -5], eyes: on > 0.6 ? 'wide' : 'open' });
    out += lab(960, 190, 'みどりや きいろに ひかる', win(t, c2 + 0.4, c3 + 0.1, 0.3), { col: CE.tapD, size: 46 });
    out += pop(bigQ(150), t, c3 + 0.8, 1140, 330);
    out += lab(960, 190, 'どうして ひかるの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 46 });
    out += topBadge(true);
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(nightBg('nt', 60), { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="#fffaf0">ネコの めは、どうして</text>`, { x: 960, y: 340, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="#fffaf0">くらい ところで <tspan fill="${CE.glow}">ひかる</tspan>の？</text>`, { x: 960, y: 500, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(catFace(CE.glow, { dim: 0.6 }), t, tt0 + 1.6, 960, 740, { s: 1.3 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'ネコの めは どうして ひかるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // よるの まるの なかの ネコ。さいごに ライトが きえる
    const off = prog(t, cue(4) + 0.6, 0.4), kx = 1670, ky = 380;
    let ic = `<circle r="150" fill="${CE.n2}"/>` + g(catFace(off > 0.5 ? null : CE.glow, { dim: 0.6 }), { y: 20, s: 1.15 });
    out += pop(ic, t, cue(0) + 0.6, kx, ky);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 230, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += burst(1680, 585, 'ライトを けすと…', t, cue(4) + 0.3, { col: C.blueUi, size: 27 });
    out += kidShow('B', t, 1790, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 720, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ライトを けすと ひからない：じぶんで ひかりを だして いない
SCENES.push({
  id: 'notemit', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), CX = 1380, CY = 610, TX = 420, TY = 420;
    let out = nightStreet(t);
    const on = t < c0 + 0.6 ? 1 - prog(t, c0 + 0.3, 0.3) : prog(t, c1 + 0.5, 0.3);
    out += beam('nb2', TX, TY, CX, CY - 200, 20, 150, on);
    out += g(catSit(t, on > 0.5 ? CE.glow : null, { dim: 0.7 }), { x: CX, y: CY, s: 1.1 });
    out += g(torch(on > 0.5 ? 1 : 0), { x: TX, y: TY, s: 0.9, o: prog(t, 0.2, 0.3) });
    out += lab(TX - 70, TY - 90, on > 0.5 ? 'ライト あり' : 'ライト なし', prog(t, c0 + 0.4, 0.3), { col: on > 0.5 ? C.ochre : '#69685f', size: 44 });
    out += lab(CX, 210, 'ひからない', win(t, c0 + 0.9, c1 + 0.5, 0.25), { col: '#69685f', size: 50 });
    out += lab(CX, 210, 'ひかる！', win(t, c1 + 0.8, c2 + 0.2, 0.25), { col: CE.tapD, size: 50 });
    // はねかえして いる
    const ro = prog(t, c3 + 0.3, 0.4);
    out += back2(CX - 60, CY - 180, TX + 40, TY + 46, t, ro);
    out += pop(badge('じぶんで ひかりを だして いない', { fill: '#4a5677', size: 44 }), t, c2 + 0.6, 900, 190);
    out += pop(badge('ひかりを はねかえして いる', { fill: CE.tapD, size: 46 }), t, c3 + 0.5, 900, 300);
    return out + topBadge(true);
  },
});

// 4. めの なか：もうまくの うしろに かがみの ような そう「タペタム」
const EY = { x: 880, y: 470, r: 250 };
function eyeSec(t, { tap = 0, ret = 0 } = {}) {
  const { r } = EY, arc = (rr, a) => `M ${f1(Math.cos(-a) * rr)} ${f1(Math.sin(-a) * rr)} A ${rr} ${rr} 0 0 1 ${f1(Math.cos(a) * rr)} ${f1(Math.sin(a) * rr)}`;
  let o = `<path d="M ${f1(-r * 0.78)} ${f1(-r * 0.62)} Q ${f1(-r * 1.42)} 0 ${f1(-r * 0.78)} ${f1(r * 0.62)}" fill="#e3f1f7" stroke="#8fb3c6" stroke-width="8"/>`;
  o += `<circle r="${r}" fill="#fdf3ea" stroke="#c9b9a6" stroke-width="12"/>`;
  // タペタム（そと）と もうまく（うち）
  o += `<path d="${arc(r * 0.93, 1.25)}" fill="none" stroke="${tap > 0 ? mix('#d9cdbd', CE.tap, tap) : '#d9cdbd'}" stroke-width="${f1(r * 0.075)}" stroke-linecap="round"/>`;
  if (tap > 0.5) for (let i = 0; i < 5; i++) { const a = -1.0 + i * 0.5; o += g(sparkle(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, 15, t + i), { o: tap }); }
  o += `<path d="${arc(r * 0.84, 1.2)}" fill="none" stroke="${mix('#f3c6d0', CE.ret, 0.5 + 0.5 * ret)}" stroke-width="${f1(r * 0.075)}" stroke-linecap="round"/>`;
  // ひとみの まわり（こうさい）と レンズ
  o += `<path d="M ${f1(-r * 0.74)} ${f1(-r * 0.6)} L ${f1(-r * 0.8)} ${f1(-r * 0.2)}" stroke="#c9a53a" stroke-width="22" stroke-linecap="round"/><path d="M ${f1(-r * 0.74)} ${f1(r * 0.6)} L ${f1(-r * 0.8)} ${f1(r * 0.2)}" stroke="#c9a53a" stroke-width="22" stroke-linecap="round"/>`;
  o += `<ellipse cx="${f1(-r * 0.58)}" cy="0" rx="${f1(r * 0.17)}" ry="${f1(r * 0.36)}" fill="#cfe6f3" stroke="#8fb3c6" stroke-width="6"/>`;
  return o;
}
SCENES.push({
  id: 'tapetum',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(3), c3 = cue(4), { x, y, r } = EY;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    const tp = prog(t, c2 + 0.3, 0.6), rt = win(t, cueF(1, 0.45), c2 + 0.2, 0.4);
    out += pop(eyeSec(t, { tap: tp, ret: rt }), t, 0.3, x, y, { d: 0.5 });
    // どの めを きったか：ちいさな ネコ
    out += pop(`<circle r="92" fill="${CE.n2}"/>` + g(catFace(CE.glow, { dim: 0.6 }), { y: 12, s: 0.72 }), t, 0.2, 170, 215);
    out += lab(390, 215, 'ネコの め', prog(t, 0.5, 0.3), { size: 38 });
    out += lab(880, 790, 'めを よこから きった え', win(t, c0 + 1.2, c1 + 0.2, 0.3), { size: 40, col: C.muted });
    // はいる ひかり（きいろ）：ひだりから ひとみを とおって おくへ
    const X0 = 120, XP = x - r * 0.8, XR = x + r * 0.84, XT = x + r * 0.9, inK = eo(prog(t, c1 + 0.3, 1.6));
    const reach = tp > 0 ? XT : XR, xe = lerp(X0, reach, inK);
    if (inK > 0) {
      out += `<line x1="${X0}" y1="${y - 14}" x2="${f1(xe)}" y2="${f1(lerp(y - 14, y, (xe - X0) / (reach - X0)))}" stroke="${CE.beam}" stroke-width="20" stroke-linecap="round" opacity="0.9"/>`;
      out += `<line x1="${X0}" y1="${y - 14}" x2="${f1(xe)}" y2="${f1(lerp(y - 14, y, (xe - X0) / (reach - X0)))}" stroke="#fff7cf" stroke-width="7" stroke-linecap="round"/>`;
      out += lab(330, y - 76, 'ライトの ひかり', prog(t, c1 + 0.5, 0.3), { col: C.ochre, size: 38 });
    }
    // もどる ひかり（みどりの てんせん）
    const bk = prog(t, c2 + 1.4, 1.4);
    if (bk > 0) out += back2(XT, y + 4, lerp(XT, X0, eo(bk)), lerp(y + 4, y + 40, eo(bk)), t, 1, 11);
    out += tag(XP + 4, y - r * 0.3, 700, 140, 'ひとみ', win(t, c1 + 0.6, c2 + 0.2, 0.3), { size: 42 });
    out += tag(x + Math.cos(-0.6) * r * 0.84, y + Math.sin(-0.6) * r * 0.84, 1500, 250, 'もうまく', prog(t, cueF(1, 0.4), 0.3), { size: 46, col: CE.retD });
    out += g(ctext(1500, 320, '（ひかりを かんじる まく）', { size: 34, w: 700, fill: C.muted }), { o: prog(t, cue(2) + 0.3, 0.3) });
    out += tag(x + Math.cos(0.5) * r * 0.93, y + Math.sin(0.5) * r * 0.93, 1520, 500, 'かがみの ような そう', win(t, c2 + 0.8, c3 + 0.1, 0.3), { size: 44, col: CE.tapD });
    out += tag(x + Math.cos(0.5) * r * 0.93, y + Math.sin(0.5) * r * 0.93, 1520, 500, 'タペタム', prog(t, c3 + 0.3, 0.3), { size: 60, col: CE.tapD });
    out += g(ctext(1520, 580, '＝ かがやく じゅうたん', { size: 38, w: 900, fill: CE.tapD }), { o: prog(t, cueF(4, 0.45), 0.3) });
    out += lab(430, y + 110, 'はねかえった ひかり', prog(t, c2 + 2.2, 0.3), { col: CE.tapD, size: 38 });
    out += kidShow('K', t, 1720, 990, { s: 0.75, start: cue(5) - 0.2, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 5. 2かい つかまえる → くらくても みえる（ひとの やく 6ぶんの 1）
const TW = { rx: 900, rw: 150, tx: 1120, tw: 46, y0: 300, dy: 90, n: 5 };
function roomPic(id, dark) {
  let o = `<clipPath id="${id}"><rect x="-340" y="-190" width="680" height="380" rx="24"/></clipPath><g clip-path="url(#${id})"><rect x="-340" y="-190" width="680" height="380" fill="#efe3c8"/><rect x="-340" y="90" width="680" height="100" fill="#c9a877"/>`;
  o += `<rect x="-290" y="-150" width="170" height="130" fill="#9fc4de" stroke="#fffaf0" stroke-width="10"/><rect x="-60" y="-10" width="300" height="110" rx="26" fill="#6f9a8a"/><rect x="-80" y="30" width="340" height="80" rx="22" fill="#84b2a0"/>`;
  o += `<circle cx="-200" cy="130" r="30" fill="#e8663c"/><path d="M -200 100 A 30 30 0 0 1 -200 160" fill="none" stroke="#fff" stroke-width="6"/><rect x="250" y="-40" width="18" height="140" fill="#7a5a3a"/><circle cx="259" cy="-70" r="46" fill="#4f9a55"/>`;
  return o + `<rect x="-340" y="-190" width="680" height="380" fill="#0b1020" opacity="${dark}"/></g>`;
}
SCENES.push({
  id: 'twice',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), { rx, rw, tx, tw: tW, y0, dy, n } = TW;
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      const catching = t > c1;
      let a = `<rect x="${rx}" y="${y0 - 70}" width="${rw}" height="${dy * (n - 1) + 140}" rx="30" fill="#fbd9e0" stroke="${CE.ret}" stroke-width="6"/>`;
      a += `<rect x="${tx}" y="${y0 - 70}" width="${tW}" height="${dy * (n - 1) + 140}" rx="14" fill="${CE.tap}"/>`;
      for (let i = 0; i < 6; i++) a += sparkle(tx + tW / 2, y0 - 40 + i * 88, 13, t + i * 0.7);
      a += lab(rx + rw / 2, y0 - 122, 'もうまく', 1, { col: CE.retD, size: 42 }) + lab(tx + 140, y0 - 122, 'タペタム', 1, { col: CE.tapD, size: 42 });
      // ひかりの つぶ。P びょうごとに 1つ、ひだりから。
      const P = 0.9, V = 620, XS = 150, XC = rx + rw / 2, XM = tx, nb = Math.floor((t - c0 - 0.3) / P);
      const flash = Array(n).fill(0), hit = Array(n).fill(0);
      let balls = '';
      for (let i = Math.max(0, nb - 6); i <= nb; i++) {
        const ts = c0 + 0.3 + i * P, age = t - ts, ln = (i * 3) % n, yy = y0 + ln * dy, d = age * V;
        const first = ts > c1 && i % 2 === 0;           // 1かいめで つかまる つぶ
        const d1 = XC - XS, d2 = XM - XS, d3 = d2 + (XM - XC);
        let bx, col = CE.beam;
        if (d < d1) bx = XS + d;
        else if (first) { hit[ln] = 1; flash[ln] = Math.max(flash[ln], 1 - clamp((d - d1) / V / 0.7)); continue; }
        else if (d < d2) bx = XS + d;
        else if (d < d3 || ts <= c1) { bx = XM - (d - d2); col = CE.glow; if (bx < XS - 100) continue; }
        else { hit[ln] = 2; flash[ln] = Math.max(flash[ln], 1 - clamp((d - d3) / V / 0.7)); continue; }
        balls += ballG(bx, yy, col, 15);
      }
      for (let k = 0; k < n; k++) {
        const yy = y0 + k * dy;
        a += `<rect x="${rx + 30}" y="${yy - 26}" width="${rw - 60}" height="52" rx="26" fill="${mix('#f4a9b9', '#ffe27a', flash[k])}" stroke="${CE.retD}" stroke-width="5"/>`;
        if (flash[k] > 0.05 && hit[k]) a += g(text(0, 0, hit[k] === 1 ? '1かいめ' : '2かいめ！', { size: 38, w: 900, fill: hit[k] === 1 ? C.ochre : CE.tapD }), { x: rx - 150, y: yy - 46, o: flash[k] });
      }
      a += balls;
      a += g(arrow2(400, y0 - 122, 640, y0 - 122, C.ochre, 12) + lab(290, y0 - 122, 'ひかり', 1, { col: C.ochre, size: 40 }), { o: prog(t, c0 + 0.3, 0.3) });
      a += lab(520, 790, 'はねかえって もう いちど とおる', win(t, cueF(0, 0.45), c1 + 0.2, 0.3), { col: CE.tapD, size: 44 });
      a += lab(520, 790, '2かいめで つかまえる チャンス', prog(t, cueF(1, 0.4), 0.3), { col: CE.tapD, size: 44 });
      a += lab(1500, 420, 'ひかりを かんじる', catching ? 1 : 0, { col: CE.retD, size: 36 }) + (catching ? g(ctext(1500, 480, 'さいぼうが ひかる', { size: 34, w: 700, fill: C.muted }), {}) : '');
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      let b = lab(960, 170, 'うすぐらい へやで…', 1, { size: 46, col: C.blueUi });
      b += pop(roomPic('rh', 0.9), t, c2 + 0.2, 500, 420) + pop(roomPic('rc', 0.42), t, c2 + 0.6, 1420, 420);
      b += lab(500, 660, 'ひとの め：みえにくい', prog(t, c2 + 0.5, 0.3), { size: 42, col: '#4a5677' }) + lab(1420, 660, 'ネコの め：よく みえる', prog(t, c2 + 0.9, 0.3), { size: 42, col: CE.tapD });
      // あかるさ くらべ
      const co = prog(t, c3 + 0.3, 0.4);
      if (co > 0) {
        let c = '';
        for (let i = 0; i < 6; i++) c += `<circle cx="${300 + i * 68}" cy="760" r="26" fill="${CE.beam}" stroke="${C.ochre}" stroke-width="5"/>`;
        for (let i = 0; i < 6; i++) c += `<circle cx="${1100 + i * 68}" cy="760" r="26" fill="${i === 0 ? CE.beam : '#e9e2d2'}" stroke="${i === 0 ? C.ochre : '#cdbfa5'}" stroke-width="5"/>`;
        c += ctext(860, 742, 'ひつような', { size: 34, w: 900, fill: C.muted }) + ctext(860, 786, 'あかるさ', { size: 34, w: 900, fill: C.muted });
        c += pop(badge('やく 6ぶんの 1', { fill: CE.tapD, size: 44 }), t, cueF(3, 0.45), 1700, 762);
        b += g(c, { o: co });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. はねかえった ひかりは きた ほうへ もどる：ライトの うしろの ひとに ひかって みえる
SCENES.push({
  id: 'behind', night: true,
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), SX = 230, SY = 700, CX = 1580, CY = 700, [hx, hy] = handOf(SX, SY, 0.5);
    let out = nightBg('bb', 40) + moon(1700, 160, 0.8);
    out += `<path d="M 0 610 Q 960 560 1920 610 L 1920 1080 L 0 1080 Z" fill="#2f4a3f"/>`;
    const tx = hx + 70, ty = hy, ex = CX - 36, ey = CY - 176;
    out += beam('bh', tx, ty, ex, ey, 20, 120, 1);
    out += g(catSit(t, CE.glow, { dim: 0.6 }), { x: CX, y: CY, s: 0.9 });
    // もどる ひかり：ネコの め → ライトの ほうへ
    const ro = prog(t, c0 + 0.6, 0.5);
    out += back2(ex - 40, ey + 16, tx + 10, ty - 36, t, ro, 11);
    out += lab(900, 430, 'きた ほうへ もどる', win(t, c0 + 1.2, c1 + 0.2, 0.3), { col: CE.tapD, size: 44 });
    out += kidShow('S', t, SX, SY, { s: 0.5, start: -1, n: 0, pose: 'point', look: [8, -3], bubble: false });
    out += g(torch(1), { x: tx, y: ty, s: 0.5, r: Math.atan2(ey - ty, ex - tx) * 180 / Math.PI });
    out += lab(SX + 30, SY + 62, 'ライトの うしろ', prog(t, c1 + 0.3, 0.3), { size: 36, col: C.ochre });
    // それぞれに みえる ネコ
    const view = (eye, col) => `<circle r="104" fill="${CE.n1}" stroke="${col}" stroke-width="8"/>` + g(catFace(eye, { dim: 0.7 }), { y: 14, s: 0.8 });
    out += pop(view(CE.glow, CE.glowD) + text(130, 4, 'ひかって みえる', { size: 38, w: 900, fill: '#fffaf0', anchor: 'start' }) + `<path d="M -70 84 L -150 200" stroke="${CE.glowD}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14"/>`, t, c1 + 0.6, 470, 230);
    const BX = 700, BY = 845;
    out += kidShow('B', t, BX, BY, { s: 0.5, start: c2 - 0.2, n: 1, look: [8, -6], side: 'right', size: 42 });
    out += lab(BX, 590, 'よこに はなれた ひと', win(t, c2 + 0.3, cueE(2) + 0.1, 0.3), { size: 36, col: '#4a5677' });
    out += pop(view(null, '#8a92ad') + text(130, 4, 'あまり ひからない', { size: 38, w: 900, fill: '#fffaf0', anchor: 'start' }) + `<path d="M -110 -6 L -300 -30" stroke="#8a92ad" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14"/>`, t, c2 + 0.8, 1080, 730);
    return out + topBadge(true);
  },
});

// 7. タペタムが ある どうぶつ・ない どうぶつ
const eyes2 = (dx, y, r, col) => col ? catEye(-dx, y, r, col) + catEye(dx, y, r, col) : `<circle cx="${-dx}" cy="${y}" r="${r * 0.6}" fill="${C.ink}"/><circle cx="${dx}" cy="${y}" r="${r * 0.6}" fill="${C.ink}"/>`;
const ANI = {
  dog: e => `<ellipse cx="-74" cy="-6" rx="26" ry="56" fill="#8a5a34" transform="rotate(14 -74 -6)"/><ellipse cx="74" cy="-6" rx="26" ry="56" fill="#8a5a34" transform="rotate(-14 74 -6)"/><ellipse rx="72" ry="70" fill="#c99a62"/><ellipse cx="0" cy="30" rx="40" ry="32" fill="#efdcc0"/><ellipse cx="0" cy="16" rx="13" ry="9" fill="${C.ink}"/><path d="M 0 25 Q -4 44 -18 40 M 0 25 Q 4 44 18 40" stroke="${C.ink}" stroke-width="4" fill="none" stroke-linecap="round"/>` + eyes2(30, -18, 14, e),
  cow: e => `<path d="M -50 -62 Q -84 -86 -74 -112 M 50 -62 Q 84 -86 74 -112" stroke="#e8dfc9" stroke-width="16" fill="none" stroke-linecap="round"/><ellipse cx="-88" cy="-34" rx="30" ry="15" fill="#3c3a37" transform="rotate(-18 -88 -34)"/><ellipse cx="88" cy="-34" rx="30" ry="15" fill="#fff" transform="rotate(18 88 -34)"/><ellipse rx="66" ry="76" fill="#fffdf6"/><path d="M -66 -10 Q -60 -76 -6 -74 Q 2 -30 -30 0 Q -52 10 -66 -10 Z" fill="#3c3a37"/><ellipse cx="0" cy="44" rx="50" ry="32" fill="#f0b3ba"/><ellipse cx="-18" cy="42" rx="7" ry="10" fill="#b8727c"/><ellipse cx="18" cy="42" rx="7" ry="10" fill="#b8727c"/>` + eyes2(32, -16, 14, e),
  horse: e => `<path d="M -46 -70 L -40 -118 L -14 -82 Z M 46 -70 L 40 -118 L 14 -82 Z" fill="#8a5a34"/><ellipse rx="54" ry="90" fill="#a8703f"/><path d="M -12 -92 Q 0 -40 -8 -10 Q 10 -40 12 -92 Z" fill="#4a3320"/><ellipse cx="0" cy="62" rx="42" ry="34" fill="#7a4e2a"/><ellipse cx="-16" cy="64" rx="6" ry="9" fill="#3a2414"/><ellipse cx="16" cy="64" rx="6" ry="9" fill="#3a2414"/>` + eyes2(36, -22, 13, e),
  croc: e => `<path d="M -110 10 Q -110 -14 -60 -18 L 40 -30 Q 60 -64 92 -50 Q 112 -30 108 6 Q 100 40 40 40 L -80 34 Q -110 30 -110 10 Z" fill="#5c9a4f"/><path d="M -104 16 L 60 16" stroke="#2f5a2a" stroke-width="5" stroke-linecap="round"/><path d="M -90 16 l 9 13 l 9 -13 l 9 13 l 9 -13 l 9 13 l 9 -13 l 9 13 l 9 -13 l 9 13 l 9 -13" fill="#fff" stroke="none"/><circle cx="-98" cy="-6" r="5" fill="#2f5a2a"/>` + (e ? catEye(72, -30, 15, e) : ''),
  human: () => `<circle r="72" fill="#f6d2b8"/><path d="M -73 -4 Q -80 -80 0 -80 Q 80 -80 73 -4 Q 60 -44 0 -50 Q -60 -44 -73 -4 Z" fill="#5a4136"/><path d="M -14 32 Q 0 44 14 32" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-44" cy="22" r="11" fill="#f3a9a0" opacity="0.7"/><circle cx="44" cy="22" r="11" fill="#f3a9a0" opacity="0.7"/>` + eyes2(26, -2, 13, null),
  monkey: () => `<circle cx="-74" cy="-4" r="26" fill="#8a5a34"/><circle cx="74" cy="-4" r="26" fill="#8a5a34"/><circle cx="-74" cy="-4" r="14" fill="#e9c3a0"/><circle cx="74" cy="-4" r="14" fill="#e9c3a0"/><circle r="72" fill="#8a5a34"/><path d="M 0 -30 Q -52 -52 -50 0 Q -50 54 0 56 Q 50 54 50 0 Q 52 -52 0 -30 Z" fill="#e9c3a0"/><path d="M -16 30 Q 0 42 16 30" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-5" cy="14" r="3" fill="${C.ink}"/><circle cx="5" cy="14" r="3" fill="${C.ink}"/>` + eyes2(22, -8, 12, null),
  bird: () => `<circle r="70" fill="#6fb0e0"/><ellipse cx="0" cy="26" rx="42" ry="34" fill="#eaf4fb"/><path d="M -16 4 L 16 4 L 0 34 Z" fill="#f2a43a"/><path d="M -10 -68 Q 0 -100 14 -70 Z" fill="#6fb0e0"/>` + eyes2(28, -14, 12, null),
  pig: () => `<path d="M -66 -40 L -84 -92 L -30 -66 Z M 66 -40 L 84 -92 L 30 -66 Z" fill="#f09fae"/><circle r="74" fill="#f8bcc6"/><ellipse cx="0" cy="22" rx="34" ry="25" fill="#f09fae"/><ellipse cx="-12" cy="22" rx="6" ry="9" fill="#b8626f"/><ellipse cx="12" cy="22" rx="6" ry="9" fill="#b8626f"/>` + eyes2(32, -18, 12, null),
};
SCENES.push({
  id: 'animals',
  draw(t) {
    const c0 = cue(0), c1 = cue(2), c2 = cue(3), c3 = cue(5);
    let out = `<rect width="1920" height="1080" fill="#f3efe6"/>` + topBadge();
    // ある（よる）
    const LX = 60, LW = 1040, PY = 150, PH = 640;
    out += `<clipPath id="al"><rect x="${LX}" y="${PY}" width="${LW}" height="${PH}" rx="36"/></clipPath><g clip-path="url(#al)"><rect x="${LX}" y="${PY}" width="${LW}" height="${PH}" fill="${CE.n2}"/>${stars(4, 40)}</g>`;
    out += pop(badge('タペタムが ある', { fill: CE.tapD, size: 46 }), t, 0.3, LX + LW / 2, PY + 70);
    const flick = Math.sin(t * 2.4) > 0;
    const yes = [['ネコ', g(catFace(t > c1 && flick ? '#ffb84a' : CE.glow, { dim: 0.5 }), { s: 0.95, y: 6 }), 170, 400, 0.2], ['イヌ', ANI.dog(CE.glow), 375, 400, cueF(0, 0.25) - c0], ['ウシ', ANI.cow(CE.glow), 585, 400, cueF(0, 0.45) - c0],
      ['ウマ', ANI.horse(CE.glow), 790, 392, cueF(0, 0.6) - c0], ['ワニ', ANI.croc(t > c1 ? (flick ? CE.croc : '#ff9ab8') : CE.glow), 985, 410, cueF(0, 0.75) - c0]];
    yes.forEach(([nm, ic, x, y, d]) => { out += pop(ic + ctext(0, 128, nm, { size: 40, w: 900, fill: '#fffaf0' }), t, c0 + d, x, y, { s: 0.8 }); });
    // いろ
    out += lab(580, 610, 'ネコ … きみどりや、きいろっぽい オレンジ', prog(t, c1 + 0.3, 0.3), { size: 36, col: CE.tapD });
    out += lab(580, 700, 'ワニ … あかい オレンジ から ピンク', prog(t, cueF(2, 0.55), 0.3), { size: 36, col: '#d4502a' });
    out += lab(580, 610, 'ひかる いろは どうぶつで ちがう', win(t, cue(1) + 0.3, c1 + 0.1, 0.3), { size: 38, col: C.ochre });
    // ない（ひる）
    const RX = 1140, RW = 720, ro = prog(t, c2 - 0.1, 0.4);
    if (ro > 0) {
      let r = `<rect x="${RX}" y="${PY}" width="${RW}" height="${PH}" rx="36" fill="#cfe6f3"/>`;
      r += pop(badge('タペタムが ない', { fill: '#4a5677', size: 46 }), t, c2 + 0.1, RX + RW / 2, PY + 70);
      [['ひと', ANI.human(), 1320, 370, cueF(3, 0.3)], ['サル', ANI.monkey(), 1680, 370, cueF(4, 0.05)], ['とり', ANI.bird(), 1320, 580, cueF(4, 0.3)], ['ブタ', ANI.pig(), 1680, 580, cueF(4, 0.55)]].forEach(([nm, ic, x, y, f]) => { r += pop(ic + ctext(0, 122, nm, { size: 40, w: 900, fill: C.ink }), t, f, x, y, { s: 0.8 }); });
      const so = prog(t, c3 + 0.3, 0.4);
      if (so > 0) r += g(sunDisc(1500, 475, 40, 0) + lab(1500, 736, 'ひるに うごく どうぶつが おおい', 1, { size: 36, col: C.ochre }), { o: so });
      out += g(r, { o: ro });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(5);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['もうまくの うしろに タペタム', CE.tapD], ['ひかりを はねかえす', C.ochre], ['くらくても よく みえる', C.blueUi]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const photo = `<rect x="-56" y="-46" width="112" height="92" rx="8" fill="#fff" stroke="${C.ink}" stroke-width="6"/><rect x="-46" y="-36" width="92" height="62" fill="${CE.n2}"/>` + g(catFace(CE.glow, { dim: 0.6 }), { y: 0, s: 0.3 });
      const cmp = g(catEye(0, 0, 20, CE.glow), { x: -30 }) + `<circle cx="30" cy="0" r="20" fill="#fff" stroke="${C.ink}" stroke-width="5"/><circle cx="30" cy="0" r="9" fill="#6b4a2f"/>`;
      const items = [
        [photo, 'よるに とった ペットや かぞくの しゃしんを みる', C.ink, c1, ''],
        [cmp, 'ネコや イヌの めは なにいろ？ ひとの めと くらべる', C.ink, c2, ''],
        [warnIcon(0.9), 'どうぶつの めに ライトや フラッシュを', C.red, c3, 'ちかくから あてない（まぶしくて こわがる）'],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1180, 52, 900)));
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -22 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 36, sub, { size: sz, w: 900, anchor: 'start', fill: col }) : ''), t, st, 230, 340 + i * 150);
      });
      const fo = prog(t, c4, 0.4);
      if (fo > 0) {
        const s = 'ネコの めの おくには、よるの ための かがみ';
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
    const pg = 'くわしくは サイトの「ネコの めは、どうして くらい ところで ひかるの？」へ';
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
