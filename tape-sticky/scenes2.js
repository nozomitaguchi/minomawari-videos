
// ---------- テープの道具 ----------
// 色の約束：ねばねば＝きいろ、セロハン＝みずいろ、せなかの はくりざい＝あお、かみ＝うすいクリーム、ほこり＝ちゃ、あぶら＝だいだい
const TP = {
  neba: '#f6c72e', nebaDk: '#d6a312', cello: '#c4e8f6', celloDk: '#7dbfdb', back: '#2f6fd0',
  paper: '#fbf1d6', paperDk: '#dccb9c', fiber: '#eadbb2', desk: '#e9d2a8', deskDk: '#d9bd8c',
  dust: '#8a6a45', oil: '#f2923a', water: '#58a8e8', skin: '#f6cfae', skinDk: '#e0aa86', air: '#eef4f7',
};
// 紙の でこぼこ（y は下向きが＋。山のてっぺんは BUMP_MIN）
const bumpY = x => Math.sin(x * 0.021) * 40 + Math.sin(x * 0.047 + 1.3) * 24 + Math.sin(x * 0.0093 + 0.5) * 16;
const BUMP_MIN = Math.min(...Array.from({ length: 900 }, (_, i) => bumpY(i * 4 - 800)));
// 紙の断面と、その上のテープ（セロハン＋ねばねば）。
//   kAt(x)：ねばねばが でこぼこに入りこんだ度合い 0〜1。lift：テープが紙から浮いている高さ。
function crossSec({ x0 = 0, x1 = 1920, yP = 660, kAt = () => 0, lift = 0, tape = true, nebaH = 58, celloH = 64, bottom = 1080, step = 10, sink = 20, gap = null, fibers = true } = {}) {
  const xs = []; for (let x = x0; x <= x1 + 0.01; x += step) xs.push(x);
  const py = xs.map(x => yP + bumpY(x));
  const F = arr => arr.map((y, i) => `${xs[i]} ${y.toFixed(1)}`).join(' L ');
  const R = arr => arr.map((y, i) => `${xs[i]} ${y.toFixed(1)}`).reverse().join(' L ');
  const yPeak = yP + BUMP_MIN;
  let out = '';
  if (tape) {
    const ks = xs.map(kAt);
    const bot = py.map((y, i) => lerp(yPeak, y, ks[i]) - lift);
    const top = ks.map(k => yPeak - nebaH + sink * k - lift);
    const ctop = top.map(y => y - celloH);
    if (gap) gap.forEach(([ga, gb, col]) => {   // すきまに はさまるもの（あぶら・みず）
      const idx = xs.map((x, i) => i).filter(i => xs[i] >= ga && xs[i] <= gb);
      out += `<path d="M ${idx.map(i => `${xs[i]} ${bot[i].toFixed(1)}`).join(' L ')} L ${idx.slice().reverse().map(i => `${xs[i]} ${py[i].toFixed(1)}`).join(' L ')} Z" fill="${col}"/>`;
    });
    out += `<path d="M ${F(top)} L ${R(bot)} Z" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="4" stroke-linejoin="round"/>`;
    out += `<path d="M ${F(ctop)} L ${R(top)} Z" fill="${TP.cello}" stroke="${TP.celloDk}" stroke-width="4" stroke-linejoin="round"/>`;
    out += `<path d="M ${F(ctop.map(y => y + 20))}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0.7"/>`;
    out += `<path d="M ${F(ctop)}" fill="none" stroke="${TP.back}" stroke-width="8" stroke-linecap="round"/>`;
  }
  out += `<path d="M ${x0} ${bottom} L ${F(py)} L ${x1} ${bottom} Z" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="5" stroke-linejoin="round"/>`;
  if (fibers) for (let i = 0; i < 46; i++) {
    const x = x0 + rnd(i, 21) * (x1 - x0), y = yP + 120 + rnd(i, 22) * 130, a = rnd(i, 23) * Math.PI, L = 18 + rnd(i, 24) * 22;
    if (x - L < x0 || x + L > x1) continue;
    out += `<line x1="${x - Math.cos(a) * L}" y1="${y - Math.sin(a) * L * 0.4}" x2="${x + Math.cos(a) * L}" y2="${y + Math.sin(a) * L * 0.4}" stroke="${TP.fiber}" stroke-width="6" stroke-linecap="round"/>`;
  }
  return out;
}
// 指（先が原点、上に向かってのびる）
const finger = ({ nail = false, len = 760, w = 150 } = {}) =>
  `<path d="M ${-w / 2} ${-len} L ${-w / 2} ${-w / 2} Q ${-w / 2} 0 0 0 Q ${w / 2} 0 ${w / 2} ${-w / 2} L ${w / 2} ${-len} Z" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="6" stroke-linejoin="round"/>` +
  (nail ? `<rect x="${-w * 0.3}" y="${-w * 1.02}" width="${w * 0.6}" height="${w * 0.78}" rx="${w * 0.24}" fill="#fdeee4" stroke="${TP.skinDk}" stroke-width="4"/>`
    : `<path d="M ${-w * 0.26} ${-w * 1.9} Q 0 ${-w * 1.8} ${w * 0.26} ${-w * 1.9} M ${-w * 0.22} ${-w * 2.12} Q 0 ${-w * 2.04} ${w * 0.22} ${-w * 2.12}" fill="none" stroke="${TP.skinDk}" stroke-width="5" stroke-linecap="round"/>`);
