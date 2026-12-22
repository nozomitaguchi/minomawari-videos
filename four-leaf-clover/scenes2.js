// ---------- よつば の道具 ----------
const CL = { leaf: '#57b364', leafDk: '#2f7f3e', four: '#3f9a4f', mark: '#d3efc0', grass: '#bfe0a8', grassDk: '#a6d08c', sky: '#dff1fb', room: '#f4f8ea', dna: '#8a5cf0', dnaDk: '#5d3fb0', red: '#d9483b' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const warnIcon = `<path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>` + text(0, 14, '!', { size: 56, w: 900 });
const xIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.red}" stroke-width="7"/><path d="M -14 -14 L 14 14 M 14 -14 L -14 14" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>`, { s });
const oIcon = (s = 1) => g(`<circle r="30" fill="#fff" stroke="${C.accent}" stroke-width="7"/><circle r="15" fill="none" stroke="${C.accent}" stroke-width="8"/>`, { s });
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.6}" y2="${y2 - Math.sin(a) * h * 0.6}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${x2} ${y2} L ${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h} L ${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h} Z" fill="${col}"/>`;
}
// 葉1枚（つけねが 0,0、上へのびるハート形）
const leaflet = (r, col = CL.leaf, { red = 0 } = {}) =>
  `<path d="M 0 0 C ${F1(-1.15 * r)} ${F1(-0.45 * r)} ${F1(-0.95 * r)} ${F1(-1.6 * r)} 0 ${F1(-1.18 * r)} C ${F1(0.95 * r)} ${F1(-1.6 * r)} ${F1(1.15 * r)} ${F1(-0.45 * r)} 0 0 Z" fill="${col}" stroke="${CL.leafDk}" stroke-width="${F1(Math.max(1.5, r * 0.06))}" stroke-linejoin="round"/>` +
  (red > 0 ? `<path d="M 0 ${F1(-0.12 * r)} L 0 ${F1(-1.0 * r)}" stroke="${CL.red}" stroke-width="${F1(r * 0.16)}" stroke-linecap="round" opacity="${red}"/>` : '') +
  `<path d="M ${F1(-0.42 * r)} ${F1(-0.78 * r)} Q 0 ${F1(-0.42 * r)} ${F1(0.42 * r)} ${F1(-0.78 * r)}" fill="none" stroke="${CL.mark}" stroke-width="${F1(Math.max(1.5, r * 0.09))}" stroke-linecap="round" opacity="${red > 0 ? 0.3 : 0.9}"/>`;
