// みのまわり図鑑 動画「やかんは、おゆが わくと どうして「ピー」と なるの？」
// 出どころ：everyday-trivia trivia/kettle-whistle.md（メモ：ideas/notes/kettle-whistle.md）
// 色の約束：ゆげの ながれ＝みずいろ・あお、おと＝あか、くうきの ばね＝オレンジ、ふえ＝あかちゃいろ、やかん・くち＝はいいろの きんぞく。
// ふえの えは「よこから きった ところ」。ゆげは いつも ひだりから みぎへ ながれる。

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

// ---------- この動画の絵 ----------
const KW = { metal: '#b7c1c6', metalD: '#727e84', metalL: '#eef3f5', cap: '#dd7a63', capD: '#9c4334', steam: '#9fd2ee', steamD: '#3f8fc4', sound: '#e8412c', spring: '#f08a2c', wall: '#fdf3d8', room: '#ffe9a0', glass: '#bfe3dc', glassD: '#6fa79d' };

// ふえの ついた やかん（よこから）。そこの まんなかが (0,0)。ふえの さきは KTIP、ゆげの でる むきは KDIR
const KTIP = [273, -278], KDIR = [0.552, -0.834];
function kettle(t, { shake = 0, q = false } = {}) {
  const ly = shake ? Math.abs(Math.sin(t * 23)) * -5 * shake : 0, lr = shake ? Math.sin(t * 31) * 2.2 * shake : 0;
  let o = '';
  // とって
  o += `<path d="M -96 -196 C -112 -334 112 -334 96 -196" fill="none" stroke="#3b3f42" stroke-width="18" stroke-linecap="round"/>`;
  // くち（そそぎぐち）
  o += `<path d="M 104 -74 L 236 -264 L 274 -238 L 146 -34 Z" fill="${KW.metal}" stroke="${KW.metalD}" stroke-width="6" stroke-linejoin="round"/>`;
  // ふえ
  o += `<g transform="translate(254 -250) rotate(-56.5)"><rect x="-12" y="-30" width="46" height="60" rx="13" fill="${KW.cap}" stroke="${KW.capD}" stroke-width="6"/><rect x="-2" y="-30" width="8" height="60" fill="${KW.capD}" opacity="0.35"/><circle cx="34" cy="0" r="7" fill="${C.ink}"/></g>`;
  // どう
  o += `<path d="M -150 0 Q -176 -150 -104 -200 L 104 -200 Q 176 -150 150 0 Z" fill="${KW.metal}" stroke="${KW.metalD}" stroke-width="6" stroke-linejoin="round"/>`;
  o += `<path d="M -118 -40 Q -134 -130 -88 -172" fill="none" stroke="${KW.metalL}" stroke-width="16" stroke-linecap="round"/>`;
  o += `<path d="M -146 -14 Q 0 6 146 -14" fill="none" stroke="${KW.metalD}" stroke-width="5" opacity="0.5"/>`;
  // ふた
  o += `<g transform="translate(0 ${f1(ly)}) rotate(${f1(lr)} 0 -200)"><ellipse cx="0" cy="-200" rx="84" ry="15" fill="${KW.metalL}" stroke="${KW.metalD}" stroke-width="6"/><rect x="-9" y="-230" width="18" height="22" fill="#3b3f42"/><circle cx="0" cy="-236" r="17" fill="#3b3f42"/></g>`;
  if (q) o += text(0, -96, '？', { size: 110, w: 900, fill: C.ochre });
  return o;
}
// こんろ（やかんの そこが のる ところが (0,0)）
function stove(t, on = 1) {
  let o = `<rect x="-250" y="34" width="500" height="64" rx="14" fill="#6a7176"/><rect x="-250" y="34" width="500" height="14" rx="7" fill="#868e93"/>`;
  o += `<circle cx="-170" cy="70" r="15" fill="#3b3f42"/><circle cx="170" cy="70" r="15" fill="#3b3f42"/><rect x="-60" y="60" width="120" height="20" rx="10" fill="#4d5357"/>`;
  if (on > 0) for (let i = 0; i < 9; i++) {
    const x = -128 + i * 32, h = (22 + Math.sin(t * 13 + i * 2.1) * 5) * on;
    o += `<path d="M ${x - 11} 34 Q ${x - 13} ${34 - h * 0.6} ${x} ${34 - h} Q ${x + 13} ${34 - h * 0.6} ${x + 11} 34 Z" fill="#4aa3f0"/><path d="M ${x - 5} 34 Q ${x - 6} ${34 - h * 0.4} ${x} ${34 - h * 0.6} Q ${x + 6} ${34 - h * 0.4} ${x + 5} 34 Z" fill="#cfe9ff"/>`;
  }
  o += `<path d="M -190 34 L -176 4 L 176 4 L 190 34" fill="none" stroke="#33383c" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M -100 4 L -100 34 M 0 4 L 0 34 M 100 4 L 100 34" stroke="#33383c" stroke-width="7"/>`;
  return o;
}
// しろい ゆげ（(x,y) から (dx,dy) の むきへ ふき出して、うえへ ながれる）
function puffs(t, x, y, dx, dy, { n = 8, life = 1.7, speed = 170, r = 26, k = 1, seed = 0 } = {}) {
  if (k <= 0) return '';
  let st = '', fl = '';
  for (let i = 0; i < n; i++) {
    const ph = ((t / life + i / n) % 1 + 1) % 1, d = 22 + speed * life * ph * (1 - 0.35 * ph);
    const px = x + dx * d + Math.sin(i * 2.7 + seed) * 16 * ph, py = y + dy * d - 90 * ph * ph, rr = r * (0.35 + 0.95 * ph), op = k * Math.min(1, ph * 7) * Math.pow(1 - ph, 1.1);
    const cs = [[0, 0, 1], [-0.8, 0.25, 0.7], [0.8, 0.2, 0.75], [-0.3, -0.45, 0.7], [0.4, -0.4, 0.65]].map(([a, b, c]) => `<circle cx="${f1(px + a * rr)}" cy="${f1(py + b * rr)}" r="${f1(c * rr)}"/>`).join('');
    st += `<g opacity="${f2(op)}"><g fill="none" stroke="#a9b6bc" stroke-width="5">${cs}</g><g fill="#ffffff">${cs}</g></g>`;
  }
  return st + fl;
}
// おとの なみ（あかい ゆみがた。ang の むきへ ひろがる）
function sndArcs(x, y, ang, t, { n = 3, r0 = 34, gap = 34, sp = 1.1, col = KW.sound, w = 8, o = 1, half = 0.55 } = {}) {
  if (o <= 0) return '';
  let out = '';
  for (let i = 0; i < n; i++) {
    const ph = ((t * sp / n + i / n) % 1 + 1) % 1, r = r0 + ph * n * gap, op = o * Math.min(1, ph * 6) * (1 - ph);
    const a1 = ang - half, a2 = ang + half;
    out += `<path d="M ${f1(x + Math.cos(a1) * r)} ${f1(y + Math.sin(a1) * r)} A ${f1(r)} ${f1(r)} 0 0 1 ${f1(x + Math.cos(a2) * r)} ${f1(y + Math.sin(a2) * r)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${f2(op)}"/>`;
  }
  return out;
}
// うず（くるくる）。flip で まきかたを うらがえす
function swirl(r, flip = false) {
  const pts = [], N = 34, turns = 1.7;
  for (let i = 0; i <= N; i++) { const k = i / N, a = k * Math.PI * 2 * turns, rr = r * (1 - 0.86 * k); pts.push([Math.cos(a) * rr, (flip ? -1 : 1) * Math.sin(a) * rr]); }
  return `<circle r="${f1(r * 1.08)}" fill="${KW.steam}" opacity="0.4"/>` + pline(pts, Math.max(5, r * 0.2), KW.steamD);
}
// ばね（よこむき。x1 から x2 まで）
function coil(x1, x2, y, amp, n = 9, w = 8, col = KW.spring) {
  const pts = [[x1, y]];
  for (let i = 0; i < n * 2; i++) pts.push([x1 + (x2 - x1) * (i + 0.5) / (n * 2), y + (i % 2 ? amp : -amp)]);
  pts.push([x2, y]);
  return pline(pts, w, col);
}