// 上から見たテープ（はしは ギザギザ）
function tapeStrip(x0, x1, yc, h, { fill = TP.cello, o = 0.6, stroke = TP.celloDk } = {}) {
  const n = 6, d = h / n; let Rr = '', Ll = '';
  for (let i = 0; i <= n; i++) Rr += ` L ${x1 + (i % 2 ? 10 : 0)} ${yc - h / 2 + i * d}`;
  for (let i = n; i >= 0; i--) Ll += ` L ${x0 - (i % 2 ? 10 : 0)} ${yc - h / 2 + i * d}`;
  return `<path d="M ${x0} ${yc - h / 2}${Rr}${Ll} Z" fill="${fill}" fill-opacity="${o}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
}
// 巻いたテープ（横から）。rot：まわった角度、tail：上から右へ引き出した長さ
function tapeRoll(r = 100, rot = 0, { tail = 0, hole = C.paper } = {}) {
  let o = '';
  if (tail > 0) o += `<rect x="0" y="${-r}" width="${tail}" height="${r * 0.05}" fill="${TP.cello}" stroke="${TP.celloDk}" stroke-width="2"/><rect x="0" y="${-r + r * 0.05}" width="${tail}" height="${r * 0.045}" fill="${TP.neba}"/>`;
  o += `<circle r="${r}" fill="#efd67c" stroke="${TP.nebaDk}" stroke-width="${r * 0.03}"/>`;
  [0.9, 0.8, 0.7, 0.6].forEach(k => { o += `<circle r="${r * k}" fill="none" stroke="#dcbb52" stroke-width="${r * 0.015}" opacity="0.7"/>`; });
  o += `<path d="M ${-r * 0.78} ${-r * 0.3} A ${r * 0.84} ${r * 0.84} 0 0 1 ${-r * 0.3} ${-r * 0.78}" fill="none" stroke="#fff" stroke-width="${r * 0.07}" stroke-linecap="round" opacity="0.7"/>`;
  o += `<g transform="rotate(${rot})"><circle r="${r * 0.52}" fill="#f7efdc" stroke="#cdb88c" stroke-width="${r * 0.05}"/>` +
    [0, 120, 240].map(a => `<rect x="${-r * 0.03}" y="${-r * 0.5}" width="${r * 0.06}" height="${r * 0.12}" fill="${C.redUi}" transform="rotate(${a})"/>`).join('') + `</g>`;
  o += `<circle r="${r * 0.4}" fill="${hole}" stroke="#cdb88c" stroke-width="${r * 0.03}"/>`;
  return o;
}
const glueBottle = (s = 1) => `<g transform="scale(${s})"><path d="M -18 -96 L 0 -150 L 18 -96 Z" fill="#f08a3c"/><rect x="-26" y="-100" width="52" height="22" rx="6" fill="#e2762a"/>
  <rect x="-46" y="-80" width="92" height="150" rx="22" fill="#d9eefb" stroke="#8fbcd6" stroke-width="6"/><rect x="-46" y="-40" width="92" height="64" fill="#fff" stroke="#8fbcd6" stroke-width="4"/>${text(0, -6, 'のり', { size: 34, w: 900, fill: C.blueUi })}</g>`;
const clockIcon = (r, ang) => `<circle r="${r}" fill="#fff" stroke="${C.ink}" stroke-width="${r * 0.12}"/>` +
  [0, 90, 180, 270].map(a => `<rect x="${-r * 0.04}" y="${-r * 0.86}" width="${r * 0.08}" height="${r * 0.18}" fill="${C.muted}" transform="rotate(${a})"/>`).join('') +
  `<line x1="0" y1="0" x2="0" y2="${-r * 0.42}" stroke="${C.ink}" stroke-width="${r * 0.12}" stroke-linecap="round"/><line x1="0" y1="0" x2="0" y2="${-r * 0.68}" stroke="${C.red}" stroke-width="${r * 0.09}" stroke-linecap="round" transform="rotate(${ang})"/><circle r="${r * 0.09}" fill="${C.ink}"/>`;
const warnIcon = (s = 1) => `<g transform="scale(${s})"><path d="M 0 -50 L 56 44 L -56 44 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>${text(0, 14, '!', { size: 56, w: 900 })}</g>`;
const sparkle = (x, y, r, col = C.yellow) => `<path d="M ${x} ${y - r} Q ${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y} Q ${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r} Q ${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y} Q ${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r} Z" fill="${col}"/>`;
// 線にそった おび（pts：まん中の線。a〜b：線から右手がわへの きょり）
function ribbon(pts, a, b) {
  const n = pts.map((p, i) => { const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)]; const dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; });
  const A = pts.map((p, i) => [p[0] + n[i][0] * a, p[1] + n[i][1] * a]), B = pts.map((p, i) => [p[0] + n[i][0] * b, p[1] + n[i][1] * b]);
  return { d: 'M ' + A.concat(B.slice().reverse()).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L ') + ' Z', A, B };
}
const deskBg = () => {
  let o = `<rect width="1920" height="1080" fill="${TP.desk}"/>`;
  for (let i = 0; i < 9; i++) o += `<path d="M 0 ${60 + i * 128} Q 480 ${40 + i * 128 + rnd(i, 31) * 50} 960 ${64 + i * 128} T 1920 ${56 + i * 128}" fill="none" stroke="${TP.deskDk}" stroke-width="5" opacity="0.55"/>`;
  return o;
};
// 子どもの絵がかいてある、やぶれた紙
function tornPaper(x, y, w, h) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${TP.paper}" filter="url(#shadow)"/>`;
  // クレヨンの花と おひさま
  const fx = x + w * 0.74, fy = y + h * 0.68;
  o += `<path d="M ${fx} ${fy + 40} L ${fx} ${fy + 150}" stroke="#58a857" stroke-width="12" stroke-linecap="round"/><path d="M ${fx} ${fy + 110} q 46 -30 70 4" fill="none" stroke="#58a857" stroke-width="12" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; o += `<circle cx="${fx + Math.cos(a) * 40}" cy="${fy + Math.sin(a) * 40}" r="24" fill="#f08a9a"/>`; }
  o += `<circle cx="${fx}" cy="${fy}" r="22" fill="#f6c72e"/>`;
  const sx = x + w * 0.2, sy = y + h * 0.2;
  o += `<circle cx="${sx}" cy="${sy}" r="44" fill="#f6a23a"/>`;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; o += `<line x1="${sx + Math.cos(a) * 58}" y1="${sy + Math.sin(a) * 58}" x2="${sx + Math.cos(a) * 82}" y2="${sy + Math.sin(a) * 82}" stroke="#f6a23a" stroke-width="10" stroke-linecap="round"/>`; }
  // やぶれた線
  const tx = x + w * 0.52; let d = `M ${tx} ${y}`;
  for (let i = 1; i <= 14; i++) d += ` L ${tx + (i % 2 ? 12 : -10) + rnd(i, 41) * 8} ${y + h * i / 14}`;
  o += `<path d="${d}" fill="none" stroke="#b9a676" stroke-width="5" stroke-linejoin="round"/>`;
  return o;
}

// 1. つかみ：のせただけだと はしが ういている。こすると ペタッ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = deskBg();
    const PX = 700, PY = 150, PW = 900, PH = 640;
    out += tornPaper(PX, PY, PW, PH);
    const xa = 850, xb = 1480, yc = 470, h = 86, ex = xb - 150;
    const rub = eio(prog(t, cue(1) + 0.5, 2.2));
    const fx = lerp(xa, xb + 10, rub);
    const lift = 1 - eio(prog(t, cue(1) + 2.1, 0.5));
    const wob = lift * (1 + 0.12 * Math.sin(t * 3));
    // テープ：こすった所は すけて、まだの所は 白っぽい
    out += `<clipPath id="hkA"><rect x="${xa - 20}" y="${yc - 80}" width="${Math.max(0, Math.min(fx, ex) - xa + 20)}" height="160"/></clipPath>`;
    out += `<clipPath id="hkB"><rect x="${Math.min(fx, ex)}" y="${yc - 80}" width="${Math.max(0, ex - Math.min(fx, ex))}" height="160"/></clipPath>`;
    out += `<g clip-path="url(#hkA)">${tapeStrip(xa, xb, yc, h, { o: 0.3 })}<line x1="${xa + 10}" y1="${yc - h / 2 + 14}" x2="${xb}" y2="${yc - h / 2 + 14}" stroke="#fff" stroke-width="6" opacity="0.8"/></g>`;
    out += `<g clip-path="url(#hkB)">${tapeStrip(xa, xb, yc, h, { fill: '#f1f9fc', o: 0.82 })}</g>`;
    // うきあがった はし（かげつき）
    out += `<rect x="${ex + 6}" y="${yc - h / 2 + 16 * wob}" width="150" height="${h}" fill="#3d311f" opacity="${0.2 * lift}" filter="url(#soft)"/>`;
    out += `<clipPath id="hkC"><rect x="${ex}" y="${yc - 200}" width="220" height="400"/></clipPath>`;
    out += `<g clip-path="url(#hkC)"><g transform="translate(${ex} ${yc}) skewY(${-9 * wob}) translate(${-ex} ${-yc})">${tapeStrip(xa, xb, yc, h, lift > 0.05 ? { fill: '#f1f9fc', o: 0.9 } : { o: 0.3 })}</g></g>`;
    out += g(badge('はしが ういている', { fill: C.blueUi, size: 40 }) + `<path d="M -40 40 L -70 96" stroke="${C.blueUi}" stroke-width="8" stroke-linecap="round"/>`, { x: 1500, y: 330, o: win(t, cue(0) + 2.6, cue(1) + 0.2, 0.3) });
    // 指（右下から来て、左から右へ こする）
    const inK = eo(prog(t, cue(1) - 0.2, 0.7)), outK = eio(prog(t, cue(1) + 3.0, 0.7));
    if (inK > 0 && outK < 1) {
      const px = lerp(lerp(1300, xa, inK), 1700, outK) + (fx - xa) * (1 - outK), py = lerp(lerp(1300, yc + 6, inK), 1400, outK);
      out += g(finger({ nail: true, w: 120, len: 900 }), { x: px, y: py, r: 165 });
    }
    // ペタッ！
    const pk = cue(1) + 2.5;
    out += pop(text(0, 0, 'ペタッ！', { size: 110, w: 900, fill: C.red, extra: `stroke="#fffaf0" stroke-width="18" paint-order="stroke" stroke-linejoin="round"` }), t, pk, 1270, 300, { end: cue(3) - 0.1 });
    [[900, 380, 30], [1420, 370, 36], [1010, 570, 24], [1330, 580, 28]].forEach(([x, y, r], i) => { const k = win(t, pk + 0.1 + i * 0.1, pk + 1.6 + i * 0.1, 0.25); if (k > 0) out += g(sparkle(0, 0, r), { x, y, s: Math.max(k, 0.001), o: k }); });
    // 子どもたち
    out += kidShow('S', t, 150, 950, { s: 0.56, start: 0.2, n: 0, look: [6, -4] });
    out += kidShow('B', t, 320, 950, { s: 0.56, start: 0.4, n: 1, bubble: false, look: [6, -4] });
    // のり と テープ のくらべ
    const cO = win(t, cue(3) + 0.2, cueE(3) + 0.5, 0.4);
    if (cO > 0) {
      let c = card(920, 420);
      c += g(glueBottle(1), { x: -300, y: -30 }) + g(clockIcon(54, (t - cue(3)) * 70), { x: -150, y: -40 });
      c += text(-230, 150, 'かわくまで まつ', { size: 42, w: 900 });
      c += `<rect x="110" y="-10" width="300" height="70" rx="6" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="4"/>` + tapeStrip(150, 370, 6, 50, { o: 0.75 });
      c += sparkle(400, -90, 30) + sparkle(130, -80, 20);
      c += text(260, -110, 'テープ', { size: 44, w: 900, fill: C.blueUi }) + text(260, 150, 'すぐ くっつく', { size: 42, w: 900 });
      c += text(0, -20, '？', { size: 100, w: 900, fill: C.ochre });
      out += g(c, { x: 1150, y: 450 - (1 - eo(prog(t, cue(3) + 0.2, 0.5))) * 40, o: cO });
    }
    // 題名
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 250);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">テープは、どうして</text>`, { x: 960, y: 430, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="128" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.red}">ペタッ</tspan>と くっつくの？</text>`, { x: 960, y: 610, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(tapeRoll(92, (t - t0) * 40, { tail: 250 }), t, t0 + 1.8, 860, 850);
    }
    return out;
  },
});

