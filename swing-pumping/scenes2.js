// ブランコは、こぐとどうして高くなるの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const SW = { chain: '#8b9199', seat: '#9a6a3a', frame: '#6f7f8c', skin: '#f6d6bd', hair: '#3a2a22', shirt: '#e0715f', shirt2: '#5f9e86', pants: '#35657f', shoe: '#6b4a3a',
  add: '#e8762c', mul: '#2f7de1', sky: '#e3f3fb', grass: '#a9d48f', grassDk: '#93c478', mark: '#f6b500' };
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${F1(len)} 0 M ${F1(len - w * 1.8)} ${-w * 1.6} L ${F1(len + 2)} 0 L ${F1(len - w * 1.8)} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${F1(tx)}" y2="${F1(ty)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(tx)}" cy="${F1(ty)}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 105, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });

// ---------- 公園 ----------
function park(gy, { clouds = true } = {}) {
  return `<rect width="1920" height="1080" fill="${SW.sky}"/>` + (clouds ? cloud(1560, 250, 0.8) + cloud(250, 330, 0.6) : '') +
    `<rect x="0" y="${gy}" width="1920" height="${1080 - gy}" fill="${SW.grass}"/><rect x="0" y="${gy}" width="1920" height="14" fill="${SW.grassDk}"/>`;
}
// ブランコの わく（よこから見た形）
const frameG = (cx, top, gy, sp = 250) => `<line x1="${cx}" y1="${top}" x2="${cx - sp}" y2="${gy}" stroke="${SW.frame}" stroke-width="20" stroke-linecap="round"/><line x1="${cx}" y1="${top}" x2="${cx + sp}" y2="${gy}" stroke="${SW.frame}" stroke-width="20" stroke-linecap="round"/><circle cx="${cx}" cy="${top}" r="20" fill="${mix(SW.frame, '#000000', 0.25)}"/>`;
// 顔（右向き）
const headR = (col = SW.hair) => `<circle r="32" fill="${SW.skin}"/><path d="M -33 4 Q -38 -36 0 -34 Q 28 -34 31 -12 Q 6 -20 -16 -8 Q -22 6 -33 4 Z" fill="${col}"/><circle cx="15" cy="2" r="4.5" fill="${SW.hair}"/><path d="M 12 16 q 8 5 14 -2" fill="none" stroke="${SW.hair}" stroke-width="3.5" stroke-linecap="round"/>`;
// すわっている子（座面のまん中が 0,0。右が前）。lean：うしろへ たおす角度、leg：足ののび 0〜1
function sitRider(lean, leg, col = SW.shirt) {
  const tr = -lean * RAD, s = Math.sin(tr), c = Math.cos(tr), P = d => [F1(s * d), F1(-8 - c * d)];
  const lr = lerp(100, 12, leg) * RAD, kx = 62, ky = -10, fx = F1(kx + Math.cos(lr) * 64), fy = F1(ky + Math.sin(lr) * 64);
  const [nx, ny] = P(104), [hx, hy] = P(150), [ax, ay] = P(86);
  return `<path d="M 0 -10 L ${kx} ${ky} L ${fx} ${fy}" fill="none" stroke="${SW.pants}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<ellipse cx="${F1(fx + Math.cos(lr - 1.3) * 14)}" cy="${F1(fy + Math.sin(lr - 1.3) * 14)}" rx="20" ry="12" fill="${SW.shoe}" transform="rotate(${F1(lr / RAD - 90)} ${fx} ${fy})"/>` +
    `<line x1="0" y1="-12" x2="${nx}" y2="${ny}" stroke="${col}" stroke-width="46" stroke-linecap="round"/>` +
    `<line x1="${ax}" y1="${ay}" x2="4" y2="-112" stroke="${SW.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="4" cy="-112" r="11" fill="${SW.skin}"/>` +
    `<g transform="translate(${hx} ${hy}) rotate(${F1(-lean * 0.8)})">${headR()}</g>`;
}
// 立っている子（st：1 まっすぐ立つ 〜 0 しゃがむ）
function standRider(st, col = SW.shirt2) {
  const hip = [-30 * (1 - st), -(54 + 62 * st)], knee = [36 * (1 - st), -(36 + 22 * st)], tr = 30 * (1 - st) * RAD, s = Math.sin(tr), c = Math.cos(tr);
  const sh = [hip[0] + s * 86, hip[1] - c * 86], hd = [hip[0] + s * 136, hip[1] - c * 136];
  return `<path d="M 2 -12 L ${F1(knee[0])} ${F1(knee[1])} L ${F1(hip[0])} ${F1(hip[1])}" fill="none" stroke="${SW.pants}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="10" cy="-14" rx="22" ry="11" fill="${SW.shoe}"/>` +
    `<line x1="${F1(hip[0])}" y1="${F1(hip[1])}" x2="${F1(sh[0])}" y2="${F1(sh[1])}" stroke="${col}" stroke-width="46" stroke-linecap="round"/>` +
    `<line x1="${F1(sh[0])}" y1="${F1(sh[1] + 10)}" x2="2" y2="${F1(sh[1] - 16)}" stroke="${SW.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="2" cy="${F1(sh[1] - 16)}" r="11" fill="${SW.skin}"/>` +
    `<g transform="translate(${F1(hd[0])} ${F1(hd[1])}) rotate(${F1(tr / RAD * 0.6)})">${headR('#5a4136')}</g>`;
}
// ブランコ（a：くさりの角度。プラスが前＝右）
function swingG(cx, top, len, a, rider = '', { seatOnly = false } = {}) {
  const sx = F1(cx + Math.sin(a * RAD) * len), sy = F1(top + Math.cos(a * RAD) * len);
  return `<line x1="${cx}" y1="${top}" x2="${sx}" y2="${sy}" stroke="${SW.chain}" stroke-width="8" stroke-linecap="round"/>` +
    g(`<rect x="-40" y="-8" width="80" height="16" rx="6" fill="${SW.seat}"/>` + rider, { x: sx, y: sy, r: -a, s: RS });
}
const swPt = (cx, top, len, a, up = 0, fw = 0) => { const r = a * RAD; return [cx + Math.sin(r) * (len - up) + Math.cos(r) * fw, top + Math.cos(r) * (len - up) - Math.sin(r) * fw]; };
// ゆれの道すじ（点線）
function arcPath(cx, top, len, a1, a2, col = C.muted, w = 6, dash = '4 18') {
  if (col === '#fff') col = '#8fb9d6';
  const [x1, y1] = swPt(cx, top, len, a1), [x2, y2] = swPt(cx, top, len, a2);
  return `<path d="M ${F1(x1)} ${F1(y1)} A ${len} ${len} 0 0 ${a1 < a2 ? 0 : 1} ${F1(x2)} ${F1(y2)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
}
// こぐ動き：ph からくさりの向き（-1〜1）・体のたおれ・足ののび。後ろのはしで たおし、前のはしで 起こす
function pump(ph, k = 1) { const s = Math.tanh(3 * Math.cos(ph)); return { u: Math.sin(ph), lean: (10 + 26 * s) * k, leg: 0.5 + 0.5 * s * k }; }
// 立っている子（横向き。足もとが 0,0。右向き）。arm：うでを前へ 0〜1
function sideKid(arm = 0, col = SW.shirt2, hair = '#5a4136') {
  return `<line x1="-10" y1="-6" x2="-8" y2="-86" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/><line x1="12" y1="-6" x2="6" y2="-86" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/>` +
    `<ellipse cx="-2" cy="-6" rx="22" ry="10" fill="${SW.shoe}"/><ellipse cx="20" cy="-6" rx="22" ry="10" fill="${SW.shoe}"/>` +
    `<line x1="0" y1="-96" x2="0" y2="-176" stroke="${col}" stroke-width="46" stroke-linecap="round"/>` +
    `<line x1="2" y1="-168" x2="${F1(lerp(8, 70, arm))}" y2="${F1(lerp(-100, -160, arm))}" stroke="${SW.skin}" stroke-width="14" stroke-linecap="round"/><circle cx="${F1(lerp(8, 70, arm))}" cy="${F1(lerp(-100, -160, arm))}" r="11" fill="${SW.skin}"/>` +
    `<g transform="translate(2 -228)">${headR(hair)}</g>`;
}
// ぼうグラフ（下のまん中が 0,0）。hs：高さ、adds：色を変える上の部分
function bars(hs, t, start, step, { adds = null, col = SW.mul, w = 70, gap = 34 } = {}) {
  let o = `<line x1="${-(hs.length * (w + gap)) / 2 - 10}" y1="0" x2="${(hs.length * (w + gap)) / 2 + 10}" y2="0" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>`;
  hs.forEach((h, i) => {
    const k = eo(prog(t, start + i * step, 0.5)), x = (i - (hs.length - 1) / 2) * (w + gap), hh = h * k;
    if (k <= 0) return;
    o += `<rect x="${x - w / 2}" y="${F1(-hh)}" width="${w}" height="${F1(hh)}" rx="8" fill="${col}"/>`;
    if (adds && adds[i] > 0) o += `<rect x="${x - w / 2}" y="${F1(-hh)}" width="${w}" height="${F1(Math.min(hh, adds[i]))}" rx="8" fill="${SW.add}"/>`;
  });
  return o;
}
const RS = 1.3;
const CX = 760, TOP = 150, LEN = 500, GY = 770, WS = 2.4;

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const cx = 640, A = lerp(7, 36, eio(clamp((t - cue(0)) / (cueE(3) + 1.5 - cue(0))))), p = pump(WS * t, clamp(A / 22, 0.35, 1));
    let out = park(GY) + tree(1820, GY + 10, 1.4) + frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 60, -A, A, '#fff', 8);
    out += swingG(cx, TOP, LEN, A * p.u, sitRider(p.lean, p.leg)) + topBadge();
    out += note('だれも おして いない', t, cue(1) + 0.3, cue(2) - 0.2, C.blueUi, 1380, 190, 760);
    out += note('じめんも けって いない', t, cue(3) + 0.3, cueE(3) + 0.4, C.blueUi, 1380, 190, 760);
    out += g(text(0, 0, '？', { size: 220, w: 900, fill: C.ochre, extra: 'stroke="#fffaf0" stroke-width="18" paint-order="stroke" stroke-linejoin="round"' }), { x: 1250, y: 420 + Math.sin(t * 3) * 8, o: prog(t, cue(3) + 0.45 * (cueE(3) - cue(3)), 0.3) });
    out += kidShow('S', t, 1560, 845, { s: 0.55, start: cue(2) - 1.2, n: 0 });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${SW.add}">ブランコ</tspan>は こぐと</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">どうして たかく なるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      const p2 = pump(WS * t);
      out += g(frameG(0, 0, 250, 110) + swingG(0, 0, 200, 30 * p2.u, g(sitRider(p2.lean, p2.leg), { s: 0.5 })), { x: 960, y: 650, o: prog(t, t0 + 1.6, 0.4), s: 0.95 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'すわって こぐとき、だいじなのは？', { size: 64, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'うえの からだ'], ['②', 'あし'], ['③', 'くさりを ひっぱる うで']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += kidShow('B', t, 1700, 850, { s: 0.66, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 300, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ブランコは ふりこ
SCENES.push({
  id: 'pendulum',
  draw(t) {
    let out = park(GY, { clouds: false }) + topBadge();
    const o1 = 1 - prog(t, cue(1) - 0.5, 0.4), o2 = win(t, cue(1) - 0.15, cue(3) - 0.2, 0.35), o3 = prog(t, cue(3) - 0.15, 0.4);
    if (o1 > 0) {
      const cx = 960, a = 24 * Math.sin(WS * t), d0 = cueE(0) - cue(0);
      let s = frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 50, -24, 24, '#fff', 8) + swingG(cx, TOP, LEN, a);
      const [mx, my] = swPt(cx, TOP, LEN, a, 250);
      s += tag(cx + 330, TOP + 10, 'うえの ぼう', cx + 22, TOP, win(t, cue(0) + 0.2 * d0, cue(1) - 0.6, 0.3), { col: SW.frame });
      s += tag(cx - 400, 420, 'くさり', mx, my, win(t, cue(0) + 0.4 * d0, cue(1) - 0.6, 0.3), { col: C.muted });
      out += g(s, { o: o1 }) + note('ブランコは、1つの「ふりこ」', t, cue(0) + 0.65 * d0, cue(1) - 0.5, C.accent, 1300, 110, 760);
    }
    if (o2 > 0) {
      const L1 = 270, L2 = 520, w2 = 2.3, w1 = w2 * Math.sqrt(L2 / L1), lo = prog(t, cue(2) + 0.2, 0.4);
      let s = frameG(620, TOP, GY, 200) + swingG(620, TOP, L1, 24 * Math.sin(w1 * t)) + frameG(1300, TOP, GY, 250) + swingG(1300, TOP, L2, 24 * Math.sin(w2 * t));
      const lb = (x, a1, a2, col) => `<rect x="${x - 135}" y="400" width="270" height="160" rx="20" fill="#fff" opacity="0.94"/>` + ctext(x, 444, a1, { size: 52, w: 900, fill: C.ink }) + ctext(x, 516, a2, { size: 52, w: 900, fill: col });
      s += g(lb(250, 'みじかい', 'はやい', SW.add) + lb(1730, 'ながい', 'ゆっくり', SW.mul), { o: lo });
      out += g(s, { o: o2 }) + note('いって かえる リズムは きまって いる', t, cue(1) + 0.3, cue(2) - 0.2, C.accent, 1250, 110, 900) + note('くさりが ながいほど、ゆっくり', t, cue(2), cue(3) - 0.2, C.accent, 1250, 110, 900);
    }
    if (o3 > 0) {
      const cx = 1060, d2 = cueE(3) - cue(3), A = lerp(9, 34, eio(clamp((t - cue(3)) / (d2 + 1)))), ph = WS * (t - cue(3)), a = A * Math.sin(ph);
      const near = clamp((-Math.sin(ph) - 0.72) / 0.28), [bx, by] = swPt(cx, TOP, LEN, -A);
      let s = frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 50, -A, A, '#fff', 8) + swingG(cx, TOP, LEN, a);
      s += g(sideKid(near), { x: bx - 112, y: GY + 4, s: 1.25 });
      if (near > 0.3) s += g(text(0, 0, 'ポン', { size: 60, w: 900, fill: SW.add, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x: bx + 60, y: by - 250, o: near, r: -8 });
      out += g(s, { o: o3 }) + note('リズムに ぴったり あわせて おす', t, cue(3) + 0.3, cue(3) + 0.55 * d2, C.accent, 1250, 110, 900) + note('ちいさな ちからでも、おおきく ゆれる', t, cue(3) + 0.57 * d2, 1e9, SW.add, 1250, 110, 900);
    }
    return out;
  },
});

// 4. すわりこぎ
SCENES.push({
  id: 'seated',
  draw(t) {
    let out = park(GY) + frameG(CX, TOP, GY) + topBadge();
    const d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), ts = cue(3) - 0.2, AE = 28;
    let a, lean, leg, A = 22;
    const p0 = pump(WS * t);
    if (t < cue(1) - 0.4) { a = A * p0.u; lean = p0.lean; leg = p0.leg; }
    else if (t < ts) {
      const k1 = eio(prog(t, cue(1) - 0.4, 0.8)), kb = eio(prog(t, cue(1) + 0.3 * d1, 0.7)), kl = eio(prog(t, cue(1) + 0.62 * d1, 0.6));
      const mv = eio(prog(t, cue(2) - 0.3, 1.1)), kf = eio(prog(t, cue(2) + 0.3 * d2, 0.7)), kg = eio(prog(t, cue(2) + 0.65 * d2, 0.6));
      a = lerp(lerp(A * p0.u, -AE, k1), AE, mv);
      lean = lerp(lerp(lerp(p0.lean, 0, k1), 36, kb), -16, kf); leg = lerp(lerp(lerp(p0.leg, 0.4, k1), 1, kl), 0, kg);
    } else {
      const tau = t - ts, n = tau * WS / (2 * Math.PI), p = pump(Math.PI / 2 + WS * tau), kk = prog(t, ts, 0.5);
      A = AE + 2.6 * Math.min(4.2, n); a = A * p.u; lean = lerp(-16, p.lean, kk); leg = lerp(0, p.leg, kk);
    }
    out += arcPath(CX, TOP, LEN + 60, -Math.max(A, AE), Math.max(A, AE), '#fff', 8) + swingG(CX, TOP, LEN, a, sitRider(lean, leg));
    // 上の体の印
    const [ux, uy] = swPt(CX, TOP, LEN, a, 120, -Math.sin(lean * RAD) * 80), rO = win(t, cue(0) + 0.45 * (cueE(0) - cue(0)), cue(1) - 0.3, 0.3);
    if (rO > 0) out += g(`<circle cx="${F1(ux)}" cy="${F1(uy)}" r="135" fill="none" stroke="${C.red}" stroke-width="9" stroke-dasharray="20 14"/>`, { o: rO });
    out += note('あしよりも、うえの からだ', t, cue(0) + 0.45 * (cueE(0) - cue(0)), cue(1) - 0.3, C.red, 1380, 190, 760);
    // はしでの うごき
    const lab = (str, col, x, y, o) => g(`<rect x="${-tw(str, 48, 900) / 2 - 22}" y="-40" width="${tw(str, 48, 900) + 44}" height="80" rx="18" fill="#fff" opacity="0.94"/>` + ctext(0, 2, str, { size: 48, w: 900, fill: col }), { x, y, o });
    out += lab('うしろへ たおす', SW.add, 250, 250, win(t, cue(1) + 0.3 * d1, cue(2) - 0.3, 0.3)) + lab('あしを のばす', SW.mul, 250, 350, win(t, cue(1) + 0.62 * d1, cue(2) - 0.3, 0.3));
    out += lab('まえへ おこす', SW.add, 1380, 250, win(t, cue(2) + 0.3 * d2, ts, 0.3)) + lab('あしを まげる', SW.mul, 1380, 350, win(t, cue(2) + 0.65 * d2, ts, 0.3));
    if (t > cue(1) + 0.3 * d1 && t < cue(2) - 0.3) { const [hx, hy] = swPt(CX, TOP, LEN, -AE, 250); out += g(`<g transform="translate(${F1(hx - 60)} ${F1(hy - 70)}) rotate(205)">${arrowR(90, SW.add, 14)}</g>`, { o: win(t, cue(1) + 0.3 * d1, cue(1) + 0.3 * d1 + 1.6, 0.25) }); }
    if (t > cue(2) + 0.3 * d2 && t < ts) { const [hx, hy] = swPt(CX, TOP, LEN, AE, 250); out += g(`<g transform="translate(${F1(hx - 10)} ${F1(hy - 90)}) rotate(-20)">${arrowR(90, SW.add, 14)}</g>`, { o: win(t, cue(2) + 0.3 * d2, cue(2) + 0.3 * d2 + 1.6, 0.25) }); }
    // たされる ぶん
    const bO = prog(t, cue(4) + 0.2, 0.4);
    if (bO > 0) {
      const d4 = cueE(4) - cue(4), st = cue(4) + 0.35 * d4;
      out += g(card(560, 520) + ctext(0, -205, 'ゆれの おおきさ', { size: 40, w: 900, fill: C.muted }) + g(bars([80, 150, 220, 290], t, st, 0.75, { adds: [0, 70, 70, 70] }), { y: 150 }) +
        g(ctext(0, 208, 'まいかい おなじ ぶん たす', { size: 38, w: 900, fill: SW.add }), { o: prog(t, st + 1.2, 0.4) }), { x: 1540, y: 440, o: bO });
    }
    out += kidShow('B', t, 1560, 845, { s: 0.6, start: cue(3) - 1.0, n: 0, end: cue(4) + 0.1 });
    return out;
  },
});

// 5. 立ちこぎ
function skater(arm, sq) {
  const ax = lerp(26, 120, arm), ay = lerp(-150, -190, arm);
  return `<ellipse cx="0" cy="6" rx="${F1(lerp(60, 130, arm))}" ry="14" fill="none" stroke="${C.muted}" stroke-width="5" stroke-dasharray="14 12"/>` +
    g(`<line x1="-12" y1="-4" x2="-10" y2="-100" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/><line x1="12" y1="-4" x2="10" y2="-100" stroke="${SW.pants}" stroke-width="22" stroke-linecap="round"/><rect x="-30" y="-6" width="60" height="10" rx="4" fill="${SW.chain}"/>` +
      `<line x1="-20" y1="-190" x2="${F1(-ax)}" y2="${F1(ay)}" stroke="${SW.skin}" stroke-width="15" stroke-linecap="round"/><line x1="20" y1="-190" x2="${F1(ax)}" y2="${F1(ay)}" stroke="${SW.skin}" stroke-width="15" stroke-linecap="round"/>` +
      `<path d="M -30 -200 L 30 -200 L 46 -92 L -46 -92 Z" fill="#c96a9a" stroke="#c96a9a" stroke-width="14" stroke-linejoin="round"/>`, { s: 1 }).replace('scale(1)', `scale(${F1(sq * 100) / 100} 1)`) +
    `<circle cx="0" cy="-244" r="32" fill="${SW.skin}"/><path d="M -33 -240 Q -36 -280 0 -278 Q 36 -280 33 -240 Q 20 -262 0 -262 Q -20 -262 -33 -240 Z" fill="${SW.hair}"/>`;
}
SCENES.push({
  id: 'standing',
  draw(t) {
    let out = park(GY) + frameG(CX, TOP, GY) + topBadge();
    const A = 27, ph = WS * t, a = A * Math.sin(ph), st = Math.pow(Math.cos(ph), 2), d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1);
    out += arcPath(CX, TOP, LEN + 60, -A, A, '#fff', 8) + swingG(CX, TOP, LEN, a, standRider(st));
    const lO = win(t, cue(0) + 0.45 * d0, cue(1) - 0.3, 0.3);
    out += g(`<rect x="-150" y="-40" width="300" height="80" rx="18" fill="#fff" opacity="${F1(0.5 + 0.44 * st)}"/>` + ctext(0, 2, 'したで たつ', { size: 48, w: 900, fill: mix('#8a877d', SW.add, clamp(st * 1.4)) }), { x: CX, y: 722, o: lO });
    const eo2 = clamp((1 - st) * 1.4), lb = (x, o) => g(`<rect x="-175" y="-40" width="350" height="80" rx="18" fill="#fff" opacity="${F1(0.5 + 0.44 * eo2)}"/>` + ctext(0, 2, 'はしで しゃがむ', { size: 46, w: 900, fill: mix('#8a877d', SW.mul, eo2) }), { x, y: 330, o });
    out += lb(CX - 440, prog(t, cue(0) + 0.7 * d0, 0.3) * (1 - prog(t, cue(1) - 0.6, 0.3))) + lb(CX + 440, prog(t, cue(0) + 0.7 * d0, 0.3) * (1 - prog(t, cue(1) - 0.6, 0.3)));
    // ふりこの長さ
    const pO = win(t, cue(1) + 0.2, cue(2) - 0.3, 0.3);
    if (pO > 0) {
      const [gx, gy] = swPt(CX, TOP, LEN, a, (70 + 62 * st) * RS, 0);
      out += g(`<line x1="${CX}" y1="${TOP}" x2="${F1(gx)}" y2="${F1(gy)}" stroke="${SW.mark}" stroke-width="14" stroke-linecap="round" opacity="0.9"/><circle cx="${F1(gx)}" cy="${F1(gy)}" r="20" fill="${SW.mark}" stroke="${C.ink}" stroke-width="5"/>`, { o: pO });
      out += g(card(560, 360) + ctext(0, -110, 'ふりこの ながさ', { size: 42, w: 900, fill: C.muted }) +
        `<line x1="-180" y1="-30" x2="${F1(-180 + 360 * (1 - 0.14 * st))}" y2="-30" stroke="${SW.mark}" stroke-width="22" stroke-linecap="round"/><circle cx="${F1(-180 + 360 * (1 - 0.14 * st))}" cy="-30" r="18" fill="${SW.mark}" stroke="${C.ink}" stroke-width="5"/>` +
        ctext(0, 50, st > 0.5 ? 'たつと みじかく なる' : 'しゃがむと ながい', { size: 40, w: 900, fill: st > 0.5 ? SW.add : C.muted }) +
        g(ctext(0, 118, 'みじかく なると、はやく まわる', { size: 34, w: 900, fill: C.ink }), { o: prog(t, cue(1) + 0.5 * d1, 0.4) }), { x: 1540, y: 400, o: pO });
    }
    // スケート
    const sO = win(t, cue(2) + 0.1, cue(3) - 0.2, 0.3);
    if (sO > 0) {
      const tau = (t - cue(2)) % 4, fast = tau >= 2, th = fast ? 2 * Math.PI + 3 * Math.PI * (tau - 2) : Math.PI * tau, arm = fast ? 1 - eo(clamp((tau - 2) / 0.35)) : eo(clamp(tau / 0.35));
      out += g(card(560, 560) + ctext(0, -225, 'スケートの スピン', { size: 42, w: 900, fill: C.muted }) + g(skater(arm, Math.max(0.5, Math.abs(Math.cos(th)))), { y: 150, s: 1.05 }) +
        ctext(0, 232, fast ? 'うでを ちぢめる：はやい' : 'うでを ひろげる：ゆっくり', { size: 38, w: 900, fill: fast ? SW.add : SW.mul }), { x: 1540, y: 440, o: sO });
    }
    // なんばいか
    const bO = prog(t, cue(3) + 0.2, 0.4);
    if (bO > 0) {
      const d3 = cueE(3) - cue(3), s0 = cue(3) + 0.35 * d3;
      out += g(card(560, 520) + ctext(0, -205, 'ゆれの おおきさ', { size: 40, w: 900, fill: C.muted }) + g(bars([36, 68, 130, 250], t, s0, 0.75), { y: 150 }) +
        g(ctext(0, 208, 'まいかい なんばいかに', { size: 38, w: 900, fill: SW.mul }), { o: prog(t, s0 + 1.2, 0.4) }), { x: 1540, y: 440, o: bO });
    }
    out += note('たって こぐ ときは、しくみが ちがう', t, 0.5, cue(1) - 0.3, C.accent, 1380, 110, 800);
    out += g(`<rect x="-330" y="-34" width="660" height="68" rx="34" fill="#fff" stroke="${C.red}" stroke-width="5"/><path d="M -292 -18 L -272 16 L -312 16 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>` + text(-292, 6, '!', { size: 24, w: 900 }) +
      text(-256, 2, 'たちこぎが だめな こうえんも ある', { size: 32, w: 900, fill: C.red, anchor: 'start' }), { x: 1540, y: 800, o: prog(t, cue(1) - 0.2, 0.4) });
    return out;
  },
});