// ふえを よこから きった え。まんなか（へやの まんなか）が (0,0)。ひだりが やかんの くち、みぎが そと。
//   flow: くちの なかの ゆげ（0〜1）、jet: ほそい ながれ（0〜1）、wob: 2まいめの いたの ところでの ゆれ（px）、vort: うず（0〜1）
//   hi: { p1, p2, h1, h2, room } ひからせる つよさ、spring: くうきの ばね（0〜1）、weak: わきはじめ（ゆげが すくない）
const XS = { HS: 105, HC: 150, HH: 24, P: 150, TW: 24, SW: 26, L: -700 };
const xsWob = (x, t, A) => A * Math.pow(clamp((x + XS.P + XS.TW) / (2 * XS.P + XS.TW)), 1.5) * Math.sin(x * 0.03 - t * 7.854);
function xsec(t, { flow = 0, jet = 0, wob = 0, vort = 0, hi = {}, spring = 0, jetW = 22, exit = 1, dots = 46, cut = true } = {}) {
  const { HS, HC, HH, P, TW, SW, L } = XS, X1 = -P - TW;
  let o = '';
  // なかの くうき
  o += `<rect x="${L}" y="${-HS}" width="${X1 - L}" height="${2 * HS}" fill="#f6fafc"/>`;
  o += `<rect x="${-P}" y="${-HC}" width="${2 * P}" height="${2 * HC}" fill="${mix('#f6fafc', KW.room, clamp(hi.room || 0))}"/>`;
  // くちを のぼって くる ゆげ
  if (flow > 0) {
    o += `<rect x="${L}" y="${-HS}" width="${X1 - L}" height="${2 * HS}" fill="${KW.steam}" opacity="${f2(0.3 * flow)}"/>`;
    for (let i = 0; i < dots; i++) {
      const s = ((t * 0.36 + rnd(i, 21)) % 1 + 1) % 1, u = rnd(i, 22) * 2 - 1;
      const x = lerp(L + 10, X1 - 2, s), k = eio(clamp((x - (X1 - 170)) / 160));  // あなに むかって しぼられる
      const y = lerp(u * HS * 0.86, u * HH * 0.5, k);
      o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(lerp(9, 6, k))}" fill="${KW.steamD}" opacity="${f2(0.6 * flow * Math.min(1, s * 9))}"/>`;
    }
  }
  // ほそい ながれ
  if (jet > 0) {
    const pts = []; for (let x = X1; x <= P + TW + 1; x += 12) pts.push([x, xsWob(x, t, wob)]);
    o += pline(pts, jetW + 16, KW.steam, `opacity="${f2(0.45 * jet)}"`) + pline(pts, jetW, KW.steamD, `opacity="${f2(0.9 * jet)}"`);
    for (let i = 0; i < 6; i++) { const s = ((t * 1.5 + i / 6) % 1 + 1) % 1, x = lerp(X1, P + TW, s); o += `<circle cx="${f1(x)}" cy="${f1(xsWob(x, t, wob))}" r="5" fill="#fff" opacity="${f2(0.85 * jet)}"/>`; }
    // そとへ でて いく ゆげ
    if (exit > 0) for (let i = 0; i < 12; i++) {
      const s = ((t * 0.95 + i / 12) % 1 + 1) % 1, u = rnd(i, 31) * 2 - 1;
      o += `<circle cx="${f1(P + TW + 8 + s * 300 * exit)}" cy="${f1(xsWob(P, t - s * 0.3, wob) * (1 - s) + u * (8 + s * 84))}" r="${f1(7 + s * 11)}" fill="${KW.steamD}" opacity="${f2(0.55 * jet * (1 - s) * (1 - vort * 0.6))}"/>`;
    }
  }
  // でて いく ところの うず（うえは ひだりまわり、したは みぎまわり。みぎへ ながれて いく）
  if (vort > 0) {
    const T = 0.8, NV = 5;
    for (let j = 0; j < NV; j++) {
      const s = ((((t / T) % 1) + 1) % 1 + j) / NV, x = P + TW + 22 + s * 560, r = 15 + s * 36, yy = 36 + s * 64, op = vort * Math.min(1, s * 9) * Math.pow(1 - s, 0.8), rot = t * 320;
      o += g(swirl(r), { x, y: -yy, r: -rot, o: op }) + g(swirl(r, true), { x, y: yy, r: rot, o: op });
    }
  }
  // くうきの ばね（わきはじめ）：へやの くうきが ばね、あなの ところの くうきが いったり きたり
  if (spring > 0) {
    const d = Math.sin(t * 9) * 13;
    o += g(coil(-P + 6, P - 2 + d, 0, 58, 8, 9), { o: spring });
    o += `<rect x="${f1(P - 3 + d)}" y="${-HH + 3}" width="${TW + 6}" height="${2 * HH - 6}" rx="6" fill="${KW.steam}" stroke="${KW.steamD}" stroke-width="4" opacity="${f2(spring)}"/>`;
  }
  const wall = (x, y, w, h, fill, st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${st}" stroke-width="5" stroke-linejoin="round"/>`;
  // くち（はいいろ）
  o += wall(L, -HS - SW, X1 - L, SW, KW.metal, KW.metalD) + wall(L, HS, X1 - L, SW, KW.metal, KW.metalD);
  if (cut) { let z = `M ${L - 8} ${-HS - SW - 10}`; for (let i = 0; i <= 9; i++) z += ` L ${L + (i % 2 ? 22 : 2)} ${-HS - SW - 10 + i * (2 * (HS + SW) + 20) / 9}`; z += ` L ${L - 8} ${HS + SW + 10} Z`; o += `<path d="${z}" fill="${C.paper}"/>`; }
  // ふえ：そとの かべ と、あなの あいた いた 2まい
  o += wall(X1, -HC - 22, 2 * (P + TW), 22, KW.cap, KW.capD) + wall(X1, HC, 2 * (P + TW), 22, KW.cap, KW.capD);
  [['p1', X1], ['p2', P]].forEach(([key, x]) => {
    const fill = mix(KW.cap, '#ffd23a', clamp(hi[key] || 0) * 0.8);
    o += wall(x, -HC, TW, HC - HH, fill, KW.capD) + wall(x, HH, TW, HC - HH, fill, KW.capD);
  });
  [['h1', X1 + TW / 2], ['h2', P + TW / 2]].forEach(([key, x]) => {
    const h = clamp(hi[key] || 0); if (h > 0) o += `<ellipse cx="${x}" cy="0" rx="34" ry="${HH + 20}" fill="none" stroke="${C.red}" stroke-width="9" opacity="${f2(h * (0.75 + 0.25 * Math.sin(t * 7)))}"/>`;
  });
  return o;
}
// あきびん（そこの まんなかが (0,0)、くちは (0,-H)）
const BT = { H: 400, NW: 34, BW: 96, NH: 120 };
function bottle(t, { spring = 0 } = {}) {
  const { H, NW, BW, NH } = BT; let o = '';
  const d = `M ${-NW} ${-H} L ${-NW} ${-H + NH} Q ${-BW} ${-H + NH + 50} ${-BW} ${-H + NH + 110} L ${-BW} -22 Q ${-BW} 0 ${-BW + 22} 0 L ${BW - 22} 0 Q ${BW} 0 ${BW} -22 L ${BW} ${-H + NH + 110} Q ${BW} ${-H + NH + 50} ${NW} ${-H + NH} L ${NW} ${-H}`;
  o += `<path d="${d}" fill="${KW.glass}" fill-opacity="0.38" stroke="${KW.glassD}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
  o += `<rect x="${-NW - 8}" y="${-H - 6}" width="${2 * NW + 16}" height="22" rx="10" fill="none" stroke="${KW.glassD}" stroke-width="8"/>`;
  o += `<path d="M ${-BW + 26} ${-H + NH + 130} L ${-BW + 26} -60" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.85"/>`;
  if (spring > 0) {
    const dd = Math.sin(t * 5.2) * 16;
    // ばね（たてむき）：そこ から くびの した まで
    const y1 = -14, y2 = -H + NH + 6 + dd, pts = [[0, y1]], n = 8;
    for (let i = 0; i < n * 2; i++) pts.push([(i % 2 ? 58 : -58), y1 + (y2 - y1) * (i + 0.5) / (n * 2)]);
    pts.push([0, y2]);
    o += g(pline(pts, 9, KW.spring), { o: spring });
    o += `<rect x="${-NW + 6}" y="${f1(-H + 14 + dd)}" width="${2 * NW - 12}" height="${NH - 12}" rx="8" fill="${KW.steam}" stroke="${KW.steamD}" stroke-width="4" opacity="${f2(spring)}"/>`;
  }
  return o;
}