// 2. 予想（正解は2番）
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうしてだと おもう？', { size: 84, w: 900 }), t, 0.3, 960, 210);
    const opts = [['①', 'ねばねばが すぐ かわいて かたまる'], ['②', 'ねばねばが でこぼこに はいりこむ'], ['③', 'かみが テープを すいこむ']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-76" width="1200" height="152" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 132) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 52, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 900, 390 + i * 168);
    });
    out += pop(`<g transform="scale(0.78)">${brother(NOW.t, { pose: 'think', eyes: 'open', mouth: 'flat', look: [-5, -7] })}</g>`, t, 0.0, 1700, 900, { d: 0.4 });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 230, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. うらの ねばねば。のりは かわくまで まつ／テープは かたまらない／えきたいと こたいの あいだ
SCENES.push({
  id: 'neba',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    // A テープを うらがえす
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4);
    if (aO > 0) {
      const fk = eio(prog(t, cue(0) + 0.9, 1.3)), sy = Math.cos(Math.PI * fk), back_ = sy < 0;
      let a = '';
      if (!back_) a += tapeStrip(-560, 560, 0, 220, { o: 0.9 }) + `<line x1="-540" y1="-80" x2="540" y2="-80" stroke="#fff" stroke-width="12" opacity="0.8"/>`;
      else {
        a += tapeStrip(-560, 560, 0, 220, { fill: TP.neba, o: 1, stroke: TP.nebaDk });
        for (let i = 0; i < 16; i++) { const x = -500 + i * 66 + rnd(i, 51) * 30, y = -70 + rnd(i, 52) * 140; a += `<path d="M ${x} ${y} q 16 -12 32 0 t 32 0" fill="none" stroke="#fff3b0" stroke-width="7" stroke-linecap="round" opacity="${0.6 + 0.4 * Math.sin(t * 3 + i)}"/>`; }
      }
      out += `<g opacity="${aO}"><g transform="translate(960 430) scale(1 ${Math.max(Math.abs(sy), 0.02)})">${a}</g></g>`;
      out += g(text(0, 0, 'テープの おもて', { size: 50, w: 900, fill: C.blueUi }), { x: 960, y: 230, o: Math.min(aO, 1 - prog(t, cue(0) + 0.9, 0.4), prog(t, 0.3, 0.4)) });
      out += g(text(0, 0, 'テープの うら', { size: 50, w: 900, fill: C.ochre }), { x: 960, y: 230, o: Math.min(aO, prog(t, cue(0) + 1.7, 0.4)) });
      out += g(pop(badge('ねばねば', { fill: '#c98f00', size: 60, pad: 50 }), t, cue(0) + 2.4, 0, 0) + g(text(0, 86, '（ねんちゃくざい）', { size: 40, w: 700, fill: C.muted }), { o: prog(t, cue(0) + 3.0, 0.4) }), { x: 960, y: 670, o: aO });
    }
    // B のり と テープ
    const bO = prog(t, cue(1) - 0.2, 0.5);
    if (bO > 0) {
      const dry = prog(t, cue(1) + 1.0, 4.0);
      let c = card(800, 400);
      c += g(badge('のり', { fill: C.blueUi, size: 44, pad: 40 }), { x: -260, y: -140 });
      c += g(glueBottle(0.8), { x: -280, y: 40 });
      c += `<rect x="-170" y="40" width="330" height="26" rx="4" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="4"/>` +
        `<rect x="-90" y="16" width="250" height="24" rx="12" fill="${mix('#9fd0ff', '#e9e3d2', dry)}" stroke="${mix('#5f9fd8', '#c9bfa2', dry)}" stroke-width="4"/>` +
        `<rect x="-90" y="-10" width="330" height="26" rx="4" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="4"/>`;
      if (dry < 1) [0, 1, 2].forEach(i => { const u = ((t * 0.5 + i / 3) % 1); c += `<path d="M ${-40 + i * 80} ${-30 - u * 50} q 10 -12 0 -24 q -10 -12 0 -24" fill="none" stroke="#9fc4dc" stroke-width="5" stroke-linecap="round" opacity="${(1 - u) * (1 - dry)}"/>`; });
      c += g(clockIcon(56, dry * 720), { x: 290, y: -120 });
      c += text(40, 136, dry < 1 ? 'かわくまで まつ…' : 'かわいて かたまった', { size: 44, w: 900, fill: dry < 1 ? C.ink : C.blueUi });
      out += g(c, { x: 510, y: 380, o: bO, s: lerp(0.95, 1, eo(bO)) });
    }
    const dO = prog(t, cue(2) - 0.1, 0.5);
    if (dO > 0) {
      let c = card(800, 400);
      c += g(badge('テープ', { fill: '#c98f00', size: 44, pad: 40 }), { x: -240, y: -140 });
      const wv = Array.from({ length: 34 }, (_, i) => { const x = -280 + i * 17; return [x, 46 + Math.sin(i * 0.7 + t * 4) * 5]; });
      c += `<rect x="-300" y="50" width="600" height="30" rx="4" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="4"/>`;
      c += `<path d="M -280 -4 L 280 -4 L ${wv.slice().reverse().map(p => p.join(' ')).join(' L ')} Z" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="4" stroke-linejoin="round"/>`;
      c += `<rect x="-280" y="-44" width="560" height="40" fill="${TP.cello}" stroke="${TP.celloDk}" stroke-width="4"/>`;
      c += g(text(0, 0, 'ぷにぷに', { size: 38, w: 900, fill: '#c98f00' }), { x: 250, y: -110, r: -8, o: 0.6 + 0.4 * Math.sin(t * 4) });
      c += text(0, 136, 'かたまらない', { size: 46, w: 900, fill: '#b07a00' });
      out += g(c, { x: 1410, y: 380, o: dO, s: lerp(0.95, 1, eo(dO)) });
    }
    // C えきたい と こたい の あいだ
    const eO = prog(t, cue(3) - 0.1, 0.5);
    if (eO > 0) {
      let e = `<line x1="-560" y1="0" x2="560" y2="0" stroke="${C.line}" stroke-width="14" stroke-linecap="round"/>`;
      // みず
      e += pop(`<path d="M 0 -56 Q 46 4 46 22 A 46 46 0 0 1 -46 22 Q -46 4 0 -56 Z" fill="${TP.water}"/><path d="M -22 20 A 24 24 0 0 0 -4 44" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`, t, cue(3) + 0.2, -640, 0);
      e += g(text(0, 0, 'さらさら', { size: 44, w: 900, fill: C.blueUi }) + text(0, 50, 'えきたい', { size: 34, w: 700, fill: C.muted }), { x: -640, y: 96, o: prog(t, cue(3) + 0.4, 0.4) });
      // かたいもの
      e += pop(`<path d="M -48 -30 L 0 -56 L 48 -30 L 48 30 L 0 56 L -48 30 Z" fill="#b8bec6" stroke="#7d858f" stroke-width="6" stroke-linejoin="round"/><path d="M -48 -30 L 0 -4 L 48 -30 M 0 -4 L 0 56" fill="none" stroke="#7d858f" stroke-width="6" stroke-linejoin="round"/>`, t, cue(3) + 1.6, 640, 0);
      e += g(text(0, 0, 'かちかち', { size: 44, w: 900, fill: '#5d6670' }) + text(0, 50, 'こたい', { size: 34, w: 700, fill: C.muted }), { x: 640, y: 96, o: prog(t, cue(3) + 1.8, 0.4) });
      // ねばねば
      const j = Math.sin(t * 5) * 0.08;
      e += pop(`<g transform="scale(${1 + j} ${1 - j})"><ellipse cx="0" cy="0" rx="78" ry="50" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="6"/><path d="M -44 -14 Q -30 -30 -8 -30" fill="none" stroke="#fff3b0" stroke-width="8" stroke-linecap="round"/></g>`, t, cue(3) + 3.0, 0, 0);
      e += g(text(0, 0, 'ねばねばは あいだ', { size: 48, w: 900, fill: '#b07a00' }), { x: 0, y: 100, o: prog(t, cue(3) + 3.3, 0.4) });
      out += g(e, { x: 960, y: 690, o: eO });
    }
    return out;
  },
});

