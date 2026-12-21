// ぬれた服の色：すきとおった水でぬらしたのに、どうして色がこく見える？
// ---------- この動画の道具 ----------
const WD = { dry: '#a9c4da', wet: '#3f6f99', vivid: '#2f62a0', thread: '#4a86c5', threadD: '#2f62a0', water: '#bfe3f5', waterD: '#6fb4d8', air: '#ffffff',
  inL: '#f6b500', outL: '#ff9a2e', wall: '#fdf3df', table: '#e9d3ad', orange: '#f08a2c' };
const paperBg = () => `<rect width="1920" height="1080" fill="${C.paper}"/>`;
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / Math.max(1, tw(str, size, w, 0.04))));
const f1 = v => Math.round(v * 10) / 10;
// Tシャツ（中心 0,0。はば 460、たかさ 410）。inner はシャツの形で切りぬかれる
const SHIRT_D = 'M -70 -200 Q 0 -150 70 -200 L 130 -200 L 230 -110 L 170 -40 L 120 -80 L 120 210 L -120 210 L -120 -80 L -170 -40 L -230 -110 L -130 -200 Z';
function shirt(id, col, inner = '') {
  const ln = mix(col, '#1e2d3d', 0.35);
  return `<clipPath id="${id}"><path d="${SHIRT_D}"/></clipPath><path d="${SHIRT_D}" fill="${col}"/><g clip-path="url(#${id})">${inner}</g>` +
    `<path d="${SHIRT_D}" fill="none" stroke="${ln}" stroke-width="8" stroke-linejoin="round"/><path d="M -70 -200 Q 0 -128 70 -200" fill="none" stroke="${ln}" stroke-width="8" stroke-linecap="round"/>`;
}
// しみ（ぬれたところ）。k=0〜1 で広がる
const BLOB = [[0, 0, 1], [-0.62, 0.18, 0.62], [0.58, -0.12, 0.66], [0.2, 0.62, 0.6], [-0.3, -0.55, 0.55], [0.7, 0.5, 0.42], [-0.72, -0.32, 0.4]];
const blot = (cx, cy, r, k, col, o = 1) => k <= 0 ? '' : BLOB.map(([dx, dy, s]) => `<circle cx="${f1(cx + dx * r * k)}" cy="${f1(cy + dy * r * k)}" r="${f1(r * s * k)}" fill="${col}" opacity="${o}"/>`).join('');
// コップ（中心 0,0。たかさ 400）。level=水の高さ 0〜1
function glass(level = 0.7, { id = 'gl' } = {}) {
  const d = 'M -150 -190 L 150 -190 L 118 190 Q 116 210 96 210 L -96 210 Q -116 210 -118 190 Z';
  const y = 205 - 380 * level;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><rect x="-160" y="${y}" width="320" height="420" fill="${WD.water}" opacity="0.75"/><rect x="-160" y="${y}" width="320" height="10" fill="#fff" opacity="0.7"/></g>` +
    `<path d="${d}" fill="#eaf4fa" fill-opacity="0.25" stroke="#8fb3c6" stroke-width="10" stroke-linejoin="round"/><path d="M -112 -150 L -86 170" stroke="#fff" stroke-width="14" stroke-linecap="round" opacity="0.9"/>`;
}
const drop = (x, y, s = 1, col = WD.waterD) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${s})"><path d="M 0 -34 Q 26 6 26 22 A 26 26 0 1 1 -26 22 Q -26 6 0 -34 Z" fill="${col}"/><ellipse cx="-9" cy="18" rx="6" ry="10" fill="#fff" opacity="0.7"/></g>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const okIcon = () => `<circle r="24" fill="${C.accent}"/><path d="M -11 0 L -3 9 L 12 -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
// 折れ線の道のり。f=0〜1 の点、f までの線
function plen(P) { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; }
function pcut(P, f) {
  let rest = plen(P) * clamp(f); const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (rest >= d) { out.push(P[i]); rest -= d; } else { const k = d ? rest / d : 0; out.push([lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]); break; }
  }
  return out;
}
// 光のすじ。k=0〜1 でのびる。のびきったあとは、つぶが流れる
function ray(P, k, t, { col = WD.inL, w = 12, core = null, flow = true, o = 1, seed = 0 } = {}) {
  if (k <= 0 || o <= 0) return '';
  const Q = pcut(P, k), d = 'M ' + Q.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' L '), h = Q[Q.length - 1];
  let out = `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>`;
  if (core) out += `<path d="${d}" fill="none" stroke="${core}" stroke-width="${w * 0.42}" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (k < 1) out += `<circle cx="${f1(h[0])}" cy="${f1(h[1])}" r="${w * 1.1}" fill="${core || '#fff6c9'}" stroke="${col}" stroke-width="4"/>`;
  else if (flow) for (let j = 0; j < 2; j++) { const q = pcut(P, (t * 0.45 + j / 2 + seed * 0.37) % 1).pop(); out += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${w * 0.55}" fill="${core || '#fff6c9'}" opacity="0.95"/>`; }
  return g(out, { o });
}
const spark = (x, y, k, col = WD.outL) => (k <= 0 || k >= 1) ? '' : `<circle cx="${x}" cy="${y}" r="${f1(10 + 34 * k)}" fill="none" stroke="${col}" stroke-width="6" opacity="${f1(1 - k)}"/>`;

