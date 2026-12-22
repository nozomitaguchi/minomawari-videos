// ---------- ティッシュ の道具 ----------
const TP = {
  room: '#fbefd9', table: '#dcc096', tableDk: '#b99a6c', box: '#7fb7d9', boxDk: '#3f7ea8', boxLt: '#b9dcee', boxIn: '#eef5f9', film: '#e6f2f8',
  red: '#e8503a', blue: '#2f7fd0', yellow: '#eeb100', yellowDk: '#a67c00', gray: '#b4bcc5', grayDk: '#7d8791', tissue: '#ffffff', tissueLn: '#aab3bd',
  skin: '#f6cfa8', skinDk: '#d9a273',
};
const TCOL = [TP.red, TP.blue, TP.yellow, TP.gray, TP.gray, TP.gray, TP.gray, TP.gray];
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
const roomBg = () => `<rect width="1920" height="1080" fill="${TP.room}"/>`;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="9" fill="${col}"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// いくつかの くぎりを じゅんに たどる： [はじめ, おわり, v0, v1]
const ramp = (t, segs) => { let v = segs[0][2]; for (const [a, b, v0, v1] of segs) if (t >= a) v = lerp(v0, v1, eio(prog(t, a, b - a))); return v; };

// ---- はこを よこから きった ところ ----
//   げんてん＝とりだしぐち（はこの うえの まんなか）。かみは k が ぐうすうなら みぎに はし、ひだりに おりめ。きすうは ぎゃく。
//   u: 0 = たたんだ まま ／ 0〜1 = まえの はしが くちへ ひかれて かおを だす ／ 1〜2 = うえの はんぶんが めくれる ／
//      2〜3 = うしろの はんぶんが すべる ／ 3〜4 = くちへ のぼって ぬける
const TS = { H: 260, IN: 20, D: 26, Y0: 70, TIP: 150 };
function sheetGeo(k, Y0, D) { const sg = k % 2 === 0 ? 1 : -1; return { sg, yT: Y0 + (k === 0 ? 0 : 2 * k - 1) * D, yL: Y0 + (2 * k + 2) * D }; }
function sheetPath(k, u, { Y0 = TS.Y0, D = TS.D, q = null } = {}) {
  const { sg, yT, yL } = sheetGeo(k, Y0, D), H = TS.H, ex = sg * (H - TS.IN), fx = -sg * H, dE = Math.hypot(ex, yT);
  const arc = (yA, yB) => { const r = Math.abs(yB - yA) / 2; return r < 1 ? ` L ${F1(fx)} ${F1(yB)}` : ` A ${F1(r)} ${F1(r)} 0 0 ${sg > 0 ? 1 : 0} ${F1(fx)} ${F1(yB)}`; };
  const up = h => ` Q ${F1(sg * Math.min(14, h * 0.12))} ${F1(-h * 0.5)} 0 ${F1(-h)}`;
  const q1 = dE + TS.TIP, tx1 = ex - sg * q1 * 0.35;
  let d, tip, tail;
  if (u <= 1 || q !== null) {
    const qq = q !== null ? q : u * q1, tx = ex - sg * Math.max(0, qq) * 0.35;
    d = `M ${F1(tx)} ${F1(yL)} L ${F1(fx)} ${F1(yL)}` + arc(yL, yT) + ` L ${F1(ex)} ${F1(yT)}`;
    const kx = 1 - clamp(qq / dE); tip = [ex * kx, yT * kx];
    if (qq > 0) d += ` L ${F1(tip[0])} ${F1(tip[1])}`;
    if (qq > dE) { d += up(qq - dE); tip = [0, -(qq - dE)]; }
    tail = [tx, yL];
  } else if (u <= 2) {
    const a = u - 1, xl = lerp(ex, fx, a), h = lerp(TS.TIP, TS.TIP + 20, a);
    d = `M ${F1(tx1)} ${F1(yL)} L ${F1(fx)} ${F1(yL)}` + arc(yL, yT) + ` L ${F1(xl)} ${F1(yT)} L 0 0` + up(h); tip = [0, -h]; tail = [tx1, yL];
  } else if (u <= 3) {
    const b = u - 2, tx = lerp(tx1, fx, b), yy = lerp(yT, yL, clamp(b * 4)), h = lerp(TS.TIP + 20, TS.TIP + 35, b);
    d = `M ${F1(tx)} ${F1(yL)} L ${F1(fx)} ${F1(yL)}` + arc(yL, yy) + ` L 0 0` + up(h); tip = [0, -h]; tail = [tx, yL];
  } else {
    const c = clamp(u - 3), h = lerp(TS.TIP + 35, TS.TIP + 45, c);
    d = `M ${F1(fx * (1 - c))} ${F1(yL * (1 - c))} L 0 0` + up(h); tip = [0, -h]; tail = [fx * (1 - c), yL * (1 - c)];
  }
  return { d, tip, tail, yT, yL, sg };
}
function tstack(us, { n = 6, cols = TCOL, op = [], Y0 = TS.Y0, D = TS.D, box = true, bottom = null, fly = {}, qs = {} } = {}) {
  const H = TS.H, X = H + 50, yB = bottom ?? (Y0 + (2 * (n - 1) + 2) * D + 50);
  let s = '', info = [];
  if (box) s += `<rect x="${-X}" y="0" width="${2 * X}" height="${yB}" rx="10" fill="${TP.boxIn}"/>`;
  for (let k = n - 1; k >= 0; k--) {
    const p = sheetPath(k, us[k] || 0, { Y0, D, q: qs[k] ?? null }); info[k] = p;
    const o = op[k] ?? 1, f = fly[k];
    const body = `<path d="${p.d}" fill="none" stroke="${TP.boxIn}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="${p.d}" fill="none" stroke="${cols[k]}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += f ? g(body, { y: f[0], o: o * f[1] }) : g(body, { o });
  }
  if (box) s += `<path d="M -22 0 L ${-X} 0 L ${-X} ${yB} L ${X} ${yB} L ${X} 0 L 22 0" fill="none" stroke="${TP.boxDk}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>`;
  return { s, info, yB };
}
// ---- そとから みた はこ（げんてん＝うえの めんの てまえの ふち の まんなか） ----
const tissueShape = (col = TP.tissue) => `<path d="M -105 0 Q -150 -90 -74 -190 Q -40 -150 -8 -216 Q 30 -160 72 -202 Q 150 -100 105 0 Z" fill="${col}" stroke="${TP.tissueLn}" stroke-width="6" stroke-linejoin="round"/><path d="M -30 -20 Q -40 -110 -10 -180 M 40 -16 Q 60 -100 62 -170" fill="none" stroke="${TP.tissueLn}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>`;
const tissueAt = (x, y, sy = 1, sx = 1, r = 0, o = 1, col = TP.tissue) => (sy <= 0.01 || o <= 0) ? '' : `<g transform="translate(${F1(x)} ${F1(y)}) rotate(${F1(r)}) scale(${F1(sx * 100) / 100} ${F1(sy * 100) / 100})" opacity="${F1(o * 100) / 100}">${tissueShape(col)}</g>`;
function boxOut(inner = '', { w = 620, h = 200 } = {}) {
  let s = `<path d="M ${-w / 2 + 44} -50 L ${w / 2 - 44} -50 L ${w / 2} 0 L ${-w / 2} 0 Z" fill="${TP.boxLt}" stroke="${TP.boxDk}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<ellipse cx="0" cy="-25" rx="${w * 0.27}" ry="14" fill="${TP.film}" stroke="${TP.boxDk}" stroke-width="5"/><line x1="${-w * 0.2}" y1="-25" x2="${w * 0.2}" y2="-25" stroke="${TP.boxDk}" stroke-width="4" stroke-linecap="round"/>`;
  s += inner;
  s += `<rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="14" fill="${TP.box}" stroke="${TP.boxDk}" stroke-width="6"/><rect x="${-w / 2 + 3}" y="${h * 0.56}" width="${w - 6}" height="${h * 0.2}" fill="#fff" opacity="0.5"/>`;
  [[-200, 56, 20], [-120, 96, 12], [150, 60, 16], [220, 100, 22], [10, 70, 12]].forEach(([x, y, r]) => { s += `<circle cx="${x * w / 620}" cy="${y * h / 200}" r="${r}" fill="#fff" opacity="0.55"/>`; });
  return s;
}
const SLOT_Y = -25;
// ゆびで つまむ て（げんてん＝つまんだ ところ）
const hand = (x, y, s = 1, o = 1) => g(`<rect x="-38" y="-118" width="36" height="128" rx="18" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="5" transform="rotate(13 -18 0)"/><rect x="2" y="-118" width="36" height="128" rx="18" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="5" transform="rotate(-13 18 0)"/><path d="M -70 -110 Q -80 -200 0 -206 Q 80 -200 70 -110 Q 40 -86 0 -90 Q -40 -86 -70 -110 Z" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="5" stroke-linejoin="round"/>`, { x, y, s, o });
// はこの うら（Sのじの きりこみ）
const boxBottom = (w = 460, h = 220) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="14" fill="${TP.box}" stroke="${TP.boxDk}" stroke-width="6"/>` +
  `<path d="M 40 -45 C 10 -75 -50 -60 -40 -20 C -30 10 40 0 40 35 C 40 70 -20 75 -45 50" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="M 40 -45 C 10 -75 -50 -60 -40 -20 C -30 10 40 0 40 35 C 40 70 -20 75 -45 50" fill="none" stroke="${TP.boxDk}" stroke-width="6" stroke-linecap="round" stroke-dasharray="14 10"/>`;
const spark = (x, y, r, o) => o <= 0 ? '' : `<path d="M ${F1(x - r)} ${F1(y)} L ${F1(x - r * 0.3)} ${F1(y - r * 0.5)} L ${F1(x)} ${F1(y + r * 0.2)} L ${F1(x + r * 0.4)} ${F1(y - r * 0.5)} L ${F1(x + r)} ${F1(y)}" fill="none" stroke="#f07c00" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="${F1(o)}"/>`;
const shelf = () => `<rect y="834" width="1920" height="246" fill="#ecd9b6"/><rect x="380" y="768" width="34" height="68" fill="${TP.tableDk}"/><rect x="1246" y="768" width="34" height="68" fill="${TP.tableDk}"/><rect x="300" y="740" width="1060" height="34" rx="10" fill="${TP.table}" stroke="${TP.tableDk}" stroke-width="5"/>`;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c3 = cue(3);
    const BX = 830, BY = 540, tp = mid(0, 0.55);
    let out = roomBg() + shelf();
    const k = prog(t, tp, 0.7), pk = eo(k);
    const pop2 = eo(prog(t, tp + 0.12, 0.5)) * (1 + 0.14 * Math.sin(prog(t, c1 + 0.5, 0.9) * Math.PI * 3) * (1 - prog(t, c1 + 0.5, 0.9)));
    const x1 = lerp(0, 330, pk), y1 = lerp(SLOT_Y, -330, pk);
    let inner = tissueAt(0, SLOT_Y, pop2) + tissueAt(x1, y1, 1, 1, 30 * pk, 1 - prog(t, tp + 0.5, 0.4));
    out += g(boxOut(inner), { x: BX, y: BY });
    // て
    const hIn = eo(prog(t, tp - 0.8, 0.6)), hO = Math.min(prog(t, tp - 0.8, 0.3), 1 - prog(t, tp + 0.5, 0.4));
    out += hand(BX + x1 - 6, BY + y1 - 196 - (1 - hIn) * 160, 0.9, hO);
    out += g(text(0, 0, 'しゅっ', { size: 84, w: 900, fill: C.ochre }), { x: 1260, y: 330, r: -10, o: win(t, tp + 0.1, tp + 1.5, 0.25) });
    out += tag(BX + 30, BY - 210, 440, 250, 'つぎの 1まい', win(t, c1 + 0.7, c3 - 0.2, 0.3), { col: TP.boxDk, size: 46 });
    out += kidShow('S', t, 1640, 834, { s: 0.55, start: c1 + 0.5, n: 0, look: [-6, -2], side: 'left' });
    [[330, 300, 120, -12], [1200, 280, 130, 10], [560, 470, 100, 8]].forEach(([x, y, sz, r], i) => {
      out += g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="${TP.room}" stroke-width="16" paint-order="stroke"` }), { x, y: y + Math.sin(t * 3 + i) * 6, r, o: win(t, c3 + 0.4 + i * 0.5, cueE(3) + 0.6, 0.3) });
    });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 180);
      out += g(`<text x="0" y="0" font-size="120" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${TP.boxDk}">ティッシュ</tspan>は、</text>`, { x: 960, y: 340, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="96" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして <tspan fill="${C.red}">つぎの 1まい</tspan>が でてくるの？</text>`, { x: 960, y: 500, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(g(boxOut(tissueAt(0, SLOT_Y, 1)), { s: 0.62 }), t, t0 + 1.8, 960, 740);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'どうして でて くるのかな？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', ['かみと かみが、たがいちがいに はさまって いるから']], ['②', ['はこの そこに、かみを おしあげる ばねが あるから']], ['③', ['かみと かみが、のりで すこしだけ くっついて いるから']]];
    const cur = curLine(), osz = Math.min(...opts.flatMap(([, L]) => L.map(s => fit(s, 1040, 46))));
    opts.forEach(([n, L], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        L.map((s, j) => text(-460, 2 + (j - (L.length - 1) / 2) * (osz + 14), s, { size: osz, w: 700, anchor: 'start' })).join(''), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(g(boxOut(tissueAt(0, SLOT_Y, 1)), { s: 0.34 }), t, cue(0) + 0.6, 1680, 300);
    out += kidShow('B', t, 1720, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// よこから きった ず の おきば
const OX = 760, OY = 270, OS = 1.2;
const LY = i => OY + (TS.Y0 + i * TS.D) * OS, PXs = x => OX + x * OS, PYs = y => OY + y * OS;

// 3. こうごに はさまる
SCENES.push({
  id: 'fold',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    const cut = prog(t, c0 + 0.4, 0.8);
    const kc = [prog(t, mid(0, 0.58), 0.4), prog(t, mid(0, 0.74), 0.4), prog(t, mid(0, 0.88), 0.4)];
    const cols = TCOL.map((c, i) => i < 3 ? mix(TP.gray, c, kc[i]) : c);
    const f1 = win(t, c1, c2 - 0.1, 0.3), f2 = win(t, c2, c3 - 0.1, 0.3), f3 = win(t, c3, mid(3, 0.55), 0.3);
    const op = [0, 1, 2, 3, 4, 5].map(k => 1 - 0.82 * (f1 * (k === 0 ? 0 : 1) + f2 * (k <= 1 ? 0 : 1) + f3 * (k === 1 || k === 2 ? 0 : 1)));
    const st = tstack([0, 0, 0, 0, 0, 0], { cols, op });
    if (cut < 1) out += g(boxOut(), { x: OX, y: OY + 30, s: OS, o: 1 - cut });
    out += g(st.s, { x: OX, y: OY, s: OS, o: cut });
    out += g(ctext(OX, 200, 'はこを よこから きって みた ところ', { size: 40, w: 900, fill: C.muted }), { o: prog(t, c0 + 1.0, 0.4) });
    const RX = PXs(260), LX = PXs(-260);
    // いろの なまえ
    const nO = i => win(t, mid(0, [0.58, 0.74, 0.88][i]), c1 - 0.2, 0.3);
    out += tag(RX - 60, LY(0), 1340, 300, 'あか', nO(0), { col: TP.red, size: 50 });
    out += tag(RX + 22, (LY(1) + LY(4)) / 2, 1340, 430, 'あお', nO(1), { col: TP.blue, size: 50 });
    out += tag(RX - 60, LY(6), 1340, 560, 'きいろ', nO(2), { col: TP.yellowDk, size: 50 });
    // ふたつおり
    out += tag(LX - 16, (LY(0) + LY(2)) / 2, 190, 250, 'ふたつおり', win(t, c1 + 0.5, c2 - 0.2, 0.3), { col: TP.red, size: 46 });
    out += tag(PXs(60), LY(0), 1400, 290, 'あかの うえ', win(t, c1 + 1.0, c2 - 0.2, 0.3), { col: TP.red, size: 42 });
    out += tag(PXs(60), LY(2), 1400, 470, 'あかの した', win(t, c1 + 1.4, c2 - 0.2, 0.3), { col: TP.red, size: 42 });
    out += tag(PXs(40), LY(1), 1450, 380, 'あおの まえの はんぶん', win(t, c2 + 1.4, c3 - 0.2, 0.3), { col: TP.blue, size: 42 });
    out += tag(PXs(40), LY(3), 1450, 480, 'きいろの まえの はんぶん', win(t, c3 + 1.2, mid(3, 0.55), 0.3), { col: TP.yellowDk, size: 42 });
    out += pop(badge('こうごに かみあう', { fill: C.accent, size: 52, pad: 42 }), t, mid(3, 0.6), 1500, 300);
    out += kidShow('B', t, 1560, 830, { s: 0.58, start: cue(4) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 4. こすれる ちからで ひっぱる
SCENES.push({
  id: 'friction',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    let out = roomBg() + topBadge();
    const uR = ramp(t, [[c0 + 0.6, c0 + 1.6, 0, 1], [c0 + 1.6, cueE(0) + 0.4, 1, 2], [c1 + 0.3, cueE(1), 2, 2.3], [c2 + 0.2, cueE(2) - 0.2, 2.3, 3.45], [c3, cueE(3) + 1.0, 3.45, 3.6]]);
    const uB = ramp(t, [[c1 + 0.3, cueE(1), 0, 0.1], [c2 + 0.2, cueE(2) - 0.2, 0.1, 0.8], [c3, cueE(3) + 1.0, 0.8, 0.84]]);
    const st = tstack([uR, uB, 0, 0, 0, 0]);
    out += g(st.s, { x: OX, y: OY, s: OS });
    const R = st.info[0], B = st.info[1];
    const hx = PXs(R.tip[0]), hy = PYs(R.tip[1]);
    out += hand(hx, hy + 14 - (1 - eo(prog(t, c0 + 0.1, 0.5))) * 200, 0.8, prog(t, c0 + 0.1, 0.3));
    out += g(arrow2(PXs(0) + 150, OY - 30, PXs(0) + 150, OY - 190, TP.red, 16) + text(PXs(0) + 190, OY - 110, 'ひきあげる', { size: 46, w: 900, fill: TP.red, anchor: 'start' }), { o: win(t, c0 + 1.2, c1 - 0.2, 0.3) });
    // こすれる ところ
    const rO = win(t, c1 + 0.6, cueE(2) - 0.4, 0.3);
    if (rO > 0) [-200, -120, -40, 40, 120].forEach((x, i) => { if (x < R.tail[0] - 16 && x > -230) out += spark(PXs(x), (LY(1) + LY(2)) / 2, 24, rO * (0.55 + 0.45 * Math.sin(t * 13 + i * 2))); });
    out += tag(PXs(Math.min(120, R.tail[0] - 30)), LY(2), 1440, 560, 'あかの うしろ', win(t, c1 + 0.9, c2 - 0.2, 0.3), { col: TP.red, size: 44 });
    out += tag(PXs(170), LY(1), 1440, 330, 'あおの まえ', win(t, mid(1, 0.42), c2 - 0.2, 0.3), { col: TP.blue, size: 44 });
    out += pop(badge('こすれる', { fill: C.ochre, size: 54, pad: 42 }), t, mid(1, 0.72), 1440, 445, { end: c2 - 0.2 });
    out += tag(PXs(B.tip[0]) + 8, PYs(B.tip[1]) + 6, 300, 230, 'あおも いっしょに', win(t, mid(2, 0.5), c3 - 0.2, 0.3), { col: TP.blue, size: 44 });
    out += pop(card(620, 230) + ctext(0, -48, 'こすれる ちから', { size: 50, w: 900 }) + ctext(0, 44, '＝「まさつ」', { size: 64, w: 900, fill: C.red }), t, c3 + 0.5, 1500, 420);
    return out;
  },
});

// 5. とりだしぐちが ひきとめる
SCENES.push({
  id: 'stop',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3), c4 = cue(4);
    let out = roomBg() + topBadge();
    const uR = ramp(t, [[c2 + 0.3, c2 + 1.6, 3.6, 4]]), uB = ramp(t, [[c2 + 0.3, c2 + 1.6, 0.84, 1]]);
    const fk = eio(prog(t, c2 + 1.6, 1.0));
    const st = tstack([uR, uB, 0, 0, 0, 0], { fly: { 0: [-260 * fk, 1 - prog(t, c2 + 2.0, 0.6)] } });
    out += g(st.s, { x: OX, y: OY, s: OS });
    const R = st.info[0], B = st.info[1];
    out += hand(PXs(R.tip[0]), PYs(R.tip[1]) + 14 - 260 * fk * OS, 0.8, 1 - prog(t, c2 + 2.0, 0.6));
    // ぜんぶ ずるずる？
    const zO = win(t, c0 + 0.6, c1 - 0.2, 0.3);
    if (zO > 0) {
      let ch = ''; for (let i = 3; i >= 0; i--) ch += tissueAt(i * 96, SLOT_Y - i * 150, 1, 0.8, 16);
      out += g(card(560, 520) + g(boxOut(ch, {}), { x: -90, y: 150, s: 0.42 }) + ctext(-60, -200, 'ぜんぶ ずるずる…？', { size: 44, w: 900, fill: C.red }), { x: 1540, y: 440, o: zO });
    }
    // せまい くち
    const sO = win(t, c1 + 0.3, c4 - 0.2, 0.3);
    out += g(`<circle r="${F1(62 + Math.sin(t * 4) * 4)}" fill="none" stroke="${C.red}" stroke-width="9"/>`, { x: OX, y: OY, o: sO });
    out += tag(OX + 50, OY - 36, 1420, 300, 'せまい とりだしぐち', win(t, c1 + 0.6, c3 - 0.2, 0.3), { col: C.red, size: 46 });
    out += tag(PXs(-150), (LY(1) + LY(2)) / 2 - 40, 300, 210, 'かさなりが ほどける', win(t, mid(2, 0.5), c3 - 0.2, 0.3), { col: C.ink, size: 42 });
    // しめつける
    const qO = win(t, c3 + 0.5, c4 - 0.2, 0.3);
    out += g(arrow2(OX - 170, OY, OX - 44, OY, C.red, 16) + arrow2(OX + 170, OY, OX + 44, OY, C.red, 16), { o: qO });
    out += pop(badge('しめつけて とめる', { fill: C.red, size: 52, pad: 42 }), t, c3 + 0.9, 1440, 320, { end: c4 - 0.2 });
    out += tag(OX + 10, OY - 90, 1400, 200, 'うえだけ そとに のこる', prog(t, c4 + 0.6, 0.3), { col: TP.blue, size: 46 });
    out += kidShow('K', t, 1620, 800, { s: 0.7, start: cue(5) - 1.3, n: 0, side: 'left' });
    return out;
  },
});

// 6. くちの ひろさの つりあい
SCENES.push({
  id: 'slot',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2);
    let out = roomBg() + topBadge();
    const lid = gp => `<rect x="-270" y="46" width="540" height="150" fill="${TP.boxIn}"/><path d="M -270 196 L -270 40 L ${-gp} 40 M ${gp} 40 L 270 40 L 270 196" fill="none" stroke="${TP.boxDk}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`;
    // A：ゆびが はいる
    const fy = lerp(-70, 120, eio(prog(t, c0 + 1.2, 1.2)));
    let a = card(700, 500) + `<g transform="translate(0 -40)">` + lid(52) +
      `<rect x="-34" y="${F1(fy - 300)}" width="68" height="300" rx="34" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="5"/><path d="M -20 ${F1(fy - 14)} Q 0 ${F1(fy - 50)} 20 ${F1(fy - 14)}" fill="#fff" stroke="${TP.skinDk}" stroke-width="4" opacity="0.8"/>` +
      g(arrow2(-70, 0, -170, 0, C.accent, 14) + arrow2(70, 0, 170, 0, C.accent, 14), { y: -10, o: prog(t, c0 + 2.4, 0.3) }) + `</g>`;
    a += `<clipPath id="slA"><rect x="-350" y="-250" width="700" height="500" rx="28"/></clipPath>`;
    out += pop(`<g clip-path="url(#slA)">${a}</g>` + ctext(0, 196, 'ゆびが はいる ひろさ', { size: 46, w: 900, fill: C.accent }), t, c0 + 0.3, 480, 420);
    // B：かみを しめつける
    const py = lerp(0, 1, eio(prog(t, c1 + 1.2, 1.2)));
    let b = card(700, 500) + `<g transform="translate(0 -40)">` + lid(15) +
      `<path d="M -190 150 L -40 132 Q 0 126 0 90 L 0 ${F1(40 - 150 * py)}" fill="none" stroke="${TP.blue}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` +
      g(arrow2(-190, 0, -44, 0, C.red, 14) + arrow2(190, 0, 44, 0, C.red, 14), { y: -6, o: prog(t, c1 + 2.4, 0.3) }) + `</g>`;
    out += pop(b + ctext(0, 196, 'かみを 1まいずつ わける せまさ', { size: fit('かみを 1まいずつ わける せまさ', 620, 46, 900), w: 900, fill: C.red }), t, c1 + 0.2, 1440, 420);
    // つりあい
    const ang = 9 * Math.sin((t - c2) * 3.2) * Math.exp(-Math.max(0, t - c2 - 0.4) * 0.9);
    out += pop(`<path d="M 0 0 L -44 70 L 44 70 Z" fill="${C.ochre}"/>` + g(`<rect x="-112" y="-10" width="224" height="20" rx="10" fill="${C.ink}"/><circle cx="-92" cy="-30" r="22" fill="${C.accent}"/><circle cx="92" cy="-30" r="22" fill="${C.red}"/>`, { r: ang }), t, c2 + 0.3, 960, 400);
    out += pop(badge('この つりあいで、くちの かたちが きまる', { fill: C.ink, size: 46, pad: 40 }), t, c2 + 1.4, 960, 760);
    return out;
  },
});