// 4. 紙を大きくすると でこぼこ。のせただけ＝すきま → こすると ぐにゃっと入りこむ（いちばんの見せ場）
SCENES.push({
  id: 'bumps',
  draw(t) {
    const zt = cue(0) + 2.9, zk = eio(prog(t, zt, 1.1));
    let out = '';
    // A 机の上の紙とテープを、ルーペで のぞく
    if (zk < 1) {
      out += deskBg() + `<rect x="460" y="190" width="1000" height="600" rx="6" fill="${TP.paper}" filter="url(#shadow)"/>`;
      out += tapeStrip(640, 1280, 490, 86, { o: 0.4 }) + `<line x1="650" y1="461" x2="1280" y2="461" stroke="#fff" stroke-width="6" opacity="0.8"/>`;
      out += g(text(0, 0, 'つるつるに みえるけど…', { size: 52, w: 900, fill: C.ink }), { x: 960, y: 262, o: win(t, 0.5, zt + 0.2, 0.3) });
    }
    // B 断面
    const yP = 660, yPeak = yP + BUMP_MIN, nebaH = 58, celloH = 64;
    const down = eio(prog(t, cue(2) - 0.2, 1.3));
    const lift = 300 * (1 - down);
    const fK = prog(t, cue(3) + 1.0, 5.2);
    const fx = lerp(120, 1800, fK);
    const kAt = x => (t < cue(3) + 0.9 ? 0 : eio(clamp((fx - x + 70) / 260)));
    let cs = `<rect width="1920" height="1080" fill="${TP.air}"/>` + crossSec({ yP, kAt, lift, nebaH, celloH });
    // テープの なまえ
    const nO = win(t, cue(1) + 0.2, cue(3) + 0.6, 0.3);
    cs += g(text(0, 0, 'セロハン', { size: 36, w: 900, fill: C.blueUi }), { x: 330, y: yPeak - nebaH - celloH / 2 + 6 - lift, o: nO });
    cs += g(text(0, 0, 'ねばねば', { size: 36, w: 900, fill: '#8a6200' }), { x: 330, y: yPeak - nebaH / 2 + 2 - lift, o: nO });
    cs += g(text(0, 0, 'かみ', { size: 60, w: 900, fill: '#a8915a' }), { x: 330, y: 800, o: prog(t, zt + 0.8, 0.4) });
    // でこぼこ
    const bO = win(t, cue(1) + 0.6, cue(2) - 0.1, 0.3);
    if (bO > 0) {
      cs += g(badge('めに みえない でこぼこ', { fill: C.ochre, size: 48 }), { x: 1060, y: 470, o: bO, s: lerp(0.9, 1, eo(prog(t, cue(1) + 0.6, 0.4))) });
      [[700, 1], [1000, -1], [1290, 1]].forEach(([x0, dir], i) => {
        // 山と谷をさがす
        let best = x0; for (let x = x0 - 80; x <= x0 + 80; x += 4) if (dir * bumpY(x) < dir * bumpY(best)) best = x;
        const k = prog(t, cue(1) + 1.2 + i * 0.35, 0.3), y = yP + bumpY(best);
        cs += g(`<circle r="16" fill="none" stroke="${C.red}" stroke-width="7"/>`, { x: best, y, o: Math.min(k, bO), s: lerp(2, 1, eo(k)) });
      });
    }
    // のせただけ：てっぺんだけ さわる、すきまが のこる
    const gO = win(t, cue(2) + 1.6, cue(3) + 0.7, 0.3);
    if (gO > 0) {
      const peaks = [], vals = [];
      for (let x = 60; x < 1880; x += 4) { const a = bumpY(x - 4), b = bumpY(x), c = bumpY(x + 4); if (b < a && b <= c && b < BUMP_MIN + 30) peaks.push(x); if (b > a && b >= c && b > 30 && x > 150) vals.push(x); }
      peaks.forEach((x, i) => { const k = prog(t, cue(2) + 1.6 + i * 0.15, 0.3); cs += g(`<circle r="${14 + Math.sin(t * 6 + i) * 3}" fill="${C.red}" opacity="0.9"/>`, { x, y: yP + bumpY(x) - 2, o: Math.min(k, gO) }); });
      vals.slice(0, 6).forEach((x, i) => { if (i % 2) return; const k = prog(t, cue(2) + 3.2 + i * 0.2, 0.3); cs += g(text(0, 0, 'すきま', { size: 34, w: 900, fill: C.blueUi }), { x, y: yPeak + 46, o: Math.min(k, gO) }); });
      cs += g(badge('さわるのは てっぺんだけ', { fill: C.red, size: 46 }), { x: 1160, y: 330, o: Math.min(gO, prog(t, cue(2) + 2.0, 0.4)) });
    }
    // 指で おす：左から右へ こすると、ねばねばが 入りこむ
    const fin = eo(prog(t, cue(3) + 0.1, 0.8)), fout = eio(prog(t, cue(3) + 6.4, 0.7));
    if (fin > 0 && fout < 1) {
      const ty = yPeak - nebaH - celloH + 20 * kAt(fx) - 4;
      cs += g(finger({ w: 170, len: 900 }), { x: fx + 30, y: lerp(lerp(-200, ty, fin), -260, fout), r: 14 });
    }
    [[430, 0.9], [860, 2.2], [1290, 3.5]].forEach(([x, dt], i) => {
      const st = cue(3) + 1.0 + dt + 0.5, k = win(t, st, st + 1.8, 0.25);
      if (k > 0) cs += g(text(0, 0, 'ぐにゃっ', { size: 54, w: 900, fill: '#b07a00', extra: `stroke="${TP.air}" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), { x, y: 430 - eo(prog(t, st, 0.5)) * 30, o: k, r: -6 });
    });
    cs += pop(badge('でこぼこの そこまで はいった', { fill: '#b07a00', size: 48 }), t, cue(3) + 6.6, 960, 300);
    if (zk < 1) {
      const r = lerp(150, 1500, zk), lx = lerp(2100, 960, eo(prog(t, cue(0) + 1.2, 1.2))), ly = lerp(620, 490, eo(prog(t, cue(0) + 1.2, 1.2)));  // 右から入る（上の文字を よこぎらない）
      const lk = prog(t, cue(0) + 1.0, 0.3);
      if (zk > 0) out += `<clipPath id="bzc"><circle cx="${lx}" cy="${ly}" r="${r}"/></clipPath><g clip-path="url(#bzc)">${cs}</g>`;
      // ルーペ
      out += g(`<rect x="${86 * 1.6}" y="${86 * 1.3}" width="44" height="190" rx="22" fill="${C.ochre}" transform="rotate(-38 ${86 * 1.6 + 22} ${86 * 1.3})"/>`, { x: lx, y: ly, o: lk * (1 - zk * 3) });
      out += `<circle cx="${lx}" cy="${ly}" r="${r}" fill="${zk > 0 ? 'none' : '#e7f3f6'}" fill-opacity="0.7" stroke="${C.blueUi}" stroke-width="${lerp(26, 60, zk)}" opacity="${lk * (1 - prog(zk, 0.7, 0.3))}"/>`;
    } else out += cs;
    out += topBadge();
    // おとうと
    out += kidShow('B', t, 1640, yPeak - nebaH - celloH + 18, { s: 0.5, start: cue(4) - 0.6, n: 0 });  // テープの上に 立つ
    return out;
  },
});

// 5. つぶが うんと近づくと 引き合う。だから おすことが大事。少し待つと もっと
function miniSec(id, cx, cy, w, h, kAt, { extra = '', lift = 0 } = {}) {
  // カードの中に、断面を小さく描く（x は 400〜400+w/0.6 の範囲を使う）
  const s = 0.6, x0 = 400, x1 = 400 + w / s;
  let o = `<clipPath id="${id}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26"/></clipPath>`;
  o += card(w, h, { fill: TP.air });
  o += `<g clip-path="url(#${id})"><g transform="translate(${-w / 2} ${-h / 2 + 60}) scale(${s}) translate(${-x0} -330)">${crossSec({ x0, x1, yP: 660, kAt, lift, bottom: 1200, fibers: false })}${extra}</g></g>`;
  o += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="26" fill="none" stroke="#fff" stroke-width="10"/>`;
  return g(o, { x: cx, y: cy });
}
SCENES.push({
  id: 'close',
  draw(t) {
    let out = '';
    const aO = 1 - prog(t, cue(2) - 0.5, 0.5);
    // A つぶの せかい
    if (aO > 0) {
      const k = eio(prog(t, cue(0) + 0.9, 2.6));
      const yPp = 590, yN = lerp(250, yPp - 116, k), R = 44;
      const pull = prog(t, cue(1) + 0.3, 0.5);
      let a = `<rect width="1920" height="1080" fill="#f4f7fa"/>`;
      a += `<rect x="0" y="0" width="1920" height="${yN + 20}" fill="#fdf1b6"/><rect x="0" y="${yPp - 20}" width="1920" height="600" fill="#f6ead0"/>`;
      for (let i = 0; i < 13; i++) {
        const x = 180 + i * 130, tug = pull * (3 + Math.sin(t * 6 + i) * 3);
        // かみの つぶ
        for (let r = 2; r >= 0; r--) a += `<circle cx="${x + (r % 2 ? 65 : 0)}" cy="${yPp + r * 92 - (r === 0 ? tug : 0)}" r="${R}" fill="#e6cf9a" stroke="#c9ae72" stroke-width="5"/><circle cx="${x + (r % 2 ? 65 : 0) - 14}" cy="${yPp + r * 92 - 14 - (r === 0 ? tug : 0)}" r="10" fill="#fff" opacity="0.5"/>`;
        // ねばねばの つぶ
        for (let r = 1; r >= 0; r--) a += `<circle cx="${x + (r % 2 ? 65 : 0) + Math.sin(t * 2 + i + r) * 3}" cy="${yN - r * 92 + (r === 0 ? tug : 0)}" r="${R}" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="5"/><circle cx="${x + (r % 2 ? 65 : 0) - 14}" cy="${yN - r * 92 - 14 + (r === 0 ? tug : 0)}" r="10" fill="#fff" opacity="0.6"/>`;
        // 引き合う しるし
        if (pull > 0) {
          const my = (yN + yPp) / 2, w = 0.6 + 0.4 * Math.sin(t * 6 + i);
          a += `<ellipse cx="${x}" cy="${my}" rx="${40 + w * 8}" ry="${22 + w * 6}" fill="#ff6a8a" opacity="${pull * (0.45 + 0.35 * w)}" filter="url(#soft)"/>`;
        }
      }
      [[440, 0.0], [960, 0.5], [1480, 1.0]].forEach(([x, dt]) => { const st = cue(1) + 0.9 + dt; a += pop(text(0, 0, 'ぎゅっ', { size: 50, w: 900, fill: C.red, extra: `stroke="#fff" stroke-width="14" paint-order="stroke" stroke-linejoin="round"` }), t, st, x + 65, (yN + yPp) / 2 + 2); });
      a += g(badge('ねばねばの つぶ', { fill: '#c98f00', size: 40 }), { x: 1680, y: 70, o: prog(t, 0.4, 0.4) });
      a += g(badge('かみの つぶ', { fill: '#a8915a', size: 44 }), { x: 1600, y: 800, o: prog(t, 0.7, 0.4) });
      // はなれている → うんと ちかい
      a += g(`<path d="M 0 ${-(yPp - yN) / 2 + 60} L 0 ${(yPp - yN) / 2 - 60} M -16 ${-(yPp - yN) / 2 + 84} L 0 ${-(yPp - yN) / 2 + 60} L 16 ${-(yPp - yN) / 2 + 84} M -16 ${(yPp - yN) / 2 - 84} L 0 ${(yPp - yN) / 2 - 60} L 16 ${(yPp - yN) / 2 - 84}" fill="none" stroke="${C.blueUi}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
        text(30, 0, 'はなれている', { size: 44, w: 900, fill: C.blueUi, anchor: 'start' }), { x: 115, y: (yN + yPp) / 2, o: win(t, 0.5, cue(0) + 1.4, 0.3) });
      a += pop(badge('うんと ちかい！', { fill: C.blueUi, size: 50 }), t, cue(0) + 3.6, 960, 170, { end: cue(1) + 0.3 });
      a += pop(badge('ちかい つぶどうしは ひきあう', { fill: C.red, size: 50 }), t, cue(1) + 0.5, 960, 170, { end: cue(1) + 4.2 });
      a += pop(badge('この ちからで くっつく', { fill: C.accent, size: 54 }), t, cue(1) + 4.4, 960, 170);
      out += g(a, { o: aO });
    }
    // B だから おすことが だいじ／すこし まつと じわじわ
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
      const mv = eio(prog(t, cue(3) - 0.4, 0.8));
      const wait = prog(t, cue(3) + 0.6, cueE(3) - cue(3) - 0.2);
      // 左：のせただけ → 少し待つと じわじわ
      const kL = x => 0.02 + 0.8 * eio(wait);
      const lx = lerp(500, 960, mv);
      b += miniSec('clL', lx, 470, 800, 480, kL);
      b += g(badge(mv < 0.5 ? 'のせた だけ' : 'すこし まつと…', { fill: C.blueUi, size: 46 }), { x: lx, y: 180 });
      b += g(text(0, 0, 'くっついた ところが すこし', { size: 44, w: 900, fill: C.blueUi }), { x: lx, y: 770, o: Math.min(prog(t, cue(2) + 0.5, 0.4), 1 - mv * 2) });
      // 右：指で おした
      const rO = 1 - mv * 1.6;
      if (rO > 0) {
        const pk = eio(prog(t, cue(2) + 0.6, 1.4));
        const fy = lerp(-420, -78, eo(prog(t, cue(2) + 0.3, 0.6)));
        let r = miniSec('clR', 1420, 470, 800, 480, () => pk);
        r += g(finger({ w: 110, len: 600 }), { x: 1420 + Math.sin(t * 2.2) * 150 * pk, y: 470 + fy + 12 * pk, r: 10 });
        r += g(badge('ゆびで おした', { fill: C.red, size: 46 }), { x: 1420, y: 180 });
        r += g(text(0, 0, 'くっついた ところが たくさん', { size: 44, w: 900, fill: C.red }), { x: 1420, y: 770, o: prog(t, cue(2) + 2.0, 0.4) });
        b += g(r, { o: rO });
      }
      // 少し待つと
      const wO = prog(t, cue(3) + 0.2, 0.5);
      if (wO > 0) {
        b += g(clockIcon(84, wait * 1080), { x: 360, y: 330, o: wO });
        b += g(text(0, 0, 'じわじわ…', { size: 54, w: 900, fill: '#b07a00' }), { x: 1560, y: 330 + Math.sin(t * 3) * 6, o: Math.min(wO, 1 - prog(wait, 0.8, 0.15)) });
        b += pop(badge('もっと はがれにくい', { fill: C.accent, size: 52 }), t, cue(3) + 0.6 + (cueE(3) - cue(3) - 0.2) * 0.82, 960, 780);
      }
      out += g(b, { o: bO });
    }
    out += topBadge();
    return out;
  },
});

// 6. はがすと、ねばねばが 糸のように のびる
SCENES.push({
  id: 'peel',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${TP.air}"/>`;
    const D = sceneDur(NOW.i), p = prog(t, 0.8, D - 1.2);
    const px = lerp(1280, 820, p);
    const yTop = 720;
    // 紙
    out += `<rect x="-10" y="${yTop}" width="1940" height="400" fill="${TP.paper}" stroke="${TP.paperDk}" stroke-width="5"/>`;
    for (let i = 0; i < 40; i++) { const x = rnd(i, 61) * 1900, y = yTop + 40 + rnd(i, 62) * 90, a = rnd(i, 63) * Math.PI; out += `<line x1="${x - Math.cos(a) * 26}" y1="${y - Math.sin(a) * 8}" x2="${x + Math.cos(a) * 26}" y2="${y + Math.sin(a) * 8}" stroke="${TP.fiber}" stroke-width="6" stroke-linecap="round"/>`; }
    // テープの まん中の線：左は紙にくっついて平ら、さかいめ（px）で 上へ まがる
    const H = [1500 + 110 * p, 300 - 150 * p];
    const A = [px - 90, 670], B = [px + 150, 480];
    const dl = Math.hypot(H[0] - B[0], H[1] - B[1]), dir = [(H[0] - B[0]) / dl, (H[1] - B[1]) / dl];
    const c1 = [px + 40, 670], c2 = [B[0] - dir[0] * 130, B[1] - dir[1] * 130];
    const pts = [[-20, 670], [A[0] - 200, 670]];
    for (let i = 0; i <= 26; i++) { const u = i / 26, v = 1 - u; pts.push([v * v * v * A[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * B[0], v * v * v * A[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * B[1]]); }
    for (let i = 1; i <= 8; i++) pts.push([lerp(B[0], H[0], i / 8), lerp(B[1], H[1], i / 8)]);
    const cel = ribbon(pts, -20, 20), neb = ribbon(pts, 20, 50);
    // 糸：紙の上の きまった場所から、うきあがった ねばねばの面へ
    const surf = neb.B;   // ねばねばの 外がわの面
    const yAt = x => { for (let i = 1; i < surf.length; i++) if (surf[i][0] >= x && surf[i - 1][0] <= x) { const k = (x - surf[i - 1][0]) / Math.max(1e-6, surf[i][0] - surf[i - 1][0]); return lerp(surf[i - 1][1], surf[i][1], k); } return null; };
    let strings = '';
    for (let xw = 600; xw < 1700; xw += 24) {
      if (xw < px - 20) continue;
      const sy = yAt(xw); if (sy == null) continue;
      const len = yTop - sy; if (len < 6) continue;
      if (len < 190) {
        const w = Math.max(3.5, 15 - len * 0.065), sw = Math.sin(t * 5 + xw) * 2;
        strings += `<path d="M ${xw} ${sy} Q ${xw + sw} ${(sy + yTop) / 2} ${xw} ${yTop}" fill="none" stroke="${TP.neba}" stroke-width="${w}" stroke-linecap="round"/><ellipse cx="${xw}" cy="${yTop}" rx="${w * 0.9 + 3}" ry="4" fill="${TP.neba}"/>`;
      } else if (len < 330) {
        const q = (len - 190) / 140;   // ちぎれて、テープのほうへ ちぢむ
        strings += `<path d="M ${xw} ${sy} L ${xw} ${sy + lerp(70, 10, q)}" stroke="${TP.neba}" stroke-width="6" stroke-linecap="round"/><circle cx="${xw}" cy="${sy + lerp(70, 10, q)}" r="${lerp(7, 4, q)}" fill="${TP.neba}"/>`;
      }
    }
    out += strings;
    out += `<path d="${neb.d}" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="4" stroke-linejoin="round"/>`;
    out += `<path d="${cel.d}" fill="${TP.cello}" stroke="${TP.celloDk}" stroke-width="4" stroke-linejoin="round"/>`;
    out += `<path d="M ${cel.A.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L ')}" fill="none" stroke="${TP.back}" stroke-width="7"/>`;
    // つまむ指
    const ang = Math.atan2(dir[1], dir[0]) * 180 / Math.PI;
    out += g(`<ellipse cx="0" cy="-34" rx="92" ry="44" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="6"/><ellipse cx="6" cy="58" rx="86" ry="40" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="6"/><rect x="60" y="-70" width="500" height="170" rx="60" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="6"/>`, { x: H[0], y: H[1], r: ang });
    // ひっぱる向き
    out += g(`<path d="M 0 0 L 110 0 M 82 -24 L 110 0 L 82 24" fill="none" stroke="${C.red}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`, { x: B[0] - dir[1] * -110 + dir[0] * 20, y: B[1] + dir[0] * -110 + dir[1] * 20, r: ang, o: prog(t, 0.6, 0.4) });
    // ラベル
    out += g(text(0, 0, 'かみ', { size: 56, w: 900, fill: '#a8915a' }), { x: 250, y: 800 });
    out += pop(badge('いとの ように のびる', { fill: '#b07a00', size: 48 }) + `<path d="M -40 44 L -90 130" stroke="#b07a00" stroke-width="8" stroke-linecap="round"/>`, t, cue(0) + 3.4, px + 420, 520, { end: cue(2) + 0.1 });
    const fO = prog(t, cue(2) + 0.4, 0.5);
    if (fO > 0) {
      // 糸が テープを 下へ ひきとめる
      [40, 88, 136].forEach((dx, i) => { out += g(`<path d="M 0 0 L 0 46 M -14 28 L 0 46 L 14 28" fill="none" stroke="#fff" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M 0 0 L 0 46 M -14 28 L 0 46 L 14 28" fill="none" stroke="${C.blueUi}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: px + dx + 24, y: (yAt(px + dx + 24) || 600) + 8 + Math.sin(t * 5 + i) * 4, o: fO }); });
      out += g(badge('のびる あいだ ちからを うけとめる', { fill: C.blueUi, size: 44 }), { x: 1330, y: 780, o: fO });
      out += pop(badge('はがすのに ちからが いる', { fill: C.red, size: 50 }), t, cue(2) + 3.6, 640, 250);
    }
    out += topBadge();
    // カメレオン（テープの上で のぞく）
    // カメレオンは 右（はがれる ほう）を向く：kidShow の絵を 左右うらがえして、吹き出しは べつに置く
    out += `<g transform="translate(660 0) scale(-1 1)">${kidShow('K', t, 330, 652, { s: 0.8, start: cue(1) - 0.9, n: 0, bubble: false, enter: 'drop' })}</g>`;
    out += talkBubble('K', 640, 390, 420, 520, 46);
    return out;
  },
});

// 7. 巻いてあるのに 引き出せるわけ：せなかの つるつる
SCENES.push({
  id: 'roll',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mv = eio(prog(t, cue(1) - 0.5, 0.9));
    const pull = eio(prog(t, cue(0) + 0.8, 3.2)) * 0.8 + 0.2 * eio(prog(t, cue(2) + 0.6, 2.0));
    const R = lerp(250, 190, mv), cx = lerp(620, 330, mv), cy = lerp(500, 500, mv);
    const tail = lerp(140, lerp(980, 250, mv), pull);
    out += g(tapeRoll(R, pull * 520 / 250 * 57.3, { tail }), { x: cx, y: cy });
    // つまむ指（右へ引く）
    out += g(`<ellipse cx="0" cy="-30" rx="70" ry="34" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="6"/><ellipse cx="4" cy="44" rx="66" ry="32" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="6"/>`, { x: cx + tail + 20, y: cy - R + 6, o: 1 - mv });
    out += g(text(0, 0, 'すーっ', { size: 60, w: 900, fill: C.blueUi }), { x: cx + tail * 0.55, y: cy - R - 70, o: Math.min(win(t, cue(0) + 1.2, cue(0) + 4.2, 0.3), 1 - mv) });
    out += pop(text(0, 0, '？', { size: 200, w: 900, fill: C.ochre }), t, cue(0) + 4.6, 1300, 520, { end: cue(1) - 0.3 });
    out += g(text(0, 0, 'ぐるぐる まいて あるのに…', { size: 50, w: 900 }), { x: 1250, y: 740, o: win(t, cue(0) + 2.0, cue(1) - 0.4, 0.3) });
    // 大きくして見る
    const zO = prog(t, cue(1) - 0.1, 0.5);
    if (zO > 0) {
      const ZX = 1060, ZY = 490, ZR = 300;
      const open = eio(prog(t, cue(2) + 0.5, 1.6));
      let z = `<clipPath id="rlz"><circle cx="${ZX}" cy="${ZY}" r="${ZR}"/></clipPath><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="${TP.air}"/>`;
      let lay = '';
      const LH = 132, nb = 54, ce = 62, bk = 16;
      const layer = (y, o = {}) => `<g transform="${o.tf || ''}"><rect x="${ZX - 420}" y="${y}" width="840" height="${bk}" fill="${TP.back}"/><rect x="${ZX - 420}" y="${y + bk}" width="840" height="${ce}" fill="${TP.cello}" stroke="${TP.celloDk}" stroke-width="3"/><rect x="${ZX - 420}" y="${y + bk + ce}" width="840" height="${nb}" fill="${TP.neba}" stroke="${TP.nebaDk}" stroke-width="3"/></g>`;
      const y0 = ZY - LH * 1.5 + 20;
      lay += layer(y0 + LH * 2) + layer(y0 + LH);
      lay += layer(y0, { tf: `rotate(${-13 * open} ${ZX - 330} ${y0 + LH})` });
      z += `<g clip-path="url(#rlz)">${lay}</g><circle cx="${ZX}" cy="${ZY}" r="${ZR}" fill="none" stroke="${C.blueUi}" stroke-width="16"/>`;
      // ロールの どこを見ているか
      z += `<circle cx="${cx}" cy="${cy - R * 0.76}" r="${R * 0.26}" fill="none" stroke="${C.blueUi}" stroke-width="8"/><path d="M ${cx + R * 0.2} ${cy - R * 0.95} L ${ZX - ZR * 0.72} ${ZY - ZR * 0.7} M ${cx + R * 0.2} ${cy - R * 0.56} L ${ZX - ZR * 0.86} ${ZY + ZR * 0.52}" stroke="${C.blueUi}" stroke-width="5" stroke-dasharray="12 10" fill="none"/>`;
      // なまえ
      const lab = (y, yl, s, col, dt, sub) => g(`<path d="M ${ZX + ZR - 70} ${y} L 1400 ${yl} L 1436 ${yl}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${ZX + ZR - 70}" cy="${y}" r="9" fill="${col}"/>` + text(1452, yl, s, { size: 44, w: 900, fill: col, anchor: 'start' }) + (sub ? text(1452, yl + 52, sub, { size: 32, w: 700, fill: C.muted, anchor: 'start' }) : ''), { o: prog(t, cue(1) + dt, 0.4) });
      const yy = y0 + LH;
      z += lab(yy + bk + ce + nb / 2, yy + 200, 'ねばねば', '#b07a00', 0.6);
      z += lab(yy + bk + ce / 2, yy + 100, 'セロハン', C.blueUi, 1.1);
      z += lab(yy + 8, yy - 60, 'せなかの くすり', TP.back, 2.0, '（ねばねばが つきにくい）');
      // つきにくい面
      const hk = win(t, cue(1) + 3.2, cue(2) + 0.4, 0.3);
      z += g(`<rect x="${ZX - 300}" y="${yy - 12}" width="600" height="${bk + 24}" rx="14" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="20 12" stroke-dashoffset="${-t * 40}"/>`, { o: hk });
      z += pop(text(0, 0, 'すっ', { size: 90, w: 900, fill: C.blueUi, extra: `stroke="${TP.air}" stroke-width="16" paint-order="stroke" stroke-linejoin="round"` }), t, cue(2) + 1.0, ZX + 150, y0 + LH - 50, { s: 0.8 });
      out += g(z, { o: zO });
      out += pop(badge('まいて あっても くっつきすぎない', { fill: C.accent, size: 48 }), t, cue(2) + 2.4, 1130, 120);
    }
    return out;
  },
});

// 8. ほこり・あぶら・水が はさまると 近づけない
SCENES.push({
  id: 'dust',
  draw(t) {
    const yP = 640, yPeak = yP + BUMP_MIN;
    const fK = prog(t, cue(0) + 0.6, 4.6), fx = lerp(100, 1820, fK);
    const off = eo(prog(t, cue(1) + 0.3, 0.7));
    const kAt = x => 0.34 * eio(clamp((fx - x + 70) / 260));
    let out = `<rect width="1920" height="1080" fill="${TP.air}"/>`;
    const zones = [[140, 620, 'ほこり', TP.dust], [730, 1200, 'あぶら', TP.oil], [1310, 1790, 'みず', TP.water]];
    out += crossSec({ yP, kAt, lift: 60 * off, gap: off > 0 ? null : [[730, 1200, TP.oil], [1310, 1790, TP.water]] });
    // はなれたあとは、あぶらと水は 紙の上に のこる
    if (off > 0) [[730, 1200, TP.oil], [1310, 1790, TP.water]].forEach(([a, b, col]) => {
      let d1 = '', d2 = '';
      for (let x = a; x <= b; x += 10) { const y = yP + bumpY(x); d1 += `${d1 ? ' L' : 'M'} ${x} ${Math.min(y, lerp(yPeak, y, 0.34)).toFixed(1)}`; d2 = ` L ${x} ${y.toFixed(1)}` + d2; }
      out += `<path d="${d1}${d2} Z" fill="${col}"/>`;
    });
    // ほこり
    for (let i = 0; i < 12; i++) {
      const x = 160 + i * 38 + rnd(i, 71) * 22, y = yP + bumpY(x) - 13;
      out += `<ellipse cx="${x}" cy="${y}" rx="${13 + rnd(i, 72) * 6}" ry="${11 + rnd(i, 73) * 4}" fill="${TP.dust}" transform="rotate(${rnd(i, 74) * 90} ${x} ${y})"/>`;
    }
    // 紙のふちを もう一度（あぶら・水の上に）
    let ed = ''; for (let x = 0; x <= 1920; x += 10) ed += `${ed ? ' L' : 'M'} ${x} ${(yP + bumpY(x)).toFixed(1)}`;
    out += `<path d="${ed}" fill="none" stroke="${TP.paperDk}" stroke-width="5"/>`;
    zones.forEach(([a, b, s, col], i) => {
      out += pop(badge(s, { fill: col, size: 50, pad: 40 }) + `<path d="M 0 -44 L 0 -84 M -14 -68 L 0 -84 L 14 -68" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, t, cue(0) + 0.3 + i * 1.1, (a + b) / 2, 790);
    });
    const fin = eo(prog(t, cue(0) + 0.1, 0.6)), fout = eio(prog(t, cue(0) + 5.3, 0.6));
    if (fin > 0 && fout < 1) out += g(finger({ w: 170, len: 900 }), { x: fx + 30, y: lerp(lerp(-200, yPeak - 58 - 64 + 6, fin), -260, fout), r: 14 });
    out += pop(badge('ねばねばが ちかづけない', { fill: C.blueUi, size: 50 }), t, cue(0) + 4.4, 960, 250, { end: cue(1) + 0.2 });
    out += pop(badge('くっつきにくい', { fill: C.red, size: 60, pad: 50 }), t, cue(1) + 0.6, 960, 250);
    out += g(text(0, 0, 'ぺろん', { size: 64, w: 900, fill: C.blueUi }), { x: 1500, y: 330, r: -8, o: prog(t, cue(1) + 0.7, 0.3) });
    out += topBadge();
    return out;
  },
});

// 9. 正解 と みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      let a = pop(card(1300, 170) + `<circle cx="-560" cy="0" r="50" fill="${C.accent}"/>` + text(-560, 3, '②', { size: 56, w: 900, fill: '#fff' }) +
        text(-470, 2, 'ねばねばが でこぼこに はいりこむ', { size: 56, w: 900, anchor: 'start' }), t, 0.4, 960, 440);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -130, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: 400, y: 440, o: ring, s: Math.max(back(ring), 0.001) });
      a += chipsRow([['おすと でこぼこに はいる', '#b07a00'], ['つぶが ちかづいて ひきあう', C.red], ['せなかは つきにくい', TP.back]], t, 960, 660, { start: 2.6, step: 1.2, size: 36, gap: 28 });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const n = (s, col) => `<circle r="38" fill="${col}"/>` + text(0, 3, s, { size: 44, w: 900, fill: '#fff' });
      const items = [
        [n('1', C.accent), 'いらない かみに、おなじ ながさの', 'テープを 2ほん はる', C.ink, 318],
        [n('2', C.accent), '1ぽんは ゆびで こする。', 'もう 1ぽんは のせるだけ', C.ink, 446],
        [n('3', C.accent), 'すこし まって、そっと はがして くらべる', null, C.ink, 556],
        [warnIcon(0.8), 'カッターの ギザギザに ゆびを あてない', null, C.red, 660],
        [warnIcon(0.8), 'テープを くちに いれない・かおに はらない', null, C.red, 764],
      ];
      items.forEach(([ic, s1, s2, col, y], i) => {
        b += pop(ic + (s2 ? text(70, -28, s1, { size: 46, w: 900, anchor: 'start', fill: col }) + text(70, 28, s2, { size: 46, w: 900, anchor: 'start', fill: col }) : text(70, 2, s1, { size: 46, w: 900, anchor: 'start', fill: col })), t, cue(i + 1), 170, y);
      });
      // 絵：紙に 2本のテープ
      const rubK = eio(prog(t, cue(2) + 0.6, 1.6)), peelK = eio(prog(t, cue(3) + 1.2, 1.8));
      let p = `<rect x="-250" y="-190" width="500" height="380" rx="6" fill="${TP.paper}" filter="url(#shadow)"/>`;
      // 上：こする
      p += `<clipPath id="lkA"><rect x="-220" y="-150" width="${40 + 360 * rubK}" height="120"/></clipPath><clipPath id="lkB"><rect x="${-180 + 360 * rubK}" y="-150" width="460" height="120"/></clipPath>`;
      p += `<g clip-path="url(#lkA)">${tapeStrip(-180, 180, -90, 64, { o: 0.32 })}</g><g clip-path="url(#lkB)">${tapeStrip(-180, 180, -90, 64, { fill: '#f1f9fc', o: 0.85 })}</g>`;
      // 下：のせるだけ（はがすと すぐ めくれる）
      p += `<g transform="translate(-180 70) skewY(${-7 * peelK}) translate(180 -70)">${tapeStrip(-180, 180, 70, 64, { fill: '#f1f9fc', o: 0.85 })}</g>`;
      p += text(0, -156, 'こする', { size: 34, w: 900, fill: C.red }) + text(0, 150, 'のせるだけ', { size: 34, w: 900, fill: C.blueUi });
      const fo = win(t, cue(2) + 0.3, cue(2) + 2.6, 0.3);
      if (fo > 0) p += g(finger({ nail: true, w: 70, len: 500 }), { x: -180 + 360 * rubK, y: -86, r: 160, o: fo });
      b += pop(p, t, cue(1) + 0.6, 1560, 400);
      b += pop(text(0, 0, 'どっちが はがれにくい？', { size: 40, w: 900, fill: C.ochre }), t, cue(3) + 0.4, 1560, 640);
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「テープ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
    // 左に立つ子は動画ごとに変わる（END_SWAP）。動きも kidShow が動画ごとに選ぶ
    const [kL, kR] = END_SWAP ? ['B', 'S'] : ['S', 'B'];
    out += kidShow(kL, t, 150, 1060, { s: 0.52, start: 0.8, n: 0, bubble: false });
    out += kidShow(kR, t, 310, 1060, { s: 0.52, start: 1.0, n: 1, bubble: false });
    out += pop(chameleon(NOW.t, { holdLens: true }), t, 1.2, 1660, 1040, { s: 0.7 });
    // 左の子の吹き出しは頭の上、右の子の吹き出しは右どなり（しっぽは顔をさす）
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
