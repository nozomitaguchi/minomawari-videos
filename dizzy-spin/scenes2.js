// みのまわり図鑑 動画「ぐるぐる回ると、どうして目が回るの？」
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
const sparkle = (x, y, r, t, col = '#fff') => { const k = 0.7 + 0.3 * Math.sin(t * 9); return `<path d="M ${x} ${f1(y - r * k)} L ${f1(x + r * 0.22)} ${f1(y - r * 0.22)} L ${f1(x + r * k)} ${y} L ${f1(x + r * 0.22)} ${f1(y + r * 0.22)} L ${x} ${f1(y + r * k)} L ${f1(x - r * 0.22)} ${f1(y + r * 0.22)} L ${f1(x - r * k)} ${y} L ${f1(x - r * 0.22)} ${f1(y - r * 0.22)} Z" fill="${col}"/>`; };

// ---------- この動画の色と絵 ----------
// 色の約束：くだ＝ピンク、えき＝みずいろ、ゼリーの ふた＝きいろ、け＝こげちゃ、あたま（くだ）の うごき＝あか、えきの うごき＝あお
const CD = { tube: '#f2a6b4', tubeD: '#d67f90', fluid: '#cfeaf8', fluidD: '#3f95cf', jelly: '#f7dc7a', jellyD: '#c79a1e', hair: '#5b4636', head: '#e8412c', bg: '#f3efe6', room: '#f6ead2', floor: '#d9bd8e', A: '#e8663c', B: '#3f8fd0', Cc: '#3f9d62' };
const softBg = (c = CD.bg) => `<rect width="1920" height="1080" fill="${c}"/>`;
// まるい やじるし（中心 0,0、半径 r、a0→a1 ど。みぎまわりが プラス）
function arcArrow(r, a0, a1, col, w = 12) {
  const rad = a => a * Math.PI / 180, p = a => [Math.cos(rad(a)) * r, Math.sin(rad(a)) * r], [x0, y0] = p(a0), [x1, y1] = p(a1), cw = a1 > a0;
  const ta = rad(a1) + (cw ? Math.PI / 2 : -Math.PI / 2), h = w * 2.4;
  return `<path d="M ${f1(x0)} ${f1(y0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${cw ? 1 : 0} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(x1 + Math.cos(ta) * h)} ${f1(y1 + Math.sin(ta) * h)} L ${f1(x1 + Math.cos(ta + 2.2) * h * 0.8)} ${f1(y1 + Math.sin(ta + 2.2) * h * 0.8)} L ${f1(x1 + Math.cos(ta - 2.2) * h * 0.8)} ${f1(y1 + Math.sin(ta - 2.2) * h * 0.8)} Z" fill="${col}"/>`;
}
// うえから みた あたま（まえは うえ。原点は まんなか）
function headTop(r) {
  return `<ellipse cx="${-r}" cy="6" rx="${f1(r * 0.16)}" ry="${f1(r * 0.24)}" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/><ellipse cx="${r}" cy="6" rx="${f1(r * 0.16)}" ry="${f1(r * 0.24)}" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/>` +
    `<path d="M ${f1(-r * 0.16)} ${f1(-r * 0.96)} Q 0 ${f1(-r * 1.3)} ${f1(r * 0.16)} ${f1(-r * 0.96)} Z" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="3"/>` +
    `<circle r="${r}" fill="${CH.skin}"/><path d="M ${f1(-r * 0.97)} ${f1(-r * 0.24)} Q 0 ${f1(-r * 0.75)} ${f1(r * 0.97)} ${f1(-r * 0.24)} A ${r} ${r} 0 1 1 ${f1(-r * 0.97)} ${f1(-r * 0.24)} Z" fill="${CH.hairG}"/>` +
    `<ellipse cx="${f1(r * 0.5)}" cy="${f1(r * 1.05)}" rx="${f1(r * 0.2)}" ry="${f1(r * 0.34)}" fill="${CH.hairG}" transform="rotate(-24 ${f1(r * 0.5)} ${f1(r * 1.05)})"/><circle cx="${f1(r * 0.42)}" cy="${f1(r * 0.8)}" r="${f1(r * 0.1)}" fill="${CH.clip}"/>`;
}
// くだを わに して うえから みた ず。th: くだ（あたま）の かくど、tf: えきの かくど、lean: ふたの たおれ（ど）
function ringCanal(t, { th = 0, tf = 0, lean = 0, R = 210, W = 84, bg = CD.bg, head = true, glow = 0 } = {}) {
  const ro = R + W / 2, ri = R - W / 2, rad = a => a * Math.PI / 180;
  let o = `<circle r="${ro + 10}" fill="${CD.tube}"/><circle r="${ro - 2}" fill="${CD.fluid}"/><circle r="${ri + 2}" fill="${CD.tube}"/><circle r="${ri - 10}" fill="${bg}"/>`;
  // えきの つぶ
  for (let i = 0; i < 16; i++) { const a = rad(tf + i * 22.5), rr = R + (i % 2 ? 14 : -14); o += `<circle cx="${f1(Math.cos(a) * rr)}" cy="${f1(Math.sin(a) * rr)}" r="${i % 4 === 0 ? 9 : 6.5}" fill="${CD.fluidD}" opacity="${i % 4 === 0 ? 0.95 : 0.6}"/>`; }
  // くだ（しるし と ふた）は あたまと いっしょに まわる
  let tb = '';
  for (let i = 0; i < 12; i++) { const a = rad(i * 30 + 15); tb += `<line x1="${f1(Math.cos(a) * (ro + 1))}" y1="${f1(Math.sin(a) * (ro + 1))}" x2="${f1(Math.cos(a) * (ro + 9))}" y2="${f1(Math.sin(a) * (ro + 9))}" stroke="${CD.tubeD}" stroke-width="7" stroke-linecap="round"/><line x1="${f1(Math.cos(a) * (ri - 1))}" y1="${f1(Math.sin(a) * (ri - 1))}" x2="${f1(Math.cos(a) * (ri - 9))}" y2="${f1(Math.sin(a) * (ri - 9))}" stroke="${CD.tubeD}" stroke-width="7" stroke-linecap="round"/>`; }
  let cup = `<ellipse cx="0" cy="0" rx="40" ry="13" fill="${CD.tubeD}"/>`;
  let lid = `<rect x="-26" y="2" width="52" height="${W - 16}" rx="24" fill="${CD.jelly}" stroke="${CD.jellyD}" stroke-width="4" opacity="0.92"/>`;
  [-15, -5, 5, 15].forEach(x => { lid += `<line x1="${x}" y1="4" x2="${f1(x * 0.8)}" y2="${f1(W * 0.52)}" stroke="${CD.hair}" stroke-width="4.5" stroke-linecap="round"/>`; });
  if (glow > 0) cup += `<circle cx="0" cy="${W * 0.4}" r="${W * 0.75}" fill="${C.yellow}" opacity="${f2(0.35 * glow)}" filter="url(#soft)"/>`;
  tb += `<g transform="translate(0 ${-ro + 3})">${cup}<g transform="rotate(${f1(lean)})">${lid}</g></g>`;
  if (head) tb += headTop(ri - 52);
  return o + `<g transform="rotate(${f1(th)})">${tb}</g>`;
}
// のう
const brainIcon = (s = 1) => `<g transform="scale(${s})"><path d="M -62 6 Q -76 -34 -40 -50 Q -22 -74 10 -62 Q 44 -72 60 -40 Q 82 -16 62 14 Q 60 44 26 46 Q 0 58 -26 46 Q -58 44 -62 6 Z" fill="#f4a9b8" stroke="#c9667c" stroke-width="5"/><path d="M -36 -22 Q -18 -40 -4 -22 Q 10 -6 26 -24 M -40 14 Q -22 -2 -6 14 Q 8 28 28 10 M 6 -48 Q 14 -36 6 -26" fill="none" stroke="#c9667c" stroke-width="5" stroke-linecap="round"/></g>`;
// ぐるぐるの め
const swirl = (r, col = C.ink, w = 4) => { let d = ''; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4.4, rr = r * i / 40; d += (i ? ' L ' : 'M ') + f1(Math.cos(a) * rr) + ' ' + f1(Math.sin(a) * rr); } return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
const dizzyFace = (t) => `<circle r="92" fill="${CH.skin}"/><path d="M -93 -2 Q -98 -98 0 -100 Q 98 -98 93 -2 Q 88 -40 64 -56 Q 30 -70 0 -68 Q -30 -70 -64 -56 Q -88 -40 -93 -2 Z" fill="${CH.hairG}"/><circle cx="-34" cy="4" r="19" fill="#fff"/><circle cx="34" cy="4" r="19" fill="#fff"/>` +
  `<g transform="translate(-34 4) rotate(${f1(t * 200)})">${swirl(16)}</g><g transform="translate(34 4) rotate(${f1(t * 200 + 90)})">${swirl(16)}</g><path d="M -20 46 q 7 -9 14 0 t 14 0 t 12 0" fill="none" stroke="${CH.line}" stroke-width="5" stroke-linecap="round"/>`;
