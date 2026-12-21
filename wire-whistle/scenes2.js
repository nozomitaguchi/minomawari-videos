// みのまわり図鑑 動画「風の強い日、電線はどうしてヒューヒュー鳴るの？」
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
const WW = { wind: '#8fc6ea', windD: '#3f8fc4', wire: '#3a3f47', vort: '#bfe3f5', vortD: '#2f7fb8', sound: '#e8412c', low: '#35657f', high: '#e8412c', wood: '#b98b5e', woodD: '#8a6238', wall: '#f6ead2', floor: '#d9b88c', copper: '#e2a868' };
// かぜの すじ：ひだりから みぎへ ながれる みじかい せん。yf(x, y) で まがる
function windDash(t, { x1 = 0, x2 = 1920, ys = [], speed = 400, len = 90, gap = 330, col = WW.wind, w = 7, o = 1, yf = null, seed = 0, skip = null } = {}) {
  if (o <= 0) return ''; let out = '';
  ys.forEach((y, j) => {
    const off = rnd(j + seed, 21) * gap;
    for (let x = x1 - gap + ((t * speed + off) % gap); x < x2; x += gap) {
      const xa = Math.max(x1, x), xb = Math.min(x2, x + len); if (xb - xa < 8) continue;
      if (skip && skip(xa, y)) continue;
      const fade = Math.min(clamp((xa - x1) / 80 + 0.2), clamp((x2 - xb) / 80 + 0.2));
      const pts = []; for (let k = 0; k <= 4; k++) { const xx = lerp(xa, xb, k / 4); pts.push([xx, yf ? yf(xx, y) : y]); }
      out += pline(pts, w, col, `opacity="${f2(o * fade)}"`);
    }
  });
  return out;
}
// でんせんを よけて ながれる かぜ
const around = (x0, y0, R) => (x, y) => { const dy = y - y0, s = dy >= 0 ? 1 : -1; return y + s * R * 1.1 * Math.exp(-Math.abs(dy) / (R * 2.5)) * Math.exp(-Math.pow((x - x0) / (R * 2.2), 2)); };
const wake = (x0, y0, R) => (x, y) => x > x0 - R * 0.5 && Math.abs(y - y0) < R * 2.3;
// でんせんの きりくち（そとは くろい カバー、なかは どうの せん）
function wireX(R) {
  const sr = R * 0.19, st = `fill="${WW.copper}" stroke="#a86f38" stroke-width="${f1(R * 0.04)}"`;
  let o = `<circle r="${R}" fill="${WW.wire}"/><circle r="${f1(R * 0.64)}" fill="#c98a4b"/>`;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; o += `<circle cx="${f1(Math.cos(a) * R * 0.4)}" cy="${f1(Math.sin(a) * R * 0.4)}" r="${f1(sr)}" ${st}/>`; }
  o += `<circle r="${f1(sr)}" ${st}/>`;
  o += `<path d="M ${f1(-R * 0.78)} ${f1(-R * 0.4)} A ${f1(R * 0.88)} ${f1(R * 0.88)} 0 0 1 ${f1(-R * 0.3)} ${f1(-R * 0.83)}" fill="none" stroke="#fff" stroke-width="${f1(R * 0.08)}" stroke-linecap="round" opacity="0.45"/>`;
  return o;
}
// うず（くるくる）。flip で まきかたを うらがえす
function swirl(r, flip = false) {
  const pts = [], N = 34, turns = 1.7;
  for (let i = 0; i <= N; i++) { const k = i / N, a = k * Math.PI * 2 * turns, rr = r * (1 - 0.86 * k); pts.push([Math.cos(a) * rr, (flip ? -1 : 1) * Math.sin(a) * rr]); }
  return `<circle r="${f1(r * 1.08)}" fill="${WW.vort}" opacity="0.75"/>` + pline(pts, Math.max(4, r * 0.2), WW.vortD);
}
// うずの れつ：P びょうごとに、うえ・した かわりばんこに はがれて、みぎへ ながれる
function street(t, x0, y0, R, { P = 0.9, U = 230, t0 = 0, xmax = 1980, o = 1 } = {}) {
  if (o <= 0 || t < t0) return '';
  let out = ''; const r = R * 0.72, d = R * 0.92;
  const n = Math.floor((t - t0) / P), i0 = Math.max(0, n - Math.ceil((xmax - x0) / (U * P)) - 2);
  for (let i = i0; i <= n; i++) {
    const age = t - t0 - i * P, top = i % 2 === 0, gk = clamp(age / (P * 1.3));
    const x = x0 + R * 0.75 + U * age * lerp(0.55, 1, gk);
    if (x > xmax) continue;
    const y = y0 + (top ? -1 : 1) * d * lerp(0.5, 1, eo(gk));
    const op = o * Math.min(1, age / 0.25) * clamp((xmax - x) / 220);
    out += g(swirl(r * lerp(0.4, 1, eo(gk)), !top), { x, y, r: (top ? 1 : -1) * age * 200, o: op });
  }
  return out;
}
// いま はがれた うず（番号と、はがれてからの びょう）。偶数＝うえ
const shed = (t, t0, P) => { const n = Math.floor((t - t0) / P); return t < t0 ? null : { n, top: n % 2 === 0, age: t - t0 - n * P }; };
// おとの なみ（まるい わが ひろがる）
function rings(x, y, t, { P = 0.6, c = 260, rmax = 420, col = WW.sound, w = 8, o = 1, a1 = 0, a2 = Math.PI * 2, t0 = 0 } = {}) {
  if (o <= 0) return ''; let out = '';
  const n = Math.floor((t - t0) / P);
  for (let i = Math.max(0, n - Math.ceil(rmax / (c * P))); i <= n; i++) {
    const r = (t - t0 - i * P) * c; if (r < 6 || r > rmax) continue;
    const op = o * Math.min(1, r / 40) * (1 - r / rmax);
    if (a2 - a1 >= Math.PI * 2 - 0.01) out += `<circle cx="${x}" cy="${y}" r="${f1(r)}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${f2(op)}"/>`;
    else out += `<path d="M ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x + Math.cos(a2) * r)} ${f1(y + Math.sin(a2) * r)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${f2(op)}"/>`;
  }
  return out;
}
// 「ヒュー」の もじ（ゆれながら でる）
function hyuu(x, y, t, st, { str = 'ヒュー', size = 70, col = WW.sound, end = 1e9, rot = -8 } = {}) {
  const o = Math.min(prog(t, st, 0.2), 1 - prog(t, end - 0.3, 0.3)); if (o <= 0.001) return '';
  let out = '';
  [...str].forEach((ch, i) => {
    const k = back(prog(t, st + i * 0.09, 0.35));
    out += g(text(0, 0, ch, { size, w: 900, fill: col, ls: 0, extra: `stroke="#fff" stroke-width="${size * 0.16}" paint-order="stroke" stroke-linejoin="round"` }), { x: i * size * 0.98, y: Math.sin(t * 7 - i * 0.9) * size * 0.1 - i * size * 0.08, s: Math.max(k, 0.001) });
  });
  return g(out, { x, y, r: rot, o });
}
const note = (size = 60, col = WW.sound) => text(0, 0, '♪', { size, w: 900, fill: col, ls: 0 });

