// みのまわり図鑑 動画「じてんしゃは、はしって いると どうして たおれないの？」
// 出どころ：everyday-trivia trivia/bicycle-basics.md（メモ：ideas/notes/bicycle-balance.md）。たおれない はなし だけを つかう
// 色の約束：からだの おもさ・ハンドルの うごき＝あか、タイヤの とおりみち＝あお。
// 向きの約束：よこからの え・うえからの えは、じてんしゃは みぎへ すすむ。うしろからの えは、がめんの みぎが じてんしゃの みぎ。
// （arrow2 から wipe までの 道具は bicycle-freewheel と おなじ）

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
const batsu = (r = 46) => `<circle r="${r}" fill="${C.red}"/><path d="M ${-r * 0.42} ${-r * 0.42} L ${r * 0.42} ${r * 0.42} M ${r * 0.42} ${-r * 0.42} L ${-r * 0.42} ${r * 0.42}" stroke="#fff" stroke-width="${r * 0.24}" stroke-linecap="round"/>`;
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const rad = d => d * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const f1 = v => (Math.round(v * 10) / 10).toString();
const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
const wrapX = (x, W) => ((x % W) + W) % W;
// 行の中の とちゅう（f = 0〜1）の秒
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });

function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, shake = 0, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x: x + Math.sin(t * 30) * shake, y, s: Math.max(k, 0.001), o });
}
// とけいまわり（dir=1）／はんとけいまわり（dir=-1）の まるい やじるし。a0 から a1 へ（ど）
function arcArrow(cx, cy, r, a0, a1, col, w = 12, dir = 1) {
  const h = w * 2.6, back2 = deg(h * 0.7 / r) * dir;
  const s = pol(cx, cy, r, a0), e = pol(cx, cy, r, a1), e2 = pol(cx, cy, r, a1 - back2);
  const large = Math.abs(a1 - back2 - a0) > 180 ? 1 : 0, ta = rad(a1 + 90 * dir - 8 * dir);
  return `<path d="M${f1(s[0])} ${f1(s[1])}A${r} ${r} 0 ${large} ${dir > 0 ? 1 : 0} ${f1(e2[0])} ${f1(e2[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(e[0])} ${f1(e[1])} L ${f1(e[0] - Math.cos(ta - 0.5) * h)} ${f1(e[1] - Math.sin(ta - 0.5) * h)} L ${f1(e[0] - Math.cos(ta + 0.5) * h)} ${f1(e[1] - Math.sin(ta + 0.5) * h)} Z" fill="${col}"/>`;
}

