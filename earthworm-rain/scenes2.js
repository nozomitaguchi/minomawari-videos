// 雨の日、どうしてミミズが道に出てくるの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const WM = { body: '#d98f88', dark: '#b3655f', band: '#eab7ad', b2: '#b98aa8', d2: '#8d5f80', soil: '#a07850', soilDk: '#7a5c3e', tunnel: '#6b4f36', grass: '#8fc06f', road: '#aeb4b8', roadDk: '#959ca1',
  rainSky: '#cddbe4', water: '#6fb1e4', waterL: '#cfe6f6', o2: '#2f7de1', mole: '#55525c', nose: '#f2a0a8', sun: '#f6b500', dry: '#b9a38f' };
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${F1(len)} 0 M ${F1(len - w * 1.8)} ${-w * 1.6} L ${F1(len + 2)} 0 L ${F1(len - w * 1.8)} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${F1(tx)}" y2="${F1(ty)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(tx)}" cy="${F1(ty)}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 105, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
const qmark = (x, y, t, o, size = 170) => g(text(0, 0, '？', { size, w: 900, fill: C.ochre, extra: 'stroke="#fffaf0" stroke-width="16" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y + Math.sin(t * 3) * 8, o });

// ---------- ミミズ（頭が右。まん中が 0,0）。ph：うねりの進み ----------
function worm(ph, { L = 240, w = 32, amp = 9, col = WM.body, dark = WM.dark, band = WM.band } = {}) {
  const n = 28, P = [];
  for (let i = 0; i <= n; i++) { const u = i / n; P.push([F1(-L / 2 + L * u), F1(Math.sin(u * Math.PI * 2.4 + ph) * amp * (0.35 + 0.65 * Math.sin(u * Math.PI)))]); }
  const d = a => a.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  let o = `<path d="${d(P)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (let i = 2; i < n - 1; i += 2) o += `<line x1="${P[i][0]}" y1="${F1(P[i][1] - w * 0.38)}" x2="${P[i][0]}" y2="${F1(P[i][1] + w * 0.38)}" stroke="${dark}" stroke-width="${F1(w * 0.09)}" opacity="0.45"/>`;
  o += `<path d="${d(P.slice(18, 22))}" fill="none" stroke="${band}" stroke-width="${F1(w * 1.12)}" stroke-linecap="round"/>`;
  o += `<path d="${d(P.slice(3, 16).map(([x, y]) => [x, F1(y - w * 0.22)]))}" fill="none" stroke="#fff" stroke-width="${F1(w * 0.12)}" stroke-linecap="round" opacity="0.4"/>`;
  return o;
}
// 置く（dir：1 右向き、-1 左向き。r：かたむき）
const wormAt = (x, y, ph, { dir = 1, s = 1, r = 0, o = 1, ...opt } = {}) => o <= 0 ? '' : `<g transform="translate(${F1(x)} ${F1(y)}) rotate(${r}) scale(${dir * s} ${s})" opacity="${o}">${worm(ph, opt)}</g>`;
// 雨
function rain(t, n, { x0 = 0, x1 = 1920, y0 = 0, y1 = 600, o = 1, len = 34, sp = 900, seed = 0 } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) { const x = x0 + rnd(i + seed, 1) * (x1 - x0), y = y0 + ((rnd(i + seed, 2) * (y1 - y0) + t * sp * (0.8 + rnd(i + seed, 3) * 0.4)) % (y1 - y0)); s += `<line x1="${F1(x)}" y1="${F1(y)}" x2="${F1(x - 5)}" y2="${F1(Math.min(y1, y + len))}" stroke="${WM.water}" stroke-width="5" stroke-linecap="round"/>`; }
  return `<g opacity="${F1(o * 100) / 100}">${s}</g>`;
}
// 土の断面（gy：地面の高さ）
function soil(gy, { x0 = 0, x1 = 1920, y1 = 1080, grass = true } = {}) {
  let s = `<rect x="${x0}" y="${gy}" width="${x1 - x0}" height="${y1 - gy}" fill="${WM.soil}"/>`;
  for (let i = 0; i < Math.round((x1 - x0) / 60); i++) s += `<circle cx="${F1(x0 + 20 + rnd(i, 5) * (x1 - x0 - 40))}" cy="${F1(gy + 40 + rnd(i, 6) * (y1 - gy - 60))}" r="${F1(5 + rnd(i, 7) * 6)}" fill="${WM.soilDk}" opacity="0.55"/>`;
  if (grass) s += `<rect x="${x0}" y="${gy - 6}" width="${x1 - x0}" height="20" rx="8" fill="${WM.grass}"/>`;
  return s;
}
const tunnel = (x0, x1, y, w = 46) => `<line x1="${F1(x0)}" y1="${y}" x2="${F1(x1)}" y2="${y}" stroke="${WM.tunnel}" stroke-width="${w}" stroke-linecap="round"/>`;
// ゆれの印（弧）
function waves(x, y, t, o, { col = C.ink, n = 3, r0 = 30, up = false } = {}) {
  if (o <= 0) return '';
  let s = '';
  for (let i = 0; i < n; i++) { const k = ((t * 1.2 + i / n) % 1), r = r0 + k * 70; s += `<path d="M ${F1(-r)} 0 A ${F1(r)} ${F1(r)} 0 0 ${up ? 1 : 0} ${F1(r)} 0" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" opacity="${F1((1 - k) * 100) / 100}"/>`; }
  return g(s, { x, y, o });
}
// モグラ（右向き。まん中が 0,0）
function mole(t) {
  const dg = Math.sin(t * 9) * 14;
  return `<ellipse cx="-10" cy="0" rx="110" ry="62" fill="${WM.mole}"/><ellipse cx="80" cy="6" rx="52" ry="40" fill="${WM.mole}"/><path d="M 118 -8 L 164 8 L 118 26 Z" fill="${WM.nose}"/><circle cx="162" cy="8" r="9" fill="#e0707c"/>` +
    `<circle cx="96" cy="-10" r="5" fill="#1e1d19"/><ellipse cx="-104" cy="30" rx="26" ry="9" fill="${WM.nose}"/>` +
    `<g transform="translate(70 44) rotate(${F1(dg)})"><path d="M 0 0 L 50 -6 L 62 10 L 48 6 L 56 24 L 40 14 L 40 30 L 24 16 Z" fill="${WM.nose}" stroke="#d98893" stroke-width="3" stroke-linejoin="round"/></g>` +
    `<g transform="translate(-30 54) rotate(${F1(-dg * 0.6)})"><path d="M 0 0 L 40 -2 L 50 12 L 36 8 L 40 24 L 24 12 L 18 24 Z" fill="${WM.nose}" stroke="#d98893" stroke-width="3" stroke-linejoin="round"/></g>`;
}
function flood(x, y, w, h, o = 1) {
  if (o <= 0 || h <= 0) return '';
  let s = `<rect x="${F1(x)}" y="${F1(y)}" width="${F1(w)}" height="${F1(h)}" fill="#4aa3f5" opacity="${F1(0.5 * o * 100) / 100}"/>`;
  for (let yy = y + 16; yy < y + h; yy += 96) for (let xx = x + 30 + ((yy - y) % 192 > 96 ? 70 : 0); xx < x + w - 60; xx += 150) s += `<path d="M ${F1(xx)} ${F1(yy)} q 15 -10 30 0 t 30 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${F1(0.5 * o * 100) / 100}"/>`;
  return s;
}
const xmark = (x, y, o, s = 1) => o <= 0 ? '' : g(`<path d="M -60 -60 L 60 60 M 60 -60 L -60 60" stroke="${C.red}" stroke-width="22" stroke-linecap="round"/>`, { x, y, o, s: s * Math.max(back(o), 0.001) });
const cloudG = (x, y, s, o = 1) => cloud(x, y, s, '#aebcc7', 0.95 * o);

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const RY = 600, rO = 1 - 0.75 * prog(t, cue(1) - 0.5, 2.5);
    let out = `<rect width="1920" height="1080" fill="${mix(WM.rainSky, '#e3f3fb', 1 - rO)}"/>` + cloudG(380, 190, 1.4) + cloudG(1250, 150, 1.6) + cloudG(1700, 260, 1.0);
    out += `<rect x="0" y="470" width="1920" height="140" fill="${WM.grass}"/><rect x="0" y="560" width="1920" height="46" fill="${WM.soil}"/>`;
    out += `<rect x="0" y="${RY}" width="1920" height="${1080 - RY}" fill="${WM.road}"/><rect x="0" y="${RY}" width="1920" height="12" fill="${WM.roadDk}"/>`;
    [[420, 700, 150], [1150, 790, 190], [760, 830, 110]].forEach(([x, y, r]) => { out += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.2}" fill="${WM.waterL}" opacity="0.8"/>`; });
    out += rain(t, 46, { y1: 640, o: rO });
    const W = [[220, 670, 1, 22, 1.5], [1400, 690, -1, 14, 1.35], [330, 815, 1, 26, 1.6], [1010, 835, 1, 22, 1.4], [760, 745, -1, 10, 1.15]];
    W.forEach(([x, y, dir, v, s], i) => { out += wormAt(x + dir * v * t, y, -t * 5 - i, { dir, s, o: prog(t, cue(1) - 0.6 + i * 0.25, 0.5) }); });
    out += topBadge();
    out += note('あめの ひ・あめあがりの あさ', t, cue(0) + 0.2, cue(1) - 0.2, C.blueUi, 1300, 110, 800);
    out += note('みちに ミミズが たくさん', t, cue(1) + 0.4, cue(3) - 0.2, C.accent, 1300, 110, 800);
    out += note('ふだんは つちの なか', t, cue(3) + 0.3, cueE(3) + 0.4, WM.soilDk, 1300, 110, 800);
    out += qmark(960, 360, t, prog(t, cue(3) + 0.5 * (cueE(3) - cue(3)), 0.3), 200);
    out += kidShow('S', t, 1690, 850, { s: 0.55, start: cue(2) - 1.2, n: 0 });
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.blueUi}">あめの ひ</tspan>、どうして</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${WM.dark}">ミミズ</tspan>が みちに でて くるの？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += wormAt(700 + (t - t0) * 40, 740, -t * 5, { s: 1.6, o: prog(t, t0 + 1.6, 0.4) });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ミミズが みちに でて くるのは なぜ？', { size: 62, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'つちの なかで、おぼれそうだから'], ['②', 'おなかが すいたから'], ['③', 'ぬれた みちなら、とおくまで いけるから']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: fit(s, 960, 54), w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += kidShow('S', t, 1700, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1560, y: 300, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. ひふで いきを する
SCENES.push({
  id: 'skin',
  draw(t) {
    const GY = 640, WX = 860, WY = 590, d1 = cueE(1) - cue(1);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + soil(GY) + topBadge();
    out += wormAt(WX, WY, -t * 1.6, { s: 3.6, amp: 5 });
    // はい
    const lO = win(t, cue(0) + 0.1, cue(1) - 0.3, 0.3);
    out += g(`<rect x="-150" y="-170" width="300" height="340" rx="28" fill="#fff" filter="url(#shadow)"/><path d="M -8 -120 L -8 -60 Q -70 -70 -90 10 Q -100 90 -40 90 Q -10 90 -8 40 Z M 8 -120 L 8 -60 Q 70 -70 90 10 Q 100 90 40 90 Q 10 90 8 40 Z" fill="#f3a9a0" stroke="#d9786c" stroke-width="6" stroke-linejoin="round"/><rect x="-10" y="-130" width="20" height="74" rx="8" fill="#d9786c"/>` +
      ctext(0, 132, 'はい', { size: 44, w: 900, fill: C.muted }), { x: 1560, y: 330, o: lO }) + xmark(1560, 310, lO * prog(t, cue(0) + 0.5 * (cueE(0) - cue(0)), 0.4), 1.5);
    out += note('ミミズには、はいが ない', t, cue(0) + 0.5 * (cueE(0) - cue(0)), cue(1) - 0.3, C.redUi, 1000, 200, 800);
    // さんそ
    const oO = win(t, cue(1) + 0.3, cue(2) - 0.2, 0.3);
    if (oO > 0) {
      for (let i = 0; i < 14; i++) { const u = ((t * 0.45 + rnd(i, 1)) % 1), x = WX - 380 + i * 58 + Math.sin(t * 2 + i) * 8, y = lerp(300, 560, eio(u)); out += `<circle cx="${F1(x)}" cy="${F1(y)}" r="15" fill="${WM.o2}" opacity="${F1(oO * Math.min(1, u * 5, (1 - u) * 4) * 100) / 100}"/>`; }
      out += tag(430, 260, 'さんそ', 520, 330, oO * prog(t, cue(1) + 0.3 * d1, 0.3), { col: WM.o2, size: 50 });
      out += tag(1440, 470, 'ひふ', 1180, 566, oO * prog(t, cue(1) + 0.15 * d1, 0.3), { col: WM.dark, size: 50 });
    }
    out += note('からだの ひふから、さんそを とりこむ', t, cue(1) + 0.3, cue(2) - 0.2, WM.o2, 1100, 150, 900);
    // しめり
    const wO = prog(t, cue(2) + 0.2, 0.4);
    if (wO > 0) for (let i = 0; i < 9; i++) { const x = WX - 360 + i * 90, tw2 = 0.6 + 0.4 * Math.sin(t * 3 + i * 1.7); out += g(`<path d="M 0 -20 Q 14 0 0 10 Q -14 0 0 -20 Z" fill="${WM.water}"/><circle cx="-3" cy="0" r="3" fill="#fff"/>`, { x, y: 520 - (i % 2) * 26, o: wO * tw2, s: 1.5 }); }
    out += note('ひふは いつも しめって いる', t, cue(2) + 0.3, 1e9, C.blueUi, 1100, 150, 900);
    return out;
  },
});

// 4. おぼれる？
SCENES.push({
  id: 'water',
  draw(t) {
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4), bO = prog(t, cue(2) - 0.2, 0.4);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    if (aO > 0) {
      const GY = 470, d0 = cueE(0) - cue(0), fl = eo(prog(t, cue(0) + 0.15 * d0, 3.0)), wy = lerp(1080, GY + 4, fl);
      let s = `<rect width="1920" height="${GY}" fill="${WM.rainSky}"/>` + cloudG(500, 170, 1.4) + cloudG(1500, 200, 1.2) + rain(t, 40, { y1: GY }) + soil(GY) + tunnel(520, 1240, 660, 90);
      s += wormAt(880, 660, -t * 3, { s: 1.9 });
      s += flood(0, wy, 1920, 1080 - wy);
      s += g(`<rect x="-250" y="-52" width="500" height="104" rx="52" fill="#fff" filter="url(#shadow)"/>` + ctext(0, 2, 'おぼれそう？', { size: 56, w: 900, fill: C.blueUi }), { x: 1380, y: 600, o: prog(t, cue(0) + 0.5 * d0, 0.3) });
      s += xmark(1380, 600, prog(t, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.4), 1.1);
      out += g(s, { o: aO }) + topBadge();
      out += note('「みずびたしで おぼれそうだから」と よく いわれる', t, cue(0) + 0.3, cue(1) - 0.2, C.blueUi, 1220, 110, 1080);
      out += note('でも、けんきゅうしゃの おおくは はんたい', t, cue(1) + 0.3, cue(2) - 0.5, C.redUi, 1220, 110, 1080);
    } else out += topBadge();
    if (bO > 0) {
      const d2 = cueE(2) - cue(2), TX = 450, BX = 1470, CY = 520;
      let s = `<rect x="${TX - 250}" y="${CY - 190}" width="500" height="390" rx="26" fill="${WM.waterL}" stroke="${WM.water}" stroke-width="10"/><rect x="${TX - 270}" y="${CY - 206}" width="540" height="26" rx="13" fill="${WM.water}"/>`;
      for (let i = 0; i < 6; i++) { const u = ((t * 0.3 + rnd(i, 2)) % 1); s += `<circle cx="${F1(TX - 190 + rnd(i, 1) * 380)}" cy="${F1(CY + 180 - u * 340)}" r="${F1(6 + rnd(i, 3) * 6)}" fill="#fff" opacity="${F1(0.7 * (1 - u))}"/>`; }
      s += wormAt(TX + Math.sin(t * 0.8) * 40, CY + 40 + Math.sin(t * 1.1) * 20, -t * 3, { s: 1.5, amp: 16 });
      ['1にち', '2にち', '3にち', '…'].forEach((d, i) => { s += pop(badge(d, { fill: i === 3 ? C.muted : C.blueUi, size: 36 }), t, cue(2) + 0.3 * d2 + i * 0.5, TX - 205 + i * 137, CY - 270); });
      s += g(ctext(TX, CY + 262, 'みずに いれた まま、なんにちも', { size: 40, w: 900, fill: C.ink }), { o: prog(t, cue(2) + 0.3, 0.4) });
      const kO = prog(t, cue(3) - 0.1, 0.4), d3 = cueE(3) - cue(3);
      let k = `<rect x="${BX - 250}" y="${CY - 150}" width="500" height="350" rx="20" fill="${WM.soil}" stroke="${WM.soilDk}" stroke-width="10"/>`;
      for (let i = 0; i < 14; i++) k += `<circle cx="${F1(BX - 220 + rnd(i, 8) * 440)}" cy="${F1(CY - 120 + rnd(i, 9) * 290)}" r="8" fill="${WM.soilDk}" opacity="0.5"/>`;
      k += tunnel(BX - 150, BX + 150, CY + 40, 64) + wormAt(BX + Math.sin(t * 0.7) * 20, CY + 40, -t * 3, { s: 1.2 }) + flood(BX - 245, CY - 120, 490, 315);
      k += g(text(0, 0, '31〜50しゅうかん', { size: 64, w: 900, fill: C.blueUi, extra: 'stroke="#fffaf0" stroke-width="14" paint-order="stroke" stroke-linejoin="round"' }), { x: BX, y: CY - 230, o: prog(t, cue(3) + 0.45 * d3, 0.3), s: lerp(1.2, 1, eo(prog(t, cue(3) + 0.45 * d3, 0.4))) });
      k += ctext(BX, CY + 262, 'みずびたしの つちの なかで', { size: 40, w: 900, fill: C.ink });
      out += g(s + g(k, { o: kO }), { o: bO });
      out += note('みずの なかでも、しななかった', t, cue(2) + 0.55 * d2, cue(3) - 0.2, C.accent, 1220, 110, 900);
      out += note('ながい あいだ いきた、という けんきゅうも', t, cue(3) + 0.3, 1e9, C.accent, 1220, 110, 900);
      out += kidShow('B', t, 960, 850, { s: 0.52, start: cue(4) - 1.0, n: 0, bubble: false });
      out += talkBubble('B', 960, 500, 960, 850 - 370 * 0.52 - 8);
    }
    return out;
  },
});

// 5. せつ1：ぬれた じめんは はやい
SCENES.push({
  id: 'move',
  draw(t) {
    const iO = 1 - prog(t, cue(1) - 0.5, 0.4), GY = 500, ts = cue(1) + 0.2, x = Math.max(0, t - ts);
    const d2 = cueE(2) - cue(2), sunO = win(t, cue(2) + 0.1, cue(2) + 0.5 * d2, 0.4), rO = prog(t, cue(2) + 0.5 * d2 + 0.1, 0.5), dry = sunO;
    let out = `<rect width="1920" height="${GY}" fill="${mix('#e3f3fb', WM.rainSky, rO)}"/>`;
    out += g(sunDisc(1650, 220, 80, 0), { o: sunO }) + g(cloudG(1500, 200, 1.5) + cloudG(700, 240, 1.3), { o: rO }) + rain(t, 34, { y1: GY, o: rO });
    out += soil(GY);
    const sx = Math.min(1240, 260 + x * 56), ux = 300 + x * 9;
    out += tunnel(140, ux + 130, 700, 78) + wormAt(ux, 700, -t * 2.2, { s: 1.6, amp: 6 });
    out += wormAt(sx, GY - 30, -t * 6, { s: 1.6, col: mix(WM.body, WM.dry, dry * 0.8) });
    if (dry > 0.3) out += g(`<path d="M -40 -50 l 8 -22 M 0 -58 l 0 -24 M 40 -50 l -8 -22" stroke="${WM.sun}" stroke-width="7" stroke-linecap="round"/>`, { x: sx, y: GY - 50, o: dry });
    out += topBadge();
    const lO = prog(t, cue(1) + 0.5 * (cueE(1) - cue(1)), 0.4);
    out += g(`<rect x="-250" y="-44" width="500" height="88" rx="20" fill="#fff" opacity="0.94"/>` + ctext(0, 2, 'じめんの うえ：はやい', { size: 46, w: 900, fill: C.redUi }), { x: 420, y: 330, o: lO });
    out += g(`<rect x="-250" y="-44" width="500" height="88" rx="20" fill="#fff" opacity="0.94"/>` + ctext(0, 2, 'つちの なか：ゆっくり', { size: 46, w: 900, fill: WM.soilDk }), { x: 420, y: 800, o: lO });
    out += note('せつ①　ぬれた じめんなら、とおくまで いける', t, cue(1) + 0.2, cue(2) - 0.2, C.accent, 1200, 110, 1100);
    out += note('ふだんは、からだが かわいて しまう', t, cue(2) + 0.2, cue(2) + 0.5 * d2, WM.sun, 1200, 110, 1000);
    out += note('あめの ひなら、かわかない', t, cue(2) + 0.5 * d2 + 0.1, cue(3) - 0.2, C.blueUi, 1200, 110, 1000);
    const hO = prog(t, cue(3) + 0.3, 0.4), d3 = cueE(3) - cue(3);
    out += pop(badge('ひっこし', { fill: C.accent, size: 50 }), t, cue(3) + 0.35 * d3, 1080, 250) + pop(badge('なかまさがし', { fill: C.redUi, size: 50 }), t, cue(3) + 0.6 * d3, 1500, 250);
    out += wormAt(Math.max(1640, 1790 - Math.max(0, t - cue(3)) * 12), GY - 30, -t * 4, { dir: -1, s: 1.5, col: '#cf9d7e', dark: '#a06d52', band: '#e8c3a8', o: prog(t, cue(3) + 0.6 * d3, 0.5) });
    out += note('あめの ひに、とおくへ でかける', t, cue(3) + 0.2, 1e9, C.accent, 1200, 110, 1000);
    if (iO > 0) {
      let s = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge() + ctext(1100, 200, 'では、なぜ でて くる？', { size: 64, w: 900, fill: C.ink });
      ['せつ ①', 'せつ ②', 'せつ ③'].forEach((n, i) => { s += pop(card(420, 380) + ctext(0, -110, n, { size: 56, w: 900, fill: [C.accent, C.blueUi, C.redUi][i] }) + text(0, 50, '？', { size: 170, w: 900, fill: C.ochre }), t, cue(0) + 1.0 + i * 0.5, 480 + i * 480, 540); });
      out += g(s, { o: iO });
    }
    return out;
  },
});

// 6. せつ2：モグラと まちがえる？
const MW = [[330, 560, 1], [640, 640, -1], [930, 480, 1], [1200, 700, -1], [480, 800, 1], [800, 790, -1], [1040, 620, 1], [200, 700, -1], [520, 470, 1], [1130, 820, -1]];
SCENES.push({
  id: 'mole',
  draw(t) {
    const GY = 360, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const aO = 1 - prog(t, cue(1) - 0.5, 0.4), bO = win(t, cue(1) - 0.2, cue(2) - 0.2, 0.4), cO = prog(t, cue(2) - 0.1, 0.4), rO = Math.max(aO, cO);
    let out = `<rect width="1920" height="${GY}" fill="${mix('#e3f3fb', WM.rainSky, rO)}"/>` + g(cloudG(450, 150, 1.4) + cloudG(1350, 170, 1.5), { o: rO }) + rain(t, cO > 0 ? 70 : 30, { y1: GY, o: rO }) + soil(GY);
    if (aO > 0) {
      let s = tunnel(520, 940, 620, 80) + wormAt(730, 620, -t * 3, { s: 1.6 });
      [300, 620, 940].forEach((x, i) => { s += waves(x, GY + 14, t + i * 0.3, 1, { col: C.blueUi }); });
      const mO = prog(t, cue(0) + 0.45 * d0, 0.4);
      s += g(tunnel(1380, 1700, 640, 150) + g(mole(t), { x: 1560, y: 640, s: -1 }).replace('scale(-1)', 'scale(-1 1)') + waves(1330, 640, t, 1, { col: WM.mole, up: true }).replace('rotate(0)', 'rotate(-90)'), { o: mO });
      s += tag(1560, 500, 'モグラ（ミミズを たべる）', 1560, 580, mO, { col: WM.mole, size: 40 });
      s += qmark(730, 500, t, prog(t, cue(0) + 0.7 * d0, 0.3), 120);
      out += g(s, { o: aO });
    }
    if (bO > 0) {
      const tb = Math.max(0, t - cue(1)), mx = 1720 - Math.min(tb * 22, 240);
      let s = tunnel(mx - 60, 1900, 640, 150) + `<g transform="translate(${F1(mx)} 640) scale(-1 1)">${mole(t)}</g>` + `<g transform="translate(${F1(mx - 190)} 640) rotate(-90)">${waves(0, 0, t, 1, { col: WM.mole, up: true })}</g>`;
      MW.forEach(([x, y, dir], i) => {
        if (i < 4) { const st = 0.25 * d1 + i * 0.5, k = eio(clamp((tb - st) / 1.4)), run = Math.max(0, tb - st - 1.4) * 26; s += wormAt(x - run, lerp(y, GY - 20, k), -t * (k > 0 ? 7 : 2), { dir: -1, s: 0.95, r: k > 0 && k < 1 ? 50 * Math.sin(k * Math.PI) : 0 }); }
        else s += wormAt(x, y, -t * 2 - i, { dir, s: 0.95, amp: 5 });
      });
      out += g(s, { o: bO });
    }
    if (cO > 0) {
      let s = '';
      MW.forEach(([x, y, dir], i) => { s += wormAt(x + 260, y, -t * 2 - i, { dir, s: 0.95, amp: 5 }); });
      for (let i = 0; i < 6; i++) s += waves(200 + i * 300, GY + 14, t + i * 0.2, 1, { col: C.blueUi });
      out += g(s, { o: cO });
    }
    out += topBadge();
    out += note('せつ②　あめの ゆれを、モグラと まちがえる？', t, cue(0) + 0.2, cue(1) - 0.5, C.blueUi, 1200, 110, 1100);
    out += note('じっけん：モグラが ほる ゆれ', t, cue(1) + 0.2, cue(1) + 0.5 * d1, WM.mole, 1200, 110, 1000);
    out += note('3〜5わりほどが、じめんに でて きた', t, cue(1) + 0.5 * d1 + 0.1, cue(2) - 0.2, C.redUi, 1200, 110, 1000);
    out += note('つよい あめ：ほとんど でて こない', t, cue(2) + 0.45 * d2, 1e9, C.blueUi, 1200, 110, 1000);
    return out;
  },
});

// 7. せつ3：さんそ
SCENES.push({
  id: 'oxygen',
  draw(t) {
    const GY = 480, d1 = cueE(1) - cue(1), rO = prog(t, cue(1) + 0.45 * d1, 0.6), up = eio(prog(t, cue(1) + 0.6 * d1, 1.6)), run = Math.max(0, t - cue(1) - 0.6 * d1 - 1.6);
    let out = `<rect width="1920" height="${GY}" fill="#2b3a55"/><circle cx="1800" cy="290" r="56" fill="#f4e9b8"/><circle cx="1778" cy="279" r="50" fill="#2b3a55"/>` + stars(5, 30) + g(cloudG(960, 330, 1.3), { o: rO }) + rain(t, 40, { y1: GY, o: rO }) + soil(GY);
    out += tunnel(260, 680, 680, 80) + tunnel(1220, 1640, 680, 80) + `<rect x="950" y="${GY - 6}" width="20" height="${1090 - GY}" fill="${C.paper}"/>`;
    out += flood(0, lerp(1080, GY + 6, rO), 1920, 1080 - lerp(1080, GY + 6, rO));
    out += wormAt(470 + run * 30, lerp(680, GY - 28, up), -t * (up > 0 ? 6 : 2.5), { s: 1.55, r: up > 0 && up < 1 ? -55 * Math.sin(up * Math.PI) : 0 });
    out += wormAt(1430 + Math.sin(t * 0.8) * 16, 680, -t * 2.5, { s: 1.55, col: WM.b2, dark: WM.d2, band: '#d9b7cd' });
    const gauge = (x, lab, k, col, o) => g(`<rect x="-200" y="-70" width="400" height="140" rx="24" fill="#fff" opacity="0.95"/>` + ctext(0, -30, 'つかう さんそ', { size: 32, w: 900, fill: C.muted }) +
      `<rect x="-170" y="2" width="340" height="30" rx="15" fill="#e4e8ec"/><rect x="-170" y="2" width="${F1(340 * k)}" height="30" rx="15" fill="${col}"/>` + ctext(0, 104, lab, { size: 44, w: 900, fill: '#fff' }), { x, y: 240, o });
    const gO = prog(t, cue(0) + 0.4 * (cueE(0) - cue(0)), 0.4);
    out += gauge(480, 'たくさん', 0.25 + 0.65 * eo(prog(t, cue(0) + 0.5 * (cueE(0) - cue(0)), 1)), WM.o2, gO) + gauge(1440, 'すこし', 0.25, WM.o2, gO);
    out += g(badge('でて きた', { fill: C.redUi, size: 46 }), { x: 480, y: 580, o: prog(t, cue(1) + 0.6 * d1 + 1.2, 0.4) }) + g(badge('でて こない', { fill: C.muted, size: 46 }), { x: 1440, y: 580, o: prog(t, cue(2) + 0.3, 0.4) });
    out += topBadge(true);
    out += note('せつ③　さんそを たくさん つかう しゅるいほど でる', t, cue(0) + 0.2, cue(3) - 0.5, C.blueUi, 1210, 110, 1100);
    const eO = prog(t, cue(3) - 0.3, 0.5);
    if (eO > 0) {
      let s = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
      [['せつ ①', 'とおくまで', 'いける', C.accent], ['せつ ②', 'モグラと', 'まちがえる', C.blueUi], ['せつ ③', 'さんそを', 'たくさん つかう', C.redUi]].forEach(([n, a, b, col], i) => {
        s += pop(card(430, 330) + ctext(0, -100, n, { size: 50, w: 900, fill: col }) + ctext(0, -10, a, { size: 46, w: 900 }) + ctext(0, 56, b, { size: 46, w: 900 }) + text(150, -100, '？', { size: 70, w: 900, fill: C.ochre }), t, cue(3) - 0.1 + i * 0.3, 330 + i * 460, 390);
      });
      s += pop(badge('どれが ただしいかは、まだ はっきり きまって いない', { fill: C.ink, size: 40 }), t, cue(3) + 0.4 * (cueE(3) - cue(3)), 700, 720);
      out += g(s, { o: eO });
      out += kidShow('K', t, 1690, 850, { s: 0.7, start: cue(4) - 1.2, n: 0, bubble: false });
      out += talkBubble('K', 1570, 636, 1640, 850 - 250 * 0.7 * 0.9 + 6);
    }
    return out;
  },
});

// 8. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.6, 0.5);
    if (aO > 0) {
      const X = 960, Y = 290, NX = -600, L1 = 'ぬれた みちなら、とおくまで いけるから';
      let a = pop(card(1400, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: fit(L1, 1100, 60, 900), w: 900, anchor: 'start' }), t, 0.4, X, Y);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: X + NX, y: Y, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(badge('けんきゅうしゃが、いちばん ありそうだと かんがえる せつ', { fill: C.accent, size: 42 }), t, cue(0) + 0.45 * (cueE(0) - cue(0)), 960, 480);
      a += wormAt(500 + t * 40, 620, -t * 6, { s: 1.3 });
      a += pop(card(900, 130) + text(-400, 2, '「おぼれるから」は、ほぼ まちがい', { size: 46, w: 900, anchor: 'start', fill: C.ink }), t, cue(1) + 0.2, 880, 760) + xmark(1400, 760, prog(t, cue(1) + 0.9, 0.4), 0.7);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(2) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const d5 = cueE(5) - cue(5);
      const items = [
        [dot(C.blueUi), 'あめあがりの あさ、ミミズは どっちへ むかう？', C.ink, cue(2) + 0.3],
        [dot(C.accent), 'つちから、どれくらい はなれて いる？', C.ink, cue(3) + 0.2],
        [dot(C.ochre), 'おおくは、また つちに もどって いく', C.ink, cue(4) + 0.2],
        [warn, 'さわった あとは、てを あらう', C.red, cue(5) + 0.2],
        [warn, 'しゃどうには でない', C.red, cue(5) + 0.5 * d5],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520;
      const pane = (inner, lab, col, id) => card(W, H) + `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})">${inner}</g>` +
        `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="84" rx="28" fill="#fff"/>` + ctext(0, -216, lab, { size: fit(lab, 490, 40, 900), w: 900, fill: col });
      const roadBg = `<rect x="-280" y="-270" width="560" height="540" fill="${WM.road}"/><rect x="-280" y="-270" width="170" height="540" fill="${WM.soil}"/><rect x="-126" y="-270" width="22" height="540" fill="${WM.grass}"/>`;
      const p1 = win(t, cue(2) + 0.2, cue(3) + 0.1, 0.3);
      if (p1 > 0) { const u = ((t - cue(2)) % 5) / 5;
        b += g(pane(roadBg + wormAt(-40 + u * 180, 40, -t * 6, { s: 0.9 }) + g(arrowR(70, C.ochre, 12), { x: 110 + u * 180, y: 40, o: 0.9 }) + g(text(0, 0, '？', { size: 80, w: 900, fill: C.ochre }), { x: 120, y: -80 }), 'どっちへ むかって いる？', C.ink, 'lk1'), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p2 > 0) b += g(pane(roadBg + wormAt(130, 60, -t * 4, { s: 0.9 }) + `<path d="M -100 150 L 200 150 M -100 130 L -100 170 M 200 130 L 200 170" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>` + ctext(50, 200, 'どれくらい？', { size: 36, w: 900, fill: C.ink }) + ctext(-195, -130, 'つち', { size: 36, w: 900, fill: '#fff' }), 'つちから はなれて いる？', C.ink, 'lk2'), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(4) + 0.1, cue(5) + 0.1, 0.3);
      if (p3 > 0) { const u = clamp(((t - cue(4)) % 5) / 3.6), wx = lerp(190, -190, u);
        b += g(pane(roadBg + wormAt(wx, 50, -t * 6, { dir: -1, s: 0.9, o: 1 - clamp((u - 0.8) / 0.2) }) + ctext(-195, -130, 'つち', { size: 36, w: 900, fill: '#fff' }), 'また つちに もどる', C.ink, 'lk3'), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(5) + 0.1, 0.3);
      if (p4 > 0) { const car = prog(t, cue(5) + 0.5 * d5, 0.3);
        const hands = `<rect x="-280" y="-270" width="560" height="540" fill="#e9f3f8"/><rect x="-30" y="-190" width="60" height="70" rx="10" fill="${C.muted}"/><rect x="-70" y="-200" width="140" height="30" rx="12" fill="${C.muted}"/>` +
          [0, 1, 2].map(i => { const u = ((t * 1.4 + i / 3) % 1); return `<path d="M 0 ${F1(-110 + u * 120)} q 12 20 0 30 q -12 -10 0 -30 Z" fill="${WM.water}"/>`; }).join('') +
          `<ellipse cx="-56" cy="80" rx="80" ry="46" fill="#f6d6bd" transform="rotate(${F1(20 + Math.sin(t * 6) * 6)} -56 80)"/><ellipse cx="56" cy="80" rx="80" ry="46" fill="#f2cbb0" transform="rotate(${F1(-20 - Math.sin(t * 6) * 6)} 56 80)"/>` +
          [[-120, 20], [110, 10], [0, 150], [-90, 150], [100, 140]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${F1(12 + 4 * Math.sin(t * 4 + i))}" fill="#fff" stroke="${WM.water}" stroke-width="4"/>`).join('');
        const road2 = `<rect x="-280" y="-270" width="560" height="540" fill="${WM.grass}"/><rect x="-280" y="-60" width="560" height="260" fill="#7f868c"/>` + [-220, -80, 60, 200].map(x => `<rect x="${x}" y="62" width="80" height="14" fill="#fff"/>`).join('') +
          g(`<rect x="-110" y="-50" width="220" height="70" rx="20" fill="${C.blueUi}"/><path d="M -70 -50 L -40 -100 L 50 -100 L 80 -50 Z" fill="${C.blueUi}"/><path d="M -52 -54 L -32 -90 L 2 -90 L 2 -54 Z M 12 -54 L 12 -90 L 44 -90 L 64 -54 Z" fill="#dce8ef"/><circle cx="-60" cy="22" r="26" fill="#2b2f33"/><circle cx="60" cy="22" r="26" fill="#2b2f33"/>`, { x: -400 + ((t * 260) % 900), y: 0 }) +
          `<circle cx="0" cy="130" r="54" fill="#fff" stroke="${C.red}" stroke-width="12"/><line x1="-36" y1="94" x2="36" y2="166" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>`;
        b += g(car > 0.5 ? pane(road2, 'しゃどうには でない', C.red, 'lk5') : pane(hands, 'てを あらう', C.red, 'lk4'), { x: PX, y: PY, o: p4 }); }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「ミミズ」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