// まどの そと：でんちゅうと でんせん、かぜで しなる き、とぶ はっぱ
const WIN = { x: 700, y: 120, w: 1080, h: 570 };
const POLE = { x: WIN.x + 700, y: WIN.y + 92 };
function wirePath(side, j, t, gust) {
  const ax = POLE.x + (j - 1) * 92, ay = POLE.y, vib = Math.sin(t * 38 + j * 2.1) * 3 * gust;
  const P0 = side < 0 ? [WIN.x - 30, ay + 36 + j * 10] : [WIN.x + WIN.w + 30, ay + 40 + j * 8];
  const Cc = [(P0[0] + ax) / 2, ay + 96 + vib];
  return { P0, Cc, P2: [ax, ay], mid: [(P0[0] + ax) / 4 + Cc[0] / 2, (P0[1] + ay) / 4 + Cc[1] / 2] };
}
function outside(t, id, gust = 1) {
  const { x, y, w, h } = WIN;
  let o = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`;
  o += `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc4de"/><stop offset="1" stop-color="#e4eff5"/></linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}s)"/>`;
  for (let i = 0; i < 4; i++) { const cx = x - 200 + ((t * (50 + i * 14) + i * 420) % (w + 400)); o += cloud(cx, y + 90 + i * 60, 0.55 + 0.12 * (i % 3), '#fff', 0.85); }
  o += `<path d="M ${x} ${y + h - 90} Q ${x + w * 0.3} ${y + h - 150} ${x + w * 0.6} ${y + h - 100} T ${x + w} ${y + h - 110} L ${x + w} ${y + h} L ${x} ${y + h} Z" fill="#a9cf9a"/>`;
  o += house(x + 400, y + h - 56, 0.75) + house(x + 930, y + h - 60, 0.62, '#f4ead8', '#5d7fa8');
  o += `<rect x="${x}" y="${y + h - 56}" width="${w}" height="56" fill="#8fbf82"/>`;
  o += `<g transform="translate(${x + 170} ${y + h - 30}) rotate(${f1(7 + Math.sin(t * 3.1) * 5 * gust)})">${tree(0, 0, 1.7)}</g>`;
  // でんちゅう
  o += `<rect x="${POLE.x - 13}" y="${POLE.y - 30}" width="26" height="${h}" fill="#8c7a66"/><rect x="${POLE.x - 118}" y="${POLE.y + 6}" width="236" height="16" rx="4" fill="#6f6052"/>`;
  for (let j = 0; j < 3; j++) {
    o += `<rect x="${POLE.x + (j - 1) * 92 - 8}" y="${POLE.y - 6}" width="16" height="16" rx="4" fill="#e9eef0" stroke="#6f6052" stroke-width="3"/>`;
    [-1, 1].forEach(sd => { const W = wirePath(sd, j, t, gust); o += `<path d="M ${f1(W.P0[0])} ${f1(W.P0[1])} Q ${f1(W.Cc[0])} ${f1(W.Cc[1])} ${W.P2[0]} ${W.P2[1]}" fill="none" stroke="#2e3238" stroke-width="5" stroke-linecap="round"/>`; });
  }
  // かぜの すじ と はっぱ（ひだりから みぎへ）
  o += windDash(t, { x1: x, x2: x + w, ys: [y + 60, y + 170, y + 300, y + 410], speed: 620, len: 150, gap: 520, col: '#ffffff', w: 6, o: 0.8 * gust });
  for (let i = 0; i < 9; i++) {
    const lx = x - 40 + ((t * (300 + rnd(i, 31) * 160) + i * 170) % (w + 80)), ly = y + 150 + rnd(i, 32) * 340 + Math.sin(t * 4 + i) * 26;
    o += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="15" ry="7" fill="${['#6fae5a', '#d9a53a', '#c9713a'][i % 3]}" transform="rotate(${f1(t * 300 + i * 50)} ${f1(lx)} ${f1(ly)})"/>`;
  }
  return o + '</g>';
}
function room(t, gust = 1) {
  const { x, y, w, h } = WIN;
  let o = `<rect width="1920" height="1080" fill="${WW.wall}"/>`;
  o += outside(t, 'wv', gust);
  o += `<rect x="${x + w / 2 - 9}" y="${y}" width="18" height="${h}" fill="#fffaf0"/>`;
  o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#fffaf0" stroke-width="28"/><rect x="${x - 18}" y="${y - 18}" width="${w + 36}" height="${h + 36}" fill="none" stroke="${WW.wood}" stroke-width="8"/>`;
  o += `<rect x="${x - 50}" y="${y + h + 14}" width="${w + 100}" height="26" rx="8" fill="${WW.wood}"/>`;
  // カーテン
  [[x - 96, 1], [x + w + 96, -1]].forEach(([cx, sd]) => { o += `<path d="M ${cx - 62} ${y - 40} L ${cx + 62} ${y - 40} Q ${cx + 40 * sd + 30} ${y + h / 2} ${cx + 66} ${y + h + 60} L ${cx - 66} ${y + h + 60} Q ${cx + 40 * sd - 30} ${y + h / 2} ${cx - 62} ${y - 40} Z" fill="#eeb39c"/><path d="M ${cx - 20} ${y - 40} Q ${cx - 8 + 14 * sd} ${y + h / 2} ${cx - 22} ${y + h + 60} M ${cx + 22} ${y - 40} Q ${cx + 34 + 14 * sd} ${y + h / 2} ${cx + 22} ${y + h + 60}" fill="none" stroke="#d9927a" stroke-width="5"/>`; });
  o += `<rect x="${x - 190}" y="${y - 62}" width="${w + 380}" height="22" rx="11" fill="${WW.woodD}"/>`;
  // ゆか
  o += `<rect x="0" y="838" width="1920" height="242" fill="${WW.floor}"/><rect x="0" y="826" width="1920" height="14" fill="#c4a073"/>`;
  return o;
}
// ちいさな でんちゅう（よそうの えに つかう）
function poleMini(t) {
  let o = `<rect x="-11" y="-150" width="22" height="330" fill="#8c7a66"/><rect x="-100" y="-118" width="200" height="14" rx="4" fill="#6f6052"/>`;
  for (let j = -1; j <= 1; j++) {
    const ax = j * 80, vib = Math.sin(t * 38 + j * 2) * 2.5;
    o += `<rect x="${ax - 7}" y="-130" width="14" height="14" rx="4" fill="#e9eef0" stroke="#6f6052" stroke-width="3"/>`;
    o += `<path d="M -250 ${-100 + j * 8} Q ${(ax - 250) / 2} ${-60 + vib} ${ax} -126 Q ${(ax + 250) / 2} ${-60 - vib} 250 ${-100 + j * 8}" fill="none" stroke="#2e3238" stroke-width="5" stroke-linecap="round"/>`;
  }
  return o;
}
const OPTS = [['①', 'でんせんの うしろに うずが できる'], ['②', 'でんせんどうしが こすれる'], ['③', 'でんせんの なかを でんきが ながれる']];
const skyBg = () => `<linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcedf7"/><stop offset="1" stop-color="#f4f9fb"/></linearGradient><rect width="1920" height="1080" fill="url(#sbg)"/>`;

// 1. つかみ：かぜの つよい ひ、まどの そとから「ヒューヒュー」
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c2 = cue(2), c3 = cue(3);
    let out = room(t, 1);
    const hy = c0 + 1.6;
    out += hyuu(880, 330, t, hy, { size: 78 }) + hyuu(1500, 420, t, hy + 0.9, { size: 60, rot: 6 });
    // でんせんを さす
    const W = wirePath(-1, 1, t, 1);
    out += tag(W.mid[0], W.mid[1], 1060, 480, 'でんせん', win(t, c2 + 0.6, c3 + 0.2, 0.3), { col: C.ink, size: 46 });
    const ao = win(t, c2 + 0.3, c3 + 0.2, 0.3);
    if (ao > 0) out += g(arrow2(760, 250, 900, 250, WW.windD, 12) + lab(800, 190, 'かぜ', 1, { col: WW.windD, size: 44 }), { o: ao });
    out += kidShow('S', t, 240, 838, { s: 0.5, start: 0.1, n: 0, look: [8, -5], eyes: t > hy ? 'wide' : 'open' });
    out += kidShow('B', t, 420, 838, { s: 0.5, start: 0.3, n: 1, bubble: false, look: [8, -5], eyes: t > hy ? 'wide' : 'open' });
    out += pop(bigQ(150), t, c3 + 0.8, 1130, 470);
    out += lab(1240, 600, 'どうして ヒューヒュー なるの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 46 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">かぜの つよい ひ、でんせんは</text>`, { x: 960, y: 340, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして<tspan fill="${WW.sound}">「ヒューヒュー」</tspan>なるの？</text>`, { x: 960, y: 500, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const ko = prog(t, tt0 + 1.6, 0.4);
      if (ko > 0) out += g(windDash(t, { x1: 560, x2: 1360, ys: [640, 720, 790], speed: 520, len: 120, gap: 400, col: WW.wind, w: 8 }) + g(poleMini(t), { x: 960, y: 740, s: 0.9 }), { o: ko });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして ヒューヒュー なるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // ちいさな でんちゅう。さいごに でんせんを ルーペで のぞく
    const kx = 1660, ky = 420, s = 0.72, wx = kx - 120 * s, wy = ky - 82 * s;
    out += pop(poleMini(t), t, cue(0) + 0.6, kx, ky, { s });
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1790, y: 210, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    const lz = prog(t, cue(4) + 0.3, 0.6);
    if (lz > 0) out += g(lensIcon(), { x: lerp(1500, wx, eo(lz)), y: lerp(600, wy, eo(lz)), s: 0.62, o: Math.min(1, lz * 3) });
    out += kidShow('B', t, 1790, 845, { s: 0.5, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うず：でんせんを きりくちから みる。うしろに かわりばんこの うず
const VX = { x: 500, y: 400, R: 84, P: 1.05, U: 250 };
SCENES.push({
  id: 'vortex',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c4 = cue(4), { x, y, R, P, U } = VX;
    let out = skyBg();
    // かぜ（ひだりから）
    const wS = cueF(0, 0.55), wo = prog(t, wS, 0.5);
    out += windDash(t, { x1: 0, x2: 1920, ys: [y - 300, y - 215, y - 135, y - 50, y + 50, y + 135, y + 215, y + 300], speed: 300, len: 110, gap: 360, o: wo, yf: around(x, y, R), skip: wake(x, y, R) });
    if (wo > 0) out += g(arrow2(70, 232, 250, 232, WW.windD, 14) + lab(160, 168, 'かぜ', 1, { col: WW.windD, size: 48 }), { o: wo });
    // うず
    const v0 = c1 + 0.3;
    out += street(t, x, y, R, { P, U, t0: v0 });
    // ながい でんせんが、こちらを むいて きりくちだけに なる
    const L = 620 * (1 - eio(prog(t, c0 + 0.9, 1.5)));
    if (L > 4) {
      const dx = L * 0.82, dy = -L * 0.46, a = Math.atan2(dy, dx) + Math.PI / 2, px = Math.cos(a) * R, py = Math.sin(a) * R;
      out += `<path d="M ${x + px} ${y + py} L ${x + dx + px} ${y + dy + py} L ${x + dx - px} ${y + dy - py} L ${x - px} ${y - py} Z" fill="#4b525c"/><circle cx="${x + dx}" cy="${y + dy}" r="${R}" fill="#4b525c"/>`;
    }
    // いま はがれた がわが ひかる
    const sh = shed(t, v0, P);
    if (sh && t > c2 - 0.2) { const k = 1 - clamp(sh.age / 0.5); out += `<path d="M ${x - R * 0.2} ${y + (sh.top ? -1 : 1) * (R + 14)} A ${R + 14} ${R + 14} 0 0 ${sh.top ? 1 : 0} ${x + R + 10} ${y + (sh.top ? -1 : 1) * R * 0.45}" fill="none" stroke="${C.yellow}" stroke-width="12" stroke-linecap="round" opacity="${f2(k)}"/>`; }
    out += g(wireX(R), { x, y });
    out += tag(x - 20, y + R - 6, 330, 700, 'でんせんの きりくち', win(t, c0 + 2.2, c1 + 0.4, 0.3), { size: 44 });
    out += lab(1180, 170, 'くるくる まわる くうきの うず', win(t, c1 + 1.6, c2 + 0.2, 0.3), { col: WW.vortD, size: 46 });
    out += lab(1180, 170, 'りょうがわから かわりばんこ', win(t, c2 + 0.6, c4 + 0.1, 0.3), { col: WW.vortD, size: 46 });
    const co = win(t, c2 + 0.9, c4 + 0.1, 0.3);
    if (co > 0) out += g(`<line x1="${x + 120}" y1="${y - R * 0.92}" x2="1900" y2="${y - R * 0.92}" stroke="${WW.vortD}" stroke-width="4" stroke-dasharray="6 16" opacity="0.5"/><line x1="${x + 120}" y1="${y + R * 0.92}" x2="1900" y2="${y + R * 0.92}" stroke="${WW.vortD}" stroke-width="4" stroke-dasharray="6 16" opacity="0.5"/>`, { o: co });
    out += pop(badge('カルマンうず', { fill: WW.vortD, size: 60, pad: 48 }), t, c4 + 0.2, 1180, 170);
    const bo = prog(t, c4 + 0.6, 0.4);
    if (bo > 0) out += g(`<path d="M ${x + 130} ${y + 165} L ${x + 130} ${y + 191} L 1860 ${y + 191} L 1860 ${y + 165}" fill="none" stroke="${WW.vortD}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` + ctext((x + 130 + 1860) / 2, y + 244, 'うずの れつ', { size: 44, w: 900, fill: WW.vortD }), { o: bo });
    out += kidShow('K', t, 1700, 845, { s: 0.55, start: c2 + 1.5, n: 0, side: 'left', end: c4 + 0.3 });
    return out + topBadge();
  },
});

// 4. おと：うずが はがれるたびに くうきが おされる → くりかえしが「ヒュー」
const SX = { x: 640, y: 470, R: 84, P: 0.8, U: 250 };
SCENES.push({
  id: 'sound',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), { x, y, R, P, U } = SX;
    let out = skyBg();
    const sh = shed(t, 0, P), bobY = sh ? (sh.top ? 1 : -1) * 7 * Math.sin(Math.min(1, sh.age / 0.4) * Math.PI) : 0;
    out += windDash(t, { x1: 0, x2: 1920, ys: [y - 330, y - 235, y - 140, y - 55, y + 55, y + 140, y + 235, y + 330], speed: 320, len: 110, gap: 380, o: 0.75, yf: around(x, y, R), skip: wake(x, y, R) });
    out += street(t, x, y, R, { P, U, t0: 0 });
    // おされる くうき：うえ・した かわりばんこに ひろがる わ
    const po = prog(t, c0 + 0.8, 0.4);
    out += rings(x, y - R * 0.5, t, { P: P * 2, t0: 0, c: 230, rmax: 380, a1: -Math.PI * 0.85, a2: -Math.PI * 0.15, o: po, w: 9 });
    out += rings(x, y + R * 0.5, t, { P: P * 2, t0: P, c: 230, rmax: 330, a1: Math.PI * 0.85, a2: Math.PI * 0.15, o: po, w: 9 }).replace(/0 0 1/g, '0 0 0');
    out += g(wireX(R), { x, y: y + bobY });
    // 「ぐっ」
    if (sh && t > c0 + 0.8 && t < c1 - 0.2) out += g(text(0, 0, 'ぐっ', { size: 54, w: 900, fill: WW.sound, extra: `stroke="#fff" stroke-width="9" paint-order="stroke" stroke-linejoin="round"` }), { x: x - 150, y: y + (sh.top ? -1 : 1) * (R + 70), o: 1 - clamp((sh.age - 0.35) / 0.3), s: lerp(0.7, 1, eo(clamp(sh.age / 0.2))) });
    out += lab(1240, 170, 'くうきが ぐっと おされる', win(t, c0 + 1.6, c1 + 0.1, 0.3), { col: WW.sound, size: 46 });
    out += lab(1240, 170, 'おされる → もどる の くりかえし', win(t, c1 + 0.3, c2 + 0.1, 0.3), { col: WW.sound, size: 46 });
    out += hyuu(1180, 740, t, cueF(1, 0.45), { size: 96, end: c2 + 0.1 });
    out += pop(badge('エオルスおん', { fill: WW.sound, size: 62, pad: 50 }), t, c2 + 0.3, 1240, 170);
    out += hyuu(1240, 740, t, c2 + 1.2, { size: 80 });
    return out + topBadge();
  },
});

// 5. たかさ：かぜが はやいほど・せんが ほそいほど たかい おと
function lane(t, y, { R, P, U, left, right, col, st = 0, lo = 1 }) {
  const x = 580;
  let o = windDash(t, { x1: 380, x2: 1300, ys: [y - R * 2.4 - 26, y + R * 2.4 + 26], speed: U * 1.5, len: 80, gap: 300, w: 6, o: 0.8, seed: Math.round(y) });
  o += street(t, x, y, R, { P, U, t0: st, xmax: 1330 }) + g(wireX(R), { x, y });
  o += lab(200, y, left, 1, { col: C.ink, size: 38 });
  const sh = shed(t, st, P), pulse = sh ? 1 - clamp(sh.age / Math.min(0.3, P * 0.6)) : 0;
  o += g(g(`<circle r="50" fill="#fff" stroke="${col}" stroke-width="6"/>` + note(60, col), { s: 1 + 0.16 * pulse }), { x: 1410, y }) + g(lab(1650, y, right, 1, { col, size: 42 }), { o: lo });
  return o;
}
SCENES.push({
  id: 'pitch',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = skyBg();
    // はじめ：といかけ
    const qo = 1 - prog(t, c1 - 0.5, 0.4);
    if (qo > 0) {
      let q = windDash(t, { x1: 200, x2: 1720, ys: [250, 330, 610, 690], speed: 300, len: 100, gap: 340, o: 0.8 });
      q += street(t, 560, 470, 56, { P: 0.9, U: 230, t0: -6, xmax: 1500 }) + g(wireX(56), { x: 560, y: 470 });
      q += pop(g(`<circle r="76" fill="#fff" stroke="${WW.sound}" stroke-width="7"/>` + note(90), {}), t, c0 + 0.4, 1560, 380) + pop(bigQ(130), t, c0 + 0.9, 1690, 290);
      q += lab(960, 760, 'おとの たかさは なにで きまる？', prog(t, c0 + 0.6, 0.3), { col: C.redUi, size: 48 });
      out += g(q, { o: qo });
    }
    // かぜの はやさ くらべ
    const ao = win(t, c1 - 0.2, c2 - 0.2, 0.35);
    if (ao > 0) {
      let a = lab(960, 150, 'かぜの はやさを くらべる', 1, { col: WW.windD, size: 46, fill: '#fff' });
      a += lane(t, 320, { R: 40, P: 1.5, U: 150, left: 'ゆっくりの かぜ', right: 'ひくい おと', col: WW.low, st: c1 - 4, lo: prog(t, c1 + 1.0, 0.3) });
      a += lane(t, 590, { R: 40, P: 0.68, U: 330, left: 'はやい かぜ', right: 'たかい おと', col: WW.high, st: c1 - 4, lo: prog(t, cueF(1, 0.55), 0.3) });
      out += g(a, { o: ao });
    }
    // せんの ふとさ くらべ
    const bo = prog(t, c2 - 0.1, 0.35);
    if (bo > 0) {
      let b = lab(960, 150, 'せんの ふとさを くらべる', 1, { col: C.ink, size: 46, fill: '#fff' });
      b += lane(t, 320, { R: 54, P: 1.3, U: 240, left: 'ふとい せん', right: 'ひくい おと', col: WW.low, st: c2 - 4, lo: prog(t, c2 + 1.0, 0.3) });
      b += lane(t, 590, { R: 22, P: 0.53, U: 240, left: 'ほそい せん', right: 'たかい おと', col: WW.high, st: c2 - 4, lo: prog(t, cueF(2, 0.5), 0.3) });
      const eo2 = prog(t, c3 + 0.4, 0.4);
      if (eo2 > 0) { const s = '1びょうに できる うずの かず ＝ おとの たかさ', w = tw(s, 44, 900) + 90; b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 640, y: 770, o: eo2, s: lerp(0.94, 1, eo(eo2)) }); }
      out += g(b, { o: bo });
    }
    out += kidShow('B', t, 1770, 845, { s: 0.42, start: c3 + 1.5, n: 0, bubble: false });
    out += talkBubble('B', 1440, 735, 1733, 727, 42);
    return out + topBadge();
  },
});