const OPTS = [['①', 'ふえの なかの いたが ふるえる'], ['②', 'ゆげの ながれの うずが おとを だす'], ['③', 'おゆの あわが はじける おと']];

// 1. つかみ：ふえの ついた やかん。おゆが わくと「ピー！」
const HKK = { x: 1100, y: 690 };
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), { x, y } = HKK;
    const tP = cueF(1, 0.42);              // 「ピー」と なる とき
    const boil = prog(t, c1 - 0.2, 1.6), pi = prog(t, tP, 0.3);
    let out = `<rect width="1920" height="1080" fill="${KW.wall}"/>`;
    // かべの タイル と だい
    for (let i = 0; i <= 8; i++) out += `<line x1="${760 + i * 100}" y1="200" x2="${760 + i * 100}" y2="760" stroke="#f1e3bd" stroke-width="5"/>`;
    for (let j = 0; j <= 5; j++) out += `<line x1="760" y1="${200 + j * 112}" x2="1560" y2="${200 + j * 112}" stroke="#f1e3bd" stroke-width="5"/>`;
    out += `<rect x="0" y="788" width="1920" height="292" fill="#e6d6b4"/><rect x="0" y="788" width="1920" height="14" fill="#cdb98f"/>`;
    out += g(stove(t, 1), { x, y });
    const tipX = x + KTIP[0], tipY = y + KTIP[1];
    out += puffs(t, tipX, tipY, 0.36, -0.93, { k: boil * (0.5 + 0.5 * pi), speed: lerp(110, 200, pi), n: 9 });
    out += g(kettle(t, { shake: boil }), { x, y: y + 4 });
    out += tag(tipX - 14, tipY + 18, 1590, 640, 'ふえ', prog(t, cueF(0, 0.55), 0.3), { col: KW.capD, size: 48 });
    out += lab(1010, 300, 'ふえの ついた やかん', win(t, cueF(0, 0.6), c1 + 0.2, 0.3), { col: C.accent, size: 44 });
    // ピー！
    out += sndArcs(tipX + 10, tipY - 12, -0.25, t, { o: pi * (1 - prog(t, c3 - 0.2, 0.4) * 0.5), n: 4, gap: 38, r0: 44 });
    out += burst(1690, 400, 'ピー！', t, tP, { col: KW.sound, size: 80, shake: 2.5 * (1 - prog(t, tP + 1.2, 0.5)) });
    // こどもたち（はなれた ところから みて いる）
    out += kidShow('S', t, 250, 838, { s: 0.5, start: 0.1, n: 0, look: [8, -4], eyes: t > tP ? 'wide' : 'open' });
    out += kidShow('B', t, 420, 838, { s: 0.5, start: 0.3, n: 1, bubble: false, look: [8, -4], eyes: t > tP ? 'wide' : 'open' });
    out += pop(bigQ(150), t, c3 + 0.8, 660, 330);
    out += lab(1010, 300, 'どうして ピーと なるの？', prog(t, c3 + 1.2, 0.3), { col: C.redUi, size: 46 });
    out += topBadge();
    // 題名
    const tt0 = cueE(3) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">やかんは、おゆが わくと</text>`, { x: 960, y: 340, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして<tspan fill="${KW.sound}">「ピー」</tspan>と なるの？</text>`, { x: 960, y: 500, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      const ko = prog(t, tt0 + 1.6, 0.4);
      if (ko > 0) {
        const kx = 900, ky = 838, s = 0.56;
        out += g(puffs(t, kx + KTIP[0] * s, ky + KTIP[1] * s, 0.36, -0.93, { k: 1, speed: 46, r: 15, n: 5, life: 1.4 }) + sndArcs(kx + KTIP[0] * s + 8, ky + KTIP[1] * s - 8, 0.1, t, { n: 3, gap: 30, r0: 34 }), { o: ko });
        out += pop(kettle(t, { shake: 1 }), t, tt0 + 1.6, kx, ky, { s });
      }
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'どうして ピーと なるの？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 64, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    // ちいさな やかん。さいごに ふえを ルーペで のぞく
    const kx = 1640, ky = 420, s = 0.5, wx = kx + 254 * s, wy = ky - 250 * s;
    out += g(sndArcs(wx + 12, wy - 12, -0.3, t, { n: 3, gap: 22, r0: 24, w: 6 }), { o: prog(t, cue(0) + 0.8, 0.3) * (1 - prog(t, cue(4) - 0.2, 0.3)) });
    out += pop(kettle(t, { shake: 0.6 }), t, cue(0) + 0.6, kx, ky, { s });
    out += g(text(0, 0, '？', { size: 96, w: 900, fill: C.ochre }), { x: 1560, y: 190, o: prog(t, cue(0) + 0.9, 0.3) * (1 - prog(t, cue(4) + 0.2, 0.3)) });
    const lz = prog(t, cue(4) + 0.3, 0.6);
    if (lz > 0) out += g(lensIcon(), { x: lerp(1500, wx - 2, eo(lz)), y: lerp(560, wy - 2, eo(lz)), s: 0.62, o: Math.min(1, lz * 3) });
    out += burst(1700, 528, 'なかを みよう', t, cue(4) + 1.0, { col: C.accent, size: 36 });
    out += kidShow('S', t, 1780, 860, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 690, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ふえの なか：あなの あいた いたが 2まい、あいだは ちいさな へや
const PX = { x: 1010, y: 490 };
SCENES.push({
  id: 'parts',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), { x, y } = PX;
    let out = paperBg() + topBadge();
    // やかん（おおきい → ひだりうえの ちいさな え）と、ふえを かこむ わ
    const mv = eio(prog(t, cueF(0, 0.3), 0.9));
    const kx = lerp(900, 210, mv), ky = lerp(760, 340, mv), ks = lerp(1.25, 0.5, mv);
    out += g(kettle(t), { x: kx, y: ky, s: ks });
    const wx = kx + 254 * ks, wy = ky - 250 * ks;
    out += `<circle cx="${f1(wx)}" cy="${f1(wy)}" r="${f1(62 * ks + 10)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${f2(prog(t, 0.5, 0.3) * (0.75 + 0.25 * Math.sin(t * 6)))}"/>`;
    out += lab(wx + 10, wy - 62 * ks - 60, 'ふえ', win(t, 0.6, cueF(0, 0.3) + 0.2, 0.25), { col: KW.capD, size: 50 });
    const xo = prog(t, cueF(0, 0.3) + 0.5, 0.6);
    if (xo > 0) {
      // ちいさな えの ふえ から、おおきな えへ（てんせん）
      out += g(`<path d="M ${f1(wx + 30)} ${f1(wy + 22)} L ${x - 174} ${y - 176} M ${f1(wx + 4)} ${f1(wy + 42)} L ${x - 174} ${y + 176}" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 12" fill="none" opacity="0.7"/>`, { o: xo * (1 - prog(t, c1 - 0.3, 0.4)) });
      const hi = {
        p1: win(t, c1 + 0.3, c2 - 0.2, 0.3), p2: win(t, cueF(1, 0.5), c2 - 0.2, 0.3),
        h1: win(t, cueF(2, 0.35), c3 - 0.2, 0.3), h2: win(t, cueF(2, 0.35) + 0.5, c3 - 0.2, 0.3), room: prog(t, c3 + 0.5, 0.5),
      };
      out += g(xsec(t, { hi }), { x, y: y + (1 - eo(xo)) * 30, o: xo });
      out += lab(560, 310, 'やかんの くち', xo * (1 - prog(t, 1e9, 1)), { col: KW.metalD, size: 40 });
      out += lab(x, 250, 'ふえ（よこから きった ところ）', win(t, cueF(0, 0.3) + 0.9, c1 - 0.1, 0.3), { col: KW.capD, size: 42 });
      // いた 2まい
      out += tag(x - 162, y - 100, x - 250, 236, 'いた ①', prog(t, c1 + 0.3, 0.3), { col: KW.capD, size: 46 });
      out += tag(x + 162, y - 100, x + 250, 236, 'いた ②', prog(t, cueF(1, 0.5), 0.3), { col: KW.capD, size: 46 });
      // あな
      out += tag(x - 162, y + 8, x - 330, 760, 'あな', prog(t, cueF(2, 0.35), 0.3), { col: C.red, size: 46 });
      out += tag(x + 162, y + 8, x + 330, 760, 'あな', prog(t, cueF(2, 0.35) + 0.5, 0.3), { col: C.red, size: 46 });
      // へや
      out += tag(x, y + 96, x, 760, 'ちいさな へや', prog(t, c3 + 0.5, 0.3), { col: C.ochre, size: 46 });
    }
    return out;
  },
});