const OPTS = [['①', 'みみの おくの えきが まだ まわって いる'], ['②', 'おなかの なかが ゆれて いる'], ['③', 'あたまの ほねが ゆれて いる']];
// きまった はやさで かくどを つみあげる。hw(t): あたまの はやさ 0〜1、rw(t): えきの ずれ（えき − あたま）
function spinSim(t, hw, rw, WS = 150) {
  let th = 0, tf = 0; const dt = 1 / 30, n = Math.max(0, Math.floor(t / dt));
  for (let i = 0; i < n; i++) { const u = i * dt, h = hw(u); th += h * WS * dt; tf += (h + rw(u)) * WS * dt; }
  const h = hw(t), r = rw(t); th += h * WS * (t - n * dt); tf += (h + r) * WS * (t - n * dt);
  return { th, tf, h, f: h + r, lean: -34 * r };
}
// みぎの らん：はやさ くらべ と のうへの しらせ
function spinPanel(t, S, { o = 1, msg = '', sub = '', hot = 0 } = {}) {
  if (o <= 0) return '';
  const X = 1170, bar = (y, name, col, v) => text(X, y, name, { size: 40, w: 900, anchor: 'start', fill: col }) + `<rect x="${X + 150}" y="${y - 22}" width="470" height="44" rx="22" fill="#fff" stroke="${col}" stroke-width="4"/><rect x="${X + 156}" y="${y - 16}" width="${f1(Math.max(0, 458 * clamp(v)))}" height="32" rx="16" fill="${col}"/>`;
  let p = lab(X + 310, 210, 'はやさ くらべ', 1, { size: 38, col: C.muted });
  p += bar(300, 'くだ', CD.head, S.h) + bar(380, 'えき', CD.fluidD, S.f);
  p += g(card(680, 230, { fill: hot > 0.5 ? '#fff6d8' : '#fff' }), { x: X + 310, y: 560 }) + g(brainIcon(1.25), { x: X + 90, y: 560 });
  p += text(X + 200, 470, 'のうへの しらせ', { size: 30, w: 900, anchor: 'start', fill: C.muted });
  if (msg) p += text(X + 200, sub ? 546 : 570, msg, { size: fit(msg, 420, 50, 900), w: 900, anchor: 'start', fill: hot > 0.5 ? CD.head : C.muted });
  if (sub) p += text(X + 200, 610, sub, { size: fit(sub, 420, 34, 700), w: 700, anchor: 'start', fill: C.muted });
  return g(p, { o });
}
const RX = 600, RY = 462;
function spinStage(t, S, opt = {}) {
  let o = g(ringCanal(t, { th: S.th, tf: S.tf, lean: S.lean, bg: CD.bg, glow: Math.min(1, Math.abs(S.lean) / 14) }), { x: RX, y: RY });
  if (S.h > 0.05) o += g(arcArrow(300, -62, -18, CD.head, 14), { x: RX, y: RY, o: clamp(S.h * 2) });
  if (S.f > 0.05) o += g(arcArrow(300, 118, 162, CD.fluidD, 14), { x: RX, y: RY, o: clamp(S.f * 2) });
  return o;
}

