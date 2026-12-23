// エレベーターで、おなかがフワッとするのはなぜ？
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const F1 = v => Math.round(v * 10) / 10;
const RAD = Math.PI / 180;
const EV = { shaft: '#e6ecf1', wall: '#b9c3cc', wallDk: '#9aa6b1', car: '#fbf6ea', edge: '#35657f', steel: '#8b9199', push: '#2f7de1', pull: '#b0762a', fuwa: '#e8762c', ok: '#1f8a36',
  skin: '#f6d6bd', hair: '#3a2a22', shirt: '#5f86a8', pants: '#3b4a5c', organ: '#f29a8e', gut: '#f6b9a0', slide: '#e8973a' };
// 矢印（右向きが基本。r で回す）
const arrowR = (len, col, w = 16) => `<path d="M 0 0 L ${F1(len)} 0 M ${F1(len - w * 1.8)} ${-w * 1.6} L ${F1(len + 2)} 0 L ${F1(len - w * 1.8)} ${w * 1.6}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const arrowUp = (x, y, len, col, w = 18, o = 1) => g(arrowR(len, col, w), { x, y, r: -90, o });
const arrowDn = (x, y, len, col, w = 18, o = 1) => g(arrowR(len, col, w), { x, y, r: 90, o });
function tag(x, y, str, tx, ty, o, { col = C.ink, size = 46 } = {}) {
  if (o <= 0) return '';
  const w = tw(str, size, 900), sx = tx < x - w / 2 ? x - w / 2 - 18 : tx > x + w / 2 ? x + w / 2 + 18 : x, sy = sx === x ? (ty > y ? y + size * 0.8 : y - size * 0.8) : y;
  return g(`<line x1="${sx}" y1="${sy}" x2="${tx}" y2="${ty}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="9" fill="${col}"/>` +
    `<rect x="${x - w / 2 - 18}" y="${y - size * 0.8}" width="${w + 36}" height="${size * 1.6}" rx="16" fill="#fff" opacity="0.94"/>` + ctext(x, y + 2, str, { size, w: 900, fill: col }), { o });
}
const note = (str, t, start, end, fill, x, y = 105, maxW = 700) => pop(badge(str, { fill, size: fit(str, maxW, 44) }), t, start, x, y, { end });
// 「フワッ」の印
const fuwa = (x, y, o, t, s = 1) => o <= 0 ? '' : g(`<path d="M -46 -44 q 10 -16 20 0 M -10 -56 q 10 -16 20 0 M 26 -44 q 10 -16 20 0" fill="none" stroke="${EV.fuwa}" stroke-width="7" stroke-linecap="round"/>` +
  text(0, 0, 'フワッ', { size: 56, w: 900, fill: EV.fuwa, extra: 'stroke="#fffaf0" stroke-width="12" paint-order="stroke" stroke-linejoin="round"' }), { x, y: y - 8 - Math.abs(Math.sin(t * 3)) * 10, o, s });

