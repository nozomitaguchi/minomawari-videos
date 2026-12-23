// ---------- しもん の道具 ----------
const FP = { skin: '#ffe0c2', skinDk: '#e2a273', ridge: '#cf8a55', bg: '#fff6ea', blue: '#2f6fd6', pink: '#fdeee9', mach: '#5b6b7d', machDk: '#3c4856', screen: '#102a3a' };
const fit = (str, maxW, size, w = 700) => Math.min(size, Math.floor(size * maxW / tw(str, size, w)));
const mid = (k, f = 0.5) => cue(k) + (cueE(k) - cue(k)) * f;
const F1 = v => v.toFixed(1);
let CID = 0;
function arrow2(x1, y1, x2, y2, col = C.ink, w = 10) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2.6;
  return `<line x1="${F1(x1)}" y1="${F1(y1)}" x2="${F1(x2 - Math.cos(a) * h * 0.6)}" y2="${F1(y2 - Math.sin(a) * h * 0.6)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>` +
    `<path d="M ${F1(x2)} ${F1(y2)} L ${F1(x2 - Math.cos(a - 0.5) * h)} ${F1(y2 - Math.sin(a - 0.5) * h)} L ${F1(x2 - Math.cos(a + 0.5) * h)} ${F1(y2 - Math.sin(a + 0.5) * h)} Z" fill="${col}"/>`;
}
const tag = (x, y, bx, by, str, o = 1, { col = C.ink, size = 44 } = {}) => {
  if (o <= 0) return '';
  const w = tw(str, size, 900) + 52;
  return g(`<line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="9" stroke-linecap="round"/><line x1="${F1(x)}" y1="${F1(y)}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${F1(x)}" cy="${F1(y)}" r="10" fill="${col}" stroke="#fff" stroke-width="3"/>` +
    `<rect x="${bx - w / 2}" y="${by - size * 0.8}" width="${w}" height="${size * 1.6}" rx="${size * 0.8}" fill="#fff" stroke="${col}" stroke-width="4"/>` + ctext(bx, by + 2, str, { size, w: 900, fill: col }), { o });
};
// ---- ゆびさき（げんてん＝ゆびの はらの まんなか。はば 300、たかさ 460）----
// type: 'arch' アーチ / 'loop' ループ / 'whorl' うずまき
function fpPaths(type) {
  const a = [];
  if (type === 'whorl') {
    for (let i = 1; i <= 16; i++) { const rx = i * 17, ry = i * 20; a.push(`M ${-rx} 10 A ${rx} ${ry} 0 1 1 ${rx} 10 A ${rx} ${ry} 0 1 1 ${-rx} 10`); }
  } else if (type === 'arch') {
    for (let i = -11; i <= 10; i++) { const y = i * 24, b = 22 + 78 * Math.exp(-Math.pow((y - 40) / 95, 2)); a.push(`M -175 ${F1(y + b * 0.55)} Q 0 ${F1(y - b * 1.5)} 175 ${F1(y + b * 0.55)}`); }
  } else {
    a.push('M -400 0 L -14 0');
    for (let i = 1; i <= 17; i++) { const d = i * 20; a.push(`M -400 ${d} L 0 ${d} A ${d} ${d} 0 0 0 0 ${-d} L -400 ${-d}`); }
  }
  return a;
}
const FP_HL = { arch: 12, loop: 4, whorl: 5 };
function finger(type, { hl = false, hk = 1, ridges = 1, clipExtra = '' } = {}) {
  const id = 'fc' + (CID++), shape = 'M -150 230 L -150 -60 A 150 170 0 0 1 150 -60 L 150 230 Z';
  const tr = type === 'loop' ? ' transform="translate(24 0) rotate(-24)"' : '';
  const ps = fpPaths(type);
  let r = '';
  if (ridges > 0) r = `<g${tr} fill="none" stroke="${FP.ridge}" stroke-width="9" stroke-linecap="round" opacity="${ridges}">` + ps.map(d => `<path d="${d}"/>`).join('') + '</g>';
  if (clipExtra) r = `<g clip-path="url(#${clipExtra})">${r}</g>`;
  if (hl && hk > 0.01) r += `<g${tr} fill="none" stroke-linecap="round"><path d="${ps[FP_HL[type]]}" pathLength="1" stroke-dasharray="${hk.toFixed(3)} 1" stroke="#fff" stroke-width="20"/><path d="${ps[FP_HL[type]]}" pathLength="1" stroke-dasharray="${hk.toFixed(3)} 1" stroke="${C.red}" stroke-width="12"/></g>`;
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${FP.skin}"/><g clip-path="url(#${id})">${r}</g><path d="${shape}" fill="none" stroke="${FP.skinDk}" stroke-width="10" stroke-linejoin="round"/>`;
}
// ---- すじを ちかくで みた え。ev = [{ k: 'end'（いきどまり）| 'fork'（ふたまた）, m: すじの ばんごう, x }] ----
const sm = x => { const k = clamp(x); return k * k * (3 - 2 * k); };
function pY(ev, j, x, b, { n = 8, gap = 60 } = {}) {
  let y = (j - (n - 1) / 2) * gap + 14 * Math.sin(x / 170 + 0.6);
  for (const e of ev) { const s = sm((x - e.x) / 150) * gap / 2;
    if (e.k === 'end') y += j < e.m ? s : j > e.m ? -s : 0;
    else y += j < e.m ? -s : j > e.m ? s : b * s; }
  return y;
}
function pPts(ev, j, b, xa, xb, o) { const p = []; for (let x = xa; x < xb; x += 14) p.push(F1(x) + ',' + F1(pY(ev, j, x, b, o))); p.push(F1(xb) + ',' + F1(pY(ev, j, xb, b, o))); return p.join(' '); }
function patch(ev, { W = 900, H = 520, n = 8, gap = 60, marks = 0, ghost = null, sw = 20 } = {}) {
  const id = 'pc' + (CID++), o = { n, gap }, x0 = -W / 2 - 20, x1 = W / 2 + 20;
  let s = `<clipPath id="${id}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30"/></clipPath><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="${FP.skin}"/><g clip-path="url(#${id})"><g fill="none" stroke="${FP.ridge}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">`;
  for (let j = -2; j < n + 2; j++) {
    const en = ev.find(e => e.k === 'end' && e.m === j), fk = ev.find(e => e.k === 'fork' && e.m === j);
    (fk ? [-1, 1] : [0]).forEach(b => { s += `<polyline points="${pPts(ev, j, b, x0, en ? en.x : x1, o)}"/>`; });
  }
  s += '</g>';
  if (ghost) ghost.forEach(e => { s += `<circle cx="${e.x}" cy="${F1(pY(ghost, e.m, e.x, 0, o))}" r="30" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="10 9" opacity="${marks}"/>`; });
  if (marks > 0) ev.forEach(e => { const col = e.k === 'end' ? C.red : FP.blue;
    s += `<g opacity="${marks}"><circle cx="${F1(e.x)}" cy="${F1(pY(ev, e.m, e.x, 0, o))}" r="30" fill="none" stroke="#fff" stroke-width="14"/><circle cx="${F1(e.x)}" cy="${F1(pY(ev, e.m, e.x, 0, o))}" r="30" fill="none" stroke="${col}" stroke-width="8"/></g>`; });
  return s + `</g><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="30" fill="none" stroke="${FP.skinDk}" stroke-width="10"/>`;
}
// すじを なぞる いろの せん（xa から xb まで）
const trace = (ev, j, b, xa, xb, col, o) => xb <= xa ? '' : `<polyline points="${pPts(ev, j, b, xa, xb, o)}" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${pPts(ev, j, b, xa, xb, o)}" fill="none" stroke="${col}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
// ---- ふたご（げんてん＝かおの まんなか）----
const twin = (t = 0, shirt = '#5aa7d8') => `<rect x="-72" y="62" width="144" height="150" rx="52" fill="${shirt}"/><rect x="-22" y="70" width="44" height="30" rx="12" fill="#ffd0a8"/><circle r="90" fill="#ffd9b8"/>` +
  `<path d="M -92 6 A 92 96 0 0 1 92 6 Q 66 -52 0 -44 Q -66 -52 -92 6 Z" fill="#5a3d2b"/><circle cx="-33" cy="14" r="${Math.sin(t * 0.9) > 0.985 ? 2 : 10}" fill="#2b2118"/><circle cx="33" cy="14" r="${Math.sin(t * 0.9) > 0.985 ? 2 : 10}" fill="#2b2118"/>` +
  `<circle cx="-56" cy="38" r="14" fill="#ffb4a2" opacity="0.7"/><circle cx="56" cy="38" r="14" fill="#ffb4a2" opacity="0.7"/><path d="M -22 44 Q 0 62 22 44" fill="none" stroke="#2b2118" stroke-width="7" stroke-linecap="round"/>`;
const avatar = (t = 0) => `<circle r="70" fill="#fff" stroke="${C.accent}" stroke-width="7"/><g transform="translate(0 4) scale(0.56)"><circle r="90" fill="#ffd9b8"/><path d="M -92 6 A 92 96 0 0 1 92 6 Q 66 -52 0 -44 Q -66 -52 -92 6 Z" fill="#5a3d2b"/><circle cx="-33" cy="14" r="10" fill="#2b2118"/><circle cx="33" cy="14" r="10" fill="#2b2118"/><circle cx="-56" cy="38" r="14" fill="#ffb4a2" opacity="0.7"/><circle cx="56" cy="38" r="14" fill="#ffb4a2" opacity="0.7"/><path d="M -22 44 Q 0 62 22 44" fill="none" stroke="#2b2118" stroke-width="7" stroke-linecap="round"/></g>`;
const qmark = (x, y, sz, r, o) => g(text(0, 0, '？', { size: sz, w: 900, fill: C.ochre, extra: `stroke="#fff" stroke-width="16" paint-order="stroke"` }), { x, y, r, o });

// 1. つかみ
SCENES.push({
  id: 'hook',
  draw(t) {
    const c2 = cue(2), c3 = cue(3);
    let out = `<rect width="1920" height="1080" fill="#eaf4f0"/><rect y="800" width="1920" height="280" fill="#d5e7df"/>` + topBadge();
    const tw1 = 1 - prog(t, c2 - 0.4, 0.4);
    if (tw1 > 0) {
      let a = pop(twin(t), t, 0.3, 690, 400 + Math.sin(t * 2) * 6, { s: 1.5 }) + pop(twin(t + 0.4), t, 0.7, 1230, 400 + Math.sin(t * 2 + 1) * 6, { s: 1.5 });
      a += pop(badge('ふたご', { fill: C.accent, size: 54, pad: 44 }), t, cue(0) + 1.2, 960, 160);
      a += g(arrow2(880, 420, 1040, 420, C.ochre, 10) + arrow2(1040, 420, 880, 420, C.ochre, 10), { o: prog(t, mid(0, 0.5), 0.4) });
      a += pop(text(0, 0, 'そっくり', { size: 50, w: 900, fill: C.ochre }), t, mid(0, 0.5), 960, 350);
      out += g(a, { o: tw1 });
    }
    out += kidShow('S', t, 190, 832, { s: 0.55, start: cue(1) - 1.2, n: 0, look: [6, -4], side: 'right', end: c3 - 0.3 });
    const f1 = win(t, c2 - 0.1, c3 - 0.1, 0.35);
    if (f1 > 0) {
      out += g(finger('whorl', { hl: true, hk: prog(t, c2 + 0.8, 2.2) }), { x: 960, y: 480, s: 1.25, o: f1 });
      out += tag(1010, 380, 1480, 300, 'ほそい すじ', f1 * prog(t, c2 + 1.0, 0.3), { col: C.red });
      out += pop(badge('しもん', { fill: C.accent, size: 60, pad: 46 }), t, mid(2, 0.6), 1480, 520, { end: c3 - 0.3 });
    }
    const f2 = prog(t, c3 - 0.1, 0.4);
    if (f2 > 0) {
      let b = '';
      [700, 1220].forEach((x, i) => { b += pop(avatar(t + i), t, c3 + 0.1 + i * 0.3, x, 190) + pop(finger('whorl'), t, c3 + 0.2 + i * 0.3, x, 540, { s: 0.9 }); });
      b += qmark(960, 500 + Math.sin(t * 3) * 6, 150, 0, prog(t, c3 + 1.2, 0.3));
      b += pop(text(0, 0, 'おなじ？', { size: 60, w: 900, fill: C.ink }), t, c3 + 1.6, 960, 660);
      out += g(b, { o: f2 });
    }
    const t0 = cueE(3) + 0.6, tk = prog(t, t0, 0.6);
    if (tk > 0) {
      out += `<rect width="1920" height="1080" fill="${C.paper}" opacity="${eo(tk)}"/>`;
      out += pop(badge('みのまわり図鑑', { fill: C.accent, size: 38 }), t, t0 + 0.3, 960, 170);
      out += g(`<text x="0" y="0" font-size="112" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.ink}"><tspan fill="${C.accent}">ふたご</tspan>の ゆびの もようは、</text>`, { x: 960, y: 330, o: prog(t, t0 + 0.6, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 0.6, 0.6))) });
      out += g(`<text x="0" y="0" font-size="130" font-weight="900" text-anchor="middle" dominant-baseline="middle" letter-spacing="0.04em" fill="${C.red}">おなじ？</text>`, { x: 960, y: 510, o: prog(t, t0 + 1.1, 0.4), s: lerp(0.94, 1, eo(prog(t, t0 + 1.1, 0.6))) });
      out += pop(finger('whorl'), t, t0 + 1.8, 840, 770, { s: 0.5 }) + pop(finger('whorl'), t, t0 + 2.0, 1080, 770, { s: 0.5 });
    }
    return out;
  },
});