// 布を横から見た絵（中心 0,0、1200×620）。water=水の深さ 0〜1（上からうまる）
const SEC = { W: 1200, H: 620, rows: [-220, -100, 20, 140, 260], r: 46 };
function section(id, { water = 0, white = false } = {}) {
  const { W, H, rows, r } = SEC;
  let o = `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30"/></clipPath><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="${WD.air}" filter="url(#shadow)"/><g clip-path="url(#${id})">`;
  if (water > 0) o += `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${f1(H * water)}" fill="${WD.water}"/>` + (water < 1 ? `<rect x="${-W / 2}" y="${f1(-H / 2 + H * water - 8)}" width="${W}" height="8" fill="${WD.waterD}" opacity="0.6"/>` : '');
  rows.forEach((y, j) => {
    for (let k = -5; k <= 5; k++) {
      const x = k * 130 + (j % 2 ? 65 : 0);
      o += white ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#f4f1ea" stroke="#cfc9bc" stroke-width="5"/>`
        : `<circle cx="${x}" cy="${y}" r="${r}" fill="${WD.thread}" stroke="${WD.threadD}" stroke-width="5"/><path d="M ${x - 26} ${y - 16} A 32 32 0 0 1 ${x - 6} ${y - 30}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.5"/>`;
    }
  });
  return o + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="${C.line}" stroke-width="6"/>`;
}
// かわいた布：さかい目ではね返る道
const DRYRAYS = [
  [[-440, -310], [-408, -262], [-400, -310]],
  [[-200, -310], [-195, -146], [-188, -310]],
  [[-45, -310], [-10, -265], [22, -310]],
  [[58, -310], [65, -146], [73, -310]],
  [[190, -310], [195, -146], [203, -310]],
  [[440, -310], [408, -262], [426, -310]],
];
// ぬれた布：おくまで進んで、糸（色のもと）にすいこまれる道
const WETRAYS = [
  [[-300, -310], [-285, -100], [-262, 20]],
  [[-80, -310], [-70, -100], [-66, 138]],
  [[120, -310], [127, -100], [131, 258]],
  [[330, -310], [326, -100], [324, 138]],
  [[480, -310], [505, -100], [518, 20]],
];
// 2つに分けた道（行き＝黄、帰り＝白っぽいオレンジ）
function bounce(P, t, t0, i, { dur = 0.7, o = 1 } = {}) {
  const kin = prog(t, t0, dur), kout = prog(t, t0 + dur, dur);
  return ray([P[0], P[1]], kin, t, { seed: i, o }) + ray([P[1], P[2]], kout, t, { col: WD.outL, core: '#fff', seed: i + 3, o }) + spark(P[1][0], P[1][1], prog(t, t0 + dur - 0.05, 0.6));
}
const arrowR = (x1, y1, x2, y2, col = C.ink, w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6; return `<path d="M ${x1} ${y1} L ${x2} ${y2} M ${f1(x2 - h * Math.cos(a - 0.5))} ${f1(y2 - h * Math.sin(a - 0.5))} L ${x2} ${y2} L ${f1(x2 - h * Math.cos(a + 0.5))} ${f1(y2 - h * Math.sin(a + 0.5))}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
const OPTS = [['①', ['みずで、ふくの いろが', 'とけて ひろがるから']], ['②', ['みずが すきまに はいって、', 'ひかりが はねかえりにくく なるから']], ['③', ['みずに、うすい いろが', 'ついているから']]];
const optText = (lines, x, size, w = 700) => lines.map((s, j) => text(x, 2 + (j - (lines.length - 1) / 2) * size * 1.22, s, { size, w, anchor: 'start' })).join('');

// 1. つかみ：水をこぼしたら、ぬれたところだけ こい
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3), c4 = cue(4);
    let out = `<rect width="1920" height="1080" fill="${WD.wall}"/><rect y="800" width="1920" height="280" fill="${WD.table}"/>` + topBadge();
    const wetK = eo(prog(t, c0 + 2.0, 1.8)), dark = prog(t, c0 + 2.3, 1.4);
    out += g(shirt('hs', WD.dry, blot(10, 20, 105, wetK, mix(WD.dry, WD.wet, dark))), { x: 680, y: 520, s: 1.3 });
    // コップがかたむいて、水がこぼれる
    const gO = win(t, 0.3, c1 - 0.3, 0.4);
    if (gO > 0) {
      const tilt = eio(prog(t, c0 + 0.9, 0.8)) * (1 - eio(prog(t, c0 + 3.2, 0.7)));
      out += g(glass(lerp(0.7, 0.3, prog(t, c0 + 1.5, 1.4)), { id: 'hg' }), { x: 420, y: 250, s: 0.55, r: tilt * 72, o: gO });
      for (let i = 0; i < 7; i++) {
        const a = (t - (c0 + 1.5 + i * 0.2)) / 0.5;
        if (a > 0 && a < 1) out += drop(lerp(520, 680, a), lerp(200, 520, a * a), 0.8);
      }
    }
    const rk = win(t, c1 + 0.5, c3 - 0.2, 0.4);
    if (rk > 0) out += `<circle cx="693" cy="546" r="196" fill="none" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="22 16" stroke-dashoffset="${f1(-t * 30)}" opacity="${rk}"/>`;
    out += pop(badge('ぬれた ところだけ こい', { fill: WD.vivid, size: 44 }), t, c1 + 0.3, 680, 190);
    out += kidShow('S', t, 1480, 846, { s: 0.55, start: 0.3, n: 0, look: [-8, -2] });
    out += kidShow('B', t, 1700, 846, { s: 0.55, start: 0.5, n: 1, look: [-8, -2], bubble: false });
    // コップの水は すきとおっている
    const cO = prog(t, c3 - 0.1, 0.4);
    if (cO > 0) {
      let c = card(640, 340) + g(glass(0.7, { id: 'hg2' }), { x: -190, y: 0, s: 0.6 });
      c += ctext(100, -80, 'コップの みず', { size: 42, w: 900 }) + ctext(100, -14, 'すきとおっている', { size: 40, w: 700 });
      c += pop(badge('いろは ない', { fill: C.blueUi, size: 40 }), t, c3 + 2.4, 100, 82);
      out += g(c, { x: 1560, y: 300, o: cO, s: lerp(0.95, 1, eo(cO)) });
    }
    out += pop(ctext(0, 0, '？', { size: 180, w: 900, fill: C.ochre }), t, c4 + 1.2, 1100, 330);
    // 題名
    const t0 = cueE(4) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">すきとおった 水なのに、</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="116" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">ぬれると どうして <tspan fill="${WD.vivid}">こく</tspan> 見える？</text>`, { x: 960, y: 600, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(shirt('ht1', WD.dry), { x: -200, s: 0.42 }) + arrowR(-60, 0, 60, 0, C.ochre, 12) + g(shirt('ht2', WD.dry, blot(10, 20, 105, 1, WD.wet)), { x: 200, s: 0.42 }), t, t0 + 1.8, 960, 850);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = paperBg() + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 80, w: 900 }), t, 0.3, 880, 210);
    const cur = curLine();
    OPTS.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-540" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-540, 3, n, { size: 50, w: 900, fill: '#fff' }) + optText(s, -466, 46), t, cue(i + 1) - 0.2, 880, 390 + i * 166);
    });
    out += kidShow('S', t, 1770, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    out += pop(g(shirt('gs', WD.dry, blot(10, 20, 105, 1, WD.wet)), { s: 0.5 }), t, cue(0) + 0.6, 1700, 300);
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1590, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 説明の場面の上の見出し
const capBadge = (t, s, st, en, col = C.blueUi) => { const o = win(t, st, en, 0.3); return o <= 0 ? '' : g(badge(s, { fill: col, size: Math.min(42, fit(s, 1040, 42)) }), { x: 1260, y: 120, o }); };
const PX = 1260, PY = 490;

// 3. かわいた布の中は、空気のすき間だらけ
function weave() {
  const { W, H } = SEC;
  let o = `<clipPath id="wvc"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30"/></clipPath><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="${WD.air}" filter="url(#shadow)"/><g clip-path="url(#wvc)">`;
  const v = '#4a86c5', h = '#7fb0e0', e = WD.threadD;
  for (let i = 0; i < 12; i++) o += `<rect x="${-600 + i * 100 + 12}" y="-320" width="76" height="640" fill="${v}" stroke="${e}" stroke-width="4"/>`;
  for (let j = 0; j < 7; j++) o += `<rect x="-610" y="${-310 + j * 100 + 12}" width="1220" height="76" fill="${h}" stroke="${e}" stroke-width="4"/>`;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2 === 0) o += `<rect x="${-600 + i * 100 + 12}" y="${-310 + j * 100 + 4}" width="76" height="92" fill="${v}"/><path d="M ${-600 + i * 100 + 12} ${-310 + j * 100 + 4} v 92 M ${-600 + i * 100 + 88} ${-310 + j * 100 + 4} v 92" stroke="${e}" stroke-width="4"/>`;
  return o + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="${C.line}" stroke-width="6"/>`;
}
SCENES.push({
  id: 'dry',
  draw(t) {
    const c = [0, 1, 2, 3, 4, 5].map(cue);
    let out = paperBg() + topBadge();
    // 左：シャツ（ここを大きくする）
    const sO = 1 - prog(t, c[4] - 0.4, 0.4);
    if (sO > 0) {
      let s = g(shirt('ds', WD.dry), { x: 340, y: 340, s: 0.8 }) + `<rect x="300" y="330" width="80" height="80" rx="10" fill="none" stroke="${C.ochre}" stroke-width="8"/>`;
      s += `<path d="M 380 330 L 660 180 M 380 410 L 660 800" stroke="${C.ochre}" stroke-width="5" stroke-dasharray="14 12" opacity="${prog(t, 0.5, 0.5)}"/>`;
      s += ctext(340, 560, 'かわいた シャツ', { size: 40, w: 900 }) + g(ctext(340, 620, 'おおきく すると…', { size: 34, w: 700, fill: C.muted }), { o: prog(t, 0.6, 0.4) });
      out += g(s, { o: sO });
    }
    // 右：上から見た布 → 横から見た布
    const sec = prog(t, c[1] - 0.3, 0.6);
    if (sec < 1) out += g(weave(), { x: PX, y: PY, o: prog(t, 0.2, 0.4) });
    if (sec > 0) {
      let p = section('dsec');
      // いと・すき間の名前
      const lO = win(t, c[1] + 1.0, c[2] - 0.2, 0.3);
      if (lO > 0) {
        p += g(`<path d="M -325 186 L -300 258" stroke="${C.ink}" stroke-width="5"/>` + g(badge('いと', { fill: WD.vivid, size: 36 }), { x: -300, y: 262 }) +
          `<circle cx="130" cy="92" r="18" fill="none" stroke="${C.ochre}" stroke-width="6"/><path d="M 136 110 L 180 240" stroke="${C.ochre}" stroke-width="5"/>` + g(badge('くうきの すきま', { fill: C.ochre, size: 36 }), { x: 190, y: 262 }), { o: lO });
        for (let k = -4; k <= 4; k++) p += `<circle cx="${k * 130 + 65}" cy="-160" r="${f1(13 + Math.sin(t * 4 + k) * 3)}" fill="none" stroke="${C.ochre}" stroke-width="5" opacity="${lO * 0.8}"/>`;
      }
      DRYRAYS.forEach((P, i) => { p += bounce(P, t, c[2] + 0.5 + i * 0.6, i); });
      out += g(p, { x: PX, y: PY, o: sec });
    }
    out += capBadge(t, 'ぬのは、ほそい いとが おりあわさって できている', c[0] + 0.2, c[1] - 0.3, WD.vivid);
    out += capBadge(t, 'いとの あいだは、くうきの すきま', c[1] + 0.1, c[2] - 0.2, C.ochre);
    out += capBadge(t, 'さかいめで、ひかりが すこしずつ はねかえる', c[2], c[3] - 0.2, '#d4761a');
    out += capBadge(t, 'しろっぽい ひかりが、たくさん めに もどる', c[3], 999, '#d4761a');
    // 左：しろっぽい あお
    const eO = prog(t, c[4] - 0.1, 0.5);
    if (eO > 0) {
      let e = card(540, 380) + ctext(0, -140, 'かわいた シャツの いろ', { size: 38, w: 900 });
      const cir = (x, col, lab, st) => pop(`<circle r="56" fill="${col}" stroke="#b9c4cc" stroke-width="5"/>` + lab.map((q, j) => ctext(0, 92 + j * 40, q, { size: 34, w: 900 })).join(''), t, st, x, -30);
      e += cir(-180, WD.vivid, ['あお'], c[4] + 0.6) + pop(ctext(0, 0, '＋', { size: 50, w: 900 }), t, c[4] + 1.2, -90, -30) + cir(0, '#ffffff', ['しろ'], c[4] + 1.4) +
        pop(ctext(0, 0, '＝', { size: 50, w: 900 }), t, c[4] + 2.6, 90, -30) + cir(180, WD.dry, ['しろっぽい', 'あお'], c[4] + 2.8);
      out += g(e, { x: 340, y: 350, o: eO });
      out += kidShow('B', t, 330, 834, { s: 0.5, start: c[4] + 2.0, n: 0, bubble: false, look: [8, -6] });
      out += talkBubble('B', 340, 592, 332, 646, 38);
    }
    return out;
  },
});

// 4. 水がすき間をうめると、はね返りがへる
SCENES.push({
  id: 'wet',
  draw(t) {
    const c = [0, 1, 2, 3, 4].map(cue);
    let out = paperBg() + topBadge();
    const water = eio(prog(t, c[0] + 0.5, 3.2));
    let p = section('wsec', { water });
    // おくで すいこまれる（糸が こくなる）
    WETRAYS.forEach((P, i) => {
      const st = c[3] + 0.4 + i * 0.45, ak = prog(t, st + 0.9, 0.8);
      if (ak > 0) p += `<circle cx="${P[2][0]}" cy="${P[2][1]}" r="${f1(46 + Math.sin(ak * Math.PI) * 10)}" fill="#163f78" opacity="${f1(0.75 * ak)}"/>`;
    });
    WETRAYS.forEach((P, i) => {
      p += ray([P[0], P[1]], prog(t, c[2] + 0.4 + i * 0.35, 0.8), t, { seed: i, flow: t < c[3] });
      const st = c[3] + 0.4 + i * 0.45;
      p += ray([P[1], P[2]], prog(t, st, 0.9), t, { seed: i + 2, flow: false });
      if (t > st + 0.9) for (let j = 0; j < 2; j++) { const q = pcut(P, (t * 0.4 + j / 2 + i * 0.37) % 1).pop(); p += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="6.6" fill="#fff6c9" opacity="0.95"/>`; }
      p += spark(P[2][0], P[2][1], prog(t, st + 0.9, 0.7), '#fff6c9');
    });
    // もどる光は すこしだけ
    p += bounce(DRYRAYS[3], t, c[4] + 0.4, 9);
    const lO = win(t, c[3] + 2.6, c[4] - 0.2, 0.3);
    if (lO > 0) p += g(`<path d="M -262 70 L -300 232" stroke="${C.ink}" stroke-width="5"/>` + g(badge('いろの もと', { fill: '#163f78', size: 36 }), { x: -330, y: 262 }), { o: lO });
    out += g(p, { x: PX, y: PY });
    // 水のしずく
    for (let i = 0; i < 3; i++) { const a = (t - (c[0] + 0.1 + i * 0.25)) / 0.5; if (a > 0 && a < 1) out += drop(PX - 200 + i * 200, lerp(60, 190, a * a), 0.8); }
    out += capBadge(t, 'すきまが、くうきの かわりに みずで うまる', c[0] + 0.7, c[1] - 0.2);
    out += capBadge(t, 'いとと みずは、ひかりの すすみかたが にている', c[1], c[2] - 0.2);
    out += capBadge(t, 'さかいめで はねかえる ひかりが へる', c[2], c[3] - 0.2, '#d4761a');
    out += capBadge(t, 'ひかりは おくへ。いろの もとに すいこまれる', c[3], c[4] - 0.2, '#163f78');
    out += capBadge(t, 'めに もどる ひかりが へる → こく みえる', c[4], 999, WD.vivid);
    const s0 = 1 - prog(t, c[1] - 0.5, 0.4);
    if (s0 > 0) out += g(g(shirt('wsh0', WD.dry, blot(10, 20, 105, water, mix(WD.dry, WD.wet, water))), { x: 340, y: 380, s: 0.85 }) + ctext(340, 610, 'みずが しみこむ', { size: 40, w: 900 }), { o: s0 * prog(t, 0.2, 0.4) });
    // 左：くらべ
    const pO = win(t, c[1] - 0.1, c[4] - 0.3, 0.4);
    if (pO > 0) {
      let q = card(520, 400) + ctext(0, -150, 'ひかりの すすみかた', { size: 36, w: 900 });
      const th = x => `<circle cx="${x}" cy="0" r="40" fill="${WD.thread}" stroke="${WD.threadD}" stroke-width="5"/>`;
      const sq = (x, col) => `<rect x="${x - 40}" y="-40" width="80" height="80" rx="12" fill="${col}" stroke="#9db4c4" stroke-width="5"/>`;
      q += pop(th(-180) + sq(-80, '#fff') + ctext(-180, 62, 'いと', { size: 28, w: 900 }) + ctext(-80, 62, 'くうき', { size: 28, w: 900 }) + ctext(110, 0, 'ちがう', { size: 44, w: 900, fill: C.redUi }), t, c[1] + 2.0, 0, -50);
      q += pop(th(-180) + sq(-80, WD.water) + ctext(-180, 62, 'いと', { size: 28, w: 900 }) + ctext(-80, 62, 'みず', { size: 28, w: 900 }) + ctext(110, 0, 'にている', { size: 44, w: 900, fill: C.blueUi }), t, c[1] + 0.6, 0, 90);
      out += g(q, { x: 340, y: 400, o: pO });
    }
    const sO = prog(t, c[4] - 0.1, 0.5);
    if (sO > 0) {
      out += g(g(shirt('wsh', WD.dry, blot(10, 20, 105, 1, WD.wet)), { x: 340, y: 380, s: 0.85 }), { o: sO });
      out += pop(badge('こく みえる', { fill: WD.vivid, size: 44 }), t, c[4] + 2.2, 340, 620);
    }
    return out;
  },
});