// 1. つかみ：ぐるぐる まわって ぴたっと とまると、けしきが まわって みえる
function room() {
  let o = `<rect x="-400" y="-300" width="2720" height="1140" fill="${CD.room}"/><rect x="-400" y="790" width="2720" height="700" fill="${CD.floor}"/><rect x="-400" y="778" width="2720" height="14" fill="#c4a373"/>`;
  o += `<rect x="1180" y="220" width="360" height="300" rx="10" fill="#bfe0f2" stroke="#fffaf0" stroke-width="16"/><line x1="1360" y1="220" x2="1360" y2="520" stroke="#fffaf0" stroke-width="10"/><line x1="1180" y1="370" x2="1540" y2="370" stroke="#fffaf0" stroke-width="10"/>` + cloud(1270, 300, 0.4);
  o += `<rect x="820" y="260" width="190" height="150" rx="6" fill="#fff" stroke="#b98a52" stroke-width="12"/><circle cx="880" cy="330" r="30" fill="#f6b500"/><path d="M 900 390 L 950 320 L 1000 390 Z" fill="#6fba68"/>`;
  o += `<g transform="translate(0 -48)"><rect x="1630" y="700" width="90" height="130" rx="10" fill="#c0624c"/><path d="M 1675 700 Q 1600 600 1620 520 Q 1670 590 1675 700 Q 1690 580 1750 540 Q 1740 640 1675 700" fill="#4f9a55"/></g>`;
  o += `<g transform="translate(0 -48)"><rect x="60" y="600" width="250" height="230" rx="10" fill="#b98a52"/><rect x="78" y="620" width="214" height="90" fill="#e9d5b0"/><rect x="78" y="726" width="214" height="90" fill="#e9d5b0"/><rect x="96" y="640" width="26" height="70" fill="#e0715f"/><rect x="126" y="650" width="22" height="60" fill="#35657f"/><rect x="152" y="636" width="30" height="74" fill="#5f9e86"/><circle cx="230" cy="786" r="30" fill="#e8663c"/></g>`;
  return o;
}
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), X = 700, Y = 800, S = 0.62;
    const sp0 = c0 + 0.5, spD = Math.max(1.5, cueE(0) - 0.9 - sp0), turns = Math.max(2, Math.round(spD * 1.3)), sp = prog(t, sp0, spD), ang = sp * turns * Math.PI * 2;
    const stopT = sp0 + spD, u = t - stopT, dz = u > 0 ? Math.exp(-u / 9) : 0;
    // けしき：とまった あと ゆれて まわって みえる
    const br = u > 0 ? Math.sin(u * 1.9) * 7 * dz : 0, bx = u > 0 ? Math.sin(u * 1.3 + 1) * 110 * dz : 0;
    let out = `<g transform="translate(${f1(bx)} 0) rotate(${f1(br)} 960 700)">${room()}</g>`;
    // まわって いる あいだの せん
    if (sp > 0 && sp < 1) out += `<ellipse cx="${X}" cy="${Y - 8}" rx="170" ry="34" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="90 60" stroke-dashoffset="${f1(-t * 700)}" opacity="0.9"/><ellipse cx="${X}" cy="${Y - 250}" rx="150" ry="30" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="70 80" stroke-dashoffset="${f1(-t * 700)}" opacity="0.7"/>`;
    const cs = sp > 0 && sp < 1 ? Math.cos(ang) : 1, sway = u > 0 ? Math.sin(u * 2.6) * 7 * dz : 0;
    let kid = kidShow('S', t, X, Y, { s: S, start: -1, n: 0, enter: 'pop', bubble: false, pose: sp > 0 && sp < 1 ? 'cheer' : (u > 0 ? 'shrug' : 'stand'), mouth: u > 0 ? 'o' : 'smile', eyes: u > 0 && u < 14 ? 'closed' : 'open' });
    const hx = X, hy = Y - 360 * S;
    if (cs < 0) kid += `<circle cx="${hx}" cy="${hy}" r="${92 * S}" fill="${CH.hairG}"/>`;
    if (u > 0 && u < 14) kid += `<circle cx="${hx - 34 * S}" cy="${hy + 4 * S}" r="${17 * S}" fill="#fff"/><circle cx="${hx + 34 * S}" cy="${hy + 4 * S}" r="${17 * S}" fill="#fff"/><g transform="translate(${hx - 34 * S} ${hy + 4 * S}) rotate(${f1(t * 240)})">${swirl(14 * S, C.ink, 3)}</g><g transform="translate(${hx + 34 * S} ${hy + 4 * S}) rotate(${f1(t * 240 + 80)})">${swirl(14 * S, C.ink, 3)}</g>`;
    out += `<g transform="translate(${X} ${Y}) rotate(${f1(sway)}) scale(${f2(Math.abs(cs) < 0.08 ? 0.08 : cs)} 1) translate(${-X} ${-Y})">${kid}</g>`;
    out += talkBubble('S', X + 250, hy - 170, X + 40, hy - 92 * S - 8, 46);
    out += lab(X, 150, 'ぐるぐる ぐるぐる…', win(t, sp0 + 0.2, stopT, 0.25), { size: 50, col: C.blueUi });
    out += burst(X + 40, 150, 'ぴたっ', t, stopT, { col: C.red, size: 60, end: c1 + 0.3 });
    out += lab(1180, 150, 'けしきが まわって みえる', win(t, c1 + 0.5, c3, 0.3), { size: 48, col: C.redUi });
    out += lab(1180, 150, 'とまって いるのに どうして？', prog(t, c3 + 1.0, 0.3), { size: 48, col: C.redUi });
    out += pop(bigQ(150), t, c3 + 0.8, 470, 420);
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += g(softBg('#fdf3dc'), { o: eo(tk) });
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">ぐるぐる</tspan> まわると、</text>`, { x: 960, y: 340, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.redUi}">めが まわる</tspan>の？</text>`, { x: 960, y: 500, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(dizzyFace(t), t, tt0 + 1.6, 960, 740, { s: 1.1 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'とまったのに どうして めが まわるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const kx = 1680, ky = 370;
    out += pop(`<circle r="150" fill="#fdf3dc" stroke="#ead9b0" stroke-width="6"/>` + g(dizzyFace(t), { y: 8, s: 1.15 }), t, cue(0) + 0.6, kx, ky);
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1850, y: 220, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    out += burst(1400, 802, 'みみの おくを のぞくと…', t, cue(4) + 0.3, { col: C.blueUi, size: 26 });
    out += kidShow('B', t, 1800, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 660, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. みみの おくの 3つの はんえんの くだ「さんはんきかん」
const loop = (shape, col, hot) => `<g>${shape(`fill="none" stroke="${hot ? col : CD.tube}" stroke-width="30"`)}${shape(`fill="none" stroke="${CD.fluid}" stroke-width="11"`)}</g>`;
const LOOPS = [
  a => `<circle cx="-100" cy="-90" r="112" ${a}/>`,
  a => `<ellipse cx="110" cy="40" rx="130" ry="46" ${a}/>`,
  a => `<ellipse cx="60" cy="-110" rx="52" ry="120" transform="rotate(24 60 -110)" ${a}/>`,
];
function innerEar(hot) {
  // hot: 0〜3（いろを つける くだの かず）
  let o = '';
  // おとを きく ところ（うずまき）は うすく
  let d = ''; for (let i = 0; i <= 50; i++) { const a = i / 50 * Math.PI * 4.2 + 1.2, r = 14 + 62 * i / 50; d += (i ? ' L ' : 'M ') + f1(-130 + Math.cos(a) * r) + ' ' + f1(150 + Math.sin(a) * r * 0.9); }
  o += `<path d="${d}" fill="none" stroke="#e3cfd4" stroke-width="30" stroke-linecap="round"/>`;
  const cols = [CD.A, CD.B, CD.Cc];
  [2, 0, 1].forEach(i => { o += loop(LOOPS[i], cols[i], hot > i); });
  o += `<ellipse cx="-10" cy="60" rx="100" ry="68" fill="${CD.tube}"/><ellipse cx="-10" cy="60" rx="78" ry="48" fill="${CD.fluid}"/>`;
  return o;
}
// ちいさな かお（うなずく・くびを ふる・かしげる）
function miniFace(kind, t) {
  const k = Math.sin(t * 4.5), dx = kind === 1 ? k * 12 : 0, dy = kind === 0 ? k * 10 : 0, rot = kind === 2 ? k * 16 : 0;
  return `<g transform="rotate(${f1(rot)} 0 50)"><circle r="58" fill="${CH.skin}"/><path d="M -58 -4 Q -62 -62 0 -62 Q 62 -62 58 -4 Q 50 -34 0 ${f1(-40 + dy * 0.6)} Q -50 -34 -58 -4 Z" fill="${CH.hairB}"/>` +
    `<circle cx="${f1(-20 + dx)}" cy="${f1(2 + dy)}" r="6.5" fill="${CH.line}"/><circle cx="${f1(20 + dx)}" cy="${f1(2 + dy)}" r="6.5" fill="${CH.line}"/><path d="M ${f1(-10 + dx)} ${f1(24 + dy)} Q ${f1(dx)} ${f1(33 + dy)} ${f1(10 + dx)} ${f1(24 + dy)}" fill="none" stroke="${CH.line}" stroke-width="4" stroke-linecap="round"/></g>`;
}
SCENES.push({
  id: 'canals',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), EX = 880, EY = 450, ER = 300, KX = 240, KY = 838, KS = 0.62;
    let out = softBg() + topBadge();
    out += kidShow('S', t, KX, KY, { s: KS, start: 0.1, n: 0, bubble: false, look: [6, 0] });
    const earX = KX + 90 * KS, earY = KY - 352 * KS, zo = prog(t, c0 + 0.3, 0.4);
    if (zo > 0) {
      let z = `<circle cx="${earX}" cy="${earY}" r="24" fill="none" stroke="${C.red}" stroke-width="7"/><path d="M ${earX + 14} ${earY - 20} L ${EX - ER + 60} ${EY - 200} M ${earX + 14} ${earY + 20} L ${EX - ER + 70} ${EY + 210}" stroke="${C.red}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
      z += `<circle cx="${EX}" cy="${EY}" r="${ER}" fill="#fff8ea" stroke="${C.red}" stroke-width="10"/>`;
      const hot = t < c3 ? 0 : (t >= c4 ? 3 : 1 + Math.floor(clamp((t - c3) / Math.max(0.1, cueE(3) - c3), 0, 0.999) * 3));
      z += g(innerEar(hot), { x: EX + 10, y: EY + 20, s: 1.12 });
      out += g(z, { o: zo });
      out += lab(earX + 20, earY - 150, 'みみの おく', win(t, c0 + 0.5, c1 + 0.2, 0.3), { size: 40, col: C.red });
    }
    // かぞえる 1・2・3
    [[EX - 160, EY - 160], [EX + 120, EY - 250], [EX + 250, EY + 30]].forEach(([x, y], i) => { out += pop(`<circle r="34" fill="${C.ink}"/>` + text(0, 3, i + 1, { size: 44, w: 900, fill: '#fff' }), t, cueF(0, 0.5) + i * 0.45, x, y, { end: c2 }); });
    out += lab(EX, 800, 'はんえんの くだが 3つ', win(t, cueF(0, 0.4), c1 + 0.1, 0.3), { size: 46, col: CD.tubeD });
    out += lab(EX, 800, 'さんはんきかん', prog(t, c1 + 0.3, 0.3), { size: 56, col: CD.tubeD });
    // ふとさ
    const to = win(t, cueF(1, 0.3), c2 + 0.1, 0.3);
    if (to > 0) {
      let r = lab(0, -150, 'くだの ふとさ', 1, { size: 40, col: C.muted });
      r += `<rect x="-200" y="-20" width="400" height="64" rx="8" fill="#ffe9a8" stroke="${C.ochre}" stroke-width="5"/>`;
      for (let i = 0; i <= 10; i++) r += `<line x1="${-200 + i * 40}" y1="-20" x2="${-200 + i * 40}" y2="${i % 5 === 0 ? 14 : 2}" stroke="${C.ochre}" stroke-width="4"/>`;
      r += text(-200, 82, '0', { size: 32, w: 900, fill: C.ochre }) + text(200, 82, '1ミリ', { size: 32, w: 900, fill: C.ochre });
      r += `<rect x="-200" y="-86" width="120" height="40" rx="20" fill="${CD.tube}"/><rect x="-200" y="-86" width="200" height="40" rx="20" fill="none" stroke="${CD.tubeD}" stroke-width="4" stroke-dasharray="8 8"/>`;
      r += pop(badge('0.3〜0.5ミリ', { fill: CD.tubeD, size: 50 }), t, cueF(1, 0.45), 0, 190);
      r += g(ctext(0, 280, 'とても ほそい', { size: 40, w: 900, fill: CD.tubeD }), { o: prog(t, cueF(1, 0.7), 0.3) });
      out += g(r, { x: 1540, y: 400, o: to });
    }
    // ちょっかく
    const ro = win(t, c2 + 0.3, c3 + 0.1, 0.3);
    if (ro > 0) out += g(`<path d="M -70 -80 V 60 H 70" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M -70 20 H -30 V 60" fill="none" stroke="${C.red}" stroke-width="8" stroke-linejoin="round"/>` + lab(0, 150, 'たがいに ちょっかく', 1, { size: 44, col: C.ink }), { x: 1540, y: 400, o: ro });
    // 3つの むき
    const names = ['うなずく', 'くびを ふる', 'くびを かしげる'], cols = [CD.A, CD.B, CD.Cc];
    names.forEach((nm, i) => {
      const st = lerp(c3, cueE(3), i / 3) - 0.1;
      out += pop(`<circle r="76" fill="#fff" stroke="${cols[i]}" stroke-width="9"/>` + g(miniFace(i, t), { s: 0.95 }) + text(110, 2, nm, { size: 44, w: 900, fill: cols[i], anchor: 'start' }), t, st, 1360, 180 + i * 150);
    });
    out += lab(1560, 600, 'べつの むきの かいてん', win(t, c4 + 0.5, cue(5) - 0.3, 0.3), { size: 38, col: C.ink });
    out += kidShow('B', t, 1520, 845, { s: 0.42, start: cue(5) - 0.4, n: 1, side: 'right', size: 42, enter: 'pop' });
    return out;
  },
});