// 6. くらべる
SCENES.push({
  id: 'compare',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const d0 = cueE(0) - cue(0), d2 = cueE(2) - cue(2), cO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (cO > 0) {
      const p = pump(WS * t), ph = WS * t;
      const mk = (ttl, col, sw, hs, adds, sub, st) => pop(card(640, 560) + ctext(0, -225, ttl, { size: 50, w: 900, fill: col }) + g(frameG(0, 0, 250, 110) + sw, { x: -150, y: -150, s: 0.9 }) +
        g(bars(hs, t, st + 0.4, 0.4, { adds, w: 44, gap: 20 }), { x: 150, y: 110 }) + ctext(0, 210, sub, { size: 44, w: 900, fill: col }), t, st, 0, 0);
      out += g(g(mk('すわりこぎ', SW.add, swingG(0, 0, 200, 28 * p.u, g(sitRider(p.lean, p.leg), { s: 0.5 })), [50, 90, 130, 170], [0, 40, 40, 40], 'きまった ぶんを たす', cue(0) + 0.1), { x: 560, y: 480 }) +
        g(mk('たちこぎ', SW.mul, swingG(0, 0, 200, 28 * Math.sin(ph), g(standRider(Math.pow(Math.cos(ph), 2)), { s: 0.5 })), [22, 44, 88, 176], null, 'なんばいかに する', cue(0) + 0.3 * d0), { x: 1360, y: 480 }), { o: cO });
      out += g(text(0, 0, '？', { size: 150, w: 900, fill: C.ochre }), { x: 960, y: 470 + Math.sin(t * 3) * 8, o: win(t, cue(0) + 0.6 * d0, cue(1) - 0.2, 0.3) });
      out += note('どちらが よく きく？', t, cue(0) + 0.6 * d0, cue(1) - 0.2, C.ochre, 1250, 110, 800);
      out += note('1998ねん、アメリカの だいがくで、しきで くらべた', t, cue(1) + 0.3, cue(2) - 0.5, C.accent, 1250, 110, 1100);
    }
    const gO = prog(t, cue(2) - 0.2, 0.5);
    if (gO > 0) {
      const X0 = 620, X1 = 1720, Y0 = 760, Y1 = 250, XM = 1030, k1 = eo(prog(t, cue(2) + 0.2, 0.9)), k2 = eo(prog(t, cue(2) + 0.9, 0.9));
      const ySit = 520, yEnd = 280, xs = X0, ys = 730, yCross = ySit;  // たち：(X0,730) → (X1,yEnd)。すわり：よこ線
      const xm = xs + (X1 - xs) * (ys - yCross) / (ys - yEnd);
      const lO = prog(t, cue(2) + 0.3 * d2, 0.4), rO = prog(t, cue(2) + 0.62 * d2, 0.4);
      let s = `<rect x="${X0}" y="${Y1}" width="${F1(xm - X0)}" height="${Y0 - Y1}" fill="${SW.add}" opacity="${F1(0.13 * lO * 100) / 100}"/><rect x="${F1(xm)}" y="${Y1}" width="${F1(X1 - xm)}" height="${Y0 - Y1}" fill="${SW.mul}" opacity="${F1(0.13 * rO * 100) / 100}"/>`;
      s += `<path d="M ${X0} ${Y1 - 20} L ${X0} ${Y0} L ${X1 + 30} ${Y0}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<line x1="${X0}" y1="${ySit}" x2="${F1(lerp(X0, X1, k1))}" y2="${ySit}" stroke="${SW.add}" stroke-width="14" stroke-linecap="round"/>`;
      s += `<line x1="${xs}" y1="${ys}" x2="${F1(lerp(xs, X1, k2))}" y2="${F1(lerp(ys, yEnd, k2))}" stroke="${SW.mul}" stroke-width="14" stroke-linecap="round"/>`;
      s += ctext((X0 + X1) / 2, Y0 + 50, 'ゆれの おおきさ →', { size: 40, w: 900, fill: C.muted });
      s += `<g transform="translate(${X0 - 60} ${(Y0 + Y1) / 2}) rotate(-90)">${ctext(0, 0, '1かいで ふえる ぶん →', { size: 36, w: 900, fill: C.muted })}</g>`;
      s += g(badge('すわりこぎ', { fill: SW.add, size: 38 }), { x: X1 - 150, y: ySit + 56, o: k1 }) + g(badge('たちこぎ', { fill: SW.mul, size: 38 }), { x: X1 - 330, y: yEnd + 20, o: k2 });
      s += g(`<line x1="${F1(xm)}" y1="${Y1}" x2="${F1(xm)}" y2="${Y0}" stroke="${C.ink}" stroke-width="5" stroke-dasharray="14 12"/><circle cx="${F1(xm)}" cy="${yCross}" r="16" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`, { o: prog(t, cue(2) + 1.6, 0.4) });
      s += g(ctext((X0 + xm) / 2, Y1 + 60, 'ちいさい うちは', { size: 40, w: 900, fill: C.ink }) + ctext((X0 + xm) / 2, Y1 + 120, 'すわりこぎ', { size: 50, w: 900, fill: SW.add }), { o: lO });
      s += g(ctext((xm + X1) / 2 + 60, Y0 - 104, 'おおきく なると', { size: 40, w: 900, fill: C.ink }) + ctext((xm + X1) / 2 + 60, Y0 - 48, 'たちこぎ', { size: 50, w: 900, fill: SW.mul }), { o: rO });
      out += g(s, { o: gO }) + note('どちらが きくかは、ゆれの おおきさで かわる', t, cue(2) + 0.3, 1e9, C.accent, 1220, 110, 1000);
    }
    out += kidShow('S', t, 170, 850, { s: 0.55, start: cue(3) - 1.2, n: 0, bubble: false });
    out += talkBubble('S', 280, 440, 185, 850 - 452 * 0.55 - 8);
    return out;
  },
});

