// みのまわり図鑑 動画「シャボン玉は、どうしてにじ色で、われる前に黒くなるの？」
// 出どころ：everyday-trivia trivia/soap-bubble-colors.md（メモ：ideas/notes/bubble-colors.md）
// 色の約束：入ってくる光＝きいろ、おもてで はね返る光＝あか、うらで はね返る光＝あお、まくの だんめん＝みずいろの おび。
// まくの 色は「あつさ」から決める（うすく なる じゅん：あおみどり → あお → あかむらさき → きいろ → くろ）。くろは 色では なく、うしろが すけて みえる（ぬらない）。

function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - Math.cos(a) * h * 0.6)}" y2="${f1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${f1(x2)} ${f1(y2)} L ${f1(x2 - Math.cos(a - 0.5) * h)} ${f1(y2 - Math.sin(a - 0.5) * h)} L ${f1(x2 - Math.cos(a + 0.5) * h)} ${f1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const f1 = v => (Math.round(v * 10) / 10).toString();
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
const cueF = (k, f) => lerp(cue(k), cueE(k), f);
const bigQ = (size = 170) => text(0, 0, '？', { size, w: 900, fill: C.yellow, extra: `stroke="${C.ink}" stroke-width="8" paint-order="stroke" stroke-linejoin="round"` });
function burst(x, y, str, t, st, { col = C.ink, size = 60, end = 1e9, fill = '#fff' } = {}) {
  const k = back(prog(t, st, 0.4)), o = Math.min(prog(t, st, 0.15), 1 - prog(t, end - 0.3, 0.3));
  if (o <= 0.001) return '';
  const w = tw(str, size, 900) / 2 + 56, h = size * 1.05, n = 18; let d = '';
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 : 1.16; d += (i ? ' L ' : 'M ') + (Math.cos(a) * w * r).toFixed(1) + ' ' + (Math.sin(a) * h * r).toFixed(1); }
  return g(`<path d="${d} Z" fill="${fill}" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>` + ctext(0, 3, str, { size, w: 900, fill: col }), { x, y, s: Math.max(k, 0.001), o });
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 42 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
const mod = (a, n) => ((a % n) + n) % n;
// きまった時刻の あいだを なめらかに つなぐ（keys: [[秒, 値], ...]）
function keyed(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], eio((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
}

// ---------- この動画の絵 ----------
const BC = { mag: '#e04fa8', cyan: '#39c1e6', yel: '#f7d33a', bg: '#2fbfa0', blue: '#3f7fe6', blk: '#33322e', water: '#bfe6f7', waterD: '#6fb4dc', soap: '#f2a65a', lin: '#f2b200', front: '#e8412c', back: '#2f7de1', wall: '#2b3530', wall2: '#35423a' };
// まくの あつさ（0〜2 の めやす）→ 色。0.06 より うすい ところは「くろ」＝ぬらない（うしろが すける）
const STOPS = [[0.06, '#4a4944'], [0.13, '#dcd9cf'], [0.22, BC.yel], [0.38, BC.mag], [0.52, BC.blue], [0.66, BC.bg], [0.8, '#f3e36a'], [0.94, '#ea6fb8'], [1.08, BC.cyan], [1.22, '#b9e46c'], [1.36, '#f08fc0'], [1.5, '#7fd9d0'], [1.7, '#f2b6d6'], [1.9, '#9fe0d8']];
function filmCol(th) {
  if (th < STOPS[0][0]) return null;
  for (let i = 1; i < STOPS.length; i++) if (th < STOPS[i][0]) return mix(STOPS[i - 1][1], STOPS[i][1], (th - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]));
  return STOPS[STOPS.length - 1][1];
}
// シャボン玉。thFn(v, u)：v は 上 0 → 下 1、u は 左 -1 → 右 1 の ばしょの あつさ
function sbubble(id, cx, cy, r, thFn, { rot = 0, n = 30, o = 0.92, cols = 1 } = {}) {
  if (r < 2) return '';
  let s = '';
  const h = 2 * r / n;
  for (let i = 0; i < n; i++) {
    const v = (i + 0.5) / n;
    for (let j = 0; j < cols; j++) {
      const u = cols === 1 ? 0 : (j + 0.5) / cols * 2 - 1, col = filmCol(thFn(v, u));
      if (!col) continue;
      const th = thFn(v, u), a = th < 0.13 ? clamp((th - 0.06) / 0.07) : 1;
      s += `<rect x="${f1(cx - r - 20 + j * (2 * r + 40) / cols)}" y="${f1(cy - r + i * h - 0.5)}" width="${f1((2 * r + 40) / cols + 1)}" height="${f1(h + 1)}" fill="${col}" opacity="${f1(a)}"/>`;
    }
  }
  return `<filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${f1(Math.max(3, r * 0.05))}"/></filter><clipPath id="${id}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}"/></clipPath>` +
    `<g clip-path="url(#${id})" opacity="${o}"><g transform="rotate(${f1(rot)} ${f1(cx)} ${f1(cy)})" filter="url(#${id}f)">${s}</g></g>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="rgba(255,255,255,0.05)" stroke="#eef8ff" stroke-width="${f1(Math.max(3, r * 0.022))}" opacity="0.95"/>` +
    `<path d="M ${f1(cx - r * 0.62)} ${f1(cy - r * 0.38)} A ${f1(r * 0.74)} ${f1(r * 0.74)} 0 0 1 ${f1(cx - r * 0.2)} ${f1(cy - r * 0.7)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.07)}" stroke-linecap="round" opacity="0.85"/>` +
    `<circle cx="${f1(cx + r * 0.5)}" cy="${f1(cy + r * 0.52)}" r="${f1(r * 0.05)}" fill="#fff" opacity="0.7"/>`;
}
// われる ときの しぶき（k: 0→1）
function popDrops(cx, cy, r, k) {
  if (k <= 0 || k >= 1) return '';
  let s = '';
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + 0.2, d = r * (1 + k * 0.6); s += `<ellipse cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d + k * k * 60)}" rx="${f1(9 * (1 - k) + 3)}" ry="${f1(12 * (1 - k) + 3)}" fill="#dff2fb" stroke="${BC.waterD}" stroke-width="3" opacity="${f1(1 - k)}"/>`; }
  return s;
}
// そとの けしき：そら・くらい いけがき（こかげ）・しばふ
function parkBg() {
  let o = `<linearGradient id="pks" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3f0"/><stop offset="1" stop-color="#dff1fa"/></linearGradient><rect width="1920" height="1080" fill="url(#pks)"/>`;
  o += `<rect x="0" y="150" width="1920" height="700" fill="#274233"/>`;
  for (let i = 0; i < 17; i++) o += `<circle cx="${i * 124 - 20}" cy="${f1(160 + rnd(i, 2) * 30)}" r="${f1(84 + rnd(i, 3) * 30)}" fill="#274233"/>`;
  for (let i = 0; i < 40; i++) o += `<ellipse cx="${f1(rnd(i, 5) * 1920)}" cy="${f1(170 + rnd(i, 6) * 560)}" rx="46" ry="26" fill="${i % 2 ? '#2f4f3c' : '#213a2c'}" transform="rotate(${f1(rnd(i, 7) * 60 - 30)} ${f1(rnd(i, 5) * 1920)} ${f1(170 + rnd(i, 6) * 560)})"/>`;
  o += `<path d="M 0 800 Q 480 760 960 796 T 1920 780 L 1920 1080 L 0 1080 Z" fill="#8fcf7f"/><path d="M 0 880 Q 600 840 1200 884 T 1920 868 L 1920 1080 L 0 1080 Z" fill="#7cc26c"/>`;
  return o;
}
// せっけんみずの コップと ストロー
function soapCup(s = 1) {
  return `<g transform="scale(${s})"><rect x="34" y="-250" width="16" height="250" rx="8" fill="#f08c9a" transform="rotate(16 42 -20)"/>
    <path d="M -90 -150 L 90 -150 L 72 60 Q 70 76 54 76 L -54 76 Q -70 76 -72 60 Z" fill="#eaf6fc" fill-opacity="0.55" stroke="#8fb3c6" stroke-width="8" stroke-linejoin="round"/>
    <path d="M -80 -40 L 80 -40 L 70 58 Q 69 68 56 68 L -56 68 Q -69 68 -70 58 Z" fill="#d4eefb" opacity="0.8"/>
    <path d="M -66 -120 L -54 40" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity="0.9"/></g>`;
}
// まくの だんめん（よこむきの おび）。x は まんなか、yT は おもての 面、th は あつさ
function slab(cx, yT, w, th, { mol = true } = {}) {
  let o = `<rect x="${f1(cx - w / 2)}" y="${f1(yT)}" width="${w}" height="${f1(th)}" fill="${BC.water}"/>`;
  o += `<line x1="${f1(cx - w / 2)}" y1="${f1(yT)}" x2="${f1(cx + w / 2)}" y2="${f1(yT)}" stroke="${BC.waterD}" stroke-width="5"/><line x1="${f1(cx - w / 2)}" y1="${f1(yT + th)}" x2="${f1(cx + w / 2)}" y2="${f1(yT + th)}" stroke="${BC.waterD}" stroke-width="5"/>`;
  if (mol) {
    const n = Math.floor(w / 34);
    for (let i = 0; i < n; i++) {
      const x = cx - w / 2 + 17 + i * (w - 34) / (n - 1);
      o += `<line x1="${f1(x)}" y1="${f1(yT - 4)}" x2="${f1(x)}" y2="${f1(yT - 26)}" stroke="${BC.soap}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(yT)}" r="9" fill="${BC.soap}"/>`;
      o += `<line x1="${f1(x)}" y1="${f1(yT + th + 4)}" x2="${f1(x)}" y2="${f1(yT + th + 26)}" stroke="${BC.soap}" stroke-width="5" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(yT + th)}" r="9" fill="${BC.soap}"/>`;
    }
  }
  return o;
}
// なみ（x0〜x1、まんなか cy、たかさ A、なみの ながさ lam、ずれ ph）
function wave(x0, x1, cy, A, lam, ph, col, w = 10) {
  let d = '';
  for (let x = x0; x <= x1; x += 6) d += (x === x0 ? 'M ' : ' L ') + x + ' ' + f1(cy - A * Math.sin((x - x0) / lam * Math.PI * 2 + ph));
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const colDot = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${f1(r * 1.5)}" fill="${col}" opacity="0.3" filter="url(#soft)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.25)}" fill="#fff" opacity="0.7"/>`;
const OPTS = [['①', 'まくで はねかえった ひかりが かさなる'], ['②', 'せっけんみずに いろが まざって いる'], ['③', 'そらの にじが うつって いる']];

// 1. つかみ：すきとおった せっけんみず → にじいろ → てっぺんが くろく → パチン
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4), BX = 740, BY = 440, R = 240;
    let out = parkBg();
    // コップ
    out += pop(soapCup(1.1), t, 0.3, 250, 720);
    out += lab(330, 250, 'すきとおった せっけんみず', win(t, c0 + 0.6, c1 - 0.2, 0.3), { size: 44, col: C.blueUi });
    // シャボン玉
    const gk = eo(prog(t, c1 - 0.2, 1.8)), tp = cueE(3) + 0.5, alive = t < tp;
    const top = keyed(t, [[c1, 0.95], [c3 - 0.3, 0.42], [cueE(3) - 0.6, -0.5]]);
    if (gk > 0 && alive) {
      const r = R * gk, cx = lerp(330, BX, gk), cy = lerp(440, BY, gk) + Math.sin(t * 1.3) * 8;
      out += sbubble('hk', cx, cy, r, (v, u) => top + (1.15 - top) * v + Math.sin(v * 8 + t * 1.6 + u * 2) * 0.07, { rot: Math.sin(t * 0.7) * 10, cols: 4 });
      out += tag(cx + 40, cy - r + 36, 1060, 170, 'てっぺんが くろく…', prog(t, cueF(3, 0.5), 0.3), { size: 46, col: C.ink });
    }
    out += popDrops(BX, BY, R, prog(t, tp, 0.6));
    out += burst(BX, BY, 'パチン！', t, tp, { col: C.redUi, size: 70, end: c4 + 0.4 });
    // こどもたち
    out += kidShow('B', t, 1500, 846, { s: 0.5, start: 0.2, n: 0, look: [-8, -4] });
    out += kidShow('S', t, 1710, 846, { s: 0.5, start: 0.4, n: 1, look: [-8, -4], bubble: false });
    out += pop(bigQ(190), t, c4 + 0.5, 740, 400);
    out += lab(740, 600, 'どうして こんな いろに みえる？', prog(t, c4 + 0.9, 0.3), { size: 52, col: C.redUi });
    out += topBadge();
    // 題名
    const tt0 = cueE(4) + 0.6, tk = prog(t, tt0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, tt0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">シャボン玉は、どうして <tspan fill="${BC.mag}">に</tspan><tspan fill="${BC.cyan}">じ</tspan><tspan fill="#e0a800">色</tspan>で、</text>`, { x: 960, y: 320, o: prog(t, tt0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">われる 前に <tspan fill="#000">黒く</tspan> なるの？</text>`, { x: 960, y: 480, o: prog(t, tt0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, tt0 + 1.1, 0.6))) });
      out += pop(`<circle r="124" fill="${BC.wall}"/>` + sbubble('hkt', 0, 0, 104, v => -0.22 + 1.2 * v, { rot: -8 }), t, tt0 + 1.6, 960, 700);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    const q = 'にじいろは、どこから くると おもう？';
    out += pop(text(0, 0, q, { size: fit(q, 1240, 72, 900), w: 900 }), t, 0.3, 820, 200);
    const cur = curLine(), osz = Math.min(...OPTS.map(([, s]) => fit(s, 1040, 54)));
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-76" width="1260" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 132) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 380 + i * 160);
    });
    const ab = `<rect x="-130" y="-130" width="260" height="260" rx="26" fill="${BC.wall}" filter="url(#shadow)"/>` + sbubble('gs', 0, -16, 92, (v, u) => 0.3 + 0.9 * v + Math.sin(v * 7 + t * 1.2 + u * 2) * 0.06, { rot: Math.sin(t * 0.6) * 8, cols: 3 }) + ctext(0, 100, '？', { size: 50, w: 900, fill: C.yellow });
    out += pop(ab, t, cue(0) + 0.6, 1690, 330);
    out += kidShow('S', t, 1770, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 700, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. まくは すきとおった せっけんみず。ひかりは おもてと うらで 2かい はねかえる
SCENES.push({
  id: 'film',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // ひだり：シャボン玉と ルーペ
    out += pop(`<circle r="196" fill="${BC.wall}"/>` + sbubble('fm', 0, 0, 160, (v, u) => 0.35 + 0.9 * v + Math.sin(v * 7 + t * 1.1 + u * 2) * 0.06, { rot: Math.sin(t * 0.6) * 8, cols: 3 }), t, 0.2, 300, 420);
    const zk = prog(t, c0 + 0.5, 0.5);
    out += g(`<circle cx="452" cy="372" r="34" fill="none" stroke="${C.blueUi}" stroke-width="8"/><path d="M 470 344 L 640 200 M 474 400 L 640 780" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="14 12"/>`, { o: zk });
    out += lab(300, 680, 'まくを おおきく みると', zk, { size: 40, col: C.blueUi });
    // みぎ：だんめん
    const PX = 1230, PW = 1180, YT = 440, TH = 130;
    if (zk > 0) {
      let p = `<rect x="${PX - PW / 2}" y="170" width="${PW}" height="640" rx="28" fill="#fff" filter="url(#shadow)"/>`;
      p += `<clipPath id="fmc"><rect x="${PX - PW / 2}" y="170" width="${PW}" height="640" rx="28"/></clipPath><g clip-path="url(#fmc)">` + slab(PX, YT, PW, TH) + `</g>`;
      p += text(PX - PW / 2 + 40, 215, 'そとがわ', { size: 36, w: 900, fill: C.muted, anchor: 'start' }) + text(PX - PW / 2 + 40, 768, 'うちがわ', { size: 36, w: 900, fill: C.muted, anchor: 'start' });
      p += tag(PX - 420, YT + TH / 2, PX - 420, 660, 'とても うすい みず', prog(t, c0 + 1.4, 0.3), { size: 40, col: C.blueUi });
      p += tag(PX - 122, YT + TH + 20, PX - 40, 720, 'せっけん', prog(t, cueF(0, 0.4), 0.3) * (1 - prog(t, c1 - 0.3, 0.3)), { size: 40, col: '#c9772a' });
      p += lab(PX + 330, 300, 'いろは ついて いない', prog(t, cueF(0, 0.72), 0.3) * (1 - prog(t, c1 - 0.3, 0.3)), { size: 44, col: C.redUi });
      // ひかり
      const A = [PX - 330, 196], H1 = [PX - 110, YT], Bk = [PX - 50, YT + TH], H2 = [PX + 10, YT], R1 = [PX + 110, 196], R2 = [PX + 230, 196];
      const seg = (P, Q, k, col, w = 12) => k <= 0 ? '' : (k < 1 ? `<line x1="${P[0]}" y1="${P[1]}" x2="${f1(lerp(P[0], Q[0], k))}" y2="${f1(lerp(P[1], Q[1], k))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` : arrow2(P[0], P[1], Q[0], Q[1], col, w));
      const line = (P, Q, k, col, w = 12) => k <= 0 ? '' : `<line x1="${P[0]}" y1="${P[1]}" x2="${f1(lerp(P[0], Q[0], k))}" y2="${f1(lerp(P[1], Q[1], k))}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
      const k1 = prog(t, c1 + 0.2, 0.8), k2 = prog(t, c1 + 1.0, 0.8), k3 = prog(t, cueF(1, 0.45), 0.5), k4 = prog(t, cueF(1, 0.45) + 0.5, 0.5), k5 = prog(t, cueF(1, 0.45) + 1.0, 0.8);
      const hl = t > c2 ? 0.5 + 0.5 * Math.sin((t - c2) * 6) : 0;
      p += seg(A, H1, k1, BC.lin, 14) + seg(H1, R1, k2, BC.front);
      p += line(H1, Bk, k3, BC.back, 12 + hl * 8) + line(Bk, H2, k4, BC.back, 12 + hl * 8) + seg(H2, R2, k5, BC.back);
      p += lab(PX - 400, 300, 'ひかり', prog(t, c1 + 0.3, 0.3), { size: 40, col: '#b98600' });
      p += tag(R1[0] - 50, 318, PX + 20, 250, '① おもてで はねかえる', prog(t, c1 + 1.6, 0.3) * (1 - prog(t, cueF(1, 0.45) + 1.4, 0.3)), { size: 38, col: BC.front });
      p += tag(Bk[0], Bk[1] + 6, PX + 330, 668, '② うらで はねかえる', prog(t, cueF(1, 0.45) + 0.6, 0.3), { size: 38, col: BC.back });
      p += tag(R1[0] - 50, 318, PX + 420, 250, '① おもて', prog(t, cueF(1, 0.45) + 1.6, 0.3), { size: 38, col: BC.front });
      p += tag(Bk[0] - 34, YT + TH / 2 + 10, PX + 200, 758, 'いって かえる ぶん とおまわり', prog(t, c2 + 0.6, 0.3), { size: 38, col: BC.back });
      out += g(p, { o: zk });
    }
    return out;
  },
});

// 4. ひかりは なみ。やまと やまで つよく、やまと たにで きえる
SCENES.push({
  id: 'waves',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), X0 = 480, X1 = 1440, LAM = 240, A = 46;
    let out = paperBg() + topBadge();
    // A ひかりは なみ
    const aO = win(t, c0 - 0.1, c1 - 0.2, 0.3);
    if (aO > 0) {
      let a = wave(X0, X0 + (X1 - X0) * eo(prog(t, c0, 1.2)), 440, 70, LAM, 0, BC.lin, 14);
      a += lab(960, 220, 'ひかりは なみ', 1, { size: 60, col: '#b98600' });
      a += tag(X0 + LAM * 0.25, 440 - 70, 420, 300, 'やま', prog(t, c0 + 1.0, 0.3), { size: 44, col: C.redUi });
      a += tag(X0 + LAM * 0.75, 440 + 70, 560, 620, 'たに', prog(t, c0 + 1.3, 0.3), { size: 44, col: C.blueUi });
      out += g(a, { o: aO });
    }
    // B 2つの なみを かさねる
    const bO = prog(t, c1 - 0.1, 0.4);
    if (bO > 0) {
      const sh = eio(prog(t, c2 + 0.3, 1.6)) * Math.PI, amp = 2 * A * Math.cos(sh / 2), strong = 1 - prog(t, c2 + 0.2, 0.4), gone = prog(t, c2 + 1.6, 0.4);
      const Y1 = 270, Y2 = 410, Y3 = 660;
      let b = text(430, Y1, 'おもての ひかり', { size: 40, w: 900, fill: BC.front, anchor: 'end' }) + text(430, Y2, 'うらの ひかり', { size: 40, w: 900, fill: BC.back, anchor: 'end' }) + text(430, Y3, 'かさなると', { size: 40, w: 900, fill: C.ink, anchor: 'end' });
      // やまの いちを しめす たての てんせん
      for (let i = 0; i < 4; i++) { const x = X0 + LAM * (0.25 + i); b += `<line x1="${x}" y1="${Y1 - 70}" x2="${x}" y2="${Y3 + 100}" stroke="${C.line}" stroke-width="4" stroke-dasharray="10 12"/>`; }
      b += wave(X0, X1, Y1, A, LAM, 0, BC.front) + wave(X0, X1, Y2, A, LAM, sh, BC.back);
      const sk = prog(t, c1 + 1.2, 0.8);
      b += g(`<line x1="${X0}" y1="${Y3}" x2="${X1}" y2="${Y3}" stroke="${C.line}" stroke-width="4"/>` + wave(X0, X1, Y3, amp * eo(sk), LAM, sh / 2, mix('#f2a000', '#9a968a', prog(t, c2 + 0.3, 1.6)), 16), { o: sk });
      b += g(`<text x="960" y="${(Y2 + Y3) / 2 - 22}" font-size="56" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="${C.muted}">＋</text>`, { o: sk });
      b += lab(1660, Y1 + 70, 'やまと やまが そろう', prog(t, c1 + 0.8, 0.3) * strong, { size: 36, col: C.redUi });
      b += pop(badge('つよく なる', { fill: '#e08a00', size: 52, pad: 40 }), t, cueF(1, 0.6), 1660, Y3, { end: c2 + 0.5 });
      b += lab(1660, Y1 + 70, 'やまと たにが かさなる', prog(t, c2 + 1.2, 0.3), { size: 36, col: C.blueUi });
      b += pop(badge('きえる', { fill: C.muted, size: 52, pad: 40 }), t, c2 + 2.0, 1180, Y3 - 100);
      out += g(b, { o: bO });
      out += kidShow('K', t, 1700, 846, { s: 0.55, start: c2 + 2.2, n: 0 });
    }
    return out;
  },
});

// 5. どの いろが つよく なるかは、まくの あつさで きまる → にじの もよう
SCENES.push({
  id: 'thick',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    // A あつさと いろ
    const aO = win(t, c0 - 0.1, c1 - 0.2, 0.3);
    if (aO > 0) {
      let a = lab(960, 190, 'まくの あつさで、いろが きまる', prog(t, cueF(0, 0.55), 0.3), { size: 52, col: C.blueUi });
      [[440, 150, 'あつい', BC.mag], [960, 96, 'ちゅうくらい', BC.cyan], [1480, 60, 'うすい', '#f2a23a']].forEach(([x, th, s, col], i) => {
        const st = c0 + 0.4 + i * 0.7;
        let q = slab(0, 620 - th, 340, th);
        q += `<path d="M 210 ${620 - th} L 210 620 M 196 ${620 - th + 14} L 210 ${620 - th} L 224 ${620 - th + 14} M 196 606 L 210 620 L 224 606" stroke="${C.ink}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        q += ctext(0, 716, s, { size: 44, w: 900 });
        q += pop(colDot(0, 0, 70, col), t, st + 0.6, 0, 380);
        a += pop(q, t, st, x, 0);
      });
      out += g(a, { o: aO });
    }
    // B あかが きえると あおみどり
    const bO = win(t, c1 - 0.1, c2 - 0.2, 0.3);
    if (bO > 0) {
      const xk = prog(t, cueF(1, 0.3), 0.4), rk = prog(t, cueF(1, 0.62), 0.5);
      let b = g(card(1500, 520), { x: 960, y: 470 });
      b += ctext(480, 290, 'いろんな いろの ひかり', { size: 40, w: 900, fill: C.muted });
      [[C.red, 'あか'], ['#3cc35a', 'みどり'], ['#2f86ff', 'あお']].forEach(([col, s], i) => {
        const y = 390 + i * 110;
        b += g(colDot(360, y, 38, col), { o: i === 0 ? 1 - xk * 0.75 : 1 }) + text(430, y + 2, s, { size: 42, w: 900, anchor: 'start' });
        if (i === 0) b += g(batsu(34), { x: 360, y, o: xk, s: lerp(1.5, 1, eo(xk)) });
      });
      b += lab(800, 390, 'あかが きえる あつさ', xk, { size: 38, col: C.redUi });
      b += g(arrow2(700, 500, 1000, 500, C.ink, 14), { o: rk });
      b += g(colDot(1240, 470, 110, BC.bg), { o: rk, x: 0, y: 0 }) + g(ctext(1240, 650, 'あおみどりに みえる', { size: 48, w: 900, fill: '#178f76' }), { o: rk });
      out += g(b, { o: bO });
    }
    // C ばしょごとに あつさが ちがう → にじの もよう
    const cO = prog(t, c2 - 0.1, 0.4);
    if (cO > 0) {
      let c = `<rect x="330" y="140" width="700" height="680" rx="32" fill="${BC.wall}"/>`;
      c += sbubble('th', 680, 480, 290, (v, u) => 0.5 + 0.75 * v + Math.sin(v * 6 + u * 2.6 + t * 0.9) * 0.2 + Math.sin(u * 4 - t * 0.6) * 0.08, { rot: Math.sin(t * 0.5) * 6 + 14, cols: 6 });
      c += tag(600, 330, 1380, 290, 'ここは うすい', prog(t, c2 + 0.8, 0.3), { size: 44 });
      c += tag(760, 660, 1380, 440, 'ここは あつい', prog(t, c2 + 1.5, 0.3), { size: 44 });
      c += pop(badge('だから にじの もよう', { fill: C.accent, size: 50, pad: 40 }), t, cueF(2, 0.6), 1440, 640);
      out += g(c, { o: cO });
    }
    return out;
  },
});

