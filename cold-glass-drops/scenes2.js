// 冷たいジュースのコップのまわりに、どうして水がつくの？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const CG = { juice: '#f6a531', juiceDk: '#e08a1a', glass: '#9cc3d6', drop: '#bfe3f5', dropLn: '#5aa9d6', vap: '#6fbbe6', warm: '#ffe6c8', cool: '#d7ecf8', cold: '#2f7de1', table: '#d9b98a', tableDk: '#b9935f', wall: '#fdf3df',
  skin: '#f6d6bd', hair: '#3a2a22', over: '#e8412c' };
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 170, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
// 水のつぶ
const drop = (x, y, r, o = 1) => o <= 0 ? '' : `<g opacity="${F1(o * 100) / 100}"><path d="M ${F1(x)} ${F1(y - r * 1.5)} Q ${F1(x + r * 1.1)} ${F1(y)} ${F1(x)} ${F1(y + r)} Q ${F1(x - r * 1.1)} ${F1(y)} ${F1(x)} ${F1(y - r * 1.5)} Z" fill="${CG.drop}" stroke="${CG.dropLn}" stroke-width="3"/><circle cx="${F1(x - r * 0.25)}" cy="${F1(y + r * 0.1)}" r="${F1(r * 0.22)}" fill="#fff"/></g>`;
// 水蒸気（目に見えない水）のつぶ
const vdot = (x, y, o = 1, r = 13, hot = false) => o <= 0 ? '' : `<circle cx="${F1(x)}" cy="${F1(y)}" r="${r}" fill="${hot ? CG.over : CG.vap}" fill-opacity="${hot ? 0.5 : 0.4}" stroke="${hot ? CG.over : CG.dropLn}" stroke-width="3" stroke-dasharray="5 5" opacity="${F1(o * 100) / 100}"/>`;
// ただよう水蒸気（n こ。わくの中をゆっくり動く）
function vapors(t, n, x0, y0, x1, y1, o = 1, seed = 1, skip = null) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, rnd(i, seed)) + Math.sin(t * 0.7 + i * 2.1) * 22, y = lerp(y0, y1, rnd(i, seed + 5)) + Math.cos(t * 0.6 + i * 1.3) * 16;
    if (skip && skip(x, y)) continue;
    s += vdot(x, y, o);
  }
  return s;
}
// ---------- コップ（底のまん中が 0,0。高さ 340） ----------
const GH = 340, gxw = y => 100 + 25 * (-y / GH);
function glass(t, { juice = CG.juice, level = 0.78, ice = true, wet = 0, seed = 1, straw = true, cold = 0 } = {}) {
  let s = '';
  if (cold > 0) s += `<ellipse cx="0" cy="-170" rx="210" ry="230" fill="${CG.cold}" opacity="${F1(cold * 0.16 * 100) / 100}" filter="url(#glow)"/>`;
  if (wet > 0.5) s += `<ellipse cx="0" cy="6" rx="${F1(120 + 60 * (wet - 0.5) * 2)}" ry="${F1(10 + 10 * (wet - 0.5) * 2)}" fill="${CG.drop}" stroke="${CG.dropLn}" stroke-width="3" opacity="0.85"/>`;
  if (straw && level > 0) s += `<line x1="40" y1="-30" x2="120" y2="-430" stroke="#e8412c" stroke-width="14" stroke-linecap="round"/>`;
  if (level > 0) {
    const yt = -GH * level;
    s += `<path d="M ${-gxw(yt) + 8} ${yt} L ${gxw(yt) - 8} ${yt} L 92 -12 Q 0 -2 -92 -12 Z" fill="${juice}"/><ellipse cx="0" cy="${yt}" rx="${gxw(yt) - 8}" ry="12" fill="${mix(juice, '#ffffff', 0.35)}"/>`;
    if (ice) s += [[-50, 20, -12], [20, 34, 10], [58, 12, -6]].map(([x, d, r]) => `<rect x="${x - 30}" y="${yt + d - 30 + Math.sin(t * 1.5 + x) * 3}" width="60" height="60" rx="12" fill="#fff" opacity="0.6" stroke="#fff" stroke-width="3" transform="rotate(${r} ${x} ${yt + d})"/>`).join('');
  }
  s += `<path d="M -125 -340 L -100 0 Q 0 10 100 0 L 125 -340" fill="rgba(255,255,255,0.22)" stroke="${CG.glass}" stroke-width="8" stroke-linejoin="round"/><ellipse cx="0" cy="-340" rx="125" ry="14" fill="none" stroke="${CG.glass}" stroke-width="6"/>` +
    `<path d="M -96 -300 L -82 -60" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity="0.7"/>`;
  const n = Math.floor(clamp(wet) * 30);
  for (let i = 0; i < n; i++) {
    const y0 = -300 + rnd(i, seed) * 270, slide = wet > 0.7 && i % 4 === 0 ? ((t * 26 + i * 37) % 120) : 0, y = Math.min(-14, y0 + slide), x = (rnd(i, seed + 3) * 2 - 1) * (gxw(y) - 16);
    s += drop(x, y, 7 + rnd(i, seed + 7) * 7, clamp(wet * 30 - i));
  }
  return s;
}
// へやとテーブル
const room = (ty = 760) => `<rect width="1920" height="1080" fill="${CG.wall}"/><rect x="0" y="${ty}" width="1920" height="${1080 - ty}" fill="${CG.table}"/><rect x="0" y="${ty}" width="1920" height="14" fill="${CG.tableDk}"/>`;
// 空気の箱（ふくめる量 cap 0〜1。dots: [[col,row]...] 。上にはみ出た行は「あまり」）
const BX = { w: 400, h: 420, rowH: 100 };
function airBox(t, x, by, cap, cool, rows, { cols = 4, out = null } = {}) {
  const top = by - BX.h * cap;
  let s = `<rect x="${x}" y="${by - BX.h}" width="${BX.w}" height="${BX.h}" rx="18" fill="none" stroke="${C.line}" stroke-width="5" stroke-dasharray="14 12"/>`;
  s += `<rect x="${x}" y="${F1(top)}" width="${BX.w}" height="${F1(BX.h * cap)}" rx="18" fill="${mix(CG.warm, CG.cool, clamp(cool))}" stroke="${mix('#d98a3a', CG.cold, clamp(cool))}" stroke-width="8"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dx = x + (c + 0.5) * BX.w / cols + Math.sin(t * 1.3 + c + r * 2) * 7, dy = by - 55 - r * BX.rowH + Math.cos(t * 1.1 + c * 2 + r) * 5, over = dy - 30 < top;
    if (out && over) s += out(c, r, dx, dy); else s += vdot(dx, dy, 1, 22, over);
  }
  return s;
}
// 温度計（k: 0 あたたかい … 1 つめたい）
function thermo(x, y0, y1, k, mark = null) {
  const lv = lerp(y0 + 40, y1 - 30, k), col = mix('#e8412c', CG.cold, k);
  let s = `<rect x="${x - 22}" y="${y0}" width="44" height="${y1 - y0}" rx="22" fill="#fff" stroke="${C.muted}" stroke-width="6"/><rect x="${x - 9}" y="${F1(lv)}" width="18" height="${F1(y1 - lv)}" fill="${col}"/><circle cx="${x}" cy="${y1 + 20}" r="40" fill="${col}" stroke="${C.muted}" stroke-width="6"/>`;
  for (let i = 1; i < 8; i++) s += `<line x1="${x + 26}" y1="${lerp(y0 + 40, y1 - 30, i / 8)}" x2="${x + 44}" y2="${lerp(y0 + 40, y1 - 30, i / 8)}" stroke="${C.muted}" stroke-width="4"/>`;
  if (mark) s += g(`<line x1="${x - 60}" y1="0" x2="${x + 60}" y2="0" stroke="${C.ochre}" stroke-width="8" stroke-linecap="round"/>` + ctext(x - 150, 0, 'ろてん', { size: 50, w: 900, fill: C.ochre }), { y: lerp(y0 + 40, y1 - 30, mark[0]), o: mark[1] });
  return s + ctext(x, y0 - 40, 'あたたかい', { size: 32, w: 900, fill: '#c9532c' }) + ctext(x, y1 + 100, 'つめたい', { size: 32, w: 900, fill: CG.cold });
}

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    let out = room() + `<rect x="1280" y="180" width="420" height="330" rx="10" fill="#cfe8f5" stroke="#fff" stroke-width="16"/><line x1="1490" y1="180" x2="1490" y2="510" stroke="#fff" stroke-width="12"/>` + cloud(1400, 300, 0.5);
    const GX = 1000, d1 = cueE(1) - cue(1), wet = eo(prog(t, cue(1) + 0.15 * d1, d1 * 0.8));
    out += g(glass(t, { wet, cold: 1 }), { x: GX, y: 760, s: 1.15 });
    // しばらく（時計）
    const cO = win(t, cue(1) - 0.1, cueE(1) + 0.3, 0.3), ca = prog(t, cue(1), d1) * 360 * 2;
    out += g(`<circle r="70" fill="#fff" stroke="${C.muted}" stroke-width="8"/><line x1="0" y1="0" x2="0" y2="-34" stroke="${C.ink}" stroke-width="8" stroke-linecap="round" transform="rotate(${F1(ca / 12)})"/><line x1="0" y1="0" x2="0" y2="-52" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" transform="rotate(${F1(ca)})"/><circle r="7" fill="${C.ink}"/>`, { x: 620, y: 300, o: cO }) + g(ctext(620, 410, 'しばらく すると…', { size: 40, w: 900, fill: C.muted }), { o: cO });
    out += kidShow('S', t, 270, 845, { s: 0.52, start: 0, n: 0, enter: 'pop', eyes: t > cue(1) + 0.5 * d1 && t < cue(3) ? 'wide' : null });
    out += kidShow('B', t, 480, 845, { s: 0.52, start: 0, n: 1, enter: 'pop', bubble: false, eyes: t > cue(1) + 0.5 * d1 && t < cue(3) ? 'wide' : null });
    out += topBadge();
    const d3 = cueE(3) - cue(3);
    out += pop(badge('あなは あいて いない', { fill: C.blueUi, size: 44 }), t, cue(3) + 0.2, 1420, 640, { end: 1e9 });
    out += g(text(0, 0, '？', { size: 190, w: 900, fill: C.ochre }), { x: 620, y: 380 + Math.sin(t * 3) * 8, o: prog(t, cue(3) + 0.45 * d3, 0.3) });
    out += pop(badge('この みずは どこから？', { fill: C.ochre, size: 38 }), t, cue(3) + 0.45 * d3, 600, 540);
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 760, 200);
      const TT = (inner, y, st) => g(`<text x="0" y="0" font-size="100" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">${inner}</text>`, { x: 760, y, o: prog(t, st, 0.4), s: lerp(0.94, 1, eo(prog(t, st, 0.6))) });
      out += TT(`つめたい コップの まわりに`, 350, t0 + 0.6) + TT(`どうして <tspan fill="${CG.cold}">みず</tspan>が つくの？`, 520, t0 + 1.1);
      out += pop(g(glass(t, { wet: 1 }), { s: 1.2 }), t, t0 + 1.6, 1630, 800);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'そとの みずは どこから？', { size: 68, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'なかの ジュースが しみだした'], ['②', 'こおりが とけて そとに でて きた'], ['③', 'まわりの くうきの なかから']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 980, 54)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += pop(g(glass(t, { wet: 1 }), { s: 1.0 }), t, 0.6, 1670, 800);
    out += g(text(0, 0, '？', { size: 130, w: 900, fill: C.ochre }), { x: 1560, y: 330 + Math.sin(t * 3) * 6, o: prog(t, 1.0, 0.3) });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1740, y: 290, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 空気の中の、目に見えない水