// 2. 予想
SCENES.push({
  id: 'guess',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(text(0, 0, 'ふたごの しもんは おなじ？', { size: 62, w: 900 }), t, 0.3, 820, 200);
    const opts = [['①', 'すみから すみまで、ぴったり おなじ'], ['②', 'ぜんぜん にていない'], ['③', 'おおきな かたちは にるけど、こまかい ところが ちがう']];
    const cur = curLine(), osz = Math.min(...opts.map(([, s]) => fit(s, 1040, 46)));
    opts.forEach(([n, s], i) => {
      const on = cur === i + 1;
      out += pop((on ? `<rect x="-630" y="-80" width="1260" height="160" rx="32" fill="none" stroke="${C.ochre}" stroke-width="8"/>` : '') + card(1240, 140) +
        `<circle cx="-530" cy="0" r="44" fill="${[C.blueUi, C.accent, C.redUi][i]}"/>` + text(-530, 3, n, { size: 50, w: 900, fill: '#fff' }) +
        text(-460, 2, s, { size: osz, w: 700, anchor: 'start' }), t, cue(i + 1) - 0.2, 820, 384 + i * 166);
    });
    out += pop(`<circle r="124" fill="#eaf4f0"/>` + g(finger('whorl'), { y: 0, s: 0.42 }), t, cue(0) + 0.6, 1680, 300);
    out += kidShow('S', t, 1720, 850, { s: 0.52, start: 0, n: 0, pose: 'think', mouth: 'flat', look: [-5, -7], bubble: false });
    const c0 = cueE(3) + 0.3;
    [3, 2, 1].forEach((n, i) => {
      const st = c0 + i * 1.0, o = win(t, st, st + 1.0, 0.18);
      if (o > 0) out += g(`<circle r="62" fill="${C.ochre}"/>` + text(0, 4, n, { size: 76, w: 900, fill: '#fff' }), { x: 1540, y: 560, o, s: lerp(1.25, 1, eo(prog(t, st, 0.3))) });
    });
    return out;
  },
});