// 5. あざやかにもなる。かわけば もどる
SCENES.push({
  id: 'vivid',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = paperBg() + topBadge();
    const wetK = eio(prog(t, c0 + 0.7, 1.6)), back2 = eio(prog(t, c2 + 2.0, 3.4));
    const col = mix(WD.dry, WD.vivid, wetK * (1 - back2));
    out += g(shirt('v1', WD.dry), { x: 520, y: 470, s: 1.05 }) + g(shirt('v2', col), { x: 1400, y: 470, s: 1.05 });
    out += g(badge('かわいた', { fill: '#7f95a6', size: 40 }), { x: 520, y: 190 });
    out += g(badge('ぬれた', { fill: WD.vivid, size: 40 }), { x: 1400, y: 190, o: Math.min(prog(t, c0 + 0.9, 0.4), 1 - prog(t, c2 + 3.2, 0.5)) });
    out += g(badge('かわいた', { fill: '#7f95a6', size: 40 }), { x: 1400, y: 190, o: prog(t, c2 + 3.8, 0.5) });
    for (let i = 0; i < 4; i++) { const a = (t - (c0 + 0.1 + i * 0.16)) / 0.5; if (a > 0 && a < 1) out += drop(1340 + i * 40, lerp(120, 400, a * a), 0.9); }
    // 白っぽさが とれていく
    for (let i = 0; i < 16; i++) {
      const a = (t - (c0 + 1.0 + i * 0.13)) / 1.8;
      if (a > 0 && a < 1) out += `<circle cx="${f1(1400 + (rnd(i, 1) - 0.5) * 230)}" cy="${f1(500 + (rnd(i, 2) - 0.5) * 300 - a * 190)}" r="${f1(15 - a * 5)}" fill="#fff" stroke="#c6d3dd" stroke-width="3" opacity="${f1(1 - a)}"/>`;
    }
    out += pop(badge('しろっぽさが とれる', { fill: C.ochre, size: 42 }), t, c0 + 1.6, 960, 190, { end: c1 + 0.3 });
    const l1 = Math.min(prog(t, c1 + 0.3, 0.4), 1), l2 = Math.min(prog(t, c1 + 1.9, 0.4), 1 - prog(t, c2 + 2.0, 0.5));
    out += g(ctext(520, 770, 'しろっぽい あお', { size: 56, w: 900, fill: '#6f8ba3' }), { o: l1 });
    out += g(ctext(1400, 770, 'ただの あお', { size: 56, w: 900, fill: WD.vivid }), { o: l2 });
    out += g(arrowR(800, 470, 1110, 470, C.ochre, 14), { o: Math.min(prog(t, c1 + 1.2, 0.4), 1 - prog(t, c2 + 0.2, 0.4)) });
    // かわくと もとの色
    out += pop(sunDisc(0, 0, 60, 0.15), t, c2 + 1.4, 960, 300);
    for (let i = 0; i < 5; i++) {
      const a = ((t - c2 - 2.0) * 0.5 + i / 5) % 1, on = Math.min(prog(t, c2 + 2.0, 0.4), 1 - prog(t, c2 + 5.2, 0.6));
      if (on > 0 && t > c2 + 2.0) out += `<path d="M ${1280 + i * 60} ${f1(160 - a * 70)} q 12 -12 0 -24 t 0 -24" fill="none" stroke="#9fc4d8" stroke-width="7" stroke-linecap="round" opacity="${f1(on * Math.sin(a * Math.PI) * 0.9)}"/>`;
    }
    out += pop(badge('かわくと もとの いろ', { fill: C.accent, size: 42 }), t, c2 + 4.2, 1400, 770);
    return out;
  },
});