// ---------- おとな（前向き。足もとが 0,0） ----------
function person({ shirt = EV.shirt } = {}) {
  return `<rect x="-34" y="-160" width="28" height="150" rx="12" fill="${EV.pants}"/><rect x="6" y="-160" width="28" height="150" rx="12" fill="${EV.pants}"/>` +
    `<path d="M -42 -16 Q -42 0 -24 0 L -4 0 L -4 -18 Z" fill="#4a3a30"/><path d="M 42 -16 Q 42 0 24 0 L 4 0 L 4 -18 Z" fill="#4a3a30"/>` +
    `<rect x="-78" y="-316" width="26" height="150" rx="13" fill="${shirt}"/><rect x="52" y="-316" width="26" height="150" rx="13" fill="${shirt}"/><circle cx="-65" cy="-162" r="14" fill="${EV.skin}"/><circle cx="65" cy="-162" r="14" fill="${EV.skin}"/>` +
    `<rect x="-56" y="-330" width="112" height="190" rx="34" fill="${shirt}"/><rect x="-14" y="-350" width="28" height="30" fill="${EV.skin}"/>` +
    `<circle cx="0" cy="-388" r="52" fill="${EV.skin}"/><path d="M -53 -386 Q -56 -446 0 -444 Q 56 -446 53 -386 Q 40 -420 0 -420 Q -40 -420 -53 -386 Z" fill="${EV.hair}"/>` +
    `<circle cx="-18" cy="-384" r="5.5" fill="${EV.hair}"/><circle cx="18" cy="-384" r="5.5" fill="${EV.hair}"/><path d="M -12 -364 Q 0 -354 12 -364" fill="none" stroke="${EV.hair}" stroke-width="4.5" stroke-linecap="round"/>`;
}
// 体重計の台（上の面が y=-30）
const scalePad = () => `<rect x="-120" y="-30" width="240" height="30" rx="10" fill="#dfe5ea" stroke="${EV.steel}" stroke-width="5"/><rect x="-34" y="-22" width="68" height="14" rx="5" fill="#fff" stroke="${EV.steel}" stroke-width="3"/>`;
// 体重計にのった人＋力の矢印。up: 台がおし返す力の大きさ（1 がふだん）
function onScale(t, { up = 1, arrows = 1, s = 0.9, pullO = 1 } = {}) {
  let o = scalePad() + g(person(), { y: -30, s });
  if (arrows > 0) {
    const p = Math.sin(t * 5) * 4;
    o += arrowDn(-150, -300 * s, 150, EV.pull, 20, arrows * pullO) + arrowUp(150, -40 + p * 0, 150 * up, EV.push, 20, arrows);
  }
  return o;
}
// ---------- エレベーター（かごは画面に止めて、かべの印を流す）。off>0 でかごが上へ ----------
function liftView(t, { cx, fy, off = 0, inner = '', w = 440, h = 540 }) {
  const X0 = cx - 300, X1 = cx + 300;
  let o = `<rect x="${X0}" y="0" width="600" height="1080" fill="${EV.shaft}"/>`;
  for (let i = 0; i < 4; i++) {
    const y = F1((((i * 380 + off) % 1520) + 1520) % 1520 - 220);
    o += `<rect x="${X0 + 26}" y="${y}" width="86" height="16" fill="${EV.wallDk}"/><rect x="${X1 - 112}" y="${y}" width="86" height="16" fill="${EV.wallDk}"/>` +
      `<rect x="${X1 - 100}" y="${y - 150}" width="74" height="150" fill="#d5dde4" stroke="${EV.wallDk}" stroke-width="5"/><line x1="${X1 - 63}" y1="${y - 150}" x2="${X1 - 63}" y2="${y}" stroke="${EV.wallDk}" stroke-width="4"/>`;
  }
  o += `<rect x="${X0}" y="0" width="26" height="1080" fill="${EV.wall}"/><rect x="${X1 - 26}" y="0" width="26" height="1080" fill="${EV.wall}"/>`;
  o += `<line x1="${cx - 60}" y1="0" x2="${cx - 60}" y2="${fy - h}" stroke="${EV.steel}" stroke-width="7"/><line x1="${cx + 60}" y1="0" x2="${cx + 60}" y2="${fy - h}" stroke="${EV.steel}" stroke-width="7"/>`;
  o += `<rect x="${cx - w / 2}" y="${fy - h}" width="${w}" height="${h + 18}" rx="16" fill="${EV.car}" stroke="${EV.edge}" stroke-width="9"/><rect x="${cx - w / 2}" y="${fy}" width="${w}" height="18" fill="${EV.edge}"/>` +
    `<rect x="${cx - 70}" y="${fy - h + 12}" width="140" height="14" rx="7" fill="#fff3b8"/>`;
  return o + g(inner, { x: cx, y: fy });
}
// 速さの矢印（v>0 上、v<0 下）
function speedArrow(x, y, v, o = 1) {
  if (o <= 0) return '';
  const raw = Math.abs(v) * 190, len = raw < 8 ? 0 : Math.max(46, Math.min(190, raw)), col = C.muted;
  let s = `<rect x="-74" y="-250" width="148" height="500" rx="24" fill="#fff" opacity="0.9"/>` + ctext(0, -212, 'はやさ', { size: 36, w: 900, fill: C.muted });
  if (len < 8) s += `<circle cx="0" cy="20" r="12" fill="${col}"/>` + ctext(0, 214, 'とまる', { size: 32, w: 900, fill: C.muted });
  else s += (v > 0 ? arrowUp(0, 20 + len / 2, len, col, 20) : arrowDn(0, 20 - len / 2, len, col, 20)) + ctext(0, 214, v > 0 ? 'うえへ' : 'したへ', { size: 34, w: 900, fill: C.muted });
  return g(s, { x, y, o });
}
// 体重計の はり（k=-1 かるい … 0 ふだん … 1 おもい）
function dial(k, { read = '', readO = 0, sub = '', subO = 0 } = {}) {
  const W = 520, H = 470, cy = 70, R = 170, a = (-90 + k * 58) * RAD;
  const arc = (a0, a1, col) => `<path d="M ${F1(R * Math.cos(a0 * RAD))} ${F1(cy + R * Math.sin(a0 * RAD))} A ${R} ${R} 0 0 1 ${F1(R * Math.cos(a1 * RAD))} ${F1(cy + R * Math.sin(a1 * RAD))}" fill="none" stroke="${col}" stroke-width="30"/>`;
  let o = card(W, H) + ctext(0, -190, 'たいじゅうけいの はり', { size: 38, w: 900, fill: C.muted });
  o += arc(-160, -112, '#9fd3ae') + arc(-112, -68, '#e3e7ea') + arc(-68, -20, '#f1aaa0');
  o += ctext(-178, cy + 14, 'かるい', { size: 36, w: 900, fill: EV.ok }) + ctext(178, cy + 14, 'おもい', { size: 36, w: 900, fill: C.redUi }) + ctext(0, cy - R - 38, 'ふだん', { size: 34, w: 900, fill: C.muted });
  o += `<line x1="0" y1="${cy}" x2="${F1(150 * Math.cos(a))}" y2="${F1(cy + 150 * Math.sin(a))}" stroke="${C.ink}" stroke-width="12" stroke-linecap="round"/><circle cx="0" cy="${cy}" r="20" fill="${C.ink}"/>`;
  if (readO > 0) o += g(ctext(0, 150, read, { size: fit(read, 470, 54, 900), w: 900, fill: C.ink }), { o: readO });
  if (subO > 0) o += g(ctext(0, 204, sub, { size: fit(sub, 480, 28), w: 700, fill: C.muted }), { o: subO });
  return o;
}
// ---------- かんたんな子ども（横向き。右が前。おしり／足もとが 0,0） ----------
function simpleKid(pose = 'sit', col = '#e0715f', a = 0) {
  const head = (x, y) => `<circle cx="${x}" cy="${y}" r="26" fill="${EV.skin}"/><path d="M ${x - 27} ${y + 2} Q ${x - 30} ${y - 30} ${x} ${y - 28} Q ${x + 22} ${y - 28} ${x + 26} ${y - 10} Q ${x + 4} ${y - 16} ${x - 14} ${y - 6} Z" fill="${EV.hair}"/><circle cx="${x + 12}" cy="${y + 2}" r="4" fill="${EV.hair}"/>`;
  if (pose === 'sit') return `<line x1="0" y1="-12" x2="${F1(62 * Math.cos(a * RAD))}" y2="${F1(-12 + 62 * Math.sin(a * RAD))}" stroke="${EV.pants}" stroke-width="18" stroke-linecap="round"/><line x1="0" y1="-14" x2="-12" y2="-66" stroke="${col}" stroke-width="32" stroke-linecap="round"/><line x1="-8" y1="-56" x2="26" y2="-34" stroke="${EV.skin}" stroke-width="11" stroke-linecap="round"/>` + head(-16, -104);
  return `<line x1="-8" y1="-4" x2="-8" y2="-52" stroke="${EV.pants}" stroke-width="15" stroke-linecap="round"/><line x1="10" y1="-4" x2="10" y2="-52" stroke="${EV.pants}" stroke-width="15" stroke-linecap="round"/><line x1="0" y1="-62" x2="0" y2="-108" stroke="${col}" stroke-width="32" stroke-linecap="round"/>` + head(0, -148);
}
// ---------- すべり台（地面が y=0。右へすべる） ----------
const SL_P = [[-110, -300], [-10, -300], [50, -110], [150, -44]];
function slidePt(u) {
  const [a, b, c, d] = SL_P, m = 1 - u, f = k => m * m * m * a[k] + 3 * m * m * u * b[k] + 3 * m * u * u * c[k] + u * u * u * d[k];
  const df = k => 3 * m * m * (b[k] - a[k]) + 6 * m * u * (c[k] - b[k]) + 3 * u * u * (d[k] - c[k]);
  return [f(0), f(1), Math.atan2(df(1), df(0)) / RAD];
}
function slideG() {
  const [a, b, c, d] = SL_P;
  return `<line x1="-250" y1="0" x2="-196" y2="-300" stroke="${EV.steel}" stroke-width="12" stroke-linecap="round"/><line x1="-180" y1="0" x2="-126" y2="-300" stroke="${EV.steel}" stroke-width="12" stroke-linecap="round"/>` +
    [0.2, 0.4, 0.6, 0.8].map(k => `<line x1="${-250 + 54 * k}" y1="${-300 * k}" x2="${-180 + 54 * k}" y2="${-300 * k}" stroke="${EV.steel}" stroke-width="9"/>`).join('') +
    `<line x1="-110" y1="-290" x2="-110" y2="0" stroke="${EV.steel}" stroke-width="12"/><line x1="150" y1="-40" x2="150" y2="0" stroke="${EV.steel}" stroke-width="12"/>` +
    `<path d="M -200 -300 L ${a[0]} ${a[1]} C ${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]} L 250 -38" fill="none" stroke="${EV.slide}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<line x1="-200" y1="-300" x2="-200" y2="-380" stroke="${EV.steel}" stroke-width="10" stroke-linecap="round"/><line x1="-200" y1="-376" x2="-110" y2="-376" stroke="${EV.steel}" stroke-width="10" stroke-linecap="round"/>`;
}
// すべっている子（u: 0〜1）
const slider = (u, col) => { const [x, y, a] = slidePt(u); return g(simpleKid('sit', col, a), { x: x - 10 * Math.sin(a * RAD), y: y - 16, r: a * 0.25 }); };

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const CX = 700, FY = 760, ts = cue(0) + 0.5, x = Math.max(0, t - ts), A = 130, Tm = 3, off = -(x < Tm ? 0.5 * A * x * x : 0.5 * A * Tm * Tm + A * Tm * (x - Tm));
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    out += liftView(t, { cx: CX, fy: FY, off, w: 480, h: 520 });
    out += kidShow('S', t, CX - 105, FY, { s: 0.52, start: 0, n: 0, enter: 'pop', side: 'left', eyes: t > cue(1) && t < cue(3) ? 'wide' : null });
    out += kidShow('B', t, CX + 115, FY, { s: 0.52, start: 0, n: 1, enter: 'pop', bubble: false, eyes: t > cue(1) && t < cue(3) ? 'wide' : null });
    out += topBadge();
    const dO = win(t, ts, cue(1) + 0.5, 0.3), p = Math.max(0, Math.sin(t * 5)) * 10;
    out += arrowDn(1110, 380 + p, 170, C.muted, 26, dO) + g(ctext(1110, 320, 'したへ', { size: 50, w: 900, fill: C.muted }), { o: dO });
    const fO = win(t, cue(1) + 0.5, cue(3) + 2.2, 0.3);
    out += fuwa(CX - 105, FY - 66, fO, t, 0.7) + fuwa(CX + 115, FY - 54, fO, t + 0.5, 0.7);
    const sO = prog(t, cue(3) - 0.2, 0.5);
    if (sO > 0) {
      const u = ((t - cue(3)) % 2.6) / 2.6, ku = clamp((u - 0.12) / 0.6), [sx, sy] = slidePt(ku);
      const sc = g(`<rect x="-300" y="-270" width="600" height="540" rx="28" fill="#e3f3fb"/><rect x="-300" y="190" width="600" height="80" fill="#a9d48f"/>` +
        g(slideG() + (u > 0.9 ? '' : slider(ku, '#e0715f')), { x: 10, y: 190, s: 0.85 }) + fuwa(10 + sx * 0.85 + 130, 190 + sy * 0.85 - 60, ku > 0.15 && ku < 0.75 ? 1 : 0, t, 0.8) +
        ctext(0, -220, 'すべりだいでも', { size: 46, w: 900, fill: C.ink }), { x: 1480, y: 450, o: sO });
      out += `<g filter="url(#shadow)">${sc}</g>`;
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 230);
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}">エレベーターで おなかが</text>`, { x: 960, y: 390, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="108" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${EV.fuwa}">フワッ</tspan>と するのは なぜ？</text>`, { x: 960, y: 560, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += fuwa(960, 760, prog(t, t0 + 1.8, 0.3), t, 1.5);
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'フワッと するのは いつ？', { size: 68, w: 900 }), t, 0.3, 780, 200);
    const opts = [['①', 'うごいて いる あいだ、ずっと'], ['②', 'うごきが かわる ときだけ'], ['③', 'とまった あと']];
    const cur = curLine();
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-600" y="-80" width="1200" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1180, 140) +
        `<circle cx="-500" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-500, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-430, 2, s, { size: 54, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 780, 384 + i * 166);
    });
    out += fuwa(1700, 250, prog(t, 0.8, 0.3), t, 1.1);
    out += kidShow('S', t, 1700, 850, { s: 0.6, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1500, y: 520, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. 体重計は、おし返す力をはかる
SCENES.push({
  id: 'scale',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/><rect x="0" y="770" width="1920" height="310" fill="${C.paperSoft}"/><line x1="0" y1="770" x2="1920" y2="770" stroke="${C.line}" stroke-width="6"/>` + topBadge();
    const PX = 640, PY = 770, d0 = cueE(0) - cue(0);
    const uO = prog(t, cue(0) + 0.45 * d0, 0.4), dO = prog(t, cue(1) + 0.25 * (cueE(1) - cue(1)), 0.4), p = Math.max(0, Math.sin(t * 5)) * 8;
    out += g(scalePad() + g(person(), { y: -30, s: 0.95 }), { x: PX, y: PY });
    out += tag(PX - 330, PY - 60, 'たいじゅうけい', PX - 124, PY - 16, win(t, cue(0) + 0.2, cue(1) - 0.2, 0.3), { size: 44, col: C.blueUi });
    out += arrowUp(PX + 170, PY - 40 - p, 170, EV.push, 24, uO) + g(ctext(PX + 400, PY - 190, 'だいが', { size: 46, w: 900, fill: EV.push }) + ctext(PX + 400, PY - 132, 'おしかえす ちから', { size: 46, w: 900, fill: EV.push }), { o: uO });
    out += arrowDn(PX - 170, PY - 330 + p, 170, EV.pull, 24, dO) + g(ctext(PX - 400, PY - 330, 'ちきゅうが', { size: 46, w: 900, fill: EV.pull }) + ctext(PX - 400, PY - 272, 'ひく ちから', { size: 46, w: 900, fill: EV.pull }), { o: dO });
    out += note('はかって いるのは、だいが おしかえす ちから', t, cue(0) + 0.45 * d0 + 0.6, cue(1) - 0.2, EV.push, 800, 170, 1000);
    out += note('ふだんは ちょうど つりあう', t, cue(1) + 0.6 * (cueE(1) - cue(1)), 1e9, C.accent, 800, 170, 1000);
    out += pop(dial(0), t, 0.5, 1560, 440, { s: 0.92 });
    return out;
  },
});

// 4. 上へ動きだすと、重くなる
const LV = { cx: 760, fy: 780, sx: 1130, dx: 1510, dy: 400 };
SCENES.push({
  id: 'up',
  draw(t) {
    const ts = cue(1) + 0.3, x = Math.max(0, t - ts), k = eo(prog(t, ts, 0.8)), off = 32 * x * x;
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    out += liftView(t, { cx: LV.cx, fy: LV.fy, off, inner: onScale(t, { up: 1 + 0.45 * k, arrows: prog(t, cue(0) + 1.0, 0.4) }) }) + topBadge();
    out += speedArrow(LV.sx, 470, Math.min(1, x * 0.12), prog(t, 0.6, 0.4));
    const d2 = cueE(2) - cue(2), rO = prog(t, cue(2) + 0.25 * d2, 0.4), r2 = prog(t, cue(2) + 0.5 * d2, 0.4);
    out += pop(dial(k * 0.75, { read: r2 > 0 ? '68キロ → やく 75キロ' : '68キロ', readO: rO}), t, 0.5, LV.dx, LV.dy);
    out += note('エレベーターの なかで はかる', t, cue(0) + 0.3, cue(1) - 0.2, C.muted, LV.dx);
    out += note('うえへ はやく なりはじめる', t, cue(1) + 0.3, 1e9, C.redUi, LV.dx);
    out += note('ゆかが からだを つよく おしあげる', t, cue(1) + 0.55 * (cueE(1) - cue(1)), cue(2) + 0.45 * d2, EV.push, LV.dx + 30, 720, 600);
    if (r2 > 0) out += g(ctext(LV.dx + 30, 700, 'ちきゅうの ひく ちからの やく10ぶんの1の', { size: 31, w: 700, fill: C.muted }) + ctext(LV.dx + 30, 744, 'いきおいで はやく なる とき', { size: 31, w: 700, fill: C.muted }), { o: r2 });
    return out;
  },
});

// 5. 軽くなる一瞬
SCENES.push({
  id: 'down',
  draw(t) {
    const ph = [[cue(0) + 0.5, cue(1) - 0.35], [cue(1) - 0.1, cue(2) - 0.35], [cue(2) - 0.1, cue(3) - 0.35], [cue(3) - 0.1, 1e9]];
    const pi = t < ph[1][0] ? 0 : t < ph[2][0] ? 1 : t < ph[3][0] ? 2 : 3, [p0, p1] = ph[pi], x = Math.max(0, t - p0);
    let v = 0, off = 0, k = 0;
    if (pi === 0 || pi === 3) { const xx = pi === 3 ? Math.max(0, x - 0.5) : x; v = -Math.min(1, xx * 0.16); off = -34 * xx * xx; k = -0.75 * eo(prog(xx, 0.02, 0.8)); }
    else if (pi === 1) { const D = cueE(1) + 0.5 - p0, q = clamp(x / D); v = 0.85 * (1 - q); off = 520 * D * (q - q * q / 2); k = -0.75 * eo(prog(x, 0.1, 0.7)) * (1 - prog(x, D, 0.5)); }
    else { v = -0.7; off = -420 * x; k = 0; }
    const dip = Math.min(prog(t, p0 - 0.25, 0.3), pi < 3 ? 1 - prog(t, p1, 0.3) : 1);
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>`;
    out += liftView(t, { cx: LV.cx, fy: LV.fy, off, inner: onScale(t, { up: 1 + 0.5 * k }) });
    out += fuwa(LV.cx + 10, LV.fy - 215, k < -0.3 ? 1 : 0, t, 0.9);
    out += `<rect x="${LV.cx - 300}" y="0" width="600" height="1080" fill="${C.paper}" opacity="${F1((1 - (t < ph[0][0] ? 1 : dip)) * 100) / 100}"/>` + topBadge();
    out += speedArrow(LV.sx, 470, v, t < ph[0][0] ? prog(t, 0.6, 0.4) : dip);
    out += pop(dial(k, { read: k < -0.3 ? 'かるく なる' : pi === 2 && x > 0.6 ? 'ふだんの すうじ' : '', readO: 1 }), t, 0.5, LV.dx, LV.dy);
    out += note('したへ はやく なりはじめる', t, ph[0][0], ph[0][1], C.blueUi, LV.dx);
    out += note('うえへ いくのが とまりかける', t, ph[1][0], ph[1][1], C.blueUi, LV.dx);
    out += note('おなじ はやさで うごく あいだ', t, ph[2][0], ph[2][1], C.muted, LV.dx);
    out += note('フワッと するのは、かるく なる いっしゅん', t, ph[3][0], 1e9, EV.fuwa, LV.dx);
    out += note('ゆかの おす ちからが よわまる', t, cue(0) + 0.45 * (cueE(0) - cue(0)), ph[0][1], EV.push, LV.dx + 30, 720, 600);
    out += kidShow('B', t, 200, 850, { s: 0.55, start: cue(4) - 1.2, n: 0, bubble: false });
    out += talkBubble('B', 235, 500, 215, 632);
    return out;
  },
});

// 6. ジェットコースターでも
const CO = { f: x => x < 420 ? 320 + (420 - x) * 0.22 : x > 1320 ? 760 : 320 + 440 * (u => u * u * (3 - 2 * u))((x - 420) / 900) };
SCENES.push({
  id: 'coaster',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="#e3f3fb"/>` + cloud(1500, 210, 0.9) + cloud(300, 620, 0.7) + `<rect x="0" y="800" width="1920" height="280" fill="#a9d48f"/>`;
    let d = ''; for (let x = -20; x <= 1940; x += 20) d += `${d ? ' L' : 'M'} ${x} ${F1(CO.f(x))}`;
    for (let x = 80; x <= 1900; x += 170) out += `<line x1="${x}" y1="${F1(CO.f(x))}" x2="${x}" y2="800" stroke="${EV.steel}" stroke-width="10"/>`;
    out += `<path d="${d}" fill="none" stroke="${C.redUi}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>` + topBadge();
    const T = 4.6, q = (t % T) / T, cx = q < 0.3 ? lerp(120, 430, q / 0.3) : lerp(430, 1820, Math.pow((q - 0.3) / 0.7, 1.7));
    const cy = CO.f(cx), ang = Math.atan2(CO.f(cx + 4) - CO.f(cx - 4), 8) / RAD, uu = (cx - 420) / 900, lift = uu > 0 && uu < 0.6 ? Math.sin(uu / 0.6 * Math.PI) : 0;
    const edge = Math.min(clamp(q / 0.06), clamp((1 - q) / 0.08));
    const cart = `<circle cx="-48" cy="-16" r="16" fill="#2b2f33"/><circle cx="48" cy="-16" r="16" fill="#2b2f33"/>` +
      g(simpleKid('sit', '#5f9e86'), { x: -14, y: -50 - lift * 20, s: 1.0 }) +
      `<path d="M -84 -30 L -84 -84 Q -84 -96 -72 -96 L -58 -96 L -58 -58 L 60 -58 Q 92 -58 92 -30 Z" fill="${C.yellow}" stroke="#c98f00" stroke-width="5" stroke-linejoin="round"/>`;
    out += g(cart, { x: cx, y: cy - 8, r: ang, o: edge });
    out += fuwa(cx + 200, cy - 200, lift > 0.25 ? edge : 0, t, 1.0);
    out += note('からだが うきそうに なる', t, cue(0) + 0.5 * (cueE(0) - cue(0)), cue(1) - 0.2, EV.fuwa, 1250, 150, 1000);
    out += note('からだと ざせきが いっしょに おちる', t, cue(1) + 0.3, cue(1) + 0.55 * (cueE(1) - cue(1)), C.blueUi, 1250, 150, 1000);
    out += note('ざせきが からだを ささえられない', t, cue(1) + 0.57 * (cueE(1) - cue(1)), 1e9, C.blueUi, 1250, 150, 1000);
    return out;
  },
});