SCENES.push({
  id: 'vapor',
  draw(t) {
    let out = room();
    const GX = 960, GS = 1.15, d0 = cueE(0) - cue(0), d3 = cueE(3) - cue(3);
    const vO = prog(t, cue(0) + 0.4 * d0, 0.6), near = (x, y) => Math.abs(x - GX) < 190 && y > 320;
    out += vapors(t, 46, 80, 150, 1840, 720, vO, 3, near);
    const mv = prog(t, cue(3) + 0.3, d3 * 0.6);
    out += g(glass(t, { wet: 0.25 + 0.75 * eo(mv), cold: 1, seed: 2 }), { x: GX, y: 760, s: GS });
    // 水蒸気がコップへ → 水のつぶ
    if (mv > 0) for (let i = 0; i < 10; i++) {
      const sd = i % 2 ? 1 : -1, u = clamp(mv * 1.8 - i * 0.08), sx = GX + sd * (330 + rnd(i, 4) * 120), sy = 300 + rnd(i, 6) * 380, ex = GX + sd * 128, ey = 420 + rnd(i, 8) * 280;
      if (u > 0 && u < 1) out += vdot(lerp(sx, ex, eo(u)), lerp(sy, ey, eo(u)), Math.min(1, u * 4), 15);
    }
    out += topBadge();
    out += tag(420, 300, 'めに みえない みず', 560, 430, win(t, cue(0) + 0.4 * d0 + 0.5, cue(1) - 0.1, 0.3), { col: CG.dropLn, size: 46 });
    out += pop(badge('すいじょうき', { fill: CG.cold, size: 64, pad: 46 }), t, cue(1) + 0.3, 420, 300, { end: cue(3) - 0.2 });
    out += note('すいじょうきが、みずに もどった', t, cue(3) + 0.45 * d3, 1e9, CG.cold, 1380, 190, 800);
    // しみ出したのではない
    const xO = prog(t, cue(3) + 0.2, 0.3);
    if (xO > 0) out += g(`<path d="M ${GX - 60} 560 L ${GX - 200} 560 M ${GX - 170} 536 L ${GX - 204} 560 L ${GX - 170} 584" fill="none" stroke="${C.muted}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 20" opacity="0"/>`, { o: xO });
    out += kidShow('B', t, 250, 850, { s: 0.55, start: cue(2) - 1.0, n: 0, end: cue(3) + 1.2 });
    return out;
  },
});