// 4. ほそい ながれ：せまい あなで しぼられる → ゆらゆら ゆれて くる
SCENES.push({
  id: 'jet',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), { x, y } = PX;
    let out = paperBg() + topBadge();
    // ひだりうえの やかん（わいて いる）
    const kx = 210, ky = 340, ks = 0.5;
    out += puffs(t, kx + KTIP[0] * ks, ky + KTIP[1] * ks, 0.8, -0.6, { k: prog(t, c0 + 0.6, 0.8), speed: 60, r: 13, n: 5, life: 1.3 });
    out += g(kettle(t, { shake: prog(t, c0, 0.6) }), { x: kx, y: ky, s: ks });
    const flow = eo(prog(t, c0 + 0.2, 1.6)), jet = eo(prog(t, cueF(1, 0.5), 0.9));
    const wob = lerp(0, 17, eio(prog(t, c2 + 0.6, 2.4)));
    out += g(xsec(t, { flow, jet, wob, hi: { h1: win(t, c1 + 0.3, cueF(1, 0.5) + 0.6, 0.3) } }), { x, y });
    out += lab(560, 310, 'やかんの くち', 1, { col: KW.metalD, size: 40 });
    // ゆげが のぼって くる むき
    out += g(arrow2(440, 690, 700, 690, KW.steamD, 14) + ctext(570, 744, 'ゆげ', { size: 44, w: 900, fill: KW.steamD }), { o: win(t, c0 + 0.8, c1 + 0.2, 0.3) });
    // ひろい → せまい
    const wO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
    out += g(`<path d="M 660 ${y - 92} L 660 ${y + 92} M 644 ${y - 74} L 660 ${y - 92} L 676 ${y - 74} M 644 ${y + 74} L 660 ${y + 92} L 676 ${y + 74}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, { o: wO });
    out += lab(560, 690, 'ひろい', wO, { col: C.ink, size: 42 });
    out += tag(x - 162, y + 30, x - 190, 760, 'せまい あな', win(t, c1 + 0.9, c2 - 0.2, 0.3), { col: C.red, size: 46 });
    out += tag(x + 10, y - 16, x + 60, 236, 'ほそい ながれ', prog(t, cueF(1, 0.62), 0.3) * (1 - prog(t, c2 + 0.5, 0.3)), { col: KW.steamD, size: 46 });
    out += tag(x + 60, y - 22, x + 60, 236, 'ゆらゆら ゆれる', prog(t, c2 + 1.6, 0.3), { col: KW.steamD, size: 46 });
    // ホースの みず（たとえ）
    const hk = prog(t, cueF(2, 0.12), 0.5);
    if (hk > 0) {
      let c = card(500, 270);
      c += `<rect x="-232" y="-52" width="74" height="44" rx="10" fill="#4f9a62"/><rect x="-166" y="-44" width="34" height="28" rx="6" fill="#e5b844"/>`;
      const wp = []; for (let i = 0; i <= 14; i++) { const u = i / 14, xx = -132 + u * 170; wp.push([xx, -30 + u * u * 20 + Math.sin(u * 9 - t * 8) * 12 * u * u]); }
      c += pline(wp, 16, '#4aa3f0');
      for (let i = 0; i < 5; i++) { const s = ((t * 0.9 + i / 5) % 1 + 1) % 1, u = 1 + s * 0.9, xx = -132 + u * 170; c += `<circle cx="${f1(xx)}" cy="${f1(-30 + u * u * 20 + Math.sin(i * 2.4) * 10)}" r="${f1(10 - s * 3)}" fill="#4aa3f0" opacity="${f2(1 - s * 0.7)}"/>`; }
      c += ctext(0, 84, 'ホースの みずと おなじ', { size: 36, w: 900 });
      out += g(c, { x: 1610, y: 350, o: hk, s: lerp(0.94, 1, eo(hk)) });
    }
    out += kidShow('B', t, 1700, 838, { s: 0.42, start: c2 + 1.0, n: 0, side: 'left' });
    return out;
  },
});

// 5. うずが おとを だす（見せ場）：ぶつかる → ぐっと おす なみ → でて いく ときに うず → おと
const VX = { x: 620, y: 470, s: 1.3 };
SCENES.push({
  id: 'vortex',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), { x, y, s } = VX;
    let out = paperBg();
    const vort = eo(prog(t, c2 + 0.5, 1.2));
    const px = x + 150 * s, ex = x + 174 * s;     // 2まいめの いた、でぐち
    let inner = xsec(t, { flow: 1, jet: 1, wob: 30, vort, hi: { p2: win(t, c0 + 0.2, c1 + 0.2, 0.3) }, exit: 1, dots: 40 });
    // ぶつかる ところの ひかり（ながれが うえ・したの ふちに あたる とき）
    const w2 = xsWob(150, t, 30), hit = clamp((Math.abs(w2) - 14) / 12);
    const hitO = prog(t, c0 + 0.3, 0.4);
    if (hit > 0 && hitO > 0) {
      const sy = Math.sign(w2) * 30; let st = '';
      for (let i = 0; i < 6; i++) { const a = Math.PI / 2 + (i - 2.5) * 0.42 + (w2 > 0 ? 0 : Math.PI); st += `<line x1="${f1(140 + Math.cos(a) * 14)}" y1="${f1(sy + Math.sin(a) * 14 * Math.sign(w2))}" x2="${f1(140 + Math.cos(a) * 36)}" y2="${f1(sy + Math.sin(a) * 36 * Math.sign(w2))}" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round"/>`; }
      inner += g(st + `<circle cx="146" cy="${sy}" r="13" fill="${C.yellow}"/>`, { o: hit * hitO });
    }
    // ぐっと おす なみ（オレンジの わ）
    const pO = win(t, c1 + 0.3, c3 + 0.4, 0.4);
    if (pO > 0) for (let i = 0; i < 2; i++) {
      const ph = (((t / 0.8) + i / 2) % 1 + 1) % 1;
      inner += `<circle cx="150" cy="0" r="${f1(26 + ph * 96)}" fill="none" stroke="${KW.spring}" stroke-width="${f1(11 - ph * 6)}" opacity="${f2(pO * (1 - ph) * 0.9)}"/>`;
    }
    out += g(inner, { x, y, s });
    out += topBadge();
    // ふだ
    out += tag(px + 14, y - 46, px - 40, 196, 'いた ②に ぶつかる', win(t, c0 + 0.5, c1 + 0.2, 0.3), { col: KW.capD, size: 46 });
    out += tag(px + 30, y - 96, px + 40, 196, 'ぐっと おす なみ', win(t, c1 + 0.6, c2 + 0.2, 0.3), { col: '#c96a12', size: 46 });
    out += tag(ex + 150, y - 66, ex + 140, 186, 'ちいさな うず', prog(t, c2 + 1.4, 0.3), { col: KW.steamD, size: 46 });
    // おと（あかい なみ）
    const sO = prog(t, c3 + 0.6, 0.6);
    out += sndArcs(ex + 330, y, -0.85, t, { n: 4, gap: 36, r0: 130, o: sO, w: 10, half: 0.45 }) + sndArcs(ex + 330, y, 0.85, t, { n: 4, gap: 36, r0: 130, o: sO, w: 10, half: 0.45 }) + sndArcs(ex + 440, y, 0, t, { n: 4, gap: 40, r0: 170, o: sO, w: 10, half: 0.5 });
    out += lab(1640, 760, 'おと', win(t, c3 + 1.2, c4 + 0.2, 0.3), { col: KW.sound, size: 50 });
    out += burst(1690, 220, 'ピー！', t, cueF(3, 0.75), { col: KW.sound, size: 76, shake: 2 });
    out += lab(1330, 760, 'うずが おとを だす', prog(t, c4 + 0.5, 0.3), { col: KW.sound, size: 52 });
    return out;
  },
});