// 4. まわりはじめ：くだは まわるが、えきは おくれる → ふたが たおれて けが まがる
SCENES.push({
  id: 'lag',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), s0 = c2 + 0.4;
    let out = softBg() + topBadge();
    const hw = u => eio(clamp((u - s0) / 1.4)), rw = u => u < s0 ? 0 : -hw(u) * Math.exp(-(u - s0) / 22);
    const S = spinSim(t, hw, rw);
    out += pop(spinStage(t, S), t, 0.2, 0, 0, { d: 0.4 });
    // なまえ（まわりはじめる まで）
    const ro = 252;
    out += lab(RX, 150, 'くだを わに して うえから みた ず', win(t, 0.5, c0 + 0.1, 0.3), { size: 36, col: C.muted });
    out += tag(RX + 200, RY + 70, 1120, 640, 'えき', win(t, c0 + 0.4, s0, 0.3), { size: 56, col: CD.fluidD });
    out += tag(RX - 230, RY + 110, 200, 800, 'くだ', win(t, c0 + 0.2, s0, 0.3), { size: 46, col: CD.tubeD });
    out += tag(RX + 8, RY - ro + 6, 1150, 190, 'けの はえた さいぼう', win(t, c1 + 0.4, s0, 0.3), { size: 44, col: CD.hair });
    out += tag(RX - 6, RY - ro + 62, 1150, 330, 'ゼリーの ような ふた', win(t, cueF(1, 0.45), s0, 0.3), { size: 44, col: CD.jellyD });
    // はやさ と のうへの しらせ
    const hot = Math.abs(S.lean) > 8 && t > c4 - 0.3 ? 1 : 0;
    out += spinPanel(t, S, { o: prog(t, s0 - 0.2, 0.4), msg: t > c4 + 0.3 ? (hot ? 'まわって いるよ！' : '') : '', hot });
    out += lab(RX, 782, 'あたまと いっしょに くだも まわる', win(t, c2 + 0.8, c3 + 0.1, 0.3), { size: 42, col: CD.head });
    out += lab(RX, 782, 'えきは すこし おくれる', win(t, c3 + 0.4, c4 + 0.1, 0.3), { size: 44, col: CD.fluidD });
    out += lab(RX, 782, 'ふたが たおれて けが まがる', prog(t, c4 + 0.5, 0.3), { size: 44, col: CD.jellyD });
    return out;
  },
});