// 4. 空気がふくめる水蒸気の量
SCENES.push({
  id: 'table',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const BY = 720, LX = 200, RX = 1060, d2 = cueE(2) - cue(2);
    const side = (x, k, rows, lab, g2, st, sub) => {
      const fill = prog(t, st, 0.5);
      let s = airBox(t, x, BY, 1, k, fill > 0 ? rows : 0, { cols: 5 });
      s += pop(badge(lab, { fill: k ? CG.cold : '#c9532c', size: 54, pad: 40 }), t, 0.5, x + 200, 235);
      s += pop(ctext(0, 0, g2, { size: 64, w: 900, fill: k ? CG.cold : '#c9532c' }) + ctext(0, 62, 'まで', { size: 40, w: 900, fill: C.muted }), t, st + 0.4, x + BX.w + 200, sub);
      return s;
    };
    out += side(LX, 0, 4, '30ど', '30.4グラム', cue(3) + 0.2, 480);
    out += side(RX, 1, 0, '10ど', '9.4グラム', cue(4) + 0.2, 480);
    // 10度の箱：水蒸気は少し
    if (t > cue(4) + 0.2) { const o = prog(t, cue(4) + 0.2, 0.5); for (let i = 0; i < 6; i++) out += vdot(RX + (i % 5 + 0.5) * 80 + Math.sin(t * 1.3 + i) * 7, BY - 55 - Math.floor(i / 5) * 100 + Math.cos(t * 1.1 + i * 2) * 5, o, 22); }
    out += note('ふくめる りょうには かぎりが ある', t, cue(0) + 0.3, cue(1) - 0.2, C.muted, 1180, 110, 820);
    out += note('あたたかい くうきほど、たくさん ふくめる', t, cue(1) + 0.2, cue(2) - 0.2, '#c9532c', 1180, 110, 820);
    out += note('1メートルの はこの くうきで くらべる', t, cue(2) + 0.2, 1e9, C.muted, 1180, 110, 820);
    // 1メートルのしるし
    const mO = win(t, cue(2) + 0.3, cue(3) - 0.1, 0.3);
    if (mO > 0) out += g(`<line x1="${LX}" y1="${BY + 40}" x2="${LX + BX.w}" y2="${BY + 40}" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round"/><line x1="${LX - 40}" y1="${BY - BX.h}" x2="${LX - 40}" y2="${BY}" stroke="${C.ochre}" stroke-width="7" stroke-linecap="round"/>` +
      ctext(LX + 200, BY + 84, '1メートル', { size: 40, w: 900, fill: C.ochre }) + `<text x="${LX - 64}" y="${BY - 210}" font-size="40" font-weight="900" fill="${C.ochre}" text-anchor="middle" dominant-baseline="middle" transform="rotate(-90 ${LX - 64} ${BY - 210})">1メートル</text>`, { o: mO });
    return out;
  },
});