// 3. とおくで みる：3つの かたち
SCENES.push({
  id: 'types',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('とおくから みると… 3つの かたち', { fill: C.accent, size: 46, pad: 40 }), t, cue(0) + 0.6, 1060, 120);
    const cur = curLine();
    [['arch', 'アーチ', 340], ['loop', 'ループ', 790], ['whorl', 'うずまき', 1240]].forEach(([ty, lab, x], i) => {
      const k = i + 1, on = cur === k, done = t >= cue(k) - 0.1;
      out += pop((on ? `<rect x="-200" y="-275" width="400" height="640" rx="36" fill="#fff" stroke="${C.ochre}" stroke-width="8"/>` : `<rect x="-200" y="-275" width="400" height="640" rx="36" fill="#fff" opacity="0.6"/>`) +
        g(finger(ty, { hl: done, hk: prog(t, cue(k) + 0.5, Math.max(1.2, (cueE(k) - cue(k)) * 0.6)) }), { y: -20, s: 0.95 }), t, mid(0, 0.45) + i * 0.5, x, 480);
      out += pop(badge(lab, { fill: [C.blueUi, C.accent, C.redUi][i], size: 50, pad: 40 }), t, mid(k, 0.55), x, 780);
    });
    out += kidShow('B', t, 1750, 850, { s: 0.55, start: cue(4) - 1.2, n: 0, side: 'left' });
    return out;
  },
});