// 7. 耳のおくが知らせる
SCENES.push({
  id: 'ear',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const mv = prog(t, cue(2) + 0.3, 0.5), hd = Math.sin((t - cue(2)) * 2.4) * 30 * mv, HX = 430, HY = 480 + hd, ZX = 1290, ZY = 450, ZR = 280;
    // 頭（前向き）
    out += g(`<ellipse cx="196" cy="6" rx="34" ry="52" fill="${EV.skin}" stroke="#e0b396" stroke-width="5"/><ellipse cx="-196" cy="6" rx="34" ry="52" fill="${EV.skin}" stroke="#e0b396" stroke-width="5"/>` +
      `<circle r="200" fill="${EV.skin}"/><path d="M -202 0 Q -214 -220 0 -214 Q 214 -220 202 0 Q 150 -120 0 -116 Q -150 -120 -202 0 Z" fill="${EV.hair}"/>` +
      `<circle cx="-70" cy="6" r="15" fill="${EV.hair}"/><circle cx="70" cy="6" r="15" fill="${EV.hair}"/><path d="M -44 86 Q 0 120 44 86" fill="none" stroke="${EV.hair}" stroke-width="9" stroke-linecap="round"/>` +
      `<circle cx="-112" cy="64" r="24" fill="#f2a99a" opacity="0.6"/><circle cx="112" cy="64" r="24" fill="#f2a99a" opacity="0.6"/><rect x="-60" y="190" width="120" height="120" fill="${EV.skin}"/><path d="M -260 420 Q -260 280 -60 270 L 60 270 Q 260 280 260 420 Z" fill="${EV.shirt}"/>`, { x: HX, y: HY });
    const eO = prog(t, cue(1) + 0.2, 0.4), EX = HX + 150, EY = HY + 10;
    if (eO > 0) {
      out += g(`<circle cx="${EX}" cy="${EY}" r="26" fill="none" stroke="${C.red}" stroke-width="8"/><line x1="${EX + 20}" y1="${EY - 18}" x2="${ZX - ZR + 50}" y2="${ZY - 190}" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 12"/><line x1="${EX + 20}" y1="${EY + 18}" x2="${ZX - ZR + 50}" y2="${ZY + 190}" stroke="${C.red}" stroke-width="5" stroke-dasharray="14 12"/>`, { o: eO });
      out += tag(HX + 60, 170, 'みみの おく', EX, EY - 30, eO * (1 - prog(t, cue(2) - 0.2, 0.3)), { col: C.red, size: 44 });
      // 大きくした絵：かべ（感じる所）・毛・つぶ
      const sh = -Math.cos((t - cue(2)) * 2.4) * 34 * mv;
      let z = `<circle r="${ZR}" fill="#fff" stroke="${C.red}" stroke-width="8"/><clipPath id="earz"><circle r="${ZR - 6}"/></clipPath><g clip-path="url(#earz)">`;
      z += `<rect x="-300" y="-300" width="170" height="600" fill="#f3b7b0"/><rect x="-130" y="-300" width="110" height="600" fill="#dcecf5"/>`;
      for (let i = 0; i < 9; i++) { const y = -200 + i * 50; z += `<path d="M -130 ${y} Q -90 ${y} -28 ${F1(y + sh * 0.8)}" fill="none" stroke="#b77b72" stroke-width="5" stroke-linecap="round"/>`; }
      for (let i = 0; i < 22; i++) { const c = i % 2, r = Math.floor(i / 2), y = -214 + r * 43 + c * 20 + sh, x = 6 + c * 44 + rnd(i, 3) * 8; z += `<circle cx="${F1(x)}" cy="${F1(y)}" r="${F1(19 + rnd(i, 4) * 5)}" fill="#ece4c6" stroke="#b9ad84" stroke-width="4"/>`; }
      z += `</g>`;
      out += g(z, { x: ZX, y: ZY, o: eO });
      out += tag(ZX + 150, ZY - 330, 'ちいさくて おもい つぶ', ZX + 40, ZY - 150, win(t, cue(1) + 0.45 * (cueE(1) - cue(1)), 1e9, 0.3), { col: C.ochre, size: 44 });
      if (mv > 0) {
        const up = Math.cos((t - cue(2)) * 2.4) > 0;  // 頭が下へ動いているとき（画面の y がふえる）
        out += g((up ? arrowDn(0, -70, 120, C.muted, 22) : arrowUp(0, 70, 120, C.muted, 22)), { x: HX - 300, y: 480, o: mv }) + g(ctext(HX - 300, 300, 'あたまが', { size: 36, w: 900, fill: C.muted }) + ctext(HX - 300, 346, 'うごく', { size: 36, w: 900, fill: C.muted }), { o: mv });
        out += g((sh > 0 ? arrowDn(0, -50, 90, C.ochre, 18) : arrowUp(0, 50, 90, C.ochre, 18)), { x: ZX + 170, y: ZY + 40, o: mv * clamp(Math.abs(sh) / 12) });
        out += g(ctext(ZX + 150, ZY + 160, 'ずれる', { size: 40, w: 900, fill: C.ochre }), { o: mv });
        const sO = prog(t, cue(2) + 0.55 * (cueE(2) - cue(2)), 0.4);
        if (sO > 0) {
          const ax = ZX - ZR + 30, ay = ZY - 60, bx = HX + 40, by = HY - 150 - hd;
          for (let i = 0; i < 5; i++) { const u = ((t * 0.9 + i / 5) % 1); out += `<circle cx="${F1(lerp(ax, bx, u))}" cy="${F1(lerp(ay, by, u) - Math.sin(u * Math.PI) * 60)}" r="11" fill="${C.yellow}" stroke="#c98f00" stroke-width="3" opacity="${F1(sO * Math.min(1, u * 5, (1 - u) * 5) * 100) / 100}"/>`; }
          out += g(badge('のう', { fill: C.ochre, size: 40 }), { x: HX, y: HY - 250, o: sO });
          out += pop(badge('うごきを のうに しらせる', { fill: C.ochre, size: 44 }), t, cue(2) + 0.55 * (cueE(2) - cue(2)), 1290, 770);
        }
      }
    }
    out += g(text(0, 0, '？', { size: 200, w: 900, fill: C.ochre }), { x: 1200, y: 440 + Math.sin(t * 3) * 8, o: win(t, cue(0) + 0.4, cue(1) - 0.1, 0.3) });
    out += note('どこで かんじる？', t, cue(0) + 0.4, cue(1) - 0.1, C.ochre, 1200, 200, 800);
    return out;
  },
});