// 5. 冷やされた空気が、水を出す
SCENES.push({
  id: 'cool',
  draw(t) {
    let out = room();
    const GX = 420, GS = 1.25, BXX = 800, BY = 720, d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), d2 = cueE(2) - cue(2);
    const cool = eo(prog(t, cue(0) + 0.3 * d0, d0 * 0.6)), cap = 1 - 0.5 * eio(prog(t, cue(1) + 0.2 * d1, d1 * 0.7)), mv = prog(t, cue(2) + 0.25 * d2, d2 * 0.6);
    out += g(glass(t, { wet: 0, cold: 1, seed: 4 }), { x: GX, y: 760, s: GS });
    // つめたさが伝わる
    const cw = win(t, cue(0) + 0.2, cue(1) + 0.3, 0.3);
    for (let i = 0; i < 3; i++) out += g(`<path d="M 0 0 q 20 -16 40 0 t 40 0 t 40 0" fill="none" stroke="${CG.cold}" stroke-width="7" stroke-linecap="round"/>`, { x: GX + 180 + ((t * 40) % 40), y: 400 + i * 110, o: cw * 0.8 });
    let k = 0;
    out += airBox(t, BXX, BY, cap, cool, 4, { out: (c, r, dx, dy) => {
      const i = k++, u = clamp(mv * 1.6 - i * 0.07), ex = GX + (gxw(-200) + 4) * GS - (i % 2) * 6, ey = 380 + i * 42;
      if (u <= 0) return vdot(dx, dy, 1, 22, true);
      const x = lerp(dx, ex, eo(u)), y = lerp(dy, ey, eo(u));
      return u < 1 ? vdot(x, y, 1, lerp(22, 12, u), true) : drop(ex, ey + ((t * 12 + i * 20) % 30), 12);
    } });
    out += topBadge();
    out += ctext(BXX + 200, 250, 'コップの そばの くうき', { size: 42, w: 900, fill: C.muted });
    // ふくめる量のしるし
    const top = BY - BX.h * cap, lO = prog(t, cue(1) + 0.1, 0.3) * (1 - prog(t, cue(4) - 0.4, 0.3));
    out += g(`<line x1="${BXX + BX.w + 20}" y1="${F1(top)}" x2="${BXX + BX.w + 90}" y2="${F1(top)}" stroke="${CG.cold}" stroke-width="8" stroke-linecap="round"/>` + text(BXX + BX.w + 104, top - 22, 'ふくめる', { size: 40, w: 900, fill: CG.cold, anchor: 'start' }) + text(BXX + BX.w + 104, top + 26, 'りょう', { size: 40, w: 900, fill: CG.cold, anchor: 'start' }), { o: lO });
    out += note('コップに ひやされる', t, cue(0) + 0.3 * d0, cue(1) - 0.2, CG.cold, 1100, 150, 800);
    out += note('ひえると、ふくめる りょうが へる', t, cue(1) + 0.2, cue(2) - 0.2, CG.cold, 1100, 150, 800);
    out += note('ふくみきれない ぶんが、みずの つぶに', t, cue(2) + 0.2, cue(3) - 0.2, CG.over, 1100, 150, 800);
    out += pop(badge('けつろ', { fill: C.accent, size: 76, pad: 56 }), t, cue(3) + 0.3, 1560, 330);
    out += kidShow('K', t, 1480, 845, { s: 0.65, start: cue(4) - 1.0, n: 0, bubble: false });
    out += talkBubble('K', 1560, 600, 1500, 690);
    return out;
  },
});