// 4. ちかくで みる：いきどまりと ふたまた
const NEAR_EV = [{ k: 'end', m: 2, x: 120 }, { k: 'fork', m: 5, x: -90 }];
SCENES.push({
  id: 'near',
  draw(t) {
    const WX = 890, WY = 440, W = 800, H = 520, o8 = { n: 8, gap: 60 };
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    out += pop(badge('ぐっと ちかづくと…', { fill: C.accent, size: 46, pad: 40 }), t, cue(0) + 0.4, WX + 60, 112);
    out += pop(finger('whorl'), t, 0.3, 250, 430, { s: 0.72 });
    const z = eo(prog(t, cue(0) + 1.2, 0.8));
    if (z > 0) {
      out += g(`<path d="M 240 470 L ${WX - W / 2} ${WY - H / 2} L ${WX - W / 2} ${WY + H / 2} L 240 510 Z" fill="${C.ochre}" opacity="0.22"/><rect x="225" y="470" width="50" height="40" fill="none" stroke="${C.ochre}" stroke-width="7"/>`, { o: z });
      let w = patch(NEAR_EV, { W, H });
      const d1 = Math.max(1.5, (cueE(1) - cue(1)) * 0.55), k1 = prog(t, cue(1) + 0.3, d1);
      w += trace(NEAR_EV, 2, 0, -W / 2 + 14, lerp(-W / 2 + 14, 120, k1), C.red, o8);
      const k2 = prog(t, cue(2) + 0.3, Math.max(1.5, (cueE(2) - cue(2)) * 0.75)), xs = lerp(-W / 2 + 14, W / 2 - 14, k2);
      w += trace(NEAR_EV, 5, -1, -W / 2 + 14, xs, FP.blue, o8) + trace(NEAR_EV, 5, 1, -W / 2 + 14, xs, FP.blue, o8);
      out += g(w, { x: WX, y: WY, s: lerp(0.2, 1, z), o: z });
      out += tag(WX + 120, WY + pY(NEAR_EV, 2, 120, 0, o8), 1670, 250, 'いきどまり', prog(t, cue(1) + 0.3 + d1, 0.3), { col: C.red });
      out += tag(WX - 90, WY + pY(NEAR_EV, 5, -90, 0, o8), 1670, 470, 'ふたまた', prog(t, mid(2, 0.5), 0.3), { col: FP.blue });
    }
    out += kidShow('K', t, 1770, 850, { s: 0.6, start: cue(3) - 1.2, n: 0, side: 'left' });
    return out;
  },
});