// ---------- じてんしゃの道具 ----------
const BK = {
  ped: '#e09d62', pedD: '#b06f37', tire: '#6a98bd', tireD: '#3f6f96', pawl: '#c9634e', pawlD: '#9c4636', spring: '#e5b844', springD: '#a8811f',
  ink: '#2a2924', spoke: '#8c979b', rim: '#c9ced1', frame: '#8f83bf', gnd: '#e6dcc4', gndD: '#cfc3a4',
  skin: '#f0d9bd', skinD: '#d9b48f', shirt: '#e5b844', pants: '#4f565b', pantsD: '#3b4146', helmet: '#c9634e', wood: '#8a6442', woodD: '#6b4a2f', hi: '#f6b500',
};
const pline = (pts, w, c, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
// くるま（そとの ふちが r）。rot：かいてん（ど、プラスが とけいまわり）。はんしゃばん（きいろ）で まわって いるのが わかる
function bwheel(cx, cy, r, rot = 0, { spokes = 10, tire = BK.ink, spoke = BK.spoke, rim = BK.rim, mark = BK.hi } = {}) {
  let sp = '';
  for (let i = 0; i < spokes; i++) { const [x, y] = pol(cx, cy, r * 0.9, rot + i * 360 / spokes); sp += `M${f1(cx)} ${f1(cy)}L${f1(x)} ${f1(y)}`; }
  const [mx, my] = pol(cx, cy, r * 0.58, rot + 18), [nx, ny] = pol(cx, cy, r * 0.58, rot + 198);
  return `<path d="${sp}" stroke="${spoke}" stroke-width="${f1(r * 0.028)}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.87)}" fill="none" stroke="${rim}" stroke-width="${f1(r * 0.05)}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.945)}" fill="none" stroke="${tire}" stroke-width="${f1(r * 0.11)}"/>` +
    (mark ? `<circle cx="${f1(mx)}" cy="${f1(my)}" r="${f1(r * 0.075)}" fill="${mark}" stroke="${BK.ink}" stroke-width="${f1(r * 0.015)}"/><circle cx="${f1(nx)}" cy="${f1(ny)}" r="${f1(r * 0.05)}" fill="#fff" stroke="${BK.ink}" stroke-width="${f1(r * 0.015)}"/>` : '') +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.07)}" fill="${BK.ink}"/>`;
}
// はぐるま（は の かず n）
function bgear(cx, cy, r, n, fill, rot = 0, sw = 1.4) {
  let d = '';
  for (let i = 0; i < n * 2; i++) { const [x, y] = pol(cx, cy, i % 2 ? r * 0.84 : r * 1.08, rot + i * 180 / n); d += `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`; }
  const [hx, hy] = pol(cx, cy, r * 0.5, rot + 40);
  return `<path d="${d}Z" fill="${fill}" stroke="${BK.ink}" stroke-width="${sw}" stroke-linejoin="round"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.3)}" fill="#fff" stroke="${BK.ink}" stroke-width="${sw}"/><circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(r * 0.13)}" fill="#fff" opacity="0.85"/>`;
}
// 2つの かんせつの あし（こし hip → ひざ → あし ft）。ひざは まえ（みぎ）へ まがる
function legIK(hip, ft, L, w, c, s, shoe = BK.ink) {
  const dx = ft[0] - hip[0], dy = ft[1] - hip[1], d = Math.min(Math.hypot(dx, dy), 2 * L - 0.01);
  const ph = Math.atan2(dy, dx), a = Math.acos(d / (2 * L));
  const knee = [hip[0] + Math.cos(ph - a) * L, hip[1] + Math.sin(ph - a) * L];
  return pline([hip, knee, ft], w, c) + `<ellipse cx="${f1(ft[0] + 2.2 * s)}" cy="${f1(ft[1] - 0.6 * s)}" rx="${f1(5.6 * s)}" ry="${f1(2.7 * s)}" fill="${shoe}"/>`;
}
// じてんしゃ（よこから。みぎむき）。x, y：うしろの じく。s：おおきさ（くるまの はんけい＝30s）
//   o.rot：くるまの かいてん（ど） o.crank：ペダルの かいてん（ど） o.rider：のる ひと o.hi：{pedal, ring, chain, cog, tire} の ひかり 0〜1
function bike(x, y, s, o = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  const rot = o.rot || 0, ca = o.crank ?? 25, hi = o.hi || {};
  const R = P(0, 0), F = P(92, 0), BB = P(40, 4), ST = P(31, -38), HT = P(78, -40), HB = P(81, -51), SD = P(29, -45);
  const r1 = 5.5 * s, r2 = 9.5 * s, cl = 13 * s, wr = 30 * s, col = o.color || BK.frame;
  const pd = a => [BB[0] + Math.cos(rad(a)) * cl, BB[1] + Math.sin(rad(a)) * cl];
  const p1 = pd(ca), p2 = pd(ca + 180);
  const pedal = p => `<rect x="${f1(p[0] - 5.5 * s)}" y="${f1(p[1] - 1.7 * s)}" width="${f1(11 * s)}" height="${f1(3.4 * s)}" rx="${f1(1.2 * s)}" fill="${BK.ink}"/>`;
  // チェーン（うえ→まえの はぐるまを まわって→した→うしろの はぐるま）。うえがわは まえ（みぎ）へ うごく
  const dx = BB[0] - R[0], dy = BB[1] - R[1], Ld = Math.hypot(dx, dy), b = Math.atan2(dy, dx), gg = Math.acos((r1 - r2) / Ld);
  const pt = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const t1 = pt(R, r1, b - gg), t2 = pt(BB, r2, b - gg), u2 = pt(BB, r2, b + gg), u1 = pt(R, r1, b + gg);
  const cpath = `M${f1(t1[0])} ${f1(t1[1])}L${f1(t2[0])} ${f1(t2[1])}A${f1(r2)} ${f1(r2)} 0 1 1 ${f1(u2[0])} ${f1(u2[1])}L${f1(u1[0])} ${f1(u1[1])}A${f1(r1)} ${f1(r1)} 0 0 1 ${f1(t1[0])} ${f1(t1[1])}Z`;
  const cmove = o.chain ?? rad(ca) * r2;
  const hip = P(31, -52), sh = P(50, -80), hd = P(55, -93), Lg = 37 * s;
  let out = '';
  if (hi.tire > 0) out += `<circle cx="${f1(R[0])}" cy="${f1(R[1])}" r="${f1(wr)}" fill="none" stroke="${BK.hi}" stroke-width="${f1(9 * s)}" opacity="${0.55 * clamp(hi.tire)}"/>`;
  if (o.rider) out += legIK(hip, [p2[0], p2[1] - 2.2 * s], Lg, 6.2 * s, BK.pantsD, s) + pline([BB, p2], 2.6 * s, BK.ink) + pedal(p2);
  else out += pline([BB, p2], 2.6 * s, BK.ink) + pedal(p2);
  out += bwheel(R[0], R[1], wr, rot) + bwheel(F[0], F[1], wr, rot + 27);
  out += pline([R, BB, ST, R], 3.6 * s, col) + pline([ST, HT, BB], 3.6 * s, col) + pline([HT, F], 3.6 * s, col);
  out += pline([HT, HB, P(73, -53)], 3 * s, BK.ink) + pline([ST, SD], 2.6 * s, BK.ink) + pline([[SD[0] - 8 * s, SD[1]], [SD[0] + 8 * s, SD[1]]], 4.4 * s, BK.ink);
  if (hi.chain > 0) out += `<path d="${cpath}" fill="none" stroke="${BK.hi}" stroke-width="${f1(6 * s)}" stroke-linejoin="round" opacity="${0.7 * clamp(hi.chain)}"/>`;
  if (hi.cog > 0) out += `<circle cx="${f1(R[0])}" cy="${f1(R[1])}" r="${f1(r1 + 4 * s)}" fill="${BK.hi}" opacity="${0.75 * clamp(hi.cog)}"/>`;
  if (hi.ring > 0) out += `<circle cx="${f1(BB[0])}" cy="${f1(BB[1])}" r="${f1(r2 + 4 * s)}" fill="${BK.hi}" opacity="${0.75 * clamp(hi.ring)}"/>`;
  out += `<path d="${cpath}" fill="none" stroke="${BK.ink}" stroke-width="${f1(1.8 * s)}" stroke-dasharray="${f1(2.4 * s)} ${f1(1.5 * s)}" stroke-dashoffset="${f1(-cmove)}"/>`;
  out += bgear(R[0], R[1], r1 * 0.9, 9, BK.ped, ca * (r2 / r1), 0.3 * s) + bgear(BB[0], BB[1], r2 * 0.92, 16, BK.ped, ca, 0.3 * s);
  if (hi.pedal > 0) out += `<circle cx="${f1(p1[0])}" cy="${f1(p1[1])}" r="${f1(9 * s)}" fill="${BK.hi}" opacity="${0.7 * clamp(hi.pedal)}"/>`;
  out += pline([BB, p1], 2.6 * s, BK.ink) + pedal(p1);
  if (o.rider) {
    out += legIK(hip, [p1[0], p1[1] - 2.2 * s], Lg, 6.6 * s, BK.pants, s);
    out += pline([hip, sh], 10.5 * s, o.shirt || BK.shirt) + pline([sh, P(66, -63), P(80, -53)], 4.2 * s, BK.skin);
    out += `<circle cx="${f1(hd[0])}" cy="${f1(hd[1])}" r="${f1(8.5 * s)}" fill="${BK.skin}" stroke="${BK.ink}" stroke-width="${f1(0.35 * s)}"/>`;
    out += `<path d="M${f1(hd[0] - 8.7 * s)} ${f1(hd[1] - 1.6 * s)}a${f1(8.7 * s)} ${f1(8.7 * s)} 0 0 1 ${f1(17.4 * s)} 0Z" fill="${o.helmet || BK.helmet}"/>`;
    out += `<circle cx="${f1(hd[0] + 4.2 * s)}" cy="${f1(hd[1] + 1.2 * s)}" r="${f1(1.15 * s)}" fill="${BK.ink}"/><path d="M${f1(hd[0] + 3 * s)} ${f1(hd[1] + 4.6 * s)}q${f1(2 * s)} ${f1(1.4 * s)} ${f1(4 * s)} 0" fill="none" stroke="${BK.ink}" stroke-width="${f1(0.6 * s)}" stroke-linecap="round"/>`;
  }
  return out;
}
const bikeBB = (x, y, s) => [x + 40 * s, y + 4 * s];
const bikePedal = (x, y, s, ca) => [x + 40 * s + Math.cos(rad(ca)) * 13 * s, y + 4 * s + Math.sin(rad(ca)) * 13 * s];
// スピードの せん（じてんしゃの うしろ）
function speedLines(x, y, k = 1, t = 0) {
  if (k <= 0.02) return '';
  let o = '';
  for (let i = 0; i < 4; i++) { const ph = ((t * 2.2 + i * 0.27) % 1), len = (90 + i * 26) * k; o += `<line x1="${f1(x - ph * 70)}" y1="${y + i * 46}" x2="${f1(x - ph * 70 - len)}" y2="${y + i * 46}" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="${f1(0.85 * (1 - ph) * clamp(k * 1.5))}"/>`; }
  return o;
}
// そとの けしき（カメラは じてんしゃと いっしょに うごく → けしきは ひだりへ ながれる）。scroll：すすんだ きょり（px）
function roadBg(scroll, gy = 770) {
  let o = `<linearGradient id="bksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="1080" fill="url(#bksky)"/>`;
  [[260, 190, 1.0], [1080, 140, 0.8], [1760, 250, 1.1]].forEach(([x, y, s]) => { o += cloud(wrapX(x - scroll * 0.04, 2400) - 240, y, s, '#fff', 0.92); });
  const hp = [];
  for (let x = 0; x <= 1920; x += 40) { const u = x + scroll * 0.1; hp.push(`${x} ${f1(gy - 110 - 60 * Math.sin(u / 310) - 26 * Math.sin(u / 113 + 1))}`); }
  o += `<path d="M0 ${gy}L${hp.join('L')}L1920 ${gy}Z" fill="#cfe5c4"/>`;
  for (let i = 0; i < 8; i++) {
    const x = wrapX(i * 340 + rnd(i, 2) * 120 - scroll * 0.45, 2720) - 400;
    o += i % 3 === 1 ? bhouse(x, gy, 1.3 + rnd(i, 5) * 0.3, ['#c98a78', '#d9a25f', '#b98f6a'][i % 3]) : tree(x, gy, 1.1 + rnd(i, 4) * 0.5, ['#8cc48a', '#9fd09a', '#7fba86'][i % 3]);
  }
  o += `<rect x="0" y="${gy - 12}" width="1920" height="24" fill="#9ccf8a"/><rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="#d9d2c0"/><rect x="0" y="${gy}" width="1920" height="8" fill="#bfb69e"/>`;
  for (let i = 0; i < 9; i++) { const x = wrapX(i * 250 - scroll, 2250) - 260; o += `<rect x="${f1(x)}" y="${gy + 66}" width="130" height="14" rx="7" fill="#fff" opacity="0.85"/>`; }
  return o;
}
const bhouse = (x, y, s, roof) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})"><rect x="-60" y="-80" width="120" height="80" fill="#f4ead8"/><path d="M -78 -76 L 0 -140 L 78 -76 Z" fill="${roof}"/><rect x="-16" y="-44" width="32" height="44" fill="#8a6442"/><rect x="26" y="-64" width="22" height="20" fill="#bfe0f2"/></g>`;
// まるい「ワイプ」（けしきが ながれて いる ときの こどもたち）
const wipe = (id, cx, cy, r, inner) => `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><circle cx="${cx}" cy="${cy}" r="${r + 8}" fill="#fff" filter="url(#shadow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#fdf3d8"/><g clip-path="url(#${id})">${inner}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.accent}" stroke-width="8"/>`;