// 6. 露点
SCENES.push({
  id: 'dew',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const BXX = 760, BY = 720, d0 = cueE(0) - cue(0), d2 = cueE(2) - cue(2);
    const k = 0.5 * eio(prog(t, cue(0) + 0.15 * d0, d0 * 0.75)) + 0.5 * eio(prog(t, cue(2) + 0.2, d2 * 0.5)), cap = 1 - 0.5 * k, fall = Math.max(0, t - (cue(2) + 0.2 + d2 * 0.45));
    out += thermo(380, 260, 660, k, [0.5, prog(t, cue(1) + 0.2, 0.3)]);
    let n = 0;
    out += airBox(t, BXX, BY, cap, k, 3, { out: (c, r, dx, dy) => { const i = n++, f = Math.max(0, fall - i * 0.12), y = Math.min(BY + 10, dy + 420 * f * f), x = dx + 330 + i * 26;
      return f <= 0 ? vdot(dx, dy, 1, 22, true) : drop(lerp(dx, x, clamp(f * 2.4)), y, 16); } });
    out += ctext(BXX + 200, 250, 'くうきを ひやして いくと…', { size: 42, w: 900, fill: C.muted });
    const top = BY - BX.h * cap;
    out += `<line x1="${BXX + BX.w + 20}" y1="${F1(top)}" x2="${BXX + BX.w + 90}" y2="${F1(top)}" stroke="${CG.cold}" stroke-width="8" stroke-linecap="round"/>` + text(BXX + BX.w + 104, top - 22, 'ふくめる', { size: 40, w: 900, fill: CG.cold, anchor: 'start' }) + text(BXX + BX.w + 104, top + 26, 'りょう', { size: 40, w: 900, fill: CG.cold, anchor: 'start' });
    out += note('ちょうど ふくみきれなく なる', t, cue(0) + 0.8 * d0, cue(1) - 0.1, C.ochre, 1250, 150, 800);
    out += pop(badge('ろてん', { fill: C.ochre, size: 76, pad: 56 }), t, cue(1) + 0.3, 1600, 580, { end: cue(2) - 0.2 });
    out += note('それより ひえると、あまりが みずの つぶに', t, cue(2) + 0.3, 1e9, CG.over, 1250, 150, 900);
    return out;
  },
});