// 5. おなかの なかで できる
const baby = t => `<circle r="270" fill="#f4b6b6"/><circle r="232" fill="#fbdcdc"/>` +
  `<g transform="rotate(${F1(Math.sin(t * 1.2) * 4)})"><ellipse cx="30" cy="50" rx="120" ry="96" fill="#ffd9b8" transform="rotate(-24 30 50)"/><ellipse cx="118" cy="118" rx="54" ry="34" fill="#ffd9b8" transform="rotate(30 118 118)"/><circle cx="-56" cy="-50" r="92" fill="#ffd9b8"/>` +
  `<path d="M -110 -44 q 16 12 32 0" fill="none" stroke="#2b2118" stroke-width="6" stroke-linecap="round"/><circle cx="-92" cy="-10" r="12" fill="#ffb4a2" opacity="0.7"/><path d="M -96 6 q 10 8 20 2" fill="none" stroke="#2b2118" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M 10 30 Q -20 70 -48 60" fill="none" stroke="#f0bf98" stroke-width="30" stroke-linecap="round"/><circle cx="-50" cy="60" r="20" fill="#ffd9b8" stroke="${C.ochre}" stroke-width="5"/></g>`;
SCENES.push({
  id: 'womb',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${FP.pink}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      let a = pop(baby(t), t, 0.4, 480, 450) + pop(badge('おなかの なか', { fill: C.redUi, size: 46, pad: 40 }), t, cue(0) + 1.0, 480, 780);
      const fO = prog(t, cue(1) - 0.3, 0.4);
      if (fO > 0) {
        const R = prog(t, cue(1) + 0.6, Math.max(3.0, (cueE(1) - cue(1)) * 0.75)) * 195, id = 'wv' + (CID++);
        const cs = [[0, -130], [0, 40], [0, 215]];
        let f = `<clipPath id="${id}">` + cs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${F1(R)}"/>`).join('') + '</clipPath>' + finger('whorl', { clipExtra: id });
        if (R > 2 && R < 190) f += `<clipPath id="${id}f"><path d="M -150 230 L -150 -60 A 150 170 0 0 1 150 -60 L 150 230 Z"/></clipPath><g clip-path="url(#${id}f)">` + cs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${F1(R)}" fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="10 8" opacity="${F1(clamp((190 - R) / 30))}"/><circle cx="${x}" cy="${y}" r="9" fill="${C.red}" opacity="${F1(clamp((190 - R) / 30))}"/>`).join('') + '</g>';
        a += g(arrow2(800, 450, 1090, 450, C.ochre, 12) + ctext(945, 392, 'ゆびの さき', { size: 40, w: 900, fill: C.ochre }), { o: fO });
        a += g(f, { x: 1380, y: 450, s: 1.2, o: fO });
        a += pop(badge('なみのように ひろがる', { fill: C.accent, size: 44, pad: 38 }), t, mid(1, 0.45), 1380, 790);
      }
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const R = `fill="none" stroke="${FP.ridge}" stroke-width="24" stroke-linecap="round"`, CW = 760, CH = 520;
      const cardB = inner => card(CW, CH) + `<rect x="${-CW / 2 + 30}" y="-140" width="${CW - 60}" height="370" rx="26" fill="${FP.skin}"/>` + inner;
      const k1 = prog(t, mid(2, 0.3), Math.max(1.5, (cueE(2) - cue(2)) * 0.5));
      const A = `<g transform="translate(0 45) scale(1.15)"><path d="M -280 -34 Q 0 -44 280 -128" ${R}/><path d="M -280 34 Q 0 44 280 128" ${R}/>` +
        g(ctext(190, 0, 'すきま', { size: 40, w: 900, fill: C.ochre }), { o: 1 - prog(t, mid(2, 0.3), 0.4) }) +
        (k1 > 0.01 ? `<path d="M -60 -50 Q 80 -4 280 0" pathLength="1" stroke-dasharray="${k1.toFixed(3)} 1" fill="none" stroke="${FP.blue}" stroke-width="24" stroke-linecap="round"/>` : '') +
        `<circle cx="-60" cy="-50" r="34" fill="none" stroke="${FP.blue}" stroke-width="8" opacity="${prog(t, cueE(2) - 0.6, 0.3)}"/></g>`;
      out += g(pop(cardB(A) + ctext(0, -196, 'ふたまたが できる', { size: 50, w: 900, fill: FP.blue }), t, cue(2), 500, 450), { o: bO });
      const k2 = prog(t, mid(3, 0.2), Math.max(1.5, (cueE(3) - cue(3)) * 0.5));
      const B = `<g transform="translate(0 45) scale(1.15)"><path d="M -280 -128 Q 0 -118 280 -36" ${R}/><path d="M -280 128 Q 0 118 280 36" ${R}/>` +
        (k2 > 0.01 ? `<path d="M -280 0 L 70 0" pathLength="1" stroke-dasharray="${k2.toFixed(3)} 1" fill="none" stroke="${C.red}" stroke-width="24" stroke-linecap="round"/>` : '') +
        `<circle cx="70" cy="0" r="34" fill="none" stroke="${C.red}" stroke-width="8" opacity="${prog(t, cueE(3) - 0.4, 0.3)}"/></g>`;
      out += g(pop(cardB(B) + ctext(0, -196, 'いきどまりで おわる', { size: 50, w: 900, fill: C.red }), t, cue(3), 1420, 450), { o: bO });
    }
    return out;
  },
});