// 6. みずが したへ ながれて、てっぺんから うすく なる → いろが うえから いれかわる
const SEQ = [['あおみどり', BC.bg, 0.66], ['あお', BC.blue, 0.52], ['あかむらさき', BC.mag, 0.38], ['きいろ', BC.yel, 0.22], ['くろ', BC.blk, -0.3]];
SCENES.push({
  id: 'drain',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), BX = 640, BY = 480, R = 290;
    let out = paperBg();
    out += `<rect x="290" y="140" width="700" height="680" rx="32" fill="${BC.wall}"/>`;
    const top = keyed(t, [[c1, 0.92], [c3, 0.74], [c3 + 0.9, 0.66], [c3 + 1.9, 0.52], [c3 + 2.9, 0.38], [c3 + 3.9, 0.22], [c3 + 5.2, -0.3]]);
    const wob = 1 - prog(t, c1, 2.0) * 0.6;
    out += sbubble('dr', BX, BY, R, (v, u) => top + (1.0 - top) * v + Math.sin(v * 7 + u * 2.4 + t * 1.5) * 0.07 * wob, { rot: Math.sin(t * 0.6) * 5 * wob, cols: 5 });
    out += pop(bigQ(170), t, c0 + 0.5, 1380, 500, { end: c1 });
    out += lab(1380, 300, 'いろが うごく？', win(t, c0 + 0.8, c1 - 0.1, 0.3), { size: 50, col: C.redUi });
    // したへ ながれる しずく
    const fk = prog(t, c1 + 0.2, 0.5);
    if (fk > 0) for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < 5; i++) {
      const f = mod(t * 0.22 + i / 5, 1), a = (0.08 + f * 0.84) * Math.PI;
      const x = BX + sd * (R + 4) * Math.sin(a), y = BY - (R + 4) * Math.cos(a);
      out += g(`<path d="M 0 -16 Q 13 2 0 12 Q -13 2 0 -16 Z" fill="#dff2fb" stroke="${BC.waterD}" stroke-width="4"/>`, { x, y, r: -sd * (a * 180 / Math.PI - 90) + (sd > 0 ? 0 : 0), o: fk * Math.sin(f * Math.PI) });
    }
    out += g(arrow2(1040, 300, 1040, 660, BC.waterD, 16), { o: win(t, c1 + 0.6, c3 - 0.2, 0.3) });
    out += lab(1150, 240, 'した へ', win(t, c1 + 0.8, c3 - 0.2, 0.3), { size: 44, col: C.blueUi });
    // まくを よこから みた かたち
    const wO = win(t, c2 - 0.2, c3 - 0.2, 0.3);
    if (wO > 0) {
      const k = eio(prog(t, c2 + 0.4, 2.4)), wT = lerp(70, 12, k), wB = lerp(70, 124, k), X = 1480;
      let w = `<path d="M ${f1(X - wT / 2)} 250 L ${f1(X + wT / 2)} 250 L ${f1(X + wB / 2)} 700 L ${f1(X - wB / 2)} 700 Z" fill="${BC.water}" stroke="${BC.waterD}" stroke-width="6" stroke-linejoin="round"/>`;
      w += lab(X, 180, 'まくを よこから みると', 1, { size: 38, col: C.blueUi });
      w += tag(X + wT / 2 + 4, 290, X + 200, 330, 'うすい', prog(t, c2 + 1.6, 0.3), { size: 44, col: C.redUi });
      w += tag(X + wB / 2, 660, X + 200, 620, 'あつい', prog(t, c2 + 2.2, 0.3), { size: 44, col: C.blueUi });
      out += g(w, { o: wO });
    }
    // うすく なる じゅん
    const sO = prog(t, c3 - 0.1, 0.4);
    if (sO > 0) {
      let s = lab(1440, 180, 'うすく なると…', 1, { size: 44, col: C.blueUi });
      SEQ.forEach(([name, col], i) => {
        const st = c3 + 0.5 + i * 1.0, now = top <= SEQ[i][2] + 0.07 && (i === SEQ.length - 1 || top > SEQ[i + 1][2] + 0.07);
        s += pop((now ? `<rect x="-250" y="-48" width="500" height="96" rx="48" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + `<rect x="-230" y="-40" width="460" height="80" rx="40" fill="#fff" filter="url(#shadow)"/>` +
          `<circle cx="-180" cy="0" r="28" fill="${col}"/>` + text(-130, 2, name, { size: 42, w: 900, anchor: 'start' }), t, st, 1440, 290 + i * 108);
        if (i) s += g(`<path d="M 1440 ${290 + i * 108 - 62} l -12 -12 m 12 12 l 12 -12" stroke="${C.muted}" stroke-width="6" fill="none" stroke-linecap="round"/>`, { o: prog(t, st, 0.3) });
      });
      out += g(s, { o: sO });
      out += tag(BX, BY - R + 30, 1100, 190, 'てっぺん', prog(t, c3 + 0.3, 0.3), { size: 40 });
    }
    return out + topBadge();
  },
});

// 7. うんと うすいと、どの いろも うちけしあう → ひかりが はねかえらず、うしろが すけて くろく みえる
SCENES.push({
  id: 'black',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c5 = cue(5), X0 = 470, X1 = 1330, LAM = 215, A = 40;
    let out = '';
    const aO = 1 - prog(t, c3 - 0.5, 0.5);
    if (aO > 0) {
      const Y1 = 260, Y2 = 400, Y3 = 580;
      const flip = eio(prog(t, cueF(0, 0.5), 1.0)), thin = eio(prog(t, c1 + 0.4, 2.6));
      const ph2 = lerp(Math.PI * 1.3, 0.12, thin), sum = prog(t, cueF(1, 0.62), 0.6);
      let a = paperBg();
      a += text(430, Y1, 'おもての ひかり', { size: 40, w: 900, fill: BC.front, anchor: 'end' }) + text(430, Y2, 'うらの ひかり', { size: 40, w: 900, fill: BC.back, anchor: 'end' });
      for (let i = 0; i < 4; i++) { const x = X0 + LAM * (0.25 + i); a += `<line x1="${x}" y1="${Y1 - 64}" x2="${x}" y2="${sum > 0 ? Y3 + 60 : Y2 + 64}" stroke="${C.line}" stroke-width="4" stroke-dasharray="10 12"/>`; }
      a += wave(X0, X1, Y1, A * (1 - 2 * flip), LAM, 0, BC.front) + wave(X0, X1, Y2, A, LAM, ph2, BC.back);
      a += pop(badge('ひっくりかえる', { fill: BC.front, size: 40 }), t, cueF(0, 0.5), 900, Y1 - 96);
      a += lab(900, Y2 + 86, 'そのまま', win(t, cueF(0, 0.5) + 1.0, c1 + 0.2, 0.3), { size: 38, col: BC.back });
      // まくが うすく なる
      const sO = prog(t, c1 - 0.1, 0.4);
      if (sO > 0) {
        const th = lerp(120, 10, thin), SX = 1620;
        let s = `<rect x="${SX - 190}" y="170" width="380" height="400" rx="24" fill="#fff" filter="url(#shadow)"/>` + slab(SX, 370 - th / 2, 300, th, { mol: false });
        s += `<path d="M ${SX - 40} ${f1(370 - th / 2)} L ${SX} ${f1(370 + th / 2)} L ${SX + 40} ${f1(370 - th / 2)}" fill="none" stroke="${BC.back}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`;
        s += ctext(SX, 220, 'まく', { size: 38, w: 900, fill: C.blueUi });
        s += ctext(SX, 520, thin < 0.9 ? 'うすく なると…' : 'とおまわり ほぼ なし', { size: 34, w: 900, fill: thin < 0.9 ? C.muted : BC.back });
        a += g(s, { o: sO });
      }
      // かさなると きえる
      if (sum > 0) {
        const amp = Math.abs(2 * A * Math.cos((ph2 + Math.PI) / 2));
        a += g(text(430, Y3, 'かさなると', { size: 40, w: 900, fill: C.ink, anchor: 'end' }) + `<line x1="${X0}" y1="${Y3}" x2="${X1}" y2="${Y3}" stroke="${C.line}" stroke-width="4"/>` + wave(X0, X1, Y3, amp, LAM, (ph2 + Math.PI) / 2, '#9a968a', 14), { o: sum });
        a += lab(1620, 640, 'やまと たに', prog(t, cueE(1) - 0.6, 0.3), { size: 40, col: C.blueUi });
      }
      // どの いろも きえる
      const dk = prog(t, c2 + 0.2, 0.4);
      if (dk > 0) {
        let d = '';
        [[C.red, 'あか'], [BC.yel, 'きいろ'], ['#3cc35a', 'みどり'], ['#2f86ff', 'あお']].forEach(([col, s], i) => {
          const x = 560 + i * 230, st = cueF(2, 0.3) + i * 0.35, xk = prog(t, st, 0.3);
          d += g(colDot(x, 730, 36, col), { o: 1 - xk * 0.75 }) + g(batsu(30), { x, y: 730, o: xk, s: lerp(1.5, 1, eo(xk)) });
        });
        d += pop(badge('どの いろも きえる', { fill: C.ink, size: 44, pad: 36 }), t, cueF(2, 0.3) + 1.5, 1570, 730);
        a += g(d, { o: dk });
      }
      out += g(a + topBadge(), { o: aO });
    }
    // そとで：てっぺんが すけて くろく みえる
    const bO = prog(t, c3 - 0.5, 0.5);
    if (bO > 0) {
      const BX = 700, BY = 450, R = 290, tp = cueE(5) + 0.7;
      const top = keyed(t, [[c3, -0.05], [c5, -0.32], [tp, -0.6]]);
      let b = parkBg();
      if (t < tp) {
        b += sbubble('bk', BX, BY + Math.sin(t * 1.2) * 6, R, (v, u) => top + (1.0 - top) * v + Math.sin(v * 7 + u * 2.2 + t * 1.2) * 0.05, { rot: Math.sin(t * 0.6) * 4, cols: 4 });
        b += tag(BX - 60, BY - R + 50, 240, 250, 'はねかえらない', prog(t, c3 + 0.6, 0.3) * (1 - prog(t, c5 - 0.3, 0.3)), { size: 42, col: C.ink });
        b += tag(BX + 70, BY - R + 76, 1340, 190, 'うしろが すけて みえる', prog(t, cueF(3, 0.5), 0.3) * (1 - prog(t, c5 - 0.3, 0.3)), { size: 42, col: C.redUi });
        b += tag(BX - 150, BY + 150, 240, 670, 'いろの ある ところ', prog(t, cueF(3, 0.5) + 0.6, 0.3) * (1 - prog(t, c5 - 0.3, 0.3)), { size: 38, col: C.blueUi });
        b += pop(badge('くろく みえたら、もうすぐ パチン', { fill: C.redUi, size: 46, pad: 38 }), t, c5 + 0.6, 1400, 300, { end: tp });
      }
      b += popDrops(BX, BY, R, prog(t, tp, 0.6)) + burst(BX, BY, 'パチン！', t, tp, { col: C.redUi, size: 76 });
      b += kidShow('S', t, 1720, 846, { s: 0.52, start: c3 + 0.4, n: 0, look: [-8, -6] });
      out += g(b + topBadge(), { o: bO });
    }
    return out;
  },
});