// 8. おなかの中が、一瞬おくれる？
SCENES.push({
  id: 'organs',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const CX = 720, T = 3.4, on = t > cue(2), q = on ? ((t - cue(2)) % T) : -1;
    const drop = q0 => q0 < 0 ? 0 : 70 * (eio(clamp(q0 / 0.55)) - eio(clamp((q0 - 1.9) / 1.2)));
    const by = drop(q), oy = drop(q - 0.3), lag = by - oy, sway = Math.sin(t * 1.6) * 4;
    // 体（胴）
    let b = `<circle cx="0" cy="110" r="96" fill="${EV.skin}"/><rect x="-44" y="180" width="88" height="70" fill="${EV.skin}"/>` +
      `<path d="M -230 330 Q -230 236 -120 232 L 120 232 Q 230 236 230 330 L 214 780 L -214 780 Z" fill="${EV.shirt}"/>` +
      `<path d="M -150 330 Q -150 290 -100 290 L 100 290 Q 150 290 150 330 L 140 730 Q 138 760 100 760 L -100 760 Q -138 760 -140 730 Z" fill="#fde9dc" stroke="#e7bfa6" stroke-width="5"/>`;
    // 胃と腸（ゆるくぶら下がる）
    let og = `<path d="M -30 0 q -6 20 4 40 M 46 0 q 8 20 -2 40" fill="none" stroke="#c98a7c" stroke-width="5" stroke-linecap="round" transform="translate(0 ${F1(-lag)})"/>`;
    og += `<path d="M 30 30 Q 96 30 92 100 Q 88 176 6 172 Q -62 168 -70 120 Q -40 140 -8 110 Q 20 84 30 30 Z" fill="${EV.organ}" stroke="#c9695c" stroke-width="5" stroke-linejoin="round"/>`;
    og += `<rect x="-104" y="196" width="208" height="170" rx="46" fill="${EV.gut}" stroke="#d98f70" stroke-width="5"/><path d="M -70 232 H 66 Q 86 232 86 252 Q 86 272 66 272 H -62 Q -82 272 -82 292 Q -82 312 -62 312 H 66 Q 84 312 84 330" fill="none" stroke="#d98f70" stroke-width="7" stroke-linecap="round"/>`;
    b += g(og, { x: sway * 0.5, y: 330 - lag });
    out += g(b, { x: CX, y: 20 + by });
    out += tag(CX + 420, 300, 'い', CX + 70, 20 + by + 440 - lag, win(t, cue(1) + 0.2, cue(3) - 0.2, 0.3), { col: '#c9695c', size: 50 });
    out += tag(CX + 440, 640, 'ちょう', CX + 100, 20 + by + 640 - lag, win(t, cue(1) + 0.5, cue(3) - 0.2, 0.3), { col: '#c9695c', size: 50 });
    out += note('ゆるく ぶらさがって いる', t, cue(1) + 0.4, cue(2) - 0.2, '#c9695c', 1380, 150, 820);
    if (on) {
      const aO = clamp(q / 0.2) * (1 - clamp((q - 1.2) / 0.4));
      out += arrowDn(CX - 400, 340 + by, 190, C.muted, 26, aO) + g(ctext(CX - 400, 220, 'したへ', { size: 46, w: 900, fill: C.muted }) + ctext(CX - 400, 276, 'はやく なりはじめる', { size: 38, w: 900, fill: C.muted }), { o: prog(t, cue(2), 0.4) * (1 - prog(t, cue(4) - 0.2, 0.3)) });
      out += note('いや ちょうは、いっしゅん おくれる', t, cue(2) + 0.4, cue(3) - 0.2, '#c9695c', 1380, 150, 820);
      const zO = prog(t, cue(3) + 0.3, 0.3) * clamp(lag / 14) * (1 - prog(t, cue(4) - 0.2, 0.3));
      if (zO > 0) out += g(`<path d="M -130 380 l -30 -14 l 22 -10 l -30 -14 M 130 380 l 30 -14 l -22 -10 l 30 -14 M -120 560 l -34 0 M 120 560 l 34 0" fill="none" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`, { x: CX, y: 20 + by, o: zO });
      out += fuwa(CX + 360, 20 + by + 480, lag > 14 ? 1 : 0, t, 1.0);
      out += note('ずれを かんじるのが フワッの しょうたい？', t, cue(3) + 0.3, cue(4) - 0.2, EV.fuwa, 1380, 150, 820);
      out += note('ほんとうの ところは、まだ よく わかって いない', t, cue(4) + 0.3, 1e9, C.ink, 1380, 150, 880);
      out += g(text(0, 0, '？', { size: 170, w: 900, fill: C.ochre }), { x: 1250, y: 400 + Math.sin(t * 3) * 8, o: prog(t, cue(4) + 0.6, 0.3) });
    } else out += note('おなかの なかも かかわって いるらしい', t, cue(0) + 0.3, cue(1) - 0.2, C.ochre, 1380, 150, 820);
    out += `<g transform="translate(3400 0) scale(-1 1)">${kidShow('K', t, 1700, 850, { s: 0.9, start: cue(5) - 1.2, n: 0, bubble: false })}</g>`;
    out += talkBubble('K', 1590, 500, 1590, 632);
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
      const CX = 960, CY = 300, NX = -470, L1 = 'うごきが かわる ときだけ';
      let a = pop(card(1120, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.accent}"/>` + text(NX, 3, '②', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: 64, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      a += pop(badge('したへ うごきだす とき', { fill: C.blueUi, size: 46 }), t, 2.0, 640, 560) + pop(badge('うえへ いくのが とまりかける とき', { fill: C.blueUi, size: 46 }), t, 2.5, 1180, 680);
      a += fuwa(1220, 540, prog(t, 2.2, 0.3), t, 1.2);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 190);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const warn = `<path d="M 0 -30 L 34 26 L -34 26 Z" fill="${C.yellow}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>` + text(0, 8, '!', { size: 36, w: 900 });
      const d1 = cueE(1) - cue(1);
      const items = [
        [dot(C.blueUi), 'おりる ときの うごきだしで、フワッと する？', C.ink, cue(1) + 0.3 * d1],
        [dot(C.accent), 'のぼる ときの とまりぎわは？', C.ink, cue(1) + 0.55 * d1],
        [dot(C.ochre), 'おなじ はやさの ときと くらべる', C.ink, cue(2)],
        [warn, 'すべりだいは、すわって あしを まえに', C.red, cue(3)],
        [warn, 'まえの ひとが おりてから すべる', C.red, cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 46, 900)));
      items.forEach(([icn, s, col, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: col }), t, st, 100, 330 + i * 104); });
      const PX = 1570, PY = 500, W = 540, H = 520, cd = (f = '#fff') => card(W, H, { fill: f }), clip = (s, id) => `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="28"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
      const mini = (v, lab, col, fw) => {
        let s = `<rect x="-200" y="-170" width="250" height="430" fill="${EV.shaft}"/><rect x="-200" y="-170" width="16" height="430" fill="${EV.wall}"/><rect x="34" y="-170" width="16" height="430" fill="${EV.wall}"/><line x1="-75" y1="-170" x2="-75" y2="-70" stroke="${EV.steel}" stroke-width="6"/>` +
          `<rect x="-160" y="-70" width="170" height="250" rx="10" fill="${EV.car}" stroke="${EV.edge}" stroke-width="7"/>` + g(person(), { x: -75, y: 170, s: 0.46 });
        const len = Math.abs(v) * 150;
        s += len < 8 ? `<circle cx="150" cy="60" r="12" fill="${C.muted}"/>` : (v > 0 ? arrowUp(150, 60 + Math.max(46, len) / 2, Math.max(46, len), C.muted, 20) : arrowDn(150, 60 - Math.max(46, len) / 2, Math.max(46, len), C.muted, 20));
        return cd() + clip(s, 'lkm') + ctext(0, -212, lab, { size: fit(lab, 480, 42, 900), w: 900, fill: col }) + (fw ? fuwa(130, -90, 1, t, 0.7) + g(text(0, 0, '？', { size: 70, w: 900, fill: C.ochre }), { x: 222, y: -104 }) : '');
      };
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) { const T = 3.4, q = ((t - cue(1)) % (T * 2) + T * 2) % (T * 2), dn = q < T, x = dn ? q : q - T;
        b += g(dn ? mini(-clamp(x / 2.4), 'おりる ときの うごきだし', C.blueUi, x < 2.2) : mini(1 - clamp(x / 2.4), 'のぼる ときの とまりぎわ', C.accent, x > 0.4 && x < 2.8), { x: PX, y: PY, o: p1 }); }
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(mini(-0.75, 'おなじ はやさの とき', C.ochre, false), { x: PX, y: PY, o: p2 });
      const sky = `<rect x="-280" y="-270" width="560" height="540" fill="#e3f3fb"/><rect x="-280" y="170" width="560" height="100" fill="#a9d48f"/>`;
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const u = ((t - cue(3)) % 3) / 3, ku = clamp((u - 0.15) / 0.6);
        b += g(cd() + clip(sky + g(slideG() + (u > 0.92 ? '' : slider(ku, '#e0715f')), { x: 10, y: 170, s: 0.78 }), 'lk3') + ctext(0, -212, 'すわって、あしを まえに', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) { const u = ((t - cue(4)) % 4) / 4, wx = lerp(180, 300, clamp(u / 0.8)), go = u > 0.8;
        b += g(cd() + clip(sky + g(slideG() + g(simpleKid('stand', '#5f9e86'), { x: -160, y: -306 }) + g(simpleKid('stand', '#e0715f'), { x: wx, y: -4 + Math.abs(Math.sin(t * 9)) * -6 }), { x: 10, y: 180, s: 0.7 }) +
          g(badge(go ? 'いいよ' : 'まつ', { fill: go ? EV.ok : C.red, size: 34 }), { x: 0, y: -110 }), 'lk4') + ctext(0, -212, 'まえの ひとが おりてから', { size: 40, w: 900, fill: C.red }), { x: PX, y: PY, o: p4 }); }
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
    out += g(text(0, 0, 'もっと くわしくは サイトの「エレベーター」のページへ ／ 出典は 概要欄に', { size: 34, w: 700, fill: '#d9e6dc' }), { x: 960, y: 800, o: prog(t, 2.0, 0.5) });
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