// 6. ギターと ちがう：ざいりょう・ながさ・はりぐあいは かんけい ない
function guitar(t) {
  const vib = Math.sin(t * 40) * 3;
  let o = `<circle cx="-150" cy="20" r="150" fill="#d9a05b"/><circle cx="40" cy="0" r="112" fill="#d9a05b"/><circle cx="-150" cy="20" r="150" fill="none" stroke="#a87333" stroke-width="6"/><path d="M -22 -108 A 112 112 0 0 1 40 112" fill="none" stroke="#a87333" stroke-width="0"/>`;
  o += `<circle cx="-30" cy="8" r="52" fill="#4a3320"/><rect x="-260" y="-22" width="34" height="76" rx="8" fill="#6b4a2c"/>`;
  o += `<rect x="130" y="-28" width="420" height="60" fill="#7a5433"/><path d="M 550 -40 L 680 -52 L 690 56 L 550 44 Z" fill="#5c3e25"/>`;
  for (let i = 0; i < 6; i++) { const yy = -20 + i * 9; o += `<path d="M -243 ${yy + 8} Q 150 ${yy + 8 + (i === 2 ? vib : 0)} 560 ${yy}" fill="none" stroke="#f4ead8" stroke-width="${i < 3 ? 3 : 2}"/>`; }
  for (let i = 0; i < 3; i++) o += `<circle cx="${590 + i * 34}" cy="-66" r="13" fill="#e9eef0" stroke="#6b7480" stroke-width="4"/><circle cx="${590 + i * 34}" cy="70" r="13" fill="#e9eef0" stroke="#6b7480" stroke-width="4"/>`;
  return o;
}
SCENES.push({
  id: 'indep',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // ギター
    const go = 1 - prog(t, c2 - 0.5, 0.4), gk = eio(prog(t, c1 - 0.3, 0.8));
    if (go > 0) {
      let a = pop(guitar(t), t, 0.3, lerp(820, 420, gk), lerp(470, 520, gk), { s: lerp(1, 0.62, gk) });
      // ペグを まわす て の かわりに、まわる やじるし
      const px = lerp(820, 420, gk) + 624 * lerp(1, 0.62, gk), py = lerp(470, 520, gk) - 66 * lerp(1, 0.62, gk);
      const ro = win(t, c0 + 1.2, c1 - 0.2, 0.3);
      if (ro > 0) a += g(`<path d="M -34 0 A 34 34 0 1 1 0 34" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round"/><path d="M -12 22 L 4 34 L -10 48" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { x: px, y: py, r: Math.sin(t * 2.2) * 70, o: ro });
      a += g(note(84, C.ochre), { x: 1260, y: 250 + Math.sin(t * 2.2) * 46, o: ro });
      a += lab(lerp(820, 420, gk), lerp(250, 330, gk), 'ギターの げん', prog(t, 0.6, 0.3), { size: lerp(46, 38, gk) });
      a += lab(820, 740, 'はりぐあいで おとの たかさが かわる', win(t, c0 + 1.4, c1 - 0.2, 0.3), { col: C.ochre, size: 46 });
      out += g(a, { o: go });
    }
    // かぜで なる おと：3つは かんけい ない
    const bo = win(t, c1 - 0.1, c2 - 0.3, 0.35);
    if (bo > 0) {
      let b = lab(1300, 170, 'かぜで なる おとは…', 1, { col: WW.windD, size: 44 });
      const rows = [['せんの ざいりょう', `<line x1="-70" y1="-12" x2="70" y2="-12" stroke="#c98a4b" stroke-width="10" stroke-linecap="round"/><line x1="-70" y1="14" x2="70" y2="14" stroke="#aab4bd" stroke-width="10" stroke-linecap="round"/>`],
        ['せんの ながさ', `<line x1="-70" y1="-12" x2="70" y2="-12" stroke="${WW.wire}" stroke-width="8" stroke-linecap="round"/><line x1="-70" y1="14" x2="-6" y2="14" stroke="${WW.wire}" stroke-width="8" stroke-linecap="round"/>`],
        ['はりぐあい', `<line x1="-70" y1="-14" x2="70" y2="-14" stroke="${WW.wire}" stroke-width="8" stroke-linecap="round"/><path d="M -70 6 Q 0 40 70 6" fill="none" stroke="${WW.wire}" stroke-width="8" stroke-linecap="round"/>`]];
      rows.forEach(([s, ic], i) => {
        const st = cueF(1, 0.3 + i * 0.17), yy = 310 + i * 150;
        b += pop(card(760, 120) + g(ic, { x: -270 }) + text(-160, 2, s, { size: 46, w: 900, anchor: 'start' }), t, st, 1300, yy);
        b += pop(cross(0, 0, 0.42), t, st + 0.5, 1630, yy);
      });
      b += lab(1300, 760, 'かんけい ない', prog(t, cueF(1, 0.85), 0.3), { col: C.red, size: 50 });
      out += g(b, { o: bo });
    }
    // きめて
    const co = prog(t, c2 - 0.1, 0.4);
    if (co > 0) {
      let c = pop(badge('きめては この ふたつ', { fill: C.accent, size: 54, pad: 46 }), t, c2, 960, 200);
      const wi = arrow2(-150, -40, 150, -40, WW.windD, 16) + arrow2(-150, 30, 90, 30, WW.wind, 12);
      const th = g(wireX(60), { x: -80, y: -5 }) + g(wireX(26), { x: 90, y: -5 });
      [[wi, 'かぜの はやさ', 560], [th, 'せんの ふとさ', 1360]].forEach(([ic, s, xx], i) => {
        c += pop(card(640, 400) + g(ic, { y: -50 }) + ctext(0, 120, s, { size: 58, w: 900 }) + g(okIcon(), { x: 250, y: -140, s: 1.5 }), t, c2 + 0.5 + i * 0.9, xx, 520);
      });
      out += g(c, { o: co });
    }
    return out;
  },
});

// 7. れきし：1878ねん、ストローハルの じっけん
const person = (col = '#8c8473') => `<circle cx="0" cy="-92" r="46" fill="${col}"/><path d="M -84 30 Q -84 -40 0 -40 Q 84 -40 84 30 Z" fill="${col}"/>`;
function drumRig(t, th) {
  let o = `<rect x="-230" y="170" width="460" height="26" rx="8" fill="${WW.woodD}"/><rect x="-16" y="40" width="32" height="134" fill="#6b7480"/>`;
  o += `<ellipse cx="0" cy="60" rx="170" ry="46" fill="#a9763f"/><rect x="-170" y="-60" width="340" height="120" fill="#c08a4c"/>`;
  for (let k = 0; k < 10; k++) { const a = th + k * Math.PI / 5; if (Math.sin(a) > 0.05) o += `<line x1="${f1(Math.cos(a) * 170)}" y1="-52" x2="${f1(Math.cos(a) * 170)}" y2="${f1(62 + Math.sin(a) * 40)}" stroke="#a9763f" stroke-width="5"/>`; }
  o += `<ellipse cx="0" cy="-60" rx="170" ry="46" fill="#d9a868" stroke="#a9763f" stroke-width="5"/><circle cx="0" cy="-60" r="9" fill="#6b7480"/>`;
  const wx = Math.cos(th) * 140, wy = -60 + Math.sin(th) * 37;
  o += `<line x1="${f1(wx)}" y1="${f1(wy)}" x2="${f1(wx)}" y2="${f1(wy - 270)}" stroke="${WW.wire}" stroke-width="7" stroke-linecap="round"/><circle cx="${f1(wx)}" cy="${f1(wy)}" r="9" fill="#6b7480"/>`;
  return { svg: o, wx, wy };
}
SCENES.push({
  id: 'history',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="#f3ead6"/>` + topBadge();
    out += pop(badge('1878ねん', { fill: C.ochre, size: 56, pad: 44 }), t, cueF(0, 0.55), 420, 220);
    out += pop(person('#7d7568') + `<path d="M -30 -66 Q 0 -40 30 -66 Q 24 -30 0 -22 Q -24 -30 -30 -66 Z" fill="#5d564b"/>`, t, c0 + 0.3, 420, 520, { s: 1.5 });
    out += lab(420, 640, 'ストローハル', prog(t, c0 + 0.8, 0.3), { size: 48 }) + g(ctext(420, 716, '（ぶつりがくしゃ）', { size: 36, w: 700, fill: C.muted }), { o: prog(t, c0 + 1.0, 0.3) });
    // そうち
    const ro = prog(t, c1 - 0.3, 0.5);
    if (ro > 0) {
      const sp = eio(prog(t, c1 + 1.6, 2.0)), th = sp > 0 ? (t - c1 - 1.6) * lerp(1.5, 5.2, sp) * (0.5 + 0.5 * sp) : 0;
      const rig = drumRig(t, th), X = 1180, Y = 470;
      let r = g(rig.svg, { x: X, y: Y });
      const so = prog(t, c1 + 3.4, 0.5);
      r += rings(X + rig.wx, Y + rig.wy - 150, t, { P: 0.45, c: 200, rmax: 170, o: so * 0.9, w: 6 });
      r += tag(X + rig.wx, Y + rig.wy - 250, 1560, 250, 'はりがね', win(t, c1 + 0.4, c1 + 3.0, 0.3), { size: 42 });
      r += tag(X - 150, Y + 30, 850, 700, 'まわる ドラム', win(t, c1 + 1.0, c2 - 0.2, 0.3), { size: 42 });
      r += hyuu(1500, 300, t, c1 + 3.8, { size: 70, end: c2 + 0.2 });
      if (sp > 0 && t < c2) r += g(`<path d="M -90 0 A 90 26 0 0 0 90 0" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round"/><path d="M 68 -8 L 92 2 L 80 26" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, { x: X, y: Y + 150, o: sp });
      out += g(r, { o: ro * (1 - prog(t, c2 + 0.2, 0.4) * 0.0) });
      // わかった こと
      const ko = prog(t, c2 + 0.5, 0.4);
      if (ko > 0) out += g(lab(1180, 694, 'おとの たかさを きめるのは', 1, { size: 38 }) + chipsRow([['まわす はやさ', WW.windD], ['はりがねの ふとさ', C.accent]], t, 1160, 778, { size: 40, start: c2 + 1.2, step: 1.4 }) + pop(text(0, 0, 'だけ！', { size: 56, w: 900, fill: C.red }), t, cueF(2, 0.6), 1680, 778), { o: ko });
    }
    return out;
  },
});

// 8. エオリアン・ハープ：まどべに おくと、かぜで なる
SCENES.push({
  id: 'harp',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    const X1 = 420, X2 = 1500, Y1 = 110, SILL = 700, GAP = 120 * eio(prog(t, c1 + 0.2, 1.2));
    let out = `<rect width="1920" height="1080" fill="${WW.wall}"/>`;
    out += `<clipPath id="hw"><rect x="${X1}" y="${Y1}" width="${X2 - X1}" height="${SILL - Y1}"/></clipPath><g clip-path="url(#hw)"><rect x="${X1}" y="${Y1}" width="${X2 - X1}" height="${SILL - Y1}" fill="#bcd9ea"/>` + cloud(700 + t * 20, 250, 0.9) + cloud(1250 + t * 14, 340, 0.6) +
      `<path d="M ${X1} 600 Q 800 520 1100 590 T ${X2} 570 L ${X2} ${SILL} L ${X1} ${SILL} Z" fill="#a9cf9a"/><g transform="translate(1330 690) rotate(${f1(4 + Math.sin(t * 2.6) * 3)})">${tree(0, 0, 1.6)}</g></g>`;
    // うえの ガラスと、もちあがる したの ガラス
    const midY = (Y1 + SILL) / 2;
    out += `<rect x="${X1}" y="${Y1}" width="${X2 - X1}" height="${midY - Y1}" fill="#fff" fill-opacity="0.18" stroke="#fffaf0" stroke-width="22"/>`;
    // ハープ（ながい きの はこに げん）
    const hx1 = X1 + 70, hx2 = X2 - 70, hy = SILL;
    const ho = prog(t, c0 + 0.4, 0.5);
    let hp = `<path d="M ${hx1} ${hy} L ${hx2} ${hy} L ${hx2 - 40} ${hy - 76} L ${hx1 + 40} ${hy - 76} Z" fill="#c99a5c"/><rect x="${hx1}" y="${hy}" width="${hx2 - hx1}" height="46" fill="#a9763f"/>`;
    hp += `<circle cx="${(hx1 + hx2) / 2 - 200}" cy="${hy - 38}" r="20" fill="#5c3e25"/><circle cx="${(hx1 + hx2) / 2 + 200}" cy="${hy - 38}" r="20" fill="#5c3e25"/>`;
    hp += `<path d="M ${hx1 + 70} ${hy - 6} L ${hx1 + 100} ${hy - 70}" stroke="#5c3e25" stroke-width="12" stroke-linecap="round"/><path d="M ${hx2 - 70} ${hy - 6} L ${hx2 - 100} ${hy - 70}" stroke="#5c3e25" stroke-width="12" stroke-linecap="round"/>`;
    const play = prog(t, c1 + 1.6, 0.6);
    for (let i = 0; i < 7; i++) { const k = i / 6, ya = hy - 10 - k * 56, xa = hx1 + 72 + k * 26, xb = hx2 - 72 - k * 26; hp += `<path d="M ${xa} ${ya} Q ${(xa + xb) / 2} ${f1(ya + Math.sin(t * 44 + i * 1.7) * 5 * play)} ${xb} ${ya}" fill="none" stroke="#fffaf0" stroke-width="${f1(2 + (i % 3))}"/>`; }
    // したの ガラス（すこしだけ あがる）
    out += `<rect x="${X1}" y="${midY - GAP}" width="${X2 - X1}" height="${SILL - midY}" fill="#fff" fill-opacity="0.22" stroke="#fffaf0" stroke-width="22"/>`;
    // かぜ（すきまを ひだりから みぎへ）
    out += g(hp, { o: ho });
    out += windDash(t, { x1: X1 + 10, x2: X2 - 10, ys: [SILL - 100, SILL - 62], speed: 420, len: 120, gap: 380, col: '#ffffff', w: 7, o: play * 0.95 });
    out += `<rect x="${X1 - 18}" y="${Y1 - 18}" width="${X2 - X1 + 36}" height="${SILL - Y1 + 36}" fill="none" stroke="${WW.wood}" stroke-width="14"/>`;
    out += `<rect x="${X1 - 70}" y="${SILL + 46}" width="${X2 - X1 + 140}" height="30" rx="8" fill="${WW.wood}"/>`;
    out += `<rect x="0" y="840" width="1920" height="240" fill="${WW.floor}"/><rect x="0" y="828" width="1920" height="14" fill="#c4a073"/>`;
    // おんぷ
    for (let i = 0; i < 6; i++) {
      const ph = ((t - c1 - 1.8) * 0.28 + i / 6) % 1; if (t < c1 + 1.8 || ph < 0) continue;
      out += g(note(56, [WW.sound, C.ochre, C.accent][i % 3]), { x: hx1 + 150 + i * 150 + Math.sin(ph * 9 + i) * 26, y: SILL - 120 - ph * 330, o: Math.min(1, ph * 6) * (1 - ph) * 1.4, r: Math.sin(ph * 7 + i) * 14 });
    }
    out += tag(hx2 - 240, SILL - 20, 1690, 330, 'エオリアン・ハープ', prog(t, c0 + 1.0, 0.3), { size: 40, col: '#7a5433' });
    out += g(ctext(1690, 400, '（かぜで なる こと）', { size: 34, w: 700, fill: C.muted }), { o: prog(t, c0 + 1.4, 0.3) });
    out += tag(X1 + 40, SILL - 40, 210, 480, 'すこし あける', win(t, c1 + 0.8, 1e9, 0.3), { size: 40, col: C.blueUi });
    out += lab(210, 250, 'おおむかしから', prog(t, cueF(0, 0.6), 0.3), { size: 40, col: C.ochre });
    return out + topBadge();
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[0][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['かぜが でんせんに あたる', WW.windD], ['うしろに うずが できる', WW.vortD], ['くうきが ゆれて おとに', WW.sound]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const winIc = `<rect x="-50" y="-44" width="100" height="88" rx="6" fill="#cfe6f3" stroke="${WW.wood}" stroke-width="8"/><line x1="0" y1="-44" x2="0" y2="44" stroke="${WW.wood}" stroke-width="6"/><line x1="-50" y1="0" x2="50" y2="0" stroke="${WW.wood}" stroke-width="6"/>`;
      const upIc = g(note(64, WW.sound), { x: -18, y: 6 }) + arrow2(34, 34, 34, -36, WW.sound, 9);
      const items = [
        [winIc, 'まどを しめた へやの なかから「ヒュー」を きく', C.ink, c1, ''],
        [upIc, 'かぜが つよく なると、おとは たかく なる？', C.ink, c2, '（よそうしてから ききくらべる）'],
        [warnIcon(0.9), 'でんせんや きには ちかづかない', C.red, c3, 'きれて たれた でんせんには ぜったいに さわらない'],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1180, 52, 900)));
      items.forEach(([ic, s, col, st, sub], i) => {
        b += pop(ic + text(110, sub ? -20 : 2, s, { size: sz, w: 900, anchor: 'start', fill: col }) + (sub ? text(110, 40, sub, { size: 36, w: 700, anchor: 'start', fill: col === C.red ? C.red : C.muted }) : ''), t, st, 230, 340 + i * 150);
      });
      const fo = prog(t, c4, 0.4);
      if (fo > 0) {
        const s = 'かぜの ひは、うずの うたを きいて みよう';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 786, o: fo, s: lerp(0.94, 1, eo(fo)) });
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
    const pg = 'くわしくは サイトの「かぜは どうして ヒューって なるの？」へ';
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