// 8. おなじ しくみの いろ：みずたまりの あぶら
SCENES.push({
  id: 'others',
  draw(t) {
    const c0 = cue(0);
    let out = `<rect width="1920" height="1080" fill="#8a9298"/>`;
    for (let i = 0; i < 60; i++) out += `<circle cx="${f1(rnd(i, 21) * 1920)}" cy="${f1(rnd(i, 22) * 860)}" r="${f1(3 + rnd(i, 23) * 4)}" fill="${i % 2 ? '#7b8389' : '#99a1a6'}"/>`;
    // みずたまり
    out += `<path d="M 420 520 Q 380 380 620 360 Q 860 300 1100 350 Q 1420 360 1480 500 Q 1540 660 1240 700 Q 900 760 640 700 Q 440 660 420 520 Z" fill="#4f6f86"/>`;
    out += `<path d="M 470 520 Q 450 420 640 400 Q 860 350 1080 392 Q 1380 400 1430 510 Q 1470 620 1220 656 Q 900 706 660 660 Q 480 620 470 520 Z" fill="#6f93ad"/>`;
    // あぶらの まく（にじいろの わ）
    const ok = prog(t, c0 + 0.3, 0.8);
    if (ok > 0) {
      let o = '';
      [[BC.mag, 1], ['#f3e36a', 0.84], [BC.bg, 0.68], [BC.cyan, 0.52], [BC.mag, 0.36], [BC.yel, 0.2]].forEach(([col, k], i) => {
        const w = 1 + Math.sin(t * 1.2 + i) * 0.03;
        o += `<ellipse cx="${f1(940 + Math.sin(t * 0.8 + i) * 6)}" cy="530" rx="${f1(330 * k * w * eo(ok))}" ry="${f1(128 * k * eo(ok))}" fill="${col}" opacity="0.8"/>`;
      });
      out += `<g filter="url(#soft)">${o}</g>`;
    }
    out += lab(960, 200, 'みずたまりに うかんだ あぶら', prog(t, c0 + 0.4, 0.3), { size: 50, col: C.ink });
    out += pop(badge('シャボンだまと おなじ しくみ', { fill: C.accent, size: 48, pad: 40 }), t, cueF(0, 0.6), 960, 790);
    return out + topBadge();
  },
});