// 7. むし暑い日ほど、たくさんつく
SCENES.push({
  id: 'humid',
  draw(t) {
    let out = room();
    const LX = 480, RX = 1440, d0 = cueE(0) - cue(0), el = Math.max(0, t - cue(0) - 0.3 * d0);
    out += `<line x1="960" y1="130" x2="960" y2="760" stroke="${C.line}" stroke-width="6" stroke-dasharray="14 14"/>`;
    const nr = (cx) => (x, y) => Math.abs(x - cx) < 170 && y > 370;
    out += vapors(t, 7, 90, 260, 870, 700, 1, 5, nr(LX)) + vapors(t, 40, 1050, 260, 1830, 700, 1, 9, nr(RX));
    out += g(glass(t, { wet: clamp(el / 30), cold: 1, seed: 6 }), { x: LX, y: 760 }) + g(glass(t, { wet: clamp(el / 3.5), cold: 1, seed: 8 }), { x: RX, y: 760 });
    out += topBadge();
    out += pop(badge('かわいた くうき', { fill: C.muted, size: 48 }), t, 0.4, LX, 190) + pop(badge('しめった くうき', { fill: CG.cold, size: 48 }), t, 0.6, RX, 190);
    out += pop(badge('すこし ひえた だけで つく', { fill: CG.cold, size: 40 }), t, cue(0) + 0.55 * d0, RX, 290, { end: cue(1) - 0.2 });
    const sO = prog(t, cue(1) + 0.2, 0.5);
    if (sO > 0) out += g(sunDisc(1790, 330, 54, 0.25), { o: sO }) + pop(badge('むしあつい ひは、すぐ びっしょり', { fill: '#c9532c', size: 40 }), t, cue(1) + 0.4, RX - 40, 290);
    return out;
  },
});