// 6. すこしの ちがいで、ずれる
const CH_A = [{ k: 'end', m: 1, x: -60 }, { k: 'fork', m: 4, x: 120 }];
SCENES.push({
  id: 'chance',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4), po = { W: 760, H: 440, n: 6, gap: 60 };
    if (aO > 0) {
      const k = eio(prog(t, mid(0, 0.4), Math.max(2.0, (cueE(0) - cue(0)) * 0.45)));
      const evB = [{ k: 'end', m: 1, x: lerp(-60, 190, k) }, { k: 'fork', m: 4, x: lerp(120, -200, k) }];
      const mk = prog(t, cue(1) + 0.3, 0.4);
      let a = pop(patch(CH_A, { ...po, marks: mk }), t, 0.3, 500, 480) + pop(patch(evB, { ...po, marks: mk, ghost: CH_A }), t, 0.5, 1420, 480);
      a += pop(avatar(t), t, 0.6, 180, 250) + pop(avatar(t + 1), t, 0.8, 1100, 250);
      if (k > 0 && k < 1) a += g(arrow2(1420, 400, 1530, 400, C.red, 9) + arrow2(1440, 640, 1320, 640, FP.blue, 9), { o: Math.sin(k * Math.PI) });
      a += pop(badge('ほんの すこしの ちがいで、ずれる', { fill: C.ochre, size: 46, pad: 40 }), t, mid(0, 0.3), 960, 780, { end: cue(1) - 0.1 });
      a += pop(badge('ならびは、おなじに ならない', { fill: C.redUi, size: 48, pad: 40 }), t, mid(1, 0.45), 960, 780);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      const sw = prog(t, cue(3) + 0.3, 0.6);
      let b = pop(finger('whorl'), t, cue(2), 660, 470, { s: 0.95 });
      b += pop(g(finger('whorl'), { o: 1 - sw }) + (sw > 0 ? g(finger('loop'), { o: sw }) : ''), t, cue(2) + 0.2, 1260, 470, { s: 0.95 });
      b += pop(avatar(t), t, cue(2) + 0.1, 420, 280) + pop(avatar(t + 1), t, cue(2) + 0.3, 1500, 280);
      b += pop(badge('おおきな かたちは、そろいやすい', { fill: C.accent, size: 48, pad: 40 }), t, mid(2, 0.4), 960, 780, { end: cue(3) + 0.2 });
      b += pop(text(0, 0, '＝', { size: 110, w: 900, fill: C.accent }), t, mid(2, 0.4), 960, 470, { end: cue(3) + 0.2 });
      b += pop(badge('かたちまで ちがう ことも、よく ある', { fill: C.ochre, size: 48, pad: 40 }), t, cue(3) + 0.6, 960, 780);
      b += pop(text(0, 0, '≠', { size: 110, w: 900, fill: C.ochre }), t, cue(3) + 0.6, 960, 470);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 7. きかいでも みわけられる
const policeCap = () => `<path d="M -96 0 Q -112 -84 0 -92 Q 112 -84 96 0 Z" fill="#1f3a6b"/><rect x="-100" y="-4" width="200" height="30" rx="8" fill="#16294d"/><path d="M -84 26 Q 0 66 84 26 Z" fill="#0f1d38"/><circle cy="-44" r="18" fill="#f2c94c"/>`;
SCENES.push({
  id: 'machine',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(2) - 0.5, 0.4);
    if (aO > 0) {
      const res = mid(0, 0.62), scan = win(t, cue(0) + 1.4, res, 0.2), ok = prog(t, res, 0.3);
      let a = '';
      [[330, 0], [1590, 1]].forEach(([x, i]) => {
        a += pop(card(300, 380) + g(finger('whorl'), { y: 30, s: 0.58 }), t, 0.3 + i * 0.3, x, 470) + pop(avatar(t + i), t, 0.5 + i * 0.3, x, 240);
        a += `<line x1="${x + (i ? -160 : 160)}" y1="470" x2="${i ? 1240 : 680}" y2="470" stroke="${C.ochre}" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round" stroke-dashoffset="${F1(-t * 60 * (i ? -1 : 1))}" opacity="${scan}"/>`;
      });
      let m = `<rect x="-270" y="-220" width="540" height="440" rx="44" fill="${FP.mach}"/><rect x="-270" y="150" width="540" height="70" rx="30" fill="${FP.machDk}"/><rect x="-220" y="-170" width="440" height="250" rx="22" fill="${FP.screen}"/>` +
        `<circle cx="-190" cy="118" r="14" fill="${scan > 0.5 && Math.sin(t * 12) > 0 ? '#ffd95a' : '#8794a3'}"/><circle cx="-146" cy="118" r="14" fill="${ok > 0.5 ? '#6fe08f' : '#8794a3'}"/>`;
      if (ok <= 0) m += g(ctext(0, -45, 'しらべちゅう…', { size: 48, w: 900, fill: '#9fd8ff' }), { o: Math.max(scan, 0.001) }) + `<rect x="-200" y="${F1(-160 + ((t * 140) % 220))}" width="400" height="8" fill="#9fd8ff" opacity="${0.6 * scan}"/>`;
      else m += g(ctext(0, -90, 'べつの ひと！', { size: 58, w: 900, fill: '#8df0a8' }) + `<path d="M -40 0 L -8 32 L 50 -32" fill="none" stroke="#8df0a8" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`, { o: ok });
      a += pop(m, t, 0.4, 960, 430);
      a += pop(badge('ふたごでも、みわけられた', { fill: C.accent, size: 46, pad: 40 }), t, res + 0.5, 960, 770, { end: cue(1) + 0.2 });
      a += pop(badge('でも、すこしだけ まちがえやすい', { fill: C.ochre, size: 46, pad: 40 }), t, cue(1) + 0.6, 960, 770);
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(2) - 0.2, 0.4);
    if (bO > 0) {
      let b = pop(finger('whorl'), t, cue(2), 520, 450, { s: 1.05 });
      b += pop(badge('おなじ ひとは いない', { fill: C.accent, size: 52, pad: 44 }), t, cue(2) + 0.5, 1260, 280);
      b += pop(badge('いっしょう かわらない', { fill: C.blueUi, size: 52, pad: 44 }), t, mid(2, 0.3), 1260, 430);
      b += pop(g(policeCap(), { x: -330, y: 10, s: 0.9 }) + g(badge('けいさつの そうさにも', { fill: '#1f3a6b', size: 48, pad: 40 }), { x: 90 }), t, mid(2, 0.62), 1260, 620);
      out += g(b, { o: bO });
    }
    return out;
  },
});