// 6. 白い服は、こくならずに すける
const starD = (R, r) => 'M ' + Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return f1(Math.cos(a) * q) + ' ' + f1(Math.sin(a) * q); }).join(' L ') + ' Z';
SCENES.push({
  id: 'white',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = `<rect width="1920" height="1080" fill="${WD.wall}"/><rect y="800" width="1920" height="280" fill="${WD.table}"/>` + topBadge();
    const SX = 800, SY = 510, S = 1.3;
    const star = `<path d="${starD(118, 52)}" fill="${WD.orange}" stroke="#c96a14" stroke-width="6" stroke-linejoin="round" transform="translate(0 34)"/>`;
    out += g(star, { x: SX, y: SY, s: S });
    const lab = win(t, 0.4, c0 + 1.6, 0.3);
    out += g(`<path d="M 420 520 L 600 540" stroke="${C.ink}" stroke-width="5"/>` + g(badge('オレンジの かみ', { fill: '#c96a14', size: 38 }), { x: 300, y: 520 }), { o: lab });
    const dn = eo(prog(t, c0 + 1.2, 1.0)), bk = eo(prog(t, c2 + 0.9, 1.8));
    let inner = '';
    if (bk > 0) inner = `<clipPath id="wbl">${blot(6, 40, 104, bk, '#000')}</clipPath>` + blot(6, 40, 104, bk, '#dfe6ea') + `<g clip-path="url(#wbl)" opacity="0.72">${star}</g>`;
    out += g(shirt('wh', '#fbfaf5', inner), { x: SX, y: lerp(-420, SY, dn), s: S });
    out += pop(ctext(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), t, c0 + 2.6, 1210, 330, { end: c1 - 0.1 });
    for (let i = 0; i < 4; i++) { const a = (t - (c2 + 0.2 + i * 0.15)) / 0.5; if (a > 0 && a < 1) out += drop(SX - 40 + i * 30, lerp(120, 500, a * a), 0.9); }
    // 白い布には 色のもとが ほとんどない
    const iO = prog(t, c1, 0.4);
    if (iO > 0) {
      let q = card(540, 290, { fill: '#eef3f6' });
      for (let j = 0; j < 2; j++) for (let k = -2; k <= 2; k++) { const x = k * 92 + (j ? 46 : 0); if (Math.abs(x) < 230) q += `<circle cx="${x}" cy="${-78 + j * 82}" r="34" fill="#fbfaf5" stroke="#bdb7aa" stroke-width="5"/>`; }
      q += ctext(0, 96, 'いろの もとが ほとんど ない', { size: 32, w: 900 });
      out += g(q, { x: 1560, y: 325, o: iO, s: lerp(0.95, 1, eo(iO)) });
    }
    out += pop(badge('こく ならずに、すけて みえる', { fill: '#c96a14', size: 44 }), t, c2 + 2.6, 800, 180);
    out += kidShow('S', t, 1590, 846, { s: 0.46, start: c2 + 1.4, n: 0, look: [-8, -2] });
    return out;
  },
});