// ---------- この動画の絵 ----------
const BL = { com: '#e8412c', track: '#3f6f96', road: '#d9d2c0', roadD: '#bfb69e', hair: '#5e4234' };
const OPTS = [['①', '倒れそうな 方へ、ハンドルが 切れるから'], ['②', '回る タイヤの コマの 力だけで、立って いるから'], ['③', 'スピードが 出ると、風が ささえるから']];

// うしろから みた じてんしゃ。cx, gy：タイヤが じめんに ふれる ところ。lean：かたむき（ど、プラスが みぎ）。steer：ハンドル（-1〜1、プラスが みぎ）
function rearBike(cx, gy, s, { lean = 0, steer = 0, rider = true, color = BK.frame, shirt = BK.shirt, o = 1 } = {}) {
  const st = clamp(steer, -1, 1), ab = Math.abs(st);
  let b = '';
  // まえの タイヤ（ハンドルを きると、きった ほうに みえる）
  if (ab > 0.02) b += `<rect x="${f1(st * 30 - 9 - ab * 9)}" y="-146" width="${f1(18 + ab * 18)}" height="146" rx="9" fill="#5a5850"/>`;
  const hy = -268, lx = -66 + 12 * st, ly = hy - 12 * st, rx = 66 - 6 * st, ry = hy + 12 * st, mx = (lx + rx) / 2 + st * 6;
  // ハンドルの はしら・ハンドル
  b += `<line x1="${f1(st * 10)}" y1="-190" x2="${f1(mx)}" y2="${hy}" stroke="${color}" stroke-width="10" stroke-linecap="round"/>`;
  b += `<line x1="${f1(lx)}" y1="${f1(ly)}" x2="${f1(rx)}" y2="${f1(ry)}" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/><circle cx="${f1(lx)}" cy="${f1(ly)}" r="${f1(10 - 2 * st)}" fill="${BK.pedD}"/><circle cx="${f1(rx)}" cy="${f1(ry)}" r="${f1(10 + 2 * st)}" fill="${BK.pedD}"/>`;
  // うしろの タイヤ・どろよけ・はんしゃばん
  b += `<rect x="-10" y="-150" width="20" height="150" rx="10" fill="${BK.ink}"/><rect x="-15" y="-158" width="30" height="34" rx="9" fill="${color}"/><rect x="-8" y="-148" width="16" height="13" rx="3" fill="${C.red}"/>`;
  b += `<rect x="-5" y="-224" width="10" height="70" fill="${color}"/>`;
  // ペダル（みぎは うえ、ひだりは した）
  b += `<line x1="-12" y1="-94" x2="-30" y2="-94" stroke="${BK.ink}" stroke-width="7"/><rect x="-52" y="-101" width="26" height="13" rx="4" fill="${BK.ink}"/><line x1="12" y1="-124" x2="30" y2="-124" stroke="${BK.ink}" stroke-width="7"/><rect x="26" y="-131" width="26" height="13" rx="4" fill="${BK.ink}"/>`;
  if (rider) {
    // うで → あし → からだ → あたま（ヘルメット）
    b += `<line x1="-40" y1="-322" x2="${f1(lx)}" y2="${f1(ly)}" stroke="${BK.skin}" stroke-width="15" stroke-linecap="round"/><line x1="40" y1="-322" x2="${f1(rx)}" y2="${f1(ry)}" stroke="${BK.skin}" stroke-width="15" stroke-linecap="round"/>`;
    b += `<path d="M -20 -226 L -40 -164 L -38 -112" fill="none" stroke="${BK.pants}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="M 20 -226 L 40 -184 L 38 -142" fill="none" stroke="${BK.pants}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>`;
    b += `<ellipse cx="-40" cy="-106" rx="17" ry="10" fill="${BK.ink}"/><ellipse cx="40" cy="-136" rx="17" ry="10" fill="${BK.ink}"/>`;
    b += `<rect x="-30" y="-238" width="60" height="16" rx="8" fill="${BK.ink}"/>`;
    b += `<path d="M -34 -228 L -42 -326 Q 0 -350 42 -326 L 34 -228 Q 0 -216 -34 -228 Z" fill="${shirt}"/><line x1="-40" y1="-322" x2="-48" y2="-296" stroke="${shirt}" stroke-width="18" stroke-linecap="round"/><line x1="40" y1="-322" x2="48" y2="-296" stroke="${shirt}" stroke-width="18" stroke-linecap="round"/>`;
    b += `<rect x="-9" y="-356" width="18" height="20" fill="${BK.skin}"/><circle cx="-36" cy="-378" r="8" fill="${BK.skin}"/><circle cx="36" cy="-378" r="8" fill="${BK.skin}"/><circle cx="0" cy="-382" r="36" fill="${BL.hair}"/>`;
    b += `<path d="M -40 -386 A 40 40 0 0 1 40 -386 Z" fill="${BK.helmet}"/><path d="M -6 -425 Q 0 -400 -4 -386 L 6 -386 Q 2 -400 8 -425 Z" fill="#fff" opacity="0.7"/>`;
  } else {
    b += `<rect x="-30" y="-238" width="60" height="16" rx="8" fill="${BK.ink}"/>`;
  }
  return `<g transform="translate(${f1(cx)} ${f1(gy)}) rotate(${f1(lean)}) scale(${s})" opacity="${o}">${b}</g>`;
}
// からだの おもさの まんなか（あかい てん）と、そこから まっすぐ おろした せん
function comDrop(cx, gy, s, lean, o = 1, h = 250) {
  const x = cx + Math.sin(rad(lean)) * h * s, y = gy - Math.cos(rad(lean)) * h * s;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x)}" y2="${gy + 16}" stroke="${BL.com}" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/><path d="M ${f1(x - 16)} ${gy + 36} L ${f1(x)} ${gy + 14} L ${f1(x + 16)} ${gy + 36} Z" fill="${BL.com}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="15" fill="${BL.com}" stroke="#fff" stroke-width="4"/>`, { o });
}
// うしろから みた みち（おくへ つづく）
function roadBehind(t, gy = 790) {
  const hz = 430;
  let o = `<linearGradient id="rbsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f7"/><stop offset="1" stop-color="#eef8fc"/></linearGradient><rect width="1920" height="${hz}" fill="url(#rbsky)"/>`;
  o += cloud(300, 170, 0.9, '#fff', 0.9) + cloud(1560, 130, 0.7, '#fff', 0.9);
  o += `<rect x="0" y="${hz}" width="1920" height="${1080 - hz}" fill="#bfe0ad"/>`;
  o += tree(520, hz + 6, 0.7, '#8cc48a') + tree(1420, hz + 6, 0.8, '#7fba86') + bhouse(1640, hz + 6, 0.7, '#c98a78') + tree(250, hz + 8, 0.9, '#9fd09a');
  o += `<path d="M 860 ${hz} L 1060 ${hz} L 1920 1080 L 0 1080 Z" fill="${BL.road}"/>`;
  for (let i = 0; i < 6; i++) {
    const f = ((i + t * 0.9) % 6) / 6, f2 = f * f, y = hz + (1080 - hz) * f2, w = 6 + 26 * f2, h = 14 + 90 * f2;
    o += `<rect x="${f1(960 - w / 2)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="3" fill="#fff" opacity="0.85"/>`;
  }
  return o;
}
// うえから みた じてんしゃ（みぎむき）。x, y：うしろの タイヤの まんなか。ang：むき（ど）。steer：まえの タイヤの きれ（ど）。off：からだの よこずれ（プラスが みぎ＝がめんの した）
function topBike(x, y, s, { ang = 0, steer = 0, off = 0, dot = 0 } = {}) {
  let b = '';
  b += `<rect x="-40" y="-7" width="80" height="14" rx="7" fill="${BK.ink}"/>`;
  b += `<line x1="0" y1="0" x2="150" y2="0" stroke="${BK.frame}" stroke-width="9" stroke-linecap="round"/>`;
  b += `<g transform="translate(150 0) rotate(${f1(steer)})"><rect x="-24" y="-7" width="80" height="14" rx="7" fill="${BK.ink}"/><line x1="0" y1="-50" x2="0" y2="50" stroke="${BK.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="0" cy="-50" r="8" fill="${BK.pedD}"/><circle cx="0" cy="50" r="8" fill="${BK.pedD}"/></g>`;
  // のって いる ひと（うえから：かた・ヘルメット）
  const sr = rad(steer), gl = [150 + Math.sin(sr) * 50, -Math.cos(sr) * 50], gr = [150 - Math.sin(sr) * 50, Math.cos(sr) * 50];
  b += `<line x1="72" y1="${f1(off - 36)}" x2="${f1(gl[0])}" y2="${f1(gl[1])}" stroke="${BK.skin}" stroke-width="9" stroke-linecap="round"/><line x1="72" y1="${f1(off + 36)}" x2="${f1(gr[0])}" y2="${f1(gr[1])}" stroke="${BK.skin}" stroke-width="9" stroke-linecap="round"/>`;
  b += `<ellipse cx="62" cy="${f1(off)}" rx="26" ry="44" fill="${BK.shirt}"/><circle cx="74" cy="${f1(off)}" r="25" fill="${BK.helmet}"/><path d="M 52 ${f1(off)} L 98 ${f1(off)}" stroke="#fff" stroke-width="5" opacity="0.7" stroke-linecap="round"/>`;
  if (dot > 0) b += `<circle cx="74" cy="${f1(off)}" r="8" fill="${BL.com}" stroke="#fff" stroke-width="3" opacity="${dot}"/>`;
  return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s})">${b}</g>`;
}
// まえの タイヤを まよこから（みぎが まえ）。cx, cy：じく。k：じくの せんを のばす（0〜1）。dots：てんを だす（0〜1）
function frontSide(cx, cy, R, { k = 0, dots = 0, rot = 0 } = {}) {
  const H = [cx - 0.44 * R, cy - 1.62 * R], G = [cx + 0.3 * R, cy + R], Cn = [cx, cy + R];
  let o = `<rect x="${f1(cx - R * 2.1)}" y="${f1(cy + R)}" width="${f1(R * 3.9)}" height="${f1(R * 0.12)}" rx="4" fill="${BK.gndD}"/>`;
  o += pline([[cx - R * 2.0, cy - R * 1.28], [H[0] - 0.02 * R, H[1] + 0.24 * R]], R * 0.1, BK.frame) + pline([[cx - R * 1.75, cy - R * 0.15], [H[0] + 0.05 * R, H[1] + 0.42 * R]], R * 0.1, BK.frame);
  o += bwheel(cx, cy, R, rot, { mark: null });
  o += pline([H, [cx, cy]], R * 0.09, BK.ink) + pline([[H[0] - 0.03 * R, H[1] - 0.1 * R], [H[0] + 0.12 * R, H[1] + 0.5 * R]], R * 0.16, BK.frame);
  o += pline([[H[0] - 0.05 * R, H[1] - 0.2 * R], [H[0] - 0.02 * R, H[1] - 0.06 * R]], R * 0.08, BK.ink) + pline([[H[0] - 0.36 * R, H[1] - 0.22 * R], [H[0] + 0.2 * R, H[1] - 0.24 * R]], R * 0.09, BK.ink);
  if (k > 0) { const e = [lerp(H[0], G[0], k), lerp(H[1], G[1], k)]; o += `<line x1="${f1(H[0])}" y1="${f1(H[1])}" x2="${f1(e[0])}" y2="${f1(e[1])}" stroke="${BL.com}" stroke-width="${f1(R * 0.045)}" stroke-dasharray="${f1(R * 0.12)} ${f1(R * 0.09)}" stroke-linecap="round"/>`; }
  if (dots > 0) o += g(`<circle cx="${f1(G[0])}" cy="${f1(G[1])}" r="${f1(R * 0.085)}" fill="${BL.com}" stroke="#fff" stroke-width="3"/><circle cx="${f1(Cn[0])}" cy="${f1(Cn[1])}" r="${f1(R * 0.085)}" fill="${BK.tire}" stroke="#fff" stroke-width="3"/>`, { o: dots });
  return { svg: o, H, G, C: Cn };
}
// コマ
function koma(x, y, s, t) {
  let d = '';
  for (let i = 0; i < 4; i++) { const a = t * 7 + i * Math.PI / 2, cx = Math.cos(a) * 78, z = Math.sin(a); if (z > -0.2) d += `<circle cx="${f1(cx)}" cy="${f1(-22 + z * 20)}" r="9" fill="${C.red}" opacity="${f1(clamp(0.3 + z))}"/>`; }
  return `<g transform="translate(${x} ${y}) rotate(${f1(Math.sin(t * 2.1) * 4)}) scale(${s})"><path d="M -92 -22 L 0 112 L 92 -22 Q 0 32 -92 -22 Z" fill="${BK.ped}" stroke="${BK.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M -92 -22 Q 0 -74 92 -22 Q 0 32 -92 -22 Z" fill="${BK.spring}" stroke="${BK.ink}" stroke-width="5"/>${d}<line x1="0" y1="-48" x2="0" y2="-100" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/></g>`;
}
// カートの くるま（おした ほうへ むきが そろう）
const caster = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-90" y="-150" width="200" height="90" rx="10" fill="none" stroke="${BK.spoke}" stroke-width="8"/><path d="M -60 -150 v 90 M -10 -150 v 90 M 40 -150 v 90 M 90 -150 v 90" stroke="${BK.spoke}" stroke-width="5"/><line x1="40" y1="-60" x2="40" y2="-20" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/><line x1="40" y1="-20" x2="40" y2="62" stroke="${BL.com}" stroke-width="5" stroke-dasharray="10 8"/><line x1="40" y1="-20" x2="4" y2="34" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/><circle cx="4" cy="34" r="28" fill="${BK.spoke}" stroke="${BK.ink}" stroke-width="6"/><circle cx="4" cy="34" r="6" fill="${BK.ink}"/><rect x="-110" y="62" width="250" height="10" rx="5" fill="${BK.gndD}"/></g>`;
// 2011ねんの じっけんの じてんしゃ（よこから。みぎが まえ）。x, y：まんなか。hiW：おもりの ひかり
function tmsBike(x, y, s, t, { hiW = 0, spin = 1 } = {}) {
  const P = (a, b) => [x + (a - 154) * s, y + (b - 110) * s];
  const wheelS = (c, r, rot, fill) => { const [px, py] = pol(c[0], c[1], r * 0.62, rot); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r)}" fill="${fill}" stroke="${BK.ink}" stroke-width="${f1(3.4 * s)}"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r * 0.2)}" fill="${BK.ink}"/>`; };
  let o = `<rect x="${f1(x - 150 * s)}" y="${f1(y + 50 * s)}" width="${f1(300 * s)}" height="${f1(4 * s)}" rx="${f1(2 * s)}" fill="${BK.gndD}"/>`;
  o += pline([P(70, 140), P(120, 74), P(210, 74), P(238, 140)], 4.4 * s, BK.ink) + pline([P(210, 74), P(218, 50), P(232, 50)], 4.4 * s, BK.ink);
  if (hiW > 0) o += `<rect x="${f1(P(150, 54)[0] - 8 * s)}" y="${f1(P(150, 54)[1] - 8 * s)}" width="${f1(50 * s)}" height="${f1(40 * s)}" rx="${f1(8 * s)}" fill="${BK.hi}" opacity="${0.7 * hiW}"/>`;
  o += `<rect x="${f1(P(150, 54)[0])}" y="${f1(P(150, 54)[1])}" width="${f1(34 * s)}" height="${f1(24 * s)}" rx="${f1(4 * s)}" fill="${BK.spoke}" stroke="${BK.ink}" stroke-width="${f1(1.4 * s)}"/>`;
  o += wheelS(P(70, 120), 12 * s, -t * 300 * spin, BK.spring) + wheelS(P(238, 120), 12 * s, -t * 300 * spin, BK.spring);
  o += wheelS(P(70, 146), 14 * s, t * 260 * spin, '#fff') + wheelS(P(238, 146), 14 * s, t * 260 * spin, '#fff');
  return { svg: o, disc: P(70, 120), wheel: P(70, 146), front: P(238, 146), box: P(167, 66) };
}
// じっけんの じてんしゃを うしろから（かんたんな え）
function rearTms(cx, gy, s, { lean = 0, steer = 0 } = {}) {
  const st = clamp(steer, -1, 1), ab = Math.abs(st);
  let b = '';
  if (ab > 0.02) b += `<rect x="${f1(st * 26 - 8 - ab * 8)}" y="-66" width="${f1(16 + ab * 16)}" height="66" rx="8" fill="#5a5850"/>`;
  b += `<rect x="-9" y="-70" width="18" height="70" rx="9" fill="${BK.ink}"/><ellipse cx="0" cy="-96" rx="26" ry="26" fill="${BK.spring}" stroke="${BK.ink}" stroke-width="5"/>`;
  b += `<line x1="0" y1="-70" x2="${f1(st * 8)}" y2="-250" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/><rect x="-34" y="-200" width="68" height="46" rx="8" fill="${BK.spoke}" stroke="${BK.ink}" stroke-width="5"/>`;
  b += `<line x1="${f1(-58 + 12 * st)}" y1="${f1(-250 - 12 * st)}" x2="${f1(58 - 6 * st)}" y2="${f1(-250 + 12 * st)}" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/>`;
  return `<g transform="translate(${f1(cx)} ${f1(gy)}) rotate(${f1(lean)}) scale(${s})">${b}</g>`;
}
// たおれかけ → ハンドル → もどる の くりかえし（u：0〜1）。もどり値：lean（ど）、steer（-1〜1）、shift（タイヤの よこの うごき 0〜1）
function recover(u) {
  const a = eio(clamp(u / 0.3)), b = eio(clamp((u - 0.28) / 0.16)), c = eio(clamp((u - 0.46) / 0.4));
  return { lean: a * (1 - c), steer: b * (1 - eio(clamp((u - 0.62) / 0.3))), shift: c };
}
const titleBike = (t, t0) => {
  const bo = prog(t, t0, 0.4);
  if (bo <= 0) return '';
  const bx = lerp(240, 1400, prog(t, t0, 4.2)), bs = 2.4, by = 890;
  return g(`<rect x="160" y="${by + 30 * bs}" width="1600" height="10" rx="5" fill="${BK.gndD}"/>` + speedLines(bx - 100, by - 80, 0.6, t).replace(/#fff/g, '#e3dac4') + bike(bx, by, bs, { rot: deg((bx - 240) / (30 * bs)), crank: 25 + deg((bx - 240) / (30 * bs)) / 1.727, rider: true }), { o: bo });
};

// 1. つかみ：とめて あると パタン、はしると たおれない
const HK = { x: 800, y: 644, s: 4.2, w: 250 };
SCENES.push({
  id: 'hook',
  draw(t) {
    const c = [0, 1, 2, 3, 4].map(k => cue(k));
    let out = '';
    const bk = prog(t, c[2] - 0.5, 0.5);
    if (bk < 1) {
      // A：とめて ある じてんしゃ（よこから）。たおれる ようすは、てまえへ ぺたんと つぶれる えで みせる
      let a = paperBg() + `<rect x="0" y="800" width="1920" height="280" fill="${BK.gnd}"/><rect x="0" y="800" width="1920" height="8" fill="${BK.gndD}"/>`;
      const bx = 700, by = 692, bs = 3.6, r = 30 * bs, GY = by + r, mid = bx + 46 * bs;
      const tf = cueF(0, 0.5), f = clamp((t - tf) / 0.9), fall = f * f, up = eo(prog(t, cue(1) - 0.4, 0.5));
      const k = lerp(lerp(1, 0.13, fall), 1, up), wob = t < tf ? Math.sin(t * 5) * 1.6 * clamp(t / 1.2) : 0;
      a += `<ellipse cx="${mid}" cy="${GY + 10}" rx="${f1(250 + 60 * (1 - k))}" ry="${f1(12 + 60 * (1 - k))}" fill="#3d311f" opacity="0.14"/>`;
      a += `<g transform="translate(${mid} ${GY}) rotate(${f1(wob)}) skewX(${f1(-18 * (1 - k))}) scale(1 ${f1(k)}) translate(${-mid} ${-GY})">${bike(bx, by, bs, { crank: 30 })}</g>`;
      a += lab(mid, 250, 'とめて ある じてんしゃ', win(t, 0.5, tf + 0.2, 0.3), { col: C.ink, size: 44 });
      a += burst(mid + 420, 560, 'パタン', t, tf + 0.8, { col: C.redUi, size: 64, end: cue(1) - 0.3 });
      // タイヤは 2つ、まえと うしろに 1れつ
      const h1 = prog(t, cueF(1, 0.12), 0.3), h2 = prog(t, cueF(1, 0.28), 0.3);
      a += `<circle cx="${bx}" cy="${by}" r="${r + 10}" fill="none" stroke="${BK.hi}" stroke-width="12" opacity="${0.9 * h1}"/><circle cx="${bx + 92 * bs}" cy="${by}" r="${r + 10}" fill="none" stroke="${BK.hi}" stroke-width="12" opacity="${0.9 * h2}"/>`;
      a += lab(mid + 560, 420, 'タイヤは 2つ だけ', prog(t, cueF(1, 0.2), 0.3), { col: BK.tireD, size: 46 });
      const l1 = eo(prog(t, cueF(1, 0.55), 0.6));
      a += g(`<line x1="${bx - r}" y1="832" x2="${f1(lerp(bx - r, bx + 92 * bs + r, l1))}" y2="832" stroke="${BL.com}" stroke-width="10" stroke-linecap="round"/>`, { o: prog(t, cueF(1, 0.55), 0.2) });
      a += lab(mid + 560, 540, 'まえと うしろに 1れつ', prog(t, cueF(1, 0.62), 0.3), { col: C.redUi, size: 46 });
      out += a;
    }
    if (bk > 0) {
      // B：こいで はしる
      const tb = t - (c[2] - 0.5), rot = HK.w * tb, crank = 25 + (HK.w / 1.727) * tb;
      let b = roadBg(rad(HK.w) * 30 * HK.s * tb, 770);
      b += speedLines(HK.x - 170, 520, 1, t);
      b += bike(HK.x, HK.y, HK.s, { rot, crank, rider: true });
      b += lab(1500, 300, 'まっすぐ たって すすむ', prog(t, cueF(2, 0.55), 0.3), { col: C.accent, size: 48 });
      b += pop(bigQ(170), t, c[4] + 0.9, 1560, 520);
      b += wipe('hkw', 250, 590, 165, kidShow('S', t, 190, 722, { s: 0.46, start: c[2] + 0.2, n: 0, bubble: false, look: [7, -3] }) + kidShow('B', t, 322, 722, { s: 0.46, start: c[2] + 0.4, n: 1, bubble: false, look: [7, -3] }));
      b += talkBubble('S', 430, 330, 196, 722 - (KID_HEAD.S[0] + 10) * 0.46, 46);
      out += g(b, { o: bk });
    }
    out += topBadge();
    // 題名
    const tt0 = cueE(4) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 210);
      const sz = 108;
      out += g(`<text x="0" y="0" font-size="${sz}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${BK.tireD}">じてんしゃ</tspan>は、はしって いると</text>`, { x: 960, y: 370, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="${sz}" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.redUi}">たおれない</tspan>の？</text>`, { x: 960, y: 530, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += titleBike(t, tt0 + 1.5);
    }
    return out;
  },
});