// 5. まわりつづけると、えきも おいついて、けは まっすぐ
SCENES.push({
  id: 'catch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), k0 = c0 + 1.0, kd = Math.max(1.2, (cueE(0) - k0) / 3.2);
    let out = softBg() + topBadge();
    const hw = u => 1, rw = u => -0.62 * (u < k0 ? 1 : Math.exp(-(u - k0) / kd));
    const S = spinSim(t, hw, rw);
    out += spinStage(t, S);
    const hot = Math.abs(S.lean) > 7 ? 1 : 0;
    out += spinPanel(t, S, { msg: hot ? 'まわって いるよ！' : (t > c2 - 0.2 ? 'とまって いる' : '…'), hot });
    out += lab(RX, 782, 'えきも おなじ はやさに', win(t, cueF(0, 0.5), c1 + 0.1, 0.3), { size: 44, col: CD.fluidD });
    out += lab(RX, 782, 'けは まっすぐに もどる', prog(t, c1 + 0.4, 0.3), { size: 44, col: CD.jellyD });
    return out;
  },
});

// 6. きゅうに とまると、くだは とまっても えきは まわりつづける → ふたが はんたいに たおれる
SCENES.push({
  id: 'stop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), s0 = c1 + 0.3;
    let out = softBg() + topBadge();
    const hw = u => 1 - clamp((u - s0) / 0.45), rw = u => u < s0 ? 0 : clamp((u - s0) / 0.45) * Math.exp(-(u - s0) / 16);
    const S = spinSim(t, hw, rw);
    out += spinStage(t, S);
    const hot = Math.abs(S.lean) > 7 ? 1 : 0, after = t > s0 + 0.5;
    out += spinPanel(t, S, { msg: hot ? (t > c3 ? 'まわって いるよ！' : '！') : 'とまって いる', sub: after && t > c4 ? '（ほんとうは とまって いる）' : '', hot });
    out += burst(270, 230, 'ぴたっ', t, s0, { col: C.red, size: 60, end: c2 });
    out += lab(RX, 782, 'きゅうに とまると…？', win(t, c0 + 0.4, c1 + 0.1, 0.3), { size: 44, col: C.ink });
    out += lab(RX, 782, 'えきは いきおいで まわりつづける', win(t, c1 + 1.0, c2 + 0.1, 0.3), { size: 42, col: CD.fluidD });
    out += lab(RX, 782, 'ふたは はんたいに たおれる', win(t, c2 + 0.4, c4 + 0.1, 0.3), { size: 44, col: CD.jellyD });
    out += lab(RX, 782, 'だから まわって いるように かんじる', prog(t, c4 + 0.5, 0.3), { size: 42, col: CD.head });
    out += kidShow('K', t, 1700, 1040, { s: 0.75, start: cue(5) - 0.3, n: 0, side: 'left', size: 42 });
    return out;
  },
});