// 7. ときどき なかに おちる
SCENES.push({
  id: 'fall',
  draw(t) {
    const c0 = cue(0), c1 = cue(1), c2 = cue(2), c3 = cue(3);
    const FX = 600, FY = 170, n = 4, D = TS.D;
    let out = roomBg() + topBadge();
    const L = eio(prog(t, c3 + 1.4, 1.8)), Y0 = lerp(270, 120, L), yB = 270 + 8 * D + 26;
    const dE = Math.hypot(TS.H - TS.IN, Y0);
    const drop = eio(prog(t, c0 + 1.6, 0.9));
    const q = lerp(dE + 90, 46, drop);
    const st = tstack([0, 0, 0, 0], { n, cols: [TP.blue, TP.yellow, TP.gray, TP.gray], Y0, D, bottom: yB, qs: { 0: q } });
    let a = st.s;
    // そこの ふた（Sのじの きりこみを おしこむ）
    const rise = Math.max(0, yB - (Y0 + 8 * D + 16));
    if (L > 0) {
      a += `<line x1="-130" y1="${yB}" x2="30" y2="${F1(yB - rise)}" stroke="${TP.boxDk}" stroke-width="14" stroke-linecap="round"/>`;
      a += `<rect x="-6" y="${F1(yB - rise + 16)}" width="56" height="${F1(rise + 110)}" rx="28" fill="${TP.skin}" stroke="${TP.skinDk}" stroke-width="5"/>`;
    }
    out += g(a, { x: FX, y: FY });
    const B = st.info[0];
    out += tag(FX + B.tip[0] + 4, FY + B.tip[1] + 4, 1150, 250, 'なかに おちた', win(t, c0 + 2.6, c1 - 0.2, 0.3), { col: TP.blue, size: 48 });
    // たかい はこ・すくない なかみ
    const hO = win(t, c1 + 0.3, c2 - 0.2, 0.3);
    out += g(arrow2(FX + 370, FY + 150, FX + 370, FY + 8, C.red, 12) + arrow2(FX + 370, FY + 150, FX + 370, FY + 262, C.red, 12), { o: hO });
    out += g(text(FX + 410, FY + 140, 'はこが たかい', { size: 50, w: 900, fill: C.red, anchor: 'start' }), { o: hO });
    out += tag(FX + 200, FY + 270 + 4 * D, 1300, 560, 'なかみが すくない', win(t, mid(1, 0.4), c2 - 0.2, 0.3), { col: C.ink, size: 48 });
    // はこの うら
    const cO = prog(t, c2 + 0.3, 0.4);
    if (cO > 0) {
      let cd = card(640, 470) + ctext(0, -176, 'はこの うら', { size: 44, w: 900, fill: TP.boxDk }) + g(boxBottom(), { y: -20 }) + ctext(0, 170, 'Sのじの きりこみ', { size: 46, w: 900 });
      cd += g(`<circle r="76" fill="none" stroke="${C.red}" stroke-width="9"/>`, { y: -20, o: win(t, mid(2, 0.5), c3 + 0.4, 0.3) });
      out += g(cd, { x: 1440, y: 450, o: cO });
    }
    out += g(text(FX + 70, FY + yB + 70, 'おしこむ', { size: 46, w: 900, fill: C.red, anchor: 'start' }), { o: prog(t, c3 + 1.2, 0.3) });
    out += tag(FX + B.tip[0] + 4, FY + B.tip[1] + 4, 1000, 120, 'とりだしやすく なる', prog(t, c3 + 3.4, 0.3), { col: C.accent, size: 46 });
    return out;
  },
});