// 2. 予想（正解は 1番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'はしって いると、どうして たおれないの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    out += pop(bike(-150, 0, 2.3, { rot: t * 120, crank: 25 + t * 70, rider: true }) + text(60, -250, '？', { size: 110, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1712, 440);
    out += kidShow('S', t, 1770, 850, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    out += lab(1640, 590, 'ハンドルを みよう', prog(t, cue(4) + 0.8, 0.3), { col: C.accent, size: 36 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 700, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. たおれそうな ほうへ ハンドル → タイヤが からだの したへ（うしろから）
SCENES.push({
  id: 'steer',
  draw(t) {
    const c = [0, 1, 2, 3, 4].map(k => cue(k)), GY = 790, S = 1.35, L = 16, D = Math.sin(rad(L)) * 250 * S;
    let out = roadBehind(t, GY);
    // うごき
    let lean = 0, steer = 0, cx = 960;
    if (t < c[1]) { const w = clamp((c[1] - t) / 0.5); lean = Math.sin(t * 2.4) * 2.4 * w; steer = Math.sin(t * 2.4 + 0.5) * 0.3 * w; }
    else if (t < c[4]) {
      const a = eio(prog(t, c[1] + 0.1, 1.3)), b = eio(prog(t, cueF(1, 0.55), 0.8)), m = eio(prog(t, c[2] + 0.5, 3.0));
      lean = L * a * (1 - m); steer = b * (1 - eio(prog(t, c[2] + 2.2, 1.4))); cx = 960 + D * m;
    } else {
      // ひだりへ たおれかけたら、ひだりへ
      const t1 = c[4] + 0.5, a = eio(prog(t, t1, 1.1)), b = eio(prog(t, t1 + 0.9, 0.7)), m = eio(prog(t, t1 + 1.7, 2.4));
      lean = -L * a * (1 - m); steer = -b * (1 - eio(prog(t, t1 + 3.0, 1.2))); cx = 960 + D - D * m;
    }
    // もとの タイヤの ばしょ（うすく）
    const gO = win(t, c[2] + 0.5, c[4] - 0.2, 0.4);
    out += g(`<rect x="${960 - 13}" y="${GY - 6}" width="26" height="14" rx="7" fill="${BK.ink}" opacity="0.3"/>` + arrow2(990, GY + 44, 960 + D - 6, GY + 44, BK.tireD, 9), { o: gO });
    out += `<ellipse cx="${f1(cx)}" cy="${GY + 6}" rx="70" ry="12" fill="#3d311f" opacity="0.18"/>`;
    out += rearBike(cx, GY, S, { lean, steer });
    out += comDrop(cx, GY, S, lean, prog(t, c[1] - 0.1, 0.4));
    // ハンドルの やじるし
    const hO = win(t, cueF(1, 0.55), c[2] + 2.4, 0.3), hL = t > c[4] ? win(t, c[4] + 1.4, c[4] + 3.6, 0.3) : 0;
    const hx = cx + Math.sin(rad(lean)) * 268 * S, hy = GY - Math.cos(rad(lean)) * 268 * S + 30;
    out += g(arcArrow(hx, hy + 150, 190, 250, 292, BL.com, 12, 1), { o: hO }) + g(arcArrow(hx, hy + 150, 190, 290, 248, BL.com, 12, -1), { o: hL });
    // せつめい
    out += lab(960, 130, 'うしろから みた ところ', win(t, 0.4, c[1] - 0.2, 0.3), { col: C.accent, size: 42 });
    out += lab(430, 330, 'ハンドルを ちょこっと うごかす', win(t, cueF(0, 0.55), c[1] - 0.2, 0.3), { col: C.ink, size: 40 });
    const stO = 1 - prog(t, c[4] - 0.3, 0.3);
    out += lab(400, 250, '① みぎへ たおれそう', prog(t, c[1] + 0.3, 0.3) * stO, { col: BL.com, size: 42 });
    out += lab(400, 370, '② ハンドルを みぎへ', prog(t, cueF(1, 0.55), 0.3) * stO, { col: C.ink, size: 42 });
    out += lab(400, 490, '③ タイヤが からだの したへ', prog(t, cueF(2, 0.5), 0.3) * stO, { col: BK.tireD, size: 42 });
    out += tag(cx + Math.sin(rad(lean)) * 250 * S + 14, GY - Math.cos(rad(lean)) * 250 * S, 1500, 330, 'からだの おもさ', win(t, c[1] + 0.6, c[2] + 0.3, 0.3), { col: BL.com, size: 38 });
    out += lab(430, 250, 'ひだりへ たおれそうなら、ひだりへ', prog(t, c[4] + 0.6, 0.3), { col: C.ink, size: 40 });
    out += lab(430, 370, 'タイヤが からだの したへ もどる', prog(t, c[4] + 2.4, 0.3), { col: BK.tireD, size: 40 });
    out += kidShow('B', t, 1770, 832, { s: 0.45, start: c[3] - 0.8, n: 0 });
    out += topBadge();
    return out;
  },
});

// 4. すすみながら、タイヤの とおりみちを まげる（うえから）／とまったままでは できない
SCENES.push({
  id: 'path',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), V = 340, Y0 = 350, BX = 560, S = 2.2, D = 104;
    let out = paperBg();
    // みち
    out += `<rect x="0" y="200" width="1920" height="400" fill="${BL.road}"/><rect x="0" y="200" width="1920" height="8" fill="${BL.roadD}"/><rect x="0" y="592" width="1920" height="8" fill="${BL.roadD}"/>`;
    for (let i = 0; i < 9; i++) { const x = wrapX(i * 250 - t * V, 2250) - 200; out += `<rect x="${f1(x)}" y="232" width="120" height="10" rx="5" fill="#fff" opacity="0.8"/>`; }
    const tL = c0 + 0.9, tS = c0 + 2.5;
    const yw = tt => D * eio(prog(tt, tS, 1.9)), body = tt => D * eo(prog(tt, tL, 1.1));
    // とおりみち（うしろの タイヤ・まえの タイヤ）
    const FW = 150 * S, pts = [], ptsF = [];
    for (let k = 0; k <= 90; k++) { const tt = t - k * 0.04; if (tt < 0) break; pts.push([BX - V * (t - tt), Y0 + yw(tt)]); ptsF.push([BX + FW - V * (t - tt), Y0 + yw(tt + FW / V * 0.7)]); }
    const trO = prog(t, 0.3, 0.4);
    if (pts.length > 1) out += g(pline(ptsF, 10, '#8fb3cf', 'stroke-dasharray="2 16"') + pline(pts, 12, BL.track, 'opacity="0.75"'), { o: trO });
    const ang = deg(Math.atan2(yw(t + 0.03) - yw(t - 0.03), V * 0.06));
    const sp = prog(t, tS - 0.2, 1.7), steer = sp > 0 && sp < 1 ? 26 * Math.sin(sp * Math.PI) * (sp < 0.6 ? 1 : 0.6) : 0;
    const off = body(t) - yw(t);
    out += topBike(BX, Y0 + yw(t), S, { ang, steer, off: off / S, dot: prog(t, tL - 0.3, 0.3) });
    // からだの おもさ（あかい てん）の ばしょ
    const ar = rad(ang), dx = BX + (74 * S) * Math.cos(ar) - off * Math.sin(ar), dy = Y0 + yw(t) + (74 * S) * Math.sin(ar) + off * Math.cos(ar);
    out += lab(960, 130, 'うえから みた ところ', prog(t, 0.4, 0.3), { col: C.accent, size: 42 });
    out += g(arrow2(1560, 270, 1760, 270, C.ink, 9) + text(1540, 272, 'すすむ むき', { size: 38, w: 900, anchor: 'end' }), { o: prog(t, 0.6, 0.3) });
    const nO = win(t, 0.6, tL + 0.1, 0.3);
    out += tag(BX + 150 * S, Y0 - 50 * S, BX + 150 * S + 120, Y0 + 190, 'ハンドル', nO, { col: C.ink, size: 36 }) + tag(BX + 190 * S, Y0, BX + 190 * S + 260, Y0 + 100, 'まえの タイヤ', nO, { col: C.ink, size: 36 }) + tag(BX - 20, Y0 + 6, BX - 160, Y0 + 190, 'うしろの タイヤ', nO, { col: C.ink, size: 36 });
    out += tag(dx + 10, dy + 12, 1160, 540, 'からだが みぎへ', win(t, tL + 0.3, tS + 0.9, 0.3), { col: BL.com, size: 38 });
    out += tag(BX - 260, Y0 + yw(t - 260 / V) + 4, 330, 548, 'タイヤの とおりみちが まがる', prog(t, tS + 1.9, 0.3), { col: BL.track, size: 38 });
    out += lab(1400, 548, 'タイヤが からだの したへ', prog(t, tS + 2.3, 0.3), { col: BK.tireD, size: 38 });
    // とまったまま
    const b = prog(t, c1 - 0.2, 0.5);
    if (b > 0) {
      const tf = c1 + 1.3, f = clamp((t - tf) / 1.2), fall = f * f, wob = t < tf ? Math.sin((t - c1) * 6) * 2.5 : 0;
      let s = card(1500, 216);
      s += text(-700, -60, 'とまったまま だと…', { size: 44, w: 900, anchor: 'start' });
      s += text(-700, 20, 'ハンドルを きっても、', { size: 38, w: 700, anchor: 'start', fill: C.muted }) + text(-700, 70, 'タイヤが からだの したへ いけない', { size: 38, w: 700, anchor: 'start', fill: C.muted });
      s += `<rect x="60" y="86" width="600" height="8" rx="4" fill="${BK.gndD}"/>`;
      s += rearBike(200, 88, 0.56, { lean: wob + 82 * fall, steer: t < tf ? Math.sin((t - c1) * 6 + 0.5) * 0.8 : 0.4, rider: false });
      out += g(s, { x: 960, y: 726, o: b });
      out += burst(1500, 726, 'パタン', t, tf + 1.1, { col: C.redUi, size: 50 });
    }
    out += topBadge();
    return out;
  },
});

// 5. ひとが のって いない じてんしゃも、じぶんで たちなおる
SCENES.push({
  id: 'alone',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), bx = 330, by = 644, bs = 4.0;
    let out = roadBg(rad(HK.w) * 30 * bs * t, 770);
    const en = eo(prog(t, 0.2, 1.0));
    out += speedLines(lerp(-400, bx - 150, en), 520, 1, t);
    out += bike(lerp(-500, bx, en), by, bs, { rot: HK.w * t, crank: 30 });
    out += tag(bx + 31 * bs, by - 50 * bs, 520, 300, 'だれも のって いない', prog(t, c0 + 0.8, 0.3), { col: C.ink, size: 44 });
    // まるい まど：うしろから みた ところ
    const wO = prog(t, cueF(0, 0.5), 0.5);
    if (wO > 0) {
      const WX = 1440, WY = 470, T0 = cueF(0, 0.5) + 0.6, per = 3.6, n = Math.floor(Math.max(0, t - T0) / per), u = clamp(((t - T0) - n * per) / per * 1.15), dir = n % 2 ? -1 : 1;
      const r = recover(t > T0 ? u : 0), L = 15, s = 1.45, D = Math.sin(rad(L)) * 190 * s;
      const base = WX + (n % 2 ? D : 0) - D / 2, cx = base + dir * D * r.shift;
      const GYw = WY + 196;
      let w = `<rect x="${WX - 300}" y="${GYw}" width="600" height="200" fill="${BL.road}"/><rect x="${WX - 300}" y="${GYw}" width="600" height="8" fill="${BL.roadD}"/>`;
      w += rearBike(cx, GYw, s, { lean: dir * L * r.lean, steer: dir * r.steer, rider: false });
      w += comDrop(cx, GYw, s, dir * L * r.lean, 1, 190);
      const hx = cx + Math.sin(rad(dir * L * r.lean)) * 268 * s, hy = GYw - 268 * s - 16;
      const ao = clamp(r.steer * 1.5);
      w += g(dir > 0 ? arcArrow(hx, hy + 170, 170, 248, 292, BL.com, 11, 1) : arcArrow(hx, hy + 170, 170, 292, 248, BL.com, 11, -1), { o: ao });
      out += g(wipe('alw', WX, WY, 270, w), { o: wO });
      out += lab(WX, 130, 'うしろから みた ところ', wO, { col: C.accent, size: 38 });
      out += lab(WX, 800, 'じぶんで ハンドルを きって たちなおる', prog(t, cueF(1, 0.45), 0.3), { col: BL.com, size: 40 });
    }
    out += lab(520, 400, 'じゅうぶん はやい とき だけ', prog(t, c1 + 0.3, 0.3), { col: BK.tireD, size: 44 });
    out += lab(330, 792, 'まねしない', prog(t, c0 + 1.4, 0.3), { col: C.red, size: 48 }) + g(warnIcon(0.8), { x: 130, y: 790, o: prog(t, c0 + 1.4, 0.3) });
    out += topBadge();
    return out;
  },
});