// クローバー（葉のまん中が 0,0。n 枚、r 葉の大きさ、stem 茎の長さ）
function clover(n, r, { col = null, stem = 0, rot = 0, red = 0, open = 1 } = {}) {
  const c = col || (n === 4 ? CL.four : CL.leaf);
  let b = stem > 0 ? `<path d="M 0 0 Q ${F1(stem * 0.12)} ${F1(stem * 0.5)} 0 ${F1(stem)}" fill="none" stroke="${CL.leafDk}" stroke-width="${F1(Math.max(2.5, r * 0.11))}" stroke-linecap="round"/>` : '';
  for (let i = 0; i < n; i++) b += `<g transform="rotate(${F1(rot + (i * 360 / n) * open + (n === 4 ? 45 : 0))}) scale(${(n > 4 ? 4.4 / n : 1) * (0.3 + 0.7 * open)} ${0.3 + 0.7 * open})">${leaflet(r, c, { red })}</g>`;
  return b + `<circle r="${F1(r * 0.09)}" fill="${CL.leafDk}"/>`;
}
// 葉がとても多いクローバー（63枚：9+15+18+21）
function manyClover(r, t = 0) {
  let b = '';
  [[21, 1.95, 0.6], [18, 1.35, 0.64], [15, 0.75, 0.7], [9, 0.12, 0.8]].forEach(([n, d, sc], ring) => {
    for (let i = 0; i < n; i++) { const a = i * 360 / n + ring * 9; b += `<g transform="rotate(${F1(a)}) translate(0 ${F1(-d * r)}) scale(${sc})">${leaflet(r, mix(CL.four, CL.leaf, ring / 3))}</g>`; }
  });
  return b;
}
// シロツメクサの花
const flowerPic = (s = 1) => { let b = `<path d="M 0 0 Q 8 60 0 130" fill="none" stroke="${CL.leafDk}" stroke-width="6" stroke-linecap="round"/>`; for (let i = 0; i < 22; i++) { const a = rnd(i, 3) * Math.PI * 2, d = Math.sqrt(rnd(i, 4)) * 34; b += `<ellipse cx="${F1(Math.cos(a) * d)}" cy="${F1(Math.sin(a) * d * 0.9 - 6)}" rx="9" ry="14" fill="#fff" stroke="#d8d2c0" stroke-width="2" transform="rotate(${F1(a * 57.3 + 90)} ${F1(Math.cos(a) * d)} ${F1(Math.sin(a) * d * 0.9 - 6)})"/>`; } return g(b, { s }); };
// 遺伝子（らせん。mark: 赤い目印）
function dnaPic(s = 1, mark = 1, t = 0) {
  let a = '', b = '', r = '';
  for (let i = 0; i <= 40; i++) { const y = -100 + i * 5, x = Math.sin(i * 0.42 + t) * 24; a += `${i ? 'L' : 'M'} ${F1(x)} ${y} `; b += `${i ? 'L' : 'M'} ${F1(-x)} ${y} `; if (i % 4 === 2) r += `<line x1="${F1(x)}" y1="${y}" x2="${F1(-x)}" y2="${y}" stroke="#b9a8e8" stroke-width="5"/>`; }
  return g(r + `<path d="${a}" fill="none" stroke="${CL.dna}" stroke-width="9" stroke-linecap="round"/><path d="${b}" fill="none" stroke="${CL.dnaDk}" stroke-width="9" stroke-linecap="round"/>` +
    (mark > 0 ? `<rect x="-40" y="-22" width="80" height="44" rx="12" fill="${CL.red}" fill-opacity="0.18" stroke="${CL.red}" stroke-width="7" opacity="${mark}"/>` : ''), { s });
}
const sunPic = (s = 1, t = 0) => { let b = ''; for (let i = 0; i < 10; i++) b += `<line x1="0" y1="-58" x2="0" y2="-78" stroke="#f6b500" stroke-width="9" stroke-linecap="round" transform="rotate(${F1(i * 36 + t * 12)})"/>`; return g(b + `<circle r="44" fill="#ffd23a" stroke="#f6b500" stroke-width="6"/>`, { s }); };
const thermoPic = (s = 1, k = 0.6) => g(`<rect x="-15" y="-80" width="30" height="130" rx="15" fill="#fff" stroke="#8d8a80" stroke-width="5"/><circle cx="0" cy="58" r="26" fill="#fff" stroke="#8d8a80" stroke-width="5"/><circle cx="0" cy="58" r="17" fill="${CL.red}"/><rect x="-7" y="${F1(50 - 118 * k)}" width="14" height="${F1(118 * k + 4)}" rx="7" fill="${CL.red}"/>`, { s });
// 原っぱ
const FIELD = Array.from({ length: 46 }, (_, i) => [90 + (i % 12) * 128 + rnd(i, 1) * 70 + (Math.floor(i / 12) % 2) * 60, 600 + Math.floor(i / 12) * 78 + rnd(i, 2) * 30, 20 + rnd(i, 3) * 8, rnd(i, 4) * 120]);
function fieldBg(t, show = 1, fourAt = -1) {
  let o = `<rect width="1920" height="1080" fill="${CL.sky}"/><ellipse cx="960" cy="1100" rx="1500" ry="600" fill="${CL.grass}"/><ellipse cx="400" cy="1160" rx="900" ry="520" fill="${CL.grassDk}" opacity="0.5"/>`;
  FIELD.forEach(([x, y, r, rot], i) => { const k = prog(t, show + i * 0.03, 0.4); if (k > 0) o += g(clover(i === fourAt ? 4 : 3, r, { stem: r * 1.6, rot: i === fourAt ? 0 : rot }), { x, y: y + Math.sin(t * 1.3 + i) * 2, s: Math.max(back(k), 0.001) }); });
  return o;
}
const numDot = (n, x, y, o = 1, col = C.ochre) => g(`<circle r="30" fill="${col}" stroke="#fff" stroke-width="5"/>` + text(0, 3, n, { size: 38, w: 900, fill: '#fff' }), { x, y, o, s: Math.max(back(o), 0.001) });
// n 枚のクローバーの i 枚目の葉のまん中あたり
const leafPos = (n, i, r, rot = 0) => { const a = (rot + i * 360 / n + (n === 4 ? 45 : 0) - 90) * Math.PI / 180; return [Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85]; };
const chipBox = (str, col, w = 0, size = 38) => { const W = w || tw(str, size, 900) + 60; return `<rect x="${-W / 2}" y="-44" width="${W}" height="88" rx="22" fill="#fff" stroke="${col}" stroke-width="6"/>` + ctext(0, 2, str, { size, w: 900, fill: col }); };

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5);
    let out = fieldBg(t, c0 - 0.3) + topBadge();
    const LX = 960, LY = 320, R = 215, lk = prog(t, c1 - 0.3, 0.6);
    if (lk > 0) {
      const four = prog(t, c2 + 0.2, 0.5), n = four > 0.5 ? 4 : 3, sw = four > 0 && four < 1 ? Math.abs(1 - four * 2) : 1;
      let b = `<circle r="${R}" fill="#f6fbef" stroke="${C.blueUi}" stroke-width="16"/>` + g(clover(n, 120, { stem: 200 }), { y: 10, s: Math.max(sw, 0.05) });
      for (let i = 0; i < n; i++) { const [px, py] = leafPos(n, i, 120); b += numDot(i + 1, px, py + 10, n === 3 ? win(t, c1 + 0.5 + i * 0.5, c2 + 0.3, 0.25) : prog(t, c2 + 1.0 + i * 0.45, 0.25), n === 4 ? C.red : C.ochre); }
      out += g(b, { x: LX, y: LY, s: Math.max(back(lk), 0.001), o: Math.min(1, lk * 3) });
      out += pop(badge('ふつうは 3まい', { fill: C.accent, size: 46 }), t, c1 + 0.4, LX + 430, LY - 60, { end: c2 + 0.2 });
      out += pop(badge('よつば（4まい）', { fill: CL.red, size: 46 }), t, c2 + 0.8, LX + 440, LY - 60);
      out += pop(badge('みつけると しあわせに なれる', { fill: C.ochre, size: 36 }), t, c3 + 0.4, LX + 570, LY + 40);
      out += pop(text(0, 0, '…と いわれて いる', { size: 34, w: 900, fill: C.muted }), t, c3 + 0.9, LX + 570, LY + 106);
      for (let i = 0; i < 6; i++) { const a = i * 60 + t * 40, o = win(t, c3 + 0.3, cue(4), 0.3) * (0.5 + 0.5 * Math.sin(t * 5 + i)); out += g(`<path d="M 0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill="#ffd23a"/>`, { x: LX + Math.cos(a * Math.PI / 180) * (R + 50), y: LY + Math.sin(a * Math.PI / 180) * (R + 50), o }); }
    }
    out += kidShow('B', t, 1660, 850, { s: 0.6, start: c2, n: 0, side: 'left', look: [-6, 4] });
    [[520, 300, 120, -12], [1480, 180, 110, 10], [600, 520, 90, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c5 + 0.5 + i * 0.5, cueE(5) + 0.6, 0.3) });
    });
    const t0 = cueE(5) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 190);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${CL.four}">よつばの クローバー</tspan>は、</text>`, { x: 960, y: 370, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="104" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして みつからないの？</text>`, { x: 960, y: 540, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(clover(4, 70, { stem: 110 }), { x: -80, y: -30 }) + text(90, -20, '？', { size: 120, w: 900, fill: C.ochre }), t, t0 + 1.8, 960, 760);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'よつばは、どうして みつからないと おもう？', { size: 56, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['とりや むしが、たべて しまうから']], ['②', ['うまれつきと、まわりの ようすの、', 'りょうほうが そろわないと でないから']], ['③', ['くさの したに、かくれて はえて いるから']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 44))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(clover(4, 60, { stem: 100 }), { y: -10 }) + text(120, -70, '？', { size: 120, w: 900, fill: C.ochre }), t, cue(0) + 0.6, 1640, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.56, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 三つ葉がふつう