// 6. わきはじめ：あきびんと おなじ しくみ（くうきの ばね）→ ゆげが ふえると うずの おとに いれかわる
const BX = { bx: 520, by: 770, xx: 1340, xy: 440, xs: 0.6 };
SCENES.push({
  id: 'bottle',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5), { bx, by, xy, xs } = BX;
    let out = paperBg() + topBadge();
    const mv = eio(prog(t, c1 - 0.5, 0.9));       // ふえの えが まんなか → みぎへ
    const strong = eio(prog(t, c5 + 0.6, 2.0));   // ゆげが いきおいよく なる
    const xx = lerp(1190, BX.xx, mv), s = lerp(0.9, xs, mv), yy = lerp(500, xy, mv);
    const spr = win(t, c2 + 0.2, c5 + 0.7, 0.5);
    out += lab(960, 190, 'わきはじめ（ゆげが すくない とき）', win(t, c0 + 0.3, c5 + 0.4, 0.3), { col: C.accent, size: 46 });
    out += lab(960, 190, 'ゆげが いきおいよく なると…', prog(t, c5 + 0.5, 0.3), { col: C.accent, size: 46 });
    // わきはじめの やかん（ゆげは すこし）
    const ko = 1 - prog(t, c1 - 0.6, 0.5);
    if (ko > 0) out += g(puffs(t, 250 + KTIP[0] * 0.8, 740 + KTIP[1] * 0.8, 0.2, -0.98, { k: 0.8, speed: 50, r: 15, n: 3, life: 1.6 }) + g(kettle(t, { shake: 0.25 }), { x: 250, y: 740, s: 0.8 }), { o: ko * prog(t, 0.2, 0.4) });
    // ふえ（よこから きった ところ）
    out += g(xsec(t, { flow: lerp(0.3, 1, strong), dots: Math.round(lerp(12, 44, strong)), jet: lerp(0.4, 1, strong), jetW: lerp(10, 22, strong), wob: 30 * strong, vort: strong, exit: lerp(0.4, 1, strong), spring: spr }), { x: xx, y: yy, s });
    const ex = xx + 174 * s;
    // ふえの おと
    out += sndArcs(ex + 16, yy, 0, t, { n: 3, gap: 26, r0: 30, w: 7, o: prog(t, cueF(0, 0.6), 0.4) * (1 - strong), half: 0.6 });
    out += sndArcs(ex + 150, yy, 0, t, { n: 4, gap: 30, r0: 90, w: 9, o: prog(t, c5 + 2.2, 0.5), half: 0.6 });
    out += burst(1700, 250, 'ピー！', t, c5 + 2.6, { col: KW.sound, size: 60, shake: 1.5 });
    // あきびん
    const bo = prog(t, c1 + 0.2, 0.5) * lerp(1, 0.4, prog(t, c5 + 0.3, 0.6));
    if (bo > 0) {
      const top = by - BT.H;
      let b = g(bottle(t, { spring: spr }), { x: bx, y: by });
      // ふーっ（よこから ふく いき）
      const blow = prog(t, cueF(1, 0.2), 0.4);
      for (let i = 0; i < 5; i++) { const ph = ((t * 1.3 + i / 5) % 1 + 1) % 1, x0 = bx - 330 + ph * 380; b += `<line x1="${f1(x0)}" y1="${top - 18 - (i % 3) * 12}" x2="${f1(x0 + 70)}" y2="${top - 18 - (i % 3) * 12}" stroke="${KW.steamD}" stroke-width="8" stroke-linecap="round" opacity="${f2(blow * Math.sin(ph * Math.PI) * 0.8)}"/>`; }
      b += g(ctext(bx - 270, top - 84, 'ふーっ', { size: 50, w: 900, fill: KW.steamD }), { o: blow });
      b += sndArcs(bx + 20, top - 10, -0.45, t, { n: 3, gap: 34, r0: 50, w: 9, o: prog(t, cueF(1, 0.42), 0.4), sp: 0.8, half: 0.5 });
      b += burst(bx + 215, top + 34, 'ボー', t, cueF(1, 0.42), { col: KW.sound, size: 64 });
      b += ctext(bx - 210, by - 70, 'あきびん', { size: 42, w: 900 });
      out += g(b, { o: bo });
    }
    // おなじ しくみ
    out += pop(badge('おなじ しくみ', { fill: C.accent, size: 46, pad: 40 }), t, cueF(1, 0.7), 980, 730, { end: c5 + 0.4 });
    // くうきの ばね
    out += tag(bx + 40, by - 180, bx + 250, by - 150, 'くうきの ばね', win(t, c2 + 0.5, c5 + 0.3, 0.3), { col: '#c96a12', size: 40 });
    out += tag(xx + 20, yy + 30, xx + 20, 630, 'くうきの ばね', win(t, c2 + 0.9, cue(4) - 0.1, 0.3), { col: '#c96a12', size: 40 });
    // あなの ところの くうきが いったり きたり
    out += tag(ex - 8, yy - 12, ex + 150, 250, 'いったり きたり', win(t, c3 + 0.4, c5 + 0.3, 0.3), { col: KW.steamD, size: 40 });
    out += tag(bx + 16, by - BT.H + 70, bx + 260, by - BT.H + 158, 'いったり きたり', win(t, c3 + 0.9, c5 + 0.3, 0.3), { col: KW.steamD, size: 40 });
    // いれかわる
    out += lab(1320, 700, 'うずの おとに いれかわる', prog(t, c5 + 2.4, 0.3), { col: KW.sound, size: 48 });
    out += kidShow('K', t, 1730, 838, { s: 0.5, start: c3 + 1.0, n: 0, side: 'left' });
    return out;
  },
});