// 7. コップの みずも、まぜて とめても しばらく まわる
function cupTop(t, ang, spoonO, spoonA) {
  let o = `<path d="M 200 -40 Q 330 -60 330 0 Q 330 60 200 40" fill="none" stroke="#fff" stroke-width="44"/><path d="M 200 -40 Q 330 -60 330 0 Q 330 60 200 40" fill="none" stroke="#d9d2c2" stroke-width="5"/>`;
  o += `<circle r="240" fill="#fff" stroke="#d9d2c2" stroke-width="6"/><circle r="208" fill="#cfe3a6"/>`;
  // うずの せん
  for (let i = 0; i < 3; i++) { const a = ang + i * 120; o += `<g transform="rotate(${f1(a)})"><path d="M 60 0 A 60 60 0 0 1 0 60 M 130 0 A 130 130 0 0 1 60 115" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/></g>`; }
  // おちゃの は
  for (let i = 0; i < 13; i++) { const rr = 50 + rnd(i, 3) * 130, a = (ang * (1.15 - rr / 600) + i * 97) * Math.PI / 180, x = Math.cos(a) * rr, y = Math.sin(a) * rr; o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="14" ry="6" fill="#4f7d3a" transform="rotate(${f1(a * 180 / Math.PI + 90 + i * 40)} ${f1(x)} ${f1(y)})"/>`; }
  if (spoonO > 0) { const a = spoonA * Math.PI / 180, x = Math.cos(a) * 110, y = Math.sin(a) * 110; o += g(`<ellipse cx="0" cy="0" rx="34" ry="46" fill="#cfd6da" stroke="#8d989e" stroke-width="5"/><rect x="-11" y="-330" width="22" height="300" rx="11" fill="#cfd6da" stroke="#8d989e" stroke-width="5"/>`, { x, y: y - (1 - spoonO) * 80, r: 16, o: spoonO }); }
  return o;
}
SCENES.push({
  id: 'cup',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), ts = cueF(0, 0.48), CX = 500, CY = 500;
    let out = paperBg() + topBadge();
    const hw = u => u < ts ? 1 : 0, rw = u => u < ts ? 0 : Math.exp(-(u - ts) / 9);
    const S = spinSim(t, hw, rw, 230);
    out += pop(g(cupTop(t, S.tf, 1 - prog(t, ts, 0.5), S.tf), { s: 1 }), t, 0.2, CX, CY, { d: 0.4 });
    out += lab(CX, 180, 'スプーンで ぐるぐる', win(t, c0 + 0.3, ts, 0.3), { size: 44, col: C.muted });
    out += burst(CX, 180, 'とめる', t, ts, { col: C.red, size: 50, end: ts + 2.0 });
    out += lab(CX, 180, 'みずは まだ まわって いる', prog(t, ts + 2.1, 0.3), { size: 44, col: C.blueUi });
    const eo2 = prog(t, c1 - 0.4, 0.4);
    if (eo2 > 0) {
      const S2 = spinSim(t, u => 0, u => Math.exp(-Math.max(0, u - c1 + 0.4) / 9));
      out += g(text(0, 0, '＝', { size: 120, w: 900, fill: C.ochre }), { x: 960, y: CY, o: eo2 });
      out += g(ringCanal(t, { th: 0, tf: S2.tf, lean: S2.lean, R: 180, W: 76, bg: C.paper }), { x: 1420, y: CY, o: eo2 });
      out += lab(1420, 180, 'みみの おくの えきも おなじ', prog(t, c1 + 0.2, 0.3), { size: 44, col: CD.fluidD });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['みみの おくに 3つの くだ', CD.tubeD], ['とまっても えきは まわる', CD.fluidD], ['のうに「まわって いるよ」', CD.head]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 190);
      const cupI = g(`<circle r="46" fill="#fff" stroke="#bdb5a3" stroke-width="5"/><circle r="38" fill="#cfe3a6"/><rect x="-5" y="-78" width="10" height="70" rx="5" fill="#aeb8bd" transform="rotate(24)"/>`, {});
      const leafI = g(`<circle r="46" fill="#cfe3a6" stroke="#bdb5a3" stroke-width="5"/><ellipse cx="-14" cy="-10" rx="15" ry="6" fill="#4f7d3a" transform="rotate(30 -14 -10)"/><ellipse cx="16" cy="6" rx="15" ry="6" fill="#4f7d3a" transform="rotate(-40 16 6)"/><ellipse cx="-6" cy="22" rx="13" ry="5" fill="#4f7d3a"/>` + arcArrow(30, 200, 330, '#fff', 5), {});
      const items = [
        [cupI, 'コップの みずを スプーンで まぜて とめる', C.ink, c1],
        [leafI, 'おちゃの はなどの つぶは まだ まわって いる？', C.ink, c2],
        [warnIcon(0.9), 'まわるのは ひろくて なにも ない ばしょで すうかいだけ', C.red, c3],
        [warnIcon(0.9), 'きもちが わるく なったら すぐ やめて すわる', C.red, c4],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1240, 52, 900)));
      items.forEach(([ic, s, col, st], i) => { b += pop(ic + text(120, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 295 + i * 112); });
      const fo = prog(t, c5, 0.4);
      if (fo > 0) {
        const s = 'みみの おくの えきが、まわるのを かんじて いた';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 768, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1760, 800, { s: 0.65, start: c1 + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「ぐるぐる まわると、どうして めが まわるの？」へ';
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