const GRID = { nx: 24, ny: 7, x0: 150, y0: 250, dx: 60, dy: 60, four: 4 * 24 + 15 };
SCENES.push({
  id: 'count',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = `<ellipse cx="960" cy="800" rx="700" ry="60" fill="${CL.grass}"/>`;
      a += pop(g(flowerPic(1.5), { x: 250, y: -40 }) + g(clover(3, 150, { stem: 330 }), { x: -60, y: -30 }), t, 0.3, 900, 470);
      a += pop(badge('シロツメクサ', { fill: C.accent, size: 56, pad: 44 }), t, c0 + 1.6, 1420, 250);
      a += pop(text(0, 0, '（クローバー）', { size: 44, w: 900, fill: C.muted }), t, c0 + 2.0, 1420, 340);
      for (let i = 0; i < 3; i++) { const [px, py] = leafPos(3, i, 150); a += numDot(i + 1, 840 + px, 440 + py, prog(t, c1 + 0.5 + i * 0.5, 0.25)); }
      a += pop(badge('3まいで ひとくみ', { fill: C.ochre, size: 48 }), t, mid(1, 0.6), 440, 330);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      let b = '';
      const { nx, ny, x0, y0, dx, dy, four } = GRID;
      for (let i = 0; i < nx * ny; i++) {
        const k = prog(t, c2 + (i % nx) * 0.03 + Math.floor(i / nx) * 0.05, 0.3); if (k <= 0) continue;
        const x = x0 + (i % nx) * dx + (Math.floor(i / nx) % 2) * 26 + rnd(i, 7) * 10, y = y0 + Math.floor(i / nx) * dy + rnd(i, 8) * 10;
        b += g(clover(i === four ? 4 : 3, i === four ? 22 : 19, { rot: i === four ? 0 : rnd(i, 9) * 120 }), { x, y, s: Math.max(back(k), 0.001) });
      }
      const fx = x0 + (four % nx) * dx + (Math.floor(four / nx) % 2) * 26 + rnd(four, 7) * 10, fy = y0 + Math.floor(four / nx) * dy + rnd(four, 8) * 10;
      const rk = prog(t, mid(2, 0.35), 0.4);
      b += g(`<circle r="${46 + 4 * Math.sin(t * 6)}" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: fx, y: fy, o: rk, s: Math.max(back(rk), 0.001) });
      b += pop(badge('よつば', { fill: CL.red, size: 40 }), t, mid(2, 0.4), fx, fy - 84);
      b += pop(text(0, 0, 'みつば およそ 5000ぼんに 1ぽん', { size: 64, w: 900, fill: C.ink, extra: `stroke="${CL.room}" stroke-width="14" paint-order="stroke"` }), t, mid(2, 0.45), 760, 150);
      b += pop(badge('…という みつもりが ある', { fill: C.muted, size: 34 }), t, mid(2, 0.8), 1620, 150);
      b += kidShow('S', t, 1760, 850, { s: 0.5, start: c2 + 1.0, n: 0, bubble: false });
      b += talkBubble('S', 1380, 740, 1716, 850 - KID_HEAD.S[2] * 0.5, 44);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 4. 四つ葉に関わる遺伝子
SCENES.push({
  id: 'gene',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const q = win(t, 0.3, c1 - 0.1, 0.3);
    if (q > 0) out += g(g(clover(4, 150, { stem: 300 }), { x: -120, y: -60 }) + text(260, -60, '？', { size: 240, w: 900, fill: C.ochre }) + text(0, 330, 'どうして よつばに なるの？', { size: 60, w: 900 }), { x: 960, y: 430, o: q });
    const aO = prog(t, c1, 0.4);
    if (aO > 0) {
      let a = pop(badge('アメリカ・ジョージアだいがくの チーム', { fill: C.blueUi, size: 42 }), t, c1 + 0.3, 1010, 150);
      // 左：遺伝子の目印 → 四つ葉
      const mk = prog(t, mid(1, 0.6), 0.4);
      let p = card(860, 520) + g(dnaPic(1.7, mk, t * 0.6), { x: -250, y: -30 });
      p += g(arrow2(-140, -30, 20, -30, C.ochre, 16), { o: prog(t, mid(1, 0.75), 0.3) });
      p += g(clover(4, 100, { stem: 170 }), { x: 220, y: -60, o: prog(t, mid(1, 0.8), 0.4) });
      p += text(0, 206, 'よつばに かかわる「いでんしの めじるし」', { size: fit('よつばに かかわる「いでんしの めじるし」', 780, 40, 900), w: 900, fill: CL.dnaDk });
      a += pop(p, t, c1 + 0.8, 510, 500);
      if (mk > 0) a += g(`<path d="M 300 420 L 350 320" stroke="${CL.red}" stroke-width="6" stroke-linecap="round"/>` + g(badge('めじるし', { fill: CL.red, size: 36 }), { x: 370, y: 290 }), { o: mk });
      // 右上：遺伝子とは
      let d = card(880, 220) + g(dnaPic(0.62, 0, t * 0.6), { x: -370 }) + text(-310, -40, 'いでんし', { size: 46, w: 900, anchor: 'start', fill: CL.dnaDk }) + text(-310, 30, '＝ うまれつきの せいしつを きめる もの', { size: 36, w: 900, anchor: 'start' });
      a += pop(d, t, c2 + 0.3, 1420, 350);
      // 右下：赤い色をつける遺伝子
      let r = card(880, 280) + g(dnaPic(0.8, 1, t * 0.6), { x: -350 }) + g(arrow2(-290, 0, -210, 0, C.ochre, 12)) + g(clover(3, 70, { red: 1 }), { x: -110, y: 10 });
      r += text(0, -30, 'はに あかい いろを', { size: 38, w: 900, anchor: 'start' }) + text(0, 30, 'つける いでんしも', { size: 38, w: 900, anchor: 'start' });
      a += pop(r, t, c3 + 0.3, 1420, 630);
      out += g(a, { o: aO });
    }
    return out;
  },
});

// 5. 遺伝子があっても、まわりが合わないと出ない
function condCard(t, ok, grow) {
  // ok: 日の長さ・温度が合うか。grow: 0〜1 で芽がのびる
  let p = card(780, 560);
  p += g(sunPic(0.8, ok ? t : 0), { x: -230, y: -170, o: ok ? 1 : 0.45 }) + text(-230, -84, 'ひの ながさ', { size: 30, w: 900 });
  p += g(thermoPic(0.8, ok ? 0.62 : 0.25), { x: -60, y: -180 }) + text(-60, -84, 'おんど', { size: 30, w: 900 });
  p += g(ok ? oIcon(1.3) : xIcon(1.3), { x: 150, y: -170 }) + text(204, -168, ok ? 'あう' : 'あわない', { size: 40, w: 900, anchor: 'start', fill: ok ? C.accent : C.red });
  p += `<line x1="-330" y1="-50" x2="330" y2="-50" stroke="#e3dcc8" stroke-width="5" stroke-dasharray="10 10"/>`;
  p += `<ellipse cx="60" cy="236" rx="210" ry="22" fill="${CL.grass}"/>`;
  if (grow > 0) p += g(clover(ok ? 4 : 3, 78, { stem: 150, open: eo(grow) }), { x: 60, y: lerp(210, 84, eo(grow)), s: 0.4 + 0.6 * eo(grow) });
  p += g(dnaPic(0.5, 1), { x: -270, y: 110 }) + text(-270, 196, 'よつばの', { size: 26, w: 900, fill: CL.dnaDk }) + text(-270, 230, 'いでんし', { size: 26, w: 900, fill: CL.dnaDk });
  return p;
}
SCENES.push({
  id: 'weather',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const aO = 1 - prog(t, c2 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(text(0, 0, 'よつばの いでんしを もって いても…', { size: 54, w: 900 }), t, c0 + 0.3, 1010, 140);
      a += pop(condCard(t, false, prog(t, mid(0, 0.45), 1.6)), t, c0 + 0.8, 520, 490);
      a += pop(badge('よつばが でない', { fill: C.redUi, size: 42 }), t, mid(1, 0.2), 520, 806);
      a += pop(condCard(t, true, prog(t, mid(1, 0.55), 1.6)), t, mid(1, 0.4), 1400, 490);
      a += pop(badge('よつばが でる', { fill: C.accent, size: 42 }), t, mid(1, 0.8), 1400, 806);
      out += g(a, { o: aO });
    }
    const bO = prog(t, c2 - 0.2, 0.4);
    if (bO > 0) {
      const Y = 440;
      let b = pop(card(460, 400) + g(dnaPic(1.1, 1, t * 0.6), { y: -40 }) + text(0, 146, 'うまれつきの せいしつ', { size: 34, w: 900, fill: CL.dnaDk }), t, c2 + 0.2, 360, Y);
      b += pop(text(0, 0, '＋', { size: 110, w: 900, fill: C.ochre }), t, mid(2, 0.3), 690, Y);
      b += pop(card(460, 400) + g(sunPic(0.9, t), { x: -80, y: -50 }) + g(thermoPic(0.9, 0.62), { x: 100, y: -56 }) + text(0, 146, 'まわりの ようす', { size: 36, w: 900, fill: C.ochre }), t, mid(2, 0.35), 1020, Y);
      b += g(arrow2(1290, Y, 1420, Y, C.ochre, 18), { o: prog(t, mid(2, 0.6), 0.3) });
      b += pop(g(clover(4, 110, { stem: 190 }), { y: -50 }), t, mid(2, 0.65), 1640, Y);
      b += pop(badge('りょうほうが そろう ひつようが あるらしい', { fill: C.accent, size: 46 }), t, mid(2, 0.7), 1010, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 6. 組み合わせは、まだなぞ
SCENES.push({
  id: 'mystery',
  draw(t) {
    const c0 = cue(0), c1 = cue(1);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const Y = 350;
    out += pop(g(dnaPic(0.9, 1, t * 0.6), { y: -20 }) + text(0, 130, 'うまれつき', { size: 34, w: 900, fill: CL.dnaDk }), t, 0.3, 330, Y);
    out += pop(text(0, 0, '＋', { size: 90, w: 900, fill: C.ochre }), t, 0.5, 520, Y);
    out += pop(g(sunPic(0.7, t), { x: -60, y: -30 }) + g(thermoPic(0.7, 0.62), { x: 70, y: -34 }) + text(0, 130, 'まわりの ようす', { size: 34, w: 900, fill: C.ochre }), t, 0.7, 740, Y);
    out += g(arrow2(900, Y, 1000, Y, C.ochre, 16) + arrow2(1340, Y, 1440, Y, C.ochre, 16), { o: prog(t, c0 + 0.4, 0.3) });
    const wob = Math.sin(t * 2.4) * 4;
    out += pop(`<rect x="-130" y="-130" width="260" height="260" rx="40" fill="#fff" stroke="${C.ochre}" stroke-width="10" stroke-dasharray="26 18"/>` + g(text(0, 8, '？', { size: 190, w: 900, fill: C.ochre }), { r: wob, s: 1 + 0.05 * Math.sin(t * 4) }), t, c0 + 0.6, 1170, Y);
    out += pop(g(clover(4, 90, { stem: 160 }), { y: -40 }), t, c0 + 1.0, 1600, Y);
    out += pop(text(0, 0, 'どう くみあわさるの？', { size: 50, w: 900 }), t, c0 + 1.2, 1170, 150);
    out += pop(badge('まだ わかって いない', { fill: C.redUi, size: 60, pad: 50 }), t, c1 + 0.6, 1100, 690);
    out += kidShow('B', t, 250, 850, { s: 0.52, start: c1, n: 0, size: 44 });
    return out;
  },
});

// 7. 5枚、6枚、8枚、63枚
SCENES.push({
  id: 'more',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="${CL.room}"/>` + topBadge();
    const aO = 1 - prog(t, c1 - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(text(0, 0, 'もっと おおい ことも', { size: 58, w: 900 }), t, c0 + 0.2, 1010, 150);
      [[5, 'ごまい', 0.3], [6, 'ろくまい', 0.48], [8, 'はちまい', 0.75]].forEach(([n, s, f], i) => {
        a += pop(card(500, 520) + g(clover(n, n === 8 ? 96 : 108, { stem: 0, col: CL.four }), { y: -50 }) + text(0, 190, s, { size: 60, w: 900, fill: CL.leafDk }), t, mid(0, f) - 0.3, 400 + i * 560, 490);
      });
      out += g(a, { o: aO });
    }
    const bO = prog(t, c1 - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(card(820, 640) + g(manyClover(86, t), { y: -40, r: Math.sin(t * 0.8) * 3 }) + text(0, 266, '63まい', { size: 84, w: 900, fill: CL.red }), t, c1 - 0.1, 500, 480);
      b += pop(badge('ギネス せかいきろく（2024ねん）', { fill: C.ochre, size: 44 }), t, mid(1, 0.55), 1400, 210);
      b += pop(text(0, 0, 'とちぎけんの ひとが そだてた', { size: 40, w: 900, fill: C.muted }), t, mid(1, 0.2), 1400, 300);
      // 手で受粉
      const sw = Math.sin(t * 1.6);
      let p = card(860, 330) + g(flowerPic(0.9), { x: -340, y: -60 }) + g(flowerPic(0.9), { x: -120, y: -60 });
      p += g(`<rect x="-7" y="-10" width="14" height="110" rx="6" fill="#c99a5b" stroke="#8a6a3a" stroke-width="3"/><path d="M -9 -8 Q 0 -44 9 -8 Z" fill="#f6e3a0" stroke="#c9a94a" stroke-width="3"/>`, { x: -230 + sw * 100, y: -84 - Math.abs(Math.cos(t * 1.6)) * 26, r: 160 + sw * 12 });
      p += text(0, -50, 'はの おおい', { size: 36, w: 900, anchor: 'start' }) + text(0, 0, 'クローバーどうしを', { size: 36, w: 900, anchor: 'start' }) + text(0, 50, 'てで じゅふん', { size: 36, w: 900, anchor: 'start', fill: C.accent });
      p += text(0, 112, '2012ねんから', { size: 34, w: 900, anchor: 'start', fill: C.muted });
      b += pop(p, t, c2 + 0.3, 1400, 520);
      b += pop(badge('それまでの きろくは 56まい', { fill: C.blueUi, size: 42 }), t, c3 + 0.3, 1400, 760);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -560, L1 = 'うまれつきと、まわりの ようすの、', L2 = 'りょうほうが そろわないと でないから', sz = Math.min(fit(L1, 1040, 46, 900), fit(L2, 1040, 46, 900));
      let a = pop(card(1300, 190) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, -30, L1, { size: sz, w: 900, anchor: 'start' }) + text(NX + 96, 34, L2, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const Y = 630;
      a += pop(g(dnaPic(0.8, 1, t * 0.6), { y: -20 }) + text(0, 104, 'うまれつき', { size: 36, w: 900, fill: CL.dnaDk }), t, 2.4, 480, Y);
      a += pop(text(0, 0, '＋', { size: 80, w: 900, fill: C.ochre }), t, 2.9, 660, Y);
      a += pop(g(sunPic(0.62, t), { x: -56, y: -28 }) + g(thermoPic(0.62, 0.62), { x: 60, y: -32 }) + text(0, 104, 'まわりの ようす', { size: 36, w: 900, fill: C.ochre }), t, 3.3, 880, Y);
      a += g(arrow2(1060, Y, 1220, Y, C.ochre, 16), { o: prog(t, 4.0, 0.4) });
      a += pop(g(clover(4, 80, { stem: 130 }), { y: -50 }) + text(0, 124, 'よつば', { size: 40, w: 900, fill: CL.leafDk }), t, 4.6, 1400, Y - 10);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const cam = `<rect x="-30" y="-18" width="60" height="42" rx="8" fill="${C.blueUi}"/><rect x="-12" y="-28" width="24" height="14" rx="4" fill="${C.blueUi}"/><circle cx="0" cy="3" r="12" fill="#fff"/><circle cx="0" cy="3" r="6" fill="${C.blueUi}"/>`;
      const items = [
        [g(clover(4, 22, {})), 'はらっぱで、よつばを さがして みよう', C.ink, cue(1)],
        [numDot('3', 0, 0, 1), 'はが なんまいか、ゆびで そっと さわって かぞえる', C.ink, cue(2)],
        [cam, 'みつけたら、しゃしんを とるのも いいね', C.ink, cue(3)],
        [g(warnIcon, { s: 0.62 }), 'こうえんの きまりを まもって、たくさん つまない', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1000, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 140, 320 + i * 120); });
      const PX = 1590, PY = 500;
      // 原っぱでさがす
      const p1 = win(t, cue(1) + 0.3, cue(2) - 0.1, 0.3);
      if (p1 > 0) {
        let p = card(540, 500, { fill: CL.room }) + `<ellipse cx="0" cy="150" rx="230" ry="60" fill="${CL.grass}"/>`;
        for (let i = 0; i < 11; i++) p += g(clover(i === 7 ? 4 : 3, 30, { stem: 50, rot: i === 7 ? 0 : rnd(i, 5) * 120 }), { x: -180 + (i % 4) * 106 + (Math.floor(i / 4) % 2) * 44, y: -130 + Math.floor(i / 4) * 110 });
        const sx = -150 + ((t * 90) % 360), sy = -90 + Math.sin(t * 1.3) * 90;
        p += g(lensIcon(), { x: sx, y: sy, s: 0.62 });
        b += g(p, { x: PX, y: PY, o: p1 });
      }
      // かぞえる
      const p2 = win(t, cue(2) + 0.1, cue(3) - 0.1, 0.3);
      if (p2 > 0) {
        const k = Math.floor(((t - cue(2)) * 1.1) % 4 + 4) % 4, [fx, fy] = leafPos(4, k, 110);
        let p = card(540, 500, { fill: CL.room }) + g(clover(4, 110, { stem: 180 }), { y: -40 });
        for (let i = 0; i <= k; i++) { const [px, py] = leafPos(4, i, 110); p += numDot(i + 1, px, py - 40, 1, C.red); }
        p += `<g transform="translate(${F1(fx + 44)} ${F1(fy - 40 + 50)}) rotate(-40)"><rect x="-20" y="0" width="40" height="150" rx="20" fill="${CH.skin}" stroke="#d9a98a" stroke-width="5"/><rect x="-11" y="6" width="22" height="18" rx="8" fill="#fbeee6"/></g>`;
        b += g(p, { x: PX, y: PY, o: p2 });
      }
      // しゃしん／つまない
      const p3 = prog(t, cue(3) + 0.1, 0.3);
      if (p3 > 0) {
        const fl = win(t, cue(3) + 1.0, cue(3) + 1.5, 0.15);
        let p = card(540, 500, { fill: CL.room }) + g(clover(4, 100, { stem: 170 }), { y: -50 });
        p += `<path d="M -190 -170 L -190 -210 L -150 -210 M 150 -210 L 190 -210 L 190 -170 M 190 110 L 190 150 L 150 150 M -150 150 L -190 150 L -190 110" fill="none" stroke="${C.blueUi}" stroke-width="10" stroke-linecap="round"/>`;
        p += `<rect x="-270" y="-250" width="540" height="500" rx="28" fill="#fff" opacity="${fl * 0.8}"/>`;
        p += g(text(0, 0, 'カシャ', { size: 46, w: 900, fill: C.blueUi }), { x: 150, y: 200, o: win(t, cue(3) + 1.0, cue(4), 0.3) });
        b += g(p, { x: PX, y: PY, o: p3 });
      }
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
    out += g(text(0, 0, 'サイトの「よつばの クローバーは、どうして なかなか みつからないの？」へ ／ 出典は 概要欄に', { size: 28, w: 700, fill: '#d9e6dc' }), { x: 1080, y: 778, o: prog(t, 2.0, 0.5) });
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += kidShow('K', t, 1660, 1040, { s: 0.7, start: 1.2, n: 2, bubble: false });
    const headTop = w => 1060 - KID_HEAD[w][0] * 0.52, face = w => 1060 - KID_HEAD[w][2] * 0.52;
    out += talkBubble(kL, 185, headTop(kL) - 140, 165, headTop(kL) - 12) + talkBubble(kR, 575, face(kR), 372, face(kR));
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