// 7. 100ねん いじょうの なぞ → 2013ねんに わかった
const person = (col = '#8c8473') => `<circle cx="0" cy="-92" r="46" fill="${col}"/><path d="M -84 30 Q -84 -40 0 -40 Q 84 -40 84 30 Z" fill="${col}"/>`;
SCENES.push({
  id: 'history',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // ねんぴょうの せん
    const ln = eo(prog(t, c0 + 0.3, 1.4)), X0 = 330, X1 = 1590, Y = 650;
    out += `<line x1="${X0}" y1="${Y}" x2="${f1(lerp(X0, X1, ln))}" y2="${Y}" stroke="${C.line}" stroke-width="16" stroke-linecap="round"/>`;
    // なぞの やかん（まんなか）
    const solved = prog(t, cueF(2, 0.3), 0.4);
    out += pop(kettle(t), t, c0 + 0.2, 930, 500, { s: 0.6 });
    [0, 1, 2].forEach(i => { out += pop(bigQ(96 - i * 14), t, c0 + 0.9 + i * 0.35, 800 + i * 150 + (i === 1 ? 20 : 0), 250 - (i === 1 ? 40 : 0), { end: cueF(2, 0.3) + 0.2 }); });
    out += lab(960, 760, 'ながい あいだ なぞ', win(t, cueF(0, 0.45), c1 + 0.2, 0.3), { col: C.ochre, size: 50 });
    // むかし：レイリーきょう
    const a = prog(t, c1 + 0.3, 0.5);
    if (a > 0) {
      let c = card(470, 330) + g(person('#8c8473'), { x: -120, y: 30 });
      c += `<rect x="20" y="-112" width="190" height="110" rx="24" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/><circle cx="2" cy="-30" r="10" fill="${C.paperSoft}" stroke="${C.line}" stroke-width="4"/>` + g(kettle(0), { x: 96, y: -22, s: 0.26 }) + ctext(172, -56, '？', { size: 64, w: 900, fill: C.ochre });
      c += ctext(96, 44, 'おとの', { size: 34, w: 900, fill: C.muted }) + ctext(96, 88, 'けんきゅう', { size: 34, w: 900, fill: C.muted });
      c += ctext(0, 132, 'レイリーきょう（イギリス）', { size: 34, w: 900 });
      out += g(c, { x: 330, y: 390, o: a, s: lerp(0.94, 1, eo(a)) });
      out += pop(badge('100ねん いじょう まえ', { fill: C.ochre, size: 40 }), t, c1 + 0.5, 330, Y);
      out += lab(330, 760, 'はっきりとは わからなかった', prog(t, cueF(1, 0.62), 0.3), { col: C.redUi, size: 38 });
    }
    // 2013ねん：ケンブリッジだいがく
    const b = prog(t, c2 + 0.3, 0.5);
    if (b > 0) {
      let c = card(470, 330);
      c += `<clipPath id="hcl"><rect x="-212" y="-146" width="424" height="190" rx="18"/></clipPath><g clip-path="url(#hcl)">` + g(xsec(t, { flow: 1, jet: 1, wob: 30, vort: 1, dots: 16, cut: false }), { x: -80, y: -50, s: 0.3 }) + `</g>`;
      c += ctext(0, 84, 'ケンブリッジだいがく', { size: 36, w: 900 }) + ctext(0, 130, '（イギリス）の けんきゅう', { size: 32, w: 900, fill: C.muted });
      out += g(c, { x: 1590, y: 390, o: b, s: lerp(0.94, 1, eo(b)) });
      out += pop(badge('2013ねん', { fill: C.accent, size: 46 }), t, c2 + 0.5, 1590, Y);
      out += burst(1590, 770, 'わかった！', t, cueF(2, 0.3), { col: C.accent, size: 52 });
      out += pop(text(0, 0, '！', { size: 120, w: 900, fill: C.accent }), t, cueF(2, 0.3) + 0.1, 960, 230);
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, c1 - 0.6, 0.5);
    if (aO > 0) {
      const s = OPTS[1][1], CX = 960, CY = 420, NX = -540;
      let a = pop(card(1300, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(NX + 96, 2, s, { size: fit(s, 1020, 58, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="66" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -132, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['ゆげが ほそい ながれに', KW.steamD], ['いたに ぶつかる', KW.capD], ['うずが おとを だす', KW.sound]], t, 960, 660, { start: 2.6, step: 0.9 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 200);
      const btl = g(bottle(0), { s: 0.25, y: 50 }) + `<line x1="-70" y1="-58" x2="-26" y2="-58" stroke="${KW.steamD}" stroke-width="7" stroke-linecap="round"/>`;
      const ear = g(kettle(0), { x: -26, y: 34, s: 0.2 }) + sndArcs(38, -22, -0.3, t, { n: 2, gap: 16, r0: 14, w: 5 });
      const items = [
        [btl + text(104, 56, '（おとなと いっしょに）', { size: 36, w: 700, anchor: 'start', fill: C.muted }), 'あきびんの くちを よこから そっと ふく', C.ink, c1],
        [warnIcon(0.9), 'ゆげは あつい！ かおや てを ちかづけない', C.red, c2],
        [ear, 'はなれて きく。なったら おとなに しらせる', C.ink, c3],
      ];
      const sz = Math.min(...items.map(([, s]) => fit(s, 1180, 52, 900)));
      items.forEach(([ic, s, col, st], i) => {
        b += pop(ic + text(110, 2, s, { size: sz, w: 900, anchor: 'start', fill: col }), t, st, 230, 340 + i * 150);
      });
      // さいごの ひとこと
      const fo = prog(t, c4, 0.4);
      if (fo > 0) {
        const s = 'やかんが うたったら、おゆが できた あいず';
        const w = tw(s, 44, 900) + 90;
        b += g(`<rect x="${-w / 2}" y="-44" width="${w}" height="88" rx="44" fill="${C.accentSoft}" stroke="${C.accent}" stroke-width="5"/>` + ctext(0, 2, s, { size: 44, w: 900, fill: C.accent }), { x: 800, y: 786, o: fo, s: lerp(0.94, 1, eo(fo)) });
      }
      b += kidShow('K', t, 1700, 800, { s: 0.78, start: c1 + 0.8, n: 0, bubble: false });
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
    const pg = 'くわしくは サイトの「やかんは、おゆが わくと どうして「ピー」と なるの？」へ';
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