// 8. せいかいと みてみよう
const flat3 = () => [TP.red, TP.blue, TP.yellow].map((c, i) => `<line x1="-240" y1="${i * 34}" x2="240" y2="${i * 34}" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`).join('');
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -590, L1 = 'かみと かみが、たがいちがいに はさまって いるから', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const uB = ramp(t, [[3.2, 5.4, 0, 0.9]]), uR = ramp(t, [[2.6, 3.2, 1, 2], [3.2, 5.4, 2, 3.7]]);
      a += pop(g(tstack([uR, uB, 0], { n: 3, box: false }).s, { y: -60, s: 0.9 }), t, 1.8, 960, 640);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'いろの ちがう かみを 3まい よういする', C.ink, cue(1)],
        [dot(C.accent), 'かさねる だけ と、はさむ で くらべる', C.ink, cue(2)],
        [dot(C.ochre), '1まいめを ひくと、つぎは うごく？', C.ink, cue(3)],
        [dot(C.redUi), 'はこの うらに Sのじの きりこみ ある？', C.ink, cue(4)],
        [dot(C.blueUi), 'ティッシュは つかう ぶんだけ だす', C.ink, cue(5)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 120, 310 + i * 98); });
      const PX = 1560, PY = 480, W = 560, H = 520, cd = () => card(W, H, { fill: TP.room });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + [[TP.red, -120, -14], [TP.blue, 0, 4], [TP.yellow, 120, 16]].map(([c, x, r]) => `<rect x="-80" y="-110" width="160" height="220" rx="8" fill="${c}" stroke="#fff" stroke-width="6" transform="translate(${x} 10) rotate(${r})"/>`).join('') + ctext(0, -200, 'いろの かみ 3まい', { size: 38, w: 900, fill: C.ink }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + ctext(0, -208, 'かさねる だけ', { size: 36, w: 900, fill: C.muted }) + g(flat3(), { y: -160, s: 0.8 }) + `<line x1="-240" y1="-40" x2="240" y2="-40" stroke="${C.muted}" stroke-width="3" stroke-dasharray="10 10" opacity="0.5"/>` +
        ctext(0, 0, 'ふたつおりで はさむ', { size: 36, w: 900, fill: C.accent }) + g(tstack([0, 0, 0], { n: 3, box: false }).s, { y: -10, s: 0.8 }), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) {
        const kk = eio(prog(t, cue(3) + 0.8, 2.6));
        b += g(cd() + g(tstack([1 + kk * 1.25, 0, 0], { n: 3, box: false }).s, { y: -40, s: 0.8 }) + g(arrow2(70, -90, 70, -190, TP.red, 12)) + g(text(0, 0, '？', { size: 90, w: 900, fill: TP.blue }), { x: -180, y: -110 + Math.sin(t * 3) * 6 }) + ctext(0, 215, 'つぎの かみは うごく？', { size: 38, w: 900, fill: TP.blue }), { x: PX, y: PY, o: p3 });
      }
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) b += g(cd() + ctext(0, -200, 'はこの うら', { size: 38, w: 900, fill: TP.boxDk }) + g(boxBottom(), { y: 0, s: 0.95 }) + ctext(0, 200, 'Sのじの きりこみ', { size: 38, w: 900 }), { x: PX, y: PY, o: p4 });
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) b += g(cd() + g(boxOut(tissueAt(0, SLOT_Y, 1)), { y: 20, s: 0.62 }) + ctext(0, 215, 'つかう ぶんだけ', { size: 40, w: 900, fill: C.accent }), { x: PX, y: PY, o: p5 });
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
    const pg = 'くわしくは サイトの「ティッシュは なぜ つぎの かみも でるの？」へ ／ 出典は 概要欄に';
    out += g(text(0, 0, pg, { size: fit(pg, 1160, 30), w: 700, fill: '#d9e6dc' }), { x: 1040, y: 778, o: prog(t, 2.0, 0.5) });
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