// 9. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -530, s0 = OPTS[0][1], sz = fit(s0, 1000, 60, 900);
      let a = pop(card(1240, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 78, 2, s0, { size: sz, w: 900, anchor: 'start' }), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['おもてと うらで はねかえる', BC.front], ['2つの ひかりが かさなる', BC.back], ['あつさで いろが かわる', C.accent]], t, 960, 660, { start: 2.4, step: 0.8, size: 38, gap: 26 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4), c5 = cue(5), c5b = cueF(5, 0.55);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 170);
      const items = [
        [okIcon(), 'くろっぽい かべや こかげの まえで ふく', C.ink, c1],
        [okIcon(), 'いろは てっぺんから？ くろく なると われる？', C.ink, c2],
        [okIcon(), 'そっと いきを ふきかけると、にじが ながれる', C.ink, c3],
        [warnIcon(0.5), 'せっけんみずは、くちや めに いれない', C.red, c4],
        [warnIcon(0.5), 'ストローは、すわずに ふく', C.red, c5],
        [warnIcon(0.5), 'ひとの かおに むけて ふかない', C.red, c5b],
      ];
      const isz = Math.min(...items.map(it => fit(it[1], 1010, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 290 + i * 92); });
      let p = card(600, 600, { fill: '#fff' });
      const clip = (id, inner, bg = BC.wall) => `<clipPath id="${id}"><rect x="-270" y="-270" width="540" height="430" rx="20"/></clipPath><g clip-path="url(#${id})"><rect x="-270" y="-270" width="540" height="430" fill="${bg}"/>${inner}</g>`;
      const cap = (s, col = C.ink) => ctext(0, 212, s, { size: fit(s, 520, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) p += g(clip('lk1', sbubble('lb1', 0, -56 + Math.sin(t * 1.3) * 8, 150, (v, u) => 0.4 + 0.8 * v + Math.sin(v * 7 + u * 2 + t * 1.2) * 0.06, { cols: 3 })) + cap('くろっぽい かべの まえで'), { o: p1 });
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const top = keyed(t, [[c2, 0.6], [c3 - 0.6, -0.35]]);
        p += g(clip('lk2', sbubble('lb2', 0, -56, 150, v => top + (1.0 - top) * v) + `<path d="M 150 -230 L 60 -200" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M 60 -200 l 26 -22 m -26 22 l 30 8" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none"/>`) + cap('てっぺんを よく みる'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) {
        let q = sbubble('lb3', 60, -56, 140, (v, u) => 0.5 + 0.7 * v + Math.sin(v * 5 + u * 3 - t * 4) * 0.2, { rot: 20, cols: 6 });
        for (let i = 0; i < 3; i++) { const k = mod(t * 0.9 + i / 3, 1); q += `<path d="M ${f1(-250 + k * 120)} ${-110 + i * 54} q 20 -12 40 0 t 40 0" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${f1(Math.sin(k * Math.PI))}"/>`; }
        p += g(clip('lk3', q) + cap('そっと ふう〜っと'), { o: p3 });
      }
      const p4 = win(t, c4 - 0.1, c5 - 0.1, 0.3);
      if (p4 > 0) p += g(clip('lk4', g(soapCup(1.0), { x: -60, y: 20 }) + g(batsu(50), { x: 150, y: -60 }), '#eaf4f8') + cap('くちや めに いれない', C.red), { o: p4 });
      const p5 = prog(t, c5 - 0.1, 0.3);
      if (p5 > 0) {
        const b2 = prog(t, c5b - 0.1, 0.3);
        // ストロー：ふく（そとむきの やじるし）
        let q = g(`<rect x="-150" y="-12" width="250" height="24" rx="12" fill="#f08c9a"/>` + arrow2(120, 0, 220, 0, C.accent, 12) + ctext(-20, -52, 'ふく', { size: 44, w: 900, fill: C.accent }), { x: -30, y: -150, o: 1 - b2 });
        q += g(`<rect x="-150" y="-12" width="250" height="24" rx="12" fill="#f08c9a"/>` + arrow2(220, 0, 120, 0, C.red, 12) + ctext(-20, 56, 'すわない', { size: 44, w: 900, fill: C.red }) + g(batsu(30), { x: 180, y: 56 }), { x: -30, y: 20, o: 1 - b2 });
        // かおに むけない
        q += g(`<circle cx="110" cy="-50" r="110" fill="${CH.skin}" stroke="${CH.skinShade}" stroke-width="6"/><circle cx="70" cy="-70" r="12" fill="${CH.line}"/><circle cx="150" cy="-70" r="12" fill="${CH.line}"/><path d="M 80 -10 Q 110 10 140 -10" fill="none" stroke="${CH.line}" stroke-width="6" stroke-linecap="round"/>` +
          `<rect x="-250" y="-62" width="170" height="24" rx="12" fill="#f08c9a"/><circle cx="-40" cy="-50" r="26" fill="none" stroke="${BC.waterD}" stroke-width="6"/>` + g(batsu(46), { x: -60, y: 80 }), { o: b2 });
        p += g(clip('lk5', q, '#fff6e4') + cap(b2 < 0.5 ? 'すわずに ふく' : 'かおに むけない', C.red), { o: p5 });
      }
      b += pop(p, t, c1 + 0.3, 1580, 500);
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
    const pg = '「シャボンだまは どうして にじいろで、われる まえに くろく なるの？」へ';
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