// 7. 服だけじゃない：砂・コンクリート。まだ研究が必要
function halfCard(id, title, dryC, wetC, k, dots) {
  let o = card(680, 400) + `<clipPath id="${id}"><rect x="-300" y="-150" width="600" height="250" rx="18"/></clipPath><g clip-path="url(#${id})"><rect x="-300" y="-150" width="600" height="250" fill="${dryC}"/><rect x="${f1(300 - 300 * k)}" y="-150" width="${f1(300 * k)}" height="250" fill="${wetC}"/>`;
  for (let i = 0; i < 46; i++) { const x = -290 + rnd(i, 21) * 580, y = -140 + rnd(i, 22) * 230; o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(3 + rnd(i, 23) * 4)}" fill="${dots}" opacity="0.35"/>`; }
  o += `</g>` + ctext(-150, 142, 'かわいた', { size: 36, w: 900 }) + g(ctext(150, 142, 'ぬれた', { size: 36, w: 900, fill: C.blueUi }), { o: k });
  return o + g(badge(title, { fill: C.ink, size: 38 }), { y: -200 });
}
SCENES.push({
  id: 'more',
  draw(t) {
    const c = [0, 1, 2, 3].map(cue);
    let out = paperBg() + topBadge();
    const a = 1 - prog(t, c[1] - 0.5, 0.4);
    if (a > 0) out += g(g(shirt('ms', WD.dry, blot(10, 20, 105, 1, WD.wet)), { x: 960, y: 500, s: 1.0 }) + pop(ctext(0, 0, 'だけじゃ ない！', { size: 64, w: 900, fill: C.ochre }), t, c[0] + 1.6, 960, 790), { o: a });
    out += capBadge(t, 'ぬれると こく みえるのは、ふくだけじゃ ない', c[0] + 0.2, c[1] - 0.4).replace('translate(1260 120)', 'translate(960 150)');
    const b = prog(t, c[1] - 0.2, 0.4);
    if (b > 0) {
      const rain = (x, st) => { let o = ''; for (let i = 0; i < 4; i++) { const q = (t - (st + i * 0.15)) / 0.5; if (q > 0 && q < 1) o += drop(x + i * 50, lerp(120, 330, q * q), 0.8); } return o; };
      out += pop(halfCard('mc1', 'すな', '#ead9ae', '#b0915c', eo(prog(t, c[1] + 0.9, 1.0)), '#7a6033'), t, c[1] + 0.1, 500, 440) + rain(580, c[1] + 0.5);
      out += pop(halfCard('mc2', 'コンクリート', '#cfcfc9', '#868682', eo(prog(t, c[1] + 2.9, 1.0)), '#4f4f4c'), t, c[1] + 2.1, 1400, 440) + rain(1480, c[1] + 2.5);
      // 砂のはね返り：ぬれると およそ半分
      const bO = prog(t, c[2], 0.4);
      if (bO > 0) {
        const k1 = eo(prog(t, c[2] + 0.5, 0.9)), k2 = eo(prog(t, c[2] + 1.6, 0.9));
        let q = ctext(0, -82, 'すなが はねかえす ひかり', { size: 32, w: 900, fill: C.muted });
        q += text(-150, -30, 'かわいた', { size: 34, w: 900, anchor: 'end' }) + `<rect x="-130" y="-50" width="${f1(380 * k1)}" height="40" rx="20" fill="${WD.outL}"/>`;
        q += text(-150, 30, 'ぬれた', { size: 34, w: 900, anchor: 'end', fill: C.blueUi }) + `<rect x="-130" y="10" width="${f1(190 * k2)}" height="40" rx="20" fill="#c9742a"/>`;
        q += pop(badge('およそ はんぶん', { fill: C.ochre, size: 32 }), t, c[2] + 2.8, 210, 32);
        out += g(q, { x: 500, y: 750, o: bO });
      }
      const kO = prog(t, c[3], 0.4);
      if (kO > 0) {
        out += pop(badge('ふくの ぬのは、まだ けんきゅうが ひつよう', { fill: C.accent, size: 34 }), t, c[3] + 1.2, 1300, 730);
        out += kidShow('K', t, 1770, 846, { s: 0.5, start: c[3] + 0.3, n: 0, bubble: false });
      }
    }
    return out;
  },
});