// 6. ながい あいだの せつめい：コマの ような ちから と、すすむ むきに そろう しくみ（トレール）
SCENES.push({
  id: 'old',
  draw(t) {
    const c = [0, 1, 2, 3].map(k => cue(k));
    let out = paperBg() + topBadge();
    // どうして ひとりでに？
    const aO = 1 - prog(t, c[1] - 0.3, 0.4);
    if (aO > 0) {
      const tq = Math.max(0, t - 0.6), u = (tq % 3.4) / 3.4, n = Math.floor(tq / 3.4), dir = n % 2 ? -1 : 1, r = recover(t > 0.6 ? clamp(u * 1.15) : 0), D = Math.sin(rad(15)) * 190 * 1.5;
      const cx = 960 + (n % 2 ? D : 0) - D / 2 + dir * D * r.shift;
      let a = `<rect x="360" y="800" width="1200" height="10" rx="5" fill="${BK.gndD}"/>`;
      a += rearBike(cx, 800, 1.5, { lean: dir * 15 * r.lean, steer: dir * r.steer, rider: false });
      a += pop(bigQ(170), t, cueF(0, 0.3), 1380, 380);
      a += lab(500, 380, 'ひとりでに ハンドルが きれる', prog(t, cueF(0, 0.2), 0.3), { col: BL.com, size: 42 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c[1] - 0.1, 0.4);
    if (bO > 0) {
      let b = pop(badge('ながい あいだの せつめい', { fill: C.ochre, size: 48, pad: 44 }), t, c[1], 1000, 170);
      const cardN = (x, n, st) => pop(card(820, 540) + `<circle cx="-340" cy="-210" r="38" fill="${C.ochre}"/>` + text(-340, -207, n, { size: 46, w: 900, fill: '#fff' }), t, st, x, 520);
      b += cardN(500, '1', cueF(1, 0.4)) + cardN(1420, '2', cueF(1, 0.6));
      // 1：コマの ような ちから
      const k1 = prog(t, c[2] - 0.1, 0.4);
      if (k1 > 0) {
        let s = koma(300, 540, 0.9, t) + bwheel(660, 540, 108, t * 220) + arcArrow(660, 540, 134, 215, 325, BK.tireD, 12, 1);
        s += text(300, 692, 'まわる コマ', { size: 36, w: 900, fill: C.muted }) + text(660, 692, 'まわる タイヤ', { size: 36, w: 900, fill: C.muted });
        s += text(520, 322, 'コマの ような ちから', { size: 46, w: 900, fill: BK.tireD });
        s += g(text(500, 748, 'かたむいた ほうへ ハンドルを きる はたらき', { size: 30, w: 700, fill: C.ink }), { o: prog(t, cueF(2, 0.5), 0.3) });
        b += g(s, { o: k1 });
      }
      // 2：すすむ むきに そろう（トレール）
      const k2 = prog(t, c[3] - 0.1, 0.4);
      if (k2 > 0) {
        const F = frontSide(1290, 562, 98, { k: eo(prog(t, cueF(3, 0.2), 0.8)), dots: prog(t, cueF(3, 0.36), 0.3), rot: 0 });
        let s = F.svg + caster(1650, 610, 0.8);
        s += text(1440, 322, 'すすむ むきに そろう しくみ', { size: 42, w: 900, fill: C.redUi });
        s += g(`<path d="M ${f1(F.C[0])} ${F.C[1] + 30} v 14 H ${f1(F.G[0])} v -14" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text((F.C[0] + F.G[0]) / 2, F.C[1] + 74, 'トレール', { size: 34, w: 900 }), { o: prog(t, cueF(3, 0.5), 0.3) });
        s += g(text(1660, 716, 'カートの くるま', { size: 32, w: 900, fill: C.muted }), { o: prog(t, cueF(3, 0.45), 0.3) });
        s += g(arrow2(1570, 430, 1770, 430, C.muted, 8) + text(1670, 398, 'まえ', { size: 30, w: 900, fill: C.muted }), { o: 1 });
        b += g(s, { o: k2 });
      }
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. 2011ねん：2つを けした じてんしゃでも たちなおった → おもさの ばしょも だいじ
SCENES.push({
  id: 'tms',
  draw(t) {
    const c = [0, 1, 2, 3, 4, 5].map(k => cue(k));
    let out = paperBg() + topBadge();
    const endO = 1 - prog(t, c[5] - 0.4, 0.4);
    if (endO > 0) {
      let a = pop(badge('2011ねんの じっけん', { fill: C.ochre, size: 48, pad: 44 }), t, 0.3, 1000, 150);
      // じっけんの じてんしゃ（よこから）
      const mv = eio(prog(t, c[1] - 0.6, 0.7));
      const M = tmsBike(lerp(960, 520, mv), lerp(560, 520, mv), lerp(3.6, 2.7, mv), t, { hiW: win(t, c[3] + 0.2, c[4] + 0.2, 0.3) * (0.6 + 0.4 * Math.sin(t * 7)) });
      a += g(M.svg, { o: prog(t, 0.5, 0.5) });
      const tg = 1 - prog(t, c[1] - 0.7, 0.3);
      a += tag(M.disc[0], M.disc[1] - 40, 520, 290, 'はんたいに まわる えんばん', prog(t, cueF(0, 0.3), 0.3) * tg, { col: BK.springD, size: 38 });
      a += lab(520, 800, 'コマの ような ちからを けす', prog(t, cueF(0, 0.42), 0.3) * tg, { col: BK.tireD, size: 40 });
      a += lab(1400, 800, '「すすむ むきに そろう」も けす', prog(t, cueF(0, 0.58), 0.3) * tg, { col: C.redUi, size: 40 });
      a += tag(M.front[0] + 10, M.front[1] + 30, 1470, 330, 'トレールを すこし マイナスに', prog(t, cueF(0, 0.58), 0.3) * tg, { col: C.redUi, size: 36 });
      a += tag(M.box[0], M.box[1], 520, 300, 'おもさの ばしょも だいじ', win(t, c[3] + 0.3, c[4] + 0.2, 0.3), { col: C.redUi, size: 40 });
      a += lab(440, 760, 'ひとは のせない', win(t, c[1] + 0.2, c[3] - 0.1, 0.3), { col: C.ink, size: 38 });
      // よこから おす（うしろから みた ところ）
      const pO = win(t, c[1] - 0.2, c[4] - 0.3, 0.4);
      if (pO > 0) {
        const T0 = c[1] + 1.2, u = clamp((t - T0) / 4.2), r = recover(u), L = 16, s = 1.5, D = Math.sin(rad(L)) * 190 * s, cx = 1300 + D * r.shift, GY = 800;
        let p = `<rect x="960" y="${GY}" width="820" height="10" rx="5" fill="${BK.gndD}"/>`;
        p += rearTms(cx, GY, s, { lean: L * r.lean, steer: r.steer });
        p += comDrop(cx, GY, s, L * r.lean, 1, 178);
        const pk = win(t, T0 - 0.5, T0 + 0.7, 0.2);
        p += g(arrow2(1040, 560, 1200, 560, C.ink, 14) + text(1100, 500, 'ドン', { size: 52, w: 900 }), { o: pk });
        p += g(arcArrow(cx + Math.sin(rad(L * r.lean)) * 250 * s, GY - 250 * s + 120, 140, 250, 292, BL.com, 10, 1), { o: clamp(r.steer * 1.5) });
        p += lab(1400, 260, 'うしろから みた ところ', 1, { col: C.accent, size: 36 });
        p += pop(okIcon(), t, T0 + 4.0, 1640, 470, { s: 2.2 });
        p += lab(1640, 580, 'たちなおった', prog(t, T0 + 4.0, 0.3), { col: C.accent, size: 44 });
        a += g(p, { o: pO });
        a += g(text(1400, 326, '（じそく やく 8キロより はやい とき）', { size: 32, w: 900, fill: C.muted }), { o: pO * prog(t, T0 + 1.0, 0.3) });
      }
      // まえの ぶぶんが さきに たおれる（うえから みた ところ）
      const fO = prog(t, c[4] - 0.2, 0.4);
      if (fO > 0) {
        const sw = eio(prog(t, c[4] + 0.8, 1.6)), ang = 24 * sw, PX = -60, PY = 20;
        let f = card(860, 520);
        f += text(-390, -208, 'うえから みた ところ', { size: 36, w: 900, fill: C.accent, anchor: 'start' });
        f += `<line x1="-360" y1="${PY}" x2="360" y2="${PY}" stroke="${BK.spoke}" stroke-width="4" stroke-dasharray="10 10"/>`;
        f += `<line x1="-330" y1="${PY}" x2="${PX}" y2="${PY}" stroke="${BK.ink}" stroke-width="16" stroke-linecap="round"/>`;
        f += `<g transform="rotate(${f1(ang)} ${PX} ${PY})"><line x1="${PX}" y1="${PY}" x2="220" y2="${PY}" stroke="${BL.com}" stroke-width="20" stroke-linecap="round"/><circle cx="220" cy="${PY}" r="26" fill="${BL.com}"/><line x1="${PX + 60}" y1="${PY - 70}" x2="${PX + 60}" y2="${PY + 70}" stroke="${BK.ink}" stroke-width="10" stroke-linecap="round"/></g>`;
        f += `<circle cx="${PX}" cy="${PY}" r="16" fill="#fff" stroke="${BK.ink}" stroke-width="6"/>`;
        f += text(-200, PY - 44, 'うしろの ぶぶん', { size: 32, w: 900, fill: C.muted });
        f += g(text(90, -110, 'まえの ぶぶんが さきに たおれる', { size: 34, w: 900, fill: BL.com }), { o: prog(t, c[4] + 0.9, 0.3) });
        f += g(text(0, 222, '→ ハンドルが たおれる ほうへ きれる', { size: 36, w: 900 }), { o: prog(t, cueF(4, 0.6), 0.3) });
        f += g(arrow2(310, -208, 390, -208, C.muted, 7) + text(290, -206, 'まえ', { size: 28, w: 900, fill: C.muted, anchor: 'end' }), {});
        a += g(f, { x: 1400, y: 540, o: fO });
      }
      out += g(a, { o: endO });
    }
    out += kidShow('K', t, 860, 842, { s: 0.55, start: c[2] - 0.8, n: 0, bubble: false, end: c[3] + 0.6 });
    out += talkBubble('K', 860, 610, 842, 742, 46);
    // どれか ひとつ だけでは ない
    const zO = prog(t, c[5] - 0.1, 0.4);
    if (zO > 0) {
      let z = chipsRow([['コマの ような ちから', BK.tireD], ['すすむ むきに そろう しくみ', C.redUi], ['おもさの ばしょ', C.ochre]], t, 960, 400, { size: 44, start: c[5] + 0.2, step: 0.5 });
      z += burst(960, 620, 'どれか ひとつ だけでは ない', t, cueF(5, 0.45), { col: C.ink, size: 60 });
      out += g(z, { o: zO });
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const cs = [1, 2, 3, 4, 5, 6].map(k => cue(k));
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cs[0] - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -560;
      let a = pop(card(1340, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1060, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['たおれそうな ほうへ ハンドル', BL.com], ['タイヤが からだの したへ', BK.tireD], ['すすみながら', C.ochre]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cs[0] - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 54, pad: 44 }), t, cs[0] - 0.2, 400, 196);
      const eye = `<g transform="scale(0.3)">${eyeIcon(1)}</g>`, pipe = `<line x1="-14" y1="-30" x2="14" y2="30" stroke="${BK.frame}" stroke-width="14" stroke-linecap="round"/><line x1="-14" y1="-30" x2="24" y2="50" stroke="${BL.com}" stroke-width="5" stroke-dasharray="8 6"/>`;
      const two = `<circle cx="-18" cy="0" r="13" fill="${BK.tire}" stroke="#fff" stroke-width="3"/><circle cx="18" cy="0" r="13" fill="${BL.com}" stroke="#fff" stroke-width="3"/>`;
      const helm = `<circle cx="0" cy="6" r="26" fill="${BK.skin}"/><path d="M -30 2 A 30 30 0 0 1 30 2 Z" fill="${BK.helmet}"/>`;
      const items = [
        [eye, 'とめて ある じてんしゃを、まよこから みる', C.ink],
        [pipe, 'ハンドルの したの つつを、じめんまで のばす', C.ink],
        [two, 'タイヤが ふれる ところと、どっちが まえ？', C.ink],
        [warnIcon(0.8), 'さわらないで、みるだけ', C.red],
        [warnIcon(0.8), 'のって いない じてんしゃを はしらせない', C.red],
        [helm, 'のる ときは ヘルメット', C.ink],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1000, 44, 900)));
      items.forEach(([ic, s, col], i) => {
        b += pop(ic + text(96, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, cs[i], 200, 312 + i * 92);
      });
      // みぎ：まえの タイヤを まよこから
      const F = frontSide(1610, 540, 140, { k: eo(prog(t, cs[1] + 0.3, 1.4)), dots: prog(t, cs[2] + 0.2, 0.3) });
      let f = F.svg;
      f += g(bigQ(110), { x: (F.C[0] + F.G[0]) / 2, y: F.C[1] + 100, o: prog(t, cueF(3, 0.6), 0.3) });
      b += g(f, { o: prog(t, cs[0], 0.5) });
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
    const pg = 'くわしくは サイトの「じてんしゃは どうして はしって いると たおれないの？」へ';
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