// 7. タイミング
SCENES.push({
  id: 'timing',
  draw(t) {
    const aO = 1 - prog(t, cue(3) - 0.5, 0.4), bO = prog(t, cue(3) - 0.2, 0.4);
    let out = '';
    if (aO > 0) {
      const cx = 660, d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2), kb = eio(prog(t, cue(2) + 0.2, 2.4)), A = lerp(13, 36, kb), ph = WS * t, sh = lerp(0, 1.25, kb);
      const lean = 4 + 32 * Math.pow(Math.max(0, Math.cos(ph + sh)), 2), leg = 0.25 + 0.75 * Math.pow(Math.max(0, Math.cos(ph + sh)), 2), a = A * Math.sin(ph);
      let s = park(GY) + frameG(cx, TOP, GY) + arcPath(cx, TOP, LEN + 70, -Math.max(A, 14), Math.max(A, 14), '#fff', 8) + swingG(cx, TOP, LEN, a, sitRider(lean, leg));
      const mO = prog(t, cue(1) + 0.3 * d1, 0.3);
      if (mO > 0) {
        const am = -A * Math.sin(sh), [mx, my] = swPt(cx, TOP, LEN + 70, am), hit = Math.pow(Math.max(0, Math.cos(ph + sh)), 6);
        if (kb > 0) { const [zx, zy] = swPt(cx, TOP, LEN + 70, 0); s += `<circle cx="${F1(zx)}" cy="${F1(zy)}" r="16" fill="#fff" stroke="${C.muted}" stroke-width="5" opacity="${mO}"/>` + arcPath(cx, TOP, LEN + 70, 0, am, SW.add, 12, '1 0'); }
        s += g(`<circle r="${F1(26 + hit * 14)}" fill="${SW.mark}" stroke="${C.ink}" stroke-width="6"/>`, { x: mx, y: my, o: mO });
        s += tag(kb > 0.5 ? 240 : 1130, kb > 0.5 ? 770 : 780, kb > 0.5 ? 'はやめる' : 'ここで いちばん うしろへ', mx, my, mO * (kb > 0.05 && kb < 0.5 ? 0 : 1), { col: C.ink, size: 40 });
      }
      s += topBadge();
      const row = (y, a1, a2, col, o) => g(`<rect x="-300" y="-95" width="600" height="190" rx="26" fill="#fff" opacity="0.95"/>` + ctext(0, -40, a1, { size: 44, w: 900, fill: C.ink }) + ctext(0, 36, a2, { size: fit(a2, 550, 44, 900), w: 900, fill: col }), { x: 1500, y, o });
      s += row(330, 'ちいさい ゆれ', 'ましたを まえへ とおる とき', SW.add, prog(t, cue(1) + 0.3 * d1, 0.4));
      s += row(560, 'おおきい ゆれ', 'うしろの はしの ほうへ はやめる', SW.mul, prog(t, cue(2) + 0.35 * d2, 0.4));
      out += g(s, { o: aO });
      out += note('2023ねん、にほんの だいがくの けいさん', t, cue(0) + 0.3, cue(3) - 0.5, C.accent, 1380, 110, 940);
    }
    if (bO > 0) {
      const d3 = cueE(3) - cue(3), d4 = cueE(4) - cue(4);
      let s = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      [[360, 322, '1.61メートル'], [960, 362, '1.81メートル'], [1560, 402, '2.01メートル']].forEach(([x, L, lb], i) => {
        const w = 2.9 * Math.sqrt(322 / L), ph = w * t + i * 1.3, p = pump(ph);
        s += pop(frameG(0, 0, 500, 150) + swingG(0, 0, L, 26 * p.u, g(sitRider(p.lean, p.leg, [SW.shirt, SW.shirt2, '#c9a03a'][i]), { s: 0.62 })) + g(badge(lb, { fill: C.blueUi, size: 34 }), { y: 548 }), t, cue(3) + 0.2 + i * 0.3, x, 190);
      });
      const pO = prog(t, cue(3) + 0.3 * d3, 0.4);
      for (let i = 0; i < 10; i++) s += pop(`<circle r="24" fill="${SW.skin}"/><path d="M -25 2 Q -28 -28 0 -27 Q 28 -28 25 2 Q 14 -14 0 -14 Q -14 -14 -25 2 Z" fill="${['#3a2a22', '#5a4136', '#2b2f33'][i % 3]}"/><circle cx="-8" cy="4" r="3" fill="${SW.hair}"/><circle cx="8" cy="4" r="3" fill="${SW.hair}"/>`, t, cue(3) + 0.3 * d3 + i * 0.08, 690 + i * 68, 812);
      s += g(ctext(560, 814, '10にん', { size: 46, w: 900, fill: C.ink }), { o: pO });
      out += g(s, { o: bO });
      out += note('くさりの ながさが ちがう ブランコで、10にんを はかった', t, cue(3) + 0.2, cue(3) + 0.5 * d3, C.accent, 1220, 110, 1080);
      out += note('ぜんいんが、タイミングを はやめて いた', t, cue(3) + 0.52 * d3, cue(4) - 0.2, SW.mul, 1220, 110, 1080);
      out += note('おそわって いないのに、けいさんどおり！', t, cue(4) + 0.3, 1e9, SW.add, 1220, 110, 1080);
    }
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const X = 800, Y = 300, NX = -420, L1 = 'うえの からだ';
      let a = pop(card(1020, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.blueUi}"/>` + text(NX, 3, '①', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: 68, w: 900, anchor: 'start' }), t, 0.4, X, Y);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: X + NX, y: Y, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(badge('はしで うしろへ たおす', { fill: SW.add, size: 46 }), t, 2.0, 560, 540) + pop(badge('はんたいの はしで まえへ おこす', { fill: SW.add, size: 46 }), t, 2.5, 760, 680);
      const p = pump(WS * t);
      a += pop(frameG(0, 0, 420, 170) + swingG(0, 0, 330, 30 * p.u, g(sitRider(p.lean, p.leg), { s: 0.7 })), t, 0.8, 1580, 330);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'こいで いる ひとを、はなれて みる', C.ink, cue(1) + 0.3],
        [dot(C.accent), 'はしで、からだは どっちに たおれる？', C.ink, cue(2) + 0.2],
        [warn, 'すわって、くさりを しっかり にぎる', C.red, cue(3) + 0.2],
        [warn, 'まえや うしろに ひとが いないか みる', C.red, cue(4) + 0.2],
        [warn, 'たちこぎ・ふたりのりは、きまりを まもる', C.red, cue(5) + 0.2],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520;
      const pane = (inner, lab, col, id) => card(W, H) + `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})"><rect x="-280" y="-270" width="560" height="540" fill="${SW.sky}"/><rect x="-280" y="190" width="560" height="80" fill="${SW.grass}"/>${inner}</g>` +
        `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="84" rx="28" fill="#fff"/>` + ctext(0, -216, lab, { size: fit(lab, 490, 40, 900), w: 900, fill: col });
      const mini = (a, rider, x = 0, len = 250) => g(frameG(0, 0, 330, 130) + swingG(0, 0, len, a, g(rider, { s: 0.55 })), { x, y: -140 });
      const p = pump(WS * t);
      const p1 = win(t, cue(1) + 0.2, cue(3) + 0.1, 0.3);
      if (p1 > 0) {
        const q = prog(t, cue(2) + 0.2, 0.4);
        b += g(pane(mini(30 * p.u, sitRider(p.lean, p.leg), -70) + `<g transform="translate(215 190) scale(-0.62 0.62)">${sideKid(0)}</g>` +
          `<line x1="188" y1="46" x2="96" y2="30" stroke="${C.ochre}" stroke-width="6" stroke-dasharray="12 10" stroke-linecap="round"/>` +
          g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre, extra: 'stroke="#fff" stroke-width="10" paint-order="stroke"' }), { x: 200, y: -70, o: q }), q > 0.5 ? 'はしで どっちに たおれる？' : 'はなれた ところから みる', C.ink, 'lk1'), { x: PX, y: PY, o: p1 });
      }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) {
        const [hx, hy] = swPt(0, -140, 250, 18 * p.u, 80);
        b += g(pane(mini(18 * p.u, sitRider(p.lean * 0.6, p.leg)) + `<circle cx="${F1(hx)}" cy="${F1(hy)}" r="34" fill="none" stroke="${C.red}" stroke-width="7"/>`, 'すわって、しっかり にぎる', C.red, 'lk3'), { x: PX, y: PY, o: p3 });
      }
      const p4 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p4 > 0) {
        const wk = (t - cue(4)) * 46, wx = Math.min(150, -330 + wk * 1.6);
        b += g(pane(mini(0, sitRider(4, 0.2), -90) + g(sideKid(0), { x: wx + 120, y: 192 - Math.abs(Math.sin(t * 8)) * (wx < 150 ? 5 : 0), s: 0.62 }) +
          g(badge('とおる まで まつ', { fill: C.red, size: 30 }), { x: 95, y: -150 }), 'ひとが いないか みてから', C.red, 'lk4'), { x: PX, y: PY, o: p4 });
      }
      const p5 = prog(t, cue(5) + 0.1, 0.3);
      if (p5 > 0) {
        const ng = (x, y) => `<circle cx="${x}" cy="${y}" r="40" fill="#fff" stroke="${C.red}" stroke-width="10"/><line x1="${x - 26}" y1="${y - 26}" x2="${x + 26}" y2="${y + 26}" stroke="${C.red}" stroke-width="10" stroke-linecap="round"/>`;
        b += g(pane(mini(0, standRider(1), -130, 230) + mini(0, `<g transform="translate(-22 0)">${sitRider(0, 0.2, SW.shirt2)}</g><g transform="translate(14 0)">${sitRider(2, 0.2)}</g>`, 130, 230) +
          ng(-130, 150) + ng(130, 150) + ctext(-130, 222, 'たちこぎ', { size: 30, w: 900, fill: C.ink }) + ctext(130, 222, 'ふたりのり', { size: 30, w: 900, fill: C.ink }), 'きまりを まもって あそぼう', C.red, 'lk5'), { x: PX, y: PY, o: p5 });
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「ブランコ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