// 8. 答え と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = paperBg() + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const AX = 960, AY = 440, NX = -540;
      let a = pop(card(1240, 190) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + optText(OPTS[1][1], NX + 80, 50, 900), t, 0.15, AX, AY);
      const rg = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: AX + NX, y: AY, o: rg, s: Math.max(back(rg), 0.001) });
      a += chipsRow([['すきまに みずが はいる', C.blueUi], ['ひかりが おくまで すすむ', '#d4761a'], ['いろの もとに すいこまれる', WD.vivid]], t, 960, 680, { start: 2.6, step: 0.9, size: 36, gap: 24 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      const c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, c1 - 0.2, 400, 180);
      const items = [
        [okIcon(), 'いろの ハンカチを はんぶん ぬらして、くらべる', C.ink, c1],
        [okIcon(), 'しろい ハンカチを、いろがみの うえで ぬらす', C.ink, c2],
        [warnIcon(0.5), 'みずは おとなと、こぼしても いい ばしょで', C.red, c3],
        [warnIcon(0.5), 'こぼれた みずは、すぐに ふく', C.red, c4],
      ];
      const isz = Math.min(...items.map(it => fit(it[1], 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 124, 320 + i * 120); });
      let p = card(560, 580);
      const cap = (s, col = C.ink) => ctext(0, 232, s, { size: fit(s, 500, 40, 900), w: 900, fill: col });
      const p1 = win(t, c1 - 0.2, c2 - 0.1, 0.3);
      if (p1 > 0) {
        const k = eo(prog(t, c1 + 1.6, 1.2));
        p += g(`<rect x="-170" y="-210" width="340" height="340" rx="14" fill="${WD.dry}"/><rect x="${f1(170 - 170 * k)}" y="-210" width="${f1(170 * k)}" height="340" fill="${WD.vivid}"/><rect x="-170" y="-210" width="340" height="340" rx="14" fill="none" stroke="#5b7f9c" stroke-width="7"/>` +
          ctext(-85, 162, 'かわいた', { size: 30, w: 900 }) + g(ctext(85, 162, 'ぬれた', { size: 30, w: 900, fill: C.blueUi }), { o: k }) + cap('はんぶん だけ ぬらす'), { o: p1 });
      }
      const p2 = win(t, c2 - 0.1, c3 - 0.1, 0.3);
      if (p2 > 0) {
        const k = eo(prog(t, c2 + 2.0, 1.4));
        p += g(`<rect x="-200" y="-230" width="400" height="400" rx="10" fill="${WD.orange}"/>` + `<clipPath id="lkb">${blot(0, -30, 80, k, '#000')}</clipPath><rect x="-130" y="-160" width="260" height="260" rx="10" fill="#fbfaf5" stroke="#bdb7aa" stroke-width="6"/><g clip-path="url(#lkb)"><rect x="-130" y="-160" width="260" height="260" fill="${WD.orange}" opacity="0.7"/></g>` + cap('したの いろが すける？'), { o: p2 });
      }
      const p3 = win(t, c3 - 0.1, c4 - 0.1, 0.3);
      if (p3 > 0) p += g(`<rect x="-210" y="60" width="420" height="50" rx="16" fill="#c9b48c" stroke="#9a8257" stroke-width="6"/>` + g(glass(0.6, { id: 'lkg' }), { x: -80, y: -70, s: 0.6 }) + `<rect x="60" y="-40" width="130" height="100" rx="10" fill="${WD.dry}" stroke="#5b7f9c" stroke-width="6"/>` + g(warnIcon(0.9), { x: 150, y: -160 }) + cap('おとなと いっしょに', C.red), { o: p3 });
      const p4 = prog(t, c4 - 0.1, 0.3);
      if (p4 > 0) {
        const wx = Math.sin(t * 3) * 70, dry = prog(t, c4 + 0.8, 2.6);
        p += g(`<rect x="-250" y="70" width="500" height="20" fill="${WD.table}"/><ellipse cx="0" cy="60" rx="${f1(190 * (1 - dry * 0.75))}" ry="${f1(34 * (1 - dry * 0.6))}" fill="${WD.water}" stroke="${WD.waterD}" stroke-width="5"/>` +
          `<g transform="translate(${f1(wx)} 10)"><rect x="-90" y="-36" width="180" height="76" rx="16" fill="#f4e7a8" stroke="#b89d3c" stroke-width="6"/><path d="M -50 -36 v 76 M 0 -36 v 76 M 50 -36 v 76" stroke="#b89d3c" stroke-width="4" opacity="0.6"/></g>` + g(warnIcon(0.9), { x: 0, y: -150 }) + cap('すぐに ふく', C.red), { o: p4 });
      }
      b += pop(p, t, c1 + 0.3, 1590, 500);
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
    const pg = '「すきとおった みずで ぬらしたのに、ふくの いろが こく みえるのは どうして？」へ';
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