// 8. せいかいと、みてみよう
const LK_A = [{ k: 'end', m: 1, x: -40 }, { k: 'fork', m: 3, x: 70 }], LK_B = [{ k: 'end', m: 1, x: 110 }, { k: 'fork', m: 3, x: -120 }];
SCENES.push({
  id: 'look',
  draw(t) {
    let out = `<rect width="1920" height="1080" fill="${C.paper}"/>` + topBadge();
    const aO = 1 - prog(t, cue(1) - 0.6, 0.5);
    if (aO > 0) {
      const CX = 960, CY = 330, NX = -590, L1 = 'おおきな かたちは にるけど、こまかい ところが ちがう', sz = fit(L1, 1080, 56, 900);
      let a = pop(card(1360, 170) + `<circle cx="${NX}" cy="0" r="50" fill="${C.redUi}"/>` + text(NX, 3, '③', { size: 56, w: 900, fill: '#fff' }) + text(NX + 96, 2, L1, { size: sz, w: 900, anchor: 'start' }), t, 0.4, CX, CY);
      const ring = prog(t, 1.2, 0.5);
      a += g(`<circle r="64" fill="none" stroke="${C.red}" stroke-width="10"/>` + text(0, -128, 'せいかい！', { size: 58, w: 900, fill: C.red }), { x: CX + NX, y: CY, o: ring, s: Math.max(back(ring), 0.001) });
      const po = { W: 520, H: 360, n: 5, gap: 60, marks: 1 };
      let row = `<rect x="310" y="450" width="1300" height="340" rx="34" fill="#eaf4f0"/>`;
      row += pop(finger('whorl'), t, 2.0, 500, 590, { s: 0.5 }) + pop(finger('whorl'), t, 2.3, 720, 590, { s: 0.5 }) + g(ctext(610, 752, 'かたちは にている', { size: 36, w: 900, fill: C.accent }), { o: prog(t, 2.5, 0.3) });
      row += pop(patch(LK_A, po), t, 3.2, 1090, 580, { s: 0.52 }) + pop(patch(LK_B, po), t, 3.5, 1400, 580, { s: 0.52 }) + g(ctext(1245, 752, 'こまかい ところは ちがう', { size: 36, w: 900, fill: C.red }), { o: prog(t, 3.7, 0.3) });
      a += g(row, { o: prog(t, 1.8, 0.4) });
      out += g(a, { o: aO });
    }
    const bO = prog(t, cue(1) - 0.3, 0.5);
    if (bO > 0) {
      let b = pop(badge('みてみよう', { fill: C.accent, size: 56, pad: 44 }), t, cue(1) - 0.2, 400, 180);
      const dot = col => `<circle r="14" fill="${col}"/>`;
      const items = [
        [dot(C.blueUi), 'みぎと ひだりの ひとさしゆびを、むしめがねで くらべる', cue(1)],
        [dot(C.accent), 'かたちや ふたまたは ちがう？ よそうしてから みる', cue(2)],
        [dot(C.ochre), 'すじを たどって、いきどまりと ふたまたを さがす', cue(3)],
        [dot(C.redUi), 'むしめがねで、たいようは ぜったいに みない', cue(4)],
      ];
      const isz = Math.min(...items.map(([, s]) => fit(s, 1040, 42, 900)));
      items.forEach(([icn, s, st], i) => { b += pop(icn + text(64, 2, s, { size: isz, w: 900, anchor: 'start', fill: C.ink }), t, st, 120, 330 + i * 110); });
      const PX = 1570, PY = 500, W = 560, H = 540, cd = (fill = '#eaf4f0') => card(W, H, { fill });
      const lab = (x, y, s, col = C.ink, size = 36) => ctext(x, y, s, { size, w: 900, fill: col });
      const p1 = win(t, cue(1) + 0.3, cue(2) + 0.1, 0.3);
      if (p1 > 0) b += g(cd() + g(finger('loop'), { x: -130, y: 10, s: 0.62 }) + g(finger('whorl'), { x: 130, y: 10, s: 0.62 }) + lab(-130, 200, 'ひだり') + lab(130, 200, 'みぎ') + lab(0, -205, 'くらべよう', C.accent, 44) +
        g(lensIcon(), { x: 150 + Math.sin(t * 1.5) * 20, y: 20, s: 0.7 }), { x: PX, y: PY, o: p1 });
      const p2 = win(t, cue(2) + 0.1, cue(3) + 0.1, 0.3);
      if (p2 > 0) b += g(cd() + g(finger('loop'), { x: -150, y: 20, s: 0.6 }) + g(finger('whorl'), { x: 150, y: 20, s: 0.6 }) + qmark(0, 20 + Math.sin(t * 3) * 6, 110, 0, 1) + lab(0, -205, 'おなじ？ ちがう？', C.ochre, 44) + lab(0, 215, 'よそうしてから みる', C.ink, 34), { x: PX, y: PY, o: p2 });
      const p3 = win(t, cue(3) + 0.1, cue(4) + 0.1, 0.3);
      if (p3 > 0) { const po = { W: 480, H: 340, n: 5, gap: 60 }, k = prog(t, cue(3) + 0.6, Math.max(1.5, (cueE(3) - cue(3)) * 0.6));
        b += g(cd() + g(patch(LK_A, { ...po, marks: prog(t, mid(3, 0.6), 0.3) }) + trace(LK_A, 1, 0, -226, lerp(-226, -40, clamp(k * 2)), C.red, po) + trace(LK_A, 3, -1, -226, lerp(-226, 226, clamp(k * 2 - 1)), FP.blue, po) + trace(LK_A, 3, 1, -226, lerp(-226, 226, clamp(k * 2 - 1)), FP.blue, po), { y: 30 }) + lab(0, -205, 'たどって さがそう', C.accent, 44), { x: PX, y: PY, o: p3 }); }
      const p4 = prog(t, cue(4) + 0.1, 0.3);
      if (p4 > 0) b += g(cd('#bfe0f5') + sunDisc(-120, -120, 60, 0.35) + g(lensIcon(), { x: 80, y: 30, s: 0.85 }) + cross(0, -40, 1.5) + ctext(0, 205, 'たいようは みない！', { size: 46, w: 900, fill: C.red }), { x: PX, y: PY, o: p4 });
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
    const pg = 'くわしくは サイトの「ふたごの ゆびの もようは おなじ？」へ ／ 出典は 概要欄に';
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