// 8. めがねがくもるのも同じ
SCENES.push({
  id: 'glasses',
  draw(t) {
    const d0 = cueE(0) - cue(0), d1 = cueE(1) - cue(1), sw = eio(prog(t, cue(0) + 0.42 * d0, 1.0)), fog = prog(t, cue(0) + 0.42 * d0 + 0.8, 1.0);
    let out = `<rect width="1920" height="1080" fill="#dcebf2"/>`;
    // れいぼうの へや
    out += `<rect x="120" y="150" width="330" height="110" rx="18" fill="#fff" stroke="#b9c6cf" stroke-width="6"/><rect x="150" y="226" width="270" height="12" rx="6" fill="#b9c6cf"/>`;
    for (let i = 0; i < 3; i++) out += `<path d="M ${190 + i * 90} ${280 + ((t * 40 + i * 20) % 60)} q 14 20 0 40" fill="none" stroke="${CG.cold}" stroke-width="7" stroke-linecap="round" opacity="0.6"/>`;
    // むしあつい そと（右から入ってくる）
    const ox = lerp(1920, 0, sw);
    out += `<g transform="translate(${F1(ox)} 0)"><rect width="1920" height="1080" fill="#ffe9c9"/><rect x="0" y="800" width="1920" height="280" fill="#cfe0a8"/>` + sunDisc(1650, 240, 80, 0.3) + vapors(t, 44, 60, 140, 1860, 760, 1, 11, (x, y) => Math.abs(x - 640) < 300 && y > 180) + `</g>`;
    out += pop(badge('れいぼうの へや', { fill: CG.cold, size: 46 }), t, 0.4, 1250, 180, { end: cue(0) + 0.42 * d0 });
    out += pop(badge('むしあつい そと', { fill: '#c9532c', size: 46 }), t, cue(0) + 0.42 * d0 + 0.5, 1420, 180, { end: cue(1) - 0.2 });
    // 顔とめがね
    const FX = 640, FY = 500, lens = sd => `<circle cx="${sd * 108}" cy="-6" r="84" fill="#eaf6fb" fill-opacity="0.5" stroke="${C.ink}" stroke-width="12"/><circle cx="${sd * 108}" cy="-6" r="78" fill="#fff" opacity="${F1(fog * 0.88 * 100) / 100}"/>`;
    out += g(`<rect x="-70" y="200" width="140" height="130" fill="${CG.skin}"/><path d="M -300 470 Q -300 300 -70 290 L 70 290 Q 300 300 300 470 L 300 600 L -300 600 Z" fill="#5f9e86"/>` +
      `<ellipse cx="-236" cy="6" rx="36" ry="56" fill="${CG.skin}"/><ellipse cx="236" cy="6" rx="36" ry="56" fill="${CG.skin}"/><circle r="240" fill="${CG.skin}"/><path d="M -242 0 Q -256 -262 0 -256 Q 256 -262 242 0 Q 180 -140 0 -136 Q -180 -140 -242 0 Z" fill="${CG.hair}"/>` +
      `<circle cx="-108" cy="-6" r="17" fill="${CG.hair}"/><circle cx="108" cy="-6" r="17" fill="${CG.hair}"/><path d="M -50 110 Q 0 ${fog > 0.5 ? 120 : 150} 50 110" fill="none" stroke="${CG.hair}" stroke-width="10" stroke-linecap="round"/>` +
      `<circle cx="-150" cy="84" r="28" fill="#f2a99a" opacity="0.6"/><circle cx="150" cy="84" r="28" fill="#f2a99a" opacity="0.6"/>` + lens(-1) + lens(1) + `<path d="M -24 -10 Q 0 -26 24 -10 M -192 -10 L -240 -24 M 192 -10 L 240 -24" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/>`, { x: FX, y: FY, s: 0.95 });
    out += topBadge();
    out += tag(FX + 260, 190, 'くもった！', FX + 110, FY - 80, win(t, cue(0) + 0.42 * d0 + 1.6, cue(1) - 0.1, 0.3), { col: CG.cold, size: 52 });
    // レンズのアップ
    const zO = prog(t, cue(1) + 0.2, 0.4);
    if (zO > 0) {
      const ZX = 1400, ZY = 470, R = 270, gr = prog(t, cue(1) + 0.6, d1 * 0.6);
      let z = `<circle r="${R}" fill="#fff5e2" stroke="${CG.cold}" stroke-width="8"/><clipPath id="glz"><circle r="${R - 6}"/></clipPath><g clip-path="url(#glz)"><rect x="-300" y="-300" width="150" height="600" fill="#cfe6f3"/><rect x="-150" y="-300" width="16" height="600" fill="${C.ink}" opacity="0.25"/>`;
      for (let i = 0; i < 8; i++) { const u = ((t * 0.35 + i / 8) % 1), y = -210 + i * 60, x = lerp(240, -110, u); z += u < 0.9 ? vdot(x, y + Math.sin(t * 2 + i) * 8, Math.min(1, u * 5), 15) : ''; }
      for (let i = 0; i < 12; i++) z += drop(-124 + rnd(i, 2) * 18, -230 + i * 42, 6 + rnd(i, 3) * 4, clamp(gr * 12 - i));
      z += `</g>`;
      out += g(z, { x: ZX, y: ZY, o: zO, s: Math.max(0.001, back(zO)) });
      out += `<line x1="${FX + 180}" y1="${FY - 40}" x2="${ZX - R + 20}" y2="${ZY - 60}" stroke="${CG.cold}" stroke-width="5" stroke-dasharray="14 12" opacity="${zO}"/>`;
      out += tag(ZX - 120, 130, 'ひえた レンズ', ZX - 200, ZY - 150, zO, { col: CG.cold, size: 42 });
      out += pop(badge('ちいさな みずの つぶが つく', { fill: CG.cold, size: 42 }), t, cue(1) + 0.5 * d1, ZX, 790);
    }
    return out;
  },
});

// 9. せいかいと みてみよう
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 300, NX = -470, L1 = 'まわりの くうきの なかから';
      let a = pop(card(1120, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: fit(L1, 860, 64, 900), w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += g(vapors(t, 16, 500, 440, 1420, 800, 1, 13, (x, y) => Math.abs(x - 960) < 150), { o: prog(t, 2.0, 0.4) }) + pop(g(glass(t, { wet: 1, seed: 3 }), { s: 0.9 }), t, 1.8, 960, 820);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const items = [
        [dot(C.blueUi), 'いろつき ジュースの コップと、からの コップを ならべる', C.ink, cue(1) + 0.3],
        [dot(C.accent), 'そとの みずを しろい ティッシュで ふく', C.ink, cue(2) + 0.2],
        [dot(C.ochre), 'いろは つく？ → つかない はず', C.ink, cue(3) + 0.2],
        [warn, 'そとの みずは なめない。ふくだけ', C.red, cue(4) + 0.2],
        [warn, 'ガラスの コップは、おとなと いっしょに', C.red, cue(5) + 0.2],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1060, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520, clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const tbl = `<rect x="-280" y="-270" width="560" height="540" fill="${CG.wall}"/><rect x="-280" y="170" width="560" height="100" fill="${CG.table}"/>`;
      const tissue = (x, y, r = 0, spot = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M -70 -50 L 60 -60 L 74 44 L -60 56 Z" fill="#fff" stroke="#d5d0c4" stroke-width="4" stroke-linejoin="round"/>${spot > 0 ? `<ellipse cx="4" cy="0" rx="36" ry="26" fill="#dfeef6" stroke="#b8d8ea" stroke-width="3" opacity="${spot}"/>` : ''}</g>`;
      const p1 = win(t, cue(1) + 0.1, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(card(W, H) + clip(tbl + g(glass(t, { wet: 1, juice: '#a45bd0', seed: 5 }), { x: -120, y: 172, s: 0.62 }) + g(glass(t, { level: 0, wet: 0 }), { x: 130, y: 172, s: 0.62 }), 'lk1') +
        ctext(-120, -212, 'いろつき', { size: 38, w: 900, fill: '#8a3fb8' }) + ctext(130, -212, 'から', { size: 38, w: 900, fill: C.muted }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) { const wy = Math.sin(t * 3) * 50;
        b += g(card(W, H) + clip(tbl + g(glass(t, { wet: 0.8, juice: '#a45bd0', seed: 5 }), { x: -60, y: 172, s: 0.75 }) + tissue(60, 30 + wy, -8), 'lk2') + ctext(0, -212, 'しろい ティッシュで ふく', { size: 38, w: 900, fill: C.accent }), { x: PX, y: PY, o: p2 }); }
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) b += g(card(W, H) + clip(tbl + g(tissue(0, 0, -6, 1), { x: 0, y: 20, s: 2.1 }), 'lk3') + ctext(0, -212, 'いろは つかない はず', { size: 40, w: 900, fill: C.ochre }) + ctext(0, 215, 'みずは くうきから きた', { size: 34, w: 900, fill: C.ink }), { x: PX, y: PY, o: p3 });
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) { const two = t > cue(5);
        b += g(card(W, H) + clip(tbl + g(glass(t, { wet: 1, juice: '#a45bd0', seed: 5 }), { x: 0, y: 172, s: 0.8 }) + (two ? '' : cross(150, -60, 0.7)), 'lk4') +
          ctext(0, -212, two ? 'おとなと いっしょに' : 'なめない。ふくだけ', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p4 }); }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「ゆげと しろい いき」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
